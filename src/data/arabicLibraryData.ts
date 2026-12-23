// Rich Arabic Foundation Writing Guides (Connected/Disconnected, Refusing Letters, Ruled Line Position, Stroke Steps)
// and Complete Elementary Arabic Nahw (Grammar) Interactive Dataset

export type ArabicLineRelation = 'on-line' | 'descends' | 'tall-on-line';

export interface ArabicLetterGuide {
  letter: string;
  name: string;
  icon: string;
  sampleWord: string;
  isolated: string;
  start: string;
  middle: string;
  end: string;
  startWord: string;
  middleWord: string;
  endWord: string;
  isRefusing: boolean;
  lineRelation: ArabicLineRelation;
  lineNote: string;
  strokeSteps: string[];
  // Coordinate space: viewBox 0 0 200 140, writing baseline at y = 92
  strokes: Array<{ d: string; startX: number; startY: number }>;
}

export const REFUSING_LETTERS_LIST = ['أ', 'د', 'ذ', 'ر', 'ز', 'و'];

export const ARABIC_LETTER_GUIDES: ArabicLetterGuide[] = [
  {
    letter: 'أ',
    name: 'الألف',
    icon: '🦁',
    sampleWord: 'أَسَد',
    isolated: 'أ',
    start: 'أ',
    middle: 'ـأ',
    end: 'ـأ',
    startWord: 'أَسَدٌ',
    middleWord: 'سَأَلَ',
    endWord: 'قَرَأَ',
    isRefusing: true,
    lineRelation: 'tall-on-line',
    lineNote: 'حرف صاعد يقف مستقيماً فوق السطر ولا ينزل تحته، ويرفض الاتصال بما بعده.',
    strokeSteps: [
      '١. نرسم خطاً مستقيماً من الأعلى إلى الأسفل حتى يلمس السطر.',
      '٢. نرسم الهمزة فوق الألف: نصف دائرة لليمين ثم شرطة مائلة لليسار.',
    ],
    strokes: [
      { d: 'M 100 22 L 100 92', startX: 100, startY: 22 },
      { d: 'M 106 10 C 92 6, 92 18, 108 18 L 88 22', startX: 106, startY: 10 },
    ],
  },
  {
    letter: 'ب',
    name: 'الباء',
    icon: '🦆',
    sampleWord: 'بَطَّة',
    isolated: 'ب',
    start: 'بـ',
    middle: 'ـبـ',
    end: 'ـب',
    startWord: 'بَيْتٌ',
    middleWord: 'مَكْتَبَةٌ',
    endWord: 'كِتَابٌ',
    isRefusing: false,
    lineRelation: 'on-line',
    lineNote: 'يُكتب على السطر مباشرةً مثل الطبق وتوضع نقطة واحدة تحته.',
    strokeSteps: [
      '١. نبدأ بسنة صغيرة من اليمين تنزل للسطر.',
      '٢. نسير أفقياً على السطر لليسار ثم نصعد بسنة قصيرة.',
      '٣. نضع نقطة واحدة أسفل السطر تحت الطبق.',
    ],
    strokes: [
      { d: 'M 142 66 L 142 92 L 58 92 L 58 68', startX: 142, startY: 66 },
      { d: 'M 100 110 A 4 4 0 1 1 99.9 110', startX: 100, startY: 110 },
    ],
  },
  {
    letter: 'ت',
    name: 'التاء',
    icon: '🍎',
    sampleWord: 'تُفَّاحَة',
    isolated: 'ت',
    start: 'تـ',
    middle: 'ـتـ',
    end: 'ـت',
    startWord: 'تِينٌ',
    middleWord: 'كِتَابٌ',
    endWord: 'بَيْتٌ',
    isRefusing: false,
    lineRelation: 'on-line',
    lineNote: 'يُكتب على السطر تماماً مثل الباء وفوقه نقطتان متجاورتان.',
    strokeSteps: [
      '١. نبدأ بسنة قصيرة يميناً تنزل إلى السطر.',
      '٢. نمد الجسم على السطر لليسار ثم نصعد بسنة.',
      '٣. نضع نقطتين داخل الطبق من الأعلى.',
    ],
    strokes: [
      { d: 'M 142 66 L 142 92 L 58 92 L 58 68', startX: 142, startY: 66 },
      { d: 'M 108 66 A 4 4 0 1 1 107.9 66', startX: 108, startY: 66 },
      { d: 'M 92 66 A 4 4 0 1 1 91.9 66', startX: 92, startY: 66 },
    ],
  },
  {
    letter: 'ث',
    name: 'الثاء',
    icon: '🦊',
    sampleWord: 'ثَعْلَب',
    isolated: 'ث',
    start: 'ثـ',
    middle: 'ـثـ',
    end: 'ـث',
    startWord: 'ثَعْلَبٌ',
    middleWord: 'مُثَلَّثٌ',
    endWord: 'بَحْثٌ',
    isRefusing: false,
    lineRelation: 'on-line',
    lineNote: 'يُكتب على السطر تماماً وفوقه ثلاث نقاط مثل رأس المثلث.',
    strokeSteps: [
      '١. نرسم طبقاً يمشي على السطر من اليمين إلى اليسار.',
      '٢. نضع ثلاث نقاط في الأعلى على شكل مثلث.',
    ],
    strokes: [
      { d: 'M 142 66 L 142 92 L 58 92 L 58 68', startX: 142, startY: 66 },
      { d: 'M 100 54 A 4 4 0 1 1 99.9 54', startX: 100, startY: 54 },
    ],
  },
  {
    letter: 'ج',
    name: 'الجيم',
    icon: '🐪',
    sampleWord: 'جَمَل',
    isolated: 'ج',
    start: 'جـ',
    middle: 'ـجـ',
    end: 'ـج',
    startWord: 'جَمَلٌ',
    middleWord: 'شَجَرَةٌ',
    endWord: 'ثَلْجٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'في أول الكلمة يستقر على السطر، أما في الشكل المنفصل والأخير فينزل بطنه أسفل السطر.',
    strokeSteps: [
      '١. نرسم حاجباً مائلاً قليلاً فوق السطر من اليسار لليمين.',
      '٢. نرجع بنصف دائرة كبيرة تنزل أسفل السطر.',
      '٣. نضع نقطة واحدة في بطن الجيم.',
    ],
    strokes: [
      { d: 'M 74 56 C 95 48, 122 50, 128 58 C 90 70, 74 114, 122 126', startX: 74, startY: 56 },
      { d: 'M 104 98 A 4 4 0 1 1 103.9 98', startX: 104, startY: 98 },
    ],
  },
  {
    letter: 'ح',
    name: 'الحاء',
    icon: '🐴',
    sampleWord: 'حِصَان',
    isolated: 'ح',
    start: 'حـ',
    middle: 'ـحـ',
    end: 'ـح',
    startWord: 'حِصَانٌ',
    middleWord: 'بَحْرٌ',
    endWord: 'فَرَحٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'ينزل بطنه أسفل السطر في شكله المنفصل وآخر الكلمة، بدون أي نقاط.',
    strokeSteps: [
      '١. نرسم حاجباً فوق السطر متجهاً لليمين.',
      '٢. نلف بقوس واسع ينزل تحت السطر بدون نقاط.',
    ],
    strokes: [{ d: 'M 74 56 C 95 48, 122 50, 128 58 C 90 70, 74 114, 122 126', startX: 74, startY: 56 }],
  },
  {
    letter: 'خ',
    name: 'الخاء',
    icon: '🐑',
    sampleWord: 'خَرُوف',
    isolated: 'خ',
    start: 'خـ',
    middle: 'ـخـ',
    end: 'ـخ',
    startWord: 'خَرُوفٌ',
    middleWord: 'نَخْلَةٌ',
    endWord: 'مَطْبَخٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'ينزل بطنه تحت السطر منفصلاً وفي آخر الكلمة، ونقطته فوق رأسه.',
    strokeSteps: [
      '١. نرسم شكل الحاء نفسه بحاجب وقوس تحت السطر.',
      '٢. نضع نقطة واحدة فوق الحاجب من الأعلى.',
    ],
    strokes: [
      { d: 'M 74 56 C 95 48, 122 50, 128 58 C 90 70, 74 114, 122 126', startX: 74, startY: 56 },
      { d: 'M 102 36 A 4 4 0 1 1 101.9 36', startX: 102, startY: 36 },
    ],
  },
  {
    letter: 'د',
    name: 'الدال',
    icon: '🐓',
    sampleWord: 'دِيك',
    isolated: 'د',
    start: 'د',
    middle: 'ـد',
    end: 'ـد',
    startWord: 'دِيكٌ',
    middleWord: 'مَدْرَسَةٌ',
    endWord: 'يَدٌ',
    isRefusing: true,
    lineRelation: 'on-line',
    lineNote: 'حرف رافض يجلس على السطر ولا ينزل تحته، يتصل بما قبله فقط.',
    strokeSteps: [
      '١. نبدأ بخط مائل قصير من الأعلى للأسفل يميناً.',
      '٢. نلف أفقياً لليسار فوق السطر مباشرةً.',
    ],
    strokes: [{ d: 'M 94 52 C 118 62, 124 80, 118 92 L 76 92', startX: 94, startY: 52 }],
  },
  {
    letter: 'ذ',
    name: 'الذال',
    icon: '🌽',
    sampleWord: 'ذُرَة',
    isolated: 'ذ',
    start: 'ذ',
    middle: 'ـذ',
    end: 'ـذ',
    startWord: 'ذُرَةٌ',
    middleWord: 'مِذْيَاعٌ',
    endWord: 'تِلْمِيذٌ',
    isRefusing: true,
    lineRelation: 'on-line',
    lineNote: 'حرف رافض يجلس على السطر كالدال، وفوقه نقطة واحدة.',
    strokeSteps: [
      '١. نرسم الدال فوق السطر.',
      '٢. نضع نقطة واحدة فوق قوسه العلوي.',
    ],
    strokes: [
      { d: 'M 94 52 C 118 62, 124 80, 118 92 L 76 92', startX: 94, startY: 52 },
      { d: 'M 102 36 A 4 4 0 1 1 101.9 36', startX: 102, startY: 36 },
    ],
  },
  {
    letter: 'ر',
    name: 'الراء',
    icon: '🍎',
    sampleWord: 'رُمَّان',
    isolated: 'ر',
    start: 'ر',
    middle: 'ـر',
    end: 'ـر',
    startWord: 'رُمَّانٌ',
    middleWord: 'مَدْرَسَةٌ',
    endWord: 'قَمَرٌ',
    isRefusing: true,
    lineRelation: 'descends',
    lineNote: 'حرف رافض ينزل ذيله بانحناءة لطيفة أسفل السطر مثل الموزة.',
    strokeSteps: [
      '١. نبدأ بسنة صغيرة فوق السطر.',
      '٢. نتزحلق لأسفل ويسار السطر بقوس ناعم.',
    ],
    strokes: [{ d: 'M 118 68 C 118 92, 98 118, 66 122', startX: 118, startY: 68 }],
  },
  {
    letter: 'ز',
    name: 'الزاي',
    icon: '🦒',
    sampleWord: 'زَرَافَة',
    isolated: 'ز',
    start: 'ز',
    middle: 'ـز',
    end: 'ـز',
    startWord: 'زَرَافَةٌ',
    middleWord: 'مِيزَانٌ',
    endWord: 'مَوْزٌ',
    isRefusing: true,
    lineRelation: 'descends',
    lineNote: 'حرف رافض ينزل ذيله أسفل السطر كالراء وفوق رأسه نقطة.',
    strokeSteps: [
      '١. نرسم قوساً يبدأ فوق السطر وينزلق تحته لليسار.',
      '٢. نضع نقطة واحدة فوق القوس.',
    ],
    strokes: [
      { d: 'M 118 68 C 118 92, 98 118, 66 122', startX: 118, startY: 68 },
      { d: 'M 116 50 A 4 4 0 1 1 115.9 50', startX: 116, startY: 50 },
    ],
  },
  {
    letter: 'س',
    name: 'السين',
    icon: '🐟',
    sampleWord: 'سَمَكَة',
    isolated: 'س',
    start: 'سـ',
    middle: 'ـسـ',
    end: 'ـس',
    startWord: 'سَمَكَةٌ',
    middleWord: 'مَسْجِدٌ',
    endWord: 'شَمْسٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'الأسنان الثلاث على السطر، وفي شكله المنفصل والأخير ينزل الكأس تحت السطر.',
    strokeSteps: [
      '١. نرسم ثلاث سنات صغيرة متساوية على السطر من اليمين لليسار.',
      '٢. نرسم كأساً دائرياً ينزل أسفل السطر ثم يصعد.',
    ],
    strokes: [{ d: 'M 152 72 L 152 92 L 132 92 L 132 72 M 132 92 L 112 92 L 112 72 M 112 92 C 112 128, 62 128, 62 84', startX: 152, startY: 72 }],
  },
  {
    letter: 'ش',
    name: 'الشين',
    icon: '☀️',
    sampleWord: 'شَمْس',
    isolated: 'ش',
    start: 'شـ',
    middle: 'ـشـ',
    end: 'ـش',
    startWord: 'شَمْسٌ',
    middleWord: 'مِشْمِشٌ',
    endWord: 'فَرَاشٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'مثل السين مع ثلاث نقاط فوق الأسنان، وكأسه ينزل أسفل السطر.',
    strokeSteps: [
      '١. نرسم ثلاث سنات على السطر يتبعها كأس ينزل تحت السطر.',
      '٢. نضع ثلاث نقاط فوق الأسنان الثلاث.',
    ],
    strokes: [
      { d: 'M 152 72 L 152 92 L 132 92 L 132 72 M 132 92 L 112 92 L 112 72 M 112 92 C 112 128, 62 128, 62 84', startX: 152, startY: 72 },
      { d: 'M 132 50 A 4 4 0 1 1 131.9 50', startX: 132, startY: 50 },
    ],
  },
  {
    letter: 'ص',
    name: 'الصاد',
    icon: '🦅',
    sampleWord: 'صَقْر',
    isolated: 'ص',
    start: 'صـ',
    middle: 'ـصـ',
    end: 'ـص',
    startWord: 'صَقْرٌ',
    middleWord: 'عُصْفُورٌ',
    endWord: 'قَفَصٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'الرأس البيضاوي فوق السطر، والكأس ينزل أسفل السطر في آخر الكلمة ومنفصلاً.',
    strokeSteps: [
      '١. نصعد من اليسار لليمين بقوس بيضاوي ونغلقه على السطر.',
      '٢. نعمل سنة صغيرة ثم نرسم كأساً ينزل أسفل السطر.',
    ],
    strokes: [{ d: 'M 106 92 C 120 62, 154 62, 154 88 L 104 92 L 96 76 C 96 126, 52 126, 52 84', startX: 106, startY: 92 }],
  },
  {
    letter: 'ض',
    name: 'الضاد',
    icon: '🐸',
    sampleWord: 'ضِفْدَع',
    isolated: 'ض',
    start: 'ضـ',
    middle: 'ـضـ',
    end: 'ـض',
    startWord: 'ضِفْدَعٌ',
    middleWord: 'أَخْضَرُ',
    endWord: 'أَرْضٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'مثل الصاد وفوقه نقطة واحدة، وكأسه ينزل تحت السطر.',
    strokeSteps: [
      '١. نرسم رأس الصاد البيضاوي وسنته وكأسه أسفل السطر.',
      '٢. نضع نقطة واحدة فوق الرأس.',
    ],
    strokes: [
      { d: 'M 106 92 C 120 62, 154 62, 154 88 L 104 92 L 96 76 C 96 126, 52 126, 52 84', startX: 106, startY: 92 },
      { d: 'M 132 48 A 4 4 0 1 1 131.9 48', startX: 132, startY: 48 },
    ],
  },
  {
    letter: 'ط',
    name: 'الطاء',
    icon: '✈️',
    sampleWord: 'طَائِرَة',
    isolated: 'ط',
    start: 'طـ',
    middle: 'ـطـ',
    end: 'ـط',
    startWord: 'طَائِرَةٌ',
    middleWord: 'قِطَارٌ',
    endWord: 'بَطٌّ',
    isRefusing: false,
    lineRelation: 'on-line',
    lineNote: 'يستقر بالكامل على السطر مع عصا عمودية طويلة من الأعلى، ولا ينزل أبداً.',
    strokeSteps: [
      '١. نرسم قبة بيضاوية مقفولة على السطر.',
      '٢. ننزل بعصا عمودية من الأعلى لتستقر فوق القبة.',
    ],
    strokes: [
      { d: 'M 86 92 C 98 62, 146 62, 146 92 L 66 92', startX: 86, startY: 92 },
      { d: 'M 108 24 L 108 92', startX: 108, startY: 24 },
    ],
  },
  {
    letter: 'ظ',
    name: 'الظاء',
    icon: '✉️',
    sampleWord: 'ظَرْف',
    isolated: 'ظ',
    start: 'ظـ',
    middle: 'ـظـ',
    end: 'ـظ',
    startWord: 'ظَرْفٌ',
    middleWord: 'مِظَلَّةٌ',
    endWord: 'يَقِظٌ',
    isRefusing: false,
    lineRelation: 'on-line',
    lineNote: 'يستقر على السطر تماماً مثل الطاء وفوقه نقطة.',
    strokeSteps: [
      '١. نرسم القبة والقاعدة على السطر.',
      '٢. ننزل بالعصا العمودية ثم نضع النقطة بجانبها.',
    ],
    strokes: [
      { d: 'M 86 92 C 98 62, 146 62, 146 92 L 66 92', startX: 86, startY: 92 },
      { d: 'M 108 24 L 108 92', startX: 108, startY: 24 },
      { d: 'M 130 50 A 4 4 0 1 1 129.9 50', startX: 130, startY: 50 },
    ],
  },
  {
    letter: 'ع',
    name: 'العين',
    icon: '🍇',
    sampleWord: 'عِنَب',
    isolated: 'ع',
    start: 'عـ',
    middle: 'ـعـ',
    end: 'ـع',
    startWord: 'عِنَبٌ',
    middleWord: 'ثَعْلَبٌ',
    endWord: 'رَبِيعٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'رأسه الصغير فوق السطر، وبطنه الكبير ينزل تحت السطر عندما يكون منفصلاً أو في النهاية.',
    strokeSteps: [
      '١. نرسم نصف دائرة صغيرة مفتوحة لليمين فوق السطر.',
      '٢. نكمل بقوس كبير ينزل أسفل السطر ثم يرتفع.',
    ],
    strokes: [{ d: 'M 118 54 C 92 44, 88 74, 114 78 C 72 86, 70 128, 128 124', startX: 118, startY: 54 }],
  },
  {
    letter: 'غ',
    name: 'الغين',
    icon: '🦌',
    sampleWord: 'غَزَال',
    isolated: 'غ',
    start: 'غـ',
    middle: 'ـغـ',
    end: 'ـغ',
    startWord: 'غَزَالٌ',
    middleWord: 'بَبَّغَاءُ',
    endWord: 'صَمْغٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'ينزل بطنه أسفل السطر منفصلاً وفي النهاية مثل العين، مع نقطة فوق رأسه.',
    strokeSteps: [
      '١. نرسم شكل العين تماماً برأس صغير وبطن تحت السطر.',
      '٢. نضع نقطة واحدة فوق الرأس.',
    ],
    strokes: [
      { d: 'M 118 54 C 92 44, 88 74, 114 78 C 72 86, 70 128, 128 124', startX: 118, startY: 54 },
      { d: 'M 104 34 A 4 4 0 1 1 103.9 34', startX: 104, startY: 34 },
    ],
  },
  {
    letter: 'ف',
    name: 'الفاء',
    icon: '🐘',
    sampleWord: 'فِيل',
    isolated: 'ف',
    start: 'فـ',
    middle: 'ـفـ',
    end: 'ـف',
    startWord: 'فِيلٌ',
    middleWord: 'عُصْفُورٌ',
    endWord: 'ظَرْفٌ',
    isRefusing: false,
    lineRelation: 'on-line',
    lineNote: 'حرف رشيق يستقر كله على السطر ولا ينزل عن السطر، وفوقه نقطة.',
    strokeSteps: [
      '١. نلف رأساً دائرياً صغيراً فوق السطر برقبة قصيرة.',
      '٢. نمد الطبق أفقياً على السطر ونرفع طرفه.',
      '٣. نضع نقطة واحدة فوق الرأس.',
    ],
    strokes: [
      { d: 'M 134 62 C 148 62, 148 80, 134 80 C 122 80, 122 62, 134 62 L 138 92 L 64 92 L 64 74', startX: 134, startY: 62 },
      { d: 'M 134 44 A 4 4 0 1 1 133.9 44', startX: 134, startY: 44 },
    ],
  },
  {
    letter: 'ق',
    name: 'القاف',
    icon: '✏️',
    sampleWord: 'قَلَم',
    isolated: 'ق',
    start: 'قـ',
    middle: 'ـقـ',
    end: 'ـق',
    startWord: 'قَلَمٌ',
    middleWord: 'بَقَرَةٌ',
    endWord: 'طَبَقٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'كأسه العميق ينزل تحت السطر عندما يكون منفصلاً أو آخر الكلمة، وفوقه نقطتان.',
    strokeSteps: [
      '١. نرسم رأساً دائرياً فوق السطر.',
      '٢. ننزل بكأس عميق تحت السطر ثم نصعد.',
      '٣. نضع نقطتين فوق الرأس.',
    ],
    strokes: [
      { d: 'M 126 62 C 140 62, 140 80, 126 80 C 114 80, 114 62, 126 62 C 132 128, 66 128, 66 82', startX: 126, startY: 62 },
      { d: 'M 134 44 A 4 4 0 1 1 133.9 44', startX: 134, startY: 44 },
      { d: 'M 118 44 A 4 4 0 1 1 117.9 44', startX: 118, startY: 44 },
    ],
  },
  {
    letter: 'ك',
    name: 'الكاف',
    icon: '📖',
    sampleWord: 'كِتَاب',
    isolated: 'ك',
    start: 'كـ',
    middle: 'ـكـ',
    end: 'ـك',
    startWord: 'كِتَابٌ',
    middleWord: 'سَمَكَةٌ',
    endWord: 'دِيكٌ',
    isRefusing: false,
    lineRelation: 'tall-on-line',
    lineNote: 'يجلس على السطر بعصا صاعدة ولا ينزل تحته، ويتصل في أول ووسط الكلمة بشكل مائل أنيق.',
    strokeSteps: [
      '١. ننزل بخط عمودي من الأعلى حتى السطر.',
      '٢. نمشي على السطر لليسار بسنة صغيرة.',
      '٣. نضع كافاً صغيرة (شارة الكاف) داخل الطبق.',
    ],
    strokes: [
      { d: 'M 134 26 L 134 92 L 64 92 L 64 76', startX: 134, startY: 26 },
      { d: 'M 104 56 L 94 68 L 106 72 L 90 78', startX: 104, startY: 56 },
    ],
  },
  {
    letter: 'ل',
    name: 'اللام',
    icon: '🍋',
    sampleWord: 'لَيْمُون',
    isolated: 'ل',
    start: 'لـ',
    middle: 'ـلـ',
    end: 'ـل',
    startWord: 'لَيْمُونٌ',
    middleWord: 'قَلَمٌ',
    endWord: 'جَمَلٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'عصاه الطويلة فوق السطر، وكأسه ينزل قليلاً تحت السطر في شكله المنفصل وآخر الكلمة.',
    strokeSteps: [
      '١. ننزل بعصا مستقيمة من الأعلى نحو السطر.',
      '٢. نلف بقوس كأسي ينزل قليلاً أسفل السطر ويرتفع.',
    ],
    strokes: [{ d: 'M 124 24 L 124 94 C 124 122, 74 122, 74 86', startX: 124, startY: 24 }],
  },
  {
    letter: 'م',
    name: 'الميم',
    icon: '🍌',
    sampleWord: 'مَوْز',
    isolated: 'م',
    start: 'مـ',
    middle: 'ـمـ',
    end: 'ـم',
    startWord: 'مَوْزٌ',
    middleWord: 'شَمْسٌ',
    endWord: 'قَلَمٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'رأسه الصغير على السطر، وذيله ينزل عمودياً أسفل السطر منفصلاً وفي آخر الكلمة.',
    strokeSteps: [
      '١. نرسم دائرة صغيرة من الأسفل لأعلى اليمين.',
      '٢. نمد خطاً لليسار على السطر ثم ننزل بذيل عمودي تحت السطر.',
    ],
    strokes: [{ d: 'M 106 88 C 122 88, 122 68, 106 68 C 94 68, 94 90, 82 92 L 82 126', startX: 106, startY: 88 }],
  },
  {
    letter: 'ن',
    name: 'النون',
    icon: '🐝',
    sampleWord: 'نَحْلَة',
    isolated: 'ن',
    start: 'نـ',
    middle: 'ـنـ',
    end: 'ـن',
    startWord: 'نَحْلَةٌ',
    middleWord: 'عِنَبٌ',
    endWord: 'لَيْمُونٌ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'في أول ووسط الكلمة يجلس على السطر بسنة، أما منفصلاً وآخر الكلمة فينزل كأسه تحت السطر.',
    strokeSteps: [
      '١. نبدأ فوق السطر يميناً وننزل بكأس دائري تحت السطر.',
      '٢. نضع نقطة واحدة في منتصف الكأس من الأعلى.',
    ],
    strokes: [
      { d: 'M 134 68 C 134 122, 66 122, 66 70', startX: 134, startY: 68 },
      { d: 'M 100 62 A 4 4 0 1 1 99.9 62', startX: 100, startY: 62 },
    ],
  },
  {
    letter: 'هـ',
    name: 'الهاء',
    icon: '🌙',
    sampleWord: 'هِلَال',
    isolated: 'ه',
    start: 'هـ',
    middle: 'ـهـ',
    end: 'ـه',
    startWord: 'هِلَالٌ',
    middleWord: 'نَهْرٌ',
    endWord: 'وَجْهٌ',
    isRefusing: false,
    lineRelation: 'on-line',
    lineNote: 'يستقر كله فوق السطر في كل مواضعه (ووسط الكلمة مثل الفيونكة الجميلة).',
    strokeSteps: [
      '١. نرسم قوساً كالدال من الأعلى للسطر.',
      '٢. نلف داخل القوس دائرة صغيرة مغلقة ثم نمد ذراع الاتصال على السطر.',
    ],
    strokes: [{ d: 'M 94 52 C 132 58, 134 92, 92 92 C 74 92, 74 72, 96 72 C 110 72, 108 92, 64 92', startX: 94, startY: 52 }],
  },
  {
    letter: 'و',
    name: 'الواو',
    icon: '🌹',
    sampleWord: 'وَرْدَة',
    isolated: 'و',
    start: 'و',
    middle: 'ـو',
    end: 'ـو',
    startWord: 'وَرْدَةٌ',
    middleWord: 'عُصْفُورٌ',
    endWord: 'دَلْوٌ',
    isRefusing: true,
    lineRelation: 'descends',
    lineNote: 'حرف رافض رأسه على السطر وذيله ينزل تحت السطر مثل الراء، لا يتصل بما بعده.',
    strokeSteps: [
      '١. نرسم دائرة صغيرة فوق السطر.',
      '٢. نتزحلق منها بقوس ينزل أسفل السطر نحو اليسار.',
    ],
    strokes: [{ d: 'M 116 68 C 128 68, 128 88, 114 88 C 102 88, 102 68, 116 68 C 126 94, 106 118, 70 124', startX: 116, startY: 68 }],
  },
  {
    letter: 'ي',
    name: 'الياء',
    icon: '✋',
    sampleWord: 'يَد',
    isolated: 'ي',
    start: 'يـ',
    middle: 'ـيـ',
    end: 'ـي',
    startWord: 'يَدٌ',
    middleWord: 'بَيْتٌ',
    endWord: 'كُرْسِيٌّ',
    isRefusing: false,
    lineRelation: 'descends',
    lineNote: 'رأسه كالبطة يلتف وينزل بطنه أسفل السطر منفصلاً وآخر الكلمة، وتحته نقطتان.',
    strokeSteps: [
      '١. نبدأ برأس صغير معكوف فوق السطر.',
      '٢. ننزل ببطن واسع تحت السطر ثم نرتفع لليسار.',
      '٣. نضع نقطتين أسفل الحرف.',
    ],
    strokes: [
      { d: 'M 122 58 C 98 54, 96 76, 124 80 C 126 122, 64 122, 64 78', startX: 122, startY: 58 },
      { d: 'M 106 126 A 4 4 0 1 1 105.9 126', startX: 106, startY: 126 },
      { d: 'M 90 126 A 4 4 0 1 1 89.9 126', startX: 90, startY: 126 },
    ],
  },
];

