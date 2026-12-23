import React, { useEffect, useRef, useState } from 'react';
import { Volume2, CheckCircle2, AlertCircle } from 'lucide-react';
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

const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const dist = (x1: number, y1: number, x2: number, y2: number) =>
  Math.hypot(x2 - x1, y2 - y1);

/* =====================================================================
 * 1. ANGLES, PARALLELISM & EXTERIOR POLYGON ROTATION LAB
 * ===================================================================== */
export const PrepAnglesParallelLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant =
    config.variant === 'parallel_transversal'
      ? 'parallel_transversal'
      : config.variant === 'polygon_angles_ext'
      ? 'polygon_angles_ext'
      : 'angle_pairs';

  // Angle Pairs State
  const [angle, setAngle] = useState(60);
  const [relMode, setRelMode] = useState<'classify' | 'comp' | 'supp' | 'vertical'>('classify');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingRay, setDraggingRay] = useState(false);

  // Parallelism State
  const [isParallel, setIsParallel] = useState(true);
  const [transAngle, setTransAngle] = useState(65);
  const [highlightPair, setHighlightPair] = useState<'alternate' | 'corresponding' | 'interior'>('alternate');

  // Polygon Exterior Angles Rotation State
  const [polyN, setPolyN] = useState(5);
  const [convergePct, setConvergePct] = useState(0);

  useEffect(() => {
    setAngle(60);
    setRelMode('classify');
    setIsParallel(true);
    setTransAngle(65);
    setHighlightPair('alternate');
    setPolyN(5);
    setConvergePct(0);
  }, [resetSignal, variant]);

  if (variant === 'parallel_transversal') {
    const tiltDeg = isParallel ? 0 : 12;
    const altVal = transAngle;
    const lowerCorresponding = isParallel ? transAngle : Math.max(20, Math.min(160, transAngle - tiltDeg));
    const interiorPartner = 180 - lowerCorresponding;

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'مختبر التوازي والقاطع' : 'Parallel Lines & Transversal Lab'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'استكشف زوايا التبادل والتناظر والتداخل، واختبر ماذا يحدث عند كسر التوازي'
                  : 'Explore alternate, corresponding, and co-interior angles — and toggle parallelism'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsParallel((p) => !p);
                primarySFX.playAngleSnap();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap shrink-0 border-2 ${
                isParallel
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-rose-600 text-white border-rose-700'
              }`}
            >
              {isParallel
                ? isAr
                  ? 'ل₁ ⫽ ل₂ (متوازيان)'
                  : 'L₁ ∥ L₂ (Parallel)'
                : isAr
                ? 'ل₁ ∦ ل₂ (غير متوازيين)'
                : 'L₁ ∦ L₂ (Non-Parallel)'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'alternate', ar: 'التبادل (Z)', en: 'Alternate Interior (Z)' },
                { id: 'corresponding', ar: 'التناظر (F)', en: 'Corresponding (F)' },
                { id: 'interior', ar: 'التداخل (U · ١٨٠°)', en: 'Co-Interior (U · 180°)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setHighlightPair(tab.id);
                  primarySFX.playAngleSnap();
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap ${
                  highlightPair === tab.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {formatNum(isAr ? tab.ar : tab.en, numeralMode)}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 flex justify-center">
            <svg viewBox="0 0 420 230" className="w-full max-w-lg h-auto">
              {/* Line 1 */}
              <line x1="30" y1="65" x2="390" y2="65" stroke="#0284C7" strokeWidth="3.5" />
              <text x="40" y="55" fontSize="13" fontWeight="bold" fill="#0284C7">
                {isAr ? 'ل₁' : 'L₁'}
              </text>
              {isParallel && <polygon points="200,60 212,65 200,70" fill="#0284C7" />}

              {/* Line 2 (tilts if not parallel) */}
              <line
                x1="30"
                y1={isParallel ? 165 : 145}
                x2="390"
                y2={isParallel ? 165 : 190}
                stroke={isParallel ? '#059669' : '#DC2626'}
                strokeWidth="3.5"
              />
              <text x="40" y={isParallel ? 155 : 138} fontSize="13" fontWeight="bold" fill={isParallel ? '#059669' : '#DC2626'}>
                {isAr ? 'ل₂' : 'L₂'}
              </text>
              {isParallel && <polygon points="200,160 212,165 200,170" fill="#059669" />}

              {/* Transversal */}
              {(() => {
                const dx = 95 / Math.tan(rad(transAngle));
                const topX = 210 + dx * 0.9;
                const botX = 210 - dx * 0.9;
                const ix1 = 210 + (50 / Math.tan(rad(transAngle)));
                const ix2 = 210 - (50 / Math.tan(rad(transAngle)));
                return (
                  <>
                    <line x1={botX} y1="215" x2={topX} y2="15" stroke="#475569" strokeWidth="3" />
                    {/* Highlighted Angle Markers */}
                    {highlightPair === 'alternate' && (
                      <>
                        <circle cx={ix1 - 14} cy={79} r="14" fill="#F59E0B" fillOpacity="0.32" stroke="#D97706" strokeWidth="2" />
                        <circle cx={ix2 + 16} cy={151} r="14" fill="#F59E0B" fillOpacity="0.32" stroke="#D97706" strokeWidth="2" />
                        <text x={ix1 - 24} y={84} fontSize="11" fontWeight="bold" fill="#92400E">
                          {formatNum(`${altVal}°`, numeralMode)}
                        </text>
                        <text x={ix2 + 4} y={155} fontSize="11" fontWeight="bold" fill="#92400E">
                          {formatNum(`${lowerCorresponding}°`, numeralMode)}
                        </text>
                      </>
                    )}
                    {highlightPair === 'corresponding' && (
                      <>
                        <circle cx={ix1 + 16} cy={52} r="14" fill="#8B5CF6" fillOpacity="0.32" stroke="#7C3AED" strokeWidth="2" />
                        <circle cx={ix2 + 16} cy={151} r="14" fill="#8B5CF6" fillOpacity="0.32" stroke="#7C3AED" strokeWidth="2" />
                        <text x={ix1 + 6} y={56} fontSize="11" fontWeight="bold" fill="#5B21B6">
                          {formatNum(`${altVal}°`, numeralMode)}
                        </text>
                        <text x={ix2 + 6} y={155} fontSize="11" fontWeight="bold" fill="#5B21B6">
                          {formatNum(`${lowerCorresponding}°`, numeralMode)}
                        </text>
                      </>
                    )}
                    {highlightPair === 'interior' && (
                      <>
                        <circle cx={ix1 + 16} cy={80} r="14" fill="#EC4899" fillOpacity="0.3" stroke="#DB2777" strokeWidth="2" />
                        <circle cx={ix2 + 16} cy={151} r="14" fill="#0EA5E9" fillOpacity="0.3" stroke="#0284C7" strokeWidth="2" />
                        <text x={ix1 + 4} y={84} fontSize="11" fontWeight="bold" fill="#9D174D">
                          {formatNum(`${180 - altVal}°`, numeralMode)}
                        </text>
                        <text x={ix2 + 4} y={155} fontSize="11" fontWeight="bold" fill="#075985">
                          {formatNum(`${lowerCorresponding}°`, numeralMode)}
                        </text>
                      </>
                    )}
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>{isAr ? 'زاوية القاطع' : 'Transversal Angle'}</span>
              <span className="font-mono-num">{formatNum(`${transAngle}°`, numeralMode)}</span>
            </div>
            <input
              type="range"
              min={35}
              max={135}
              value={transAngle}
              onChange={(e) => setTransAngle(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </div>

          <div
            className={`p-3.5 rounded-xl border text-xs font-black flex items-center justify-between gap-2 ${
              isParallel
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-800 dark:text-rose-200'
            }`}
          >
            <span>
              {highlightPair === 'interior'
                ? isParallel
                  ? isAr
                    ? `زاويتان متداخلتان: ${formatNum(180 - altVal, numeralMode)}° + ${formatNum(lowerCorresponding, numeralMode)}° = ${formatNum(180, numeralMode)}°`
                    : `Co-interior sum: ${180 - altVal}° + ${lowerCorresponding}° = 180°`
                  : isAr
                  ? `المجموع ≠ ١٨٠° (${formatNum(180 - altVal + lowerCorresponding, numeralMode)}°) لأن المستقيمين غير متوازيين`
                  : `Sum ≠ 180° because lines are not parallel`
                : isParallel
                ? isAr
                  ? `زاويتان متساويتان في القياس = ${formatNum(altVal, numeralMode)}°`
                  : `Equal angles = ${altVal}°`
                : isAr
                ? `${formatNum(altVal, numeralMode)}° ≠ ${formatNum(lowerCorresponding, numeralMode)}° لأن المستقيمين غير متوازيين`
                : `${altVal}° ≠ ${lowerCorresponding}° because lines are not parallel`}
            </span>
            <span className="font-mono-num">{formatNum(`${interiorPartner}° / ${altVal}°`, numeralMode)}</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'polygon_angles_ext') {
    const interiorSum = (polyN - 2) * 180;
    const eachInt = Math.round((interiorSum / polyN) * 10) / 10;
    const eachExt = Math.round((360 / polyN) * 10) / 10;
    const cx = 190;
    const cy = 125;
    const baseR = 72;
    const curR = baseR * (1 - (convergePct / 100) * 0.92);

    const pts = Array.from({ length: polyN }).map((_, i) => {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / polyN;
      return { x: cx + curR * Math.cos(a0), y: cy + curR * Math.sin(a0), a0 };
    });

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'مجموع الزوايا الداخلة والخارجة للمضلع' : 'Interior & Exterior Angles of Polygons'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'اسحب شريط الدمج لتشاهد تلاقي جميع الزوايا الخارجة حول نقطة لتساوي ٣٦٠° دائماً'
                  : 'Slide the convergence control to shrink the polygon and watch exterior angles unite into 360°'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                primarySFX.speak(
                  isAr
                    ? `مجموع الزوايا الخارجة لأي مضلع محدب يساوي ٣٦٠ درجة، ومجموع الداخلة ${interiorSum} درجة`
                    : `Exterior angles sum to 360 degrees and interior sum is ${interiorSum} degrees.`,
                  language
                )
              }
              className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>{isAr ? 'استمع للقاعدة' : 'Speak Rule'}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 flex justify-center">
            <svg viewBox="0 0 380 250" className="w-full max-w-md h-auto">
              <polygon
                points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="#0EA5E9"
                fillOpacity="0.16"
                stroke="#0284C7"
                strokeWidth="2.5"
              />
              {pts.map((p, idx) => {
                const next = pts[(idx + 1) % polyN];
                const dx = next.x - p.x;
                const dy = next.y - p.y;
                const len = Math.hypot(dx, dy) || 1;
                const ux = dx / len;
                const uy = dy / len;
                const extEndX = next.x + ux * 36;
                const extEndY = next.y + uy * 36;
                const next2 = pts[(idx + 2) % polyN];
                const dx2 = next2.x - next.x;
                const dy2 = next2.y - next.y;
                const len2 = Math.hypot(dx2, dy2) || 1;
                const ux2 = dx2 / len2;
                const uy2 = dy2 / len2;
                const pA = `${next.x + ux * 18},${next.y + uy * 18}`;
                const pB = `${next.x + ux2 * 18},${next.y + uy2 * 18}`;
                return (
                  <g key={idx}>
                    <line x1={next.x} y1={next.y} x2={extEndX} y2={extEndY} stroke="#F59E0B" strokeWidth="2" strokeDasharray="3 3" />
                    <path d={`M ${next.x} ${next.y} L ${pA} A 18 18 0 0 1 ${pB} Z`} fill="#F59E0B" fillOpacity="0.45" stroke="#D97706" strokeWidth="1" />
                  </g>
                );
              })}
              {convergePct >= 88 && (
                <text x={cx} y={cy + 4} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#B45309">
                  {formatNum('360°', numeralMode)}
                </text>
              )}
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>{isAr ? 'عدد الأضلاع (ن)' : 'Number of Sides (n)'}</span>
                <span className="font-mono-num">{formatNum(polyN, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={3}
                max={10}
                value={polyN}
                onChange={(e) => {
                  setPolyN(Number(e.target.value));
                  primarySFX.playAngleSnap();
                }}
                className="w-full accent-sky-600"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>{isAr ? 'تجميع الزوايا الخارجة' : 'Converge Exterior Angles'}</span>
                <span className="font-mono-num">{formatNum(`${convergePct}%`, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={convergePct}
                onChange={(e) => setConvergePct(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="text-[11px] font-bold text-slate-500">{isAr ? 'مجموع الداخلة' : 'Interior Sum'}</div>
              <div className="text-lg font-black text-sky-600 font-mono-num">{formatNum(`${interiorSum}°`, numeralMode)}</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="text-[11px] font-bold text-slate-500">{isAr ? 'مجموع الخارجة' : 'Exterior Sum'}</div>
              <div className="text-lg font-black text-amber-600 font-mono-num">{formatNum('360°', numeralMode)}</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="text-[11px] font-bold text-slate-500">{isAr ? 'الزاوية بالمنتظم' : 'Regular Each'}</div>
              <div className="text-sm font-black text-emerald-600 font-mono-num">
                {formatNum(`${eachInt}° / ${eachExt}°`, numeralMode)}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'angle_pairs' interactive protractor
  const classifyAngle = (a: number) => {
    if (a === 0) return isAr ? 'زاوية صفرية' : 'Zero Angle';
    if (a < 90) return isAr ? 'زاوية حادة' : 'Acute Angle';
    if (a === 90) return isAr ? 'زاوية قائمة' : 'Right Angle';
    if (a < 180) return isAr ? 'زاوية منفرجة' : 'Obtuse Angle';
    if (a === 180) return isAr ? 'زاوية مستقيمة' : 'Straight Angle';
    return isAr ? 'زاوية منعكسة' : 'Reflex Angle';
  };

  const handleSvgPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 320;
    const y = ((clientY - rect.top) / rect.height) * 240;
    const cx = 160;
    const cy = 135;
    let rawDeg = Math.round(deg(Math.atan2(cy - y, x - cx)));
    if (rawDeg < 0) rawDeg += 360;
    // Snap softly to multiples of 5 or 90/180
    const snapPoints = [0, 30, 45, 60, 90, 120, 135, 150, 180, 270];
    const snapped = snapPoints.find((s) => Math.abs(s - rawDeg) <= 3);
    const nextAngle = snapped !== undefined ? snapped : rawDeg;
    if (nextAngle !== angle && (nextAngle === 90 || nextAngle === 180 || snapped !== undefined)) {
      primarySFX.playAngleSnap();
    }
    setAngle(nextAngle);
  };

  const cx = 160;
  const cy = 135;
  const rayLen = 90;
  const rx = cx + rayLen * Math.cos(rad(angle));
  const ry = cy - rayLen * Math.sin(rad(angle));
  const largeArc = angle > 180 ? 1 : 0;
  const arcR = 42;
  const ax = cx + arcR * Math.cos(rad(angle));
  const ay = cy - arcR * Math.sin(rad(angle));

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر المنقلة وعلاقات الزوايا' : 'Interactive Protractor & Angle Relationships'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'اسحب رأس الشعاع الأزرق لتغيير قياس الزاوية واكتشاف المتتامة والمكملة والمتقابلة بالرأس'
                : 'Drag the blue ray tip to explore angle types, complements, supplements & vertical angles'}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              primarySFX.speak(
                isAr ? `${classifyAngle(angle)}، قياسها ${angle} درجة` : `${classifyAngle(angle)}, ${angle} degrees`,
                language
              )
            }
            className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-4 h-4" />
            <span>{isAr ? 'نطق القياس' : 'Speak Angle'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'classify', ar: 'أنواع الزوايا', en: 'Classify Angle' },
              { id: 'comp', ar: 'زاويتان متتامتان (٩٠°)', en: 'Complementary (90°)' },
              { id: 'supp', ar: 'زاويتان متكاملتان (١٨٠°)', en: 'Supplementary (180°)' },
              { id: 'vertical', ar: 'متقابلتان بالرأس', en: 'Vertically Opposite' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setRelMode(m.id);
                if (m.id === 'comp' && angle > 85) setAngle(35);
                if (m.id === 'supp' && angle > 175) setAngle(65);
                if (m.id === 'vertical' && angle > 170) setAngle(55);
                primarySFX.playAngleSnap();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap ${
                relMode === m.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {formatNum(isAr ? m.ar : m.en, numeralMode)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
          <div className="md:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2">
            <svg
              ref={svgRef}
              viewBox="0 0 320 240"
              className="w-full h-auto touch-none select-none cursor-pointer"
              onPointerDown={(e) => {
                (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
                setDraggingRay(true);
                handleSvgPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingRay) handleSvgPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => setDraggingRay(false)}
            >
              {/* Protractor ticks */}
              <circle cx={cx} cy={cy} r={rayLen} fill="none" stroke="#E2E8F0" strokeDasharray="3 3" />
              {Array.from({ length: 12 }).map((_, i) => {
                const a0 = i * 30;
                const x1 = cx + (rayLen - 5) * Math.cos(rad(a0));
                const y1 = cy - (rayLen - 5) * Math.sin(rad(a0));
                const x2 = cx + rayLen * Math.cos(rad(a0));
                const y2 = cy - rayLen * Math.sin(rad(a0));
                return <line key={a0} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#CBD5E1" strokeWidth="1.5" />;
              })}

              {/* Reference Lines for Comp / Supp / Vertical */}
              {relMode === 'comp' && (
                <line x1={cx} y1={cy} x2={cx} y2={cy - rayLen} stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 4" />
              )}
              {(relMode === 'supp' || relMode === 'vertical') && (
                <line x1={cx - rayLen} y1={cy} x2={cx + rayLen} y2={cy} stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 4" />
              )}
              {relMode === 'vertical' && (
                <line
                  x1={cx - rayLen * Math.cos(rad(angle))}
                  y1={cy + rayLen * Math.sin(rad(angle))}
                  x2={cx}
                  y2={cy}
                  stroke="#EC4899"
                  strokeWidth="3"
                />
              )}

              {/* Angle sector fill */}
              {angle > 0 && (
                <path
                  d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax} ${ay} Z`}
                  fill="#0EA5E9"
                  fillOpacity="0.28"
                  stroke="#0284C7"
                  strokeWidth="2"
                />
              )}

              {/* Base horizontal ray */}
              <line x1={cx} y1={cy} x2={cx + rayLen} y2={cy} stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
              {/* Movable ray */}
              <line x1={cx} y1={cy} x2={rx} y2={ry} stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx={cx} cy={cy} r="5" fill="#0F172A" />
              <circle cx={rx} cy={ry} r="9" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
            </svg>
          </div>

          <div className="md:col-span-2 space-y-3">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 text-center space-y-1">
              <div className="text-3xl font-black text-sky-600 font-mono-num">{formatNum(`${angle}°`, numeralMode)}</div>
              <div className="text-sm font-black text-slate-900 dark:text-white">{classifyAngle(angle)}</div>
            </div>

            {relMode === 'comp' && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-black text-emerald-800 dark:text-emerald-200">
                {angle <= 90
                  ? isAr
                    ? `المتممة = ٩٠° - ${formatNum(angle, numeralMode)}° = ${formatNum(90 - angle, numeralMode)}°`
                    : `Complement = 90° - ${angle}° = ${90 - angle}°`
                  : isAr
                  ? 'يجب أن تكون الزاوية ≤ ٩٠° لحساب متممتها'
                  : 'Angle must be ≤ 90° for a complement'}
              </div>
            )}

            {relMode === 'supp' && (
              <div className="rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 text-xs font-black text-violet-800 dark:text-violet-200">
                {angle <= 180
                  ? isAr
                    ? `المكملة = ١٨٠° - ${formatNum(angle, numeralMode)}° = ${formatNum(180 - angle, numeralMode)}°`
                    : `Supplement = 180° - ${angle}° = ${180 - angle}°`
                  : isAr
                  ? 'يجب أن تكون الزاوية ≤ ١٨٠° لحساب مكملتها'
                  : 'Angle must be ≤ 180° for a supplement'}
              </div>
            )}

            {relMode === 'vertical' && (
              <div className="rounded-xl bg-pink-50 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-800 p-3 text-xs font-black text-pink-800 dark:text-pink-200">
                {isAr
                  ? `المقابلة بالرأس = ${formatNum(angle, numeralMode)}° (متساويتان دائماً)`
                  : `Vertically Opposite = ${angle}° (Always equal)`}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {[30, 45, 60, 90, 120, 180, 240].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setAngle(p);
                    primarySFX.playAngleSnap();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black font-mono-num hover:border-sky-500"
                >
                  {formatNum(`${p}°`, numeralMode)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
 * 2. TRIANGLE, QUADRILATERALS, POLYGONS, CONGRUENCE, PYTHAGORAS, PARALLEL AREAS, MEDIANS, ISOSCELES
 * ===================================================================== */
export const PrepTriangleQuadPolygonLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'triangle';

  // Draggable Triangle Vertices (used in 'triangle', 'medians', 'parallel_areas')
  const [pts, setPts] = useState<{ A: { x: number; y: number }; B: { x: number; y: number }; C: { x: number; y: number } }>({
    A: { x: 165, y: 40 },
    B: { x: 80, y: 185 },
    C: { x: 290, y: 185 },
  });
  const [dragKey, setDragKey] = useState<'A' | 'B' | 'C' | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Inequality Tester for Triangle lesson
  const [ineqA, setIneqA] = useState(5);
  const [ineqB, setIneqB] = useState(7);
  const [ineqC, setIneqC] = useState(9);

  // Quadrilaterals
  const [quadType, setQuadType] = useState<'parallelogram' | 'rectangle' | 'rhombus' | 'square' | 'trapezoid'>('parallelogram');
  const [showDiagonals, setShowDiagonals] = useState(true);

  // Polygons
  const [polySides, setPolySides] = useState(6);

  // Congruence
  const [congCase, setCongCase] = useState<'SAS' | 'ASA' | 'SSS' | 'RHS'>('SAS');
  const [tri2Scale, setTri2Scale] = useState(100); // 100% = congruent

  // Pythagoras & Converse
  const [pythMode, setPythMode] = useState<'theorem' | 'converse'>('theorem');
  const [sideA, setSideA] = useState(3);
  const [sideB, setSideB] = useState(4);
  const [sideC, setSideC] = useState(5);

  // Isosceles
  const [vertexAngle, setVertexAngle] = useState(50);
  const [showAxis, setShowAxis] = useState(true);

  useEffect(() => {
    setPts({
      A: { x: 165, y: 40 },
      B: { x: 80, y: 185 },
      C: { x: 290, y: 185 },
    });
    setIneqA(5);
    setIneqB(7);
    setIneqC(9);
    setQuadType('parallelogram');
    setShowDiagonals(true);
    setPolySides(6);
    setCongCase('SAS');
    setTri2Scale(100);
    setPythMode('theorem');
    setSideA(3);
    setSideB(4);
    setSideC(5);
    setVertexAngle(50);
    setShowAxis(true);
  }, [resetSignal, variant]);

  const moveVertex = (clientX: number, clientY: number, lockAy?: number) => {
    if (!dragKey || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(25, Math.min(355, ((clientX - rect.left) / rect.width) * 380));
    const y = lockAy !== undefined && dragKey === 'A'
      ? lockAy
      : Math.max(25, Math.min(200, ((clientY - rect.top) / rect.height) * 220));
    setPts((prev) => ({ ...prev, [dragKey]: { x: Math.round(x), y: Math.round(y) } }));
  };

  if (variant === 'quadrilaterals') {
    const info: Record<
      typeof quadType,
      { ar: string; en: string; propsAr: string[]; propsEn: string[]; poly: string }
    > = {
      parallelogram: {
        ar: 'متوازي الأضلاع',
        en: 'Parallelogram',
        propsAr: ['كل ضلعين متقابلين متوازيان ومتساويان', 'كل زاويتين متقابلتين متساويتان', 'القطران ينصف كل منهما الآخر'],
        propsEn: ['Opposite sides parallel & equal', 'Opposite angles equal', 'Diagonals bisect each other'],
        poly: '95,45 275,45 235,155 55,155',
      },
      rectangle: {
        ar: 'المستطيل',
        en: 'Rectangle',
        propsAr: ['متوازي أضلاع إحدى زواياه قائمة (٩٠°)', 'زواياه الأربع قوائم', 'القطران متساويان في الطول وينصف كل منهما الآخر'],
        propsEn: ['All 4 angles = 90°', 'Opposite sides equal & parallel', 'Diagonals are equal and bisect each other'],
        poly: '70,45 260,45 260,155 70,155',
      },
      rhombus: {
        ar: 'المعين',
        en: 'Rhombus',
        propsAr: ['متوازي أضلاع فيه ضلعان متجاوران متساويان', 'أضلاعه الأربعة متساوية في الطول', 'القطران متعامدان وينصفان زوايا الرؤوس'],
        propsEn: ['All 4 sides equal in length', 'Opposite angles equal', 'Diagonals are perpendicular & bisect vertex angles'],
        poly: '165,30 250,100 165,170 80,100',
      },
      square: {
        ar: 'المربع',
        en: 'Square',
        propsAr: ['أضلاعه الأربعة متساوية وزواياه الأربع قوائم', 'القطران متساويان ومتعامدان وينصفان الزوايا بـ ٤٥°'],
        propsEn: ['All 4 sides equal & all angles = 90°', 'Diagonals equal, perpendicular & bisect angles into 45°'],
        poly: '105,40 225,40 225,160 105,160',
      },
      trapezoid: {
        ar: 'شبه المنحرف',
        en: 'Trapezoid',
        propsAr: ['فيه ضلعان فقط متوازيان (القاعدتان)', 'مجموع الزوايا الداخلة = ٣٦٠°', 'في متساوي الساقين: القطران متساويان وزاويتا القاعدة متساويتان'],
        propsEn: ['Exactly one pair of parallel sides (bases)', 'Interior angle sum = 360°', 'Isosceles trapezoid has equal diagonals & base angles'],
        poly: '115,45 215,45 265,155 65,155',
      },
    };
    const activeInfo = info[quadType];
    const verts = activeInfo.poly.split(' ').map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return { x, y };
    });

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر عائلة الأشكال الرباعية والأقطار' : 'Quadrilaterals & Diagonals Explorer'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowDiagonals((s) => !s);
                primarySFX.playAngleSnap();
              }}
              className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold whitespace-nowrap"
            >
              {showDiagonals ? (isAr ? 'إخفاء الأقطار' : 'Hide Diagonals') : isAr ? 'إظهار الأقطار' : 'Show Diagonals'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['parallelogram', 'rectangle', 'rhombus', 'square', 'trapezoid'] as const).map((qt) => (
              <button
                key={qt}
                type="button"
                onClick={() => {
                  setQuadType(qt);
                  primarySFX.playAngleSnap();
                  primarySFX.speak(isAr ? info[qt].ar : info[qt].en, language);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap ${
                  quadType === qt
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {isAr ? info[qt].ar : info[qt].en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 flex justify-center">
              <svg viewBox="0 0 330 200" className="w-full max-w-sm h-auto">
                <polygon points={activeInfo.poly} fill="#0EA5E9" fillOpacity="0.18" stroke="#0284C7" strokeWidth="3" />
                {showDiagonals && (
                  <>
                    <line x1={verts[0].x} y1={verts[0].y} x2={verts[2].x} y2={verts[2].y} stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 4" />
                    <line x1={verts[1].x} y1={verts[1].y} x2={verts[3].x} y2={verts[3].y} stroke="#EC4899" strokeWidth="2" strokeDasharray="5 4" />
                  </>
                )}
              </svg>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                {isAr ? activeInfo.ar : activeInfo.en}
              </h4>
              <ul className="space-y-2">
                {(isAr ? activeInfo.propsAr : activeInfo.propsEn).map((p, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{formatNum(p, numeralMode)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'polygons') {
    const triCount = polySides - 2;
    const diagsFromOne = polySides - 3;
    const totalDiags = (polySides * (polySides - 3)) / 2;
    const sumAngles = triCount * 180;
    const eachReg = Math.round((sumAngles / polySides) * 10) / 10;
    const cx = 160;
    const cy = 110;
    const r = 82;
    const verts = Array.from({ length: polySides }).map((_, i) => {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / polySides;
      return { x: cx + r * Math.cos(a0), y: cy + r * Math.sin(a0) };
    });

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'مستكشف المضلعات والأقطار (٣ إلى ١٢ ضلعاً)' : 'Polygons & Diagonals Explorer (n = 3..12)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'رسم الأقطار من رأس واحد يقسم المضلع إلى (ن - ٢) مثلثات'
                  : 'Diagonals from one vertex split the polygon into (n - 2) triangles'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 flex justify-center">
              <svg viewBox="0 0 320 220" className="w-full max-w-xs h-auto">
                <polygon
                  points={verts.map((v) => `${v.x},${v.y}`).join(' ')}
                  fill="#8B5CF6"
                  fillOpacity="0.16"
                  stroke="#7C3AED"
                  strokeWidth="3"
                />
                {verts.slice(2, polySides - 1).map((v, i) => (
                  <line
                    key={i}
                    x1={verts[0].x}
                    y1={verts[0].y}
                    x2={v.x}
                    y2={v.y}
                    stroke="#F59E0B"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                ))}
                <circle cx={verts[0].x} cy={verts[0].y} r="5" fill="#F59E0B" />
              </svg>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isAr ? 'عدد الأضلاع (ن)' : 'Sides (n)'}</span>
                  <span className="font-mono-num">{formatNum(polySides, numeralMode)}</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={12}
                  value={polySides}
                  onChange={(e) => {
                    setPolySides(Number(e.target.value));
                    primarySFX.playAngleSnap();
                  }}
                  className="w-full accent-violet-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500">{isAr ? 'أقطار من رأس' : 'Diag / Vertex'}</div>
                  <div className="text-lg font-black text-amber-600 font-mono-num">{formatNum(diagsFromOne, numeralMode)}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500">{isAr ? 'إجمالي الأقطار' : 'Total Diagonals'}</div>
                  <div className="text-lg font-black text-sky-600 font-mono-num">{formatNum(totalDiags, numeralMode)}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500">{isAr ? 'مجموع الزوايا' : 'Angle Sum'}</div>
                  <div className="text-lg font-black text-violet-600 font-mono-num">{formatNum(`${sumAngles}°`, numeralMode)}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500">{isAr ? 'زاوية المنتظم' : 'Regular Angle'}</div>
                  <div className="text-lg font-black text-emerald-600 font-mono-num">{formatNum(`${eachReg}°`, numeralMode)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'congruence') {
    const isCongruent = tri2Scale === 100;
    const cases: Record<typeof congCase, { ar: string; en: string; descAr: string; descEn: string }> = {
      SAS: { ar: 'ضلعان وزاوية محصورة (ض.ز.ض)', en: 'SAS (Side-Angle-Side)', descAr: 'يتطابق المثلثان إذا تطابق ضلعان والزاوية المحصورة بينهما', descEn: 'Two sides and the included angle are equal' },
      ASA: { ar: 'زاويتان وضلع مرسوم بينهما (ز.ض.ز)', en: 'ASA (Angle-Side-Angle)', descAr: 'يتطابق المثلثان إذا تطابقت زاويتان والضلع المرسوم بين رأسيهما', descEn: 'Two angles and the included side are equal' },
      SSS: { ar: 'الأضلاع الثلاثة (ض.ض.ض)', en: 'SSS (Side-Side-Side)', descAr: 'يتطابق المثلثان إذا تطابق كل ضلع مع نظيره', descEn: 'All three pairs of corresponding sides are equal' },
      RHS: { ar: 'وتر وأحد ضلعي القائمة (قائم)', en: 'RHS (Right Hypotenuse-Side)', descAr: 'يتطابق المثلثان القائما الزاوية إذا تطابق وتر وأحد ضلعي القائمة', descEn: 'Right triangles with equal hypotenuse and one leg' },
    };

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap gap-2">
            {(['SAS', 'ASA', 'SSS', 'RHS'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCongCase(c);
                  primarySFX.playAngleSnap();
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap ${
                  congCase === c
                    ? 'bg-sky-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {isAr ? cases[c].ar : cases[c].en}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 flex justify-center">
            <svg viewBox="0 0 420 170" className="w-full max-w-lg h-auto">
              {/* Triangle 1 */}
              <polygon
                points={congCase === 'RHS' ? '40,140 160,140 40,40' : '40,140 170,140 90,40'}
                fill="#0EA5E9"
                fillOpacity="0.18"
                stroke="#0284C7"
                strokeWidth="3"
              />
              <text x="95" y="158" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0284C7">
                {isAr ? '△ أ ب ج' : '△ ABC'}
              </text>

              {/* Triangle 2 scaled */}
              {(() => {
                const s = tri2Scale / 100;
                const p =
                  congCase === 'RHS'
                    ? `235,140 ${235 + 120 * s},140 235,${140 - 100 * s}`
                    : `235,140 ${235 + 130 * s},140 ${235 + 50 * s},${140 - 100 * s}`;
                return (
                  <polygon
                    points={p}
                    fill={isCongruent ? '#10B981' : '#F59E0B'}
                    fillOpacity="0.2"
                    stroke={isCongruent ? '#059669' : '#D97706'}
                    strokeWidth="3"
                  />
                );
              })()}
              <text x="300" y="158" textAnchor="middle" fontSize="12" fontWeight="bold" fill={isCongruent ? '#059669' : '#D97706'}>
                {isAr ? '△ س ص ع' : '△ XYZ'}
              </text>
            </svg>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>{isAr ? 'مقياس المثلث الثاني مقارنة بالأول' : 'Second Triangle Match Scale'}</span>
              <span className="font-mono-num">{formatNum(`${tri2Scale}%`, numeralMode)}</span>
            </div>
            <input
              type="range"
              min={70}
              max={120}
              step={5}
              value={tri2Scale}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTri2Scale(v);
                if (v === 100) primarySFX.playAlgebraLock();
              }}
              className="w-full accent-emerald-600"
            />
          </div>

          <div
            className={`p-3.5 rounded-xl border text-xs font-black flex items-center gap-2 ${
              isCongruent
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 text-amber-800 dark:text-amber-200'
            }`}
          >
            {isCongruent ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>
              {isCongruent
                ? `${isAr ? 'متطابقان! △ أ ب ج ≅ △ س ص ع — ' : 'Congruent! △ABC ≅ △XYZ — '}${isAr ? cases[congCase].descAr : cases[congCase].descEn}`
                : isAr
                ? 'غير متطابقين (متشابهان فقط لاختلاف الأطوال — اضبط المقياس على ١٠٠٪ للتطابق)'
                : 'Not congruent (lengths differ — set scale to 100% for congruence)'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'pythagoras') {
    const effectiveC =
      pythMode === 'theorem'
        ? Math.round(Math.hypot(sideA, sideB) * 100) / 100
        : sideC;
    const sumSq = sideA * sideA + sideB * sideB;
    const cSq = Math.round(effectiveC * effectiveC * 100) / 100;
    const angleType =
      pythMode === 'theorem' || Math.abs(cSq - sumSq) < 0.05
        ? 'right'
        : cSq > sumSq
        ? 'obtuse'
        : 'acute';

    const scalePx = 12;
    const pxA = Math.min(95, sideA * scalePx);
    const pxB = Math.min(125, sideB * scalePx);
    const ox = 150;
    const oy = 175;

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'مختبر نظرية فيثاغورس وعكسها' : 'Pythagorean Theorem & Converse Lab'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'مساحة المربع المنشأ على الوتر = مجموع مساحتي المربعين على ضلعي القائمة'
                  : 'Area of square on hypotenuse = sum of squares on the two legs'}
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  setPythMode('theorem');
                  primarySFX.playAngleSnap();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                  pythMode === 'theorem' ? 'bg-white dark:bg-slate-700 text-sky-600' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isAr ? 'النظرية (قائم)' : 'Theorem'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPythMode('converse');
                  setSideC(Math.round(Math.hypot(sideA, sideB)));
                  primarySFX.playAngleSnap();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                  pythMode === 'converse' ? 'bg-white dark:bg-slate-700 text-indigo-600' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isAr ? 'عكس النظرية' : 'Converse'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 flex justify-center">
              <svg viewBox="0 0 360 280" className="w-full max-w-sm h-auto">
                {/* Square on A (vertical leg) */}
                <rect x={ox - pxA} y={oy - pxA} width={pxA} height={pxA} fill="#0EA5E9" fillOpacity="0.25" stroke="#0284C7" strokeWidth="2" />
                <text x={ox - pxA / 2} y={oy - pxA / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0369A1">
                  {formatNum(`${sideA * sideA}`, numeralMode)}
                </text>

                {/* Square on B (bottom leg) */}
                <rect x={ox} y={oy} width={pxB} height={pxB * 0.65} fill="#10B981" fillOpacity="0.25" stroke="#059669" strokeWidth="2" />
                <text x={ox + pxB / 2} y={oy + (pxB * 0.65) / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#047857">
                  {formatNum(`${sideB * sideB}`, numeralMode)}
                </text>

                {/* Right Triangle */}
                <polygon
                  points={`${ox},${oy} ${ox + pxB},${oy} ${ox},${oy - pxA}`}
                  fill="#F59E0B"
                  fillOpacity="0.22"
                  stroke="#0F172A"
                  strokeWidth="2.5"
                />
                {angleType === 'right' && (
                  <rect x={ox} y={oy - 12} width="12" height="12" fill="none" stroke="#0F172A" strokeWidth="1.8" />
                )}
                <text x={ox + pxB / 2 + 18} y={oy - pxA / 2 - 8} fontSize="12" fontWeight="bold" fill="#B45309">
                  {formatNum(`ج = ${effectiveC}`, numeralMode)}
                </text>
              </svg>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  [3, 4, 5],
                  [5, 12, 13],
                  [6, 8, 10],
                ].map(([pa, pb, pc]) => (
                  <button
                    key={`${pa}-${pb}`}
                    type="button"
                    onClick={() => {
                      setSideA(pa);
                      setSideB(pb);
                      setSideC(pc);
                      primarySFX.playAlgebraLock();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black font-mono-num hover:border-sky-500"
                  >
                    {formatNum(`${pa}, ${pb}, ${pc}`, numeralMode)}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isAr ? 'الضلع أ' : 'Side a'}</span>
                  <span className="font-mono-num">{formatNum(sideA, numeralMode)}</span>
                </div>
                <input type="range" min={2} max={10} value={sideA} onChange={(e) => setSideA(Number(e.target.value))} className="w-full accent-sky-600" />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isAr ? 'الضلع ب' : 'Side b'}</span>
                  <span className="font-mono-num">{formatNum(sideB, numeralMode)}</span>
                </div>
                <input type="range" min={2} max={12} value={sideB} onChange={(e) => setSideB(Number(e.target.value))} className="w-full accent-emerald-600" />
              </div>

              {pythMode === 'converse' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{isAr ? 'أطول ضلع ج' : 'Longest side c'}</span>
                    <span className="font-mono-num">{formatNum(sideC, numeralMode)}</span>
                  </div>
                  <input type="range" min={3} max={16} value={sideC} onChange={(e) => setSideC(Number(e.target.value))} className="w-full accent-amber-500" />
                </div>
              )}

              <div dir="ltr" className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono-num text-sm font-black">
                {formatNum(`${sideA}² + ${sideB}² = ${sumSq}   vs   ${effectiveC}² = ${cSq}`, numeralMode)}
              </div>

              <div
                className={`p-3 rounded-xl border text-xs font-black text-center ${
                  angleType === 'right'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-200'
                    : angleType === 'obtuse'
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 text-amber-800 dark:text-amber-200'
                    : 'bg-sky-50 dark:bg-sky-950/30 border-sky-300 text-sky-800 dark:text-sky-200'
                }`}
              >
                {angleType === 'right'
                  ? isAr
                    ? 'مثلث قائم الزاوية (ج² = أ² + ب²)'
                    : 'Right Triangle (c² = a² + b²)'
                  : angleType === 'obtuse'
                  ? isAr
                    ? 'مثلث منفرج الزاوية (ج² > أ² + ب²)'
                    : 'Obtuse Triangle (c² > a² + b²)'
                  : isAr
                  ? 'مثلث حاد الزوايا (ج² < أ² + ب²)'
                  : 'Acute Triangle (c² < a² + b²)'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'isosceles') {
    const baseAngle = (180 - vertexAngle) / 2;
    const halfBase = 95 * Math.sin(rad(vertexAngle / 2));
    const h = 95 * Math.cos(rad(vertexAngle / 2));
    const topX = 160;
    const topY = 40;
    const leftX = topX - halfBase;
    const rightX = topX + halfBase;
    const baseY = topY + Math.max(55, h);

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر المثلث المتساوي الساقين ومحور التماثل' : 'Isosceles Triangle & Symmetry Axis Lab'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowAxis((s) => !s);
                primarySFX.playAngleSnap();
              }}
              className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold whitespace-nowrap"
            >
              {showAxis ? (isAr ? 'إخفاء محور التماثل' : 'Hide Symmetry Axis') : isAr ? 'إظهار محور التماثل' : 'Show Symmetry Axis'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 flex justify-center">
              <svg viewBox="0 0 320 190" className="w-full max-w-xs h-auto">
                <polygon
                  points={`${topX},${topY} ${leftX},${baseY} ${rightX},${baseY}`}
                  fill="#8B5CF6"
                  fillOpacity="0.18"
                  stroke="#7C3AED"
                  strokeWidth="3"
                />
                {showAxis && (
                  <>
                    <line x1={topX} y1={topY} x2={topX} y2={baseY} stroke="#DC2626" strokeWidth="2.5" strokeDasharray="5 4" />
                    <rect x={topX} y={baseY - 12} width="12" height="12" fill="none" stroke="#DC2626" strokeWidth="1.5" />
                  </>
                )}
                <text x={topX} y={topY - 8} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5B21B6">
                  {formatNum(`${vertexAngle}°`, numeralMode)}
                </text>
                <text x={leftX - 8} y={baseY + 15} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#059669">
                  {formatNum(`${baseAngle}°`, numeralMode)}
                </text>
                <text x={rightX + 8} y={baseY + 15} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#059669">
                  {formatNum(`${baseAngle}°`, numeralMode)}
                </text>
              </svg>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isAr ? 'قياس زاوية الرأس' : 'Vertex Angle'}</span>
                  <span className="font-mono-num">{formatNum(`${vertexAngle}°`, numeralMode)}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={140}
                  step={2}
                  value={vertexAngle}
                  onChange={(e) => setVertexAngle(Number(e.target.value))}
                  className="w-full accent-violet-600"
                />
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold space-y-1">
                <div className="text-emerald-600 font-black">
                  {isAr
                    ? `كل من زاويتي القاعدة = (١٨٠° - ${formatNum(vertexAngle, numeralMode)}°) ÷ ٢ = ${formatNum(baseAngle, numeralMode)}°`
                    : `Each base angle = (180° - ${vertexAngle}°) / 2 = ${baseAngle}°`}
                </div>
                <p className="text-slate-600 dark:text-slate-300">
                  {isAr
                    ? 'المتوسط المرسوم من الرأس ينصف زاوية الرأس ويكون عمودياً على القاعدة (محور تماثل وحيد، أما المتساوي الأضلاع فله ٣ محاور).'
                    : 'The axis from vertex bisects the vertex angle, bisects the base, and is perpendicular to it.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Interactive SVG Triangle (handles 'triangle', 'medians', 'parallel_areas')
  const { A, B, C } = pts;
  const fixedParallelY = 55;
  const effA = variant === 'parallel_areas' ? { x: A.x, y: fixedParallelY } : A;
  const effB = variant === 'parallel_areas' ? { x: 100, y: 175 } : B;
  const effC = variant === 'parallel_areas' ? { x: 260, y: 175 } : C;

  const sideBC = Math.round(dist(effB.x, effB.y, effC.x, effC.y) / 22 * 10) / 10;
  const sideAC = Math.round(dist(effA.x, effA.y, effC.x, effC.y) / 22 * 10) / 10;
  const sideAB = Math.round(dist(effA.x, effA.y, effB.x, effB.y) / 22 * 10) / 10;

  const angleRad = (p1: { x: number; y: number }, vertex: { x: number; y: number }, p2: { x: number; y: number }) => {
    const ux = p1.x - vertex.x;
    const uy = p1.y - vertex.y;
    const vx = p2.x - vertex.x;
    const vy = p2.y - vertex.y;
    const cos = Math.max(-1, Math.min(1, (ux * vx + uy * vy) / ((Math.hypot(ux, uy) * Math.hypot(vx, vy)) || 1)));
    return Math.round(deg(Math.acos(cos)));
  };
  const angA = angleRad(effB, effA, effC);
  const angB = angleRad(effA, effB, effC);
  const angC = Math.max(1, 180 - angA - angB);

  // Medians & Centroid
  const midBC = { x: (effB.x + effC.x) / 2, y: (effB.y + effC.y) / 2 };
  const midAC = { x: (effA.x + effC.x) / 2, y: (effA.y + effC.y) / 2 };
  const midAB = { x: (effA.x + effB.x) / 2, y: (effA.y + effB.y) / 2 };
  const centroid = { x: (effA.x + effB.x + effC.x) / 3, y: (effA.y + effB.y + effC.y) / 3 };
  const lenAM = Math.round((dist(effA.x, effA.y, centroid.x, centroid.y) / 22) * 10) / 10;
  const lenMD = Math.round((dist(centroid.x, centroid.y, midBC.x, midBC.y) / 22) * 10) / 10;

  // Area for parallel_areas
  const areaParallelTri = Math.round(((effC.x - effB.x) * (effB.y - effA.y)) / 2 / 484 * 10) / 10;
  const isValidIneq = ineqA + ineqB > ineqC && ineqA + ineqC > ineqB && ineqB + ineqC > ineqA;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
        <div>
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            {variant === 'medians'
              ? isAr
                ? 'مختبر متوسطات المثلث ونقطة التلاقي (٢ : ١)'
                : 'Medians & Centroid (2 : 1 Ratio) Lab'
              : variant === 'parallel_areas'
              ? isAr
                ? 'مختبر تساوي المساحات بين مستقيمين متوازيين'
                : 'Equal Areas Between Parallel Lines Lab'
              : isAr
              ? 'مختبر المثلث التفاعلي (الزوايا والمتباينة)'
              : 'Interactive Triangle Lab (Angles & Inequality)'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {variant === 'parallel_areas'
              ? isAr
                ? 'حرّك الرأس أ أفقياً على المستقيم ل₁ وشاهد ثبات مساحة المثلث مهما تغير شكله'
                : 'Drag vertex A horizontally along L₁ and watch the area remain invariant'
              : isAr
              ? 'اسحب الرؤوس أ، ب، ج باللمس أو الماوس لملاحظة خصائص المثلث لحظياً'
              : 'Drag vertices A, B, C to observe live geometric relationships'}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 flex justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 380 220"
            className="w-full max-w-lg h-auto touch-none select-none"
            onPointerMove={(e) => moveVertex(e.clientX, e.clientY, variant === 'parallel_areas' ? fixedParallelY : undefined)}
            onPointerUp={() => setDragKey(null)}
          >
            {variant === 'parallel_areas' && (
              <>
                <line x1="20" y1={fixedParallelY} x2="360" y2={fixedParallelY} stroke="#059669" strokeWidth="2.5" strokeDasharray="5 4" />
                <line x1="20" y1="175" x2="360" y2="175" stroke="#059669" strokeWidth="2.5" />
                <text x="28" y={fixedParallelY - 8} fontSize="11" fontWeight="bold" fill="#059669">L₁ ∥ L₂</text>
              </>
            )}

            <polygon
              points={`${effA.x},${effA.y} ${effB.x},${effB.y} ${effC.x},${effC.y}`}
              fill="#0EA5E9"
              fillOpacity="0.16"
              stroke="#0284C7"
              strokeWidth="3"
            />

            {variant === 'medians' && (
              <>
                <line x1={effA.x} y1={effA.y} x2={midBC.x} y2={midBC.y} stroke="#EC4899" strokeWidth="2" />
                <line x1={effB.x} y1={effB.y} x2={midAC.x} y2={midAC.y} stroke="#F59E0B" strokeWidth="2" />
                <line x1={effC.x} y1={effC.y} x2={midAB.x} y2={midAB.y} stroke="#10B981" strokeWidth="2" />
                <circle cx={centroid.x} cy={centroid.y} r="5.5" fill="#DC2626" />
                <text x={centroid.x + 8} y={centroid.y - 6} fontSize="11" fontWeight="bold" fill="#DC2626">
                  {isAr ? 'م' : 'M'}
                </text>
              </>
            )}

            {/* Draggable Vertices */}
            {(
              [
                { k: 'A' as const, p: effA, lbl: isAr ? 'أ' : 'A', draggable: true },
                { k: 'B' as const, p: effB, lbl: isAr ? 'ب' : 'B', draggable: variant !== 'parallel_areas' },
                { k: 'C' as const, p: effC, lbl: isAr ? 'ج' : 'C', draggable: variant !== 'parallel_areas' },
              ]
            ).map((v) => (
              <g
                key={v.k}
                className={v.draggable ? 'cursor-grab active:cursor-grabbing' : ''}
                onPointerDown={(e) => {
                  if (!v.draggable) return;
                  svgRef.current?.setPointerCapture(e.pointerId);
                  setDragKey(v.k);
                }}
              >
                <circle cx={v.p.x} cy={v.p.y} r="9" fill={v.draggable ? '#0284C7' : '#64748B'} stroke="#FFFFFF" strokeWidth="2.5" />
                <text x={v.p.x} y={v.p.y - 13} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0F172A">
                  {v.lbl}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {variant === 'medians' ? (
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-[11px] font-bold text-slate-500">{isAr ? 'أم (من الرأس)' : 'AM (from vertex)'}</div>
              <div className="text-lg font-black text-rose-600 font-mono-num">{formatNum(`${lenAM} cm`, numeralMode)}</div>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-[11px] font-bold text-slate-500">{isAr ? 'م د (من القاعدة)' : 'MD (to base)'}</div>
              <div className="text-lg font-black text-sky-600 font-mono-num">{formatNum(`${lenMD} cm`, numeralMode)}</div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
              <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">{isAr ? 'النسبة أ م : م د' : 'Ratio AM : MD'}</div>
              <div className="text-lg font-black text-emerald-700 dark:text-emerald-300 font-mono-num">{formatNum('2 : 1', numeralMode)}</div>
            </div>
          </div>
        ) : variant === 'parallel_areas' ? (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-center text-xs font-black text-emerald-800 dark:text-emerald-200">
            {isAr
              ? `القاعدة ب ج ثابتة والارتفاع ثابت ⇐ مساحة المثلث تبقى ثابتة = ${formatNum(areaParallelTri, numeralMode)} وحدة مربعة`
              : `Base BC and height h are constant ⟹ Area stays fixed at ${areaParallelTri} sq units`}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] font-bold text-slate-500">{isAr ? '∠أ / أ ب' : '∠A / AB'}</div>
                <div className="text-sm font-black text-sky-600 font-mono-num">{formatNum(`${angA}° · ${sideAB}`, numeralMode)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] font-bold text-slate-500">{isAr ? '∠ب / ب ج' : '∠B / BC'}</div>
                <div className="text-sm font-black text-indigo-600 font-mono-num">{formatNum(`${angB}° · ${sideBC}`, numeralMode)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] font-bold text-slate-500">{isAr ? '∠ج / أ ج' : '∠C / AC'}</div>
                <div className="text-sm font-black text-emerald-600 font-mono-num">{formatNum(`${angC}° · ${sideAC}`, numeralMode)}</div>
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3.5 space-y-2">
              <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                {isAr ? 'مختبر متباينة المثلث (مجموع أي ضلعين > الضلع الثالث):' : 'Triangle Inequality Tester (sum of any 2 sides > 3rd side):'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { val: ineqA, set: setIneqA, lbl: 'a' },
                  { val: ineqB, set: setIneqB, lbl: 'b' },
                  { val: ineqC, set: setIneqC, lbl: 'c' },
                ].map((s) => (
                  <div key={s.lbl} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold font-mono-num">
                      <span>{s.lbl}</span>
                      <span>{formatNum(s.val, numeralMode)}</span>
                    </div>
                    <input type="range" min={1} max={15} value={s.val} onChange={(e) => s.set(Number(e.target.value))} className="w-full accent-sky-600" />
                  </div>
                ))}
              </div>
              <div className={`text-xs font-black ${isValidIneq ? 'text-emerald-600' : 'text-rose-600'}`}>
                {isValidIneq
                  ? isAr
                    ? `الأطوال (${formatNum(`${ineqA}, ${ineqB}, ${ineqC}`, numeralMode)}) تصلح لتكوين مثلث!`
                    : `Sides (${ineqA}, ${ineqB}, ${ineqC}) CAN form a valid triangle!`
                  : isAr
                  ? `الأطوال (${formatNum(`${ineqA}, ${ineqB}, ${ineqC}`, numeralMode)}) لا تصلح لتكوين مثلث!`
                  : `Sides (${ineqA}, ${ineqB}, ${ineqC}) CANNOT close into a triangle!`}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
