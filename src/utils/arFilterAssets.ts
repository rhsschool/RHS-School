import capImgUrl from '../assets/images/ar_cap_realistic_1797879805744.jpg';
import fedoraImgUrl from '../assets/images/ar_fedora_explorer_1797879806545.jpg';
import wizardImgUrl from '../assets/images/ar_wizard_velvet_1797879807912.jpg';
import turbanImgUrl from '../assets/images/ar_turban_royal_1797879810666.jpg';
import hijabImgUrl from '../assets/images/ar_hijab_emerald_1797879810698.jpg';
import hijabTurkishImgUrl from '../assets/images/ar_hijab_turkish_1797935243709.jpg';
import wigBrownImgUrl from '../assets/images/ar_wig_long_brown_1797879809865.jpg';
import wigCurlyImgUrl from '../assets/images/ar_wig_curly_1797935243340.jpg';
import wigPinkAnimeImgUrl from '../assets/images/ar_wig_pink_anime_1797935256431.jpg';
import bandanaWideImgUrl from '../assets/images/ar_bandana_wide_1797935243057.jpg';
import crownRoyalImgUrl from '../assets/images/ar_crown_royal_1797935242645.jpg';
import tiaraCrystalImgUrl from '../assets/images/ar_tiara_crystal_1797935258175.jpg';

export type PhotorealisticAssetKey =
  | 'cap'
  | 'explorerHat'
  | 'cowboyHat'
  | 'wizardHat'
  | 'turbanRoyal'
  | 'bandana'
  | 'crown'
  | 'royalTiara'
  | 'hijabTurkish'
  | 'hijabEmerald'
  | 'hijabRose'
  | 'hijabNavy'
  | 'wigLongBrown'
  | 'wigBlondeBob'
  | 'wigCurlyAfro'
  | 'wigSilver'
  | 'wigPinkAnime'
  | 'wigRainbow';

export interface ProcessedArAsset {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  // Tight content bounds normalized (0..1)
  left: number;
  right: number;
  top: number;
  bottom: number;
  // Optional detected inner face opening (for hijabs & wigs) normalized (0..1)
  holeCx: number;
  holeCy: number;
  holeRx: number;
  holeRy: number;
  hasHole: boolean;
}

export interface ProceduralTextureSet {
  straw: CanvasPattern | null;
  felt: CanvasPattern | null;
  silk: CanvasPattern | null;
  wool: CanvasPattern | null;
}

type BaseAssetId =
  | 'cap'
  | 'fedora'
  | 'wizard'
  | 'turban'
  | 'bandana'
  | 'crown'
  | 'tiara'
  | 'hijab'
  | 'hijabTurkish'
  | 'wigBrown'
  | 'wigCurly'
  | 'wigPinkAnime';

const BASE_URLS: Record<BaseAssetId, string> = {
  cap: capImgUrl,
  fedora: fedoraImgUrl,
  wizard: wizardImgUrl,
  turban: turbanImgUrl,
  bandana: bandanaWideImgUrl,
  crown: crownRoyalImgUrl,
  tiara: tiaraCrystalImgUrl,
  hijab: hijabImgUrl,
  hijabTurkish: hijabTurkishImgUrl,
  wigBrown: wigBrownImgUrl,
  wigCurly: wigCurlyImgUrl,
  wigPinkAnime: wigPinkAnimeImgUrl,
};

const rawAssetPromises = new Map<string, Promise<ProcessedArAsset | null>>();
const processedAssets = new Map<PhotorealisticAssetKey, ProcessedArAsset>();
const loadingKeys = new Set<PhotorealisticAssetKey>();
let cachedTextures: ProceduralTextureSet | null = null;

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) * 0.5;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

function hueToRgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = clampByte(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    clampByte(hueToRgb(p, q, h + 1 / 3) * 255),
    clampByte(hueToRgb(p, q, h) * 255),
    clampByte(hueToRgb(p, q, h - 1 / 3) * 255),
  ];
}

