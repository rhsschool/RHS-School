import { LabConfig, LabEngineId, SecondaryLabSpec } from './curriculumTypes';

export type CurriculumCountry = 'egypt' | 'saudi' | 'uae';

export interface LessonPathwayContext {
  id: string;
  country: CurriculumCountry;
  gradeLabelAr: string;
  gradeLabelEn: string;
  gradeNumber: number; // 0 for KG, 1..9 for Grades 1..9 / Prep 1..3, 10..12 for Sec 1..3
  termLabelAr: string;
  termLabelEn: string;
  unitLabelAr: string;
  unitLabelEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  icon: string;
  labEngine: LabEngineId;
  config: LabConfig;
  secondaryEngine?: SecondaryLabSpec;
}

export interface PathwayChoiceQuestion {
  id: string;
  tier?: 'basic' | 'applied' | 'challenge';
  sectionLabelAr?: string;
  sectionLabelEn?: string;
  sourceTagAr?: string;
  sourceTagEn?: string;
  promptAr: string;
  promptEn: string;
  formula?: string;
  options: Array<{ id: string; labelAr: string; labelEn: string }>;
  correctId: string;
  stepsAr: string[];
  stepsEn: string[];
}

export interface SolvedExampleItem {
  id: string;
  level: 'easy' | 'medium' | 'advanced';
  levelLabelAr: string;
  levelLabelEn: string;
  sourceTagAr: string;
  sourceTagEn: string;
  problemAr: string;
  problemEn: string;
  formula?: string;
  stepsAr: string[];
  stepsEn: string[];
  finalAnswerAr: string;
  finalAnswerEn: string;
}

export interface CommonTrapItem {
  id: string;
  titleAr: string;
  titleEn: string;
  wrongAr: string;
  wrongEn: string;
  rightAr: string;
  rightEn: string;
  tipAr: string;
  tipEn: string;
}

export interface HomeworkQuestionItem {
  id: string;
  sectionAr: string;
  sectionEn: string;
  sourceTagAr: string;
  sourceTagEn: string;
  questionAr: string;
  questionEn: string;
  formula?: string;
  options?: Array<{ labelAr: string; labelEn: string }>;
  answerAr: string;
  answerEn: string;
  solutionStepsAr: string[];
  solutionStepsEn: string[];
}

export type HookIllustrationKind =
  | 'fractions_pizza'
  | 'balance_equation'
  | 'number_line_hop'
  | 'geometry_angles'
  | 'coordinate_map'
  | 'shopping_money'
  | 'place_value_towers'
  | 'area_garden'
  | 'venn_groups'
  | 'stats_chart'
  | 'clock_schedule'
  | 'measurement_lab';

export interface LessonPathwayBundle {
  topicKey: string;
  countryTagAr: string;
  countryTagEn: string;
  // Station 1: Warm-up & Hook
  hook: {
    illustration: HookIllustrationKind;
    badgeAr: string;
    badgeEn: string;
    storyTitleAr: string;
    storyTitleEn: string;
    storyBodyAr: string;
    storyBodyEn: string;
    curiosityPromptAr: string;
    curiosityPromptEn: string;
    priorQuestion: PathwayChoiceQuestion;
  };
  // Station 2: Visual Explanation Card (Step-by-step Reveal)
  explanation: {
    coreConceptAr: string;
    coreConceptEn: string;
    goldenRuleTitleAr: string;
    goldenRuleTitleEn: string;
    goldenRuleFormula: string;
    goldenRuleNoteAr: string;
    goldenRuleNoteEn: string;
    visualStepsAr: Array<{ heading: string; detail: string; formula?: string }>;
    visualStepsEn: Array<{ heading: string; detail: string; formula?: string }>;
  };
  // Station 3: Interactive Math Lab guidance
  labBrief: {
    goalAr: string;
    goalEn: string;
    teacherActionsAr: string[];
    teacherActionsEn: string[];
  };
  // Station 4: Graduated Solved Examples + Common Traps
  examples: SolvedExampleItem[];
  traps: CommonTrapItem[];
  // Station 5: Tiered Exercises + High-Order Challenge
  exercises: PathwayChoiceQuestion[];
  // Station 6: Exit Ticket + 1-Page Visual Summary + Comprehensive Homework
  exitTicket: PathwayChoiceQuestion[];
  summary: {
    headlineAr: string;
    headlineEn: string;
    keyLawsAr: Array<{ label: string; value: string }>;
    keyLawsEn: Array<{ label: string; value: string }>;
    quickChecklistAr: string[];
    quickChecklistEn: string[];
    examTipAr: string;
    examTipEn: string;
  };
  homework: {
    versionLabelAr: string;
    versionLabelEn: string;
    coverageNoteAr: string;
    coverageNoteEn: string;
    items: HomeworkQuestionItem[];
  };
}
