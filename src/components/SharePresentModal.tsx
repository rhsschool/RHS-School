import React from 'react';
import {
  CheckCircle2,
  Columns2,
  Monitor,
  PictureInPicture2,
  Presentation,
  Video,
  Volume2,
  GripVertical,
} from 'lucide-react';
import { Language } from '../i18n';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';

interface SharePresentModalProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  pdfOpen: boolean;
  pdfMode: 'split' | 'floating';
  onOpenPdfMode: (mode: 'split' | 'floating') => void;
  onOpenRecorder?: () => void;
}

export const SharePresentModal: React.FC<SharePresentModalProps> = ({
  visible,
  onClose,
  language,
  pdfOpen,
  pdfMode,
  onOpenPdfMode,
  onOpenRecorder,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'share_present_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 320,
    minHeight: 240,
    maxWidthCap: 680,
    visible,
  });
  if (!visible) return null;

  return (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[94vw] max-w-[95vw] sm:max-w-lg flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[85vh]'
      }`}
    >
      {/* Header */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-sky-600 to-indigo-600 text-white flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 opacity-80 shrink-0" />
          <Presentation className="w-5 h-5 shrink-0" />
          <h3 className="text-sm sm:text-base font-black truncate">
            {isAr ? 'مشاركة العرض مع الطلاب (Meet / Zoom)' : 'Share & Present View Guide'}
          </h3>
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
          tone="inverted"
          compact
        />
      </div>

      {!panel.collapsed && (
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4 text-sm">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {isAr
              ? 'ليظهر للطلاب كل من السبورة التفاعلية ومرافق الـ PDF معاً في نفس اللحظة وبأعلى وضوح أثناء الحصة المباشرة:'
              : 'Show both your interactive whiteboard and the live PDF window together seamlessly during live classes:'}
          </p>

          {/* Recommended Option: Share Browser Tab */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-black text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {isAr
                  ? 'الطريقة الأفضل: مشاركة «تبويب المتصفح» (Google Meet / Zoom / Teams)'
                  : 'Best Option: Share "Browser Tab" (Google Meet / Zoom / Teams)'}
              </span>
            </div>
            <ol className="text-xs text-slate-700 dark:text-slate-200 space-y-1.5 ps-4 list-decimal leading-relaxed font-medium">
              <li>
                {isAr
                  ? 'افتحي «مرافق PDF» بالوضع الجانبي (Split) أو النافذة العائمة (PiP) داخل هذه الصفحة.'
                  : 'Open the PDF Companion in Side-by-Side Split View or Floating PiP inside this tab.'}
              </li>
              <li>
                {isAr
                  ? 'في Google Meet اضغطي «مشاركة الآن ← علامة تبويب Chrome»، أو في Zoom اختاري نافذة المتصفح مع تفعيل مشاركة الصوت (Share Sound).'
                  : 'In Google Meet choose Present Now → Chrome Tab (or in Zoom select this browser window + Share Sound).'}
              </li>
              <li>
                {isAr
                  ? 'سيشاهد الطلاب السبورة وملف الـ PDF معاً دون إظهار بقية برامج جهازك!'
                  : 'Students see both the whiteboard and your live PDF together while keeping other desktop windows private!'}
              </li>
            </ol>
          </div>

          {/* Alternative Option: Entire Screen */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-slate-100">
              <Monitor className="w-4 h-4 text-sky-600 shrink-0" />
              <span>
                {isAr ? 'بديل: مشاركة «النافذة أو الشاشة بالكامل»' : 'Alternative: Share Window or Entire Screen'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isAr
                ? 'استخدمي مشاركة الشاشة بالكامل إذا أردتِ التنقل بين السبورة وتطبيقات أخرى خارج المتصفح.'
                : 'Choose Entire Screen if you also switch to desktop apps outside the browser.'}
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 pt-0.5">
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isAr
                  ? 'تلميح: فعّلي «مشاركة صوت التبويب» ليسمع الطلاب أصوات الأختام والألعاب بوضوح.'
                  : 'Tip: Enable "Share tab audio" so students hear chimes, stamps, and game audio.'}
              </span>
            </div>
          </div>

          {/* Quick Layout Switchers */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              {isAr ? 'تجهيز وضع العرض السريع الآن:' : 'Quick Layout Switchers:'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onOpenPdfMode('split');
                  onClose();
                }}
                className={`px-3 py-2.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-colors ${
                  pdfOpen && pdfMode === 'split'
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800 hover:bg-sky-100'
                }`}
              >
                <Columns2 className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'العرض الجانبي (سبورة + PDF)' : 'Side-by-Side Split View'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenPdfMode('floating');
                  onClose();
                }}
                className={`px-3 py-2.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-colors ${
                  pdfOpen && pdfMode === 'floating'
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100'
                }`}
              >
                <PictureInPicture2 className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'نافذة PDF عائمة (PiP)' : 'Floating PiP Window'}</span>
              </button>
            </div>

            {onOpenRecorder && (
              <button
                type="button"
                onClick={() => {
                  onOpenRecorder();
                  onClose();
                }}
                className="w-full px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-extrabold flex items-center justify-center gap-2 transition-colors"
              >
                <Video className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'فتح مسجل الحصة (فيديو + صوت)' : 'Open Lesson Screen Recorder'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
