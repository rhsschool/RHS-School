export type CameraFrameShape =
  | 'rounded'
  | 'wide'
  | 'square'
  | 'portrait'
  | 'circle'
  | 'oval'
  | 'arch'
  | 'squircle'
  | 'pill'
  | 'hexagon'
  | 'pentagon'
  | 'octagon'
  | 'diamond'
  | 'shield'
  | 'heart'
  | 'star'
  | 'cloud'
  | 'speech'
  | 'leaf'
  | 'chamfer';

export type CameraSizePreset = 'sm' | 'md' | 'lg' | 'fill';
export type CameraPositionPreset =
  | 'top-left'
  | 'top-right'
  | 'center'
  | 'bottom-left'
  | 'bottom-right';

export interface CameraFrameShapeOption {
  id: CameraFrameShape;
  ar: string;
  en: string;
  aspectRatio: number; // width / height
  borderRadius?: string;
  innerBorderRadius?: string;
  clipPath?: string;
  polygonPts?: Array<[number, number]>;
}

const HEART_PTS: Array<[number, number]> = [
  [0.5, 0.96],
  [0.32, 0.82],
  [0.16, 0.66],
  [0.05, 0.48],
  [0.03, 0.3],
  [0.1, 0.14],
  [0.24, 0.05],
  [0.39, 0.07],
  [0.5, 0.2],
  [0.61, 0.07],
  [0.76, 0.05],
  [0.9, 0.14],
  [0.97, 0.3],
  [0.95, 0.48],
  [0.84, 0.66],
  [0.68, 0.82],
];

const STAR_PTS: Array<[number, number]> = (() => {
  const pts: Array<[number, number]> = [];
  const spikes = 5;
  const outer = 0.48;
  const inner = 0.24;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / spikes;
    pts.push([+(0.5 + Math.cos(angle) * r).toFixed(3), +(0.52 + Math.sin(angle) * r).toFixed(3)]);
  }
  return pts;
})();

const CLOUD_PTS: Array<[number, number]> = [
  [0.18, 0.86],
  [0.08, 0.78],
  [0.03, 0.62],
  [0.06, 0.46],
  [0.18, 0.36],
  [0.23, 0.2],
  [0.36, 0.1],
  [0.5, 0.08],
  [0.66, 0.12],
  [0.78, 0.24],
  [0.82, 0.36],
  [0.94, 0.46],
  [0.97, 0.62],
  [0.92, 0.78],
  [0.82, 0.86],
];

const HEX_PTS: Array<[number, number]> = [
  [0.5, 0.02],
  [0.95, 0.26],
  [0.95, 0.74],
  [0.5, 0.98],
  [0.05, 0.74],
  [0.05, 0.26],
];

const PENT_PTS: Array<[number, number]> = [
  [0.5, 0.02],
  [0.97, 0.36],
  [0.79, 0.95],
  [0.21, 0.95],
  [0.03, 0.36],
];

const OCT_PTS: Array<[number, number]> = [
  [0.3, 0.03],
  [0.7, 0.03],
  [0.97, 0.3],
  [0.97, 0.7],
  [0.7, 0.97],
  [0.3, 0.97],
  [0.03, 0.7],
  [0.03, 0.3],
];

const DIAMOND_PTS: Array<[number, number]> = [
  [0.5, 0.02],
  [0.97, 0.5],
  [0.5, 0.98],
  [0.03, 0.5],
];

const SHIELD_PTS: Array<[number, number]> = [
  [0.5, 0.02],
  [0.92, 0.14],
  [0.94, 0.5],
  [0.82, 0.74],
  [0.5, 0.98],
  [0.18, 0.74],
  [0.06, 0.5],
  [0.08, 0.14],
];

const SPEECH_PTS: Array<[number, number]> = [
  [0.1, 0.04],
  [0.9, 0.04],
  [0.97, 0.12],
  [0.97, 0.7],
  [0.9, 0.78],
  [0.36, 0.78],
  [0.16, 0.96],
  [0.2, 0.78],
  [0.1, 0.78],
  [0.03, 0.7],
  [0.03, 0.12],
];

const CHAMFER_PTS: Array<[number, number]> = [
  [0.12, 0.03],
  [0.88, 0.03],
  [0.97, 0.16],
  [0.97, 0.84],
  [0.88, 0.97],
  [0.12, 0.97],
  [0.03, 0.84],
  [0.03, 0.16],
];

