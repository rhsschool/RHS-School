import React, { useEffect, useState } from 'react';
import { BarChart3, LineChart, Scale, Thermometer } from 'lucide-react';
import { formatNum } from '../../utils/numerals';
import { PrimaryLabProps } from './primaryLabsA';
import { primarySFX } from './soundFX';

/* ============================================================================
 * 1. RATIONAL NUMBER LINE, SEA-LEVEL & ABSOLUTE VALUE LAB (Grade 6 U2)
 * ============================================================================ */
export const RationalNumberLineLab: React.FC<PrimaryLabProps> = ({
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const [valA, setValA] = useState<number>(-4.5);
  const [valB, setValB] = useState<number>(3);
  const [showAbs, setShowAbs] = useState<boolean>(true);

  useEffect(() => {
    setValA(-4.5);
    setValB(3);
    setShowAbs(true);
  }, [resetSignal]);

  const toPct = (v: number) => ((v + 10) / 20) * 100;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Thermometer className="w-5 h-5 text-sky-600 shrink-0" />
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr
                ? 'خط الأعداد النسبية · مستوى سطح البحر · القيمة المطلقة |x|'
                : 'Rational Number Line · Elevation/Thermometer · Absolute Value |x|'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? 'حرّك النقطتين A و B لاستكشاف الأعداد السالبة والمعكوس الجمعي والمسافة من الصفر'
                : 'Slide points A & B to explore negative numbers, opposites, and distance from 0'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            primarySFX.playRulerSlide();
            setShowAbs((s) => !s);
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-black ${
            showAbs ? 'bg-amber-500 text-white' : 'bg-white dark:bg-slate-800 border'
          }`}
        >
          {isAr ? 'فرجار القيمة المطلقة |x|' : 'Absolute Value Caliper |x|'}
        </button>
      </div>

      {/* Horizontal Number Line (-10 to +10) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div dir="ltr" className="relative h-28 flex items-center">
          <div className="w-full h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full relative">
            {/* Absolute value caliper bar for A */}
            {showAbs && (
              <div
                style={{
                  left: `${Math.min(toPct(0), toPct(valA))}%`,
                  width: `${Math.abs(toPct(valA) - toPct(0))}%`,
                }}
                className="absolute -top-3 h-2 rounded-full bg-amber-400 transition-all"
              />
            )}
            {/* Ticks -10..10 */}
            {Array.from({ length: 21 }, (_, i) => i - 10).map((n) => (
              <div
                key={n}
                style={{ left: `${toPct(n)}%` }}
                className="absolute -top-2 -translate-x-1/2 flex flex-col items-center"
              >
                <div className={`w-0.5 ${n === 0 ? 'h-7 bg-rose-500' : 'h-4 bg-slate-500'}`} />
                <span className={`text-[10px] font-mono-num mt-1 ${n === 0 ? 'font-black text-rose-600' : 'text-slate-500'}`}>
                  {formatNum(n, numeralMode)}
                </span>
              </div>
            ))}
            {/* Point A */}
            <div
              style={{ left: `${toPct(valA)}%` }}
              className="absolute -top-8 -translate-x-1/2 px-2 py-0.5 rounded-full bg-sky-600 text-white text-xs font-black font-mono-num shadow-sm transition-all"
            >
              A: {formatNum(valA, numeralMode)}
            </div>
            {/* Point B */}
            <div
              style={{ left: `${toPct(valB)}%` }}
              className="absolute top-8 -translate-x-1/2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-black font-mono-num shadow-sm transition-all"
            >
              B: {formatNum(valB, numeralMode)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-xs font-black flex items-center justify-between gap-2">
            <span className="text-sky-600">A = {formatNum(valA, numeralMode)}</span>
            <input
              type="range"
              min={-10}
              max={10}
              step={0.5}
              value={valA}
              onChange={(e) => {
                primarySFX.playRulerSlide();
                setValA(Number(e.target.value));
              }}
              className="w-40 accent-sky-600"
            />
          </label>
          <label className="text-xs font-black flex items-center justify-between gap-2">
            <span className="text-emerald-600">B = {formatNum(valB, numeralMode)}</span>
            <input
              type="range"
              min={-10}
              max={10}
              step={0.5}
              value={valB}
              onChange={(e) => {
                primarySFX.playRulerSlide();
                setValB(Number(e.target.value));
              }}
              className="w-40 accent-emerald-600"
            />
          </label>
        </div>

        <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center font-mono-num text-xs font-black">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border">
            {formatNum(`${valA} ${valA > valB ? '>' : valA < valB ? '<' : '='} ${valB}`, numeralMode)}
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-700 dark:text-amber-300">
            |{formatNum(valA, numeralMode)}| = {formatNum(Math.abs(valA), numeralMode)}
          </div>
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 text-sky-700 dark:text-sky-300">
            {isAr ? 'المعكوس لـ A:' : 'Opposite(A):'} {formatNum(-valA, numeralMode)}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. ALGEBRA BALANCE SCALE & INEQUALITY GRAPHER (Grade 6 U4)
 * ============================================================================ */
export const AlgebraBalanceAndInequalityLab: React.FC<
  PrimaryLabProps & { mode?: 'scale' | 'inequality' }
> = ({ mode = 'scale', language, numeralMode, resetSignal }) => {
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<'scale' | 'inequality'>(mode);

  // Scale Equation: x + leftUnits = rightUnits  (target solution x = 4)
  const [trueX] = useState<number>(4);
  const [leftUnits, setLeftUnits] = useState<number>(3);
  const [rightUnits, setRightUnits] = useState<number>(7);

  // Inequality Grapher
  const [op, setOp] = useState<'<' | '>' | '<=' | '>='>('>=');
  const [bound, setBound] = useState<number>(2);
  const [testPt, setTestPt] = useState<number>(4);

  useEffect(() => {
    setActiveTab(mode);
    setLeftUnits(3);
    setRightUnits(7);
    setOp('>=');
    setBound(2);
    setTestPt(4);
  }, [resetSignal, mode]);

  const leftWeight = trueX + leftUnits;
  const rightWeight = rightUnits;
  const isBalanced = leftWeight === rightWeight;
  const isSolved = isBalanced && leftUnits === 0;
  const tilt = Math.max(-14, Math.min(14, (rightWeight - leftWeight) * 2.2));

  const satisfies =
    op === '<'
      ? testPt < bound
      : op === '>'
      ? testPt > bound
      : op === '<='
      ? testPt <= bound
      : testPt >= bound;
  const isClosedDot = op === '<=' || op === '>=';
  const pointsRight = op === '>' || op === '>=';
  const pct = (v: number) => ((v + 8) / 16) * 100;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-violet-50/80 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-violet-600 shrink-0" />
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {activeTab === 'scale'
                ? isAr
                  ? 'الميزان الجبري الفيزيائي لحل المعادلات (x + 3 = 7)'
                  : 'Physics Algebra Balance Scale (Solve Equations)'
                : isAr
                ? 'راسم المتباينات على خط الأعداد (< · > · ≤ · ≥)'
                : 'Interactive Inequality Ray Grapher'}
            </h3>
          </div>
        </div>
        <div className="flex gap-1 p-1 rounded-xl bg-white dark:bg-slate-800 border">
          <button
            type="button"
            onClick={() => {
              primarySFX.playScaleSettle();
              setActiveTab('scale');
            }}
            className={`px-3 py-1 rounded-lg text-xs font-black ${activeTab === 'scale' ? 'bg-violet-600 text-white' : ''}`}
          >
            {isAr ? 'ميزان المعادلات' : 'Balance Scale'}
          </button>
          <button
            type="button"
            onClick={() => {
              primarySFX.playRulerSlide();
              setActiveTab('inequality');
            }}
            className={`px-3 py-1 rounded-lg text-xs font-black ${activeTab === 'inequality' ? 'bg-violet-600 text-white' : ''}`}
          >
            {isAr ? 'المتباينات' : 'Inequalities'}
          </button>
        </div>
      </div>

      {activeTab === 'scale' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5 text-center">
          <div dir="ltr" className="text-2xl font-black font-mono-num text-violet-600">
            {leftUnits > 0 ? formatNum(`x + ${leftUnits} = ${rightUnits}`, numeralMode) : formatNum(`x = ${rightUnits}`, numeralMode)}
          </div>

          <div className="flex flex-col items-center">
            <div
              style={{ transform: `rotate(${tilt}deg)` }}
              className="w-full max-w-md flex items-end justify-between border-b-4 border-slate-700 dark:border-slate-300 pb-3 transition-transform duration-500"
            >
              {/* Left Pan */}
              <div className="px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/40 border-2 border-sky-400 min-w-[130px] flex flex-wrap items-center justify-center gap-1">
                <span className="px-2.5 py-1 rounded-lg bg-violet-600 text-white font-black text-sm">x</span>
                {Array.from({ length: leftUnits }).map((_, i) => (
                  <span key={i} className="w-5 h-5 rounded bg-amber-400 border border-amber-700 text-[10px] font-black flex items-center justify-center">
                    1
                  </span>
                ))}
              </div>

              {/* Right Pan */}
              <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-400 min-w-[130px] flex flex-wrap items-center justify-center gap-1">
                {Array.from({ length: rightUnits }).map((_, i) => (
                  <span key={i} className="w-5 h-5 rounded bg-amber-400 border border-amber-700 text-[10px] font-black flex items-center justify-center">
                    1
                  </span>
                ))}
              </div>
            </div>
            <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-b-[22px] border-b-slate-700 dark:border-b-slate-300" />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (leftUnits > 0 && rightUnits > 0) {
                  const nextL = leftUnits - 1;
                  const nextR = rightUnits - 1;
                  setLeftUnits(nextL);
                  setRightUnits(nextR);
                  if (nextL === 0) primarySFX.playScaleSettle();
                  else primarySFX.playScaleCreak(0);
                }
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black"
            >
              {isAr ? 'اطرح ١ من الكفتين معاً (−1)' : 'Subtract 1 from BOTH Pans (−1)'}
            </button>
            <button
              type="button"
              onClick={() => {
                primarySFX.playScaleCreak(1);
                setLeftUnits(3);
                setRightUnits(7);
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black"
            >
              {isAr ? 'إعادة المعادلة' : 'Reset Equation'}
            </button>
          </div>

          {isSolved && (
            <div className="text-sm font-black text-emerald-600">
              {isAr
                ? `🎉 ممتاز! الميزان متزن تماماً وحصلنا على الحل: x = ${formatNum(rightUnits, numeralMode)}`
                : `🎉 Balanced & Solved! x = ${rightUnits}`}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-xl font-black">x</span>
            {(['<', '<=', '>', '>='] as const).map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  primarySFX.playBlockSnap();
                  setOp(sym);
                }}
                className={`px-3 py-1.5 rounded-xl text-sm font-black ${
                  op === sym ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                {sym === '<=' ? '≤' : sym === '>=' ? '≥' : sym}
              </button>
            ))}
            <input
              type="number"
              min={-6}
              max={6}
              value={bound}
              onChange={(e) => {
                primarySFX.playRulerSlide();
                setBound(Math.max(-6, Math.min(6, Number(e.target.value) || 0)));
              }}
              className="w-16 px-2 py-1 rounded-xl border text-center font-black font-mono-num"
            />
          </div>

          {/* Ray Line (-8 to +8) */}
          <div dir="ltr" className="relative h-20 flex items-center">
            <div className="w-full h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full relative">
              <div
                style={{
                  left: pointsRight ? `${pct(bound)}%` : '0%',
                  width: pointsRight ? `${100 - pct(bound)}%` : `${pct(bound)}%`,
                }}
                className="absolute top-0 h-1.5 bg-sky-500 transition-all"
              />
              {/* Boundary Dot */}
              <div
                style={{ left: `${pct(bound)}%` }}
                className={`absolute -top-2 -translate-x-1/2 w-5 h-5 rounded-full border-4 border-sky-600 transition-all ${
                  isClosedDot ? 'bg-sky-600' : 'bg-white dark:bg-slate-900'
                }`}
              />
              {/* Test Point */}
              <div
                style={{ left: `${pct(testPt)}%` }}
                className={`absolute -top-8 -translate-x-1/2 px-2 py-0.5 rounded-full text-[11px] font-black text-white ${
                  satisfies ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              >
                {formatNum(testPt, numeralMode)} {satisfies ? '✓' : '✗'}
              </div>
              {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((n) => (
                <div
                  key={n}
                  style={{ left: `${pct(n)}%` }}
                  className="absolute top-3 -translate-x-1/2 text-[10px] font-mono-num font-bold text-slate-500"
                >
                  {formatNum(n, numeralMode)}
                </div>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-center gap-3 text-xs font-black">
            <span>{isAr ? 'نقطة اختبار:' : 'Test Value:'} {formatNum(testPt, numeralMode)}</span>
            <input
              type="range"
              min={-7}
              max={7}
              value={testPt}
              onChange={(e) => {
                primarySFX.playRulerSlide();
                setTestPt(Number(e.target.value));
              }}
              className="w-44 accent-sky-600"
            />
          </label>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. COORDINATE FUNCTION LAB (Grade 6 U5)
 * ============================================================================ */
export const CoordinateFunctionLab: React.FC<PrimaryLabProps> = ({
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const RULES = [
    { id: 'r1', label: 'y = x + 2', fn: (x: number) => x + 2 },
    { id: 'r2', label: 'y = 2x', fn: (x: number) => 2 * x },
    { id: 'r3', label: 'y = 2x + 1', fn: (x: number) => 2 * x + 1 },
  ];
  const [ruleIdx, setRuleIdx] = useState<number>(0);
  const [xValues, setXValues] = useState<number[]>([0, 1, 2, 3, 4]);

  useEffect(() => {
    setRuleIdx(0);
    setXValues([0, 1, 2, 3, 4]);
  }, [resetSignal]);

  const activeRule = RULES[ruleIdx % RULES.length];
  const points = xValues.map((x) => ({ x, y: activeRule.fn(x) }));

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'المتغير التابع والمستقل والتمثيل على المستوى الإحداثي' : 'Dependent/Independent Variables & Coordinate Grapher'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'اختر القاعدة الرياضية وشاهد الجدول والتمثيل البياني للأزواج المرتبة (x, y)' : 'Choose an equation rule to populate the table and plot (x, y) pairs'}
            </p>
          </div>
        </div>
        <div className="flex gap-1.5">
          {RULES.map((r, idx) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                primarySFX.playStepChime(idx);
                setRuleIdx(idx);
              }}
              dir="ltr"
              className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono-num ${
                ruleIdx === idx ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Table */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <table dir="ltr" className="w-full text-center font-mono-num text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                <th className="py-2">{isAr ? 'المستقل (x)' : 'Independent (x)'}</th>
                <th className="py-2">{isAr ? 'التابع (y)' : 'Dependent (y)'}</th>
                <th className="py-2">(x, y)</th>
              </tr>
            </thead>
            <tbody>
              {points.map((pt) => (
                <tr key={pt.x} className="border-b border-slate-100 dark:border-slate-800 font-black">
                  <td className="py-2 text-sky-600">{formatNum(pt.x, numeralMode)}</td>
                  <td className="py-2 text-emerald-600">{formatNum(pt.y, numeralMode)}</td>
                  <td className="py-2 text-indigo-600">({formatNum(pt.x, numeralMode)}, {formatNum(pt.y, numeralMode)})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* SVG Quadrant I Plot */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex justify-center">
          <svg viewBox="0 0 220 220" className="w-60 h-60">
            {/* Grid Lines */}
            {Array.from({ length: 11 }).map((_, i) => {
              const p = 25 + i * 17;
              return (
                <g key={i}>
                  <line x1="25" y1={195 - i * 17} x2="195" y2={195 - i * 17} stroke="#E2E8F0" strokeWidth="1" />
                  <line x1={p} y1="25" x2={p} y2="195" stroke="#E2E8F0" strokeWidth="1" />
                </g>
              );
            })}
            {/* Axes */}
            <line x1="25" y1="195" x2="202" y2="195" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="25" y1="195" x2="25" y2="18" stroke="#0F172A" strokeWidth="2.5" />

            {/* Connecting Line */}
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              points={points.map((pt) => `${25 + pt.x * 34},${195 - pt.y * 17}`).join(' ')}
            />
            {/* Points */}
            {points.map((pt) => (
              <circle
                key={pt.x}
                cx={25 + pt.x * 34}
                cy={195 - pt.y * 17}
                r="5"
                fill="#0284C7"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. STATISTICS: TALLY/SCALED GRAPH (G2), LINE PLOT (G3), HISTOGRAM & BOX PLOT (G6 U6)
 * ============================================================================ */
export const StatisticsHistogramBoxLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'histogram_box_g6';

  const [scaleMult, setScaleMult] = useState<1 | 2 | 5 | 10>(2);
  const [counts, setCounts] = useState<number[]>([3, 5, 2, 4]);
  const [linePlotDots, setLinePlotDots] = useState<number[]>([2, 4, 3, 1, 2]);
  const [q1, setQ1] = useState<number>(30);
  const [median, setMedian] = useState<number>(50);
  const [q3, setQ3] = useState<number>(75);

  useEffect(() => {
    setScaleMult(2);
    setCounts([3, 5, 2, 4]);
    setLinePlotDots([2, 4, 3, 1, 2]);
    setQ1(30);
    setMedian(50);
    setQ3(75);
  }, [resetSignal, variant]);

  if (variant === 'tally_scaled_g2') {
    const labels = [
      { ar: 'تفاح 🍎', en: 'Apples 🍎' },
      { ar: 'موز 🍌', en: 'Bananas 🍌' },
      { ar: 'عنب 🍇', en: 'Grapes 🍇' },
      { ar: 'برتقال 🍊', en: 'Oranges 🍊' },
    ];
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر جدول العلامات والرسم البياني بمقياس (١، ٢، ٥، ١٠)' : 'Tally Marks & Scaled Bar Graph Lab'}
            </h3>
          </div>
          <div className="flex gap-1.5">
            {([1, 2, 5, 10] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => {
                  primarySFX.playBlockSnap();
                  setScaleMult(sc);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-black font-mono-num ${
                  scaleMult === sc ? 'bg-sky-600 text-white' : 'bg-white dark:bg-slate-800 border'
                }`}
              >
                {isAr ? `المقياس ×${formatNum(sc, numeralMode)}` : `Scale ×${sc}`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {labels.map((lb, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-center space-y-2">
              <div className="text-sm font-black">{isAr ? lb.ar : lb.en}</div>
              <div className="h-28 flex items-end justify-center">
                <div
                  style={{ height: `${Math.min(100, counts[idx] * 14)}%` }}
                  className="w-12 rounded-t-xl bg-sky-500 transition-all"
                />
              </div>
              <div className="text-lg font-black font-mono-num text-sky-600">
                {formatNum(counts[idx] * scaleMult, numeralMode)}
              </div>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    primarySFX.playBlockSnap();
                    setCounts((arr) => arr.map((v, i) => (i === idx ? Math.max(1, v - 1) : v)));
                  }}
                  className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-black"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => {
                    primarySFX.playBlockSnap(2);
                    setCounts((arr) => arr.map((v, i) => (i === idx ? Math.min(7, v + 1) : v)));
                  }}
                  className="px-2 py-0.5 rounded bg-sky-600 text-white font-black"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'line_plot_g3') {
    const vals = [10, 11, 12, 13, 14];
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'مختبر مخطط النقاط (Line Plot) التفاعلي' : 'Interactive Line Plot (✕) Lab'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isAr ? 'اضغط على + أو − لإضافة علامات ✕ فوق كل قيمة' : 'Tap + or − to plot ✕ markers above each value'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
          <div className="grid grid-cols-5 gap-3 text-center">
            {vals.map((val, idx) => (
              <div key={val} className="flex flex-col items-center justify-end space-y-2">
                <div className="min-h-[120px] flex flex-col-reverse items-center justify-start gap-1">
                  {Array.from({ length: linePlotDots[idx] }).map((_, c) => (
                    <span key={c} className="text-xl font-black text-indigo-600 leading-none">
                      ✕
                    </span>
                  ))}
                </div>
                <div className="w-full border-t-2 border-slate-800 dark:border-slate-200 pt-1 text-sm font-black font-mono-num">
                  {formatNum(val, numeralMode)}
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      primarySFX.playBlockSnap();
                      setLinePlotDots((d) => d.map((x, i) => (i === idx ? Math.max(0, x - 1) : x)));
                    }}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-black"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      primarySFX.playBlockSnap(2);
                      setLinePlotDots((d) => d.map((x, i) => (i === idx ? Math.min(6, x + 1) : x)));
                    }}
                    className="px-2 py-0.5 rounded bg-indigo-600 text-white text-xs font-black"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- Grade 6 U6: Histogram & Box Plot ---
  const minVal = 10;
  const maxVal = 95;
  const iqr = Math.max(0, q3 - q1);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-violet-50/80 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-violet-600 shrink-0" />
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'مختبر المدرج التكراري ومخطط الصندوق (Box Plot & 5-Number Summary)' : 'Histogram & Box Plot (5-Number Summary & IQR)'}
          </h3>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5">
        {/* Box Plot SVG */}
        <div dir="ltr" className="relative h-24">
          <svg viewBox="0 0 100 30" className="w-full h-24 overflow-visible">
            <line x1={minVal} y1="15" x2={q1} y2="15" stroke="#64748B" strokeWidth="1.5" />
            <line x1={q3} y1="15" x2={maxVal} y2="15" stroke="#64748B" strokeWidth="1.5" />
            <line x1={minVal} y1="8" x2={minVal} y2="22" stroke="#0F172A" strokeWidth="1.5" />
            <line x1={maxVal} y1="8" x2={maxVal} y2="22" stroke="#0F172A" strokeWidth="1.5" />
            <rect
              x={q1}
              y="6"
              width={Math.max(2, q3 - q1)}
              height="18"
              fill="#8B5CF6"
              fillOpacity="0.28"
              stroke="#6D28D9"
              strokeWidth="1.5"
              rx="1.5"
            />
            <line x1={median} y1="6" x2={median} y2="24" stroke="#EF4444" strokeWidth="2" />
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-black">
          <label className="flex items-center justify-between gap-2">
            <span>Q1 = {formatNum(q1, numeralMode)}</span>
            <input
              type="range"
              min={15}
              max={median - 5}
              value={q1}
              onChange={(e) => {
                primarySFX.playRulerSlide();
                setQ1(Number(e.target.value));
              }}
              className="w-28 accent-violet-600"
            />
          </label>
          <label className="flex items-center justify-between gap-2">
            <span className="text-rose-600">{isAr ? 'الوسيط' : 'Median'} = {formatNum(median, numeralMode)}</span>
            <input
              type="range"
              min={q1 + 5}
              max={q3 - 5}
              value={median}
              onChange={(e) => {
                primarySFX.playRulerSlide();
                setMedian(Number(e.target.value));
              }}
              className="w-28 accent-rose-600"
            />
          </label>
          <label className="flex items-center justify-between gap-2">
            <span>Q3 = {formatNum(q3, numeralMode)}</span>
            <input
              type="range"
              min={median + 5}
              max={90}
              value={q3}
              onChange={(e) => {
                primarySFX.playRulerSlide();
                setQ3(Number(e.target.value));
              }}
              className="w-28 accent-violet-600"
            />
          </label>
        </div>

        <div dir="ltr" className="text-center text-xs font-black font-mono-num text-violet-700 dark:text-violet-300">
          {formatNum(
            `Min=${minVal} | Q1=${q1} | Median=${median} | Q3=${q3} | Max=${maxVal} | IQR (Q3−Q1)=${iqr}`,
            numeralMode
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. DATA BALANCE BEAM: MEAN FULCRUM, OUTLIER PULL, MODE & RANGE (Grade 6 U7)
 * ============================================================================ */
export const DataBalanceBeamLab: React.FC<PrimaryLabProps> = ({
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const [dataPoints, setDataPoints] = useState<number[]>([2, 4, 4, 6, 9]);
  const [outlier, setOutlier] = useState<number>(9);

  useEffect(() => {
    setDataPoints([2, 4, 4, 6, 9]);
    setOutlier(9);
  }, [resetSignal]);

  const activeData = [...dataPoints.slice(0, 4), outlier];
  const sorted = [...activeData].sort((a, b) => a - b);
  const sum = activeData.reduce((s, v) => s + v, 0);
  const mean = (sum / activeData.length).toFixed(2);
  const median = sorted[2];
  const range = sorted[sorted.length - 1] - sorted[0];

  // Mode
  const freq: Record<number, number> = {};
  activeData.forEach((v) => {
    freq[v] = (freq[v] || 0) + 1;
  });
  const modeEntry = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];

  const fulcrumPct = ((Number(mean) - 1) / 11) * 100;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
        <h3 className="text-sm font-black text-slate-900 dark:text-white">
          {isAr
            ? 'نقطة اتزان الوسط الحسابي وتأثير القيمة المتطرفة (Outlier Pull)'
            : 'Mean Balance Point Fulcrum & Outlier Pull Explorer'}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {isAr
            ? 'اسحب القيمة المتطرفة وشاهد كيف تسحب الوسط الحسابي نحوها بينما يبقى الوسيط ثابتاً!'
            : 'Slide the outlier and watch how it pulls the Mean while the Median stays resistant!'}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5">
        {/* Balance Beam */}
        <div dir="ltr" className="relative pt-10 pb-8">
          <div className="w-full h-2 rounded-full bg-slate-700 dark:bg-slate-300 relative">
            {/* Blocks sitting on beam */}
            {activeData.map((val, idx) => (
              <div
                key={idx}
                style={{ left: `${((val - 1) / 11) * 100}%` }}
                className={`absolute -top-8 -translate-x-1/2 w-6 h-6 rounded-md text-white text-xs font-black font-mono-num flex items-center justify-center shadow ${
                  idx === 4 ? 'bg-rose-500 ring-2 ring-rose-300' : 'bg-sky-500'
                }`}
              >
                {formatNum(val, numeralMode)}
              </div>
            ))}
          </div>

          {/* Mean Fulcrum Triangle */}
          <div
            style={{ left: `${Math.max(5, Math.min(95, fulcrumPct))}%` }}
            className="absolute bottom-0 -translate-x-1/2 flex flex-col items-center transition-all duration-300"
          >
            <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[16px] border-b-amber-500" />
            <span className="text-[11px] font-black font-mono-num text-amber-600 whitespace-nowrap">
              {isAr ? 'الوسط' : 'Mean'}: {formatNum(mean, numeralMode)}
            </span>
          </div>
        </div>

        <label className="flex items-center justify-center gap-3 text-xs font-black">
          <span className="text-rose-600">{isAr ? 'تحريك القيمة المتطرفة:' : 'Drag Outlier:'} {formatNum(outlier, numeralMode)}</span>
          <input
            type="range"
            min={1}
            max={12}
            value={outlier}
            onChange={(e) => {
              primarySFX.playScaleCreak(Number(e.target.value));
              setOutlier(Number(e.target.value));
            }}
            className="w-48 accent-rose-600"
          />
        </label>

        <div dir="ltr" className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono-num">
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200">
            <div className="text-[10px] font-bold text-slate-500">{isAr ? 'الوسط الحسابي' : 'Mean'}</div>
            <div className="text-base font-black text-amber-600">{formatNum(mean, numeralMode)}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200">
            <div className="text-[10px] font-bold text-slate-500">{isAr ? 'الوسيط' : 'Median'}</div>
            <div className="text-base font-black text-emerald-600">{formatNum(median, numeralMode)}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200">
            <div className="text-[10px] font-bold text-slate-500">{isAr ? 'المنوال' : 'Mode'}</div>
            <div className="text-base font-black text-sky-600">{formatNum(modeEntry?.[0] || '-', numeralMode)}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200">
            <div className="text-[10px] font-bold text-slate-500">{isAr ? 'المدى' : 'Range'}</div>
            <div className="text-base font-black text-violet-600">{formatNum(range, numeralMode)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
