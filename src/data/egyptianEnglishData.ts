export interface EnglishLetterWord {
  word: string;
  phonetic: string;
  ar: string;
  icon: string;
  sceneType: 'nature' | 'animal' | 'object' | 'food' | 'school' | 'vehicle';
}

export interface EnglishLetterData {
  upper: string;
  lower: string;
  namePhonetic: string;
  pureSoundCue: string;
  pureSoundSpeak: string;
  soundAr: string;
  upperSteps: string[];
  lowerSteps: string[];
  upperArrows: Array<{ x1: number; y1: number; x2: number; y2: number; num: number }>;
  lowerArrows: Array<{ x1: number; y1: number; x2: number; y2: number; num: number }>;
  words: EnglishLetterWord[];
}

export interface EnglishGrammarTableRow {
  col1: string;
  col2: string;
  example: string;
  ar: string;
}

export interface EnglishGrammarTopic {
  id: string;
  titleEn: string;
  titleAr: string;
  gradeHint: string;
  summaryAr: string;
  summaryEn: string;
  visualType:
    | 'pronouns'
    | 'be_do_have'
    | 'present_tenses'
    | 'past_simple'
    | 'adj_adv'
    | 'prepositions'
    | 'questions'
    | 'plural_count';
  formula: string;
  keyMarkers: string[];
  rows: EnglishGrammarTableRow[];
  tipsAr: string[];
}

export interface SentenceBuilderChallenge {
  id: string;
  topicId: string;
  promptAr: string;
  targetWords: string[];
  hintAr: string;
  ruleExplanationAr: string;
}

export interface GrammarQuizQuestion {
  id: string;
  topicId: string;
  question: string;
  arPrompt: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
}

export interface EnglishPhonicsPattern {
  id: string;
  pattern: string;
  phonetic: string;
  speakCue: string;
  soundAr: string;
  kind: 'digraph' | 'long_vowel' | 'r_controlled';
  words: Array<{ word: string; phonetic: string; ar: string; icon: string }>;
}

export interface ConversationLine {
  speaker: 'A' | 'B';
  roleEn: string;
  roleAr: string;
  text: string;
  ar: string;
}

export interface ConversationScenario {
  id: string;
  titleEn: string;
  titleAr: string;
  levelAr: string;
  icon: string;
  settingEn: string;
  keyExpressions: Array<{ en: string; ar: string }>;
  fillBlank: {
    promptEn: string;
    arHint: string;
    options: string[];
    correctIndex: number;
    explanationAr: string;
  };
  lines: ConversationLine[];
}

export interface KidsVocabItem {
  word: string;
  phonetic: string;
  ar: string;
  icon: string;
  colorHex?: string;
  example: string;
  exampleAr: string;
}

export interface KidsVocabCategory {
  id: string;
  titleEn: string;
  titleAr: string;
  icon: string;
  accent: string;
  items: KidsVocabItem[];
}

export interface ParagraphTopicTemplate {
  id: string;
  titleEn: string;
  titleAr: string;
  icon: string;
  topicStarters: string[];
  supportingOptions: string[];
  closingOptions: string[];
  vocabularyHints: string[];
}

export interface EnglishDictEntry {
  word: string;
  pos: string;
  posAr: string;
  phonetic: string;
  ar: string;
  arDetail: string;
  icon: string;
  synonyms?: string[];
  antonyms?: string[];
  examples: Array<{ en: string; ar: string }>;
}

export function getEnglishLetterLineZone(lowerLetter: string): {
  zone: 'sky' | 'grass' | 'worm';
  labelAr: string;
  descAr: string;
} {
  const ch = lowerLetter.toLowerCase();
  if (['b', 'd', 'f', 'h', 'k', 'l', 't'].includes(ch)) {
    return {
      zone: 'sky',
      labelAr: 'حرف صاعد للسماء (Sky Letter)',
      descAr: 'يبدأ من الخط الأزرق العلوي (خط السماء) ويستقر على الخط الأزرق الأساسي.',
    };
  }
  if (['g', 'j', 'p', 'q', 'y'].includes(ch)) {
    return {
      zone: 'worm',
      labelAr: 'حرف هابط أسفل السطر (Worm Letter)',
      descAr: 'يجلس جسمه بين الخطين وتمتد ذيله أسفل السطر الأساسي.',
    };
  }
  return {
    zone: 'grass',
    labelAr: 'حرف مستقر بين الخطين (Grass Letter)',
    descAr: 'يُكتب بدقة بين الخط الأحمر المتقطع العلوي والخط الأزرق الأساسي.',
  };
}

export const ENGLISH_PHONICS_PATTERNS: EnglishPhonicsPattern[] = [
  {
    id: 'sh', pattern: 'sh', phonetic: '/ʃ/', speakCue: 'shhh, ship, fish',
    soundAr: 'ش هادئة مثل Ship و Fish', kind: 'digraph',
    words: [
      { word: 'Ship', phonetic: '/ʃɪp/', ar: 'سفينة', icon: '🚢' },
      { word: 'Sheep', phonetic: '/ʃiːp/', ar: 'خروف', icon: '🐑' },
      { word: 'Fish', phonetic: '/fɪʃ/', ar: 'سمكة', icon: '🐟' },
    ],
  },
  {
    id: 'ch', pattern: 'ch', phonetic: '/tʃ/', speakCue: 'chuh, chair, cheese',
    soundAr: 'تش خفيفة مثل Chair و Cheese', kind: 'digraph',
    words: [
      { word: 'Chair', phonetic: '/tʃeər/', ar: 'كرسي', icon: '🪑' },
      { word: 'Cheese', phonetic: '/tʃiːz/', ar: 'جبن', icon: '🧀' },
      { word: 'Chicken', phonetic: '/ˈtʃɪk.ɪn/', ar: 'دجاجة', icon: '🐔' },
    ],
  },
  {
    id: 'th_soft', pattern: 'th (ث)', phonetic: '/θ/', speakCue: 'th, three, thumb',
    soundAr: 'ث بطرف اللسان مثل Three', kind: 'digraph',
    words: [
      { word: 'Three', phonetic: '/θriː/', ar: 'ثلاثة', icon: '3️⃣' },
      { word: 'Thumb', phonetic: '/θʌm/', ar: 'إبهام', icon: '👍' },
      { word: 'Tooth', phonetic: '/tuːθ/', ar: 'سِنّة', icon: '🦷' },
    ],
  },
  {
    id: 'th_voiced', pattern: 'th (ذ)', phonetic: '/ð/', speakCue: 'this, that, mother',
    soundAr: 'ذ منطوقة باهتزاز مثل Mother', kind: 'digraph',
    words: [
      { word: 'This', phonetic: '/ðɪs/', ar: 'هذا / هذه', icon: '👉' },
      { word: 'Mother', phonetic: '/ˈmʌð.ər/', ar: 'أم', icon: '👩' },
      { word: 'Feather', phonetic: '/ˈfeð.ər/', ar: 'ريشة', icon: '🪶' },
    ],
  },
  {
    id: 'ph', pattern: 'ph', phonetic: '/f/', speakCue: 'fff, phone, elephant',
    soundAr: 'ف (نفس صوت F) مثل Phone', kind: 'digraph',
    words: [
      { word: 'Phone', phonetic: '/fəʊn/', ar: 'هاتف', icon: '📱' },
      { word: 'Photo', phonetic: '/ˈfəʊ.təʊ/', ar: 'صورة', icon: '📸' },
      { word: 'Elephant', phonetic: '/ˈel.ɪ.fənt/', ar: 'فيل', icon: '🐘' },
    ],
  },
  {
    id: 'wh', pattern: 'wh', phonetic: '/w/', speakCue: 'wuh, whale, wheel',
    soundAr: 'و ناعمة (غالباً لا تنطق h) مثل Whale', kind: 'digraph',
    words: [
      { word: 'Whale', phonetic: '/weɪl/', ar: 'حوت', icon: '🐳' },
      { word: 'Wheel', phonetic: '/wiːl/', ar: 'عجلة', icon: '🛞' },
      { word: 'White', phonetic: '/waɪt/', ar: 'أبيض', icon: '⚪' },
    ],
  },
  {
    id: 'ee_ea', pattern: 'ee / ea', phonetic: '/iː/', speakCue: 'eeee, bee, tea',
    soundAr: 'ياء ممدودة طويلة مثل Bee و Read', kind: 'long_vowel',
    words: [
      { word: 'Bee', phonetic: '/biː/', ar: 'نحلة', icon: '🐝' },
      { word: 'Green', phonetic: '/ɡriːn/', ar: 'أخضر', icon: '🟢' },
      { word: 'Read', phonetic: '/riːd/', ar: 'يقرأ', icon: '📖' },
    ],
  },
  {
    id: 'oo_long', pattern: 'oo (طويلة)', phonetic: '/uː/', speakCue: 'oooo, moon, spoon',
    soundAr: 'واو ممدودة مثل Moon و Zoo', kind: 'long_vowel',
    words: [
      { word: 'Moon', phonetic: '/muːn/', ar: 'قمر', icon: '🌙' },
      { word: 'Spoon', phonetic: '/spuːn/', ar: 'ملعقة', icon: '🥄' },
      { word: 'School', phonetic: '/skuːl/', ar: 'مدرسة', icon: '🏫' },
    ],
  },
  {
    id: 'oo_short', pattern: 'oo (قصيرة)', phonetic: '/ʊ/', speakCue: 'book, look, wood',
    soundAr: 'ضمة قصيرة سريعة مثل Book', kind: 'long_vowel',
    words: [
      { word: 'Book', phonetic: '/bʊk/', ar: 'كتاب', icon: '📘' },
      { word: 'Foot', phonetic: '/fʊt/', ar: 'قدم', icon: '🦶' },
      { word: 'Cook', phonetic: '/kʊk/', ar: 'يطبخ', icon: '👩‍🍳' },
    ],
  },
  {
    id: 'ai_ay', pattern: 'ai / ay', phonetic: '/eɪ/', speakCue: 'ay, rain, play',
    soundAr: 'مد إيي مثل Rain و Play', kind: 'long_vowel',
    words: [
      { word: 'Rain', phonetic: '/reɪn/', ar: 'مطر', icon: '🌧️' },
      { word: 'Train', phonetic: '/treɪn/', ar: 'قطار', icon: '🚂' },
      { word: 'Play', phonetic: '/pleɪ/', ar: 'يلعب', icon: '⚽' },
    ],
  },
  {
    id: 'oa_ow', pattern: 'oa / ow', phonetic: '/əʊ/', speakCue: 'oh, boat, yellow',
    soundAr: 'أو طويلة مثل Boat و Coat', kind: 'long_vowel',
    words: [
      { word: 'Boat', phonetic: '/bəʊt/', ar: 'قارب', icon: '⛵' },
      { word: 'Coat', phonetic: '/kəʊt/', ar: 'معطف', icon: '🧥' },
      { word: 'Snow', phonetic: '/snəʊ/', ar: 'ثلج', icon: '❄️' },
    ],
  },
  {
    id: 'ar_or', pattern: 'ar / or', phonetic: '/ɑːr · ɔːr/', speakCue: 'car, star, horse',
    soundAr: 'مد متبوع بحرف r مثل Star و Horse', kind: 'r_controlled',
    words: [
      { word: 'Star', phonetic: '/stɑːr/', ar: 'نجمة', icon: '⭐' },
      { word: 'Car', phonetic: '/kɑːr/', ar: 'سيارة', icon: '🚗' },
      { word: 'Horse', phonetic: '/hɔːrs/', ar: 'حصان', icon: '🐴' },
    ],
  },
];

