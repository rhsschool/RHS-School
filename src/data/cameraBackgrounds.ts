export type CameraBgMode = 'none' | 'blur' | 'transparent' | 'color' | 'image';

export type CameraToneFilter =
  | 'none'
  | 'softGlow'
  | 'peach'
  | 'goldenHour'
  | 'warm'
  | 'cool'
  | 'mintFresh'
  | 'vivid'
  | 'dreamy'
  | 'cinematic'
  | 'vintage'
  | 'bw';

export type CameraCartoonStyle =
  | 'none'
  | 'cartoon3d'
  | 'comic'
  | 'anime'
  | 'sketch'
  | 'oilPaint'
  | 'popArt';

export type CameraFunCategory = 'hats' | 'headwear' | 'wigs' | 'effects';

export type CameraAvatarId =
  | 'bear'
  | 'princess'
  | 'cat'
  | 'bunny'
  | 'robot'
  | 'fox'
  | 'penguin'
  | 'elephant'
  | 'teacher'
  | 'superhero';

export type CameraAvatarCategory = 'all' | 'animals' | 'characters' | 'educational' | 'custom';

export type AvatarResponsiveness = 'fast' | 'balanced' | 'smooth';

export interface CustomAvatarSettings {
  faceScale: number; // 0.7..1.4
  headOffsetY: number; // -0.25..0.25
  mouthY: number; // 0.50..0.82 (normalized inside avatar portrait)
  mouthSensitivity: number; // 0.6..2.2
  eyeY: number; // 0.28..0.55
  eyeSpacing: number; // 0.14..0.34
  removeBg: boolean;
  edgeFeather: number; // 0..8
  showAnimatedEyes: boolean;
  showAnimatedMouth: boolean;
}

export const DEFAULT_CUSTOM_AVATAR_SETTINGS: CustomAvatarSettings = {
  faceScale: 1,
  headOffsetY: 0,
  mouthY: 0.66,
  mouthSensitivity: 1.25,
  eyeY: 0.42,
  eyeSpacing: 0.21,
  removeBg: true,
  edgeFeather: 3,
  showAnimatedEyes: true,
  showAnimatedMouth: true,
};

export interface CustomAvatarRecord {
  id: string;
  name: string;
  dataUrl: string;
  settings: CustomAvatarSettings;
  createdAt: number;
}

export const CAMERA_AVATAR_CATEGORIES: Array<{
  id: CameraAvatarCategory;
  ar: string;
  en: string;
}> = [
  { id: 'all', ar: 'الكل', en: 'All' },
  { id: 'animals', ar: 'حيوانات', en: 'Animals' },
  { id: 'characters', ar: 'شخصيات', en: 'Characters' },
  { id: 'educational', ar: 'تعليمي', en: 'Edu' },
  { id: 'custom', ar: 'مرفوعة', en: 'Custom' },
];

export const CAMERA_AVATARS: Array<{
  id: CameraAvatarId;
  category: Exclude<CameraAvatarCategory, 'all' | 'custom'>;
  emoji: string;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  swatch: string;
}> = [
  {
    id: 'bear',
    category: 'animals',
    emoji: '🧸',
    ar: 'دبة لطيفة',
    en: 'Cute Bear',
    descAr: 'دبة عسلية مرحة بأذنين تتحركان معك',
    descEn: 'Sweet honey bear with bouncy ears',
    swatch: 'linear-gradient(135deg,#F5C18A,#B46938)',
  },
  {
    id: 'princess',
    category: 'characters',
    emoji: '👸',
    ar: 'أميرة',
    en: 'Princess',
    descAr: 'أميرة بتاج لامع وعيون معبّرة',
    descEn: 'Sparkling princess with crystal tiara',
    swatch: 'linear-gradient(135deg,#FBCFE8,#F472B6,#FBBF24)',
  },
  {
    id: 'cat',
    category: 'animals',
    emoji: '🐱',
    ar: 'قطة',
    en: 'Cat',
    descAr: 'قطة ظريفة بشوارب وجرس ذهبي',
    descEn: 'Playful kitty with whiskers & bell',
    swatch: 'linear-gradient(135deg,#FEF3C7,#FB923C)',
  },
  {
    id: 'bunny',
    category: 'animals',
    emoji: '🐰',
    ar: 'أرنب',
    en: 'Bunny',
    descAr: 'أرنب أبيض ناعم بأذنين متمايلتين',
    descEn: 'Fluffy bunny with floppy ears',
    swatch: 'linear-gradient(135deg,#F8FAFC,#F9A8D4)',
  },
  {
    id: 'robot',
    category: 'educational',
    emoji: '🤖',
    ar: 'روبوت تعليمي',
    en: 'Edu Robot',
    descAr: 'روبوت ذكي بشاشة صوت وهوائي مضيء',
    descEn: 'Smart teacher bot with LED face',
    swatch: 'linear-gradient(135deg,#38BDF8,#6366F1)',
  },
  {
    id: 'fox',
    category: 'animals',
    emoji: '🦊',
    ar: 'ثعلب صغير',
    en: 'Little Fox',
    descAr: 'ثعلب ذكي بأذنين حادتين ووشاح دافئ',
    descEn: 'Clever fox with pointy ears & scarf',
    swatch: 'linear-gradient(135deg,#FDBA74,#EA580C)',
  },
  {
    id: 'penguin',
    category: 'animals',
    emoji: '🐧',
    ar: 'بطريق',
    en: 'Penguin',
    descAr: 'بطريق ظريف بمنقار يتكلم وربطة عنق',
    descEn: 'Cheerful penguin with talking beak',
    swatch: 'linear-gradient(135deg,#38BDF8,#1E293B)',
  },
  {
    id: 'elephant',
    category: 'animals',
    emoji: '🐘',
    ar: 'فيل صغير',
    en: 'Baby Elephant',
    descAr: 'فيل لطيف بأذنين كبيرتين وخرطوم متمايل',
    descEn: 'Gentle baby elephant with big ears',
    swatch: 'linear-gradient(135deg,#CBD5E1,#64748B)',
  },
  {
    id: 'teacher',
    category: 'educational',
    emoji: '👩‍🏫',
    ar: 'معلمة كرتونية',
    en: 'Cartoon Teacher',
    descAr: 'معلمة ودودة بنظارة وحجاب أنيق',
    descEn: 'Friendly teacher with glasses & hijab',
    swatch: 'linear-gradient(135deg,#6EE7B7,#0D9488)',
  },
  {
    id: 'superhero',
    category: 'characters',
    emoji: '🦸',
    ar: 'بطل خارق',
    en: 'Superhero',
    descAr: 'بطل شجاع بقناع ونجمة ذهبية متألقة',
    descEn: 'Brave hero with mask & golden star',
    swatch: 'linear-gradient(135deg,#EF4444,#2563EB)',
  },
];

export type CameraFunFilter =
  | 'none'
  // Effects & Expressions
  | 'sparkles'
  | 'crown'
  | 'royalTiara'
  | 'flowerCrown'
  | 'angelHalo'
  | 'devilHorns'
  | 'catEars'
  | 'bunnyEars'
  | 'butterflies'
  | 'heartEyes'
  | 'coolGlasses'
  | 'nerdGlasses'
  | 'rainbowHalo'
  | 'musicNotes'
  | 'fireAura'
  | 'mustache'
  | 'hearts'
  | 'snowFlakes'
  // Hats
  | 'partyHat'
  | 'graduationCap'
  | 'chefHat'
  | 'pirate'
  | 'wizardHat'
  | 'cowboyHat'
  | 'topHat'
  | 'cap'
  | 'beret'
  | 'sunHat'
  | 'explorerHat'
  // Headwear / Scarves / Turbans
  | 'hijabTurkish'
  | 'hijabEmerald'
  | 'hijabRose'
  | 'hijabNavy'
  | 'turbanRoyal'
  | 'bandana'
  // Wigs
  | 'wigLongBrown'
  | 'wigBlondeBob'
  | 'wigCurlyAfro'
  | 'wigRainbow'
  | 'wigSilver'
  | 'wigPinkAnime';

