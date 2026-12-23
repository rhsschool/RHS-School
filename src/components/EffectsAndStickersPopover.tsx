import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  Award,
  X,
  MousePointer2,
  GripVertical,
  ArrowRight,
  ArrowLeft,
  Stamp as StampIcon,
  Volume2,
  VolumeX,
  Trash2,
  Pin,
  PinOff,
  Box,
  Footprints,
  Timer,
  Upload,
  Grid2x2,
  UserRound,
  Search,
  SmilePlus,
} from 'lucide-react';
import { CursorEffectMode, ImageElement } from '../types/whiteboard';
import { Language, TRANSLATIONS } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import {
  ANIMATED_STICKERS,
  AnimatedStickerCategory,
  AnimatedStickerDef,
  renderCutoutStickerDataUrl,
  renderStampDataUrl,
  renderSticker3DCardDataUrl,
  StampCategory,
  StampDef,
  TEACHER_STAMPS,
} from '../data/stampsAndStickers';
import { InteractiveThemeDef } from '../data/interactiveThemes';
import {
  BUILTIN_TEACHER_POSES,
  DEFAULT_TEACHER_CHAR_SETTINGS,
  getTransparentPoseUrl,
  loadCustomTeacherPoses,
  processUploadedCharacterFile,
  readCachedCutoutUrl,
  saveCustomTeacherPoses,
  sliceSpriteSheetIntoCutouts,
  TeacherCharacterPoseDef,
  TeacherCharacterSettings,
} from '../data/teacherCharacterPoses';
import {
  ALL_KIDS_3D_ITEMS,
  DockedKids3DItem,
  Kids3DItemDef,
  Kids3DPoseId,
  loadCustomKids3D,
  PlacedKids3DSticker,
  saveCustomKids3D,
} from '../data/kids3DStickersCatalog';
import { Kids3DSvgArt } from './Kids3DSvgArt';

import {
  CELEBRATION_EFFECT_OPTIONS,
  CelebrationEffectId,
  EFFECT_CATEGORIES,
  EffectCategoryId,
  ThreeEffectQuality,
} from '../data/celebrationEffects';

export type VisualEffectKind = CelebrationEffectId;

interface EffectsAndStickersPopoverProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  cursorMode: CursorEffectMode;
  setCursorMode: (m: CursorEffectMode) => void;
  onTriggerEffect: (kind: VisualEffectKind) => void;
  onInsertSticker: (
    dataUrl: string,
    width: number,
    height: number,
    label: string,
    stickerSoundKind?: ImageElement['stickerSoundKind']
  ) => void;
  initialTab?: 'stamps' | 'stickers' | 'effects' | 'teacher3d' | 'kids3d' | 'cursor';
  activeStamp?: StampDef | null;
  onSelectStamp?: (stamp: StampDef | null) => void;
  onClearBoardStamps?: () => void;
  onTriggerAnimatedSticker?: (sticker: AnimatedStickerDef, prefer3D?: boolean) => void;
  activeTheme?: InteractiveThemeDef;
  teacherCharSettings?: TeacherCharacterSettings;
  onUpdateTeacherCharSettings?: (patch: Partial<TeacherCharacterSettings>) => void;
  onTriggerTeacherPose?: (pose: TeacherCharacterPoseDef) => void;
  onSpawnKids3DSticker?: (item: Kids3DItemDef, pose?: Kids3DPoseId) => void;
  onClearAllKids3D?: () => void;
  placedKids3DCount?: number;
  placedKids3D?: PlacedKids3DSticker[];
  dockedKids3D?: DockedKids3DItem[];
  onUnpinKids3DItem?: (instanceId: string) => void;
  onRemoveKids3DItem?: (instanceId: string) => void;
  onRemoveFromKids3DDock?: (itemId: string) => void;
  onClearAllDockedKids3D?: () => void;
  soundMuted?: boolean;
  effectsMuted?: boolean;
  onToggleEffectsMuted?: () => void;
  effectsQuality?: ThreeEffectQuality;
  onChangeEffectsQuality?: (q: ThreeEffectQuality) => void;
}

interface StickerDef {
  id: string;
  ar: string;
  en: string;
  subAr?: string;
  subEn?: string;
  emoji: string;
  bg: string;
  bg2: string;
  border: string;
  text: string;
  branded?: boolean;
  motionClass: string;
}

const STICKERS: StickerDef[] = [
  {
    id: 'radwa-welcome-f',
    ar: 'أهلاً بكِ مع رضوى الشافعي',
    en: "Welcome · Tr. Radwa El-Shafe'y",
    subAr: 'بداية حصة سعيدة وممتعة 🌸',
    subEn: 'Happy Learning Together 🌸',
    emoji: '👑',
    bg: '#FDF2F8',
    bg2: '#FBCFE8',
    border: '#DB2777',
    text: '#831843',
    branded: true,
    motionClass: 'hover:rotate-1 hover:scale-105',
  },
  {
    id: 'radwa-welcome-class',
    ar: 'مرحباً بك في حصتنا!',
    en: "Welcome to Tr. Radwa's Class!",
    subAr: 'رضوى الشافعي تتمنى لك التميز ✨',
    subEn: "Tr. Radwa El-Shafe'y",
    emoji: '🌈',
    bg: '#E0F2FE',
    bg2: '#BAE6FD',
    border: '#0284C7',
    text: '#0C4A6E',
    branded: true,
    motionClass: 'hover:-rotate-1 hover:scale-105',
  },
  {
    id: 'radwa-excellent',
    ar: 'ممتاز جداً — رضوى الشافعي',
    en: "Excellent · Tr. Radwa El-Shafe'y",
    subAr: 'وسام التفوق الذهبي 🌟',
    subEn: 'Golden Excellence Award 🌟',
    emoji: '🏆',
    bg: '#FEF9C3',
    bg2: '#FDE047',
    border: '#CA8A04',
    text: '#713F12',
    branded: true,
    motionClass: 'hover:scale-105',
  },
  {
    id: 'radwa-awesome',
    ar: 'عمل رائع — رضوى الشافعي',
    en: "Awesome Work · Tr. Radwa El-Shafe'y",
    subAr: 'إبداع واجتهاد متواصل 🎨',
    subEn: 'Creative & Brilliant 🎨',
    emoji: '🚀',
    bg: '#F3E8FF',
    bg2: '#DDD6FE',
    border: '#7C3AED',
    text: '#4C1D95',
    branded: true,
    motionClass: 'hover:rotate-1 hover:scale-105',
  },
  {
    id: 'heroine',
    ar: 'أحسنتِ يا بطلة!',
    en: 'Well Done Heroine!',
    emoji: '🦋',
    bg: '#FCE7F3',
    bg2: '#F9A8D4',
    border: '#BE185D',
    text: '#831843',
    motionClass: 'hover:-translate-y-1',
  },
  {
    id: 'champion',
    ar: 'أحسنت يا بطل!',
    en: 'Great Job Champion!',
    emoji: '🦁',
    bg: '#DCFCE7',
    bg2: '#86EFAC',
    border: '#15803D',
    text: '#14532D',
    motionClass: 'hover:-translate-y-1',
  },
  {
    id: 'super-star',
    ar: 'نجمة التفوق',
    en: 'Super Star',
    emoji: '🌟',
    bg: '#FEF08A',
    bg2: '#FCD34D',
    border: '#D97706',
    text: '#78350F',
    motionClass: 'hover:scale-105',
  },
  {
    id: 'math-genius',
    ar: 'عبقري الرياضيات!',
    en: 'Math Genius!',
    emoji: '🧮',
    bg: '#E0E7FF',
    bg2: '#A5B4FC',
    border: '#4338CA',
    text: '#312E81',
    motionClass: 'hover:scale-105',
  },
  {
    id: 'clever-answer',
    ar: 'إجابة ذكية 💯',
    en: 'Smart Answer!',
    emoji: '💡',
    bg: '#FFEDD5',
    bg2: '#FDBA74',
    border: '#EA580C',
    text: '#7C2D12',
    motionClass: 'hover:-translate-y-1',
  },
  {
    id: 'proud-of-you',
    ar: 'فخورة بكِ دائماً!',
    en: 'So Proud of You!',
    emoji: '💖',
    bg: '#FFE4E6',
    bg2: '#FDA4AF',
    border: '#E11D48',
    text: '#881337',
    motionClass: 'hover:scale-105',
  },
];