export const ENGLISH_LETTERS_DATA: EnglishLetterData[] = [
  {
    upper: 'A', lower: 'a', namePhonetic: '/eɪ/', pureSoundCue: '/æ/ (Short a)', pureSoundSpeak: 'a, ah', soundAr: 'أَ خفيفة مفتوحة مثل بداية Apple',
    upperSteps: ['خط مائل من أعلى لليسار لأسفل', 'خط مائل من أعلى لليمين لأسفل', 'خط أفقي يصل المنتصف'],
    lowerSteps: ['ارسم نصف دائرة لليسار', 'أغلق بخط عمودي نازل مع ذيل صغير'],
    upperArrows: [{ x1: 60, y1: 18, x2: 26, y2: 110, num: 1 }, { x1: 60, y1: 18, x2: 94, y2: 110, num: 2 }, { x1: 38, y1: 72, x2: 82, y2: 72, num: 3 }],
    lowerArrows: [{ x1: 76, y1: 58, x2: 42, y2: 82, num: 1 }, { x1: 82, y1: 52, x2: 82, y2: 112, num: 2 }],
    words: [
      { word: 'Apple', phonetic: '/ˈæp.əl/', ar: 'تفاحة', icon: '🍎', sceneType: 'food' },
      { word: 'Ant', phonetic: '/ænt/', ar: 'نملة', icon: '🐜', sceneType: 'animal' },
      { word: 'Arm', phonetic: '/ɑːrm/', ar: 'ذراع', icon: '💪', sceneType: 'object' },
    ],
  },
  {
    upper: 'B', lower: 'b', namePhonetic: '/biː/', pureSoundCue: '/b/', pureSoundSpeak: 'buh', soundAr: 'ب واضحة من الشفتين',
    upperSteps: ['خط مستقيم من الأعلى للأسفل', 'نصف دائرة علوية لليمين', 'نصف دائرة سفلية لليمين'],
    lowerSteps: ['خط مستقيم نازل من السطر العلوي', 'ارسم دائرة لليمين بين الخطين'],
    upperArrows: [{ x1: 34, y1: 18, x2: 34, y2: 110, num: 1 }, { x1: 36, y1: 22, x2: 78, y2: 52, num: 2 }, { x1: 36, y1: 64, x2: 84, y2: 98, num: 3 }],
    lowerArrows: [{ x1: 38, y1: 18, x2: 38, y2: 110, num: 1 }, { x1: 42, y1: 62, x2: 78, y2: 96, num: 2 }],
    words: [
      { word: 'Ball', phonetic: '/bɔːl/', ar: 'كرة', icon: '⚽', sceneType: 'object' },
      { word: 'Book', phonetic: '/bʊk/', ar: 'كتاب', icon: '📘', sceneType: 'school' },
      { word: 'Bee', phonetic: '/biː/', ar: 'نحلة', icon: '🐝', sceneType: 'animal' },
    ],
  },
  {
    upper: 'C', lower: 'c', namePhonetic: '/siː/', pureSoundCue: '/k/ (Hard c)', pureSoundSpeak: 'kuh', soundAr: 'ك في معظم الكلمات مثل Cat',
    upperSteps: ['قوس مفتوح لليمين يبدأ من أعلى اليمين وينتهي أسفل اليمين'],
    lowerSteps: ['نفس القوس الصغير محصور بين منتصف السطر والخط السفلي'],
    upperArrows: [{ x1: 86, y1: 28, x2: 34, y2: 64, num: 1 }, { x1: 34, y1: 64, x2: 86, y2: 102, num: 2 }],
    lowerArrows: [{ x1: 80, y1: 58, x2: 44, y2: 82, num: 1 }],
    words: [
      { word: 'Cat', phonetic: '/kæt/', ar: 'قطة', icon: '🐱', sceneType: 'animal' },
      { word: 'Car', phonetic: '/kɑːr/', ar: 'سيارة', icon: '🚗', sceneType: 'vehicle' },
      { word: 'Cake', phonetic: '/keɪk/', ar: 'كعكة', icon: '🎂', sceneType: 'food' },
    ],
  },
  {
    upper: 'D', lower: 'd', namePhonetic: '/diː/', pureSoundCue: '/d/', pureSoundSpeak: 'duh', soundAr: 'د مرققة',
    upperSteps: ['خط رأسي نازل', 'قوس كبير متصل لليمين يغلق الشكل'],
    lowerSteps: ['دائرة صغيرة لليسار بين الخطين', 'خط رأسي طويل نازل من أعلى يغلقها'],
    upperArrows: [{ x1: 34, y1: 18, x2: 34, y2: 110, num: 1 }, { x1: 36, y1: 20, x2: 88, y2: 64, num: 2 }],
    lowerArrows: [{ x1: 76, y1: 60, x2: 40, y2: 92, num: 1 }, { x1: 80, y1: 18, x2: 80, y2: 110, num: 2 }],
    words: [
      { word: 'Dog', phonetic: '/dɒɡ/', ar: 'كلب', icon: '🐶', sceneType: 'animal' },
      { word: 'Duck', phonetic: '/dʌk/', ar: 'بطة', icon: '🦆', sceneType: 'animal' },
      { word: 'Desk', phonetic: '/desk/', ar: 'مكتب', icon: '🪑', sceneType: 'school' },
    ],
  },
  {
    upper: 'E', lower: 'e', namePhonetic: '/iː/', pureSoundCue: '/e/ (Short e)', pureSoundSpeak: 'eh', soundAr: 'إي قصيرة مكسورة مثل Egg',
    upperSteps: ['خط رأسي نازل', 'شرطة علوية', 'شرطة وسطى', 'شرطة سفلية'],
    lowerSteps: ['شرطة أفقية للداخل لليمين', 'تدور لأعلى ثم تلتف كحرف c'],
    upperArrows: [{ x1: 36, y1: 18, x2: 36, y2: 110, num: 1 }, { x1: 36, y1: 20, x2: 84, y2: 20, num: 2 }, { x1: 36, y1: 64, x2: 76, y2: 64, num: 3 }],
    lowerArrows: [{ x1: 42, y1: 82, x2: 84, y2: 82, num: 1 }, { x1: 84, y1: 76, x2: 46, y2: 102, num: 2 }],
    words: [
      { word: 'Egg', phonetic: '/eɡ/', ar: 'بيضة', icon: '🥚', sceneType: 'food' },
      { word: 'Elephant', phonetic: '/ˈel.ɪ.fənt/', ar: 'فيل', icon: '🐘', sceneType: 'animal' },
      { word: 'Eye', phonetic: '/aɪ/', ar: 'عين', icon: '👁️', sceneType: 'object' },
    ],
  },
  {
    upper: 'F', lower: 'f', namePhonetic: '/ef/', pureSoundCue: '/f/', pureSoundSpeak: 'fff', soundAr: 'ف هامسة من الأسنان والشفة',
    upperSteps: ['خط رأسي نازل', 'شرطة علوية لليمين', 'شرطة وسطى أقصر'],
    lowerSteps: ['قوس علوي مقلوب نازل كعصا', 'شرطة أفقية قصيرة في المنتصف'],
    upperArrows: [{ x1: 38, y1: 18, x2: 38, y2: 110, num: 1 }, { x1: 38, y1: 20, x2: 84, y2: 20, num: 2 }, { x1: 38, y1: 64, x2: 74, y2: 64, num: 3 }],
    lowerArrows: [{ x1: 78, y1: 24, x2: 52, y2: 110, num: 1 }, { x1: 36, y1: 62, x2: 72, y2: 62, num: 2 }],
    words: [
      { word: 'Fish', phonetic: '/fɪʃ/', ar: 'سمكة', icon: '🐟', sceneType: 'animal' },
      { word: 'Frog', phonetic: '/frɒɡ/', ar: 'ضفدع', icon: '🐸', sceneType: 'animal' },
      { word: 'Flower', phonetic: '/ˈflaʊ.ər/', ar: 'زهرة', icon: '🌸', sceneType: 'nature' },
    ],
  },
  {
    upper: 'G', lower: 'g', namePhonetic: '/dʒiː/', pureSoundCue: '/ɡ/', pureSoundSpeak: 'guh', soundAr: 'ج مصرية (گ)',
    upperSteps: ['قوس كبير مثل C', 'شرطة أفقية للداخل في المنتصف'],
    lowerSteps: ['دائرة صغيرة على السطر', 'ساق نازلة أسفل السطر بخطاف لليسار'],
    upperArrows: [{ x1: 86, y1: 28, x2: 34, y2: 70, num: 1 }, { x1: 62, y1: 70, x2: 88, y2: 70, num: 2 }],
    lowerArrows: [{ x1: 76, y1: 62, x2: 42, y2: 88, num: 1 }, { x1: 80, y1: 56, x2: 54, y2: 128, num: 2 }],
    words: [
      { word: 'Goat', phonetic: '/ɡəʊt/', ar: 'ماعز', icon: '🐐', sceneType: 'animal' },
      { word: 'Grapes', phonetic: '/ɡreɪps/', ar: 'عنب', icon: '🍇', sceneType: 'food' },
      { word: 'Girl', phonetic: '/ɡɜːrl/', ar: 'بنت', icon: '👧', sceneType: 'object' },
    ],
  },
  {
    upper: 'H', lower: 'h', namePhonetic: '/eɪtʃ/', pureSoundCue: '/h/', pureSoundSpeak: 'huh', soundAr: 'هـ خفيفة',
    upperSteps: ['خط رأسي أيسر', 'خط رأسي أيمن', 'جسر أفقي يصل بينهما'],
    lowerSteps: ['خط رأسي طويل نازل', 'قوس يصعد للمنتصف وينزل للسطر'],
    upperArrows: [{ x1: 34, y1: 18, x2: 34, y2: 110, num: 1 }, { x1: 86, y1: 18, x2: 86, y2: 110, num: 2 }, { x1: 34, y1: 64, x2: 86, y2: 64, num: 3 }],
    lowerArrows: [{ x1: 38, y1: 18, x2: 38, y2: 110, num: 1 }, { x1: 38, y1: 72, x2: 82, y2: 110, num: 2 }],
    words: [
      { word: 'Hat', phonetic: '/hæt/', ar: 'قبعة', icon: '🎩', sceneType: 'object' },
      { word: 'Horse', phonetic: '/hɔːrs/', ar: 'حصان', icon: '🐴', sceneType: 'animal' },
      { word: 'House', phonetic: '/haʊs/', ar: 'منزل', icon: '🏠', sceneType: 'object' },
    ],
  },
  {
    upper: 'I', lower: 'i', namePhonetic: '/aɪ/', pureSoundCue: '/ɪ/ (Short i)', pureSoundSpeak: 'ih', soundAr: 'إ قصيرة سريعة مثل Ink',
    upperSteps: ['خط رأسي في المنتصف', 'شرطة علوية', 'شرطة سفلية'],
    lowerSteps: ['خط قصير نازل للسطر', 'نقطة أعلى الحرف'],
    upperArrows: [{ x1: 60, y1: 18, x2: 60, y2: 110, num: 1 }, { x1: 40, y1: 20, x2: 80, y2: 20, num: 2 }, { x1: 40, y1: 108, x2: 80, y2: 108, num: 3 }],
    lowerArrows: [{ x1: 60, y1: 56, x2: 60, y2: 110, num: 1 }, { x1: 60, y1: 34, x2: 60, y2: 40, num: 2 }],
    words: [
      { word: 'Igloo', phonetic: '/ˈɪɡ.luː/', ar: 'كوخ جليدي', icon: '🏔️', sceneType: 'nature' },
      { word: 'Ink', phonetic: '/ɪŋk/', ar: 'حبر', icon: '🖋️', sceneType: 'school' },
      { word: 'Ice cream', phonetic: '/ˈaɪs ˌkriːm/', ar: 'آيس كريم', icon: '🍦', sceneType: 'food' },
    ],
  },
  {
    upper: 'J', lower: 'j', namePhonetic: '/dʒeɪ/', pureSoundCue: '/dʒ/', pureSoundSpeak: 'juh', soundAr: 'ج معطشة',
    upperSteps: ['خط نازل ينعطف بسنارة لليسار', 'شرطة أفقية فوقه'],
    lowerSteps: ['خط نازل أسفل السطر بخطاف لليسار', 'نقطة فوقه'],
    upperArrows: [{ x1: 72, y1: 20, x2: 38, y2: 104, num: 1 }, { x1: 46, y1: 20, x2: 90, y2: 20, num: 2 }],
    lowerArrows: [{ x1: 66, y1: 56, x2: 44, y2: 128, num: 1 }, { x1: 66, y1: 34, x2: 66, y2: 40, num: 2 }],
    words: [
      { word: 'Jam', phonetic: '/dʒæm/', ar: 'مربى', icon: '🍓', sceneType: 'food' },
      { word: 'Juice', phonetic: '/dʒuːs/', ar: 'عصير', icon: '🧃', sceneType: 'food' },
      { word: 'Jacket', phonetic: '/ˈdʒæk.ɪt/', ar: 'جاكيت', icon: '🧥', sceneType: 'object' },
    ],
  },
  {
    upper: 'K', lower: 'k', namePhonetic: '/keɪ/', pureSoundCue: '/k/', pureSoundSpeak: 'kuh', soundAr: 'ك قوية',
    upperSteps: ['خط رأسي نازل', 'خط مائل للداخل للمنتصف', 'خط مائل للخارج للأسفل'],
    lowerSteps: ['خط رأسي طويل نازل', 'ذراعان مائلان صغيران في النصف السفلي'],
    upperArrows: [{ x1: 36, y1: 18, x2: 36, y2: 110, num: 1 }, { x1: 84, y1: 20, x2: 38, y2: 64, num: 2 }, { x1: 42, y1: 64, x2: 86, y2: 110, num: 3 }],
    lowerArrows: [{ x1: 38, y1: 18, x2: 38, y2: 110, num: 1 }, { x1: 76, y1: 58, x2: 42, y2: 84, num: 2 }],
    words: [
      { word: 'Kite', phonetic: '/kaɪt/', ar: 'طائرة ورقية', icon: '🪁', sceneType: 'object' },
      { word: 'Key', phonetic: '/kiː/', ar: 'مفتاح', icon: '🔑', sceneType: 'object' },
      { word: 'King', phonetic: '/kɪŋ/', ar: 'ملك', icon: '👑', sceneType: 'object' },
    ],
  },
  {
    upper: 'L', lower: 'l', namePhonetic: '/el/', pureSoundCue: '/l/', pureSoundSpeak: 'lll', soundAr: 'ل مرققة',
    upperSteps: ['خط رأسي نازل للسطر', 'خط أفقي لليمين على السطر'],
    lowerSteps: ['خط مستقيم رأسي من السطر العلوي إلى السفلي'],
    upperArrows: [{ x1: 38, y1: 18, x2: 38, y2: 108, num: 1 }, { x1: 38, y1: 108, x2: 86, y2: 108, num: 2 }],
    lowerArrows: [{ x1: 60, y1: 18, x2: 60, y2: 110, num: 1 }],
    words: [
      { word: 'Lion', phonetic: '/ˈlaɪ.ən/', ar: 'أسد', icon: '🦁', sceneType: 'animal' },
      { word: 'Lemon', phonetic: '/ˈlem.ən/', ar: 'ليمون', icon: '🍋', sceneType: 'food' },
      { word: 'Lamp', phonetic: '/læmp/', ar: 'مصباح', icon: '💡', sceneType: 'object' },
    ],
  },
  {
    upper: 'M', lower: 'm', namePhonetic: '/em/', pureSoundCue: '/m/', pureSoundSpeak: 'mmm', soundAr: 'م منطبقة الشفتين',
    upperSteps: ['خط أيسر نازل', 'مائل للوسط', 'مائل للأعلى', 'خط أيمن نازل'],
    lowerSteps: ['خط قصير نازل', 'قوس أول', 'قوس ثانٍ للسطر'],
    upperArrows: [{ x1: 26, y1: 18, x2: 26, y2: 110, num: 1 }, { x1: 26, y1: 20, x2: 60, y2: 86, num: 2 }, { x1: 60, y1: 86, x2: 94, y2: 20, num: 3 }],
    lowerArrows: [{ x1: 26, y1: 56, x2: 26, y2: 110, num: 1 }, { x1: 28, y1: 66, x2: 60, y2: 108, num: 2 }, { x1: 60, y1: 66, x2: 92, y2: 108, num: 3 }],
    words: [
      { word: 'Moon', phonetic: '/muːn/', ar: 'قمر', icon: '🌙', sceneType: 'nature' },
      { word: 'Monkey', phonetic: '/ˈmʌŋ.ki/', ar: 'قرد', icon: '🐒', sceneType: 'animal' },
      { word: 'Milk', phonetic: '/mɪlk/', ar: 'حليب', icon: '🥛', sceneType: 'food' },
    ],
  },
  {
    upper: 'N', lower: 'n', namePhonetic: '/en/', pureSoundCue: '/n/', pureSoundSpeak: 'nnn', soundAr: 'ن خفيفة',
    upperSteps: ['خط أيسر نازل', 'خط مائل للأسفل يميناً', 'خط أيمن صاعد للأعلى'],
    lowerSteps: ['خط قصير نازل', 'قوس واحد مقلوب للسطر'],
    upperArrows: [{ x1: 32, y1: 18, x2: 32, y2: 110, num: 1 }, { x1: 32, y1: 20, x2: 88, y2: 108, num: 2 }, { x1: 88, y1: 18, x2: 88, y2: 110, num: 3 }],
    lowerArrows: [{ x1: 38, y1: 56, x2: 38, y2: 110, num: 1 }, { x1: 40, y1: 66, x2: 82, y2: 110, num: 2 }],
    words: [
      { word: 'Nest', phonetic: '/nest/', ar: 'عش', icon: '🪺', sceneType: 'nature' },
      { word: 'Nose', phonetic: '/nəʊz/', ar: 'أنف', icon: '👃', sceneType: 'object' },
      { word: 'Nut', phonetic: '/nʌt/', ar: 'مكسرات', icon: '🥜', sceneType: 'food' },
    ],
  },
  {
    upper: 'O', lower: 'o', namePhonetic: '/əʊ/', pureSoundCue: '/ɒ/ (Short o)', pureSoundSpeak: 'awe', soundAr: 'أو قصيرة مدورة مثل Orange',
    upperSteps: ['دائرة كاملة تبدأ من الأعلى وتدور عكس عقارب الساعة'],
    lowerSteps: ['دائرة صغيرة بين خطي الكتابة بالاتجاه نفسه'],
    upperArrows: [{ x1: 60, y1: 18, x2: 26, y2: 64, num: 1 }, { x1: 26, y1: 64, x2: 92, y2: 64, num: 2 }],
    lowerArrows: [{ x1: 60, y1: 56, x2: 38, y2: 88, num: 1 }],
    words: [
      { word: 'Orange', phonetic: '/ˈɒr.ɪndʒ/', ar: 'برتقالة', icon: '🍊', sceneType: 'food' },
      { word: 'Octopus', phonetic: '/ˈɒk.tə.pəs/', ar: 'أخطبوط', icon: '🐙', sceneType: 'animal' },
      { word: 'Owl', phonetic: '/aʊl/', ar: 'بومة', icon: '🦉', sceneType: 'animal' },
    ],
  },
  {
    upper: 'P', lower: 'p', namePhonetic: '/piː/', pureSoundCue: '/p/ (Puff air)', pureSoundSpeak: 'puh', soundAr: 'پ بنفخة هواء خفيفة',
    upperSteps: ['خط رأسي نازل', 'نصف دائرة علوية لليمين'],
    lowerSteps: ['ساق نازلة أسفل السطر', 'دائرة صغيرة على السطر لليمين'],
    upperArrows: [{ x1: 38, y1: 18, x2: 38, y2: 110, num: 1 }, { x1: 40, y1: 20, x2: 84, y2: 58, num: 2 }],
    lowerArrows: [{ x1: 38, y1: 56, x2: 38, y2: 132, num: 1 }, { x1: 40, y1: 64, x2: 82, y2: 96, num: 2 }],
    words: [
      { word: 'Pen', phonetic: '/pen/', ar: 'قلم جاف', icon: '🖊️', sceneType: 'school' },
      { word: 'Panda', phonetic: '/ˈpæn.də/', ar: 'باندا', icon: '🐼', sceneType: 'animal' },
      { word: 'Pizza', phonetic: '/ˈpiːt.sə/', ar: 'بيتزا', icon: '🍕', sceneType: 'food' },
    ],
  },
  {
    upper: 'Q', lower: 'q', namePhonetic: '/kjuː/', pureSoundCue: '/kw/', pureSoundSpeak: 'kwuh', soundAr: 'كو مثل Queen',
    upperSteps: ['دائرة كاملة مثل O', 'شرطة قصيرة مائلة أسفل اليمين'],
    lowerSteps: ['دائرة صغيرة لليسار', 'ساق نازلة أسفل السطر بذيل صغير لليمين'],
    upperArrows: [{ x1: 60, y1: 18, x2: 28, y2: 64, num: 1 }, { x1: 66, y1: 84, x2: 92, y2: 114, num: 2 }],
    lowerArrows: [{ x1: 76, y1: 60, x2: 40, y2: 92, num: 1 }, { x1: 80, y1: 56, x2: 80, y2: 132, num: 2 }],
    words: [
      { word: 'Queen', phonetic: '/kwiːn/', ar: 'ملكة', icon: '👸', sceneType: 'object' },
      { word: 'Question', phonetic: '/ˈkwes.tʃən/', ar: 'سؤال', icon: '❓', sceneType: 'school' },
      { word: 'Quilt', phonetic: '/kwɪlt/', ar: 'لحاف', icon: '🛏️', sceneType: 'object' },
    ],
  },
  {
    upper: 'R', lower: 'r', namePhonetic: '/ɑːr/', pureSoundCue: '/r/', pureSoundSpeak: 'rrr', soundAr: 'ر ملفوفة دون تكرير',
    upperSteps: ['خط رأسي نازل', 'نصف دائرة علوية', 'ساق مائلة للخارج لليمين'],
    lowerSteps: ['خط قصير نازل', 'قوس صغير ينثني للأعلى يميناً'],
    upperArrows: [{ x1: 36, y1: 18, x2: 36, y2: 110, num: 1 }, { x1: 38, y1: 20, x2: 82, y2: 56, num: 2 }, { x1: 54, y1: 64, x2: 86, y2: 110, num: 3 }],
    lowerArrows: [{ x1: 42, y1: 56, x2: 42, y2: 110, num: 1 }, { x1: 44, y1: 68, x2: 80, y2: 60, num: 2 }],
    words: [
      { word: 'Rabbit', phonetic: '/ˈræb.ɪt/', ar: 'أرنب', icon: '🐰', sceneType: 'animal' },
      { word: 'Rain', phonetic: '/reɪn/', ar: 'مطر', icon: '🌧️', sceneType: 'nature' },
      { word: 'Ruler', phonetic: '/ˈruː.lər/', ar: 'مسطرة', icon: '📏', sceneType: 'school' },
    ],
  },
  {
    upper: 'S', lower: 's', namePhonetic: '/es/', pureSoundCue: '/s/', pureSoundSpeak: 'sss', soundAr: 'س صافية',
    upperSteps: ['منحنى يلتف لليسار أولاً ثم يعود لليمين على شكل موجة'],
    lowerSteps: ['نفس الموجة الصغيرة بين الخطين'],
    upperArrows: [{ x1: 82, y1: 24, x2: 38, y2: 52, num: 1 }, { x1: 38, y1: 56, x2: 84, y2: 96, num: 2 }],
    lowerArrows: [{ x1: 76, y1: 58, x2: 44, y2: 78, num: 1 }],
    words: [
      { word: 'Sun', phonetic: '/sʌn/', ar: 'شمس', icon: '☀️', sceneType: 'nature' },
      { word: 'Star', phonetic: '/stɑːr/', ar: 'نجمة', icon: '⭐', sceneType: 'nature' },
      { word: 'School', phonetic: '/skuːl/', ar: 'مدرسة', icon: '🏫', sceneType: 'school' },
    ],
  },
  {
    upper: 'T', lower: 't', namePhonetic: '/tiː/', pureSoundCue: '/t/', pureSoundSpeak: 'tuh', soundAr: 'ت خفيفة',
    upperSteps: ['خط أفقي علوي', 'خط رأسي نازل من المنتصف'],
    lowerSteps: ['خط رأسي نازل يميل قليلاً على السطر', 'شرطة قصيرة متقاطعة'],
    upperArrows: [{ x1: 26, y1: 22, x2: 94, y2: 22, num: 1 }, { x1: 60, y1: 22, x2: 60, y2: 110, num: 2 }],
    lowerArrows: [{ x1: 58, y1: 22, x2: 72, y2: 110, num: 1 }, { x1: 38, y1: 56, x2: 82, y2: 56, num: 2 }],
    words: [
      { word: 'Tree', phonetic: '/triː/', ar: 'شجرة', icon: '🌳', sceneType: 'nature' },
      { word: 'Tiger', phonetic: '/ˈtaɪ.ɡər/', ar: 'نمر', icon: '🐯', sceneType: 'animal' },
      { word: 'Train', phonetic: '/treɪn/', ar: 'قطار', icon: '🚂', sceneType: 'vehicle' },
    ],
  },
  {
    upper: 'U', lower: 'u', namePhonetic: '/juː/', pureSoundCue: '/ʌ/ (Short u)', pureSoundSpeak: 'uh', soundAr: 'أَ مفخمة قصيرة مثل Umbrella',
    upperSteps: ['خط نازل ينعطف بقاعدة دائرية ثم يصعد للأعلى'],
    lowerSteps: ['قوس سفلي صغير', 'خط نازل بجانب القوس للسطر'],
    upperArrows: [{ x1: 32, y1: 20, x2: 60, y2: 108, num: 1 }, { x1: 60, y1: 108, x2: 88, y2: 20, num: 2 }],
    lowerArrows: [{ x1: 36, y1: 56, x2: 78, y2: 104, num: 1 }, { x1: 80, y1: 56, x2: 80, y2: 110, num: 2 }],
    words: [
      { word: 'Umbrella', phonetic: '/ʌmˈbrel.ə/', ar: 'مظلة', icon: '☂️', sceneType: 'object' },
      { word: 'Up', phonetic: '/ʌp/', ar: 'أعلى', icon: '⬆️', sceneType: 'object' },
      { word: 'Uncle', phonetic: '/ˈʌŋ.kəl/', ar: 'عم / خال', icon: '👨', sceneType: 'object' },
    ],
  },
  {
    upper: 'V', lower: 'v', namePhonetic: '/viː/', pureSoundCue: '/v/', pureSoundSpeak: 'vvv', soundAr: 'ڤ مهتزة بالأسنان والشفة',
    upperSteps: ['خط مائل للأسفل للمنتصف', 'خط مائل صاعد لليمين'],
    lowerSteps: ['نفس الزاوية الحادة بين خطي الوسط والأسفل'],
    upperArrows: [{ x1: 26, y1: 20, x2: 60, y2: 108, num: 1 }, { x1: 60, y1: 108, x2: 94, y2: 20, num: 2 }],
    lowerArrows: [{ x1: 36, y1: 56, x2: 60, y2: 108, num: 1 }, { x1: 60, y1: 108, x2: 84, y2: 56, num: 2 }],
    words: [
      { word: 'Van', phonetic: '/væn/', ar: 'شاحنة صغيرة', icon: '🚐', sceneType: 'vehicle' },
      { word: 'Vase', phonetic: '/vɑːz/', ar: 'مزهرية', icon: '🏺', sceneType: 'object' },
      { word: 'Violin', phonetic: '/ˌvaɪ.əˈlɪn/', ar: 'كمان', icon: '🎻', sceneType: 'object' },
    ],
  },
  {
    upper: 'W', lower: 'w', namePhonetic: '/ˈdʌb.əl.juː/', pureSoundCue: '/w/', pureSoundSpeak: 'wuh', soundAr: 'و بضم الشفتين',
    upperSteps: ['أربعة أضلاع متصلة نزولاً ثم صعوداً مرتين'],
    lowerSteps: ['نفس الحرف بحجم أصغر بين الخطين'],
    upperArrows: [{ x1: 20, y1: 20, x2: 40, y2: 108, num: 1 }, { x1: 40, y1: 108, x2: 60, y2: 44, num: 2 }, { x1: 60, y1: 44, x2: 80, y2: 108, num: 3 }],
    lowerArrows: [{ x1: 24, y1: 56, x2: 42, y2: 108, num: 1 }, { x1: 60, y1: 68, x2: 80, y2: 108, num: 2 }],
    words: [
      { word: 'Water', phonetic: '/ˈwɔː.tər/', ar: 'ماء', icon: '💧', sceneType: 'nature' },
      { word: 'Whale', phonetic: '/weɪl/', ar: 'حوت', icon: '🐳', sceneType: 'animal' },
      { word: 'Watch', phonetic: '/wɒtʃ/', ar: 'ساعة يد', icon: '⌚', sceneType: 'object' },
    ],
  },
  {
    upper: 'X', lower: 'x', namePhonetic: '/eks/', pureSoundCue: '/ks/', pureSoundSpeak: 'ks', soundAr: 'كس مثل Box',
    upperSteps: ['خط مائل من أعلى اليسار لأسفل اليمين', 'خط مائل متقاطع من أعلى اليمين لأسفل اليسار'],
    lowerSteps: ['نفس التقاطع الصغير بين خطي الكتابة'],
    upperArrows: [{ x1: 28, y1: 20, x2: 92, y2: 108, num: 1 }, { x1: 92, y1: 20, x2: 28, y2: 108, num: 2 }],
    lowerArrows: [{ x1: 36, y1: 56, x2: 84, y2: 108, num: 1 }, { x1: 84, y1: 56, x2: 36, y2: 108, num: 2 }],
    words: [
      { word: 'X-ray', phonetic: '/ˈeks.reɪ/', ar: 'أشعة سينية', icon: '🩻', sceneType: 'object' },
      { word: 'Box', phonetic: '/bɒks/', ar: 'صندوق', icon: '📦', sceneType: 'object' },
      { word: 'Fox', phonetic: '/fɒks/', ar: 'ثعلب', icon: '🦊', sceneType: 'animal' },
    ],
  },
  {
    upper: 'Y', lower: 'y', namePhonetic: '/waɪ/', pureSoundCue: '/j/', pureSoundSpeak: 'yuh', soundAr: 'ي في أول الكلمة مثل Yellow',
    upperSteps: ['خط مائل من اليسار للمنتصف', 'خط مائل من اليمين للمنتصف', 'ساق نازلة للسطر'],
    lowerSteps: ['شكل v صغير بين الخطين', 'يمتد الخط الأيمن مائلاً أسفل السطر'],
    upperArrows: [{ x1: 28, y1: 20, x2: 60, y2: 68, num: 1 }, { x1: 92, y1: 20, x2: 60, y2: 68, num: 2 }, { x1: 60, y1: 68, x2: 60, y2: 110, num: 3 }],
    lowerArrows: [{ x1: 38, y1: 56, x2: 62, y2: 104, num: 1 }, { x1: 82, y1: 56, x2: 46, y2: 132, num: 2 }],
    words: [
      { word: 'Yellow', phonetic: '/ˈjel.əʊ/', ar: 'أصفر', icon: '💛', sceneType: 'object' },
      { word: 'Yo-yo', phonetic: '/ˈjəʊ.jəʊ/', ar: 'يويو', icon: '🪀', sceneType: 'object' },
      { word: 'Yogurt', phonetic: '/ˈjɒɡ.ərt/', ar: 'زبادي', icon: '🥣', sceneType: 'food' },
    ],
  },
  {
    upper: 'Z', lower: 'z', namePhonetic: '/zed/', pureSoundCue: '/z/', pureSoundSpeak: 'zzz', soundAr: 'ز واضحة',
    upperSteps: ['خط أفقي علوي لليمين', 'خط مائل لأسفل اليسار', 'خط أفقي سفلي لليمين'],
    lowerSteps: ['نفس الخطوط الثلاثة مصغرة بين السطرين'],
    upperArrows: [{ x1: 28, y1: 22, x2: 92, y2: 22, num: 1 }, { x1: 92, y1: 22, x2: 28, y2: 108, num: 2 }, { x1: 28, y1: 108, x2: 92, y2: 108, num: 3 }],
    lowerArrows: [{ x1: 36, y1: 56, x2: 84, y2: 56, num: 1 }, { x1: 84, y1: 56, x2: 36, y2: 108, num: 2 }],
    words: [
      { word: 'Zebra', phonetic: '/ˈzeb.rə/', ar: 'حمار وحشي', icon: '🦓', sceneType: 'animal' },
      { word: 'Zoo', phonetic: '/zuː/', ar: 'حديقة الحيوان', icon: '🦒', sceneType: 'nature' },
      { word: 'Zip', phonetic: '/zɪp/', ar: 'سحّاب (سوستة)', icon: '🧥', sceneType: 'object' },
    ],
  },
];