// Noun Signs (علامات الاسم)
export const ARABIC_NOUN_SIGNS = [
  {
    id: 'al',
    title: '١. دُخُولُ (الـ)',
    rule: 'كُلُّ كَلِمَةٍ تَقْبَلُ (الـ) فِي أَوَّلِهَا هِيَ اسْمٌ.',
    example: 'المَدْرَسَةُ — القَلَمُ — الكِتَابُ',
    color: 'bg-sky-50 border-sky-300 text-sky-900',
  },
  {
    id: 'tanwin',
    title: '٢. التَّنْوِينُ (ـً / ـٌ / ـٍ)',
    rule: 'الاِسْمُ فَقَطْ يَقْبَلُ التَّنْوِينَ فِي آخِرِهِ.',
    example: 'شَجَرَةٌ — كِتَاباً — طَالِبٍ',
    color: 'bg-emerald-50 border-emerald-300 text-emerald-900',
  },
  {
    id: 'taMarbuta',
    title: '٣. التَّاءُ المَرْبُوطَةُ (ة)',
    rule: 'أَيُّ كَلِمَةٍ تَنْتَهِي بِتَاءٍ مَرْبُوطَةٍ هِيَ اسْمٌ.',
    example: 'زَهْرَةٌ — حَدِيقَةٌ — مَكْتَبَةٌ',
    color: 'bg-rose-50 border-rose-300 text-rose-900',
  },
  {
    id: 'preposition',
    title: '٤. يَسْبِقُهُ حَرْفُ جَرٍّ',
    rule: 'الكَلِمَةُ الَّتِي تَأْتِي بَعْدَ حَرْفِ الجَرِّ اسْمٌ دَائِماً.',
    example: 'فِي الفَصْلِ — عَلَى الطَّاوِلَةِ — إِلَى المَدْرَسَةِ',
    color: 'bg-amber-50 border-amber-300 text-amber-900',
  },
];

