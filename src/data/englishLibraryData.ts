// English 4-Line Handwriting Guides (Sky / Grass / Root zones, Numbered Strokes A-Z),
// Digraphs, Expanded Grammar Reference (Be, Have, Do, Articles, Demonstratives, Singular/Plural, Tenses),
// and Instant Foundation Quizzes.

export type EnglishLineZone = 'sky' | 'grass' | 'root';

export interface EnglishLetterGuide {
  upper: string;
  lower: string;
  namePhonetic: string;
  letterSoundLabel: string;
  soundAudioHint: string;
  word: string;
  wordAr: string;
  icon: string;
  lowerZone: EnglishLineZone;
  zoneTitleAr: string;
  zoneTitleEn: string;
  stepsUpper: string[];
  stepsLower: string[];
  // Coordinate space: viewBox 0 0 120 120
  // Line 1 (Sky): y=22 | Line 2 (Grass dashed): y=50 | Line 3 (Base Red): y=78 | Line 4 (Root): y=104
  upperStrokes: Array<{ d: string; sx: number; sy: number }>;
  lowerStrokes: Array<{ d: string; sx: number; sy: number }>;
}

export const ENGLISH_LETTER_GUIDES: EnglishLetterGuide[] = [
  {
    upper: 'A', lower: 'a', namePhonetic: '/eɪ/', letterSoundLabel: '/æ/ أَ', soundAudioHint: 'ah, apple', word: 'Apple', wordAr: 'تفاحة', icon: '🍎',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Slant down left from Sky to Base line.', '2. Slant down right from Sky to Base.', '3. Cross across the Grass dashed line.'],
    stepsLower: ['1. Curve round inside Grass lines.', '2. Straight line down on the right.'],
    upperStrokes: [
      { d: 'M 60 22 L 32 78', sx: 60, sy: 22 },
      { d: 'M 60 22 L 88 78', sx: 60, sy: 22 },
      { d: 'M 42 54 L 78 54', sx: 42, sy: 54 },
    ],
    lowerStrokes: [
      { d: 'M 74 52 C 42 46, 42 82, 74 74', sx: 74, sy: 52 },
      { d: 'M 76 50 L 76 78', sx: 76, sy: 50 },
    ],
  },
  {
    upper: 'B', lower: 'b', namePhonetic: '/biː/', letterSoundLabel: '/b/ بْ', soundAudioHint: 'buh, bear', word: 'Bear', wordAr: 'دب', icon: '🐻',
    lowerZone: 'sky', zoneTitleAr: 'حرف سماء (يصعد للسطر الأول)', zoneTitleEn: 'Sky Letter (lines 1–3)',
    stepsUpper: ['1. Straight line down from Sky to Base.', '2. Top bump to Grass line, then bottom bump to Base.'],
    stepsLower: ['1. Straight line down from Sky to Base.', '2. Bounce up Grass and curve right to Base.'],
    upperStrokes: [
      { d: 'M 40 22 L 40 78', sx: 40, sy: 22 },
      { d: 'M 40 22 C 80 22, 80 50, 40 50 C 84 50, 84 78, 40 78', sx: 40, sy: 22 },
    ],
    lowerStrokes: [
      { d: 'M 42 22 L 42 78', sx: 42, sy: 22 },
      { d: 'M 42 54 C 78 46, 78 82, 42 76', sx: 42, sy: 54 },
    ],
  },
  {
    upper: 'C', lower: 'c', namePhonetic: '/siː/', letterSoundLabel: '/k/ كْ', soundAudioHint: 'kuh, cat', word: 'Cat', wordAr: 'قطة', icon: '🐱',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Curve from near Sky back left down to Base.'],
    stepsLower: ['1. Small C curve tucked between Grass & Base lines.'],
    upperStrokes: [{ d: 'M 80 30 C 42 16, 36 82, 80 72', sx: 80, sy: 30 }],
    lowerStrokes: [{ d: 'M 76 54 C 46 46, 46 82, 76 74', sx: 76, sy: 54 }],
  },
  {
    upper: 'D', lower: 'd', namePhonetic: '/diː/', letterSoundLabel: '/d/ دْ', soundAudioHint: 'duh, duck', word: 'Duck', wordAr: 'بطة', icon: '🦆',
    lowerZone: 'sky', zoneTitleAr: 'حرف سماء (يصعد للسطر الأول)', zoneTitleEn: 'Sky Letter (lines 1–3)',
    stepsUpper: ['1. Straight line down Sky to Base.', '2. Wide curve from top down to Base.'],
    stepsLower: ['1. Curve C inside Grass lines.', '2. Straight line from Sky down through right side to Base.'],
    upperStrokes: [
      { d: 'M 40 22 L 40 78', sx: 40, sy: 22 },
      { d: 'M 40 22 C 88 22, 88 78, 40 78', sx: 40, sy: 22 },
    ],
    lowerStrokes: [
      { d: 'M 74 52 C 42 46, 42 82, 74 74', sx: 74, sy: 52 },
      { d: 'M 76 22 L 76 78', sx: 76, sy: 22 },
    ],
  },
  {
    upper: 'E', lower: 'e', namePhonetic: '/iː/', letterSoundLabel: '/ɛ/ إِ', soundAudioHint: 'eh, elephant', word: 'Elephant', wordAr: 'فيل', icon: '🐘',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Straight line down Sky to Base.', '2. Three horizontal bars: Sky, Grass, Base.'],
    stepsLower: ['1. Horizontal line across Grass middle, curve up and down to Base.'],
    upperStrokes: [
      { d: 'M 42 22 L 42 78', sx: 42, sy: 22 },
      { d: 'M 42 22 L 78 22', sx: 42, sy: 22 },
      { d: 'M 42 50 L 72 50', sx: 42, sy: 50 },
      { d: 'M 42 78 L 78 78', sx: 42, sy: 78 },
    ],
    lowerStrokes: [{ d: 'M 46 64 L 78 64 C 78 48, 44 48, 44 65 C 44 80, 72 80, 78 72', sx: 46, sy: 64 }],
  },
  {
    upper: 'F', lower: 'f', namePhonetic: '/ɛf/', letterSoundLabel: '/f/ فْ', soundAudioHint: 'fff, fish', word: 'Fish', wordAr: 'سمكة', icon: '🐟',
    lowerZone: 'sky', zoneTitleAr: 'حرف سماء (يصعد للسطر الأول)', zoneTitleEn: 'Sky Letter (lines 1–3)',
    stepsUpper: ['1. Straight down Sky to Base.', '2. Top bar on Sky, middle bar on Grass.'],
    stepsLower: ['1. Hook curve at Sky down straight to Base.', '2. Cross gently on Grass dashed line.'],
    upperStrokes: [
      { d: 'M 44 22 L 44 78', sx: 44, sy: 22 },
      { d: 'M 44 22 L 80 22', sx: 44, sy: 22 },
      { d: 'M 44 50 L 74 50', sx: 44, sy: 50 },
    ],
    lowerStrokes: [
      { d: 'M 74 28 C 66 18, 54 22, 54 36 L 54 78', sx: 74, sy: 28 },
      { d: 'M 42 50 L 70 50', sx: 42, sy: 50 },
    ],
  },
  {
    upper: 'G', lower: 'g', namePhonetic: '/dʒiː/', letterSoundLabel: '/ɡ/ جْ', soundAudioHint: 'guh, giraffe', word: 'Giraffe', wordAr: 'زرافة', icon: '🦒',
    lowerZone: 'root', zoneTitleAr: 'حرف جذر/أرض (ينزل للسطر الرابع)', zoneTitleEn: 'Root Letter (lines 2–4)',
    stepsUpper: ['1. Curve big C from Sky to Base.', '2. Go up to Grass and pull short bar inward.'],
    stepsLower: ['1. Curve round inside Grass lines.', '2. Go down to Root line (line 4) and hook left!'],
    upperStrokes: [{ d: 'M 80 30 C 42 16, 36 82, 80 74 L 80 52 L 60 52', sx: 80, sy: 30 }],
    lowerStrokes: [
      { d: 'M 74 54 C 44 46, 44 82, 74 74', sx: 74, sy: 54 },
      { d: 'M 76 50 L 76 92 C 76 106, 52 106, 46 96', sx: 76, sy: 50 },
    ],
  },
  {
    upper: 'H', lower: 'h', namePhonetic: '/eɪtʃ/', letterSoundLabel: '/h/ هـ', soundAudioHint: 'huh, house', word: 'House', wordAr: 'منزل', icon: '🏠',
    lowerZone: 'sky', zoneTitleAr: 'حرف سماء (يصعد للسطر الأول)', zoneTitleEn: 'Sky Letter (lines 1–3)',
    stepsUpper: ['1. Down Sky to Base on left.', '2. Down Sky to Base on right.', '3. Bridge across Grass line.'],
    stepsLower: ['1. Down Sky to Base.', '2. Bounce up to Grass arch down to Base.'],
    upperStrokes: [
      { d: 'M 38 22 L 38 78', sx: 38, sy: 22 },
      { d: 'M 82 22 L 82 78', sx: 82, sy: 22 },
      { d: 'M 38 50 L 82 50', sx: 38, sy: 50 },
    ],
    lowerStrokes: [
      { d: 'M 42 22 L 42 78', sx: 42, sy: 22 },
      { d: 'M 42 60 C 48 46, 76 46, 76 62 L 76 78', sx: 42, sy: 60 },
    ],
  },
  {
    upper: 'I', lower: 'i', namePhonetic: '/aɪ/', letterSoundLabel: '/ɪ/ إِ', soundAudioHint: 'ih, ice cream', word: 'Ice Cream', wordAr: 'آيس كريم', icon: '🍦',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (مع نقطة فوق السطر)', zoneTitleEn: 'Grass Letter (lines 2–3 + dot)',
    stepsUpper: ['1. Down Sky to Base.', '2. Cap on Sky, base bar on Base.'],
    stepsLower: ['1. Down Grass to Base.', '2. Dot neatly above Grass line.'],
    upperStrokes: [
      { d: 'M 60 22 L 60 78', sx: 60, sy: 22 },
      { d: 'M 42 22 L 78 22', sx: 42, sy: 22 },
      { d: 'M 42 78 L 78 78', sx: 42, sy: 78 },
    ],
    lowerStrokes: [
      { d: 'M 60 50 L 60 78', sx: 60, sy: 50 },
      { d: 'M 60 36 A 3 3 0 1 1 59.9 36', sx: 60, sy: 36 },
    ],
  },
  {
    upper: 'J', lower: 'j', namePhonetic: '/dʒeɪ/', letterSoundLabel: '/dʒ/ جْ', soundAudioHint: 'juh, juice', word: 'Juice', wordAr: 'عصير', icon: '🧃',
    lowerZone: 'root', zoneTitleAr: 'حرف جذر/أرض (ينزل للسطر الرابع)', zoneTitleEn: 'Root Letter (lines 2–4)',
    stepsUpper: ['1. Down Sky and hook left on Base.'],
    stepsLower: ['1. Down Grass into Root line (line 4) and hook left.', '2. Add dot above Grass line.'],
    upperStrokes: [{ d: 'M 68 22 L 68 64 C 68 80, 42 80, 40 66', sx: 68, sy: 22 }],
    lowerStrokes: [
      { d: 'M 64 50 L 64 92 C 64 106, 42 106, 38 96', sx: 64, sy: 50 },
      { d: 'M 64 36 A 3 3 0 1 1 63.9 36', sx: 64, sy: 36 },
    ],
  },
  {
    upper: 'K', lower: 'k', namePhonetic: '/keɪ/', letterSoundLabel: '/k/ كْ', soundAudioHint: 'kuh, kite', word: 'Kite', wordAr: 'طائرة ورقية', icon: '🪁',
    lowerZone: 'sky', zoneTitleAr: 'حرف سماء (يصعد للسطر الأول)', zoneTitleEn: 'Sky Letter (lines 1–3)',
    stepsUpper: ['1. Down Sky to Base.', '2. Kick in from Sky to Grass, then kick out to Base.'],
    stepsLower: ['1. Down Sky to Base.', '2. Small kick in and out inside Grass–Base.'],
    upperStrokes: [
      { d: 'M 42 22 L 42 78', sx: 42, sy: 22 },
      { d: 'M 78 22 L 42 50 L 80 78', sx: 78, sy: 22 },
    ],
    lowerStrokes: [
      { d: 'M 44 22 L 44 78', sx: 44, sy: 22 },
      { d: 'M 74 50 L 44 65 L 76 78', sx: 74, sy: 50 },
    ],
  },
  {
    upper: 'L', lower: 'l', namePhonetic: '/ɛl/', letterSoundLabel: '/l/ لْ', soundAudioHint: 'lll, lion', word: 'Lion', wordAr: 'أسد', icon: '🦁',
    lowerZone: 'sky', zoneTitleAr: 'حرف سماء (يصعد للسطر الأول)', zoneTitleEn: 'Sky Letter (lines 1–3)',
    stepsUpper: ['1. Down Sky to Base, turn right cleanly along Base.'],
    stepsLower: ['1. One tall straight line down from Sky to Base.'],
    upperStrokes: [{ d: 'M 44 22 L 44 78 L 80 78', sx: 44, sy: 22 }],
    lowerStrokes: [{ d: 'M 60 22 L 60 78', sx: 60, sy: 22 }],
  },
  {
    upper: 'M', lower: 'm', namePhonetic: '/ɛm/', letterSoundLabel: '/m/ مْ', soundAudioHint: 'mmm, moon', word: 'Moon', wordAr: 'قمر', icon: '🌙',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Down Sky to Base.', '2. Slant to Base center, up to Sky right, down to Base.'],
    stepsLower: ['1. Down Grass to Base.', '2. Two friendly arches touching Grass & Base.'],
    upperStrokes: [{ d: 'M 32 78 L 32 22 L 60 66 L 88 22 L 88 78', sx: 32, sy: 78 }],
    lowerStrokes: [
      { d: 'M 34 50 L 34 78', sx: 34, sy: 50 },
      { d: 'M 34 58 C 40 46, 58 46, 58 60 L 58 78 C 58 46, 82 46, 82 60 L 82 78', sx: 34, sy: 58 },
    ],
  },
  {
    upper: 'N', lower: 'n', namePhonetic: '/ɛn/', letterSoundLabel: '/n/ نْ', soundAudioHint: 'nnn, nest', word: 'Nest', wordAr: 'عش', icon: '🪺',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Down Sky to Base.', '2. Slant diagonal from Sky down to Base right, then straight up.'],
    stepsLower: ['1. Down Grass to Base.', '2. Bounce up to Grass arch and down to Base.'],
    upperStrokes: [{ d: 'M 38 78 L 38 22 L 82 78 L 82 22', sx: 38, sy: 78 }],
    lowerStrokes: [
      { d: 'M 42 50 L 42 78', sx: 42, sy: 50 },
      { d: 'M 42 58 C 48 46, 76 46, 76 62 L 76 78', sx: 42, sy: 58 },
    ],
  },
  {
    upper: 'O', lower: 'o', namePhonetic: '/oʊ/', letterSoundLabel: '/ɒ/ أو', soundAudioHint: 'oh, orange', word: 'Orange', wordAr: 'برتقالة', icon: '🍊',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Start near Sky and draw a neat oval touching Base.'],
    stepsLower: ['1. Draw a neat round circle inside Grass–Base lines.'],
    upperStrokes: [{ d: 'M 60 22 C 32 22, 32 78, 60 78 C 88 78, 88 22, 60 22', sx: 60, sy: 22 }],
    lowerStrokes: [{ d: 'M 60 50 C 40 50, 40 78, 60 78 C 80 78, 80 50, 60 50', sx: 60, sy: 50 }],
  },
  {
    upper: 'P', lower: 'p', namePhonetic: '/piː/', letterSoundLabel: '/p/ پْ', soundAudioHint: 'puh, penguin', word: 'Penguin', wordAr: 'بطريق', icon: '🐧',
    lowerZone: 'root', zoneTitleAr: 'حرف جذر/أرض (ينزل للسطر الرابع)', zoneTitleEn: 'Root Letter (lines 2–4)',
    stepsUpper: ['1. Down Sky to Base.', '2. Bump from Sky round to Grass line.'],
    stepsLower: ['1. Straight down Grass to Root line (line 4)!', '2. Round tummy inside Grass–Base.'],
    upperStrokes: [
      { d: 'M 42 22 L 42 78', sx: 42, sy: 22 },
      { d: 'M 42 22 C 84 22, 84 52, 42 52', sx: 42, sy: 22 },
    ],
    lowerStrokes: [
      { d: 'M 44 50 L 44 104', sx: 44, sy: 50 },
      { d: 'M 44 54 C 78 46, 78 82, 44 74', sx: 44, sy: 54 },
    ],
  },
  {
    upper: 'Q', lower: 'q', namePhonetic: '/kjuː/', letterSoundLabel: '/kw/ كو', soundAudioHint: 'kwuh, queen', word: 'Queen', wordAr: 'ملكة', icon: '👑',
    lowerZone: 'root', zoneTitleAr: 'حرف جذر/أرض (ينزل للسطر الرابع)', zoneTitleEn: 'Root Letter (lines 2–4)',
    stepsUpper: ['1. Full oval Sky to Base.', '2. Small kickstand tail at bottom right.'],
    stepsLower: ['1. Round circle inside Grass–Base.', '2. Down to Root line (line 4) and flick up right.'],
    upperStrokes: [
      { d: 'M 60 22 C 32 22, 32 78, 60 78 C 88 78, 88 22, 60 22', sx: 60, sy: 22 },
      { d: 'M 64 64 L 84 82', sx: 64, sy: 64 },
    ],
    lowerStrokes: [
      { d: 'M 74 54 C 42 46, 42 82, 74 74', sx: 74, sy: 54 },
      { d: 'M 74 50 L 74 104 L 86 92', sx: 74, sy: 50 },
    ],
  },
  {
    upper: 'R', lower: 'r', namePhonetic: '/ɑːr/', letterSoundLabel: '/r/ رْ', soundAudioHint: 'rrr, rocket', word: 'Rocket', wordAr: 'صاروخ', icon: '🚀',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Down Sky to Base.', '2. Bump Sky to Grass, then kick leg diagonally to Base.'],
    stepsLower: ['1. Down Grass to Base.', '2. Bounce up with a tiny roof curve on Grass line.'],
    upperStrokes: [
      { d: 'M 42 22 L 42 78', sx: 42, sy: 22 },
      { d: 'M 42 22 C 82 22, 82 50, 42 50 L 82 78', sx: 42, sy: 22 },
    ],
    lowerStrokes: [
      { d: 'M 46 50 L 46 78', sx: 46, sy: 50 },
      { d: 'M 46 60 C 54 48, 72 48, 76 56', sx: 46, sy: 60 },
    ],
  },
  {
    upper: 'S', lower: 's', namePhonetic: '/ɛs/', letterSoundLabel: '/s/ سْ', soundAudioHint: 'sss, sun', word: 'Sun', wordAr: 'شمس', icon: '☀️',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Snake curve left at Sky, switch across Grass, curve back to Base.'],
    stepsLower: ['1. Small smooth S curve inside Grass–Base lines.'],
    upperStrokes: [{ d: 'M 78 28 C 44 14, 38 44, 60 50 C 86 56, 80 86, 40 72', sx: 78, sy: 28 }],
    lowerStrokes: [{ d: 'M 74 54 C 46 44, 42 60, 60 64 C 78 68, 76 82, 44 74', sx: 74, sy: 54 }],
  },
  {
    upper: 'T', lower: 't', namePhonetic: '/tiː/', letterSoundLabel: '/t/ تْ', soundAudioHint: 'tuh, tree', word: 'Tree', wordAr: 'شجرة', icon: '🌳',
    lowerZone: 'sky', zoneTitleAr: 'حرف سماء (يصعد للسطر الأول)', zoneTitleEn: 'Sky Letter (lines 1–3)',
    stepsUpper: ['1. Down Sky to Base.', '2. Roof bar across Sky line.'],
    stepsLower: ['1. Tall line down from Sky to Base.', '2. Cross cleanly along Grass dashed line.'],
    upperStrokes: [
      { d: 'M 60 22 L 60 78', sx: 60, sy: 22 },
      { d: 'M 36 22 L 84 22', sx: 36, sy: 22 },
    ],
    lowerStrokes: [
      { d: 'M 60 22 L 60 72 C 60 78, 70 80, 76 74', sx: 60, sy: 22 },
      { d: 'M 44 50 L 76 50', sx: 44, sy: 50 },
    ],
  },
  {
    upper: 'U', lower: 'u', namePhonetic: '/juː/', letterSoundLabel: '/ʌ/ أَ', soundAudioHint: 'uh, umbrella', word: 'Umbrella', wordAr: 'مظلة', icon: '☂️',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Down Sky, cup along Base, and up straight to Sky right.'],
    stepsLower: ['1. Down Grass, cup on Base, up to Grass and straight down.'],
    upperStrokes: [{ d: 'M 38 22 L 38 58 C 38 82, 82 82, 82 58 L 82 22', sx: 38, sy: 22 }],
    lowerStrokes: [{ d: 'M 42 50 L 42 66 C 42 82, 74 82, 74 66 L 74 50 L 74 78', sx: 42, sy: 50 }],
  },
  {
    upper: 'V', lower: 'v', namePhonetic: '/viː/', letterSoundLabel: '/v/ فْ', soundAudioHint: 'vvv, violin', word: 'Violin', wordAr: 'كمان', icon: '🎻',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Slant down Sky to Base center, slant up right to Sky.'],
    stepsLower: ['1. Sharp V inside Grass–Base lines.'],
    upperStrokes: [{ d: 'M 36 22 L 60 78 L 84 22', sx: 36, sy: 22 }],
    lowerStrokes: [{ d: 'M 42 50 L 60 78 L 78 50', sx: 42, sy: 50 }],
  },
  {
    upper: 'W', lower: 'w', namePhonetic: '/ˈdʌb.əl.juː/', letterSoundLabel: '/w/ وْ', soundAudioHint: 'wuh, whale', word: 'Whale', wordAr: 'حوت', icon: '🐳',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Slant down, up to Grass, down to Base, and up to Sky!'],
    stepsLower: ['1. Double V zigzag inside Grass–Base lines.'],
    upperStrokes: [{ d: 'M 24 22 L 42 78 L 60 40 L 78 78 L 96 22', sx: 24, sy: 22 }],
    lowerStrokes: [{ d: 'M 32 50 L 46 78 L 60 54 L 74 78 L 88 50', sx: 32, sy: 50 }],
  },
  {
    upper: 'X', lower: 'x', namePhonetic: '/ɛks/', letterSoundLabel: '/ks/ كس', soundAudioHint: 'ks, box', word: 'Xylophone', wordAr: 'إكسيليفون', icon: '🎼',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Slant left-to-right Sky to Base.', '2. Cross right-to-left Sky to Base.'],
    stepsLower: ['1. Crisscross diagonal lines inside Grass–Base lines.'],
    upperStrokes: [
      { d: 'M 38 22 L 82 78', sx: 38, sy: 22 },
      { d: 'M 82 22 L 38 78', sx: 82, sy: 22 },
    ],
    lowerStrokes: [
      { d: 'M 44 50 L 76 78', sx: 44, sy: 50 },
      { d: 'M 76 50 L 44 78', sx: 76, sy: 50 },
    ],
  },
  {
    upper: 'Y', lower: 'y', namePhonetic: '/waɪ/', letterSoundLabel: '/j/ يْ', soundAudioHint: 'yuh, yacht', word: 'Yacht', wordAr: 'يخت', icon: '⛵',
    lowerZone: 'root', zoneTitleAr: 'حرف جذر/أرض (ينزل للسطر الرابع)', zoneTitleEn: 'Root Letter (lines 2–4)',
    stepsUpper: ['1. Slant to Grass center, up to Sky.', '2. Straight down from Grass center to Base.'],
    stepsLower: ['1. Small V on Grass–Base.', '2. Slide slant tail down into Root line (line 4)!'],
    upperStrokes: [
      { d: 'M 38 22 L 60 50 L 82 22', sx: 38, sy: 22 },
      { d: 'M 60 50 L 60 78', sx: 60, sy: 50 },
    ],
    lowerStrokes: [
      { d: 'M 44 50 L 60 78', sx: 44, sy: 50 },
      { d: 'M 76 50 L 48 104', sx: 76, sy: 50 },
    ],
  },
  {
    upper: 'Z', lower: 'z', namePhonetic: '/ziː/', letterSoundLabel: '/z/ زْ', soundAudioHint: 'zzz, zebra', word: 'Zebra', wordAr: 'حمار وحشي', icon: '🦓',
    lowerZone: 'grass', zoneTitleAr: 'حرف عشب (بين السطر الثاني والثالث)', zoneTitleEn: 'Grass Letter (lines 2–3)',
    stepsUpper: ['1. Across Sky right, slant back to Base left, across Base right.'],
    stepsLower: ['1. Neat zig-zag Z tucked between Grass and Base.'],
    upperStrokes: [{ d: 'M 38 22 L 82 22 L 38 78 L 82 78', sx: 38, sy: 22 }],
    lowerStrokes: [{ d: 'M 44 50 L 76 50 L 44 78 L 76 78', sx: 44, sy: 50 }],
  },
];

