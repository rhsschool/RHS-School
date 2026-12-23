import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Sun,
  Volume2,
  GripVertical,
} from 'lucide-react';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { formatNum, NumeralMode } from '../utils/numerals';
import { ClassroomHudState } from '../types/whiteboard';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';

interface StudyDuaOverlayProps {
  mode: 'start' | 'end' | null;
  language: Language;
  numeralMode: NumeralMode;
  hud: ClassroomHudState;
  onClose: () => void;
  onCelebrateBoard: () => void;
  onAwardWelcomeBonus?: (points: number, reason: string) => void;
}

interface BurstParticle {
  id: number;
  icon: string;
  x: number;
  y: number;
}

const START_DUA_AR =
  'رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي، اللَّهُمَّ فَهِّمْنَا وَبَارِكْ لَنَا فِي عِلْمِنَا.';

const START_DUA_EN =
  'My Lord, open my heart, ease my task, and bless our learning with joy and clarity!';

const END_DUA_AR =
  'اللَّهُمَّ إِنِّي أَسْتَوْدِعُكَ مَا تَعَلَّمْتُ فَرُدَّهُ إِلَيَّ عِنْدَ حَاجَتِي إِلَيْهِ، سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ.';

const END_DUA_EN =
  'O Allah, we entrust to You what we learned today. Glory and praise be to You — see you with a smile!';

const START_BURST_ICONS = ['✨', '⭐', '🌟', '💛', '📖'];
const END_BURST_ICONS = ['✌️', '😊', '🎉', '⭐', '💚'];

