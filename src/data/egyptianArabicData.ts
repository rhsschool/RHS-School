export interface ArabicLetterEntry {
  letter: string;
  name: string;
  isRejecting: boolean;
  baselinePosition: 'on' | 'descends_isolated_end' | 'descends_always';
  baselineNote: string;
  forms: {
    start: string;
    middle: string;
    endConnected: string;
    isolated: string;
  };
  examples: {
    start: string;
    middle: string;
    end: string;
    isolated: string;
  };
  soundCue: string;
}

export interface RejectingWordPuzzle {
  id: string;
  word: string;
  meaning: string;
  slots: Array<{
    expected: string;
    isRejecting: boolean;
    hint: string;
  }>;
  explanation: string;
}

export interface ImlaRuleSection {
  id: string;
  title: string;
  badge: string;
  summary: string;
  subRules: Array<{
    heading: string;
    points: string[];
    examples: Array<{ word: string; note: string }>;
  }>;
}

export interface ImlaQuizItem {
  id: string;
  category: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PunctuationMarkEntry {
  id: string;
  symbol: string;
  name: string;
  uses: string[];
  example: string;
  note?: string;
}

export interface PunctuationDoctorCase {
  id: string;
  beforeSlot: string;
  afterSlot: string;
  correctSymbol: string;
  choices: string[];
  explanation: string;
}

export interface NahwTopicSection {
  id: string;
  title: string;
  summary: string;
  cards: Array<{
    heading: string;
    detail: string;
    examples: string[];
  }>;
}

export interface QuickIrabSentence {
  id: string;
  sentence: string;
  tokens: Array<{
    word: string;
    irabRole: string;
    caseState: string;
    sign: string;
    reason: string;
  }>;
}

export interface SarfTopicSection {
  id: string;
  title: string;
  summary: string;
  points: Array<{
    label: string;
    explanation: string;
    examples: string[];
  }>;
}

export interface MizanLabItem {
  word: string;
  root: string;
  scale: string;
  letters: Array<{ ch: string; mapTo: string; kind: 'root' | 'extra' | 'dropped' }>;
  note: string;
}

export interface TasghirLabItem {
  base: string;
  diminutive: string;
  pattern: string;
  reason: string;
}

export interface NasabLabItem {
  base: string;
  nisba: string;
  rule: string;
}

export interface BalaghaTopicSection {
  id: string;
  branch: 'intro' | 'bayan' | 'maani' | 'badi';
  branchName: string;
  title: string;
  summary: string;
  items: Array<{
    term: string;
    detail: string;
    example: string;
  }>;
}

export interface BalaghaAnalyzerItem {
  id: string;
  sentence: string;
  type: string;
  branch: string;
  options: string[];
  pillars?: {
    mushabbah?: string;
    mushabbahBih?: string;
    tool?: string;
    wajh?: string;
  };
  secretOfBeauty: string;
}

export interface ArabicLexiconEntry {
  word: string;
  pronunciation: string;
  pos: string;
  category?: string;
  meaning: string;
  synonym: string;
  antonym: string;
  singularOrPluralLabel: string;
  singularOrPluralValue: string;
  example: string;
  icon: string;
}

export interface ArabicWordConnectionTile {
  char: string;
  positionalForm: string;
  isRejecting: boolean;
  connectsRight: boolean;
  connectsLeft: boolean;
  ruleAr: string;
}

export interface ImlaDetectiveCase {
  id: string;
  ruleCategory: string;
  tokens: string[];
  wrongTokenIndex: number;
  correctionOptions: string[];
  correctReplacement: string;
  explanation: string;
}

export interface PunctuationStoryWorkshop {
  id: string;
  title: string;
  segments: string[];
  slots: Array<{
    correct: string;
    choices: string[];
    reason: string;
  }>;
}

export interface AdadCorrectionChallenge {
  id: string;
  wrongSentence: string;
  highlightHint: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SarfQuizItem {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const REJECTING_LETTERS_SET = new Set(['ا', 'أ', 'إ', 'آ', 'د', 'ذ', 'ر', 'ز', 'و']);

export const ARABIC_LETTERS_28: ArabicLetterEntry[] = [
  {
    letter: 'ا', name: 'الألف', isRejecting: true, baselinePosition: 'on',
    baselineNote: 'يستقر قائماً على السطر ولا يتصل بما بعده',
    forms: { start: 'أ / ا', middle: 'ـا', endConnected: 'ـا', isolated: 'ا' },
    examples: { start: 'أَسَد', middle: 'بَاب', end: 'عَصَا', isolated: 'بَدَأَ' },
    soundCue: 'أَ / ا مدّ',
  },
  {
    letter: 'ب', name: 'الباء', isRejecting: false, baselinePosition: 'on',
    baselineNote: 'يستقر جسم الحرف تماماً على السطر',
    forms: { start: 'بـ', middle: 'ـبـ', endConnected: 'ـب', isolated: 'ب' },
    examples: { start: 'بَيْت', middle: 'كِتَاب', end: 'قَلْب', isolated: 'أَب' },
    soundCue: 'بَ',
  },
  {
    letter: 'ت', name: 'التاء', isRejecting: false, baselinePosition: 'on',
    baselineNote: 'يستقر على السطر بنقطتين من أعلى',
    forms: { start: 'تـ', middle: 'ـتـ', endConnected: 'ـت', isolated: 'ت' },
    examples: { start: 'تُفَّاح', middle: 'مَكْتَب', end: 'بَيْت', isolated: 'بَنَات' },
    soundCue: 'تَ',
  },
  {
    letter: 'ث', name: 'الثاء', isRejecting: false, baselinePosition: 'on',
    baselineNote: 'يستقر على السطر بثلاث نقاط من أعلى',
    forms: { start: 'ثـ', middle: 'ـثـ', endConnected: 'ـث', isolated: 'ث' },
    examples: { start: 'ثَعْلَب', middle: 'مُثَلَّث', end: 'بَحْث', isolated: 'مِحْرَاث' },
    soundCue: 'ثَ',
  },
  {
    letter: 'ج', name: 'الجيم', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'في أول ووسط الكلمة على السطر، وفي آخرها ومنفرداً ينزل بطنه تحت السطر',
    forms: { start: 'جـ', middle: 'ـجـ', endConnected: 'ـج', isolated: 'ج' },
    examples: { start: 'جَمَل', middle: 'شَجَرَة', end: 'ثَلْج', isolated: 'دَرَج' },
    soundCue: 'جَ',
  },
  {
    letter: 'ح', name: 'الحاء', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل بطنه أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'حـ', middle: 'ـحـ', endConnected: 'ـح', isolated: 'ح' },
    examples: { start: 'حِصَان', middle: 'بَحْر', end: 'قَمْح', isolated: 'تُفَّاح' },
    soundCue: 'حَ',
  },
  {
    letter: 'خ', name: 'الخاء', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل بطنه أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'خـ', middle: 'ـخـ', endConnected: 'ـخ', isolated: 'خ' },
    examples: { start: 'خَرُوف', middle: 'نَخْلَة', end: 'مَطْبَخ', isolated: 'خَوْخ' },
    soundCue: 'خَ',
  },
  {
    letter: 'د', name: 'الدال', isRejecting: true, baselinePosition: 'on',
    baselineNote: 'حرف رافض لا يتصل بما بعده، ويستقر على السطر',
    forms: { start: 'د', middle: 'ـد', endConnected: 'ـد', isolated: 'د' },
    examples: { start: 'دِيك', middle: 'مَدْرَسَة', end: 'يَد', isolated: 'وَلَد' },
    soundCue: 'دَ',
  },
  {
    letter: 'ذ', name: 'الذال', isRejecting: true, baselinePosition: 'on',
    baselineNote: 'حرف رافض لا يتصل بما بعده، ويستقر على السطر',
    forms: { start: 'ذ', middle: 'ـذ', endConnected: 'ـذ', isolated: 'ذ' },
    examples: { start: 'ذَهَب', middle: 'بَذْرَة', end: 'تِلْمِيذ', isolated: 'أُسْتَاذ' },
    soundCue: 'ذَ',
  },
  {
    letter: 'ر', name: 'الراء', isRejecting: true, baselinePosition: 'descends_always',
    baselineNote: 'حرف رافض لا يتصل بما بعده، وينزل جزء منه أسفل السطر دائماً',
    forms: { start: 'ر', middle: 'ـر', endConnected: 'ـر', isolated: 'ر' },
    examples: { start: 'رُمَّان', middle: 'قَمَر', end: 'نَهْر', isolated: 'دَار' },
    soundCue: 'رَ',
  },
  {
    letter: 'ز', name: 'الزاي', isRejecting: true, baselinePosition: 'descends_always',
    baselineNote: 'حرف رافض لا يتصل بما بعده، وينزل جزء منه أسفل السطر دائماً',
    forms: { start: 'ز', middle: 'ـز', endConnected: 'ـز', isolated: 'ز' },
    examples: { start: 'زَرَافَة', middle: 'مِيزَان', end: 'خُبْز', isolated: 'مَوْز' },
    soundCue: 'زَ',
  },
  {
    letter: 'س', name: 'السين', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'الأسنان على السطر في أول ووسط الكلمة، وينزل الكأس أسفل السطر في آخرها',
    forms: { start: 'سـ', middle: 'ـسـ', endConnected: 'ـس', isolated: 'س' },
    examples: { start: 'سَمَكَة', middle: 'عَسَل', end: 'شَمْس', isolated: 'جَرَس' },
    soundCue: 'سَ',
  },
  {
    letter: 'ش', name: 'الشين', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'الأسنان على السطر أولاً ووسطاً، والكأس ينزل أسفل السطر آخر الكلمة',
    forms: { start: 'شـ', middle: 'ـشـ', endConnected: 'ـش', isolated: 'ش' },
    examples: { start: 'شَمْس', middle: 'مِشْمِش', end: 'عُشّ', isolated: 'فَرَاش' },
    soundCue: 'شَ',
  },
  {
    letter: 'ص', name: 'الصاد', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل الكأس أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'صـ', middle: 'ـصـ', endConnected: 'ـص', isolated: 'ص' },
    examples: { start: 'صَقْر', middle: 'عُصْفُور', end: 'قَفَص', isolated: 'إِجَّاص' },
    soundCue: 'صَ',
  },
  {
    letter: 'ض', name: 'الضاد', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل الكأس أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'ضـ', middle: 'ـضـ', endConnected: 'ـض', isolated: 'ض' },
    examples: { start: 'ضِفْدَع', middle: 'أَخْضَر', end: 'مَرِيض', isolated: 'أَرْض' },
    soundCue: 'ضَ',
  },
  {
    letter: 'ط', name: 'الطاء', isRejecting: false, baselinePosition: 'on',
    baselineNote: 'يستقر دائماً فوق السطر ولا ينزل عنه في أي موضع',
    forms: { start: 'طـ', middle: 'ـطـ', endConnected: 'ـط', isolated: 'ط' },
    examples: { start: 'طَائِرَة', middle: 'مَطَر', end: 'قِطّ', isolated: 'خَيَّاط' },
    soundCue: 'طَ',
  },
  {
    letter: 'ظ', name: 'الظاء', isRejecting: false, baselinePosition: 'on',
    baselineNote: 'يستقر دائماً فوق السطر ولا ينزل عنه في أي موضع',
    forms: { start: 'ظـ', middle: 'ـظـ', endConnected: 'ـظ', isolated: 'ظ' },
    examples: { start: 'ظَرْف', middle: 'مِظَلَّة', end: 'حِفْظ', isolated: 'حَاظّ' },
    soundCue: 'ظَ',
  },
  {
    letter: 'ع', name: 'العين', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل قوسه السفلي تحت السطر آخر الكلمة ومنفرداً',
    forms: { start: 'عـ', middle: 'ـعـ', endConnected: 'ـع', isolated: 'ع' },
    examples: { start: 'عَلَم', middle: 'مِلْعَقَة', end: 'إِصْبَع', isolated: 'شَارِع' },
    soundCue: 'عَ',
  },
  {
    letter: 'غ', name: 'الغين', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل قوسه السفلي تحت السطر آخر الكلمة ومنفرداً',
    forms: { start: 'غـ', middle: 'ـغـ', endConnected: 'ـغ', isolated: 'غ' },
    examples: { start: 'غَزَال', middle: 'صَغِير', end: 'صَمْغ', isolated: 'فَرَاغ' },
    soundCue: 'غَ',
  },
  {
    letter: 'ف', name: 'الفاء', isRejecting: false, baselinePosition: 'on',
    baselineNote: 'يستقر جسم الحرف على السطر في جميع المواضع',
    forms: { start: 'فـ', middle: 'ـفـ', endConnected: 'ـف', isolated: 'ف' },
    examples: { start: 'فِيل', middle: 'تُفَّاح', end: 'هَاتِف', isolated: 'خَرُوف' },
    soundCue: 'فَ',
  },
  {
    letter: 'ق', name: 'القاف', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'رأس القاف على السطر أولاً ووسطاً، وينزل كأسه أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'قـ', middle: 'ـقـ', endConnected: 'ـق', isolated: 'ق' },
    examples: { start: 'قَلَم', middle: 'صَقْر', end: 'طَرِيق', isolated: 'وَرَق' },
    soundCue: 'قَ',
  },
  {
    letter: 'ك', name: 'الكاف', isRejecting: false, baselinePosition: 'on',
    baselineNote: 'يستقر الحرف كاملاً على السطر في جميع المواضع',
    forms: { start: 'كـ', middle: 'ـكـ', endConnected: 'ـك', isolated: 'ك' },
    examples: { start: 'كِتَاب', middle: 'مَكْتَبَة', end: 'سَمَك', isolated: 'دِيك' },
    soundCue: 'كَ',
  },
  {
    letter: 'ل', name: 'اللام', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل قوسه قليلاً أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'لـ', middle: 'ـلـ', endConnected: 'ـل', isolated: 'ل' },
    examples: { start: 'لَيْمُون', middle: 'عَلَم', end: 'جَمَل', isolated: 'جِبَال' },
    soundCue: 'لَ',
  },
  {
    letter: 'م', name: 'الميم', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل ذيله أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'مـ', middle: 'ـمـ', endConnected: 'ـم', isolated: 'م' },
    examples: { start: 'مَوْز', middle: 'قَمَر', end: 'قَلَم', isolated: 'عُلُوم' },
    soundCue: 'مَ',
  },
  {
    letter: 'ن', name: 'النون', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'سِنته على السطر أولاً ووسطاً، وينزل كأسه أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'نـ', middle: 'ـنـ', endConnected: 'ـن', isolated: 'ن' },
    examples: { start: 'نَحْلَة', middle: 'عِنَب', end: 'لَبَن', isolated: 'لَيْمُون' },
    soundCue: 'نَ',
  },
  {
    letter: 'هـ', name: 'الهاء', isRejecting: false, baselinePosition: 'on',
    baselineNote: 'يستقر على السطر في جميع أشكاله (هـ ، ـهـ ، ـه ، ه)',
    forms: { start: 'هـ', middle: 'ـهـ', endConnected: 'ـه', isolated: 'ه' },
    examples: { start: 'هَرَم', middle: 'نَهْر', end: 'وَجْه', isolated: 'مِيَاه' },
    soundCue: 'هَ',
  },
  {
    letter: 'و', name: 'الواو', isRejecting: true, baselinePosition: 'descends_always',
    baselineNote: 'حرف رافض لا يتصل بما بعده، وينزل ذيله أسفل السطر دائماً',
    forms: { start: 'و', middle: 'ـو', endConnected: 'ـو', isolated: 'و' },
    examples: { start: 'وَرْدَة', middle: 'لَيْمُون', end: 'دَلْو', isolated: 'جَرْو' },
    soundCue: 'وَ',
  },
  {
    letter: 'ي', name: 'الياء', isRejecting: false, baselinePosition: 'descends_isolated_end',
    baselineNote: 'على السطر أولاً ووسطاً، وينزل جسمه أسفل السطر آخر الكلمة ومنفرداً',
    forms: { start: 'يـ', middle: 'ـيـ', endConnected: 'ـي', isolated: 'ي' },
    examples: { start: 'يَد', middle: 'بَيْت', end: 'كُرْسِيّ', isolated: 'شَاي' },
    soundCue: 'يَ',
  },
];

export const REJECTING_LETTERS_MISTAKES = [
  { letter: 'ا', wrong: 'اـسـد', right: 'أَسَد', rule: 'الألف لا تتصل بالسين بعدها' },
  { letter: 'د', wrong: 'مـدـرسـة', right: 'مَدْرَسَة', rule: 'الدال تتصل بالميم قبلها وترفض الاتصال بالراء بعدها' },
  { letter: 'ذ', wrong: 'ذـهـب', right: 'ذَهَب', rule: 'الذال لا تتصل بالهاء بعدها' },
  { letter: 'ر', wrong: 'قـمـرـي', right: 'قَمَرِي', rule: 'الراء تتصل بالميم قبلها وتنفصل عن الياء بعدها' },
  { letter: 'ز', wrong: 'زـرـع', right: 'زَرْع', rule: 'الزاي والراء كلاهما يرفضان الاتصال بما بعدهما' },
  { letter: 'و', wrong: 'وـرـد', right: 'وَرْد', rule: 'الواو والراء والدال حروف رافضة تتجاور دون تشابك' },
];

export const REJECTING_WORD_PUZZLES: RejectingWordPuzzle[] = [
  {
    id: 'p1',
    word: 'مَدْرَسَة',
    meaning: 'مكان نتعلم فيه',
    slots: [
      { expected: 'مـ', isRejecting: false, hint: 'أول الكلمة متصل' },
      { expected: 'ـد', isRejecting: true, hint: 'حرف رافض متصل بما قبله فقط' },
      { expected: 'ر', isRejecting: true, hint: 'حرف رافض لا يتصل بما قبله ولا ما بعده' },
      { expected: 'سـ', isRejecting: false, hint: 'يبدأ من جديد بعد الراء' },
      { expected: 'ـة', isRejecting: false, hint: 'تاء مربوطة متصلة بما قبلها' },
    ],
    explanation: 'الدال (ـد) تتصل بالميم قبلها وترفض الراء بعدها، والراء (ر) ترفض السين بعدها!',
  },
  {
    id: 'p2',
    word: 'أَرْنَب',
    meaning: 'حيوان لطيف سريع القفز',
    slots: [
      { expected: 'أ', isRejecting: true, hint: 'حرف رافض في أول الكلمة' },
      { expected: 'ر', isRejecting: true, hint: 'حرف رافض منفصل' },
      { expected: 'نـ', isRejecting: false, hint: 'يبدأ متصلاً بالباء' },
      { expected: 'ـب', isRejecting: false, hint: 'آخر الكلمة متصل' },
    ],
    explanation: 'الألف والراء حرفان رافضان؛ لذلك يُكتبان منفصلين ثم تتصل النون بالباء.',
  },
  {
    id: 'p3',
    word: 'مَوْز',
    meaning: 'فاكهة صفراء حلوة',
    slots: [
      { expected: 'مـ', isRejecting: false, hint: 'ميم متصلة أول الكلمة' },
      { expected: 'ـو', isRejecting: true, hint: 'واو متصلة بالميم وترفض الزاي بعدها' },
      { expected: 'ز', isRejecting: true, hint: 'زاي منفصلة لأن الواو رفضت وصلها' },
    ],
    explanation: 'الواو (ـو) تمسك بالميم قبلها وترفض الاتصال بحرف الزاي بعدها.',
  },
  {
    id: 'p4',
    word: 'ذَهَب',
    meaning: 'معدن ثمين أصفر اللون',
    slots: [
      { expected: 'ذ', isRejecting: true, hint: 'حرف رافض أول الكلمة' },
      { expected: 'هـ', isRejecting: false, hint: 'هاء تبدأ منفصلة عن الذال وتتصل بالباء' },
      { expected: 'ـب', isRejecting: false, hint: 'باء متصلة بالهاء' },
    ],
    explanation: 'الذال حرف رافض لا يتصل بالهاء بعدها، فبدأت الهاء بشكلها الابتدائي (هـ).',
  },
  {
    id: 'p5',
    word: 'زُرَافَة',
    meaning: 'حيوان طويل الرقبة',
    slots: [
      { expected: 'ز', isRejecting: true, hint: 'حرف رافض أول الكلمة' },
      { expected: 'ر', isRejecting: true, hint: 'حرف رافض لا يتصل بالزاي ولا الألف' },
      { expected: 'ا', isRejecting: true, hint: 'ألف مد رافضة لا تتصل بالفاء' },
      { expected: 'فـ', isRejecting: false, hint: 'فاء متصلة بالتاء المربوطة' },
      { expected: 'ـة', isRejecting: false, hint: 'تاء مربوطة متصلة بالفاء' },
    ],
    explanation: 'الزاي والراء والألف ثلاثة حروف رافضة متتالية، ثم اتصلت الفاء بالتاء المربوطة.',
  },
  {
    id: 'p6',
    word: 'وَرْدَة',
    meaning: 'زهرة جميلة الرائحة',
    slots: [
      { expected: 'و', isRejecting: true, hint: 'حرف رافض' },
      { expected: 'ر', isRejecting: true, hint: 'حرف رافض' },
      { expected: 'د', isRejecting: true, hint: 'حرف رافض' },
      { expected: 'ة', isRejecting: false, hint: 'تاء مربوطة منفردة بعد الدال' },
    ],
    explanation: 'الواو والراء والدال كلها حروف رافضة، لذلك بقيت التاء المربوطة منفصلة!',
  },
  {
    id: 'p7',
    word: 'دَوَاء',
    meaning: 'علاج للمريض',
    slots: [
      { expected: 'د', isRejecting: true, hint: 'حرف رافض أول الكلمة' },
      { expected: 'و', isRejecting: true, hint: 'حرف رافض بعد الدال' },
      { expected: 'ا', isRejecting: true, hint: 'ألف مد رافضة' },
      { expected: 'ء', isRejecting: false, hint: 'همزة متطرفة على السطر' },
    ],
    explanation: 'الدال والواو والألف جميعها من الحروف الرافضة الستة.',
  },
  {
    id: 'p8',
    word: 'حَدِيقَة',
    meaning: 'بستان به أشجار وأزهار',
    slots: [
      { expected: 'حـ', isRejecting: false, hint: 'حاء متصلة بالدال' },
      { expected: 'ـد', isRejecting: true, hint: 'دال متصلة بالحاء وترفض الياء' },
      { expected: 'يـ', isRejecting: false, hint: 'ياء تبدأ متصلة بالقاف' },
      { expected: 'ـقـ', isRejecting: false, hint: 'قاف وسط الكلمة' },
      { expected: 'ـة', isRejecting: false, hint: 'تاء مربوطة آخر الكلمة' },
    ],
    explanation: 'الدال (ـد) تمسك بالحاء قبلها وترفض الإمساك بالياء بعدها.',
  },
  {
    id: 'p9',
    word: 'أُذُن',
    meaning: 'عضو السمع في الجسم',
    slots: [
      { expected: 'أ', isRejecting: true, hint: 'ألف مهموزة رافضة' },
      { expected: 'ذ', isRejecting: true, hint: 'ذال رافضة لا تتصل بالنون' },
      { expected: 'ن', isRejecting: false, hint: 'نون منفصلة بعد الذال' },
    ],
    explanation: 'الألف والذال من الحروف الرافضة، فتُكتب حروف الكلمة منفصلة.',
  },
  {
    id: 'p10',
    word: 'مِزْمَار',
    meaning: 'آلة موسيقية للنفخ',
    slots: [
      { expected: 'مـ', isRejecting: false, hint: 'ميم متصلة بالزاي' },
      { expected: 'ـز', isRejecting: true, hint: 'زاي رافضة لا تتصل بالميم الثانية' },
      { expected: 'مـ', isRejecting: false, hint: 'ميم متصلة بالألف' },
      { expected: 'ـا', isRejecting: true, hint: 'ألف متصلة بالميم وترفض الراء' },
      { expected: 'ر', isRejecting: true, hint: 'راء رافضة في آخر الكلمة' },
    ],
    explanation: 'في «مِزْمَار» نجد الزاي والألف والراء من الحروف الرافضة.',
  },
];

