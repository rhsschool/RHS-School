import React, { useEffect, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  Link2Off,
  MessageCircle,
  Palette,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  Upload,
  UserCircle2,
  X,
} from 'lucide-react';
import { Language } from '../i18n';

export type BrandFontPreset = 'ruqaa' | 'clear' | 'modern';
export type BrandFrameShape = 'circle' | 'rounded' | 'square';
export type BrandNeonSpeed = 'calm' | 'slow' | 'medium';

export interface BrandIdentitySettings {
  arName: string;
  enName: string;
  subtitle: string;
  phone1: string;
  phone2: string;
  showPhone1: boolean;
  showPhone2: boolean;
  nameScale: number;
  phoneScale: number;
  linkScales: boolean;
  fontPreset: BrandFontPreset;
  textColor: string;
  phoneColor: string;
  neonEnabled: boolean;
  neonColor: string;
  neonSpeed: BrandNeonSpeed;
  logoDataUrl: string;
  showLogo: boolean;
  logoSize: number;
  logoShape: BrandFrameShape;
  avatarDataUrl: string;
  showAvatar: boolean;
  avatarSize: number;
  avatarShape: BrandFrameShape;
}

export const DEFAULT_BRAND_IDENTITY: BrandIdentitySettings = {
  arName: 'رضوى الشافعي',
  enName: "Tr. Radwa El-Shafe'y",
  subtitle: '— سبورة RHS school للمدربة رضوى الشافعي',
  phone1: '+201154748626',
  phone2: '+201102525183',
  showPhone1: true,
  showPhone2: true,
  nameScale: 1,
  phoneScale: 1,
  linkScales: false,
  fontPreset: 'ruqaa',
  textColor: '',
  phoneColor: '',
  neonEnabled: false,
  neonColor: '#0EA5E9',
  neonSpeed: 'slow',
  logoDataUrl: '',
  showLogo: true,
  logoSize: 32,
  logoShape: 'rounded',
  avatarDataUrl: '',
  showAvatar: true,
  avatarSize: 32,
  avatarShape: 'circle',
};

const LS_KEY = 'rhs_brand_identity_v1';
const IDB_NAME = 'rhs_brand_identity_db';
const IDB_STORE = 'settings';
const IDB_RECORD_KEY = 'current';

function mergeWithDefaults(raw: Partial<BrandIdentitySettings> | null | undefined): BrandIdentitySettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_BRAND_IDENTITY };
  return {
    ...DEFAULT_BRAND_IDENTITY,
    ...raw,
    nameScale: clampNum(raw.nameScale, 0.7, 1.6, DEFAULT_BRAND_IDENTITY.nameScale),
    phoneScale: clampNum(raw.phoneScale, 0.7, 1.6, DEFAULT_BRAND_IDENTITY.phoneScale),
    logoSize: clampNum(raw.logoSize, 20, 56, DEFAULT_BRAND_IDENTITY.logoSize),
    avatarSize: clampNum(raw.avatarSize, 20, 56, DEFAULT_BRAND_IDENTITY.avatarSize),
    fontPreset:
      raw.fontPreset === 'clear' || raw.fontPreset === 'modern' || raw.fontPreset === 'ruqaa'
        ? raw.fontPreset
        : DEFAULT_BRAND_IDENTITY.fontPreset,
    logoShape:
      raw.logoShape === 'circle' || raw.logoShape === 'rounded' || raw.logoShape === 'square'
        ? raw.logoShape
        : DEFAULT_BRAND_IDENTITY.logoShape,
    avatarShape:
      raw.avatarShape === 'circle' || raw.avatarShape === 'rounded' || raw.avatarShape === 'square'
        ? raw.avatarShape
        : DEFAULT_BRAND_IDENTITY.avatarShape,
    neonSpeed:
      raw.neonSpeed === 'calm' || raw.neonSpeed === 'slow' || raw.neonSpeed === 'medium'
        ? raw.neonSpeed
        : DEFAULT_BRAND_IDENTITY.neonSpeed,
    arName: typeof raw.arName === 'string' ? raw.arName : DEFAULT_BRAND_IDENTITY.arName,
    enName: typeof raw.enName === 'string' ? raw.enName : DEFAULT_BRAND_IDENTITY.enName,
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle : DEFAULT_BRAND_IDENTITY.subtitle,
    phone1: typeof raw.phone1 === 'string' ? raw.phone1 : DEFAULT_BRAND_IDENTITY.phone1,
    phone2: typeof raw.phone2 === 'string' ? raw.phone2 : DEFAULT_BRAND_IDENTITY.phone2,
    textColor: typeof raw.textColor === 'string' ? raw.textColor : '',
    phoneColor: typeof raw.phoneColor === 'string' ? raw.phoneColor : '',
    neonColor: typeof raw.neonColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw.neonColor)
      ? raw.neonColor
      : DEFAULT_BRAND_IDENTITY.neonColor,
    logoDataUrl: isSafeImageDataUrl(raw.logoDataUrl) ? raw.logoDataUrl : '',
    avatarDataUrl: isSafeImageDataUrl(raw.avatarDataUrl) ? raw.avatarDataUrl : '',
  };
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(min, Math.min(max, n));
}

