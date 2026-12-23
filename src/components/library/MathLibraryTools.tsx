import React, { useEffect, useRef, useState } from 'react';
import {
  CornerDownLeft,
  RotateCcw,
  Plus,
  Minus,
  Shuffle,
  Grid,
  Compass,
  Ruler,
  Triangle,
  Eye,
  EyeOff,
  Layers,
  ArrowRightLeft,
  Magnet,
  FlipHorizontal2,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { GeometryToolState, ManipulativeElement } from '../../types/whiteboard';
import {
  createArithmeticCard,
  createFactFamilyCard,
  createFractionCard,
  createMultiplicationChartCard,
  createPlaceValueCard,
} from '../../utils/subjectStamps';

export { SorobanInteractiveTool } from './SorobanStudio';
export { MeasurementClockMoneyTool } from './MeasurementMoneyLab';

export interface MathToolSharedProps {
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  onSpawnManipulative: (kind: ManipulativeElement['kind'], overrides?: Partial<ManipulativeElement>) => void;
  onSpawnManipulativesBatch?: (kinds: ManipulativeElement['kind'][]) => void;
  hideResult?: boolean;
  pinVersion?: number;
}

export function usePinTrigger(pinVersion: number | undefined, handler: () => void) {
  const prevRef = useRef<number | undefined>(pinVersion);
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useEffect(() => {
    if (pinVersion !== undefined && prevRef.current !== undefined && pinVersion !== prevRef.current) {
      handlerRef.current();
    }
    prevRef.current = pinVersion;
  }, [pinVersion]);
}

// 1. BASE-10 BLOCKS (1, 10, 100, 1000) WITH AUTO-REGROUPING, DRAG-AND-DROP MERGE/BREAK & BOARD SPAWN
export const Base10InteractiveTool: React.FC<MathToolSharedProps> = ({
  language,
  numeralMode,
  onInsertImage,
  onSpawnManipulative,
  onSpawnManipulativesBatch,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [thousands, setThousands] = useState(1);
  const [hundreds, setHundreds] = useState(2);
  const [tens, setTens] = useState(4);
  const [ones, setOnes] = useState(6);
  const [autoRegroup, setAutoRegroup] = useState(true);
  const [regroupFlashCol, setRegroupFlashCol] = useState<string | null>(null);
  const [regroupMsg, setRegroupMsg] = useState<string | null>(null);
  const [dragFromCol, setDragFromCol] = useState<string | null>(null);

  const total = thousands * 1000 + hundreds * 100 + tens * 10 + ones;

  // Smooth Automatic Regrouping when >= 10 units collect in Ones, Tens, or Hundreds
  useEffect(() => {
    if (!autoRegroup) return;
    if (ones >= 10) {
      const carry = Math.floor(ones / 10);
      setRegroupFlashCol('10');
      setRegroupMsg(isAr ? `دمج تلقائي: ${formatNum(carry * 10, numeralMode)} آحاد ← ${formatNum(carry, numeralMode)} عشرات` : `Auto-regroup: ${carry * 10} ones → ${carry} ten(s)`);
      const t = setTimeout(() => {
        soundEngine.playCheck();
        setOnes((v) => v - carry * 10);
        setTens((v) => Math.min(30, v + carry));
      }, 320);
      return () => clearTimeout(t);
    }
    if (tens >= 10) {
      const carry = Math.floor(tens / 10);
      setRegroupFlashCol('100');
      setRegroupMsg(isAr ? `دمج تلقائي: ${formatNum(carry * 10, numeralMode)} عشرات ← ${formatNum(carry, numeralMode)} مئات` : `Auto-regroup: ${carry * 10} tens → ${carry} hundred(s)`);
      const t = setTimeout(() => {
        soundEngine.playCheck();
        setTens((v) => v - carry * 10);
        setHundreds((v) => Math.min(30, v + carry));
      }, 320);
      return () => clearTimeout(t);
    }
    if (hundreds >= 10) {
      const carry = Math.floor(hundreds / 10);
      setRegroupFlashCol('1000');
      setRegroupMsg(isAr ? `دمج تلقائي: ${formatNum(carry * 10, numeralMode)} مئات ← ${formatNum(carry, numeralMode)} ألوف` : `Auto-regroup: ${carry * 10} hundreds → ${carry} thousand(s)`);
      const t = setTimeout(() => {
        soundEngine.playCheck();
        setHundreds((v) => v - carry * 10);
        setThousands((v) => Math.min(20, v + carry));
      }, 320);
      return () => clearTimeout(t);
    }
  }, [autoRegroup, ones, tens, hundreds, isAr, numeralMode]);

  useEffect(() => {
    if (!regroupFlashCol) return;
    const t = setTimeout(() => {
      setRegroupFlashCol(null);
      setRegroupMsg(null);
    }, 1500);
    return () => clearTimeout(t);
  }, [regroupFlashCol]);

  const mergeOnesToTen = () => {
    if (ones < 10) return;
    soundEngine.playCheck();
    setOnes((v) => v - 10);
    setTens((v) => v + 1);
    setRegroupFlashCol('10');
  };
  const mergeTensToHundred = () => {
    if (tens < 10) return;
    soundEngine.playCheck();
    setTens((v) => v - 10);
    setHundreds((v) => v + 1);
    setRegroupFlashCol('100');
  };
  const mergeHundredsToThousand = () => {
    if (hundreds < 10) return;
    soundEngine.playCheck();
    setHundreds((v) => v - 10);
    setThousands((v) => v + 1);
    setRegroupFlashCol('1000');
  };

  const breakThousand = () => {
    if (thousands < 1) return;
    soundEngine.playClick();
    setThousands((v) => v - 1);
    setHundreds((v) => v + 10);
    setRegroupFlashCol('100');
  };
  const breakHundred = () => {
    if (hundreds < 1) return;
    soundEngine.playClick();
    setHundreds((v) => v - 1);
    setTens((v) => v + 10);
    setRegroupFlashCol('10');
  };
  const breakTen = () => {
    if (tens < 1) return;
    soundEngine.playClick();
    setTens((v) => v - 1);
    setOnes((v) => v + 10);
    setRegroupFlashCol('1');
  };

  const handleColumnDrop = (targetKey: string) => {
    if (!dragFromCol || dragFromCol === targetKey) {
      setDragFromCol(null);
      return;
    }
    // Drag left (higher place) -> merge 10 into 1; Drag right (lower place) -> break 1 into 10
    if (dragFromCol === '1' && targetKey === '10') mergeOnesToTen();
    else if (dragFromCol === '10' && targetKey === '100') mergeTensToHundred();
    else if (dragFromCol === '100' && targetKey === '1000') mergeHundredsToThousand();
    else if (dragFromCol === '10' && targetKey === '1') {
      if (autoRegroup) setAutoRegroup(false);
      breakTen();
    } else if (dragFromCol === '100' && targetKey === '10') {
      if (autoRegroup) setAutoRegroup(false);
      breakHundred();
    } else if (dragFromCol === '1000' && targetKey === '100') {
      if (autoRegroup) setAutoRegroup(false);
      breakThousand();
    }
    setDragFromCol(null);
  };

  const stampBase10Summary = () => {
    const c = document.createElement('canvas');
    c.width = 560;
    c.height = 210;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, c.width, c.height, 22);
    ctx.fill();
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, c.width - 10, c.height - 10);
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 20px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAr ? 'نموذج مكعبات القيمة المكانية (Base-10)' : 'Base-10 Place Value Model', 280, 36);
    const items = [
      { l: isAr ? 'ألوف' : '1000s', v: thousands, col: '#7C3AED' },
      { l: isAr ? 'مئات' : '100s', v: hundreds, col: '#059669' },
      { l: isAr ? 'عشرات' : '10s', v: tens, col: '#0284C7' },
      { l: isAr ? 'آحاد' : '1s', v: ones, col: '#D97706' },
    ];
    items.forEach((it, idx) => {
      const bx = 42 + idx * 124;
      ctx.fillStyle = it.col;
      ctx.beginPath();
      ctx.roundRect(bx, 58, 108, 78, 14);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 30px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(formatNum(it.v, numeralMode), bx + 54, 104);
      ctx.font = '700 13px Cairo, sans-serif';
      ctx.fillText(it.l, bx + 54, 126);
    });
    ctx.fillStyle = '#0369A1';
    ctx.font = '900 24px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillText(
      hideResult
        ? `${isAr ? 'العدد =' : 'Total ='} ؟`
        : `${formatNum(thousands * 1000, numeralMode)} + ${formatNum(hundreds * 100, numeralMode)} + ${formatNum(tens * 10, numeralMode)} + ${formatNum(ones, numeralMode)} = ${formatNum(total.toLocaleString('en-US'), numeralMode)}`,
      280,
      180
    );
    onInsertImage(c.toDataURL('image/png'), 450, 170, `Base-10 ${total}`);
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampBase10Summary);

  const spawnAllToBoard = () => {
    const list: ManipulativeElement['kind'][] = [];
    for (let i = 0; i < Math.min(thousands, 5); i++) list.push('base10-thousand');
    for (let i = 0; i < Math.min(hundreds, 9); i++) list.push('base10-flat');
    for (let i = 0; i < Math.min(tens, 12); i++) list.push('base10-rod');
    for (let i = 0; i < Math.min(ones, 15); i++) list.push('base10-unit');
    if (list.length === 0) return;
    soundEngine.playCheck();
    if (onSpawnManipulativesBatch) {
      onSpawnManipulativesBatch(list);
    } else {
      list.forEach((k) => onSpawnManipulative(k));
    }
  };

  const cols = [
    {
      key: '1000',
      title: isAr ? 'الألوف (١٠٠٠)' : 'Thousands (1000)',
      count: thousands,
      setCount: setThousands,
      kind: 'base10-thousand' as const,
      breakFn: () => {
        if (autoRegroup) setAutoRegroup(false);
        breakThousand();
      },
      breakLabel: isAr ? 'فك ← ١٠ مئات' : 'Break → 10×100',
    },
    {
      key: '100',
      title: isAr ? 'المئات (١٠٠)' : 'Hundreds (100)',
      count: hundreds,
      setCount: setHundreds,
      kind: 'base10-flat' as const,
      mergeFn: mergeHundredsToThousand,
      mergeDisabled: hundreds < 10,
      mergeLabel: isAr ? 'دمج ١٠ → ألف' : 'Merge 10 → 1K',
      breakFn: () => {
        if (autoRegroup) setAutoRegroup(false);
        breakHundred();
      },
      breakLabel: isAr ? 'فك ← ١٠ عشرات' : 'Break → 10×10',
    },
    {
      key: '10',
      title: isAr ? 'العشرات (١٠)' : 'Tens (10)',
      count: tens,
      setCount: setTens,
      kind: 'base10-rod' as const,
      mergeFn: mergeTensToHundred,
      mergeDisabled: tens < 10,
      mergeLabel: isAr ? 'دمج ١٠ → مائة' : 'Merge 10 → 100',
      breakFn: () => {
        if (autoRegroup) setAutoRegroup(false);
        breakTen();
      },
      breakLabel: isAr ? 'فك ← ١٠ آحاد' : 'Break → 10×1',
    },
    {
      key: '1',
      title: isAr ? 'الآحاد (١)' : 'Ones (1)',
      count: ones,
      setCount: setOnes,
      kind: 'base10-unit' as const,
      mergeFn: mergeOnesToTen,
      mergeDisabled: ones < 10,
      mergeLabel: isAr ? 'دمج ١٠ → عشرة' : 'Merge 10 → 10',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Live Total Bar */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800/80 border border-sky-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {isAr ? 'العدّاد الرقمي الحي للقيمة المكانية:' : 'Live Digital Place Value Counter:'}
          </div>
          <div className="text-3xl font-black font-mono-num text-slate-900 dark:text-white tabular-nums">
            {hideResult ? (isAr ? '؟ (مخفي)' : '? (Hidden)') : formatNum(total.toLocaleString('en-US'), numeralMode)}
          </div>
          {!hideResult && (
            <div className="text-xs font-mono-num font-bold text-sky-700 dark:text-sky-300 mt-0.5 tabular-nums">
              {formatNum(thousands * 1000, numeralMode)} + {formatNum(hundreds * 100, numeralMode)} +{' '}
              {formatNum(tens * 10, numeralMode)} + {formatNum(ones, numeralMode)}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setAutoRegroup((v) => !v);
            }}
            className={`px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
              autoRegroup
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>{isAr ? `الدمج التلقائي: ${autoRegroup ? 'مفعّل' : 'يدوي'}` : `Auto-Regroup: ${autoRegroup ? 'ON' : 'Manual'}`}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setThousands(0);
              setHundreds(0);
              setTens(0);
              setOnes(0);
            }}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'تصفير / مسح' : 'Clear / Reset'}</span>
          </button>
          <button
            type="button"
            onClick={stampBase10Summary}
            className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{isAr ? 'كصورة' : 'Stamp'}</span>
          </button>
          <button
            type="button"
            onClick={spawnAllToBoard}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <CornerDownLeft className="w-4 h-4" />
            <span>{isAr ? 'إنزال المكعبات للسبورة' : 'Send Blocks to Board'}</span>
          </button>
        </div>
      </div>

      {/* Smooth Regroup Feedback Strip */}
      <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
        <span>
          {isAr
            ? '💡 اسحب المكعبات بين الخانات المجاورة للتفكيك (مثلاً اسحب عمود عشرة إلى الآحاد) أو أضف ١٠ لتندمج تلقائياً.'
            : '💡 Drag blocks between adjacent columns to break down (e.g. Ten → Ones) or collect 10 to auto-regroup.'}
        </span>
        {regroupMsg && (
          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white font-extrabold animate-pulse">
            ✨ {regroupMsg}
          </span>
        )}
      </div>

      {/* 4 Place Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" dir="ltr">
        {cols.map((col) => {
          const isFlashing = regroupFlashCol === col.key;
          return (
            <div
              key={col.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleColumnDrop(col.key)}
              className={`rounded-2xl bg-white dark:bg-slate-900 border-2 p-3 flex flex-col justify-between gap-3 transition-all duration-300 ${
                isFlashing
                  ? 'border-emerald-500 ring-2 ring-emerald-400/50 scale-[1.01]'
                  : dragFromCol && dragFromCol !== col.key
                  ? 'border-dashed border-sky-400'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{col.title}</span>
                <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono-num text-xs font-black tabular-nums">
                  {formatNum(col.count, numeralMode)}
                </span>
              </div>

              {/* Realistic 3D Isometric Draggable Blocks Preview */}
              <div
                draggable={col.count > 0}
                onDragStart={() => setDragFromCol(col.key)}
                onDragEnd={() => setDragFromCol(null)}
                className="min-h-[104px] p-2.5 rounded-xl bg-gradient-to-b from-slate-100 to-slate-200/70 dark:from-slate-950 dark:to-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-1.5 content-center shadow-inner cursor-grab active:cursor-grabbing"
              >
                {col.count === 0 && (
                  <span className="text-[11px] text-slate-400">{isAr ? 'فارغ (منطقة إفلات)' : 'Empty (Drop zone)'}</span>
                )}
                {Array.from({ length: Math.min(col.count, 12) }).map((_, i) => {
                  if (col.key === '1000') {
                    return (
                      <svg key={i} width="40" height="40" viewBox="0 0 40 40" className="drop-shadow-sm transition-transform duration-200">
                        <polygon points="20,2 37,10 20,18 3,10" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1" />
                        <polygon points="3,10 20,18 20,38 3,30" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="1" />
                        <polygon points="37,10 20,18 20,38 37,30" fill="#6D28D9" stroke="#5B21B6" strokeWidth="1" />
                        <text x="20" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">1K</text>
                      </svg>
                    );
                  }
                  if (col.key === '100') {
                    return (
                      <svg key={i} width="34" height="34" viewBox="0 0 36 36" className="drop-shadow-sm transition-transform duration-200">
                        <polygon points="5,4 33,4 29,1 1,1" fill="#A7F3D0" stroke="#047857" strokeWidth="0.9" />
                        <rect x="5" y="4" width="28" height="28" rx="1.5" fill="#10B981" stroke="#047857" strokeWidth="1" />
                        <polygon points="1,1 5,4 5,32 1,29" fill="#059669" stroke="#047857" strokeWidth="0.9" />
                        {[10, 16, 22, 27].map((p) => (
                          <g key={p} stroke="rgba(255,255,255,0.4)" strokeWidth="0.6">
                            <line x1={p} y1="4" x2={p} y2="32" />
                            <line x1="5" y1={p - 1} x2="33" y2={p - 1} />
                          </g>
                        ))}
                      </svg>
                    );
                  }
                  if (col.key === '10') {
                    return (
                      <svg key={i} width="14" height="42" viewBox="0 0 16 44" className="drop-shadow-xs transition-transform duration-200">
                        <polygon points="5,4 14,4 11,1 2,1" fill="#BAE6FD" stroke="#0369A1" strokeWidth="0.8" />
                        <rect x="5" y="4" width="9" height="38" fill="#0EA5E9" stroke="#0369A1" strokeWidth="0.9" />
                        <polygon points="2,1 5,4 5,42 2,39" fill="#0284C7" stroke="#0369A1" strokeWidth="0.8" />
                        {[11, 19, 27, 35].map((y) => (
                          <line key={y} x1="5" y1={y} x2="14" y2={y} stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
                        ))}
                      </svg>
                    );
                  }
                  return (
                    <svg key={i} width="18" height="18" viewBox="0 0 20 20" className="drop-shadow-xs transition-transform duration-200">
                      <polygon points="10,2 18,6 10,10 2,6" fill="#FDE68A" stroke="#B45309" strokeWidth="0.8" />
                      <polygon points="2,6 10,10 10,18 2,14" fill="#F59E0B" stroke="#B45309" strokeWidth="0.8" />
                      <polygon points="18,6 10,10 10,18 18,14" fill="#D97706" stroke="#B45309" strokeWidth="0.8" />
                    </svg>
                  );
                })}
                {col.count > 12 && (
                  <span className="text-[11px] font-mono-num font-extrabold text-slate-500">
                    +{formatNum(col.count - 12, numeralMode)}
                  </span>
                )}
              </div>

              {/* Controls */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      col.setCount((v) => Math.max(0, v - 1));
                    }}
                    className="flex-1 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 text-rose-600 font-bold flex items-center justify-center"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      col.setCount((v) => Math.min(30, v + 1));
                    }}
                    className="flex-1 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSpawnManipulative(col.kind);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-[11px] font-bold"
                    title={isAr ? 'إضافة قطعة واحدة للسبورة' : 'Add 1 to board'}
                  >
                    + {isAr ? 'سبورة' : 'Board'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 text-[10px] font-bold">
                  {col.mergeFn && (
                    <button
                      type="button"
                      disabled={col.mergeDisabled}
                      onClick={col.mergeFn}
                      className="flex-1 py-1 px-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 disabled:opacity-40"
                    >
                      {col.mergeLabel}
                    </button>
                  )}
                  {col.breakFn && (
                    <button
                      type="button"
                      disabled={col.count < 1}
                      onClick={col.breakFn}
                      className="flex-1 py-1 px-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 disabled:opacity-40"
                    >
                      {col.breakLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 2. TEN FRAMES (1, 2 SEPARATE, OR MERGED 20 WITH SHAPES, COLORS & RANDOM SUBITIZING)
type TenFrameShape = 'circle' | 'star' | 'cube' | 'diamond';
const TF_COLORS = [
  { id: 'rose', hex: '#E11D48', light: '#FDA4AF', dark: '#881337', ar: 'أحمر', en: 'Rose' },
  { id: 'sky', hex: '#0284C7', light: '#BAE6FD', dark: '#0C4A6E', ar: 'أزرق', en: 'Sky' },
  { id: 'emerald', hex: '#059669', light: '#A7F3D0', dark: '#064E3B', ar: 'أخضر', en: 'Emerald' },
  { id: 'amber', hex: '#D97706', light: '#FDE68A', dark: '#78350F', ar: 'ذهبي', en: 'Amber' },
  { id: 'violet', hex: '#7C3AED', light: '#DDD6FE', dark: '#4C1D95', ar: 'بنفسجي', en: 'Violet' },
];

export const TenFramesInteractiveTool: React.FC<MathToolSharedProps> = ({
  language,
  numeralMode,
  onInsertImage,
  onSpawnManipulative,
  onSpawnManipulativesBatch,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [frameMode, setFrameMode] = useState<'single' | 'double' | 'merged'>('double');
  const [cells, setCells] = useState<Array<0 | 1 | 2>>([1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const [activeBrush, setActiveBrush] = useState<1 | 2>(1);
  const [counterShape, setCounterShape] = useState<TenFrameShape>('circle');
  const [colorA, setColorA] = useState(TF_COLORS[0]);
  const [colorB, setColorB] = useState(TF_COLORS[1]);

  const frameCount = frameMode === 'single' ? 1 : 2;
  const limit = frameCount * 10;
  const visibleCells = cells.slice(0, limit);
  const countA = visibleCells.filter((c) => c === 1).length;
  const countB = visibleCells.filter((c) => c === 2).length;
  const total = countA + countB;

  const toggleCell = (idx: number) => {
    soundEngine.playClick();
    setCells((prev) =>
      prev.map((c, i) => (i === idx ? (c === activeBrush ? 0 : activeBrush) : c))
    );
  };

  const generateRandomSubitize = () => {
    soundEngine.playCheck();
    const a = 1 + Math.floor(Math.random() * Math.min(9, limit - 1));
    const b = frameCount === 2 ? Math.floor(Math.random() * Math.min(9, limit - a + 1)) : Math.floor(Math.random() * (limit - a + 1));
    const next: Array<0 | 1 | 2> = Array(20).fill(0);
    for (let i = 0; i < a; i++) next[i] = 1;
    for (let i = a; i < a + b && i < 20; i++) next[i] = 2;
    setCells(next);
  };

  const stampTenFrames = () => {
    const c = document.createElement('canvas');
    c.width = frameCount === 2 ? 620 : 340;
    c.height = 220;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, c.width, c.height, 20);
    ctx.fill();
    ctx.strokeStyle = '#E11D48';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

    const drawGrid = (ox: number, startIdx: number) => {
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.roundRect(ox, 22, 260, 114, 14);
      ctx.fill();
      for (let i = 0; i < 10; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const cx = ox + 12 + col * 48;
        const cy = 32 + row * 48;
        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.roundRect(cx, cy, 42, 42, 8);
        ctx.fill();
        const v = visibleCells[startIdx + i];
        if (v === 1 || v === 2) {
          ctx.fillStyle = v === 1 ? colorA.hex : colorB.hex;
          ctx.beginPath();
          ctx.arc(cx + 21, cy + 21, 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (frameCount === 1) drawGrid(40, 0);
    else {
      drawGrid(32, 0);
      drawGrid(328, 10);
    }

    ctx.fillStyle = '#0F172A';
    ctx.font = '900 22px IBM Plex Mono, Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      hideResult
        ? `${formatNum(countA, numeralMode)} + ${formatNum(countB, numeralMode)} = ؟`
        : `${formatNum(countA, numeralMode)} + ${formatNum(countB, numeralMode)} = ${formatNum(total, numeralMode)}`,
      c.width / 2,
      184
    );
    onInsertImage(c.toDataURL('image/png'), frameCount === 2 ? 480 : 280, 175, 'Ten Frame');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampTenFrames);

  const renderCounterToken = (val: 0 | 1 | 2) => {
    if (val === 0) return null;
    const tone = val === 1 ? colorA : colorB;
    if (counterShape === 'circle') {
      return (
        <span
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full shadow-md border border-black/25 transition-transform"
          style={{ background: `radial-gradient(circle at 32% 28%, ${tone.light}, ${tone.hex} 58%, ${tone.dark})` }}
        />
      );
    }
    if (counterShape === 'cube') {
      return (
        <span
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg shadow-md border-2 border-black/20"
          style={{ background: `linear-gradient(135deg, ${tone.light}, ${tone.hex} 60%, ${tone.dark})` }}
        />
      );
    }
    if (counterShape === 'diamond') {
      return (
        <span
          className="w-7 h-7 rotate-45 rounded-sm shadow-md border border-black/25"
          style={{ background: `linear-gradient(135deg, ${tone.light}, ${tone.hex} 65%, ${tone.dark})` }}
        />
      );
    }
    return (
      <svg width="34" height="34" viewBox="0 0 36 36" className="drop-shadow">
        <polygon
          points="18,2 22.8,12.2 34,13.6 25.8,21.4 27.9,32.5 18,27.1 8.1,32.5 10.2,21.4 2,13.6 13.2,12.2"
          fill={tone.hex}
          stroke={tone.dark}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'single', ar: 'إطار عشرة واحد (١٠)', en: '1 Ten Frame (10)' },
              { id: 'double', ar: 'إطاران منفصلان (٢٠)', en: '2 Separate Frames (20)' },
              { id: 'merged', ar: 'دمج الإطارين معاً (٢٠)', en: 'Merged Double Frame (20)' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFrameMode(m.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  frameMode === m.id
                    ? 'bg-rose-600 text-white border-rose-700'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? m.ar : m.en}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <button
              type="button"
              onClick={generateRandomSubitize}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-1"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{isAr ? 'توليد عشوائي' : 'Random'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCells(Array(20).fill(0));
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800"
              title={isAr ? 'مسح' : 'Clear'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Counter Shape & Color Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-bold">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">{isAr ? 'شكل العداد:' : 'Shape:'}</span>
            {([
              { id: 'circle', ar: '● دائرة', en: '● Circle' },
              { id: 'star', ar: '★ نجمة', en: '★ Star' },
              { id: 'cube', ar: '■ مكعب', en: '■ Cube' },
              { id: 'diamond', ar: '◆ معين', en: '◆ Gem' },
            ] as const).map((sh) => (
              <button
                key={sh.id}
                type="button"
                onClick={() => setCounterShape(sh.id)}
                className={`px-2.5 py-1 rounded-lg border ${
                  counterShape === sh.id
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? sh.ar : sh.en}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveBrush(1)}
              className={`px-2.5 py-1 rounded-xl border flex items-center gap-1.5 ${
                activeBrush === 1 ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: colorA.hex }} />
              <span>{isAr ? 'مجموعة ١' : 'Set A'}</span>
            </button>
            <div className="flex items-center gap-1">
              {TF_COLORS.map((c) => (
                <button
                  key={`a-${c.id}`}
                  type="button"
                  onClick={() => {
                    setActiveBrush(1);
                    setColorA(c);
                  }}
                  style={{ backgroundColor: c.hex }}
                  className={`w-4 h-4 rounded-full border border-white ${colorA.id === c.id ? 'ring-2 ring-slate-900 dark:ring-white scale-110' : 'opacity-70'}`}
                  title={isAr ? c.ar : c.en}
                />
              ))}
            </div>

            <span className="text-slate-300">|</span>

            <button
              type="button"
              onClick={() => setActiveBrush(2)}
              className={`px-2.5 py-1 rounded-xl border flex items-center gap-1.5 ${
                activeBrush === 2 ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: colorB.hex }} />
              <span>{isAr ? 'مجموعة ٢' : 'Set B'}</span>
            </button>
            <div className="flex items-center gap-1">
              {TF_COLORS.map((c) => (
                <button
                  key={`b-${c.id}`}
                  type="button"
                  onClick={() => {
                    setActiveBrush(2);
                    setColorB(c);
                  }}
                  style={{ backgroundColor: c.hex }}
                  className={`w-4 h-4 rounded-full border border-white ${colorB.id === c.id ? 'ring-2 ring-slate-900 dark:ring-white scale-110' : 'opacity-70'}`}
                  title={isAr ? c.ar : c.en}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recessed Wooden/Slate Frame (Separate OR Merged Continuous 10x2 Bridge) */}
      {frameMode === 'merged' ? (
        <div className="flex justify-center overflow-x-auto pb-1">
          <div
            className="p-3.5 rounded-2xl bg-gradient-to-b from-amber-700 to-amber-900 border-2 border-amber-950 grid grid-cols-10 gap-1.5 shadow-xl relative"
            dir="ltr"
          >
            {/* Visual Center Divider at 10-mark */}
            <div className="absolute top-2 bottom-2 left-1/2 -translate-x-1/2 w-1 rounded-full bg-amber-300/80 pointer-events-none" />
            {Array.from({ length: 20 }).map((_, idx) => {
              // Arrange top row: 0..4 then 10..14, bottom row: 5..9 then 15..19
              const globalIdx = idx < 5 ? idx : idx < 10 ? 10 + (idx - 5) : idx < 15 ? 5 + (idx - 10) : 15 + (idx - 15);
              const val = visibleCells[globalIdx] ?? 0;
              return (
                <button
                  key={globalIdx}
                  type="button"
                  onClick={() => toggleCell(globalIdx)}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-50 dark:bg-slate-900 border-2 border-amber-900/40 shadow-inner flex items-center justify-center transition-transform active:scale-90"
                >
                  {renderCounterToken(val)}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-4">
          {Array.from({ length: frameCount }).map((_, fIdx) => (
            <div
              key={fIdx}
              className="p-3.5 rounded-2xl bg-gradient-to-b from-amber-700 to-amber-900 border-2 border-amber-950 grid grid-cols-5 gap-2 shadow-xl"
              dir="ltr"
            >
              {visibleCells.slice(fIdx * 10, (fIdx + 1) * 10).map((val, cIdx) => {
                const globalIdx = fIdx * 10 + cIdx;
                return (
                  <button
                    key={globalIdx}
                    type="button"
                    onClick={() => toggleCell(globalIdx)}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-amber-50 dark:bg-slate-900 border-2 border-amber-900/40 shadow-inner flex items-center justify-center transition-transform active:scale-90"
                  >
                    {renderCounterToken(val)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Equation Summary & Spawn */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-sm font-black font-mono-num tabular-nums">
          <span>
            <span style={{ color: colorA.hex }}>{formatNum(countA, numeralMode)}</span> +{' '}
            <span style={{ color: colorB.hex }}>{formatNum(countB, numeralMode)}</span> ={' '}
            <span className="text-slate-900 dark:text-white">
              {hideResult ? '؟' : formatNum(total, numeralMode)}
            </span>
          </span>
          {!hideResult && (
            <span className="text-xs font-bold text-slate-500">
              ({isAr ? `المتبقي للـ ${formatNum(limit, numeralMode)}:` : `To ${limit}:`}{' '}
              {formatNum(limit - total, numeralMode)})
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={stampTenFrames}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{isAr ? 'إدراج كصورة' : 'Stamp Frame'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playCheck();
              if (frameCount === 2 && onSpawnManipulativesBatch) {
                onSpawnManipulativesBatch(['ten-frame', 'ten-frame']);
              } else {
                onSpawnManipulative('ten-frame');
              }
            }}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <Grid className="w-4 h-4" />
            <span>{isAr ? 'إدراج إطار العشرة للسبورة' : 'Add Ten Frame to Board'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// 3. INTERACTIVE NUMBER LINE LAB (DRAGGABLE JUMP ARCS + SCALES + HIDE NUMBERS)
export const NumberLineInteractiveTool: React.FC<MathToolSharedProps> = ({
  language,
  numeralMode,
  onInsertImage,
  onSpawnManipulative,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [min, setMin] = useState(0);
  const [step, setStep] = useState(1);
  const [jumps, setJumps] = useState<Array<{ id: string; from: number; to: number; color: string }>>([
    { id: 'init-1', from: 2, to: 7, color: '#0284C7' },
  ]);
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [localNumMode, setLocalNumMode] = useState<NumeralMode>(numeralMode);
  const [hideAllNumbers, setHideAllNumbers] = useState(false);
  const [revealedTicks, setRevealedTicks] = useState<Record<number, boolean>>({});
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setLocalNumMode(numeralMode);
  }, [numeralMode]);

  const ticks: number[] = [];
  const count = step === 0.25 || step === 0.5 ? 16 : 20;
  for (let i = 0; i <= count; i++) {
    ticks.push(Math.round((min + i * step) * 100) / 100);
  }
  const effectiveMax = ticks[ticks.length - 1] ?? min + 20;
  const svgW = 720;
  const getX = (v: number) => 34 + ((v - min) / Math.max(0.25, effectiveMax - min)) * (svgW - 68);
  const sum = Math.round(jumps.reduce((acc, j) => acc + (j.to - j.from), 0) * 100) / 100;

  const clientXToNearestTick = (clientX: number): number => {
    const svgEl = svgRef.current;
    if (!svgEl) return ticks[0];
    const rect = svgEl.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / Math.max(1, rect.width)) * svgW;
    const ratio = Math.max(0, Math.min(1, (viewX - 34) / (svgW - 68)));
    const rawVal = min + ratio * (effectiveMax - min);
    let best = ticks[0];
    let bestD = Infinity;
    for (const tk of ticks) {
      const d = Math.abs(tk - rawVal);
      if (d < bestD) {
        bestD = d;
        best = tk;
      }
    }
    return best;
  };

  const startArcDrag = (e: React.PointerEvent, jumpId: string, endPoint: 'from' | 'to') => {
    e.stopPropagation();
    e.preventDefault();
    const onMove = (ev: PointerEvent) => {
      const nextTick = clientXToNearestTick(ev.clientX);
      setJumps((prev) =>
        prev.map((j) => {
          if (j.id !== jumpId) return j;
          const updated = { ...j, [endPoint]: nextTick };
          return { ...updated, color: updated.to >= updated.from ? '#0284C7' : '#E11D48' };
        })
      );
    };
    const onUp = () => {
      soundEngine.playClick();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const quickHop = (deltaUnits: number) => {
    soundEngine.playClick();
    const lastPos = jumps.length > 0 ? jumps[jumps.length - 1].to : selectedStart ?? ticks[0];
    const target = Math.round((lastPos + deltaUnits * step) * 100) / 100;
    if (target < min || target > effectiveMax) return;
    setJumps((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        from: lastPos,
        to: target,
        color: target >= lastPos ? '#0284C7' : '#E11D48',
      },
    ]);
    setSelectedStart(null);
  };

  const stampNumberLine = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 240;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.roundRect(0, 0, 900, 240, 22);
    ctx.fill();
    ctx.strokeStyle = '#6366F1';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 888, 228);

    ctx.fillStyle = '#1E1B4B';
    ctx.font = '800 18px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${isAr ? 'خط الأعداد التفاعلي' : 'Interactive Number Line'} (${localNumMode === 'eastern' ? '٠١٢٣' : '123'})`,
      450,
      32
    );

    const mapX = (val: number) => 46 + ((val - min) / Math.max(0.25, effectiveMax - min)) * (900 - 92);

    ctx.fillStyle = '#E0E7FF';
    ctx.fillRect(36, 146, 828, 42);
    ctx.strokeStyle = '#6366F1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, 146);
    ctx.lineTo(872, 146);
    ctx.stroke();

    ticks.forEach((v) => {
      const tx = mapX(v);
      const showLabel = !hideAllNumbers || Boolean(revealedTicks[v]);
      ctx.strokeStyle = v === 0 ? '#DC2626' : '#312E81';
      ctx.lineWidth = v === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(tx, 136);
      ctx.lineTo(tx, 158);
      ctx.stroke();
      ctx.fillStyle = v === 0 ? '#DC2626' : '#0F172A';
      ctx.font = '800 13px Cairo, IBM Plex Mono, sans-serif';
      ctx.fillText(showLabel ? formatNum(v, localNumMode) : '؟', tx, 180);
    });

    jumps.forEach((j) => {
      const x1 = mapX(j.from);
      const x2 = mapX(j.to);
      const mid = (x1 + x2) / 2;
      const arcH = Math.min(76, Math.max(30, Math.abs(x2 - x1) * 0.35));
      ctx.strokeStyle = j.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x1, 142);
      ctx.quadraticCurveTo(mid, 142 - arcH, x2, 142);
      ctx.stroke();
      ctx.fillStyle = j.color;
      ctx.beginPath();
      ctx.arc(x2, 142, 5, 0, Math.PI * 2);
      ctx.fill();
      const diff = Math.round((j.to - j.from) * 100) / 100;
      ctx.font = '800 14px Cairo, IBM Plex Mono, sans-serif';
      ctx.fillText(`${diff >= 0 ? '+' : ''}${formatNum(diff, localNumMode)}`, mid, 136 - arcH * 0.56);
    });

    if (jumps.length > 0 && !hideResult) {
      ctx.fillStyle = '#0369A1';
      ctx.font = '800 15px Cairo, IBM Plex Mono, sans-serif';
      ctx.fillText(
        `Σ = ${sum >= 0 ? '+' : ''}${formatNum(sum, localNumMode)}`,
        450,
        220
      );
    }

    onInsertImage(canvas.toDataURL('image/png'), 580, 155, isAr ? 'خط الأعداد' : 'Number Line');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampNumberLine);

  const scalePresets = [
    { id: 'ones', ar: 'آحاد (١)', en: 'Ones (1)', s: 1, m: 0 },
    { id: 'tens', ar: 'عشرات (١٠)', en: 'Tens (10)', s: 10, m: 0 },
    { id: 'hundreds', ar: 'مئات (١٠٠)', en: 'Hundreds (100)', s: 100, m: 0 },
    { id: 'frac', ar: 'كسور (٠٫٥)', en: 'Fractions (0.5)', s: 0.5, m: 0 },
    { id: 'neg', ar: 'أعداد سالبة (-١٠..١٠)', en: 'Negatives (-10..10)', s: 1, m: -10 },
  ];

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Scale Presets */}
          {scalePresets.map((sp) => {
            const active = step === sp.s && (sp.id === 'neg' ? min < 0 : min >= 0);
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setStep(sp.s);
                  setMin(sp.m);
                  setJumps([]);
                  setSelectedStart(null);
                  setRevealedTicks({});
                }}
                className={`px-2.5 py-1.5 rounded-xl border ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? sp.ar : sp.en}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setStep(0.25);
              setMin(0);
              setJumps([]);
            }}
            className={`px-2.5 py-1.5 rounded-xl font-mono-num border ${
              step === 0.25 ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            +{formatNum(0.25, localNumMode)}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHideAllNumbers((v) => !v);
              setRevealedTicks({});
            }}
            className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 ${
              hideAllNumbers
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {hideAllNumbers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{hideAllNumbers ? (isAr ? 'إظهار الأرقام' : 'Show Numbers') : (isAr ? 'إخفاء الأرقام' : 'Hide Numbers')}</span>
          </button>
          <button
            type="button"
            onClick={() => setMin((m) => Math.round((m - 5 * step) * 100) / 100)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800"
            title={isAr ? 'تحريك لليسار' : 'Shift left'}
          >
            ◀
          </button>
          <button
            type="button"
            onClick={() => setMin((m) => Math.round((m + 5 * step) * 100) / 100)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800"
            title={isAr ? 'تحريك لليمين' : 'Shift right'}
          >
            ▶
          </button>
          <button
            type="button"
            onClick={() => {
              setJumps([]);
              setSelectedStart(null);
            }}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800"
            title={isAr ? 'مسح القفزات' : 'Reset'}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={stampNumberLine}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center gap-1"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{isAr ? 'إدراج كصورة' : 'Stamp'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSpawnManipulative('number-line')}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold flex items-center gap-1"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{isAr ? 'أداة تفاعلية للسبورة' : 'Add Interactive'}</span>
          </button>
        </div>
      </div>

      {/* Quick Jump Step Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-bold">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-slate-500">{isAr ? 'قفز سريع:' : 'Quick Hop:'}</span>
          {[-2, -1, 1, 2, 3, 5].map((delta) => (
            <button
              key={delta}
              type="button"
              onClick={() => quickHop(delta)}
              className={`px-2.5 py-1 rounded-lg font-mono-num border transition-transform active:scale-95 ${
                delta > 0
                  ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
              }`}
            >
              {delta > 0 ? `+${formatNum(delta * step, localNumMode)}` : formatNum(delta * step, localNumMode)}
            </button>
          ))}
        </div>
        {jumps.length > 0 && (
          <div className="px-3 py-1 rounded-xl bg-sky-100 dark:bg-sky-900/50 text-sky-900 dark:text-sky-200 font-mono-num font-black tabular-nums" dir="ltr">
            {hideResult
              ? isAr ? 'المجموع: ؟' : 'Total: ?'
              : `${formatNum(jumps[0].from, localNumMode)} ${jumps
                  .map((j) => {
                    const d = Math.round((j.to - j.from) * 100) / 100;
                    return `${d >= 0 ? '+ ' : '- '}${formatNum(Math.abs(d), localNumMode)}`;
                  })
                  .join(' ')} = ${formatNum(jumps[jumps.length - 1].to, localNumMode)} (Σ ${sum >= 0 ? '+' : ''}${formatNum(sum, localNumMode)})`}
          </div>
        )}
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-50/70 to-white dark:from-slate-900 dark:to-slate-950 border-2 border-indigo-200 dark:border-slate-700 shadow-inner overflow-x-auto" dir="ltr">
        <div className="flex items-center justify-between text-xs font-bold mb-2 text-slate-500">
          <span>
            {isAr
              ? 'اسحب طرفي أي قوس لتعديل القفزة مباشرة، أو اضغط على رقمين لرسم قفزة جديدة (اضغط على أي علامة ؟ لكشفها):'
              : 'Drag either endpoint of a jump arc to adjust it, or click 2 ticks to add a jump (click ? to reveal):'}
          </span>
        </div>
        <svg ref={svgRef} viewBox={`0 0 ${svgW} 145`} className="w-full min-w-[580px] h-40 touch-none select-none">
          <defs>
            <linearGradient id="rulerRailGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="50%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.45" />
            </linearGradient>
            <marker id="nlArrowBlue" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#0284C7" />
            </marker>
            <marker id="nlArrowRose" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#E11D48" />
            </marker>
          </defs>

          <rect x="16" y="84" width={svgW - 32} height="40" rx="8" fill="url(#rulerRailGrad)" stroke="#D97706" strokeOpacity="0.4" strokeWidth="1" />

          {ticks.slice(0, -1).map((v) => {
            const mx = (getX(v) + getX(v + step)) / 2;
            return <line key={`minor-${v}`} x1={mx} y1={84} x2={mx} y2={90} stroke="#92400E" strokeOpacity="0.45" strokeWidth={1.2} />;
          })}

          {jumps.map((j) => {
            const x1 = getX(j.from);
            const x2 = getX(j.to);
            const mid = (x1 + x2) / 2;
            const arcH = Math.min(68, Math.max(28, Math.abs(x2 - x1) * 0.35));
            const diff = Math.round((j.to - j.from) * 100) / 100;
            const markerId = j.to >= j.from ? 'url(#nlArrowBlue)' : 'url(#nlArrowRose)';
            return (
              <g key={j.id}>
                <path
                  d={`M ${x1} 82 Q ${mid} ${82 - arcH} ${x2} 80`}
                  fill="none"
                  stroke={j.color}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  markerEnd={markerId}
                />
                {/* Badge above arc — click to delete jump */}
                <g
                  onClick={() => {
                    soundEngine.playClick();
                    setJumps((prev) => prev.filter((it) => it.id !== j.id));
                  }}
                  className="cursor-pointer"
                >
                  <rect x={mid - 20} y={66 - arcH * 0.62} width={40} height={16} rx={5} fill="#FFFFFF" stroke={j.color} strokeWidth={1.3} />
                  <text x={mid} y={77.5 - arcH * 0.62} textAnchor="middle" fill={j.color} className="text-[10.5px] font-black font-mono-num">
                    {diff >= 0 ? '+' : ''}
                    {formatNum(diff, localNumMode)}
                  </text>
                </g>
                {/* Draggable Start & End Arc Handles */}
                <circle
                  cx={x1}
                  cy={82}
                  r={6.5}
                  fill="#FFFFFF"
                  stroke={j.color}
                  strokeWidth={2.5}
                  className="cursor-ew-resize"
                  onPointerDown={(e) => startArcDrag(e, j.id, 'from')}
                />
                <circle
                  cx={x2}
                  cy={80}
                  r={7.5}
                  fill={j.color}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  className="cursor-ew-resize"
                  onPointerDown={(e) => startArcDrag(e, j.id, 'to')}
                />
              </g>
            );
          })}

          <line x1={18} y1={84} x2={svgW - 18} y2={84} stroke="#334155" strokeWidth={2.8} strokeLinecap="round" />

          {ticks.map((v) => {
            const tx = getX(v);
            const picked = selectedStart === v;
            const isZero = v === 0;
            const isVisible = !hideAllNumbers || Boolean(revealedTicks[v]);
            return (
              <g
                key={v}
                className="cursor-pointer"
                onClick={() => {
                  soundEngine.playClick();
                  if (hideAllNumbers && !revealedTicks[v]) {
                    setRevealedTicks((prev) => ({ ...prev, [v]: true }));
                    return;
                  }
                  if (selectedStart === null) {
                    setSelectedStart(v);
                  } else {
                    if (selectedStart !== v) {
                      setJumps((prev) => [
                        ...prev,
                        { id: `${Date.now()}-${Math.random()}`, from: selectedStart, to: v, color: v > selectedStart ? '#0284C7' : '#E11D48' },
                      ]);
                    }
                    setSelectedStart(null);
                  }
                }}
              >
                <line x1={tx} y1={76} x2={tx} y2={94} stroke={isZero ? '#DC2626' : '#334155'} strokeWidth={isZero ? 2.8 : 2} />
                <circle
                  cx={tx}
                  cy={84}
                  r={picked ? 8 : 6}
                  fill={picked ? '#F59E0B' : isZero ? '#EF4444' : 'transparent'}
                  className={picked ? '' : 'hover:fill-sky-400/50'}
                />
                {isVisible ? (
                  <text
                    x={tx}
                    y={114}
                    textAnchor="middle"
                    className={`text-[11px] font-extrabold font-mono-num ${picked ? 'fill-amber-700' : isZero ? 'fill-rose-700' : 'fill-slate-800 dark:fill-slate-100'}`}
                  >
                    {formatNum(v, localNumMode)}
                  </text>
                ) : (
                  <g>
                    <rect x={tx - 10} y={101} width={20} height={16} rx={4} fill="#FEF3C7" stroke="#D97706" strokeWidth={1} />
                    <text x={tx} y={113} textAnchor="middle" className="text-[10.5px] font-black fill-amber-800">
                      ؟
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

// 4. FULL PLACE VALUE CHART (BILLIONS, MILLIONS, THOUSANDS, ONES, DECIMALS TO THOUSANDTHS + x10/÷10 SHIFT)
const PV_COLUMNS = [
  { id: 'b', ar: 'المليارات', en: 'Billions', group: 'billions', mult: 1000000000, color: '#DB2777' },
  { id: 'hm', ar: 'مئات الملايين', en: 'H.Millions', group: 'millions', mult: 100000000, color: '#8B5CF6' },
  { id: 'tm', ar: 'عشرات الملايين', en: 'T.Millions', group: 'millions', mult: 10000000, color: '#8B5CF6' },
  { id: 'm', ar: 'آحاد الملايين', en: 'Millions', group: 'millions', mult: 1000000, color: '#8B5CF6' },
  { id: 'hk', ar: 'مئات الألوف', en: 'H.Thous', group: 'thousands', mult: 100000, color: '#0EA5E9' },
  { id: 'tk', ar: 'عشرات الألوف', en: 'T.Thous', group: 'thousands', mult: 10000, color: '#0EA5E9' },
  { id: 'k', ar: 'الألوف', en: 'Thousands', group: 'thousands', mult: 1000, color: '#0EA5E9' },
  { id: 'h', ar: 'المئات', en: 'Hundreds', group: 'ones', mult: 100, color: '#10B981' },
  { id: 't', ar: 'العشرات', en: 'Tens', group: 'ones', mult: 10, color: '#10B981' },
  { id: 'o', ar: 'الآحاد', en: 'Ones', group: 'ones', mult: 1, color: '#10B981' },
  { id: 'd1', ar: 'جزء من ١٠', en: 'Tenths', group: 'decimal', mult: 0.1, color: '#F59E0B' },
  { id: 'd2', ar: 'جزء من ١٠٠', en: 'Hundredths', group: 'decimal', mult: 0.01, color: '#F59E0B' },
  { id: 'd3', ar: 'جزء من ١٠٠٠', en: 'Thousandths', group: 'decimal', mult: 0.001, color: '#EA580C' },
];

export const PlaceValueInteractiveTool: React.FC<MathToolSharedProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  // 13 digits: [B, HM, TM, M, HK, TK, K, H, T, O, d1, d2, d3]
  const [digits, setDigits] = useState<number[]>([0, 0, 0, 2, 4, 5, 1, 8, 3, 6, 7, 5, 0]);
  const [shiftNote, setShiftNote] = useState<string | null>(null);
  const [shiftDir, setShiftDir] = useState<'left' | 'right' | null>(null);

  const DECIMAL_START = 10;
  const intPart = digits.slice(0, DECIMAL_START).join('').replace(/^0+/, '') || '0';
  const rawDec = digits.slice(DECIMAL_START).join('');
  const trimmedDec = rawDec.replace(/0+$/, '');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const fullFormatted = trimmedDec ? `${formattedInt}.${trimmedDec}` : formattedInt;

  const applyShift = (steps: number, opLabel: string) => {
    soundEngine.playCheck();
    setShiftDir(steps < 0 ? 'left' : 'right');
    setDigits((prev) => {
      const next = Array(PV_COLUMNS.length).fill(0);
      for (let i = 0; i < prev.length; i++) {
        const target = i + steps;
        if (target >= 0 && target < next.length) {
          next[target] = prev[i];
        }
      }
      return next;
    });
    const absSteps = Math.abs(steps);
    setShiftNote(
      steps < 0
        ? isAr
          ? `${opLabel}: تحركت الأرقام ${formatNum(absSteps, numeralMode)} خانة لليسار (تكبر القيمة)`
          : `${opLabel}: Digits shifted ${absSteps} place(s) left`
        : isAr
        ? `${opLabel}: تحركت الأرقام ${formatNum(absSteps, numeralMode)} خانة لليمين (تصغر القيمة)`
        : `${opLabel}: Digits shifted ${absSteps} place(s) right`
    );
    setTimeout(() => setShiftDir(null), 700);
  };

  const stampChart = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 290;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, canvas.width, canvas.height, 22);
    ctx.fill();
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 22px Cairo, IBM Plex Mono, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      hideResult
        ? `${isAr ? 'لوحة القيمة المكانية والعشرية' : 'Place Value & Decimal Chart'}`
        : `${isAr ? 'لوحة القيمة المكانية والعشرية:' : 'Place Value Chart:'} ${formatNum(fullFormatted, numeralMode)}`,
      canvas.width / 2,
      38
    );

    const colW = 72;
    const gap = 5;
    let cx = 24;
    PV_COLUMNS.forEach((col, i) => {
      if (i === DECIMAL_START) {
        ctx.fillStyle = '#E11D48';
        ctx.font = '900 48px IBM Plex Mono, sans-serif';
        ctx.fillText('.', cx + 8, 178);
        cx += 20;
      }
      ctx.fillStyle = col.color;
      ctx.beginPath();
      ctx.roundRect(cx, 64, colW, 40, [10, 10, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 9.5px Cairo, sans-serif';
      ctx.fillText(isAr ? col.ar : col.en, cx + colW / 2, 88);

      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.roundRect(cx, 104, colW, 96, [0, 0, 10, 10]);
      ctx.fill();
      ctx.strokeStyle = col.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 36px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(formatNum(digits[i], numeralMode), cx + colW / 2, 165);
      cx += colW + gap;
    });

    ctx.fillStyle = '#475569';
    ctx.font = '700 14px Cairo, IBM Plex Mono, sans-serif';
    ctx.fillText(
      isAr ? 'المليارات | الملايين | الألوف | الوحدات | أجزاء عشرية' : 'Billions | Millions | Thousands | Ones | Decimals',
      canvas.width / 2,
      248
    );

    onInsertImage(canvas.toDataURL('image/png'), 680, 185, `Place Value ${fullFormatted}`);
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampChart);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-slate-500">
            {isAr ? 'العدد الحالي (المليارات + الملايين + الألوف + الوحدات + العشري):' : 'Current Number:'}
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono-num text-sky-700 dark:text-sky-300 tabular-nums" dir="ltr">
            {hideResult ? (isAr ? '؟ (القراءة مخفية)' : '? (Hidden)') : formatNum(fullFormatted, numeralMode)}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* ×10, ÷10, ×100, ÷100 Decimal Shift Buttons */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs font-black font-mono-num" dir="ltr">
            <button type="button" onClick={() => applyShift(-2, '×100')} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white">
              ×{formatNum(100, numeralMode)}
            </button>
            <button type="button" onClick={() => applyShift(-1, '×10')} className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white">
              ×{formatNum(10, numeralMode)}
            </button>
            <button type="button" onClick={() => applyShift(1, '÷10')} className="px-2.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white">
              ÷{formatNum(10, numeralMode)}
            </button>
            <button type="button" onClick={() => applyShift(2, '÷100')} className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white">
              ÷{formatNum(100, numeralMode)}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDigits(PV_COLUMNS.map((_, idx) => (idx < 2 ? 0 : Math.floor(Math.random() * 10))))}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{isAr ? 'عشوائي' : 'Random'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setDigits(Array(PV_COLUMNS.length).fill(0));
              setShiftNote(null);
            }}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
          >
            {isAr ? 'تصفير' : 'Clear'}
          </button>
          <button
            type="button"
            onClick={stampChart}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <CornerDownLeft className="w-4 h-4" />
            <span>{isAr ? 'إدراج اللوحة للسبورة' : 'Stamp Chart'}</span>
          </button>
        </div>
      </div>

      {shiftNote && (
        <div className="px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs font-extrabold text-indigo-800 dark:text-indigo-200">
          {shiftNote}
        </div>
      )}

      {/* 13 Interactive Columns (LTR positional order) */}
      <div className="overflow-x-auto pb-2" dir="ltr">
        <div className="inline-flex items-stretch gap-1 min-w-full justify-center">
          {PV_COLUMNS.map((col, idx) => (
            <React.Fragment key={col.id}>
              {idx === DECIMAL_START && (
                <div className="flex flex-col justify-center items-center px-1.5">
                  <span className="text-4xl font-black text-rose-600 leading-none">.</span>
                  <span className="text-[9px] font-extrabold text-rose-600 mt-1">{isAr ? 'فاصلة' : 'DEC'}</span>
                </div>
              )}
              <div
                className={`w-[72px] rounded-2xl border bg-white dark:bg-slate-900 overflow-hidden flex flex-col transition-all duration-300 ${
                  shiftDir ? 'ring-2 ring-amber-400 border-amber-400' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div style={{ backgroundColor: col.color }} className="px-1 py-1.5 text-center text-[9.5px] font-extrabold text-white truncate">
                  {isAr ? col.ar : col.en}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setDigits((prev) => prev.map((d, i) => (i === idx ? (d + 1) % 10 : d)));
                  }}
                  className="py-1 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 text-xs font-bold"
                >
                  ▲
                </button>
                <div className="py-2.5 text-center text-2xl font-black font-mono-num tabular-nums">
                  {formatNum(digits[idx], numeralMode)}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setDigits((prev) => prev.map((d, i) => (i === idx ? (d + 9) % 10 : d)));
                  }}
                  className="py-1 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 text-xs font-bold"
                >
                  ▼
                </button>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

// 5. SorobanInteractiveTool is exported at top from ./SorobanStudio

// 6. VISUAL FRACTION MODELS (CIRCLE, BAR, SET + DIRECT VISUAL OVERLAY COMPARISON + DECIMALS & %)
export const FractionCompareTool: React.FC<MathToolSharedProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [visualStyle, setVisualStyle] = useState<'circle' | 'bar' | 'set' | 'pizza'>('circle');
  const [n1, setN1] = useState(1);
  const [d1, setD1] = useState(2);
  const [n2, setN2] = useState(2);
  const [d2, setD2] = useState(4);
  const [showOverlayCompare, setShowOverlayCompare] = useState(true);
  const [showDecPercent, setShowDecPercent] = useState(true);

  const val1 = n1 / d1;
  const val2 = n2 / d2;
  const isEqual = Math.abs(val1 - val2) < 1e-6;
  const cmpSymbol = isEqual ? '=' : val1 > val2 ? '>' : '<';

  const stampComparison = () => {
    const c = document.createElement('canvas');
    c.width = 560;
    c.height = 220;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, c.width, c.height, 20);
    ctx.fill();
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, c.width - 10, c.height - 10);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAr ? 'مقارنة الكسور المتكافئة بصرياً' : 'Visual Fraction Comparison', 280, 32);

    // Draw two aligned bars showing congruence
    const bx = 60;
    const bw = 440;
    [
      { y: 58, num: n1, den: d1, col: '#0EA5E9', label: `${formatNum(n1, numeralMode)}/${formatNum(d1, numeralMode)}` },
      { y: 122, num: n2, den: d2, col: '#10B981', label: `${formatNum(n2, numeralMode)}/${formatNum(d2, numeralMode)}` },
    ].forEach((row) => {
      const segW = bw / row.den;
      for (let i = 0; i < row.den; i++) {
        ctx.fillStyle = i < row.num ? row.col : '#F1F5F9';
        ctx.fillRect(bx + i * segW, row.y, segW, 34);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx + i * segW, row.y, segW, 34);
      }
      ctx.fillStyle = '#0F172A';
      ctx.font = '900 16px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(row.label, 30, row.y + 23);
    });

    ctx.fillStyle = '#4F46E5';
    ctx.font = '900 22px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillText(
      hideResult
        ? `${formatNum(n1, numeralMode)}/${formatNum(d1, numeralMode)}  ؟  ${formatNum(n2, numeralMode)}/${formatNum(d2, numeralMode)}`
        : `${formatNum(n1, numeralMode)}/${formatNum(d1, numeralMode)}  ${cmpSymbol}  ${formatNum(n2, numeralMode)}/${formatNum(d2, numeralMode)}`,
      280,
      195
    );
    onInsertImage(c.toDataURL('image/png'), 450, 178, `Fractions ${n1}/${d1} vs ${n2}/${d2}`);
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampComparison);

  const renderModel = (num: number, den: number, setNum: (v: number) => void, accentHex: string, idPrefix: string) => {
    if (visualStyle === 'bar') {
      return (
        <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 shadow-inner w-full max-w-[260px]">
          <div className="flex h-16 rounded-xl overflow-hidden border-2 border-slate-800">
            {Array.from({ length: den }).map((_, idx) => {
              const filled = idx < num;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setNum(filled && idx === num - 1 ? idx : idx + 1);
                  }}
                  style={filled ? { backgroundColor: accentHex } : undefined}
                  className={`flex-1 border-r last:border-r-0 border-slate-800 transition-all ${
                    filled ? 'opacity-95' : 'bg-white dark:bg-slate-900'
                  }`}
                />
              );
            })}
          </div>
        </div>
      );
    }

    if (visualStyle === 'set') {
      return (
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 w-full max-w-[240px] flex flex-wrap items-center justify-center gap-2 min-h-[120px]">
          {Array.from({ length: den }).map((_, idx) => {
            const filled = idx < num;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setNum(filled && idx === num - 1 ? idx : idx + 1);
                }}
                style={filled ? { backgroundColor: accentHex, borderColor: '#0F172A' } : undefined}
                className={`w-9 h-9 rounded-full border-2 font-mono-num text-xs font-black transition-transform active:scale-90 flex items-center justify-center ${
                  filled ? 'text-white shadow-md' : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-400'
                }`}
              >
                {formatNum(idx + 1, numeralMode)}
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <svg width={136} height={136} viewBox="0 0 110 110" className="cursor-pointer drop-shadow-md">
        <defs>
          <radialGradient id={`${idPrefix}-crust`} cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="#FDE047" />
            <stop offset="86%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
          <radialGradient id={`${idPrefix}-pie`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor={accentHex} stopOpacity="1" />
          </radialGradient>
        </defs>
        <circle cx={55} cy={55} r={51} fill={visualStyle === 'pizza' ? '#78350F' : '#E2E8F0'} opacity={0.25} />
        {Array.from({ length: den }).map((_, idx) => {
          const filled = idx < num;
          if (den === 1) {
            return (
              <g
                key={idx}
                onClick={() => {
                  soundEngine.playClick();
                  setNum(num >= 1 ? 0 : 1);
                }}
              >
                <circle
                  cx={55}
                  cy={55}
                  r={46}
                  fill={filled ? (visualStyle === 'pizza' ? `url(#${idPrefix}-crust)` : accentHex) : '#E2E8F0'}
                  stroke="#0F172A"
                  strokeWidth={2}
                />
                {filled && visualStyle === 'pizza' && (
                  <>
                    <circle cx={55} cy={55} r={39} fill="#FACC15" stroke="#EA580C" strokeWidth={2} />
                    <circle cx={42} cy={44} r={5.5} fill="#DC2626" />
                    <circle cx={68} cy={46} r={5.5} fill="#DC2626" />
                    <circle cx={56} cy={68} r={5.5} fill="#DC2626" />
                  </>
                )}
              </g>
            );
          }
          const a0 = -Math.PI / 2 + (idx * 2 * Math.PI) / den;
          const a1 = -Math.PI / 2 + ((idx + 1) * 2 * Math.PI) / den;
          const midA = (a0 + a1) / 2;
          const x1 = 55 + 46 * Math.cos(a0);
          const y1 = 55 + 46 * Math.sin(a0);
          const x2 = 55 + 46 * Math.cos(a1);
          const y2 = 55 + 46 * Math.sin(a1);
          const mx1 = 55 + 39 * Math.cos(a0);
          const my1 = 55 + 39 * Math.sin(a0);
          const mx2 = 55 + 39 * Math.cos(a1);
          const my2 = 55 + 39 * Math.sin(a1);
          const largeArc = a1 - a0 > Math.PI ? 1 : 0;
          const px = 55 + 25 * Math.cos(midA);
          const py = 55 + 25 * Math.sin(midA);
          return (
            <g
              key={idx}
              onClick={() => {
                soundEngine.playClick();
                setNum(filled && idx === num - 1 ? idx : idx + 1);
              }}
            >
              <path
                d={`M 55 55 L ${x1} ${y1} A 46 46 0 ${largeArc} 1 ${x2} ${y2} Z`}
                fill={filled ? (visualStyle === 'pizza' ? '#D97706' : accentHex) : '#F1F5F9'}
                stroke="#0F172A"
                strokeWidth={1.6}
              />
              {filled && visualStyle === 'pizza' && (
                <>
                  <path
                    d={`M 55 55 L ${mx1} ${my1} A 39 39 0 ${largeArc} 1 ${mx2} ${my2} Z`}
                    fill="#FDE047"
                    stroke="#DC2626"
                    strokeWidth={1.2}
                  />
                  <circle cx={px} cy={py} r={Math.max(2.6, 5 - den * 0.22)} fill="#DC2626" />
                </>
              )}
              {filled && visualStyle === 'circle' && (
                <path
                  d={`M 55 55 L ${x1} ${y1} A 46 46 0 ${largeArc} 1 ${x2} ${y2} Z`}
                  fill={`url(#${idPrefix}-pie)`}
                  opacity={0.45}
                />
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            { id: 'circle', ar: '🥧 دائرة', en: '🥧 Circle' },
            { id: 'bar', ar: '🍫 شريط مستطيل', en: '🍫 Bar' },
            { id: 'set', ar: '🔵 مجموعة عناصر', en: '🔵 Set of Items' },
            { id: 'pizza', ar: '🍕 بيتزا', en: '🍕 Pizza' },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setVisualStyle(m.id);
              }}
              className={`px-3 py-1.5 rounded-xl border ${
                visualStyle === m.id
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isAr ? m.ar : m.en}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowOverlayCompare((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border ${
              showOverlayCompare ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? '⚖️ التطابق والمقارنة البصرية' : '⚖️ Visual Overlay Compare'}
          </button>
          <button
            type="button"
            onClick={() => setShowDecPercent((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border ${
              showDecPercent ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? 'العشري والنسبة ٪' : 'Decimal & %'}
          </button>
          <button
            type="button"
            onClick={stampComparison}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{isAr ? 'إدراج المقارنة للسبورة' : 'Stamp Comparison'}</span>
          </button>
        </div>
      </div>

      {/* Direct Visual Congruence & Alignment Panel */}
      {showOverlayCompare && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-sky-50/80 via-white to-emerald-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 dark:text-slate-200">
            <span>{isAr ? 'شريط التطابق المباشر للمقارنة (من ٠ إلى ١ صحيح):' : 'Direct Congruence Alignment Strip (0 to 1 Whole):'}</span>
            {!hideResult && isEqual && (
              <span className="text-emerald-600 dark:text-emerald-400">
                {isAr ? '✨ متطابقان تماماً (كسران متكافئان)' : '✨ Exact Visual Match (Equivalent Fractions)'}
              </span>
            )}
          </div>
          <div className="space-y-1.5" dir="ltr">
            <div className="relative h-6 rounded-lg bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300 dark:border-slate-600">
              <div
                className="h-full bg-sky-500/85 transition-all duration-300 border-r-2 border-sky-900"
                style={{ width: `${Math.min(100, val1 * 100)}%` }}
              />
              <span className="absolute inset-y-0 left-2 flex items-center text-[11px] font-black text-slate-900 dark:text-white font-mono-num">
                {formatNum(n1, numeralMode)}/{formatNum(d1, numeralMode)}
              </span>
            </div>
            <div className="relative h-6 rounded-lg bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300 dark:border-slate-600">
              <div
                className="h-full bg-emerald-500/85 transition-all duration-300 border-r-2 border-emerald-900"
                style={{ width: `${Math.min(100, val2 * 100)}%` }}
              />
              <span className="absolute inset-y-0 left-2 flex items-center text-[11px] font-black text-slate-900 dark:text-white font-mono-num">
                {formatNum(n2, numeralMode)}/{formatNum(d2, numeralMode)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
        {/* Fraction A */}
        <div className="md:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-sky-700 dark:text-sky-400">
              {isAr ? 'الكسر الأول' : 'Fraction A'}
            </span>
            <span className="font-mono-num font-black text-base text-sky-600 tabular-nums">
              {formatNum(n1, numeralMode)}/{formatNum(d1, numeralMode)}
              {showDecPercent && !hideResult
                ? ` · ${formatNum(val1.toFixed(2), numeralMode)} · ${formatNum(Math.round(val1 * 100), numeralMode)}%`
                : ''}
            </span>
          </div>
          <div className="flex items-center justify-center min-h-[140px]">
            {renderModel(n1, d1, setN1, '#0EA5E9', 'fA')}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <label>
              {isAr ? 'البسط:' : 'Num:'}
              <input
                type="number"
                min={0}
                max={d1}
                value={n1}
                onChange={(e) => setN1(Math.max(0, Math.min(d1, Number(e.target.value) || 0)))}
                className="mt-1 w-full px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
              />
            </label>
            <label>
              {isAr ? 'المقام:' : 'Den:'}
              <input
                type="number"
                min={1}
                max={12}
                value={d1}
                onChange={(e) => {
                  const d = Math.max(1, Math.min(12, Number(e.target.value) || 1));
                  setD1(d);
                  if (n1 > d) setN1(d);
                }}
                className="mt-1 w-full px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              const out = createFractionCard(n1, d1, numeralMode, language);
              onInsertImage(out.dataUrl, out.width, out.height, out.label);
              soundEngine.playCheck();
            }}
            className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
          >
            {isAr ? 'إدراج الكسر الأول' : 'Stamp Fraction A'}
          </button>
        </div>

        {/* Comparison Badge */}
        <div className="md:col-span-1 flex flex-col items-center justify-center gap-1 py-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-mono-num font-black text-2xl flex items-center justify-center shadow-lg">
            {hideResult ? '؟' : cmpSymbol}
          </div>
          {!hideResult && isEqual && (
            <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 text-center">
              {isAr ? 'كسران متكافئان ✓' : 'Equivalent ✓'}
            </span>
          )}
        </div>

        {/* Fraction B */}
        <div className="md:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
              {isAr ? 'الكسر الثاني' : 'Fraction B'}
            </span>
            <span className="font-mono-num font-black text-base text-emerald-600 tabular-nums">
              {formatNum(n2, numeralMode)}/{formatNum(d2, numeralMode)}
              {showDecPercent && !hideResult
                ? ` · ${formatNum(val2.toFixed(2), numeralMode)} · ${formatNum(Math.round(val2 * 100), numeralMode)}%`
                : ''}
            </span>
          </div>
          <div className="flex items-center justify-center min-h-[140px]">
            {renderModel(n2, d2, setN2, '#10B981', 'fB')}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <label>
              {isAr ? 'البسط:' : 'Num:'}
              <input
                type="number"
                min={0}
                max={d2}
                value={n2}
                onChange={(e) => setN2(Math.max(0, Math.min(d2, Number(e.target.value) || 0)))}
                className="mt-1 w-full px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
              />
            </label>
            <label>
              {isAr ? 'المقام:' : 'Den:'}
              <input
                type="number"
                min={1}
                max={12}
                value={d2}
                onChange={(e) => {
                  const d = Math.max(1, Math.min(12, Number(e.target.value) || 1));
                  setD2(d);
                  if (n2 > d) setN2(d);
                }}
                className="mt-1 w-full px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              const out = createFractionCard(n2, d2, numeralMode, language);
              onInsertImage(out.dataUrl, out.width, out.height, out.label);
              soundEngine.playCheck();
            }}
            className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
          >
            {isAr ? 'إدراج الكسر الثاني' : 'Stamp Fraction B'}
          </button>
        </div>
      </div>
    </div>
  );
};

// 7. 3D SOLIDS & FOLDABLE 2D NETS STUDIO (10 Solids, 360° Rotation, Smooth Net Fold, Full Formulas)
export { Solids3DNetTool } from './Solids3DStudio';


// 8. INTERACTIVE COORDINATE GRID PLOTTER (X, Y) WITH 1ST/4-QUADRANT MODE & GEOMETRIC TRANSFORMATIONS
type TransformKind = 'none' | 'reflectX' | 'reflectY' | 'reflectOrigin' | 'translate' | 'rotate90' | 'rotate180' | 'rotate270';

export const CoordinatePlotTool: React.FC<{
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  onUseBoardCoord?: () => void;
  hideResult?: boolean;
  pinVersion?: number;
}> = ({ language, numeralMode, onInsertImage, onUseBoardCoord, hideResult = false, pinVersion }) => {
  const isAr = language === 'ar';
  const [quadMode, setQuadMode] = useState<'4' | '1'>('4');
  const [points, setPoints] = useState<Array<{ x: number; y: number }>>([
    { x: 1, y: 1 },
    { x: 4, y: 1 },
    { x: 2, y: 4 },
  ]);
  const [connectLines, setConnectLines] = useState(true);
  const [closePolygon, setClosePolygon] = useState(true);
  const [transform, setTransform] = useState<TransformKind>('none');
  const [dx, setDx] = useState(-5);
  const [dy, setDy] = useState(1);

  const minG = quadMode === '4' ? -6 : 0;
  const maxG = quadMode === '4' ? 6 : 10;
  const span = maxG - minG;
  const size = 340;
  const pad = 26;
  const step = (size - pad * 2) / span;
  const toPx = (gx: number, gy: number) => ({
    px: pad + (gx - minG) * step,
    py: size - pad - (gy - minG) * step,
  });

  const applyTransformPt = (p: { x: number; y: number }): { x: number; y: number } => {
    switch (transform) {
      case 'reflectX':
        return { x: p.x, y: -p.y };
      case 'reflectY':
        return { x: -p.x, y: p.y };
      case 'reflectOrigin':
        return { x: -p.x, y: -p.y };
      case 'translate':
        return { x: p.x + dx, y: p.y + dy };
      case 'rotate90':
        return { x: -p.y, y: p.x };
      case 'rotate180':
        return { x: -p.x, y: -p.y };
      case 'rotate270':
        return { x: p.y, y: -p.x };
      default:
        return p;
    }
  };

  const transformedPts = transform === 'none' ? [] : points.map(applyTransformPt);

  const lastTwo = points.length >= 2 ? [points[points.length - 2], points[points.length - 1]] : null;
  const slopeInfo = lastTwo
    ? lastTwo[1].x === lastTwo[0].x
      ? isAr ? 'خط رأسي (غير معرّف)' : 'Vertical (undefined)'
      : ((lastTwo[1].y - lastTwo[0].y) / (lastTwo[1].x - lastTwo[0].x)).toFixed(2)
    : null;

  const stampGrid = () => {
    const c = document.createElement('canvas');
    c.width = 440;
    c.height = 440;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 440, 440);
    const pPad = 42;
    const s = (440 - pPad * 2) / span;
    const mapX = (x: number) => pPad + (x - minG) * s;
    const mapY = (y: number) => 440 - pPad - (y - minG) * s;

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let i = minG; i <= maxG; i++) {
      ctx.beginPath();
      ctx.moveTo(mapX(i), pPad);
      ctx.lineTo(mapX(i), 440 - pPad);
      ctx.moveTo(pPad, mapY(i));
      ctx.lineTo(440 - pPad, mapY(i));
      ctx.stroke();
    }
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(pPad, mapY(0));
    ctx.lineTo(440 - pPad, mapY(0));
    ctx.moveTo(mapX(0), pPad);
    ctx.lineTo(mapX(0), 440 - pPad);
    ctx.stroke();

    if (connectLines && points.length > 1) {
      ctx.fillStyle = 'rgba(2, 132, 199, 0.14)';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      points.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(mapX(p.x), mapY(p.y));
        else ctx.lineTo(mapX(p.x), mapY(p.y));
      });
      if (closePolygon && points.length > 2) {
        ctx.closePath();
        ctx.fill();
      }
      ctx.stroke();
    }

    if (transformedPts.length > 1 && connectLines) {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.fillStyle = 'rgba(124, 58, 237, 0.14)';
      ctx.strokeStyle = '#7C3AED';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      transformedPts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(mapX(p.x), mapY(p.y));
        else ctx.lineTo(mapX(p.x), mapY(p.y));
      });
      if (closePolygon && transformedPts.length > 2) {
        ctx.closePath();
        ctx.fill();
      }
      ctx.stroke();
      ctx.restore();
    }

    points.forEach((p) => {
      const px = mapX(p.x);
      const py = mapY(p.y);
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 11px IBM Plex Mono, sans-serif';
      ctx.fillText(`(${p.x},${p.y})`, px + 8, py - 6);
    });

    transformedPts.forEach((p) => {
      const px = mapX(p.x);
      const py = mapY(p.y);
      ctx.fillStyle = '#7C3AED';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5B21B6';
      ctx.font = '700 11px IBM Plex Mono, sans-serif';
      ctx.fillText(hideResult ? '(?,?)' : `(${p.x},${p.y})`, px + 8, py + 12);
    });

    onInsertImage(c.toDataURL('image/png'), 340, 340, 'Coordinate Plot');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampGrid);

  const originPx = toPx(0, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2.5 flex flex-col items-center">
        <div className="flex flex-wrap items-center justify-center gap-1.5 w-full text-xs font-extrabold">
          <button
            type="button"
            onClick={() => {
              setQuadMode('4');
              setPoints([
                { x: 1, y: 1 },
                { x: 4, y: 1 },
                { x: 2, y: 4 },
              ]);
            }}
            className={`px-3 py-1 rounded-xl border ${
              quadMode === '4' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? 'الأرباع الأربعة (±6)' : '4 Quadrants (±6)'}
          </button>
          <button
            type="button"
            onClick={() => {
              setQuadMode('1');
              setTransform((t) => (t === 'translate' || t === 'none' ? t : 'translate'));
              setDx(3);
              setDy(2);
              setPoints([
                { x: 1, y: 1 },
                { x: 4, y: 1 },
                { x: 2, y: 4 },
              ]);
            }}
            className={`px-3 py-1 rounded-xl border ${
              quadMode === '1' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? 'الربع الأول فقط (0–10)' : '1st Quadrant Only (0–10)'}
          </button>
        </div>

        <div dir="ltr" className="w-full flex justify-center">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[350px]">
            {Array.from({ length: span + 1 }).map((_, i) => {
              const v = minG + i;
              const { px } = toPx(v, 0);
              const { py } = toPx(0, v);
              return (
                <g key={v}>
                  <line
                    x1={px}
                    y1={pad}
                    x2={px}
                    y2={size - pad}
                    stroke="#CBD5E1"
                    strokeWidth={v === 0 ? 2 : 0.8}
                    className={v === 0 ? 'stroke-slate-800 dark:stroke-slate-200' : ''}
                  />
                  <line
                    x1={pad}
                    y1={py}
                    x2={size - pad}
                    y2={py}
                    stroke="#CBD5E1"
                    strokeWidth={v === 0 ? 2 : 0.8}
                    className={v === 0 ? 'stroke-slate-800 dark:stroke-slate-200' : ''}
                  />
                  {v !== 0 && (
                    <>
                      <text x={px} y={originPx.py + 12} textAnchor="middle" className="text-[8px] fill-slate-500 font-mono-num">
                        {formatNum(v, numeralMode)}
                      </text>
                      <text x={originPx.px - 6} y={py + 3} textAnchor="end" className="text-[8px] fill-slate-500 font-mono-num">
                        {formatNum(v, numeralMode)}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Original Shape / Polyline */}
            {connectLines && points.length > 1 && (
              closePolygon && points.length > 2 ? (
                <polygon
                  fill="rgba(2, 132, 199, 0.14)"
                  stroke="#0284C7"
                  strokeWidth={2.5}
                  points={points
                    .map((p) => {
                      const { px, py } = toPx(p.x, p.y);
                      return `${px},${py}`;
                    })
                    .join(' ')}
                />
              ) : (
                <polyline
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth={2.5}
                  points={points
                    .map((p) => {
                      const { px, py } = toPx(p.x, p.y);
                      return `${px},${py}`;
                    })
                    .join(' ')}
                />
              )
            )}

            {/* Transformed Shape */}
            {transform !== 'none' && transformedPts.length > 1 && connectLines && (
              closePolygon && transformedPts.length > 2 ? (
                <polygon
                  fill="rgba(124, 58, 237, 0.16)"
                  stroke="#7C3AED"
                  strokeWidth={2.4}
                  strokeDasharray="5 3"
                  points={transformedPts
                    .map((p) => {
                      const { px, py } = toPx(p.x, p.y);
                      return `${px},${py}`;
                    })
                    .join(' ')}
                />
              ) : (
                <polyline
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth={2.4}
                  strokeDasharray="5 3"
                  points={transformedPts
                    .map((p) => {
                      const { px, py } = toPx(p.x, p.y);
                      return `${px},${py}`;
                    })
                    .join(' ')}
                />
              )
            )}

            {/* Transformed Points */}
            {transformedPts.map((p, idx) => {
              const { px, py } = toPx(p.x, p.y);
              if (p.x < minG || p.x > maxG || p.y < minG || p.y > maxG) return null;
              return <circle key={`t-${idx}`} cx={px} cy={py} r={4.8} className="fill-violet-600 pointer-events-none" />;
            })}

            {/* Clickable Grid Intersections */}
            {Array.from({ length: span + 1 }).map((_, ix) =>
              Array.from({ length: span + 1 }).map((__, iy) => {
                const gx = minG + ix;
                const gy = minG + iy;
                const { px, py } = toPx(gx, gy);
                const exists = points.some((p) => p.x === gx && p.y === gy);
                return (
                  <circle
                    key={`${gx},${gy}`}
                    cx={px}
                    cy={py}
                    r={exists ? 5.5 : 4.2}
                    onClick={() => {
                      soundEngine.playClick();
                      setPoints((prev) =>
                        exists ? prev.filter((p) => !(p.x === gx && p.y === gy)) : [...prev, { x: gx, y: gy }]
                      );
                    }}
                    className={`cursor-pointer ${exists ? 'fill-rose-600' : 'fill-transparent hover:fill-sky-400/60'}`}
                  />
                );
              })
            )}
          </svg>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs font-bold">
        <div className="text-sm font-extrabold text-sky-700 dark:text-sky-400">
          {isAr ? 'النقاط المرسومة والتحويلات الهندسية:' : 'Plotted Points & Geometric Transformations:'}
        </div>
        <div className="flex flex-wrap gap-1.5" dir="ltr">
          {points.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPoints((prev) => prev.filter((_, i) => i !== idx))}
              className="px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-mono-num"
            >
              ({formatNum(p.x, numeralMode)}, {formatNum(p.y, numeralMode)}) ×
            </button>
          ))}
        </div>

        {/* Geometric Transformations Picker */}
        <div className="p-3 rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 space-y-2">
          <div className="flex items-center gap-1.5 font-extrabold text-violet-800 dark:text-violet-300">
            <FlipHorizontal2 className="w-4 h-4" />
            <span>{isAr ? 'التحويلات الهندسية (انعكاس / إزاحة / دوران):' : 'Geometric Transformations:'}</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {([
              { id: 'none', ar: 'بدون', en: 'None' },
              { id: 'reflectX', ar: 'انعكاس محور X', en: 'Reflect X' },
              { id: 'reflectY', ar: 'انعكاس محور Y', en: 'Reflect Y' },
              { id: 'reflectOrigin', ar: 'انعكاس نقطة الأصل', en: 'Origin' },
              { id: 'translate', ar: 'إزاحة (dx,dy)', en: 'Translate' },
              { id: 'rotate90', ar: 'دوران ٩٠°', en: 'Rot 90°' },
              { id: 'rotate180', ar: 'دوران ١٨٠°', en: 'Rot 180°' },
              { id: 'rotate270', ar: 'دوران ٢٧٠°', en: 'Rot 270°' },
            ] as const).map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTransform(tr.id);
                  if (tr.id !== 'none' && tr.id !== 'translate' && quadMode === '1') {
                    setQuadMode('4');
                  }
                }}
                className={`px-2 py-1 rounded-lg border text-[11px] ${
                  transform === tr.id
                    ? 'bg-violet-600 text-white border-violet-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? tr.ar : tr.en}
              </button>
            ))}
          </div>
          {transform === 'translate' && (
            <div className="grid grid-cols-2 gap-2 pt-1" dir="ltr">
              <label className="flex items-center gap-2">
                <span>dx =</span>
                <input type="number" min={-8} max={8} value={dx} onChange={(e) => setDx(Number(e.target.value) || 0)} className="w-16 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num" />
              </label>
              <label className="flex items-center gap-2">
                <span>dy =</span>
                <input type="number" min={-8} max={8} value={dy} onChange={(e) => setDy(Number(e.target.value) || 0)} className="w-16 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num" />
              </label>
            </div>
          )}
          {transform !== 'none' && points.length > 0 && (
            <div className="pt-1 flex flex-wrap gap-1.5 font-mono-num" dir="ltr">
              {points.map((p, i) => {
                const tp = transformedPts[i];
                return (
                  <span key={i} className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-700 text-[11px]">
                    ({formatNum(p.x, numeralMode)},{formatNum(p.y, numeralMode)}) →{' '}
                    <strong className="text-violet-700 dark:text-violet-300">
                      {hideResult ? '(؟,؟)' : `(${formatNum(tp.x, numeralMode)},${formatNum(tp.y, numeralMode)})`}
                    </strong>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {slopeInfo && (
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 font-mono-num">
            {isAr ? 'ميل المستقيم بين آخر نقطتين:' : 'Slope (last 2 pts):'}{' '}
            <strong>{hideResult ? '؟' : formatNum(slopeInfo, numeralMode)}</strong>
          </div>
        )}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setConnectLines((v) => !v)}
            className={`px-3 py-2 rounded-xl border ${
              connectLines ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? 'توصيل النقاط' : 'Connect'}
          </button>
          <button
            type="button"
            onClick={() => setClosePolygon((v) => !v)}
            className={`px-3 py-2 rounded-xl border ${
              closePolygon ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? 'إغلاق المضلع' : 'Close Shape'}
          </button>
          <button
            type="button"
            onClick={() => setPoints([])}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800"
          >
            {isAr ? 'مسح' : 'Clear'}
          </button>
          <button
            type="button"
            onClick={stampGrid}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center gap-1"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{isAr ? 'إدراج للسبورة' : 'Stamp Plot'}</span>
          </button>
          {onUseBoardCoord && (
            <button
              type="button"
              onClick={onUseBoardCoord}
              className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
            >
              {isAr ? 'شبكة السبورة' : 'Board Grid'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 9. MeasurementClockMoneyTool is exported at top from ./MeasurementMoneyLab

// Quick Geometry Tools Toggle Strip used inside Math tab
export const GeometryQuickStrip: React.FC<{
  language: Language;
  rulerState: GeometryToolState;
  protractorState: GeometryToolState;
  compassState: GeometryToolState;
  setSquareState: GeometryToolState;
  onToggleRuler: () => void;
  onToggleProtractor: () => void;
  onToggleCompass: () => void;
  onToggleSetSquare: () => void;
}> = ({
  language,
  rulerState,
  protractorState,
  compassState,
  setSquareState,
  onToggleRuler,
  onToggleProtractor,
  onToggleCompass,
  onToggleSetSquare,
}) => {
  const isAr = language === 'ar';
  return (
    <div className="space-y-3">
      <div className="p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
        <Magnet className="w-4 h-4 shrink-0" />
        <span>
          {isAr
            ? 'الالتقاط المغناطيسي (Snapping) وقراءات الطول والزاوية ونصف القطر مفعلة تلقائياً على السبورة أثناء الرسم والتحريك.'
            : 'Magnetic edge/angle snapping and live length/angle/radius HUD readouts are active on the whiteboard.'}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
        <button type="button" onClick={onToggleRuler} className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 ${rulerState.visible ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
          <Ruler className="w-5 h-5" />
          <span>{isAr ? 'المسطرة الذكية' : 'Smart Ruler'}</span>
        </button>
        <button type="button" onClick={onToggleProtractor} className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 ${protractorState.visible ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
          <span className="text-lg leading-none">📐</span>
          <span>{isAr ? 'المنقلة 180°/360°' : 'Protractor'}</span>
        </button>
        <button type="button" onClick={onToggleCompass} className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 ${compassState.visible ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
          <Compass className="w-5 h-5" />
          <span>{isAr ? 'الفرجار (البرجل)' : 'Compass'}</span>
        </button>
        <button type="button" onClick={onToggleSetSquare} className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 ${setSquareState.visible ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
          <Triangle className="w-5 h-5" />
          <span>{isAr ? 'المثلث القائم' : 'Set Square'}</span>
        </button>
      </div>
    </div>
  );
};

// 11. ARITHMETIC CARDS, FACT FAMILY PUZZLE TRIANGLE, INTERACTIVE ARRAYS ×12 GRID & SYMBOLS STUDIO
const QUICK_MATH_SYMBOLS = [
  '+', '−', '×', '÷', '=', '≠', '≈', '<', '>', '≤', '≥', '±',
  '²', '³', '√', '∛', '°', '∠', '△', '□', '○', '▭', '◇',
  '⊥', '∥', '≅', '∼', '∈', '∉', '∪', '∩', '∅', '∑', 'π', '%', '∞',
  '½', '⅓', '⅔', '¼', '¾', '⅕', '⅖', '⅛', '(', ')', '[', ']', '{', '}',
  'ج.م', 'ر.س', '$', '£', '€',
];

export const MathCardsStudioTool: React.FC<{
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  onInsertText: (txt: string) => void;
  hideResult?: boolean;
  pinVersion?: number;
}> = ({ language, numeralMode, onInsertImage, onInsertText, hideResult = false, pinVersion }) => {
  const isAr = language === 'ar';
  const [arithOp, setArithOp] = useState<'+' | '-' | '×' | '÷'>('+');
  const [arithA, setArithA] = useState(24);
  const [arithB, setArithB] = useState(13);
  const [arithShowAnswer, setArithShowAnswer] = useState(true);
  const [arithLayout, setArithLayout] = useState<'vertical' | 'horizontal'>('vertical');

  const [ffMode, setFfMode] = useState<'addSub' | 'mulDiv'>('addSub');
  const [ffA, setFfA] = useState(7);
  const [ffB, setFfB] = useState(5);
  const [ffHiddenPos, setFfHiddenPos] = useState<'none' | 'top' | 'left' | 'right'>('none');

  const [pvVal, setPvVal] = useState(4527);
  const [pvBlank, setPvBlank] = useState(false);

  // Interactive Multiplication Arrays Grid (1..12 x 1..12)
  const [arrR, setArrR] = useState(4);
  const [arrC, setArrC] = useState(6);
  const [showCommutative, setShowCommutative] = useState(true);
  const [highlightSquares, setHighlightSquares] = useState(true);

  const arithBVal = arithOp === '÷' ? (arithB === 0 ? 1 : Math.abs(arithB)) : arithB;
  const effectiveShowAnswer = arithShowAnswer && !hideResult;

  const ffTop = ffMode === 'addSub' ? ffA + ffB : ffA * ffB;
  const effHidden = hideResult && ffHiddenPos === 'none' ? 'top' : ffHiddenPos;

  const stamp = (out: { dataUrl: string; width: number; height: number; label: string }) => {
    onInsertImage(out.dataUrl, Math.max(360, Math.round(out.width * 1.15)), Math.round(out.height * 1.15), out.label);
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, () => {
    stamp(createArithmeticCard(arithOp, arithA, arithBVal, numeralMode, language, { showAnswer: effectiveShowAnswer, layout: arithLayout }));
  });

  const stampArrayCard = () => {
    const c = document.createElement('canvas');
    c.width = 420;
    c.height = 290;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, 420, 290, 22);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 408, 278);
    ctx.fillStyle = '#92400E';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${formatNum(arrR, numeralMode)} × ${formatNum(arrC, numeralMode)} = ${hideResult ? '؟' : formatNum(arrR * arrC, numeralMode)}`,
      210,
      36
    );
    const cell = Math.min(20, Math.floor(190 / Math.max(arrR, arrC)));
    const startX = 210 - (arrC * cell) / 2;
    const startY = 56;
    for (let r = 0; r < arrR; r++) {
      for (let col = 0; col < arrC; col++) {
        ctx.fillStyle = r === col && highlightSquares ? '#F59E0B' : '#38BDF8';
        ctx.beginPath();
        ctx.arc(startX + col * cell + cell / 2, startY + r * cell + cell / 2, cell * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    onInsertImage(c.toDataURL('image/png'), 350, 240, `${arrR}x${arrC}`);
    soundEngine.playCheck();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Arithmetic Card Generator */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-sm text-emerald-700 dark:text-emerald-400">
              {isAr ? '١. بطاقة مسألة حسابية (رأسي / أفقي)' : '1. Arithmetic Card Builder'}
            </h4>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (arithOp === '+') { setArithA(10 + Math.floor(Math.random() * 80)); setArithB(5 + Math.floor(Math.random() * 50)); }
                else if (arithOp === '-') { const b = 5 + Math.floor(Math.random() * 40); setArithB(b); setArithA(b + 5 + Math.floor(Math.random() * 50)); }
                else if (arithOp === '×') { setArithA(2 + Math.floor(Math.random() * 11)); setArithB(2 + Math.floor(Math.random() * 11)); }
                else { const b = 2 + Math.floor(Math.random() * 9); const q = 2 + Math.floor(Math.random() * 12); setArithB(b); setArithA(b * q); }
              }}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold" dir="ltr">
            <input type="number" value={arithA} onChange={(e) => setArithA(Number(e.target.value) || 0)} className="w-20 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center" />
            <select value={arithOp} onChange={(e) => setArithOp(e.target.value as '+' | '-' | '×' | '÷')} className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num font-black">
              <option value="+">+</option>
              <option value="-">-</option>
              <option value="×">×</option>
              <option value="÷">÷</option>
            </select>
            <input type="number" value={arithB} onChange={(e) => setArithB(Number(e.target.value) || 0)} className="w-20 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center" />
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <button type="button" onClick={() => setArithLayout((l) => (l === 'vertical' ? 'horizontal' : 'vertical'))} className="flex-1 py-1.5 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
              {arithLayout === 'vertical' ? (isAr ? 'الشكل: رأسي' : 'Layout: Vertical') : (isAr ? 'الشكل: أفقي' : 'Layout: Horizontal')}
            </button>
            <button type="button" onClick={() => setArithShowAnswer((v) => !v)} className={`flex-1 py-1.5 rounded-xl border flex items-center justify-center gap-1 ${effectiveShowAnswer ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
              {effectiveShowAnswer ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{effectiveShowAnswer ? (isAr ? 'مع الحل' : 'Solved') : (isAr ? 'تمرين للطالب' : 'Exercise')}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => stamp(createArithmeticCard(arithOp, arithA, arithBVal, numeralMode, language, { showAnswer: effectiveShowAnswer, layout: arithLayout }))} className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1">
              <CornerDownLeft className="w-3.5 h-3.5" />
              <span>{isAr ? 'إدراج المسألة' : 'Insert Card'}</span>
            </button>
            <button type="button" onClick={() => stamp(createPlaceValueCard(pvVal, numeralMode, language, { blankMode: pvBlank || hideResult }))} className="py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center justify-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              <span>{isAr ? 'بطاقة قيمة مكانية' : 'Place Value Card'}</span>
            </button>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs font-bold">
            <span className="text-slate-500">{isAr ? 'عدد القيمة المكانية:' : 'PV Number:'}</span>
            <input type="number" min={0} max={99999} value={pvVal} onChange={(e) => setPvVal(Math.max(0, Math.min(99999, Number(e.target.value) || 0)))} className="w-24 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center" />
            <button type="button" onClick={() => setPvBlank((v) => !v)} className={`px-2.5 py-1 rounded-xl border ${pvBlank ? 'bg-amber-500 text-white border-amber-600' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
              {pvBlank ? (isAr ? 'فارغ' : 'Blank') : (isAr ? 'كامل' : 'Full')}
            </button>
          </div>
        </div>

        {/* Interactive Fact Family Triangle + Hide One Number Puzzle */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-extrabold text-sm text-indigo-700 dark:text-indigo-400">
              {isAr ? '٢. مثلث الحقائق الرياضية (لغز العدد المجهول)' : '2. Fact Family Triangle & Mystery Puzzle'}
            </h4>
            <div className="flex gap-1 text-[11px] font-bold">
              <button type="button" onClick={() => setFfMode('addSub')} className={`px-2 py-1 rounded-lg border ${ffMode === 'addSub' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>+ / −</button>
              <button type="button" onClick={() => setFfMode('mulDiv')} className={`px-2 py-1 rounded-lg border ${ffMode === 'mulDiv' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>× / ÷</button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <svg viewBox="0 0 180 140" className="w-full max-w-[180px] mx-auto select-none">
              <polygon points="90,14 20,126 160,126" fill="#EEF2FF" stroke="#4F46E5" strokeWidth={3} strokeLinejoin="round" />
              <text x={90} y={84} textAnchor="middle" className="text-[14px] font-black fill-indigo-600 font-mono-num">
                {ffMode === 'addSub' ? '+ / −' : '× / ÷'}
              </text>
              {/* Top Vertex */}
              <g onClick={() => setFfHiddenPos((p) => (p === 'top' ? 'none' : 'top'))} className="cursor-pointer">
                <circle cx={90} cy={30} r={18} fill={effHidden === 'top' ? '#F59E0B' : '#4F46E5'} />
                <text x={90} y={35} textAnchor="middle" className="text-[13px] font-black fill-white font-mono-num">
                  {effHidden === 'top' ? '؟' : formatNum(ffTop, numeralMode)}
                </text>
              </g>
              {/* Left Vertex */}
              <g onClick={() => setFfHiddenPos((p) => (p === 'left' ? 'none' : 'left'))} className="cursor-pointer">
                <circle cx={34} cy={118} r={16} fill={effHidden === 'left' ? '#F59E0B' : '#0EA5E9'} />
                <text x={34} y={123} textAnchor="middle" className="text-[12px] font-black fill-white font-mono-num">
                  {effHidden === 'left' ? '؟' : formatNum(ffA, numeralMode)}
                </text>
              </g>
              {/* Right Vertex */}
              <g onClick={() => setFfHiddenPos((p) => (p === 'right' ? 'none' : 'right'))} className="cursor-pointer">
                <circle cx={146} cy={118} r={16} fill={effHidden === 'right' ? '#F59E0B' : '#10B981'} />
                <text x={146} y={123} textAnchor="middle" className="text-[12px] font-black fill-white font-mono-num">
                  {effHidden === 'right' ? '؟' : formatNum(ffB, numeralMode)}
                </text>
              </g>
            </svg>

            <div className="space-y-2 text-xs font-bold">
              <div className="flex items-center gap-1.5" dir="ltr">
                <input type="number" min={1} max={99} value={ffA} onChange={(e) => setFfA(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} className="w-14 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center" />
                <span className="font-black">{ffMode === 'addSub' ? '+' : '×'}</span>
                <input type="number" min={1} max={99} value={ffB} onChange={(e) => setFfB(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} className="w-14 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center" />
                <button
                  type="button"
                  onClick={() => {
                    const order: Array<'none' | 'top' | 'left' | 'right'> = ['none', 'top', 'left', 'right'];
                    setFfHiddenPos((p) => order[(order.indexOf(p) + 1) % order.length]);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-amber-500 text-white font-extrabold"
                >
                  {isAr ? 'إخفاء رقم' : 'Hide 1'}
                </button>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 font-mono-num text-[11px] space-y-0.5" dir="ltr">
                {(() => {
                  const sTop = effHidden === 'top' ? '؟' : formatNum(ffTop, numeralMode);
                  const sA = effHidden === 'left' ? '؟' : formatNum(ffA, numeralMode);
                  const sB = effHidden === 'right' ? '؟' : formatNum(ffB, numeralMode);
                  const op1 = ffMode === 'addSub' ? '+' : '×';
                  const op2 = ffMode === 'addSub' ? '−' : '÷';
                  return (
                    <>
                      <div>{sA} {op1} {sB} = {sTop}</div>
                      <div>{sB} {op1} {sA} = {sTop}</div>
                      <div>{sTop} {op2} {sA} = {sB}</div>
                      <div>{sTop} {op2} {sB} = {sA}</div>
                    </>
                  );
                })()}
              </div>
              <button type="button" onClick={() => stamp(createFactFamilyCard(ffMode, ffA, ffB, numeralMode, language, { blankTop: effHidden !== 'none' }))} className="w-full py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">
                {isAr ? 'إدراج المثلث للسبورة' : 'Insert Triangle'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive 12x12 Multiplication Arrays Grid */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs font-bold">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-extrabold text-sm text-amber-700 dark:text-amber-400">
              {isAr ? '٣. جدول الضرب التفاعلي وشبكة المصفوفات (Arrays ١–١٢)' : '3. Interactive 1–12 Arrays Grid'}
            </h4>
            <div className="font-mono-num text-base font-black text-slate-800 dark:text-white mt-0.5" dir="ltr">
              {formatNum(arrR, numeralMode)} × {formatNum(arrC, numeralMode)} ={' '}
              <span className="text-amber-600">{hideResult ? '؟' : formatNum(arrR * arrC, numeralMode)}</span>
              {showCommutative && arrR !== arrC && (
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-300 ms-2">
                  ({isAr ? 'الإبدال:' : 'Commutative:'} {formatNum(arrC, numeralMode)} × {formatNum(arrR, numeralMode)} ={' '}
                  {hideResult ? '؟' : formatNum(arrC * arrR, numeralMode)})
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setShowCommutative((v) => !v)} className={`px-2.5 py-1.5 rounded-xl border ${showCommutative ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
              {isAr ? 'خاصية الإبدال' : 'Commutative'}
            </button>
            <button type="button" onClick={() => setHighlightSquares((v) => !v)} className={`px-2.5 py-1.5 rounded-xl border ${highlightSquares ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
              {isAr ? 'الأعداد المربعة (n²)' : 'Squares (n²)'}
            </button>
            <button type="button" onClick={stampArrayCard} className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-extrabold">
              {isAr ? 'إدراج المصفوفة' : 'Stamp Array'}
            </button>
            <button type="button" onClick={() => stamp(createMultiplicationChartCard(numeralMode, language))} className="px-3 py-1.5 rounded-xl bg-amber-600 text-white font-extrabold">
              {isAr ? 'الجدول الكامل ×١٢' : 'Full ×12 Chart'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto" dir="ltr">
          <div className="inline-grid grid-cols-13 gap-1 min-w-[440px]">
            <div className="w-7 h-7 rounded bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-black">×</div>
            {Array.from({ length: 12 }).map((_, cIdx) => {
              const c = cIdx + 1;
              return (
                <div key={`hc-${c}`} className={`w-7 h-7 rounded flex items-center justify-center font-mono-num font-black ${c <= arrC ? 'bg-sky-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {formatNum(c, numeralMode)}
                </div>
              );
            })}
            {Array.from({ length: 12 }).map((_, rIdx) => {
              const r = rIdx + 1;
              return (
                <React.Fragment key={`row-${r}`}>
                  <div className={`w-7 h-7 rounded flex items-center justify-center font-mono-num font-black ${r <= arrR ? 'bg-sky-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                    {formatNum(r, numeralMode)}
                  </div>
                  {Array.from({ length: 12 }).map((__, cIdx) => {
                    const c = cIdx + 1;
                    const inMain = r <= arrR && c <= arrC;
                    const inComm = showCommutative && r <= arrC && c <= arrR;
                    const isDiag = highlightSquares && r === c;
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setArrR(r);
                          setArrC(c);
                        }}
                        className={`w-7 h-7 rounded font-mono-num text-[11px] font-extrabold transition-colors border ${
                          r === arrR && c === arrC
                            ? 'bg-emerald-600 text-white border-emerald-800 scale-105'
                            : inMain
                            ? 'bg-sky-500 text-white border-sky-600'
                            : isDiag
                            ? 'bg-amber-200 dark:bg-amber-700/60 text-amber-950 dark:text-amber-100 border-amber-400'
                            : inComm
                            ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200 border-indigo-400'
                            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:bg-sky-100'
                        }`}
                      >
                        {hideResult && !(r === arrR && c === arrC && !hideResult) ? (hideResult && inMain ? '•' : formatNum(r * c, numeralMode)) : formatNum(r * c, numeralMode)}
                      </button>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Math Digits & Symbols Strip */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
        <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
          {isAr ? '٤. الأرقام والرموز الرياضية السريعة (اضغط لإدراجها على السبورة):' : '4. Quick Math Digits & Symbols (Click to insert):'}
        </div>
        <div className="flex flex-wrap gap-1.5" dir="ltr">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
            const label = formatNum(d, numeralMode);
            return (
              <button key={`d-${d}`} type="button" onClick={() => { onInsertText(label); soundEngine.playClick(); }} className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-600 hover:text-white font-mono-num font-black text-base transition-colors">
                {label}
              </button>
            );
          })}
          {QUICK_MATH_SYMBOLS.map((sym) => (
            <button key={sym} type="button" onClick={() => { onInsertText(sym); soundEngine.playClick(); }} className="min-w-[36px] h-9 px-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-600 hover:text-white font-mono-num font-bold text-sm transition-colors">
              {sym}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

