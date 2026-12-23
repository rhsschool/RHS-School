import { LabConfig, LabEngineId } from './curriculumTypes';

export type UaeGradeId =
  | 'uae1'
  | 'uae2'
  | 'uae3'
  | 'uae4'
  | 'uae5'
  | 'uae6'
  | 'uae7'
  | 'uae8'
  | 'uae9';

export type UaeTermId = 'term1' | 'term2';

export interface UaeLesson {
  id: string;
  titleAr: string;
  titleEn: string;
  explanationAr: string;
  explanationEn: string;
  icon: string;
  labEngine: LabEngineId;
  config: LabConfig;
}

export interface UaeChapter {
  id: string;
  numberLabelAr: string;
  numberLabelEn: string;
  titleAr: string;
  titleEn: string;
  lessons: UaeLesson[];
}

export interface UaeTerm {
  id: UaeTermId;
  titleAr: string;
  titleEn: string;
  chapters: UaeChapter[];
}

export interface UaeGrade {
  id: UaeGradeId;
  gradeNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  cycleLabelAr: string;
  cycleLabelEn: string;
  badgeText: string;
  titleAr: string;
  titleEn: string;
  accentFrom: string;
  accentTo: string;
  terms: Record<UaeTermId, UaeTerm>;
}

function inferUaeLab(
  grade: number,
  unitTitleAr: string,
  lessonTitleAr: string
): { icon: string; labEngine: LabEngineId; config: LabConfig } {
  const txt = `${unitTitleAr} ${lessonTitleAr}`;

  if (grade >= 7) {
    if (txt.includes('النسب') || txt.includes('التناسب') || txt.includes('المعدل') || txt.includes('المئوية') || txt.includes('الخصم')) {
      return {
        icon: '⚖️',
        labEngine: 'prep_proportion_lab',
        config: { variant: txt.includes('المئوية') || txt.includes('الخصم') ? 'applications' : 'proportion' },
      };
    }
    if (txt.includes('الأعداد الصحيحة') || txt.includes('الأعداد النسبية') || txt.includes('الجذور') || txt.includes('الأعداد الحقيقية')) {
      return {
        icon: '🔢',
        labEngine: txt.includes('الحقيقية') || txt.includes('الفترات') ? 'prep_real_intervals_lab' : 'prep_signed_ops_lab',
        config: { variant: txt.includes('النسبية') ? 'rationals' : 'integers' },
      };
    }
    if (txt.includes('التعبيرات') || txt.includes('المقادير') || txt.includes('الأسس') || txt.includes('كثيرات الحدود')) {
      return {
        icon: '🔤',
        labEngine: 'prep_algebra_expr_lab',
        config: { variant: 'expressions' },
      };
    }
    if (txt.includes('التحليل') || txt.includes('الفرق بين مربعين') || txt.includes('المعادلة التربيعية')) {
      return {
        icon: '🧩',
        labEngine: 'prep_factoring_lab',
        config: {},
      };
    }
    if (txt.includes('المعادلات') || txt.includes('المتباينات')) {
      return {
        icon: '⚖️',
        labEngine: txt.includes('المتباينات') ? 'inequality_grapher' : 'prep_algebra_expr_lab',
        config: { variant: 'linear_eq' },
      };
    }
    if (txt.includes('الدوال') || txt.includes('الميل') || txt.includes('المستقيم') || txt.includes('الإحداثي') || txt.includes('الخطية')) {
      return {
        icon: '📈',
        labEngine: txt.includes('النسبية') ? 'prep_functions_rational_lab' : 'prep_coord_line_lab',
        config: {},
      };
    }
    if (txt.includes('فيثاغورس') || txt.includes('التشابه') || txt.includes('المثلثات') || txt.includes('النسب المثلثية')) {
      return {
        icon: '📐',
        labEngine: 'prep_similarity_trig_lab',
        config: {},
      };
    }
    if (txt.includes('الزوايا') || txt.includes('التوازي') || txt.includes('المضلعات') || txt.includes('التحويلات')) {
      return {
        icon: '📏',
        labEngine: txt.includes('المضلعات') || txt.includes('التحويلات') ? 'prep_triangle_quad_polygon_lab' : 'prep_angles_parallel_lab',
        config: {},
      };
    }
    if (txt.includes('الإحصاء') || txt.includes('الاحتمال') || txt.includes('البيانات') || txt.includes('الوسط')) {
      return {
        icon: '📊',
        labEngine: 'prep_stats_lab',
        config: {},
      };
    }
    if (txt.includes('المساحة') || txt.includes('الحجم') || txt.includes('المحيط') || txt.includes('الأسطوانة')) {
      return {
        icon: '🧊',
        labEngine: 'area_model_lab',
        config: { variant: 'perimeter_area_composite', defaultA: 6, defaultB: 4 },
      };
    }
    return { icon: '📘', labEngine: 'prep_algebra_expr_lab', config: { variant: 'linear_eq' } };
  }

  // Grades 1–6 UAE
  if (txt.includes('النقود') || txt.includes('درهم') || txt.includes('فلس')) {
    return { icon: '💵', labEngine: 'egyptian_money_shop', config: { moneyMode: 'shop', denominations: [1, 5, 10, 20] } };
  }
  if (txt.includes('الوقت') || txt.includes('الساعة')) {
    return { icon: '🕒', labEngine: 'realistic_clock_lab', config: { variant: grade >= 4 ? 'time_units_g4' : 'oclock_half' } };
  }
  if (txt.includes('الكتلة') || txt.includes('السعة') || txt.includes('الحجم') && txt.includes('لتر')) {
    return { icon: '🧪', labEngine: 'graduated_cylinder_lab', config: { variant: 'mass_and_capacity_g4', unitFocus: txt.includes('الكتلة') ? 'mass' : 'capacity' } };
  }
  if (txt.includes('الطول') || txt.includes('القياس')) {
    return { icon: '📏', labEngine: grade <= 1 ? 'length_ruler' : 'ruler_measurement_lab', config: { unitFocus: 'length' } };
  }
  if (txt.includes('المحيط') || txt.includes('المساحة')) {
    return { icon: '📐', labEngine: 'area_model_lab', config: { variant: 'perimeter_area_composite', defaultA: 5, defaultB: 3 } };
  }
  if (txt.includes('الأشكال') || txt.includes('المجسمات') || txt.includes('الزوايا') || txt.includes('التناظر')) {
    return { icon: '🔺', labEngine: 'shape_lab', config: { variant: txt.includes('المجسمات') ? 'solids_3d' : 'discover_2d', shapes: ['circle', 'triangle', 'square', 'rectangle'] } };
  }
  if (txt.includes('الإحداثي') || txt.includes('الأزواج المرتبة')) {
    return { icon: '📍', labEngine: 'coordinate_function_lab', config: {} };
  }
  if (txt.includes('البيانات') || txt.includes('الأعمدة') || txt.includes('التمثيل') || txt.includes('المتوسط') || txt.includes('الوسيط')) {
    return { icon: '📊', labEngine: txt.includes('المتوسط') || txt.includes('الوسيط') ? 'data_balance_beam_lab' : 'statistics_box_histogram_lab', config: {} };
  }
  if (txt.includes('العوامل') || txt.includes('المضاعفات') || txt.includes('القواسم') || txt.includes('الأولية')) {
    return { icon: '🌳', labEngine: 'factor_tree_venn_lab', config: { variant: 'factor_tree_venn' } };
  }
  if (txt.includes('الكسور') || txt.includes('العشرية') || txt.includes('النسبة المئوية') || txt.includes('النسب')) {
    return { icon: '🍕', labEngine: 'decimal_grid_lab', config: { variant: txt.includes('ضرب') ? 'decimal_mult' : 'decimal_grid_explorer' } };
  }
  if (txt.includes('المعادلات') || txt.includes('المتغيرات') || txt.includes('التعبيرات') || txt.includes('ترتيب العمليات')) {
    return txt.includes('ترتيب')
      ? { icon: '🔢', labEngine: 'area_model_lab', config: { variant: 'order_of_ops' } }
      : { icon: '⚖️', labEngine: 'algebra_balance_scale', config: { variant: 'scale' } };
  }
  if (txt.includes('القسمة')) {
    return { icon: '➗', labEngine: grade >= 4 ? 'area_model_lab' : 'factor_tree_venn_lab', config: grade >= 4 ? { variant: 'long_div' } : { variant: 'division_sharing_g3' } };
  }
  if (txt.includes('الضرب')) {
    return { icon: '✖️', labEngine: 'area_model_lab', config: { variant: grade <= 3 ? 'array_builder' : 'area_model_mult_div' } };
  }
  if (txt.includes('القيمة المكانية') || txt.includes('الآحاد والعشرات') || txt.includes('الملايين') || txt.includes('الألوف') || txt.includes('التقريب')) {
    return { icon: '🏛️', labEngine: 'place_value_house', config: { variant: txt.includes('التقريب') ? 'rounding_hill' : grade >= 4 ? 'big_numbers_10digit' : 'base10_999' } };
  }
  if (txt.includes('مقارنة') || txt.includes('ترتيب الأعداد') || txt.includes('خط الأعداد')) {
    return { icon: '🐊', labEngine: 'number_line', config: { lineMode: txt.includes('ترتيب') ? 'order_train' : 'compare', min: 0, max: 20 } };
  }
  if (txt.includes('تكوين العشرة') || txt.includes('مكونات')) {
    return { icon: '🔗', labEngine: 'number_bonds', config: { bondMode: 'make_ten', targetWhole: 10, targetChoices: [5, 6, 8, 10] } };
  }
  if (txt.includes('الطرح')) {
    return grade >= 2
      ? { icon: '➖', labEngine: 'column_arithmetic_lab', config: { variant: 'sub_2digit_borrow', operation: 'sub', defaultA: 72, defaultB: 38 } }
      : { icon: '➖', labEngine: 'add_sub_stage', config: { operation: 'sub', maxSum: 12, storyMode: 'sub_story' } };
  }
  if (txt.includes('الجمع')) {
    return grade >= 2
      ? { icon: '➕', labEngine: 'column_arithmetic_lab', config: { variant: 'add_2digit_regroup', operation: 'add', defaultA: 48, defaultB: 27 } }
      : { icon: '➕', labEngine: 'add_sub_stage', config: { operation: 'add', maxSum: 12, storyMode: 'add_story' } };
  }
  if (txt.includes('الأنماط')) {
    return { icon: '🧩', labEngine: 'pattern_lab', config: { patterns: ['AB', 'AAB', 'ABC'] } };
  }
  if (txt.includes('الأعداد') || txt.includes('العد')) {
    return { icon: '🔟', labEngine: 'counting_frame', config: { variant: 'ten_frame', frameSize: grade <= 1 ? 10 : 20, targetNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } };
  }

  return { icon: '🧮', labEngine: 'bar_model_solver', config: { variant: 'bar_model_unknown_g4' } };
}

