import React, { useRef } from 'react';
import { AbacusBeadShape, AbacusFrameStyle } from '../types/whiteboard';

export interface SorobanFrameTheme {
  id: AbacusFrameStyle;
  ar: string;
  en: string;
  swatch: string;
  frameGrad: string;
  frameInnerLip: string;
  border: string;
  innerMoldingBorder: string;
  plateGrad: string;
  beamGrad: string;
  beamGrooveColor: string;
  beamDotColor: string;
  beamDotRing: string;
  rodGrad: string;
  cornerColor: string;
  rivetColor: string;
  woodGrainOpacity: number;
  colorfulColumns: boolean;
}

export const SOROBAN_FRAME_THEMES: SorobanFrameTheme[] = [
  {
    id: 'ebony-rainbow',
    ar: 'ملون احترافي (أصلي)',
    en: 'Classic Rainbow',
    swatch: '#1B1E24',
    frameGrad: 'linear-gradient(155deg, #2D323C 0%, #1B1E24 44%, #111318 82%, #090A0D 100%)',
    frameInnerLip: 'rgba(255, 255, 255, 0.22)',
    border: '#07080B',
    innerMoldingBorder: '#2C313A',
    plateGrad: 'linear-gradient(180deg, #F8FAFC 0%, #EEF2F7 100%)',
    beamGrad: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 44%, #CBD5E1 56%, #E2E8F0 86%, #94A3B8 100%)',
    beamGrooveColor: 'rgba(15, 23, 42, 0.45)',
    beamDotColor: '#0F172A',
    beamDotRing: 'rgba(255, 255, 255, 0.65)',
    rodGrad: 'linear-gradient(90deg, #9C8E5B 0%, #E7DAB0 26%, #FFFCEB 48%, #D8C991 74%, #827548 100%)',
    cornerColor: '#64748B',
    rivetColor: '#CBD5E1',
    woodGrainOpacity: 0,
    colorfulColumns: true,
  },
  {
    id: 'rosewood',
    ar: 'خشب الورد الفاخر',
    en: 'Rosewood',
    swatch: '#6B240C',
    frameGrad: 'linear-gradient(155deg, #9A3B18 0%, #6D240B 38%, #471404 76%, #2C0B02 100%)',
    frameInnerLip: 'rgba(255, 224, 178, 0.24)',
    border: '#250901',
    innerMoldingBorder: '#5A1F0A',
    plateGrad: 'linear-gradient(180deg, #FFF8E7 0%, #FEF0C7 48%, #FDE49B 100%)',
    beamGrad: 'linear-gradient(180deg, #6E2B10 0%, #381205 42%, #1D0802 82%, #0F0401 100%)',
    beamGrooveColor: 'rgba(253, 230, 138, 0.2)',
    beamDotColor: '#FEF3C7',
    beamDotRing: '#F59E0B',
    rodGrad: 'linear-gradient(90deg, #524B45 0%, #A8A29E 22%, #FAF8F5 46%, #D6D3D1 70%, #3E3934 100%)',
    cornerColor: '#FBBF24',
    rivetColor: '#FDE68A',
    woodGrainOpacity: 0.16,
    colorfulColumns: false,
  },
  {
    id: 'maple',
    ar: 'خشب القيقب',
    en: 'Honey Maple',
    swatch: '#D97706',
    frameGrad: 'linear-gradient(155deg, #EAA854 0%, #C7741D 42%, #92490D 80%, #683005 100%)',
    frameInnerLip: 'rgba(255, 248, 225, 0.35)',
    border: '#5C2406',
    innerMoldingBorder: '#A95A13',
    plateGrad: 'linear-gradient(180deg, #FFFDF5 0%, #FEF6DC 55%, #FDEAB0 100%)',
    beamGrad: 'linear-gradient(180deg, #8F4510 0%, #582405 48%, #341302 100%)',
    beamGrooveColor: 'rgba(254, 243, 199, 0.22)',
    beamDotColor: '#FFFBEB',
    beamDotRing: '#FBBF24',
    rodGrad: 'linear-gradient(90deg, #784818 0%, #D4A15A 25%, #FFF3CD 48%, #C68A39 74%, #64390C 100%)',
    cornerColor: '#FDE68A',
    rivetColor: '#FEF3C7',
    woodGrainOpacity: 0.14,
    colorfulColumns: false,
  },
  {
    id: 'bamboo',
    ar: 'خيزران طبيعي',
    en: 'Bamboo',
    swatch: '#B4912A',
    frameGrad: 'linear-gradient(155deg, #DFBE66 0%, #B48B29 44%, #826114 82%, #59410B 100%)',
    frameInnerLip: 'rgba(254, 249, 195, 0.32)',
    border: '#4D3608',
    innerMoldingBorder: '#9A761F',
    plateGrad: 'linear-gradient(180deg, #F9FEEF 0%, #F1FCD9 55%, #E4F6BD 100%)',
    beamGrad: 'linear-gradient(180deg, #4C6B18 0%, #2B420A 52%, #152304 100%)',
    beamGrooveColor: 'rgba(254, 249, 195, 0.25)',
    beamDotColor: '#FEF9C3',
    beamDotRing: '#D97706',
    rodGrad: 'linear-gradient(90deg, #7D5E16 0%, #D1B258 26%, #FEF9C3 48%, #B99232 72%, #5D420A 100%)',
    cornerColor: '#FEF08A',
    rivetColor: '#FEF9C3',
    woodGrainOpacity: 0.12,
    colorfulColumns: false,
  },
  {
    id: 'pastel',
    ar: 'أزرق سماوي ملون',
    en: 'Sky Rainbow',
    swatch: '#0EA5E9',
    frameGrad: 'linear-gradient(155deg, #38BDF8 0%, #0284C7 45%, #0369A1 84%, #0C4A6E 100%)',
    frameInnerLip: 'rgba(224, 242, 254, 0.42)',
    border: '#075985',
    innerMoldingBorder: '#0284C7',
    plateGrad: 'linear-gradient(180deg, #FFFFFF 0%, #F4F9FF 58%, #E6F2FF 100%)',
    beamGrad: 'linear-gradient(180deg, #F8FAFC 0%, #CBD5E1 48%, #94A3B8 100%)',
    beamGrooveColor: 'rgba(15, 23, 42, 0.3)',
    beamDotColor: '#0F172A',
    beamDotRing: '#FFFFFF',
    rodGrad: 'linear-gradient(90deg, #94A3B8 0%, #E2E8F0 26%, #FFFFFF 48%, #CBD5E1 74%, #64748B 100%)',
    cornerColor: '#BAE6FD',
    rivetColor: '#E0F2FE',
    woodGrainOpacity: 0,
    colorfulColumns: true,
  },
  {
    id: 'modern',
    ar: 'تيتانيوم داكن',
    en: 'Graphite 3D',
    swatch: '#334155',
    frameGrad: 'linear-gradient(155deg, #475569 0%, #1E293B 46%, #0F172A 86%, #020617 100%)',
    frameInnerLip: 'rgba(148, 163, 184, 0.25)',
    border: '#020617',
    innerMoldingBorder: '#334155',
    plateGrad: 'linear-gradient(180deg, #F8FAFC 0%, #EDF2F7 55%, #E2E8F0 100%)',
    beamGrad: 'linear-gradient(180deg, #1E293B 0%, #090D16 55%, #020617 100%)',
    beamGrooveColor: 'rgba(56, 189, 248, 0.35)',
    beamDotColor: '#E0F2FE',
    beamDotRing: '#38BDF8',
    rodGrad: 'linear-gradient(90deg, #475569 0%, #94A3B8 24%, #F8FAFC 47%, #CBD5E1 72%, #334155 100%)',
    cornerColor: '#38BDF8',
    rivetColor: '#BAE6FD',
    woodGrainOpacity: 0,
    colorfulColumns: false,
  },
];