const NON_LEFT_JOINERS = new Set(['ا', 'أ', 'إ', 'آ', 'د', 'ذ', 'ر', 'ز', 'و', 'ؤ', 'ة', 'ى', 'ء']);

export function analyzeArabicWordConnections(rawWord: string): ArabicWordConnectionTile[] {
  const cleaned = stripArabicDiacritics(rawWord).replace(/\s+/g, '');
  const chars = Array.from(cleaned);
  return chars.map((ch, idx) => {
    const prev = idx > 0 ? chars[idx - 1] : null;
    const next = idx < chars.length - 1 ? chars[idx + 1] : null;
    const isRej = REJECTING_LETTERS_SET.has(ch) || ch === 'أ' || ch === 'إ' || ch === 'آ';
    const connectsRight = prev !== null && !NON_LEFT_JOINERS.has(prev);
    const connectsLeft = next !== null && !NON_LEFT_JOINERS.has(ch);

    let positionalForm = ch;
    if (ch === 'ه' && !connectsRight && connectsLeft) positionalForm = 'هـ';
    else if (connectsRight && connectsLeft) positionalForm = `ـ${ch}ـ`;
    else if (connectsRight && !connectsLeft) positionalForm = `ـ${ch}`;
    else if (!connectsRight && connectsLeft) positionalForm = `${ch}ـ`;

    const ruleAr = isRej
      ? connectsRight
        ? 'حرف رافض: يتصل بما قبله ويرفض ما بعده'
        : 'حرف رافض: لا يتصل بما بعده'
      : connectsRight && connectsLeft
      ? 'حرف متصل من الجهتين'
      : connectsLeft
      ? 'يتصل بما بعده'
      : connectsRight
      ? 'يتصل بما قبله'
      : 'حرف منفصل';

    return {
      char: ch,
      positionalForm,
      isRejecting: isRej,
      connectsRight,
      connectsLeft,
      ruleAr,
    };
  });
}

export const IMLA_RULE_SECTIONS: ImlaRuleSection[] = [
  {
    id: 'hamza',
    title: '١. قواعد الهمزة (الوصل والقطع، المتوسطة، المتطرفة)',
    badge: 'الهمزات',
    summary: 'ضبط مواضع همزة الوصل وهمزة القطع، وقاعدة أقوى الحركتين للهمزة المتوسطة، وقواعد الهمزة المتطرفة واستثناءاتها.',
    subRules: [
      {
        heading: 'أولاً: همزة الوصل وهمزة القطع',
        points: [
          'همزة الوصل (ا): يُنطق بها في بدء الكلام وتسقط في وصله، ولا يُرسم فوقها أو تحتها همزة. مواضعها: «أل» التعريف، الأسماء العشرة السماعية (اسم، ابن، ابنة، امرؤ، امرأة، اثنان، اثنتان، ايم الله، أيمن الله، است)، أمر الثلاثي (اُكتُب)، وماضي الخماسي والسداسي وأمرهما ومصدرهما (انتصر، انتصار، استخرج، استخراج).',
          'حركة همزة الوصل: تفتح في «أل» (الكتاب)، وتُضم في أمر الثلاثي مضموم العين (اُنظُر)، وتُكسر فيما سوى ذلك (اِستغفِر، اِسم).',
          'حذف همزة الوصل: تحذف من «ابن / ابنة» إذا وقعت بين علمين ثانيهما أب للأول ولم تكن أول السطر (عمر بن الخطاب)، ومن «بسم الله الرحمن الرحيم» كاملة، وإذا سبقتها همزة الاستفهام (أَستغفرتَ؟) أو دخلت لام الجر على «أل» (للعلم).',
          'همزة القطع (أ، إ، آ): يُنطق بها في البدء والوصل وتُرسم دائماً. مواضعها: جميع الحروف عدا «أل» (إنّ، إلى، أو)، جميع الأسماء عدا العشرة (أحمد، إبراهيم)، ماضي الثلاثي ومصدره (أخذ، أخذاً)، والرباعي ماضيه وأمره ومصدره (أكرمَ، أكرِمْ، إكرام)، وكل فعل مضارع مبدوء بهمزة المتكلم (أكتبُ).',
        ],
        examples: [
          { word: 'اِنْتَصَرَ / اِنْتِصَار', note: 'خماسي — وصل' },
          { word: 'أَكْرَمَ / إِكْرَام', note: 'رباعي — قطع' },
          { word: 'خالد بن الوليد', note: 'حُذفت ألف ابن بين علمين' },
        ],
      },
      {
        heading: 'ثانياً: الهمزة المتوسطة (قاعدة أقوى الحركتين)',
        points: [
          'ترتيب قوة الحركات: الكسرة (أقوى وتناسبها النبرة ـئـ) ← الضمة (وتناسبها الواو ؤ) ← الفتحة (وتناسبها الألف أ) ← السكون (أضعف).',
          'ننظر إلى حركة الهمزة وحركة الحرف الذي قبلها، ونكتب الهمزة على الحرف الذي يناسب الحركة الأقوى: (بِئْر: كسرة وسكون ← نبرة)، (مُؤْمِن: ضمة وسكون ← واو)، (سَأَلَ: فتحة وفتحة ← ألف).',
          'الاستثناءات: تُكتب مفتوحةً على السطر إذا سبقها ألف مد أو واو مد (قِراءَة، مُروءَة، ضَوْءَك). وتُكتب على نبرة إذا جاءت مفتوحة أو مضمومة بعد ياء مد ساكنة (بِيئَة، هَيْئَة، فَيْئُها).',
        ],
        examples: [
          { word: 'بِئْر / أَسْئِلَة', note: 'الكسرة أقوى ← نبرة' },
          { word: 'فُؤَاد / سُؤَال', note: 'الضمة أقوى من الفتحة ← واو' },
          { word: 'قِرَاءَة / بِيئَة', note: 'استثناء السطر بعد مدّ ا / نبرة بعد ي' },
        ],
      },
      {
        heading: 'ثالثاً: الهمزة المتطرفة واستثناءاتها',
        points: [
          'تعتمد على حركة الحرف الذي قبلها فقط: بعد كسرة تُكتب على ياء غير منقوطة (شاطِئ، قارِئ)، بعد ضمة على واو (لُؤْلُؤ، تباطُؤ)، بعد فتحة على ألف (قرَأ، ملجَأ)، بعد ساكن أو حرف مد على السطر (دِفْء، سماء، لجوء، جريء).',
          'استثناء التنوين بالفتح: إذا أمكن وصل ما قبلها بما بعدها في الخط تُكتب على نبرة قبل الألف (شَيْئاً، دِفْئاً، بُطْئاً)، وإذا لم يمكن وصله تبقى على السطر بعدها ألف (جُزْءاً، بَدْءاً)، ولا تُزاد ألف بعد الهمزة المسبوقة بألف (سماءً، مساءً) أو المرسومة على ألف (مبتدَأً).',
        ],
        examples: [
          { word: 'شَاطِئ / تَكَافُؤ / بَدَأَ', note: 'تتبع حركة ما قبلها' },
          { word: 'شَيْئاً / سَمَاءً / جُزْءاً', note: 'أحكام تنوين النصب' },
        ],
      },
    ],
  },
  {
    id: 'alif_layyinah',
    title: '٢. الألف اللينة في الوسط والآخر',
    badge: 'الألف اللينة',
    summary: 'تمييز رسم الألف اللينة قائمة (ا) أو مقصورة على صورة الياء (ى) في الأسماء والأفعال والحروف.',
    subRules: [
      {
        heading: 'في وسط الكلمة وفي الثلاثي',
        points: [
          'في وسط الكلمة: تُرسم دائماً ألفاً طويلة قائمة سواء كانت متوسطة أصلاً أم عارضاً (قالَ، كِتَاب، يَخْشَاهُ).',
          'في آخر الثلاثي (اسم أو فعل): نرجع إلى أصل الألف بالمضارع أو المصدر أو التثنية؛ فإن كان أصلها واواً كُتبت طويلة (دعا ← يدعو، علا ← يعلو، عصا ← عصوان)، وإن كان أصلها ياءً كُتبت مقصورة (رمى ← يرمي، هدى ← يهدي، فتى ← فتيان).',
        ],
        examples: [
          { word: 'دَعَا / عَصَا', note: 'أصلها واو (يدعو، عصوان)' },
          { word: 'رَمَى / فَتَى', note: 'أصلها ياء (يرمي، فتيان)' },
        ],
      },
      {
        heading: 'فيما فوق الثلاثي والحروف والأسماء المبنية والأعجمية',
        points: [
          'فوق الثلاثي: تُرسم مقصورة (ى) مطلقاً (استدعى، مصطفى، مستشفى، كبرى)، إلا إذا سُبقت بياء فتُكتب طويلة (دنيا، هدايا، استحيا)، ويُستثنى الاسم «يحيى» فيُكتب بالياء للتفريق بينه وبين الفعل «يحيا».',
          'الحروف: تُكتب طويلة في جميع الحروف (لا، ما، كلا، إلا، لولا، ألا)، ما عدا أربعة حروف تُكتب بالياء: (إلى، على، بلى، حتى).',
          'الأسماء المبنية والأعجمية: تُكتب المبنية طويلة (أنا، هذا، مهما، إذا) ما عدا خمسة (متى، أنّى، لدى، الأُلى، أولى اسم إشارة). والأعجمية طويلة (فرنسا، أمريكا، يافا) ما عدا خمسة (موسى، عيسى، كِسرى، بُخارى، متّى) بالإضافة إلى «موسيقى».',
        ],
        examples: [
          { word: 'مُسْتَشْفَى / هَدَايَا / يَحْيَى', note: 'فوق الثلاثي وما سبقته ياء' },
          { word: 'إِلَى، عَلَى، بَلَى، حَتَّى', note: 'الحروف الأربعة المستثناة' },
        ],
      },
    ],
  },
  {
    id: 'deletion_addition',
    title: '٣. الحذف والزيادة في الرسم الإملائي',
    badge: 'الحذف والزيادة',
    summary: 'الكلمات التي تُحذف منها بعض الحروف رسماً مع بقائها نطقاً، والكلمات التي تُزاد فيها حروف رسماً ولا تُنطق.',
    subRules: [
      {
        heading: 'الحروف التي تُحذف رسماً',
        points: [
          'حذف الألف: من أسماء الإشارة (هذا، هذه، هذان، هؤلاء، ذلك، أولئك)، ومن لفظ الجلالة (الله، الإله، الرحمن)، ومن (لكنْ، لكنّ، طه)، ومن «ما» الاستفهامية إذا سبقها حرف جر (عمّ؟ فيمَ؟ بمَ؟ لمَ؟ ممّ؟ علامَ؟).',
          'حذف «أل» التعريف (ألفها ولامها معاً أو همزتها): تحذف همزتها إذا دخلت لام الجر (للعلم)، وتحذف «أل» خطاً إذا دخلت اللام على اسم مبدوء بلام نحو (لَبَن ← للّبن، لَيل ← للّيل) أو اسم موصول بلامين (لِلّذي).',
          'حذف النون: من «عن» و«مِن» إذا اتصلتا بـ «مَن» أو «ما» (عمّن، عمّا، ممّن، ممّا)، ومن «إنْ» الشرطية مع «لا» (إلّا)، ومن «أنْ» الناصبة مع «لا» (ألّا).',
        ],
        examples: [
          { word: 'هٰذَا / لٰكِنَّ / عَمَّ تَسْأَلُ؟', note: 'حذف الألف خطاً' },
          { word: 'لِلَّبَنِ / مِمَّنْ / إِلَّا', note: 'حذف أل والنون رسماً' },
        ],
      },
      {
        heading: 'الحروف التي تُزاد رسماً',
        points: [
          'زيادة الألف: الألف الفارقة بعد واو الجماعة في الأفعال (كتبوا، لن يكتبوا، اكتبوا) للتفريق عن الواو الأصلية (يدعو، يرجو) أو واو جمع المذكر السالم المضاف (معلمو المدرسة)، وألف تنوين النصب (كتاباً)، وألف الإطلاق في الشعر.',
          'زيادة الواو: في «عَمْرو» رفعا وجراً للتفريق بينها وبين «عُمَر» (عمروُ / عمروٍ)، وتُحذف عند النصب (رأيت عَمْراً)، وفي (أولو، أولات، أولئك).',
          'زيادة هاء السكت: تلحق آخر الفعل المعتل المحذوف الفاء واللام عند الوقف (قِهْ، عِهْ، رَهْ) أو آخر الاسم المضاف لياء المتكلم وقفاً (كِتابِيَهْ، مالِيَهْ).',
        ],
        examples: [
          { word: 'كَتَبُوا / يَدْعُو / مُعَلِّمُو', note: 'الألف الفارقة ل واو الجماعة فقط' },
          { word: 'عَمْرو بن العاص / عِهْ', note: 'زيادة الواو وهاء السكت' },
        ],
      },
    ],
  },
  {
    id: 'join_separate',
    title: '٤. الفصل والوصل (أحكام ما ومَنْ ولا)',
    badge: 'الفصل والوصل',
    summary: 'متى تُكتب الكلمتان متصلتين رسماً ككلمة واحدة ومتى تُفصلان، وخصوصاً مع ما ومَنْ ولا.',
    subRules: [
      {
        heading: 'أحكام وصل وفصل «ما» و«مَنْ» و«لا»',
        points: [
          'مواضع الوصل: كل كلمة مكونة من حرف أو حرفين لا يصح الابتداء بها أو الوقف عليها توصل بما قبلها أو بعدها: كالضمائر المتصلة، وتاء التأنيث، وحروف الجر الباء والكاف واللام، و«ما» الكافة عن العمل (إنّما، كأنّما، طالما، قلّما)، و«ما» الاستفهامية المسبوقة بحرف جر (بمَ، فيمَ، عمّ، إلامَ).',
          'مواضع الفصل: «ما» الموصولة أو النكرة الموصوفة أو الاسمية تُفصل غالباً عن حروف الجر إذا لم تكن استفهامية، فنقول: «فكّرْ في ما ينفعك» أو «عمّا قريب»؛ وتُفصل «مَنْ» الاستفهامية والموصولة إلا بعد «من، عن، في» فتُوصل وتُدغم النون (ممّن، عمّن، فيمَن).',
          'أحكام «لا»: توصل بـ «أنْ» الناصبة للمضارع فتُدغم نونها وتُكتب (ألّا: يجب ألّا تهمل)، وتُفصل عن «أنْ» المخففة من الثقيلة أو المفسّرة (أشهد أن لا إله إلا الله، أشرت إليه أن لا تتكلم). وتوصل مع «كي» إذا سبقتها اللام (لكيلا) وتفصل غالباً بدونها (كي لا).',
        ],
        examples: [
          { word: 'إِنَّمَا / عَمَّنْ / أَلَّا تُهْمِلَ', note: 'مواضع الوصل الإملائي' },
          { word: 'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللَّهُ', note: 'فصل «أن» المخففة عن «لا»' },
        ],
      },
    ],
  },
  {
    id: 'ta_ha',
    title: '٥. هاء التأنيث وتاؤه (التاء المربوطة والمفتوحة)',
    badge: 'التاء والهاء',
    summary: 'التمييز الدقيق بين التاء المربوطة والتاء المفتوحة والهاء الأصلية عند الوصل والوقف.',
    subRules: [
      {
        heading: 'التاء المربوطة (ة / ـة) ومواضعها',
        points: [
          'تُنطق تاءً في الوصل وهاءً ساكنة في الوقف (مدرسةٌ ← مدرسهْ).',
          'مواضعها: الاسم المفرد المؤنث غير الثلاثي ساكن الوسط (فاطمة، حديقة، سيارة)، جمع التكسير الذي لا ينتهي مفرده بتاء (قضاة، سُعاة، عباقرة)، صيغ المبالغة المختومة بها للمدح أو المبالغة (علّامة، نسّابة)، و«ثَمَّةَ» الظرفية بمعنى هناك.',
          'تنبيه: نفرّق بينها وبين الهاء الأصلية (وجه، مياه، له) بأن الهاء تُنطق هاءً في الوصل والوقف معاً ولا يُوضع عليها نقطتان.',
        ],
        examples: [
          { word: 'مَدْرَسَة / قُضَاة / عَلَّامَة', note: 'تاء مربوطة تُنطق تاءً بالوصل' },
          { word: 'وَجْه / مِيَاه', note: 'هاء أصلية بلا نقطتين' },
        ],
      },
      {
        heading: 'التاء المفتوحة (ت) ومواضعها',
        points: [
          'تُنطق تاءً دائماً في الوصل والوقف معاً (بَيْتٌ ← بَيْتْ).',
          'مواضعها: في الأفعال تاء التأنيث الساكنة (كتَبَتْ) وتاء الفاعل المتحركة (كتبتُ، كتبتَ، كتبتِ) والتاء الأصلية (ماتَ، باتَ). وفي الأسماء: جمع المؤنث السالم (معلّمات)، الاسم الثلاثي ساكن الوسط (بنت، بيت، وقت، صوت)، وجمع التكسير الذي ينتهي مفرده بتاء مفتوحة (أوقات، أبيات). وفي الحروف: (لَيْتَ، لاتَ، ثُمَّتَ).',
        ],
        examples: [
          { word: 'كَتَبَتْ / مُعَلِّمَات / بَيْت', note: 'تاء مفتوحة ثابتة نطقاً ورسماً' },
          { word: 'أَوْقَات / لَيْتَ', note: 'جمع مفرده بتاء مفتوحة وحرف' },
        ],
      },
    ],
  },
];

