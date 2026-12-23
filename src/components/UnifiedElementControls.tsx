import React from 'react';
import {
  Minus,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  RotateCw,
  RotateCwSquare,
  Trash2,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';

export interface UnifiedElementControlsProps {
  language: Language;
  numeralMode?: NumeralMode;
  scale: number; // 0.3..2.5
  minScale?: number;
  maxScale?: number;
  defaultScale?: number;
  rotation?: number;
  pinned?: boolean;
  onChangeScale: (nextScale: number) => void;
  onResetScale: () => void;
  onChangeRotation?: (nextRotation: number) => void;
  onTogglePin?: () => void;
  onDelete?: () => void;
  extraControls?: React.ReactNode;
  compact?: boolean;
}

export const MIN_UNIFIED_SCALE = 0.3;
export const MAX_UNIFIED_SCALE = 2.5;

export function clampUnifiedScale(val: number, min = MIN_UNIFIED_SCALE, max = MAX_UNIFIED_SCALE): number {
  return Math.max(min, Math.min(max, Number(val.toFixed(2))));
}

/**
 * Shared compact floating control bar for ANY added whiteboard element:
 * Kids 3D stickers, cartoon characters, uploaded GIF/images, and Teacher 3D character poses.
 */
export const UnifiedElementControls: React.FC<UnifiedElementControlsProps> = ({
  language,
  numeralMode = 'western',
  scale,
  minScale = MIN_UNIFIED_SCALE,
  maxScale = MAX_UNIFIED_SCALE,
  defaultScale = 1,
  rotation = 0,
  pinned,
  onChangeScale,
  onResetScale,
  onChangeRotation,
  onTogglePin,
  onDelete,
  extraControls,
}) => {
  const isAr = language === 'ar';
  const pct = Math.round(scale * 100);
  const isDefaultSize = Math.abs(scale - defaultScale) < 0.02;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      className="flex flex-col gap-1 px-2 py-1.5 rounded-2xl bg-white/96 dark:bg-slate-900/96 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/90 shadow-xl text-[10px] font-bold text-slate-800 dark:text-slate-100 max-w-[92vw]"
    >
      {/* Row 1: Unified Size Slider (30% - 250%) + Shrink/Enlarge/Reset */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChangeScale(clampUnifiedScale(scale - 0.15, minScale, maxScale))}
          className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer shrink-0"
          title={isAr ? 'تصغير (−)' : 'Shrink (−)'}
        >
          <Minus className="w-3 h-3" />
        </button>

        <input
          type="range"
          min={Math.round(minScale * 100)}
          max={Math.round(maxScale * 100)}
          step={5}
          value={pct}
          aria-label={isAr ? 'حجم العنصر' : 'Element size'}
          onChange={(e) => onChangeScale(clampUnifiedScale(Number(e.target.value) / 100, minScale, maxScale))}
          className="w-20 sm:w-24 h-1.5 rounded-lg accent-indigo-600 cursor-pointer"
        />

        <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-mono-num tabular-nums text-[9.5px] font-black w-10 text-center shrink-0">
          {formatNum(pct, numeralMode)}%
        </span>

        <button
          type="button"
          onClick={() => onChangeScale(clampUnifiedScale(scale + 0.15, minScale, maxScale))}
          className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer shrink-0"
          title={isAr ? 'تكبير (+)' : 'Enlarge (+)'}
        >
          <Plus className="w-3 h-3" />
        </button>

        {!isDefaultSize && (
          <button
            type="button"
            onClick={onResetScale}
            className="px-1.5 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-[9.5px] font-extrabold whitespace-nowrap flex items-center gap-0.5 cursor-pointer shrink-0"
            title={isAr ? 'إعادة الحجم الافتراضي' : 'Reset default size'}
          >
            <RotateCwSquare className="w-2.5 h-2.5" />
            <span className="hidden sm:inline">{isAr ? 'افتراضي' : 'Reset'}</span>
          </button>
        )}
      </div>

      {/* Row 2: Rotation, Pin/Unpin, Delete & Item-Specific Controls */}
      <div className="flex flex-wrap items-center justify-center gap-1 pt-0.5 border-t border-slate-200/70 dark:border-slate-800">
        {onChangeRotation && (
          <>
            <button
              type="button"
              onClick={() => onChangeRotation(rotation - 15)}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              title={isAr ? 'تدوير لليسار' : 'Rotate left'}
            >
              <RotateCcw className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onChangeRotation(rotation + 15)}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              title={isAr ? 'تدوير لليمين' : 'Rotate right'}
            >
              <RotateCw className="w-3 h-3" />
            </button>
          </>
        )}

        {onTogglePin && (
          <button
            type="button"
            onClick={onTogglePin}
            className={`px-2 py-0.5 rounded-lg flex items-center gap-1 font-extrabold cursor-pointer transition-colors ${
              pinned
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/70 hover:bg-amber-100'
                : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-300/80 dark:border-indigo-700/70 hover:bg-indigo-100'
            }`}
            title={isAr ? (pinned ? 'فك التثبيت' : 'تثبيت على السبورة') : pinned ? 'Unpin' : 'Pin to board'}
          >
            {pinned ? (
              <>
                <PinOff className="w-3 h-3" />
                <span>{isAr ? 'فك التثبيت' : 'Unpin'}</span>
              </>
            ) : (
              <>
                <Pin className="w-3 h-3" />
                <span>{isAr ? 'تثبيت' : 'Pin'}</span>
              </>
            )}
          </button>
        )}

        {extraControls}

        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="px-2 py-0.5 rounded-lg flex items-center gap-1 font-extrabold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 cursor-pointer"
            title={isAr ? 'حذف' : 'Delete'}
          >
            <Trash2 className="w-3 h-3" />
            <span>{isAr ? 'حذف' : 'Delete'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