// Digraphs Board (sh, ch, th, ph, wh)
export interface DigraphItem {
  id: string;
  digraph: string;
  ipa: string;
  arCue: string;
  tone: string;
  examples: Array<{ word: string; ar: string; icon: string }>;
}

export const ENGLISH_DIGRAPHS_LIST: DigraphItem[] = [
  {
    id: 'sh',
    digraph: 'sh',
    ipa: '/ʃ/',
    arCue: 'يُنطق (شْ) مثل صوت الهدوء',
    tone: 'from-sky-50 to-cyan-100/80 border-sky-300',
    examples: [
      { word: 'ship', ar: 'سفينة', icon: '🚢' },
      { word: 'fish', ar: 'سمكة', icon: '🐟' },
      { word: 'shoe', ar: 'حذاء', icon: '👟' },
      { word: 'sheep', ar: 'خروف', icon: '🐑' },
    ],
  },
  {
    id: 'ch',
    digraph: 'ch',
    ipa: '/tʃ/',
    arCue: 'يُنطق (تْشْ) مثل صوت القطار',
    tone: 'from-amber-50 to-orange-100/80 border-amber-300',
    examples: [
      { word: 'chair', ar: 'كرسي', icon: '🪑' },
      { word: 'cheese', ar: 'جبن', icon: '🧀' },
      { word: 'chicken', ar: 'دجاجة', icon: '🐔' },
      { word: 'watch', ar: 'ساعة يد', icon: '⌚' },
    ],
  },
  {
    id: 'th',
    digraph: 'th',
    ipa: '/θ/ · /ð/',
    arCue: 'يُنطق (ثْ) أو (ذْ) بإخراج طرف اللسان',
    tone: 'from-rose-50 to-pink-100/80 border-rose-300',
    examples: [
      { word: 'three', ar: 'ثلاثة (ث)', icon: '3️⃣' },
      { word: 'thumb', ar: 'إبهام (ث)', icon: '👍' },
      { word: 'this', ar: 'هذا (ذ)', icon: '👉' },
      { word: 'mother', ar: 'أم (ذ)', icon: '👩' },
    ],
  },
  {
    id: 'ph',
    digraph: 'ph',
    ipa: '/f/',
    arCue: 'يُنطق مثل حرف F (فْ)',
    tone: 'from-emerald-50 to-teal-100/80 border-emerald-300',
    examples: [
      { word: 'phone', ar: 'هاتف', icon: '📱' },
      { word: 'photo', ar: 'صورة', icon: '📷' },
      { word: 'elephant', ar: 'فيل', icon: '🐘' },
      { word: 'dolphin', ar: 'دولفين', icon: '🐬' },
    ],
  },
  {
    id: 'wh',
    digraph: 'wh',
    ipa: '/w/',
    arCue: 'يُنطق (وْ) خفيفة والـ h صامتة غالباً',
    tone: 'from-indigo-50 to-violet-100/80 border-indigo-300',
    examples: [
      { word: 'whale', ar: 'حوت', icon: '🐳' },
      { word: 'wheel', ar: 'عجلة', icon: '🛞' },
      { word: 'white', ar: 'أبيض', icon: '⬜' },
      { word: 'where', ar: 'أين؟', icon: '📍' },
    ],
  },
];