export interface SavedCameraBgImage {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: number;
}

export interface CameraBgSettings {
  mode: CameraBgMode;
  blurStrength: number; // 4..26 px
  solidColor: string;
  presetId: string; // built-in preset id | 'custom' | `saved:${id}`
  customImageSrc: string | null; // kept for legacy / active fallback
  sensitivity: number; // 15..85 (used for fallback / chroma / bg-diff mode)
  feather: number; // 0..10 px
  chromaColor: 'auto' | 'green' | 'blue';
  // Beauty & lighting
  beautySmooth: number; // 0..100
  brightness: number; // 80..135 (%)
  warmth: number; // 0..100
  toneFilter: CameraToneFilter;
  // Real-time Cartoon / Anime transform
  cartoonStyle: CameraCartoonStyle;
  cartoonIntensity: number; // 20..100
  // Hats, Headwear, Wigs & Funny animated filters
  funFilter: CameraFunFilter;
  // Manual quick-fit adjustment (offset & scale)
  filterOffsetY: number; // -40..40 (% of face height)
  filterScale: number; // 70..145 (%)
  // Invisible Head Occluder toggle (hides rear portions behind the real head)
  occluderEnabled: boolean;
  // Live Avatar / Puppet Mode (full animated cartoon character synced to face blendshapes)
  avatarEnabled: boolean;
  avatarId: CameraAvatarId;
  customAvatarId: string | null;
  avatarResponsiveness: AvatarResponsiveness;
}

export const CAMERA_BG_STORAGE_KEY = 'rhs_camera_bg_prefs_v1';
export const CAMERA_CUSTOM_BGS_LS_KEY = 'rhs_camera_custom_bgs_v1';
export const CAMERA_CUSTOM_AVATARS_LS_KEY = 'rhs_custom_avatars_v1';
const CAMERA_CUSTOM_AVATARS_DB = 'rhs_custom_avatars_db_v1';
const CAMERA_CUSTOM_AVATARS_STORE = 'avatars';
const CAMERA_CUSTOM_BGS_DB = 'rhs_camera_bgs_db_v1';
const CAMERA_CUSTOM_BGS_STORE = 'backgrounds';

export const DEFAULT_CAMERA_BG_SETTINGS: CameraBgSettings = {
  mode: 'none',
  blurStrength: 12,
  solidColor: '#0F172A',
  presetId: 'classroom',
  customImageSrc: null,
  sensitivity: 42,
  feather: 3,
  chromaColor: 'auto',
  beautySmooth: 0,
  brightness: 100,
  warmth: 0,
  toneFilter: 'none',
  cartoonStyle: 'none',
  cartoonIntensity: 68,
  funFilter: 'none',
  filterOffsetY: 0,
  filterScale: 100,
  occluderEnabled: true,
  avatarEnabled: false,
  avatarId: 'bear',
  customAvatarId: null,
  avatarResponsiveness: 'fast',
};

export interface CameraBgSolidPreset {
  id: string;
  color: string;
  ar: string;
  en: string;
}

export const CAMERA_BG_SOLID_COLORS: CameraBgSolidPreset[] = [
  { id: 'slate', color: '#0F172A', ar: 'كحلي ليلي', en: 'Night Slate' },
  { id: 'sky', color: '#0284C7', ar: 'أزرق تعليمي', en: 'Edu Blue' },
  { id: 'emerald', color: '#047857', ar: 'أخضر هادئ', en: 'Calm Green' },
  { id: 'chroma', color: '#00B140', ar: 'أخضر كروما', en: 'Chroma Green' },
  { id: 'cream', color: '#FFFBEB', ar: 'أبيض دافئ', en: 'Warm Cream' },
  { id: 'lavender', color: '#6D28D9', ar: 'بنفسجي ملكي', en: 'Royal Violet' },
  { id: 'rose', color: '#BE123C', ar: 'وردي ناعم', en: 'Soft Rose' },
  { id: 'sand', color: '#D6C7B2', ar: 'بيج دافئ', en: 'Warm Sand' },
];

export const CAMERA_TONE_FILTERS: Array<{
  id: CameraToneFilter;
  ar: string;
  en: string;
  swatch: string;
}> = [
  { id: 'none', ar: 'طبيعي', en: 'Natural', swatch: 'linear-gradient(135deg,#e2e8f0,#94a3b8)' },
  { id: 'softGlow', ar: 'توهج ناعم', en: 'Soft Glow', swatch: 'linear-gradient(135deg,#fef3c7,#fbcfe8)' },
  { id: 'peach', ar: 'خوخي مشرق', en: 'Peach Glow', swatch: 'linear-gradient(135deg,#ffedd5,#fda4af)' },
  { id: 'goldenHour', ar: 'الساعة الذهبية', en: 'Golden Hr', swatch: 'linear-gradient(135deg,#fde047,#f97316)' },
  { id: 'warm', ar: 'دافئ', en: 'Warm', swatch: 'linear-gradient(135deg,#fed7aa,#fb923c)' },
  { id: 'cool', ar: 'بارد نقي', en: 'Cool', swatch: 'linear-gradient(135deg,#e0f2fe,#38bdf8)' },
  { id: 'mintFresh', ar: 'منعش', en: 'Mint Fresh', swatch: 'linear-gradient(135deg,#d1fae5,#2dd4bf)' },
  { id: 'vivid', ar: 'زاهي', en: 'Vivid', swatch: 'linear-gradient(135deg,#34d399,#818cf8)' },
  { id: 'dreamy', ar: 'حالم', en: 'Dreamy', swatch: 'linear-gradient(135deg,#f5d0fe,#93c5fd)' },
  { id: 'cinematic', ar: 'سينمائي', en: 'Cinematic', swatch: 'linear-gradient(135deg,#0f766e,#d97706)' },
  { id: 'vintage', ar: 'عتيق', en: 'Vintage', swatch: 'linear-gradient(135deg,#d6d3d1,#b45309)' },
  { id: 'bw', ar: 'أبيض وأسود', en: 'B&W', swatch: 'linear-gradient(135deg,#f8fafc,#1e293b)' },
];

export const CAMERA_CARTOON_STYLES: Array<{
  id: CameraCartoonStyle;
  emoji: string;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  swatch: string;
}> = [
  {
    id: 'none',
    emoji: '📷',
    ar: 'طبيعي',
    en: 'Original',
    descAr: 'الصورة الطبيعية بدون تحويل',
    descEn: 'Original camera feed',
    swatch: 'linear-gradient(135deg,#e2e8f0,#94a3b8)',
  },
  {
    id: 'cartoon3d',
    emoji: '🧸',
    ar: 'كرتون 3D',
    en: '3D Cartoon',
    descAr: 'ألوان ناعمة مبهجة بملامح كرتونية',
    descEn: 'Soft vibrant 3D cartoon',
    swatch: 'linear-gradient(135deg,#fb923c,#f472b6,#38bdf8)',
  },
  {
    id: 'anime',
    emoji: '✨',
    ar: 'أنمي مشرق',
    en: 'Anime',
    descAr: 'إشراقة باستيل مع خطوط حبر رفيعة',
    descEn: 'Bright pastel anime ink',
    swatch: 'linear-gradient(135deg,#f5d0fe,#a5b4fc,#67e8f9)',
  },
  {
    id: 'comic',
    emoji: '💥',
    ar: 'كوميكس',
    en: 'Comic Book',
    descAr: 'تلوين قصص مصورة بحواف حبر واضحة',
    descEn: 'Bold comic outlines & ink',
    swatch: 'linear-gradient(135deg,#facc15,#ef4444,#1e293b)',
  },
  {
    id: 'oilPaint',
    emoji: '🎨',
    ar: 'لوحة زيتية',
    en: 'Oil Paint',
    descAr: 'تأثير فرشاة دافئ كاللوحات الفنية',
    descEn: 'Warm painted canvas look',
    swatch: 'linear-gradient(135deg,#f59e0b,#10b981,#6366f1)',
  },
  {
    id: 'sketch',
    emoji: '✏️',
    ar: 'رسم رصاص',
    en: 'Pencil Sketch',
    descAr: 'تحويل الصورة لرسم يدوي بالقلم الرصاص',
    descEn: 'Hand-drawn pencil sketch',
    swatch: 'linear-gradient(135deg,#fefce8,#cbd5e1,#334155)',
  },
  {
    id: 'popArt',
    emoji: '🌈',
    ar: 'بوب آرت',
    en: 'Pop Art',
    descAr: 'ألوان جريئة وتباين فني مرح',
    descEn: 'Vibrant high-contrast pop',
    swatch: 'linear-gradient(135deg,#ec4899,#facc15,#06b6d4)',
  },
];