// Interactive Noun Number & Gender Explorer
export interface NounMorphItem {
  id: string;
  icon: string;
  gender: 'مذكر' | 'مؤنث';
  singular: string;
  dual: string;
  plural: string;
  pluralKind: string;
}

export const ARABIC_NOUN_MORPHOLOGY: NounMorphItem[] = [
  { id: 'student-m', icon: '🧑‍🎓', gender: 'مذكر', singular: 'طَالِبٌ', dual: 'طَالِبَانِ', plural: 'طُلَّابٌ', pluralKind: 'جمع تكسير' },
  { id: 'student-f', icon: '👩‍🎓', gender: 'مؤنث', singular: 'طَالِبَةٌ', dual: 'طَالِبَتَانِ', plural: 'طَالِبَاتٌ', pluralKind: 'جمع مؤنث سالم' },
  { id: 'teacher-m', icon: '👨‍🏫', gender: 'مذكر', singular: 'مُعَلِّمٌ', dual: 'مُعَلِّمَانِ', plural: 'مُعَلِّمُونَ', pluralKind: 'جمع مذكر سالم' },
  { id: 'teacher-f', icon: '👩‍🏫', gender: 'مؤنث', singular: 'مُعَلِّمَةٌ', dual: 'مُعَلِّمَتَانِ', plural: 'مُعَلِّمَاتٌ', pluralKind: 'جمع مؤنث سالم' },
  { id: 'book', icon: '📖', gender: 'مذكر', singular: 'كِتَابٌ', dual: 'كِتَابَانِ', plural: 'كُتُبٌ', pluralKind: 'جمع تكسير' },
  { id: 'flower', icon: '🌸', gender: 'مؤنث', singular: 'زَهْرَةٌ', dual: 'زَهْرَتَانِ', plural: 'أَزْهَارٌ', pluralKind: 'جمع تكسير' },
  { id: 'pen', icon: '✏️', gender: 'مذكر', singular: 'قَلَمٌ', dual: 'قَلَمَانِ', plural: 'أَقْلَامٌ', pluralKind: 'جمع تكسير' },
  { id: 'engineer', icon: '👷', gender: 'مذكر', singular: 'مُهَنْدِسٌ', dual: 'مُهَنْدِسَانِ', plural: 'مُهَنْدِسُونَ', pluralKind: 'جمع مذكر سالم' },
];

