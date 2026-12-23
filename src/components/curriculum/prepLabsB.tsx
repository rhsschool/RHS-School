import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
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

/* =====================================================================
 * 5. REAL NUMBERS, INTERVALS, ROOTS, EXPONENTS & EXP EQUATIONS (Prep 2 & 3)
 * ===================================================================== */
export const PrepRealIntervalsLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'real_numbers';

  // Real numbers classification
  const [pickedNum, setPickedNum] = useState<'sqrt2' | 'sqrt3' | 'sqrt5' | 'half' | '-3' | '5'>('sqrt2');

  // Intervals: A = [a1, a2], B = [b1, b2]
  const [a1, setA1] = useState(-2);
  const [a2, setA2] = useState(3);
  const [a1Closed, setA1Closed] = useState(true);
  const [a2Closed, setA2Closed] = useState(false);
  const [b1, setB1] = useState(1);
  const [b2, setB2] = useState(5);
  const [b1Closed, setB1Closed] = useState(true);
  const [b2Closed, setB2Closed] = useState(true);
  const [intOp, setIntOp] = useState<'intersect' | 'union'>('intersect');

  // Roots & Exponents & Exp Equations
  const [radUnder, setRadUnder] = useState(12);
  const [expBase, setExpBase] = useState(2);
  const [expM, setExpM] = useState(3);
  const [expN, setExpN] = useState(2);
  const [expLaw, setExpLaw] = useState<'mul' | 'div' | 'pow' | 'neg'>('mul');
  const [eqStep, setEqStep] = useState(0);
  const [eqPresetIdx, setEqPresetIdx] = useState(0);

  useEffect(() => {
    setPickedNum('sqrt2');
    setA1(-2);
    setA2(3);
    setA1Closed(true);
    setA2Closed(false);
    setB1(1);
    setB2(5);
    setB1Closed(true);
    setB2Closed(true);
    setRadUnder(12);
    setExpBase(2);
    setExpM(3);
    setExpN(2);
    setEqStep(0);
    setEqPresetIdx(0);
  }, [resetSignal]);

  if (variant === 'real_numbers') {
    const samples: Record<
      typeof pickedNum,
      { label: string; approx: number; setsAr: string; setsEn: string; irrationalLeg?: number }
    > = {
      '5': { label: '5', approx: 5, setsAr: 'ط ⊂ ص ⊂ ن ⊂ ح', setsEn: 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ' },
      '-3': { label: '-3', approx: -3, setsAr: 'ص ⊂ ن ⊂ ح (ليس في ط)', setsEn: 'ℤ ⊂ ℚ ⊂ ℝ' },
      half: { label: '1/2', approx: 0.5, setsAr: 'ن ⊂ ح (نسبي)', setsEn: 'ℚ ⊂ ℝ (Rational)' },
      sqrt2: {
        label: '√2',
        approx: 1.414,
        setsAr: "ن' ⊂ ح (غير نسبي: وتر مثلث ١ و ١)",
        setsEn: "ℚ' ⊂ ℝ (Irrational: hyp of legs 1,1)",
        irrationalLeg: 1,
      },
      sqrt3: {
        label: '√3',
        approx: 1.732,
        setsAr: "ن' ⊂ ح (غير نسبي ≈ ١٫٧٣٢)",
        setsEn: "ℚ' ⊂ ℝ (Irrational ≈ 1.732)",
        irrationalLeg: 1.414,
      },
      sqrt5: {
        label: '√5',
        approx: 2.236,
        setsAr: "ن' ⊂ ح (غير نسبي: وتر مثلث ٢ و ١)",
        setsEn: "ℚ' ⊂ ℝ (Irrational: hyp of legs 2,1)",
        irrationalLeg: 2,
      },
    };
    const info = samples[pickedNum];

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5">
          {/* Nested Number Sets SVG */}
          <svg viewBox="0 0 380 230" className="w-full max-w-[400px] mx-auto select-none">
            <rect x="8" y="10" width="364" height="210" rx="22" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
            <text x="24" y="34" className="fill-sky-900 text-xs font-black">{isAr ? 'ح (الأعداد الحقيقية)' : 'ℝ Real Numbers'}</text>

            <rect x="20" y="45" width="215" height="162" rx="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
            <text x="34" y="66" className="fill-blue-900 text-xs font-black">{isAr ? 'ن (النسبية)' : 'ℚ Rational'}</text>

            <rect x="34" y="76" width="165" height="118" rx="14" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
            <text x="48" y="96" className="fill-violet-900 text-xs font-black">{isAr ? 'ص (الصحيحة)' : 'ℤ Integers'}</text>

            <rect x="52" y="108" width="105" height="72" rx="12" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
            <text x="66" y="128" className="fill-emerald-900 text-xs font-black">{isAr ? 'ط (الطبيعية)' : 'ℕ Natural'}</text>
            <text x="104" y="156" textAnchor="middle" className="fill-emerald-800 text-sm font-black font-mono-num">
              {formatNum('0, 1, 5', numeralMode)}
            </text>

            {/* Irrational side box */}
            <rect x="246" y="45" width="114" height="162" rx="18" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <text x="303" y="68" textAnchor="middle" className="fill-amber-900 text-xs font-black">{isAr ? "ن' (غير نسبية)" : "ℚ' Irrational"}</text>
            <text x="303" y="116" textAnchor="middle" className="fill-amber-800 text-sm font-black font-mono-num">√2 , √3</text>
            <text x="303" y="144" textAnchor="middle" className="fill-amber-800 text-sm font-black font-mono-num">√5 , π</text>
          </svg>

          {/* Interactive Number Plotter on Real Line */}
          <div className="space-y-4">
            <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
              {isAr ? 'اختر عدداً لتمثيله على خط الأعداد الحقيقية:' : 'Pick a number to plot on ℝ:'}
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(samples) as Array<keyof typeof samples>).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setPickedNum(k);
                    primarySFX.playPlotPing(Math.round(samples[k].approx + 4));
                  }}
                  className={`px-3.5 py-2 rounded-xl text-sm font-black font-mono-num border ${
                    pickedNum === k
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {formatNum(samples[k].label, numeralMode)}
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
              <div className="text-sm font-black text-sky-700 dark:text-sky-300">
                {formatNum(`${info.label} ≈ ${info.approx}`, numeralMode)}
              </div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {isAr ? info.setsAr : info.setsEn}
              </div>

              <svg viewBox="0 0 360 80" className="w-full select-none pt-2">
                <line x1="15" y1="48" x2="345" y2="48" stroke="#64748b" strokeWidth="2" />
                {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((n) => {
                  const x = 140 + n * 34;
                  return (
                    <g key={n}>
                      <line x1={x} y1="42" x2={x} y2="54" stroke="#64748b" strokeWidth="1.5" />
                      <text x={x} y="70" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono-num">
                        {formatNum(n, numeralMode)}
                      </text>
                    </g>
                  );
                })}
                {info.irrationalLeg && (
                  <path
                    d={`M 140 48 L ${140 + info.irrationalLeg * 34} 48 L ${140 + info.irrationalLeg * 34} 14 Z`}
                    fill="rgba(245,158,11,0.22)"
                    stroke="#d97706"
                    strokeWidth="1.5"
                  />
                )}
                <circle
                  cx={140 + info.approx * 34}
                  cy="48"
                  r="6"
                  fill="#0284c7"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'intervals') {
    const startA = Math.min(a1, a2);
    const endA = Math.max(a1, a2);
    const startB = Math.min(b1, b2);
    const endB = Math.max(b1, b2);

    const interStart = Math.max(startA, startB);
    const interEnd = Math.min(endA, endB);
    const hasInter = interStart < interEnd || (interStart === interEnd && a1Closed && b1Closed);

    const unionStart = Math.min(startA, startB);
    const unionEnd = Math.max(endA, endB);
    const unionConnected = Math.max(startA, startB) <= Math.min(endA, endB);

    const mapX = (v: number) => 200 + v * 28;
    const fmtInterval = (s: number, e: number, c1: boolean, c2: boolean) =>
      `${c1 ? '[' : '('}${formatNum(s, numeralMode)} , ${formatNum(e, numeralMode)}${c2 ? ']' : ')'}`;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {[
              { id: 'intersect' as const, ar: 'التقاطع (س ∩ ص)', en: 'Intersection (A ∩ B)' },
              { id: 'union' as const, ar: 'الاتحاد (س ∪ ص)', en: 'Union (A ∪ B)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setIntOp(t.id);
                  primarySFX.playAlgebraLock();
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black ${
                  intOp === t.id ? 'bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-300 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isAr ? t.ar : t.en}
              </button>
            ))}
          </div>
          <div className="text-xs font-black text-violet-700 dark:text-violet-300 font-mono-num">
            {intOp === 'intersect'
              ? hasInter
                ? fmtInterval(interStart, interEnd, a1Closed && b1Closed, a2Closed && b2Closed)
                : '∅'
              : unionConnected
              ? fmtInterval(unionStart, unionEnd, a1Closed || b1Closed, a2Closed || b2Closed)
              : `${fmtInterval(startA, endA, a1Closed, a2Closed)} ∪ ${fmtInterval(startB, endB, b1Closed, b2Closed)}`}
          </div>
        </div>

        {/* SVG Number Line with Interval A, Interval B, and Result */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <svg viewBox="0 0 420 155" className="w-full max-w-[560px] mx-auto select-none">
            <line x1="20" y1="88" x2="400" y2="88" stroke="#64748b" strokeWidth="2" />
            {[-6, -4, -2, 0, 2, 4, 6].map((n) => (
              <g key={n}>
                <line x1={mapX(n)} y1="82" x2={mapX(n)} y2="94" stroke="#64748b" strokeWidth="1.5" />
                <text x={mapX(n)} y="110" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono-num">
                  {formatNum(n, numeralMode)}
                </text>
              </g>
            ))}

            {/* Interval A */}
            <line x1={mapX(startA)} y1="40" x2={mapX(endA)} y2="40" stroke="#0284c7" strokeWidth="6" />
            <circle cx={mapX(startA)} cy="40" r="6" fill={a1Closed ? '#0284c7' : '#ffffff'} stroke="#0284c7" strokeWidth="2.5" />
            <circle cx={mapX(endA)} cy="40" r="6" fill={a2Closed ? '#0284c7' : '#ffffff'} stroke="#0284c7" strokeWidth="2.5" />
            <text x="16" y="44" className="fill-sky-700 text-xs font-black">{isAr ? 'س' : 'A'}</text>

            {/* Interval B */}
            <line x1={mapX(startB)} y1="64" x2={mapX(endB)} y2="64" stroke="#059669" strokeWidth="6" />
            <circle cx={mapX(startB)} cy="64" r="6" fill={b1Closed ? '#059669' : '#ffffff'} stroke="#059669" strokeWidth="2.5" />
            <circle cx={mapX(endB)} cy="64" r="6" fill={b2Closed ? '#059669' : '#ffffff'} stroke="#059669" strokeWidth="2.5" />
            <text x="16" y="68" className="fill-emerald-700 text-xs font-black">{isAr ? 'ص' : 'B'}</text>

            {/* Shaded Operation Output */}
            {intOp === 'intersect' && hasInter && (
              <line x1={mapX(interStart)} y1="132" x2={mapX(interEnd)} y2="132" stroke="#7c3aed" strokeWidth="8" strokeLinecap="round" />
            )}
            {intOp === 'union' && unionConnected && (
              <line x1={mapX(unionStart)} y1="132" x2={mapX(unionEnd)} y2="132" stroke="#7c3aed" strokeWidth="8" strokeLinecap="round" />
            )}
            <text x="16" y="136" className="fill-violet-700 text-xs font-black">{intOp === 'intersect' ? '∩' : '∪'}</text>
          </svg>
        </div>

        {/* Endpoint Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
            <div className="flex justify-between text-xs font-black text-sky-700 dark:text-sky-300">
              <span>{isAr ? 'الفترة س' : 'Interval A'}</span>
              <span className="font-mono-num">{fmtInterval(startA, endA, a1Closed, a2Closed)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="range" min={-5} max={5} value={a1} onChange={(e) => setA1(Number(e.target.value))} className="accent-sky-600" />
              <input type="range" min={-5} max={5} value={a2} onChange={(e) => setA2(Number(e.target.value))} className="accent-sky-600" />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setA1Closed((v) => !v)} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border text-[11px] font-bold">
                {a1Closed ? (isAr ? 'البداية مغلقة [' : 'Start Closed [') : (isAr ? 'البداية مفتوحة (' : 'Start Open (')}
              </button>
              <button type="button" onClick={() => setA2Closed((v) => !v)} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border text-[11px] font-bold">
                {a2Closed ? (isAr ? 'النهاية مغلقة ]' : 'End Closed ]') : (isAr ? 'النهاية مفتوحة )' : 'End Open )')}
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
            <div className="flex justify-between text-xs font-black text-emerald-700 dark:text-emerald-300">
              <span>{isAr ? 'الفترة ص' : 'Interval B'}</span>
              <span className="font-mono-num">{fmtInterval(startB, endB, b1Closed, b2Closed)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="range" min={-5} max={5} value={b1} onChange={(e) => setB1(Number(e.target.value))} className="accent-emerald-600" />
              <input type="range" min={-5} max={5} value={b2} onChange={(e) => setB2(Number(e.target.value))} className="accent-emerald-600" />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setB1Closed((v) => !v)} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border text-[11px] font-bold">
                {b1Closed ? (isAr ? 'البداية مغلقة [' : 'Start Closed [') : (isAr ? 'البداية مفتوحة (' : 'Start Open (')}
              </button>
              <button type="button" onClick={() => setB2Closed((v) => !v)} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border text-[11px] font-bold">
                {b2Closed ? (isAr ? 'النهاية مغلقة ]' : 'End Closed ]') : (isAr ? 'النهاية مفتوحة )' : 'End Open )')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'real_ops') {
    const conjugateProd = expM + 2 - 1; // (sqrt(a) + 1)(sqrt(a) - 1) = a - 1
    const radA = Math.max(2, expM + 1);
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
        <h3 className="text-base font-black text-slate-900 dark:text-white">
          {isAr ? 'العمليات على الأعداد الحقيقية والعددان المترافقان' : 'Real Number Operations & Conjugates'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
            <div className="text-xs font-extrabold text-sky-600">{isAr ? 'جمع الجذور المتشابهة' : 'Adding Like Radicals'}</div>
            <div className="text-lg font-black font-mono-num">
              {formatNum(`${expBase}√2 + ${expN}√2 = ${expBase + expN}√2`, numeralMode)}
            </div>
            <div className="text-xs text-slate-500 font-mono-num">
              {formatNum(`${expBase}√2 − ${expN}√2 = ${expBase - expN}√2`, numeralMode)}
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
            <div className="text-xs font-extrabold text-violet-600">{isAr ? 'العددان المترافقان' : 'Conjugate Pair Product'}</div>
            <div className="text-lg font-black font-mono-num">
              {formatNum(`(√${radA} + 1)(√${radA} − 1) = ${radA} − 1 = ${radA - 1}`, numeralMode)}
            </div>
            <div className="text-xs text-slate-500 font-mono-num">
              {formatNum(`المجموع = 2√${radA} · الفرق = 2`, numeralMode)}
            </div>
            <div className="text-[11px] font-bold text-emerald-600 font-mono-num">
              {formatNum(`(√${expM + 2} + 1)(√${expM + 2} − 1) = ${conjugateProd}`, numeralMode)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { l: isAr ? 'المعامل ١' : 'Coeff 1', v: expBase, s: setExpBase },
            { l: isAr ? 'المعامل ٢' : 'Coeff 2', v: expN, s: setExpN },
            { l: isAr ? 'تحت الجذر' : 'Radicand', v: expM, s: setExpM },
          ].map((c, idx) => (
            <label key={idx} className="rounded-xl bg-white dark:bg-slate-800 border p-3 text-xs font-bold space-y-1">
              <div className="flex justify-between">
                <span>{c.l}</span>
                <span className="font-mono-num text-sky-600">{formatNum(c.v, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={1}
                max={9}
                value={c.v}
                onChange={(e) => {
                  c.s(Number(e.target.value));
                  primarySFX.playBlockSnap(Number(e.target.value));
                }}
                className="w-full accent-sky-600"
              />
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'roots') {
    const perfectSquares = [1, 4, 9, 16, 25, 36, 49, 64, 81];
    let outerSq = 1;
    let innerSq = radUnder;
    for (let k = Math.floor(Math.sqrt(radUnder)); k >= 2; k--) {
      if (radUnder % (k * k) === 0) {
        outerSq = k;
        innerSq = radUnder / (k * k);
        break;
      }
    }
    const cubeVal = expBase * expBase * expBase;

    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Square Root Simplifier */}
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="text-xs font-black text-sky-600">{isAr ? 'تبسيط الجذر التربيعي (√)' : 'Square Root Simplifier'}</div>
            <div className="flex flex-wrap gap-1.5">
              {[8, 12, 18, 20, 27, 32, 48, 50, 75].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setRadUnder(n);
                    primarySFX.playAlgebraLock();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black font-mono-num border ${
                    radUnder === n ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 dark:bg-slate-900'
                  }`}
                >
                  √{formatNum(n, numeralMode)}
                </button>
              ))}
            </div>
            <div className="text-xl font-black text-slate-900 dark:text-white font-mono-num">
              {formatNum(
                innerSq === 1
                  ? `√${radUnder} = ${outerSq}`
                  : `√${radUnder} = √(${outerSq * outerSq} × ${innerSq}) = ${outerSq}√${innerSq}`,
                numeralMode
              )}
            </div>
            <div className="text-[11px] font-bold text-slate-500 font-mono-num">
              {isAr ? 'مربعات كاملة شهيرة:' : 'Perfect Squares:'} {formatNum(perfectSquares.join(', '), numeralMode)}
            </div>
          </div>

          {/* Cube Root Builder */}
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="text-xs font-black text-violet-600">{isAr ? 'الجذر التكعيبي (∛) للمكعب' : 'Cube Root Volume Builder'}</div>
            <div className="text-xl font-black text-slate-900 dark:text-white font-mono-num">
              {formatNum(`∛${cubeVal} = ${expBase}   (${expBase} × ${expBase} × ${expBase})`, numeralMode)}
            </div>
            <input
              type="range"
              min={1}
              max={7}
              value={expBase}
              onChange={(e) => {
                setExpBase(Number(e.target.value));
                primarySFX.playBlockSnap(Number(e.target.value));
              }}
              className="w-full accent-violet-600"
            />
            <div className="text-xs font-bold text-slate-500">
              {isAr ? 'طول حرف المكعب يساوي الجذر التكعيبي لحجمه.' : 'Cube edge length = cube root of its volume.'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'exponents_p2' || variant === 'power_of_power') {
    const effResultExp =
      variant === 'power_of_power' || expLaw === 'pow'
        ? expM * expN
        : expLaw === 'mul'
        ? expM + expN
        : expLaw === 'div'
        ? expM - expN
        : -expM;

    const exprText =
      variant === 'power_of_power' || expLaw === 'pow'
        ? `(${expBase}^${expM})^${expN} = ${expBase}^(${expM}×${expN}) = ${expBase}^${effResultExp}`
        : expLaw === 'mul'
        ? `${expBase}^${expM} × ${expBase}^${expN} = ${expBase}^(${expM}+${expN}) = ${expBase}^${effResultExp}`
        : expLaw === 'div'
        ? `${expBase}^${expM} ÷ ${expBase}^${expN} = ${expBase}^(${expM}-${expN}) = ${expBase}^${effResultExp}`
        : `${expBase}^(-${expM}) = 1 / ${expBase}^${expM} = 1 / ${Math.pow(expBase, expM)}`;

    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
        {variant === 'exponents_p2' && (
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 w-fit">
            {[
              { id: 'mul' as const, ar: 'ضرب الأساسات المتشابهة', en: 'Product Law' },
              { id: 'div' as const, ar: 'قسمة الأساسات المتشابهة', en: 'Quotient Law' },
              { id: 'pow' as const, ar: 'رفع قوة لقوة', en: 'Power of Power' },
              { id: 'neg' as const, ar: 'الأس السالب والصفري', en: 'Negative & Zero' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setExpLaw(t.id);
                  primarySFX.playAlgebraLock();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                  expLaw === t.id ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isAr ? t.ar : t.en}
              </button>
            ))}
          </div>
        )}

        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 text-center space-y-2">
          <div className="text-2xl font-black text-indigo-700 dark:text-indigo-300 font-mono-num">
            {formatNum(exprText, numeralMode)}
          </div>
          <div className="text-xs font-bold text-slate-500 font-mono-num">
            {formatNum(
              `القيمة العددية = ${effResultExp >= 0 ? Math.pow(expBase, effResultExp) : `1/${Math.pow(expBase, -effResultExp)}`}`,
              numeralMode
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { l: isAr ? 'الأساس (أ)' : 'Base a', v: expBase, set: setExpBase, min: 2, max: 5 },
            { l: isAr ? 'الأس الأول (م)' : 'Power m', v: expM, set: setExpM, min: 1, max: 5 },
            { l: isAr ? 'الأس الثاني (ن)' : 'Power n', v: expN, set: setExpN, min: 1, max: 4 },
          ].map((ctl, idx) => (
            <label key={idx} className="rounded-xl bg-white dark:bg-slate-800 border p-3 text-xs font-bold space-y-1">
              <div className="flex justify-between">
                <span>{ctl.l}</span>
                <span className="font-mono-num text-indigo-600">{formatNum(ctl.v, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={ctl.min}
                max={ctl.max}
                value={ctl.v}
                onChange={(e) => {
                  ctl.set(Number(e.target.value));
                  primarySFX.playBlockSnap(Number(e.target.value));
                }}
                className="w-full accent-indigo-600"
              />
            </label>
          ))}
        </div>
      </div>
    );
  }

  // Exponential Equations Solver (Prep 3 1-2)
  const presets = [
    {
      eq: '2^(x - 1) = 8',
      stepsAr: ['نكتب 8 على صورة 2^3 فتصبح: 2^(س - 1) = 2^3', 'تساوى الأساسان (2 = 2) إذن الأس يساوي الأس: س - 1 = 3', 'إذن س = 4 ← مجموعة الحل = { 4 }'],
      stepsEn: ['Write 8 = 2^3: 2^(x - 1) = 2^3', 'Same base -> equate exponents: x - 1 = 3', 'Solution: x = 4'],
    },
    {
      eq: '5^(x + 2) = 1',
      stepsAr: ['أي أساس لا يساوي الصفر مرفوعاً للأس 0 يساوي 1 (5^0 = 1)', 'نضع الأس = 0: س + 2 = 0', 'إذن س = -2 ← مجموعة الحل = { -2 }'],
      stepsEn: ['Since a^0 = 1 for a ≠ 0, write 1 = 5^0', 'Equate exponent to 0: x + 2 = 0', 'Solution: x = -2'],
    },
    {
      eq: '3^(x - 4) = 7^(x - 4)',
      stepsAr: ['الأساسات مختلفة (3 ≠ 7) والأس متساوٍ', 'يتحقق ذلك فقط عندما يكون الأس = 0: س - 4 = 0', 'إذن س = 4 ← مجموعة الحل = { 4 }'],
      stepsEn: ['Bases differ (3 ≠ 7) while exponents match', 'Must have exponent = 0: x - 4 = 0', 'Solution: x = 4'],
    },
  ];
  const pr = presets[eqPresetIdx];

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
      <div className="flex flex-wrap gap-2">
        {presets.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setEqPresetIdx(idx);
              setEqStep(0);
              primarySFX.playClick();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono-num border ${
              eqPresetIdx === idx ? 'bg-amber-600 text-white border-amber-700' : 'bg-white dark:bg-slate-800'
            }`}
          >
            {formatNum(p.eq, numeralMode)}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {pr.stepsAr.map((st, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl border text-xs font-bold transition-all ${
              idx <= eqStep
                ? 'bg-white dark:bg-slate-800 border-amber-400 text-slate-900 dark:text-white'
                : 'bg-slate-100/60 dark:bg-slate-900/40 border-dashed border-slate-300 text-slate-400 opacity-50'
            }`}
          >
            {formatNum(`${idx + 1}. ${isAr ? st : pr.stepsEn[idx]}`, numeralMode)}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          const next = Math.min(pr.stepsAr.length - 1, eqStep + 1);
          setEqStep(next);
          if (next === pr.stepsAr.length - 1) primarySFX.playAlgebraLock();
          else primarySFX.playStepChime(next);
        }}
        className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-black"
      >
        {eqStep < pr.stepsAr.length - 1
          ? isAr ? 'الخطوة التالية في الحل' : 'Next Step'
          : isAr ? 'اكتمل الحل!' : 'Solved!'}
      </button>
    </div>
  );
};