export const StudyDuaOverlay: React.FC<StudyDuaOverlayProps> = ({
  mode,
  language,
  numeralMode,
  hud,
  onClose,
  onCelebrateBoard,
  onAwardWelcomeBonus,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'study_dua_overlay',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 320,
    minHeight: 240,
    maxWidthCap: 680,
    visible: Boolean(mode),
  });
  const [pulseCount, setPulseCount] = useState(0);
  const [peaceWave, setPeaceWave] = useState(false);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  useEffect(() => {
    if (!mode) return;
    setPeaceWave(false);
    setBursts([]);
    if (mode === 'start') {
      soundEngine.playDuaStartMelody();
    } else {
      soundEngine.playDuaEndFinale();
      const timer = window.setTimeout(() => setPeaceWave(true), 120);
      return () => window.clearTimeout(timer);
    }
  }, [mode]);

  if (!mode) return null;
  const isStart = mode === 'start';

  const spawnBurst = () => {
    const pool = isStart ? START_BURST_ICONS : END_BURST_ICONS;
    const batch: BurstParticle[] = Array.from({ length: 5 }, (_, idx) => ({
      id: Date.now() + idx + Math.random(),
      icon: pool[(pulseCount + idx) % pool.length],
      x: 18 + idx * 16 + (Math.random() * 8 - 4),
      y: 16 + (Math.random() * 34),
    }));
    setBursts(batch);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => !batch.some((b) => b.id === item.id)));
    }, 650);
  };

  const handleInteractiveTap = () => {
    setPulseCount((c) => c + 1);
    spawnBurst();
    if (isStart) {
      soundEngine.playWindChime();
    } else {
      soundEngine.playCelebration();
      setPeaceWave((v) => !v);
    }
  };

  const handlePlayVoice = () => {
    spawnBurst();
    setPulseCount((c) => c + 1);
    if (isStart) {
      soundEngine.playDuaStartMelody();
      soundEngine.speakText(
        isAr ? 'أهلاً بكم أبطالي! ' + START_DUA_AR : START_DUA_EN,
        language,
        0.95
      );
    } else {
      soundEngine.playDuaEndFinale();
      soundEngine.playApplause();
      soundEngine.speakText(
        isAr ? 'أحسنتم يا أبطال! ' + END_DUA_AR + ' مع السلامة وبابتسامة جميلة!' : END_DUA_EN,
        language,
        0.95
      );
    }
  };

  return (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[94vw] max-w-[95vw] sm:max-w-lg flex flex-col rounded-3xl overflow-hidden shadow-2xl border-2 animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[85vh]'
      } ${
        isStart
          ? 'border-amber-300 bg-gradient-to-br from-amber-50 via-white to-sky-50 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950'
          : 'border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950'
      }`}
    >
      {/* Clean Vibrant Header */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className={`px-4 sm:px-5 py-3 text-white flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none touch-none shrink-0 ${
          isStart
            ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-sky-500'
            : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500'
        }`}
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 opacity-80 shrink-0" />
          <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            {isStart ? (
              <Sun className="w-4.5 h-4.5 text-amber-100" />
            ) : (
              <span className="text-lg leading-none">✌️</span>
            )}
          </span>
          <h2 className="text-sm sm:text-base font-black truncate">
            {isStart
              ? isAr
                ? '🤲 دعاء بداية الحصة'
                : '🤲 Start-of-Lesson Du’a'
              : isAr
              ? '✌️ دعاء ختام الحصة'
              : '✌️ End-of-Lesson Du’a'}
          </h2>
        </div>

        <PanelWindowControls
          collapsed={panel.collapsed}
          maximized={panel.maximized}
          isCustomized={panel.isCustomized}
          onToggleCollapse={panel.toggleCollapsed}
          onToggleMaximize={panel.toggleMaximized}
          onReset={panel.resetPanel}
          onClose={onClose}
          language={language}
          tone="inverted"
          compact
        />
      </div>

      {/* Focused Interactive Content */}
      {!panel.collapsed && (
        <div className="relative flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4 text-center">
          {/* Interactive Tap Burst Particles */}
          {bursts.map((b) => (
            <span
              key={b.id}
              aria-hidden="true"
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
              className="pointer-events-none absolute text-2xl animate-bounce z-10"
            >
              {b.icon}
            </span>
          ))}

          {/* Interactive Emblem Button */}
          <button
            type="button"
            onClick={handleInteractiveTap}
            className="group relative mx-auto block rounded-2xl px-4 py-2 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-500"
            title={isAr ? 'اضغط للتفاعل والصوت' : 'Tap for interactive chime'}
          >
            {isStart ? (
              <svg viewBox="0 0 180 108" className="w-36 h-22 mx-auto drop-shadow-sm">
                <circle
                  cx="90"
                  cy="52"
                  r={pulseCount % 2 === 1 ? '36' : '32'}
                  fill="#FDE68A"
                  opacity="0.7"
                />
                <circle cx="90" cy="52" r="23" fill="#F59E0B" />
                {[0, 36, 72, 108, 144, 180].map((deg) => {
                  const rad = (-deg * Math.PI) / 180;
                  return (
                    <line
                      key={deg}
                      x1={90 + Math.cos(rad) * 29}
                      y1={52 + Math.sin(rad) * 29}
                      x2={90 + Math.cos(rad) * 40}
                      y2={52 + Math.sin(rad) * 40}
                      stroke="#F59E0B"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  );
                })}
                <path
                  d="M38 92 Q64 75 90 88 Q116 75 142 92 L138 65 Q114 52 90 64 Q66 52 42 65 Z"
                  fill="#FFFFFF"
                  stroke="#0284C7"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <line x1="90" y1="64" x2="90" y2="88" stroke="#0EA5E9" strokeWidth="2.8" />
                <path d="M26 34 L29 41 L36 43 L29 45 L26 52 L23 45 L16 43 L23 41 Z" fill="#EC4899" />
                <path d="M154 28 L157 34 L163 36 L157 38 L154 44 L151 38 L145 36 L151 34 Z" fill="#10B981" />
              </svg>
            ) : (
              <svg viewBox="0 0 210 108" className="w-48 h-24 mx-auto drop-shadow-sm">
                {/* Radiant Happy Smile */}
                <circle cx="70" cy="55" r="38" fill="#FACC15" stroke="#EA580C" strokeWidth="3.2" />
                <circle cx="70" cy="55" r="31" fill="#FEF08A" opacity="0.55" />
                <circle cx="52" cy="61" r="5" fill="#FB7185" opacity="0.7" />
                <circle cx="88" cy="61" r="5" fill="#FB7185" opacity="0.7" />
                <path d="M53 45 Q58 38 63 45" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M77 45 Q82 38 87 45" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M53 60 Q70 78 87 60" fill="none" stroke="#1E293B" strokeWidth="3.8" strokeLinecap="round" />

                {/* Animated Peace Sign ✌️ */}
                <g
                  transform={peaceWave ? 'translate(144, 57) rotate(-8) scale(1.06)' : 'translate(144, 57) rotate(6)'}
                  style={{ transition: 'transform 0.25s ease' }}
                >
                  <rect x="-16" y="-40" width="12" height="40" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2.6" transform="rotate(-14 -10 0)" />
                  <rect x="4" y="-42" width="12" height="42" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2.6" transform="rotate(14 10 0)" />
                  <rect x="-18" y="-7" width="36" height="32" rx="14" fill="#FDE68A" stroke="#D97706" strokeWidth="2.6" />
                  <rect x="-20" y="-1" width="13" height="18" rx="6.5" fill="#FCD34D" stroke="#D97706" strokeWidth="2.3" />
                  <rect x="2" y="2" width="14" height="15" rx="6.5" fill="#FCD34D" stroke="#D97706" strokeWidth="2.3" />
                </g>

                <path d="M22 22 L25 28 L31 30 L25 32 L22 38 L19 32 L13 30 L19 28 Z" fill="#10B981" />
                <path d="M188 20 L191 26 L197 28 L191 30 L188 36 L185 30 L179 28 L185 26 Z" fill="#EC4899" />
              </svg>
            )}
            <span className="mt-1 block text-xs font-extrabold text-amber-700 dark:text-amber-300">
              {isStart
                ? isAr
                  ? 'اضغط هنا للتفاعل وبداية مشرقة ✨'
                  : 'Tap for chime & sparkle ✨'
                : isAr
                ? 'اضغط هنا لتحية السلام والابتسامة ✌️😊'
                : 'Tap for Peace & Smile ✌️😊'}
            </span>
          </button>

          {/* Short, Clear Du'a Text */}
          <p
            dir={isAr ? 'rtl' : 'ltr'}
            className={`[font-family:'Amiri','Cairo',serif] text-2xl sm:text-[26px] font-bold leading-relaxed px-2 ${
              isStart ? 'text-slate-900 dark:text-amber-50' : 'text-slate-900 dark:text-emerald-50'
            }`}
          >
            {isStart ? (isAr ? START_DUA_AR : START_DUA_EN) : isAr ? END_DUA_AR : END_DUA_EN}
          </p>

          {/* Clean unboxed single-line recap only in End mode if points/stars exist */}
          {!isStart && (hud.points > 0 || hud.stars > 0) && (
            <div className="flex items-center justify-center gap-2 text-xs font-extrabold text-slate-600 dark:text-slate-300 tabular-nums">
              <span>🏆 {formatNum(hud.points, numeralMode)} {isAr ? 'نقطة' : 'pts'}</span>
              <span aria-hidden="true">·</span>
              <span>⭐ {formatNum(hud.stars, numeralMode)} {isAr ? 'نجمة' : 'stars'}</span>
            </div>
          )}

          {/* Clean Dual Action Buttons */}
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handlePlayVoice}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-sm active:scale-95 transition-transform whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'استماع' : 'Listen'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onCelebrateBoard();
                if (isStart) {
                  soundEngine.playStar();
                  onAwardWelcomeBonus?.(
                    10,
                    isAr ? '🤲 بداية حصة مباركة (+١٠)' : '🤲 Blessed Start (+10)'
                  );
                } else {
                  soundEngine.playTrophyFanfare();
                  soundEngine.playApplause();
                }
                onClose();
              }}
              className={`px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-md active:scale-95 transition-transform whitespace-nowrap ${
                isStart
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-105'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {isStart
                  ? isAr
                    ? 'آمين · ابدأ ✨'
                    : 'Ameen · Start ✨'
                  : isAr
                  ? 'احتفل واختم 🎉✌️'
                  : 'Celebrate & End 🎉✌️'}
              </span>
            </button>
          </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
