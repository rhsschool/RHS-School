export type Kids3DCategory = 'core' | 'heroes' | 'adventure' | 'edu' | 'custom';

export type Kids3DPoseId = 'welcome' | 'cheer' | 'hero';

export type Kids3DMotionType =
  | 'clap'
  | 'stars'
  | 'heart'
  | 'thumbs-up'
  | 'trophy'
  | 'rainbow'
  | 'rocket'
  | 'balloons'
  | 'pencil'
  | 'surprised'
  | 'walk-wave'
  | 'jump-cheer'
  | 'hero-spin';

export type Kids3DSoundType =
  | 'applause'
  | 'star'
  | 'celebrate'
  | 'magic'
  | 'laugh'
  | 'check'
  | 'boost';

export interface Kids3DItemDef {
  id: string;
  category: Kids3DCategory;
  nameAr: string;
  nameEn: string;
  badgeAr: string;
  badgeEn: string;
  accent: string;
  secondary: string;
  keywords: string[];
  motion: Kids3DMotionType;
  sound: Kids3DSoundType;
  isCharacter?: boolean;
  /** Default pose when clicking a character card */
  defaultPose?: Kids3DPoseId;
  /** Available pose options for characters */
  poses?: Array<{
    id: Kids3DPoseId;
    labelAr: string;
    labelEn: string;
    emoji: string;
  }>;
  /** For user-uploaded local PNG/WebP/JPG/GIF stickers */
  customDataUrl?: string;
}

export interface PlacedKids3DSticker {
  instanceId: string;
  itemId: string;
  nameAr: string;
  nameEn: string;
  accent: string;
  pose: Kids3DPoseId;
  x: number; // viewport % (8..92)
  y: number; // viewport % (14..82)
  scale: number; // 0.6..2.0
  rotation: number; // degrees (-45..45)
  pinned: boolean;
  isCharacter: boolean;
  sound: Kids3DSoundType;
  motion: Kids3DMotionType;
  customDataUrl?: string;
  createdAt: number;
}

export interface DockedKids3DItem {
  itemId: string;
  pose: Kids3DPoseId;
  nameAr: string;
  nameEn: string;
  accent: string;
  customDataUrl?: string;
}

export const KIDS_3D_PLACED_KEY = 'rhs_kids3d_placed_v1';
export const KIDS_3D_DOCKED_KEY = 'rhs_kids3d_docked_v1';
export const KIDS_3D_CUSTOM_KEY = 'rhs_kids3d_custom_v1';

const DEFAULT_CHARACTER_POSES: NonNullable<Kids3DItemDef['poses']> = [
  { id: 'welcome', labelAr: 'ترحيب', labelEn: 'Wave', emoji: '👋' },
  { id: 'cheer', labelAr: 'تشجيع وتصفيق', labelEn: 'Cheer', emoji: '👏' },
  { id: 'hero', labelAr: 'قفزة بطولية', labelEn: 'Jump', emoji: '🚀' },
];

/**
 * 10 built-in 3D procedural transparent cutout stickers (zero API, zero external URLs)
 */
