import React from 'react';
import { Language } from '../../i18n';
import { BackgroundLayout, GeometryToolState, ManipulativeElement } from '../../types/whiteboard';
import { NumeralMode } from '../../utils/numerals';
import {
  Base10InteractiveTool,
  CoordinatePlotTool,
  FractionCompareTool,
  GeometryQuickStrip,
  MathCardsStudioTool,
  MeasurementClockMoneyTool,
  NumberLineInteractiveTool,
  PlaceValueInteractiveTool,
  Solids3DNetTool,
  SorobanInteractiveTool,
  TenFramesInteractiveTool,
} from './MathLibraryTools';
import {
  AlgebraBalanceTool,
  FactorsMultiplesTool,
  FunctionMachineTool,
  GeoboardTool,
  ProbabilityLabTool,
  StatisticsChartsTool,
} from './MathExtendedLabs';
import { Geometry2DLabTool, TrianglesAnglesExplorerTool } from './GeometryLabsSuite';
import { CountingCompareStudioTool, FairSharingDivisionTool } from './MathPrimaryEarlyLabs';
import {
  FractionDecimalOpsLabTool,
  IntegersRationalLabTool,
  RatioProportionPercentLabTool,
} from './MathUpperPrimaryLabs';
import {
  AlgebraFactoringCartesianLabTool,
  AnalyticGeometryLabTool,
  BasicTrigLabTool,
  EquationsInequalitiesSolverTool,
  ExponentsRadicalsLabTool,
  NumberSetsIntervalsLabTool,
  RelationsVariationLabTool,
} from './MathPrepLabs';
import {
  CombinatoricsBinomialProbLabTool,
  ComplexNumbersArgandLabTool,
  MatricesDeterminantsLabTool,
  SecondaryAdvFunctionsLPLabTool,
  SecondaryTrigLabTool,
  SequencesSeriesLabTool,
} from './MathSecondaryAlgebraLab';
import {
  DifferentialCalculusLabTool,
  DynamicsMechanicsLabTool,
  IntegralCalculusLabTool,
  SecondaryStatisticsLabTool,
  Vectors3DGeometryLabTool,
} from './MathSecondaryCalcMechStatsLab';

export type MathStageId = 'all' | 'kg_early' | 'upper_primary' | 'prep' | 'secondary';
export type MathTopicId =
  | 'all'
  | 'numbers'
  | 'fractions_ratios'
  | 'algebra_funcs'
  | 'geometry_measure'
  | 'trig_analytic'
  | 'calculus'
  | 'stats_mech';

export interface MathCurriculumToolMeta {
  id: string;
  stage: Exclude<MathStageId, 'all'>;
  stages?: Array<Exclude<MathStageId, 'all'>>;
  topic: Exclude<MathTopicId, 'all'>;
  icon: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  accent: string;
  badgeAr?: string;
  badgeEn?: string;
  defaultWidth?: number;
  defaultHeight?: number;
}

export const MATH_STAGE_FILTERS: Array<{ id: MathStageId; ar: string; en: string }> = [
  { id: 'all', ar: 'جميع المراحل', en: 'All Grades' },
  { id: 'kg_early', ar: 'KG والابتدائي المبكر', en: 'KG & Early Primary' },
  { id: 'upper_primary', ar: 'الابتدائي الأعلى', en: 'Upper Primary' },
  { id: 'prep', ar: 'المرحلة الإعدادية', en: 'Preparatory (Middle)' },
  { id: 'secondary', ar: 'المرحلة الثانوية', en: 'Secondary (High)' },
];

export const MATH_TOPIC_FILTERS: Array<{ id: MathTopicId; ar: string; en: string }> = [
  { id: 'all', ar: 'كل المواضيع', en: 'All Topics' },
  { id: 'numbers', ar: 'الأعداد والعمليات', en: 'Numbers & Ops' },
  { id: 'fractions_ratios', ar: 'الكسور والنسب', en: 'Fractions & Ratios' },
  { id: 'algebra_funcs', ar: 'الجبر والدوال', en: 'Algebra & Functions' },
  { id: 'geometry_measure', ar: 'الهندسة والقياس', en: 'Geometry & Measure' },
  { id: 'trig_analytic', ar: 'المثلثات والتحليلية', en: 'Trig & Analytic' },
  { id: 'calculus', ar: 'التفاضل والتكامل', en: 'Calculus' },
  { id: 'stats_mech', ar: 'الإحصاء والميكانيكا', en: 'Stats & Mechanics' },
];

