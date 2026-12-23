import type { FaceLandmarker, ImageSegmenter, WasmFileset } from '@mediapipe/tasks-vision';
import {
  AvatarResponsiveness,
  CameraBgSettings,
  CameraCartoonStyle,
  CameraFunFilter,
  CameraToneFilter,
  CustomAvatarSettings,
} from '../data/cameraBackgrounds';
import {
  PhotorealisticAssetKey,
  ProcessedArAsset,
  getPhotorealisticAsset,
  getProceduralTextures,
} from './arFilterAssets';
import {
  AvatarExpressionData,
  drawAvatarBackdrop,
  drawCustomPhotoAvatar,
  drawLiveAvatar,
} from './liveAvatarRenderer';

export type SegmentationEngineStatus = 'idle' | 'loading' | 'ml' | 'fallback';
export type FaceTrackingStatus = 'idle' | 'loading' | 'ml' | 'fallback';

export interface HeadPoseData {
  hasLiveFace: boolean;
  /** Raw column-major 4x4 transform matrix from MediaPipe FaceLandmarker (camera space, unmirrored). */
  matrix: Float32Array | null;
  /** Normalized 0..1 coordinates in unmirrored video space. */
  cx: number;
  cy: number;
  foreheadX: number;
  foreheadY: number;
  chinX: number;
  chinY: number;
  leftEyeX: number;
  leftEyeY: number;
  rightEyeX: number;
  rightEyeY: number;
  faceW: number;
  faceH: number;
  tiltRad: number;
  yaw: number;
  pitch: number;
  mouthOpen: number;
  smile: number;
  /** Relative camera depth factor derived from face width (1.0 ≈ normal distance). */
  depth: number;
  /** Normalized 0..1 contour of MediaPipe's exact 36-point face oval (unmirrored video space). */
  faceOvalNorm: Array<[number, number]>;
  videoWidth: number;
  videoHeight: number;
}

// Exact 36-point MediaPipe FaceLandmarker contour encircling forehead, cheeks, jaw & chin
const FACE_OVAL_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];

// Shared single source of truth for unclipped bleed margins around the video frame
export const AR_OVERLAY_BLEED = {
  left: 0.28,
  right: 0.28,
  top: 0.36,
  bottom: 0.22,
} as const;

interface AmbientLight {
  brightness: number; // 0.72..1.18
  warmthShift: number; // -0.14..0.14
  lastSampleMs: number;
}

/**
 * Adaptive One Euro Filter (Casiez et al., 2012) for jitter-free steady tracking
 * and near-zero lag during fast 3D head turns.
 */
class OneEuroFilter {
  private prevX: number | null = null;
  private prevDx = 0;
  private minCutoff: number;
  private beta: number;
  private dCutoff: number;

  constructor(minCutoff = 1.6, beta = 0.04, dCutoff = 1.0) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  public setParams(minCutoff: number, beta: number): void {
    this.minCutoff = minCutoff;
    this.beta = beta;
  }

  private alpha(cutoff: number, dt: number): number {
    const tau = 1 / (2 * Math.PI * Math.max(0.05, cutoff));
    return 1 / (1 + tau / Math.max(0.001, dt));
  }

  public filter(value: number, dt: number): number {
    if (!Number.isFinite(value)) {
      return this.prevX !== null && Number.isFinite(this.prevX) ? this.prevX : 0;
    }
    if (this.prevX === null || !Number.isFinite(this.prevX)) {
      this.prevX = value;
      this.prevDx = 0;
      return value;
    }
    const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0.005, 0.1);
    const rawDx = (value - this.prevX) / safeDt;
    const aD = this.alpha(this.dCutoff, safeDt);
    const dx = this.prevDx + aD * (rawDx - this.prevDx);
    this.prevDx = Number.isFinite(dx) ? dx : 0;
    const cutoff = this.minCutoff + this.beta * Math.abs(this.prevDx);
    const a = this.alpha(cutoff, safeDt);
    const next = this.prevX + a * (value - this.prevX);
    if (!Number.isFinite(next)) {
      this.prevX = value;
      this.prevDx = 0;
      return value;
    }
    this.prevX = next;
    return next;
  }

  public filterAngle(value: number, dt: number): number {
    if (!Number.isFinite(value)) {
      return this.prevX !== null && Number.isFinite(this.prevX) ? this.prevX : 0;
    }
    if (this.prevX === null || !Number.isFinite(this.prevX)) {
      this.prevX = value;
      this.prevDx = 0;
      return value;
    }
    const unwrapped = this.prevX + normalizeAngleDiff(value, this.prevX);
    return this.filter(unwrapped, dt);
  }

  public reset(): void {
    this.prevX = null;
    this.prevDx = 0;
  }
}

function isValidLandmark(pt: { x?: number; y?: number } | undefined | null): pt is { x: number; y: number } {
  return Boolean(pt && Number.isFinite(pt.x) && Number.isFinite(pt.y));
}

const BACK_SHELL_COLORS: Partial<Record<CameraFunFilter, { dark: string; mid: string; rim: string }>> = {
  hijabEmerald: { dark: '#04382A', mid: '#065F46', rim: '#059669' },
  hijabRose: { dark: '#5A1B32', mid: '#8F3A56', rim: '#C2637F' },
  hijabNavy: { dark: '#07142B', mid: '#0F254E', rim: '#1E3A8A' },
  turbanRoyal: { dark: '#8F7E5B', mid: '#C8B994', rim: '#EAE0C6' },
  wigLongBrown: { dark: '#1D120A', mid: '#3A2313', rim: '#5E3B21' },
  wigBlondeBob: { dark: '#6E4C1B', mid: '#A87C38', rim: '#DFC07D' },
  wigSilver: { dark: '#4B5563', mid: '#8B95A3', rim: '#D1D5DB' },
  wigPinkAnime: { dark: '#7C2950', mid: '#C05688', rim: '#F29CC2' },
  wigRainbow: { dark: '#3B1E66', mid: '#7E3AF2', rim: '#EC4899' },
};

const WASM_SOURCES = [
  '/mediapipe-wasm',
  'https://www.gstatic.com/mediapipe/tasks-vision/1.5.0',
];
const SEG_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

type VisionModule = typeof import('@mediapipe/tasks-vision');

let cachedVisionCtxPromise: Promise<{ vision: VisionModule; filesetResolver: WasmFileset } | null> | null = null;
let cachedSegmenterPromise: Promise<ImageSegmenter | null> | null = null;
let segmenterUnavailable = false;

let cachedFaceLandmarkerPromise: Promise<FaceLandmarker | null> | null = null;
let faceLandmarkerUnavailable = false;
let faceLoadWarned = false;

async function fetchWasmBlobUrl(wasmUrl: string): Promise<string | null> {
  try {
    const res = await fetch(wasmUrl, { credentials: 'same-origin' });
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    // Verify WASM magic bytes (\0asm) before creating blob URL
    const header = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
    if (
      header.length < 4 ||
      header[0] !== 0x00 ||
      header[1] !== 0x61 ||
      header[2] !== 0x73 ||
      header[3] !== 0x6d
    ) {
      return null;
    }
    return URL.createObjectURL(new Blob([buffer], { type: 'application/wasm' }));
  } catch {
    return null;
  }
}

async function getSharedVisionContext(): Promise<{
  vision: VisionModule;
  filesetResolver: WasmFileset;
} | null> {
  if (cachedVisionCtxPromise) return cachedVisionCtxPromise;

  cachedVisionCtxPromise = (async () => {
    try {
      const vision = await import('@mediapipe/tasks-vision');
      for (const base of WASM_SOURCES) {
        try {
          const baseFileset = await vision.FilesetResolver.forVisionTasks(base);
          const blobUrl = await fetchWasmBlobUrl(baseFileset.wasmBinaryPath);
          if (blobUrl) {
            return {
              vision,
              filesetResolver: {
                ...baseFileset,
                wasmBinaryPath: blobUrl,
              },
            };
          }
        } catch {
          // Try next WASM source
        }
      }
      // Final fallback letting MediaPipe load directly from the version-pinned SDK default
      const filesetResolver = await vision.FilesetResolver.forVisionTasks(WASM_SOURCES[1]);
      return { vision, filesetResolver };
    } catch {
      return null;
    }
  })();

  return cachedVisionCtxPromise;
}