function ptsToPolygonCss(pts: Array<[number, number]>): string {
  return `polygon(${pts.map(([x, y]) => `${+(x * 100).toFixed(1)}% ${+(y * 100).toFixed(1)}%`).join(', ')})`;
}

export const CAMERA_FRAME_SHAPES: CameraFrameShapeOption[] = [
  {
    id: 'rounded',
    ar: 'مستطيل ناعم',
    en: 'Rounded',
    aspectRatio: 16 / 10,
    borderRadius: '20px',
    innerBorderRadius: '16px',
  },
  {
    id: 'wide',
    ar: 'عريض سينمائي',
    en: 'Wide 16:9',
    aspectRatio: 16 / 9,
    borderRadius: '16px',
    innerBorderRadius: '12px',
  },
  {
    id: 'square',
    ar: 'مربع أنيق',
    en: 'Square',
    aspectRatio: 1,
    borderRadius: '22px',
    innerBorderRadius: '18px',
  },
  {
    id: 'portrait',
    ar: 'عمودي ستوري',
    en: 'Portrait',
    aspectRatio: 0.78,
    borderRadius: '24px',
    innerBorderRadius: '20px',
  },
  {
    id: 'circle',
    ar: 'دائرة',
    en: 'Circle',
    aspectRatio: 1,
    borderRadius: '9999px',
    innerBorderRadius: '9999px',
  },
  {
    id: 'oval',
    ar: 'بيضاوي',
    en: 'Oval',
    aspectRatio: 4 / 3,
    borderRadius: '50%',
    innerBorderRadius: '50%',
  },
  {
    id: 'arch',
    ar: 'قوس أنيق',
    en: 'Arch',
    aspectRatio: 0.9,
    borderRadius: '50% 50% 22px 22px',
    innerBorderRadius: '50% 50% 18px 18px',
  },
  {
    id: 'squircle',
    ar: 'مربع دائري',
    en: 'Squircle',
    aspectRatio: 1,
    borderRadius: '34%',
    innerBorderRadius: '32%',
  },
  {
    id: 'pill',
    ar: 'كبسولة',
    en: 'Pill',
    aspectRatio: 1.55,
    borderRadius: '9999px',
    innerBorderRadius: '9999px',
  },
  {
    id: 'leaf',
    ar: 'ورقة شجر',
    en: 'Leaf',
    aspectRatio: 1.06,
    borderRadius: '56% 10% 56% 10%',
    innerBorderRadius: '54% 8% 54% 8%',
  },
  {
    id: 'hexagon',
    ar: 'سداسي',
    en: 'Hexagon',
    aspectRatio: 1,
    polygonPts: HEX_PTS,
    clipPath: ptsToPolygonCss(HEX_PTS),
  },
  {
    id: 'pentagon',
    ar: 'خماسي',
    en: 'Pentagon',
    aspectRatio: 1,
    polygonPts: PENT_PTS,
    clipPath: ptsToPolygonCss(PENT_PTS),
  },
  {
    id: 'octagon',
    ar: 'ثماني',
    en: 'Octagon',
    aspectRatio: 1,
    polygonPts: OCT_PTS,
    clipPath: ptsToPolygonCss(OCT_PTS),
  },
  {
    id: 'diamond',
    ar: 'معين',
    en: 'Diamond',
    aspectRatio: 1,
    polygonPts: DIAMOND_PTS,
    clipPath: ptsToPolygonCss(DIAMOND_PTS),
  },
  {
    id: 'shield',
    ar: 'درع',
    en: 'Shield',
    aspectRatio: 0.9,
    polygonPts: SHIELD_PTS,
    clipPath: ptsToPolygonCss(SHIELD_PTS),
  },
  {
    id: 'heart',
    ar: 'قلب',
    en: 'Heart',
    aspectRatio: 1.06,
    polygonPts: HEART_PTS,
    clipPath: ptsToPolygonCss(HEART_PTS),
  },
  {
    id: 'star',
    ar: 'نجمة',
    en: 'Star',
    aspectRatio: 1.02,
    polygonPts: STAR_PTS,
    clipPath: ptsToPolygonCss(STAR_PTS),
  },
  {
    id: 'cloud',
    ar: 'سحابة',
    en: 'Cloud',
    aspectRatio: 1.24,
    polygonPts: CLOUD_PTS,
    clipPath: ptsToPolygonCss(CLOUD_PTS),
  },
  {
    id: 'speech',
    ar: 'فقاعة كلام',
    en: 'Bubble',
    aspectRatio: 1.22,
    polygonPts: SPEECH_PTS,
    clipPath: ptsToPolygonCss(SPEECH_PTS),
  },
  {
    id: 'chamfer',
    ar: 'بطاقة مميزة',
    en: 'Ticket',
    aspectRatio: 1.4,
    polygonPts: CHAMFER_PTS,
    clipPath: ptsToPolygonCss(CHAMFER_PTS),
  },
];

