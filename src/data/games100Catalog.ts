export type SessionMode = 'solo' | 'teams' | 'both';

export type GameCategoryId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';

export type EngineFamily =
  | 'race_duel'
  | 'mystery'
  | 'action'
  | 'strategy'
  | 'memory'
  | 'logic'
  | 'show_adventure'
  | 'language';

export interface GameCategoryMeta {
  id: GameCategoryId;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  accentHex: string;
  icon: string;
}

export interface Game100Item {
  id: number;
  category: GameCategoryId;
  titleAr: string;
  titleEn: string;
  sessionMode: SessionMode;
  engineFamily: EngineFamily;
  sceneVariant: string;
  accentHex: string;
  secondaryHex: string;
  bgHex: number;
  icon: string;
  taglineAr: string;
  taglineEn: string;
}

export const SESSION_MODE_META: Record<
  SessionMode,
  { badgeAr: string; badgeEn: string; shortAr: string; shortEn: string; cls: string }
> = {
  solo: {
    badgeAr: 'طالب واحد / حصة فردية - 1-on-1',
    badgeEn: '1-on-1 Solo Session',
    shortAr: 'طالب واحد (1-on-1)',
    shortEn: '1-on-1 Solo',
    cls: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-700',
  },
  teams: {
    badgeAr: 'فريقان أو مجموعة - Teams / Group',
    badgeEn: 'Teams / Group Play',
    shortAr: 'فريقان / مجموعة',
    shortEn: 'Teams / Group',
    cls: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700',
  },
  both: {
    badgeAr: 'طالب واحد أو فريقان / مجموعة - Solo or Teams',
    badgeEn: 'Solo or Teams / Group',
    shortAr: 'فردي أو فريقان',
    shortEn: 'Solo or Teams',
    cls: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700',
  },
};

export const GAME_CATEGORIES: GameCategoryMeta[] = [
  {
    id: 'A',
    titleAr: 'الفئة أ: السباقات والمبارزات 3D',
    titleEn: 'Category A: 3D Races & Head-to-Head Duels',
    subtitleAr: 'ألعاب 1 – 10 · سباقات تفاعلية ومواجهات حماسية',
    subtitleEn: 'Games 1–10 · High-energy 3D races & team duels',
    accentHex: '#0EA5E9',
    icon: '🚀',
  },
  {
    id: 'B',
    titleAr: 'الفئة ب: الغموض والحظ والاستكشاف 3D',
    titleEn: 'Category B: 3D Mystery, Luck & Discovery',
    subtitleAr: 'ألعاب 11 – 20 · صناديق، أبواب قلعة، خزائن وعجلات حظ',
    subtitleEn: 'Games 11–20 · Surprise boxes, vaults, wheels & treasure',
    accentHex: '#F59E0B',
    icon: '🎁',
  },
  {
    id: 'C',
    titleAr: 'الفئة ج: التصويب والسرعة والحركة 3D',
    titleEn: 'Category C: 3D Aiming, Reflex & Motion Action',
    subtitleAr: 'ألعاب 21 – 30 · فرقعة، صيد، أهداف متطايرة وحواجز',
    subtitleEn: 'Games 21–30 · Popping, catching, darts & quick reflexes',
    accentHex: '#EC4899',
    icon: '🎯',
  },
  {
    id: 'D',
    titleAr: 'الفئة د: المنطق والفرز والبناء والألغاز 3D',
    titleEn: 'Category D: 3D Logic, Sorting, Building & Puzzles',
    subtitleAr: 'ألعاب 31 – 40 · تخطيط، موازين، مصانع وقطارات الفرز',
    subtitleEn: 'Games 31–40 · Strategy boards, scales, factories & towers',
    accentHex: '#8B5CF6',
    icon: '🧩',
  },
  {
    id: 'E',
    titleAr: 'الفئة هـ: برامج المسابقات والتحديات 3D',
    titleEn: 'Category E: 3D Game Shows, Quizzes & Challenges',
    subtitleAr: 'ألعاب 41 – 50 · سلم المليون، لوحة الفئات، القنبلة والبطولة',
    subtitleEn: 'Games 41–50 · Game show stages, sprints & championships',
    accentHex: '#EF4444',
    icon: '🏆',
  },
  {
    id: 'F',
    titleAr: 'الفئة و: مغامرات الفصل والمدرسة 3D',
    titleEn: 'Category F: 3D Classroom & School Adventures',
    subtitleAr: 'ألعاب 51 – 60 · مخبز، متجر، مختبر، حديقة، غواصة ومرصد',
    subtitleEn: 'Games 51–60 · Bakery, toy shop, zoo, submarine & space',
    accentHex: '#10B981',
    icon: '🎒',
  },
  {
    id: 'G',
    titleAr: 'الفئة ز: الذاكرة والتركيز والإدراك البصري 3D',
    titleEn: 'Category G: 3D Memory, Focus & Visual Perception',
    subtitleAr: 'ألعاب 61 – 70 · تتبع الأكواب، سيمون، متاهة، عدسة وليزر',
    subtitleEn: 'Games 61–70 · Shell shuffle, memory cubes, mazes & focus',
    accentHex: '#06B6D4',
    icon: '🧠',
  },
  {
    id: 'H',
    titleAr: 'الفئة ح: الرياضيات والأنماط والمكعبات 3D',
    titleEn: 'Category H: 3D Math, Patterns & Building Blocks',
    subtitleAr: 'ألعاب 71 – 80 · أبراج الأرقام، السلم والثعبان، الكسور والساعات',
    subtitleEn: 'Games 71–80 · Block towers, snakes & ladders, fractions & clocks',
    accentHex: '#6366F1',
    icon: '🧱',
  },
  {
    id: 'I',
    titleAr: 'الفئة ط: اللغة والحروف والكلمات والقصص 3D',
    titleEn: 'Category I: 3D Language, Letters, Words & Storytelling',
    subtitleAr: 'ألعاب 81 – 90 · مكعبات الحروف، قطار المقاطع، مسرح وإملاء',
    subtitleEn: 'Games 81–90 · Letter cubes, syllable train, spelling & stories',
    accentHex: '#14B8A6',
    icon: '🔤',
  },
  {
    id: 'J',
    titleAr: 'الفئة ي: التحديات الكبرى والختام والتتويج 3D',
    titleEn: 'Category J: 3D Grand Finales, Co-op & Celebrations',
    subtitleAr: 'ألعاب 91 – 100 · مواجهة كبرى، إنقاذ الكنز، منصة وحفل التتويج',
    subtitleEn: 'Games 91–100 · Grand clashes, co-op rescues & trophy galas',
    accentHex: '#D97706',
    icon: '👑',
  },
];