// Verb Timeline Converter
export interface VerbTimelineItem {
  id: string;
  rootLabel: string;
  icon: string;
  past: string;
  pastSentence: string;
  present: string;
  presentSentence: string;
  imperative: string;
  imperativeSentence: string;
}

export const ARABIC_VERB_TIMELINE_LIST: VerbTimelineItem[] = [
  {
    id: 'kataba',
    rootLabel: 'الكتابة',
    icon: '✍️',
    past: 'كَتَبَ',
    pastSentence: 'كَتَبَ التِّلْمِيذُ الدَّرْسَ أَمْسِ.',
    present: 'يَكْتُبُ',
    presentSentence: 'يَكْتُبُ التِّلْمِيذُ الدَّرْسَ الآنَ.',
    imperative: 'اُكْتُبْ',
    imperativeSentence: 'اُكْتُبْ وَاجِبَكَ بِخَطٍّ جَمِيلٍ!',
  },
  {
    id: 'qaraa',
    rootLabel: 'القراءة',
    icon: '📖',
    past: 'قَرَأَ',
    pastSentence: 'قَرَأَ مُحَمَّدٌ القِصَّةَ الصَّبَاحَ.',
    present: 'يَقْرَأُ',
    presentSentence: 'يَقْرَأُ مُحَمَّدٌ القِصَّةَ الآنَ.',
    imperative: 'اِقْرَأْ',
    imperativeSentence: 'اِقْرَأْ دُرُوسَكَ كُلَّ يَوْمٍ!',
  },
  {
    id: 'rasama',
    rootLabel: 'الرسم',
    icon: '🎨',
    past: 'رَسَمَ',
    pastSentence: 'رَسَمَ الطِّفْلُ شَجَرَةً.',
    present: 'يَرْسُمُ',
    presentSentence: 'يَرْسُمُ الطِّفْلُ لَوْحَةً رَائِعَةً.',
    imperative: 'اُرْسُمْ',
    imperativeSentence: 'اُرْسُمْ عِلْماً جَمِيلاً فِي دَفْتَرِكَ!',
  },
  {
    id: 'shariba',
    rootLabel: 'الشرب',
    icon: '🥛',
    past: 'شَرِبَ',
    pastSentence: 'شَرِبَ الوَلَدُ اللَّبَنَ الطَّازَجَ.',
    present: 'يَشْرَبُ',
    presentSentence: 'يَشْرَبُ الوَلَدُ المَاءَ النَّظِيفَ.',
    imperative: 'اِشْرَبْ',
    imperativeSentence: 'اِشْرَبْ مَاءً كَثِيراً لِصِحَّتِكَ!',
  },
  {
    id: 'dhahaba',
    rootLabel: 'الذهاب',
    icon: '🏫',
    past: 'ذَهَبَ',
    pastSentence: 'ذَهَبَ الصَّدِيقَانِ إِلَى المَدْرَسَةِ.',
    present: 'يَذْهَبُ',
    presentSentence: 'يَذْهَبُ الطَّالِبُ إِلَى المَكْتَبَةِ.',
    imperative: 'اِذْهَبْ',
    imperativeSentence: 'اِذْهَبْ مُبَكِّراً إِلَى فَصْلِكَ!',
  },
  {
    id: 'hafiza',
    rootLabel: 'الحفظ',
    icon: '🌟',
    past: 'حَفِظَ',
    pastSentence: 'حَفِظَ التِّلْمِيذُ النَّشِيدَ كَامِلاً.',
    present: 'يَحْفَظُ',
    presentSentence: 'يَحْفَظُ التِّلْمِيذُ القُرْآنَ الكَرِيمَ.',
    imperative: 'اِحْفَظْ',
    imperativeSentence: 'اِحْفَظْ لِسَانَكَ وَقُلْ خَيْراً!',
  },
];

