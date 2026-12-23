import { InteractiveThemeDef } from './interactiveThemes';

export const CUSTOM_CARTOON_THEMES_KEY = 'rhs_custom_cartoon_themes_v1';

export interface CartoonThemeBlueprint {
  characterName: string;
  franchise?: string;
  emoji: string;
  motifEmojis: string[];
  accent: string;
  secondaryAccent: string;
  highlight: string;
  dayBoardBg: string;
  dayBoardGrad: [string, string, string];
  dayAppBg: string;
  dayInk: string;
  nightBoardBg: string;
  nightBoardGrad: [string, string, string];
  nightAppBg?: string;
  nightInk: string;
  waveform: OscillatorType;
  scaleHz: number[];
  source: 'preset' | 'ai' | 'smart';
  aliases?: string[];
}

export const CARTOON_THEME_PRESETS: CartoonThemeBlueprint[] = [
  {
    characterName: 'Ladybug',
    franchise: 'Miraculous',
    emoji: '🐞',
    motifEmojis: ['🐞', '❤️', '✨'],
    accent: '#DC2626',
    secondaryAccent: '#1E293B',
    highlight: '#F87171',
    dayBoardBg: '#FFF8F8',
    dayBoardGrad: ['#FFFFFF', '#FEF2F2', '#FFE4E6'],
    dayAppBg: '#FEE2E2',
    dayInk: '#1E1B24',
    nightBoardBg: '#1C0D12',
    nightBoardGrad: ['#2A1118', '#1C0D12', '#12080B'],
    nightInk: '#FFF1F2',
    waveform: 'triangle',
    scaleHz: [523.25, 659.25, 783.99, 1046.5],
    source: 'preset',
    aliases: ['ladybug', 'miraculous', 'marinette', 'الدعسوقة', 'دعسوقة', 'مارينت', 'ميراكولوس'],
  },
  {
    characterName: 'Cat Noir',
    franchise: 'Miraculous',
    emoji: '🐾',
    motifEmojis: ['🐾', '💚', '✨'],
    accent: '#10B981',
    secondaryAccent: '#0F172A',
    highlight: '#34D399',
    dayBoardBg: '#F4FBF8',
    dayBoardGrad: ['#FFFFFF', '#ECFDF5', '#E2F5EC'],
    dayAppBg: '#D1FAE5',
    dayInk: '#0F172A',
    nightBoardBg: '#091512',
    nightBoardGrad: ['#0F241F', '#091512', '#050C0A'],
    nightInk: '#ECFDF5',
    waveform: 'sawtooth',
    scaleHz: [329.63, 392.0, 493.88, 659.25],
    source: 'preset',
    aliases: ['cat noir', 'chat noir', 'adrien', 'القط الأسود', 'قط اسود', 'أدريان', 'كات نوار'],
  },
  {
    characterName: 'Elsa',
    franchise: 'Frozen',
    emoji: '❄️',
    motifEmojis: ['❄️', '💎', '✨'],
    accent: '#0284C7',
    secondaryAccent: '#38BDF8',
    highlight: '#BAE6FD',
    dayBoardBg: '#F5FBFF',
    dayBoardGrad: ['#FFFFFF', '#F0F9FF', '#E0F2FE'],
    dayAppBg: '#E0F2FE',
    dayInk: '#0C4A6E',
    nightBoardBg: '#081728',
    nightBoardGrad: ['#0E2744', '#081728', '#050E1A'],
    nightInk: '#F0F9FF',
    waveform: 'sine',
    scaleHz: [587.33, 739.99, 880.0, 1174.66],
    source: 'preset',
    aliases: ['elsa', 'frozen', 'إلسا', 'السا', 'فروزن', 'ملكة الثلج', 'ملكة الجليد'],
  },
  {
    characterName: 'Anna',
    franchise: 'Frozen',
    emoji: '🌻',
    motifEmojis: ['🌻', '🍂', '💙'],
    accent: '#DB2777',
    secondaryAccent: '#0369A1',
    highlight: '#F59E0B',
    dayBoardBg: '#FFF8FA',
    dayBoardGrad: ['#FFFFFF', '#FDF2F8', '#E0F2FE'],
    dayAppBg: '#FCE7F3',
    dayInk: '#1E293B',
    nightBoardBg: '#1C1022',
    nightBoardGrad: ['#2A1632', '#1C1022', '#110A15'],
    nightInk: '#FDF2F8',
    waveform: 'triangle',
    scaleHz: [440.0, 554.37, 659.25, 880.0],
    source: 'preset',
    aliases: ['anna', 'آنا', 'انا', 'أخت إلسا'],
  },
  {
    characterName: 'Spider-Man',
    franchise: 'Marvel',
    emoji: '🕷️',
    motifEmojis: ['🕷️', '🕸️', '⚡'],
    accent: '#DC2626',
    secondaryAccent: '#1D4ED8',
    highlight: '#3B82F6',
    dayBoardBg: '#F8FAFF',
    dayBoardGrad: ['#FFFFFF', '#EFF6FF', '#FEE2E2'],
    dayAppBg: '#DBEAFE',
    dayInk: '#0F172A',
    nightBoardBg: '#0E1528',
    nightBoardGrad: ['#1E1B3A', '#0E1528', '#1A0D18'],
    nightInk: '#F8FAFC',
    waveform: 'square',
    scaleHz: [293.66, 392.0, 440.0, 587.33],
    source: 'preset',
    aliases: ['spider-man', 'spiderman', 'spider man', 'سبايدر مان', 'سبيدرمان', 'الرجل العنكبوت'],
  },
  {
    characterName: 'Batman',
    franchise: 'DC Comics',
    emoji: '🦇',
    motifEmojis: ['🦇', '⚡', '🌙'],
    accent: '#EAB308',
    secondaryAccent: '#1E293B',
    highlight: '#FACC15',
    dayBoardBg: '#F8FAFC',
    dayBoardGrad: ['#FFFFFF', '#F1F5F9', '#FEF9C3'],
    dayAppBg: '#E2E8F0',
    dayInk: '#0F172A',
    nightBoardBg: '#0B0F19',
    nightBoardGrad: ['#171E2E', '#0B0F19', '#05070C'],
    nightInk: '#FEF9C3',
    waveform: 'sawtooth',
    scaleHz: [220.0, 261.63, 329.63, 440.0],
    source: 'preset',
    aliases: ['batman', 'باتمان', 'الرجل الوطواط'],
  },
  {
    characterName: 'Barbie',
    franchise: 'Barbie Dreamhouse',
    emoji: '💖',
    motifEmojis: ['💖', '🎀', '✨'],
    accent: '#EC4899',
    secondaryAccent: '#F472B6',
    highlight: '#FBCFE8',
    dayBoardBg: '#FFF5FA',
    dayBoardGrad: ['#FFFFFF', '#FDF2F8', '#FCE7F3'],
    dayAppBg: '#FCE7F3',
    dayInk: '#500724',
    nightBoardBg: '#230D1B',
    nightBoardGrad: ['#351329', '#230D1B', '#14070F'],
    nightInk: '#FDF2F8',
    waveform: 'sine',
    scaleHz: [523.25, 659.25, 783.99, 987.77],
    source: 'preset',
    aliases: ['barbie', 'باربي'],
  },
  {
    characterName: 'SpongeBob',
    franchise: 'Nickelodeon',
    emoji: '🧽',
    motifEmojis: ['🧽', '🫧', '⭐'],
    accent: '#CA8A04',
    secondaryAccent: '#0284C7',
    highlight: '#FACC15',
    dayBoardBg: '#FFFDF0',
    dayBoardGrad: ['#FFFFFF', '#FEF9C3', '#E0F2FE'],
    dayAppBg: '#FEF08A',
    dayInk: '#1E293B',
    nightBoardBg: '#0B2130',
    nightBoardGrad: ['#123347', '#0B2130', '#06151F'],
    nightInk: '#FEF9C3',
    waveform: 'triangle',
    scaleHz: [392.0, 493.88, 587.33, 783.99],
    source: 'preset',
    aliases: ['spongebob', 'sponge bob', 'سبونج بوب', 'سبونجبوب'],
  },
  {
    characterName: 'Simba',
    franchise: 'The Lion King',
    emoji: '🦁',
    motifEmojis: ['🦁', '🌅', '👑'],
    accent: '#EA580C',
    secondaryAccent: '#D97706',
    highlight: '#FBBF24',
    dayBoardBg: '#FFFBF2',
    dayBoardGrad: ['#FFFFFF', '#FEF3C7', '#FFEDD5'],
    dayAppBg: '#FFEDD5',
    dayInk: '#431407',
    nightBoardBg: '#231307',
    nightBoardGrad: ['#361C0A', '#231307', '#140B04'],
    nightInk: '#FEF3C7',
    waveform: 'triangle',
    scaleHz: [349.23, 440.0, 523.25, 698.46],
    source: 'preset',
    aliases: ['simba', 'lion king', 'سيمبا', 'الأسد الملك'],
  },
  {
    characterName: 'Moana',
    franchise: 'Disney',
    emoji: '🌺',
    motifEmojis: ['🌺', '🌊', '🐚'],
    accent: '#0891B2',
    secondaryAccent: '#E11D48',
    highlight: '#2DD4BF',
    dayBoardBg: '#F3FEFE',
    dayBoardGrad: ['#FFFFFF', '#ECFEFF', '#FFF1F2'],
    dayAppBg: '#CFFAFE',
    dayInk: '#083344',
    nightBoardBg: '#06212B',
    nightBoardGrad: ['#0A3442', '#06212B', '#04141A'],
    nightInk: '#ECFEFF',
    waveform: 'sine',
    scaleHz: [392.0, 493.88, 587.33, 739.99],
    source: 'preset',
    aliases: ['moana', 'موانا'],
  },
  {
    characterName: 'Stitch',
    franchise: 'Lilo & Stitch',
    emoji: '🐨',
    motifEmojis: ['🌺', '💙', '🌴'],
    accent: '#2563EB',
    secondaryAccent: '#06B6D4',
    highlight: '#F472B6',
    dayBoardBg: '#F4F8FF',
    dayBoardGrad: ['#FFFFFF', '#EFF6FF', '#ECFEFF'],
    dayAppBg: '#DBEAFE',
    dayInk: '#172554',
    nightBoardBg: '#0A1936',
    nightBoardGrad: ['#102854', '#0A1936', '#061022'],
    nightInk: '#EFF6FF',
    waveform: 'triangle',
    scaleHz: [440.0, 523.25, 659.25, 783.99],
    source: 'preset',
    aliases: ['stitch', 'ستيتش'],
  },
  {
    characterName: 'Mickey Mouse',
    franchise: 'Disney Classic',
    emoji: '🐭',
    motifEmojis: ['⭐', '❤️', '🎀'],
    accent: '#DC2626',
    secondaryAccent: '#EAB308',
    highlight: '#0F172A',
    dayBoardBg: '#FFFDFB',
    dayBoardGrad: ['#FFFFFF', '#FEF2F2', '#FEF9C3'],
    dayAppBg: '#FEE2E2',
    dayInk: '#0F172A',
    nightBoardBg: '#181414',
    nightBoardGrad: ['#261818', '#181414', '#100C0C'],
    nightInk: '#FEF9C3',
    waveform: 'triangle',
    scaleHz: [523.25, 587.33, 659.25, 783.99],
    source: 'preset',
    aliases: ['mickey', 'mickey mouse', 'ميكي', 'ميكي ماوس'],
  },
  {
    characterName: 'Minnie Mouse',
    franchise: 'Disney Classic',
    emoji: '🎀',
    motifEmojis: ['🎀', '💕', '✨'],
    accent: '#E11D48',
    secondaryAccent: '#EC4899',
    highlight: '#FBCFE8',
    dayBoardBg: '#FFF5F8',
    dayBoardGrad: ['#FFFFFF', '#FFF1F2', '#FCE7F3'],
    dayAppBg: '#FFE4E6',
    dayInk: '#4C0519',
    nightBoardBg: '#220D14',
    nightBoardGrad: ['#36121F', '#220D14', '#14070C'],
    nightInk: '#FFF1F2',
    waveform: 'sine',
    scaleHz: [587.33, 659.25, 783.99, 987.77],
    source: 'preset',
    aliases: ['minnie', 'minnie mouse', 'ميني', 'ميني ماوس'],
  },
  {
    characterName: 'Sonic',
    franchise: 'Sonic the Hedgehog',
    emoji: '💨',
    motifEmojis: ['⚡', '💍', '💙'],
    accent: '#1D4ED8',
    secondaryAccent: '#EAB308',
    highlight: '#38BDF8',
    dayBoardBg: '#F4F8FF',
    dayBoardGrad: ['#FFFFFF', '#EFF6FF', '#DBEAFE'],
    dayAppBg: '#DBEAFE',
    dayInk: '#172554',
    nightBoardBg: '#071330',
    nightBoardGrad: ['#0C2254', '#071330', '#040B1D'],
    nightInk: '#EFF6FF',
    waveform: 'square',
    scaleHz: [440.0, 587.33, 659.25, 880.0],
    source: 'preset',
    aliases: ['sonic', 'سونيك'],
  },
  {
    characterName: 'Princess Belle',
    franchise: 'Beauty & The Beast',
    emoji: '🌹',
    motifEmojis: ['🌹', '👑', '✨'],
    accent: '#D97706',
    secondaryAccent: '#BE123C',
    highlight: '#FDE047',
    dayBoardBg: '#FFFCF0',
    dayBoardGrad: ['#FFFFFF', '#FEFCE8', '#FEF3C7'],
    dayAppBg: '#FEF3C7',
    dayInk: '#451A03',
    nightBoardBg: '#211808',
    nightBoardGrad: ['#33240C', '#211808', '#140F05'],
    nightInk: '#FEF9C3',
    waveform: 'sine',
    scaleHz: [440.0, 554.37, 659.25, 880.0],
    source: 'preset',
    aliases: ['belle', 'beauty and the beast', 'بل', 'بيل', 'الجميلة والوحش'],
  },
  {
    characterName: 'Lightning McQueen',
    franchise: 'Cars',
    emoji: '🏎️',
    motifEmojis: ['🏎️', '⚡', '🏁'],
    accent: '#DC2626',
    secondaryAccent: '#F59E0B',
    highlight: '#FDE047',
    dayBoardBg: '#FFF7F5',
    dayBoardGrad: ['#FFFFFF', '#FEF2F2', '#FEF3C7'],
    dayAppBg: '#FEE2E2',
    dayInk: '#1E293B',
    nightBoardBg: '#1D0D0D',
    nightBoardGrad: ['#311313', '#1D0D0D', '#100707'],
    nightInk: '#FEF2F2',
    waveform: 'sawtooth',
    scaleHz: [329.63, 440.0, 493.88, 659.25],
    source: 'preset',
    aliases: ['mcqueen', 'cars', 'lightning', 'برق بنزين', 'كارز', 'سيارات'],
  },
  {
    characterName: 'Dora',
    franchise: 'Dora the Explorer',
    emoji: '🎒',
    motifEmojis: ['🎒', '🗺️', '🌸'],
    accent: '#7C3AED',
    secondaryAccent: '#EC4899',
    highlight: '#F97316',
    dayBoardBg: '#FAF6FF',
    dayBoardGrad: ['#FFFFFF', '#F3E8FF', '#FCE7F3'],
    dayAppBg: '#F3E8FF',
    dayInk: '#2E1065',
    nightBoardBg: '#170E28',
    nightBoardGrad: ['#261642', '#170E28', '#0D0818'],
    nightInk: '#F3E8FF',
    waveform: 'triangle',
    scaleHz: [392.0, 523.25, 659.25, 783.99],
    source: 'preset',
    aliases: ['dora', 'دورا', 'المستكشفة'],
  },
  {
    characterName: 'Harry Potter',
    franchise: 'Hogwarts',
    emoji: '🪄',
    motifEmojis: ['🪄', '⚡', '✨'],
    accent: '#991B1B',
    secondaryAccent: '#CA8A04',
    highlight: '#FBBF24',
    dayBoardBg: '#FFFBF5',
    dayBoardGrad: ['#FFFFFF', '#FEF3C7', '#FEE2E2'],
    dayAppBg: '#FDE68A',
    dayInk: '#291512',
    nightBoardBg: '#1A1110',
    nightBoardGrad: ['#2D1A18', '#1A1110', '#0F0909'],
    nightInk: '#FEF3C7',
    waveform: 'sine',
    scaleHz: [329.63, 392.0, 493.88, 622.25],
    source: 'preset',
    aliases: ['harry potter', 'hogwarts', 'هاري بوتر', 'بوتر', 'هوجورتس'],
  },
  {
    characterName: 'Naruto',
    franchise: 'Anime',
    emoji: '🍥',
    motifEmojis: ['🍥', '⚡', '🔥'],
    accent: '#EA580C',
    secondaryAccent: '#0284C7',
    highlight: '#FACC15',
    dayBoardBg: '#FFF9F2',
    dayBoardGrad: ['#FFFFFF', '#FFEDD5', '#FEF3C7'],
    dayAppBg: '#FFEDD5',
    dayInk: '#431407',
    nightBoardBg: '#1D1208',
    nightBoardGrad: ['#301D0C', '#1D1208', '#100A04'],
    nightInk: '#FFEDD5',
    waveform: 'sawtooth',
    scaleHz: [392.0, 440.0, 587.33, 783.99],
    source: 'preset',
    aliases: ['naruto', 'ناروتو'],
  },
];