export const KIDS_3D_CORE_STICKERS: Kids3DItemDef[] = [
  {
    id: 'k3d-clap',
    category: 'core',
    nameAr: 'تصفيق حار',
    nameEn: 'Clapping Hands',
    badgeAr: 'تصفيق + اهتزاز 3D',
    badgeEn: '3D Clap Burst',
    accent: '#F59E0B',
    secondary: '#FB923C',
    keywords: ['تصفيق', 'صفق', 'تشجيع', 'برافو', 'clap', 'applause', 'bravo', 'hands'],
    motion: 'clap',
    sound: 'applause',
  },
  {
    id: 'k3d-stars',
    category: 'core',
    nameAr: 'نجوم متلألئة',
    nameEn: 'Sparkling Stars',
    badgeAr: 'دوران ولمعان 3D',
    badgeEn: '3D Twinkle Spin',
    accent: '#EAB308',
    secondary: '#FACC15',
    keywords: ['نجوم', 'نجمة', 'متلألئة', 'تفوق', 'star', 'stars', 'sparkle', 'shine'],
    motion: 'stars',
    sound: 'star',
  },
  {
    id: 'k3d-heart',
    category: 'core',
    nameAr: 'قلب محبة 3D',
    nameEn: 'Glowing 3D Heart',
    badgeAr: 'نبض وطفو 3D',
    badgeEn: '3D Heart Beat',
    accent: '#E11D48',
    secondary: '#FB7185',
    keywords: ['قلب', 'حب', 'رائع', 'فخورة', 'heart', 'love', 'glow', 'proud'],
    motion: 'heart',
    sound: 'star',
  },
  {
    id: 'k3d-thumbs-up',
    category: 'core',
    nameAr: 'إبهام لأعلى',
    nameEn: 'Thumbs Up!',
    badgeAr: 'قفزة تأكيد 3D',
    badgeEn: '3D Like Pop',
    accent: '#16A34A',
    secondary: '#4ADE80',
    keywords: ['إبهام', 'ممتاز', 'أحسنت', 'موافق', 'thumb', 'thumbs', 'like', 'good', 'great'],
    motion: 'thumbs-up',
    sound: 'check',
  },
  {
    id: 'k3d-trophy',
    category: 'core',
    nameAr: 'كأس التفوق',
    nameEn: 'Gold Trophy',
    badgeAr: 'تألق بطولي 3D',
    badgeEn: '3D Champion Lift',
    accent: '#D97706',
    secondary: '#FDE047',
    keywords: ['كأس', 'تفوق', 'فوز', 'بطل', 'ميدالية', 'trophy', 'cup', 'winner', 'award', 'gold'],
    motion: 'trophy',
    sound: 'celebrate',
  },
  {
    id: 'k3d-rainbow',
    category: 'core',
    nameAr: 'قوس قزح',
    nameEn: 'Rainbow Glow',
    badgeAr: 'قوس متموج 3D',
    badgeEn: '3D Sky Float',
    accent: '#8B5CF6',
    secondary: '#38BDF8',
    keywords: ['قوس', 'قزح', 'ألوان', 'سعادة', 'سحابة', 'rainbow', 'colors', 'cloud', 'happy'],
    motion: 'rainbow',
    sound: 'magic',
  },
  {
    id: 'k3d-rocket',
    category: 'core',
    nameAr: 'صاروخ الانطلاق',
    nameEn: 'Turbo Rocket',
    badgeAr: 'انطلاق للأعلى 3D',
    badgeEn: '3D Boost Launch',
    accent: '#EF4444',
    secondary: '#3B82F6',
    keywords: ['صاروخ', 'انطلاق', 'فضاء', 'سرعة', 'حماس', 'rocket', 'space', 'launch', 'boost'],
    motion: 'rocket',
    sound: 'boost',
  },
  {
    id: 'k3d-balloons',
    category: 'core',
    nameAr: 'بالونات الاحتفال',
    nameEn: 'Party Balloons',
    badgeAr: 'طفو ومرح 3D',
    badgeEn: '3D Float Party',
    accent: '#EC4899',
    secondary: '#06B6D4',
    keywords: ['بالون', 'بالونات', 'حفلة', 'عيد', 'احتفال', 'balloon', 'balloons', 'party', 'fun'],
    motion: 'balloons',
    sound: 'celebrate',
  },
  {
    id: 'k3d-pencil',
    category: 'core',
    nameAr: 'قلم يكتب',
    nameEn: 'Writing Pencil',
    badgeAr: 'كتابة وحركة 3D',
    badgeEn: '3D Sketch Bounce',
    accent: '#EA580C',
    secondary: '#FACC15',
    keywords: ['قلم', 'كتابة', 'يكتب', 'درس', 'ملاحظة', 'pencil', 'write', 'draw', 'study'],
    motion: 'pencil',
    sound: 'check',
  },
  {
    id: 'k3d-surprised',
    category: 'core',
    nameAr: 'وجه مندهش',
    nameEn: 'Wow Surprised!',
    badgeAr: 'تكبير ومفاجأة 3D',
    badgeEn: '3D Wow Zoom',
    accent: '#7C3AED',
    secondary: '#FBBF24',
    keywords: ['دهشة', 'مندهش', 'واو', 'مفاجأة', 'وجه', 'surprised', 'wow', 'face', 'shock', 'amazed'],
    motion: 'surprised',
    sound: 'laugh',
  },
];

