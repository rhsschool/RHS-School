import {
  BackgroundLayout,
  BoardElement,
  BoardFrameId,
  CameraState,
  GridDensity,
  KidsThemeId,
  Point,
  ShapeElement,
  StrokeElement,
  TextElement,
  ThemeFitMode,
} from '../types/whiteboard';
import { formatNum, NumeralMode } from './numerals';
import { ThemeCanvasPatternKind, ThemeModePalette } from '../data/interactiveThemes';
import {
  CartoonBgDimmerTone,
  isMovieCartoonBg,
  MOVIE_CARTOON_BACKGROUNDS,
  MOVIE_CARTOON_BG_MAP,
} from '../data/movieCartoonBackgrounds';

export interface InteractiveThemeCanvasSpec {
  id: string;
  canvasPattern: ThemeCanvasPatternKind;
  palette: ThemeModePalette;
}

const imageCache = new Map<string, HTMLImageElement>();
const imageCallbacks = new Map<string, Set<() => void>>();
const imageRetryCounts = new Map<string, number>();
const imageFailedAt = new Map<string, number>();
const bitmapCache = new Map<string, ImageBitmap>();
const bitmapPending = new Set<string>();
const MAX_IMAGE_RETRIES = 3;
const RETRY_COOLDOWN_MS = 1200;

function isSvgSource(src: string): boolean {
  return src.startsWith('data:image/svg+xml') || /\.svg(\?|$)/i.test(src);
}

/**
 * Only attach crossOrigin='anonymous' for genuine cross-origin http(s) URLs.
 * Setting it on data:, blob:, or same-origin URLs can cause silent decode failures
 * in strict WebViews / sandboxed iframes (especially for inline SVG backgrounds).
 */
export function shouldUseAnonymousCors(src: string): boolean {
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) return false;
  if (src.startsWith('/') && !src.startsWith('//')) return false;
  if (typeof window === 'undefined') return /^https?:\/\//i.test(src);
  try {
    const resolved = new URL(src, window.location.href);
    return (resolved.protocol === 'http:' || resolved.protocol === 'https:') && resolved.origin !== window.location.origin;
  } catch {
    return false;
  }
}

function clampUnit(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
}

function notifyImageCallbacks(src: string) {
  const cbs = imageCallbacks.get(src);
  if (!cbs || cbs.size === 0) return;
  imageCallbacks.delete(src);
  cbs.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore listener failure
    }
  });
}

function queueImageCallback(src: string, onLoad?: () => void) {
  if (!onLoad) return;
  let cbs = imageCallbacks.get(src);
  if (!cbs) {
    cbs = new Set();
    imageCallbacks.set(src, cbs);
  }
  cbs.add(onLoad);
}

function evictImageCache(src: string) {
  imageCache.delete(src);
  const bmp = bitmapCache.get(src);
  if (bmp) {
    try {
      bmp.close();
    } catch {
      // Ignore close failure
    }
    bitmapCache.delete(src);
  }
  bitmapPending.delete(src);
}

function promoteToBitmap(src: string, img: HTMLImageElement, onReady?: () => void) {
  if (
    bitmapCache.has(src) ||
    bitmapPending.has(src) ||
    isSvgSource(src) ||
    typeof createImageBitmap !== 'function'
  ) {
    return;
  }
  bitmapPending.add(src);
  createImageBitmap(img)
    .then((bmp) => {
      bitmapPending.delete(src);
      if (bitmapCache.size > 90) {
        const oldestKey = bitmapCache.keys().next().value;
        if (oldestKey) {
          bitmapCache.get(oldestKey)?.close();
          bitmapCache.delete(oldestKey);
        }
      }
      bitmapCache.set(src, bmp);
      onReady?.();
    })
    .catch(() => {
      bitmapPending.delete(src);
    });
}

export function getCachedImage(src: string, onLoad?: () => void): HTMLImageElement | null {
  if (!src) return null;
  const cached = imageCache.get(src);
  if (cached) {
    if (cached.complete && cached.naturalWidth > 0) {
      promoteToBitmap(src, cached, onLoad);
      return cached;
    }
    if (!cached.complete) {
      queueImageCallback(src, onLoad);
      return null;
    }
    // Cached entry completed with naturalWidth === 0 (failed decode/load); evict so retry can proceed
    evictImageCache(src);
  }

  const retries = imageRetryCounts.get(src) || 0;
  const lastFail = imageFailedAt.get(src) || 0;
  if (retries >= MAX_IMAGE_RETRIES && Date.now() - lastFail < 15000) {
    return null;
  }
  if (retries > 0 && Date.now() - lastFail < RETRY_COOLDOWN_MS) {
    return null;
  }

  queueImageCallback(src, onLoad);
  const img = new Image();
  if (shouldUseAnonymousCors(src)) {
    img.crossOrigin = 'anonymous';
  }
  img.decoding = 'async';
  img.onload = () => {
    if (img.naturalWidth > 0) {
      imageRetryCounts.delete(src);
      imageFailedAt.delete(src);
      promoteToBitmap(src, img);
      notifyImageCallbacks(src);
    } else {
      evictImageCache(src);
      imageRetryCounts.set(src, retries + 1);
      imageFailedAt.set(src, Date.now());
      imageCallbacks.delete(src);
    }
  };
  img.onerror = () => {
    evictImageCache(src);
    imageRetryCounts.set(src, retries + 1);
    imageFailedAt.set(src, Date.now());
    const pendingCbs = imageCallbacks.get(src);
    imageCallbacks.delete(src);
    if (retries + 1 < MAX_IMAGE_RETRIES && pendingCbs && pendingCbs.size > 0) {
      const retryCb = Array.from(pendingCbs)[pendingCbs.size - 1];
      window.setTimeout(() => {
        try {
          retryCb();
        } catch {
          // Ignore retry callback failure
        }
      }, RETRY_COOLDOWN_MS + 50);
    }
  };
  imageCache.set(src, img);
  img.src = src;
  return null;
}

export function getCachedDrawable(
  src: string,
  onLoad?: () => void
): { drawable: CanvasImageSource; width: number; height: number } | null {
  const bmp = bitmapCache.get(src);
  if (bmp && bmp.width > 0 && bmp.height > 0) {
    return { drawable: bmp, width: bmp.width, height: bmp.height };
  }
  const img = getCachedImage(src, onLoad);
  if (img && img.naturalWidth > 0) {
    return { drawable: img, width: img.naturalWidth, height: img.naturalHeight };
  }
  return null;
}

export const KIDS_THEME_URLS: Partial<Record<KidsThemeId, string>> = {
  chalkboard: '/src/assets/images/chalkboard_classroom_8k_1796744895062.jpg',
  parchment: '/src/assets/images/arabic_parchment_8k_1796744900193.jpg',
  englishLibrary: '/src/assets/images/english_library_bg_8k_1796758335953.jpg',
  islamicHeritage: '/src/assets/images/islamic_heritage_bg_8k_1796758336428.jpg',
  mathStudio: '/src/assets/images/math_blueprint_8k_1796744895918.jpg',
  scienceLab: '/src/assets/images/science_lab_8k_1796744896466.jpg',
  physicsField: '/src/assets/images/projectile_range_field_1796740823939.jpg',
  chemistryBench: '/src/assets/images/science_lab_workbench_1796740823478.jpg',
  observatory: '/src/assets/images/astronomy_observatory_8k_1796744897091.jpg',
  space: '/src/assets/images/space_cosmos_bg_1796595694470.jpg',
  geographyAtlas: '/src/assets/images/geography_atlas_bg_8k_1796758336116.jpg',
  codingMatrix: '/src/assets/images/coding_matrix_bg_8k_1796758336565.jpg',
  artsAtelier: '/src/assets/images/arts_atelier_bg_8k_1796758337166.jpg',
  sportsHealth: '/src/assets/images/sports_health_bg_8k_1796758338965.jpg',
  forest: '/src/assets/images/storybook_forest_8k_1796744896728.jpg',
  meadow: '/src/assets/images/nature_meadow_bg_1796595695139.jpg',
  ocean: '/src/assets/images/ocean_adventure_bg_1796595695004.jpg',
  waterCycle: '/src/assets/images/water_cycle_landscape_1796740822677.jpg',
  rainbowStudio: '/src/assets/images/theme_rainbow_studio_1796976180954.jpg',
  coralReef: '/src/assets/images/theme_coral_reef_1796976178988.jpg',
  treehouseCozy: '/src/assets/images/theme_treehouse_cozy_1796976180098.jpg',
  cyberStem: '/src/assets/images/theme_cyber_stem_1796976180691.jpg',
  arabesqueGold: '/src/assets/images/theme_arabesque_gold_1796976181246.jpg',
  candyWonderland: '/src/assets/images/theme_candy_wonderland_1796976180647.jpg',
  kidsGreenChalkboard: '/src/assets/images/kids_green_chalkboard_1797195956252.jpg',
  kidsRainbowWhiteboard: '/src/assets/images/kids_rainbow_whiteboard_1797195957201.jpg',
  kidsGalaxyChalkboard: '/src/assets/images/kids_galaxy_chalkboard_1797195956520.jpg',
  kidsCandyWhiteboard: '/src/assets/images/kids_candy_whiteboard_1797195957519.jpg',
  kidsOceanChalkboard: '/src/assets/images/kids_ocean_chalkboard_1797195957979.jpg',
  kidsGardenWhiteboard: '/src/assets/images/kids_garden_whiteboard_1797195958223.jpg',
  ...Object.fromEntries(MOVIE_CARTOON_BACKGROUNDS.map((b) => [b.id, b.svgUrl])),
};

const DARK_KIDS_THEMES: Set<KidsThemeId> = new Set([
  'space',
  'observatory',
  'chalkboard',
  'ocean',
  'codingMatrix',
  'cyberStem',
  'kidsGreenChalkboard',
  'kidsGalaxyChalkboard',
  'kidsOceanChalkboard',
  'kidsMintChalkboard',
  'bg3dOrbitalSpace',
  ...MOVIE_CARTOON_BACKGROUNDS.filter((b) => b.isDarkScene).map((b) => b.id),
]);

const SCENIC_SOFT_SCRIM_THEMES: Set<KidsThemeId> = new Set([
  'forest',
  'meadow',
  'ocean',
  'waterCycle',
  'physicsField',
  'chemistryBench',
  'space',
  'observatory',
  'rainbowStudio',
  'coralReef',
  'treehouseCozy',
  'candyWonderland',
]);

export function getGridStep(density: GridDensity = 'medium'): number {
  return density === 'fine' ? 20 : density === 'coarse' ? 64 : 40;
}

export function hexToRgba(color: string, alpha: number): string {
  const clean = color.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return color;
}

