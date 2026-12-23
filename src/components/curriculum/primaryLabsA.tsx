import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Clock,
  Droplets,
  RotateCcw,
  Ruler,
  Scale,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { LabConfig } from '../../data/curriculumTypes';
import { primarySFX } from './soundFX';

export interface PrimaryLabProps {
  config: LabConfig;
  language: Language;
  numeralMode: NumeralMode;
  resetSignal: number;
}

/* ============================================================================
 * 1. PLACE VALUE HOUSE LAB (G2 Ch6, G3 Ch9, G4 U1)
 * ============================================================================ */
export const PlaceValueHouseLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'base10_999';

  // State for Base-10 (up to 999)
  const [hundreds, setHundreds] = useState<number>(2);
  const [tens, setTens] = useState<number>(4);
  const [ones, setOnes] = useState<number>(7);

  // State for 5-digit & 10-digit Big Numbers
  const [bigNumber, setBigNumber] = useState<number>(
    variant === 'big_numbers_10digit' ? 458291063 : variant === 'rounding_hill' ? 3640 : 45328
  );
  const [selectedPeriodIdx, setSelectedPeriodIdx] = useState<number | null>(null);
  const [shiftAnim, setShiftAnim] = useState<'none' | 'left'>('none');

  // Compare mode
  const [cmpA, setCmpA] = useState<number>(458290);
  const [cmpB, setCmpB] = useState<number>(458199);
  const [cmpGuess, setCmpGuess] = useState<'>' | '<' | '=' | null>(null);

  // Rounding Hill mode
  const [roundBase, setRoundBase] = useState<10 | 100 | 1000 | 10000>(100);
  const [roundAnimDir, setRoundAnimDir] = useState<'idle' | 'down' | 'up'>('idle');

  useEffect(() => {
    setHundreds(2);
    setTens(4);
    setOnes(7);
    setBigNumber(
      variant === 'big_numbers_10digit'
        ? 458291063
        : variant === 'rounding_hill'
        ? 3640
        : 45328
    );
    setSelectedPeriodIdx(null);
    setShiftAnim('none');
    setCmpA(458290);
    setCmpB(458199);
    setCmpGuess(null);
    setRoundBase(100);
    setRoundAnimDir('idle');
  }, [resetSignal, variant]);

  // --- Variant: Base-10 3-Digit House (Grade 2 Ch6) ---
  if (variant === 'base10_999') {
    const total = hundreds * 100 + tens * 10 + ones;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'بيت القيمة المكانية بمكعبات Base-10 (آحاد · عشرات · مئات)' : 'Base-10 Place Value House (H · T · O)'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? 'أضف أو فكّك المكعبات (١٠ آحاد = ١ عشرة | ١٠ عشرات = ١ مئة)'
                : 'Add, compose, or break apart Base-10 blocks (10 ones = 1 ten | 10 tens = 1 hundred)'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div dir="ltr" className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-sky-300 dark:border-sky-700 text-2xl font-black font-mono-num text-sky-600">
              {formatNum(total, numeralMode)}
            </div>
            <button
              type="button"
              onClick={() => primarySFX.speak(String(total), language)}
              className="p-2.5 rounded-xl bg-sky-600 text-white hover:bg-sky-700"
              title={isAr ? 'نطق العدد' : 'Speak Number'}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Hundreds */}
          <div className="rounded-2xl border-2 border-violet-300 dark:border-violet-800 bg-violet-50/40 dark:bg-violet-950/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-violet-800 dark:text-violet-300">
                {isAr ? 'المئات (١٠٠)' : 'Hundreds (100s)'}
              </span>
              <span className="text-xl font-black font-mono-num text-violet-700 dark:text-violet-300">
                {formatNum(hundreds, numeralMode)}
              </span>
            </div>
            <div className="min-h-[96px] flex flex-wrap gap-2 items-center justify-center p-2 rounded-xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-800">
              {Array.from({ length: hundreds }).map((_, i) => (
                <div
                  key={i}
                  className="w-11 h-11 rounded-lg bg-violet-500 border-2 border-violet-700 grid grid-cols-3 gap-0.5 p-0.5 shadow-sm"
                >
                  {Array.from({ length: 9 }).map((__, c) => (
                    <span key={c} className="bg-violet-300/60 rounded-[1px]" />
                  ))}
                </div>
              ))}
              {hundreds === 0 && <span className="text-xs text-slate-400">{isAr ? '٠ مئات' : '0 hundreds'}</span>}
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (hundreds > 0) {
                    primarySFX.playBreakApart();
                    setHundreds((h) => h - 1);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-black"
              >
                − {formatNum(100, numeralMode)}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (hundreds < 9) {
                    primarySFX.playBlockSnap(2);
                    setHundreds((h) => h + 1);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-black"
              >
                + {formatNum(100, numeralMode)}
              </button>
            </div>
          </div>

          {/* Tens */}
          <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-emerald-800 dark:text-emerald-300">
                {isAr ? 'العشرات (١٠)' : 'Tens (10s)'}
              </span>
              <span className="text-xl font-black font-mono-num text-emerald-700 dark:text-emerald-300">
                {formatNum(tens, numeralMode)}
              </span>
            </div>
            <div className="min-h-[96px] flex flex-wrap gap-1.5 items-center justify-center p-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800">
              {Array.from({ length: tens }).map((_, i) => (
                <div
                  key={i}
                  className="w-3 h-14 rounded bg-emerald-500 border border-emerald-700 flex flex-col justify-between p-0.5 shadow-xs"
                />
              ))}
              {tens === 0 && <span className="text-xs text-slate-400">{isAr ? '٠ عشرات' : '0 tens'}</span>}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (tens > 0) {
                    primarySFX.playBreakApart();
                    setTens((t) => t - 1);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-black"
              >
                − {formatNum(10, numeralMode)}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tens >= 9 && hundreds < 9) {
                    primarySFX.playScaleSettle();
                    setTens(0);
                    setHundreds((h) => h + 1);
                  } else if (tens < 12) {
                    primarySFX.playBlockSnap(1);
                    setTens((t) => t + 1);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-black"
              >
                + {formatNum(10, numeralMode)}
              </button>
              {tens >= 10 && hundreds < 9 && (
                <button
                  type="button"
                  onClick={() => {
                    primarySFX.playScaleSettle();
                    setTens((t) => t - 10);
                    setHundreds((h) => h + 1);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-white text-[11px] font-black"
                >
                  {isAr ? 'تجميع ← ١ مئة' : 'Regroup → 1H'}
                </button>
              )}
            </div>
          </div>

          {/* Ones */}
          <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-800 dark:text-amber-300">
                {isAr ? 'الآحاد (١)' : 'Ones (1s)'}
              </span>
              <span className="text-xl font-black font-mono-num text-amber-700 dark:text-amber-300">
                {formatNum(ones, numeralMode)}
              </span>
            </div>
            <div className="min-h-[96px] flex flex-wrap gap-1.5 items-center justify-center p-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800">
              {Array.from({ length: ones }).map((_, i) => (
                <div
                  key={i}
                  className="w-4 h-4 rounded bg-amber-400 border border-amber-700 shadow-xs"
                />
              ))}
              {ones === 0 && <span className="text-xs text-slate-400">{isAr ? '٠ آحاد' : '0 ones'}</span>}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (ones > 0) {
                    primarySFX.playBlockSnap(0);
                    setOnes((o) => o - 1);
                  } else if (tens > 0) {
                    primarySFX.playBreakApart();
                    setTens((t) => t - 1);
                    setOnes(9);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-black"
              >
                − {formatNum(1, numeralMode)}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (ones === 9) {
                    primarySFX.playScaleSettle();
                    setOnes(0);
                    if (tens === 9 && hundreds < 9) {
                      setTens(0);
                      setHundreds((h) => h + 1);
                    } else {
                      setTens((t) => t + 1);
                    }
                  } else {
                    primarySFX.playBlockSnap(0);
                    setOnes((o) => o + 1);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-black"
              >
                + {formatNum(1, numeralMode)}
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Form Bar */}
        <div className="rounded-xl bg-slate-100 dark:bg-slate-800 px-4 py-3 flex flex-wrap items-center justify-center gap-2 text-base font-black font-mono-num">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {isAr ? 'الصيغة الممتدة:' : 'Expanded Form:'}
          </span>
          <span dir="ltr" className="text-violet-600">{formatNum(hundreds * 100, numeralMode)}</span>
          <span>+</span>
          <span dir="ltr" className="text-emerald-600">{formatNum(tens * 10, numeralMode)}</span>
          <span>+</span>
          <span dir="ltr" className="text-amber-600">{formatNum(ones, numeralMode)}</span>
          <span>=</span>
          <span dir="ltr" className="text-sky-600">{formatNum(total, numeralMode)}</span>
        </div>
      </div>
    );
  }

  // --- Variant: Rounding Hill (Grade 4 U1 L7) ---
  if (variant === 'rounding_hill') {
    const lower = Math.floor(bigNumber / roundBase) * roundBase;
    const upper = lower + roundBase;
    const midpoint = lower + roundBase / 2;
    const goesUp = bigNumber >= midpoint;
    const roundedVal = goesUp ? upper : lower;
    const progressPct = Math.max(4, Math.min(96, ((bigNumber - lower) / roundBase) * 100));

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'تلة التقريب التفاعلية (Rounding Hill)' : 'Interactive Rounding Hill Roller'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? 'حرّك الكرة الرقمية وشاهد هل تتدحرج للأدنى (أقل من ٥) أم للقمة التالية (٥ فأكثر)!'
                : 'Move the number ball and roll it to see whether it rounds down (<5) or up (>=5)!'}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([10, 100, 1000, 10000] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => {
                  primarySFX.playBlockSnap();
                  setRoundBase(b);
                  setRoundAnimDir('idle');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono-num ${
                  roundBase === b
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? `لأقرب ${formatNum(b, numeralMode)}` : `Nearest ${b}`}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Rounding Hill */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-gradient-to-b from-sky-50 to-emerald-50 dark:from-slate-900 dark:to-slate-800 p-4">
          <svg viewBox="0 0 400 180" className="w-full max-w-xl mx-auto h-48 overflow-visible">
            <path
              d="M 20 155 Q 200 10 380 155"
              fill="none"
              stroke="#10B981"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line x1="200" y1="30" x2="200" y2="160" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="2" />
            <text x="200" y="175" textAnchor="middle" className="fill-slate-500 text-[11px] font-bold">
              {formatNum(midpoint, numeralMode)}
            </text>
            <text x="35" y="175" textAnchor="middle" className="fill-sky-600 text-[12px] font-black">
              {formatNum(lower, numeralMode)}
            </text>
            <text x="365" y="175" textAnchor="middle" className="fill-emerald-600 text-[12px] font-black">
              {formatNum(upper, numeralMode)}
            </text>
            {/* Rolling Ball */}
            {(() => {
              const t =
                roundAnimDir === 'down'
                  ? 0.04
                  : roundAnimDir === 'up'
                  ? 0.96
                  : progressPct / 100;
              const bx = 20 + t * 360;
              const by = (1 - t) * (1 - t) * 155 + 2 * (1 - t) * t * 10 + t * t * 155;
              return (
                <g style={{ transition: 'all 450ms cubic-bezier(0.22,1,0.36,1)' }}>
                  <circle cx={bx} cy={by - 14} r="16" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
                  <text x={bx} y={by - 10} textAnchor="middle" className="fill-white text-[10px] font-black">
                    {formatNum(bigNumber, numeralMode)}
                  </text>
                </g>
              );
            })()}
          </svg>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <input
              type="range"
              min={lower}
              max={upper}
              step={Math.max(1, Math.floor(roundBase / 20))}
              value={Math.min(upper, Math.max(lower, bigNumber))}
              onChange={(e) => {
                setRoundAnimDir('idle');
                setBigNumber(Number(e.target.value));
              }}
              className="w-60 accent-emerald-600"
            />
            <button
              type="button"
              onClick={() => {
                primarySFX.playBallRoll(goesUp);
                setRoundAnimDir(goesUp ? 'up' : 'down');
                primarySFX.speak(String(roundedVal), language);
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAr ? 'دحرجة الكرة للتقريب!' : 'Roll to Round!'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 text-center text-sm font-black font-mono-num">
          {formatNum(bigNumber, numeralMode)} ≈{' '}
          <span className="text-emerald-600 text-lg">{formatNum(roundedVal, numeralMode)}</span>
        </div>
      </div>
    );
  }

  // --- Variant: Compare & Order Large Numbers (Grade 4 U1 L5-L6) ---
  if (variant === 'compare_order_big') {
    const sA = String(cmpA).padStart(7, '0');
    const sB = String(cmpB).padStart(7, '0');
    const realAns: '>' | '<' | '=' = cmpA > cmpB ? '>' : cmpA < cmpB ? '<' : '=';
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مقارنة وترتيب الأعداد الكبيرة خانة بخانة' : 'Digit-by-Digit Big Number Comparator'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'ابدأ المقارنة من أقصى اليسار (أكبر خانة)' : 'Compare starting from the leftmost highest place value'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              primarySFX.playBlockSnap();
              const base = 400000 + Math.floor(Math.random() * 500000);
              setCmpA(base);
              setCmpB(base + (Math.random() > 0.5 ? 1200 : -950));
              setCmpGuess(null);
            }}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black"
          >
            {isAr ? 'توليد أعداد جديدة' : 'New Numbers'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { labelAr: 'العدد الأول', labelEn: 'Number A', val: cmpA, setVal: setCmpA, digits: sA },
            { labelAr: 'العدد الثاني', labelEn: 'Number B', val: cmpB, setVal: setCmpB, digits: sB },
          ].map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-500">{isAr ? item.labelAr : item.labelEn}</span>
                <input
                  type="number"
                  value={item.val}
                  onChange={(e) => {
                    setCmpGuess(null);
                    item.setVal(Math.max(0, Math.min(9999999, Number(e.target.value) || 0)));
                  }}
                  className="w-36 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-black font-mono-num text-center"
                />
              </div>
              <div dir="ltr" className="grid grid-cols-7 gap-1 pt-2">
                {item.digits.split('').map((d, di) => {
                  const diffHere = sA[di] !== sB[di] && sA.slice(0, di) === sB.slice(0, di);
                  return (
                    <div
                      key={di}
                      className={`h-10 rounded-lg flex items-center justify-center text-sm font-black font-mono-num border ${
                        diffHere
                          ? 'bg-amber-100 dark:bg-amber-900/50 border-amber-500 text-amber-800 dark:text-amber-200 scale-105'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {formatNum(d, numeralMode)}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {(['>', '=', '<'] as const).map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => {
                setCmpGuess(sym);
                if (sym === realAns) primarySFX.speakCorrect(language);
                else primarySFX.speakRetry(language);
              }}
              className={`w-16 h-12 rounded-xl text-2xl font-black border-2 transition-all ${
                cmpGuess === sym
                  ? sym === realAns
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-rose-600 text-white border-rose-700'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
              }`}
            >
              {sym}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --- Variant: 5-Digit or 10-Digit Place Value Chart + x10 Shift Machine (G3 Ch9 & G4 U1) ---
  const isTenDigit = variant === 'big_numbers_10digit';
  const maxCols = isTenDigit ? 10 : 5;
  const padded = String(Math.max(0, Math.floor(bigNumber)))
    .padStart(maxCols, '0')
    .slice(-maxCols);

  const placeNamesAr = isTenDigit
    ? ['المليار', 'مئات الملايين', 'عشرات الملايين', 'الملايين', 'مئات الألوف', 'عشرات الألوف', 'الألوف', 'المئات', 'العشرات', 'الآحاد']
    : ['عشرات الألوف', 'الألوف', 'المئات', 'العشرات', 'الآحاد'];
  const placeNamesEn = isTenDigit
    ? ['Billions', '100-Mil', '10-Mil', 'Millions', '100-Th', '10-Th', 'Thousands', 'Hundreds', 'Tens', 'Ones']
    : ['Ten-Thousands', 'Thousands', 'Hundreds', 'Tens', 'Ones'];

  const periodColors = isTenDigit
    ? [
        'bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-200',
        'bg-violet-50 border-violet-300 text-violet-800 dark:bg-violet-950/30 dark:border-violet-800 dark:text-violet-200',
        'bg-violet-50 border-violet-300 text-violet-800 dark:bg-violet-950/30 dark:border-violet-800 dark:text-violet-200',
        'bg-violet-50 border-violet-300 text-violet-800 dark:bg-violet-950/30 dark:border-violet-800 dark:text-violet-200',
        'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200',
        'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200',
        'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200',
        'bg-sky-50 border-sky-300 text-sky-800 dark:bg-sky-950/30 dark:border-sky-800 dark:text-sky-200',
        'bg-sky-50 border-sky-300 text-sky-800 dark:bg-sky-950/30 dark:border-sky-800 dark:text-sky-200',
        'bg-sky-50 border-sky-300 text-sky-800 dark:bg-sky-950/30 dark:border-sky-800 dark:text-sky-200',
      ]
    : [
        'bg-emerald-50 border-emerald-300 text-emerald-800',
        'bg-emerald-50 border-emerald-300 text-emerald-800',
        'bg-sky-50 border-sky-300 text-sky-800',
        'bg-sky-50 border-sky-300 text-sky-800',
        'bg-sky-50 border-sky-300 text-sky-800',
      ];

  const expandedParts = padded
    .split('')
    .map((ch, idx) => {
      const d = Number(ch);
      if (d === 0) return null;
      const power = maxCols - 1 - idx;
      return d * Math.pow(10, power);
    })
    .filter((v): v is number => v !== null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {isTenDigit
              ? isAr
                ? 'جدول القيمة المكانية للأعداد الكبيرة (الوحدات · الألوف · الملايين · المليار)'
                : 'Big Numbers Place Value Chart (Ones · Thousands · Millions · Billions)'
              : isAr
              ? 'بيت القيمة المكانية (حتى عشرات الألوف)'
              : '5-Digit Place Value House (Up to Ten-Thousands)'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isAr
              ? 'اضغط على أي رقم لتبديله واكتشاف قيمته، أو استخدم آلة الضرب ×١٠ لتحريك الأرقام لليسار'
              : 'Tap any digit to inspect its Place vs Value, or use the ×10 Shift Machine'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              primarySFX.playBlockSnap(2);
              setShiftAnim('left');
              setTimeout(() => setShiftAnim('none'), 350);
              setBigNumber((n) => {
                const limit = Math.pow(10, maxCols) - 1;
                return n * 10 <= limit ? n * 10 : Math.floor(n / 10);
              });
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black"
          >
            × {formatNum(10, numeralMode)} {isAr ? '(إزاحة لليسار)' : '(Shift Left)'}
          </button>
          <button
            type="button"
            onClick={() => {
              primarySFX.playClick();
              setBigNumber((n) => Math.max(1, Math.floor(n / 10)));
            }}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black"
          >
            ÷ {formatNum(10, numeralMode)}
          </button>
        </div>
      </div>

      {/* Period Digit Matrix */}
      <div
        dir="ltr"
        className={`grid gap-1.5 transition-transform duration-300 ${
          shiftAnim === 'left' ? '-translate-x-2' : ''
        }`}
        style={{ gridTemplateColumns: `repeat(${maxCols}, minmax(0, 1fr))` }}
      >
        {padded.split('').map((digit, idx) => {
          const isSelected = selectedPeriodIdx === idx;
          return (
            <div
              key={idx}
              className={`rounded-xl border p-2 flex flex-col items-center gap-1.5 transition-all ${
                periodColors[idx]
              } ${isSelected ? 'ring-2 ring-sky-500 scale-105' : ''}`}
            >
              <span className="text-[9px] sm:text-[10px] font-black text-center leading-tight min-h-[24px] flex items-center">
                {isAr ? placeNamesAr[idx] : placeNamesEn[idx]}
              </span>
              <button
                type="button"
                onClick={() => {
                  primarySFX.playBlockSnap(maxCols - idx);
                  setSelectedPeriodIdx(idx);
                }}
                className="w-full h-11 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xl font-black font-mono-num text-slate-900 dark:text-white"
              >
                {formatNum(digit, numeralMode)}
              </button>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    primarySFX.playBlockSnap(1);
                    const arr = padded.split('');
                    arr[idx] = String((Number(arr[idx]) + 1) % 10);
                    setBigNumber(Number(arr.join('')));
                    setSelectedPeriodIdx(idx);
                  }}
                  className="px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-800 text-[10px] font-black"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => {
                    primarySFX.playBlockSnap(0);
                    const arr = padded.split('');
                    arr[idx] = String((Number(arr[idx]) + 9) % 10);
                    setBigNumber(Number(arr.join('')));
                    setSelectedPeriodIdx(idx);
                  }}
                  className="px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-800 text-[10px] font-black"
                >
                  −
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Digit Value Inspector + Standard / Expanded Readout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1">
          <div className="text-xs font-bold text-slate-500">
            {isAr ? 'الصيغة القياسية (Standard Form):' : 'Standard Form:'}
          </div>
          <div dir="ltr" className="text-2xl font-black font-mono-num text-sky-600">
            {formatNum(bigNumber.toLocaleString('en-US'), numeralMode)}
          </div>
          {selectedPeriodIdx !== null && (
            <div className="text-xs font-extrabold text-amber-600 pt-1">
              {isAr
                ? `الرقم ${formatNum(padded[selectedPeriodIdx], numeralMode)} في خانة ${
                    placeNamesAr[selectedPeriodIdx]
                  } قيمته = ${formatNum(
                    (
                      Number(padded[selectedPeriodIdx]) *
                      Math.pow(10, maxCols - 1 - selectedPeriodIdx)
                    ).toLocaleString('en-US'),
                    numeralMode
                  )}`
                : `Digit ${padded[selectedPeriodIdx]} in ${placeNamesEn[selectedPeriodIdx]} = ${(
                    Number(padded[selectedPeriodIdx]) *
                    Math.pow(10, maxCols - 1 - selectedPeriodIdx)
                  ).toLocaleString('en-US')}`}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1">
          <div className="text-xs font-bold text-slate-500">
            {isAr ? 'الصيغة الممتدة (Expanded Form):' : 'Expanded Form:'}
          </div>
          <div dir="ltr" className="text-xs sm:text-sm font-black font-mono-num text-emerald-700 dark:text-emerald-300 break-words">
            {expandedParts.length
              ? expandedParts.map((v) => formatNum(v.toLocaleString('en-US'), numeralMode)).join(' + ')
              : formatNum(0, numeralMode)}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. COLUMN ARITHMETIC LAB (G2 Ch2/3/8, G3 Ch4/10, G4 U2)
 * ============================================================================ */
export const ColumnArithmeticLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'add_2digit_regroup';

  const [numA, setNumA] = useState<number>(config.defaultA ?? (variant === 'sub_2digit_borrow' ? 42 : 37));
  const [numB, setNumB] = useState<number>(config.defaultB ?? (variant === 'sub_2digit_borrow' ? 18 : 25));
  const [regrouped, setRegrouped] = useState<boolean>(false);
  const [showEstimate, setShowEstimate] = useState<boolean>(false);
  const [propMode, setPropMode] = useState<'comm' | 'assoc' | 'ident'>('comm');

  useEffect(() => {
    setNumA(config.defaultA ?? (variant === 'sub_2digit_borrow' ? 42 : variant === 'vertical_mult_g3' ? 24 : 37));
    setNumB(config.defaultB ?? (variant === 'sub_2digit_borrow' ? 18 : variant === 'vertical_mult_g3' ? 6 : 25));
    setRegrouped(false);
    setShowEstimate(false);
    setPropMode('comm');
  }, [resetSignal, variant, config.defaultA, config.defaultB]);

  // --- Grade 4 U2: Properties of Addition Balancer ---
  if (variant === 'add_properties_g4') {
    const a = 24;
    const b = 15;
    const c = 10;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر خواص عملية الجمع (الإبدال · الدمج · المحايد)' : 'Properties of Addition Explorer'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'تأكد من توازن الكفتين في كل خاصية رياضية' : 'Verify equilibrium on both sides for each property'}
            </p>
          </div>
          <div className="flex gap-1.5">
            {([
              { id: 'comm', ar: 'الإبدال', en: 'Commutative' },
              { id: 'assoc', ar: 'الدمج', en: 'Associative' },
              { id: 'ident', ar: 'المحايد الجمعي', en: 'Additive Identity' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  primarySFX.playScaleSettle();
                  setPropMode(m.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                  propMode === m.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? m.ar : m.en}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 p-6 text-center space-y-3">
          {propMode === 'comm' && (
            <>
              <div dir="ltr" className="text-2xl sm:text-3xl font-black font-mono-num text-sky-600">
                {formatNum(`${a} + ${b} = ${b} + ${a} = ${a + b}`, numeralMode)}
              </div>
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {isAr ? 'تبديل ترتيب العددين المجموعين لا يغير المجموع' : 'Changing the order of addends does not change the sum'}
              </p>
            </>
          )}
          {propMode === 'assoc' && (
            <>
              <div dir="ltr" className="text-2xl sm:text-3xl font-black font-mono-num text-violet-600">
                {formatNum(`(${a} + ${b}) + ${c} = ${a} + (${b} + ${c}) = ${a + b + c}`, numeralMode)}
              </div>
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {isAr ? 'تغيير الأقواس لتجميع أي عددين معاً يعطي نفس الناتج' : 'Changing the grouping of addends gives the same sum'}
              </p>
            </>
          )}
          {propMode === 'ident' && (
            <>
              <div dir="ltr" className="text-2xl sm:text-3xl font-black font-mono-num text-amber-600">
                {formatNum(`${a} + 0 = 0 + ${a} = ${a}`, numeralMode)}
              </div>
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {isAr ? 'الصفر هو العنصر المحايد الجمعي' : 'Zero (0) is the Additive Identity Element'}
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  // --- Grade 3 Ch10: Vertical Multiplication (2-digit x 1-digit) ---
  if (variant === 'vertical_mult_g3') {
    const tensPart = Math.floor(numA / 10) * 10;
    const onesPart = numA % 10;
    const prodOnes = onesPart * numB;
    const prodTens = tensPart * numB;
    const total = numA * numB;

    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'الضرب الرأسي بتفكيك العشرات والآحاد' : 'Vertical Multiplication (Tens & Ones Breakdown)'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'اضرب الآحاد أولاً ثم العشرات واجمع الناتجين الجزئيين' : 'Multiply ones first, then tens, and add partial products'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={11}
              max={99}
              value={numA}
              onChange={(e) => {
                primarySFX.playBlockSnap();
                setNumA(Math.max(10, Math.min(99, Number(e.target.value) || 10)));
              }}
              className="w-16 px-2 py-1 rounded-lg border text-center font-black font-mono-num"
            />
            <span className="font-black">×</span>
            <input
              type="number"
              min={2}
              max={9}
              value={numB}
              onChange={(e) => {
                primarySFX.playBlockSnap();
                setNumB(Math.max(2, Math.min(9, Number(e.target.value) || 2)));
              }}
              className="w-14 px-2 py-1 rounded-lg border text-center font-black font-mono-num"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div dir="ltr" className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 font-mono-num text-right max-w-xs mx-auto w-full space-y-1">
            <div className="text-3xl font-black tracking-widest">{formatNum(numA, numeralMode)}</div>
            <div className="text-3xl font-black tracking-widest border-b-4 border-slate-900 dark:border-white pb-2">
              × {formatNum(numB, numeralMode)}
            </div>
            <div className="text-xl font-bold text-amber-600 pt-1">
              {formatNum(prodOnes, numeralMode)} <span className="text-xs text-slate-400">({formatNum(`${onesPart}×${numB}`, numeralMode)})</span>
            </div>
            <div className="text-xl font-bold text-emerald-600 border-b-2 border-slate-300 pb-1">
              + {formatNum(prodTens, numeralMode)} <span className="text-xs text-slate-400">({formatNum(`${tensPart}×${numB}`, numeralMode)})</span>
            </div>
            <div className="text-3xl font-black text-indigo-600 pt-1">{formatNum(total, numeralMode)}</div>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-5 space-y-2 text-center">
            <div className="text-xs font-bold text-slate-500">{isAr ? 'مجموع النواتج الجزئية' : 'Partial Products Sum'}</div>
            <div dir="ltr" className="text-xl font-black font-mono-num">
              {formatNum(`${prodTens} + ${prodOnes} = ${total}`, numeralMode)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Addition / Subtraction Vertical Column Lab with Regrouping ---
  const isSub = variant === 'sub_2digit_borrow' || (variant === 'add_sub_3digit' && config.operation === 'sub');
  const safeA = isSub ? Math.max(numA, numB) : numA;
  const safeB = isSub ? Math.min(numA, numB) : numB;
  const result = isSub ? safeA - safeB : safeA + safeB;

  const onesA = safeA % 10;
  const tensA = Math.floor((safeA % 100) / 10);
  const onesB = safeB % 10;
  const needsRegroupAdd = !isSub && onesA + onesB >= 10;
  const needsBorrowSub = isSub && onesA < onesB;

  const round10 = (v: number) => Math.round(v / 10) * 10;
  const estResult = isSub ? round10(safeA) - round10(safeB) : round10(safeA) + round10(safeB);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {isSub
              ? isAr
                ? 'الطرح الرأسي مع تفكيك العشرة (الاستلاف)'
                : 'Vertical Subtraction with Breaking Apart a Ten'
              : isAr
              ? 'الجمع الرأسي مع إعادة التجميع (حمل العشرة)'
              : 'Vertical Addition with Regrouping (Carry a Ten)'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isAr
              ? 'غيّر الأرقام وجرّب زر إعادة التجميع أو التفكيك بالصوت الواقعي'
              : 'Adjust numbers and click Regroup / Break Apart with tactile woodblock audio'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="number"
            min={10}
            max={999}
            value={numA}
            onChange={(e) => {
              setRegrouped(false);
              setNumA(Math.max(10, Math.min(999, Number(e.target.value) || 10)));
            }}
            className="w-20 px-2 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-center font-black font-mono-num"
          />
          <span className="text-lg font-black">{isSub ? '−' : '+'}</span>
          <input
            type="number"
            min={1}
            max={999}
            value={numB}
            onChange={(e) => {
              setRegrouped(false);
              setNumB(Math.max(1, Math.min(999, Number(e.target.value) || 1)));
            }}
            className="w-20 px-2 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-center font-black font-mono-num"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Vertical Algorithm Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 flex flex-col items-center space-y-3">
          {regrouped && (
            <div className="px-3 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-xs font-black">
              {isSub
                ? isAr
                  ? `فككنا ١ عشرة ← أصبح الآحاد ${formatNum(onesA + 10, numeralMode)} والعشرات ${formatNum(tensA - 1, numeralMode)}`
                  : `Broke 1 Ten → Ones=${onesA + 10}, Tens=${tensA - 1}`
                : isAr
                ? `جمعنا الآحاد (${formatNum(onesA + onesB, numeralMode)}) ← حملنا +١ إلى خانة العشرات!`
                : `Ones=${onesA + onesB} → Carried +1 Ten!`}
            </div>
          )}

          <div dir="ltr" className="font-mono-num text-right w-44 space-y-1">
            <div className="text-4xl font-black tracking-widest text-slate-900 dark:text-white">
              {formatNum(safeA, numeralMode)}
            </div>
            <div className="text-4xl font-black tracking-widest text-slate-700 dark:text-slate-200 border-b-4 border-slate-900 dark:border-white pb-2">
              {isSub ? '− ' : '+ '}
              {formatNum(safeB, numeralMode)}
            </div>
            <div className="text-4xl font-black tracking-widest text-emerald-600 pt-2">
              {formatNum(result, numeralMode)}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {(needsRegroupAdd || needsBorrowSub) && (
              <button
                type="button"
                onClick={() => {
                  if (isSub) primarySFX.playBreakApart();
                  else primarySFX.playScaleSettle();
                  setRegrouped(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black"
              >
                {isSub
                  ? isAr
                    ? 'تفكيك ١ عشرة إلى ١٠ آحاد'
                    : 'Break 1 Ten → 10 Ones'
                  : isAr
                  ? 'إعادة تجميع ١٠ آحاد إلى ١ عشرة'
                  : 'Regroup 10 Ones → 1 Ten'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                primarySFX.playStepChime(1);
                setShowEstimate((s) => !s);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black"
            >
              {isAr ? 'التحقق بالتقدير (لأقرب ١٠)' : 'Estimate Check (Nearest 10)'}
            </button>
          </div>

          {showEstimate && (
            <div dir="ltr" className="text-xs font-black font-mono-num text-indigo-600">
              {formatNum(
                `${round10(safeA)} ${isSub ? '−' : '+'} ${round10(safeB)} ≈ ${estResult}`,
                numeralMode
              )}
            </div>
          )}
        </div>

        {/* Visual Base-10 Representation of Top Number */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
          <div className="text-xs font-black text-slate-600 dark:text-slate-300">
            {isAr ? 'تمثيل مكعبات العشرات والآحاد التوضيحي:' : 'Base-10 Visual Blocks:'}
          </div>
          <div className="flex flex-wrap items-center gap-2 min-h-[96px] p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            {Array.from({ length: Math.min(9, Math.max(0, regrouped && isSub ? tensA - 1 : tensA)) }).map((_, i) => (
              <div
                key={`t-${i}`}
                className="w-3 h-14 rounded bg-emerald-500 border border-emerald-700"
                title="10"
              />
            ))}
            {Array.from({ length: Math.min(19, regrouped && isSub ? onesA + 10 : onesA) }).map((_, i) => (
              <div
                key={`o-${i}`}
                className="w-4 h-4 rounded bg-amber-400 border border-amber-700"
                title="1"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. REALISTIC CLOCK LAB (G1 Ch8, G2 Ch4, G3 Ch2, G4 U3)
 * ============================================================================ */
export const RealisticClockLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'exact_min_elapsed';

  const [totalMinutes, setTotalMinutes] = useState<number>(3 * 60 + 15); // 03:15
  const [elapsedAdd, setElapsedAdd] = useState<number>(45);
  const [draggingHand, setDraggingHand] = useState<'minute' | 'hour' | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setTotalMinutes(variant === 'oclock_half' ? 3 * 60 : 3 * 60 + 15);
    setElapsedAdd(45);
    setDraggingHand(null);
  }, [resetSignal, variant]);

  const hours24 = Math.floor((totalMinutes % 720) / 60);
  const displayHour = hours24 === 0 ? 12 : hours24;
  const mins = totalMinutes % 60;

  const minAngle = mins * 6;
  const hourAngle = (displayHour % 12) * 30 + mins * 0.5;

  const endTotal = (totalMinutes + elapsedAdd) % 720;
  const endHour = Math.floor(endTotal / 60) === 0 ? 12 : Math.floor(endTotal / 60);
  const endMin = endTotal % 60;

  const formatTimeStr = (h: number, m: number) =>
    `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg || !draggingHand) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let deg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;

    if (draggingHand === 'minute') {
      const snappedMin =
        variant === 'oclock_half'
          ? Math.round(deg / 180) * 30 % 60
          : variant === 'five_min_elapsed'
          ? Math.round(deg / 30) * 5 % 60
          : Math.round(deg / 6) % 60;
      const newTotal = hours24 * 60 + snappedMin;
      if (newTotal !== totalMinutes) {
        primarySFX.playClockTick(false);
        if (snappedMin === 0) primarySFX.playClockChime();
        setTotalMinutes(newTotal);
      }
    } else {
      const newH = Math.round(deg / 30) % 12;
      const newTotal = newH * 60 + mins;
      if (newTotal !== totalMinutes) {
        primarySFX.playClockTick(true);
        setTotalMinutes(newTotal);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
        <div className="flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-sky-600 shrink-0" />
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'الساعة التناظرية والرقمية التفاعلية' : 'Interactive Mechanical Analog & Digital Clock'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? 'اسحب عقرب الدقائق أو الساعات مباشرة مع صوت التروس، أو احسب الوقت المنقضي'
                : 'Drag the hour/minute hands directly with gear ticks, or calculate elapsed time'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            primarySFX.playClockChime();
            primarySFX.speak(
              isAr ? `الساعة الآن ${displayHour} و ${mins} دقيقة` : `The time is ${displayHour} ${mins}`,
              language
            );
          }}
          className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black flex items-center gap-1.5"
        >
          <Volume2 className="w-4 h-4" />
          <span>{isAr ? 'نطق الوقت' : 'Speak Time'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
        {/* Realistic SVG Analog Clock */}
        <div className="flex justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 240 240"
            className="w-64 h-64 select-none touch-none drop-shadow-md"
            onPointerMove={(e) => {
              if (draggingHand) updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => setDraggingHand(null)}
            onPointerLeave={() => setDraggingHand(null)}
          >
            {/* Outer Brass/Slate Bezel */}
            <circle cx="120" cy="120" r="110" fill="#0F172A" />
            <circle cx="120" cy="120" r="102" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />

            {/* Minute & Hour Ticks */}
            {Array.from({ length: 60 }).map((_, idx) => {
              const angle = (idx * 6 * Math.PI) / 180;
              const isMajor = idx % 5 === 0;
              const r1 = isMajor ? 88 : 94;
              const r2 = 98;
              return (
                <line
                  key={idx}
                  x1={120 + r1 * Math.sin(angle)}
                  y1={120 - r1 * Math.cos(angle)}
                  x2={120 + r2 * Math.sin(angle)}
                  y2={120 - r2 * Math.cos(angle)}
                  stroke={isMajor ? '#0F172A' : '#94A3B8'}
                  strokeWidth={isMajor ? 2.5 : 1}
                />
              );
            })}

            {/* Numbers 1–12 */}
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
              const angle = (n * 30 * Math.PI) / 180;
              const x = 120 + 74 * Math.sin(angle);
              const y = 120 - 74 * Math.cos(angle) + 5;
              return (
                <text
                  key={n}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  className="fill-slate-900 text-[15px] font-black pointer-events-none"
                >
                  {formatNum(n, numeralMode)}
                </text>
              );
            })}

            {/* Hour Hand */}
            <g transform={`rotate(${hourAngle} 120 120)`}>
              <line
                x1="120"
                y1="126"
                x2="120"
                y2="68"
                stroke="#0284C7"
                strokeWidth="7"
                strokeLinecap="round"
                className="cursor-grab"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingHand('hour');
                }}
              />
            </g>

            {/* Minute Hand */}
            <g transform={`rotate(${minAngle} 120 120)`}>
              <line
                x1="120"
                y1="130"
                x2="120"
                y2="34"
                stroke="#EF4444"
                strokeWidth="4.5"
                strokeLinecap="round"
                className="cursor-grab"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingHand('minute');
                }}
              />
              <circle
                cx="120"
                cy="38"
                r="7"
                fill="#EF4444"
                className="cursor-grab opacity-80"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingHand('minute');
                }}
              />
            </g>

            <circle cx="120" cy="120" r="6" fill="#0F172A" />
          </svg>
        </div>

        {/* Digital Readout, Step Controls & Elapsed Time */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-900 text-emerald-400 p-4 text-center border-4 border-slate-700 shadow-inner">
            <div className="text-[11px] font-bold text-slate-400 mb-1">
              {isAr ? 'الساعة الرقمية' : 'Digital Readout'}
            </div>
            <div dir="ltr" className="text-4xl font-black font-mono-num tracking-widest">
              {formatNum(formatTimeStr(displayHour, mins), numeralMode)}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {(variant === 'oclock_half' ? [30, 60] : [1, 5, 15, 60]).map((stepMin) => (
              <button
                key={stepMin}
                type="button"
                onClick={() => {
                  primarySFX.playClockTick(stepMin === 60);
                  setTotalMinutes((t) => (t + stepMin) % 720);
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black font-mono-num hover:border-sky-400"
              >
                + {formatNum(stepMin, numeralMode)} {isAr ? 'د' : 'm'}
              </button>
            ))}
          </div>

          {/* Elapsed Time & Units (G3 Ch2 / G4 U3) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-black text-slate-700 dark:text-slate-200">
              <span>{isAr ? 'الوقت المنقضي (أضف دقائق):' : 'Elapsed Time (+minutes):'}</span>
              <span className="font-mono-num text-indigo-600">
                +{formatNum(elapsedAdd, numeralMode)} {isAr ? 'دقيقة' : 'min'}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={180}
              step={5}
              value={elapsedAdd}
              onChange={(e) => {
                primarySFX.playClockTick(false);
                setElapsedAdd(Number(e.target.value));
              }}
              className="w-full accent-indigo-600"
            />
            <div dir="ltr" className="text-center text-sm font-black font-mono-num text-slate-900 dark:text-white pt-1">
              {formatNum(formatTimeStr(displayHour, mins), numeralMode)} + {formatNum(elapsedAdd, numeralMode)}m →{' '}
              <span className="text-emerald-600">
                {formatNum(formatTimeStr(endHour, endMin), numeralMode)}
              </span>
            </div>
            {variant === 'time_units_g4' && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span>• {isAr ? 'الأسبوع = ٧ أيام' : '1 Week = 7 Days'}</span>
                <span>• {isAr ? 'اليوم = ٢٤ ساعة' : '1 Day = 24 Hours'}</span>
                <span>• {isAr ? 'الساعة = ٦٠ دقيقة' : '1 Hour = 60 Min'}</span>
                <span>• {isAr ? 'الدقيقة = ٦٠ ثانية' : '1 Min = 60 Sec'}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. GRADUATED CYLINDER & CAPACITY/WEIGHT LAB (G2 Ch7, G4 U3 L2)
 * ============================================================================ */
export const GraduatedCylinderLab: React.FC<PrimaryLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const showMassTab = config.variant === 'mass_and_capacity_g4';
  const [subTab, setSubTab] = useState<'capacity' | 'mass'>('capacity');
  const [mlAmount, setMlAmount] = useState<number>(500);
  const [massGrams, setMassGrams] = useState<number>(1500);

  useEffect(() => {
    setSubTab('capacity');
    setMlAmount(500);
    setMassGrams(1500);
  }, [resetSignal]);

  const fillPct = Math.min(100, (mlAmount / 2000) * 100);
  const litersVal = (mlAmount / 1000).toFixed(2).replace(/\.?0+$/, '');

  // Mass Balance Tilt calculation
  const targetPanGrams = 2000;
  const massDiff = massGrams - targetPanGrams;
  const tiltDeg = Math.max(-14, Math.min(14, massDiff / 120));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-cyan-50/80 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800">
        <div className="flex items-center gap-2.5">
          {subTab === 'capacity' ? (
            <Droplets className="w-5 h-5 text-cyan-600 shrink-0" />
          ) : (
            <Scale className="w-5 h-5 text-amber-600 shrink-0" />
          )}
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {subTab === 'capacity'
                ? isAr
                  ? 'المخبار المدرج التفاعلي للسعة (لتر · ملليلتر)'
                  : 'Interactive Graduated Cylinder (Liters & Milliliters)'
                : isAr
                ? 'ميزان الكتل التفاعلي (طن · كيلوجرام · جرام)'
                : 'Interactive Mass Scale (Ton · kg · g)'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {subTab === 'capacity'
                ? isAr
                  ? 'اسكب السائل في المخبار المدرج مع صوت السكب وشاهد التحويل الفوري (١ لتر = ١٠٠٠ ملل)'
                  : 'Pour liquid into the cylinder with realistic pouring audio (1 L = 1,000 mL)'
                : isAr
                ? 'أضف الأوزان لتوازن الميزان مع الكفة المقابلة (٢ كجم = ٢٠٠٠ جم)'
                : 'Add masses to balance the 2 kg target pan (1 kg = 1,000 g)'}
            </p>
          </div>
        </div>

        {showMassTab && (
          <div className="flex gap-1 p-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => {
                primarySFX.playLiquidPour();
                setSubTab('capacity');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-black ${
                subTab === 'capacity' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isAr ? 'السعة (L / mL)' : 'Capacity'}
            </button>
            <button
              type="button"
              onClick={() => {
                primarySFX.playScaleCreak();
                setSubTab('mass');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-black ${
                subTab === 'mass' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isAr ? 'الكتلة (kg / g)' : 'Mass'}
            </button>
          </div>
        )}
      </div>

      {subTab === 'capacity' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          {/* Graduated Cylinder SVG */}
          <div className="flex justify-center">
            <div className="relative w-44 h-64 rounded-b-3xl rounded-t-lg border-4 border-slate-700 dark:border-slate-300 bg-white/80 dark:bg-slate-900 overflow-hidden shadow-inner">
              {/* Liquid Column */}
              <div
                style={{ height: `${fillPct}%` }}
                className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-cyan-600 via-sky-400 to-cyan-300 transition-all duration-500"
              >
                <div className="h-2 w-full bg-white/35" />
              </div>

              {/* Graduation Marks */}
              {[250, 500, 750, 1000, 1250, 1500, 1750, 2000].map((mark) => {
                const bottomPct = (mark / 2000) * 100;
                const isLiter = mark % 1000 === 0;
                return (
                  <div
                    key={mark}
                    style={{ bottom: `${bottomPct}%` }}
                    className="absolute start-0 flex items-center gap-1.5 pointer-events-none"
                  >
                    <div
                      className={`h-0.5 bg-slate-800 dark:bg-slate-200 ${isLiter ? 'w-7' : 'w-4'}`}
                    />
                    <span
                      className={`text-[10px] font-mono-num ${
                        isLiter ? 'font-black text-slate-900 dark:text-white' : 'font-bold text-slate-500'
                      }`}
                    >
                      {isLiter
                        ? `${formatNum(mark / 1000, numeralMode)} ${isAr ? 'لتر' : 'L'}`
                        : formatNum(mark, numeralMode)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pouring Controls & Readout */}
          <div className="space-y-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 text-center space-y-1">
              <div className="text-xs font-bold text-slate-500">
                {isAr ? 'كمية السائل الحالية' : 'Current Liquid Volume'}
              </div>
              <div dir="ltr" className="text-3xl font-black font-mono-num text-cyan-600">
                {formatNum(mlAmount, numeralMode)} {isAr ? 'ملل' : 'mL'} = {formatNum(litersVal, numeralMode)}{' '}
                {isAr ? 'لتر' : 'L'}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {[50, 100, 250, 500, 1000].map((pour) => (
                <button
                  key={pour}
                  type="button"
                  onClick={() => {
                    primarySFX.playLiquidPour();
                    setMlAmount((m) => Math.min(2000, m + pour));
                  }}
                  className="px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-black font-mono-num"
                >
                  +{formatNum(pour, numeralMode)} {isAr ? 'ملل' : 'mL'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMlAmount(0);
                }}
                className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-black flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? 'تفريغ' : 'Empty'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 flex flex-col items-center gap-4">
            <div
              style={{ transform: `rotate(${tiltDeg}deg)` }}
              className="w-full max-w-md flex items-center justify-between border-b-4 border-slate-700 dark:border-slate-300 pb-3 transition-transform duration-500"
            >
              <div className="px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-900/40 border border-amber-400 text-center">
                <div className="text-[10px] font-bold">{isAr ? 'الكفة المطلوبة' : 'Target Pan'}</div>
                <div className="text-lg font-black font-mono-num">{formatNum('2 kg', numeralMode)}</div>
              </div>
              <div className="px-4 py-2 rounded-xl bg-sky-100 dark:bg-sky-900/40 border border-sky-400 text-center">
                <div className="text-[10px] font-bold">{isAr ? 'كفتك' : 'Your Pan'}</div>
                <div className="text-lg font-black font-mono-num">
                  {formatNum(`${massGrams} g`, numeralMode)}
                </div>
              </div>
            </div>

            <div className="text-xs font-black text-emerald-600">
              {massGrams === targetPanGrams
                ? isAr
                  ? '⚖️ اتزان تام! ٢ كجم = ٢٠٠٠ جرام'
                  : '⚖️ Exact Balance! 2 kg = 2,000 g'
                : isAr
                ? `١ طن = ١٠٠٠ كجم | ١ كجم = ١٠٠٠ جم (الفرق: ${formatNum(Math.abs(massDiff), numeralMode)} جم)`
                : `1 Ton = 1,000 kg | 1 kg = 1,000 g (Diff: ${Math.abs(massDiff)} g)`}
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {[-500, -100, 100, 250, 500, 1000].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => {
                    const next = Math.max(0, Math.min(4000, massGrams + delta));
                    if (next === targetPanGrams) primarySFX.playScaleSettle();
                    else primarySFX.playScaleCreak(next - targetPanGrams);
                    setMassGrams(next);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black font-mono-num"
                >
                  {delta > 0 ? `+${formatNum(delta, numeralMode)}` : formatNum(delta, numeralMode)} {isAr ? 'جم' : 'g'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 5. RULER MEASUREMENT & METRIC LADDER LAB (G1 Ch5, G2 Ch5, G3 Ch5, G4 U3 L1/L7)
 * ============================================================================ */
export const RulerMeasurementLab: React.FC<PrimaryLabProps> = ({
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const ITEMS = [
    { id: 'eraser', emoji: '🧽', ar: 'ممحاة', en: 'Eraser', cm: 4.5 },
    { id: 'crayon', emoji: '🖍️', ar: 'قلم تلوين', en: 'Crayon', cm: 8 },
    { id: 'pencil', emoji: '✏️', ar: 'قلم رصاص', en: 'Pencil', cm: 12 },
    { id: 'brush', emoji: '🖌️', ar: 'فرشاة رسم', en: 'Paintbrush', cm: 14.5 },
  ];

  const [selectedItem, setSelectedItem] = useState(ITEMS[2]);
  const [rulerOffsetCm, setRulerOffsetCm] = useState<number>(0);
  const [stairMeters, setStairMeters] = useState<number>(3);

  useEffect(() => {
    setSelectedItem(ITEMS[2]);
    setRulerOffsetCm(0);
    setStairMeters(3);
  }, [resetSignal]);

  const itemWidthPct = (selectedItem.cm / 16) * 100;
  const rulerOffsetPct = (rulerOffsetCm / 16) * 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
        <div className="flex items-center gap-2.5">
          <Ruler className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'المسطرة التفاعلية وسلّم وحدات الطول (km · m · dm · cm · mm)' : 'Interactive Ruler & Metric Length Staircase'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? 'اختر غرضاً وحرّك المسطرة لضبط الصفر على بدايته وقراءة الطول بالسنتيمتر والملليمتر'
                : 'Choose an object, align the ruler to 0, and read cm & mm measurements'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ITEMS.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => {
                primarySFX.playBlockSnap();
                setSelectedItem(it);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 ${
                selectedItem.id === it.id
                  ? 'bg-amber-600 text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <span>{it.emoji}</span>
              <span>{isAr ? it.ar : it.en}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Measurement Stage */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-5 overflow-hidden">
        <div dir="ltr" className="relative h-32">
          {/* Object Bar */}
          <div
            style={{ width: `${itemWidthPct}%` }}
            className="h-12 rounded-xl bg-sky-100 dark:bg-sky-900/50 border-2 border-sky-500 flex items-center justify-between px-3 transition-all duration-300"
          >
            <span className="text-2xl">{selectedItem.emoji}</span>
            <span className="text-xs font-black font-mono-num text-sky-800 dark:text-sky-200">
              {formatNum(selectedItem.cm, numeralMode)} cm ({formatNum(selectedItem.cm * 10, numeralMode)} mm)
            </span>
          </div>

          {/* Sliding Wooden Ruler */}
          <div
            style={{ left: `${rulerOffsetPct}%` }}
            className="absolute bottom-0 w-full h-14 rounded-lg bg-gradient-to-b from-amber-200 to-amber-300 border-2 border-amber-700 shadow-md transition-all"
          >
            <div className="relative w-full h-full">
              {Array.from({ length: 17 }).map((_, cm) => (
                <div
                  key={cm}
                  style={{ left: `${(cm / 16) * 100}%` }}
                  className="absolute top-0 flex flex-col items-center -translate-x-1/2"
                >
                  <div className="w-0.5 h-5 bg-slate-900" />
                  <span className="text-[10px] font-black font-mono-num text-slate-900 mt-0.5">
                    {formatNum(cm, numeralMode)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
            <span>{isAr ? 'تحريك المسطرة:' : 'Slide Ruler:'}</span>
            <input
              type="range"
              min={0}
              max={6}
              step={0.5}
              value={rulerOffsetCm}
              onChange={(e) => {
                primarySFX.playRulerSlide();
                setRulerOffsetCm(Number(e.target.value));
              }}
              className="w-40 accent-amber-600"
            />
          </label>

          <div className="text-xs font-black font-mono-num text-emerald-600">
            {rulerOffsetCm === 0
              ? isAr
                ? `✓ محاذاة صحيحة عند الصفر! الطول = ${formatNum(selectedItem.cm, numeralMode)} سم`
                : `✓ Aligned at 0! Length = ${selectedItem.cm} cm`
              : isAr
              ? `ملاحظة: يجب وضع الصفر عند بداية الشكل (القراءة الحالية عند ${formatNum(
                  selectedItem.cm - rulerOffsetCm,
                  numeralMode
                )})`
              : 'Align 0 with the start of the object!'}
          </div>
        </div>
      </div>

      {/* Metric Conversion Staircase */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-black text-slate-700 dark:text-slate-200">
            <ArrowLeftRight className="w-4 h-4 text-sky-600" />
            <span>{isAr ? 'محوّل وحدات الطول (أدخل القيمة بالمتر):' : 'Metric Length Converter (Enter Meters):'}</span>
          </div>
          <input
            type="number"
            min={1}
            max={5000}
            value={stairMeters}
            onChange={(e) => {
              primarySFX.playBlockSnap();
              setStairMeters(Math.max(1, Number(e.target.value) || 1));
            }}
            className="w-24 px-2.5 py-1 rounded-lg border bg-white dark:bg-slate-900 text-center font-black font-mono-num"
          />
        </div>
        <div dir="ltr" className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono-num">
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold text-slate-400">km</div>
            <div className="text-sm font-black text-indigo-600">{formatNum((stairMeters / 1000).toFixed(3), numeralMode)}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold text-slate-400">m</div>
            <div className="text-sm font-black text-sky-600">{formatNum(stairMeters, numeralMode)}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold text-slate-400">cm (×100)</div>
            <div className="text-sm font-black text-emerald-600">{formatNum((stairMeters * 100).toLocaleString('en-US'), numeralMode)}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold text-slate-400">mm (×1000)</div>
            <div className="text-sm font-black text-amber-600">{formatNum((stairMeters * 1000).toLocaleString('en-US'), numeralMode)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
