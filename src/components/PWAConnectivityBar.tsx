import React, { useEffect, useState } from 'react';
import { Download, GripVertical, Share, Wifi, WifiOff, X } from 'lucide-react';
import { Language } from '../i18n';
import { useFloatingDrag } from '../hooks/useFloatingDrag';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return isOnline;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });

  const isIOS =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as Window & { MSStream?: unknown }).MSStream;

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setDeferredPrompt(null);
    return outcome === 'accepted';
  };

  return {
    canInstallNatively: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    promptInstall,
  };
}

export const PWAInstallButton: React.FC<{ language: Language }> = ({ language }) => {
  const isAr = language === 'ar';
  const { canInstallNatively, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const guideDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'pwa_ios_guide', tier: 'modal' });

  if (isInstalled || (!canInstallNatively && !isIOS)) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (canInstallNatively) {
            void promptInstall();
          } else {
            setShowIOSGuide(true);
          }
        }}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold shadow-xs shrink-0"
        title={isAr ? 'تثبيت السبورة كتطبيق يعمل بدون إنترنت' : 'Install Board App for Offline Use'}
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden md:inline">{isAr ? 'تثبيت التطبيق' : 'Install App'}</span>
      </button>

      {showIOSGuide && (
        <div
          ref={guideDrag.containerRef}
          style={{
            transform: `translate3d(calc(-50% + ${guideDrag.offset.x}px), calc(-50% + ${guideDrag.offset.y}px), 0)`,
            zIndex: guideDrag.zIndex,
          }}
          onPointerDown={(e) => {
            e.stopPropagation();
            guideDrag.bringToFront();
          }}
          className="fixed top-1/2 left-1/2 max-w-sm w-[92vw] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 shadow-2xl space-y-3 text-center"
        >
          <div
            onPointerDown={(e) => guideDrag.startDrag(e)}
            onDoubleClick={guideDrag.resetPosition}
            className="flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-sm font-black text-slate-900 dark:text-white truncate">
                {isAr ? 'تثبيت السبورة على iPad / iPhone' : 'Install on iPhone / iPad'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
            {isAr
              ? 'اضغط على زر المشاركة (Share) في شريط Safari بالأسفل ثم اختر «إضافة إلى الشاشة الرئيسية» لتعمل السبورة والألعاب بدون إنترنت.'
              : 'Tap the Share button in Safari below, then select "Add to Home Screen" so the whiteboard & games run offline.'}
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-xs font-black">
            <Share className="w-4 h-4" />
            <span>{isAr ? 'مشاركة ◀ إضافة للشاشة الرئيسية' : 'Share ▶ Add to Home Screen'}</span>
          </div>
        </div>
      )}
    </>
  );
};

export const NetworkStatusPill: React.FC<{ isOnline: boolean; language: Language }> = ({
  isOnline,
  language,
}) => {
  const isAr = language === 'ar';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-extrabold border shrink-0 ${
        isOnline
          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700 animate-pulse'
      }`}
      title={
        isOnline
          ? isAr
            ? 'متصل بالإنترنت — كل المزايا السحابية متاحة'
            : 'Online — All cloud features available'
          : isAr
          ? 'وضع أوفلاين — السبورة والألعاب والملفات والبنوك المحفوظة تعمل محلياً'
          : 'Offline mode — Board, games, local files & saved banks active'
      }
    >
      {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
      <span className="hidden lg:inline">
        {isOnline ? (isAr ? 'متصل' : 'Online') : isAr ? 'أوفلاين' : 'Offline'}
      </span>
    </span>
  );
};

export const OfflineStatusToast: React.FC<{ isOnline: boolean; language: Language }> = ({
  isOnline,
  language,
}) => {
  const isAr = language === 'ar';
  const [banner, setBanner] = useState<'offline' | 'back-online' | null>(null);
  const [seenOffline, setSeenOffline] = useState(!isOnline);

  useEffect(() => {
    if (!isOnline) {
      setSeenOffline(true);
      setBanner('offline');
    } else if (seenOffline) {
      setBanner('back-online');
      const id = window.setTimeout(() => setBanner(null), 4000);
      return () => window.clearTimeout(id);
    }
  }, [isOnline, seenOffline]);

  if (!banner) return null;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className={`fixed bottom-16 left-1/2 -translate-x-1/2 z-[80] max-w-[92vw] sm:max-w-md px-3.5 py-2.5 rounded-2xl shadow-2xl border flex items-center gap-2.5 text-xs font-extrabold transition-all ${
        banner === 'offline'
          ? 'bg-amber-950/95 text-amber-100 border-amber-500/60'
          : 'bg-emerald-950/95 text-emerald-100 border-emerald-500/60'
      }`}
    >
      {banner === 'offline' ? (
        <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      ) : (
        <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
      )}
      <span className="flex-1 leading-snug">
        {banner === 'offline'
          ? isAr
            ? 'أنت تعمل الآن بدون إنترنت (وضع أوفلاين) — السبورة والألعاب والبنوك المحفوظة والملفات المحلية تعمل بالكامل، ومولّد الذكاء الاصطناعي السحابي متوقف مؤقتاً.'
            : 'Working offline — Whiteboard, games, local files & saved banks work offline. Cloud AI generator is paused.'
          : isAr
          ? 'عادت شبكة الإنترنت! يمكنك الآن استخدام التوليد بالذكاء الاصطناعي وقراءة الصور.'
          : 'Back online! Cloud AI question generator & image OCR are ready.'}
      </span>
      <button
        type="button"
        onClick={() => setBanner(null)}
        className="p-1 rounded-lg hover:bg-white/10 shrink-0"
        aria-label={isAr ? 'إغلاق التنبيه' : 'Dismiss'}
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