export const CAMERA_FUN_CATEGORIES: Array<{
  id: 'all' | CameraFunCategory;
  ar: string;
  en: string;
}> = [
  { id: 'all', ar: 'الكل', en: 'All' },
  { id: 'hats', ar: 'قبعات', en: 'Hats' },
  { id: 'headwear', ar: 'غطاء رأس', en: 'Headwear' },
  { id: 'wigs', ar: 'باروكات', en: 'Wigs' },
  { id: 'effects', ar: 'مؤثرات', en: 'FX' },
];

export const CAMERA_FUN_FILTERS: Array<{
  id: CameraFunFilter;
  category?: CameraFunCategory;
  emoji: string;
  ar: string;
  en: string;
  hintAr?: string;
  hintEn?: string;
}> = [
  { id: 'none', emoji: '🚫', ar: 'بدون', en: 'None' },
  // Hats
  { id: 'wizardHat', category: 'hats', emoji: '🧙', ar: 'قبعة ساحر', en: 'Wizard Hat', hintAr: 'نجوم لامعة وطرف متمايل', hintEn: 'Starry swaying tip' },
  { id: 'cowboyHat', category: 'hats', emoji: '🤠', ar: 'راعي بقر', en: 'Cowboy', hintAr: 'تتوازن مع ميلان الرأس', hintEn: 'Tilts with head' },
  { id: 'topHat', category: 'hats', emoji: '🎩', ar: 'قبعة كلاسيك', en: 'Top Hat', hintAr: 'لمعة حريرية أنيقة', hintEn: 'Classic silk sheen' },
  { id: 'cap', category: 'hats', emoji: '🧢', ar: 'كاب رياضي', en: 'Sports Cap', hintAr: 'يناسب حركة الرأس بدقة', hintEn: 'Sporty fitted visor' },
  { id: 'beret', category: 'hats', emoji: '🎨', ar: 'بيريه فنان', en: 'Artist Beret', hintAr: 'إطلالة فرنسية مرحة', hintEn: 'Chic French beret' },
  { id: 'sunHat', category: 'hats', emoji: '👒', ar: 'قبعة صيف', en: 'Sun Hat', hintAr: 'شريط ملون يتمايل بنعومة', hintEn: 'Breezy ribbon brim' },
  { id: 'explorerHat', category: 'hats', emoji: '🧭', ar: 'مستكشف', en: 'Explorer', hintAr: 'مثالية لرحلات العلوم', hintEn: 'Safari adventure hat' },
  { id: 'graduationCap', category: 'hats', emoji: '🎓', ar: 'قبعة تخرج', en: 'Grad Cap', hintAr: 'شرابة متأرجحة', hintEn: 'Swinging tassel' },
  { id: 'chefHat', category: 'hats', emoji: '👨‍🍳', ar: 'قبعة شيف', en: 'Chef Hat', hintAr: 'تتمايل مع حركة الرأس', hintEn: 'Wobbles on move' },
  { id: 'partyHat', category: 'hats', emoji: '🥳', ar: 'حفلة وكونفيتي', en: 'Party Hat', hintAr: 'احتفال عند فتح الفم', hintEn: 'Confetti burst' },
  { id: 'pirate', category: 'hats', emoji: '🏴‍☠️', ar: 'قرصان مرح', en: 'Pirate', hintAr: 'رقعة عين متناسقة', hintEn: 'Aligned eyepatch' },
  // Headwear / Scarves / Turbans
  { id: 'hijabTurkish', category: 'headwear', emoji: '🧕', ar: 'حجاب تركي منسق', en: 'Turkish Hijab', hintAr: 'طبقات شيفون تركي ناعمة تحيط بالرأس والرقبة', hintEn: 'Tailored Turkish silk chiffon wrap' },
  { id: 'hijabEmerald', category: 'headwear', emoji: '💚', ar: 'طرحة زمردية', en: 'Emerald Hijab', hintAr: 'غطاء رأس أنيق يحيط بالوجه', hintEn: 'Graceful emerald wrap' },
  { id: 'hijabRose', category: 'headwear', emoji: '🩷', ar: 'طرحة وردية', en: 'Rose Hijab', hintAr: 'طيات ناعمة تتبع حركة رأسك', hintEn: 'Soft blush drape' },
  { id: 'hijabNavy', category: 'headwear', emoji: '💙', ar: 'طرحة كحلية', en: 'Navy Hijab', hintAr: 'إطار كحلي بتفاصيل ذهبية', hintEn: 'Royal navy & gold' },
  { id: 'turbanRoyal', category: 'headwear', emoji: '👳', ar: 'عمامة ملكية', en: 'Royal Turban', hintAr: 'ريشة وجوهرة متلألئة', hintEn: 'Jeweled feather wrap' },
  { id: 'bandana', category: 'headwear', emoji: '🎀', ar: 'بندانة عريضة', en: 'Wide Bandana', hintAr: 'فيونكة حريرية عريضة فوق الجبهة', hintEn: 'Chic knotted silk headband' },
  // Wigs
  { id: 'wigLongBrown', category: 'wigs', emoji: '👩', ar: 'شعر طويل بني', en: 'Long Brown', hintAr: 'تموجات طبيعية تتحرك معك', hintEn: 'Flowing wavy wig' },
  { id: 'wigBlondeBob', category: 'wigs', emoji: '👱‍♀️', ar: 'بوب أشقر', en: 'Blonde Bob', hintAr: 'قصة أنيقة بلمعة ناعمة', hintEn: 'Glossy golden bob' },
  { id: 'wigCurlyAfro', category: 'wigs', emoji: '🧑‍🦱', ar: 'شعر كيرلي', en: 'Curly Afro', hintAr: 'حجم مرح يرتد مع الحركة', hintEn: 'Bouncy curly volume' },
  { id: 'wigRainbow', category: 'wigs', emoji: '🌈', ar: 'باروكة قوس قزح', en: 'Rainbow Wig', hintAr: 'ألوان مبهجة متمايلة', hintEn: 'Colorful wavy wig' },
  { id: 'wigSilver', category: 'wigs', emoji: '🤍', ar: 'شعر فضي', en: 'Silver Chic', hintAr: 'بريق فضي أنيق وعصري', hintEn: 'Sleek silver layers' },
  { id: 'wigPinkAnime', category: 'wigs', emoji: '🌸', ar: 'باروكة أنمي', en: 'Pink Anime', hintAr: 'ستايل كرتوني بدبابيس لطيفة', hintEn: 'Cute anime style wig' },
  // Effects & Expressions
  { id: 'sparkles', category: 'effects', emoji: '✨', ar: 'نجوم لامعة', en: 'Sparkles', hintAr: 'تتلألأ مع الابتسامة', hintEn: 'Shines on smile' },
  { id: 'crown', category: 'effects', emoji: '👑', ar: 'تاج ملكي', en: 'Crown', hintAr: 'يتحرك مع ميل الرأس', hintEn: 'Tilts with head' },
  { id: 'royalTiara', category: 'effects', emoji: '💎', ar: 'تيارا أميرة', en: 'Tiara', hintAr: 'بريق يتبع حركة الرأس', hintEn: 'Sparkles on turn' },
  { id: 'flowerCrown', category: 'effects', emoji: '🌸', ar: 'تاج زهور', en: 'Flowers', hintAr: 'يتفتح عند الابتسامة', hintEn: 'Blooms on smile' },
  { id: 'angelHalo', category: 'effects', emoji: '😇', ar: 'هالة ملاك', en: 'Angel', hintAr: 'تتوهج مع الحركة', hintEn: 'Glows on move' },
  { id: 'devilHorns', category: 'effects', emoji: '😈', ar: 'قرون شقية', en: 'Horns', hintAr: 'شرارات عند الكلام', hintEn: 'Sparks on talk' },
  { id: 'catEars', category: 'effects', emoji: '🐱', ar: 'قطة لطيفة', en: 'Cat Ears', hintAr: 'شوارب تتحرك معك', hintEn: 'Twitchy whiskers' },
  { id: 'bunnyEars', category: 'effects', emoji: '🐰', ar: 'أذنا أرنب', en: 'Bunny', hintAr: 'تمايل فيزيائي للأذنين', hintEn: 'Floppy ears' },
  { id: 'butterflies', category: 'effects', emoji: '🦋', ar: 'فراشات', en: 'Butterflies', hintAr: 'تحوم حول وجهك', hintEn: 'Orbits your face' },
  { id: 'heartEyes', category: 'effects', emoji: '😍', ar: 'عيون قلوب', en: 'Heart Eyes', hintAr: 'تنبض مع الابتسامة', hintEn: 'Pulses on smile' },
  { id: 'coolGlasses', category: 'effects', emoji: '😎', ar: 'نظارة كول', en: 'Sunglasses', hintAr: 'لمعة تتبع الميلان', hintEn: 'Tilt glint' },
  { id: 'nerdGlasses', category: 'effects', emoji: '🤓', ar: 'فكرة عبقرية', en: 'Idea Genius', hintAr: 'لمبة فكرة عند الكلام', hintEn: 'Bulb pops on talk' },
  { id: 'rainbowHalo', category: 'effects', emoji: '🌈', ar: 'قوس قزح', en: 'Rainbow', hintAr: 'سحب متحركة فوق رأسك', hintEn: 'Floating rainbow' },
  { id: 'musicNotes', category: 'effects', emoji: '🎵', ar: 'سماعة ونغمات', en: 'Music', hintAr: 'نغمات تخرج عند الكلام', hintEn: 'Notes on talk' },
  { id: 'fireAura', category: 'effects', emoji: '🔥', ar: 'طاقة وحماس', en: 'Fire Aura', hintAr: 'شعلات تزيد مع الكلام', hintEn: 'Flames on talk' },
  { id: 'mustache', category: 'effects', emoji: '🥸', ar: 'شارب مضحك', en: 'Mustache', hintAr: 'يتفاعل مع الشفة', hintEn: 'Moves with lips' },
  { id: 'hearts', category: 'effects', emoji: '💖', ar: 'قلوب متطايرة', en: 'Hearts', hintAr: 'قلوب مع الابتسامة', hintEn: 'Rises on smile' },
  { id: 'snowFlakes', category: 'effects', emoji: '❄️', ar: 'ثلج متحرك', en: 'Snowfall', hintAr: 'يتأثر بحركة رأسك', hintEn: 'Reacts to wind' },
];