export const ENGLISH_GRAMMAR_TOPICS: EnglishGrammarTopic[] = [
  {
    id: 'pronouns',
    titleEn: 'Subject & Possessive Pronouns',
    titleAr: 'الضمائر (الفاعل والملكية)',
    gradeHint: 'Primary 1–4 · المنهج المصري',
    summaryAr: 'نستخدم ضمائر الفاعل قبل الفعل لتحل محل الاسم، وضمائر الملكية قبل الاسم لنعبّر عن ملكيته.',
    summaryEn: 'Subject pronouns replace nouns before the verb; possessive adjectives come before nouns.',
    visualType: 'pronouns',
    formula: 'Subject (I / He / She / It / We / You / They) + Verb  |  Possessive (my / his / her...) + Noun',
    keyMarkers: ['I → my', 'He → his', 'She → her', 'It → its', 'We → our', 'They → their'],
    rows: [
      { col1: 'I (أنا) / my', col2: 'Singular · مفرد متكلم', example: 'I love my school.', ar: 'أنا أحب مدرستي.' },
      { col1: 'He (هو) / his', col2: 'Singular Male · مفرد مذكر', example: 'He rides his bike.', ar: 'هو يركب دراجته.' },
      { col1: 'She (هي) / her', col2: 'Singular Female · مفرد مؤنث', example: 'She reads her book.', ar: 'هي تقرأ كتابها.' },
      { col1: 'It (هو/هي لغير العاقل) / its', col2: 'Animal / Thing', example: 'It wags its tail.', ar: 'القطة تهز ذيلها.' },
      { col1: 'We / You / They', col2: 'Plural · جمع ومخاطب', example: 'They clean their class.', ar: 'هم ينظفون فصلهم.' },
    ],
    tipsAr: ['الضمير I يُكتب دائماً بحرف كبير Capital في أي مكان في الجملة.', 'It لغير العاقل المفرد، أما الجمع لغير العاقل فنستخدم له They.'],
  },
  {
    id: 'be_do_have',
    titleEn: 'Verb to Be / Do / Have',
    titleAr: 'أفعال الكينونة والعمل والملكية',
    gradeHint: 'Primary 1–6 · المنهج المصري',
    summaryAr: 'ثلاثة أفعال أساسية في الإنجليزية: Be للوصف والاسم، Do للنفي والسؤال، Have للملكية وتناول الطعام.',
    summaryEn: 'Be describes who/what; Do helps form questions & negatives; Have shows ownership.',
    visualType: 'be_do_have',
    formula: 'I am / He-She-It is / You-We-They are  •  Do (I,we,you,they) / Does (he,she,it)  •  Have / Has',
    keyMarkers: ['am / is / are', "isn't / aren't", 'do / does', "don't / doesn't", 'have / has'],
    rows: [
      { col1: 'Verb to Be', col2: 'am · is · are', example: 'She is a clever doctor.', ar: 'هي طبيبة ماهرة.' },
      { col1: 'Verb to Do (Question)', col2: 'Do / Does + Sub + Inf.', example: 'Does Ali like apples?', ar: 'هل يحب علي التفاح؟' },
      { col1: 'Verb to Do (Negative)', col2: "don't / doesn't + Inf.", example: "They don't play in the street.", ar: 'هم لا يلعبون في الشارع.' },
      { col1: 'Verb to Have', col2: 'have (I,We,You,They) / has (He,She,It)', example: 'Heba has a new bag.', ar: 'هبة لديها حقيبة جديدة.' },
    ],
    tipsAr: ['بعد do / does / don\'t / doesn\'t نرجع الفعل للمصدر بدون إضافات.', 'في النفي نستخدم have بعد doesn\'t: He doesn\'t have a pen.'],
  },
  {
    id: 'present_tenses',
    titleEn: 'Present Simple & Present Continuous',
    titleAr: 'المضارع البسيط والمضارع المستمر',
    gradeHint: 'Primary 3–Prep 2 · المنهج المصري',
    summaryAr: 'المضارع البسيط للعادات والحقائق المتكررة، والمضارع المستمر لحدث يقع الآن وقت الكلام.',
    summaryEn: 'Present Simple = habits & facts; Present Continuous = happening right now.',
    visualType: 'present_tenses',
    formula: 'Simple: Sub + V(s/es)  |  Continuous: Sub + am/is/are + V-ing',
    keyMarkers: ['always / usually / every day', 'now / look! / listen! / at the moment'],
    rows: [
      { col1: 'Present Simple (I/We/You/They)', col2: 'Infinitive (المصدر)', example: 'We go to school every day.', ar: 'نذهب إلى المدرسة كل يوم.' },
      { col1: 'Present Simple (He/She/It)', col2: 'Verb + s / es / ies', example: 'Omar watches TV at night.', ar: 'عمر يشاهد التلفاز ليلاً.' },
      { col1: 'Present Continuous', col2: 'am / is / are + V-ing', example: 'Look! The birds are flying now.', ar: 'انظر! الطيور تطير الآن.' },
      { col1: 'Negative & Question', col2: "don't/doesn't vs isn't/aren't", example: 'Is she studying English now?', ar: 'هل هي تذاكر الإنجليزية الآن؟' },
    ],
    tipsAr: ['الأفعال المنتهية بـ (ch, sh, ss, o, x) نضيف لها es مع he/she/it.', 'كلمات Look! / Listen! / Now تدل فوراً على am/is/are + V-ing.'],
  },
  {
    id: 'past_simple',
    titleEn: 'Past Simple Tense',
    titleAr: 'زمن الماضي البسيط',
    gradeHint: 'Primary 4–Prep 3 · المنهج المصري',
    summaryAr: 'يعبّر عن حدث بدأ وانتهى في الماضي، بأفعال منتظمة (+d/ed/ied) أو أفعال غير منتظمة تُحفظ.',
    summaryEn: 'Used for finished actions in the past with regular (-ed) and irregular verbs.',
    visualType: 'past_simple',
    formula: 'Sub + V2 (ed / irregular)  |  Negative: didn\'t + Infinitive  |  Q: Did + Sub + Inf?',
    keyMarkers: ['yesterday', 'last week / month', 'ago', 'in 2020'],
    rows: [
      { col1: 'Regular Verbs (منتظم)', col2: 'play → played · study → studied', example: 'I visited my grandma yesterday.', ar: 'زرت جدتي أمس.' },
      { col1: 'Irregular Verbs (شاذ)', col2: 'go → went · eat → ate · see → saw', example: 'We went to the zoo last Friday.', ar: 'ذهبنا إلى حديقة الحيوان الجمعة الماضية.' },
      { col1: 'Verb to Be (Past)', col2: 'was (I,He,She,It) / were (We,You,They)', example: 'The weather was sunny.', ar: 'كان الطقس مشمساً.' },
      { col1: 'Negative & Question', col2: "didn't + Inf.  /  Did + Sub + Inf?", example: 'Did you do your homework?', ar: 'هل أديت واجبك المنزلي؟' },
    ],
    tipsAr: ['بعد Did و didn\'t يعود الفعل للمصدر دائماً: I didn\'t go (وليس went).'],
  },
  {
    id: 'adj_adv',
    titleEn: 'Adjectives, Adverbs & Comparison',
    titleAr: 'الصفات والظروف والمقارنة',
    gradeHint: 'Primary 4–Prep 2 · المنهج المصري',
    summaryAr: 'الصفة تصف الاسم وتأتي قبله أو بعد Verb to be، بينما الظرف يصف الفعل وينتهي غالباً بـ ly.',
    summaryEn: 'Adjectives describe nouns; adverbs describe actions (how) and often end in -ly.',
    visualType: 'adj_adv',
    formula: 'Short Adj: adj-er + than / the + adj-est  |  Long Adj: more ... than / the most ...  |  Adverb = Adj + ly',
    keyMarkers: ['taller than', 'the fastest', 'more beautiful than', 'quickly / happily / well'],
    rows: [
      { col1: 'Adjective (الصفة)', col2: 'Describes a noun', example: 'The giraffe is tall.', ar: 'الزرافة طويلة.' },
      { col1: 'Comparative (المقارنة بين 2)', col2: 'adj-er + than / more + adj + than', example: 'The lion is faster than the cat.', ar: 'الأسد أسرع من القط.' },
      { col1: 'Superlative (التفضيل)', col2: 'the + adj-est / the most + adj', example: 'The cheetah is the fastest animal.', ar: 'الفهد هو أسرع حيوان.' },
      { col1: 'Adverb of Manner (الحال)', col2: 'slow → slowly · good → well', example: 'Sara writes neatly.', ar: 'تكتب سارة بخط مرتب.' },
    ],
    tipsAr: ['شواذ المقارنة المهمة: good → better → the best ، و bad → worse → the worst.'],
  },
  {
    id: 'prepositions',
    titleEn: 'Prepositions of Place & Time',
    titleAr: 'حروف الجر (المكان والزمان)',
    gradeHint: 'Primary 2–6 · المنهج المصري',
    summaryAr: 'تُحدّد مكان الشيء (في، على، تحت، بجانب، خلف، بين) أو وقت حدوثه (at للساعات، on للأيام، in للشهور والفصول).',
    summaryEn: 'Show exact position in space (in, on, under, next to...) or time (at, on, in).',
    visualType: 'prepositions',
    formula: 'Place: in / on / under / next to / behind / between  |  Time: at (clock) · on (days) · in (months/seasons)',
    keyMarkers: ['in the box', 'on the desk', 'under the chair', 'at 7:00', 'on Monday', 'in summer'],
    rows: [
      { col1: 'in / on / under (مكان)', col2: 'في / على / تحت', example: 'The ball is under the table.', ar: 'الكرة تحت المنضدة.' },
      { col1: 'next to / behind / between', col2: 'بجانب / خلف / بين شيئين', example: 'The bank is next to the school.', ar: 'البنك بجانب المدرسة.' },
      { col1: 'at (Time)', col2: 'الساعات و night / noon', example: 'I wake up at six o\'clock.', ar: 'أستيقظ في السادسة تماماً.' },
      { col1: 'on / in (Time)', col2: 'on + يوم  |  in + شهر/سنة/فصل', example: 'We travel to Alexandria in August.', ar: 'نسافر إلى الإسكندرية في أغسطس.' },
    ],
    tipsAr: ['تذكّر مثلث الوقت: AT للساعات الدقيقة، ON للأيام، IN للفترات الطويلة (الشهور والفصول والسنوات).'],
  },
  {
    id: 'questions',
    titleEn: 'Question Words & Forming Questions',
    titleAr: 'أدوات الاستفهام وتكوين السؤال',
    gradeHint: 'Primary 3–Prep 3 · المنهج المصري',
    summaryAr: 'يتكوّن السؤال من أداة الاستفهام + الفعل المساعد + الفاعل + الفعل الأساسي، ويُختم بعلامة استفهام.',
    summaryEn: 'Question formula: Wh-Word + Helping Verb + Subject + Main Verb?',
    visualType: 'questions',
    formula: 'Wh-Word + (am/is/are/do/does/did/can) + Subject + Verb...?',
    keyMarkers: ['What', 'Where', 'When', 'Who', 'Why', 'How', 'How many / How much'],
    rows: [
      { col1: 'What / Which', col2: 'ما / ماذا / أيّ (للأشياء والاختيار)', example: 'What is your favorite subject?', ar: 'ما هي مادتك المفضلة؟' },
      { col1: 'Where / When', col2: 'أين (للمكان) / متى (للزمان)', example: 'Where do you live? — In Cairo.', ar: 'أين تعيش؟ — في القاهرة.' },
      { col1: 'Who / Why', col2: 'مَن (للعاقل) / لماذا (للسبب → because)', example: 'Why are you happy?', ar: 'لماذا أنت سعيد؟' },
      { col1: 'How / How many / How old', col2: 'كيف / كم للعدد / كم العمر', example: 'How many books do you have?', ar: 'كم عدد الكتب التي لديك؟' },
    ],
    tipsAr: ['سؤال Why نُجيب عليه غالباً بـ Because (لأن) أو to + المصدر (لكي).'],
  },
  {
    id: 'plural_count',
    titleEn: 'Singular, Plural & Countable Nouns',
    titleAr: 'المفرد والجمع والمعدود وغير المعدود',
    gradeHint: 'Primary 1–6 · المنهج المصري',
    summaryAr: 'الاسم المفرد يسبقه a/an، والجمع يُضاف له s/es/ies أو يتغيّر شكله في الجمع الشاذ، ومع الجمع نستخدم some/any.',
    summaryEn: 'Use a/an for singular countable nouns; add -s/-es/-ies or irregular forms for plurals.',
    visualType: 'plural_count',
    formula: 'a + consonant  |  an + (a, e, i, o, u)  |  some (إثبات) / any (نفي وسؤال)',
    keyMarkers: ['a cat / an apple', 'box → boxes', 'baby → babies', 'child → children', 'some / any'],
    rows: [
      { col1: 'a / an (المفرد النكرة)', col2: 'an قبل صوت متحرك (a,e,i,o,u)', example: 'I ate an orange and a banana.', ar: 'أكلت برتقالة وموزة.' },
      { col1: 'Regular Plural (-s / -es / -ies)', col2: 'bus → buses · story → stories', example: 'There are three buses outside.', ar: 'توجد ثلاث حافلات بالخارج.' },
      { col1: 'Irregular Plural (جمع شاذ)', col2: 'child → children · foot → feet · tooth → teeth', example: 'Brush your teeth twice a day.', ar: 'نظّف أسنانك مرتين يومياً.' },
      { col1: 'some / any', col2: 'some في الجملة المثبتة · any في النفي والسؤال', example: 'Is there any milk in the fridge?', ar: 'هل يوجد أي حليب في الثلاجة؟' },
    ],
    tipsAr: ['الأسماء غير المعدودة مثل water, milk, rice, bread تُعامل معاملة المفرد ولا تأخذ s ولا a/an.'],
  },
];

