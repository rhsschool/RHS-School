import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Info,
  Monitor,
  RefreshCw,
  ShieldAlert,
  GripVertical,
} from 'lucide-react';
import { Language } from '../i18n';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';

export type ScreenOverlayModalReason = 'policy-blocked' | 'unsupported' | 'error' | 'switch';

interface ScreenOverlayModalProps {
  visible: boolean;
  reason: ScreenOverlayModalReason;
  language: Language;
  onClose: () => void;
  onRetryLive: () => void;
  onSelectBackdropFile: (file: File) => void;
  onSelectWebUrl: (url: string) => boolean;
}

export const ScreenOverlayModal: React.FC<ScreenOverlayModalProps> = ({
  visible,
  reason,
  language,
  onClose,
  onRetryLive,
  onSelectBackdropFile,
  onSelectWebUrl,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'screen_overlay_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 320,
    minHeight: 240,
    maxWidthCap: 680,
    visible,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const [webUrl, setWebUrl] = useState('');
  const [urlError, setUrlError] = useState(false);

  if (!visible) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyUrl = () => {
    if (!currentUrl || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(currentUrl)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  const handleWebSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onSelectWebUrl(webUrl);
    if (!ok) {
      setUrlError(true);
    } else {
      setUrlError(false);
      setWebUrl('');
    }
  };

  const title =
    reason === 'switch'
      ? isAr
        ? 'تبديل مصدر العرض في الخلفية'
        : 'Switch Overlay Source'
      : isAr
      ? 'وضع التراكب وعرض سطح المكتب'
      : 'Desktop & Overlay Mode';

  const reasonText =
    reason === 'switch'
      ? isAr
        ? 'اختاري نافذة أو شاشة جديدة عبر المتصفح، أو اعرضي ملف صورة/فيديو أو صفحة ويب تفاعلية للكتابة والتوضيح فوقها مباشرة.'
        : 'Pick another screen/window via browser capture, or display an image, video, or interactive webpage as your transparent board backdrop.'
      : reason === 'policy-blocked'
      ? isAr
        ? 'متصفح المعاينة المدمج (iframe) يمنع مشاركة الشاشة المباشرة حالياً لقيود الأمان. افتحي السبورة في تبويب متصفح مستقل لمشاركة سطح المكتب مباشرة، أو استخدمي لقطة شاشة / فيديو / صفحة ويب كخلفية تفاعلية الآن.'
        : 'This embedded preview iframe blocks live screen capture due to browser Permissions Policy. Open the board in a standalone tab for live screen sharing, or load a screenshot, video, or web page backdrop right now.'
      : reason === 'unsupported'
      ? isAr
        ? 'المتصفح الحالي (غالباً متصفح الجوال) لا يدعم مشاركة سطح المكتب المباشرة. يمكنك فتح السبورة على كمبيوتر في تبويب مستقل، أو عرض لقطة شاشة / فيديو / موقع في الخلفية للرسم فوقه فوراً.'
        : 'This browser (common on mobile) does not support live getDisplayMedia screen sharing. Open on a desktop tab or use a screenshot, video, or webpage backdrop right now.'
      : isAr
      ? 'تعذر بدء البث المباشر للشاشة. تأكدي من إذن المتصفح أو اختاري إحدى طرق العرض البديلة أدناه.'
      : 'Could not start live screen sharing. Check browser permissions or choose an alternative backdrop below.';

  return (
    <div
      ref={panel.containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[94vw] max-w-[95vw] sm:max-w-lg flex flex-col rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-slate-800 dark:text-slate-100 animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[85vh]'
      }`}
    >
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-sky-50/90 dark:bg-sky-950/40 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="w-9 h-9 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Monitor className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold truncate">{title}</h3>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              {isAr
                ? 'خلفية شفافة مع إبقاء جميع أدوات السبورة في المقدمة'
                : 'Transparent board overlay with all teaching tools on top'}
            </p>
          </div>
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
        <div className="flex-1 min-h-0 p-4 space-y-3 text-xs overflow-y-auto">
          <div
            className={`flex items-start gap-2.5 p-3 rounded-2xl border ${
              reason === 'switch'
                ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/70 text-sky-900 dark:text-sky-100'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-100'
            }`}
          >
            {reason === 'switch' ? (
              <Info className="w-4.5 h-4.5 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" />
            ) : (
              <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            )}
            <p className="leading-relaxed font-semibold">{reasonText}</p>
          </div>

          {/* Primary Live Screen Capture Button */}
          <button
            type="button"
            onClick={onRetryLive}
            className="w-full px-4 py-3 rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 hover:brightness-105 text-white font-extrabold flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span>
              {reason === 'switch'
                ? isAr
                  ? 'مشاركة شاشة / نافذة / تبويب آخر (Screen Capture)'
                  : 'Capture Another Screen / Window / Tab'
                : isAr
                ? 'محاولة مشاركة الشاشة / النافذة المباشرة'
                : 'Try Live Screen / Window Capture'}
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) {
                onSelectBackdropFile(file);
              }
            }}
          />

          {/* Option 2: Screenshot / Image / Video Backdrop */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full px-4 py-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200 font-extrabold flex items-center justify-center gap-2 transition-colors"
          >
            <ImageIcon className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? 'عرض صورة / لقطة شاشة / فيديو في الخلفية'
                : 'Use Screenshot / Image / Video Backdrop'}
            </span>
          </button>

          {/* Option 3: Interactive Web Page Backdrop */}
          <form onSubmit={handleWebSubmit} className="space-y-1.5 pt-1">
            <label className="block text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
              {isAr
                ? 'أو عرض صفحة ويب تفاعلية في الخلفية (تصفّح + رسم فوقها):'
                : 'Or show an interactive webpage backdrop (browse + draw on top):'}
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Globe className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="text"
                  dir="ltr"
                  value={webUrl}
                  onChange={(e) => {
                    setWebUrl(e.target.value);
                    if (urlError) setUrlError(false);
                  }}
                  placeholder="https://phet.colorado.edu/..."
                  className={`w-full ps-9 pe-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-800 text-xs font-semibold outline-none focus:ring-2 focus:ring-sky-500 ${
                    urlError
                      ? 'border-rose-500'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold shrink-0 transition-colors"
              >
                {isAr ? 'عرض' : 'Load'}
              </button>
            </div>
            {urlError && (
              <p className="text-[11px] font-bold text-rose-600">
                {isAr ? 'يرجى إدخال رابط موقع صحيح (https://...)' : 'Please enter a valid web URL (https://...)'}
              </p>
            )}
          </form>

          {/* Option 4: Open in Standalone Browser Tab */}
          {currentUrl && reason !== 'switch' && (
            <div className="flex items-center gap-2 pt-1">
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 font-extrabold flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  {isAr ? 'فتح السبورة في نافذة مستقلة' : 'Open in Standalone Tab'}
                </span>
              </a>
              <button
                type="button"
                onClick={copyUrl}
                className="px-3 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 font-bold flex items-center gap-1.5 shrink-0"
                title={isAr ? 'نسخ الرابط' : 'Copy Link'}
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                )}
                <span>{copied ? (isAr ? 'تم' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
              </button>
            </div>
          )}

          {/* Browser Technical Limitations Note */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
            <p className="font-extrabold text-slate-700 dark:text-slate-200">
              {isAr ? 'ملاحظة تقنية حول أمان المتصفح:' : 'Browser Technical Notes:'}
            </p>
            <p>
              {isAr
                ? '• يفرض المتصفح نافذة اختيار رسمية لتحديد الشاشة أو التطبيق قبل بدء المشاركة، ولا يسمح لأي موقع ويب بتمرير النقرات خارج تبويب المتصفح نحو برامج سطح المكتب الأخرى.'
                : '• Browsers enforce a native picker dialog to select your screen/window and isolate external OS apps from receiving webpage clicks.'}
            </p>
            <p>
              {isAr
                ? '• أثناء العرض، يمكنكِ التبديل بنقرة واحدة بين «الرسم فوق الشاشة» و«التفاعل مع الأسفل» للتحكم بصفحات الويب والفيديو وعناصر السبورة أسفل الحبر.'
                : '• While active, toggle cleanly between "Draw Over Screen" and "Interact Underneath" to control webpages, videos, and board widgets beneath your ink.'}
            </p>
          </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
