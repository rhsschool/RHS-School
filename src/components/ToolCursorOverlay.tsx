import React from 'react';
import { ShapeKind, ToolType } from '../types/whiteboard';

interface ToolCursorOverlayProps {
  cursorRef: React.RefObject<HTMLDivElement | null>;
  visible: boolean;
  tool: ToolType;
  activeShape: ShapeKind;
  color: string;
  strokeSize: number;
  cameraZoom: number;
  isPressed: boolean;
  hasActiveStamp?: boolean;
  selectionAccent?: string;
  laserColor?: string;
}

const MiniShapeIcon: React.FC<{ shape: ShapeKind; color: string }> = ({ shape, color }) => {
  if (shape === 'circle' || shape === 'ellipse') {
    return <circle cx="9" cy="9" r="5.5" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" />;
  }
  if (shape === 'triangle' || shape === 'rightTriangle' || shape === 'equilateralTriangle') {
    return <polygon points="9,3 15,14 3,14" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" strokeLinejoin="round" />;
  }
  if (shape === 'arrow' || shape === 'dottedArrow' || shape === 'doubleArrow' || shape === 'curvedArrow') {
    return <path d="M3 13 L14 4 M14 4 H9 M14 4 V9" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  }
  if (shape === 'line' || shape === 'dottedLine' || shape === 'dashedLine' || shape === 'parallelLines') {
    return <line x1="3" y1="14" x2="15" y2="4" stroke={color} strokeWidth="2.4" strokeLinecap="round" />;
  }
  if (shape === 'star') {
    return (
      <polygon
        points="9,2.5 11,6.5 15.5,7 12.2,10 13,14.5 9,12.2 5,14.5 5.8,10 2.5,7 7,6.5"
        fill={color}
        fillOpacity="0.3"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    );
  }
  return <rect x="3.5" y="4" width="11" height="10" rx="1.5" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" />;
};

