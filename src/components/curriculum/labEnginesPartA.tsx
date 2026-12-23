import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  Plus,
  Minus,
  RotateCw,
  Check,
  Sparkles,
  Play,
  Trash2,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { LabConfig } from '../../data/egyptianCurriculum';

export interface LabEngineProps {
  config: LabConfig;
  language: Language;
  numeralMode: NumeralMode;
  resetSignal: number;
  onSuccessFeedback?: () => void;
}

const NUMBER_WORDS_AR: Record<number, string> = {
  0: 'صفر',
  1: 'واحد',
  2: 'اثنان',
  3: 'ثلاثة',
  4: 'أربعة',
  5: 'خمسة',
  6: 'ستة',
  7: 'سبعة',
  8: 'ثمانية',
  9: 'تسعة',
  10: 'عشرة',
  11: 'أحد عشر',
  12: 'اثنا عشر',
  13: 'ثلاثة عشر',
  14: 'أربعة عشر',
  15: 'خمسة عشر',
  16: 'ستة عشر',
  17: 'سبعة عشر',
  18: 'ثمانية عشر',
  19: 'تسعة عشر',
  20: 'عشرون',
};

const NUMBER_WORDS_EN: Record<number, string> = {
  0: 'Zero',
  1: 'One',
  2: 'Two',
  3: 'Three',
  4: 'Four',
  5: 'Five',
  6: 'Six',
  7: 'Seven',
  8: 'Eight',
  9: 'Nine',
  10: 'Ten',
  11: 'Eleven',
  12: 'Twelve',
  13: 'Thirteen',
  14: 'Fourteen',
  15: 'Fifteen',
  16: 'Sixteen',
  17: 'Seventeen',
  18: 'Eighteen',
  19: 'Nineteen',
  20: 'Twenty',
};

// ==========================================
// 1. COUNTING GARDEN, 5/10/20 FRAMES, BALLOON POP & 10 TENS
// ==========================================
const GARDEN_ITEMS = [
  { id: 'apple', emoji: '🍎', ar: 'تفاحة', en: 'Apple' },
  { id: 'strawberry', emoji: '🍓', ar: 'فراولة', en: 'Strawberry' },
  { id: 'banana', emoji: '🍌', ar: 'موزة', en: 'Banana' },
  { id: 'duck', emoji: '🐥', ar: 'كتكوت', en: 'Chick' },
  { id: 'star', emoji: '⭐', ar: 'نجمة', en: 'Star' },
];