// Relative Pronouns Table
export const ARABIC_RELATIVE_PRONOUNS = [
  { word: 'الَّذِي', usage: 'لِلْمُفْرَدِ المُذَكَّرِ', example: 'أَحْتَرِمُ المُعَلِّمَ الَّذِي يَشْرَحُ لَنَا.', tone: 'bg-sky-50 border-sky-300' },
  { word: 'الَّتِي', usage: 'لِلْمُفْرَدَةِ المُؤَنَّثَةِ (وجمع غير العاقل)', example: 'هٰذِهِ المَدْرَسَةُ الَّتِي أُحِبُّهَا.', tone: 'bg-rose-50 border-rose-300' },
  { word: 'اللَّذَانِ', usage: 'لِلْمُثَنَّى المُذَكَّرِ', example: 'فَازَ الطَّالِبَانِ اللَّذَانِ اجْتَهَدَا.', tone: 'bg-teal-50 border-teal-300' },
  { word: 'اللَّتَانِ', usage: 'لِلْمُثَنَّى المُؤَنَّثِ', example: 'نَجَحَتِ التِّلْمِيذَتَانِ اللَّتَانِ ذَاكَرَتَا.', tone: 'bg-amber-50 border-amber-300' },
  { word: 'الَّذِينَ', usage: 'لِجَمْعِ المُذَكَّرِ', example: 'الأَبْطَالُ الَّذِينَ يَحْمُونَ الوَطَنَ.', tone: 'bg-indigo-50 border-indigo-300' },
  { word: 'اللَّاتِي / اللَّائِي', usage: 'لِجَمْعِ المُؤَنَّثِ', example: 'الأُمَّهَاتُ اللَّاتِي يَرْعَيْنَ الأَبْنَاءَ.', tone: 'bg-purple-50 border-purple-300' },
];