function buildUaeChapter(
  grade: number,
  id: string,
  numberLabelAr: string,
  numberLabelEn: string,
  titleAr: string,
  titleEn: string,
  items: Array<[string, string, string, string]>
): UaeChapter {
  return {
    id,
    numberLabelAr,
    numberLabelEn,
    titleAr,
    titleEn,
    lessons: items.map(([titleArItem, titleEnItem, expAr, expEn], idx) => {
      const { icon, labEngine, config } = inferUaeLab(grade, titleAr, titleArItem);
      return {
        id: `${id}-l${idx + 1}`,
        titleAr: titleArItem,
        titleEn: titleEnItem,
        explanationAr: expAr,
        explanationEn: expEn,
        icon,
        labEngine,
        config,
      };
    }),
  };
}

export const UAE_GRADE_ORDER: UaeGradeId[] = [
  'uae1',
  'uae2',
  'uae3',
  'uae4',
  'uae5',
  'uae6',
  'uae7',
  'uae8',
  'uae9',
];

export const UAE_CURRICULUM_REGISTRY: Record<UaeGradeId, UaeGrade> = {
  uae1: {
    id: 'uae1',
    gradeNumber: 1,
    cycleLabelAr: 'الحلقة الأولى',
    cycleLabelEn: 'Cycle 1',
    badgeText: 'G1',
    titleAr: 'الصف الأول · المنهج الإماراتي',
    titleEn: 'UAE Grade 1 · Cycle 1',
    accentFrom: '#0F766E',
    accentTo: '#16A34A',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(1, 'uae1-t1-u1', 'الوحدة 1', 'Unit 1', 'الأعداد حتى 20 والعد', 'Numbers to 20 & Counting', [
            ['الأعداد من 0 إلى 10 وتمثيلها', 'Numbers 0 to 10', 'عدّ المجموعات وربط كل كمية برمز العدد في إطار العشرة.', 'Count groups and connect each quantity to its numeral using ten-frames.'],
            ['مقارنة الأعداد وترتيبها حتى 10', 'Compare & Order to 10', 'استخدام أكبر من وأصغر من ويساوي لترتيب الأعداد حتى 10.', 'Use greater than, less than, and equal to compare and order to 10.'],
            ['تكوين الأعداد 5 و 10 (أزواج العشرة)', 'Number Bonds to 5 & 10', 'اكتشاف مكونات العدد 10 من أزواج الأعداد الذهنية.', 'Explore part-whole pairs that combine to make 5 and 10.'],
            ['الأعداد من 11 إلى 20 بالعشرات والآحاد', 'Numbers 11 to 20', 'تمثيل الأعداد 11–20 كعشرة واحدة وآحاد إضافية.', 'Build numbers 11–20 as one ten and extra ones.'],
          ]),
          buildUaeChapter(1, 'uae1-t1-u2', 'الوحدة 2', 'Unit 2', 'مفاهيم الجمع والطرح حتى 20', 'Addition & Subtraction to 20', [
            ['الجمع بالعد التصاعدي وخط الأعداد', 'Addition by Counting On', 'البدء بالعدد الأكبر والعد تصاعدياً على خط الأعداد لإيجاد المجموع.', 'Start at the greater addend and hop forward on the number line.'],
            ['استراتيجية تكوين العشرة للجمع', 'Make 10 to Add', 'تفكيك عدد لتكوين عشرة كاملة ثم إضافة الباقي بسهولة.', 'Decompose an addend to make a ten first, then add the rest.'],
            ['الطرح بالعد التنازلي وإيجاد الباقي', 'Subtraction by Counting Back', 'الطرح بالعد للخلف وإزالة العناصر لحساب الفرق.', 'Count back on the number line and cross out objects to find the difference.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(1, 'uae1-t2-u3', 'الوحدة 3', 'Unit 3', 'القيمة المكانية والقياس والهندسة', 'Place Value, Measurement & Shapes', [
            ['الآحاد والعشرات حتى 100', 'Tens & Ones to 100', 'قراءة وتمثيل الأعداد المكونة من منزلتين باستخدام المكعبات والأعمدة.', 'Read and represent 2-digit numbers using tens rods and ones cubes.'],
            ['قياس الأطوال بوحدات غير قياسية', 'Measuring Length', 'مقارنة الأطوال وقياسها بمكعبات متصلة أو مشابك ورق.', 'Compare and measure lengths using connecting cubes or paperclips.'],
            ['قراءة الساعة الكاملة ونصف الساعة', 'Time to Hour & Half-Hour', 'تحديد عقربي الساعات والدقائق لقراءة الوقت بالساعات وأنصافها.', 'Read analog and digital clocks to the hour and half-hour.'],
            ['الأشكال المستوية والمجسمات', '2D Shapes & 3D Solids', 'تمييز الدائرة والمثلث والمربع والمكعب والكرة والمخروط.', 'Identify circles, triangles, squares, cubes, spheres, and cones.'],
          ]),
        ],
      },
    },
  },
  uae2: {
    id: 'uae2',
    gradeNumber: 2,
    cycleLabelAr: 'الحلقة الأولى',
    cycleLabelEn: 'Cycle 1',
    badgeText: 'G2',
    titleAr: 'الصف الثاني · المنهج الإماراتي',
    titleEn: 'UAE Grade 2 · Cycle 1',
    accentFrom: '#0284C7',
    accentTo: '#0D9488',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(2, 'uae2-t1-u1', 'الوحدة 1', 'Unit 1', 'القيمة المكانية حتى 1000 والجمع والطرح', 'Place Value to 1,000 & Add/Subtract', [
            ['المئات والعشرات والآحاد حتى 1000', 'Hundreds, Tens & Ones', 'تحليل الأعداد المكونة من ثلاثة أرقام بالصيغة القياسية والممتدة.', 'Decompose 3-digit numbers in standard and expanded form.'],
            ['جمع أعداد من رقمين وثلاثة أرقام مع إعادة التجميع', 'Addition with Regrouping', 'إعادة تجميع 10 آحاد إلى 1 عشرة في الجمع العمودي.', 'Regroup 10 ones as 1 ten in vertical column addition.'],
            ['طرح أعداد من رقمين وثلاثة أرقام مع الاستلاف', 'Subtraction with Regrouping', 'إعادة تجميع عشرة إلى 10 آحاد عند الطرح العمودي.', 'Borrow 1 ten as 10 ones in multi-digit column subtraction.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(2, 'uae2-t2-u2', 'الوحدة 2', 'Unit 2', 'النقود الإماراتية والقياس والبيانات', 'AED Money, Time, Measurement & Data', [
            ['العملة الإماراتية (الدرهم والفلس) وحل مسائل الشراء', 'UAE Dirhams & Coins', 'حساب المبالغ بالدرهم الإماراتي وإيجاد الباقي عند الشراء.', 'Count UAE Dirhams and coins and compute change in shopping problems.'],
            ['قراءة الوقت لأقرب 5 دقائق', 'Time to Nearest 5 Minutes', 'قراءة الساعة بالعقارب بالعد القفزي خمسات.', 'Tell time to the nearest 5 minutes by skip-counting around the clock.'],
            ['قياس الأطوال بالسنتيمتر والمتر', 'Measure in cm & m', 'استخدام المسطرة لقياس الأطوال والتحويل بين المتر والسنتيمتر.', 'Use a ruler to measure lengths in centimeters and meters.'],
            ['تنظيم البيانات والتمثيل بالأعمدة', 'Bar Graphs & Tally Charts', 'قراءة الرسوم البيانية بالأعمدة والمقارنة بين البيانات.', 'Read and interpret bar graphs and picture charts.'],
          ]),
        ],
      },
    },
  },
  uae3: {
    id: 'uae3',
    gradeNumber: 3,
    cycleLabelAr: 'الحلقة الأولى',
    cycleLabelEn: 'Cycle 1',
    badgeText: 'G3',
    titleAr: 'الصف الثالث · المنهج الإماراتي',
    titleEn: 'UAE Grade 3 · Cycle 1',
    accentFrom: '#2563EB',
    accentTo: '#4F46E5',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(3, 'uae3-t1-u1', 'الوحدة 1', 'Unit 1', 'الضرب والقسمة وبناء المصفوفات', 'Multiplication & Division Foundations', [
            ['مفهوم الضرب والمصفوفات المتساوية', 'Multiplication & Arrays', 'تمثيل الضرب كجمع متكرر وصفوف وأعمدة متساوية.', 'Model multiplication as repeated addition and rectangular arrays.'],
            ['الضرب في الأعداد 2 إلى 10 وخاصية التوزيع', 'Facts 2–10 & Distributive Property', 'تفكيك حقيقة الضرب باستخدام خاصية التوزيع لتسهيل الحساب.', 'Break apart multiplication facts using the distributive property.'],
            ['مفهوم القسمة والتوزيع العادل والربط بالضرب', 'Division as Equal Sharing', 'تقسيم الكميات إلى مجموعات متساوية وعلاقة الحقائق المترابطة.', 'Divide into equal groups and use fact families with multiplication.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(3, 'uae3-t2-u2', 'الوحدة 2', 'Unit 2', 'الكسور والمحيط والمساحة والقياس', 'Fractions, Perimeter, Area & Capacity', [
            ['الكسور كأجزاء من كل وعلى خط الأعداد', 'Fractions on a Number Line', 'تمثيل البسط والمقام وقراءة الكسور على شريط الكسور وخط الأعداد.', 'Represent numerators and denominators using bars and number lines.'],
            ['الكسور المتكافئة ومقارنة الكسور', 'Equivalent & Comparing Fractions', 'إيجاد كسور متكافئة ومقارنة الكسور ذات البسط أو المقام المتشابه.', 'Find equivalent fractions and compare fractions visually.'],
            ['حساب المحيط والمساحة للمربعات والمستطيلات', 'Perimeter & Area', 'التمييز بين المحيط (الطول الخارجي) والمساحة (الوحدات المربعة الداخلية).', 'Distinguish perimeter around a shape from square units covering area.'],
            ['قياس الكتلة (كجم/جم) والسعة (لتر/ملل)', 'Mass & Liquid Volume', 'استخدام الميزان والمخبار المدرج لقراءة الكتل والسعات.', 'Measure and estimate mass (kg/g) and liquid capacity (L/mL).'],
          ]),
        ],
      },
    },
  },
  uae4: {
    id: 'uae4',
    gradeNumber: 4,
    cycleLabelAr: 'الحلقة الأولى',
    cycleLabelEn: 'Cycle 1',
    badgeText: 'G4',
    titleAr: 'الصف الرابع · المنهج الإماراتي',
    titleEn: 'UAE Grade 4 · Cycle 1',
    accentFrom: '#D97706',
    accentTo: '#EA580C',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(4, 'uae4-t1-u1', 'الوحدة 1', 'Unit 1', 'القيمة المكانية حتى الملايين والعمليات', 'Place Value to Millions & Multi-Digit Ops', [
            ['القيمة المكانية والمقارنة والتقريب ضمن الملايين', 'Place Value & Rounding to Millions', 'قراءة الأعداد الكبيرة وتقريبها لأي منزلة محددة.', 'Read, compare, and round multi-digit numbers up to millions.'],
            ['الضرب بنموذج المساحة في عدد من رقم ورقمين', 'Area Model Multiplication', 'استعمال نموذج المساحة والضرب الجزئي لحساب نواتج الضرب بدقة.', 'Multiply multi-digit numbers using area models and partial products.'],
            ['القسمة المطولة مع الباقي وتفسيره', 'Long Division & Remainders', 'خطوات القسمة المطولة: اقسم، اضرب، اطرح، أنزل الرقم، وتحقق بالضرب.', 'Execute long division with remainders and verify with multiplication.'],
            ['العوامل والمضاعفات والأعداد الأولية', 'Factors, Multiples & Primes', 'التمييز بين العدد الأولي والمركب وإيجاد العوامل والمضاعفات.', 'Find factor pairs, multiples, and classify prime vs composite numbers.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(4, 'uae4-t2-u2', 'الوحدة 2', 'Unit 2', 'الكسور والأعداد العشرية والزوايا', 'Fractions, Decimals & Angles', [
            ['جمع وطرح الكسور والأعداد الكسرية', 'Add & Subtract Mixed Numbers', 'جمع وطرح الكسور متحدة المقام وتحويل الكسر غير الفعلي لعدد كسري.', 'Add and subtract fractions and mixed numbers with like denominators.'],
            ['الأعشار والأجزاء من مئة (الأعداد العشرية)', 'Tenths & Hundredths Decimals', 'الربط بين الكسر العادي والكسر العشري على شبكة المئة.', 'Connect fractions with denominators 10 and 100 to decimal grids.'],
            ['أنواع الزوايا وقياسها بالمنقلة', 'Measuring Angles with a Protractor', 'قياس الزوايا الحادة والقائمة والمنفرجة ورسمها بدقة.', 'Classify and measure acute, right, and obtuse angles using a protractor.'],
          ]),
        ],
      },
    },
  },
  uae5: {
    id: 'uae5',
    gradeNumber: 5,
    cycleLabelAr: 'الحلقة الثانية',
    cycleLabelEn: 'Cycle 2',
    badgeText: 'G5',
    titleAr: 'الصف الخامس · المنهج الإماراتي',
    titleEn: 'UAE Grade 5 · Cycle 2',
    accentFrom: '#7C3AED',
    accentTo: '#6366F1',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(5, 'uae5-t1-u1', 'الوحدة 1', 'Unit 1', 'الأعداد العشرية والعمليات عليها', 'Decimals & Operations', [
            ['القيمة المكانية للأعداد العشرية حتى أجزاء الألف', 'Decimal Place Value to Thousandths', 'قراءة وكتابة ومقارنة وتقريب الأعداد العشرية حتى جزء من ألف.', 'Read, compare, and round decimals to the thousandths place.'],
            ['جمع وطرح وضرب الأعداد العشرية', 'Add, Subtract & Multiply Decimals', 'ترتيب الفواصل العشرية وتحديد موضع الفاصلة في ناتج الضرب.', 'Align decimal points for +/- and place decimal points in products.'],
            ['قسمة الأعداد الكلية والعشرية', 'Dividing Whole & Decimal Numbers', 'القسمة على عدد من رقمين والقسمة العشرية بدقة.', 'Divide by 2-digit divisors and interpret decimal quotients.'],
            ['التعبيرات العددية وترتيب العمليات', 'Numerical Expressions & Order of Ops', 'تطبيق أولويات العمليات الحسابية والأقواس بالترتيب الصحيح.', 'Evaluate numerical expressions using parentheses and order of operations.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(5, 'uae5-t2-u2', 'الوحدة 2', 'Unit 2', 'الكسور والحجم والمستوى الإحداثي', 'Fractions, Volume & Coordinate Plane', [
            ['جمع وطرح الكسور غير متحدة المقام', 'Add & Subtract Unlike Fractions', 'توحيد المقامات باستخدام المضاعف المشترك الأصغر قبل الجمع والطرح.', 'Find common denominators (LCM) to add and subtract unlike fractions.'],
            ['ضرب وقسمة الكسور', 'Multiply & Divide Fractions', 'تطبيق نموذج المساحة في ضرب الكسور ومقلوب الكسر في القسمة.', 'Multiply fractions visually and divide fractions using reciprocals.'],
            ['حجم المنشور الرباعي والمستوى الإحداثي', 'Volume & Coordinate Graphing', 'حساب الحجم بالصيغة الطول × العرض × الارتفاع وتعيين الأزواج المرتبة.', 'Calculate rectangular prism volume (V = l×w×h) and plot ordered pairs.'],
          ]),
        ],
      },
    },
  },
  uae6: {
    id: 'uae6',
    gradeNumber: 6,
    cycleLabelAr: 'الحلقة الثانية',
    cycleLabelEn: 'Cycle 2',
    badgeText: 'G6',
    titleAr: 'الصف السادس · المنهج الإماراتي',
    titleEn: 'UAE Grade 6 · Cycle 2',
    accentFrom: '#DB2777',
    accentTo: '#9333EA',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(6, 'uae6-t1-u1', 'الوحدة 1', 'Unit 1', 'النسب والمعدلات والأعداد الصحيحة', 'Ratios, Rates & Integers', [
            ['النسب ومعدل الوحدة وجداول النسب', 'Ratios, Unit Rates & Ratio Tables', 'مقارنة الكميات بالنسب وإيجاد معدل الوحدة وحل مسائل التناسب.', 'Compare quantities with ratios, unit rates, and equivalent ratio tables.'],
            ['النسبة المئوية والكسور والأعداد العشرية', 'Percents, Fractions & Decimals', 'التحويل المتبادل وحساب النسبة المئوية من عدد.', 'Convert between percents, fractions, and decimals and find percent of a number.'],
            ['الأعداد الصحيحة والقيمة المطلقة وخط الأعداد', 'Integers & Absolute Value', 'تمثيل الأعداد الموجبة والسالبة والقيمة المطلقة والمقارنة بينها.', 'Plot positive and negative integers and evaluate absolute value.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(6, 'uae6-t2-u2', 'الوحدة 2', 'Unit 2', 'الجبر والمعادلات والمساحة والإحصاء', 'Algebra, Equations, Area & Statistics', [
            ['التعبيرات الجبرية والأسس وخواص العمليات', 'Algebraic Expressions & Exponents', 'كتابة المقادير الجبرية وتبسيطها وحساب القوى والأسس.', 'Write, evaluate, and simplify algebraic expressions with exponents.'],
            ['حل المعادلات والمتباينات الخطية ذات الخطوة الواحدة', 'One-Step Equations & Inequalities', 'تطبيق العمليات العكسية بميزان المعادلات وتمثيل المتباينات.', 'Solve one-step equations with a balance and graph inequalities.'],
            ['مساحة المثلث ومتوازي الأضلاع وشبه المنحرف والوسط والوسيط', 'Area of Polygons & Mean/Median', 'حساب مساحات المضلعات وتحليل مقاييس النزعة المركزية.', 'Compute areas of triangles/parallelograms and analyze mean, median, and mode.'],
          ]),
        ],
      },
    },
  },
  uae7: {
    id: 'uae7',
    gradeNumber: 7,
    cycleLabelAr: 'الحلقة الثانية',
    cycleLabelEn: 'Cycle 2',
    badgeText: 'G7',
    titleAr: 'الصف السابع · المنهج الإماراتي',
    titleEn: 'UAE Grade 7 · Cycle 2',
    accentFrom: '#0891B2',
    accentTo: '#2563EB',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(7, 'uae7-t1-u1', 'الوحدة 1', 'Unit 1', 'العلاقات التناسبية والأعداد النسبية', 'Proportional Relationships & Rational Numbers', [
            ['العلاقات التناسبية ومعدل التغير الثابت', 'Proportional Relationships & Constant of Proportionality', 'التحقق من التناسب في الجداول والرسوم وإيجاد ثابت التناسب k = y/x.', 'Identify proportional relationships in tables and graphs using k = y/x.'],
            ['تطبيقات النسبة المئوية والخصم والزيادة', 'Percent Markup, Discount & Tax', 'حساب مقدار الزيادة والخصم والضريبة في مواقف حياتية إماراتية.', 'Solve real-world discount, markup, tax, and percent error problems.'],
            ['العمليات على الأعداد الصحيحة والنسبية', 'Rational Number Operations', 'جمع وطرح وضرب وقسمة الأعداد النسبية الموجبة والسالبة.', 'Add, subtract, multiply, and divide positive and negative rational numbers.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(7, 'uae7-t2-u2', 'الوحدة 2', 'Unit 2', 'المعادلات والمتباينات والهندسة والاحتمالات', 'Equations, Geometry & Probability', [
            ['حل المعادلات والمتباينات ذات الخطوتين', 'Two-Step Equations & Inequalities', 'حل معادلات مثل ax + b = c وعكس علامة المتباينة عند الضرب أو القسمة بسالب.', 'Solve ax + b = c equations and flip inequality signs when multiplying/dividing by negatives.'],
            ['الزوايا المتتامة والمتكاملة والمتقابلة بالرأس', 'Complementary, Supplementary & Vertical Angles', 'استخدام علاقات الزوايا لإيجاد قياسات الزوايا المجهولة جبرياً.', 'Use angle pair relationships to write and solve equations for unknown angles.'],
            ['المساحة السطحية والحجم والاحتمال التجريبي والنظري', 'Surface Area, Volume & Probability', 'حساب مساحة وحجم المنشور والأسطوانة وحساب الاحتمالات المركبة.', 'Find surface area, volume, and theoretical vs experimental probability.'],
          ]),
        ],
      },
    },
  },
  uae8: {
    id: 'uae8',
    gradeNumber: 8,
    cycleLabelAr: 'الحلقة الثانية',
    cycleLabelEn: 'Cycle 2',
    badgeText: 'G8',
    titleAr: 'الصف الثامن · المنهج الإماراتي',
    titleEn: 'UAE Grade 8 · Cycle 2',
    accentFrom: '#4338CA',
    accentTo: '#7C3AED',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(8, 'uae8-t1-u1', 'الوحدة 1', 'Unit 1', 'الأعداد الحقيقية والأسس والمعادلات الخطية', 'Real Numbers, Exponents & Linear Equations', [
            ['الأعداد الحقيقية والجذور التربيعية والتكعيبية', 'Real Numbers & Roots', 'التمييز بين الأعداد النسبية وغير النسبية وتقدير الجذور على خط الأعداد.', 'Classify rational vs irrational numbers and estimate square/cube roots.'],
            ['قوانين الأسس والصيغة العلمية', 'Laws of Exponents & Scientific Notation', 'تطبيق قواعد ضرب وقسمة القوى والأسس السالبة والصفرية.', 'Apply product, quotient, power, and negative exponent rules.'],
            ['حل المعادلات الخطية ذات المتغير في الطرفين', 'Equations with Variables on Both Sides', 'حل معادلات مثل 3x + 4 = x + 12 والتمييز بين حل واحد ولا حل أو لانهائي.', 'Solve multi-step equations with variables on both sides and identify solution types.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(8, 'uae8-t2-u2', 'الوحدة 2', 'Unit 2', 'الدوال الخطية وفيثاغورس والتحويلات الهندسية', 'Linear Functions, Pythagoras & Transformations', [
            ['الميل ومعادلة الخط المستقيم (y = mx + b)', 'Slope & Linear Functions (y = mx + b)', 'حساب ميل المستقيم من نقطتين وتمثيل المعادلة الخطية بيانياً.', 'Calculate slope between two points and graph y = mx + b lines.'],
            ['نظرية فيثاغورس والمسافة بين نقطتين', 'Pythagorean Theorem & Distance', 'إيجاد الضلع المجهول في المثلث القائم وحساب المسافة على المستوى الإحداثي.', 'Apply a² + b² = c² to find missing sides and distances in the plane.'],
            ['التحويلات الهندسية والتطابق والتشابه', 'Transformations, Congruence & Similarity', 'الانعكاس والانتقال والدوران والتمدد ومعامل القياس.', 'Perform reflections, translations, rotations, and dilations cleanly.'],
          ]),
        ],
      },
    },
  },
  uae9: {
    id: 'uae9',
    gradeNumber: 9,
    cycleLabelAr: 'الحلقة الثالثة / التاسع',
    cycleLabelEn: 'Grade 9 (Cycle 3)',
    badgeText: 'G9',
    titleAr: 'الصف التاسع · المنهج الإماراتي',
    titleEn: 'UAE Grade 9 · Algebra & Geometry',
    accentFrom: '#B45309',
    accentTo: '#DC2626',
    terms: {
      term1: {
        id: 'term1',
        titleAr: 'الفصل الدراسي الأول',
        titleEn: 'Term 1',
        chapters: [
          buildUaeChapter(9, 'uae9-t1-u1', 'الوحدة 1', 'Unit 1', 'المعادلات التربيعية والتحليل وأنظمة المعادلات', 'Systems, Factoring & Quadratics', [
            ['حل أنظمة المعادلات الخطية جبرياً وبيانياً', 'Systems of Linear Equations', 'حل نظام معادلتين بالتعويض والحذف وتحديد نقطة التقاطع.', 'Solve 2-variable linear systems by substitution, elimination, and graphing.'],
            ['تحليل كثيرات الحدود والمقدار الثلاثي والفرق بين مربعين', 'Factoring Polynomials & Quadratics', 'تحليل س² + ب س + ج والفرق بين مربعين وإخراج العامل المشترك.', 'Factor quadratics x² + bx + c, difference of squares, and GCF.'],
            ['الدوال التربيعية والقانون العام', 'Quadratic Functions & Formula', 'تحليل القطع المكافئ وإيجاد الرأس والجذور بيانياً وبالقانون العام.', 'Analyze parabolas, vertices, and roots using factoring and the quadratic formula.'],
          ]),
        ],
      },
      term2: {
        id: 'term2',
        titleAr: 'الفصل الدراسي الثاني',
        titleEn: 'Term 2',
        chapters: [
          buildUaeChapter(9, 'uae9-t2-u2', 'الوحدة 2', 'Unit 2', 'التشابه وحساب المثلثات والإحصاء', 'Similarity, Trigonometry & Statistics', [
            ['المثلثات المتشابهة ونظرية تاليس', 'Similar Triangles & Proportionality', 'إثبات تشابه المثلثات (AA, SAS, SSS) وإيجاد الأطوال المجهولة.', 'Prove triangle similarity and solve for missing sides using scale factors.'],
            ['النسب المثلثية الأساسية (sin, cos, tan)', 'Right Triangle Trigonometry', 'حساب الجيب وجيب التمام والظل لزاوية حادة في المثلث القائم.', 'Compute sin, cos, and tan ratios and solve right triangles.'],
            ['تحليل البيانات والتشتت والانحراف المعياري', 'Data Distributions & Standard Deviation', 'مقارنة التوزيعات عبر المتوسط والوسيط والانحراف المعياري ومخططات الصندوق.', 'Compare distributions using center, spread, IQR, and box plots.'],
          ]),
        ],
      },
    },
  },
};
