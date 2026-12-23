import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Palette, RotateCcw } from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { usePinTrigger } from './MathLibraryTools';

export type Solid3DKind =
  | 'cube'
  | 'cuboid'
  | 'triangularPrism'
  | 'hexagonalPrism'
  | 'triangularPyramid'
  | 'pyramid'
  | 'cylinder'
  | 'cone'
  | 'sphere'
  | 'hemisphere';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function rotatePointAroundAxis(p: Vec3, origin: Vec3, axis: Vec3, theta: number): Vec3 {
  const len = Math.hypot(axis.x, axis.y, axis.z) || 1;
  const kx = axis.x / len;
  const ky = axis.y / len;
  const kz = axis.z / len;
  const vx = p.x - origin.x;
  const vy = p.y - origin.y;
  const vz = p.z - origin.z;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const dot = kx * vx + ky * vy + kz * vz;
  const cx = ky * vz - kz * vy;
  const cy = kz * vx - kx * vz;
  const cz = kx * vy - ky * vx;
  return {
    x: origin.x + vx * cos + cx * sin + kx * dot * (1 - cos),
    y: origin.y + vy * cos + cy * sin + ky * dot * (1 - cos),
    z: origin.z + vz * cos + cz * sin + kz * dot * (1 - cos),
  };
}

function roundTo(v: number, d = 2): number {
  const f = Math.pow(10, d);
  return Math.round(v * f) / f;
}

const SOLID_SWATCHES = ['#0EA5E9', '#0284C7', '#F59E0B', '#FB923C', '#10B981', '#8B5CF6', '#EC4899', '#14B8A6'];