export const SENTENCE_BUILDER_CHALLENGES: SentenceBuilderChallenge[] = [
  {
    id: 'sb1', topicId: 'present_tenses',
    promptAr: 'كوّن جملة في المضارع البسيط: «هو يذهب إلى المدرسة كل يوم»',
    targetWords: ['He', 'goes', 'to', 'school', 'every', 'day.'],
    hintAr: 'ابدأ بالفاعل He ثم الفعل مضافاً له es.',
    ruleExplanationAr: 'مع الضمير He في المضارع البسيط نضيف للفعل go حرفي es ليصبح goes.',
  },
  {
    id: 'sb2', topicId: 'present_tenses',
    promptAr: 'كوّن جملة في المضارع المستمر: «هم يقرؤون كتباً الآن»',
    targetWords: ['They', 'are', 'reading', 'books', 'now.'],
    hintAr: 'فاعل جمع + are + فعل ينتهي بـ ing.',
    ruleExplanationAr: 'وجود كلمة now يدل على المضارع المستمر: They + are + reading.',
  },
  {
    id: 'sb3', topicId: 'past_simple',
    promptAr: 'كوّن جملة في الماضي البسيط: «نحن زرنا الأهرامات أمس»',
    targetWords: ['We', 'visited', 'the', 'Pyramids', 'yesterday.'],
    hintAr: 'استخدم الصيغة الماضية visited وضع yesterday في النهاية.',
    ruleExplanationAr: 'الفعل المنتظم visit يُضاف له ed للدلالة على الماضي مع yesterday.',
  },
  {
    id: 'sb4', topicId: 'prepositions',
    promptAr: 'كوّن جملة تصف المكان: «القطة تنام تحت المنضدة»',
    targetWords: ['The', 'cat', 'is', 'sleeping', 'under', 'the', 'table.'],
    hintAr: 'الفاعل المفرد The cat يأخذ is ثم حرف الجر under.',
    ruleExplanationAr: 'under يعني تحت، ويأتي قبل المكان الذي تحت الشيء.',
  },
  {
    id: 'sb5', topicId: 'questions',
    promptAr: 'كوّن سؤالاً صحيحاً: «أين تعيش؟»',
    targetWords: ['Where', 'do', 'you', 'live?'],
    hintAr: 'أداة الاستفهام Where ثم الفعل المساعد do.',
    ruleExplanationAr: 'ترتيب السؤال: أداة الاستفهام (Where) + الفعل المساعد (do) + الفاعل (you) + المصدر (live).',
  },
  {
    id: 'sb6', topicId: 'adj_adv',
    promptAr: 'كوّن جملة مقارنة: «الفيل أكبر من الأسد»',
    targetWords: ['The', 'elephant', 'is', 'bigger', 'than', 'the', 'lion.'],
    hintAr: 'الصفة القصيرة bigger يتبعها دائماً than.',
    ruleExplanationAr: 'في المقارنة بين اثنين بالصفة القصيرة نستخدم: adj + er + than.',
  },
  {
    id: 'sb7', topicId: 'be_do_have',
    promptAr: 'كوّن جملة ملكية: «سارة لديها حقيبة حمراء»',
    targetWords: ['Sara', 'has', 'a', 'red', 'bag.'],
    hintAr: 'الفاعل المفرد المؤنث يأخذ has والصفة تسبق الاسم.',
    ruleExplanationAr: 'مع الاسم المفرد نستخدم has، وفي الإنجليزية تأتي الصفة (red) قبل الموصوف (bag).',
  },
  {
    id: 'sb8', topicId: 'pronouns',
    promptAr: 'كوّن جملة بالضمائر: «هم ينظفون فصلهم كل صباح»',
    targetWords: ['They', 'clean', 'their', 'classroom', 'every', 'morning.'],
    hintAr: 'الفاعل They يقابله ضمير الملكية their.',
    ruleExplanationAr: 'ضمير الفاعل They يأتي في أول الجملة، وصفة الملكية المناسبة له قبل الاسم هي their.',
  },
  {
    id: 'sb9', topicId: 'plural_count',
    promptAr: 'كوّن جملة بالجمع والمفرد: «توجد ثلاث تفاحات في السلة»',
    targetWords: ['There', 'are', 'three', 'apples', 'in', 'the', 'basket.'],
    hintAr: 'مع الجمع نستخدم There are ونضيف s لكلمة apple.',
    ruleExplanationAr: 'There are تُستخدم مع الأسماء المعدودة الجمع مثل three apples.',
  },
  {
    id: 'sb10', topicId: 'be_do_have',
    promptAr: 'كوّن جملة منفية: «نحن لا نلعب في الشارع»',
    targetWords: ['We', "don't", 'play', 'in', 'the', 'street.'],
    hintAr: 'لنفي المضارع مع We نستخدم don\'t ثم الفعل في المصدر.',
    ruleExplanationAr: 'بعد don\'t / doesn\'t نضع الفعل في المصدر بدون أي إضافات.',
  },
  {
    id: 'sb11', topicId: 'past_simple',
    promptAr: 'كوّن سؤالاً في الماضي: «هل شربت الحليب أمس؟»',
    targetWords: ['Did', 'you', 'drink', 'milk', 'yesterday?'],
    hintAr: 'ابدأ بـ Did ثم الفاعل ثم الفعل في المصدر drink.',
    ruleExplanationAr: 'السؤال في الماضي البسيط يبدأ بـ Did ويعود الفعل بعدها إلى المصدر (drink).',
  },
  {
    id: 'sb12', topicId: 'adj_adv',
    promptAr: 'كوّن جملة تفضيل: «النيل هو أطول نهر في العالم»',
    targetWords: ['The', 'Nile', 'is', 'the', 'longest', 'river.'],
    hintAr: 'في التفضيل نضع the ثم الصفة مع est.',
    ruleExplanationAr: 'صيغة التفضيل للصفات القصيرة هي: the + adjective + est.',
  },
  {
    id: 'sb13', topicId: 'prepositions',
    promptAr: 'كوّن جملة بظرف الزمان: «نحن نذهب إلى الإسكندرية في الصيف»',
    targetWords: ['We', 'travel', 'to', 'Alexandria', 'in', 'summer.'],
    hintAr: 'قبل فصول السنة نستخدم حرف الجر in.',
    ruleExplanationAr: 'فصول السنة والشهور والسنوات تسبقها أداة الجر in.',
  },
  {
    id: 'sb14', topicId: 'questions',
    promptAr: 'كوّن سؤالاً عن العدد: «كم عدد الكتب في حقيبتك؟»',
    targetWords: ['How', 'many', 'books', 'are', 'in', 'your', 'bag?'],
    hintAr: 'للسؤال عن العدد نستخدم How many متبوعة باسم جمع.',
    ruleExplanationAr: 'بعد How many يأتي اسم جمع معدود مباشرة (books) ثم الفعل المساعد.',
  },
];