/**
 * Exact glossy rainbow column sequence inspired by real colorful classroom Soroban abacuses:
 * Yellow, Crimson Red, Emerald Green, Vivid Orange, Crimson Red, Cobalt Blue, Pearl White
 */
export const SOROBAN_KIDS_PALETTE = [
  { main: '#EAB308', light: '#FEF08A', dark: '#92400E' }, // Yellow
  { main: '#DC2626', light: '#FCA5A5', dark: '#7F1D1D' }, // Red
  { main: '#16A34A', light: '#86EFAC', dark: '#14532D' }, // Green
  { main: '#F97316', light: '#FDBA74', dark: '#9A3412' }, // Orange
  { main: '#DC2626', light: '#FCA5A5', dark: '#7F1D1D' }, // Red
  { main: '#2563EB', light: '#93C5FD', dark: '#1E3A8A' }, // Blue
  { main: '#E2E8F0', light: '#FFFFFF', dark: '#64748B' }, // Pearl White
];

/**
 * Distinct glossy color palette for place-value periods (every 3 rods from the right):
 * Ones/Tens/Hundreds, Thousands, Millions, Billions, Trillions, Quadrillions, Quintillions
 */
export const SOROBAN_THREE_GROUP_PALETTE = [
  { main: '#2563EB', light: '#93C5FD', dark: '#1E3A8A' }, // Blue (1s–100s)
  { main: '#16A34A', light: '#86EFAC', dark: '#14532D' }, // Emerald (Thousands)
  { main: '#F97316', light: '#FDBA74', dark: '#9A3412' }, // Orange (Millions)
  { main: '#E11D48', light: '#FDA4AF', dark: '#881337' }, // Rose/Red (Billions)
  { main: '#8B5CF6', light: '#DDD6FE', dark: '#4C1D95' }, // Violet (Trillions)
  { main: '#EAB308', light: '#FEF08A', dark: '#854D0E' }, // Gold (Quadrillions)
  { main: '#0891B2', light: '#A5F3FC', dark: '#164E63' }, // Cyan (Quintillions)
];

