import { CursorEffectMode } from '../types/whiteboard';

export type CursorEffectCategory =
  | 'all'
  | 'pointers'
  | 'glow'
  | 'trails'
  | 'companions'
  | 'fun';

export interface CursorEffectOption {
  id: CursorEffectMode;
  category: Exclude<CursorEffectCategory, 'all'>;
  icon: string;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
  accent: string;
}

export const CURSOR_EFFECT_CATEGORIES: Array<{
  id: CursorEffectCategory;
  labelAr: string;
  labelEn: string;
  icon: string;
}> = [
  { id: 'all', labelAr: 'الكل', labelEn: 'All', icon: '✨' },
  { id: 'pointers', labelAr: 'مؤشرات ملاحقة', labelEn: 'Followers', icon: '🖱️' },
  { id: 'glow', labelAr: 'دوائر ونيون', labelEn: 'Glow & Neon', icon: '💫' },
  { id: 'trails', labelAr: 'أشرطة ونجوم', labelEn: 'Ribbons & Stars', icon: '🌈' },
  { id: 'companions', labelAr: 'رفاق تفاعليون', labelEn: 'Companions', icon: '🐱' },
  { id: 'fun', labelAr: 'ممتعة إضافية', labelEn: 'Fun FX', icon: '🦋' },
];

