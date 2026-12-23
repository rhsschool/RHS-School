import React, { useState } from 'react';
import { BoardFrameId } from '../types/whiteboard';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';

interface BoardFrameOverlayProps {
  frame?: BoardFrameId;
  darkMode: boolean;
  language: Language;
}

interface CornerBadge {
  id: string;
  emoji: string;
  posClass: string;
}

const FRAME_CONFIGS: Record<
  Exclude<BoardFrameId, 'none'>,
  {
    borderGradient: string;
    innerBorder: string;
    badgeBg: string;
    corners: [string, string, string, string];
    bannerAr: string;
    bannerEn: string;
    accentColor: string;
  }
> = {
  classicWood: {
    borderGradient: 'linear-gradient(135deg, #78350F 0%, #B45309 35%, #92400E 65%, #451A03 100%)',
    innerBorder: '2px solid rgba(251, 191, 36, 0.72)',
    badgeBg: 'linear-gradient(135deg, #F59E0B, #B45309)',
    corners: ['📌', '📐', '✏️', '🏅'],
    bannerAr: 'السبورة الخشبية الكلاسيكية',
    bannerEn: 'Classic Oak Board',
    accentColor: '#FDE68A',
  },
  crayonRainbow: {
    borderGradient: 'linear-gradient(90deg, #F43F5E 0%, #F59E0B 25%, #10B981 50%, #0EA5E9 75%, #8B5CF6 100%)',
    innerBorder: '2px dashed rgba(255, 255, 255, 0.85)',
    badgeBg: 'linear-gradient(135deg, #EC4899, #8B5CF6)',
    corners: ['🖍️', '🎨', '🌈', '⭐'],
    bannerAr: 'سور قوس قزح المبهج',
    bannerEn: 'Rainbow Crayon Frame',
    accentColor: '#FFFFFF',
  },
  neonTech: {
    borderGradient: 'linear-gradient(135deg, #0F172A 0%, #0284C7 35%, #7C3AED 70%, #0F172A 100%)',
    innerBorder: '2px solid rgba(34, 211, 238, 0.85)',
    badgeBg: 'linear-gradient(135deg, #06B6D4, #4F46E5)',
    corners: ['⚡', '🛸', '💎', '🤖'],
    bannerAr: 'إطار المستقبل والنيون الذكي',
    bannerEn: 'Cyber Neon STEM Frame',
    accentColor: '#67E8F9',
  },
  islamicGold: {
    borderGradient: 'linear-gradient(135deg, #064E3B 0%, #0F766E 30%, #D97706 50%, #065F46 75%, #064E3B 100%)',
    innerBorder: '2px solid rgba(251, 191, 36, 0.85)',
    badgeBg: 'linear-gradient(135deg, #D97706, #047857)',
    corners: ['🌙', '🏮', '✨', '📖'],
    bannerAr: 'الإطار الذهبي والزخرفة الإسلامية',
    bannerEn: 'Golden Arabesque Frame',
    accentColor: '#FDE68A',
  },
  natureVines: {
    borderGradient: 'linear-gradient(135deg, #14532D 0%, #16A34A 45%, #0D9488 75%, #14532D 100%)',
    innerBorder: '2px solid rgba(134, 239, 172, 0.85)',
    badgeBg: 'linear-gradient(135deg, #16A34A, #10B981)',
    corners: ['🌿', '🌸', '🦋', '🍀'],
    bannerAr: 'سور الغابة والأزهار التفاعلي',
    bannerEn: 'Botanical Vines Frame',
    accentColor: '#BBF7D0',
  },
  spaceStation: {
    borderGradient: 'linear-gradient(135deg, #090D16 0%, #312E81 40%, #0EA5E9 70%, #1E1B4B 100%)',
    innerBorder: '2px solid rgba(56, 189, 248, 0.8)',
    badgeBg: 'linear-gradient(135deg, #3B82F6, #7C3AED)',
    corners: ['🚀', '🪐', '☄️', '🌟'],
    bannerAr: 'نافذة محطة الفضاء التفاعلية',
    bannerEn: 'Space Station Frame',
    accentColor: '#BAE6FD',
  },
  chalkTray: {
    borderGradient: 'linear-gradient(180deg, #44403C 0%, #78716C 50%, #292524 100%)',
    innerBorder: '2px solid rgba(231, 229, 228, 0.72)',
    badgeBg: 'linear-gradient(135deg, #57534E, #292524)',
    corners: ['🧽', '📝', '🔔', '🎓'],
    bannerAr: 'سبورة المدرسة ورف الطباشير',
    bannerEn: 'School Chalk Tray Frame',
    accentColor: '#F5F5F4',
  },
  curtainTheater: {
    borderGradient: 'linear-gradient(135deg, #881337 0%, #E11D48 45%, #9F1239 80%, #4C0519 100%)',
    innerBorder: '2px solid rgba(253, 224, 71, 0.85)',
    badgeBg: 'linear-gradient(135deg, #E11D48, #F59E0B)',
    corners: ['🎭', '👑', '🎉', '🏆'],
    bannerAr: 'إطار مسرح الأبطال والاحتفال',
    bannerEn: 'Theater Celebration Frame',
    accentColor: '#FEF08A',
  },
};