function slugifyId(name: string): string {
  const clean = name
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  return `cartoon-${clean || 'hero'}-${Math.abs(hash).toString(36).slice(0, 5)}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function normalizeHex(hex: unknown, fallback: string): string {
  if (typeof hex !== 'string') return fallback;
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const c = trimmed.slice(1);
    return `#${c[0]}${c[0]}${c[1]}${c[1]}${c[2]}${c[2]}`.toUpperCase();
  }
  return fallback;
}

export function findCartoonPresetByName(query: string): CartoonThemeBlueprint | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  for (const p of CARTOON_THEME_PRESETS) {
    if (p.characterName.toLowerCase() === q) return p;
    if (p.aliases?.some((a) => a.toLowerCase() === q)) return p;
  }
  for (const p of CARTOON_THEME_PRESETS) {
    if (p.characterName.toLowerCase().includes(q) || q.includes(p.characterName.toLowerCase())) return p;
    if (p.aliases?.some((a) => q.includes(a.toLowerCase()) || a.toLowerCase().includes(q))) return p;
  }
  return null;
}

const KEYWORD_PALETTES: Array<{ keys: string[]; emoji: string; accent: string; sec: string; tint: string; dark: string }> = [
  { keys: ['fire', 'flame', 'dragon', 'red', 'نار', 'تنين', 'أحمر', 'احمر', 'بطل'], emoji: '🔥', accent: '#DC2626', sec: '#EA580C', tint: '#FEF2F2', dark: '#1C0E0D' },
  { keys: ['ice', 'snow', 'frost', 'winter', 'ثلج', 'جليد', 'شتاء', 'سماء', 'بحر', 'blue', 'أزرق'], emoji: '❄️', accent: '#0284C7', sec: '#06B6D4', tint: '#F0F9FF', dark: '#081728' },
  { keys: ['pink', 'princess', 'rose', 'flower', 'أميرة', 'اميرة', 'وردي', 'زهرة', 'فراشة'], emoji: '🌸', accent: '#DB2777', sec: '#A855F7', tint: '#FDF2F8', dark: '#210E1E' },
  { keys: ['forest', 'green', 'tree', 'jungle', 'غابة', 'أخضر', 'اخضر', 'شجر', 'ديناصور'], emoji: '🌿', accent: '#059669', sec: '#10B981', tint: '#ECFDF5', dark: '#071D15' },
  { keys: ['gold', 'sun', 'star', 'yellow', 'شمس', 'ذهب', 'نجم', 'أصفر', 'اصفر', 'ملكي'], emoji: '⭐', accent: '#D97706', sec: '#EAB308', tint: '#FFFBEB', dark: '#1F1607' },
  { keys: ['space', 'galaxy', 'purple', 'magic', 'فضاء', 'سحر', 'بنفسجي', 'مجرة', 'نينجا'], emoji: '🪄', accent: '#7C3AED', sec: '#6366F1', tint: '#F5F3FF', dark: '#140E29' },
];

