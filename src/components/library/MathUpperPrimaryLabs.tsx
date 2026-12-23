import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';
import {
  fmtNum,
  lcmInt,
  MathLabProps,
  simplifyFraction,
  stampMathSummaryCard,
} from './mathLabUtils';

// 1. Fraction & Decimal Operations Lab (Upper Primary)
export const FractionDecimalOpsLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [mode, setMode] = useState<'fractions' | 'decimals'>('fractions');

  // Fraction ops
  const [n1, setN1] = useState(1);
  const [d1, setD1] = useState(3);
  const [n2, setN2] = useState(1);
  const [d2, setD2] = useState(4);
  const [fOp, setFOp] = useState<'+' | '-' | '×' | '÷'>('+');

  // Decimal ops
  const [decA, setDecA] = useState(0.6);
  const [decB, setDecB] = useState(0.4);
  const [dOp, setDOp] = useState<'+' | '-' | '×' | '÷'>('×');

  const lcd = lcmInt(d1, d2) || 1;
  const fResRaw = (() => {
    if (fOp === '+') return { n: n1 * (lcd / d1) + n2 * (lcd / d2), d: lcd };
    if (fOp === '-') return { n: n1 * (lcd / d1) - n2 * (lcd / d2), d: lcd };
    if (fOp === '×') return { n: n1 * n2, d: d1 * d2 };
    return { n: n1 * d2, d: d1 * Math.max(1, n2) };
  })();
  const fSimp = simplifyFraction(fResRaw.n, fResRaw.d);
  const fWhole = Math.trunc(fSimp.n / fSimp.d);
  const fRemN = Math.abs(fSimp.n % fSimp.d);

  const dRes = (() => {
    if (dOp === '+') return decA + decB;
    if (dOp === '-') return decA - decB;
    if (dOp === '×') return decA * decB;
    return decB === 0 ? NaN : decA / decB;
  })();

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      if (mode === 'fractions') {
        stampMathSummaryCard({
          title: isAr ? 'العمليات على الكسور الاعتيادية' : 'Fraction Operations Lab',
          lines: [
            `${n1}/${d1} ${fOp} ${n2}/${d2} = ${fResRaw.n}/${fResRaw.d} = ${fSimp.n}/${fSimp.d}`,
            `${isAr ? 'المقام المشترك الأصغر:' : 'LCD:'} ${fmtNum(lcd, numeralMode)}`,
          ],
          accent: '#0284C7',
          onInsertImage,
        });
      } else {
        stampMathSummaryCard({
          title: isAr ? 'العمليات على الكسور العشرية' : 'Decimal Operations Lab',
          lines: [`${fmtNum(decA, numeralMode, 2)} ${dOp} ${fmtNum(decB, numeralMode, 2)} = ${fmtNum(dRes, numeralMode, 4)}`],
          accent: '#7C3AED',
          onInsertImage,
        });
      }
      soundEngine.playCheck();
    }
  }, [pinVersion, mode, n1, d1, n2, d2, fOp, fResRaw, fSimp, lcd, decA, decB, dOp, dRes, isAr, numeralMode, onInsertImage]);

  const rowsA = Math.min(10, Math.max(0, Math.round(decA * 10)));
  const colsB = Math.min(10, Math.max(0, Math.round(decB * 10)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode('fractions')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            mode === 'fractions' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'الكسور الاعتيادية (+ − × ÷)' : 'Common Fractions (+ − × ÷)'}
        </button>
        <button
          type="button"
          onClick={() => setMode('decimals')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            mode === 'decimals' ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'الكسور العشرية والشبكة ١٠٠' : 'Decimals & 10×10 Area Grid'}
        </button>
      </div>

      {mode === 'fractions' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center" dir="ltr">
            {/* Fraction 1 */}
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800 p-3 flex items-center justify-between gap-2">
              <div className="flex flex-col items-center gap-1 w-20">
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={n1}
                  onChange={(e) => setN1(Math.max(0, Math.min(12, Number(e.target.value) || 0)))}
                  className="w-16 text-center py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-black font-mono-num text-sm"
                />
                <div className="w-14 h-0.5 bg-slate-700 dark:bg-slate-300" />
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={d1}
                  onChange={(e) => setD1(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                  className="w-16 text-center py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-black font-mono-num text-sm"
                />
              </div>
              <div className="flex-1 flex h-8 rounded-lg overflow-hidden border border-sky-400">
                {Array.from({ length: d1 }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`flex-1 border-e border-sky-300 last:border-e-0 ${
                      idx < n1 ? 'bg-sky-500' : 'bg-sky-50 dark:bg-slate-900'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Operation */}
            <div className="flex items-center justify-center gap-1.5">
              {(['+', '-', '×', '÷'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setFOp(op);
                  }}
                  className={`w-11 h-11 rounded-xl text-lg font-black border ${
                    fOp === op ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>

            {/* Fraction 2 */}
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 p-3 flex items-center justify-between gap-2">
              <div className="flex flex-col items-center gap-1 w-20">
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={n2}
                  onChange={(e) => setN2(Math.max(0, Math.min(12, Number(e.target.value) || 0)))}
                  className="w-16 text-center py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-black font-mono-num text-sm"
                />
                <div className="w-14 h-0.5 bg-slate-700 dark:bg-slate-300" />
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={d2}
                  onChange={(e) => setD2(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                  className="w-16 text-center py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-black font-mono-num text-sm"
                />
              </div>
              <div className="flex-1 flex h-8 rounded-lg overflow-hidden border border-emerald-400">
                {Array.from({ length: d2 }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`flex-1 border-e border-emerald-300 last:border-e-0 ${
                      idx < n2 ? 'bg-emerald-500' : 'bg-emerald-50 dark:bg-slate-900'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Visual Model for + / - (Unified LCD bars) or × (Area Overlap Grid) */}
          {(fOp === '+' || fOp === '-') && (
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
              <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                {isAr
                  ? `توحيد المقامات بالتمثيل الشريطي (م.م.أ = ${fmtNum(lcd, numeralMode)}):`
                  : `Common Denominator Bar Model (LCD = ${fmtNum(lcd, numeralMode)}):`}
              </div>
              <div className="space-y-1.5" dir="ltr">
                <div className="flex h-6 rounded-lg overflow-hidden border border-sky-300">
                  {Array.from({ length: lcd }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`flex-1 border-e border-white/60 last:border-e-0 ${
                        idx < n1 * (lcd / d1) ? 'bg-sky-500' : 'bg-slate-100 dark:bg-slate-900'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex h-6 rounded-lg overflow-hidden border border-emerald-300">
                  {Array.from({ length: lcd }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`flex-1 border-e border-white/60 last:border-e-0 ${
                        idx < n2 * (lcd / d2) ? 'bg-emerald-500' : 'bg-slate-100 dark:bg-slate-900'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {fOp === '×' && (
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-col items-center gap-2">
              <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                {isAr ? 'نموذج مساحة ضرب الكسور (التقاطع الملون)' : 'Area Overlap Multiplication Model'}
              </div>
              <div
                className="grid gap-0.5 p-1 rounded-lg bg-slate-200 dark:bg-slate-700"
                style={{ gridTemplateColumns: `repeat(${d1}, minmax(16px, 28px))` }}
                dir="ltr"
              >
                {Array.from({ length: d1 * d2 }).map((_, idx) => {
                  const r = Math.floor(idx / d1);
                  const c = idx % d1;
                  const inA = c < n1;
                  const inB = r < n2;
                  const bg = inA && inB ? 'bg-violet-600' : inA ? 'bg-sky-300' : inB ? 'bg-emerald-300' : 'bg-white dark:bg-slate-900';
                  return <div key={idx} className={`h-5 rounded-[3px] ${bg}`} />;
                })}
              </div>
            </div>
          )}

          {/* Result & Steps */}
          <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              {fOp === '÷'
                ? isAr
                  ? `قاعدة القسمة: ثبت · اعكس · اقلب (${n1}/${d1} × ${d2}/${Math.max(1, n2)})`
                  : `Keep · Change · Flip: ${n1}/${d1} × ${d2}/${Math.max(1, n2)}`
                : fOp === '×'
                ? `${n1}×${n2} / ${d1}×${d2}`
                : `${n1 * (lcd / d1)}/${lcd} ${fOp} ${n2 * (lcd / d2)}/${lcd}`}
            </div>
            <div className="text-sm font-black font-mono-num text-indigo-700 dark:text-indigo-300" dir="ltr">
              {hideResult ? (
                <span className="text-amber-600">? / ?</span>
              ) : (
                <>
                  = {fmtNum(fSimp.n, numeralMode)}/{fmtNum(fSimp.d, numeralMode)}
                  {Math.abs(fWhole) >= 1 && fRemN > 0 && (
                    <span className="ms-2 text-xs text-emerald-700 dark:text-emerald-300">
                      ({fmtNum(fWhole, numeralMode)} {fmtNum(fRemN, numeralMode)}/{fmtNum(fSimp.d, numeralMode)})
                    </span>
                  )}
                  <span className="ms-2 text-xs text-slate-500">≈ {fmtNum(fSimp.n / fSimp.d, numeralMode, 3)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
              <label className="text-xs font-extrabold text-sky-600 block">
                {isAr ? 'العدد العشري الأول:' : 'Decimal A:'}{' '}
                <span className="font-mono-num">{fmtNum(decA, numeralMode, 2)}</span>
              </label>
              <input
                type="number"
                step="0.05"
                value={decA}
                onChange={(e) => setDecA(Number(e.target.value) || 0)}
                className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-mono-num font-black text-sm"
              />
            </div>
            <div className="flex justify-center gap-1.5" dir="ltr">
              {(['+', '-', '×', '÷'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setDOp(op)}
                  className={`w-10 h-10 rounded-xl font-black border ${
                    dOp === op ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
              <label className="text-xs font-extrabold text-emerald-600 block">
                {isAr ? 'العدد العشري الثاني:' : 'Decimal B:'}{' '}
                <span className="font-mono-num">{fmtNum(decB, numeralMode, 2)}</span>
              </label>
              <input
                type="number"
                step="0.05"
                value={decB}
                onChange={(e) => setDecB(Number(e.target.value) || 0)}
                className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-mono-num font-black text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* 10x10 Hundredths Grid */}
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-col items-center gap-2">
              <div className="text-[11px] font-extrabold text-slate-500">
                {isAr ? 'شبكة الأجزاء من مئة (10×10)' : 'Hundredths Area Model (10×10)'}
              </div>
              <div className="grid grid-cols-10 gap-0.5 p-1 bg-slate-200 dark:bg-slate-700 rounded-lg" dir="ltr">
                {Array.from({ length: 100 }).map((_, idx) => {
                  const r = Math.floor(idx / 10);
                  const c = idx % 10;
                  const fill =
                    dOp === '×' && decA >= 0 && decA <= 1 && decB >= 0 && decB <= 1
                      ? r < rowsA && c < colsB
                        ? 'bg-violet-600'
                        : r < rowsA
                        ? 'bg-sky-300'
                        : c < colsB
                        ? 'bg-emerald-300'
                        : 'bg-white dark:bg-slate-900'
                      : idx < Math.min(100, Math.round(Math.abs(dRes || 0) * 100))
                      ? 'bg-violet-500'
                      : 'bg-white dark:bg-slate-900';
                  return <div key={idx} className={`w-4 h-4 rounded-[2px] ${fill}`} />;
                })}
              </div>
            </div>

            {/* Vertical aligned calculation */}
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 flex flex-col items-end font-mono-num text-lg font-black space-y-1" dir="ltr">
              <div className="text-sky-600">{fmtNum(decA.toFixed(2), numeralMode)}</div>
              <div className="text-emerald-600 border-b-2 border-slate-700 dark:border-slate-300 pb-1 w-36 text-right">
                {dOp} {fmtNum(decB.toFixed(2), numeralMode)}
              </div>
              <div className="text-violet-700 dark:text-violet-300 text-2xl pt-1">
                {hideResult ? '?.??' : fmtNum(dRes, numeralMode, 4)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 2. Ratio, Rate, Proportion & Percentage Lab
export const RatioProportionPercentLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'ratio' | 'proportion' | 'percent'>('ratio');

  // Ratio & multiplier
  const [partA, setPartA] = useState(2);
  const [partB, setPartB] = useState(3);
  const [scaleK, setScaleK] = useState(4);

  // Proportion a/b = c/x
  const [propA, setPropA] = useState(3);
  const [propB, setPropB] = useState(5);
  const [propC, setPropC] = useState(12);
  const propX = propA === 0 ? NaN : (propB * propC) / propA;

  // Percent & discount
  const [pct, setPct] = useState(25);
  const [basePrice, setBasePrice] = useState(240);
  const discountAmt = (basePrice * pct) / 100;
  const finalPrice = basePrice - discountAmt;

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      if (tab === 'ratio') {
        stampMathSummaryCard({
          title: isAr ? 'النسبة والمعدل المكافئ' : 'Equivalent Ratios',
          lines: [`${partA} : ${partB}  =  ${partA * scaleK} : ${partB * scaleK}`],
          accent: '#0EA5E9',
          onInsertImage,
        });
      } else if (tab === 'proportion') {
        stampMathSummaryCard({
          title: isAr ? 'حل التناسب بالضرب التبادلي' : 'Proportion Cross-Multiply',
          lines: [`${propA}/${propB} = ${propC}/x  ⇒  x = ${fmtNum(propX, numeralMode, 2)}`],
          accent: '#8B5CF6',
          onInsertImage,
        });
      } else {
        stampMathSummaryCard({
          title: isAr ? 'النسبة المئوية والتطبيقات' : 'Percentage & Discount',
          lines: [
            `${fmtNum(pct, numeralMode)}% × ${fmtNum(basePrice, numeralMode)} = ${fmtNum(discountAmt, numeralMode, 2)}`,
            `${isAr ? 'بعد الخصم:' : 'After discount:'} ${fmtNum(finalPrice, numeralMode, 2)}`,
          ],
          accent: '#10B981',
          onInsertImage,
        });
      }
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, partA, partB, scaleK, propA, propB, propC, propX, pct, basePrice, discountAmt, finalPrice, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ratio' as const, ar: 'النسبة والمعدل الشريطي', en: 'Ratio Tape & Scaling' },
          { id: 'proportion' as const, ar: 'حل التناسب (الضرب التبادلي)', en: 'Proportion Solver' },
          { id: 'percent' as const, ar: 'الشبكة المئوية والخصم %', en: '100-Grid & Discount %' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
              tab === t.id ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      {tab === 'ratio' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex justify-between text-xs font-extrabold text-sky-600">
                <span>{isAr ? 'الجزء الأول' : 'Part A'}</span>
                <span className="font-mono-num">{fmtNum(partA, numeralMode)}</span>
              </div>
              <input type="range" min={1} max={10} value={partA} onChange={(e) => setPartA(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex justify-between text-xs font-extrabold text-amber-600">
                <span>{isAr ? 'الجزء الثاني' : 'Part B'}</span>
                <span className="font-mono-num">{fmtNum(partB, numeralMode)}</span>
              </div>
              <input type="range" min={1} max={10} value={partB} onChange={(e) => setPartB(Number(e.target.value))} className="w-full accent-amber-500" />
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex justify-between text-xs font-extrabold text-violet-600">
                <span>{isAr ? 'معامل التكبير ×' : 'Scale Factor ×'}</span>
                <span className="font-mono-num">×{fmtNum(scaleK, numeralMode)}</span>
              </div>
              <input type="range" min={1} max={12} value={scaleK} onChange={(e) => setScaleK(Number(e.target.value))} className="w-full accent-violet-600" />
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold w-20 text-sky-600">{isAr ? 'أ:' : 'A:'}</span>
              <div className="flex gap-1 flex-wrap">
                {Array.from({ length: partA }).map((_, i) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-sky-500 text-white text-xs font-mono-num font-black">
                    {fmtNum(scaleK, numeralMode)}
                  </span>
                ))}
              </div>
              <span className="ms-auto font-mono-num font-black text-sky-700 dark:text-sky-300">
                = {hideResult ? '؟' : fmtNum(partA * scaleK, numeralMode)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold w-20 text-amber-600">{isAr ? 'ب:' : 'B:'}</span>
              <div className="flex gap-1 flex-wrap">
                {Array.from({ length: partB }).map((_, i) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-amber-500 text-white text-xs font-mono-num font-black">
                    {fmtNum(scaleK, numeralMode)}
                  </span>
                ))}
              </div>
              <span className="ms-auto font-mono-num font-black text-amber-700 dark:text-amber-300">
                = {hideResult ? '؟' : fmtNum(partB * scaleK, numeralMode)}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700 text-xs font-extrabold flex justify-between">
              <span>{isAr ? 'معدل الوحدة (ب لكل ١ أ):' : 'Unit Rate (B per 1 A):'}</span>
              <span className="font-mono-num text-emerald-600">{hideResult ? '؟' : fmtNum(partB / partA, numeralMode, 2)}</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'proportion' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-lg font-black font-mono-num" dir="ltr">
            <div className="flex flex-col items-center gap-1">
              <input
                type="number"
                value={propA}
                onChange={(e) => setPropA(Number(e.target.value) || 0)}
                className="w-20 text-center py-1.5 rounded-xl border border-sky-300 bg-white dark:bg-slate-800"
              />
              <div className="w-20 h-0.5 bg-slate-600" />
              <input
                type="number"
                value={propB}
                onChange={(e) => setPropB(Number(e.target.value) || 0)}
                className="w-20 text-center py-1.5 rounded-xl border border-sky-300 bg-white dark:bg-slate-800"
              />
            </div>
            <span className="text-2xl text-slate-400">=</span>
            <div className="flex flex-col items-center gap-1">
              <input
                type="number"
                value={propC}
                onChange={(e) => setPropC(Number(e.target.value) || 0)}
                className="w-20 text-center py-1.5 rounded-xl border border-violet-300 bg-white dark:bg-slate-800"
              />
              <div className="w-20 h-0.5 bg-slate-600" />
              <div className="w-20 text-center py-1.5 rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                x = {hideResult ? '?' : fmtNum(propX, numeralMode, 2)}
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-center text-xs font-extrabold font-mono-num">
            {fmtNum(propA, numeralMode)} × x = {fmtNum(propB, numeralMode)} × {fmtNum(propC, numeralMode)} ⇒ x ={' '}
            {hideResult ? '؟' : fmtNum(propX, numeralMode, 3)}
          </div>
        </div>
      )}

      {tab === 'percent' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="flex flex-col items-center gap-2">
              <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                {isAr ? 'النسبة المئوية:' : 'Percentage:'} {fmtNum(pct, numeralMode)}%
              </div>
              <div className="grid grid-cols-10 gap-0.5 p-1.5 bg-slate-200 dark:bg-slate-700 rounded-xl" dir="ltr">
                {Array.from({ length: 100 }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPct(idx + 1)}
                    className={`w-4 h-4 rounded-[2px] ${
                      idx < pct ? 'bg-emerald-500' : 'bg-white dark:bg-slate-900'
                    }`}
                  />
                ))}
              </div>
              <input type="range" min={0} max={100} value={pct} onChange={(e) => setPct(Number(e.target.value))} className="w-52 accent-emerald-600" />
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2.5">
              <div>
                <label className="text-xs font-extrabold block mb-1">{isAr ? 'السعر أو الكمية الأصلية:' : 'Original Amount:'}</label>
                <input
                  type="number"
                  value={basePrice}
                  onChange={(e) => setBasePrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-mono-num font-black text-sm"
                />
              </div>
              <div className="text-xs font-extrabold flex justify-between">
                <span>{isAr ? `قيمة ${fmtNum(pct, numeralMode)}%:` : `${fmtNum(pct, numeralMode)}% Value:`}</span>
                <span className="font-mono-num text-emerald-600">{hideResult ? '؟' : fmtNum(discountAmt, numeralMode, 2)}</span>
              </div>
              <div className="text-xs font-extrabold flex justify-between border-t border-slate-100 dark:border-slate-700 pt-2">
                <span>{isAr ? 'السعر بعد الخصم:' : 'After Discount:'}</span>
                <span className="font-mono-num text-sky-600 text-base">{hideResult ? '؟' : fmtNum(finalPrice, numeralMode, 2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 3. Integers & Rational Numbers Lab (Chips, Zero Pairs, Absolute Value & Operations)
export const IntegersRationalLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [posChips, setPosChips] = useState(5);
  const [negChips, setNegChips] = useState(3);
  const [probeVal, setProbeVal] = useState(-4);

  const zeroPairs = Math.min(posChips, negChips);
  const netValue = posChips - negChips;

  const cancelZeroPairs = () => {
    if (zeroPairs === 0) return;
    soundEngine.playCheck();
    setPosChips((p) => p - zeroPairs);
    setNegChips((n) => n - zeroPairs);
  };

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'الأعداد الصحيحة وأزواج الصفر' : 'Integers & Zero Pairs',
        lines: [
          `(+${fmtNum(posChips, numeralMode)}) + (-${fmtNum(negChips, numeralMode)}) = ${fmtNum(netValue, numeralMode)}`,
          `|${fmtNum(probeVal, numeralMode)}| = ${fmtNum(Math.abs(probeVal), numeralMode)}`,
        ],
        accent: '#0F766E',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, posChips, negChips, netValue, probeVal, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
            {isAr ? 'مختبر الرقائق الملونة وأزواج الصفر (+1 + -1 = 0)' : 'Signed Chips & Zero-Pair Cancellation'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPosChips((p) => Math.min(18, p + 1));
              }}
              className="px-3 py-1 rounded-xl bg-sky-600 text-white text-xs font-black font-mono-num"
            >
              +1
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setNegChips((n) => Math.min(18, n + 1));
              }}
              className="px-3 py-1 rounded-xl bg-rose-600 text-white text-xs font-black font-mono-num"
            >
              -1
            </button>
            <button
              type="button"
              disabled={zeroPairs === 0}
              onClick={cancelZeroPairs}
              className="px-3 py-1 rounded-xl bg-emerald-600 disabled:opacity-40 text-white text-xs font-extrabold"
            >
              {isAr ? `حذف أزواج الصفر (${fmtNum(zeroPairs, numeralMode)})` : `Cancel Zero Pairs (${zeroPairs})`}
            </button>
            <button
              type="button"
              onClick={() => {
                setPosChips(0);
                setNegChips(0);
              }}
              className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              {isAr ? 'مسح' : 'Clear'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800 p-3 min-h-[76px]">
            <div className="text-[11px] font-extrabold text-sky-600 mb-1.5">
              {isAr ? 'الموجب (+)' : 'Positive (+)'}: {fmtNum(posChips, numeralMode)}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: posChips }).map((_, i) => (
                <span key={i} className="w-7 h-7 rounded-full bg-sky-600 text-white text-xs font-black font-mono-num flex items-center justify-center shadow-xs">
                  +
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800 p-3 min-h-[76px]">
            <div className="text-[11px] font-extrabold text-rose-600 mb-1.5">
              {isAr ? 'السالب (−)' : 'Negative (−)'}: {fmtNum(negChips, numeralMode)}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: negChips }).map((_, i) => (
                <span key={i} className="w-7 h-7 rounded-full bg-rose-600 text-white text-xs font-black font-mono-num flex items-center justify-center shadow-xs">
                  −
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex items-center justify-between text-sm font-black font-mono-num" dir="ltr">
          <span>
            (+{fmtNum(posChips, numeralMode)}) + (−{fmtNum(negChips, numeralMode)})
          </span>
          <span className="text-indigo-600 dark:text-indigo-400">
            = {hideResult ? '؟' : `${netValue > 0 ? '+' : ''}${fmtNum(netValue, numeralMode)}`}
          </span>
        </div>
      </div>

      {/* Absolute value & opposite */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span>{isAr ? 'القيمة المطلقة والمعكوس الجمعي' : 'Absolute Value |x| & Additive Inverse'}</span>
          <span className="font-mono-num text-teal-600">x = {fmtNum(probeVal, numeralMode)}</span>
        </div>
        <input
          type="range"
          min={-15}
          max={15}
          value={probeVal}
          onChange={(e) => setProbeVal(Number(e.target.value))}
          className="w-full accent-teal-600"
        />
        <div className="flex flex-wrap justify-between gap-2 text-xs font-extrabold pt-1">
          <span>
            |x| = <span className="font-mono-num text-emerald-600">{hideResult ? '؟' : fmtNum(Math.abs(probeVal), numeralMode)}</span>
          </span>
          <span>
            {isAr ? 'المعكوس الجمعي (−x):' : 'Opposite (−x):'}{' '}
            <span className="font-mono-num text-violet-600">{hideResult ? '؟' : fmtNum(-probeVal, numeralMode)}</span>
          </span>
          <span>
            {probeVal > 0 ? (isAr ? 'فوق سطح البحر' : 'Above Zero') : probeVal < 0 ? (isAr ? 'تحت الصفر' : 'Below Zero') : isAr ? 'نقطة الصفر' : 'Origin (0)'}
          </span>
        </div>
      </div>
    </div>
  );
};
