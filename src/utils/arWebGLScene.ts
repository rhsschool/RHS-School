import * as THREE from 'three';
import { getSmartWebGLDpr } from './canvasPerf';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { CameraFunFilter } from '../data/cameraBackgrounds';
import type { HeadPoseData } from './cameraBackgroundProcessor';
import {
  PhotorealisticAssetKey,
  getPhotorealisticAsset,
} from './arFilterAssets';
import { detectSoftwareWebGL } from './threeSetup';

// Pre-allocated GC-free math scratch objects (never allocate inside render loop)
const _mat4 = new THREE.Matrix4();
const _rawPos = new THREE.Vector3();
const _rawQuat = new THREE.Quaternion();
const _rawScale = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetQuat = new THREE.Quaternion();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _tmpVec = new THREE.Vector3();

const HEAD_Z_DEPTH = -50;
const CAMERA_FOV_DEG = 50;
const HEAD_UNIT_WIDTH = 15.0; // Canonical human skull width in local headRoot units

const PHOTO_TEXTURE_KEYS = new Set<string>([
  'cap',
  'explorerHat',
  'cowboyHat',
  'wizardHat',
  'turbanRoyal',
  'bandana',
  'crown',
  'royalTiara',
  'hijabTurkish',
  'hijabEmerald',
  'hijabRose',
  'hijabNavy',
  'wigLongBrown',
  'wigBlondeBob',
  'wigCurlyAfro',
  'wigSilver',
  'wigPinkAnime',
  'wigRainbow',
]);

const HAT_SHELL_COLORS: Record<string, number> = {
  cap: 0x1e293b,
  explorerHat: 0x8c6d46,
  cowboyHat: 0x5c381f,
  wizardHat: 0x312e81,
};

