import * as THREE from 'three';
import { getSmartWebGLDpr } from './canvasPerf';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CelebrationEffectId,
  CelebrationEffectOption,
  getCelebrationEffectMeta,
  ThreeEffectQuality,
} from '../data/celebrationEffects';
import { detectSoftwareWebGL } from './threeSetup';

const TEX_CACHE_NAME = 'rhs-effects3d-tex-v1';
const CACHED_IDS_KEY = 'rhs_effects3d_cached_ids_v1';

// Module-scoped scratch objects to guarantee ZERO GC allocations inside the render loop
const _dummy = new THREE.Object3D();
const _vec3 = new THREE.Vector3();
const _color = new THREE.Color();

interface QualitySpec {
  dprCap: number;
  countMult: number;
  segs: number;
}

function getQualitySpec(quality: ThreeEffectQuality, isSoftwareGl: boolean): QualitySpec {
  if (isSoftwareGl) {
    return {
      dprCap: 1,
      countMult: quality === 'high' ? 0.52 : quality === 'balanced' ? 0.4 : 0.28,
      segs: 10,
    };
  }
  if (quality === 'high') {
    return { dprCap: getSmartWebGLDpr(false), countMult: 1.0, segs: 20 };
  }
  if (quality === 'low') {
    return { dprCap: 1, countMult: 0.38, segs: 10 };
  }
  return { dprCap: Math.min(getSmartWebGLDpr(false), 1.35), countMult: 0.68, segs: 14 };
}

type TexKind = 'star' | 'heart' | 'sparkle' | 'petal' | 'leaf' | 'note' | 'glint' | 'snow' | 'drop';

interface ParticleState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scale: number;
  phase: number;
  delay: number;
  colorIdx: number;
  radius: number;
  angle: number;
}

interface ActiveRun {
  id: CelebrationEffectId;
  meta: CelebrationEffectOption;
  group: THREE.Group;
  durationSec: number;
  elapsed: number;
  onUpdate: (tNorm: number, elapsed: number, dt: number) => void;
  onDone?: () => void;
  ownedGeometries: Set<THREE.BufferGeometry>;
  ownedMaterials: Set<THREE.Material>;
  ownedTextures: Set<THREE.Texture>;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function createStarShape(outerR = 0.5, innerR = 0.22, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createScallopedSealShape(outerR = 1.35, innerR = 1.16, lobes = 16): THREE.Shape {
  const s = new THREE.Shape();
  const steps = lobes * 2;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function createGearShape(outerR: number, rootR: number, holeR: number, teeth: number): THREE.Shape {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.74;
    if (i === 0) shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    else shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function createHeartShape(scale = 0.45): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.4 * scale);
  s.bezierCurveTo(0.9 * scale, 0.2 * scale, 0.85 * scale, 1.05 * scale, 0, 0.52 * scale);
  s.bezierCurveTo(-0.85 * scale, 1.05 * scale, -0.9 * scale, 0.2 * scale, 0, -0.4 * scale);
  return s;
}

function createMapleLeafShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.lineTo(0.08, -0.18);
  s.lineTo(0.42, -0.24);
  s.lineTo(0.32, 0.02);
  s.lineTo(0.55, 0.18);
  s.lineTo(0.24, 0.22);
  s.lineTo(0.32, 0.46);
  s.lineTo(0.1, 0.34);
  s.lineTo(0, 0.65);
  s.lineTo(-0.1, 0.34);
  s.lineTo(-0.32, 0.46);
  s.lineTo(-0.24, 0.22);
  s.lineTo(-0.55, 0.18);
  s.lineTo(-0.32, 0.02);
  s.lineTo(-0.42, -0.24);
  s.lineTo(-0.08, -0.18);
  s.closePath();
  return s;
}

function recordCachedEffectId(id: CelebrationEffectId): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(CACHED_IDS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(id)) {
      list.push(id);
      window.localStorage.setItem(CACHED_IDS_KEY, JSON.stringify(list.slice(-60)));
    }
  } catch {
    // ignore storage quota failures
  }
}

