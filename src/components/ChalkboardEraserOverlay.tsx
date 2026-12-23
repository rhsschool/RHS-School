import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FastForward, Volume2, VolumeX } from 'lucide-react';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { getSmartBoardDpr } from '../utils/canvasPerf';

export type BoardEraserMode = 'drawings' | 'exceptBg' | 'full' | 'pageFull' | 'pdfs';

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  decay: number;
  tint: string;
}

interface EraserPose {
  x: number;
  y: number;
  vxDir: number;
  tiltDeg: number;
}

const SWEEP_ROWS = 5;
const SWEEP_DURATION_MS = 1650;

export function getEraserPoseAtProgress(
  progress: number,
  width: number,
  height: number,
  eraserW: number,
  eraserH: number,
  rows = SWEEP_ROWS
): EraserPose {
  const safeW = Math.max(100, Number.isFinite(width) ? width : 800);
  const safeH = Math.max(100, Number.isFinite(height) ? height : 500);
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const scaled = p * rows;
  const rowIdx = Math.min(rows - 1, Math.floor(scaled));
  const localT = Math.min(1, scaled - rowIdx);
  // Smooth ease-in-out per sweep row so direction turns feel natural
  const easedT = localT < 0.5 ? 2 * localT * localT : 1 - Math.pow(-2 * localT + 2, 2) / 2;

  const goingRight = rowIdx % 2 === 0;
  const padX = eraserW * 0.42;
  const startX = goingRight ? -padX : safeW + padX;
  const endX = goingRight ? safeW + padX : -padX;
  const x = startX + (endX - startX) * easedT;

  const bandH = safeH / rows;
  const baseY = rowIdx * bandH + bandH * 0.5;
  // Subtle vertical hand glide wave during each row
  const waveY = Math.sin(easedT * Math.PI) * Math.min(12, bandH * 0.08) * (goingRight ? 1 : -1);
  // Slight step-down near row end so transition between rows sweeps cleanly
  const transitionDrop =
    rowIdx < rows - 1 && localT > 0.86 ? ((localT - 0.86) / 0.14) * bandH * 0.35 : 0;
  const y = Math.max(-eraserH * 0.2, Math.min(safeH + eraserH * 0.2, baseY + waveY + transitionDrop));

  const vxDir = goingRight ? 1 : -1;
  const tiltDeg = vxDir * (5.5 + Math.sin(localT * Math.PI) * 3.5);
  return { x, y, vxDir, tiltDeg };
}

function getModeLabels(mode: BoardEraserMode, isAr: boolean): { title: string; subtitle: string; badge: string } {
  switch (mode) {
    case 'drawings':
      return isAr
        ? {
            title: 'جاري مسح الكتابة والرسومات فقط...',
            subtitle: 'تبقى الخلفية والشبكة والقوالب سليمة',
            badge: 'الكتابة والرسومات',
          }
        : {
            title: 'Erasing writing & drawings only...',
            subtitle: 'Background, grid & templates stay intact',
            badge: 'Ink & Notes',
          };
    case 'exceptBg':
      return isAr
        ? {
            title: 'جاري مسح الكل ما عدا الخلفية...',
            subtitle: 'تُزال العناصر والرسومات وتبقى الخلفية',
            badge: 'إبقاء الخلفية',
          }
        : {
            title: 'Clearing all except background...',
            subtitle: 'All layers cleared, background kept',
            badge: 'Keep Background',
          };
    case 'pdfs':
      return isAr
        ? {
            title: 'جاري مسح ملفات وصفحات الـ PDF...',
            subtitle: 'تبقى الرسومات العادية والخلفية',
            badge: 'ملفات PDF',
          }
        : {
            title: 'Clearing all PDF files & pages...',
            subtitle: 'Other drawings & background stay intact',
            badge: 'PDF Files',
          };
    case 'pageFull':
      return isAr
        ? {
            title: 'جاري مسح الصفحة الحالية بالكامل...',
            subtitle: 'السبورة تعود نظيفة وبيضاء — التراجع متاح',
            badge: 'مسح الصفحة',
          }
        : {
            title: 'Wiping current page completely...',
            subtitle: 'Restoring clean board — Undo available',
            badge: 'Page Wipe',
          };
    case 'full':
    default:
      return isAr
        ? {
            title: 'جاري مسح السبورة بالكامل...',
            subtitle: 'إزالة المحتوى والخلفية تدريجياً للوضع الافتراضي',
            badge: 'مسح شامل',
          }
        : {
            title: 'Wiping the entire board...',
            subtitle: 'Clearing content & background to default',
            badge: 'Full Wipe',
          };
  }
}

