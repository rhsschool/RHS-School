export type CurriculumGradeId =
  | 'kg1'
  | 'kg2'
  | 'grade1'
  | 'grade2'
  | 'grade3'
  | 'grade4'
  | 'grade5'
  | 'grade6'
  | 'prep1'
  | 'prep2'
  | 'prep3';

export type CurriculumTermId = 'term1' | 'term2';

export type LabEngineId =
  | 'counting_frame'
  | 'shape_lab'
  | 'sorting_machine'
  | 'pattern_lab'
  | 'number_line'
  | 'tracing_pad'
  | 'balance_scale'
  | 'length_ruler'
  | 'number_bonds'
  | 'add_sub_stage'
  | 'egyptian_money_shop'
  | 'data_graph_lab'
  | 'hundred_chart'
  | 'revision_wheel'
  // Primary Grades 1–6 Engines
  | 'place_value_house'
  | 'column_arithmetic_lab'
  | 'realistic_clock_lab'
  | 'graduated_cylinder_lab'
  | 'ruler_measurement_lab'
  | 'area_model_lab'
  | 'bar_model_solver'
  | 'factor_tree_venn_lab'
  | 'decimal_grid_lab'
  | 'rational_number_line'
  | 'algebra_balance_scale'
  | 'inequality_grapher'
  | 'coordinate_function_lab'
  | 'statistics_box_histogram_lab'
  | 'data_balance_beam_lab'
  // Preparatory Stage Grades 1–3 Prep Engines
  | 'prep_proportion_lab'
  | 'prep_venn_sets_lab'
  | 'prep_signed_ops_lab'
  | 'prep_algebra_expr_lab'
  | 'prep_stats_lab'
  | 'prep_angles_parallel_lab'
  | 'prep_triangle_quad_polygon_lab'
  | 'prep_coord_line_lab'
  | 'prep_real_intervals_lab'
  | 'prep_factoring_lab'
  | 'prep_functions_rational_lab'
  | 'prep_similarity_trig_lab';

export interface LabConfig {
  // General & counting_frame
  variant?: string;
  minCount?: number;
  maxCount?: number;
  targetNumbers?: number[];
  frameSize?: 5 | 10 | 20;
  showDots?: boolean;
  // shape_lab
  shapes?: Array<'circle' | 'triangle' | 'square' | 'rectangle' | 'cube' | 'sphere' | 'cylinder' | 'cone'>;
  allowCompose?: boolean;
  compareFlatAndSolid?: boolean;
  includeMiddle?: boolean;
  includeLeftRight?: boolean;
  showVertices?: boolean;
  // sorting_machine
  sortMode?: 'shape_color' | 'size' | 'shape_size' | 'triple_attr' | 'color_sort' | 'equal_groups';
  // pattern_lab
  patterns?: Array<'AB' | 'AAB' | 'ABC'>;
  // tracing_pad
  digits?: number[];
  showZeroBasket?: boolean;
  // number_line
  min?: number;
  max?: number;
  step?: number;
  lineMode?: 'bunny_hop' | 'more_less' | 'compare' | 'order_train' | 'ordinal_race';
  compareFocus?: 'equal' | 'less' | 'greater' | 'all';
  maxOrdinal?: 5 | 10;
  step2?: boolean;
  skipCount?: boolean;
  // balance_scale
  scaleMode?: 'heavier_lighter' | 'compare_weights';
  // length_ruler
  lengthMode?: 'shorter_longer' | 'measure_units' | 'order_lengths';
  unitKind?: 'paperclip' | 'cube';
  // number_bonds
  targetWhole?: number;
  targetChoices?: number[];
  bondMode?: 'make_ten' | 'bonds' | 'missing_part';
  // add_sub_stage
  maxSum?: number;
  operation?: 'add' | 'sub' | 'both';
  storyMode?:
    | 'add_story'
    | 'sub_story'
    | 'add_or_sub_chooser'
    | 'difference_bars'
    | 'sentence_builder'
    | 'compare_sums'
    | 'make_ten_add'
    | 'dual_within_20';
  // egyptian_money_shop
  denominations?: Array<1 | 5 | 10 | 20>;
  moneyMode?: 'shop' | 'size_price' | 'market_change' | 'combo_tray' | 'exchange_note' | 'notes_matcher';
  targetNote?: 10 | 20;
  // data_graph_lab
  allowBarToggle?: boolean;
  analyzeMode?: boolean;
  // hundred_chart
  focusStart?: number;
  focusEnd?: number;
  maxDisplay?: number;
  chartMode?: 'chart' | 'missing_20' | 'skip_2' | 'backward';
  // revision_wheel
  grade?: CurriculumGradeId;
  term?: CurriculumTermId;
  revisionVariant?: 'prestudy' | 'exercise' | 'final';
  topicsAr?: string[];
  topicsEn?: string[];
  // Primary 1–6 extended parameters
  maxPlace?: number;
  defaultA?: number;
  defaultB?: number;
  unitFocus?: 'length' | 'mass' | 'capacity' | 'time' | 'all';
  allowRemainders?: boolean;
  maxDecimalPlaces?: 1 | 2 | 3;
  practiceTopic?: string;
}

export interface SecondaryLabSpec {
  labEngine: LabEngineId;
  labelAr: string;
  labelEn: string;
  config: LabConfig;
}

export interface CurriculumLesson {
  id: string;
  lessonRangeAr: string;
  lessonRangeEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  icon: string;
  labEngine: LabEngineId;
  config: LabConfig;
  secondaryEngine?: SecondaryLabSpec;
}

export interface CurriculumChapter {
  id: string;
  titleAr: string;
  titleEn: string;
  rangeAr: string;
  rangeEn: string;
  lessons: CurriculumLesson[];
}

export interface CurriculumConcept {
  id: string;
  titleAr: string;
  titleEn: string;
  lessons: CurriculumLesson[];
}

export interface CurriculumUnit {
  id: string;
  titleAr: string;
  titleEn: string;
  concepts: CurriculumConcept[];
}

export interface CurriculumAxis {
  id: string;
  titleAr: string;
  titleEn: string;
  units: CurriculumUnit[];
}

export interface CurriculumTerm {
  id: CurriculumTermId;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  chapters: CurriculumChapter[];
  axes?: CurriculumAxis[];
}

export interface CurriculumGrade {
  id: CurriculumGradeId;
  stageGroup?: 'kg' | 'primary' | 'prep';
  badgeText?: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  accentFrom: string;
  accentTo: string;
  availableTerms?: CurriculumTermId[];
  terms: Record<CurriculumTermId, CurriculumTerm>;
}