function isNearWhiteBackground(r: number, g: number, b: number): boolean {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  const spread = maxC - minC;
  // Pure/studio off-white with very low saturation (never eats beige/ivory turban folds!)
  return minC >= 224 && spread <= 22;
}

/**
 * Flood-fills strictly from outer borders (and optional interior seed for hijab opening)
 * so interior white highlights, ivory brocade silk, and stitching remain 100% opaque.
 */
function keyWhiteBackground(
  img: HTMLImageElement,
  options: {
    maxDim: number;
    innerHoleSeed?: [number, number];
    clearEllipticalCap?: { cx: number; cy: number; rx: number; ry: number };
    detectCenterHole?: boolean;
    clearPureWhiteInteriorGaps?: boolean;
  }
): ProcessedArAsset | null {
  if (typeof document === 'undefined') return null;
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.min(1, options.maxDim / Math.max(iw, ih));
  const w = Math.max(64, Math.round(iw * scale));
  const h = Math.max(64, Math.round(ih * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const count = w * h;
  const bg = new Uint8Array(count); // 1 = background removed
  const queue = new Int32Array(count);
  let head = 0;
  let tail = 0;

  const pushIfBg = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = y * w + x;
    if (bg[p]) return;
    const idx = p * 4;
    if (isNearWhiteBackground(data[idx], data[idx + 1], data[idx + 2])) {
      bg[p] = 1;
      queue[tail++] = p;
    }
  };

  // Seed all 4 borders
  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  // Optional center seed for enclosed empty face opening (hijab)
  const holeMask = options.detectCenterHole ? new Uint8Array(count) : null;
  if (options.innerHoleSeed) {
    const sx = Math.round(options.innerHoleSeed[0] * w);
    const sy = Math.round(options.innerHoleSeed[1] * h);
    const startTail = tail;
    // Search a tiny neighborhood in case seed falls on a darker pixel
    for (let dy = -6; dy <= 6 && tail === startTail; dy++) {
      for (let dx = -6; dx <= 6 && tail === startTail; dx++) {
        pushIfBg(sx + dx, sy + dy);
      }
    }
    if (holeMask) {
      for (let i = startTail; i < tail; i++) holeMask[queue[i]] = 1;
    }
  }

  // BFS exterior flood fill
  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    const isHoleSeed = holeMask ? holeMask[p] === 1 : false;

    const neighbors = [
      x > 0 ? p - 1 : -1,
      x < w - 1 ? p + 1 : -1,
      y > 0 ? p - w : -1,
      y < h - 1 ? p + w : -1,
    ];
    for (let n = 0; n < 4; n++) {
      const np = neighbors[n];
      if (np < 0 || bg[np]) continue;
      const idx = np * 4;
      if (isNearWhiteBackground(data[idx], data[idx + 1], data[idx + 2])) {
        bg[np] = 1;
        if (holeMask && isHoleSeed) holeMask[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  // Optional pass for openwork jewelry (royal crown arches & tiara scrollwork):
  // removes enclosed flat pure-white studio gaps (>= 18px) while preserving sparkling gems & pearls!
  if (options.clearPureWhiteInteriorGaps) {
    const visited = new Uint8Array(count);
    const compQueue = new Int32Array(count);
    const isPureWhite = (idx: number) => {
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      return minC >= 242 && maxC - minC <= 10;
    };
    for (let p = 0; p < count; p++) {
      if (bg[p] || visited[p]) continue;
      if (!isPureWhite(p * 4)) continue;
      let ch = 0;
      let ct = 0;
      compQueue[ct++] = p;
      visited[p] = 1;
      while (ch < ct) {
        const cur = compQueue[ch++];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        const ns = [
          cx > 0 ? cur - 1 : -1,
          cx < w - 1 ? cur + 1 : -1,
          cy > 0 ? cur - w : -1,
          cy < h - 1 ? cur + w : -1,
        ];
        for (let n = 0; n < 4; n++) {
          const np = ns[n];
          if (np < 0 || bg[np] || visited[np]) continue;
          if (isPureWhite(np * 4)) {
            visited[np] = 1;
            compQueue[ct++] = np;
          }
        }
      }
      if (ct >= 18) {
        for (let i = 0; i < ct; i++) bg[compQueue[i]] = 1;
      }
    }
  }

  // Soft anti-aliased edge feathering + white halo decontamination
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  let hMinX = w;
  let hMaxX = 0;
  let hMinY = h;
  let hMaxY = 0;
  let holePixels = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const idx = p * 4;
      if (bg[p]) {
        data[idx + 3] = 0;
        if (holeMask && holeMask[p]) {
          holePixels++;
          if (x < hMinX) hMinX = x;
          if (x > hMaxX) hMaxX = x;
          if (y < hMinY) hMinY = y;
          if (y > hMaxY) hMaxY = y;
        }
        continue;
      }

      // Check how many 8-neighbors are removed background for smooth hair/fabric alpha ramp
      let bgNeighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= w || (dx === 0 && dy === 0)) continue;
          if (bg[ny * w + nx]) bgNeighbors++;
        }
      }

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const minC = Math.min(r, g, b);

      if (bgNeighbors > 0) {
        const alphaSoft = Math.max(0.18, 1 - bgNeighbors * 0.1 - (minC > 195 ? (minC - 195) / 85 : 0));
        data[idx + 3] = clampByte(alphaSoft * 255);
        // Gentle fringe darkening removes bright white sticker outlines against dark hair/rooms
        if (minC > 165) {
          const pull = Math.min(0.45, (minC - 165) / 140);
          data[idx] = clampByte(r * (1 - pull));
          data[idx + 1] = clampByte(g * (1 - pull));
          data[idx + 2] = clampByte(b * (1 - pull));
        }
      }

      if (data[idx + 3] > 32) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Optional clean feathered inner ellipse cutout (for wig cap cavity so zero dark mesh shows!)
  let hasHole = false;
  let holeCx = 0.5;
  let holeCy = 0.3;
  let holeRx = 0.14;
  let holeRy = 0.16;

  if (options.clearEllipticalCap) {
    const cap = options.clearEllipticalCap;
    const cxPx = cap.cx * w;
    const cyPx = cap.cy * h;
    const rxPx = cap.rx * w;
    const ryPx = cap.ry * h;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (x - cxPx) / rxPx;
        const dy = (y - cyPx) / ryPx;
        const d2 = dx * dx + dy * dy;
        const idx = (y * w + x) * 4;
        if (d2 <= 0.88) {
          data[idx + 3] = 0;
        } else if (d2 < 1.18) {
          // Soft feathered hairline fade around the face opening
          const t = (d2 - 0.88) / 0.3;
          data[idx + 3] = clampByte(data[idx + 3] * t * t);
        }
      }
    }
    hasHole = true;
    holeCx = cap.cx;
    holeCy = cap.cy;
    holeRx = cap.rx;
    holeRy = cap.ry;
  } else if (holeMask && holePixels > 120) {
    hasHole = true;
    holeCx = (hMinX + hMaxX) * 0.5 / w;
    holeCy = (hMinY + hMaxY) * 0.5 / h;
    holeRx = Math.max(0.06, (hMaxX - hMinX) * 0.5 / w);
    holeRy = Math.max(0.08, (hMaxY - hMinY) * 0.5 / h);
  } else if (options.detectCenterHole) {
    // Safety fallback: never leave a hijab face center opaque if seed missed the white region
    const cxPx = 0.51 * w;
    const cyPx = 0.255 * h;
    const rxPx = 0.125 * w;
    const ryPx = 0.145 * h;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (x - cxPx) / rxPx;
        const dy = (y - cyPx) / ryPx;
        const d2 = dx * dx + dy * dy;
        const idx = (y * w + x) * 4;
        if (d2 <= 0.85) {
          data[idx + 3] = 0;
        } else if (d2 < 1.15) {
          const t = (d2 - 0.85) / 0.3;
          data[idx + 3] = clampByte(data[idx + 3] * t * t);
        }
      }
    }
    hasHole = true;
    holeCx = 0.51;
    holeCy = 0.255;
    holeRx = 0.125;
    holeRy = 0.145;
  }

  ctx.putImageData(imageData, 0, 0);

  if (minX >= maxX || minY >= maxY) {
    minX = 0;
    maxX = w - 1;
    minY = 0;
    maxY = h - 1;
  }

  return {
    canvas,
    width: w,
    height: h,
    left: minX / w,
    right: maxX / w,
    top: minY / h,
    bottom: maxY / h,
    holeCx,
    holeCy,
    holeRx,
    holeRy,
    hasHole,
  };
}

