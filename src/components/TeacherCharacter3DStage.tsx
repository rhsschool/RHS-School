import React, { useEffect, useRef, useState } from 'react';
import { Footprints, Pin, Timer, Volume2, VolumeX, X } from 'lucide-react';
import { Language } from '../i18n';
import { NumeralMode } from '../utils/numerals';
import {
  getTransparentPoseUrl,
  readCachedCutoutUrl,
  TeacherCharacterPoseDef,
  TeacherCharacterSettings,
} from '../data/teacherCharacterPoses';
import { soundEngine } from '../utils/soundEngine';
import {
  clampUnifiedScale,
  MAX_UNIFIED_SCALE,
  MIN_UNIFIED_SCALE,
  UnifiedElementControls,
} from './UnifiedElementControls';

export interface ActiveTeacherCharPopup {
  instanceId: string;
  pose: TeacherCharacterPoseDef;
  startedAt: number;
}

interface TeacherTransform {
  scale: number;
  x: number;
  y: number;
  rotation: number;
}

const TEACHER_TRANSFORM_KEY = 'rhs_teacher_char_transform_v1';
const DEFAULT_TEACHER_TRANSFORM: TeacherTransform = { scale: 1, x: 0, y: 0, rotation: 0 };

function loadTeacherTransform(): TeacherTransform {
  try {
    const raw = window.localStorage.getItem(TEACHER_TRANSFORM_KEY);
    if (!raw) return { ...DEFAULT_TEACHER_TRANSFORM };
    const p = JSON.parse(raw) as Partial<TeacherTransform>;
    return {
      scale: typeof p.scale === 'number' && Number.isFinite(p.scale) ? clampUnifiedScale(p.scale) : 1,
      x: typeof p.x === 'number' && Number.isFinite(p.x) ? p.x : 0,
      y: typeof p.y === 'number' && Number.isFinite(p.y) ? p.y : 0,
      rotation: typeof p.rotation === 'number' && Number.isFinite(p.rotation) ? p.rotation : 0,
    };
  } catch {
    return { ...DEFAULT_TEACHER_TRANSFORM };
  }
}