export const IMLA_QUIZ_ITEMS: ImlaQuizItem[] = [
  {
    id: 'iq1', category: 'الهمزة المتوسطة',
    prompt: 'ما الرسم الصحيح للكلمة في جملة: «التلميذ يسأل معلمه ...»؟',
    options: ['أَسْأَلَة', 'أَسْئِلَة', 'أَسْؤُلَة', 'أَسْءِلَة'],
    correctIndex: 1,
    explanation: 'حركة الهمزة الكسرة وما قبلها ساكن، والكسرة أقوى الحركات فتُكتب على نبرة: أَسْئِلَة.',
  },
  {
    id: 'iq2', category: 'الهمزة المتوسطة (استثناء)',
    prompt: 'اختر الرسم الصحيح لكلمة (بِيئَة) لأن ما قبل الهمزة ياء مد ساكنة:',
    options: ['بِيأَة', 'بِيءَة', 'بِيئَة', 'بِيؤَة'],
    correctIndex: 2,
    explanation: 'إذا جاءت الهمزة المتوسطة مفتوحة بعد ياء مد ساكنة تُرسم على نبرة: بِيئَة، هَيْئَة.',
  },
  {
    id: 'iq3', category: 'الألف اللينة',
    prompt: 'اختر الجملة الصحيحة إملائياً في كتابة الألف اللينة:',
    options: ['سقى الفلاح الزرع ودعى الله', 'سقا الفلاح الزرع ودعا الله', 'سقى الفلاح الزرع ودعا الله', 'سقا الفلاح الزرع ودعى الله'],
    correctIndex: 2,
    explanation: '«سقى» مضارعه «يسقي» فأصل الألف ياء (ى)، و«دعا» مضارعه «يدعو» فأصل الألف واو (ا).',
  },
  {
    id: 'iq4', category: 'الحذف والزيادة',
    prompt: 'أي الجمل الآتية كُتبت بشكل صحيح رسماً مع واو الجماعة و«ما» الاستفهامية؟',
    options: ['عمّا تتحدثون؟ المعلمون يشرحوا', 'عمَّ تتحدثون؟ الطلاب لم يهملو', 'عمَّ تتحدثون؟ الطلاب لم يهملوا', 'عما تتحدثون؟ المعلمو يشرحون'],
    correctIndex: 2,
    explanation: 'تُحذف ألف «ما» الاستفهامية بعد حرف الجر فتُكتب «عمَّ»، وتُزاد الألف الفارقة بعد واو الجماعة «يهملوا».',
  },
  {
    id: 'iq5', category: 'التاء المربوطة والمفتوحة',
    prompt: 'أكمل بالكلمة الصحيحة إملائياً: «سمعتُ ... في الحديقة»:',
    options: ['أصواةً جميلةً', 'أصواتاً جميلةً', 'أصواتاً جميلتاً', 'أصواةً جميلتاً'],
    correctIndex: 1,
    explanation: '«أصوات» جمع تكسير مفرده «صوت» المختوم بتاء مفتوحة، و«جميلة» مفرد مؤنث ينتهي بتاء مربوطة.',
  },
  {
    id: 'iq6', category: 'الوصل والفصل',
    prompt: 'اختر التعبير الصحيح مع «أنْ» الناصبة و«لا» النافية:',
    options: ['يجب أن لا تهمل واجبك', 'يجب ألا تهمل واجبك', 'يجب أنلا تهمل واجبك', 'يجب إلّا تهمل واجبك'],
    correctIndex: 1,
    explanation: 'تُوصل «أنْ» الناصبة للمضارع بـ «لا» النافية وتُدغم النون في اللام فتُكتب: ألّا.',
  },
  {
    id: 'iq7', category: 'همزة الوصل والقطع',
    prompt: 'اختر الفعل المبدوء بهمزة وصل صحيحة من بين الجمل الآتية:',
    options: ['إقرأْ درسك بتركيز يا بنيّ', 'اِقْرَأْ درسك بتركيز يا بنيّ', 'أقرأْ درسك بتركيز يا بنيّ', 'إستمعْ إلى شرح معلمك'],
    correctIndex: 1,
    explanation: 'أمر الفعل الثلاثي «قرأ ← اِقْرَأْ» همزته همزة وصل تُكتب ألفاً دون همزة فوقها أو تحتها.',
  },
  {
    id: 'iq8', category: 'همزة الوصل والقطع',
    prompt: 'لماذا كُتبت الهمزة همزة قطع في كلمة «إِكْرَام»؟',
    options: ['لأنها مصدر فعل ثلاثي', 'لأنها مصدر فعل رباعي (أكرم)', 'لأنها مصدر فعل خماسي', 'لأنها اسم من الأسماء العشرة'],
    correctIndex: 1,
    explanation: 'ماضي الفعل الرباعي وأمره ومصدره همزتها همزة قطع دائماً: أَكْرَمَ ← أَكْرِمْ ← إِكْرَام.',
  },
  {
    id: 'iq9', category: 'الهمزة المتطرفة',
    prompt: 'كيف تُرسم الهمزة المتطرفة في كلمة «شاطـ...»؟',
    options: ['شاطئ', 'شاطء', 'شاطؤ', 'شاطأ'],
    correctIndex: 0,
    explanation: 'الهمزة المتطرفة تتبع حركة ما قبلها؛ وما قبلها (الطاء) مكسور فتُكتب على ياء غير منقوطة (شاطِئ).',
  },
  {
    id: 'iq10', category: 'الهمزة المتطرفة',
    prompt: 'اختر الكلمة الصحيحة إملائياً عند دخول تنوين الفتح على «جزء» و«سماء»:',
    options: ['جزئاً - سماءاً', 'جزءاً - سماءً', 'جزأً - سمائاً', 'جزءً - سماءاً'],
    correctIndex: 1,
    explanation: '«جزء» ليس قبلها ألف وبعدها واو/زاي لا تتصل فتُزاد ألف التنوين (جزءاً)، أما «سماء» فمسبوقة بألف فلا تُزاد ألف بعدها (سماءً).',
  },
  {
    id: 'iq11', category: 'الهمزة المتوسطة',
    prompt: 'تُكتب كلمة «مُرُوءَة» بهذه الصورة لأن الهمزة:',
    options: ['مفتوحة بعد واو مد ساكنة', 'مضمومة بعد حرف ساكن', 'مكسورة بعد ضم', 'مفتوحة بعد كسر'],
    correctIndex: 0,
    explanation: 'استثناء مهم في الهمزة المتوسطة: إذا جاءت مفتوحة بعد واو مد ساكنة تُكتب مفردة على السطر (مُرُوءَة، نُبُوءَة).',
  },
  {
    id: 'iq12', category: 'الهمزة المتطرفة',
    prompt: 'اختر الرسم الصحيح للكلمتين: «تَكَافُـ...» و«عِبْـ...»:',
    options: ['تكافؤ - عبئ', 'تكافؤ - عبء', 'تكافء - عبء', 'تكافو - عبء'],
    correctIndex: 1,
    explanation: '«تَكَافُؤ» ما قبلها مضموم فتُكتب على واو، و«عِبْء» ما قبلها ساكن فتُكتب على السطر.',
  },
  {
    id: 'iq13', category: 'الألف اللينة',
    prompt: 'لماذا كُتبت كلمة «يَحْيَى» (اسماً) بالألف المقصورة (ى) بينما «أَحْيَا» بالألف القائمة (ا)؟',
    options: ['للتفريق بين الاسم «يَحْيَى» والفعل «يَحْيَا»', 'لأن «يحيى» ثلاثي', 'لأن أصلها واو', 'لأنها أعجمية'],
    correctIndex: 0,
    explanation: 'القاعدة في الاسم الزائد عن ثلاثة أحرف وقبل آخره ياء أن يُكتب بألف قائمة (عُلْيَا، دُنْيَا)، ويُستثنى اسم العلم «يَحْيَى» للتمييز عن الفعل «يَحْيَا».',
  },
  {
    id: 'iq14', category: 'الحذف والزيادة',
    prompt: 'اختر الرسم الصحيح للاسم المنصوب في جملة: «شاهدتُ ... في المسجد»:',
    options: ['عمرواً', 'عَمْراً', 'عمروٌ', 'عُمرَاً'],
    correctIndex: 1,
    explanation: 'تُحذف واو «عمرو» في حالة النصب المنوّن وتُعوّض بألف التنوين فتُكتب «عَمْراً» (بينما «عُمَر» ممنوعة من الصرف لا تُنوّن).',
  },
];

export const HAMZA_SCALE_EXAMPLES: Record<string, { word: string; seat: string; reason: string }[]> = {
  'كسر-كسر': [{ word: 'مُتَّكِئِين', seat: 'على نبرة (ئـ)', reason: 'كسرة + كسرة ← نبرة' }],
  'كسر-ضم': [{ word: 'يَسْتَهْزِئُون', seat: 'على نبرة (ئـ)', reason: 'الكسرة أقوى من الضمة ← نبرة' }],
  'كسر-فتح': [{ word: 'فِئَة / وِئَام', seat: 'على نبرة (ئـ)', reason: 'الكسرة أقوى من الفتحة ← نبرة' }],
  'كسر-سكون': [{ word: 'بِئْر / ذِئْب', seat: 'على نبرة (ئـ)', reason: 'الكسرة أقوى من السكون ← نبرة' }],
  'ضم-كسر': [{ word: 'سُئِلَ', seat: 'على نبرة (ئـ)', reason: 'الكسرة أقوى من الضمة ← نبرة' }],
  'ضم-ضم': [{ word: 'رُؤُوس / شُؤُون', seat: 'على واو (ؤ)', reason: 'ضمة + ضمة ← واو' }],
  'ضم-فتح': [{ word: 'فُؤَاد / سُؤَال', seat: 'على واو (ؤ)', reason: 'الضمة أقوى من الفتحة ← واو' }],
  'ضم-سكون': [{ word: 'مُؤْمِن / رُؤْيَة', seat: 'على واو (ؤ)', reason: 'الضمة أقوى من السكون ← واو' }],
  'فتح-كسر': [{ word: 'سَئِمَ / لَئِيم', seat: 'على نبرة (ئـ)', reason: 'الكسرة أقوى من الفتحة ← نبرة' }],
  'فتح-ضم': [{ word: 'يَقْرَؤُونَ / رَؤُوف', seat: 'على واو (ؤ)', reason: 'الضمة أقوى من الفتحة ← واو' }],
  'فتح-فتح': [{ word: 'سَأَلَ / تَأَلَّقَ', seat: 'على ألف (أ)', reason: 'فتحة + فتحة ← ألف' }],
  'فتح-سكون': [{ word: 'رَأْس / فَأْس', seat: 'على ألف (أ)', reason: 'الفتحة أقوى من السكون ← ألف' }],
  'سكون-كسر': [{ word: 'أَسْئِلَة / مَرْئِيّ', seat: 'على نبرة (ئـ)', reason: 'الكسرة أقوى من السكون ← نبرة' }],
  'سكون-ضم': [{ word: 'مَسْؤُول / تَفَاؤُل', seat: 'على واو (ؤ) أو السطر', reason: 'الضمة أقوى من السكون فتُرسم على واو' }],
  'سكون-فتح': [{ word: 'مَسْأَلَة / فَجْأَة', seat: 'على ألف (أ)', reason: 'الفتحة أقوى من السكون ← ألف (ما لم تسبقها ياء مد مثل بِيئَة أو ألف مد مثل قِرَاءَة)' }],
  'سكون-سكون': [{ word: 'نَشْء / شَيْء (متطرفة)', seat: 'تظهر غالباً في المتطرفة على السطر', reason: 'سكون بعد سكون يظهر في آخر الكلمة فتُرسم على السطر' }],
};

export const IMLA_DETECTIVE_CASES: ImlaDetectiveCase[] = [
  {
    id: 'id1',
    ruleCategory: 'همزة الوصل والقطع',
    tokens: ['أحبُّ', 'إستماعَ', 'القرآنِ', 'الكريمِ', 'صباحاً'],
    wrongTokenIndex: 1,
    correctionOptions: ['استماعَ', 'إستماعَ', 'أستماعَ'],
    correctReplacement: 'استماعَ',
    explanation: '«استماع» مصدر فعل سداسي (استمع)، ومصدر السداسي همزته همزة وصل تُكتب بلا همزة.',
  },
  {
    id: 'id2',
    ruleCategory: 'الهمزة المتوسطة',
    tokens: ['تَحَلَّى', 'المؤمنُ', 'بصِفَةِ', 'المروؤةِ', 'والشهامةِ'],
    wrongTokenIndex: 3,
    correctionOptions: ['المروءةِ', 'المروؤةِ', 'المروأةِ'],
    correctReplacement: 'المروءةِ',
    explanation: 'الهمزة المفتوحة بعد واو مد ساكنة تُرسم مفردة على السطر: المُرُوءَة.',
  },
  {
    id: 'id3',
    ruleCategory: 'الهمزة المتطرفة',
    tokens: ['أضاءَ', 'القمرُ', 'المتلألئُ', 'سماءَ', 'الشاطءِ'],
    wrongTokenIndex: 4,
    correctionOptions: ['الشاطئِ', 'الشاطءِ', 'الشاطؤِ'],
    correctReplacement: 'الشاطئِ',
    explanation: 'الطاء قبل الهمزة المتطرفة مكسورة؛ لذا تُكتب الهمزة على ياء غير منقوطة (الشاطِئ).',
  },
  {
    id: 'id4',
    ruleCategory: 'الألف اللينة',
    tokens: ['قضا', 'القاضي', 'بالعدلِ', 'بينَ', 'المتخاصمَين'],
    wrongTokenIndex: 0,
    correctionOptions: ['قضى', 'قضا', 'قضي'],
    correctReplacement: 'قضى',
    explanation: 'الفعل «قضى» ثلاثي مضارعه «يقضي»، فأصل الألف ياء وتُكتب ألفاً مقصورة (ى).',
  },
  {
    id: 'id5',
    ruleCategory: 'الحذف والزيادة',
    tokens: ['عمّا', 'يتساءلُ', 'الطلابُ', 'في', 'الحصةِ؟'],
    wrongTokenIndex: 0,
    correctionOptions: ['عمَّ', 'عمّا', 'عن ما'],
    correctReplacement: 'عمَّ',
    explanation: '«ما» الاستفهامية إذا سبقها حرف جر تُحذف ألفها وجوباً: عَمَّ، فِيمَ، بِمَ.',
  },
  {
    id: 'id6',
    ruleCategory: 'الألف الفارقة',
    tokens: ['مُعلِّموا', 'المدرسةِ', 'يبذلونَ', 'جهداً', 'كبيراً'],
    wrongTokenIndex: 0,
    correctionOptions: ['مُعلِّمو', 'مُعلِّموا', 'مُعلِّمُوْ'],
    correctReplacement: 'مُعلِّمو',
    explanation: 'الواو في «معلّمو المدرسة» واو جمع المذكر السالم المضاف وليست واو جماعة في فعل، فلا تُزاد بعدها الألف الفارقة.',
  },
  {
    id: 'id7',
    ruleCategory: 'التاء المربوطة والمفتوحة',
    tokens: ['سمعَ', 'الحاضرونَ', 'أبياةً', 'شعريةً', 'عذبةً'],
    wrongTokenIndex: 2,
    correctionOptions: ['أبياتاً', 'أبياةً', 'أبياهاً'],
    correctReplacement: 'أبياتاً',
    explanation: '«أبيات» جمع تكسير مفرده «بَيْت» ينتهي بتاء مفتوحة فتبقى تاءه مفتوحة في الجمع.',
  },
  {
    id: 'id8',
    ruleCategory: 'الوصل والفصل',
    tokens: ['يجبُ', 'أنلا', 'نتكاسلَ', 'عن', 'أداءِ', 'الواجبِ'],
    wrongTokenIndex: 1,
    correctionOptions: ['ألّا', 'أنلا', 'إلّا'],
    correctReplacement: 'ألّا',
    explanation: 'تُدغم نون «أنْ» الناصبة في لام «لا» النافية وتُكتب متصلة: ألّا.',
  },
];

export const PUNCTUATION_MARKS_12: PunctuationMarkEntry[] = [
  { id: 'comma', symbol: '،', name: 'الفاصلة (الفصلة)', uses: ['بين الجمل المتصلة المعنى', 'بين أقسام الشيء وأنواعه', 'بعد المنادى ونعم/لا'], example: 'يا بنيّ، اتقن عملك، واحترم معلمك، وصاحب الأخيار.' },
  { id: 'semicolon', symbol: '؛', name: 'الفاصلة المنقوطة', uses: ['بين جملتين إحداهما سبب أو تعليل للأخرى', 'قبل كلمات مثل (لذلك، لأن، حيث، إذ)'], example: 'اجتهد الطالب في دروسه؛ ليحقق التفوق.' },
  { id: 'question', symbol: '؟', name: 'علامة الاستفهام', uses: ['في نهاية الجملة الاستفهامية المبدوءة بأداة استفهام أو هل/الهمزة'], example: 'متى تذهب إلى مكتبة المدرسة؟' },
  { id: 'exclamation', symbol: '!', name: 'علامة التعجب (التأثر)', uses: ['بعد جمل التعجب والفرح والحزن والدهشة', 'بعد الدعاء والاستغاثة والترجي والمدح'], example: 'ما أجملَ سماءَ مصرَ صافيةً!' },
  { id: 'period', symbol: '.', name: 'النقطة (الوقفة)', uses: ['في نهاية الجملة التامة المعنى', 'في نهاية الفقرة والمقال'], example: 'القراءةُ مفتاحُ المعرفةِ وبوابةُ التقدم.' },
  { id: 'colon', symbol: ':', name: 'النقطتان الرأسيتان', uses: ['بعد القول وشبهه (قال، سأل، أجاب)', 'بين الشيء وأقسامه وتفصيله', 'قبل التمثيل والتعريف'], example: 'قال المعلم: «العلم نورٌ يهدي العقول».' },
  { id: 'dash', symbol: '-', name: 'الشرطة (الوصلة)', uses: ['في أول السطر عند الحوار بدلاً من تكرار أسماء المتحاورين', 'بين العدد والمعدود أو ركني الجملة إذا طال الفصل'], example: '١- التخطيط الجيد  ٢- المثابرة والعمل.' },
  { id: 'dashes', symbol: '- ... -', name: 'الشرطتان', uses: ['توضع بينهما الجملة الاعتراضية أو التفسيرية التي يمكن الاستغناء عنها دون اختلال المعنى'], example: 'الصادق - بارك الله فيه - محبوبٌ عند الناس.' },
  { id: 'quotes', symbol: '« »', name: 'علامتا التنصيص', uses: ['يوضع بينهما الكلام المنقول بنصّه حرفياً من قرآن أو حديث أو قول مأثور'], example: 'قال رسول الله ﷺ: «الكلمةُ الطيبةُ صدقةٌ».' },
  { id: 'parens', symbol: '( )', name: 'القوسان الهلاليان', uses: ['للكلمات التفسيرية والأسماء الأجنبية والتواريخ والأرقام داخل السياق'], example: 'وُلِد أمير الشعراء (أحمد شوقي) في القاهرة عام (١٨٦٨م).' },
  { id: 'brackets', symbol: '[ ]', name: 'القوسان المركنان (المعقوفان)', uses: ['يُوضع بينهما ما يُضاف من كلام المحقّق أو المترجم لبيان النص الأصلي دون خلطه به'], example: 'جاء في المخطوط: زار المدينة [أي القاهرة] في فصل الربيع.' },
  { id: 'ellipsis', symbol: '...', name: 'علامة الحذف', uses: ['تُوضع مكان الكلام المحذوف من نص منقول أو للدلالة على الاسترسال والتفكير'], example: 'في المكتبة كتب العلوم، والأدب، والتاريخ، والجغرافيا...' },
];

export const PUNCTUATION_DOCTOR_CASES: PunctuationDoctorCase[] = [
  {
    id: 'pd1',
    beforeSlot: 'يذاكر التلميذ دروسه باجتهاد',
    afterSlot: 'لينجح بتفوق آخر العام.',
    correctSymbol: '؛',
    choices: ['،', '؛', ':', '؟'],
    explanation: 'نضع الفاصلة المنقوطة (؛) لأن الجملة الثانية تعليل وسبب للأولى (اللام للتعليل).',
  },
  {
    id: 'pd2',
    beforeSlot: 'قالت المعلمة',
    afterSlot: '«حافظوا على نظافة فصلكم».',
    correctSymbol: ':',
    choices: ['.', '،', ':', '!'],
    explanation: 'بعد فعل القول وشبهه (قالت المعلمة) نضع النقطتين الرأسيتين (:).',
  },
  {
    id: 'pd3',
    beforeSlot: 'ما أروعَ التعاونَ بين أبناء الوطن',
    afterSlot: '',
    correctSymbol: '!',
    choices: ['؟', '!', '.', '؛'],
    explanation: 'هذه صيغة تعجب قياسية (ما أروعَ...) وتُختم بعلامة التعجب (!).',
  },
  {
    id: 'pd4',
    beforeSlot: 'هل قرأتَ قصةَ اليوم في المكتبة',
    afterSlot: '',
    correctSymbol: '؟',
    choices: ['.', '!', '؟', ':'],
    explanation: 'بدأت الجملة بأداة الاستفهام (هل)؛ لذا نضع علامة الاستفهام (؟).',
  },
  {
    id: 'pd5',
    beforeSlot: 'الصدق - حفظك الله ',
    afterSlot: ' صفةٌ نبيلةٌ يحبها الجميع.',
    correctSymbol: '-',
    choices: ['،', '-', ':', '...'],
    explanation: 'الجملة الاعتراضية (حفظك الله) تُحصر بين شرطتين (- ... -).',
  },
  {
    id: 'pd6',
    beforeSlot: 'يا تلميذُ',
    afterSlot: 'استمعْ لشرحِ معلمك جيداً.',
    correctSymbol: '،',
    choices: ['،', '؛', '؟', '.'],
    explanation: 'تُوضع الفاصلة (،) مباشرة بعد المنادى (يا تلميذُ،).',
  },
  {
    id: 'pd7',
    beforeSlot: 'العلمُ نورٌ يهدي العقولَ إلى الخيرِ',
    afterSlot: '',
    correctSymbol: '.',
    choices: ['،', '؛', '.', '؟'],
    explanation: 'الجملة تامة المعنى ولا تتضمن سؤالاً أو تعجباً؛ لذا تُختم بالنقطة (.).',
  },
  {
    id: 'pd8',
    beforeSlot: '١ ',
    afterSlot: ' تحديد الهدف   ٢ - التخطيط الجيد.',
    correctSymbol: '-',
    choices: ['-', '؛', '،', ':'],
    explanation: 'تُوضع الشرطة (-) للفصل بين العدد والمعدود أو في رؤوس السطور الحوارية.',
  },
  {
    id: 'pd9',
    beforeSlot: 'قال الحكيم: ',
    afterSlot: ' من جدَّ وجد ومن زرع حصد.',
    correctSymbol: '« »',
    choices: ['« »', '( )', '[ ]', '...'],
    explanation: 'الكلام المنقول بنصّه الحرفي يُحصر بين علامتي التنصيص (« »).',
  },
  {
    id: 'pd10',
    beforeSlot: 'وُلد الأديب المصري ',
    afterSlot: ' نجيب محفوظ في القاهرة.',
    correctSymbol: '( )',
    choices: ['( )', '؟', '!', '؛'],
    explanation: 'الاسم التفسيري أو المعلوم التوضيحي يُحصر بين القوسين الهلاليين ( ).',
  },
  {
    id: 'pd11',
    beforeSlot: 'جاء في المخطوط القديم: دخل الفاتح المدينة ',
    afterSlot: ' أي الفسطاط في الربيع.',
    correctSymbol: '[ ]',
    choices: ['[ ]', '؛', '!', '؟'],
    explanation: 'ما يضيفه المحقّق لتوضيح النص الأصلي دون خلطه به يُوضع بين القوسين المعقوفين [ ].',
  },
  {
    id: 'pd12',
    beforeSlot: 'في معرض الكتاب روايات، ودواوين شعر، وموسوعات علمية',
    afterSlot: '',
    correctSymbol: '...',
    choices: ['...', '؟', ':', '-'],
    explanation: 'علامة الحذف (...) تدل على الاسترسال أو اختصار أمثلة متعددة غير مذكورة.',
  },
];

