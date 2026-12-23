import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, Search, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  CELEBRATION_EFFECT_OPTIONS,
  CelebrationEffectId,
  EFFECT_CATEGORIES,
  EffectCategoryId,
  getCelebrationEffectMeta,
  ThreeEffectQuality,
} from '../data/celebrationEffects';
import { InteractiveThemeDef, ThemeModePalette } from '../data/interactiveThemes';
import { Language } from '../i18n';

interface CelebrationPickerPopoverProps {
  visible: boolean;
  onClose: () => void;
  onSelectEffect: (id: CelebrationEffectId) => void;
  lastSelectedEffect: CelebrationEffectId;
  language: Language;
  darkMode: boolean;
  activeTheme: InteractiveThemeDef;
  themePalette: ThemeModePalette;
  anchorButtonRef: React.RefObject<HTMLButtonElement | null>;
  effectsMuted: boolean;
  onToggleEffectsMuted: () => void;
  effectsQuality: ThreeEffectQuality;
  onChangeEffectsQuality: (q: ThreeEffectQuality) => void;
}

const QUALITY_OPTIONS: ReadonlyArray<{ id: ThreeEffectQuality; ar: string; en: string }> = [
  { id: 'high', ar: 'عالية', en: 'High' },
  { id: 'balanced', ar: 'متوازنة', en: 'Balanced' },
  { id: 'low', ar: 'خفيفة للموبايل', en: 'Mobile Lite' },
];