function isSafeImageDataUrl(val: unknown): val is string {
  return (
    typeof val === 'string' &&
    /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(val)
  );
}

function openBrandDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function loadBrandIdentitySync(): BrandIdentitySettings {
  if (typeof window === 'undefined') return { ...DEFAULT_BRAND_IDENTITY };
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return { ...DEFAULT_BRAND_IDENTITY };
    return mergeWithDefaults(JSON.parse(raw) as Partial<BrandIdentitySettings>);
  } catch {
    return { ...DEFAULT_BRAND_IDENTITY };
  }
}

export async function loadBrandIdentityFromIdb(): Promise<BrandIdentitySettings | null> {
  const db = await openBrandDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_RECORD_KEY);
      req.onsuccess = () => {
        resolve(req.result ? mergeWithDefaults(req.result as Partial<BrandIdentitySettings>) : null);
      };
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export function persistBrandIdentity(settings: BrandIdentitySettings): void {
  if (typeof window === 'undefined') return;
  try {
    // Store lightweight copy in localStorage (strip oversized images if quota exceeded)
    const serialized = JSON.stringify(settings);
    try {
      window.localStorage.setItem(LS_KEY, serialized);
    } catch {
      const slim = {
        ...settings,
        logoDataUrl: settings.logoDataUrl.length < 180_000 ? settings.logoDataUrl : '',
        avatarDataUrl: settings.avatarDataUrl.length < 180_000 ? settings.avatarDataUrl : '',
      };
      try {
        window.localStorage.setItem(LS_KEY, JSON.stringify(slim));
      } catch {
        // Ignore storage quota failure; IDB still persists full record
      }
    }
  } catch {
    // Ignore serialization errors
  }

  void openBrandDb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(settings, IDB_RECORD_KEY);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
    }
  });
}

export function clearBrandIdentityStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LS_KEY);
  } catch {
    // ignore
  }
  void openBrandDb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_RECORD_KEY);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
    }
  });
}

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

