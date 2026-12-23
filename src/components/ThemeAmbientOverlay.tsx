import React, { useEffect, useRef, useState } from 'react';
import { InteractiveThemeDef } from '../data/interactiveThemes';

export const THEME_3D_DEPTH_KEY = 'rhs_theme_3d_depth_v1';
export const THEME_3D_TOGGLE_EVENT = 'rhs-theme-3d-toggle';

export function loadTheme3dDepth(): boolean {
  try {
    const raw = window.localStorage.getItem(THEME_3D_DEPTH_KEY);
    if (raw === null) return true;
    return raw !== '0' && raw !== 'false';
  } catch {
    return true;
  }
}

export function saveTheme3dDepth(enabled: boolean): void {
  try {
    window.localStorage.setItem(THEME_3D_DEPTH_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(THEME_3D_TOGGLE_EVENT, { detail: enabled }));
  }
}

interface ThemeAmbientOverlayProps {
  theme: InteractiveThemeDef;
  motionEnabled: boolean;
  darkMode: boolean;
  tapBursts?: Array<{ id: number; x: number; y: number }>;
  opacity?: number;
}

const RAIN_DROPS = Array.from({ length: 26 }, (_, i) => ({
  left: `${((i * 37 + 11) % 96) + 2}%`,
  delay: `${-((i * 0.29) % 1.4).toFixed(2)}s`,
  duration: `${(1.05 + (i % 5) * 0.16).toFixed(2)}s`,
  height: 16 + (i % 4) * 7,
  opacity: 0.34 + (i % 3) * 0.14,
}));

const SNOW_FLAKES = Array.from({ length: 26 }, (_, i) => ({
  left: `${((i * 41 + 7) % 94) + 3}%`,
  delay: `${-((i * 0.75) % 9.5).toFixed(2)}s`,
  duration: `${(7.5 + (i % 5) * 1.35).toFixed(2)}s`,
  size: 7 + (i % 4) * 3,
  isGlyph: i % 3 === 0,
}));

const AUTUMN_LEAVES = Array.from({ length: 18 }, (_, i) => ({
  left: `${((i * 43 + 9) % 92) + 4}%`,
  delay: `${-((i * 0.95) % 10.5).toFixed(2)}s`,
  duration: `${(8.6 + (i % 4) * 1.45).toFixed(2)}s`,
  size: 16 + (i % 3) * 5,
  color: ['#F97316', '#EA580C', '#F59E0B', '#DC2626', '#D97706'][i % 5],
}));

const SPRING_PETALS = Array.from({ length: 20 }, (_, i) => ({
  left: `${((i * 39 + 5) % 94) + 3}%`,
  delay: `${-((i * 0.85) % 9.5).toFixed(2)}s`,
  duration: `${(8.2 + (i % 5) * 1.25).toFixed(2)}s`,
  size: 11 + (i % 3) * 4,
  color: ['#F472B6', '#F9A8D4', '#FBCFE8', '#FB7185'][i % 4],
}));

type Theme3dAccentKind = 'cube' | 'orbit' | 'bubble' | 'lantern' | 'prism';

function getTheme3dAccentKind(themeId: string): Theme3dAccentKind {
  if (
    themeId === 'geometric-lab-3d' ||
    themeId === 'wood-architect-3d'
  ) {
    return 'cube';
  }
  if (themeId === 'space-observatory-3d' || themeId === 'aurora-borealis') {
    return 'orbit';
  }
  if (
    themeId === 'bubble-meadow' ||
    themeId === 'ocean-waves' ||
    themeId === 'oceanic-depth-3d'
  ) {
    return 'bubble';
  }
  if (
    themeId === 'cozy-study-3d' ||
    themeId === 'golden-oasis' ||
    themeId === 'enchanted-woods'
  ) {
    return 'lantern';
  }
  return 'prism';
}

/**
 * Pure CSS 3D floating cube positioned strictly near board corners.
 */
const Floating3DCube: React.FC<{
  size: number;
  primary: string;
  secondary: string;
  darkMode: boolean;
  animated: boolean;
  className: string;
  delay?: string;
}> = ({ size, primary, secondary, darkMode, animated, className, delay = '0s' }) => {
  const half = size / 2;
  const alpha = darkMode ? '36' : '2c';
  const borderCol = `${primary}${darkMode ? 'bb' : '99'}`;
  const faceBase: React.CSSProperties = {
    border: `1.5px solid ${borderCol}`,
    background: `linear-gradient(135deg, ${primary}${alpha}, ${secondary}${darkMode ? '22' : '1d'})`,
    boxShadow: `inset 0 0 12px ${primary}33`,
  };

  return (
    <div
      className={`absolute ${className} ${animated ? 'theme-3d-float-a' : ''}`}
      style={{ width: size, height: size, animationDelay: delay }}
    >
      <div
        className={`theme-3d-cube w-full h-full ${animated ? 'theme-3d-cube-spin' : ''}`}
        style={{ animationDelay: delay }}
      >
        <div className="theme-3d-cube-face" style={{ ...faceBase, transform: `translateZ(${half}px)` }} />
        <div className="theme-3d-cube-face" style={{ ...faceBase, transform: `rotateY(180deg) translateZ(${half}px)` }} />
        <div className="theme-3d-cube-face" style={{ ...faceBase, transform: `rotateY(90deg) translateZ(${half}px)` }} />
        <div className="theme-3d-cube-face" style={{ ...faceBase, transform: `rotateY(-90deg) translateZ(${half}px)` }} />
        <div className="theme-3d-cube-face" style={{ ...faceBase, transform: `rotateX(90deg) translateZ(${half}px)` }} />
        <div className="theme-3d-cube-face" style={{ ...faceBase, transform: `rotateX(-90deg) translateZ(${half}px)` }} />
      </div>
    </div>
  );
};

/**
 * Rich scenic frame & atmospheric perimeter overlay per theme with interactive 3D depth parallax.
 * Strictly `pointer-events-none` and non-blocking so ink, clicks, and PDF interactions stay 100% responsive.
 */