export interface CameraBgImagePreset {
  id: string;
  ar: string;
  en: string;
  dataUrl: string;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const CAMERA_BG_IMAGE_PRESETS: CameraBgImagePreset[] = [
  {
    id: 'classroom',
    ar: 'فصل دراسي',
    en: 'Classroom',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#FDE68A"/>
          </linearGradient>
          <linearGradient id="board" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0F5132"/>
            <stop offset="100%" stop-color="#14532D"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#wall)"/>
        <rect y="430" width="960" height="170" fill="#D97706" opacity="0.25"/>
        <rect y="425" width="960" height="10" fill="#B45309" opacity="0.5"/>
        <rect x="170" y="95" width="620" height="285" rx="14" fill="#92400E"/>
        <rect x="188" y="113" width="584" height="249" rx="8" fill="url(#board)"/>
        <g stroke="#F8FAFC" stroke-opacity="0.18" stroke-width="3" fill="none">
          <path d="M235 170 Q310 155 370 175"/>
          <path d="M235 215 H410"/>
          <path d="M235 255 H345"/>
          <circle cx="660" cy="210" r="42"/>
          <path d="M620 265 L660 175 L700 265 Z"/>
        </g>
        <rect x="200" y="365" width="560" height="12" rx="4" fill="#78350F"/>
        <rect x="55" y="120" width="80" height="220" rx="10" fill="#E0F2FE" stroke="#FFFFFF" stroke-width="8"/>
        <circle cx="95" cy="185" r="24" fill="#FDE047" opacity="0.65"/>
        <rect x="825" y="140" width="85" height="210" rx="8" fill="#B45309" opacity="0.35"/>
        <rect x="838" y="160" width="58" height="12" rx="3" fill="#0EA5E9"/>
        <rect x="838" y="182" width="46" height="12" rx="3" fill="#F43F5E"/>
        <rect x="838" y="204" width="54" height="12" rx="3" fill="#10B981"/>
        <rect x="838" y="248" width="58" height="12" rx="3" fill="#F59E0B"/>
        <rect x="838" y="270" width="48" height="12" rx="3" fill="#8B5CF6"/>
      </svg>
    `),
  },
  {
    id: 'studio',
    ar: 'استوديو مضيء',
    en: 'Bright Studio',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <radialGradient id="g1" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="55%" stop-color="#E0F2FE"/>
            <stop offset="100%" stop-color="#BFDBFE"/>
          </radialGradient>
          <radialGradient id="orb1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="orb2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#A78BFA" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#A78BFA" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="960" height="600" fill="url(#g1)"/>
        <circle cx="190" cy="140" r="240" fill="url(#orb1)"/>
        <circle cx="790" cy="420" r="260" fill="url(#orb2)"/>
        <g opacity="0.18" fill="none" stroke="#0284C7" stroke-width="2">
          <circle cx="480" cy="300" r="200"/>
          <circle cx="480" cy="300" r="280"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'library',
    ar: 'مكتبة هادئة',
    en: 'Cozy Library',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#451A03"/>
            <stop offset="100%" stop-color="#291206"/>
          </linearGradient>
          <radialGradient id="glow" cx="50%" cy="20%" r="60%">
            <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="960" height="600" fill="url(#bg)"/>
        <rect width="960" height="600" fill="url(#glow)"/>
        <g opacity="0.88">
          ${[120, 240, 360, 480].map((y) => `<rect x="40" y="${y}" width="880" height="14" rx="4" fill="#78350F"/>`).join('')}
          ${[0, 1, 2, 3].map((row) =>
            Array.from({ length: 16 }, (_, i) => {
              const colors = ['#0284C7', '#059669', '#D97706', '#9F1239', '#6D28D9', '#B45309', '#0F766E'];
              const x = 68 + i * 52 + ((row * 17) % 14);
              const h = 58 + ((i * 19 + row * 13) % 34);
              const y = 120 + row * 120 - h;
              return `<rect x="${x}" y="${y}" width="${24 + ((i + row) % 14)}" height="${h}" rx="3" fill="${colors[(i + row * 2) % colors.length]}" opacity="0.82"/>`;
            }).join('')
          ).join('')}
        </g>
        <rect width="960" height="600" fill="#1C1917" opacity="0.22"/>
      </svg>
    `),
  },
  {
    id: 'pastelDesk',
    ar: 'مكتب باستيل',
    en: 'Pastel Desk',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="pw" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FCE7F3"/>
            <stop offset="50%" stop-color="#F5F3FF"/>
            <stop offset="100%" stop-color="#E0F2FE"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#pw)"/>
        <rect x="65" y="100" width="170" height="190" rx="18" fill="#FFFFFF" stroke="#F9A8D4" stroke-width="6"/>
        <circle cx="150" cy="180" r="38" fill="#FDE68A" opacity="0.8"/>
        <path d="M90 250 Q150 205 210 250 Z" fill="#86EFAC"/>
        <rect x="710" y="130" width="185" height="16" rx="8" fill="#E9D5FF"/>
        <circle cx="755" cy="100" r="24" fill="#F9A8D4" opacity="0.7"/>
        <rect x="815" y="80" width="44" height="50" rx="6" fill="#7DD3FC" opacity="0.75"/>
        <circle cx="885" cy="450" r="140" fill="#FBCFE8" opacity="0.35"/>
        <circle cx="110" cy="490" r="120" fill="#BAE6FD" opacity="0.4"/>
      </svg>
    `),
  },
  {
    id: 'arabesqueGold',
    ar: 'زخرفة ذهبية',
    en: 'Gold Arabesque',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#064E3B"/>
            <stop offset="55%" stop-color="#065F46"/>
            <stop offset="100%" stop-color="#022C22"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#ag)"/>
        <g fill="none" stroke="#FBBF24" stroke-opacity="0.28" stroke-width="3">
          ${[120, 320, 520, 720, 920].map((cx) =>
            [110, 300, 490].map((cy) =>
              `<polygon points="${cx},${cy - 54} ${cx + 38},${cy - 38} ${cx + 54},${cy} ${cx + 38},${cy + 38} ${cx},${cy + 54} ${cx - 38},${cy + 38} ${cx - 54},${cy} ${cx - 38},${cy - 38}"/>
               <circle cx="${cx}" cy="${cy}" r="22"/>`
            ).join('')
          ).join('')}
        </g>
        <rect x="24" y="24" width="912" height="552" rx="26" fill="none" stroke="#FCD34D" stroke-opacity="0.45" stroke-width="5"/>
      </svg>
    `),
  },
  {
    id: 'neonStudio',
    ar: 'استوديو نيون',
    en: 'Neon Studio',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="ns" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#090A1A"/>
            <stop offset="50%" stop-color="#1E1B4B"/>
            <stop offset="100%" stop-color="#0F172A"/>
          </linearGradient>
          <radialGradient id="np" cx="20%" cy="30%" r="50%">
            <stop offset="0%" stop-color="#EC4899" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#EC4899" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="nc" cx="85%" cy="68%" r="52%">
            <stop offset="0%" stop-color="#06B6D4" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#06B6D4" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="960" height="600" fill="url(#ns)"/>
        <rect width="960" height="600" fill="url(#np)"/>
        <rect width="960" height="600" fill="url(#nc)"/>
        <polygon points="480,50 760,520 200,520" fill="none" stroke="#22D3EE" stroke-opacity="0.45" stroke-width="6"/>
        <polygon points="480,100 715,495 245,495" fill="none" stroke="#F472B6" stroke-opacity="0.38" stroke-width="4"/>
      </svg>
    `),
  },
  {
    id: 'sky',
    ar: 'سماء وغيوم',
    en: 'Sky & Clouds',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38BDF8"/>
            <stop offset="55%" stop-color="#BAE6FD"/>
            <stop offset="100%" stop-color="#E0F2FE"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#sky)"/>
        <circle cx="800" cy="110" r="68" fill="#FEF08A" opacity="0.9"/>
        <circle cx="800" cy="110" r="110" fill="#FEF08A" opacity="0.28"/>
        <g fill="#FFFFFF" opacity="0.9">
          <ellipse cx="180" cy="160" rx="110" ry="44"/>
          <ellipse cx="235" cy="145" rx="78" ry="48"/>
          <ellipse cx="130" cy="172" rx="64" ry="30"/>
          <ellipse cx="670" cy="240" rx="130" ry="46"/>
          <ellipse cx="620" cy="215" rx="80" ry="45"/>
          <ellipse cx="755" cy="252" rx="70" ry="30"/>
          <ellipse cx="320" cy="480" rx="190" ry="60" opacity="0.72"/>
          <ellipse cx="700" cy="520" rx="220" ry="68" opacity="0.68"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'rainbowSky',
    ar: 'قوس قزح',
    en: 'Rainbow Sky',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="rs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7DD3FC"/>
            <stop offset="100%" stop-color="#FEF9C3"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#rs)"/>
        <g fill="none" stroke-width="26" opacity="0.75">
          <path d="M80 560 A400 400 0 0 1 880 560" stroke="#F43F5E"/>
          <path d="M106 560 A374 374 0 0 1 854 560" stroke="#FB923C"/>
          <path d="M132 560 A348 348 0 0 1 828 560" stroke="#FACC15"/>
          <path d="M158 560 A322 322 0 0 1 802 560" stroke="#4ADE80"/>
          <path d="M184 560 A296 296 0 0 1 776 560" stroke="#38BDF8"/>
          <path d="M210 560 A270 270 0 0 1 750 560" stroke="#A855F7"/>
        </g>
        <g fill="#FFFFFF" opacity="0.96">
          <ellipse cx="140" cy="540" rx="140" ry="62"/>
          <ellipse cx="820" cy="540" rx="145" ry="64"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'candyWorld',
    ar: 'عالم الحلوى',
    en: 'Candy Cloud',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="cw" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FBCFE8"/>
            <stop offset="50%" stop-color="#E9D5FF"/>
            <stop offset="100%" stop-color="#BAE6FD"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#cw)"/>
        <g opacity="0.85">
          <circle cx="130" cy="170" r="68" fill="#F472B6"/>
          <circle cx="130" cy="170" r="46" fill="#FFFFFF"/>
          <circle cx="130" cy="170" r="24" fill="#F472B6"/>
          <rect x="122" y="236" width="16" height="190" rx="8" fill="#FFFFFF"/>
          <circle cx="830" cy="200" r="56" fill="#38BDF8"/>
          <circle cx="830" cy="200" r="34" fill="#FDE047"/>
          <rect x="822" y="254" width="16" height="180" rx="8" fill="#FFFFFF"/>
        </g>
        <g fill="#FFFFFF" opacity="0.92">
          <ellipse cx="220" cy="540" rx="260" ry="86"/>
          <ellipse cx="740" cy="555" rx="270" ry="92"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'space',
    ar: 'فضاء ونجوم',
    en: 'Space & Stars',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="sp" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#090D24"/>
            <stop offset="50%" stop-color="#1E1B4B"/>
            <stop offset="100%" stop-color="#0F172A"/>
          </linearGradient>
          <radialGradient id="neb" cx="25%" cy="35%" r="45%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="neb2" cx="80%" cy="70%" r="45%">
            <stop offset="0%" stop-color="#A855F7" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#A855F7" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="960" height="600" fill="url(#sp)"/>
        <rect width="960" height="600" fill="url(#neb)"/>
        <rect width="960" height="600" fill="url(#neb2)"/>
        <circle cx="170" cy="140" r="46" fill="#FDE047" opacity="0.85"/>
        <ellipse cx="780" cy="180" rx="90" ry="20" transform="rotate(-18 780 180)" fill="none" stroke="#67E8F9" stroke-width="10" opacity="0.6"/>
        <circle cx="780" cy="180" r="48" fill="#38BDF8"/>
        <g fill="#FFFFFF">
          ${Array.from({ length: 46 }, (_, i) => {
            const x = (i * 197 + 41) % 940;
            const y = (i * 131 + 29) % 580;
            const r = 1 + (i % 3) * 0.9;
            return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${0.35 + (i % 5) * 0.14}"/>`;
          }).join('')}
        </g>
      </svg>
    `),
  },
  {
    id: 'scienceLab',
    ar: 'معمل العلوم',
    en: 'Science Lab',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="sl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0F172A"/>
            <stop offset="100%" stop-color="#1E293B"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#sl)"/>
        <g stroke="#38BDF8" stroke-opacity="0.24" stroke-width="2" fill="none">
          <circle cx="150" cy="200" r="88"/>
          <ellipse cx="150" cy="200" rx="115" ry="38" transform="rotate(30 150 200)"/>
          <ellipse cx="150" cy="200" rx="115" ry="38" transform="rotate(-30 150 200)"/>
          <polygon points="780,140 835,172 835,236 780,268 725,236 725,172"/>
          <polygon points="835,236 890,268 890,332 835,364 780,332 780,268"/>
        </g>
        <circle cx="150" cy="200" r="14" fill="#22D3EE"/>
        <circle cx="780" cy="204" r="10" fill="#34D399" opacity="0.8"/>
        <circle cx="835" cy="300" r="12" fill="#A78BFA" opacity="0.8"/>
      </svg>
    `),
  },
  {
    id: 'sunsetBeach',
    ar: 'شاطئ الغروب',
    en: 'Sunset Beach',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="ss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7C3AED"/>
            <stop offset="38%" stop-color="#F43F5E"/>
            <stop offset="68%" stop-color="#FBBF24"/>
            <stop offset="100%" stop-color="#0EA5E9"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#ss)"/>
        <circle cx="480" cy="340" r="95" fill="#FEF08A" opacity="0.92"/>
        <rect y="360" width="960" height="170" fill="#0284C7" opacity="0.7"/>
        <rect y="360" width="960" height="14" fill="#FDE047" opacity="0.5"/>
        <path d="M0 515 Q320 470 640 520 T960 500 L960 600 L0 600 Z" fill="#F59E0B"/>
      </svg>
    `),
  },
  {
    id: 'desertOasis',
    ar: 'واحة صحراوية',
    en: 'Desert Oasis',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="do" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38BDF8"/>
            <stop offset="52%" stop-color="#FEF08A"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#do)"/>
        <circle cx="760" cy="140" r="56" fill="#FFFFFF" opacity="0.75"/>
        <path d="M0 390 Q240 280 480 370 T960 340 L960 600 L0 600 Z" fill="#D97706"/>
        <path d="M0 455 Q300 370 620 460 T960 430 L960 600 L0 600 Z" fill="#B45309"/>
      </svg>
    `),
  },
  {
    id: 'garden',
    ar: 'حديقة ربيعية',
    en: 'Spring Garden',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#BAE6FD"/>
            <stop offset="100%" stop-color="#ECFCCB"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#gsky)"/>
        <ellipse cx="260" cy="540" rx="460" ry="220" fill="#86EFAC"/>
        <ellipse cx="760" cy="560" rx="440" ry="200" fill="#4ADE80"/>
        <g>
          <circle cx="110" cy="240" r="78" fill="#22C55E"/>
          <circle cx="170" cy="260" r="56" fill="#16A34A"/>
          <rect x="115" y="290" width="24" height="140" rx="8" fill="#92400E"/>
          <circle cx="850" cy="260" r="82" fill="#22C55E"/>
          <circle cx="790" cy="285" r="54" fill="#15803D"/>
          <rect x="830" y="310" width="26" height="140" rx="8" fill="#78350F"/>
        </g>
        <g opacity="0.9">
          ${[180, 290, 420, 620, 740].map((x, i) => `<circle cx="${x}" cy="${470 + (i % 2) * 32}" r="9" fill="${['#F472B6', '#FACC15', '#FB7185', '#FFFFFF', '#C084FC'][i]}"/>`).join('')}
        </g>
      </svg>
    `),
  },
  {
    id: 'magicForest',
    ar: 'غابة مسحورة',
    en: 'Magic Forest',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="mf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#064E3B"/>
            <stop offset="55%" stop-color="#115E59"/>
            <stop offset="100%" stop-color="#022C22"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#mf)"/>
        <g fill="#022C22" opacity="0.65">
          <rect x="55" y="0" width="46" height="600"/>
          <rect x="855" y="0" width="54" height="600"/>
          <rect x="175" y="60" width="26" height="540"/>
          <rect x="760" y="40" width="28" height="560"/>
        </g>
        <g fill="#FDE047">
          ${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 173 + 60) % 900}" cy="${(i * 97 + 45) % 480}" r="${3 + (i % 3) * 2}" opacity="${0.35 + (i % 4) * 0.16}"/>`).join('')}
        </g>
      </svg>
    `),
  },
  {
    id: 'snowMountains',
    ar: 'جبال الثلج',
    en: 'Snow Peaks',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="sm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38BDF8"/>
            <stop offset="58%" stop-color="#E0F2FE"/>
            <stop offset="100%" stop-color="#FFFFFF"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#sm)"/>
        <polygon points="0,560 220,210 460,560" fill="#94A3B8"/>
        <polygon points="220,210 156,312 284,312" fill="#FFFFFF"/>
        <polygon points="480,560 720,175 960,560" fill="#64748B"/>
        <polygon points="720,175 650,285 790,285" fill="#FFFFFF"/>
        <polygon points="240,560 480,290 720,560" fill="#CBD5E1"/>
        <polygon points="480,290 426,352 534,352" fill="#FFFFFF"/>
      </svg>
    `),
  },
  {
    id: 'ocean',
    ar: 'بحر هادئ',
    en: 'Calm Ocean',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="oc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284C7"/>
            <stop offset="55%" stop-color="#0E7490"/>
            <stop offset="100%" stop-color="#164E63"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#oc)"/>
        <g stroke="#BAE6FD" stroke-opacity="0.22" fill="none" stroke-width="4">
          <path d="M0 120 Q240 80 480 120 T960 120"/>
          <path d="M0 240 Q240 200 480 240 T960 240"/>
          <path d="M0 370 Q240 330 480 370 T960 370"/>
        </g>
        <g fill="#E0F2FE" fill-opacity="0.22" stroke="#BAE6FD" stroke-opacity="0.55" stroke-width="2">
          <circle cx="150" cy="420" r="24"/>
          <circle cx="185" cy="350" r="14"/>
          <circle cx="810" cy="390" r="28"/>
          <circle cx="770" cy="310" r="16"/>
          <circle cx="825" cy="240" r="10"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'aurora',
    ar: 'شفق قطبي',
    en: 'Northern Lights',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
        <defs>
          <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#020617"/>
            <stop offset="100%" stop-color="#0F172A"/>
          </linearGradient>
          <linearGradient id="au1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#10B981" stop-opacity="0"/>
            <stop offset="35%" stop-color="#34D399" stop-opacity="0.55"/>
            <stop offset="68%" stop-color="#8B5CF6" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#night)"/>
        <path d="M0 240 Q220 90 480 210 T960 150 L960 320 Q720 380 480 290 T0 360 Z" fill="url(#au1)"/>
        <path d="M0 150 Q260 40 540 160 T960 95 L960 220 Q680 260 440 190 T0 230 Z" fill="url(#au1)" opacity="0.65"/>
        <polygon points="0,600 180,450 380,600" fill="#0F172A"/>
        <polygon points="580,600 790,420 960,600" fill="#0F172A"/>
        <g fill="#FFFFFF" opacity="0.75">
          ${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 157 + 30) % 940}" cy="${(i * 73 + 20) % 210}" r="${1 + (i % 2)}"/>`).join('')}
        </g>
      </svg>
    `),
  },
];

export function loadCameraBgSettings(): CameraBgSettings {
  try {
    const raw = window.localStorage.getItem(CAMERA_BG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CAMERA_BG_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<CameraBgSettings>;
    const validModes: CameraBgMode[] = ['none', 'blur', 'transparent', 'color', 'image'];
    const validChroma = ['auto', 'green', 'blue'] as const;
    const validTones: CameraToneFilter[] = CAMERA_TONE_FILTERS.map((f) => f.id);
    const validCartoons: CameraCartoonStyle[] = CAMERA_CARTOON_STYLES.map((c) => c.id);
    const validFun: CameraFunFilter[] = CAMERA_FUN_FILTERS.map((f) => f.id);
    const validAvatars: CameraAvatarId[] = CAMERA_AVATARS.map((a) => a.id);
    return {
      mode: validModes.includes(parsed.mode as CameraBgMode)
        ? (parsed.mode as CameraBgMode)
        : 'none',
      blurStrength:
        typeof parsed.blurStrength === 'number' && Number.isFinite(parsed.blurStrength)
          ? Math.max(4, Math.min(26, Math.round(parsed.blurStrength)))
          : DEFAULT_CAMERA_BG_SETTINGS.blurStrength,
      solidColor:
        typeof parsed.solidColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(parsed.solidColor)
          ? parsed.solidColor
          : DEFAULT_CAMERA_BG_SETTINGS.solidColor,
      presetId:
        typeof parsed.presetId === 'string' && parsed.presetId.length > 0
          ? parsed.presetId
          : DEFAULT_CAMERA_BG_SETTINGS.presetId,
      customImageSrc:
        typeof parsed.customImageSrc === 'string' && parsed.customImageSrc.startsWith('data:image/')
          ? parsed.customImageSrc
          : null,
      sensitivity:
        typeof parsed.sensitivity === 'number' && Number.isFinite(parsed.sensitivity)
          ? Math.max(15, Math.min(85, Math.round(parsed.sensitivity)))
          : DEFAULT_CAMERA_BG_SETTINGS.sensitivity,
      feather:
        typeof parsed.feather === 'number' && Number.isFinite(parsed.feather)
          ? Math.max(0, Math.min(10, Math.round(parsed.feather)))
          : DEFAULT_CAMERA_BG_SETTINGS.feather,
      chromaColor: validChroma.includes(parsed.chromaColor as 'auto' | 'green' | 'blue')
        ? (parsed.chromaColor as 'auto' | 'green' | 'blue')
        : 'auto',
      beautySmooth:
        typeof parsed.beautySmooth === 'number' && Number.isFinite(parsed.beautySmooth)
          ? Math.max(0, Math.min(100, Math.round(parsed.beautySmooth)))
          : 0,
      brightness:
        typeof parsed.brightness === 'number' && Number.isFinite(parsed.brightness)
          ? Math.max(80, Math.min(135, Math.round(parsed.brightness)))
          : 100,
      warmth:
        typeof parsed.warmth === 'number' && Number.isFinite(parsed.warmth)
          ? Math.max(0, Math.min(100, Math.round(parsed.warmth)))
          : 0,
      toneFilter: validTones.includes(parsed.toneFilter as CameraToneFilter)
        ? (parsed.toneFilter as CameraToneFilter)
        : 'none',
      cartoonStyle: validCartoons.includes(parsed.cartoonStyle as CameraCartoonStyle)
        ? (parsed.cartoonStyle as CameraCartoonStyle)
        : 'none',
      cartoonIntensity:
        typeof parsed.cartoonIntensity === 'number' && Number.isFinite(parsed.cartoonIntensity)
          ? Math.max(20, Math.min(100, Math.round(parsed.cartoonIntensity)))
          : DEFAULT_CAMERA_BG_SETTINGS.cartoonIntensity,
      funFilter: validFun.includes(parsed.funFilter as CameraFunFilter)
        ? (parsed.funFilter as CameraFunFilter)
        : 'none',
      filterOffsetY:
        typeof parsed.filterOffsetY === 'number' && Number.isFinite(parsed.filterOffsetY)
          ? Math.max(-40, Math.min(40, Math.round(parsed.filterOffsetY)))
          : 0,
      filterScale:
        typeof parsed.filterScale === 'number' && Number.isFinite(parsed.filterScale)
          ? Math.max(70, Math.min(145, Math.round(parsed.filterScale)))
          : 100,
      occluderEnabled: typeof parsed.occluderEnabled === 'boolean' ? parsed.occluderEnabled : true,
      avatarEnabled: typeof parsed.avatarEnabled === 'boolean' ? parsed.avatarEnabled : false,
      avatarId: validAvatars.includes(parsed.avatarId as CameraAvatarId)
        ? (parsed.avatarId as CameraAvatarId)
        : 'bear',
      customAvatarId:
        typeof parsed.customAvatarId === 'string' && parsed.customAvatarId.length > 0
          ? parsed.customAvatarId
          : null,
      avatarResponsiveness:
        parsed.avatarResponsiveness === 'fast' ||
        parsed.avatarResponsiveness === 'balanced' ||
        parsed.avatarResponsiveness === 'smooth'
          ? parsed.avatarResponsiveness
          : 'fast',
    };
  } catch {
    return { ...DEFAULT_CAMERA_BG_SETTINGS };
  }
}

export function saveCameraBgSettings(settings: CameraBgSettings): void {
  try {
    window.localStorage.setItem(CAMERA_BG_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    try {
      // Drop bulky inline duplicate while IndexedDB keeps the full gallery safely
      window.localStorage.setItem(
        CAMERA_BG_STORAGE_KEY,
        JSON.stringify({ ...settings, customImageSrc: null })
      );
    } catch {
      // Ignore storage quota restrictions
    }
  }
}

function openCustomBgsDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(CAMERA_CUSTOM_BGS_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(CAMERA_CUSTOM_BGS_STORE)) {
          db.createObjectStore(CAMERA_CUSTOM_BGS_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function mirrorGalleryToLocalStorage(list: SavedCameraBgImage[]): void {
  try {
    // Store as many recent items as fit comfortably in localStorage for instant first paint
    let trimmed = list.slice(0, 12);
    while (trimmed.length > 0) {
      try {
        window.localStorage.setItem(CAMERA_CUSTOM_BGS_LS_KEY, JSON.stringify(trimmed));
        return;
      } catch {
        trimmed = trimmed.slice(0, trimmed.length - 1);
      }
    }
    window.localStorage.removeItem(CAMERA_CUSTOM_BGS_LS_KEY);
  } catch {
    // Ignore storage quota errors — IndexedDB keeps all items!
  }
}

export function loadSavedCameraBgsSync(): SavedCameraBgImage[] {
  try {
    const raw = window.localStorage.getItem(CAMERA_CUSTOM_BGS_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedCameraBgImage =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.dataUrl === 'string' &&
        item.dataUrl.startsWith('data:image/')
    );
  } catch {
    return [];
  }
}

export async function loadSavedCameraBgsAsync(): Promise<SavedCameraBgImage[]> {
  const lsList = loadSavedCameraBgsSync();
  const db = await openCustomBgsDb();
  if (!db) return lsList;

  const idbList: SavedCameraBgImage[] = await new Promise((resolve) => {
    try {
      const tx = db.transaction(CAMERA_CUSTOM_BGS_STORE, 'readonly');
      const req = tx.objectStore(CAMERA_CUSTOM_BGS_STORE).getAll();
      req.onsuccess = () => {
        const rows = (Array.isArray(req.result) ? req.result : []).filter(
          (item): item is SavedCameraBgImage =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.dataUrl === 'string' &&
            item.dataUrl.startsWith('data:image/')
        );
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  // Merge any legacy or localStorage-only entries seamlessly
  const map = new Map<string, SavedCameraBgImage>();
  for (const item of [...idbList, ...lsList]) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  const merged = Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  if (merged.length > 0) {
    mirrorGalleryToLocalStorage(merged);
  }
  return merged;
}

export async function saveCustomCameraBg(entry: SavedCameraBgImage): Promise<SavedCameraBgImage[]> {
  const db = await openCustomBgsDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(CAMERA_CUSTOM_BGS_STORE, 'readwrite');
        tx.objectStore(CAMERA_CUSTOM_BGS_STORE).put(entry);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  const current = await loadSavedCameraBgsAsync();
  const next = [entry, ...current.filter((item) => item.id !== entry.id)];
  mirrorGalleryToLocalStorage(next);
  return next;
}

export async function deleteCustomCameraBg(id: string): Promise<SavedCameraBgImage[]> {
  const db = await openCustomBgsDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(CAMERA_CUSTOM_BGS_STORE, 'readwrite');
        tx.objectStore(CAMERA_CUSTOM_BGS_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  const current = await loadSavedCameraBgsAsync();
  const next = current.filter((item) => item.id !== id);
  mirrorGalleryToLocalStorage(next);
  return next;
}

export function getCameraBgImageSrc(
  settings: CameraBgSettings,
  savedImages: SavedCameraBgImage[] = []
): string | null {
  if (settings.presetId.startsWith('saved:')) {
    const id = settings.presetId.slice(6);
    const hit = savedImages.find((img) => img.id === id);
    if (hit) return hit.dataUrl;
  }
  if (settings.presetId === 'custom' && settings.customImageSrc) {
    return settings.customImageSrc;
  }
  return (
    CAMERA_BG_IMAGE_PRESETS.find((p) => p.id === settings.presetId)?.dataUrl ||
    savedImages[0]?.dataUrl ||
    CAMERA_BG_IMAGE_PRESETS[0]?.dataUrl ||
    null
  );
}

export function hasAnyCameraEnhancement(settings: CameraBgSettings): boolean {
  return (
    settings.mode !== 'none' ||
    settings.beautySmooth > 0 ||
    settings.brightness !== 100 ||
    settings.warmth > 0 ||
    settings.toneFilter !== 'none' ||
    settings.cartoonStyle !== 'none' ||
    settings.funFilter !== 'none' ||
    settings.filterOffsetY !== 0 ||
    settings.filterScale !== 100 ||
    settings.avatarEnabled
  );
}

/* ---------------- Custom Uploaded Live Avatars Persistence (IndexedDB + LocalStorage Mirror) ---------------- */
function openCustomAvatarsDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(CAMERA_CUSTOM_AVATARS_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(CAMERA_CUSTOM_AVATARS_STORE)) {
          db.createObjectStore(CAMERA_CUSTOM_AVATARS_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function clampCustomAvatarSettings(raw?: Partial<CustomAvatarSettings>): CustomAvatarSettings {
  const num = (v: unknown, min: number, max: number, fb: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fb;
  return {
    faceScale: num(raw?.faceScale, 0.7, 1.4, DEFAULT_CUSTOM_AVATAR_SETTINGS.faceScale),
    headOffsetY: num(raw?.headOffsetY, -0.25, 0.25, DEFAULT_CUSTOM_AVATAR_SETTINGS.headOffsetY),
    mouthY: num(raw?.mouthY, 0.48, 0.84, DEFAULT_CUSTOM_AVATAR_SETTINGS.mouthY),
    mouthSensitivity: num(raw?.mouthSensitivity, 0.6, 2.2, DEFAULT_CUSTOM_AVATAR_SETTINGS.mouthSensitivity),
    eyeY: num(raw?.eyeY, 0.26, 0.56, DEFAULT_CUSTOM_AVATAR_SETTINGS.eyeY),
    eyeSpacing: num(raw?.eyeSpacing, 0.13, 0.34, DEFAULT_CUSTOM_AVATAR_SETTINGS.eyeSpacing),
    removeBg: typeof raw?.removeBg === 'boolean' ? raw.removeBg : DEFAULT_CUSTOM_AVATAR_SETTINGS.removeBg,
    edgeFeather: num(raw?.edgeFeather, 0, 8, DEFAULT_CUSTOM_AVATAR_SETTINGS.edgeFeather),
    showAnimatedEyes:
      typeof raw?.showAnimatedEyes === 'boolean'
        ? raw.showAnimatedEyes
        : DEFAULT_CUSTOM_AVATAR_SETTINGS.showAnimatedEyes,
    showAnimatedMouth:
      typeof raw?.showAnimatedMouth === 'boolean'
        ? raw.showAnimatedMouth
        : DEFAULT_CUSTOM_AVATAR_SETTINGS.showAnimatedMouth,
  };
}

function mirrorCustomAvatarsToLocalStorage(list: CustomAvatarRecord[]): void {
  try {
    let trimmed = list.slice(0, 8);
    while (trimmed.length > 0) {
      try {
        window.localStorage.setItem(CAMERA_CUSTOM_AVATARS_LS_KEY, JSON.stringify(trimmed));
        return;
      } catch {
        trimmed = trimmed.slice(0, trimmed.length - 1);
      }
    }
    window.localStorage.removeItem(CAMERA_CUSTOM_AVATARS_LS_KEY);
  } catch {
    // IndexedDB keeps the full list safely
  }
}

export function loadCustomAvatarsSync(): CustomAvatarRecord[] {
  try {
    const raw = window.localStorage.getItem(CAMERA_CUSTOM_AVATARS_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CustomAvatarRecord =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.dataUrl === 'string' &&
          item.dataUrl.startsWith('data:image/')
      )
      .map((item) => ({
        ...item,
        settings: clampCustomAvatarSettings(item.settings),
      }));
  } catch {
    return [];
  }
}

export async function loadCustomAvatarsAsync(): Promise<CustomAvatarRecord[]> {
  const lsList = loadCustomAvatarsSync();
  const db = await openCustomAvatarsDb();
  if (!db) return lsList;

  const idbList: CustomAvatarRecord[] = await new Promise((resolve) => {
    try {
      const tx = db.transaction(CAMERA_CUSTOM_AVATARS_STORE, 'readonly');
      const req = tx.objectStore(CAMERA_CUSTOM_AVATARS_STORE).getAll();
      req.onsuccess = () => {
        const rows = (Array.isArray(req.result) ? req.result : [])
          .filter(
            (item): item is CustomAvatarRecord =>
              Boolean(item) &&
              typeof item.id === 'string' &&
              typeof item.dataUrl === 'string' &&
              item.dataUrl.startsWith('data:image/')
          )
          .map((item) => ({
            ...item,
            name: typeof item.name === 'string' && item.name.trim() ? item.name : 'أفاتار مخصص',
            settings: clampCustomAvatarSettings(item.settings),
          }));
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  const map = new Map<string, CustomAvatarRecord>();
  for (const item of [...idbList, ...lsList]) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  const merged = Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  if (merged.length > 0) mirrorCustomAvatarsToLocalStorage(merged);
  return merged;
}

export async function saveCustomAvatar(entry: CustomAvatarRecord): Promise<CustomAvatarRecord[]> {
  const clean: CustomAvatarRecord = {
    ...entry,
    settings: clampCustomAvatarSettings(entry.settings),
  };
  const db = await openCustomAvatarsDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(CAMERA_CUSTOM_AVATARS_STORE, 'readwrite');
        tx.objectStore(CAMERA_CUSTOM_AVATARS_STORE).put(clean);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  const current = await loadCustomAvatarsAsync();
  const next = [clean, ...current.filter((item) => item.id !== clean.id)];
  mirrorCustomAvatarsToLocalStorage(next);
  return next;
}

export async function updateCustomAvatarRecord(
  id: string,
  patch: Partial<Pick<CustomAvatarRecord, 'name' | 'settings'>>
): Promise<CustomAvatarRecord[]> {
  const current = await loadCustomAvatarsAsync();
  const existing = current.find((a) => a.id === id);
  if (!existing) return current;
  const updated: CustomAvatarRecord = {
    ...existing,
    name: typeof patch.name === 'string' && patch.name.trim() ? patch.name.trim().slice(0, 28) : existing.name,
    settings: patch.settings
      ? clampCustomAvatarSettings({ ...existing.settings, ...patch.settings })
      : existing.settings,
  };
  return saveCustomAvatar(updated);
}

export async function deleteCustomAvatar(id: string): Promise<CustomAvatarRecord[]> {
  const db = await openCustomAvatarsDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(CAMERA_CUSTOM_AVATARS_STORE, 'readwrite');
        tx.objectStore(CAMERA_CUSTOM_AVATARS_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  const current = await loadCustomAvatarsAsync();
  const next = current.filter((item) => item.id !== id);
  mirrorCustomAvatarsToLocalStorage(next);
  return next;
}
