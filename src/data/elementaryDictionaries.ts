// Elementary Arabic Lexicon, Online Dictionary & Translator helpers,
// Phonics (Short & Long Vowels), Basic English Grammar, and Primary Arabic Nahw data.

export interface ArabicLexiconEntry {
  word: string;
  pos: string;
  meaning: string;
  synonym?: string;
  antonym?: string;
  singular?: string;
  plural?: string;
  example: string;
  icon: string;
}

export interface OnlineDictResult {
  query: string;
  detectedLang: 'en' | 'ar';
  englishText: string;
  arabicText: string;
  partOfSpeech?: string;
  partOfSpeechAr?: string;
  phonetic?: string;
  definitionEn?: string;
  example?: string;
  audioUrl?: string;
  source: 'online' | 'hybrid' | 'offline';
}

export function stripArabicDiacritics(input: string): string {
  return input.replace(/[\u064B-\u065F\u0670\u0640]/g, '').trim();
}

export function normalizeArabic(input: string): string {
  return stripArabicDiacritics(input)
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .toLowerCase();
}

async function fetchWithTimeout(url: string, timeoutMs = 5500): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(id);
  }
}

const POS_EN_TO_AR: Record<string, string> = {
  noun: 'اسم',
  verb: 'فعل',
  adjective: 'صفة',
  adverb: 'ظرف / حال',
  pronoun: 'ضمير',
  preposition: 'حرف جر',
  conjunction: 'حرف عطف',
  interjection: 'أسلوب تعجب',
  determiner: 'أداة تعريف/إشارة',
  exclamation: 'صيغة نداء/تعجب',
};

const QUICK_BILINGUAL_BANK: Array<{
  en: string;
  ar: string;
  pos: string;
  defEn: string;
  ex: string;
}> = [
  { en: 'school', ar: 'مَدْرَسَة', pos: 'noun', defEn: 'A place where children go to learn.', ex: 'I go to school every morning.' },
  { en: 'teacher', ar: 'مُعَلِّم / مُعَلِّمَة', pos: 'noun', defEn: 'A person who helps students learn new things.', ex: 'Our teacher explains the lesson clearly.' },
  { en: 'student', ar: 'طَالِب / تِلْمِيذ', pos: 'noun', defEn: 'A person who is studying at a school.', ex: 'Every student has a notebook.' },
  { en: 'book', ar: 'كِتَاب', pos: 'noun', defEn: 'Pages bound together with words or pictures to read.', ex: 'She reads an interesting book.' },
  { en: 'pen', ar: 'قَلَم حِبْر', pos: 'noun', defEn: 'A tool used for writing with ink.', ex: 'Write your name with a blue pen.' },
  { en: 'pencil', ar: 'قَلَم رَصَاص', pos: 'noun', defEn: 'A wooden tool used for writing or drawing.', ex: 'I draw a triangle with a pencil.' },
  { en: 'apple', ar: 'تُفَّاحَة', pos: 'noun', defEn: 'A sweet red, green, or yellow fruit.', ex: 'An apple a day keeps you healthy.' },
  { en: 'water', ar: 'مَاء', pos: 'noun', defEn: 'A clear liquid that we drink every day.', ex: 'Drink plenty of clean water.' },
  { en: 'sun', ar: 'شَمْس', pos: 'noun', defEn: 'The bright star that gives Earth light and warmth.', ex: 'The sun shines brightly in the sky.' },
  { en: 'moon', ar: 'قَمَر', pos: 'noun', defEn: 'The bright object seen in the sky at night.', ex: 'Look at the full moon tonight.' },
  { en: 'cat', ar: 'قِطَّة', pos: 'noun', defEn: 'A small furry pet animal that says meow.', ex: 'The little cat is sleeping on the mat.' },
  { en: 'dog', ar: 'كَلْب', pos: 'noun', defEn: 'A friendly animal often kept as a pet.', ex: 'The dog runs fast in the park.' },
  { en: 'happy', ar: 'سَعِيد / مَسْرُور', pos: 'adjective', defEn: 'Feeling joyful and pleased.', ex: 'I am happy to learn with my friends.' },
  { en: 'read', ar: 'يَقْرَأ', pos: 'verb', defEn: 'To look at written words and understand them.', ex: 'We read a new story every week.' },
  { en: 'write', ar: 'يَكْتُب', pos: 'verb', defEn: 'To form letters or words on paper or a board.', ex: 'Please write the answer on the board.' },
  { en: 'play', ar: 'يَلْعَب', pos: 'verb', defEn: 'To take part in a fun game or activity.', ex: 'The children play together at break time.' },
  { en: 'friend', ar: 'صَدِيق', pos: 'noun', defEn: 'Someone you like, trust, and enjoy being with.', ex: 'Sara is my best friend.' },
  { en: 'family', ar: 'عَائِلَة / أُسْرَة', pos: 'noun', defEn: 'Parents, children, and relatives living or caring together.', ex: 'I love my wonderful family.' },
  { en: 'beautiful', ar: 'جَمِيل', pos: 'adjective', defEn: 'Very pleasant to look at or hear.', ex: 'What a beautiful morning!' },
  { en: 'butterfly', ar: 'فَرَاشَة', pos: 'noun', defEn: 'An insect with large, colorful wings.', ex: 'A yellow butterfly landed on the flower.' },
  { en: 'classroom', ar: 'فَصْل دِرَاسِيّ', pos: 'noun', defEn: 'A room in a school where lessons take place.', ex: 'Our classroom is clean and bright.' },
  { en: 'learn', ar: 'يَتَعَلَّم', pos: 'verb', defEn: 'To gain knowledge or a new skill.', ex: 'We learn English and Arabic at school.' },
  { en: 'good morning', ar: 'صَبَاحُ الخَيْر', pos: 'exclamation', defEn: 'A polite greeting used in the morning.', ex: 'Good morning, class!' },
  { en: 'thank you', ar: 'شُكْراً لَكَ', pos: 'exclamation', defEn: 'A polite expression used to show gratitude.', ex: 'Thank you for helping me.' },
];

