import React, { useEffect, useState } from 'react';
import {
  Plus,
  Minus,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Shuffle,
  Volume2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { formatNum } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { LabEngineProps } from './labEnginesPartA';

// ==========================================
// 5. NUMBER LINE, MORE/LESS, COMPARE (< = >), ORDER TRAIN, ORDINAL RACE
// ==========================================
export const NumberLineAndOrderLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const mode = config.lineMode || 'bunny_hop';
  const minVal = config.min ?? 0;
  const maxVal = config.max ?? 10;
  const step = config.step ?? 1;

  const [pos, setPos] = useState<number>(minVal);
  const [jumpHistory, setJumpHistory] = useState<number[]>([minVal]);

  // More/Less machine
  const [centerNum, setCenterNum] = useState<number>(Math.min(maxVal, Math.max(minVal + 1, 3)));

  // Compare (< = >)
  const [leftVal, setLeftVal] = useState<number>(
    config.compareFocus === 'equal' ? 3 : config.compareFocus === 'less' ? 2 : 5
  );
  const [rightVal, setRightVal] = useState<number>(
    config.compareFocus === 'equal' ? 3 : config.compareFocus === 'less' ? 5 : 3
  );
  const [pickedSym, setPickedSym] = useState<'<' | '=' | '>' | null>(null);

  // Order train
  const [trainNums, setTrainNums] = useState<number[]>([4, 1, 7, 2, 9]);
  const [ascending, setAscending] = useState<boolean>(true);
  const [orderedSlots, setOrderedSlots] = useState<number[]>([]);

  // Ordinal race (1st–5th or 1st–10th)
  const maxOrd = config.maxOrdinal ?? 5;
  const RACERS = [
    { id: 1, icon: '🐇', ar: 'الأرنب', en: 'Rabbit' },
    { id: 2, icon: '🐢', ar: 'السلحفاة', en: 'Turtle' },
    { id: 3, icon: '🦊', ar: 'الثعلب', en: 'Fox' },
    { id: 4, icon: '🦁', ar: 'الأسد', en: 'Lion' },
    { id: 5, icon: '🐼', ar: 'الباندا', en: 'Panda' },
    { id: 6, icon: '🚗', ar: 'سيارة', en: 'Car' },
    { id: 7, icon: '🚂', ar: 'قطار', en: 'Train' },
    { id: 8, icon: '🚀', ar: 'صاروخ', en: 'Rocket' },
    { id: 9, icon: '🚲', ar: 'دراجة', en: 'Bike' },
    { id: 10, icon: '🛸', ar: 'مركبة', en: 'Ship' },
  ].slice(0, maxOrd);
  const ORDINALS_AR = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  const ORDINALS_EN = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
  const [selectedMedalIdx, setSelectedMedalIdx] = useState<number>(0);
  const [assignedMedals, setAssignedMedals] = useState<Record<number, number>>({});

  useEffect(() => {
    setPos(minVal);
    setJumpHistory([minVal]);
    setCenterNum(Math.min(maxVal, Math.max(minVal + 1, 3)));
    setLeftVal(config.compareFocus === 'equal' ? 3 : config.compareFocus === 'less' ? 2 : 5);
    setRightVal(config.compareFocus === 'equal' ? 3 : config.compareFocus === 'less' ? 5 : 3);
    setPickedSym(null);
    const pool = maxVal > 10 ? [14, 3, 19, 8, 11] : [6, 2, 9, 1, 4];
    setTrainNums(pool);
    setOrderedSlots([]);
    setSelectedMedalIdx(0);
    setAssignedMedals({});
  }, [resetSignal, minVal, maxVal, config.compareFocus]);

  // --- Mode: Ordinal Race Track ---
  if (mode === 'ordinal_race') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-3.5">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr
                ? `حلبة السباق التفاعلية (${ORDINALS_AR[0]} إلى ${ORDINALS_AR[maxOrd - 1]})`
                : `Ordinal Race Track (1st to ${ORDINALS_EN[maxOrd - 1]})`}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? 'اضغط على المتسابق ثم امنحه ميدالية المركز المناسب!'
                : 'Select an ordinal medal below, then tap the racer at that position from the finish line!'}
            </p>
          </div>
          <div className="text-xs font-black text-amber-700 dark:text-amber-300">
            {isAr ? '🏁 خط النهاية على اليمين' : '🏁 Finish Line on Left'}
          </div>
        </div>

        {/* Medal Picker */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {ORDINALS_AR.slice(0, maxOrd).map((ordAr, idx) => {
            const ordLabel = isAr ? ordAr : ORDINALS_EN[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedMedalIdx(idx);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all ${
                  selectedMedalIdx === idx
                    ? 'bg-amber-500 text-white border-amber-700 scale-105'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                🏅 {ordLabel}
              </button>
            );
          })}
        </div>

        {/* Race Track */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-emerald-50/60 dark:bg-slate-900 p-3 space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {RACERS.map((racer, idx) => {
              const medalAssigned = assignedMedals[racer.id];
              const isCorrect = medalAssigned === idx;
              return (
                <button
                  key={racer.id}
                  type="button"
                  onClick={() => {
                    setAssignedMedals((prev) => ({ ...prev, [racer.id]: selectedMedalIdx }));
                    if (selectedMedalIdx === idx) {
                      soundEngine.playStar();
                      setSelectedMedalIdx((m) => Math.min(maxOrd - 1, m + 1));
                    } else {
                      soundEngine.playGentleWrong();
                    }
                  }}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all ${
                    medalAssigned !== undefined
                      ? isCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500'
                        : 'bg-rose-50 dark:bg-rose-950/40 border-rose-400'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                  }`}
                >
                  <span className="text-[11px] font-black text-slate-400 font-mono-num">
                    #{formatNum(idx + 1, numeralMode)}
                  </span>
                  <span className="text-3xl">{racer.icon}</span>
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                    {isAr ? racer.ar : racer.en}
                  </span>
                  {medalAssigned !== undefined && (
                    <span className="text-[11px] font-black text-amber-700 dark:text-amber-300">
                      🏅 {isAr ? ORDINALS_AR[medalAssigned] : ORDINALS_EN[medalAssigned]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // --- Mode: Order Train ---
  if (mode === 'order_train') {
    const sortedExpected = [...trainNums].sort((a, b) => (ascending ? a - b : b - a));
    const remaining = trainNums.filter((n) => !orderedSlots.includes(n));

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setAscending(true);
                setOrderedSlots([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                ascending ? 'bg-white dark:bg-slate-700 text-sky-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              {isAr ? 'تصاعدي (من الأصغر للأكبر)' : 'Ascending (Smallest → Largest)'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setAscending(false);
                setOrderedSlots([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                !ascending ? 'bg-white dark:bg-slate-700 text-sky-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              {isAr ? 'تنازلي (من الأكبر للأصغر)' : 'Descending (Largest → Smallest)'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              const set = new Set<number>();
              while (set.size < 5) {
                set.add(Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal);
              }
              setTrainNums(Array.from(set));
              setOrderedSlots([]);
            }}
            className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold flex items-center gap-1"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{isAr ? 'أرقام جديدة' : 'New Numbers'}</span>
          </button>
        </div>

        {/* Train Destination Slots */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 p-5 rounded-2xl bg-sky-50/60 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-800">
          <span className="text-4xl">🚂</span>
          {sortedExpected.map((_, idx) => {
            const placed = orderedSlots[idx];
            return (
              <div
                key={idx}
                className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-2xl font-black font-mono-num ${
                  placed !== undefined
                    ? 'bg-emerald-500 text-white border-emerald-700 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-dashed border-sky-400 text-slate-300'
                }`}
              >
                {placed !== undefined ? formatNum(placed, numeralMode) : '?'}
              </div>
            );
          })}
        </div>

        {/* Remaining Cards */}
        <div className="flex flex-wrap items-center justify-center gap-3 min-h-[72px]">
          {remaining.length === 0 ? (
            <span className="text-sm font-black text-emerald-600">
              {isAr ? 'قطار الأعداد مرتب بالكامل! 🎉' : 'Number Train ordered perfectly! 🎉'}
            </span>
          ) : (
            remaining.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  const nextExpected = sortedExpected[orderedSlots.length];
                  if (num === nextExpected) {
                    soundEngine.playCheck();
                    setOrderedSlots((prev) => [...prev, num]);
                  } else {
                    soundEngine.playGentleWrong();
                  }
                }}
                className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-sky-500 text-2xl font-black font-mono-num shadow-sm active:scale-95 transition-transform"
              >
                {formatNum(num, numeralMode)}
              </button>
            ))
          )}
        </div>
      </div>
    );
  }

  // --- Mode: Compare (<, =, >) with Cube Towers & 1-to-1 Match ---
  if (mode === 'compare') {
    const actualSym: '<' | '=' | '>' =
      leftVal < rightVal ? '<' : leftVal > rightVal ? '>' : '=';
    const isCorrect = pickedSym === actualSym;
    const minMatched = Math.min(leftVal, rightVal);

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* Left Group */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-center space-y-3">
            <div className="text-3xl font-black font-mono-num text-sky-600 tabular-nums">
              {formatNum(leftVal, numeralMode)}
            </div>
            <div className="flex flex-col-reverse items-center gap-1 min-h-[130px] justify-start">
              {Array.from({ length: leftVal }).map((_, i) => (
                <div
                  key={i}
                  className={`w-12 h-4 rounded-md border ${
                    i < minMatched
                      ? 'bg-sky-500 border-sky-700'
                      : 'bg-amber-400 border-amber-600'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPickedSym(null);
                  setLeftVal((v) => Math.max(minVal, v - 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                -١
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPickedSym(null);
                  setLeftVal((v) => Math.min(maxVal, v + 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold"
              >
                +١
              </button>
            </div>
          </div>

          {/* Middle Symbol Selector */}
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="text-xs font-black text-slate-600 dark:text-slate-300">
              {isAr ? 'اختر العلامة الصحيحة:' : 'Pick the matching sign:'}
            </div>
            <div className="flex items-center gap-2">
              {(['>', '=', '<'] as const).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    setPickedSym(sym);
                    if (sym === actualSym) soundEngine.playCheck();
                    else soundEngine.playGentleWrong();
                  }}
                  className={`w-14 h-14 rounded-2xl text-2xl font-black border-2 transition-all ${
                    pickedSym === sym
                      ? isCorrect
                        ? 'bg-emerald-600 text-white border-emerald-700 scale-110'
                        : 'bg-rose-600 text-white border-rose-700'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-sky-500'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
            {pickedSym && (
              <div className={`text-xs font-black ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                {isCorrect
                  ? actualSym === '='
                    ? isAr
                      ? 'متساويان (=) ✓'
                      : 'Equal to (=) ✓'
                    : actualSym === '>'
                    ? isAr
                      ? 'أكبر من (>) ✓'
                      : 'Greater than (>) ✓'
                    : isAr
                    ? 'أقل من (<) ✓'
                    : 'Less than (<) ✓'
                  : isAr
                  ? 'انظر إلى ارتفاع البرجين وحاول ثانية!'
                  : 'Compare tower heights and try again!'}
              </div>
            )}
          </div>

          {/* Right Group */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-center space-y-3">
            <div className="text-3xl font-black font-mono-num text-indigo-600 tabular-nums">
              {formatNum(rightVal, numeralMode)}
            </div>
            <div className="flex flex-col-reverse items-center gap-1 min-h-[130px] justify-start">
              {Array.from({ length: rightVal }).map((_, i) => (
                <div
                  key={i}
                  className={`w-12 h-4 rounded-md border ${
                    i < minMatched
                      ? 'bg-indigo-500 border-indigo-700'
                      : 'bg-amber-400 border-amber-600'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPickedSym(null);
                  setRightVal((v) => Math.max(minVal, v - 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                -١
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPickedSym(null);
                  setRightVal((v) => Math.min(maxVal, v + 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                +١
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Mode: More & Less Machine (+1 / -1 / +2) ---
  if (mode === 'more_less') {
    const lessVal = Math.max(0, centerNum - 1);
    const moreVal = Math.min(maxVal, centerNum + 1);
    const more2Val = Math.min(maxVal, centerNum + 2);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 p-4 text-center space-y-2">
            <div className="text-xs font-black text-rose-700 dark:text-rose-300">
              {isAr ? 'أقل بـ ١ (-١)' : '1 Less (-1)'}
            </div>
            <div className="text-4xl font-black font-mono-num text-rose-600 tabular-nums">
              {formatNum(lessVal, numeralMode)}
            </div>
            <div className="flex flex-wrap justify-center gap-1 min-h-[36px]">
              {Array.from({ length: lessVal }).map((_, i) => (
                <span key={i} className="w-5 h-5 rounded-md bg-rose-500 inline-block" />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-sky-400 bg-white dark:bg-slate-900 p-4 text-center space-y-3 shadow-sm">
            <div className="text-xs font-black text-sky-600">
              {isAr ? 'العدد الحالي' : 'Current Number'}
            </div>
            <div className="text-5xl font-black font-mono-num text-slate-900 dark:text-white tabular-nums">
              {formatNum(centerNum, numeralMode)}
            </div>
            <div className="flex flex-wrap justify-center gap-1 min-h-[36px]">
              {Array.from({ length: centerNum }).map((_, i) => (
                <span key={i} className="w-5 h-5 rounded-md bg-sky-500 inline-block" />
              ))}
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCenterNum((c) => Math.max(minVal, c - 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-black"
              >
                -١
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCheck();
                  setCenterNum((c) => Math.min(maxVal, c + 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black"
              >
                +١
              </button>
              {config.step2 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStar();
                    setCenterNum((c) => Math.min(maxVal, c + 2));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black"
                >
                  +٢
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-center space-y-2">
            <div className="text-xs font-black text-emerald-700 dark:text-emerald-300">
              {config.step2
                ? isAr
                  ? 'أكثر بـ ٢ (+٢)'
                  : '2 More (+2)'
                : isAr
                ? 'أكثر بـ ١ (+١)'
                : '1 More (+1)'}
            </div>
            <div className="text-4xl font-black font-mono-num text-emerald-600 tabular-nums">
              {formatNum(config.step2 ? more2Val : moreVal, numeralMode)}
            </div>
            <div className="flex flex-wrap justify-center gap-1 min-h-[36px]">
              {Array.from({ length: config.step2 ? more2Val : moreVal }).map((_, i) => (
                <span key={i} className="w-5 h-5 rounded-md bg-emerald-500 inline-block" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Default Mode: Bunny Hop Number Line (0–10, 0–20, Skip Counting by 2s) ---
  const ticks = Array.from({ length: maxVal - minVal + 1 }, (_, i) => minVal + i);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              const next = Math.max(minVal, pos - step);
              setPos(next);
              setJumpHistory((h) => [...h, next]);
            }}
            className="px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-black flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isAr ? `قفز للخلف (-${formatNum(step, numeralMode)})` : `Hop Back (-${step})`}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playCheck();
              const next = Math.min(maxVal, pos + step);
              setPos(next);
              setJumpHistory((h) => [...h, next]);
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1"
          >
            <span>{isAr ? `قفز للأمام (+${formatNum(step, numeralMode)})` : `Hop Forward (+${step})`}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => soundEngine.speakText(formatNum(pos, numeralMode), language, 0.85)}
            className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-extrabold flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{formatNum(pos, numeralMode)}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPos(minVal);
              setJumpHistory([minVal]);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Number Line Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 overflow-x-auto">
        <div className="flex items-end justify-between min-w-[560px] pt-8 pb-2 border-b-4 border-sky-600 relative">
          {ticks.map((t) => {
            const isHere = t === pos;
            const visited = jumpHistory.includes(t);
            return (
              <button
                key={t}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPos(t);
                  setJumpHistory((h) => [...h, t]);
                }}
                className="flex flex-col items-center gap-1 relative group min-w-[28px]"
              >
                {isHere && (
                  <span className="absolute -top-9 text-2xl animate-bounce">
                    {config.skipCount ? '🐸' : '🐇'}
                  </span>
                )}
                <div
                  className={`w-1.5 h-4 rounded-full ${
                    isHere ? 'bg-amber-500 h-6' : visited ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                />
                <span
                  className={`text-xs font-black font-mono-num tabular-nums px-1.5 py-0.5 rounded-lg ${
                    isHere
                      ? 'bg-sky-600 text-white'
                      : visited
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {formatNum(t, numeralMode)}
                </span>
              </button>
            );
          })}
        </div>
        {config.skipCount && (
          <div className="mt-3 text-center text-xs font-black text-emerald-700 dark:text-emerald-300 font-mono-num">
            {isAr ? 'القفز بالاتنين: ' : 'Skip count by 2s: '}
            {[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((n) => formatNum(n, numeralMode)).join(' ، ')}
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 6. PHYSICS-TILTING BALANCE SCALE
// ==========================================
const SCALE_ITEMS = [
  { id: 'feather', emoji: '🪶', ar: 'ريشة', en: 'Feather', weight: 1 },
  { id: 'apple', emoji: '🍎', ar: 'تفاحة', en: 'Apple', weight: 2 },
  { id: 'book', emoji: '📘', ar: 'كتاب', en: 'Book', weight: 4 },
  { id: 'watermelon', emoji: '🍉', ar: 'بطيخة', en: 'Watermelon', weight: 7 },
  { id: 'elephant', emoji: '🐘', ar: 'فيل لعبة', en: 'Toy Elephant', weight: 9 },
  { id: 'car', emoji: '🚗', ar: 'سيارة', en: 'Toy Car', weight: 5 },
];

export const BalanceScaleLab: React.FC<LabEngineProps> = ({
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const [leftItems, setLeftItems] = useState<typeof SCALE_ITEMS>([SCALE_ITEMS[1]]);
  const [rightItems, setRightItems] = useState<typeof SCALE_ITEMS>([SCALE_ITEMS[3]]);
  const [activePan, setActivePan] = useState<'left' | 'right'>('left');

  useEffect(() => {
    setLeftItems([SCALE_ITEMS[1]]);
    setRightItems([SCALE_ITEMS[3]]);
    setActivePan('left');
  }, [resetSignal]);

  const leftWeight = leftItems.reduce((s, it) => s + it.weight, 0);
  const rightWeight = rightItems.reduce((s, it) => s + it.weight, 0);
  const diff = rightWeight - leftWeight;
  const tiltDeg = Math.max(-16, Math.min(16, diff * 2.5));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActivePan('left');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
              activePan === 'left' ? 'bg-white dark:bg-slate-700 text-sky-600 shadow-xs' : 'text-slate-500'
            }`}
          >
            {isAr ? 'أضف للكفة اليسرى' : 'Add to Left Pan'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActivePan('right');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
              activePan === 'right' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-xs' : 'text-slate-500'
            }`}
          >
            {isAr ? 'أضف للكفة اليمنى' : 'Add to Right Pan'}
          </button>
        </div>

        <div className="text-xs font-black px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200">
          {leftWeight === rightWeight
            ? isAr
              ? 'الكفتان متوازنتان! ⚖️'
              : 'Balanced! Both sides are equal ⚖️'
            : leftWeight > rightWeight
            ? isAr
              ? 'الكفة اليسرى أثقل (تنزل لأسفل) واليمنى أخف'
              : 'Left pan is Heavier (tilts down), Right is Lighter'
            : isAr
            ? 'الكفة اليمنى أثقل (تنزل لأسفل) واليسرى أخف'
            : 'Right pan is Heavier (tilts down), Left is Lighter'}
        </div>
      </div>

      {/* Tilting Beam Visual */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-gradient-to-b from-sky-50/50 to-slate-50 dark:from-slate-900 dark:to-slate-800 p-6 flex flex-col items-center">
        <div className="relative w-full max-w-md h-48 flex items-center justify-center">
          {/* Stand Pillar */}
          <div className="absolute bottom-2 w-4 h-28 bg-slate-700 dark:bg-slate-400 rounded-t-full" />
          <div className="absolute bottom-0 w-28 h-4 bg-slate-800 dark:bg-slate-500 rounded-full" />

          {/* Tilting Arm */}
          <div
            style={{
              transform: `rotate(${tiltDeg}deg)`,
              transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="relative w-80 h-3 bg-amber-600 rounded-full flex items-center justify-between -mt-10 shadow-md"
          >
            {/* Pivot */}
            <div className="absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-slate-900 border-2 border-amber-300" />

            {/* Left Pan */}
            <div
              style={{
                transform: `rotate(${-tiltDeg}deg)`,
                transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute -left-6 top-2 flex flex-col items-center"
            >
              <div className="w-0.5 h-12 bg-slate-400" />
              <div className="min-w-[110px] min-h-[48px] px-2 py-1.5 rounded-b-3xl rounded-t-md bg-sky-100 dark:bg-sky-950/70 border-2 border-sky-500 flex flex-wrap items-center justify-center gap-1 shadow-sm">
                {leftItems.length === 0 ? (
                  <span className="text-[11px] text-slate-400">{isAr ? 'فارغ' : 'Empty'}</span>
                ) : (
                  leftItems.map((it, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setLeftItems((p) => p.filter((_, i) => i !== idx));
                      }}
                      className="text-2xl hover:scale-110"
                      title={isAr ? 'اضغط للإزالة' : 'Tap to remove'}
                    >
                      {it.emoji}
                    </button>
                  ))
                )}
              </div>
              <span className="text-[11px] font-black font-mono-num text-sky-700 dark:text-sky-300 mt-1">
                {formatNum(leftWeight, numeralMode)} {isAr ? 'وحدة' : 'u'}
              </span>
            </div>

            {/* Right Pan */}
            <div
              style={{
                transform: `rotate(${-tiltDeg}deg)`,
                transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute -right-6 top-2 flex flex-col items-center"
            >
              <div className="w-0.5 h-12 bg-slate-400" />
              <div className="min-w-[110px] min-h-[48px] px-2 py-1.5 rounded-b-3xl rounded-t-md bg-indigo-100 dark:bg-indigo-950/70 border-2 border-indigo-500 flex flex-wrap items-center justify-center gap-1 shadow-sm">
                {rightItems.length === 0 ? (
                  <span className="text-[11px] text-slate-400">{isAr ? 'فارغ' : 'Empty'}</span>
                ) : (
                  rightItems.map((it, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setRightItems((p) => p.filter((_, i) => i !== idx));
                      }}
                      className="text-2xl hover:scale-110"
                      title={isAr ? 'اضغط للإزالة' : 'Tap to remove'}
                    >
                      {it.emoji}
                    </button>
                  ))
                )}
              </div>
              <span className="text-[11px] font-black font-mono-num text-indigo-700 dark:text-indigo-300 mt-1">
                {formatNum(rightWeight, numeralMode)} {isAr ? 'وحدة' : 'u'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Item Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {SCALE_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              soundEngine.playCheck();
              if (activePan === 'left') setLeftItems((p) => [...p.slice(-3), item]);
              else setRightItems((p) => [...p.slice(-3), item]);
            }}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-400 text-xs font-extrabold flex items-center gap-1.5"
          >
            <span className="text-xl">{item.emoji}</span>
            <span>{isAr ? item.ar : item.en}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setLeftItems([]);
            setRightItems([]);
          }}
          className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-bold"
        >
          {isAr ? 'تفريغ الميزان' : 'Clear Pans'}
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 7. LENGTH COMPARATOR & NON-STANDARD UNIT RULER
// ==========================================
const LENGTH_OBJECTS = [
  { id: 'crayon', emoji: '🖍️', ar: 'قلم شمع', en: 'Crayon', units: 3, color: '#F59E0B' },
  { id: 'pencil', emoji: '✏️', ar: 'قلم رصاص', en: 'Pencil', units: 5, color: '#0284C7' },
  { id: 'ruler', emoji: '📏', ar: 'مسطرة', en: 'Ruler', units: 7, color: '#10B981' },
];

export const LengthRulerLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const mode = config.lengthMode || 'shorter_longer';
  const [selectedObj, setSelectedObj] = useState(LENGTH_OBJECTS[1]);
  const [placedUnits, setPlacedUnits] = useState<number>(0);
  const [orderPick, setOrderPick] = useState<string[]>([]);

  useEffect(() => {
    setSelectedObj(LENGTH_OBJECTS[1]);
    setPlacedUnits(0);
    setOrderPick([]);
  }, [resetSignal]);

  if (mode === 'measure_units') {
    const matchesTarget = placedUnits === selectedObj.units;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {LENGTH_OBJECTS.map((obj) => (
              <button
                key={obj.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedObj(obj);
                  setPlacedUnits(0);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                  selectedObj.id === obj.id
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {obj.emoji} {isAr ? obj.ar : obj.en}
              </button>
            ))}
          </div>
          <div className="text-xs font-black font-mono-num text-sky-700 dark:text-sky-300">
            {isAr
              ? `الطول المقاس: ${formatNum(placedUnits, numeralMode)} مشابك`
              : `Measured Length: ${placedUnits} paperclips`}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-4">
          {/* Object Bar */}
          <div className="flex items-center gap-2">
            <div className="w-1 bg-rose-500 h-24 rounded-full shrink-0" title="Baseline" />
            <div className="space-y-3 flex-1">
              <div
                style={{ width: `${selectedObj.units * 46}px`, backgroundColor: selectedObj.color }}
                className="h-10 rounded-xl text-white font-black text-xs flex items-center justify-between px-3 shadow-sm transition-all"
              >
                <span>{selectedObj.emoji}</span>
                <span>{isAr ? selectedObj.ar : selectedObj.en}</span>
              </div>

              {/* Paperclips Row */}
              <div className="flex items-center gap-1 min-h-[40px]">
                {Array.from({ length: placedUnits }).map((_, i) => (
                  <div
                    key={i}
                    className="w-[42px] h-8 rounded-lg bg-white dark:bg-slate-900 border-2 border-sky-500 flex items-center justify-center text-base shadow-xs"
                  >
                    📎
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlacedUnits((u) => Math.max(0, u - 1));
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-extrabold"
              >
                {isAr ? 'إزالة مشبك (-١)' : 'Remove Clip (-1)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(8, placedUnits + 1);
                  setPlacedUnits(next);
                  if (next === selectedObj.units) soundEngine.playStar();
                  else soundEngine.playCheck();
                }}
                className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold"
              >
                {isAr ? '+ وضع مشبك ورق' : '+ Add Paperclip'}
              </button>
            </div>
            {matchesTarget && (
              <span className="text-xs font-black text-emerald-600">
                {isAr
                  ? `أحسنت! الطول = ${formatNum(selectedObj.units, numeralMode)} وحدات ✓`
                  : `Exact! Length = ${selectedObj.units} units ✓`}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Shorter / Longer / Shortest to Longest Baseline Comparator
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-black text-slate-700 dark:text-slate-200">
          {isAr
            ? 'محاذاة خط البداية: اضغط على الأشياء لترتيبها من الأقصر إلى الأطول'
            : 'Baseline alignment: tap objects in order from Shortest to Longest'}
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setOrderPick([]);
          }}
          className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
        >
          {isAr ? 'إعادة الترتيب' : 'Reset Order'}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-3">
        {[LENGTH_OBJECTS[2], LENGTH_OBJECTS[0], LENGTH_OBJECTS[1]].map((obj) => {
          const pickedIdx = orderPick.indexOf(obj.id);
          return (
            <button
              key={obj.id}
              type="button"
              onClick={() => {
                if (orderPick.includes(obj.id)) return;
                const expected = LENGTH_OBJECTS[orderPick.length].id;
                if (obj.id === expected) {
                  soundEngine.playCheck();
                  setOrderPick((p) => [...p, obj.id]);
                } else {
                  soundEngine.playGentleWrong();
                }
              }}
              className="w-full flex items-center gap-3 text-start group"
            >
              <div className="w-1.5 h-10 bg-rose-500 rounded-full shrink-0" />
              <div
                style={{ width: `${obj.units * 46}px`, backgroundColor: obj.color }}
                className="h-10 rounded-xl text-white font-black text-xs flex items-center justify-between px-3 shadow-xs group-hover:brightness-105 transition-all"
              >
                <span>
                  {obj.emoji} {isAr ? obj.ar : obj.en}
                </span>
                {pickedIdx >= 0 && (
                  <span className="px-2 py-0.5 rounded-lg bg-white text-slate-900 text-[11px]">
                    #{formatNum(pickedIdx + 1, numeralMode)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ==========================================
// 8. NUMBER BONDS, MAKE A 10 & MISSING PART CUP GAME
// ==========================================
export const NumberBondsLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const choices = config.targetChoices && config.targetChoices.length > 0 ? config.targetChoices : [config.targetWhole || 10];
  const [whole, setWhole] = useState<number>(config.targetWhole || choices[0]);
  const [partA, setPartA] = useState<number>(Math.floor((config.targetWhole || choices[0]) / 2));

  // Missing part Cup hide-and-seek
  const [hiddenPart, setHiddenPart] = useState<number>(2);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [guess, setGuess] = useState<number | null>(null);

  useEffect(() => {
    const w = config.targetWhole || choices[0];
    setWhole(w);
    setPartA(Math.floor(w / 2));
    setHiddenPart(Math.min(w - 1, 2));
    setRevealed(false);
    setGuess(null);
  }, [resetSignal, config.targetWhole]);

  const partB = Math.max(0, whole - partA);

  if (config.bondMode === 'missing_part') {
    const visibleCubes = whole - hiddenPart;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr
                ? `لعبة الكوب السحري: إيجاد الجزء المفقود من ${formatNum(whole, numeralMode)}`
                : `Cup Hide-and-Seek: Find the Missing Part of ${whole}`}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? `العدد الكلي للمكعبات هو ${formatNum(whole, numeralMode)}. كم مكعباً يختبئ تحت الكوب؟`
                : `Total cubes is ${whole}. How many cubes are hiding under the cup?`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setRevealed((r) => !r);
            }}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center gap-1"
          >
            {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{revealed ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'ارفع الكوب' : 'Lift Cup'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-slate-500">
              {isAr ? 'المكعبات الظاهرة' : 'Visible Cubes'}
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              {Array.from({ length: visibleCubes }).map((_, i) => (
                <div key={i} className="w-10 h-10 rounded-xl bg-sky-500 border-2 border-sky-700 shadow-xs" />
              ))}
            </div>
            <span className="text-lg font-black font-mono-num text-sky-600">
              {formatNum(visibleCubes, numeralMode)}
            </span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-slate-500">
              {isAr ? 'تحت الكوب' : 'Under the Cup'}
            </span>
            {revealed ? (
              <div className="flex flex-wrap justify-center gap-2 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300">
                {Array.from({ length: hiddenPart }).map((_, i) => (
                  <div key={i} className="w-10 h-10 rounded-xl bg-amber-500 border-2 border-amber-700 shadow-xs" />
                ))}
              </div>
            ) : (
              <div className="w-28 h-24 rounded-t-3xl bg-gradient-to-b from-rose-500 to-rose-700 border-2 border-rose-900 flex items-center justify-center text-white text-3xl font-black shadow-md">
                ?
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: whole + 1 }, (_, n) => n).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setGuess(n);
                if (n === hiddenPart) {
                  soundEngine.playStar();
                  setRevealed(true);
                } else {
                  soundEngine.playGentleWrong();
                }
              }}
              className={`w-12 h-12 rounded-xl text-base font-black font-mono-num border-2 ${
                guess === n
                  ? n === hiddenPart
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-rose-600 text-white border-rose-700'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {formatNum(n, numeralMode)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHiddenPart(Math.floor(Math.random() * whole) + 1);
              setRevealed(false);
              setGuess(null);
            }}
            className="px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold"
          >
            {isAr ? 'جولة جديدة' : 'Next Round'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {choices.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            {isAr ? 'اختر العدد الكلي:' : 'Target Whole:'}
          </span>
          {choices.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setWhole(c);
                setPartA(Math.floor(c / 2));
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono-num ${
                whole === c
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {formatNum(c, numeralMode)}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Interactive Number Bond Tree */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-5 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-indigo-600 text-white flex flex-col items-center justify-center shadow-md border-4 border-indigo-200">
            <span className="text-[10px] font-bold opacity-85">{isAr ? 'الكل' : 'Whole'}</span>
            <span className="text-3xl font-black font-mono-num tabular-nums">
              {formatNum(whole, numeralMode)}
            </span>
          </div>

          <div className="w-40 h-6 border-t-2 border-x-2 border-slate-300 dark:border-slate-600 rounded-t-xl -my-2" />

          <div className="flex items-center justify-center gap-8">
            <div className="w-20 h-20 rounded-full bg-rose-500 text-white flex flex-col items-center justify-center shadow-md border-4 border-rose-200">
              <span className="text-[10px] font-bold opacity-85">{isAr ? 'جزء ١' : 'Part 1'}</span>
              <span className="text-2xl font-black font-mono-num tabular-nums">
                {formatNum(partA, numeralMode)}
              </span>
            </div>
            <div className="w-20 h-20 rounded-full bg-amber-500 text-white flex flex-col items-center justify-center shadow-md border-4 border-amber-200">
              <span className="text-[10px] font-bold opacity-85">{isAr ? 'جزء ٢' : 'Part 2'}</span>
              <span className="text-2xl font-black font-mono-num tabular-nums">
                {formatNum(partB, numeralMode)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPartA((a) => Math.max(0, a - 1));
              }}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-sm font-black font-mono-num text-slate-800 dark:text-slate-100">
              {formatNum(partA, numeralMode)} + {formatNum(partB, numeralMode)} = {formatNum(whole, numeralMode)}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCheck();
                setPartA((a) => Math.min(whole, a + 1));
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-extrabold"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Visual Two-Color Frame Splitter */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="text-xs font-black text-slate-600 dark:text-slate-300">
            {isAr
              ? `اضغط على أي قرص لتغيير تقسيمة العدد ${formatNum(whole, numeralMode)}:`
              : `Tap any slot to change the split of ${whole}:`}
          </div>
          <div className="grid grid-cols-5 gap-2 p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">
            {Array.from({ length: whole }).map((_, idx) => {
              const isPartA = idx < partA;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPartA(idx + 1 === partA ? idx : idx + 1);
                  }}
                  className="aspect-square min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                >
                  <span
                    className={`w-7 h-7 rounded-full border-2 ${
                      isPartA
                        ? 'bg-rose-500 border-rose-700'
                        : 'bg-amber-400 border-amber-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {Array.from({ length: whole + 1 }, (_, i) => i).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  soundEngine.playCheck();
                  setPartA(a);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black font-mono-num border ${
                  partA === a
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {formatNum(a, numeralMode)}+{formatNum(whole - a, numeralMode)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