export function generateFallbackCartoonTheme(rawName: string): CartoonThemeBlueprint {
  const cleanName = rawName.trim() || 'Hero';
  const lower = cleanName.toLowerCase();

  let picked = KEYWORD_PALETTES.find((kp) => kp.keys.some((k) => lower.includes(k)));
  if (!picked) {
    let hash = 0;
    for (let i = 0; i < cleanName.length; i++) hash = ((hash << 5) - hash + cleanName.charCodeAt(i)) | 0;
    picked = KEYWORD_PALETTES[Math.abs(hash) % KEYWORD_PALETTES.length];
  }

  return {
    characterName: cleanName,
    emoji: picked.emoji,
    motifEmojis: [picked.emoji, '✨', '⭐'],
    accent: picked.accent,
    secondaryAccent: picked.sec,
    highlight: picked.sec,
    dayBoardBg: '#FFFFFF',
    dayBoardGrad: ['#FFFFFF', picked.tint, picked.tint],
    dayAppBg: picked.tint,
    dayInk: '#0F172A',
    nightBoardBg: picked.dark,
    nightBoardGrad: [picked.dark, '#0F172A', picked.dark],
    nightAppBg: picked.dark,
    nightInk: '#F8FAFC',
    waveform: 'triangle',
    scaleHz: [440, 523.25, 659.25, 783.99],
    source: 'smart',
  };
}