export const CountingFrameLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'garden';
  const frameSize = config.frameSize || (config.maxCount && config.maxCount <= 5 ? 5 : config.maxCount && config.maxCount > 10 ? 20 : 10);
  const targets = config.targetNumbers && config.targetNumbers.length > 0 ? config.targetNumbers : [1, 2, 3, 4, 5];

  const [target, setTarget] = useState<number>(targets[0]);
  const [selectedGardenItem, setSelectedGardenItem] = useState(GARDEN_ITEMS[0]);
  const [basketCount, setBasketCount] = useState<number>(variant === 'ten_frame' ? targets[0] : 0);
  const [twoColorSplit, setTwoColorSplit] = useState<number[]>(() =>
    Array.from({ length: 20 }, (_, i) => (i < targets[0] ? (i < 10 ? 1 : 2) : 0))
  );
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [looseSticks, setLooseSticks] = useState<number>(0);
  const [bundlesCount, setBundlesCount] = useState<number>(0);

  useEffect(() => {
    const first = targets[0] ?? 1;
    setTarget(first);
    setBasketCount(variant === 'ten_frame' ? first : 0);
    setTwoColorSplit(Array.from({ length: 20 }, (_, i) => (i < first ? (i < 10 ? 1 : 2) : 0)));
    setPoppedIds([]);
    setLooseSticks(0);
    setBundlesCount(0);
  }, [resetSignal, variant]);

  const speakNumber = (n: number) => {
    const word = isAr ? NUMBER_WORDS_AR[n] ?? String(n) : NUMBER_WORDS_EN[n] ?? String(n);
    soundEngine.speakText(word, language, 0.85);
  };

  // --- Variant: 10 Tens Bundles (up to 100) ---
  if (variant === 'bundles_ten') {
    const total = bundlesCount * 10 + looseSticks;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مختبر تكوين ١٠ عشرات (المئة ١٠٠)' : '10 Tens Bundle Builder (Up to 100)'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isAr
                ? 'أضف عيداناً؛ عند اكتمال ١٠ عيدان اربطها في حزمة عشرة واحدة!'
                : 'Add single sticks; when you reach 10, bundle them into a group of 10!'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700">
              <div className="text-[11px] font-bold text-slate-500">
                {isAr ? 'حزم العشرات' : 'Bundles of 10'}
              </div>
              <div className="text-xl font-black font-mono-num text-amber-600 tabular-nums">
                {formatNum(bundlesCount, numeralMode)} / {formatNum(10, numeralMode)}
              </div>
            </div>
            <div className="text-center px-4 py-2 rounded-xl bg-sky-600 text-white">
              <div className="text-[11px] font-bold opacity-90">{isAr ? 'المجموع' : 'Total'}</div>
              <div className="text-2xl font-black font-mono-num tabular-nums">
                {formatNum(total, numeralMode)}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Loose Sticks Tray */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-700 dark:text-slate-200">
                {isAr ? `عيدان مفردة (${formatNum(looseSticks, numeralMode)} / ١٠)` : `Single Sticks (${looseSticks} / 10)`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={bundlesCount >= 10 || looseSticks >= 10}
                  onClick={() => {
                    soundEngine.playCheck();
                    setLooseSticks((s) => Math.min(10, s + 1));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-xs font-extrabold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'عود (+١)' : '+1 Stick'}</span>
                </button>
                <button
                  type="button"
                  disabled={looseSticks < 10 || bundlesCount >= 10}
                  onClick={() => {
                    soundEngine.playStar();
                    setLooseSticks(0);
                    setBundlesCount((b) => Math.min(10, b + 1));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-extrabold"
                >
                  {isAr ? 'اربط حزمة ١٠!' : 'Bundle 10!'}
                </button>
              </div>
            </div>
            <div className="min-h-[110px] rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700 p-3 flex flex-wrap items-center justify-center gap-2">
              {looseSticks === 0 ? (
                <span className="text-xs text-slate-400 font-semibold">
                  {isAr ? 'اضغط (+١) لإضافة عيدان' : 'Tap +1 Stick to add'}
                </span>
              ) : (
                Array.from({ length: looseSticks }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-3 h-14 rounded-full bg-gradient-to-b from-amber-400 to-amber-600 border border-amber-700 shadow-xs"
                  />
                ))
              )}
            </div>
            {bundlesCount < 10 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playStar();
                  setBundlesCount((b) => Math.min(10, b + 1));
                }}
                className="w-full py-2 rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-xs font-extrabold transition-colors"
              >
                {isAr ? '+ إضافة حزمة عشرة جاهزة (١٠)' : '+ Quick Add 1 Bundle of 10'}
              </button>
            )}
          </div>

          {/* Bundles Rack */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-700 dark:text-slate-200">
                {isAr ? 'حزم العشرات (حتى ١٠٠)' : '10-Bundles Rack (Up to 100)'}
              </span>
              {bundlesCount === 10 && (
                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                  {isAr ? '١٠ عشرات = ١٠٠ 🎉' : '10 Tens = 100 🎉'}
                </span>
              )}
            </div>
            <div className="min-h-[140px] grid grid-cols-5 gap-2 p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
              {Array.from({ length: 10 }).map((_, i) => {
                const filled = i < bundlesCount;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setBundlesCount(i + 1 === bundlesCount ? i : i + 1);
                    }}
                    className={`h-16 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      filled
                        ? 'bg-amber-100 dark:bg-amber-900/60 border-amber-500 shadow-xs'
                        : 'bg-white/60 dark:bg-slate-800/40 border-dashed border-slate-300 dark:border-slate-700 opacity-55'
                    }`}
                  >
                    {filled ? (
                      <>
                        <span className="text-lg leading-none">🌾</span>
                        <span className="text-[11px] font-black font-mono-num text-amber-800 dark:text-amber-200 mt-1">
                          {formatNum((i + 1) * 10, numeralMode)}
                        </span>
                      </>
                    ) : (
                      <span className="text-[11px] font-bold font-mono-num text-slate-400">
                        {formatNum((i + 1) * 10, numeralMode)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Variant: Balloon Pop (1–10) ---
  if (variant === 'balloon_pop') {
    const colors = ['#EF4444', '#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16'];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 rounded-2xl p-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'لعبة فرقعة البالونات بالترتيب (١ – ١٠)' : 'Pop the Balloons Counting Game (1–10)'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'اضغط على البالونات لتعدّ بصوت عالٍ من ١ إلى ١٠' : 'Tap balloons to count aloud from 1 to 10'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-black font-mono-num text-sky-600 tabular-nums">
              {formatNum(poppedIds.length, numeralMode)} / {formatNum(10, numeralMode)}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPoppedIds([]);
              }}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'نفخ من جديد' : 'Refill'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-3 p-4 rounded-2xl bg-gradient-to-b from-sky-50 to-indigo-50/50 dark:from-slate-900 dark:to-slate-800 border border-slate-200 dark:border-slate-700">
          {Array.from({ length: 10 }, (_, idx) => idx + 1).map((num) => {
            const popped = poppedIds.includes(num);
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  if (popped) return;
                  soundEngine.playBalloon();
                  speakNumber(num);
                  setPoppedIds((prev) => [...prev, num]);
                }}
                className={`h-24 rounded-2xl flex flex-col items-center justify-center transition-all ${
                  popped
                    ? 'bg-white/70 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-600 scale-95'
                    : 'hover:scale-105 active:scale-90 cursor-pointer'
                }`}
              >
                {popped ? (
                  <div className="text-center">
                    <span className="text-xl block">💥</span>
                    <span className="text-sm font-black font-mono-num text-emerald-600">
                      {formatNum(num, numeralMode)}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div
                      style={{ backgroundColor: colors[(num - 1) % colors.length] }}
                      className="w-12 h-14 rounded-full text-white font-black text-lg font-mono-num flex items-center justify-center shadow-md border-2 border-white/60"
                    >
                      {formatNum(num, numeralMode)}
                    </div>
                    <div className="w-0.5 h-4 bg-slate-400" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Variant: Ten-Frame / Five-Frame / Double Ten-Frame (5, 10, 20) ---
  if (variant === 'ten_frame') {
    const activeSlots = twoColorSplit.slice(0, frameSize);
    const totalCount = activeSlots.filter((v) => v > 0).length;
    const redCount = activeSlots.filter((v) => v === 1).length;
    const yellowCount = activeSlots.filter((v) => v === 2).length;

    const renderSingleFrame = (offset: number, size: number, label: string) => (
      <div className="space-y-1.5">
        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{label}</div>
        <div className="grid grid-cols-5 gap-1.5 p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700">
          {Array.from({ length: size }).map((_, idx) => {
            const globalIdx = offset + idx;
            const val = twoColorSplit[globalIdx] || 0;
            return (
              <button
                key={globalIdx}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTwoColorSplit((prev) => {
                    const next = [...prev];
                    next[globalIdx] = next[globalIdx] === 0 ? 1 : next[globalIdx] === 1 ? 2 : 0;
                    const newTotal = next.slice(0, frameSize).filter((v) => v > 0).length;
                    speakNumber(newTotal);
                    return next;
                  });
                }}
                className="aspect-square min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-sky-400 transition-colors"
                title={isAr ? 'اضغط لتبديل لون القرص أو إزالته' : 'Tap to cycle counter color or clear'}
              >
                {val === 1 && (
                  <span className="w-8 h-8 rounded-full bg-rose-500 border-2 border-rose-700 shadow-sm" />
                )}
                {val === 2 && (
                  <span className="w-8 h-8 rounded-full bg-amber-400 border-2 border-amber-600 shadow-sm" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
              {isAr ? 'اختر عدداً للتمثيل:' : 'Target Number:'}
            </span>
            {targets.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTarget(n);
                  speakNumber(n);
                  setTwoColorSplit(
                    Array.from({ length: 20 }, (_, i) => (i < n ? (i < 10 ? 1 : 2) : 0))
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-sm font-black font-mono-num transition-colors ${
                  target === n
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50'
                }`}
              >
                {formatNum(n, numeralMode)}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => speakNumber(totalCount)}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>{isAr ? 'اسمع العدد' : 'Hear Number'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
          <div className="lg:col-span-2 space-y-3">
            {frameSize === 5
              ? renderSingleFrame(0, 5, isAr ? 'إطار الخمسة (٥ خانات)' : '5-Frame')
              : frameSize === 10
              ? renderSingleFrame(0, 10, isAr ? 'إطار العشرة (١٠ خانات)' : '10-Frame')
              : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {renderSingleFrame(0, 10, isAr ? 'الإطار الأول (١٠)' : 'First 10-Frame')}
                  {renderSingleFrame(10, 10, isAr ? 'الإطار الثاني (١٠)' : 'Second 10-Frame')}
                </div>
              )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 text-center space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {isAr ? 'العدد الحالي' : 'Current Count'}
            </div>
            <div className="text-5xl font-black font-mono-num text-sky-600 dark:text-sky-400 tabular-nums">
              {formatNum(totalCount, numeralMode)}
            </div>
            <div className="text-sm font-black text-slate-800 dark:text-slate-100">
              {isAr ? NUMBER_WORDS_AR[totalCount] || '' : NUMBER_WORDS_EN[totalCount] || ''}
            </div>
            {frameSize > 10 && totalCount >= 10 && (
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300 font-mono-num">
                {formatNum(10, numeralMode)} + {formatNum(totalCount - 10, numeralMode)} = {formatNum(totalCount, numeralMode)}
              </div>
            )}
            <div className="flex items-center justify-center gap-3 text-xs font-bold pt-1">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                {formatNum(redCount, numeralMode)}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                {formatNum(yellowCount, numeralMode)}
              </span>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTwoColorSplit((prev) => {
                    const next = [...prev];
                    const idx = next.slice(0, frameSize).lastIndexOf(1) !== -1
                      ? next.slice(0, frameSize).lastIndexOf(1)
                      : next.slice(0, frameSize).lastIndexOf(2);
                    if (idx >= 0) next[idx] = 0;
                    return next;
                  });
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTwoColorSplit((prev) => {
                    const next = [...prev];
                    const emptyIdx = next.slice(0, frameSize).indexOf(0);
                    if (emptyIdx >= 0) next[emptyIdx] = emptyIdx < 10 ? 1 : 2;
                    return next;
                  });
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Default Variant: Counting Garden (Drag/Tap fruits into basket + Dot card) ---
  const maxC = config.maxCount ?? 5;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            {isAr ? 'اختر الشكل:' : 'Item:'}
          </span>
          {GARDEN_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedGardenItem(item);
              }}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${
                selectedGardenItem.id === item.id
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <span>{item.emoji}</span>
              <span>{isAr ? item.ar : item.en}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {targets.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                soundEngine.playCheck();
                setTarget(n);
                setBasketCount(n);
                speakNumber(n);
              }}
              className={`px-3 py-1.5 rounded-xl text-sm font-black font-mono-num ${
                target === n
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {formatNum(n, numeralMode)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {/* Source Garden */}
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 flex flex-col justify-between">
          <div className="text-xs font-black text-emerald-800 dark:text-emerald-200 mb-2">
            {isAr ? 'اضغط لإضافة عنصر إلى السلة' : 'Tap to add items into the basket'}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 py-4">
            {Array.from({ length: maxC }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (basketCount < maxC) {
                    const next = basketCount + 1;
                    setBasketCount(next);
                    soundEngine.playBubblePop();
                    speakNumber(next);
                  }
                }}
                className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 shadow-xs text-3xl flex items-center justify-center hover:scale-110 active:scale-95 transition-transform"
              >
                {selectedGardenItem.emoji}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBasketCount((c) => Math.max(0, c - 1));
              }}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إزالة واحد' : 'Remove 1'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBasketCount(0);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 text-xs font-bold"
            >
              {isAr ? 'تفريغ' : 'Empty'}
            </button>
          </div>
        </div>

        {/* Interactive Basket */}
        <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/25 p-4 flex flex-col items-center justify-between">
          <div className="text-xs font-black text-amber-900 dark:text-amber-200">
            {isAr ? '🧺 سلة العد' : '🧺 Counting Basket'}
          </div>
          <div className="min-h-[120px] w-full flex flex-wrap items-center justify-center gap-2 p-3">
            {basketCount === 0 ? (
              <span className="text-xs font-bold text-slate-400">
                {isAr ? 'السلة فارغة (٠)' : 'Basket is empty (0)'}
              </span>
            ) : (
              Array.from({ length: basketCount }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setBasketCount((c) => Math.max(0, c - 1));
                  }}
                  className="text-4xl animate-ui-pop hover:scale-110 transition-transform"
                  title={isAr ? 'اضغط لإخراج العنصر' : 'Tap to remove'}
                >
                  {selectedGardenItem.emoji}
                </button>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={() => speakNumber(basketCount)}
            className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-extrabold flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isAr ? 'نطق العدد' : 'Say Count'}</span>
          </button>
        </div>

        {/* Dot Pattern & Numeral Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex flex-col items-center justify-center gap-3">
          <div className="text-6xl font-black font-mono-num text-sky-600 dark:text-sky-400 tabular-nums">
            {formatNum(basketCount, numeralMode)}
          </div>
          <div className="text-sm font-black text-slate-800 dark:text-slate-100">
            {isAr ? NUMBER_WORDS_AR[basketCount] || '' : NUMBER_WORDS_EN[basketCount] || ''}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 min-w-[110px] min-h-[44px]">
            {basketCount === 0 ? (
              <span className="text-[11px] font-bold text-slate-400">{isAr ? 'لا توجد نقاط' : 'No dots'}</span>
            ) : (
              Array.from({ length: basketCount }).map((_, i) => (
                <span key={i} className="w-4 h-4 rounded-full bg-indigo-600 dark:bg-indigo-400 inline-block" />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. SHAPE LAB (2D, 3D SOLIDS, TANGRAM, SPATIAL POSITIONS, SAME/DIFFERENT)
// ==========================================
const SHAPE_2D_DATA: Record<
  string,
  { ar: string; en: string; sides: number; corners: number; color: string; hintAr: string; hintEn: string; examples: string[] }
> = {
  circle: {
    ar: 'دائرة',
    en: 'Circle',
    sides: 0,
    corners: 0,
    color: '#EF4444',
    hintAr: 'حافة منحنية بدون أضلاع أو زوايا',
    hintEn: 'Curved edge, 0 straight sides, 0 corners',
    examples: ['☀️', '⚽', '🕒', '🍕'],
  },
  triangle: {
    ar: 'مثلث',
    en: 'Triangle',
    sides: 3,
    corners: 3,
    color: '#10B981',
    hintAr: '٣ أضلاع مستقيمة و ٣ زوايا (رؤوس)',
    hintEn: '3 straight sides & 3 corners (vertices)',
    examples: ['🍕', '⛺', '⚠️', '⛵'],
  },
  square: {
    ar: 'مربع',
    en: 'Square',
    sides: 4,
    corners: 4,
    color: '#0284C7',
    hintAr: '٤ أضلاع متساوية في الطول و ٤ زوايا',
    hintEn: '4 equal sides & 4 corners',
    examples: ['🪟', '🎁', '🧇', '🟨'],
  },
  rectangle: {
    ar: 'مستطيل',
    en: 'Rectangle',
    sides: 4,
    corners: 4,
    color: '#8B5CF6',
    hintAr: '٤ أضلاع (ضلعان طويلان وضلعان قصيران) و ٤ زوايا',
    hintEn: '4 sides (2 long, 2 short) & 4 corners',
    examples: ['🚪', '📱', '📘', '🖼️'],
  },
};

const SOLIDS_3D_DATA = [
  {
    id: 'sphere',
    ar: 'كرة',
    en: 'Sphere',
    flatAr: 'دائرة',
    flatEn: 'Circle',
    canRoll: true,
    canStack: false,
    canSlide: false,
    emoji: '⚽',
    color: '#EF4444',
  },
  {
    id: 'cube',
    ar: 'مكعب',
    en: 'Cube',
    flatAr: 'مربع',
    flatEn: 'Square',
    canRoll: false,
    canStack: true,
    canSlide: true,
    emoji: '🎲',
    color: '#0284C7',
  },
  {
    id: 'cylinder',
    ar: 'أسطوانة',
    en: 'Cylinder',
    flatAr: 'دائرة',
    flatEn: 'Circle',
    canRoll: true,
    canStack: true,
    canSlide: true,
    emoji: '🥫',
    color: '#10B981',
  },
  {
    id: 'cone',
    ar: 'مخروط',
    en: 'Cone',
    flatAr: 'مثلث / دائرة',
    flatEn: 'Triangle / Circle',
    canRoll: true,
    canStack: false,
    canSlide: true,
    emoji: '🍦',
    color: '#F59E0B',
  },
];

export const ShapeAndSpatialLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'discover_2d';
  const shapeKeys = (config.shapes || ['circle', 'triangle', 'square', 'rectangle']).filter(
    (s) => s in SHAPE_2D_DATA
  );

  const [selected2D, setSelected2D] = useState<string>(shapeKeys[0] || 'circle');
  const [rotation, setRotation] = useState<number>(0);
  const [matchedSilhouettes, setMatchedSilhouettes] = useState<string[]>([]);
  const [tangramPieces, setTangramPieces] = useState<
    Array<{ id: number; shape: string; color: string; x: number; y: number; rot: number }>
  >([]);
  const [composedTarget, setComposedTarget] = useState<'square' | 'rectangle' | null>(null);
  const [selectedSolid, setSelectedSolid] = useState(SOLIDS_3D_DATA[0]);
  const [solidTestAction, setSolidTestAction] = useState<'idle' | 'roll' | 'stack' | 'slide'>('idle');
  const [posTarget, setPosTarget] = useState<string>(config.includeMiddle ? 'middle' : 'above');
  const [placedChar, setPlacedChar] = useState<string | null>(null);
  const [samePairIdx, setSamePairIdx] = useState<number>(0);
  const [sameAnswer, setSameAnswer] = useState<'same' | 'diff' | null>(null);

  useEffect(() => {
    setSelected2D(shapeKeys[0] || 'circle');
    setRotation(0);
    setMatchedSilhouettes([]);
    setTangramPieces([]);
    setComposedTarget(null);
    setSelectedSolid(SOLIDS_3D_DATA[0]);
    setSolidTestAction('idle');
    setPosTarget(config.includeMiddle ? 'middle' : 'above');
    setPlacedChar(null);
    setSamePairIdx(0);
    setSameAnswer(null);
  }, [resetSignal, variant]);

  const renderShapeSvg = (shape: string, color: string, size = 90, rot = 0) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ transform: `rotate(${rot}deg)`, transition: 'transform 220ms ease' }}
      className="drop-shadow-sm"
    >
      {shape === 'circle' && <circle cx="50" cy="50" r="40" fill={color} stroke="#0F172A" strokeWidth="3" />}
      {shape === 'triangle' && (
        <polygon points="50,12 88,84 12,84" fill={color} stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
      )}
      {shape === 'square' && (
        <rect x="16" y="16" width="68" height="68" rx="4" fill={color} stroke="#0F172A" strokeWidth="3" />
      )}
      {shape === 'rectangle' && (
        <rect x="8" y="24" width="84" height="52" rx="4" fill={color} stroke="#0F172A" strokeWidth="3" />
      )}
    </svg>
  );

  // --- Spatial Positions Stage ---
  if (variant === 'spatial_positions') {
    const positions = config.includeLeftRight
      ? [
          { id: 'above', ar: 'فوق', en: 'Above', x: 50, y: 15 },
          { id: 'below', ar: 'تحت', en: 'Below', x: 50, y: 85 },
          { id: 'right', ar: 'يمين', en: 'Right', x: 82, y: 50 },
          { id: 'left', ar: 'يسار', en: 'Left', x: 18, y: 50 },
          { id: 'front', ar: 'أمام', en: 'In front of', x: 26, y: 76 },
          { id: 'behind', ar: 'خلف', en: 'Behind', x: 74, y: 26 },
          { id: 'inside', ar: 'داخل', en: 'Inside', x: 50, y: 52 },
          { id: 'outside', ar: 'خارج', en: 'Outside', x: 16, y: 20 },
        ]
      : config.includeMiddle
      ? [
          { id: 'above', ar: 'فوق الشجرة', en: 'Above', x: 50, y: 16 },
          { id: 'below', ar: 'تحت الطاولة', en: 'Below', x: 50, y: 84 },
          { id: 'front', ar: 'أمام الصندوق', en: 'In front of', x: 24, y: 66 },
          { id: 'behind', ar: 'خلف الصندوق', en: 'Behind', x: 76, y: 38 },
          { id: 'middle', ar: 'في الوسط', en: 'In the Middle', x: 50, y: 52 },
        ]
      : [
          { id: 'above', ar: 'فوق', en: 'Above', x: 50, y: 16 },
          { id: 'below', ar: 'تحت', en: 'Below', x: 50, y: 85 },
          { id: 'front', ar: 'أمام', en: 'In front of', x: 22, y: 66 },
          { id: 'behind', ar: 'خلف', en: 'Behind', x: 78, y: 38 },
          { id: 'next', ar: 'بجانب', en: 'Next to', x: 80, y: 66 },
          { id: 'inside', ar: 'داخل', en: 'Inside', x: 50, y: 54 },
          { id: 'outside', ar: 'خارج', en: 'Outside', x: 18, y: 26 },
        ];

    const activePos = positions.find((p) => p.id === posTarget) || positions[0];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 rounded-2xl p-3.5">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? `ضع القطة: ${activePos.ar}` : `Place the Cat: ${activePos.en}`}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'اختر الموضع ثم اضغط على الدائرة المناسبة في المشهد' : 'Choose a position word, then tap the matching spot on the stage'}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {positions.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPosTarget(p.id);
                  setPlacedChar(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                  posTarget === p.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {isAr ? p.ar : p.en}
              </button>
            ))}
          </div>
        </div>

        <div className="relative h-72 rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-b from-sky-100/70 via-emerald-50/50 to-amber-50/70 dark:from-slate-900 dark:to-slate-800 overflow-hidden select-none">
          {/* Reference Anchor Box / Tree */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-24 rounded-2xl border-4 border-amber-600 bg-amber-100/70 dark:bg-amber-900/40 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl">📦</span>
            <span className="text-[11px] font-black text-amber-900 dark:text-amber-200">
              {isAr ? 'الصندوق' : 'Box'}
            </span>
          </div>

          {positions.map((p) => {
            const isPlacedHere = placedChar === p.id;
            const isCorrect = isPlacedHere && p.id === posTarget;
            return (
              <button
                key={p.id}
                type="button"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                onClick={() => {
                  setPlacedChar(p.id);
                  if (p.id === posTarget) {
                    soundEngine.playCheck();
                  } else {
                    soundEngine.playGentleWrong();
                  }
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-2xl border-2 text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                  isPlacedHere
                    ? isCorrect
                      ? 'bg-emerald-500 text-white border-emerald-700 scale-110 shadow-lg z-20'
                      : 'bg-rose-500 text-white border-rose-700 z-20'
                    : 'bg-white/90 dark:bg-slate-800/90 border-dashed border-sky-400 text-slate-700 dark:text-slate-200 hover:scale-105 z-10'
                }`}
              >
                <span className="text-lg">{isPlacedHere ? '🐱' : '⭕'}</span>
                <span>{isAr ? p.ar : p.en}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Same / Different Sorter ---
  if (variant === 'same_different') {
    const PAIRS = [
      { a: '🔴', b: '🔴', same: true, labelAr: 'دائرتان حمراوان متطابقتان', labelEn: 'Two identical red circles' },
      { a: '🔴', b: '🔵', same: false, labelAr: 'لونان مختلفان', labelEn: 'Different colors' },
      { a: '⭕', b: '🔺', same: false, labelAr: 'دائرة ومثلث مختلفان', labelEn: 'Circle and Triangle are different' },
      { a: '🍎', b: '🍎', same: true, labelAr: 'تفاحتان متشابهتان', labelEn: 'Two matching apples' },
    ];
    const current = PAIRS[samePairIdx % PAIRS.length];
    return (
      <div className="space-y-4 text-center">
        <h3 className="text-sm font-black text-slate-900 dark:text-white">
          {isAr ? 'هل هذان الشكلان متشابهان أم مختلفان؟' : 'Are these two items the Same or Different?'}
        </h3>
        <div className="flex items-center justify-center gap-8 py-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div className="w-28 h-28 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-6xl shadow-sm">
            {current.a}
          </div>
          <div className="w-28 h-28 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-6xl shadow-sm">
            {current.b}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSameAnswer('same');
              if (current.same) soundEngine.playCheck();
              else soundEngine.playGentleWrong();
            }}
            className={`px-6 py-3 rounded-xl text-sm font-black border-2 transition-all ${
              sameAnswer === 'same'
                ? current.same
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-rose-600 text-white border-rose-700'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-sky-400'
            }`}
          >
            {isAr ? 'متشابهان ✓' : 'Same ✓'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSameAnswer('diff');
              if (!current.same) soundEngine.playCheck();
              else soundEngine.playGentleWrong();
            }}
            className={`px-6 py-3 rounded-xl text-sm font-black border-2 transition-all ${
              sameAnswer === 'diff'
                ? !current.same
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-rose-600 text-white border-rose-700'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-sky-400'
            }`}
          >
            {isAr ? 'مختلفان ✗' : 'Different ✗'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSamePairIdx((i) => i + 1);
              setSameAnswer(null);
            }}
            className="px-4 py-3 rounded-xl bg-sky-600 text-white text-xs font-extrabold"
          >
            {isAr ? 'المثال التالي' : 'Next Pair'}
          </button>
        </div>

        {sameAnswer && (
          <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
            {isAr ? current.labelAr : current.labelEn}
          </p>
        )}
      </div>
    );
  }

  // --- 3D Solids Roll / Stack / Slide Showcase & 2D vs 3D ---
  if (variant === 'solids_3d') {
    const flatPairs = [
      { solid: '🎲', solidAr: 'مكعب', solidEn: 'Cube', flat: '🟦', flatAr: 'مربع', flatEn: 'Square' },
      { solid: '⚽', solidAr: 'كرة', solidEn: 'Sphere', flat: '🔴', flatAr: 'دائرة', flatEn: 'Circle' },
      { solid: '🍦', solidAr: 'مخروط', solidEn: 'Cone', flat: '🔺', flatAr: 'مثلث / دائرة', flatEn: 'Triangle / Circle' },
      { solid: '🥫', solidAr: 'أسطوانة', solidEn: 'Cylinder', flat: '⭕', flatAr: 'دائرة', flatEn: 'Circle' },
    ];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SOLIDS_3D_DATA.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedSolid(s);
                setSolidTestAction('idle');
              }}
              className={`p-3 rounded-2xl border-2 text-center transition-all ${
                selectedSolid.id === s.id
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
              }`}
            >
              <span className="text-3xl block mb-1">{s.emoji}</span>
              <span className="text-xs font-black text-slate-900 dark:text-white block">
                {isAr ? s.ar : s.en}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 flex flex-col items-center justify-between gap-3">
            <div className="text-xs font-black text-slate-600 dark:text-slate-300">
              {isAr ? 'مختبر الحركة (تدحرج / رصّ / انزلاق)' : 'Motion Tester (Roll / Stack / Slide)'}
            </div>
            <div className="w-full h-28 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden relative">
              <div
                style={{
                  transform:
                    solidTestAction === 'roll' && selectedSolid.canRoll
                      ? 'translateX(70px) rotate(360deg)'
                      : solidTestAction === 'slide' && selectedSolid.canSlide
                      ? 'translateX(68px)'
                      : solidTestAction === 'stack' && selectedSolid.canStack
                      ? 'translateY(-14px)'
                      : 'none',
                  transition: 'transform 550ms cubic-bezier(0.16,1,0.3,1)',
                }}
                className="text-5xl select-none"
              >
                {selectedSolid.emoji}
              </div>
              {solidTestAction === 'stack' && selectedSolid.canStack && (
                <div className="absolute bottom-2 text-3xl opacity-80">{selectedSolid.emoji}</div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {(['roll', 'stack', 'slide'] as const).map((act) => {
                const ok =
                  act === 'roll'
                    ? selectedSolid.canRoll
                    : act === 'stack'
                    ? selectedSolid.canStack
                    : selectedSolid.canSlide;
                const labelAr = act === 'roll' ? 'تدحرج' : act === 'stack' ? 'رصّ فوق بعض' : 'انزلاق';
                const labelEn = act === 'roll' ? 'Roll' : act === 'stack' ? 'Stack' : 'Slide';
                return (
                  <button
                    key={act}
                    type="button"
                    onClick={() => {
                      setSolidTestAction(act);
                      if (ok) soundEngine.playCheck();
                      else soundEngine.playGentleWrong();
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                      solidTestAction === act
                        ? ok
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-rose-600 text-white border-rose-700'
                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {isAr ? labelAr : labelEn} {ok ? '✓' : '✗'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <div className="text-xs font-black text-slate-700 dark:text-slate-200">
              {config.compareFlatAndSolid
                ? isAr
                  ? 'المجسمات (3D) والأشكال المسطحة (2D)'
                  : '3D Solids vs. 2D Flat Shapes'
                : isAr
                ? 'خصائص المجسم المختار'
                : 'Selected 3D Solid Properties'}
            </div>
            <div className="space-y-2">
              {flatPairs.map((pair, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-xl">{pair.solid}</span>
                    <span>{isAr ? pair.solidAr : pair.solidEn}</span>
                  </span>
                  <span className="text-slate-400">↔</span>
                  <span className="flex items-center gap-2">
                    <span className="text-xl">{pair.flat}</span>
                    <span>{isAr ? pair.flatAr : pair.flatEn}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Tangram Play & Shape Composition ---
  if (variant === 'tangram_play') {
    const palette = [
      { shape: 'triangle', color: '#10B981', ar: 'مثلث', en: 'Triangle' },
      { shape: 'square', color: '#0284C7', ar: 'مربع', en: 'Square' },
      { shape: 'rectangle', color: '#8B5CF6', ar: 'مستطيل', en: 'Rectangle' },
      { shape: 'circle', color: '#EF4444', ar: 'دائرة', en: 'Circle' },
    ];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {palette.map((item) => (
              <button
                key={item.shape}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTangramPieces((prev) => [
                    ...prev,
                    {
                      id: Date.now() + Math.random(),
                      shape: item.shape,
                      color: item.color,
                      x: 35 + ((prev.length * 48) % 240),
                      y: 25 + (Math.floor(prev.length / 5) * 60) % 140,
                      rot: 0,
                    },
                  ]);
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold flex items-center gap-1.5 hover:border-sky-400"
              >
                <Plus className="w-3.5 h-3.5 text-sky-600" />
                <span>{isAr ? item.ar : item.en}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {config.allowCompose && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStar();
                    setComposedTarget('square');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
                >
                  {isAr ? 'ادمج مثلثين ← مربع' : '2 Triangles → Square'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStar();
                    setComposedTarget('rectangle');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-extrabold"
                >
                  {isAr ? 'ادمج مربعين ← مستطيل' : '2 Squares → Rectangle'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTangramPieces([]);
                setComposedTarget(null);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-bold"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="relative min-h-[220px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900 p-4 overflow-hidden">
          {composedTarget && (
            <div className="mb-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center gap-4">
              {composedTarget === 'square' ? (
                <svg width="160" height="72" viewBox="0 0 180 80">
                  <polygon points="10,10 60,10 10,60" fill="#10B981" stroke="#0F172A" strokeWidth="2" />
                  <polygon points="70,10 70,60 20,60" fill="#34D399" stroke="#0F172A" strokeWidth="2" />
                  <text x="90" y="42" fontSize="20" fontWeight="bold" fill="#0F172A">=</text>
                  <rect x="115" y="10" width="50" height="50" fill="#0284C7" stroke="#0F172A" strokeWidth="2" />
                </svg>
              ) : (
                <svg width="200" height="72" viewBox="0 0 220 80">
                  <rect x="10" y="16" width="44" height="44" fill="#0284C7" stroke="#0F172A" strokeWidth="2" />
                  <rect x="56" y="16" width="44" height="44" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
                  <text x="112" y="44" fontSize="20" fontWeight="bold" fill="#0F172A">=</text>
                  <rect x="132" y="16" width="80" height="44" fill="#8B5CF6" stroke="#0F172A" strokeWidth="2" />
                </svg>
              )}
            </div>
          )}

          {tangramPieces.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-xs font-bold text-slate-400">
              {isAr ? 'اضغط على الأشكال بالأعلى لتكوين صورة أو لوحة هندسية (اضغط على أي شكل لتدويره)' : 'Tap shapes above to build a picture (tap placed shapes to rotate)'}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-4">
              {tangramPieces.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setTangramPieces((prev) =>
                      prev.map((item) =>
                        item.id === p.id ? { ...item, rot: (item.rot + 45) % 360 } : item
                      )
                    );
                  }}
                  title={isAr ? 'اضغط للتدوير' : 'Tap to rotate'}
                  className="p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition-colors"
                >
                  {renderShapeSvg(p.shape, p.color, 72, p.rot)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- Default Variant: 2D Shape Explorer & Silhouette Matcher ---
  const info = SHAPE_2D_DATA[selected2D] || SHAPE_2D_DATA.circle;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {shapeKeys.map((key) => {
          const item = SHAPE_2D_DATA[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelected2D(key);
                setRotation(0);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black border-2 transition-all flex items-center gap-2 ${
                selected2D === key
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
              }`}
            >
              <span>{isAr ? item.ar : item.en}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 p-5 flex flex-col items-center justify-center gap-4">
          {renderShapeSvg(selected2D, info.color, 130, rotation)}
          <div className="text-center space-y-1">
            <div className="text-lg font-black text-slate-900 dark:text-white">
              {isAr ? info.ar : info.en}
            </div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {isAr ? info.hintAr : info.hintEn}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-extrabold">
            <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-num">
              {isAr ? `الأضلاع: ${formatNum(info.sides, numeralMode)}` : `Sides: ${info.sides}`}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-num">
              {isAr ? `الرؤوس: ${formatNum(info.corners, numeralMode)}` : `Corners: ${info.corners}`}
            </span>
            {variant === 'plane_rotate' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRotation((r) => (r + 45) % 360);
                }}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white flex items-center gap-1"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'تدوير' : 'Rotate'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Silhouette Matcher + Real-World Examples */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="text-xs font-black text-slate-700 dark:text-slate-200">
            {isAr ? 'أمثلة من حياتنا ومطابقة الظل:' : 'Real-life Objects & Silhouette Match:'}
          </div>
          <div className="flex items-center gap-3 justify-center py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
            {info.examples.map((ex, i) => (
              <span key={i} className="text-3xl">
                {ex}
              </span>
            ))}
          </div>

          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {isAr
              ? `اضغط على ظل (${info.ar}) لمطابقته:`
              : `Tap the matching ${info.en} silhouette:`}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {['circle', 'triangle', 'square', 'rectangle'].map((sh) => {
              const matched = matchedSilhouettes.includes(sh);
              return (
                <button
                  key={sh}
                  type="button"
                  onClick={() => {
                    if (sh === selected2D) {
                      soundEngine.playCheck();
                      setMatchedSilhouettes((prev) => (prev.includes(sh) ? prev : [...prev, sh]));
                    } else {
                      soundEngine.playGentleWrong();
                    }
                  }}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                    matched
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  {renderShapeSvg(sh, matched ? SHAPE_2D_DATA[sh].color : '#334155', 52)}
                  {matched && <Check className="w-4 h-4 text-emerald-600 mt-1" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. SORTING MACHINE & PATTERN TRAIN
// ==========================================
interface SortItem {
  id: string;
  shape: 'circle' | 'square' | 'triangle';
  color: 'red' | 'blue' | 'yellow';
  size: 'small' | 'medium' | 'large';
}

const SORT_ITEMS_POOL: SortItem[] = [
  { id: 's1', shape: 'circle', color: 'red', size: 'large' },
  { id: 's2', shape: 'square', color: 'blue', size: 'small' },
  { id: 's3', shape: 'triangle', color: 'yellow', size: 'medium' },
  { id: 's4', shape: 'circle', color: 'blue', size: 'small' },
  { id: 's5', shape: 'square', color: 'red', size: 'medium' },
  { id: 's6', shape: 'triangle', color: 'blue', size: 'large' },
];

export const SortingAndPatternLab: React.FC<LabEngineProps & { isPattern?: boolean }> = ({
  config,
  language,
  numeralMode,
  resetSignal,
  isPattern = false,
}) => {
  const isAr = language === 'ar';
  const [sortBy, setSortBy] = useState<'shape' | 'color' | 'size'>(
    config.sortMode === 'size'
      ? 'size'
      : config.sortMode === 'color_sort'
      ? 'color'
      : 'shape'
  );
  const [placedBins, setPlacedBins] = useState<Record<string, string>>({});
  const [selectedItemId, setSelectedItemId] = useState<string>(SORT_ITEMS_POOL[0].id);

  // Equal / Unequal plates
  const [leftPlate, setLeftPlate] = useState<number>(3);
  const [rightPlate, setRightPlate] = useState<number>(3);

  // Pattern train
  const [patternType, setPatternType] = useState<'AB' | 'AAB' | 'ABC'>('AB');
  const [trainAnswer, setTrainAnswer] = useState<string | null>(null);

  useEffect(() => {
    setPlacedBins({});
    setSelectedItemId(SORT_ITEMS_POOL[0].id);
    setLeftPlate(3);
    setRightPlate(3);
    setPatternType('AB');
    setTrainAnswer(null);
  }, [resetSignal]);

  if (isPattern) {
    const sequences: Record<'AB' | 'AAB' | 'ABC', { items: string[]; next: string; choices: string[] }> = {
      AB: { items: ['🍎', '🍌', '🍎', '🍌', '🍎'], next: '🍌', choices: ['🍎', '🍌', '🍇'] },
      AAB: { items: ['⭐', '⭐', '🌙', '⭐', '⭐'], next: '🌙', choices: ['⭐', '🌙', '☀️'] },
      ABC: { items: ['🔴', '🔵', '🟢', '🔴', '🔵'], next: '🟢', choices: ['🔴', '🔵', '🟢'] },
    };
    const seq = sequences[patternType];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? '🚂 قطار الأنماط التفاعلي' : '🚂 Interactive Pattern Train'}
          </div>
          <div className="flex items-center gap-1.5">
            {(['AB', 'AAB', 'ABC'] as const).map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPatternType(pt);
                  setTrainAnswer(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono-num ${
                  patternType === pt
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {pt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
          <span className="text-4xl">🚂</span>
          {seq.items.map((em, i) => (
            <div
              key={i}
              className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-400 flex items-center justify-center text-3xl shadow-xs"
            >
              {em}
            </div>
          ))}
          <div
            className={`w-14 h-14 rounded-2xl border-2 border-dashed flex items-center justify-center text-3xl ${
              trainAnswer === seq.next
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                : 'border-sky-500 bg-white dark:bg-slate-800'
            }`}
          >
            {trainAnswer || '❓'}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            {isAr ? 'أكمل العربة الأخيرة:' : 'Complete the next car:'}
          </span>
          {seq.choices.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                setTrainAnswer(ch);
                if (ch === seq.next) soundEngine.playCheck();
                else soundEngine.playGentleWrong();
              }}
              className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-sky-500 text-3xl flex items-center justify-center active:scale-95 transition-transform"
            >
              {ch}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --- Equal / Unequal Groups Fair Sharing ---
  if (config.sortMode === 'equal_groups') {
    const isEqual = leftPlate === rightPlate;
    return (
      <div className="space-y-4">
        <div
          className={`p-3.5 rounded-2xl border text-center font-black text-sm ${
            isEqual
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
          }`}
        >
          {isEqual
            ? isAr
              ? `مجموعتان متساويتان (${formatNum(leftPlate, numeralMode)} = ${formatNum(rightPlate, numeralMode)}) ✓`
              : `Equal Groups (${leftPlate} = ${rightPlate}) ✓`
            : isAr
            ? `مجموعتان غير متساويتين (${formatNum(leftPlate, numeralMode)} ≠ ${formatNum(rightPlate, numeralMode)})`
            : `Unequal Groups (${leftPlate} ≠ ${rightPlate})`}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: isAr ? 'الطبق الأول' : 'Plate A', count: leftPlate, set: setLeftPlate },
            { label: isAr ? 'الطبق الثاني' : 'Plate B', count: rightPlate, set: setRightPlate },
          ].map((pl, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex flex-col items-center gap-3"
            >
              <div className="text-xs font-black text-slate-600 dark:text-slate-300">
                {pl.label} ({formatNum(pl.count, numeralMode)})
              </div>
              <div className="w-full min-h-[96px] rounded-full bg-sky-50/70 dark:bg-slate-800 border-2 border-sky-200 dark:border-slate-700 flex flex-wrap items-center justify-center gap-2 p-3">
                {Array.from({ length: pl.count }).map((_, i) => (
                  <span key={i} className="text-3xl">
                    🍪
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    pl.set((c) => Math.max(0, c - 1));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                >
                  -١
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    pl.set((c) => Math.min(8, c + 1));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold"
                >
                  +١
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- Multi-Attribute Sorting Bins ---
  const colorMap = { red: '#EF4444', blue: '#0284C7', yellow: '#EAB308' };
  const sizePx = { small: 26, medium: 38, large: 52 };
  const bins =
    sortBy === 'shape'
      ? [
          { id: 'circle', ar: 'دوائر ⭕', en: 'Circles ⭕' },
          { id: 'square', ar: 'مربعات 🟦', en: 'Squares 🟦' },
          { id: 'triangle', ar: 'مثلثات 🔺', en: 'Triangles 🔺' },
        ]
      : sortBy === 'color'
      ? [
          { id: 'red', ar: 'أحمر 🔴', en: 'Red 🔴' },
          { id: 'blue', ar: 'أزرق 🔵', en: 'Blue 🔵' },
          { id: 'yellow', ar: 'أصفر 🟡', en: 'Yellow 🟡' },
        ]
      : [
          { id: 'small', ar: 'صغير', en: 'Small' },
          { id: 'medium', ar: 'متوسط', en: 'Medium' },
          { id: 'large', ar: 'كبير', en: 'Large' },
        ];

  const renderMiniItem = (item: SortItem) => {
    const px = sizePx[item.size];
    const fill = colorMap[item.color];
    return (
      <svg width={px} height={px} viewBox="0 0 40 40">
        {item.shape === 'circle' && <circle cx="20" cy="20" r="16" fill={fill} />}
        {item.shape === 'square' && <rect x="5" y="5" width="30" height="30" rx="3" fill={fill} />}
        {item.shape === 'triangle' && <polygon points="20,4 36,34 4,34" fill={fill} />}
      </svg>
    );
  };

  const unplaced = SORT_ITEMS_POOL.filter((item) => !placedBins[item.id]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-black text-slate-700 dark:text-slate-200">
          {isAr ? 'اختر قاعدة التصنيف ثم اضغط على العنصر والسلة المناسبة:' : 'Choose sorting rule, select an item, then tap the matching bin:'}
        </div>
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {(
            [
              { id: 'shape', ar: 'حسب الشكل', en: 'By Shape' },
              { id: 'color', ar: 'حسب اللون', en: 'By Color' },
              { id: 'size', ar: 'حسب الحجم', en: 'By Size' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSortBy(tab.id);
                setPlacedBins({});
              }}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                sortBy === tab.id ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          ))}
        </div>
      </div>

      {/* Unplaced Items */}
      <div className="flex flex-wrap items-center justify-center gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 min-h-[88px]">
        {unplaced.length === 0 ? (
          <span className="text-sm font-black text-emerald-600">
            {isAr ? 'أحسنت! تم تصنيف جميع العناصر 🎉' : 'Awesome! All items sorted 🎉'}
          </span>
        ) : (
          unplaced.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedItemId(item.id);
              }}
              className={`p-3 rounded-2xl border-2 bg-white dark:bg-slate-900 flex items-center justify-center transition-all ${
                selectedItemId === item.id
                  ? 'border-sky-500 ring-2 ring-sky-300 scale-110'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {renderMiniItem(item)}
            </button>
          ))
        )}
      </div>

      {/* Bins */}
      <div className="grid grid-cols-3 gap-3">
        {bins.map((bin) => {
          const binItems = SORT_ITEMS_POOL.filter((item) => placedBins[item.id] === bin.id);
          return (
            <button
              key={bin.id}
              type="button"
              onClick={() => {
                const activeItem = SORT_ITEMS_POOL.find((x) => x.id === selectedItemId && !placedBins[x.id]) || unplaced[0];
                if (!activeItem) return;
                const matchVal =
                  sortBy === 'shape' ? activeItem.shape : sortBy === 'color' ? activeItem.color : activeItem.size;
                if (matchVal === bin.id) {
                  soundEngine.playCheck();
                  setPlacedBins((prev) => ({ ...prev, [activeItem.id]: bin.id }));
                } else {
                  soundEngine.playGentleWrong();
                }
              }}
              className="min-h-[120px] rounded-2xl border-2 border-dashed border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-900 p-3 flex flex-col items-center gap-2 hover:bg-sky-50/50 dark:hover:bg-sky-950/30 transition-colors"
            >
              <span className="text-xs font-black text-slate-800 dark:text-slate-100">
                {isAr ? bin.ar : bin.en}
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {binItems.map((it) => (
                  <div key={it.id}>{renderMiniItem(it)}</div>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ==========================================
// 4. GUIDED STROKE TRACING PAD (0–10 + ZERO BASKET)
// ==========================================
export const TracingPadLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const digits = useMemo(() => config.digits || [0, 1, 2, 3], [config.digits]);
  const [activeDigit, setActiveDigit] = useState<number>(digits[0] ?? 0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [strokePoints, setStrokePoints] = useState<number>(0);
  const [demoActive, setDemoActive] = useState(false);

  const clearPad = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokePoints(0);
  };

  useEffect(() => {
    setActiveDigit(digits[0] ?? 0);
    clearPad();
  }, [resetSignal, digits]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
    setStrokePoints((p) => p + 1);
  };

  const handlePointerUp = () => {
    if (drawingRef.current) {
      drawingRef.current = false;
      if (strokePoints > 8) {
        soundEngine.playCheck();
      }
    }
  };

  const displayChar = formatNum(activeDigit, numeralMode);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {digits.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveDigit(d);
                clearPad();
              }}
              className={`w-11 h-11 rounded-xl text-base font-black font-mono-num ${
                activeDigit === d
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {formatNum(d, numeralMode)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playMagicWand();
              setDemoActive(true);
              setTimeout(() => setDemoActive(false), 1200);
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold flex items-center gap-1"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isAr ? 'شاهد الكتابة' : 'Show Stroke'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              clearPad();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'مسح اللوحة' : 'Clear Pad'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Tracing Canvas */}
        <div className="relative h-64 rounded-2xl border-2 border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-900 overflow-hidden flex items-center justify-center">
          {/* Ruled guide lines */}
          <div className="absolute inset-x-0 top-1/4 border-t border-dashed border-slate-200 dark:border-slate-800 pointer-events-none" />
          <div className="absolute inset-x-0 bottom-1/4 border-t border-dashed border-slate-200 dark:border-slate-800 pointer-events-none" />

          {/* Ghost Dotted Numeral Template */}
          <span
            className={`font-mono-num font-black text-[130px] leading-none select-none pointer-events-none transition-all ${
              demoActive ? 'text-amber-400 scale-110' : 'text-slate-200 dark:text-slate-700'
            }`}
          >
            {displayChar}
          </span>

          <canvas
            ref={canvasRef}
            width={420}
            height={256}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
          />
        </div>

        {/* Quantity Matching & Zero Empty Basket */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-5 flex flex-col items-center justify-center gap-3 min-h-[256px]">
          <div className="text-xs font-black text-slate-600 dark:text-slate-300">
            {activeDigit === 0 && config.showZeroBasket
              ? isAr
                ? '🧺 سلة الصفر (فارغة تماماً!)'
                : '🧺 Zero Basket (Completely Empty!)'
              : isAr
              ? 'الكمية المطابقة للعدد:'
              : 'Matching Quantity:'}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 min-h-[84px] p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 w-full">
            {activeDigit === 0 ? (
              <span className="text-xs font-bold text-slate-400">
                {isAr ? 'لا شيء داخل السلة = ٠' : 'Nothing inside = 0'}
              </span>
            ) : (
              Array.from({ length: activeDigit }).map((_, i) => (
                <span key={i} className="text-3xl">
                  🌟
                </span>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              const word = isAr ? NUMBER_WORDS_AR[activeDigit] : NUMBER_WORDS_EN[activeDigit];
              soundEngine.speakText(word || String(activeDigit), language, 0.85);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>
              {isAr ? NUMBER_WORDS_AR[activeDigit] : NUMBER_WORDS_EN[activeDigit]} (
              {formatNum(activeDigit, numeralMode)})
            </span>
          </button>
          {strokePoints > 10 && (
            <div className="text-xs font-black text-emerald-600 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAr ? 'كتابة رائعة!' : 'Great tracing!'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