interface ChalkboardEraserOverlayProps {
  mode: BoardEraserMode;
  sweepId: number;
  stageRef: React.RefObject<HTMLDivElement | null>;
  cleanBgColor: string;
  language: Language;
  globalSoundMuted: boolean;
  eraserSoundMuted: boolean;
  onToggleEraserSound: () => void;
  onCommitEarly: () => void;
  onComplete: (skipped: boolean) => void;
}

export const ChalkboardEraserOverlay: React.FC<ChalkboardEraserOverlayProps> = ({
  mode,
  sweepId,
  stageRef,
  cleanBgColor,
  language,
  globalSoundMuted,
  eraserSoundMuted,
  onToggleEraserSound,
  onCommitEarly,
  onComplete,
}) => {
  const isAr = language === 'ar';
  const wipeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const eraserSpriteRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const rafRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const scrubAudioRef = useRef<{ stop: () => void } | null>(null);
  const hasSnapshotRef = useRef(false);
  const committedEarlyRef = useRef(false);
  const onCommitEarlyRef = useRef(onCommitEarly);
  const onCompleteRef = useRef(onComplete);
  onCommitEarlyRef.current = onCommitEarly;
  onCompleteRef.current = onComplete;

  const isFullWipe = mode === 'full' || mode === 'pageFull';
  const [dimensions, setDimensions] = useState({ width: 1000, height: 600 });

  const finishSweep = useCallback((skipped: boolean) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (scrubAudioRef.current) {
      scrubAudioRef.current.stop();
      scrubAudioRef.current = null;
    }
    onCompleteRef.current(skipped);
  }, []);

  // Capture pre-clear ink layer BEFORE React updates underlying state for selective modes
  useLayoutEffect(() => {
    finishedRef.current = false;
    hasSnapshotRef.current = false;
    committedEarlyRef.current = false;

    const stage = stageRef.current;
    const rect = stage?.getBoundingClientRect();
    const width = Math.max(240, Math.round(rect?.width || window.innerWidth || 1000));
    const height = Math.max(220, Math.round(rect?.height || window.innerHeight - 120 || 600));
    setDimensions({ width, height });

    const dpr = getSmartBoardDpr(width, height);
    const wipeCanvas = wipeCanvasRef.current;
    const dustCanvas = dustCanvasRef.current;
    if (wipeCanvas) {
      wipeCanvas.width = Math.round(width * dpr);
      wipeCanvas.height = Math.round(height * dpr);
      const wCtx = wipeCanvas.getContext('2d');
      if (wCtx) {
        wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        wCtx.clearRect(0, 0, width, height);

        if (!isFullWipe && stage) {
          const inkCanvas = stage.querySelector('canvas[data-board-canvas="ink"]') as HTMLCanvasElement | null;
          if (inkCanvas && inkCanvas.width > 0 && inkCanvas.height > 0) {
            try {
              wCtx.drawImage(inkCanvas, 0, 0, width, height);
              hasSnapshotRef.current = true;
            } catch {
              hasSnapshotRef.current = false;
            }
          }
        }
      }
    }

    if (dustCanvas) {
      dustCanvas.width = Math.round(width * dpr);
      dustCanvas.height = Math.round(height * dpr);
      const dCtx = dustCanvas.getContext('2d');
      if (dCtx) {
        dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        dCtx.clearRect(0, 0, width, height);
      }
    }

    // For selective clear modes ('drawings' | 'exceptBg' | 'pdfs'), commit the target board state
    // synchronously after snapshot capture so untouched backgrounds, grids & templates stay visible beneath the wipe.
    if (!isFullWipe && !committedEarlyRef.current) {
      committedEarlyRef.current = true;
      onCommitEarlyRef.current();
    }
  }, [sweepId, mode, isFullWipe, stageRef]);

  // Handle eraser scrub sound mute/unmute live during sweep
  useEffect(() => {
    if (finishedRef.current) return;
    if (globalSoundMuted || eraserSoundMuted) {
      scrubAudioRef.current?.stop();
      scrubAudioRef.current = null;
    }
  }, [globalSoundMuted, eraserSoundMuted]);

  // Keyboard Escape finishes sweep immediately
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finishSweep(true);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [finishSweep]);

  // Main 60fps animation loop
  useEffect(() => {
    const width = dimensions.width;
    const height = dimensions.height;
    const eraserW = Math.max(150, Math.min(250, Math.round(width * 0.22)));
    const eraserH = Math.round(eraserW * 0.36);
    const swathThickness = Math.max(height / SWEEP_ROWS + 44, eraserH * 1.48);

    const wipeCanvas = wipeCanvasRef.current;
    const dustCanvas = dustCanvasRef.current;
    const wCtx = wipeCanvas?.getContext('2d') || null;
    const dCtx = dustCanvas?.getContext('2d') || null;

    if (!globalSoundMuted && !eraserSoundMuted) {
      scrubAudioRef.current = soundEngine.playEraserScrub(SWEEP_DURATION_MS / 1000, SWEEP_ROWS);
    }

    const particles: DustParticle[] = [];
    const maxParticles = 140;
    const startTime = performance.now();
    let prevPose = getEraserPoseAtProgress(0, width, height, eraserW, eraserH, SWEEP_ROWS);

    const spawnDust = (pose: EraserPose, count: number) => {
      const tintPool = ['#FFFFFF', '#F5F5F4', '#FEFCE8', '#E7E5E4'];
      for (let i = 0; i < count; i++) {
        if (particles.length >= maxParticles) particles.shift();
        const spreadX = (Math.random() - 0.5) * eraserW * 0.85;
        const spreadY = (Math.random() - 0.5) * eraserH * 0.5;
        particles.push({
          x: pose.x + spreadX,
          y: pose.y + spreadY,
          vx: -pose.vxDir * (0.9 + Math.random() * 2.4) + (Math.random() - 0.5) * 1.2,
          vy: 0.4 + Math.random() * 1.8,
          r: 2.2 + Math.random() * 8.5,
          alpha: 0.38 + Math.random() * 0.34,
          decay: 0.022 + Math.random() * 0.028,
          tint: tintPool[Math.floor(Math.random() * tintPool.length)],
        });
      }
    };

    const drawSwath = (from: EraserPose, to: EraserPose) => {
      if (!wCtx) return;
      if (isFullWipe) {
        // Progressively paint clean default board surface right behind the felt pad
        wCtx.save();
        wCtx.globalCompositeOperation = 'source-over';
        wCtx.strokeStyle = cleanBgColor;
        wCtx.lineCap = 'round';
        wCtx.lineJoin = 'round';
        wCtx.lineWidth = swathThickness;
        wCtx.beginPath();
        wCtx.moveTo(from.x, from.y);
        wCtx.lineTo(to.x, to.y);
        wCtx.stroke();
        // Slight soft leading edge feather so it feels like chalk clearing
        wCtx.globalAlpha = 0.35;
        wCtx.lineWidth = swathThickness * 1.12;
        wCtx.beginPath();
        wCtx.moveTo(from.x, from.y);
        wCtx.lineTo(to.x, to.y);
        wCtx.stroke();
        wCtx.restore();
      } else if (hasSnapshotRef.current) {
        // Erase pre-clear captured ink right underneath the moving felt pad,
        // revealing the untouched background, grid, lines & templates below!
        wCtx.save();
        wCtx.globalCompositeOperation = 'destination-out';
        wCtx.strokeStyle = 'rgba(0,0,0,1)';
        wCtx.lineCap = 'round';
        wCtx.lineJoin = 'round';
        wCtx.lineWidth = swathThickness;
        wCtx.beginPath();
        wCtx.moveTo(from.x, from.y);
        wCtx.lineTo(to.x, to.y);
        wCtx.stroke();
        wCtx.restore();
      }
    };

    const step = (now: number) => {
      if (finishedRef.current) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / SWEEP_DURATION_MS);
      const pose = getEraserPoseAtProgress(progress, width, height, eraserW, eraserH, SWEEP_ROWS);

      drawSwath(prevPose, pose);
      prevPose = pose;

      if (eraserSpriteRef.current) {
        eraserSpriteRef.current.style.transform = `translate3d(${(pose.x - eraserW / 2).toFixed(1)}px, ${(
          pose.y - eraserH / 2
        ).toFixed(1)}px, 0) rotate(${pose.tiltDeg.toFixed(2)}deg)`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.round(progress * 100)}%`;
      }

      if (dCtx) {
        dCtx.clearRect(0, 0, width, height);
        // Subtle fading chalk smear trail right behind eraser
        dCtx.save();
        const trailGrad = dCtx.createRadialGradient(
          pose.x - pose.vxDir * (eraserW * 0.28),
          pose.y,
          eraserH * 0.1,
          pose.x - pose.vxDir * (eraserW * 0.28),
          pose.y,
          eraserW * 0.85
        );
        trailGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
        trailGrad.addColorStop(1, 'rgba(255,255,255,0)');
        dCtx.fillStyle = trailGrad;
        dCtx.beginPath();
        dCtx.ellipse(
          pose.x - pose.vxDir * (eraserW * 0.28),
          pose.y,
          eraserW * 0.85,
          eraserH * 0.65,
          0,
          0,
          Math.PI * 2
        );
        dCtx.fill();
        dCtx.restore();

        spawnDust(pose, 4);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.r *= 1.015;
          p.alpha -= p.decay;
          if (p.alpha <= 0.01) {
            particles.splice(i, 1);
            continue;
          }
          dCtx.save();
          dCtx.globalAlpha = p.alpha;
          dCtx.fillStyle = p.tint;
          dCtx.beginPath();
          dCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          dCtx.fill();
          dCtx.restore();
        }
      }

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        // Ensure 100% clean completion fill before finishing
        if (wCtx && isFullWipe) {
          wCtx.fillStyle = cleanBgColor;
          wCtx.fillRect(0, 0, width, height);
        }
        window.setTimeout(() => {
          finishSweep(false);
        }, 120);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (scrubAudioRef.current) {
        scrubAudioRef.current.stop();
        scrubAudioRef.current = null;
      }
    };
  }, [sweepId, dimensions.width, dimensions.height, isFullWipe, cleanBgColor, finishSweep]);

  const eraserW = Math.max(150, Math.min(250, Math.round(dimensions.width * 0.22)));
  const eraserH = Math.round(eraserW * 0.36);
  const labels = getModeLabels(mode, isAr);
  const effectiveMuted = globalSoundMuted || eraserSoundMuted;

  return (
    <div
      data-board-eraser-overlay="true"
      className="absolute inset-0 overflow-hidden select-none"
      style={{ zIndex: 45, cursor: 'wait' }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Progressive wipe canvas (reveals clean board for full wipes OR erases captured ink for selective modes) */}
      <canvas
        ref={wipeCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Lightweight fading chalk dust & soft felt wipe streaks */}
      <canvas
        ref={dustCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Giant Wooden Chalkboard Eraser matching «رف الطباشير» */}
      <div
        ref={eraserSpriteRef}
        className="pointer-events-none absolute top-0 left-0 will-change-transform drop-shadow-[0_18px_22px_rgba(15,23,42,0.42)]"
        style={{ width: eraserW, height: eraserH }}
      >
        <svg viewBox="0 0 260 94" className="w-full h-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="eraserWoodTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D99B58" />
              <stop offset="48%" stopColor="#A9642D" />
              <stop offset="100%" stopColor="#6D3915" />
            </linearGradient>
            <linearGradient id="eraserWoodGrip" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5C2D0F" />
              <stop offset="22%" stopColor="#8F4E20" />
              <stop offset="50%" stopColor="#B8733A" />
              <stop offset="78%" stopColor="#8F4E20" />
              <stop offset="100%" stopColor="#5C2D0F" />
            </linearGradient>
            <linearGradient id="eraserFeltBase" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3F3F46" />
              <stop offset="65%" stopColor="#27272A" />
              <stop offset="100%" stopColor="#18181B" />
            </linearGradient>
            <linearGradient id="eraserChalkRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F5F5F4" stopOpacity="0.3" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="70%" stopColor="#FEFCE8" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#F5F5F4" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient id="eraserBrassBand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>

          {/* Soft contact dust halo beneath felt pad */}
          <ellipse cx="130" cy="84" rx="124" ry="8" fill="#FFFFFF" opacity="0.45" />

          {/* Felt erasing pad body */}
          <rect x="6" y="54" width="248" height="29" rx="7" fill="url(#eraserFeltBase)" stroke="#09090B" strokeWidth="1.5" />
          {/* Layered cream wool stripe inside felt */}
          <rect x="8" y="61" width="244" height="7" rx="3" fill="#E7E5E4" opacity="0.85" />
          {/* Chalk dust edge on erasing contact surface */}
          <rect x="10" y="77" width="240" height="5.5" rx="2.75" fill="url(#eraserChalkRim)" />
          {/* Subtle vertical felt rib lines */}
          <g stroke="#52525B" strokeWidth="1" opacity="0.55">
            <line x1="34" y1="56" x2="34" y2="78" />
            <line x1="66" y1="56" x2="66" y2="78" />
            <line x1="98" y1="56" x2="98" y2="78" />
            <line x1="130" y1="56" x2="130" y2="78" />
            <line x1="162" y1="56" x2="162" y2="78" />
            <line x1="194" y1="56" x2="194" y2="78" />
            <line x1="226" y1="56" x2="226" y2="78" />
          </g>

          {/* Brass chalk-tray trim strip between wood & felt */}
          <rect x="9" y="50" width="242" height="5" rx="2" fill="url(#eraserBrassBand)" />

          {/* Main beveled wooden body */}
          <path
            d="M 12 50 L 18 22 Q 20 14 29 14 L 231 14 Q 240 14 242 22 L 248 50 Z"
            fill="url(#eraserWoodTop)"
            stroke="#451A03"
            strokeWidth="1.8"
          />
          {/* Top ergonomic grip handle */}
          <rect x="44" y="4" width="172" height="14" rx="7" fill="url(#eraserWoodGrip)" stroke="#451A03" strokeWidth="1.4" />
          {/* Subtle wood grain lines */}
          <g stroke="#451A03" strokeWidth="1" opacity="0.26" fill="none">
            <path d="M 28 28 Q 95 24 165 29 T 232 27" />
            <path d="M 22 39 Q 90 35 155 41 T 238 38" />
          </g>
          {/* Specular top highlight */}
          <rect x="58" y="7" width="144" height="3" rx="1.5" fill="#FDE68A" opacity="0.45" />
          {/* Classic brass school plate on front of wood block */}
          <rect x="86" y="25" width="88" height="18" rx="4" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.2" opacity="0.92" />
          <text
            x="130"
            y="37.5"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#78350F"
            style={{ fontFamily: "'Cairo', sans-serif" }}
          >
            {isAr ? 'ممحاة السبورة' : 'CHALK ERASER'}
          </text>
        </svg>
      </div>

      {/* Floating Compact Control Pill: Mode Info + Sound Mute Toggle + Skip / Finish Now */}
      <div
        className="absolute top-3 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-lg rounded-2xl bg-slate-900/90 text-white border border-amber-300/45 shadow-2xl backdrop-blur-md px-3.5 py-2.5 flex items-center gap-3 pointer-events-auto"
        onPointerDown={(e) => e.stopPropagation()}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-300/40 flex items-center justify-center shrink-0 text-lg">
          🧽
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs sm:text-sm font-extrabold truncate text-amber-100">
              {labels.title}
            </span>
          </div>
          <div className="text-[10px] text-slate-300 truncate">{labels.subtitle}</div>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300"
              style={{ width: '0%' }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleEraserSound}
          disabled={globalSoundMuted}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-amber-200 border border-white/15 transition-colors shrink-0 cursor-pointer"
          title={
            globalSoundMuted
              ? isAr
                ? 'الصوت مكتوم عاماً'
                : 'Global sound muted'
              : effectiveMuted
              ? isAr
                ? 'تشغيل صوت المسح'
                : 'Unmute eraser sound'
              : isAr
              ? 'كتم صوت المسح'
              : 'Mute eraser sound'
          }
        >
          {effectiveMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => finishSweep(true)}
          className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          title={isAr ? 'تخطي الأنيميشن وإنهاء المسح فوراً (Esc)' : 'Skip animation & finish now (Esc)'}
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>{isAr ? 'تخطي / إنهاء فوراً' : 'Finish Now'}</span>
        </button>
      </div>
    </div>
  );
};
