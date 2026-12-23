export type ThreeEffectQuality = 'high' | 'balanced' | 'low';

export type EffectCategoryId = 'all' | 'math' | 'cheer' | 'nature' | 'kids';

/**
 * Exact 50 effects matching the attached reference encyclopedia:
 * «موسوعة التأثيرات الاحتفالية 3D — 50 تأثيرًا واقعيًا تفاعليًا لـ rhs-board»
 * Legacy IDs remain accepted through normalizeCelebrationKind().
 */
export type CelebrationEffectId =
  // Row 1 (1–9)
  | 'balloons'
  | 'butterflies'
  | 'stars'
  | 'rocket'
  | 'fireworks'
  | 'airplane'
  | 'confetti'
  | 'bubbles'
  | 'trophy'
  // Row 2 (10–20)
  | 'numberRain'
  | 'mathSymbols'
  | 'sorobanBeads'
  | 'check'
  | 'mathEquations'
  | 'wrong'
  | 'gears'
  | 'geoShapes'
  | 'perfect100'
  | 'countdown'
  | 'medal'
  // Row 3 (21–30)
  | 'certificate'
  | 'applause'
  | 'thumbsUp'
  | 'hearts'
  | 'laugh'
  | 'bunting'
  | 'ribbonBurst'
  | 'gift'
  | 'crown'
  | 'rainbow'
  // Row 4 (31–40)
  | 'snow'
  | 'springRain'
  | 'autumnLeaves'
  | 'petals'
  | 'beesFlowers'
  | 'birds'
  | 'lightning'
  | 'clouds'
  | 'shootingStar'
  | 'spacePlanet'
  // Row 5 (41–50)
  | 'colorfulFish'
  | 'paperBoats'
  | 'cars'
  | 'joyTrain'
  | 'kites'
  | 'musicNotes'
  | 'drumroll'
  | 'watercolors'
  | 'candy'
  | 'magic';

export type Effect3DFamily =
  | 'balloon'
  | 'butterfly'
  | 'stars'
  | 'rocket'
  | 'firework'
  | 'airplane'
  | 'confetti'
  | 'bubbles'
  | 'trophy'
  | 'numberRain'
  | 'mathSymbols'
  | 'soroban'
  | 'check'
  | 'mathEquations'
  | 'wrong'
  | 'gears'
  | 'geoShapes'
  | 'perfect100'
  | 'countdown'
  | 'medal'
  | 'certificate'
  | 'applause'
  | 'thumbsUp'
  | 'hearts'
  | 'laughFaces'
  | 'bunting'
  | 'ribbon'
  | 'gift'
  | 'crown'
  | 'rainbow'
  | 'snow'
  | 'springRain'
  | 'leaves'
  | 'petals'
  | 'beesFlowers'
  | 'birds'
  | 'lightning'
  | 'clouds'
  | 'comet'
  | 'planet'
  | 'fish'
  | 'paperBoat'
  | 'car'
  | 'train'
  | 'kites'
  | 'music'
  | 'drum'
  | 'watercolors'
  | 'candy'
  | 'magicBurst';

export interface CelebrationEffectOption {
  id: CelebrationEffectId;
  refNum: number;
  emoji: string;
  ar: string;
  en: string;
  durationMs: number;
  accent: string;
  softBgLight: string;
  softBgDark: string;
  borderTint: string;
  category: Exclude<EffectCategoryId, 'all'>;
  palette: [string, string, string];
  family: Effect3DFamily;
}

export const EFFECT_CATEGORIES: ReadonlyArray<{ id: EffectCategoryId; ar: string; en: string; emoji: string }> = [
  { id: 'all', ar: 'الكل (50)', en: 'All (50)', emoji: '✨' },
  { id: 'math', ar: 'رياضيات', en: 'Math', emoji: '🧮' },
  { id: 'cheer', ar: 'تحفيز', en: 'Cheer', emoji: '🏆' },
  { id: 'nature', ar: 'طبيعة', en: 'Nature', emoji: '🌈' },
  { id: 'kids', ar: 'أطفال', en: 'Kids', emoji: '🎈' },
] as const;

