import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Play,
  Pause,
  RotateCcw,
  X,
  GripVertical,
  ZoomIn,
  Eye,
  Sun,
  Timer as TimerIcon,
  Square,
  Circle,
  Flag,
  Trash2,
  Settings2,
  Lock,
  Unlock,
  Minimize2,
  Maximize2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatNum, formatTime, NumeralMode } from '../utils/numerals';
import { Language } from '../i18n';
import { TeacherTool3DModal } from './teacherTools/TeacherTool3DViewer';
import { soundEngine } from '../utils/soundEngine';
import { isInteractiveTarget, useFloatingDrag } from '../hooks/useFloatingDrag';

/* ---------------- 1. Draggable Timer & Stopwatch ---------------- */
interface TimerWidgetProps {
  visible: boolean;
  onClose: () => void;
  numeralMode: NumeralMode;
  language: Language;
}

interface StopwatchLap {
  id: number;
  totalSec: number;
  splitSec: number;
}

type TimerAlarmKind = 'alarm' | 'bell' | 'chime' | 'mute';

const TIMER_STORAGE_KEY = 'rhs_timer_widget_v1';
const TIMER_ACCENTS: Record<string, string> = {
  sky: '#0284C7',
  emerald: '#059669',
  violet: '#7C3AED',
  amber: '#D97706',
  rose: '#E11D48',
};

interface PersistedTimerPrefs {
  pos?: { x: number; y: number };
  width?: number;
  mode?: 'countdown' | 'stopwatch';
  durationSec?: number;
  alarmKind?: TimerAlarmKind;
  accent?: string;
  opacity?: number;
  scale?: number;
  locked?: boolean;
  minimized?: boolean;
  numeralOverride?: NumeralMode | null;
}

function loadTimerPrefs(): PersistedTimerPrefs {
  try {
    const raw = window.localStorage.getItem(TIMER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedTimerPrefs) : {};
  } catch {
    return {};
  }
}

