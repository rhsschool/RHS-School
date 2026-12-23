import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CornerDownLeft,
  Play,
  Pause,
  RotateCcw,
  Grid,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { usePinTrigger } from './MathLibraryTools';

interface GeometryLabProps {
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  hideResult?: boolean;
  pinVersion?: number;
}

// Shared helper to convert an SVG element into a crisp PNG data URL for whiteboard stamping
function stampSvgElementToBoard(
  svgEl: SVGSVGElement | null,
  title: string,
  subtitle: string,
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void
) {
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const vb = svgEl.viewBox.baseVal;
  const vw = vb && vb.width ? vb.width : 520;
  const vh = vb && vb.height ? vb.height : 340;
  clone.setAttribute('width', String(vw));
  clone.setAttribute('height', String(vh));

  const xml = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const outW = 640;
    const headerH = 54;
    const outH = Math.round((vh / vw) * outW) + headerH + 14;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, outW, outH, 24);
    ctx.fill();
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, outW - 10, outH - 10);

    ctx.fillStyle = '#0F172A';
    ctx.font = '900 18px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, outW / 2, 28);
    if (subtitle) {
      ctx.fillStyle = '#475569';
      ctx.font = '700 13px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(subtitle, outW / 2, 48);
    }

    ctx.drawImage(img, 14, headerH, outW - 28, outH - headerH - 14);
    URL.revokeObjectURL(url);
    onInsertImage(canvas.toDataURL('image/png'), 460, Math.round((outH / outW) * 460), title);
    soundEngine.playCheck();
  };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}

function roundTo(val: number, decimals = 2): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

// ============================================================================
// 1. COMPREHENSIVE 2D GEOMETRY LAB (مختبر الأشكال الهندسية ثنائية الأبعاد الشامل)
// ============================================================================
type Shape2DKind =
  | 'square'
  | 'rectangle'
  | 'rhombus'
  | 'parallelogram'
  | 'trapezoidRight'
  | 'trapezoidIsosceles'
  | 'triangle'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'circle'
  | 'semicircle';

interface Shape2DMeta {
  id: Shape2DKind;
  ar: string;
  en: string;
  icon: string;
  sides: number; // 0 for curved
  diagonals: number | '∞';
  interiorSum: number | null;
}

const SHAPES_2D: Shape2DMeta[] = [
  { id: 'square', ar: 'المربع', en: 'Square', icon: '⬜', sides: 4, diagonals: 2, interiorSum: 360 },
  { id: 'rectangle', ar: 'المستطيل', en: 'Rectangle', icon: '▭', sides: 4, diagonals: 2, interiorSum: 360 },
  { id: 'rhombus', ar: 'المعين', en: 'Rhombus', icon: '◇', sides: 4, diagonals: 2, interiorSum: 360 },
  { id: 'parallelogram', ar: 'متوازي الأضلاع', en: 'Parallelogram', icon: '▱', sides: 4, diagonals: 2, interiorSum: 360 },
  { id: 'trapezoidRight', ar: 'شبه منحرف قائم', en: 'Right Trapezoid', icon: '⏢', sides: 4, diagonals: 2, interiorSum: 360 },
  { id: 'trapezoidIsosceles', ar: 'شبه منحرف متساوي الساقين', en: 'Isosceles Trapezoid', icon: '⏢', sides: 4, diagonals: 2, interiorSum: 360 },
  { id: 'triangle', ar: 'المثلث', en: 'Triangle', icon: '△', sides: 3, diagonals: 0, interiorSum: 180 },
  { id: 'pentagon', ar: 'خماسي منتظم', en: 'Regular Pentagon', icon: '⬠', sides: 5, diagonals: 5, interiorSum: 540 },
  { id: 'hexagon', ar: 'سداسي منتظم', en: 'Regular Hexagon', icon: '⬡', sides: 6, diagonals: 9, interiorSum: 720 },
  { id: 'octagon', ar: 'ثماني منتظم', en: 'Regular Octagon', icon: '🛑', sides: 8, diagonals: 20, interiorSum: 1080 },
  { id: 'circle', ar: 'الدائرة', en: 'Circle', icon: '⚪', sides: 0, diagonals: '∞', interiorSum: 360 },
  { id: 'semicircle', ar: 'نصف الدائرة', en: 'Semicircle', icon: '◐', sides: 1, diagonals: 0, interiorSum: 180 },
];

interface Vec2 {
  x: number;
  y: number;
}