export const Solids3DNetTool: React.FC<{
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  hideResult?: boolean;
  pinVersion?: number;
}> = ({ language, numeralMode, onInsertImage, hideResult = false, pinVersion }) => {
  const isAr = language === 'ar';
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [solid, setSolid] = useState<Solid3DKind>('cube');
  const [foldPct, setFoldPct] = useState(100);
  const [explodePct, setExplodePct] = useState(0);
  const [autoFold, setAutoFold] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [rotY, setRotY] = useState(0.55);
  const [rotX, setRotX] = useState(0.42);
  const [dimA, setDimA] = useState(4); // side / length / radius
  const [dimB, setDimB] = useState(3); // width (cuboid)
  const [dimC, setDimC] = useState(5); // height

  // Distinct color roles: Base color (sky) vs Lateral faces color (warm amber/gold)
  const [baseColor, setBaseColor] = useState('#0EA5E9');
  const [lateralColor, setLateralColor] = useState('#F59E0B');
  const [colorRole, setColorRole] = useState<'base' | 'lateral'>('base');

  const solidTabs: Array<{ id: Solid3DKind; ar: string; en: string }> = [
    { id: 'cube', ar: 'المكعب', en: 'Cube' },
    { id: 'cuboid', ar: 'متوازي المستطيلات', en: 'Cuboid' },
    { id: 'triangularPrism', ar: 'المنشور الثلاثي', en: 'Triangular Prism' },
    { id: 'hexagonalPrism', ar: 'المنشور السداسي', en: 'Hexagonal Prism' },
    { id: 'triangularPyramid', ar: 'الهرم الثلاثي', en: 'Triangular Pyramid' },
    { id: 'pyramid', ar: 'الهرم الرباعي', en: 'Square Pyramid' },
    { id: 'cylinder', ar: 'الأسطوانة', en: 'Cylinder' },
    { id: 'cone', ar: 'المخروط', en: 'Cone' },
    { id: 'sphere', ar: 'الكرة', en: 'Sphere' },
    { id: 'hemisphere', ar: 'نصف الكرة', en: 'Hemisphere' },
  ];

  // Auto-spin 360 degrees
  useEffect(() => {
    if (!autoSpin) return;
    const id = setInterval(() => setRotY((r) => (r + 0.016) % (Math.PI * 2)), 35);
    return () => clearInterval(id);
  }, [autoSpin]);

  // Auto-fold net animation
  const foldDirRef = useRef<1 | -1>(-1);
  useEffect(() => {
    if (!autoFold) return;
    foldDirRef.current = foldPct >= 95 ? -1 : 1;
    const id = setInterval(() => {
      setFoldPct((prev) => {
        const next = prev + foldDirRef.current * 2;
        if (next <= 0) {
          foldDirRef.current = 1;
          return 0;
        }
        if (next >= 100) {
          foldDirRef.current = -1;
          return 100;
        }
        return Math.round(next);
      });
    }, 35);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFold]);

  // Exact topology + formulas + step-by-step substitution
  const info = useMemo(() => {
    const f = (n: number | string) => formatNum(n, numeralMode);
    const u2 = isAr ? 'سم²' : 'cm²';
    const u3 = isAr ? 'سم³' : 'cm³';
    const a = dimA;
    const b = dimB;
    const h = dimC;

    if (solid === 'cube') {
      const lsa = 4 * a * a;
      const tsa = 6 * a * a;
      const vol = a * a * a;
      return {
        faces: 6,
        vertices: 8,
        edges: 12,
        baseAr: 'مربع',
        baseEn: 'Square',
        lsa: roundTo(lsa),
        tsa: roundTo(tsa),
        vol: roundTo(vol),
        lsaLaw: isAr ? '٤ × ل²' : '4a²',
        lsaSub: `4 × ${f(a)}² = ${f(roundTo(lsa))} ${u2}`,
        tsaLaw: isAr ? '٦ × ل²' : '6a²',
        tsaSub: `6 × ${f(a)}² = ${f(roundTo(tsa))} ${u2}`,
        volLaw: isAr ? 'ل³' : 'a³',
        volSub: `${f(a)}³ = ${f(roundTo(vol))} ${u3}`,
      };
    }
    if (solid === 'cuboid') {
      const lsa = 2 * (a + b) * h;
      const tsa = 2 * (a * b + a * h + b * h);
      const vol = a * b * h;
      return {
        faces: 6,
        vertices: 8,
        edges: 12,
        baseAr: 'مستطيل',
        baseEn: 'Rectangle',
        lsa: roundTo(lsa),
        tsa: roundTo(tsa),
        vol: roundTo(vol),
        lsaLaw: isAr ? '٢ × (ط + ع) × ار' : '2(l + w)h',
        lsaSub: `2×(${f(a)}+${f(b)})×${f(h)} = ${f(roundTo(lsa))} ${u2}`,
        tsaLaw: isAr ? '٢(ط×ع + ط×ار + ع×ار)' : '2(lw + lh + wh)',
        tsaSub: `2(${f(a)}×${f(b)}+${f(a)}×${f(h)}+${f(b)}×${f(h)}) = ${f(roundTo(tsa))} ${u2}`,
        volLaw: isAr ? 'ط × ع × ار' : 'l × w × h',
        volSub: `${f(a)} × ${f(b)} × ${f(h)} = ${f(roundTo(vol))} ${u3}`,
      };
    }
    if (solid === 'triangularPrism') {
      const baseArea = (Math.sqrt(3) / 4) * a * a;
      const lsa = 3 * a * h;
      const tsa = lsa + 2 * baseArea;
      const vol = baseArea * h;
      return {
        faces: 5,
        vertices: 6,
        edges: 9,
        baseAr: 'مثلث متساوي الأضلاع',
        baseEn: 'Equilateral Triangle',
        lsa: roundTo(lsa),
        tsa: roundTo(tsa),
        vol: roundTo(vol),
        lsaLaw: isAr ? 'محيط القاعدة (٣ل) × ع' : '3a × h',
        lsaSub: `3 × ${f(a)} × ${f(h)} = ${f(roundTo(lsa))} ${u2}`,
        tsaLaw: isAr ? 'المساحة الجانبية + ٢ × مساحة القاعدة' : 'LSA + 2 × Base Area',
        tsaSub: `${f(roundTo(lsa))} + 2×${f(roundTo(baseArea))} = ${f(roundTo(tsa))} ${u2}`,
        volLaw: isAr ? 'مساحة القاعدة × الارتفاع' : 'Base Area × h',
        volSub: `${f(roundTo(baseArea))} × ${f(h)} = ${f(roundTo(vol))} ${u3}`,
      };
    }
    if (solid === 'hexagonalPrism') {
      const baseArea = ((3 * Math.sqrt(3)) / 2) * a * a;
      const lsa = 6 * a * h;
      const tsa = lsa + 2 * baseArea;
      const vol = baseArea * h;
      return {
        faces: 8,
        vertices: 12,
        edges: 18,
        baseAr: 'سداسي منتظم',
        baseEn: 'Regular Hexagon',
        lsa: roundTo(lsa),
        tsa: roundTo(tsa),
        vol: roundTo(vol),
        lsaLaw: isAr ? 'محيط القاعدة (٦ل) × ع' : '6a × h',
        lsaSub: `6 × ${f(a)} × ${f(h)} = ${f(roundTo(lsa))} ${u2}`,
        tsaLaw: isAr ? 'المساحة الجانبية + ٢ × مساحة السداسي' : 'LSA + 2 × Hex Base',
        tsaSub: `${f(roundTo(lsa))} + 2×${f(roundTo(baseArea))} = ${f(roundTo(tsa))} ${u2}`,
        volLaw: isAr ? 'مساحة السداسي × الارتفاع' : 'Base Area × h',
        volSub: `${f(roundTo(baseArea))} × ${f(h)} = ${f(roundTo(vol))} ${u3}`,
      };
    }
    if (solid === 'triangularPyramid') {
      const baseArea = (Math.sqrt(3) / 4) * a * a;
      const rIn = a / (2 * Math.sqrt(3));
      const slant = Math.hypot(h, rIn);
      const lsa = 1.5 * a * slant;
      const tsa = lsa + baseArea;
      const vol = (baseArea * h) / 3;
      return {
        faces: 4,
        vertices: 4,
        edges: 6,
        baseAr: 'مثلث',
        baseEn: 'Triangle',
        lsa: roundTo(lsa),
        tsa: roundTo(tsa),
        vol: roundTo(vol),
        lsaLaw: isAr ? '½ × محيط القاعدة × الارتفاع المائل' : '½ × P × slant',
        lsaSub: `0.5 × ${f(3 * a)} × ${f(roundTo(slant))} = ${f(roundTo(lsa))} ${u2}`,
        tsaLaw: isAr ? 'المساحة الجانبية + مساحة القاعدة' : 'LSA + Base Area',
        tsaSub: `${f(roundTo(lsa))} + ${f(roundTo(baseArea))} = ${f(roundTo(tsa))} ${u2}`,
        volLaw: isAr ? '⅓ × مساحة القاعدة × ع' : '⅓ × Base × h',
        volSub: `⅓ × ${f(roundTo(baseArea))} × ${f(h)} = ${f(roundTo(vol))} ${u3}`,
      };
    }
    if (solid === 'pyramid') {
      const slant = Math.hypot(h, a / 2);
      const lsa = 2 * a * slant;
      const tsa = a * a + lsa;
      const vol = (a * a * h) / 3;
      return {
        faces: 5,
        vertices: 5,
        edges: 8,
        baseAr: 'مربع',
        baseEn: 'Square',
        lsa: roundTo(lsa),
        tsa: roundTo(tsa),
        vol: roundTo(vol),
        lsaLaw: isAr ? '٢ × طول القاعدة × الارتفاع المائل' : '2 × a × slant',
        lsaSub: `2 × ${f(a)} × ${f(roundTo(slant))} = ${f(roundTo(lsa))} ${u2}`,
        tsaLaw: isAr ? 'ل² + المساحة الجانبية' : 'a² + LSA',
        tsaSub: `${f(a * a)} + ${f(roundTo(lsa))} = ${f(roundTo(tsa))} ${u2}`,
        volLaw: isAr ? '⅓ × ل² × ع' : '⅓ × a² × h',
        volSub: `⅓ × ${f(a * a)} × ${f(h)} = ${f(roundTo(vol))} ${u3}`,
      };
    }
    if (solid === 'cylinder') {
      const lsa = 2 * Math.PI * a * h;
      const tsa = lsa + 2 * Math.PI * a * a;
      const vol = Math.PI * a * a * h;
      return {
        faces: 3,
        vertices: 0,
        edges: 2,
        baseAr: 'دائرتان متطابقتان',
        baseEn: 'Two Circles',
        lsa: roundTo(lsa),
        tsa: roundTo(tsa),
        vol: roundTo(vol),
        lsaLaw: isAr ? '٢π × نق × ع' : '2πrh',
        lsaSub: `2π × ${f(a)} × ${f(h)} = ${f(roundTo(lsa))} ${u2}`,
        tsaLaw: isAr ? '٢πنق×ع + ٢πنق²' : '2πrh + 2πr²',
        tsaSub: `${f(roundTo(lsa))} + ${f(roundTo(2 * Math.PI * a * a))} = ${f(roundTo(tsa))} ${u2}`,
        volLaw: isAr ? 'π × نق² × ع' : 'πr²h',
        volSub: `π × ${f(a)}² × ${f(h)} = ${f(roundTo(vol))} ${u3}`,
      };
    }
    if (solid === 'cone') {
      const slant = Math.hypot(a, h);
      const lsa = Math.PI * a * slant;
      const tsa = lsa + Math.PI * a * a;
      const vol = (Math.PI * a * a * h) / 3;
      return {
        faces: 2,
        vertices: 1,
        edges: 1,
        baseAr: 'دائرة',
        baseEn: 'Circle',
        lsa: roundTo(lsa),
        tsa: roundTo(tsa),
        vol: roundTo(vol),
        lsaLaw: isAr ? 'π × نق × الراسم' : 'πrl',
        lsaSub: `π × ${f(a)} × ${f(roundTo(slant))} = ${f(roundTo(lsa))} ${u2}`,
        tsaLaw: isAr ? 'πنق×راسم + πنق²' : 'πrl + πr²',
        tsaSub: `${f(roundTo(lsa))} + ${f(roundTo(Math.PI * a * a))} = ${f(roundTo(tsa))} ${u2}`,
        volLaw: isAr ? '⅓ × π × نق² × ع' : '⅓ πr²h',
        volSub: `⅓ π × ${f(a)}² × ${f(h)} = ${f(roundTo(vol))} ${u3}`,
      };
    }
    if (solid === 'sphere') {
      const sa = 4 * Math.PI * a * a;
      const vol = (4 / 3) * Math.PI * a * a * a;
      return {
        faces: 1,
        vertices: 0,
        edges: 0,
        baseAr: 'بدون قاعدة (سطح كروي)',
        baseEn: 'Curved Surface (None)',
        lsa: roundTo(sa),
        tsa: roundTo(sa),
        vol: roundTo(vol),
        lsaLaw: isAr ? '٤ × π × نق²' : '4πr²',
        lsaSub: `4π × ${f(a)}² = ${f(roundTo(sa))} ${u2}`,
        tsaLaw: isAr ? '٤ × π × نق²' : '4πr²',
        tsaSub: `4π × ${f(a)}² = ${f(roundTo(sa))} ${u2}`,
        volLaw: isAr ? '⁴⁄₃ × π × نق³' : '⁴⁄₃ πr³',
        volSub: `⁴⁄₃ π × ${f(a)}³ = ${f(roundTo(vol))} ${u3}`,
      };
    }
    // Hemisphere
    const lsa = 2 * Math.PI * a * a;
    const tsa = 3 * Math.PI * a * a;
    const vol = (2 / 3) * Math.PI * a * a * a;
    return {
      faces: 2,
      vertices: 0,
      edges: 1,
      baseAr: 'دائرة كبرى',
      baseEn: 'Great Circle',
      lsa: roundTo(lsa),
      tsa: roundTo(tsa),
      vol: roundTo(vol),
      lsaLaw: isAr ? '٢ × π × نق² (القبة)' : '2πr² (Dome)',
      lsaSub: `2π × ${f(a)}² = ${f(roundTo(lsa))} ${u2}`,
      tsaLaw: isAr ? '٣ × π × نق² (القبة + القاعدة)' : '3πr² (Dome + Base)',
      tsaSub: `3π × ${f(a)}² = ${f(roundTo(tsa))} ${u2}`,
      volLaw: isAr ? '⅔ × π × نق³' : '⅔ πr³',
      volSub: `⅔ π × ${f(a)}³ = ${f(roundTo(vol))} ${u3}`,
    };
  }, [solid, dimA, dimB, dimC, numeralMode, isAr]);

  const stampSolid = () => {
    const c = canvasRef.current;
    if (!c) return;
    const tab = solidTabs.find((t) => t.id === solid);
    onInsertImage(c.toDataURL('image/png'), 480, 275, isAr ? tab?.ar || solid : tab?.en || solid);
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampSolid);

  // Real 3D Hinged Net & Solid Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const bg = ctx.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H / 2, W * 0.72);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const t = foldPct / 100;
    const exp = (explodePct / 100) * 32;
    const cx = W / 2;
    const cy = H / 2 + 10;

    // When mostly unfolded (t < 0.5), gently tilt view toward top-down so the net is super legible
    const effRotX = rotX * (0.35 + 0.65 * t) + (1 - t) * 0.75;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(effRotX);
    const sinX = Math.sin(effRotX);

    const project = (p: Vec3) => {
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;
      const sc = 430 / (430 + z2);
      return { x: cx + x1 * sc, y: cy + y2 * sc, z: z2 };
    };

    interface FacePoly {
      pts: Vec3[];
      color: string;
      role: 'base' | 'lateral';
    }

    const faces: FacePoly[] = [];
    // Visual scaling factors proportional to user dimensions
    const scalePx = 11.5;
    const sA = Math.max(24, Math.min(72, dimA * scalePx));
    const sB = Math.max(22, Math.min(68, dimB * scalePx));
    const sH = Math.max(24, Math.min(82, dimC * scalePx));

    if (solid === 'cube' || solid === 'cuboid') {
      const lx = solid === 'cube' ? sA : sA * 1.1;
      const lz = solid === 'cube' ? sA : sB * 1.1;
      const ly = solid === 'cube' ? sA : sH;
      const hx = lx / 2;
      const hz = lz / 2;
      const foldAng = t * (Math.PI / 2);
      const yBase = (ly / 2) * t;

      // Bottom base stays flat in XZ at y = yBase
      const b0 = { x: -hx, y: yBase, z: -hz };
      const b1 = { x: hx, y: yBase, z: -hz };
      const b2 = { x: hx, y: yBase, z: hz };
      const b3 = { x: -hx, y: yBase, z: hz };
      faces.push({ pts: [b0, b1, b2, b3], color: baseColor, role: 'base' });

      // Front (+z) hinges up around b3->b2
      const fPts = [
        { x: -hx, y: yBase, z: hz },
        { x: hx, y: yBase, z: hz },
        { x: hx, y: yBase, z: hz + ly },
        { x: -hx, y: yBase, z: hz + ly },
      ].map((p) => rotatePointAroundAxis(p, b3, { x: -1, y: 0, z: 0 }, foldAng));
      faces.push({ pts: fPts, color: lateralColor, role: 'lateral' });

      // Right (+x) hinges up around b1->b2
      const rPts = [
        { x: hx, y: yBase, z: -hz },
        { x: hx + ly, y: yBase, z: -hz },
        { x: hx + ly, y: yBase, z: hz },
        { x: hx, y: yBase, z: hz },
      ].map((p) => rotatePointAroundAxis(p, b1, { x: 0, y: 0, z: 1 }, foldAng));
      faces.push({ pts: rPts, color: lateralColor, role: 'lateral' });

      // Left (-x) hinges up around b0->b3
      const lPts = [
        { x: -hx - ly, y: yBase, z: -hz },
        { x: -hx, y: yBase, z: -hz },
        { x: -hx, y: yBase, z: hz },
        { x: -hx - ly, y: yBase, z: hz },
      ].map((p) => rotatePointAroundAxis(p, b0, { x: 0, y: 0, z: -1 }, foldAng));
      faces.push({ pts: lPts, color: lateralColor, role: 'lateral' });

      // Back (-z) hinges up around b0->b1, AND carries Top base hinged at its far edge!
      const backFlat = [
        { x: -hx, y: yBase, z: -hz },
        { x: hx, y: yBase, z: -hz },
        { x: hx, y: yBase, z: -hz - ly },
        { x: -hx, y: yBase, z: -hz - ly },
      ];
      const topOnBackFlat = [
        { x: -hx, y: yBase, z: -hz - ly },
        { x: hx, y: yBase, z: -hz - ly },
        { x: hx, y: yBase, z: -hz - ly - lz },
        { x: -hx, y: yBase, z: -hz - ly - lz },
      ];
      const topHingeOrig = { x: -hx, y: yBase, z: -hz - ly };
      const topRotatedLocal = topOnBackFlat.map((p) =>
        rotatePointAroundAxis(p, topHingeOrig, { x: 1, y: 0, z: 0 }, foldAng)
      );
      const backRotated = backFlat.map((p) =>
        rotatePointAroundAxis(p, b0, { x: 1, y: 0, z: 0 }, foldAng)
      );
      const topRotated = topRotatedLocal.map((p) =>
        rotatePointAroundAxis(p, b0, { x: 1, y: 0, z: 0 }, foldAng)
      );
      faces.push({ pts: backRotated, color: lateralColor, role: 'lateral' });
      faces.push({ pts: topRotated, color: baseColor, role: 'base' });
    } else if (solid === 'triangularPrism' || solid === 'hexagonalPrism') {
      const n = solid === 'triangularPrism' ? 3 : 6;
      const rPoly = solid === 'triangularPrism' ? sA * 0.72 : sA * 0.85;
      const sideH = sH * 0.9;
      const foldAng = t * (Math.PI / 2);
      const yBase = (sideH / 2) * t;
      const basePts: Vec3[] = [];
      for (let i = 0; i < n; i++) {
        const ang = (i * 2 * Math.PI) / n - Math.PI / 2;
        basePts.push({ x: Math.cos(ang) * rPoly, y: yBase, z: Math.sin(ang) * rPoly });
      }
      faces.push({ pts: basePts, color: baseColor, role: 'base' });

      for (let i = 0; i < n; i++) {
        const p1 = basePts[i];
        const p2 = basePts[(i + 1) % n];
        const ex = p2.x - p1.x;
        const ez = p2.z - p1.z;
        const eLen = Math.hypot(ex, ez) || 1;
        // Outward normal in XZ plane (since vertices ordered CW/CCW around origin)
        const mx = (p1.x + p2.x) / 2;
        const mz = (p1.z + p2.z) / 2;
        let nx = ez / eLen;
        let nz = -ex / eLen;
        if (nx * mx + nz * mz < 0) {
          nx = -nx;
          nz = -nz;
        }
        const rectFlat: Vec3[] = [
          p1,
          p2,
          { x: p2.x + nx * sideH, y: yBase, z: p2.z + nz * sideH },
          { x: p1.x + nx * sideH, y: yBase, z: p1.z + nz * sideH },
        ];
        // Cross product check for rotation direction to fold UP (-y)
        // Tangent from p1->p2 is (ex, 0, ez); outward is (nx, 0, nz).
        // Rotating outward vector around axis (p1->p2) or (p2->p1) to go toward -y:
        const axis = { x: ex, y: 0, z: ez };
        const testPt = rotatePointAroundAxis(rectFlat[2], p1, axis, foldAng);
        const sign = testPt.y <= yBase ? 1 : -1;
        const foldedRect = rectFlat.map((pt) => rotatePointAroundAxis(pt, p1, axis, foldAng * sign));
        faces.push({ pts: foldedRect, color: lateralColor, role: 'lateral' });

        // Attach top cap onto side #0
        if (i === 0) {
          const hEdgeA = rectFlat[3];
          const hEdgeB = rectFlat[2];
          // Mirror base across edge (hEdgeA, hEdgeB) along outward normal
          const topFlat = basePts.map((bp) => {
            const relX = bp.x - p1.x;
            const relZ = bp.z - p1.z;
            const projOut = relX * nx + relZ * nz;
            return {
              x: bp.x + nx * (sideH - 2 * projOut),
              y: yBase,
              z: bp.z + nz * (sideH - 2 * projOut),
            };
          });
          const topAxis = { x: hEdgeB.x - hEdgeA.x, y: 0, z: hEdgeB.z - hEdgeA.z };
          const topFoldedLocal = topFlat.map((pt) =>
            rotatePointAroundAxis(pt, hEdgeA, topAxis, foldAng * sign)
          );
          const topFinal = topFoldedLocal.map((pt) =>
            rotatePointAroundAxis(pt, p1, axis, foldAng * sign)
          );
          faces.push({ pts: topFinal, color: baseColor, role: 'base' });
        }
      }
    } else if (solid === 'triangularPyramid' || solid === 'pyramid') {
      const n = solid === 'triangularPyramid' ? 3 : 4;
      const rPoly = solid === 'triangularPyramid' ? sA * 0.85 : sA * 0.9;
      const pyrH = sH * 1.1;
      const yBase = pyrH * 0.36 * t;
      const basePts: Vec3[] = [];
      for (let i = 0; i < n; i++) {
        const ang = (i * 2 * Math.PI) / n - Math.PI / n;
        basePts.push({ x: Math.cos(ang) * rPoly, y: yBase, z: Math.sin(ang) * rPoly });
      }
      faces.push({ pts: basePts, color: baseColor, role: 'base' });

      const apothem = rPoly * Math.cos(Math.PI / n);
      const slantLen = Math.hypot(pyrH, apothem);
      // Fold angle from flat outward (0) up to apex: flat angle is 0, folded angle is pi - atan2(pyrH, apothem)
      const targetFold = Math.PI - Math.atan2(pyrH, apothem);
      const foldAng = t * targetFold;

      for (let i = 0; i < n; i++) {
        const p1 = basePts[i];
        const p2 = basePts[(i + 1) % n];
        const mx = (p1.x + p2.x) / 2;
        const mz = (p1.z + p2.z) / 2;
        const mLen = Math.hypot(mx, mz) || 1;
        const nx = mx / mLen;
        const nz = mz / mLen;
        const flatApex: Vec3 = { x: mx + nx * slantLen, y: yBase, z: mz + nz * slantLen };
        const axis = { x: p2.x - p1.x, y: 0, z: p2.z - p1.z };
        const testUp = rotatePointAroundAxis(flatApex, p1, axis, 0.2);
        const sign = testUp.y <= yBase ? 1 : -1;
        const apexFolded = rotatePointAroundAxis(flatApex, p1, axis, foldAng * sign);
        faces.push({ pts: [p1, p2, apexFolded], color: lateralColor, role: 'lateral' });
      }
    } else if (solid === 'cylinder') {
      const r = sA * 0.72;
      const h = sH * 1.1;
      const segs = 24;
      const yBot = (h / 2) * t;
      const yTop = -(h / 2) * t;
      // Lateral cylinder smoothly unrolling from rectangle (t=0) to cylinder (t=1)
      const circ = 2 * Math.PI * r;
      const maxArc = Math.max(0.02, t * 2 * Math.PI);
      const rCurve = circ / maxArc;
      for (let i = 0; i < segs; i++) {
        const u0 = (i / segs - 0.5) * maxArc;
        const u1 = ((i + 1) / segs - 0.5) * maxArc;
        const p0x = Math.sin(u0) * rCurve;
        const p0z = (Math.cos(u0) - 1) * rCurve + r * t;
        const p1x = Math.sin(u1) * rCurve;
        const p1z = (Math.cos(u1) - 1) * rCurve + r * t;
        faces.push({
          pts: [
            { x: p0x, y: yTop - (1 - t) * (h / 2), z: p0z },
            { x: p1x, y: yTop - (1 - t) * (h / 2), z: p1z },
            { x: p1x, y: yBot + (1 - t) * (h / 2), z: p1z },
            { x: p0x, y: yBot + (1 - t) * (h / 2), z: p0z },
          ],
          color: lateralColor,
          role: 'lateral',
        });
      }
      // Top & Bottom circular bases hinge from net top/bottom into XZ plane
      const makeDisk = (isTop: boolean) => {
        const capPts: Vec3[] = [];
        const yOff = isTop ? -h / 2 : h / 2;
        const hinge = { x: 0, y: yOff, z: 0 };
        const angle = (1 - t) * (Math.PI / 2) * (isTop ? -1 : 1);
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const raw = { x: Math.cos(a) * r, y: yOff, z: Math.sin(a) * r };
          const shifted = {
            x: raw.x,
            y: raw.y + (1 - t) * (isTop ? -r : r),
            z: raw.z,
          };
          capPts.push(rotatePointAroundAxis(shifted, hinge, { x: 1, y: 0, z: 0 }, angle));
        }
        faces.push({ pts: capPts, color: baseColor, role: 'base' });
      };
      makeDisk(true);
      makeDisk(false);
    } else if (solid === 'cone') {
      const r = sA * 0.78;
      const h = sH * 1.15;
      const segs = 24;
      const yBase = (h * 0.4) * t;
      const apexY = yBase - h * t - (1 - t) * Math.hypot(r, h);
      const maxArc = Math.max(0.4, (0.35 + 0.65 * t) * Math.PI * 2);
      const rEff = (r * Math.PI * 2) / maxArc;
      const apex = { x: 0, y: apexY, z: 0 };
      const basePts: Vec3[] = [];
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs - 0.5) * maxArc;
        const a1 = ((i + 1) / segs - 0.5) * maxArc;
        const p0 = { x: Math.sin(a0) * rEff, y: yBase, z: Math.cos(a0) * rEff - rEff * (1 - t) * 0.5 };
        const p1 = { x: Math.sin(a1) * rEff, y: yBase, z: Math.cos(a1) * rEff - rEff * (1 - t) * 0.5 };
        faces.push({ pts: [p0, p1, apex], color: lateralColor, role: 'lateral' });
      }
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        basePts.push({
          x: Math.cos(a) * r,
          y: yBase + (1 - t) * (r + 16),
          z: Math.sin(a) * r,
        });
      }
      faces.push({ pts: basePts, color: baseColor, role: 'base' });
    } else {
      // Sphere & Hemisphere: 3D shaded latitude-longitude patches + gore unfold at t -> 0
      const r = sA * 1.05;
      const stacks = 10;
      const slices = 16;
      const maxPhi = solid === 'hemisphere' ? Math.PI / 2 : Math.PI;
      const unfoldSpread = (1 - t) * 1.15;

      for (let i = 0; i < stacks; i++) {
        const phi0 = (i / stacks) * maxPhi - (solid === 'sphere' ? Math.PI / 2 : Math.PI / 2);
        const phi1 = ((i + 1) / stacks) * maxPhi - (solid === 'sphere' ? Math.PI / 2 : Math.PI / 2);
        for (let j = 0; j < slices; j++) {
          const th0 = (j / slices) * Math.PI * 2;
          const th1 = ((j + 1) / slices) * Math.PI * 2;
          const goreShift = (1 - t) * Math.sin(th0) * 12;
          const pt = (phi: number, th: number): Vec3 => {
            const x = Math.cos(phi) * Math.cos(th) * r * (1 + unfoldSpread * 0.15);
            const y = Math.sin(phi) * r + (solid === 'hemisphere' ? r * 0.3 : 0);
            const z = Math.cos(phi) * Math.sin(th) * r + goreShift;
            return { x, y, z };
          };
          faces.push({
            pts: [pt(phi0, th0), pt(phi0, th1), pt(phi1, th1), pt(phi1, th0)],
            color: lateralColor,
            role: 'lateral',
          });
        }
      }
      if (solid === 'hemisphere') {
        const disk: Vec3[] = [];
        const yFlat = r * 0.3 + (1 - t) * 28;
        for (let j = 0; j < slices; j++) {
          const th = (j / slices) * Math.PI * 2;
          disk.push({ x: Math.cos(th) * r, y: yFlat, z: Math.sin(th) * r });
        }
        faces.push({ pts: disk, color: baseColor, role: 'base' });
      }
    }

    // Apply optional explode offset along face centroid normal + painter's depth sort
    const projected = faces
      .map((f) => {
        const cent = f.pts.reduce(
          (acc, p) => ({ x: acc.x + p.x / f.pts.length, y: acc.y + p.y / f.pts.length, z: acc.z + p.z / f.pts.length }),
          { x: 0, y: 0, z: 0 }
        );
        const cLen = Math.hypot(cent.x, cent.y, cent.z) || 1;
        const ex = (cent.x / cLen) * exp;
        const ey = (cent.y / cLen) * exp;
        const ez = (cent.z / cLen) * exp;
        const verts = f.pts.map((p) => project({ x: p.x + ex, y: p.y + ey, z: p.z + ez }));
        const avgZ = verts.reduce((s, p) => s + p.z, 0) / verts.length;
        return { ...f, verts, avgZ };
      })
      .sort((a, b) => b.avgZ - a.avgZ);

    // Shadow ellipse under solid
    ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
    ctx.beginPath();
    ctx.ellipse(W / 2, H - 22, 105, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    projected.forEach((f) => {
      if (f.verts.length < 3) return;
      ctx.beginPath();
      f.verts.forEach((v, idx) => (idx === 0 ? ctx.moveTo(v.x, v.y) : ctx.lineTo(v.x, v.y)));
      ctx.closePath();
      ctx.globalAlpha = exp > 4 ? 0.8 : 0.9;
      ctx.fillStyle = f.color;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = solid === 'sphere' || solid === 'hemisphere' ? 'rgba(15,23,42,0.35)' : '#0F172A';
      ctx.lineWidth = solid === 'sphere' || solid === 'hemisphere' ? 1 : 1.75;
      ctx.stroke();
    });
  }, [solid, foldPct, explodePct, rotX, rotY, dimA, dimB, dimC, baseColor, lateralColor]);

  const f = (n: number | string) => formatNum(n, numeralMode);

  return (
    <div className="space-y-4">
      {/* 10 Solids Selector */}
      <div className="flex flex-wrap items-center gap-1.5">
        {solidTabs.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSolid(s.id);
            }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border whitespace-nowrap transition-colors ${
              solid === s.id
                ? 'bg-indigo-600 text-white border-indigo-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
            }`}
          >
            {isAr ? s.ar : s.en}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Interactive 3D Viewport (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-3">
          <canvas
            ref={canvasRef}
            width={560}
            height={310}
            onPointerMove={(e) => {
              if (e.buttons === 1) {
                setRotY((r) => r + e.movementX * 0.016);
                setRotX((r) => Math.max(-1.45, Math.min(1.45, r + e.movementY * 0.016)));
              }
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing touch-none"
          />

          {/* Base vs Lateral Face Color Controls */}
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <div className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-indigo-600" />
              <button
                type="button"
                onClick={() => setColorRole('base')}
                className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${
                  colorRole === 'base' ? 'bg-white dark:bg-slate-900 border-sky-500 text-sky-700 dark:text-sky-300' : 'border-transparent'
                }`}
              >
                <span className="w-3 h-3 rounded-full border border-slate-400" style={{ backgroundColor: baseColor }} />
                <span>{isAr ? 'القاعدتين' : 'Bases'}</span>
              </button>
              <button
                type="button"
                onClick={() => setColorRole('lateral')}
                className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${
                  colorRole === 'lateral' ? 'bg-white dark:bg-slate-900 border-amber-500 text-amber-700 dark:text-amber-300' : 'border-transparent'
                }`}
              >
                <span className="w-3 h-3 rounded-full border border-slate-400" style={{ backgroundColor: lateralColor }} />
                <span>{isAr ? 'الأوجه الجانبية' : 'Lateral Faces'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {SOLID_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (colorRole === 'base') setBaseColor(hex);
                    else setLateralColor(hex);
                  }}
                  className="w-5 h-5 rounded-full border-2 border-white dark:border-slate-700 hover:scale-110 transition-transform"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          {/* Fold Net, Explode & Rotation Controls */}
          <div className="space-y-2 text-xs font-bold px-1">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 flex-1 min-w-[200px]">
                <span className="whitespace-nowrap">{isAr ? 'طي وفرد الشبكة (2D ↔ 3D):' : 'Fold Net (2D ↔ 3D):'}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={foldPct}
                  onChange={(e) => {
                    setAutoFold(false);
                    setFoldPct(Number(e.target.value));
                  }}
                  className="flex-1 accent-indigo-600"
                />
                <span className="font-mono-num tabular-nums">{f(foldPct)}%</span>
              </label>

              <label className="flex items-center gap-2 flex-1 min-w-[160px]">
                <span className="whitespace-nowrap">{isAr ? 'تفكيك:' : 'Explode:'}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={explodePct}
                  onChange={(e) => setExplodePct(Number(e.target.value))}
                  className="flex-1 accent-sky-600"
                />
                <span className="font-mono-num tabular-nums">{f(explodePct)}%</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoSpin((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl border font-extrabold ${
                    autoSpin ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {autoSpin ? (isAr ? '⏸ إيقاف الدوران' : '⏸ Pause 360°') : (isAr ? '🔄 دوران ٣٦٠°' : '🔄 360° Spin')}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoFold((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl border font-extrabold ${
                    autoFold ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {autoFold ? (isAr ? '⏸ إيقاف الطي' : '⏸ Stop Fold') : (isAr ? '🎬 طي وفرد تلقائي' : '🎬 Auto Fold')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRotY(0.55);
                    setRotX(0.42);
                  }}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  title={isAr ? 'إعادة الزاوية' : 'Reset View'}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={stampSolid}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold flex items-center gap-1 whitespace-nowrap"
              >
                <CornerDownLeft className="w-3.5 h-3.5" />
                <span>{isAr ? 'تثبيت على السبورة' : 'Stamp Solid'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Properties & Calculation Card (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 text-xs font-bold">
          {/* Topology & Base Shape */}
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
                <div className="text-[10px] text-slate-500">{isAr ? 'الأوجه' : 'Faces'}</div>
                <div className="text-lg font-black font-mono-num text-sky-700 dark:text-sky-300 tabular-nums">{f(info.faces)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                <div className="text-[10px] text-slate-500">{isAr ? 'الرؤوس' : 'Vertices'}</div>
                <div className="text-lg font-black font-mono-num text-emerald-700 dark:text-emerald-300 tabular-nums">{f(info.vertices)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <div className="text-[10px] text-slate-500">{isAr ? 'الأحرف' : 'Edges'}</div>
                <div className="text-lg font-black font-mono-num text-amber-700 dark:text-amber-300 tabular-nums">{f(info.edges)}</div>
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span className="text-slate-500">{isAr ? 'شكل القاعدة:' : 'Base Shape:'}</span>
              <span className="font-black text-slate-900 dark:text-white">{isAr ? info.baseAr : info.baseEn}</span>
            </div>
          </div>

          {/* Dimension Sliders + Direct Inputs */}
          <div className="space-y-2">
            <label className="block space-y-1">
              <div className="flex justify-between items-center">
                <span>
                  {solid === 'cylinder' || solid === 'cone' || solid === 'sphere' || solid === 'hemisphere'
                    ? isAr ? 'نصف القطر (نق):' : 'Radius (r):'
                    : isAr ? 'الطول / ضلع القاعدة:' : 'Length / Base Side:'}
                </span>
                <span className="font-mono-num">{f(dimA)} {isAr ? 'سم' : 'cm'}</span>
              </div>
              <input type="range" min={1} max={10} step={0.5} value={dimA} onChange={(e) => setDimA(Number(e.target.value))} className="w-full accent-indigo-600" />
            </label>

            {solid === 'cuboid' && (
              <label className="block space-y-1">
                <div className="flex justify-between items-center">
                  <span>{isAr ? 'العرض:' : 'Width (w):'}</span>
                  <span className="font-mono-num">{f(dimB)} {isAr ? 'سم' : 'cm'}</span>
                </div>
                <input type="range" min={1} max={10} step={0.5} value={dimB} onChange={(e) => setDimB(Number(e.target.value))} className="w-full accent-indigo-600" />
              </label>
            )}

            {solid !== 'cube' && solid !== 'sphere' && solid !== 'hemisphere' && (
              <label className="block space-y-1">
                <div className="flex justify-between items-center">
                  <span>{isAr ? 'الارتفاع (ع):' : 'Height (h):'}</span>
                  <span className="font-mono-num">{f(dimC)} {isAr ? 'سم' : 'cm'}</span>
                </div>
                <input type="range" min={1} max={12} step={0.5} value={dimC} onChange={(e) => setDimC(Number(e.target.value))} className="w-full accent-indigo-600" />
              </label>
            )}
          </div>

          {/* Formulas & Steps Card (Lateral Area, Total Area, Volume) */}
          <div className="space-y-2">
            <div className="p-2.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-1">
              <div className="flex justify-between">
                <span className="text-amber-900 dark:text-amber-300 font-black">{isAr ? 'المساحة الجانبية' : 'Lateral Area'}</span>
                <span className="font-mono-num font-black tabular-nums">{hideResult ? '؟' : `${f(info.lsa)} ${isAr ? 'سم²' : 'cm²'}`}</span>
              </div>
              {!hideResult && (
                <div className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
                  {info.lsaLaw} → {info.lsaSub}
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-xl bg-sky-50/90 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 space-y-1">
              <div className="flex justify-between">
                <span className="text-sky-900 dark:text-sky-300 font-black">{isAr ? 'المساحة الكلية' : 'Total Surface Area'}</span>
                <span className="font-mono-num font-black tabular-nums">{hideResult ? '؟' : `${f(info.tsa)} ${isAr ? 'سم²' : 'cm²'}`}</span>
              </div>
              {!hideResult && (
                <div className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
                  {info.tsaLaw} → {info.tsaSub}
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <div className="flex justify-between">
                <span className="text-emerald-900 dark:text-emerald-300 font-black">{isAr ? 'الحجم (V)' : 'Volume (V)'}</span>
                <span className="font-mono-num font-black tabular-nums">{hideResult ? '؟' : `${f(info.vol)} ${isAr ? 'سم³' : 'cm³'}`}</span>
              </div>
              {!hideResult && (
                <div className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
                  {info.volLaw} → {info.volSub}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
