import React from 'react';
import { Keyboard, MessageCircle, ArrowRight, ArrowLeft, GripVertical } from 'lucide-react';
import { BackgroundLayout } from '../types/whiteboard';
import { Language, TRANSLATIONS } from '../i18n';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';

interface ShortcutsModalProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ visible, onClose, language }) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'shortcuts_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 300,
    minHeight: 200,
    maxWidthCap: 680,
    visible,
  });
  if (!visible) return null;
  const t = TRANSLATIONS[language];

  const items = [
    ['V', t.select],
    ['H / Space+Drag', t.hand],
    ['P', t.pen],
    ['E', t.objectEraser],
    ['L', t.line],
    ['A', t.arrow],
    ['R', t.rectangle],
    ['C', t.circle],
    ['T', t.text],
    ['K', t.laser],
    ['S', t.spotlight],
    ['G', t.magnifier],
    ['N', t.timer],
    ['Delete', t.deleteSelected],
    ['Home', t.resetView],
    ['Ctrl + Z', t.undo],
    ['Ctrl + Y', t.redo],
    ['Ctrl + V', t.pasteHint],
  ];

  return (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[94vw] max-w-lg flex flex-col rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.35)] overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[90dvh]'
      }`}
    >
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Keyboard className="w-4 h-4" />
          </div>
          <span className="truncate">{t.shortcuts}</span>
        </div>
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

      {!panel.collapsed && (
        <div className="flex-1 min-h-0 p-4 sm:p-5 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {items.map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/50 text-xs"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-200">{label}</span>
                <kbd
                  dir="ltr"
                  className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300/80 dark:border-slate-600 shadow-2xs font-mono-num font-bold text-sky-700 dark:text-sky-300"
                >
                  {key}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};

interface WelcomeCardProps {
  visible: boolean;
  onDismiss: () => void;
  onSelectTemplate: (layout: BackgroundLayout) => void;
  language: Language;
}

const TemplateMiniPreview: React.FC<{ id: BackgroundLayout }> = ({ id }) => {
  if (id === 'ruled') {
    return (
      <svg viewBox="0 0 80 44" className="w-full h-11 rounded-lg bg-amber-50/50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
        <line x1="0" y1="12" x2="80" y2="12" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="0" y1="22" x2="80" y2="22" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="0" y1="32" x2="80" y2="32" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="16" y1="0" x2="16" y2="44" stroke="#F43F5E" strokeOpacity="0.4" strokeWidth="1" />
      </svg>
    );
  }
  if (id === 'grid') {
    return (
      <svg viewBox="0 0 80 44" className="w-full h-11 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
        {[16, 32, 48, 64].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="44" stroke="#64748B" strokeOpacity="0.25" strokeWidth="1" />
        ))}
        {[11, 22, 33].map((y) => (
          <line key={y} x1="0" y1={y} x2="80" y2={y} stroke="#64748B" strokeOpacity="0.25" strokeWidth="1" />
        ))}
      </svg>
    );
  }
  if (id === 'doubleLines') {
    return (
      <svg viewBox="0 0 80 44" className="w-full h-11 rounded-lg bg-sky-50/40 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
        <line x1="0" y1="12" x2="80" y2="12" stroke="#0284C7" strokeOpacity="0.6" strokeWidth="1.1" />
        <line x1="0" y1="18" x2="80" y2="18" stroke="#64748B" strokeOpacity="0.45" strokeDasharray="3 2.5" strokeWidth="0.9" />
        <line x1="0" y1="24" x2="80" y2="24" stroke="#0284C7" strokeOpacity="0.6" strokeWidth="1.1" />
        <line x1="0" y1="34" x2="80" y2="34" stroke="#0284C7" strokeOpacity="0.4" strokeWidth="1" />
      </svg>
    );
  }
  if (id === 'coordinate') {
    return (
      <svg viewBox="0 0 80 44" className="w-full h-11 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
        <line x1="0" y1="22" x2="80" y2="22" stroke="#0284C7" strokeWidth="1.4" />
        <line x1="40" y1="0" x2="40" y2="44" stroke="#0284C7" strokeWidth="1.4" />
        <path d="M 14 36 Q 40 4 66 12" fill="none" stroke="#10B981" strokeWidth="1.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 44" className="w-full h-11 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
      <path d="M 18 28 C 28 14, 44 30, 62 16" fill="none" stroke="#0EA5E9" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="62" cy="16" r="2.5" fill="#F59E0B" />
    </svg>
  );
};

export const WelcomeCard: React.FC<WelcomeCardProps> = ({
  visible,
  onDismiss,
  onSelectTemplate,
  language,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'welcome_card_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 320,
    minHeight: 260,
    maxWidthCap: 820,
    visible,
  });
  if (!visible) return null;
  const t = TRANSLATIONS[language];

  const templates: Array<{ id: BackgroundLayout; label: string }> = [
    { id: 'blank', label: t.blankBoard },
    { id: 'ruled', label: t.ruledBoard },
    { id: 'doubleLines', label: t.layoutDouble },
    { id: 'grid', label: t.gridBoard },
    { id: 'coordinate', label: t.coordBoard },
  ];

  return (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[94vw] max-w-2xl flex flex-col rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-700/80 shadow-[0_28px_70px_-18px_rgba(2,132,199,0.28)] overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[90dvh]'
      }`}
    >
      {/* Modern Studio Accent Draggable Header Band */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="relative px-4 pt-3.5 pb-4 sm:px-6 bg-gradient-to-br from-sky-50 via-indigo-50/70 to-amber-50/50 dark:from-slate-800/90 dark:via-sky-950/50 dark:to-indigo-950/40 border-b border-slate-200/70 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-700 dark:text-sky-300 truncate">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">سبورة RHS school للمدربة رضوى الشافعي</span>
          </div>
          <PanelWindowControls
            collapsed={panel.collapsed}
            maximized={panel.maximized}
            isCustomized={panel.isCustomized}
            onToggleCollapse={panel.toggleCollapsed}
            onToggleMaximize={panel.toggleMaximized}
            onReset={panel.resetPanel}
            onClose={onDismiss}
            language={language}
            compact
          />
        </div>

        {!panel.collapsed && (
          <div className="text-center">
            <div className="mx-auto mb-2.5 w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/25 flex items-center justify-center">
              <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="22" height="15" rx="3" />
                <path d="M9 24l5-5 5 5" />
                <path d="M8 12c2.5-3 5.5 1 8-2.5l3-1" />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug text-balance">
              {t.welcomeTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
              {t.welcomeSubtitle}
            </p>
          </div>
        )}
      </div>

      {/* Interactive Content Body */}
      {!panel.collapsed && (
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5 text-center">
          {/* Quick Layout Presets with Live Visual Thumbnails */}
          <div>
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2.5">{t.quickTemplates}</div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {templates.map((tpl, idx) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    onSelectTemplate(tpl.id);
                    onDismiss();
                  }}
                  className={`group p-2 rounded-2xl bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 hover:border-sky-500 hover:bg-sky-50/60 dark:hover:bg-sky-950/30 hover:-translate-y-0.5 transition-all text-center shadow-2xs ${
                    idx === templates.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <TemplateMiniPreview id={tpl.id} />
                  <span className="mt-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-300 truncate">
                    {tpl.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Direct WhatsApp Links */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <a
              href="https://wa.me/201154748626"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
              dir="ltr"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>+201154748626</span>
            </a>
            <a
              href="https://wa.me/201102525183"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
              dir="ltr"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>+201102525183</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 active:scale-[0.99] text-white font-extrabold text-sm shadow-lg shadow-sky-600/25 flex items-center justify-center gap-2 transition-all"
          >
            <span>{t.startTeaching}</span>
            {language === 'ar' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
