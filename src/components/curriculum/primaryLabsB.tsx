import React, { useEffect, useState } from 'react';
import { Divide, Grid, Layers, Sparkles } from 'lucide-react';
import { formatNum } from '../../utils/numerals';
import { PrimaryLabProps } from './primaryLabsA';
import { primarySFX } from './soundFX';

/* ============================================================================
 * 1. AREA MODEL, PERIMETER/AREA, LONG DIVISION & ORDER OF OPS LAB
 * ============================================================================ */
export const AreaModelAndOpsLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'area_model_mult_div';

  // Array / Perimeter Builder
  const [rows, setRows] = useState<number>(config.defaultA ?? 4);
  const [cols, setCols] = useState<number>(config.defaultB ?? 6);
  const [showComposite, setShowComposite] = useState<boolean>(false);

  // Area Model Multiplication / Long Division
  const [multA, setMultA] = useState<number>(34);
  const [multB, setMultB] = useState<number>(26);
  const [subMode, setSubMode] = useState<'area' | 'long_div'>(
    variant === 'long_div' ? 'long_div' : 'area'
  );
  const [dividend, setDividend] = useState<number>(852);
  const [divisor, setDivisor] = useState<number>(4);
  const [divStep, setDivStep] = useState<number>(3);

  // Multiplicative Comparison & Zero Machine
  const [baseUnit, setBaseUnit] = useState<number>(4);
  const [multiplier, setMultiplier] = useState<number>(3);
  const [zeroPow, setZeroPow] = useState<10 | 100 | 1000>(100);

  // Order of Operations Step Highlighter
  const OPS_CASES = [
    {
      expr: '2 + 3 × (4 + 2)',
      hasExp: false,
      steps: [
        { descAr: '١) احسب داخل الأقواس: (4 + 2) = 6', descEn: '1) Parentheses: (4 + 2) = 6', result: '2 + 3 × 6' },
        { descAr: '٢) نفّذ الضرب: 3 × 6 = 18', descEn: '2) Multiply: 3 × 6 = 18', result: '2 + 18' },
        { descAr: '٣) نفّذ الجمع: 2 + 18 = 20', descEn: '3) Add: 2 + 18 = 20', result: '20' },
      ],
    },
    {
      expr: '20 − 2³ + 4 × 3',
      hasExp: true,
      steps: [
        { descAr: '١) احسب الأسس أولاً: 2³ = 8', descEn: '1) Exponents first: 2³ = 8', result: '20 − 8 + 4 × 3' },
        { descAr: '٢) نفّذ الضرب: 4 × 3 = 12', descEn: '2) Multiply: 4 × 3 = 12', result: '20 − 8 + 12' },
        { descAr: '٣) من اليسار لليمين: 20 − 8 = 12 ثم 12 + 12 = 24', descEn: '3) Left-to-right: 12 + 12 = 24', result: '24' },
      ],
    },
    {
      expr: '(18 − 6) ÷ 3 + 5',
      hasExp: false,
      steps: [
        { descAr: '١) الأقواس أولاً: (18 − 6) = 12', descEn: '1) Parentheses: (18 − 6) = 12', result: '12 ÷ 3 + 5' },
        { descAr: '٢) القسمة قبل الجمع: 12 ÷ 3 = 4', descEn: '2) Divide before Add: 12 ÷ 3 = 4', result: '4 + 5' },
        { descAr: '٣) الجمع أخيراً: 4 + 5 = 9', descEn: '3) Add last: 4 + 5 = 9', result: '9' },
      ],
    },
  ];
  const [opsIdx, setOpsIdx] = useState<number>(0);
  const [opsStep, setOpsStep] = useState<number>(0);

  useEffect(() => {
    setRows(config.defaultA ?? 4);
    setCols(config.defaultB ?? 6);
    setShowComposite(false);
    setMultA(34);
    setMultB(26);
    setSubMode(variant === 'long_div' ? 'long_div' : 'area');
    setDividend(852);
    setDivisor(4);
    setDivStep(3);
    setBaseUnit(4);
    setMultiplier(3);
    setZeroPow(100);
    setOpsIdx(0);
    setOpsStep(0);
  }, [resetSignal, variant, config.defaultA, config.defaultB]);

  // --- Array Builder (Grade 3 Ch1) ---
  if (variant === 'array_builder') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر المصفوفات وخاصية الإبدال في الضرب' : 'Interactive Multiplication Array & Commutative Explorer'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? 'حرّك عدد الصفوف والأعمدة وشاهد تساوي ناتج الضرب عند التبديل'
                : 'Adjust rows & columns and flip them to verify a × b = b × a'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              primarySFX.playBlockSnap(2);
              setRows(cols);
              setCols(rows);
            }}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black"
          >
            {isAr ? 'اقلب المصفوفة (تبديل)' : 'Flip Array (Swap)'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex flex-col items-center justify-center min-h-[200px]">
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: rows * cols }).map((_, i) => (
                <div
                  key={i}
                  onClick={() => primarySFX.playBlockSnap(i % 5)}
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-sky-500 border border-sky-700 shadow-xs cursor-pointer hover:scale-110 transition-transform"
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
              <label className="flex items-center justify-between text-xs font-black">
                <span>{isAr ? 'عدد الصفوف:' : 'Rows:'} {formatNum(rows, numeralMode)}</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={rows}
                  onChange={(e) => {
                    primarySFX.playBlockSnap(1);
                    setRows(Number(e.target.value));
                  }}
                  className="w-40 accent-sky-600"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-black">
                <span>{isAr ? 'عدد الأعمدة:' : 'Columns:'} {formatNum(cols, numeralMode)}</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={cols}
                  onChange={(e) => {
                    primarySFX.playBlockSnap(2);
                    setCols(Number(e.target.value));
                  }}
                  className="w-40 accent-indigo-600"
                />
              </label>
            </div>

            <div dir="ltr" className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 text-center">
              <div className="text-2xl font-black font-mono-num text-emerald-700 dark:text-emerald-300">
                {formatNum(`${rows} × ${cols} = ${cols} × ${rows} = ${rows * cols}`, numeralMode)}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Perimeter, Area & Composite Shapes (Grade 4 U4) ---
  if (variant === 'perimeter_area_composite') {
    const perim = 2 * (rows + cols);
    const area = rows * cols;
    const compTopW = Math.max(2, Math.floor(cols / 2));
    const compTopH = 2;
    const compBotW = cols;
    const compBotH = Math.max(2, rows - 1);
    const compArea = compTopW * compTopH + compBotW * compBotH;
    const compPerim = 2 * (compBotW + compTopH + compBotH);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-violet-50/80 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'باني المحيط والمساحة والأشكال الهندسية المركبة' : 'Perimeter, Area & Composite L-Shape Builder'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'قس الإطار الخارجي (المحيط) وعدد المربعات الداخلية (المساحة)' : 'Measure outer border (Perimeter) and unit tiles (Area)'}
            </p>
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => {
                primarySFX.playBlockSnap();
                setShowComposite(false);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-black ${!showComposite ? 'bg-violet-600 text-white' : ''}`}
            >
              {isAr ? 'مستطيل ومربع' : 'Rectangle / Square'}
            </button>
            <button
              type="button"
              onClick={() => {
                primarySFX.playBlockSnap(2);
                setShowComposite(true);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-black ${showComposite ? 'bg-violet-600 text-white' : ''}`}
            >
              {isAr ? 'شكل مركب (L)' : 'Composite L-Shape'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 flex items-center justify-center min-h-[210px]">
            {!showComposite ? (
              <div
                className="p-1 border-4 border-amber-500 rounded-lg bg-violet-50 dark:bg-violet-950/30 grid gap-1"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: rows * cols }).map((_, idx) => (
                  <div key={idx} className="w-6 h-6 rounded-xs bg-violet-500/80 border border-violet-700" />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-start">
                <div
                  className="grid gap-0.5 border-2 border-b-0 border-amber-500 p-0.5 bg-sky-100 dark:bg-sky-900/40"
                  style={{ gridTemplateColumns: `repeat(${compTopW}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: compTopW * compTopH }).map((_, i) => (
                    <div key={i} className="w-6 h-6 bg-sky-500 rounded-xs" />
                  ))}
                </div>
                <div
                  className="grid gap-0.5 border-2 border-amber-500 p-0.5 bg-emerald-100 dark:bg-emerald-900/40"
                  style={{ gridTemplateColumns: `repeat(${compBotW}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: compBotW * compBotH }).map((_, i) => (
                    <div key={i} className="w-6 h-6 bg-emerald-500 rounded-xs" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
              <label className="flex items-center justify-between text-xs font-black">
                <span>{isAr ? 'العرض (L):' : 'Length:'} {formatNum(cols, numeralMode)}</span>
                <input
                  type="range"
                  min={2}
                  max={8}
                  value={cols}
                  onChange={(e) => {
                    primarySFX.playBlockSnap();
                    setCols(Number(e.target.value));
                  }}
                  className="w-36 accent-violet-600"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-black">
                <span>{isAr ? 'الارتفاع (W):' : 'Width:'} {formatNum(rows, numeralMode)}</span>
                <input
                  type="range"
                  min={2}
                  max={7}
                  value={rows}
                  onChange={(e) => {
                    primarySFX.playBlockSnap();
                    setRows(Number(e.target.value));
                  }}
                  className="w-36 accent-amber-500"
                />
              </label>
            </div>

            {!showComposite ? (
              <div className="grid grid-cols-2 gap-2 text-center font-mono-num">
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300">
                  <div className="text-[11px] font-bold text-amber-700">{isAr ? 'المحيط P = 2×(L+W)' : 'Perimeter P'}</div>
                  <div className="text-xl font-black text-amber-600">{formatNum(perim, numeralMode)}</div>
                </div>
                <div className="p-3 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-300">
                  <div className="text-[11px] font-bold text-violet-700">{isAr ? 'المساحة A = L×W' : 'Area A'}</div>
                  <div className="text-xl font-black text-violet-600">{formatNum(area, numeralMode)}</div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 text-xs font-black space-y-1">
                <div>
                  {isAr
                    ? `المساحة الكلية = (${formatNum(compTopW, numeralMode)}×${formatNum(compTopH, numeralMode)}) + (${formatNum(compBotW, numeralMode)}×${formatNum(compBotH, numeralMode)}) = ${formatNum(compArea, numeralMode)}`
                    : `Total Area = (${compTopW}×${compTopH}) + (${compBotW}×${compBotH}) = ${compArea}`}
                </div>
                <div className="text-amber-600">
                  {isAr ? `المحيط الكلي ≈ ${formatNum(compPerim, numeralMode)} وحدة` : `Total Perimeter = ${compPerim} units`}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- Multiplicative Comparison & x10/x100/x1000 Zero Machine (Grade 4 U5) ---
  if (variant === 'multiplicative_comparison') {
    const product = baseUnit * multiplier;
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 space-y-2">
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'أشرطة المقارنة بالضرب (أضعاف العدد) وآلة الأصفار ×١٠/×١٠٠/×١٠٠٠' : 'Multiplicative Comparison Strips & Zero-Append Machine'}
          </h3>
          <div className="flex flex-wrap gap-4 items-center">
            <label className="text-xs font-black flex items-center gap-2">
              <span>{isAr ? 'قيمة الشريط الواحد:' : 'Base Bar:'} {formatNum(baseUnit, numeralMode)}</span>
              <input
                type="range"
                min={2}
                max={9}
                value={baseUnit}
                onChange={(e) => {
                  primarySFX.playBlockSnap();
                  setBaseUnit(Number(e.target.value));
                }}
                className="w-28 accent-sky-600"
              />
            </label>
            <label className="text-xs font-black flex items-center gap-2">
              <span>{isAr ? 'عدد الأضعاف (×):' : 'Times (×):'} {formatNum(multiplier, numeralMode)}</span>
              <input
                type="range"
                min={2}
                max={6}
                value={multiplier}
                onChange={(e) => {
                  primarySFX.playBlockSnap(2);
                  setMultiplier(Number(e.target.value));
                }}
                className="w-28 accent-emerald-600"
              />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black w-24 text-sky-600">{isAr ? 'الأساس:' : 'Base:'}</span>
            <div className="px-4 py-2 rounded-lg bg-sky-500 text-white font-black font-mono-num">
              {formatNum(baseUnit, numeralMode)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black w-24 text-emerald-600">
              {isAr ? `${formatNum(multiplier, numeralMode)} أضعاف:` : `${multiplier}× more:`}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: multiplier }).map((_, i) => (
                <div key={i} className="px-4 py-2 rounded-lg bg-emerald-500 text-white font-black font-mono-num shadow-xs">
                  {formatNum(baseUnit, numeralMode)}
                </div>
              ))}
            </div>
            <span dir="ltr" className="text-lg font-black font-mono-num text-emerald-700 ms-2">
              = {formatNum(product, numeralMode)}
            </span>
          </div>
        </div>

        {/* Zero-Append Machine */}
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black">{isAr ? 'آلة الضرب في قوى العشرة:' : 'Zero-Append Machine:'}</span>
            {([10, 100, 1000] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => {
                  primarySFX.playBlockSnap(3);
                  setZeroPow(z);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-black font-mono-num ${
                  zeroPow === z ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800 border'
                }`}
              >
                ×{formatNum(z, numeralMode)}
              </button>
            ))}
          </div>
          <div dir="ltr" className="text-xl font-black font-mono-num text-amber-700 dark:text-amber-300">
            {formatNum(`${product} × ${zeroPow} = ${(product * zeroPow).toLocaleString('en-US')}`, numeralMode)}
          </div>
        </div>
      </div>
    );
  }

  // --- Order of Operations Step Highlighter (Grade 4 U8, Grade 5 U6, Grade 6 U3) ---
  if (variant === 'order_of_ops') {
    const curCase = OPS_CASES[opsIdx % OPS_CASES.length];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مُضيء خطوات ترتيب العمليات الرياضية والأسس' : 'Order of Operations & Exponents Step Highlighter'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'الأقواس ← الأسس ← الضرب/القسمة ← الجمع/الطرح (من اليسار لليمين)' : 'Parentheses → Exponents → ×/÷ → +/− (Left to Right)'}
            </p>
          </div>
          <div className="flex gap-1.5">
            {OPS_CASES.map((c, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  primarySFX.playStepChime(idx);
                  setOpsIdx(idx);
                  setOpsStep(0);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono-num ${
                  opsIdx === idx ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border'
                }`}
              >
                #{formatNum(idx + 1, numeralMode)} {c.hasExp ? '(bⁿ)' : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 text-center space-y-4">
          <div dir="ltr" className="text-3xl font-black font-mono-num text-slate-900 dark:text-white">
            {formatNum(curCase.expr, numeralMode)}
          </div>

          <div className="space-y-2 max-w-lg mx-auto text-start">
            {curCase.steps.map((st, idx) => {
              const revealed = idx <= opsStep;
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    revealed
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-dashed border-slate-300 opacity-45'
                  }`}
                >
                  <span className="text-xs font-extrabold">{formatNum(isAr ? st.descAr : st.descEn, numeralMode)}</span>
                  {revealed && (
                    <span dir="ltr" className="text-sm font-black font-mono-num text-emerald-700 dark:text-emerald-300">
                      {formatNum(st.result, numeralMode)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const next = opsStep + 1 >= curCase.steps.length ? 0 : opsStep + 1;
              primarySFX.playStepChime(next);
              setOpsStep(next);
            }}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {opsStep + 1 >= curCase.steps.length
                ? isAr
                  ? 'إعادة الخطوات'
                  : 'Restart Steps'
                : isAr
                ? 'اكشف الخطوة التالية'
                : 'Reveal Next Step'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // --- Area Model Multiplication & Long Division Solver (G4 U7, G5 U3, G5 U4) ---
  const tA = Math.floor(multA / 10) * 10;
  const oA = multA % 10;
  const tB = Math.floor(multB / 10) * 10;
  const oB = multB % 10;
  const box1 = tA * tB;
  const box2 = oA * tB;
  const box3 = tA * oB;
  const box4 = oA * oB;

  const q = Math.floor(dividend / divisor);
  const rem = dividend % divisor;
  const hundredsDig = Math.floor(dividend / 100);
  const step1Q = Math.floor(hundredsDig / divisor);
  const step1Rem = hundredsDig - step1Q * divisor;
  const tensNum = step1Rem * 10 + Math.floor((dividend % 100) / 10);
  const step2Q = Math.floor(tensNum / divisor);
  const step2Rem = tensNum - step2Q * divisor;
  const onesNum = step2Rem * 10 + (dividend % 10);
  const step3Q = Math.floor(onesNum / divisor);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
        <div className="flex items-center gap-2">
          {subMode === 'area' ? <Grid className="w-5 h-5 text-sky-600" /> : <Divide className="w-5 h-5 text-emerald-600" />}
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {subMode === 'area'
                ? isAr
                  ? 'مختبر الضرب بنموذج مساحة المستطيل والتوزيع'
                  : 'Area Model Multiplication & Distributive Box Splitter'
                : isAr
                ? 'محلل القسمة المطولة خطوة بخطوة (اقسم · اضرب · اطرح · أنزل)'
                : 'Step-by-Step Long Division Solver'}
            </h3>
          </div>
        </div>
        <div className="flex gap-1 p-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => {
              primarySFX.playBlockSnap();
              setSubMode('area');
            }}
            className={`px-3 py-1 rounded-lg text-xs font-black ${subMode === 'area' ? 'bg-sky-600 text-white' : ''}`}
          >
            {isAr ? 'نموذج المساحة ×' : 'Area Model ×'}
          </button>
          <button
            type="button"
            onClick={() => {
              primarySFX.playStepChime(1);
              setSubMode('long_div');
            }}
            className={`px-3 py-1 rounded-lg text-xs font-black ${subMode === 'long_div' ? 'bg-emerald-600 text-white' : ''}`}
          >
            {isAr ? 'القسمة المطولة ÷' : 'Long Division ÷'}
          </button>
        </div>
      </div>

      {subMode === 'area' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <input
              type="number"
              min={11}
              max={99}
              value={multA}
              onChange={(e) => {
                primarySFX.playBlockSnap();
                setMultA(Math.max(10, Math.min(99, Number(e.target.value) || 10)));
              }}
              className="w-20 px-2 py-1.5 rounded-xl border text-center font-black font-mono-num"
            />
            <span className="font-black text-lg">×</span>
            <input
              type="number"
              min={11}
              max={99}
              value={multB}
              onChange={(e) => {
                primarySFX.playBlockSnap();
                setMultB(Math.max(10, Math.min(99, Number(e.target.value) || 10)));
              }}
              className="w-20 px-2 py-1.5 rounded-xl border text-center font-black font-mono-num"
            />
          </div>

          <div dir="ltr" className="max-w-lg mx-auto grid grid-cols-3 gap-2 text-center font-mono-num">
            <div />
            <div className="font-black text-sky-600 text-sm">{formatNum(tA, numeralMode)}</div>
            <div className="font-black text-amber-600 text-sm">{formatNum(oA, numeralMode)}</div>

            <div className="font-black text-emerald-600 text-sm flex items-center justify-end pe-2">
              {formatNum(tB, numeralMode)}
            </div>
            <div className="p-4 rounded-xl bg-sky-100 dark:bg-sky-900/50 border-2 border-sky-400">
              <div className="text-[10px] text-slate-500">{formatNum(`${tA}×${tB}`, numeralMode)}</div>
              <div className="text-lg font-black">{formatNum(box1, numeralMode)}</div>
            </div>
            <div className="p-4 rounded-xl bg-amber-100 dark:bg-amber-900/50 border-2 border-amber-400">
              <div className="text-[10px] text-slate-500">{formatNum(`${oA}×${tB}`, numeralMode)}</div>
              <div className="text-lg font-black">{formatNum(box2, numeralMode)}</div>
            </div>

            <div className="font-black text-violet-600 text-sm flex items-center justify-end pe-2">
              {formatNum(oB, numeralMode)}
            </div>
            <div className="p-4 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 border-2 border-emerald-400">
              <div className="text-[10px] text-slate-500">{formatNum(`${tA}×${oB}`, numeralMode)}</div>
              <div className="text-lg font-black">{formatNum(box3, numeralMode)}</div>
            </div>
            <div className="p-4 rounded-xl bg-violet-100 dark:bg-violet-900/50 border-2 border-violet-400">
              <div className="text-[10px] text-slate-500">{formatNum(`${oA}×${oB}`, numeralMode)}</div>
              <div className="text-lg font-black">{formatNum(box4, numeralMode)}</div>
            </div>
          </div>

          <div dir="ltr" className="text-center text-base font-black font-mono-num text-emerald-700 dark:text-emerald-300">
            {formatNum(`${box1} + ${box2} + ${box3} + ${box4} = ${multA * multB}`, numeralMode)}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <input
              type="number"
              min={100}
              max={999}
              value={dividend}
              onChange={(e) => {
                primarySFX.playStepChime(0);
                setDividend(Math.max(100, Math.min(999, Number(e.target.value) || 100)));
                setDivStep(1);
              }}
              className="w-24 px-2 py-1.5 rounded-xl border text-center font-black font-mono-num"
            />
            <span className="font-black text-lg">÷</span>
            <input
              type="number"
              min={2}
              max={9}
              value={divisor}
              onChange={(e) => {
                primarySFX.playStepChime(0);
                setDivisor(Math.max(2, Math.min(9, Number(e.target.value) || 2)));
                setDivStep(1);
              }}
              className="w-16 px-2 py-1.5 rounded-xl border text-center font-black font-mono-num"
            />
            <button
              type="button"
              onClick={() => {
                const next = divStep >= 3 ? 1 : divStep + 1;
                primarySFX.playStepChime(next);
                setDivStep(next);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black"
            >
              {isAr ? `الخطوة (${formatNum(divStep, numeralMode)}/٣)` : `Step (${divStep}/3)`}
            </button>
          </div>

          <div className="max-w-md mx-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-2 text-xs font-bold">
            <div dir="ltr" className="text-2xl font-black font-mono-num text-center text-emerald-600 pb-2 border-b">
              {formatNum(`${dividend} ÷ ${divisor} = ${q}`, numeralMode)}{' '}
              {rem > 0 ? (isAr ? `(الباقي ${formatNum(rem, numeralMode)})` : `(R ${rem})`) : ''}
            </div>
            <div className={`p-2 rounded-lg ${divStep >= 1 ? 'bg-sky-50 dark:bg-sky-950/40' : 'opacity-40'}`}>
              {isAr
                ? `١) المئات: ${formatNum(hundredsDig, numeralMode)} ÷ ${formatNum(divisor, numeralMode)} = ${formatNum(step1Q, numeralMode)} والباقي ${formatNum(step1Rem, numeralMode)}`
                : `1) Hundreds: ${hundredsDig} ÷ ${divisor} = ${step1Q} R ${step1Rem}`}
            </div>
            <div className={`p-2 rounded-lg ${divStep >= 2 ? 'bg-amber-50 dark:bg-amber-950/40' : 'opacity-40'}`}>
              {isAr
                ? `٢) أنزل العشرات ← ${formatNum(tensNum, numeralMode)} ÷ ${formatNum(divisor, numeralMode)} = ${formatNum(step2Q, numeralMode)} والباقي ${formatNum(step2Rem, numeralMode)}`
                : `2) Bring down tens → ${tensNum} ÷ ${divisor} = ${step2Q} R ${step2Rem}`}
            </div>
            <div className={`p-2 rounded-lg ${divStep >= 3 ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'opacity-40'}`}>
              {isAr
                ? `٣) أنزل الآحاد ← ${formatNum(onesNum, numeralMode)} ÷ ${formatNum(divisor, numeralMode)} = ${formatNum(step3Q, numeralMode)} والباقي ${formatNum(rem, numeralMode)}`
                : `3) Bring down ones → ${onesNum} ÷ ${divisor} = ${step3Q} R ${rem}`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. BAR MODEL, MENTAL MATH & ALGEBRAIC EXPRESSIONS LAB
 * ============================================================================ */
export const BarModelAndMentalLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'bar_model_unknown_g4';

  const [partA, setPartA] = useState<number>(240);
  const [partB, setPartB] = useState<number>(160);
  const [hideUnknown, setHideUnknown] = useState<boolean>(false);

  // Algebraic expression tester (G5 U2 / G6 U3)
  const [xVal, setXVal] = useState<number>(4);
  const [coeff, setCoeff] = useState<number>(3);
  const [constant, setConstant] = useState<number>(5);

  // 3-number basket combiner (G1 Ch9) / Mental Math (G2 Ch9, G3 Ch7)
  const [mA, setMA] = useState<number>(6);
  const [mB, setMB] = useState<number>(7);
  const [mC, setMC] = useState<number>(4);
  const [strategy, setStrategy] = useState<'make10' | 'doubles' | 'split'>('make10');

  useEffect(() => {
    setPartA(240);
    setPartB(160);
    setHideUnknown(false);
    setXVal(4);
    setCoeff(3);
    setConstant(5);
    setMA(6);
    setMB(7);
    setMC(4);
    setStrategy('make10');
  }, [resetSignal, variant]);

  if (variant === 'three_addends_g1' || variant === 'mental_math_g2_g3') {
    const isThree = variant === 'three_addends_g1';
    const sum3 = mA + mB + mC;
    const sum2 = 28 + 37;
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isThree
                ? isAr
                  ? 'دمج ٣ أعداد بتكوين العشرة أو المضاعفات'
                  : 'Combining 3 Numbers (Make 10 / Doubles)'
                : isAr
                ? 'استراتيجيات الرياضيات الذهنية (Mental Math)'
                : 'Mental Math Strategies Workbench'}
            </h3>
          </div>
          {!isThree && (
            <div className="flex gap-1.5">
              {([
                { id: 'make10', ar: 'تكوين العشرة', en: 'Make 10' },
                { id: 'doubles', ar: 'المضاعفات', en: 'Doubles' },
                { id: 'split', ar: 'التجزئة (عشرات+آحاد)', en: 'Split T+O' },
              ] as const).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    primarySFX.playStepChime(1);
                    setStrategy(st.id);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-black ${
                    strategy === st.id ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800 border'
                  }`}
                >
                  {isAr ? st.ar : st.en}
                </button>
              ))}
            </div>
          )}
        </div>

        {isThree ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 text-center space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[
                { label: 'A', val: mA, set: setMA, highlight: mA + mC === 10 },
                { label: 'B', val: mB, set: setMB, highlight: false },
                { label: 'C', val: mC, set: setMC, highlight: mA + mC === 10 },
              ].map((b) => (
                <div
                  key={b.label}
                  className={`p-3 rounded-2xl border-2 ${
                    b.highlight ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <input
                    type="number"
                    min={1}
                    max={9}
                    value={b.val}
                    onChange={(e) => {
                      primarySFX.playBlockSnap();
                      b.set(Math.max(1, Math.min(9, Number(e.target.value) || 1)));
                    }}
                    className="w-16 text-center text-2xl font-black font-mono-num bg-transparent"
                  />
                </div>
              ))}
            </div>
            <div dir="ltr" className="text-xl font-black font-mono-num text-sky-600">
              {formatNum(`(${mA} + ${mC}) + ${mB} = ${mA + mC} + ${mB} = ${sum3}`, numeralMode)}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 text-center space-y-3 font-mono-num">
            {strategy === 'make10' && (
              <div dir="ltr" className="text-xl font-black text-emerald-600">
                {formatNum('8 + 7 = (8 + 2) + 5 = 10 + 5 = 15', numeralMode)}
              </div>
            )}
            {strategy === 'doubles' && (
              <div dir="ltr" className="text-xl font-black text-sky-600">
                {formatNum('7 + 8 = 7 + 7 + 1 = 14 + 1 = 15', numeralMode)}
              </div>
            )}
            {strategy === 'split' && (
              <div dir="ltr" className="text-xl font-black text-violet-600">
                {formatNum(`28 + 37 = (20 + 30) + (8 + 7) = 50 + 15 = ${sum2}`, numeralMode)}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'algebraic_expressions_g6') {
    const evalVal = coeff * xVal + constant;
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-violet-50/80 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800">
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'مختبر التعبيرات الجبرية (المعامل · المتغير · الثابت) والتعويض' : 'Algebraic Expressions Explorer (Coefficient · Variable · Constant)'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isAr ? 'غيّر قيمة x وشاهد حساب قيمة المقدار الجبري وتكافؤ المقادير' : 'Change x to evaluate the algebraic expression live'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 text-center space-y-4">
          <div dir="ltr" className="flex flex-wrap items-center justify-center gap-3 text-3xl font-black font-mono-num">
            <span className="px-3 py-1.5 rounded-xl bg-sky-100 dark:bg-sky-900/50 text-sky-700 border border-sky-300">
              {formatNum(coeff, numeralMode)}
              <span className="text-[10px] block font-bold">{isAr ? 'المعامل' : 'Coeff'}</span>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-violet-100 dark:bg-violet-900/50 text-violet-700 border border-violet-300">
              x
              <span className="text-[10px] block font-bold">{isAr ? 'المتغير' : 'Var'}</span>
            </span>
            <span>+</span>
            <span className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 border border-amber-300">
              {formatNum(constant, numeralMode)}
              <span className="text-[10px] block font-bold">{isAr ? 'الثابت' : 'Const'}</span>
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <label className="text-xs font-black flex items-center gap-2">
              <span>x = {formatNum(xVal, numeralMode)}</span>
              <input
                type="range"
                min={0}
                max={12}
                value={xVal}
                onChange={(e) => {
                  primarySFX.playBlockSnap();
                  setXVal(Number(e.target.value));
                }}
                className="w-32 accent-violet-600"
              />
            </label>
            <label className="text-xs font-black flex items-center gap-2">
              <span>{isAr ? 'المعامل:' : 'Coeff:'} {formatNum(coeff, numeralMode)}</span>
              <input
                type="range"
                min={1}
                max={8}
                value={coeff}
                onChange={(e) => {
                  primarySFX.playBlockSnap();
                  setCoeff(Number(e.target.value));
                }}
                className="w-24 accent-sky-600"
              />
            </label>
            <label className="text-xs font-black flex items-center gap-2">
              <span>{isAr ? 'الثابت:' : 'Const:'} {formatNum(constant, numeralMode)}</span>
              <input
                type="range"
                min={0}
                max={15}
                value={constant}
                onChange={(e) => {
                  primarySFX.playBlockSnap();
                  setConstant(Number(e.target.value));
                }}
                className="w-24 accent-amber-600"
              />
            </label>
          </div>

          <div dir="ltr" className="text-xl font-black font-mono-num text-emerald-600">
            {formatNum(`${coeff}(${xVal}) + ${constant} = ${coeff * xVal} + ${constant} = ${evalVal}`, numeralMode)}
          </div>
        </div>
      </div>
    );
  }

  // --- Bar Model Solver (G4 U2 L3-L4) ---
  const whole = partA + partB;
  const pctA = Math.max(20, Math.min(80, Math.round((partA / Math.max(1, whole)) * 100)));

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'النموذج الشريطي لحل المعادلات والمسائل الكلامية (Bar Model)' : 'Interactive Bar Model Unknown Solver'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isAr ? 'الكل فوق = مجموع الجزأين أسفل | أوجد المجهول x' : 'Whole on top = Part + Part below | Solve for unknown x'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            primarySFX.playBlockSnap();
            setHideUnknown((h) => !h);
          }}
          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black"
        >
          {hideUnknown ? (isAr ? 'اكشف قيمة x' : 'Reveal x') : isAr ? 'اختبرني بإخفاء x' : 'Hide x to Test'}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-3 max-w-xl mx-auto">
        {/* Top Whole Bar */}
        <div className="w-full h-14 rounded-xl bg-indigo-600 text-white font-black font-mono-num text-xl flex items-center justify-center shadow-sm">
          {formatNum(whole, numeralMode)}
        </div>
        {/* Bottom Split Parts */}
        <div dir="ltr" className="w-full flex gap-1.5 h-14">
          <div
            style={{ width: `${pctA}%` }}
            className="rounded-xl bg-sky-500 text-white font-black font-mono-num text-lg flex items-center justify-center transition-all"
          >
            {formatNum(partA, numeralMode)}
          </div>
          <div
            style={{ width: `${100 - pctA}%` }}
            className="rounded-xl bg-amber-500 text-white font-black font-mono-num text-lg flex items-center justify-center transition-all"
          >
            {hideUnknown ? 'x = ?' : formatNum(partB, numeralMode)}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <input
            type="range"
            min={50}
            max={500}
            step={10}
            value={partA}
            onChange={(e) => {
              primarySFX.playBlockSnap();
              setPartA(Number(e.target.value));
            }}
            className="w-40 accent-sky-600"
          />
          <input
            type="range"
            min={50}
            max={500}
            step={10}
            value={partB}
            onChange={(e) => {
              primarySFX.playBlockSnap();
              setPartB(Number(e.target.value));
            }}
            className="w-40 accent-amber-500"
          />
        </div>

        <div dir="ltr" className="text-center text-sm font-black font-mono-num text-slate-700 dark:text-slate-200">
          {formatNum(`${partA} + x = ${whole}  →  x = ${whole} − ${partA} = ${partB}`, numeralMode)}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. FACTOR TREE, SIEVE OF ERATOSTHENES, VENN GCF/LCM & DIVISIBILITY LAB
 * ============================================================================ */
function getPrimeFactors(n: number): number[] {
  const res: number[] = [];
  let v = Math.max(2, Math.floor(n));
  for (let d = 2; d * d <= v; d++) {
    while (v % d === 0) {
      res.push(d);
      v /= d;
    }
  }
  if (v > 1) res.push(v);
  return res;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export const FactorTreeVennLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'factor_tree_venn';

  // G3 Division fair sharing & remainder
  const [totalItems, setTotalItems] = useState<number>(17);
  const [plates, setPlates] = useState<number>(5);

  // G4 Sieve of Eratosthenes 1-100
  const [crossedMults, setCrossedMults] = useState<number[]>([]);

  // G5/G6 Factor Tree + Venn GCF/LCM + Divisibility
  const [numA, setNumA] = useState<number>(24);
  const [numB, setNumB] = useState<number>(18);
  const [divCheckVal, setDivCheckVal] = useState<number>(1260);

  useEffect(() => {
    setTotalItems(17);
    setPlates(5);
    setCrossedMults([]);
    setNumA(24);
    setNumB(18);
    setDivCheckVal(1260);
  }, [resetSignal, variant]);

  // --- G3 Division Sharing & Remainders ---
  if (variant === 'division_sharing_g3') {
    const perPlate = Math.floor(totalItems / plates);
    const rem = totalItems % plates;
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر القسمة بالتوزيع المتساوي والباقي' : 'Fair-Sharing Division & Remainder Lab'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'وزّع الكرات بالتساوي على الأطباق وشاهد الباقي خارج الأطباق' : 'Share items equally among plates and inspect the remainder'}
            </p>
          </div>
          <div className="flex gap-3 text-xs font-black">
            <label className="flex items-center gap-1.5">
              <span>{isAr ? 'العناصر:' : 'Items:'} {formatNum(totalItems, numeralMode)}</span>
              <input
                type="range"
                min={6}
                max={28}
                value={totalItems}
                onChange={(e) => {
                  primarySFX.playBlockSnap();
                  setTotalItems(Number(e.target.value));
                }}
                className="w-24 accent-sky-600"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span>{isAr ? 'الأطباق:' : 'Plates:'} {formatNum(plates, numeralMode)}</span>
              <input
                type="range"
                min={2}
                max={7}
                value={plates}
                onChange={(e) => {
                  primarySFX.playBlockSnap(2);
                  setPlates(Number(e.target.value));
                }}
                className="w-20 accent-emerald-600"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {Array.from({ length: plates }).map((_, pIdx) => (
            <div key={pIdx} className="min-w-[100px] p-3 rounded-2xl border-2 border-sky-300 bg-white dark:bg-slate-900 text-center space-y-1">
              <div className="text-[10px] font-bold text-slate-400">
                {isAr ? `طبق ${formatNum(pIdx + 1, numeralMode)}` : `Plate ${pIdx + 1}`}
              </div>
              <div className="flex flex-wrap justify-center gap-1">
                {Array.from({ length: perPlate }).map((__, i) => (
                  <span key={i} className="text-lg">🍪</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div dir="ltr" className="text-center text-lg font-black font-mono-num text-emerald-700 dark:text-emerald-300">
          {formatNum(`${totalItems} ÷ ${plates} = ${perPlate}`, numeralMode)}{' '}
          {rem > 0 && (
            <span className="text-amber-600">
              ({isAr ? `الباقي ${formatNum(rem, numeralMode)} 🍪` : `Remainder ${rem} 🍪`})
            </span>
          )}
        </div>
      </div>
    );
  }

  // --- G4 U6: Sieve of Eratosthenes & Factors ---
  if (variant === 'factors_sieve_g4') {
    const isCrossed = (n: number) => n === 1 || crossedMults.some((p) => n > p && n % p === 0);
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-violet-50/80 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'غربال الأعداد الأولية ومستكشف المضاعفات (١–١٠٠)' : 'Prime & Composite Sieve of Eratosthenes (1–100)'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'اشطب مضاعفات ٢ و ٣ و ٥ و ٧ لتكتشف الأعداد الأولية المتبقية' : 'Toggle primes 2, 3, 5, 7 to sieve out composite multiples'}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[2, 3, 5, 7].map((p) => {
              const active = crossedMults.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    primarySFX.playStepChime(p);
                    setCrossedMults((prev) => (active ? prev.filter((x) => x !== p) : [...prev, p]));
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                    active ? 'bg-violet-600 text-white' : 'bg-white dark:bg-slate-800 border'
                  }`}
                >
                  {isAr ? `مضاعفات ${formatNum(p, numeralMode)}` : `Mults of ${p}`}
                </button>
              );
            })}
          </div>
        </div>

        <div dir="ltr" className="grid grid-cols-10 gap-1 max-w-xl mx-auto">
          {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => {
            const crossed = isCrossed(n);
            const isPrime =
              n > 1 && [2, 3, 5, 7].every((d) => n === d || n % d !== 0);
            return (
              <div
                key={n}
                className={`h-8 rounded-md flex items-center justify-center text-xs font-black font-mono-num border ${
                  crossed
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 line-through opacity-50'
                    : crossedMults.length === 4 && isPrime
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                }`}
              >
                {formatNum(n, numeralMode)}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- G5 U2 & G6 U1: Factor Tree, Venn Diagram GCF/LCM, Distributive & Divisibility ---
  const pfA = getPrimeFactors(numA);
  const pfB = getPrimeFactors(numB);
  const gcfVal = gcd(numA, numB);
  const lcmVal = (numA * numB) / gcfVal;
  const distA = numA / gcfVal;
  const distB = numB / gcfVal;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {isAr
              ? 'شجرة العوامل الأولية ومخطط فن (ع.م.أ / م.م.أ) وقابلية القسمة'
              : 'Prime Factor Tree, Venn Diagram (GCF / LCM) & Divisibility'}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={4}
            max={120}
            value={numA}
            onChange={(e) => {
              primarySFX.playBlockSnap();
              setNumA(Math.max(4, Math.min(120, Number(e.target.value) || 12)));
            }}
            className="w-16 px-2 py-1 rounded-lg border text-center font-black font-mono-num bg-white dark:bg-slate-900"
          />
          <span className="font-black">&</span>
          <input
            type="number"
            min={4}
            max={120}
            value={numB}
            onChange={(e) => {
              primarySFX.playBlockSnap(2);
              setNumB(Math.max(4, Math.min(120, Number(e.target.value) || 12)));
            }}
            className="w-16 px-2 py-1 rounded-lg border text-center font-black font-mono-num bg-white dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Prime Factor Breakdowns */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="text-xs font-black text-slate-500">{isAr ? 'التحليل إلى العوامل الأولية:' : 'Prime Factorization:'}</div>
          <div dir="ltr" className="space-y-2 font-mono-num">
            <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200">
              <span className="font-black text-sky-700">{formatNum(numA, numeralMode)} = </span>
              {pfA.map((p, idx) => (
                <span key={idx} className="inline-block px-2 py-0.5 mx-0.5 rounded-full bg-sky-600 text-white text-xs font-black">
                  {formatNum(p, numeralMode)}
                </span>
              ))}
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200">
              <span className="font-black text-amber-700">{formatNum(numB, numeralMode)} = </span>
              {pfB.map((p, idx) => (
                <span key={idx} className="inline-block px-2 py-0.5 mx-0.5 rounded-full bg-amber-600 text-white text-xs font-black">
                  {formatNum(p, numeralMode)}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 text-center space-y-1 font-mono-num">
            <div className="text-sm font-black text-emerald-700 dark:text-emerald-300">
              {isAr ? `ع.م.أ (GCF) = ${formatNum(gcfVal, numeralMode)} | م.م.أ (LCM) = ${formatNum(lcmVal, numeralMode)}` : `GCF = ${gcfVal} | LCM = ${lcmVal}`}
            </div>
            <div dir="ltr" className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {formatNum(`${numA} + ${numB} = ${gcfVal}(${distA} + ${distB})`, numeralMode)}
            </div>
          </div>
        </div>

        {/* Divisibility Rules Checker (G6 U1 L1) */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-600 dark:text-slate-300">
              {isAr ? 'مختبر قابلية القسمة:' : 'Divisibility Rules Tester:'}
            </span>
            <input
              type="number"
              value={divCheckVal}
              onChange={(e) => {
                primarySFX.playBlockSnap();
                setDivCheckVal(Math.max(1, Number(e.target.value) || 1));
              }}
              className="w-24 px-2 py-1 rounded-lg border text-center font-black font-mono-num"
            />
          </div>
          <div dir="ltr" className="grid grid-cols-4 gap-2">
            {[2, 3, 4, 5, 6, 9, 10].map((d) => {
              const ok = divCheckVal % d === 0;
              return (
                <div
                  key={d}
                  className={`p-2 rounded-xl border text-center font-mono-num text-xs font-black ${
                    ok
                      ? 'bg-emerald-500 text-white border-emerald-700'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  ÷ {formatNum(d, numeralMode)} {ok ? '✓' : '✗'}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. DECIMAL GRID & DECIMAL OPERATIONS LAB (Grade 5 U1 & U5)
 * ============================================================================ */
export const DecimalGridLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'decimal_grid_explorer';

  const [hundredthsA, setHundredthsA] = useState<number>(35); // 0.35
  const [hundredthsB, setHundredthsB] = useState<number>(28); // 0.28
  const [multDecA, setMultDecA] = useState<number>(4); // 0.4
  const [multDecB, setMultDecB] = useState<number>(3); // 0.3
  const [shiftScale, setShiftScale] = useState<number>(1);

  useEffect(() => {
    setHundredthsA(35);
    setHundredthsB(28);
    setMultDecA(4);
    setMultDecB(3);
    setShiftScale(1);
  }, [resetSignal, variant]);

  const decA = (hundredthsA / 100).toFixed(2);
  const decB = (hundredthsB / 100).toFixed(2);
  const sumDec = ((hundredthsA + hundredthsB) / 100).toFixed(2);
  const multProd = ((multDecA * multDecB) / 100).toFixed(2);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-cyan-50/80 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyan-600 shrink-0" />
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر الشبكة العشرية (١٠٠ جزء) وضرب وجمع الكسور العشرية' : '10×10 Decimal Grid & Decimal Operations Lab'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'ظلّل الأعشار والأجزاء من مئة أو جرّب تقاطع الصفوف والأعمدة في الضرب' : 'Shade tenths/hundredths or inspect row×column decimal multiplication'}
            </p>
          </div>
        </div>
        <div className="flex gap-1.5">
          {[0.1, 1, 10, 100].map((sc) => (
            <button
              key={sc}
              type="button"
              onClick={() => {
                primarySFX.playBlockSnap(2);
                setShiftScale(sc);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-black font-mono-num ${
                shiftScale === sc ? 'bg-cyan-600 text-white' : 'bg-white dark:bg-slate-800 border'
              }`}
            >
              ×{formatNum(sc, numeralMode)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Interactive 10x10 Hundredths Grid */}
        <div className="flex flex-col items-center gap-2">
          <div className="grid grid-cols-10 gap-0.5 p-2 rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
            {Array.from({ length: 100 }).map((_, idx) => {
              const row = Math.floor(idx / 10);
              const col = idx % 10;
              const isMultOverlap = variant === 'decimal_mult' && row < multDecA && col < multDecB;
              const isA = variant !== 'decimal_mult' && idx < hundredthsA;
              const isB = variant !== 'decimal_mult' && idx >= hundredthsA && idx < hundredthsA + hundredthsB;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    primarySFX.playBlockSnap(col);
                    setHundredthsA(idx + 1);
                  }}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-[3px] transition-colors ${
                    isMultOverlap
                      ? 'bg-emerald-500'
                      : variant === 'decimal_mult' && row < multDecA
                      ? 'bg-sky-300'
                      : variant === 'decimal_mult' && col < multDecB
                      ? 'bg-amber-300'
                      : isA
                      ? 'bg-sky-500'
                      : isB
                      ? 'bg-amber-400'
                      : 'bg-white dark:bg-slate-900'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Sliders & Live Readouts */}
        <div className="space-y-3">
          {variant === 'decimal_mult' ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
              <label className="flex items-center justify-between text-xs font-black">
                <span>0.{formatNum(multDecA, numeralMode)}</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={multDecA}
                  onChange={(e) => {
                    primarySFX.playBlockSnap();
                    setMultDecA(Number(e.target.value));
                  }}
                  className="w-36 accent-sky-600"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-black">
                <span>0.{formatNum(multDecB, numeralMode)}</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={multDecB}
                  onChange={(e) => {
                    primarySFX.playBlockSnap(2);
                    setMultDecB(Number(e.target.value));
                  }}
                  className="w-36 accent-amber-500"
                />
              </label>
              <div dir="ltr" className="text-center text-2xl font-black font-mono-num text-emerald-600">
                {formatNum(`0.${multDecA} × 0.${multDecB} = ${multProd}`, numeralMode)}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
              <label className="flex items-center justify-between text-xs font-black text-sky-600">
                <span>A: {formatNum(decA, numeralMode)}</span>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={hundredthsA}
                  onChange={(e) => {
                    primarySFX.playBlockSnap();
                    setHundredthsA(Number(e.target.value));
                  }}
                  className="w-36 accent-sky-600"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-black text-amber-600">
                <span>B: {formatNum(decB, numeralMode)}</span>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={hundredthsB}
                  onChange={(e) => {
                    primarySFX.playBlockSnap(2);
                    setHundredthsB(Number(e.target.value));
                  }}
                  className="w-36 accent-amber-500"
                />
              </label>
              <div dir="ltr" className="text-center text-xl font-black font-mono-num text-emerald-600">
                {formatNum(`${decA} + ${decB} = ${sumDec}`, numeralMode)}
              </div>
              <div dir="ltr" className="text-center text-xs font-bold text-cyan-600 font-mono-num">
                {formatNum(
                  `${decA} × ${shiftScale} = ${((hundredthsA / 100) * shiftScale).toFixed(3).replace(/\.?0+$/, '')}`,
                  numeralMode
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
