export type TeacherSubjectId =
  | 'math'
  | 'literacy'
  | 'arabic'
  | 'english'
  | 'foreignLang'
  | 'science'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'geography'
  | 'history'
  | 'socialStudies'
  | 'geology'
  | 'philosophyPsy'
  | 'logicMethod'
  | 'ict'
  | 'religion'
  | 'civic'
  | 'pe'
  | 'homeEcon'
  | 'vocational'
  | 'activitiesArtMusic'
  | 'extraSubjects';

export type TeacherToolLaunchKind =
  | 'boardWidget'
  | 'toggleCalculator'
  | 'toggleCompass'
  | 'toggleRuler'
  | 'toggleProtractor'
  | 'toggleSetSquare'
  | 'spawnSticky';

export interface TeacherSubjectDef {
  id: TeacherSubjectId;
  icon: string;
  labelAr: string;
  labelEn: string;
  accent: string;
}

export interface TeacherToolItem {
  id: string;
  subject: TeacherSubjectId;
  launch: TeacherToolLaunchKind;
  widgetToolId?: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  defaultWidth?: number;
  defaultHeight?: number;
  keywords?: string;
}

export const TEACHER_TOOL_SUBJECTS: TeacherSubjectDef[] = [
  { id: 'math', icon: '📐', labelAr: 'الرياضيات والماث', labelEn: 'Math', accent: '#2563EB' },
  { id: 'literacy', icon: '🔤', labelAr: 'القرائية والتأسيس', labelEn: 'Literacy', accent: '#10B981' },
  { id: 'arabic', icon: '📖', labelAr: 'اللغة العربية', labelEn: 'Arabic', accent: '#059669' },
  { id: 'english', icon: '🇬🇧', labelAr: 'اللغة الإنجليزية', labelEn: 'English', accent: '#0284C7' },
  { id: 'foreignLang', icon: '🌐', labelAr: 'اللغات الأجنبية', labelEn: 'Foreign Languages', accent: '#6366F1' },
  { id: 'science', icon: '🔬', labelAr: 'العلوم العامة', labelEn: 'General Science', accent: '#0D9488' },
  { id: 'physics', icon: '⚡', labelAr: 'الفيزياء', labelEn: 'Physics', accent: '#7C3AED' },
  { id: 'chemistry', icon: '🧪', labelAr: 'الكيمياء', labelEn: 'Chemistry', accent: '#DB2777' },
  { id: 'biology', icon: '🧬', labelAr: 'الأحياء', labelEn: 'Biology', accent: '#16A34A' },
  { id: 'geography', icon: '🌍', labelAr: 'الجغرافيا', labelEn: 'Geography', accent: '#0EA5E9' },
  { id: 'history', icon: '🏛️', labelAr: 'التاريخ', labelEn: 'History', accent: '#B45309' },
  { id: 'socialStudies', icon: '🗺️', labelAr: 'الدراسات الاجتماعية', labelEn: 'Social Studies', accent: '#D97706' },
  { id: 'geology', icon: '🌋', labelAr: 'الجيولوجيا', labelEn: 'Geology', accent: '#9A3412' },
  { id: 'philosophyPsy', icon: '🧠', labelAr: 'الفلسفة وعلم النفس', labelEn: 'Philosophy & Psychology', accent: '#4F46E5' },
  { id: 'logicMethod', icon: '⚖️', labelAr: 'المنطق والمنهج العلمي', labelEn: 'Logic & Method', accent: '#4338CA' },
  { id: 'ict', icon: '💻', labelAr: 'تكنولوجيا المعلومات ICT', labelEn: 'ICT & CS', accent: '#0891B2' },
  { id: 'religion', icon: '🕌', labelAr: 'التربية الدينية', labelEn: 'Religious Ed', accent: '#15803D' },
  { id: 'civic', icon: '🏛️', labelAr: 'التربية الوطنية', labelEn: 'Civic Education', accent: '#DC2626' },
  { id: 'pe', icon: '🏃', labelAr: 'التربية البدنية واللياقة', labelEn: 'Physical Ed & Fitness', accent: '#059669' },
  { id: 'homeEcon', icon: '🥗', labelAr: 'الاقتصاد المنزلي والتغذية', labelEn: 'Home Economics', accent: '#E11D48' },
  { id: 'vocational', icon: '🛠️', labelAr: 'المهارات المهنية', labelEn: 'Vocational Skills', accent: '#EA580C' },
  { id: 'activitiesArtMusic', icon: '🎨', labelAr: 'الأنشطة والفنون والموسيقى', labelEn: 'Art, Music & Activities', accent: '#EC4899' },
  { id: 'extraSubjects', icon: '🚀', labelAr: 'الريادة والبيئة والإعلام', labelEn: 'Bonus & Extra Subjects', accent: '#0F766E' },
];