function cloneAndRecolor(
  base: ProcessedArAsset,
  transformPixel: (r: number, g: number, b: number, a: number, x: number, y: number, w: number, h: number) => [number, number, number, number]
): ProcessedArAsset {
  const canvas = document.createElement('canvas');
  canvas.width = base.width;
  canvas.height = base.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return base;
  ctx.drawImage(base.canvas, 0, 0);
  const img = ctx.getImageData(0, 0, base.width, base.height);
  const d = img.data;
  const w = base.width;
  const h = base.height;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const a = d[idx + 3];
      if (a === 0) continue;
      const [nr, ng, nb, na] = transformPixel(d[idx], d[idx + 1], d[idx + 2], a, x, y, w, h);
      d[idx] = nr;
      d[idx + 1] = ng;
      d[idx + 2] = nb;
      d[idx + 3] = na;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { ...base, canvas };
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function getBaseAsset(baseKey: BaseAssetId): Promise<ProcessedArAsset | null> {
  const existing = rawAssetPromises.get(baseKey);
  if (existing) return existing;

  const promise = (async () => {
    const img = await loadImage(BASE_URLS[baseKey]);
    if (!img) return null;
    if (baseKey === 'hijab' || baseKey === 'hijabTurkish') {
      return keyWhiteBackground(img, {
        maxDim: 560,
        innerHoleSeed: [0.505, 0.255],
        detectCenterHole: true,
      });
    }
    if (baseKey === 'wigCurly' || baseKey === 'wigPinkAnime') {
      return keyWhiteBackground(img, {
        maxDim: 560,
        innerHoleSeed: [0.5, 0.42],
        detectCenterHole: true,
      });
    }
    if (baseKey === 'wigBrown') {
      // Generously clears the entire dark inner wig cap + side white crescents so face is 100% open
      return keyWhiteBackground(img, {
        maxDim: 560,
        clearEllipticalCap: { cx: 0.5, cy: 0.32, rx: 0.188, ry: 0.195 },
      });
    }
    if (baseKey === 'crown' || baseKey === 'tiara') {
      return keyWhiteBackground(img, {
        maxDim: 560,
        clearPureWhiteInteriorGaps: true,
      });
    }
    return keyWhiteBackground(img, { maxDim: 520 });
  })();

  rawAssetPromises.set(baseKey, promise);
  return promise;
}

function buildDerivedVariant(
  key: PhotorealisticAssetKey,
  base: ProcessedArAsset
): ProcessedArAsset {
  if (
    key === 'cap' ||
    key === 'explorerHat' ||
    key === 'wizardHat' ||
    key === 'turbanRoyal' ||
    key === 'bandana' ||
    key === 'crown' ||
    key === 'royalTiara' ||
    key === 'hijabTurkish' ||
    key === 'hijabEmerald' ||
    key === 'wigLongBrown' ||
    key === 'wigCurlyAfro' ||
    key === 'wigPinkAnime'
  ) {
    return base;
  }

  if (key === 'cowboyHat') {
    // Rich warm saddle-brown felt fedora/cowboy leather look preserving woven grain
    return cloneAndRecolor(base, (r, g, b, a) => {
      const [h, s, l] = rgbToHsl(r, g, b);
      // Keep brass buckle gleaming while deepening the felt into espresso-saddle leather
      if (s > 0.3 && h > 0.08 && h < 0.17 && l > 0.28) {
        return [r, g, b, a];
      }
      const [nr, ng, nb] = hslToRgb(0.062, Math.min(0.62, s * 1.45 + 0.14), Math.max(0.08, l * 0.72));
      return [nr, ng, nb, a];
    });
  }

  if (key === 'hijabRose') {
    // Luxury dusty-rose silk chiffon preserving real translucent pleats & stitching
    return cloneAndRecolor(base, (r, g, b, a) => {
      const [, s, l] = rgbToHsl(r, g, b);
      const [nr, ng, nb] = hslToRgb(0.955, Math.min(0.56, s * 0.85 + 0.12), Math.min(0.92, l * 1.24 + 0.06));
      return [nr, ng, nb, a];
    });
  }

  if (key === 'hijabNavy') {
    // Deep sapphire-midnight silk chiffon
    return cloneAndRecolor(base, (r, g, b, a) => {
      const [, s, l] = rgbToHsl(r, g, b);
      const [nr, ng, nb] = hslToRgb(0.615, Math.min(0.72, s * 0.92 + 0.18), Math.max(0.08, l * 0.86));
      return [nr, ng, nb, a];
    });
  }

  if (key === 'wigBlondeBob') {
    // Honey-blonde shoulder-bob cut smoothly from the real human hair photo
    return cloneAndRecolor(base, (r, g, b, a, _x, y, _w, h) => {
      const ny = y / h;
      const cutFade = ny > 0.68 ? Math.max(0, 1 - (ny - 0.68) / 0.1) : 1;
      const na = clampByte(a * cutFade);
      if (na === 0) return [0, 0, 0, 0];
      const [, s, l] = rgbToHsl(r, g, b);
      const [nr, ng, nb] = hslToRgb(0.112, Math.min(0.62, s * 1.05 + 0.16), Math.min(0.94, l * 1.52 + 0.12));
      return [nr, ng, nb, na];
    });
  }

  if (key === 'wigSilver') {
    // Platinum silver-ash sleek shoulder bob
    return cloneAndRecolor(base, (r, g, b, a, _x, y, _w, h) => {
      const ny = y / h;
      const cutFade = ny > 0.68 ? Math.max(0, 1 - (ny - 0.68) / 0.1) : 1;
      const na = clampByte(a * cutFade);
      if (na === 0) return [0, 0, 0, 0];
      const [, , l] = rgbToHsl(r, g, b);
      const [nr, ng, nb] = hslToRgb(0.61, 0.11, Math.min(0.95, l * 1.48 + 0.16));
      return [nr, ng, nb, na];
    });
  }

  // wigRainbow: luxury prism salon ombre across real human hair strands
  return cloneAndRecolor(base, (r, g, b, a, _x, y, _w, h) => {
    const [, s, l] = rgbToHsl(r, g, b);
    const ny = Math.max(0, Math.min(1, y / h));
    const prismHue = (0.88 - ny * 0.52 + 1) % 1;
    const [nr, ng, nb] = hslToRgb(prismHue, Math.min(0.82, 0.48 + s * 0.4), Math.min(0.9, l * 1.38 + 0.08));
    return [nr, ng, nb, a];
  });
}

function getBaseKeyForVariant(key: PhotorealisticAssetKey): BaseAssetId {
  if (key === 'cap') return 'cap';
  if (key === 'explorerHat' || key === 'cowboyHat') return 'fedora';
  if (key === 'wizardHat') return 'wizard';
  if (key === 'turbanRoyal') return 'turban';
  if (key === 'bandana') return 'bandana';
  if (key === 'crown') return 'crown';
  if (key === 'royalTiara') return 'tiara';
  if (key === 'hijabTurkish') return 'hijabTurkish';
  if (key === 'hijabEmerald' || key === 'hijabRose' || key === 'hijabNavy') return 'hijab';
  if (key === 'wigCurlyAfro') return 'wigCurly';
  if (key === 'wigPinkAnime') return 'wigPinkAnime';
  return 'wigBrown';
}

/**
 * Returns the processed transparent-background photorealistic AR asset if ready,
 * otherwise starts lazy loading in the background and returns null for that frame.
 */
export function getPhotorealisticAsset(key: PhotorealisticAssetKey): ProcessedArAsset | null {
  const cached = processedAssets.get(key);
  if (cached) return cached;

  if (!loadingKeys.has(key)) {
    loadingKeys.add(key);
    getBaseAsset(getBaseKeyForVariant(key))
      .then((base) => {
        if (!base) return;
        const variant = buildDerivedVariant(key, base);
        processedAssets.set(key, variant);
      })
      .finally(() => {
        loadingKeys.delete(key);
      });
  }
  return null;
}

/**
 * Generates subtle micro-textures once on offscreen canvases so procedural hats/scarves
 * (beret, topHat, sunHat, bandana, pirate) display real woven grain instead of flat fills.
 */
export function getProceduralTextures(ctx: CanvasRenderingContext2D): ProceduralTextureSet {
  if (cachedTextures) return cachedTextures;
  if (typeof document === 'undefined') {
    return { straw: null, felt: null, silk: null, wool: null };
  }

  const makeTile = (size: number, draw: (tctx: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const tctx = c.getContext('2d');
    if (tctx) draw(tctx);
    return ctx.createPattern(c, 'repeat');
  };

  // Woven raffia straw crosshatch
  const straw = makeTile(16, (t) => {
    t.fillStyle = 'rgba(0,0,0,0)';
    t.fillRect(0, 0, 16, 16);
    for (let y = 0; y < 16; y += 4) {
      t.fillStyle = y % 8 === 0 ? 'rgba(255,248,210,0.22)' : 'rgba(130,80,20,0.16)';
      t.fillRect(0, y, 16, 2);
    }
    for (let x = 0; x < 16; x += 8) {
      t.fillStyle = 'rgba(120,72,18,0.12)';
      t.fillRect(x, 0, 2, 16);
      t.fillStyle = 'rgba(255,250,220,0.14)';
      t.fillRect(x + 4, 4, 2, 8);
    }
  });

  // Soft brushed wool/felt grain
  const felt = makeTile(24, (t) => {
    for (let i = 0; i < 120; i++) {
      const x = (i * 19) % 24;
      const y = (i * 13) % 24;
      t.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
      t.fillRect(x, y, 1.5, 1.5);
    }
  });

  // Fine diagonal silk twill sheen
  const silk = makeTile(12, (t) => {
    t.strokeStyle = 'rgba(255,255,255,0.09)';
    t.lineWidth = 1;
    t.beginPath();
    t.moveTo(-2, 14);
    t.lineTo(14, -2);
    t.moveTo(-2, 6);
    t.lineTo(6, -2);
    t.moveTo(6, 14);
    t.lineTo(14, 6);
    t.stroke();
  });

  // Cozy knitted wool boucle texture for beret
  const wool = makeTile(18, (t) => {
    t.strokeStyle = 'rgba(0,0,0,0.1)';
    t.lineWidth = 1.1;
    for (let y = 3; y < 18; y += 6) {
      for (let x = 3; x < 18; x += 6) {
        t.beginPath();
        t.arc(x, y, 2.2, 0, Math.PI);
        t.stroke();
      }
    }
    t.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < 18; y += 6) {
      t.fillRect(0, y, 18, 1);
    }
  });

  cachedTextures = { straw, felt, silk, wool };
  return cachedTextures;
}

export function disposeArFilterAssets(): void {
  processedAssets.clear();
  rawAssetPromises.clear();
  loadingKeys.clear();
  cachedTextures = null;
}