export const CELEBRATION_EFFECT_OPTIONS: CelebrationEffectOption[] = [
  // Row 1 (1–9)
  {
    id: 'balloons', refNum: 1, emoji: '🎈', ar: 'بالونات ملونة', en: 'Color Balloons',
    durationMs: 3900, accent: '#E11D48', softBgLight: '#FFF1F2', softBgDark: 'rgba(136,19,55,0.35)', borderTint: '#FB7185',
    category: 'kids', palette: ['#EF4444', '#38BDF8', '#FACC15'], family: 'balloon',
  },
  {
    id: 'butterflies', refNum: 2, emoji: '🦋', ar: 'فراشات ملونة', en: 'Color Butterflies',
    durationMs: 3900, accent: '#7C3AED', softBgLight: '#F5F3FF', softBgDark: 'rgba(76,29,149,0.35)', borderTint: '#A78BFA',
    category: 'nature', palette: ['#8B5CF6', '#EC4899', '#F59E0B'], family: 'butterfly',
  },
  {
    id: 'stars', refNum: 3, emoji: '⭐', ar: 'نجوم متلألئة', en: 'Twinkling Stars',
    durationMs: 3600, accent: '#CA8A04', softBgLight: '#FEFCE8', softBgDark: 'rgba(113,63,18,0.35)', borderTint: '#FACC15',
    category: 'cheer', palette: ['#FACC15', '#FEF08A', '#F59E0B'], family: 'stars',
  },
  {
    id: 'rocket', refNum: 4, emoji: '🚀', ar: 'صاروخ منطلق', en: 'Rocket Launch',
    durationMs: 3800, accent: '#EA580C', softBgLight: '#FFF7ED', softBgDark: 'rgba(124,45,18,0.35)', borderTint: '#FB923C',
    category: 'kids', palette: ['#EF4444', '#F1F5F9', '#F97316'], family: 'rocket',
  },
  {
    id: 'fireworks', refNum: 5, emoji: '🎆', ar: 'ألعاب نارية وشهب', en: 'Fireworks Burst',
    durationMs: 3800, accent: '#9333EA', softBgLight: '#FAF5FF', softBgDark: 'rgba(88,28,135,0.35)', borderTint: '#C084FC',
    category: 'cheer', palette: ['#FACC15', '#F43F5E', '#38BDF8'], family: 'firework',
  },
  {
    id: 'airplane', refNum: 6, emoji: '✈️', ar: 'طائرة محلّقة', en: 'Flying Airplane',
    durationMs: 3800, accent: '#0284C7', softBgLight: '#F0F9FF', softBgDark: 'rgba(12,74,110,0.35)', borderTint: '#38BDF8',
    category: 'kids', palette: ['#F8FAFC', '#0EA5E9', '#1E3A8A'], family: 'airplane',
  },
  {
    id: 'confetti', refNum: 7, emoji: '🎊', ar: 'قصاصات احتفال', en: 'Party Confetti',
    durationMs: 3700, accent: '#DB2777', softBgLight: '#FDF2F8', softBgDark: 'rgba(131,24,67,0.35)', borderTint: '#F472B6',
    category: 'cheer', palette: ['#EF4444', '#FACC15', '#38BDF8'], family: 'confetti',
  },
  {
    id: 'bubbles', refNum: 8, emoji: '🫧', ar: 'فقاعات صابون', en: 'Soap Bubbles',
    durationMs: 3900, accent: '#0D9488', softBgLight: '#F0FDFA', softBgDark: 'rgba(19,78,74,0.35)', borderTint: '#2DD4BF',
    category: 'nature', palette: ['#BAE6FD', '#F9A8D4', '#A7F3D0'], family: 'bubbles',
  },
  {
    id: 'trophy', refNum: 9, emoji: '🏆', ar: 'كؤوس وتيجان', en: 'Trophies & Crowns',
    durationMs: 3800, accent: '#B45309', softBgLight: '#FEF3C7', softBgDark: 'rgba(120,53,15,0.38)', borderTint: '#FBBF24',
    category: 'cheer', palette: ['#F59E0B', '#FDE047', '#92400E'], family: 'trophy',
  },

  // Row 2 (10–20)
  {
    id: 'numberRain', refNum: 10, emoji: '🔢', ar: 'مطر أرقام ملونة', en: 'Colorful Number Rain',
    durationMs: 3800, accent: '#0EA5E9', softBgLight: '#F0F9FF', softBgDark: 'rgba(12,74,110,0.35)', borderTint: '#38BDF8',
    category: 'math', palette: ['#EF4444', '#FACC15', '#10B981'], family: 'numberRain',
  },
  {
    id: 'mathSymbols', refNum: 11, emoji: '➕', ar: 'رموز العمليات الحسابية', en: 'Math Operators',
    durationMs: 3600, accent: '#EA580C', softBgLight: '#FFF7ED', softBgDark: 'rgba(124,45,18,0.35)', borderTint: '#FB923C',
    category: 'math', palette: ['#F59E0B', '#EF4444', '#0284C7'], family: 'mathSymbols',
  },
  {
    id: 'sorobanBeads', refNum: 12, emoji: '🧮', ar: 'خرز سوروبان متطاير', en: 'Soroban Abacus 3D',
    durationMs: 3900, accent: '#92400E', softBgLight: '#FFFBEB', softBgDark: 'rgba(120,53,15,0.38)', borderTint: '#D97706',
    category: 'math', palette: ['#B45309', '#F59E0B', '#78350F'], family: 'soroban',
  },
  {
    id: 'check', refNum: 13, emoji: '✅', ar: 'علامات صح خضراء', en: 'Green Checkmarks',
    durationMs: 3100, accent: '#059669', softBgLight: '#ECFDF5', softBgDark: 'rgba(6,78,59,0.35)', borderTint: '#34D399',
    category: 'math', palette: ['#10B981', '#34D399', '#FFFFFF'], family: 'check',
  },
  {
    id: 'mathEquations', refNum: 14, emoji: '√', ar: 'معادلات ومضات ضوئية', en: 'Glowing Math Flash',
    durationMs: 3600, accent: '#7C3AED', softBgLight: '#F5F3FF', softBgDark: 'rgba(76,29,149,0.35)', borderTint: '#A78BFA',
    category: 'math', palette: ['#22D3EE', '#A855F7', '#4ADE80'], family: 'mathEquations',
  },
  {
    id: 'wrong', refNum: 15, emoji: '😅', ar: 'حاول مجدداً', en: 'Try Again',
    durationMs: 2800, accent: '#EA580C', softBgLight: '#FFF7ED', softBgDark: 'rgba(124,45,18,0.35)', borderTint: '#FB923C',
    category: 'math', palette: ['#F97316', '#FDE047', '#FFFFFF'], family: 'wrong',
  },
  {
    id: 'gears', refNum: 16, emoji: '⚙️', ar: 'تروس هندسية', en: 'Engineering Gears',
    durationMs: 3800, accent: '#475569', softBgLight: '#F1F5F9', softBgDark: 'rgba(51,65,85,0.45)', borderTint: '#94A3B8',
    category: 'math', palette: ['#CBD5E1', '#64748B', '#F8FAFC'], family: 'gears',
  },
  {
    id: 'geoShapes', refNum: 17, emoji: '🔷', ar: 'أشكال هندسية', en: '3D Geometric Solids',
    durationMs: 3800, accent: '#2563EB', softBgLight: '#EFF6FF', softBgDark: 'rgba(30,58,138,0.35)', borderTint: '#60A5FA',
    category: 'math', palette: ['#3B82F6', '#EF4444', '#FACC15'], family: 'geoShapes',
  },
  {
    id: 'perfect100', refNum: 18, emoji: '💯', ar: 'نجوم 100% وامتياز', en: '100% Excellence Seal',
    durationMs: 3700, accent: '#B45309', softBgLight: '#FEF3C7', softBgDark: 'rgba(120,53,15,0.38)', borderTint: '#F59E0B',
    category: 'cheer', palette: ['#F59E0B', '#FDE047', '#DC2626'], family: 'perfect100',
  },
  {
    id: 'countdown', refNum: 19, emoji: '⏳', ar: 'عدّ تنازلي احتفالي', en: '3-2-1 Countdown',
    durationMs: 3900, accent: '#D97706', softBgLight: '#FFFBEB', softBgDark: 'rgba(120,53,15,0.35)', borderTint: '#FBBF24',
    category: 'cheer', palette: ['#FDE047', '#F59E0B', '#FFFFFF'], family: 'countdown',
  },
  {
    id: 'medal', refNum: 20, emoji: '🥇', ar: 'ميداليات ذهبية', en: 'Gold Medals',
    durationMs: 3600, accent: '#B45309', softBgLight: '#FEF3C7', softBgDark: 'rgba(120,53,15,0.38)', borderTint: '#FBBF24',
    category: 'cheer', palette: ['#FBBF24', '#DC2626', '#FDE047'], family: 'medal',
  },

  // Row 3 (21–30)
  {
    id: 'certificate', refNum: 21, emoji: '📜', ar: 'شهادات تقدير لامعة', en: 'Award Certificate',
    durationMs: 3700, accent: '#B45309', softBgLight: '#FEF3C7', softBgDark: 'rgba(120,53,15,0.35)', borderTint: '#D97706',
    category: 'cheer', palette: ['#FEF3C7', '#DC2626', '#FACC15'], family: 'certificate',
  },
  {
    id: 'applause', refNum: 22, emoji: '👏', ar: 'تصفيق متحرك', en: 'Animated Applause',
    durationMs: 3600, accent: '#D97706', softBgLight: '#FFFBEB', softBgDark: 'rgba(120,53,15,0.35)', borderTint: '#F59E0B',
    category: 'cheer', palette: ['#F5C69A', '#0EA5E9', '#FACC15'], family: 'applause',
  },
  {
    id: 'thumbsUp', refNum: 23, emoji: '👍', ar: 'إبهام إعجاب متطاير', en: 'Golden Thumbs Up',
    durationMs: 3400, accent: '#CA8A04', softBgLight: '#FEFCE8', softBgDark: 'rgba(113,63,18,0.35)', borderTint: '#EAB308',
    category: 'cheer', palette: ['#FACC15', '#F59E0B', '#FEF08A'], family: 'thumbsUp',
  },
  {
    id: 'hearts', refNum: 24, emoji: '❤️', ar: 'قلوب تشجيع', en: 'Cheer Hearts',
    durationMs: 3600, accent: '#E11D48', softBgLight: '#FFF1F2', softBgDark: 'rgba(136,19,55,0.35)', borderTint: '#FB7185',
    category: 'cheer', palette: ['#EF4444', '#EC4899', '#FB7185'], family: 'hearts',
  },
  {
    id: 'laugh', refNum: 25, emoji: '😄', ar: 'وجوه ضاحكة', en: 'Happy Laughing Faces',
    durationMs: 3600, accent: '#CA8A04', softBgLight: '#FEFCE8', softBgDark: 'rgba(113,63,18,0.35)', borderTint: '#FACC15',
    category: 'kids', palette: ['#FACC15', '#F59E0B', '#FFFFFF'], family: 'laughFaces',
  },
  {
    id: 'bunting', refNum: 26, emoji: '🎏', ar: 'رايات احتفال', en: 'Party Bunting Flags',
    durationMs: 3700, accent: '#059669', softBgLight: '#ECFDF5', softBgDark: 'rgba(6,78,59,0.35)', borderTint: '#34D399',
    category: 'kids', palette: ['#EF4444', '#FACC15', '#10B981'], family: 'bunting',
  },
  {
    id: 'ribbonBurst', refNum: 27, emoji: '🎀', ar: 'أشرطة هدايا وزينة', en: 'Gift Ribbons & Bow',
    durationMs: 3700, accent: '#DB2777', softBgLight: '#FDF2F8', softBgDark: 'rgba(131,24,67,0.35)', borderTint: '#F472B6',
    category: 'cheer', palette: ['#DC2626', '#9333EA', '#FACC15'], family: 'ribbon',
  },
  {
    id: 'gift', refNum: 28, emoji: '🎁', ar: 'هدايا متفتحة', en: 'Opening Gift Box',
    durationMs: 3800, accent: '#E11D48', softBgLight: '#FFF1F2', softBgDark: 'rgba(136,19,55,0.35)', borderTint: '#FB7185',
    category: 'kids', palette: ['#E11D48', '#FACC15', '#FFFFFF'], family: 'gift',
  },
  {
    id: 'crown', refNum: 29, emoji: '👑', ar: 'تاج ملكي متوهج', en: 'Glowing Royal Crown',
    durationMs: 3700, accent: '#D97706', softBgLight: '#FFFBEB', softBgDark: 'rgba(120,53,15,0.35)', borderTint: '#FBBF24',
    category: 'cheer', palette: ['#F59E0B', '#FDE047', '#E11D48'], family: 'crown',
  },
  {
    id: 'rainbow', refNum: 30, emoji: '🌈', ar: 'قوس قزح عابر', en: '3D Rainbow Arc',
    durationMs: 3900, accent: '#0EA5E9', softBgLight: '#F0F9FF', softBgDark: 'rgba(12,74,110,0.35)', borderTint: '#38BDF8',
    category: 'nature', palette: ['#EF4444', '#FACC15', '#3B82F6'], family: 'rainbow',
  },

  // Row 4 (31–40)
  {
    id: 'snow', refNum: 31, emoji: '❄️', ar: 'تساقط ثلج خفيف', en: 'Soft Snowfall',
    durationMs: 3900, accent: '#0284C7', softBgLight: '#F0F9FF', softBgDark: 'rgba(12,74,110,0.35)', borderTint: '#7DD3FC',
    category: 'nature', palette: ['#E0F2FE', '#FFFFFF', '#7DD3FC'], family: 'snow',
  },
  {
    id: 'springRain', refNum: 32, emoji: '🌧️', ar: 'مطر ربيعي', en: 'Spring Rain Shower',
    durationMs: 3800, accent: '#0369A1', softBgLight: '#F0F9FF', softBgDark: 'rgba(12,74,110,0.38)', borderTint: '#38BDF8',
    category: 'nature', palette: ['#94A3B8', '#38BDF8', '#E0F2FE'], family: 'springRain',
  },
  {
    id: 'autumnLeaves', refNum: 33, emoji: '🍁', ar: 'أوراق شجر خريفية', en: 'Autumn Leaves',
    durationMs: 3900, accent: '#C2410C', softBgLight: '#FFF7ED', softBgDark: 'rgba(124,45,18,0.35)', borderTint: '#FB923C',
    category: 'nature', palette: ['#EA580C', '#F59E0B', '#B91C1C'], family: 'leaves',
  },
  {
    id: 'petals', refNum: 34, emoji: '🌸', ar: 'بتلات ورد تتطاير', en: 'Rose Petals',
    durationMs: 3900, accent: '#DB2777', softBgLight: '#FDF2F8', softBgDark: 'rgba(131,24,67,0.35)', borderTint: '#F9A8D4',
    category: 'nature', palette: ['#F472B6', '#FBCFE8', '#FB7185'], family: 'petals',
  },
  {
    id: 'beesFlowers', refNum: 35, emoji: '🐝', ar: 'نحلات وزهور', en: 'Bees & Flowers',
    durationMs: 3900, accent: '#CA8A04', softBgLight: '#FEFCE8', softBgDark: 'rgba(113,63,18,0.35)', borderTint: '#FACC15',
    category: 'nature', palette: ['#FACC15', '#EC4899', '#22C55E'], family: 'beesFlowers',
  },
  {
    id: 'birds', refNum: 36, emoji: '🐦', ar: 'عصافير تحلّق', en: 'Soaring Bluebirds',
    durationMs: 3800, accent: '#0284C7', softBgLight: '#F0F9FF', softBgDark: 'rgba(12,74,110,0.35)', borderTint: '#38BDF8',
    category: 'nature', palette: ['#0EA5E9', '#BAE6FD', '#F8FAFC'], family: 'birds',
  },
  {
    id: 'lightning', refNum: 37, emoji: '⚡', ar: 'ومضات برق', en: 'Lightning Flashes',
    durationMs: 2900, accent: '#2563EB', softBgLight: '#EFF6FF', softBgDark: 'rgba(30,58,138,0.35)', borderTint: '#60A5FA',
    category: 'nature', palette: ['#E0F2FE', '#38BDF8', '#FFFFFF'], family: 'lightning',
  },
  {
    id: 'clouds', refNum: 38, emoji: '☁️', ar: 'سحب ناعمة', en: 'Soft Fluffy Clouds',
    durationMs: 3800, accent: '#64748B', softBgLight: '#F8FAFC', softBgDark: 'rgba(51,65,85,0.4)', borderTint: '#CBD5E1',
    category: 'nature', palette: ['#FFFFFF', '#E2E8F0', '#BAE6FD'], family: 'clouds',
  },
  {
    id: 'shootingStar', refNum: 39, emoji: '☄️', ar: 'شهب ومذنبات', en: 'Comets & Meteors',
    durationMs: 3400, accent: '#0284C7', softBgLight: '#F0F9FF', softBgDark: 'rgba(12,74,110,0.35)', borderTint: '#38BDF8',
    category: 'nature', palette: ['#E0F2FE', '#38BDF8', '#FFFFFF'], family: 'comet',
  },
  {
    id: 'spacePlanet', refNum: 40, emoji: '🪐', ar: 'كواكب تدور', en: 'Orbiting Planets',
    durationMs: 3900, accent: '#B45309', softBgLight: '#FFFBEB', softBgDark: 'rgba(120,53,15,0.35)', borderTint: '#F59E0B',
    category: 'math', palette: ['#D97706', '#2563EB', '#22C55E'], family: 'planet',
  },

  // Row 5 (41–50)
  {
    id: 'colorfulFish', refNum: 41, emoji: '🐠', ar: 'أسماك ملونة', en: 'Colorful Fish 3D',
    durationMs: 3900, accent: '#EA580C', softBgLight: '#FFF7ED', softBgDark: 'rgba(124,45,18,0.35)', borderTint: '#FB923C',
    category: 'nature', palette: ['#F97316', '#FFFFFF', '#FACC15'], family: 'fish',
  },
  {
    id: 'paperBoats', refNum: 42, emoji: '⛵', ar: 'قوارب ورقية', en: 'Origami Paper Boats',
    durationMs: 3800, accent: '#0D9488', softBgLight: '#F0FDFA', softBgDark: 'rgba(19,78,74,0.35)', borderTint: '#2DD4BF',
    category: 'kids', palette: ['#FFFFFF', '#6EE7B7', '#FDA4AF'], family: 'paperBoat',
  },
  {
    id: 'cars', refNum: 43, emoji: '🏎️', ar: 'سيارات سباق', en: 'Race Cars',
    durationMs: 3900, accent: '#DC2626', softBgLight: '#FEF2F2', softBgDark: 'rgba(127,29,29,0.35)', borderTint: '#F87171',
    category: 'kids', palette: ['#EF4444', '#1E293B', '#E2E8F0'], family: 'car',
  },
  {
    id: 'joyTrain', refNum: 44, emoji: '🚂', ar: 'قطار البهجة', en: 'Joy Steam Train',
    durationMs: 3900, accent: '#2563EB', softBgLight: '#EFF6FF', softBgDark: 'rgba(30,58,138,0.35)', borderTint: '#60A5FA',
    category: 'kids', palette: ['#2563EB', '#EF4444', '#FACC15'], family: 'train',
  },
  {
    id: 'kites', refNum: 45, emoji: '🪁', ar: 'طائرات ورقية', en: 'Colorful Kites',
    durationMs: 3800, accent: '#0EA5E9', softBgLight: '#F0F9FF', softBgDark: 'rgba(12,74,110,0.35)', borderTint: '#38BDF8',
    category: 'kids', palette: ['#EF4444', '#06B6D4', '#FACC15'], family: 'kites',
  },
  {
    id: 'musicNotes', refNum: 46, emoji: '🎵', ar: 'نوتات موسيقية', en: 'Golden Music Notes',
    durationMs: 3600, accent: '#CA8A04', softBgLight: '#FEFCE8', softBgDark: 'rgba(113,63,18,0.35)', borderTint: '#EAB308',
    category: 'kids', palette: ['#FACC15', '#D97706', '#FEF08A'], family: 'music',
  },
  {
    id: 'drumroll', refNum: 47, emoji: '🥁', ar: 'آلات إيقاع', en: 'Drum & Maracas',
    durationMs: 3400, accent: '#EA580C', softBgLight: '#FFF7ED', softBgDark: 'rgba(124,45,18,0.35)', borderTint: '#FB923C',
    category: 'cheer', palette: ['#DC2626', '#FDE68A', '#10B981'], family: 'drum',
  },
  {
    id: 'watercolors', refNum: 48, emoji: '🎨', ar: 'ألوان مائية', en: 'Watercolor Palette',
    durationMs: 3700, accent: '#DB2777', softBgLight: '#FDF2F8', softBgDark: 'rgba(131,24,67,0.35)', borderTint: '#F472B6',
    category: 'kids', palette: ['#D6B588', '#EF4444', '#3B82F6'], family: 'watercolors',
  },
  {
    id: 'candy', refNum: 49, emoji: '🍭', ar: 'حلوى ملونة', en: 'Colorful Candy',
    durationMs: 3700, accent: '#E11D48', softBgLight: '#FFF1F2', softBgDark: 'rgba(136,19,55,0.35)', borderTint: '#FB7185',
    category: 'kids', palette: ['#EC4899', '#FACC15', '#38BDF8'], family: 'candy',
  },
  {
    id: 'magic', refNum: 50, emoji: '✨', ar: 'انفجار بريق سحري', en: 'Magic Sparkle Burst',
    durationMs: 3600, accent: '#D97706', softBgLight: '#FFFBEB', softBgDark: 'rgba(120,53,15,0.35)', borderTint: '#FDE047',
    category: 'cheer', palette: ['#FDE047', '#FFFFFF', '#F59E0B'], family: 'magicBurst',
  },
];