export const MATH_CURRICULUM_TOOLS: MathCurriculumToolMeta[] = [
  // === 1. KG & Early Primary ===
  {
    id: 'math-counting-compare',
    stage: 'kg_early',
    topic: 'numbers',
    icon: '🍎',
    titleAr: 'العدّ والمقارنة (< = >) والترتيب',
    titleEn: 'Counting, Compare & Ordering',
    descAr: 'العد البصري بالعناصر، ميزان المقارنة (< = >)، والترتيب التصاعدي والتنازلي التفاعلي',
    descEn: 'Visual subitizing, interactive comparison scale (< = >) & ascending/descending sort',
    accent: 'from-sky-50 to-emerald-50 dark:from-sky-950/40 dark:to-emerald-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'KG – أولى',
    badgeEn: 'KG–G2',
    defaultWidth: 660,
    defaultHeight: 460,
  },
  {
    id: 'math-tenframes',
    stage: 'kg_early',
    topic: 'numbers',
    icon: '🔟',
    titleAr: 'إطارات العشرة (Ten Frames)',
    titleEn: 'Interactive Ten Frames',
    descAr: 'دمج إطارين وتغيير شكل ولون العدادات والتوليد العشوائي السريع لتعليم الجمع ومكونات العدد',
    descEn: 'Merged double ten frames, custom shapes/colors & quick subitizing',
    accent: 'from-rose-50 to-sky-50 dark:from-rose-950/30 dark:to-sky-950/30 border-rose-200 dark:border-rose-800',
    badgeAr: 'KG – ابتدائي',
    badgeEn: 'KG–G2',
    defaultWidth: 640,
    defaultHeight: 440,
  },
  {
    id: 'math-base10',
    stage: 'kg_early',
    stages: ['kg_early', 'upper_primary'],
    topic: 'numbers',
    icon: '🧱',
    titleAr: 'مكعبات القيمة المكانية وإعادة التجميع',
    titleEn: 'Base-10 Blocks & Regrouping',
    descAr: 'آحاد وعشرات ومئات وآلاف مع الدمج والتفكيك التلقائي وإعادة التجميع في الجمع والطرح',
    descEn: 'Ones, tens, hundreds & thousands with automatic regrouping',
    accent: 'from-sky-50 to-blue-50 dark:from-sky-950/40 dark:to-blue-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'تأسيس',
    badgeEn: 'Core',
    defaultWidth: 680,
    defaultHeight: 480,
  },
  {
    id: 'math-soroban',
    stage: 'kg_early',
    stages: ['kg_early', 'upper_primary'],
    topic: 'numbers',
    icon: '🧮',
    titleAr: 'المعداد الياباني ثلاثي الأبعاد (Soroban)',
    titleEn: '3D Soroban Abacus (1–20 Rods)',
    descAr: '١–٢٠ عموداً، أشكال خرز متنوعة، التمثيل الآلي بالخطوات وتحدي الومض السريع',
    descEn: '1–20 rods, bead shapes, step-by-step representation & flash challenge',
    accent: 'from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border-amber-200 dark:border-amber-800',
    badgeAr: 'حساب ذهني',
    badgeEn: 'Mental Math',
    defaultWidth: 740,
    defaultHeight: 480,
  },
  {
    id: 'math-numberline',
    stage: 'kg_early',
    stages: ['kg_early', 'upper_primary', 'prep'],
    topic: 'numbers',
    icon: '📏',
    titleAr: 'خط الأعداد التفاعلي والقفزات',
    titleEn: 'Interactive Number Line',
    descAr: 'أقواس قفز قابلة للسحب، مقاييس متعددة (آحاد، عشرات، كسور، أعداد سالبة) وإخفاء الأرقام',
    descEn: 'Draggable jump arcs, flexible scales (1s/10s/fractions/negatives) & hide ticks',
    accent: 'from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border-emerald-200 dark:border-emerald-800',
    badgeAr: 'تأسيس – إعدادي',
    badgeEn: 'K–8',
    defaultWidth: 680,
    defaultHeight: 430,
  },
  {
    id: 'math-equations',
    stage: 'kg_early',
    stages: ['kg_early', 'upper_primary'],
    topic: 'numbers',
    icon: '✖️',
    titleAr: 'الضرب والمصفوفات وجداول الضرب ومثلث الحقائق',
    titleEn: 'Arithmetic, Fact Families & 12×12 Arrays',
    descAr: 'بطاقات الجمع والطرح وإعادة التجميع، مثلث الحقائق، وشبكة مصفوفات جدول الضرب ×12',
    descEn: 'Arithmetic cards, fact family triangles & 12×12 interactive multiplication arrays',
    accent: 'from-emerald-50 to-sky-50 dark:from-emerald-950/40 dark:to-sky-950/30 border-emerald-200 dark:border-emerald-800',
    badgeAr: 'ابتدائي',
    badgeEn: 'Primary',
    defaultWidth: 680,
    defaultHeight: 480,
  },
  {
    id: 'math-fair-division',
    stage: 'kg_early',
    stages: ['kg_early', 'upper_primary'],
    topic: 'numbers',
    icon: '🍪',
    titleAr: 'القسمة والتوزيع العادل والباقي',
    titleEn: 'Fair Sharing & Division Studio',
    descAr: 'توزيع العناصر بالتساوي على الأطباق خطوة بخطوة مع حساب خارج القسمة والباقي والتحقق',
    descEn: 'Deal items equally across groups step-by-step showing quotient, remainder & check',
    accent: 'from-orange-50 to-amber-50 dark:from-orange-950/40 dark:to-amber-950/30 border-orange-200 dark:border-orange-800',
    badgeAr: 'قسمة',
    badgeEn: 'Division',
    defaultWidth: 640,
    defaultHeight: 470,
  },
  {
    id: 'math-fractions',
    stage: 'kg_early',
    stages: ['kg_early', 'upper_primary'],
    topic: 'fractions_ratios',
    icon: '🍕',
    titleAr: 'الكسور البسيطة ومقارنتها بصرياً',
    titleEn: 'Visual Simple Fractions & Compare',
    descAr: 'مقارنة وتطابق بصري (<، =، >) بين الدائرة والشريط ومجموعة العناصر مع النسبة المئوية',
    descEn: 'Circle/bar/set fraction models with visual congruence comparison',
    accent: 'from-cyan-50 to-sky-50 dark:from-cyan-950/40 dark:to-sky-950/30 border-cyan-200 dark:border-cyan-800',
    badgeAr: 'كسور',
    badgeEn: 'Fractions',
    defaultWidth: 660,
    defaultHeight: 460,
  },
  {
    id: 'math-measure',
    stage: 'kg_early',
    stages: ['kg_early', 'upper_primary'],
    topic: 'geometry_measure',
    icon: '⚖️',
    titleAr: 'القياس الشامل (الطول والكتلة والسعة والزمن والنقود)',
    titleEn: 'Measurement, Money & Clock Lab',
    descAr: 'شريط القياس والميزان والمخابير المتدرجة والسلّم البصري والنقود (ج.م/ر.س/$) والساعة',
    descEn: 'Length, mass, liquid capacity stations, currency/change lab & interactive clock',
    accent: 'from-yellow-50 to-amber-50 dark:from-yellow-950/40 dark:to-amber-950/30 border-yellow-200 dark:border-yellow-800',
    badgeAr: 'قياس ونقود',
    badgeEn: 'Measure',
    defaultWidth: 700,
    defaultHeight: 500,
  },
  {
    id: 'math-geoboard',
    stage: 'kg_early',
    stages: ['kg_early', 'upper_primary', 'prep'],
    topic: 'geometry_measure',
    icon: '📌',
    titleAr: 'اللوحة الهندسية التفاعلية (Geoboard)',
    titleEn: 'Interactive Pin Geoboard',
    descAr: 'بناء الأشكال الأساسية والمضلعات بالأربطة المطاطية مع حساب المساحة (نظرية بيك) والمحيط',
    descEn: 'Stretch virtual bands across pegs to build shapes with live area & perimeter',
    accent: 'from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border-emerald-200 dark:border-emerald-800',
    badgeAr: 'هندسة أولية',
    badgeEn: 'Geoboard',
    defaultWidth: 640,
    defaultHeight: 460,
  },

  // === 2. Upper Primary ===
  {
    id: 'math-placevalue',
    stage: 'upper_primary',
    topic: 'numbers',
    icon: '🏛️',
    titleAr: 'الأعداد الكبيرة والعشرية والضرب/القسمة في قوى ١٠',
    titleEn: 'Large Numbers, Decimals & ×10/÷10',
    descAr: 'من الأجزاء من ألف إلى المليارات مع تحريك الأرقام بصرياً عند الضرب والقسمة في ١٠ و ١٠٠',
    descEn: 'Billions to thousandths chart with live ×10, ÷10, ×100, ÷100 digit shifting',
    accent: 'from-indigo-50 to-violet-50 dark:from-indigo-950/40 dark:to-violet-950/30 border-indigo-200 dark:border-indigo-800',
    badgeAr: 'ابتدائي أعلى',
    badgeEn: 'G4–G6',
    defaultWidth: 700,
    defaultHeight: 450,
  },
  {
    id: 'math-factors',
    stage: 'upper_primary',
    topic: 'numbers',
    icon: '🌳',
    titleAr: 'العوامل والمضاعفات والأعداد الأولية (ع.م.أ و م.م.أ)',
    titleEn: 'Factors, Primes, GCF & LCM',
    descAr: 'شجرة التحليل إلى العوامل الأولية وشكل فن التفاعلي لحساب ع.م.أ و م.م.أ',
    descEn: 'Prime factor tree & interactive Venn diagram for GCF and LCM',
    accent: 'from-lime-50 to-emerald-50 dark:from-lime-950/40 dark:to-emerald-950/30 border-lime-200 dark:border-lime-800',
    badgeAr: 'ع.م.أ / م.م.أ',
    badgeEn: 'Factors',
    defaultWidth: 640,
    defaultHeight: 460,
  },
  {
    id: 'math-frac-dec-ops',
    stage: 'upper_primary',
    topic: 'fractions_ratios',
    icon: '➗',
    titleAr: 'العمليات على الكسور الاعتيادية والعشرية',
    titleEn: 'Fraction & Decimal Operations Lab',
    descAr: 'جمع وطرح وضرب وقسمة الكسور بتوحيد المقامات ونموذج المساحة وشبكة المئة العشرية',
    descEn: 'Visual + − × ÷ for common fractions (LCD/area) & 10×10 decimal grid',
    accent: 'from-sky-50 to-violet-50 dark:from-sky-950/40 dark:to-violet-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'ابتدائي أعلى',
    badgeEn: 'G4–G6',
    defaultWidth: 660,
    defaultHeight: 480,
  },
  {
    id: 'math-ratio-percent',
    stage: 'upper_primary',
    stages: ['upper_primary', 'prep'],
    topic: 'fractions_ratios',
    icon: '💯',
    titleAr: 'النسبة والمعدل والتناسب والنسبة المئوية',
    titleEn: 'Ratio, Rate, Proportion & % Lab',
    descAr: 'النماذج الشريطية ومعدل الوحدة، حل التناسب بالضرب التبادلي، والشبكة المئوية والخصم',
    descEn: 'Tape ratios, unit rate, cross-multiplication proportions & 100-grid discounts',
    accent: 'from-emerald-50 to-cyan-50 dark:from-emerald-950/40 dark:to-cyan-950/30 border-emerald-200 dark:border-emerald-800',
    badgeAr: 'نسب ومئوية',
    badgeEn: 'Ratios & %',
    defaultWidth: 660,
    defaultHeight: 470,
  },
  {
    id: 'math-integers-rational',
    stage: 'upper_primary',
    stages: ['upper_primary', 'prep'],
    topic: 'numbers',
    icon: '➕',
    titleAr: 'الأعداد الصحيحة والنسبية وأزواج الصفر',
    titleEn: 'Integers & Zero-Pair Chips Lab',
    descAr: 'رقائق الموجب والسالب وإلغاء أزواج الصفر والقيمة المطلقة |x| والمعكوس الجمعي',
    descEn: 'Positive/negative chip cancellation, absolute value |x| & opposite',
    accent: 'from-teal-50 to-sky-50 dark:from-teal-950/40 dark:to-sky-950/30 border-teal-200 dark:border-teal-800',
    badgeAr: 'أعداد صحيحة',
    badgeEn: 'Integers',
    defaultWidth: 640,
    defaultHeight: 440,
  },
  {
    id: 'math-algebra',
    stage: 'upper_primary',
    stages: ['upper_primary', 'prep'],
    topic: 'algebra_funcs',
    icon: '⚖️',
    titleAr: 'ميزان التعبيرات والمعادلات البسيطة',
    titleEn: 'Algebra Balance Scale',
    descAr: 'حل المعادلات الجبرية بالوزن والتوازن خطوة بخطوة باستخدام كتل X والأوزان',
    descEn: 'Solve equations visually step-by-step with balance pans and X blocks',
    accent: 'from-violet-50 to-indigo-50 dark:from-violet-950/40 dark:to-indigo-950/30 border-violet-200 dark:border-violet-800',
    badgeAr: 'جبر بصري',
    badgeEn: 'Algebra',
    defaultWidth: 660,
    defaultHeight: 470,
  },
  {
    id: 'math-functions',
    stage: 'upper_primary',
    stages: ['upper_primary', 'prep'],
    topic: 'algebra_funcs',
    icon: '⚙️',
    titleAr: 'آلة الدوال والأنماط (مدخلات ومخرجات)',
    titleEn: 'Function & Pattern Machine',
    descAr: 'تطبيق قواعد حسابية مركبة وتسجيل جدول المدخلات والمخرجات واكتشاف القاعدة',
    descEn: '1- or 2-step numeric rules with input/output table & mystery rule mode',
    accent: 'from-sky-50 to-indigo-50 dark:from-sky-950/40 dark:to-indigo-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'أنماط ودوال',
    badgeEn: 'Patterns',
    defaultWidth: 640,
    defaultHeight: 460,
  },
  {
    id: 'math-geometry2d',
    stage: 'upper_primary',
    stages: ['kg_early', 'upper_primary', 'prep'],
    topic: 'geometry_measure',
    icon: '🔷',
    titleAr: 'مختبر الأشكال الهندسية 2D والمحيط والمساحة',
    titleEn: '2D Geometry Lab (12 Shapes)',
    descAr: '١٢ شكلاً تفاعلياً بسحب الرؤوس مع القوانين والخطوات ومحاور التماثل والأقطار والارتفاع',
    descEn: '12 interactive 2D shapes with laws, step-by-step area/perimeter & symmetry',
    accent: 'from-sky-50 to-cyan-50 dark:from-sky-950/40 dark:to-cyan-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'هندسة 2D',
    badgeEn: '2D Lab',
    defaultWidth: 720,
    defaultHeight: 520,
  },
  {
    id: 'math-solids3d',
    stage: 'upper_primary',
    stages: ['upper_primary', 'prep', 'secondary'],
    topic: 'geometry_measure',
    icon: '🧊',
    titleAr: 'استوديو المجسمات 3D والشبكات والحجم (١٠ مجسمات)',
    titleEn: '3D Solids, Nets & Volume Studio',
    descAr: 'تدوير ٣٦٠°، طي وفرد الشبكة 0–100%، والمساحة الجانبية والكلية والحجم بالخطوات',
    descEn: '10 3D solids with 360° orbit, foldable nets & full volume/surface area steps',
    accent: 'from-fuchsia-50 to-purple-50 dark:from-fuchsia-950/40 dark:to-purple-950/30 border-fuchsia-200 dark:border-fuchsia-800',
    badgeAr: '3D وشبكات',
    badgeEn: '3D Studio',
    defaultWidth: 720,
    defaultHeight: 520,
  },
  {
    id: 'math-statistics',
    stage: 'upper_primary',
    stages: ['upper_primary', 'prep'],
    topic: 'stats_mech',
    icon: '📊',
    titleAr: 'معمل الإحصاء والرسوم البيانية ومقاييس النزعة',
    titleEn: 'Statistics, Charts & Mean/Median',
    descAr: 'أعمدة وخطوط وقطاعات دائرية وتمثيل بالصور مع المتوسط والوسيط والمنوال والمدى',
    descEn: 'Bar, line, pie & pictographs with live mean, median, mode & range',
    accent: 'from-cyan-50 to-blue-50 dark:from-cyan-950/40 dark:to-blue-950/30 border-cyan-200 dark:border-cyan-800',
    badgeAr: 'إحصاء',
    badgeEn: 'Statistics',
    defaultWidth: 680,
    defaultHeight: 490,
  },
  {
    id: 'math-probability',
    stage: 'upper_primary',
    stages: ['upper_primary', 'prep'],
    topic: 'stats_mech',
    icon: '🎲',
    titleAr: 'مختبر الاحتمالات (النرد، العملة، القرص، الكيس)',
    titleEn: 'Probability Lab (Dice, Coin, Spinner)',
    descAr: 'محاكاة تجارب عشوائية فردية وجماعية ومقارنة الاحتمال التجريبي بالنظري',
    descEn: 'Run single/batch random trials comparing experimental vs theoretical probability',
    accent: 'from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border-amber-200 dark:border-amber-800',
    badgeAr: 'احتمالات',
    badgeEn: 'Probability',
    defaultWidth: 660,
    defaultHeight: 470,
  },

  // === 3. Preparatory (Middle School) ===
  {
    id: 'math-sets-intervals',
    stage: 'prep',
    topic: 'numbers',
    icon: '📐',
    titleAr: 'مجموعات الأعداد والفترات (∪ ∩ −)',
    titleEn: 'Number Sets (ℕ ℤ ℚ ℝ) & Intervals',
    descAr: 'تصنيف الأعداد في ط وص ون وح، وتمثيل الفترات المغلقة والمفتوحة والعمليات عليها على خط الأعداد',
    descEn: 'Classify numbers in ℕ ℤ ℚ ℝ and compute interval union, intersection & difference',
    accent: 'from-sky-50 to-indigo-50 dark:from-sky-950/40 dark:to-indigo-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'إعدادي',
    badgeEn: 'Prep',
    defaultWidth: 660,
    defaultHeight: 470,
  },
  {
    id: 'math-exponents-radicals',
    stage: 'prep',
    topic: 'numbers',
    icon: '√',
    titleAr: 'الأسس والجذور التربيعية والتكعيبية',
    titleEn: 'Exponents & Radicals Lab',
    descAr: 'قوانين الأسس الصحيحة والسالبة خطوة بخطوة، وتبسيط الجذور التربيعية √ والتكعيبية ∛',
    descEn: 'Laws of integer/negative exponents & exact simplification of √ and ∛ roots',
    accent: 'from-violet-50 to-sky-50 dark:from-violet-950/40 dark:to-sky-950/30 border-violet-200 dark:border-violet-800',
    badgeAr: 'إعدادي',
    badgeEn: 'Prep',
    defaultWidth: 640,
    defaultHeight: 450,
  },
  {
    id: 'math-factoring-cartesian',
    stage: 'prep',
    topic: 'algebra_funcs',
    icon: '🧩',
    titleAr: 'المقادير الجبرية والتحليل والضرب الديكارتي',
    titleEn: 'Factoring & Cartesian Product X×Y',
    descAr: 'تحليل المقدار الثلاثي بنموذج المساحة، وتوليد الأزواج المرتبة للضرب الديكارتي X × Y',
    descEn: 'Area-tile trinomial expansion/factoring & Cartesian product ordered pairs',
    accent: 'from-emerald-50 to-indigo-50 dark:from-emerald-950/40 dark:to-indigo-950/30 border-emerald-200 dark:border-emerald-800',
    badgeAr: 'إعدادي',
    badgeEn: 'Prep',
    defaultWidth: 640,
    defaultHeight: 460,
  },
  {
    id: 'math-eq-ineq-solver',
    stage: 'prep',
    stages: ['prep', 'secondary'],
    topic: 'algebra_funcs',
    icon: '📈',
    titleAr: 'المعادلات والمتباينات الخطية والتربيعية',
    titleEn: 'Linear, 2×2 Systems & Quadratic Solver',
    descAr: 'حل معادلتين آنياً، المتباينات الخطية، ومعادلة الدرجة الثانية بالمميز والرسم البياني للقطع المكافئ',
    descEn: '2×2 linear systems, inequalities & quadratic discriminant + live parabola plot',
    accent: 'from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800',
    badgeAr: 'إعدادي – ثانوي',
    badgeEn: 'Prep–High',
    defaultWidth: 660,
    defaultHeight: 470,
  },
  {
    id: 'math-relations-variation',
    stage: 'prep',
    topic: 'algebra_funcs',
    icon: '🔀',
    titleAr: 'العلاقات والدوال والتغير الطردي والعكسي',
    titleEn: 'Relations, Functions & Variation',
    descAr: 'المخطط السهمي واختبار الدالة والمدى، ومقارنة منحنيات التغير الطردي y=kx والعكسي y=k/x',
    descEn: 'Arrow-diagram function test, range & direct/inverse variation graphs',
    accent: 'from-sky-50 to-violet-50 dark:from-sky-950/40 dark:to-violet-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'إعدادي',
    badgeEn: 'Prep',
    defaultWidth: 660,
    defaultHeight: 460,
  },
  {
    id: 'math-triangles-angles',
    stage: 'prep',
    stages: ['upper_primary', 'prep'],
    topic: 'geometry_measure',
    icon: '📐',
    titleAr: 'مستكشف المثلثات والزوايا والتطابق والتشابه',
    titleEn: 'Triangles, Angles & Congruence Lab',
    descAr: 'تصنيف المثلثات، إثبات ١٨٠° بقص الزوايا، علاقات الزوايا والتوازي والدائرة',
    descEn: 'Interactive triangle solver, 180° proof & parallel/angle relationships',
    accent: 'from-amber-50 to-sky-50 dark:from-amber-950/40 dark:to-sky-950/30 border-amber-200 dark:border-amber-800',
    badgeAr: 'هندسة مستوية',
    badgeEn: 'Angles',
    defaultWidth: 700,
    defaultHeight: 500,
  },
  {
    id: 'math-coordinate',
    stage: 'prep',
    stages: ['upper_primary', 'prep'],
    topic: 'geometry_measure',
    icon: '🧭',
    titleAr: 'شبكة الإحداثيات والتحويلات الهندسية',
    titleEn: 'Coordinate Grid & Transformations',
    descAr: 'الانعكاس والإزاحة والدوران في المستوى الإحداثي مع عرض الإحداثيات الجديدة مباشرة',
    descEn: 'Reflection, translation & rotation in 4 quadrants with coordinate readout',
    accent: 'from-teal-50 to-emerald-50 dark:from-teal-950/40 dark:to-emerald-950/30 border-teal-200 dark:border-teal-800',
    badgeAr: 'تحويلات',
    badgeEn: 'Transforms',
    defaultWidth: 680,
    defaultHeight: 490,
  },
  {
    id: 'math-geometry',
    stage: 'prep',
    stages: ['kg_early', 'upper_primary', 'prep'],
    topic: 'geometry_measure',
    icon: '📏',
    titleAr: 'أدوات الرسم الهندسي التفاعلية على السبورة',
    titleEn: 'Board Geometry Instruments',
    descAr: 'مسطرة ومنقلة وفرجار ومثلث قائم بالالتقاط المغناطيسي وقراءات القياس المكبرة',
    descEn: 'Ruler, Protractor, Compass & Set Square directly on the board',
    accent: 'from-violet-50 to-purple-50 dark:from-violet-950/40 dark:to-purple-950/30 border-violet-200 dark:border-violet-800',
    badgeAr: 'أدوات رسم',
    badgeEn: 'Instruments',
    defaultWidth: 520,
    defaultHeight: 360,
  },
  {
    id: 'math-basic-trig',
    stage: 'prep',
    topic: 'trig_analytic',
    icon: '🔺',
    titleAr: 'حساب المثلثات الأساسي (جا / جتا / ظا)',
    titleEn: 'Basic Trigonometry (sin/cos/tan)',
    descAr: 'مثلث قائم تفاعلي لحساب الوتر والنسب المثلثية جا وجتا وظا بالضبط والعشري',
    descEn: 'Interactive right triangle showing live sin, cos & tan exact ratios',
    accent: 'from-sky-50 to-teal-50 dark:from-sky-950/40 dark:to-teal-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'تالتة إعدادي',
    badgeEn: 'Prep 3',
    defaultWidth: 640,
    defaultHeight: 430,
  },
  {
    id: 'math-analytic-geo',
    stage: 'prep',
    stages: ['prep', 'secondary'],
    topic: 'trig_analytic',
    icon: '📍',
    titleAr: 'الهندسة التحليلية (المسافة والمنتصف والميل والمستقيم)',
    titleEn: 'Analytic Geometry (Dist, Mid, Slope)',
    descAr: 'حساب البعد بين نقطتين وإحداثيات المنتصف والميل ومعادلة الخط المستقيم والتعامد والتوازي',
    descEn: 'Distance, midpoint, slope, perpendicular slope & y = mx + c equation plot',
    accent: 'from-teal-50 to-cyan-50 dark:from-teal-950/40 dark:to-cyan-950/30 border-teal-200 dark:border-teal-800',
    badgeAr: 'تحليلية',
    badgeEn: 'Analytic',
    defaultWidth: 650,
    defaultHeight: 450,
  },

  // === 4. Secondary (1st – 3rd Secondary) ===
  {
    id: 'math-sec-adv-funcs',
    stage: 'secondary',
    topic: 'algebra_funcs',
    icon: '📉',
    titleAr: 'الدوال المتقدمة والبرمجة الخطية (ثانوي)',
    titleEn: 'Advanced Functions & Linear Programming',
    descAr: 'رسم الدوال كثيرة الحدود والأسية واللوغاريتمية والمطلقة والكسرية، ومنطقة الحل للبرمجة الخطية',
    descEn: 'Plot polynomial, exp, log, abs & rational functions + feasible LP optimizer',
    accent: 'from-indigo-50 to-emerald-50 dark:from-indigo-950/40 dark:to-emerald-950/30 border-indigo-200 dark:border-indigo-800',
    badgeAr: 'ثانوي',
    badgeEn: 'Secondary',
    defaultWidth: 680,
    defaultHeight: 470,
  },
  {
    id: 'math-sec-matrices',
    stage: 'secondary',
    topic: 'algebra_funcs',
    icon: '🔢',
    titleAr: 'المصفوفات والمحددات والمعكوس الضربي',
    titleEn: 'Matrices & Determinants (2×2 / 3×3)',
    descAr: 'جمع وطرح وضرب المصفوفات 2×2 و 3×3 وحساب المحدد والمعكوس الضربي A⁻¹',
    descEn: '2×2 & 3×3 matrix arithmetic, exact determinants & matrix inverses',
    accent: 'from-violet-50 to-purple-50 dark:from-violet-950/40 dark:to-purple-950/30 border-violet-200 dark:border-violet-800',
    badgeAr: 'أولى – تالتة ثانوي',
    badgeEn: 'Sec 1–3',
    defaultWidth: 650,
    defaultHeight: 460,
  },
  {
    id: 'math-sec-complex',
    stage: 'secondary',
    topic: 'algebra_funcs',
    icon: '🌀',
    titleAr: 'الأعداد المركبة ومستوى أرجاند ونظرية ديموافر',
    titleEn: 'Complex Numbers, Argand & De Moivre',
    descAr: 'تمثيل الأعداد المركبة على مستوى أرجاند والتحويل للصورة القطبية وحساب zⁿ بديموافر',
    descEn: 'Argand plane vectors, polar form conversions & De Moivre zⁿ power lab',
    accent: 'from-sky-50 to-violet-50 dark:from-sky-950/40 dark:to-violet-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'جبر تالتة ثانوي',
    badgeEn: 'Sec 3',
    defaultWidth: 660,
    defaultHeight: 460,
  },
  {
    id: 'math-sec-sequences',
    stage: 'secondary',
    topic: 'algebra_funcs',
    icon: '📶',
    titleAr: 'المتتابعات والمتسلسلات الحسابية والهندسية',
    titleEn: 'Sequences & Series (AP / GP / S∞)',
    descAr: 'الحد العام والمجموع الجزئي Sₙ والمجموع اللانهائي المتقارب S∞ مع رسم بياني للحدود',
    descEn: 'Arithmetic & geometric sequences, partial sums Sₙ & infinite convergent S∞',
    accent: 'from-emerald-50 to-sky-50 dark:from-emerald-950/40 dark:to-sky-950/30 border-emerald-200 dark:border-emerald-800',
    badgeAr: 'تانية ثانوي',
    badgeEn: 'Sec 2',
    defaultWidth: 650,
    defaultHeight: 450,
  },
  {
    id: 'math-sec-combinatorics',
    stage: 'secondary',
    topic: 'algebra_funcs',
    icon: '🎰',
    titleAr: 'التباديل والتوافيق وذات الحدين والاحتمال الشرطي',
    titleEn: 'Combinatorics, Binomial & Bayes Lab',
    descAr: 'حساب nPr و nCr وفك (a+b)ⁿ بنظرية ذات الحدين وحساب الاحتمال الشرطي ونظرية بيز',
    descEn: 'nPr, nCr, full (a+b)ⁿ Binomial expansion & Bayes conditional probability',
    accent: 'from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border-amber-200 dark:border-amber-800',
    badgeAr: 'تالتة ثانوي',
    badgeEn: 'Sec 3',
    defaultWidth: 650,
    defaultHeight: 450,
  },
  {
    id: 'math-sec-trig',
    stage: 'secondary',
    topic: 'trig_analytic',
    icon: '⭕',
    titleAr: 'حساب المثلثات المتقدم ودائرة الوحدة',
    titleEn: 'Unit Circle & Advanced Trigonometry',
    descAr: 'دائرة الوحدة التفاعلية من 0° إلى 360° والراديان والنسب المثلثية في الأرباع الأربعة',
    descEn: 'Interactive Unit Circle (0°–360° / radians) with live sin, cos & tan values',
    accent: 'from-sky-50 to-cyan-50 dark:from-sky-950/40 dark:to-cyan-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'ثانوي',
    badgeEn: 'Secondary',
    defaultWidth: 640,
    defaultHeight: 430,
  },
  {
    id: 'math-sec-vectors3d',
    stage: 'secondary',
    topic: 'trig_analytic',
    icon: '🧭',
    titleAr: 'الهندسة الفراغية والمتجهات 3D',
    titleEn: '3D Vectors & Spatial Geometry',
    descAr: 'الضرب القياسي u·v والاتجاهي u×v والزاوية بين متجهين مع إسقاط أيزومتري ثلاثي الأبعاد',
    descEn: '3D dot product, cross product, angle θ & isometric 3D vector visualization',
    accent: 'from-indigo-50 to-sky-50 dark:from-indigo-950/40 dark:to-sky-950/30 border-indigo-200 dark:border-indigo-800',
    badgeAr: 'فراغية 3ث',
    badgeEn: 'Sec 3 3D',
    defaultWidth: 660,
    defaultHeight: 450,
  },
  {
    id: 'math-sec-diff-calc',
    stage: 'secondary',
    topic: 'calculus',
    icon: '📈',
    titleAr: 'التفاضل: النهايات والاشتقاق والمماس والتحدب',
    titleEn: 'Differential Calculus & Tangent Lab',
    descAr: 'حساب النهاية يمين ويسار، المشتقة الأولى والثانية، رسم المماس المباشر ونقاط الانقلاب',
    descEn: 'Live limits, 1st/2nd derivatives, dynamic tangent line & concavity detector',
    accent: 'from-rose-50 to-indigo-50 dark:from-rose-950/40 dark:to-indigo-950/30 border-rose-200 dark:border-rose-800',
    badgeAr: 'تفاضل 3ث',
    badgeEn: 'Calculus I',
    defaultWidth: 680,
    defaultHeight: 460,
  },
  {
    id: 'math-sec-int-calc',
    stage: 'secondary',
    topic: 'calculus',
    icon: '∫',
    titleAr: 'التكامل: مجموع ريمان والمساحات والحجوم الدورانية',
    titleEn: 'Integral Calculus, Riemann & Volumes',
    descAr: 'تظليل مستطيلات ريمان ومقارنتها بالتكامل المحدد الدقيق وحساب حجم الدوران حول محور السينات',
    descEn: 'Riemann sum rectangles, exact definite integral & volume of revolution',
    accent: 'from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border-emerald-200 dark:border-emerald-800',
    badgeAr: 'تكامل 3ث',
    badgeEn: 'Calculus II',
    defaultWidth: 680,
    defaultHeight: 460,
  },
  {
    id: 'math-sec-mechanics',
    stage: 'secondary',
    topic: 'stats_mech',
    icon: '🚀',
    titleAr: 'الديناميكا والميكانيكا (الحركة والمستوى المائل والتصادم)',
    titleEn: 'Dynamics, Inclined Plane & Collisions',
    descAr: 'معادلات الحركة SUVAT، تحليل القوى والاحتكاك على مستوى مائل، وحفظ كمية الحركة في التصادم',
    descEn: 'SUVAT kinematics, inclined-plane FBD with friction & 1D momentum collisions',
    accent: 'from-orange-50 to-rose-50 dark:from-orange-950/40 dark:to-rose-950/30 border-orange-200 dark:border-orange-800',
    badgeAr: 'ميكانيكا',
    badgeEn: 'Mechanics',
    defaultWidth: 660,
    defaultHeight: 460,
  },
  {
    id: 'math-sec-stats',
    stage: 'secondary',
    topic: 'stats_mech',
    icon: '🔔',
    titleAr: 'الإحصاء الثانوي: الارتباط والانحدار والتوزيع الطبيعي Z',
    titleEn: 'Secondary Stats: Regression & Normal Z',
    descAr: 'حساب معامل ارتباط بيرسون r ومعادلة الانحدار، وحساب احتمالات التوزيع الطبيعي بالمنحنى المظلل',
    descEn: 'Pearson correlation, linear regression fit & shaded Normal Z-score probability',
    accent: 'from-sky-50 to-indigo-50 dark:from-sky-950/40 dark:to-indigo-950/30 border-sky-200 dark:border-sky-800',
    badgeAr: 'إحصاء 3ث',
    badgeEn: 'Sec Stats',
    defaultWidth: 660,
    defaultHeight: 450,
  },
];