export const GRAMMAR_QUIZ_QUESTIONS: GrammarQuizQuestion[] = [
  {
    id: 'gq1', topicId: 'present_tenses',
    question: 'Look! The boys ___ football in the playground now.',
    arPrompt: 'اختر الزمن الصحيح لوجود كلمة Look! و now:',
    options: ['play', 'plays', 'are playing', 'played'],
    correctIndex: 2,
    explanationAr: 'كلمة Look! و now تدلان على حدث يقع الآن، والفاعل جمع (boys) لذلك نستخدم are playing.',
  },
  {
    id: 'gq2', topicId: 'be_do_have',
    question: '___ your brother like bananas?',
    arPrompt: 'اختر الفعل المساعد المناسب للفاعل المفرد (your brother):',
    options: ['Do', 'Does', 'Is', 'Are'],
    correctIndex: 1,
    explanationAr: 'الفاعل your brother مفرد غائب (بمعنى He) ويوجد فعل أساسي في المصدر (like)، لذا نسأل بـ Does.',
  },
  {
    id: 'gq3', topicId: 'past_simple',
    question: 'She ___ to Alexandria last summer.',
    arPrompt: 'اختر الفعل الماضي الصحيح لوجود last summer:',
    options: ['go', 'goes', 'went', 'going'],
    correctIndex: 2,
    explanationAr: 'last summer تدل على الماضي البسيط، والماضي غير المنتظم من go هو went.',
  },
  {
    id: 'gq4', topicId: 'prepositions',
    question: 'Our English lesson starts ___ 9 o\'clock.',
    arPrompt: 'اختر حرف الجر المناسب قبل الساعة المحددة:',
    options: ['in', 'on', 'at', 'under'],
    correctIndex: 2,
    explanationAr: 'نستخدم حرف الجر at دائماً قبل الساعات المحددة مثل at 9 o\'clock.',
  },
  {
    id: 'gq5', topicId: 'plural_count',
    question: 'I saw an ___ and two ___ at the zoo.',
    arPrompt: 'اختر المفرد والجمع الشاذ الصحيحين:',
    options: ['elephant / mice', 'elephants / mouse', 'elephant / mouses', 'lion / mice'],
    correctIndex: 0,
    explanationAr: 'بعد an يأتي مفرد يبدأ بصوت متحرك (elephant)، وجمع mouse الشاذ هو mice.',
  },
  {
    id: 'gq6', topicId: 'adj_adv',
    question: 'The Nile is ___ river in the world.',
    arPrompt: 'اختر صيغة التفضيل (الأطول في العالم):',
    options: ['longer', 'the longer', 'the longest', 'longest than'],
    correctIndex: 2,
    explanationAr: 'عند تفضيل واحد على الجميع نستخدم the + الصفة + est فتصبح the longest.',
  },
  {
    id: 'gq7', topicId: 'questions',
    question: '___ do you go to school? — By bus.',
    arPrompt: 'اختر أداة الاستفهام المناسبة لوسيلة المواصلات:',
    options: ['Who', 'Where', 'How', 'When'],
    correctIndex: 2,
    explanationAr: 'نسأل عن وسيلة المواصلات (By bus) بأداة الاستفهام How (كيف).',
  },
  {
    id: 'gq8', topicId: 'pronouns',
    question: 'This is Mona. ___ favorite color is green.',
    arPrompt: 'اختر صفة الملكية المناسبة للمفرد المؤنث (Mona):',
    options: ['His', 'Her', 'Their', 'My'],
    correctIndex: 1,
    explanationAr: 'منى مفرد مؤنث (She)، وصفة الملكية التي تعود عليها هي Her.',
  },
  {
    id: 'gq9', topicId: 'pronouns',
    question: 'The cat is cute. ___ tail is soft and white.',
    arPrompt: 'اختر صفة الملكية لغير العاقل المفرد (The cat):',
    options: ['His', 'Her', 'Its', 'Our'],
    correctIndex: 2,
    explanationAr: 'لغير العاقل المفرد نستخدم ضمير الفاعل It وصفة الملكية Its (بدون فاصلة عليا).',
  },
  {
    id: 'gq10', topicId: 'be_do_have',
    question: 'Omar ___ got a new blue bicycle, and he rides it daily.',
    arPrompt: 'اختر الصيغة الصحيحة للملكية مع المفرد (Omar):',
    options: ['have', 'has', 'are', 'do'],
    correctIndex: 1,
    explanationAr: 'مع الاسم المفرد (Omar = He) نستخدم has في الإثبات.',
  },
  {
    id: 'gq11', topicId: 'present_tenses',
    question: 'My mother always ___ fresh bread in the morning.',
    arPrompt: 'اختر الفعل الصحيح في المضارع البسيط مع (always):',
    options: ['make', 'makes', 'is making', 'made'],
    correctIndex: 1,
    explanationAr: 'كلمة always تدل على العادة المتكررة (مضارع بسيط)، ومع الفاعل المفرد My mother نضيف s للفعل.',
  },
  {
    id: 'gq12', topicId: 'past_simple',
    question: 'They didn\'t ___ TV yesterday evening.',
    arPrompt: 'انتبه لقاعدة الفعل بعد didn\'t في الماضي البسيط:',
    options: ['watched', 'watches', 'watching', 'watch'],
    correctIndex: 3,
    explanationAr: 'بعد didn\'t يعود الفعل دائماً إلى المصدر بدون أي إضافات: watch.',
  },
  {
    id: 'gq13', topicId: 'adj_adv',
    question: 'Salma speaks English very ___ because she practices daily.',
    arPrompt: 'اختر الظرف (Adverb) المناسب لوصف طريقة التحدث:',
    options: ['good', 'well', 'better', 'best'],
    correctIndex: 1,
    explanationAr: 'نصف الفعل (speaks) بالظرف، والظرف غير المنتظم من الصفة good هو well.',
  },
  {
    id: 'gq14', topicId: 'prepositions',
    question: 'We never go to school ___ Fridays.',
    arPrompt: 'اختر حرف الجر المستخدم قبل أيام الأسبوع:',
    options: ['at', 'in', 'on', 'between'],
    correctIndex: 2,
    explanationAr: 'نستخدم حرف الجر on قبل أيام الأسبوع مثل on Friday / on Mondays.',
  },
  {
    id: 'gq15', topicId: 'questions',
    question: '___ do you want to be a doctor? — Because I want to help sick people.',
    arPrompt: 'اختر أداة الاستفهام المناسبة للسؤال عن السبب (Because):',
    options: ['Where', 'Why', 'Who', 'Which'],
    correctIndex: 1,
    explanationAr: 'عندما تبدأ الإجابة بـ Because فالسؤال يبدأ بأداة الاستفهام Why (لماذا).',
  },
  {
    id: 'gq16', topicId: 'plural_count',
    question: 'Would you like ___ water? — Yes, please.',
    arPrompt: 'اختر الكلمة الصحيحة في العرض والطلب المهذب:',
    options: ['any', 'a', 'some', 'many'],
    correctIndex: 2,
    explanationAr: 'نستخدم some في الجمل المثبتة وكذلك في أسئلة العرض والطلب المهذب مثل Would you like some...?',
  },
];

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 'greetings',
    titleEn: 'Greetings & Introductions',
    titleAr: 'التحية والتعارف',
    levelAr: 'ابتدائي وإعدادي',
    icon: '👋',
    settingEn: 'School Yard · First Day',
    keyExpressions: [
      { en: 'What is your name?', ar: 'ما اسمك؟' },
      { en: 'Nice to meet you!', ar: 'سُررت بلقائك!' },
      { en: 'I am in Primary Four.', ar: 'أنا في الصف الرابع الابتدائي.' },
    ],
    fillBlank: {
      promptEn: 'A: My name is Adam. ___ to meet you!',
      arHint: 'عبارة التحية عند التعارف للمرة الأولى:',
      options: ['Nice', 'Bad', 'Cold', 'Heavy'],
      correctIndex: 0,
      explanationAr: 'نستخدم "Nice to meet you" للتعبير عن السعادة بالتعرف على شخص جديد.',
    },
    lines: [
      { speaker: 'A', roleEn: 'Adam', roleAr: 'آدم', text: 'Good morning! My name is Adam. What is your name?', ar: 'صباح الخير! اسمي آدم. ما اسمك؟' },
      { speaker: 'B', roleEn: 'Salma', roleAr: 'سلمى', text: 'Good morning, Adam! I am Salma. Nice to meet you.', ar: 'صباح الخير يا آدم! أنا سلمى. سررت بلقائك.' },
      { speaker: 'A', roleEn: 'Adam', roleAr: 'آدم', text: 'Nice to meet you too! How old are you?', ar: 'وأنا أيضاً سررت بلقائك! كم عمرك؟' },
      { speaker: 'B', roleEn: 'Salma', roleAr: 'سلمى', text: 'I am ten years old, and I am in Primary Four.', ar: 'عمري عشر سنوات، وأنا في الصف الرابع الابتدائي.' },
      { speaker: 'A', roleEn: 'Adam', roleAr: 'آدم', text: 'Great! Let us go to our classroom together.', ar: 'رائع! هيا نذهب إلى فصلنا معاً.' },
    ],
  },
  {
    id: 'classroom',
    titleEn: 'In the Classroom',
    titleAr: 'في الفصل الدراسي',
    levelAr: 'ابتدائي',
    icon: '🏫',
    settingEn: 'English Period · Classroom',
    keyExpressions: [
      { en: 'Open your books to page...', ar: 'افتحوا كتبكم على صفحة...' },
      { en: 'May I borrow a pencil?', ar: 'هل يمكنني استعارة قلم؟' },
      { en: 'Here you are.', ar: 'تفضل.' },
    ],
    fillBlank: {
      promptEn: 'Student: Excuse me, Teacher. May I ___ a pencil?',
      arHint: 'أطلب استعارة قلم بأدب:',
      options: ['borrow', 'sleep', 'eat', 'drive'],
      correctIndex: 0,
      explanationAr: 'الفعل borrow يعني يستعير شيئاً ويعيده بعد الاستخدام.',
    },
    lines: [
      { speaker: 'A', roleEn: 'Teacher', roleAr: 'المعلمة', text: 'Good morning, everyone! Open your books to page ten, please.', ar: 'صباح الخير جميعاً! افتحوا كتبكم على صفحة عشرة من فضلكم.' },
      { speaker: 'B', roleEn: 'Youssef', roleAr: 'يوسف', text: 'Excuse me, Teacher. May I borrow a pencil?', ar: 'معذرة يا معلمتي. هل يمكنني استعارة قلم رصاص؟' },
      { speaker: 'A', roleEn: 'Teacher', roleAr: 'المعلمة', text: 'Yes, of course. Here you are.', ar: 'نعم، بالطبع. تفضل.' },
      { speaker: 'B', roleEn: 'Youssef', roleAr: 'يوسف', text: 'Thank you very much! Can I read the first sentence?', ar: 'شكراً جزيلاً! هل يمكنني قراءة الجملة الأولى؟' },
      { speaker: 'A', roleEn: 'Teacher', roleAr: 'المعلمة', text: 'Sure, Youssef! Speak clearly, please.', ar: 'بالتأكيد يا يوسف! اقرأ بوضوح من فضلك.' },
    ],
  },
  {
    id: 'at_home',
    titleEn: 'At Home with Family',
    titleAr: 'في المنزل مع العائلة',
    levelAr: 'ابتدائي',
    icon: '🏠',
    settingEn: 'Living Room · Afternoon',
    keyExpressions: [
      { en: 'Welcome home!', ar: 'أهلاً بك في المنزل!' },
      { en: 'How was your day?', ar: 'كيف كان يومك؟' },
      { en: 'I will do my homework.', ar: 'سأؤدي واجبي المنزلي.' },
    ],
    fillBlank: {
      promptEn: 'Hala: After lunch, I will ___ my homework.',
      arHint: 'الفعل المناسب مع كلمة homework هو:',
      options: ['do', 'eat', 'drink', 'fly'],
      correctIndex: 0,
      explanationAr: 'نقول دائماً do homework (يؤدي الواجب المنزلي).',
    },
    lines: [
      { speaker: 'A', roleEn: 'Mom', roleAr: 'الأم', text: 'Welcome home, Hala! How was your day at school?', ar: 'أهلاً بكِ في المنزل يا هالة! كيف كان يومكِ في المدرسة؟' },
      { speaker: 'B', roleEn: 'Hala', roleAr: 'هالة', text: 'It was wonderful, Mom! We learned five new English words.', ar: 'كان رائعاً يا أمي! تعلمنا خمس كلمات إنجليزية جديدة.' },
      { speaker: 'A', roleEn: 'Mom', roleAr: 'الأم', text: 'Well done! Wash your hands before lunch.', ar: 'أحسنتِ! اغسلي يديكِ قبل الغداء.' },
      { speaker: 'B', roleEn: 'Hala', roleAr: 'هالة', text: 'Okay, Mom. After lunch I will do my homework.', ar: 'حسناً يا أمي. وبعد الغداء سأؤدي واجبي المنزلي.' },
    ],
  },
  {
    id: 'shopping',
    titleEn: 'Shopping at the Market',
    titleAr: 'التسوق في المتجر',
    levelAr: 'ابتدائي وإعدادي',
    icon: '🛍️',
    settingEn: 'Stationery & Fruit Shop',
    keyExpressions: [
      { en: 'How can I help you?', ar: 'كيف يمكنني مساعدتك؟' },
      { en: 'I would like...', ar: 'أودّ / أريد...' },
      { en: 'How much are they?', ar: 'كم ثمنهم؟' },
    ],
    fillBlank: {
      promptEn: 'Customer: ___ much are these notebooks?',
      arHint: 'للسؤال عن السعر نستخدم:',
      options: ['How', 'Who', 'Where', 'When'],
      correctIndex: 0,
      explanationAr: 'للسؤال عن الثمن أو السعر نستخدم How much.',
    },
    lines: [
      { speaker: 'A', roleEn: 'Shopkeeper', roleAr: 'البائع', text: 'Hello! How can I help you today?', ar: 'أهلاً بك! كيف يمكنني مساعدتك اليوم؟' },
      { speaker: 'B', roleEn: 'Karim', roleAr: 'كريم', text: 'I would like two notebooks and a blue pen, please.', ar: 'أود شراء كراستين وقلم أزرق من فضلك.' },
      { speaker: 'A', roleEn: 'Shopkeeper', roleAr: 'البائع', text: 'Here you go. Anything else?', ar: 'تفضل. هل تريد أي شيء آخر؟' },
      { speaker: 'B', roleEn: 'Karim', roleAr: 'كريم', text: 'No, thank you. How much are they?', ar: 'لا، شكراً لك. كم ثمنهم؟' },
      { speaker: 'A', roleEn: 'Shopkeeper', roleAr: 'البائع', text: 'They are forty Egyptian pounds.', ar: 'ثمنهم أربعون جنيهاً مصرياً.' },
    ],
  },
  {
    id: 'food_restaurant',
    titleEn: 'Food & Restaurant',
    titleAr: 'الطعام والمطعم',
    levelAr: 'ابتدائي وإعدادي',
    icon: '🍽️',
    settingEn: 'Family Restaurant',
    keyExpressions: [
      { en: 'What would you like to eat?', ar: 'ماذا تود أن تأكل؟' },
      { en: 'Something to drink?', ar: 'شيء للشرب؟' },
      { en: 'Fresh orange juice, please.', ar: 'عصير برتقال طازج من فضلك.' },
    ],
    fillBlank: {
      promptEn: 'Waiter: Would you like something to ___? — Yes, mango juice!',
      arHint: 'السؤال عن المشروب يكون بالفعل:',
      options: ['drink', 'write', 'wear', 'read'],
      correctIndex: 0,
      explanationAr: 'مع العصير والماء نستخدم الفعل drink (يشرب).',
    },
    lines: [
      { speaker: 'A', roleEn: 'Waiter', roleAr: 'النادل', text: 'Good afternoon! What would you like to eat?', ar: 'مساء الخير! ماذا تحب أن تأكل؟' },
      { speaker: 'B', roleEn: 'Nour', roleAr: 'نور', text: 'I would like grilled chicken with rice and salad, please.', ar: 'أريد دجاجاً مشوياً مع أرز وسلطة من فضلك.' },
      { speaker: 'A', roleEn: 'Waiter', roleAr: 'النادل', text: 'Would you like something to drink?', ar: 'هل تود شيئاً للشرب؟' },
      { speaker: 'B', roleEn: 'Nour', roleAr: 'نور', text: 'Yes, fresh orange juice and a bottle of water, please.', ar: 'نعم، عصير برتقال طازج وزجاجة ماء من فضلك.' },
      { speaker: 'A', roleEn: 'Waiter', roleAr: 'النادل', text: 'Your healthy meal will be ready in ten minutes!', ar: 'ستكون وجبتك الصحية جاهزة خلال عشر دقائق!' },
    ],
  },
  {
    id: 'time_routine',
    titleEn: 'Asking the Time',
    titleAr: 'السؤال عن الوقت والروتين',
    levelAr: 'ابتدائي وإعدادي',
    icon: '⏰',
    settingEn: 'Morning Routine',
    keyExpressions: [
      { en: 'What time is it now?', ar: 'كم الساعة الآن؟' },
      { en: 'It is half past seven.', ar: 'إنها السابعة والنصف.' },
      { en: 'At eight o\'clock sharp.', ar: 'في الثامنة تماماً.' },
    ],
    fillBlank: {
      promptEn: 'Tarek: Excuse me, what ___ is it now?',
      arHint: 'نسأل عن الساعة بكلمة:',
      options: ['time', 'color', 'animal', 'book'],
      correctIndex: 0,
      explanationAr: 'الصيغة الصحيحة للسؤال عن الساعة هي: What time is it?',
    },
    lines: [
      { speaker: 'A', roleEn: 'Tarek', roleAr: 'طارق', text: 'Excuse me, what time is it now?', ar: 'معذرة، كم الساعة الآن؟' },
      { speaker: 'B', roleEn: 'Mariam', roleAr: 'مريم', text: 'It is half past seven. The school bus comes at seven forty-five.', ar: 'إنها السابعة والنصف. حافلة المدرسة تأتي في السابعة وخمس وأربعين دقيقة.' },
      { speaker: 'A', roleEn: 'Tarek', roleAr: 'طارق', text: 'Oh, what time does our first class start?', ar: 'آه، في أي وقت تبدأ حصتنا الأولى؟' },
      { speaker: 'B', roleEn: 'Mariam', roleAr: 'مريم', text: 'It starts at eight o\'clock sharp. Let us hurry!', ar: 'تبدأ في الثامنة تماماً. هيا نسرع!' },
    ],
  },
  {
    id: 'asking_help',
    titleEn: 'Asking for Help & Directions',
    titleAr: 'طلب المساعدة والاتجاهات',
    levelAr: 'ابتدائي وإعدادي',
    icon: '🧭',
    settingEn: 'City Street · Near Library',
    keyExpressions: [
      { en: 'Could you help me, please?', ar: 'هل يمكنك مساعدتي من فضلك؟' },
      { en: 'Go straight ahead.', ar: 'امشِ للأمام مباشرة.' },
      { en: 'Turn right / Turn left.', ar: 'انعطف يميناً / يساراً.' },
    ],
    fillBlank: {
      promptEn: 'Hossam: Go straight ahead, then ___ right at the traffic light.',
      arHint: 'للتعبير عن الانعطاف نحو اليمين نستخدم:',
      options: ['turn', 'jump', 'cook', 'sing'],
      correctIndex: 0,
      explanationAr: 'في وصف الاتجاهات نستخدم turn right (انعطف يميناً) و turn left (انعطف يساراً).',
    },
    lines: [
      { speaker: 'A', roleEn: 'Visitor', roleAr: 'زائر', text: 'Excuse me, could you help me, please? Where is the public library?', ar: 'معذرة، هل يمكنك مساعدتي من فضلك؟ أين تقع المكتبة العامة؟' },
      { speaker: 'B', roleEn: 'Hossam', roleAr: 'حسام', text: 'Sure! Go straight ahead, then turn right at the traffic light.', ar: 'بالتأكيد! امشِ للأمام مباشرة، ثم انعطف يميناً عند إشارة المرور.' },
      { speaker: 'A', roleEn: 'Visitor', roleAr: 'زائر', text: 'Is it far from here?', ar: 'هل هي بعيدة من هنا؟' },
      { speaker: 'B', roleEn: 'Hossam', roleAr: 'حسام', text: 'No, it is only a five-minute walk, next to the museum.', ar: 'لا، إنها على بُعد خمس دقائق سيراً، بجانب المتحف.' },
      { speaker: 'A', roleEn: 'Visitor', roleAr: 'زائر', text: 'Thank you so much for your help!', ar: 'شكراً جزيلاً على مساعدتك!' },
    ],
  },
  {
    id: 'at_doctor',
    titleEn: 'At the Doctor (Health)',
    titleAr: 'في العيادة والصحة',
    levelAr: 'ابتدائي وإعدادي',
    icon: '🩺',
    settingEn: 'School Clinic',
    keyExpressions: [
      { en: 'What is the matter?', ar: 'ما الأمر / ممَّ تشتكي؟' },
      { en: 'I have a sore throat.', ar: 'لديّ التهاب في الحلق.' },
      { en: 'Get well soon!', ar: 'أتمنى لك الشفاء العاجل!' },
    ],
    fillBlank: {
      promptEn: 'Doctor: What is the ___? — I have a headache.',
      arHint: 'يسأل الطبيب المريض عن شكواه بـ:',
      options: ['matter', 'weather', 'planet', 'pencil'],
      correctIndex: 0,
      explanationAr: 'السؤال الشهير عند الاطمئنان على شخص متعب هو: What is the matter?',
    },
    lines: [
      { speaker: 'A', roleEn: 'Doctor', roleAr: 'الطبيبة', text: 'Hello, Rami. What is the matter with you today?', ar: 'أهلاً يا رامي. ممَّ تشتكي اليوم؟' },
      { speaker: 'B', roleEn: 'Rami', roleAr: 'رامي', text: 'I feel tired and I have a sore throat, Doctor.', ar: 'أشعر بالتعب ولديّ ألم في الحلق يا دكتورة.' },
      { speaker: 'A', roleEn: 'Doctor', roleAr: 'الطبيبة', text: 'Do not worry. Drink warm water with honey and get enough rest.', ar: 'لا تقلق. اشرب ماءً دافئاً بالعسل واحصل على قسط كافٍ من الراحة.' },
      { speaker: 'B', roleEn: 'Rami', roleAr: 'رامي', text: 'Thank you, Doctor. I will follow your advice.', ar: 'شكراً لكِ يا دكتورة. سأتّبع نصيحتكِ.' },
    ],
  },
  {
    id: 'hobbies',
    titleEn: 'Hobbies & Weekend Plans',
    titleAr: 'الهوايات وعطلة نهاية الأسبوع',
    levelAr: 'ابتدائي وإعدادي',
    icon: '🎨',
    settingEn: 'Art & Sports Club',
    keyExpressions: [
      { en: 'What is your favorite hobby?', ar: 'ما هوايتك المفضلة؟' },
      { en: 'I enjoy drawing nature.', ar: 'أستمتع برسم الطبيعة.' },
      { en: 'That sounds fun!', ar: 'يبدو ذلك ممتعاً!' },
    ],
    fillBlank: {
      promptEn: 'Farida: I enjoy ___ pictures of animals in my free time.',
      arHint: 'بعد الفعل enjoy نستخدم الفعل مضافاً له ing:',
      options: ['drawing', 'draw', 'draws', 'drew'],
      correctIndex: 0,
      explanationAr: 'الفعل enjoy يتبعه دائماً اسم أو فعل مضاف له -ing مثل enjoy drawing.',
    },
    lines: [
      { speaker: 'A', roleEn: 'Ziad', roleAr: 'زياد', text: 'What do you usually do on Fridays, Farida?', ar: 'ماذا تفعلين عادةً أيام الجمعة يا فريدة؟' },
      { speaker: 'B', roleEn: 'Farida', roleAr: 'فريدة', text: 'I enjoy drawing colorful pictures and reading short stories.', ar: 'أستمتع برسم الصور الملونة وقراءة القصص القصيرة.' },
      { speaker: 'A', roleEn: 'Ziad', roleAr: 'زياد', text: 'That sounds fun! My favorite hobby is playing football with my cousins.', ar: 'يبدو ذلك ممتعاً! هوايتي المفضلة لعب كرة القدم مع أولاد عمي.' },
      { speaker: 'B', roleEn: 'Farida', roleAr: 'فريدة', text: 'Awesome! Hobbies make our weekend active and happy.', ar: 'رائع! الهوايات تجعل عطلتنا نشيطة وسعيدة.' },
    ],
  },
  {
    id: 'egypt_landmarks',
    titleEn: 'Visiting Egyptian Landmarks',
    titleAr: 'زيارة المعالم السياحية بمصر',
    levelAr: 'ابتدائي وإعدادي',
    icon: '🏛️',
    settingEn: 'Giza & Cairo Tour',
    keyExpressions: [
      { en: 'Welcome to Egypt!', ar: 'مرحباً بكم في مصر!' },
      { en: 'Have you visited the Pyramids?', ar: 'هل زرتَ الأهرامات؟' },
      { en: 'History comes alive here.', ar: 'التاريخ ينبض بالحياة هنا.' },
    ],
    fillBlank: {
      promptEn: 'Guide: The ancient Egyptians ___ the Pyramids thousands of years ago.',
      arHint: 'فعل ماضٍ يعني "بنوا":',
      options: ['built', 'build', 'builds', 'building'],
      correctIndex: 0,
      explanationAr: 'كلمة ago تدل على الماضي البسيط، والماضي من build هو built.',
    },
    lines: [
      { speaker: 'A', roleEn: 'Guide', roleAr: 'المرشد', text: 'Welcome to Giza! Today we will see the Great Pyramids and the Sphinx.', ar: 'مرحباً بكم في الجيزة! سنرى اليوم الأهرامات العظيمة وأبو الهول.' },
      { speaker: 'B', roleEn: 'Tourist', roleAr: 'السائحة', text: 'They look amazing! How old are the Pyramids?', ar: 'إنها تبدو مدهشة! كم عمر الأهرامات؟' },
      { speaker: 'A', roleEn: 'Guide', roleAr: 'المرشد', text: 'Ancient Egyptians built them over four thousand five hundred years ago.', ar: 'بناها المصريون القدماء منذ أكثر من أربعة آلاف وخمسمئة عام.' },
      { speaker: 'B', roleEn: 'Tourist', roleAr: 'السائحة', text: 'Egypt has a truly wonderful history and kind people!', ar: 'تمتلك مصر تاريخاً رائعاً حقاً وشعباً طيباً!' },
    ],
  },
];

