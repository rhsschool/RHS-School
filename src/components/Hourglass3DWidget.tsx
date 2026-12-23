import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  GripVertical,
  Hourglass,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, formatTime, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import { isInteractiveTarget } from '../hooks/useFloatingDrag';
import { TeacherTool3DViewer } from './teacherTools/TeacherTool3DViewer';

interface Hourglass3DWidgetProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
}

const PRESET_SECONDS = [30, 60, 120, 180, 300] as const;

export const Hourglass3DWidget: React.FC<Hourglass3DWidgetProps> = ({
  visible,
  onClose,
  language,
  numeralMode,
}) => {
  const [pos, setPos] = useState({ x: 390, y: 96 });
  const [totalSec, setTotalSec] = useState(60);
  const [remainingMs, setRemainingMs] = useState(60000);
  const [running, setRunning] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [customMin, setCustomMin] = useState('1');
  const [customSec, setCustomSec] = useState('30');
  const [finishedPulse, setFinishedPulse] = useState(false);
  const [webgl3d, setWebgl3d] = useState(true);
  const lastTickRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      lastTickRef.current = null;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const step = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const dt = now - lastTickRef.current;
      lastTickRef.current = now;

      setRemainingMs((prev) => {
        const next = Math.max(0, prev - dt);
        if (next === 0 && prev > 0) {
          setRunning(false);
          setFinishedPulse(true);
          if (chimeEnabled) {
            soundEngine.playTimerAlarm();
            window.setTimeout(() => soundEngine.playBell(), 320);
          }
          window.setTimeout(() => setFinishedPulse(false), 3200);
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, chimeEnabled]);

  if (!visible) return null;

  const isAr = language === 'ar';
  const totalMs = Math.max(1000, totalSec * 1000);
  const topFraction = Math.max(0, Math.min(1, remainingMs / totalMs));
  const bottomFraction = 1 - topFraction;
  const displaySec = Math.ceil(remainingMs / 1000);

  const startDrag = (e: React.PointerEvent) => {
    if (isInteractiveTarget(e.target)) return;
    e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = pos.x;
    const oy = pos.y;
    const onMove = (ev: PointerEvent) => {
      setPos({
        x: Math.max(8, Math.min(window.innerWidth - 296, ox + ev.clientX - sx)),
        y: Math.max(8, Math.min(window.innerHeight - 420, oy + ev.clientY - sy)),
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

  const applyDuration = (seconds: number, autoStart = false) => {
    const safe = Math.max(5, Math.min(3600, Math.round(seconds)));
    soundEngine.playClick();
    setFinishedPulse(false);
    setTotalSec(safe);
    setRemainingMs(safe * 1000);
    setRunning(autoStart);
  };

  const handleFlip = () => {
    soundEngine.playClick();
    setFlipped((f) => !f);
    setFinishedPulse(false);
    // Flipping transfers the remaining/elapsed ratio naturally or resets if finished
    setRemainingMs((prev) => {
      if (prev <= 0 || prev >= totalMs) return totalMs;
      return Math.max(1000, totalMs - prev);
    });
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const m = Math.max(0, Math.min(60, parseInt(customMin || '0', 10) || 0));
    const s = Math.max(0, Math.min(59, parseInt(customSec || '0', 10) || 0));
    const total = m * 60 + s;
    if (total > 0) applyDuration(total, false);
  };

  const safeLeft =
    typeof window !== 'undefined' ? Math.max(8, Math.min(pos.x, window.innerWidth - 296)) : pos.x;
  const safeTop =
    typeof window !== 'undefined' ? Math.max(8, Math.min(pos.y, window.innerHeight - 420)) : pos.y;

  // Compute dynamic SVG sand polygon heights for realistic top funnel & bottom pile
  const topSandY = 122 - topFraction * 58; // Top bulb ranges from y=64 to y=126
  const topWidthHalf = 8 + topFraction * 42;
  const bottomSandHeight = bottomFraction * 56;
  const bottomPeakY = 212 - bottomSandHeight; // Bottom base y=212, peak rises up to 156

  return (
    <div
      style={{ left: safeLeft, top: safeTop, zIndex: 46 }}
      onPointerDown={startDrag}
      className="fixed w-[288px] max-w-[calc(100vw-16px)] rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_24px_55px_-12px_rgba(15,23,42,0.38)] border-2 border-amber-300/80 dark:border-amber-700/70 overflow-hidden select-none cursor-grab active:cursor-grabbing touch-none"
    >
      {/* Header */}
      <div
        onPointerDown={startDrag}
        className="flex items-center justify-between px-3.5 py-2.5 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-800 dark:to-amber-950/40 border-b border-amber-200/80 dark:border-slate-700"
      >
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-200">
          <GripVertical className="w-4 h-4 text-amber-500 shrink-0" />
          <Hourglass className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{isAr ? 'الساعة الرملية 3D' : '3D Hourglass'}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              soundEngine.playClick();
              setWebgl3d((v) => !v);
            }}
            className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black flex items-center gap-0.5 border cursor-pointer ${
              webgl3d
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white/80 dark:bg-slate-800 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-slate-700'
            }`}
            title={isAr ? 'تبديل العرض ثلاثي الأبعاد الحقيقي' : 'Toggle real 3D WebGL view'}
          >
            <Box className="w-3 h-3" />
            <span>{webgl3d ? '3D' : '2D'}</span>
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setChimeEnabled((c) => !c)}
            className="p-1 rounded-lg hover:bg-amber-200/60 dark:hover:bg-slate-700 text-amber-700 dark:text-amber-300 cursor-pointer"
            title={isAr ? 'تنبيه انتهاء الوقت' : 'Completion Chime'}
          >
            {chimeEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-60" />}
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-500 cursor-pointer"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Realistic Glass & Walnut/Brass Hourglass Stage */}
      <div className="p-3.5 flex flex-col items-center gap-2.5">
        {webgl3d ? (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className={`w-full h-56 rounded-2xl overflow-hidden border border-amber-300/70 dark:border-slate-700 ${
              finishedPulse ? 'ring-4 ring-rose-400 animate-pulse' : ''
            }`}
          >
            <TeacherTool3DViewer
              toolId="hourglass"
              modelKeyOverride="hourglass"
              titleAr="الساعة الرملية 3D"
              titleEn="3D Hourglass"
              icon="⏳"
              language={language}
              compact
            />
          </div>
        ) : (
        <div
          className={`relative w-44 h-48 flex items-center justify-center rounded-2xl bg-gradient-to-b from-amber-50/70 via-white to-amber-100/60 dark:from-slate-800/80 dark:via-slate-900 dark:to-amber-950/20 border border-amber-200/60 dark:border-slate-700 shadow-inner transition-transform duration-500 ${
            flipped ? 'rotate-180' : ''
          } ${finishedPulse ? 'ring-4 ring-rose-400 animate-pulse' : ''}`}
        >
          <svg viewBox="0 0 180 240" className="w-full h-full drop-shadow-[0_12px_18px_rgba(120,53,15,0.25)]">
            <defs>
              {/* Walnut Wood Cap 3D Gradient */}
              <linearGradient id="hgWoodCap" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#451A03" />
                <stop offset="28%" stopColor="#92400E" />
                <stop offset="55%" stopColor="#B45309" />
                <stop offset="82%" stopColor="#78350F" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>

              {/* Brushed Brass Rod Gradient */}
              <linearGradient id="hgBrassRod" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#92400E" />
                <stop offset="35%" stopColor="#FDE68A" />
                <stop offset="65%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#78350F" />
              </linearGradient>

              {/* 3D Glass Bulb Interior */}
              <linearGradient id="hgGlassFill" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.45" />
                <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.72" />
                <stop offset="70%" stopColor="#E0F2FE" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.48" />
              </linearGradient>

              {/* Golden Warm Sand 3D Shading */}
              <linearGradient id="hgSandGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#D97706" />
                <stop offset="40%" stopColor="#FBBF24" />
                <stop offset="75%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>

              {/* Clip inside top & bottom glass chambers */}
              <clipPath id="hgGlassClip">
                <path d="M 42 40 C 42 82, 82 114, 86 122 C 82 130, 42 162, 42 212 L 138 212 C 138 162, 98 130, 94 122 C 98 114, 138 82, 138 40 Z" />
              </clipPath>
            </defs>

            {/* Ambient Base Floor Shadow */}
            <ellipse cx="90" cy="228" rx="64" ry="8" fill="rgba(69,26,3,0.22)" />

            {/* Side Brass 3D Support Pillars */}
            <rect x="31" y="34" width="7" height="178" rx="3.5" fill="url(#hgBrassRod)" />
            <rect x="142" y="34" width="7" height="178" rx="3.5" fill="url(#hgBrassRod)" />
            <circle cx="34.5" cy="122" r="5" fill="url(#hgBrassRod)" />
            <circle cx="145.5" cy="122" r="5" fill="url(#hgBrassRod)" />

            {/* Outer Glass Silhouette */}
            <path
              d="M 42 40 C 42 82, 82 114, 86 122 C 82 130, 42 162, 42 212 L 138 212 C 138 162, 98 130, 94 122 C 98 114, 138 82, 138 40 Z"
              fill="url(#hgGlassFill)"
              stroke="rgba(14, 116, 144, 0.35)"
              strokeWidth="2"
            />

            {/* Clipped Dynamic Sand Chambers */}
            <g clipPath="url(#hgGlassClip)">
              {/* Top Chamber Sand */}
              {topFraction > 0.005 && (
                <>
                  <path
                    d={`M ${90 - topWidthHalf} ${topSandY} Q 90 ${topSandY + 6} ${90 + topWidthHalf} ${topSandY} L 93 122 L 87 122 Z`}
                    fill="url(#hgSandGrad)"
                  />
                  {/* Funnel surface specular highlight */}
                  <ellipse
                    cx="90"
                    cy={topSandY + 1.5}
                    rx={Math.max(4, topWidthHalf * 0.78)}
                    ry={2.8}
                    fill="#FDE68A"
                    opacity="0.85"
                  />
                </>
              )}

              {/* Bottom Chamber Sand Pile */}
              {bottomFraction > 0.005 && (
                <>
                  <path
                    d={`M 38 214 L 142 214 L 142 ${214 - bottomSandHeight * 0.55} Q 90 ${bottomPeakY - 6} 38 ${214 - bottomSandHeight * 0.55} Z`}
                    fill="url(#hgSandGrad)"
                  />
                  <path
                    d={`M 58 ${214 - bottomSandHeight * 0.4} Q 90 ${bottomPeakY - 8} 122 ${214 - bottomSandHeight * 0.4}`}
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth="2"
                    opacity="0.65"
                  />
                </>
              )}

              {/* Active Falling Sand Stream & Animated Grains */}
              {running && remainingMs > 0 && (
                <g>
                  <line
                    x1="90"
                    y1="122"
                    x2="90"
                    y2={Math.max(132, bottomPeakY + 4)}
                    stroke="#F59E0B"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <line
                    x1="90"
                    y1="124"
                    x2="90"
                    y2={Math.max(132, bottomPeakY + 4)}
                    stroke="#FEF08A"
                    strokeWidth="1"
                    strokeDasharray="3 5"
                  >
                    <animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.45s" repeatCount="indefinite" />
                  </line>
                  <circle cx="88.5" cy="148" r="1.4" fill="#FDE047">
                    <animate attributeName="cy" values="126;200" dur="0.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0" dur="0.6s" repeatCount="indefinite" />
                  </circle>
                  <circle cx="91.5" cy="166" r="1.2" fill="#F59E0B">
                    <animate attributeName="cy" values="130;202" dur="0.5s" begin="0.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0" dur="0.5s" begin="0.2s" repeatCount="indefinite" />
                  </circle>
                </g>
              )}
            </g>

            {/* 3D Specular Glass Highlight Arcs */}
            <path
              d="M 52 48 C 53 76, 72 98, 82 110"
              fill="none"
              stroke="rgba(255,255,255,0.88)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 52 204 C 53 176, 72 152, 82 138"
              fill="none"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M 127 52 C 126 74, 114 94, 102 108"
              fill="none"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Top Walnut Wood Base & Bevel */}
            <rect x="22" y="18" width="136" height="16" rx="6" fill="url(#hgWoodCap)" />
            <rect x="28" y="34" width="124" height="7" rx="3" fill="#B45309" />
            <line x1="28" y1="21" x2="152" y2="21" stroke="rgba(253, 230, 138, 0.55)" strokeWidth="1.5" />

            {/* Bottom Walnut Wood Base & Bevel */}
            <rect x="28" y="211" width="124" height="7" rx="3" fill="#B45309" />
            <rect x="22" y="217" width="136" height="16" rx="6" fill="url(#hgWoodCap)" />
            <line x1="28" y1="220" x2="152" y2="220" stroke="rgba(253, 230, 138, 0.5)" strokeWidth="1.5" />
          </svg>
        </div>
        )}

        {/* Crisp Digital Readout */}
        <div className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-amber-50/80 dark:bg-slate-800/80 border border-amber-200/80 dark:border-slate-700">
          <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
            {remainingMs <= 0
              ? isAr
                ? 'انتهى الوقت!'
                : "Time's Up!"
              : running
              ? isAr
                ? 'جاري العد...'
                : 'Flowing...'
              : isAr
              ? 'جاهز'
              : 'Ready'}
          </span>
          <span
            className={`text-xl font-black font-mono-num tabular-nums ${
              displaySec <= 10 && remainingMs > 0
                ? 'text-rose-600 animate-pulse'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {formatTime(displaySec, numeralMode)}
          </span>
        </div>

        {/* Duration Presets */}
        <div className="w-full grid grid-cols-5 gap-1">
          {PRESET_SECONDS.map((sec) => {
            const active = totalSec === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => applyDuration(sec, false)}
                className={`py-1 rounded-lg text-[11px] font-extrabold font-mono-num border transition-colors ${
                  active
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400'
                }`}
              >
                {sec < 60 ? `${formatNum(sec, numeralMode)}s` : `${formatNum(sec / 60, numeralMode)}m`}
              </button>
            );
          })}
        </div>

        {/* Custom Time Setter */}
        <form onSubmit={handleApplyCustom} className="w-full flex items-center gap-1.5 text-[11px] font-bold">
          <input
            type="number"
            min={0}
            max={60}
            value={customMin}
            onChange={(e) => setCustomMin(e.target.value)}
            aria-label={isAr ? 'دقائق' : 'Minutes'}
            className="w-12 px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
          />
          <span className="text-slate-400">:</span>
          <input
            type="number"
            min={0}
            max={59}
            value={customSec}
            onChange={(e) => setCustomSec(e.target.value)}
            aria-label={isAr ? 'ثوانٍ' : 'Seconds'}
            className="w-12 px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
          />
          <button
            type="submit"
            className="flex-1 py-1 px-2 rounded-lg bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 border border-amber-300/70 dark:border-amber-700/70"
          >
            {isAr ? 'ضبط مخصص' : 'Set Custom'}
          </button>
        </form>

        {/* Playback & Flip Controls */}
        <div className="w-full flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (remainingMs <= 0) {
                setRemainingMs(totalMs);
                setRunning(true);
              } else {
                setRunning((r) => !r);
              }
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 shadow-sm transition-colors ${
              running ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>
              {running
                ? isAr
                  ? 'إيقاف مؤقت'
                  : 'Pause'
                : remainingMs <= 0
                ? isAr
                  ? 'إعادة البدء'
                  : 'Restart'
                : isAr
                ? 'تشغيل'
                : 'Start'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleFlip}
            className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
            title={isAr ? 'قلب الساعة الرملية' : 'Flip Hourglass'}
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => applyDuration(totalSec, false)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
            title={isAr ? 'إعادة ضبط' : 'Reset'}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
