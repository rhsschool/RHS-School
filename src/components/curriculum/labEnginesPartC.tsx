import React, { useEffect, useState } from 'react';
import {
  RotateCcw,
  Play,
  BarChart3,
  LayoutGrid,
  Sparkles,
  Check,
  Shuffle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { formatNum } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { LabEngineProps } from './labEnginesPartA';
import { EgyptianCurrencyNote, EgyptianDenomination } from './EgyptianCurrencyNote';

// ==========================================
// 9. ADDITION & SUBTRACTION STAGE
// ==========================================
export const AddSubStageLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const storyMode = config.storyMode || 'dual_within_20';
  const maxSum = config.maxSum ?? 10;
  const operation = config.operation || 'both';
  const frameSize = maxSum > 10 ? 20 : maxSum <= 5 ? 5 : 10;

  const [modeOp, setModeOp] = useState<'add' | 'sub'>(operation === 'sub' ? 'sub' : 'add');
  const [a, setA] = useState<number>(operation === 'sub' ? Math.min(maxSum, 5) : Math.min(3, Math.floor(maxSum / 2)));
  const [b, setB] = useState<number>(2);
  const [storyPlayed, setStoryPlayed] = useState<boolean>(false);

  // Add or sub chooser
  const [chooserIdx, setChooserIdx] = useState<number>(0);
  const [chooserPick, setChooserPick] = useState<'+' | '-' | null>(null);

  // Sentence builder
  const [builtTiles, setBuiltTiles] = useState<string[]>([]);

  // Compare sums
  const [sumRightA, setSumRightA] = useState<number>(2);
  const [sumRightB, setSumRightB] = useState<number>(3);
  const [comparePick, setComparePick] = useState<'<' | '=' | '>' | null>(null);

  // Make a 10 strategy
  const [makeTenFirst, setMakeTenFirst] = useState<number>(8);
  const [makeTenSecond, setMakeTenSecond] = useState<number>(5);
  const [movedToTen, setMovedToTen] = useState<number>(0);

  // Toggle visual counters
  const [showCounters, setShowCounters] = useState<boolean>(true);

  useEffect(() => {
    const initialOp = operation === 'sub' ? 'sub' : 'add';
    setModeOp(initialOp);
    setA(initialOp === 'sub' ? Math.min(maxSum, 6) : Math.min(4, Math.floor(maxSum / 2) || 2));
    setB(2);
    setStoryPlayed(false);
    setChooserIdx(0);
    setChooserPick(null);
    setBuiltTiles([]);
    setSumRightA(2);
    setSumRightB(3);
    setComparePick(null);
    setMakeTenFirst(8);
    setMakeTenSecond(5);
    setMovedToTen(0);
    setShowCounters(true);
  }, [resetSignal, operation, maxSum]);

  // --- Mode: Make a Ten Strategy (e.g., 8 + 5 -> 10 + 3 = 13) ---
  if (storyMode === 'make_ten_add') {
    const needed = Math.max(0, 10 - makeTenFirst);
    const firstFilled = Math.min(10, makeTenFirst + movedToTen);
    const secondRemaining = Math.max(0, makeTenSecond - movedToTen);
    const total = makeTenFirst + makeTenSecond;
    const isTenMade = firstFilled === 10;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-3.5">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr
                ? `استراتيجية تكوين العشرة: ${formatNum(makeTenFirst, numeralMode)} + ${formatNum(makeTenSecond, numeralMode)}`
                : `Make a Ten Strategy: ${makeTenFirst} + ${makeTenSecond}`}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? `انقل ${formatNum(needed, numeralMode)} قرصاً من الإطار الثاني لتكمل العشرة الأولى!`
                : `Move ${needed} counters from the second frame to complete 10 in the first frame!`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMakeTenFirst((v) => (v === 8 ? 9 : v === 9 ? 7 : 8));
                setMakeTenSecond((v) => (v === 5 ? 6 : v === 6 ? 4 : 5));
                setMovedToTen(0);
              }}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold flex items-center gap-1"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{isAr ? 'مثال آخر' : 'New Problem'}</span>
            </button>
            <button
              type="button"
              disabled={movedToTen >= Math.min(needed, makeTenSecond)}
              onClick={() => {
                const next = movedToTen + 1;
                setMovedToTen(next);
                if (makeTenFirst + next === 10) soundEngine.playStar();
                else soundEngine.playCheck();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 disabled:opacity-40 text-white text-xs font-extrabold"
            >
              {isAr ? 'انقل قرصاً ←' : 'Move 1 to Ten →'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border-2 border-sky-400 bg-white dark:bg-slate-900 p-3 space-y-2">
            <div className="text-xs font-black text-sky-700 dark:text-sky-300">
              {isAr ? `الإطار الأول (${formatNum(firstFilled, numeralMode)} / ١٠)` : `First 10-Frame (${firstFilled}/10)`}
            </div>
            <div className="grid grid-cols-5 gap-1.5 bg-slate-100 dark:bg-slate-800 p-2 rounded-xl">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square min-h-[40px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                >
                  {i < makeTenFirst && (
                    <span className="w-7 h-7 rounded-full bg-rose-500 border-2 border-rose-700" />
                  )}
                  {i >= makeTenFirst && i < firstFilled && (
                    <span className="w-7 h-7 rounded-full bg-amber-400 border-2 border-amber-600 animate-ui-pop" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2">
            <div className="text-xs font-black text-amber-700 dark:text-amber-300">
              {isAr ? `الإطار الثاني (${formatNum(secondRemaining, numeralMode)} متبقٍ)` : `Second 10-Frame (${secondRemaining} left)`}
            </div>
            <div className="grid grid-cols-5 gap-1.5 bg-slate-100 dark:bg-slate-800 p-2 rounded-xl">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square min-h-[40px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                >
                  {i < secondRemaining && (
                    <span className="w-7 h-7 rounded-full bg-amber-400 border-2 border-amber-600" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 font-mono-num text-base font-black text-emerald-800 dark:text-emerald-200">
          {isTenMade
            ? `${formatNum(10, numeralMode)} + ${formatNum(secondRemaining, numeralMode)} = ${formatNum(total, numeralMode)} 🎉`
            : `${formatNum(firstFilled, numeralMode)} + ${formatNum(secondRemaining, numeralMode)} = ${formatNum(total, numeralMode)}`}
        </div>
      </div>
    );
  }

  // --- Mode: Difference Parallel Cube Bars ---
  if (storyMode === 'difference_bars') {
    const top = Math.max(1, a);
    const bottom = Math.max(1, b);
    const diff = Math.abs(top - bottom);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-black text-slate-700 dark:text-slate-200">
            {isAr
              ? 'محاذاة المكعبات لإيجاد الفرق (المكعبات الزائدة باللون الذهبي)'
              : 'Align cube rows to see the Difference (extra cubes highlighted in gold)'}
          </div>
          <div className="text-sm font-black font-mono-num text-amber-600">
            {isAr ? `الفرق = ${formatNum(diff, numeralMode)}` : `Difference = ${diff}`}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4">
          {[
            { label: isAr ? 'الصف الأول' : 'Row A', val: top, set: setA, color: 'bg-sky-500 border-sky-700' },
            { label: isAr ? 'الصف الثاني' : 'Row B', val: bottom, set: setB, color: 'bg-indigo-500 border-indigo-700' },
          ].map((row, idx) => {
            const minBoth = Math.min(top, bottom);
            return (
              <div key={idx} className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-[110px]">
                  <span className="text-xs font-black text-slate-700 dark:text-slate-200">{row.label}:</span>
                  <span className="font-mono-num font-black text-sm">{formatNum(row.val, numeralMode)}</span>
                </div>
                <div className="flex-1 flex items-center gap-1.5">
                  {Array.from({ length: row.val }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-9 h-9 rounded-lg border-2 ${
                        i >= minBoth ? 'bg-amber-400 border-amber-600 scale-105' : row.color
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      row.set((v) => Math.max(1, v - 1));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      row.set((v) => Math.min(10, v + 1));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center font-mono-num text-base font-black text-slate-800 dark:text-slate-100">
          {formatNum(Math.max(top, bottom), numeralMode)} - {formatNum(Math.min(top, bottom), numeralMode)} = {formatNum(diff, numeralMode)}
        </div>
      </div>
    );
  }

  // --- Mode: Add or Subtract Visual Story Chooser ---
  if (storyMode === 'add_or_sub_chooser') {
    const STORIES = [
      {
        ar: 'كان على الشجرة ٣ عصافير، طار إليها عصفوران إضافيان. جمع أم طرح؟',
        en: '3 birds were on a tree, and 2 more flew in. Add or Subtract?',
        op: '+' as const,
        visual: '🐦🐦🐦  ⬅  🐦🐦',
        result: '3 + 2 = 5',
      },
      {
        ar: 'مع سارة ٥ بالونات، طار منها بالونان بعيداً. جمع أم طرح؟',
        en: 'Sara had 5 balloons, and 2 flew away. Add or Subtract?',
        op: '-' as const,
        visual: '🎈🎈🎈  ❌🎈❌🎈',
        result: '5 - 2 = 3',
      },
      {
        ar: 'في السلة ٤ تفاحات، أضفنا ٣ تفاحات أخرى. جمع أم طرح؟',
        en: '4 apples in a basket, we added 3 more. Add or Subtract?',
        op: '+' as const,
        visual: '🍎🍎🍎🍎  ➕  🍎🍎🍎',
        result: '4 + 3 = 7',
      },
    ];
    const st = STORIES[chooserIdx % STORIES.length];
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-2xl border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-5 space-y-3">
          <div className="text-4xl">{st.visual}</div>
          <p className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? st.ar : st.en}
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setChooserPick('+');
              if (st.op === '+') soundEngine.playStar();
              else soundEngine.playGentleWrong();
            }}
            className={`px-6 py-3 rounded-2xl text-sm font-black border-2 ${
              chooserPick === '+'
                ? st.op === '+'
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-rose-600 text-white border-rose-700'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
            }`}
          >
            {isAr ? '➕ جمع (ضم)' : '➕ Add (Join)'}
          </button>
          <button
            type="button"
            onClick={() => {
              setChooserPick('-');
              if (st.op === '-') soundEngine.playStar();
              else soundEngine.playGentleWrong();
            }}
            className={`px-6 py-3 rounded-2xl text-sm font-black border-2 ${
              chooserPick === '-'
                ? st.op === '-'
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-rose-600 text-white border-rose-700'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
            }`}
          >
            {isAr ? '➖ طرح (حذف)' : '➖ Subtract (Take away)'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setChooserIdx((i) => i + 1);
              setChooserPick(null);
            }}
            className="px-4 py-3 rounded-2xl bg-sky-600 text-white text-xs font-extrabold"
          >
            {isAr ? 'قصة تالية' : 'Next Story'}
          </button>
        </div>
        {chooserPick === st.op && (
          <div className="text-base font-black font-mono-num text-emerald-600">
            {formatNum(st.result, numeralMode)} ✓
          </div>
        )}
      </div>
    );
  }

  // --- Mode: Compare Sums ---
  if (storyMode === 'compare_sums') {
    const leftSum = a + b;
    const rightSum = sumRightA + sumRightB;
    const expected: '<' | '=' | '>' = leftSum > rightSum ? '>' : leftSum < rightSum ? '<' : '=';
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-center space-y-2">
            <div className="text-lg font-black font-mono-num text-sky-600">
              {formatNum(a, numeralMode)} + {formatNum(b, numeralMode)} = {formatNum(leftSum, numeralMode)}
            </div>
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: a }).map((_, i) => (
                <span key={`a-${i}`} className="w-5 h-5 rounded-full bg-rose-500 inline-block" />
              ))}
              {Array.from({ length: b }).map((_, i) => (
                <span key={`b-${i}`} className="w-5 h-5 rounded-full bg-amber-400 inline-block" />
              ))}
            </div>
            <div className="flex justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setComparePick(null);
                  setA((v) => (v >= 5 ? 1 : v + 1));
                }}
                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                {isAr ? 'تغيير' : 'Change'}
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="text-xs font-black text-slate-600 dark:text-slate-300">
              {isAr ? 'قارن ناتجي الجمع:' : 'Compare the sums:'}
            </div>
            <div className="flex gap-2">
              {(['>', '=', '<'] as const).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    setComparePick(sym);
                    if (sym === expected) soundEngine.playStar();
                    else soundEngine.playGentleWrong();
                  }}
                  className={`w-12 h-12 rounded-xl text-xl font-black border-2 ${
                    comparePick === sym
                      ? sym === expected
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

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-center space-y-2">
            <div className="text-lg font-black font-mono-num text-indigo-600">
              {formatNum(sumRightA, numeralMode)} + {formatNum(sumRightB, numeralMode)} = {formatNum(rightSum, numeralMode)}
            </div>
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: sumRightA }).map((_, i) => (
                <span key={`ra-${i}`} className="w-5 h-5 rounded-full bg-sky-500 inline-block" />
              ))}
              {Array.from({ length: sumRightB }).map((_, i) => (
                <span key={`rb-${i}`} className="w-5 h-5 rounded-full bg-emerald-400 inline-block" />
              ))}
            </div>
            <div className="flex justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setComparePick(null);
                  setSumRightB((v) => (v >= 5 ? 1 : v + 1));
                }}
                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                {isAr ? 'تغيير' : 'Change'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Mode: Sentence Builder (a + b = c / a - b = c) ---
  if (storyMode === 'sentence_builder') {
    const isSub = modeOp === 'sub';
    const x = isSub ? Math.max(a, b + 1) : a;
    const y = b;
    const ans = isSub ? x - y : x + y;
    const targetTokens = [String(x), isSub ? '-' : '+', String(y), '=', String(ans)];
    const tileOptions = Array.from(new Set([String(x), String(y), String(ans), '+', '-', '=']));
    const isComplete = builtTiles.join('') === targetTokens.join('');

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {operation === 'both' && (
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setModeOp('add');
                  setBuiltTiles([]);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  modeOp === 'add' ? 'bg-white dark:bg-slate-700 text-sky-600 shadow-xs' : 'text-slate-500'
                }`}
              >
                {isAr ? 'جملة جمع (+)' : 'Addition (+)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setModeOp('sub');
                  setBuiltTiles([]);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  modeOp === 'sub' ? 'bg-white dark:bg-slate-700 text-rose-600 shadow-xs' : 'text-slate-500'
                }`}
              >
                {isAr ? 'جملة طرح (-)' : 'Subtraction (-)'}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setA(Math.floor(Math.random() * 4) + 2);
              setB(Math.floor(Math.random() * 3) + 1);
              setBuiltTiles([]);
            }}
            className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold flex items-center gap-1"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{isAr ? 'مسألة جديدة' : 'New Picture'}</span>
          </button>
        </div>

        {/* Visual Scene */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-amber-50/50 dark:bg-slate-900 p-4 flex flex-wrap items-center justify-center gap-3">
          {isSub ? (
            <>
              {Array.from({ length: x - y }).map((_, i) => (
                <span key={`stay-${i}`} className="text-3xl">
                  🍏
                </span>
              ))}
              {Array.from({ length: y }).map((_, i) => (
                <span key={`cross-${i}`} className="text-3xl opacity-45 line-through relative">
                  🍏
                  <span className="absolute inset-0 flex items-center justify-center text-rose-600 font-black text-2xl">
                    ✕
                  </span>
                </span>
              ))}
            </>
          ) : (
            <>
              {Array.from({ length: x }).map((_, i) => (
                <span key={`g1-${i}`} className="text-3xl">
                  🍎
                </span>
              ))}
              <span className="text-xl font-black text-slate-400">+</span>
              {Array.from({ length: y }).map((_, i) => (
                <span key={`g2-${i}`} className="text-3xl">
                  🍏
                </span>
              ))}
            </>
          )}
        </div>

        {/* Slots */}
        <div dir="ltr" className="flex items-center justify-center gap-2">
          {targetTokens.map((_, idx) => (
            <div
              key={idx}
              className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-black font-mono-num ${
                builtTiles[idx]
                  ? isComplete
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : 'bg-sky-100 dark:bg-sky-900 text-sky-800 dark:text-sky-200 border-sky-400'
                  : 'border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-300'
              }`}
            >
              {builtTiles[idx] ? formatNum(builtTiles[idx], numeralMode) : '?'}
            </div>
          ))}
        </div>

        {/* Tile Palette */}
        <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">
          {tileOptions.map((tok) => (
            <button
              key={tok}
              type="button"
              onClick={() => {
                const expectedTok = targetTokens[builtTiles.length];
                if (tok === expectedTok) {
                  const next = [...builtTiles, tok];
                  setBuiltTiles(next);
                  if (next.length === targetTokens.length) soundEngine.playStar();
                  else soundEngine.playCheck();
                } else {
                  soundEngine.playGentleWrong();
                }
              }}
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-sky-500 text-lg font-black font-mono-num"
            >
              {formatNum(tok, numeralMode)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setBuiltTiles([]);
            }}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // --- Mode: Animated Add/Sub Story OR Dual Ten-Frame / Double Ten-Frame Lab ---
  const isSub = modeOp === 'sub';
  const safeA = isSub ? Math.max(a, b) : a;
  const safeB = isSub ? Math.min(b, safeA) : Math.min(b, maxSum - safeA);
  const result = isSub ? safeA - safeB : safeA + safeB;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {operation === 'both' && (
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setModeOp('add');
                }}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  modeOp === 'add' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-xs' : 'text-slate-500'
                }`}
              >
                {isAr ? 'الجمع (+)' : 'Addition (+)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setModeOp('sub');
                  if (a < b) setA(Math.min(maxSum, b + 2));
                }}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  modeOp === 'sub' ? 'bg-white dark:bg-slate-700 text-rose-600 shadow-xs' : 'text-slate-500'
                }`}
              >
                {isAr ? 'الطرح (-)' : 'Subtraction (-)'}
              </button>
            </div>
          )}

          {(storyMode === 'add_story' || storyMode === 'sub_story') && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playMagicWand();
                setStoryPlayed((p) => !p);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold flex items-center gap-1"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{storyPlayed ? (isAr ? 'إعادة القصة' : 'Replay') : isAr ? 'تشغيل القصة' : 'Play Story'}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowCounters((v) => !v);
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold flex items-center gap-1"
        >
          {showCounters ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showCounters ? (isAr ? 'إخفاء العدادات' : 'Hide Counters') : isAr ? 'إظهار العدادات' : 'Show Counters'}</span>
        </button>
      </div>

      {/* Equation Controls + Visual Frame */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-4">
          <div dir="ltr" className="text-3xl sm:text-4xl font-black font-mono-num text-center text-slate-900 dark:text-white tabular-nums">
            <span className="text-sky-600">{formatNum(safeA, numeralMode)}</span>{' '}
            <span className={isSub ? 'text-rose-600' : 'text-emerald-600'}>{isSub ? '−' : '+'}</span>{' '}
            <span className="text-amber-600">{formatNum(safeB, numeralMode)}</span> ={' '}
            <span className="text-indigo-600">{formatNum(result, numeralMode)}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500">
                {isSub ? (isAr ? 'الكل' : 'Total') : isAr ? 'المجموعة ١' : 'Part 1'}
              </div>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setA((v) => Math.max(isSub ? safeB : 0, v - 1));
                  }}
                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 font-black"
                >
                  -
                </button>
                <span className="font-mono-num font-black text-base w-6">{formatNum(safeA, numeralMode)}</span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setA((v) => Math.min(maxSum, v + 1));
                  }}
                  className="w-8 h-8 rounded-lg bg-sky-600 text-white font-black"
                >
                  +
                </button>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500">
                {isSub ? (isAr ? 'المحذوف' : 'Take Away') : isAr ? 'المجموعة ٢' : 'Part 2'}
              </div>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setB((v) => Math.max(0, v - 1));
                  }}
                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 font-black"
                >
                  -
                </button>
                <span className="font-mono-num font-black text-base w-6">{formatNum(safeB, numeralMode)}</span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setB((v) => Math.min(isSub ? safeA : maxSum - safeA, v + 1));
                  }}
                  className="w-8 h-8 rounded-lg bg-amber-500 text-white font-black"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {(storyMode === 'add_story' || storyMode === 'sub_story') && (
            <p className="text-xs font-bold text-center text-slate-600 dark:text-slate-300">
              {isSub
                ? isAr
                  ? `كان لدينا ${formatNum(safeA, numeralMode)} عناصر، أخذنا منها ${formatNum(safeB, numeralMode)}، فتبقى ${formatNum(result, numeralMode)}.`
                  : `We started with ${safeA} items, took away ${safeB}, and ${result} are left.`
                : isAr
                ? `انضم ${formatNum(safeB, numeralMode)} إلى ${formatNum(safeA, numeralMode)} ليصبح المجموع ${formatNum(result, numeralMode)}.`
                : `${safeA} joined with ${safeB} makes ${result} in all.`}
            </p>
          )}
        </div>

        {/* Visual Frame */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 min-h-[190px] flex flex-col justify-center">
          {!showCounters ? (
            <div className="text-center text-xs font-bold text-slate-400">
              {isAr ? 'العدادات مخفية للتحدي الذهني' : 'Counters hidden for mental math'}
            </div>
          ) : (
            <div className={`grid grid-cols-5 gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800`}>
              {Array.from({ length: frameSize }).map((_, i) => {
                if (isSub) {
                  const active = i < safeA;
                  const crossed = i >= safeA - safeB && i < safeA;
                  return (
                    <div
                      key={i}
                      className="aspect-square min-h-[38px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center relative"
                    >
                      {active && (
                        <span
                          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-black ${
                            crossed
                              ? 'bg-rose-100 border-rose-500 text-rose-600 opacity-60'
                              : 'bg-sky-500 border-sky-700 text-white'
                          }`}
                        >
                          {crossed ? '✕' : ''}
                        </span>
                      )}
                    </div>
                  );
                }
                const inPartA = i < safeA;
                const inPartB = i >= safeA && i < safeA + safeB;
                return (
                  <div
                    key={i}
                    className="aspect-square min-h-[38px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                  >
                    {inPartA && <span className="w-7 h-7 rounded-full bg-sky-500 border-2 border-sky-700" />}
                    {inPartB && (
                      <span
                        className={`w-7 h-7 rounded-full bg-amber-400 border-2 border-amber-600 transition-transform ${
                          storyPlayed ? 'scale-110' : ''
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 10. EGYPTIAN MONEY SHOP & EXCHANGER
// ==========================================
const SHOP_ITEMS = [
  { id: 'pencil', emoji: '✏️', ar: 'قلم رصاص', en: 'Pencil', price: 3 },
  { id: 'juice', emoji: '🧃', ar: 'عصير', en: 'Juice Box', price: 6 },
  { id: 'notebook', emoji: '📒', ar: 'كراسة', en: 'Notebook', price: 11 },
  { id: 'teddy', emoji: '🧸', ar: 'دبدوب', en: 'Teddy Bear', price: 16 },
];

const SIZE_PRICE_TOYS = [
  { id: 'small', sizeAr: 'صغير', sizeEn: 'Small', emoji: '🚗', scale: 'text-2xl', price: 3 },
  { id: 'med', sizeAr: 'متوسط', sizeEn: 'Medium', emoji: '🚗', scale: 'text-4xl', price: 7 },
  { id: 'large', sizeAr: 'كبير', sizeEn: 'Large', emoji: '🚗', scale: 'text-5xl', price: 15 },
];

export const EgyptianMoneyShopLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const denominations: EgyptianDenomination[] = config.denominations || [1, 5, 10];
  const moneyMode = config.moneyMode || 'shop';
  const targetNote = config.targetNote || 10;

  const [selectedItem, setSelectedItem] = useState(SHOP_ITEMS[1]);
  const [trayNotes, setTrayNotes] = useState<EgyptianDenomination[]>([]);
  const [comboNotes, setComboNotes] = useState<EgyptianDenomination[]>([5, 1, 1]);
  const [exchangeChoice, setExchangeChoice] = useState<number>(0);

  useEffect(() => {
    setSelectedItem(SHOP_ITEMS[1]);
    setTrayNotes([]);
    setComboNotes(denominations.includes(5) ? [5, 1, 1] : [1, 1]);
    setExchangeChoice(0);
  }, [resetSignal, moneyMode]);

  const paidTotal = trayNotes.reduce((s, v) => s + v, 0);

  // --- Mode: Exchange 10 L.E. or 20 L.E. ---
  if (moneyMode === 'exchange_note') {
    const ways10: EgyptianDenomination[][] = [
      [5, 5],
      [5, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ];
    const ways20: EgyptianDenomination[][] = [
      [10, 10],
      [10, 5, 5],
      [5, 5, 5, 5],
    ];
    const ways = targetNote === 20 ? ways20 : ways10;
    const currentWay = ways[exchangeChoice % ways.length];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr
                ? `طرق تكوين وفك ورقة ${formatNum(targetNote, numeralMode)} جنيهات`
                : `Ways to Make & Exchange ${targetNote} L.E.`}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr ? 'اضغط لتبديل طرق تكوين نفس المبلغ بأوراق أصغر' : 'Tap buttons to explore equivalent note combinations'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {ways.map((w, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundEngine.playCheck();
                  setExchangeChoice(idx);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                  exchangeChoice === idx
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? `طريقة ${formatNum(idx + 1, numeralMode)}` : `Way ${idx + 1}`}
                {' · '}
                ({formatNum(w.length, numeralMode)})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <div className="flex flex-col items-center gap-2">
            <EgyptianCurrencyNote value={targetNote} language={language} numeralMode={numeralMode} size="lg" />
          </div>
          <div className="text-center text-3xl font-black text-emerald-600">=</div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {currentWay.map((note, idx) => (
              <EgyptianCurrencyNote
                key={idx}
                value={note}
                language={language}
                numeralMode={numeralMode}
                size="sm"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- Mode: Combo Tray (Counting 5 L.E. + 1 L.E.) or Notes Matcher ---
  if (moneyMode === 'combo_tray' || moneyMode === 'notes_matcher') {
    const comboTotal = comboNotes.reduce((s, n) => s + n, 0);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-black text-slate-700 dark:text-slate-200">
            {isAr
              ? 'اضغط على الأوراق النقدية المصرية لإضافتها إلى الدرج وعدّ المجموع:'
              : 'Tap Egyptian Pounds notes to add them to the tray and count the total:'}
          </div>
          <div className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-mono-num text-base font-black">
            {formatNum(comboTotal, numeralMode)} {isAr ? 'جنيه' : 'L.E.'}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {denominations.map((den) => (
            <EgyptianCurrencyNote
              key={den}
              value={den}
              language={language}
              numeralMode={numeralMode}
              onClick={() => {
                soundEngine.playCheck();
                setComboNotes((prev) => [...prev.slice(-9), den]);
              }}
            />
          ))}
        </div>

        <div className="min-h-[120px] rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-slate-900 p-4 flex flex-wrap items-center justify-center gap-2">
          {comboNotes.length === 0 ? (
            <span className="text-xs text-slate-400 font-bold">
              {isAr ? 'الدرج فارغ' : 'Tray is empty'}
            </span>
          ) : (
            comboNotes.map((n, i) => (
              <EgyptianCurrencyNote
                key={i}
                value={n}
                language={language}
                numeralMode={numeralMode}
                size="sm"
                onClick={() => {
                  soundEngine.playClick();
                  setComboNotes((prev) => prev.filter((_, idx) => idx !== i));
                }}
              />
            ))
          )}
        </div>
      </div>
    );
  }

  // --- Mode: Different Sizes - Different Prices ---
  if (moneyMode === 'size_price') {
    return (
      <div className="space-y-4">
        <div className="text-xs font-black text-slate-700 dark:text-slate-200">
          {isAr
            ? 'لاحظ العلاقة بين الحجم والسعر بالجنيه المصري (الأكبر حجماً أغلى سعراً):'
            : 'Notice how larger sizes cost more in Egyptian Pounds:'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SIZE_PRICE_TOYS.map((toy) => (
            <div
              key={toy.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex flex-col items-center gap-3 text-center"
            >
              <span className="text-xs font-black text-slate-500">
                {isAr ? toy.sizeAr : toy.sizeEn}
              </span>
              <div className={`h-16 flex items-center justify-center ${toy.scale}`}>{toy.emoji}</div>
              <div className="px-4 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 font-mono-num font-black text-sm">
                {formatNum(toy.price, numeralMode)} {isAr ? 'ج.م' : 'L.E.'}
              </div>
              <div className="flex flex-wrap justify-center gap-1">
                {Array.from({ length: Math.floor(toy.price / 5) }).map((_, i) => (
                  <EgyptianCurrencyNote key={`f-${i}`} value={5} language={language} numeralMode={numeralMode} size="sm" />
                ))}
                {Array.from({ length: toy.price % 5 }).map((_, i) => (
                  <EgyptianCurrencyNote key={`o-${i}`} value={1} language={language} numeralMode={numeralMode} size="sm" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- Default Mode: Egyptian Money Shop & Market Change ---
  const targetPrice = selectedItem.price;
  const isExact = paidTotal === targetPrice;
  const change = Math.max(0, paidTotal - targetPrice);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {SHOP_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelectedItem(item);
              setTrayNotes([]);
            }}
            className={`p-3 rounded-2xl border-2 text-center transition-all ${
              selectedItem.id === item.id
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 shadow-sm'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            <span className="text-3xl block">{item.emoji}</span>
            <span className="text-xs font-black text-slate-900 dark:text-white block mt-1">
              {isAr ? item.ar : item.en}
            </span>
            <span className="text-xs font-black font-mono-num text-emerald-700 dark:text-emerald-300">
              {formatNum(item.price, numeralMode)} {isAr ? 'ج.م' : 'L.E.'}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="text-xs font-black text-slate-600 dark:text-slate-300">
            {isAr ? 'محفظة النقود المصرية (اضغط للدفع):' : 'Egyptian Pounds Wallet (Tap to pay):'}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {denominations.map((den) => (
              <EgyptianCurrencyNote
                key={den}
                value={den}
                language={language}
                numeralMode={numeralMode}
                onClick={() => {
                  const nextTotal = paidTotal + den;
                  setTrayNotes((p) => [...p, den]);
                  if (nextTotal === targetPrice) soundEngine.playStar();
                  else soundEngine.playCheck();
                }}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-black">
            <span>
              {isAr ? 'السعر:' : 'Price:'} {formatNum(targetPrice, numeralMode)} {isAr ? 'ج.م' : 'L.E.'}
            </span>
            <span className="text-sky-600">
              {isAr ? 'المدفوع:' : 'Paid:'} {formatNum(paidTotal, numeralMode)} {isAr ? 'ج.م' : 'L.E.'}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTrayNotes([]);
              }}
              className="text-rose-600 underline"
            >
              {isAr ? 'مسح' : 'Clear'}
            </button>
          </div>

          <div className="min-h-[76px] rounded-xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {trayNotes.map((n, idx) => (
              <EgyptianCurrencyNote
                key={idx}
                value={n}
                language={language}
                numeralMode={numeralMode}
                size="sm"
                onClick={() => {
                  soundEngine.playClick();
                  setTrayNotes((p) => p.filter((_, i) => i !== idx));
                }}
              />
            ))}
          </div>

          <div className="text-center text-xs font-black">
            {isExact ? (
              <span className="text-emerald-600">
                {isAr ? 'مبلغ مطابق تماماً! شكراً للشراء 🎉' : 'Exact payment! Great job 🎉'}
              </span>
            ) : paidTotal > targetPrice ? (
              <span className="text-amber-600">
                {moneyMode === 'market_change'
                  ? isAr
                    ? `الباقي = ${formatNum(change, numeralMode)} ج.م`
                    : `Change = ${change} L.E.`
                  : isAr
                  ? `دفعت أكثر بـ ${formatNum(change, numeralMode)} ج.م`
                  : `Overpaid by ${change} L.E.`}
              </span>
            ) : (
              <span className="text-slate-500">
                {isAr
                  ? `متبقي ${formatNum(targetPrice - paidTotal, numeralMode)} ج.م`
                  : `Need ${targetPrice - paidTotal} more L.E.`}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 11. DATA & GRAPH LAB (PICTURE <-> BAR GRAPH)
// ==========================================
const GRAPH_CATS = [
  { id: 'apple', emoji: '🍎', ar: 'تفاح', en: 'Apples', color: '#EF4444' },
  { id: 'banana', emoji: '🍌', ar: 'موز', en: 'Bananas', color: '#F59E0B' },
  { id: 'grape', emoji: '🍇', ar: 'عنب', en: 'Grapes', color: '#8B5CF6' },
  { id: 'orange', emoji: '🍊', ar: 'برتقال', en: 'Oranges', color: '#F97316' },
];

export const DataGraphLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const [counts, setCounts] = useState<Record<string, number>>({
    apple: 4,
    banana: 2,
    grape: 5,
    orange: 3,
  });
  const [chartView, setChartView] = useState<'picture' | 'bar'>('picture');

  useEffect(() => {
    setCounts({ apple: 4, banana: 2, grape: 5, orange: 3 });
    setChartView('picture');
  }, [resetSignal]);

  const sorted = [...GRAPH_CATS].sort((x, y) => (counts[y.id] || 0) - (counts[x.id] || 0));
  const most = sorted[0];
  const least = sorted[sorted.length - 1];
  const total = GRAPH_CATS.reduce((s, c) => s + (counts[c.id] || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {GRAPH_CATS.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold"
            >
              <span>{cat.emoji}</span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCounts((p) => ({ ...p, [cat.id]: Math.max(0, (p[cat.id] || 0) - 1) }));
                }}
                className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 font-black"
              >
                -
              </button>
              <span className="font-mono-num w-5 text-center">{formatNum(counts[cat.id] || 0, numeralMode)}</span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCheck();
                  setCounts((p) => ({ ...p, [cat.id]: Math.min(7, (p[cat.id] || 0) + 1) }));
                }}
                className="w-6 h-6 rounded-lg bg-sky-600 text-white font-black"
              >
                +
              </button>
            </div>
          ))}
        </div>

        {config.allowBarToggle && (
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setChartView('picture');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 ${
                chartView === 'picture' ? 'bg-white dark:bg-slate-700 text-sky-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isAr ? 'تمثيل بالصور' : 'Picture Graph'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setChartView('bar');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 ${
                chartView === 'bar' ? 'bg-white dark:bg-slate-700 text-sky-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{isAr ? 'تمثيل بالأعمدة' : 'Bar Graph'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Live Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <div className="grid grid-cols-4 gap-3 items-end h-56 border-b-2 border-slate-300 dark:border-slate-600 pb-2">
            {GRAPH_CATS.map((cat) => {
              const val = counts[cat.id] || 0;
              return (
                <div key={cat.id} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="text-xs font-black font-mono-num text-slate-600 dark:text-slate-300">
                    {formatNum(val, numeralMode)}
                  </span>
                  {chartView === 'bar' ? (
                    <div
                      style={{ height: `${Math.max(6, (val / 7) * 165)}px`, backgroundColor: cat.color }}
                      className="w-12 sm:w-16 rounded-t-xl transition-all duration-200 shadow-xs"
                    />
                  ) : (
                    <div className="flex flex-col-reverse items-center gap-0.5">
                      {Array.from({ length: val }).map((_, i) => (
                        <span key={i} className="text-xl leading-none">
                          {cat.emoji}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-4 gap-3 pt-2 text-center text-xs font-black text-slate-700 dark:text-slate-200">
            {GRAPH_CATS.map((cat) => (
              <div key={cat.id}>
                {cat.emoji} {isAr ? cat.ar : cat.en}
              </div>
            ))}
          </div>
        </div>

        {/* Live Data Insights */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3 text-xs font-bold">
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'قراءة وتحليل البيانات' : 'Data Summary'}
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span>{isAr ? 'الأكثر عدداً:' : 'Most:'}</span>
            <span className="font-black text-emerald-600">
              {most.emoji} {isAr ? most.ar : most.en} ({formatNum(counts[most.id], numeralMode)})
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span>{isAr ? 'الأقل عدداً:' : 'Least:'}</span>
            <span className="font-black text-rose-600">
              {least.emoji} {isAr ? least.ar : least.en} ({formatNum(counts[least.id], numeralMode)})
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span>{isAr ? 'الفرق بين الأكثر والأقل:' : 'Difference:'}</span>
            <span className="font-black font-mono-num text-indigo-600">
              {formatNum((counts[most.id] || 0) - (counts[least.id] || 0), numeralMode)}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span>{isAr ? 'مجموع كل العناصر:' : 'Total Items:'}</span>
            <span className="font-black font-mono-num text-sky-600">
              {formatNum(total, numeralMode)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 12. HUNDRED CHART (1–100, MISSING NUMBERS, SKIP 2s, BACKWARD)
// ==========================================
export const HundredChartLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const maxDisp = config.maxDisplay ?? 100;
  const focusStart = config.focusStart ?? 1;
  const focusEnd = config.focusEnd ?? maxDisp;
  const chartMode = config.chartMode || 'chart';

  const [selectedNum, setSelectedNum] = useState<number>(focusStart);
  const [hiddenMissing, setHiddenMissing] = useState<number[]>([3, 7, 12, 16, 19]);
  const [activeBlank, setActiveBlank] = useState<number | null>(3);

  useEffect(() => {
    setSelectedNum(focusStart);
    setHiddenMissing([3, 7, 12, 16, 19]);
    setActiveBlank(3);
  }, [resetSignal, focusStart]);

  const numbers = Array.from({ length: maxDisp }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-black text-slate-700 dark:text-slate-200">
          {chartMode === 'missing_20'
            ? isAr
              ? 'اضغط على المربع المفقود ثم اختر العدد الصحيح بالأسفل:'
              : 'Tap a missing (?) tile, then choose the correct number below:'
            : chartMode === 'backward'
            ? isAr
              ? 'اضغط للعد التنازلي للخلف على لوحة الأعداد:'
              : 'Tap to count backward on the number chart:'
            : isAr
            ? `استكشاف لوحة الأعداد (التركيز: ${formatNum(focusStart, numeralMode)} – ${formatNum(focusEnd, numeralMode)})`
            : `1–${maxDisp} Number Chart Explorer (Focus: ${focusStart}–${focusEnd})`}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelectedNum((n) => Math.max(1, n - 1));
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black"
          >
            -١
          </button>
          <span className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-mono-num text-sm font-black">
            {formatNum(selectedNum, numeralMode)}
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playCheck();
              setSelectedNum((n) => Math.min(maxDisp, n + (chartMode === 'skip_2' ? 2 : 1)));
            }}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black"
          >
            +{formatNum(chartMode === 'skip_2' ? 2 : 1, numeralMode)}
          </button>
        </div>
      </div>

      <div dir="ltr" className="grid grid-cols-10 gap-1 sm:gap-1.5 p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
        {numbers.map((num) => {
          const isMissing = chartMode === 'missing_20' && hiddenMissing.includes(num);
          const inFocus = num >= focusStart && num <= focusEnd;
          const isSkip2 = chartMode === 'skip_2' && num % 2 === 0;
          const isSelected = num === selectedNum;
          return (
            <button
              key={num}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (isMissing) setActiveBlank(num);
                else setSelectedNum(num);
              }}
              className={`h-9 sm:h-10 rounded-lg font-mono-num text-xs sm:text-sm font-black transition-all border ${
                isMissing
                  ? activeBlank === num
                    ? 'bg-amber-400 text-slate-900 border-amber-600 ring-2 ring-amber-300'
                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-400'
                  : isSelected
                  ? 'bg-sky-600 text-white border-sky-700 scale-105 shadow-sm'
                  : inFocus
                  ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-400'
                  : isSkip2
                  ? 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-200 border-indigo-300'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isMissing ? '?' : formatNum(num, numeralMode)}
            </button>
          );
        })}
      </div>

      {chartMode === 'missing_20' && hiddenMissing.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {hiddenMissing.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                if (activeBlank === num) {
                  soundEngine.playStar();
                  const next = hiddenMissing.filter((x) => x !== num);
                  setHiddenMissing(next);
                  setActiveBlank(next[0] ?? null);
                } else {
                  soundEngine.playGentleWrong();
                }
              }}
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border-2 border-amber-300 dark:border-amber-700 text-sm font-black font-mono-num hover:border-sky-500"
            >
              {formatNum(num, numeralMode)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 13. REVISION SPIN-WHEEL CHALLENGE
// ==========================================
export const RevisionWheelLab: React.FC<LabEngineProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const topics = isAr
    ? config.topicsAr || ['العد', 'الأشكال', 'الجمع', 'الطرح']
    : config.topicsEn || ['Counting', 'Shapes', 'Addition', 'Subtraction'];
  const [wheelRot, setWheelRot] = useState<number>(0);
  const [pickedTopicIdx, setPickedTopicIdx] = useState<number>(0);
  const [spinning, setSpinning] = useState<boolean>(false);

  const MINI_QUESTIONS = [
    { qAr: 'ما ناتج ٣ + ٤ ؟', qEn: 'What is 3 + 4?', opts: ['6', '7', '8'], ans: '7' },
    { qAr: 'كم ضلعاً للمثلث؟', qEn: 'How many sides does a triangle have?', opts: ['3', '4', '0'], ans: '3' },
    { qAr: '٥ جنيهات + ١ جنيه = ؟', qEn: '5 L.E. + 1 L.E. = ?', opts: ['5', '6', '10'], ans: '6' },
    { qAr: 'ما ناتج ٩ − ٣ ؟', qEn: 'What is 9 - 3?', opts: ['5', '6', '7'], ans: '6' },
    { qAr: 'أي عدد يأتي بعد ١٩؟', qEn: 'Which number comes after 19?', opts: ['18', '20', '21'], ans: '20' },
  ];
  const [qIdx, setQIdx] = useState<number>(0);
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);

  useEffect(() => {
    setWheelRot(0);
    setPickedTopicIdx(0);
    setSpinning(false);
    setQIdx(0);
    setPickedOpt(null);
  }, [resetSignal]);

  const spin = () => {
    if (spinning) return;
    soundEngine.playWheelTick();
    setSpinning(true);
    const nextIdx = Math.floor(Math.random() * topics.length);
    setWheelRot((r) => r + 720 + nextIdx * (360 / topics.length));
    setTimeout(() => {
      setSpinning(false);
      setPickedTopicIdx(nextIdx);
      setQIdx((q) => (q + 1) % MINI_QUESTIONS.length);
      setPickedOpt(null);
      soundEngine.playStar();
    }, 650);
  };

  const currentQ = MINI_QUESTIONS[qIdx % MINI_QUESTIONS.length];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      <div className="flex flex-col items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50">
        <div className="text-2xl">🔻</div>
        <div
          style={{ transform: `rotate(${wheelRot}deg)`, transition: 'transform 650ms cubic-bezier(0.22,1,0.36,1)' }}
          className="w-44 h-44 rounded-full border-4 border-amber-400 bg-gradient-to-tr from-sky-500 via-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg text-white font-black text-center p-4"
        >
          <span className="text-sm leading-snug">{topics[pickedTopicIdx]}</span>
        </div>
        <button
          type="button"
          onClick={spin}
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black shadow-sm flex items-center gap-1.5"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isAr ? 'أدر عجلة المراجعة!' : 'Spin Revision Wheel!'}</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4 text-center">
        <div className="text-xs font-black text-sky-600">
          {topics[pickedTopicIdx]}
        </div>
        <div className="text-base font-black text-slate-900 dark:text-white">
          {isAr ? currentQ.qAr : currentQ.qEn}
        </div>
        <div className="flex items-center justify-center gap-2.5">
          {currentQ.opts.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setPickedOpt(opt);
                if (opt === currentQ.ans) soundEngine.playCheck();
                else soundEngine.playGentleWrong();
              }}
              className={`px-5 py-3 rounded-xl font-mono-num text-lg font-black border-2 transition-all ${
                pickedOpt === opt
                  ? opt === currentQ.ans
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-rose-600 text-white border-rose-700'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
              }`}
            >
              {formatNum(opt, numeralMode)}
            </button>
          ))}
        </div>
        {pickedOpt === currentQ.ans && (
          <div className="text-xs font-black text-emerald-600 flex items-center justify-center gap-1">
            <Check className="w-4 h-4" />
            <span>{isAr ? 'إجابة صحيحة! أدر العجلة للسؤال التالي' : 'Correct! Spin for the next topic'}</span>
          </div>
        )}
      </div>
    </div>
  );
};