export async function lookupEnglishOnlineDictionary(rawInput: string): Promise<OnlineDictResult> {
  const query = rawInput.trim();
  const isArabicInput = /[\u0600-\u06FF]/.test(query);
  const detectedLang: 'en' | 'ar' = isArabicInput ? 'ar' : 'en';
  const cleanLower = query.toLowerCase();

  // Check curated instant elementary bank first
  const localMatch = QUICK_BILINGUAL_BANK.find((item) =>
    isArabicInput
      ? normalizeArabic(item.ar).includes(normalizeArabic(query)) ||
        normalizeArabic(query) === normalizeArabic(item.ar.split('/')[0])
      : item.en.toLowerCase() === cleanLower
  );

  let englishText = isArabicInput ? localMatch?.en || '' : query;
  let arabicText = isArabicInput ? query : localMatch?.ar || '';
  let partOfSpeech = localMatch?.pos;
  let phonetic: string | undefined;
  let definitionEn = localMatch?.defEn;
  let example = localMatch?.ex;
  let audioUrl: string | undefined;
  let onlineSuccess = false;

  // Step 1: Online Translation via MyMemory (CORS-enabled)
  try {
    const langPair = isArabicInput ? 'ar|en' : 'en|ar';
    const transRes = await fetchWithTimeout(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=${encodeURIComponent(langPair)}`
    );
    if (transRes.ok) {
      const transJson = (await transRes.json()) as {
        responseData?: { translatedText?: string };
      };
      const translated = transJson?.responseData?.translatedText?.trim();
      if (translated && translated.toLowerCase() !== cleanLower) {
        onlineSuccess = true;
        if (isArabicInput) {
          englishText = localMatch?.en || translated;
        } else {
          arabicText = localMatch?.ar || translated;
        }
      }
    }
  } catch {
    // Fallback gracefully to local match or partial result
  }

  // Step 2: If single English word is available, fetch rich dictionary entry (part of speech, phonetic, simple meaning & example, audio)
  const singleEnWord = englishText.trim().split(/\s+/)[0]?.replace(/[^a-zA-Z'-]/g, '') || '';
  const isSingleWordQuery = !englishText.trim().includes(' ') && singleEnWord.length >= 2;

  if (isSingleWordQuery) {
    try {
      const dictRes = await fetchWithTimeout(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(singleEnWord.toLowerCase())}`
      );
      if (dictRes.ok) {
        const entries = (await dictRes.json()) as Array<{
          phonetic?: string;
          phonetics?: Array<{ text?: string; audio?: string }>;
          meanings?: Array<{
            partOfSpeech?: string;
            definitions?: Array<{ definition?: string; example?: string }>;
          }>;
        }>;
        const first = entries?.[0];
        if (first) {
          onlineSuccess = true;
          phonetic =
            first.phonetic ||
            first.phonetics?.find((p) => p.text)?.text ||
            phonetic;
          const foundAudio = first.phonetics?.find((p) => p.audio && p.audio.length > 0)?.audio;
          if (foundAudio) audioUrl = foundAudio;

          const firstMeaning = first.meanings?.[0];
          if (firstMeaning) {
            if (firstMeaning.partOfSpeech) {
              partOfSpeech = firstMeaning.partOfSpeech;
            }
            const defWithEx = firstMeaning.definitions?.find((d) => d.example) || firstMeaning.definitions?.[0];
            if (defWithEx?.definition && !definitionEn) {
              definitionEn = defWithEx.definition;
            }
            if (defWithEx?.example && !example) {
              example = defWithEx.example;
            }
          }
        }
      }
    } catch {
      // SpeechSynthesis fallback remains always available
    }
  }

  if (!englishText) englishText = query;
  if (!arabicText) arabicText = isArabicInput ? query : '—';
  if (!example && englishText) {
    example =
      englishText.split(/\s+/).length === 1
        ? `This is "${englishText}".`
        : englishText;
  }

  const posKey = (partOfSpeech || '').toLowerCase();
  return {
    query,
    detectedLang,
    englishText,
    arabicText,
    partOfSpeech: partOfSpeech || (englishText.includes(' ') ? 'phrase' : undefined),
    partOfSpeechAr: POS_EN_TO_AR[posKey] || (englishText.includes(' ') ? 'جملة / عبارة' : undefined),
    phonetic,
    definitionEn,
    example,
    audioUrl,
    source: onlineSuccess ? (localMatch ? 'hybrid' : 'online') : 'offline',
  };
}

// ---------------------------------------------------------------------------
// PHONICS FOUNDATION DATA (Short Vowels + Long Vowels & Magic-E Comparison)
// ---------------------------------------------------------------------------
export interface ShortVowelGroup {
  vowel: 'a' | 'e' | 'i' | 'o' | 'u';
  ipa: string;
  arCue: string;
  color: string;
  words: Array<{ c1: string; v: string; c2: string; word: string; ar: string; icon: string }>;
}

export const SHORT_VOWEL_DATA: ShortVowelGroup[] = [
  {
    vowel: 'a',
    ipa: '/æ/',
    arCue: 'صوت قصير مفتوح مثل (أَ)',
    color: 'from-rose-500 to-orange-500',
    words: [
      { c1: 'c', v: 'a', c2: 't', word: 'cat', ar: 'قطة', icon: '🐱' },
      { c1: 'h', v: 'a', c2: 't', word: 'hat', ar: 'قبعة', icon: '🎩' },
      { c1: 'm', v: 'a', c2: 'p', word: 'map', ar: 'خريطة', icon: '🗺️' },
      { c1: 'b', v: 'a', c2: 'g', word: 'bag', ar: 'حقيبة', icon: '🎒' },
      { c1: 'p', v: 'a', c2: 'n', word: 'pan', ar: 'مقلاة', icon: '🍳' },
      { c1: 'f', v: 'a', c2: 'n', word: 'fan', ar: 'مروحة', icon: '🪭' },
    ],
  },
  {
    vowel: 'e',
    ipa: '/ɛ/',
    arCue: 'صوت قصير خفيف مثل (إِ)',
    color: 'from-sky-500 to-blue-600',
    words: [
      { c1: 'b', v: 'e', c2: 'd', word: 'bed', ar: 'سرير', icon: '🛏️' },
      { c1: 'p', v: 'e', c2: 'n', word: 'pen', ar: 'قلم', icon: '🖊️' },
      { c1: 'r', v: 'e', c2: 'd', word: 'red', ar: 'أحمر', icon: '🔴' },
      { c1: 'h', v: 'e', c2: 'n', word: 'hen', ar: 'دجاجة', icon: '🐔' },
      { c1: 'n', v: 'e', c2: 't', word: 'net', ar: 'شبكة', icon: '🥅' },
      { c1: 't', v: 'e', c2: 'n', word: 'ten', ar: 'عشرة', icon: '🔟' },
    ],
  },
  {
    vowel: 'i',
    ipa: '/ɪ/',
    arCue: 'صوت قصير مكسور سريع',
    color: 'from-emerald-500 to-teal-600',
    words: [
      { c1: 'p', v: 'i', c2: 'g', word: 'pig', ar: 'خنزير صغير', icon: '🐷' },
      { c1: 's', v: 'i', c2: 't', word: 'sit', ar: 'يجلس', icon: '🪑' },
      { c1: 'p', v: 'i', c2: 'n', word: 'pin', ar: 'دبوس', icon: '📌' },
      { c1: 's', v: 'i', c2: 'x', word: 'six', ar: 'ستة', icon: '6️⃣' },
      { c1: 'l', v: 'i', c2: 'p', word: 'lip', ar: 'شفة', icon: '👄' },
      { c1: 'b', v: 'i', c2: 'n', word: 'bin', ar: 'سلة', icon: '🗑️' },
    ],
  },
  {
    vowel: 'o',
    ipa: '/ɒ/',
    arCue: 'صوت قصير مضموم دائري',
    color: 'from-amber-500 to-orange-600',
    words: [
      { c1: 'd', v: 'o', c2: 'g', word: 'dog', ar: 'كلب', icon: '🐶' },
      { c1: 'b', v: 'o', c2: 'x', word: 'box', ar: 'صندوق', icon: '📦' },
      { c1: 'f', v: 'o', c2: 'x', word: 'fox', ar: 'ثعلب', icon: '🦊' },
      { c1: 'h', v: 'o', c2: 't', word: 'hot', ar: 'ساخن', icon: '🔥' },
      { c1: 'p', v: 'o', c2: 't', word: 'pot', ar: 'إناء', icon: '🍲' },
      { c1: 'm', v: 'o', c2: 'p', word: 'mop', ar: 'ممسحة', icon: '🧹' },
    ],
  },
  {
    vowel: 'u',
    ipa: '/ʌ/',
    arCue: 'صوت قصير خفيف مفتوح للأعلى',
    color: 'from-violet-500 to-purple-600',
    words: [
      { c1: 's', v: 'u', c2: 'n', word: 'sun', ar: 'شمس', icon: '☀️' },
      { c1: 'c', v: 'u', c2: 'p', word: 'cup', ar: 'كوب', icon: '🥤' },
      { c1: 'b', v: 'u', c2: 's', word: 'bus', ar: 'حافلة', icon: '🚌' },
      { c1: 'b', v: 'u', c2: 'g', word: 'bug', ar: 'حشرة', icon: '🐞' },
      { c1: 'r', v: 'u', c2: 'g', word: 'rug', ar: 'سجادة', icon: '🧶' },
      { c1: 'h', v: 'u', c2: 't', word: 'hut', ar: 'كوخ', icon: '🛖' },
    ],
  },
];