export const TimerWidget: React.FC<TimerWidgetProps> = ({
  visible,
  onClose,
  numeralMode,
  language,
}) => {
  const isAr = language === 'ar';
  const initialRef = useRef<PersistedTimerPrefs | null>(null);
  if (initialRef.current === null) initialRef.current = loadTimerPrefs();
  const init = initialRef.current;

  const [pos, setPos] = useState(init.pos ?? { x: 96, y: 100 });
  const [width, setWidth] = useState(init.width ?? 298);
  const [mode, setMode] = useState<'countdown' | 'stopwatch'>(init.mode ?? 'countdown');
  const [durationSec, setDurationSec] = useState(init.durationSec ?? 180);
  const [remainingSec, setRemainingSec] = useState(init.durationSec ?? 180);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<StopwatchLap[]>([]);
  const [customMinutes, setCustomMinutes] = useState(String(Math.floor((init.durationSec ?? 180) / 60)));
  const [customSeconds, setCustomSeconds] = useState(String((init.durationSec ?? 180) % 60));
  const [alarmKind, setAlarmKind] = useState<TimerAlarmKind>(init.alarmKind ?? 'alarm');
  const [accent, setAccent] = useState<string>(init.accent ?? 'sky');
  const [opacity, setOpacity] = useState<number>(init.opacity ?? 0.96);
  const [scale, setScale] = useState<number>(init.scale ?? 1);
  const [locked, setLocked] = useState<boolean>(Boolean(init.locked));
  const [minimized, setMinimized] = useState<boolean>(Boolean(init.minimized));
  const [numeralOverride, setNumeralOverride] = useState<NumeralMode | null>(init.numeralOverride ?? null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [show3d, setShow3d] = useState(false);

  const effectiveNumMode: NumeralMode = numeralOverride ?? numeralMode;
  const accentHex = TIMER_ACCENTS[accent] || TIMER_ACCENTS.sky;

  useEffect(() => {
    try {
      const payload: PersistedTimerPrefs = {
        pos,
        width,
        mode,
        durationSec,
        alarmKind,
        accent,
        opacity,
        scale,
        locked,
        minimized,
        numeralOverride,
      };
      window.localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage failure
    }
  }, [pos, width, mode, durationSec, alarmKind, accent, opacity, scale, locked, minimized, numeralOverride]);

  const playSelectedAlarm = () => {
    if (alarmKind === 'mute') return;
    if (alarmKind === 'bell') soundEngine.playBell();
    else if (alarmKind === 'chime') soundEngine.playChimeSnow();
    else soundEngine.playTimerAlarm();
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (mode === 'countdown') {
        setRemainingSec((prev) => {
          if (prev <= 1) {
            setRunning(false);
            playSelectedAlarm();
            return 0;
          }
          if (prev <= 6 && alarmKind !== 'mute') {
            soundEngine.playWheelTick();
          }
          return prev - 1;
        });
      } else {
        setElapsedSec((prev) => prev + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode, alarmKind]);

  if (!visible) return null;

  const startDrag = (e: React.PointerEvent) => {
    if (locked || isInteractiveTarget(e.target)) return;
    e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = pos.x;
    const oy = pos.y;
    let moved = false;
    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return;
      moved = true;
      setPos({
        x: Math.max(8, Math.min(window.innerWidth - 180, ox + ev.clientX - sx)),
        y: Math.max(8, Math.min(window.innerHeight - 60, oy + ev.clientY - sy)),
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
      const nextW = Math.max(250, Math.min(480, Math.round(origW + (ev.clientX - sx))));
      setWidth(nextW);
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

  const adjustCountdown = (deltaSec: number) => {
    soundEngine.playClick();
    setRemainingSec((prev) => {
      const next = Math.max(5, prev + deltaSec);
      if (!running) setDurationSec(next);
      else setDurationSec((d) => Math.max(d, next));
      return next;
    });
  };

  const handleSetCustomTime = (e: React.FormEvent) => {
    e.preventDefault();
    const m = Math.max(0, Math.min(99, parseInt(customMinutes || '0', 10) || 0));
    const s = Math.max(0, Math.min(59, parseInt(customSeconds || '0', 10) || 0));
    const next = m * 60 + s;
    if (next > 0) {
      soundEngine.playClick();
      setRunning(false);
      setDurationSec(next);
      setRemainingSec(next);
    }
  };

  const handleRecordLap = () => {
    soundEngine.playClick();
    setLaps((prev) => {
      const prevTotal = prev.length > 0 ? prev[0].totalSec : 0;
      const splitSec = Math.max(0, elapsedSec - prevTotal);
      return [{ id: prev.length + 1, totalSec: elapsedSec, splitSec }, ...prev].slice(0, 20);
    });
  };

  const resetAllSettings = () => {
    soundEngine.playClick();
    setWidth(298);
    setAccent('sky');
    setOpacity(0.96);
    setScale(1);
    setAlarmKind('alarm');
    setNumeralOverride(null);
    setLocked(false);
    setPos({ x: 96, y: 100 });
  };

  const progress =
    mode === 'countdown' && durationSec > 0 ? Math.min(100, (remainingSec / durationSec) * 100) : 100;
  const ringRadius = 46;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - progress / 100);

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
      onPointerDown={startDrag}
      className={`fixed max-w-[calc(100vw-16px)] rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl border-2 overflow-hidden select-none touch-none ${
        locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      <div
        onPointerDown={startDrag}
        style={{ backgroundColor: `${accentHex}18` }}
        className="flex items-center justify-between px-2.5 py-2 border-b border-slate-200 dark:border-slate-700 touch-none"
      >
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 min-w-0">
          {!locked && <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <TimerIcon className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
          <span className="truncate">
            {minimized
              ? formatTime(mode === 'countdown' ? remainingSec : elapsedSec, effectiveNumMode)
              : isAr
              ? 'المؤقت وساعة الإيقاف'
              : 'Timer & Stopwatch'}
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
            title={isAr ? 'معاينة المؤقت 3D' : 'Inspect Timer in 3D'}
          >
            <Box className="w-3 h-3" />
            <span>3D</span>
          </button>
          <button
            type="button"
            onClick={() => setAlarmKind((k) => (k === 'mute' ? 'alarm' : 'mute'))}
            className="p-1 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title={alarmKind === 'mute' ? (isAr ? 'تشغيل صوت التنبيه' : 'Unmute Alarm') : isAr ? 'كتم التنبيه' : 'Mute Alarm'}
          >
            {alarmKind === 'mute' ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className={`p-1 rounded-lg ${settingsOpen ? 'bg-slate-800 text-white' : 'hover:bg-white/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
            title={isAr ? 'إعدادات المؤقت' : 'Timer Settings'}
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
        <div className="p-3 relative">
          {settingsOpen && (
            <div
              dir={isAr ? 'rtl' : 'ltr'}
              onPointerDown={(e) => e.stopPropagation()}
              className="mb-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-[11px] font-bold space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span>{isAr ? 'صوت التنبيه' : 'Alarm Sound'}</span>
                <div className="grid grid-cols-4 gap-1">
                  {(['alarm', 'bell', 'chime', 'mute'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setAlarmKind(k);
                        if (k === 'bell') soundEngine.playBell();
                        else if (k === 'chime') soundEngine.playChimeSnow();
                        else if (k === 'alarm') soundEngine.playTimerAlarm();
                      }}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-black border ${
                        alarmKind === k ? 'bg-slate-900 text-white border-slate-900' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {k === 'alarm' ? '⏰' : k === 'bell' ? '🔔' : k === 'chime' ? '✨' : '🔇'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>{isAr ? 'اللون' : 'Accent'}</span>
                <div className="flex items-center gap-1.5">
                  {Object.entries(TIMER_ACCENTS).map(([id, hex]) => (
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
              <label className="block space-y-0.5">
                <div className="flex justify-between">
                  <span>{isAr ? 'حجم الأرقام' : 'Digit Scale'}</span>
                  <span className="font-mono-num">{Math.round(scale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.4}
                  step={0.05}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setNumeralOverride(effectiveNumMode === 'eastern' ? 'western' : 'eastern')}
                  className="flex-1 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] font-black font-mono-num"
                >
                  {effectiveNumMode === 'eastern' ? '١٢٣ ← 123' : '123 ← ١٢٣'}
                </button>
                <button
                  type="button"
                  onClick={resetAllSettings}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[10px] font-black"
                >
                  {isAr ? 'إعادة الضبط' : 'Reset'}
                </button>
              </div>
            </div>
          )}

          {/* Mode Switch */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-2.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setMode('countdown');
              }}
              style={mode === 'countdown' ? { color: accentHex } : undefined}
              className={`py-1 rounded-lg transition-colors ${
                mode === 'countdown' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              {isAr ? 'مؤقت تنازلي' : 'Countdown'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setMode('stopwatch');
              }}
              style={mode === 'stopwatch' ? { color: accentHex } : undefined}
              className={`py-1 rounded-lg transition-colors ${
                mode === 'stopwatch' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              {isAr ? 'ساعة إيقاف' : 'Stopwatch'}
            </button>
          </div>

          {/* Time Display with Circular Progress Ring */}
          <div className="text-center py-1 flex flex-col items-center">
            <div className="relative inline-flex items-center justify-center w-28 h-28" style={{ transform: `scale(${scale})` }}>
              <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
                <circle
                  cx="55"
                  cy="55"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-slate-200 dark:text-slate-800"
                />
                {mode === 'countdown' && (
                  <circle
                    cx="55"
                    cy="55"
                    r={ringRadius}
                    fill="none"
                    stroke={remainingSec <= 10 ? '#E11D48' : accentHex}
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-300"
                  />
                )}
              </svg>
              <div
                className={`absolute inset-0 flex items-center justify-center text-2xl font-extrabold font-mono-num tabular-nums tracking-wider ${
                  mode === 'countdown' && remainingSec <= 10 && remainingSec > 0
                    ? 'text-rose-600 animate-pulse'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {formatTime(mode === 'countdown' ? remainingSec : elapsedSec, effectiveNumMode)}
              </div>
            </div>
            {mode === 'countdown' && (
              <div className="mt-2 h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${progress}%`, backgroundColor: remainingSec <= 10 ? '#E11D48' : accentHex }}
                />
              </div>
            )}
          </div>

          {/* Presets & Quick Adjustments for Countdown */}
          {mode === 'countdown' && (
            <div className="space-y-1.5 my-2">
              <div className="grid grid-cols-5 gap-1">
                {[30, 60, 120, 180, 300].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setRunning(false);
                      setDurationSec(sec);
                      setRemainingSec(sec);
                    }}
                    style={durationSec === sec ? { backgroundColor: accentHex, color: '#fff' } : undefined}
                    className={`py-1 rounded-lg text-[11px] font-bold font-mono-num ${
                      durationSec === sec
                        ? ''
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40'
                    }`}
                  >
                    {sec < 60 ? `${formatNum(sec, effectiveNumMode)}s` : `${formatNum(sec / 60, effectiveNumMode)}m`}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-[11px] font-bold font-mono-num">
                <button
                  type="button"
                  onClick={() => adjustCountdown(-10)}
                  className="py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100"
                >
                  -10s
                </button>
                <button
                  type="button"
                  onClick={() => adjustCountdown(10)}
                  className="py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                >
                  +10s
                </button>
                <button
                  type="button"
                  onClick={() => adjustCountdown(30)}
                  className="py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                >
                  +30s
                </button>
                <button
                  type="button"
                  onClick={() => adjustCountdown(60)}
                  className="py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                >
                  +1m
                </button>
              </div>
              <form onSubmit={handleSetCustomTime} className="flex items-center gap-1 text-[11px] font-bold pt-0.5">
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  aria-label={isAr ? 'دقائق' : 'Minutes'}
                  className="w-12 px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                />
                <span className="text-slate-400">:</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={customSeconds}
                  onChange={(e) => setCustomSeconds(e.target.value)}
                  aria-label={isAr ? 'ثوانٍ' : 'Seconds'}
                  className="w-12 px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                />
                <button
                  type="submit"
                  className="flex-1 py-1 px-2 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 hover:bg-sky-100"
                >
                  {isAr ? 'ضبط مخصص' : 'Set Custom'}
                </button>
              </form>
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center gap-1.5 mt-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setRunning((r) => !r);
              }}
              style={{ backgroundColor: running ? '#D97706' : accentHex }}
              className="flex-1 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 hover:opacity-95"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{running ? (isAr ? 'إيقاف مؤقت' : 'Pause') : isAr ? 'تشغيل' : 'Start'}</span>
            </button>

            {mode === 'stopwatch' && (
              <button
                type="button"
                onClick={handleRecordLap}
                className="px-2.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-extrabold flex items-center gap-1"
                title={isAr ? 'تسجيل نقطة / لفة' : 'Record Lap / Checkpoint'}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isAr ? 'نقطة' : 'Lap'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setRunning(false);
                if (mode === 'countdown') setRemainingSec(durationSec);
                else {
                  setElapsedSec(0);
                  setLaps([]);
                }
              }}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Stopwatch Checkpoints / Laps List */}
          {mode === 'stopwatch' && laps.length > 0 && (
            <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-500 dark:text-slate-400">
                <span>{isAr ? 'نقاط التوقيت (Laps)' : 'Checkpoints / Laps'}</span>
                <button
                  type="button"
                  onClick={() => setLaps([])}
                  className="text-rose-500 hover:text-rose-600 inline-flex items-center gap-0.5"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{isAr ? 'مسح' : 'Clear'}</span>
                </button>
              </div>
              <div className="max-h-28 overflow-y-auto space-y-1 pr-0.5">
                {laps.map((lap) => (
                  <div
                    key={lap.id}
                    className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/80 text-[11px] font-mono-num tabular-nums"
                  >
                    <span className="font-bold text-slate-500">#{formatNum(lap.id, effectiveNumMode)}</span>
                    <span className="text-indigo-600 dark:text-indigo-300 font-bold">
                      +{formatTime(lap.splitSec, effectiveNumMode)}
                    </span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-100">
                      {formatTime(lap.totalSec, effectiveNumMode)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resize Corner Grip */}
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
          toolId="timer"
          modelKeyOverride="timer"
          titleAr="المؤقت وساعة الإيقاف"
          titleEn="Timer & Stopwatch"
          icon="⏱️"
          language={language}
        />
      )}
    </div>
  );
};

/* ---------------- 2. Screen Shade / Curtain ---------------- */
interface ScreenCurtainProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
}

export const ScreenCurtain: React.FC<ScreenCurtainProps> = ({ visible, onClose, language }) => {
  const [side, setSide] = useState<'top' | 'bottom' | 'left' | 'right'>('top');
  const [percent, setPercent] = useState(55);
  const [opacityPct, setOpacityPct] = useState(96);

  if (!visible) return null;

  const startDragEdge = (e: React.PointerEvent) => {
    e.stopPropagation();
    const onMove = (ev: PointerEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      let nextPct = 50;
      if (side === 'top') nextPct = (ev.clientY / h) * 100;
      else if (side === 'bottom') nextPct = ((h - ev.clientY) / h) * 100;
      else if (side === 'left') nextPct = (ev.clientX / w) * 100;
      else nextPct = ((w - ev.clientX) / w) * 100;
      setPercent(Math.max(8, Math.min(96, nextPct)));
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

  const style: React.CSSProperties = {
    zIndex: 35,
    backgroundColor: `rgba(15, 23, 42, ${opacityPct / 100})`,
  };
  if (side === 'top') {
    style.top = 0;
    style.left = 0;
    style.right = 0;
    style.height = `${percent}%`;
  } else if (side === 'bottom') {
    style.bottom = 0;
    style.left = 0;
    style.right = 0;
    style.height = `${percent}%`;
  } else if (side === 'left') {
    style.top = 0;
    style.bottom = 0;
    style.left = 0;
    style.width = `${percent}%`;
  } else {
    style.top = 0;
    style.bottom = 0;
    style.right = 0;
    style.width = `${percent}%`;
  }

  return (
    <div
      style={style}
      onPointerDown={(e) => {
        if (!isInteractiveTarget(e.target)) {
          startDragEdge(e);
        } else {
          e.stopPropagation();
        }
      }}
      className={`fixed backdrop-blur-md border-sky-500 shadow-2xl flex items-center justify-center transition-[background] select-none touch-none ${
        side === 'top' || side === 'bottom' ? 'cursor-ns-resize' : 'cursor-ew-resize'
      }`}
    >
      {/* Controls inside curtain */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-2xl bg-slate-800/90 border border-slate-700 text-white text-xs shadow-lg max-w-[92vw]">
        <Eye className="w-4 h-4 text-sky-400 shrink-0" />
        <span className="font-bold">
          {language === 'ar' ? 'اسحب الحافة لكشف الإجابة' : 'Drag edge to reveal'}
        </span>
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg">
          {(['top', 'bottom', 'left', 'right'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSide(s)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                side === s ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              {s.toUpperCase()}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-1.5 text-[11px]">
          <span>{language === 'ar' ? 'الشفافية' : 'Shade'}</span>
          <input
            type="range"
            min={55}
            max={100}
            value={opacityPct}
            onChange={(e) => setOpacityPct(Number(e.target.value))}
            className="w-16 accent-sky-500"
          />
        </label>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 font-bold flex items-center gap-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'إغلاق' : 'Close'}</span>
        </button>
      </div>

      {/* Draggable Edge Handle */}
      <div
        onPointerDown={startDragEdge}
        className={`absolute bg-sky-500 hover:bg-sky-400 flex items-center justify-center shadow-lg touch-none ${
          side === 'top'
            ? 'bottom-0 left-0 right-0 h-3.5 cursor-ns-resize'
            : side === 'bottom'
            ? 'top-0 left-0 right-0 h-3.5 cursor-ns-resize'
            : side === 'left'
            ? 'top-0 bottom-0 right-0 w-3.5 cursor-ew-resize'
            : 'top-0 bottom-0 left-0 w-3.5 cursor-ew-resize'
        }`}
      >
        <div className="w-10 h-1 rounded-full bg-white/80" />
      </div>
    </div>
  );
};

/* ---------------- 3. Focus Spotlight (Circle & Rectangle) ---------------- */
interface SpotlightOverlayProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
}

export const SpotlightOverlay: React.FC<SpotlightOverlayProps> = ({
  visible,
  onClose,
  language,
}) => {
  const [pos, setPos] = useState({ x: 520, y: 320 });
  const [radius, setRadius] = useState(145);
  const [dimOpacity, setDimOpacity] = useState(0.78);
  const [shape, setShape] = useState<'circle' | 'rect'>('circle');
  const barDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'spotlight_control_bar', tier: 'toolbar' });

  if (!visible) return null;

  const startDrag = (e: React.PointerEvent) => {
    e.stopPropagation();
    const updatePos = (cx: number, cy: number) => {
      setPos({
        x: Math.max(40, Math.min(window.innerWidth - 40, cx)),
        y: Math.max(40, Math.min(window.innerHeight - 40, cy)),
      });
    };
    updatePos(e.clientX, e.clientY);
    const onMove = (ev: PointerEvent) => {
      updatePos(ev.clientX, ev.clientY);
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

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    setRadius((r) => Math.max(60, Math.min(360, r + (e.deltaY < 0 ? 12 : -12))));
  };

  const rectW = Math.round(radius * 2.6);
  const rectH = Math.round(radius * 1.15);
  const safeX = typeof window !== 'undefined' ? Math.max(40, Math.min(pos.x, window.innerWidth - 40)) : pos.x;
  const safeY = typeof window !== 'undefined' ? Math.max(40, Math.min(pos.y, window.innerHeight - 40)) : pos.y;

  return (
    <div
      style={
        shape === 'circle'
          ? {
              zIndex: 36,
              background: `radial-gradient(circle ${radius}px at ${safeX}px ${safeY}px, transparent 96%, rgba(2, 6, 23, ${dimOpacity}) 100%)`,
            }
          : { zIndex: 36 }
      }
      onPointerDown={startDrag}
      onWheel={handleWheel}
      className="fixed inset-0 cursor-move select-none overflow-hidden touch-none"
    >
      {shape === 'circle' ? (
        <div
          style={{
            left: safeX - radius,
            top: safeY - radius,
            width: radius * 2,
            height: radius * 2,
          }}
          className="pointer-events-none absolute rounded-full border-2 border-amber-400/80 shadow-[0_0_24px_rgba(251,191,36,0.45)]"
        />
      ) : (
        <div
          style={{
            left: safeX - rectW / 2,
            top: safeY - rectH / 2,
            width: rectW,
            height: rectH,
            boxShadow: `0 0 0 9999px rgba(2, 6, 23, ${dimOpacity}), 0 0 24px rgba(251,191,36,0.45)`,
          }}
          className="pointer-events-none absolute rounded-2xl border-2 border-amber-400/90"
        />
      )}

      {/* Spotlight Control Bar (Draggable) */}
      <div
        ref={barDrag.containerRef}
        style={{
          transform: `translate3d(calc(-50% + ${barDrag.offset.x}px), ${barDrag.offset.y}px, 0)`,
          zIndex: barDrag.zIndex,
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          barDrag.startDrag(e);
        }}
        onDoubleClick={barDrag.resetPosition}
        className="fixed bottom-20 left-1/2 flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-2xl bg-slate-900/95 text-white border border-slate-700 shadow-2xl text-xs max-w-[92vw] cursor-grab active:cursor-grabbing select-none touch-none"
      >
        <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
        <Sun className="w-4 h-4 text-amber-400" />
        <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg">
          <button
            type="button"
            onClick={() => setShape('circle')}
            className={`p-1 rounded ${shape === 'circle' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'}`}
            title={language === 'ar' ? 'دائرة' : 'Circle'}
          >
            <Circle className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShape('rect')}
            className={`p-1 rounded ${shape === 'rect' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'}`}
            title={language === 'ar' ? 'مستطيل للقراءة' : 'Reading Bar'}
          >
            <Square className="w-3.5 h-3.5" />
          </button>
        </div>
        <label className="flex items-center gap-2">
          <span>{language === 'ar' ? 'الحجم' : 'Size'}</span>
          <input
            type="range"
            min={60}
            max={340}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-20 sm:w-24 accent-amber-400"
          />
        </label>
        <label className="flex items-center gap-2">
          <span>{language === 'ar' ? 'التعتيم' : 'Dim'}</span>
          <input
            type="range"
            min={35}
            max={95}
            value={Math.round(dimOpacity * 100)}
            onChange={(e) => setDimOpacity(Number(e.target.value) / 100)}
            className="w-20 accent-amber-400"
          />
        </label>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 font-bold flex items-center gap-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'إغلاق' : 'Close'}</span>
        </button>
      </div>
    </div>
  );
};

/* ---------------- 4. Precision Magnifier Lens ---------------- */
interface MagnifierLensProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
}

export const MagnifierLens: React.FC<MagnifierLensProps> = ({
  visible,
  onClose,
  language,
  numeralMode,
}) => {
  const [pos, setPos] = useState({ x: 340, y: 240 });
  const [magZoom, setMagZoom] = useState(2.2);
  const lensCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!visible) return;
    let rafId = 0;
    const drawLens = () => {
      const lens = lensCanvasRef.current;
      if (lens) {
        const ctx = lens.getContext('2d');
        const bgCanvas = document.querySelector<HTMLCanvasElement>('canvas[data-board-canvas="bg"]');
        const inkCanvas = document.querySelector<HTMLCanvasElement>('canvas[data-board-canvas="ink"]');
        if (ctx && bgCanvas && inkCanvas) {
          const size = 210;
          ctx.clearRect(0, 0, size, size);
          ctx.save();
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
          ctx.clip();

          const rect = bgCanvas.getBoundingClientRect();
          const dprX = bgCanvas.width / Math.max(1, rect.width);
          const dprY = bgCanvas.height / Math.max(1, rect.height);
          const centerX = pos.x - rect.left;
          const centerY = pos.y - rect.top;
          const sampleW = size / magZoom;
          const sampleH = size / magZoom;
          const sx = (centerX - sampleW / 2) * dprX;
          const sy = (centerY - sampleH / 2) * dprY;

          try {
            ctx.drawImage(bgCanvas, sx, sy, sampleW * dprX, sampleH * dprY, 0, 0, size, size);
            ctx.drawImage(inkCanvas, sx, sy, sampleW * dprX, sampleH * dprY, 0, 0, size, size);
          } catch {
            // ignore out-of-bounds crop
          }

          // Subtle precision crosshair reticle
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(size / 2 - 12, size / 2);
          ctx.lineTo(size / 2 + 12, size / 2);
          ctx.moveTo(size / 2, size / 2 - 12);
          ctx.lineTo(size / 2, size / 2 + 12);
          ctx.stroke();

          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(drawLens);
    };
    rafId = requestAnimationFrame(drawLens);
    return () => cancelAnimationFrame(rafId);
  }, [visible, pos, magZoom]);

  if (!visible) return null;

  const startDrag = (e: React.PointerEvent) => {
    if (isInteractiveTarget(e.target)) return;
    e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = pos.x;
    const oy = pos.y;
    let moved = false;
    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return;
      moved = true;
      setPos({
        x: Math.max(105, Math.min(window.innerWidth - 105, ox + ev.clientX - sx)),
        y: Math.max(105, Math.min(window.innerHeight - 105, oy + ev.clientY - sy)),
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

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    setMagZoom((z) => {
      const next = e.deltaY < 0 ? z + 0.25 : z - 0.25;
      return Math.max(1.25, Math.min(5, Number(next.toFixed(2))));
    });
  };

  const safeX = typeof window !== 'undefined' ? Math.max(105, Math.min(pos.x, window.innerWidth - 105)) : pos.x;
  const safeY = typeof window !== 'undefined' ? Math.max(105, Math.min(pos.y, window.innerHeight - 105)) : pos.y;

  return (
    <div
      style={{ left: safeX - 105, top: safeY - 105, zIndex: 42 }}
      onPointerDown={startDrag}
      onWheel={handleWheel}
      className="fixed w-[210px] h-[210px] rounded-full shadow-2xl border-4 border-sky-500 cursor-grab active:cursor-grabbing select-none touch-none"
    >
      <canvas ref={lensCanvasRef} width={210} height={210} className="w-full h-full rounded-full" />
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-slate-900/95 shadow-lg border border-slate-200 dark:border-slate-700 text-xs whitespace-nowrap"
      >
        <ZoomIn className="w-3.5 h-3.5 text-sky-600 shrink-0" />
        <input
          type="range"
          min={1.25}
          max={5}
          step={0.25}
          value={magZoom}
          onChange={(e) => setMagZoom(Number(e.target.value))}
          className="w-16 accent-sky-600"
        />
        <span className="font-bold font-mono-num text-sky-700 dark:text-sky-300">
          {formatNum(magZoom.toFixed(1), numeralMode)}x
        </span>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="p-1 rounded-full hover:bg-rose-100 text-rose-500 cursor-pointer"
          title={language === 'ar' ? 'إغلاق' : 'Close'}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