export const ToolCursorOverlay: React.FC<ToolCursorOverlayProps> = ({
  cursorRef,
  visible,
  tool,
  activeShape,
  color,
  strokeSize,
  cameraZoom,
  isPressed,
  hasActiveStamp = false,
  selectionAccent = '#0EA5E9',
  laserColor = '#EF4444',
}) => {
  if (!visible) return null;

  const safeColor = color === '#FFFFFF' || color.toLowerCase() === '#fff' ? '#E2E8F0' : color;
  const eraserDia = Math.max(16, Math.min(72, strokeSize * 2.2 * cameraZoom));
  const sprayDia = Math.max(22, Math.min(64, strokeSize * 2.4 * cameraZoom));

  const renderGlyph = () => {
    if (hasActiveStamp) {
      return (
        <div className="-translate-x-2 -translate-y-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="9" r="5" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="1.8" />
            <path d="M13 13 L11 21 H21 L19 13 Z" fill="#FB7185" stroke="#FFFFFF" strokeWidth="1.6" />
            <rect x="6" y="21" width="20" height="5" rx="2" fill="#E11D48" stroke="#FFFFFF" strokeWidth="1.8" />
            <rect x="7" y="26" width="18" height="3" rx="1" fill="#1E293B" />
          </svg>
        </div>
      );
    }

    switch (tool) {
      case 'pen':
        return (
          <div className="-translate-y-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
              <circle cx="2" cy="28" r="2.2" fill={safeColor} stroke="#FFFFFF" strokeWidth="1.2" />
              <path
                d="M3.5 26.5 L7.5 17.5 L21.5 3.5 C22.8 2.2 24.9 2.2 26.2 3.5 L26.5 3.8 C27.8 5.1 27.8 7.2 26.5 8.5 L12.5 22.5 L3.5 26.5 Z"
                fill={safeColor}
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M18.5 6.5 L23.5 11.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M7.5 17.5 L12.5 22.5" stroke="#0F172A" strokeWidth="1.4" strokeOpacity="0.45" />
            </svg>
          </div>
        );

      case 'calligraphy':
        return (
          <div className="-translate-y-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path
                d="M2.5 29.5 L10 15 L23 2 L30 9 L17 22 L2.5 29.5 Z"
                fill="#F59E0B"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M9 16 L16 23 L2.5 29.5 Z" fill={safeColor} stroke="#FFFFFF" strokeWidth="1.3" />
              <line x1="2.5" y1="29.5" x2="10.5" y2="21.5" stroke="#FFFFFF" strokeWidth="1.4" />
              <circle cx="11.5" cy="20.5" r="1.8" fill="#FFFFFF" />
            </svg>
          </div>
        );

      case 'brush':
        return (
          <div className="-translate-y-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path
                d="M2 29 C3.2 24.5 5 21.5 8.5 20.5 C10.5 20 12.2 21.5 11.7 23.8 C10.9 27.3 7.5 28.8 2 29 Z"
                fill={safeColor}
                stroke="#FFFFFF"
                strokeWidth="1.7"
              />
              <path
                d="M9.5 19.5 L24 4.5 C25.2 3.3 27.2 3.3 28.3 4.5 C29.4 5.7 29.4 7.7 28.2 8.9 L13.5 23.5 Z"
                fill="#64748B"
                stroke="#FFFFFF"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path d="M10.5 18.5 L14.5 22.5" stroke="#E2E8F0" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>
        );

      case 'chalk':
        return (
          <div className="-translate-y-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
              <rect
                x="11"
                y="1"
                width="9"
                height="24"
                rx="2"
                transform="rotate(42 15 15)"
                fill={color === '#0F172A' ? '#F8FAFC' : safeColor}
                stroke="#334155"
                strokeWidth="1.6"
              />
              <circle cx="2" cy="27" r="1.4" fill="#FFFFFF" opacity="0.9" />
              <circle cx="6.5" cy="27.5" r="1.1" fill="#FFFFFF" opacity="0.7" />
              <circle cx="3" cy="23.5" r="0.9" fill="#FFFFFF" opacity="0.65" />
            </svg>
          </div>
        );

      case 'highlighter':
        return (
          <div className="-translate-y-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <polygon
                points="2,29 7,21 11,25 4,30"
                fill={safeColor}
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M7 21 L20 6 L27 13 L12 26 Z"
                fill={safeColor}
                fillOpacity="0.88"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M17.5 9 L24 15.5" stroke="#FFFFFF" strokeWidth="1.8" />
            </svg>
          </div>
        );

      case 'spray':
        return (
          <div className="relative">
            <div
              className="rounded-full border-2 border-dashed -translate-x-1/2 -translate-y-1/2"
              style={{
                width: `${sprayDia}px`,
                height: `${sprayDia}px`,
                borderColor: safeColor,
                boxShadow: '0 0 0 1px rgba(255,255,255,0.85)',
              }}
            />
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              className="absolute top-2 left-2 drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]"
            >
              <circle cx="4" cy="4" r="1.3" fill={safeColor} />
              <circle cx="7" cy="2.5" r="1" fill={safeColor} />
              <circle cx="2.5" cy="7.5" r="1" fill={safeColor} />
              <rect x="9" y="8" width="10" height="13" rx="2.5" fill={safeColor} stroke="#FFFFFF" strokeWidth="1.6" />
              <rect x="12" y="4.5" width="4" height="3.5" rx="1" fill="#334155" stroke="#FFFFFF" strokeWidth="1.2" />
            </svg>
          </div>
        );

      case 'laser':
        return (
          <div className="-translate-x-3 -translate-y-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" fill={laserColor} fillOpacity="0.28" />
              <circle cx="12" cy="12" r="5.5" fill={laserColor} stroke="#FFFFFF" strokeWidth="1.6" />
              <circle cx="12" cy="12" r="2" fill="#FFFFFF" />
            </svg>
          </div>
        );

      case 'pixelEraser':
        return (
          <div className="relative">
            <div
              className="rounded-full border-2 border-amber-500 bg-yellow-100/35 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_0_1.5px_rgba(255,255,255,0.9)]"
              style={{
                width: `${eraserDia}px`,
                height: `${eraserDia}px`,
              }}
            />
            <svg
              width="24"
              height="16"
              viewBox="0 0 60 40"
              className="absolute left-2.5 top-2 drop-shadow-[0_2px_3px_rgba(15,23,42,0.45)]"
            >
              <rect x="2" y="6" width="56" height="28" rx="8" fill="#FACC15" stroke="#A16207" strokeWidth="2.4" />
              <rect x="5" y="8" width="50" height="9" rx="4.5" fill="#FEF08A" opacity="0.85" />
              <ellipse cx="16" cy="19" rx="2.6" ry="2" fill="#B45309" opacity="0.45" />
              <ellipse cx="34" cy="24" rx="2.8" ry="2.1" fill="#B45309" opacity="0.45" />
              <ellipse cx="46" cy="16" rx="2.2" ry="1.8" fill="#B45309" opacity="0.45" />
            </svg>
          </div>
        );

      case 'objectEraser': {
        const spongeW = Math.max(52, Math.min(100, Math.round(strokeSize * 2.8)));
        const spongeH = Math.round(spongeW * 0.62);
        return (
          <div
            className="pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 group-data-[pressed=true]:scale-95"
            style={{ width: `${spongeW}px`, height: `${spongeH}px` }}
          >
            {/* Outer subtle ring for high visibility on both light & dark boards */}
            <div
              className="pointer-events-none absolute -inset-[3px] rounded-[13px] border-2 border-dashed border-amber-400/90 shadow-[0_0_8px_rgba(250,204,21,0.55)] group-data-[pressed=true]:border-amber-200 group-data-[pressed=true]:shadow-[0_0_14px_rgba(250,204,21,0.85)]"
            />
            <svg
              viewBox="0 0 60 38"
              className="pointer-events-none w-full h-full overflow-visible drop-shadow-[0_3px_6px_rgba(15,23,42,0.45)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="cursorSpongeBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.92" />
                  <stop offset="50%" stopColor="#FACC15" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#CA8A04" stopOpacity="0.92" />
                </linearGradient>
                <linearGradient id="cursorSpongeTop" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#FDE047" stopOpacity="0.82" />
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="56" height="34" rx="10" fill="url(#cursorSpongeBody)" stroke="#A16207" strokeWidth="2.2" />
              <rect x="4.5" y="4" width="51" height="11" rx="6" fill="url(#cursorSpongeTop)" />
              <g fill="#B45309" opacity="0.48">
                <ellipse cx="14" cy="20" rx="2.7" ry="2" />
                <ellipse cx="27" cy="16" rx="2.1" ry="1.5" />
                <ellipse cx="42" cy="19" rx="2.9" ry="2.1" />
                <ellipse cx="20" cy="28" rx="2.3" ry="1.7" />
                <ellipse cx="35" cy="27" rx="2.8" ry="1.9" />
                <ellipse cx="48" cy="28" rx="2" ry="1.5" />
              </g>
              <rect x="8" y="30" width="44" height="2.6" rx="1.3" fill="#FFFFFF" opacity="0.72" />
            </svg>
          </div>
        );
      }

      case 'text':
        return (
          <div className="-translate-x-3 -translate-y-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
            <svg width="24" height="30" viewBox="0 0 24 30" fill="none">
              <path
                d="M7 4 H17 M12 4 V26 M7 26 H17"
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M7 4 H17 M12 4 V26 M7 26 H17"
                stroke={safeColor}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <text x="16" y="25" fontSize="10" fontWeight="900" fill={safeColor} stroke="#FFFFFF" strokeWidth="0.6">
                A
              </text>
            </svg>
          </div>
        );

      case 'shape':
        return (
          <div className="relative">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="-translate-x-3 -translate-y-3 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
            >
              <path d="M12 2 V22 M2 12 H22" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M12 2 V22 M2 12 H22" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              className="absolute left-2.5 top-2.5 bg-white/90 rounded-md shadow-sm"
            >
              <MiniShapeIcon shape={activeShape} color={safeColor} />
            </svg>
          </div>
        );

      case 'hand':
        return (
          <div className="-translate-x-3.5 -translate-y-3.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path
                className={isPressed ? 'block' : 'hidden group-data-[pressed=true]:block'}
                d="M9 14 V10 C9 8.8 10.6 8.8 10.6 10 V13.5 M10.6 12.5 V8.5 C10.6 7.3 12.4 7.3 12.4 8.5 V13 M12.4 12.5 V8.8 C12.4 7.6 14.3 7.6 14.3 8.8 V13.5 M14.3 13 V10 C14.3 8.8 16.1 8.8 16.1 10 V16 C16.1 20 14 23 10.8 23 H9.5 C7.2 23 5.5 21 5.5 18.2 V14.8 C5.5 13.6 7.2 13.6 7.2 14.8 L9 17.2"
                fill="#F8FAFC"
                stroke="#0F172A"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className={isPressed ? 'hidden' : 'block group-data-[pressed=true]:hidden'}
                d="M9.5 14 V6.2 C9.5 5 11.3 5 11.3 6.2 V13 M11.3 12.5 V4.8 C11.3 3.6 13.2 3.6 13.2 4.8 V13 M13.2 12.5 V5.5 C13.2 4.3 15.1 4.3 15.1 5.5 V13.5 M15.1 13 V8.2 C15.1 7 17 7 17 8.2 V16 C17 20.4 14.6 23.5 11 23.5 H9.6 C7 23.5 5.2 21 5.2 17.5 V13.5 C5.2 12.2 7 12.2 7.4 13.5 L9.5 16.5"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        );

      case 'select':
      default:
        return (
          <div className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 2.5 L19 11.5 L11.8 13.6 L9.2 20.5 L3 2.5 Z"
                fill="#FFFFFF"
                stroke={selectionAccent}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        );
    }
  };

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="group pointer-events-none absolute top-0 left-0 z-50 will-change-transform"
      style={{ transform: 'translate3d(-9999px, -9999px, 0)', contain: 'layout style' }}
    >
      {renderGlyph()}
    </div>
  );
};
