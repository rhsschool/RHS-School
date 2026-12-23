import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Dices, RotateCcw, Sparkles } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';
import { fmtNum, MathLabProps, stampMathSummaryCard } from './mathLabUtils';

// 1. Counting, Comparing (< = >) & Ordering Studio (KG – Early Primary)
export const CountingCompareStudioTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'count' | 'compare' | 'order'>('count');

  // Count state
  const [countVal, setCountVal] = useState(7);
  const [iconKind, setIconKind] = useState<'🍎' | '⭐' | '🧱' | '🦋' | '🚗'>('🍎');

  // Compare state
  const [leftVal, setLeftVal] = useState(8);
  const [rightVal, setRightVal] = useState(5);
  const [studentSign, setStudentSign] = useState<'<' | '=' | '>' | null>(null);

  // Ordering state
  const [orderDir, setOrderDir] = useState<'asc' | 'desc'>('asc');
  const [cards, setCards] = useState<number[]>([14, 6, 23, 9, 18]);
  const [orderFeedback, setOrderFeedback] = useState<'idle' | 'ok' | 'try'>('idle');

  const actualSign: '<' | '=' | '>' = leftVal < rightVal ? '<' : leftVal > rightVal ? '>' : '=';
  const compareSolved = studentSign === actualSign;

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      if (tab === 'count') {
        stampMathSummaryCard({
          title: isAr ? 'العد والتكوين البصري' : 'Visual Counting Studio',
          lines: [
            `${iconKind} × ${fmtNum(countVal, numeralMode)} = ${fmtNum(countVal, numeralMode)}`,
            `${isAr ? 'العشرات' : 'Tens'}: ${fmtNum(Math.floor(countVal / 10), numeralMode)}  |  ${isAr ? 'الآحاد' : 'Ones'}: ${fmtNum(countVal % 10, numeralMode)}`,
          ],
          accent: '#0EA5E9',
          onInsertImage,
        });
      } else if (tab === 'compare') {
        stampMathSummaryCard({
          title: isAr ? 'المقارنة (<  =  >)' : 'Number Comparison',
          lines: [`${fmtNum(leftVal, numeralMode)}   ${actualSign}   ${fmtNum(rightVal, numeralMode)}`],
          accent: '#10B981',
          onInsertImage,
        });
      } else {
        stampMathSummaryCard({
          title: isAr ? 'ترتيب الأعداد' : 'Ordering Numbers',
          lines: [
            `${orderDir === 'asc' ? (isAr ? 'تصاعدي:' : 'Ascending:') : isAr ? 'تنازلي:' : 'Descending:'} ${cards
              .map((n) => fmtNum(n, numeralMode))
              .join('  ·  ')}`,
          ],
          accent: '#8B5CF6',
          onInsertImage,
        });
      }
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, countVal, iconKind, leftVal, rightVal, actualSign, orderDir, cards, isAr, numeralMode, onInsertImage]);

  const randomizeOrder = (maxVal = 30) => {
    soundEngine.playClick();
    const set = new Set<number>();
    while (set.size < 5) {
      set.add(Math.floor(Math.random() * maxVal) + 1);
    }
    setCards(Array.from(set));
    setOrderFeedback('idle');
  };

  const swapCard = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= cards.length) return;
    soundEngine.playClick();
    const next = [...cards];
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    setCards(next);
    setOrderFeedback('idle');
  };

  const checkOrder = () => {
    const ok = cards.every((v, i) =>
      i === 0 ? true : orderDir === 'asc' ? cards[i - 1] <= v : cards[i - 1] >= v
    );
    setOrderFeedback(ok ? 'ok' : 'try');
    if (ok) soundEngine.playCelebration();
    else soundEngine.playClick();
  };

  const tiltDeg = leftVal === rightVal ? 0 : leftVal > rightVal ? -7 : 7;

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'count' as const, ar: 'العدّ والتكوين البصري', en: 'Count & Subitize' },
          { id: 'compare' as const, ar: 'ميزان المقارنة (< = >)', en: 'Compare Scale (< = >)' },
          { id: 'order' as const, ar: 'الترتيب تصاعدي/تنازلي', en: 'Asc / Desc Order' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setTab(t.id);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
              tab === t.id
                ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      {tab === 'count' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(['🍎', '⭐', '🧱', '🦋', '🚗'] as const).map((ico) => (
                <button
                  key={ico}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setIconKind(ico);
                  }}
                  className={`w-9 h-9 rounded-xl text-lg border flex items-center justify-center ${
                    iconKind === ico
                      ? 'bg-sky-100 dark:bg-sky-900/50 border-sky-500 scale-105'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {ico}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCountVal((c) => Math.max(0, c - 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-black font-mono-num"
              >
                -1
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCountVal((c) => Math.min(30, c + 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black font-mono-num"
              >
                +1
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCountVal((c) => Math.min(30, c + 5));
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-black font-mono-num"
              >
                +5
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCountVal(Math.floor(Math.random() * 20) + 1);
                }}
                className="px-3 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-extrabold flex items-center gap-1"
              >
                <Dices className="w-3.5 h-3.5" />
                <span>{isAr ? 'عشوائي' : 'Random'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCountVal(0);
                }}
                className="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                title={isAr ? 'تصفير' : 'Reset'}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 30-cell interactive grid grouped by 10s */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {Array.from({ length: 30 }).map((_, idx) => {
              const active = idx < countVal;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCountVal(active && idx === countVal - 1 ? idx : idx + 1);
                  }}
                  className={`h-11 rounded-xl border flex flex-col items-center justify-center transition-all ${
                    active
                      ? 'bg-white dark:bg-slate-800 border-sky-400 shadow-sm scale-100'
                      : 'bg-slate-100/70 dark:bg-slate-800/40 border-dashed border-slate-300 dark:border-slate-700 opacity-55 hover:opacity-90'
                  }`}
                >
                  <span className="text-lg leading-none">{active ? iconKind : ''}</span>
                  <span className="text-[9px] font-mono-num font-bold text-slate-400">
                    {fmtNum(idx + 1, numeralMode)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
            <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
              {isAr ? 'العدد الإجمالي:' : 'Total Count:'}{' '}
              <span className="text-2xl font-black font-mono-num text-sky-600 dark:text-sky-400 ms-1">
                {hideResult ? '؟' : fmtNum(countVal, numeralMode)}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs font-extrabold font-mono-num">
              <span className="text-indigo-600 dark:text-indigo-400">
                {isAr ? 'عشرات:' : 'Tens:'} {hideResult ? '؟' : fmtNum(Math.floor(countVal / 10), numeralMode)}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {isAr ? 'آحاد:' : 'Ones:'} {hideResult ? '؟' : fmtNum(countVal % 10, numeralMode)}
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'compare' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-sky-700 dark:text-sky-300">
                <span>{isAr ? 'المجموعة أ' : 'Group A'}</span>
                <span className="font-mono-num text-lg font-black">{fmtNum(leftVal, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                value={leftVal}
                onChange={(e) => {
                  setLeftVal(Number(e.target.value));
                  setStudentSign(null);
                }}
                className="w-full accent-sky-600"
              />
              <div className="flex flex-wrap gap-1 min-h-8">
                {Array.from({ length: Math.min(20, leftVal) }).map((_, i) => (
                  <span key={i} className="w-3 h-3 rounded-sm bg-sky-500 inline-block" />
                ))}
                {leftVal > 20 && (
                  <span className="text-[10px] font-mono-num font-bold text-sky-600">
                    +{fmtNum(leftVal - 20, numeralMode)}
                  </span>
                )}
              </div>
            </div>

            {/* Interactive comparison sign selector */}
            <div className="flex flex-col items-center gap-2">
              <div className="text-[11px] font-extrabold text-slate-500">
                {isAr ? 'اختر الإشارة المناسبة' : 'Choose Comparison Sign'}
              </div>
              <div className="flex items-center gap-2" dir="ltr">
                {(['<', '=', '>'] as const).map((sign) => (
                  <button
                    key={sign}
                    type="button"
                    onClick={() => {
                      setStudentSign(sign);
                      if (sign === actualSign) soundEngine.playCelebration();
                      else soundEngine.playClick();
                    }}
                    className={`w-12 h-12 rounded-2xl text-xl font-black border transition-all ${
                      studentSign === sign
                        ? sign === actualSign
                          ? 'bg-emerald-600 text-white border-emerald-700 scale-105'
                          : 'bg-rose-500 text-white border-rose-600'
                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-sky-500'
                    }`}
                  >
                    {sign}
                  </button>
                ))}
              </div>
              <div className="text-xs font-extrabold">
                {!hideResult ? (
                  <span className="font-mono-num text-indigo-600 dark:text-indigo-400">
                    {fmtNum(leftVal, numeralMode)} {actualSign} {fmtNum(rightVal, numeralMode)}
                  </span>
                ) : studentSign ? (
                  <span className={compareSolved ? 'text-emerald-600' : 'text-rose-500'}>
                    {compareSolved ? (isAr ? '✓ إجابة صحيحة!' : '✓ Correct!') : isAr ? 'حاول مرة أخرى' : 'Try again'}
                  </span>
                ) : (
                  <span className="text-amber-600">{isAr ? 'الناتج مخفي للاختبار' : 'Hidden for quiz'}</span>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-amber-700 dark:text-amber-300">
                <span>{isAr ? 'المجموعة ب' : 'Group B'}</span>
                <span className="font-mono-num text-lg font-black">{fmtNum(rightVal, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                value={rightVal}
                onChange={(e) => {
                  setRightVal(Number(e.target.value));
                  setStudentSign(null);
                }}
                className="w-full accent-amber-500"
              />
              <div className="flex flex-wrap gap-1 min-h-8">
                {Array.from({ length: Math.min(20, rightVal) }).map((_, i) => (
                  <span key={i} className="w-3 h-3 rounded-sm bg-amber-500 inline-block" />
                ))}
                {rightVal > 20 && (
                  <span className="text-[10px] font-mono-num font-bold text-amber-600">
                    +{fmtNum(rightVal - 20, numeralMode)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Visual tilted balance bar */}
          <div className="flex flex-col items-center pt-2">
            <div
              className="w-64 sm:w-80 h-3 rounded-full bg-slate-700 dark:bg-slate-400 transition-transform duration-300 flex items-center justify-between px-3"
              style={{ transform: `rotate(${tiltDeg}deg)` }}
            >
              <span className="w-4 h-4 -mt-3 rounded-full bg-sky-500 border-2 border-white shadow" />
              <span className="w-4 h-4 -mt-3 rounded-full bg-amber-500 border-2 border-white shadow" />
            </div>
            <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[18px] border-b-slate-500 -mt-0.5" />
          </div>
        </div>
      )}

      {tab === 'order' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setOrderDir('asc');
                  setOrderFeedback('idle');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                  orderDir === 'asc' ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? 'تصاعدي (الأصغر ← الأكبر)' : 'Ascending (Low → High)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderDir('desc');
                  setOrderFeedback('idle');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                  orderDir === 'desc' ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? 'تنازلي (الأكبر ← الأصغر)' : 'Descending (High → Low)'}
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => randomizeOrder(30)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold"
              >
                {isAr ? 'توليد 1–30' : 'Random 1–30'}
              </button>
              <button
                type="button"
                onClick={() => randomizeOrder(999)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold"
              >
                {isAr ? 'توليد مئات' : 'Random 3-Digit'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 py-2" dir="ltr">
            {cards.map((val, idx) => (
              <div
                key={`${idx}-${val}`}
                className="flex flex-col items-center gap-1.5 bg-white dark:bg-slate-800 border-2 border-violet-300 dark:border-violet-700 rounded-2xl px-4 py-3 shadow-sm min-w-[74px]"
              >
                <span className="text-xl font-black font-mono-num text-violet-700 dark:text-violet-300">
                  {fmtNum(val, numeralMode)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => swapCard(idx, -1)}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 disabled:opacity-30 text-xs font-black"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    disabled={idx === cards.length - 1}
                    onClick={() => swapCard(idx, 1)}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 disabled:opacity-30 text-xs font-black"
                  >
                    →
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={checkOrder}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isAr ? 'تحقق من الترتيب' : 'Check Order'}</span>
            </button>
            {orderFeedback !== 'idle' && (
              <span
                className={`text-xs font-black flex items-center gap-1 ${
                  orderFeedback === 'ok' ? 'text-emerald-600' : 'text-rose-500'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {orderFeedback === 'ok'
                  ? isAr
                    ? 'ترتيب صحيح وممتاز!'
                    : 'Perfectly Ordered!'
                  : isAr
                  ? 'تحقق من اتجاه الترتيب وحرك البطاقات'
                  : 'Check order direction and swap cards'}
              </span>
            )}
            {!hideResult && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  const sorted = [...cards].sort((a, b) => (orderDir === 'asc' ? a - b : b - a));
                  setCards(sorted);
                  setOrderFeedback('ok');
                }}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold flex items-center gap-1"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>{isAr ? 'ترتيب تلقائي' : 'Auto Sort'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// 2. Fair Sharing & Division Studio (KG2 – Primary 4)
export const FairSharingDivisionTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [dividend, setDividend] = useState(14);
  const [divisor, setDivisor] = useState(4);
  const [dealtCounts, setDealtCounts] = useState<number[]>([3, 3, 3, 3]);
  const [itemEmoji, setItemEmoji] = useState<'🍪' | '🍓' | '✏️' | '🎈'>('🍪');

  const totalDealt = dealtCounts.reduce((acc, v) => acc + v, 0);
  const poolRemaining = Math.max(0, dividend - totalDealt);
  const exactQ = Math.floor(dividend / divisor);
  const exactR = dividend % divisor;
  const allEqual = dealtCounts.every((c) => c === dealtCounts[0]);

  const resetPlates = (nextDividend = dividend, nextDivisor = divisor) => {
    setDividend(nextDividend);
    setDivisor(nextDivisor);
    setDealtCounts(Array.from({ length: nextDivisor }, () => 0));
  };

  const dealOneRound = () => {
    if (poolRemaining < divisor) return;
    soundEngine.playCheck();
    setDealtCounts((prev) => prev.map((c) => c + 1));
  };

  const dealAllFairly = () => {
    soundEngine.playCelebration();
    const q = Math.floor(dividend / divisor);
    setDealtCounts(Array.from({ length: divisor }, () => q));
  };

  const addOneToPlate = (idx: number) => {
    if (poolRemaining <= 0) return;
    soundEngine.playClick();
    setDealtCounts((prev) => prev.map((c, i) => (i === idx ? c + 1 : c)));
  };

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'القسمة والتوزيع العادل' : 'Fair Sharing & Division',
        lines: [
          `${fmtNum(dividend, numeralMode)} ÷ ${fmtNum(divisor, numeralMode)} = ${fmtNum(exactQ, numeralMode)}${
            exactR > 0 ? `  (${isAr ? 'الباقي' : 'R'} ${fmtNum(exactR, numeralMode)})` : ''
          }`,
          `${isAr ? 'التحقق:' : 'Check:'} ${fmtNum(divisor, numeralMode)} × ${fmtNum(exactQ, numeralMode)} + ${fmtNum(
            exactR,
            numeralMode
          )} = ${fmtNum(dividend, numeralMode)}`,
        ],
        accent: '#EA580C',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, dividend, divisor, exactQ, exactR, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-extrabold">
            <span>{isAr ? 'المقسوم (العناصر الكلية)' : 'Dividend (Total Items)'}</span>
            <span className="font-mono-num text-amber-600">{fmtNum(dividend, numeralMode)}</span>
          </div>
          <input
            type="range"
            min={2}
            max={36}
            value={dividend}
            onChange={(e) => resetPlates(Number(e.target.value), divisor)}
            className="w-full accent-amber-500"
          />
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-extrabold">
            <span>{isAr ? 'المقسوم عليه (عدد المجموعات)' : 'Divisor (Groups / Plates)'}</span>
            <span className="font-mono-num text-sky-600">{fmtNum(divisor, numeralMode)}</span>
          </div>
          <input
            type="range"
            min={2}
            max={8}
            value={divisor}
            onChange={(e) => resetPlates(dividend, Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(['🍪', '🍓', '✏️', '🎈'] as const).map((ico) => (
            <button
              key={ico}
              type="button"
              onClick={() => setItemEmoji(ico)}
              className={`w-8 h-8 rounded-lg border text-base ${
                itemEmoji === ico ? 'bg-amber-100 border-amber-500' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {ico}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={poolRemaining < divisor}
            onClick={dealOneRound}
            className="px-3 py-1.5 rounded-xl bg-sky-600 disabled:opacity-40 text-white text-xs font-extrabold"
          >
            {isAr ? 'وزّع +١ على كل مجموعة' : 'Deal +1 Each'}
          </button>
          <button
            type="button"
            onClick={dealAllFairly}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
          >
            {isAr ? 'توزيع عادل كامل' : 'Fair Share All'}
          </button>
          <button
            type="button"
            onClick={() => resetPlates(dividend, divisor)}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold"
          >
            {isAr ? 'إفراغ الأطباق' : 'Empty Plates'}
          </button>
        </div>
      </div>

      {/* Pool */}
      <div className="rounded-xl border border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/20 p-3">
        <div className="text-[11px] font-extrabold text-amber-800 dark:text-amber-300 mb-1.5 flex justify-between">
          <span>{isAr ? 'المتبقي في السلة (اضغط أي طبق لإضافة قطعة)' : 'Remaining in Pool (click a plate to deal 1)'}</span>
          <span className="font-mono-num">{fmtNum(poolRemaining, numeralMode)}</span>
        </div>
        <div className="flex flex-wrap gap-1 min-h-7">
          {Array.from({ length: poolRemaining }).map((_, i) => (
            <span key={i} className="text-base leading-none">
              {itemEmoji}
            </span>
          ))}
        </div>
      </div>

      {/* Plates grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {dealtCounts.map((cnt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => addOneToPlate(idx)}
            className="rounded-2xl border-2 border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-800 p-3 text-start hover:border-sky-500 transition-colors min-h-[86px] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500">
              <span>
                {isAr ? 'طبق' : 'Group'} {fmtNum(idx + 1, numeralMode)}
              </span>
              <span className="font-mono-num text-sky-600 font-black">{fmtNum(cnt, numeralMode)}</span>
            </div>
            <div className="flex flex-wrap gap-1 pt-1.5">
              {Array.from({ length: cnt }).map((_, j) => (
                <span key={j} className="text-base leading-none">
                  {itemEmoji}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      {/* Equation summary */}
      <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-black font-mono-num text-slate-800 dark:text-slate-100" dir="ltr">
          {fmtNum(dividend, numeralMode)} ÷ {fmtNum(divisor, numeralMode)} ={' '}
          {hideResult ? '?' : fmtNum(exactQ, numeralMode)}
          {!hideResult && exactR > 0 && (
            <span className="text-amber-600 ms-2 text-xs">
              ({isAr ? 'الباقي' : 'Rem'} {fmtNum(exactR, numeralMode)})
            </span>
          )}
        </div>
        <div className="text-xs font-extrabold">
          {poolRemaining === exactR && allEqual ? (
            <span className="text-emerald-600">
              ✓ {isAr ? 'توزيع متساوٍ وعادل!' : 'Equal Fair Share Achieved!'}
            </span>
          ) : (
            <span className="text-slate-500">
              {isAr ? 'وزّع القطع بالتساوي على الأطباق' : 'Distribute items equally across plates'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
