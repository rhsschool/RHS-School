export interface OptimizedMediaResult {
  dataUrl: string;
  width: number;
  height: number;
}

export interface OptimizeImageOptions {
  maxDimension?: number;
  quality?: number;
  preserveTransparency?: boolean;
}

let cachedWebpSupport: boolean | null = null;

export function supportsWebpEncoding(): boolean {
  if (cachedWebpSupport !== null) return cachedWebpSupport;
  try {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    cachedWebpSupport = c.toDataURL('image/webp', 0.9).startsWith('data:image/webp');
  } catch {
    cachedWebpSupport = false;
  }
  return cachedWebpSupport;
}

export function encodeCanvasSharpLightweight(
  canvas: HTMLCanvasElement,
  opts: { hasAlpha?: boolean; quality?: number } = {}
): string {
  const { hasAlpha = false, quality = hasAlpha ? 0.92 : 0.9 } = opts;
  if (supportsWebpEncoding()) {
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp')) return webp;
  }
  if (hasAlpha) {
    return canvas.toDataURL('image/png');
  }
  return canvas.toDataURL('image/jpeg', Math.max(0.86, quality));
}

function detectCanvasHasTransparency(img: HTMLImageElement): boolean {
  try {
    const sample = document.createElement('canvas');
    sample.width = 48;
    sample.height = 48;
    const sCtx = sample.getContext('2d');
    if (!sCtx) return false;
    sCtx.clearRect(0, 0, 48, 48);
    sCtx.drawImage(img, 0, 0, 48, 48);
    const data = sCtx.getImageData(0, 0, 48, 48).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 250) return true;
    }
    return false;
  } catch {
    return true;
  }
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src) && typeof window !== 'undefined') {
      try {
        if (new URL(src, window.location.href).origin !== window.location.origin) {
          img.crossOrigin = 'anonymous';
        }
      } catch {
        // Skip crossOrigin for unparseable URLs
      }
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Optimizes an uploaded or pasted image File/Blob:
 * - Preserves SVG vectors losslessly as-is
 * - Scales oversized photos cleanly down to maxDimension (default 2048px) with high-quality resampling
 * - Preserves alpha transparency when actually present, otherwise encodes compact high-clarity WebP/JPEG
 * - Uses ObjectURL for fast decoding without intermediate base64 memory spikes
 */
export async function optimizeImageBlob(
  blob: Blob,
  opts: OptimizeImageOptions = {}
): Promise<OptimizedMediaResult> {
  const { maxDimension = 2048, quality = 0.91, preserveTransparency = true } = opts;

  if (blob.type === 'image/svg+xml') {
    const dataUrl = await readBlobAsDataUrl(blob);
    const img = await loadImageElement(dataUrl);
    return {
      dataUrl,
      width: Math.max(1, img.naturalWidth || img.width || 400),
      height: Math.max(1, img.naturalHeight || img.height || 400),
    };
  }

  const objUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImageElement(objUrl);
    const srcW = Math.max(1, img.naturalWidth || img.width);
    const srcH = Math.max(1, img.naturalHeight || img.height);
    const maxSrcDim = Math.max(srcW, srcH);
    const scale = maxSrcDim > maxDimension ? maxDimension / maxSrcDim : 1;
    const outW = Math.max(1, Math.round(srcW * scale));
    const outH = Math.max(1, Math.round(srcH * scale));

    // If small already and webp/png/jpeg is small (< 240 KB), keep original data URL directly to preserve exact crisp bytes
    if (scale === 1 && blob.size > 0 && blob.size <= 240 * 1024 && blob.type !== 'image/bmp') {
      const originalUrl = await readBlobAsDataUrl(blob);
      return { dataUrl: originalUrl, width: outW, height: outH };
    }

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const fallbackUrl = await readBlobAsDataUrl(blob);
      return { dataUrl: fallbackUrl, width: srcW, height: srcH };
    }

    const hasAlpha =
      preserveTransparency &&
      blob.type !== 'image/jpeg' &&
      blob.type !== 'image/jpg' &&
      detectCanvasHasTransparency(img);

    if (!hasAlpha) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, outW, outH);

    const dataUrl = encodeCanvasSharpLightweight(canvas, { hasAlpha, quality });
    return { dataUrl, width: outW, height: outH };
  } finally {
    URL.revokeObjectURL(objUrl);
  }
}

/**
 * Computes an adaptive high-definition scale for PDF.js rendering so text,
 * equations, and Arabic diacritics remain crisp even when zoomed in on the board.
 */
export function computeSharpPdfScale(
  baseWidth: number,
  baseHeight: number,
  targetLongEdgePx = 2050,
  minScale = 1.9,
  maxScale = 2.6
): number {
  const longest = Math.max(baseWidth, baseHeight, 1);
  const ideal = targetLongEdgePx / longest;
  return Number(Math.min(maxScale, Math.max(minScale, ideal)).toFixed(2));
}

export function getImageFormatFromDataUrl(dataUrl: string): 'WEBP' | 'JPEG' | 'PNG' {
  if (dataUrl.startsWith('data:image/webp')) return 'WEBP';
  if (dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) return 'JPEG';
  return 'PNG';
}