export class SharedEffects3DEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRenderTarget: THREE.WebGLRenderTarget;
  private isSoftwareGl: boolean;
  private maxAnisotropy: number;
  private texCache = new Map<TexKind, THREE.CanvasTexture>();
  private resizeObserver: ResizeObserver;
  private activeRun: ActiveRun | null = null;
  private rafId = 0;
  private timerId = 0;
  private lastTimeMs = 0;
  private disposed = false;
  private currentQuality: ThreeEffectQuality = 'balanced';
  private width = 640;
  private height = 360;

  constructor(container: HTMLElement) {
    this.container = container;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.width = Math.max(240, container.clientWidth || window.innerWidth || 640);
    this.height = Math.max(200, container.clientHeight || window.innerHeight || 360);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.setClearColor(0x000000, 0);
    const spec = getQualitySpec('balanced', this.isSoftwareGl);
    this.renderer.setPixelRatio(spec.dprCap);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'none';
    this.renderer.domElement.style.pointerEvents = 'none';

    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, this.width / this.height, 0.1, 80);
    this.camera.position.set(0, 0.55, 12.2);
    this.camera.lookAt(0, 0, 0);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.95);
    hemi.position.set(0, 14, 0);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7e6, 2.05);
    key.position.set(7, 10, 11);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x93c5fd, 1.05);
    rim.position.set(-8, 5, -7);
    this.scene.add(rim);

    this.maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy() || 1);

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, Math.round(entry.contentRect.width));
        const h = Math.max(200, Math.round(entry.contentRect.height));
        if (w !== this.width || h !== this.height) {
          this.width = w;
          this.height = h;
          this.camera.aspect = w / h;
          this.camera.updateProjectionMatrix();
          this.renderer.setSize(w, h, false);
        }
      }
    });
    this.resizeObserver.observe(container);
  }

  /** On-demand procedural texture factory with offline Cache API backing. */
  private getTexture(kind: TexKind): THREE.CanvasTexture {
    const existing = this.texCache.get(kind);
    if (existing) return existing;

    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;

      if (kind === 'glint' || kind === 'sparkle') {
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, cx);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.28, 'rgba(255,250,210,0.85)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        if (kind === 'sparkle') {
          ctx.fillStyle = 'rgba(255,255,255,0.96)';
          ctx.beginPath();
          ctx.moveTo(cx, 6);
          ctx.quadraticCurveTo(cx + 8, cy - 8, size - 6, cy);
          ctx.quadraticCurveTo(cx + 8, cy + 8, cx, size - 6);
          ctx.quadraticCurveTo(cx - 8, cy + 8, 6, cy);
          ctx.quadraticCurveTo(cx - 8, cy - 8, cx, 6);
          ctx.fill();
        }
      } else if (kind === 'star') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 54 : 23;
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      } else if (kind === 'heart') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(cx, 108);
        ctx.bezierCurveTo(10, 68, 12, 16, cx, 42);
        ctx.bezierCurveTo(116, 16, 118, 68, cx, 108);
        ctx.fill();
      } else if (kind === 'snow') {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
          ctx.stroke();
          const mx = cx + Math.cos(a) * 30;
          const my = cy + Math.sin(a) * 30;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx + Math.cos(a + 0.65) * 14, my + Math.sin(a + 0.65) * 14);
          ctx.moveTo(mx, my);
          ctx.lineTo(mx + Math.cos(a - 0.65) * 14, my + Math.sin(a - 0.65) * 14);
          ctx.stroke();
        }
      } else if (kind === 'petal') {
        const g = ctx.createLinearGradient(0, 12, 0, 116);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(1, '#F9A8D4');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx, 112);
        ctx.bezierCurveTo(18, 86, 20, 18, cx, 16);
        ctx.bezierCurveTo(108, 18, 110, 86, cx, 112);
        ctx.fill();
      } else if (kind === 'leaf') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(cx, 108);
        ctx.quadraticCurveTo(14, 64, cx, 12);
        ctx.quadraticCurveTo(114, 64, cx, 108);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, 106);
        ctx.lineTo(cx, 24);
        ctx.stroke();
      } else if (kind === 'drop') {
        const g = ctx.createLinearGradient(cx, 16, cx, 112);
        g.addColorStop(0, '#E0F2FE');
        g.addColorStop(1, '#0EA5E9');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx, 14);
        ctx.bezierCurveTo(96, 62, 92, 110, cx, 112);
        ctx.bezierCurveTo(36, 110, 32, 62, cx, 14);
        ctx.fill();
      } else if (kind === 'note') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(44, 92, 18, 13, -0.3, 0, Math.PI * 2);
        ctx.ellipse(90, 82, 18, 13, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(56, 26, 9, 64);
        ctx.fillRect(102, 18, 9, 62);
        ctx.beginPath();
        ctx.moveTo(56, 26);
        ctx.lineTo(111, 14);
        ctx.lineTo(111, 30);
        ctx.lineTo(56, 42);
        ctx.closePath();
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    this.texCache.set(kind, tex);

    if (typeof caches !== 'undefined' && typeof canvas.toBlob === 'function') {
      try {
        canvas.toBlob((blob) => {
          if (!blob) return;
          caches
            .open(TEX_CACHE_NAME)
            .then((c) => c.put(`/__effects3d_tex/${kind}.png`, new Response(blob, { headers: { 'Content-Type': 'image/png' } })))
            .catch(() => {});
        }, 'image/png');
      } catch {
        // ignore cache errors
      }
    }

    return tex;
  }

  public stop(): void {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.timerId) {
      window.clearTimeout(this.timerId);
      this.timerId = 0;
    }
    if (this.activeRun) {
      this.scene.remove(this.activeRun.group);
      this.activeRun.ownedGeometries.forEach((g) => g.dispose());
      this.activeRun.ownedMaterials.forEach((m) => m.dispose());
      this.activeRun.ownedTextures.forEach((t) => t.dispose());
      this.activeRun.ownedGeometries.clear();
      this.activeRun.ownedMaterials.clear();
      this.activeRun.ownedTextures.clear();
      this.activeRun = null;
    }
    this.renderer.clear();
    this.renderer.domElement.style.display = 'none';
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stop();
    this.resizeObserver.disconnect();
    this.texCache.forEach((t) => t.dispose());
    this.texCache.clear();
    this.envRenderTarget.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  public play(id: CelebrationEffectId, quality: ThreeEffectQuality = 'balanced', onDone?: () => void): void {
    if (this.disposed) return;

    this.stop();
    this.currentQuality = quality;
    const spec = getQualitySpec(quality, this.isSoftwareGl);
    this.renderer.setPixelRatio(spec.dprCap);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.domElement.style.display = 'block';

    const meta = getCelebrationEffectMeta(id);
    const group = new THREE.Group();
    const ownedGeometries = new Set<THREE.BufferGeometry>();
    const ownedMaterials = new Set<THREE.Material>();
    const ownedTextures = new Set<THREE.Texture>();

    const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
      ownedGeometries.add(g);
      return g;
    };
    const trackM = <T extends THREE.Material>(m: T): T => {
      ownedMaterials.add(m);
      return m;
    };
    const trackT = <T extends THREE.Texture>(t: T): T => {
      ownedTextures.add(t);
      return t;
    };

    const mkStd = (color: string | number, roughness = 0.35, metalness = 0.25, emissive?: string | number, emissiveIntensity = 0) =>
      trackM(
        new THREE.MeshStandardMaterial({
          color,
          roughness,
          metalness,
          envMapIntensity: metalness > 0.6 ? 1.65 : 1.12,
          emissive: emissive !== undefined ? new THREE.Color(emissive) : new THREE.Color(0x000000),
          emissiveIntensity,
        })
      );

    const mkPhys = (
      color: string | number,
      roughness = 0.16,
      metalness = 0.12,
      clearcoat = 0.85,
      opacity = 1,
      iridescence = 0
    ) =>
      trackM(
        new THREE.MeshPhysicalMaterial({
          color,
          roughness,
          metalness,
          clearcoat,
          clearcoatRoughness: 0.08,
          envMapIntensity: metalness > 0.5 ? 1.65 : 1.25,
          iridescence,
          iridescenceIOR: 1.35,
          transparent: opacity < 1,
          opacity,
        })
      );

    const mkSpriteMat = (texKind: TexKind, color: string | number, opacity = 1, additive = false) =>
      trackM(
        new THREE.MeshBasicMaterial({
          map: this.getTexture(texKind),
          color,
          transparent: true,
          opacity,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        })
      );

    const makeGlyphTex = (
      text: string,
      fgHex: string,
      opts?: { glowHex?: string; size?: number; fontSize?: number; strokeHex?: string; bgCircle?: string }
    ): THREE.CanvasTexture => {
      const sz = opts?.size ?? 256;
      const canvas = document.createElement('canvas');
      canvas.width = sz;
      canvas.height = sz;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, sz, sz);
        const cx = sz / 2;
        const cy = sz / 2;
        if (opts?.bgCircle) {
          ctx.fillStyle = opts.bgCircle;
          ctx.beginPath();
          ctx.arc(cx, cy, sz * 0.44, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${opts?.fontSize ?? Math.round(sz * 0.56)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
        if (opts?.glowHex) {
          ctx.shadowColor = opts.glowHex;
          ctx.shadowBlur = Math.round(sz * 0.14);
        }
        if (opts?.strokeHex) {
          ctx.strokeStyle = opts.strokeHex;
          ctx.lineWidth = Math.max(4, Math.round(sz * 0.045));
          ctx.lineJoin = 'round';
          ctx.strokeText(text, cx, cy + sz * 0.02);
        }
        ctx.fillStyle = fgHex;
        ctx.fillText(text, cx, cy + sz * 0.02);
      }
      const tex = trackT(new THREE.CanvasTexture(canvas));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.maxAnisotropy;
      return tex;
    };

    const makeFaceTex = (variant: 'laugh' | 'grin' | 'wink'): THREE.CanvasTexture => {
      const sz = 256;
      const canvas = document.createElement('canvas');
      canvas.width = sz;
      canvas.height = sz;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(0, 0, sz, sz);
        // Rosy cheeks
        ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
        ctx.beginPath();
        ctx.arc(72, 148, 22, 0, Math.PI * 2);
        ctx.arc(184, 148, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#713F12';
        ctx.fillStyle = '#713F12';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        // Eyes
        if (variant === 'laugh') {
          ctx.beginPath();
          ctx.arc(92, 108, 16, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(164, 108, 16, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        } else if (variant === 'wink') {
          ctx.beginPath();
          ctx.arc(92, 104, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(164, 110, 16, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(92, 104, 13, 0, Math.PI * 2);
          ctx.arc(164, 104, 13, 0, Math.PI * 2);
          ctx.fill();
        }
        // Big smiling mouth
        ctx.fillStyle = '#78350F';
        ctx.beginPath();
        ctx.moveTo(74, 142);
        ctx.quadraticCurveTo(128, 222, 182, 142);
        ctx.closePath();
        ctx.fill();
        // Teeth band
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(84, 144);
        ctx.quadraticCurveTo(128, 164, 172, 144);
        ctx.lineTo(174, 156);
        ctx.quadraticCurveTo(128, 176, 82, 156);
        ctx.closePath();
        ctx.fill();
        // Tongue
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.ellipse(128, 180, 26, 14, 0, 0, Math.PI);
        ctx.fill();
      }
      const tex = trackT(new THREE.CanvasTexture(canvas));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.maxAnisotropy;
      return tex;
    };

    const makeEarthTex = (): THREE.CanvasTexture => {
      const w = 256;
      const h = 128;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#0EA5E9');
        g.addColorStop(0.5, '#0284C7');
        g.addColorStop(1, '#0369A1');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#22C55E';
        const blobs = [
          [42, 48, 26, 18], [68, 72, 18, 22], [126, 44, 34, 20],
          [144, 68, 22, 18], [198, 56, 28, 22], [216, 84, 18, 12],
        ];
        blobs.forEach(([x, y, rx, ry]) => {
          ctx.beginPath();
          ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(0, 0, w, 10);
        ctx.fillRect(0, h - 10, w, 10);
      }
      const tex = trackT(new THREE.CanvasTexture(canvas));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.maxAnisotropy;
      return tex;
    };

    const makeLollipopTex = (): THREE.CanvasTexture => {
      const sz = 256;
      const canvas = document.createElement('canvas');
      canvas.width = sz;
      canvas.height = sz;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const cx = sz / 2;
        const cy = sz / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, sz, sz);
        const cols = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8', '#A855F7', '#EC4899'];
        for (let i = 0; i < cols.length; i++) {
          ctx.strokeStyle = cols[i];
          ctx.lineWidth = 24;
          ctx.beginPath();
          for (let a = 0; a < Math.PI * 5; a += 0.1) {
            const r = a * 8.2;
            const ang = a + (i / cols.length) * Math.PI * 2;
            const x = cx + Math.cos(ang) * r;
            const y = cy + Math.sin(ang) * r;
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      const tex = trackT(new THREE.CanvasTexture(canvas));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.maxAnisotropy;
      return tex;
    };

    const buildCrownMini = (scale = 1): THREE.Group => {
      const cg = new THREE.Group();
      const gold = mkStd('#F59E0B', 0.16, 0.96, '#D97706', 0.16);
      const velvet = mkStd('#BE123C', 0.72, 0.05);
      const band = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.18, 1.05, 0.56, segs + 6, 1, true)), gold);
      (band.material as THREE.Material).side = THREE.DoubleSide;
      const rim = new THREE.Mesh(trackG(new THREE.TorusGeometry(1.07, 0.09, 10, segs + 6)), gold);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.28;
      const dome = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.98, segs, segs, 0, Math.PI * 2, 0, Math.PI * 0.52)), velvet);
      dome.position.y = -0.06;
      cg.add(band, rim, dome);
      const gemColors = ['#EF4444', '#38BDF8', '#10B981', '#FDE047', '#A855F7'];
      const spikeGeo = trackG(new THREE.ConeGeometry(0.21, 0.82, 8));
      const tipGeo = trackG(new THREE.SphereGeometry(0.11, 8, 8));
      const gemGeo = trackG(new THREE.OctahedronGeometry(0.15));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const sp = new THREE.Mesh(spikeGeo, gold);
        sp.position.set(Math.cos(a) * 1.08, 0.54, Math.sin(a) * 1.08);
        sp.rotation.z = -Math.cos(a) * 0.2;
        sp.rotation.x = Math.sin(a) * 0.2;
        const tip = new THREE.Mesh(tipGeo, gold);
        tip.position.set(Math.cos(a) * 1.18, 0.96, Math.sin(a) * 1.18);
        const gem = new THREE.Mesh(gemGeo, mkPhys(gemColors[i % gemColors.length], 0.08, 0.1, 1));
        gem.position.set(Math.cos(a) * 1.14, 0, Math.sin(a) * 1.14);
        cg.add(sp, tip, gem);
      }
      cg.scale.setScalar(scale);
      return cg;
    };

    const [c0, c1, c2] = meta.palette;
    const colors = [new THREE.Color(c0), new THREE.Color(c1), new THREE.Color(c2)];
    const segs = spec.segs;
    const cnt = (base: number) => Math.max(8, Math.round(base * spec.countMult));

    const addSparkleRingBurst = (baseCount: number, radiusMax = 4.6, texKind: TexKind = 'star', paletteOverride?: string[]) => {
      const n = cnt(baseCount);
      const geo = trackG(new THREE.PlaneGeometry(0.42, 0.42));
      const mat = mkSpriteMat(texKind, '#FFFFFF', 0.95, true);
      const mesh = new THREE.InstancedMesh(geo, mat, n);
      mesh.frustumCulled = false;
      const pColors = paletteOverride ? paletteOverride.map((c) => new THREE.Color(c)) : colors;
      const states: ParticleState[] = [];
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const spd = radiusMax * (0.45 + Math.random() * 0.7);
        states.push({
          x: 0, y: 0, z: (Math.random() - 0.5) * 1.4,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd + 0.65, vz: (Math.random() - 0.5) * 2.1,
          rx: 0, ry: 0, rz: Math.random() * Math.PI * 2, vrx: 0, vry: 0, vrz: (Math.random() - 0.5) * 5,
          scale: 0.55 + Math.random() * 0.85, phase: Math.random() * Math.PI * 2,
          delay: Math.random() * 0.14, colorIdx: i % pColors.length, radius: ang, angle: spd,
        });
        mesh.setColorAt(i, pColors[i % pColors.length]);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      group.add(mesh);

      return (tNorm: number, elapsed: number) => {
        for (let i = 0; i < n; i++) {
          const s = states[i];
          const lt = clamp01((tNorm - s.delay) / (1 - s.delay));
          const ease = easeOutCubic(lt);
          _dummy.position.set(s.vx * ease, s.vy * ease - lt * lt * 1.5, s.z + s.vz * ease * 0.5);
          _dummy.rotation.set(0, 0, s.rz + elapsed * s.vrz);
          const fade = lt < 0.2 ? lt / 0.2 : Math.max(0, 1 - (lt - 0.2) / 0.8);
          const pulse = 0.75 + 0.25 * Math.sin(elapsed * 9 + s.phase);
          _dummy.scale.setScalar(s.scale * fade * pulse);
          _dummy.updateMatrix();
          mesh.setMatrixAt(i, _dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
    };

    const addInstancedConfetti = (baseCount: number, paletteOverride?: string[]) => {
      const n = cnt(baseCount);
      const geo = trackG(new THREE.BoxGeometry(0.24, 0.14, 0.02));
      const mat = trackM(new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.28, metalness: 0.52 }));
      const mesh = new THREE.InstancedMesh(geo, mat, n);
      mesh.frustumCulled = false;
      const pCols = (paletteOverride || ['#EC4899', '#FACC15', '#38BDF8', '#10B981', '#F97316', '#A855F7']).map(
        (c) => new THREE.Color(c)
      );
      const states: ParticleState[] = [];
      for (let i = 0; i < n; i++) {
        states.push({
          x: (Math.random() - 0.5) * 2.4, y: -1.6 + Math.random() * 1.2, z: (Math.random() - 0.5) * 3.0,
          vx: (Math.random() - 0.5) * 8.5, vy: 5.5 + Math.random() * 5.8, vz: (Math.random() - 0.5) * 4.0,
          rx: Math.random() * Math.PI, ry: Math.random() * Math.PI, rz: Math.random() * Math.PI,
          vrx: (Math.random() - 0.5) * 10, vry: (Math.random() - 0.5) * 11, vrz: (Math.random() - 0.5) * 9,
          scale: 0.65 + Math.random() * 0.9, phase: Math.random() * Math.PI * 2, delay: Math.random() * 0.15,
          colorIdx: i % pCols.length, radius: 0, angle: 0,
        });
        mesh.setColorAt(i, pCols[i % pCols.length]);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      group.add(mesh);

      return (tNorm: number, elapsed: number) => {
        for (let i = 0; i < n; i++) {
          const s = states[i];
          const t = Math.max(0, elapsed - s.delay);
          const drag = 1 - Math.exp(-t * 1.45);
          _dummy.position.set(
            s.x + s.vx * drag * 0.92 + Math.sin(t * 3.4 + s.phase) * 0.35,
            s.y + s.vy * drag * 0.85 - 2.45 * t * t * 0.45,
            s.z + s.vz * drag * 0.6
          );
          _dummy.rotation.set(s.rx + t * s.vrx, s.ry + t * s.vry, s.rz + t * s.vrz);
          const fade = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          _dummy.scale.setScalar(s.scale * fade);
          _dummy.updateMatrix();
          mesh.setMatrixAt(i, _dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
    };

    const addExpandingRings = (ringColor: string, count = 3) => {
      const rings: THREE.Mesh[] = [];
      for (let i = 0; i < count; i++) {
        const g = trackG(new THREE.TorusGeometry(0.95, 0.055, 8, segs * 2));
        const m = trackM(
          new THREE.MeshBasicMaterial({
            color: ringColor, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false,
          })
        );
        const r = new THREE.Mesh(g, m);
        group.add(r);
        rings.push(r);
      }
      return (tNorm: number) => {
        rings.forEach((r, idx) => {
          const lt = clamp01((tNorm - idx * 0.14) / 0.68);
          r.scale.setScalar(0.2 + lt * 4.4);
          (r.material as THREE.MeshBasicMaterial).opacity = lt > 0 && lt < 1 ? (1 - lt) * 0.82 : 0;
        });
      };
    };

    // Exhaustive switch covering ALL 50 exact Effect3DFamily cases matching the reference encyclopedia
    let onUpdate: (tNorm: number, elapsed: number, dt: number) => void = () => {};

    switch (meta.family) {
      // #1 بالونات ملونة
      case 'balloon': {
        const n = Math.min(26, Math.max(10, cnt(22)));
        const bodyGeo = trackG(new THREE.SphereGeometry(0.56, Math.max(16, segs), Math.max(14, segs)));
        bodyGeo.scale(0.88, 1.14, 0.88);
        const knotGeo = trackG(new THREE.ConeGeometry(0.11, 0.16, 10));
        knotGeo.rotateX(Math.PI);
        const stringCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.68, 0),
          new THREE.Vector3(0.08, -1.05, 0.04),
          new THREE.Vector3(-0.07, -1.45, -0.04),
          new THREE.Vector3(0.04, -1.85, 0.02),
        ]);
        const stringGeo = trackG(new THREE.TubeGeometry(stringCurve, 12, 0.014, 6, false));
        const stringMat = mkStd('#F8FAFC', 0.55, 0.1);
        const pCols = ['#EF4444', '#38BDF8', '#FACC15', '#22C55E', '#A855F7', '#F97316'];
        const bMats = pCols.map((hex) => mkPhys(hex, 0.1, 0.05, 1.0, 0.88, 0.55));
        const balloons: Array<{ g: THREE.Group; s: ParticleState }> = [];
        for (let i = 0; i < n; i++) {
          const g = new THREE.Group();
          const m = bMats[i % bMats.length];
          const bulb = new THREE.Mesh(bodyGeo, m);
          const knot = new THREE.Mesh(knotGeo, m);
          knot.position.y = -0.66;
          const str = new THREE.Mesh(stringGeo, stringMat);
          g.add(bulb, knot, str);
          group.add(g);
          balloons.push({
            g,
            s: {
              x: (Math.random() - 0.5) * 11.5, y: -5.2 - Math.random() * 3.5, z: (Math.random() - 0.5) * 4,
              vx: 0, vy: 2.9 + Math.random() * 1.9, vz: 0, rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0, vrz: 0,
              scale: 0.72 + Math.random() * 0.5, phase: Math.random() * Math.PI * 2, delay: Math.random() * 0.25,
              colorIdx: i % pCols.length, radius: 0, angle: 0,
            },
          });
        }
        onUpdate = (tNorm, elapsed) => {
          const fade = tNorm > 0.85 ? Math.max(0, 1 - (tNorm - 0.85) / 0.15) : 1;
          balloons.forEach(({ g, s }) => {
            const t = Math.max(0, elapsed - s.delay);
            g.position.set(s.x + Math.sin(t * 2.1 + s.phase) * 0.55, s.y + s.vy * t, s.z);
            g.rotation.set(0, Math.sin(t * 1.4 + s.phase) * 0.45, Math.sin(t * 1.8 + s.phase) * 0.12);
            g.scale.setScalar(s.scale * fade);
          });
        };
        break;
      }

      // #2 فراشات ملونة & #36 عصافير تحلّق
      case 'butterfly':
      case 'birds': {
        const isBird = meta.family === 'birds';
        const n = cnt(isBird ? 18 : 22);
        const makeWingShape = (right: boolean): THREE.Shape => {
          const sx = right ? 1 : -1;
          const s = new THREE.Shape();
          if (isBird) {
            s.moveTo(0, 0.08);
            s.bezierCurveTo(sx * 0.25, 0.26, sx * 0.65, 0.24, sx * 0.85, -0.04);
            s.bezierCurveTo(sx * 0.52, -0.02, sx * 0.28, -0.14, 0, -0.1);
            s.closePath();
          } else {
            s.moveTo(0, 0.06);
            s.bezierCurveTo(sx * 0.18, 0.52, sx * 0.72, 0.56, sx * 0.68, 0.16);
            s.bezierCurveTo(sx * 0.66, 0.02, sx * 0.42, -0.02, sx * 0.34, -0.04);
            s.bezierCurveTo(sx * 0.54, -0.12, sx * 0.52, -0.44, sx * 0.22, -0.42);
            s.bezierCurveTo(sx * 0.08, -0.4, sx * 0.02, -0.22, 0, -0.1);
            s.closePath();
          }
          return s;
        };
        const wingGeoL = trackG(new THREE.ShapeGeometry(makeWingShape(false), 12));
        const wingGeoR = trackG(new THREE.ShapeGeometry(makeWingShape(true), 12));
        const bodyGeo = trackG(new THREE.CapsuleGeometry(isBird ? 0.11 : 0.04, isBird ? 0.42 : 0.34, 6, 8));
        bodyGeo.rotateX(Math.PI / 2);
        const bodyMat = mkStd(isBird ? '#E0F2FE' : '#1E293B', 0.45, 0.15);
        const beakMat = mkStd('#F59E0B', 0.35, 0.2);
        const pCols = isBird ? ['#0EA5E9', '#38BDF8', '#0284C7'] : ['#8B5CF6', '#EC4899', '#F59E0B', '#38BDF8', '#10B981'];
        const wingMats = pCols.map((hex) => {
          const m = mkPhys(hex, isBird ? 0.35 : 0.18, 0.08, 0.7, isBird ? 0.96 : 0.85, isBird ? 0.2 : 0.92);
          m.side = THREE.DoubleSide;
          return m;
        });
        const antennaGeo = !isBird ? trackG(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 5)) : null;
        const beakGeo = isBird ? trackG(new THREE.ConeGeometry(0.06, 0.18, 6)) : null;
        if (beakGeo) beakGeo.rotateX(Math.PI / 2);

        const flocks: Array<{ g: THREE.Group; l: THREE.Mesh; r: THREE.Mesh; s: ParticleState }> = [];
        for (let i = 0; i < n; i++) {
          const g = new THREE.Group();
          const m = wingMats[i % wingMats.length];
          const l = new THREE.Mesh(wingGeoL, m);
          const r = new THREE.Mesh(wingGeoR, m);
          const body = new THREE.Mesh(bodyGeo, bodyMat);
          g.add(l, r, body);
          if (beakGeo) {
            const beak = new THREE.Mesh(beakGeo, beakMat);
            beak.position.set(0, 0.02, 0.36);
            g.add(beak);
          }
          if (antennaGeo) {
            const aL = new THREE.Mesh(antennaGeo, bodyMat);
            aL.position.set(-0.045, 0.08, 0.25);
            aL.rotation.set(0.85, 0, 0.32);
            const aR = new THREE.Mesh(antennaGeo, bodyMat);
            aR.position.set(0.045, 0.08, 0.25);
            aR.rotation.set(0.85, 0, -0.32);
            g.add(aL, aR);
          }
          group.add(g);
          flocks.push({
            g, l, r,
            s: {
              x: -8 - Math.random() * 4, y: (Math.random() - 0.5) * 4.8, z: (Math.random() - 0.5) * 4,
              vx: 3.4 + Math.random() * 2.8, vy: (Math.random() - 0.5) * 1.4, vz: 0,
              rx: 0.32, ry: Math.PI * 0.45, rz: 0, vrx: 0, vry: 0, vrz: 0,
              scale: 0.72 + Math.random() * 0.65, phase: Math.random() * Math.PI * 2, delay: Math.random() * 0.35,
              colorIdx: 0, radius: 0, angle: 0,
            },
          });
        }
        onUpdate = (tNorm, elapsed) => {
          const fade = tNorm > 0.85 ? Math.max(0, 1 - (tNorm - 0.85) / 0.15) : 1;
          flocks.forEach(({ g, l, r, s }) => {
            const t = Math.max(0, elapsed - s.delay);
            const flap = Math.sin(elapsed * (isBird ? 9.5 : 17) + s.phase) * 0.88;
            g.position.set(s.x + s.vx * t, s.y + Math.sin(t * 2.4 + s.phase) * 0.8 + s.vy * t * 0.4, s.z);
            g.rotation.set(s.rx, s.ry, Math.sin(t * 2 + s.phase) * 0.22);
            g.scale.setScalar(s.scale * fade);
            l.rotation.y = flap;
            r.rotation.y = -flap;
          });
        };
        break;
      }

      // #3 نجوم متلألئة
      case 'stars': {
        const hero = new THREE.Group();
        const starGeo = trackG(new THREE.ExtrudeGeometry(createStarShape(1.55, 0.68), { depth: 0.4, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12 }));
        starGeo.center();
        const heroStar = new THREE.Mesh(starGeo, mkStd('#FACC15', 0.14, 0.94, '#F59E0B', 0.35));
        hero.add(heroStar);
        group.add(hero);
        const burst = addSparkleRingBurst(46, 5.4, 'star', ['#FDE047', '#FACC15', '#FFFFFF', '#F59E0B']);
        const rings = addExpandingRings('#FACC15', 3);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * (0.95 + Math.sin(elapsed * 6) * 0.06));
          hero.rotation.y = elapsed * 2.1;
          hero.rotation.z = Math.sin(elapsed * 3) * 0.15;
          burst(tNorm, elapsed);
          rings(tNorm);
        };
        break;
      }

      // #4 صاروخ منطلق (مع كوكب زحل الصغير وسحب الدخان البيضاء)
      case 'rocket': {
        const hero = new THREE.Group();
        const hull = mkPhys('#F8FAFC', 0.22, 0.25, 0.92);
        const red = mkPhys('#EF4444', 0.22, 0.2, 0.85);
        const orange = mkStd('#F97316', 0.2, 0.4, '#F97316', 0.8);
        const glass = mkPhys('#38BDF8', 0.06, 0.2, 1.0);
        const flameMat = trackM(new THREE.MeshBasicMaterial({ color: '#FDE047', transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending }));

        const body = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.55, 0.65, 2.2, segs)), hull);
        const nose = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.55, 1.2, segs)), red);
        nose.position.y = 1.7;
        const winRim = new THREE.Mesh(trackG(new THREE.TorusGeometry(0.28, 0.06, 8, segs)), mkStd('#334155', 0.3, 0.8));
        winRim.position.set(0, 0.45, 0.55);
        const win = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.26, segs, segs)), glass);
        win.position.set(0, 0.45, 0.45);
        const finGeo = trackG(new THREE.BoxGeometry(0.14, 0.95, 0.72));
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2;
          const fin = new THREE.Mesh(finGeo, red);
          fin.position.set(Math.sin(a) * 0.75, -0.78, Math.cos(a) * 0.75);
          fin.rotation.y = a;
          hero.add(fin);
        }
        const nozzle = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.32, 0.44, 0.45, segs)), mkStd('#334155', 0.35, 0.85));
        nozzle.position.y = -1.25;
        const flame = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.42, 1.9, segs)), flameMat);
        flame.rotation.x = Math.PI;
        flame.position.y = -2.35;
        const flameCore = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.25, 1.35, segs)), orange);
        flameCore.rotation.x = Math.PI;
        flameCore.position.y = -2.0;

        // Smoke puff balls beneath rocket
        const smokeMat = mkStd('#E2E8F0', 0.88, 0.02);
        const smokeGeo = trackG(new THREE.SphereGeometry(0.42, 10, 10));
        [[-0.4, -2.9], [0.35, -3.1], [0, -3.4]].forEach(([sx, sy], idx) => {
          const sm = new THREE.Mesh(smokeGeo, smokeMat);
          sm.position.set(sx, sy, 0);
          sm.scale.setScalar(0.8 + idx * 0.18);
          hero.add(sm);
        });

        // Mini Saturn silhouette nearby (per reference tile #4)
        const miniSaturn = new THREE.Group();
        const msBody = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.48, 12, 12)), mkStd('#C084FC', 0.4, 0.15));
        const msRing = new THREE.Mesh(trackG(new THREE.RingGeometry(0.65, 0.92, 24)), trackM(new THREE.MeshBasicMaterial({ color: '#E2E8F0', side: THREE.DoubleSide, transparent: true, opacity: 0.78 })));
        msRing.rotation.x = Math.PI * 0.4;
        miniSaturn.add(msBody, msRing);
        miniSaturn.position.set(-2.9, 1.9, -1.5);
        miniSaturn.rotation.z = 0.28;

        hero.add(body, nose, winRim, win, nozzle, flame, flameCore);
        group.add(hero, miniSaturn);
        const burst = addSparkleRingBurst(42, 4.8, 'glint', ['#FDE047', '#FB923C', '#FFFFFF', '#38BDF8']);
        onUpdate = (tNorm, elapsed) => {
          const p = easeOutCubic(tNorm);
          hero.position.set(-5.8 + p * 11.6, -3.2 + p * 7.2, Math.sin(elapsed * 4) * 0.5);
          hero.rotation.y = elapsed * 2.4;
          hero.rotation.z = -0.62;
          flame.scale.set(1 + Math.sin(elapsed * 42) * 0.16, 0.85 + Math.sin(elapsed * 55) * 0.35, 1);
          miniSaturn.rotation.y = elapsed * 1.1;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #5 ألعاب نارية وشهب
      case 'firework': {
        const centers = [
          new THREE.Vector3(-3.2, 1.3, -0.5),
          new THREE.Vector3(0.1, 2.0, 0),
          new THREE.Vector3(3.3, 1.1, -0.4),
        ];
        const total = cnt(140);
        const geo = trackG(new THREE.SphereGeometry(0.12, 8, 8));
        const mat = trackM(new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 1, blending: THREE.AdditiveBlending }));
        const mesh = new THREE.InstancedMesh(geo, mat, total);
        mesh.frustumCulled = false;
        const pCols = ['#F43F5E', '#FACC15', '#38BDF8', '#A855F7', '#34D399', '#FB923C'].map((c) => new THREE.Color(c));
        const states: ParticleState[] = [];
        for (let i = 0; i < total; i++) {
          const cIdx = i % centers.length;
          const center = centers[cIdx];
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = 2.6 + Math.random() * 2.8;
          states.push({
            x: center.x, y: center.y, z: center.z,
            vx: Math.sin(phi) * Math.cos(theta) * spd, vy: Math.sin(phi) * Math.sin(theta) * spd, vz: Math.cos(phi) * spd * 0.7,
            rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0, vrz: 0,
            scale: 0.7 + Math.random() * 0.9, phase: Math.random() * Math.PI * 2, delay: cIdx * 0.24,
            colorIdx: cIdx, radius: 0, angle: 0,
          });
          mesh.setColorAt(i, pCols[(cIdx * 2 + (i % 2)) % pCols.length]);
        }
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        group.add(mesh);
        const rings = addExpandingRings('#FACC15', 3);
        onUpdate = (tNorm, elapsed) => {
          for (let i = 0; i < total; i++) {
            const s = states[i];
            const t = Math.max(0, elapsed - s.delay);
            const lt = clamp01(t / 1.9);
            const drag = easeOutCubic(lt);
            _dummy.position.set(s.x + s.vx * drag, s.y + s.vy * drag - lt * lt * 2.2, s.z + s.vz * drag);
            _dummy.scale.setScalar(s.scale * (lt > 0 ? Math.max(0, 1 - lt) : 0));
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
          rings(tNorm);
        };
        break;
      }

      // #6 طائرة محلّقة (طائرة ركاب بيضاء وزرقاء سماوية بنوافذ داكنة)
      case 'airplane': {
        const hero = new THREE.Group();
        const white = mkPhys('#F8FAFC', 0.18, 0.22, 0.9);
        const skyBlue = mkPhys('#0EA5E9', 0.2, 0.35, 0.85);
        const darkGlass = mkPhys('#0F172A', 0.08, 0.4, 1.0);

        const fuse = new THREE.Mesh(trackG(new THREE.CapsuleGeometry(0.42, 3.0, 10, segs)), white);
        fuse.rotation.z = Math.PI / 2;
        const stripe = new THREE.Mesh(trackG(new THREE.BoxGeometry(3.3, 0.12, 0.86)), skyBlue);
        stripe.position.y = -0.04;
        const cockpit = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.32, segs, segs)), darkGlass);
        cockpit.scale.set(1.25, 0.65, 0.88);
        cockpit.position.set(1.52, 0.14, 0);
        const winGeo = trackG(new THREE.BoxGeometry(0.14, 0.11, 0.88));
        for (let i = -4; i <= 4; i++) {
          const w = new THREE.Mesh(winGeo, darkGlass);
          w.position.set(i * 0.28 + 0.1, 0.1, 0);
          hero.add(w);
        }
        const wing = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.95, 0.1, 4.1)), skyBlue);
        wing.position.set(0.05, -0.05, 0);
        const engGeo = trackG(new THREE.CylinderGeometry(0.16, 0.14, 0.65, 10));
        engGeo.rotateZ(Math.PI / 2);
        const eL = new THREE.Mesh(engGeo, white);
        eL.position.set(0.15, -0.22, 0.95);
        const eR = new THREE.Mesh(engGeo, white);
        eR.position.set(0.15, -0.22, -0.95);
        const tailWing = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.55, 0.08, 1.5)), white);
        tailWing.position.set(-1.55, 0.08, 0);
        const fin = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.62, 0.95, 0.1)), skyBlue);
        fin.position.set(-1.55, 0.56, 0);
        fin.rotation.z = 0.24;

        hero.add(fuse, stripe, cockpit, wing, eL, eR, tailWing, fin);
        group.add(hero);
        const trail = addSparkleRingBurst(32, 4.2, 'glint', ['#FFFFFF', '#BAE6FD', '#38BDF8']);
        onUpdate = (tNorm, elapsed) => {
          hero.position.set(-8.2 + tNorm * 16.4, Math.sin(tNorm * Math.PI) * 2.1 - 0.4, Math.sin(tNorm * Math.PI * 2) * 1.4);
          hero.rotation.x = Math.cos(tNorm * Math.PI * 2) * 0.22;
          hero.rotation.z = Math.cos(tNorm * Math.PI) * 0.2;
          trail(tNorm, elapsed);
        };
        break;
      }

      // #7 قصاصات احتفال
      case 'confetti': {
        const updateConfetti = addInstancedConfetti(145);
        const updateStars = addSparkleRingBurst(28, 4.8, 'star');
        onUpdate = (tNorm, elapsed) => {
          updateConfetti(tNorm, elapsed);
          updateStars(tNorm, elapsed);
        };
        break;
      }

      // #8 فقاعات صابون
      case 'bubbles': {
        const n = cnt(44);
        const geo = trackG(new THREE.SphereGeometry(0.42, segs, segs));
        const mat = mkPhys('#E0F2FE', 0.04, 0.2, 1.0, 0.48, 0.95);
        mat.emissive = new THREE.Color('#2DD4BF');
        mat.emissiveIntensity = 0.2;
        const mesh = new THREE.InstancedMesh(geo, mat, n);
        mesh.frustumCulled = false;
        const pCols = ['#BAE6FD', '#F9A8D4', '#A7F3D0', '#C4B5FD', '#FEF08A'].map((c) => new THREE.Color(c));
        const states: ParticleState[] = [];
        for (let i = 0; i < n; i++) {
          states.push({
            x: (Math.random() - 0.5) * 12, y: -4.6 - Math.random() * 2.5, z: (Math.random() - 0.5) * 4,
            vx: 0, vy: 2.3 + Math.random() * 2.4, vz: 0, rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0, vrz: 0,
            scale: 0.45 + Math.random() * 0.95, phase: Math.random() * Math.PI * 2, delay: Math.random() * 0.35,
            colorIdx: i % pCols.length, radius: 0, angle: 0,
          });
          mesh.setColorAt(i, pCols[i % pCols.length]);
        }
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        group.add(mesh);
        onUpdate = (tNorm, elapsed) => {
          for (let i = 0; i < n; i++) {
            const s = states[i];
            const t = Math.max(0, elapsed - s.delay);
            const wob = 1 + Math.sin(t * 5 + s.phase) * 0.08;
            _dummy.position.set(s.x + Math.sin(t * 2 + s.phase) * 0.6, s.y + s.vy * t, s.z);
            _dummy.rotation.set(0, 0, 0);
            const fade = tNorm > 0.82 ? Math.max(0, 1 - (tNorm - 0.82) / 0.18) : 1;
            _dummy.scale.set(s.scale * wob * fade, s.scale * (2 - wob) * fade, s.scale * fade);
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        };
        break;
      }

      // #9 كؤوس وتيجان (كأس ذهبي + تاج ملكي مائل بجانبه!)
      case 'trophy': {
        const hero = new THREE.Group();
        const cupGroup = new THREE.Group();
        const gold = mkStd('#F59E0B', 0.16, 0.95, '#D97706', 0.14);
        const brightGold = mkStd('#FDE047', 0.13, 0.96, '#FACC15', 0.18);
        const darkBase = mkStd('#1E293B', 0.35, 0.25);

        const base = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.95, 1.15, 0.5, segs)), darkBase);
        base.position.y = -1.65;
        const plaque = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.95, 0.24, 0.1)), brightGold);
        plaque.position.set(0, -1.65, 0.98);
        const plinth = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.62, 0.85, 0.24, segs)), gold);
        plinth.position.y = -1.28;
        const stem = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.22, 0.32, 0.82, segs)), gold);
        stem.position.y = -0.78;
        const cup = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.08, 0.48, 1.52, segs + 4)), gold);
        cup.position.y = 0.42;
        const rim = new THREE.Mesh(trackG(new THREE.TorusGeometry(1.08, 0.09, 10, segs + 4)), brightGold);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 1.18;
        const handleGeo = trackG(new THREE.TorusGeometry(0.42, 0.08, 10, segs, Math.PI * 1.15));
        const hL = new THREE.Mesh(handleGeo, gold);
        hL.position.set(-0.98, 0.52, 0);
        hL.rotation.z = Math.PI * 0.42;
        const hR = new THREE.Mesh(handleGeo, gold);
        hR.position.set(0.98, 0.52, 0);
        hR.rotation.z = -Math.PI * 0.57;
        hR.rotation.y = Math.PI;
        cupGroup.add(base, plaque, plinth, stem, cup, rim, hL, hR);
        cupGroup.position.set(-1.15, 0, 0);

        const sideCrown = buildCrownMini(0.86);
        sideCrown.position.set(1.42, -0.35, 0.35);
        sideCrown.rotation.z = -0.24;

        hero.add(cupGroup, sideCrown);
        group.add(hero);
        const burst = addSparkleRingBurst(46, 5.2, 'star', ['#FACC15', '#FEF08A', '#F59E0B', '#FFFFFF']);
        const confetti = addInstancedConfetti(48, ['#FACC15', '#F59E0B', '#FFFFFF', '#FDE047']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.24));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 1.02);
          hero.position.y = -0.2 + Math.sin(elapsed * 3.8) * 0.16;
          cupGroup.rotation.y = elapsed * 1.45;
          sideCrown.rotation.y = -elapsed * 1.65;
          burst(tNorm, elapsed);
          confetti(tNorm, elapsed);
        };
        break;
      }

      // #10 مطر أرقام ملونة
      case 'numberRain': {
        const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        const dCols = ['#EF4444', '#F59E0B', '#22C55E', '#38BDF8', '#A855F7', '#EC4899'];
        const total = Math.min(28, Math.max(12, cnt(24)));
        const planeGeo = trackG(new THREE.PlaneGeometry(1.15, 1.15));
        const items: Array<{ m: THREE.Mesh; s: ParticleState }> = [];
        for (let i = 0; i < total; i++) {
          const tex = makeGlyphTex(digits[i % digits.length], dCols[i % dCols.length], {
            strokeHex: '#FFFFFF',
            fontSize: 185,
          });
          const mat = trackM(new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
          const m = new THREE.Mesh(planeGeo, mat);
          group.add(m);
          items.push({
            m,
            s: {
              x: (Math.random() - 0.5) * 10.5, y: 4.5 + Math.random() * 4.5, z: (Math.random() - 0.5) * 3.8,
              vx: (Math.random() - 0.5) * 0.9, vy: -(2.9 + Math.random() * 2.1), vz: 0,
              rx: 0, ry: Math.random() * Math.PI, rz: (Math.random() - 0.5) * 0.4,
              vrx: 0, vry: (Math.random() - 0.5) * 2.8, vrz: (Math.random() - 0.5) * 1.4,
              scale: 0.72 + Math.random() * 0.52, phase: Math.random() * Math.PI * 2, delay: Math.random() * 0.4,
              colorIdx: i, radius: 0, angle: 0,
            },
          });
        }
        onUpdate = (tNorm, elapsed) => {
          const fade = tNorm > 0.8 ? Math.max(0, 1 - (tNorm - 0.8) / 0.2) : 1;
          items.forEach(({ m, s }) => {
            const t = Math.max(0, elapsed - s.delay);
            let py = s.y + s.vy * t;
            if (py < -4.2) py += 9.0;
            m.position.set(s.x + Math.sin(t * 2.2 + s.phase) * 0.35, py, s.z);
            m.rotation.set(0, s.ry + t * s.vry, s.rz + Math.sin(t * 2) * 0.14);
            m.scale.setScalar(s.scale * fade);
          });
        };
        break;
      }

      // #11 رموز العمليات الحسابية (+ - × =)
      case 'mathSymbols': {
        const hero = new THREE.Group();
        const mkBar = (w: number, h: number, hex: string) =>
          new THREE.Mesh(trackG(new THREE.BoxGeometry(w, h, 0.32)), mkPhys(hex, 0.2, 0.2, 0.85));

        const plus = new THREE.Group();
        plus.add(mkBar(1.3, 0.36, '#F59E0B'), mkBar(0.36, 1.3, '#F59E0B'));
        plus.position.set(-1.35, 1.0, 0);

        const minus = new THREE.Group();
        minus.add(mkBar(1.3, 0.36, '#EF4444'));
        minus.position.set(1.35, 1.0, 0);

        const times = new THREE.Group();
        const t1 = mkBar(1.35, 0.34, '#3B82F6');
        t1.rotation.z = Math.PI / 4;
        const t2 = mkBar(1.35, 0.34, '#3B82F6');
        t2.rotation.z = -Math.PI / 4;
        times.add(t1, t2);
        times.position.set(-1.35, -1.0, 0);

        const eq = new THREE.Group();
        const e1 = mkBar(1.3, 0.32, '#06B6D4');
        e1.position.y = 0.28;
        const e2 = mkBar(1.3, 0.32, '#06B6D4');
        e2.position.y = -0.28;
        eq.add(e1, e2);
        eq.position.set(1.35, -1.0, 0);

        hero.add(plus, minus, times, eq);
        group.add(hero);
        const burst = addSparkleRingBurst(32, 4.8, 'sparkle', ['#F59E0B', '#EF4444', '#3B82F6', '#06B6D4']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.24));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 1.08);
          hero.rotation.y = elapsed * 0.85;
          plus.rotation.y = elapsed * 1.8;
          minus.rotation.y = -elapsed * 1.8;
          times.rotation.z = elapsed * 1.4;
          eq.rotation.x = Math.sin(elapsed * 3.5) * 0.35;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #12 خرز سوروبان متطاير
      case 'soroban': {
        const hero = new THREE.Group();
        const wood = mkStd('#92400E', 0.45, 0.12);
        const darkWood = mkStd('#78350F', 0.55, 0.1);
        const rodMat = mkStd('#CBD5E1', 0.2, 0.9);
        const beadMat = mkPhys('#D97706', 0.18, 0.15, 0.85);
        const topBeadMat = mkPhys('#B45309', 0.18, 0.18, 0.85);

        const topBar = new THREE.Mesh(trackG(new THREE.BoxGeometry(4.8, 0.28, 0.38)), wood);
        topBar.position.y = 1.65;
        const botBar = new THREE.Mesh(trackG(new THREE.BoxGeometry(4.8, 0.28, 0.38)), wood);
        botBar.position.y = -1.65;
        const divBar = new THREE.Mesh(trackG(new THREE.BoxGeometry(4.6, 0.18, 0.34)), darkWood);
        divBar.position.y = 0.55;
        const lBar = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.26, 3.58, 0.38)), wood);
        lBar.position.x = -2.28;
        const rBar = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.26, 3.58, 0.38)), wood);
        rBar.position.x = 2.28;
        hero.add(topBar, botBar, divBar, lBar, rBar);

        const beadGeo = trackG(new THREE.SphereGeometry(0.22, 12, 10));
        beadGeo.scale(1.18, 0.62, 1.18);
        const rodGeo = trackG(new THREE.CylinderGeometry(0.032, 0.032, 3.1, 8));
        const flyingBeads: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; phase: number }> = [];
        for (let c = 0; c < 7; c++) {
          const rx = -1.7 + c * 0.56;
          const rod = new THREE.Mesh(rodGeo, rodMat);
          rod.position.x = rx;
          hero.add(rod);
          const hb = new THREE.Mesh(beadGeo, topBeadMat);
          hb.position.set(rx, 1.12, 0);
          hero.add(hb);
          flyingBeads.push({ mesh: hb, baseX: rx, baseY: 1.12, phase: c * 0.7 });
          for (let r = 0; r < 4; r++) {
            const by = -1.2 + r * 0.34;
            const eb = new THREE.Mesh(beadGeo, beadMat);
            eb.position.set(rx, by, 0);
            hero.add(eb);
            flyingBeads.push({ mesh: eb, baseX: rx, baseY: by, phase: c * 0.6 + r * 0.9 });
          }
        }
        group.add(hero);
        const burst = addSparkleRingBurst(28, 4.6, 'sparkle', ['#F59E0B', '#FDE047', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.2));
          const exit = tNorm > 0.8 ? Math.max(0, 1 - (tNorm - 0.8) / 0.2) : 1;
          hero.scale.setScalar(enter * exit * 0.98);
          hero.rotation.y = Math.sin(elapsed * 1.4) * 0.42 + elapsed * 0.45;
          const spread = Math.sin(clamp01((tNorm - 0.12) / 0.7) * Math.PI);
          flyingBeads.forEach(({ mesh, baseX, baseY, phase }) => {
            mesh.position.set(
              baseX + Math.sin(phase) * spread * 0.65,
              baseY + Math.cos(phase * 1.3 + elapsed * 3) * spread * 0.55,
              Math.sin(phase * 2.1) * spread * 0.95
            );
          });
          burst(tNorm, elapsed);
        };
        break;
      }

      // #13 علامات صح خضراء (ثلاث ميداليات خضراء متموّجة)
      case 'check': {
        const hero = new THREE.Group();
        const sealGeo = trackG(new THREE.ExtrudeGeometry(createScallopedSealShape(1.18, 1.04, 14), { depth: 0.24, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }));
        sealGeo.center();
        const makeBadge = (sc: number, px: number, py: number, hex: string) => {
          const bg = new THREE.Group();
          const disc = new THREE.Mesh(sealGeo, mkPhys(hex, 0.2, 0.25, 0.9));
          const white = mkStd('#FFFFFF', 0.2, 0.1);
          const leg1 = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.28, 0.82, 0.34)), white);
          leg1.position.set(-0.28, -0.14, 0.06);
          leg1.rotation.z = 0.72;
          const leg2 = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.28, 1.42, 0.34)), white);
          leg2.position.set(0.26, 0.08, 0.06);
          leg2.rotation.z = -0.68;
          bg.add(disc, leg1, leg2);
          bg.scale.setScalar(sc);
          bg.position.set(px, py, 0);
          return bg;
        };
        const bMain = makeBadge(1.12, -0.6, 0, '#10B981');
        const bTop = makeBadge(0.62, 1.45, 0.78, '#22C55E');
        const bBot = makeBadge(0.62, 1.45, -0.82, '#059669');
        hero.add(bMain, bTop, bBot);
        group.add(hero);
        const rings = addExpandingRings('#10B981', 3);
        const burst = addSparkleRingBurst(32, 4.6, 'star', ['#10B981', '#6EE7B7', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          bMain.rotation.y = Math.sin(elapsed * 2.5) * 0.45 + elapsed * 0.6;
          bTop.rotation.y = -elapsed * 1.6;
          bBot.rotation.y = elapsed * 1.4;
          rings(tNorm);
          burst(tNorm, elapsed);
        };
        break;
      }

      // #14 معادلات ومضات ضوئية (+ - √ × ÷ =)
      case 'mathEquations': {
        const syms = [
          { ch: '+', col: '#22D3EE', x: -2.2, y: 1.0 },
          { ch: '−', col: '#F43F5E', x: 0, y: 1.1 },
          { ch: '√', col: '#4ADE80', x: 2.2, y: 1.0 },
          { ch: '×', col: '#A855F7', x: -2.2, y: -1.0 },
          { ch: '÷', col: '#FACC15', x: 0, y: -1.0 },
          { ch: '=', col: '#38BDF8', x: 2.2, y: -1.0 },
        ];
        const planeGeo = trackG(new THREE.PlaneGeometry(1.75, 1.75));
        const meshes = syms.map((item) => {
          const tex = makeGlyphTex(item.ch, '#FFFFFF', { glowHex: item.col, fontSize: 165 });
          const mat = trackM(new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
          const m = new THREE.Mesh(planeGeo, mat);
          m.position.set(item.x, item.y, 0);
          group.add(m);
          return m;
        });
        const burst = addSparkleRingBurst(36, 5.2, 'sparkle', ['#22D3EE', '#A855F7', '#4ADE80', '#FDE047']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.24));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          meshes.forEach((m, i) => {
            m.scale.setScalar(enter * exit * (0.92 + Math.sin(elapsed * 7 + i) * 0.14));
            m.position.y = syms[i].y + Math.sin(elapsed * 3.5 + i * 1.1) * 0.25;
            m.rotation.y = Math.sin(elapsed * 2 + i) * 0.45;
          });
          burst(tNorm, elapsed);
        };
        break;
      }

      // #15 حاول مجدداً (شارة برتقالية لطيفة)
      case 'wrong': {
        const hero = new THREE.Group();
        const badge = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.42, 1.42, 0.3, segs + 8)), mkPhys('#F97316', 0.24, 0.2, 0.85));
        badge.rotation.x = Math.PI / 2;
        const white = mkStd('#FFFFFF', 0.25, 0.08);
        const b1 = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.32, 1.6, 0.34)), white);
        b1.rotation.z = Math.PI / 4;
        const b2 = b1.clone();
        b2.rotation.z = -Math.PI / 4;
        hero.add(badge, b1, b2);
        group.add(hero);
        const rings = addExpandingRings('#F97316', 2);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.76 ? Math.max(0, 1 - (tNorm - 0.76) / 0.24) : 1;
          hero.scale.setScalar(enter * exit);
          hero.rotation.z = Math.sin(elapsed * 16) * 0.26 * (1 - tNorm * 0.55);
          rings(tNorm);
        };
        break;
      }

      // #16 تروس هندسية (3 تروس معدنية متشابكة تدور بعكس الاتجاه)
      case 'gears': {
        const hero = new THREE.Group();
        const steel = mkStd('#CBD5E1', 0.22, 0.92);
        const slate = mkStd('#64748B', 0.26, 0.88);
        const gold = mkStd('#F59E0B', 0.2, 0.92);
        const g1 = new THREE.Mesh(trackG(new THREE.ExtrudeGeometry(createGearShape(1.38, 1.08, 0.42, 12), { depth: 0.34, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 })), steel);
        g1.position.set(-1.1, 0.35, -0.17);
        const g2 = new THREE.Mesh(trackG(new THREE.ExtrudeGeometry(createGearShape(0.95, 0.72, 0.28, 10), { depth: 0.34, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 })), slate);
        g2.position.set(1.0, 0.78, -0.17);
        const g3 = new THREE.Mesh(trackG(new THREE.ExtrudeGeometry(createGearShape(0.84, 0.64, 0.25, 8), { depth: 0.34, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 })), gold);
        g3.position.set(0.58, -1.05, -0.17);
        hero.add(g1, g2, g3);
        group.add(hero);
        const burst = addSparkleRingBurst(24, 4.6, 'glint', ['#CBD5E1', '#FDE047', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 1.05);
          hero.rotation.y = Math.sin(elapsed * 1.6) * 0.42;
          g1.rotation.z = elapsed * 1.4;
          g2.rotation.z = -elapsed * 1.68 + 0.22;
          g3.rotation.z = -elapsed * 2.1;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #17 أشكال هندسية (مكعب أزرق + كرة حمراء + هرم أصفر + أسطوانة خضراء)
      case 'geoShapes': {
        const hero = new THREE.Group();
        const cube = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.18, 1.18, 1.18)), mkPhys('#3B82F6', 0.16, 0.18, 0.9));
        cube.position.set(-1.65, 0.55, 0);
        const sphere = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.76, segs + 4, segs + 4)), mkPhys('#EF4444', 0.12, 0.15, 0.95));
        sphere.position.set(0, -0.78, 0.45);
        const cone = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.82, 1.55, 4)), mkPhys('#FACC15', 0.18, 0.2, 0.85));
        cone.position.set(1.68, 0.58, 0);
        const cyl = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.55, 0.55, 1.45, segs + 4)), mkPhys('#22C55E', 0.2, 0.16, 0.85));
        cyl.position.set(-0.2, 0.88, -0.75);
        hero.add(cube, sphere, cone, cyl);
        group.add(hero);
        const burst = addSparkleRingBurst(28, 4.8, 'sparkle', ['#3B82F6', '#EF4444', '#FACC15', '#22C55E']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.24));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          hero.rotation.y = elapsed * 0.95;
          cube.rotation.set(elapsed * 1.1, elapsed * 1.4, 0);
          cone.rotation.y = -elapsed * 1.6;
          cyl.rotation.x = Math.sin(elapsed * 2) * 0.3;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #18 نجوم 100% وامتياز
      case 'perfect100': {
        const hero = new THREE.Group();
        const gold = mkStd('#F59E0B', 0.15, 0.95, '#D97706', 0.14);
        const red = mkStd('#DC2626', 0.45, 0.15);
        const seal = new THREE.Mesh(trackG(new THREE.ExtrudeGeometry(createScallopedSealShape(1.55, 1.38, 18), { depth: 0.26, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05 })), gold);
        seal.position.z = -0.13;
        const t100 = makeGlyphTex('100%', '#78350F', { strokeHex: '#FEF08A', fontSize: 82 });
        const face = new THREE.Mesh(trackG(new THREE.PlaneGeometry(2.2, 2.2)), trackM(new THREE.MeshBasicMaterial({ map: t100, transparent: true })));
        face.position.z = 0.2;
        const faceBack = face.clone();
        faceBack.rotation.y = Math.PI;
        faceBack.position.z = -0.2;
        const tailGeo = trackG(new THREE.BoxGeometry(0.46, 1.35, 0.08));
        const tL = new THREE.Mesh(tailGeo, red);
        tL.position.set(-0.48, -1.6, -0.05);
        tL.rotation.z = 0.22;
        const tR = new THREE.Mesh(tailGeo, red);
        tR.position.set(0.48, -1.6, -0.05);
        tR.rotation.z = -0.22;
        hero.add(seal, face, faceBack, tL, tR);
        group.add(hero);
        const burst = addSparkleRingBurst(44, 5.2, 'star', ['#FDE047', '#F59E0B', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 1.04);
          hero.rotation.y = Math.sin(elapsed * 2.2) * 0.48;
          hero.position.y = Math.sin(elapsed * 3.5) * 0.16;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #19 عدّ تنازلي احتفالي (3 - 2 - 1!)
      case 'countdown': {
        const planeGeo = trackG(new THREE.PlaneGeometry(3.2, 3.2));
        const nums = ['3', '2', '1'].map((n) => {
          const tex = makeGlyphTex(n, '#FACC15', { strokeHex: '#B45309', glowHex: '#FDE047', fontSize: 195 });
          const mat = trackM(new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
          const m = new THREE.Mesh(planeGeo, mat);
          m.visible = false;
          group.add(m);
          return m;
        });
        const burst = addSparkleRingBurst(48, 5.5, 'star', ['#FDE047', '#38BDF8', '#EC4899', '#FFFFFF']);
        const rings = addExpandingRings('#FACC15', 3);
        onUpdate = (tNorm, elapsed) => {
          const phase = Math.min(2, Math.floor(tNorm * 3.0));
          const local = (tNorm * 3.0) % 1;
          nums.forEach((m, i) => {
            m.visible = i === phase;
            if (m.visible) {
              const sc = easeOutBack(clamp01(local / 0.28)) * (local > 0.8 ? (1 - local) / 0.2 : 1) * 1.25;
              m.scale.setScalar(sc);
              m.rotation.y = Math.sin(elapsed * 4) * 0.32;
            }
          });
          rings(tNorm);
          if (tNorm > 0.66) burst(clamp01((tNorm - 0.66) / 0.34), elapsed);
        };
        break;
      }

      // #20 ميداليات ذهبية
      case 'medal': {
        const hero = new THREE.Group();
        const gold = mkStd('#FBBF24', 0.16, 0.95, '#D97706', 0.12);
        const rimMat = mkStd('#FDE047', 0.14, 0.95);
        const ribRed = mkStd('#DC2626', 0.55, 0.1);
        const strapGeo = trackG(new THREE.BoxGeometry(0.46, 2.2, 0.08));
        const sL = new THREE.Mesh(strapGeo, ribRed);
        sL.position.set(-0.52, 1.5, 0);
        sL.rotation.z = 0.34;
        const sR = new THREE.Mesh(strapGeo, ribRed);
        sR.position.set(0.52, 1.5, 0);
        sR.rotation.z = -0.34;
        const disc = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.18, 1.18, 0.24, segs + 8)), gold);
        disc.rotation.x = Math.PI / 2;
        disc.position.y = -0.25;
        const ring = new THREE.Mesh(trackG(new THREE.TorusGeometry(1.16, 0.1, 10, segs + 8)), rimMat);
        ring.position.y = -0.25;
        const star = new THREE.Mesh(trackG(new THREE.ExtrudeGeometry(createStarShape(0.62, 0.27), { depth: 0.32, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 })), rimMat);
        star.position.set(0, -0.25, -0.16);
        hero.add(sL, sR, disc, ring, star);
        group.add(hero);
        const burst = addSparkleRingBurst(36, 4.5, 'star', ['#FDE047', '#DC2626', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 1.05);
          hero.rotation.y = elapsed * 1.15;
          hero.position.y = Math.sin(elapsed * 3.5) * 0.15;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #21 شهادات تقدير لامعة (لفافة ورقية بشريط أحمر وختم ذهبي)
      case 'certificate': {
        const hero = new THREE.Group();
        const paper = mkStd('#FEF3C7', 0.65, 0.04);
        const red = mkPhys('#DC2626', 0.28, 0.12, 0.75);
        const gold = mkStd('#F59E0B', 0.16, 0.94);

        const scroll = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.46, 0.46, 3.6, segs)), paper);
        scroll.rotation.z = Math.PI / 2;
        const capL = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.32, 0.32, 3.66, segs)), mkStd('#B45309', 0.55, 0.1));
        capL.rotation.z = Math.PI / 2;
        const band = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.5, 0.5, 0.42, segs)), red);
        band.rotation.z = Math.PI / 2;
        const bowGeo = trackG(new THREE.TorusGeometry(0.3, 0.08, 8, segs));
        const b1 = new THREE.Mesh(bowGeo, red);
        b1.position.set(-0.24, 0.62, 0.25);
        const b2 = new THREE.Mesh(bowGeo, red);
        b2.position.set(0.24, 0.62, 0.25);
        const wax = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 16)), gold);
        wax.rotation.x = Math.PI / 2;
        wax.position.set(0, -0.02, 0.52);

        hero.add(scroll, capL, band, b1, b2, wax);
        hero.rotation.z = 0.42;
        group.add(hero);
        const burst = addSparkleRingBurst(32, 4.8, 'sparkle', ['#FDE047', '#FEF3C7', '#DC2626']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 1.05);
          hero.rotation.y = Math.sin(elapsed * 2) * 0.45 + elapsed * 0.65;
          hero.position.y = Math.sin(elapsed * 3.2) * 0.18;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #22 تصفيق متحرك
      case 'applause': {
        const hero = new THREE.Group();
        const skinMat = mkPhys('#F5C69A', 0.48, 0.02, 0.18);
        const goldBtn = mkStd('#FACC15', 0.16, 0.95);
        const buildSculptedHand = (side: -1 | 1, cuffHex: string) => {
          const hg = new THREE.Group();
          const palm = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.28, 0.92, 0.78)), skinMat);
          const palmPad = new THREE.Mesh(trackG(new THREE.CapsuleGeometry(0.16, 0.56, 6, 10)), skinMat);
          palmPad.rotation.x = Math.PI / 2;
          palmPad.position.set(0, -0.36, 0);
          hg.add(palm, palmPad);
          [
            { z: 0.28, len: 0.52, r: 0.088 },
            { z: 0.1, len: 0.66, r: 0.092 },
            { z: -0.09, len: 0.62, r: 0.09 },
            { z: -0.28, len: 0.46, r: 0.082 },
          ].forEach((f) => {
            const fg = new THREE.Mesh(trackG(new THREE.CapsuleGeometry(f.r, f.len, 6, 10)), skinMat);
            fg.position.set(0, 0.46 + f.len * 0.42, f.z);
            fg.rotation.x = f.z * 0.12;
            hg.add(fg);
          });
          const thumb = new THREE.Mesh(trackG(new THREE.CapsuleGeometry(0.098, 0.42, 6, 10)), skinMat);
          thumb.position.set(0, 0.04, 0.54);
          thumb.rotation.x = -0.78;
          const wrist = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.24, 0.28, 0.36, segs)), skinMat);
          wrist.position.y = -0.58;
          const cuff = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.32, 0.36, 0.42, segs)), mkStd(cuffHex, 0.45, 0.12));
          cuff.position.y = -0.9;
          const btn = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.055, 8, 8)), goldBtn);
          btn.position.set(-side * 0.31, -0.88, 0.12);
          hg.add(thumb, wrist, cuff, btn);
          hg.position.set(side * 0.62, 0.1, 0);
          hg.rotation.z = side * 0.2;
          hg.rotation.y = side * 0.16;
          return hg;
        };
        const hL = buildSculptedHand(-1, '#0EA5E9');
        const hR = buildSculptedHand(1, '#EC4899');
        hero.add(hL, hR);
        group.add(hero);
        const rings = addExpandingRings('#F59E0B', 3);
        const burst = addSparkleRingBurst(32, 4.6, 'sparkle', ['#FACC15', '#0EA5E9', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.2));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          const clap = Math.abs(Math.sin(elapsed * 13));
          hL.position.x = -0.22 - clap * 0.62;
          hL.rotation.z = -0.06 - clap * 0.26;
          hR.position.x = 0.22 + clap * 0.62;
          hR.rotation.z = 0.06 + clap * 0.26;
          hero.rotation.y = Math.sin(elapsed * 2) * 0.2;
          rings(tNorm);
          burst(tNorm, elapsed);
        };
        break;
      }

      // #23 إبهام إعجاب متطاير (ذهبي مجسم)
      case 'thumbsUp': {
        const hero = new THREE.Group();
        const gold = mkStd('#FACC15', 0.16, 0.92, '#D97706', 0.12);
        const palm = new THREE.Mesh(trackG(new THREE.CapsuleGeometry(0.62, 0.68, 8, 12)), gold);
        palm.scale.set(0.95, 1.0, 0.72);
        hero.add(palm);
        for (let i = 0; i < 4; i++) {
          const fy = 0.44 - i * 0.31;
          const fw = i === 0 || i === 3 ? 0.56 : 0.66;
          const curl = new THREE.Mesh(trackG(new THREE.CapsuleGeometry(0.15, fw, 6, 10)), gold);
          curl.rotation.z = Math.PI / 2;
          curl.position.set(0.46, fy, 0.22);
          hero.add(curl);
        }
        const thumb = new THREE.Mesh(trackG(new THREE.CapsuleGeometry(0.22, 0.92, 8, 12)), gold);
        thumb.position.set(-0.28, 0.95, 0.12);
        thumb.rotation.z = 0.16;
        const cuff = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.64, 1.24, 0.72)), mkStd('#B45309', 0.35, 0.65));
        cuff.position.set(-0.84, -0.18, 0.02);
        hero.add(thumb, cuff);
        group.add(hero);
        const burst = addSparkleRingBurst(36, 4.8, 'star', ['#FDE047', '#F59E0B', '#FFFFFF']);
        const rings = addExpandingRings('#FACC15', 2);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 1.08);
          hero.rotation.y = elapsed * 1.3;
          hero.position.y = Math.sin(elapsed * 4) * 0.22;
          burst(tNorm, elapsed);
          rings(tNorm);
        };
        break;
      }

      // #24 قلوب تشجيع
      case 'hearts': {
        const n = cnt(42);
        const geo = trackG(new THREE.ExtrudeGeometry(createHeartShape(0.68), { depth: 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }));
        const mat = mkPhys('#FFFFFF', 0.14, 0.12, 0.95);
        const mesh = new THREE.InstancedMesh(geo, mat, n);
        mesh.frustumCulled = false;
        const pCols = ['#EF4444', '#EC4899', '#FB7185', '#F43F5E'].map((c) => new THREE.Color(c));
        const states: ParticleState[] = [];
        for (let i = 0; i < n; i++) {
          states.push({
            x: (Math.random() - 0.5) * 11, y: -4.2 - Math.random() * 2.5, z: (Math.random() - 0.5) * 4,
            vx: 0, vy: 2.5 + Math.random() * 2.5, vz: 0, rx: 0, ry: Math.random() * Math.PI, rz: 0,
            vrx: 0, vry: (Math.random() - 0.5) * 3.5, vrz: 0, scale: 0.6 + Math.random() * 0.7,
            phase: Math.random() * Math.PI * 2, delay: Math.random() * 0.3, colorIdx: i % pCols.length, radius: 0, angle: 0,
          });
          mesh.setColorAt(i, pCols[i % pCols.length]);
        }
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        group.add(mesh);
        onUpdate = (tNorm, elapsed) => {
          for (let i = 0; i < n; i++) {
            const s = states[i];
            const t = Math.max(0, elapsed - s.delay);
            _dummy.position.set(s.x + Math.sin(t * 2.5 + s.phase) * 0.45, s.y + s.vy * t, s.z);
            _dummy.rotation.set(0, s.ry + t * s.vry, Math.sin(t * 2 + s.phase) * 0.18);
            const fade = tNorm > 0.8 ? Math.max(0, 1 - (tNorm - 0.8) / 0.2) : 1;
            _dummy.scale.setScalar(s.scale * fade);
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        };
        break;
      }

      // #25 وجوه ضاحكة
      case 'laughFaces': {
        const hero = new THREE.Group();
        const specs: Array<{ v: 'laugh' | 'grin' | 'wink'; x: number; y: number; sc: number }> = [
          { v: 'laugh', x: -1.55, y: 0.25, sc: 0.88 },
          { v: 'grin', x: 0.15, y: -0.32, sc: 1.05 },
          { v: 'wink', x: 1.65, y: 0.45, sc: 0.78 },
        ];
        const sGeo = trackG(new THREE.SphereGeometry(0.95, segs + 6, segs + 6));
        const faces = specs.map((sp) => {
          const tex = makeFaceTex(sp.v);
          const m = new THREE.Mesh(sGeo, trackM(new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.18, clearcoat: 0.9 })));
          m.position.set(sp.x, sp.y, 0);
          m.rotation.y = -Math.PI / 2;
          m.scale.setScalar(sp.sc);
          hero.add(m);
          return { m, sp };
        });
        group.add(hero);
        const burst = addSparkleRingBurst(28, 4.6, 'sparkle', ['#FACC15', '#FFFFFF', '#F59E0B']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          faces.forEach(({ m, sp }, i) => {
            m.position.y = sp.y + Math.abs(Math.sin(elapsed * 6.2 + i * 1.4)) * 0.45;
            m.rotation.y = -Math.PI / 2 + Math.sin(elapsed * 3.5 + i) * 0.42;
            m.rotation.z = Math.sin(elapsed * 4.5 + i) * 0.14;
          });
          burst(tNorm, elapsed);
        };
        break;
      }

      // #26 رايات احتفال (حبل رايات ملونة مثلثة متأرجحة)
      case 'bunting': {
        const hero = new THREE.Group();
        const curve1 = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-4.2, 1.3, 0),
          new THREE.Vector3(0, 0.2, 0.4),
          new THREE.Vector3(4.2, 1.3, 0),
        ]);
        const cord1 = new THREE.Mesh(trackG(new THREE.TubeGeometry(curve1, 24, 0.04, 6, false)), mkStd('#E2E8F0', 0.6, 0.1));
        hero.add(cord1);
        const flagCols = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8', '#A855F7', '#F97316'];
        const triShape = new THREE.Shape();
        triShape.moveTo(-0.34, 0);
        triShape.lineTo(0.34, 0);
        triShape.lineTo(0, -0.92);
        triShape.closePath();
        const triGeo = trackG(new THREE.ShapeGeometry(triShape));
        const flags: THREE.Mesh[] = [];
        for (let i = 0; i < 9; i++) {
          const u = 0.08 + (i / 8) * 0.84;
          const pt = curve1.getPoint(u);
          const mat = mkStd(flagCols[i % flagCols.length], 0.55, 0.05);
          mat.side = THREE.DoubleSide;
          const f = new THREE.Mesh(triGeo, mat);
          f.position.copy(pt);
          hero.add(f);
          flags.push(f);
        }
        group.add(hero);
        const confetti = addInstancedConfetti(42, flagCols);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          flags.forEach((f, i) => {
            f.rotation.x = Math.sin(elapsed * 5 + i * 0.6) * 0.32;
            f.rotation.z = Math.cos(elapsed * 3.5 + i * 0.4) * 0.08;
          });
          confetti(tNorm, elapsed);
        };
        break;
      }

      // #27 أشرطة هدايا وزينة (فيونكة حمراء + شرائط حلزونية بنفسجية وذهبية)
      case 'ribbon': {
        const hero = new THREE.Group();
        const red = mkPhys('#DC2626', 0.22, 0.15, 0.9);
        const knot = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.32, 12, 12)), red);
        const loopGeo = trackG(new THREE.TorusGeometry(0.62, 0.18, 10, segs + 4));
        const lL = new THREE.Mesh(loopGeo, red);
        lL.position.set(-0.65, 0.28, 0);
        lL.rotation.z = 0.42;
        const lR = new THREE.Mesh(loopGeo, red);
        lR.position.set(0.65, 0.28, 0);
        lR.rotation.z = -0.42;
        const tGeo = trackG(new THREE.BoxGeometry(0.28, 1.35, 0.06));
        const tL = new THREE.Mesh(tGeo, red);
        tL.position.set(-0.34, -0.78, 0);
        tL.rotation.z = 0.28;
        const tR = new THREE.Mesh(tGeo, red);
        tR.position.set(0.34, -0.78, 0);
        tR.rotation.z = -0.28;
        hero.add(knot, lL, lR, tL, tR);
        hero.position.set(-0.9, 0.35, 0);

        const mkStreamer = (xOff: number, hex: string) => {
          const pts: THREE.Vector3[] = [];
          for (let i = 0; i <= 18; i++) {
            const p = i / 18;
            pts.push(new THREE.Vector3(Math.cos(p * Math.PI * 5) * 0.28, 1.6 - p * 3.2, Math.sin(p * Math.PI * 5) * 0.28));
          }
          const m = new THREE.Mesh(trackG(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.09, 6, false)), mkPhys(hex, 0.2, 0.72, 0.9));
          m.position.x = xOff;
          return m;
        };
        const s1 = mkStreamer(1.05, '#9333EA');
        const s2 = mkStreamer(2.15, '#FACC15');
        group.add(hero, s1, s2);
        const burst = addInstancedConfetti(58, ['#DC2626', '#9333EA', '#FACC15', '#F472B6']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          hero.rotation.y = Math.sin(elapsed * 2.5) * 0.45;
          s1.scale.setScalar(enter * exit);
          s2.scale.setScalar(enter * exit);
          s1.rotation.y = elapsed * 2.8;
          s2.rotation.y = -elapsed * 2.4;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #28 هدايا متفتحة
      case 'gift': {
        const hero = new THREE.Group();
        const boxMat = mkPhys('#E11D48', 0.24, 0.08, 0.75);
        const ribMat = mkStd('#FACC15', 0.18, 0.9);
        const body = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.1, 1.8, 2.1)), boxMat);
        body.position.y = -0.5;
        const r1 = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.16, 1.84, 0.34)), ribMat);
        r1.position.y = -0.5;
        const r2 = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.34, 1.84, 2.16)), ribMat);
        r2.position.y = -0.5;
        const lid = new THREE.Group();
        lid.position.y = 0.45;
        const lidBox = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.3, 0.45, 2.3)), boxMat);
        const lr1 = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.34, 0.49, 0.36)), ribMat);
        const lr2 = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.36, 0.49, 2.34)), ribMat);
        const bowGeo = trackG(new THREE.TorusGeometry(0.45, 0.12, 8, segs));
        const b1 = new THREE.Mesh(bowGeo, ribMat);
        b1.position.set(-0.38, 0.45, 0);
        b1.rotation.z = 0.45;
        const b2 = new THREE.Mesh(bowGeo, ribMat);
        b2.position.set(0.38, 0.45, 0);
        b2.rotation.z = -0.45;
        lid.add(lidBox, lr1, lr2, b1, b2);
        hero.add(body, r1, r2, lid);
        group.add(hero);
        const burst = addSparkleRingBurst(44, 5.4, 'star', ['#FACC15', '#FB7185', '#38BDF8', '#FFFFFF']);
        const confetti = addInstancedConfetti(54);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.2));
          const pop = clamp01((tNorm - 0.18) / 0.25);
          const exit = tNorm > 0.8 ? Math.max(0, 1 - (tNorm - 0.8) / 0.2) : 1;
          hero.scale.setScalar(enter * exit * 0.96);
          hero.rotation.y = Math.sin(elapsed * 2.2) * 0.35 + elapsed * 0.5;
          hero.position.y = -0.5 + (tNorm < 0.2 ? Math.sin(elapsed * 28) * 0.08 : 0);
          lid.position.y = 0.45 + easeOutBack(pop) * 2.15;
          lid.rotation.x = -pop * 0.5;
          lid.rotation.z = pop * 0.38;
          if (tNorm > 0.16) {
            burst(clamp01((tNorm - 0.16) / 0.84), elapsed);
            confetti(clamp01((tNorm - 0.16) / 0.84), elapsed);
          }
        };
        break;
      }

      // #29 تاج ملكي متوهج
      case 'crown': {
        const hero = buildCrownMini(1.22);
        group.add(hero);
        const burst = addSparkleRingBurst(42, 4.9, 'sparkle', ['#FDE047', '#FFFFFF', '#F59E0B']);
        const rings = addExpandingRings('#FACC15', 2);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 1.15);
          hero.rotation.y = elapsed * 1.4;
          hero.rotation.x = 0.25 + Math.sin(elapsed * 2.5) * 0.08;
          hero.position.y = Math.sin(elapsed * 3.4) * 0.22;
          burst(tNorm, elapsed);
          rings(tNorm);
        };
        break;
      }

      // #30 قوس قزح عابر
      case 'rainbow': {
        const arcGroup = new THREE.Group();
        ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6'].forEach((hex, idx) => {
          const torus = new THREE.Mesh(
            trackG(new THREE.TorusGeometry(3.4 - idx * 0.28, 0.135, 10, segs * 3, Math.PI)),
            mkStd(hex, 0.26, 0.1, hex, 0.2)
          );
          arcGroup.add(torus);
        });
        const cloudMat = mkStd('#FFFFFF', 0.85, 0.02);
        const cloudGeo = trackG(new THREE.SphereGeometry(0.65, segs, segs));
        [-2.75, 2.75].forEach((cx) => {
          for (let j = -1; j <= 1; j++) {
            const cl = new THREE.Mesh(cloudGeo, cloudMat);
            cl.position.set(cx + j * 0.48, -0.08 + (j === 0 ? 0.25 : 0), 0.35);
            cl.scale.setScalar(j === 0 ? 1.15 : 0.82);
            arcGroup.add(cl);
          }
        });
        arcGroup.position.y = -1.6;
        group.add(arcGroup);
        const burst = addSparkleRingBurst(34, 5.2, 'sparkle', ['#FDE047', '#FFFFFF', '#BAE6FD']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.28));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          arcGroup.scale.setScalar(enter * exit);
          arcGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.22;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #31 تساقط ثلج خفيف, #33 أوراق شجر خريفية, #34 بتلات ورد تتطاير
      case 'snow':
      case 'petals':
      case 'leaves': {
        const isLeaf = meta.family === 'leaves';
        const texKind: TexKind = meta.family === 'snow' ? 'snow' : 'petal';
        const n = cnt(meta.family === 'snow' ? 95 : 68);
        const geo = isLeaf
          ? trackG(new THREE.ExtrudeGeometry(createMapleLeafShape(), { depth: 0.04, bevelEnabled: false }))
          : trackG(new THREE.PlaneGeometry(0.45, 0.45));
        const mat = isLeaf
          ? trackM(new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.55, side: THREE.DoubleSide }))
          : mkSpriteMat(texKind, '#FFFFFF', 0.92, false);
        const mesh = new THREE.InstancedMesh(geo, mat, n);
        mesh.frustumCulled = false;
        const pCols =
          meta.family === 'snow'
            ? ['#FFFFFF', '#E0F2FE', '#BAE6FD']
            : meta.family === 'petals'
            ? ['#F472B6', '#FBCFE8', '#FB7185', '#FFFFFF']
            : ['#EA580C', '#F59E0B', '#DC2626', '#CA8A04'];
        const states: ParticleState[] = [];
        for (let i = 0; i < n; i++) {
          states.push({
            x: (Math.random() - 0.5) * 14, y: 4.8 + Math.random() * 5.8, z: (Math.random() - 0.5) * 4.5,
            vx: meta.family === 'snow' ? 0.25 : 0.9 + Math.random() * 0.9, vy: -(1.9 + Math.random() * 1.9), vz: 0,
            rx: Math.random() * Math.PI, ry: Math.random() * Math.PI, rz: Math.random() * Math.PI,
            vrx: (Math.random() - 0.5) * 2.5, vry: (Math.random() - 0.5) * 2.8, vrz: (Math.random() - 0.5) * 2.4,
            scale: 0.65 + Math.random() * 0.9, phase: Math.random() * Math.PI * 2, delay: Math.random() * 0.25,
            colorIdx: i % pCols.length, radius: 0, angle: 0,
          });
          mesh.setColorAt(i, _color.set(pCols[i % pCols.length]));
        }
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        group.add(mesh);
        onUpdate = (tNorm, elapsed) => {
          const fade = tNorm > 0.82 ? Math.max(0, 1 - (tNorm - 0.82) / 0.18) : 1;
          for (let i = 0; i < n; i++) {
            const s = states[i];
            const t = Math.max(0, elapsed - s.delay);
            _dummy.position.set(s.x + s.vx * t + Math.sin(t * 2.2 + s.phase) * 0.65, s.y + s.vy * t, s.z);
            _dummy.rotation.set(s.rx + t * s.vrx, s.ry + t * s.vry, s.rz + t * s.vrz);
            _dummy.scale.setScalar(s.scale * fade);
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        };
        break;
      }

      // #32 مطر ربيعي (سحابة زرقاء رمادية + قطرات مطر متساقطة + حلقات ماء)
      case 'springRain': {
        const cloud = new THREE.Group();
        const cMat = mkStd('#94A3B8', 0.78, 0.04);
        const sGeo = trackG(new THREE.SphereGeometry(0.85, segs, segs));
        [[-1.3, 0, 0.85], [-0.45, 0.45, 1.1], [0.5, 0.38, 1.05], [1.35, -0.05, 0.82]].forEach(([x, y, sc]) => {
          const p = new THREE.Mesh(sGeo, cMat);
          p.position.set(x, y, 0);
          p.scale.setScalar(sc);
          cloud.add(p);
        });
        cloud.position.y = 1.9;
        group.add(cloud);

        const n = cnt(56);
        const dGeo = trackG(new THREE.PlaneGeometry(0.28, 0.48));
        const dMat = mkSpriteMat('drop', '#FFFFFF', 0.9, false);
        const mesh = new THREE.InstancedMesh(dGeo, dMat, n);
        mesh.frustumCulled = false;
        const states: ParticleState[] = [];
        for (let i = 0; i < n; i++) {
          states.push({
            x: (Math.random() - 0.5) * 4.4, y: 1.5 - Math.random() * 4.2, z: (Math.random() - 0.5) * 1.4,
            vx: -0.35, vy: -(5.2 + Math.random() * 2.4), vz: 0, rx: 0, ry: 0, rz: 0.08, vrx: 0, vry: 0, vrz: 0,
            scale: 0.7 + Math.random() * 0.6, phase: Math.random() * Math.PI * 2, delay: 0, colorIdx: 0, radius: 0, angle: 0,
          });
        }
        group.add(mesh);
        const rings = addExpandingRings('#38BDF8', 2);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.2));
          const exit = tNorm > 0.8 ? Math.max(0, 1 - (tNorm - 0.8) / 0.2) : 1;
          cloud.scale.setScalar(enter * exit);
          cloud.position.x = Math.sin(elapsed * 1.8) * 0.5;
          for (let i = 0; i < n; i++) {
            const s = states[i];
            let py = s.y + s.vy * elapsed;
            py = 1.5 - (((1.5 - py) % 4.6) + 4.6) % 4.6;
            _dummy.position.set(s.x + cloud.position.x, py, s.z);
            _dummy.rotation.set(0, 0, s.rz);
            _dummy.scale.setScalar(s.scale * exit);
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
          rings(tNorm);
        };
        break;
      }

      // #35 نحلات وزهور (نحلة مخططة صفراء وسوداء تحلق فوق زهور ملونة)
      case 'beesFlowers': {
        const hero = new THREE.Group();
        const mkFlower = (fx: number, fy: number, petalHex: string) => {
          const fg = new THREE.Group();
          const stem = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.06, 0.07, 1.5, 6)), mkStd('#22C55E', 0.65, 0.05));
          stem.position.y = -0.8;
          const center = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.24, 10, 10)), mkStd('#FACC15', 0.5, 0.05));
          const pMat = mkPhys(petalHex, 0.4, 0.05, 0.35);
          const pGeo = trackG(new THREE.SphereGeometry(0.22, 8, 8));
          pGeo.scale(1.0, 1.4, 0.45);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const p = new THREE.Mesh(pGeo, pMat);
            p.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0);
            p.rotation.z = a - Math.PI / 2;
            fg.add(p);
          }
          fg.add(stem, center);
          fg.position.set(fx, fy, 0);
          return fg;
        };
        hero.add(mkFlower(-1.4, -0.7, '#EC4899'), mkFlower(0, -0.5, '#F97316'), mkFlower(1.4, -0.75, '#A855F7'));

        const bee = new THREE.Group();
        const bBody = new THREE.Mesh(trackG(new THREE.CapsuleGeometry(0.28, 0.46, 8, 12)), mkPhys('#FACC15', 0.25, 0.1, 0.6));
        bBody.rotation.z = Math.PI / 2;
        const stripeGeo = trackG(new THREE.CylinderGeometry(0.29, 0.29, 0.12, 12));
        stripeGeo.rotateZ(Math.PI / 2);
        const sMat = mkStd('#0F172A', 0.6, 0.1);
        [-0.18, 0.08].forEach((sx) => {
          const st = new THREE.Mesh(stripeGeo, sMat);
          st.position.x = sx;
          bee.add(st);
        });
        const wMat = mkPhys('#E0F2FE', 0.08, 0.05, 0.9, 0.65);
        wMat.side = THREE.DoubleSide;
        const wGeo = trackG(new THREE.SphereGeometry(0.32, 8, 8));
        wGeo.scale(0.65, 1.1, 0.1);
        const wL = new THREE.Mesh(wGeo, wMat);
        wL.position.set(0, 0.42, 0.18);
        const wR = new THREE.Mesh(wGeo, wMat);
        wR.position.set(0, 0.42, -0.18);
        bee.add(bBody, wL, wR);
        bee.position.set(0, 1.15, 0.4);
        hero.add(bee);
        group.add(hero);

        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.8 ? Math.max(0, 1 - (tNorm - 0.8) / 0.2) : 1;
          hero.scale.setScalar(enter * exit);
          bee.position.set(Math.sin(elapsed * 2.8) * 1.9, 0.95 + Math.sin(elapsed * 5.6) * 0.42, 0.4 + Math.cos(elapsed * 2.8) * 0.65);
          bee.rotation.y = Math.cos(elapsed * 2.8) > 0 ? 0 : Math.PI;
          const flap = Math.sin(elapsed * 42) * 0.65;
          wL.rotation.x = flap;
          wR.rotation.x = -flap;
        };
        break;
      }

      // #37 ومضات برق
      case 'lightning': {
        const boltShape = new THREE.Shape();
        boltShape.moveTo(0.35, 2.2);
        boltShape.lineTo(-0.55, 0.25);
        boltShape.lineTo(0.18, 0.25);
        boltShape.lineTo(-0.4, -2.1);
        boltShape.lineTo(0.75, 0.45);
        boltShape.lineTo(0.05, 0.45);
        boltShape.closePath();
        const bolt = new THREE.Mesh(
          trackG(new THREE.ExtrudeGeometry(boltShape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06 })),
          mkStd('#E0F2FE', 0.1, 0.7, '#38BDF8', 0.95)
        );
        group.add(bolt);
        const rings = addExpandingRings('#38BDF8', 4);
        const burst = addSparkleRingBurst(42, 5.2, 'sparkle', ['#E0F2FE', '#38BDF8', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.14));
          const exit = tNorm > 0.74 ? Math.max(0, 1 - (tNorm - 0.74) / 0.26) : 1;
          const flicker = 0.85 + Math.sin(elapsed * 48) * 0.15;
          bolt.scale.setScalar(enter * exit * flicker);
          bolt.rotation.y = Math.sin(elapsed * 4) * 0.45;
          rings(tNorm);
          burst(tNorm, elapsed);
        };
        break;
      }

      // #38 سحب ناعمة
      case 'clouds': {
        const mkCloud = (cx: number, cy: number, sc: number) => {
          const cg = new THREE.Group();
          const mat = mkStd('#F8FAFC', 0.88, 0.02);
          const geo = trackG(new THREE.SphereGeometry(0.72, segs, segs));
          [[-1.0, 0, 0.8], [-0.3, 0.36, 1.05], [0.45, 0.28, 0.95], [1.05, -0.04, 0.72]].forEach(([x, y, s]) => {
            const m = new THREE.Mesh(geo, mat);
            m.position.set(x, y, 0);
            m.scale.setScalar(s);
            cg.add(m);
          });
          cg.position.set(cx, cy, 0);
          cg.scale.setScalar(sc);
          return cg;
        };
        const cA = mkCloud(-2.1, 0.85, 1.05);
        const cB = mkCloud(1.9, -0.45, 0.95);
        const cC = mkCloud(0.2, 1.45, 0.75);
        group.add(cA, cB, cC);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.24));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          cA.position.x = -2.4 + tNorm * 1.4;
          cB.position.x = 2.2 - tNorm * 1.4;
          cC.position.x = -0.3 + Math.sin(elapsed * 1.2) * 0.8;
          cA.scale.setScalar(enter * exit * 1.05);
          cB.scale.setScalar(enter * exit * 0.95);
          cC.scale.setScalar(enter * exit * 0.75);
        };
        break;
      }

      // #39 شهب ومذنبات
      case 'comet': {
        const hero = new THREE.Group();
        const head = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.62, segs, segs)), mkStd('#E0F2FE', 0.1, 0.5, '#38BDF8', 0.95));
        const tail = new THREE.Mesh(
          trackG(new THREE.ConeGeometry(0.55, 4.6, segs, 1, true)),
          trackM(new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }))
        );
        tail.rotation.z = Math.PI / 2;
        tail.position.x = -2.4;
        hero.add(head, tail);
        hero.rotation.z = 0.42;
        group.add(hero);
        const burst = addSparkleRingBurst(46, 5.4, 'sparkle', ['#FFFFFF', '#E0F2FE', '#38BDF8']);
        onUpdate = (tNorm, elapsed) => {
          const p = easeOutCubic(tNorm);
          hero.position.set(7.5 - p * 15, 4.2 - p * 8.4, 0);
          burst(tNorm, elapsed);
        };
        break;
      }

      // #40 كواكب تدور (زحل + الأرض + القمر)
      case 'planet': {
        const hero = new THREE.Group();
        const saturn = new THREE.Group();
        const sBody = new THREE.Mesh(trackG(new THREE.SphereGeometry(1.18, segs + 6, segs + 6)), mkStd('#D97706', 0.45, 0.12, '#B45309', 0.08));
        const r1 = new THREE.Mesh(trackG(new THREE.RingGeometry(1.48, 2.15, segs * 2)), trackM(new THREE.MeshStandardMaterial({ color: '#FDE68A', side: THREE.DoubleSide, roughness: 0.4, transparent: true, opacity: 0.9 })));
        r1.rotation.x = Math.PI * 0.4;
        saturn.add(sBody, r1);
        saturn.position.set(-1.35, 0.1, 0);
        saturn.rotation.z = 0.25;

        const earth = new THREE.Mesh(
          trackG(new THREE.SphereGeometry(0.95, segs + 6, segs + 6)),
          trackM(new THREE.MeshStandardMaterial({ map: makeEarthTex(), roughness: 0.5, metalness: 0.08 }))
        );
        earth.position.set(1.65, -0.15, 0.4);
        const moon = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.28, segs, segs)), mkStd('#CBD5E1', 0.72, 0.05));
        hero.add(saturn, earth, moon);
        group.add(hero);
        const burst = addSparkleRingBurst(38, 5.2, 'star', ['#FDE047', '#38BDF8', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit * 0.98);
          hero.rotation.y = elapsed * 0.55;
          earth.rotation.y = elapsed * 1.4;
          moon.position.set(1.65 + Math.cos(elapsed * 2.5) * 1.38, -0.15 + Math.sin(elapsed * 2.5) * 0.35, 0.4 + Math.sin(elapsed * 2.5) * 1.38);
          burst(tNorm, elapsed);
        };
        break;
      }

      // #41 أسماك ملونة (سمكة المهرج البرتقالية البيضاء + سمكة صفراء مخططة)
      case 'fish': {
        const mkFish = (bodyHex: string, stripeHex: string, sc: number) => {
          const fg = new THREE.Group();
          const b = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.68, segs, segs)), mkPhys(bodyHex, 0.16, 0.12, 0.9));
          b.scale.set(1.38, 0.85, 0.52);
          const st = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.56, 0.56, 0.22, 12)), mkStd(stripeHex, 0.35, 0.05));
          st.rotation.z = Math.PI / 2;
          st.scale.set(0.75, 1.0, 0.68);
          const tail = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.58, 0.75, 6)), mkPhys(bodyHex, 0.2, 0.1, 0.7));
          tail.rotation.z = -Math.PI / 2;
          tail.scale.set(1, 1, 0.28);
          tail.position.x = -1.08;
          const eye = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.11, 8, 8)), mkStd('#0F172A', 0.1, 0.2));
          eye.position.set(0.62, 0.16, 0.24);
          fg.add(b, st, tail, eye);
          fg.scale.setScalar(sc);
          return { fg, tail };
        };
        const f1 = mkFish('#F97316', '#FFFFFF', 1.1);
        const f2 = mkFish('#FACC15', '#0F172A', 0.85);
        const f3 = mkFish('#38BDF8', '#FFFFFF', 0.75);
        group.add(f1.fg, f2.fg, f3.fg);
        const bubbles = addSparkleRingBurst(24, 4.2, 'glint', ['#BAE6FD', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          const move = -7.5 + tNorm * 15;
          f1.fg.position.set(move, Math.sin(elapsed * 2.8) * 0.55 - 0.1, 0.4);
          f2.fg.position.set(-move * 0.85, Math.cos(elapsed * 2.4) * 0.6 + 1.0, -0.5);
          f2.fg.rotation.y = Math.PI;
          f3.fg.position.set(move * 0.78 - 1.2, -1.2 + Math.sin(elapsed * 3.2) * 0.35, 0.1);
          f1.tail.rotation.y = Math.sin(elapsed * 14) * 0.45;
          f2.tail.rotation.y = Math.cos(elapsed * 14) * 0.45;
          f3.tail.rotation.y = Math.sin(elapsed * 16) * 0.45;
          bubbles(tNorm, elapsed);
        };
        break;
      }

      // #42 قوارب ورقية (أبيض، نعناعي، وردي)
      case 'paperBoat': {
        const mkBoat = (hex: string, xPos: number, yPos: number, sc: number) => {
          const bg = new THREE.Group();
          const mat = mkStd(hex, 0.65, 0.04);
          const hull = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.15, 0.62, 0.56, 4)), mat);
          hull.rotation.y = Math.PI / 4;
          hull.scale.set(1.35, 1, 0.62);
          const sail = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.62, 1.05, 4)), mat);
          sail.rotation.y = Math.PI / 4;
          sail.position.y = 0.65;
          sail.scale.set(0.95, 1, 0.48);
          bg.add(hull, sail);
          bg.position.set(xPos, yPos, 0);
          bg.scale.setScalar(sc);
          return bg;
        };
        const b1 = mkBoat('#FFFFFF', 0, -0.25, 1.15);
        const b2 = mkBoat('#6EE7B7', -1.85, 0.55, 0.85);
        const b3 = mkBoat('#FDA4AF', 1.85, 0.55, 0.85);
        group.add(b1, b2, b3);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          [b1, b2, b3].forEach((b, i) => {
            const baseSc = i === 0 ? 1.15 : 0.85;
            b.scale.setScalar(enter * exit * baseSc);
            b.rotation.z = Math.sin(elapsed * 2.8 + i * 1.4) * 0.14;
            b.rotation.y = Math.sin(elapsed * 1.4 + i) * 0.35 + (tNorm * 0.6);
            b.position.y = (i === 0 ? -0.25 : 0.55) + Math.sin(elapsed * 3.1 + i) * 0.22;
          });
        };
        break;
      }

      // #43 سيارات سباق (حمراء رياضية لامعة)
      case 'car': {
        const makeCar = (hex: string) => {
          const c = new THREE.Group();
          const paint = mkPhys(hex, 0.14, 0.52, 0.95);
          const wheelMat = mkStd('#0F172A', 0.85, 0.1);
          const rimMat = mkStd('#E2E8F0', 0.15, 0.95);
          const glass = mkPhys('#38BDF8', 0.06, 0.2, 1);
          const chassis = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.8, 0.54, 1.32)), paint);
          const cabin = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.32, 0.48, 1.08)), glass);
          cabin.position.set(-0.18, 0.44, 0);
          const spoiler = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.32, 0.1, 1.38)), paint);
          spoiler.position.set(-1.26, 0.62, 0);
          const wheelGeo = trackG(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14));
          const rimGeo = trackG(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 8));
          [[-0.86, -0.22, 0.68], [0.86, -0.22, 0.68], [-0.86, -0.22, -0.68], [0.86, -0.22, -0.68]].forEach(([wx, wy, wz]) => {
            const w = new THREE.Mesh(wheelGeo, wheelMat);
            w.rotation.x = Math.PI / 2;
            w.position.set(wx, wy, wz);
            const r = new THREE.Mesh(rimGeo, rimMat);
            r.rotation.x = Math.PI / 2;
            r.position.set(wx, wy, wz);
            c.add(w, r);
          });
          c.add(chassis, cabin, spoiler);
          return c;
        };
        const car1 = makeCar('#EF4444');
        const car2 = makeCar('#0EA5E9');
        car1.position.set(-8, -0.7, 0.8);
        car2.position.set(8, 0.8, -0.6);
        car2.rotation.y = Math.PI;
        group.add(car1, car2);
        const burst = addInstancedConfetti(36, ['#FACC15', '#EF4444', '#0EA5E9', '#FFFFFF']);
        onUpdate = (tNorm, elapsed) => {
          car1.position.x = -9 + tNorm * 18;
          car1.position.y = -0.8 + Math.sin(elapsed * 22) * 0.05;
          car2.position.x = 9 - tNorm * 18;
          car2.position.y = 0.85 + Math.cos(elapsed * 22) * 0.05;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #44 قطار البهجة (قاطرة بخارية ملونة: أزرق + أحمر + أصفر + أخضر)
      case 'train': {
        const train = new THREE.Group();
        const blue = mkPhys('#2563EB', 0.2, 0.22, 0.85);
        const red = mkPhys('#EF4444', 0.22, 0.2, 0.85);
        const yellow = mkPhys('#FACC15', 0.22, 0.15, 0.85);
        const green = mkPhys('#22C55E', 0.24, 0.18, 0.8);

        const boiler = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.55, 0.55, 1.8, segs)), blue);
        boiler.rotation.z = Math.PI / 2;
        boiler.position.set(0.75, 0.2, 0);
        const cab = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.15, 1.35, 1.15)), yellow);
        cab.position.set(-0.65, 0.45, 0);
        const roof = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.32, 0.16, 1.32)), red);
        roof.position.set(-0.65, 1.18, 0);
        const stack = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.24, 0.16, 0.72, 10)), red);
        stack.position.set(1.25, 0.92, 0);
        const tender = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.35, 0.95, 1.08)), green);
        tender.position.set(-2.15, 0.18, 0);
        const puffGeo = trackG(new THREE.SphereGeometry(0.32, 10, 10));
        const puffMat = mkStd('#FFFFFF', 0.9, 0.02);
        const puffs = [0, 1, 2].map((i) => {
          const p = new THREE.Mesh(puffGeo, puffMat);
          p.position.set(1.25 - i * 0.48, 1.55 + i * 0.36, 0);
          p.scale.setScalar(0.75 + i * 0.22);
          train.add(p);
          return p;
        });
        const wGeo = trackG(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 12));
        wGeo.rotateX(Math.PI / 2);
        [1.15, 0.15, -0.7, -1.75, -2.55].forEach((wx) => {
          [-0.6, 0.6].forEach((wz) => {
            const w = new THREE.Mesh(wGeo, red);
            w.position.set(wx, -0.35, wz);
            train.add(w);
          });
        });
        train.add(boiler, cab, roof, stack, tender);
        group.add(train);
        onUpdate = (tNorm, elapsed) => {
          train.position.set(-8.5 + tNorm * 17, Math.sin(elapsed * 16) * 0.06 - 0.15, 0);
          puffs.forEach((p, i) => {
            p.position.y = 1.55 + i * 0.36 + Math.sin(elapsed * 8 + i) * 0.14;
          });
        };
        break;
      }

      // #45 طائرات ورقية
      case 'kites': {
        const mkKite = (cA: string, cB: string, ox: number, oy: number) => {
          const kg = new THREE.Group();
          const s1 = new THREE.Shape();
          s1.moveTo(0, 1.05);
          s1.lineTo(0.75, 0.1);
          s1.lineTo(0, -1.05);
          s1.lineTo(-0.75, 0.1);
          s1.closePath();
          const body = new THREE.Mesh(trackG(new THREE.ShapeGeometry(s1)), mkStd(cA, 0.45, 0.05));
          (body.material as THREE.Material).side = THREE.DoubleSide;
          const tailCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, -1.05, 0),
            new THREE.Vector3(-0.22, -1.65, 0.1),
            new THREE.Vector3(0.24, -2.25, -0.1),
          ]);
          const tail = new THREE.Mesh(trackG(new THREE.TubeGeometry(tailCurve, 12, 0.03, 5, false)), mkStd(cB, 0.4, 0.05));
          kg.add(body, tail);
          kg.position.set(ox, oy, 0);
          return kg;
        };
        const k1 = mkKite('#EF4444', '#FACC15', -1.8, 0.4);
        const k2 = mkKite('#06B6D4', '#EF4444', 0.2, 1.0);
        const k3 = mkKite('#FACC15', '#A855F7', 2.0, 0.1);
        group.add(k1, k2, k3);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          [k1, k2, k3].forEach((k, i) => {
            k.scale.setScalar(enter * exit);
            k.position.y = (i === 1 ? 1.0 : i === 0 ? 0.4 : 0.1) + Math.sin(elapsed * 2.6 + i) * 0.45;
            k.rotation.z = Math.sin(elapsed * 3.1 + i) * 0.22;
            k.rotation.y = Math.sin(elapsed * 1.8 + i) * 0.4;
          });
        };
        break;
      }

      // #46 نوتات موسيقية (ذهبية متلألئة)
      case 'music': {
        const n = cnt(36);
        const geo = trackG(new THREE.PlaneGeometry(0.9, 0.9));
        const mat = mkSpriteMat('note', '#FACC15', 0.95, false);
        const mesh = new THREE.InstancedMesh(geo, mat, n);
        mesh.frustumCulled = false;
        const pCols = ['#FDE047', '#FACC15', '#F59E0B', '#FFFFFF'].map((c) => new THREE.Color(c));
        const states: ParticleState[] = [];
        for (let i = 0; i < n; i++) {
          states.push({
            x: (Math.random() - 0.5) * 10, y: -3.2 - Math.random() * 2, z: (Math.random() - 0.5) * 3.5,
            vx: 0, vy: 2.8 + Math.random() * 1.9, vz: 0,
            rx: 0, ry: 0, rz: (Math.random() - 0.5) * 0.4, vrx: 0, vry: 0, vrz: (Math.random() - 0.5) * 1.4,
            scale: 0.7 + Math.random() * 0.7, phase: Math.random() * Math.PI * 2, delay: Math.random() * 0.35,
            colorIdx: i % pCols.length, radius: 0, angle: 0,
          });
          mesh.setColorAt(i, pCols[i % pCols.length]);
        }
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        group.add(mesh);
        onUpdate = (tNorm, elapsed) => {
          const fade = tNorm > 0.8 ? Math.max(0, 1 - (tNorm - 0.8) / 0.2) : 1;
          for (let i = 0; i < n; i++) {
            const s = states[i];
            const t = Math.max(0, elapsed - s.delay);
            _dummy.position.set(s.x + Math.sin(t * 3 + s.phase) * 0.65, s.y + s.vy * t, s.z);
            _dummy.rotation.set(0, 0, s.rz + Math.sin(t * 3 + s.phase) * 0.2);
            _dummy.scale.setScalar(s.scale * fade);
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        };
        break;
      }

      // #47 آلات إيقاع (طبل أحمر وكريمي + عصي + ماراكاس خضراء وحمراء)
      case 'drum': {
        const hero = new THREE.Group();
        const drum = new THREE.Group();
        const shell = mkPhys('#DC2626', 0.26, 0.22, 0.75);
        const gold = mkStd('#FACC15', 0.18, 0.92);
        const head = mkStd('#FEF3C7', 0.72, 0.02);
        const body = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.15, 1.15, 1.05, segs + 8)), shell);
        const topHead = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.17, 1.17, 0.08, segs + 8)), head);
        topHead.position.y = 0.55;
        const rim = new THREE.Mesh(trackG(new THREE.TorusGeometry(1.18, 0.075, 8, segs + 8)), gold);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.55;
        const stickGeo = trackG(new THREE.CylinderGeometry(0.05, 0.055, 1.8, 8));
        const st1 = new THREE.Mesh(stickGeo, mkStd('#D97706', 0.45, 0.1));
        st1.position.set(-0.48, 1.08, 0.3);
        st1.rotation.z = -0.88;
        const st2 = new THREE.Mesh(stickGeo, mkStd('#D97706', 0.45, 0.1));
        st2.position.set(0.48, 1.08, 0.3);
        st2.rotation.z = 0.88;
        drum.add(body, topHead, rim, st1, st2);
        drum.position.set(-0.9, -0.25, 0);
        drum.rotation.x = 0.36;

        const mkMaraca = (hex: string, mx: number, rz: number) => {
          const mg = new THREE.Group();
          const bulb = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.42, 12, 12)), mkPhys(hex, 0.22, 0.1, 0.85));
          bulb.scale.set(1, 1.25, 1);
          const handle = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 8)), mkStd('#B45309', 0.5, 0.08));
          handle.position.y = -0.78;
          mg.add(bulb, handle);
          mg.position.set(mx, 0.25, 0.2);
          mg.rotation.z = rz;
          return mg;
        };
        const m1 = mkMaraca('#10B981', 1.1, 0.28);
        const m2 = mkMaraca('#EF4444', 1.95, -0.28);
        hero.add(drum, m1, m2);
        group.add(hero);
        const rings = addExpandingRings('#FACC15', 3);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          const beat = Math.abs(Math.sin(elapsed * 12));
          drum.scale.setScalar(1 + beat * 0.08);
          m1.rotation.z = 0.28 + Math.sin(elapsed * 16) * 0.32;
          m2.rotation.z = -0.28 - Math.sin(elapsed * 16) * 0.32;
          rings(tNorm);
        };
        break;
      }

      // #48 ألوان مائية (باليت خشبي بنقاط ألوان زاهية وفرشاة رسم)
      case 'watercolors': {
        const hero = new THREE.Group();
        const wood = mkStd('#D6B588', 0.6, 0.05);
        const palette = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.75, 1.75, 0.18, segs + 8)), wood);
        palette.rotation.x = Math.PI / 2;
        palette.scale.set(1.18, 1, 0.92);
        hero.add(palette);
        const daubCols = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#A855F7', '#EC4899'];
        const dGeo = trackG(new THREE.SphereGeometry(0.28, 10, 10));
        dGeo.scale(1, 1, 0.38);
        daubCols.forEach((hex, i) => {
          const a = (i / daubCols.length) * Math.PI * 1.75 + 0.3;
          const d = new THREE.Mesh(dGeo, mkPhys(hex, 0.12, 0.05, 0.95));
          d.position.set(Math.cos(a) * 1.2, Math.sin(a) * 1.0, 0.12);
          hero.add(d);
        });
        const brush = new THREE.Group();
        const bHandle = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.06, 0.09, 2.8, 8)), mkStd('#78350F', 0.45, 0.1));
        const bTip = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.16, 0.45, 8)), mkStd('#3B82F6', 0.6, 0.05));
        bTip.position.y = 1.55;
        brush.add(bHandle, bTip);
        brush.position.set(0.65, 0.15, 0.55);
        brush.rotation.z = -0.58;
        hero.add(brush);
        group.add(hero);
        const burst = addSparkleRingBurst(32, 4.8, 'sparkle', daubCols);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          hero.rotation.y = elapsed * 0.85;
          brush.rotation.z = -0.58 + Math.sin(elapsed * 4.5) * 0.18;
          burst(tNorm, elapsed);
        };
        break;
      }

      // #49 حلوى ملونة (مصاصة قوس قزح حلزونية + مصاصة وردية)
      case 'candy': {
        const hero = new THREE.Group();
        const stickGeo = trackG(new THREE.CylinderGeometry(0.07, 0.07, 2.1, 8));
        const white = mkStd('#FFFFFF', 0.35, 0.08);
        const l1 = new THREE.Group();
        const disc1 = new THREE.Mesh(
          trackG(new THREE.CylinderGeometry(0.95, 0.95, 0.24, segs + 8)),
          trackM(new THREE.MeshPhysicalMaterial({ map: makeLollipopTex(), roughness: 0.1, clearcoat: 1.0 }))
        );
        disc1.rotation.x = Math.PI / 2;
        const st1 = new THREE.Mesh(stickGeo, white);
        st1.position.y = -1.65;
        l1.add(disc1, st1);
        l1.position.set(-0.95, 0.4, 0);
        l1.rotation.z = 0.22;

        const l2 = new THREE.Group();
        const ball = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.68, segs, segs)), mkPhys('#EC4899', 0.08, 0.08, 1.0));
        const st2 = new THREE.Mesh(stickGeo, white);
        st2.position.y = -1.35;
        l2.add(ball, st2);
        l2.position.set(1.0, 0.25, 0.3);
        l2.rotation.z = -0.25;

        hero.add(l1, l2);
        group.add(hero);
        const confetti = addInstancedConfetti(42, ['#EC4899', '#FACC15', '#38BDF8', '#22C55E', '#A855F7']);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.22));
          const exit = tNorm > 0.78 ? Math.max(0, 1 - (tNorm - 0.78) / 0.22) : 1;
          hero.scale.setScalar(enter * exit);
          l1.rotation.y = elapsed * 2.2;
          l2.rotation.y = -elapsed * 1.9;
          hero.position.y = Math.sin(elapsed * 3.2) * 0.2;
          confetti(tNorm, elapsed);
        };
        break;
      }

      // #50 انفجار بريق سحري (انفجار ضوئي ذهبي متوهج بـ 360°)
      case 'magicBurst': {
        const core = new THREE.Mesh(
          trackG(new THREE.OctahedronGeometry(0.85, 1)),
          mkStd('#FFFFFF', 0.08, 0.6, '#FDE047', 1.2)
        );
        group.add(core);
        const rayBurst = addSparkleRingBurst(68, 5.8, 'sparkle', ['#FFFFFF', '#FEF08A', '#FACC15', '#F59E0B']);
        const starBurst = addSparkleRingBurst(32, 4.8, 'star', ['#FDE047', '#FFFFFF']);
        const rings = addExpandingRings('#FDE047', 4);
        onUpdate = (tNorm, elapsed) => {
          const enter = easeOutBack(clamp01(tNorm / 0.16));
          const exit = tNorm > 0.72 ? Math.max(0, 1 - (tNorm - 0.72) / 0.28) : 1;
          core.scale.setScalar(enter * exit * (1 + Math.sin(elapsed * 18) * 0.14));
          core.rotation.set(elapsed * 2.2, elapsed * 3.1, 0);
          rayBurst(tNorm, elapsed);
          starBurst(tNorm, elapsed);
          rings(tNorm);
        };
        break;
      }
    }

    this.scene.add(group);
    recordCachedEffectId(id);

    this.activeRun = {
      id,
      meta,
      group,
      durationSec: Math.min(4.0, Math.max(2.2, meta.durationMs / 1000)),
      elapsed: 0,
      onUpdate,
      onDone,
      ownedGeometries,
      ownedMaterials,
      ownedTextures,
    };

    this.lastTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  private scheduleNextFrame(): void {
    if (this.disposed || !this.activeRun) return;
    if (this.isSoftwareGl) {
      this.timerId = window.setTimeout(() => this.tick(), 32);
    } else {
      this.rafId = window.requestAnimationFrame(() => this.tick());
    }
  }

  private afterDrawSoftware(cb: () => void): void {
    if (this.disposed || !this.activeRun) return;
    try {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (this.disposed || !this.activeRun) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            this.timerId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            this.timerId = window.setTimeout(cb, 45);
          }
        };
        this.timerId = window.setTimeout(poll, 6);
        return;
      }
    } catch {
      // fall through
    }
    this.timerId = window.setTimeout(cb, 45);
  }

  private tick(): void {
    if (this.disposed || !this.activeRun) return;
    const now = performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - this.lastTimeMs) / 1000));
    this.lastTimeMs = now;

    const run = this.activeRun;
    run.elapsed += dt;
    const tNorm = clamp01(run.elapsed / run.durationSec);

    try {
      run.onUpdate(tNorm, run.elapsed, dt);
      if (this.currentQuality !== 'low') {
        this.camera.position.x = Math.sin(tNorm * Math.PI * 2) * 0.25;
        this.camera.lookAt(0, 0, 0);
      } else {
        this.camera.position.x = 0;
      }
      this.renderer.render(this.scene, this.camera);
    } catch {
      // Keep board interactive even if a WebGL call throws
    }

    if (run.elapsed >= run.durationSec) {
      const cb = run.onDone;
      this.stop();
      cb?.();
      return;
    }

    if (this.isSoftwareGl) {
      this.afterDrawSoftware(() => this.tick());
    } else {
      this.rafId = window.requestAnimationFrame(() => this.tick());
    }
  }

  public getDebugVectorHelper(): THREE.Vector3 {
    return _vec3;
  }
}
