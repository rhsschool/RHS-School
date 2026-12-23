import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  X,
  GripVertical,
  Delete,
  CornerDownLeft,
  Settings2,
  Lock,
  Unlock,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { formatNum, NumeralMode } from '../utils/numerals';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { isInteractiveTarget } from '../hooks/useFloatingDrag';
import { TeacherTool3DModal } from './teacherTools/TeacherTool3DViewer';

interface ScientificCalculatorProps {
  visible: boolean;
  onClose: () => void;
  numeralMode: NumeralMode;
  language: Language;
  onInsertResult: (text: string) => void;
}

const CALC_STORAGE_KEY = 'rhs_calc_widget_v1';
const CALC_ACCENTS: Record<string, string> = {
  sky: '#0284C7',
  emerald: '#059669',
  violet: '#7C3AED',
  amber: '#D97706',
  rose: '#E11D48',
};

interface PersistedCalcPrefs {
  pos?: { x: number; y: number };
  width?: number;
  degMode?: boolean;
  opacity?: number;
  accent?: string;
  locked?: boolean;
  minimized?: boolean;
  numeralOverride?: NumeralMode | null;
}

function loadCalcPrefs(): PersistedCalcPrefs {
  try {
    const raw = window.localStorage.getItem(CALC_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedCalcPrefs) : {};
  } catch {
    return {};
  }
}