export function normalizeBlueprint(raw: Partial<CartoonThemeBlueprint>, fallbackName: string, source: 'preset' | 'ai' | 'smart'): CartoonThemeBlueprint {
  const base = generateFallbackCartoonTheme(fallbackName);
  const accent = normalizeHex(raw.accent, base.accent);
  const secondary = normalizeHex(raw.secondaryAccent, base.secondaryAccent);
  const highlight = normalizeHex(raw.highlight, secondary);
  const dayGrad: [string, string, string] =
    Array.isArray(raw.dayBoardGrad) && raw.dayBoardGrad.length >= 3
      ? [
          normalizeHex(raw.dayBoardGrad[0], '#FFFFFF'),
          normalizeHex(raw.dayBoardGrad[1], base.dayBoardGrad[1]),
          normalizeHex(raw.dayBoardGrad[2], base.dayBoardGrad[2]),
        ]
      : base.dayBoardGrad;
  const nightGrad: [string, string, string] =
    Array.isArray(raw.nightBoardGrad) && raw.nightBoardGrad.length >= 3
      ? [
          normalizeHex(raw.nightBoardGrad[0], base.nightBoardGrad[0]),
          normalizeHex(raw.nightBoardGrad[1], base.nightBoardGrad[1]),
          normalizeHex(raw.nightBoardGrad[2], base.nightBoardGrad[2]),
        ]
      : base.nightBoardGrad;

  return {
    characterName: String(raw.characterName || fallbackName).trim() || fallbackName,
    franchise: raw.franchise ? String(raw.franchise).trim().slice(0, 40) : undefined,
    emoji: String(raw.emoji || base.emoji).slice(0, 4),
    motifEmojis:
      Array.isArray(raw.motifEmojis) && raw.motifEmojis.length > 0
        ? raw.motifEmojis.slice(0, 3).map((e) => String(e).slice(0, 4))
        : [String(raw.emoji || base.emoji).slice(0, 4), '✨'],
    accent,
    secondaryAccent: secondary,
    highlight,
    dayBoardBg: normalizeHex(raw.dayBoardBg, dayGrad[0]),
    dayBoardGrad: dayGrad,
    dayAppBg: normalizeHex(raw.dayAppBg, dayGrad[2]),
    dayInk: normalizeHex(raw.dayInk, '#0F172A'),
    nightBoardBg: normalizeHex(raw.nightBoardBg, nightGrad[1]),
    nightBoardGrad: nightGrad,
    nightAppBg: normalizeHex(raw.nightAppBg, nightGrad[2]),
    nightInk: normalizeHex(raw.nightInk, '#F8FAFC'),
    waveform: raw.waveform === 'sine' || raw.waveform === 'square' || raw.waveform === 'sawtooth' ? raw.waveform : 'triangle',
    scaleHz:
      Array.isArray(raw.scaleHz) && raw.scaleHz.length >= 3
        ? raw.scaleHz.slice(0, 5).map((n) => Math.max(180, Math.min(1800, Number(n) || 440)))
        : base.scaleHz,
    source,
  };
}