async function getOrLoadSegmenter(): Promise<ImageSegmenter | null> {
  if (segmenterUnavailable) return null;
  if (cachedSegmenterPromise) return cachedSegmenterPromise;

  cachedSegmenterPromise = (async () => {
    try {
      const ctx = await getSharedVisionContext();
      if (!ctx) {
        segmenterUnavailable = true;
        return null;
      }
      const { vision, filesetResolver } = ctx;
      try {
        return await vision.ImageSegmenter.createFromOptions(filesetResolver, {
          baseOptions: { modelAssetPath: SEG_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      } catch {
        return await vision.ImageSegmenter.createFromOptions(filesetResolver, {
          baseOptions: { modelAssetPath: SEG_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      }
    } catch {
      segmenterUnavailable = true;
      return null;
    }
  })();

  return cachedSegmenterPromise;
}

async function getOrLoadFaceLandmarker(): Promise<FaceLandmarker | null> {
  if (faceLandmarkerUnavailable) return null;
  if (cachedFaceLandmarkerPromise) return cachedFaceLandmarkerPromise;

  cachedFaceLandmarkerPromise = (async () => {
    try {
      const ctx = await getSharedVisionContext();
      if (!ctx) {
        faceLandmarkerUnavailable = true;
        return null;
      }
      const { vision, filesetResolver } = ctx;
      try {
        return await vision.FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFacialTransformationMatrixes: true,
          outputFaceBlendshapes: true,
        });
      } catch {
        return await vision.FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFacialTransformationMatrixes: true,
          outputFaceBlendshapes: true,
        });
      }
    } catch (err) {
      faceLandmarkerUnavailable = true;
      if (!faceLoadWarned) {
        faceLoadWarned = true;
        console.warn('[CameraAR] FaceLandmarker failed to load; using safe centered fallback.', err);
      }
      return null;
    }
  })();

  return cachedFaceLandmarkerPromise;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number
): void {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const ir = iw / ih;
  const cr = w / h;
  let dw = w;
  let dh = h;
  if (ir > cr) {
    dh = h;
    dw = h * ir;
  } else {
    dw = w;
    dh = w / ir;
  }
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function buildCssToneFilter(settings: CameraBgSettings): string {
  const parts: string[] = [];
  if (settings.brightness !== 100) {
    parts.push(`brightness(${(settings.brightness / 100).toFixed(2)})`);
  }
  if (settings.warmth > 0) {
    parts.push(`sepia(${(settings.warmth * 0.0028).toFixed(2)})`);
    parts.push(`saturate(${(1 + settings.warmth * 0.0025).toFixed(2)})`);
  }
  const tone: CameraToneFilter = settings.toneFilter;
  if (tone === 'softGlow') {
    parts.push('brightness(1.06) contrast(0.95) saturate(1.08)');
  } else if (tone === 'peach') {
    parts.push('brightness(1.05) contrast(0.96) saturate(1.16) sepia(0.14) hue-rotate(-8deg)');
  } else if (tone === 'goldenHour') {
    parts.push('sepia(0.32) saturate(1.32) brightness(1.06) contrast(1.04)');
  } else if (tone === 'warm') {
    parts.push('sepia(0.24) saturate(1.18) brightness(1.03)');
  } else if (tone === 'cool') {
    parts.push('hue-rotate(12deg) saturate(0.95) brightness(1.04) contrast(1.04)');
  } else if (tone === 'mintFresh') {
    parts.push('hue-rotate(18deg) brightness(1.06) saturate(1.06) contrast(0.98)');
  } else if (tone === 'vivid') {
    parts.push('saturate(1.38) contrast(1.08)');
  } else if (tone === 'dreamy') {
    parts.push('brightness(1.08) contrast(0.9) saturate(1.18) hue-rotate(-14deg)');
  } else if (tone === 'cinematic') {
    parts.push('contrast(1.16) saturate(0.92) sepia(0.12) brightness(0.98)');
  } else if (tone === 'vintage') {
    parts.push('sepia(0.45) contrast(0.92) brightness(1.04) saturate(0.88)');
  } else if (tone === 'bw') {
    parts.push('grayscale(1) contrast(1.12)');
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

interface FaceAnchor {
  // Screen-ordered eye centers (always leftEye.x <= rightEye.x)
  leftEyeX: number;
  leftEyeY: number;
  rightEyeX: number;
  rightEyeY: number;
  cx: number; // midpoint between eyes
  cy: number;
  eyeDist: number;
  // Anatomical landmarks (mirrored-aware canvas coords)
  foreheadX: number;
  foreheadY: number;
  chinX: number;
  chinY: number;
  noseX: number;
  noseY: number;
  noseBaseX: number;
  noseBaseY: number;
  philtrumX: number;
  philtrumY: number;
  leftCheekX: number;
  leftCheekY: number;
  rightCheekX: number;
  rightCheekY: number;
  // Proportions & 3D orientation
  faceW: number; // cheekbone-to-cheekbone width
  faceH: number; // forehead-to-chin height
  tiltRad: number; // roll angle in [-PI/2, PI/2]
  yaw: number; // -1 (turned left) .. +1 (turned right)
  pitch: number; // -1 (looking up) .. +1 (looking down)
  mouthOpen: number; // 0..1 normalized mouth opening
  smile: number; // 0..1 normalized smile width
  // Head velocity for secondary spring physics (tassels, ears, snow wind)
  vx: number;
  vy: number;
  sway: number; // spring-damped horizontal lag
  earLag: number; // spring-damped vertical/tilt bounce
  // Exact 36-point real face oval contour for Zoom/Meet-grade occlusion & hijab/wig wrapping
  faceOval: Array<[number, number]>;
}

const ALL_FUN_FILTERS = new Set<CameraFunFilter>([
  'sparkles',
  'crown',
  'royalTiara',
  'flowerCrown',
  'angelHalo',
  'devilHorns',
  'catEars',
  'bunnyEars',
  'butterflies',
  'heartEyes',
  'coolGlasses',
  'nerdGlasses',
  'partyHat',
  'graduationCap',
  'chefHat',
  'pirate',
  'rainbowHalo',
  'musicNotes',
  'fireAura',
  'mustache',
  'hearts',
  'snowFlakes',
  // Hats
  'wizardHat',
  'cowboyHat',
  'topHat',
  'cap',
  'beret',
  'sunHat',
  'explorerHat',
  // Headwear / Scarves / Turbans
  'hijabTurkish',
  'hijabEmerald',
  'hijabRose',
  'hijabNavy',
  'turbanRoyal',
  'bandana',
  // Wigs
  'wigLongBrown',
  'wigBlondeBob',
  'wigCurlyAfro',
  'wigRainbow',
  'wigSilver',
  'wigPinkAnime',
]);

function normalizeAngleDiff(target: number, current: number): number {
  let d = target - current;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

/**
 * Real-time dual-engine camera processor:
 * - Virtual background hide / blur / solid color / custom or preset image (MediaPipe Selfie Segmenter + offline fallback)
 * - Skin-smoothing beauty glow, brightness, warmth & artistic color tones
 * - Real-time cartoon / anime / comic / oil-paint / sketch / pop-art transformation
 * - Proportionally aligned, physics-animated hats, headwear/scarves, wigs & face filters
 */
export class CameraBackgroundProcessor {
  private segmenter: ImageSegmenter | null = null;
  private faceLandmarker: FaceLandmarker | null = null;
  private status: SegmentationEngineStatus = 'idle';
  private faceStatus: FaceTrackingStatus = 'idle';
  private onStatusChange?: (status: SegmentationEngineStatus) => void;
  private onFaceStatusChange?: (status: FaceTrackingStatus) => void;

  private personCanvas = document.createElement('canvas');
  private beautyCanvas = document.createElement('canvas');
  private cartoonCanvas = document.createElement('canvas');
  private cartoonBlurCanvas = document.createElement('canvas');
  private arOverlayCanvas = document.createElement('canvas');
  private arMaskCanvas = document.createElement('canvas');
  private arBleedCanvas = document.createElement('canvas');
  private compositeCanvas = document.createElement('canvas');
  private activeFilterKey: CameraFunFilter = 'none';
  private lightingCanvas = document.createElement('canvas');
  private maskCanvas = document.createElement('canvas');
  private maskSmoothCanvas = document.createElement('canvas');
  private sampleCanvas = document.createElement('canvas');
  private maskImageData: ImageData | null = null;
  private cartoonImageData: ImageData | null = null;
  private cartoonLuma: Float32Array | null = null;
  private bgRefPixels: Uint8ClampedArray | null = null;
  private bgRefSize = { w: 0, h: 0 };
  private ambientLight: AmbientLight = { brightness: 1, warmthShift: 0, lastSampleMs: 0 };
  private lastSegTs = -1;
  private lastFaceTs = -1;
  private lastFaceSeenMs = 0;
  private lastRenderMs = 0;
  private initStarted = false;
  private faceInitStarted = false;
  private smoothFace: FaceAnchor | null = null;
  private filters = {
    cx: new OneEuroFilter(1.8, 0.045),
    cy: new OneEuroFilter(1.8, 0.045),
    foreheadX: new OneEuroFilter(1.8, 0.045),
    foreheadY: new OneEuroFilter(1.8, 0.045),
    faceW: new OneEuroFilter(1.3, 0.03),
    faceH: new OneEuroFilter(1.3, 0.03),
    eyeDist: new OneEuroFilter(1.4, 0.03),
    roll: new OneEuroFilter(2.0, 0.08),
    yaw: new OneEuroFilter(1.8, 0.07),
    pitch: new OneEuroFilter(1.8, 0.07),
    mouthOpen: new OneEuroFilter(2.6, 0.05),
    smile: new OneEuroFilter(2.2, 0.04),
    eyeBlinkLeft: new OneEuroFilter(3.4, 0.08),
    eyeBlinkRight: new OneEuroFilter(3.4, 0.08),
    browRaiseLeft: new OneEuroFilter(2.2, 0.04),
    browRaiseRight: new OneEuroFilter(2.2, 0.04),
    browFurrow: new OneEuroFilter(2.2, 0.04),
    mouthPucker: new OneEuroFilter(2.6, 0.05),
    cheekPuff: new OneEuroFilter(2.0, 0.04),
  };
  private swayVel = 0;
  private earVel = 0;
  private hasLiveFace = false;
  private trackingWarned = false;
  private lastFrameKey = '';
  private lastRawMatrix: Float32Array | null = null;
  private baseCanvas = document.createElement('canvas');
  private smoothExpr = {
    eyeBlinkLeft: 0,
    eyeBlinkRight: 0,
    browRaiseLeft: 0,
    browRaiseRight: 0,
    browFurrow: 0,
    mouthPucker: 0,
    cheekPuff: 0,
  };
  private lastIdleBlinkMs = 0;
  private idleBlinkEndMs = 0;
  private trackingInputCanvas = document.createElement('canvas');
  private lastFaceInferMs = 12;
  private lastFaceDetectCallMs = 0;
  private avatarResponsiveness: AvatarResponsiveness = 'fast';

  constructor(
    onStatusChange?: (status: SegmentationEngineStatus) => void,
    onFaceStatusChange?: (status: FaceTrackingStatus) => void
  ) {
    this.onStatusChange = onStatusChange;
    this.onFaceStatusChange = onFaceStatusChange;
  }

  public getStatus(): SegmentationEngineStatus {
    return this.status;
  }

  public getFaceStatus(): FaceTrackingStatus {
    return this.faceStatus;
  }

  public getBaseCanvas(): HTMLCanvasElement {
    return this.baseCanvas;
  }

  public hasBackgroundReference(): boolean {
    return this.bgRefPixels !== null;
  }

  public ensureEngine(): void {
    if (this.initStarted) return;
    this.initStarted = true;
    this.setStatus('loading');
    getOrLoadSegmenter().then((seg) => {
      if (seg) {
        this.segmenter = seg;
        this.setStatus('ml');
      } else {
        this.setStatus('fallback');
      }
    });
  }

  public ensureFaceEngine(): void {
    if (this.faceInitStarted) return;
    this.faceInitStarted = true;
    this.setFaceStatus('loading');
    getOrLoadFaceLandmarker().then((fl) => {
      if (fl) {
        this.faceLandmarker = fl;
        this.setFaceStatus('ml');
      } else {
        this.setFaceStatus('fallback');
      }
    });
  }

  private setStatus(next: SegmentationEngineStatus): void {
    if (this.status === next) return;
    this.status = next;
    this.onStatusChange?.(next);
  }

  private setFaceStatus(next: FaceTrackingStatus): void {
    if (this.faceStatus === next) return;
    this.faceStatus = next;
    this.onFaceStatusChange?.(next);
  }

  public captureBackgroundReference(video: HTMLVideoElement): boolean {
    if (!video.videoWidth || !video.videoHeight) return false;
    const sw = 160;
    const sh = Math.max(90, Math.round((video.videoHeight / video.videoWidth) * sw));
    this.sampleCanvas.width = sw;
    this.sampleCanvas.height = sh;
    const sctx = this.sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!sctx) return false;
    sctx.drawImage(video, 0, 0, sw, sh);
    this.bgRefPixels = new Uint8ClampedArray(sctx.getImageData(0, 0, sw, sh).data);
    this.bgRefSize = { w: sw, h: sh };
    return true;
  }

  public clearBackgroundReference(): void {
    this.bgRefPixels = null;
  }

  /**
   * Immediately clears smoothing buffers & held pose so the active filter snaps
   * cleanly back to the safe center of the camera preview frame.
   */
  public recenterFilter(): void {
    this.smoothFace = null;
    this.lastRawMatrix = null;
    this.swayVel = 0;
    this.earVel = 0;
    this.hasLiveFace = false;
    this.lastFaceSeenMs = 0;
    this.lastRenderMs = 0;
    this.smoothExpr = {
      eyeBlinkLeft: 0,
      eyeBlinkRight: 0,
      browRaiseLeft: 0,
      browRaiseRight: 0,
      browFurrow: 0,
      mouthPucker: 0,
      cheekPuff: 0,
    };
    Object.values(this.filters).forEach((f) => f.reset());
  }

  /**
   * Adjusts One Euro responsiveness live without resetting head tracking.
   * Prioritizes near-instant mouth & blink response above secondary motion.
   */
  public setAvatarResponsiveness(mode: AvatarResponsiveness): void {
    if (this.avatarResponsiveness === mode) return;
    this.avatarResponsiveness = mode;
    if (mode === 'fast') {
      this.filters.cx.setParams(3.4, 0.09);
      this.filters.cy.setParams(3.4, 0.09);
      this.filters.faceW.setParams(2.2, 0.05);
      this.filters.faceH.setParams(2.2, 0.05);
      this.filters.roll.setParams(3.8, 0.14);
      this.filters.yaw.setParams(3.6, 0.13);
      this.filters.pitch.setParams(3.6, 0.13);
      this.filters.mouthOpen.setParams(6.2, 0.18);
      this.filters.smile.setParams(4.4, 0.1);
      this.filters.eyeBlinkLeft.setParams(7.4, 0.2);
      this.filters.eyeBlinkRight.setParams(7.4, 0.2);
      this.filters.browRaiseLeft.setParams(4.2, 0.09);
      this.filters.browRaiseRight.setParams(4.2, 0.09);
      this.filters.browFurrow.setParams(4.0, 0.08);
      this.filters.mouthPucker.setParams(5.2, 0.14);
    } else if (mode === 'balanced') {
      this.filters.cx.setParams(2.1, 0.055);
      this.filters.cy.setParams(2.1, 0.055);
      this.filters.faceW.setParams(1.5, 0.035);
      this.filters.faceH.setParams(1.5, 0.035);
      this.filters.roll.setParams(2.4, 0.09);
      this.filters.yaw.setParams(2.2, 0.085);
      this.filters.pitch.setParams(2.2, 0.085);
      this.filters.mouthOpen.setParams(3.8, 0.1);
      this.filters.smile.setParams(2.8, 0.06);
      this.filters.eyeBlinkLeft.setParams(4.8, 0.12);
      this.filters.eyeBlinkRight.setParams(4.8, 0.12);
      this.filters.browRaiseLeft.setParams(2.8, 0.055);
      this.filters.browRaiseRight.setParams(2.8, 0.055);
      this.filters.browFurrow.setParams(2.6, 0.05);
      this.filters.mouthPucker.setParams(3.4, 0.08);
    } else {
      this.filters.cx.setParams(1.25, 0.025);
      this.filters.cy.setParams(1.25, 0.025);
      this.filters.faceW.setParams(0.95, 0.02);
      this.filters.faceH.setParams(0.95, 0.02);
      this.filters.roll.setParams(1.4, 0.045);
      this.filters.yaw.setParams(1.3, 0.04);
      this.filters.pitch.setParams(1.3, 0.04);
      this.filters.mouthOpen.setParams(2.2, 0.05);
      this.filters.smile.setParams(1.8, 0.03);
      this.filters.eyeBlinkLeft.setParams(3.0, 0.07);
      this.filters.eyeBlinkRight.setParams(3.0, 0.07);
      this.filters.browRaiseLeft.setParams(1.7, 0.03);
      this.filters.browRaiseRight.setParams(1.7, 0.03);
      this.filters.browFurrow.setParams(1.6, 0.03);
      this.filters.mouthPucker.setParams(2.0, 0.04);
    }
  }

  /**
   * Renders the full Live Cartoon Avatar / Puppet Mode frame strictly inside `outCanvas`.
   * Gracefully falls back to the normal live camera video if MediaPipe tracking fails to load.
   */
  public renderAvatarFrame(
    video: HTMLVideoElement,
    outCanvas: HTMLCanvasElement,
    settings: CameraBgSettings,
    mirrored: boolean,
    bgImage: HTMLImageElement | null,
    customAvatar?: { img: HTMLImageElement; settings: CustomAvatarSettings } | null,
    audioMouthLevel = 0
  ): void {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return;

    const maxW = 640;
    const scale = vw > maxW ? maxW / vw : 1;
    const w = Math.max(160, Math.round(vw * scale));
    const h = Math.max(120, Math.round(vh * scale));

    if (outCanvas.width !== w || outCanvas.height !== h) {
      outCanvas.width = w;
      outCanvas.height = h;
    }

    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;

    if (!this.faceInitStarted) {
      this.ensureFaceEngine();
    }

    this.setAvatarResponsiveness(settings.avatarResponsiveness || 'fast');

    // Smooth fallback: show live normal video cleanly if MediaPipe tracking is unavailable
    if (this.faceStatus === 'fallback') {
      outCtx.clearRect(0, 0, w, h);
      outCtx.save();
      if (mirrored) {
        outCtx.translate(w, 0);
        outCtx.scale(-1, 1);
      }
      outCtx.drawImage(video, 0, 0, w, h);
      outCtx.restore();
      return;
    }

    const now = performance.now();
    const t = now / 1000;
    const anchor = this.detectFaceAnchor(video, w, h, mirrored);

    // Gentle natural idle blink when no face is currently detected yet
    let blinkL = this.smoothExpr.eyeBlinkLeft;
    let blinkR = this.smoothExpr.eyeBlinkRight;
    if (!this.hasLiveFace) {
      if (now - this.lastIdleBlinkMs > 3400 + Math.sin(t) * 600) {
        this.lastIdleBlinkMs = now;
        this.idleBlinkEndMs = now + 180;
      }
      const idleBlink = now < this.idleBlinkEndMs ? Math.sin(((this.idleBlinkEndMs - now) / 180) * Math.PI) : 0;
      blinkL = idleBlink;
      blinkR = idleBlink;
    }

    // Fast mouth sync with optional lightweight audio RMS fallback if landmarks drop/lag
    const safeAudio = Number.isFinite(audioMouthLevel) ? clamp(audioMouthLevel, 0, 1) : 0;
    const jawCombined = this.hasLiveFace
      ? Math.max(anchor.mouthOpen, safeAudio * 0.72)
      : Math.max(anchor.mouthOpen, safeAudio);

    // Safe center clamping & scale calibration
    const rawScale = Number(settings.filterScale ?? 100);
    const userScale = clamp(Number.isFinite(rawScale) ? rawScale / 100 : 1, 0.75, 1.35);
    const rawOffset = Number(settings.filterOffsetY ?? 0);
    const userOffsetY = clamp(Number.isFinite(rawOffset) ? rawOffset : 0, -40, 40) * 0.004;

    const expr: AvatarExpressionData = {
      hasLiveFace: this.hasLiveFace,
      cx: this.hasLiveFace ? clamp(anchor.cx / Math.max(1, w), 0.25, 0.75) : 0.5,
      cy: this.hasLiveFace
        ? clamp(anchor.cy / Math.max(1, h) + 0.04 + userOffsetY, 0.28, 0.66)
        : 0.47 + userOffsetY,
      faceScale: this.hasLiveFace
        ? clamp((anchor.faceW / Math.max(1, Math.min(w, h))) / 0.44 * userScale, 0.76, 1.3)
        : userScale,
      yaw: clamp(anchor.yaw * 0.95, -0.75, 0.75),
      pitch: clamp(anchor.pitch * 0.9, -0.55, 0.55),
      roll: clamp(anchor.tiltRad, -0.65, 0.65),
      eyeBlinkLeft: clamp(blinkL, 0, 1),
      eyeBlinkRight: clamp(blinkR, 0, 1),
      browRaiseLeft: clamp(this.smoothExpr.browRaiseLeft, 0, 1),
      browRaiseRight: clamp(this.smoothExpr.browRaiseRight, 0, 1),
      browFurrow: clamp(this.smoothExpr.browFurrow, 0, 1),
      jawOpen: clamp(jawCombined, 0, 1),
      mouthSmile: clamp(anchor.smile, 0, 1),
      mouthPucker: clamp(this.smoothExpr.mouthPucker, 0, 1),
      cheekPuff: clamp(this.smoothExpr.cheekPuff, 0, 1),
      sway: clamp(anchor.sway, -0.45, 0.45),
      earLag: clamp(anchor.earLag, -0.35, 0.35),
      time: t,
    };

    outCtx.clearRect(0, 0, w, h);
    outCtx.save();
    outCtx.beginPath();
    outCtx.rect(0, 0, w, h);
    outCtx.clip();

    // Prioritize mouth/blink responsiveness over ambient bokeh when moving/talking or on busy devices
    const lowOverhead = Math.abs(expr.yaw) > 0.22 || expr.jawOpen > 0.25 || this.lastFaceInferMs > 28;

    // Backdrop matches selected studio background mode smoothly!
    if (settings.mode === 'transparent') {
      // Leave background clear so the puppet floats right over the whiteboard!
    } else if (settings.mode === 'color') {
      outCtx.fillStyle = settings.solidColor || '#0F172A';
      outCtx.fillRect(0, 0, w, h);
    } else if (settings.mode === 'image' && bgImage && bgImage.complete && (bgImage.naturalWidth > 0 || bgImage.width > 0)) {
      drawCoverImage(outCtx, bgImage, w, h);
    } else if (settings.mode === 'blur') {
      outCtx.save();
      if (mirrored) {
        outCtx.translate(w, 0);
        outCtx.scale(-1, 1);
      }
      const blurPx = Math.max(8, Math.min(26, settings.blurStrength + 6));
      const pad = blurPx * 1.1;
      outCtx.filter = `blur(${blurPx}px)`;
      outCtx.drawImage(video, -pad, -pad, w + pad * 2, h + pad * 2);
      outCtx.filter = 'none';
      outCtx.restore();
    } else {
      drawAvatarBackdrop(outCtx, w, h, settings.avatarId, t, lowOverhead);
    }

    if (customAvatar && customAvatar.img.complete && (customAvatar.img.naturalWidth > 0 || customAvatar.img.width > 0)) {
      drawCustomPhotoAvatar(outCtx, w, h, customAvatar.img, customAvatar.settings, expr);
    } else {
      drawLiveAvatar(outCtx, w, h, settings.avatarId, expr);
    }
    outCtx.restore();
  }

  /**
   * Renders the unmirrored base video frame (with ImageSegmenter background effects,
   * beauty glow, tones & cartoon styling) into `this.baseCanvas` and returns live
   * 3D HeadPoseData (including raw 4x4 MediaPipe facialTransformationMatrixes) for
   * our Three.js WebGL AR renderer.
   */
  public renderBaseAndDetect(
    video: HTMLVideoElement,
    settings: CameraBgSettings,
    bgImage: HTMLImageElement | null
  ): HeadPoseData | null {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return null;

    const maxW = 640;
    const scale = vw > maxW ? maxW / vw : 1;
    const w = Math.max(160, Math.round(vw * scale));
    const h = Math.max(120, Math.round(vh * scale));

    if (this.baseCanvas.width !== w || this.baseCanvas.height !== h) {
      this.baseCanvas.width = w;
      this.baseCanvas.height = h;
    }

    // Reuse renderFrame strictly unmirrored without 2D funFilter overlay so WebGL owns mirroring + 3D AR!
    const baseSettings: CameraBgSettings =
      settings.funFilter === 'none' ? settings : { ...settings, funFilter: 'none' };
    this.renderFrame(video, this.baseCanvas, baseSettings, false, bgImage);

    if (settings.funFilter === 'none') {
      return null;
    }

    if (ALL_FUN_FILTERS.has(settings.funFilter) && !this.faceInitStarted) {
      this.ensureFaceEngine();
    }

    const anchor = this.detectFaceAnchor(video, w, h, false);
    const hasMatrix =
      this.hasLiveFace &&
      this.lastRawMatrix !== null &&
      this.lastRawMatrix.length === 16;

    return {
      hasLiveFace: this.hasLiveFace,
      matrix: hasMatrix ? this.lastRawMatrix : null,
      cx: clamp(anchor.cx / w, 0.05, 0.95),
      cy: clamp(anchor.cy / h, 0.05, 0.95),
      foreheadX: clamp(anchor.foreheadX / w, 0.05, 0.95),
      foreheadY: clamp(anchor.foreheadY / h, 0.02, 0.85),
      chinX: clamp(anchor.chinX / w, 0.05, 0.95),
      chinY: clamp(anchor.chinY / h, 0.1, 0.98),
      leftEyeX: clamp(anchor.leftEyeX / w, 0.02, 0.98),
      leftEyeY: clamp(anchor.leftEyeY / h, 0.02, 0.98),
      rightEyeX: clamp(anchor.rightEyeX / w, 0.02, 0.98),
      rightEyeY: clamp(anchor.rightEyeY / h, 0.02, 0.98),
      faceW: clamp(anchor.faceW / w, 0.12, 0.85),
      faceH: clamp(anchor.faceH / h, 0.16, 0.95),
      tiltRad: anchor.tiltRad,
      yaw: anchor.yaw,
      pitch: anchor.pitch,
      mouthOpen: anchor.mouthOpen,
      smile: anchor.smile,
      depth: clamp((anchor.faceW / Math.max(1, w)) / 0.34, 0.45, 2.2),
      faceOvalNorm: anchor.faceOval.map(([ox, oy]) => [
        clamp(ox / Math.max(1, w), 0, 1),
        clamp(oy / Math.max(1, h), 0, 1),
      ]),
      videoWidth: w,
      videoHeight: h,
    };
  }

  public renderFrame(
    video: HTMLVideoElement,
    outCanvas: HTMLCanvasElement,
    settings: CameraBgSettings,
    mirrored: boolean,
    bgImage: HTMLImageElement | null,
    overlayCanvas?: HTMLCanvasElement | null
  ): void {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return;

    const maxW = 640;
    const scale = vw > maxW ? maxW / vw : 1;
    const w = Math.max(160, Math.round(vw * scale));
    const h = Math.max(120, Math.round(vh * scale));

    if (outCanvas.width !== w || outCanvas.height !== h) {
      outCanvas.width = w;
      outCanvas.height = h;
    }
    if (this.personCanvas.width !== w || this.personCanvas.height !== h) {
      this.personCanvas.width = w;
      this.personCanvas.height = h;
    }

    const outCtx = outCanvas.getContext('2d');
    const pCtx = this.personCanvas.getContext('2d');
    if (!outCtx || !pCtx) return;

    const needsBgSeg = settings.mode !== 'none';
    if (needsBgSeg && !this.initStarted) {
      this.ensureEngine();
    }
    if (ALL_FUN_FILTERS.has(settings.funFilter) && !this.faceInitStarted) {
      this.ensureFaceEngine();
    }

    const toneFilter = buildCssToneFilter(settings);

    // 1. Prepare foreground person frame (with optional skin smoothing & tone applied cleanly!)
    pCtx.clearRect(0, 0, w, h);
    pCtx.save();
    if (mirrored) {
      pCtx.translate(w, 0);
      pCtx.scale(-1, 1);
    }
    if (toneFilter !== 'none') pCtx.filter = toneFilter;
    pCtx.drawImage(video, 0, 0, w, h);
    pCtx.filter = 'none';
    pCtx.restore();

    // Gentle dual-pass skin-smoothing & radiant glow (never smears edges!)
    if (settings.beautySmooth > 0) {
      if (this.beautyCanvas.width !== w || this.beautyCanvas.height !== h) {
        this.beautyCanvas.width = w;
        this.beautyCanvas.height = h;
      }
      const bCtx = this.beautyCanvas.getContext('2d');
      if (bCtx) {
        const s = settings.beautySmooth / 100;
        bCtx.clearRect(0, 0, w, h);
        bCtx.filter = `blur(${(2.2 + s * 5.2).toFixed(1)}px) brightness(${(1.03 + s * 0.08).toFixed(2)})`;
        bCtx.drawImage(this.personCanvas, 0, 0, w, h);
        bCtx.filter = 'none';

        // Blend soft blurred copy delicately over person
        pCtx.save();
        pCtx.globalAlpha = 0.24 + s * 0.34;
        pCtx.globalCompositeOperation = 'source-atop';
        pCtx.drawImage(this.beautyCanvas, 0, 0, w, h);

        // Subtle luminous soft-light lift for fresh skin appearance
        if (s > 0.2) {
          pCtx.globalAlpha = (s - 0.15) * 0.18;
          pCtx.globalCompositeOperation = 'screen';
          pCtx.drawImage(this.beautyCanvas, 0, 0, w, h);
        }
        pCtx.restore();
      }
    }

    // Subtle soft warmth peach tint overlay (on tone === softGlow or warmth > 0)
    if (settings.warmth > 0 || settings.toneFilter === 'softGlow') {
      pCtx.save();
      pCtx.globalCompositeOperation = 'source-atop';
      const wAlpha =
        settings.toneFilter === 'softGlow'
          ? 0.08 + settings.warmth * 0.0012
          : settings.warmth * 0.0014;
      pCtx.fillStyle = `rgba(255, 224, 200, ${Math.min(0.22, wAlpha).toFixed(3)})`;
      pCtx.fillRect(0, 0, w, h);
      pCtx.restore();
    }

    // 1b. Optional real-time Cartoon / Anime / Comic / Sketch transformation
    if (settings.cartoonStyle !== 'none') {
      this.applyCartoonStyle(
        pCtx,
        w,
        h,
        settings.cartoonStyle,
        settings.cartoonIntensity
      );
    }

    // 2. Apply background masking only when a virtual background mode is active
    outCtx.clearRect(0, 0, w, h);
    if (!needsBgSeg) {
      outCtx.drawImage(this.personCanvas, 0, 0, w, h);
    } else {
      let maskReady = false;
      if (this.segmenter) {
        const now = performance.now();
        const ts = now <= this.lastSegTs ? this.lastSegTs + 1 : now;
        this.lastSegTs = ts;
        try {
          const result = this.segmenter.segmentForVideo(video, ts);
          const confMask = result.confidenceMasks?.[0];
          if (confMask) {
            maskReady = this.writeConfidenceMask(
              confMask.getAsFloat32Array(),
              confMask.width,
              confMask.height,
              settings.feather
            );
          }
          result.close();
        } catch {
          // Use fallback mask smoothly for this frame
        }
      }
      if (!maskReady) {
        maskReady = this.writeFallbackMask(video, settings);
      }

      if (maskReady) {
        pCtx.save();
        pCtx.globalCompositeOperation = 'destination-in';
        if (settings.feather > 0) {
          pCtx.filter = `blur(${Math.min(10, settings.feather)}px)`;
        }
        if (mirrored) {
          pCtx.translate(w, 0);
          pCtx.scale(-1, 1);
        }
        pCtx.drawImage(this.maskSmoothCanvas, 0, 0, w, h);
        pCtx.filter = 'none';
        pCtx.restore();
      }

      if (settings.mode === 'transparent') {
        outCtx.drawImage(this.personCanvas, 0, 0, w, h);
      } else if (settings.mode === 'blur') {
        outCtx.save();
        if (mirrored) {
          outCtx.translate(w, 0);
          outCtx.scale(-1, 1);
        }
        const blurPx = Math.max(4, Math.min(26, settings.blurStrength));
        const pad = blurPx * 1.1;
        outCtx.filter = `${toneFilter !== 'none' ? `${toneFilter} ` : ''}blur(${blurPx}px)`;
        outCtx.drawImage(video, -pad, -pad, w + pad * 2, h + pad * 2);
        outCtx.filter = 'none';
        outCtx.restore();
        outCtx.drawImage(this.personCanvas, 0, 0, w, h);
      } else if (settings.mode === 'color') {
        outCtx.fillStyle = settings.solidColor || '#0F172A';
        outCtx.fillRect(0, 0, w, h);
        outCtx.drawImage(this.personCanvas, 0, 0, w, h);
      } else if (settings.mode === 'image') {
        if (bgImage && bgImage.complete && (bgImage.naturalWidth > 0 || bgImage.width > 0)) {
          drawCoverImage(outCtx, bgImage, w, h);
        } else {
          outCtx.fillStyle = '#0F172A';
          outCtx.fillRect(0, 0, w, h);
        }
        outCtx.drawImage(this.personCanvas, 0, 0, w, h);
      }
    }

    // 3. Draw 360°-wrapped photorealistic hats, hijabs, turbans, wigs & interactive FX
    if (settings.funFilter !== 'none') {
      const rawAnchor = this.detectFaceAnchor(video, w, h, mirrored);
      this.sampleAmbientLighting(this.personCanvas, w, h, rawAnchor);

      // Apply user's quick manual fit calibration (vertical offset & scale) non-destructively!
      const rawScale = Number(settings.filterScale ?? 100);
      const rawOffset = Number(settings.filterOffsetY ?? 0);
      const userScale = clamp(Number.isFinite(rawScale) ? rawScale / 100 : 1, 0.7, 1.45);
      const userOffsetY = ((Number.isFinite(rawOffset) ? clamp(rawOffset, -40, 40) : 0) / 100) * rawAnchor.faceH;
      const anchor: FaceAnchor =
        userScale === 1 && userOffsetY === 0
          ? rawAnchor
          : {
              ...rawAnchor,
              faceW: clamp(rawAnchor.faceW * userScale, w * 0.12, w * 0.9),
              faceH: clamp(rawAnchor.faceH * userScale, h * 0.16, h * 0.95),
              eyeDist: clamp(rawAnchor.eyeDist * userScale, 16, w * 0.55),
              foreheadY: clamp(rawAnchor.foreheadY + userOffsetY, h * 0.02, h * 0.85),
              cy: clamp(rawAnchor.cy + userOffsetY * 0.45, h * 0.08, h * 0.9),
              leftEyeY: clamp(rawAnchor.leftEyeY + userOffsetY * 0.35, 0, h),
              rightEyeY: clamp(rawAnchor.rightEyeY + userOffsetY * 0.35, 0, h),
              noseY: clamp(rawAnchor.noseY + userOffsetY * 0.25, 0, h),
              philtrumY: clamp(rawAnchor.philtrumY + userOffsetY * 0.25, 0, h),
            };

      if (overlayCanvas) {
        const bleedL = Math.round(w * AR_OVERLAY_BLEED.left);
        const bleedR = Math.round(w * AR_OVERLAY_BLEED.right);
        const bleedT = Math.round(h * AR_OVERLAY_BLEED.top);
        const bleedB = Math.round(h * AR_OVERLAY_BLEED.bottom);
        const bw = w + bleedL + bleedR;
        const bh = h + bleedT + bleedB;

        if (this.arBleedCanvas.width !== bw || this.arBleedCanvas.height !== bh) {
          this.arBleedCanvas.width = bw;
          this.arBleedCanvas.height = bh;
        }
        const bleedCtx = this.arBleedCanvas.getContext('2d');
        if (bleedCtx) {
          bleedCtx.clearRect(0, 0, bw, bh);
          bleedCtx.save();
          bleedCtx.translate(bleedL, bleedT);
          this.drawFunFilter(bleedCtx, w, h, settings.funFilter, anchor, performance.now() / 1000, settings.funFilter);
          bleedCtx.restore();

          if (this.isWrapOrHatFilter(settings.funFilter)) {
            this.drawForeheadContactShadow(outCtx, anchor, 0.6, 0.11, 0.32);
          }

          if (this.compositeCanvas.width !== w || this.compositeCanvas.height !== h) {
            this.compositeCanvas.width = w;
            this.compositeCanvas.height = h;
          }
          const compCtx = this.compositeCanvas.getContext('2d');
          if (compCtx) {
            compCtx.clearRect(0, 0, w, h);
            compCtx.drawImage(outCanvas, 0, 0);
            compCtx.drawImage(this.arBleedCanvas, bleedL, bleedT, w, h, 0, 0, w, h);
          }

          if (overlayCanvas.width !== bw || overlayCanvas.height !== bh) {
            overlayCanvas.width = bw;
            overlayCanvas.height = bh;
          }
          const ovCtx = overlayCanvas.getContext('2d');
          if (ovCtx) {
            ovCtx.clearRect(0, 0, bw, bh);
            ovCtx.drawImage(this.arBleedCanvas, 0, 0);
          }
        }
      } else {
        // Unified single-canvas path: strictly clipped inside (0, 0, w, h) matching the
        // camera preview box & mirror transform 1:1 so filters can NEVER leave the frame!
        if (this.isWrapOrHatFilter(settings.funFilter)) {
          this.drawForeheadContactShadow(outCtx, anchor, 0.6, 0.11, 0.32);
        }
        outCtx.save();
        outCtx.beginPath();
        outCtx.rect(0, 0, w, h);
        outCtx.clip();
        this.drawFunFilter(outCtx, w, h, settings.funFilter, anchor, performance.now() / 1000, settings.funFilter);
        outCtx.restore();
      }
    } else if (overlayCanvas) {
      const ovCtx = overlayCanvas.getContext('2d');
      if (ovCtx) ovCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    }
  }

  public getCompositeCanvas(): HTMLCanvasElement {
    return this.compositeCanvas;
  }

  private isWrapOrHatFilter(filter: CameraFunFilter): boolean {
    return (
      filter === 'wizardHat' ||
      filter === 'cowboyHat' ||
      filter === 'topHat' ||
      filter === 'cap' ||
      filter === 'beret' ||
      filter === 'sunHat' ||
      filter === 'explorerHat' ||
      filter === 'turbanRoyal' ||
      filter === 'bandana' ||
      filter === 'hijabTurkish' ||
      filter === 'hijabEmerald' ||
      filter === 'hijabRose' ||
      filter === 'hijabNavy' ||
      filter === 'wigLongBrown' ||
      filter === 'wigBlondeBob' ||
      filter === 'wigCurlyAfro' ||
      filter === 'wigRainbow' ||
      filter === 'wigSilver' ||
      filter === 'wigPinkAnime'
    );
  }

  private buildOvalFallback(cx: number, cy: number, faceW: number, faceH: number): Array<[number, number]> {
    const pts: Array<[number, number]> = [];
    const rx = faceW * 0.48;
    const ry = faceH * 0.5;
    const ocy = cy + faceH * 0.08;
    for (let i = 0; i < FACE_OVAL_INDICES.length; i++) {
      const a = -Math.PI / 2 + (i / FACE_OVAL_INDICES.length) * Math.PI * 2;
      const chinTaper = Math.sin(a) > 0 ? 1 - Math.sin(a) * 0.14 : 1;
      pts.push([cx + Math.cos(a) * rx * chinTaper, ocy + Math.sin(a) * ry]);
    }
    return pts;
  }

  /**
   * Samples the user's real skin/forehead region every ~240ms so hats, hijabs & wigs
   * automatically match the room's brightness & warm/cool lighting temperature.
   */
  private sampleAmbientLighting(
    personCanvas: HTMLCanvasElement,
    w: number,
    h: number,
    face: FaceAnchor
  ): void {
    const now = performance.now();
    if (now - this.ambientLight.lastSampleMs < 240) return;
    this.ambientLight.lastSampleMs = now;
    try {
      const sw = 24;
      const sh = 24;
      if (this.lightingCanvas.width !== sw || this.lightingCanvas.height !== sh) {
        this.lightingCanvas.width = sw;
        this.lightingCanvas.height = sh;
      }
      const lctx = this.lightingCanvas.getContext('2d', { willReadFrequently: true });
      if (!lctx) return;
      const sx = clamp(face.cx - face.faceW * 0.25, 0, Math.max(0, w - 16));
      const sy = clamp(face.foreheadY, 0, Math.max(0, h - 16));
      const sSize = clamp(face.faceW * 0.5, 16, Math.min(w - sx, h - sy));
      lctx.clearRect(0, 0, sw, sh);
      lctx.drawImage(personCanvas, sx, sy, sSize, sSize, 0, 0, sw, sh);
      const d = lctx.getImageData(0, 0, sw, sh).data;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let cnt = 0;
      for (let i = 0; i < d.length; i += 16) {
        if (d[i + 3] < 200) continue;
        sumR += d[i];
        sumG += d[i + 1];
        sumB += d[i + 2];
        cnt++;
      }
      if (cnt < 8) return;
      const avgR = sumR / cnt;
      const avgG = sumG / cnt;
      const avgB = sumB / cnt;
      const luma = (avgR * 0.299 + avgG * 0.587 + avgB * 0.114) / 255;
      // Gently pull toward room brightness (never extreme so assets stay crisp & vivid)
      const targetBright = clamp(0.76 + luma * 0.42, 0.72, 1.16);
      const targetWarm = clamp((avgR - avgB) / 255 * 0.28, -0.1, 0.12);
      this.ambientLight.brightness = this.ambientLight.brightness * 0.72 + targetBright * 0.28;
      this.ambientLight.warmthShift = this.ambientLight.warmthShift * 0.72 + targetWarm * 0.28;
    } catch {
      // Keep neutral lighting if canvas readback is unavailable
    }
  }

  private buildDefaultFace(w: number, h: number, t: number): FaceAnchor {
    const base = Math.min(w, h);
    const faceW = base * 0.44;
    const faceH = faceW * 1.24;
    const cx = w * 0.5 + Math.sin(t * 0.7) * 2;
    const cy = h * 0.43 + Math.cos(t * 0.9) * 1.5;
    const eyeDist = faceW * 0.44;
    return {
      leftEyeX: cx - eyeDist * 0.5,
      leftEyeY: cy,
      rightEyeX: cx + eyeDist * 0.5,
      rightEyeY: cy,
      cx,
      cy,
      eyeDist,
      foreheadX: cx,
      foreheadY: cy - faceH * 0.42,
      chinX: cx,
      chinY: cy + faceH * 0.58,
      noseX: cx,
      noseY: cy + faceH * 0.16,
      noseBaseX: cx,
      noseBaseY: cy + faceH * 0.24,
      philtrumX: cx,
      philtrumY: cy + faceH * 0.3,
      leftCheekX: cx - faceW * 0.5,
      leftCheekY: cy + faceH * 0.12,
      rightCheekX: cx + faceW * 0.5,
      rightCheekY: cy + faceH * 0.12,
      faceW,
      faceH,
      tiltRad: 0,
      yaw: 0,
      pitch: 0,
      mouthOpen: 0,
      smile: 0.2,
      vx: 0,
      vy: 0,
      sway: 0,
      earLag: 0,
      faceOval: this.buildOvalFallback(cx, cy, faceW, faceH),
    };
  }

  private detectFaceAnchor(
    video: HTMLVideoElement,
    w: number,
    h: number,
    mirrored: boolean
  ): FaceAnchor {
    const now = performance.now();
    const dt = this.lastRenderMs > 0 ? clamp((now - this.lastRenderMs) / 1000, 0.008, 0.08) : 0.016;
    this.lastRenderMs = now;
    const t = now / 1000;

    // Reset smoothing buffers whenever preview resolution or mirroring changes
    const frameKey = `${w}x${h}:${mirrored ? 1 : 0}`;
    if (this.lastFrameKey && this.lastFrameKey !== frameKey) {
      this.recenterFilter();
    }
    this.lastFrameKey = frameKey;

    let raw: FaceAnchor | null = null;
    if (this.faceLandmarker) {
      // Adaptive low-latency frame budget: skip stacking detections if previous inference was slow
      const minGapMs = this.lastFaceInferMs > 30 ? 48 : this.lastFaceInferMs > 20 ? 30 : 0;
      const elapsedSinceDetect = now - this.lastFaceDetectCallMs;
      if (minGapMs > 0 && elapsedSinceDetect < minGapMs && this.smoothFace && this.hasLiveFace) {
        return this.smoothFace;
      }
      this.lastFaceDetectCallMs = now;
      const ts = now <= this.lastFaceTs ? this.lastFaceTs + 1 : now;
      this.lastFaceTs = ts;
      try {
        // Downscale tracking input only (<= 480px wide) to cut MediaPipe latency dramatically
        let detectSource: HTMLVideoElement | HTMLCanvasElement = video;
        const vw = video.videoWidth || w;
        const vh = video.videoHeight || h;
        const tw = Math.min(480, vw);
        const th = Math.max(120, Math.round((vh / Math.max(1, vw)) * tw));
        if (vw > 480) {
          if (this.trackingInputCanvas.width !== tw || this.trackingInputCanvas.height !== th) {
            this.trackingInputCanvas.width = tw;
            this.trackingInputCanvas.height = th;
          }
          const tctx = this.trackingInputCanvas.getContext('2d');
          if (tctx) {
            tctx.drawImage(video, 0, 0, tw, th);
            detectSource = this.trackingInputCanvas;
          }
        }
        const t0 = performance.now();
        const res = this.faceLandmarker.detectForVideo(detectSource, ts);
        const inferMs = performance.now() - t0;
        this.lastFaceInferMs = this.lastFaceInferMs * 0.72 + inferMs * 0.28;
        const lm = res.faceLandmarks?.[0];
        const reqIdx = [1, 2, 10, 13, 14, 33, 61, 127, 133, 152, 234, 263, 291, 356, 362, 454];
        const hasValidLm =
          Array.isArray(lm) &&
          lm.length >= 455 &&
          reqIdx.every((idx) => isValidLandmark(lm[idx]));

        if (hasValidLm) {
          const mapX = (nx: number) => clamp(mirrored ? (1 - nx) * w : nx * w, 0, w);
          const mapY = (ny: number) => clamp(ny * h, 0, h);

          // Eye outer corners (averaged with inner corners for rock-solid center!)
          const e1x = (mapX(lm[33].x) + mapX(lm[133].x)) * 0.5;
          const e1y = (mapY(lm[33].y) + mapY(lm[133].y)) * 0.5;
          const e2x = (mapX(lm[263].x) + mapX(lm[362].x)) * 0.5;
          const e2y = (mapY(lm[263].y) + mapY(lm[362].y)) * 0.5;

          // Guarantee screen-space ordering (leftEye.x <= rightEye.x) so mirrored tilt never flips!
          const leftEyeX = e1x <= e2x ? e1x : e2x;
          const leftEyeY = e1x <= e2x ? e1y : e2y;
          const rightEyeX = e1x <= e2x ? e2x : e1x;
          const rightEyeY = e1x <= e2x ? e2y : e1y;

          const cx = clamp((leftEyeX + rightEyeX) * 0.5, w * 0.08, w * 0.92);
          const cy = clamp((leftEyeY + rightEyeY) * 0.5, h * 0.1, h * 0.88);
          const eyeDist = clamp(Math.hypot(rightEyeX - leftEyeX, rightEyeY - leftEyeY), 18, w * 0.48);
          const tiltRad = clamp(Math.atan2(rightEyeY - leftEyeY, rightEyeX - leftEyeX), -1.05, 1.05);

          // Temple landmarks (lm[127], lm[356]) anchor the true skull/crown width & side wrap!
          const t1x = mapX(lm[127].x);
          const t1y = mapY(lm[127].y);
          const t2x = mapX(lm[356].x);
          const t2y = mapY(lm[356].y);
          const templeSpan = Math.hypot(t2x - t1x, t2y - t1y);

          // Cheekbones (also screen-ordered left -> right)
          const c1x = mapX(lm[234].x);
          const c1y = mapY(lm[234].y);
          const c2x = mapX(lm[454].x);
          const c2y = mapY(lm[454].y);
          const leftCheekX = c1x <= c2x ? c1x : c2x;
          const leftCheekY = c1x <= c2x ? c1y : c2y;
          const rightCheekX = c1x <= c2x ? c2x : c1x;
          const rightCheekY = c1x <= c2x ? c2y : c1y;

          const cheekSpan = Math.hypot(rightCheekX - leftCheekX, rightCheekY - leftCheekY);
          const foreheadX = clamp(mapX(lm[10].x), w * 0.06, w * 0.94);
          const foreheadY = clamp(mapY(lm[10].y), h * 0.02, h * 0.8);
          const chinX = mapX(lm[152].x);
          const chinY = mapY(lm[152].y);
          const faceH = clamp(Math.hypot(chinX - foreheadX, chinY - foreheadY), h * 0.16, h * 0.9);

          // True skull width blends temple span, cheekbone span, and invariant eye distance
          const faceW = clamp(
            Math.max(templeSpan * 1.02, cheekSpan * 1.01, eyeDist * 2.18),
            w * 0.14,
            w * 0.82
          );

          const noseX = mapX(lm[1].x);
          const noseY = mapY(lm[1].y);
          const noseBaseX = mapX(lm[2].x);
          const noseBaseY = mapY(lm[2].y);
          const upperLipX = mapX(lm[13].x);
          const upperLipY = mapY(lm[13].y);
          const lowerLipX = mapX(lm[14].x);
          const lowerLipY = mapY(lm[14].y);
          const philtrumX = noseBaseX * 0.56 + upperLipX * 0.44;
          const philtrumY = noseBaseY * 0.56 + upperLipY * 0.44;

          // Mouth opening & smile width ratios (scale-invariant!)
          const lipGap = Math.hypot(lowerLipX - upperLipX, lowerLipY - upperLipY);
          const mouthOpen = clamp((lipGap / faceH - 0.018) / 0.14, 0, 1);
          const m1x = mapX(lm[61].x);
          const m1y = mapY(lm[61].y);
          const m2x = mapX(lm[291].x);
          const m2y = mapY(lm[291].y);
          const mouthW = Math.hypot(m2x - m1x, m2y - m1y);
          const smile = clamp((mouthW / faceW - 0.34) / 0.18, 0, 1);

          // Extract true 3D yaw & pitch from MediaPipe's 4x4 facialTransformationMatrixes
          // (column-major!) with exact front-camera mirror sign matching!
          let yaw = 0;
          let pitch = 0;
          const mat = res.facialTransformationMatrixes?.[0]?.data;
          if (
            mat &&
            mat.length >= 16 &&
            Number.isFinite(mat[0]) &&
            Number.isFinite(mat[5]) &&
            Number.isFinite(mat[8]) &&
            Number.isFinite(mat[9]) &&
            Number.isFinite(mat[10]) &&
            Number.isFinite(mat[12]) &&
            Number.isFinite(mat[13]) &&
            Number.isFinite(mat[14])
          ) {
            if (!this.lastRawMatrix) {
              this.lastRawMatrix = new Float32Array(16);
            }
            for (let mi = 0; mi < 16; mi++) {
              this.lastRawMatrix[mi] = Number.isFinite(mat[mi]) ? mat[mi] : mi % 5 === 0 ? 1 : 0;
            }
            const rawYawRad = Math.atan2(mat[8], Math.max(0.0001, Math.hypot(mat[9], mat[10])));
            const rawPitchRad = Math.atan2(-mat[9], Math.max(0.0001, mat[10]));
            const signedYaw = mirrored ? -rawYawRad : rawYawRad;
            yaw = clamp(signedYaw / 0.95, -1.0, 1.0);
            pitch = clamp(rawPitchRad / 0.85, -0.8, 0.8);
          } else {
            this.lastRawMatrix = null;
            const cheekMidX = (leftCheekX + rightCheekX) * 0.5;
            const cheekMidY = (leftCheekY + rightCheekY) * 0.5;
            const cosT = Math.cos(-tiltRad);
            const sinT = Math.sin(-tiltRad);
            const relNoseX = (noseX - cheekMidX) * cosT - (noseY - cheekMidY) * sinT;
            yaw = clamp(relNoseX / Math.max(20, faceW * 0.36), -1.0, 1.0);
            const relEyeToNose = Math.hypot(noseX - cx, noseY - cy);
            pitch = clamp((relEyeToNose / faceH - 0.34) / 0.18, -0.75, 0.75);
          }

          // Guard against any non-finite derived values before committing
          const coreValid = [cx, cy, foreheadX, foreheadY, faceW, faceH, eyeDist, tiltRad, yaw, pitch].every(
            Number.isFinite
          );

          // Extract MediaPipe Face Blendshapes for Live Avatar Mode (eye blink, brows, jaw, smile, pucker, puff)
          const blendCategories = res.faceBlendshapes?.[0]?.categories;
          let rawBlinkL = 0;
          let rawBlinkR = 0;
          let rawBrowL = 0;
          let rawBrowR = 0;
          let rawBrowFurrow = 0;
          let rawJawOpen = mouthOpen;
          let rawSmile = smile;
          let rawPucker = 0;
          let rawCheekPuff = 0;

          if (Array.isArray(blendCategories) && blendCategories.length > 0) {
            const bm = new Map<string, number>();
            for (let bi = 0; bi < blendCategories.length; bi++) {
              const cat = blendCategories[bi];
              if (cat && typeof cat.categoryName === 'string' && Number.isFinite(cat.score)) {
                bm.set(cat.categoryName, clamp(cat.score, 0, 1));
              }
            }
            const bL = bm.get('eyeBlinkLeft') ?? 0;
            const bR = bm.get('eyeBlinkRight') ?? 0;
            // Match front-camera mirror orientation so winking your left eye winks the avatar's left side on screen
            rawBlinkL = mirrored ? bL : bR;
            rawBlinkR = mirrored ? bR : bL;
            const brOutL = bm.get('browOuterUpLeft') ?? 0;
            const brOutR = bm.get('browOuterUpRight') ?? 0;
            const brIn = bm.get('browInnerUp') ?? 0;
            rawBrowL = clamp((mirrored ? brOutL : brOutR) * 0.72 + brIn * 0.45, 0, 1);
            rawBrowR = clamp((mirrored ? brOutR : brOutL) * 0.72 + brIn * 0.45, 0, 1);
            rawBrowFurrow = clamp(((bm.get('browDownLeft') ?? 0) + (bm.get('browDownRight') ?? 0)) * 0.65, 0, 1);
            rawJawOpen = clamp(bm.get('jawOpen') ?? mouthOpen, 0, 1);
            rawSmile = clamp(((bm.get('mouthSmileLeft') ?? 0) + (bm.get('mouthSmileRight') ?? 0)) * 0.58, 0, 1);
            rawPucker = clamp((bm.get('mouthPucker') ?? 0) * 0.85 + (bm.get('mouthFunnel') ?? 0) * 0.5, 0, 1);
            rawCheekPuff = clamp(bm.get('cheekPuff') ?? 0, 0, 1);
          } else if (isValidLandmark(lm[159]) && isValidLandmark(lm[145]) && isValidLandmark(lm[386]) && isValidLandmark(lm[374])) {
            // Eyelid landmark aspect fallback if blendshape array isn't emitted
            const lidL = Math.abs(lm[159].y - lm[145].y) * h;
            const lidR = Math.abs(lm[386].y - lm[374].y) * h;
            const eyeOpenRef = Math.max(8, eyeDist * 0.24);
            const fbL = clamp(1 - (lidL / eyeOpenRef - 0.14) / 0.56, 0, 1);
            const fbR = clamp(1 - (lidR / eyeOpenRef - 0.14) / 0.56, 0, 1);
            rawBlinkL = mirrored ? fbL : fbR;
            rawBlinkR = mirrored ? fbR : fbL;
          }

          if (coreValid) {
            this.smoothExpr.eyeBlinkLeft = clamp(this.filters.eyeBlinkLeft.filter(rawBlinkL, dt), 0, 1);
            this.smoothExpr.eyeBlinkRight = clamp(this.filters.eyeBlinkRight.filter(rawBlinkR, dt), 0, 1);
            this.smoothExpr.browRaiseLeft = clamp(this.filters.browRaiseLeft.filter(rawBrowL, dt), 0, 1);
            this.smoothExpr.browRaiseRight = clamp(this.filters.browRaiseRight.filter(rawBrowR, dt), 0, 1);
            this.smoothExpr.browFurrow = clamp(this.filters.browFurrow.filter(rawBrowFurrow, dt), 0, 1);
            this.smoothExpr.mouthPucker = clamp(this.filters.mouthPucker.filter(rawPucker, dt), 0, 1);
            this.smoothExpr.cheekPuff = clamp(this.filters.cheekPuff.filter(rawCheekPuff, dt), 0, 1);

            const faceOval: Array<[number, number]> = FACE_OVAL_INDICES.map((idx) => {
              const p = lm[idx];
              return isValidLandmark(p) ? [mapX(p.x), mapY(p.y)] : [cx, cy];
            });

            this.lastFaceSeenMs = now;
            this.hasLiveFace = true;

            raw = {
              leftEyeX,
              leftEyeY,
              rightEyeX,
              rightEyeY,
              cx,
              cy,
              eyeDist,
              foreheadX,
              foreheadY,
              chinX,
              chinY,
              noseX,
              noseY,
              noseBaseX,
              noseBaseY,
              philtrumX,
              philtrumY,
              leftCheekX,
              leftCheekY,
              rightCheekX,
              rightCheekY,
              faceW,
              faceH,
              tiltRad,
              yaw,
              pitch,
              mouthOpen: rawJawOpen,
              smile: rawSmile,
              vx: 0,
              vy: 0,
              sway: 0,
              earLag: 0,
              faceOval,
            };
          }
        }
      } catch (err) {
        if (!this.trackingWarned) {
          this.trackingWarned = true;
          console.warn('[CameraAR] Face tracking frame error; falling back safely inside frame.', err);
        }
      }
    }

    if (!raw) {
      const lostMs = this.lastFaceSeenMs > 0 ? now - this.lastFaceSeenMs : Infinity;
      // Hold last live pose briefly (< 450ms) so blinks/fast turns don't snap to center
      if (this.smoothFace && this.hasLiveFace && lostMs < 450) {
        return this.smoothFace;
      }
      // If face has been lost > 2s, reset smoothing buffers cleanly and return safe centered pose
      if (lostMs > 2000 && this.hasLiveFace) {
        this.recenterFilter();
        const centered = this.buildDefaultFace(w, h, t);
        this.smoothFace = centered;
        return centered;
      }
      this.hasLiveFace = false;
      raw = this.buildDefaultFace(w, h, t);
    }

    if (!this.smoothFace || !Number.isFinite(this.smoothFace.cx) || !Number.isFinite(this.smoothFace.cy)) {
      this.smoothFace = { ...raw };
      return this.smoothFace;
    }

    const prev = this.smoothFace;
    const prevCx = prev.cx;
    const prevCy = prev.cy;
    const prevTilt = prev.tiltRad;

    // One Euro Filter smoothing: rock-steady when still, zero-lag snap during fast 3D head turns!
    const nextCx = clamp(this.filters.cx.filter(raw.cx, dt), w * 0.08, w * 0.92);
    const nextCy = clamp(this.filters.cy.filter(raw.cy, dt), h * 0.1, h * 0.88);
    const dx = nextCx - prev.cx;
    const dy = nextCy - prev.cy;
    const moveDist = Math.hypot(dx, dy);
    const kOval = clamp(0.32 + moveDist / Math.max(10, prev.faceW * 0.16), 0.32, 0.78);

    prev.cx = nextCx;
    prev.cy = nextCy;
    prev.foreheadX = clamp(this.filters.foreheadX.filter(raw.foreheadX, dt), w * 0.06, w * 0.94);
    prev.foreheadY = clamp(this.filters.foreheadY.filter(raw.foreheadY, dt), h * 0.02, h * 0.8);
    prev.faceW = clamp(this.filters.faceW.filter(raw.faceW, dt), w * 0.14, w * 0.82);
    prev.faceH = clamp(this.filters.faceH.filter(raw.faceH, dt), h * 0.16, h * 0.9);
    prev.eyeDist = clamp(this.filters.eyeDist.filter(raw.eyeDist, dt), 18, w * 0.48);
    prev.tiltRad = clamp(this.filters.roll.filterAngle(raw.tiltRad, dt), -1.05, 1.05);
    prev.yaw = clamp(this.filters.yaw.filter(raw.yaw, dt), -1.0, 1.0);
    prev.pitch = clamp(this.filters.pitch.filter(raw.pitch, dt), -0.8, 0.8);
    prev.mouthOpen = clamp(this.filters.mouthOpen.filter(raw.mouthOpen, dt), 0, 1);
    prev.smile = clamp(this.filters.smile.filter(raw.smile, dt), 0, 1);

    prev.leftEyeX += (raw.leftEyeX - prev.leftEyeX) * kOval;
    prev.leftEyeY += (raw.leftEyeY - prev.leftEyeY) * kOval;
    prev.rightEyeX += (raw.rightEyeX - prev.rightEyeX) * kOval;
    prev.rightEyeY += (raw.rightEyeY - prev.rightEyeY) * kOval;
    prev.chinX += (raw.chinX - prev.chinX) * kOval;
    prev.chinY += (raw.chinY - prev.chinY) * kOval;
    prev.noseX += (raw.noseX - prev.noseX) * kOval;
    prev.noseY += (raw.noseY - prev.noseY) * kOval;
    prev.noseBaseX += (raw.noseBaseX - prev.noseBaseX) * kOval;
    prev.noseBaseY += (raw.noseBaseY - prev.noseBaseY) * kOval;
    prev.philtrumX += (raw.philtrumX - prev.philtrumX) * kOval;
    prev.philtrumY += (raw.philtrumY - prev.philtrumY) * kOval;
    prev.leftCheekX += (raw.leftCheekX - prev.leftCheekX) * kOval;
    prev.leftCheekY += (raw.leftCheekY - prev.leftCheekY) * kOval;
    prev.rightCheekX += (raw.rightCheekX - prev.rightCheekX) * kOval;
    prev.rightCheekY += (raw.rightCheekY - prev.rightCheekY) * kOval;
    if (prev.faceOval.length !== raw.faceOval.length) {
      prev.faceOval = raw.faceOval.map(([x, y]) => [x, y]);
    } else {
      for (let i = 0; i < raw.faceOval.length; i++) {
        const ox = prev.faceOval[i][0] + (raw.faceOval[i][0] - prev.faceOval[i][0]) * kOval;
        const oy = prev.faceOval[i][1] + (raw.faceOval[i][1] - prev.faceOval[i][1]) * kOval;
        prev.faceOval[i][0] = Number.isFinite(ox) ? ox : raw.faceOval[i][0];
        prev.faceOval[i][1] = Number.isFinite(oy) ? oy : raw.faceOval[i][1];
      }
    }

    // Velocity & spring-damper secondary motion (tassel swing, ear flop, snow drift)
    const instVx = clamp((prev.cx - prevCx) / dt, -900, 900);
    const instVy = clamp((prev.cy - prevCy) / dt, -900, 900);
    const instRotV = clamp((prev.tiltRad - prevTilt) / dt, -8, 8);
    prev.vx = prev.vx * 0.65 + instVx * 0.35;
    prev.vy = prev.vy * 0.65 + instVy * 0.35;

    const targetSway = clamp(-prev.vx * 0.0012 - instRotV * 0.28, -0.55, 0.55);
    this.swayVel += (targetSway - prev.sway) * 140 * dt;
    this.swayVel *= Math.pow(0.08, dt);
    prev.sway = clamp(prev.sway + this.swayVel * dt, -0.65, 0.65);

    const targetEarLag = clamp(-prev.vy * 0.00095 + Math.abs(instRotV) * 0.06, -0.32, 0.32);
    this.earVel += (targetEarLag - prev.earLag) * 130 * dt;
    this.earVel *= Math.pow(0.1, dt);
    prev.earLag = clamp(prev.earLag + this.earVel * dt, -0.38, 0.38);

    // Final hard finite guard so a corrupt frame can NEVER leak to draw routines
    if (!Number.isFinite(prev.cx) || !Number.isFinite(prev.cy) || !Number.isFinite(prev.faceW)) {
      this.recenterFilter();
      const centered = this.buildDefaultFace(w, h, t);
      this.smoothFace = centered;
      return centered;
    }

    return prev;
  }

  private drawFunFilter(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    filter: CameraFunFilter,
    face: FaceAnchor,
    t: number,
    filterKey?: CameraFunFilter
  ): void {
    this.activeFilterKey = filterKey ?? filter;
    const {
      cx,
      cy,
      faceW,
      faceH,
      eyeDist,
      tiltRad,
      yaw,
      pitch,
      mouthOpen,
      smile,
      foreheadX,
      foreheadY,
      noseX,
      noseY,
      philtrumX,
      philtrumY,
      leftCheekX,
      leftCheekY,
      rightCheekX,
      rightCheekY,
      sway,
      earLag,
      vx,
    } = face;

    // Proportional unit so strokes, gems & curves always match face size cleanly
    const u = Math.max(0.55, Math.min(2.2, faceW / 160));
    const yawScale = clamp(1 - Math.abs(yaw) * 0.16, 0.82, 1);
    const yawShift = yaw * faceW * 0.08;
    const energy = clamp(mouthOpen * 0.9 + smile * 0.55 + Math.abs(sway) * 0.8, 0, 1.4);

    // Helper: enter local head coordinate frame aligned with forehead & head roll!
    // (0,0) = exact forehead top center; negative Y = straight up along the tilted head axis!
    const withHeadTopFrame = (extraUpRatio: number, fn: () => void) => {
      ctx.save();
      ctx.translate(foreheadX, foreheadY);
      ctx.rotate(tiltRad);
      ctx.translate(yawShift * 0.45, -faceH * extraUpRatio + pitch * faceH * 0.04);
      ctx.scale(yawScale, 1);
      fn();
      ctx.restore();
    };

    ctx.save();

    if (filter === 'sparkles') {
      // Halo of twinkling stars orbiting dynamically around the teacher's REAL face!
      const orbitCount = 12;
      for (let i = 0; i < orbitCount; i++) {
        const angle = t * (0.65 + (i % 3) * 0.12) + i * ((Math.PI * 2) / orbitCount) + tiltRad * 0.65;
        const rx = faceW * (0.68 + (i % 3) * 0.18);
        const ry = faceH * (0.62 + ((i + 1) % 3) * 0.12);
        const sx = cx + Math.cos(angle) * rx + sway * 18 * u;
        const sy = cy - faceH * 0.04 + Math.sin(angle) * ry;
        const pulse = 0.5 + 0.5 * Math.sin(t * 4.8 + i * 1.9);
        const size = (6 + (i % 3) * 4.5) * u * (0.68 + pulse * 0.52 + energy * 0.22);
        this.drawFourPointStar(
          ctx,
          sx,
          sy,
          size,
          i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#FFFFFF' : '#FBCFE8',
          0.45 + pulse * 0.55
        );
      }
      // Subtle twinkling highlights near eyes/cheeks when smiling or moving
      const cheekGlow = 0.16 + smile * 0.2;
      this.drawBlushCheeks(ctx, leftCheekX, leftCheekY, rightCheekX, rightCheekY, cx, cy, faceW, tiltRad, cheekGlow);
      // Floating mini crown-sparkles directly above forehead
      withHeadTopFrame(0.24, () => {
        for (let k = -1; k <= 1; k++) {
          const p = 0.5 + 0.5 * Math.sin(t * 5.2 + k * 1.8);
          this.drawFourPointStar(
            ctx,
            k * faceW * 0.24,
            -Math.abs(k) * faceH * 0.04 + Math.sin(t * 3 + k) * 4 * u,
            (8 + p * 5) * u,
            '#FDE047',
            0.65 + p * 0.35
          );
        }
      });
      ctx.restore();
      return;
    }

    if (filter === 'hearts') {
      // Rosy animated blush following cheeks
      this.drawBlushCheeks(
        ctx,
        leftCheekX,
        leftCheekY,
        rightCheekX,
        rightCheekY,
        cx,
        cy,
        faceW,
        tiltRad,
        0.22 + smile * 0.2 + mouthOpen * 0.12
      );
      // Orbiting twin mini hearts right above the tilted head
      withHeadTopFrame(0.22, () => {
        ([-1, 1] as const).forEach((side, idx) => {
          const bob = Math.sin(t * 3.6 + idx * 1.6) * 6 * u;
          const sz = (13 + energy * 4) * u;
          ctx.save();
          ctx.translate(side * faceW * 0.28 + sway * 16 * u, bob - (idx === 0 ? 4 : 0) * u);
          ctx.rotate(side * 0.18 + sway * 0.5);
          this.drawHeart(ctx, 0, 0, sz, side < 0 ? '#FB7185' : '#EC4899');
          ctx.restore();
        });
      });
      // Rising hearts drifting outward from face center (react to head sway!)
      for (let i = 0; i < 9; i++) {
        const prog = (t * (0.34 + (i % 3) * 0.07) + i * 0.18) % 1;
        const spread = ((i % 2 === 0 ? -1 : 1) * (0.38 + (i % 4) * 0.18)) * faceW;
        const hx =
          cx +
          spread +
          Math.sin(t * 2.8 + i) * 14 * u +
          sway * 28 * u * prog;
        const hy = cy + faceH * 0.35 - prog * (faceH * 1.35 + h * 0.25);
        const sz = (8 + (i % 3) * 4.5 + mouthOpen * 3) * u;
        ctx.save();
        ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.9;
        ctx.rotate(0);
        this.drawHeart(ctx, hx, hy, sz, ['#FB7185', '#F43F5E', '#EC4899', '#F472B6'][i % 4]);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (filter === 'snowFlakes') {
      // Head-motion wind makes snowflakes gently swirl around the moving teacher!
      const wind = clamp(-vx * 0.06, -40, 40);
      for (let i = 0; i < 28; i++) {
        const speed = 0.16 + (i % 4) * 0.055;
        const prog = (t * speed + i * 0.13) % 1;
        const sx =
          ((i * 97 + Math.sin(t * 1.6 + i) * 20 + t * wind * (0.5 + (i % 3) * 0.35)) % w + w) % w;
        const sy = -14 + prog * (h + 28);
        const r = (2.2 + (i % 4) * 1.5) * clamp(u, 0.75, 1.3);
        ctx.fillStyle = `rgba(255,255,255,${(0.55 + (i % 3) * 0.15).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle twinkling frost crown following forehead!
      withHeadTopFrame(0.14, () => {
        for (let i = -2; i <= 2; i++) {
          const x = i * faceW * 0.17;
          const y = Math.abs(i) * faceH * 0.035 + Math.sin(t * 2.8 + i) * 3 * u;
          const p = 0.5 + 0.5 * Math.sin(t * 3.5 + i * 1.4);
          this.drawFourPointStar(ctx, x, y, (5.5 + p * 3.5) * u, '#E0F2FE', 0.65 + p * 0.35);
        }
      });
      ctx.restore();
      return;
    }

    if (filter === 'crown') {
      const crownAsset = getPhotorealisticAsset('crown');
      if (crownAsset) {
        this.drawPhotorealisticHat(ctx, w, h, crownAsset, face, {
          widthScale: 1.24,
          brimAnchorRatio: 0.9,
          shadowWidth: 0.56,
          shadowHeight: 0.1,
          shadowAlpha: 0.34,
        });
        return;
      }
      const cw = faceW * 0.78;
      const ch = cw * 0.52;
      const bob = Math.sin(t * 3.2) * 3.5 * u + earLag * 14 * u;
      withHeadTopFrame(0.1, () => {
        ctx.save();
        ctx.translate(0, bob);
        ctx.rotate(sway * 0.18);
        ctx.shadowColor = 'rgba(245, 158, 11, 0.45)';
        ctx.shadowBlur = 12 * u;

        const grad = ctx.createLinearGradient(0, -ch, 0, 0);
        grad.addColorStop(0, '#FEF08A');
        grad.addColorStop(0.5, '#F59E0B');
        grad.addColorStop(1, '#B45309');
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = Math.max(1.5, 2.2 * u);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-cw / 2, 0);
        ctx.quadraticCurveTo(0, ch * 0.16, cw / 2, 0);
        ctx.lineTo(cw * 0.45, -ch * 0.74);
        ctx.lineTo(cw * 0.2, -ch * 0.34);
        ctx.lineTo(0, -ch);
        ctx.lineTo(-cw * 0.2, -ch * 0.34);
        ctx.lineTo(-cw * 0.45, -ch * 0.74);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crown base band highlight
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(0, -ch * 0.12, cw * 0.38, ch * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();

        // Sparkle gems shifting gently with yaw
        const gems: Array<[number, number, string]> = [
          [yaw * cw * 0.04, -ch * 0.94, '#F43F5E'],
          [-cw * 0.43 + yaw * cw * 0.03, -ch * 0.7, '#38BDF8'],
          [cw * 0.43 + yaw * cw * 0.03, -ch * 0.7, '#34D399'],
          [0, -ch * 0.18, '#F43F5E'],
        ];
        gems.forEach(([gx, gy, col], idx) => {
          const r = (idx === 3 ? 4.2 : 4.6) * u + Math.sin(t * 5 + idx) * 1.1 * u;
          ctx.fillStyle = col;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = Math.max(0.8, 1.1 * u);
          ctx.beginPath();
          ctx.arc(gx, gy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      });
    } else if (filter === 'catEars') {
      const ew = faceW * 0.36;
      const eh = ew * 1.18;
      // Cute ears solidly anchored to the rotated head frame with inertia wiggle
      withHeadTopFrame(0.06, () => {
        ([-1, 1] as const).forEach((side) => {
          const wiggle = Math.sin(t * 4.5 + side) * 0.06 + sway * 0.38 - side * earLag * 0.45;
          ctx.save();
          ctx.translate(side * faceW * 0.34, faceH * 0.06);
          ctx.rotate(side * 0.3 + wiggle);
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = Math.max(1.5, 2.2 * u);
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(-ew * 0.48, eh * 0.22);
          ctx.quadraticCurveTo(0, -eh * 0.96, ew * 0.48, eh * 0.22);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#F9A8D4';
          ctx.beginPath();
          ctx.moveTo(-ew * 0.26, eh * 0.14);
          ctx.quadraticCurveTo(0, -eh * 0.62, ew * 0.26, eh * 0.14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      });

      // Cute rosy blush following cheeks
      this.drawBlushCheeks(
        ctx,
        leftCheekX,
        leftCheekY,
        rightCheekX,
        rightCheekY,
        cx,
        cy,
        faceW,
        tiltRad,
        0.18 + smile * 0.16
      );

      // Pink nose & whiskers anchored EXACTLY on the real noseTip (lm[1])!
      ctx.save();
      ctx.translate(noseX, noseY);
      ctx.rotate(tiltRad);
      ctx.scale(yawScale, 1);
      ctx.fillStyle = '#FB7185';
      ctx.strokeStyle = '#BE123C';
      ctx.lineWidth = Math.max(1, 1.4 * u);
      ctx.beginPath();
      ctx.ellipse(0, 0, faceW * 0.072, faceW * 0.052, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Little specular highlight on nose
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(-faceW * 0.02, -faceW * 0.015, faceW * 0.02, faceW * 0.012, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = Math.max(1.3, 2 * u);
      ctx.lineCap = 'round';
      const whiskerTwitch = Math.sin(t * 4.2) * 2.5 * u + mouthOpen * 4 * u;
      ([-1, 1] as const).forEach((side) => {
        const wLen = faceW * (side === Math.sign(yaw) ? 0.34 : 0.44);
        ctx.beginPath();
        ctx.moveTo(side * faceW * 0.13, -faceW * 0.005);
        ctx.quadraticCurveTo(
          side * wLen * 0.65,
          -faceW * 0.05,
          side * wLen,
          -faceW * 0.075 - whiskerTwitch * 0.5
        );
        ctx.moveTo(side * faceW * 0.13, faceW * 0.03);
        ctx.quadraticCurveTo(
          side * wLen * 0.65,
          faceW * 0.04,
          side * wLen * 1.03,
          faceW * 0.06 + whiskerTwitch * 0.5
        );
        ctx.stroke();
      });
      ctx.restore();
    } else if (filter === 'bunnyEars') {
      const ew = faceW * 0.25;
      const eh = faceH * 0.72;
      withHeadTopFrame(0.05, () => {
        ([-1, 1] as const).forEach((side) => {
          const flop = Math.sin(t * 4.6 + side * 0.8) * 0.08 + sway * 0.55 - side * earLag * 0.7;
          ctx.save();
          ctx.translate(side * faceW * 0.27, faceH * 0.05);
          ctx.rotate(side * 0.2 + flop);

          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = Math.max(1.5, 2.2 * u);
          ctx.beginPath();
          ctx.ellipse(0, -eh * 0.46, ew * 0.56, eh * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#FBCFE8';
          ctx.beginPath();
          ctx.ellipse(0, -eh * 0.43, ew * 0.28, eh * 0.35, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      });
      this.drawBlushCheeks(
        ctx,
        leftCheekX,
        leftCheekY,
        rightCheekX,
        rightCheekY,
        cx,
        cy,
        faceW,
        tiltRad,
        0.16 + smile * 0.14
      );
    } else if (filter === 'coolGlasses') {
      // Scale glasses tightly to real eyeDist & align directly on eye-to-eye line!
      const lensW = eyeDist * 0.86;
      const lensH = lensW * 0.62;
      const halfGap = eyeDist * 0.5;
      ctx.save();
      ctx.translate(cx, cy + faceH * 0.01);
      ctx.rotate(tiltRad);
      ctx.scale(yawScale, 1);

      // Glasses temples disappearing subtly toward ears
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = Math.max(2, 3.6 * u);
      ctx.beginPath();
      ctx.moveTo(-halfGap - lensW * 0.46, -lensH * 0.18);
      ctx.lineTo(-halfGap - lensW * 0.72 + yaw * 8 * u, -lensH * 0.12);
      ctx.moveTo(halfGap + lensW * 0.46, -lensH * 0.18);
      ctx.lineTo(halfGap + lensW * 0.72 + yaw * 8 * u, -lensH * 0.12);
      ctx.stroke();

      // Lenses with dynamic glint driven by head tilt & time!
      const shinePos = ((t * 0.6 + tiltRad * 0.8 + yaw * 0.5) % 1.8) - 0.4;
      ([-1, 1] as const).forEach((side) => {
        const lx = side * halfGap;
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = Math.max(1.2, 2 * u);
        ctx.beginPath();
        ctx.roundRect(lx - lensW / 2, -lensH / 2, lensW, lensH, [
          5 * u,
          5 * u,
          16 * u,
          16 * u,
        ]);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.moveTo(lx - lensW + shinePos * lensW * 1.9, -lensH);
        ctx.lineTo(lx - lensW * 0.62 + shinePos * lensW * 1.9, -lensH);
        ctx.lineTo(lx - lensW * 0.94 + shinePos * lensW * 1.9, lensH);
        ctx.lineTo(lx - lensW * 1.32 + shinePos * lensW * 1.9, lensH);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Bridge connecting real eye centers
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = Math.max(2.2, 4 * u);
      ctx.beginPath();
      ctx.moveTo(-halfGap + lensW * 0.44, -lensH * 0.16);
      ctx.quadraticCurveTo(0, -lensH * 0.34, halfGap - lensW * 0.44, -lensH * 0.16);
      ctx.stroke();
      ctx.restore();
    } else if (filter === 'partyHat') {
      const hw = faceW * 0.58;
      const hh = hw * 1.24;
      withHeadTopFrame(0.08, () => {
        ctx.save();
        ctx.translate(0, earLag * 10 * u);
        ctx.rotate(-0.12 + sway * 0.3 + Math.sin(t * 3.8) * 0.045);

        const grad = ctx.createLinearGradient(-hw / 2, -hh, hw / 2, 0);
        grad.addColorStop(0, '#EC4899');
        grad.addColorStop(0.5, '#8B5CF6');
        grad.addColorStop(1, '#38BDF8');
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.2, 2 * u);
        ctx.beginPath();
        ctx.moveTo(-hw / 2, 0);
        ctx.lineTo(0, -hh);
        ctx.lineTo(hw / 2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Diagonal festive stripes
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = Math.max(2, 5 * u);
        for (let s = 1; s <= 3; s++) {
          ctx.beginPath();
          ctx.moveTo(-hw, -hh * (s * 0.25));
          ctx.lineTo(hw, -hh * (s * 0.25 - 0.12));
          ctx.stroke();
        }
        ctx.restore();

        // Bouncy pom-pom reacting to head sway!
        const pomX = sway * 14 * u;
        const pomR = (8.5 + mouthOpen * 3 + Math.sin(t * 7) * 1.5) * u;
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(pomX, -hh, pomR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Confetti drifting gently around & pushed by head motion
      const wind = clamp(-vx * 0.08, -45, 45);
      for (let i = 0; i < 18; i++) {
        const prog = (t * (0.38 + (i % 3) * 0.12) + i * 0.17) % 1;
        const fx = ((i * 83 + Math.sin(t * 3 + i) * 20 + t * wind) % w + w) % w;
        const fy = -10 + prog * (h + 20);
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(t * 4 + i);
        ctx.fillStyle = ['#F43F5E', '#FACC15', '#34D399', '#38BDF8', '#A855F7'][i % 5];
        ctx.fillRect(-3.8 * u, -2.2 * u, 7.6 * u, 4.4 * u);
        ctx.restore();
      }
    } else if (filter === 'rainbowHalo') {
      const r = faceW * 0.62;
      const strokeW = Math.max(2.5, 4.8 * u);
      withHeadTopFrame(0.08, () => {
        ctx.save();
        ctx.translate(0, Math.sin(t * 2.8) * 3.5 * u + earLag * 8 * u);
        ctx.rotate(sway * 0.22);
        const cols = ['#F43F5E', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#A855F7'];
        cols.forEach((col, i) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = strokeW;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 6 * u, Math.max(8, r - i * (strokeW * 0.92)), Math.PI, 0, false);
          ctx.stroke();
        });
        // Fluffy clouds at both ends
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ([-1, 1] as const).forEach((side) => {
          const cxEnd = side * (r - strokeW * 2.2);
          ctx.beginPath();
          ctx.arc(cxEnd, 8 * u, 9 * u, 0, Math.PI * 2);
          ctx.arc(cxEnd + side * 7 * u, 11 * u, 6.5 * u, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      });
    } else if (filter === 'graduationCap') {
      const cw = faceW * 1.12;
      const ch = cw * 0.24;
      withHeadTopFrame(0.08, () => {
        ctx.save();
        ctx.translate(0, earLag * 10 * u);
        ctx.rotate(sway * 0.14);

        // Skullcap band
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.rect(-cw * 0.27, -ch * 0.16, cw * 0.54, ch * 0.85);
        ctx.fill();

        // Mortarboard diamond
        ctx.beginPath();
        ctx.moveTo(0, -ch * 1.25);
        ctx.lineTo(cw / 2, -ch * 0.15);
        ctx.lineTo(0, ch * 0.55);
        ctx.lineTo(-cw / 2, -ch * 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = Math.max(1.2, 2 * u);
        ctx.stroke();

        // Golden button & physics-swinging tassel reacting to real head velocity!
        const swingX = sway * faceW * 0.38 + Math.sin(t * 3.2) * 3.5 * u;
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = Math.max(1.8, 3 * u);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -ch * 0.22);
        ctx.lineTo(cw * 0.36, -ch * 0.15);
        ctx.quadraticCurveTo(
          cw * 0.37 + swingX * 0.5,
          ch * 0.65,
          cw * 0.38 + swingX,
          ch * 1.48
        );
        ctx.stroke();
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(0, -ch * 0.22, 4 * u, 0, Math.PI * 2);
        ctx.arc(cw * 0.38 + swingX, ch * 1.54, 4.8 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (filter === 'royalTiara') {
      const tiaraAsset = getPhotorealisticAsset('royalTiara');
      if (tiaraAsset) {
        this.drawPhotorealisticHat(ctx, w, h, tiaraAsset, face, {
          widthScale: 1.22,
          brimAnchorRatio: 0.86,
          shadowWidth: 0.52,
          shadowHeight: 0.08,
          shadowAlpha: 0.24,
        });
        return;
      }
      const tw = faceW * 0.84;
      const th = tw * 0.42;
      withHeadTopFrame(0.08, () => {
        ctx.save();
        ctx.translate(0, Math.sin(t * 2.8) * 2.5 * u + earLag * 10 * u);
        ctx.rotate(sway * 0.16);
        const grad = ctx.createLinearGradient(-tw / 2, -th, tw / 2, 0);
        grad.addColorStop(0, '#E2E8F0');
        grad.addColorStop(0.5, '#FFFFFF');
        grad.addColorStop(1, '#CBD5E1');
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(2, 3.6 * u);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(186, 230, 253, 0.85)';
        ctx.shadowBlur = 10 * u;

        // Sweeping silver tiara arches
        ctx.beginPath();
        ctx.moveTo(-tw * 0.48, 0);
        ctx.quadraticCurveTo(-tw * 0.28, -th * 0.72, -tw * 0.16, -th * 0.3);
        ctx.quadraticCurveTo(0, -th * 1.12, tw * 0.16, -th * 0.3);
        ctx.quadraticCurveTo(tw * 0.28, -th * 0.72, tw * 0.48, 0);
        ctx.quadraticCurveTo(0, th * 0.18, -tw * 0.48, 0);
        ctx.stroke();

        // Sparkling crystal diamonds reacting to smile & turn!
        const gems: Array<[number, number, number, string]> = [
          [0, -th * 0.82, 7.5, '#38BDF8'],
          [-tw * 0.26, -th * 0.48, 5, '#E0F2FE'],
          [tw * 0.26, -th * 0.48, 5, '#E0F2FE'],
          [-tw * 0.13, -th * 0.22, 4, '#F472B6'],
          [tw * 0.13, -th * 0.22, 4, '#F472B6'],
        ];
        ctx.shadowBlur = 0;
        gems.forEach(([gx, gy, gr, col], idx) => {
          const s = gr * u * (0.9 + smile * 0.2);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(gx, gy - s);
          ctx.lineTo(gx + s * 0.72, gy);
          ctx.lineTo(gx, gy + s);
          ctx.lineTo(gx - s * 0.72, gy);
          ctx.closePath();
          ctx.fill();
          const p = 0.5 + 0.5 * Math.sin(t * 5.2 + idx * 1.4 + yaw * 4);
          if (p > 0.65) {
            this.drawFourPointStar(ctx, gx, gy, s * 1.45, '#FFFFFF', (p - 0.5) * 2);
          }
        });
        ctx.restore();
      });
    } else if (filter === 'flowerCrown') {
      const bloom = 1 + smile * 0.24 + mouthOpen * 0.12;
      withHeadTopFrame(0.05, () => {
        ctx.save();
        ctx.rotate(sway * 0.12);
        // Leafy green vine curve hugging forehead
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = Math.max(2, 4 * u);
        ctx.beginPath();
        ctx.moveTo(-faceW * 0.52, faceH * 0.08);
        ctx.quadraticCurveTo(0, -faceH * 0.08, faceW * 0.52, faceH * 0.08);
        ctx.stroke();

        const flowers = [
          { x: -0.44, y: 0.06, c: '#FB7185', r: 9 },
          { x: -0.26, y: -0.01, c: '#FACC15', r: 10 },
          { x: -0.09, y: -0.05, c: '#F472B6', r: 12 },
          { x: 0.09, y: -0.05, c: '#FFFFFF', r: 12 },
          { x: 0.26, y: -0.01, c: '#C084FC', r: 10 },
          { x: 0.44, y: 0.06, c: '#FB7185', r: 9 },
        ];
        flowers.forEach((fl, idx) => {
          const fx = fl.x * faceW;
          const fy = fl.y * faceH + Math.sin(t * 2.8 + idx) * 1.5 * u;
          const fr = fl.r * u * bloom * (0.94 + Math.sin(t * 3 + idx * 1.1) * 0.06);
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(t * 0.4 + idx + sway * 0.6);
          ctx.fillStyle = fl.c;
          for (let p = 0; p < 5; p++) {
            const ang = (p * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.ellipse(
              Math.cos(ang) * fr * 0.55,
              Math.sin(ang) * fr * 0.55,
              fr * 0.48,
              fr * 0.34,
              ang,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(0, 0, fr * 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      });
      // Falling soft pink petals reacting to head wind!
      for (let i = 0; i < 12; i++) {
        const prog = (t * (0.22 + (i % 3) * 0.06) + i * 0.14) % 1;
        const px = ((i * 89 + Math.sin(t * 2 + i) * 24 - vx * 0.06 * t) % w + w) % w;
        const py = -10 + prog * (h + 24);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 2.4 + i);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(251,207,232,0.85)' : 'rgba(249,168,212,0.8)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5 * u, 3 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (filter === 'angelHalo') {
      const rx = faceW * 0.46;
      const ry = rx * 0.28;
      withHeadTopFrame(0.24, () => {
        ctx.save();
        ctx.translate(0, Math.sin(t * 2.8) * 5 * u + earLag * 14 * u);
        ctx.rotate(sway * 0.28);
        ctx.shadowColor = 'rgba(253, 224, 71, 0.9)';
        ctx.shadowBlur = (16 + smile * 10) * u;
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = Math.max(3, 6.5 * u);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.2, 2.2 * u);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting tiny golden motes
        ctx.shadowBlur = 0;
        for (let i = 0; i < 4; i++) {
          const a = t * 2.4 + (i * Math.PI) / 2;
          this.drawFourPointStar(
            ctx,
            Math.cos(a) * (rx * 1.15),
            Math.sin(a) * (ry * 1.35),
            (5 + energy * 2.5) * u,
            '#FEF9C3',
            0.85
          );
        }
        ctx.restore();
      });
    } else if (filter === 'devilHorns') {
      withHeadTopFrame(0.05, () => {
        ([-1, 1] as const).forEach((side) => {
          ctx.save();
          ctx.translate(side * faceW * 0.3, faceH * 0.04);
          ctx.rotate(side * 0.22 + sway * 0.25);
          const grad = ctx.createLinearGradient(0, -faceH * 0.42, 0, 0);
          grad.addColorStop(0, '#FCA5A5');
          grad.addColorStop(0.35, '#EF4444');
          grad.addColorStop(1, '#7F1D1D');
          ctx.fillStyle = grad;
          ctx.strokeStyle = '#450A0A';
          ctx.lineWidth = Math.max(1.4, 2 * u);
          ctx.shadowColor = 'rgba(239, 68, 68, 0.65)';
          ctx.shadowBlur = (8 + mouthOpen * 12) * u;
          ctx.beginPath();
          ctx.moveTo(-faceW * 0.11, 0);
          ctx.quadraticCurveTo(side * faceW * 0.08, -faceH * 0.24, side * faceW * 0.16, -faceH * 0.44);
          ctx.quadraticCurveTo(side * faceW * 0.01, -faceH * 0.18, faceW * 0.1, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      });
      // Rising mischievous embers (intensify when talking/opening mouth!)
      const emberCount = mouthOpen > 0.25 ? 12 : 6;
      for (let i = 0; i < emberCount; i++) {
        const prog = (t * (0.6 + (i % 3) * 0.15) + i * 0.19) % 1;
        const ex = cx + ((i % 2 === 0 ? -1 : 1) * faceW * (0.35 + (i % 4) * 0.12)) + Math.sin(t * 5 + i) * 10 * u;
        const ey = cy - faceH * 0.2 - prog * faceH * 0.9;
        ctx.fillStyle = i % 2 === 0 ? `rgba(251,146,60,${(1 - prog).toFixed(2)})` : `rgba(239,68,68,${(1 - prog).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, (2.5 + mouthOpen * 3) * u * (1 - prog * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (filter === 'butterflies') {
      const cols = [
        ['#F472B6', '#FBCFE8'],
        ['#38BDF8', '#BAE6FD'],
        ['#A78BFA', '#DDD6FE'],
        ['#FBBF24', '#FEF08A'],
        ['#34D399', '#A7F3D0'],
      ];
      for (let i = 0; i < 5; i++) {
        const speed = 0.55 + (i % 3) * 0.2;
        const ang = t * speed + i * ((Math.PI * 2) / 5) + tiltRad * 0.4;
        const rx = faceW * (0.58 + (i % 2) * 0.26);
        const ry = faceH * (0.52 + (i % 3) * 0.12);
        const bx = cx + Math.cos(ang) * rx + sway * 24 * u;
        const by = cy - faceH * 0.1 + Math.sin(ang * 1.3) * ry;
        const flap = 0.28 + 0.72 * Math.abs(Math.sin(t * 14 + i * 2.1));
        const sz = (10 + (i % 2) * 3.5 + smile * 3) * u;
        const [c1, c2] = cols[i];

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(Math.sin(t * 2 + i) * 0.25 + sway * 0.4);
        ([-1, 1] as const).forEach((side) => {
          ctx.save();
          ctx.scale(side * flap, 1);
          ctx.fillStyle = c1;
          ctx.beginPath();
          ctx.ellipse(sz * 0.55, -sz * 0.28, sz * 0.65, sz * 0.42, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = c2;
          ctx.beginPath();
          ctx.ellipse(sz * 0.42, sz * 0.32, sz * 0.44, sz * 0.32, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.ellipse(0, 0, sz * 0.1, sz * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (filter === 'heartEyes') {
      const pulse = 1 + Math.sin(t * 7.2) * 0.12 + smile * 0.22 + mouthOpen * 0.1;
      const sz = eyeDist * 0.46 * pulse;
      this.drawBlushCheeks(
        ctx,
        leftCheekX,
        leftCheekY,
        rightCheekX,
        rightCheekY,
        cx,
        cy,
        faceW,
        tiltRad,
        0.24 + smile * 0.22
      );
      (
        [
          [face.leftEyeX, face.leftEyeY],
          [face.rightEyeX, face.rightEyeY],
        ] as Array<[number, number]>
      ).forEach(([ex, ey]) => {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(tiltRad);
        ctx.shadowColor = 'rgba(244, 63, 94, 0.55)';
        ctx.shadowBlur = 10 * u;
        this.drawHeart(ctx, 0, -sz * 0.08, sz, '#F43F5E');
        ctx.shadowBlur = 0;
        // Glossy specular sparkle on each heart eye
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.ellipse(-sz * 0.32, -sz * 0.36, sz * 0.16, sz * 0.09, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (filter === 'nerdGlasses') {
      const r = eyeDist * 0.42;
      const halfGap = eyeDist * 0.5;
      ctx.save();
      ctx.translate(cx, cy + faceH * 0.01);
      ctx.rotate(tiltRad);
      ctx.scale(yawScale, 1);
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = Math.max(2.2, 4.4 * u);
      ([-1, 1] as const).forEach((side) => {
        const lx = side * halfGap;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.2)';
        ctx.beginPath();
        ctx.arc(lx, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Cute lens glint
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = Math.max(1.2, 2.2 * u);
        ctx.beginPath();
        ctx.arc(lx, 0, r * 0.72, -2.4, -1.5);
        ctx.stroke();
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = Math.max(2.2, 4.4 * u);
      });
      // Classic bridge
      ctx.beginPath();
      ctx.moveTo(-halfGap + r * 0.96, -r * 0.12);
      ctx.quadraticCurveTo(0, -r * 0.42, halfGap - r * 0.96, -r * 0.12);
      ctx.stroke();
      ctx.restore();

      // Interactive 💡 idea lightbulb popping above head when speaking/nodding/smiling!
      const bulbPower = clamp(0.45 + mouthOpen * 0.85 + smile * 0.4 + Math.abs(sway) * 0.5, 0.35, 1.3);
      withHeadTopFrame(0.32, () => {
        ctx.save();
        ctx.translate(faceW * 0.26 + sway * 16 * u, Math.sin(t * 4) * 4 * u);
        ctx.scale(0.85 + bulbPower * 0.22, 0.85 + bulbPower * 0.22);
        const br = 15 * u;
        ctx.shadowColor = 'rgba(250, 204, 21, 0.95)';
        ctx.shadowBlur = (10 + mouthOpen * 18) * u;
        ctx.fillStyle = mouthOpen > 0.2 ? '#FEF08A' : '#FDE047';
        ctx.beginPath();
        ctx.arc(0, 0, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#64748B';
        ctx.fillRect(-br * 0.42, br * 0.82, br * 0.84, br * 0.46);
        // Rays around lightbulb
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = Math.max(1.5, 2.5 * u);
        ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          const ra = -Math.PI + 0.35 + (i * (Math.PI - 0.7)) / 6;
          const r1 = br * 1.28;
          const r2 = br * (1.58 + mouthOpen * 0.35 + Math.sin(t * 8 + i) * 0.1);
          ctx.beginPath();
          ctx.moveTo(Math.cos(ra) * r1, Math.sin(ra) * r1);
          ctx.lineTo(Math.cos(ra) * r2, Math.sin(ra) * r2);
          ctx.stroke();
        }
        ctx.restore();
      });
    } else if (filter === 'chefHat') {
      const cw = faceW * 0.88;
      const ch = cw * 0.72;
      withHeadTopFrame(0.06, () => {
        ctx.save();
        ctx.translate(0, earLag * 14 * u);
        ctx.rotate(sway * 0.26);
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = Math.max(1.5, 2.2 * u);

        // Puffy chef toque clouds
        const puffs: Array<[number, number, number]> = [
          [-cw * 0.32, -ch * 0.56, cw * 0.24],
          [cw * 0.32, -ch * 0.56, cw * 0.24],
          [-cw * 0.16, -ch * 0.78, cw * 0.26],
          [cw * 0.16, -ch * 0.78, cw * 0.26],
          [0, -ch * 0.86, cw * 0.27],
        ];
        ctx.beginPath();
        puffs.forEach(([px, py, pr]) => {
          ctx.moveTo(px + pr, py);
          ctx.arc(px, py, pr, 0, Math.PI * 2);
        });
        ctx.fill();
        ctx.stroke();

        // Crisp brim band
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.roundRect(-cw * 0.38, -ch * 0.44, cw * 0.76, ch * 0.42, 6 * u);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      // Floating cute steam wisps when speaking
      if (mouthOpen > 0.15) {
        for (let i = 0; i < 3; i++) {
          const p = (t * 0.8 + i * 0.33) % 1;
          ctx.strokeStyle = `rgba(255,255,255,${((1 - p) * 0.65).toFixed(2)})`;
          ctx.lineWidth = 2.5 * u;
          ctx.beginPath();
          ctx.arc(cx + (i - 1) * faceW * 0.22 + Math.sin(t * 4 + i) * 6 * u, foreheadY - faceH * (0.65 + p * 0.4), 7 * u, Math.PI * 0.2, Math.PI * 1.1);
          ctx.stroke();
        }
      }
    } else if (filter === 'pirate') {
      const hw = faceW * 1.16;
      const hh = hw * 0.48;
      // Pirate Tricorn Hat
      withHeadTopFrame(0.06, () => {
        ctx.save();
        ctx.rotate(sway * 0.16);
        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = Math.max(1.8, 3 * u);
        ctx.beginPath();
        ctx.moveTo(-hw * 0.52, hh * 0.12);
        ctx.quadraticCurveTo(-hw * 0.45, -hh * 0.88, 0, -hh * 0.72);
        ctx.quadraticCurveTo(hw * 0.45, -hh * 0.88, hw * 0.52, hh * 0.12);
        ctx.quadraticCurveTo(0, -hh * 0.18, -hw * 0.52, hh * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Friendly gold star emblem
        this.drawFourPointStar(ctx, 0, -hh * 0.35, 11 * u, '#FACC15', 0.95);
        ctx.restore();
      });
      // Sleek eyepatch precisely over the right eye + diagonal strap!
      ctx.save();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = Math.max(2, 3.6 * u);
      ctx.beginPath();
      ctx.moveTo(foreheadX - faceW * 0.36, foreheadY + faceH * 0.02);
      ctx.lineTo(face.rightEyeX + faceW * 0.18, face.rightEyeY - faceH * 0.02);
      ctx.stroke();
      ctx.translate(face.rightEyeX, face.rightEyeY);
      ctx.rotate(tiltRad);
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(0, 0, eyeDist * 0.4, eyeDist * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (filter === 'musicNotes') {
      // Glowing headphones hugging head cleanly!
      withHeadTopFrame(0.06, () => {
        ctx.save();
        ctx.rotate(sway * 0.1);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = Math.max(4, 9 * u);
        ctx.beginPath();
        ctx.arc(0, faceH * 0.42, faceW * 0.58, Math.PI * 1.05, Math.PI * 1.95, false);
        ctx.stroke();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = Math.max(1.5, 3 * u);
        ctx.beginPath();
        ctx.arc(0, faceH * 0.42, faceW * 0.58, Math.PI * 1.12, Math.PI * 1.88, false);
        ctx.stroke();
        ctx.restore();
      });
      // Ear cushions anchored right near cheekbones!
      (
        [
          [leftCheekX, leftCheekY - faceH * 0.05],
          [rightCheekX, rightCheekY - faceH * 0.05],
        ] as Array<[number, number]>
      ).forEach(([ex, ey]) => {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(tiltRad);
        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = Math.max(2, 3.2 * u);
        ctx.shadowColor = 'rgba(168, 85, 247, 0.7)';
        ctx.shadowBlur = (8 + mouthOpen * 14) * u;
        ctx.beginPath();
        ctx.roundRect(-10 * u, -24 * u, 20 * u, 48 * u, 10 * u);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      // Floating musical notes bursting out when speaking/bouncing!
      const notes = ['♪', '♫', '♬'];
      const nCount = mouthOpen > 0.2 ? 9 : 5;
      ctx.font = `900 ${Math.round((16 + mouthOpen * 7) * u)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < nCount; i++) {
        const prog = (t * (0.48 + (i % 3) * 0.1) + i * 0.19) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const nx = cx + side * faceW * (0.58 + prog * 0.35) + Math.sin(t * 4 + i) * 10 * u;
        const ny = cy + faceH * 0.08 - prog * faceH * 0.95;
        ctx.save();
        ctx.globalAlpha = Math.sin(prog * Math.PI);
        ctx.fillStyle = ['#38BDF8', '#EC4899', '#FACC15', '#A855F7'][i % 4];
        ctx.fillText(notes[i % notes.length], nx, ny);
        ctx.restore();
      }
    } else if (filter === 'fireAura') {
      const power = 1 + mouthOpen * 0.65 + smile * 0.2;
      // Energetic flame halo framing face & rising stronger when speaking!
      for (let i = 0; i < 16; i++) {
        const prog = (t * (0.95 + (i % 3) * 0.25) + i * 0.11) % 1;
        const angle = -Math.PI * 0.92 + (i / 15) * Math.PI * 0.84;
        const fx = cx + Math.cos(angle) * faceW * 0.66 + Math.sin(t * 9 + i) * 6 * u + sway * 18 * u;
        const fy = cy + Math.sin(angle) * faceH * 0.54 - prog * faceH * 0.52 * power;
        const fr = (11 + (i % 3) * 4) * u * power * (1 - prog * 0.72);
        ctx.save();
        ctx.globalAlpha = (1 - prog) * 0.75;
        const fg = ctx.createRadialGradient(fx, fy, fr * 0.1, fx, fy, fr);
        fg.addColorStop(0, '#FEF08A');
        fg.addColorStop(0.45, '#F97316');
        fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (filter === 'mustache') {
      // Positioned accurately on the philtrum (between nose base & upper lip) and animates when speaking!
      const stretch = 1 + smile * 0.16 + mouthOpen * 0.08;
      const mw = faceW * 0.54 * stretch;
      const mh = faceW * 0.15 * (1 - mouthOpen * 0.14);
      const twitch = Math.sin(t * 5.2) * 1.2 * u + sway * 0.12;
      ctx.save();
      ctx.translate(philtrumX, philtrumY + twitch * 0.5 - mouthOpen * 2.5 * u);
      ctx.rotate(tiltRad + twitch * 0.04);
      ctx.scale(yawScale, 1);
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(0, -mh * 0.26);
      ctx.bezierCurveTo(-mw * 0.22, -mh * 0.96, -mw * 0.52, -mh * 0.2, -mw * 0.56, -mh * 0.48);
      ctx.bezierCurveTo(-mw * 0.54, mh * 0.52, -mw * 0.18, mh * 0.58, 0, mh * 0.14);
      ctx.bezierCurveTo(mw * 0.18, mh * 0.58, mw * 0.54, mh * 0.52, mw * 0.56, -mh * 0.48);
      ctx.bezierCurveTo(mw * 0.52, -mh * 0.2, mw * 0.22, -mh * 0.96, 0, -mh * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (filter === 'wizardHat') {
      const asset = getPhotorealisticAsset('wizardHat');
      if (asset) {
        this.drawPhotorealisticHat(ctx, w, h, asset, face, {
          widthScale: 2.02,
          brimAnchorRatio: 0.8,
          shadowWidth: 0.72,
          shadowHeight: 0.14,
          shadowAlpha: 0.42,
        });
      }
    } else if (filter === 'cowboyHat') {
      const asset = getPhotorealisticAsset('cowboyHat');
      if (asset) {
        this.drawPhotorealisticHat(ctx, w, h, asset, face, {
          widthScale: 1.98,
          brimAnchorRatio: 0.88,
          shadowWidth: 0.72,
          shadowHeight: 0.14,
          shadowAlpha: 0.4,
        });
      }
    } else if (filter === 'topHat') {
      const tex = getProceduralTextures(ctx);
      this.drawForeheadContactShadow(ctx, face, 0.62, 0.11, 0.44);
      withHeadTopFrame(0.05, () => {
        const bw = faceW * 1.42;
        const th = faceH * 0.6;
        // Glossy brushed-silk brim
        const brimG = ctx.createRadialGradient(0, -4 * u, faceW * 0.15, 0, 2 * u, bw * 0.55);
        brimG.addColorStop(0, '#334155');
        brimG.addColorStop(0.55, '#0F172A');
        brimG.addColorStop(1, '#020617');
        ctx.fillStyle = brimG;
        ctx.beginPath();
        ctx.ellipse(0, 2 * u, bw * 0.52, faceH * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        if (tex.felt) {
          ctx.save();
          ctx.fillStyle = tex.felt;
          ctx.fill();
          ctx.restore();
        }
        // Tall sculpted silk cylinder
        const cylG = ctx.createLinearGradient(-faceW * 0.39, 0, faceW * 0.39, 0);
        cylG.addColorStop(0, '#020617');
        cylG.addColorStop(0.28, '#334155');
        cylG.addColorStop(0.45, '#1E293B');
        cylG.addColorStop(0.76, '#090D16');
        cylG.addColorStop(1, '#020617');
        ctx.fillStyle = cylG;
        ctx.beginPath();
        ctx.moveTo(-faceW * 0.36, 0);
        ctx.quadraticCurveTo(-faceW * 0.39, -th * 0.5, -faceW * 0.43, -th);
        ctx.quadraticCurveTo(0, -th - 11 * u, faceW * 0.43, -th);
        ctx.quadraticCurveTo(faceW * 0.39, -th * 0.5, faceW * 0.36, 0);
        ctx.closePath();
        ctx.fill();
        if (tex.silk) {
          ctx.save();
          ctx.clip();
          ctx.fillStyle = tex.silk;
          ctx.fillRect(-faceW * 0.5, -th - 14 * u, faceW, th + 16 * u);
          ctx.restore();
        }
        // Satin burgundy grosgrain band with subtle specular highlight
        const bandG = ctx.createLinearGradient(-faceW * 0.37, 0, faceW * 0.37, 0);
        bandG.addColorStop(0, '#4C0519');
        bandG.addColorStop(0.32, '#BE123C');
        bandG.addColorStop(0.65, '#881337');
        bandG.addColorStop(1, '#4C0519');
        ctx.fillStyle = bandG;
        ctx.beginPath();
        ctx.ellipse(0, -2 * u, faceW * 0.37, 7 * u, 0, 0, Math.PI);
        ctx.lineTo(-faceW * 0.37, -16 * u);
        ctx.ellipse(0, -16 * u, faceW * 0.37, 6 * u, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        // Soft curved studio rim highlight
        const sheG = ctx.createLinearGradient(-faceW * 0.28, -th, -faceW * 0.08, -th);
        sheG.addColorStop(0, 'rgba(255,255,255,0)');
        sheG.addColorStop(0.5, 'rgba(255,255,255,0.18)');
        sheG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheG;
        ctx.fillRect(-faceW * 0.3, -th + 4 * u, faceW * 0.26, th - 22 * u);
      });
    } else if (filter === 'cap') {
      const asset = getPhotorealisticAsset('cap');
      if (asset) {
        this.drawPhotorealisticHat(ctx, w, h, asset, face, {
          widthScale: 1.48,
          brimAnchorRatio: 0.78,
          shadowWidth: 0.62,
          shadowHeight: 0.14,
          shadowAlpha: 0.44,
        });
      }
    } else if (filter === 'beret') {
      const tex = getProceduralTextures(ctx);
      this.drawForeheadContactShadow(ctx, face, 0.58, 0.11, 0.38);
      withHeadTopFrame(0.05, () => {
        ctx.save();
        ctx.rotate(-0.13 + sway * 0.1);
        const bg = ctx.createRadialGradient(-faceW * 0.18, -faceH * 0.18, 6 * u, 0, -4 * u, faceW * 0.68);
        bg.addColorStop(0, '#E11D48');
        bg.addColorStop(0.45, '#9F1239');
        bg.addColorStop(0.85, '#6B0F2A');
        bg.addColorStop(1, '#3B0716');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(faceW * 0.05, -faceH * 0.09, faceW * 0.62, faceH * 0.24, -0.07, 0, Math.PI * 2);
        ctx.fill();
        if (tex.wool) {
          ctx.save();
          ctx.clip();
          ctx.fillStyle = tex.wool;
          ctx.fillRect(-faceW * 0.7, -faceH * 0.4, faceW * 1.4, faceH * 0.6);
          ctx.restore();
        }
        // Subtle inner shadow rim band
        const rimG = ctx.createLinearGradient(0, -4 * u, 0, 12 * u);
        rimG.addColorStop(0, '#4C0519');
        rimG.addColorStop(1, '#1F040C');
        ctx.fillStyle = rimG;
        ctx.beginPath();
        ctx.ellipse(0, 6 * u, faceW * 0.46, 9 * u, 0, 0, Math.PI);
        ctx.fill();
        // Wool stalk nub
        ctx.fillStyle = '#5B0B23';
        ctx.beginPath();
        ctx.ellipse(faceW * 0.04, -faceH * 0.31, 5.5 * u, 11 * u, 0.25 + sway * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (filter === 'sunHat') {
      const tex = getProceduralTextures(ctx);
      this.drawForeheadContactShadow(ctx, face, 0.78, 0.16, 0.36);
      withHeadTopFrame(0.08, () => {
        const bw = faceW * 1.92;
        const bh = faceH * 0.25;
        ctx.save();
        ctx.rotate(Math.sin(t * 1.9) * 0.018 + sway * 0.06);
        const strawG = ctx.createRadialGradient(0, -10 * u, faceW * 0.18, 0, 0, bw * 0.54);
        strawG.addColorStop(0, '#FDE68A');
        strawG.addColorStop(0.55, '#E4C27A');
        strawG.addColorStop(0.88, '#B88D48');
        strawG.addColorStop(1, '#8C6229');
        ctx.fillStyle = strawG;
        ctx.beginPath();
        ctx.ellipse(0, 7 * u, bw * 0.5, bh * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        if (tex.straw) {
          ctx.save();
          ctx.clip();
          ctx.fillStyle = tex.straw;
          ctx.fillRect(-bw * 0.55, -bh, bw * 1.1, bh * 2);
          ctx.restore();
        }
        // Woven crown dome
        const dG = ctx.createLinearGradient(-faceW * 0.44, -faceH * 0.3, faceW * 0.44, 0);
        dG.addColorStop(0, '#B88D48');
        dG.addColorStop(0.38, '#F4DC9A');
        dG.addColorStop(0.75, '#D4AE60');
        dG.addColorStop(1, '#8C6229');
        ctx.fillStyle = dG;
        ctx.beginPath();
        ctx.arc(0, 2 * u, faceW * 0.45, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        if (tex.straw) {
          ctx.save();
          ctx.clip();
          ctx.fillStyle = tex.straw;
          ctx.fillRect(-faceW * 0.5, -faceH * 0.4, faceW, faceH * 0.5);
          ctx.restore();
        }
        // Silk ribbon wrap
        const ribG = ctx.createLinearGradient(-faceW * 0.45, 0, faceW * 0.45, 0);
        ribG.addColorStop(0, '#881337');
        ribG.addColorStop(0.45, '#E11D48');
        ribG.addColorStop(1, '#4C0519');
        ctx.fillStyle = ribG;
        ctx.beginPath();
        ctx.ellipse(0, -1 * u, faceW * 0.45, 8 * u, 0, 0, Math.PI);
        ctx.lineTo(-faceW * 0.45, -13 * u);
        ctx.ellipse(0, -13 * u, faceW * 0.45, 6 * u, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        this.drawBow(ctx, faceW * 0.36, -6 * u, 16 * u, '#BE123C');
        ctx.restore();
      });
    } else if (filter === 'explorerHat') {
      const asset = getPhotorealisticAsset('explorerHat');
      if (asset) {
        this.drawPhotorealisticHat(ctx, w, h, asset, face, {
          widthScale: 1.98,
          brimAnchorRatio: 0.88,
          shadowWidth: 0.72,
          shadowHeight: 0.14,
          shadowAlpha: 0.38,
        });
      }
    } else if (
      filter === 'hijabTurkish' ||
      filter === 'hijabEmerald' ||
      filter === 'hijabRose' ||
      filter === 'hijabNavy'
    ) {
      const asset = getPhotorealisticAsset(filter);
      if (asset) {
        this.drawPhotorealisticWrap(ctx, w, h, asset, face, 'hijab');
      }
    } else if (filter === 'turbanRoyal') {
      const asset = getPhotorealisticAsset('turbanRoyal');
      if (asset) {
        this.drawPhotorealisticHat(ctx, w, h, asset, face, {
          widthScale: 1.56,
          brimAnchorRatio: 0.72,
          shadowWidth: 0.62,
          shadowHeight: 0.12,
          shadowAlpha: 0.34,
        });
      }
    } else if (filter === 'bandana') {
      const bandanaAsset = getPhotorealisticAsset('bandana');
      if (bandanaAsset) {
        this.drawPhotorealisticHat(ctx, w, h, bandanaAsset, face, {
          widthScale: 1.38,
          brimAnchorRatio: 0.62,
          shadowWidth: 0.56,
          shadowHeight: 0.09,
          shadowAlpha: 0.28,
        });
        return;
      }
      const tex = getProceduralTextures(ctx);
      this.drawForeheadContactShadow(ctx, face, 0.56, 0.09, 0.32);
      withHeadTopFrame(0.02, () => {
        const bw = faceW * 1.12;
        const bh = 22 * u;
        const banG = ctx.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
        banG.addColorStop(0, '#881337');
        banG.addColorStop(0.35, '#E11D48');
        banG.addColorStop(0.65, '#BE123C');
        banG.addColorStop(1, '#4C0519');
        ctx.fillStyle = banG;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.52, 8 * u);
        ctx.quadraticCurveTo(0, -bh * 1.05, bw * 0.52, 8 * u);
        ctx.lineTo(bw * 0.49, 24 * u);
        ctx.quadraticCurveTo(0, 4 * u, -bw * 0.49, 24 * u);
        ctx.closePath();
        ctx.fill();
        if (tex.silk) {
          ctx.save();
          ctx.clip();
          ctx.fillStyle = tex.silk;
          ctx.fillRect(-bw * 0.6, -bh * 1.2, bw * 1.2, bh * 2.5);
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.arc(i * bw * 0.12, Math.abs(i) * 1.6 * u + 4 * u, 2.8 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.save();
        ctx.translate(0, -5 * u);
        ctx.rotate(sway * 0.25 + Math.sin(t * 2.2) * 0.03);
        this.drawBow(ctx, 0, 0, 22 * u, '#BE123C');
        ctx.restore();
      });
    } else if (
      filter === 'wigLongBrown' ||
      filter === 'wigBlondeBob' ||
      filter === 'wigRainbow' ||
      filter === 'wigSilver' ||
      filter === 'wigPinkAnime'
    ) {
      const asset = getPhotorealisticAsset(filter as PhotorealisticAssetKey);
      if (asset) {
        this.drawPhotorealisticWrap(ctx, w, h, asset, face, 'wig');
      }
    } else if (filter === 'wigCurlyAfro') {
      const curlyAsset = getPhotorealisticAsset('wigCurlyAfro');
      if (curlyAsset) {
        this.drawPhotorealisticWrap(ctx, w, h, curlyAsset, face, 'wig');
        return;
      }
      const tex = getProceduralTextures(ctx);
      this.drawForeheadContactShadow(ctx, face, 0.66, 0.13, 0.34);
      withHeadTopFrame(0.06, () => {
        const bounce = Math.sin(t * 2.8) * 1.8 * u + Math.abs(sway) * 6 * u;
        const puffs: Array<[number, number, number]> = [
          [0, -faceH * 0.26 - bounce, faceW * 0.33],
          [-faceW * 0.35, -faceH * 0.19, faceW * 0.29],
          [faceW * 0.35, -faceH * 0.19, faceW * 0.29],
          [-faceW * 0.56, 2 * u, faceW * 0.26],
          [faceW * 0.56, 2 * u, faceW * 0.26],
          [-faceW * 0.58, faceH * 0.22, faceW * 0.23],
          [faceW * 0.58, faceH * 0.22, faceW * 0.23],
          [-faceW * 0.22, -faceH * 0.34 - bounce, faceW * 0.25],
          [faceW * 0.22, -faceH * 0.34 - bounce, faceW * 0.25],
          [-faceW * 0.46, -faceH * 0.06, faceW * 0.24],
          [faceW * 0.46, -faceH * 0.06, faceW * 0.24],
        ];
        puffs.forEach(([px, py, pr], i) => {
          const g = ctx.createRadialGradient(px - pr * 0.28, py - pr * 0.28, pr * 0.08, px, py, pr);
          g.addColorStop(0, i % 2 === 0 ? '#4A3222' : '#3B2619');
          g.addColorStop(0.55, '#24160E');
          g.addColorStop(1, '#110A06');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px + sway * 8 * u * (py < 0 ? 1 : 0.4), py, pr, 0, Math.PI * 2);
          ctx.fill();
          if (tex.wool) {
            ctx.save();
            ctx.clip();
            ctx.fillStyle = tex.wool;
            ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
            ctx.restore();
          }
        });
      });
    }

    ctx.restore();
  }

  private traceFaceOvalPath(
    ctx: CanvasRenderingContext2D,
    pts: Array<[number, number]>,
    cx: number,
    cy: number,
    scaleX = 1,
    scaleY = 1
  ): void {
    if (pts.length < 3) return;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const px = cx + (pts[i][0] - cx) * scaleX;
      const py = cy + (pts[i][1] - cy) * scaleY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  private drawForeheadContactShadow(
    ctx: CanvasRenderingContext2D,
    face: FaceAnchor,
    widthRatio: number,
    heightRatio: number,
    alpha: number
  ): void {
    if (face.faceOval.length < 3) return;
    ctx.save();
    this.traceFaceOvalPath(ctx, face.faceOval, face.cx, face.cy, 1.03, 1.04);
    ctx.clip();
    ctx.translate(face.foreheadX, face.foreheadY + face.faceH * 0.04);
    ctx.rotate(face.tiltRad);
    const rx = face.faceW * widthRatio;
    const ry = face.faceH * heightRatio;
    const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    g.addColorStop(0, `rgba(18, 12, 8, ${alpha.toFixed(2)})`);
    g.addColorStop(0.65, `rgba(18, 12, 8, ${(alpha * 0.45).toFixed(2)})`);
    g.addColorStop(1, 'rgba(18, 12, 8, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private buildAmbientFilter(): string {
    const b = clamp(this.ambientLight.brightness, 0.72, 1.18);
    const w = this.ambientLight.warmthShift;
    const parts = [`brightness(${b.toFixed(2)})`];
    if (w > 0.02) {
      parts.push(`sepia(${(w * 0.85).toFixed(2)})`);
    } else if (w < -0.02) {
      parts.push(`hue-rotate(${Math.round(w * 28)}deg)`);
    }
    return parts.join(' ');
  }

  /**
   * Projects a photorealistic hat/hijab/wig texture across a curved 3D cylindrical surface
   * around the skull using N overlapping vertical slices driven by live (yaw, pitch, roll).
   * Unlike a flat image paste, turning left/right expands the exposed temple side and
   * curves/foreshortens the receding side like a genuine 360° wrap!
   */
  private drawCurvedCylinderSliceWrap(
    ctx: CanvasRenderingContext2D,
    assetCanvas: HTMLCanvasElement,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dxCenter: number,
    dyTop: number,
    targetW: number,
    targetH: number,
    yaw: number,
    pitch: number,
    curveStrength: number
  ): void {
    const slices = 24;
    const srcSliceW = sw / slices;
    const halfW = targetW * 0.5;
    const maxAngle = 1.05 * curveStrength; // cylindrical arc around head front

    for (let i = 0; i < slices; i++) {
      const u0 = i / slices;
      const u1 = (i + 1) / slices;
      const uMid = (u0 + u1) * 0.5;
      const nx = (uMid - 0.5) * 2; // -1..+1 across width

      // Angle on virtual 3D head cylinder rotated by live yaw!
      const theta0 = (u0 - 0.5) * 2 * maxAngle + yaw * 0.72;
      const theta1 = (u1 - 0.5) * 2 * maxAngle + yaw * 0.72;
      const x0 = Math.sin(theta0) / Math.max(0.25, Math.sin(maxAngle)) * halfW;
      const x1 = Math.sin(theta1) / Math.max(0.25, Math.sin(maxAngle)) * halfW;

      const sliceLeft = dxCenter + Math.min(x0, x1);
      // Tiny +1px overlap guarantees zero hairline seam gaps between curved slices
      const sliceW = Math.max(0.6, Math.abs(x1 - x0) + 1.05);

      // Vertical depth curve & pitch perspective tilt across the forehead/skull arch
      const arcDepth = 1 - Math.cos((theta0 + theta1) * 0.5);
      const yCurve = (pitch * targetH * 0.08 + targetH * 0.028) * arcDepth - Math.abs(nx) * pitch * targetH * 0.025;
      const hScale = 1 - arcDepth * 0.045;
      const sliceH = targetH * hScale;

      ctx.drawImage(
        assetCanvas,
        sx + i * srcSliceW,
        sy,
        srcSliceW,
        sh,
        sliceLeft,
        dyTop + yCurve,
        sliceW,
        sliceH
      );
    }
  }

  /**
   * Volumetric 3D back-head wrap shell for hijabs, turbans & wigs.
   * Dynamically shifts opposite yaw and expands around the exposed temple, ear & nape
   * when turning sideways so the headwear truly surrounds the entire head 360°!
   */
  private drawVolumetricBackShell(
    ctx: CanvasRenderingContext2D,
    face: FaceAnchor,
    palette: { dark: string; mid: string; rim: string },
    kind: 'hijab' | 'wig'
  ): void {
    const yawShift = -face.yaw * face.faceW * 0.24;
    const widen = 1 + Math.abs(face.yaw) * 0.3;
    const rx = face.faceW * (kind === 'hijab' ? 0.8 : 0.84) * widen;
    const ry = face.faceH * (kind === 'hijab' ? 0.88 : 0.94);

    ctx.save();
    ctx.translate(face.cx + yawShift, face.cy + face.faceH * 0.14 + face.pitch * face.faceH * 0.04);
    ctx.rotate(face.tiltRad);

    const g = ctx.createRadialGradient(-yawShift * 0.4, -ry * 0.25, rx * 0.12, 0, 0, rx * 1.15);
    g.addColorStop(0, palette.rim);
    g.addColorStop(0.52, palette.mid);
    g.addColorStop(0.88, palette.dark);
    g.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.04, ry * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft shoulder drape continuation for hijabs & long wigs
    const sg = ctx.createLinearGradient(0, ry * 0.1, 0, ry * 1.18);
    sg.addColorStop(0, palette.mid);
    sg.addColorStop(0.75, palette.dark);
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.86, ry * 0.18);
    ctx.quadraticCurveTo(-rx * 1.12, ry * 0.82, -rx * 0.98, ry * 1.16);
    ctx.lineTo(rx * 0.98, ry * 1.16);
    ctx.quadraticCurveTo(rx * 1.12, ry * 0.82, rx * 0.86, ry * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /**
   * Renders a studio-photographed transparent hat wrapped onto a curved 3D skull cylinder,
   * including dark interior underside depth lining when tilting up/sideways!
   */
  private drawPhotorealisticHat(
    ctx: CanvasRenderingContext2D,
    _w: number,
    _h: number,
    asset: ProcessedArAsset,
    face: FaceAnchor,
    opts: {
      widthScale: number;
      brimAnchorRatio: number;
      shadowWidth: number;
      shadowHeight: number;
      shadowAlpha: number;
    }
  ): void {
    const contentW = Math.max(0.1, asset.right - asset.left);
    const contentH = Math.max(0.1, asset.bottom - asset.top);
    const sx = asset.left * asset.width;
    const sy = asset.top * asset.height;
    const sw = contentW * asset.width;
    const sh = contentH * asset.height;

    const targetW = face.faceW * opts.widthScale * (1 + Math.abs(face.yaw) * 0.08);
    const targetH = targetW * (sh / sw);

    ctx.save();
    ctx.translate(face.foreheadX, face.foreheadY);
    ctx.rotate(face.tiltRad);
    // Lateral parallax follows yaw so the hat genuinely sits on the curved skull dome
    ctx.translate(
      -face.yaw * face.faceW * 0.09,
      face.pitch * face.faceH * 0.055 + face.faceH * 0.05
    );

    // Inner dark 3D crown/brim lining visible when looking up or turning strongly sideways
    ctx.save();
    const innerG = ctx.createRadialGradient(0, 0, face.faceW * 0.1, 0, 2, face.faceW * 0.56);
    innerG.addColorStop(0, 'rgba(10,12,18,0.68)');
    innerG.addColorStop(0.75, 'rgba(10,12,18,0.38)');
    innerG.addColorStop(1, 'rgba(10,12,18,0)');
    ctx.fillStyle = innerG;
    ctx.beginPath();
    ctx.ellipse(
      -face.yaw * face.faceW * 0.08,
      Math.max(0, -face.pitch * 12) + 4,
      face.faceW * 0.58,
      face.faceH * 0.11,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    // 3D curved cylindrical wrap projection with live room lighting adaptation
    ctx.filter = this.buildAmbientFilter();
    this.drawCurvedCylinderSliceWrap(
      ctx,
      asset.canvas,
      sx,
      sy,
      sw,
      sh,
      0,
      -targetH * opts.brimAnchorRatio,
      targetW,
      targetH,
      face.yaw,
      face.pitch,
      0.86
    );
    ctx.filter = 'none';

    // Subtle directional 3D shading gradient across hat volume matching yaw rotation
    if (Math.abs(face.yaw) > 0.06) {
      const shadeSide = face.yaw > 0 ? 1 : -1;
      const dg = ctx.createLinearGradient(
        -shadeSide * targetW * 0.45,
        0,
        shadeSide * targetW * 0.45,
        0
      );
      dg.addColorStop(0, 'rgba(255,255,255,0.06)');
      dg.addColorStop(0.55, 'rgba(0,0,0,0)');
      dg.addColorStop(1, `rgba(8,10,16,${clamp(Math.abs(face.yaw) * 0.28, 0, 0.26).toFixed(2)})`);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = dg;
      ctx.fillRect(-targetW * 0.65, -targetH, targetW * 1.3, targetH * 1.2);
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.restore();
  }

  /**
   * Renders a studio-photographed silk chiffon hijab or human-hair wig as a TRUE 360°
   * curved wrap around the head:
   *  - Layer 0: Volumetric 3D back-head shell (shifts opposite yaw to cover exposed temple/ear/nape!)
   *  - Layer 1: Multi-slice curved cylindrical warp driven by live (yaw, pitch, roll)
   *  - Layer 2: Feathered 36-point real FACE_OVAL cutout + soft outer border feathering!
   */
  private drawPhotorealisticWrap(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    asset: ProcessedArAsset,
    face: FaceAnchor,
    kind: 'hijab' | 'wig'
  ): void {
    const bw = ctx.canvas.width || w;
    const bh = ctx.canvas.height || h;
    if (this.arOverlayCanvas.width !== bw || this.arOverlayCanvas.height !== bh) {
      this.arOverlayCanvas.width = bw;
      this.arOverlayCanvas.height = bh;
      this.arMaskCanvas.width = bw;
      this.arMaskCanvas.height = bh;
    }
    const oCtx = this.arOverlayCanvas.getContext('2d');
    const mCtx = this.arMaskCanvas.getContext('2d');
    if (!oCtx || !mCtx) return;

    // 1. Align bleed coordinate offset so faceOval aligns 1:1 with the caller's translated ctx
    const bleedL = bw > w ? Math.round(w * AR_OVERLAY_BLEED.left) : 0;
    const bleedT = bh > h ? Math.round(h * AR_OVERLAY_BLEED.top) : 0;

    // Choose subtle palette for volumetric 3D back-head shell
    const activeFilter = this.activeFilterKey;
    const shellPalette = (activeFilter && BACK_SHELL_COLORS[activeFilter]) || {
      dark: kind === 'hijab' ? '#04382A' : '#1D120A',
      mid: kind === 'hijab' ? '#065F46' : '#3A2313',
      rim: kind === 'hijab' ? '#059669' : '#5E3B21',
    };

    // Scale snugly so fabric/hair overlaps the real cheeks/jawline with ZERO bald gap
    const holeW = Math.max(0.14, asset.holeRx * 2) * asset.width;
    const holeH = Math.max(0.16, asset.holeRy * 2) * asset.height;
    const padFactor = kind === 'hijab' ? 0.92 : 0.96;
    const widenYaw = 1 + Math.abs(face.yaw) * 0.14;
    const drawW = face.faceW * padFactor * widenYaw * (asset.width / holeW);
    const drawH = face.faceH * (kind === 'hijab' ? 0.96 : 1.02) * (asset.height / holeH);
    const finalW = Math.max(drawW, drawH * (asset.width / asset.height));
    const finalH = finalW * (asset.height / asset.width);

    const faceMidX = face.cx;
    const faceMidY = face.cy + face.faceH * (kind === 'hijab' ? 0.09 : 0.05);

    oCtx.clearRect(0, 0, bw, bh);
    oCtx.save();
    oCtx.translate(bleedL, bleedT);

    // Layer 1: Curved 3D multi-slice cylindrical projection of the studio texture ONLY
    // (no opaque solid back-shell ellipse behind the face center!)
    oCtx.save();
    oCtx.translate(faceMidX - face.yaw * face.faceW * 0.07, faceMidY + face.pitch * face.faceH * 0.03);
    oCtx.rotate(face.tiltRad);
    oCtx.filter = this.buildAmbientFilter();
    this.drawCurvedCylinderSliceWrap(
      oCtx,
      asset.canvas,
      0,
      0,
      asset.width,
      asset.height,
      (0.5 - asset.holeCx) * finalW,
      -asset.holeCy * finalH,
      finalW,
      finalH,
      face.yaw,
      face.pitch,
      0.92
    );
    oCtx.filter = 'none';
    oCtx.restore();
    oCtx.restore();

    // Keep shellPalette reference strictly unused warnings clean
    void shellPalette;

    // Layer 2: ALWAYS softly punch out the user's face opening (real 36-pt contour when available,
    // or a safe anatomical ellipse fallback so eyes/nose/mouth are NEVER covered by color blobs!)
    mCtx.clearRect(0, 0, bw, bh);
    mCtx.save();
    mCtx.translate(bleedL, bleedT);
    mCtx.fillStyle = '#FFFFFF';
    mCtx.filter = `blur(${Math.max(3.2, face.faceW * 0.04).toFixed(1)}px)`;
    if (face.faceOval.length >= 3) {
      this.traceFaceOvalPath(
        mCtx,
        face.faceOval,
        face.cx + face.yaw * face.faceW * 0.025,
        face.cy + face.faceH * 0.06,
        (kind === 'hijab' ? 0.96 : 1.0) - Math.abs(face.yaw) * 0.05,
        kind === 'hijab' ? 0.98 : 1.02
      );
    } else {
      mCtx.beginPath();
      mCtx.ellipse(
        face.cx,
        face.cy + face.faceH * 0.05,
        face.faceW * (kind === 'hijab' ? 0.44 : 0.47),
        face.faceH * (kind === 'hijab' ? 0.49 : 0.52),
        face.tiltRad,
        0,
        Math.PI * 2
      );
    }
    mCtx.fill();
    mCtx.filter = 'none';
    mCtx.restore();

    oCtx.save();
    oCtx.globalCompositeOperation = 'destination-out';
    oCtx.drawImage(this.arMaskCanvas, 0, 0);
    oCtx.restore();

    // Layer 3: Soft bottom-edge feathering fade so shoulders dissolve seamlessly with zero hard cut!
    oCtx.save();
    oCtx.globalCompositeOperation = 'destination-in';
    const fadeStartY = bleedT + faceMidY + face.faceH * 0.72;
    const fadeEndY = bleedT + faceMidY + face.faceH * (kind === 'hijab' ? 1.65 : 1.72);
    const fg = oCtx.createLinearGradient(0, fadeStartY, 0, Math.max(fadeStartY + 12, fadeEndY));
    fg.addColorStop(0, 'rgba(255,255,255,1)');
    fg.addColorStop(0.7, 'rgba(255,255,255,0.9)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    oCtx.fillStyle = fg;
    oCtx.fillRect(0, 0, bw, bh);
    oCtx.restore();

    // Composite seamlessly onto target ctx
    ctx.save();
    ctx.drawImage(this.arOverlayCanvas, -bleedL, -bleedT);
    ctx.restore();
  }

  private drawBow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    color: string
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-size, -size * 0.72, -size * 1.15, size * 0.55, 0, 0);
    ctx.bezierCurveTo(size * 1.15, size * 0.55, size, -size * 0.72, 0, 0);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(-size * 0.48, -size * 0.1, size * 0.16, 0, Math.PI * 2);
    ctx.arc(size * 0.48, -size * 0.1, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Studio-grade real-time Cartoon / Anime / Comic / Oil Paint / Sketch / Pop Art transform.
   * Uses an edge-preserving bilateral approximation + Difference-of-Gaussians (DoG) clean ink
   * contours so eyes, eyebrows & lips remain razor-sharp while skin turns into silky painted planes.
   */
  private applyCartoonStyle(
    pCtx: CanvasRenderingContext2D,
    w: number,
    h: number,
    style: CameraCartoonStyle,
    intensity: number
  ): void {
    if (style === 'none') return;
    const strength = clamp(intensity / 100, 0.2, 1);

    const workW = Math.max(140, Math.min(280, Math.round(w * 0.52)));
    const workH = Math.max(100, Math.round((h / w) * workW));
    if (this.cartoonCanvas.width !== workW || this.cartoonCanvas.height !== workH) {
      this.cartoonCanvas.width = workW;
      this.cartoonCanvas.height = workH;
      this.cartoonBlurCanvas.width = workW;
      this.cartoonBlurCanvas.height = workH;
      this.cartoonImageData = null;
      this.cartoonLuma = null;
    }

    const cCtx = this.cartoonCanvas.getContext('2d', { willReadFrequently: true });
    const bCtx = this.cartoonBlurCanvas.getContext('2d', { willReadFrequently: true });
    if (!cCtx || !bCtx) return;

    // Sharp base frame & gently blurred reference for clean Difference-of-Gaussians (DoG) ink
    cCtx.clearRect(0, 0, workW, workH);
    cCtx.drawImage(this.personCanvas, 0, 0, workW, workH);

    bCtx.save();
    bCtx.clearRect(0, 0, workW, workH);
    bCtx.filter = style === 'oilPaint' ? 'blur(2.6px)' : 'blur(1.8px)';
    bCtx.drawImage(this.personCanvas, 0, 0, workW, workH);
    bCtx.filter = 'none';
    bCtx.restore();

    const sharp = cCtx.getImageData(0, 0, workW, workH).data;
    const blurred = bCtx.getImageData(0, 0, workW, workH).data;
    const count = workW * workH;
    if (!this.cartoonLuma || this.cartoonLuma.length !== count) {
      this.cartoonLuma = new Float32Array(count);
    }
    const luma = this.cartoonLuma;

    for (let i = 0; i < count; i++) {
      const idx = i * 4;
      luma[i] = sharp[idx] * 0.299 + sharp[idx + 1] * 0.587 + sharp[idx + 2] * 0.114;
    }

    if (
      !this.cartoonImageData ||
      this.cartoonImageData.width !== workW ||
      this.cartoonImageData.height !== workH
    ) {
      this.cartoonImageData = cCtx.createImageData(workW, workH);
    }
    const out = this.cartoonImageData.data;

    // Edge threshold tuned per style for silky anti-aliased contours without skin noise
    const dogThresh =
      style === 'sketch'
        ? 6.5 - strength * 2.2
        : style === 'comic' || style === 'popArt'
        ? 10.5 - strength * 3.0
        : style === 'anime'
        ? 13.5 - strength * 3.2
        : 16.0 - strength * 3.5;

    for (let i = 0; i < count; i++) {
      const idx = i * 4;
      const sr = sharp[idx];
      const sg = sharp[idx + 1];
      const sb = sharp[idx + 2];
      const br = blurred[idx];
      const bg = blurred[idx + 1];
      const bb = blurred[idx + 2];

      const sLum = luma[i];
      const bLum = br * 0.299 + bg * 0.587 + bb * 0.114;

      // Signed Difference-of-Gaussians finds true dark line features (eyes, lashes, brows, hair edges)
      const dog = bLum - sLum;

      // Edge-preserving bilateral blend: smooth flat skin/walls while preserving sharp eye/lip details!
      const diffColor = Math.abs(sr - br) + Math.abs(sg - bg) + Math.abs(sb - bb);
      const smoothW = Math.max(0, 1 - diffColor / (style === 'oilPaint' ? 140 : 88));
      let r = sr + (br - sr) * smoothW * (0.65 + strength * 0.3);
      let g = sg + (bg - sg) * smoothW * (0.65 + strength * 0.3);
      let b = sb + (bb - sb) * smoothW * (0.65 + strength * 0.3);

      if (style === 'sketch') {
        // Real studio graphite dodge-pencil shading on warm textured paper
        const ink = clamp(1 - Math.max(0, dog - dogThresh * 0.4) / 22, 0.12, 1);
        const shade = clamp((sLum / Math.max(24, bLum)) * 228 * ink, 28, 250);
        const mix = shade * strength + sLum * (1 - strength);
        out[idx] = clamp(Math.round(mix + 3), 0, 255);
        out[idx + 1] = clamp(Math.round(mix), 0, 255);
        out[idx + 2] = clamp(Math.round(mix - 8), 0, 255);
        out[idx + 3] = 255;
        continue;
      }

      // Soft luminance-preserving S-curve cel-shading (avoids ugly blocky RGB rounding!)
      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      const levels =
        style === 'popArt' ? 4 : style === 'comic' ? 5 : style === 'anime' ? 7 : 8;
      const qLum = (Math.round((lum / 255) * levels) / levels) * 255;
      const softQuantBlend =
        style === 'cartoon3d'
          ? 0.24 * strength
          : style === 'anime'
          ? 0.34 * strength
          : style === 'oilPaint'
          ? 0.28 * strength
          : 0.52 * strength;
      const targetLum = lum + (qLum - lum) * softQuantBlend;
      const lumRatio = lum > 6 ? targetLum / lum : 1;
      r *= lumRatio;
      g *= lumRatio;
      b *= lumRatio;

      // Boost natural studio vibrancy gently (Pixar / Studio Ghibli warmth)
      const satBoost =
        style === 'popArt'
          ? 1.55
          : style === 'comic'
          ? 1.32
          : style === 'anime'
          ? 1.24
          : style === 'oilPaint'
          ? 1.28
          : 1.22;
      const newLum = r * 0.299 + g * 0.587 + b * 0.114;
      r = newLum + (r - newLum) * satBoost;
      g = newLum + (g - newLum) * satBoost;
      b = newLum + (b - newLum) * satBoost;

      if (style === 'anime') {
        r = r * 1.04 + 8 * strength;
        g = g * 1.02 + 5 * strength;
        b = b * 1.06 + 10 * strength;
      } else if (style === 'cartoon3d') {
        // Warm luminous porcelain skin polish
        r = r * 1.03 + 5 * strength;
        g = g * 1.02 + 3 * strength;
        b = b * 1.01 + 2 * strength;
      } else if (style === 'oilPaint') {
        r = r * 1.04 + 4;
        g = g * 1.02 + 2;
        b = b * 0.96;
      }

      // Smooth anti-aliased dark-umber/indigo ink contours from DoG
      if (dog > dogThresh) {
        const edgeAlpha =
          clamp((dog - dogThresh) / (style === 'comic' ? 10 : 18), 0, 1) *
          (style === 'oilPaint' ? 0.35 : style === 'cartoon3d' ? 0.42 : 0.85) *
          strength;
        const inkR = style === 'anime' ? 46 : style === 'oilPaint' ? 44 : 22;
        const inkG = style === 'anime' ? 30 : style === 'oilPaint' ? 30 : 24;
        const inkB = style === 'anime' ? 62 : style === 'oilPaint' ? 24 : 34;
        r = r * (1 - edgeAlpha) + inkR * edgeAlpha;
        g = g * (1 - edgeAlpha) + inkG * edgeAlpha;
        b = b * (1 - edgeAlpha) + inkB * edgeAlpha;
      }

      out[idx] = clamp(Math.round(r), 0, 255);
      out[idx + 1] = clamp(Math.round(g), 0, 255);
      out[idx + 2] = clamp(Math.round(b), 0, 255);
      out[idx + 3] = 255;
    }

    cCtx.putImageData(this.cartoonImageData, 0, 0);
    pCtx.save();
    pCtx.globalCompositeOperation = 'source-atop';
    pCtx.imageSmoothingEnabled = true;
    pCtx.imageSmoothingQuality = 'high';
    pCtx.drawImage(this.cartoonCanvas, 0, 0, w, h);
    pCtx.restore();
  }

  private drawBlushCheeks(
    ctx: CanvasRenderingContext2D,
    leftCheekX: number,
    leftCheekY: number,
    rightCheekX: number,
    rightCheekY: number,
    cx: number,
    cy: number,
    faceW: number,
    tiltRad: number,
    alpha: number
  ): void {
    const r = faceW * 0.14;
    const pts: Array<[number, number]> = [
      [leftCheekX * 0.62 + cx * 0.38, leftCheekY * 0.68 + cy * 0.32],
      [rightCheekX * 0.62 + cx * 0.38, rightCheekY * 0.68 + cy * 0.32],
    ];
    pts.forEach(([bx, by]) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tiltRad);
      const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
      g.addColorStop(0, `rgba(251, 113, 133, ${alpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    color: string,
    alpha: number
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawHeart(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    color: string
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size * 0.9, -size * 0.35, -size * 0.45, -size, 0, -size * 0.35);
    ctx.bezierCurveTo(size * 0.45, -size, size * 0.9, -size * 0.35, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }

  private writeConfidenceMask(
    probs: Float32Array,
    mw: number,
    mh: number,
    feather: number
  ): boolean {
    if (mw <= 0 || mh <= 0) return false;
    if (this.maskCanvas.width !== mw || this.maskCanvas.height !== mh) {
      this.maskCanvas.width = mw;
      this.maskCanvas.height = mh;
      this.maskSmoothCanvas.width = mw;
      this.maskSmoothCanvas.height = mh;
      this.maskImageData = null;
    }
    const mCtx = this.maskCanvas.getContext('2d');
    const sCtx = this.maskSmoothCanvas.getContext('2d');
    if (!mCtx || !sCtx) return false;

    if (!this.maskImageData || this.maskImageData.width !== mw || this.maskImageData.height !== mh) {
      this.maskImageData = mCtx.createImageData(mw, mh);
    }
    const data = this.maskImageData.data;
    const len = mw * mh;

    const soft = feather > 0 ? 0.16 : 0.08;
    for (let i = 0; i < len; i++) {
      const p = probs[i];
      let a = (p - (0.5 - soft)) / (soft * 2);
      if (a < 0) a = 0;
      else if (a > 1) a = 1;
      const idx = i * 4;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = Math.round(a * 255);
    }

    mCtx.putImageData(this.maskImageData, 0, 0);
    sCtx.globalCompositeOperation = 'source-over';
    sCtx.clearRect(0, 0, mw, mh);
    sCtx.drawImage(this.maskCanvas, 0, 0);
    return true;
  }

  private writeFallbackMask(video: HTMLVideoElement, settings: CameraBgSettings): boolean {
    const sw = 160;
    const sh = Math.max(90, Math.round((video.videoHeight / video.videoWidth) * sw));
    if (this.sampleCanvas.width !== sw || this.sampleCanvas.height !== sh) {
      this.sampleCanvas.width = sw;
      this.sampleCanvas.height = sh;
    }
    if (this.maskSmoothCanvas.width !== sw || this.maskSmoothCanvas.height !== sh) {
      this.maskSmoothCanvas.width = sw;
      this.maskSmoothCanvas.height = sh;
      this.maskImageData = null;
    }

    const sCtx = this.sampleCanvas.getContext('2d', { willReadFrequently: true });
    const mCtx = this.maskSmoothCanvas.getContext('2d');
    if (!sCtx || !mCtx) return false;

    if (settings.mode === 'blur' && !this.bgRefPixels && settings.chromaColor === 'auto') {
      mCtx.clearRect(0, 0, sw, sh);
      const grad = mCtx.createRadialGradient(
        sw * 0.5,
        sh * 0.48,
        sh * 0.16,
        sw * 0.5,
        sh * 0.52,
        sh * 0.48
      );
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.68, 'rgba(255,255,255,0.92)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      mCtx.fillStyle = grad;
      mCtx.fillRect(0, 0, sw, sh);
      return true;
    }

    sCtx.drawImage(video, 0, 0, sw, sh);
    const frame = sCtx.getImageData(0, 0, sw, sh).data;
    if (!this.maskImageData || this.maskImageData.width !== sw || this.maskImageData.height !== sh) {
      this.maskImageData = mCtx.createImageData(sw, sh);
    }
    const out = this.maskImageData.data;
    const thresh = 16 + settings.sensitivity * 1.45;
    const softBand = 24;

    if (this.bgRefPixels && this.bgRefSize.w === sw && this.bgRefSize.h === sh) {
      const ref = this.bgRefPixels;
      for (let i = 0; i < sw * sh; i++) {
        const idx = i * 4;
        const dr = frame[idx] - ref[idx];
        const dg = frame[idx + 1] - ref[idx + 1];
        const db = frame[idx + 2] - ref[idx + 2];
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        let a = (dist - thresh * 0.65) / softBand;
        if (a < 0) a = 0;
        else if (a > 1) a = 1;
        out[idx] = 255;
        out[idx + 1] = 255;
        out[idx + 2] = 255;
        out[idx + 3] = Math.round(a * 255);
      }
      mCtx.putImageData(this.maskImageData, 0, 0);
      return true;
    }

    let bgR = 0;
    let bgG = 177;
    let bgB = 64;
    if (settings.chromaColor === 'blue') {
      bgR = 20;
      bgG = 90;
      bgB = 220;
    } else if (settings.chromaColor === 'auto') {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let cnt = 0;
      for (let y = 2; y < 14; y++) {
        for (let x = 2; x < 22; x++) {
          const i1 = (y * sw + x) * 4;
          const i2 = (y * sw + (sw - 1 - x)) * 4;
          sr += frame[i1] + frame[i2];
          sg += frame[i1 + 1] + frame[i2 + 1];
          sb += frame[i1 + 2] + frame[i2 + 2];
          cnt += 2;
        }
      }
      bgR = sr / cnt;
      bgG = sg / cnt;
      bgB = sb / cnt;
    }

    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const idx = (y * sw + x) * 4;
        const r = frame[idx];
        const g = frame[idx + 1];
        const b = frame[idx + 2];
        let a = 1;

        if (settings.chromaColor === 'green') {
          const gDom = g - Math.max(r, b);
          const cut = 18 + (85 - settings.sensitivity) * 0.7;
          a = 1 - Math.max(0, Math.min(1, (gDom - cut) / 28));
        } else if (settings.chromaColor === 'blue') {
          const bDom = b - Math.max(r, g);
          const cut = 18 + (85 - settings.sensitivity) * 0.7;
          a = 1 - Math.max(0, Math.min(1, (bDom - cut) / 28));
        } else {
          const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
          const nx = (x / sw - 0.5) / 0.34;
          const ny = (y / sh - 0.52) / 0.44;
          const centerBias = nx * nx + ny * ny < 1 ? 18 : 0;
          a = Math.max(0, Math.min(1, (dist + centerBias - thresh * 0.78) / softBand));
        }

        out[idx] = 255;
        out[idx + 1] = 255;
        out[idx + 2] = 255;
        out[idx + 3] = Math.round(a * 255);
      }
    }
    mCtx.putImageData(this.maskImageData, 0, 0);
    return true;
  }

  public dispose(): void {
    this.bgRefPixels = null;
    this.maskImageData = null;
    this.cartoonImageData = null;
    this.cartoonLuma = null;
    this.smoothFace = null;
    this.swayVel = 0;
    this.earVel = 0;
    this.hasLiveFace = false;
    this.lastFaceSeenMs = 0;
    this.lastRenderMs = 0;
    Object.values(this.filters).forEach((f) => f.reset());
  }
}