export const CELEBRATION_EFFECT_IDS = new Set<CelebrationEffectId>(
  CELEBRATION_EFFECT_OPTIONS.map((item) => item.id)
);

/** Backward-compatible mapping for any older saved or remote effect IDs */
const LEGACY_EFFECT_ALIASES: Record<string, CelebrationEffectId> = {
  bell: 'drumroll',
  gavel: 'drumroll',
  whistle: 'bunting',
  boost: 'lightning',
  diamond: 'geoShapes',
  coins: 'perfect100',
  lantern: 'magic',
  crescent: 'spacePlanet',
  graduation: 'certificate',
  books: 'sorobanBeads',
  partyHorn: 'confetti',
  volcano: 'fireworks',
  tornado: 'clouds',
  oceanWaves: 'colorfulFish',
  fireflies: 'magic',
  helicopter: 'airplane',
  ufo: 'rocket',
  monsters: 'laugh',
  dolls: 'candy',
};

const LAST_CELEBRATION_STORAGE_KEY = 'rhs-last-celebration-effect-v1';
const QUALITY_STORAGE_KEY = 'rhs_effects3d_quality_v1';
const MUTED_STORAGE_KEY = 'rhs_effects_audio_muted_v1';
export const DEFAULT_CELEBRATION_EFFECT: CelebrationEffectId = 'applause';

