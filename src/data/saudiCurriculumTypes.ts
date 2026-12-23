import { LabConfig, LabEngineId } from './curriculumTypes';

export type SaudiGradeId = 'saudi1' | 'saudi2' | 'saudi3' | 'saudi4' | 'saudi5' | 'saudi6';
export type SaudiTermId = 'term1' | 'term2';

export interface SaudiLesson {
  id: string;
  titleAr: string;
  explanationAr: string;
  icon: string;
  labEngine: LabEngineId;
  config: LabConfig;
}

export interface SaudiChapter {
  id: string;
  numberLabelAr: string;
  titleAr: string;
  lessons: SaudiLesson[];
}

export interface SaudiTerm {
  id: SaudiTermId;
  titleAr: string;
  titleEn: string;
  chapters: SaudiChapter[];
}

export interface SaudiGrade {
  id: SaudiGradeId;
  gradeNumber: 1 | 2 | 3 | 4 | 5 | 6;
  badgeText: string;
  titleAr: string;
  titleEn: string;
  accentFrom: string;
  accentTo: string;
  terms: Record<SaudiTermId, SaudiTerm>;
}

/**
 * Automatically maps any Saudi Math lesson to an appropriate interactive lab engine & icon
 * based on grade level and lesson topic keywords (strictly NO soroban/abacus).
 */