// Color-Coded Nominal vs Verbal Sentences
export const ARABIC_SENTENCE_EXAMPLES = {
  nominal: [
    { part1: 'الشَّمْسُ', role1: 'مُبْتَدَأ', part2: 'سَاطِعَةٌ', role2: 'خَبَر', audio: 'الشمسُ ساطعةٌ' },
    { part1: 'العِلْمُ', role1: 'مُبْتَدَأ', part2: 'نُورٌ', role2: 'خَبَر', audio: 'العلمُ نورٌ' },
    { part1: 'التِّلْمِيذُ', role1: 'مُبْتَدَأ', part2: 'مُجْتَهِدٌ', role2: 'خَبَر', audio: 'التلميذُ مجتهدٌ' },
    { part1: 'الحَدِيقَةُ', role1: 'مُبْتَدَأ', part2: 'جَمِيلَةٌ', role2: 'خَبَر', audio: 'الحديقةُ جميلةٌ' },
  ],
  verbal: [
    { part1: 'كَتَبَ', role1: 'فِعْل', part2: 'التِّلْمِيذُ', role2: 'فَاعِل', part3: 'الدَّرْسَ', role3: 'مَفْعُولٌ بِهِ', audio: 'كتب التلميذ الدرس' },
    { part1: 'قَرَأَتْ', role1: 'فِعْل', part2: 'مَرْيَمُ', role2: 'فَاعِل', part3: 'القِصَّةَ', role3: 'مَفْعُولٌ بِهِ', audio: 'قرأت مريم القصة' },
    { part1: 'يَزْرَعُ', role1: 'فِعْل', part2: 'الفَلَّاحُ', role2: 'فَاعِل', part3: 'الأَرْضَ', role3: 'مَفْعُولٌ بِهِ', audio: 'يزرع الفلاح الأرض' },
    { part1: 'يُكَرِّمُ', role1: 'فِعْل', part2: 'المُعَلِّمُ', role2: 'فَاعِل', part3: 'المُتَفَوِّقَ', role3: 'مَفْعُولٌ بِهِ', audio: 'يكرم المعلم المتفوق' },
  ],
};