export const SOROBAN_BEAD_SHAPES: Array<{ id: AbacusBeadShape; ar: string; en: string }> = [
  { id: 'soroban', ar: 'معيني', en: 'Soroban' },
  { id: 'round', ar: 'كروي', en: 'Round' },
  { id: 'oval', ar: 'بيضاوي', en: 'Oval' },
  { id: 'gem', ar: 'كريستال', en: 'Gem' },
  { id: 'star', ar: 'نجوم', en: 'Star' },
  { id: 'heart', ar: 'قلوب', en: 'Heart' },
];

export const BeadShapePreviewIcon: React.FC<{ shape: AbacusBeadShape }> = ({ shape }) => (
  <svg width={18} height={11} viewBox="0 0 36 20" className="shrink-0">
    {shape === 'soroban' && (
      <polygon points="8,2 28,2 34,10 28,18 8,18 2,10" fill="currentColor" opacity="0.9" />
    )}
    {shape === 'round' && <circle cx="18" cy="10" r="8.2" fill="currentColor" opacity="0.9" />}
    {shape === 'oval' && <ellipse cx="18" cy="10" rx="13" ry="7.5" fill="currentColor" opacity="0.9" />}
    {shape === 'gem' && (
      <polygon points="10,2 26,2 33,10 26,18 10,18 3,10" fill="currentColor" opacity="0.9" />
    )}
    {shape === 'star' && (
      <polygon
        points="18,1 22,7 29,7.5 23.5,12 25.5,19 18,15.2 10.5,19 12.5,12 7,7.5 14,7"
        fill="currentColor"
        opacity="0.92"
      />
    )}
    {shape === 'heart' && (
      <path
        d="M18 18 C18 18 6 12 6 6.8 C6 3.8 8.5 2 11.4 2 C14 2 16.5 3.6 18 5.8 C19.5 3.6 22 2 24.6 2 C27.5 2 30 3.8 30 6.8 C30 12 18 18 18 18 Z"
        fill="currentColor"
        opacity="0.92"
      />
    )}
  </svg>
);