export const KIDS_VOCAB_CATEGORIES: KidsVocabCategory[] = [
  {
    id: 'colors', titleEn: 'Colors', titleAr: 'الألوان', icon: '🎨', accent: '#EC4899',
    items: [
      { word: 'Red', phonetic: '/red/', ar: 'أحمر', icon: '🔴', colorHex: '#EF4444', example: 'The apple is red.', exampleAr: 'التفاحة حمراء.' },
      { word: 'Blue', phonetic: '/bluː/', ar: 'أزرق', icon: '🔵', colorHex: '#3B82F6', example: 'The sky is blue.', exampleAr: 'السماء زرقاء.' },
      { word: 'Green', phonetic: '/ɡriːn/', ar: 'أخضر', icon: '🟢', colorHex: '#10B981', example: 'Leaves are green.', exampleAr: 'الأوراق خضراء.' },
      { word: 'Yellow', phonetic: '/ˈjel.əʊ/', ar: 'أصفر', icon: '🟡', colorHex: '#F59E0B', example: 'The sun is yellow.', exampleAr: 'الشمس صفراء.' },
      { word: 'Orange', phonetic: '/ˈɒr.ɪndʒ/', ar: 'برتقالي', icon: '🟠', colorHex: '#F97316', example: 'I have an orange ball.', exampleAr: 'لديّ كرة برتقالية.' },
      { word: 'Purple', phonetic: '/ˈpɜː.pəl/', ar: 'بنفسجي', icon: '🟣', colorHex: '#8B5CF6', example: 'She likes purple flowers.', exampleAr: 'هي تحب الزهور البنفسجية.' },
      { word: 'White', phonetic: '/waɪt/', ar: 'أبيض', icon: '⚪', colorHex: '#E2E8F0', example: 'Milk is white.', exampleAr: 'الحليب أبيض.' },
      { word: 'Black', phonetic: '/blæk/', ar: 'أسود', icon: '⚫', colorHex: '#1E293B', example: 'His shoes are black.', exampleAr: 'حذاؤه أسود.' },
    ],
  },
  {
    id: 'numbers', titleEn: 'Numbers', titleAr: 'الأرقام', icon: '🔢', accent: '#0284C7',
    items: [
      { word: 'One', phonetic: '/wʌn/', ar: 'واحد (١)', icon: '1️⃣', example: 'I have one nose.', exampleAr: 'لديّ أنف واحد.' },
      { word: 'Two', phonetic: '/tuː/', ar: 'اثنان (٢)', icon: '2️⃣', example: 'We have two eyes.', exampleAr: 'لدينا عينان.' },
      { word: 'Three', phonetic: '/θriː/', ar: 'ثلاثة (٣)', icon: '3️⃣', example: 'Three birds are singing.', exampleAr: 'ثلاثة عصافير تغني.' },
      { word: 'Four', phonetic: '/fɔːr/', ar: 'أربعة (٤)', icon: '4️⃣', example: 'A chair has four legs.', exampleAr: 'للكرسي أربعة أرجل.' },
      { word: 'Five', phonetic: '/faɪv/', ar: 'خمسة (٥)', icon: '5️⃣', example: 'I have five fingers.', exampleAr: 'لديّ خمسة أصابع.' },
      { word: 'Ten', phonetic: '/ten/', ar: 'عشرة (١٠)', icon: '🔟', example: 'Count from one to ten.', exampleAr: 'عُدّ من واحد إلى عشرة.' },
      { word: 'Twenty', phonetic: '/ˈtwen.ti/', ar: 'عشرون (٢٠)', icon: '2️⃣0️⃣', example: 'There are twenty students.', exampleAr: 'يوجد عشرون تلميذاً.' },
      { word: 'Hundred', phonetic: '/ˈhʌn.drəd/', ar: 'مئة (١٠٠)', icon: '💯', example: 'I got one hundred percent!', exampleAr: 'حصلت على مئة بالمئة!' },
    ],
  },
  {
    id: 'animals', titleEn: 'Animals', titleAr: 'الحيوانات', icon: '🦁', accent: '#D97706',
    items: [
      { word: 'Lion', phonetic: '/ˈlaɪ.ən/', ar: 'أسد', icon: '🦁', example: 'The lion is strong.', exampleAr: 'الأسد قوي.' },
      { word: 'Elephant', phonetic: '/ˈel.ɪ.fənt/', ar: 'فيل', icon: '🐘', example: 'The elephant has a long trunk.', exampleAr: 'للفيل خرطوم طويل.' },
      { word: 'Giraffe', phonetic: '/dʒɪˈrɑːf/', ar: 'زرافة', icon: '🦒', example: 'The giraffe eats leaves.', exampleAr: 'الزرافة تأكل أوراق الشجر.' },
      { word: 'Camel', phonetic: '/ˈkæm.əl/', ar: 'جمل', icon: '🐪', example: 'Camels live in the desert.', exampleAr: 'تعيش الجمال في الصحراء.' },
      { word: 'Rabbit', phonetic: '/ˈræb.ɪt/', ar: 'أرنب', icon: '🐰', example: 'The rabbit hops quickly.', exampleAr: 'يقفز الأرنب بسرعة.' },
      { word: 'Dolphin', phonetic: '/ˈdɒl.fɪn/', ar: 'دلفين', icon: '🐬', example: 'Dolphins swim in the sea.', exampleAr: 'تسبح الدلافين في البحر.' },
      { word: 'Butterfly', phonetic: '/ˈbʌt.ə.flaɪ/', ar: 'فراشة', icon: '🦋', example: 'Look at the colorful butterfly!', exampleAr: 'انظر إلى الفراشة الملونة!' },
      { word: 'Duck', phonetic: '/dʌk/', ar: 'بطة', icon: '🦆', example: 'The duck swims on the pond.', exampleAr: 'تسبح البطة في البركة.' },
    ],
  },
  {
    id: 'family', titleEn: 'Family', titleAr: 'العائلة', icon: '👨‍👩‍👧‍👦', accent: '#7C3AED',
    items: [
      { word: 'Father', phonetic: '/ˈfɑː.ðər/', ar: 'الأب', icon: '👨', example: 'My father goes to work early.', exampleAr: 'يذهب أبي إلى العمل مبكراً.' },
      { word: 'Mother', phonetic: '/ˈmʌð.ər/', ar: 'الأم', icon: '👩', example: 'My mother cooks healthy food.', exampleAr: 'تطبخ أمي طعاماً صحياً.' },
      { word: 'Brother', phonetic: '/ˈbrʌð.ər/', ar: 'الأخ', icon: '👦', example: 'My brother plays football.', exampleAr: 'يلعب أخي كرة القدم.' },
      { word: 'Sister', phonetic: '/ˈsɪs.tər/', ar: 'الأخت', icon: '👧', example: 'My sister helps me study.', exampleAr: 'تساعدني أختي في المذاكرة.' },
      { word: 'Grandfather', phonetic: '/ˈɡrænd.fɑː.ðər/', ar: 'الجد', icon: '👴', example: 'Grandfather tells nice stories.', exampleAr: 'يروي الجد قصصاً جميلة.' },
      { word: 'Grandmother', phonetic: '/ˈɡrænd.mʌð.ər/', ar: 'الجدة', icon: '👵', example: 'We visit grandmother on Friday.', exampleAr: 'نزور جدتنا يوم الجمعة.' },
      { word: 'Uncle', phonetic: '/ˈʌŋ.kəl/', ar: 'العم / الخال', icon: '🧑', example: 'My uncle lives in Mansoura.', exampleAr: 'يعيش عمي في المنصورة.' },
      { word: 'Cousin', phonetic: '/ˈkʌz.ən/', ar: 'ابن/ابنة العم أو الخال', icon: '🧒', example: 'My cousin is my best friend.', exampleAr: 'ابن عمي هو أفضل صديق لي.' },
    ],
  },
  {
    id: 'school', titleEn: 'School', titleAr: 'المدرسة', icon: '🏫', accent: '#059669',
    items: [
      { word: 'Teacher', phonetic: '/ˈtiː.tʃər/', ar: 'المعلم / المعلمة', icon: '👩‍🏫', example: 'Our teacher is very kind.', exampleAr: 'معلمتنا لطيفة جداً.' },
      { word: 'Classroom', phonetic: '/ˈklɑːs.ruːm/', ar: 'الفصل', icon: '🏫', example: 'Keep the classroom clean.', exampleAr: 'حافظ على نظافة الفصل.' },
      { word: 'Notebook', phonetic: '/ˈnəʊt.bʊk/', ar: 'كراسة / دفتر', icon: '📓', example: 'Write in your notebook.', exampleAr: 'اكتب في كراستك.' },
      { word: 'Pencil case', phonetic: '/ˈpen.səl keɪs/', ar: 'مقلمة', icon: '✏️', example: 'My pens are in the pencil case.', exampleAr: 'أقلامي في المقلمة.' },
      { word: 'Ruler', phonetic: '/ˈruː.lər/', ar: 'مسطرة', icon: '📏', example: 'Draw a line with a ruler.', exampleAr: 'ارسم خطاً بالمسطرة.' },
      { word: 'Eraser', phonetic: '/ɪˈreɪ.zər/', ar: 'ممحاة (أستيكة)', icon: '🧽', example: 'May I use your eraser?', exampleAr: 'هل يمكنني استخدام ممحاتك؟' },
      { word: 'Board', phonetic: '/bɔːrd/', ar: 'سبورة', icon: '🧑‍🏫', example: 'Look at the smart board.', exampleAr: 'انظر إلى السبورة الذكية.' },
      { word: 'Backpack', phonetic: '/ˈbæk.pæk/', ar: 'حقيبة مدرسية', icon: '🎒', example: 'Pack your backpack at night.', exampleAr: 'جهّز حقيبتك المدرسية ليلاً.' },
    ],
  },
  {
    id: 'food', titleEn: 'Food & Drinks', titleAr: 'الطعام والشراب', icon: '🍎', accent: '#EA580C',
    items: [
      { word: 'Bread', phonetic: '/bred/', ar: 'خبز', icon: '🍞', example: 'We eat fresh bread for breakfast.', exampleAr: 'نأكل خبزاً طازجاً في الإفطار.' },
      { word: 'Cheese', phonetic: '/tʃiːz/', ar: 'جبن', icon: '🧀', example: 'I like white cheese.', exampleAr: 'أحب الجبن الأبيض.' },
      { word: 'Banana', phonetic: '/bəˈnɑː.nə/', ar: 'موزة', icon: '🍌', example: 'Bananas are sweet and healthy.', exampleAr: 'الموز حلو وصحي.' },
      { word: 'Watermelon', phonetic: '/ˈwɔː.tə.mel.ən/', ar: 'بطيخ', icon: '🍉', example: 'Watermelon is juicy in summer.', exampleAr: 'البطيخ منعش في الصيف.' },
      { word: 'Chicken', phonetic: '/ˈtʃɪk.ɪn/', ar: 'دجاج', icon: '🍗', example: 'Mom cooks chicken and rice.', exampleAr: 'تطبخ أمي الدجاج والأرز.' },
      { word: 'Salad', phonetic: '/ˈsæl.əd/', ar: 'سلطة', icon: '🥗', example: 'Eat green salad every day.', exampleAr: 'تناول السلطة الخضراء كل يوم.' },
      { word: 'Milk', phonetic: '/mɪlk/', ar: 'حليب', icon: '🥛', example: 'Drink a glass of milk.', exampleAr: 'اشرب كوباً من الحليب.' },
      { word: 'Juice', phonetic: '/dʒuːs/', ar: 'عصير', icon: '🧃', example: 'Mango juice is delicious.', exampleAr: 'عصير المانجو لذيذ.' },
    ],
  },
  {
    id: 'body', titleEn: 'Body Parts', titleAr: 'أجزاء الجسم', icon: '🖐️', accent: '#0D9488',
    items: [
      { word: 'Head', phonetic: '/hed/', ar: 'رأس', icon: '🗣️', example: 'Nod your head.', exampleAr: 'أومئ برأسك.' },
      { word: 'Eyes', phonetic: '/aɪz/', ar: 'عينان', icon: '👀', example: 'We see with our eyes.', exampleAr: 'نرى بأعيننا.' },
      { word: 'Ears', phonetic: '/ɪərz/', ar: 'أذنان', icon: '👂', example: 'We listen with our ears.', exampleAr: 'نستمع بآذاننا.' },
      { word: 'Nose', phonetic: '/nəʊz/', ar: 'أنف', icon: '👃', example: 'We smell flowers with our nose.', exampleAr: 'نشم الأزهار بأنفنا.' },
      { word: 'Mouth', phonetic: '/maʊθ/', ar: 'فم', icon: '👄', example: 'Speak politely with your mouth.', exampleAr: 'تحدث بأدب بفمك.' },
      { word: 'Hands', phonetic: '/hændz/', ar: 'يدان', icon: '🙌', example: 'Wash your hands well.', exampleAr: 'اغسل يديك جيداً.' },
      { word: 'Feet', phonetic: '/fiːt/', ar: 'قدمان', icon: '🦶', example: 'We walk on our feet.', exampleAr: 'نمشي على أقدامنا.' },
      { word: 'Heart', phonetic: '/hɑːrt/', ar: 'قلب', icon: '❤️', example: 'Exercise keeps our heart strong.', exampleAr: 'الرياضة تحفظ قلبنا قوياً.' },
    ],
  },
  {
    id: 'clothes', titleEn: 'Clothes', titleAr: 'الملابس', icon: '👕', accent: '#2563EB',
    items: [
      { word: 'Shirt', phonetic: '/ʃɜːrt/', ar: 'قميص', icon: '👔', example: 'He wears a clean shirt.', exampleAr: 'يرتدي قميصاً نظيفاً.' },
      { word: 'T-shirt', phonetic: '/ˈtiː.ʃɜːrt/', ar: 'تي شيرت', icon: '👕', example: 'I like my green T-shirt.', exampleAr: 'أحب قميصي الرياضي الأخضر.' },
      { word: 'Dress', phonetic: '/dres/', ar: 'فستان', icon: '👗', example: 'Her dress is very pretty.', exampleAr: 'فستانها جميل جداً.' },
      { word: 'Shoes', phonetic: '/ʃuːz/', ar: 'حذاء', icon: '👟', example: 'Put on your sports shoes.', exampleAr: 'ارتدِ حذاءك الرياضي.' },
      { word: 'Coat', phonetic: '/kəʊt/', ar: 'معطف', icon: '🧥', example: 'Wear a warm coat in winter.', exampleAr: 'ارتدِ معطفاً دافئاً في الشتاء.' },
      { word: 'Hat', phonetic: '/hæt/', ar: 'قبعة', icon: '🧢', example: 'A hat protects you from the sun.', exampleAr: 'القبعة تحميك من الشمس.' },
      { word: 'Socks', phonetic: '/sɒks/', ar: 'جوارب', icon: '🧦', example: 'My socks are white.', exampleAr: 'جواربي بيضاء.' },
      { word: 'Glasses', phonetic: '/ˈɡlɑː.sɪz/', ar: 'نظارة', icon: '👓', example: 'Grandpa wears reading glasses.', exampleAr: 'يرتدي جدي نظارة قراءة.' },
    ],
  },
  {
    id: 'places', titleEn: 'Places', titleAr: 'الأماكن', icon: '🏛️', accent: '#4F46E5',
    items: [
      { word: 'Hospital', phonetic: '/ˈhɒs.pɪ.təl/', ar: 'مستشفى', icon: '🏥', example: 'Doctors work in a hospital.', exampleAr: 'يعمل الأطباء في المستشفى.' },
      { word: 'Library', phonetic: '/ˈlaɪ.brər.i/', ar: 'مكتبة', icon: '📚', example: 'We read quiet books in the library.', exampleAr: 'نقرأ الكتب بهدوء في المكتبة.' },
      { word: 'Park', phonetic: '/pɑːrk/', ar: 'حديقة عامة', icon: '🌳', example: 'Children play in the park.', exampleAr: 'يلعب الأطفال في الحديقة.' },
      { word: 'Museum', phonetic: '/mjuːˈziː.əm/', ar: 'متحف', icon: '🏛️', example: 'Egypt has amazing museums.', exampleAr: 'في مصر متاحف مدهشة.' },
      { word: 'Market', phonetic: '/ˈmɑːr.kɪt/', ar: 'سوق', icon: '🛒', example: 'We buy fresh fruit at the market.', exampleAr: 'نشتري الفاكهة الطازجة من السوق.' },
      { word: 'Mosque', phonetic: '/mɒsk/', ar: 'مسجد', icon: '🕌', example: 'The mosque is near our house.', exampleAr: 'المسجد قريب من بيتنا.' },
      { word: 'Airport', phonetic: '/ˈeə.pɔːrt/', ar: 'مطار', icon: '✈️', example: 'Planes land at the airport.', exampleAr: 'تهبط الطائرات في المطار.' },
      { word: 'Beach', phonetic: '/biːtʃ/', ar: 'شاطئ', icon: '🏖️', example: 'We build sandcastles on the beach.', exampleAr: 'نبني قلاع الرمل على الشاطئ.' },
    ],
  },
  {
    id: 'verbs', titleEn: 'Daily Verbs', titleAr: 'الأفعال اليومية', icon: '🏃', accent: '#E11D48',
    items: [
      { word: 'Read', phonetic: '/riːd/', ar: 'يقرأ', icon: '📖', example: 'I read a story before sleep.', exampleAr: 'أقرأ قصة قبل النوم.' },
      { word: 'Write', phonetic: '/raɪt/', ar: 'يكتب', icon: '✍️', example: 'Write your name clearly.', exampleAr: 'اكتب اسمك بوضوح.' },
      { word: 'Play', phonetic: '/pleɪ/', ar: 'يلعب', icon: '⚽', example: 'We play together at break time.', exampleAr: 'نلعب معاً في وقت الفسحة.' },
      { word: 'Eat', phonetic: '/iːt/', ar: 'يأكل', icon: '🍽️', example: 'Eat healthy fruit and vegetables.', exampleAr: 'تناول الفاكهة والخضراوات الصحية.' },
      { word: 'Drink', phonetic: '/drɪŋk/', ar: 'يشرب', icon: '🥤', example: 'Drink plenty of clean water.', exampleAr: 'اشرب الكثير من الماء النظيف.' },
      { word: 'Sleep', phonetic: '/sliːp/', ar: 'ينام', icon: '😴', example: 'Sleep early to wake up fresh.', exampleAr: 'نم مبكراً لتستيقظ نشيطاً.' },
      { word: 'Help', phonetic: '/help/', ar: 'يساعد', icon: '🤝', example: 'Always help your friends.', exampleAr: 'ساعد أصدقاءك دائماً.' },
      { word: 'Smile', phonetic: '/smaɪl/', ar: 'يبتسم', icon: '😊', example: 'Smile! It makes everyone happy.', exampleAr: 'ابتسم! الابتسامة تسعد الجميع.' },
    ],
  },
  {
    id: 'weather_seasons', titleEn: 'Weather & Seasons', titleAr: 'الطقس والفصول', icon: '🌦️', accent: '#0EA5E9',
    items: [
      { word: 'Sunny', phonetic: '/ˈsʌn.i/', ar: 'مشمس', icon: '☀️', example: 'Today is warm and sunny.', exampleAr: 'اليوم دافئ ومشمس.' },
      { word: 'Rainy', phonetic: '/ˈreɪ.ni/', ar: 'ممطر', icon: '🌧️', example: 'Take your umbrella on rainy days.', exampleAr: 'خذ مظلتك في الأيام الممطرة.' },
      { word: 'Windy', phonetic: '/ˈwɪn.di/', ar: 'عاصف / به رياح', icon: '💨', example: 'It is windy; let us fly a kite!', exampleAr: 'الجو عاصف؛ هيا نطير طائرة ورقية!' },
      { word: 'Cloudy', phonetic: '/ˈklaʊ.di/', ar: 'غائم', icon: '☁️', example: 'The sky looks cloudy today.', exampleAr: 'السماء تبدو غائمة اليوم.' },
      { word: 'Spring', phonetic: '/sprɪŋ/', ar: 'الربيع', icon: '🌸', example: 'Flowers bloom in spring.', exampleAr: 'تتفتح الأزهار في الربيع.' },
      { word: 'Summer', phonetic: '/ˈsʌm.ər/', ar: 'الصيف', icon: '🏖️', example: 'We swim in the sea in summer.', exampleAr: 'نسبح في البحر في الصيف.' },
      { word: 'Autumn', phonetic: '/ˈɔː.təm/', ar: 'الخريف', icon: '🍂', example: 'Yellow leaves fall in autumn.', exampleAr: 'تسقط الأوراق الصفراء في الخريف.' },
      { word: 'Winter', phonetic: '/ˈwɪn.tər/', ar: 'الشتاء', icon: '❄️', example: 'We wear warm coats in winter.', exampleAr: 'نرتدي معاطف دافئة في الشتاء.' },
    ],
  },
  {
    id: 'jobs', titleEn: 'Jobs & Helpers', titleAr: 'المهن والوظائف', icon: '👩‍⚕️', accent: '#6366F1',
    items: [
      { word: 'Doctor', phonetic: '/ˈdɒk.tər/', ar: 'طبيب / طبيبة', icon: '🩺', example: 'The doctor helps sick people.', exampleAr: 'الطبيب يساعد المرضى.' },
      { word: 'Engineer', phonetic: '/ˌen.dʒɪˈnɪər/', ar: 'مهندس / مهندسة', icon: '👷', example: 'The engineer builds bridges and schools.', exampleAr: 'المهندس يبني الجسور والمدارس.' },
      { word: 'Farmer', phonetic: '/ˈfɑːr.mər/', ar: 'فلاح / مزارع', icon: '🧑‍🌾', example: 'The farmer grows healthy food for us.', exampleAr: 'المزارع يزرع لنا طعاماً صحياً.' },
      { word: 'Firefighter', phonetic: '/ˈfaɪə.faɪ.tər/', ar: 'رجل الإطفاء', icon: '🚒', example: 'Firefighters put out fires bravely.', exampleAr: 'يطفئ رجال الإطفاء الحرائق بشجاعة.' },
      { word: 'Pilot', phonetic: '/ˈpaɪ.lət/', ar: 'طيار', icon: '✈️', example: 'A pilot flies airplanes across the sky.', exampleAr: 'يقود الطيار الطائرات عبر السماء.' },
      { word: 'Baker', phonetic: '/ˈbeɪ.kər/', ar: 'خبّاز', icon: '🥖', example: 'The baker makes fresh warm bread.', exampleAr: 'يصنع الخباز خبزاً طازجاً دافئاً.' },
      { word: 'Nurse', phonetic: '/nɜːrs/', ar: 'ممرضة / ممرض', icon: '💊', example: 'Nurses care for patients kindly.', exampleAr: 'تعتني الممرضات بالمرضى بلطف.' },
      { word: 'Vet', phonetic: '/vet/', ar: 'طبيب بيطري', icon: '🐾', example: 'The vet takes care of animals.', exampleAr: 'يعتني الطبيب البيطري بالحيوانات.' },
    ],
  },
];

export const PARAGRAPH_CONNECTORS: Array<{ word: string; ar: string }> = [
  { word: 'First,', ar: 'أولاً' },
  { word: 'Also,', ar: 'أيضاً' },
  { word: 'Next,', ar: 'ثُمّ / تالياً' },
  { word: 'In addition,', ar: 'بالإضافة إلى ذلك' },
  { word: 'Finally,', ar: 'أخيراً' },
];

