import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
} from 'lucide-react';
import { Language } from '../i18n';
import { PANEL_ALIGN_EVENT, PanelAlignMode, resetAllPanelLayouts } from '../utils/floatingPanelStore';
import { soundEngine } from '../utils/soundEngine';

interface PanelWindowControlsProps {
  collapsed: boolean;
  maximized?: boolean;
  isCustomized?: boolean;
  onToggleCollapse: () => void;
  onToggleMaximize?: () => void;
  onReset?: () => void;
  onClose?: () => void;
  onAlign?: (align: PanelAlignMode) => void;
  showAlignControls?: boolean;
  language: Language;
  tone?: 'default' | 'inverted';
  disabledClose?: boolean;
  compact?: boolean;
}

/**
 * Standard floating window control buttons:
 * - Collapse / Expand (Minimize to header bar only)
 * - Maximize / Restore Default Size (plus quick reset if custom-resized/moved)
 * - Close
 */
export const PanelWindowControls: React.FC<PanelWindowControlsProps> = ({
  collapsed,
  maximized = false,
  isCustomized = false,
  onToggleCollapse,
  onToggleMaximize,
  onReset,
  onClose,
  onAlign,
  showAlignControls = true,
  language,
  tone = 'default',
  disabledClose = false,
  compact = false,
}) => {
  const isAr = language === 'ar';
  const btnSize = compact ? 'w-6 h-6 sm:w-7 sm:h-7 rounded-lg' : 'w-7 h-7 sm:w-8 sm:h-8 rounded-xl';
  const iconSize = compact ? 'w-3 h-3 sm:w-3.5 sm:h-3.5' : 'w-3.5 h-3.5 sm:w-4 sm:h-4';

  const neutralCls =
    tone === 'inverted'
      ? 'hover:bg-white/20 text-white/95'
      : 'hover:bg-slate-200/80 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300';

  const dividerCls = tone === 'inverted' ? 'bg-white/25' : 'bg-slate-300/80 dark:bg-slate-700';

  const closeCls =
    tone === 'inverted'
      ? 'hover:bg-rose-500/80 text-white'
      : 'hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-500';

  const triggerAlign = (e: React.MouseEvent<HTMLButtonElement>, align: PanelAlignMode) => {
    soundEngine.playClick();
    if (onAlign) {
      onAlign(align);
      return;
    }
    const host = e.currentTarget.closest('[data-floating-panel-id]');
    const panelId = host?.getAttribute('data-floating-panel-id');
    if (panelId && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(PANEL_ALIGN_EVENT, { detail: { panelId, align } }));
    }
  };

  return (
    <div
      data-no-drag="true"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="flex items-center gap-0.5 sm:gap-1 shrink-0"
    >
      {showAlignControls && !maximized && (
        <>
          <div className="flex items-center gap-0.5 shrink-0" dir="ltr">
            <button
              type="button"
              onClick={(e) => triggerAlign(e, 'left')}
              className={`${btnSize} flex items-center justify-center transition-colors cursor-pointer ${neutralCls}`}
              title={isAr ? 'محاذاة لليسار' : 'Align Left'}
              aria-label={isAr ? 'محاذاة لليسار' : 'Align Left'}
            >
              <AlignLeft className={iconSize} />
            </button>
            <button
              type="button"
              onClick={(e) => triggerAlign(e, 'center')}
              className={`${btnSize} flex items-center justify-center transition-colors cursor-pointer ${neutralCls}`}
              title={isAr ? 'توسيط النافذة' : 'Center Panel'}
              aria-label={isAr ? 'توسيط النافذة' : 'Center Panel'}
            >
              <AlignCenter className={iconSize} />
            </button>
            <button
              type="button"
              onClick={(e) => triggerAlign(e, 'right')}
              className={`${btnSize} flex items-center justify-center transition-colors cursor-pointer ${neutralCls}`}
              title={isAr ? 'محاذاة لليمين' : 'Align Right'}
              aria-label={isAr ? 'محاذاة لليمين' : 'Align Right'}
            >
              <AlignRight className={iconSize} />
            </button>
          </div>
          <span className={`hidden sm:inline-block w-px h-4 mx-0.5 shrink-0 ${dividerCls}`} aria-hidden="true" />
        </>
      )}

      {onReset && isCustomized && !maximized && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onReset();
          }}
          className={`${btnSize} flex items-center justify-center transition-colors cursor-pointer ${neutralCls}`}
          title={isAr ? 'إعادة الحجم والموقع الافتراضي' : 'Reset Default Size & Position'}
          aria-label={isAr ? 'إعادة الحجم والموقع الافتراضي' : 'Reset Default Size & Position'}
        >
          <RotateCcw className={iconSize} />
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onToggleCollapse();
        }}
        className={`${btnSize} flex items-center justify-center transition-colors cursor-pointer ${neutralCls}`}
        title={
          collapsed
            ? isAr
              ? 'توسيع القائمة'
              : 'Expand Panel'
            : isAr
            ? 'تصغير / طي القائمة'
            : 'Collapse / Minimize'
        }
        aria-label={collapsed ? (isAr ? 'توسيع القائمة' : 'Expand Panel') : isAr ? 'تصغير القائمة' : 'Collapse Panel'}
      >
        {collapsed ? <ChevronDown className={iconSize} /> : <ChevronUp className={iconSize} />}
      </button>

      {onToggleMaximize && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onToggleMaximize();
          }}
          className={`${btnSize} flex items-center justify-center transition-colors cursor-pointer ${neutralCls}`}
          title={
            maximized
              ? isAr
                ? 'استعادة الحجم الافتراضي'
                : 'Restore Default Size'
              : isAr
              ? 'تكبير القائمة'
              : 'Maximize Panel'
          }
          aria-label={maximized ? (isAr ? 'استعادة الحجم الافتراضي' : 'Restore Size') : isAr ? 'تكبير' : 'Maximize'}
        >
          {maximized ? <Minimize2 className={iconSize} /> : <Maximize2 className={iconSize} />}
        </button>
      )}

      {onClose && (
        <button
          type="button"
          disabled={disabledClose}
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className={`${btnSize} flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 ${closeCls}`}
          title={isAr ? 'إغلاق' : 'Close'}
          aria-label={isAr ? 'إغلاق' : 'Close'}
        >
          <X className={iconSize} />
        </button>
      )}
    </div>
  );
};