export const ThemeAmbientOverlay: React.FC<ThemeAmbientOverlayProps> = ({
  theme,
  motionEnabled,
  darkMode,
  tapBursts = [],
  opacity = 1,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [depth3dEnabled, setDepth3dEnabled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? loadTheme3dDepth() : true
  );

  useEffect(() => {
    const onToggle = (ev: Event) => {
      const detail = (ev as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setDepth3dEnabled(detail);
      } else {
        setDepth3dEnabled(loadTheme3dDepth());
      }
    };
    window.addEventListener(THEME_3D_TOGGLE_EVENT, onToggle);
    return () => window.removeEventListener(THEME_3D_TOGGLE_EVENT, onToggle);
  }, []);

  const active3d = motionEnabled && depth3dEnabled && theme.id !== 'default';

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (!active3d) {
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
      return;
    }

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let vw = Math.max(1, window.innerWidth);
    let vh = Math.max(1, window.innerHeight);

    const handleResize = () => {
      vw = Math.max(1, window.innerWidth);
      vh = Math.max(1, window.innerHeight);
    };

    const tick = () => {
      rafId = 0;
      if (document.hidden) return;
      const dx = targetX - curX;
      const dy = targetY - curY;
      if (Math.abs(dx) < 0.0008 && Math.abs(dy) < 0.0008) {
        curX = targetX;
        curY = targetY;
        el.style.setProperty('--px', curX.toFixed(4));
        el.style.setProperty('--py', curY.toFixed(4));
        return;
      }
      curX += dx * 0.085;
      curY += dy * 0.085;
      el.style.setProperty('--px', curX.toFixed(4));
      el.style.setProperty('--py', curY.toFixed(4));
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetX = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));
      scheduleTick();
    };

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      // Subtle tilt reaction on phones/tablets without overriding pointer extremes
      targetX = Math.max(-1, Math.min(1, e.gamma / 28));
      targetY = Math.max(-1, Math.min(1, (e.beta - 35) / 28));
      scheduleTick();
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    if (typeof window.DeviceOrientationEvent !== 'undefined') {
      window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, [active3d, theme.id]);

  if (theme.id === 'default') return null;

  const palette = darkMode ? theme.night : theme.day;
  const { primaryColor, secondaryColor, accentColor } = theme.motion;
  const anim = (cls: string) => (motionEnabled ? cls : '');
  const tapKind = theme.tapEffectKind || 'sparkle';
  const accentKind = getTheme3dAccentKind(theme.id);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="theme-3d-scene pointer-events-none absolute inset-0 overflow-hidden select-none transition-opacity duration-150"
      style={{
        zIndex: 3,
        opacity: Math.max(0, Math.min(1, opacity)),
        contain: 'layout style paint',
        ['--px' as string]: '0',
        ['--py' as string]: '0',
      }}
    >
      {/* 1. THEME-SPECIFIC SCENIC BACKDROP ACCENTS (Back 3D Parallax Plane) */}
      <div
        className={`absolute inset-0 ${active3d ? 'theme-3d-layer-back' : 'theme-3d-static'}`}
      >

      {/* Bubble Meadow: Colorful glossy translucent water bubbles floating along edges */}
      {theme.id === 'bubble-meadow' && (
        <div className="absolute inset-0">
          {[
            { top: '6%', left: '3.5%', size: 54, border: '#06B6D4', bg: 'rgba(167, 243, 208, 0.34)', delay: '0s' },
            { top: '18%', left: '7.5%', size: 28, border: '#10B981', bg: 'rgba(186, 230, 253, 0.36)', delay: '1.8s' },
            { top: '10%', right: '5%', size: 62, border: '#38BDF8', bg: 'rgba(110, 231, 183, 0.28)', delay: '0.9s' },
            { top: '28%', right: '3%', size: 32, border: '#2DD4BF', bg: 'rgba(165, 243, 252, 0.32)', delay: '2.7s' },
            { bottom: '18%', left: '4%', size: 46, border: '#38BDF8', bg: 'rgba(167, 243, 208, 0.30)', delay: '1.2s' },
            { bottom: '8%', left: '11%', size: 24, border: '#10B981', bg: 'rgba(224, 242, 254, 0.36)', delay: '3.4s' },
            { bottom: '14%', right: '5%', size: 58, border: '#0EA5E9', bg: 'rgba(110, 231, 183, 0.30)', delay: '2.1s' },
            { bottom: '28%', right: '8.5%', size: 26, border: '#059669', bg: 'rgba(186, 230, 253, 0.34)', delay: '4.1s' },
          ].map((b, i) => (
            <div
              key={i}
              className={`${anim('animate-edge-float')} absolute rounded-full backdrop-blur-[1px]`}
              style={{
                top: b.top,
                left: b.left,
                right: b.right,
                bottom: b.bottom,
                width: b.size,
                height: b.size,
                border: `2.5px solid ${b.border}`,
                background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.85) 0%, ${b.bg} 55%, rgba(255,255,255,0.12) 100%)`,
                boxShadow: `inset -4px -4px 10px ${b.border}33, 0 4px 14px ${b.border}28`,
                animationDelay: b.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Golden Oasis: Layered desert sand dunes along bottom + geometric filigree corners */}
      {theme.id === 'golden-oasis' && (
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 1440 210"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 right-0 w-full h-24 sm:h-32"
          >
            <defs>
              <linearGradient id="oasisDuneBack" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={darkMode ? '#78350F' : '#F59E0B'} stopOpacity="0.40" />
                <stop offset="50%" stopColor={darkMode ? '#92400E' : '#FBBF24'} stopOpacity="0.48" />
                <stop offset="100%" stopColor={darkMode ? '#78350F' : '#D97706'} stopOpacity="0.40" />
              </linearGradient>
              <linearGradient id="oasisDuneFront" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={darkMode ? '#451A03' : '#D97706'} stopOpacity="0.52" />
                <stop offset="60%" stopColor={darkMode ? '#78350F' : '#F59E0B'} stopOpacity="0.58" />
                <stop offset="100%" stopColor={darkMode ? '#451A03' : '#B45309'} stopOpacity="0.52" />
              </linearGradient>
            </defs>
            <path
              d="M0,120 Q280,35 580,105 T1160,85 Q1320,75 1440,105 L1440,210 L0,210 Z"
              fill="url(#oasisDuneBack)"
            />
            <path
              d="M0,160 Q360,95 760,150 T1440,130 L1440,210 L0,210 Z"
              fill="url(#oasisDuneFront)"
            />
          </svg>

          {(['top-3 left-3', 'top-3 right-3 rotate-90'] as const).map((pos, idx) => (
            <svg
              key={idx}
              viewBox="0 0 64 64"
              className={`absolute ${pos} w-12 h-12 opacity-65`}
              fill="none"
              stroke={palette.frameOuterColor}
              strokeWidth="2.5"
            >
              <path d="M4 36 V10 Q4 4 10 4 H36" />
              <path d="M12 28 V14 H28" strokeOpacity="0.65" />
              <polygon points="14,14 20,10 24,14 20,18" fill={palette.frameInnerColor} fillOpacity="0.6" />
            </svg>
          ))}

          {[
            { top: '12%', right: '8%', size: 8, delay: '0s' },
            { top: '24%', left: '6%', size: 6, delay: '1.6s' },
            { bottom: '22%', left: '9%', size: 7, delay: '2.5s' },
            { bottom: '18%', right: '11%', size: 8, delay: '3.2s' },
          ].map((m, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-twinkle')} absolute rounded-full`}
              style={{
                top: m.top,
                left: m.left,
                right: m.right,
                bottom: m.bottom,
                width: m.size,
                height: m.size,
                backgroundColor: idx % 2 === 0 ? primaryColor : theme.motion.accentColor,
                boxShadow: `0 0 12px ${primaryColor}`,
                animationDelay: m.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Enchanted Glow Woods: Rich gold & turquoise glowing fireflies + corner foliage */}
      {theme.id === 'enchanted-woods' && (
        <div className="absolute inset-0">
          {[
            { top: '9%', left: '5%', color: '#FDE047', size: 10, delay: '0s' },
            { top: '18%', left: '10%', color: '#2DD4BF', size: 8, delay: '1.4s' },
            { top: '14%', right: '6%', color: '#2DD4BF', size: 11, delay: '0.7s' },
            { top: '30%', right: '4%', color: '#FDE047', size: 7, delay: '2.6s' },
            { bottom: '22%', left: '4.5%', color: '#34D399', size: 9, delay: '2.0s' },
            { bottom: '12%', left: '9%', color: '#FDE047', size: 8, delay: '3.4s' },
            { bottom: '18%', right: '7%', color: '#2DD4BF', size: 10, delay: '1.1s' },
            { bottom: '28%', right: '10%', color: '#FDE047', size: 7, delay: '3.9s' },
          ].map((orb, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-twinkle')} absolute rounded-full`}
              style={{
                top: orb.top,
                left: orb.left,
                right: orb.right,
                bottom: orb.bottom,
                width: orb.size,
                height: orb.size,
                backgroundColor: orb.color,
                boxShadow: `0 0 18px 5px ${orb.color}99`,
                animationDelay: orb.delay,
              }}
            />
          ))}
          <div
            className="absolute top-0 left-0 right-0 h-16 opacity-35"
            style={{
              background: 'linear-gradient(180deg, rgba(45,212,191,0.22) 0%, transparent 100%)',
            }}
          />
        </div>
      )}

      {/* Cloud & Rainbow Sky */}
      {theme.id === 'cloud-rainbow' && (
        <div className="absolute inset-0">
          <div
            className="absolute top-0 left-0 right-0 h-2.5 opacity-90"
            style={{
              background:
                'linear-gradient(90deg, #F43F5E 0%, #FB923C 18%, #FACC15 36%, #4ADE80 54%, #38BDF8 74%, #A855F7 100%)',
            }}
          />
          {[
            { cls: 'top-5 left-5 w-32 sm:w-44', delay: '0s', op: darkMode ? 0.25 : 0.92 },
            { cls: 'top-8 right-6 w-28 sm:w-40', delay: '2.4s', op: darkMode ? 0.22 : 0.88 },
            { cls: 'bottom-16 left-6 w-28 sm:w-36', delay: '4s', op: darkMode ? 0.18 : 0.72 },
            { cls: 'bottom-14 right-8 w-36 sm:w-48', delay: '1.5s', op: darkMode ? 0.22 : 0.82 },
          ].map((cl, idx) => (
            <svg
              key={idx}
              viewBox="0 0 160 72"
              className={`${anim('animate-edge-drift')} absolute ${cl.cls} drop-shadow-md`}
              style={{ opacity: cl.op, animationDelay: cl.delay }}
            >
              <path
                d="M34 62 H126 A20 20 0 0 0 130 22.5 A26 26 0 0 0 80 14 A22 22 0 0 0 38 25 A18 18 0 0 0 34 62 Z"
                fill="#FFFFFF"
              />
              <path
                d="M38 58 H122 A14 14 0 0 0 124 38"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>
          ))}
        </div>
      )}

      {/* Fun Carnival */}
      {theme.id === 'fun-carnival' && (
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 1200 54"
            preserveAspectRatio="none"
            className="absolute top-0 left-0 right-0 w-full h-11 sm:h-12 drop-shadow-sm"
          >
            <path d="M0,4 Q300,14 600,4 T1200,4" fill="none" stroke="#9F1239" strokeWidth="2.5" />
            {Array.from({ length: 24 }).map((_, i) => {
              const x0 = i * 50;
              const colors = ['#F43F5E', '#FACC15', '#06B6D4', '#A855F7', '#22C55E', '#FB923C'];
              const fill = colors[i % colors.length];
              return (
                <polygon
                  key={i}
                  points={`${x0 + 3},6 ${x0 + 47},6 ${x0 + 25},44`}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  opacity="0.92"
                />
              );
            })}
          </svg>
          <div
            className={`${anim('animate-edge-twinkle')} absolute bottom-20 left-5 w-4 h-4 rounded-full`}
            style={{ backgroundColor: '#F43F5E' }}
          />
          <div
            className={`${anim('animate-edge-float')} absolute bottom-24 right-6 w-4 h-4 rotate-45 rounded-xs`}
            style={{ backgroundColor: '#06B6D4', animationDelay: '1.3s' }}
          />
          <div
            className={`${anim('animate-edge-twinkle')} absolute top-16 right-5 w-3.5 h-3.5 rounded-full`}
            style={{ backgroundColor: '#FACC15', animationDelay: '2.2s' }}
          />
        </div>
      )}

      {/* Junior Explorer */}
      {theme.id === 'junior-explorer' && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-2.5 sm:inset-3 rounded-xl border-2 border-dashed opacity-60"
            style={{ borderColor: darkMode ? '#F59E0B' : '#78350F' }}
          />
          {['top-4 left-4', 'top-4 right-4', 'bottom-4 left-4', 'bottom-4 right-4'].map((pos, idx) => (
            <div
              key={idx}
              className={`absolute ${pos} w-3.5 h-3.5 rounded-full border shadow-sm`}
              style={{
                background: 'radial-gradient(circle at 35% 35%, #FDE68A, #B45309)',
                borderColor: '#451A03',
              }}
            />
          ))}
          <svg
            viewBox="0 0 120 120"
            className={`${anim('animate-edge-twinkle')} absolute bottom-16 right-6 w-20 h-20 sm:w-24 sm:h-24 opacity-30`}
            fill="none"
            stroke={darkMode ? '#FBBF24' : '#78350F'}
            strokeWidth="2"
          >
            <circle cx="60" cy="60" r="46" strokeDasharray="4 4" />
            <circle cx="60" cy="60" r="34" />
            <polygon points="60,10 68,52 110,60 68,68 60,110 52,68 10,60 52,52" fill={darkMode ? '#F59E0B' : '#9A3412'} fillOpacity="0.25" />
            <circle cx="60" cy="60" r="5" fill={darkMode ? '#FDE68A' : '#78350F'} />
          </svg>
        </div>
      )}

      {/* Pastel Macaron */}
      {theme.id === 'pastel-macaron' && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-2 rounded-[36px] border-[3px] opacity-60"
            style={{
              borderColor: '#FFFFFF',
              boxShadow: `inset 0 0 28px ${palette.frameGlow}`,
            }}
          />
          {[
            { top: '8%', left: '4.5%', color: '#EC4899', rot: '18deg', delay: '0s' },
            { top: '12%', right: '5%', color: '#FB923C', rot: '-22deg', delay: '1.3s' },
            { top: '28%', left: '3%', color: '#2DD4BF', rot: '35deg', delay: '2.5s' },
            { bottom: '20%', left: '5.5%', color: '#A855F7', rot: '-15deg', delay: '1.8s' },
            { bottom: '18%', right: '5.5%', color: '#F43F5E', rot: '25deg', delay: '3.1s' },
            { bottom: '30%', right: '4%', color: '#FBBF24', rot: '-30deg', delay: '0.7s' },
          ].map((sp, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-float')} absolute w-5 h-2 rounded-full shadow-xs`}
              style={{
                top: sp.top,
                left: sp.left,
                right: sp.right,
                bottom: sp.bottom,
                backgroundColor: sp.color,
                transform: `rotate(${sp.rot})`,
                opacity: 0.78,
                animationDelay: sp.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Aurora Borealis */}
      {theme.id === 'aurora-borealis' && (
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 1440 280"
            preserveAspectRatio="none"
            className={`${anim('animate-edge-ribbon')} absolute top-0 left-0 right-0 w-full h-44 sm:h-56 opacity-75`}
          >
            <defs>
              <linearGradient id="auroraRibbon1" x1="0" y1="0" x2="1" y2="0.4">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
                <stop offset="28%" stopColor="#2DD4BF" stopOpacity="0.52" />
                <stop offset="58%" stopColor="#8B5CF6" stopOpacity="0.48" />
                <stop offset="85%" stopColor="#34D399" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="auroraRibbon2" x1="0" y1="0.2" x2="1" y2="0">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
                <stop offset="35%" stopColor="#A855F7" stopOpacity="0.42" />
                <stop offset="68%" stopColor="#10B981" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
              <filter id="auroraBlur">
                <feGaussianBlur stdDeviation="16" />
              </filter>
            </defs>
            <path
              d="M-60,0 L1500,0 L1500,150 Q1140,245 780,145 T-60,180 Z"
              fill="url(#auroraRibbon1)"
              filter="url(#auroraBlur)"
            />
            <path
              d="M-60,0 L1500,0 L1500,115 Q1020,210 620,110 T-60,140 Z"
              fill="url(#auroraRibbon2)"
              filter="url(#auroraBlur)"
            />
          </svg>

          {[
            { top: '7%', left: '12%', s: 4, d: '0s' },
            { top: '13%', left: '34%', s: 3, d: '1.4s' },
            { top: '9%', right: '22%', s: 4, d: '2.2s' },
            { top: '17%', right: '8%', s: 3, d: '0.8s' },
            { bottom: '20%', left: '6%', s: 3, d: '3.1s' },
            { bottom: '18%', right: '9%', s: 4, d: '1.9s' },
          ].map((st, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-twinkle')} absolute rounded-full bg-white`}
              style={{
                top: st.top,
                left: st.left,
                right: st.right,
                bottom: st.bottom,
                width: st.s,
                height: st.s,
                boxShadow: '0 0 10px 2px rgba(165, 243, 252, 0.9)',
                animationDelay: st.d,
              }}
            />
          ))}
        </div>
      )}

      {/* Sunny Farmstead */}
      {theme.id === 'sunny-farmstead' && (
        <div className="absolute inset-0">
          <div
            className={`${anim('animate-edge-twinkle')} absolute top-3.5 right-5 w-14 h-14 sm:w-16 sm:h-16 rounded-full`}
            style={{
              background: darkMode
                ? 'radial-gradient(circle, #FEF08A 0%, #F59E0B 65%, transparent 100%)'
                : 'radial-gradient(circle, #FEF08A 0%, #FACC15 62%, rgba(250,204,21,0) 100%)',
              boxShadow: '0 0 28px rgba(250, 204, 21, 0.72)',
              opacity: darkMode ? 0.55 : 0.92,
            }}
          />

          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 right-0 w-full h-24 sm:h-28"
          >
            <path
              d="M0,78 Q380,22 760,68 T1440,56 L1440,160 L0,160 Z"
              fill={darkMode ? '#14532D' : '#4ADE80'}
              fillOpacity={darkMode ? 0.58 : 0.52}
            />
            <path
              d="M0,104 Q440,62 900,102 T1440,92 L1440,160 L0,160 Z"
              fill={darkMode ? '#166534' : '#22C55E'}
              fillOpacity={darkMode ? 0.65 : 0.58}
            />
            <rect
              x="0"
              y="112"
              width="1440"
              height="6"
              fill={darkMode ? '#92400E' : '#FDE68A'}
              fillOpacity="0.72"
            />
            <rect
              x="0"
              y="134"
              width="1440"
              height="6"
              fill={darkMode ? '#92400E' : '#FDE68A'}
              fillOpacity="0.72"
            />
            {Array.from({ length: 36 }).map((_, i) => {
              const x = i * 40 + 10;
              return (
                <path
                  key={i}
                  d={`M${x},158 V100 L${x + 8},91 L${x + 16},100 V158 Z`}
                  fill={darkMode ? '#B45309' : '#FFFBEB'}
                  fillOpacity="0.78"
                  stroke={darkMode ? '#78350F' : '#D97706'}
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
              );
            })}
          </svg>
        </div>
      )}

      {/* Crystal Prism */}
      {theme.id === 'crystal-prism' && (
        <div className="absolute inset-0">
          <svg viewBox="0 0 180 180" className="absolute top-0 left-0 w-36 h-36 opacity-65">
            <polygon points="0,0 130,0 55,65 0,45" fill="#93C5FD" fillOpacity="0.35" stroke="#FFFFFF" strokeWidth="1.5" />
            <polygon points="0,45 55,65 32,125 0,105" fill="#22D3EE" fillOpacity="0.28" stroke="#FFFFFF" strokeWidth="1.5" />
            <polygon points="55,65 130,0 105,82" fill="#C4B5FD" fillOpacity="0.28" stroke="#FFFFFF" strokeWidth="1.2" />
          </svg>
          <svg viewBox="0 0 180 180" className="absolute bottom-0 right-0 w-40 h-40 opacity-65 rotate-180">
            <polygon points="0,0 140,0 60,72 0,50" fill="#A5F3FC" fillOpacity="0.35" stroke="#FFFFFF" strokeWidth="1.5" />
            <polygon points="0,50 60,72 28,136 0,110" fill="#818CF8" fillOpacity="0.25" stroke="#FFFFFF" strokeWidth="1.5" />
            <polygon points="60,72 140,0 112,94" fill="#E0E7FF" fillOpacity="0.35" stroke="#FFFFFF" strokeWidth="1.2" />
          </svg>
          {[
            { top: '12%', right: '7%', delay: '0s' },
            { bottom: '20%', left: '5%', delay: '2.1s' },
          ].map((d, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-twinkle')} absolute w-5 h-5 rotate-45 border-2`}
              style={{
                top: d.top,
                left: d.left,
                right: d.right,
                bottom: d.bottom,
                borderColor: '#FFFFFF',
                backgroundColor: `${secondaryColor}38`,
                boxShadow: `0 0 16px ${primaryColor}55`,
                animationDelay: d.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Rainy Window & Cozy Thunderstorm */}
      {(theme.id === 'rainy-window' || theme.id === 'thunder-storm') && (
        <div className="absolute inset-0">
          {/* Lightning glow flash for thunderstorm */}
          {theme.id === 'thunder-storm' && motionEnabled && (
            <div
              className="animate-theme-lightning absolute inset-x-0 top-0 h-56"
              style={{
                background: 'radial-gradient(ellipse at 50% 0%, rgba(250, 204, 21, 0.45), rgba(147, 197, 253, 0.25) 45%, transparent 75%)',
              }}
            />
          )}

          {/* Soft atmospheric top rain clouds */}
          {[
            { cls: 'top-2 left-4 w-36 sm:w-48', delay: '0s' },
            { cls: 'top-3 right-5 w-32 sm:w-44', delay: '2.2s' },
          ].map((cl, idx) => (
            <svg
              key={idx}
              viewBox="0 0 160 66"
              className={`${anim('animate-edge-drift')} absolute ${cl.cls}`}
              style={{
                opacity: theme.id === 'thunder-storm' ? (darkMode ? 0.42 : 0.65) : darkMode ? 0.32 : 0.72,
                animationDelay: cl.delay,
              }}
            >
              <path
                d="M32 58 H128 A18 18 0 0 0 130 22 A24 24 0 0 0 82 14 A20 20 0 0 0 40 24 A16 16 0 0 0 32 58 Z"
                fill={theme.id === 'thunder-storm' ? (darkMode ? '#334155' : '#94A3B8') : darkMode ? '#1E3A5F' : '#CBD5E1'}
              />
            </svg>
          ))}

          {/* Falling Rain Streaks */}
          {motionEnabled &&
            RAIN_DROPS.slice(0, theme.id === 'thunder-storm' ? 26 : 18).map((drop, idx) => (
              <div
                key={idx}
                className="animate-theme-rain absolute top-0 rounded-full"
                style={{
                  left: drop.left,
                  width: theme.id === 'thunder-storm' ? 2.2 : 1.8,
                  height: drop.height,
                  opacity: drop.opacity,
                  background:
                    theme.id === 'thunder-storm'
                      ? 'linear-gradient(180deg, rgba(147,197,253,0), rgba(96,165,250,0.92))'
                      : 'linear-gradient(180deg, rgba(186,230,253,0), rgba(14,165,233,0.85))',
                  animationDelay: drop.delay,
                  animationDuration: theme.id === 'thunder-storm' ? `${Math.max(0.85, parseFloat(drop.duration) - 0.2)}s` : drop.duration,
                }}
              />
            ))}

          {/* Puddle Splash Ripples along bottom edge */}
          {motionEnabled &&
            [
              { left: '12%', bottom: '4%', delay: '0s' },
              { left: '34%', bottom: '3%', delay: '0.6s' },
              { left: '61%', bottom: '4.5%', delay: '1.1s' },
              { left: '84%', bottom: '3.5%', delay: '0.35s' },
            ].map((sp, idx) => (
              <div
                key={idx}
                className="animate-theme-splash absolute w-10 h-3 rounded-full border"
                style={{
                  left: sp.left,
                  bottom: sp.bottom,
                  borderColor: primaryColor,
                  animationDelay: sp.delay,
                }}
              />
            ))}
        </div>
      )}

      {/* Snowy Winter */}
      {theme.id === 'snowy-winter' && (
        <div className="absolute inset-0">
          {motionEnabled &&
            SNOW_FLAKES.map((flake, idx) =>
              flake.isGlyph ? (
                <div
                  key={idx}
                  className="animate-theme-snow absolute top-0 font-bold"
                  style={{
                    left: flake.left,
                    fontSize: flake.size + 4,
                    color: darkMode ? '#E0F2FE' : '#38BDF8',
                    textShadow: '0 0 8px rgba(186, 230, 253, 0.8)',
                    animationDelay: flake.delay,
                    animationDuration: flake.duration,
                  }}
                >
                  ❄
                </div>
              ) : (
                <div
                  key={idx}
                  className="animate-theme-snow absolute top-0 rounded-full"
                  style={{
                    left: flake.left,
                    width: flake.size,
                    height: flake.size,
                    background: darkMode
                      ? 'radial-gradient(circle, #FFFFFF 0%, rgba(186,230,253,0.35) 75%, transparent 100%)'
                      : 'radial-gradient(circle, #FFFFFF 0%, rgba(56,189,248,0.45) 85%, transparent 100%)',
                    boxShadow: '0 0 6px rgba(186, 230, 253, 0.75)',
                    animationDelay: flake.delay,
                    animationDuration: flake.duration,
                  }}
                />
              )
            )}

          {/* Soft winter snowdrifts at bottom */}
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 right-0 w-full h-16 sm:h-20"
          >
            <path
              d="M0,74 Q320,18 700,66 T1440,52 L1440,120 L0,120 Z"
              fill={darkMode ? '#1E3A5F' : '#E0F2FE'}
              fillOpacity={darkMode ? 0.55 : 0.75}
            />
            <path
              d="M0,92 Q420,48 860,88 T1440,80 L1440,120 L0,120 Z"
              fill={darkMode ? '#BAE6FD' : '#FFFFFF'}
              fillOpacity={darkMode ? 0.24 : 0.85}
            />
          </svg>
        </div>
      )}

      {/* Ocean Waves & Shore */}
      {theme.id === 'ocean-waves' && (
        <div className="absolute inset-0">
          {/* Rolling turquoise wave layers */}
          <svg
            viewBox="0 0 1440 170"
            preserveAspectRatio="none"
            className={`${anim('animate-theme-wave')} absolute bottom-0 left-[-4%] w-[108%] h-24 sm:h-32`}
          >
            <path
              d="M0,75 C240,25 480,125 720,75 C960,25 1200,125 1440,75 L1440,170 L0,170 Z"
              fill={darkMode ? '#0E7490' : '#06B6D4'}
              fillOpacity={darkMode ? 0.45 : 0.32}
            />
          </svg>
          <svg
            viewBox="0 0 1440 150"
            preserveAspectRatio="none"
            className={`${anim('animate-theme-wave')} absolute bottom-0 left-[-4%] w-[108%] h-20 sm:h-24`}
            style={{ animationDelay: '-2.8s', animationDuration: '5.2s' }}
          >
            <path
              d="M0,85 C260,120 520,40 780,82 C1040,120 1260,48 1440,78 L1440,150 L0,150 Z"
              fill={darkMode ? '#22D3EE' : '#2DD4BF'}
              fillOpacity={darkMode ? 0.28 : 0.36}
            />
            <path
              d="M0,85 C260,120 520,40 780,82 C1040,120 1260,48 1440,78"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeOpacity="0.6"
            />
          </svg>

          {/* Floating seafoam bubbles */}
          {[
            { bottom: '18%', left: '6%', size: 18, delay: '0s' },
            { bottom: '28%', left: '11%', size: 11, delay: '1.7s' },
            { bottom: '22%', right: '7%', size: 16, delay: '0.9s' },
            { bottom: '32%', right: '12%', size: 10, delay: '2.5s' },
          ].map((b, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-float')} absolute rounded-full border-2`}
              style={{
                bottom: b.bottom,
                left: b.left,
                right: b.right,
                width: b.size,
                height: b.size,
                borderColor: darkMode ? '#67E8F9' : '#0891B2',
                backgroundColor: 'rgba(255,255,255,0.35)',
                animationDelay: b.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Autumn Falling Leaves */}
      {theme.id === 'autumn-breeze' && (
        <div className="absolute inset-0">
          {motionEnabled &&
            AUTUMN_LEAVES.map((leaf, idx) => (
              <svg
                key={idx}
                viewBox="0 0 24 24"
                className="animate-theme-leaf absolute top-0"
                style={{
                  left: leaf.left,
                  width: leaf.size,
                  height: leaf.size,
                  animationDelay: leaf.delay,
                  animationDuration: leaf.duration,
                  opacity: darkMode ? 0.72 : 0.82,
                }}
              >
                <path
                  d="M12 2C9 6 5 8 4 13C6 13 8 12.5 9.5 14C8.5 16.5 9.5 19 12 22C14.5 19 15.5 16.5 14.5 14C16 12.5 18 13 20 13C19 8 15 6 12 2Z"
                  fill={leaf.color}
                />
                <path d="M12 7V21" stroke="#7C2D12" strokeWidth="1.1" strokeOpacity="0.5" />
              </svg>
            ))}
        </div>
      )}

      {/* Spring Blossoms */}
      {theme.id === 'spring-blossom' && (
        <div className="absolute inset-0">
          {motionEnabled &&
            SPRING_PETALS.map((petal, idx) => (
              <svg
                key={idx}
                viewBox="0 0 20 20"
                className="animate-theme-petal absolute top-0"
                style={{
                  left: petal.left,
                  width: petal.size,
                  height: petal.size,
                  animationDelay: petal.delay,
                  animationDuration: petal.duration,
                  opacity: darkMode ? 0.72 : 0.85,
                }}
              >
                <path
                  d="M10 2C14 4 16 9 13 15C11.5 17.5 8.5 17.5 7 15C4 9 6 4 10 2Z"
                  fill={petal.color}
                />
              </svg>
            ))}
        </div>
      )}

      {/* 3D Wood & Brass Studio */}
      {theme.id === 'wood-architect-3d' && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-2.5 rounded-2xl border-2"
            style={{
              borderColor: darkMode ? 'rgba(245,158,11,0.35)' : 'rgba(180,83,9,0.28)',
              boxShadow: 'inset 0 6px 24px rgba(120,53,15,0.18)',
            }}
          />
          {(['top-3.5 left-3.5', 'top-3.5 right-3.5', 'bottom-3.5 left-3.5', 'bottom-3.5 right-3.5'] as const).map(
            (pos, idx) => (
              <div
                key={idx}
                className={`absolute ${pos} w-4 h-4 rounded-full border`}
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #FEF08A, #B45309)',
                  borderColor: '#451A03',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                }}
              />
            )
          )}
        </div>
      )}

      {/* 3D Space Observatory */}
      {theme.id === 'space-observatory-3d' && (
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 120 120"
            className={`${anim('animate-edge-float')} absolute top-4 right-5 w-16 h-16 sm:w-20 sm:h-20 opacity-85`}
          >
            <defs>
              <radialGradient id="planet3dGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#BAE6FD" />
                <stop offset="55%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#1E1B4B" />
              </radialGradient>
            </defs>
            <circle cx="60" cy="60" r="24" fill="url(#planet3dGrad)" />
            <ellipse
              cx="60"
              cy="60"
              rx="46"
              ry="13"
              fill="none"
              stroke="#FACC15"
              strokeWidth="4"
              strokeOpacity="0.72"
              transform="rotate(-22 60 60)"
            />
          </svg>
          {[
            { top: '12%', left: '6%', d: '0s' },
            { top: '26%', right: '5%', d: '1.3s' },
            { bottom: '18%', left: '5%', d: '2.1s' },
            { bottom: '15%', right: '8%', d: '0.8s' },
          ].map((s, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-twinkle')} absolute w-2 h-2 rounded-full bg-sky-300`}
              style={{
                ...s,
                boxShadow: '0 0 10px 3px rgba(56,189,248,0.8)',
                animationDelay: s.d,
              }}
            />
          ))}
        </div>
      )}

      {/* 3D Sunlit Conservatory */}
      {theme.id === 'botanical-sunlit-3d' && (
        <div className="absolute inset-0">
          <div
            className="absolute top-0 left-0 w-72 h-48 opacity-45"
            style={{
              background:
                'linear-gradient(135deg, rgba(250,204,21,0.35) 0%, rgba(52,211,153,0.14) 55%, transparent 80%)',
            }}
          />
          <svg
            viewBox="0 0 100 100"
            className={`${anim('animate-edge-float')} absolute bottom-4 left-4 w-14 h-14 opacity-70`}
          >
            <ellipse cx="42" cy="56" rx="26" ry="12" transform="rotate(-32 42 56)" fill="#10B981" fillOpacity="0.6" />
            <ellipse cx="62" cy="48" rx="22" ry="10" transform="rotate(28 62 48)" fill="#34D399" fillOpacity="0.7" />
          </svg>
          <svg
            viewBox="0 0 100 100"
            className={`${anim('animate-edge-float')} absolute top-5 right-5 w-14 h-14 opacity-65`}
            style={{ animationDelay: '1.8s' }}
          >
            <ellipse cx="52" cy="46" rx="24" ry="11" transform="rotate(-24 52 46)" fill="#059669" fillOpacity="0.55" />
          </svg>
        </div>
      )}

      {/* 3D Oceanic Caustics */}
      {theme.id === 'oceanic-depth-3d' && (
        <div className="absolute inset-0">
          {[
            { top: '9%', left: '4%', size: 38, delay: '0s' },
            { top: '16%', right: '5%', size: 46, delay: '1.4s' },
            { bottom: '16%', left: '6%', size: 32, delay: '2.2s' },
            { bottom: '12%', right: '7%', size: 42, delay: '0.7s' },
          ].map((p, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-float')} absolute rounded-full`}
              style={{
                top: p.top,
                left: p.left,
                right: p.right,
                bottom: p.bottom,
                width: p.size,
                height: p.size,
                background:
                  'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.92), rgba(56,189,248,0.48) 60%, rgba(2,132,199,0.72) 100%)',
                boxShadow: '0 6px 16px rgba(6,182,212,0.32)',
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* 3D Geometric Polyhedra */}
      {theme.id === 'geometric-lab-3d' && (
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 80 80"
            className={`${anim('animate-edge-float')} absolute top-5 left-5 w-14 h-14 opacity-80 drop-shadow-md`}
          >
            <polygon points="40,8 70,24 40,40 10,24" fill="#A5B4FC" />
            <polygon points="10,24 40,40 40,72 10,56" fill="#6366F1" />
            <polygon points="70,24 40,40 40,72 70,56" fill="#3730A3" />
          </svg>
          <svg
            viewBox="0 0 80 80"
            className={`${anim('animate-edge-float')} absolute bottom-6 right-6 w-14 h-14 opacity-80 drop-shadow-md`}
            style={{ animationDelay: '1.6s' }}
          >
            <polygon points="40,8 70,24 40,40 10,24" fill="#67E8F9" />
            <polygon points="10,24 40,40 40,72 10,56" fill="#06B6D4" />
            <polygon points="70,24 40,40 40,72 70,56" fill="#0E7490" />
          </svg>
        </div>
      )}

      {/* 3D Cozy Lantern Study */}
      {theme.id === 'cozy-study-3d' && (
        <div className="absolute inset-0">
          {[
            { top: '7%', left: '5%', color: '#FBBF24', size: 16, d: '0s' },
            { top: '11%', right: '5%', color: '#FB7185', size: 18, d: '1.2s' },
            { bottom: '15%', left: '4.5%', color: '#FB923C', size: 15, d: '2.1s' },
            { bottom: '12%', right: '6%', color: '#FBBF24', size: 17, d: '0.6s' },
          ].map((l, idx) => (
            <div
              key={idx}
              className={`${anim('animate-edge-twinkle')} absolute rounded-full`}
              style={{
                top: l.top,
                left: l.left,
                right: l.right,
                bottom: l.bottom,
                width: l.size,
                height: l.size,
                background: `radial-gradient(circle at 35% 35%, #FFFFFF, ${l.color})`,
                boxShadow: `0 0 22px 6px ${l.color}88`,
                animationDelay: l.d,
              }}
            />
          ))}
        </div>
      )}

      </div>

      {/* 1B. INTERACTIVE 3D FLOATING PERIMETER OBJECTS (Mid 3D Parallax Plane) */}
      {depth3dEnabled && (
        <div
          className={`absolute inset-0 ${active3d ? 'theme-3d-layer-mid' : 'theme-3d-static'}`}
        >
          {accentKind === 'cube' && (
            <>
              <Floating3DCube
                size={46}
                primary={primaryColor}
                secondary={secondaryColor}
                darkMode={darkMode}
                animated={motionEnabled}
                className="top-[9%] left-[2.8%] opacity-70"
                delay="0s"
              />
              <Floating3DCube
                size={36}
                primary={secondaryColor}
                secondary={accentColor || primaryColor}
                darkMode={darkMode}
                animated={motionEnabled}
                className="bottom-[15%] right-[3.2%] opacity-65"
                delay="-3.5s"
              />
              <Floating3DCube
                size={26}
                primary={accentColor || primaryColor}
                secondary={primaryColor}
                darkMode={darkMode}
                animated={motionEnabled}
                className="top-[14%] right-[4.2%] opacity-55 hidden sm:block"
                delay="-1.8s"
              />
            </>
          )}

          {accentKind === 'orbit' && (
            <>
              {/* Top-left 3D ringed planet */}
              <div
                className={`absolute top-[10%] left-[3%] w-16 h-16 flex items-center justify-center ${
                  motionEnabled ? 'theme-3d-float-a' : ''
                }`}
              >
                <div
                  className="w-8 h-8 rounded-full shadow-lg"
                  style={{
                    background: `radial-gradient(circle at 30% 28%, #FFFFFF 0%, ${primaryColor} 45%, ${secondaryColor} 100%)`,
                    boxShadow: `0 0 22px ${primaryColor}66`,
                  }}
                />
                <div
                  className={`absolute w-16 h-16 rounded-full border-2 ${
                    motionEnabled ? 'theme-3d-ring-orbit' : ''
                  }`}
                  style={{
                    borderColor: `${accentColor || secondaryColor}cc`,
                    boxShadow: `0 0 12px ${accentColor || primaryColor}55`,
                  }}
                />
              </div>

              {/* Bottom-right twin gyroscope ring */}
              <div
                className={`absolute bottom-[16%] right-[3.5%] w-14 h-14 flex items-center justify-center ${
                  motionEnabled ? 'theme-3d-float-b' : ''
                }`}
              >
                <div
                  className="w-6 h-6 rounded-full"
                  style={{
                    background: `radial-gradient(circle at 30% 28%, #FFFFFF 0%, ${secondaryColor} 55%, ${primaryColor} 100%)`,
                    boxShadow: `0 0 18px ${secondaryColor}77`,
                  }}
                />
                <div
                  className={`absolute w-14 h-14 rounded-full border-[1.5px] ${
                    motionEnabled ? 'theme-3d-ring-orbit' : ''
                  }`}
                  style={{ borderColor: `${primaryColor}aa`, animationDuration: '9s' }}
                />
              </div>
            </>
          )}

          {accentKind === 'bubble' && (
            <>
              {[
                { cls: 'top-[13%] left-[2.6%] w-11 h-11', animCls: 'theme-3d-float-a', delay: '0s' },
                { cls: 'bottom-[19%] right-[2.8%] w-14 h-14', animCls: 'theme-3d-float-b', delay: '-2.2s' },
                { cls: 'top-[22%] right-[3.6%] w-9 h-9 hidden sm:block', animCls: 'theme-3d-float-a', delay: '-4s' },
              ].map((b, i) => (
                <div
                  key={i}
                  className={`absolute rounded-full ${b.cls} ${motionEnabled ? b.animCls : ''}`}
                  style={{
                    background: `radial-gradient(circle at 28% 24%, rgba(255,255,255,0.92) 0%, ${primaryColor}33 48%, ${secondaryColor}55 100%)`,
                    border: `1.5px solid ${primaryColor}88`,
                    boxShadow: `inset -5px -6px 12px ${secondaryColor}44, 0 10px 24px ${primaryColor}33`,
                    animationDelay: b.delay,
                  }}
                />
              ))}
            </>
          )}

          {accentKind === 'lantern' && (
            <>
              {[
                { cls: 'top-[12%] left-[2.8%]', size: 32, color: primaryColor, delay: '0s' },
                { cls: 'top-[15%] right-[3.2%]', size: 38, color: accentColor || secondaryColor, delay: '-2.6s' },
                { cls: 'bottom-[17%] left-[3.5%] hidden sm:block', size: 28, color: secondaryColor, delay: '-4.2s' },
              ].map((l, i) => (
                <div
                  key={i}
                  className={`absolute ${l.cls} ${motionEnabled ? 'theme-3d-float-b' : ''}`}
                  style={{ width: l.size, height: l.size, animationDelay: l.delay }}
                >
                  <div
                    className={`w-full h-full rounded-xl border ${motionEnabled ? 'theme-3d-prism-sway' : ''}`}
                    style={{
                      background: `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${l.color}aa 48%, ${l.color}44 100%)`,
                      borderColor: `${l.color}dd`,
                      boxShadow: `0 0 24px 4px ${l.color}66, inset 0 0 8px rgba(255,255,255,0.65)`,
                      transform: 'rotate(45deg)',
                      animationDelay: l.delay,
                    }}
                  />
                </div>
              ))}
            </>
          )}

          {accentKind === 'prism' && (
            <>
              {[
                { cls: 'top-[11%] left-[2.6%]', size: 34, c0: primaryColor, c1: secondaryColor, delay: '0s' },
                { cls: 'bottom-[16%] right-[3%]', size: 40, c0: secondaryColor, c1: accentColor || primaryColor, delay: '-2.4s' },
                { cls: 'top-[20%] right-[3.2%] hidden sm:block', size: 24, c0: accentColor || primaryColor, c1: primaryColor, delay: '-4.1s' },
                { cls: 'bottom-[22%] left-[3.4%] hidden sm:block', size: 26, c0: primaryColor, c1: accentColor || secondaryColor, delay: '-1.3s' },
              ].map((p, i) => (
                <div
                  key={i}
                  className={`absolute ${p.cls} ${motionEnabled ? (i % 2 === 0 ? 'theme-3d-float-a' : 'theme-3d-float-b') : ''}`}
                  style={{ width: p.size, height: p.size, animationDelay: p.delay }}
                >
                  <div
                    className={`w-full h-full ${motionEnabled ? 'theme-3d-prism-sway' : ''}`}
                    style={{
                      clipPath: 'polygon(50% 0%, 96% 50%, 50% 100%, 4% 50%)',
                      background: `linear-gradient(145deg, rgba(255,255,255,0.72) 0%, ${p.c0}88 42%, ${p.c1}aa 100%)`,
                      boxShadow: `0 10px 22px ${p.c0}44`,
                      filter: `drop-shadow(0 6px 12px ${p.c0}3d)`,
                      animationDelay: p.delay,
                    }}
                  />
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* 2. INTERACTIVE TAP / POINTER RIPPLE BURSTS (with 3D tilted shockwave ring) */}
      {motionEnabled &&
        tapBursts.map((burst) => (
          <React.Fragment key={burst.id}>
            {depth3dEnabled && (
              <div
                className="theme-3d-burst-ring absolute pointer-events-none rounded-full border-2"
                style={{
                  left: burst.x,
                  top: burst.y,
                  width: 54,
                  height: 54,
                  borderColor: primaryColor,
                  boxShadow: `0 0 18px ${primaryColor}66, inset 0 0 10px ${secondaryColor}44`,
                }}
              />
            )}
            <div
              className="animate-theme-tap-burst absolute pointer-events-none"
              style={{ left: burst.x, top: burst.y }}
            >
              {(tapKind === 'rain' || tapKind === 'ocean') && (
                <div className="relative w-14 h-14">
                  <span
                    className="absolute inset-0 rounded-full border-2"
                    style={{ borderColor: primaryColor, opacity: 0.75 }}
                  />
                  <span
                    className="absolute inset-2.5 rounded-full border"
                    style={{ borderColor: secondaryColor, opacity: 0.55 }}
                  />
                </div>
              )}
              {tapKind === 'snow' && (
                <span
                  className="text-xl font-bold block drop-shadow-sm"
                  style={{ color: darkMode ? '#E0F2FE' : '#0284C7' }}
                >
                  ❄
                </span>
              )}
              {tapKind === 'leaf' && <span className="text-xl block">🍂</span>}
              {tapKind === 'blossom' && <span className="text-xl block">🌸</span>}
              {tapKind === 'sparkle' && (
                <span className="text-lg block" style={{ color: primaryColor }}>
                  ✨
                </span>
              )}
            </div>
          </React.Fragment>
        ))}

      {/* 3. PERIMETER BOARD FRAME BORDER */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: `inset 0 0 0 ${
            theme.id === 'enchanted-woods' || theme.id === 'junior-explorer' ? '8px' : '5px'
          } ${palette.frameOuterColor}, inset 0 0 0 ${
            theme.id === 'enchanted-woods' || theme.id === 'junior-explorer' ? '11px' : '8px'
          } ${palette.frameInnerColor}66, inset 0 0 38px ${palette.frameGlow}`,
        }}
      />
    </div>
  );
};