export interface LongVowelComparison {
  pattern: string;
  kind: 'magic-e' | 'team';
  vowelLabel: string;
  shortWord: string;
  shortAr: string;
  shortIcon: string;
  longWord: string;
  longAr: string;
  longIcon: string;
  ruleAr: string;
  ruleEn: string;
}

export const LONG_VOWEL_COMPARISONS: LongVowelComparison[] = [
  {
    pattern: 'a_e',
    kind: 'magic-e',
    vowelLabel: 'Long A (/eɪ/)',
    shortWord: 'cap',
    shortAr: 'قبعة',
    shortIcon: '🧢',
    longWord: 'cape',
    longAr: 'رداء البطل',
    longIcon: '🦸',
    ruleAr: 'حرف e السحري يجعل a تنطق باسمها الطويل!',
    ruleEn: 'Magic E makes "a" say its long name /eɪ/.',
  },
  {
    pattern: 'a_e',
    kind: 'magic-e',
    vowelLabel: 'Long A (/eɪ/)',
    shortWord: 'tap',
    shortAr: 'صنبور',
    shortIcon: '🚰',
    longWord: 'tape',
    longAr: 'شريط لاصق',
    longIcon: '🎞️',
    ruleAr: 'أضفنا e في النهاية فتحوّل النطق من قصير لطويل.',
    ruleEn: 'Silent E changes short /æ/ to long /eɪ/.',
  },
  {
    pattern: 'i_e',
    kind: 'magic-e',
    vowelLabel: 'Long I (/aɪ/)',
    shortWord: 'kit',
    shortAr: 'حقيبة عدة',
    shortIcon: '🧰',
    longWord: 'kite',
    longAr: 'طائرة ورقية',
    longIcon: '🪁',
    ruleAr: 'حرف e الصامت يجعل i طويلة كما في اسمها (آي).',
    ruleEn: 'Magic E turns short /ɪ/ into long /aɪ/.',
  },
  {
    pattern: 'o_e',
    kind: 'magic-e',
    vowelLabel: 'Long O (/oʊ/)',
    shortWord: 'hop',
    shortAr: 'يقفز',
    shortIcon: '🐇',
    longWord: 'hope',
    longAr: 'أمل',
    longIcon: '🌟',
    ruleAr: 'حرف e الصامت يمد صوت o (أوو).',
    ruleEn: 'Magic E turns short /ɒ/ into long /oʊ/.',
  },
  {
    pattern: 'u_e',
    kind: 'magic-e',
    vowelLabel: 'Long U (/juː/)',
    shortWord: 'cub',
    shortAr: 'شبل',
    shortIcon: '🦁',
    longWord: 'cube',
    longAr: 'مكعب',
    longIcon: '🧊',
    ruleAr: 'حرف e الصامت يمد صوت u (يوو).',
    ruleEn: 'Magic E turns short /ʌ/ into long /juː/.',
  },
  {
    pattern: 'ai',
    kind: 'team',
    vowelLabel: 'Team ai (/eɪ/)',
    shortWord: 'ran',
    shortAr: 'جرى',
    shortIcon: '🏃',
    longWord: 'rain',
    longAr: 'مطر',
    longIcon: '🌧️',
    ruleAr: 'الحرفان ai معاً ينطقان صوت A الطويل.',
    ruleEn: 'Vowel team "ai" makes the long A sound.',
  },
  {
    pattern: 'ay',
    kind: 'team',
    vowelLabel: 'Team ay (/eɪ/)',
    shortWord: 'sad',
    shortAr: 'حزين',
    shortIcon: '😔',
    longWord: 'play',
    longAr: 'يلعب',
    longIcon: '⚽',
    ruleAr: 'الحرفان ay في نهاية الكلمة ينطقان صوت A الطويل.',
    ruleEn: 'Vowel team "ay" at the end makes the long A sound.',
  },
  {
    pattern: 'ee',
    kind: 'team',
    vowelLabel: 'Team ee (/iː/)',
    shortWord: 'bed',
    shortAr: 'سرير',
    shortIcon: '🛏️',
    longWord: 'bee',
    longAr: 'نحلة',
    longIcon: '🐝',
    ruleAr: 'الحرفان ee معاً ينطقان صوت E الطويل الممدود.',
    ruleEn: 'Double "ee" always makes the long E sound.',
  },
  {
    pattern: 'ea',
    kind: 'team',
    vowelLabel: 'Team ea (/iː/)',
    shortWord: 'red',
    shortAr: 'أحمر',
    shortIcon: '🔴',
    longWord: 'read',
    longAr: 'يقرأ',
    longIcon: '📖',
    ruleAr: 'الحرفان ea غالباً ينطقان صوت E الطويل الممدود.',
    ruleEn: 'Vowel team "ea" usually makes the long E sound.',
  },
  {
    pattern: 'oa',
    kind: 'team',
    vowelLabel: 'Team oa (/oʊ/)',
    shortWord: 'got',
    shortAr: 'حصل على',
    shortIcon: '🎁',
    longWord: 'goat',
    longAr: 'ماعز',
    longIcon: '🐐',
    ruleAr: 'الحرفان oa معاً ينطقان صوت O الطويل.',
    ruleEn: 'Vowel team "oa" makes the long O sound.',
  },
  {
    pattern: 'ow',
    kind: 'team',
    vowelLabel: 'Team ow (/oʊ/)',
    shortWord: 'not',
    shortAr: 'ليس',
    shortIcon: '🚫',
    longWord: 'snow',
    longAr: 'ثلج',
    longIcon: '❄️',
    ruleAr: 'الحرفان ow ينطقان أحياناً صوت O الطويل مثل snow.',
    ruleEn: 'Vowel team "ow" can make the long O sound as in snow.',
  },
  {
    pattern: 'ue',
    kind: 'team',
    vowelLabel: 'Team ue (/uː/)',
    shortWord: 'bug',
    shortAr: 'حشرة',
    shortIcon: '🐞',
    longWord: 'blue',
    longAr: 'أزرق',
    longIcon: '🔵',
    ruleAr: 'الحرفان ue في آخر الكلمة ينطقان صوت U الطويل.',
    ruleEn: 'Vowel team "ue" makes the long U sound.',
  },
  {
    pattern: 'oo',
    kind: 'team',
    vowelLabel: 'Team oo (/uː/)',
    shortWord: 'pot',
    shortAr: 'إناء',
    shortIcon: '🍲',
    longWord: 'moon',
    longAr: 'قمر',
    longIcon: '🌙',
    ruleAr: 'الحرفان oo معاً يمدان الصوت مثل الكلمة الطويلة moon.',
    ruleEn: 'Double "oo" makes the long /uː/ sound in moon.',
  },
];