export const PARAGRAPH_TOPICS: ParagraphTopicTemplate[] = [
  {
    id: 'my_family', titleEn: 'My Family', titleAr: 'عائلتي', icon: '👨‍👩‍👧‍👦',
    topicStarters: [
      'I love my family very much.',
      'I live with my wonderful family in Egypt.',
      'My family is small and happy.',
    ],
    supportingOptions: [
      'My father is a kind doctor and he works hard.',
      'My mother is a great teacher and she helps me every day.',
      'I have one brother and one little sister.',
      'We eat lunch together and talk happily.',
      'On Fridays, we visit our grandparents.',
    ],
    closingOptions: [
      'I am very proud of my loving family.',
      'We always help and respect each other.',
    ],
    vocabularyHints: ['father', 'mother', 'helpful', 'together', 'happy'],
  },
  {
    id: 'my_school', titleEn: 'My School', titleAr: 'مدرستي', icon: '🏫',
    topicStarters: [
      'My school is big, clean, and beautiful.',
      'I go to my favorite school every morning.',
      'I love learning new things at school.',
    ],
    supportingOptions: [
      'It has many bright classrooms and a large library.',
      'Our teachers are very friendly and explain lessons clearly.',
      'I play football with my friends in the playground.',
      'My favorite subject is English because it is fun.',
      'We keep our school clean by throwing trash in the bin.',
    ],
    closingOptions: [
      'I enjoy every day I spend at my school.',
      'My school is like my second home.',
    ],
    vocabularyHints: ['classroom', 'library', 'teachers', 'playground', 'clean'],
  },
  {
    id: 'healthy_food', titleEn: 'Healthy Food', titleAr: 'الطعام الصحي', icon: '🥗',
    topicStarters: [
      'Eating healthy food keeps our bodies strong.',
      'Healthy food is very important for children.',
    ],
    supportingOptions: [
      'We should eat fresh fruit and green vegetables every day.',
      'Drinking milk and water helps us grow tall and smart.',
      'Fish, eggs, and chicken give us energy to study and play.',
      'We should avoid eating too many sweets and chips.',
    ],
    closingOptions: [
      'Healthy food gives us a happy and active life.',
      'Let us choose healthy snacks every day!',
    ],
    vocabularyHints: ['vegetables', 'fruit', 'energy', 'strong', 'water'],
  },
  {
    id: 'zoo_trip', titleEn: 'A Trip to the Zoo', titleAr: 'رحلة إلى حديقة الحيوان', icon: '🦁',
    topicStarters: [
      'Last Friday, I went to the zoo with my family.',
      'Yesterday, our school took us on a fun trip to the zoo.',
    ],
    supportingOptions: [
      'We saw the tall giraffe eating leaves from the trees.',
      'The big elephant sprayed water with its long trunk.',
      'We watched funny monkeys jumping happily.',
      'I took many nice photos with my camera.',
      'We sat under a shady tree and ate tasty sandwiches.',
    ],
    closingOptions: [
      'It was an amazing day and we went home happily.',
      'I cannot wait to visit the zoo again!',
    ],
    vocabularyHints: ['giraffe', 'elephant', 'monkeys', 'photos', 'amazing'],
  },
  {
    id: 'my_country', titleEn: 'My Country Egypt', titleAr: 'وطني مصر', icon: '🇪🇬',
    topicStarters: [
      'Egypt is a great and beautiful country.',
      'I am proud to live in my wonderful country, Egypt.',
    ],
    supportingOptions: [
      'The River Nile gives us fresh water and green farms.',
      'Tourists come to see the Pyramids and ancient temples.',
      'Egyptian people are very kind and welcoming.',
      'We have sunny weather and lovely beaches in Alexandria.',
    ],
    closingOptions: [
      'I love Egypt and I will work hard to make it better.',
      'Egypt will always shine in my heart.',
    ],
    vocabularyHints: ['Nile', 'Pyramids', 'tourists', 'sunny', 'proud'],
  },
  {
    id: 'daily_routine', titleEn: 'My Daily Routine', titleAr: 'يومي الدراسي', icon: '⏰',
    topicStarters: [
      'I have a neat daily routine on school days.',
      'Every morning, I start my day with energy.',
    ],
    supportingOptions: [
      'I wake up at six o\'clock and wash my face.',
      'I eat a healthy breakfast and put on my school uniform.',
      'I listen carefully to my teachers in class.',
      'In the afternoon, I do my homework and read a book.',
      'I go to bed early at nine o\'clock.',
    ],
    closingOptions: [
      'Following a good routine helps me succeed.',
      'I feel happy and organized every day.',
    ],
    vocabularyHints: ['wake up', 'breakfast', 'homework', 'early', 'succeed'],
  },
  {
    id: 'my_hobby', titleEn: 'My Favorite Hobby', titleAr: 'هوايتي المفضلة', icon: '🎨',
    topicStarters: [
      'Everyone should have a useful hobby in their free time.',
      'My favorite hobby is reading interesting books and drawing.',
    ],
    supportingOptions: [
      'I practice my hobby every weekend with my sister.',
      'It helps me learn new words and express my ideas.',
      'Sometimes I draw pictures of trees, rivers, and animals.',
      'My parents always encourage me and buy me new colors.',
    ],
    closingOptions: [
      'A good hobby makes life joyful and creative.',
      'I feel relaxed and proud whenever I finish my work.',
    ],
    vocabularyHints: ['hobby', 'free time', 'practice', 'creative', 'enjoy'],
  },
  {
    id: 'save_water', titleEn: 'Saving Water & Nature', titleAr: 'الحفاظ على الماء والبيئة', icon: '💧',
    topicStarters: [
      'Water is a precious gift that keeps all life alive.',
      'We must protect our environment and save water every day.',
    ],
    supportingOptions: [
      'We should turn off the tap while brushing our teeth.',
      'Planting green trees gives us fresh air and cool shade.',
      'We can recycle plastic bottles and old paper at school.',
      'Never throw trash into the River Nile or the streets.',
    ],
    closingOptions: [
      'Together, we can keep our planet clean and green.',
      'Saving one drop today protects our future tomorrow.',
    ],
    vocabularyHints: ['save', 'turn off', 'recycle', 'trees', 'clean'],
  },
  {
    id: 'alexandria_holiday', titleEn: 'A Holiday in Alexandria', titleAr: 'إجازة في الإسكندرية', icon: '🏖️',
    topicStarters: [
      'Last summer, I spent a wonderful holiday in Alexandria.',
      'Alexandria is called the Bride of the Mediterranean Sea.',
    ],
    supportingOptions: [
      'We swam in the blue sea and built big sandcastles.',
      'We visited the famous Bibliotheca Alexandrina and read books.',
      'In the evening, we walked along the Corniche and ate ice cream.',
      'We also took lovely photos beside Qaitbay Citadel.',
    ],
    closingOptions: [
      'It was an unforgettable trip with my beloved family.',
      'I hope to visit Alexandria again next summer.',
    ],
    vocabularyHints: ['summer', 'beach', 'library', 'citadel', 'unforgettable'],
  },
];