// Prepositions, Adverbs (Time & Place), Interrogatives, Negation
export const ARABIC_PARTICLES_SUITES = [
  {
    id: 'prepositions',
    title: 'حُرُوفُ الجَرِّ',
    subtitle: 'تَجُرُّ الاِسْمَ بَعْدَهَا بِالكَسْرَةِ',
    items: [
      { label: 'مِنْ', example: 'أَخَذْتُ القَلَمَ مِنَ الحَقِيبَةِ.' },
      { label: 'إِلَى', example: 'أَذْهَبُ إِلَى المَدْرَسَةِ صَبَاحاً.' },
      { label: 'عَنْ', example: 'قَرَأْتُ قِصَّةً عَنِ الأَمَانَةِ.' },
      { label: 'عَلَى', example: 'الكِتَابُ عَلَى الطَّاوِلَةِ.' },
      { label: 'فِي', example: 'التَّلَامِيذُ فِي الفَصْلِ.' },
      { label: 'بِـ / كَـ / لِـ', example: 'أَكْتُبُ بِالقَلَمِ — البَطَلُ كَالأَسَدِ — العِلْمُ لِلْجَمِيعِ.' },
    ],
    tone: 'from-sky-50 to-cyan-50 border-sky-300',
  },
  {
    id: 'adverbs',
    title: 'ظَرْفُ الزَّمَانِ وَظَرْفُ المَكَانِ',
    subtitle: 'أَسْمَاءٌ تَدُلُّ عَلَى زَمَنِ أَوْ مَكَانِ حُدُوثِ الفِعْلِ',
    items: [
      { label: 'ظَرْفُ الزَّمَانِ (مَتَى؟)', example: 'صَبَاحاً — مَسَاءً — لَيْلاً — نَهَاراً — صَيْفاً — شِتَاءً — الآنَ' },
      { label: 'مِثَالٌ زَمَانِيٌّ', example: 'تُشْرِقُ الشَّمْسُ صَبَاحاً وَيَظْهَرُ القَمَرُ لَيْلاً.' },
      { label: 'ظَرْفُ المَكَانِ (أَيْنَ؟)', example: 'فَوْقَ — تَحْتَ — أَمَامَ — خَلْفَ — بَيْنَ — دَاخِلَ — جَانِبَ' },
      { label: 'مِثَالٌ مَكَانِيٌّ', example: 'العُصْفُورُ فَوْقَ الشَّجَرَةِ وَالقِطَّةُ تَحْتَ الطَّاوِلَةِ.' },
    ],
    tone: 'from-emerald-50 to-teal-50 border-emerald-300',
  },
  {
    id: 'interrogatives',
    title: 'أَدَوَاتُ الاِسْتِفْهَامِ',
    subtitle: 'نَسْتَخْدِمُهَا لِلسُّؤَالِ وَتَنْتَهِي الجُمْلَةُ بِعَلَامَةِ (؟)',
    items: [
      { label: 'مَنْ (لِلْعَاقِلِ)', example: 'مَنْ شَرَحَ الدَّرْسَ؟' },
      { label: 'مَا / مَاذَا (لِغَيْرِ العَاقِلِ)', example: 'مَاذَا تَقْرَأُ؟' },
      { label: 'أَيْنَ (لِلْمَكَانِ) / مَتَى (لِلزَّمَانِ)', example: 'أَيْنَ تَعِيشُ؟ — مَتَى تَسْتَيْقِظُ؟' },
      { label: 'كَيْفَ (لِلْحَالِ) / كَمْ (لِلْعَدَدِ) / هَلْ / لِمَاذَا', example: 'هَلْ تُحِبُّ القِرَاءَةَ؟ — كَمْ كِتَاباً مَعَكَ؟' },
    ],
    tone: 'from-violet-50 to-purple-50 border-violet-300',
  },
  {
    id: 'negation',
    title: 'أَدَوَاتُ النَّفْيِ',
    subtitle: 'لِنَفْيِ حُدُوثِ الفِعْلِ أَوِ الخَبَرِ',
    items: [
      { label: 'لَا (النَّافِيَةُ)', example: 'لَا أُهْمِلُ وَاجِبِي أَبَداً.' },
      { label: 'لَمْ (نَفْيُ المَاضِي)', example: 'لَمْ يَتَأَخَّرِ الطَّالِبُ عَنِ المَدْرَسَةِ.' },
      { label: 'لَنْ (نَفْيُ المُسْتَقْبَلِ)', example: 'لَنْ أَتْرُكَ المُذَاكَرَةَ حَتَّى أَنْجَحَ.' },
      { label: 'مَا / لَيْسَ', example: 'لَيْسَ الكَسَلُ مُفِيداً — مَا قَصَّرْتُ فِي عَمَلِي.' },
    ],
    tone: 'from-rose-50 to-amber-50 border-rose-300',
  },
];