export const SorobanBead3DSvg: React.FC<{
  shape: AbacusBeadShape;
  uid: string;
  mainColor: string;
  lightColor: string;
  darkColor: string;
  isActive: boolean;
  width: number;
  height: number;
  glowRing?: boolean;
}> = ({ shape, uid, mainColor, lightColor, darkColor, isActive, width, height, glowRing }) => {
  const gradTopId = `${uid}-t`;
  const gradBotId = `${uid}-b`;
  const radId = `${uid}-r`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 24"
      className="block overflow-visible select-none"
      style={{
        filter: isActive
          ? 'drop-shadow(1px 3px 3px rgba(0,0,0,0.48)) drop-shadow(0 0 5px rgba(255,255,255,0.42))'
          : 'drop-shadow(1px 2.5px 2.8px rgba(0,0,0,0.38))',
      }}
    >
      <defs>
        <linearGradient id={gradTopId} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="22%" stopColor={lightColor} />
          <stop offset="68%" stopColor={mainColor} />
          <stop offset="100%" stopColor={darkColor} stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id={gradBotId} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor={mainColor} />
          <stop offset="56%" stopColor={darkColor} />
          <stop offset="100%" stopColor="#090502" stopOpacity="0.96" />
        </linearGradient>
        <radialGradient id={radId} cx="32%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="24%" stopColor={lightColor} />
          <stop offset="66%" stopColor={mainColor} />
          <stop offset="100%" stopColor={darkColor} />
        </radialGradient>
      </defs>

      {/* Top & bottom rod-entry recessed collar shadows */}
      <ellipse cx="24" cy="1.8" rx="4.4" ry="1.3" fill="rgba(12, 8, 4, 0.72)" />
      <ellipse cx="24" cy="22.2" rx="4.4" ry="1.3" fill="rgba(12, 8, 4, 0.72)" />

      {shape === 'soroban' && (
        <>
          {/* Lower shaded bicone belly */}
          <path
            d="M 1.8 12 L 46.2 12 L 37.8 21.8 Q 24 22.8 10.2 21.8 Z"
            fill={`url(#${gradBotId})`}
            stroke={glowRing ? '#FACC15' : darkColor}
            strokeWidth={glowRing ? '1.8' : '0.95'}
            strokeLinejoin="round"
          />
          {/* Upper lit glossy bicone crown */}
          <path
            d="M 10.2 2.2 Q 24 1.2 37.8 2.2 L 46.2 12 L 1.8 12 Z"
            fill={`url(#${gradTopId})`}
            stroke={glowRing ? '#FACC15' : darkColor}
            strokeWidth={glowRing ? '1.8' : '0.95'}
            strokeLinejoin="round"
          />
          {/* Molded resin specular gloss highlight streak */}
          <path
            d="M 11.5 3.6 Q 24 2.7 36.2 3.6 L 41.2 8.8 Q 24 7.6 6.8 8.8 Z"
            fill="rgba(255,255,255,0.42)"
          />
          <ellipse
            cx="16"
            cy="6.2"
            rx="4.8"
            ry="1.3"
            transform="rotate(-8 16 6.2)"
            fill="rgba(255,255,255,0.68)"
          />
          {/* Crisp equatorial ridge highlight */}
          <line
            x1="2.4"
            y1="12"
            x2="45.6"
            y2="12"
            stroke={isActive ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.62)'}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Side contour self-shadows */}
          <polygon points="1.8,12 10.2,2.2 13.5,12 10.2,21.8" fill="rgba(0,0,0,0.08)" />
          <polygon points="46.2,12 37.8,2.2 34.5,12 37.8,21.8" fill="rgba(0,0,0,0.16)" />
        </>
      )}

      {shape === 'round' && (
        <>
          <circle
            cx="24"
            cy="12"
            r="10.8"
            fill={`url(#${radId})`}
            stroke={glowRing ? '#FACC15' : darkColor}
            strokeWidth={glowRing ? '1.8' : '1.1'}
          />
          <ellipse
            cx="19.5"
            cy="7.2"
            rx="4.2"
            ry="2.1"
            transform="rotate(-20 19.5 7.2)"
            fill="rgba(255,255,255,0.72)"
          />
        </>
      )}

      {shape === 'oval' && (
        <>
          <rect
            x="3.5"
            y="2"
            width="41"
            height="20"
            rx="10"
            fill={`url(#${radId})`}
            stroke={glowRing ? '#FACC15' : darkColor}
            strokeWidth={glowRing ? '1.8' : '1.1'}
          />
          <rect x="8.5" y="4.5" width="29" height="4" rx="2" fill="rgba(255,255,255,0.45)" />
        </>
      )}

      {shape === 'gem' && (
        <>
          <polygon
            points="12,1.6 36,1.6 45.8,12 36,22.4 12,22.4 2.2,12"
            fill={`url(#${radId})`}
            stroke={glowRing ? '#FACC15' : darkColor}
            strokeWidth={glowRing ? '1.8' : '1.1'}
            strokeLinejoin="round"
          />
          <polygon
            points="16,6 32,6 38.5,12 32,18 16,18 9.5,12"
            fill="rgba(255,255,255,0.28)"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="0.8"
          />
        </>
      )}

      {shape === 'star' && (
        <>
          <polygon
            points="24,0.8 29.2,8.2 38.4,9.2 31.4,15 33.6,23.2 24,18.8 14.4,23.2 16.6,15 9.6,9.2 18.8,8.2"
            fill={`url(#${radId})`}
            stroke={glowRing ? '#FACC15' : darkColor}
            strokeWidth={glowRing ? '1.8' : '1.1'}
            strokeLinejoin="round"
          />
          <circle cx="21" cy="8.5" r="2.4" fill="rgba(255,255,255,0.62)" />
        </>
      )}

      {shape === 'heart' && (
        <>
          <path
            d="M24 22.6 C24 22.6 7.5 15.2 7.5 8.2 C7.5 4.2 10.9 1.6 14.9 1.6 C18.5 1.6 22 4 24 7 C26 4 29.5 1.6 33.1 1.6 C37.1 1.6 40.5 4.2 40.5 8.2 C40.5 15.2 24 22.6 24 22.6 Z"
            fill={`url(#${radId})`}
            stroke={glowRing ? '#FACC15' : darkColor}
            strokeWidth={glowRing ? '1.8' : '1.1'}
            strokeLinejoin="round"
          />
          <ellipse
            cx="16"
            cy="6.5"
            rx="2.9"
            ry="1.6"
            transform="rotate(-24 16 6.5)"
            fill="rgba(255,255,255,0.68)"
          />
        </>
      )}
    </svg>
  );
};