export const ENGLISH_DICTIONARY_ENTRIES: EnglishDictEntry[] = [
  {
    word: 'adventure', pos: 'noun', posAr: 'اسم', phonetic: '/ədˈven.tʃər/', ar: 'مغامرة', arDetail: 'تجربة جديدة مثيرة وممتعة', icon: '🗺️',
    examples: [
      { en: 'Reading books is a great adventure.', ar: 'قراءة الكتب مغامرة رائعة.' },
      { en: 'We had an exciting adventure in the desert.', ar: 'خضنا مغامرة مثيرة في الصحراء.' },
    ],
  },
  {
    word: 'ancient', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈeɪn.ʃənt/', ar: 'قديم جداً / عتيق', arDetail: 'يرجع إلى عصور تاريخية بعيدة', icon: '🏛️',
    examples: [
      { en: 'The ancient Egyptians built the Pyramids.', ar: 'بنى المصريون القدماء الأهرامات.' },
      { en: 'We saw ancient coins in the museum.', ar: 'شاهدنا عملات قديمة في المتحف.' },
    ],
  },
  {
    word: 'apple', pos: 'noun', posAr: 'اسم', phonetic: '/ˈæp.əl/', ar: 'تفاحة', arDetail: 'فاكهة لذيذة حمراء أو خضراء غنية بالفيتامينات', icon: '🍎',
    examples: [
      { en: 'An apple a day keeps the doctor away.', ar: 'تفاحة واحدة يومياً تغنيك عن الطبيب.' },
      { en: 'I put a red apple in my lunchbox.', ar: 'وضعت تفاحة حمراء في صندوق غدائي.' },
    ],
  },
  {
    word: 'book', pos: 'noun', posAr: 'اسم', phonetic: '/bʊk/', ar: 'كتاب', arDetail: 'أوراق مطبوعة ومجمعة للقراءة والتعلم', icon: '📘',
    examples: [
      { en: 'This English book has colorful pictures.', ar: 'يحتوي كتاب الإنجليزية هذا على صور ملونة.' },
      { en: 'She borrowed two books from the library.', ar: 'استعارت كتابين من المكتبة.' },
    ],
  },
  {
    word: 'brave', pos: 'adjective', posAr: 'صفة', phonetic: '/breɪv/', ar: 'شجاع', arDetail: 'لا يخاف عند مواجهة المواقف الصعبة', icon: '🦁',
    examples: [
      { en: 'Firefighters are very brave people.', ar: 'رجال الإطفاء أناس شجعان جداً.' },
      { en: 'Be brave and try speaking in English!', ar: 'كن شجاعاً وجرّب التحدث بالإنجليزية!' },
    ],
  },
  {
    word: 'breakfast', pos: 'noun', posAr: 'اسم', phonetic: '/ˈbrek.fəst/', ar: 'وجبة الإفطار', arDetail: 'أول وجبة نتناولها في الصباح', icon: '🍳',
    examples: [
      { en: 'I eat cheese and bread for breakfast.', ar: 'أتناول الجبن والخبز في الإفطار.' },
      { en: 'Never skip breakfast before school.', ar: 'لا تترك وجبة الإفطار قبل المدرسة أبداً.' },
    ],
  },
  {
    word: 'celebrate', pos: 'verb', posAr: 'فعل', phonetic: '/ˈsel.ɪ.breɪt/', ar: 'يحتفل', arDetail: 'يعبّر عن الفرح بمناسبة سعيدة', icon: '🎉',
    examples: [
      { en: 'We celebrate our success together.', ar: 'نحتفل بنجاحنا معاً.' },
      { en: 'Families celebrate Eid with joy.', ar: 'تحتفل العائلات بالعيد بفرح.' },
    ],
  },
  {
    word: 'clever', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈklev.ər/', ar: 'ذكي / ماهر', arDetail: 'سريع الفهم والتعلم وحل المشكلات', icon: '💡',
    examples: [
      { en: 'Salma is a clever student in math.', ar: 'سلمى تلميذة ذكية في الرياضيات.' },
      { en: 'That was a clever answer!', ar: 'كانت تلك إجابة ذكية!' },
    ],
  },
  {
    word: 'community', pos: 'noun', posAr: 'اسم', phonetic: '/kəˈmjuː.nə.ti/', ar: 'مجتمع', arDetail: 'مجموعة من الناس يعيشون ويتعاونون في مكان واحد', icon: '🏘️',
    examples: [
      { en: 'We all work to help our community.', ar: 'نعمل جميعاً لمساعدة مجتمعنا.' },
      { en: 'Planting trees makes our community greener.', ar: 'زراعة الأشجار تجعل مجتمعنا أكثر خضرة.' },
    ],
  },
  {
    word: 'delicious', pos: 'adjective', posAr: 'صفة', phonetic: '/dɪˈlɪʃ.əs/', ar: 'لذيذ الطعم', arDetail: 'طعام أو شراب طعمه شهي جداً', icon: '😋',
    examples: [
      { en: 'Egyptian mangoes are sweet and delicious.', ar: 'المانجو المصرية حلوة ولذيذة.' },
      { en: 'Thank you for this delicious meal.', ar: 'شكراً لك على هذه الوجبة اللذيذة.' },
    ],
  },
  {
    word: 'desert', pos: 'noun', posAr: 'اسم', phonetic: '/ˈdez.ərt/', ar: 'صحراء', arDetail: 'أرض واسعة رملية قليلة الأمطار', icon: '🏜️',
    examples: [
      { en: 'Camels can walk across the hot desert.', ar: 'تستطيع الجمال السير عبر الصحراء الحارة.' },
      { en: 'Many cacti grow in the desert.', ar: 'ينمو الكثير من الصبار في الصحراء.' },
    ],
  },
  {
    word: 'discover', pos: 'verb', posAr: 'فعل', phonetic: '/dɪˈskʌv.ər/', ar: 'يكتشف', arDetail: 'يعثر على شيء جديد أو يتعلمه لأول مرة', icon: '🔍',
    examples: [
      { en: 'Scientists discover new stars in space.', ar: 'يكتشف العلماء نجوماً جديدة في الفضاء.' },
      { en: 'Let us discover the secret of this puzzle.', ar: 'هيا نكتشف سر هذا اللغز.' },
    ],
  },
  {
    word: 'energy', pos: 'noun', posAr: 'اسم', phonetic: '/ˈen.ə.dʒi/', ar: 'طاقة', arDetail: 'القدرة على العمل والحركة والنشاط', icon: '⚡',
    examples: [
      { en: 'Solar panels make clean energy from the sun.', ar: 'الألواح الشمسية تصنع طاقة نظيفة من الشمس.' },
      { en: 'Healthy food gives us energy to play.', ar: 'الطعام الصحي يمنحنا طاقة للعب.' },
    ],
  },
  {
    word: 'environment', pos: 'noun', posAr: 'اسم', phonetic: '/ɪnˈvaɪ.rən.mənt/', ar: 'البيئة', arDetail: 'الهواء والماء والأرض وكل ما يحيط بنا', icon: '🌍',
    examples: [
      { en: 'We must protect our environment from pollution.', ar: 'يجب أن نحمي بيئتنا من التلوث.' },
      { en: 'Recycling plastic helps the environment.', ar: 'إعادة تدوير البلاستيك تساعد البيئة.' },
    ],
  },
  {
    word: 'explore', pos: 'verb', posAr: 'فعل', phonetic: '/ɪkˈsplɔːr/', ar: 'يستكشف', arDetail: 'يبحث ويتجول ليتعرف على مكان أو فكرة جديدة', icon: '🧭',
    examples: [
      { en: 'Children love to explore the science lab.', ar: 'يحب الأطفال استكشاف معمل العلوم.' },
      { en: 'We will explore the Red Sea coral reefs.', ar: 'سنستكشف الشعاب المرجانية في البحر الأحمر.' },
    ],
  },
  {
    word: 'family', pos: 'noun', posAr: 'اسم', phonetic: '/ˈfæm.əl.i/', ar: 'عائلة / أسرة', arDetail: 'الأب والأم والأبناء والأقارب', icon: '👨‍👩‍👧‍👦',
    examples: [
      { en: 'My family travels together in summer.', ar: 'تسافر عائلتي معاً في الصيف.' },
      { en: 'I love spending time with my family.', ar: 'أحب قضاء الوقت مع عائلتي.' },
    ],
  },
  {
    word: 'friendly', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈfrend.li/', ar: 'ودود / لطيف', arDetail: 'يعامل الآخرين بلطف ومحبة', icon: '🤝',
    examples: [
      { en: 'Our new neighbor is very friendly.', ar: 'جارنا الجديد ودود جداً.' },
      { en: 'Dolphins are smart and friendly animals.', ar: 'الدلافين حيوانات ذكية وودودة.' },
    ],
  },
  {
    word: 'garden', pos: 'noun', posAr: 'اسم', phonetic: '/ˈɡɑːr.dən/', ar: 'حديقة منزلية', arDetail: 'مساحة تُزرع فيها الأزهار والأشجار', icon: '🌻',
    examples: [
      { en: 'Grandpa waters the flowers in the garden.', ar: 'يسقي جدي الأزهار في الحديقة.' },
      { en: 'Butterflies fly in our sunny garden.', ar: 'تحلق الفراشات في حديقتنا المشمسة.' },
    ],
  },
  {
    word: 'habit', pos: 'noun', posAr: 'اسم', phonetic: '/ˈhæb.ɪt/', ar: 'عادة', arDetail: 'فعل نكرره بانتظام كل يوم', icon: '📅',
    examples: [
      { en: 'Brushing teeth is a good healthy habit.', ar: 'تنظيف الأسنان عادة صحية جيدة.' },
      { en: 'Reading daily is a wonderful habit.', ar: 'القراءة يومياً عادة رائعة.' },
    ],
  },
  {
    word: 'happy', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈhæp.i/', ar: 'سعيد', arDetail: 'يشعر بالفرح والسرور', icon: '😊',
    examples: [
      { en: 'I feel happy when I help my friend.', ar: 'أشعر بالسعادة عندما أساعد صديقي.' },
      { en: 'Happy children are smiling in class.', ar: 'الأطفال السعداء يبتسمون في الفصل.' },
    ],
  },
  {
    word: 'healthy', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈhel.θi/', ar: 'صحي / سليم', arDetail: 'مفيد للجسم أو يتمتع بصحة جيدة', icon: '🥦',
    examples: [
      { en: 'Vegetables keep your body healthy.', ar: 'الخضراوات تحفظ جسمك صحياً.' },
      { en: 'Walking every morning is a healthy exercise.', ar: 'المشي كل صباح تمرين صحي.' },
    ],
  },
  {
    word: 'important', pos: 'adjective', posAr: 'صفة', phonetic: '/ɪmˈpɔːr.tənt/', ar: 'مهم', arDetail: 'له قيمة كبيرة وضروري', icon: '⭐',
    examples: [
      { en: 'Clean water is important for all living things.', ar: 'الماء النظيف مهم لجميع الكائنات الحية.' },
      { en: 'Listening in class is very important.', ar: 'الاستماع في الفصل مهم جداً.' },
    ],
  },
  {
    word: 'journey', pos: 'noun', posAr: 'اسم', phonetic: '/ˈdʒɜːr.ni/', ar: 'رحلة سفر', arDetail: 'الانتقال من مكان إلى آخر، غالباً لمسافة طويلة', icon: '🚂',
    examples: [
      { en: 'Our train journey to Aswan was comfortable.', ar: 'كانت رحلتنا بالقطار إلى أسوان مريحة.' },
      { en: 'Learning is an exciting lifelong journey.', ar: 'التعلم رحلة ممتعة مدى الحياة.' },
    ],
  },
  {
    word: 'knowledge', pos: 'noun', posAr: 'اسم', phonetic: '/ˈnɒl.ɪdʒ/', ar: 'معرفة / علم', arDetail: 'المعلومات والخبرات التي نتعلمها', icon: '🧠',
    examples: [
      { en: 'Books give us useful knowledge.', ar: 'تمنحنا الكتب معرفة مفيدة.' },
      { en: 'Sharing knowledge makes everyone wiser.', ar: 'مشاركة المعرفة تجعل الجميع أكثر حكمة.' },
    ],
  },
  {
    word: 'library', pos: 'noun', posAr: 'اسم', phonetic: '/ˈlaɪ.brər.i/', ar: 'مكتبة', arDetail: 'مكان هادئ يضم كتباً وقصصاً للقراءة والاستعارة', icon: '📚',
    examples: [
      { en: 'We go to the school library every Tuesday.', ar: 'نذهب إلى مكتبة المدرسة كل ثلاثاء.' },
      { en: 'Be quiet inside the library, please.', ar: 'التزم الهدوء داخل المكتبة من فضلك.' },
    ],
  },
  {
    word: 'mountain', pos: 'noun', posAr: 'اسم', phonetic: '/ˈmaʊn.tɪn/', ar: 'جبل', arDetail: 'أرض مرتفعة جداً لها قمة عالية', icon: '⛰️',
    examples: [
      { en: 'Saint Catherine is the highest mountain in Egypt.', ar: 'سانت كاترين هو أعلى جبل في مصر.' },
      { en: 'The air is cool at the top of the mountain.', ar: 'الهواء بارد على قمة الجبل.' },
    ],
  },
  {
    word: 'nature', pos: 'noun', posAr: 'اسم', phonetic: '/ˈneɪ.tʃər/', ar: 'الطبيعة', arDetail: 'النباتات والحيوانات والأنهار والجبال التي خلقها الله', icon: '🌿',
    examples: [
      { en: 'We should respect and care for nature.', ar: 'يجب أن نحترم الطبيعة ونعتني بها.' },
      { en: 'Spring brings bright colors to nature.', ar: 'يجلب الربيع ألواناً زاهية للطبيعة.' },
    ],
  },
  {
    word: 'planet', pos: 'noun', posAr: 'اسم', phonetic: '/ˈplæn.ɪt/', ar: 'كوكب', arDetail: 'جرم سماوي كبير يدور حول الشمس مثل الأرض', icon: '🪐',
    examples: [
      { en: 'Earth is our green and blue planet.', ar: 'الأرض هي كوكبنا الأخضر والأزرق.' },
      { en: 'Eight planets orbit around the Sun.', ar: 'تدور ثمانية كواكب حول الشمس.' },
    ],
  },
  {
    word: 'polite', pos: 'adjective', posAr: 'صفة', phonetic: '/pəˈlaɪt/', ar: 'مهذّب', arDetail: 'يتحدث ويتصرف باحترام مع الآخرين', icon: '🌸',
    examples: [
      { en: 'Polite students say "please" and "thank you".', ar: 'التلاميذ المهذبون يقولون "من فضلك" و"شكراً".' },
      { en: 'Always be polite to your elders.', ar: 'كن مهذباً دائماً مع الكبار.' },
    ],
  },
  {
    word: 'protect', pos: 'verb', posAr: 'فعل', phonetic: '/prəˈtekt/', ar: 'يحمي', arDetail: 'يحافظ على الشيء آمناً من الأذى أو الضرر', icon: '🛡️',
    examples: [
      { en: 'Trees help protect the air we breathe.', ar: 'تساعد الأشجار في حماية الهواء الذي نتنفسه.' },
      { en: 'A helmet protects your head when cycling.', ar: 'تحمي الخوذة رأسك عند ركوب الدراجة.' },
    ],
  },
  {
    word: 'recycle', pos: 'verb', posAr: 'فعل', phonetic: '/ˌriːˈsaɪ.kəl/', ar: 'يعيد تدوير', arDetail: 'يحوّل المخلفات إلى أشياء جديدة مفيدة', icon: '♻️',
    examples: [
      { en: 'We recycle paper, glass, and plastic bottles.', ar: 'نعيد تدوير الورق والزجاج والزجاجات البلاستيكية.' },
      { en: 'Can we recycle these old boxes for crafts?', ar: 'هل يمكننا إعادة تدوير هذه الصناديق للأعمال اليدوية؟' },
    ],
  },
  {
    word: 'respect', pos: 'verb / noun', posAr: 'يحترم / احترام', phonetic: '/rɪˈspekt/', ar: 'احترام', arDetail: 'تقدير الآخرين ومعاملتهم بلطف وتهذيب', icon: '🤝',
    examples: [
      { en: 'We respect our teachers and parents.', ar: 'نحن نحترم معلمينا ووالدينا.' },
      { en: 'Listen with respect when others speak.', ar: 'استمع باحترام عندما يتحدث الآخرون.' },
    ],
  },
  {
    word: 'river', pos: 'noun', posAr: 'اسم', phonetic: '/ˈrɪv.ər/', ar: 'نهر', arDetail: 'مجرى طبيعي كبير للماء العذب', icon: '🌊',
    examples: [
      { en: 'The River Nile is the longest river in the world.', ar: 'نهر النيل هو أطول نهر في العالم.' },
      { en: 'Boats sail smoothly along the river.', ar: 'تبحر القوارب بسلاسة على طول النهر.' },
    ],
  },
  {
    word: 'school', pos: 'noun', posAr: 'اسم', phonetic: '/skuːl/', ar: 'مدرسة', arDetail: 'المكان الذي نتعلم فيه القراءة والكتابة والعلوم', icon: '🏫',
    examples: [
      { en: 'I walk to school with my friends at seven-thirty.', ar: 'أمشي إلى المدرسة مع أصدقائي في السابعة والنصف.' },
      { en: 'Our school has a lovely garden.', ar: 'في مدرستنا حديقة جميلة.' },
    ],
  },
  {
    word: 'science', pos: 'noun', posAr: 'اسم', phonetic: '/ˈsaɪ.əns/', ar: 'العلوم', arDetail: 'دراسة الطبيعة والتجارب والكون', icon: '🔬',
    examples: [
      { en: 'We did an experiment about plants in science.', ar: 'أجرينا تجربة عن النباتات في مادة العلوم.' },
      { en: 'Science helps us understand how things work.', ar: 'تساعدنا العلوم على فهم كيف تعمل الأشياء.' },
    ],
  },
  {
    word: 'smile', pos: 'verb / noun', posAr: 'يبتسم / ابتسامة', phonetic: '/smaɪl/', ar: 'ابتسامة / يبتسم', arDetail: 'تعبير مشرق على الوجه يدل على الفرح والود', icon: '😊',
    examples: [
      { en: 'A warm smile starts a new friendship.', ar: 'الابتسامة الدافئة تبدأ صداقة جديدة.' },
      { en: 'She smiled when she solved the riddle.', ar: 'ابتسمت عندما حلّت اللغز.' },
    ],
  },
  {
    word: 'sport', pos: 'noun', posAr: 'اسم', phonetic: '/spɔːrt/', ar: 'رياضة', arDetail: 'نشاط بدني ممتع يحفظ اللياقة والصحة', icon: '⚽',
    examples: [
      { en: 'Swimming is my favorite summer sport.', ar: 'السباحة هي رياضتي الصيفية المفضلة.' },
      { en: 'Doing sports keeps our hearts strong.', ar: 'ممارسة الرياضة تحافظ على قوة قلوبنا.' },
    ],
  },
  {
    word: 'story', pos: 'noun', posAr: 'اسم', phonetic: '/ˈstɔː.ri/', ar: 'قصة', arDetail: 'حكاية ممتعة نرويها أو نقرؤها', icon: '📖',
    examples: [
      { en: 'Dad reads us a bedtime story every night.', ar: 'يقرأ لنا أبي قصة قبل النوم كل ليلة.' },
      { en: 'Write a short story about a kind lion.', ar: 'اكتب قصة قصيرة عن أسد طيب.' },
    ],
  },
  {
    word: 'sunshine', pos: 'noun', posAr: 'اسم', phonetic: '/ˈsʌn.ʃaɪn/', ar: 'ضوء الشمس', arDetail: 'الضوء والدفء القادم من الشمس', icon: '☀️',
    examples: [
      { en: 'Plants need water and sunshine to grow.', ar: 'تحتاج النباتات إلى الماء وضوء الشمس لتنمو.' },
      { en: 'Bright sunshine filled the classroom.', ar: 'ملأ ضوء الشمس المشرق الفصل.' },
    ],
  },
  {
    word: 'teacher', pos: 'noun', posAr: 'اسم', phonetic: '/ˈtiː.tʃər/', ar: 'معلم / معلمة', arDetail: 'الشخص الذي يعلم الطلاب ويرشدهم للمعرفة', icon: '👩‍🏫',
    examples: [
      { en: 'Our English teacher uses interactive games.', ar: 'تستخدم معلمة الإنجليزية ألعاباً تفاعلية.' },
      { en: 'Ask the teacher if a word is difficult.', ar: 'اسأل المعلم إذا كانت هناك كلمة صعبة.' },
    ],
  },
  {
    word: 'together', pos: 'adverb', posAr: 'ظرف', phonetic: '/təˈɡeð.ər/', ar: 'معاً / سوياً', arDetail: 'بمشاركة وتعاون بين أكثر من شخص', icon: '🤲',
    examples: [
      { en: 'Let us clean the playground together.', ar: 'هيا ننظف الملعب معاً.' },
      { en: 'Working together makes difficult tasks easy.', ar: 'العمل معاً يجعل المهام الصعبة سهلة.' },
    ],
  },
  {
    word: 'water', pos: 'noun', posAr: 'اسم', phonetic: '/ˈwɔː.tər/', ar: 'ماء', arDetail: 'سائل شفاف ضروري لحياة الإنسان والنبات والحيوان', icon: '💧',
    examples: [
      { en: 'Save water and turn off the tap after washing.', ar: 'وفّر الماء وأغلق الصنبور بعد الغسل.' },
      { en: 'Drink eight cups of water every day.', ar: 'اشرب ثمانية أكواب من الماء كل يوم.' },
    ],
  },
  {
    word: 'weather', pos: 'noun', posAr: 'اسم', phonetic: '/ˈweð.ər/', ar: 'الطقس', arDetail: 'حالة الجو من حرارة ومطر ورياح في وقت معين', icon: '🌤️',
    examples: [
      { en: 'The weather in spring is mild and sunny.', ar: 'الطقس في الربيع معتدل ومشمس.' },
      { en: 'What is the weather like today?', ar: 'كيف حال الطقس اليوم؟' },
    ],
  },
  {
    word: 'wonderful', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈwʌn.dər.fəl/', ar: 'رائع / بديع', arDetail: 'جميل ومدهش للغاية', icon: '✨',
    synonyms: ['amazing', 'great'], antonyms: ['terrible'],
    examples: [
      { en: 'You did a wonderful job on your project!', ar: 'لقد قمت بعمل رائع في مشروعك!' },
      { en: 'The Red Sea has wonderful beaches.', ar: 'للبحر الأحمر شواطئ رائعة.' },
    ],
  },
  {
    word: 'behave', pos: 'verb', posAr: 'فعل', phonetic: '/bɪˈheɪv/', ar: 'يتصرف بأدب', arDetail: 'يتعامل بسلوك مهذب وحسن في المدرسة والمنزل', icon: '🌟',
    synonyms: ['act politely'], antonyms: ['misbehave'],
    examples: [
      { en: 'Good students behave respectfully in class.', ar: 'يتصرف التلاميذ الجيدون باحترام في الفصل.' },
      { en: 'Always behave kindly toward animals.', ar: 'تصرّف دائماً بلطف تجاه الحيوانات.' },
    ],
  },
  {
    word: 'careful', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈkeə.fəl/', ar: 'حريص / حذر', arDetail: 'ينتبه جيداً لتجنب الأخطاء أو الأخطار', icon: '🧐',
    synonyms: ['cautious', 'attentive'], antonyms: ['careless'],
    examples: [
      { en: 'Be careful when you cross the street.', ar: 'كن حذراً عندما تعبر الشارع.' },
      { en: 'She is careful with her neat handwriting.', ar: 'هي حريصة على خطها الجميل المرتب.' },
    ],
  },
  {
    word: 'curious', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈkjʊə.ri.əs/', ar: 'فضولي / محب للاستطلاع', arDetail: 'يرغب في معرفة المزيد وطرح الأسئلة للتعلم', icon: '🔭',
    synonyms: ['interested', 'eager'], antonyms: ['bored'],
    examples: [
      { en: 'Curious children ask great questions in science.', ar: 'يطرح الأطفال المحبون للاستطلاع أسئلة رائعة في العلوم.' },
      { en: 'The kitten was curious about the moving ball.', ar: 'كانت القطة الصغيرة فضولية تجاه الكرة المتحركة.' },
    ],
  },
  {
    word: 'exercise', pos: 'noun / verb', posAr: 'تمرين / يتمرن', phonetic: '/ˈek.sə.saɪz/', ar: 'تمرين رياضي / يتدرب', arDetail: 'نشاط بدني أو تدريبي يقوي الجسم أو العقل', icon: '🏃',
    synonyms: ['practice', 'workout'], antonyms: ['rest'],
    examples: [
      { en: 'Morning exercise keeps us active all day.', ar: 'التمرين الصباحي يبقينا نشيطين طوال اليوم.' },
      { en: 'Let us solve the grammar exercise together.', ar: 'هيا نحل تمرين القواعد معاً.' },
    ],
  },
  {
    word: 'festival', pos: 'noun', posAr: 'اسم', phonetic: '/ˈfes.tɪ.vəl/', ar: 'مهرجان / عيد', arDetail: 'احتفال مميز يجمع الناس بالفرح والثقافة', icon: '🏮',
    synonyms: ['celebration', 'feast'],
    examples: [
      { en: 'Sham El-Nessim is a joyful spring festival in Egypt.', ar: 'شم النسيم احتفال ربيعي مبهج في مصر.' },
      { en: 'We decorate our street during the festival.', ar: 'نزيّن شارعنا خلال العيد.' },
    ],
  },
  {
    word: 'generous', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈdʒen.ər.əs/', ar: 'كريم / معطاء', arDetail: 'يشارك الآخرين ما يملك بسخاء ومحبة', icon: '🎁',
    synonyms: ['kind', 'giving'], antonyms: ['selfish'],
    examples: [
      { en: 'Egyptian people are famous for being generous.', ar: 'يشتهر المصريون بالكرم.' },
      { en: 'The generous boy shared his snacks with a friend.', ar: 'شارك الولد الكريم وجبته مع صديقه.' },
    ],
  },
  {
    word: 'honest', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈɒn.ɪst/', ar: 'صادق / أمين', arDetail: 'يقول الحقيقة دائماً ولا يكذب ولا يغش', icon: '💎',
    synonyms: ['truthful', 'trustworthy'], antonyms: ['dishonest'],
    examples: [
      { en: 'Everyone trusts an honest person.', ar: 'يثق الجميع بالشخص الصادق الأمين.' },
      { en: 'Be honest even when it is difficult.', ar: 'كن صادقاً حتى عندما يكون الأمر صعباً.' },
    ],
  },
  {
    word: 'imagine', pos: 'verb', posAr: 'فعل', phonetic: '/ɪˈmædʒ.ɪn/', ar: 'يتخيل', arDetail: 'يرسم صوراً وأفكاراً جديدة في عقله', icon: '💭',
    synonyms: ['picture', 'dream'],
    examples: [
      { en: 'Imagine flying above the clouds like a bird!', ar: 'تخيّل أنك تطير فوق السحاب كالطائر!' },
      { en: 'Can you imagine life without electricity?', ar: 'هل يمكنك تخيّل الحياة دون كهرباء؟' },
    ],
  },
  {
    word: 'invent', pos: 'verb', posAr: 'فعل', phonetic: '/ɪnˈvent/', ar: 'يخترع', arDetail: 'يصمم شيئاً جديداً لم يكن موجوداً من قبل', icon: '⚙️',
    synonyms: ['create', 'design'],
    examples: [
      { en: 'Scientists invent helpful machines every year.', ar: 'يخترع العلماء آلات مفيدة كل عام.' },
      { en: 'Who invented the first light bulb?', ar: 'مَن اخترع أول مصباح كهربائي؟' },
    ],
  },
  {
    word: 'neighbor', pos: 'noun', posAr: 'اسم', phonetic: '/ˈneɪ.bər/', ar: 'جار / جارة', arDetail: 'الشخص الذي يسكن بالقرب من منزلنا', icon: '🏡',
    examples: [
      { en: 'A good neighbor helps in times of need.', ar: 'الجار الطيب يساعد وقت الحاجة.' },
      { en: 'We greeted our new neighbor with dates and tea.', ar: 'رحّبنا بجارنا الجديد بالتمر والشاي.' },
    ],
  },
  {
    word: 'patient', pos: 'adjective', posAr: 'صفة', phonetic: '/ˈpeɪ.ʃənt/', ar: 'صبور', arDetail: 'ينتظر بهدوء دون غضب أو تسرع', icon: '🕊️',
    synonyms: ['calm'], antonyms: ['impatient'],
    examples: [
      { en: 'Our teacher is very patient when we ask questions.', ar: 'معلمتنا صبورة جداً عندما نطرح الأسئلة.' },
      { en: 'Be patient; good things take time.', ar: 'كن صبوراً؛ فالأشياء الجميلة تأخذ وقتاً.' },
    ],
  },
  {
    word: 'proud', pos: 'adjective', posAr: 'صفة', phonetic: '/praʊd/', ar: 'فخور', arDetail: 'يشعر بالاعتزاز بنجاحه أو بوطنه', icon: '🏆',
    examples: [
      { en: 'I am proud of our ancient Egyptian civilization.', ar: 'أنا فخور بحضارتنا المصرية العريقة.' },
      { en: 'My parents felt proud when I won the medal.', ar: 'شعر والداي بالفخر عندما فزت بالميدالية.' },
    ],
  },
  {
    word: 'share', pos: 'verb', posAr: 'فعل', phonetic: '/ʃeər/', ar: 'يشارك', arDetail: 'يستخدم أو يوزع شيئاً مع الآخرين بروح التعاون', icon: '🤲',
    examples: [
      { en: 'Friends share toys and kind words.', ar: 'يتشارك الأصدقاء الألعاب والكلمات الطيبة.' },
      { en: 'Let us share our ideas on the whiteboard.', ar: 'هيا نشارك أفكارنا على السبورة.' },
    ],
  },
  {
    word: 'success', pos: 'noun', posAr: 'اسم', phonetic: '/səkˈses/', ar: 'النجاح', arDetail: 'تحقيق الهدف بالاجتهاد والمثابرة', icon: '🎓',
    synonyms: ['achievement'], antonyms: ['failure'],
    examples: [
      { en: 'Hard work is the secret of success.', ar: 'العمل الجاد هو سر النجاح.' },
      { en: 'Wishing you great success in your exams!', ar: 'أتمنى لك نجاحاً باهراً في امتحاناتك!' },
    ],
  },
  {
    word: 'volunteer', pos: 'noun / verb', posAr: 'متطوع / يتطوع', phonetic: '/ˌvɒl.ənˈtɪər/', ar: 'يتطوع / متطوع', arDetail: 'يقدم المساعدة لخدمة مجتمعه دون مقابل', icon: '💚',
    examples: [
      { en: 'Students volunteer to plant flowers at school.', ar: 'يتطوع التلاميذ لزراعة الزهور في المدرسة.' },
      { en: 'Being a volunteer teaches teamwork and kindness.', ar: 'التطوع يعلم العمل الجماعي واللطف.' },
    ],
  },
];

function vocabItemToDictEntry(
  found: KidsVocabItem,
  cat: KidsVocabCategory
): EnglishDictEntry {
  return {
    word: found.word,
    pos: cat.id === 'verbs' ? 'verb' : cat.id === 'colors' ? 'adjective / noun' : 'noun',
    posAr: cat.id === 'verbs' ? 'فعل' : cat.id === 'colors' ? 'لون / صفة' : 'اسم',
    phonetic: found.phonetic,
    ar: found.ar,
    arDetail: `كلمة مصورة من موضوع «${cat.titleAr}» في المنهج المصري`,
    icon: found.icon,
    examples: [
      { en: found.example, ar: found.exampleAr },
      { en: `Can you spell "${found.word}"?`, ar: `هل يمكنك تهجئة كلمة "${found.word}"؟` },
    ],
  };
}

// Lookup supporting English exact, Arabic meaning search, Kids Vocab fallback, and prefix/substring match
export function lookupEnglishWord(query: string): EnglishDictEntry | null {
  const clean = query.trim().toLowerCase();
  if (!clean) return null;

  const direct = ENGLISH_DICTIONARY_ENTRIES.find((e) => e.word.toLowerCase() === clean);
  if (direct) return direct;

  for (const cat of KIDS_VOCAB_CATEGORIES) {
    const found = cat.items.find((it) => it.word.toLowerCase() === clean);
    if (found) return vocabItemToDictEntry(found, cat);
  }

  // Arabic exact or substring match in dictionary or vocab
  const arDirect = ENGLISH_DICTIONARY_ENTRIES.find(
    (e) => e.ar.includes(query.trim()) || e.arDetail.includes(query.trim())
  );
  if (arDirect) return arDirect;

  for (const cat of KIDS_VOCAB_CATEGORIES) {
    const foundAr = cat.items.find((it) => it.ar.includes(query.trim()));
    if (foundAr) return vocabItemToDictEntry(foundAr, cat);
  }

  // Partial English prefix / substring match fallback
  const prefixMatch = ENGLISH_DICTIONARY_ENTRIES.find((e) => e.word.toLowerCase().startsWith(clean));
  if (prefixMatch) return prefixMatch;

  for (const cat of KIDS_VOCAB_CATEGORIES) {
    const prefixVocab = cat.items.find((it) => it.word.toLowerCase().startsWith(clean));
    if (prefixVocab) return vocabItemToDictEntry(prefixVocab, cat);
  }

  const subMatch = ENGLISH_DICTIONARY_ENTRIES.find((e) => e.word.toLowerCase().includes(clean));
  if (subMatch) return subMatch;

  return null;
}

export function getSuggestedDictionaryWords(posFilter: 'all' | 'noun' | 'verb' | 'adjective' = 'all'): string[] {
  const filtered =
    posFilter === 'all'
      ? ENGLISH_DICTIONARY_ENTRIES
      : ENGLISH_DICTIONARY_ENTRIES.filter((e) => e.pos.toLowerCase().includes(posFilter));
  return Array.from(new Set(filtered.map((e) => e.word)));
}