export interface RenderMathToolOptions {
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  onInsertText?: (txt: string) => void;
  onSpawnManipulative?: (kind: ManipulativeElement['kind'], overrides?: Partial<ManipulativeElement>) => void;
  onSpawnManipulativesBatch?: (kinds: ManipulativeElement['kind'][]) => void;
  rulerState?: GeometryToolState;
  protractorState?: GeometryToolState;
  compassState?: GeometryToolState;
  setSquareState?: GeometryToolState;
  onToggleRuler?: () => void;
  onToggleProtractor?: () => void;
  onToggleCompass?: () => void;
  onToggleSetSquare?: () => void;
  onChangeLayout?: (layout: BackgroundLayout) => void;
  onCloseParent?: () => void;
  hideResult?: boolean;
  pinVersion?: number;
}

const DEFAULT_GEO: GeometryToolState = { visible: false, x: 100, y: 100, angle: 0 };

export function renderMathWorkspaceById(toolId: string, opts: RenderMathToolOptions): React.ReactNode {
  const {
    language,
    numeralMode,
    onInsertImage,
    onInsertText = () => {},
    onSpawnManipulative = () => {},
    onSpawnManipulativesBatch = () => {},
    rulerState = DEFAULT_GEO,
    protractorState = DEFAULT_GEO,
    compassState = DEFAULT_GEO,
    setSquareState = DEFAULT_GEO,
    onToggleRuler = () => {},
    onToggleProtractor = () => {},
    onToggleCompass = () => {},
    onToggleSetSquare = () => {},
    onChangeLayout = () => {},
    onCloseParent = () => {},
    hideResult = false,
    pinVersion = 0,
  } = opts;

  switch (toolId) {
    // Preserved 19 tools
    case 'math-base10':
      return (
        <Base10InteractiveTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onSpawnManipulative={onSpawnManipulative}
          onSpawnManipulativesBatch={onSpawnManipulativesBatch}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-tenframes':
      return (
        <TenFramesInteractiveTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onSpawnManipulative={onSpawnManipulative}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-numberline':
      return (
        <NumberLineInteractiveTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onSpawnManipulative={onSpawnManipulative}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-placevalue':
      return (
        <PlaceValueInteractiveTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onSpawnManipulative={onSpawnManipulative}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-soroban':
      return (
        <SorobanInteractiveTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onSpawnManipulative={onSpawnManipulative}
          onCloseParent={onCloseParent}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-fractions':
      return (
        <FractionCompareTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onSpawnManipulative={onSpawnManipulative}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-geometry2d':
      return (
        <Geometry2DLabTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-triangles-angles':
      return (
        <TrianglesAnglesExplorerTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-geometry':
      return (
        <GeometryQuickStrip
          language={language}
          rulerState={rulerState}
          protractorState={protractorState}
          compassState={compassState}
          setSquareState={setSquareState}
          onToggleRuler={onToggleRuler}
          onToggleProtractor={onToggleProtractor}
          onToggleCompass={onToggleCompass}
          onToggleSetSquare={onToggleSetSquare}
        />
      );
    case 'math-solids3d':
      return (
        <Solids3DNetTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-coordinate':
      return (
        <CoordinatePlotTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onUseBoardCoord={() => {
            onChangeLayout('grid');
            onCloseParent();
          }}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-measure':
      return (
        <MeasurementClockMoneyTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onSpawnManipulative={onSpawnManipulative}
          onCloseParent={onCloseParent}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-equations':
      return (
        <MathCardsStudioTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          onInsertText={onInsertText}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-algebra':
      return (
        <AlgebraBalanceTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-functions':
      return (
        <FunctionMachineTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-statistics':
      return (
        <StatisticsChartsTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-probability':
      return (
        <ProbabilityLabTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-geoboard':
      return (
        <GeoboardTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );
    case 'math-factors':
      return (
        <FactorsMultiplesTool
          language={language}
          numeralMode={numeralMode}
          onInsertImage={onInsertImage}
          hideResult={hideResult}
          pinVersion={pinVersion}
        />
      );

    // KG & Early Primary
    case 'math-counting-compare':
      return <CountingCompareStudioTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-fair-division':
      return <FairSharingDivisionTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;

    // Upper Primary
    case 'math-frac-dec-ops':
      return <FractionDecimalOpsLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-ratio-percent':
      return <RatioProportionPercentLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-integers-rational':
      return <IntegersRationalLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;

    // Preparatory
    case 'math-sets-intervals':
      return <NumberSetsIntervalsLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-exponents-radicals':
      return <ExponentsRadicalsLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-factoring-cartesian':
      return <AlgebraFactoringCartesianLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-eq-ineq-solver':
      return <EquationsInequalitiesSolverTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-relations-variation':
      return <RelationsVariationLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-basic-trig':
      return <BasicTrigLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-analytic-geo':
      return <AnalyticGeometryLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;

    // Secondary
    case 'math-sec-adv-funcs':
      return <SecondaryAdvFunctionsLPLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-matrices':
      return <MatricesDeterminantsLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-complex':
      return <ComplexNumbersArgandLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-sequences':
      return <SequencesSeriesLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-combinatorics':
      return <CombinatoricsBinomialProbLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-trig':
      return <SecondaryTrigLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-vectors3d':
      return <Vectors3DGeometryLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-diff-calc':
      return <DifferentialCalculusLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-int-calc':
      return <IntegralCalculusLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-mechanics':
      return <DynamicsMechanicsLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    case 'math-sec-stats':
      return <SecondaryStatisticsLabTool language={language} numeralMode={numeralMode} onInsertImage={onInsertImage} hideResult={hideResult} pinVersion={pinVersion} />;
    default:
      return null;
  }
}