interface InteractiveBeadButtonProps {
  onTapToggle: () => void;
  onSlideDirection: (direction: 'up' | 'down') => void;
  translateY: number;
  ariaLabel: string;
  children: React.ReactNode;
}

/**
 * Supports both effortless single-tap AND vertical finger/pen/mouse sliding along the rod.
 */
export const InteractiveBeadButton: React.FC<InteractiveBeadButtonProps> = ({
  onTapToggle,
  onSlideDirection,
  translateY,
  ariaLabel,
  children,
}) => {
  const gestureRef = useRef<{
    startY: number;
    slid: boolean;
    lastDir: 'up' | 'down' | null;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    const startY = e.clientY;
    gestureRef.current = { startY, slid: false, lastDir: null };

    const onMove = (ev: PointerEvent) => {
      if (!gestureRef.current) return;
      const dy = ev.clientY - gestureRef.current.startY;
      if (Math.abs(dy) >= 6) {
        gestureRef.current.slid = true;
        const dir: 'up' | 'down' = dy < 0 ? 'up' : 'down';
        if (gestureRef.current.lastDir !== dir) {
          gestureRef.current.lastDir = dir;
          onSlideDirection(dir);
        }
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      const slid = gestureRef.current?.slid ?? false;
      gestureRef.current = null;
      if (!slid) {
        onTapToggle();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      style={{ transform: `translateY(${translateY}px)` }}
      className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-110 active:scale-[0.96] focus:outline-none cursor-grab active:cursor-grabbing touch-none select-none"
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
};