export const PUNCTUATION_STORY_WORKSHOPS: PunctuationStoryWorkshop[] = [
  {
    id: 'pw1',
    title: 'رحلة إلى مكتبة المدرسة',
    segments: ['في الصباح الباكر', 'ذهبتُ مع زملائي إلى مكتبة المدرسة', 'وسألني أمين المكتبة', '«ماذا تحب أن تقرأ اليوم', '» فأجبته بشغف', '«أحب القصص العلمية', 'لأنها تنمي الخيال»', 'فما أروعَ القراءةَ الحرةَ', ''],
    slots: [
      { correct: '،', choices: ['،', '؟', ':'], reason: 'تفصل الفاصلة بين الجار والمجرور الممهّد وبقية الجملة.' },
      { correct: '،', choices: ['،', '!', '؟'], reason: 'ربط بين جملتين متعاطفتين في سياق واحد.' },
      { correct: ':', choices: [':', '؛', '.'], reason: 'بعد فعل القول وشبهه (سألني) نضع نقطتين رأسيتين (:).' },
      { correct: '؟', choices: ['؟', '!', '.'], reason: 'جملة استفهامية مبدوءة بأداة الاستفهام (ماذا).' },
      { correct: ':', choices: [':', '،', '؟'], reason: 'بعد القول (فأجبته) نضع النقطتين الرأسيتين (:).' },
      { correct: '؛', choices: ['؛', '؟', ':'], reason: 'ما بعدها سبب وتعليل لما قبلها (لأنها...).' },
      { correct: '،', choices: ['،', '؟', ':'], reason: 'استمرار سرد الفكرة قبل الختام بالتعجب.' },
      { correct: '!', choices: ['!', '؟', '.'], reason: 'صيغة تعجب قياسية (ما أروعَ...).' },
    ],
  },
  {
    id: 'pw2',
    title: 'نصيحة معلّم حكيم',
    segments: ['يا أبنائي الأعزاء', 'اعلموا أن الوقتَ كالسيفِ', 'فحافظوا عليه بالعمل النافع', 'وقد قال الشاعر قديماً', '«الوقتُ أنفسُ ما عُنيتَ بحفظه»', 'فهل تدركون قيمةَ كلِّ دقيقةٍ تمرُّ بكم', 'لا تؤجلوا عمل اليوم إلى الغد', 'فالنجاحُ ثمرةُ الاجتهاد', ''],
    slots: [
      { correct: '،', choices: ['،', '؛', ':'], reason: 'تُوضع الفاصلة بعد المنادى (يا أبنائي الأعزاء،).' },
      { correct: '؛', choices: ['؛', '؟', '!'], reason: 'تمهيد وتعليل لنتيجة مترتبة (فحافظوا عليه).' },
      { correct: '.', choices: ['.', '؟', ':'], reason: 'انتهاء الجملة الأولى التامة المعنى.' },
      { correct: ':', choices: [':', '،', '؛'], reason: 'بعد القول (قال الشاعر) نضع النقطتين الرأسيتين.' },
      { correct: '،', choices: ['،', '؟', ':'], reason: 'ربط بين القول المقتبس والسؤال التالي.' },
      { correct: '؟', choices: ['؟', '!', '.'], reason: 'سؤال مبدوء بحرف الاستفهام (هل).' },
      { correct: '؛', choices: ['؛', '؟', ':'], reason: 'الجملة التالية تعليل وبيان لسبب النهي عن التأجيل.' },
      { correct: '.', choices: ['.', '؟', ':'], reason: 'النقطة في ختام الفقرة التامة.' },
    ],
  },
];

export const NAHW_TOPIC_SECTIONS: NahwTopicSection[] = [
  {
    id: 'parts_irab',
    title: '١. أقسام الكلام وأنواع الإعراب وعلاماته',
    summary: 'الاسم والفعل والحرف، والإعراب الظاهري والتقديري والمحلي، والعلامات الأصلية والفرعية.',
    cards: [
      {
        heading: 'أقسام الكلام الثلاثة',
        detail: 'الاسم (يدل على معنى غير مقترن بزمن، يقبل أل والتنوين والنداء والجر)، الفعل (ماضٍ ومضارع وأمر)، والحرف (لا يظهر معناه إلا مع غيره مثل في، مِن، إلى، لم، لن).',
        examples: ['مِصْرُ بلدٌ جميلٌ', 'يقرأُ الطالبُ الكتابَ', 'سافرتُ إلى الإسكندريةِ'],
      },
      {
        heading: 'أنواع الإعراب (ظاهري / تقديري / محلي)',
        detail: 'الظاهري: تظهر فيه العلامة على الآخر (نجحَ محمدٌ). التقديري: تتعذر أو تثقل فيه الحركة على آخر المعتل أو المضاف لياء المتكلم (جاء القاضي، رأيت الفتى، كتابي). المحلي: للكلمات المبنية مثل الضمائر وأسماء الإشارة والموصولات (هذا طالبٌ: اسم إشارة مبني في محل رفع مبتدأ).',
        examples: ['جاءَ الفتى (ضمة مقدرة للتعذر)', 'قَدَّرتُ القاضيَ (فتحة ظاهرة لخفتها)', 'نحنُ مجتهدون (في محل رفع مبتدأ)'],
      },
      {
        heading: 'العلامات الأصلية والفرعية',
        detail: 'الأصلية: الضمة (رفع)، الفتحة (نصب)، الكسرة (جر)، السكون (جزم). الفرعية: الواو/الألف في الرفع، الياء/الألف/الكسرة لجمع المؤنث في النصب، الياء/الفتحة للممنوع من الصرف في الجر، وحذف النون وحذف حرف العلة في الأفعال.',
        examples: ['المعلمونَ مخلصونَ (الواو)', 'كافأتُ المتفوقاتِ (الكسرة نيابة عن الفتحة)', 'مررتُ بمساجدَ أثريةٍ (الفتحة نيابة عن الكسرة)'],
      },
    ],
  },
  {
    id: 'nakira_marifa',
    title: '٢. النكرة والمعرفة والمعارف السبعة',
    summary: 'التمييز بين الاسم النكرة العام والاسم المعرفة المحدّد بأنواعه السبعة.',
    cards: [
      {
        heading: 'النكرة والمعارف السبعة',
        detail: 'النكرة تدل على غير معين (كتاب، طالب). والمعارف سبعة: (١) الضمير (أنا، هو، هم)، (٢) العلم (مصر، فاطمة)، (٣) اسم الإشارة (هذا، تلك)، (٤) الاسم الموصول (الذي، التي)، (٥) المعرّف بـ «أل» (القمر)، (٦) المضاف إلى معرفة (كتابُ النحوِ، قلمي)، (٧) المنادى المقصود (يا طالبُ أقبلْ).',
        examples: ['هذا كتابُ الطالبِ (إشارة + مضاف لمعرفة + أل)', 'يا رجلُ تأنَّ (منادى نكرة مقصودة)'],
      },
    ],
  },
  {
    id: 'jumla_ismiya',
    title: '٣. الجملة الاسمية والنواسخ (كان وإنَّ)',
    summary: 'المبتدأ والخبر وأنواعه، وأفعال كان وأخواتها الناسخة وحروف إنَّ وأخواتها.',
    cards: [
      {
        heading: 'المبتدأ والخبر وأنواع الخبر',
        detail: 'المبتدأ اسم مرفوع يُبتدأ به الكلام، والخبر يُتمّ المعنى. أنواع الخبر: مفرد (العلمُ نورٌ)، جملة اسمية (الحديقةُ أزهارُها جميلةٌ)، جملة فعلية (الطالبُ يجتهدُ)، وشبه جملة (العصفورُ فوقَ الغصنِ / في القفصِ).',
        examples: ['السماءُ صافيةٌ (مفرد)', 'المعلّمُ يشرحُ الدرسَ (جملة فعلية)', 'الكتابُ في الحقيبةِ (شبه جملة)'],
      },
      {
        heading: 'كان وأخواتها وإنَّ وأخواتها',
        detail: 'كان وأخواتها (كان، أصبح، أضحى، ظلّ، أمسى، بات، صار، ليس) ترفع المبتدأ وتنصب الخبر. إنَّ وأخواتها (إنَّ، أنَّ، كأنَّ، لكنَّ، ليت، لعل) تنصب المبتدأ وترفع الخبر.',
        examples: ['أصبحَ الجوُّ لطيفاً', 'ليس الكذبُ مفيداً', 'إنَّ المجتهدينَ متفوقونَ', 'لعلَّ النصرَ قريبٌ'],
      },
    ],
  },
  {
    id: 'jumla_filiya',
    title: '٤. الجملة الفعلية والمنصوبات',
    summary: 'الفاعل ونائب الفاعل والمفاعيل الخمسة والحال والتمييز والمستثنى والمنادى.',
    cards: [
      {
        heading: 'الفاعل ونائب الفاعل والمفعول به',
        detail: 'الفاعل مرفوع يدل على من قام بالفعل (كتبَ الطالبُ). عند بناء الفعل للمجهول يُحذف الفاعل ويحل المفعول به نائب فاعل مرفوعاً (كُتِبَ الدرسُ). والمفعول به منصوب يقع عليه الفعل (قرأَ القصةَ).',
        examples: ['شرحَ المعلمُ الدرسَ', 'شُرِحَ الدرسُ بوضوحٍ', 'كافأتُ المتفوقينَ'],
      },
      {
        heading: 'المفعولات الأخرى والحال والتمييز والمنادى',
        detail: 'المفعول المطلق: مصدر مؤكد أو مبين للنوع (انطلقَ انطلاقاً). المفعول لأجله: يبين سبب الفعل (أذاكرُ أملاً في النجاح). الظرف: زمان أو مكان (صباحاً / فوقَ). الحال: اسم نكرة منصوب يبين هيئة صاحبه المعرفة (عادَ الفائزُ مبتسماً). التمييز: يزيل إبهام ما قبله (ازدادَ النيلُ ماءً).',
        examples: ['سجدتُ شكراً للهِ', 'حضرَ التلميذُ مسروراً', 'يا طالبَ العلمِ اجتهدْ (منادى مضاف منصوب)'],
      },
    ],
  },
  {
    id: 'majrurat_tawabi',
    title: '٥. المجرورات والتوابع والممنوع من الصرف',
    summary: 'حروف الجر والإضافة، النعت والعطف والتوكيد والبدل، وأحكام الممنوع من الصرف.',
    cards: [
      {
        heading: 'المجرورات والتوابع الأربعة',
        detail: 'المجرورات: المجرور بحرف الجر والمضاف إليه (بابُ الفصلِ). التوابع: النعت (طالبٌ مجتهدٌ)، العطف (الصدقُ والأمانةُ)، التوكيد اللفظي والمعنوي (حضر الطلابُ كلُّهم)، والبدل (الفاروقُ عمرُ / قرأتُ الكتابَ نصفَه) وتتبع متبوعها في الإعراب.',
        examples: ['تعاونَ التلاميذُ والمعلمونَ', 'أعجبني الكتابُ فكرتُه (بدل اشتمال)', 'قرأتُ القصتينِ كلتيهما'],
      },
      {
        heading: 'الممنوع من الصرف',
        detail: 'اسم معرب لا يُنوّن ويُجر بالفتحة نيابة عن الكسرة إذا خلا من «أل» والإضافة (صليتُ في مساجدَ، سلمتُ على إبراهيمَ)، فإذا اقترن بـ «أل» أو أضيف جُرَّ بالكسرة (في المساجدِ / في مساجدِ القاهرةِ).',
        examples: ['مررتُ بحدائقَ جميلةٍ', 'تجوّلتُ في حدائقِ الحيوانِ'],
      },
    ],
  },
  {
    id: 'asmaa_mudari',
    title: '٦. الأسماء الخمسة وإعراب المضارع والأفعال الخمسة',
    summary: 'إعراب أب وأخ وحم وفو وذو بالحروف، ونصب وجزم المضارع والأفعال الخمسة.',
    cards: [
      {
        heading: 'الأسماء الخمسة (أب، أخ، حم، فو، ذو)',
        detail: 'تُرفع بالواو (جاءَ أبوك)، وتُنصب بالألف (رأيتُ أخاك)، وتُجر بالياء (مررتُ بذي علمٍ) بشرط أن تكون مفردة ومضافة لغير ياء المتكلم.',
        examples: ['أبوكَ ذو خُلُقٍ كريمٍ', 'احترمْ أخاكَ الكبيرَ', 'فُوكَ ينطقُ بالحقِّ'],
      },
      {
        heading: 'إعراب المضارع والأفعال الخمسة',
        detail: 'يُنصب المضارع بعد (أن، لن، كي، حتى، لام التعليل)، ويُجزم بعد (لم، لمّا، لام الأمر، لا الناهية) أو في جواب الطلب وأسلوب الشرط. والأفعال الخمسة (كل مضارع اتصلت به ألف الاثنين أو واو الجماعة أو ياء المخاطبة) تُرفع بثبوت النون وتُنصب وتُجزم بحذفها.',
        examples: ['لن تنالوا البرَّ حتى تنفقوا', 'التلاميذُ يجتهدونَ ولم يقصّروا', 'لا تهملْ دروسَك'],
      },
    ],
  },
  {
    id: 'adad_rules',
    title: '٧. قواعد العدد والمعدود الكاملة',
    summary: 'أحكام التذكير والتأنيث، وإعراب العدد والمعدود، وحركة شين عشرة، وألفاظ نيّف وبضع، والعدد على وزن فاعل.',
    cards: [
      {
        heading: 'التذكير والتأنيث وحالة المعدود',
        detail: '• (١–٢): يطابقان المعدود ويُعربان نعتاً (كتاب واحد، قصتان اثنتان). • (٣–٩): تخالف المعدود دائماً، ومعدودها (٣–١٠) جمع مجرور بالإضافة (خمسة أقلامٍ، خمس قصصٍ). • (١٠): مفردة تخالف (عَشَرة كتبٍ)، ومركبة تطابق (أحدَ عشرَ كوكباً، اثنتا عشرةَ عيناً). • (١١–١٢): يطابقان بجزأيهما، ومعدود (١١–٩٩) مفرد منصوب تمييزاً. • (١٣–١٩): الأول يخالف والثاني يطابق (ثلاثةَ عشرَ طالباً). • العقود (٢٠–٩٠) والمئة والألف: تلزم صورة واحدة مع المذكر والمؤنث، ومعدود المئة والألف مفرد مجرور بالإضافة.',
        examples: ['ثلاثةُ كتبٍ وسبعُ قصصٍ', 'أحدَ عشرَ كوكباً وإحدى عشرةَ نجمةً', 'مئةُ طالبٍ وألفُ ليلةٍ'],
      },
      {
        heading: 'تعريف العدد ووزن فاعل ونيّف وبضع وشين عشرة',
        detail: '• تعريف العدد بـ «أل»: في المفرد تدخل على المعدود أو العدد (خمسةُ الكتبِ / الخمسةُ كتبٍ)، وفي المركب على الأول (الخمسةَ عشرَ)، وفي العقود على العدد (العشرون)، وفي المعطوف على الجزأين (الخمسةُ والعشرون). • وزن «فاعل» (ثانٍ، ثالث، رابع...): يطابق المعدود دائماً تذكيراً وتأنيثاً (الفصلُ الخامسُ، الصفحةُ الخامسةُ). • «بِضْع» تدل على (٣–٩) وتخالف المعدود، و«نَيِّف» تدل على (١–٣ بعد العقد/المئة) وتلزم التذكير. • حركة شين «عَشْرَة»: تُفتح مع المذكر وتُسكن مع المؤنث.',
        examples: ['في الحاديةَ عشرةَ صباحاً', 'قضيتُ بضعَ ساعاتٍ', 'قرأتُ عشرينَ قصةً ونيّفاً'],
      },
    ],
  },
];

export const ADAD_CORRECTION_CHALLENGES: AdadCorrectionChallenge[] = [
  {
    id: 'ac1',
    wrongSentence: 'في الحقيبةِ (١٢) قصصٍ، و(٧) أقلامٍ.',
    highlightHint: 'انتبه لمطابقة ١٢ للمعدود المؤنث وتمييزه، ومخالفة ٧ للمذكر:',
    options: [
      'اثنتا عشرةَ قصةً، وسبعةُ أقلامٍ',
      'اثنا عشرَ قصةً، وسبعُ أقلامٍ',
      'اثنتي عشرةَ قصصٍ، وسبعةُ أقلامٍ',
      'اثنتا عشرَ قصةً، وسبعةُ أقلامٍ',
    ],
    correctIndex: 0,
    explanation: '١٢ يطابق المؤنث (قصة) فيصير «اثنتا عشرةَ قصةً» (تمييز مفرد منصوب)، و٧ يخالف المذكر (قلم) فيصير «سبعةُ أقلامٍ».',
  },
  {
    id: 'ac2',
    wrongSentence: 'كافأ المديرُ (١٥) طالبٌ متفوقاً.',
    highlightHint: 'العدد ١٥ في محل نصب مفعول به، الأول يخالف والثاني يطابق:',
    options: ['خمسَ عشرةَ طالباً', 'خمسةَ عشرَ طالباً', 'خمسةُ عشرُ طالبٍ', 'خمسَ عشرَ طالباً'],
    correctIndex: 1,
    explanation: '«طالب» مذكر؛ فالجزء الأول يخالف (خمسةَ) والثاني يطابق (عشرَ) مبنياً على فتح الجزأين، وتمييزه مفرد منصوب (طالباً).',
  },
  {
    id: 'ac3',
    wrongSentence: 'حضر الحفلَ (٢٠) معلّمٍ، وقرأتُ الفصلَ (الخامسَةَ) من القصة.',
    highlightHint: 'ألفاظ العقود لا تُضاف وما بعدها تمييز مفرد منصوب، ووزن فاعل يطابق:',
    options: [
      'عشرونَ معلماً ... الفصلَ الخامسَ',
      'عشرينَ معلماً ... الفصلَ الخامسَ',
      'عشرونَ معلمٍ ... الفصلَ الخامسةَ',
      'عشرونَ معلمونَ ... الفصلَ الخامسُ',
    ],
    correctIndex: 0,
    explanation: 'الفاعل مرفوع بالواو (عشرونَ) وما بعده تمييز منصوب (معلماً)، ووزن «فاعل» يطابق «الفصل» المذكر (الخامسَ).',
  },
  {
    id: 'ac4',
    wrongSentence: 'مررتُ بـ (١٠) طالباتٍ، وقرأتُ (بضعةَ) ليالٍ.',
    highlightHint: 'شين «عشرة» تُسكن مع المؤنث، و«بضع» تخالف الليالي (جمع ليلة المؤنثة):',
    options: ['عَشْرِ طالباتٍ ... بضعَ ليالٍ', 'عَشَرَةِ طالباتٍ ... بضعةَ ليالٍ', 'عَشْرَ طالبةً ... بضعَ ليالٍ', 'عَشَرِ طالباتٍ ... بضعَ ليالٍ'],
    correctIndex: 0,
    explanation: 'العدد ١٠ مفرداً يخالف المؤنث وتُسكن شينه (عَشْرِ طالباتٍ)، وكلمة «ليلة» مؤنثة فتأتي «بضع» مذكرة بلا تاء.',
  },
  {
    id: 'ac5',
    wrongSentence: 'اشترى أخي (١١) كراسةً بـ (١٠٠) جنيهاً.',
    highlightHint: '١١ يطابق بجزأيه المؤنث (كراسة)، وتمييز ١٠٠ مفرد مجرور:',
    options: ['إحدى عَشْرَةَ كراسةً بمئةِ جنيهٍ', 'أحدَ عشرَ كراسةً بمئةِ جنيهاً', 'إحدى عشرَ كراسةً بمئةِ جنيهٍ', 'أحدَ عشرةَ كراسةً بمئةٍ جنيهٍ'],
    correctIndex: 0,
    explanation: '«كراسة» مؤنثة فتطابقها «إحدى عَشْرَةَ»، أما «مئة» فتمييزها مفرد مجرور بالإضافة: «بمئةِ جنيهٍ».',
  },
  {
    id: 'ac6',
    wrongSentence: 'قرأتُ (الخمسةَ عشرَ) الكتابَ في المكتبة.',
    highlightHint: 'أين تدخل «أل» التعريف على العدد المركب؟',
    options: ['الخمسةَ عشرَ كتاباً', 'الخمسةَ العشرَ كتاباً', 'خمسةَ العشرَ كتاباً', 'الخمسةَ عشرَ الكتبَ'],
    correctIndex: 0,
    explanation: 'في العدد المركب (١١–١٩) تدخل «أل» على الجزء الأول فقط ويبقى المعدود تمييزاً مفرداً منصوباً: الخمسةَ عشرَ كتاباً.',
  },
];