// ---------------------------------------------------------------------------
// ELEMENTARY ARABIC LEXICON (المعجم العربي المبسط للمرحلة الابتدائية)
// ---------------------------------------------------------------------------
export const ELEMENTARY_ARABIC_LEXICON: ArabicLexiconEntry[] = [
  { word: 'مَدْرَسَة', pos: 'اسم', meaning: 'مَكَانٌ نَذْهَبُ إِلَيْهِ لِلتَّعَلُّمِ وَتَحْصِيلِ العِلْمِ وَالمَعْرِفَةِ.', synonym: 'مَعْهَد / كُتَّاب', plural: 'مَدَارِس', example: 'أَذْهَبُ إِلَى المَدْرَسَةِ كُلَّ صَبَاحٍ.', icon: '🏫' },
  { word: 'مُعَلِّم', pos: 'اسم', meaning: 'الشَّخْصُ الَّذِي يُعَلِّمُ التَّلَامِيذَ القِرَاءَةَ وَالكِتَابَةَ وَالأَخْلَاقَ.', synonym: 'مُدَرِّس / أُسْتَاذ', antonym: 'تِلْمِيذ / طَالِب', plural: 'مُعَلِّمُون', example: 'المُعَلِّمُ يَشْرَحُ الدَّرْسَ بِوُضُوحٍ.', icon: '👩‍🏫' },
  { word: 'تِلْمِيذ', pos: 'اسم', meaning: 'الطِّفْلُ أَوِ الطَّالِبُ الَّذِي يَتَعَلَّمُ فِي المَدْرَسَةِ.', synonym: 'طَالِب / دَارِس', antonym: 'مُعَلِّم', plural: 'تَلَامِيذ', example: 'التِّلْمِيذُ المُجْتَهِدُ يُحِبُّ القِرَاءَةَ.', icon: '🧑‍🎓' },
  { word: 'كِتَاب', pos: 'اسم', meaning: 'أَوْرَاقٌ مَجْمُوعَةٌ وَمُجَلَّدَةٌ تَحْتَوِي عَلَى مَعْلُومَاتٍ أَوْ قِصَصٍ.', synonym: 'مُؤَلَّف / سِفْر', plural: 'كُتُب', example: 'فَتَحْتُ الكِتَابَ لِأَقْرَأَ القِصَّةَ.', icon: '📖' },
  { word: 'قَلَم', pos: 'اسم', meaning: 'أَدَاةٌ نَسْتَخْدِمُهَا فِي الكِتَابَةِ وَالرَّسْمِ عَلَى الوَرَقِ.', synonym: 'يَرَاع', plural: 'أَقْلَام', example: 'أَكْتُبُ الوَاجِبَ بِقَلَمٍ جَمِيلٍ.', icon: '🖊️' },
  { word: 'صَدِيق', pos: 'اسم', meaning: 'الشَّخْصُ الَّذِي تُحِبُّهُ وَيَتَعَاوَنُ مَعَكَ فِي الخَيْرِ.', synonym: 'رَفِيق / خَلِيل', antonym: 'عَدُوّ', plural: 'أَصْدِقَاء', example: 'الصَّدِيقُ الوَفِيُّ يُسَاعِدُ صَدِيقَهُ.', icon: '🤝' },
  { word: 'عِلْم', pos: 'اسم', meaning: 'المَعْرِفَةُ الصَّحِيحَةُ وَالفَهْمُ الَّذِي يَنْفَعُ الإِنْسَانَ.', synonym: 'مَعْرِفَة / دِرَايَة', antonym: 'جَهْل', plural: 'عُلُوم', example: 'العِلْمُ نُورٌ يَهْدِي النَّاسَ.', icon: '💡' },
  { word: 'شَمْس', pos: 'اسم', meaning: 'النَّجْمُ المُضِيءُ الَّذِي يَمْنَحُ الأَرْضَ الضَّوْءَ وَالدِّفْءَ نَهَاراً.', synonym: 'ذُكَاء', plural: 'شُمُوس', example: 'تُشْرِقُ الشَّمْسُ فِي الصَّبَاحِ.', icon: '☀️' },
  { word: 'قَمَر', pos: 'اسم', meaning: 'جِسْمٌ سَمَاوِيٌّ يُضِيءُ فِي السَّمَاءِ لَيْلاً.', synonym: 'بَدْر (عِنْدَ اكْتِمَالِهِ)', plural: 'أَقْمَار', example: 'يَظْهَرُ القَمَرُ مُضِيئاً فِي اللَّيْلِ.', icon: '🌙' },
  { word: 'نَهْر', pos: 'اسم', meaning: 'مَجْرًى مَائِيٌّ عَذْبٌ يَجْرِي عَلَى سَطْحِ الأَرْضِ.', plural: 'أَنْهَار', example: 'نَهْرُ النِّيلِ مَصْدَرُ الخَيْرِ لِمِصْرَ.', icon: '🏞️' },
  { word: 'بَحْر', pos: 'اسم', meaning: 'مِسَاحَةٌ وَاسِعَةٌ مِنَ المَاءِ المَالِحِ تَعِيشُ فِيهَا الأَسْمَاكُ.', synonym: 'يَمّ', plural: 'بِحَار / بُحُور', example: 'سَبَحْنَا فِي البَحْرِ صَيْفاً.', icon: '🌊' },
  { word: 'شَجَرَة', pos: 'اسم', meaning: 'نَبَاتٌ كَبِيرٌ لَهُ سَاقٌ خَشَبِيَّةٌ وَأَغْصَانٌ وَأَوْرَاقٌ خَضْرَاءُ.', plural: 'أَشْجَار', example: 'الشَّجَرَةُ تُعْطِينَا الظِّلَّ وَالثِّمَارَ.', icon: '🌳' },
  { word: 'زَهْرَة', pos: 'اسم', meaning: 'نَبْتَةٌ مُلَوَّنَةٌ ذَاتُ رَائِحَةٍ طَيِّبَةٍ تَتَفَتَّحُ فِي الرَّبِيعِ.', synonym: 'وَرْدَة', plural: 'أَزْهَار / زُهُور', example: 'تَتَفَتَّحُ الزَّهْرَةُ فِي الحَدِيقَةِ.', icon: '🌸' },
  { word: 'بَيْت', pos: 'اسم', meaning: 'المَكَانُ الَّذِي نَسْكُنُ فِيهِ مَعَ أُسْرَتِنَا وَنَشْعُرُ فِيهِ بِالأَمَانِ.', synonym: 'مَنْزِل / دَار', plural: 'بُيُوت', example: 'بَيْتُنَا نَظِيفٌ وَمُرَتَّبٌ.', icon: '🏠' },
  { word: 'وَطَن', pos: 'اسم', meaning: 'البَلَدُ الَّذِي وُلِدْنَا فِيهِ وَنَعِيشُ عَلَى أَرْضِهِ وَنُحِبُّهُ.', synonym: 'دِيَار / بَلَد', plural: 'أَوْطَان', example: 'نَحْنُ نُحِبُّ وَطَنَنَا وَنُحَافِظُ عَلَيْهِ.', icon: '🇪🇬' },
  { word: 'سَعِيد', pos: 'صفة', meaning: 'مَسْرُورٌ وَفَرِحٌ بِشَيْءٍ طَيِّبٍ.', synonym: 'فَرِح / مَسْرُور / مُبْتَهِج', antonym: 'حَزِين / تَعِيس', plural: 'سُعَدَاء', example: 'أَنَا سَعِيدٌ بِنَجَاحِي فِي الاِمْتِحَانِ.', icon: '😊' },
  { word: 'جَمِيل', pos: 'صفة', meaning: 'حَسَنُ المَنْظَرِ الَّذِي يُسِرُّ العَيْنَ وَالقَلْبَ.', synonym: 'حَسَن / رَائِع / بَدِيع', antonym: 'قَبِيح', plural: 'جَمِيلُون', example: 'هٰذَا مَنْظَرٌ طَبِيعِيٌّ جَمِيلٌ.', icon: '✨' },
  { word: 'شُجَاع', pos: 'صفة', meaning: 'قَوِيُّ القَلْبِ لَا يَخَافُ عِنْدَ الشَّدَائِدِ وَيَقُولُ الحَقَّ.', synonym: 'جَرِيء / مِقْدَام', antonym: 'جَبَان / خَائِف', plural: 'شُجْعَان', example: 'الجُنْدِيُّ شُجَاعٌ فِي الدِّفَاعِ عَنْ وَطَنِهِ.', icon: '🦁' },
  { word: 'نَشِيط', pos: 'صفة', meaning: 'يَعْمَلُ بِحَيَوِيَّةٍ وَهِمَّةٍ دُونَ كَسَلٍ.', synonym: 'مُجْتَهِد / حَيَوِيّ', antonym: 'كَسُول / خَامِل', plural: 'نُشَطَاء', example: 'النَّحْلَةُ نَشِيطَةٌ فِي جَمْعِ الرَّحِيقِ.', icon: '🐝' },
  { word: 'صَادِق', pos: 'صفة', meaning: 'الَّذِي يَقُولُ الحَقِيقَةَ دَائِماً وَلَا يَكْذِبُ.', synonym: 'أَمِين / مُخْلِص', antonym: 'كَاذِب', plural: 'صَادِقُون', example: 'يُحِبُّ اللهُ التِّلْمِيذَ الصَّادِقَ.', icon: '💎' },
  { word: 'كَتَبَ', pos: 'فعل', meaning: 'خَطَّ الحُرُوفَ وَالكَلِمَاتِ بِالقَلَمِ أَوْ عَلَى اللَّوْحِ.', synonym: 'دَوَّنَ / سَطَّرَ', antonym: 'مَحَا / مَسَحَ', example: 'كَتَبَ أَحْمَدُ الدَّرْسَ بِخَطٍّ جَمِيلٍ.', icon: '✍️' },
  { word: 'قَرَأَ', pos: 'فعل', meaning: 'نَطَقَ الكَلِمَاتِ المَكْتُوبَةَ وَفَهِمَ مَعْنَاهَا.', synonym: 'تَلَا / طَالَعَ', example: 'قَرَأَتْ سَلْمَى قِصَّةً مُفِيدَةً.', icon: '📚' },
  { word: 'تَعَاوَنَ', pos: 'فعل', meaning: 'سَاعَدَ بَعْضُهُمْ بَعْضاً لِإِنْجَازِ العَمَلِ بِسُهُولَةٍ.', synonym: 'تَسَاعَدَ / تَضَامَنَ', antonym: 'تَخَاذَلَ / تَفَرَّقَ', example: 'تَعَاوَنَ الأَصْدِقَاءُ فِي تَنْظِيفِ الفَصْلِ.', icon: '🤲' },
  { word: 'نَظِيف', pos: 'صفة', meaning: 'خَالٍ مِنَ الأَوْسَاخِ وَالغُبَارِ وَمُرَتَّبٌ.', synonym: 'طَاهِر / نَقِيّ', antonym: 'وَسِخ / مُلَوَّث', example: 'النَّظَافَةُ تُحَافِظُ عَلَى صِحَّتِنَا.', icon: '🧼' },
  { word: 'كَبِير', pos: 'صفة', meaning: 'ضَخْمُ الحَجْمِ أَوْ كَثِيرُ العُمْرِ وَالمِقْدَارِ.', synonym: 'ضَخْم / عَظِيم', antonym: 'صَغِير', plural: 'كِبَار', example: 'الفِيلُ حَيَوَانٌ كَبِيرُ الحَجْمِ.', icon: '🐘' },
  { word: 'صَغِير', pos: 'صفة', meaning: 'قَلِيلُ الحَجْمِ أَوْ قَلِيلُ العُمْرِ.', synonym: 'ضَئِيل', antonym: 'كَبِير', plural: 'صِغَار', example: 'العُصْفُورُ الصَّغِيرُ يَطِيرُ فِي السَّمَاءِ.', icon: '🐤' },
  { word: 'طَوِيل', pos: 'صفة', meaning: 'مُمْتَدٌّ فِي الِارْتِفَاعِ أَوِ المَسَافَةِ أَوِ الزَّمَنِ.', synonym: 'مُمْتَدّ / مَدِيد', antonym: 'قَصِير', plural: 'طِوَال', example: 'الزَّرَافَةُ رَقَبَتُهَا طَوِيلَةٌ.', icon: '🦒' },
  { word: 'سَرِيع', pos: 'صفة', meaning: 'يَتَحَرَّكُ أَوْ يَقْطَعُ المَسَافَةَ فِي وَقْتٍ قَلِيلٍ.', synonym: 'عَاجِل / خَفِيف', antonym: 'بَطِيء', plural: 'سِرَاع', example: 'القِطَارُ وَسِيلَةُ سَفَرٍ سَرِيعَةٌ.', icon: '🚄' },
  { word: 'جَدِيد', pos: 'صفة', meaning: 'حَدِيثُ الصُّنْعِ وَلَمْ يُسْتَعْمَلْ مِنْ قَبْلُ.', synonym: 'حَدِيث', antonym: 'قَدِيم', plural: 'جُدُد', example: 'اِشْتَرَيْتُ حَقِيبَةً مَدْرَسِيَّةً جَدِيدَةً.', icon: '🎒' },
  { word: 'نُور', pos: 'اسم', meaning: 'الضَّوْءُ الَّذِي يُنِيرُ المَكَانَ فَنَرَى بِهِ الأَشْيَاءَ.', synonym: 'ضِيَاء / إِشْرَاق', antonym: 'ظَلَام', plural: 'أَنْوَار', example: 'نُورُ الشَّمْسِ يُضِيءُ الكَوْكَبَ.', icon: '🌟' },
  { word: 'حَدِيقَة', pos: 'اسم', meaning: 'مَكَانٌ وَاسِعٌ مَزْرُوعٌ بِالأَشْجَارِ وَالأَزْهَارِ.', synonym: 'بُسْتَان / رَوْضَة', plural: 'حَدَائِق', example: 'لَعِبْنَا فِي الحَدِيقَةِ الخَضْرَاءِ.', icon: '🌷' },
  { word: 'عُصْفُور', pos: 'اسم', meaning: 'طَائِرٌ صَغِيرٌ جَمِيلُ الصَّوْتِ يُغَرِّدُ فَوْقَ الأَغْصَانِ.', synonym: 'طَائِر صَغِير', plural: 'عَصَافِير', example: 'يُغَرِّدُ العُصْفُورُ فَوْقَ الشَّجَرَةِ.', icon: '🐦' },
  { word: 'طَعَام', pos: 'اسم', meaning: 'مَا نَأْكُلُهُ لِنَحْصُلَ عَلَى الطَّاقَةِ وَالصِّحَّةِ.', synonym: 'غِذَاء / قُوت', plural: 'أَطْعِمَة', example: 'تَنَاوُلُ الطَّعَامِ الصِّحِّيِّ يُقَوِّي الجِسْمَ.', icon: '🥗' },
  { word: 'صِحَّة', pos: 'اسم', meaning: 'سَلَامَةُ الجِسْمِ وَالعَقْلِ مِنَ الأَمْرَاضِ.', synonym: 'عَافِيَة / سَلَامَة', antonym: 'مَرَض / سَقَم', example: 'الصِّحَّةُ تَاجٌ فَوْقَ رُؤُوسِ الأَصِحَّاءِ.', icon: '💚' },
  { word: 'أَمَل', pos: 'اسم', meaning: 'التَّفَاؤُلُ وَتَوَقُّعُ حُدُوثِ الخَيْرِ فِي المُسْتَقْبَلِ.', synonym: 'رَجَاء / تَفَاؤُل', antonym: 'يَأْس / قُنُوط', plural: 'آمَال', example: 'بِالعَمَلِ وَالأَمَلِ نُحَقِّقُ النَّجَاحَ.', icon: '🌈' },
  { word: 'نَجَاح', pos: 'اسم', meaning: 'الوُصُولُ إِلَى الهَدَفِ وَتَحْقِيقُ التَّفَوُّقِ.', synonym: 'تَفَوُّق / فَوْز', antonym: 'فَشَل / رُسُوب', example: 'المُذَاكَرَةُ بِانْتِظَامٍ طَرِيقُ النَّجَاحِ.', icon: '🏆' },
  { word: 'وَقْت', pos: 'اسم', meaning: 'الزَّمَنُ الَّذِي نَعِيشُ فِيهِ وَيَجِبُ تَنْظِيمُهُ.', synonym: 'زَمَن / حِين', plural: 'أَوْقَات', example: 'نُحَافِظُ عَلَى الوَقْتِ وَلَا نُضَيِّعُهُ.', icon: '⏰' },
  { word: 'قَوِيّ', pos: 'صفة', meaning: 'ذُو قُوَّةٍ وَصَلَابَةٍ فِي الجِسْمِ أَوِ الإِرَادَةِ.', synonym: 'شَدِيد / مَتِين', antonym: 'ضَعِيف', plural: 'أَقْوِيَاء', example: 'الرِّيَاضَةُ تَجْعَلُ الجِسْمَ قَوِيّاً.', icon: '💪' },
  { word: 'كَثِير', pos: 'صفة', meaning: 'وَافِرُ العَدَدِ أَوِ المِقْدَارِ.', synonym: 'وَفِير / غَزِير', antonym: 'قَلِيل / نَادِر', example: 'فِي المَكْتَبَةِ كُتُبٌ كَثِيرَةٌ.', icon: '📚' },
  { word: 'مُفِيد', pos: 'صفة', meaning: 'يَعُودُ بِالنَّفْعِ وَالفَائِدَةِ عَلَى مَنْ يَسْتَعْمِلُهُ.', synonym: 'نَافِع / مُثْمِر', antonym: 'ضَارّ', example: 'الفَوَاكِهُ الطَّازَجَةُ غِذَاءٌ مُفِيدٌ.', icon: '🍎' },
];