// Quick Interactive English Grammar & Phonics Quizzes
export interface EnglishQuizItem {
  id: string;
  topic: 'toBe' | 'haveDo' | 'articles' | 'demonstratives' | 'phonics';
  prompt: string;
  options: string[];
  answer: string;
  tipAr: string;
}

export const ENGLISH_QUIZ_BANK: EnglishQuizItem[] = [
  { id: 'eq1', topic: 'toBe', prompt: 'He ___ a clever boy.', options: ['am', 'is', 'are'], answer: 'is', tipAr: 'مع He / She / It نستخدم is دائماً.' },
  { id: 'eq2', topic: 'toBe', prompt: 'They ___ happy friends.', options: ['am', 'is', 'are'], answer: 'are', tipAr: 'مع We / You / They نستخدم are.' },
  { id: 'eq3', topic: 'haveDo', prompt: 'She ___ a red school bag.', options: ['have', 'has'], answer: 'has', tipAr: 'مع He / She / It نستخدم has.' },
  { id: 'eq4', topic: 'haveDo', prompt: '___ you like apples?', options: ['Do', 'Does'], answer: 'Do', tipAr: 'مع I / We / You / They نستخدم Do.' },
  { id: 'eq5', topic: 'articles', prompt: 'I saw ___ elephant at the zoo.', options: ['a', 'an'], answer: 'an', tipAr: 'قبل الحروف المتحركة (a, e, i, o, u) نختار an.' },
  { id: 'eq6', topic: 'articles', prompt: 'This is ___ yellow star.', options: ['a', 'an'], answer: 'a', tipAr: 'حرف y هنا ساكن فنستخدم a.' },
  { id: 'eq7', topic: 'demonstratives', prompt: '___ are sweet apples right here. (Near Plural)', options: ['This', 'That', 'These', 'Those'], answer: 'These', tipAr: 'للجمع القريب نستخدم These.' },
  { id: 'eq8', topic: 'phonics', prompt: 'Which word has a LONG vowel sound (Magic E)?', options: ['cap', 'cape', 'cat'], answer: 'cape', tipAr: 'حرف e الصامت في آخر cape يمد صوت a.' },
];