function saveTeacherTransform(next: TeacherTransform): void {
  try {
    window.localStorage.setItem(TEACHER_TRANSFORM_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota limits
  }
}

interface TeacherCharacter3DStageProps {
  popup: ActiveTeacherCharPopup | null;
  settings: TeacherCharacterSettings;
  onUpdateSettings: (patch: Partial<TeacherCharacterSettings>) => void;
  onDismiss: () => void;
  language: Language;
  numeralMode?: NumeralMode;
}

export function playTeacherPoseSound(pose: TeacherCharacterPoseDef, enabled: boolean): void {
  if (!enabled) return;
  switch (pose.soundKind) {
    case 'applause':
      soundEngine.playApplause();
      break;
    case 'heart':
      soundEngine.playStar();
      break;
    case 'surprise':
      soundEngine.playStickerSound('laugh');
      break;
    case 'welcome':
      soundEngine.playCheck();
      break;
    case 'explain':
      soundEngine.playClick();
      soundEngine.playCheck();
      break;
    case 'strict':
      soundEngine.playGentleWrong();
      break;
    case 'page':
      soundEngine.playStickerSound('magic');
      break;
    case 'think':
    default:
      soundEngine.playStickerSound('star');
      break;
  }
}

export const TeacherCharacter3DStage: React.FC<TeacherCharacter3DStageProps> = ({
  popup,
  settings,
  onUpdateSettings,
  onDismiss,
  language,
  numeralMode = 'western',
}) => {
  const isAr = language === 'ar';
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(() =>
    popup ? readCachedCutoutUrl(popup.pose) : null
  );
  const [pointerTilt, setPointerTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [transform, setTransform] = useState<TeacherTransform>(() => loadTeacherTransform());
  const [controlsOpen, setControlsOpen] = useState(false);
  const [exiting, setExiting] = useState(false);
  const exitTimerRef = useRef<number | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);
  const pinchRef = useRef<{ startDist: number; startScale: number } | null>(null);

  const updateTransform = (patch: Partial<TeacherTransform>) => {
    setTransform((prev) => {
      const next: TeacherTransform = { ...prev, ...patch };
      saveTeacherTransform(next);
      return next;
    });
  };

  useEffect(() => {
    if (!popup) {
      setCutoutUrl(null);
      setExiting(false);
      setControlsOpen(false);
      return;
    }

    let cancelled = false;
    setExiting(false);
    setPointerTilt({ rx: 0, ry: 0 });

    const cached = readCachedCutoutUrl(popup.pose);
    if (cached) {
      setCutoutUrl(cached);
    } else {
      setCutoutUrl(null);
      void getTransparentPoseUrl(popup.pose).then((url) => {
        if (!cancelled) setCutoutUrl(url);
      });
    }

    return () => {
      cancelled = true;
    };
  }, [popup]);

  // Auto-close timer with smooth exit transition (pauses when controls are open/being manipulated)
  useEffect(() => {
    if (!popup || !settings.autoClose || controlsOpen) return;
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);

    const holdMs = settings.displayMode === 'walk' ? 6200 : 5400;
    const t1 = window.setTimeout(() => setExiting(true), holdMs);
    const t2 = window.setTimeout(() => onDismiss(), holdMs + 520);
    exitTimerRef.current = t2;

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [popup, settings.autoClose, settings.displayMode, controlsOpen, onDismiss]);

  if (!popup) return null;

  const { pose } = popup;
  const isWalk = settings.displayMode === 'walk';

  // Pick pose-specific 3D keyframe choreography
  const motionClass = exiting
    ? 'teacher3d-exit'
    : pose.motionKind === 'joy'
    ? 'teacher3d-joy'
    : pose.motionKind === 'strict'
    ? 'teacher3d-strict'
    : pose.motionKind === 'surprised'
    ? 'teacher3d-surprised'
    : pose.motionKind === 'heart'
    ? 'teacher3d-heart'
    : pose.motionKind === 'explain'
    ? 'teacher3d-explain'
    : isWalk
    ? 'teacher3d-walk-across'
    : 'teacher3d-corner-idle';

  const shadowClass = exiting
    ? 'opacity-0 scale-50'
    : pose.motionKind === 'joy'
    ? 'teacher3d-shadow-joy'
    : pose.motionKind === 'surprised'
    ? 'teacher3d-shadow-zoom'
    : pose.motionKind === 'heart'
    ? 'teacher3d-shadow-float'
    : pose.motionKind === 'strict'
    ? 'teacher3d-shadow-firm'
    : 'teacher3d-shadow-breathe';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setControlsOpen(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = { startDist: Math.max(10, dist), startScale: transform.scale };
      dragRef.current = null;
      return;
    }

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: transform.x,
      origY: transform.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setPointerTilt({
      rx: -ny * 13,
      ry: nx * 18,
    });

    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pinchRef.current && pointersRef.current.size >= 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const nextScale = clampUnifiedScale(pinchRef.current.startScale * (dist / pinchRef.current.startDist));
      updateTransform({ scale: nextScale });
      return;
    }

    if (dragRef.current) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
      if (dragRef.current.moved) {
        updateTransform({
          x: Math.max(-window.innerWidth * 0.65, Math.min(window.innerWidth * 0.65, dragRef.current.origX + dx)),
          y: Math.max(-window.innerHeight * 0.6, Math.min(window.innerHeight * 0.35, dragRef.current.origY + dy)),
        });
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handlePointerLeave = () => {
    setPointerTilt({ rx: 0, ry: 0 });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setControlsOpen(true);
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    updateTransform({ scale: clampUnifiedScale(transform.scale + delta) });
  };

  const particles =
    pose.motionKind === 'joy'
      ? ['⭐', '✨', '🌟', '🎉', '⭐', '✨']
      : pose.motionKind === 'heart'
      ? ['💖', '💗', '✨', '💕', '💖', '✨']
      : pose.motionKind === 'surprised'
      ? ['❗', '✨', '💫', '⭐']
      : pose.motionKind === 'explain'
      ? ['💡', '✨', '📌']
      : [];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`pointer-events-none fixed inset-0 z-[130] overflow-hidden flex items-end ${
        isWalk ? 'justify-center' : isAr ? 'justify-start px-6 sm:px-10' : 'justify-end px-6 sm:px-10'
      } pb-24 sm:pb-20`}
      style={{ perspective: '1200px' }}
    >
      {/* Floating draggable, zoomable, transparent 3D character wrapper */}
      <div
        key={popup.instanceId}
        className={`relative flex flex-col items-center pointer-events-auto select-none touch-none group cursor-grab active:cursor-grabbing ${
          isWalk ? 'teacher3d-stage-walk' : 'teacher3d-stage-corner'
        }`}
        style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        }}
        onPointerEnter={() => setControlsOpen(true)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onWheel={handleWheel}
      >
        {/* Dynamic pose reaction particles floating in 3D space */}
        {particles.length > 0 && !exiting && (
          <div className="pointer-events-none absolute inset-0 overflow-visible" style={{ transformStyle: 'preserve-3d' }}>
            {particles.map((glyph, idx) => {
              const angle = (idx / particles.length) * Math.PI * 2;
              const radius = pose.motionKind === 'surprised' ? 92 : 108;
              const px = Math.cos(angle) * radius;
              const py = Math.sin(angle) * (radius * 0.72) - 42;
              return (
                <span
                  key={idx}
                  className={
                    pose.motionKind === 'heart'
                      ? 'teacher3d-particle-heart absolute left-1/2 top-1/2 text-2xl sm:text-3xl drop-shadow-md'
                      : 'teacher3d-particle-star absolute left-1/2 top-1/2 text-2xl sm:text-3xl drop-shadow-md'
                  }
                  style={{
                    '--tx': `${Math.round(px)}px`,
                    '--ty': `${Math.round(py)}px`,
                    animationDelay: `${idx * 120}ms`,
                  } as React.CSSProperties}
                >
                  {glyph}
                </span>
              );
            })}
          </div>
        )}

        {/* Interactive pointer-tilt + unified scale/rotate layer */}
        <div
          className="relative flex flex-col items-center transition-transform duration-150 ease-out"
          style={{
            transform: `perspective(1100px) scale(${transform.scale}) rotate(${transform.rotation}deg) rotateX(${pointerTilt.rx.toFixed(1)}deg) rotateY(${pointerTilt.ry.toFixed(1)}deg)`,
            transformOrigin: 'bottom center',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Pose-specific 3D choreography + continuous idle breathing */}
          <div className={`relative ${motionClass}`} style={{ transformStyle: 'preserve-3d' }}>
            {cutoutUrl ? (
              <img
                src={cutoutUrl}
                alt={isAr ? pose.labelAr : pose.labelEn}
                draggable={false}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!dragRef.current?.moved) {
                    playTeacherPoseSound(pose, settings.soundEnabled);
                    setControlsOpen(true);
                  }
                }}
                className="h-[250px] sm:h-[330px] w-auto max-w-[280px] object-contain cursor-pointer select-none"
                style={{
                  filter: 'drop-shadow(0 18px 24px rgba(15,23,42,0.28)) drop-shadow(0 4px 8px rgba(249,115,22,0.16))',
                  backfaceVisibility: 'visible',
                }}
              />
            ) : (
              <div className="h-[260px] w-[170px] flex items-center justify-center">
                <div className="w-10 h-10 rounded-full border-4 border-orange-400 border-t-transparent animate-spin" />
              </div>
            )}
          </div>

          {/* Grounded dynamic elliptical 3D shadow directly under her shoes */}
          <div
            className={`pointer-events-none -mt-3 w-36 sm:w-44 h-6 rounded-full bg-slate-950/30 dark:bg-black/55 blur-md transition-all duration-300 ${shadowClass}`}
          />
        </div>

        {/* Unified Floating Transform Controls + Pose Actions */}
        <div
          className={`mt-2 transition-opacity ${
            controlsOpen ? 'opacity-100' : 'opacity-90 group-hover:opacity-100'
          }`}
          style={{ transform: 'translateZ(30px)' }}
        >
          <UnifiedElementControls
            language={language}
            numeralMode={numeralMode}
            scale={transform.scale}
            minScale={MIN_UNIFIED_SCALE}
            maxScale={MAX_UNIFIED_SCALE}
            defaultScale={1}
            rotation={transform.rotation}
            pinned={!settings.autoClose}
            onChangeScale={(nextScale) => updateTransform({ scale: nextScale })}
            onResetScale={() => updateTransform({ scale: 1, rotation: 0, x: 0, y: 0 })}
            onChangeRotation={(nextRot) => updateTransform({ rotation: nextRot })}
            onTogglePin={() => {
              soundEngine.playClick();
              onUpdateSettings({ autoClose: !settings.autoClose });
            }}
            onDelete={() => {
              setExiting(true);
              window.setTimeout(onDismiss, 280);
            }}
            extraControls={
              <div className="flex items-center gap-1">
                <span className="px-1 text-orange-600 dark:text-orange-300 whitespace-nowrap font-black">
                  {pose.emoji} {isAr ? pose.labelAr : pose.labelEn}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateSettings({ displayMode: isWalk ? 'corner' : 'walk' });
                  }}
                  className="px-1.5 py-0.5 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-950/60 flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                  title={
                    isAr
                      ? 'التبديل بين مرور عبر السبورة أو ظهور مجسم في الزاوية'
                      : 'Toggle walk across board vs corner stage'
                  }
                >
                  {isWalk ? <Footprints className="w-3 h-3 text-orange-600" /> : <Pin className="w-3 h-3 text-sky-600" />}
                  <span>{isWalk ? (isAr ? 'مرور' : 'Walk') : isAr ? 'الزاوية' : 'Corner'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateSettings({ autoClose: !settings.autoClose });
                  }}
                  className={`px-1.5 py-0.5 rounded-lg flex items-center gap-0.5 cursor-pointer whitespace-nowrap ${
                    settings.autoClose
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
                  }`}
                  title={isAr ? 'إغلاق تلقائي بعد انتهاء الحركة' : 'Auto-close after motion'}
                >
                  <Timer className="w-3 h-3" />
                  <span>{isAr ? (settings.autoClose ? 'تلقائي' : 'مثبّت') : settings.autoClose ? 'Auto' : 'Stay'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`p-1 rounded-lg cursor-pointer ${
                    settings.soundEnabled
                      ? 'text-orange-600 hover:bg-orange-100 dark:hover:bg-orange-950/60'
                      : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title={isAr ? 'كتم/تشغيل المؤثر الصوتي' : 'Toggle voice/sound chime'}
                >
                  {settings.soundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExiting(true);
                    window.setTimeout(onDismiss, 280);
                  }}
                  className="p-1 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                  title={isAr ? 'إغلاق' : 'Close'}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
};