export function drawBackgroundPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camera: CameraState,
  backgroundColor: string,
  layout: BackgroundLayout,
  kidsTheme: KidsThemeId,
  darkMode: boolean,
  numeralMode: NumeralMode,
  onImageLoad?: () => void,
  customBgSrc?: string,
  customBgFit: 'contain' | 'cover' = 'contain',
  customBgOpacity = 1,
  customBgBox?: { x: number; y: number; width: number; height: number },
  kidsThemeOpacity = 1,
  showGridOverlay = false,
  gridDensity: GridDensity = 'medium',
  kidsThemeFit: ThemeFitMode = 'adaptive',
  customLineColor?: string,
  customAccentLineColor?: string,
  interactiveTheme?: InteractiveThemeCanvasSpec,
  backgroundOpacity = 1,
  cartoonOverlayDimmer = 0.36,
  cartoonDimmerTone: CartoonBgDimmerTone = 'auto',
  lineWidth = 1,
  showLayoutLines = true,
  showMarginLine = true
) {
  const safeLineWidth =
    typeof lineWidth === 'number' && Number.isFinite(lineWidth)
      ? Math.max(0.5, Math.min(4, lineWidth))
      : 1;
  const canvasAspect = width / Math.max(1, height);
  const isPortrait = canvasAspect < 0.92;
  const isUltraWide = canvasAspect > 2.05;
  const isCompact = width < 640;
  const bgAlpha = clampUnit(backgroundOpacity, 1);
  const safeBgColor =
    typeof backgroundColor === 'string' && backgroundColor.trim()
      ? backgroundColor
      : darkMode
      ? '#0F172A'
      : '#FFFFFF';

  // Neutral board surface behind translucent background so reducing opacity smoothly lightens/softens any background
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = darkMode ? '#0F172A' : '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalAlpha = bgAlpha;
  ctx.fillStyle = safeBgColor;
  ctx.fillRect(0, 0, width, height);

  // Rich full-canvas backdrop & subtle surface pattern for interactive themes
  if (
    kidsTheme === 'none' &&
    !(customBgSrc && customBgFit === 'cover') &&
    interactiveTheme &&
    interactiveTheme.id !== 'default'
  ) {
    const pal = interactiveTheme.palette;
    const [stop0, stop1, stop2] = pal.boardGradStops;

    if (interactiveTheme.canvasPattern === 'farmstead') {
      const skyH = height * 0.8;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH);
      skyGrad.addColorStop(0, stop0);
      skyGrad.addColorStop(0.62, stop1);
      skyGrad.addColorStop(1, stop2);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Rolling bright meadow base on lower edge of canvas
      ctx.fillStyle = pal.isDarkSurface ? 'rgba(20, 83, 45, 0.52)' : 'rgba(134, 239, 172, 0.48)';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.86);
      ctx.quadraticCurveTo(width * 0.3, height * 0.78, width * 0.62, height * 0.85);
      ctx.quadraticCurveTo(width * 0.84, height * 0.9, width, height * 0.81);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, width * 0.9, height);
      bgGrad.addColorStop(0, stop0);
      bgGrad.addColorStop(0.52, stop1);
      bgGrad.addColorStop(1, stop2);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
    }

    // Pattern-specific crisp vector surface texture (kept clear so drawings stay readable)
    const pat = interactiveTheme.canvasPattern;
    if (pat === 'bubbles') {
      const spots = [
        [0.1, 0.16, 46, 'rgba(56, 189, 248, 0.16)'],
        [0.88, 0.2, 56, 'rgba(16, 185, 129, 0.16)'],
        [0.14, 0.82, 52, 'rgba(45, 212, 191, 0.15)'],
        [0.85, 0.78, 62, 'rgba(56, 189, 248, 0.15)'],
        [0.5, 0.1, 34, 'rgba(255, 255, 255, 0.35)'],
      ] as const;
      for (const [rx, ry, r, fill] of spots) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(width * rx, height * ry, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    } else if (pat === 'dunes') {
      ctx.fillStyle = pal.isDarkSurface ? 'rgba(217, 119, 6, 0.14)' : 'rgba(245, 158, 11, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.84);
      ctx.quadraticCurveTo(width * 0.28, height * 0.72, width * 0.62, height * 0.82);
      ctx.quadraticCurveTo(width * 0.85, height * 0.88, width, height * 0.77);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();
    } else if (pat === 'forest-glow') {
      const rad = ctx.createRadialGradient(width * 0.5, height * 0.45, width * 0.12, width * 0.5, height * 0.5, width * 0.75);
      rad.addColorStop(0, 'rgba(16, 185, 129, 0.08)');
      rad.addColorStop(1, 'rgba(2, 20, 11, 0.42)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
    } else if (pat === 'sky-rainbow') {
      // Soft faint rainbow arch curving gently across top-right corner
      const cx = width * 0.92;
      const cy = height * 0.12;
      const bandColors = ['#F43F5E', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#A855F7'];
      ctx.save();
      ctx.globalAlpha = (pal.isDarkSurface ? 0.12 : 0.18) * bgAlpha;
      bandColors.forEach((c, idx) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(cx, cy, 130 + idx * 10, Math.PI * 0.55, Math.PI * 1.12);
        ctx.stroke();
      });
      ctx.restore();
    } else if (pat === 'carnival') {
      ctx.save();
      const stripeW = Math.max(48, Math.round(width / 18));
      ctx.fillStyle = pal.isDarkSurface ? 'rgba(251, 113, 133, 0.05)' : 'rgba(244, 63, 94, 0.045)';
      for (let x = 0; x < width; x += stripeW * 2) {
        ctx.fillRect(x, 0, stripeW, height);
      }
      ctx.restore();
    } else if (pat === 'parchment-coords') {
      ctx.save();
      const step = 96;
      ctx.strokeStyle = pal.isDarkSurface ? 'rgba(245, 158, 11, 0.14)' : 'rgba(120, 53, 15, 0.15)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      for (let x = step; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = step; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      // Subtle parchment edge shading
      const pVig = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.25, width / 2, height / 2, Math.max(width, height) * 0.72);
      pVig.addColorStop(0, 'rgba(255,255,255,0)');
      pVig.addColorStop(1, pal.isDarkSurface ? 'rgba(10, 6, 2, 0.35)' : 'rgba(120, 53, 15, 0.12)');
      ctx.fillStyle = pVig;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (pat === 'macaron') {
      ctx.save();
      const g1 = ctx.createRadialGradient(width * 0.14, height * 0.18, 10, width * 0.14, height * 0.18, 220);
      g1.addColorStop(0, 'rgba(244, 114, 182, 0.22)');
      g1.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);
      const g2 = ctx.createRadialGradient(width * 0.86, height * 0.82, 10, width * 0.86, height * 0.82, 240);
      g2.addColorStop(0, 'rgba(251, 146, 60, 0.20)');
      g2.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (pat === 'aurora') {
      ctx.save();
      const topGlow = ctx.createLinearGradient(0, 0, width, height * 0.36);
      topGlow.addColorStop(0, 'rgba(16, 185, 129, 0.18)');
      topGlow.addColorStop(0.5, 'rgba(139, 92, 246, 0.18)');
      topGlow.addColorStop(1, 'rgba(6, 182, 212, 0.04)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, width, height * 0.42);
      ctx.restore();
    } else if (pat === 'crystal-facets') {
      ctx.save();
      const facets: Array<[number, number, number, number, number, number, string]> = [
        [0, 0, width * 0.24, 0, width * 0.09, height * 0.22, 'rgba(147, 197, 253, 0.20)'],
        [0, 0, width * 0.09, height * 0.22, 0, height * 0.34, 'rgba(165, 243, 252, 0.18)'],
        [width, 0, width * 0.78, 0, width * 0.9, height * 0.24, 'rgba(196, 181, 253, 0.18)'],
        [width, height, width * 0.74, height, width * 0.92, height * 0.76, 'rgba(147, 197, 253, 0.20)'],
        [0, height, width * 0.22, height, width * 0.08, height * 0.8, 'rgba(165, 243, 252, 0.18)'],
      ];
      for (const [x1, y1, x2, y2, x3, y3, fill] of facets) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pal.isDarkSurface ? 'rgba(224, 242, 254, 0.18)' : 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    } else if (pat === 'rain' || pat === 'storm') {
      ctx.save();
      const topCloud = ctx.createLinearGradient(0, 0, 0, height * 0.24);
      topCloud.addColorStop(
        0,
        pat === 'storm'
          ? pal.isDarkSurface
            ? 'rgba(99, 102, 241, 0.18)'
            : 'rgba(100, 116, 139, 0.14)'
          : pal.isDarkSurface
          ? 'rgba(14, 165, 233, 0.16)'
          : 'rgba(56, 189, 248, 0.12)'
      );
      topCloud.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = topCloud;
      ctx.fillRect(0, 0, width, height * 0.24);
      ctx.restore();
    } else if (pat === 'snow') {
      ctx.save();
      ctx.fillStyle = pal.isDarkSurface ? 'rgba(186, 230, 253, 0.10)' : 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.quadraticCurveTo(width * 0.28, height - 34, width * 0.56, height - 14);
      ctx.quadraticCurveTo(width * 0.82, height + 2, width, height - 26);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (pat === 'ocean-waves') {
      ctx.save();
      ctx.fillStyle = pal.isDarkSurface ? 'rgba(34, 211, 238, 0.14)' : 'rgba(6, 182, 212, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.bezierCurveTo(width * 0.25, height - 48, width * 0.45, height - 10, width * 0.72, height - 34);
      ctx.quadraticCurveTo(width * 0.88, height - 48, width, height - 22);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (pat === 'autumn') {
      ctx.save();
      const warmGlow = ctx.createRadialGradient(width * 0.9, height * 0.12, 12, width * 0.9, height * 0.12, width * 0.45);
      warmGlow.addColorStop(0, pal.isDarkSurface ? 'rgba(251, 146, 60, 0.15)' : 'rgba(251, 146, 60, 0.12)');
      warmGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = warmGlow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (pat === 'blossom') {
      ctx.save();
      const petalGlow = ctx.createRadialGradient(width * 0.12, height * 0.14, 12, width * 0.12, height * 0.14, width * 0.48);
      petalGlow.addColorStop(0, pal.isDarkSurface ? 'rgba(244, 114, 182, 0.16)' : 'rgba(244, 114, 182, 0.14)');
      petalGlow.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = petalGlow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (pat === 'wood-3d' || pat === 'botanical-3d' || pat === 'cozy-3d') {
      ctx.save();
      const gColor =
        pat === 'wood-3d'
          ? pal.isDarkSurface
            ? 'rgba(245, 158, 11, 0.14)'
            : 'rgba(217, 119, 6, 0.10)'
          : pat === 'botanical-3d'
            ? pal.isDarkSurface
              ? 'rgba(52, 211, 153, 0.15)'
              : 'rgba(16, 185, 129, 0.10)'
            : pal.isDarkSurface
              ? 'rgba(251, 113, 133, 0.14)'
              : 'rgba(244, 63, 94, 0.08)';
      const cornerLight = ctx.createRadialGradient(width * 0.08, height * 0.08, 10, width * 0.08, height * 0.08, width * 0.45);
      cornerLight.addColorStop(0, gColor);
      cornerLight.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cornerLight;
      ctx.fillRect(0, 0, width, height);
      // Soft architectural inner bevel shadow around outer 18px rim
      const vig = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.34,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.72
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, pal.isDarkSurface ? 'rgba(0,0,0,0.32)' : 'rgba(15,23,42,0.06)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (pat === 'cosmos-3d' || pat === 'ocean-3d' || pat === 'geo-3d') {
      ctx.save();
      const rimGlow = ctx.createRadialGradient(
        width * 0.9,
        height * 0.14,
        10,
        width * 0.9,
        height * 0.14,
        width * 0.45
      );
      rimGlow.addColorStop(
        0,
        pat === 'cosmos-3d'
          ? 'rgba(56, 189, 248, 0.16)'
          : pat === 'ocean-3d'
            ? 'rgba(6, 182, 212, 0.14)'
            : 'rgba(99, 102, 241, 0.13)'
      );
      rimGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rimGlow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  // Kids decorative background theme (responsive to device dimensions & orientation)
  if (kidsTheme === 'morning') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#E0F2FE');
    grad.addColorStop(0.25, '#FEFCE8');
    grad.addColorStop(1, '#F0FDF4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const padX = isCompact ? 12 : Math.max(24, width * 0.045);
    const padY = isCompact ? 14 : Math.max(24, height * 0.06);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.roundRect(padX, padY, width - padX * 2, height - padY * 2, isCompact ? 16 : 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const sunR = isCompact ? 20 : 30;
    const sunX = width - (isCompact ? 42 : 68);
    const sunY = isCompact ? 42 : 64;
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = isCompact ? 2.5 : 4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(sunX + Math.cos(a) * (sunR + 7), sunY + Math.sin(a) * (sunR + 7));
      ctx.lineTo(sunX + Math.cos(a) * (sunR + 15), sunY + Math.sin(a) * (sunR + 15));
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(134, 239, 172, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.quadraticCurveTo(width * 0.25, height - 45, width * 0.55, height - 15);
    ctx.quadraticCurveTo(width * 0.8, height + 5, width, height - 35);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  } else if (kidsTheme === 'kidsMintChalkboard') {
    const pad = isCompact ? 12 : 22;
    const frameGrad = ctx.createLinearGradient(0, 0, width, height);
    frameGrad.addColorStop(0, '#D97706');
    frameGrad.addColorStop(0.5, '#B45309');
    frameGrad.addColorStop(1, '#92400E');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(0, 0, width, height);

    const slateGrad = ctx.createRadialGradient(width * 0.5, height * 0.45, width * 0.08, width * 0.5, height * 0.5, width * 0.72);
    slateGrad.addColorStop(0, '#115E59');
    slateGrad.addColorStop(0.6, '#0F4C46');
    slateGrad.addColorStop(1, '#093431');
    ctx.fillStyle = slateGrad;
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, isCompact ? 12 : 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cute pastel chalk sticks on bottom tray
    const chalkColors = ['#F8FAFC', '#FDE047', '#F9A8D4', '#7DD3FC', '#86EFAC'];
    const trayY = height - pad - 8;
    chalkColors.forEach((cc, i) => {
      ctx.fillStyle = cc;
      ctx.beginPath();
      ctx.roundRect(pad + 34 + i * 38, trayY, 28, 7, 3);
      ctx.fill();
    });
  } else if (kidsTheme === 'kidsSkyWhiteboard') {
    const skyBg = ctx.createLinearGradient(0, 0, 0, height);
    skyBg.addColorStop(0, '#7DD3FC');
    skyBg.addColorStop(1, '#BAE6FD');
    ctx.fillStyle = skyBg;
    ctx.fillRect(0, 0, width, height);

    const pad = isCompact ? 14 : 26;
    ctx.save();
    ctx.shadowColor = 'rgba(14, 116, 144, 0.22)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, isCompact ? 18 : 26);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, isCompact ? 18 : 26);
    ctx.stroke();

    // Soft puffy corner clouds outside inner center
    const drawCloud = (cx: number, cy: number, s: number) => {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
      ctx.arc(cx - 16 * s, cy + 5 * s, 13 * s, 0, Math.PI * 2);
      ctx.arc(cx + 16 * s, cy + 5 * s, 14 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCloud(pad + 42, pad + 10, isCompact ? 0.75 : 1);
    drawCloud(width - pad - 48, pad + 12, isCompact ? 0.75 : 1);
  } else if (kidsTheme === 'kidsDoodleNotebook') {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(0, 0, width, height);

    const pad = isCompact ? 14 : 24;
    ctx.save();
    ctx.shadowColor = 'rgba(120, 53, 15, 0.14)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 18);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 18);
    ctx.stroke();

    // Cute colorful bookmark tabs on right edge
    const tabColors = ['#F43F5E', '#38BDF8', '#10B981', '#A855F7'];
    tabColors.forEach((tc, i) => {
      ctx.fillStyle = tc;
      ctx.beginPath();
      ctx.roundRect(width - pad - 4, pad + 36 + i * 44, 14, 28, 5);
      ctx.fill();
    });
  } else if (kidsTheme.startsWith('bg3d')) {
    const padX = isCompact ? 14 : Math.max(26, Math.round(width * 0.036));
    const padY = isCompact ? 14 : Math.max(24, Math.round(height * 0.044));
    const bw = Math.max(120, width - padX * 2);
    const bh = Math.max(120, height - padY * 2);
    const radius = isCompact ? 16 : 24;

    const drawStageAndPanel = (
      outer1: string,
      outer2: string,
      outer3: string,
      rimColor: string,
      board1: string,
      board2: string,
      borderHighlight: string,
      shadowRgba: string
    ) => {
      const og = ctx.createLinearGradient(0, 0, width, height);
      og.addColorStop(0, outer1);
      og.addColorStop(0.55, outer2);
      og.addColorStop(1, outer3);
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, width, height);

      // Subtle perspective architectural lines in outer perimeter only
      ctx.save();
      ctx.strokeStyle = borderHighlight;
      ctx.globalAlpha = 0.22 * bgAlpha;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(padX, padY);
      ctx.moveTo(width, 0);
      ctx.lineTo(width - padX, padY);
      ctx.moveTo(0, height);
      ctx.lineTo(padX, height - padY);
      ctx.moveTo(width, height);
      ctx.lineTo(width - padX, height - padY);
      ctx.stroke();
      ctx.restore();

      // 3D extruded bevel rim under central writing slab
      ctx.save();
      ctx.shadowColor = shadowRgba;
      ctx.shadowBlur = isCompact ? 14 : 26;
      ctx.shadowOffsetY = isCompact ? 6 : 10;
      ctx.fillStyle = rimColor;
      ctx.beginPath();
      ctx.roundRect(padX, padY + (isCompact ? 4 : 7), bw, bh, radius);
      ctx.fill();
      ctx.restore();

      // Central crisp high-contrast unobstructed writing board
      const bg = ctx.createLinearGradient(padX, padY, padX, padY + bh);
      bg.addColorStop(0, board1);
      bg.addColorStop(1, board2);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(padX, padY, bw, bh, radius);
      ctx.fill();

      // Crisp 3D top specular highlight rim
      ctx.strokeStyle = borderHighlight;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };

    const draw3DCube = (cx: number, cy: number, s: number, top: string, left: string, right: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      // Top diamond
      ctx.fillStyle = top;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.9, -s * 0.45);
      ctx.lineTo(0, 0.1 * s);
      ctx.lineTo(-s * 0.9, -s * 0.45);
      ctx.closePath();
      ctx.fill();
      // Left face
      ctx.fillStyle = left;
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, -s * 0.45);
      ctx.lineTo(0, 0.1 * s);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.9, s * 0.45);
      ctx.closePath();
      ctx.fill();
      // Right face
      ctx.fillStyle = right;
      ctx.beginPath();
      ctx.moveTo(s * 0.9, -s * 0.45);
      ctx.lineTo(0, 0.1 * s);
      ctx.lineTo(0, s);
      ctx.lineTo(s * 0.9, s * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const sCorner = isCompact ? 13 : 20;

    if (kidsTheme === 'bg3dMathLab') {
      drawStageAndPanel(
        '#DBEAFE',
        '#EFF6FF',
        '#E0E7FF',
        '#93C5FD',
        '#FFFFFF',
        '#F8FAFC',
        'rgba(37, 99, 235, 0.38)',
        'rgba(30, 58, 138, 0.18)'
      );
      draw3DCube(padX + sCorner * 0.5, padY + sCorner * 0.4, sCorner, '#93C5FD', '#3B82F6', '#1D4ED8');
      draw3DCube(width - padX - sCorner * 0.5, height - padY - sCorner * 0.2, sCorner * 0.9, '#FDE047', '#F59E0B', '#D97706');
      // Corner brass protractor arc outside writing area
      ctx.save();
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.36)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(width - padX - 4, padY + 6, sCorner * 1.1, Math.PI * 0.5, Math.PI * 1.15);
      ctx.stroke();
      ctx.restore();
    } else if (kidsTheme === 'bg3dCalligraphyDesk') {
      drawStageAndPanel(
        '#F5E6CC',
        '#EFE2C8',
        '#DFC8A2',
        '#B48A5A',
        '#FFFDF9',
        '#FDF8EC',
        'rgba(180, 138, 90, 0.45)',
        'rgba(92, 61, 32, 0.22)'
      );
      // Warm corner brass bookends & fountain nib accent on corners
      ctx.save();
      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.roundRect(padX - 6, padY + 18, 10, 42, 4);
      ctx.fill();
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.arc(width - padX - 8, height - padY - 8, sCorner * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (kidsTheme === 'bg3dOrbitalSpace') {
      drawStageAndPanel(
        '#030712',
        '#0F172A',
        '#1E1B4B',
        '#1E293B',
        '#0B1324',
        '#111C33',
        'rgba(56, 189, 248, 0.48)',
        'rgba(14, 165, 233, 0.22)'
      );
      // 3D lit corner planet & ring in top-left corner rim
      ctx.save();
      const px = padX + 10;
      const py = padY + 8;
      const pg = ctx.createRadialGradient(px - 5, py - 5, 2, px, py, sCorner * 0.9);
      pg.addColorStop(0, '#BAE6FD');
      pg.addColorStop(0.55, '#0284C7');
      pg.addColorStop(1, '#1E3A8A');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, sCorner * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(px, py, sCorner * 1.25, sCorner * 0.32, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (kidsTheme === 'bg3dConservatory') {
      drawStageAndPanel(
        '#DCFCE7',
        '#ECFDF5',
        '#D1FAE5',
        '#6EE7B7',
        '#FFFFFF',
        '#F7FEFA',
        'rgba(16, 185, 129, 0.38)',
        'rgba(6, 95, 70, 0.16)'
      );
      // Corner glasshouse sunlit rays & botanical leaves on outer rim
      ctx.save();
      ctx.fillStyle = 'rgba(52, 211, 153, 0.45)';
      ctx.beginPath();
      ctx.ellipse(padX + 12, height - padY - 6, 18, 8, -0.4, 0, Math.PI * 2);
      ctx.ellipse(width - padX - 12, padY + 8, 18, 8, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (kidsTheme === 'bg3dOceanHorizon') {
      drawStageAndPanel(
        '#CFFAFE',
        '#E0F2FE',
        '#BAE6FD',
        '#38BDF8',
        '#FFFFFF',
        '#F4FBFF',
        'rgba(14, 165, 233, 0.42)',
        'rgba(3, 105, 161, 0.18)'
      );
      // 3D glossy floating coral spheres on perimeter
      ctx.save();
      const og = ctx.createRadialGradient(width - padX - 14, padY + 4, 2, width - padX - 10, padY + 10, 14);
      og.addColorStop(0, '#FFFFFF');
      og.addColorStop(0.45, '#38BDF8');
      og.addColorStop(1, '#0284C7');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(width - padX - 10, padY + 10, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (kidsTheme === 'bg3dMarbleAtlas') {
      drawStageAndPanel(
        '#E2E8F0',
        '#F1F5F9',
        '#CBD5E1',
        '#94A3B8',
        '#FFFFFF',
        '#F8FAFC',
        'rgba(100, 116, 139, 0.42)',
        'rgba(30, 41, 59, 0.16)'
      );
      // Brass compass rose mark at top-right rim
      ctx.save();
      const rx = width - padX - 18;
      const ry = padY + 18;
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(rx, ry, 12, 0, Math.PI * 2);
      ctx.moveTo(rx - 15, ry);
      ctx.lineTo(rx + 15, ry);
      ctx.moveTo(rx, ry - 15);
      ctx.lineTo(rx, ry + 15);
      ctx.stroke();
      ctx.restore();
    } else if (kidsTheme === 'bg3dToyboxStudio') {
      drawStageAndPanel(
        '#FEF3C7',
        '#FCE7F3',
        '#E0E7FF',
        '#F472B6',
        '#FFFFFF',
        '#FFFCF8',
        'rgba(236, 72, 153, 0.35)',
        'rgba(190, 24, 93, 0.16)'
      );
      draw3DCube(padX + 10, padY + 8, sCorner * 0.88, '#F9A8D4', '#EC4899', '#BE185D');
      draw3DCube(width - padX - 10, padY + 8, sCorner * 0.85, '#6EE7B7', '#10B981', '#047857');
      draw3DCube(padX + 10, height - padY - 6, sCorner * 0.82, '#FDE047', '#F59E0B', '#B45309');
    } else {
      // bg3dCedarStudy
      drawStageAndPanel(
        '#78350F',
        '#92400E',
        '#451A03',
        '#B45309',
        '#FFFDF9',
        '#FEF9EF',
        'rgba(251, 191, 36, 0.42)',
        'rgba(69, 26, 3, 0.32)'
      );
      // Crisp cedar wooden frame inner molding & chalk tray at bottom
      ctx.save();
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.roundRect(width * 0.36, height - padY - 5, width * 0.28, 9, 4);
      ctx.fill();
      ctx.restore();
    }
  } else if (kidsTheme !== 'none') {
    const src = KIDS_THEME_URLS[kidsTheme];
    const themeAsset = src ? getCachedDrawable(src, onImageLoad) : null;
    if (themeAsset) {
      const imgAspect = themeAsset.width / Math.max(1, themeAsset.height);
      const alpha = clampUnit(kidsThemeOpacity, 1) * bgAlpha;

      // Compute cover dimensions
      let coverW = width;
      let coverH = height;
      let coverX = 0;
      let coverY = 0;
      if (canvasAspect > imgAspect) {
        coverW = width;
        coverH = width / imgAspect;
        coverY = (height - coverH) / 2;
      } else {
        coverH = height;
        coverW = height * imgAspect;
        coverX = (width - coverW) / 2;
      }

      // Compute contain dimensions
      let containW = width;
      let containH = height;
      if (canvasAspect > imgAspect) {
        containH = height;
        containW = height * imgAspect;
      } else {
        containW = width;
        containH = width / imgAspect;
      }
      const containX = (width - containW) / 2;
      const containY = (height - containH) / 2;

      const isThemeDark = DARK_KIDS_THEMES.has(kidsTheme);

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      try {
        if (kidsThemeFit === 'cover' || (kidsThemeFit === 'adaptive' && !isPortrait && !isUltraWide)) {
          // Crisp 1:1 device-proportioned full-bleed cover on desktop/tablet/landscape
          ctx.globalAlpha = alpha;
          ctx.drawImage(themeAsset.drawable, coverX, coverY, coverW, coverH);
        } else {
          // Smart multi-layer adaptive stage for portrait mobile / vertical tablet / ultra-wide / contain mode
          // Layer 1: Soft ambient full-bleed fill so zero hard letterboxing appears
          ctx.save();
          ctx.globalAlpha = alpha * 0.92;
          try {
            if ('filter' in ctx) {
              ctx.filter = `blur(20px) brightness(${isThemeDark ? 0.78 : 0.95})`;
            }
          } catch {
            // Older WebViews may throw on unsupported canvas filter syntax
          }
          ctx.drawImage(themeAsset.drawable, coverX - 18, coverY - 18, coverW + 36, coverH + 36);
          ctx.restore();

          // Layer 2: Crisp proportional 8K artwork centered safely inside the viewport
          ctx.save();
          ctx.globalAlpha = alpha;
          if (kidsThemeFit === 'contain') {
            ctx.drawImage(themeAsset.drawable, containX, containY, containW, containH);
          } else if (isPortrait) {
            // On tall portrait devices, expand slightly taller than contain (up to 1.32x) while keeping side borders intact
            const stageScale = Math.min(coverH / Math.max(1, containH), 1.32);
            const stageW = containW * stageScale;
            const stageH = containH * stageScale;
            const stageX = (width - stageW) / 2;
            const stageY = (height - stageH) / 2;
            ctx.drawImage(themeAsset.drawable, stageX, stageY, stageW, stageH);
          } else {
            // Ultra-wide monitor: blend contain height smoothly without vertical edge distortion
            const stageW = Math.min(width, containW * 1.15);
            const stageH = stageW / imgAspect;
            ctx.drawImage(themeAsset.drawable, (width - stageW) / 2, (height - stageH) / 2, stageW, stageH);
          }
          ctx.restore();
        }
      } catch {
        // Evict corrupted bitmap/image entry so next frame cleanly re-decodes
        if (src) evictImageCache(src);
      }

      // Gentle reading veil on vivid scenic/dark photo themes so markers & text pop on every screen
      if (SCENIC_SOFT_SCRIM_THEMES.has(kidsTheme)) {
        const margin = isCompact ? 12 : 28;
        ctx.fillStyle = isThemeDark ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.roundRect(margin, margin, width - margin * 2, height - margin * 2, isCompact ? 16 : 24);
        ctx.fill();
      }

      // Configurable transparent Overlay Dimmer for 3D Movie Cartoon Backgrounds so ink stays crystal-clear
      if (isMovieCartoonBg(kidsTheme)) {
        const safeDimmer =
          typeof cartoonOverlayDimmer === 'number' && Number.isFinite(cartoonOverlayDimmer)
            ? cartoonOverlayDimmer
            : 0.36;
        const dim = Math.max(0, Math.min(0.85, safeDimmer));
        if (dim > 0.005) {
          const def = MOVIE_CARTOON_BG_MAP[kidsTheme];
          const useDarkWash =
            cartoonDimmerTone === 'dark'
              ? true
              : cartoonDimmerTone === 'light'
              ? false
              : Boolean(def?.isDarkScene);
          ctx.fillStyle = useDarkWash
            ? `rgba(10, 15, 34, ${dim})`
            : `rgba(255, 255, 255, ${dim})`;
          ctx.fillRect(0, 0, width, height);
        }
      }

      ctx.restore();
    }
  }

  // Full-bleed custom background wallpaper ('cover')
  if (customBgSrc && customBgFit === 'cover') {
    const bgAsset = getCachedDrawable(customBgSrc, onImageLoad);
    if (bgAsset) {
      const imgAspect = bgAsset.width / Math.max(1, bgAsset.height);
      const canvasAspect = width / Math.max(1, height);
      let drawW = width;
      let drawH = height;
      let drawX = 0;
      let drawY = 0;
      if (canvasAspect > imgAspect) {
        drawW = width;
        drawH = width / imgAspect;
        drawY = (height - drawH) / 2;
      } else {
        drawH = height;
        drawW = height * imgAspect;
        drawX = (width - drawW) / 2;
      }
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = clampUnit(customBgOpacity, 1) * bgAlpha;
      try {
        ctx.drawImage(bgAsset.drawable, drawX, drawY, drawW, drawH);
      } catch {
        evictImageCache(customBgSrc);
      }
      ctx.restore();
    }
  }

  // Restore outer bgAlpha layer so grid & ruled lines remain sharp and high-contrast
  ctx.restore();

  const hasWorldCustomBg = Boolean(customBgSrc && customBgFit !== 'cover');
  if (layout === 'blank' && !hasWorldCustomBg && !showGridOverlay) {
    ctx.restore();
    return;
  }

  const hasCustomThemePalette =
    kidsTheme === 'none' &&
    !customBgSrc &&
    Boolean(interactiveTheme && interactiveTheme.id !== 'default');
  const isDarkBg =
    bgAlpha >= 0.45
      ? DARK_KIDS_THEMES.has(kidsTheme) ||
        (kidsTheme === 'none' &&
          !customBgSrc &&
          (Boolean(interactiveTheme?.palette.isDarkSurface) || (darkMode && isColorDark(backgroundColor))))
      : darkMode;
  const linePrimary = customLineColor
    ? hexToRgba(customLineColor, isDarkBg ? 0.56 : 0.46)
    : hasCustomThemePalette && interactiveTheme
    ? interactiveTheme.palette.gridStroke
    : isDarkBg
    ? 'rgba(226, 232, 240, 0.24)'
    : 'rgba(59, 130, 246, 0.2)';
  const lineSecondary = customLineColor
    ? hexToRgba(customLineColor, isDarkBg ? 0.3 : 0.24)
    : hasCustomThemePalette && interactiveTheme
    ? interactiveTheme.palette.gridStroke
    : isDarkBg
    ? 'rgba(226, 232, 240, 0.14)'
    : 'rgba(100, 116, 139, 0.13)';
  const lineRed = customAccentLineColor
    ? hexToRgba(customAccentLineColor, isDarkBg ? 0.68 : 0.6)
    : isDarkBg
    ? 'rgba(251, 113, 133, 0.42)'
    : 'rgba(239, 68, 68, 0.32)';

  const zoom = camera.zoom;
  const worldLeft = -camera.panX / zoom;
  const worldTop = -camera.panY / zoom;
  const worldRight = (width - camera.panX) / zoom;
  const worldBottom = (height - camera.panY) / zoom;

  ctx.translate(camera.panX, camera.panY);
  ctx.scale(zoom, zoom);

  // World-locked custom background or PDF worksheet ('contain') — zooms & pans in lockstep with ink!
  if (hasWorldCustomBg && customBgSrc) {
    const bgAsset = getCachedDrawable(customBgSrc, onImageLoad);
    if (bgAsset) {
      let box = customBgBox;
      if (!box) {
        const padX = isCompact ? 12 : 28;
        const padBottom = isCompact ? 82 : 76;
        const maxW = Math.max(200, width - padX * 2);
        const maxH = Math.max(180, height - 20 - padBottom);
        const ratio = Math.min(maxW / Math.max(1, bgAsset.width), maxH / Math.max(1, bgAsset.height));
        const dw = bgAsset.width * ratio;
        const dh = bgAsset.height * ratio;
        box = { x: (width - dw) / 2, y: 16 + (maxH - dh) / 2, width: dw, height: dh };
      }
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = clampUnit(customBgOpacity, 1) * bgAlpha;
      ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
      ctx.shadowBlur = 18 / zoom;
      ctx.shadowOffsetY = 4 / zoom;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.shadowColor = 'transparent';
      try {
        ctx.drawImage(bgAsset.drawable, box.x, box.y, box.width, box.height);
      } catch {
        evictImageCache(customBgSrc);
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 1.2 / zoom;
      ctx.strokeRect(box.x, box.y, box.width, box.height);
      ctx.restore();
    }
  }

  if (layout === 'blank') {
    if (showGridOverlay) {
      const step = getGridStep(gridDensity);
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = linePrimary;
      const startX = Math.floor(worldLeft / step) * step;
      const startY = Math.floor(worldTop / step) * step;
      ctx.beginPath();
      for (let x = startX; x <= worldRight; x += step) {
        ctx.moveTo(x, worldTop);
        ctx.lineTo(x, worldBottom);
      }
      for (let y = startY; y <= worldBottom; y += step) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (layout === 'grid') {
    if (showLayoutLines) {
      const step = getGridStep(gridDensity);
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = linePrimary;
      const startX = Math.floor(worldLeft / step) * step;
      const startY = Math.floor(worldTop / step) * step;
      ctx.beginPath();
      for (let x = startX; x <= worldRight; x += step) {
        ctx.moveTo(x, worldTop);
        ctx.lineTo(x, worldBottom);
      }
      for (let y = startY; y <= worldBottom; y += step) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }
  } else if (layout === 'dotted') {
    if (showLayoutLines) {
      const step = 32;
      ctx.fillStyle = customLineColor
        ? hexToRgba(customLineColor, 0.55)
        : isDarkBg
        ? 'rgba(203, 213, 225, 0.32)'
        : 'rgba(71, 85, 105, 0.28)';
      const startX = Math.floor(worldLeft / step) * step;
      const startY = Math.floor(worldTop / step) * step;
      const r = Math.max(1.2 / zoom, 1.5 * (0.65 + 0.35 * safeLineWidth));
      for (let x = startX; x <= worldRight; x += step) {
        for (let y = startY; y <= worldBottom; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else if (
    layout === 'ruled' ||
    layout === 'narrowRuled' ||
    layout === 'wideRuled' ||
    layout === 'rightMarginRuled' ||
    layout === 'doubleMarginRuled'
  ) {
    const step = layout === 'narrowRuled' ? 28 : layout === 'wideRuled' ? 62 : 44;
    ctx.lineWidth = safeLineWidth / zoom;
    if (showLayoutLines) {
      ctx.strokeStyle = linePrimary;
      const startY = Math.floor(worldTop / step) * step;
      ctx.beginPath();
      for (let y = startY; y <= worldBottom; y += step) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }
    if (showMarginLine) {
      const marginOffset = isCompact ? 42 : 90;
      ctx.strokeStyle = lineRed;
      ctx.beginPath();
      if (layout === 'rightMarginRuled' || layout === 'doubleMarginRuled') {
        const rightMarginX = width - marginOffset;
        ctx.moveTo(rightMarginX, worldTop);
        ctx.lineTo(rightMarginX, worldBottom);
      }
      if (layout !== 'rightMarginRuled') {
        const leftMarginX = marginOffset;
        ctx.moveTo(leftMarginX, worldTop);
        ctx.lineTo(leftMarginX, worldBottom);
      }
      ctx.stroke();
    }
  } else if (layout === 'ruled9') {
    // Arabic 9-line copybook block spacing
    const groupH = 260;
    const lineGap = 24;
    const startGroup = Math.floor(worldTop / groupH) * groupH;
    ctx.lineWidth = safeLineWidth / zoom;
    for (let gy = startGroup; gy <= worldBottom; gy += groupH) {
      if (showLayoutLines) {
        ctx.strokeStyle = linePrimary;
        ctx.beginPath();
        for (let i = 0; i < 9; i++) {
          const y = gy + i * lineGap;
          ctx.moveTo(worldLeft, y);
          ctx.lineTo(worldRight, y);
        }
        ctx.stroke();
      }
      if (showMarginLine) {
        // Baseline highlight on line 5
        ctx.strokeStyle = lineRed;
        ctx.beginPath();
        ctx.moveTo(worldLeft, gy + 5 * lineGap);
        ctx.lineTo(worldRight, gy + 5 * lineGap);
        ctx.stroke();
      }
    }
  } else if (layout === 'doubleLines') {
    // English handwriting paired lines (top ascender, dotted midline, baseline, descender)
    const blockH = 92;
    const startY = Math.floor(worldTop / blockH) * blockH;
    ctx.lineWidth = safeLineWidth / zoom;
    for (let y = startY; y <= worldBottom; y += blockH) {
      if (showLayoutLines) {
        ctx.strokeStyle = linePrimary;
        ctx.beginPath();
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
        ctx.moveTo(worldLeft, y + 36);
        ctx.lineTo(worldRight, y + 36);
        ctx.stroke();
      }

      if (showMarginLine) {
        ctx.save();
        ctx.setLineDash([5 / zoom, 5 / zoom]);
        ctx.strokeStyle = lineRed;
        ctx.beginPath();
        ctx.moveTo(worldLeft, y + 18);
        ctx.lineTo(worldRight, y + 18);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (layout === 'english4Line') {
    // Classic 4-line English handwriting guide (ascender, dotted midline, solid baseline, descender)
    const band = 20;
    const blockH = 104;
    const startY = Math.floor(worldTop / blockH) * blockH;
    ctx.lineWidth = safeLineWidth / zoom;
    for (let y = startY; y <= worldBottom; y += blockH) {
      if (showLayoutLines) {
        ctx.strokeStyle = linePrimary;
        ctx.beginPath();
        // Top ascender line
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
        // Bottom descender line
        ctx.moveTo(worldLeft, y + band * 3);
        ctx.lineTo(worldRight, y + band * 3);
        ctx.stroke();

        // Dotted midline
        ctx.save();
        ctx.setLineDash([5 / zoom, 5 / zoom]);
        ctx.strokeStyle = lineSecondary;
        ctx.beginPath();
        ctx.moveTo(worldLeft, y + band);
        ctx.lineTo(worldRight, y + band);
        ctx.stroke();
        ctx.restore();
      }
      if (showMarginLine) {
        // Bold red/accent baseline
        ctx.strokeStyle = lineRed;
        ctx.lineWidth = Math.max(1.1, safeLineWidth * 1.45) / zoom;
        ctx.beginPath();
        ctx.moveTo(worldLeft, y + band * 2);
        ctx.lineTo(worldRight, y + band * 2);
        ctx.stroke();
        ctx.lineWidth = safeLineWidth / zoom;
      }
    }
  } else if (layout === 'arabicCalligraphy4') {
    // Traditional Arabic handwriting guide: top (علوي), bearer (حامل الحرف), baseline (أساس), bottom (وهمي سفلي)
    const topOff = 0;
    const bearerOff = 24;
    const baseOff = 48;
    const descOff = 70;
    const blockH = 102;
    const startY = Math.floor(worldTop / blockH) * blockH;
    ctx.lineWidth = safeLineWidth / zoom;
    for (let y = startY; y <= worldBottom; y += blockH) {
      if (showLayoutLines) {
        ctx.save();
        ctx.setLineDash([6 / zoom, 4 / zoom]);
        ctx.strokeStyle = lineSecondary;
        ctx.beginPath();
        ctx.moveTo(worldLeft, y + topOff);
        ctx.lineTo(worldRight, y + topOff);
        ctx.moveTo(worldLeft, y + descOff);
        ctx.lineTo(worldRight, y + descOff);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = linePrimary;
        ctx.beginPath();
        ctx.moveTo(worldLeft, y + bearerOff);
        ctx.lineTo(worldRight, y + bearerOff);
        ctx.stroke();
      }
      if (showMarginLine) {
        ctx.strokeStyle = lineRed;
        ctx.lineWidth = Math.max(1.2, safeLineWidth * 1.65) / zoom;
        ctx.beginPath();
        ctx.moveTo(worldLeft, y + baseOff);
        ctx.lineTo(worldRight, y + baseOff);
        ctx.stroke();
        ctx.lineWidth = safeLineWidth / zoom;
      }
    }
  } else if (layout === 'frenchSeyes') {
    // French Séyès ruling: 32px vertical squares with 4 horizontal 8px subdivisions + left margin
    const major = 48;
    const minor = major / 4;
    const startX = Math.floor(worldLeft / major) * major;
    const startY = Math.floor(worldTop / major) * major;
    if (showLayoutLines) {
      ctx.lineWidth = (safeLineWidth * 0.72) / zoom;
      ctx.strokeStyle = lineSecondary;
      ctx.beginPath();
      for (let y = Math.floor(worldTop / minor) * minor; y <= worldBottom; y += minor) {
        if (Math.abs(y % major) < 0.01) continue;
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();

      ctx.lineWidth = Math.max(0.9, safeLineWidth * 1.25) / zoom;
      ctx.strokeStyle = linePrimary;
      ctx.beginPath();
      for (let x = startX; x <= worldRight; x += major) {
        ctx.moveTo(x, worldTop);
        ctx.lineTo(x, worldBottom);
      }
      for (let y = startY; y <= worldBottom; y += major) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }
    if (showMarginLine) {
      const marginX = isCompact ? 42 : 96;
      ctx.strokeStyle = lineRed;
      ctx.lineWidth = Math.max(1.1, safeLineWidth * 1.45) / zoom;
      ctx.beginPath();
      ctx.moveTo(marginX, worldTop);
      ctx.lineTo(marginX, worldBottom);
      ctx.stroke();
    }
  } else if (layout === 'slantCalligraphy') {
    // Horizontal writing baselines with 52-degree copperplate/italic slant guide lines
    const rowH = 54;
    const slantStep = 56;
    const startY = Math.floor(worldTop / rowH) * rowH;
    const tanSlant = Math.tan((52 * Math.PI) / 180);
    const totalH = worldBottom - worldTop;
    const runX = totalH / tanSlant;

    if (showLayoutLines) {
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = linePrimary;
      ctx.beginPath();
      for (let y = startY; y <= worldBottom; y += rowH) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }
    if (showMarginLine) {
      ctx.lineWidth = (safeLineWidth * 0.85) / zoom;
      ctx.strokeStyle = customAccentLineColor ? hexToRgba(customAccentLineColor, 0.35) : lineSecondary;
      ctx.beginPath();
      const startX = Math.floor((worldLeft - runX) / slantStep) * slantStep;
      for (let x = startX; x <= worldRight + runX; x += slantStep) {
        ctx.moveTo(x, worldBottom);
        ctx.lineTo(x + runX, worldTop);
      }
      ctx.stroke();
    }
  } else if (layout === 'crossGrid') {
    if (showLayoutLines) {
      const step = getGridStep(gridDensity);
      const arm = Math.max(3.5, Math.min(7, step * 0.16));
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = linePrimary;
      const startX = Math.floor(worldLeft / step) * step;
      const startY = Math.floor(worldTop / step) * step;
      ctx.beginPath();
      for (let x = startX; x <= worldRight; x += step) {
        for (let y = startY; y <= worldBottom; y += step) {
          ctx.moveTo(x - arm, y);
          ctx.lineTo(x + arm, y);
          ctx.moveTo(x, y - arm);
          ctx.lineTo(x, y + arm);
        }
      }
      ctx.stroke();
    }
  } else if (layout === 'engineeringGrid') {
    // Minor fine squares + bold major 5x5 grid blocks
    const minor = Math.max(12, Math.round(getGridStep(gridDensity) / 3));
    const major = minor * 5;
    const startXMin = Math.floor(worldLeft / minor) * minor;
    const startYMin = Math.floor(worldTop / minor) * minor;
    if (showLayoutLines) {
      ctx.lineWidth = (safeLineWidth * 0.65) / zoom;
      ctx.strokeStyle = lineSecondary;
      ctx.beginPath();
      for (let x = startXMin; x <= worldRight; x += minor) {
        if (Math.abs(x % major) < 0.01) continue;
        ctx.moveTo(x, worldTop);
        ctx.lineTo(x, worldBottom);
      }
      for (let y = startYMin; y <= worldBottom; y += minor) {
        if (Math.abs(y % major) < 0.01) continue;
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }
    if (showMarginLine) {
      const startXMaj = Math.floor(worldLeft / major) * major;
      const startYMaj = Math.floor(worldTop / major) * major;
      ctx.lineWidth = Math.max(1, safeLineWidth * 1.45) / zoom;
      ctx.strokeStyle = customAccentLineColor ? hexToRgba(customAccentLineColor, 0.55) : linePrimary;
      ctx.beginPath();
      for (let x = startXMaj; x <= worldRight; x += major) {
        ctx.moveTo(x, worldTop);
        ctx.lineTo(x, worldBottom);
      }
      for (let y = startYMaj; y <= worldBottom; y += major) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }
  } else if (layout === 'hexagonalGrid') {
    if (showLayoutLines) {
      const r = isCompact ? 24 : 30;
      const hexH = Math.sqrt(3) * r;
      const colStep = r * 1.5;
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = linePrimary;
      const startCol = Math.floor(worldLeft / colStep) - 1;
      const endCol = Math.ceil(worldRight / colStep) + 1;
      const startRow = Math.floor(worldTop / hexH) - 1;
      const endRow = Math.ceil(worldBottom / hexH) + 1;

      ctx.beginPath();
      for (let col = startCol; col <= endCol; col++) {
        const cx = col * colStep;
        const yOffset = Math.abs(col) % 2 === 1 ? hexH / 2 : 0;
        for (let row = startRow; row <= endRow; row++) {
          const cy = row * hexH + yOffset;
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i;
            const px = cx + r * Math.cos(a);
            const py = cy + r * Math.sin(a);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }
      }
      ctx.stroke();
    }
  } else if (layout === 'polarGrid') {
    const cx = width / 2;
    const cy = height / 2;
    const ringStep = isCompact ? 34 : 44;
    const maxR = Math.hypot(
      Math.max(Math.abs(worldLeft - cx), Math.abs(worldRight - cx)),
      Math.max(Math.abs(worldTop - cy), Math.abs(worldBottom - cy))
    );
    if (showLayoutLines) {
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = lineSecondary;
      ctx.beginPath();
      for (let r = ringStep; r <= maxR + ringStep; r += ringStep) {
        ctx.moveTo(cx + r, cy);
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = (deg * Math.PI) / 180;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(rad) * maxR, cy + Math.sin(rad) * maxR);
      }
      ctx.stroke();
    }
    if (showMarginLine) {
      ctx.lineWidth = Math.max(1.2, safeLineWidth * 1.6) / zoom;
      ctx.strokeStyle = customAccentLineColor ? hexToRgba(customAccentLineColor, 0.85) : lineRed;
      ctx.beginPath();
      ctx.moveTo(worldLeft, cy);
      ctx.lineTo(worldRight, cy);
      ctx.moveTo(cx, worldTop);
      ctx.lineTo(cx, worldBottom);
      ctx.stroke();

      // Subtle degree markers on outer visible circle
      const labelR = Math.min(maxR * 0.72, Math.min(width, height) * 0.41);
      if (labelR > ringStep * 1.5) {
        ctx.fillStyle = customAccentLineColor
          ? hexToRgba(customAccentLineColor, 0.9)
          : isDarkBg
          ? '#CBD5E1'
          : '#334155';
        ctx.font = `${Math.max(10, 11 / zoom)}px "IBM Plex Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let deg = 0; deg < 360; deg += 30) {
          const rad = (deg * Math.PI) / 180;
          ctx.fillText(
            `${formatNum(deg, numeralMode)}°`,
            cx + Math.cos(rad) * labelR,
            cy - Math.sin(rad) * labelR
          );
        }
      }
    }
  } else if (layout === 'firstQuadrant') {
    const step = 40;
    const ox = isCompact ? 46 : 76;
    const oy = height - (isCompact ? 96 : 112);
    const xEnd = Math.max(width, worldRight);
    const yStart = Math.min(0, worldTop);

    if (showLayoutLines) {
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = lineSecondary;
      ctx.beginPath();
      for (let x = ox; x <= xEnd; x += step) {
        ctx.moveTo(x, oy);
        ctx.lineTo(x, yStart);
      }
      for (let y = oy; y >= yStart; y -= step) {
        ctx.moveTo(ox, y);
        ctx.lineTo(xEnd, y);
      }
      ctx.stroke();
    }
    if (showMarginLine) {
      ctx.strokeStyle = customAccentLineColor
        ? hexToRgba(customAccentLineColor, 0.9)
        : isDarkBg
        ? '#E2E8F0'
        : '#0F172A';
      ctx.lineWidth = Math.max(1.3, safeLineWidth * 2) / zoom;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(xEnd, oy);
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox, yStart);
      ctx.stroke();

      ctx.fillStyle = customAccentLineColor
        ? hexToRgba(customAccentLineColor, 0.9)
        : isDarkBg
        ? '#CBD5E1'
        : '#334155';
      ctx.font = `${Math.max(10, 12 / zoom)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const labelStride = zoom < 0.45 ? 5 : zoom < 0.7 ? 2 : 1;
      for (let i = 0; ox + i * step <= xEnd && i <= 40; i++) {
        if (i > 0 && i % labelStride === 0) {
          ctx.fillText(formatNum(i, numeralMode), ox + i * step, oy + 6 / zoom);
        }
      }
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let i = 1; oy - i * step >= yStart && i <= 40; i++) {
        if (i % labelStride === 0) {
          ctx.fillText(formatNum(i, numeralMode), ox - 8 / zoom, oy - i * step);
        }
      }
    }
  } else if (layout === 'isometric') {
    if (showLayoutLines) {
      const step = 48;
      const dx = step * Math.cos(Math.PI / 6);
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = lineSecondary;

      const startX = Math.floor(worldLeft / dx) * dx - dx * 2;
      ctx.beginPath();
      for (let x = startX; x <= worldRight + dx * 2; x += dx) {
        ctx.moveTo(x, worldTop);
        ctx.lineTo(x, worldBottom);
      }
      ctx.stroke();

      const span = worldRight - worldLeft + (worldBottom - worldTop) * 2;
      const startY = Math.floor((worldTop - span) / step) * step;
      ctx.beginPath();
      for (let y = startY; y <= worldBottom + span; y += step) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y + (worldRight - worldLeft) * Math.tan(Math.PI / 6));
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y - (worldRight - worldLeft) * Math.tan(Math.PI / 6));
      }
      ctx.stroke();
    }
  } else if (layout === 'coordinate') {
    const step = 40;
    const originX = Math.round(width / (2 * zoom) / step) * step;
    const originY = Math.round(height / (2 * zoom) / step) * step;
    const startX = Math.floor(worldLeft / step) * step;
    const startY = Math.floor(worldTop / step) * step;

    if (showLayoutLines) {
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = lineSecondary;

      ctx.beginPath();
      for (let x = startX; x <= worldRight; x += step) {
        ctx.moveTo(x, worldTop);
        ctx.lineTo(x, worldBottom);
      }
      for (let y = startY; y <= worldBottom; y += step) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }

    if (showMarginLine) {
      // Axes snap cleanly to center of initial device viewport (locked in world coordinates while panning)
      const ax = Math.round(width / 2 / step) * step;
      const ay = Math.round(height / 2 / step) * step;
      ctx.strokeStyle = customAccentLineColor
        ? hexToRgba(customAccentLineColor, 0.9)
        : isDarkBg
        ? '#E2E8F0'
        : '#0F172A';
      ctx.lineWidth = Math.max(1.2, safeLineWidth * 2) / zoom;
      ctx.beginPath();
      ctx.moveTo(worldLeft, ay);
      ctx.lineTo(worldRight, ay);
      ctx.moveTo(ax, worldTop);
      ctx.lineTo(ax, worldBottom);
      ctx.stroke();

      // Ticks and numbers (stride adapts on zoomed-out views so labels stay readable)
      ctx.fillStyle = customAccentLineColor
        ? hexToRgba(customAccentLineColor, 0.9)
        : isDarkBg
        ? '#CBD5E1'
        : '#334155';
      ctx.font = `${Math.max(10, 12 / zoom)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const labelStride = zoom < 0.35 ? 5 : zoom < 0.65 ? 2 : 1;
      for (let x = startX; x <= worldRight; x += step) {
        const unit = Math.round((x - ax) / step);
        if (unit !== 0 && Math.abs(unit) <= 40 && unit % labelStride === 0) {
          ctx.fillText(formatNum(unit, numeralMode), x, ay + 6 / zoom);
        }
      }
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let y = startY; y <= worldBottom; y += step) {
        const unit = Math.round((ay - y) / step);
        if (unit !== 0 && Math.abs(unit) <= 40 && unit % labelStride === 0) {
          ctx.fillText(formatNum(unit, numeralMode), ax - 8 / zoom, y);
        }
      }
    }
    void originX;
    void originY;
  } else if (layout === 'musicStaff') {
    if (showLayoutLines) {
      // 5-line crisp musical staves across viewport
      const blockH = 132;
      const gap = 11;
      const startY = Math.floor(worldTop / blockH) * blockH;
      ctx.lineWidth = (safeLineWidth * 1.15) / zoom;
      ctx.strokeStyle = customLineColor
        ? hexToRgba(customLineColor, 0.65)
        : isDarkBg
        ? 'rgba(226, 232, 240, 0.36)'
        : 'rgba(51, 65, 85, 0.34)';
      ctx.beginPath();
      for (let y = startY; y <= worldBottom; y += blockH) {
        for (let i = 0; i < 5; i++) {
          const ly = y + 36 + i * gap;
          ctx.moveTo(worldLeft, ly);
          ctx.lineTo(worldRight, ly);
        }
      }
      ctx.stroke();
    }
  } else if (layout === 'handwritingBox' || layout === 'tianZiGe') {
    // Primary handwriting & digit starter squares with subtle center crosshairs (and diagonals for Tian Zi Ge)
    const cell = isCompact ? 50 : 62;
    const rowGap = 18;
    const blockH = cell + rowGap;
    const startX = Math.floor(worldLeft / cell) * cell;
    const startY = Math.floor(worldTop / blockH) * blockH;
    ctx.lineWidth = safeLineWidth / zoom;
    if (showLayoutLines) {
      ctx.strokeStyle = linePrimary;
      ctx.beginPath();
      for (let y = startY; y <= worldBottom; y += blockH) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
        ctx.moveTo(worldLeft, y + cell);
        ctx.lineTo(worldRight, y + cell);
        for (let x = startX; x <= worldRight; x += cell) {
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + cell);
        }
      }
      ctx.stroke();
    }

    if (showMarginLine) {
      ctx.save();
      ctx.setLineDash([4 / zoom, 4 / zoom]);
      ctx.strokeStyle = customAccentLineColor ? hexToRgba(customAccentLineColor, 0.55) : lineSecondary;
      ctx.beginPath();
      for (let y = startY; y <= worldBottom; y += blockH) {
        ctx.moveTo(worldLeft, y + cell / 2);
        ctx.lineTo(worldRight, y + cell / 2);
        for (let x = startX; x <= worldRight; x += cell) {
          ctx.moveTo(x + cell / 2, y);
          ctx.lineTo(x + cell / 2, y + cell);
          if (layout === 'tianZiGe') {
            ctx.moveTo(x, y);
            ctx.lineTo(x + cell, y + cell);
            ctx.moveTo(x + cell, y);
            ctx.lineTo(x, y + cell);
          }
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  } else if (layout === 'cornell') {
    // Responsive Cornell Notes divider (adapts cleanly to mobile vs wide screens and infinite panning)
    const headerY = isCompact ? 72 : 92;
    const footerY = height - (isCompact ? 96 : 120);
    const cueX = Math.min(260, Math.max(96, width * 0.27));
    const xMin = Math.min(0, worldLeft);
    const xMax = Math.max(width, worldRight);
    const step = 38;
    if (showLayoutLines) {
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = linePrimary;
      ctx.beginPath();
      for (let y = headerY + step; y < footerY; y += step) {
        ctx.moveTo(cueX, y);
        ctx.lineTo(xMax, y);
      }
      ctx.stroke();
    }

    if (showMarginLine) {
      ctx.strokeStyle = lineRed;
      ctx.lineWidth = Math.max(1.2, safeLineWidth * 1.8) / zoom;
      ctx.beginPath();
      ctx.moveTo(xMin, headerY);
      ctx.lineTo(xMax, headerY);
      ctx.moveTo(cueX, headerY);
      ctx.lineTo(cueX, footerY);
      ctx.moveTo(xMin, footerY);
      ctx.lineTo(xMax, footerY);
      ctx.stroke();
    }
  } else if (layout === 'twoColumns' || layout === 'threeColumns') {
    const cols = layout === 'twoColumns' ? 2 : 3;
    const headerY = isCompact ? 68 : 88;
    const step = 42;
    const startY = Math.max(headerY + step, Math.floor(worldTop / step) * step);
    if (showLayoutLines) {
      ctx.lineWidth = safeLineWidth / zoom;
      ctx.strokeStyle = linePrimary;
      ctx.beginPath();
      for (let y = startY; y <= worldBottom; y += step) {
        ctx.moveTo(worldLeft, y);
        ctx.lineTo(worldRight, y);
      }
      ctx.stroke();
    }
    if (showMarginLine) {
      ctx.strokeStyle = lineRed;
      ctx.lineWidth = Math.max(1.2, safeLineWidth * 1.75) / zoom;
      ctx.beginPath();
      ctx.moveTo(worldLeft, headerY);
      ctx.lineTo(worldRight, headerY);
      for (let c = 1; c < cols; c++) {
        const cx = (width * c) / cols;
        ctx.moveTo(cx, worldTop);
        ctx.lineTo(cx, worldBottom);
      }
      ctx.stroke();
    }
  } else if (layout === 'weeklyPlanner') {
    // Clean 7-day planner grid with header strip and gentle horizontal note lines
    const padX = isCompact ? 18 : 42;
    const topY = isCompact ? 70 : 88;
    const botY = height - (isCompact ? 96 : 114);
    const usableW = Math.max(240, width - padX * 2);
    const usableH = Math.max(200, botY - topY);
    const cols = isCompact ? 2 : 4;
    const rows = isCompact ? 4 : 2;
    const cellW = usableW / cols;
    const cellH = usableH / rows;
    const daysAr = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'ملاحظات'];
    const daysEn = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Notes'];
    ctx.lineWidth = safeLineWidth / zoom;

    for (let i = 0; i < 8; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = padX + c * cellW;
      const y = topY + r * cellH;
      const gap = 8;
      const bx = x + gap / 2;
      const by = y + gap / 2;
      const bw = cellW - gap;
      const bh = cellH - gap;

      if (showMarginLine) {
        ctx.strokeStyle = lineRed;
        ctx.lineWidth = Math.max(1.1, safeLineWidth * 1.4) / zoom;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.beginPath();
        ctx.moveTo(bx, by + 26);
        ctx.lineTo(bx + bw, by + 26);
        ctx.stroke();
      }
      if (showLayoutLines) {
        ctx.lineWidth = (safeLineWidth * 0.85) / zoom;
        ctx.strokeStyle = linePrimary;
        ctx.beginPath();
        for (let ly = by + 50; ly < by + bh - 8; ly += 24) {
          ctx.moveTo(bx + 8, ly);
          ctx.lineTo(bx + bw - 8, ly);
        }
        ctx.stroke();
      }
      ctx.fillStyle = customAccentLineColor
        ? hexToRgba(customAccentLineColor, 0.88)
        : isDarkBg
        ? '#E2E8F0'
        : '#334155';
      ctx.font = `700 ${Math.max(10, 12 / zoom)}px "Cairo", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${daysAr[i]} · ${daysEn[i].slice(0, 3)}`, bx + bw / 2, by + 13);
    }
  } else if (layout === 'storyboard') {
    // Crisp 6-frame storyboard / comic layout with caption lines under each frame
    const padX = isCompact ? 18 : 48;
    const topY = isCompact ? 72 : 92;
    const botY = height - (isCompact ? 98 : 116);
    const cols = isCompact ? 2 : 3;
    const rows = isCompact ? 3 : 2;
    const gapX = isCompact ? 12 : 22;
    const gapY = isCompact ? 14 : 22;
    const frameW = Math.max(80, (width - padX * 2 - gapX * (cols - 1)) / cols);
    const frameH = Math.max(80, (botY - topY - gapY * (rows - 1)) / rows);
    const captionH = Math.min(44, frameH * 0.28);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const fx = padX + c * (frameW + gapX);
        const fy = topY + r * (frameH + gapY);
        if (showMarginLine) {
          ctx.strokeStyle = customAccentLineColor ? hexToRgba(customAccentLineColor, 0.72) : linePrimary;
          ctx.lineWidth = Math.max(1.2, safeLineWidth * 1.5) / zoom;
          ctx.strokeRect(fx, fy, frameW, frameH - captionH);
        }
        if (showLayoutLines) {
          ctx.strokeStyle = lineSecondary;
          ctx.lineWidth = safeLineWidth / zoom;
          ctx.beginPath();
          ctx.moveTo(fx, fy + frameH - captionH + 14);
          ctx.lineTo(fx + frameW, fy + frameH - captionH + 14);
          ctx.moveTo(fx, fy + frameH - captionH + 30);
          ctx.lineTo(fx + frameW, fy + frameH - captionH + 30);
          ctx.stroke();
        }
      }
    }
  } else if (layout === 'checklist') {
    // Ruled lines with checkbox squares along the margin
    const step = 46;
    const boxSize = 18;
    const boxX = isCompact ? 24 : 74;
    const lineStart = boxX + boxSize + 14;
    const startY = Math.floor(worldTop / step) * step;
    ctx.lineWidth = safeLineWidth / zoom;
    for (let y = startY; y <= worldBottom; y += step) {
      if (showLayoutLines) {
        ctx.strokeStyle = linePrimary;
        ctx.beginPath();
        ctx.moveTo(lineStart, y);
        ctx.lineTo(worldRight, y);
        ctx.stroke();
      }
      if (showMarginLine) {
        ctx.strokeStyle = lineRed;
        ctx.strokeRect(boxX, y - boxSize - 4, boxSize, boxSize);
      }
    }
  }

  if (showGridOverlay && layout !== 'grid') {
    const step = getGridStep(gridDensity);
    ctx.lineWidth = safeLineWidth / zoom;
    ctx.strokeStyle = lineSecondary;
    const startX = Math.floor(worldLeft / step) * step;
    const startY = Math.floor(worldTop / step) * step;
    ctx.beginPath();
    for (let x = startX; x <= worldRight; x += step) {
      ctx.moveTo(x, worldTop);
      ctx.lineTo(x, worldBottom);
    }
    for (let y = startY; y <= worldBottom; y += step) {
      ctx.moveTo(worldLeft, y);
      ctx.lineTo(worldRight, y);
    }
    ctx.stroke();
  }

  ctx.restore();
}

export function isColorDark(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

export function drawStrokeElement(
  ctx: CanvasRenderingContext2D,
  el: StrokeElement,
  turboMode: boolean
) {
  const pts = el.points;
  if (pts.length === 0) return;

  ctx.save();
  ctx.globalAlpha = el.opacity;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (el.tool === 'pixelEraser') {
    ctx.globalCompositeOperation = 'destination-out';
    if (pts.length === 1) {
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, el.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = el.size;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const midX = (pts[i - 1].x + pts[i].x) / 2;
        const midY = (pts[i - 1].y + pts[i].y) / 2;
        ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, midX, midY);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (el.tool === 'highlighter') {
    ctx.globalAlpha = Math.min(0.38, el.opacity * 0.42);
    const width = Math.max(12, el.size * 2.1);
    if (pts.length === 1) {
      ctx.fillStyle = el.color;
      ctx.fillRect(pts[0].x - width / 2, pts[0].y - width / 2, width, width);
    } else {
      ctx.strokeStyle = el.color;
      ctx.lineWidth = width;
      ctx.lineCap = 'square';
      drawSmoothPath(ctx, pts);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (el.tool === 'spray') {
    ctx.fillStyle = el.color;
    const radius = Math.max(8, el.size * 1.4);
    const seeds = el.spraySeeds;
    if (seeds && seeds.length > 0) {
      for (const s of seeds) {
        ctx.beginPath();
        ctx.arc(s.dx, s.dy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (let i = 0; i < pts.length; i += 2) {
        const p = pts[i];
        for (let k = 0; k < 6; k++) {
          const angle = ((i * 31 + k * 73) % 360) * (Math.PI / 180);
          const dist = (((i * 17 + k * 43) % 100) / 100) * radius;
          ctx.fillRect(p.x + Math.cos(angle) * dist, p.y + Math.sin(angle) * dist, 1.8, 1.8);
        }
      }
    }
    ctx.restore();
    return;
  }

  if (el.tool === 'chalk') {
    if (pts.length === 1) {
      ctx.fillStyle = el.color;
      ctx.globalAlpha = el.opacity * 0.72;
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, el.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = el.color;
      ctx.lineWidth = el.size;
      ctx.globalAlpha = el.opacity * 0.72;
      drawSmoothPath(ctx, pts);
      ctx.stroke();
      if (!turboMode) {
        ctx.globalAlpha = el.opacity * 0.35;
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = Math.max(1, el.size * 0.65);
        ctx.translate(1.2, -0.8);
        drawSmoothPath(ctx, pts);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  if (el.tool === 'calligraphy') {
    // Angled nib chisel tip (-40 deg) for authentic Arabic calligraphy feel
    ctx.fillStyle = el.color;
    const nibAngle = -Math.PI / 4.5;
    const nibHalf = Math.max(3, el.size * 0.65);
    const dx = Math.cos(nibAngle) * nibHalf;
    const dy = Math.sin(nibAngle) * nibHalf;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x - dx, pts[0].y - dy);
      ctx.lineTo(pts[0].x + dx, pts[0].y + dy);
      ctx.lineTo(pts[0].x + dx + 2, pts[0].y + dy + 2);
      ctx.lineTo(pts[0].x - dx + 2, pts[0].y - dy + 2);
      ctx.closePath();
      ctx.fill();
    } else {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        ctx.beginPath();
        ctx.moveTo(p0.x - dx, p0.y - dy);
        ctx.lineTo(p0.x + dx, p0.y + dy);
        ctx.lineTo(p1.x + dx, p1.y + dy);
        ctx.lineTo(p1.x - dx, p1.y - dy);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (el.tool === 'brush') {
    const brushW = el.size * 1.35;
    if (!turboMode) {
      ctx.shadowColor = el.color;
      ctx.shadowBlur = Math.max(3, el.size * 0.45);
    }
    if (pts.length === 1) {
      ctx.fillStyle = el.color;
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, brushW / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = el.color;
      ctx.lineWidth = brushW;
      drawSmoothPath(ctx, pts);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Standard pressure-sensitive smooth pen
  ctx.strokeStyle = el.color;
  if (pts.length === 1) {
    ctx.fillStyle = el.color;
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, el.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const hasPressure = !turboMode && pts.some((p) => p.pressure && p.pressure !== 0.5);
  if (!hasPressure) {
    ctx.lineWidth = el.size;
    drawSmoothPath(ctx, pts);
    ctx.stroke();
  } else {
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const press = ((p0.pressure ?? 0.5) + (p1.pressure ?? 0.5)) / 2;
      ctx.lineWidth = Math.max(1, el.size * (0.45 + press * 1.1));
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawSmoothPath(ctx: CanvasRenderingContext2D, pts: Point[]) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

export function drawShapeElement(ctx: CanvasRenderingContext2D, el: ShapeElement) {
  ctx.save();
  ctx.globalAlpha = el.opacity;
  ctx.strokeStyle = el.color;
  ctx.lineWidth = el.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const cx = el.x + el.width / 2;
  const cy = el.y + el.height / 2;
  if (el.rotation) {
    ctx.translate(cx, cy);
    ctx.rotate((el.rotation * Math.PI) / 180);
    ctx.translate(-cx, -cy);
  }

  const x1 = el.x;
  const y1 = el.y;
  const x2 = el.x + el.width;
  const y2 = el.y + el.height;

  const x = Math.min(x1, x2);
  const y = Math.min(y1, y2);
  const w = Math.max(2, Math.abs(el.width));
  const h = Math.max(2, Math.abs(el.height));

  if (el.gradientColors && el.gradientColors.length === 2) {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, el.gradientColors[0]);
    grad.addColorStop(1, el.gradientColors[1]);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = el.fillColor || el.color;
  }

  const applyFillAndStroke = (closeFill = true) => {
    if (el.filled && closeFill) {
      ctx.globalAlpha = el.gradientColors ? el.opacity * 0.48 : el.opacity * 0.28;
      ctx.fill();
      ctx.globalAlpha = el.opacity;
    }
    ctx.stroke();
  };

  // --- 1D Lines, Curves, Arrows, Axes ---
  if (
    el.shape === 'line' ||
    el.shape === 'dottedLine' ||
    el.shape === 'dashedLine' ||
    el.shape === 'arrow' ||
    el.shape === 'dottedArrow' ||
    el.shape === 'doubleArrow'
  ) {
    if (el.shape === 'dottedLine' || el.shape === 'dottedArrow') {
      ctx.setLineDash([Math.max(2, el.strokeWidth * 0.9), Math.max(4, el.strokeWidth * 2.2)]);
    } else if (el.shape === 'dashedLine') {
      ctx.setLineDash([Math.max(8, el.strokeWidth * 3.5), Math.max(6, el.strokeWidth * 2)]);
    }
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (el.shape === 'arrow' || el.shape === 'dottedArrow' || el.shape === 'doubleArrow') {
      drawArrowHead(ctx, x1, y1, x2, y2, el.strokeWidth);
    }
    if (el.shape === 'doubleArrow') {
      drawArrowHead(ctx, x2, y2, x1, y1, el.strokeWidth);
    }
    ctx.restore();
    return;
  }

  if (el.shape === 'parallelLines') {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const offset = Math.max(9, el.strokeWidth * 2.6);
    const ox = -Math.sin(angle) * offset;
    const oy = Math.cos(angle) * offset;
    ctx.beginPath();
    ctx.moveTo(x1 + ox, y1 + oy);
    ctx.lineTo(x2 + ox, y2 + oy);
    ctx.moveTo(x1 - ox, y1 - oy);
    ctx.lineTo(x2 - ox, y2 - oy);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (el.shape === 'curvedLine' || el.shape === 'curvedArrow') {
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(20, Math.hypot(dx, dy));
    const ctrlX = midX - (dy / len) * (len * 0.34);
    const ctrlY = midY + (dx / len) * (len * 0.34);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(ctrlX, ctrlY, x2, y2);
    ctx.stroke();
    if (el.shape === 'curvedArrow') {
      drawArrowHead(ctx, ctrlX, ctrlY, x2, y2, el.strokeWidth);
    }
    ctx.restore();
    return;
  }

  if (el.shape === 'polyline') {
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.78);
    ctx.lineTo(x + w * 0.3, y + h * 0.18);
    ctx.lineTo(x + w * 0.65, y + h * 0.85);
    ctx.lineTo(x + w, y + h * 0.15);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (el.shape === 'axes2d') {
    const ox = x + w / 2;
    const oy = y + h / 2;
    ctx.beginPath();
    // X-axis
    ctx.moveTo(x, oy);
    ctx.lineTo(x + w, oy);
    // Y-axis
    ctx.moveTo(ox, y + h);
    ctx.lineTo(ox, y);
    ctx.stroke();
    // Arrowheads
    drawArrowHead(ctx, x, oy, x + w, oy, el.strokeWidth);
    drawArrowHead(ctx, x + w, oy, x, oy, el.strokeWidth);
    drawArrowHead(ctx, ox, y + h, ox, y, el.strokeWidth);
    drawArrowHead(ctx, ox, y, ox, y + h, el.strokeWidth);
    // Ticks
    const tickStep = Math.max(18, Math.min(w, h) / 6);
    const tSize = Math.max(4, el.strokeWidth * 1.4);
    ctx.beginPath();
    for (let tx = ox + tickStep; tx < x + w - 12; tx += tickStep) {
      ctx.moveTo(tx, oy - tSize);
      ctx.lineTo(tx, oy + tSize);
    }
    for (let tx = ox - tickStep; tx > x + 12; tx -= tickStep) {
      ctx.moveTo(tx, oy - tSize);
      ctx.lineTo(tx, oy + tSize);
    }
    for (let ty = oy + tickStep; ty < y + h - 12; ty += tickStep) {
      ctx.moveTo(ox - tSize, ty);
      ctx.lineTo(ox + tSize, ty);
    }
    for (let ty = oy - tickStep; ty > y + 12; ty -= tickStep) {
      ctx.moveTo(ox - tSize, ty);
      ctx.lineTo(ox + tSize, ty);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  // --- 3D Interactive Solids ---
  if (el.shape === 'cube3d' || el.shape === 'cuboid3d') {
    const ratioD = el.shape === 'cube3d' ? 0.28 : 0.22;
    const sideW = el.shape === 'cube3d' ? Math.max(w, h) : w;
    const sideH = el.shape === 'cube3d' ? Math.max(w, h) : h;
    const d = Math.min(sideW, sideH) * ratioD;
    const fw = Math.max(10, sideW - d);
    const fh = Math.max(10, sideH - d);
    ctx.beginPath();
    ctx.rect(x, y + d, fw, fh);
    ctx.moveTo(x, y + d);
    ctx.lineTo(x + d, y);
    ctx.lineTo(x + d + fw, y);
    ctx.lineTo(x + fw, y + d);
    ctx.moveTo(x + fw, y + d + fh);
    ctx.lineTo(x + d + fw, y + fh);
    ctx.lineTo(x + d + fw, y);
    applyFillAndStroke();
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = el.opacity * 0.45;
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d, y + fh);
    ctx.lineTo(x, y + d + fh);
    ctx.moveTo(x + d, y + fh);
    ctx.lineTo(x + d + fw, y + fh);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (el.shape === 'sphere3d') {
    const r = Math.max(8, Math.min(w, h) / 2);
    const scx = x + w / 2;
    const scy = y + h / 2;
    ctx.save();
    const sGrad = ctx.createRadialGradient(scx - r * 0.35, scy - r * 0.35, r * 0.1, scx, scy, r);
    const baseHex = el.gradientColors ? el.gradientColors[0] : (el.fillColor || el.color);
    sGrad.addColorStop(0, '#FFFFFF');
    sGrad.addColorStop(0.45, baseHex);
    sGrad.addColorStop(1, el.color);
    ctx.beginPath();
    ctx.arc(scx, scy, r, 0, Math.PI * 2);
    if (el.filled) {
      ctx.globalAlpha = el.opacity * 0.38;
      ctx.fillStyle = sGrad;
      ctx.fill();
      ctx.globalAlpha = el.opacity;
    }
    ctx.stroke();
    // Equator ellipse front + dashed back
    ctx.beginPath();
    ctx.ellipse(scx, scy, r, r * 0.32, 0, 0, Math.PI);
    ctx.stroke();
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = el.opacity * 0.45;
    ctx.beginPath();
    ctx.ellipse(scx, scy, r, r * 0.32, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (el.shape === 'cylinder3d') {
    const rx = Math.max(6, w / 2);
    const ry = Math.max(5, Math.min(h * 0.18, rx * 0.4));
    const cylCx = x + rx;
    ctx.beginPath();
    ctx.ellipse(cylCx, y + ry, rx, ry, 0, 0, Math.PI * 2);
    ctx.moveTo(x, y + ry);
    ctx.lineTo(x, y + h - ry);
    ctx.ellipse(cylCx, y + h - ry, rx, ry, 0, Math.PI, 0, true);
    ctx.lineTo(x + w, y + ry);
    applyFillAndStroke();
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = el.opacity * 0.45;
    ctx.beginPath();
    ctx.ellipse(cylCx, y + h - ry, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (el.shape === 'cone3d') {
    const rx = Math.max(6, w / 2);
    const ry = Math.max(5, Math.min(h * 0.18, rx * 0.38));
    const apexX = x + rx;
    ctx.beginPath();
    ctx.moveTo(apexX, y);
    ctx.lineTo(x, y + h - ry);
    ctx.ellipse(apexX, y + h - ry, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    applyFillAndStroke();
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = el.opacity * 0.45;
    ctx.beginPath();
    ctx.ellipse(apexX, y + h - ry, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (el.shape === 'pyramid3d') {
    const apexX = x + w * 0.5;
    const apexY = y;
    const leftX = x;
    const leftY = y + h * 0.82;
    const frontX = x + w * 0.42;
    const frontY = y + h;
    const rightX = x + w;
    const rightY = y + h * 0.78;
    const backX = x + w * 0.58;
    const backY = y + h * 0.62;
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(leftX, leftY);
    ctx.lineTo(frontX, frontY);
    ctx.lineTo(rightX, rightY);
    ctx.lineTo(apexX, apexY);
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(frontX, frontY);
    applyFillAndStroke();
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = el.opacity * 0.45;
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.lineTo(backX, backY);
    ctx.lineTo(rightX, rightY);
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(backX, backY);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (el.shape === 'triangularPyramid3d') {
    const apexX = x + w * 0.5;
    const apexY = y;
    const p1x = x;
    const p1y = y + h * 0.85;
    const p2x = x + w * 0.55;
    const p2y = y + h;
    const p3x = x + w;
    const p3y = y + h * 0.72;
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(p3x, p3y);
    ctx.lineTo(apexX, apexY);
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(p2x, p2y);
    applyFillAndStroke();
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = el.opacity * 0.45;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p3x, p3y);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (el.shape === 'prism3d') {
    const d = w * 0.28;
    const f1x = x + (w - d) * 0.5;
    const f1y = y + d * 0.6;
    const f2x = x;
    const f2y = y + h;
    const f3x = x + w - d;
    const f3y = y + h;
    const b1x = f1x + d;
    const b1y = y;
    const b3x = x + w;
    const b3y = y + h - d * 0.6;
    ctx.beginPath();
    ctx.moveTo(f1x, f1y);
    ctx.lineTo(f2x, f2y);
    ctx.lineTo(f3x, f3y);
    ctx.closePath();
    ctx.moveTo(f1x, f1y);
    ctx.lineTo(b1x, b1y);
    ctx.lineTo(b3x, b3y);
    ctx.lineTo(f3x, f3y);
    applyFillAndStroke();
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = el.opacity * 0.45;
    ctx.beginPath();
    ctx.moveTo(f2x, f2y);
    ctx.lineTo(x + d, y + h - d * 0.6);
    ctx.lineTo(b1x, b1y);
    ctx.moveTo(x + d, y + h - d * 0.6);
    ctx.lineTo(b3x, b3y);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (el.shape === 'torus3d') {
    const tcx = x + w / 2;
    const tcy = y + h / 2;
    const outerRx = Math.max(10, w / 2);
    const outerRy = Math.max(8, h * 0.36);
    const innerRx = outerRx * 0.42;
    const innerRy = outerRy * 0.38;
    ctx.beginPath();
    ctx.ellipse(tcx, tcy, outerRx, outerRy, 0, 0, Math.PI * 2);
    if (el.filled) {
      ctx.ellipse(tcx, tcy, innerRx, innerRy, 0, 0, Math.PI * 2, true);
      ctx.globalAlpha = el.opacity * 0.3;
      ctx.fill();
      ctx.globalAlpha = el.opacity;
    }
    ctx.beginPath();
    ctx.ellipse(tcx, tcy, outerRx, outerRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(tcx, tcy + innerRy * 0.25, innerRx, innerRy, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(tcx, tcy - innerRy * 0.25, innerRx * 1.15, innerRy * 1.1, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // --- 2D Shapes ---
  ctx.beginPath();
  if (el.shape === 'rectangle' || el.shape === 'square') {
    const sideW = el.shape === 'square' ? Math.max(w, h) : w;
    const sideH = el.shape === 'square' ? Math.max(w, h) : h;
    ctx.rect(x, y, sideW, sideH);
  } else if (el.shape === 'circle' || el.shape === 'ellipse') {
    const rx = el.shape === 'circle' ? Math.max(w, h) / 2 : w / 2;
    const ry = el.shape === 'circle' ? Math.max(w, h) / 2 : h / 2;
    ctx.ellipse(x + rx, y + ry, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
  } else if (el.shape === 'triangle') {
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  } else if (el.shape === 'rightTriangle') {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  } else if (el.shape === 'equilateralTriangle') {
    const side = Math.max(w, h);
    const triH = (side * Math.sqrt(3)) / 2;
    ctx.moveTo(x + side / 2, y);
    ctx.lineTo(x + side, y + triH);
    ctx.lineTo(x, y + triH);
    ctx.closePath();
  } else if (el.shape === 'rhombus') {
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w / 2, y + h);
    ctx.lineTo(x, y + h / 2);
    ctx.closePath();
  } else if (el.shape === 'parallelogram') {
    const skew = w * 0.24;
    ctx.moveTo(x + skew, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - skew, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  } else if (el.shape === 'trapezoid') {
    const inset = w * 0.2;
    ctx.moveTo(x + inset, y);
    ctx.lineTo(x + w - inset, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  } else if (el.shape === 'pentagon') {
    drawPolygon(ctx, x + w / 2, y + h / 2, w / 2, h / 2, 5, -Math.PI / 2);
  } else if (el.shape === 'hexagon') {
    drawPolygon(ctx, x + w / 2, y + h / 2, w / 2, h / 2, 6, -Math.PI / 2);
  } else if (el.shape === 'octagon') {
    drawPolygon(ctx, x + w / 2, y + h / 2, w / 2, h / 2, 8, -Math.PI / 8);
  } else if (el.shape === 'star') {
    drawStar(ctx, x + w / 2, y + h / 2, 5, Math.min(w, h) / 2, Math.min(w, h) / 4.4);
  } else if (el.shape === 'heart') {
    const topCurveH = h * 0.3;
    ctx.moveTo(x + w / 2, y + topCurveH);
    ctx.bezierCurveTo(x + w / 2, y, x, y, x, y + topCurveH);
    ctx.bezierCurveTo(x, y + (h + topCurveH) / 2, x + w / 2, y + (h + topCurveH) / 1.6, x + w / 2, y + h);
    ctx.bezierCurveTo(x + w / 2, y + (h + topCurveH) / 1.6, x + w, y + (h + topCurveH) / 2, x + w, y + topCurveH);
    ctx.bezierCurveTo(x + w, y, x + w / 2, y, x + w / 2, y + topCurveH);
    ctx.closePath();
  } else if (el.shape === 'arc') {
    ctx.ellipse(x + w / 2, y + h, w / 2, h, 0, Math.PI, Math.PI * 2);
    applyFillAndStroke(false);
    ctx.restore();
    return;
  } else if (el.shape === 'sector') {
    const r = Math.min(w, h);
    ctx.moveTo(x, y + r);
    ctx.arc(x, y + r, r, -Math.PI / 2, 0);
    ctx.closePath();
  } else if (el.shape === 'curlyBracket') {
    const mx = x + w * 0.45;
    const my = y + h / 2;
    ctx.moveTo(x + w, y);
    ctx.bezierCurveTo(mx, y, mx + 4, my - 6, x, my);
    ctx.bezierCurveTo(mx + 4, my + 6, mx, y + h, x + w, y + h);
    applyFillAndStroke(false);
    ctx.restore();
    return;
  } else if (el.shape === 'squareBracket') {
    ctx.moveTo(x + w, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    applyFillAndStroke(false);
    ctx.restore();
    return;
  } else if (el.shape === 'callout') {
    const bh = h * 0.78;
    const r = Math.min(18, w * 0.14, bh * 0.22);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + bh - r);
    ctx.quadraticCurveTo(x + w, y + bh, x + w - r, y + bh);
    ctx.lineTo(x + w * 0.42, y + bh);
    ctx.lineTo(x + w * 0.22, y + h);
    ctx.lineTo(x + w * 0.25, y + bh);
    ctx.lineTo(x + r, y + bh);
    ctx.quadraticCurveTo(x, y + bh, x, y + bh - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  applyFillAndStroke();
  ctx.restore();
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  strokeWidth: number
) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const headLen = Math.max(12, strokeWidth * 3.4);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.stroke();
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sides: number,
  startAngle: number
) {
  for (let i = 0; i < sides; i++) {
    const a = startAngle + (i * 2 * Math.PI) / sides;
    const px = cx + rx * Math.cos(a);
    const py = cy + ry * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

export function drawTextElement(ctx: CanvasRenderingContext2D, el: TextElement) {
  ctx.save();
  ctx.globalAlpha = el.opacity;
  const cx = el.x + el.width / 2;
  const cy = el.y + el.height / 2;
  if (el.rotation) {
    ctx.translate(cx, cy);
    ctx.rotate((el.rotation * Math.PI) / 180);
    ctx.translate(-cx, -cy);
  }

  if (el.bgColor && el.bgColor !== 'transparent') {
    ctx.fillStyle = el.bgColor;
    ctx.beginPath();
    ctx.roundRect(el.x, el.y, el.width, el.height, 8);
    ctx.fill();
  }

  ctx.fillStyle = el.color;
  ctx.font = `${el.italic ? 'italic ' : ''}${el.bold ? '700' : '400'} ${el.fontSize}px ${el.fontFamily}`;
  ctx.textBaseline = 'top';
  const align = el.align || 'right';
  ctx.textAlign = align;

  const lines = el.text.split('\n');
  const lineH = el.fontSize * 1.35;
  const padX = 10;
  const padY = 8;
  const anchorX =
    align === 'left' ? el.x + padX : align === 'center' ? el.x + el.width / 2 : el.x + el.width - padX;

  lines.forEach((line, idx) => {
    const ly = el.y + padY + idx * lineH;
    ctx.fillText(line, anchorX, ly);
    if (el.underline && line.trim()) {
      const m = ctx.measureText(line);
      const lineW = m.width;
      const uy = ly + el.fontSize * 1.06;
      const uxStart =
        align === 'left'
          ? anchorX
          : align === 'center'
          ? anchorX - lineW / 2
          : anchorX - lineW;
      ctx.save();
      ctx.strokeStyle = el.color;
      ctx.lineWidth = Math.max(1.5, el.fontSize * 0.06);
      ctx.beginPath();
      ctx.moveTo(uxStart, uy);
      ctx.lineTo(uxStart + lineW, uy);
      ctx.stroke();
      ctx.restore();
    }
  });

  ctx.restore();
}

export function getElementBounds(el: BoardElement): { x: number; y: number; width: number; height: number } {
  if (el.type === 'stroke') {
    if (el.points.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of el.points) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
    const pad = Math.max(6, el.size / 2);
    return {
      x: minX - pad,
      y: minY - pad,
      width: Math.max(12, maxX - minX + pad * 2),
      height: Math.max(12, maxY - minY + pad * 2),
    };
  }
  const x = Math.min(el.x, el.x + el.width);
  const y = Math.min(el.y, el.y + el.height);
  const absW = Math.abs(el.width);
  const absH = Math.abs(el.height);
  if (el.type === 'shape' && (el.shape === 'square' || el.shape === 'circle' || el.shape === 'equilateralTriangle' || el.shape === 'cube3d')) {
    const side = Math.max(16, Math.max(absW, absH));
    return { x, y, width: side, height: side };
  }
  if (el.type === 'mathWidget' && el.minimized) {
    return {
      x,
      y,
      width: Math.max(240, absW),
      height: 44,
    };
  }
  return {
    x,
    y,
    width: Math.max(16, absW),
    height: Math.max(16, absH),
  };
}

function pointToSegmentDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function hitTestElement(el: BoardElement, wx: number, wy: number): boolean {
  if (el.type === 'stroke') {
    if (el.tool === 'pixelEraser' || el.points.length === 0) return false;
    const threshold = Math.max(12, el.size * 0.9);
    if (el.points.length === 1) {
      return Math.hypot(el.points[0].x - wx, el.points[0].y - wy) <= threshold;
    }
    for (let i = 1; i < el.points.length; i++) {
      const a = el.points[i - 1];
      const b = el.points[i];
      if (pointToSegmentDist(wx, wy, a.x, a.y, b.x, b.y) <= threshold) return true;
    }
    return false;
  }

  const b = getElementBounds(el);
  let testX = wx;
  let testY = wy;
  const rot = 'rotation' in el ? el.rotation : 0;
  if (rot) {
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    const rad = (-rot * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const dx = wx - cx;
    const dy = wy - cy;
    testX = cx + dx * cos - dy * sin;
    testY = cy + dx * sin + dy * cos;
  }

  if (el.type === 'shape' && el.shape === 'parallelLines') {
    const pad = Math.max(10, el.strokeWidth * 2.5);
    return (
      testX >= b.x - pad &&
      testX <= b.x + b.width + pad &&
      testY >= b.y - pad &&
      testY <= b.y + b.height + pad
    );
  }

  return (
    testX >= b.x - 6 &&
    testX <= b.x + b.width + 6 &&
    testY >= b.y - 6 &&
    testY <= b.y + b.height + 6
  );
}

/** Tests whether a line segment (ax,ay)-(bx,by) intersects an axis-aligned rectangle. */
function segmentIntersectsRect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dy = by - ay;
  const p = [-dx, dx, -dy, dy];
  const q = [ax - minX, maxX - ax, ay - minY, maxY - ay];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

/**
 * Smart rounded-rectangle eraser hit test in world coordinates.
 * Matches strokes (lines/pens/chalk/highlighter/brush/spray), shapes, text, images,
 * stickers/stamps, sticky notes, and rotated objects against the eraser footprint.
 */
export function hitTestElementRect(
  el: BoardElement,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number
): boolean {
  if (el.type === 'stroke') {
    if (el.tool === 'pixelEraser' || el.points.length === 0) return false;
    const strokePad = Math.max(4, el.size * 0.55);
    const minX = cx - halfW - strokePad;
    const minY = cy - halfH - strokePad;
    const maxX = cx + halfW + strokePad;
    const maxY = cy + halfH + strokePad;
    if (el.points.length === 1) {
      const p = el.points[0];
      return p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY;
    }
    for (let i = 1; i < el.points.length; i++) {
      const a = el.points[i - 1];
      const b = el.points[i];
      if (segmentIntersectsRect(a.x, a.y, b.x, b.y, minX, minY, maxX, maxY)) {
        return true;
      }
    }
    return false;
  }

  const b = getElementBounds(el);
  let testX = cx;
  let testY = cy;
  const rot = 'rotation' in el ? el.rotation : 0;
  if (rot) {
    const bcx = b.x + b.width / 2;
    const bcy = b.y + b.height / 2;
    const rad = (-rot * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const dx = cx - bcx;
    const dy = cy - bcy;
    testX = bcx + dx * cos - dy * sin;
    testY = bcy + dx * sin + dy * cos;
  }

  const pad = el.type === 'shape' && el.shape === 'parallelLines' ? Math.max(8, el.strokeWidth * 2) : 2;
  const elMinX = b.x - pad;
  const elMinY = b.y - pad;
  const elMaxX = b.x + b.width + pad;
  const elMaxY = b.y + b.height + pad;

  const rMinX = testX - halfW;
  const rMinY = testY - halfH;
  const rMaxX = testX + halfW;
  const rMaxY = testY + halfH;

  return elMinX <= rMaxX && elMaxX >= rMinX && elMinY <= rMaxY && elMaxY >= rMinY;
}

export function renderInkLayerToCanvas(
  ctx: CanvasRenderingContext2D,
  elements: BoardElement[],
  camera: CameraState,
  turboMode: boolean,
  onImageLoad?: () => void,
  viewportW?: number,
  viewportH?: number
) {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = turboMode ? 'medium' : 'high';
  ctx.translate(camera.panX, camera.panY);
  ctx.scale(camera.zoom, camera.zoom);

  const hasViewportCull =
    typeof viewportW === 'number' &&
    typeof viewportH === 'number' &&
    viewportW > 0 &&
    viewportH > 0 &&
    camera.zoom > 0;
  const cullMargin = 140 / Math.max(0.2, camera.zoom);
  const visMinX = hasViewportCull ? -camera.panX / camera.zoom - cullMargin : -Infinity;
  const visMinY = hasViewportCull ? -camera.panY / camera.zoom - cullMargin : -Infinity;
  const visMaxX = hasViewportCull ? (viewportW! - camera.panX) / camera.zoom + cullMargin : Infinity;
  const visMaxY = hasViewportCull ? (viewportH! - camera.panY) / camera.zoom + cullMargin : Infinity;

  for (const el of elements) {
    if (hasViewportCull && (el.type !== 'stroke' || el.tool !== 'pixelEraser')) {
      const b = getElementBounds(el);
      if (
        b.x + b.width < visMinX ||
        b.x > visMaxX ||
        b.y + b.height < visMinY ||
        b.y > visMaxY
      ) {
        continue;
      }
    }

    if (el.type === 'stroke') {
      drawStrokeElement(ctx, el, turboMode);
    } else if (el.type === 'shape') {
      drawShapeElement(ctx, el);
    } else if (el.type === 'text') {
      drawTextElement(ctx, el);
    } else if (el.type === 'image') {
      const asset = getCachedDrawable(el.src, onImageLoad);
      if (asset) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = turboMode ? 'medium' : 'high';
        ctx.globalAlpha = el.opacity;
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        if (el.rotation) {
          ctx.translate(cx, cy);
          ctx.rotate((el.rotation * Math.PI) / 180);
          ctx.translate(-cx, -cy);
        }
        ctx.drawImage(asset.drawable, el.x, el.y, el.width, el.height);
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

export function drawBoardFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frameId?: BoardFrameId
) {
  if (!frameId || frameId === 'none') return;
  ctx.save();
  const bw = Math.max(10, Math.min(18, Math.round(Math.min(width, height) * 0.016)));

  const palette: Record<Exclude<BoardFrameId, 'none'>, { c1: string; c2: string; accent: string }> = {
    classicWood: { c1: '#78350F', c2: '#B45309', accent: '#FBBF24' },
    crayonRainbow: { c1: '#F43F5E', c2: '#0EA5E9', accent: '#FACC15' },
    neonTech: { c1: '#0F172A', c2: '#0284C7', accent: '#22D3EE' },
    islamicGold: { c1: '#064E3B', c2: '#0F766E', accent: '#F59E0B' },
    natureVines: { c1: '#14532D', c2: '#15803D', accent: '#86EFAC' },
    spaceStation: { c1: '#1E1B4B', c2: '#312E81', accent: '#38BDF8' },
    chalkTray: { c1: '#57534E', c2: '#78716C', accent: '#E7E5E4' },
    curtainTheater: { c1: '#881337', c2: '#BE123C', accent: '#FDE047' },
  };

  const theme = palette[frameId];
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, theme.c1);
  grad.addColorStop(0.5, theme.c2);
  grad.addColorStop(1, theme.c1);

  ctx.lineWidth = bw * 2;
  ctx.strokeStyle = grad;
  ctx.strokeRect(0, 0, width, height);

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = theme.accent;
  ctx.strokeRect(bw + 2, bw + 2, width - (bw + 2) * 2, height - (bw + 2) * 2);

  // Decorative corner accents
  const corners: Array<[number, number]> = [
    [bw + 8, bw + 8],
    [width - bw - 8, bw + 8],
    [bw + 8, height - bw - 8],
    [width - bw - 8, height - bw - 8],
  ];
  ctx.fillStyle = theme.accent;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