export function inferSaudiLessonLab(
  grade: 1 | 2 | 3 | 4 | 5 | 6,
  chapterTitle: string,
  lessonTitle: string
): { icon: string; labEngine: LabEngineId; config: LabConfig } {
  const txt = `${chapterTitle} ${lessonTitle}`;

  // 1. Money / Currency
  if (txt.includes('النقود') || txt.includes('ريال') || txt.includes('المبالغ')) {
    return {
      icon: '💵',
      labEngine: 'egyptian_money_shop',
      config: { moneyMode: 'shop', denominations: [1, 5, 10, 20] },
    };
  }

  // 2. Time / Clock
  if (txt.includes('الوقت') || txt.includes('الساعة') || txt.includes('الزمن') || txt.includes('الأعمال اليومية')) {
    const variant =
      txt.includes('نصف') || txt.includes('الكاملة')
        ? 'oclock_half'
        : txt.includes('5 دقائق') || txt.includes('ربع')
        ? 'five_min_elapsed'
        : grade >= 4
        ? 'time_units_g4'
        : 'exact_min_elapsed';
    return {
      icon: '🕒',
      labEngine: 'realistic_clock_lab',
      config: { variant },
    };
  }

  // 3. Capacity & Mass
  if (txt.includes('السعة') || txt.includes('السعات') || txt.includes('لتر') || txt.includes('ملل')) {
    return {
      icon: '🧪',
      labEngine: 'graduated_cylinder_lab',
      config: { variant: 'mass_and_capacity_g4', unitFocus: 'capacity' },
    };
  }
  if (txt.includes('الكتل') || txt.includes('الكتلة') || txt.includes('جرام') || txt.includes('كيلوجرام')) {
    return {
      icon: '⚖️',
      labEngine: grade <= 2 ? 'balance_scale' : 'graduated_cylinder_lab',
      config:
        grade <= 2
          ? { scaleMode: 'heavier_lighter' }
          : { variant: 'mass_and_capacity_g4', unitFocus: 'mass' },
    };
  }

  // 4. Length / Ruler
  if (txt.includes('الطول') || txt.includes('الأطوال') || txt.includes('سنتمتر') || txt.includes('مسطرة')) {
    return {
      icon: '📏',
      labEngine: grade === 1 ? 'length_ruler' : 'ruler_measurement_lab',
      config:
        grade === 1
          ? { lengthMode: 'measure_units', unitKind: 'paperclip' }
          : { unitFocus: 'length' },
    };
  }

  // 5. Perimeter / Area / Volume / Geometry
  if (txt.includes('المحيط') || txt.includes('المساحة') || txt.includes('الحجم') || txt.includes('متوازي الأضلاع')) {
    return {
      icon: '📐',
      labEngine: 'area_model_lab',
      config: { variant: 'perimeter_area_composite', defaultA: 4, defaultB: 6 },
    };
  }
  if (
    txt.includes('المجسمات') ||
    txt.includes('الأشكال') ||
    txt.includes('الزوايا') ||
    txt.includes('مثلثات') ||
    txt.includes('المثلثات') ||
    txt.includes('المستقيمات') ||
    txt.includes('التماثل') ||
    txt.includes('الدائرة') ||
    txt.includes('الأجزاء المتطابقة') ||
    txt.includes('النصف') ||
    txt.includes('الثلث والربع') ||
    txt.includes('فوق، تحت') ||
    txt.includes('أعلى، أوسط') ||
    txt.includes('قبل، بعد')
  ) {
    if (txt.includes('فوق، تحت') || txt.includes('أعلى، أوسط') || txt.includes('قبل، بعد')) {
      return {
        icon: '🧭',
        labEngine: 'shape_lab',
        config: { variant: 'spatial_positions', includeMiddle: true },
      };
    }
    const is3D = txt.includes('المجسمات') || txt.includes('الثلاثية');
    return {
      icon: is3D ? '🎲' : '🔺',
      labEngine: 'shape_lab',
      config: {
        variant: is3D ? 'solids_3d' : 'discover_2d',
        shapes: ['circle', 'triangle', 'square', 'rectangle'],
      },
    };
  }

  // 6. Coordinate Plane / Functions / Transformations
  if (
    txt.includes('المستوى الإحداثي') ||
    txt.includes('الأزواج المرتبة') ||
    txt.includes('الدوال') ||
    txt.includes('الانسحاب') ||
    txt.includes('الانعكاس') ||
    txt.includes('الدوران')
  ) {
    return {
      icon: '📈',
      labEngine: 'coordinate_function_lab',
      config: {},
    };
  }

  // 7. Statistics / Graphs / Mean / Median / Mode / Probability
  if (
    txt.includes('المتوسط الحسابي') ||
    txt.includes('الوسيط') ||
    txt.includes('المنوال') ||
    txt.includes('المدى')
  ) {
    return {
      icon: '📊',
      labEngine: 'data_balance_beam_lab',
      config: {},
    };
  }
  if (
    txt.includes('البيانات') ||
    txt.includes('التمثيل') ||
    txt.includes('الإشارات') ||
    txt.includes('الأعمدة') ||
    txt.includes('القطاعات') ||
    txt.includes('الاحتمال') ||
    txt.includes('الحدث') ||
    txt.includes('أكثر إمكانية') ||
    txt.includes('النواتج') ||
    txt.includes('فضاء العينة')
  ) {
    if (txt.includes('بالنقاط')) {
      return {
        icon: '📈',
        labEngine: 'statistics_box_histogram_lab',
        config: { variant: 'line_plot_g3' },
      };
    }
    return {
      icon: '📊',
      labEngine: grade >= 2 ? 'statistics_box_histogram_lab' : 'data_graph_lab',
      config:
        grade >= 2
          ? { variant: 'tally_scaled_g2' }
          : { allowBarToggle: true, analyzeMode: true },
    };
  }

  // 8. Classification & Patterns
  if (txt.includes('التصنيف') || txt.includes('خاصية')) {
    return {
      icon: '🎨',
      labEngine: 'sorting_machine',
      config: { sortMode: txt.includes('أكثر') ? 'shape_size' : 'shape_color' },
    };
  }
  if (txt.includes('الأنماط') || txt.includes('نمط')) {
    if (txt.includes('لوحة المئة') || txt.includes('العد بالعشرات') || txt.includes('العد القفزي')) {
      return {
        icon: '💯',
        labEngine: 'hundred_chart',
        config: { maxDisplay: 100, chartMode: 'chart' },
      };
    }
    return {
      icon: '🧩',
      labEngine: 'pattern_lab',
      config: { patterns: ['AB', 'AAB', 'ABC'] },
    };
  }

  // 9. Hundred Chart
  if (txt.includes('لوحة المئة') || txt.includes('العد بالعشرات') || txt.includes('العد القفزي')) {
    return {
      icon: '💯',
      labEngine: 'hundred_chart',
      config: { maxDisplay: 100, chartMode: 'chart' },
    };
  }

  // 10. Factors, Primes, GCF, LCM
  if (
    txt.includes('العوامل') ||
    txt.includes('القواسم') ||
    txt.includes('المضاعفات') ||
    txt.includes('الأولية') ||
    txt.includes('تبسيط الكسور')
  ) {
    return {
      icon: '🌳',
      labEngine: 'factor_tree_venn_lab',
      config: {
        variant: txt.includes('أولية') && grade === 4 ? 'factors_sieve_g4' : 'factor_tree_venn',
      },
    };
  }

  // 11. Decimals & Percents & Ratios
  if (
    txt.includes('العشرية') ||
    txt.includes('الأعشار') ||
    txt.includes('أجزاء من مئة') ||
    txt.includes('أجزاء الألف') ||
    txt.includes('النسبة المئوية') ||
    txt.includes('النسب المئوية') ||
    txt.includes('النسبة والمعدل') ||
    txt.includes('التناسب') ||
    txt.includes('الكسور')
  ) {
    if (txt.includes('الكسور الاعتيادية') || txt.includes('الكسور المتكافئة') || txt.includes('الكسور غير الفعلية') || txt.includes('الأعداد الكسرية') || txt.includes('جمع الكسور') || txt.includes('طرح الكسور') || txt.includes('ضرب الكسور') || txt.includes('قسمة الكسور') || txt.includes('كسور الوحدة')) {
      return {
        icon: '🍕',
        labEngine: 'decimal_grid_lab',
        config: { variant: 'decimal_grid_explorer' },
      };
    }
    return {
      icon: '🔟',
      labEngine: 'decimal_grid_lab',
      config: {
        variant: txt.includes('ضرب') ? 'decimal_mult' : 'decimal_grid_explorer',
      },
    };
  }

  // 12. Algebra, Equations, Order of Ops, Exponents
  if (
    txt.includes('المعادلات') ||
    txt.includes('العبارات') ||
    txt.includes('المتغيرات') ||
    txt.includes('القوى والأسس') ||
    txt.includes('ترتيب العمليات')
  ) {
    if (txt.includes('ترتيب العمليات') || txt.includes('القوى والأسس')) {
      return {
        icon: '🔢',
        labEngine: 'area_model_lab',
        config: { variant: 'order_of_ops' },
      };
    }
    if (txt.includes('معادلات')) {
      return {
        icon: '⚖️',
        labEngine: 'algebra_balance_scale',
        config: { variant: 'scale' },
      };
    }
    return {
      icon: '🔠',
      labEngine: 'bar_model_solver',
      config: { variant: 'algebraic_expressions_g6' },
    };
  }

  // 13. Multiplication & Division
  if (txt.includes('القسمة')) {
    return {
      icon: '➗',
      labEngine: grade >= 4 ? 'area_model_lab' : 'factor_tree_venn_lab',
      config:
        grade >= 4
          ? { variant: 'long_div' }
          : { variant: 'division_sharing_g3', allowRemainders: txt.includes('باق') },
    };
  }
  if (txt.includes('الضرب')) {
    return {
      icon: '✖️',
      labEngine: grade >= 4 ? 'area_model_lab' : 'area_model_lab',
      config: {
        variant: grade === 3 ? 'array_builder' : 'area_model_mult_div',
      },
    };
  }

  // 14. Number Bonds / Making 10 / 3 Addends
  if (txt.includes('تكوين الأعداد') || txt.includes('بتكوين العشرة')) {
    return {
      icon: '🔗',
      labEngine: 'number_bonds',
      config: { bondMode: 'bonds', targetWhole: 10, targetChoices: [4, 5, 6, 7, 8, 9, 10] },
    };
  }
  if (txt.includes('ثلاثة أعداد')) {
    return {
      icon: '🎯',
      labEngine: 'bar_model_solver',
      config: { variant: 'three_addends_g1' },
    };
  }

  // 15. Number Line & Comparison & Ordering & Rounding
  if (txt.includes('تقريب') || txt.includes('التقريب')) {
    return {
      icon: '⛰️',
      labEngine: 'place_value_house',
      config: { variant: 'rounding_hill' },
    };
  }
  if (txt.includes('مقارنة') || txt.includes('يساوي') || txt.includes('أكثر من، أقل من')) {
    if (grade >= 3) {
      return {
        icon: '⚖️',
        labEngine: 'place_value_house',
        config: { variant: 'compare_order_big' },
      };
    }
    return {
      icon: '🐊',
      labEngine: 'number_line',
      config: { lineMode: 'compare', min: 0, max: 20, compareFocus: 'all' },
    };
  }
  if (txt.includes('ترتيب') || txt.includes('العدد الترتيبي')) {
    return {
      icon: '🚂',
      labEngine: 'number_line',
      config: {
        lineMode: txt.includes('الترتيبي') ? 'ordinal_race' : 'order_train',
        min: 0,
        max: 20,
      },
    };
  }

  // 16. Place Value
  if (
    txt.includes('القيمة المنزلية') ||
    txt.includes('الآحاد والعشرات') ||
    txt.includes('المئات') ||
    txt.includes('البلايين') ||
    txt.includes('الملايين') ||
    txt.includes('الألوف')
  ) {
    return {
      icon: '🏛️',
      labEngine: 'place_value_house',
      config: {
        variant:
          grade >= 4
            ? 'big_numbers_10digit'
            : grade === 3
            ? 'place_value_5digit'
            : 'base10_999',
      },
    };
  }

  // 17. Addition & Subtraction
  if (txt.includes('خط الأعداد')) {
    return {
      icon: '🐇',
      labEngine: 'number_line',
      config: { lineMode: 'bunny_hop', min: 0, max: 20 },
    };
  }
  if (txt.includes('الطرح') || txt.includes('طرح')) {
    if (grade >= 2) {
      return {
        icon: '➖',
        labEngine: 'column_arithmetic_lab',
        config: {
          variant: grade === 2 && !txt.includes('3 أرقام') ? 'sub_2digit_borrow' : 'add_sub_3digit',
          operation: 'sub',
          defaultA: 64,
          defaultB: 28,
        },
      };
    }
    return {
      icon: '➖',
      labEngine: 'add_sub_stage',
      config: { operation: 'sub', maxSum: 12, storyMode: 'sub_story' },
    };
  }
  if (txt.includes('الجمع') || txt.includes('جمع')) {
    if (grade >= 2) {
      return {
        icon: '➕',
        labEngine: 'column_arithmetic_lab',
        config: {
          variant: grade === 2 && !txt.includes('3 أرقام') ? 'add_2digit_regroup' : 'add_sub_3digit',
          operation: 'add',
          defaultA: 37,
          defaultB: 25,
        },
      };
    }
    return {
      icon: '➕',
      labEngine: 'add_sub_stage',
      config: { operation: 'add', maxSum: 12, storyMode: 'add_story' },
    };
  }

  // 18. Counting & Reading/Writing early numbers (Grade 1)
  if (txt.includes('قراءة') && txt.includes('كتابت')) {
    return {
      icon: '✍️',
      labEngine: 'tracing_pad',
      config: { digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], showZeroBasket: true },
    };
  }
  if (txt.includes('الأعداد') || txt.includes('العددان')) {
    return {
      icon: '🍎',
      labEngine: 'counting_frame',
      config: {
        variant: 'ten_frame',
        frameSize: txt.includes('20') || txt.includes('18') || txt.includes('16') || txt.includes('13') || txt.includes('11') ? 20 : 10,
        targetNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      },
    };
  }

  // Fallback smart lab by grade
  if (grade >= 4) {
    return {
      icon: '📘',
      labEngine: 'bar_model_solver',
      config: { variant: 'bar_model_unknown_g4' },
    };
  }
  return {
    icon: '🧮',
    labEngine: 'add_sub_stage',
    config: { operation: 'both', maxSum: 20, storyMode: 'dual_within_20' },
  };
}

/** Concise helper to construct a SaudiChapter cleanly with auto-inferred interactive lab */
export function buildSaudiChapter(
  grade: 1 | 2 | 3 | 4 | 5 | 6,
  id: string,
  numberLabelAr: string,
  titleAr: string,
  items: Array<[string, string]>
): SaudiChapter {
  return {
    id,
    numberLabelAr,
    titleAr,
    lessons: items.map(([lessonTitle, explanation], idx) => {
      const { icon, labEngine, config } = inferSaudiLessonLab(grade, titleAr, lessonTitle);
      return {
        id: `${id}-l${idx + 1}`,
        titleAr: lessonTitle,
        explanationAr: explanation,
        icon,
        labEngine,
        config,
      };
    }),
  };
}
