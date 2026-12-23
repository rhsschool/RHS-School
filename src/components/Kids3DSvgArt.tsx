import React from 'react';
import { Kids3DPoseId } from '../data/kids3DStickersCatalog';

interface Kids3DSvgArtProps {
  itemId: string;
  pose?: Kids3DPoseId;
  customDataUrl?: string;
  alt?: string;
  className?: string;
}

/**
 * Pure procedural 3D-shaded layered SVG cutout artwork (zero API, zero external URLs).
 * Every sticker and cartoon character sits on a 100% transparent background with
 * multi-stop radial/linear gradients, specular gloss highlights, and soft cartoon eyes.
 */
export const Kids3DSvgArt: React.FC<Kids3DSvgArtProps> = ({
  itemId,
  pose = 'welcome',
  customDataUrl,
  alt = '3D Sticker',
  className = 'w-full h-full',
}) => {
  if (customDataUrl) {
    return (
      <img
        src={customDataUrl}
        alt={alt}
        draggable={false}
        className={`${className} object-contain select-none`}
        style={{ filter: 'drop-shadow(0 8px 12px rgba(15,23,42,0.22))' }}
      />
    );
  }

  const uid = itemId.replace(/[^a-z0-9]/gi, '');
  const armWaveY = pose === 'cheer' ? -24 : pose === 'hero' ? -30 : -16;
  const armLeftRot = pose === 'cheer' ? -42 : pose === 'hero' ? -55 : -24;
  const armRightRot = pose === 'cheer' ? 42 : pose === 'hero' ? 32 : 20;

  const renderPoseBadge = () => {
    if (pose === 'cheer') {
      return (
        <g>
          <text x="16" y="28" fontSize="14">✨</text>
          <text x="88" y="28" fontSize="14">⭐</text>
        </g>
      );
    }
    if (pose === 'hero') {
      return (
        <g>
          <polygon points="18,16 21,24 29,24 22,29 25,37 18,32 11,37 14,29 7,24 15,24" fill="#FDE047" />
          <polygon points="102,14 104,20 110,20 105,24 107,30 102,26 97,30 99,24 94,20 100,20" fill="#38BDF8" />
        </g>
      );
    }
    return null;
  };

  // Glossy cartoon eye pair helper
  const renderEyes = (
    lx = 47,
    rx = 73,
    y = 48,
    r = 6.5,
    iris = '#1E293B',
    happy = pose === 'cheer'
  ) => (
    <g>
      {happy ? (
        <>
          <path d={`M ${lx - r} ${y + 1} Q ${lx} ${y - r - 1} ${lx + r} ${y + 1}`} fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <path d={`M ${rx - r} ${y + 1} Q ${rx} ${y - r - 1} ${rx + r} ${y + 1}`} fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={lx} cy={y} rx={r} ry={r * 1.15} fill="#FFFFFF" />
          <ellipse cx={rx} cy={y} rx={r} ry={r * 1.15} fill="#FFFFFF" />
          <circle cx={lx + 0.8} cy={y + 0.6} r={r * 0.62} fill={iris} />
          <circle cx={rx + 0.8} cy={y + 0.6} r={r * 0.62} fill={iris} />
          <circle cx={lx + 2.2} cy={y - 1.8} r={r * 0.28} fill="#FFFFFF" />
          <circle cx={rx + 2.2} cy={y - 1.8} r={r * 0.28} fill="#FFFFFF" />
        </>
      )}
      <ellipse cx={lx - 5} cy={y + 8} rx="5" ry="2.8" fill="#FB7185" opacity="0.45" />
      <ellipse cx={rx + 5} cy={y + 8} rx="5" ry="2.8" fill="#FB7185" opacity="0.45" />
      <path d={`M ${lx + 6} ${y + 11} Q 60 ${y + 18} ${rx - 6} ${y + 11}`} fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
    </g>
  );

  switch (itemId) {
    // ────────── 10 CORE 3D PROCEDURAL STICKERS ──────────
    case 'k3d-clap':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}h1`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFE4C4" />
              <stop offset="65%" stopColor="#FDBA74" />
              <stop offset="100%" stopColor="#EA580C" />
            </radialGradient>
            <radialGradient id={`${uid}h2`} cx="65%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFEDD5" />
              <stop offset="65%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#C2410C" />
            </radialGradient>
          </defs>
          {/* Burst rays */}
          <g stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round">
            <line x1="60" y1="10" x2="60" y2="24" />
            <line x1="28" y1="22" x2="38" y2="33" />
            <line x1="92" y1="22" x2="82" y2="33" />
            <line x1="16" y1="48" x2="29" y2="50" />
            <line x1="104" y1="48" x2="91" y2="50" />
          </g>
          {/* Left palm */}
          <g transform="rotate(-18 46 72)">
            <rect x="26" y="34" width="32" height="58" rx="16" fill={`url(#${uid}h1)`} stroke="#9A3412" strokeWidth="2.5" />
            <rect x="22" y="54" width="14" height="24" rx="7" fill={`url(#${uid}h1)`} stroke="#9A3412" strokeWidth="2" transform="rotate(-24 28 66)" />
            <ellipse cx="38" cy="48" rx="5" ry="10" fill="#FFFFFF" opacity="0.35" />
          </g>
          {/* Right palm */}
          <g transform="rotate(18 74 72)">
            <rect x="62" y="34" width="32" height="58" rx="16" fill={`url(#${uid}h2)`} stroke="#9A3412" strokeWidth="2.5" />
            <rect x="84" y="54" width="14" height="24" rx="7" fill={`url(#${uid}h2)`} stroke="#9A3412" strokeWidth="2" transform="rotate(24 91 66)" />
            <ellipse cx="75" cy="48" rx="5" ry="10" fill="#FFFFFF" opacity="0.35" />
          </g>
          <text x="51" y="29" fontSize="14">✨</text>
          <circle cx="60" cy="42" r="5" fill="#FEF08A" opacity="0.9" />
        </svg>
      );

    case 'k3d-stars':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}s1`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
            <radialGradient id={`${uid}s2`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="60%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </radialGradient>
          </defs>
          <polygon points="60,12 73,42 106,45 81,67 88,100 60,82 32,100 39,67 14,45 47,42" fill={`url(#${uid}s1)`} stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
          <path d="M 60 19 L 70 42 L 50 48 Z" fill="#FFFFFF" opacity="0.45" />
          <polygon points="24,18 28,28 38,29 30,36 33,46 24,41 15,46 18,36 10,29 20,28" fill={`url(#${uid}s2)`} stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="96,70 100,79 109,80 102,86 104,95 96,90 88,95 90,86 83,80 92,79" fill="#F472B6" stroke="#BE185D" strokeWidth="2" strokeLinejoin="round" />
          {renderEyes(50, 70, 56, 4.5, '#78350F', false)}
        </svg>
      );

    case 'k3d-heart':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}ht`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFE4E6" />
              <stop offset="38%" stopColor="#FB7185" />
              <stop offset="80%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#9F1239" />
            </radialGradient>
          </defs>
          <path d="M60 104 C 24 78, 12 52, 20 32 C 28 14, 52 14, 60 32 C 68 14, 92 14, 100 32 C 108 52, 96 78, 60 104 Z" fill={`url(#${uid}ht)`} stroke="#881337" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="40" cy="36" rx="11" ry="6" transform="rotate(-32 40 36)" fill="#FFFFFF" opacity="0.58" />
          <circle cx="82" cy="32" r="4" fill="#FFFFFF" opacity="0.55" />
          <circle cx="24" cy="20" r="4" fill="#FDE047" />
          <circle cx="99" cy="18" r="5" fill="#FDE047" />
          {renderEyes(47, 73, 56, 5.2, '#4C0519', true)}
        </svg>
      );

    case 'k3d-thumbs-up':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}th`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id={`${uid}cf`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
          </defs>
          <path d="M40 52 C 44 24, 56 14, 64 16 C 72 18, 68 38, 64 46 L 92 46 C 102 46, 105 58, 96 64 C 102 70, 99 82, 90 84 C 94 92, 87 100, 76 100 L 42 100 Z" fill={`url(#${uid}th)`} stroke="#92400E" strokeWidth="3" strokeLinejoin="round" />
          <rect x="16" y="48" width="26" height="54" rx="8" fill={`url(#${uid}cf)`} stroke="#14532D" strokeWidth="3" />
          <circle cx="29" cy="88" r="4" fill="#FFFFFF" opacity="0.7" />
          <ellipse cx="56" cy="30" rx="4" ry="9" transform="rotate(14 56 30)" fill="#FFFFFF" opacity="0.45" />
          <ellipse cx="64" cy="58" rx="18" ry="4" fill="#FFFFFF" opacity="0.3" />
          <text x="86" y="34" fontSize="18">⭐</text>
        </svg>
      );

    case 'k3d-trophy':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}tr`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="35%" stopColor="#FEF08A" />
              <stop offset="65%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          {/* Handles */}
          <path d="M 32 30 C 12 30, 12 62, 34 62" fill="none" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />
          <path d="M 88 30 C 108 30, 108 62, 86 62" fill="none" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />
          {/* Cup body */}
          <path d="M 30 22 L 90 22 L 84 62 C 80 82, 40 82, 36 62 Z" fill={`url(#${uid}tr)`} stroke="#92400E" strokeWidth="3" strokeLinejoin="round" />
          {/* Stem & base */}
          <rect x="52" y="77" width="16" height="16" rx="4" fill={`url(#${uid}tr)`} stroke="#92400E" strokeWidth="2.5" />
          <rect x="34" y="92" width="52" height="14" rx="5" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
          <ellipse cx="48" cy="40" rx="5" ry="15" fill="#FFFFFF" opacity="0.5" />
          <polygon points="60,36 64,46 74,47 66,54 68,64 60,58 52,64 54,54 46,47 56,46" fill="#FFFFFF" opacity="0.9" />
          <text x="14" y="24" fontSize="14">✨</text>
          <text x="92" y="24" fontSize="14">✨</text>
        </svg>
      );

    case 'k3d-rainbow':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}cl`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </linearGradient>
          </defs>
          <path d="M 14 82 A 46 46 0 0 1 106 82" fill="none" stroke="#EF4444" strokeWidth="11" strokeLinecap="round" />
          <path d="M 24 82 A 36 36 0 0 1 96 82" fill="none" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" />
          <path d="M 33 82 A 27 27 0 0 1 87 82" fill="none" stroke="#FACC15" strokeWidth="9" strokeLinecap="round" />
          <path d="M 41 82 A 19 19 0 0 1 79 82" fill="none" stroke="#22C55E" strokeWidth="8" strokeLinecap="round" />
          <path d="M 49 82 A 11 11 0 0 1 71 82" fill="none" stroke="#3B82F6" strokeWidth="8" strokeLinecap="round" />
          {/* Left fluffy cloud */}
          <g fill={`url(#${uid}cl)`} stroke="#7DD3FC" strokeWidth="2">
            <circle cx="22" cy="84" r="14" />
            <circle cx="36" cy="86" r="12" />
            <circle cx="14" cy="90" r="10" />
          </g>
          {/* Right fluffy cloud */}
          <g fill={`url(#${uid}cl)`} stroke="#7DD3FC" strokeWidth="2">
            <circle cx="96" cy="84" r="14" />
            <circle cx="84" cy="86" r="12" />
            <circle cx="106" cy="90" r="10" />
          </g>
          <text x="51" y="22" fontSize="14">✨</text>
        </svg>
      );

    case 'k3d-rocket':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}rb`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="45%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <radialGradient id={`${uid}rw`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="60%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0369A1" />
            </radialGradient>
          </defs>
          <g transform="rotate(35 60 58)">
            {/* Flame */}
            <path d="M 48 88 Q 60 118 72 88 Z" fill="#F97316" />
            <path d="M 52 88 Q 60 108 68 88 Z" fill="#FDE047" />
            {/* Fins */}
            <path d="M 38 66 L 24 88 L 44 82 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
            <path d="M 82 66 L 96 88 L 76 82 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
            {/* Body */}
            <path d="M 60 12 C 80 30, 82 62, 78 86 L 42 86 C 38 62, 40 30, 60 12 Z" fill={`url(#${uid}rb)`} stroke="#334155" strokeWidth="2.8" />
            {/* Nose cone */}
            <path d="M 60 12 C 70 22, 74 32, 76 38 L 44 38 C 46 32, 50 22, 60 12 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            {/* Window */}
            <circle cx="60" cy="56" r="11" fill={`url(#${uid}rw)`} stroke="#334155" strokeWidth="3" />
            <ellipse cx="56" cy="52" rx="3.5" ry="2" fill="#FFFFFF" opacity="0.7" />
          </g>
        </svg>
      );

    case 'k3d-balloons':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}b1`} cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#FBCFE8" />
              <stop offset="60%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#9D174D" />
            </radialGradient>
            <radialGradient id={`${uid}b2`} cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="60%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0369A1" />
            </radialGradient>
            <radialGradient id={`${uid}b3`} cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="60%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
          </defs>
          <path d="M 38 72 Q 52 94 58 112" fill="none" stroke="#64748B" strokeWidth="2.2" />
          <path d="M 84 68 Q 70 92 60 112" fill="none" stroke="#64748B" strokeWidth="2.2" />
          <path d="M 60 66 Q 56 88 59 112" fill="none" stroke="#64748B" strokeWidth="2.4" />
          <ellipse cx="36" cy="48" rx="20" ry="25" fill={`url(#${uid}b2)`} stroke="#0369A1" strokeWidth="2" />
          <ellipse cx="84" cy="46" rx="20" ry="25" fill={`url(#${uid}b3)`} stroke="#B45309" strokeWidth="2" />
          <ellipse cx="60" cy="38" rx="23" ry="29" fill={`url(#${uid}b1)`} stroke="#9D174D" strokeWidth="2.2" />
          <ellipse cx="51" cy="26" rx="5.5" ry="9" transform="rotate(-20 51 26)" fill="#FFFFFF" opacity="0.55" />
          <ellipse cx="29" cy="38" rx="4" ry="7" transform="rotate(-20 29 38)" fill="#FFFFFF" opacity="0.5" />
          <ellipse cx="77" cy="35" rx="4" ry="7" transform="rotate(-20 77 35)" fill="#FFFFFF" opacity="0.5" />
        </svg>
      );

    case 'k3d-pencil':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}pn`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="50%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <path d="M 22 98 Q 48 112 72 98 Q 92 88 102 96" fill="none" stroke="#0EA5E9" strokeWidth="5" strokeLinecap="round" strokeDasharray="4 7" />
          <g transform="rotate(42 60 56)">
            <rect x="46" y="12" width="28" height="16" rx="6" fill="#FB7185" stroke="#BE185D" strokeWidth="2.5" />
            <rect x="46" y="24" width="28" height="10" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            <rect x="46" y="34" width="28" height="50" fill={`url(#${uid}pn)`} stroke="#B45309" strokeWidth="2.5" />
            <line x1="55" y1="34" x2="55" y2="84" stroke="#B45309" strokeWidth="1.5" opacity="0.45" />
            <line x1="65" y1="34" x2="65" y2="84" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.5" />
            <polygon points="46,84 74,84 60,108" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="55,99 65,99 60,108" fill="#1E293B" />
          </g>
          <text x="86" y="32" fontSize="15">✨</text>
        </svg>
      );

    case 'k3d-surprised':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}sf`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="55%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="46" fill={`url(#${uid}sf)`} stroke="#B45309" strokeWidth="3.5" />
          <ellipse cx="42" cy="34" rx="14" ry="7" transform="rotate(-24 42 34)" fill="#FFFFFF" opacity="0.42" />
          {/* Raised brows */}
          <path d="M 33 38 Q 43 29 52 38" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <path d="M 68 38 Q 77 29 87 38" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          {/* Big eyes */}
          <circle cx="44" cy="52" r="10.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="2" />
          <circle cx="76" cy="52" r="10.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="2" />
          <circle cx="45" cy="53" r="5.5" fill="#1E293B" />
          <circle cx="77" cy="53" r="5.5" fill="#1E293B" />
          <circle cx="47" cy="50" r="2.2" fill="#FFFFFF" />
          <circle cx="79" cy="50" r="2.2" fill="#FFFFFF" />
          {/* O mouth */}
          <ellipse cx="60" cy="80" rx="12" ry="15" fill="#991B1B" stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="60" cy="88" rx="7" ry="5" fill="#FB7185" />
          <text x="90" y="28" fontSize="18">❗</text>
        </svg>
      );

    // ────────── 16 ORIGINAL 3D CARTOON CHARACTERS ──────────
    case 'char-lady-spot':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}b`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="55%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          {/* Pigtails */}
          <ellipse cx="26" cy="44" rx="12" ry="16" transform="rotate(-18 26 44)" fill="#1E293B" />
          <ellipse cx="94" cy="44" rx="12" ry="16" transform="rotate(18 94 44)" fill="#1E293B" />
          <rect x="27" y="34" width="6" height="10" rx="3" fill="#EF4444" />
          <rect x="87" y="34" width="6" height="10" rx="3" fill="#EF4444" />
          {/* Arms */}
          <rect x="20" y={84 + armWaveY * 0.45} width="12" height="28" rx="6" transform={`rotate(${armLeftRot} 26 84)`} fill={`url(#${uid}b)`} />
          <rect x="88" y={84 + armWaveY * 0.45} width="12" height="28" rx="6" transform={`rotate(${armRightRot} 94 84)`} fill={`url(#${uid}b)`} />
          {/* Body */}
          <rect x="38" y="68" width="44" height="42" rx="20" fill={`url(#${uid}b)`} stroke="#7F1D1D" strokeWidth="2.5" />
          <circle cx="50" cy="84" r="4" fill="#0F172A" />
          <circle cx="70" cy="88" r="4.5" fill="#0F172A" />
          <circle cx="60" cy="100" r="3.5" fill="#0F172A" />
          {/* Head */}
          <circle cx="60" cy="44" r="28" fill="#FFE4C4" stroke="#9A3412" strokeWidth="2" />
          <path d="M 32 42 Q 60 6 88 42 Q 72 28 60 32 Q 48 28 32 42 Z" fill="#1E293B" />
          {/* Spotted hero mask */}
          <path d="M 33 44 Q 60 34 87 44 Q 87 58 60 55 Q 33 58 33 44 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <circle cx="60" cy="44" r="2.8" fill="#0F172A" />
          <circle cx="38" cy="49" r="2.4" fill="#0F172A" />
          <circle cx="82" cy="49" r="2.4" fill="#0F172A" />
          {renderEyes(47, 73, 48, 5.5, '#0284C7')}
        </svg>
      );

    case 'char-night-cat':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}b`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="58%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          {/* Cat ears */}
          <polygon points="34,30 28,6 48,22" fill="#0F172A" stroke="#10B981" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="86,30 92,6 72,22" fill="#0F172A" stroke="#10B981" strokeWidth="2" strokeLinejoin="round" />
          {/* Arms */}
          <rect x="20" y={84 + armWaveY * 0.4} width="12" height="28" rx="6" transform={`rotate(${armLeftRot} 26 84)`} fill={`url(#${uid}b)`} />
          <rect x="88" y={84 + armWaveY * 0.4} width="12" height="28" rx="6" transform={`rotate(${armRightRot} 94 84)`} fill={`url(#${uid}b)`} />
          {/* Body */}
          <rect x="38" y="68" width="44" height="42" rx="20" fill={`url(#${uid}b)`} stroke="#10B981" strokeWidth="2.5" />
          {/* Bell */}
          <circle cx="60" cy="76" r="6" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <line x1="56" y1="77" x2="64" y2="77" stroke="#78350F" strokeWidth="1.5" />
          {/* Head */}
          <circle cx="60" cy="44" r="28" fill="#FFE4C4" stroke="#9A3412" strokeWidth="2" />
          <path d="M 32 42 Q 60 6 88 42 Q 70 22 48 28 Z" fill="#FACC15" />
          <path d="M 33 44 Q 60 35 87 44 Q 87 58 60 55 Q 33 58 33 44 Z" fill="#0F172A" />
          {renderEyes(47, 73, 48, 5.5, '#10B981')}
        </svg>
      );

    case 'char-ice-queen':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}dr`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          {renderPoseBadge()}
          {/* Sparkling cape */}
          <path d="M 36 68 L 16 112 L 104 112 L 84 68 Z" fill="#BAE6FD" opacity="0.65" />
          {/* Braid */}
          <path d="M 80 56 Q 94 74 86 98" fill="none" stroke="#FEF9C3" strokeWidth="11" strokeLinecap="round" />
          {/* Arms */}
          <rect x="20" y={84 + armWaveY * 0.4} width="11" height="26" rx="5.5" transform={`rotate(${armLeftRot} 26 84)`} fill="#BAE6FD" />
          <rect x="89" y={84 + armWaveY * 0.4} width="11" height="26" rx="5.5" transform={`rotate(${armRightRot} 94 84)`} fill="#BAE6FD" />
          {/* Gown */}
          <path d="M 38 68 L 82 68 L 94 112 L 26 112 Z" fill={`url(#${uid}dr)`} stroke="#0369A1" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Head */}
          <circle cx="60" cy="45" r="27" fill="#FFE8D6" stroke="#C2846A" strokeWidth="2" />
          <path d="M 32 45 Q 58 8 88 45 Q 72 26 56 30 Q 42 26 32 45 Z" fill="#FEF9C3" stroke="#D4A373" strokeWidth="1.5" />
          {/* Ice Crown */}
          <polygon points="44,22 50,8 60,18 70,8 76,22" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" strokeLinejoin="round" />
          {renderEyes(47, 73, 48, 5.4, '#0284C7')}
        </svg>
      );

    case 'char-snow-princess':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}dr`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0C4A6E" />
            </linearGradient>
          </defs>
          {renderPoseBadge()}
          <path d="M 36 68 L 22 110 L 98 110 L 84 68 Z" fill="#DB2777" opacity="0.88" />
          <rect x="20" y={84 + armWaveY * 0.4} width="11" height="26" rx="5.5" transform={`rotate(${armLeftRot} 26 84)`} fill="#DB2777" />
          <rect x="89" y={84 + armWaveY * 0.4} width="11" height="26" rx="5.5" transform={`rotate(${armRightRot} 94 84)`} fill="#DB2777" />
          <path d="M 39 68 L 81 68 L 91 112 L 29 112 Z" fill={`url(#${uid}dr)`} stroke="#082F49" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Side braids */}
          <rect x="28" y="54" width="9" height="28" rx="4.5" fill="#9A3412" />
          <rect x="83" y="54" width="9" height="28" rx="4.5" fill="#9A3412" />
          <circle cx="60" cy="44" r="27" fill="#FFE4D1" stroke="#C2846A" strokeWidth="2" />
          <path d="M 32 43 Q 60 8 88 43 Q 68 24 60 28 Q 52 24 32 43 Z" fill="#9A3412" />
          {renderEyes(47, 73, 47, 5.4, '#0D9488')}
        </svg>
      );

    case 'char-web-hero':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}hd`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="55%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#9F1239" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          <rect x="20" y={84 + armWaveY * 0.45} width="12" height="28" rx="6" transform={`rotate(${armLeftRot} 26 84)`} fill="#1D4ED8" />
          <rect x="88" y={84 + armWaveY * 0.45} width="12" height="28" rx="6" transform={`rotate(${armRightRot} 94 84)`} fill="#1D4ED8" />
          <rect x="38" y="68" width="44" height="42" rx="18" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="46" y="68" width="28" height="32" rx="10" fill="#E11D48" />
          <circle cx="60" cy="44" r="28" fill={`url(#${uid}hd)`} stroke="#881337" strokeWidth="2.5" />
          {/* Web lines */}
          <g stroke="#881337" strokeWidth="1.2" opacity="0.45" fill="none">
            <line x1="60" y1="16" x2="60" y2="72" />
            <line x1="32" y1="44" x2="88" y2="44" />
            <line x1="40" y1="24" x2="80" y2="64" />
            <line x1="80" y1="24" x2="40" y2="64" />
          </g>
          {/* Expressive hero eyes */}
          <path d="M 38 42 Q 48 36 55 50 Q 44 56 38 42 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <path d="M 82 42 Q 72 36 65 50 Q 76 56 82 42 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
        </svg>
      );

    case 'char-star-cape':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}cp`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
          </defs>
          {renderPoseBadge()}
          <path d="M 38 66 L 12 112 L 108 112 L 82 66 Z" fill={`url(#${uid}cp)`} />
          <rect x="20" y={84 + armWaveY * 0.45} width="12" height="28" rx="6" transform={`rotate(${armLeftRot} 26 84)`} fill="#2563EB" />
          <rect x="88" y={84 + armWaveY * 0.45} width="12" height="28" rx="6" transform={`rotate(${armRightRot} 94 84)`} fill="#2563EB" />
          <rect x="38" y="68" width="44" height="42" rx="18" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2.5" />
          <polygon points="60,76 64,85 74,86 66,92 69,101 60,96 51,101 54,92 46,86 56,85" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="60" cy="44" r="27" fill="#FFE4C4" stroke="#9A3412" strokeWidth="2" />
          <path d="M 33 39 Q 60 6 87 39 Q 72 22 60 28 Q 48 22 33 39 Z" fill="#1E293B" />
          <path d="M 35 44 Q 60 36 85 44 L 83 52 Q 60 47 37 52 Z" fill="#FACC15" />
          {renderEyes(47, 73, 47, 5.2, '#1E293B')}
        </svg>
      );

    case 'char-bunny':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}bd`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          <ellipse cx="42" cy="18" rx="9" ry="22" transform="rotate(-12 42 18)" fill={`url(#${uid}bd)`} stroke="#64748B" strokeWidth="2" />
          <ellipse cx="42" cy="18" rx="4.5" ry="14" transform="rotate(-12 42 18)" fill="#FDA4AF" />
          <ellipse cx="78" cy="18" rx="9" ry="22" transform="rotate(12 78 18)" fill={`url(#${uid}bd)`} stroke="#64748B" strokeWidth="2" />
          <ellipse cx="78" cy="18" rx="4.5" ry="14" transform="rotate(12 78 18)" fill="#FDA4AF" />
          <rect x="20" y={84 + armWaveY * 0.4} width="12" height="26" rx="6" transform={`rotate(${armLeftRot} 26 84)`} fill="#0D9488" />
          <rect x="88" y={84 + armWaveY * 0.4} width="12" height="26" rx="6" transform={`rotate(${armRightRot} 94 84)`} fill="#0D9488" />
          <rect x="38" y="68" width="44" height="42" rx="20" fill="#0D9488" stroke="#115E59" strokeWidth="2.5" />
          <rect x="44" y="66" width="32" height="10" rx="5" fill="#F59E0B" />
          <circle cx="60" cy="48" r="27" fill={`url(#${uid}bd)`} stroke="#64748B" strokeWidth="2" />
          {renderEyes(47, 73, 47, 5.5, '#0F766E')}
          <ellipse cx="60" cy="54" rx="4" ry="3" fill="#F43F5E" />
        </svg>
      );

    case 'char-bear':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}br`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          <circle cx="34" cy="24" r="11" fill={`url(#${uid}br)`} stroke="#78350F" strokeWidth="2" />
          <circle cx="34" cy="24" r="6" fill="#FDE68A" />
          <circle cx="86" cy="24" r="11" fill={`url(#${uid}br)`} stroke="#78350F" strokeWidth="2" />
          <circle cx="86" cy="24" r="6" fill="#FDE68A" />
          <rect x="19" y={84 + armWaveY * 0.4} width="14" height="27" rx="7" transform={`rotate(${armLeftRot} 26 84)`} fill={`url(#${uid}br)`} stroke="#78350F" strokeWidth="2" />
          <rect x="87" y={84 + armWaveY * 0.4} width="14" height="27" rx="7" transform={`rotate(${armRightRot} 94 84)`} fill={`url(#${uid}br)`} stroke="#78350F" strokeWidth="2" />
          <rect x="35" y="66" width="50" height="44" rx="22" fill={`url(#${uid}br)`} stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="60" cy="88" rx="15" ry="13" fill="#FEF3C7" />
          <circle cx="60" cy="46" r="28" fill={`url(#${uid}br)`} stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="60" cy="54" rx="12" ry="9" fill="#FEF3C7" />
          <ellipse cx="60" cy="51" rx="4.5" ry="3.2" fill="#451A03" />
          {renderEyes(47, 73, 44, 5.2, '#451A03')}
        </svg>
      );

    case 'char-space-cat':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}ct`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#F3E8FF" />
              <stop offset="58%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#581C87" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          <polygon points="34,34 26,10 50,24" fill={`url(#${uid}ct)`} stroke="#581C87" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="86,34 94,10 70,24" fill={`url(#${uid}ct)`} stroke="#581C87" strokeWidth="2" strokeLinejoin="round" />
          <rect x="20" y={84 + armWaveY * 0.4} width="12" height="26" rx="6" transform={`rotate(${armLeftRot} 26 84)`} fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <rect x="88" y={84 + armWaveY * 0.4} width="12" height="26" rx="6" transform={`rotate(${armRightRot} 94 84)`} fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <rect x="37" y="68" width="46" height="42" rx="20" fill="#F8FAFC" stroke="#7E22CE" strokeWidth="2.5" />
          <circle cx="60" cy="86" r="8" fill="#38BDF8" />
          <circle cx="60" cy="46" r="28" fill={`url(#${uid}ct)`} stroke="#581C87" strokeWidth="2.5" />
          {/* Transparent space visor rim */}
          <circle cx="60" cy="46" r="32" fill="rgba(186,230,253,0.2)" stroke="#38BDF8" strokeWidth="3" />
          {renderEyes(47, 73, 47, 5.4, '#3B0764')}
        </svg>
      );

    case 'char-space-boy':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}vs`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          {renderPoseBadge()}
          <rect x="20" y={84 + armWaveY * 0.45} width="13" height="26" rx="6" transform={`rotate(${armLeftRot} 26 84)`} fill="#F1F5F9" stroke="#2563EB" strokeWidth="2" />
          <rect x="87" y={84 + armWaveY * 0.45} width="13" height="26" rx="6" transform={`rotate(${armRightRot} 94 84)`} fill="#F1F5F9" stroke="#2563EB" strokeWidth="2" />
          <rect x="36" y="68" width="48" height="42" rx="18" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" />
          <rect x="46" y="78" width="28" height="16" rx="5" fill="#0EA5E9" />
          <circle cx="60" cy="44" r="30" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" />
          <rect x="38" y="28" width="44" height="32" rx="14" fill={`url(#${uid}vs)`} stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="48" cy="36" rx="7" ry="3.5" transform="rotate(-24 48 36)" fill="#FFFFFF" opacity="0.45" />
          {renderEyes(49, 71, 45, 4.8, '#0F172A')}
        </svg>
      );

    case 'char-dino':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}dn`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#BEF264" />
              <stop offset="55%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#15803D" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          {/* Spikes */}
          <polygon points="54,14 60,4 66,14" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <polygon points="36,22 36,10 46,18" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <polygon points="84,22 84,10 74,18" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          {/* Tail */}
          <path d="M 80 96 Q 108 98 104 80" fill="none" stroke="#16A34A" strokeWidth="11" strokeLinecap="round" />
          <rect x="19" y={82 + armWaveY * 0.4} width="13" height="24" rx="6" transform={`rotate(${armLeftRot} 26 82)`} fill={`url(#${uid}dn)`} stroke="#15803D" strokeWidth="2" />
          <rect x="88" y={82 + armWaveY * 0.4} width="13" height="24" rx="6" transform={`rotate(${armRightRot} 94 82)`} fill={`url(#${uid}dn)`} stroke="#15803D" strokeWidth="2" />
          <ellipse cx="60" cy="88" rx="26" ry="22" fill={`url(#${uid}dn)`} stroke="#15803D" strokeWidth="2.5" />
          <ellipse cx="60" cy="91" rx="15" ry="13" fill="#FEF9C3" />
          <ellipse cx="60" cy="46" rx="30" ry="27" fill={`url(#${uid}dn)`} stroke="#15803D" strokeWidth="2.5" />
          {renderEyes(47, 73, 45, 5.8, '#14532D')}
        </svg>
      );

    case 'char-robot':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <linearGradient id={`${uid}rt`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          {renderPoseBadge()}
          <line x1="60" y1="8" x2="60" y2="20" stroke="#0891B2" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="8" r="5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <rect x="18" y={82 + armWaveY * 0.45} width="11" height="26" rx="5.5" transform={`rotate(${armLeftRot} 24 82)`} fill={`url(#${uid}rt)`} stroke="#0891B2" strokeWidth="2" />
          <rect x="91" y={82 + armWaveY * 0.45} width="11" height="26" rx="5.5" transform={`rotate(${armRightRot} 96 82)`} fill={`url(#${uid}rt)`} stroke="#0891B2" strokeWidth="2" />
          <rect x="34" y="68" width="52" height="40" rx="14" fill={`url(#${uid}rt)`} stroke="#0891B2" strokeWidth="2.5" />
          <circle cx="60" cy="88" r="8" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <rect x="28" y="20" width="64" height="46" rx="16" fill={`url(#${uid}rt)`} stroke="#0891B2" strokeWidth="2.8" />
          <rect x="37" y="30" width="46" height="26" rx="9" fill="#0F172A" />
          {/* Glowing cyan LED eyes */}
          <circle cx="49" cy="43" r="5.5" fill="#38BDF8" />
          <circle cx="71" cy="43" r="5.5" fill="#38BDF8" />
          <path d="M 52 51 Q 60 56 68 51" fill="none" stroke="#4ADE80" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'char-owl':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}ow`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="55%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#451A03" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          {/* Graduation cap */}
          <polygon points="60,8 92,19 60,29 28,19" fill="#312E81" stroke="#1E1B4B" strokeWidth="2" />
          <line x1="88" y1="21" x2="90" y2="38" stroke="#FACC15" strokeWidth="2.5" />
          <circle cx="90" cy="39" r="3" fill="#FACC15" />
          {/* Wings */}
          <ellipse cx="28" cy={78 + armWaveY * 0.35} rx="12" ry="22" transform={`rotate(${armLeftRot * 0.7} 28 78)`} fill={`url(#${uid}ow)`} stroke="#451A03" strokeWidth="2" />
          <ellipse cx="92" cy={78 + armWaveY * 0.35} rx="12" ry="22" transform={`rotate(${armRightRot * 0.7} 92 78)`} fill={`url(#${uid}ow)`} stroke="#451A03" strokeWidth="2" />
          {/* Body */}
          <ellipse cx="60" cy="70" rx="34" ry="42" fill={`url(#${uid}ow)`} stroke="#451A03" strokeWidth="2.5" />
          <ellipse cx="60" cy="82" rx="22" ry="24" fill="#FEF3C7" />
          {/* Round scholar glasses */}
          <circle cx="46" cy="52" r="13" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
          <circle cx="74" cy="52" r="13" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
          <line x1="59" y1="52" x2="61" y2="52" stroke="#6366F1" strokeWidth="3.5" />
          <circle cx="47" cy="53" r="5.5" fill="#1E293B" />
          <circle cx="75" cy="53" r="5.5" fill="#1E293B" />
          <polygon points="54,60 66,60 60,72" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
        </svg>
      );

    case 'char-fox':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}fx`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="55%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#9A3412" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          <polygon points="34,34 26,8 50,24" fill={`url(#${uid}fx)`} stroke="#9A3412" strokeWidth="2" />
          <polygon points="86,34 94,8 70,24" fill={`url(#${uid}fx)`} stroke="#9A3412" strokeWidth="2" />
          <rect x="20" y={84 + armWaveY * 0.45} width="12" height="26" rx="6" transform={`rotate(${armLeftRot} 26 84)`} fill="#0284C7" />
          <rect x="88" y={84 + armWaveY * 0.45} width="12" height="26" rx="6" transform={`rotate(${armRightRot} 94 84)`} fill="#0284C7" />
          <rect x="38" y="68" width="44" height="42" rx="18" fill="#0284C7" stroke="#075985" strokeWidth="2.5" />
          <circle cx="60" cy="88" r="8" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <ellipse cx="60" cy="46" rx="29" ry="25" fill={`url(#${uid}fx)`} stroke="#9A3412" strokeWidth="2.5" />
          <path d="M 32 48 Q 48 68 60 66 Q 72 68 88 48 Q 74 58 60 56 Q 46 58 32 48 Z" fill="#FFFFFF" />
          <ellipse cx="60" cy="54" rx="4.5" ry="3" fill="#0F172A" />
          {renderEyes(47, 73, 44, 5.2, '#431407')}
        </svg>
      );

    case 'char-bee':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}be`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="60%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#CA8A04" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          {/* Wings */}
          <ellipse cx="26" cy="58" rx="18" ry="12" transform="rotate(-24 26 58)" fill="rgba(224,242,254,0.85)" stroke="#38BDF8" strokeWidth="2" />
          <ellipse cx="94" cy="58" rx="18" ry="12" transform="rotate(24 94 58)" fill="rgba(224,242,254,0.85)" stroke="#38BDF8" strokeWidth="2" />
          {/* Antennae */}
          <path d="M 48 22 Q 40 6 34 10" fill="none" stroke="#451A03" strokeWidth="3" strokeLinecap="round" />
          <path d="M 72 22 Q 80 6 86 10" fill="none" stroke="#451A03" strokeWidth="3" strokeLinecap="round" />
          <circle cx="34" cy="10" r="4" fill="#FACC15" />
          <circle cx="86" cy="10" r="4" fill="#FACC15" />
          {/* Striped Body */}
          <ellipse cx="60" cy="70" rx="31" ry="38" fill={`url(#${uid}be)`} stroke="#78350F" strokeWidth="2.8" />
          <rect x="31" y="72" width="58" height="10" rx="5" fill="#451A03" />
          <rect x="36" y="88" width="48" height="9" rx="4.5" fill="#451A03" />
          {renderEyes(47, 73, 46, 5.8, '#451A03')}
        </svg>
      );

    case 'char-star-kid':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label={alt}>
          <defs>
            <radialGradient id={`${uid}sk`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="52%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          {renderPoseBadge()}
          <polygon points="60,8 75,40 110,44 84,68 91,104 60,86 29,104 36,68 10,44 45,40" fill={`url(#${uid}sk)`} stroke="#B45309" strokeWidth="3.2" strokeLinejoin="round" />
          <ellipse cx="48" cy="34" rx="8" ry="13" transform="rotate(24 48 34)" fill="#FFFFFF" opacity="0.4" />
          {renderEyes(48, 72, 56, 5.8, '#78350F')}
        </svg>
      );
  }
};
