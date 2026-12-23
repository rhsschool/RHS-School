import React, { useEffect, useRef, useState } from 'react';
import { Volume2, CheckCircle2 } from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { LabConfig } from '../../data/curriculumTypes';
import { primarySFX } from './soundFX';

interface PrepLabProps {
  config: LabConfig;
  language: Language;
  numeralMode: NumeralMode;
  resetSignal: number;
}

const toSvgX = (x: number, halfW = 140, step = 20) => halfW + x * step;
const toSvgY = (y: number, halfH = 140, step = 20) => halfH - y * step;

/* =====================================================================
 * 1. COORDINATE GEOMETRY & STRAIGHT LINE LAB (cartesian_p1, slope_rel, line_eq)
 * ===================================================================== */
export const PrepCoordLineLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant =
    config.variant === 'slope_rel'
      ? 'slope_rel'
      : config.variant === 'line_eq'
      ? 'line_eq'
      : 'cartesian_p1';

  // Cartesian 4-quadrants P1 state (Point A & Point B)
  const [ptA, setPtA] = useState({ x: 3, y: 4 });
  const [ptB, setPtB] = useState({ x: -3, y: -4 });
  const [activePt, setActivePt] = useState<'A' | 'B'>('A');
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Slope relation state (m1 & m2)
  const [m1Num, setM1Num] = useState(2);
  const [m1Den, setM1Den] = useState(1);
  const [m2Num, setM2Num] = useState(-1);
  const [m2Den, setM2Den] = useState(2);

  // Straight line y = mx + c
  const [slopeM, setSlopeM] = useState(2);
  const [interceptC, setInterceptC] = useState(-1);

  useEffect(() => {
    setPtA({ x: 3, y: 4 });
    setPtB({ x: -3, y: -4 });
    setActivePt('A');
    setM1Num(2);
    setM1Den(1);
    setM2Num(-1);
    setM2Den(2);
    setSlopeM(2);
    setInterceptC(-1);
  }, [resetSignal, variant]);

  const renderGrid = (maxUnit = 6, size = 280, step = 20) => {
    const half = size / 2;
    return (
      <>
        {Array.from({ length: maxUnit * 2 + 1 }).map((_, idx) => {
          const u = idx - maxUnit;
          const pos = half + u * step;
          return (
            <g key={u}>
              <line x1={pos} y1={10} x2={pos} y2={size - 10} stroke={u === 0 ? '#0F172A' : '#E2E8F0'} strokeWidth={u === 0 ? 2 : 1} />
              <line x1={10} y1={pos} x2={size - 10} y2={pos} stroke={u === 0 ? '#0F172A' : '#E2E8F0'} strokeWidth={u === 0 ? 2 : 1} />
              {u !== 0 && u % 2 === 0 && (
                <>
                  <text x={pos} y={half + 12} textAnchor="middle" fontSize="9" fill="#64748B">
                    {formatNum(u, numeralMode)}
                  </text>
                  <text x={half - 9} y={pos + 3} textAnchor="end" fontSize="9" fill="#64748B">
                    {formatNum(-u, numeralMode)}
                  </text>
                </>
              )}
            </g>
          );
        })}
        <text x={size - 14} y={half - 6} fontSize="10" fontWeight="bold" fill="#0F172A">
          {isAr ? 'س' : 'x'}
        </text>
        <text x={half + 6} y={18} fontSize="10" fontWeight="bold" fill="#0F172A">
          {isAr ? 'ص' : 'y'}
        </text>
      </>
    );
  };

  if (variant === 'slope_rel') {
    const m1 = m1Num / m1Den;
    const m2 = m2Num / m2Den;
    const isParallel = Math.abs(m1 - m2) < 0.001;
    const isPerp = Math.abs(m1 * m2 + 1) < 0.001;

    const lineCoords = (m: number, yOffset: number) => {
      const x1 = -6;
      const y1 = m * x1 + yOffset;
      const x2 = 6;
      const y2 = m * x2 + yOffset;
      return { x1: toSvgX(x1), y1: toSvgY(y1), x2: toSvgX(x2), y2: toSvgY(y2) };
    };

    const l1 = lineCoords(m1, 1);
    const l2 = lineCoords(m2, -1);

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'العلاقة بين ميلي المستقيمين المتوازيين والمتعامدين' : 'Parallel & Perpendicular Line Slopes'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'متوازيان ⇔ م₁ = م₂ | متعامدان ⇔ م₁ × م₂ = -١' : 'Parallel ⟺ m₁ = m₂ | Perpendicular ⟺ m₁ × m₂ = -1'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setM2Num(m1Num);
                  setM2Den(m1Den);
                  primarySFX.playAlgebraLock();
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold whitespace-nowrap"
              >
                {isAr ? 'اجعلهما متوازيين' : 'Make Parallel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (m1Num === 0) return;
                  setM2Num(-m1Den);
                  setM2Den(m1Num);
                  primarySFX.playAlgebraLock();
                }}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold whitespace-nowrap"
              >
                {isAr ? 'اجعلهما متعامدين' : 'Make Perpendicular'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 flex justify-center">
              <svg viewBox="0 0 280 280" className="w-full max-w-[280px] h-auto">
                {renderGrid()}
                <line x1={l1.x1} y1={l1.y1} x2={l1.x2} y2={l1.y2} stroke="#0284C7" strokeWidth="3" />
                <line x1={l2.x1} y1={l2.y1} x2={l2.x2} y2={l2.y2} stroke="#DC2626" strokeWidth="3" />
              </svg>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                <div className="text-xs font-black text-sky-600 font-mono-num">
                  {formatNum(`m₁ = ${m1Num} / ${m1Den} (${Math.round(m1 * 100) / 100})`, numeralMode)}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="range" min={-4} max={4} value={m1Num} onChange={(e) => setM1Num(Number(e.target.value))} className="w-full accent-sky-600" />
                  <input type="range" min={1} max={4} value={m1Den} onChange={(e) => setM1Den(Number(e.target.value))} className="w-full accent-sky-600" />
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                <div className="text-xs font-black text-rose-600 font-mono-num">
                  {formatNum(`m₂ = ${m2Num} / ${m2Den} (${Math.round(m2 * 100) / 100})`, numeralMode)}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="range" min={-4} max={4} value={m2Num} onChange={(e) => setM2Num(Number(e.target.value))} className="w-full accent-rose-600" />
                  <input type="range" min={1} max={4} value={m2Den} onChange={(e) => setM2Den(Number(e.target.value))} className="w-full accent-rose-600" />
                </div>
              </div>

              <div
                className={`p-3 rounded-xl border text-xs font-black text-center ${
                  isParallel
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-200'
                    : isPerp
                    ? 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-300 text-indigo-800 dark:text-indigo-200'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {isParallel
                  ? isAr
                    ? 'المستقيمان متوازيان لأن م₁ = م₂!'
                    : 'Lines are Parallel (m₁ = m₂)!'
                  : isPerp
                  ? isAr
                    ? 'المستقيمان متعامدان لأن م₁ × م₂ = -١!'
                    : 'Lines are Perpendicular (m₁ · m₂ = -1)!'
                  : isAr
                  ? `متقاطعان (م₁ × م₂ = ${formatNum(Math.round(m1 * m2 * 100) / 100, numeralMode)})`
                  : `Intersecting (m₁ · m₂ = ${Math.round(m1 * m2 * 100) / 100})`}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'line_eq') {
    const x1 = -6;
    const y1 = slopeM * x1 + interceptC;
    const x2 = 6;
    const y2 = slopeM * x2 + interceptC;
    const xInt = slopeM !== 0 ? Math.round((-interceptC / slopeM) * 100) / 100 : null;

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر معادلة الخط المستقيم (ص = م س + ج)' : 'Straight Line Equation Plotter (y = mx + c)'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr ? 'حرّك الميل (م) والجزء المقطوع من محور الصادات (ج) وشاهد الخط المستقيم ونقاط التقاطع' : 'Adjust slope (m) and y-intercept (c) to observe the graph and intercepts'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 flex justify-center">
              <svg viewBox="0 0 280 280" className="w-full max-w-[280px] h-auto">
                {renderGrid()}
                <line
                  x1={toSvgX(x1)}
                  y1={toSvgY(y1)}
                  x2={toSvgX(x2)}
                  y2={toSvgY(y2)}
                  stroke="#7C3AED"
                  strokeWidth="3"
                />
                <circle cx={toSvgX(0)} cy={toSvgY(interceptC)} r="6" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" />
                {xInt !== null && Math.abs(xInt) <= 6 && (
                  <circle cx={toSvgX(xInt)} cy={toSvgY(0)} r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                )}
              </svg>
            </div>

            <div className="space-y-3">
              <div dir="ltr" className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono-num text-lg font-black text-violet-600 dark:text-violet-400">
                {formatNum(
                  `y = ${slopeM}x ${interceptC >= 0 ? `+ ${interceptC}` : `- ${Math.abs(interceptC)}`}`,
                  numeralMode
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isAr ? 'الميل (م)' : 'Slope (m)'}</span>
                  <span className="font-mono-num">{formatNum(slopeM, numeralMode)}</span>
                </div>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={slopeM}
                  onChange={(e) => {
                    setSlopeM(Number(e.target.value));
                    primarySFX.playPlotPing(3);
                  }}
                  className="w-full accent-violet-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isAr ? 'الجزء المقطوع من الصادات (ج)' : 'y-Intercept (c)'}</span>
                  <span className="font-mono-num">{formatNum(interceptC, numeralMode)}</span>
                </div>
                <input
                  type="range"
                  min={-5}
                  max={5}
                  step={1}
                  value={interceptC}
                  onChange={(e) => {
                    setInterceptC(Number(e.target.value));
                    primarySFX.playPlotPing(5);
                  }}
                  className="w-full accent-pink-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-xs font-black">
                <div className="p-2.5 rounded-xl bg-pink-50 dark:bg-pink-950/30 border border-pink-200 text-pink-700 dark:text-pink-300 font-mono-num">
                  {isAr ? 'تقاطع ص:' : 'y-int:'} {formatNum(`(0, ${interceptC})`, numeralMode)}
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 text-emerald-700 dark:text-emerald-300 font-mono-num">
                  {isAr ? 'تقاطع س:' : 'x-int:'}{' '}
                  {xInt !== null ? formatNum(`(${xInt}, 0)`, numeralMode) : isAr ? 'لا يوجد' : 'None'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'cartesian_p1' (4 quadrants + distance + midpoint)
  const getQuadLabel = (x: number, y: number) => {
    if (x === 0 && y === 0) return isAr ? 'نقطة الأصل (٠، ٠)' : 'Origin (0, 0)';
    if (x === 0) return isAr ? 'على محور الصادات' : 'On y-axis';
    if (y === 0) return isAr ? 'على محور السينات' : 'On x-axis';
    if (x > 0 && y > 0) return isAr ? 'الربع الأول (+، +)' : 'Quadrant I (+, +)';
    if (x < 0 && y > 0) return isAr ? 'الربع الثاني (-، +)' : 'Quadrant II (-, +)';
    if (x < 0 && y < 0) return isAr ? 'الربع الثالث (-، -)' : 'Quadrant III (-, -)';
    return isAr ? 'الربع الرابع (+، -)' : 'Quadrant IV (+, -)';
  };

  const midX = (ptA.x + ptB.x) / 2;
  const midY = (ptA.y + ptB.y) / 2;
  const distAB = Math.round(Math.hypot(ptB.x - ptA.x, ptB.y - ptA.y) * 100) / 100;

  const handlePlaneClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 280;
    const py = ((e.clientY - rect.top) / rect.height) * 280;
    const gx = Math.max(-6, Math.min(6, Math.round((px - 140) / 20)));
    const gy = Math.max(-6, Math.min(6, Math.round((140 - py) / 20)));
    if (activePt === 'A') setPtA({ x: gx, y: gy });
    else setPtB({ x: gx, y: gy });
    primarySFX.playPlotPing(gx + 6);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر المستوى الإحداثي (الأرباع الأربعة، البعد، المنتصف)' : 'Cartesian Plane (4 Quadrants, Distance & Midpoint)'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr ? 'اختر النقطة أ أو ب ثم اضغط على الشبكة لتحديد موقعها ومشاهدة المسافة والمنتصف' : 'Select Point A or B and tap the grid to plot coordinates, distance & midpoint'}
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
            {(['A', 'B'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setActivePt(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black ${
                  activePt === k ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {k === 'A' ? (isAr ? 'تحريك أ' : 'Move A') : isAr ? 'تحريك ب' : 'Move B'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 flex justify-center">
            <svg
              ref={svgRef}
              viewBox="0 0 280 280"
              onClick={handlePlaneClick}
              className="w-full max-w-[280px] h-auto cursor-crosshair"
            >
              {renderGrid()}
              <line
                x1={toSvgX(ptA.x)}
                y1={toSvgY(ptA.y)}
                x2={toSvgX(ptB.x)}
                y2={toSvgY(ptB.y)}
                stroke="#0EA5E9"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <circle cx={toSvgX(midX)} cy={toSvgY(midY)} r="5" fill="#F59E0B" />
              <circle cx={toSvgX(ptA.x)} cy={toSvgY(ptA.y)} r="7" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx={toSvgX(ptB.x)} cy={toSvgY(ptB.y)} r="7" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" />
              <text x={toSvgX(ptA.x) + 8} y={toSvgY(ptA.y) - 6} fontSize="11" fontWeight="bold" fill="#0284C7">
                {isAr ? 'أ' : 'A'}
              </text>
              <text x={toSvgX(ptB.x) + 8} y={toSvgY(ptB.y) - 6} fontSize="11" fontWeight="bold" fill="#EC4899">
                {isAr ? 'ب' : 'B'}
              </text>
            </svg>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="font-black text-sky-600 font-mono-num">
                {isAr ? 'أ' : 'A'} = {formatNum(`(${ptA.x}, ${ptA.y})`, numeralMode)} · {getQuadLabel(ptA.x, ptA.y)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="font-black text-pink-600 font-mono-num">
                {isAr ? 'ب' : 'B'} = {formatNum(`(${ptB.x}, ${ptB.y})`, numeralMode)} · {getQuadLabel(ptB.x, ptB.y)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 font-black text-amber-800 dark:text-amber-200 font-mono-num">
              {isAr ? 'نقطة المنتصف م =' : 'Midpoint M ='} {formatNum(`(${midX}, ${midY})`, numeralMode)}
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 font-black text-emerald-800 dark:text-emerald-200 font-mono-num">
              {isAr ? 'البعد بين أ و ب =' : 'Distance AB ='} {formatNum(distAB, numeralMode)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
 * 2. SIMILARITY, DILATION & TRIGONOMETRY LAB (Prep 3 Unit 3)
 * ===================================================================== */
export const PrepSimilarityTrigLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'trig_ratios';

  // Similarity & Dilation
  const [scaleK, setScaleK] = useState(1.5);
  const [simCase, setSimCase] = useState<'AA' | 'SSS' | 'SAS'>('AA');

  // Right Triangle Trig
  const [opp, setOpp] = useState(3);
  const [adj, setAdj] = useState(4);

  // Special Angles
  const [specialAng, setSpecialAng] = useState<30 | 45 | 60>(30);

  useEffect(() => {
    setScaleK(variant === 'dilation' ? 1.5 : 1.5);
    setSimCase('AA');
    setOpp(3);
    setAdj(4);
    setSpecialAng(30);
  }, [resetSignal, variant]);

  if (variant === 'poly_similarity' || variant === 'dilation') {
    const isDilation = variant === 'dilation';
    const basePts = [
      { x: 2, y: 1 },
      { x: 4, y: 1 },
      { x: 4, y: 3 },
      { x: 2, y: 3 },
    ];
    const cx = 140;
    const cy = 140;
    const step = 20;

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isDilation
                ? isAr
                  ? 'مختبر التمدد الهندسي (معامل التمدد ك)'
                  : 'Dilation (Homothety) Lab'
                : isAr
                ? 'تشابه المضلعات ومعامل التشابه (ك)'
                : 'Polygon Similarity & Scale Factor k'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isDilation
                ? isAr
                  ? 'تكبير عند |ك| > ١، تصغير عند ٠ < |ك| < ١، تطابق عند |ك| = ١، وانعكاس مركزي عند ك < ٠'
                  : 'Enlargement when |k| > 1, reduction when 0 < |k| < 1, congruence at |k| = 1, inverted when k < 0'
                : isAr
                ? 'المضلعات المتشابهة زواياها المتناظرة متساوية وأضلاعها المتناظرة متناسبة بنسبة ك'
                : 'Similar polygons have equal corresponding angles and proportional sides in ratio k'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 flex justify-center">
              <svg viewBox="0 0 280 280" className="w-full max-w-[280px] h-auto">
                <line x1="10" y1={cy} x2="270" y2={cy} stroke="#CBD5E1" strokeWidth="1.5" />
                <line x1={cx} y1="10" x2={cx} y2="270" stroke="#CBD5E1" strokeWidth="1.5" />
                <circle cx={cx} cy={cy} r="4.5" fill="#0F172A" />

                {/* Rays from origin */}
                {basePts.map((p, i) => (
                  <line
                    key={i}
                    x1={cx}
                    y1={cy}
                    x2={cx + p.x * scaleK * step}
                    y2={cy - p.y * scaleK * step}
                    stroke="#94A3B8"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                ))}

                {/* Base Polygon */}
                <polygon
                  points={basePts.map((p) => `${cx + p.x * step},${cy - p.y * step}`).join(' ')}
                  fill="#0EA5E9"
                  fillOpacity="0.22"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                />

                {/* Dilated Polygon */}
                <polygon
                  points={basePts.map((p) => `${cx + p.x * scaleK * step},${cy - p.y * scaleK * step}`).join(' ')}
                  fill="#10B981"
                  fillOpacity="0.22"
                  stroke="#059669"
                  strokeWidth="2.5"
                />
              </svg>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isAr ? 'معامل التمدد / التشابه (ك)' : 'Scale Factor (k)'}</span>
                  <span className="font-mono-num">{formatNum(scaleK, numeralMode)}</span>
                </div>
                <input
                  type="range"
                  min={isDilation ? -1.5 : 0.5}
                  max={2}
                  step={0.25}
                  value={scaleK === 0 ? 0.5 : scaleK}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setScaleK(v === 0 ? 0.5 : v);
                    primarySFX.playAngleSnap();
                  }}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black space-y-1">
                <div className="text-emerald-600">
                  {Math.abs(scaleK) > 1
                    ? isAr
                      ? 'تكبير (|ك| > ١)'
                      : 'Enlargement (|k| > 1)'
                    : Math.abs(scaleK) === 1
                    ? isAr
                      ? 'تطابق (|ك| = ١)'
                      : 'Congruent (|k| = 1)'
                    : isAr
                    ? 'تصغير (٠ < |ك| < ١)'
                    : 'Reduction (0 < |k| < 1)'}
                </div>
                <div className="text-slate-600 dark:text-slate-300 font-mono-num">
                  {isAr ? 'نسبة المحيطين =' : 'Perimeter ratio ='} {formatNum(Math.abs(scaleK), numeralMode)} ·{' '}
                  {isAr ? 'نسبة المساحتين (ك²) =' : 'Area ratio (k²) ='} {formatNum(Math.round(scaleK * scaleK * 100) / 100, numeralMode)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'tri_similarity') {
    const criteria = {
      AA: { ar: 'تشابه بزاويتين (ز.ز)', en: 'AA (Angle-Angle)', descAr: 'يتشابه المثلثان إذا تطابقت زاويتان في أحدهما مع نظيرتيهما في الآخر', descEn: 'Two pairs of corresponding angles are equal' },
      SSS: { ar: 'تشابه بثلاثة أضلاع متناسبة', en: 'SSS (Proportional Sides)', descAr: 'يتشابه المثلثان إذا تناسبت أطوال الأضلاع المتناظرة الثلاثة', descEn: 'All three pairs of corresponding sides are in the same ratio k' },
      SAS: { ar: 'تشابه بضلعين وزاوية محصورة', en: 'SAS (Two Proportional Sides + Angle)', descAr: 'تساوت زاوية في أحد المثلثين مع نظيرتها وتناسب طولا الضلعين الحاملين لهما', descEn: 'One equal included angle and proportional adjacent sides' },
    }[simCase];

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            {isAr ? 'حالات تشابه المثلثات' : 'Triangle Similarity Criteria (AA / SSS / SAS)'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {(['AA', 'SSS', 'SAS'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setSimCase(c);
                  primarySFX.playAngleSnap();
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold ${
                  simCase === c ? 'bg-sky-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 flex justify-center">
            <svg viewBox="0 0 380 150" className="w-full max-w-md h-auto">
              <polygon points="35,125 125,125 65,45" fill="#0EA5E9" fillOpacity="0.2" stroke="#0284C7" strokeWidth="2.5" />
              <polygon
                points={`195,125 ${195 + 90 * scaleK},125 ${195 + 30 * scaleK},${125 - 80 * scaleK}`}
                fill="#10B981"
                fillOpacity="0.2"
                stroke="#059669"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>{isAr ? 'معامل التشابه (ك)' : 'Similarity Scale k'}</span>
              <span className="font-mono-num">{formatNum(scaleK, numeralMode)}</span>
            </div>
            <input type="range" min={0.6} max={1.8} step={0.2} value={scaleK} onChange={(e) => setScaleK(Number(e.target.value))} className="w-full accent-sky-600" />
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              <strong>{isAr ? criteria.ar : criteria.en}:</strong> {isAr ? criteria.descAr : criteria.descEn}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'special_angles') {
    const specs: Record<30 | 45 | 60, { sin: string; cos: string; tan: string }> = {
      30: { sin: '1/2', cos: '√3/2', tan: '1/√3' },
      45: { sin: '1/√2', cos: '1/√2', tan: '1' },
      60: { sin: '√3/2', cos: '1/2', tan: '√3' },
    };
    const active = specs[specialAng];

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'النسب المثلثية للزوايا الخاصة (٣٠°، ٤٥°، ٦٠°)' : 'Trig Ratios of Special Angles (30°, 45°, 60°)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'اختر الزاوية لاستعراض المثلث القائم الخاص والنسب الدقيقة بالجذور' : 'Select an angle to inspect its special triangle and exact surd ratios'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                primarySFX.speak(
                  isAr
                    ? `زاوية ${specialAng} درجة: جا تساوي ${active.sin} وجتا تساوي ${active.cos} وظا تساوي ${active.tan}`
                    : `${specialAng} degrees: sine ${active.sin}, cosine ${active.cos}, tangent ${active.tan}`,
                  language
                )
              }
              className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>{isAr ? 'استمع' : 'Speak'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {([30, 45, 60] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setSpecialAng(a);
                  primarySFX.playAngleSnap();
                }}
                className={`px-4 py-2 rounded-xl text-sm font-black font-mono-num ${
                  specialAng === a ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {formatNum(`${a}°`, numeralMode)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 flex justify-center">
              <svg viewBox="0 0 240 160" className="w-full max-w-[240px] h-auto">
                {specialAng === 45 ? (
                  <>
                    <polygon points="45,135 165,135 45,35" fill="#8B5CF6" fillOpacity="0.18" stroke="#7C3AED" strokeWidth="3" />
                    <text x="105" y="150" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0F172A">1</text>
                    <text x="32" y="90" fontSize="12" fontWeight="bold" fill="#0F172A">1</text>
                    <text x="115" y="78" fontSize="12" fontWeight="bold" fill="#7C3AED">√2</text>
                    <text x="135" y="128" fontSize="11" fontWeight="bold" fill="#DC2626">{formatNum('45°', numeralMode)}</text>
                  </>
                ) : specialAng === 30 ? (
                  <>
                    <polygon points="40,135 190,135 40,50" fill="#0EA5E9" fillOpacity="0.18" stroke="#0284C7" strokeWidth="3" />
                    <text x="115" y="150" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0F172A">√3</text>
                    <text x="27" y="96" fontSize="12" fontWeight="bold" fill="#0F172A">1</text>
                    <text x="122" y="84" fontSize="12" fontWeight="bold" fill="#0284C7">2</text>
                    <text x="155" y="128" fontSize="11" fontWeight="bold" fill="#DC2626">{formatNum('30°', numeralMode)}</text>
                  </>
                ) : (
                  <>
                    <polygon points="60,135 150,135 60,25" fill="#10B981" fillOpacity="0.18" stroke="#059669" strokeWidth="3" />
                    <text x="105" y="150" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0F172A">1</text>
                    <text x="42" y="84" fontSize="12" fontWeight="bold" fill="#0F172A">√3</text>
                    <text x="116" y="76" fontSize="12" fontWeight="bold" fill="#059669">2</text>
                    <text x="123" y="128" fontSize="11" fontWeight="bold" fill="#DC2626">{formatNum('60°', numeralMode)}</text>
                  </>
                )}
              </svg>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <span className="text-xs font-black text-sky-600">{isAr ? `جا ${formatNum(specialAng, numeralMode)}°` : `sin ${specialAng}°`}</span>
                <span dir="ltr" className="text-lg font-black font-mono-num">{formatNum(active.sin, numeralMode)}</span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <span className="text-xs font-black text-emerald-600">{isAr ? `جتا ${formatNum(specialAng, numeralMode)}°` : `cos ${specialAng}°`}</span>
                <span dir="ltr" className="text-lg font-black font-mono-num">{formatNum(active.cos, numeralMode)}</span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <span className="text-xs font-black text-amber-600">{isAr ? `ظا ${formatNum(specialAng, numeralMode)}°` : `tan ${specialAng}°`}</span>
                <span dir="ltr" className="text-lg font-black font-mono-num">{formatNum(active.tan, numeralMode)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'trig_ratios' Right triangle sin / cos / tan explorer
  const hyp = Math.round(Math.hypot(opp, adj) * 100) / 100;
  const sinVal = Math.round((opp / hyp) * 1000) / 1000;
  const cosVal = Math.round((adj / hyp) * 1000) / 1000;
  const tanVal = Math.round((opp / adj) * 1000) / 1000;
  const thetaDeg = Math.round((Math.atan2(opp, adj) * 180) / Math.PI);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
        <div>
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            {isAr ? 'مختبر النسب المثلثية للزاوية الحادة (جا، جتا، ظا)' : 'Trigonometric Ratios (sin, cos, tan) Explorer'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? 'جا θ = المقابل / الوتر | جتا θ = المجاور / الوتر | ظا θ = المقابل / المجاور'
              : 'sin θ = Opposite / Hypotenuse | cos θ = Adjacent / Hypotenuse | tan θ = Opposite / Adjacent'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 flex justify-center">
            <svg viewBox="0 0 280 200" className="w-full max-w-xs h-auto">
              {(() => {
                const bx = 55;
                const by = 165;
                const w = adj * 14;
                const h = opp * 14;
                return (
                  <>
                    <polygon points={`${bx},${by} ${bx + w},${by} ${bx},${by - h}`} fill="#0EA5E9" fillOpacity="0.16" stroke="#0F172A" strokeWidth="2.5" />
                    <line x1={bx} y1={by} x2={bx} y2={by - h} stroke="#EC4899" strokeWidth="4" />
                    <line x1={bx} y1={by} x2={bx + w} y2={by} stroke="#10B981" strokeWidth="4" />
                    <line x1={bx + w} y1={by} x2={bx} y2={by - h} stroke="#0284C7" strokeWidth="4" />
                    <rect x={bx} y={by - 12} width="12" height="12" fill="none" stroke="#0F172A" strokeWidth="1.5" />
                    <text x={bx - 16} y={by - h / 2} fontSize="11" fontWeight="bold" fill="#EC4899">
                      {formatNum(opp, numeralMode)}
                    </text>
                    <text x={bx + w / 2} y={by + 16} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#059669">
                      {formatNum(adj, numeralMode)}
                    </text>
                    <text x={bx + w / 2 + 16} y={by - h / 2 - 4} fontSize="11" fontWeight="bold" fill="#0284C7">
                      {formatNum(hyp, numeralMode)}
                    </text>
                    <text x={bx + w - 34} y={by - 8} fontSize="11" fontWeight="bold" fill="#7C3AED">
                      {formatNum(`θ≈${thetaDeg}°`, numeralMode)}
                    </text>
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-pink-600">
                <span>{isAr ? 'المقابل' : 'Opposite'}</span>
                <span className="font-mono-num">{formatNum(opp, numeralMode)}</span>
              </div>
              <input type="range" min={2} max={9} value={opp} onChange={(e) => setOpp(Number(e.target.value))} className="w-full accent-pink-600" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-emerald-600">
                <span>{isAr ? 'المجاور' : 'Adjacent'}</span>
                <span className="font-mono-num">{formatNum(adj, numeralMode)}</span>
              </div>
              <input type="range" min={2} max={12} value={adj} onChange={(e) => setAdj(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] font-bold text-pink-600">{isAr ? 'جا θ' : 'sin θ'}</div>
                <div className="text-sm font-black font-mono-num">{formatNum(sinVal, numeralMode)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] font-bold text-emerald-600">{isAr ? 'جتا θ' : 'cos θ'}</div>
                <div className="text-sm font-black font-mono-num">{formatNum(cosVal, numeralMode)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] font-bold text-amber-600">{isAr ? 'ظا θ' : 'tan θ'}</div>
                <div className="text-sm font-black font-mono-num">{formatNum(tanVal, numeralMode)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