export function blueprintToInteractiveTheme(bp: CartoonThemeBlueprint): InteractiveThemeDef {
  const id = slugifyId(`${bp.characterName}-${bp.franchise || bp.source}`);
  const badge = bp.franchise || (bp.source === 'ai' ? 'AI' : bp.source === 'preset' ? 'شخصية كرتونية' : 'مخصص');
  const badgeEn = bp.franchise || (bp.source === 'ai' ? 'AI Custom' : bp.source === 'preset' ? 'Character' : 'Custom');

  return {
    id,
    nameAr: bp.characterName,
    nameEn: bp.characterName,
    descAr: `${badge} · ثيم مخصص عالي التباين للشرح والكتابة`,
    descEn: `${badgeEn} · High-contrast custom whiteboard theme`,
    emoji: bp.emoji,
    previewGradient: `linear-gradient(135deg, ${bp.dayBoardGrad[0]} 0%, ${bp.accent}33 55%, ${bp.secondaryAccent}44 100%)`,
    swatchColors: [bp.accent, bp.secondaryAccent, bp.highlight],
    canvasPattern: 'none',
    uiRadiusClass: 'rounded-3xl',
    tapEffectKind: 'sparkle',
    day: {
      isDarkSurface: false,
      appBg: bp.dayAppBg,
      boardBg: bp.dayBoardBg,
      boardGradStops: bp.dayBoardGrad,
      defaultInkColor: bp.dayInk,
      surfaceBg: 'rgba(255, 255, 255, 0.94)',
      surfaceSolid: '#FFFFFF',
      surfaceSubtle: rgba(bp.accent, 0.08),
      borderColor: rgba(bp.accent, 0.42),
      textPrimary: bp.dayInk,
      textMuted: rgba(bp.dayInk, 0.72),
      accent: bp.accent,
      accentHover: bp.secondaryAccent,
      accentForeground: '#FFFFFF',
      accentSoft: rgba(bp.accent, 0.14),
      accentSoftText: bp.accent,
      toolbarActiveGrad: `linear-gradient(135deg, ${bp.accent} 0%, ${bp.secondaryAccent} 100%)`,
      toolbarSecondaryAccent: bp.highlight,
      gridStroke: rgba(bp.accent, 0.14),
      frameOuterColor: bp.accent,
      frameInnerColor: bp.secondaryAccent,
      frameGlow: rgba(bp.accent, 0.25),
      cursorColor: bp.accent,
      ambientWashColors: [rgba(bp.accent, 0.09), rgba(bp.secondaryAccent, 0.08), rgba(bp.highlight, 0.06)],
    },
    night: {
      isDarkSurface: true,
      appBg: bp.nightAppBg || bp.nightBoardGrad[2] || bp.nightBoardBg,
      boardBg: bp.nightBoardBg,
      boardGradStops: bp.nightBoardGrad,
      defaultInkColor: bp.nightInk,
      surfaceBg: rgba(bp.nightBoardBg, 0.94),
      surfaceSolid: bp.nightBoardBg,
      surfaceSubtle: rgba(bp.accent, 0.18),
      borderColor: rgba(bp.accent, 0.52),
      textPrimary: bp.nightInk,
      textMuted: rgba(bp.nightInk, 0.76),
      accent: bp.highlight,
      accentHover: bp.accent,
      accentForeground: '#0F172A',
      accentSoft: rgba(bp.accent, 0.26),
      accentSoftText: bp.nightInk,
      toolbarActiveGrad: `linear-gradient(135deg, ${bp.accent} 0%, ${bp.secondaryAccent} 100%)`,
      toolbarSecondaryAccent: bp.highlight,
      gridStroke: rgba(bp.highlight, 0.16),
      frameOuterColor: bp.accent,
      frameInnerColor: bp.highlight,
      frameGlow: rgba(bp.highlight, 0.3),
      cursorColor: bp.highlight,
      ambientWashColors: [rgba(bp.accent, 0.15), rgba(bp.secondaryAccent, 0.12), rgba(bp.highlight, 0.1)],
    },
    motion: {
      kind: 'none',
      labelAr: `زخارف ${bp.characterName}`,
      labelEn: `${bp.characterName} Motifs`,
      primaryColor: bp.accent,
      secondaryColor: bp.secondaryAccent,
      accentColor: bp.highlight,
    },
    sound: {
      labelAr: `نغمة ${bp.characterName}`,
      labelEn: `${bp.characterName} Chime`,
      waveform: bp.waveform,
      scaleHz: bp.scaleHz,
      baseClickHz: bp.scaleHz[0] || 520,
      noteSpacingMs: 72,
    },
    stamps: [
      {
        id: `${id}-stamp-1`,
        category: 'rewards',
        ar: 'بطل الحصة!',
        en: 'Class Hero!',
        subAr: `ثيم ${bp.characterName}`,
        subEn: `${bp.characterName} Seal`,
        ringColor: bp.accent,
        bg1: '#FFFFFF',
        bg2: bp.dayBoardGrad[2],
        textColor: bp.dayInk,
        illustration: 'emoji',
        emoji: bp.emoji,
        soundKind: 'reward',
      },
      {
        id: `${id}-stamp-2`,
        category: 'rewards',
        ar: 'ممتاز ومبدع!',
        en: 'Brilliant!',
        subAr: `ثيم ${bp.characterName}`,
        subEn: `${bp.characterName} Seal`,
        ringColor: bp.secondaryAccent,
        bg1: '#FFFFFF',
        bg2: bp.dayBoardGrad[1],
        textColor: bp.dayInk,
        illustration: 'emoji',
        emoji: bp.motifEmojis[1] || '⭐',
        soundKind: 'star',
      },
    ],
  };
}

export interface StoredCustomCartoonTheme {
  blueprint: CartoonThemeBlueprint;
  theme: InteractiveThemeDef;
  createdAt: number;
}

export function loadSavedCustomCartoonThemes(): StoredCustomCartoonTheme[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_CARTOON_THEMES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.theme && item.theme.id && item.blueprint);
  } catch {
    return [];
  }
}

export function saveCustomCartoonThemes(list: StoredCustomCartoonTheme[]): void {
  try {
    window.localStorage.setItem(CUSTOM_CARTOON_THEMES_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}