function clampNum(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Zoom / Google Meet–grade Three.js WebGL AR Compositor.
 * - Renders processed video on a distortion-free orthographic backdrop pass.
 * - Clears depth, writes an Invisible Head Occluder (`colorWrite: false, depthWrite: true`)
 *   driven directly by MediaPipe's 4x4 `facialTransformationMatrixes`.
 * - Renders 3D hats, hijabs, turbans, wigs, royal crowns, glasses & orbiting FX around the head
 *   so rear portions vanish naturally behind the real head when turning left/right.
 * - Performs a single-pass UV mirror blit (`u = 1.0 - uv.x`) when front-camera mirroring is ON
 *   so video, occluder & 3D filter stay 100% locked with zero coordinate conflict or clipping.
 */
export class ArWebGLScene {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer | null = null;
  private bgScene: THREE.Scene;
  private bgCamera: THREE.OrthographicCamera;
  private bgQuad: THREE.Mesh;
  private bgMaterial: THREE.ShaderMaterial;
  private videoTexture: THREE.CanvasTexture | null = null;

  private arScene: THREE.Scene;
  private arCamera: THREE.PerspectiveCamera;
  private headRoot: THREE.Group;
  private occluderGroup: THREE.Group;
  private filterMount: THREE.Group;
  private activeFilterId: CameraFunFilter = 'none';
  private activeFilterGroup: THREE.Group | null = null;
  private activeFilterHasPendingTexture = false;

  // Single-pass final mirror blit target & fullscreen quad
  private mirrorRT: THREE.WebGLRenderTarget | null = null;
  private mirrorScene: THREE.Scene;
  private mirrorCamera: THREE.OrthographicCamera;
  private mirrorMaterial: THREE.ShaderMaterial;

  private pmremEnvTex: THREE.Texture | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private rimLight: THREE.DirectionalLight | null = null;
  private lightSampleCanvas: HTMLCanvasElement | null = null;
  private lastLightSampleMs = 0;
  private smoothLum = 1.0;
  private smoothWarmth = 0;
  private smoothLightBiasX = 0.25;
  private textureCache = new Map<string, THREE.CanvasTexture>();
  private smoothPos = new THREE.Vector3(0, 0, HEAD_Z_DEPTH);
  private smoothQuat = new THREE.Quaternion();
  private smoothScale = 1;
  private initializedPose = false;
  private lastTimeMs = 0;
  private isSoftwareGl = false;
  private ready = false;
  private contextLost = false;
  private occluderEnabled = true;
  private warnedInit = false;
  private warnedFilterBuild = false;
  private boundContextLost: (e: Event) => void;
  private boundContextRestored: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.bgScene = new THREE.Scene();
    this.bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.bgMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: null },
        uHasMap: { value: 0 },
        uTransparentBg: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap;
        uniform float uTransparentBg;
        varying vec2 vUv;
        void main() {
          if (uHasMap < 0.5) {
            gl_FragColor = vec4(0.06, 0.09, 0.16, uTransparentBg > 0.5 ? 0.0 : 1.0);
            return;
          }
          vec4 c = texture2D(uMap, vUv);
          gl_FragColor = c;
        }
      `,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
    this.bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bgMaterial);
    this.bgQuad.frustumCulled = false;
    this.bgScene.add(this.bgQuad);

    this.arScene = new THREE.Scene();
    this.arCamera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, 4 / 3, 1, 300);
    this.arCamera.position.set(0, 0, 0);

    this.headRoot = new THREE.Group();
    this.headRoot.position.set(0, 0, HEAD_Z_DEPTH);
    this.arScene.add(this.headRoot);

    this.occluderGroup = this.buildHeadOccluder();
    this.occluderGroup.renderOrder = -100;
    this.headRoot.add(this.occluderGroup);

    this.filterMount = new THREE.Group();
    this.filterMount.renderOrder = 10;
    this.headRoot.add(this.filterMount);

    // Single-pass final mirror blit scene
    this.mirrorScene = new THREE.Scene();
    this.mirrorCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mirrorMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: null },
        uMirror: { value: 1 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uMirror;
        varying vec2 vUv;
        void main() {
          vec2 uv = vec2(uMirror > 0.5 ? 1.0 - vUv.x : vUv.x, vUv.y);
          gl_FragColor = texture2D(uMap, uv);
        }
      `,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
    const mQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mirrorMaterial);
    mQuad.frustumCulled = false;
    this.mirrorScene.add(mQuad);

    this.boundContextLost = (e: Event) => {
      e.preventDefault();
      this.contextLost = true;
      this.ready = false;
    };
    this.boundContextRestored = () => {
      this.contextLost = false;
      this.ready = true;
    };

    try {
      this.isSoftwareGl = detectSoftwareWebGL();
      const renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: !this.isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true, // Needed for crisp snapshots & Board-Only Recording
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(getSmartWebGLDpr(this.isSoftwareGl));
      renderer.autoClear = false;
      renderer.sortObjects = true;
      renderer.setClearColor(0x000000, 0);
      this.renderer = renderer;

      // Studio PBR environment reflection for crowns, tiaras, lenses & glossy silk
      const pmrem = new THREE.PMREMGenerator(renderer);
      this.pmremEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      this.arScene.environment = this.pmremEnvTex;
      pmrem.dispose();

      // Dynamic 3-point lighting rig updated live from user's real room video frame
      const hemi = new THREE.HemisphereLight(0xeef4ff, 0x3b302a, 1.35);
      this.arScene.add(hemi);
      this.hemiLight = hemi;

      const key = new THREE.DirectionalLight(0xfff4e0, 1.9);
      key.position.set(22, 34, 48);
      this.arScene.add(key);
      this.keyLight = key;

      const rim = new THREE.DirectionalLight(0xa5d8ff, 0.95);
      rim.position.set(-28, 16, -24);
      this.arScene.add(rim);
      this.rimLight = rim;

      this.canvas.addEventListener('webglcontextlost', this.boundContextLost, false);
      this.canvas.addEventListener('webglcontextrestored', this.boundContextRestored, false);

      this.mirrorRT = new THREE.WebGLRenderTarget(640, 480, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false,
      });

      this.ready = true;
    } catch (err) {
      this.ready = false;
      if (!this.warnedInit) {
        this.warnedInit = true;
        console.warn('[CameraAR] WebGL initialization failed; falling back to 2D Canvas.', err);
      }
    }
  }

  public isReady(): boolean {
    return this.ready && !this.contextLost && this.renderer !== null;
  }

  public isSoftwareRenderer(): boolean {
    return this.isSoftwareGl;
  }

  /**
   * Paces software WebGL (SwiftShader / llvmpipe / WARP) cleanly by waiting for the
   * queued GPU draw to complete via WebGL2 fenceSync before scheduling the next tick,
   * preventing main-thread starvation and whiteboard UI freezes.
   */
  public afterDraw(cb: () => void, setTimer: (id: number) => void): void {
    try {
      const renderer = this.renderer;
      if (!renderer || this.contextLost) {
        setTimer(window.setTimeout(cb, 120));
        return;
      }
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function' || gl.isContextLost?.()) {
        setTimer(window.setTimeout(cb, 110));
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!sync || this.contextLost || !this.renderer) {
          setTimer(window.setTimeout(cb, 120));
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          setTimer(window.setTimeout(poll, 8));
        } else {
          gl.deleteSync(sync);
          setTimer(window.setTimeout(cb, 80));
        }
      };
      setTimer(window.setTimeout(poll, 8));
    } catch {
      setTimer(window.setTimeout(cb, 120));
    }
  }

  public recenter(): void {
    this.initializedPose = false;
    this.smoothPos.set(0, 0, HEAD_Z_DEPTH);
    this.smoothQuat.identity();
    this.smoothScale = 1;
    this.headRoot.position.copy(this.smoothPos);
    this.headRoot.quaternion.copy(this.smoothQuat);
    this.headRoot.scale.setScalar(1);
  }

  public setOccluderEnabled(enabled: boolean): void {
    this.occluderEnabled = Boolean(enabled);
    this.occluderGroup.visible = this.occluderEnabled;
  }

  /**
   * Invisible anatomical head + neck occluder (`colorWrite: false, depthWrite: true`).
   * Rendered strictly in the opaque queue at `renderOrder = -100` (before all AR filters)
   * so rear hair/hijab edges disappear naturally behind the head without ever tinting the face.
   */
  private buildHeadOccluder(): THREE.Group {
    const g = new THREE.Group();
    g.renderOrder = -100;
    const mat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
      depthTest: true,
      transparent: false,
      fog: false,
      toneMapped: false,
      side: THREE.FrontSide,
    });

    // Main cranium dome (ellipsoid recessed behind the front face surface)
    const skullGeo = new THREE.SphereGeometry(1, 28, 22);
    const skull = new THREE.Mesh(skullGeo, mat);
    skull.scale.set(7.1, 8.9, 7.6);
    skull.position.set(0, 0.5, -3.4);
    skull.renderOrder = -100;
    g.add(skull);

    // Lower jaw taper so hijab chin wraps hug cleanly
    const jawGeo = new THREE.SphereGeometry(1, 20, 14);
    const jaw = new THREE.Mesh(jawGeo, mat);
    jaw.scale.set(5.2, 4.9, 5.4);
    jaw.position.set(0, -4.5, -2.8);
    jaw.renderOrder = -100;
    g.add(jaw);

    // Neck cylinder so long wigs & hijabs tuck cleanly behind the neck when turning
    const neckGeo = new THREE.CylinderGeometry(3.9, 4.6, 9.6, 18);
    const neck = new THREE.Mesh(neckGeo, mat);
    neck.position.set(0, -10.5, -4.4);
    neck.renderOrder = -100;
    g.add(neck);

    // Anatomical ears so side hair & hijab folds tuck naturally behind the ears when turning 90°!
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 10), mat);
      ear.scale.set(0.58, 1.45, 0.95);
      ear.position.set(side * 7.25, 0.6, -2.5);
      ear.renderOrder = -100;
      g.add(ear);
    }

    return g;
  }

  /**
   * Samples live room brightness, warm/cool color temperature, and left-vs-right
   * directional key-light balance from the user's video frame (throttled ~8Hz)
   * so crowns sparkle and wigs/hijabs match real room lighting instead of looking pasted.
   */
  private updateDynamicLighting(baseCanvas: HTMLCanvasElement, nowMs: number, dt: number): void {
    if (!this.hemiLight || !this.keyLight || !this.rimLight) return;
    if (nowMs - this.lastLightSampleMs >= 120 && baseCanvas.width > 0 && baseCanvas.height > 0) {
      this.lastLightSampleMs = nowMs;
      try {
        if (!this.lightSampleCanvas && typeof document !== 'undefined') {
          this.lightSampleCanvas = document.createElement('canvas');
          this.lightSampleCanvas.width = 16;
          this.lightSampleCanvas.height = 12;
        }
        const sc = this.lightSampleCanvas;
        const sctx = sc?.getContext('2d', { willReadFrequently: true });
        if (sc && sctx) {
          sctx.drawImage(baseCanvas, 0, 0, 16, 12);
          const data = sctx.getImageData(0, 0, 16, 12).data;
          let sumR = 0;
          let sumG = 0;
          let sumB = 0;
          let leftLum = 0;
          let rightLum = 0;
          for (let y = 0; y < 12; y++) {
            for (let x = 0; x < 16; x++) {
              const i = (y * 16 + x) * 4;
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              sumR += r;
              sumG += g;
              sumB += b;
              if (x < 8) leftLum += lum;
              else rightLum += lum;
            }
          }
          const n = 16 * 12;
          const avgR = sumR / n;
          const avgG = sumG / n;
          const avgB = sumB / n;
          const avgLum = (0.299 * avgR + 0.587 * avgG + 0.114 * avgB) / 255;
          this.smoothLum = THREE.MathUtils.damp(
            this.smoothLum,
            clampNum(0.55 + avgLum * 1.1, 0.65, 1.38),
            4,
            dt
          );
          const rawWarm = clampNum((avgR - avgB) / 140, -0.22, 0.22);
          this.smoothWarmth = THREE.MathUtils.damp(this.smoothWarmth, rawWarm, 3.5, dt);
          const rawBias = clampNum((rightLum - leftLum) / Math.max(1, rightLum + leftLum) * 3.0, -1, 1);
          this.smoothLightBiasX = THREE.MathUtils.damp(this.smoothLightBiasX, rawBias, 3.5, dt);
        }
      } catch {
        // Ignore readback restriction safely
      }
    }

    // Apply live smoothed lighting & environment intensity to Three.js PBR scene
    const lum = this.smoothLum;
    const warm = this.smoothWarmth;
    this.hemiLight.intensity = 1.1 * lum;
    this.keyLight.intensity = 1.65 * lum;
    this.keyLight.position.x = this.smoothLightBiasX * 38;
    this.keyLight.color.setRGB(
      clampNum(1.0 + warm * 0.25, 0.86, 1.0),
      clampNum(0.96 + warm * 0.04, 0.88, 1.0),
      clampNum(0.94 - warm * 0.32, 0.78, 1.0)
    );
    this.rimLight.intensity = 0.78 * lum;
    this.rimLight.position.x = -this.smoothLightBiasX * 32;
    this.arScene.environmentIntensity = clampNum(0.75 * lum + 0.18, 0.55, 1.35);
  }

  private getOrCreatePhotoTexture(key: PhotorealisticAssetKey): THREE.CanvasTexture | null {
    const existing = this.textureCache.get(key);
    if (existing) return existing;

    const asset = getPhotorealisticAsset(key);
    if (!asset) {
      this.activeFilterHasPendingTexture = true;
      return null;
    }
    const tex = new THREE.CanvasTexture(asset.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    if (this.renderer) {
      tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    }
    this.textureCache.set(key, tex);
    return tex;
  }

  private clearActiveFilter(): void {
    if (!this.activeFilterGroup) return;
    this.filterMount.remove(this.activeFilterGroup);
    this.activeFilterGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          // Do not dispose shared cached photo textures here
          mat.dispose();
        }
      }
    });
    this.activeFilterGroup = null;
  }

  /**
   * Builds a gently curved 3D PBR sheet (preserving exact studio image aspect ratio!)
   * whose outer edges bend backward in Z around the temples/ears/shoulders so turning left/right
   * naturally wraps behind the invisible Head Occluder — matched to live room lighting!
   */
  private buildCurvedPhotoPlane(
    key: PhotorealisticAssetKey,
    planeW: number,
    planeH: number,
    anchorX: number,
    anchorY: number,
    zFront: number,
    curveDepth: number,
    holePivotU = 0.5,
    depthWrite = false,
    materialKind: 'hair' | 'silk' | 'metal' | 'hat' = 'hair'
  ): THREE.Mesh | null {
    const tex = this.getOrCreatePhotoTexture(key);
    if (!tex) return null;

    const segX = 28;
    const segY = 14;
    const geo = new THREE.PlaneGeometry(planeW, planeH, segX, segY);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const halfW = planeW * 0.5;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const ly = pos.getY(i);
      const u = lx / Math.max(1e-3, planeW) + 0.5;
      const dx = (u - holePivotU) * 2;
      const bend = dx * dx * curveDepth;
      const ny = ly / Math.max(1e-3, planeH);
      const vCurve = ny > 0.35 ? (ny - 0.35) * (ny - 0.35) * 4.5 : 0;
      pos.setZ(i, -bend - vCurve);
      pos.setX(i, clampNum(lx, -halfW, halfW) * (1 - Math.min(0.18, dx * dx * 0.08)));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    const pbr =
      materialKind === 'metal'
        ? { roughness: 0.24, metalness: 0.52, env: 1.45 }
        : materialKind === 'silk'
        ? { roughness: 0.62, metalness: 0.06, env: 0.85 }
        : materialKind === 'hat'
        ? { roughness: 0.78, metalness: 0.04, env: 0.6 }
        : { roughness: 0.56, metalness: 0.08, env: 0.78 };

    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite,
      depthTest: true,
      side: THREE.DoubleSide,
      roughness: pbr.roughness,
      metalness: pbr.metalness,
      envMapIntensity: pbr.env,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(anchorX, anchorY, zFront);
    mesh.renderOrder = 20;
    return mesh;
  }

  /** Creates delicate additive diamond/crystal glints twinkling gently on royal crown & tiara. */
  private addJewelryGlints(group: THREE.Group, count: number, spreadX: number, baseY: number, spanY: number, zFront: number): void {
    const glintGeo = new THREE.OctahedronGeometry(0.45, 0);
    const glintMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(glintGeo, glintMat.clone());
      const frac = count > 1 ? i / (count - 1) - 0.5 : 0;
      const px = frac * spreadX;
      const py = baseY + Math.sin(i * 1.9 + 0.4) * spanY * 0.5 + spanY * 0.35;
      const pz = zFront - frac * frac * 2.2 + 0.35;
      m.position.set(px, py, pz);
      m.renderOrder = 25;
      m.userData = { isGlint: true, phase: i * 1.37 };
      group.add(m);
    }
  }

  private buildHat3DGroup(filter: CameraFunFilter): THREE.Group {
    const g = new THREE.Group();
    g.renderOrder = 10;

    // 1. Studio-photographed textured hats seated strictly ABOVE the eyebrows
    if (filter === 'cap' || filter === 'explorerHat' || filter === 'cowboyHat' || filter === 'wizardHat') {
      const asset = getPhotorealisticAsset(filter as PhotorealisticAssetKey);
      if (!asset) {
        this.activeFilterHasPendingTexture = true;
        return g;
      }
      {
        const contentW = Math.max(0.1, asset.right - asset.left);
        const contentH = Math.max(0.1, asset.bottom - asset.top);
        const imgAspect = (contentW * asset.width) / Math.max(1, contentH * asset.height);
        const targetW = filter === 'wizardHat' ? 25.5 : filter === 'cap' ? 19.5 : 27.5;
        const targetH = targetW / Math.max(0.45, imgAspect);
        const brimY = filter === 'wizardHat' ? 7.2 : filter === 'cap' ? 6.4 : 6.7;
        const centerY = brimY + targetH * (filter === 'cap' ? 0.34 : 0.42);
        const shell = this.buildCurvedPhotoPlane(
          filter as PhotorealisticAssetKey,
          targetW,
          targetH,
          0,
          centerY,
          4.8,
          filter === 'cap' ? 4.2 : 5.2,
          0.5,
          false,
          'hat'
        );
        if (shell) {
          // Sample full image proportionally (offset for tight cropped bounds via UV)
          const uSpan = contentW;
          const vSpan = contentH;
          const geo = shell.geometry as THREE.PlaneGeometry;
          const uv = geo.attributes.uv as THREE.BufferAttribute;
          for (let i = 0; i < uv.count; i++) {
            const u = asset.left + uv.getX(i) * uSpan;
            const v = 1 - asset.bottom + uv.getY(i) * vSpan;
            uv.setXY(i, u, v);
          }
          uv.needsUpdate = true;
          g.add(shell);
        }
      }

      // Subtle low-profile rear crown shell strictly BEHIND forehead plane so 90° turn has depth
      const shellColor = HAT_SHELL_COLORS[filter] ?? 0x1e293b;
      const crownMat = new THREE.MeshPhysicalMaterial({
        color: shellColor,
        roughness: 0.8,
        metalness: 0.05,
        sheen: filter === 'wizardHat' ? 0.8 : 0.3,
        sheenColor: new THREE.Color(filter === 'wizardHat' ? 0x6366f1 : 0x94a3b8),
      });
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(7.9, 24, 14, Math.PI * 0.5, Math.PI, 0, Math.PI * 0.48),
        crownMat
      );
      dome.scale.set(1.0, filter === 'wizardHat' ? 1.1 : 0.84, 1.05);
      dome.position.set(0, 6.8, -3.8);
      dome.renderOrder = 10;
      g.add(dome);
      return g;
    }

    // 2. Royal Turban — clean studio brocade wrap seated strictly above eyebrows (no drooping balls!)
    if (filter === 'turbanRoyal') {
      const asset = getPhotorealisticAsset('turbanRoyal');
      if (!asset) {
        this.activeFilterHasPendingTexture = true;
        return g;
      }
      {
        const contentW = Math.max(0.1, asset.right - asset.left);
        const contentH = Math.max(0.1, asset.bottom - asset.top);
        const imgAspect = (contentW * asset.width) / Math.max(1, contentH * asset.height);
        const targetW = 21.8;
        const targetH = targetW / Math.max(0.5, imgAspect);
        const shell = this.buildCurvedPhotoPlane(
          'turbanRoyal',
          targetW,
          targetH,
          0,
          11.2,
          4.9,
          4.8,
          0.5,
          false,
          'silk'
        );
        if (shell) {
          const geo = shell.geometry as THREE.PlaneGeometry;
          const uv = geo.attributes.uv as THREE.BufferAttribute;
          for (let i = 0; i < uv.count; i++) {
            uv.setXY(i, asset.left + uv.getX(i) * contentW, 1 - asset.bottom + uv.getY(i) * contentH);
          }
          uv.needsUpdate = true;
          g.add(shell);
        }
      }
      return g;
    }

    // 3. Wide Knotted Silk Bandana (ultra-realistic studio textile + woven sheen!)
    if (filter === 'bandana') {
      const asset = getPhotorealisticAsset('bandana');
      if (!asset) {
        this.activeFilterHasPendingTexture = true;
        return g;
      }
      const contentW = Math.max(0.1, asset.right - asset.left);
      const contentH = Math.max(0.1, asset.bottom - asset.top);
      const imgAspect = (contentW * asset.width) / Math.max(1, contentH * asset.height);
      const targetW = 20.6;
      const targetH = targetW / Math.max(0.8, imgAspect);
      const shell = this.buildCurvedPhotoPlane(
        'bandana',
        targetW,
        targetH,
        0,
        7.8,
        5.1,
        5.2,
        0.5,
        false,
        'silk'
      );
      if (shell) {
        const geo = shell.geometry as THREE.PlaneGeometry;
        const uv = geo.attributes.uv as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) {
          uv.setXY(i, asset.left + uv.getX(i) * contentW, 1 - asset.bottom + uv.getY(i) * contentH);
        }
        uv.needsUpdate = true;
        g.add(shell);
      }
      return g;
    }

    // 4. Hijabs & Wigs — ZERO solid purple/pink/green spheres or back blobs!
    // Renders ONLY the transparent-cutout curved real studio photograph mathematically locked
    // to `asset.holeCx / holeCy / holeRx / holeRy` so eyes, nose & mouth stay 100% clear!
    if (
      filter === 'hijabTurkish' ||
      filter === 'hijabEmerald' ||
      filter === 'hijabRose' ||
      filter === 'hijabNavy' ||
      filter === 'wigLongBrown' ||
      filter === 'wigBlondeBob' ||
      filter === 'wigCurlyAfro' ||
      filter === 'wigSilver' ||
      filter === 'wigPinkAnime' ||
      filter === 'wigRainbow'
    ) {
      const asset = getPhotorealisticAsset(filter as PhotorealisticAssetKey);
      if (!asset) {
        this.activeFilterHasPendingTexture = true;
        return g;
      }

      const isHijab = filter.startsWith('hijab');
      const holeWFrac = Math.max(0.18, asset.holeRx * 2);
      const holeHFrac = Math.max(0.22, asset.holeRy * 2);
      const imgAspect = asset.width / Math.max(1, asset.height);

      const desiredHoleW = isHijab ? 16.0 : filter === 'wigCurlyAfro' ? 16.4 : 16.8;
      const desiredHoleH = isHijab ? 18.0 : filter === 'wigCurlyAfro' ? 18.2 : 18.6;
      const widthFromW = desiredHoleW / holeWFrac;
      const widthFromH = (desiredHoleH / holeHFrac) * imgAspect;
      const planeW = clampNum(Math.max(widthFromW, widthFromH) * (isHijab ? 0.94 : 0.95), 26, 58);
      const planeH = planeW / imgAspect;

      const targetHoleY = isHijab ? 0.45 : filter === 'wigPinkAnime' ? 0.75 : 0.85;
      const anchorX = (0.5 - asset.holeCx) * planeW;
      const anchorY = targetHoleY + (asset.holeCy - 0.5) * planeH;

      const wrap = this.buildCurvedPhotoPlane(
        filter as PhotorealisticAssetKey,
        planeW,
        planeH,
        anchorX,
        anchorY,
        4.6,
        isHijab ? 9.5 : 10.5,
        asset.holeCx,
        false,
        isHijab ? 'silk' : 'hair'
      );
      if (wrap) {
        g.add(wrap);
      }
      return g;
    }

    // 3. Sculpted 3D Hats (Top Hat, Graduation Cap, Party Hat, Chef Hat, Beret, Sun Hat, Pirate, Bandana, Afro)
    if (filter === 'topHat') {
      const mat = new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.62, metalness: 0.08, sheen: 0.55 });
      const ribbon = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.4 });
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.6, 12.2, 32), mat);
      cyl.position.set(0, 12.2, -3.0);
      g.add(cyl);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(6.82, 6.72, 1.8, 32), ribbon);
      band.position.set(0, 7.6, -3.0);
      g.add(band);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 10.8, 0.7, 36), mat);
      brim.scale.set(1, 1, 1.12);
      brim.position.set(0, 6.4, -2.8);
      g.add(brim);
      return g;
    }

    if (filter === 'graduationCap') {
      const capMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 });
      const skull = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 8.0, 5.2, 28), capMat);
      skull.position.set(0, 7.2, -3.0);
      g.add(skull);
      const board = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.8, 19.5), capMat);
      board.position.set(0, 10.2, -3.0);
      board.rotation.y = Math.PI / 4;
      g.add(board);
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), goldMat);
      btn.position.set(0, 10.7, -3.0);
      g.add(btn);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 10.5, 12), goldMat);
      cord.position.set(7.8, 5.4, -1.8);
      g.add(cord);
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.0, 14), goldMat);
      tassel.position.set(7.8, -0.2, -1.8);
      g.add(tassel);
      return g;
    }

    if (filter === 'partyHat') {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(6.8, 15.5, 28),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.48, metalness: 0.15 })
      );
      cone.position.set(0, 13.8, -2.8);
      g.add(cone);
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(6.8, 0.75, 10, 28),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, 6.2, -2.8);
      g.add(rim);
      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(1.6, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9 })
      );
      pom.position.set(0, 21.8, -2.8);
      g.add(pom);
      return g;
    }

    if (filter === 'chefHat') {
      const mat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 7.8, 5.4, 30), mat);
      band.position.set(0, 8.2, -3.0);
      g.add(band);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(4.6, 18, 14), mat);
        puff.position.set(Math.cos(a) * 3.8, 12.8, -3.0 + Math.sin(a) * 3.6);
        g.add(puff);
      }
      const top = new THREE.Mesh(new THREE.SphereGeometry(5.6, 18, 14), mat);
      top.position.set(0, 14.0, -3.0);
      g.add(top);
      return g;
    }

    if (filter === 'beret') {
      const mat = new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.88, sheen: 0.7 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(9.6, 28, 18), mat);
      body.scale.set(1.16, 0.42, 1.12);
      body.position.set(1.0, 8.6, -2.8);
      body.rotation.z = -0.18;
      g.add(body);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.1, 10), mat);
      stem.position.set(1.8, 12.7, -2.8);
      g.add(stem);
      return g;
    }

    if (filter === 'sunHat') {
      const straw = new THREE.MeshStandardMaterial({ color: 0xe6c387, roughness: 0.88 });
      const ribbon = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.48 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(16.0, 16.5, 0.75, 40), straw);
      brim.position.set(0, 6.2, -2.6);
      g.add(brim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 6.6, 28), straw);
      crown.position.set(0, 9.6, -3.0);
      g.add(crown);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(8.05, 8.22, 1.5, 28), ribbon);
      band.position.set(0, 7.2, -3.0);
      g.add(band);
      return g;
    }

    if (filter === 'pirate') {
      const mat = new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.72 });
      const trim = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.82, roughness: 0.25 });
      const crown = new THREE.Mesh(new THREE.SphereGeometry(8.4, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), mat);
      crown.position.set(0, 6.4, -3.0);
      g.add(crown);
      const front = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.2, 6.4, 3), mat);
      front.scale.set(1.15, 0.85, 0.65);
      front.position.set(0, 8.2, -2.4);
      g.add(front);
      const badge = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), trim);
      badge.position.set(0, 8.8, 5.2);
      g.add(badge);
      return g;
    }

    // 5. Ultra-Realistic Studio Royal Gold Crown & Platinum Diamond Tiara with live twinkling glints!
    if (filter === 'crown' || filter === 'royalTiara') {
      const asset = getPhotorealisticAsset(filter as PhotorealisticAssetKey);
      if (!asset) {
        this.activeFilterHasPendingTexture = true;
        return g;
      }
      const contentW = Math.max(0.1, asset.right - asset.left);
      const contentH = Math.max(0.1, asset.bottom - asset.top);
      const imgAspect = (contentW * asset.width) / Math.max(1, contentH * asset.height);
      const targetW = filter === 'crown' ? 19.2 : 18.8;
      const targetH = targetW / Math.max(0.7, imgAspect);
      const centerY = filter === 'crown' ? 6.9 + targetH * 0.45 : 6.7 + targetH * 0.36;
      const shell = this.buildCurvedPhotoPlane(
        filter as PhotorealisticAssetKey,
        targetW,
        targetH,
        0,
        centerY,
        4.9,
        4.6,
        0.5,
        false,
        'metal'
      );
      if (shell) {
        const geo = shell.geometry as THREE.PlaneGeometry;
        const uv = geo.attributes.uv as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) {
          uv.setXY(i, asset.left + uv.getX(i) * contentW, 1 - asset.bottom + uv.getY(i) * contentH);
        }
        uv.needsUpdate = true;
        g.add(shell);
        // Add shimmering crystal specular glints reacting smoothly in real time
        this.addJewelryGlints(
          g,
          filter === 'crown' ? 7 : 6,
          targetW * 0.62,
          centerY - targetH * 0.16,
          targetH * 0.48,
          5.0
        );
      }
      return g;
    }

    if (filter === 'flowerCrown') {
      const vine = new THREE.Mesh(
        new THREE.TorusGeometry(8.3, 0.4, 10, 36),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 })
      );
      vine.rotation.x = Math.PI / 2;
      vine.position.set(0, 6.6, -2.8);
      g.add(vine);
      const colors = [0xf43f5e, 0xfbbf24, 0xec4899, 0xa855f7, 0xfb923c];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const fl = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.25, 0),
          new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.5 })
        );
        fl.position.set(Math.sin(a) * 8.4, 6.8 + Math.sin(i * 2) * 0.35, -2.8 + Math.cos(a) * 8.6);
        g.add(fl);
      }
      return g;
    }

    if (filter === 'angelHalo') {
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(7.2, 0.65, 16, 40),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: 0.9,
          metalness: 0.85,
          roughness: 0.2,
        })
      );
      halo.rotation.x = Math.PI / 2 + 0.08;
      halo.position.set(0, 12.8, -2.4);
      g.add(halo);
      return g;
    }

    if (filter === 'devilHorns') {
      const hornMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.15, clearcoat: 0.8 });
      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(1.65, 6.2, 16), hornMat);
        horn.position.set(s * 5.2, 9.8, -1.2);
        horn.rotation.z = s * -0.45;
        horn.rotation.x = 0.25;
        g.add(horn);
      }
      return g;
    }

    if (filter === 'catEars' || filter === 'bunnyEars') {
      const outer = new THREE.MeshPhysicalMaterial({ color: filter === 'catEars' ? 0x1e293b : 0xf8fafc, roughness: 0.8, sheen: 0.5 });
      const inner = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.7 });
      for (const s of [-1, 1]) {
        if (filter === 'catEars') {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.4, 4), outer);
          ear.position.set(s * 5.6, 10.0, -2.0);
          ear.rotation.z = s * -0.3;
          g.add(ear);
          const inEar = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.4, 4), inner);
          inEar.position.set(s * 5.5, 9.7, -1.1);
          inEar.rotation.z = s * -0.3;
          g.add(inEar);
        } else {
          const ear = new THREE.Mesh(new THREE.CapsuleGeometry(1.5, 7.6, 8, 16), outer);
          ear.scale.set(1.0, 1.0, 0.45);
          ear.position.set(s * 3.8, 13.6, -2.2);
          ear.rotation.z = s * -0.14;
          g.add(ear);
          const inEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 5.4, 6, 12), inner);
          inEar.scale.set(1.0, 1.0, 0.35);
          inEar.position.set(s * 3.8, 13.2, -1.4);
          inEar.rotation.z = s * -0.14;
          g.add(inEar);
        }
      }
      return g;
    }

    if (filter === 'coolGlasses' || filter === 'nerdGlasses') {
      const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.4, clearcoat: 0.9 });
      const lensMat =
        filter === 'coolGlasses'
          ? new THREE.MeshPhysicalMaterial({ color: 0x090d16, roughness: 0.08, metalness: 0.65, clearcoat: 1 })
          : new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.28, roughness: 0.05, clearcoat: 1 });
      for (const s of [-1, 1]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.34, 10, 28), frameMat);
        rim.scale.set(1.12, 0.88, 1);
        rim.position.set(s * 3.35, 1.2, 4.9);
        g.add(rim);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(2.55, 24), lensMat);
        lens.scale.set(1.12, 0.88, 1);
        lens.position.set(s * 3.35, 1.2, 4.88);
        g.add(lens);
        // Side temple arms disappearing cleanly behind the Invisible Head Occluder!
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.4, 11.5), frameMat);
        arm.position.set(s * 6.45, 1.35, -0.6);
        g.add(arm);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.38, 0.4), frameMat);
      bridge.position.set(0, 1.45, 5.0);
      g.add(bridge);
      return g;
    }

    if (filter === 'mustache') {
      const mMat = new THREE.MeshStandardMaterial({ color: 0x1f140d, roughness: 0.85 });
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 2.8, 6, 12), mMat);
        side.position.set(s * 1.9, -2.55, 5.2);
        side.rotation.z = s * -1.25;
        g.add(side);
      }
      return g;
    }

    if (filter === 'rainbowHalo') {
      const rColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7];
      rColors.forEach((c, idx) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(9.2 + idx * 0.6, 0.32, 10, 40, Math.PI),
          new THREE.MeshBasicMaterial({ color: c })
        );
        arc.position.set(0, 3.0, -3.4);
        g.add(arc);
      });
      return g;
    }

    if (filter === 'heartEyes') {
      const hMat = new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, emissive: 0x9f1239, emissiveIntensity: 0.4, roughness: 0.2, clearcoat: 1 });
      for (const s of [-1, 1]) {
        const eye = new THREE.Group();
        eye.position.set(s * 3.35, 1.25, 5.1);
        const l = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), hMat);
        l.position.set(-0.7, 0.45, 0);
        const r = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), hMat);
        r.position.set(0.7, 0.45, 0);
        const bot = new THREE.Mesh(new THREE.ConeGeometry(1.65, 2.5, 12), hMat);
        bot.rotation.z = Math.PI;
        bot.position.set(0, -0.75, 0);
        eye.add(l, r, bot);
        g.add(eye);
      }
      return g;
    }

    // 5. Orbiting 3D Ambient Effects (sparkles, butterflies, musicNotes, fireAura, hearts, snowFlakes)
    const count = 12;
    const fxColor =
      filter === 'hearts'
        ? 0xf43f5e
        : filter === 'fireAura'
        ? 0xf97316
        : filter === 'snowFlakes'
        ? 0xe0f2fe
        : filter === 'musicNotes'
        ? 0x38bdf8
        : filter === 'butterflies'
        ? 0xc084fc
        : 0xfde047;
    const fxMat = new THREE.MeshStandardMaterial({
      color: fxColor,
      emissive: fxColor,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.5,
    });
    const fxGeo =
      filter === 'snowFlakes' || filter === 'hearts'
        ? new THREE.OctahedronGeometry(0.95, 1)
        : new THREE.OctahedronGeometry(1.05, 0);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(fxGeo, fxMat);
      m.userData = { idx: i, total: count };
      g.add(m);
    }
    return g;
  }

  private ensureFilterGroup(filter: CameraFunFilter): void {
    const needsRebuild =
      filter !== this.activeFilterId ||
      (this.activeFilterHasPendingTexture && PHOTO_TEXTURE_KEYS.has(filter));

    if (!needsRebuild) return;

    if (filter !== this.activeFilterId) {
      this.activeFilterId = filter;
      this.activeFilterHasPendingTexture = false;
    }

    if (filter === 'none') {
      this.clearActiveFilter();
      return;
    }

    // Check if pending studio asset finally finished decoding
    if (this.activeFilterHasPendingTexture) {
      const asset = getPhotorealisticAsset(filter as PhotorealisticAssetKey);
      if (!asset) return; // Still decoding, try again next frame
      this.activeFilterHasPendingTexture = false;
    }

    this.clearActiveFilter();
    try {
      const built = this.buildHat3DGroup(filter);
      // Force every filter mesh strictly above the invisible Head Occluder (renderOrder: -100)
      built.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.renderOrder = Math.max(10, obj.renderOrder || 10);
        }
      });
      this.activeFilterGroup = built;
      this.filterMount.add(this.activeFilterGroup);
    } catch (err) {
      if (!this.warnedFilterBuild) {
        this.warnedFilterBuild = true;
        console.warn('[CameraAR] Failed to build 3D filter; keeping face clear.', filter, err);
      }
      this.activeFilterGroup = new THREE.Group();
      this.filterMount.add(this.activeFilterGroup);
    }
  }

  private updateOrbitFx(filter: CameraFunFilter, timeSec: number): void {
    if (!this.activeFilterGroup) return;
    if (filter === 'crown' || filter === 'royalTiara') {
      this.activeFilterGroup.children.forEach((child) => {
        if (child.userData?.isGlint) {
          const phase = child.userData.phase || 0;
          const pulse = Math.max(0, Math.sin(timeSec * 3.1 + phase));
          const s = 0.25 + pulse * pulse * 1.15;
          child.scale.setScalar(s);
          child.rotation.z = timeSec * 1.5 + phase;
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
          if (mat) mat.opacity = 0.15 + pulse * pulse * 0.85;
        }
      });
      return;
    }
    if (
      filter !== 'sparkles' &&
      filter !== 'butterflies' &&
      filter !== 'musicNotes' &&
      filter !== 'fireAura' &&
      filter !== 'hearts' &&
      filter !== 'snowFlakes'
    ) {
      return;
    }
    this.activeFilterGroup.children.forEach((child) => {
      const { idx = 0, total = 12 } = child.userData || {};
      const angle = timeSec * 1.15 + (idx / total) * Math.PI * 2;
      const rx = 11.2 + (idx % 3) * 1.8;
      const ry = 4.5 + Math.sin(timeSec * 2 + idx) * 2.2;
      child.position.set(
        Math.cos(angle) * rx,
        filter === 'snowFlakes' ? 12 - ((timeSec * 4 + idx * 2.5) % 24) : ry,
        Math.sin(angle) * 9.5 - 2.5
      );
      child.rotation.y = timeSec * 2.2 + idx;
      child.rotation.z = timeSec * 1.4;
    });
  }

  public renderFrame(
    baseCanvas: HTMLCanvasElement,
    pose: HeadPoseData | null,
    filter: CameraFunFilter,
    mirrored: boolean,
    isTransparentBg: boolean,
    filterOffsetY: number,
    filterScale: number,
    displayWidth: number,
    displayHeight: number,
    occluderEnabled = true
  ): boolean {
    if (!this.isReady() || !this.renderer) return false;
    const renderer = this.renderer;
    this.setOccluderEnabled(occluderEnabled);

    const rw = Math.max(160, Math.min(960, Math.round(displayWidth || baseCanvas.width || 320)));
    const rh = Math.max(120, Math.min(720, Math.round(displayHeight || baseCanvas.height || 240)));

    if (this.canvas.width !== rw || this.canvas.height !== rh) {
      renderer.setSize(rw, rh, false);
      this.arCamera.aspect = rw / rh;
      this.arCamera.updateProjectionMatrix();
      if (this.mirrorRT) {
        this.mirrorRT.setSize(rw, rh);
      }
    }

    // 1. Update live processed video texture (unmirrored!)
    if (baseCanvas.width > 0 && baseCanvas.height > 0) {
      if (!this.videoTexture || this.videoTexture.image !== baseCanvas) {
        this.videoTexture?.dispose();
        const tex = new THREE.CanvasTexture(baseCanvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        this.videoTexture = tex;
        this.bgMaterial.uniforms.uMap.value = tex;
        this.bgMaterial.uniforms.uHasMap.value = 1;
      } else {
        this.videoTexture.needsUpdate = true;
      }
    }
    this.bgMaterial.uniforms.uTransparentBg.value = isTransparentBg ? 1 : 0;

    // 2. Drive headRoot directly from MediaPipe 4x4 facialTransformationMatrixes + screen lock
    this.ensureFilterGroup(filter);

    const now = performance.now();
    const dt = this.lastTimeMs > 0 ? clampNum((now - this.lastTimeMs) / 1000, 0.008, 0.08) : 0.016;
    this.lastTimeMs = now;

    // Live room lighting adaptation from real camera feed (throttled ~8Hz)
    this.updateDynamicLighting(baseCanvas, now, dt);

    const frustumH = 2 * Math.abs(HEAD_Z_DEPTH) * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV_DEG * 0.5));
    const frustumW = frustumH * (rw / rh);

    if (pose && filter !== 'none') {
      // Morph Head Occluder subtly to match real 36-point face-oval proportions!
      if (pose.faceOvalNorm && pose.faceOvalNorm.length >= 16) {
        let minX = 1;
        let maxX = 0;
        let minY = 1;
        let maxY = 0;
        for (const [fx, fy] of pose.faceOvalNorm) {
          if (fx < minX) minX = fx;
          if (fx > maxX) maxX = fx;
          if (fy < minY) minY = fy;
          if (fy > maxY) maxY = fy;
        }
        const aspectRatio = (maxY - minY) / Math.max(0.08, maxX - minX);
        const occlY = clampNum(aspectRatio / 1.24, 0.84, 1.18);
        this.occluderGroup.scale.set(1.0, occlY, 1.0);
      }
      const safeCx = clampNum(Number.isFinite(pose.cx) ? pose.cx : 0.5, 0.08, 0.92);
      const safeCy = clampNum(Number.isFinite(pose.cy) ? pose.cy : 0.44, 0.08, 0.88);
      const safeFaceW = clampNum(Number.isFinite(pose.faceW) ? pose.faceW : 0.34, 0.12, 0.85);
      const safeScale = clampNum(Number.isFinite(filterScale) ? filterScale / 100 : 1, 0.7, 1.45);
      const safeOffsetY = clampNum(Number.isFinite(filterOffsetY) ? filterOffsetY : 0, -40, 40) * 0.14;

      const worldX = (safeCx - 0.5) * frustumW;
      const worldY = (0.5 - safeCy) * frustumH;
      const worldFaceW = safeFaceW * frustumW;
      const targetScale = clampNum((worldFaceW / HEAD_UNIT_WIDTH) * safeScale, 0.35, 3.2);

      _targetPos.set(worldX, worldY, HEAD_Z_DEPTH);

      if (pose.matrix && pose.matrix.length === 16) {
        // Exact 3D rotation quaternion straight from MediaPipe's 4x4 facialTransformationMatrixes!
        _mat4.fromArray(pose.matrix);
        _mat4.decompose(_rawPos, _rawQuat, _rawScale);
        if (
          Number.isFinite(_rawQuat.x) &&
          Number.isFinite(_rawQuat.y) &&
          Number.isFinite(_rawQuat.z) &&
          Number.isFinite(_rawQuat.w)
        ) {
          _targetQuat.copy(_rawQuat).normalize();
        } else {
          _euler.set(-pose.pitch * 0.65, pose.yaw * 0.85, -pose.tiltRad);
          _targetQuat.setFromEuler(_euler);
        }
      } else {
        _euler.set(
          clampNum(-pose.pitch * 0.65, -0.75, 0.75),
          clampNum(pose.yaw * 0.85, -0.95, 0.95),
          clampNum(-pose.tiltRad, -0.95, 0.95)
        );
        _targetQuat.setFromEuler(_euler);
      }

      if (!this.initializedPose) {
        this.smoothPos.copy(_targetPos);
        this.smoothQuat.copy(_targetQuat);
        this.smoothScale = targetScale;
        this.initializedPose = true;
      } else {
        const lambda = pose.hasLiveFace ? 16 : 8;
        this.smoothPos.x = THREE.MathUtils.damp(this.smoothPos.x, _targetPos.x, lambda, dt);
        this.smoothPos.y = THREE.MathUtils.damp(this.smoothPos.y, _targetPos.y, lambda, dt);
        this.smoothPos.z = THREE.MathUtils.damp(this.smoothPos.z, _targetPos.z, lambda, dt);
        this.smoothQuat.slerp(_targetQuat, 1 - Math.exp(-lambda * dt));
        this.smoothScale = THREE.MathUtils.damp(this.smoothScale, targetScale, 12, dt);
      }

      // Final hard finite guard so headRoot can NEVER jump to NaN / Infinity
      if (
        !Number.isFinite(this.smoothPos.x) ||
        !Number.isFinite(this.smoothPos.y) ||
        !Number.isFinite(this.smoothScale)
      ) {
        this.recenter();
      }

      this.headRoot.position.copy(this.smoothPos);
      this.headRoot.quaternion.copy(this.smoothQuat);
      this.headRoot.scale.setScalar(this.smoothScale);
      // Offset filter cleanly along head's own local Y axis!
      _tmpVec.set(0, -safeOffsetY, 0);
      this.filterMount.position.copy(_tmpVec);
      this.headRoot.visible = true;
      this.updateOrbitFx(filter, now / 1000);
    } else {
      this.headRoot.visible = false;
    }

    try {
      // 3. Render video + depth-cleared Invisible Head Occluder + 3D AR filter!
      if (mirrored && this.mirrorRT) {
        renderer.setRenderTarget(this.mirrorRT);
        renderer.clear(true, true, false);
        renderer.render(this.bgScene, this.bgCamera);
        if (this.headRoot.visible) {
          renderer.clearDepth();
          renderer.render(this.arScene, this.arCamera);
        }

        // Single unified mirror blit directly onto the visible canvas (zero winding/sign bugs!)
        renderer.setRenderTarget(null);
        renderer.clear(true, true, false);
        this.mirrorMaterial.uniforms.uMap.value = this.mirrorRT.texture;
        this.mirrorMaterial.uniforms.uMirror.value = 1;
        renderer.render(this.mirrorScene, this.mirrorCamera);
      } else {
        renderer.setRenderTarget(null);
        renderer.clear(true, true, false);
        renderer.render(this.bgScene, this.bgCamera);
        if (this.headRoot.visible) {
          renderer.clearDepth();
          renderer.render(this.arScene, this.arCamera);
        }
      }
      return true;
    } catch (err) {
      this.ready = false;
      if (!this.warnedInit) {
        this.warnedInit = true;
        console.warn('[CameraAR] WebGL frame render error; falling back to 2D Canvas.', err);
      }
      return false;
    }
  }

  public dispose(): void {
    this.clearActiveFilter();
    this.textureCache.forEach((t) => t.dispose());
    this.textureCache.clear();
    this.videoTexture?.dispose();
    this.videoTexture = null;
    this.pmremEnvTex?.dispose();
    this.pmremEnvTex = null;
    this.mirrorRT?.dispose();
    this.mirrorRT = null;
    this.bgQuad.geometry.dispose();
    this.bgMaterial.dispose();
    this.mirrorMaterial.dispose();
    this.occluderGroup.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
        else m.material?.dispose();
      }
    });
    this.canvas.removeEventListener('webglcontextlost', this.boundContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.boundContextRestored);
    this.renderer?.dispose();
    this.renderer = null;
    this.ready = false;
  }
}