export function isCelebrationEffectId(kind: string): kind is CelebrationEffectId {
  return CELEBRATION_EFFECT_IDS.has(kind as CelebrationEffectId);
}

export function normalizeCelebrationKind(kind: string): CelebrationEffectId | null {
  if (isCelebrationEffectId(kind)) return kind;
  if (kind in LEGACY_EFFECT_ALIASES) return LEGACY_EFFECT_ALIASES[kind];
  return null;
}

export function getCelebrationEffectMeta(id: CelebrationEffectId | string): CelebrationEffectOption {
  const normalized = normalizeCelebrationKind(String(id)) || DEFAULT_CELEBRATION_EFFECT;
  return (
    CELEBRATION_EFFECT_OPTIONS.find((item) => item.id === normalized) ||
    CELEBRATION_EFFECT_OPTIONS[0]
  );
}

export function loadLastCelebrationEffect(): CelebrationEffectId {
  if (typeof window === 'undefined') return DEFAULT_CELEBRATION_EFFECT;
  try {
    const saved = window.localStorage.getItem(LAST_CELEBRATION_STORAGE_KEY);
    if (saved) {
      const normalized = normalizeCelebrationKind(saved);
      if (normalized) return normalized;
    }
  } catch {
    // ignore storage failures
  }
  return DEFAULT_CELEBRATION_EFFECT;
}

export function saveLastCelebrationEffect(id: CelebrationEffectId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_CELEBRATION_STORAGE_KEY, id);
  } catch {
    // ignore storage failures
  }
}

export function loadEffects3DQuality(): ThreeEffectQuality {
  if (typeof window === 'undefined') return 'balanced';
  try {
    const raw = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (raw === 'high' || raw === 'balanced' || raw === 'low') return raw;
    if (window.innerWidth < 640) return 'low';
  } catch {
    // ignore
  }
  return 'balanced';
}

export function saveEffects3DQuality(q: ThreeEffectQuality): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUALITY_STORAGE_KEY, q);
  } catch {
    // ignore
  }
}

export function loadEffectsAudioMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveEffectsAudioMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTED_STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // ignore
  }
}