export const EffectsAndStickersPopover: React.FC<EffectsAndStickersPopoverProps> = ({
  visible,
  onClose,
  language,
  cursorMode,
  setCursorMode,
  onTriggerEffect,
  onInsertSticker,
  initialTab,
  activeStamp = null,
  onSelectStamp,
  onClearBoardStamps,
  onTriggerAnimatedSticker,
  activeTheme,
  teacherCharSettings = DEFAULT_TEACHER_CHAR_SETTINGS,
  onUpdateTeacherCharSettings,
  onTriggerTeacherPose,
  onSpawnKids3DSticker,
  onClearAllKids3D,
  placedKids3DCount = 0,
  placedKids3D = [],
  dockedKids3D = [],
  onUnpinKids3DItem,
  onRemoveKids3DItem,
  onRemoveFromKids3DDock,
  onClearAllDockedKids3D,
  soundMuted = false,
  effectsMuted = false,
  onToggleEffectsMuted,
  effectsQuality = 'balanced',
  onChangeEffectsQuality,
}) => {
  const [tab, setTab] = useState<'stamps' | 'stickers' | 'effects' | 'teacher3d' | 'kids3d' | 'cursor'>(initialTab || 'stamps');
  const [stampCategory, setStampCategory] = useState<'all' | StampCategory>('all');
  const [stickerCategory, setStickerCategory] = useState<'all' | 'flork' | AnimatedStickerCategory>('all');
  const [effectsCategory, setEffectsCategory] = useState<EffectCategoryId>('all');
  const [effectsQuery, setEffectsQuery] = useState('');
  const [prefer3D, setPrefer3D] = useState(false);
  const [stampMuted, setStampMuted] = useState(() => soundEngine.isStampMuted());
  const [stickerMuted, setStickerMuted] = useState(() => soundEngine.isStickerMuted());
  const [pulseId, setPulseId] = useState<string | null>(null);
  const [customPoses, setCustomPoses] = useState<TeacherCharacterPoseDef[]>(() => loadCustomTeacherPoses());
  const [poseThumbs, setPoseThumbs] = useState<Record<string, string>>({});
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [sheetCols, setSheetCols] = useState(2);
  const [sheetRows, setSheetRows] = useState(2);
  const [kids3DSearch, setKids3DSearch] = useState('');
  const [kids3DSubTab, setKids3DSubTab] = useState<'all' | 'core' | 'characters' | 'custom'>('all');
  const [customKids3D, setCustomKids3D] = useState<Kids3DItemDef[]>(() => loadCustomKids3D());
  const [kids3DUploadMsg, setKids3DUploadMsg] = useState<string | null>(null);
  const [charPosePick, setCharPosePick] = useState<Record<string, Kids3DPoseId>>({});
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'effects_stickers_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: isAr,
    minWidth: 320,
    minHeight: 220,
    maxWidthCap: 920,
    visible,
  });

  const allTeacherPoses = useMemo(
    () => [...BUILTIN_TEACHER_POSES, ...customPoses],
    [customPoses]
  );

  useEffect(() => {
    if (visible) {
      setTab(initialTab || 'stamps');
      setStampMuted(soundEngine.isStampMuted());
      setStickerMuted(soundEngine.isStickerMuted());
    }
  }, [visible, initialTab]);

  // Lazily process transparent cutouts for teacher character thumbnails when tab opens
  useEffect(() => {
    if (!visible || tab !== 'teacher3d') return;
    let cancelled = false;
    allTeacherPoses.forEach((pose) => {
      const cached = readCachedCutoutUrl(pose);
      if (cached) {
        setPoseThumbs((prev) => (prev[pose.id] ? prev : { ...prev, [pose.id]: cached }));
        return;
      }
      void getTransparentPoseUrl(pose).then((url) => {
        if (!cancelled && url) {
          setPoseThumbs((prev) => ({ ...prev, [pose.id]: url }));
        }
      });
    });
    return () => {
      cancelled = true;
    };
  }, [visible, tab, allTeacherPoses]);

  const handleUploadSinglePose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadStatus(isAr ? 'جاري تفريغ الخلفية...' : 'Removing background...');
    try {
      const pngUrl = await processUploadedCharacterFile(file);
      const cleanLabel = file.name.replace(/\.[^/.]+$/, '').slice(0, 24) || (isAr ? 'وضع مخصص' : 'Custom Pose');
      const newPose: TeacherCharacterPoseDef = {
        id: `custom-pose-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        labelAr: cleanLabel,
        labelEn: cleanLabel,
        badgeAr: 'صورة مفرغة مخصصة',
        badgeEn: 'Custom Cutout',
        emoji: '✨',
        src: pngUrl,
        transparentDataUrl: pngUrl,
        motionKind: 'welcome',
        soundKind: 'welcome',
        accent: '#EA580C',
        isCustom: true,
      };
      const next = [...customPoses, newPose];
      setCustomPoses(next);
      saveCustomTeacherPoses(next);
      setPoseThumbs((prev) => ({ ...prev, [newPose.id]: pngUrl }));
      setUploadStatus(isAr ? 'تمت إضافة الوضع المفرّغ بنجاح ✓' : 'Transparent pose added ✓');
      window.setTimeout(() => setUploadStatus(null), 2600);
    } catch {
      setUploadStatus(isAr ? 'تعذر قراءة الصورة' : 'Failed to load image');
      window.setTimeout(() => setUploadStatus(null), 2600);
    }
  };

  const handleUploadSpriteSheet = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadStatus(isAr ? 'جاري قص وتفريغ الأوضاع...' : 'Slicing & cutting out poses...');
    try {
      const slices = await sliceSpriteSheetIntoCutouts(file, sheetCols, sheetRows);
      if (slices.length === 0) {
        setUploadStatus(isAr ? 'لم يتم العثور على صور داخل الشبكة' : 'No slices detected');
        window.setTimeout(() => setUploadStatus(null), 2600);
        return;
      }
      const created: TeacherCharacterPoseDef[] = slices.map((pngUrl, idx) => ({
        id: `sheet-pose-${Date.now()}-${idx}`,
        labelAr: `وضع مفرّغ ${customPoses.length + idx + 1}`,
        labelEn: `Pose ${customPoses.length + idx + 1}`,
        badgeAr: 'مقصوص من Sprite',
        badgeEn: 'From Sprite Sheet',
        emoji: '🪄',
        src: pngUrl,
        transparentDataUrl: pngUrl,
        motionKind: idx % 3 === 0 ? 'joy' : idx % 3 === 1 ? 'explain' : 'welcome',
        soundKind: idx % 3 === 0 ? 'applause' : idx % 3 === 1 ? 'explain' : 'welcome',
        accent: '#F97316',
        isCustom: true,
      }));
      const next = [...customPoses, ...created];
      setCustomPoses(next);
      saveCustomTeacherPoses(next);
      setPoseThumbs((prev) => {
        const copy = { ...prev };
        created.forEach((p) => {
          copy[p.id] = p.transparentDataUrl || p.src;
        });
        return copy;
      });
      setUploadStatus(
        isAr ? `تم قص وتفريغ ${created.length} أوضاع بنجاح ✓` : `Added ${created.length} cutout poses ✓`
      );
      window.setTimeout(() => setUploadStatus(null), 3000);
    } catch {
      setUploadStatus(isAr ? 'تعذر معالجة ملف Sprite Sheet' : 'Sprite sheet failed');
      window.setTimeout(() => setUploadStatus(null), 2600);
    }
  };

  const handleDeleteCustomPose = (id: string) => {
    const next = customPoses.filter((p) => p.id !== id);
    setCustomPoses(next);
    saveCustomTeacherPoses(next);
  };

  const stampThumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    TEACHER_STAMPS.forEach((st) => {
      map[st.id] = renderStampDataUrl(st, language);
    });
    if (activeTheme?.stamps) {
      activeTheme.stamps.forEach((st) => {
        map[st.id] = renderStampDataUrl(st, language);
      });
    }
    return map;
  }, [language, activeTheme]);

  if (!visible) return null;

  const t = TRANSLATIONS[language];

  const filteredStamps =
    stampCategory === 'all'
      ? TEACHER_STAMPS
      : TEACHER_STAMPS.filter((s) => s.category === stampCategory);

  const filteredAnimatedStickers =
    stickerCategory === 'all'
      ? ANIMATED_STICKERS
      : stickerCategory === 'flork'
      ? ANIMATED_STICKERS.filter((s) => s.isFlork)
      : ANIMATED_STICKERS.filter((s) => s.category === stickerCategory);

  const stampSticker = (s: StickerDef) => {
    setPulseId(s.id);
    window.setTimeout(() => setPulseId(null), 450);

    const dpr = 2;
    const w = 440;
    const h = 235;
    const canvas = document.createElement('canvas');
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Transparent cutout 2D sticker — no opaque rectangular background!
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '28px sans-serif';
    ctx.fillText('✨', w / 2 - 74, 52);
    ctx.fillText('⭐', w / 2 + 74, 52);

    ctx.save();
    ctx.shadowColor = 'rgba(15,23,42,0.28)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.font = '82px sans-serif';
    ctx.fillText(s.emoji, w / 2, 70);
    ctx.restore();

    // Bold outlined 2D Arabic headline
    ctx.save();
    ctx.lineJoin = 'round';
    let fontSize = 36;
    while (fontSize > 22) {
      ctx.font = `900 ${fontSize}px Cairo, Plus Jakarta Sans, sans-serif`;
      if (ctx.measureText(s.ar).width <= w - 34) break;
      fontSize -= 2;
    }
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeText(s.ar, w / 2, 144);
    ctx.fillStyle = s.border;
    ctx.fillText(s.ar, w / 2, 144);
    ctx.restore();

    // Crisp outlined secondary line
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.font = '900 18px Plus Jakarta Sans, Cairo, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeText(s.en, w / 2, 184);
    ctx.fillStyle = s.text;
    ctx.fillText(s.en, w / 2, 184);
    ctx.restore();

    if (s.subAr) {
      const subText = language === 'ar' ? s.subAr : s.subEn || s.subAr;
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.font = '800 14px Cairo, sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(subText, w / 2, 212);
      ctx.fillStyle = '#0F172A';
      ctx.fillText(subText, w / 2, 212);
      ctx.restore();
    }

    onInsertSticker(canvas.toDataURL('image/png'), 320, 172, s.ar);
    soundEngine.playStar();
    onTriggerEffect('stars');
  };

  const EFFECTS_LIST = useMemo(() => {
    const q = effectsQuery.trim().toLowerCase();
    return CELEBRATION_EFFECT_OPTIONS.filter((fx) => {
      if (effectsCategory !== 'all' && fx.category !== effectsCategory) return false;
      if (!q) return true;
      return (
        fx.ar.toLowerCase().includes(q) ||
        fx.en.toLowerCase().includes(q) ||
        fx.id.toLowerCase().includes(q)
      );
    });
  }, [effectsCategory, effectsQuery]);

  const pinnedBoardStickers = placedKids3D.filter((it) => it.pinned);
  const totalPinnedStickers = pinnedBoardStickers.length + dockedKids3D.length;

  const renderPinnedStickersList = () => {
    if (totalPinnedStickers === 0) return null;
    return (
      <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/75 dark:bg-amber-950/30 p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-900 dark:text-amber-200">
            <Pin className="w-3.5 h-3.5 text-amber-600" />
            <span>
              {isAr
                ? `الستيكرات المثبتة حاليًا (${totalPinnedStickers})`
                : `Currently Pinned Stickers (${totalPinnedStickers})`}
            </span>
          </div>
          {(onClearAllKids3D || onClearAllDockedKids3D) && (
            <button
              type="button"
              onClick={() => {
                if (!soundMuted) soundEngine.playClick();
                onClearAllKids3D?.();
                onClearAllDockedKids3D?.();
              }}
              className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 border border-rose-300/80 dark:border-rose-700 text-rose-600 dark:text-rose-300 text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>{isAr ? 'مسح الكل' : 'Clear All'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
          {pinnedBoardStickers.map((it) => (
            <div
              key={it.instanceId}
              className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-white/95 dark:bg-slate-900/90 border border-amber-200 dark:border-amber-800/70 shadow-2xs"
            >
              <div className="w-6 h-6 shrink-0">
                <Kids3DSvgArt
                  itemId={it.itemId}
                  pose={it.pose}
                  customDataUrl={it.customDataUrl}
                  alt={isAr ? it.nameAr : it.nameEn}
                />
              </div>
              <div className="min-w-0 max-w-[110px]">
                <div className="text-[10.5px] font-black text-slate-800 dark:text-slate-100 truncate">
                  {isAr ? it.nameAr : it.nameEn}
                </div>
                <div className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400">
                  {isAr ? 'السبورة' : 'Board'}
                </div>
              </div>
              {onUnpinKids3DItem && (
                <button
                  type="button"
                  onClick={() => {
                    if (!soundMuted) soundEngine.playClick();
                    onUnpinKids3DItem(it.instanceId);
                  }}
                  className="px-1.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-900/60 hover:bg-amber-200 text-amber-800 dark:text-amber-200 text-[9.5px] font-extrabold flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                  title={isAr ? 'إلغاء تثبيت الستيكر' : 'Unpin sticker'}
                >
                  <PinOff className="w-2.5 h-2.5" />
                  <span>{isAr ? 'إلغاء التثبيت' : 'Unpin'}</span>
                </button>
              )}
              {onRemoveKids3DItem && (
                <button
                  type="button"
                  onClick={() => {
                    if (!soundMuted) soundEngine.playClick();
                    onRemoveKids3DItem(it.instanceId);
                  }}
                  className="p-0.5 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer"
                  title={isAr ? 'حذف' : 'Delete'}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}

          {dockedKids3D.map((dk) => (
            <div
              key={dk.itemId}
              className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-white/95 dark:bg-slate-900/90 border border-emerald-200 dark:border-emerald-800/70 shadow-2xs"
            >
              <div className="w-6 h-6 shrink-0">
                <Kids3DSvgArt
                  itemId={dk.itemId}
                  pose={dk.pose}
                  customDataUrl={dk.customDataUrl}
                  alt={isAr ? dk.nameAr : dk.nameEn}
                />
              </div>
              <div className="min-w-0 max-w-[110px]">
                <div className="text-[10.5px] font-black text-slate-800 dark:text-slate-100 truncate">
                  {isAr ? dk.nameAr : dk.nameEn}
                </div>
                <div className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                  {isAr ? 'الشريط السفلي' : 'Dock'}
                </div>
              </div>
              {onRemoveFromKids3DDock && (
                <button
                  type="button"
                  onClick={() => {
                    if (!soundMuted) soundEngine.playClick();
                    onRemoveFromKids3DDock(dk.itemId);
                  }}
                  className="px-1.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-900/60 hover:bg-amber-200 text-amber-800 dark:text-amber-200 text-[9.5px] font-extrabold flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                  title={isAr ? 'إلغاء تثبيت الستيكر من الشريط السفلي' : 'Unpin from dock'}
                >
                  <PinOff className="w-2.5 h-2.5" />
                  <span>{isAr ? 'إلغاء التثبيت' : 'Unpin'}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // When Sound & Visual Effects is selected, hide the full stickers/stamps/cursor menu and show ONLY the clean effects launcher;
  // tapping any effect immediately closes it too so only the board animations & audio play cleanly.
  if (tab === 'effects') {
    const effectsNode = (
      <div
        ref={panel.containerRef}
        style={panel.getFloatingStyle({ baseTransformX: '-50%' })}
        onPointerDown={() => panel.bringToFront()}
        className="fixed bottom-20 left-1/2 w-[95vw] max-w-[95vw] md:max-w-2xl"
      >
        <div
          className={`animate-ui-pop relative flex flex-col w-full rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-2xl border border-slate-200/80 dark:border-slate-700/80 p-3.5 sm:p-4 overflow-hidden ${
            panel.maximized ? 'h-full' : 'max-h-[85vh]'
          }`}
          style={panel.size.width != null || panel.size.height != null || panel.maximized ? { height: '100%' } : undefined}
        >
          <div
            onPointerDown={panel.startDrag}
            onDoubleClick={panel.resetPanel}
            className={`flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none touch-none shrink-0 ${
              panel.collapsed ? '' : 'pb-2.5 mb-2.5 border-b border-slate-200/70 dark:border-slate-800'
            }`}
            title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100 min-w-0">
              <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setTab('stamps')}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer shrink-0"
                title={isAr ? 'العودة للقائمة' : 'Back to Menu'}
              >
                {isAr ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              </button>
              <Sparkles className="w-4 h-4 text-sky-500 shrink-0" />
              <span className="truncate">{t.soundEffects}</span>
            </div>
            <PanelWindowControls
              language={language}
              collapsed={panel.collapsed}
              onToggleCollapse={panel.toggleCollapsed}
              maximized={panel.maximized}
              onToggleMaximize={panel.toggleMaximized}
              isCustomized={panel.isCustomized}
              onReset={panel.resetPanel}
              onClose={onClose}
              compact
            />
          </div>

          {!panel.collapsed && (
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5">
              {renderPinnedStickersList()}
              {(onToggleEffectsMuted || onChangeEffectsQuality) && (
                <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/90 dark:bg-slate-800/60">
                  {onToggleEffectsMuted && (
                    <button
                      type="button"
                      onClick={onToggleEffectsMuted}
                      title={
                        isAr
                          ? 'كتم/تشغيل صوت التأثيرات فقط (مستقل عن الميكروفون ومشاركة الشاشة)'
                          : 'Mute/Unmute effects audio only (independent from mic & screen share)'
                      }
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center gap-1.5 cursor-pointer border transition-colors ${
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
                            : 'Effects SFX: Muted'
                          : isAr
                          ? 'صوت التأثيرات: يعمل'
                          : 'Effects SFX: On'}
                      </span>
                    </button>
                  )}
                  {onChangeEffectsQuality && (
                    <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 p-0.5 rounded-xl">
                      {(
                        [
                          { id: 'high', ar: 'عالية', en: 'High' },
                          { id: 'balanced', ar: 'متوازنة', en: 'Balanced' },
                          { id: 'low', ar: 'خفيفة للموبايل', en: 'Mobile Lite' },
                        ] as ReadonlyArray<{ id: ThreeEffectQuality; ar: string; en: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeEffectsQuality(opt.id)}
                          className={`px-2 py-1 rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-all ${
                            effectsQuality === opt.id
                              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-300 shadow-2xs'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        >
                          {isAr ? opt.ar : opt.en}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5 flex-1 min-w-[200px]">
                  {EFFECT_CATEGORIES.map((cat) => {
                    const active = effectsCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setEffectsCategory(cat.id)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold whitespace-nowrap flex items-center gap-1 border cursor-pointer transition-all shrink-0 ${
                          active
                            ? 'border-sky-500 bg-sky-500 text-white shadow-2xs'
                            : 'border-slate-300/70 dark:border-slate-700 bg-white/70 dark:bg-slate-800/70 hover:border-sky-400/70'
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        <span>{isAr ? cat.ar : cat.en}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full sm:w-48 shrink-0">
                  <Search className="w-3.5 h-3.5 opacity-55 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={effectsQuery}
                    onChange={(e) => setEffectsQuery(e.target.value)}
                    placeholder={isAr ? 'ابحث في التأثيرات...' : 'Search effects...'}
                    className="w-full ps-8 pe-3 py-1 text-[11px] font-bold rounded-xl border border-slate-300/70 dark:border-slate-700 bg-white/90 dark:bg-slate-900/70 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTab('teacher3d');
                }}
                className="p-2.5 rounded-2xl border-2 border-orange-400/90 dark:border-orange-600/80 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/50 dark:to-amber-950/40 hover:from-orange-100 hover:to-amber-100 flex flex-col items-center gap-1 transition-all hover:-translate-y-0.5 active:scale-95 shadow-sm col-span-2 sm:col-span-2 cursor-pointer"
              >
                <span className="text-2xl leading-none">👩‍🏫</span>
                <span className="text-[11px] font-black text-center leading-tight text-orange-800 dark:text-orange-200">
                  {isAr ? 'شخصية المعلمة 3D (أوضاع متحركة)' : 'Teacher 3D Character Poses'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTab('kids3d');
                }}
                className="p-2.5 rounded-2xl border-2 border-violet-400/90 dark:border-violet-600/80 bg-gradient-to-br from-violet-50 to-fuchsia-50 dark:from-violet-950/50 dark:to-fuchsia-950/40 hover:from-violet-100 hover:to-fuchsia-100 flex flex-col items-center gap-1 transition-all hover:-translate-y-0.5 active:scale-95 shadow-sm col-span-2 sm:col-span-2 cursor-pointer"
              >
                <span className="text-2xl leading-none">🧸</span>
                <span className="text-[11px] font-black text-center leading-tight text-violet-800 dark:text-violet-200">
                  {isAr ? 'ستيكرات 3D أطفال وشخصيات كرتونية' : 'Kids 3D Stickers & Characters'}
                </span>
              </button>
              {EFFECTS_LIST.map((fx) => (
                <button
                  key={fx.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onTriggerEffect(fx.id);
                  }}
                  style={{ borderColor: fx.borderTint }}
                  className="relative p-2.5 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/60 hover:brightness-98 flex flex-col items-center gap-1 transition-all hover:-translate-y-0.5 active:scale-95 shadow-2xs cursor-pointer"
                >
                  <span
                    className="absolute top-1 start-1 min-w-[16px] h-[16px] px-1 rounded-full text-[8.5px] font-black leading-[16px] text-center text-white"
                    style={{ backgroundColor: fx.accent }}
                  >
                    {fx.refNum}
                  </span>
                  <span className="text-2xl leading-none">{fx.emoji}</span>
                  <span className="text-[11px] font-bold text-center leading-tight">
                    {isAr ? fx.ar : fx.en}
                  </span>
                </button>
              ))}
              </div>
            </div>
          )}

          {!panel.collapsed && !panel.maximized && (
            <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
          )}
        </div>
      </div>
    );
    return typeof document !== 'undefined' ? createPortal(effectsNode, document.body) : effectsNode;
  }

  const stickersNode = (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%' })}
      onPointerDown={() => panel.bringToFront()}
      className="fixed bottom-20 left-1/2 w-[95vw] max-w-[95vw] md:max-w-2xl"
    >
      <div
        className={`animate-ui-pop relative flex flex-col w-full rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_20px_50px_-12px_rgba(15,23,42,0.3)] border border-slate-200/80 dark:border-slate-700/80 p-3.5 sm:p-4 overflow-hidden ${
          panel.maximized ? 'h-full' : 'max-h-[85vh]'
        }`}
        style={panel.size.width != null || panel.size.height != null || panel.maximized ? { height: '100%' } : undefined}
      >
        <div
          onPointerDown={panel.startDrag}
          onDoubleClick={panel.resetPanel}
          className={`flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none touch-none shrink-0 ${
            panel.collapsed ? '' : 'pb-3 mb-3 border-b border-slate-200/80 dark:border-slate-800'
          }`}
          title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
        >
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800 text-xs font-bold overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                onClick={() => setTab('stamps')}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                  tab === 'stamps' ? 'bg-white dark:bg-slate-900 text-rose-600 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <StampIcon className="w-3.5 h-3.5" />
                <span>{isAr ? 'الأختام الصوتية' : 'Sound Stamps'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('stickers')}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                  tab === 'stickers' ? 'bg-white dark:bg-slate-900 text-amber-600 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>{t.stickers}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('effects')}
                className="px-3 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-900/60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.soundEffects}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('teacher3d')}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                  tab === 'teacher3d'
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm'
                    : 'text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950/40'
                }`}
              >
                <UserRound className="w-3.5 h-3.5" />
                <span>{isAr ? 'شخصية المعلمة 3D (أوضاع متحركة)' : 'Teacher 3D Character'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('kids3d')}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                  tab === 'kids3d'
                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-sm'
                    : 'text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/40'
                }`}
              >
                <SmilePlus className="w-3.5 h-3.5" />
                <span>{isAr ? 'ستيكرات 3D أطفال (جاهزة بدون API)' : 'Kids 3D Stickers'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('cursor')}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                  tab === 'cursor' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <MousePointer2 className="w-3.5 h-3.5" />
                <span>{t.cursorEffects}</span>
              </button>
            </div>
          </div>
          <PanelWindowControls
            language={language}
            collapsed={panel.collapsed}
            onToggleCollapse={panel.toggleCollapsed}
            maximized={panel.maximized}
            onToggleMaximize={panel.toggleMaximized}
            isCustomized={panel.isCustomized}
            onReset={panel.resetPanel}
            onClose={onClose}
            compact
          />
        </div>

        {!panel.collapsed && (
          <div className="flex-1 min-h-0 overflow-y-auto space-y-3">

        {/* 1. INTERACTIVE SOUND STAMPS TAB */}
        {tab === 'stamps' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
                {(
                  [
                    { id: 'all', ar: 'الكل', en: 'All' },
                    { id: 'rewards', ar: 'مكافأة وتميز', en: 'Rewards' },
                    { id: 'evaluation', ar: 'تقييم وتوجيه', en: 'Evaluation' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setStampCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      stampCategory === cat.id
                        ? 'bg-white dark:bg-slate-900 text-rose-600 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {language === 'ar' ? cat.ar : cat.en}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !stampMuted;
                    setStampMuted(next);
                    soundEngine.setStampMuted(next);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border flex items-center gap-1 ${
                    stampMuted
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 border-slate-300 dark:border-slate-700'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  {stampMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{stampMuted ? (language === 'ar' ? 'الصوت مكتوم' : 'Muted') : (language === 'ar' ? 'صوت الختم' : 'Stamp Sound')}</span>
                </button>
                {onClearBoardStamps && (
                  <button
                    type="button"
                    onClick={() => {
                      onClearBoardStamps();
                      soundEngine.playClick();
                    }}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-bold border bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'مسح أختام السبورة' : 'Clear Stamps'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/70 px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-bold text-rose-800 dark:text-rose-200">
              <span>
                {language === 'ar'
                  ? '🌸 اختاري الختم ثم انقري في أي مكان على السبورة أو داخل كتاب الـ PDF لطباعته مع الصوت!'
                  : '🌸 Pick any seal, then click anywhere on the Board or PDF page to stamp with sound!'}
              </span>
              {activeStamp && onSelectStamp && (
                <button
                  type="button"
                  onClick={() => onSelectStamp(null)}
                  className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 text-rose-600 border border-rose-300 shrink-0"
                >
                  {language === 'ar' ? 'إلغاء الختم' : 'Cancel'}
                </button>
              )}
            </div>

            {/* Active Interactive Theme Matching Stamps */}
            {activeTheme && activeTheme.stamps.length > 0 && (
              <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/30 p-2.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
                  <span className="flex items-center gap-1.5">
                    <span>{activeTheme.emoji}</span>
                    <span>
                      {language === 'ar'
                        ? `أختام ثيم: ${activeTheme.nameAr}`
                        : `${activeTheme.nameEn} Stamps`}
                    </span>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {activeTheme.stamps.map((st) => {
                    const isSelected = activeStamp?.id === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectStamp?.(st);
                          onClose();
                        }}
                        className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all hover:-translate-y-0.5 active:scale-95 ${
                          isSelected
                            ? 'border-indigo-500 bg-white dark:bg-slate-900 ring-2 ring-indigo-400 shadow-md'
                            : 'border-white/80 dark:border-slate-700/80 bg-white/85 dark:bg-slate-900/70 hover:border-indigo-400'
                        }`}
                      >
                        <img
                          src={stampThumbnails[st.id]}
                          alt={language === 'ar' ? st.ar : st.en}
                          className="w-16 h-16 object-contain drop-shadow-sm"
                        />
                        <span className="text-[11px] font-black text-center leading-tight text-slate-800 dark:text-slate-100">
                          {language === 'ar' ? st.ar : st.en}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {filteredStamps.map((st) => {
                const isSelected = activeStamp?.id === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectStamp?.(st);
                      onClose();
                    }}
                    className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all hover:-translate-y-0.5 active:scale-95 ${
                      isSelected
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 ring-2 ring-rose-400 shadow-md'
                        : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 hover:border-rose-400'
                    }`}
                  >
                    <img
                      src={stampThumbnails[st.id]}
                      alt={language === 'ar' ? st.ar : st.en}
                      className="w-24 h-24 object-contain drop-shadow-md"
                    />
                    <span className="text-xs font-black text-center leading-tight text-slate-900 dark:text-slate-100">
                      {language === 'ar' ? st.ar : st.en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. ANIMATED & 3D BOARD STICKERS TAB */}
        {tab === 'stickers' && (
          <div className="space-y-4">
            {/* Animated & 3D Sound Stickers Section */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'all', ar: 'الكل', en: 'All' },
                      { id: 'flork', ar: 'فلوك 3D (30)', en: 'Flork 3D (30)' },
                      { id: 'encourage', ar: 'تحفيز وتشجيع', en: 'Encourage' },
                      { id: 'attention', ar: 'انتباه وتفكير', en: 'Attention' },
                      { id: 'fun', ar: 'مفاجآت ومرح', en: 'Fun' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setStickerCategory(cat.id)}
                      className={`px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 transition-all ${
                        stickerCategory === cat.id
                          ? 'bg-white dark:bg-slate-900 text-amber-600 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {language === 'ar' ? cat.ar : cat.en}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setPrefer3D((v) => !v);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-black border flex items-center gap-1 whitespace-nowrap shrink-0 transition-all ${
                      prefer3D
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                    title={
                      language === 'ar'
                        ? 'تشغيل العرض التفاعلي ثلاثي الأبعاد عند اختيار أي استيكر'
                        : 'Open stickers as interactive 3D models'
                    }
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? (prefer3D ? 'وضع 3D' : '2D مفرّغ ✓') : prefer3D ? '3D Mode' : '2D Cutout ✓'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const next = !stickerMuted;
                      setStickerMuted(next);
                      soundEngine.setStickerMuted(next);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border flex items-center gap-1 whitespace-nowrap shrink-0 ${
                      stickerMuted
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 border-slate-300 dark:border-slate-700'
                        : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                    }`}
                  >
                    {stickerMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>
                      {stickerMuted
                        ? language === 'ar'
                          ? 'مكتوم'
                          : 'Muted'
                        : language === 'ar'
                        ? 'الصوت'
                        : 'Audio'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {filteredAnimatedStickers.map((st) => (
                  <div
                    key={st.id}
                    style={{
                      background: `linear-gradient(135deg, ${st.gradFrom}, ${st.gradTo})`,
                      borderColor: st.border,
                    }}
                    className={`relative p-2.5 rounded-2xl border-2 flex items-center gap-2 text-slate-900 shadow-sm hover:shadow-lg transition-all text-start transform-gpu hover:[transform:perspective(600px)_rotateX(5deg)_rotateY(-5deg)_translateY(-2px)] ${
                      pulseId === st.id ? 'animate-pop ring-2 ring-amber-400' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPulseId(st.id);
                        window.setTimeout(() => setPulseId(null), 440);
                        onTriggerAnimatedSticker?.(st, prefer3D);
                        onClose();
                      }}
                      className="flex-1 min-w-0 flex items-center gap-2 text-start active:scale-95"
                    >
                      {st.imageUrl ? (
                        <img
                          src={st.imageUrl}
                          alt={language === 'ar' ? st.ar : st.en}
                          className="w-13 h-13 rounded-xl bg-white/95 object-contain p-0.5 border border-white shrink-0 shadow-xs"
                        />
                      ) : (
                        <div className="relative w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center shrink-0">
                          <span className="text-2xl leading-none">{st.emoji}</span>
                          <span className="absolute -top-1.5 -end-1.5 text-xs">{st.accentEmoji}</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-black leading-tight line-clamp-2">
                          {language === 'ar' ? st.ar : st.en}
                        </div>
                        <div style={{ color: st.border }} className="text-[10px] font-extrabold truncate mt-0.5">
                          {prefer3D ? `3D · ${language === 'ar' ? st.badgeAr : st.badgeEn}` : (language === 'ar' ? st.badgeAr : st.badgeEn)}
                        </div>
                      </div>
                    </button>
                    {st.imageUrl && (
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          setPulseId(st.id);
                          window.setTimeout(() => setPulseId(null), 440);
                          soundEngine.playStickerSound(st.soundKind);
                          const urlToInsert = prefer3D
                            ? await renderSticker3DCardDataUrl(st, language)
                            : await renderCutoutStickerDataUrl(st.imageUrl!);
                          onInsertSticker(
                            urlToInsert || st.imageUrl!,
                            260,
                            260,
                            language === 'ar' ? st.ar : st.en,
                            st.soundKind
                          );
                          onClose();
                        }}
                        className="p-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-700 border border-white/80 shadow-xs shrink-0"
                        title={
                          language === 'ar'
                            ? prefer3D
                              ? 'إدراج كبطاقة 3D على السبورة'
                              : 'إدراج على السبورة مباشرة'
                            : prefer3D
                            ? 'Insert as 3D card on board'
                            : 'Insert onto Board'
                        }
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Static Board Stickers (Preserved) */}
            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-extrabold text-rose-600 dark:text-rose-400">
                <span>
                  ✨{' '}
                  {language === 'ar'
                    ? 'ملصقات تفاعلية وتشجيعية باسم رضوى الشافعي (انقري للإدراج المباشر على السبورة)'
                    : "Tr. Radwa El-Shafe'y Board Stickers (Click to insert)"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {STICKERS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => stampSticker(s)}
                    style={{
                      background: `linear-gradient(135deg, ${s.bg}, ${s.bg2})`,
                      borderColor: s.border,
                      color: s.text,
                    }}
                    className={`p-3 rounded-2xl border-2 flex items-center gap-2.5 shadow-sm hover:shadow-lg active:scale-95 transition-all text-start ${s.motionClass} ${
                      pulseId === s.id ? 'animate-bounce ring-2 ring-amber-400' : ''
                    }`}
                  >
                    <span className="text-3xl shrink-0">{s.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black leading-tight truncate">{s.ar}</div>
                      <div className="text-[10px] font-bold opacity-85 truncate mt-0.5">{s.en}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. TEACHER 3D ANIMATED CHARACTER POSES TAB */}
        {tab === 'teacher3d' && (
          <div className="space-y-3">
            {/* Quick Controls Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-r from-orange-50/90 to-amber-50/90 dark:from-orange-950/40 dark:to-amber-950/30 border border-orange-200/80 dark:border-orange-800/60 px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateTeacherCharSettings?.({
                      displayMode: teacherCharSettings.displayMode === 'walk' ? 'corner' : 'walk',
                    });
                  }}
                  className={`px-2.5 py-1 rounded-xl border flex items-center gap-1 cursor-pointer transition-all ${
                    teacherCharSettings.displayMode === 'walk'
                      ? 'bg-orange-500 text-white border-orange-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-orange-200 dark:border-orange-800'
                  }`}
                >
                  <Footprints className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مرور عبر السبورة' : 'Walk Across'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateTeacherCharSettings?.({ displayMode: 'corner' });
                  }}
                  className={`px-2.5 py-1 rounded-xl border flex items-center gap-1 cursor-pointer transition-all ${
                    teacherCharSettings.displayMode === 'corner'
                      ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-orange-200 dark:border-orange-800'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>{isAr ? 'ظهور في الزاوية' : 'Corner Stage'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateTeacherCharSettings?.({ autoClose: !teacherCharSettings.autoClose });
                  }}
                  className={`px-2.5 py-1 rounded-xl border flex items-center gap-1 cursor-pointer transition-all ${
                    teacherCharSettings.autoClose
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>{isAr ? (teacherCharSettings.autoClose ? 'إغلاق تلقائي' : 'مثبّتة') : teacherCharSettings.autoClose ? 'Auto-Close' : 'Stay Open'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onUpdateTeacherCharSettings?.({ soundEnabled: !teacherCharSettings.soundEnabled });
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                  teacherCharSettings.soundEnabled
                    ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-300 border-orange-300 dark:border-orange-700'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700'
                }`}
              >
                {teacherCharSettings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{isAr ? (teacherCharSettings.soundEnabled ? 'الصوت مفعّل' : 'مكتوم') : teacherCharSettings.soundEnabled ? 'Sound On' : 'Muted'}</span>
              </button>
            </div>

            <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 px-1">
              {isAr
                ? '✨ اضغطي على أي وضع لتظهر الشخصية مفرّغة الخلفية تماماً بحركة 3D وتنفس حي فوق السبورة (وتستجيب للمس/الماوس):'
                : '✨ Tap any pose to display the transparent 3D character over the whiteboard with pointer parallax tilt:'}
            </div>

            {/* Poses Grid with Transparent Cutout Previews */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {allTeacherPoses.map((pose) => {
                const thumb = poseThumbs[pose.id] || pose.transparentDataUrl;
                return (
                  <div
                    key={pose.id}
                    className="group relative rounded-2xl border-2 border-orange-200/80 dark:border-orange-900/70 bg-gradient-to-b from-white/95 to-orange-50/70 dark:from-slate-800/85 dark:to-slate-900/90 hover:border-orange-500 hover:shadow-lg transition-all p-2 flex flex-col items-center gap-1.5"
                  >
                    {pose.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCustomPose(pose.id);
                        }}
                        className="absolute top-1.5 end-1.5 p-1 rounded-lg bg-white/90 dark:bg-slate-900/90 text-rose-500 hover:bg-rose-50 shadow-xs z-10 cursor-pointer"
                        title={isAr ? 'حذف الوضع المخصص' : 'Delete custom pose'}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onTriggerTeacherPose?.(pose);
                        onClose();
                      }}
                      className="w-full flex flex-col items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <div className="w-full h-28 flex items-center justify-center overflow-visible">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={isAr ? pose.labelAr : pose.labelEn}
                            className="h-26 w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1 drop-shadow-[0_8px_10px_rgba(15,23,42,0.22)]"
                            draggable={false}
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full border-3 border-orange-400 border-t-transparent animate-spin" />
                        )}
                      </div>
                      <div className="text-center w-full">
                        <div className="text-xs font-black text-slate-900 dark:text-slate-100 leading-tight truncate">
                          {pose.emoji} {isAr ? pose.labelAr : pose.labelEn}
                        </div>
                        <div
                          className="text-[10px] font-bold truncate mt-0.5"
                          style={{ color: pose.accent }}
                        >
                          {isAr ? pose.badgeAr : pose.badgeEn}
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Future Customization: Upload Individual Transparent Cutout or Sprite Sheet */}
            <div className="rounded-2xl border border-dashed border-orange-300 dark:border-orange-800/80 bg-orange-50/40 dark:bg-slate-800/40 p-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-orange-300 dark:border-orange-700 hover:bg-orange-50 dark:hover:bg-orange-950/50 text-xs font-extrabold text-orange-700 dark:text-orange-300 flex items-center gap-1.5 cursor-pointer shadow-2xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isAr ? 'رفع صورة مفرّغة' : 'Upload Cutout'}</span>
                  <input type="file" accept="image/png,image/webp,image/jpeg" onChange={handleUploadSinglePose} className="hidden" />
                </label>

                <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1 text-[11px] font-bold">
                  <Grid2x2 className="w-3.5 h-3.5 text-orange-500" />
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={sheetCols}
                    onChange={(e) => setSheetCols(Math.max(1, Math.min(6, Number(e.target.value) || 2)))}
                    className="w-8 text-center bg-transparent outline-none"
                    title={isAr ? 'عدد الأعمدة' : 'Columns'}
                  />
                  <span className="opacity-50">×</span>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={sheetRows}
                    onChange={(e) => setSheetRows(Math.max(1, Math.min(6, Number(e.target.value) || 2)))}
                    className="w-8 text-center bg-transparent outline-none"
                    title={isAr ? 'عدد الصفوف' : 'Rows'}
                  />
                  <label className="ms-1 px-2 py-0.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-extrabold cursor-pointer whitespace-nowrap">
                    {isAr ? 'قص Sprite' : 'Slice Sheet'}
                    <input type="file" accept="image/png,image/webp,image/jpeg" onChange={handleUploadSpriteSheet} className="hidden" />
                  </label>
                </div>
              </div>

              {uploadStatus && (
                <span className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
                  {uploadStatus}
                </span>
              )}
            </div>
          </div>
        )}

        {/* 4. KIDS 3D PROCEDURAL STICKERS + ANIMATED 3D CARTOON CHARACTERS (ZERO API) */}
        {tab === 'kids3d' && (() => {
          const allCombined = [...ALL_KIDS_3D_ITEMS, ...customKids3D];
          const q = kids3DSearch.trim().toLowerCase();
          const filtered = allCombined.filter((item) => {
            if (kids3DSubTab === 'core' && item.category !== 'core') return false;
            if (kids3DSubTab === 'characters' && !item.isCharacter) return false;
            if (kids3DSubTab === 'custom' && item.category !== 'custom') return false;
            if (!q) return true;
            return (
              item.nameAr.toLowerCase().includes(q) ||
              item.nameEn.toLowerCase().includes(q) ||
              item.badgeAr.toLowerCase().includes(q) ||
              item.badgeEn.toLowerCase().includes(q) ||
              item.keywords.some((kw) => kw.toLowerCase().includes(q))
            );
          });

          const handleUploadLocalKidsSticker = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              const dataUrl = String(reader.result || '');
              if (!dataUrl) return;
              const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 26) || (isAr ? 'ستيكر محلي' : 'Local Sticker');
              const added: Kids3DItemDef = {
                id: `custom-k3d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                category: 'custom',
                nameAr: cleanName,
                nameEn: cleanName,
                badgeAr: file.type === 'image/gif' ? 'GIF متحرك محلي' : 'صورة محلية',
                badgeEn: file.type === 'image/gif' ? 'Local GIF' : 'Local Image',
                accent: '#7C3AED',
                secondary: '#EC4899',
                keywords: [cleanName.toLowerCase(), 'custom', 'gif', 'مخصص'],
                motion: 'walk-wave',
                sound: 'star',
                customDataUrl: dataUrl,
              };
              const next = [added, ...customKids3D];
              setCustomKids3D(next);
              saveCustomKids3D(next);
              setKids3DSubTab('custom');
              setKids3DUploadMsg(isAr ? 'تمت إضافة الستيكر المحلي ✓' : 'Local sticker added ✓');
              window.setTimeout(() => setKids3DUploadMsg(null), 2600);
            };
            reader.readAsDataURL(file);
          };

          const handleDeleteCustomKids3D = (id: string) => {
            const next = customKids3D.filter((it) => it.id !== id);
            setCustomKids3D(next);
            saveCustomKids3D(next);
          };

          return (
            <div className="space-y-3">
              {/* Top Search & Actions Row */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex-1 min-w-[180px] relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="text"
                    value={kids3DSearch}
                    onChange={(e) => setKids3DSearch(e.target.value)}
                    placeholder={
                      isAr
                        ? 'ابحثي بالعربي أو الإنجليزي: تصفيق، ديناصور، ملكة الجليد، robot...'
                        : 'Search AR/EN: clap, star, dino, robot, owl...'
                    }
                    className="w-full ps-8 pe-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold outline-none focus:border-violet-500"
                  />
                </div>

                <label className="px-2.5 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/50 border border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer hover:bg-violet-100 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isAr ? 'رفع صورة / GIF' : 'Upload GIF/Img'}</span>
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg,image/gif"
                    onChange={handleUploadLocalKidsSticker}
                    className="hidden"
                  />
                </label>

                {onClearAllKids3D && placedKids3DCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!soundMuted) soundEngine.playClick();
                      onClearAllKids3D();
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-300 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isAr ? `مسح الكل (${placedKids3DCount})` : `Clear All (${placedKids3DCount})`}</span>
                  </button>
                )}
              </div>

              {/* Sub-category filter bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'all', ar: `الكل (${allCombined.length})`, en: `All (${allCombined.length})` },
                      { id: 'core', ar: 'ستيكرات 3D (10)', en: '3D Stickers (10)' },
                      { id: 'characters', ar: 'شخصيات كرتونية متحركة 3D (16)', en: 'Cartoon 3D Characters (16)' },
                      { id: 'custom', ar: `مرفوعاتي (${customKids3D.length})`, en: `My Uploads (${customKids3D.length})` },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setKids3DSubTab(sub.id)}
                      className={`px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                        kids3DSubTab === sub.id
                          ? 'bg-white dark:bg-slate-900 text-violet-600 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isAr ? sub.ar : sub.en}
                    </button>
                  ))}
                </div>

                <span className="text-[10px] font-bold flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  {soundMuted ? <VolumeX className="w-3 h-3 text-rose-500" /> : <Volume2 className="w-3 h-3 text-emerald-600" />}
                  {isAr ? (soundMuted ? 'الصوت مكتوم' : 'جاهز بدون API') : soundMuted ? 'Muted' : 'Ready · Zero API'}
                </span>
              </div>

              {kids3DUploadMsg && (
                <div className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 px-1">
                  {kids3DUploadMsg}
                </div>
              )}

              {/* Compact Pinned Stickers Manager List */}
              {renderPinnedStickersList()}

              {/* Grid of Procedural 3D Stickers & Cartoon 3D Characters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {filtered.map((item) => {
                  const chosenPose: Kids3DPoseId = charPosePick[item.id] || item.defaultPose || 'welcome';
                  return (
                    <div
                      key={item.id}
                      className="group relative rounded-2xl border-2 border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-b from-white to-slate-50/90 dark:from-slate-800/80 dark:to-slate-900/90 hover:border-violet-400 hover:shadow-lg transition-all p-2 flex flex-col items-center gap-1.5"
                    >
                      {item.category === 'custom' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCustomKids3D(item.id);
                          }}
                          className="absolute top-1.5 end-1.5 p-1 rounded-lg bg-white/90 dark:bg-slate-900/90 text-rose-500 hover:bg-rose-50 shadow-xs z-10 cursor-pointer"
                          title={isAr ? 'حذف' : 'Delete'}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onSpawnKids3DSticker?.(item, chosenPose);
                          onClose();
                        }}
                        className="w-full flex flex-col items-center gap-1 cursor-pointer active:scale-95"
                      >
                        <div className="w-20 h-20 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1">
                          <Kids3DSvgArt
                            itemId={item.id}
                            pose={chosenPose}
                            customDataUrl={item.customDataUrl}
                            alt={isAr ? item.nameAr : item.nameEn}
                          />
                        </div>
                        <div className="text-center w-full">
                          <div className="text-[11px] font-black text-slate-900 dark:text-slate-100 leading-tight truncate">
                            {isAr ? item.nameAr : item.nameEn}
                          </div>
                          <div
                            className="text-[9.5px] font-bold truncate mt-0.5"
                            style={{ color: item.accent }}
                          >
                            {isAr ? item.badgeAr : item.badgeEn}
                          </div>
                        </div>
                      </button>

                      {/* Interactive 2-3 Pose Switcher Pills for Cartoon Characters */}
                      {item.isCharacter && item.poses && (
                        <div className="flex items-center justify-center gap-1 pt-0.5">
                          {item.poses.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCharPosePick((prev) => ({ ...prev, [item.id]: p.id }));
                              }}
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer transition-all ${
                                chosenPose === p.id
                                  ? 'bg-violet-600 text-white border-violet-600'
                                  : 'bg-white/80 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-violet-400'
                              }`}
                              title={isAr ? p.labelAr : p.labelEn}
                            >
                              {p.emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {filtered.length === 0 && (
                <div className="py-6 text-center text-xs font-bold text-slate-500">
                  {isAr ? 'لا توجد نتائج مطابقة للبحث — جربي كلمة أخرى أو ارفعي صورة/GIF محلية.' : 'No matching stickers found — try another search or upload a local GIF/image.'}
                </div>
              )}
            </div>
          );
        })()}

        {tab === 'cursor' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 px-3 py-2 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                {language === 'ar'
                  ? 'اختاري تأثير المؤشر المناسب للدرس أو أعيديه للوضع الطبيعي:'
                  : 'Choose an engaging cursor trail/companion or reset to standard:'}
              </span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCursorMode('normal');
                }}
                className={`px-3 py-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                  cursorMode === 'normal'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:border-indigo-400'
                }`}
              >
                🖱️ {language === 'ar' ? 'إيقاف (مؤشر طبيعي)' : 'Off (Standard Cursor)'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'normal', label: t.cursorNormal, icon: '🖱️' },
                  { id: 'miniCursors', label: t.cursorMiniCursors, icon: '🖱️' },
                  { id: 'trailingDot', label: t.cursorTrailingDot, icon: '🧲' },
                  { id: 'glowRings', label: t.cursorGlowRings, icon: '💫' },
                  { id: 'ripples', label: t.cursorRipples, icon: '💧' },
                  { id: 'ribbon', label: t.cursorRibbon, icon: '🌈' },
                  { id: 'neon', label: t.cursorNeon, icon: '⚡' },
                  { id: 'stars', label: t.cursorStars, icon: '🌟' },
                  { id: 'cat', label: t.cursorCat, icon: '🐱' },
                  { id: 'octopus', label: t.cursorOctopus, icon: '🐙' },
                  { id: 'laserDot', label: t.cursorLaserDot, icon: '🔴' },
                  { id: 'haloSpotlight', label: t.cursorHaloSpotlight, icon: '🔆' },
                  { id: 'pointerWand', label: t.cursorPointerWand, icon: '🪄' },
                  { id: 'butterflies', label: t.cursorButterflies, icon: '🦋' },
                  { id: 'fireflies', label: t.cursorFireflies, icon: '✨' },
                  { id: 'bubbles', label: t.cursorBubbles, icon: '🫧' },
                  { id: 'magicDust', label: t.cursorMagicDust, icon: '🌠' },
                  { id: 'geoBurst', label: t.cursorGeoBurst, icon: '🔷' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCursorMode(c.id);
                  }}
                  className={`p-2.5 rounded-2xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer ${
                    cursorMode === c.id
                      ? 'bg-indigo-600 text-white border-indigo-700 shadow-md shadow-indigo-600/20'
                      : 'bg-slate-50/90 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  <span className="text-xl">{c.icon}</span>
                  <span className="text-center leading-tight">{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
          </div>
        )}

        {!panel.collapsed && !panel.maximized && (
          <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(stickersNode, document.body) : stickersNode;
};