// Interactive Nahw Practice Drills (Classification + Quick Choice)
export interface ArabicClassifyItem {
  word: string;
  posCategory: 'اسم' | 'فعل' | 'حرف';
  numberCategory?: 'مفرد' | 'مثنى' | 'جمع';
  hint: string;
}

export const ARABIC_CLASSIFY_BANK: ArabicClassifyItem[] = [
  { word: 'مَدْرَسَةٌ', posCategory: 'اسم', numberCategory: 'مفرد', hint: 'تنتهي بتاء مربوطة وتنوين' },
  { word: 'كَتَبَ', posCategory: 'فعل', hint: 'حدث تم في الزمن الماضي' },
  { word: 'فِي', posCategory: 'حرف', hint: 'حرف جر يربط الكلام' },
  { word: 'قَلَمَانِ', posCategory: 'اسم', numberCategory: 'مثنى', hint: 'يدل على اثنين وينتهي بـ (انِ)' },
  { word: 'يَلْعَبُ', posCategory: 'فعل', hint: 'فعل مضارع يحدث الآن' },
  { word: 'تَلَامِيذُ', posCategory: 'اسم', numberCategory: 'جمع', hint: 'جمع تكسير يدل على أكثر من اثنين' },
  { word: 'عَلَى', posCategory: 'حرف', hint: 'حرف جر' },
  { word: 'اِقْرَأْ', posCategory: 'فعل', hint: 'فعل أمر يطلب القراءة' },
  { word: 'زَهْرَتَانِ', posCategory: 'اسم', numberCategory: 'مثنى', hint: 'مثنى مؤنث ينتهي بـ (تانِ)' },
  { word: 'مُعَلِّمُونَ', posCategory: 'اسم', numberCategory: 'جمع', hint: 'جمع مذكر سالم ينتهي بـ (ون)' },
  { word: 'كِتَابٌ', posCategory: 'اسم', numberCategory: 'مفرد', hint: 'يدل على كتاب واحد' },
  { word: 'إِلَى', posCategory: 'حرف', hint: 'حرف جر' },
];

export interface ArabicQuickQuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export const ARABIC_NAHW_QUIZ_BANK: ArabicQuickQuizQuestion[] = [
  {
    id: 'nq1',
    question: 'كَلِمَةُ (العُصْفُورُ) اسْمٌ لِأَنَّهَا تَقْبَلُ:',
    options: ['دُخُولَ (الـ)', 'الزَّمَنَ المَاضِيَ', 'أَدَاةَ جَزْمٍ'],
    answer: 'دُخُولَ (الـ)',
    explanation: 'مِنْ أَهَمِّ عَلَامَاتِ الاِسْمِ دُخُولُ (الـ) التَّعْرِيفِ عَلَيْهِ.',
  },
  {
    id: 'nq2',
    question: '«___ تِلْمِيذَاتٌ مُجْتَهِدَاتٌ» — اخْتَرْ اسْمَ الإِشَارَةِ المُنَاسِبَ:',
    options: ['هٰذَانِ', 'هٰؤُلَاءِ', 'ذٰلِكَ'],
    answer: 'هٰؤُلَاءِ',
    explanation: '(هٰؤُلَاءِ) اسْمُ إِشَارَةٍ لِجَمْعِ العَاقِلِ القَرِيبِ.',
  },
  {
    id: 'nq3',
    question: 'الفِعْلُ (اُكْتُبْ) نَوْعُهُ فِعْلُ:',
    options: ['مَاضٍ', 'مُضَارِعٍ', 'أَمْرٍ'],
    answer: 'أَمْرٍ',
    explanation: 'لِأَنَّهُ يَطْلُبُ مِنَ المُخَاطَبِ القِيَامَ بِالكِتَابَةِ.',
  },
  {
    id: 'nq4',
    question: '«___ يَقْرَأُ القِصَّةَ» — اخْتَرْ ضَمِيرَ الغَائِبِ الصَّحِيحَ:',
    options: ['هِيَ', 'هُوَ', 'نَحْنُ'],
    answer: 'هُوَ',
    explanation: '(هُوَ) ضَمِيرُ غَائِبٍ لِلْمُفْرَدِ المُذَكَّرِ.',
  },
  {
    id: 'nq5',
    question: 'فِي جُمْلَةِ «الشَّمْسُ سَاطِعَةٌ»، كَلِمَةُ (سَاطِعَةٌ) هِيَ:',
    options: ['فَاعِلٌ', 'خَبَرٌ', 'حَرْفُ جَرٍّ'],
    answer: 'خَبَرٌ',
    explanation: 'جُمْلَةٌ اسْمِيَّةٌ تَتَكَوَّنُ مِنْ مُبْتَدَأٍ (الشَّمْسُ) وَخَبَرٍ (سَاطِعَةٌ).',
  },
  {
    id: 'nq6',
    question: 'كَلِمَةُ (صَبَاحاً) فِي «نَذْهَبُ إِلَى المَدْرَسَةِ صَبَاحاً» تَدُلُّ عَلَى:',
    options: ['ظَرْفِ الزَّمَانِ', 'ظَرْفِ المَكَانِ', 'حَرْفِ عَطْفٍ'],
    answer: 'ظَرْفِ الزَّمَانِ',
    explanation: 'تُجِيبُ عَنْ سُؤَالِ (مَتَى؟) وَتُبَيِّنُ وَقْتَ الحَدَثِ.',
  },
  {
    id: 'nq7',
    question: '«المُعَلِّمَةُ ___ تَشْرَحُ الدَّرْسَ» — الاِسْمُ المَوْصُولُ المُنَاسِبُ:',
    options: ['الَّذِي', 'الَّتِي', 'الَّذِينَ'],
    answer: 'الَّتِي',
    explanation: '(الَّتِي) اسْمٌ مَوْصُولٌ لِلْمُفْرَدَةِ المُؤَنَّثَةِ.',
  },
];