async function readImageAsSafeDataUrl(file: File): Promise<string | null> {
  if (!file || file.size > MAX_UPLOAD_BYTES) return null;
  const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
  if (isSvg) {
    // Read SVG as base64 data URL (always rendered strictly inside <img> so scripts never execute)
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        resolve(isSafeImageDataUrl(result) ? result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  if (!/^image\/(?:png|jpeg|jpg|webp|gif)$/i.test(file.type)) return null;

  // Compress raster images cleanly to keep offline storage fast and tiny
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(isSafeImageDataUrl(rawUrl) ? rawUrl : null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const out = canvas.toDataURL('image/png');
        resolve(isSafeImageDataUrl(out) ? out : null);
      };
      img.onerror = () => resolve(isSafeImageDataUrl(rawUrl) ? rawUrl : null);
      img.src = rawUrl;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

const FONT_CLASS_MAP: Record<BrandFontPreset, string> = {
  ruqaa: "[font-family:'Aref_Ruqaa','Amiri','Cairo',serif]",
  clear: "[font-family:'Amiri','Cairo',serif]",
  modern: "[font-family:'Cairo','Readex_Pro','Plus_Jakarta_Sans',sans-serif]",
};

const FRAME_RADIUS_MAP: Record<BrandFrameShape, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-xl',
  square: 'rounded-md',
};

const NEON_PRESET_COLORS = [
  '#0EA5E9',
  '#10B981',
  '#F43F5E',
  '#A855F7',
  '#F59E0B',
  '#06B6D4',
  '#EC4899',
];

const TEXT_COLOR_PRESETS = [
  '',
  '#0F172A',
  '#FFFFFF',
  '#0284C7',
  '#059669',
  '#DC2626',
  '#7C3AED',
  '#D97706',
];

const NEON_SPEED_DURATION: Record<BrandNeonSpeed, string> = {
  calm: '3.6s',
  slow: '2.3s',
  medium: '1.35s',
};

interface FooterBrandingBarProps {
  language: Language;
  themePalette: {
    surfaceBg: string;
    borderColor: string;
    textPrimary: string;
    textMuted: string;
    accent: string;
  };
  onCustomizeOpenChange?: (open: boolean) => void;
}

export const FooterBrandingBar: React.FC<FooterBrandingBarProps> = ({
  language,
  themePalette,
}) => {
  const isAr = language === 'ar';
  const [settings, setSettings] = useState<BrandIdentitySettings>(() => loadBrandIdentitySync());
  const [editorOpen, setEditorOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'text' | 'style' | 'neon' | 'media'>('text');
  const [uploadError, setUploadError] = useState('');
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  // Hydrate full record (including larger images) from IndexedDB on mount
  useEffect(() => {
    let active = true;
    void loadBrandIdentityFromIdb().then((stored) => {
      if (active && stored) {
        setSettings(stored);
      }
    });
    return () => {
      active = false;
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const updateSettings = (patch: Partial<BrandIdentitySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        persistBrandIdentity(next);
      }, 120);
      return next;
    });
  };

  const handleReset = () => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const fresh = { ...DEFAULT_BRAND_IDENTITY };
    setSettings(fresh);
    setUploadError('');
    clearBrandIdentityStorage();
  };

  const handleUpload = async (file: File | undefined, target: 'logo' | 'avatar') => {
    setUploadError('');
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(
        isAr ? 'حجم الملف كبير جدًا (الحد الأقصى 2 ميجابايت).' : 'File too large (max 2 MB).'
      );
      return;
    }
    const dataUrl = await readImageAsSafeDataUrl(file);
    if (!dataUrl) {
      setUploadError(
        isAr ? 'يرجى اختيار صورة صالحة (PNG / SVG / JPG / WebP).' : 'Please select a valid PNG/SVG/JPG/WebP image.'
      );
      return;
    }
    if (target === 'logo') {
      updateSettings({ logoDataUrl: dataUrl, showLogo: true });
    } else {
      updateSettings({ avatarDataUrl: dataUrl, showAvatar: true });
    }
  };

  const neonActive = settings.neonEnabled;
  const neonVars = neonActive
    ? ({
        '--rhs-neon': settings.neonColor,
        '--rhs-neon-dur': NEON_SPEED_DURATION[settings.neonSpeed],
      } as React.CSSProperties)
    : undefined;

  const phone1Digits = sanitizePhoneDigits(settings.phone1);
  const phone2Digits = sanitizePhoneDigits(settings.phone2);

  return (
    <>
      <footer
        style={{
          backgroundColor: themePalette.surfaceBg,
          borderColor: themePalette.borderColor,
          color: themePalette.textPrimary,
          contain: 'layout paint',
        }}
        className="relative z-30 shrink-0 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-3 sm:px-5 py-1.5 sm:py-2 border-t-2 shadow-[0_-4px_14px_rgba(15,23,42,0.06)] transition-colors duration-300"
      >
        {/* Left: Optional Logo + Avatar + Arabic/English Identity */}
        <div
          style={neonVars}
          className={`flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0 ${
            neonActive ? 'rhs-neon-text-wrap' : ''
          }`}
        >
          {settings.showLogo && settings.logoDataUrl && (
            <img
              src={settings.logoDataUrl}
              alt={isAr ? 'شعار السبورة' : 'Board logo'}
              style={{
                width: settings.logoSize,
                height: settings.logoSize,
                ...(neonActive ? { boxShadow: `0 0 10px ${settings.neonColor}` } : {}),
              }}
              className={`object-contain shrink-0 bg-white/90 border border-slate-300/70 dark:border-slate-600 p-0.5 ${FRAME_RADIUS_MAP[settings.logoShape]}`}
            />
          )}

          {settings.showAvatar && settings.avatarDataUrl && (
            <img
              src={settings.avatarDataUrl}
              alt={isAr ? 'الصورة الشخصية' : 'Profile avatar'}
              style={{
                width: settings.avatarSize,
                height: settings.avatarSize,
                ...(neonActive ? { boxShadow: `0 0 10px ${settings.neonColor}` } : {}),
              }}
              className={`object-cover shrink-0 border-2 border-white dark:border-slate-700 shadow-xs ${FRAME_RADIUS_MAP[settings.avatarShape]}`}
            />
          )}

          {settings.arName.trim() && (
            <span
              style={{
                color: settings.textColor || themePalette.textPrimary,
                fontSize: `${Math.round(20 * settings.nameScale)}px`,
              }}
              className={`${FONT_CLASS_MAP[settings.fontPreset]} font-bold leading-snug tracking-normal py-0.5`}
            >
              {settings.arName}
            </span>
          )}

          {settings.arName.trim() && settings.enName.trim() && (
            <span style={{ color: themePalette.borderColor }} className="font-bold select-none">
              |
            </span>
          )}

          {settings.enName.trim() && (
            <span
              dir="ltr"
              style={{
                color: settings.textColor || themePalette.accent,
                fontSize: `${Math.round(14 * settings.nameScale)}px`,
              }}
              className="[font-family:'Playfair_Display','Plus_Jakarta_Sans',serif] font-bold tracking-wide"
            >
              {settings.enName}
            </span>
          )}

          {settings.subtitle.trim() && (
            <span
              style={{ color: themePalette.textMuted }}
              className="hidden lg:inline text-xs font-bold truncate max-w-[320px]"
            >
              {settings.subtitle}
            </span>
          )}
        </div>

        {/* Right: WhatsApp Numbers + Compact Identity Customizer Button */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 shrink-0" dir="ltr">
          {settings.showPhone1 && settings.phone1.trim() && (
            <a
              href={phone1Digits ? `https://wa.me/${phone1Digits}` : undefined}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                ...(settings.phoneColor ? { color: settings.phoneColor, borderColor: settings.phoneColor } : {}),
                fontSize: `${Math.round(14 * settings.phoneScale)}px`,
                ...neonVars,
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900 font-extrabold [font-family:'Plus_Jakarta_Sans','Cairo',sans-serif] tabular-nums tracking-wide shadow-xs transition-colors whitespace-nowrap ${
                neonActive ? 'rhs-neon-pill' : ''
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{settings.phone1}</span>
            </a>
          )}

          {settings.showPhone2 && settings.phone2.trim() && (
            <a
              href={phone2Digits ? `https://wa.me/${phone2Digits}` : undefined}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                ...(settings.phoneColor ? { color: settings.phoneColor, borderColor: settings.phoneColor } : {}),
                fontSize: `${Math.round(14 * settings.phoneScale)}px`,
                ...neonVars,
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900 font-extrabold [font-family:'Plus_Jakarta_Sans','Cairo',sans-serif] tabular-nums tracking-wide shadow-xs transition-colors whitespace-nowrap ${
                neonActive ? 'rhs-neon-pill' : ''
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{settings.phone2}</span>
            </a>
          )}

          {/* Compact Customize Identity Button */}
          <button
            type="button"
            onClick={() => setEditorOpen((v) => !v)}
            title={isAr ? 'تخصيص شريط الهوية السفلي (الاسم، الألوان، النيون، اللوجو)' : 'Customize Footer Identity Bar'}
            aria-label={isAr ? 'تخصيص شريط الهوية السفلي' : 'Customize Footer Identity Bar'}
            aria-expanded={editorOpen}
            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              editorOpen
                ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                : 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-700'
            }`}
          >
            <Palette className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{isAr ? 'تخصيص الهوية' : 'Brand'}</span>
          </button>
        </div>
      </footer>

      {/* Quick Floating Footer Identity Customizer Panel */}
      {editorOpen && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          style={{ contain: 'layout paint' }}
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed bottom-14 end-3 z-[70] w-[min(94vw,400px)] max-h-[min(78vh,540px)] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-xs font-bold text-slate-800 dark:text-slate-100 animate-ui-pop"
        >
          {/* Panel Header */}
          <div className="px-3.5 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-black text-xs sm:text-sm truncate">
                {isAr ? 'تخصيص هوية السبورة السفلية' : 'Customize Footer Identity'}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-extrabold text-amber-300 cursor-pointer"
                title={isAr ? 'استعادة البيانات الافتراضية' : 'Restore default identity'}
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isAr ? 'افتراضي' : 'Reset'}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                aria-label={isAr ? 'إغلاق' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shrink-0">
            {[
              { id: 'text' as const, icon: Type, ar: 'النصوص', en: 'Text' },
              { id: 'style' as const, icon: Palette, ar: 'الخط واللون', en: 'Style' },
              { id: 'neon' as const, icon: Sparkles, ar: 'نيون', en: 'Neon' },
              { id: 'media' as const, icon: ImagePlus, ar: 'لوجو وصورة', en: 'Media' },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-1.5 px-1 rounded-xl flex items-center justify-center gap-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{isAr ? tab.ar : tab.en}</span>
                </button>
              );
            })}
          </div>

          {/* Panel Body */}
          <div className="p-3.5 overflow-y-auto space-y-3">
            {activeTab === 'text' && (
              <div className="space-y-2.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'الاسم العربي أو اللقب' : 'Arabic Name / Title'}
                  </span>
                  <input
                    type="text"
                    value={settings.arName}
                    onChange={(e) => updateSettings({ arName: e.target.value })}
                    placeholder="رضوى الشافعي"
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs font-bold"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'الاسم الإنجليزي أو اسم المدرسة' : 'English Name / School'}
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    value={settings.enName}
                    onChange={(e) => updateSettings({ enName: e.target.value })}
                    placeholder="Tr. Radwa El-Shafe'y"
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs font-bold"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'النص الإضافي (يظهر في الشاشات الواسعة)' : 'Subtitle (wide screens)'}
                  </span>
                  <input
                    type="text"
                    value={settings.subtitle}
                    onChange={(e) => updateSettings({ subtitle: e.target.value })}
                    placeholder="— سبورة RHS school للمدربة رضوى الشافعي"
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs font-bold"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                        {isAr ? 'واتساب 1' : 'Phone 1'}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateSettings({ showPhone1: !settings.showPhone1 })}
                        className="text-slate-500 hover:text-sky-600 cursor-pointer"
                        title={isAr ? 'إظهار/إخفاء الرقم' : 'Toggle visibility'}
                      >
                        {settings.showPhone1 ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <input
                      type="text"
                      dir="ltr"
                      value={settings.phone1}
                      onChange={(e) => updateSettings({ phone1: e.target.value })}
                      placeholder="+201154748626"
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold tabular-nums"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                        {isAr ? 'واتساب 2' : 'Phone 2'}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateSettings({ showPhone2: !settings.showPhone2 })}
                        className="text-slate-500 hover:text-sky-600 cursor-pointer"
                        title={isAr ? 'إظهار/إخفاء الرقم' : 'Toggle visibility'}
                      >
                        {settings.showPhone2 ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <input
                      type="text"
                      dir="ltr"
                      value={settings.phone2}
                      onChange={(e) => updateSettings({ phone2: e.target.value })}
                      placeholder="+201102525183"
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold tabular-nums"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'style' && (
              <div className="space-y-3">
                {/* Font Preset */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'نوع الخط' : 'Font Family'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'ruqaa' as const, ar: 'رقعة أنيق', en: 'Ruqaa', cls: FONT_CLASS_MAP.ruqaa },
                      { id: 'clear' as const, ar: 'عربي واضح', en: 'Amiri', cls: FONT_CLASS_MAP.clear },
                      { id: 'modern' as const, ar: 'حديث', en: 'Modern', cls: FONT_CLASS_MAP.modern },
                    ].map((fp) => (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => updateSettings({ fontPreset: fp.id })}
                        className={`py-2 px-2 rounded-xl border text-center cursor-pointer transition-colors ${fp.cls} ${
                          settings.fontPreset === fp.id
                            ? 'bg-sky-600 text-white border-sky-700'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:bg-sky-50 dark:hover:bg-slate-700'
                        }`}
                      >
                        {isAr ? fp.ar : fp.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size Sliders (Independent or Linked) */}
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                      {isAr ? 'حجم الخط' : 'Font Sizes'}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateSettings({ linkScales: !settings.linkScales })}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold border cursor-pointer ${
                        settings.linkScales
                          ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-700'
                          : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {settings.linkScales ? <Link2 className="w-3 h-3" /> : <Link2Off className="w-3 h-3" />}
                      <span>{isAr ? (settings.linkScales ? 'معًا' : 'مستقل') : settings.linkScales ? 'Linked' : 'Separate'}</span>
                    </button>
                  </div>

                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                      <span>{isAr ? 'حجم الاسم' : 'Name Scale'}</span>
                      <span className="tabular-nums">{Math.round(settings.nameScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.7}
                      max={1.6}
                      step={0.05}
                      value={settings.nameScale}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        updateSettings(
                          settings.linkScales ? { nameScale: v, phoneScale: v } : { nameScale: v }
                        );
                      }}
                      className="w-full accent-sky-600 cursor-pointer"
                    />
                  </label>

                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                      <span>{isAr ? 'حجم الأرقام' : 'Phone Scale'}</span>
                      <span className="tabular-nums">{Math.round(settings.phoneScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.7}
                      max={1.6}
                      step={0.05}
                      value={settings.phoneScale}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        updateSettings(
                          settings.linkScales ? { phoneScale: v, nameScale: v } : { phoneScale: v }
                        );
                      }}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </label>
                </div>

                {/* Text Color Picker */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'لون النص' : 'Text Color'}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {TEXT_COLOR_PRESETS.map((c, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => updateSettings({ textColor: c })}
                        title={c || (isAr ? 'لون الثيم التلقائي' : 'Auto theme color')}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer flex items-center justify-center text-[9px] font-black ${
                          settings.textColor === c
                            ? 'ring-2 ring-sky-500 ring-offset-1 border-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                        style={{ backgroundColor: c || themePalette.textPrimary }}
                      >
                        {!c ? 'A' : ''}
                      </button>
                    ))}
                    <input
                      type="color"
                      value={settings.textColor || '#0f172a'}
                      onChange={(e) => updateSettings({ textColor: e.target.value })}
                      className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                      title={isAr ? 'اختيار لون مخصص' : 'Custom color'}
                    />
                  </div>
                </div>

                {/* Phone Text Color */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'لون أرقام التليفون' : 'Phone Color'}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['', '#047857', '#0284C7', '#7C3AED', '#DC2626', '#D97706'].map((c, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => updateSettings({ phoneColor: c })}
                        title={c || (isAr ? 'افتراضي أخضر' : 'Default emerald')}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                          settings.phoneColor === c
                            ? 'ring-2 ring-emerald-500 ring-offset-1 border-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                        style={{ backgroundColor: c || '#059669' }}
                      />
                    ))}
                    <input
                      type="color"
                      value={settings.phoneColor || '#047857'}
                      onChange={(e) => updateSettings({ phoneColor: e.target.value })}
                      className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'neon' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div>
                    <div className="font-extrabold text-xs">
                      {isAr ? 'أنوار متوهجة / نيون متحركة' : 'Animated Neon Glow'}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {isAr ? 'تأثير CSS خفيف لا يؤثر على سرعة السبورة' : 'Lightweight CSS glow with zero board lag'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateSettings({ neonEnabled: !settings.neonEnabled })}
                    className={`px-3 py-1 rounded-full text-[11px] font-black transition-colors cursor-pointer ${
                      settings.neonEnabled
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {settings.neonEnabled ? (isAr ? 'مفعّل' : 'ON') : isAr ? 'متوقف' : 'OFF'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'لون النيون' : 'Neon Color'}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {NEON_PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateSettings({ neonColor: c, neonEnabled: true })}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                          settings.neonColor === c
                            ? 'scale-110 ring-2 ring-white border-slate-900'
                            : 'border-white/70'
                        }`}
                        style={{ backgroundColor: c, boxShadow: `0 0 8px ${c}80` }}
                      />
                    ))}
                    <input
                      type="color"
                      value={settings.neonColor}
                      onChange={(e) => updateSettings({ neonColor: e.target.value, neonEnabled: true })}
                      className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'سرعة النبض' : 'Pulse Speed'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'calm' as const, ar: 'هادئ', en: 'Calm' },
                      { id: 'slow' as const, ar: 'متوازن', en: 'Smooth' },
                      { id: 'medium' as const, ar: 'سريع', en: 'Lively' },
                    ].map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => updateSettings({ neonSpeed: sp.id })}
                        className={`py-1.5 px-2 rounded-xl border text-[11px] font-extrabold cursor-pointer ${
                          settings.neonSpeed === sp.id
                            ? 'bg-sky-600 text-white border-sky-700'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isAr ? sp.ar : sp.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'media' && (
              <div className="space-y-3">
                {uploadError && (
                  <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-[11px]">
                    {uploadError}
                  </div>
                )}

                {/* Logo Upload Card */}
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-extrabold">
                      <ImagePlus className="w-3.5 h-3.5 text-sky-500" />
                      {isAr ? 'شعار / لوجو (PNG / SVG)' : 'Logo (PNG / SVG)'}
                    </span>
                    <div className="flex items-center gap-1">
                      {settings.logoDataUrl && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateSettings({ showLogo: !settings.showLogo })}
                            className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                            title={isAr ? 'إظهار/إخفاء' : 'Show/Hide'}
                          >
                            {settings.showLogo ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateSettings({ logoDataUrl: '' })}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                            title={isAr ? 'حذف الشعار' : 'Remove logo'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/svg+xml,image/webp,image/jpeg"
                    className="hidden"
                    onChange={(e) => {
                      void handleUpload(e.target.files?.[0], 'logo');
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="w-full py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? 'رفع لوجو' : 'Upload Logo'}</span>
                  </button>
                  {settings.logoDataUrl && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="range"
                        min={20}
                        max={56}
                        value={settings.logoSize}
                        onChange={(e) => updateSettings({ logoSize: Number(e.target.value) })}
                        className="flex-1 accent-sky-600 cursor-pointer"
                      />
                      <span className="text-[10px] tabular-nums w-8 text-center">{settings.logoSize}px</span>
                      {(['circle', 'rounded', 'square'] as const).map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => updateSettings({ logoShape: sh })}
                          className={`px-1.5 py-0.5 rounded-md text-[10px] border cursor-pointer ${
                            settings.logoShape === sh
                              ? 'bg-sky-600 text-white border-sky-700'
                              : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {sh === 'circle' ? '●' : sh === 'rounded' ? '▢' : '■'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Avatar Upload Card */}
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-extrabold">
                      <UserCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      {isAr ? 'صورة شخصية / أفاتار' : 'Avatar / Photo'}
                    </span>
                    <div className="flex items-center gap-1">
                      {settings.avatarDataUrl && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateSettings({ showAvatar: !settings.showAvatar })}
                            className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                            title={isAr ? 'إظهار/إخفاء' : 'Show/Hide'}
                          >
                            {settings.showAvatar ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateSettings({ avatarDataUrl: '' })}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                            title={isAr ? 'حذف الصورة' : 'Remove avatar'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/svg+xml,image/webp,image/jpeg"
                    className="hidden"
                    onChange={(e) => {
                      void handleUpload(e.target.files?.[0], 'avatar');
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? 'رفع صورة شخصية' : 'Upload Avatar'}</span>
                  </button>
                  {settings.avatarDataUrl && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="range"
                        min={20}
                        max={56}
                        value={settings.avatarSize}
                        onChange={(e) => updateSettings({ avatarSize: Number(e.target.value) })}
                        className="flex-1 accent-emerald-600 cursor-pointer"
                      />
                      <span className="text-[10px] tabular-nums w-8 text-center">{settings.avatarSize}px</span>
                      {(['circle', 'rounded', 'square'] as const).map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => updateSettings({ avatarShape: sh })}
                          className={`px-1.5 py-0.5 rounded-md text-[10px] border cursor-pointer ${
                            settings.avatarShape === sh
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {sh === 'circle' ? '●' : sh === 'rounded' ? '▢' : '■'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 text-[10px] text-slate-500 dark:text-slate-400 text-center shrink-0">
            {isAr
              ? 'يتم الحفظ تلقائيًا للعمل بدون إنترنت بعد إعادة التحميل.'
              : 'Changes auto-save offline in local storage & IndexedDB.'}
          </div>
        </div>
      )}
    </>
  );
};