/**
 * 16 original, trademark-safe 3D layered cartoon characters inspired by favorite kids' worlds
 */
export const KIDS_3D_CHARACTERS: Kids3DItemDef[] = [
  // Heroes & Fantasy (6)
  {
    id: 'char-lady-spot',
    category: 'heroes',
    isCharacter: true,
    nameAr: 'بطلة النقط الحمراء',
    nameEn: 'Red Spot Heroine',
    badgeAr: 'أبطال · قفزة + ترحيب',
    badgeEn: 'Hero · Jump & Wave',
    accent: '#DC2626',
    secondary: '#1E293B',
    keywords: ['دعسوقة', 'بطلة', 'أحمر', 'نقط', 'خيال', 'ladybug', 'spot', 'red', 'hero', 'miraculous'],
    motion: 'hero-spin',
    sound: 'celebrate',
    defaultPose: 'hero',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-night-cat',
    category: 'heroes',
    isCharacter: true,
    nameAr: 'بطل القط الليلي',
    nameEn: 'Night Cat Hero',
    badgeAr: 'أبطال · حركة رشاقة',
    badgeEn: 'Hero · Agile Leap',
    accent: '#10B981',
    secondary: '#0F172A',
    keywords: ['قط', 'أسود', 'بطل', 'ليلي', 'cat', 'noir', 'black', 'hero', 'green', 'emerald'],
    motion: 'hero-spin',
    sound: 'boost',
    defaultPose: 'hero',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-ice-queen',
    category: 'heroes',
    isCharacter: true,
    nameAr: 'ملكة الجليد',
    nameEn: 'Ice Crystal Queen',
    badgeAr: 'خيال · بريق ثلجي',
    badgeEn: 'Fantasy · Frost Glow',
    accent: '#0284C7',
    secondary: '#BAE6FD',
    keywords: ['ملكة', 'جليد', 'ثلج', 'إلسا', 'فروزن', 'ice', 'queen', 'snow', 'frost', 'elsa', 'frozen'],
    motion: 'walk-wave',
    sound: 'magic',
    defaultPose: 'welcome',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-snow-princess',
    category: 'heroes',
    isCharacter: true,
    nameAr: 'أميرة الثلج',
    nameEn: 'Winter Princess',
    badgeAr: 'خيال · ترحيب وتصفيق',
    badgeEn: 'Fantasy · Warm Cheer',
    accent: '#DB2777',
    secondary: '#0EA5E9',
    keywords: ['أميرة', 'ثلج', 'آنا', 'فروزن', 'princess', 'winter', 'snow', 'anna', 'frozen'],
    motion: 'jump-cheer',
    sound: 'star',
    defaultPose: 'cheer',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-web-hero',
    category: 'heroes',
    isCharacter: true,
    nameAr: 'البطل العنكبوتي',
    nameEn: 'Web Jumper Hero',
    badgeAr: 'أبطال · قفزة بطولية',
    badgeEn: 'Hero · Web Leap',
    accent: '#E11D48',
    secondary: '#1D4ED8',
    keywords: ['عنكبوت', 'سبايدر', 'بطل', 'web', 'spider', 'hero', 'jump', 'red', 'blue'],
    motion: 'hero-spin',
    sound: 'boost',
    defaultPose: 'hero',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-star-cape',
    category: 'heroes',
    isCharacter: true,
    nameAr: 'البطل الخارق',
    nameEn: 'Star Cape Hero',
    badgeAr: 'أبطال · طيران وشجاعة',
    badgeEn: 'Hero · Super Flight',
    accent: '#B91C1C',
    secondary: '#FACC15',
    keywords: ['خارق', 'بطل', 'عباءة', 'سوبر', 'super', 'hero', 'cape', 'gold', 'star'],
    motion: 'hero-spin',
    sound: 'celebrate',
    defaultPose: 'hero',
    poses: DEFAULT_CHARACTER_POSES,
  },

  // Adventure & Comedy (6)
  {
    id: 'char-bunny',
    category: 'adventure',
    isCharacter: true,
    nameAr: 'الأرنب المغامر',
    nameEn: 'Explorer Bunny',
    badgeAr: 'مغامرة · قفزة مرحة',
    badgeEn: 'Adventure · Hop Cheer',
    accent: '#0D9488',
    secondary: '#F472B6',
    keywords: ['أرنب', 'مغامر', 'لطيف', 'bunny', 'rabbit', 'explorer', 'adventure', 'hop'],
    motion: 'jump-cheer',
    sound: 'laugh',
    defaultPose: 'cheer',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-bear',
    category: 'adventure',
    isCharacter: true,
    nameAr: 'الدب اللطيف',
    nameEn: 'Cute Teddy Bear',
    badgeAr: 'مغامرة · عناق وترحيب',
    badgeEn: 'Cute · Warm Wave',
    accent: '#B45309',
    secondary: '#FCD34D',
    keywords: ['دب', 'لطيف', 'عسل', 'bear', 'teddy', 'cute', 'honey', 'hug'],
    motion: 'walk-wave',
    sound: 'check',
    defaultPose: 'welcome',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-space-cat',
    category: 'adventure',
    isCharacter: true,
    nameAr: 'القطة الفضائية',
    nameEn: 'Cosmic Kitty',
    badgeAr: 'فضاء · طفو مجسم',
    badgeEn: 'Space · Zero-G Float',
    accent: '#9333EA',
    secondary: '#38BDF8',
    keywords: ['قطة', 'فضاء', 'فضائية', 'مجرة', 'cat', 'kitty', 'space', 'cosmic', 'purple'],
    motion: 'walk-wave',
    sound: 'magic',
    defaultPose: 'welcome',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-space-boy',
    category: 'adventure',
    isCharacter: true,
    nameAr: 'الفتى الفضائي',
    nameEn: 'Mini Astronaut',
    badgeAr: 'فضاء · قفزة نجمية',
    badgeEn: 'Space · Star Jump',
    accent: '#2563EB',
    secondary: '#06B6D4',
    keywords: ['فتى', 'رائد', 'فضاء', 'صاروخ', 'astronaut', 'space', 'boy', 'explorer'],
    motion: 'hero-spin',
    sound: 'boost',
    defaultPose: 'hero',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-dino',
    category: 'adventure',
    isCharacter: true,
    nameAr: 'الديناصور الأخضر المرح',
    nameEn: 'Happy Baby Dino',
    badgeAr: 'كوميديا · قفزة وتصفيق',
    badgeEn: 'Comedy · Dino Hop',
    accent: '#16A34A',
    secondary: '#A3E635',
    keywords: ['ديناصور', 'أخضر', 'مرح', 'dino', 'dinosaur', 'green', 'happy', 'funny'],
    motion: 'jump-cheer',
    sound: 'laugh',
    defaultPose: 'cheer',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-robot',
    category: 'adventure',
    isCharacter: true,
    nameAr: 'الروبوت الصغير',
    nameEn: 'Mini Helper Bot',
    badgeAr: 'مغامرة · وميض وترحيب',
    badgeEn: 'Tech · Glow Wave',
    accent: '#0891B2',
    secondary: '#38BDF8',
    keywords: ['روبوت', 'آلي', 'ذكي', 'صغير', 'robot', 'bot', 'mini', 'tech', 'smart'],
    motion: 'walk-wave',
    sound: 'check',
    defaultPose: 'welcome',
    poses: DEFAULT_CHARACTER_POSES,
  },

  // Educational Kids (4)
  {
    id: 'char-owl',
    category: 'edu',
    isCharacter: true,
    nameAr: 'البومة الحكيمة',
    nameEn: 'Wise Scholar Owl',
    badgeAr: 'تعليمي · تشجيع وتفوق',
    badgeEn: 'Edu · Smart Praise',
    accent: '#7C2D12',
    secondary: '#6366F1',
    keywords: ['بومة', 'حكيمة', 'تعليم', 'ذكي', 'قراءة', 'owl', 'wise', 'study', 'smart', 'edu'],
    motion: 'walk-wave',
    sound: 'star',
    defaultPose: 'welcome',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-fox',
    category: 'edu',
    isCharacter: true,
    nameAr: 'الثعلب الرياضي',
    nameEn: 'Sporty Math Fox',
    badgeAr: 'تعليمي · قفزة بطل',
    badgeEn: 'Edu · Victory Hop',
    accent: '#EA580C',
    secondary: '#F59E0B',
    keywords: ['ثعلب', 'رياضي', 'حساب', 'رياضيات', 'fox', 'sport', 'math', 'fast', 'orange'],
    motion: 'jump-cheer',
    sound: 'celebrate',
    defaultPose: 'cheer',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-bee',
    category: 'edu',
    isCharacter: true,
    nameAr: 'النحلة المجتهدة',
    nameEn: 'Busy Study Bee',
    badgeAr: 'تعليمي · اجتهاد ونشاط',
    badgeEn: 'Edu · Buzz Cheer',
    accent: '#CA8A04',
    secondary: '#78350F',
    keywords: ['نحلة', 'مجتهدة', 'عسل', 'نشاط', 'bee', 'busy', 'study', 'yellow', 'hardworking'],
    motion: 'jump-cheer',
    sound: 'star',
    defaultPose: 'cheer',
    poses: DEFAULT_CHARACTER_POSES,
  },
  {
    id: 'char-star-kid',
    category: 'edu',
    isCharacter: true,
    nameAr: 'النجمة المبتسمة',
    nameEn: 'Smiling Buddy Star',
    badgeAr: 'تعليمي · دوران ولمعان',
    badgeEn: 'Edu · Shiny Cheer',
    accent: '#D97706',
    secondary: '#FDE047',
    keywords: ['نجمة', 'مبتسمة', 'تفوق', 'تشجيع', 'star', 'smile', 'happy', 'gold', 'reward'],
    motion: 'hero-spin',
    sound: 'celebrate',
    defaultPose: 'cheer',
    poses: DEFAULT_CHARACTER_POSES,
  },
];

