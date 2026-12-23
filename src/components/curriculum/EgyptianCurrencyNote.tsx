import React from 'react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';

export type EgyptianDenomination = 1 | 5 | 10 | 20;

interface EgyptianCurrencyNoteProps {
  value: EgyptianDenomination;
  language: Language;
  numeralMode: NumeralMode;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  badgeCount?: number;
}

const NOTE_PALETTE: Record<
  EgyptianDenomination,
  {
    bgFrom: string;
    bgTo: string;
    border: string;
    accent: string;
    text: string;
    motif: string;
    labelAr: string;
    labelEn: string;
  }
> = {
  1: {
    bgFrom: '#FDF6E2',
    bgTo: '#E8D5A5',
    border: '#A16207',
    accent: '#92400E',
    text: '#713F12',
    motif: '🕌',
    labelAr: 'جنيه مصري',
    labelEn: '1 POUND',
  },
  5: {
    bgFrom: '#DCFCE7',
    bgTo: '#86EFAC',
    border: '#15803D',
    accent: '#166534',
    text: '#14532D',
    motif: '🏛️',
    labelAr: 'خمسة جنيهات',
    labelEn: '5 POUNDS',
  },
  10: {
    bgFrom: '#FFE4E6',
    bgTo: '#FDA4AF',
    border: '#BE123C',
    accent: '#9F1239',
    text: '#881337',
    motif: '⛩️',
    labelAr: 'عشرة جنيهات',
    labelEn: '10 POUNDS',
  },
  20: {
    bgFrom: '#D1FAE5',
    bgTo: '#6EE7B7',
    border: '#047857',
    accent: '#065F46',
    text: '#064E3B',
    motif: '👑',
    labelAr: 'عشرون جنيهاً',
    labelEn: '20 POUNDS',
  },
};

export const EgyptianCurrencyNote: React.FC<EgyptianCurrencyNoteProps> = ({
  value,
  language,
  numeralMode,
  size = 'md',
  onClick,
  selected = false,
  disabled = false,
  badgeCount,
}) => {
  const style = NOTE_PALETTE[value];
  const isAr = language === 'ar';
  const dimClass =
    size === 'sm'
      ? 'w-28 h-14 px-2 py-1.5 rounded-lg'
      : size === 'lg'
      ? 'w-48 h-24 px-3.5 py-2.5 rounded-xl'
      : 'w-36 h-18 px-2.5 py-2 rounded-xl';

  const content = (
    <div
      style={{
        background: `linear-gradient(135deg, ${style.bgFrom} 0%, ${style.bgTo} 100%)`,
        borderColor: selected ? '#0284C7' : style.border,
        color: style.text,
      }}
      className={`relative ${dimClass} border-2 shadow-sm flex flex-col justify-between overflow-hidden select-none transition-transform ${
        selected ? 'ring-2 ring-sky-500 scale-105 shadow-md' : ''
      } ${onClick && !disabled ? 'cursor-pointer hover:-translate-y-0.5 active:scale-95' : ''}`}
    >
      {/* Subtle geometric guilloche pattern lines */}
      <svg
        viewBox="0 0 120 60"
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        preserveAspectRatio="none"
      >
        <rect x="4" y="4" width="112" height="52" rx="4" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="60" cy="30" r="18" fill="none" stroke="currentColor" strokeWidth="0.9" />
        <polygon points="60,15 74,42 46,42" fill="none" stroke="currentColor" strokeWidth="0.8" />
      </svg>

      <div className="relative flex items-start justify-between gap-1 leading-none">
        <span className="font-mono-num font-black text-sm sm:text-base tabular-nums">
          {formatNum(value, numeralMode)}
        </span>
        <span className="text-[10px] font-extrabold tracking-tight opacity-85">
          {isAr ? 'ج.م' : 'L.E.'}
        </span>
      </div>

      <div className="relative flex items-center justify-center gap-1.5 my-auto">
        <span className={size === 'lg' ? 'text-xl' : 'text-sm'} aria-hidden="true">
          {style.motif}
        </span>
        <span className="text-[10px] sm:text-[11px] font-black truncate">
          {isAr ? style.labelAr : style.labelEn}
        </span>
      </div>

      <div className="relative flex items-end justify-between gap-1 leading-none text-[9px] font-bold opacity-80">
        <span>{isAr ? 'البنك المركزي المصري' : 'Central Bank of Egypt'}</span>
        <span className="font-mono-num font-black tabular-nums">{formatNum(value, numeralMode)}</span>
      </div>

      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span className="absolute -top-0.5 -end-0.5 px-1.5 py-0.5 rounded-bl-lg bg-sky-600 text-white text-[10px] font-black font-mono-num tabular-nums">
          ×{formatNum(badgeCount, numeralMode)}
        </span>
      )}
    </div>
  );

  if (!onClick) return content;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex text-start focus-visible:outline-2 focus-visible:outline-sky-500 rounded-xl disabled:opacity-50"
    >
      {content}
    </button>
  );
};