export const CAMERA_BORDER_COLORS: Array<{ id: string; color: string; ar: string; en: string }> = [
  { id: 'sky', color: '#38BDF8', ar: 'سماوي', en: 'Sky' },
  { id: 'indigo', color: '#6366F1', ar: 'نيلي', en: 'Indigo' },
  { id: 'violet', color: '#A78BFA', ar: 'بنفسجي', en: 'Violet' },
  { id: 'pink', color: '#F472B6', ar: 'فوشيا', en: 'Pink' },
  { id: 'rose', color: '#FB7185', ar: 'وردي', en: 'Rose' },
  { id: 'orange', color: '#FB923C', ar: 'برتقالي', en: 'Orange' },
  { id: 'amber', color: '#FBBF24', ar: 'ذهبي', en: 'Amber' },
  { id: 'emerald', color: '#34D399', ar: 'زمردي', en: 'Emerald' },
  { id: 'teal', color: '#2DD4BF', ar: 'تركواز', en: 'Teal' },
  { id: 'white', color: '#FFFFFF', ar: 'أبيض', en: 'White' },
  { id: 'slate', color: '#0F172A', ar: 'كحلي داكن', en: 'Slate' },
  { id: 'none', color: 'transparent', ar: 'بدون إطار', en: 'Borderless' },
];

export interface CameraPiPSnapshot {
  active: boolean;
  minimized: boolean;
  videoEl: HTMLVideoElement | null;
  canvasEl?: HTMLCanvasElement | null;
  isTransparentBg?: boolean;
  viewportRect: { x: number; y: number; width: number; height: number };
  shape: CameraFrameShape;
  borderColor: string;
  mirrored: boolean;
}

export function getCameraShapeDef(shape: CameraFrameShape): CameraFrameShapeOption {
  return CAMERA_FRAME_SHAPES.find((s) => s.id === shape) || CAMERA_FRAME_SHAPES[0];
}

/**
 * Traces the matching Canvas 2D clipping/stroke path for the selected CameraFrameShape.
 */
export function traceCameraFramePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  shape: CameraFrameShape
): void {
  const def = getCameraShapeDef(shape);
  ctx.beginPath();

  if (def.polygonPts && def.polygonPts.length >= 3) {
    def.polygonPts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(x + px * w, y + py * h);
      else ctx.lineTo(x + px * w, y + py * h);
    });
    ctx.closePath();
    return;
  }

  if (shape === 'circle') {
    const r = Math.min(w, h) / 2;
    ctx.arc(x + w / 2, y + h / 2, r, 0, Math.PI * 2);
  } else if (shape === 'oval') {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (shape === 'pill') {
    const r = Math.min(w, h) / 2;
    ctx.roundRect(x, y, w, h, r);
  } else if (shape === 'squircle') {
    const r = Math.min(w, h) * 0.34;
    ctx.roundRect(x, y, w, h, r);
  } else if (shape === 'leaf') {
    const big = Math.min(w, h) * 0.56;
    const sm = Math.min(w, h) * 0.1;
    ctx.roundRect(x, y, w, h, [big, sm, big, sm]);
  } else if (shape === 'arch') {
    const topR = w / 2;
    const botR = Math.min(22, w * 0.14);
    ctx.moveTo(x, y + topR);
    ctx.ellipse(x + w / 2, y + topR, w / 2, Math.min(topR, h * 0.5), 0, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h - botR);
    ctx.quadraticCurveTo(x + w, y + h, x + w - botR, y + h);
    ctx.lineTo(x + botR, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - botR);
    ctx.closePath();
  } else {
    const rad = Math.min(22, w * 0.12, h * 0.12);
    ctx.roundRect(x, y, w, h, rad);
  }
}