export const CelebrationPickerPopover: React.FC<CelebrationPickerPopoverProps> = ({
  visible,
  onClose,
  onSelectEffect,
  lastSelectedEffect,
  language,
  darkMode,
  activeTheme,
  themePalette,
  anchorButtonRef,
  effectsMuted,
  onToggleEffectsMuted,
  effectsQuality,
  onChangeEffectsQuality,
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<EffectCategoryId>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!visible) return;

    const handlePointerDownOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (anchorButtonRef.current?.contains(target)) return;
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible, onClose, anchorButtonRef]);

  const filteredEffects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CELEBRATION_EFFECT_OPTIONS.filter((fx) => {
      if (category !== 'all' && fx.category !== category) return false;
      if (!q) return true;
      return (
        fx.ar.toLowerCase().includes(q) ||
        fx.en.toLowerCase().includes(q) ||
        fx.id.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  if (!visible) return null;

  const isAr = language === 'ar';
  const lastMeta = getCelebrationEffectMeta(lastSelectedEffect);

  // Compute safe horizontal anchor near the circular 🎉 button inside <main>
  let leftPx: number | undefined;
  let bottomPx = 68;
  if (typeof window !== 'undefined' && anchorButtonRef.current) {
    const btnRect = anchorButtonRef.current.getBoundingClientRect();
    const mainEl = anchorButtonRef.current.closest('main');
    const mainRect = mainEl?.getBoundingClientRect();
    if (mainRect) {
      const popWidth = Math.min(390, mainRect.width - 16);
      const btnCenter = btnRect.left - mainRect.left + btnRect.width / 2;
      const desiredLeft = btnCenter - popWidth / 2;
      leftPx = Math.max(8, Math.min(mainRect.width - popWidth - 8, desiredLeft));
      bottomPx = Math.max(60, mainRect.bottom - btnRect.top + 10);
    }
  }

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={isAr ? 'اختيار مؤثر تشجيعي 3D' : 'Choose 3D Celebration Effect'}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        left: leftPx !== undefined ? `${leftPx}px` : undefined,
        bottom: `${bottomPx}px`,
        backgroundColor: themePalette.surfaceSolid,
        borderColor: themePalette.borderColor,
        color: themePalette.textPrimary,
      }}
      className={`animate-ui-pop absolute ${leftPx === undefined ? 'end-3' : ''} z-[60] w-[390px] max-w-[calc(100vw-16px)] max-h-[82dvh] flex flex-col ${activeTheme.uiRadiusClass} backdrop-blur-2xl border-2 shadow-[0_22px_55px_-12px_rgba(15,23,42,0.34)] p-3`}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between gap-2 pb-2 mb-2 border-b shrink-0"
        style={{ borderColor: themePalette.borderColor }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-sm shadow-xs"
            style={{
              background: themePalette.toolbarActiveGrad,
              color: themePalette.accentForeground,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black truncate">
              {isAr ? 'مؤثرات التشجيع 3D (50 مؤثر)' : '3D Celebration Effects (50)'}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-xl hover:bg-rose-500/15 text-rose-500 shrink-0 cursor-pointer transition-colors"
          aria-label={isAr ? 'إغلاق' : 'Close'}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 1-Click Quick Replay Last Selected Effect (Preserved Verbatim) */}
      <button
        type="button"
        onClick={() => {
          onSelectEffect(lastMeta.id);
          onClose();
        }}
        style={{
          backgroundColor: darkMode ? lastMeta.softBgDark : lastMeta.softBgLight,
          borderColor: lastMeta.borderTint,
        }}
        className="w-full mb-2 px-2.5 py-2 rounded-2xl border-2 flex items-center justify-between gap-2 text-xs font-black transition-all hover:brightness-98 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0"
      >
        <span className="flex items-center gap-2 min-w-0">
          <RotateCcw className="w-3.5 h-3.5 shrink-0" style={{ color: lastMeta.accent }} />
          <span className="whitespace-nowrap opacity-75">
            {isAr ? 'إعادة الأخير:' : 'Replay Last:'}
          </span>
          <span className="text-base leading-none shrink-0">{lastMeta.emoji}</span>
          <span className="truncate" style={{ color: darkMode ? '#F8FAFC' : lastMeta.accent }}>
            {isAr ? lastMeta.ar : lastMeta.en}
          </span>
        </span>
        <span
          className="px-2 py-0.5 rounded-xl text-[10px] font-extrabold text-white shrink-0 whitespace-nowrap"
          style={{ backgroundColor: lastMeta.accent }}
        >
          {isAr ? 'تشغيل' : 'Play'}
        </span>
      </button>

      {/* Independent Effects Audio Mute + 3D Quality Selector */}
      <div
        className="flex flex-wrap items-center justify-between gap-1.5 mb-2 p-1.5 rounded-xl border shrink-0"
        style={{
          borderColor: themePalette.borderColor,
          backgroundColor: darkMode ? 'rgba(15, 23, 42, 0.55)' : 'rgba(241, 245, 249, 0.85)',
        }}
      >
        <button
          type="button"
          onClick={onToggleEffectsMuted}
          title={
            isAr
              ? 'كتم/تشغيل صوت التأثيرات فقط (مستقل عن الميكروفون ومشاركة الشاشة)'
              : 'Mute/Unmute effects audio only (independent from mic & screen share)'
          }
          className={`px-2 py-1 rounded-lg text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition-colors border ${
            effectsMuted
              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-400/60'
              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/60'
          }`}
        >
          {effectsMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span>
            {effectsMuted
              ? isAr
                ? 'صوت التأثيرات: مكتوم'
                : 'SFX: Muted'
              : isAr
              ? 'صوت التأثيرات'
              : 'SFX On'}
          </span>
        </button>

        <div
          className="flex items-center gap-0.5 p-0.5 rounded-lg bg-black/5 dark:bg-white/10"
          role="group"
          aria-label={isAr ? 'جودة التأثيرات ثلاثية الأبعاد' : '3D Effects Quality'}
        >
          {QUALITY_OPTIONS.map((opt) => {
            const active = effectsQuality === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeEffectsQuality(opt.id)}
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-900 shadow-2xs text-sky-600 dark:text-sky-300'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Box */}
      <div className="relative mb-2 shrink-0">
        <Search className="w-3.5 h-3.5 opacity-55 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isAr ? 'ابحث بين الـ 50 مؤثراً...' : 'Search 50 effects...'}
          className="w-full ps-8 pe-3 py-1.5 text-[11px] font-bold rounded-xl border outline-none transition-colors"
          style={{
            borderColor: themePalette.borderColor,
            backgroundColor: darkMode ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255,255,255,0.9)',
            color: themePalette.textPrimary,
          }}
        />
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1.5 mb-1.5 shrink-0 no-scrollbar">
        {EFFECT_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-2 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap flex items-center gap-1 border cursor-pointer transition-all shrink-0 ${
                active
                  ? 'border-sky-500 bg-sky-500 text-white shadow-2xs'
                  : 'border-slate-300/70 dark:border-slate-700 hover:border-sky-400/70 opacity-85 hover:opacity-100'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{isAr ? cat.ar : cat.en}</span>
            </button>
          );
        })}
      </div>

      {/* All 50 3D Celebration Effects Grid */}
      <div className="grid grid-cols-2 gap-1.5 overflow-y-auto pe-0.5 flex-1 min-h-0 max-h-[44dvh]">
        {filteredEffects.map((fx) => {
          const isLast = fx.id === lastSelectedEffect;
          return (
            <button
              key={fx.id}
              type="button"
              onClick={() => {
                onSelectEffect(fx.id);
                onClose();
              }}
              style={{
                backgroundColor: isLast
                  ? darkMode
                    ? fx.softBgDark
                    : fx.softBgLight
                  : darkMode
                  ? 'rgba(30, 41, 59, 0.7)'
                  : 'rgba(248, 250, 252, 0.92)',
                borderColor: isLast ? fx.borderTint : themePalette.borderColor,
              }}
              className={`group relative px-2 py-1.5 rounded-2xl border transition-all flex items-center gap-2 text-start hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                isLast ? 'ring-2 ring-offset-0 shadow-sm' : 'hover:shadow-xs'
              }`}
              title={isAr ? fx.ar : fx.en}
            >
              <span
                className="relative w-7 h-7 rounded-xl flex items-center justify-center text-base leading-none shrink-0 transition-transform group-hover:scale-110"
                style={{
                  backgroundColor: darkMode ? fx.softBgDark : fx.softBgLight,
                  border: `1px solid ${fx.borderTint}`,
                }}
              >
                {fx.emoji}
                <span
                  className="absolute -top-1.5 -start-1.5 min-w-[15px] h-[15px] px-0.5 rounded-full text-[8px] font-black leading-[15px] text-center text-white shadow-2xs"
                  style={{ backgroundColor: fx.accent }}
                >
                  {fx.refNum}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-extrabold truncate leading-tight">
                  {isAr ? fx.ar : fx.en}
                </span>
              </span>
              {isLast && (
                <span
                  className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: fx.accent }}
                  title={isAr ? 'آخر تأثير مختار' : 'Last selected'}
                >
                  <Check className="w-2.5 h-2.5" strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
        {filteredEffects.length === 0 && (
          <div className="col-span-2 py-6 text-center text-xs font-bold opacity-65">
            {isAr ? 'لا توجد مؤثرات مطابقة للبحث' : 'No matching effects found'}
          </div>
        )}
      </div>
    </div>
  );
};