export const QUICK_IRAB_SENTENCES: QuickIrabSentence[] = [
  {
    id: 'ir1',
    sentence: 'يَقْرَأُ التِّلْمِيذُ الدَّرْسَ جَيِّداً.',
    tokens: [
      { word: 'يَقْرَأُ', irabRole: 'فعل مضارع', caseState: 'مرفوع', sign: 'الضمة الظاهرة', reason: 'لم يسبقه ناصب ولا جازم' },
      { word: 'التِّلْمِيذُ', irabRole: 'فاعل', caseState: 'مرفوع', sign: 'الضمة الظاهرة', reason: 'هو الذي قام بالفعل' },
      { word: 'الدَّرْسَ', irabRole: 'مفعول به', caseState: 'منصوب', sign: 'الفتحة الظاهرة', reason: 'وقع عليه فعل الفاعل' },
      { word: 'جَيِّداً', irabRole: 'نائب عن المفعول المطلق', caseState: 'منصوب', sign: 'الفتحة الظاهرة', reason: 'صفة المصدر المحذوف (قراءةً جيداً)' },
    ],
  },
  {
    id: 'ir2',
    sentence: 'إِنَّ الْمُجْتَهِدِينَ مُتَفَوِّقُونَ.',
    tokens: [
      { word: 'إِنَّ', irabRole: 'حرف ناسخ للتوكيد', caseState: 'مبني على الفتح', sign: 'لا محل له من الإعراب', reason: 'ينصب المبتدأ ويرفع الخبر' },
      { word: 'الْمُجْتَهِدِينَ', irabRole: 'اسم إنَّ', caseState: 'منصوب', sign: 'الياء', reason: 'لأنه جمع مذكر سالم' },
      { word: 'مُتَفَوِّقُونَ', irabRole: 'خبر إنَّ', caseState: 'مرفوع', sign: 'الواو', reason: 'لأنه جمع مذكر سالم' },
    ],
  },
  {
    id: 'ir3',
    sentence: 'صَلَّيْتُ فِي مَسَاجِدَ كَثِيرَةٍ.',
    tokens: [
      { word: 'صَلَّيْتُ', irabRole: 'فعل ماضٍ + تاء الفاعل', caseState: 'مبني على السكون', sign: 'التاء في محل رفع فاعل', reason: 'اتصاله بتاء الفاعل' },
      { word: 'فِي', irabRole: 'حرف جر', caseState: 'مبني على السكون', sign: 'لا محل له', reason: 'يجر الاسم بعده' },
      { word: 'مَسَاجِدَ', irabRole: 'اسم مجرور', caseState: 'مجرور', sign: 'الفتحة نيابة عن الكسرة', reason: 'ممنوع من الصرف (صيغة منتهى الجموع) خالٍ من أل والإضافة' },
      { word: 'كَثِيرَةٍ', irabRole: 'نعت', caseState: 'مجرور', sign: 'الكسرة الظاهرة', reason: 'يتبع المنعوت في الجر وعلامته الأصلية الكسرة' },
    ],
  },
  {
    id: 'ir4',
    sentence: 'أَصْبَحَ أَبُوكَ ذَا مَكَانَةٍ عَالِيَةٍ.',
    tokens: [
      { word: 'أَصْبَحَ', irabRole: 'فعل ماضٍ ناقص ناسخ', caseState: 'مبني على الفتح', sign: 'لا محل له', reason: 'من أخوات كان يرفع الاسم وينصب الخبر' },
      { word: 'أَبُوكَ', irabRole: 'اسم أصبحَ', caseState: 'مرفوع', sign: 'الواو (والكاف مضاف إليه)', reason: 'من الأسماء الخمسة مفرد مضاف لغير ياء المتكلم' },
      { word: 'ذَا', irabRole: 'خبر أصبحَ', caseState: 'منصوب', sign: 'الألف', reason: 'من الأسماء الخمسة بمعنى صاحب' },
      { word: 'مَكَانَةٍ', irabRole: 'مضاف إليه', caseState: 'مجرور', sign: 'الكسرة الظاهرة', reason: 'الاسم الواقع بعد «ذا» يُعرب مضافاً إليه' },
      { word: 'عَالِيَةٍ', irabRole: 'نعت', caseState: 'مجرور', sign: 'الكسرة الظاهرة', reason: 'يصف المنعوت المجرور ويتبعه في الإعراب' },
    ],
  },
  {
    id: 'ir5',
    sentence: 'لَمْ يُقَصِّرِ الطُّلَّابُ فِي دُرُوسِهِمْ.',
    tokens: [
      { word: 'لَمْ', irabRole: 'حرف نفي وجزم وقلب', caseState: 'مبني على السكون', sign: 'لا محل له', reason: 'يجزم الفعل المضارع' },
      { word: 'يُقَصِّرِ', irabRole: 'فعل مضارع', caseState: 'مجزوم', sign: 'السكون (وحُرّك بالكسر لالتقاء الساكنين)', reason: 'سبقته أداة الجزم «لم»' },
      { word: 'الطُّلَّابُ', irabRole: 'فاعل', caseState: 'مرفوع', sign: 'الضمة الظاهرة', reason: 'جمع تكسير قام بالفعل' },
      { word: 'فِي', irabRole: 'حرف جر', caseState: 'مبني على السكون', sign: 'لا محل له', reason: 'يجر الاسم بعده' },
      { word: 'دُرُوسِهِمْ', irabRole: 'اسم مجرور + ضمير متصل', caseState: 'مجرور', sign: 'الكسرة الظاهرة', reason: 'و(هم) ضمير متصل مبني في محل جر مضاف إليه' },
    ],
  },
  {
    id: 'ir6',
    sentence: 'عَادَ الْجُنْدِيُّ مُبْتَسِماً بَعْدَ النَّصْرِ.',
    tokens: [
      { word: 'عَادَ', irabRole: 'فعل ماضٍ', caseState: 'مبني على الفتح', sign: 'لا محل له', reason: 'لم يتصل به شيء' },
      { word: 'الْجُنْدِيُّ', irabRole: 'فاعل', caseState: 'مرفوع', sign: 'الضمة الظاهرة', reason: 'صاحب الحال معرفة' },
      { word: 'مُبْتَسِماً', irabRole: 'حال', caseState: 'منصوب', sign: 'الفتحة الظاهرة', reason: 'نكرة تبين هيئة الفاعل وقت عودته' },
      { word: 'بَعْدَ', irabRole: 'ظرف زمان', caseState: 'منصوب', sign: 'الفتحة الظاهرة', reason: 'مفعول فيه يدل على الزمن' },
      { word: 'النَّصْرِ', irabRole: 'مضاف إليه', caseState: 'مجرور', sign: 'الكسرة الظاهرة', reason: 'الاسم بعد الظرف يُعرب مضافاً إليه' },
    ],
  },
  {
    id: 'ir7',
    sentence: 'كُرِّمَتِ الْمُتَفَوِّقَاتُ فِي الْمَدْرَسَةِ.',
    tokens: [
      { word: 'كُرِّمَتِ', irabRole: 'فعل ماضٍ مبني للمجهول', caseState: 'مبني على الفتح', sign: 'التاء للتأنيث لا محل لها', reason: 'ضُم أوله وكُسر ما قبل آخره' },
      { word: 'الْمُتَفَوِّقَاتُ', irabRole: 'نائب فاعل', caseState: 'مرفوع', sign: 'الضمة الظاهرة', reason: 'حلّ محل الفاعل وهو جمع مؤنث سالم' },
      { word: 'فِي', irabRole: 'حرف جر', caseState: 'مبني على السكون', sign: 'لا محل له', reason: 'يجر الاسم بعده' },
      { word: 'الْمَدْرَسَةِ', irabRole: 'اسم مجرور', caseState: 'مجرور', sign: 'الكسرة الظاهرة', reason: 'اسم مفرد مسبوق بحرف جر' },
    ],
  },
  {
    id: 'ir8',
    sentence: 'الْحَدِيقَةُ أَزْهَارُهَا مُتَفَتِّحَةٌ.',
    tokens: [
      { word: 'الْحَدِيقَةُ', irabRole: 'مبتدأ أول', caseState: 'مرفوع', sign: 'الضمة الظاهرة', reason: 'اسم افتُتحت به الجملة الاسمية' },
      { word: 'أَزْهَارُهَا', irabRole: 'مبتدأ ثانٍ + ضمير رابط', caseState: 'مرفوع', sign: 'الضمة الظاهرة', reason: 'و(ها) ضمير متصل في محل جر مضاف إليه' },
      { word: 'مُتَفَتِّحَةٌ', irabRole: 'خبر المبتدأ الثاني', caseState: 'مرفوع', sign: 'الضمة الظاهرة', reason: 'والجملة الاسمية (أزهارها متفتحة) في محل رفع خبر المبتدأ الأول' },
    ],
  },
];

// Dynamic Arabic Number-Counted Generator (1 to 999) with Ordinal & Definite forms
export function generateAdadPhrase(
  num: number,
  nounSingularM: string,
  nounPluralM: string,
  gender: 'm' | 'f',
  syntaxCase: 'raf' | 'nasb' | 'jarr'
): {
  phrase: string;
  ordinalPhrase: string;
  definitePhrase: string;
  countedState: string;
  adadIrab: string;
  rulesApplied: string[];
} {
  const n = Math.max(1, Math.min(999, Math.trunc(num) || 1));
  const sing = nounSingularM.trim() || (gender === 'm' ? 'طالب' : 'طالبة');
  const plur = nounPluralM.trim() || (gender === 'm' ? 'طلاب' : 'طالبات');

  const onesM = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  const onesF = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع'];
  const tensWordRaf = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const tensWordObl = ['', 'عشرة', 'عشرين', 'ثلاثين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'ثمانين', 'تسعين'];
  const hundredsWords = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];

  const ordM = ['', 'الأوّل', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  const ordF = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];

  const caseEnd = (w: string) => {
    if (syntaxCase === 'raf') return `${w}ُ`;
    if (syntaxCase === 'nasb') return `${w}َ`;
    return `${w}ِ`;
  };
  const caseName = syntaxCase === 'raf' ? 'مرفوع' : syntaxCase === 'nasb' ? 'منصوب' : 'مجرور';
  const caseSign = syntaxCase === 'raf' ? 'الضمة' : syntaxCase === 'nasb' ? 'الفتحة' : 'الكسرة';
  const countedAccusative = sing.endsWith('ة') ? `${sing}ً` : `${sing}اً`;

  const buildOrdinal = (): string => {
    if (n <= 10) {
      const o = gender === 'm' ? ordM[n] : ordF[n];
      return `ال${sing} ${o}`;
    }
    if (n === 11) {
      return `ال${sing} ${gender === 'm' ? 'الحادي عشرَ' : 'الحاديةَ عشرةَ'}`;
    }
    if (n === 12) {
      return `ال${sing} ${gender === 'm' ? 'الثاني عشرَ' : 'الثانيةَ عشرةَ'}`;
    }
    if (n <= 19) {
      const u = n % 10;
      const o = gender === 'm' ? ordM[u] : ordF[u];
      return `ال${sing} ${o} ${gender === 'm' ? 'عشرَ' : 'عشرةَ'}`;
    }
    return `ال${sing} رقم (${n}) — العدد الترتيبي يطابق المعدود دائماً`;
  };

  const rulesApplied: string[] = [];

  if (n === 1) {
    const numWord = caseEnd(gender === 'm' ? 'واحد' : 'واحدة');
    const cWord = caseEnd(sing);
    rulesApplied.push('العدد (١) يطابق المعدود تذكيراً وتأنيثاً ويُعرب نعتاً.');
    return {
      phrase: `${cWord} ${numWord}`,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `ال${sing} ال${gender === 'm' ? 'واحد' : 'واحدة'}`,
      countedState: `يسبق العدد ويُعرب حسب موقعه في الجملة (${caseName})`,
      adadIrab: `نعت ${caseName} وعلامته ${caseSign} الظاهرة`,
      rulesApplied,
    };
  }
  if (n === 2) {
    const numWord =
      gender === 'm'
        ? syntaxCase === 'raf' ? 'اثنانِ' : 'اثنينِ'
        : syntaxCase === 'raf' ? 'اثنتانِ' : 'اثنتينِ';
    rulesApplied.push('العدد (٢) يطابق المعدود ويُعرب إعراب المثنى (الألف رفعاً، والياء نصباً وجراً).');
    return {
      phrase: `${sing}ان/ين ${numWord} (${numWord})`,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `ال${sing}ان ال${numWord}`,
      countedState: 'المعدود مثنى يسبق العدد غالباً',
      adadIrab: `نعت ${caseName} وعلامته ${syntaxCase === 'raf' ? 'الألف' : 'الياء'} لأنه ملحق بالمثنى`,
      rulesApplied,
    };
  }
  if (n >= 3 && n <= 9) {
    const base = gender === 'm' ? onesM[n] : onesF[n];
    const shinNote = `الأعداد (٣–٩) تخالف المعدود (${gender === 'm' ? 'مؤنث مع المذكر' : 'مذكر مع المؤنث'}).`;
    rulesApplied.push(shinNote, 'معدود (٣–١٠) يكون جمعاً مجروراً بالإضافة.');
    return {
      phrase: `${caseEnd(base)} ${plur}ٍ`,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `ال${caseEnd(base)} ${plur}ٍ / ${caseEnd(base)} ال${plur}ِ`,
      countedState: `مضاف إليه (جمع) مجرور وعلامته الكسرة`,
      adadIrab: `يُعرب حسب موقعه (${caseName} وعلامته ${caseSign})`,
      rulesApplied,
    };
  }
  if (n === 10) {
    const ten = gender === 'm' ? 'عَشَرَة' : 'عَشْر';
    rulesApplied.push(
      'العدد (١٠) مفرداً يخالف المعدود تذكيراً وتأنيثاً.',
      gender === 'm' ? 'شين «عَشَرَة» مفتوحة مع المعدود المذكر.' : 'شين «عَشْر» ساكنة مع المعدود المؤنث.',
      'معدود (٣–١٠) جمع مجرور بالإضافة.'
    );
    return {
      phrase: `${caseEnd(ten)} ${plur}ٍ`,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `${caseEnd(ten)} ال${plur}ِ`,
      countedState: 'مضاف إليه (جمع) مجرور وعلامته الكسرة',
      adadIrab: `يُعرب حسب موقعه (${caseName} وعلامته ${caseSign})`,
      rulesApplied,
    };
  }
  if (n === 11) {
    const phrase = gender === 'm' ? `أحدَ عَشَرَ ${countedAccusative}` : `إحدى عَشْرَةَ ${countedAccusative}`;
    rulesApplied.push('العدد (١١) يطابق المعدود بجزأيه.', gender === 'm' ? 'شين عَشَرَ مفتوحة مع المذكر.' : 'شين عَشْرَةَ ساكنة مع المؤنث.');
    return {
      phrase,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `ال${phrase}`,
      countedState: 'تمييز مفرد منصوب وعلامته الفتحة',
      adadIrab: `عدد مركب مبني على فتح الجزأين في محل ${syntaxCase === 'raf' ? 'رفع' : syntaxCase === 'nasb' ? 'نصب' : 'جر'}`,
      rulesApplied,
    };
  }
  if (n === 12) {
    const first =
      gender === 'm'
        ? syntaxCase === 'raf' ? 'اثنا' : 'اثني'
        : syntaxCase === 'raf' ? 'اثنتا' : 'اثنتي';
    const second = gender === 'm' ? 'عَشَرَ' : 'عَشْرَةَ';
    rulesApplied.push('العدد (١٢) يطابق المعدود بجزأيه.', 'الجزء الأول يُعرب إعراب المثنى وتُحذف نونه للإضافة.');
    return {
      phrase: `${first} ${second} ${countedAccusative}`,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `ال${first} ${second} ${countedAccusative}`,
      countedState: 'تمييز مفرد منصوب وعلامته الفتحة',
      adadIrab: `الجزء الأول: ${caseName} وعلامته ${syntaxCase === 'raf' ? 'الألف' : 'الياء'}، و(${second}) مبني على الفتح لا محل له`,
      rulesApplied,
    };
  }
  if (n >= 13 && n <= 19) {
    const u = n % 10;
    const first = gender === 'm' ? `${onesM[u]}َ` : `${onesF[u]}َ`;
    const second = gender === 'm' ? 'عَشَرَ' : 'عَشْرَةَ';
    rulesApplied.push(
      'الأعداد (١٣–١٩): الجزء الأول يخالف المعدود والثاني يطابقه.',
      gender === 'm' ? 'شين «عَشَرَ» مفتوحة مع المذكر.' : 'شين «عَشْرَةَ» ساكنة مع المؤنث.'
    );
    return {
      phrase: `${first} ${second} ${countedAccusative}`,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `ال${first} ${second} ${countedAccusative}`,
      countedState: 'تمييز مفرد منصوب وعلامته الفتحة',
      adadIrab: `عدد مركب مبني على فتح الجزأين في محل ${syntaxCase === 'raf' ? 'رفع' : syntaxCase === 'nasb' ? 'نصب' : 'جر'}`,
      rulesApplied,
    };
  }
  if (n < 100) {
    const u = n % 10;
    const t = Math.floor(n / 10);
    const tWord = syntaxCase === 'raf' ? tensWordRaf[t] : tensWordObl[t];
    if (u === 0) {
      rulesApplied.push('ألفاظ العقود (٢٠–٩٠) تلزم صورة واحدة مع المذكر والمؤنث وتُعرب كجمع المذكر السالم.');
      return {
        phrase: `${tWord} ${countedAccusative}`,
        ordinalPhrase: buildOrdinal(),
        definitePhrase: `ال${tWord} ${countedAccusative}`,
        countedState: 'تمييز مفرد منصوب وعلامته الفتحة',
        adadIrab: `${caseName} وعلامته ${syntaxCase === 'raf' ? 'الواو' : 'الياء'} لأنه ملحق بجمع المذكر السالم`,
        rulesApplied,
      };
    }
    const uBase =
      u === 1
        ? gender === 'm' ? 'واحد' : 'إحدى'
        : u === 2
        ? gender === 'm'
          ? syntaxCase === 'raf' ? 'اثنانِ' : 'اثنينِ'
          : syntaxCase === 'raf' ? 'اثنتانِ' : 'اثنتينِ'
        : gender === 'm' ? onesM[u] : onesF[u];
    const uFormatted = u === 2 ? uBase : u === 1 && gender === 'f' ? 'إحدى' : caseEnd(uBase);
    rulesApplied.push(
      u <= 2 ? 'الجزء المعطوف عليه (١–٢) يطابق المعدود.' : 'الجزء المعطوف عليه (٣–٩) يخالف المعدود.',
      'المعطوف (العقد) يتبع المعطوف عليه في الإعراب بالواو رفعاً والياء نصباً وجراً.'
    );
    return {
      phrase: `${uFormatted} و${tWord} ${countedAccusative}`,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `ال${uFormatted} وال${tWord} ${countedAccusative}`,
      countedState: 'تمييز (١١–٩٩) مفرد منصوب وعلامته الفتحة',
      adadIrab: `الأول حسب موقعه (${caseName})، و(${tWord}) معطوف ${caseName}`,
      rulesApplied,
    };
  }

  // 100 - 999
  const h = Math.floor(n / 100);
  const rem = n % 100;
  const hWord =
    h === 2
      ? syntaxCase === 'raf' ? 'مئتانِ' : 'مئتينِ'
      : caseEnd(hundredsWords[h]);
  if (rem === 0) {
    rulesApplied.push('المئة ومضاعفاتها تلزم صورة واحدة مع المذكر والمؤنث، ومعدودها مفرد مجرور بالإضافة.');
    return {
      phrase: `${hWord} ${sing}ٍ`,
      ordinalPhrase: buildOrdinal(),
      definitePhrase: `${hWord} ال${sing}ِ`,
      countedState: 'مضاف إليه مفرد مجرور وعلامته الكسرة',
      adadIrab: `${caseName} وعلامته ${h === 2 ? (syntaxCase === 'raf' ? 'الألف' : 'الياء') : caseSign}`,
      rulesApplied,
    };
  }
  const remRes = generateAdadPhrase(rem, nounSingularM, nounPluralM, gender, syntaxCase);
  rulesApplied.push('في الأعداد المركبة فوق المئة يتبع تمييز المعدود آخر رقم منطوق.', ...remRes.rulesApplied);
  return {
    phrase: `${hWord} و${remRes.phrase}`,
    ordinalPhrase: buildOrdinal(),
    definitePhrase: `${hWord} و${remRes.definitePhrase}`,
    countedState: remRes.countedState,
    adadIrab: `المئة (${caseName}) والجزء الثاني معطوف حسب حكمه`,
    rulesApplied,
  };
}