export const GAMES_100_CATALOG: Game100Item[] = [
  // Category A (1–10): 3D Races & Head-to-Head Duels
  { id: 1, category: 'A', titleAr: 'سباق الصواريخ ثلاثية الأبعاد', titleEn: '3D Space Rocket Race', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'rocket', accentHex: '#0EA5E9', secondaryHex: '#EC4899', bgHex: 0x0b1128, icon: '🚀', taglineAr: 'أجب صح لإشعال محرك الصاروخ والوصول للمجرة أولاً!', taglineEn: 'Answer right to fire rocket thrusters to the finish planet!' },
  { id: 2, category: 'A', titleAr: 'شدّ الحبل في الساحة 3D', titleEn: '3D Tug-of-War Arena', sessionMode: 'teams', engineFamily: 'race_duel', sceneVariant: 'tug', accentHex: '#EF4444', secondaryHex: '#3B82F6', bgHex: 0x162436, icon: '🪢', taglineAr: 'كل إجابة صحيحة تسحب الحبل بقوة نحو فريقك!', taglineEn: 'Each right answer pulls the heavy 3D rope toward your team!' },
  { id: 3, category: 'A', titleAr: 'مبارزة الجرس السريع', titleEn: '3D Buzzer Duel', sessionMode: 'teams', engineFamily: 'race_duel', sceneVariant: 'buzzer', accentHex: '#F59E0B', secondaryHex: '#8B5CF6', bgHex: 0x1a1535, icon: '🔔', taglineAr: 'اضغط جرس فريقك بسرعة ثم أجب عن السؤال لكسب النقطة!', taglineEn: 'Hit your glowing 3D buzzer first, then answer to score!' },
  { id: 4, category: 'A', titleAr: 'سباق القوارب النهرية 3D', titleEn: '3D River Boat Regatta', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'boat', accentHex: '#0284C7', secondaryHex: '#10B981', bgHex: 0x0f2d42, icon: '⛵', taglineAr: 'ادفع القارب الشراعي فوق أمواج النهر بإجاباتك الدقيقة!', taglineEn: 'Propel your sailboat over animated 3D waves with correct answers!' },
  { id: 5, category: 'A', titleAr: 'تسلق الجبل الجليدي 3D', titleEn: '3D Mountain Climber', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'mountain', accentHex: '#38BDF8', secondaryHex: '#F97316', bgHex: 0x142b47, icon: '🏔️', taglineAr: 'تسلّق القمة الثلجية خطوة بخطوة مع كل سؤال صحيح!', taglineEn: 'Climb the snowy 3D summit step by step with every right answer!' },
  { id: 6, category: 'A', titleAr: 'سباق سيارات التوربو 3D', titleEn: '3D Turbo Rally', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'car', accentHex: '#EF4444', secondaryHex: '#0EA5E9', bgHex: 0x1a202c, icon: '🏎️', taglineAr: 'أطلق سرعة التوربو لسيارتك على مضمار السباق ثلاثي الأبعاد!', taglineEn: 'Trigger turbo speed on the 3D race track!' },
  { id: 7, category: 'A', titleAr: 'معركة البطل ضد الوحش اللطيف 3D', titleEn: '3D Friendly Boss Battle', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'boss', accentHex: '#8B5CF6', secondaryHex: '#10B981', bgHex: 0x1e1836, icon: '👾', taglineAr: 'أطلق شرارات المعرفة لهزيمة الوحش اللطيف وحماية القلعة!', taglineEn: 'Launch knowledge sparks to defeat the cute 3D boss!' },
  { id: 8, category: 'A', titleAr: 'بناء الجسر الخشبي المعلق 3D', titleEn: '3D Bridge Builder', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'bridge', accentHex: '#D97706', secondaryHex: '#0EA5E9', bgHex: 0x152d3e, icon: '🌉', taglineAr: 'أضف ألواحاً خشبية ثلاثية الأبعاد لعبور الوادي بأمان!', taglineEn: 'Lay 3D wooden planks across the canyon to cross safely!' },
  { id: 9, category: 'A', titleAr: 'ركلات الترجيح والمرمى 3D', titleEn: '3D Goal Penalty Shootout', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'soccer', accentHex: '#10B981', secondaryHex: '#F59E0B', bgHex: 0x0f2f22, icon: '⚽', taglineAr: 'أجب صح وسدد الكرة الذهبية داخل المرمى ثلاثي الأبعاد!', taglineEn: 'Answer correctly to curve the 3D ball past the keeper!' },
  { id: 10, category: 'A', titleAr: 'سباق المناطيد في السماء 3D', titleEn: '3D Hot Air Balloon Sky Race', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'balloon_race', accentHex: '#F97316', secondaryHex: '#06B6D4', bgHex: 0x17375e, icon: '🎈', taglineAr: 'ارفع منطادك الملون وسط السحب الثلاثية الأبعاد!', taglineEn: 'Lift your colorful hot air balloon through 3D clouds!' },

  // Category B (11–20): 3D Mystery, Luck & Discovery
  { id: 11, category: 'B', titleAr: 'صناديق المفاجآت والتبديل 3D', titleEn: '3D Mystery & Swap Boxes', sessionMode: 'teams', engineFamily: 'mystery', sceneVariant: 'swap_boxes', accentHex: '#F59E0B', secondaryHex: '#EC4899', bgHex: 0x201638, icon: '🎁', taglineAr: 'أجب لفتح صندوق 3D واختيار: احتفظ بالنقاط أم بدّل مع الفريق الآخر!', taglineEn: 'Answer to open a 3D box, then Keep Points or Swap with the rival!' },
  { id: 12, category: 'B', titleAr: 'كشف اللوحة المخفية بالبلاطات 3D', titleEn: '3D Tile Reveal Picture', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'tile_reveal', accentHex: '#0EA5E9', secondaryHex: '#F59E0B', bgHex: 0x10213a, icon: '🖼️', taglineAr: 'اقلب البلاطات الثلاثية الأبعاد بعد كل إجابة لتكشف الكنز المخفي!', taglineEn: 'Flip 3D tiles to reveal the hidden golden treasure beneath!' },
  { id: 13, category: 'B', titleAr: 'عجلة الحظ المزدوجة 3D', titleEn: '3D Double Spinner Wheel', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'double_wheel', accentHex: '#EC4899', secondaryHex: '#0EA5E9', bgHex: 0x1b1738, icon: '🎡', taglineAr: 'أجب ثم أدر العجلة المزدوجة للحصول على مضاعف النقاط!', taglineEn: 'Answer right then spin the 3D double wheel for multipliers!' },
  { id: 14, category: 'B', titleAr: 'بطاقات الكشط اللامعة 3D', titleEn: '3D Scratch-Off Cards', sessionMode: 'solo', engineFamily: 'mystery', sceneVariant: 'scratch_cards', accentHex: '#A855F7', secondaryHex: '#FBBF24', bgHex: 0x1f193d, icon: '🪙', taglineAr: 'أجب صح لاختيار بطاقة ذهبية وكشط غلافها ثلاثي الأبعاد!', taglineEn: 'Answer correctly to scratch off a gleaming 3D foil prize card!' },
  { id: 15, category: 'B', titleAr: 'الخزنة الرقمية السرية 3D', titleEn: '3D Safe Cracker Vault', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'safe_vault', accentHex: '#64748B', secondaryHex: '#F59E0B', bgHex: 0x121b2b, icon: '🔐', taglineAr: 'فك أقفال الخزنة الفولاذية عبر الإجابة عن ٣ أسئلة متتالية!', taglineEn: 'Crack the 3D steel vault locks with consecutive right answers!' },
  { id: 16, category: 'B', titleAr: 'البحث عن الكنز في الشبكة 3D', titleEn: '3D Treasure Grid Hunt', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'treasure_grid', accentHex: '#10B981', secondaryHex: '#F59E0B', bgHex: 0x102826, icon: '💎', taglineAr: 'اختر إحداثيات الصناديق على الجزيرة واستخرج الجواهر!', taglineEn: 'Search the 3D island grid to uncover buried gems!' },
  { id: 17, category: 'B', titleAr: 'شجرة التفاح الذهبية 3D', titleEn: '3D Golden Apple Tree', sessionMode: 'solo', engineFamily: 'mystery', sceneVariant: 'apple_tree', accentHex: '#22C55E', secondaryHex: '#EF4444', bgHex: 0x132b24, icon: '🍏', taglineAr: 'اقطف التفاحات المعلقة من الشجرة الثلاثية الأبعاد مع كل إجابة صحيحة!', taglineEn: 'Harvest glowing 3D apples from the tree with each correct answer!' },
  { id: 18, category: 'B', titleAr: 'أبواب القلعة الثلاثة 3D', titleEn: '3D Three Castle Doors', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'castle_doors', accentHex: '#8B5CF6', secondaryHex: '#F59E0B', bgHex: 0x1c1733, icon: '🚪', taglineAr: 'أجب لفتح أحد أبواب القلعة الثلاثية الأبعاد واكتشف الجائزة!', taglineEn: 'Answer to swing open one of the three 3D castle doors!' },
  { id: 19, category: 'B', titleAr: 'لوحة النرد والمغامرة 3D', titleEn: '3D Dice Board Adventure', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'dice_board', accentHex: '#0EA5E9', secondaryHex: '#F97316', bgHex: 0x132138, icon: '🎲', taglineAr: 'أجب ثم ارمِ النرد الثلاثي الأبعاد لتحريك القطعة على المسار!', taglineEn: 'Answer to roll the 3D die and advance along the board!' },
  { id: 20, category: 'B', titleAr: 'صندوق الرسائل والظروف 3D', titleEn: '3D Mystery Envelopes', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'envelopes', accentHex: '#EC4899', secondaryHex: '#06B6D4', bgHex: 0x22162f, icon: '✉️', taglineAr: 'اختر ظرفاً مختوماً بالشمع الأحمر واكشف المكافأة السرية!', taglineEn: 'Open wax-sealed 3D envelopes after each correct answer!' },

  // Category C (21–30): 3D Aiming, Reflex & Motion Action
  { id: 21, category: 'C', titleAr: 'فرقعة البالونات الطائرة 3D', titleEn: '3D Balloon Pop', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'balloon_pop', accentHex: '#EC4899', secondaryHex: '#0EA5E9', bgHex: 0x152542, icon: '🎈', taglineAr: 'انقر داخل المشهد 3D على البالون الذي يحمل الإجابة الصحيحة!', taglineEn: 'Click the floating 3D balloon carrying the right answer!' },
  { id: 22, category: 'C', titleAr: 'سلة التقاط النجوم والثمار 3D', titleEn: '3D Catch Basket', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'catch_basket', accentHex: '#F59E0B', secondaryHex: '#10B981', bgHex: 0x152238, icon: '🧺', taglineAr: 'حرّك السلة 3D لالتقاط الكرة الذهبية التي تحمل الإجابة الصحيحة!', taglineEn: 'Steer the 3D basket to catch the falling correct answer orb!' },
  { id: 23, category: 'C', titleAr: 'ظهور الأهداف السريعة 3D', titleEn: '3D Pop-Up Targets', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'popup_targets', accentHex: '#EF4444', secondaryHex: '#F59E0B', bgHex: 0x1f192f, icon: '🎪', taglineAr: 'صوّب على الهدف ثلاثي الأبعاد الصحيح فور ظهوره!', taglineEn: 'Hit the rising 3D target holding the correct answer!' },
  { id: 24, category: 'C', titleAr: 'لوحة السهام والهدف 3D', titleEn: '3D Dartboard Challenge', sessionMode: 'both', engineFamily: 'action', sceneVariant: 'dartboard', accentHex: '#EF4444', secondaryHex: '#10B981', bgHex: 0x14212e, icon: '🎯', taglineAr: 'اختر الإجابة الصحيحة وأطلق السهم نحو مركز لوحة الهدف 3D!', taglineEn: 'Pick the right answer to throw a 3D dart at the bullseye!' },
  { id: 25, category: 'C', titleAr: 'قاذف الكرات الملونة 3D', titleEn: '3D Bubble Launcher', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'bubble_launcher', accentHex: '#06B6D4', secondaryHex: '#A855F7', bgHex: 0x0e233b, icon: '🫧', taglineAr: 'أطلق المدفع نحو الفقاعة ثلاثية الأبعاد ذات الإجابة الصحيحة!', taglineEn: 'Fire the 3D launcher at the matching answer bubble!' },
  { id: 26, category: 'C', titleAr: 'صيد الأسماك في الحوض 3D', titleEn: '3D Aquarium Fishing', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'aquarium', accentHex: '#0284C7', secondaryHex: '#F97316', bgHex: 0x0a2942, icon: '🐠', taglineAr: 'اصطد السمكة الملونة التي تحمل الإجابة الصحيحة في الحوض 3D!', taglineEn: 'Catch the 3D fish swimming with the right answer!' },
  { id: 27, category: 'C', titleAr: 'قفز الضفدع على أوراق اللوتس 3D', titleEn: '3D Frog Lilypad Jump', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'frog_lilypad', accentHex: '#10B981', secondaryHex: '#06B6D4', bgHex: 0x0d2d29, icon: '🐸', taglineAr: 'ساعد الضفدع على القفز إلى ورقة اللوتس الصحيحة!', taglineEn: 'Hop the 3D frog onto the lilypad with the right answer!' },
  { id: 28, category: 'C', titleAr: 'توصيل مسار القطار 3D', titleEn: '3D Rail Track Builder', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'rail_track', accentHex: '#F59E0B', secondaryHex: '#0EA5E9', bgHex: 0x182638, icon: '🛤️', taglineAr: 'ثبّت قضبان السكة عبر الإجابة الصحيحة ليمر القطار!', taglineEn: 'Connect the 3D rail segments by choosing the right answer!' },
  { id: 29, category: 'C', titleAr: 'حماية الكوكب من النيازك 3D', titleEn: '3D Meteor Shield', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'meteor_shield', accentHex: '#6366F1', secondaryHex: '#F43F5E', bgHex: 0x090f26, icon: '☄️', taglineAr: 'فعّل الدرع الواقي بالإجابة الصحيحة لتفتيت النيزك قبل اصطدامه!', taglineEn: 'Power the 3D planetary shield to blast incoming meteors!' },
  { id: 30, category: 'C', titleAr: 'العدّاء والقفز فوق الحواجز 3D', titleEn: '3D Hurdle Runner', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'hurdle_runner', accentHex: '#F97316', secondaryHex: '#10B981', bgHex: 0x162436, icon: '🏃', taglineAr: 'اقفز فوق كل حاجز عبر اختيار الإجابة الصحيحة في الوقت المناسب!', taglineEn: 'Leap over 3D track hurdles with fast, accurate answers!' },

  // Category D (31–40): 3D Logic, Sorting, Building & Puzzles
  { id: 31, category: 'D', titleAr: 'إكس أو ثلاثية الأبعاد 3D', titleEn: '3D Tic-Tac-Toe', sessionMode: 'teams', engineFamily: 'strategy', sceneVariant: 'tictactoe', accentHex: '#0EA5E9', secondaryHex: '#EC4899', bgHex: 0x132036, icon: '❌', taglineAr: 'أجب صح لوضع قطعة X أو O على المنصة ثلاثية الأبعاد!', taglineEn: 'Answer right to claim a cell on the 3D Tic-Tac-Toe plinth!' },
  { id: 32, category: 'D', titleAr: 'توصيل الأربعة في العمود 3D', titleEn: '3D Connect Four', sessionMode: 'teams', engineFamily: 'strategy', sceneVariant: 'connect_four', accentHex: '#EF4444', secondaryHex: '#FACC15', bgHex: 0x121d38, icon: '🔴', taglineAr: 'أجب صح وأسقط قرصك الملون داخل الشبكة لتكوين ٤ على التوالي!', taglineEn: 'Answer correctly to drop a glowing 3D disc into any column!' },
  { id: 33, category: 'D', titleAr: 'بطاقات الذاكرة والمطابقة 3D', titleEn: '3D Flip Memory Cards', sessionMode: 'both', engineFamily: 'memory', sceneVariant: 'memory_cards', accentHex: '#8B5CF6', secondaryHex: '#10B981', bgHex: 0x191836, icon: '🃏', taglineAr: 'طابق بطاقة السؤال مع بطاقة الإجابة الصحيحة من بنك الأسئلة!', taglineEn: 'Flip 3D cards to pair each Question with its Correct Answer!' },
  { id: 34, category: 'D', titleAr: 'قطار الفرز والتصنيف 3D', titleEn: '3D Sorting Train', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'sorting_train', accentHex: '#10B981', secondaryHex: '#F59E0B', bgHex: 0x14292e, icon: '🚂', taglineAr: 'وجّه الصناديق نحو العربة الصحيحة بناءً على السؤال!', taglineEn: 'Sort cargo crates into the matching 3D train car!' },
  { id: 35, category: 'D', titleAr: 'الميزان الحسابي المتوازن 3D', titleEn: '3D Balance Scale', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'balance_scale', accentHex: '#F59E0B', secondaryHex: '#0EA5E9', bgHex: 0x1b2336, icon: '⚖️', taglineAr: 'حقق توازن كفّتي الميزان الذهبي باختيار الإجابة المكافئة!', taglineEn: 'Balance the brass 3D scale by picking the exact answer!' },
  { id: 36, category: 'D', titleAr: 'آلة المصنع السحرية 3D', titleEn: '3D Input-Output Factory', sessionMode: 'both', engineFamily: 'logic', sceneVariant: 'factory_machine', accentHex: '#6366F1', secondaryHex: '#F97316', bgHex: 0x1a1c33, icon: '🏭', taglineAr: 'أدخل السؤال في الآلة الذكية واختر الصندوق الخارج الصحيح!', taglineEn: 'Feed the prompt into the 3D machine and pick the right output!' },
  { id: 37, category: 'D', titleAr: 'بناء البرج المتصاعد 3D', titleEn: '3D Tower Stack', sessionMode: 'both', engineFamily: 'logic', sceneVariant: 'tower_stack', accentHex: '#0EA5E9', secondaryHex: '#F59E0B', bgHex: 0x112038, icon: '🗼', taglineAr: 'رصّ المكعبات اللامعة لأعلى مع كل إجابة صحيحة دون سقوط!', taglineEn: 'Stack glowing 3D blocks skyward with every right answer!' },
  { id: 38, category: 'D', titleAr: 'شبكة الكلمات والحروف 3D', titleEn: '3D Letter & Word Grid', sessionMode: 'solo', engineFamily: 'language', sceneVariant: 'word_grid', accentHex: '#14B8A6', secondaryHex: '#6366F1', bgHex: 0x10272d, icon: '🔡', taglineAr: 'كوّن الإجابة الصحيحة من مكعبات الحروف والأرقام ثلاثية الأبعاد!', taglineEn: 'Assemble the correct answer using 3D letter/number tiles!' },
  { id: 39, category: 'D', titleAr: 'ترتيب العربات والخطوات 3D', titleEn: '3D Sequence Builder', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'sequence_builder', accentHex: '#EC4899', secondaryHex: '#8B5CF6', bgHex: 0x1e1836, icon: '🪜', taglineAr: 'حدّد الخطوة التالية الصحيحة لربط العربات بالترتيب!', taglineEn: 'Select the right next block to complete the 3D sequence!' },
  { id: 40, category: 'D', titleAr: 'توصيل الأعمدة المتقابلة 3D', titleEn: '3D Match Connectors', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'match_connectors', accentHex: '#0EA5E9', secondaryHex: '#10B981', bgHex: 0x102438, icon: '🔗', taglineAr: 'صل بين عمود السؤال وعمود الإجابة الصحيحة بشعاع مضيء 3D!', taglineEn: 'Link each Question pillar to its Answer pillar with 3D beams!' },

  // Category E (41–50): 3D Game Shows, Quizzes & Challenges
  { id: 41, category: 'E', titleAr: 'سلم المليون والنجوم 3D', titleEn: '3D Star Ladder Quiz', sessionMode: 'both', engineFamily: 'show_adventure', sceneVariant: 'star_ladder', accentHex: '#F59E0B', secondaryHex: '#6366F1', bgHex: 0x111838, icon: '🌟', taglineAr: 'ارتقِ درجات المسرح الضوئي نحو الجائزة الكبرى!', taglineEn: 'Climb the glowing 3D game-show ladder to the grand prize!' },
  { id: 42, category: 'E', titleAr: 'لوحة الإجابات المتعددة 3D', titleEn: '3D Multi-Answer Board', sessionMode: 'teams', engineFamily: 'strategy', sceneVariant: 'multi_board', accentHex: '#0EA5E9', secondaryHex: '#F59E0B', bgHex: 0x121d38, icon: '📋', taglineAr: 'أجب عن بطاقات اللوحة المتقلبة لرفع رصيد فريقك!', taglineEn: 'Flip 3D answer tiles on the studio board to score for your team!' },
  { id: 43, category: 'E', titleAr: 'لوحة الفئات والنقاط 3D', titleEn: '3D Category Points Board', sessionMode: 'teams', engineFamily: 'strategy', sceneVariant: 'jeopardy_board', accentHex: '#6366F1', secondaryHex: '#FBBF24', bgHex: 0x15183a, icon: '💠', taglineAr: 'اختر قيمة النقاط على لوحة العرض واكسبها لفريقك!', taglineEn: 'Pick a point value tile on the 3D Jeopardy board and win it!' },
  { id: 44, category: 'E', titleAr: 'القنبلة الموقوتة السريعة 3D', titleEn: '3D Hot Timer Pass', sessionMode: 'teams', engineFamily: 'show_adventure', sceneVariant: 'hot_timer', accentHex: '#EF4444', secondaryHex: '#F59E0B', bgHex: 0x291522, icon: '⏱️', taglineAr: 'أجب بسرعة قبل انتهاء المؤقت ومرّر الكرة المضيئة للفريق التالي!', taglineEn: 'Answer fast before the 3D timer pops and pass to the other team!' },
  { id: 45, category: 'E', titleAr: 'اكتشف العنصر المختلف 3D', titleEn: '3D Odd One Out', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'odd_one_out', accentHex: '#EC4899', secondaryHex: '#0EA5E9', bgHex: 0x1e1632, icon: '🔍', taglineAr: 'حدّد الكتلة التي لا تتوافق أو الإجابة الصحيحة بين المكعبات 3D!', taglineEn: 'Spot the matching or odd-one-out 3D block on the turntable!' },
  { id: 46, category: 'E', titleAr: 'صائد الأخطاء الذكي 3D', titleEn: '3D Bug Hunter', sessionMode: 'both', engineFamily: 'logic', sceneVariant: 'bug_hunter', accentHex: '#10B981', secondaryHex: '#EF4444', bgHex: 0x102724, icon: '🐞', taglineAr: 'اصطد الإجابة الصحيحة وتجنب الخيارات المضللة في الساحة!', taglineEn: 'Spot the correct crystal and squash the wrong distractors!' },
  { id: 47, category: 'E', titleAr: 'تحدي الستين ثانية الخاطف 3D', titleEn: '3D 60-Second Sprint', sessionMode: 'solo', engineFamily: 'show_adventure', sceneVariant: 'sprint_60', accentHex: '#F97316', secondaryHex: '#0EA5E9', bgHex: 0x24192b, icon: '⚡', taglineAr: 'أجب عن أكبر عدد من أسئلتك خلال ٦٠ ثانية في استوديو 3D!', taglineEn: 'Answer as many custom questions as possible in 60 seconds!' },
  { id: 48, category: 'E', titleAr: 'الهرم الإقصائي 3D', titleEn: '3D Elimination Pyramid', sessionMode: 'teams', engineFamily: 'strategy', sceneVariant: 'pyramid', accentHex: '#D97706', secondaryHex: '#0EA5E9', bgHex: 0x241e18, icon: '🔺', taglineAr: 'تسلّق طبقات الهرم الذهبي مع فريقك حتى القمة!', taglineEn: 'Ascend the 3D golden pyramid tiers to reach the apex!' },
  { id: 49, category: 'E', titleAr: 'إكمال النصف المفقود 3D', titleEn: '3D Complete the Half', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'complete_half', accentHex: '#8B5CF6', secondaryHex: '#10B981', bgHex: 0x181736, icon: '🌓', taglineAr: 'وصل النصف المكمّل للبطاقة الثلاثية الأبعاد ليكتمل الشكل!', taglineEn: 'Snap the missing 3D half together by choosing the right answer!' },
  { id: 50, category: 'E', titleAr: 'بطولة الكأس الذهبي 3D', titleEn: '3D Championship Bracket', sessionMode: 'teams', engineFamily: 'strategy', sceneVariant: 'bracket', accentHex: '#EAB308', secondaryHex: '#3B82F6', bgHex: 0x151e36, icon: '🏆', taglineAr: 'تقدّم عبر جولات التصفيات لرفع الكأس الذهبي الثلاثي الأبعاد!', taglineEn: 'Win knockout rounds to lift the 3D Championship Trophy!' },

  // Category F (51–60): 3D Classroom & School Adventures
  { id: 51, category: 'F', titleAr: 'حقيبة المدرسة السحرية 3D', titleEn: '3D Magic Schoolbag', sessionMode: 'solo', engineFamily: 'show_adventure', sceneVariant: 'schoolbag', accentHex: '#0EA5E9', secondaryHex: '#F59E0B', bgHex: 0x13243b, icon: '🎒', taglineAr: 'افتح الحقيبة الثلاثية الأبعاد وأخرج الكتب الذهبية بكل إجابة!', taglineEn: 'Collect floating 3D books and stars inside the magic schoolbag!' },
  { id: 52, category: 'F', titleAr: 'مخبز الكعك والحلويات 3D', titleEn: '3D Cupcake Bakery', sessionMode: 'solo', engineFamily: 'show_adventure', sceneVariant: 'bakery', accentHex: '#EC4899', secondaryHex: '#FBBF24', bgHex: 0x2b1829, icon: '🧁', taglineAr: 'حضّر طلبات الكعك ثلاثية الأبعاد بإجاباتك الصحيحة!', taglineEn: 'Bake and frost colorful 3D cupcakes for every right answer!' },
  { id: 53, category: 'F', titleAr: 'متجر الألعاب والعملات 3D', titleEn: '3D Toy Shop & Coins', sessionMode: 'solo', engineFamily: 'show_adventure', sceneVariant: 'toy_shop', accentHex: '#F59E0B', secondaryHex: '#10B981', bgHex: 0x211d36, icon: '🧸', taglineAr: 'اكسب العملات الذهبية اللامعة واشترِ ألعابك المفضلة 3D!', taglineEn: 'Earn spinning 3D gold coins to unlock toy shop prizes!' },
  { id: 54, category: 'F', titleAr: 'مختبر الكيمياء والفقاعات 3D', titleEn: '3D Bubble Lab', sessionMode: 'both', engineFamily: 'action', sceneVariant: 'chem_lab', accentHex: '#10B981', secondaryHex: '#8B5CF6', bgHex: 0x0e2430, icon: '🧪', taglineAr: 'اختر القارورة الكيميائية الصحيحة لإطلاق فقاعات قوس قزح!', taglineEn: 'Pick the right glowing 3D beaker to trigger colorful bubbles!' },
  { id: 55, category: 'F', titleAr: 'حديقة الحيوانات التفاعلية 3D', titleEn: '3D Zoo Explorer', sessionMode: 'solo', engineFamily: 'show_adventure', sceneVariant: 'zoo', accentHex: '#22C55E', secondaryHex: '#F59E0B', bgHex: 0x132b20, icon: '🦁', taglineAr: 'افتح أقفاص حديقة الحيوانات وأسعد الحيوانات بالإجابات الصحيحة!', taglineEn: 'Visit happy 3D animals around the safari park as you answer!' },
  { id: 56, category: 'F', titleAr: 'مزرعة الحصاد والثمار 3D', titleEn: '3D Harvest Farm', sessionMode: 'solo', engineFamily: 'show_adventure', sceneVariant: 'farm', accentHex: '#84CC16', secondaryHex: '#F97316', bgHex: 0x182b18, icon: '🚜', taglineAr: 'احصد المحاصيل الذهبية بالجرار ثلاثي الأبعاد!', taglineEn: 'Drive the 3D tractor and harvest crops with right answers!' },
  { id: 57, category: 'F', titleAr: 'قلعة الفرسان والدرع 3D', titleEn: '3D Knight Shield Quest', sessionMode: 'both', engineFamily: 'show_adventure', sceneVariant: 'knight', accentHex: '#6366F1', secondaryHex: '#F59E0B', bgHex: 0x1b1933, icon: '🛡️', taglineAr: 'ارفع الدرع الفولاذي وتجاوز بوابات القلعة بنجاح!', taglineEn: 'Raise the 3D knight shield and conquer castle challenges!' },
  { id: 58, category: 'F', titleAr: 'غواصة أعماق المحيط 3D', titleEn: '3D Deep Ocean Submarine', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'submarine', accentHex: '#0284C7', secondaryHex: '#FACC15', bgHex: 0x081e36, icon: '🤿', taglineAr: 'وجّه الغواصة نحو لؤلؤة الإجابة الصحيحة في قاع البحر 3D!', taglineEn: 'Steer the 3D submarine toward the pearl with the right answer!' },
  { id: 59, category: 'F', titleAr: 'قطار مدينة الملاهي 3D', titleEn: '3D Amusement Coaster', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'coaster', accentHex: '#EC4899', secondaryHex: '#06B6D4', bgHex: 0x1a1738, icon: '🎢', taglineAr: 'انطلق بعربة الملاهي على المسار الحلزوني المضيء!', taglineEn: 'Ride the glowing 3D roller coaster faster with right answers!' },
  { id: 60, category: 'F', titleAr: 'مرصد النجوم والكواكب 3D', titleEn: '3D Star Observatory', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'observatory', accentHex: '#8B5CF6', secondaryHex: '#38BDF8', bgHex: 0x0a1029, icon: '🔭', taglineAr: 'وجّه التلسكوب نحو الكوكب الذي يحمل الإجابة الصحيحة!', taglineEn: 'Aim the 3D observatory telescope at the matching planet!' },

  // Category G (61–70): 3D Memory, Focus & Visual Perception
  { id: 61, category: 'G', titleAr: 'تتبع الكوب المخفي 3D', titleEn: '3D Shell Shuffle', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'shell_shuffle', accentHex: '#F59E0B', secondaryHex: '#EC4899', bgHex: 0x1e1836, icon: '🥤', taglineAr: 'أجب ثم راقب الأكواب الثلاثة أثناء تبادل أماكنها واعثر على الجوهرة!', taglineEn: 'Answer right, watch the 3D cups shuffle, and spot the hidden gem!' },
  { id: 62, category: 'G', titleAr: 'مرآة التناظر والانعكاس 3D', titleEn: '3D Symmetry Mirror', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'symmetry_mirror', accentHex: '#06B6D4', secondaryHex: '#A855F7', bgHex: 0x112136, icon: '🪞', taglineAr: 'اختر الانعكاس المطابق في المرآة الثلاثية الأبعاد!', taglineEn: 'Match the reflected 3D crystal across the symmetry mirror!' },
  { id: 63, category: 'G', titleAr: 'تكرار النمط الضوئي 3D', titleEn: '3D Simon Light Sequence', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'simon_pads', accentHex: '#10B981', secondaryHex: '#EF4444', bgHex: 0x131b2e, icon: '🎛️', taglineAr: 'أجب ثم كرر وميض الأزرار الثلاثية الأبعاد بالترتيب!', taglineEn: 'Answer and repeat the glowing 3D Simon pad light sequence!' },
  { id: 64, category: 'G', titleAr: 'عدسة التكبير والكشف 3D', titleEn: '3D Magnifier Lens', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'magnifier', accentHex: '#0EA5E9', secondaryHex: '#F59E0B', bgHex: 0x122238, icon: '🔎', taglineAr: 'اكشف الخيار المختبئ بالعدسة السحرية واختر الإجابة الصحيحة!', taglineEn: 'Inspect the 3D glyphs through the magnifier and pick the match!' },
  { id: 65, category: 'G', titleAr: 'تذكر ترتيب المكعبات 3D', titleEn: '3D Cube Memory', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'cube_memory', accentHex: '#8B5CF6', secondaryHex: '#14B8A6', bgHex: 0x181a38, icon: '🧊', taglineAr: 'أجب واحفظ ترتيب الألوان والمكعبات الثلاثية الأبعاد!', taglineEn: 'Memorize and match the glowing 3D cube stack order!' },
  { id: 66, category: 'G', titleAr: 'المتاهة ثلاثية الأبعاد 3D', titleEn: '3D Maze Runner', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'maze', accentHex: '#10B981', secondaryHex: '#F59E0B', bgHex: 0x11242b, icon: '🌀', taglineAr: 'اعبر جدران المتاهة 3D باختيار الإجابات الصحيحة للوصول للمخرج!', taglineEn: 'Navigate the 3D maze corridors to the golden exit!' },
  { id: 67, category: 'G', titleAr: 'التقاط الصورة المتطابقة 3D', titleEn: '3D Twin Finder', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'twin_finder', accentHex: '#EC4899', secondaryHex: '#0EA5E9', bgHex: 0x1f1733, icon: '👯', taglineAr: 'اعثر على البلاطة التوأم للإجابة الصحيحة بأسرع وقت!', taglineEn: 'Spot the matching twin 3D token in the rotating tray!' },
  { id: 68, category: 'G', titleAr: 'الذاكرة الصوتية والنغمية 3D', titleEn: '3D Sound Pair Match', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'sound_match', accentHex: '#6366F1', secondaryHex: '#EC4899', bgHex: 0x161938, icon: '🎵', taglineAr: 'استمع للنغمات وطابق مكعبات الإجابة الثلاثية الأبعاد!', taglineEn: 'Pair musical 3D chime blocks with Question Bank answers!' },
  { id: 69, category: 'G', titleAr: 'إعادة ترتيب الكتل المقلوبة 3D', titleEn: '3D Tile Unscrambler', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'tile_unscramble', accentHex: '#F97316', secondaryHex: '#0EA5E9', bgHex: 0x1d1c36, icon: '🔀', taglineAr: 'أعد تدوير الكتل المقلوبة لتظهر الإجابة الصحيحة!', taglineEn: 'Flip scrambled 3D blocks upright to reveal the right answer!' },
  { id: 70, category: 'G', titleAr: 'تركيز الليزر على الهدف 3D', titleEn: '3D Laser Target Lock', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'laser_lock', accentHex: '#EF4444', secondaryHex: '#06B6D4', bgHex: 0x0d1528, icon: '🚨', taglineAr: 'وجّه شعاع الليزر الدقيق على المنشور الصحيح!', taglineEn: 'Lock the 3D laser beam onto the correct target prism!' },

  // Category H (71–80): 3D Math, Patterns & Building Blocks
  { id: 71, category: 'H', titleAr: 'أبراج المكعبات الحسابية 3D', titleEn: '3D Number Block Towers', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'number_towers', accentHex: '#6366F1', secondaryHex: '#10B981', bgHex: 0x131d38, icon: '🏢', taglineAr: 'شيّد أبراج المكعبات المتعددة بإجاباتك الدقيقة!', taglineEn: 'Build colorful 3D number block towers with every answer!' },
  { id: 72, category: 'H', titleAr: 'قطار الأرقام والقفز 3D', titleEn: '3D Skip-Count Train', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'skip_train', accentHex: '#0EA5E9', secondaryHex: '#F59E0B', bgHex: 0x132438, icon: '🚃', taglineAr: 'ركّب عربة القفز الصحيحة لإكمال القطار المتسلسل!', taglineEn: 'Attach the right skip-count car to the 3D locomotive!' },
  { id: 73, category: 'H', titleAr: 'خزنة الأشكال الهندسية 3D', titleEn: '3D Shape Vault', sessionMode: 'solo', engineFamily: 'mystery', sceneVariant: 'shape_vault', accentHex: '#8B5CF6', secondaryHex: '#F59E0B', bgHex: 0x191836, icon: '💠', taglineAr: 'أدر قفل الأشكال ثلاثية الأبعاد بفتح الأسئلة!', taglineEn: 'Unlock geometric 3D chambers by solving questions!' },
  { id: 74, category: 'H', titleAr: 'مصفوفة الكنز والمربعات 3D', titleEn: '3D Array Treasure Matrix', sessionMode: 'solo', engineFamily: 'strategy', sceneVariant: 'array_matrix', accentHex: '#10B981', secondaryHex: '#F59E0B', bgHex: 0x102728, icon: '🧮', taglineAr: 'افتح خلايا المصفوفة الذهبية 3D بتحديد الإجابة الصحيحة!', taglineEn: 'Illuminate cells of the 3D treasure matrix with right answers!' },
  { id: 75, category: 'H', titleAr: 'سلم الصعود والنزول 3D', titleEn: '3D Snakes & Ladders 3D', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'snakes_ladders', accentHex: '#22C55E', secondaryHex: '#F59E0B', bgHex: 0x132924, icon: '🪜', taglineAr: 'أجب لرمي النرد 3D وتسلق السلالم نحو المربع الذهبي!', taglineEn: 'Answer to roll the 3D die and climb ladders to the top!' },
  { id: 76, category: 'H', titleAr: 'آلة الجمع والطرح بالأنابيب 3D', titleEn: '3D Pipe Counter', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'pipe_counter', accentHex: '#06B6D4', secondaryHex: '#F97316', bgHex: 0x0f2536, icon: '🧪', taglineAr: 'مرّر الكرات المضيئة عبر الأنابيب الشفافة باختيار الجواب الصحيح!', taglineEn: 'Drop glowing 3D spheres through the right glass pipe!' },
  { id: 77, category: 'H', titleAr: 'جسر الكسور والقطع 3D', titleEn: '3D Fraction Blocks Bridge', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'fraction_bridge', accentHex: '#EC4899', secondaryHex: '#F59E0B', bgHex: 0x201836, icon: '🧱', taglineAr: 'أكمل قطع الجسر المتناغمة بالإجابات الصحيحة!', taglineEn: 'Complete the 3D block bridge span with accurate answers!' },
  { id: 78, category: 'H', titleAr: 'منافسة الحساب الذهني السريع 3D', titleEn: '3D Mental Math Duel', sessionMode: 'teams', engineFamily: 'race_duel', sceneVariant: 'mental_duel', accentHex: '#EF4444', secondaryHex: '#0EA5E9', bgHex: 0x181c36, icon: '⚔️', taglineAr: 'مواجهة سريعة بين فريقين في الساحة ثلاثية الأبعاد!', taglineEn: 'Fast-paced 2-team 3D podium showdown!' },
  { id: 79, category: 'H', titleAr: 'مكعبات الألغاز المتداخلة 3D', titleEn: '3D Puzzle Cube Fit', sessionMode: 'solo', engineFamily: 'logic', sceneVariant: 'puzzle_cube', accentHex: '#8B5CF6', secondaryHex: '#06B6D4', bgHex: 0x171b38, icon: '🧊', taglineAr: 'ثبّت قطعة اللغز داخل المكعب الكبير 3D!', taglineEn: 'Snap the missing 3D puzzle piece cleanly into the cube!' },
  { id: 80, category: 'H', titleAr: 'سباق الساعات والعقارب 3D', titleEn: '3D Clock Race', sessionMode: 'both', engineFamily: 'race_duel', sceneVariant: 'clock_race', accentHex: '#F59E0B', secondaryHex: '#0EA5E9', bgHex: 0x172136, icon: '🕰️', taglineAr: 'تغلّب على عقرب الساعة الدوارة ثلاثية الأبعاد بأسرع إجابة!', taglineEn: 'Beat the rotating 3D golden clock hands with fast answers!' },

  // Category I (81–90): 3D Language, Letters, Words & Storytelling
  { id: 81, category: 'I', titleAr: 'مكعبات الحروف المغناطيسية 3D', titleEn: '3D Letter Cubes', sessionMode: 'solo', engineFamily: 'language', sceneVariant: 'letter_cubes', accentHex: '#14B8A6', secondaryHex: '#0EA5E9', bgHex: 0x10272d, icon: '🔤', taglineAr: 'اضغط مكعبات الحروف والأرقام ثلاثية الأبعاد لتركيب الإجابة!', taglineEn: 'Click 3D magnetic letter/digit cubes to spell the right answer!' },
  { id: 82, category: 'I', titleAr: 'قطار الكلمات والمقاطع 3D', titleEn: '3D Syllable Train', sessionMode: 'solo', engineFamily: 'language', sceneVariant: 'syllable_train', accentHex: '#0EA5E9', secondaryHex: '#EC4899', bgHex: 0x132238, icon: '🚆', taglineAr: 'رتّب مقاطع الكلمة أو الجواب على عربات القطار 3D!', taglineEn: 'Load word segments onto the 3D syllable train cars!' },
  { id: 83, category: 'I', titleAr: 'مسرح المشاهد والحوار 3D', titleEn: '3D Scene & Dialogue Stage', sessionMode: 'both', engineFamily: 'show_adventure', sceneVariant: 'theatre_stage', accentHex: '#EC4899', secondaryHex: '#F59E0B', bgHex: 0x29152c, icon: '🎭', taglineAr: 'أكمل مشهد المسرح المضيء 3D باختيار الجملة أو الجواب الصحيح!', taglineEn: 'Complete the spotlighted 3D stage scene with the right answer!' },
  { id: 84, category: 'I', titleAr: 'صندوق الكلمات المتساقطة 3D', titleEn: '3D Falling Word Catch', sessionMode: 'solo', engineFamily: 'action', sceneVariant: 'falling_words', accentHex: '#10B981', secondaryHex: '#6366F1', bgHex: 0x112433, icon: '📥', taglineAr: 'وجّه الصندوق السحري لالتقاط الكتلة الهابطة الصحيحة!', taglineEn: 'Catch the falling 3D word block that answers the prompt!' },
  { id: 85, category: 'I', titleAr: 'عجلة الحروف والأصوات 3D', titleEn: '3D Phonics & Letter Wheel', sessionMode: 'solo', engineFamily: 'language', sceneVariant: 'phonics_wheel', accentHex: '#8B5CF6', secondaryHex: '#F59E0B', bgHex: 0x1c1738, icon: '🎡', taglineAr: 'أدر العجلة واختر الحرف أو الجواب المطابق!', taglineEn: 'Spin the 3D phonics ring and assemble the matching answer!' },
  { id: 86, category: 'I', titleAr: 'بناء الجملة بالكتل 3D', titleEn: '3D Sentence Blocks', sessionMode: 'solo', engineFamily: 'language', sceneVariant: 'sentence_blocks', accentHex: '#0284C7', secondaryHex: '#10B981', bgHex: 0x102238, icon: '🧱', taglineAr: 'كوّن الإجابة بترتيب الكتل ثلاثية الأبعاد على المنصة!', taglineEn: 'Assemble the answer cleanly on the 3D wooden sentence tray!' },
  { id: 87, category: 'I', titleAr: 'سوق الكلمات المتشابهة 3D', titleEn: '3D Word Market', sessionMode: 'solo', engineFamily: 'language', sceneVariant: 'word_market', accentHex: '#F59E0B', secondaryHex: '#10B981', bgHex: 0x241f18, icon: '🏪', taglineAr: 'اشترِ السلة الصحيحة من متجر الكلمات ثلاثي الأبعاد!', taglineEn: 'Pick the matching answer crate at the colorful 3D Word Market!' },
  { id: 88, category: 'I', titleAr: 'رحلة القصة المصورة 3D', titleEn: '3D Story Path', sessionMode: 'solo', engineFamily: 'show_adventure', sceneVariant: 'story_path', accentHex: '#6366F1', secondaryHex: '#EC4899', bgHex: 0x181736, icon: '📖', taglineAr: 'تقدّم عبر محطات القصة الثلاثية الأبعاد مع كل إجابة!', taglineEn: 'Travel along the 3D storybook path chapter by chapter!' },
  { id: 89, category: 'I', titleAr: 'مبارزة الإملاء والتهجئة 3D', titleEn: '3D Spelling Showdown', sessionMode: 'teams', engineFamily: 'language', sceneVariant: 'spelling_duel', accentHex: '#EF4444', secondaryHex: '#0EA5E9', bgHex: 0x1e1836, icon: '✍️', taglineAr: 'منافسة تهجئة بين فريقين على مكعبات 3D الذهبية!', taglineEn: '2-Team spelling showdown using 3D letter & digit cubes!' },
  { id: 90, category: 'I', titleAr: 'لوحة البطاقات الناطقة 3D', titleEn: '3D Talking Flash Deck', sessionMode: 'solo', engineFamily: 'memory', sceneVariant: 'flash_deck', accentHex: '#14B8A6', secondaryHex: '#F59E0B', bgHex: 0x10272c, icon: '🗣️', taglineAr: 'اقلب البطاقة ثلاثية الأبعاد وتدرّب على التذكر السريع!', taglineEn: 'Flip 3D talking flash cards and test instant recall!' },

  // Category J (91–100): 3D Grand Finales, Co-op & Celebrations
  { id: 91, category: 'J', titleAr: 'تحدي الفريقين الكبير 3D', titleEn: '3D Two-Team Grand Clash', sessionMode: 'teams', engineFamily: 'race_duel', sceneVariant: 'grand_clash', accentHex: '#EF4444', secondaryHex: '#0EA5E9', bgHex: 0x161936, icon: '🏟️', taglineAr: 'المواجهة الكبرى في الاستاد الثلاثي الأبعاد بين الفريقين!', taglineEn: 'The ultimate 3D stadium clash between Team A & Team B!' },
  { id: 92, category: 'J', titleAr: 'مهمة إنقاذ الكنز الجماعية 3D', titleEn: '3D Team Treasure Rescue', sessionMode: 'teams', engineFamily: 'show_adventure', sceneVariant: 'treasure_rescue', accentHex: '#F59E0B', secondaryHex: '#10B981', bgHex: 0x14262b, icon: '🛟', taglineAr: 'تعاونوا معاً لفك سلاسل صندوق الكنز 3D وإنقاذ الجواهر!', taglineEn: 'Cooperate across rounds to unlock the chained 3D treasure!' },
  { id: 93, category: 'J', titleAr: 'عجلة النجوم والتحديات الكبرى 3D', titleEn: '3D Mega Star Wheel', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'mega_wheel', accentHex: '#EC4899', secondaryHex: '#FBBF24', bgHex: 0x1f1636, icon: '🌟', taglineAr: 'أدر عجلة النجوم العملاقة 3D واحصد الجوائز الكبرى!', taglineEn: 'Spin the giant 3D star wheel for mega bonus points!' },
  { id: 94, category: 'J', titleAr: 'صعود منصة التتويج 3D', titleEn: '3D Podium Climb', sessionMode: 'teams', engineFamily: 'race_duel', sceneVariant: 'podium_climb', accentHex: '#F59E0B', secondaryHex: '#6366F1', bgHex: 0x161a36, icon: '🥇', taglineAr: 'اصعد درجات منصة التتويج الذهبية 3D مع فريقك!', taglineEn: 'Climb to the #1 gold tier of the 3D victory podium!' },
  { id: 95, category: 'J', titleAr: 'مهرجان البالونات والنجوم 3D', titleEn: '3D Celebration Popper', sessionMode: 'both', engineFamily: 'action', sceneVariant: 'celebration_pop', accentHex: '#EC4899', secondaryHex: '#10B981', bgHex: 0x1b1838, icon: '🎉', taglineAr: 'فجّر بالونات الاحتفال الصحيحة واملأ السماء بالكونفيتي 3D!', taglineEn: 'Pop festive 3D balloons carrying right answers for confetti!' },
  { id: 96, category: 'J', titleAr: 'سباق التتابع بين الصفوف 3D', titleEn: '3D Relay Challenge', sessionMode: 'teams', engineFamily: 'race_duel', sceneVariant: 'relay', accentHex: '#10B981', secondaryHex: '#F97316', bgHex: 0x11272a, icon: '🎽', taglineAr: 'سلّم الشعلة الذهبية من لاعب لآخر عبر الإجابات المتتالية!', taglineEn: 'Pass the glowing 3D relay baton with each team answer!' },
  { id: 97, category: 'J', titleAr: 'الكنز الأخير في الجزيرة 3D', titleEn: '3D Final Island Quest', sessionMode: 'both', engineFamily: 'mystery', sceneVariant: 'island_quest', accentHex: '#06B6D4', secondaryHex: '#F59E0B', bgHex: 0x0f2736, icon: '🏝️', taglineAr: 'اعبر الجزر الثلاثية الأبعاد وصولاً إلى الصندوق الأخير!', taglineEn: 'Sail across 3D island checkpoints to the final treasure!' },
  { id: 98, category: 'J', titleAr: 'تحدي الأبطال الثنائي 3D', titleEn: '3D Champion Duet', sessionMode: 'teams', engineFamily: 'race_duel', sceneVariant: 'champion_duet', accentHex: '#8B5CF6', secondaryHex: '#EC4899', bgHex: 0x1c1736, icon: '🤝', taglineAr: 'تحدٍ ثنائي متناغم يحصد فيه البطلان النقاط معاً!', taglineEn: 'Synchronized 2-team duel building double star power!' },
  { id: 99, category: 'J', titleAr: 'موسوعة التحدي السريع 3D', titleEn: '3D Rapid-Fire Finale', sessionMode: 'solo', engineFamily: 'show_adventure', sceneVariant: 'rapid_finale', accentHex: '#EF4444', secondaryHex: '#F59E0B', bgHex: 0x261529, icon: '🔥', taglineAr: 'جولة ختامية خاطفة تختبر سرعة استرجاع جميع أسئلتك!', taglineEn: 'High-speed 3D finale blasting through your Question Bank!' },
  { id: 100, category: 'J', titleAr: 'حفل التتويج والوسام الذهبي 3D', titleEn: '3D Golden Trophy Gala', sessionMode: 'both', engineFamily: 'show_adventure', sceneVariant: 'trophy_gala', accentHex: '#F59E0B', secondaryHex: '#EC4899', bgHex: 0x1d1736, icon: '👑', taglineAr: 'اختتم الحصة برفع الكأس الذهبي وإشعال الألعاب النارية 3D!', taglineEn: 'Crown the class champions under 3D golden fireworks!' },
];