export function searchLocalArabicLexicon(query: string): ArabicLexiconEntry[] {
  const qNorm = normalizeArabic(query);
  if (!qNorm) return ELEMENTARY_ARABIC_LEXICON.slice(0, 12);
  const qBare = qNorm.startsWith('ال') && qNorm.length > 3 ? qNorm.slice(2) : qNorm;

  return ELEMENTARY_ARABIC_LEXICON.filter((entry) => {
    const wNorm = normalizeArabic(entry.word);
    const synNorm = entry.synonym ? normalizeArabic(entry.synonym) : '';
    const antNorm = entry.antonym ? normalizeArabic(entry.antonym) : '';
    const plNorm = entry.plural ? normalizeArabic(entry.plural) : '';
    return (
      wNorm === qNorm ||
      wNorm === qBare ||
      wNorm.includes(qBare) ||
      synNorm.includes(qBare) ||
      antNorm.includes(qBare) ||
      plNorm.includes(qBare)
    );
  });
}

export async function lookupArabicWordOnline(rawWord: string): Promise<ArabicLexiconEntry | null> {
  const clean = rawWord.trim();
  if (!clean) return null;

  // Check exact/partial local hit first
  const local = searchLocalArabicLexicon(clean);
  if (local.length > 0 && normalizeArabic(local[0].word) === normalizeArabic(clean)) {
    return local[0];
  }
  if (local.length > 0) {
    return local[0];
  }

  // Fallback to live Arabic Wiktionary + MyMemory translation for unknown words
  let wikiMeaning = '';
  let enTranslation = '';
  try {
    const wiktUrl = `https://ar.wiktionary.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&origin=*&format=json&titles=${encodeURIComponent(stripArabicDiacritics(clean))}`;
    const res = await fetchWithTimeout(wiktUrl);
    if (res.ok) {
      const data = (await res.json()) as {
        query?: { pages?: Record<string, { extract?: string }> };
      };
      const pages = data?.query?.pages;
      if (pages) {
        const page = Object.values(pages)[0];
        if (page?.extract) {
          wikiMeaning = page.extract
            .split('\n')
            .map((l) => l.trim())
            .filter((l) => l.length > 8 && !l.startsWith('=='))
            .slice(0, 2)
            .join(' — ')
            .slice(0, 220);
        }
      }
    }
  } catch {
    // ignore network error
  }

  try {
    const transRes = await fetchWithTimeout(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=ar|en`
    );
    if (transRes.ok) {
      const tJson = (await transRes.json()) as { responseData?: { translatedText?: string } };
      enTranslation = tJson?.responseData?.translatedText?.trim() || '';
    }
  } catch {
    // ignore
  }

  if (!wikiMeaning && !enTranslation) return null;

  return {
    word: clean,
    pos: 'كلمة عربية',
    meaning:
      wikiMeaning ||
      `كلمة عربية تَعْنِي بالإنجليزية: (${enTranslation}).`,
    synonym: enTranslation ? `بالإنجليزية: ${enTranslation}` : undefined,
    example: `نَسْتَخْدِمُ كَلِمَةَ (${clean}) فِي جُمْلَةٍ مُفِيدَةٍ.`,
    icon: '📖',
  };
}

// ---------------------------------------------------------------------------
// PRIMARY ARABIC NAHW BOARD DATA (سبورة النحو التأسيسي للمرحلة الابتدائية)
// ---------------------------------------------------------------------------
export interface NahwCardItem {
  title: string;
  badge: string;
  rule: string;
  examples: Array<{ text: string; note: string }>;
  tone: string;
}

export interface NahwSection {
  id: 'pos' | 'nounTypes' | 'verbTypes' | 'pronouns' | 'demonstratives';
  title: string;
  subtitle: string;
  icon: string;
  cards: NahwCardItem[];
}

export const ARABIC_NAHW_SECTIONS: NahwSection[] = [
  {
    id: 'pos',
    title: 'أقسام الكلمة',
    subtitle: 'الكَلِمَةُ فِي اللُّغَةِ العَرَبِيَّةِ ثَلَاثَةُ أَقْسَامٍ: اسْمٌ، وَفِعْلٌ، وَحَرْفٌ',
    icon: '🧩',
    cards: [
      {
        title: '١. الاِسْمُ',
        badge: 'يدل على مسمّى',
        rule: 'كَلِمَةٌ تَدُلُّ عَلَى إِنْسَانٍ أَوْ حَيَوَانٍ أَوْ نَبَاتٍ أَوْ جَمَادٍ أَوْ مَكَانٍ أَوْ صِفَةٍ (يَقْبَلُ الـ وَالتَّنْوِينَ وَالتَّاءَ المَرْبُوطَةَ).',
        examples: [
          { text: 'مُحَمَّدٌ — مَرْيَمُ', note: 'إنسان' },
          { text: 'أَسَدٌ — عُصْفُورٌ', note: 'حيوان' },
          { text: 'زَهْرَةٌ — قَلَمٌ — القَاهِرَةُ', note: 'نبات / جماد / مكان' },
        ],
        tone: 'from-teal-50 to-emerald-50 border-teal-300 text-teal-900',
      },
      {
        title: '٢. الفِعْلُ',
        badge: 'يدل على حدث + زمن',
        rule: 'كَلِمَةٌ تَدُلُّ عَلَى حَدَثٍ يَقَعُ فِي زَمَنٍ مُعَيَّنٍ (مَاضٍ أَوْ مُضَارِعٌ أَوْ أَمْرٌ).',
        examples: [
          { text: 'كَتَبَ التِّلْمِيذُ', note: 'حدث وانتهى (ماضٍ)' },
          { text: 'يَقْرَأُ الطَّالِبُ', note: 'يحدث الآن (مضارع)' },
          { text: 'اِجْتَهِدْ فِي دُرُوسِكَ', note: 'طلب (أمر)' },
        ],
        tone: 'from-sky-50 to-indigo-50 border-sky-300 text-sky-900',
      },
      {
        title: '٣. الحَرْفُ',
        badge: 'يربط الكلام ببعضه',
        rule: 'كَلِمَةٌ لَا يَظْهَرُ مَعْنَاهَا إِلَّا مَعَ غَيْرِهَا، وَتَرْبِطُ بَيْنَ الأَسْمَاءِ وَالأَفْعَالِ.',
        examples: [
          { text: 'فِي — عَلَى — إِلَى — مِنْ — عَنْ', note: 'حروف الجر' },
          { text: 'وَ — فَـ — ثُمَّ — أَوْ', note: 'حروف العطف' },
          { text: 'لَا — لَمْ — لَنْ', note: 'حروف النفي' },
        ],
        tone: 'from-amber-50 to-orange-50 border-amber-300 text-amber-900',
      },
    ],
  },
  {
    id: 'nounTypes',
    title: 'أنواع الاسم (العدد والنوع)',
    subtitle: 'يَنْقَسِمُ الاِسْمُ مِنْ حَيْثُ العَدَدُ إِلَى (مُفْرَدٍ وَمُثَنًّى وَجَمْعٍ)، وَمِنْ حَيْثُ النَّوْعُ إِلَى (مُذَكَّرٍ وَمُؤَنَّثٍ)',
    icon: '🔢',
    cards: [
      {
        title: 'المُفْرَدُ (١)',
        badge: 'يدل على واحد أو واحدة',
        rule: 'مَا دَلَّ عَلَى وَاحِدٍ مَذَكَّرٍ أَوْ وَاحِدَةٍ مُؤَنَّثَةٍ.',
        examples: [
          { text: 'قَلَمٌ — كِتَابٌ — مُعَلِّمٌ', note: 'مفرد مذكر' },
          { text: 'زَهْرَةٌ — شَجَرَةٌ — مُعَلِّمَةٌ', note: 'مفرد مؤنث' },
        ],
        tone: 'from-emerald-50 to-teal-50 border-emerald-300 text-emerald-900',
      },
      {
        title: 'المُثَنَّى (٢)',
        badge: 'آخره (انِ) أو (يْنِ)',
        rule: 'مَا دَلَّ عَلَى اثْنَيْنِ أَوِ اثْنَتَيْنِ بِزِيَادَةِ أَلِفٍ وَنُونٍ أَوْ يَاءٍ وَنُونٍ عَلَى مُفْرَدِهِ.',
        examples: [
          { text: 'قَلَمَانِ — كِتَابَانِ — وَلَدَيْنِ', note: 'مثنى مذكر' },
          { text: 'زَهْرَتَانِ — مُعَلِّمَتَانِ — بِنْتَيْنِ', note: 'مثنى مؤنث' },
        ],
        tone: 'from-cyan-50 to-sky-50 border-cyan-300 text-cyan-900',
      },
      {
        title: 'الجَمْعُ (٣ فأكثر)',
        badge: 'مذكر / مؤنث / تكسير',
        rule: 'مَا دَلَّ عَلَى أَكْثَرَ مِنِ اثْنَيْنِ أَوِ اثْنَتَيْنِ.',
        examples: [
          { text: 'مُعَلِّمُونَ — مُهَنْدِسُونَ', note: 'جمع مذكر سالم (+ون/ين)' },
          { text: 'مُعَلِّمَاتٌ — تِلْمِيذَاتٌ', note: 'جمع مؤنث سالم (+ات)' },
          { text: 'أَقْلَامٌ — كُتُبٌ — أَشْجَارٌ', note: 'جمع تكسير' },
        ],
        tone: 'from-indigo-50 to-violet-50 border-indigo-300 text-indigo-900',
      },
      {
        title: 'المُذَكَّرُ وَالمُؤَنَّثُ',
        badge: 'تحديد النوع',
        rule: 'المُذَكَّرُ نُشِيرُ إِلَيْهِ بِـ (هٰذَا)، وَالمُؤَنَّثُ نُشِيرُ إِلَيْهِ بِـ (هٰذِهِ) وَغَالِباً يَنْتَهِي بـ (ة).',
        examples: [
          { text: 'أَبٌ — طَبِيبٌ — قَمَرٌ', note: 'مذكر (هٰذَا)' },
          { text: 'أُمٌّ — طَبِيبَةٌ — شَمْسٌ', note: 'مؤنث (هٰذِهِ)' },
        ],
        tone: 'from-rose-50 to-pink-50 border-rose-300 text-rose-900',
      },
    ],
  },
  {
    id: 'verbTypes',
    title: 'أنواع الفعل',
    subtitle: 'يَنْقَسِمُ الفِعْلُ حَسَبَ الزَّمَنِ إِلَى: مَاضٍ، وَمُضَارِعٍ، وَأَمْرٍ',
    icon: '⏳',
    cards: [
      {
        title: 'الفِعْلُ المَاضِي',
        badge: 'حَدَثَ وَانْتَهَى',
        rule: 'فِعْلٌ دَلَّ عَلَى حَدَثٍ وَقَعَ فِي الزَّمَنِ المَاضِي قَبْلَ وَقْتِ التَّكَلُّمِ.',
        examples: [
          { text: 'كَتَبَ الدَّرْسَ', note: 'انتهى من الكتابة' },
          { text: 'قَرَأَتْ القِصَّةَ', note: 'مؤنث ماضٍ' },
          { text: 'ذَهَبَ — شَرِبَ — فَهِمَ', note: 'أفعال ماضية' },
        ],
        tone: 'from-amber-50 to-yellow-50 border-amber-300 text-amber-900',
      },
      {
        title: 'الفِعْلُ المُضَارِعُ',
        badge: 'يَحْدُثُ الآنَ أو مُسْتَقْبَلاً',
        rule: 'يَبْدَأُ غَالِباً بِأَحَدِ حُرُوفِ (أَنَيْتُ: أ - ن - ي - ت) وَيَدُلُّ عَلَى الاِسْتِمْرَارِ.',
        examples: [
          { text: 'أَكْتُبُ — نَكْتُبُ', note: 'مع أنا / نحن' },
          { text: 'يَكْتُبُ — تَكْتُبُ', note: 'مع هو / هي' },
          { text: 'يَلْعَبُ الأَطْفَالُ فِي الحَدِيقَةِ', note: 'يحدث الآن' },
        ],
        tone: 'from-emerald-50 to-teal-50 border-emerald-300 text-emerald-900',
      },
      {
        title: 'فِعْلُ الأَمْرِ',
        badge: 'طَلَبُ فِعْلِ شَيْءٍ',
        rule: 'فِعْلٌ نَطْلُبُ بِهِ مِنَ المُخَاطَبِ القِيَامَ بِعَمَلٍ مُعَيَّنٍ فِي المُسْتَقْبَلِ.',
        examples: [
          { text: 'اُكْتُبْ بِخَطٍّ جَمِيلٍ', note: 'أمر للمذكر' },
          { text: 'اِقْرَئِي القِصَّةَ', note: 'أمر للمؤنث' },
          { text: 'حَافِظْ عَلَى نَظَافَةِ مَدْرَسَتِكَ', note: 'توجيه وإرشاد' },
        ],
        tone: 'from-violet-50 to-purple-50 border-violet-300 text-violet-900',
      },
    ],
  },
  {
    id: 'pronouns',
    title: 'الضمائر (متكلم - مخاطب - غائب)',
    subtitle: 'أَسْمَاءٌ مَعْرِفَةٌ تَدُلُّ عَلَى المُتَكَلِّمِ أَوِ المُخَاطَبِ أَوِ الغَائِبِ',
    icon: '👤',
    cards: [
      {
        title: 'ضَمَائِرُ المُتَكَلِّمِ',
        badge: 'أَنَا / نَحْنُ',
        rule: 'يَسْتَخْدِمُهَا الشَّخْصُ عِنْدَمَا يَتَحَدَّثُ عَنْ نَفْسِهِ أَوْ عَنْ مَجْمُوعَتِهِ.',
        examples: [
          { text: 'أَنَا تِلْمِيذٌ ذَكِيٌّ / أَنَا أُحِبُّ القِرَاءَةَ', note: 'للمفرد المذكر والمؤنث' },
          { text: 'نَحْنُ أَصْدِقَاءٌ مُتَعَاوِنُونَ', note: 'للمثنى والجمع' },
        ],
        tone: 'from-teal-50 to-cyan-50 border-teal-300 text-teal-900',
      },
      {
        title: 'ضَمَائِرُ المُخَاطَبِ',
        badge: 'أَنْتَ / أَنْتِ / أَنْتُمَا / أَنْتُمْ / أَنْتُنَّ',
        rule: 'نَسْتَخْدِمُهَا عِنْدَمَا نُوَجِّهُ الكَلَامَ إِلَى شَخْصٍ أَمَامَنَا.',
        examples: [
          { text: 'أَنْتَ مُجْتَهِدٌ — أَنْتِ مُجْتَهِدَةٌ', note: 'مفرد مذكر / مفردة مؤنثة' },
          { text: 'أَنْتُمَا تِلْمِيذَانِ نَشِيطَانِ', note: 'مثنى مذكر أو مؤنث' },
          { text: 'أَنْتُمْ أَبْطَالٌ — أَنْتُنَّ بَارِعَاتٌ', note: 'جمع مذكر / جمع مؤنث' },
        ],
        tone: 'from-sky-50 to-blue-50 border-sky-300 text-sky-900',
      },
      {
        title: 'ضَمَائِرُ الغَائِبِ',
        badge: 'هُوَ / هِيَ / هُمَا / هُمْ / هُنَّ',
        rule: 'نَسْتَخْدِمُهَا عِنْدَمَا نَتَحَدَّثُ عَنْ شَخْصٍ غَيْرِ مَوْجُودٍ مَعَنَا.',
        examples: [
          { text: 'هُوَ يَقْرَأُ الكِتَابَ — هِيَ تَرْسُمُ زَهْرَةً', note: 'مفرد مذكر / مفردة مؤنثة' },
          { text: 'هُمَا يَلْعَبَانِ مَعاً', note: 'مثنى مذكر أو مؤنث' },
          { text: 'هُمْ مُتَفَوِّقُونَ — هُنَّ مُتَفَوِّقَاتٌ', note: 'جمع مذكر / جمع مؤنث' },
        ],
        tone: 'from-indigo-50 to-purple-50 border-indigo-300 text-indigo-900',
      },
    ],
  },
  {
    id: 'demonstratives',
    title: 'أسماء الإشارة',
    subtitle: 'أَسْمَاءٌ نُشِيرُ بِهَا إِلَى الشَّيْءِ القَرِيبِ أَوِ البَعِيدِ',
    icon: '👉',
    cards: [
      {
        title: 'لِلْقَرِيبِ (المُفْرَد وَالمُثَنَّى)',
        badge: 'هٰذَا / هٰذِهِ / هٰذَانِ / هٰتَانِ',
        rule: 'نُشِيرُ بِهَا إِلَى المَوْجُودِ بِالقُرْبِ مِنَّا حَسَبَ النَّوْعِ وَالعَدَدِ.',
        examples: [
          { text: 'هٰذَا قَلَمٌ جَدِيدٌ', note: 'مفرد مذكر قريب' },
          { text: 'هٰذِهِ زَهْرَةٌ جَمِيلَةٌ', note: 'مفرد مؤنث قريب + جمع غير العاقل (هٰذِهِ كُتُبٌ)' },
          { text: 'هٰذَانِ وَلَدَانِ — هٰتَانِ بِنْتَانِ', note: 'مثنى مذكر / مثنى مؤنث' },
        ],
        tone: 'from-amber-50 to-orange-50 border-amber-300 text-amber-900',
      },
      {
        title: 'لِلْجَمْعِ وَالبَعِيدِ',
        badge: 'هٰؤُلَاءِ / ذٰلِكَ / تِلْكَ',
        rule: 'نَسْتَخْدِمُ (هٰؤُلَاءِ) لِجَمْعِ العَاقِلِ القَرِيبِ، وَ(ذٰلِكَ / تِلْكَ) لِلْبَعِيدِ.',
        examples: [
          { text: 'هٰؤُلَاءِ تَلَامِيذُ مُجْتَهِدُونَ', note: 'جمع عاقل قريب (مذكر ومؤنث)' },
          { text: 'ذٰلِكَ قَمَرٌ مُنِيرٌ', note: 'مفرد مذكر بعيد' },
          { text: 'تِلْكَ شَمْسٌ سَاطِعَةٌ', note: 'مفرد مؤنث بعيد' },
        ],
        tone: 'from-rose-50 to-amber-50 border-rose-300 text-rose-900',
      },
    ],
  },
];