export const SARF_TOPIC_SECTIONS: SarfTopicSection[] = [
  {
    id: 'intro_mizan',
    title: '١. توطئة الصرف والميزان الصرفي',
    summary: 'مفهوم علم الصرف وغايته وما يدخله وما لا يتناوله، وأصل الميزان الصرفي (ف ع ل).',
    points: [
      {
        label: 'تعريف الصرف وما لا يتناوله',
        explanation: 'علم الصرف يدرس بنية الكلمة المفردة وما يطرأ عليها من زيادة أو حذف أو إعلال أو إبدال. ولا يتناول الحروف، ولا الأسماء المبنية (الضمائر، أسماء الإشارة)، ولا الأفعال الجامدة (عسى، ليس، بئس، نعم) ولا الأسماء الأعجمية.',
        examples: ['يدخل: كَتَبَ، كاتِب، مكتوب', 'لا يدخل: هل، هذا، ليسَ، إبراهيم'],
      },
      {
        label: 'الميزان الصرفي (ف ع ل)',
        explanation: 'أكثر الكلمات العربية ثلاثية الأصول؛ لذا وُضع الميزان من (فـ عـ ل). الحرف الأصلي الأول يقابل الفاء، والثاني العين، والثالث اللام. في الرباعي المجرد نزيد لاماً ثانية (فعلل). وحروف الزيادة (سألتمونيها) تُنزل في الميزان بلفظها، والحرف المحذوف يُحذف ما يقابله.',
        examples: ['كَتَبَ ← فَعَلَ', 'دَحْرَجَ ← فَعْلَلَ', 'اِسْتَخْرَجَ ← اِسْتَفْعَلَ', 'قُلْ ← فُلْ', 'قِ ← عِ'],
      },
    ],
  },
  {
    id: 'verbs_sarf',
    title: '٢. أبنية الأفعال والتعدي والتوكيد والمصادر والمشتقات',
    summary: 'أقسام الفعل من حيث الزمن والصحة والاعتلال والتجرد والزيادة والتعدية وأحكام التوكيد.',
    points: [
      {
        label: 'الصحة والاعتلال والتجرد والزيادة',
        explanation: 'الصحيح: سالم (كتب)، مهموز (أخذ)، مضعّف (مدّ، زلزل). المعتل: مثال (وعد)، أجوف (قال)، ناقص (رمى)، لفيف مفروق (وقى) أو مقرون (روى). المجرد ثلاثي (فهم) أو رباعي (طمأن)، والمزيد بحرف أو حرفين أو ثلاثة.',
        examples: ['أَكْرَمَ (مزيد بالهمزة)', 'تَقَدَّمَ (بالتاء والتضعيف)', 'اِسْتَغْفَرَ (بالألف والسين والتاء)'],
      },
      {
        label: 'التعدية واللزوم وأحوال توكيد المضارع بالنون',
        explanation: 'اللازم يكتفي بفاعله (جلس)، والمتعدي ينصب مفعولاً أو أكثر (كتبَ الطالبُ الدرسَ). توكيد المضارع بالنون: واجب (في جواب قسم متصل باللام مثبت مستقبل: والله لأجتهدنَّ)، جائز (بعد طلب: هل تذاكرَنَّ؟)، ممتنع (إذا فقد شرطاً: والله سوف أكتبُ).',
        examples: ['تاللّهِ لأساعدنَّ المحتاجَ (واجب)', 'لا تهملنَّ / لا تهملْ (جائز)'],
      },
      {
        label: 'المصادر والمشتقات',
        explanation: 'المصدر يدل على الحدث مجرداً من الزمن (كتابة، إكرام، استخراج). المشتقات: اسم الفاعل (كاتب / مستخرِج)، اسم المفعول (مكتوب / مستخرَج)، صيغ المبالغة (فعّال، مفعال، فعول، فعيل، فَعِل)، اسم التفضيل (أفعَل)، الزمان والمكان (مَفْعَل / مَفْعِل)، واسم الآلة (مِفْتاح، مِبْرَد).',
        examples: ['عَلِمَ ← عالِم، معلوم، عليم، أعلم', 'مَوْعِد (زمان/مكان)، مِفْعَال (آلة)'],
      },
    ],
  },
  {
    id: 'nouns_sarf',
    title: '٣. أبنية الأسماء والتصغير والنسب والتثنية والجمع',
    summary: 'تجرد الأسماء وزيادتها، قواعد التصغير، النسب، والتثنية والجمع للمقصور والمنقوص والممدود.',
    points: [
      {
        label: 'التصغير (فُعَيْل / فُعَيْعِل / فُعَيْعِيل)',
        explanation: 'يُضم أول الاسم، ويُفتح ثانيه، وتُزاد ياء ساكنة ثالثة: للثلاثي على وزن فُعَيْل (قَلَم ← قُلَيْم)، وللرباعي على فُعَيْعِل (دِرْهَم ← دُرَيْهِم)، وللخماسي الذي رابعه مدّ على فُعَيْعِيل (عُصْفُور ← عُصَيْفِير).',
        examples: ['نَهْر ← نُهَيْر', 'مَسْجِد ← مُسَيْجِد', 'مِصْبَاح ← مُصَيْبِيح'],
      },
      {
        label: 'النسب وتثنية المقصور والمنقوص والممدود',
        explanation: 'النسب: إلحاق ياء مشددة مكسور ما قبلها مع حذف تاء التأنيث (مصر ← مِصْرِيّ، مكة ← مَكِّيّ). وفي التثنية والجمع: المقصور ثالثه يُرد لأصله وفوق الثلاثي يُقلب ياءً (فتى ← فتيان، كبرى ← كبريان). والمنقوص تبقى ياؤه وتُحذف في جمع المذكر (قاضيان / قاضون). والممدود الأصلي يبقى همزة والتأنيث يُقلب واواً (إنشاء ← إنشاءان، صحراء ← صحراوان).',
        examples: ['عَرَب ← عَرَبِيّ', 'مُسْتَشْفَى ← مُسْتَشْفَيَان', 'صَحْرَاء ← صَحْرَاوَان / صَحْرَاوِيّ'],
      },
    ],
  },
  {
    id: 'ilal_ibdal',
    title: '٤. الإعلال والإبدال',
    summary: 'تغيير حروف العلة قلباً أو تسكيناً أو حذفاً (الإعلال)، وإبدال حرف مكان آخر غير علة (الإبدال).',
    points: [
      {
        label: 'إعلال الهمزة والإعلال بالقلب والإعلال بالحذف',
        explanation: 'إعلال القلب: تحول الواو أو الياء ألفاً إذا تحركتا وانفتح ما قبلهما (قَوَلَ ← قالَ، بَيَعَ ← باعَ) أو قلبهما همزة بعد ألف زائدة (سماو ← سماء، قاوِل ← قائل). إعلال الحذف: حذف الواو من المضارع والأمر المثال الواوي (وَعَدَ ← يَعِدُ، عِدْ)، وحذف الأجوف عند التقاء الساكنين (قُلْ، بِعْ)، وحذف الناقص في الجزم (لم يَدْعُ).',
        examples: ['قَوَلَ ← قَالَ (قلب)', 'بَنَاي ← بِنَاء (قلب همزة)', 'وَصَلَ ← يَصِلُ / صِلْ (حذف)'],
      },
      {
        label: 'الإبدال الصرفي',
        explanation: 'جعل حرف صحيح مكان آخر لتيسير النطق؛ مثل إبدال تاء «افْتَعَلَ» طاءً بعد الصاد والضاد والطاء والظاء (اصتبر ← اصْطَبَرَ، اضترب ← اضْطَرَبَ)، وإبدالها دالاً بعد الدال والذال والزاي (ازدَهَرَ، ادَّكَرَ).',
        examples: ['صَبَرَ ← اِصْطَبَرَ', 'زَهَرَ ← اِزْدَهَرَ'],
      },
    ],
  },
];

export const MIZAN_LAB_ITEMS: MizanLabItem[] = [
  {
    word: 'كَتَبَ', root: 'ك ت ب', scale: 'فَعَلَ',
    letters: [{ ch: 'ك', mapTo: 'ف', kind: 'root' }, { ch: 'ت', mapTo: 'ع', kind: 'root' }, { ch: 'ب', mapTo: 'ل', kind: 'root' }],
    note: 'فعل ثلاثي مجرد تقابل حروفه الثلاثة الفاء والعين واللام.',
  },
  {
    word: 'مَكْتُوب', root: 'ك ت ب', scale: 'مَفْعُول',
    letters: [
      { ch: 'م', mapTo: 'م', kind: 'extra' },
      { ch: 'ك', mapTo: 'ف', kind: 'root' },
      { ch: 'ت', mapTo: 'ع', kind: 'root' },
      { ch: 'و', mapTo: 'و', kind: 'extra' },
      { ch: 'ب', mapTo: 'ل', kind: 'root' },
    ],
    note: 'اسم مفعول زيدت فيه الميم أولاً والواو قبل اللام.',
  },
  {
    word: 'اِسْتَخْرَجَ', root: 'خ ر ج', scale: 'اِسْتَفْعَلَ',
    letters: [
      { ch: 'ا', mapTo: 'ا', kind: 'extra' },
      { ch: 'س', mapTo: 'س', kind: 'extra' },
      { ch: 'ت', mapTo: 'ت', kind: 'extra' },
      { ch: 'خ', mapTo: 'ف', kind: 'root' },
      { ch: 'ر', mapTo: 'ع', kind: 'root' },
      { ch: 'ج', mapTo: 'ل', kind: 'root' },
    ],
    note: 'ثلاثي مزيد بثلاثة أحرف (الألف والسين والتاء) تنزل كما هي في الميزان.',
  },
  {
    word: 'يَصِلُ', root: 'و ص ل', scale: 'يَعِلُ',
    letters: [
      { ch: 'ي', mapTo: 'ي', kind: 'extra' },
      { ch: '(و)', mapTo: '(ف)', kind: 'dropped' },
      { ch: 'ص', mapTo: 'ع', kind: 'root' },
      { ch: 'ل', mapTo: 'ل', kind: 'root' },
    ],
    note: 'حُذفت الواو (فاء الكلمة) من الجذر «وصل»؛ لذا حُذفت الفاء في الميزان.',
  },
  {
    word: 'قُلْ', root: 'ق و ل', scale: 'فُلْ',
    letters: [
      { ch: 'ق', mapTo: 'ف', kind: 'root' },
      { ch: '(و)', mapTo: '(ع)', kind: 'dropped' },
      { ch: 'ل', mapTo: 'ل', kind: 'root' },
    ],
    note: 'حُذفت عين الكلمة (الواو/الألف) منعاً لالتقاء الساكنين فصار الوزن فُلْ.',
  },
  {
    word: 'دَحْرَجَ', root: 'د ح ر ج', scale: 'فَعْلَلَ',
    letters: [
      { ch: 'د', mapTo: 'ف', kind: 'root' },
      { ch: 'ح', mapTo: 'ع', kind: 'root' },
      { ch: 'ر', mapTo: 'ل', kind: 'root' },
      { ch: 'ج', mapTo: 'ل', kind: 'root' },
    ],
    note: 'رباعي مجرد؛ فتُزاد لامٌ ثانية في الميزان ليصير فَعْلَلَ.',
  },
  {
    word: 'كَاتِب', root: 'ك ت ب', scale: 'فَاعِل',
    letters: [
      { ch: 'ك', mapTo: 'ف', kind: 'root' },
      { ch: 'ا', mapTo: 'ا', kind: 'extra' },
      { ch: 'ت', mapTo: 'ع', kind: 'root' },
      { ch: 'ب', mapTo: 'ل', kind: 'root' },
    ],
    note: 'اسم فاعل ثلاثي؛ زيدت الألف بعد فاء الكلمة.',
  },
  {
    word: 'انْتَصَرَ', root: 'ن ص ر', scale: 'افْتَعَلَ',
    letters: [
      { ch: 'ا', mapTo: 'ا', kind: 'extra' },
      { ch: 'ن', mapTo: 'ف', kind: 'root' },
      { ch: 'ت', mapTo: 'ت', kind: 'extra' },
      { ch: 'ص', mapTo: 'ع', kind: 'root' },
      { ch: 'ر', mapTo: 'ل', kind: 'root' },
    ],
    note: 'خماسي مزيد بالألف والتاء بعد الفاء؛ فيوزن على افْتَعَلَ.',
  },
  {
    word: 'مَدْرَسَة', root: 'د ر س', scale: 'مَفْعَلَة',
    letters: [
      { ch: 'م', mapTo: 'م', kind: 'extra' },
      { ch: 'د', mapTo: 'ف', kind: 'root' },
      { ch: 'ر', mapTo: 'ع', kind: 'root' },
      { ch: 'س', mapTo: 'ل', kind: 'root' },
      { ch: 'ة', mapTo: 'ة', kind: 'extra' },
    ],
    note: 'اسم مكان على وزن مَفْعَلَة بإضافة الميم أولاً والتاء المربوطة آخراً.',
  },
  {
    word: 'قِ', root: 'و ق ي', scale: 'عِ',
    letters: [
      { ch: '(و)', mapTo: '(ف)', kind: 'dropped' },
      { ch: 'ق', mapTo: 'ع', kind: 'root' },
      { ch: '(ي)', mapTo: '(ل)', kind: 'dropped' },
    ],
    note: 'أمر من اللفيف المفروق «وقى»؛ حُذفت الفاء واللام وبقيت العين فقط (عِ)!',
  },
];

export const TASGHIR_LAB_ITEMS: TasghirLabItem[] = [
  { base: 'جَبَل', diminutive: 'جُبَيْل', pattern: 'فُعَيْل', reason: 'اسم ثلاثي: يُضم أوله ويُفتح ثانيه وتُزاد ياء التصغير الساكنة ثالثة.' },
  { base: 'شَجَرَة', diminutive: 'شُجَيْرَة', pattern: 'فُعَيْلَة', reason: 'تُصغر الأحرف الثلاثة الأولى وتبقى تاء التأنيث كما هي.' },
  { base: 'دِرْهَم', diminutive: 'دُرَيْهِم', pattern: 'فُعَيْعِل', reason: 'اسم رباعي: يُضم الأول ويُفتح الثاني وتُزاد ياء التصغير ويُكسر ما بعدها.' },
  { base: 'عُصْفُور', diminutive: 'عُصَيْفِير', pattern: 'فُعَيْعِيل', reason: 'اسم خماسي رابعه حرف مدّ (واو) فتُقلب ياءً في وزن فُعَيْعِيل.' },
  { base: 'بَاب', diminutive: 'بُوَيْب', pattern: 'فُعَيْل', reason: 'الألف منقلبة عن واو (أبواب) فتُردّ إلى أصلها الواو عند التصغير.' },
  { base: 'شَمْس', diminutive: 'شُمَيْسَة', pattern: 'فُعَيْلَة', reason: 'مؤنث ثلاثي خالٍ من التاء فتُرد إليه التاء المربوطة عند التصغير.' },
  { base: 'قَلَم', diminutive: 'قُلَيْم', pattern: 'فُعَيْل', reason: 'ثلاثي صحيح يُضم أوله ويُفتح ثانيه مع ياء التصغير.' },
  { base: 'مَسْجِد', diminutive: 'مُسَيْجِد', pattern: 'فُعَيْعِل', reason: 'اسم رباعي يُصغر على وزن فُعَيْعِل.' },
  { base: 'مِصْبَاح', diminutive: 'مُصَيْبِيح', pattern: 'فُعَيْعِيل', reason: 'خماسي رابعه ألف مد فتُقلب ياءً (مُصَيْبِيح).' },
  { base: 'نَاب', diminutive: 'نُيَيْب', pattern: 'فُعَيْل', reason: 'الألف أصلها ياء (أنياب) فتُرد إلى أصلها الياء في التصغير.' },
];

export const NASAB_LAB_ITEMS: NasabLabItem[] = [
  { base: 'مِصْر', nisba: 'مِصْرِيّ', rule: 'إلحاق ياء النسب المشددة مع كسر الحرف الذي قبلها.' },
  { base: 'الْقَاهِرَة', nisba: 'قَاهِرِيّ', rule: 'تُحذف «أل» وتاء التأنيث المربوطة عند النسب.' },
  { base: 'صَحْرَاء', nisba: 'صَحْرَاوِيّ', rule: 'الهمزة للتأنيث في الممدود فتُقلب واواً قبل ياء النسب.' },
  { base: 'فَتًى', nisba: 'فَتَوِيّ', rule: 'المقصور الثلاثي تُقلب ألفه واواً مع فتح ما قبلها.' },
  { base: 'قَاضٍ', nisba: 'قَاضَوِيّ', rule: 'المنقوص الرباعي يجوز حذف يائه أو قلبها واواً بعد فتح ما قبلها.' },
  { base: 'مَلِك', nisba: 'مَلَكِيّ', rule: 'الثلاثي مكسور العين تُفتح عينه عند النسب تخفيفاً.' },
  { base: 'نَبِيّ', nisba: 'نَبَوِيّ', rule: 'الاسم على وزن فَعيل تُحذف ياؤه وتُفتح عينه وتُقلب الواو في النسب.' },
  { base: 'مُصْطَفَى', nisba: 'مُصْطَفِيّ', rule: 'المقصور الخماسي فأكثر تُحذف ألفه وجوباً عند النسب.' },
  { base: 'إِنْشَاء', nisba: 'إِنْشَائِيّ', rule: 'الممدود الأصلي الهمزة تبقى همزته عند النسب (ويجوز قلبها واواً).' },
  { base: 'عُلُوم', nisba: 'عِلْمِيّ', rule: 'عند النسب إلى الجمع يُردّ إلى مفرده (عِلْم ← عِلْمِيّ).' },
];

export const SARF_QUIZ_ITEMS: SarfQuizItem[] = [
  {
    id: 'sq1', topic: 'الميزان الصرفي',
    prompt: 'ما الوزن الصرفي الصحيح لفعل الأمر «عِ» من الفعل «وَعَى»؟',
    options: ['فِعْ', 'عِ', 'لِ', 'اِفْعِلْ'],
    correctIndex: 1,
    explanation: 'حُذفت فاء الكلمة (الواو) ولامها (الألف) وبقيت العين فقط؛ فوزنه «عِ».',
  },
  {
    id: 'sq2', topic: 'أبنية الأفعال',
    prompt: 'الفعل «قَالَ» من حيث الصحة والاعتلال يُصنف أنه فعل:',
    options: ['معتل مثال', 'معتل أجوف', 'معتل ناقص', 'صحيح مهموز'],
    correctIndex: 1,
    explanation: 'وسطه حرف علة (الألف المنقلبة عن واو: يقول)؛ لذا فهو معتل أجوف.',
  },
  {
    id: 'sq3', topic: 'التوكيد بالنون',
    prompt: 'حكم توكيد الفعل بالنون في قولنا: «واللهِ لأُذاكرنَّ دروسي» هو:',
    options: ['ممتنع', 'جائز', 'واجب', 'شاذ'],
    correctIndex: 2,
    explanation: 'وقع جواباً لقسم متصل بلام التوكيد ومثبت ودالّ على الاستقبال، فيجب توكيده بالنون.',
  },
  {
    id: 'sq4', topic: 'المشتقات',
    prompt: 'أي الكلمات الآتية اسم مفعول من الفعل غير الثلاثي «أَكْرَمَ»؟',
    options: ['كَارِم', 'مُكْرِم', 'مُكْرَم', 'كَرِيم'],
    correctIndex: 2,
    explanation: 'اسم المفعول من غير الثلاثي يكون على وزن مضارعه مع إبدال حرف المضارعة ميماً مضمومة وفتح ما قبل الآخر: مُكْرَم.',
  },
  {
    id: 'sq5', topic: 'التصغير',
    prompt: 'ما التصغير الصحيح لكلمة «هِنْد» (مؤنث ثلاثي بلا تاء)؟',
    options: ['هُنَيْد', 'هُنَيْدَة', 'هُنَايِد', 'هُنُود'],
    correctIndex: 1,
    explanation: 'المؤنث الثلاثي الخالي من التاء تُزاد له التاء المربوطة عند التصغير: هُنَيْدَة.',
  },
  {
    id: 'sq6', topic: 'النسب',
    prompt: 'النسب الصحيح إلى مدينة «الْمَنْصُورَة» هو:',
    options: ['الْمَنْصُورِيّ', 'مَنْصُورِيّ', 'مَنْصُورَتِيّ', 'نَصْرِيّ'],
    correctIndex: 1,
    explanation: 'تُحذف «أل» التعريف وتاء التأنيث المربوطة وتُزاد ياء النسب المشددة: مَنْصُورِيّ.',
  },
  {
    id: 'sq7', topic: 'الإبدال الصرفي',
    prompt: 'ماذا حدث في كلمة «اِزْدَهَرَ» المأخوذة من «زَهَرَ» على وزن افتعل؟',
    options: ['حذفت الفاء', 'أُبدلت تاء افتعل دالاً بعد الزاي', 'أُبدلت الزاي سيناً', 'زِيدت همزة قطع'],
    correctIndex: 1,
    explanation: 'إذا وقعت تاء «افتعل» بعد الدال أو الذال أو الزاي أُبدلت دالاً: ازتهر ← ازْدَهَرَ.',
  },
  {
    id: 'sq8', topic: 'الإعلال',
    prompt: 'نوع الإعلال في تحوّل «قَوَلَ ← قَالَ» هو:',
    options: ['إعلال بالحذف', 'إعلال بالتسكين', 'إعلال بالقلب', 'إبدال صحيح'],
    correctIndex: 2,
    explanation: 'تحركت الواو وانفتح ما قبلها فقُلبت ألفاً؛ وهذا هو الإعلال بالقلب.',
  },
];