export const CURSOR_EFFECTS_CATALOG: CursorEffectOption[] = [
  {
    id: 'miniCursors',
    category: 'pointers',
    icon: '🖱️',
    labelAr: 'مؤشرات صغيرة ملاحقة',
    labelEn: 'Mini Follower Cursors',
    descAr: 'سرب مؤشرات صغيرة تلاحق الماوس بسلاسة',
    descEn: 'Smooth flock of mini arrows trailing your pointer',
    accent: '#6366F1',
  },
  {
    id: 'trailingDot',
    category: 'pointers',
    icon: '🧲',
    labelAr: 'نقطة متتبعة مغناطيسية',
    labelEn: 'Magnetic Follower Dot',
    descAr: 'نقطة مضيئة مشدودة بخيط ناعم للمؤشر',
    descEn: 'Glowing orb connected smoothly to your pointer',
    accent: '#0EA5E9',
  },
  {
    id: 'glowRings',
    category: 'glow',
    icon: '💫',
    labelAr: 'دوائر متوهجة ونابضة',
    labelEn: 'Glowing Circles',
    descAr: 'دوائر مضيئة تنبض وتتسع مع الحركة والنقر',
    descEn: 'Luminous circles pulsing around cursor & clicks',
    accent: '#A855F7',
  },
  {
    id: 'ripples',
    category: 'glow',
    icon: '💧',
    labelAr: 'تموجات دوائر مضيئة',
    labelEn: 'Light Ripples',
    descAr: 'موجات دائرية متتالية حول مسار الماوس',
    descEn: 'Expanding ripple waves along cursor movement',
    accent: '#0284C7',
  },
  {
    id: 'ribbon',
    category: 'trails',
    icon: '🌈',
    labelAr: 'شريط ملون انسيابي',
    labelEn: 'Colorful Ribbon Trail',
    descAr: 'شريط قوس قزح ناعم يتدفق خلف القلم والماوس',
    descEn: 'Silky rainbow ribbon flowing gracefully behind cursor',
    accent: '#EC4899',
  },
  {
    id: 'neon',
    category: 'glow',
    icon: '⚡',
    labelAr: 'نيون متوهج',
    labelEn: 'Glowing Neon',
    descAr: 'هالة ومسار نيون مشرق عالي التوهج',
    descEn: 'Bright electric neon aura & glowing plasma trail',
    accent: '#22D3EE',
  },
  {
    id: 'stars',
    category: 'trails',
    icon: '🌟',
    labelAr: 'تساقط وتلألؤ النجوم',
    labelEn: 'Starfall & Sparkles',
    descAr: 'نجوم دوارة تتساقط وتتلالأ على طول المسار',
    descEn: 'Twinkling stars cascading gently along the path',
    accent: '#F59E0B',
  },
  {
    id: 'cat',
    category: 'companions',
    icon: '🐱',
    labelAr: 'قطة تفاعلية',
    labelEn: 'Interactive Cat',
    descAr: 'قطة لطيفة تلاحق المؤشر وتقفز بفرح عند النقر',
    descEn: 'Playful cat tracking pointer with paw prints & hearts',
    accent: '#EA580C',
  },
  {
    id: 'octopus',
    category: 'companions',
    icon: '🐙',
    labelAr: 'أخطبوط فضائي',
    labelEn: 'Space Octopus',
    descAr: 'أخطبوط فضائي بأذرع متموجة ونجوم مجرية',
    descEn: 'Cosmic space octopus gliding with wavy tentacles',
    accent: '#9333EA',
  },
  {
    id: 'haloSpotlight',
    category: 'glow',
    icon: '🔆',
    labelAr: 'هالة ضوئية مركّزة',
    labelEn: 'Halo Spotlight',
    descAr: 'هالة إضاءة دافئة لتحديد الشرح أمام الطلاب',
    descEn: 'Warm luminous halo highlighting what you point at',
    accent: '#EAB308',
  },
  {
    id: 'laserDot',
    category: 'glow',
    icon: '🔴',
    labelAr: 'نقطة ليزر مضيئة',
    labelEn: 'Glowing Laser Dot',
    descAr: 'نقطة ليزر واضحة بنبض لطيف للسبورة الذكية',
    descEn: 'Crisp glowing laser dot for smartboard pointing',
    accent: '#EF4444',
  },
  {
    id: 'pointerWand',
    category: 'pointers',
    icon: '🪄',
    labelAr: 'عصا المعلم السحرية',
    labelEn: 'Teacher Magic Wand',
    descAr: 'عصا نجمية مرافقة للمؤشر مع لمعة سحرية',
    descEn: 'Star wand pointer for lively classroom pointing',
    accent: '#D97706',
  },
  {
    id: 'bubbles',
    category: 'fun',
    icon: '🫧',
    labelAr: 'فقاعات قزحية عائمة',
    labelEn: 'Floating Bubbles',
    descAr: 'فقاعات صابون لامعة ترتفع وتنفجر عند النقر',
    descEn: 'Iridescent bubbles drifting upward along your trail',
    accent: '#38BDF8',
  },
  {
    id: 'butterflies',
    category: 'fun',
    icon: '🦋',
    labelAr: 'فراشات محلّقة',
    labelEn: 'Fluttering Butterflies',
    descAr: 'فراشات ملونة ترفرف أجنحتها حول المؤشر',
    descEn: 'Colorful butterflies fluttering gently as you move',
    accent: '#EC4899',
  },
  {
    id: 'fireflies',
    category: 'fun',
    icon: '✨',
    labelAr: 'يراعات مضيئة',
    labelEn: 'Glowing Fireflies',
    descAr: 'يراعات ضوئية تنبض وتسبح بلطف خلف الماوس',
    descEn: 'Bioluminescent fireflies floating along cursor motion',
    accent: '#84CC16',
  },
  {
    id: 'magicDust',
    category: 'trails',
    icon: '🌠',
    labelAr: 'غبار السحر المتلألئ',
    labelEn: 'Magic Wand Dust',
    descAr: 'شرارات بريق نجمية متطايرة مع كل حركة',
    descEn: 'Glittering 4-point sparkles scattering on movement',
    accent: '#C084FC',
  },
  {
    id: 'geoBurst',
    category: 'fun',
    icon: '🔷',
    labelAr: 'أشكال هندسية متناثرة',
    labelEn: 'Geometric Bursts',
    descAr: 'مثلثات وسداسيات ونجوم دوارة مع حركة القلم',
    descEn: 'Rotating geometric shapes bursting from cursor',
    accent: '#14B8A6',
  },
];

export const CURSOR_COLOR_PRESETS: Array<{
  id: string;
  labelAr: string;
  labelEn: string;
  swatch: string;
}> = [
  { id: 'auto', labelAr: 'ملون تلقائي', labelEn: 'Auto Rainbow', swatch: 'conic-gradient(#EF4444, #F59E0B, #10B981, #0EA5E9, #A855F7, #EF4444)' },
  { id: '#EF4444', labelAr: 'أحمر', labelEn: 'Red', swatch: '#EF4444' },
  { id: '#0EA5E9', labelAr: 'أزرق سماوي', labelEn: 'Cyan', swatch: '#0EA5E9' },
  { id: '#10B981', labelAr: 'أخضر زمردي', labelEn: 'Emerald', swatch: '#10B981' },
  { id: '#F59E0B', labelAr: 'ذهبي', labelEn: 'Gold', swatch: '#F59E0B' },
  { id: '#A855F7', labelAr: 'بنفسجي', labelEn: 'Violet', swatch: '#A855F7' },
  { id: '#EC4899', labelAr: 'وردي', labelEn: 'Pink', swatch: '#EC4899' },
];
