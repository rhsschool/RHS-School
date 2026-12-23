import {
  CustomAvatarSettings,
  DEFAULT_CUSTOM_AVATAR_SETTINGS,
} from '../data/cameraBackgrounds';

export interface AvatarCropOptions {
  zoom: number; // 1.0..2.8
  panX: number; // -0.5..0.5
  panY: number; // -0.5..0.5
  removeBg: boolean;
  edgeFeather: number; // 0..8
  outputSize?: number; // default 360
}

/**
 * Crops an uploaded image into a compact portrait cutout canvas, optionally removing
 * uniform outer background pixels (light/white/studio/solid edge color) via border
 * flood-fill and applying a soft feathered edge for clean live puppet rendering.
 */
export function processCustomAvatarImage(
  img: HTMLImageElement,
  opts: AvatarCropOptions
): string {
  const size = Math.max(240, Math.min(480, opts.outputSize ?? 360));
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';

  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const baseSide = Math.min(iw, ih);
  const zoom = Math.max(1, Math.min(2.8, Number.isFinite(opts.zoom) ? opts.zoom : 1));
  const cropSide = baseSide / zoom;
  const maxShiftX = Math.max(0, (iw - cropSide) * 0.5);
  const maxShiftY = Math.max(0, (ih - cropSide) * 0.5);
  const cx = iw * 0.5 + (Number.isFinite(opts.panX) ? Math.max(-0.5, Math.min(0.5, opts.panX)) : 0) * Math.max(baseSide * 0.45, maxShiftX * 2);
  const cy = ih * 0.5 + (Number.isFinite(opts.panY) ? Math.max(-0.5, Math.min(0.5, opts.panY)) : 0) * Math.max(baseSide * 0.45, maxShiftY * 2);
  const sx = Math.max(0, Math.min(iw - cropSide, cx - cropSide * 0.5));
  const sy = Math.max(0, Math.min(ih - cropSide, cy - cropSide * 0.5));

  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);

  if (opts.removeBg) {
    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;

    // Estimate dominant border background color from 4 corners + edge midpoints
    const samples: Array<[number, number, number]> = [];
    const pts = [
      [2, 2],
      [size - 3, 2],
      [2, size - 3],
      [size - 3, size - 3],
      [Math.floor(size * 0.5), 2],
      [2, Math.floor(size * 0.4)],
      [size - 3, Math.floor(size * 0.4)],
    ];
    for (const [px, py] of pts) {
      const i = (py * size + px) * 4;
      if (d[i + 3] > 200) {
        samples.push([d[i], d[i + 1], d[i + 2]]);
      }
    }

    if (samples.length >= 2) {
      const refR = samples.reduce((s, p) => s + p[0], 0) / samples.length;
      const refG = samples.reduce((s, p) => s + p[1], 0) / samples.length;
      const refB = samples.reduce((s, p) => s + p[2], 0) / samples.length;

      const isBgPixel = (idx: number): boolean => {
        const a = d[idx + 3];
        if (a < 24) return true;
        const dr = d[idx] - refR;
        const dg = d[idx + 1] - refG;
        const db = d[idx + 2] - refB;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        return dist < 44;
      };

      const visited = new Uint8Array(size * size);
      const stack: number[] = [];

      const pushIfBg = (x: number, y: number) => {
        if (x < 0 || x >= size || y < 0 || y >= size) return;
        const p = y * size + x;
        if (visited[p]) return;
        if (!isBgPixel(p * 4)) return;
        visited[p] = 1;
        stack.push(p);
      };

      for (let x = 0; x < size; x++) {
        pushIfBg(x, 0);
        pushIfBg(x, size - 1);
      }
      for (let y = 0; y < size; y++) {
        pushIfBg(0, y);
        pushIfBg(size - 1, y);
      }

      while (stack.length > 0) {
        const p = stack.pop()!;
        const x = p % size;
        const y = (p - x) / size;
        d[p * 4 + 3] = 0;
        if (x > 0) pushIfBg(x - 1, y);
        if (x < size - 1) pushIfBg(x + 1, y);
        if (y > 0) pushIfBg(x, y - 1);
        if (y < size - 1) pushIfBg(x, y + 1);
      }

      // Soft anti-aliased edge feathering along removed border
      const featherPasses = Math.max(0, Math.min(3, Math.round((opts.edgeFeather ?? 3) / 3)));
      for (let pass = 0; pass < featherPasses; pass++) {
        const alphaCopy = new Uint8ClampedArray(size * size);
        for (let i = 0; i < size * size; i++) alphaCopy[i] = d[i * 4 + 3];
        for (let y = 1; y < size - 1; y++) {
          for (let x = 1; x < size - 1; x++) {
            const p = y * size + x;
            const a = alphaCopy[p];
            if (a === 0) continue;
            const minN = Math.min(
              alphaCopy[p - 1],
              alphaCopy[p + 1],
              alphaCopy[p - size],
              alphaCopy[p + size]
            );
            if (minN < 180) {
              const avg =
                (a * 2 +
                  alphaCopy[p - 1] +
                  alphaCopy[p + 1] +
                  alphaCopy[p - size] +
                  alphaCopy[p + size]) /
                6;
              d[p * 4 + 3] = Math.round(avg * 0.85);
            }
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }
  } else if (opts.edgeFeather > 0) {
    // Clean circular/rounded vignette feather so square photos blend organically
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    const f = Math.max(2, opts.edgeFeather * 2.5);
    const g = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.5 - f * 2.4,
      size * 0.5,
      size * 0.5,
      size * 0.5
    );
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
  }

  try {
    return canvas.toDataURL('image/webp', 0.84);
  } catch {
    return canvas.toDataURL('image/png');
  }
}

export function buildDefaultCustomSettingsFromHints(
  hints?: Partial<Pick<CustomAvatarSettings, 'eyeY' | 'eyeSpacing' | 'mouthY'>>
): CustomAvatarSettings {
  return {
    ...DEFAULT_CUSTOM_AVATAR_SETTINGS,
    eyeY:
      typeof hints?.eyeY === 'number' && Number.isFinite(hints.eyeY)
        ? Math.max(0.26, Math.min(0.56, hints.eyeY))
        : DEFAULT_CUSTOM_AVATAR_SETTINGS.eyeY,
    eyeSpacing:
      typeof hints?.eyeSpacing === 'number' && Number.isFinite(hints.eyeSpacing)
        ? Math.max(0.13, Math.min(0.34, hints.eyeSpacing))
        : DEFAULT_CUSTOM_AVATAR_SETTINGS.eyeSpacing,
    mouthY:
      typeof hints?.mouthY === 'number' && Number.isFinite(hints.mouthY)
        ? Math.max(0.48, Math.min(0.84, hints.mouthY))
        : DEFAULT_CUSTOM_AVATAR_SETTINGS.mouthY,
  };
}

/**
 * Lightweight Web Audio RMS microphone detector for optional ultra-low-latency
 * lip-sync fallback whenever face landmarks lag momentarily.
 */
export class MicLipSyncEngine {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;
  private timeData: Uint8Array<ArrayBuffer> | null = null;
  private smoothLevel = 0;
  private active = false;

  public isActive(): boolean {
    return this.active;
  }

  public async start(): Promise<boolean> {
    if (this.active) return true;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.45;
      source.connect(analyser);

      this.stream = stream;
      this.audioCtx = ctx;
      this.analyser = analyser;
      this.timeData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      this.active = true;
      return true;
    } catch {
      return false;
    }
  }

  public getMouthLevel(): number {
    if (!this.active || !this.analyser || !this.timeData) return 0;
    try {
      this.analyser.getByteTimeDomainData(this.timeData);
      let sum = 0;
      for (let i = 0; i < this.timeData.length; i++) {
        const v = (this.timeData[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / this.timeData.length);
      const target = Math.max(0, Math.min(1, (rms - 0.02) / 0.16));
      // Asymmetric attack/release for snappy natural speech lip-sync!
      const k = target > this.smoothLevel ? 0.62 : 0.28;
      this.smoothLevel += (target - this.smoothLevel) * k;
      return Number.isFinite(this.smoothLevel) ? this.smoothLevel : 0;
    } catch {
      return 0;
    }
  }

  public stop(): void {
    this.active = false;
    this.smoothLevel = 0;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    this.analyser = null;
    this.timeData = null;
  }
}