export const BALAGHA_TOPIC_SECTIONS: BalaghaTopicSection[] = [
  {
    id: 'intro_balagha',
    branch: 'intro', branchName: 'تمهيد',
    title: 'تعريف البلاغة وأقسام علومها',
    summary: 'البلاغة هي مطابقة الكلام لمقتضى الحال مع فصاحة ألفاظه وتراكيبه.',
    items: [
      { term: 'علوم البلاغة الثلاثة', detail: '١- علم البيان (التصوير والتعبير الفني). ٢- علم المعاني (مطابقة التراكيب للمقصد). ٣- علم البديع (المحسنات اللفظية والمعنوية).', example: 'ألفاظٌ فصيحة + معنى شريف + مقام مناسب' },
    ],
  },
  {
    id: 'bayan',
    branch: 'bayan', branchName: 'علم البيان',
    title: 'التشبيه، الحقيقة والمجاز، الاستعارة، والكناية',
    summary: 'إيراد المعنى الواحد بطرق تصويرية متعددة في الوضوح والدلالة.',
    items: [
      { term: 'التشبيه وأركانه وأقسامه', detail: 'الأركان: المشبه + المشبه به + الأداة + وجه الشبه. المفصل (ذكرت الأربعة)، المجمل (حُذف الوجه أو الأداة)، البليغ (المشبه والمشبه به فقط)، التمثيلي (صورة بصورة)، والضمني (يُفهم من السياق).', example: 'العلمُ كالنورِ في الهداية (مفصل) · العلمُ نورٌ (بليغ)' },
      { term: 'الحقيقة والمجاز (المرسل والعقلي)', detail: 'المجاز المرسل: كلمة في غير معناها الأصلي لعلاقة غير المشابهة (الجزئية، الكلية، السببية، المسببية، المحلية، الحالية، اعتبار ما كان/سيكون). المجاز العقلي: إسناد الفعل لغير فاعله الحقيقي لعلاقة.', example: 'شربتُ ماءَ النيل (كلية) · بنى الأميرُ المدينةَ (عقلي/سببية)' },
      { term: 'الاستعارة (التصريحية والمكنية)', detail: 'تشبيه بليغ حُذف أحد طرفيه: المكنية (حُذف المشبه به وبقيت صفة من لوازمه)، التصريحية (صُرّح بالمشبه به وحُذف المشبه).', example: 'ابتسمتِ الأزهارُ (مكنية) · عبرَ أسودُنا القناةَ (تصريحية)' },
      { term: 'الكناية وأنواعها', detail: 'لفظ أُريد به لازم معناه مع جواز إرادة المعنى الأصلي: كناية عن صفة، عن موصوف، عن نسبة.', example: 'ألقى الجنديُّ سلاحَهُ (صفة الاستسلام) · لغة الضاد (موصوف) · المجدُ بين ثوبيه (نسبة)' },
    ],
  },
  {
    id: 'maani',
    branch: 'maani', branchName: 'علم المعاني',
    title: 'الخبر والإنشاء، المساواة والإيجاز والإطناب، القصر والفصل والوصل',
    summary: 'ملاءمة تراكيب الجملة وأساليبها لحال المخاطَب وغرض المتكلم.',
    items: [
      { term: 'الخبر وأضربه', detail: 'كلام يحتمل الصدق والكذب: ابتدائي (خالي الذهن بلا مؤكدات)، طلبي (متردد بمؤكد واحد)، إنكاري (منكر بمؤكدين فأكثر).', example: 'العلمُ نافعٌ (ابتدائي) · إِنَّ العلمَ لنافعٌ (إنكاري)' },
      { term: 'الإنشاء (الطلبي وغير الطلبي)', detail: 'الطلبي خمسة: الأمر، النهي، الاستفهام، التمني (ليت)، النداء. غير الطلبي: التعجب، المدح والذم (نعم/بئس)، القسم، الرجاء (لعل/عسى).', example: 'أَقْبِلْ على العلمِ (أمر) · ما أجملَ الصدقَ! (تعجب)' },
      { term: 'المساواة والإيجاز والإطناب والقصر والفصل والوصل', detail: 'المساواة (اللفظ بقدر المعنى)، الإيجاز (قِصَر أو حذف)، الإطناب (زيادة اللفظ لفائدة كالترادف والتعليل)، القصر (تخصيص أمر بآخر بالنفي والاستثناء أو إنّما أو التقديم)، والفصل والوصل (ترك العطف بالواو أو استعماله).', example: 'إِنَّمَا المُؤْمِنُونَ إِخْوَةٌ (قصر بـ إنّما)' },
    ],
  },
  {
    id: 'badi',
    branch: 'badi', branchName: 'علم البديع',
    title: 'المحسنات اللفظية والمعنوية',
    summary: 'تزيين الكلام وتحسين موسيقاه ومعانيه بعد مطابقته لمقتضى الحال.',
    items: [
      { term: 'المحسنات اللفظية (الجناس، الاقتباس، السجع)', detail: 'الجناس: تشابه كلمتين في اللفظ واختلافهما في المعنى (تام أو ناقص). الاقتباس: تضمين النثر أو الشعر شيئاً من القرآن أو الحديث. السجع: توافق الفواصل في الحرف الأخير في النثر.', example: 'صَلَّيْتُ المَغْرِبَ فِي المَغْرِبِ (جناس تام) · الحُرُّ إِذَا وَعَدَ وَفَى، وَإِذَا أَعَانَ كَفَى (سجع)' },
      { term: 'المحسنات المعنوية', detail: 'الطباق (الجمع بين الضدين إيجاباً أو سلباً)، المقابلة (أكثر من معنى ضد أكثر من معنى بالترتيب)، التورية (لفظ له معنيان قريب غير مراد وبعيد مراد)، حسن التعليل (ادعاء علة أدبية لطيفة)، تأكيد المدح بما يشبه الذم وعكسه، وأسلوب الحكيم (تلقي المخاطَب بغير ما يترقب).', example: 'العلمُ والجهلُ (طباق إيجاب) · يحلُّ لهم الطيباتِ ويحرِّمُ عليهم الخبائثَ (مقابلة)' },
    ],
  },
];

export const BALAGHA_ANALYZER_ITEMS: BalaghaAnalyzerItem[] = [
  {
    id: 'ba1',
    sentence: 'العِلْمُ كَالنُّورِ فِي الهِدَايَةِ.',
    type: 'تشبيه مفصل',
    branch: 'علم البيان',
    options: ['تشبيه مفصل', 'تشبيه بليغ', 'استعارة مكنية', 'طباق'],
    pillars: { mushabbah: 'العِلْمُ', mushabbahBih: 'النُّورِ', tool: 'الكاف (كـ)', wajh: 'الهداية' },
    secretOfBeauty: 'التوضيح؛ حيث بيّن أثر العلم المعنوي بتشبيهه بالنور المحسوس.',
  },
  {
    id: 'ba2',
    sentence: 'الأُمُّ مَدْرَسَةٌ.',
    type: 'تشبيه بليغ',
    branch: 'علم البيان',
    options: ['تشبيه مفصل', 'تشبيه بليغ', 'استعارة تصريحية', 'سجع'],
    pillars: { mushabbah: 'الأُمُّ', mushabbahBih: 'مَدْرَسَةٌ', tool: 'محذوفة', wajh: 'محذوف (التربية وبناء الأجيال)' },
    secretOfBeauty: 'التوضيح وبيان عظمة دور الأم في تربية الأبناء وبناء المجتمع.',
  },
  {
    id: 'ba3',
    sentence: 'ضَحِكَتِ الأَرْضُ مِنْ بُكَاءِ السَّمَاءِ.',
    type: 'استعارة مكنية',
    branch: 'علم البيان',
    options: ['تشبيه مجمل', 'استعارة مكنية', 'استعارة تصريحية', 'جناس تام'],
    pillars: { mushabbah: 'الأرض والسماء', mushabbahBih: 'إنسان يضحك ويبكي (محذوف)', tool: 'استعارة', wajh: 'الأزهار والمطر' },
    secretOfBeauty: 'التشخيص؛ لأن الشاعر صوّر الأرض والسماء بصورة إنسان يشعر ويضحك ويبكي.',
  },
  {
    id: 'ba4',
    sentence: 'اللَّيْلُ وَالنَّهَارُ يَتَعَاقَبَانِ.',
    type: 'طباق إيجاب',
    branch: 'علم البديع (محسن معنوي)',
    options: ['طباق إيجاب', 'جناس ناقص', 'استعارة تصريحية', 'تشبيه تمثيلي'],
    secretOfBeauty: 'يبرز المعنى ويؤكده ويوضحه بذكر الشيء وضده.',
  },
  {
    id: 'ba5',
    sentence: 'الحُرُّ إِذَا وَعَدَ وَفَى، وَإِذَا أَعَانَ كَفَى.',
    type: 'سجع',
    branch: 'علم البديع (محسن لفظي)',
    options: ['سجع', 'مقابلة', 'استعارة مكنية', 'أسلوب قصر'],
    secretOfBeauty: 'يعطي جرساً موسيقياً جميلاً تطرب له الأذن ويلفت الانتباه.',
  },
  {
    id: 'ba6',
    sentence: 'يُحِلُّ لَهُمُ الطَّيِّبَاتِ وَيُحَرِّمُ عَلَيْهِمُ الْخَبَائِثَ.',
    type: 'مقابلة',
    branch: 'علم البديع (محسن معنوي)',
    options: ['تشبيه بليغ', 'مقابلة', 'تورية', 'جناس تام'],
    secretOfBeauty: 'توضيح المعنى وتقويته بالمقارنة بين معنيين متضادين متتابعين.',
  },
  {
    id: 'ba7',
    sentence: 'عَبَرَ أُسُودُنَا قَنَاةَ السُّوَيْسِ.',
    type: 'استعارة تصريحية',
    branch: 'علم البيان',
    options: ['استعارة تصريحية', 'استعارة مكنية', 'تشبيه بليغ', 'طباق سلب'],
    pillars: { mushabbah: 'الجنود المصريون (محذوف)', mushabbahBih: 'أسودنا (مصرّح به)', wajh: 'الشجاعة والإقدام' },
    secretOfBeauty: 'التوضيح والإيحاء بشجاعة الجنود وإقدامهم كالأسود.',
  },
  {
    id: 'ba8',
    sentence: 'أَلْقَى الْخَطِيبُ كَلِمَةً مُؤَثِّرَةً.',
    type: 'مجاز مرسل (علاقته الجزئية)',
    branch: 'علم البيان',
    options: ['مجاز مرسل (علاقته الجزئية)', 'تشبيه مجمل', 'جناس تام', 'كناية عن نسبة'],
    secretOfBeauty: 'الإيجاز والدقة في اختيار العلاقة (أطلق الجزء «كلمة» وأراد الكل «الخطبة»).',
  },
  {
    id: 'ba9',
    sentence: 'أُحِبُّ لُغَةَ الضَّادِ الْخَالِدَةَ.',
    type: 'كناية عن موصوف',
    branch: 'علم البيان',
    options: ['كناية عن موصوف', 'استعارة تصريحية', 'مقابلة', 'سجع'],
    secretOfBeauty: 'الإتيان بالمعنى مصحوباً بالدليل عليه في إيجاز وتجسيم (والموصوف هو اللغة العربية).',
  },
  {
    id: 'ba10',
    sentence: 'صَلَّيْتُ الْمَغْرِبَ فِي الْمَغْرِبِ.',
    type: 'جناس تام',
    branch: 'علم البديع (محسن لفظي)',
    options: ['جناس تام', 'طباق إيجاب', 'استعارة مكنية', 'تشبيه مفصل'],
    secretOfBeauty: 'إحداث جرس موسيقي محبّب لاتفاق اللفظين نطقاً واختلافهما معنى (الصلاة والبلد).',
  },
  {
    id: 'ba11',
    sentence: 'إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ.',
    type: 'أسلوب قصر (بـ إنَّما)',
    branch: 'علم المعاني',
    options: ['أسلوب قصر (بـ إنَّما)', 'استعارة مكنية', 'طباق سلب', 'تشبيه مجمل'],
    secretOfBeauty: 'التخصيص والتوكيد على متانة رابطة الأخوة الإيمانية.',
  },
  {
    id: 'ba12',
    sentence: 'وَقَالُوا: يَعْلَمُونَ وَلا يَعْلَمُونَ حَقِيقَةَ الْأَمْرِ.',
    type: 'طباق سلب',
    branch: 'علم البديع (محسن معنوي)',
    options: ['طباق سلب', 'جناس تام', 'سجع', 'كناية عن موصوف'],
    secretOfBeauty: 'إبراز التناقض وتأكيد المعنى بالجمع بين الفعل المثبت ومنفيّه.',
  },
  {
    id: 'ba13',
    sentence: 'مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ كَمَثَلِ الْجَسَدِ الْوَاحِدِ.',
    type: 'تشبيه تمثيلي',
    branch: 'علم البيان',
    pillars: { mushabbah: 'صورة المؤمنين في تعاونهم', mushabbahBih: 'صورة الجسد يتألم كله لعضو واحد', tool: 'الكاف' },
    options: ['تشبيه تمثيلي', 'مجاز مرسل', 'تورية', 'جناس ناقص'],
    secretOfBeauty: 'التوضيح وتصوير حالة كاملة مترابطة بحالة حسية ملموسة.',
  },
  {
    id: 'ba14',
    sentence: 'إِنَّ الْأَمَلَ لَمُضِيءٌ فِي قُلُوبِ الصَّادِقِينَ.',
    type: 'خبر إنكاري',
    branch: 'علم المعاني',
    options: ['خبر إنكاري', 'أسلوب نداء', 'طباق إيجاب', 'جناس تام'],
    secretOfBeauty: 'التوكيد القوي باستخدام مؤكدين (إنَّ واللام المزحلقة) لترسيخ التفاؤل.',
  },
];

