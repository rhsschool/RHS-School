import React, { useMemo, useState } from 'react';
import {
  CornerDownLeft,
  RotateCcw,
  Plus,
  Trash2,
  Play,
  Sparkles,
  BarChart3,
  PieChart,
  TrendingUp,
  Eye,
  EyeOff,
} from 'lucide-react';
import { formatNum } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { MathToolSharedProps, usePinTrigger } from './MathLibraryTools';

// 1. ALGEBRAIC EQUATION BALANCE SCALE
export const AlgebraBalanceTool: React.FC<Omit<MathToolSharedProps, 'onSpawnManipulative'>> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [leftX, setLeftX] = useState(2);
  const [leftC, setLeftC] = useState(3);
  const [rightX, setRightX] = useState(1);
  const [rightC, setRightC] = useState(7);
  const [testX, setTestX] = useState(4);
  const [steps, setSteps] = useState<string[]>([]);

  const leftWeight = leftX * testX + leftC;
  const rightWeight = rightX * testX + rightC;
  const diff = rightWeight - leftWeight;
  const tiltDeg = Math.max(-14, Math.min(14, diff * 1.8));
  const isBalanced = Math.abs(leftWeight - rightWeight) < 0.0001;

  const exactSolution = (() => {
    const coef = leftX - rightX;
    const rhs = rightC - leftC;
    if (coef === 0) {
      return rhs === 0 ? (isAr ? 'عدد لا نهائي من الحلول' : 'Infinite solutions') : (isAr ? 'لا يوجد حل' : 'No solution');
    }
    const sol = rhs / coef;
    return Number.isInteger(sol) ? String(sol) : sol.toFixed(2);
  })();

  const loadPreset = (lx: number, lc: number, rx: number, rc: number, tx: number) => {
    soundEngine.playClick();
    setLeftX(lx);
    setLeftC(lc);
    setRightX(rx);
    setRightC(rc);
    setTestX(tx);
    setSteps([]);
  };

  const applyOpBoth = (op: 'sub1' | 'add1' | 'subX' | 'divCoef') => {
    soundEngine.playClick();
    if (op === 'sub1' && leftC >= 1 && rightC >= 1) {
      setLeftC((v) => v - 1);
      setRightC((v) => v - 1);
      setSteps((s) => [...s, isAr ? 'طرح ١ من الكفتين' : 'Subtracted 1 from both pans']);
    } else if (op === 'add1') {
      setLeftC((v) => v + 1);
      setRightC((v) => v + 1);
      setSteps((s) => [...s, isAr ? 'إضافة ١ للكفتين' : 'Added 1 to both pans']);
    } else if (op === 'subX' && leftX >= 1 && rightX >= 1) {
      setLeftX((v) => v - 1);
      setRightX((v) => v - 1);
      setSteps((s) => [...s, isAr ? 'حذف X من الكفتين' : 'Removed X from both pans']);
    } else if (op === 'divCoef') {
      const divisor = leftX > 0 && rightX === 0 ? leftX : rightX > 0 && leftX === 0 ? rightX : 0;
      if (divisor > 1 && leftC % divisor === 0 && rightC % divisor === 0) {
        setLeftX((v) => v / divisor);
        setRightX((v) => v / divisor);
        setLeftC((v) => v / divisor);
        setRightC((v) => v / divisor);
        setSteps((s) => [...s, isAr ? `قسمة الطرفين على ${formatNum(divisor, numeralMode)}` : `Divided both sides by ${divisor}`]);
      }
    }
  };

  const formatSide = (xCount: number, cVal: number) => {
    const parts: string[] = [];
    if (xCount > 0) parts.push(`${xCount === 1 ? '' : formatNum(xCount, numeralMode)}X`);
    if (cVal > 0 || parts.length === 0) parts.push(formatNum(cVal, numeralMode));
    return parts.join(' + ');
  };

  const stampAlgebra = () => {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 190;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, 480, 190, 22);
    ctx.fill();
    ctx.strokeStyle = '#7C3AED';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 468, 178);
    ctx.fillStyle = '#5B21B6';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAr ? 'ميزان المعادلات الجبرية' : 'Algebraic Equation Balance', 240, 38);
    ctx.fillStyle = '#0F172A';
    ctx.font = '900 28px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillText(`${formatSide(leftX, leftC)}  =  ${formatSide(rightX, rightC)}`, 240, 96);
    ctx.fillStyle = '#059669';
    ctx.font = '800 20px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillText(`X = ${hideResult ? '؟' : formatNum(exactSolution, numeralMode)}`, 240, 146);
    onInsertImage(c.toDataURL('image/png'), 380, 150, 'Algebra Equation');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampAlgebra);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap gap-1.5" dir="ltr">
          <button type="button" onClick={() => loadPreset(2, 3, 1, 7, 4)} className="px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800">
            2X + 3 = X + 7
          </button>
          <button type="button" onClick={() => loadPreset(3, 1, 0, 10, 3)} className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
            3X + 1 = 10
          </button>
          <button type="button" onClick={() => loadPreset(2, 4, 0, 12, 4)} className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            2X + 4 = 12
          </button>
        </div>
        <button type="button" onClick={stampAlgebra} className="px-3.5 py-1.5 rounded-xl bg-violet-600 text-white flex items-center gap-1">
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>{isAr ? 'إدراج للسبورة' : 'Stamp Equation'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xl sm:text-2xl font-black font-mono-num text-violet-700 dark:text-violet-300" dir="ltr">
              {formatSide(leftX, leftC)} = {formatSide(rightX, rightC)}
            </div>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
                isBalanced
                  ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300'
              }`}
            >
              {isBalanced
                ? isAr ? '⚖️ الكفتان متوازنتان عند قيمة X الحالية!' : '⚖️ Balanced at current X!'
                : leftWeight > rightWeight
                ? isAr ? '⬅️ الكفة اليسرى أثقل' : '⬅️ Left Pan Heavier'
                : isAr ? '➡️ الكفة اليمنى أثقل' : '➡️ Right Pan Heavier'}
            </span>
          </div>

          <svg viewBox="0 0 460 190" className="w-full max-w-[500px] mx-auto">
            <polygon points="210,180 250,180 230,72" fill="#475569" />
            <g transform={`rotate(${tiltDeg} 230 72)`} style={{ transition: 'transform 280ms ease' }}>
              <line x1={65} y1={72} x2={395} y2={72} stroke="#0F172A" strokeWidth={6} strokeLinecap="round" />
              <line x1={85} y1={72} x2={60} y2={125} stroke="#64748B" strokeWidth={2} />
              <line x1={85} y1={72} x2={110} y2={125} stroke="#64748B" strokeWidth={2} />
              <rect x={30} y={125} width={110} height={12} rx={6} fill="#7C3AED" />
              {/* Left X blocks */}
              {Array.from({ length: Math.min(leftX, 6) }).map((_, i) => (
                <g key={`lx-${i}`}>
                  <rect x={36 + (i % 3) * 26} y={98 - Math.floor(i / 3) * 24} width={22} height={22} rx={5} fill="#8B5CF6" stroke="#4C1D95" strokeWidth={1.5} />
                  <text x={47 + (i % 3) * 26} y={113 - Math.floor(i / 3) * 24} textAnchor="middle" className="text-[10px] font-black fill-white font-mono-num">X</text>
                </g>
              ))}
              {/* Left C block */}
              {leftC > 0 && (
                <g>
                  <rect x={114} y={96} width={24} height={26} rx={5} fill="#F59E0B" stroke="#92400E" strokeWidth={1.5} />
                  <text x={126} y={113} textAnchor="middle" className="text-[10px] font-black fill-amber-950 font-mono-num">{formatNum(leftC, numeralMode)}</text>
                </g>
              )}

              <line x1={375} y1={72} x2={350} y2={125} stroke="#64748B" strokeWidth={2} />
              <line x1={375} y1={72} x2={400} y2={125} stroke="#64748B" strokeWidth={2} />
              <rect x={320} y={125} width={110} height={12} rx={6} fill="#059669" />
              {Array.from({ length: Math.min(rightX, 6) }).map((_, i) => (
                <g key={`rx-${i}`}>
                  <rect x={326 + (i % 3) * 26} y={98 - Math.floor(i / 3) * 24} width={22} height={22} rx={5} fill="#8B5CF6" stroke="#4C1D95" strokeWidth={1.5} />
                  <text x={337 + (i % 3) * 26} y={113 - Math.floor(i / 3) * 24} textAnchor="middle" className="text-[10px] font-black fill-white font-mono-num">X</text>
                </g>
              ))}
              {rightC > 0 && (
                <g>
                  <rect x={402} y={96} width={26} height={26} rx={5} fill="#10B981" stroke="#065F46" strokeWidth={1.5} />
                  <text x={415} y={113} textAnchor="middle" className="text-[10px] font-black fill-white font-mono-num">{formatNum(rightC, numeralMode)}</text>
                </g>
              )}
            </g>
          </svg>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold pt-1">
            <label className="flex items-center gap-2 flex-1 min-w-[210px]">
              <span>{isAr ? 'جرّب قيمة للمجهول X:' : 'Test value of X:'}</span>
              <input type="range" min={0} max={12} step={1} value={testX} onChange={(e) => setTestX(Number(e.target.value))} className="flex-1 accent-violet-600" />
              <span className="font-mono-num font-black text-violet-700 dark:text-violet-300 tabular-nums">X = {formatNum(testX, numeralMode)}</span>
            </label>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 font-mono-num">
              {isAr ? 'قيمة X الصحيحة:' : 'Solution:'} <strong>{hideResult ? '؟' : `X = ${formatNum(exactSolution, numeralMode)}`}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs font-bold">
          <div className="text-sm font-extrabold text-violet-700 dark:text-violet-300">
            {isAr ? 'خطوات حل المعادلة (حافظ على التوازن):' : 'Balance Solving Steps:'}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button type="button" onClick={() => applyOpBoth('subX')} disabled={leftX < 1 || rightX < 1} className="px-2.5 py-2 rounded-xl bg-violet-600 disabled:opacity-40 text-white">
              {isAr ? '− X من الطرفين' : '− X both sides'}
            </button>
            <button type="button" onClick={() => applyOpBoth('sub1')} disabled={leftC < 1 || rightC < 1} className="px-2.5 py-2 rounded-xl bg-amber-500 disabled:opacity-40 text-white">
              {isAr ? '− ١ من الطرفين' : '− 1 both sides'}
            </button>
            <button type="button" onClick={() => applyOpBoth('add1')} className="px-2.5 py-2 rounded-xl bg-sky-600 text-white">
              {isAr ? '+ ١ للطرفين' : '+ 1 both sides'}
            </button>
            <button
              type="button"
              onClick={() => applyOpBoth('divCoef')}
              disabled={!((leftX > 1 && rightX === 0 && rightC % leftX === 0) || (rightX > 1 && leftX === 0 && leftC % rightX === 0))}
              className="px-2.5 py-2 rounded-xl bg-emerald-600 disabled:opacity-40 text-white"
            >
              {isAr ? '÷ معامل X' : '÷ coeff of X'}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-[11px] text-slate-500">{isAr ? 'تخصيص الكفتين يدوياً:' : 'Manual Pan Builder:'}</div>
            <div className="grid grid-cols-2 gap-2" dir="ltr">
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <div className="text-[11px]">Left: {leftX}X + {leftC}</div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setLeftX((v) => Math.min(6, v + 1))} className="px-2 py-0.5 rounded bg-violet-100 text-violet-900">+X</button>
                  <button type="button" onClick={() => setLeftX((v) => Math.max(0, v - 1))} className="px-2 py-0.5 rounded bg-slate-200 text-slate-900">-X</button>
                  <button type="button" onClick={() => setLeftC((v) => Math.min(30, v + 1))} className="px-2 py-0.5 rounded bg-amber-100 text-amber-900">+1</button>
                  <button type="button" onClick={() => setLeftC((v) => Math.max(0, v - 1))} className="px-2 py-0.5 rounded bg-slate-200 text-slate-900">-1</button>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <div className="text-[11px]">Right: {rightX}X + {rightC}</div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setRightX((v) => Math.min(6, v + 1))} className="px-2 py-0.5 rounded bg-violet-100 text-violet-900">+X</button>
                  <button type="button" onClick={() => setRightX((v) => Math.max(0, v - 1))} className="px-2 py-0.5 rounded bg-slate-200 text-slate-900">-X</button>
                  <button type="button" onClick={() => setRightC((v) => Math.min(30, v + 1))} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">+1</button>
                  <button type="button" onClick={() => setRightC((v) => Math.max(0, v - 1))} className="px-2 py-0.5 rounded bg-slate-200 text-slate-900">-1</button>
                </div>
              </div>
            </div>
          </div>

          {steps.length > 0 && (
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-[11px] space-y-1 max-h-24 overflow-y-auto">
              {steps.map((s, i) => (
                <div key={i}>• {s}</div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 2. FUNCTION & PATTERN MACHINE (INPUT -> RULE -> OUTPUT)
export const FunctionMachineTool: React.FC<Omit<MathToolSharedProps, 'onSpawnManipulative'>> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [op1, setOp1] = useState<'+' | '−' | '×' | '÷'>('×');
  const [val1, setVal1] = useState(2);
  const [op2, setOp2] = useState<'none' | '+' | '−'>('+');
  const [val2, setVal2] = useState(1);
  const [inputNum, setInputNum] = useState(3);
  const [hideRule, setHideRule] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [rows, setRows] = useState<Array<{ inp: number; out: number }>>([
    { inp: 1, out: 3 },
    { inp: 2, out: 5 },
    { inp: 4, out: 9 },
  ]);

  const evalRule = (x: number) => {
    let mid = x;
    if (op1 === '+') mid = x + val1;
    else if (op1 === '−') mid = x - val1;
    else if (op1 === '×') mid = x * val1;
    else mid = val1 === 0 ? x : Number((x / val1).toFixed(2));

    if (op2 === '+') mid += val2;
    else if (op2 === '−') mid -= val2;
    return Number(mid.toFixed(2));
  };

  const ruleText = `${op1} ${formatNum(val1, numeralMode)}${op2 !== 'none' ? `  ${op2} ${formatNum(val2, numeralMode)}` : ''}`;
  const effectiveHideRule = hideRule || hideResult;

  const runInput = (x: number) => {
    soundEngine.playClick();
    setPulse(true);
    setTimeout(() => setPulse(false), 320);
    const out = evalRule(x);
    setRows((prev) => [...prev.slice(-7), { inp: x, out }]);
  };

  const stampFunction = () => {
    const c = document.createElement('canvas');
    c.width = 460;
    c.height = 280;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, 460, 280, 22);
    ctx.fill();
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 448, 268);
    ctx.fillStyle = '#0369A1';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      effectiveHideRule
        ? isAr ? 'آلة الدوال: اكتشف القاعدة!' : 'Function Machine: Find the Rule!'
        : `${isAr ? 'القاعدة:' : 'Rule:'} ${ruleText}`,
      230,
      36
    );
    ctx.font = '700 16px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.fillText(`${isAr ? 'المدخل (In)' : 'Input'}   |   ${isAr ? 'المخرج (Out)' : 'Output'}`, 230, 74);
    rows.slice(0, 6).forEach((r, idx) => {
      ctx.fillText(`${formatNum(r.inp, numeralMode)}   →   ${hideResult ? '؟' : formatNum(r.out, numeralMode)}`, 230, 108 + idx * 26);
    });
    onInsertImage(c.toDataURL('image/png'), 360, 220, 'Function Machine');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampFunction);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => { setOp1('+'); setVal1(5); setOp2('none'); setRows([]); }} className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">+ 5</button>
          <button type="button" onClick={() => { setOp1('×'); setVal1(3); setOp2('none'); setRows([]); }} className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">× 3</button>
          <button type="button" onClick={() => { setOp1('×'); setVal1(2); setOp2('+'); setVal2(1); setRows([]); }} className="px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800">× 2 + 1</button>
          <button type="button" onClick={() => setHideRule((v) => !v)} className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 ${hideRule ? 'bg-amber-500 text-white border-amber-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            {hideRule ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{isAr ? 'اكتشف القاعدة (إخفاء)' : 'Mystery Rule'}</span>
          </button>
        </div>
        <button type="button" onClick={stampFunction} className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white flex items-center gap-1">
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>{isAr ? 'إدراج للسبورة' : 'Stamp Table'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
          {/* Visual Machine Diagram */}
          <div className="flex items-center justify-between gap-2 p-4 rounded-2xl bg-gradient-to-r from-sky-50 via-indigo-50 to-emerald-50 dark:from-slate-800 dark:via-indigo-950/40 dark:to-emerald-950/30 border border-slate-200 dark:border-slate-700" dir="ltr">
            <div className="text-center">
              <div className="text-[10px] font-bold text-slate-500">{isAr ? 'المدخل' : 'IN'}</div>
              <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white font-mono-num font-black text-xl flex items-center justify-center shadow">
                {formatNum(inputNum, numeralMode)}
              </div>
            </div>
            <div className="text-xl font-black text-slate-400">→</div>
            <div className={`px-4 py-3 rounded-2xl bg-indigo-600 text-white text-center shadow-lg transition-transform ${pulse ? 'scale-110' : 'scale-100'}`}>
              <div className="text-[10px] opacity-80">{isAr ? 'القاعدة' : 'RULE'}</div>
              <div className="text-lg font-black font-mono-num">{effectiveHideRule ? '؟' : ruleText}</div>
            </div>
            <div className="text-xl font-black text-slate-400">→</div>
            <div className="text-center">
              <div className="text-[10px] font-bold text-slate-500">{isAr ? 'المخرج' : 'OUT'}</div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white font-mono-num font-black text-xl flex items-center justify-center shadow">
                {hideResult ? '؟' : formatNum(evalRule(inputNum), numeralMode)}
              </div>
            </div>
          </div>

          {/* Rule Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold" dir="ltr">
            <select value={op1} onChange={(e) => { setOp1(e.target.value as '+' | '−' | '×' | '÷'); setRows([]); }} className="px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-black">
              <option value="+">+</option>
              <option value="−">−</option>
              <option value="×">×</option>
              <option value="÷">÷</option>
            </select>
            <input type="number" min={1} max={20} value={val1} onChange={(e) => { setVal1(Math.max(1, Number(e.target.value) || 1)); setRows([]); }} className="px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center" />
            <select value={op2} onChange={(e) => { setOp2(e.target.value as 'none' | '+' | '−'); setRows([]); }} className="px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-black">
              <option value="none">{isAr ? 'خطوة ١' : '1-step'}</option>
              <option value="+">+</option>
              <option value="−">−</option>
            </select>
            <input type="number" min={0} max={20} disabled={op2 === 'none'} value={val2} onChange={(e) => { setVal2(Number(e.target.value) || 0); setRows([]); }} className="px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center disabled:opacity-40" />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span>{isAr ? 'أدخل عدداً:' : 'Input:'}</span>
            <input type="number" min={-20} max={50} value={inputNum} onChange={(e) => setInputNum(Number(e.target.value) || 0)} className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center" />
            <button type="button" onClick={() => runInput(inputNum)} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center gap-1">
              <Play className="w-3.5 h-3.5" />
              <span>{isAr ? 'تشغيل الآلة' : 'Run'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCheck();
                setRows([1, 2, 3, 4, 5].map((n) => ({ inp: n, out: evalRule(n) })));
              }}
              className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
            >
              {isAr ? 'تجربة ١–٥' : 'Fill 1–5'}
            </button>
          </div>
        </div>

        {/* Input / Output Table */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs font-bold">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-indigo-700 dark:text-indigo-300">
              {isAr ? 'جدول المدخلات والمخرجات' : 'Input / Output Table'}
            </span>
            <button type="button" onClick={() => setRows([])} className="text-rose-500 flex items-center gap-1">
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isAr ? 'مسح' : 'Clear'}</span>
            </button>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-center font-mono-num">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="py-2">{isAr ? 'المدخل (س)' : 'Input (x)'}</th>
                  <th className="py-2">{isAr ? 'المخرج (ص)' : 'Output (y)'}</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="py-6 text-slate-400">
                      {isAr ? 'اضغط "تشغيل الآلة" لتسجيل القيم واكتشاف النمط' : 'Run values to populate pattern table'}
                    </td>
                  </tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                      <td className="py-1.5 font-black text-sky-700 dark:text-sky-300">{formatNum(r.inp, numeralMode)}</td>
                      <td className="py-1.5 font-black text-emerald-700 dark:text-emerald-300">{hideResult ? '؟' : formatNum(r.out, numeralMode)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// 3. STATISTICS & CHARTS LAB (BAR, LINE, PIE, PICTOGRAPH + MEAN/MEDIAN/MODE)
const CHART_COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#EF4444'];

export const StatisticsChartsTool: React.FC<Omit<MathToolSharedProps, 'onSpawnManipulative'>> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie' | 'picto'>('bar');
  const [items, setItems] = useState<Array<{ label: string; value: number }>>([
    { label: isAr ? 'أحمد' : 'Ali', value: 8 },
    { label: isAr ? 'سارة' : 'Sara', value: 12 },
    { label: isAr ? 'عمر' : 'Omar', value: 10 },
    { label: isAr ? 'ليلى' : 'Laila', value: 10 },
  ]);

  const stats = useMemo(() => {
    const vals = items.map((i) => i.value);
    if (vals.length === 0) return { mean: 0, median: 0, mode: '-', range: 0 };
    const sum = vals.reduce((a, b) => a + b, 0);
    const mean = sum / vals.length;
    const sorted = [...vals].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    const freq: Record<number, number> = {};
    let maxF = 0;
    vals.forEach((v) => {
      freq[v] = (freq[v] || 0) + 1;
      if (freq[v] > maxF) maxF = freq[v];
    });
    const modes = Object.entries(freq)
      .filter(([, f]) => f === maxF && f > 1)
      .map(([v]) => formatNum(v, numeralMode));
    return {
      mean: Number(mean.toFixed(2)),
      median: Number(median.toFixed(2)),
      mode: modes.length > 0 ? modes.join(', ') : isAr ? 'لا يوجد' : 'None',
      range: sorted[sorted.length - 1] - sorted[0],
    };
  }, [items, isAr, numeralMode]);

  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const totalVal = Math.max(1, items.reduce((s, i) => s + i.value, 0));

  const stampChart = () => {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 290;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, 480, 290, 20);
    ctx.fill();
    ctx.strokeStyle = '#0EA5E9';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 468, 278);
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAr ? 'التمثيل البياني والإحصاء' : 'Statistics Chart', 240, 34);
    const barW = Math.min(54, Math.floor(340 / Math.max(1, items.length)));
    const gap = 16;
    const startX = 240 - ((items.length * barW + (items.length - 1) * gap) / 2);
    items.forEach((it, idx) => {
      const h = (it.value / maxVal) * 140;
      const x = startX + idx * (barW + gap);
      const y = 210 - h;
      ctx.fillStyle = CHART_COLORS[idx % CHART_COLORS.length];
      ctx.fillRect(x, y, barW, h);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 12px Cairo, sans-serif';
      ctx.fillText(it.label, x + barW / 2, 230);
      ctx.fillText(formatNum(it.value, numeralMode), x + barW / 2, y - 6);
    });
    if (!hideResult) {
      ctx.fillStyle = '#0369A1';
      ctx.font = '700 12px Cairo, sans-serif';
      ctx.fillText(
        `${isAr ? 'المتوسط:' : 'Mean:'} ${formatNum(stats.mean, numeralMode)} | ${isAr ? 'الوسيط:' : 'Median:'} ${formatNum(stats.median, numeralMode)} | ${isAr ? 'المنوال:' : 'Mode:'} ${stats.mode}`,
        240,
        266
      );
    }
    onInsertImage(c.toDataURL('image/png'), 380, 230, 'Statistics Chart');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampChart);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'bar', ar: 'أعمدة', en: 'Bar', icon: <BarChart3 className="w-3.5 h-3.5" /> },
            { id: 'line', ar: 'خطوط', en: 'Line', icon: <TrendingUp className="w-3.5 h-3.5" /> },
            { id: 'pie', ar: 'قطاعات دائرية', en: 'Pie Chart', icon: <PieChart className="w-3.5 h-3.5" /> },
            { id: 'picto', ar: 'تمثيل بالصور ⭐', en: 'Pictograph ⭐', icon: <Sparkles className="w-3.5 h-3.5" /> },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { soundEngine.playClick(); setChartType(t.id); }}
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${chartType === t.id ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}
            >
              {t.icon}
              <span>{isAr ? t.ar : t.en}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={stampChart} className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white flex items-center gap-1">
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>{isAr ? 'إدراج للسبورة' : 'Stamp Chart'}</span>
        </button>
      </div>

      {/* Central Tendency Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-bold">
        {[
          { ar: 'المتوسط الحسابي', en: 'Mean', val: formatNum(stats.mean, numeralMode), tone: 'sky' },
          { ar: 'الوسيط', en: 'Median', val: formatNum(stats.median, numeralMode), tone: 'emerald' },
          { ar: 'المنوال', en: 'Mode', val: stats.mode, tone: 'amber' },
          { ar: 'المدى', en: 'Range', val: formatNum(stats.range, numeralMode), tone: 'violet' },
        ].map((card) => (
          <div key={card.en} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isAr ? card.ar : card.en}</div>
            <div className="text-lg font-black font-mono-num text-slate-900 dark:text-white tabular-nums">
              {hideResult ? '؟' : card.val}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-center min-h-[250px]" dir="ltr">
          {chartType === 'bar' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-[440px]">
              <line x1={38} y1={18} x2={38} y2={182} stroke="#94A3B8" strokeWidth={1.5} />
              <line x1={38} y1={182} x2={400} y2={182} stroke="#94A3B8" strokeWidth={1.5} />
              {items.map((it, idx) => {
                const slot = 340 / Math.max(1, items.length);
                const bw = Math.min(46, slot * 0.6);
                const x = 48 + idx * slot + (slot - bw) / 2;
                const h = (it.value / maxVal) * 142;
                const y = 182 - h;
                return (
                  <g key={idx}>
                    <rect x={x} y={y} width={bw} height={h} rx={6} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    <text x={x + bw / 2} y={y - 5} textAnchor="middle" className="text-[10px] font-black fill-slate-700 dark:fill-slate-200 font-mono-num">
                      {formatNum(it.value, numeralMode)}
                    </text>
                    <text x={x + bw / 2} y={198} textAnchor="middle" className="text-[10px] font-bold fill-slate-600 dark:fill-slate-300">
                      {it.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}

          {chartType === 'line' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-[440px]">
              <line x1={38} y1={18} x2={38} y2={182} stroke="#94A3B8" strokeWidth={1.5} />
              <line x1={38} y1={182} x2={400} y2={182} stroke="#94A3B8" strokeWidth={1.5} />
              {items.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth={3}
                  points={items
                    .map((it, idx) => {
                      const slot = 330 / Math.max(1, items.length - 1);
                      const x = 55 + idx * slot;
                      const y = 182 - (it.value / maxVal) * 142;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              )}
              {items.map((it, idx) => {
                const slot = items.length > 1 ? 330 / (items.length - 1) : 0;
                const x = items.length > 1 ? 55 + idx * slot : 210;
                const y = 182 - (it.value / maxVal) * 142;
                return (
                  <g key={idx}>
                    <circle cx={x} cy={y} r={5.5} fill={CHART_COLORS[idx % CHART_COLORS.length]} stroke="#FFF" strokeWidth={1.5} />
                    <text x={x} y={y - 9} textAnchor="middle" className="text-[10px] font-black fill-slate-700 dark:fill-slate-200 font-mono-num">{formatNum(it.value, numeralMode)}</text>
                    <text x={x} y={198} textAnchor="middle" className="text-[10px] font-bold fill-slate-600 dark:fill-slate-300">{it.label}</text>
                  </g>
                );
              })}
            </svg>
          )}

          {chartType === 'pie' && (() => {
            let acc = 0;
            return (
              <div className="flex flex-wrap items-center justify-center gap-5">
                <svg width={180} height={180} viewBox="0 0 120 120">
                  {items.map((it, idx) => {
                    const frac = it.value / totalVal;
                    const startA = acc * Math.PI * 2 - Math.PI / 2;
                    acc += frac;
                    const endA = acc * Math.PI * 2 - Math.PI / 2;
                    if (frac >= 0.999) {
                      return <circle key={idx} cx={60} cy={60} r={52} fill={CHART_COLORS[idx % CHART_COLORS.length]} />;
                    }
                    const large = frac > 0.5 ? 1 : 0;
                    const x1 = 60 + 52 * Math.cos(startA);
                    const y1 = 60 + 52 * Math.sin(startA);
                    const x2 = 60 + 52 * Math.cos(endA);
                    const y2 = 60 + 52 * Math.sin(endA);
                    return (
                      <path
                        key={idx}
                        d={`M 60 60 L ${x1} ${y1} A 52 52 0 ${large} 1 ${x2} ${y2} Z`}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        stroke="#FFFFFF"
                        strokeWidth={1.5}
                      />
                    );
                  })}
                </svg>
                <div className="space-y-1.5 text-xs font-bold">
                  {items.map((it, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                      <span>{it.label}:</span>
                      <span className="font-mono-num">{formatNum(Math.round((it.value / totalVal) * 100), numeralMode)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {chartType === 'picto' && (
            <div className="w-full space-y-2 text-xs font-bold">
              <div className="text-[11px] text-slate-500">{isAr ? 'كل نجمة ⭐ تمثل وحدة واحدة (أو ٢ عند القيم الكبيرة)' : 'Each ⭐ represents 1 unit'}</div>
              {items.map((it, idx) => {
                const count = Math.min(20, Math.max(0, Math.round(it.value)));
                return (
                  <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <span className="w-20 font-extrabold truncate">{it.label}</span>
                    <div className="flex-1 text-base tracking-widest">{'⭐'.repeat(count)}</div>
                    <span className="font-mono-num">{formatNum(it.value, numeralMode)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs font-bold">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-sky-700 dark:text-sky-300">{isAr ? 'جدول البيانات' : 'Dataset'}</span>
            <button
              type="button"
              onClick={() => items.length < 6 && setItems((p) => [...p, { label: `${isAr ? 'عنصر' : 'Item'} ${p.length + 1}`, value: 5 }])}
              className="px-2.5 py-1 rounded-xl bg-sky-600 text-white flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة' : 'Add'}</span>
            </button>
          </div>
          <div className="space-y-1.5">
            {items.map((it, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={it.label}
                  onChange={(e) => setItems((p) => p.map((r, j) => (j === idx ? { ...r, label: e.target.value } : r)))}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={it.value}
                  onChange={(e) => setItems((p) => p.map((r, j) => (j === idx ? { ...r, value: Math.max(0, Number(e.target.value) || 0) } : r)))}
                  className="w-16 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center"
                />
                {items.length > 2 && (
                  <button type="button" onClick={() => setItems((p) => p.filter((_, j) => j !== idx))} className="p-1.5 text-rose-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// 4. PROBABILITY LAB (CUSTOM SPINNER, DICE, COIN & BULK TRIALS)
const SPINNER_PALETTE = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#EF4444', '#14B8A6', '#6366F1'];

export const ProbabilityLabTool: React.FC<Omit<MathToolSharedProps, 'onSpawnManipulative'>> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [mode, setMode] = useState<'spinner' | 'dice' | 'coin'>('spinner');
  const [sectors, setSectors] = useState(4);
  const [spinDeg, setSpinDeg] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<string>('-');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [diceCount, setDiceCount] = useState<1 | 2>(1);

  const outcomes = useMemo(() => {
    if (mode === 'spinner') {
      return Array.from({ length: sectors }).map((_, i) => String(i + 1));
    }
    if (mode === 'coin') {
      return [isAr ? 'صورة' : 'Heads', isAr ? 'كتابة' : 'Tails'];
    }
    if (diceCount === 1) return ['1', '2', '3', '4', '5', '6'];
    return ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  }, [mode, sectors, diceCount, isAr]);

  const totalTrials = Object.values(counts).reduce((a, b) => a + b, 0);

  const runTrials = (n: number) => {
    soundEngine.playClick();
    const next = { ...counts };
    let last = '';
    for (let k = 0; k < n; k++) {
      if (mode === 'spinner') {
        const idx = Math.floor(Math.random() * sectors);
        last = String(idx + 1);
        if (k === n - 1) {
          const slice = 360 / sectors;
          const targetAngle = 360 - (idx * slice + slice / 2);
          setSpinDeg((d) => d + 720 + ((targetAngle - (d % 360) + 360) % 360));
        }
      } else if (mode === 'coin') {
        last = Math.random() < 0.5 ? (isAr ? 'صورة' : 'Heads') : isAr ? 'كتابة' : 'Tails';
      } else if (diceCount === 1) {
        last = String(1 + Math.floor(Math.random() * 6));
      } else {
        const d1 = 1 + Math.floor(Math.random() * 6);
        const d2 = 1 + Math.floor(Math.random() * 6);
        last = String(d1 + d2);
      }
      next[last] = (next[last] || 0) + 1;
    }
    setLastOutcome(last);
    setCounts(next);
  };

  const getTheoreticalPct = (key: string) => {
    if (mode === 'spinner') return (100 / sectors).toFixed(1);
    if (mode === 'coin') return '50.0';
    if (diceCount === 1) return (100 / 6).toFixed(1);
    const sum = Number(key);
    const ways = Math.max(0, 6 - Math.abs(7 - sum));
    return ((ways / 36) * 100).toFixed(1);
  };

  const stampProb = () => {
    const c = document.createElement('canvas');
    c.width = 460;
    c.height = 240;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, 460, 240, 22);
    ctx.fill();
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 448, 228);
    ctx.fillStyle = '#9D174D';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAr ? `نتائج مختبر الاحتمالات (${formatNum(totalTrials, numeralMode)} تجربة)` : `Probability Results (${totalTrials} trials)`, 230, 36);
    outcomes.slice(0, 8).forEach((o, i) => {
      const cnt = counts[o] || 0;
      const pct = totalTrials > 0 ? ((cnt / totalTrials) * 100).toFixed(1) : '0';
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 13px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(`${o}: ${formatNum(cnt, numeralMode)} (${formatNum(pct, numeralMode)}%)`, 230, 68 + i * 20);
    });
    onInsertImage(c.toDataURL('image/png'), 360, 190, 'Probability');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampProb);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => { setMode('spinner'); setCounts({}); setLastOutcome('-'); }} className={`px-3 py-1.5 rounded-xl border ${mode === 'spinner' ? 'bg-pink-600 text-white border-pink-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            🎯 {isAr ? 'القرص الدوار' : 'Spinner'}
          </button>
          <button type="button" onClick={() => { setMode('dice'); setCounts({}); setLastOutcome('-'); }} className={`px-3 py-1.5 rounded-xl border ${mode === 'dice' ? 'bg-pink-600 text-white border-pink-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            🎲 {isAr ? 'النرد' : 'Dice'}
          </button>
          <button type="button" onClick={() => { setMode('coin'); setCounts({}); setLastOutcome('-'); }} className={`px-3 py-1.5 rounded-xl border ${mode === 'coin' ? 'bg-pink-600 text-white border-pink-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            🪙 {isAr ? 'العملة المعدنية' : 'Coin'}
          </button>
        </div>
        <button type="button" onClick={stampProb} className="px-3.5 py-1.5 rounded-xl bg-pink-600 text-white flex items-center gap-1">
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>{isAr ? 'إدراج للسبورة' : 'Stamp Results'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col items-center justify-center gap-4">
          {mode === 'spinner' && (
            <>
              <div className="relative w-48 h-48 flex items-center justify-center">
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 text-xl">🔻</div>
                <svg
                  width={185}
                  height={185}
                  viewBox="0 0 120 120"
                  style={{ transform: `rotate(${spinDeg}deg)`, transition: 'transform 650ms cubic-bezier(0.2, 0.8, 0.2, 1)' }}
                >
                  {Array.from({ length: sectors }).map((_, i) => {
                    const a0 = ((i * 2 * Math.PI) / sectors) - Math.PI / 2;
                    const a1 = (((i + 1) * 2 * Math.PI) / sectors) - Math.PI / 2;
                    const x1 = 60 + 54 * Math.cos(a0);
                    const y1 = 60 + 54 * Math.sin(a0);
                    const x2 = 60 + 54 * Math.cos(a1);
                    const y2 = 60 + 54 * Math.sin(a1);
                    const mid = (a0 + a1) / 2;
                    const tx = 60 + 34 * Math.cos(mid);
                    const ty = 60 + 34 * Math.sin(mid);
                    return (
                      <g key={i}>
                        <path
                          d={`M 60 60 L ${x1} ${y1} A 54 54 0 ${sectors === 1 ? 1 : 0} 1 ${x2} ${y2} Z`}
                          fill={SPINNER_PALETTE[i % SPINNER_PALETTE.length]}
                          stroke="#FFF"
                          strokeWidth={1.8}
                        />
                        <text x={tx} y={ty + 4} textAnchor="middle" className="text-[11px] font-black fill-white font-mono-num">
                          {formatNum(i + 1, numeralMode)}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx={60} cy={60} r={8} fill="#0F172A" stroke="#FFF" strokeWidth={2} />
                </svg>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold">
                <span>{isAr ? 'عدد القطاعات:' : 'Sectors:'}</span>
                <input type="range" min={2} max={8} value={sectors} onChange={(e) => { setSectors(Number(e.target.value)); setCounts({}); }} className="accent-pink-600" />
                <span className="font-mono-num">{formatNum(sectors, numeralMode)}</span>
              </label>
            </>
          )}

          {mode === 'dice' && (
            <div className="space-y-3 text-center">
              <div className="flex justify-center gap-2 text-xs font-bold">
                <button type="button" onClick={() => { setDiceCount(1); setCounts({}); }} className={`px-3 py-1 rounded-xl border ${diceCount === 1 ? 'bg-pink-600 text-white' : 'bg-slate-50 dark:bg-slate-800'}`}>
                  {isAr ? 'نرد واحد' : '1 Die'}
                </button>
                <button type="button" onClick={() => { setDiceCount(2); setCounts({}); }} className={`px-3 py-1 rounded-xl border ${diceCount === 2 ? 'bg-pink-600 text-white' : 'bg-slate-50 dark:bg-slate-800'}`}>
                  {isAr ? 'حجرا نرد (المجموع)' : '2 Dice (Sum)'}
                </button>
              </div>
              <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-rose-500 to-pink-600 text-white font-mono-num font-black text-4xl flex items-center justify-center shadow-xl">
                {formatNum(lastOutcome, numeralMode)}
              </div>
            </div>
          )}

          {mode === 'coin' && (
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 border-4 border-amber-700 text-amber-950 font-black text-xl flex items-center justify-center shadow-xl">
              {lastOutcome}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-2 text-xs font-extrabold">
            <button type="button" onClick={() => runTrials(1)} className="px-3.5 py-2 rounded-xl bg-pink-600 text-white">
              {isAr ? 'تجربة ×١' : 'Run ×1'}
            </button>
            <button type="button" onClick={() => runTrials(10)} className="px-3 py-2 rounded-xl bg-indigo-600 text-white">
              {isAr ? 'محاكاة ×١٠' : 'Sim ×10'}
            </button>
            <button type="button" onClick={() => runTrials(50)} className="px-3 py-2 rounded-xl bg-emerald-600 text-white">
              {isAr ? 'سريع ×٥٠' : 'Sim ×50'}
            </button>
            <button type="button" onClick={() => { setCounts({}); setLastOutcome('-'); }} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs font-bold">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-pink-700 dark:text-pink-300">{isAr ? 'التكرار والاحتمالات' : 'Frequency & Probabilities'}</span>
            <span className="font-mono-num">{isAr ? 'إجمالي المحاولات:' : 'Trials:'} {formatNum(totalTrials, numeralMode)}</span>
          </div>
          <div className="space-y-1.5 max-h-[260px] overflow-y-auto">
            {outcomes.map((o, idx) => {
              const cnt = counts[o] || 0;
              const expPct = totalTrials > 0 ? ((cnt / totalTrials) * 100).toFixed(1) : '0.0';
              return (
                <div key={o} className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
                  <div className="flex items-center justify-between font-mono-num">
                    <span className="font-black">{o}</span>
                    <span>
                      {formatNum(cnt, numeralMode)} ({formatNum(expPct, numeralMode)}%) ·{' '}
                      <span className="text-slate-500">{isAr ? 'النظري:' : 'Theory:'} {hideResult ? '؟' : `${formatNum(getTheoreticalPct(o), numeralMode)}%`}</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${totalTrials > 0 ? (cnt / totalTrials) * 100 : 0}%`,
                        backgroundColor: SPINNER_PALETTE[idx % SPINNER_PALETTE.length],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. INTERACTIVE GEOBOARD (RUBBER BANDS, AREA, PERIMETER & SHAPE CLASSIFIER)
export const GeoboardTool: React.FC<Omit<MathToolSharedProps, 'onSpawnManipulative'>> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [gridN, setGridN] = useState<6 | 8>(6);
  const [bandColor, setBandColor] = useState('#0284C7');
  const [verts, setVerts] = useState<Array<{ x: number; y: number }>>([
    { x: 1, y: 1 },
    { x: 4, y: 1 },
    { x: 4, y: 3 },
    { x: 1, y: 3 },
  ]);

  const size = 320;
  const pad = 28;
  const step = (size - pad * 2) / (gridN - 1);

  const metrics = useMemo(() => {
    const n = verts.length;
    if (n < 2) return { area: 0, perimeter: 0, shapeAr: 'نقطة / غير مكتمل', shapeEn: 'Incomplete' };
    let perim = 0;
    const edgeLens: number[] = [];
    const loopCount = n >= 3 ? n : n - 1;
    for (let i = 0; i < loopCount; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % n];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      perim += d;
      edgeLens.push(d);
    }
    let area = 0;
    if (n >= 3) {
      for (let i = 0; i < n; i++) {
        const a = verts[i];
        const b = verts[(i + 1) % n];
        area += a.x * b.y - b.x * a.y;
      }
      area = Math.abs(area) / 2;
    }

    let shapeAr = `مضلع (${formatNum(n, numeralMode)} أضلاع)`;
    let shapeEn = `${n}-gon Polygon`;
    if (n === 2) {
      shapeAr = 'قطعة مستقيمة';
      shapeEn = 'Line Segment';
    } else if (n === 3) {
      const eps = 0.01;
      const [s0, s1, s2] = [...edgeLens].sort((a, b) => a - b);
      const isRight = Math.abs(s0 * s0 + s1 * s1 - s2 * s2) < eps;
      const isIso = Math.abs(s0 - s1) < eps || Math.abs(s1 - s2) < eps;
      if (isRight) {
        shapeAr = isIso ? 'مثلث قائم متساوي الساقين' : 'مثلث قائم الزاوية';
        shapeEn = isIso ? 'Right Isosceles Triangle' : 'Right Triangle';
      } else if (isIso) {
        shapeAr = 'مثلث متساوي الساقين';
        shapeEn = 'Isosceles Triangle';
      } else {
        shapeAr = 'مثلث مختلف الأضلاع';
        shapeEn = 'Scalene Triangle';
      }
    } else if (n === 4) {
      const eps = 0.01;
      const allEq = edgeLens.every((l) => Math.abs(l - edgeLens[0]) < eps);
      const diag1 = Math.hypot(verts[2].x - verts[0].x, verts[2].y - verts[0].y);
      const diag2 = Math.hypot(verts[3].x - verts[1].x, verts[3].y - verts[1].y);
      const oppEq = Math.abs(edgeLens[0] - edgeLens[2]) < eps && Math.abs(edgeLens[1] - edgeLens[3]) < eps;
      if (allEq && Math.abs(diag1 - diag2) < eps) {
        shapeAr = 'مربع';
        shapeEn = 'Square';
      } else if (oppEq && Math.abs(diag1 - diag2) < eps) {
        shapeAr = 'مستطيل';
        shapeEn = 'Rectangle';
      } else if (allEq) {
        shapeAr = 'معين';
        shapeEn = 'Rhombus';
      } else if (oppEq) {
        shapeAr = 'متوازي أضلاع';
        shapeEn = 'Parallelogram';
      } else {
        shapeAr = 'شكل رباعي';
        shapeEn = 'Quadrilateral';
      }
    }
    return { area: Number(area.toFixed(2)), perimeter: Number(perim.toFixed(2)), shapeAr, shapeEn };
  }, [verts, numeralMode]);

  const stampGeoboard = () => {
    const c = document.createElement('canvas');
    c.width = 400;
    c.height = 400;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, 400, 400, 22);
    ctx.fill();
    ctx.strokeStyle = bandColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 388, 388);
    const pPad = 48;
    const st = (400 - pPad * 2) / (gridN - 1);
    if (verts.length >= 2) {
      ctx.fillStyle = `${bandColor}33`;
      ctx.strokeStyle = bandColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      verts.forEach((v, i) => {
        const px = pPad + v.x * st;
        const py = pPad + v.y * st;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (verts.length >= 3) {
        ctx.closePath();
        ctx.fill();
      }
      ctx.stroke();
    }
    for (let y = 0; y < gridN; y++) {
      for (let x = 0; x < gridN; x++) {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(pPad + x * st, pPad + y * st, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    onInsertImage(c.toDataURL('image/png'), 320, 320, 'Geoboard');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampGeoboard);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-between w-full gap-2 text-xs font-extrabold">
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setGridN(6)} className={`px-2.5 py-1 rounded-xl border ${gridN === 6 ? 'bg-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-800'}`}>6×6</button>
            <button type="button" onClick={() => setGridN(8)} className={`px-2.5 py-1 rounded-xl border ${gridN === 8 ? 'bg-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-800'}`}>8×8</button>
          </div>
          <div className="flex gap-1.5">
            {['#0284C7', '#E11D48', '#10B981', '#D97706', '#7C3AED'].map((hex) => (
              <button key={hex} type="button" onClick={() => setBandColor(hex)} className={`w-5 h-5 rounded-full border-2 ${bandColor === hex ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'}`} style={{ backgroundColor: hex }} />
            ))}
          </div>
        </div>

        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[320px] rounded-2xl bg-amber-50/70 dark:bg-slate-800/70 border border-amber-200 dark:border-slate-700">
          {verts.length >= 3 && (
            <polygon
              fill={`${bandColor}33`}
              stroke={bandColor}
              strokeWidth={3.5}
              strokeLinejoin="round"
              points={verts.map((v) => `${pad + v.x * step},${pad + v.y * step}`).join(' ')}
            />
          )}
          {verts.length === 2 && (
            <line
              x1={pad + verts[0].x * step}
              y1={pad + verts[0].y * step}
              x2={pad + verts[1].x * step}
              y2={pad + verts[1].y * step}
              stroke={bandColor}
              strokeWidth={3.5}
            />
          )}
          {Array.from({ length: gridN }).map((_, gy) =>
            Array.from({ length: gridN }).map((__, gx) => {
              const idx = verts.findIndex((v) => v.x === gx && v.y === gy);
              const px = pad + gx * step;
              const py = pad + gy * step;
              return (
                <circle
                  key={`${gx}-${gy}`}
                  cx={px}
                  cy={py}
                  r={idx >= 0 ? 7 : 5}
                  onClick={() => {
                    soundEngine.playClick();
                    setVerts((prev) =>
                      idx >= 0 ? prev.filter((_, i) => i !== idx) : [...prev, { x: gx, y: gy }]
                    );
                  }}
                  className="cursor-pointer transition-all"
                  fill={idx >= 0 ? bandColor : '#64748B'}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
              );
            })
          )}
        </svg>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs font-bold">
        <div className="text-sm font-extrabold text-sky-700 dark:text-sky-300">
          {isAr ? 'لوحة الهندسة المطاطية — القياسات التلقائية' : 'Geoboard — Live Area & Classification'}
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
            <div className="text-[10px] text-slate-500">{isAr ? 'المساحة' : 'Area'}</div>
            <div className="text-lg font-black font-mono-num">{hideResult ? '؟' : formatNum(metrics.area, numeralMode)}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
            <div className="text-[10px] text-slate-500">{isAr ? 'المحيط' : 'Perimeter'}</div>
            <div className="text-lg font-black font-mono-num">{hideResult ? '؟' : formatNum(metrics.perimeter, numeralMode)}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
            <div className="text-[10px] text-slate-500">{isAr ? 'الرؤوس' : 'Vertices'}</div>
            <div className="text-lg font-black font-mono-num">{formatNum(verts.length, numeralMode)}</div>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
          {isAr ? 'تصنيف الشكل:' : 'Shape Classification:'} <strong>{hideResult ? '؟' : isAr ? metrics.shapeAr : metrics.shapeEn}</strong>
        </div>
        <div className="space-y-1.5">
          <div className="text-[11px] text-slate-500">{isAr ? 'أشكال جاهزة:' : 'Quick Shape Presets:'}</div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setVerts([{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 4 }, { x: 1, y: 4 }])} className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">{isAr ? 'مربع' : 'Square'}</button>
            <button type="button" onClick={() => setVerts([{ x: 1, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 3 }, { x: 1, y: 3 }])} className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">{isAr ? 'مستطيل' : 'Rectangle'}</button>
            <button type="button" onClick={() => setVerts([{ x: 1, y: 4 }, { x: 4, y: 4 }, { x: 1, y: 1 }])} className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">{isAr ? 'مثلث قائم' : 'Right Triangle'}</button>
            <button type="button" onClick={() => setVerts([{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 4, y: 4 }, { x: 1, y: 4 }])} className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">{isAr ? 'متوازي أضلاع' : 'Parallelogram'}</button>
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={() => setVerts([])} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">{isAr ? 'مسح' : 'Clear'}</button>
          <button type="button" onClick={stampGeoboard} className="ms-auto px-4 py-2 rounded-xl bg-sky-600 text-white font-extrabold flex items-center gap-1">
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{isAr ? 'إدراج للسبورة' : 'Stamp Geoboard'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// 6. FACTORS, MULTIPLES, PRIMES & GCF/LCM LAB (1-100 GRID)
function isPrimeNum(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

function gcdNum(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export const FactorsMultiplesTool: React.FC<Omit<MathToolSharedProps, 'onSpawnManipulative'>> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [compareMode, setCompareMode] = useState(false);
  const [numA, setNumA] = useState(12);
  const [numB, setNumB] = useState(18);
  const [showPrimes, setShowPrimes] = useState(false);

  const factorsA = useMemo(() => Array.from({ length: numA }).map((_, i) => i + 1).filter((k) => numA % k === 0), [numA]);
  const factorsB = useMemo(() => Array.from({ length: numB }).map((_, i) => i + 1).filter((k) => numB % k === 0), [numB]);
  const gcf = gcdNum(numA, numB);
  const lcm = (numA * numB) / gcf;

  const stampFactors = () => {
    const c = document.createElement('canvas');
    c.width = 460;
    c.height = 190;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, 460, 190, 22);
    ctx.fill();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 448, 178);
    ctx.fillStyle = '#065F46';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    if (compareMode) {
      ctx.fillText(`${formatNum(numA, numeralMode)} & ${formatNum(numB, numeralMode)}`, 230, 42);
      ctx.fillStyle = '#0F172A';
      ctx.font = '800 22px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(
        `${isAr ? 'ع.م.أ (GCF):' : 'GCF:'} ${hideResult ? '؟' : formatNum(gcf, numeralMode)}  |  ${isAr ? 'م.م.أ (LCM):' : 'LCM:'} ${hideResult ? '؟' : formatNum(lcm, numeralMode)}`,
        230,
        112
      );
    } else {
      ctx.fillText(`${isAr ? 'عوامل ومضاعفات العدد' : 'Factors & Multiples of'} ${formatNum(numA, numeralMode)}`, 230, 42);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 16px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(
        `${isAr ? 'القواسم:' : 'Factors:'} ${hideResult ? '؟' : factorsA.map((f) => formatNum(f, numeralMode)).join(', ')}`,
        230,
        104
      );
    }
    onInsertImage(c.toDataURL('image/png'), 370, 152, 'Factors');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampFactors);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setCompareMode(false)} className={`px-3 py-1.5 rounded-xl border ${!compareMode ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            {isAr ? 'عدد واحد (القواسم والمضاعفات)' : 'Single Number'}
          </button>
          <button type="button" onClick={() => setCompareMode(true)} className={`px-3 py-1.5 rounded-xl border ${compareMode ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            {isAr ? 'عددان (ع.م.أ و م.م.أ)' : 'Two Numbers (GCF & LCM)'}
          </button>
          <button type="button" onClick={() => setShowPrimes((v) => !v)} className={`px-3 py-1.5 rounded-xl border ${showPrimes ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            {isAr ? 'تظليل الأعداد الأولية' : 'Highlight Primes'}
          </button>
        </div>
        <button type="button" onClick={stampFactors} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white flex items-center gap-1">
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>{isAr ? 'إدراج للسبورة' : 'Stamp'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
          <div className="grid grid-cols-10 gap-1 text-center font-mono-num text-[11px] font-bold" dir="ltr">
            {Array.from({ length: 100 }).map((_, idx) => {
              const n = idx + 1;
              const isFactorA = numA % n === 0;
              const isMultA = n % numA === 0;
              const isCommonF = compareMode && isFactorA && numB % n === 0;
              const isCommonM = compareMode && isMultA && n % numB === 0;
              const isPr = showPrimes && isPrimeNum(n);
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setNumA(n);
                  }}
                  className={`py-1.5 rounded-lg border transition-colors ${
                    n === numA
                      ? 'bg-indigo-600 text-white border-indigo-800 font-black'
                      : isCommonF || isCommonM
                      ? 'bg-violet-600 text-white border-violet-800'
                      : isFactorA && !hideResult
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : isMultA && !hideResult
                      ? 'bg-sky-500 text-white border-sky-600'
                      : isPr && !hideResult
                      ? 'bg-amber-200 dark:bg-amber-700/60 text-amber-950 dark:text-amber-100 border-amber-400'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {formatNum(n, numeralMode)}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] font-bold pt-1">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-indigo-600" />{isAr ? 'العدد المختار' : 'Selected'}</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500" />{isAr ? 'العوامل (القواسم)' : 'Factors'}</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-sky-500" />{isAr ? 'المضاعفات' : 'Multiples'}</span>
            {compareMode && <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-violet-600" />{isAr ? 'مشترك' : 'Common'}</span>}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs font-bold">
          <div className="flex items-center gap-2">
            <label className="flex-1">
              <span>{isAr ? 'العدد A:' : 'Number A:'}</span>
              <input type="number" min={1} max={100} value={numA} onChange={(e) => setNumA(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} className="mt-1 w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
            </label>
            {compareMode && (
              <label className="flex-1">
                <span>{isAr ? 'العدد B:' : 'Number B:'}</span>
                <input type="number" min={1} max={100} value={numB} onChange={(e) => setNumB(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} className="mt-1 w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
            )}
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
            <div>
              {isAr ? 'التصنيف:' : 'Type:'}{' '}
              <strong>
                {hideResult
                  ? '؟'
                  : numA === 1
                  ? isAr ? '١ (ليس أولياً ولا مؤلفاً)' : 'Unit (1)'
                  : isPrimeNum(numA)
                  ? isAr ? 'عدد أولي ⭐' : 'Prime ⭐'
                  : isAr ? 'عدد غير أولي (مؤلف)' : 'Composite'}
              </strong>
            </div>
            <div>
              {isAr ? 'قواسم العدد:' : 'Factors:'}{' '}
              <span className="font-mono-num">{hideResult ? '؟' : factorsA.map((f) => formatNum(f, numeralMode)).join(', ')}</span>
            </div>
          </div>

          {compareMode && (
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-1.5 font-mono-num">
              <div>{isAr ? 'العوامل المشتركة:' : 'Common Factors:'} {hideResult ? '؟' : factorsA.filter((f) => factorsB.includes(f)).map((f) => formatNum(f, numeralMode)).join(', ')}</div>
              <div>{isAr ? 'العامل المشترك الأكبر (ع.م.أ):' : 'GCF:'} <strong>{hideResult ? '؟' : formatNum(gcf, numeralMode)}</strong></div>
              <div>{isAr ? 'المضاعف المشترك الأصغر (م.م.أ):' : 'LCM:'} <strong>{hideResult ? '؟' : formatNum(lcm, numeralMode)}</strong></div>
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1.5">
            <div className="font-extrabold">{isAr ? 'اختبار قابلية القسمة للعدد A:' : 'Divisibility Rules for A:'}</div>
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {[2, 3, 4, 5, 6, 9, 10].map((d) => {
                const ok = numA % d === 0;
                return (
                  <span
                    key={d}
                    className={`px-2 py-1 rounded-lg border font-mono-num text-[11px] ${
                      hideResult
                        ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        : ok
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    ÷{formatNum(d, numeralMode)} {hideResult ? '؟' : ok ? '✓' : '✗'}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