export const Geometry2DLabTool: React.FC<GeometryLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const svgRef = useRef<SVGSVGElement>(null);

  const [shape, setShape] = useState<Shape2DKind>('square');
  // Core dimensions (cm)
  const [dimA, setDimA] = useState(6); // side / length / d1 / bottom base b1 / triangle base / radius
  const [dimB, setDimB] = useState(4); // width / d2 / top base b2
  const [dimH, setDimH] = useState(4.5); // height h
  const [dimOffset, setDimOffset] = useState(2); // parallelogram slant dx or triangle apex x offset

  // Overlay toggles
  const [showHeight, setShowHeight] = useState(true);
  const [showBase, setShowBase] = useState(true);
  const [showDiagonals, setShowDiagonals] = useState(true);
  const [showSymmetry, setShowSymmetry] = useState(false);
  const [showMeasures, setShowMeasures] = useState(true);

  const meta = SHAPES_2D.find((s) => s.id === shape)!;

  // Reset sensible defaults when switching shapes
  const selectShape = (next: Shape2DKind) => {
    soundEngine.playClick();
    setShape(next);
    if (next === 'square') {
      setDimA(6);
    } else if (next === 'rectangle') {
      setDimA(8);
      setDimB(4.5);
    } else if (next === 'rhombus') {
      setDimA(8); // d1
      setDimB(5); // d2
    } else if (next === 'parallelogram') {
      setDimA(7); // base
      setDimH(4); // height
      setDimOffset(2); // slant offset
    } else if (next === 'trapezoidRight' || next === 'trapezoidIsosceles') {
      setDimA(8); // b1
      setDimB(4.5); // b2
      setDimH(4); // height
    } else if (next === 'triangle') {
      setDimA(8); // base
      setDimH(5); // height
      setDimOffset(4); // isosceles default
    } else if (next === 'pentagon' || next === 'hexagon' || next === 'octagon') {
      setDimA(4.5);
    } else {
      setDimA(4.5); // radius
    }
  };

  // Scale in SVG pixels per cm
  const SVG_W = 540;
  const SVG_H = 350;
  const CX = SVG_W / 2;
  const CY = SVG_H / 2 + 8;
  const PX = 24;

  // Compute polygon vertices / circle geometry + exact Perimeter & Area formulas + substitution
  const computed = useMemo(() => {
    const f = (n: number | string) => formatNum(n, numeralMode);
    const cmUnit = isAr ? 'سم' : 'cm';
    const cm2Unit = isAr ? 'سم²' : 'cm²';

    let vertices: Vec2[] = [];
    let perimeter = 0;
    let area = 0;
    let pLawAr = '';
    let pLawEn = '';
    let pSub = '';
    let aLawAr = '';
    let aLawEn = '';
    let aSub = '';
    let symmetryLines: Array<[Vec2, Vec2]> = [];
    let diagonalLines: Array<[Vec2, Vec2]> = [];
    let heightSeg: { from: Vec2; to: Vec2; foot?: Vec2; label: string } | null = null;
    let baseSeg: { a: Vec2; b: Vec2; label: string } | null = null;
    let anglesDeg: number[] = [];
    let edgeLengths: number[] = [];
    let interiorEach: number | null = null;

    if (shape === 'square') {
      const a = dimA;
      const half = (a * PX) / 2;
      vertices = [
        { x: CX - half, y: CY - half },
        { x: CX + half, y: CY - half },
        { x: CX + half, y: CY + half },
        { x: CX - half, y: CY + half },
      ];
      perimeter = 4 * a;
      area = a * a;
      pLawAr = 'المحيط = ٤ × طول الضلع';
      pLawEn = 'P = 4 × s';
      pSub = `4 × ${f(roundTo(a))} = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = طول الضلع × نفسه (ل²)';
      aLawEn = 'A = s²';
      aSub = `${f(roundTo(a))}² = ${f(roundTo(area))} ${cm2Unit}`;
      diagonalLines = [
        [vertices[0], vertices[2]],
        [vertices[1], vertices[3]],
      ];
      symmetryLines = [
        [{ x: CX, y: CY - half - 18 }, { x: CX, y: CY + half + 18 }],
        [{ x: CX - half - 18, y: CY }, { x: CX + half + 18, y: CY }],
        [{ x: CX - half - 14, y: CY - half - 14 }, { x: CX + half + 14, y: CY + half + 14 }],
        [{ x: CX + half + 14, y: CY - half - 14 }, { x: CX - half - 14, y: CY + half + 14 }],
      ];
      heightSeg = { from: { x: CX, y: CY - half }, to: { x: CX, y: CY + half }, label: `${f(roundTo(a))} ${cmUnit}` };
      baseSeg = { a: vertices[3], b: vertices[2], label: `${f(roundTo(a))} ${cmUnit}` };
      anglesDeg = [90, 90, 90, 90];
      edgeLengths = [a, a, a, a];
      interiorEach = 90;
    } else if (shape === 'rectangle') {
      const l = dimA;
      const w = dimB;
      const hw = (l * PX) / 2;
      const hh = (w * PX) / 2;
      vertices = [
        { x: CX - hw, y: CY - hh },
        { x: CX + hw, y: CY - hh },
        { x: CX + hw, y: CY + hh },
        { x: CX - hw, y: CY + hh },
      ];
      perimeter = 2 * (l + w);
      area = l * w;
      pLawAr = 'المحيط = ٢ × (الطول + العرض)';
      pLawEn = 'P = 2 × (l + w)';
      pSub = `2 × (${f(roundTo(l))} + ${f(roundTo(w))}) = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = الطول × العرض';
      aLawEn = 'A = l × w';
      aSub = `${f(roundTo(l))} × ${f(roundTo(w))} = ${f(roundTo(area))} ${cm2Unit}`;
      diagonalLines = [
        [vertices[0], vertices[2]],
        [vertices[1], vertices[3]],
      ];
      symmetryLines = [
        [{ x: CX, y: CY - hh - 18 }, { x: CX, y: CY + hh + 18 }],
        [{ x: CX - hw - 18, y: CY }, { x: CX + hw + 18, y: CY }],
      ];
      heightSeg = { from: { x: CX + hw - 16, y: CY - hh }, to: { x: CX + hw - 16, y: CY + hh }, label: `${f(roundTo(w))} ${cmUnit}` };
      baseSeg = { a: vertices[3], b: vertices[2], label: `${f(roundTo(l))} ${cmUnit}` };
      anglesDeg = [90, 90, 90, 90];
      edgeLengths = [l, w, l, w];
      interiorEach = 90;
    } else if (shape === 'rhombus') {
      const d1 = dimA;
      const d2 = dimB;
      const rx = (d1 * PX) / 2;
      const ry = (d2 * PX) / 2;
      vertices = [
        { x: CX, y: CY - ry }, // top
        { x: CX + rx, y: CY }, // right
        { x: CX, y: CY + ry }, // bottom
        { x: CX - rx, y: CY }, // left
      ];
      const side = Math.hypot(d1 / 2, d2 / 2);
      perimeter = 4 * side;
      area = 0.5 * d1 * d2;
      const angTop = roundTo((2 * Math.atan2(d1 / 2, d2 / 2) * 180) / Math.PI, 1);
      const angSide = roundTo(180 - angTop, 1);
      pLawAr = 'المحيط = ٤ × طول الضلع';
      pLawEn = 'P = 4 × s';
      pSub = `4 × ${f(roundTo(side))} = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = ½ × القطر الأول × القطر الثاني';
      aLawEn = 'A = ½ × d₁ × d₂';
      aSub = `0.5 × ${f(roundTo(d1))} × ${f(roundTo(d2))} = ${f(roundTo(area))} ${cm2Unit}`;
      diagonalLines = [
        [vertices[3], vertices[1]],
        [vertices[0], vertices[2]],
      ];
      symmetryLines = [
        [{ x: CX - rx - 20, y: CY }, { x: CX + rx + 20, y: CY }],
        [{ x: CX, y: CY - ry - 20 }, { x: CX, y: CY + ry + 20 }],
      ];
      heightSeg = { from: { x: CX, y: CY - ry }, to: { x: CX, y: CY + ry }, label: `d₂=${f(roundTo(d2))}` };
      baseSeg = { a: vertices[3], b: vertices[1], label: `d₁=${f(roundTo(d1))}` };
      anglesDeg = [angTop, angSide, angTop, angSide];
      edgeLengths = [side, side, side, side];
    } else if (shape === 'parallelogram') {
      const b = dimA;
      const h = dimH;
      const dx = dimOffset;
      const bw = b * PX;
      const hh = h * PX;
      const dxp = dx * PX;
      const x0 = CX - (bw + dxp) / 2;
      const yTop = CY - hh / 2;
      const yBot = CY + hh / 2;
      vertices = [
        { x: x0 + dxp, y: yTop },
        { x: x0 + dxp + bw, y: yTop },
        { x: x0 + bw, y: yBot },
        { x: x0, y: yBot },
      ];
      const slant = Math.hypot(h, dx);
      perimeter = 2 * (b + slant);
      area = b * h;
      const acute = roundTo((Math.atan2(h, Math.abs(dx)) * 180) / Math.PI, 1);
      const obtuse = roundTo(180 - acute, 1);
      pLawAr = 'المحيط = ٢ × (القاعدة + الضلع المائل)';
      pLawEn = 'P = 2 × (b + s)';
      pSub = `2 × (${f(roundTo(b))} + ${f(roundTo(slant))}) = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = طول القاعدة × الارتفاع';
      aLawEn = 'A = b × h';
      aSub = `${f(roundTo(b))} × ${f(roundTo(h))} = ${f(roundTo(area))} ${cm2Unit}`;
      diagonalLines = [
        [vertices[0], vertices[2]],
        [vertices[1], vertices[3]],
      ];
      heightSeg = {
        from: vertices[0],
        to: { x: vertices[0].x, y: yBot },
        foot: { x: vertices[0].x, y: yBot },
        label: `h=${f(roundTo(h))} ${cmUnit}`,
      };
      baseSeg = { a: vertices[3], b: vertices[2], label: `b=${f(roundTo(b))} ${cmUnit}` };
      anglesDeg = [obtuse, acute, obtuse, acute];
      edgeLengths = [b, slant, b, slant];
    } else if (shape === 'trapezoidRight') {
      const b1 = Math.max(dimA, dimB);
      const b2 = Math.min(dimA, dimB);
      const h = dimH;
      const w1 = b1 * PX;
      const w2 = b2 * PX;
      const hh = h * PX;
      const xLeft = CX - w1 / 2;
      const yTop = CY - hh / 2;
      const yBot = CY + hh / 2;
      vertices = [
        { x: xLeft, y: yTop },
        { x: xLeft + w2, y: yTop },
        { x: xLeft + w1, y: yBot },
        { x: xLeft, y: yBot },
      ];
      const slant = Math.hypot(b1 - b2, h);
      perimeter = b1 + b2 + h + slant;
      area = ((b1 + b2) / 2) * h;
      const angBR = roundTo((Math.atan2(h, Math.max(0.01, b1 - b2)) * 180) / Math.PI, 1);
      const angTR = roundTo(180 - angBR, 1);
      pLawAr = 'المحيط = مجموع أطوال الأضلاع الأربعة';
      pLawEn = 'P = b₁ + b₂ + h + c';
      pSub = `${f(roundTo(b1))} + ${f(roundTo(b2))} + ${f(roundTo(h))} + ${f(roundTo(slant))} = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = ½ × (القاعدة الكبرى + الصغرى) × الارتفاع';
      aLawEn = 'A = ½ × (b₁ + b₂) × h';
      aSub = `0.5 × (${f(roundTo(b1))} + ${f(roundTo(b2))}) × ${f(roundTo(h))} = ${f(roundTo(area))} ${cm2Unit}`;
      diagonalLines = [
        [vertices[0], vertices[2]],
        [vertices[1], vertices[3]],
      ];
      heightSeg = {
        from: vertices[1],
        to: { x: vertices[1].x, y: yBot },
        foot: { x: vertices[1].x, y: yBot },
        label: `h=${f(roundTo(h))} ${cmUnit}`,
      };
      baseSeg = { a: vertices[3], b: vertices[2], label: `b₁=${f(roundTo(b1))} ${cmUnit}` };
      anglesDeg = [90, angTR, angBR, 90];
      edgeLengths = [b2, slant, b1, h];
    } else if (shape === 'trapezoidIsosceles') {
      const b1 = Math.max(dimA, dimB);
      const b2 = Math.min(dimA, dimB);
      const h = dimH;
      const w1 = b1 * PX;
      const w2 = b2 * PX;
      const hh = h * PX;
      const yTop = CY - hh / 2;
      const yBot = CY + hh / 2;
      vertices = [
        { x: CX - w2 / 2, y: yTop },
        { x: CX + w2 / 2, y: yTop },
        { x: CX + w1 / 2, y: yBot },
        { x: CX - w1 / 2, y: yBot },
      ];
      const leg = Math.hypot((b1 - b2) / 2, h);
      perimeter = b1 + b2 + 2 * leg;
      area = ((b1 + b2) / 2) * h;
      const angBase = roundTo((Math.atan2(h, Math.max(0.01, (b1 - b2) / 2)) * 180) / Math.PI, 1);
      const angTop = roundTo(180 - angBase, 1);
      pLawAr = 'المحيط = القاعدة الكبرى + الصغرى + ٢ × الساق';
      pLawEn = 'P = b₁ + b₂ + 2c';
      pSub = `${f(roundTo(b1))} + ${f(roundTo(b2))} + 2×${f(roundTo(leg))} = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = ½ × (القاعدة الكبرى + الصغرى) × الارتفاع';
      aLawEn = 'A = ½ × (b₁ + b₂) × h';
      aSub = `0.5 × (${f(roundTo(b1))} + ${f(roundTo(b2))}) × ${f(roundTo(h))} = ${f(roundTo(area))} ${cm2Unit}`;
      diagonalLines = [
        [vertices[0], vertices[2]],
        [vertices[1], vertices[3]],
      ];
      symmetryLines = [[{ x: CX, y: yTop - 18 }, { x: CX, y: yBot + 18 }]];
      heightSeg = {
        from: vertices[0],
        to: { x: vertices[0].x, y: yBot },
        foot: { x: vertices[0].x, y: yBot },
        label: `h=${f(roundTo(h))} ${cmUnit}`,
      };
      baseSeg = { a: vertices[3], b: vertices[2], label: `b₁=${f(roundTo(b1))} ${cmUnit}` };
      anglesDeg = [angTop, angTop, angBase, angBase];
      edgeLengths = [b2, leg, b1, leg];
    } else if (shape === 'triangle') {
      const b = dimA;
      const h = dimH;
      const xOff = Math.max(0, Math.min(b, dimOffset));
      const bw = b * PX;
      const hh = h * PX;
      const xLeft = CX - bw / 2;
      const yBot = CY + hh / 2;
      const yTop = CY - hh / 2;
      const apexX = xLeft + xOff * PX;
      vertices = [
        { x: apexX, y: yTop },
        { x: xLeft + bw, y: yBot },
        { x: xLeft, y: yBot },
      ];
      const leftSide = Math.hypot(xOff, h);
      const rightSide = Math.hypot(b - xOff, h);
      perimeter = b + leftSide + rightSide;
      area = 0.5 * b * h;
      const angL = roundTo((Math.atan2(h, xOff) * 180) / Math.PI, 1);
      const angR = roundTo((Math.atan2(h, b - xOff) * 180) / Math.PI, 1);
      const angTop = roundTo(180 - angL - angR, 1);
      pLawAr = 'المحيط = مجموع أطوال الأضلاع الثلاثة';
      pLawEn = 'P = a + b + c';
      pSub = `${f(roundTo(leftSide))} + ${f(roundTo(rightSide))} + ${f(roundTo(b))} = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = ½ × القاعدة × الارتفاع';
      aLawEn = 'A = ½ × b × h';
      aSub = `0.5 × ${f(roundTo(b))} × ${f(roundTo(h))} = ${f(roundTo(area))} ${cm2Unit}`;
      heightSeg = {
        from: vertices[0],
        to: { x: apexX, y: yBot },
        foot: { x: apexX, y: yBot },
        label: `h=${f(roundTo(h))} ${cmUnit}`,
      };
      baseSeg = { a: vertices[2], b: vertices[1], label: `b=${f(roundTo(b))} ${cmUnit}` };
      if (Math.abs(xOff - b / 2) < 0.25) {
        symmetryLines = [[{ x: CX, y: yTop - 18 }, { x: CX, y: yBot + 18 }]];
      }
      anglesDeg = [angTop, angR, angL];
      edgeLengths = [rightSide, b, leftSide];
    } else if (shape === 'pentagon' || shape === 'hexagon' || shape === 'octagon') {
      const n = shape === 'pentagon' ? 5 : shape === 'hexagon' ? 6 : 8;
      const a = dimA;
      const circumR = (a * PX) / (2 * Math.sin(Math.PI / n));
      const rScaled = Math.min(125, circumR);
      const startAngle = -Math.PI / 2 - (n % 2 === 0 ? Math.PI / n : 0);
      for (let i = 0; i < n; i++) {
        const th = startAngle + (i * 2 * Math.PI) / n;
        vertices.push({ x: CX + Math.cos(th) * rScaled, y: CY + Math.sin(th) * rScaled });
      }
      perimeter = n * a;
      const apothem = a / (2 * Math.tan(Math.PI / n));
      area = (perimeter * apothem) / 2;
      interiorEach = ((n - 2) * 180) / n;
      pLawAr = `المحيط = ${f(n)} × طول الضلع`;
      pLawEn = `P = ${n} × s`;
      pSub = `${f(n)} × ${f(roundTo(a))} = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = `المساحة = ½ × المحيط × العامد`;
      aLawEn = `A = ½ × P × apothem`;
      aSub = `0.5 × ${f(roundTo(perimeter))} × ${f(roundTo(apothem))} = ${f(roundTo(area))} ${cm2Unit}`;
      for (let i = 0; i < n; i++) {
        for (let j = i + 2; j < n; j++) {
          if (i === 0 && j === n - 1) continue;
          diagonalLines.push([vertices[i], vertices[j]]);
        }
        const th = startAngle + (i * 2 * Math.PI) / n;
        symmetryLines.push([
          { x: CX - Math.cos(th) * (rScaled + 16), y: CY - Math.sin(th) * (rScaled + 16) },
          { x: CX + Math.cos(th) * (rScaled + 16), y: CY + Math.sin(th) * (rScaled + 16) },
        ]);
      }
      heightSeg = {
        from: { x: CX, y: CY },
        to: {
          x: (vertices[Math.floor(n / 2)].x + vertices[(Math.floor(n / 2) + 1) % n].x) / 2,
          y: (vertices[Math.floor(n / 2)].y + vertices[(Math.floor(n / 2) + 1) % n].y) / 2,
        },
        label: `${isAr ? 'عامد' : 'ap'}=${f(roundTo(apothem))}`,
      };
      anglesDeg = Array.from({ length: n }, () => interiorEach!);
      edgeLengths = Array.from({ length: n }, () => a);
    } else if (shape === 'circle') {
      const r = dimA;
      perimeter = 2 * Math.PI * r;
      area = Math.PI * r * r;
      pLawAr = 'المحيط = ٢ × π × نصف القطر (نق)';
      pLawEn = 'C = 2 × π × r';
      pSub = `2 × 3.1416 × ${f(roundTo(r))} = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = π × نق²';
      aLawEn = 'A = π × r²';
      aSub = `3.1416 × ${f(roundTo(r))}² = ${f(roundTo(area))} ${cm2Unit}`;
      const rp = Math.min(126, r * PX * 0.85);
      diagonalLines = [[{ x: CX - rp, y: CY }, { x: CX + rp, y: CY }]];
      symmetryLines = [
        [{ x: CX, y: CY - rp - 16 }, { x: CX, y: CY + rp + 16 }],
        [{ x: CX - rp - 16, y: CY }, { x: CX + rp + 16, y: CY }],
        [{ x: CX - rp * 0.78, y: CY - rp * 0.78 }, { x: CX + rp * 0.78, y: CY + rp * 0.78 }],
        [{ x: CX + rp * 0.78, y: CY - rp * 0.78 }, { x: CX - rp * 0.78, y: CY + rp * 0.78 }],
      ];
      heightSeg = { from: { x: CX, y: CY }, to: { x: CX + rp, y: CY }, label: `r=${f(roundTo(r))} ${cmUnit}` };
      baseSeg = { a: { x: CX - rp, y: CY }, b: { x: CX + rp, y: CY }, label: `d=${f(roundTo(2 * r))} ${cmUnit}` };
    } else {
      // Semicircle
      const r = dimA;
      perimeter = Math.PI * r + 2 * r;
      area = 0.5 * Math.PI * r * r;
      pLawAr = 'المحيط = طول القوس (π × نق) + القطر (٢ × نق)';
      pLawEn = 'P = πr + 2r';
      pSub = `(3.1416 × ${f(roundTo(r))}) + (2 × ${f(roundTo(r))}) = ${f(roundTo(perimeter))} ${cmUnit}`;
      aLawAr = 'المساحة = ½ × π × نق²';
      aLawEn = 'A = ½ × π × r²';
      aSub = `0.5 × 3.1416 × ${f(roundTo(r))}² = ${f(roundTo(area))} ${cm2Unit}`;
      const rp = Math.min(130, r * PX * 0.9);
      const baseY = CY + rp * 0.35;
      symmetryLines = [[{ x: CX, y: baseY - rp - 18 }, { x: CX, y: baseY + 18 }]];
      heightSeg = { from: { x: CX, y: baseY }, to: { x: CX, y: baseY - rp }, label: `r=${f(roundTo(r))} ${cmUnit}` };
      baseSeg = { a: { x: CX - rp, y: baseY }, b: { x: CX + rp, y: baseY }, label: `d=${f(roundTo(2 * r))} ${cmUnit}` };
    }

    return {
      vertices,
      perimeter: roundTo(perimeter, 2),
      area: roundTo(area, 2),
      pLawAr,
      pLawEn,
      pSub,
      aLawAr,
      aLawEn,
      aSub,
      symmetryLines,
      diagonalLines,
      heightSeg,
      baseSeg,
      anglesDeg,
      edgeLengths,
      interiorEach,
    };
  }, [shape, dimA, dimB, dimH, dimOffset, numeralMode, isAr]);

  const stampCurrent = () => {
    const title = isAr ? meta.ar : meta.en;
    const sub = hideResult
      ? ''
      : `${isAr ? 'المحيط' : 'P'} = ${formatNum(computed.perimeter, numeralMode)} | ${isAr ? 'المساحة' : 'A'} = ${formatNum(computed.area, numeralMode)}`;
    stampSvgElementToBoard(svgRef.current, title, sub, onInsertImage);
  };

  usePinTrigger(pinVersion, stampCurrent);

  // Dragging interactive handle on SVG to adjust dimensions directly
  const startVertexDrag = (e: React.PointerEvent, role: 'primary' | 'topWidth' | 'apex') => {
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origA = dimA;
    const origB = dimB;
    const origH = dimH;
    const origOff = dimOffset;

    const rect = svgRef.current?.getBoundingClientRect();
    const scaleX = rect && rect.width ? SVG_W / rect.width : 1;
    const scaleY = rect && rect.height ? SVG_H / rect.height : 1;

    const onMove = (ev: PointerEvent) => {
      const dxCm = ((ev.clientX - startX) * scaleX) / PX;
      const dyCm = ((ev.clientY - startY) * scaleY) / PX;

      if (shape === 'square' || shape === 'pentagon' || shape === 'hexagon' || shape === 'octagon' || shape === 'circle' || shape === 'semicircle') {
        setDimA(roundTo(Math.max(2, Math.min(10, origA + dxCm * 0.8)), 1));
      } else if (shape === 'rectangle') {
        setDimA(roundTo(Math.max(2, Math.min(12, origA + dxCm * 1.4)), 1));
        setDimB(roundTo(Math.max(2, Math.min(9, origB - dyCm * 1.4)), 1));
      } else if (shape === 'rhombus') {
        if (role === 'primary') {
          setDimA(roundTo(Math.max(2, Math.min(14, origA + dxCm * 1.6)), 1));
        } else {
          setDimB(roundTo(Math.max(2, Math.min(10, origB - dyCm * 1.6)), 1));
        }
      } else if (shape === 'parallelogram') {
        if (role === 'apex') {
          setDimOffset(roundTo(Math.max(0.5, Math.min(5, origOff + dxCm)), 1));
          setDimH(roundTo(Math.max(2, Math.min(8, origH - dyCm)), 1));
        } else {
          setDimA(roundTo(Math.max(3, Math.min(12, origA + dxCm * 1.2)), 1));
        }
      } else if (shape === 'trapezoidRight' || shape === 'trapezoidIsosceles') {
        if (role === 'topWidth') {
          setDimB(roundTo(Math.max(2, Math.min(11, origB + dxCm * 1.3)), 1));
          setDimH(roundTo(Math.max(2, Math.min(8, origH - dyCm)), 1));
        } else {
          setDimA(roundTo(Math.max(3, Math.min(13, origA + dxCm * 1.3)), 1));
        }
      } else if (shape === 'triangle') {
        if (role === 'apex') {
          setDimOffset(roundTo(Math.max(0.5, Math.min(dimA - 0.5, origOff + dxCm)), 1));
          setDimH(roundTo(Math.max(2, Math.min(9, origH - dyCm)), 1));
        } else {
          setDimA(roundTo(Math.max(3, Math.min(13, origA + dxCm * 1.4)), 1));
        }
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const f = (n: number | string) => formatNum(n, numeralMode);
  const cmLabel = isAr ? 'سم' : 'cm';

  return (
    <div className="space-y-4">
      {/* Shape Selector Strip */}
      <div className="flex flex-wrap gap-1.5">
        {SHAPES_2D.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => selectShape(s.id)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              shape === s.id
                ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400'
            }`}
          >
            <span>{s.icon}</span>
            <span>{isAr ? s.ar : s.en}</span>
          </button>
        ))}
      </div>

      {/* Main Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left/Top Interactive Canvas Stage (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="text-slate-600 dark:text-slate-300">
              {isAr ? 'اسحب النقاط الملوّنة على الرسم أو عدّل الأبعاد مباشرة' : 'Drag colored handles on the figure or edit dimensions'}
            </span>
            <button
              type="button"
              onClick={stampCurrent}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1 whitespace-nowrap"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
              <span>{isAr ? 'تثبيت على السبورة' : 'Stamp on Board'}</span>
            </button>
          </div>

          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 select-none touch-none"
          >
            <defs>
              <pattern id="geom2d-grid" width={24} height={24} patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width={SVG_W} height={SVG_H} fill="#F8FAFC" />
            <rect width={SVG_W} height={SVG_H} fill="url(#geom2d-grid)" />

            {/* Circle / Semicircle Body */}
            {shape === 'circle' && (() => {
              const rp = Math.min(126, dimA * PX * 0.85);
              return (
                <g>
                  <circle cx={CX} cy={CY} r={rp} fill="rgba(14, 165, 233, 0.16)" stroke="#0284C7" strokeWidth={3} />
                  <circle cx={CX} cy={CY} r={4} fill="#0F172A" />
                </g>
              );
            })()}
            {shape === 'semicircle' && (() => {
              const rp = Math.min(130, dimA * PX * 0.9);
              const baseY = CY + rp * 0.35;
              return (
                <g>
                  <path
                    d={`M ${CX - rp} ${baseY} A ${rp} ${rp} 0 0 1 ${CX + rp} ${baseY} Z`}
                    fill="rgba(14, 165, 233, 0.16)"
                    stroke="#0284C7"
                    strokeWidth={3}
                  />
                  <circle cx={CX} cy={baseY} r={4} fill="#0F172A" />
                </g>
              );
            })()}

            {/* Polygon Body */}
            {computed.vertices.length >= 3 && (
              <polygon
                points={computed.vertices.map((v) => `${v.x},${v.y}`).join(' ')}
                fill="rgba(14, 165, 233, 0.15)"
                stroke="#0284C7"
                strokeWidth={3}
                strokeLinejoin="round"
              />
            )}

            {/* Highlighted Base Segment */}
            {showBase && computed.baseSeg && (
              <g>
                <line
                  x1={computed.baseSeg.a.x}
                  y1={computed.baseSeg.a.y}
                  x2={computed.baseSeg.b.x}
                  y2={computed.baseSeg.b.y}
                  stroke="#059669"
                  strokeWidth={5}
                  strokeLinecap="round"
                />
                {showMeasures && (
                  <text
                    x={(computed.baseSeg.a.x + computed.baseSeg.b.x) / 2}
                    y={Math.max(computed.baseSeg.a.y, computed.baseSeg.b.y) + 20}
                    textAnchor="middle"
                    fill="#047857"
                    fontSize="13"
                    fontWeight="800"
                  >
                    {computed.baseSeg.label}
                  </text>
                )}
              </g>
            )}

            {/* Diagonals */}
            {showDiagonals &&
              computed.diagonalLines.map(([a, b], idx) => (
                <line
                  key={`diag-${idx}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#F59E0B"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              ))}

            {/* Axes of Symmetry */}
            {showSymmetry &&
              computed.symmetryLines.map(([a, b], idx) => (
                <line
                  key={`sym-${idx}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#9333EA"
                  strokeWidth={1.8}
                  strokeDasharray="4 4"
                />
              ))}

            {/* Height / Altitude / Radius Line */}
            {showHeight && computed.heightSeg && (
              <g>
                <line
                  x1={computed.heightSeg.from.x}
                  y1={computed.heightSeg.from.y}
                  x2={computed.heightSeg.to.x}
                  y2={computed.heightSeg.to.y}
                  stroke="#E11D48"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                />
                {computed.heightSeg.foot && (
                  <rect
                    x={computed.heightSeg.foot.x}
                    y={computed.heightSeg.foot.y - 10}
                    width={10}
                    height={10}
                    fill="none"
                    stroke="#E11D48"
                    strokeWidth={1.5}
                  />
                )}
                {showMeasures && (
                  <g>
                    <rect
                      x={(computed.heightSeg.from.x + computed.heightSeg.to.x) / 2 + 5}
                      y={(computed.heightSeg.from.y + computed.heightSeg.to.y) / 2 - 11}
                      width={74}
                      height={20}
                      rx={5}
                      fill="rgba(255,255,255,0.92)"
                      stroke="#FECDD3"
                    />
                    <text
                      x={(computed.heightSeg.from.x + computed.heightSeg.to.x) / 2 + 42}
                      y={(computed.heightSeg.from.y + computed.heightSeg.to.y) / 2 + 3}
                      textAnchor="middle"
                      fill="#BE123C"
                      fontSize="11.5"
                      fontWeight="800"
                    >
                      {computed.heightSeg.label}
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* Side & Angle Labels */}
            {showMeasures &&
              computed.vertices.length >= 3 &&
              computed.vertices.map((v, idx) => {
                const next = computed.vertices[(idx + 1) % computed.vertices.length];
                const mx = (v.x + next.x) / 2;
                const my = (v.y + next.y) / 2;
                // Outward normal
                const dx = next.x - v.x;
                const dy = next.y - v.y;
                const len = Math.hypot(dx, dy) || 1;
                const nx = (dy / len) * 16;
                const ny = (-dx / len) * 16;
                const edgeVal = computed.edgeLengths[idx];
                const angVal = computed.anglesDeg[idx];
                const vxOut = v.x - CX;
                const vyOut = v.y - CY;
                const vLen = Math.hypot(vxOut, vyOut) || 1;
                return (
                  <g key={`lbl-${idx}`}>
                    {edgeVal !== undefined && (
                      <text
                        x={mx + nx}
                        y={my + ny}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#0F172A"
                        fontSize="11"
                        fontWeight="800"
                      >
                        {f(roundTo(edgeVal, 1))} {cmLabel}
                      </text>
                    )}
                    {angVal !== undefined && computed.vertices.length <= 6 && (
                      <text
                        x={v.x - (vxOut / vLen) * 20}
                        y={v.y - (vyOut / vLen) * 18}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#0369A1"
                        fontSize="10.5"
                        fontWeight="800"
                      >
                        {f(angVal)}°
                      </text>
                    )}
                  </g>
                );
              })}

            {/* Interactive Drag Handles */}
            {shape === 'circle' && (() => {
              const rp = Math.min(126, dimA * PX * 0.85);
              return (
                <circle
                  cx={CX + rp}
                  cy={CY}
                  r={10}
                  fill="#E11D48"
                  stroke="#FFFFFF"
                  strokeWidth={2.5}
                  className="cursor-ew-resize"
                  onPointerDown={(e) => startVertexDrag(e, 'primary')}
                />
              );
            })()}
            {shape === 'semicircle' && (() => {
              const rp = Math.min(130, dimA * PX * 0.9);
              const baseY = CY + rp * 0.35;
              return (
                <circle
                  cx={CX + rp}
                  cy={baseY}
                  r={10}
                  fill="#E11D48"
                  stroke="#FFFFFF"
                  strokeWidth={2.5}
                  className="cursor-ew-resize"
                  onPointerDown={(e) => startVertexDrag(e, 'primary')}
                />
              );
            })()}
            {computed.vertices.length >= 3 && (() => {
              const mainHandle =
                shape === 'rhombus' || shape === 'rectangle' || shape === 'square'
                  ? computed.vertices[1]
                  : shape === 'triangle'
                  ? computed.vertices[1]
                  : computed.vertices[2] || computed.vertices[0];
              const secondaryHandle =
                shape === 'triangle' || shape === 'parallelogram'
                  ? computed.vertices[0]
                  : shape === 'trapezoidRight' || shape === 'trapezoidIsosceles'
                  ? computed.vertices[1]
                  : shape === 'rhombus'
                  ? computed.vertices[0]
                  : null;
              return (
                <g>
                  <circle
                    cx={mainHandle.x}
                    cy={mainHandle.y}
                    r={9.5}
                    fill="#0284C7"
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => startVertexDrag(e, 'primary')}
                  />
                  {secondaryHandle && (
                    <circle
                      cx={secondaryHandle.x}
                      cy={secondaryHandle.y}
                      r={9.5}
                      fill="#E11D48"
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                      className="cursor-grab active:cursor-grabbing"
                      onPointerDown={(e) =>
                        startVertexDrag(e, shape === 'trapezoidRight' || shape === 'trapezoidIsosceles' ? 'topWidth' : 'apex')
                      }
                    />
                  )}
                </g>
              );
            })()}
          </svg>

          {/* Visual Toggle Controls */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
            {[
              { key: 'height', active: showHeight, set: setShowHeight, ar: 'الارتفاع / نق', en: 'Height / r' },
              { key: 'base', active: showBase, set: setShowBase, ar: 'القاعدة / القطر', en: 'Base / d' },
              { key: 'diag', active: showDiagonals, set: setShowDiagonals, ar: 'الأقطار', en: 'Diagonals' },
              { key: 'sym', active: showSymmetry, set: setShowSymmetry, ar: 'محاور التماثل', en: 'Symmetry Axes' },
              { key: 'meas', active: showMeasures, set: setShowMeasures, ar: 'القياسات والزوايا', en: 'Angles & Sides' },
            ].map((tog) => (
              <button
                key={tog.key}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  tog.set((v) => !v);
                }}
                className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1 transition-colors whitespace-nowrap ${
                  tog.active
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {tog.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{isAr ? tog.ar : tog.en}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Control & Formula Deck (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 text-xs font-bold">
          {/* Dimension Sliders + Numeric Inputs */}
          <div className="space-y-2.5">
            <div className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'أبعاد الشكل التفاعلية' : 'Interactive Dimensions'}
            </div>

            {/* Primary Dim A */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span>
                  {shape === 'circle' || shape === 'semicircle'
                    ? isAr ? 'نصف القطر (نق):' : 'Radius (r):'
                    : shape === 'rhombus'
                    ? isAr ? 'القطر الأول (ق١):' : 'Diagonal 1 (d₁):'
                    : shape === 'trapezoidRight' || shape === 'trapezoidIsosceles'
                    ? isAr ? 'القاعدة الكبرى (ق١):' : 'Base 1 (b₁):'
                    : shape === 'rectangle'
                    ? isAr ? 'الطول:' : 'Length (l):'
                    : shape === 'parallelogram' || shape === 'triangle'
                    ? isAr ? 'القاعدة:' : 'Base (b):'
                    : isAr ? 'طول الضلع:' : 'Side (s):'}
                </span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={1}
                    max={14}
                    step={0.5}
                    value={dimA}
                    onChange={(e) => setDimA(Math.max(1, Math.min(14, Number(e.target.value) || 1)))}
                    className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                  />
                  <span>{cmLabel}</span>
                </div>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                step={0.5}
                value={dimA}
                onChange={(e) => setDimA(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            {/* Secondary Dim B */}
            {(shape === 'rectangle' || shape === 'rhombus' || shape === 'trapezoidRight' || shape === 'trapezoidIsosceles') && (
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {shape === 'rectangle'
                      ? isAr ? 'العرض:' : 'Width (w):'
                      : shape === 'rhombus'
                      ? isAr ? 'القطر الثاني (ق٢):' : 'Diagonal 2 (d₂):'
                      : isAr ? 'القاعدة الصغرى (ق٢):' : 'Base 2 (b₂):'}
                  </span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={1}
                      max={12}
                      step={0.5}
                      value={dimB}
                      onChange={(e) => setDimB(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                      className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                    />
                    <span>{cmLabel}</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.5}
                  value={dimB}
                  onChange={(e) => setDimB(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>
            )}

            {/* Height Dim H */}
            {(shape === 'parallelogram' || shape === 'trapezoidRight' || shape === 'trapezoidIsosceles' || shape === 'triangle') && (
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span>{isAr ? 'الارتفاع (ع):' : 'Height (h):'}</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={0.5}
                      value={dimH}
                      onChange={(e) => setDimH(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                      className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                    />
                    <span>{cmLabel}</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={2}
                  max={8}
                  step={0.5}
                  value={dimH}
                  onChange={(e) => setDimH(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>
            )}

            {/* Slant / Apex offset */}
            {(shape === 'parallelogram' || shape === 'triangle') && (
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span>{shape === 'parallelogram' ? (isAr ? 'ميل الضلع:' : 'Slant Offset:') : (isAr ? 'موضع الرأس:' : 'Apex Position:')}</span>
                  <span className="font-mono-num">{f(roundTo(dimOffset, 1))} {cmLabel}</span>
                </div>
                <input
                  type="range"
                  min={shape === 'parallelogram' ? 0.5 : 0}
                  max={shape === 'parallelogram' ? 5 : dimA}
                  step={0.5}
                  value={dimOffset}
                  onChange={(e) => setDimOffset(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            )}
          </div>

          {/* Formulas, Substitution & Result */}
          <div className="space-y-2">
            {/* Perimeter */}
            <div className="p-3 rounded-xl bg-sky-50/90 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sky-800 dark:text-sky-300 font-black">{isAr ? 'المحيط (P)' : 'Perimeter (P)'}</span>
                <span className="text-base font-black font-mono-num text-sky-700 dark:text-sky-200 tabular-nums">
                  {hideResult ? '؟' : `${f(computed.perimeter)} ${cmLabel}`}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                {hideResult ? (isAr ? 'القانون مخفي للمراجعة' : 'Formula hidden for quiz') : (isAr ? computed.pLawAr : computed.pLawEn)}
              </div>
              {!hideResult && (
                <div className="text-[11px] font-mono-num text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-900/60 px-2 py-1 rounded-lg">
                  {computed.pSub}
                </div>
              )}
            </div>

            {/* Area */}
            <div className="p-3 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-emerald-800 dark:text-emerald-300 font-black">{isAr ? 'المساحة (A)' : 'Area (A)'}</span>
                <span className="text-base font-black font-mono-num text-emerald-700 dark:text-emerald-200 tabular-nums">
                  {hideResult ? '؟' : `${f(computed.area)} ${isAr ? 'سم²' : 'cm²'}`}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                {hideResult ? (isAr ? 'القانون مخفي للمراجعة' : 'Formula hidden for quiz') : (isAr ? computed.aLawAr : computed.aLawEn)}
              </div>
              {!hideResult && (
                <div className="text-[11px] font-mono-num text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-900/60 px-2 py-1 rounded-lg">
                  {computed.aSub}
                </div>
              )}
            </div>

            {/* Properties Grid (Sides / Diagonals / Interior Angles Sum) */}
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500">{isAr ? 'الأضلاع' : 'Sides'}</div>
                <div className="text-sm font-black font-mono-num tabular-nums">{f(meta.sides)}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500">{isAr ? 'الأقطار' : 'Diagonals'}</div>
                <div className="text-sm font-black font-mono-num tabular-nums">{meta.diagonals === '∞' ? '∞' : f(meta.diagonals)}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500">{isAr ? 'مجموع الزوايا' : 'Angle Sum'}</div>
                <div className="text-sm font-black font-mono-num tabular-nums">
                  {hideResult ? '؟' : meta.interiorSum !== null ? `${f(meta.interiorSum)}°` : '—'}
                </div>
              </div>
            </div>
            {computed.interiorEach !== null && !hideResult && (
              <div className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                {isAr
                  ? `قياس كل زاوية داخلية = ${f(computed.interiorEach)}°`
                  : `Each interior angle = ${computed.interiorEach}°`}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. TRIANGLES & ANGLES EXPLORER (مستكشف المثلثات والزوايا التفاعلي)
// ============================================================================
type AngleRelationMode =
  | 'acute'
  | 'right'
  | 'obtuse'
  | 'straight'
  | 'reflex'
  | 'complementary'
  | 'supplementary'
  | 'vertical'
  | 'parallel';

export const TrianglesAnglesExplorerTool: React.FC<GeometryLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const triSvgRef = useRef<SVGSVGElement>(null);
  const angSvgRef = useRef<SVGSVGElement>(null);

  const [subTab, setSubTab] = useState<'triangles' | 'angles'>('triangles');

  // --- Triangles State ---
  const [snapGrid, setSnapGrid] = useState(true);
  // Coordinates in SVG space (520 x 340), scale 30px = 1 cm
  const [pts, setPts] = useState<[Vec2, Vec2, Vec2]>([
    { x: 260, y: 70 }, // A
    { x: 140, y: 250 }, // B
    { x: 380, y: 250 }, // C
  ]);
  const [proofPct, setProofPct] = useState(0); // 0..100 cut-and-assemble 180° proof
  const [animatingProof, setAnimatingProof] = useState(false);

  useEffect(() => {
    if (!animatingProof) return;
    const id = setInterval(() => {
      setProofPct((p) => {
        if (p >= 100) {
          setAnimatingProof(false);
          return 100;
        }
        return Math.min(100, p + 4);
      });
    }, 30);
    return () => clearInterval(id);
  }, [animatingProof]);

  const TRI_PX = 30;
  const triMath = useMemo(() => {
    const [A, B, C] = pts;
    const distCm = (p: Vec2, q: Vec2) => Math.hypot(p.x - q.x, p.y - q.y) / TRI_PX;
    const a = distCm(B, C); // opposite A
    const b = distCm(A, C); // opposite B
    const c = distCm(A, B); // opposite C

    const angleAt = (v: Vec2, p1: Vec2, p2: Vec2) => {
      const ux = p1.x - v.x;
      const uy = p1.y - v.y;
      const vx = p2.x - v.x;
      const vy = p2.y - v.y;
      const denom = Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1;
      const cosVal = Math.max(-1, Math.min(1, (ux * vx + uy * vy) / denom));
      return (Math.acos(cosVal) * 180) / Math.PI;
    };

    const rawA = Math.round(angleAt(A, B, C));
    const rawB = Math.round(angleAt(B, A, C));
    const rawC = Math.max(1, 180 - rawA - rawB);

    // Side classification with tolerance
    const epsSide = 0.2;
    const eqAB = Math.abs(a - b) < epsSide;
    const eqBC = Math.abs(b - c) < epsSide;
    const eqAC = Math.abs(a - c) < epsSide;
    const sideType: 'equilateral' | 'isosceles' | 'scalene' =
      eqAB && eqBC && eqAC ? 'equilateral' : eqAB || eqBC || eqAC ? 'isosceles' : 'scalene';

    // Angle classification
    const maxAng = Math.max(rawA, rawB, rawC);
    const angleType: 'right' | 'obtuse' | 'acute' =
      Math.abs(maxAng - 90) <= 1 ? 'right' : maxAng > 90 ? 'obtuse' : 'acute';

    const perimeter = roundTo(a + b + c, 2);
    // Shoelace area
    const areaPx = Math.abs((A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y)) / 2);
    const area = roundTo(areaPx / (TRI_PX * TRI_PX), 2);

    // Altitude from A onto line BC
    const bcDx = C.x - B.x;
    const bcDy = C.y - B.y;
    const bcLenSq = bcDx * bcDx + bcDy * bcDy || 1;
    const tProj = ((A.x - B.x) * bcDx + (A.y - B.y) * bcDy) / bcLenSq;
    const foot = { x: B.x + tProj * bcDx, y: B.y + tProj * bcDy };
    const heightCm = roundTo(Math.hypot(A.x - foot.x, A.y - foot.y) / TRI_PX, 2);

    return {
      a: roundTo(a, 1),
      b: roundTo(b, 1),
      c: roundTo(c, 1),
      angA: rawA,
      angB: rawB,
      angC: rawC,
      sideType,
      angleType,
      perimeter,
      area,
      foot,
      baseCm: roundTo(a, 1),
      heightCm,
    };
  }, [pts]);

  const startTriDrag = (idx: 0 | 1 | 2) => (e: React.PointerEvent) => {
    e.stopPropagation();
    const svg = triSvgRef.current;
    if (!svg) return;
    const onMove = (ev: PointerEvent) => {
      const rect = svg.getBoundingClientRect();
      let nx = ((ev.clientX - rect.left) / rect.width) * 520;
      let ny = ((ev.clientY - rect.top) / rect.height) * 340;
      if (snapGrid && !ev.altKey) {
        nx = Math.round(nx / 30) * 30;
        ny = Math.round(ny / 30) * 30;
      }
      nx = Math.max(30, Math.min(490, nx));
      ny = Math.max(30, Math.min(280, ny));
      setPts((prev) => {
        const next: [Vec2, Vec2, Vec2] = [...prev] as [Vec2, Vec2, Vec2];
        next[idx] = { x: nx, y: ny };
        return next;
      });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // --- Angles Relations State ---
  const [angleMode, setAngleMode] = useState<AngleRelationMode>('acute');
  const [angleDeg, setAngleDeg] = useState(55);
  const [parallelSub, setParallelSub] = useState<'corresponding' | 'altInterior' | 'altExterior' | 'coInterior'>('corresponding');

  const selectAngleMode = (mode: AngleRelationMode) => {
    soundEngine.playClick();
    setAngleMode(mode);
    if (mode === 'acute') setAngleDeg(52);
    else if (mode === 'right') setAngleDeg(90);
    else if (mode === 'obtuse') setAngleDeg(128);
    else if (mode === 'straight') setAngleDeg(180);
    else if (mode === 'reflex') setAngleDeg(240);
    else if (mode === 'complementary') setAngleDeg(35);
    else if (mode === 'supplementary') setAngleDeg(60);
    else if (mode === 'vertical') setAngleDeg(55);
    else setAngleDeg(60);
  };

  const f = (n: number | string) => formatNum(n, numeralMode);

  const stampActive = () => {
    if (subTab === 'triangles') {
      const sideMap = {
        equilateral: isAr ? 'متساوي الأضلاع' : 'Equilateral',
        isosceles: isAr ? 'متساوي الساقين' : 'Isosceles',
        scalene: isAr ? 'مختلف الأضلاع' : 'Scalene',
      };
      const angMap = {
        acute: isAr ? 'حاد الزوايا' : 'Acute',
        right: isAr ? 'قائم الزاوية' : 'Right',
        obtuse: isAr ? 'منفرج الزاوية' : 'Obtuse',
      };
      stampSvgElementToBoard(
        triSvgRef.current,
        isAr ? `مثلث ${sideMap[triMath.sideType]} · ${angMap[triMath.angleType]}` : `${sideMap[triMath.sideType]} ${angMap[triMath.angleType]} Triangle`,
        hideResult ? '' : `${f(triMath.angA)}° + ${f(triMath.angB)}° + ${f(triMath.angC)}° = ${f(180)}°`,
        onInsertImage
      );
    } else {
      stampSvgElementToBoard(
        angSvgRef.current,
        isAr ? 'علاقات الزوايا التفاعلية' : 'Interactive Angle Relations',
        hideResult ? '' : `${f(angleDeg)}°`,
        onInsertImage
      );
    }
  };

  usePinTrigger(pinVersion, stampActive);

  // Build wedge SVG path between two rays at vertex v
  const makeAngleSector = (v: Vec2, p1: Vec2, p2: Vec2, r = 34) => {
    const a1 = Math.atan2(p1.y - v.y, p1.x - v.x);
    const a2 = Math.atan2(p2.y - v.y, p2.x - v.x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const sweep = diff >= 0 ? 1 : 0;
    const sx = v.x + Math.cos(a1) * r;
    const sy = v.y + Math.sin(a1) * r;
    const ex = v.x + Math.cos(a2) * r;
    const ey = v.y + Math.sin(a2) * r;
    return {
      d: `M ${v.x} ${v.y} L ${sx} ${sy} A ${r} ${r} 0 0 ${sweep} ${ex} ${ey} Z`,
      startAngle: a1,
      span: diff,
    };
  };

  const sideClassLabel =
    triMath.sideType === 'equilateral'
      ? isAr ? 'متساوي الأضلاع' : 'Equilateral'
      : triMath.sideType === 'isosceles'
      ? isAr ? 'متساوي الساقين' : 'Isosceles'
      : isAr ? 'مختلف الأضلاع' : 'Scalene';

  const angClassLabel =
    triMath.angleType === 'right'
      ? isAr ? 'قائم الزاوية (٩٠°)' : 'Right Triangle (90°)'
      : triMath.angleType === 'obtuse'
      ? isAr ? 'منفرج الزاوية' : 'Obtuse Triangle'
      : isAr ? 'حاد الزوايا' : 'Acute Triangle';

  return (
    <div className="space-y-4">
      {/* Top Sub-Tab Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSubTab('triangles');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap ${
              subTab === 'triangles'
                ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {isAr ? '△ مستكشف المثلثات وإثبات ١٨٠°' : '△ Triangles & 180° Proof'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSubTab('angles');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap ${
              subTab === 'angles'
                ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {isAr ? '∠ علاقات الزوايا والتوازي' : '∠ Angle Relations & Parallel Lines'}
          </button>
        </div>

        <button
          type="button"
          onClick={stampActive}
          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1 whitespace-nowrap"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>{isAr ? 'تثبيت على السبورة' : 'Stamp on Board'}</span>
        </button>
      </div>

      {/* TAB 1: TRIANGLES EXPLORER */}
      {subTab === 'triangles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-3">
            {/* Presets + Grid Snap */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-extrabold">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setPts([{ x: 240, y: 84 }, { x: 150, y: 240 }, { x: 330, y: 240 }])}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100"
                >
                  {isAr ? 'متساوي الأضلاع' : 'Equilateral'}
                </button>
                <button
                  type="button"
                  onClick={() => setPts([{ x: 150, y: 90 }, { x: 150, y: 210 }, { x: 310, y: 210 }])}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100"
                >
                  {isAr ? 'قائم (٣-٤-٥)' : 'Right (3-4-5)'}
                </button>
                <button
                  type="button"
                  onClick={() => setPts([{ x: 110, y: 110 }, { x: 180, y: 240 }, { x: 380, y: 240 }])}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100"
                >
                  {isAr ? 'منفرج الزاوية' : 'Obtuse'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSnapGrid((s) => !s)}
                className={`px-2.5 py-1 rounded-xl border flex items-center gap-1 ${
                  snapGrid
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>{isAr ? 'التقاط للشبكة' : 'Grid Snap'}</span>
              </button>
            </div>

            <svg
              ref={triSvgRef}
              viewBox="0 0 520 340"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 select-none touch-none"
            >
              <defs>
                <pattern id="tri-grid" width={30} height={30} patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#E2E8F0" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width={520} height={340} fill="#F8FAFC" />
              <rect width={520} height={340} fill="url(#tri-grid)" />

              {/* Altitude line */}
              <line
                x1={pts[0].x}
                y1={pts[0].y}
                x2={triMath.foot.x}
                y2={triMath.foot.y}
                stroke="#E11D48"
                strokeWidth={2}
                strokeDasharray="5 4"
              />

              {/* Triangle polygon */}
              <polygon
                points={`${pts[0].x},${pts[0].y} ${pts[1].x},${pts[1].y} ${pts[2].x},${pts[2].y}`}
                fill="rgba(14, 165, 233, 0.13)"
                stroke="#0284C7"
                strokeWidth={3}
                strokeLinejoin="round"
              />

              {/* Angle sector wedges inside vertices + Cut & Assemble 180° Proof at bottom line */}
              {(() => {
                const sA = makeAngleSector(pts[0], pts[1], pts[2], 32);
                const sB = makeAngleSector(pts[1], pts[0], pts[2], 32);
                const sC = makeAngleSector(pts[2], pts[0], pts[1], 32);
                const t = proofPct / 100;
                const proofY = 314;
                const proofX = 260;

                // Helper to render moved wedges when t > 0
                const renderProofArc = (startDeg: number, spanDeg: number, color: string, label: string) => {
                  const r = 38;
                  const a1 = (startDeg * Math.PI) / 180;
                  const a2 = ((startDeg + spanDeg) * Math.PI) / 180;
                  const x1 = proofX + Math.cos(a1) * r;
                  const y1 = proofY + Math.sin(a1) * r;
                  const x2 = proofX + Math.cos(a2) * r;
                  const y2 = proofY + Math.sin(a2) * r;
                  const mid = ((startDeg + spanDeg / 2) * Math.PI) / 180;
                  return (
                    <g opacity={Math.min(1, t * 1.4)}>
                      <path d={`M ${proofX} ${proofY} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`} fill={color} stroke="#0F172A" strokeWidth={1.2} />
                      <text
                        x={proofX + Math.cos(mid) * 23}
                        y={proofY + Math.sin(mid) * 23}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="800"
                      >
                        {label}
                      </text>
                    </g>
                  );
                };

                return (
                  <g>
                    <path d={sA.d} fill="rgba(2, 132, 199, 0.45)" stroke="#0284C7" strokeWidth={1.5} />
                    <path d={sB.d} fill="rgba(5, 150, 105, 0.45)" stroke="#059669" strokeWidth={1.5} />
                    <path d={sC.d} fill="rgba(217, 119, 6, 0.45)" stroke="#D97706" strokeWidth={1.5} />

                    {t > 0.04 && (
                      <g>
                        <line x1={120} y1={proofY} x2={400} y2={proofY} stroke="#0F172A" strokeWidth={2} />
                        <circle cx={proofX} cy={proofY} r={3.5} fill="#0F172A" />
                        {renderProofArc(180, triMath.angA * t, '#0284C7', hideResult ? 'A' : `${f(triMath.angA)}°`)}
                        {renderProofArc(180 + triMath.angA * t, triMath.angB * t, '#059669', hideResult ? 'B' : `${f(triMath.angB)}°`)}
                        {renderProofArc(180 + (triMath.angA + triMath.angB) * t, triMath.angC * t, '#D97706', hideResult ? 'C' : `${f(triMath.angC)}°`)}
                        {t > 0.92 && (
                          <text x={proofX} y={proofY + 18} textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="900">
                            {hideResult ? '∠A + ∠B + ∠C = ؟' : `∠A + ∠B + ∠C = ${f(180)}°`}
                          </text>
                        )}
                      </g>
                    )}
                  </g>
                );
              })()}

              {/* Side length labels */}
              {[
                { p: pts[1], q: pts[2], val: triMath.a, name: 'a' },
                { p: pts[0], q: pts[2], val: triMath.b, name: 'b' },
                { p: pts[0], q: pts[1], val: triMath.c, name: 'c' },
              ].map((edge) => (
                <text
                  key={edge.name}
                  x={(edge.p.x + edge.q.x) / 2}
                  y={(edge.p.y + edge.q.y) / 2 - 8}
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="11.5"
                  fontWeight="800"
                >
                  {f(edge.val)} {isAr ? 'سم' : 'cm'}
                </text>
              ))}

              {/* Draggable Vertices A, B, C */}
              {(['A', 'B', 'C'] as const).map((lbl, idx) => {
                const v = pts[idx];
                const colors = ['#0284C7', '#059669', '#D97706'];
                const angs = [triMath.angA, triMath.angB, triMath.angC];
                return (
                  <g key={lbl} className="cursor-grab active:cursor-grabbing" onPointerDown={startTriDrag(idx as 0 | 1 | 2)}>
                    <circle cx={v.x} cy={v.y} r={11} fill={colors[idx]} stroke="#FFFFFF" strokeWidth={2.5} />
                    <text x={v.x} y={v.y + 4} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">
                      {lbl}
                    </text>
                    <text x={v.x} y={v.y - 16} textAnchor="middle" fill={colors[idx]} fontSize="11" fontWeight="900">
                      {hideResult ? `∠${lbl}` : `${f(angs[idx])}°`}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Cut & Assemble 180 Proof Controls */}
            <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="text-amber-900 dark:text-amber-200 whitespace-nowrap">
                {isAr ? '✂️ إثبات مجموع الزوايا (١٨٠°):' : '✂️ 180° Angle Sum Proof:'}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={proofPct}
                onChange={(e) => {
                  setAnimatingProof(false);
                  setProofPct(Number(e.target.value));
                }}
                className="flex-1 min-w-[120px] accent-amber-600"
              />
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (proofPct >= 100) setProofPct(0);
                  setAnimatingProof((v) => !v);
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1 whitespace-nowrap"
              >
                {animatingProof ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isAr ? 'قص وتجميع' : 'Cut & Assemble'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnimatingProof(false);
                  setProofPct(0);
                }}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700"
                title={isAr ? 'إعادة' : 'Reset'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Deck: Automatic Dual Classification & Calculations */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs font-bold">
            <div className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'التصنيف التلقائي للمثلث' : 'Live Triangle Classification'}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
                <div className="text-[10px] text-slate-500">{isAr ? 'حسب الأضلاع' : 'By Sides'}</div>
                <div className="text-sm font-black text-sky-800 dark:text-sky-200 mt-0.5">
                  {hideResult ? '؟' : sideClassLabel}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                <div className="text-[10px] text-slate-500">{isAr ? 'حسب الزوايا' : 'By Angles'}</div>
                <div className="text-sm font-black text-emerald-800 dark:text-emerald-200 mt-0.5">
                  {hideResult ? '؟' : angClassLabel}
                </div>
              </div>
            </div>

            {/* Angles Summary */}
            <div className="grid grid-cols-3 gap-2 text-center font-mono-num">
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-sky-600">∠A</div>
                <div className="text-sm font-black tabular-nums">{hideResult ? '؟' : `${f(triMath.angA)}°`}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-emerald-600">∠B</div>
                <div className="text-sm font-black tabular-nums">{hideResult ? '؟' : `${f(triMath.angB)}°`}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-amber-600">∠C</div>
                <div className="text-sm font-black tabular-nums">{hideResult ? '؟' : `${f(triMath.angC)}°`}</div>
              </div>
            </div>

            {/* Perimeter & Area */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex justify-between">
                <span>{isAr ? 'القاعدة (BC) / الارتفاع (h):' : 'Base / Height:'}</span>
                <span className="font-mono-num tabular-nums">
                  {f(triMath.baseCm)} / {f(triMath.heightCm)} {isAr ? 'سم' : 'cm'}
                </span>
              </div>
              <div className="flex justify-between text-sky-700 dark:text-sky-300">
                <span>{isAr ? 'المحيط (a + b + c):' : 'Perimeter:'}</span>
                <span className="font-mono-num font-black tabular-nums">
                  {hideResult ? '؟' : `${f(triMath.perimeter)} ${isAr ? 'سم' : 'cm'}`}
                </span>
              </div>
              <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
                <span>{isAr ? 'المساحة (½ × القاعدة × الارتفاع):' : 'Area (½ × b × h):'}</span>
                <span className="font-mono-num font-black tabular-nums">
                  {hideResult ? '؟' : `${f(triMath.area)} ${isAr ? 'سم²' : 'cm²'}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANGLE RELATIONS & PARALLEL LINES */}
      {subTab === 'angles' && (() => {
        const angleTabs: Array<{ id: AngleRelationMode; ar: string; en: string }> = [
          { id: 'acute', ar: 'حادة', en: 'Acute' },
          { id: 'right', ar: 'قائمة 90°', en: 'Right 90°' },
          { id: 'obtuse', ar: 'منفرجة', en: 'Obtuse' },
          { id: 'straight', ar: 'مستقيمة 180°', en: 'Straight' },
          { id: 'reflex', ar: 'منعكسة', en: 'Reflex' },
          { id: 'complementary', ar: 'متتامتان (90°)', en: 'Complementary' },
          { id: 'supplementary', ar: 'متكاملتان (180°)', en: 'Supplementary' },
          { id: 'vertical', ar: 'متقابلتان بالرأس', en: 'Vertically Opposite' },
          { id: 'parallel', ar: 'زوايا التوازي', en: 'Parallel & Transversal' },
        ];

        const minDeg =
          angleMode === 'acute' ? 5 : angleMode === 'right' ? 90 : angleMode === 'obtuse' ? 92 : angleMode === 'straight' ? 180 : angleMode === 'reflex' ? 185 : angleMode === 'complementary' ? 10 : 20;
        const maxDeg =
          angleMode === 'acute' ? 88 : angleMode === 'right' ? 90 : angleMode === 'obtuse' ? 175 : angleMode === 'straight' ? 180 : angleMode === 'reflex' ? 350 : angleMode === 'complementary' ? 80 : 160;

        const ACX = 250;
        const ACY = angleMode === 'reflex' ? 170 : 215;
        const AR = 135;
        const rad = (-angleDeg * Math.PI) / 180;
        const rx = ACX + Math.cos(rad) * AR;
        const ry = ACY + Math.sin(rad) * AR;

        const explainCard = (() => {
          if (angleMode === 'acute') return { ar: 'الزاوية الحادة: قياسها أكبر من ٠° وأقل من ٩٠°.', en: 'Acute Angle: strictly between 0° and 90°.', eq: `0° < ${f(angleDeg)}° < 90°` };
          if (angleMode === 'right') return { ar: 'الزاوية القائمة: قياسها يساوي ٩٠° بالضبط (ضلعان متعامدان).', en: 'Right Angle: measures exactly 90°.', eq: `90° = 90°` };
          if (angleMode === 'obtuse') return { ar: 'الزاوية المنفرجة: قياسها أكبر من ٩٠° وأقل من ١٨٠°.', en: 'Obtuse Angle: strictly between 90° and 180°.', eq: `90° < ${f(angleDeg)}° < 180°` };
          if (angleMode === 'straight') return { ar: 'الزاوية المستقيمة: ضلعاها على استقامة واحدة وقياسها ١٨٠°.', en: 'Straight Angle: forms a straight line of 180°.', eq: `180°` };
          if (angleMode === 'reflex') return { ar: 'الزاوية المنعكسة: قياسها أكبر من ١٨٠° وأقل من ٣٦٠°.', en: 'Reflex Angle: strictly between 180° and 360°.', eq: `180° < ${f(angleDeg)}° < 360°` };
          if (angleMode === 'complementary') return { ar: 'الزاويتان المتتامتان: مجموع قياسيهما يساوي ٩٠°.', en: 'Complementary Angles sum to 90°.', eq: `${f(angleDeg)}° + ${f(90 - angleDeg)}° = ${f(90)}°` };
          if (angleMode === 'supplementary') return { ar: 'الزاويتان المتكاملتان: مجموع قياسيهما يساوي ١٨٠°.', en: 'Supplementary Angles sum to 180°.', eq: `${f(angleDeg)}° + ${f(180 - angleDeg)}° = ${f(180)}°` };
          if (angleMode === 'vertical') return { ar: 'الزاويتان المتقابلتان بالرأس متساويتان في القياس دائماً.', en: 'Vertically opposite angles are always equal.', eq: `∠1 = ∠3 = ${f(angleDeg)}° | ∠2 = ∠4 = ${f(180 - angleDeg)}°` };
          if (parallelSub === 'corresponding') return { ar: 'الزوايا المتناظرة على مستقيمين متوازيين متساوية في القياس.', en: 'Corresponding angles on parallel lines are equal.', eq: `∠A = ∠B = ${f(angleDeg)}°` };
          if (parallelSub === 'altInterior') return { ar: 'الزوايا المتبادلة داخلياً بين مستقيمين متوازيين متساوية في القياس.', en: 'Alternate interior angles are equal.', eq: `∠A = ∠B = ${f(angleDeg)}°` };
          if (parallelSub === 'altExterior') return { ar: 'الزوايا المتبادلة خارجياً على مستقيمين متوازيين متساوية في القياس.', en: 'Alternate exterior angles are equal.', eq: `∠A = ∠B = ${f(angleDeg)}°` };
          return { ar: 'الزاويتان المتحالفتان (الداخليتان في جهة واحدة) متكاملتان مجموعهما ١٨٠°.', en: 'Co-interior angles sum to 180°.', eq: `${f(angleDeg)}° + ${f(180 - angleDeg)}° = ${f(180)}°` };
        })();

        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {angleTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectAngleMode(t.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border whitespace-nowrap ${
                    angleMode === t.id
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isAr ? t.ar : t.en}
                </button>
              ))}
            </div>

            {angleMode === 'parallel' && (
              <div className="flex flex-wrap gap-1.5 text-xs font-extrabold">
                {[
                  { id: 'corresponding' as const, ar: 'التناظر', en: 'Corresponding' },
                  { id: 'altInterior' as const, ar: 'التبادل الداخلي', en: 'Alternate Interior' },
                  { id: 'altExterior' as const, ar: 'التبادل الخارجي', en: 'Alternate Exterior' },
                  { id: 'coInterior' as const, ar: 'التحالف (١٨٠°)', en: 'Co-Interior (180°)' },
                ].map((ps) => (
                  <button
                    key={ps.id}
                    type="button"
                    onClick={() => setParallelSub(ps.id)}
                    className={`px-2.5 py-1 rounded-lg border ${
                      parallelSub === ps.id ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isAr ? ps.ar : ps.en}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                <svg
                  ref={angSvgRef}
                  viewBox="0 0 500 320"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 select-none touch-none"
                >
                  <rect width={500} height={320} fill="#F8FAFC" />

                  {angleMode === 'parallel' ? (() => {
                    // Two horizontal parallel lines y1=105, y2=225, transversal through center (250, 165)
                    const y1 = 105;
                    const y2 = 225;
                    const tRad = (-angleDeg * Math.PI) / 180;
                    const dx = Math.cos(tRad);
                    const dy = Math.sin(tRad);
                    // Intersections with y1 and y2
                    const t1 = (y1 - 165) / (dy || -0.001);
                    const t2 = (y2 - 165) / (dy || -0.001);
                    const p1 = { x: 250 + t1 * dx, y: y1 };
                    const p2 = { x: 250 + t2 * dx, y: y2 };

                    const drawSmallArc = (cx: number, cy: number, aStart: number, aEnd: number, col: string) => {
                      const r = 28;
                      const xA = cx + Math.cos(aStart) * r;
                      const yA = cy + Math.sin(aStart) * r;
                      const xB = cx + Math.cos(aEnd) * r;
                      const yB = cy + Math.sin(aEnd) * r;
                      return <path d={`M ${cx} ${cy} L ${xA} ${yA} A ${r} ${r} 0 0 0 ${xB} ${yB} Z`} fill={col} />;
                    };

                    return (
                      <g>
                        <line x1={40} y1={y1} x2={460} y2={y1} stroke="#0F172A" strokeWidth={3} />
                        <line x1={40} y1={y2} x2={460} y2={y2} stroke="#0F172A" strokeWidth={3} />
                        {/* Parallel arrows */}
                        <path d={`M 85 ${y1 - 6} L 96 ${y1} L 85 ${y1 + 6}`} fill="none" stroke="#0284C7" strokeWidth={2.5} />
                        <path d={`M 85 ${y2 - 6} L 96 ${y2} L 85 ${y2 + 6}`} fill="none" stroke="#0284C7" strokeWidth={2.5} />
                        {/* Transversal */}
                        <line x1={250 - dx * 150} y1={165 - dy * 150} x2={250 + dx * 150} y2={165 + dy * 150} stroke="#E11D48" strokeWidth={3} />

                        {parallelSub === 'corresponding' && (
                          <>
                            {drawSmallArc(p1.x, p1.y, 0, tRad, 'rgba(2, 132, 199, 0.45)')}
                            {drawSmallArc(p2.x, p2.y, 0, tRad, 'rgba(2, 132, 199, 0.45)')}
                          </>
                        )}
                        {parallelSub === 'altInterior' && (
                          <>
                            {drawSmallArc(p1.x, p1.y, Math.PI, Math.PI + tRad, 'rgba(245, 158, 11, 0.5)')}
                            {drawSmallArc(p2.x, p2.y, 0, tRad, 'rgba(245, 158, 11, 0.5)')}
                          </>
                        )}
                        {parallelSub === 'altExterior' && (
                          <>
                            {drawSmallArc(p1.x, p1.y, 0, tRad, 'rgba(147, 51, 234, 0.45)')}
                            {drawSmallArc(p2.x, p2.y, Math.PI, Math.PI + tRad, 'rgba(147, 51, 234, 0.45)')}
                          </>
                        )}
                        {parallelSub === 'coInterior' && (
                          <>
                            {drawSmallArc(p1.x, p1.y, Math.PI + tRad, 0, 'rgba(5, 150, 105, 0.45)')}
                            {drawSmallArc(p2.x, p2.y, 0, tRad, 'rgba(225, 29, 72, 0.45)')}
                          </>
                        )}
                        <text x={p1.x + 34} y={p1.y - 12} fill="#0F172A" fontSize="13" fontWeight="900">
                          {hideResult ? '؟' : `${f(parallelSub === 'coInterior' ? 180 - angleDeg : angleDeg)}°`}
                        </text>
                        <text x={p2.x + 34} y={p2.y - 12} fill="#0F172A" fontSize="13" fontWeight="900">
                          {hideResult ? '؟' : `${f(angleDeg)}°`}
                        </text>
                      </g>
                    );
                  })() : angleMode === 'vertical' ? (() => {
                    const VCX = 250;
                    const VCY = 160;
                    const r = 135;
                    const vr = (-angleDeg * Math.PI) / 180;
                    return (
                      <g>
                        <line x1={VCX - r} y1={VCY} x2={VCX + r} y2={VCY} stroke="#0F172A" strokeWidth={3} />
                        <line x1={VCX - Math.cos(vr) * r} y1={VCY - Math.sin(vr) * r} x2={VCX + Math.cos(vr) * r} y2={VCY + Math.sin(vr) * r} stroke="#0284C7" strokeWidth={3} />
                        {/* Pair 1: vertical equal */}
                        <path d={`M ${VCX} ${VCY} L ${VCX + 44} ${VCY} A 44 44 0 0 0 ${VCX + Math.cos(vr) * 44} ${VCY + Math.sin(vr) * 44} Z`} fill="rgba(2, 132, 199, 0.4)" />
                        <path d={`M ${VCX} ${VCY} L ${VCX - 44} ${VCY} A 44 44 0 0 0 ${VCX - Math.cos(vr) * 44} ${VCY - Math.sin(vr) * 44} Z`} fill="rgba(2, 132, 199, 0.4)" />
                        {/* Pair 2: vertical supplement */}
                        <path d={`M ${VCX} ${VCY} L ${VCX + Math.cos(vr) * 34} ${VCY + Math.sin(vr) * 34} A 34 34 0 0 0 ${VCX - 34} ${VCY} Z`} fill="rgba(245, 158, 11, 0.35)" />
                        <path d={`M ${VCX} ${VCY} L ${VCX - Math.cos(vr) * 34} ${VCY - Math.sin(vr) * 34} A 34 34 0 0 0 ${VCX + 34} ${VCY} Z`} fill="rgba(245, 158, 11, 0.35)" />
                        <text x={VCX + 58} y={VCY - 14} fill="#0369A1" fontSize="13" fontWeight="900">{hideResult ? '؟' : `${f(angleDeg)}°`}</text>
                        <text x={VCX - 74} y={VCY + 22} fill="#0369A1" fontSize="13" fontWeight="900">{hideResult ? '؟' : `${f(angleDeg)}°`}</text>
                        <text x={VCX - 18} y={VCY - 46} fill="#B45309" fontSize="13" fontWeight="900">{hideResult ? '؟' : `${f(180 - angleDeg)}°`}</text>
                      </g>
                    );
                  })() : (
                    <g>
                      {/* Reference rays */}
                      <line x1={ACX} y1={ACY} x2={ACX + AR} y2={ACY} stroke="#0F172A" strokeWidth={3.5} strokeLinecap="round" />
                      {angleMode === 'complementary' && (
                        <line x1={ACX} y1={ACY} x2={ACX} y2={ACY - AR} stroke="#059669" strokeWidth={3} strokeDasharray="6 4" />
                      )}
                      {angleMode === 'supplementary' && (
                        <line x1={ACX} y1={ACY} x2={ACX - AR} y2={ACY} stroke="#059669" strokeWidth={3} strokeDasharray="6 4" />
                      )}

                      {/* Angle Arc */}
                      {(() => {
                        const arcR = 54;
                        const ax = ACX + Math.cos(rad) * arcR;
                        const ay = ACY + Math.sin(rad) * arcR;
                        const largeArc = angleDeg > 180 ? 1 : 0;
                        return (
                          <>
                            <path
                              d={`M ${ACX} ${ACY} L ${ACX + arcR} ${ACY} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax} ${ay} Z`}
                              fill="rgba(2, 132, 199, 0.3)"
                              stroke="#0284C7"
                              strokeWidth={2}
                            />
                            {angleMode === 'complementary' && (
                              <path
                                d={`M ${ACX} ${ACY} L ${ax} ${ay} A ${arcR} ${arcR} 0 0 0 ${ACX} ${ACY - arcR} Z`}
                                fill="rgba(5, 150, 105, 0.3)"
                                stroke="#059669"
                                strokeWidth={2}
                              />
                            )}
                            {angleMode === 'supplementary' && (
                              <path
                                d={`M ${ACX} ${ACY} L ${ax} ${ay} A ${arcR} ${arcR} 0 0 0 ${ACX - arcR} ${ACY} Z`}
                                fill="rgba(5, 150, 105, 0.3)"
                                stroke="#059669"
                                strokeWidth={2}
                              />
                            )}
                          </>
                        );
                      })()}

                      {angleMode === 'right' && (
                        <rect x={ACX} y={ACY - 20} width={20} height={20} fill="none" stroke="#E11D48" strokeWidth={2.5} />
                      )}

                      {/* Active movable ray */}
                      <line x1={ACX} y1={ACY} x2={rx} y2={ry} stroke="#E11D48" strokeWidth={3.5} strokeLinecap="round" />
                      <circle cx={ACX} cy={ACY} r={5} fill="#0F172A" />

                      {/* Draggable ray knob */}
                      {minDeg < maxDeg && (
                        <circle
                          cx={rx}
                          cy={ry}
                          r={11}
                          fill="#E11D48"
                          stroke="#FFFFFF"
                          strokeWidth={2.5}
                          className="cursor-grab active:cursor-grabbing"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            const svg = angSvgRef.current;
                            if (!svg) return;
                            const onMove = (ev: PointerEvent) => {
                              const rect = svg.getBoundingClientRect();
                              const px = ((ev.clientX - rect.left) / rect.width) * 500;
                              const py = ((ev.clientY - rect.top) / rect.height) * 320;
                              let deg = Math.round((-Math.atan2(py - ACY, px - ACX) * 180) / Math.PI);
                              deg = ((deg % 360) + 360) % 360;
                              deg = Math.max(minDeg, Math.min(maxDeg, deg));
                              setAngleDeg(deg);
                            };
                            const onUp = () => {
                              window.removeEventListener('pointermove', onMove);
                              window.removeEventListener('pointerup', onUp);
                              window.removeEventListener('pointercancel', onUp);
                            };
                            window.addEventListener('pointermove', onMove);
                            window.addEventListener('pointerup', onUp);
                            window.addEventListener('pointercancel', onUp);
                          }}
                        />
                      )}

                      <text x={ACX + 76} y={ACY - 22} fill="#0369A1" fontSize="14" fontWeight="900">
                        {hideResult ? '؟' : `${f(angleDeg)}°`}
                      </text>
                      {angleMode === 'complementary' && (
                        <text x={ACX + 18} y={ACY - 78} fill="#047857" fontSize="14" fontWeight="900">
                          {hideResult ? '؟' : `${f(90 - angleDeg)}°`}
                        </text>
                      )}
                      {angleMode === 'supplementary' && (
                        <text x={ACX - 88} y={ACY - 22} fill="#047857" fontSize="14" fontWeight="900">
                          {hideResult ? '؟' : `${f(180 - angleDeg)}°`}
                        </text>
                      )}
                    </g>
                  )}
                </svg>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 text-xs font-bold">
                <div className="space-y-3">
                  <div className="text-sm font-black text-slate-900 dark:text-white">
                    {isAr ? 'التحكم بالزاوية والعلاقة' : 'Angle Control & Relation'}
                  </div>
                  <label className="block space-y-1">
                    <div className="flex justify-between">
                      <span>{isAr ? 'قياس الزاوية:' : 'Angle Measure:'}</span>
                      <span className="font-mono-num text-base font-black text-rose-600 tabular-nums">
                        {hideResult ? '؟' : `${f(angleDeg)}°`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={minDeg}
                      max={maxDeg}
                      disabled={minDeg === maxDeg}
                      value={angleDeg}
                      onChange={(e) => setAngleDeg(Number(e.target.value))}
                      className="w-full accent-rose-600"
                    />
                  </label>
                </div>

                <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 space-y-2">
                  <div className="text-sm font-black text-sky-900 dark:text-sky-200">
                    {isAr ? explainCard.ar : explainCard.en}
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 font-mono-num text-center text-sm font-black text-slate-900 dark:text-white">
                    {hideResult ? '؟' : explainCard.eq}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
