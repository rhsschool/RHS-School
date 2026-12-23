import React, { useState } from 'react';
import {
  Share2,
  Copy,
  Check,
  Lock,
  Unlock,
  Users,
  MessageCircle,
  Pencil,
  RefreshCw,
  StopCircle,
  Monitor,
  GripVertical,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';

export interface RoomParticipant {
  clientId: string;
  role: 'teacher' | 'child';
  name: string;
}

interface ShareChildModalProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
  roomId: string | null;
  connected: boolean;
  participants: RoomParticipant[];
  childCanWrite: boolean;
  onStartRoom: () => void;
  onEndRoom: () => void;
  onSyncNow: () => void;
  onToggleChildWrite: (allow: boolean) => void;
  onEnterLocalChildMode: () => void;
}

export const ShareChildModal: React.FC<ShareChildModalProps> = ({
  visible,
  onClose,
  language,
  numeralMode,
  roomId,
  connected,
  participants,
  childCanWrite,
  onStartRoom,
  onEndRoom,
  onSyncNow,
  onToggleChildWrite,
  onEnterLocalChildMode,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'share_child_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 320,
    minHeight: 240,
    maxWidthCap: 680,
    visible,
  });
  const [copied, setCopied] = useState(false);

  if (!visible) return null;
  const childShareUrl = roomId
    ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomId)}&child=1`
    : '';

  const copyLink = async () => {
    if (!childShareUrl) return;
    try {
      await navigator.clipboard.writeText(childShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = childShareUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 2200);
        }
      } catch {
        // Clipboard fallback unavailable
      }
    }
  };

  const whatsappShareUrl = childShareUrl
    ? `https://wa.me/?text=${encodeURIComponent(
        isAr
          ? `مرحباً! اضغط على الرابط للدخول إلى سبورة RHS school للمدربة رضوى الشافعي والكتابة مباشرة:\n${childShareUrl}`
          : `Join the live RHS School Whiteboard with Trainer Radwa El-Shafe'y to write together:\n${childShareUrl}`
      )}`
    : '#';

  return (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[94vw] max-w-[95vw] sm:max-w-lg flex flex-col rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.35)] overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[85vh]'
      }`}
    >
      {/* Header */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 shrink-0">
            <Share2 className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
              {isAr ? 'مشاركة السبورة والكتابة مع الطفل' : 'Share Board & Child Writing'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {isAr
                ? 'اكتبي مع الطفل في نفس اللحظة أو فعّلي وضع كتابة الطفل على الشاشة'
                : 'Co-write live with your student across devices or switch to Child Mode'}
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
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">

        {/* Section 1: Live Remote Collaborative Room */}
        <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
              <Users className="w-4 h-4 text-sky-600" />
              <span>{isAr ? 'رابط الكتابة المباشرة عن بُعد (Live Sync)' : 'Live Remote Co-Write Link'}</span>
            </div>
            {roomId && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {connected
                  ? `${formatNum(participants.length, numeralMode)} ${isAr ? 'متصل' : 'online'}`
                  : isAr
                  ? 'جاري الاتصال...'
                  : 'Connecting...'}
              </span>
            )}
          </div>

          {!roomId ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr
                  ? 'أنشئي غرفة بث مباشر وأرسلي الرابط للطفل ليفتح السبورة من جهازه ويكتب معك على نفس الورقة أو ملف الـ PDF في الوقت الفعلي.'
                  : 'Start a live session link so the student can open this board on their device and write directly with you in real time.'}
              </p>
              <button
                type="button"
                onClick={onStartRoom}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 transition-all active:scale-98"
              >
                <Share2 className="w-4 h-4" />
                <span>{isAr ? 'إنشاء رابط مشاركة مباشر للطفل' : 'Create Live Share Link for Student'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Share URL Box */}
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <input
                  type="text"
                  readOnly
                  value={childShareUrl}
                  dir="ltr"
                  className="flex-1 bg-transparent text-[11px] font-mono-num text-slate-700 dark:text-slate-200 outline-none truncate px-1"
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1 shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ الرابط' : 'Copy'}</span>
                </button>
              </div>

              {/* WhatsApp Quick Share + Permission Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إرسال الرابط عبر واتساب' : 'Send via WhatsApp'}</span>
                </a>

                <button
                  type="button"
                  onClick={() => onToggleChildWrite(!childCanWrite)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors ${
                    childCanWrite
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                      : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                  }`}
                >
                  {childCanWrite ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>
                    {childCanWrite
                      ? isAr
                        ? 'كتابة الطفل مفعّلة'
                        : 'Student Can Write'
                      : isAr
                      ? 'قلم الطفل مقفول'
                      : 'Student Pen Locked'}
                  </span>
                </button>
              </div>

              {/* Sync + End Session */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={onSyncNow}
                  className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-sky-400 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-sky-600" />
                  <span>{isAr ? 'تحديث السبورة للطفل' : 'Sync Board Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={onEndRoom}
                  className="py-2 px-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 border border-rose-200 dark:border-rose-800 text-xs font-bold flex items-center gap-1.5"
                >
                  <StopCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إنهاء البث' : 'End'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: On-Screen / Zoom Child Writing Mode */}
        <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/50 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 dark:text-amber-200">
            <Monitor className="w-4 h-4 text-amber-600" />
            <span>
              {isAr
                ? 'وضع كتابة الطفل على نفس الشاشة (Zoom / التابلت)'
                : 'Child Writing Mode on This Screen (Zoom / Tablet)'}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {isAr
              ? 'يخفي أزرار المعلمة المعقدة ويترك للطفل أقلاماً ملونة وممحاة آمنة فقط حتى لا يمسح الخلفية أو ملف الـ PDF.'
              : 'Hides advanced teacher controls and shows a big, kid-safe pen & eraser bar while keeping backgrounds and PDFs locked.'}
          </p>
          <button
            type="button"
            onClick={() => {
              onEnterLocalChildMode();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-98"
          >
            <Pencil className="w-4 h-4" />
            <span>{isAr ? 'تفعيل وضع كتابة الطفل الآن' : 'Switch to Child Writing Mode'}</span>
          </button>
        </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