export const ALL_KIDS_3D_ITEMS: Kids3DItemDef[] = [
  ...KIDS_3D_CORE_STICKERS,
  ...KIDS_3D_CHARACTERS,
];

export function loadPlacedKids3D(): PlacedKids3DSticker[] {
  try {
    const raw = window.localStorage.getItem(KIDS_3D_PLACED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => x && x.instanceId && x.itemId) : [];
  } catch {
    return [];
  }
}

export function savePlacedKids3D(items: PlacedKids3DSticker[]): void {
  try {
    window.localStorage.setItem(KIDS_3D_PLACED_KEY, JSON.stringify(items.slice(-24)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadDockedKids3D(): DockedKids3DItem[] {
  try {
    const raw = window.localStorage.getItem(KIDS_3D_DOCKED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => x && x.itemId) : [];
  } catch {
    return [];
  }
}

export function saveDockedKids3D(items: DockedKids3DItem[]): void {
  try {
    window.localStorage.setItem(KIDS_3D_DOCKED_KEY, JSON.stringify(items.slice(-16)));
  } catch {
    // Ignore quota errors
  }
}

export function loadCustomKids3D(): Kids3DItemDef[] {
  try {
    const raw = window.localStorage.getItem(KIDS_3D_CUSTOM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => x && x.id && x.customDataUrl) : [];
  } catch {
    return [];
  }
}

export function saveCustomKids3D(items: Kids3DItemDef[]): void {
  try {
    window.localStorage.setItem(KIDS_3D_CUSTOM_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
}