export const BoardFrameOverlay: React.FC<BoardFrameOverlayProps> = ({
  frame = 'none',
  darkMode,
  language,
}) => {
  const [poppedCorner, setPoppedCorner] = useState<string | null>(null);
  const [sparkCount, setSparkCount] = useState(0);

  if (!frame || frame === 'none') return null;

  const cfg = FRAME_CONFIGS[frame];
  if (!cfg) return null;

  const isAr = language === 'ar';

  const corners: CornerBadge[] = [
    { id: 'tl', emoji: cfg.corners[0], posClass: 'top-2.5 left-2.5' },
    { id: 'tr', emoji: cfg.corners[1], posClass: 'top-2.5 right-2.5' },
    { id: 'bl', emoji: cfg.corners[2], posClass: 'bottom-2.5 left-2.5' },
    { id: 'br', emoji: cfg.corners[3], posClass: 'bottom-2.5 right-2.5' },
  ];

  const handleCornerTap = (id: string) => {
    setPoppedCorner(id);
    setSparkCount((c) => c + 1);
    if (frame === 'islamicGold' || frame === 'curtainTheater') {
      soundEngine.playStar();
    } else if (frame === 'neonTech' || frame === 'spaceStation') {
      soundEngine.playPowerBoost();
    } else {
      soundEngine.playBell();
    }
    window.setTimeout(() => {
      setPoppedCorner((cur) => (cur === id ? null : cur));
    }, 550);
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 18 }}
      aria-hidden="true"
    >
      {/* Crisp Architectural / Classroom Perimeter Bezel */}
      <div
        className="absolute inset-0"
        style={{
          border: '10px solid transparent',
          borderImage: `${cfg.borderGradient} 1`,
          boxShadow: darkMode
            ? 'inset 0 0 26px rgba(0, 0, 0, 0.42)'
            : 'inset 0 0 18px rgba(15, 23, 42, 0.16)',
        }}
      />

      {/* Inner Accent Trim */}
      <div
        className="absolute inset-[10px] rounded-xl pointer-events-none"
        style={{
          border: cfg.innerBorder,
        }}
      />

      {/* Chalk/Pen Interactive Tray Dock for chalkTray & classicWood */}
      {(frame === 'chalkTray' || frame === 'classicWood') && (
        <div
          className="pointer-events-auto absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 rounded-xl shadow-md border border-amber-200/40"
          style={{ background: cfg.borderGradient }}
        >
          {['#FFFFFF', '#FDE047', '#38BDF8', '#FB7185', '#4ADE80'].map((chalkColor, idx) => (
            <button
              key={chalkColor}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClick();
                setPoppedCorner(`chalk-${idx}`);
                window.setTimeout(() => setPoppedCorner(null), 350);
              }}
              style={{ backgroundColor: chalkColor }}
              className={`w-6 h-2.5 rounded-full border border-black/20 transition-transform ${
                poppedCorner === `chalk-${idx}` ? 'scale-125 -translate-y-1' : 'hover:scale-110'
              }`}
              title={isAr ? 'طباشير / قلم' : 'Chalk stick'}
            />
          ))}
        </div>
      )}

      {/* Subtle Top Frame Title Plaque */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleCornerTap('banner');
        }}
        className="pointer-events-auto absolute top-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black shadow-sm border border-white/40 transition-transform active:scale-95"
        style={{
          background: cfg.badgeBg,
          color: cfg.accentColor,
        }}
        title={isAr ? 'اضغط للتفاعل مع إطار السبورة' : 'Click to interact with board frame'}
      >
        {isAr ? cfg.bannerAr : cfg.bannerEn}
        {sparkCount > 0 ? ` ✨` : ''}
      </button>

      {/* Interactive Corner Ornaments */}
      {corners.map((corner) => {
        const isPopped = poppedCorner === corner.id;
        return (
          <button
            key={corner.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleCornerTap(corner.id);
            }}
            style={{ background: cfg.badgeBg }}
            className={`pointer-events-auto absolute ${corner.posClass} w-8 h-8 sm:w-9 sm:h-9 rounded-2xl border-2 border-white/80 shadow-lg flex items-center justify-center text-base sm:text-lg transition-transform cursor-pointer ${
              isPopped ? 'scale-125 rotate-12' : 'hover:scale-110'
            }`}
            title={isAr ? 'اضغط للتشجيع والتفاعل!' : 'Tap for interactive chime!'}
          >
            <span>{corner.emoji}</span>
          </button>
        );
      })}
    </div>
  );
};