/* =====================================================================
 * 6. FACTORING POLYNOMIALS LAB (2-1, 2-2, 2-3, 2-4 Prep 2)
 * ===================================================================== */
export const PrepFactoringLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'trinomial';

  // Trinomial roots r1, r2 -> (x + r1)(x + r2) = x^2 + (r1+r2)x + (r1*r2)
  const [r1, setR1] = useState(2);
  const [r2, setR2] = useState(3);
  const [specA, setSpecA] = useState(5);
  const [specB, setSpecB] = useState(2);
  const [specTab, setSpecTab] = useState<'diff_sq' | 'perf_sq' | 'cubes'>('diff_sq');
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    setR1(2);
    setR2(3);
    setSpecA(5);
    setSpecB(2);
    setSpecTab('diff_sq');
    setRevealed(true);
  }, [resetSignal]);

  if (variant === 'trinomial') {
    const b = r1 + r2;
    const c = r1 * r2;
    const poly = `س² ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`}س ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}`;
    const factored = `(س ${r1 >= 0 ? `+ ${r1}` : `- ${Math.abs(r1)}`})(س ${r2 >= 0 ? `+ ${r2}` : `- ${Math.abs(r2)}`})`;

    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            {isAr ? 'مختبر تحليل ثلاثية الحدود' : 'Quadratic Trinomial Factoring'}
          </h3>
          <button
            type="button"
            onClick={() => {
              setRevealed((v) => !v);
              primarySFX.playAlgebraLock();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-extrabold"
          >
            {revealed ? (isAr ? 'إخفاء التحليل للاختبار' : 'Hide Factors') : isAr ? 'إظهار التحليل' : 'Reveal Factors'}
          </button>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 text-center space-y-2">
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono-num">
            {formatNum(poly, numeralMode)}
          </div>
          {revealed && (
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono-num flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>= {formatNum(factored, numeralMode)}</span>
            </div>
          )}
          <div className="text-xs font-bold text-slate-500 font-mono-num">
            {formatNum(
              isAr
                ? `نبحث عن عددين حاصل ضربهما = ${c} ومجموعهما = ${b}`
                : `Find two numbers with product = ${c} and sum = ${b}`,
              numeralMode
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { l: isAr ? 'الجذر الأول' : 'Factor 1', v: r1, s: setR1 },
            { l: isAr ? 'الجذر الثاني' : 'Factor 2', v: r2, s: setR2 },
          ].map((ctl, i) => (
            <label key={i} className="rounded-xl bg-white dark:bg-slate-800 border p-3 text-xs font-bold space-y-1">
              <div className="flex justify-between">
                <span>{ctl.l}</span>
                <span className="font-mono-num text-violet-600">{formatNum(ctl.v, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={-6}
                max={6}
                value={ctl.v}
                onChange={(e) => {
                  const nv = Number(e.target.value);
                  if (nv === 0) return;
                  ctl.s(nv);
                  primarySFX.playBlockSnap(Math.abs(nv));
                }}
                className="w-full accent-violet-600"
              />
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'special_cases') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit">
          {[
            { id: 'diff_sq' as const, ar: 'الفرق بين مربعين (أ² - ب²)', en: 'Difference of Squares' },
            { id: 'perf_sq' as const, ar: 'المربع الكامل', en: 'Perfect Square' },
            { id: 'cubes' as const, ar: 'الفرق ومجموع مكعبين', en: 'Sum/Diff of Cubes' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSpecTab(t.id);
                primarySFX.playAlgebraLock();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                specTab === t.id ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          {specTab === 'diff_sq' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border text-center">
                <svg viewBox="0 0 180 180" className="w-40 h-40 mx-auto">
                  <rect x="20" y="20" width="140" height="140" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
                  <rect x="100" y="100" width="60" height="60" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
                  <text x="65" y="75" className="fill-sky-900 text-xs font-black font-mono-num">
                    {formatNum(`س² = ${specA * specA}`, numeralMode)}
                  </text>
                  <text x="130" y="134" textAnchor="middle" className="fill-rose-700 text-xs font-black font-mono-num">
                    {formatNum(`-${specB * specB}`, numeralMode)}
                  </text>
                </svg>
              </div>
              <div className="space-y-3 text-center md:text-start">
                <div className="text-xl font-black text-slate-900 dark:text-white font-mono-num">
                  {formatNum(`${specA}² − ${specB}² = (${specA} − ${specB})(${specA} + ${specB}) = ${(specA - specB) * (specA + specB)}`, numeralMode)}
                </div>
                <div className="text-xs font-bold text-slate-500 font-mono-num">
                  {formatNum(`س² − ${specB * specB} = (س − ${specB})(س + ${specB})`, numeralMode)}
                </div>
              </div>
            </div>
          )}

          {specTab === 'perf_sq' && (
            <div className="rounded-xl bg-white dark:bg-slate-800 border p-5 text-center space-y-2">
              <div className="text-xl font-black text-violet-700 dark:text-violet-300 font-mono-num">
                {formatNum(
                  `س² + ${2 * specB}س + ${specB * specB} = (س + ${specB})²`,
                  numeralMode
                )}
              </div>
              <div className="text-xs font-bold text-slate-500">
                {isAr ? 'الحد الأوسط = ± ٢ × جذر الأول × جذر الثالث' : 'Middle term = ±2 × √first × √last'}
              </div>
            </div>
          )}

          {specTab === 'cubes' && (
            <div className="rounded-xl bg-white dark:bg-slate-800 border p-5 text-center space-y-2">
              <div className="text-xl font-black text-rose-700 dark:text-rose-300 font-mono-num">
                {formatNum(
                  `س³ − ${specB * specB * specB} = (س − ${specB})(س² + ${specB}س + ${specB * specB})`,
                  numeralMode
                )}
              </div>
              <div className="text-sm font-black text-emerald-700 dark:text-emerald-300 font-mono-num">
                {formatNum(
                  `س³ + ${specB * specB * specB} = (س + ${specB})(س² − ${specB}س + ${specB * specB})`,
                  numeralMode
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="rounded-xl bg-white dark:bg-slate-800 border p-3 text-xs font-bold space-y-1">
              <div>{isAr ? 'أ' : 'a'}: {formatNum(specA, numeralMode)}</div>
              <input type="range" min={3} max={10} value={specA} onChange={(e) => setSpecA(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>
            <label className="rounded-xl bg-white dark:bg-slate-800 border p-3 text-xs font-bold space-y-1">
              <div>{isAr ? 'ب' : 'b'}: {formatNum(specB, numeralMode)}</div>
              <input type="range" min={1} max={5} value={specB} onChange={(e) => setSpecB(Number(e.target.value))} className="w-full accent-rose-600" />
            </label>
          </div>
        </div>
      </div>
    );
  }

  // GCF & Grouping
  const isGcf = variant === 'gcf';
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
      <h3 className="text-base font-black text-slate-900 dark:text-white">
        {isGcf
          ? isAr ? 'التحليل بإخراج العامل المشترك الأكبر (ع.م.أ)' : 'Factoring Out the GCF'
          : isAr ? 'التحليل بالتقسيم (خطوة بخطوة)' : 'Factoring by Grouping'}
      </h3>

      {isGcf ? (
        <div className="rounded-xl bg-white dark:bg-slate-800 border p-5 text-center space-y-3">
          <div className="text-xl font-black font-mono-num text-slate-900 dark:text-white">
            {formatNum(`${specA * 3}س² + ${specA * 2}س = ${specA}س (${3}س + ${2})`, numeralMode)}
          </div>
          <label className="block max-w-xs mx-auto text-xs font-bold space-y-1">
            <div>{isAr ? 'العامل المشترك العددي' : 'Common Factor'}: {formatNum(specA, numeralMode)}</div>
            <input type="range" min={2} max={9} value={specA} onChange={(e) => setSpecA(Number(e.target.value))} className="w-full accent-sky-600" />
          </label>
        </div>
      ) : (
        <div className="space-y-2.5 text-sm font-black font-mono-num">
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border">
            {formatNum(`المقدار: ${specA}س + ${specA}ص + ب س + ب ص`, numeralMode)}
          </div>
          <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 text-sky-800 dark:text-sky-200">
            {formatNum(`١) نجمع كل حدين لهما عامل مشترك: (${specA}س + ${specA}ص) + (ب س + ب ص)`, numeralMode)}
          </div>
          <div className="p-3.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 text-violet-800 dark:text-violet-200">
            {formatNum(`٢) نخرج العامل من كل قوس: ${specA}(س + ص) + ب(س + ص)`, numeralMode)}
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 text-emerald-800 dark:text-emerald-200">
            {formatNum(`٣) القوس المشترك: (س + ص)(${specA} + ب)`, numeralMode)}
          </div>
        </div>
      )}
    </div>
  );
};
