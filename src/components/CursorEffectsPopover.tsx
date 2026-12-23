import React, { useMemo, useState } from 'react';
import { GripVertical, MousePointer2, Sparkles, Zap } from 'lucide-react';
import { CursorEffectMode } from '../types/whiteboard';
import { Language } from '../i18n';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import { soundEngine } from '../utils/soundEngine';
import {
  CURSOR_COLOR_PRESETS,
  CURSOR_EFFECT_CATEGORIES,
  CURSOR_EFFECTS_CATALOG,
  CursorEffectCategory,
} from '../data/cursorEffectsCatalog';

interface CursorEffectsPopoverProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  cursorMode: CursorEffectMode;
  setCursorMode: (mode: CursorEffectMode) => void;
  effectScale: number;
  setEffectScale: (scale: number) => void;
  effectColor: string;
  setEffectColor: (color: string) => void;
  turboMode: boolean;
  onDisableTurbo?: () => void;
}

export const CursorEffectsPopover: React.FC<CursorEffectsPopoverProps> = ({
  visible,
  onClose,
  language,
  cursorMode,
  setCursorMode,
  effectScale,
  setEffectScale,
  effectColor,
  setEffectColor,
  turboMode,
  onDisableTurbo,
}) => {
  const [category, setCategory] = useState<CursorEffectCategory>('all');
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'cursor_effects_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: isAr,
    minWidth: 300,
    minHeight: 200,
    maxWidthCap: 1024,
    visible,
  });

  const filteredEffects = useMemo(() => {
    if (category === 'all') return CURSOR_EFFECTS_CATALOG;
    return CURSOR_EFFECTS_CATALOG.filter((item) => item.category === category);
  }, [category]);

  if (!visible) return null;

  const activeItem = CURSOR_EFFECTS_CATALOG.find((c) => c.id === cursorMode);

  return (
    <div
      ref={panel.containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={panel.getFloatingStyle({ baseTransformX: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed bottom-20 left-1/2 w-[94vw] max-w-2xl ${
        panel.collapsed ? 'h-auto' : panel.size.height == null && !panel.maximized ? 'max-h-[80dvh]' : ''
      } flex flex-col rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-2 border-indigo-200 dark:border-indigo-800 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.35)] overflow-hidden animate-ui-pop`}
    >
      {/* Draggable Header */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.toggleMaximized}
        className="flex items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-indigo-50 via-sky-50 to-purple-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 border-b border-slate-200 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={isAr ? 'اسحب لتحريك النافذة (نقر مزدوج للتكبير)' : 'Drag to move (double-click to maximize)'}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <MousePointer2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">
              {isAr ? 'تأثيرات مؤشر الماوس والقلم' : 'Cursor & Pointer Effects'}
            </h3>
            {!panel.collapsed && (
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                {activeItem
                  ? `${activeItem.icon} ${isAr ? activeItem.labelAr : activeItem.labelEn}`
                  : isAr
                  ? '🖱️ المؤشر العادي (مُوقَف حالياً)'
                  : '🖱️ Standard Cursor (Off)'}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          {!panel.collapsed && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCursorMode('normal');
              }}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                cursorMode === 'normal'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:border-rose-400 hover:text-rose-600'
              }`}
            >
              🖱️ {isAr ? 'إيقاف' : 'Off'}
            </button>
          )}

          <PanelWindowControls
            collapsed={panel.collapsed}
            maximized={panel.maximized}
            isCustomized={panel.isCustomized}
            onToggleCollapse={panel.toggleCollapsed}
            onToggleMaximize={panel.toggleMaximized}
            onReset={panel.resetPanel}
            onClose={onClose}
            language={language}
            compact
          />
        </div>
      </div>

      {!panel.collapsed && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">

      {/* Turbo Mode Warning Banner (Non-blocking) */}
      {turboMode && cursorMode !== 'normal' && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-500 shrink-0" />
            {isAr
              ? 'وضع تسريع الأداء مُفعّل حالياً ويوقف مؤقتاً حركة المؤثرات.'
              : 'Turbo Mode is active and temporarily pauses visual cursor trails.'}
          </span>
          {onDisableTurbo && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onDisableTurbo();
              }}
              className="px-2.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[11px] whitespace-nowrap cursor-pointer"
            >
              {isAr ? 'تفعيل المؤثرات الآن' : 'Enable Effects Now'}
            </button>
          )}
        </div>
      )}

      {/* Category Filter Strip */}
      <div className="px-4 pt-3 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-slate-100 dark:border-slate-800">
        {CURSOR_EFFECT_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCategory(cat.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{isAr ? cat.labelAr : cat.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* Effects Grid */}
      <div className="p-4 flex-1 min-h-0 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {filteredEffects.map((item) => {
          const selected = cursorMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCursorMode(item.id);
              }}
              className={`p-3 rounded-2xl border-2 text-start flex items-start gap-2.5 transition-all active:scale-[0.98] cursor-pointer ${
                selected
                  ? 'bg-indigo-50/90 dark:bg-indigo-950/60 border-indigo-600 shadow-md ring-2 ring-indigo-500/25'
                  : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl shrink-0 border border-black/5 dark:border-white/10 shadow-sm"
                style={{ backgroundColor: `${item.accent}20` }}
              >
                {item.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-black text-slate-900 dark:text-slate-100 leading-snug">
                  {isAr ? item.labelAr : item.labelEn}
                </div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 leading-snug mt-0.5 line-clamp-2">
                  {isAr ? item.descAr : item.descEn}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Customization Footer: Size + Color */}
      <div className="px-4 py-3 bg-slate-50/90 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200 whitespace-nowrap">
            {isAr ? 'حجم التأثير:' : 'Effect Size:'}
          </span>
          <div className="flex items-center gap-1">
            {[
              { val: 0.75, ar: 'صغير', en: 'S' },
              { val: 1, ar: 'متوسط', en: 'M' },
              { val: 1.35, ar: 'كبير', en: 'L' },
            ].map((sz) => (
              <button
                key={sz.val}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setEffectScale(sz.val);
                }}
                className={`px-2 py-1 rounded-lg text-[11px] font-extrabold border transition-all cursor-pointer ${
                  Math.abs(effectScale - sz.val) < 0.05
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? sz.ar : sz.en}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200 whitespace-nowrap">
            {isAr ? 'اللون:' : 'Color:'}
          </span>
          {CURSOR_COLOR_PRESETS.map((cp) => {
            const active = effectColor === cp.id;
            return (
              <button
                key={cp.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setEffectColor(cp.id);
                }}
                title={isAr ? cp.labelAr : cp.labelEn}
                style={{ background: cp.swatch }}
                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                  active ? 'scale-110 border-slate-900 dark:border-white ring-2 ring-indigo-400' : 'border-white dark:border-slate-700'
                }`}
              />
            );
          })}
        </div>
      </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