export const TEACHER_TOOLS_CATALOG: TeacherToolItem[] = [
  // 1. الرياضيات والماث
  { id: 'math-ruler', subject: 'math', launch: 'toggleRuler', icon: '📏', titleAr: 'المسطرة التفاعلية', titleEn: 'Interactive Ruler', descAr: 'مسطرة قابلة للتحريك والتدوير بالسنتيمتر والبوصة', descEn: 'Movable/rotatable cm & inch ruler', keywords: 'ruler مسطرة' },
  { id: 'math-protractor', subject: 'math', launch: 'toggleProtractor', icon: '📐', titleAr: 'المنقلة التفاعلية', titleEn: 'Interactive Protractor', descAr: 'قياس ورسم الزوايا بدقة على السبورة', descEn: 'Measure & draw angles accurately', keywords: 'protractor angle منقلة' },
  { id: 'math-compass', subject: 'math', launch: 'toggleCompass', icon: '🧭', titleAr: 'الفرجار التفاعلي', titleEn: 'Interactive Compass', descAr: 'رسم الدوائر والأقواس بنصف قطر قابل للتعديل', descEn: 'Draw circles & arcs with adjustable radius', keywords: 'compass فرجار' },
  { id: 'math-setsquare', subject: 'math', launch: 'toggleSetSquare', icon: '📐', titleAr: 'المثلثات الهندسية', titleEn: 'Interactive Set Squares', descAr: 'مثلث 45° ومثلث 30°-60°-90° للتعامد والتوازي', descEn: '45° & 30°-60°-90° set squares', keywords: 'set square مثلثات' },
  { id: 'math-calculator', subject: 'math', launch: 'toggleCalculator', icon: '🧮', titleAr: 'الآلة الحاسبة التفاعلية', titleEn: 'Interactive Calculator', descAr: 'عمليات حسابية وكسور وجذور وأسس وأقواس', descEn: 'Arithmetic, fractions, roots & exponents', keywords: 'calculator حاسبة' },
  { id: 'math-balance', subject: 'math', launch: 'boardWidget', widgetToolId: 'math-algebra', icon: '⚖️', titleAr: 'الميزان الحسابي التفاعلي', titleEn: 'Interactive Balance Scale', descAr: 'نمذجة المعادلات والأوزان على الكفتين', descEn: 'Model equations & equality on balance pans', defaultWidth: 580, defaultHeight: 440, keywords: 'balance scale ميزان' },
  { id: 'math-fractions', subject: 'math', launch: 'boardWidget', widgetToolId: 'math-fractions', icon: '🥧', titleAr: 'لوحة الكسور التفاعلية', titleEn: 'Interactive Fractions Board', descAr: 'أشرطة ودوائر وشبكات الكسور والمقارنة والجمع', descEn: 'Fraction bars, circles, equivalents & ops', defaultWidth: 600, defaultHeight: 450, keywords: 'fractions كسور' },
  { id: 'math-coordinate', subject: 'math', launch: 'boardWidget', widgetToolId: 'math-coordinate', icon: '📈', titleAr: 'شبكة الإحداثيات والرسم البياني', titleEn: 'Coordinate & Graph Grid', descAr: 'محاور X/Y وتعيين النقاط والأشكال والدوال', descEn: 'X/Y axes, plot points, shapes & curves', defaultWidth: 600, defaultHeight: 460, keywords: 'coordinate grid احداثيات' },
  { id: 'math-solids3d', subject: 'math', launch: 'boardWidget', widgetToolId: 'math-solids3d', icon: '🧊', titleAr: 'المجسمات الهندسية 3D التفاعلية', titleEn: 'Interactive 3D Solids', descAr: 'مكعب وأسطوانة ومخروط وهرم مع التدوير وفرد الشبكة', descEn: '3D solids with rotation, faces & net unfold', defaultWidth: 590, defaultHeight: 450, keywords: '3d solids مجسمات' },
  { id: 'math-numberline', subject: 'math', launch: 'boardWidget', widgetToolId: 'math-numberline', icon: '↔️', titleAr: 'خط الأعداد التفاعلي', titleEn: 'Interactive Number Line', descAr: 'القفز والاختيار على خط الأعداد للجمع والطرح', descEn: 'Jumpable & selectable interactive number line', defaultWidth: 580, defaultHeight: 400, keywords: 'number line خط أعداد' },
  { id: 'math-placevalue', subject: 'math', launch: 'boardWidget', widgetToolId: 'math-placevalue', icon: '🔢', titleAr: 'جدول القيمة المكانية', titleEn: 'Place Value Table', descAr: 'الآحاد والعشرات والمئات والألوف والملايين والكسور العشرية', descEn: 'Place value columns including decimals & millions', defaultWidth: 580, defaultHeight: 420, keywords: 'place value قيمة مكانية' },
  { id: 'math-base10', subject: 'math', launch: 'boardWidget', widgetToolId: 'math-base10', icon: '🧱', titleAr: 'المصفوفات والمكعبات الحسابية', titleEn: 'Arrays & Base-10 Blocks', descAr: 'مكعبات العد والتجميع والتفكيك ومصفوفات الضرب', descEn: 'Groupable counting blocks & multiplication arrays', defaultWidth: 580, defaultHeight: 430, keywords: 'base10 arrays مكعبات مصفوفات' },
  { id: 'math-clock', subject: 'math', launch: 'boardWidget', widgetToolId: 'math-measure', icon: '🕒', titleAr: 'الساعة التفاعلية والقياس', titleEn: 'Interactive Clock & Measure', descAr: 'تحريك عقارب الساعة وتزامن الوقت الرقمي والمنقضي', descEn: 'Move clock hands, sync digital time & elapsed helper', defaultWidth: 580, defaultHeight: 440, keywords: 'clock time ساعة وقت' },

  // 2. القرائية والتأسيس اللغوي
  { id: 'lit-syllables', subject: 'literacy', launch: 'boardWidget', widgetToolId: 'tt-ar-syllables', icon: '🧩', titleAr: 'مُركِّب ومُفكِّك المقاطع الصوتية', titleEn: 'Syllable & Sound Builder', descAr: 'تركيب الحروف في كلمات أو تحليل الكلمات لمقاطع صوتية', descEn: 'Combine letters/syllables or split words into sounds', defaultWidth: 560, defaultHeight: 430, keywords: 'قرائية مقاطع صوتية' },
  { id: 'lit-madd', subject: 'literacy', launch: 'boardWidget', widgetToolId: 'tt-lit-madd', icon: '🔊', titleAr: 'لوحة الحركات والمدود والسكون والشدة', titleEn: 'Harakat, Madd, Sukun & Shadda', descAr: 'استكشاف الفتحة والضمة والكسرة ومد الألف والواو والياء', descEn: 'Visual & audio exploration of short/long vowels', defaultWidth: 560, defaultHeight: 430, keywords: 'مدود حركات سكون شدة' },
  { id: 'lit-similar', subject: 'literacy', launch: 'boardWidget', widgetToolId: 'tt-lit-similar', icon: '👀', titleAr: 'مُميِّز الحروف المتشابهة بصرياً', titleEn: 'Similar-Letters Discriminator', descAr: 'إبراز الفروق والنقاط بين ب/ت/ث/ن/ي وج/ح/خ وغيرها', descEn: 'Visual dot & shape differences for look-alike letters', defaultWidth: 560, defaultHeight: 410, keywords: 'حروف متشابهة قرائية' },
  { id: 'lit-sight', subject: 'literacy', launch: 'boardWidget', widgetToolId: 'tt-lit-sightwords', icon: '🃏', titleAr: 'بطاقات الكلمات البصرية والشائعة', titleEn: 'Sight Word Cards', descAr: 'بطاقات سريعة للقراءة والنطق والتمييز البصري', descEn: 'Quick reading & recognition flashcards with audio', defaultWidth: 520, defaultHeight: 370, keywords: 'كلمات بصرية قراءة' },
  { id: 'lit-lines', subject: 'literacy', launch: 'boardWidget', widgetToolId: 'tt-ar-lines', icon: '✍️', titleAr: 'سطور التدريب التأسيسية', titleEn: 'Foundation Writing Lines', descAr: 'أسطر موجهة لضبط رسم الحروف واتجاه الكتابة', descEn: 'Guided lines for letter formation practice', defaultWidth: 620, defaultHeight: 380, keywords: 'سطور تأسيس كتابة' },

  // 3. اللغة العربية
  { id: 'ar-harakat', subject: 'arabic', launch: 'boardWidget', widgetToolId: 'tt-ar-harakat', icon: '✍️', titleAr: 'لوحة التشكيل والحركات', titleEn: 'Harakat & Tanween Palette', descAr: 'الفتحة والضمة والكسرة والسكون والشدة والتنوين للتطبيق المباشر', descEn: 'Apply Fatha, Damma, Kasra, Sukun, Shadda & Tanween', defaultWidth: 560, defaultHeight: 430 },
  { id: 'ar-syllables', subject: 'arabic', launch: 'boardWidget', widgetToolId: 'tt-ar-syllables', icon: '🧩', titleAr: 'مُدمِج ومُفكِّك الحروف والمقاطع', titleEn: 'Letter & Word Analyzer', descAr: 'تركيب الكلمات أو تحليلها لمقاطع وحروف تفاعلياً', descEn: 'Build words or break words/syllables down', defaultWidth: 560, defaultHeight: 430 },
  { id: 'ar-grammar', subject: 'arabic', launch: 'boardWidget', widgetToolId: 'tt-ar-grammar', icon: '🏷️', titleAr: 'أداة النحو والإعراب والإملاء', titleEn: 'Grammar, Parsing & Spelling', descAr: 'تلوين الاسم والفعل والحرف وإدراج الهمزات وعلامات الترقيم', descEn: 'Tag word classes, hamzas & punctuation marks', defaultWidth: 580, defaultHeight: 440 },
  { id: 'ar-rhetoric', subject: 'arabic', launch: 'boardWidget', widgetToolId: 'tt-ar-rhetoric', icon: '🎭', titleAr: 'لوحة البلاغة والصور البيانية', titleEn: 'Rhetoric & Imagery Board', descAr: 'استكشاف التشبيه والاستعارة والكناية والطباق والجناس', descEn: 'Explore simile, metaphor, metonymy & rhetorical contrast', defaultWidth: 560, defaultHeight: 390 },
  { id: 'ar-lines', subject: 'arabic', launch: 'boardWidget', widgetToolId: 'tt-ar-lines', icon: '📝', titleAr: 'أسطر الكتابة العربية', titleEn: 'Arabic Writing Lines', descAr: 'أسطر قابلة للتحريك والضبط على السبورة للخط العربي', descEn: 'Movable/resizable Arabic handwriting guides', defaultWidth: 620, defaultHeight: 380 },

  // 4. اللغة الإنجليزية
  { id: 'en-phonics', subject: 'english', launch: 'boardWidget', widgetToolId: 'tt-en-phonics', icon: '🗣️', titleAr: 'بطاقات الحروف والأصوات (Phonics)', titleEn: 'Phonics & Alphabet Cards', descAr: 'أصوات الحروف والمقاطع المركبة مع النطق الصوتي', descEn: 'Letter sounds, digraphs & blends with audio', defaultWidth: 570, defaultHeight: 430 },
  { id: 'en-builder', subject: 'english', launch: 'boardWidget', widgetToolId: 'tt-en-word-builder', icon: '🧱', titleAr: 'مُكوِّن ومُحلِّل الكلمات والمقاطع', titleEn: 'Word Blending & Segmenting', descAr: 'دمج الأصوات لتكوين كلمات إنجليزية وقراءتها', descEn: 'Blend sounds/letters into words & speak aloud', defaultWidth: 570, defaultHeight: 420 },
  { id: 'en-fourlines', subject: 'english', launch: 'boardWidget', widgetToolId: 'tt-en-fourlines', icon: '📏', titleAr: 'الأسطر الأربعة للكتابة الإنجليزية', titleEn: '4-Line Handwriting Guide', descAr: 'الخطوط الأربعة لكتابة الحروف الكبيرة والصغيرة بدقة', descEn: 'Classic 4-line uppercase/lowercase guide', defaultWidth: 620, defaultHeight: 360 },
  { id: 'en-grammar', subject: 'english', launch: 'boardWidget', widgetToolId: 'tt-en-grammar', icon: '🔤', titleAr: 'بطاقات القواعد وتكوين الجمل', titleEn: 'Sentence & Grammar Tiles', descAr: 'ترتيب الكلمات والأزمنة وعلامات الترقيم تفاعلياً', descEn: 'Rearrange words, tenses & punctuation blocks', defaultWidth: 590, defaultHeight: 430 },
  { id: 'en-vocab', subject: 'english', launch: 'boardWidget', widgetToolId: 'tt-en-vocab', icon: '📚', titleAr: 'بطاقات المفردات والمترادفات والأضداد', titleEn: 'Vocabulary, Synonyms & Antonyms', descAr: 'الكلمة والمعنى والمثال والمرادف والمضاد مع نطق', descEn: 'Word, meaning, example, synonym & antonym cards', defaultWidth: 550, defaultHeight: 390 },

  // 5. اللغات الأجنبية
  { id: 'fl-chars', subject: 'foreignLang', launch: 'boardWidget', widgetToolId: 'tt-fl-chars', icon: '⌨️', titleAr: 'لوحة الحروف الخاصة والعلامات الصوتية', titleEn: 'Special Characters & Accents Pad', descAr: 'لوحة للفرنسية والإيطالية والألمانية والإسبانية مع نطق', descEn: 'French, Italian, German & Spanish accents pad + audio', defaultWidth: 580, defaultHeight: 400 },
  { id: 'fl-conj', subject: 'foreignLang', launch: 'boardWidget', widgetToolId: 'tt-fl-conjugation', icon: '🔁', titleAr: 'بطاقات الضمائر والأفعال والتصريفات', titleEn: 'Pronouns, Verbs & Conjugation', descAr: 'ربط الضمائر وتصريف الأفعال الأساسية وتكوين الجمل', descEn: 'Connect pronouns & conjugate core verbs interactively', defaultWidth: 560, defaultHeight: 380 },
  { id: 'fl-lines', subject: 'foreignLang', launch: 'boardWidget', widgetToolId: 'tt-en-fourlines', icon: '📏', titleAr: 'أسطر الكتابة المناسبة للغة', titleEn: 'Foreign Language Writing Lines', descAr: 'أسطر كتابة منظمة لتدريب الخط باللغات اللاتينية', descEn: '4-line handwriting guide for Latin-script languages', defaultWidth: 620, defaultHeight: 360 },

  // 6. العلوم الطبيعية العامة
  { id: 'sci-therm', subject: 'science', launch: 'boardWidget', widgetToolId: 'tt-sci-thermometer', icon: '🌡️', titleAr: 'ميزان الحرارة التفاعلي', titleEn: 'Interactive Thermometer', descAr: 'مؤشر مئوي وفهرنهايت وكلفن مع حالات التجمد والغليان', descEn: 'Celsius, Fahrenheit & Kelvin with visual state cues', defaultWidth: 560, defaultHeight: 490 },
  { id: 'sci-cyl', subject: 'science', launch: 'boardWidget', widgetToolId: 'tt-sci-cylinder', icon: '🧪', titleAr: 'المخبار المدرج وأواني القياس', titleEn: 'Graduated Cylinder & Beaker', descAr: 'قراءة السطح المقعر للسائل وتجربة الإزاحة', descEn: 'Adjust liquid volume, read meniscus & displacement', defaultWidth: 560, defaultHeight: 490 },
  { id: 'sci-mag', subject: 'science', launch: 'boardWidget', widgetToolId: 'tt-sci-magnifier', icon: '🔍', titleAr: 'عدسة الفحص العلمي', titleEn: 'Science Magnifier Lens', descAr: 'تكبير العينات والرسوم حتى 6x وفحص التفاصيل', descEn: 'Zoom 1x–6x to inspect specimens & details', defaultWidth: 580, defaultHeight: 490 },
  { id: 'sci-states', subject: 'science', launch: 'boardWidget', widgetToolId: 'tt-sci-states-cycles', icon: '💧', titleAr: 'حالات المادة والدورات الطبيعية', titleEn: 'Matter States & Natural Cycles', descAr: 'مقارنة الصلب والسائل والغاز ودورة الماء والحياة', descEn: 'Particle motion states & water/life cycles', defaultWidth: 600, defaultHeight: 500 },
  { id: 'sci-inv', subject: 'science', launch: 'boardWidget', widgetToolId: 'tt-sci-investigation', icon: '📋', titleAr: 'لوحة الملاحظات والتجارب العلمية', titleEn: 'Scientific Investigation Board', descAr: 'كتل الملاحظة والسؤال والفرضية والنتائج العلمية', descEn: 'Observation, hypothesis & conclusion builder', defaultWidth: 580, defaultHeight: 460 },

  // 7. الفيزياء
  { id: 'phy-vec', subject: 'physics', launch: 'boardWidget', widgetToolId: 'tt-phy-vectors', icon: '➡️', titleAr: 'محاكي القوى والمتجهات', titleEn: 'Force Vectors Simulator', descAr: 'ضبط اتجاه ومقدار القوتين وحساب المحصلة بيانياً', descEn: 'Adjust force magnitudes/angles & observe resultant', defaultWidth: 590, defaultHeight: 490 },
  { id: 'phy-pend', subject: 'physics', launch: 'boardWidget', widgetToolId: 'tt-phy-pendulum', icon: '⏱️', titleAr: 'البندول والحركة الاهتزازية', titleEn: 'Pendulum & Oscillation', descAr: 'تغيير طول الخيط والزاوية ومشاهدة الزمن الدوري', descEn: 'Adjust length & angle to observe swing & period', defaultWidth: 580, defaultHeight: 490 },
  { id: 'phy-circ', subject: 'physics', launch: 'boardWidget', widgetToolId: 'tt-phy-circuit', icon: '💡', titleAr: 'الدائرة الكهربائية البسيطة', titleEn: 'Simple Electric Circuit', descAr: 'مفتاح وبطارية ومقاومة ومصباح مع حساب شدة التيار', descEn: 'Toggle switch, voltage, resistance & bulb glow', defaultWidth: 600, defaultHeight: 490 },
  { id: 'phy-opt', subject: 'physics', launch: 'boardWidget', widgetToolId: 'tt-phy-optics', icon: '🌈', titleAr: 'الضوء والمرايا والعدسات والمنشور', titleEn: 'Light Rays, Lenses & Prism', descAr: 'تتبع الأشعة الضوئية والانكسار وتحلل الطيف', descEn: 'Trace light rays, focal point & prism dispersion', defaultWidth: 600, defaultHeight: 490 },
  { id: 'phy-dens', subject: 'physics', launch: 'boardWidget', widgetToolId: 'tt-phy-density', icon: '⚓', titleAr: 'الكثافة والطفو والحركة', titleEn: 'Density, Buoyancy & Motion', descAr: 'حساب الكثافة ومحاكاة الطفو والغوص مقارنة بالماء', descEn: 'Adjust mass/volume to test density & floating', defaultWidth: 580, defaultHeight: 490 },
  { id: 'phy-wave', subject: 'physics', launch: 'boardWidget', widgetToolId: 'tt-phy-waves', icon: '〰️', titleAr: 'الموجات والصوت والمغناطيسية', titleEn: 'Waves, Sound & Magnetism', descAr: 'تعديل السعة والتردد للموجة وتجربة تجاذب وتنافر الأقطاب', descEn: 'Wave amplitude/frequency & N/S magnet pole interaction', defaultWidth: 600, defaultHeight: 490 },

  // 8. الكيمياء
  { id: 'chem-per', subject: 'chemistry', launch: 'boardWidget', widgetToolId: 'tt-chem-periodic', icon: '⚛️', titleAr: 'مستكشف العناصر والجدول الدوري', titleEn: 'Periodic Table Explorer', descAr: 'الرمز والعدد الذري والكتلة والتوزيع الإلكتروني', descEn: 'Inspect atomic number, mass, state & Bohr shells', defaultWidth: 640, defaultHeight: 500 },
  { id: 'chem-atom', subject: 'chemistry', launch: 'boardWidget', widgetToolId: 'tt-chem-atoms', icon: '🧬', titleAr: 'مُركِّب الذرات والجزيئات', titleEn: 'Atom & Molecule Builder', descAr: 'تركيب البروتونات والنيوترونات والإلكترونات ونماذج الجزيئات', descEn: 'Assemble subatomic particles & 2D molecules', defaultWidth: 600, defaultHeight: 500 },
  { id: 'chem-beak', subject: 'chemistry', launch: 'boardWidget', widgetToolId: 'tt-chem-beaker', icon: '⚗️', titleAr: 'كأس الخلط ومقياس الحموضة pH', titleEn: 'Mixing Beaker & pH Scale', descAr: 'خلط الكواشف وملاحظة تغير اللون ودرجة الحموضة', descEn: 'Combine indicators and watch pH color & fizz', defaultWidth: 580, defaultHeight: 490 },
  { id: 'chem-bal', subject: 'chemistry', launch: 'boardWidget', widgetToolId: 'tt-chem-balancer', icon: '⚖️', titleAr: 'موازن المعادلات الكيميائية', titleEn: 'Chemical Equation Balancer', descAr: 'ضبط المعاملات ومراقبة تساوي عدد الذرات في الطرفين', descEn: 'Adjust coefficients to balance atoms on both sides', defaultWidth: 590, defaultHeight: 430 },
  { id: 'chem-bond', subject: 'chemistry', launch: 'boardWidget', widgetToolId: 'tt-chem-bonds', icon: '🔗', titleAr: 'بطاقات الروابط والتفاعلات الكيميائية', titleEn: 'Chemical Bonds & Reactions', descAr: 'الرابطة الأيونية والتساهمية والفلزية وأنواع التفاعلات', descEn: 'Explore ionic, covalent & metallic bond cards', defaultWidth: 580, defaultHeight: 430 },

  // 9. الأحياء
  { id: 'bio-cell', subject: 'biology', launch: 'boardWidget', widgetToolId: 'tt-bio-cell', icon: '🦠', titleAr: 'مستكشف الخلية والأعضاء والأجهزة', titleEn: 'Cell & Body Systems Explorer', descAr: 'فحص الخلية النباتية والحيوانية وإظهار/إخفاء التسميات', descEn: 'Inspect plant/animal cell organelles with labels', defaultWidth: 620, defaultHeight: 500 },
  { id: 'bio-cls', subject: 'biology', launch: 'boardWidget', widgetToolId: 'tt-bio-classify', icon: '🦁', titleAr: 'لوحة التصنيف الحيوي والمقارنة', titleEn: 'Biological Classification Board', descAr: 'مقارنة الثدييات والطيور والزواحف والأسماك وتكيفها', descEn: 'Compare traits, coverings, breathing & groups', defaultWidth: 600, defaultHeight: 470 },
  { id: 'bio-gen', subject: 'biology', launch: 'boardWidget', widgetToolId: 'tt-bio-genetics', icon: '🧬', titleAr: 'مخطط الوراثة والعمليات الحيوية', titleEn: 'Genetics & Punnett Square', descAr: 'نمذجة الصفات الوراثية التفاعلية عبر مربع بانيت', descEn: 'Interactive Punnett square genetic traits modeler', defaultWidth: 570, defaultHeight: 450 },

  // 10. الجغرافيا
  { id: 'geo-3d', subject: 'geography', launch: 'boardWidget', widgetToolId: 'tt-geo-globe3d', icon: '🌐', titleAr: 'الكرة الأرضية وخرائط Google التفصيلية', titleEn: 'Google Maps & HD 3D Globe', descAr: 'خرائط قمر صناعي وشوارع وتضاريس حية مثل Google Maps مع كرة أرضية 3D عالية الدقة', descEn: 'Live Google Maps satellite/hybrid/terrain layers & HD 3D globe', defaultWidth: 680, defaultHeight: 560 },
  { id: 'geo-map', subject: 'geography', launch: 'boardWidget', widgetToolId: 'tt-geo-maps', icon: '📍', titleAr: 'خرائط Google التفاعلية ودبابيس المواقع', titleEn: 'Google Maps & Interactive Pins', descAr: 'بحث عن الأماكن وتبديل الطبقات ووضع الدبابيس والتجول الافتراضي', descEn: 'Live place search, map layers, pins & Street View', defaultWidth: 680, defaultHeight: 550 },
  { id: 'geo-comp', subject: 'geography', launch: 'boardWidget', widgetToolId: 'tt-geo-compass', icon: '🧭', titleAr: 'البوصلة والاتجاهات والتضاريس والمناخ', titleEn: 'Compass, Directions & Terrain', descAr: 'الاتجاهات الأصلية والفرعية ومؤشر الارتفاع والمناخ', descEn: 'Compass rose, elevation & climate profile', defaultWidth: 560, defaultHeight: 440 },

  // 11. التاريخ
  { id: 'his-time', subject: 'history', launch: 'boardWidget', widgetToolId: 'tt-his-timeline', icon: '⏳', titleAr: 'الخط الزمني التفاعلي', titleEn: 'Interactive Timeline', descAr: 'إضافة وتنظيم واستكشاف التواريخ والعصور التاريخية', descEn: 'Add, sort & inspect dates, eras & milestones', defaultWidth: 620, defaultHeight: 430 },
  { id: 'his-route', subject: 'history', launch: 'boardWidget', widgetToolId: 'tt-his-routes', icon: '🗺️', titleAr: 'خريطة الأحداث والمسارات التاريخية', titleEn: 'Historical Events & Routes', descAr: 'تتبع الحضارات والمسارات التاريخية خطوة بخطوة', descEn: 'Trace historical civilizations & trade routes', defaultWidth: 600, defaultHeight: 440 },
  { id: 'his-cause', subject: 'history', launch: 'boardWidget', widgetToolId: 'tt-his-causes', icon: '📜', titleAr: 'بطاقات الشخصيات والأسباب والنتائج', titleEn: 'Figures, Causes & Effects', descAr: 'ربط الأحداث التاريخية بالأسباب والنتائج على السبورة', descEn: 'Link historical events with causes & outcomes', defaultWidth: 560, defaultHeight: 390 },

  // 12. الدراسات الاجتماعية
  { id: 'soc-board', subject: 'socialStudies', launch: 'boardWidget', widgetToolId: 'tt-soc-board', icon: '🗺️', titleAr: 'لوحة التكامل الجغرافي والتاريخي والموارد', titleEn: 'Integrated Social Studies Board', descAr: 'الخريطة والدبابيس والخط الزمني والموارد والسكان معاً', descEn: 'Combined map pins, timeline & resource indicators', defaultWidth: 620, defaultHeight: 460 },
  { id: 'soc-cmp', subject: 'socialStudies', launch: 'boardWidget', widgetToolId: 'tt-soc-compare', icon: '⚖️', titleAr: 'أداة المقارنة والتحليل المجتمعي', titleEn: 'Social Comparison & Analysis', descAr: 'مقارنة الأقاليم والأنشطة الاقتصادية والظواهر جنباً إلى جنب', descEn: 'Compare regions, economies & eras side-by-side', defaultWidth: 580, defaultHeight: 380 },

  // 13. الجيولوجيا
  { id: 'geol-earth', subject: 'geology', launch: 'boardWidget', widgetToolId: 'tt-geol-earth3d', icon: '🌋', titleAr: 'طبقات الأرض 3D التفاعلية', titleEn: 'Interactive Earth Layers', descAr: 'القشرة والوشاح واللب الخارجي والداخلي بخصائصها', descEn: 'Crust, mantle & outer/inner core interactive layers', defaultWidth: 640, defaultHeight: 540 },
  { id: 'geol-rock', subject: 'geology', launch: 'boardWidget', widgetToolId: 'tt-geol-rockcycle', icon: '🪨', titleAr: 'دورة الصخور التفاعلية', titleEn: 'Interactive Rock Cycle', descAr: 'الصخور النارية والرسوبية والمتحولة ومسارات التحول', descEn: 'Igneous, sedimentary & metamorphic rock transformations', defaultWidth: 640, defaultHeight: 540 },
  { id: 'geol-min', subject: 'geology', launch: 'boardWidget', widgetToolId: 'tt-geol-minerals', icon: '🏔️', titleAr: 'مستكشف التراكيب الجيولوجية والزلازل', titleEn: 'Folds, Faults & Volcanoes', descAr: 'استكشاف الطيات والفوالق والبراكين والمعادن', descEn: 'Explore folds, faults, earthquakes & volcanoes', defaultWidth: 640, defaultHeight: 540 },

  // 14. الفلسفة وعلم النفس
  { id: 'phil-arg', subject: 'philosophyPsy', launch: 'boardWidget', widgetToolId: 'tt-phil-argument', icon: '🧠', titleAr: 'مُكوِّن الحجة والمنطق الفلسفي', titleEn: 'Philosophical Argument Builder', descAr: 'ربط المقدمات والأدلة بالنتيجة المنطقية في كتل واضحة', descEn: 'Connect premises, reasoning & conclusion blocks', defaultWidth: 590, defaultHeight: 440 },
  { id: 'phil-scale', subject: 'philosophyPsy', launch: 'boardWidget', widgetToolId: 'tt-phil-scale', icon: '⚖️', titleAr: 'ميزان المقارنة بين الآراء والمذاهب', titleEn: 'Opinion & Schools Scale', descAr: 'مقارنة الآراء والأدلة المؤيدة والمعارضة على ميزان حي', descEn: 'Compare philosophical schools & pros/cons', defaultWidth: 580, defaultHeight: 430 },
  { id: 'psy-map', subject: 'philosophyPsy', launch: 'boardWidget', widgetToolId: 'tt-psy-concept', icon: '💭', titleAr: 'خريطة المفاهيم النفسية والسلوكية', titleEn: 'Psychological Concept Map', descAr: 'المثير والإدراك والدافع والانفعال والاستجابة السلوكية', descEn: 'Map stimulus, perception, motivation & behavior', defaultWidth: 560, defaultHeight: 380 },

  // 15. المنطق والمنهج العلمي
  { id: 'log-syl', subject: 'logicMethod', launch: 'boardWidget', widgetToolId: 'tt-log-syllogism', icon: '🔗', titleAr: 'مُكوِّن القياس والاستقراء والاستنباط', titleEn: 'Syllogism, Induction & Deduction', descAr: 'بناء الاستدلال الاستنباطي والاستقرائي بمقدمات ونتيجة', descEn: 'Build deductive syllogisms & inductive generalizations', defaultWidth: 560, defaultHeight: 380 },
  { id: 'log-fal', subject: 'logicMethod', launch: 'boardWidget', widgetToolId: 'tt-log-fallacy', icon: '🔍', titleAr: 'أداة فحص الحجج والمغالطات', titleEn: 'Argument & Fallacy Checker', descAr: 'تحليل الحجج واكتشاف المغالطات المنطقية الشائعة', descEn: 'Inspect reasoning gaps & logical fallacies', defaultWidth: 550, defaultHeight: 370 },
  { id: 'log-met', subject: 'logicMethod', launch: 'boardWidget', widgetToolId: 'tt-sci-investigation', icon: '🔬', titleAr: 'لوحة خطوات المنهج العلمي', titleEn: 'Scientific Method Board', descAr: 'الملاحظة والمشكلة والفرضية والتحقق والتعميم', descEn: 'Observation, problem, hypothesis & verification', defaultWidth: 560, defaultHeight: 400 },

  // 16. تكنولوجيا المعلومات والحاسب الآلي (ICT)
  { id: 'ict-bin', subject: 'ict', launch: 'boardWidget', widgetToolId: 'tt-ict-binary', icon: '🔢', titleAr: 'محوّل الأنظمة العددية (ثنائي/عشري/ست عشري)', titleEn: 'Binary, Decimal & Hex Converter', descAr: 'تبديل بتات 0/1 مع التحويل الفوري بين الأنظمة', descEn: 'Toggle 0/1 bit switches with live decimal & hex', defaultWidth: 560, defaultHeight: 410 },
  { id: 'ict-log', subject: 'ict', launch: 'boardWidget', widgetToolId: 'tt-ict-logic', icon: '🔌', titleAr: 'البوابات المنطقية التفاعلية', titleEn: 'Logic Gates (AND/OR/NOT/NAND/NOR/XOR)', descAr: 'تغيير المداخل 0/1 ومراقبة المخرج الحي مباشرة', descEn: 'Toggle inputs & see live gate output indicators', defaultWidth: 580, defaultHeight: 440 },
  { id: 'ict-flow', subject: 'ict', launch: 'boardWidget', widgetToolId: 'tt-ict-flowchart', icon: '🔀', titleAr: 'مخطط الخوارزميات والكتل البرمجية', titleEn: 'Algorithm Flowchart Blocks', descAr: 'ترتيب خطوات البداية والعملية والشرط والنهاية وتنفيذها', descEn: 'Step through start, process, decision & end blocks', defaultWidth: 580, defaultHeight: 450 },
  { id: 'ict-net', subject: 'ict', launch: 'boardWidget', widgetToolId: 'tt-ict-network', icon: '🌐', titleAr: 'مخطط الشبكات ومكونات الحاسب', titleEn: 'Networks & Hardware Flow', descAr: 'استكشاف وحدات الإدخال والمعالجة والتخزين والإخراج والشبكة', descEn: 'Connect input, CPU, storage, output & network', defaultWidth: 580, defaultHeight: 380 },

  // 17. التربية الدينية
  { id: 'rel-cards', subject: 'religion', launch: 'boardWidget', widgetToolId: 'tt-rel-cards', icon: '📿', titleAr: 'بطاقات النصوص والأحكام والقيم', titleEn: 'Scripture, Rulings & Values Cards', descAr: 'عرض الآيات والأحاديث وتمييز الكلمات المفتاحية والقيم', descEn: 'Display verses/hadiths & highlight key moral values', defaultWidth: 580, defaultHeight: 430 },
  { id: 'rel-tree', subject: 'religion', launch: 'boardWidget', widgetToolId: 'tt-rel-values', icon: '🌳', titleAr: 'سلم وشجرة القيم والأعمال والأركان', titleEn: 'Values, Deeds & Pillars Tree', descAr: 'متابعة السلوكيات الإيجابية والأخلاق والأركان تفاعلياً', descEn: 'Track positive habits, deeds & pillars interactively', defaultWidth: 560, defaultHeight: 450 },
  { id: 'rel-con', subject: 'religion', launch: 'boardWidget', widgetToolId: 'tt-rel-concepts', icon: '🕌', titleAr: 'أداة المفاهيم والآداب والمقارنة', titleEn: 'Concepts & Etiquette Aid', descAr: 'شرح مبسط للأركان والآداب والمقارنة بين المفاهيم', descEn: 'Visual overview of pillars, etiquette & rulings', defaultWidth: 550, defaultHeight: 360 },

  // 18. التربية الوطنية
  { id: 'civ-sym', subject: 'civic', launch: 'boardWidget', widgetToolId: 'tt-civ-symbols', icon: '🏛️', titleAr: 'لوحة الرموز والمؤسسات الوطنية', titleEn: 'National Symbols & Institutions', descAr: 'استعراض العلم والشعار والدستور وسلطات الدولة', descEn: 'Explore national symbols, constitution & institutions', defaultWidth: 580, defaultHeight: 430 },
  { id: 'civ-rig', subject: 'civic', launch: 'boardWidget', widgetToolId: 'tt-civ-rights', icon: '🤝', titleAr: 'مصفوفة الحقوق والواجبات والمواقف', titleEn: 'Rights, Duties & Civic Scenarios', descAr: 'تصنيف المواقف اليومية بين الحقوق والواجبات المدنية', descEn: 'Classify real-life scenarios into rights & duties', defaultWidth: 590, defaultHeight: 440 },

  // 19. التربية البدنية والصحة واللياقة
  { id: 'pe-int', subject: 'pe', launch: 'boardWidget', widgetToolId: 'tt-pe-interval', icon: '⏱️', titleAr: 'مؤقت الفترات والتدريب', titleEn: 'Interval & Circuit Timer', descAr: 'ضبط وقت التمرين والراحة والجولات مع تنبيه صوتي', descEn: 'Configure work/rest intervals & rounds with whistle cue', defaultWidth: 520, defaultHeight: 390 },
  { id: 'pe-fit', subject: 'pe', launch: 'boardWidget', widgetToolId: 'tt-pe-fitness', icon: '🤸', titleAr: 'مخطط الإحماء واللياقة والتحديات', titleEn: 'Warm-Up, Fitness & Health Plan', descAr: 'تسلسل الإحماء والإطالة والتحديات البدنية والترطيب', descEn: 'Track warm-up, stretching, fitness & hydration', defaultWidth: 540, defaultHeight: 390 },

  // 20. الاقتصاد المنزلي والتغذية
  { id: 'he-meal', subject: 'homeEcon', launch: 'boardWidget', widgetToolId: 'tt-he-meals', icon: '🥗', titleAr: 'مُخطِّط الوجبات والمجموعات الغذائية', titleEn: 'Meal & Food Groups Planner', descAr: 'ضبط نسب النشويات والبروتين والخضروات للطبق الصحي', descEn: 'Balance carbs, protein, veggies & dairy portions', defaultWidth: 540, defaultHeight: 410 },
  { id: 'he-bud', subject: 'homeEcon', launch: 'boardWidget', widgetToolId: 'tt-he-budget', icon: '💰', titleAr: 'مُنظِّم الميزانية المنزلية وإدارة الموارد', titleEn: 'Household Budget Organizer', descAr: 'توزيع الدخل بين الاحتياجات والادخار والفائض', descEn: 'Allocate income across essentials & savings live', defaultWidth: 540, defaultHeight: 400 },
  { id: 'he-step', subject: 'homeEcon', launch: 'boardWidget', widgetToolId: 'tt-he-steps', icon: '🏠', titleAr: 'مُخطِّط الإعداد والتنظيم والسلامة المنزلية', titleEn: 'Home Prep & Safety Steps', descAr: 'قائمة تفاعلية لخطوات النظافة والإعداد والسلامة', descEn: 'Interactive kitchen hygiene, prep & safety checklist', defaultWidth: 540, defaultHeight: 370 },

  // 21. المهارات المهنية
  { id: 'voc-car', subject: 'vocational', launch: 'boardWidget', widgetToolId: 'tt-voc-careers', icon: '🛠️', titleAr: 'مخطط المهن والحِرف والمهارات', titleEn: 'Careers, Crafts & Skills Map', descAr: 'استعراض المهن وأدوات العمل والمهارة الأساسية لكل مجال', descEn: 'Explore professions, tools & key practical skills', defaultWidth: 550, defaultHeight: 390 },
  { id: 'voc-prj', subject: 'vocational', launch: 'boardWidget', widgetToolId: 'tt-voc-project', icon: '📋', titleAr: 'مُنظِّم خطوات المشروع والسلامة المهنية', titleEn: 'Vocational Project & Safety Steps', descAr: 'تحديد الخامات والأمان والتنفيذ وفحص الجودة وحل المشكلات', descEn: 'Organize materials, PPE safety, execution & QA', defaultWidth: 550, defaultHeight: 370 },

  // 22. الأنشطة المتنوعة (رسم، موسيقى، أنشطة صفية) + أدوات عامة
  { id: 'art-wheel', subject: 'activitiesArtMusic', launch: 'boardWidget', widgetToolId: 'tt-art-tools', icon: '🎨', titleAr: 'أدوات الرسم والفنون التشكيلية', titleEn: 'Art Color Wheel & Composition', descAr: 'عجلة الألوان والتدرجات وشبكة قاعدة الأثلاث للتكوين', descEn: 'Color wheel harmonies & rule-of-thirds grid', defaultWidth: 560, defaultHeight: 410 },
  { id: 'mus-piano', subject: 'activitiesArtMusic', launch: 'boardWidget', widgetToolId: 'tt-music-tools', icon: '🎹', titleAr: 'أدوات الموسيقى (بيانو ومترونوم)', titleEn: 'Interactive Piano & Metronome', descAr: 'بيانو بصوت حقيقي ومؤشر إيقاع BPM متزامن', descEn: 'Playable piano keys with Web Audio & BPM metronome', defaultWidth: 580, defaultHeight: 390 },
  { id: 'act-roles', subject: 'activitiesArtMusic', launch: 'boardWidget', widgetToolId: 'tt-act-roles', icon: '👥', titleAr: 'موزع الأدوار والمجموعات الصفية', titleEn: 'Group & Role Assigner', descAr: 'توزيع أدوار قائد وكاتب ومتحدث وباحث ومنسق وقت', descEn: 'Assign & shuffle leader, writer, speaker & timekeeper', defaultWidth: 580, defaultHeight: 440 },
  { id: 'act-score', subject: 'activitiesArtMusic', launch: 'boardWidget', widgetToolId: 'tt-act-scoreboard', icon: '🏅', titleAr: 'لوحة نقاط وحماس الأنشطة', titleEn: 'Activity Scoreboard & Energy Meter', descAr: 'تتبع نقاط المجموعات ومقياس الحماس التفاعلي', descEn: 'Track team points & classroom engagement meter', defaultWidth: 580, defaultHeight: 440 },
  { id: 'uni-sticky', subject: 'activitiesArtMusic', launch: 'spawnSticky', icon: '🗒️', titleAr: 'لوحة ملاحظات وبطاقات لاصقة', titleEn: 'Interactive Sticky Notes', descAr: 'إضافة ملاحظة لاصقة قابلة للسحب والكتابة على السبورة', descEn: 'Place draggable editable sticky notes on board', keywords: 'sticky note ملاحظات' },
  { id: 'uni-qa', subject: 'activitiesArtMusic', launch: 'boardWidget', widgetToolId: 'tt-uni-qa', icon: '❓', titleAr: 'بطاقات الأسئلة والمقارنة', titleEn: 'Q&A / Compare Cards', descAr: 'بطاقات سؤال وجواب قابلة للقلب أو مقارنة مزدوجة', descEn: 'Flippable Q&A cards or side-by-side compare', defaultWidth: 570, defaultHeight: 420 },
  { id: 'uni-timer', subject: 'activitiesArtMusic', launch: 'boardWidget', widgetToolId: 'tt-uni-timer', icon: '⏲️', titleAr: 'مؤقت وعداد سريع مدمج', titleEn: 'Quick Timer & Counter', descAr: 'مؤقت تنازلي وعداد نقاط مستقل داخل بطاقة على السبورة', descEn: 'Standalone quick countdown timer & counter card', defaultWidth: 460, defaultHeight: 360 },

  // 23. مواد وتخصصات إضافية (ريادة، بيئة، إعلام)
  { id: 'ext-ent', subject: 'extraSubjects', launch: 'boardWidget', widgetToolId: 'tt-extra-entrepreneur', icon: '💡', titleAr: 'ريادة الأعمال والمشاريع', titleEn: 'Entrepreneurship Canvas', descAr: 'نموذج الفكرة والمشكلة والحل والجمهور وخطة العمل', descEn: 'Idea, problem, solution & audience canvas', defaultWidth: 560, defaultHeight: 400 },
  { id: 'ext-eco', subject: 'extraSubjects', launch: 'boardWidget', widgetToolId: 'tt-extra-eco', icon: '♻️', titleAr: 'التربية البيئية والاستدامة', titleEn: 'Environmental Sustainability & Recycling', descAr: 'تصنيف التدوير وترشيد الموارد ونقاط الاستدامة البيئية', descEn: 'Interactive recycling sorter & resource conservation', defaultWidth: 540, defaultHeight: 390 },
  { id: 'ext-med', subject: 'extraSubjects', launch: 'boardWidget', widgetToolId: 'tt-extra-media', icon: '🎙️', titleAr: 'الإعلام والاتصال والخطابة', titleEn: 'Media & Public Speaking', descAr: 'عناصر الرسالة الإعلامية وبناء العرض التقديمي والحوار', descEn: 'Media message elements & presentation structure', defaultWidth: 540, defaultHeight: 370 },
];