export const ScientificCalculator: React.FC<ScientificCalculatorProps> = ({
  visible,
  onClose,
  numeralMode,
  language,
  onInsertResult,
}) => {
  const isAr = language === 'ar';
  const initRef = useRef<PersistedCalcPrefs | null>(null);
  if (initRef.current === null) initRef.current = loadCalcPrefs();
  const init = initRef.current;

  const [pos, setPos] = useState(init.pos ?? { x: 80, y: 90 });
  const [width, setWidth] = useState(init.width ?? 316);
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [degMode, setDegMode] = useState(init.degMode ?? true);
  const [opacity, setOpacity] = useState(init.opacity ?? 0.96);
  const [accent, setAccent] = useState(init.accent ?? 'sky');
  const [locked, setLocked] = useState(Boolean(init.locked));
  const [minimized, setMinimized] = useState(Boolean(init.minimized));
  const [numeralOverride, setNumeralOverride] = useState<NumeralMode | null>(init.numeralOverride ?? null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [show3d, setShow3d] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const effectiveNumMode: NumeralMode = numeralOverride ?? numeralMode;
  const accentHex = CALC_ACCENTS[accent] || CALC_ACCENTS.sky;

  const exprRef = React.useRef(expr);
  const resultRef = React.useRef(result);
  exprRef.current = expr;
  resultRef.current = result;

  useEffect(() => {
    try {
      const payload: PersistedCalcPrefs = {
        pos,
        width,
        degMode,
        opacity,
        accent,
        locked,
        minimized,
        numeralOverride,
      };
      window.localStorage.setItem(CALC_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [pos, width, degMode, opacity, accent, locked, minimized, numeralOverride]);

  const evaluate = React.useCallback(
    (inputExpr: string) => {
      try {
        const toRad = (v: number) => (degMode ? (v * Math.PI) / 180 : v);
        const safeScope = {
          sin: (x: number) => Math.sin(toRad(x)),
          cos: (x: number) => Math.cos(toRad(x)),
          tan: (x: number) => Math.tan(toRad(x)),
          sqrt: Math.sqrt,
          cbrt: Math.cbrt,
          log: Math.log10,
          ln: Math.log,
          abs: Math.abs,
          PI: Math.PI,
          E: Math.E,
          e: Math.E,
        };
        const normalized = inputExpr
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/−/g, '-')
          .replace(/π/g, 'PI')
          .replace(/\^/g, '**')
          .replace(/√\(/g, 'sqrt(')
          .replace(/∛\(/g, 'cbrt(')
          .replace(/(\d+(?:\.\d+)?|\))\s*%/g, '($1/100)')
          .replace(/(\d|\)|PI)\s*\(/g, '$1*(')
          .replace(/\)\s*(\d|PI|sin|cos|tan|sqrt|cbrt|log|ln|abs)/g, ')*$1')
          .replace(/(\d)\s*(PI|sin|cos|tan|sqrt|cbrt|log|ln|abs)\b/g, '$1*$2')
          .replace(/(\d|\))\s*e\b(?![+\-]?\d)/g, '$1*e');

        if (/[^0-9+\-*/().,%PIE a-zA-Z]/.test(normalized)) {
          setResult('Error');
          return;
        }

        const fn = new Function(...Object.keys(safeScope), `"use strict"; return (${normalized});`);
        const val = fn(...Object.values(safeScope));
        if (typeof val === 'number' && Number.isFinite(val)) {
          const rounded = Math.round(val * 1e10) / 1e10;
          const str = String(rounded);
          setResult(str);
          setHistory((prev) => [`${inputExpr} = ${str}`, ...prev.slice(0, 5)]);
        } else {
          setResult('Error');
        }
      } catch {
        setResult('Error');
      }
    },
    [degMode]
  );

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (/^[0-9.()^%]$/.test(e.key)) {
        e.preventDefault();
        setExpr((p) => p + e.key);
      } else if (e.key === '+' || e.key === '-') {
        e.preventDefault();
        setExpr((p) => p + (e.key === '-' ? '−' : '+'));
      } else if (e.key === '*' || e.key === '/') {
        e.preventDefault();
        setExpr((p) => p + (e.key === '*' ? '×' : '÷'));
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        soundEngine.playClick();
        evaluate(exprRef.current || resultRef.current);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setExpr((p) => p.slice(0, -1));
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, evaluate, onClose]);

  if (!visible) return null;

  const startDrag = (e: React.PointerEvent) => {
    if (locked || isInteractiveTarget(e.target)) return;
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = pos.x;
    const origY = pos.y;
    let moved = false;
    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 3) return;
      moved = true;
      setPos({
        x: Math.max(8, Math.min(window.innerWidth - 180, origX + ev.clientX - startX)),
        y: Math.max(8, Math.min(window.innerHeight - 60, origY + ev.clientY - startY)),
      });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startResize = (e: React.PointerEvent) => {
    if (locked) return;
    e.stopPropagation();
    const sx = e.clientX;
    const origW = width;
    const onMove = (ev: PointerEvent) => {
      setWidth(Math.max(270, Math.min(500, Math.round(origW + (ev.clientX - sx)))));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const append = (token: string) => {
    soundEngine.playClick();
    setExpr((prev) => prev + (token === '1/' ? '1÷' : token));
  };

  const keys = [
    ['sin(', 'cos(', 'tan(', 'log(', 'ln('],
    ['√(', '∛(', '^2', '^', 'π'],
    ['(', ')', 'e', '1/', '%'],
    ['7', '8', '9', '÷', 'C'],
    ['4', '5', '6', '×', '+'],
    ['1', '2', '3', '−', '='],
  ];

  const safeLeft = typeof window !== 'undefined' ? Math.max(8, Math.min(pos.x, window.innerWidth - 180)) : pos.x;
  const safeTop = typeof window !== 'undefined' ? Math.max(8, Math.min(pos.y, window.innerHeight - 60)) : pos.y;

  return (
    <div
      style={{
        left: safeLeft,
        top: safeTop,
        width: minimized ? 250 : width,
        opacity,
        borderColor: accentHex,
        zIndex: 45,
      }}
      onPointerDown={(e) => {
        if (!isInteractiveTarget(e.target)) {
          startDrag(e);
        } else {
          e.stopPropagation();
        }
      }}
      className={`fixed max-w-[calc(100vw-16px)] rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl border-2 overflow-hidden select-none touch-none ${
        locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
      }`}
      dir="ltr"
    >
      {/* Header */}
      <div
        onPointerDown={startDrag}
        style={{ backgroundColor: `${accentHex}18` }}
        className="flex items-center justify-between px-2.5 py-2 border-b border-slate-200 dark:border-slate-700 touch-none"
      >
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 min-w-0">
          {!locked && <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className="truncate">
            {minimized ? formatNum(result, effectiveNumMode) : isAr ? 'الآلة الحاسبة' : 'Scientific Calc'}
          </span>
        </div>
        <div className="flex items-center gap-0.5 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShow3d((v) => !v);
            }}
            className={`px-1.5 py-0.5 rounded text-[10px] font-black flex items-center gap-0.5 border ${
              show3d
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white/80 dark:bg-slate-800 text-sky-700 dark:text-sky-300 border-slate-200 dark:border-slate-700'
            }`}
            title={isAr ? 'معاينة الآلة الحاسبة 3D' : 'Inspect Calculator in 3D'}
          >
            <Box className="w-3 h-3" />
            <span>3D</span>
          </button>
          <button
            type="button"
            onClick={() => setDegMode((d) => !d)}
            className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/80 dark:bg-slate-800 text-sky-700 dark:text-sky-300 border border-slate-200 dark:border-slate-700"
          >
            {degMode ? 'DEG' : 'RAD'}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className={`p-1 rounded-lg ${settingsOpen ? 'bg-slate-800 text-white' : 'hover:bg-white/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
            title={isAr ? 'إعدادات الآلة' : 'Calculator Settings'}
          >
            <Settings2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setLocked((l) => !l)}
            className={`p-1 rounded-lg ${locked ? 'bg-amber-500 text-slate-950' : 'hover:bg-white/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
            title={locked ? (isAr ? 'فك القفل' : 'Unlock') : isAr ? 'قفل الموضع' : 'Lock'}
          >
            {locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setMinimized((m) => !m)}
            className="p-1 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title={minimized ? (isAr ? 'توسيع' : 'Expand') : isAr ? 'تصغير' : 'Minimize'}
          >
            {minimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-1 rounded-lg hover:bg-rose-100 text-rose-500 cursor-pointer"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="relative">
          {settingsOpen && (
            <div
              dir={isAr ? 'rtl' : 'ltr'}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-2.5 bg-slate-50 dark:bg-slate-800/95 border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span>{isAr ? 'اللون' : 'Accent'}</span>
                <div className="flex items-center gap-1.5">
                  {Object.entries(CALC_ACCENTS).map(([id, hex]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setAccent(id)}
                      style={{ backgroundColor: hex }}
                      className={`w-4 h-4 rounded-full border-2 ${accent === id ? 'border-slate-900 dark:border-white scale-125' : 'border-transparent'}`}
                    />
                  ))}
                </div>
              </div>
              <label className="block space-y-0.5">
                <div className="flex justify-between">
                  <span>{isAr ? 'الشفافية' : 'Opacity'}</span>
                  <span className="font-mono-num">{Math.round(opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={1}
                  step={0.05}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setNumeralOverride(effectiveNumMode === 'eastern' ? 'western' : 'eastern')}
                  className="flex-1 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] font-black font-mono-num"
                >
                  {effectiveNumMode === 'eastern' ? '١٢٣ ← 123' : '123 ← ١٢٣'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setWidth(316);
                    setOpacity(0.96);
                    setAccent('sky');
                    setNumeralOverride(null);
                    setLocked(false);
                    setPos({ x: 80, y: 90 });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[10px] font-black"
                >
                  {isAr ? 'إعادة' : 'Reset'}
                </button>
              </div>
            </div>
          )}

          {/* Display & Clickable History */}
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
            {history.length > 0 && (
              <div className="flex flex-wrap justify-end gap-1 mb-1">
                {history.slice(0, 3).map((item, idx) => {
                  const lhs = item.split(' = ')[0];
                  return (
                    <button
                      key={`${item}-${idx}`}
                      type="button"
                      onClick={() => setExpr(lhs)}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-500 hover:text-sky-600 font-mono-num truncate max-w-[140px]"
                    >
                      {formatNum(item, effectiveNumMode)}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="text-sm text-slate-600 dark:text-slate-300 font-mono-num min-h-[20px] break-all text-right">
              {formatNum(expr || '0', effectiveNumMode)}
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono-num text-right mt-1 truncate">
              {formatNum(result, effectiveNumMode)}
            </div>
          </div>

          {/* Keypad */}
          <div className="p-2.5 grid grid-cols-5 gap-1.5">
            {keys.flat().map((k) => {
              const isOp = ['÷', '×', '−', '+', '='].includes(k);
              const isClear = k === 'C';
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    if (k === 'C') {
                      soundEngine.playClick();
                      setExpr('');
                      setResult('0');
                    } else if (k === '=') {
                      soundEngine.playClick();
                      evaluate(expr || result);
                    } else {
                      append(k);
                    }
                  }}
                  style={k === '=' ? { backgroundColor: accentHex, color: '#fff' } : undefined}
                  className={`h-9 rounded-xl text-xs font-bold font-mono-num transition-transform active:scale-95 ${
                    k === '='
                      ? ''
                      : isClear
                      ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300'
                      : isOp
                      ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 hover:bg-sky-100'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {/^\d$/.test(k) ? formatNum(k, effectiveNumMode) : k}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => append('0')}
              className="col-span-2 h-9 rounded-xl text-xs font-bold font-mono-num bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200"
            >
              {formatNum('0', effectiveNumMode)}
            </button>
            <button
              type="button"
              onClick={() => append('.')}
              className="h-9 rounded-xl text-xs font-bold font-mono-num bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200"
            >
              .
            </button>
            <button
              type="button"
              onClick={() => append('abs(')}
              className="h-9 rounded-xl text-xs font-bold font-mono-num bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200"
            >
              |x|
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setExpr((p) => p.slice(0, -1));
              }}
              className="h-9 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-100 flex items-center justify-center"
              title="Backspace"
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Action Bar */}
          <div className="px-2.5 pb-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const textToInsert = expr
                  ? `${formatNum(expr, effectiveNumMode)} = ${formatNum(result, effectiveNumMode)}`
                  : formatNum(result, effectiveNumMode);
                onInsertResult(textToInsert);
                soundEngine.playCheck();
              }}
              className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
              <span>{isAr ? 'إدراج الناتج للسبورة' : 'Insert Result to Board'}</span>
            </button>
          </div>

          {!locked && (
            <div
              onPointerDown={startResize}
              className="absolute bottom-0 right-0 w-4 h-4 cursor-ew-resize flex items-end justify-end p-0.5 touch-none"
              title={isAr ? 'تغيير الحجم' : 'Resize'}
            >
              <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-slate-400" />
            </div>
          )}
        </div>
      )}

      {show3d && (
        <TeacherTool3DModal
          visible={show3d}
          onClose={() => setShow3d(false)}
          toolId="calculator"
          modelKeyOverride="calculator"
          titleAr="الآلة الحاسبة العلمية"
          titleEn="Scientific Calculator"
          icon="🧮"
          language={language}
        />
      )}
    </div>
  );
};