export const ARABIC_PRIMARY_LEXICON: ArabicLexiconEntry[] = [
  { word: 'الْاِجْتِهَادُ', pronunciation: 'الْاِجْـتِـهَادُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'بَذْلُ الجُهْدِ والعملُ بجدٍّ ونشاطٍ لتحقيقِ النجاحِ.', synonym: 'المُثَابَرَةُ', antonym: 'الْكَسَلُ', singularOrPluralLabel: 'الجذر', singularOrPluralValue: 'ج هـ د', example: 'الْاِجْتِهَادُ فِي الْمُذَاكَرَةِ طَرِيقُ التَّفَوُّقِ.', icon: '📚' },
  { word: 'التَّعَاوُنُ', pronunciation: 'التَّـعَـاوُنُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'مُشَارَكَةُ النَّاسِ ومُسَاعَدَةُ بَعْضِهِمْ بَعْضاً فِي الْخَيْرِ.', synonym: 'التَّكَاتُفُ', antonym: 'التَّفَرُّقُ', singularOrPluralLabel: 'الفعل', singularOrPluralValue: 'تَعَاوَنَ', example: 'نَظَّفَ التَّلَامِيذُ الْحَدِيقَةَ بِالتَّعَاوُنِ.', icon: '🤝' },
  { word: 'النَّظَافَةُ', pronunciation: 'النَّـظَـافَـةُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'طَهَارَةُ الْجِسْمِ وَالثِّيَابِ وَالْمَكَانِ مِنَ الْأَوْسَاخِ.', synonym: 'الطَّهَارَةُ', antonym: 'الْقَذَارَةُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'نَظِيفٌ', example: 'النَّظَافَةُ تَحْمِي أَجْسَادَنَا مِنَ الْأَمْرَاضِ.', icon: '✨' },
  { word: 'الصِّدْقُ', pronunciation: 'الصِّـدْقُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'قَوْلُ الْحَقِيقَةِ وَمُطَابَقَةُ الْكَلَامِ لِلْوَاقِعِ.', synonym: 'الْأَمَانَةُ', antonym: 'الْكَذِبُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'صَادِقٌ', example: 'الصِّدْقُ خُلُقٌ نَبِيلٌ يَرْفَعُ قَدْرَ صَاحِبِهِ.', icon: '💎' },
  { word: 'الشَّجَاعَةُ', pronunciation: 'الشَّـجَـاعَـةُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'الْإِقْدَامُ وَقُوَّةُ الْقَلْبِ عِنْدَ الشَّدَائِدِ وَقَوْلِ الْحَقِّ.', synonym: 'الْجُرْأَةُ', antonym: 'الْجُبْنُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'شُجَاعٌ (ج: شُجْعَانٌ)', example: 'دَافَعَ الْجُنْدِيُّ عَنْ وَطَنِهِ بِشَجَاعَةٍ.', icon: '🦁' },
  { word: 'الْأَمَلُ', pronunciation: 'الْأَمَـلُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'التَّفَاؤُلُ وَتَوَقُّعُ الْخَيْرِ وَالنَّجَاحِ فِي الْمُسْتَقْبَلِ.', synonym: 'الرَّجَاءُ', antonym: 'الْيَأْسُ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْآمَالُ', example: 'نَسْتَقْبِلُ الصَّبَاحَ بِالْبَسْمَةِ وَالْأَمَلِ.', icon: '🌅' },
  { word: 'الْحَدِيقَةُ', pronunciation: 'الْحَـدِيـقَـةُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'أَرْضٌ مُزَيَّنَةٌ بِالْأَشْجَارِ وَالْأَزْهَارِ يَتَنَزَّهُ فِيهَا النَّاسُ.', synonym: 'الْبُسْتَانُ', antonym: 'الصَّحْرَاءُ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْحَدَائِقُ', example: 'فِي الْحَدِيقَةِ أَزْهَارٌ مُلَوَّنَةٌ وَفَرَاشَاتٌ.', icon: '🌳' },
  { word: 'النَّهْرُ', pronunciation: 'النَّـهْـرُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'مَجْرًى مَائِيٌّ كَبِيرٌ يَجْرِي فِيهِ الْمَاءُ الْعَذْبُ.', synonym: 'الْمَجْرَى', antonym: 'الْجَفَافُ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْأَنْهَارُ', example: 'يَهَبُ نَهْرُ النِّيلِ الْخَيْرَ لِأَرْضِ مِصْرَ.', icon: '🌊' },
  { word: 'الصَّدِيقُ', pronunciation: 'الصَّـدِيـقُ', pos: 'اسم', category: 'أسرة ومجتمع', meaning: 'الرَّفِيقُ الْمُخْلِصُ الَّذِي يُشَارِكُكَ الْفَرَحَ وَيُسَاعِدُكَ.', synonym: 'الرَّفِيقُ / الْخَلِيلُ', antonym: 'الْعَدُوُّ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْأَصْدِقَاءُ', example: 'الصَّدِيقُ الْوَفِيُّ كَنْزٌ لَا يُقَدَّرُ بِثَمَنٍ.', icon: '👬' },
  { word: 'الْعِلْمُ', pronunciation: 'الْعِـلْـمُ', pos: 'اسم', category: 'مدرسة وعلم', meaning: 'الْمَعْرِفَةُ النَّافِعَةُ الَّتِي تَنْفَعُ الْإِنْسَانَ وَتُطَوِّرُ الْحَيَاةَ.', synonym: 'الْمَعْرِفَةُ', antonym: 'الْجَهْلُ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْعُلُومُ', example: 'بِالْعِلْمِ وَالْأَخْلَاقِ تَتَقَدَّمُ الْأُمَمُ.', icon: '🔬' },
  { word: 'الْوَطَنُ', pronunciation: 'الْوَطَـنُ', pos: 'اسم', category: 'أسرة ومجتمع', meaning: 'الْبَلَدُ الَّذِي نَعِيشُ فِيهِ وَنَنْتَمِي إِلَيْهِ وَنُحِبُّهُ.', synonym: 'الدِّيَارُ / الْبَلَدُ', antonym: 'الْغُرْبَةُ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْأَوْطَانُ', example: 'حُبُّ الْوَطَنِ يَدْفَعُنَا إِلَى إِتْقَانِ الْعَمَلِ.', icon: '🇪🇬' },
  { word: 'السَّعَادَةُ', pronunciation: 'السَّـعَـادَةُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'شُعُورٌ جَمِيلٌ بِالْفَرَحِ وَالطُّمَأْنِينَةِ وَالرِّضَا.', synonym: 'الْفَرَحُ / السُّرُورُ', antonym: 'الشَّقَاءُ / الْحُزْنُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'سَعِيدٌ (ج: سُعَدَاءُ)', example: 'تَغْمُرُ السَّعَادَةُ قُلُوبَنَا عِنْدَ مُسَاعَدَةِ الْمُحْتَاجِ.', icon: '😊' },
  { word: 'يَحْمِي', pronunciation: 'يَحْـمِـي', pos: 'فعل مضارع', category: 'أفعال وصفات', meaning: 'يَحْفَظُ الشَّيْءَ وَيَدْفَعُ عَنْهُ الضَّرَرَ.', synonym: 'يَصُونُ / يَحْفَظُ', antonym: 'يُؤْذِي / يُضَيِّعُ', singularOrPluralLabel: 'الماضي', singularOrPluralValue: 'حَمَى', example: 'يَحْمِي الْحَارِسُ بَوَّابَةَ الْمَدْرَسَةِ.', icon: '🛡️' },
  { word: 'يَبْتَسِمُ', pronunciation: 'يَبْـتَـسِـمُ', pos: 'فعل مضارع', category: 'أفعال وصفات', meaning: 'يُظْهِرُ انْشِرَاحاً وَفَرَحاً لَطِيفاً عَلَى وَجْهِهِ.', synonym: 'يَتَهَلَّلُ', antonym: 'يَعْبِسُ', singularOrPluralLabel: 'المصدر', singularOrPluralValue: 'الْاِبْتِسَامُ', example: 'يَبْتَسِمُ الطِّفْلُ حِينَ يَسْمَعُ قِصَّةً مُمْتِعَةً.', icon: '😄' },
  { word: 'الْكِتَابُ', pronunciation: 'الْكِـتَـابُ', pos: 'اسم', category: 'مدرسة وعلم', meaning: 'أَوْرَاقٌ مُجَلَّدَةٌ مَطْبُوعٌ فِيهَا عِلْمٌ أَوْ قِصَصٌ مُفِيدَةٌ.', synonym: 'الْمُصَنَّفُ / السِّفْرُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْكُتُبُ', example: 'الْكِتَابُ خَيْرُ جَلِيسٍ فِي كُلِّ وَقْتٍ.', icon: '📘' },
  { word: 'الْمَكْتَبَةُ', pronunciation: 'الْمَكْـتَـبَـةُ', pos: 'اسم', category: 'مدرسة وعلم', meaning: 'مَكَانٌ هَادِئٌ تُحْفَظُ فِيهِ الْكُتُبُ لِلْقِرَاءَةِ وَالْاِطِّلَاعِ.', synonym: 'دَارُ الْكُتُبِ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْمَكْتَبَاتُ', example: 'قَرَأْتُ قِصَّةً شَيِّقَةً فِي مَكْتَبَةِ الْمَدْرَسَةِ.', icon: '🏛️' },
  { word: 'الْبِيئَةُ', pronunciation: 'الْبِـيـئَـةُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'كُلُّ مَا يُحِيطُ بِالْإِنْسَانِ مِنْ هَوَاءٍ وَمَاءٍ وَنَبَاتٍ وَأَرْضٍ.', synonym: 'الْمُحِيطُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْبِيئَاتُ', example: 'زِرَاعَةُ الْأَشْجَارِ تُحَافِظُ عَلَى جَمَالِ الْبِيئَةِ.', icon: '🌿' },
  { word: 'جَمِيلٌ', pronunciation: 'جَـمِـيـلٌ', pos: 'اسم (صفة)', category: 'أفعال وصفات', meaning: 'حَسَنُ الْمَنْظَرِ وَالصُّورَةِ يَسُرُّ النَّاظِرِينَ.', synonym: 'رَائِعٌ / بَدِيعٌ', antonym: 'قَبِيحٌ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'جُمَلَاءُ / جَمِيلُونَ', example: 'رَسَمَتْ سَارَةُ مَنْظَراً جَمِيلاً لِلْغُرُوبِ.', icon: '🌸' },
  { word: 'سَرِيعٌ', pronunciation: 'سَـرِيـعٌ', pos: 'اسم (صفة)', category: 'أفعال وصفات', meaning: 'يَتَحَرَّكُ أَوْ يُنْجَزُ فِي وَقْتٍ قَصِيرٍ.', synonym: 'عَاجِلٌ / خَفِيفٌ', antonym: 'بَطِيءٌ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'سِرَاعٌ', example: 'الْفَهْدُ حَيَوَانٌ سَرِيعُ الْجَرْيِ.', icon: '⚡' },
  { word: 'قَدِيمٌ', pronunciation: 'قَـدِيـمٌ', pos: 'اسم (صفة)', category: 'أفعال وصفات', meaning: 'مَضَى عَلَى وُجُودِهِ زَمَنٌ طَوِيلٌ.', synonym: 'عَرِيقٌ / عَتِيقٌ', antonym: 'حَدِيثٌ / جَدِيدٌ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'قُدَمَاءُ', example: 'بَنَى أَجْدَادُنَا الْقُدَمَاءُ الْأَهْرَامَاتِ.', icon: '🏺' },
  { word: 'وَاسِعٌ', pronunciation: 'وَاسِـعٌ (وَاسِعَةٌ)', pos: 'اسم (صفة)', category: 'أفعال وصفات', meaning: 'مُمْتَدُّ الْمِسَاحَةِ كَبِيرٌ فَسِيحٌ.', synonym: 'فَسِيحٌ / رَحْبٌ', antonym: 'ضَيِّقٌ', singularOrPluralLabel: 'المفرد المؤنث', singularOrPluralValue: 'وَاسِعَةٌ', example: 'فِنَاءُ مَدْرَسَتِنَا وَاسِعٌ وَنَظِيفٌ.', icon: '🏟️' },
  { word: 'نَشِيطٌ', pronunciation: 'نَـشِـيـطٌ', pos: 'اسم (صفة)', category: 'أفعال وصفات', meaning: 'جَادٌّ وَمُقْبِلٌ عَلَى الْعَمَلِ بِحَيَوِيَّةٍ وَهِمَّةٍ.', synonym: 'مُجِدٌّ / مُثَابِرٌ', antonym: 'كَسُولٌ / خَامِلٌ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'نُشَطَاءُ', example: 'التِّلْمِيذُ النَّشِيطُ يَسْتَيْقِظُ مُبَكِّراً.', icon: '🐝' },
  { word: 'الْقَمَرُ', pronunciation: 'الْـقَـمَـرُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'جِرْمٌ سَمَاوِيٌّ يَدُورُ حَوْلَ الْأَرْضِ وَيُنِيرُ اللَّيْلَ.', synonym: 'الْبَدْرُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْأَقْمَارُ', example: 'يَظْهَرُ الْقَمَرُ مُنِيراً فِي السَّمَاءِ لَيْلاً.', icon: '🌙' },
  { word: 'الشَّمْسُ', pronunciation: 'الشَّـمْـسُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'نَجْمٌ مُضِيءٌ يَمُدُّ الْأَرْضَ بِالضَّوْءِ وَالدِّفْءِ.', synonym: 'الذُّكَاءُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الشُّمُوسُ', example: 'تُشْرِقُ الشَّمْسُ كُلَّ صَبَاحٍ بِالدِّفْءِ.', icon: '☀️' },
  { word: 'الْاِحْتِرَامُ', pronunciation: 'الْاِحْـتِـرَامُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'التَّقْدِيرُ وَحُسْنُ الْمُعَامَلَةِ لِلْكِبَارِ وَالْمُعَلِّمِينَ وَالْآخَرِينَ.', synonym: 'التَّوْقِيرُ / التَّقْدِيرُ', antonym: 'الْاِسْتِهَانَةُ', singularOrPluralLabel: 'الفعل', singularOrPluralValue: 'اِحْتَرَمَ', example: 'الْاِحْتِرَامُ سِمَةٌ أَسَاسِيَّةٌ فِي التِّلْمِيذِ الْمُهَذَّبِ.', icon: '🙏' },
  { word: 'الْأُسْرَةُ', pronunciation: 'الْأُسْـرَةُ', pos: 'اسم', category: 'أسرة ومجتمع', meaning: 'الْأَبُ وَالْأُمُّ وَالْأَبْنَاءُ وَمَنْ يَسْكُنُونَ مَعاً فِي مَحَبَّةٍ.', synonym: 'الْعَائِلَةُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْأُسَرُ', example: 'تَجْتَمِعُ الْأُسْرَةُ عَلَى مَائِدَةِ الْغَدَاءِ بِمَوَدَّةٍ.', icon: '👨‍👩‍👧‍👦' },
  { word: 'الْمُعَلِّمُ', pronunciation: 'الْمُـعَـلِّـمُ', pos: 'اسم', category: 'مدرسة وعلم', meaning: 'مَنْ يَبْذُلُ الْجُهْدَ لِتَعْلِيمِ النَّشْءِ الْعِلْمَ وَالْأَخْلَاقَ.', synonym: 'الْأُسْتَاذُ / الْمُرَبِّي', antonym: 'التِّلْمِيذُ (مقابله)', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْمُعَلِّمُونَ', example: 'يَشْرَحُ الْمُعَلِّمُ الدَّرْسَ بِأُسْلُوبٍ شَيِّقٍ.', icon: '👨‍🏫' },
  { word: 'التِّلْمِيذُ', pronunciation: 'التِّـلْـمِـيـذُ', pos: 'اسم', category: 'مدرسة وعلم', meaning: 'الطَّالِبُ الَّذِي يَتَلَقَّى الْعِلْمَ فِي الْمَدْرَسَةِ.', synonym: 'الطَّالِبُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'التَّلَامِيذُ', example: 'يَحْرِصُ التِّلْمِيذُ النَّجِيبُ عَلَى حُضُورِ طَابُورِ الصَّبَاحِ.', icon: '🎒' },
  { word: 'الْبَحْرُ', pronunciation: 'الْبَـحْـرُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'تَجَمُّعٌ مَائِيٌّ كَبِيرٌ مَالِحُ الْمَاءِ يَمْتَدُّ عَلَى الشَّوَاطِئِ.', synonym: 'الْيَمُّ', antonym: 'الْبَرُّ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْبِحَارُ / الْأَبْحُرُ', example: 'تَسِيرُ السُّفُنُ فِي الْبَحْرِ الْأَحْمَرِ وَالْمُتَوَسِّطِ.', icon: '🏖️' },
  { word: 'الْجَبَلُ', pronunciation: 'الْجَـبَـلُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'مُرْتَفَعٌ صَخْرِيٌّ عَالٍ مِنَ الْأَرْضِ لَهُ قِمَّةٌ شَامِخَةٌ.', synonym: 'الطَّوْدُ', antonym: 'السَّهْلُ / الْوَادِي', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْجِبَالُ', example: 'جَبَلُ سَانْت كَاتْرِينَ أَعْلَى جَبَلٍ فِي مِصْرَ.', icon: '⛰️' },
  { word: 'الشَّجَرَةُ', pronunciation: 'الشَّـجَـرَةُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'نَبَاتٌ كَبِيرٌ لَهُ سَاقٌ خَشَبِيَّةٌ وَأَغْصَانٌ وَأَوْرَاقٌ تُنْقِي الْهَوَاءَ.', synonym: 'الدَّوْحَةُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْأَشْجَارُ', example: 'تَمُدُّنَا الشَّجَرَةُ بِالظِّلِّ وَالثِّمَارِ وَالْأُكْسِجِينِ.', icon: '🌴' },
  { word: 'الْعُصْفُورُ', pronunciation: 'الْعُـصْـفُـورُ', pos: 'اسم', category: 'طبيعة وكون', meaning: 'طَائِرٌ صَغِيرٌ جَمِيلُ الصَّوْتِ يَطِيرُ بَيْنَ الْأَغْصَانِ.', synonym: 'الطَّيْرُ الصَّغِيرُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْعَصَافِيرُ', example: 'يُغَرِّدُ الْعُصْفُورُ فَوْقَ الشَّجَرَةِ صَبَاحاً.', icon: '🐦' },
  { word: 'الْإِخْلَاصُ', pronunciation: 'الْإِخْـلَاصُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'إِتْقَانُ الْعَمَلِ بِصِدْقٍ وَنِيَّةٍ صَافِيَةٍ دُونَ رِيَاءٍ.', synonym: 'الْوَفَاءُ / التَّفَانِي', antonym: 'الْخِيَانَةُ / الرِّيَاءُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'مُخْلِصٌ', example: 'الْإِخْلَاصُ فِي الْعَمَلِ سَبَبُ رِضَا اللَّهِ وَالنَّجَاحِ.', icon: '🌟' },
  { word: 'التَّسَامُحُ', pronunciation: 'التَّـسَـامُـحُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'الْعَفْوُ عِنْدَ الْمَقْدِرَةِ وَمُعَامَلَةُ الْآخَرِينَ بِلِينٍ وَرَحْمَةٍ.', synonym: 'الْعَفْوُ / الصَّفْحُ', antonym: 'التَّعَصُّبُ / الْاِنْتِقَامُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'مُتَسَامِحٌ', example: 'بِالتَّسَامُحِ تَسُودُ الْمَحَبَّةُ بَيْنَ الْأَصْدِقَاءِ.', icon: '🕊️' },
  { word: 'الْحِكْمَةُ', pronunciation: 'الْحِـكْـمَةُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'وَضْعُ الشَّيْءِ فِي مَوْضِعِهِ الصَّحِيحِ وَالتَّصَرُّفُ بِعَقْلٍ وَتَأَنٍّ.', synonym: 'الرُّشْدُ / الْفِطْنَةُ', antonym: 'الطَّيْشُ / السَّفَهُ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْحِكَمُ', example: 'تُحَلُّ الْمُشْكِلَاتُ بِالْحِكْمَةِ وَالْحِوَارِ الْهَادِئِ.', icon: '🦉' },
  { word: 'الصِّحَّةُ', pronunciation: 'الصِّـحَّـةُ', pos: 'اسم', category: 'أسرة ومجتمع', meaning: 'سَلَامَةُ الْجِسْمِ وَالْعَقْلِ مِنَ الْأَمْرَاضِ وَالْأَسْقَامِ.', synonym: 'الْعَافِيَةُ', antonym: 'الْمَرَضُ / السَّقَمُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'صَحِيحٌ (ج: أَصِحَّاءُ)', example: 'الصِّحَّةُ تَاجٌ عَلَى رُؤُوسِ الْأَصِحَّاءِ.', icon: '💪' },
  { word: 'النَّجَاحُ', pronunciation: 'النَّـجَـاحُ', pos: 'اسم', category: 'مدرسة وعلم', meaning: 'الْفَوْزُ وَالْوُصُولُ إِلَى الْهَدَفِ بَعْدَ الصَّبْرِ وَالْعَمَلِ.', synonym: 'التَّفَوُّقُ / الْفَوْزُ', antonym: 'الْفَشَلُ / الْإِخْفَاقُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'نَاجِحٌ', example: 'طَعْمُ النَّجَاحِ بَعْدَ التَّعَبِ جَمِيلٌ لِلْغَايَةِ.', icon: '🏆' },
  { word: 'الْحُرِّيَّةُ', pronunciation: 'الْحُـرِّيَّـةُ', pos: 'اسم', category: 'أخلاق وقيم', meaning: 'اِخْتِيَارُ الْإِنْسَانِ بِإِرَادَتِهِ الْمَسْؤُولَةِ دُونَ أَذًى لِلْآخَرِينَ.', synonym: 'الْاِنْعِتَاقُ', antonym: 'الْعُبُودِيَّةُ / الْقَيْدُ', singularOrPluralLabel: 'الصفة', singularOrPluralValue: 'حُرٌّ (ج: أَحْرَارٌ)', example: 'تَنْتَهِي حُرِّيَّتُكَ حَيْثُ تَبْدَأُ حُرِّيَّةُ الْآخَرِينَ.', icon: '🕊️' },
  { word: 'الْجَارُ', pronunciation: 'الْـجَـارُ', pos: 'اسم', category: 'أسرة ومجتمع', meaning: 'مَنْ يَسْكُنُ بِجِوَارِ بَيْتِكَ وَلَهُ حَقُّ الْمَوَدَّةِ وَالْإِحْسَانِ.', synonym: 'الْقَرِيبُ فِي السَّكَنِ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْجِيرَانُ', example: 'نَتَفَقَّدُ الْجَارَ وَنُسَاعِدُهُ فِي السَّرَّاءِ وَالضَّرَّاءِ.', icon: '🏡' },
  { word: 'يَزْرَعُ', pronunciation: 'يَـزْرَعُ', pos: 'فعل مضارع', category: 'أفعال وصفات', meaning: 'يَغْرِسُ الْبُذُورَ فِي التُّرْبَةِ وَيَرْعَاهَا حَتَّى تَنْمُوَ.', synonym: 'يَغْرِسُ', antonym: 'يَقْلَعُ / يَحْصُدُ', singularOrPluralLabel: 'الماضي', singularOrPluralValue: 'زَرَعَ', example: 'يَزْرَعُ الْفَلَّاحُ الْقَمْحَ وَالْقُطْنَ فِي الْحَقْلِ.', icon: '🌱' },
  { word: 'يَبْنِي', pronunciation: 'يَبْـنِـي', pos: 'فعل مضارع', category: 'أفعال وصفات', meaning: 'يُشَيِّدُ وَيُقِيمُ الْمَنَازِلَ وَالْمَدَارِسَ وَالْمَشْرُوعَاتِ.', synonym: 'يُشَيِّدُ / يُعَمِّرُ', antonym: 'يَهْدِمُ', singularOrPluralLabel: 'المصدر', singularOrPluralValue: 'الْبِنَاءُ', example: 'يَبْنِي الْمُهَنْدِسُ مَدَارِسَ حَدِيثَةً لِلْأَبْنَاءِ.', icon: '🏗️' },
  { word: 'يُفَكِّرُ', pronunciation: 'يُـفَـكِّـرُ', pos: 'فعل مضارع', category: 'أفعال وصفات', meaning: 'يُعْمِلُ عَقْلَهُ فِي أَمْرٍ لِيَصِلَ إِلَى حَلٍّ أَوْ فِكْرَةٍ جَدِيدَةٍ.', synonym: 'يَتَأَمَّلُ / يَتَدَبَّرُ', antonym: 'يَغْفُلُ', singularOrPluralLabel: 'المصدر', singularOrPluralValue: 'التَّفْكِيرُ', example: 'يُفَكِّرُ التِّلْمِيذُ جَيِّداً قَبْلَ أَنْ يُجِيبَ.', icon: '🧠' },
  { word: 'الْوَقْتُ', pronunciation: 'الْـوَقْـتُ', pos: 'اسم', category: 'مدرسة وعلم', meaning: 'الزَّمَنُ الَّذِي نَعِيشُهُ وَيَجِبُ تَنْظِيمُهُ وَالْاِسْتِفَادَةُ مِنْهُ.', synonym: 'الزَّمَنُ / الْحِينُ', antonym: '—', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'الْأَوْقَاتُ', example: 'الْوَقْتُ كَالسَّيْفِ إِنْ لَمْ تَقْطَعْهُ قَطَعَكَ.', icon: '⏰' },
  { word: 'مُفِيدٌ', pronunciation: 'مُـفِـيـدٌ', pos: 'اسم (صفة)', category: 'أفعال وصفات', meaning: 'نَافِعٌ يُقَدِّمُ خَيْراً وَمَعْرِفَةً لِمَنْ يَسْتَعْمِلُهُ.', synonym: 'نَافِعٌ / مُثْمِرٌ', antonym: 'ضَارٌّ / عَدِيمُ الْفَائِدَةِ', singularOrPluralLabel: 'المؤنث', singularOrPluralValue: 'مُفِيدَةٌ', example: 'شُرْبُ اللَّبَنِ مُفِيدٌ لِتَقْوِيَةِ الْعِظَامِ.', icon: '🥛' },
  { word: 'شُجَاعٌ', pronunciation: 'شُـجَـاعٌ', pos: 'اسم (صفة)', category: 'أفعال وصفات', meaning: 'جَرِيءٌ ثَابِتُ الْقَلْبِ لَا يَخَافُ فِي الْحَقِّ.', synonym: 'مِقْدَامٌ / بَاسِلٌ', antonym: 'جَبَانٌ / خَائِفٌ', singularOrPluralLabel: 'الجمع', singularOrPluralValue: 'شُجْعَانٌ / شُجَعَاءُ', example: 'الْإِطْفَائِيُّ شُجَاعٌ يُنْقِذُ النَّاسَ مِنَ الْخَطَرِ.', icon: '🚒' },
  { word: 'سَهْلٌ', pronunciation: 'سَـهْـلٌ', pos: 'اسم (صفة)', category: 'أفعال وصفات', meaning: 'يَسِيرٌ وَاضِحٌ لَا مَشَقَّةَ فِيهِ.', synonym: 'يَسِيرٌ / هَيِّنٌ', antonym: 'صَعْبٌ / عَسِيرٌ', singularOrPluralLabel: 'المصدر', singularOrPluralValue: 'السُّهُولَةُ', example: 'أَصْبَحَ الدَّرْسُ سَهْلاً بَعْدَ التَّطْبِيقِ التَّفَاعُلِيِّ.', icon: '✅' },
];

export function stripArabicDiacritics(str: string): string {
  return str.replace(/[\u064B-\u065F\u0670]/g, '').trim();
}

export function lookupArabicWord(query: string): ArabicLexiconEntry | null {
  const clean = stripArabicDiacritics(query);
  if (!clean) return null;
  const cleanBare = clean.replace(/^ال/, '');
  const exact = ARABIC_PRIMARY_LEXICON.find((e) => {
    const w = stripArabicDiacritics(e.word);
    return w === clean || w.replace(/^ال/, '') === cleanBare;
  });
  if (exact) return exact;

  // Search in word, root/plural value, synonym, antonym, or meaning
  return (
    ARABIC_PRIMARY_LEXICON.find((e) => {
      const w = stripArabicDiacritics(e.word);
      const syn = stripArabicDiacritics(e.synonym);
      const ant = stripArabicDiacritics(e.antonym);
      const val = stripArabicDiacritics(e.singularOrPluralValue);
      const mean = stripArabicDiacritics(e.meaning);
      return (
        w.includes(clean) ||
        syn.includes(clean) ||
        ant.includes(clean) ||
        val.includes(clean) ||
        mean.includes(clean)
      );
    }) ?? null
  );
}