interface PanelResizeHandleProps {
  onPointerDown: (e: React.PointerEvent, dir?: 'right' | 'left') => void;
  rtl?: boolean;
  language?: Language;
}

/**
 * Tactile corner resize grip for floating panels & modals (touch & mouse friendly).
 */
export const PanelResizeHandle: React.FC<PanelResizeHandleProps> = ({
  onPointerDown,
  rtl = false,
  language = 'ar',
}) => {
  const isAr = language === 'ar';
  return (
    <div
      data-no-drag="true"
      onPointerDown={(e) => onPointerDown(e, rtl ? 'left' : 'right')}
      className={`absolute bottom-0 end-0 w-9 h-9 sm:w-7 sm:h-7 flex items-end justify-end p-1.5 z-20 touch-none select-none opacity-70 hover:opacity-100 transition-opacity ${
        rtl ? 'cursor-nesw-resize' : 'cursor-nwse-resize'
      }`}
      title={isAr ? 'اسحب لتكبير أو تصغير حجم القائمة' : 'Drag corner to resize panel'}
      aria-label={isAr ? 'تغيير الحجم' : 'Resize panel'}
    >
      <svg
        viewBox="0 0 16 16"
        className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 ${rtl ? 'scale-x-[-1]' : ''}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M14 5L5 14" />
        <path d="M14 10L10 14" />
      </svg>
    </div>
  );
};

interface ResetPanelsButtonProps {
  language: Language;
  onResetComplete?: () => void;
  compact?: boolean;
}

/**
 * Global one-click button to restore all floating panels, toolbars, and modals
 * back to their default positions and sizes.
 */
export const ResetPanelsButton: React.FC<ResetPanelsButtonProps> = ({
  language,
  onResetComplete,
  compact = false,
}) => {
  const isAr = language === 'ar';
  return (
    <button
      type="button"
      onClick={() => {
        soundEngine.playClick();
        resetAllPanelLayouts();
        onResetComplete?.();
      }}
      className={`${
        compact ? 'p-1.5 sm:px-2 sm:py-1.5' : 'px-2.5 py-1.5'
      } rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer`}
      title={
        isAr
          ? 'إعادة ترتيب القوائم وإرجاع جميع النوافذ لمواقعها وأحجامها الافتراضية'
          : 'Reset Panels — Restore all floating windows and toolbars to defaults'
      }
    >
      <LayoutGrid className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
      <span className="hidden xl:inline">{isAr ? 'إعادة ترتيب القوائم' : 'Reset Panels'}</span>
    </button>
  );
};
