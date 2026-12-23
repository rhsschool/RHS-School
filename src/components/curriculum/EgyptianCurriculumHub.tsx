import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gamepad2,
  Home,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import {
  CURRICULUM_REGISTRY,
  CurriculumAxis,
  CurriculumGradeId,
  CurriculumLesson,
  CurriculumTermId,
  LabConfig,
  LabEngineId,
} from '../../data/egyptianCurriculum';
import {
  CountingFrameLab,
  ShapeAndSpatialLab,
  SortingAndPatternLab,
  TracingPadLab,
} from './labEnginesPartA';
import {
  NumberLineAndOrderLab,
  BalanceScaleLab,
  LengthRulerLab,
  NumberBondsLab,
} from './labEnginesPartB';
import {
  AddSubStageLab,
  EgyptianMoneyShopLab,
  DataGraphLab,
  HundredChartLab,
  RevisionWheelLab,
} from './labEnginesPartC';
import {
  ColumnArithmeticLab,
  GraduatedCylinderLab,
  PlaceValueHouseLab,
  RealisticClockLab,
  RulerMeasurementLab,
} from './primaryLabsA';
import {
  AreaModelAndOpsLab,
  BarModelAndMentalLab,
  DecimalGridLab,
  FactorTreeVennLab,
} from './primaryLabsB';
import {
  AlgebraBalanceAndInequalityLab,
  CoordinateFunctionLab,
  DataBalanceBeamLab,
  RationalNumberLineLab,
  StatisticsHistogramBoxLab,
} from './primaryLabsC';
import {
  PrepProportionLab,
  PrepVennSetsLab,
  PrepSignedOpsLab,
  PrepAlgebraExprLab,
} from './prepLabsA';
import { PrepRealIntervalsLab, PrepFactoringLab } from './prepLabsB';
import { PrepAnglesParallelLab, PrepTriangleQuadPolygonLab } from './prepLabsC';
import { PrepCoordLineLab, PrepSimilarityTrigLab } from './prepLabsD';
import { PrepFunctionsRationalLab, PrepStatsLab } from './prepLabsE';
import { LessonPracticeQuiz } from './LessonPracticeQuiz';
import { SaudiCurriculumExplorer } from './SaudiCurriculumExplorer';
import { UaeCurriculumExplorer } from './UaeCurriculumExplorer';
import { EgyptianEnglishSuite } from './EgyptianEnglishSuite';
import { EgyptianArabicSuite } from './EgyptianArabicSuite';
import { LessonPathwayContext } from '../../data/lessonPathwayTypes';

export type CurriculumNavStep =
  | 'main_menu'
  | 'math_grades'
  | 'lessons'
  | 'saudi_curriculum'
  | 'uae_curriculum'
  | 'egyptian_english'
  | 'egyptian_arabic';

interface EgyptianCurriculumHubProps {
  language: Language;
  numeralMode: NumeralMode;
  initialStep?: CurriculumNavStep;
  onClose: () => void;
  onLaunchLessonPathway?: (ctx: LessonPathwayContext) => void;
  onInsertText?: (txt: string) => void;
  onInsertImage?: (dataUrl: string, width: number, height: number, label: string) => void;
  onToggleLanguage?: () => void;
  onToggleNumeralMode?: () => void;
  onAwardStar?: (reason?: string) => void;
  onCelebrate?: () => void;
}

const EGYPT_GRADE_NUMBER_MAP: Record<CurriculumGradeId, number> = {
  kg1: 0,
  kg2: 0,
  grade1: 1,
  grade2: 2,
  grade3: 3,
  grade4: 4,
  grade5: 5,
  grade6: 6,
  prep1: 7,
  prep2: 8,
  prep3: 9,
};

const ALL_GRADE_IDS: CurriculumGradeId[] = [
  'kg1',
  'kg2',
  'grade1',
  'grade2',
  'grade3',
  'grade4',
  'grade5',
  'grade6',
  'prep1',
  'prep2',
  'prep3',
];

const SHORT_GRADE_BADGE: Record<CurriculumGradeId, string> = {
  kg1: 'KG1',
  kg2: 'KG2',
  grade1: 'P1',
  grade2: 'P2',
  grade3: 'P3',
  grade4: 'P4',
  grade5: 'P5',
  grade6: 'P6',
  prep1: '1P',
  prep2: '2P',
  prep3: '3P',
};

export function renderLabEngine(
  labEngine: LabEngineId,
  config: LabConfig,
  language: Language,
  numeralMode: NumeralMode,
  resetSignal: number
) {
  const props = { config, language, numeralMode, resetSignal };
  switch (labEngine) {
    case 'counting_frame':
      return <CountingFrameLab {...props} />;
    case 'shape_lab':
      return <ShapeAndSpatialLab {...props} />;
    case 'sorting_machine':
      return <SortingAndPatternLab {...props} isPattern={false} />;
    case 'pattern_lab':
      return <SortingAndPatternLab {...props} isPattern />;
    case 'tracing_pad':
      return <TracingPadLab {...props} />;
    case 'number_line':
      return <NumberLineAndOrderLab {...props} />;
    case 'balance_scale':
      return <BalanceScaleLab {...props} />;
    case 'length_ruler':
      return <LengthRulerLab {...props} />;
    case 'number_bonds':
      return <NumberBondsLab {...props} />;
    case 'add_sub_stage':
      return <AddSubStageLab {...props} />;
    case 'egyptian_money_shop':
      return <EgyptianMoneyShopLab {...props} />;
    case 'data_graph_lab':
      return <DataGraphLab {...props} />;
    case 'hundred_chart':
      return <HundredChartLab {...props} />;
    case 'revision_wheel':
      return <RevisionWheelLab {...props} />;
    // Primary 1–6 Engines
    case 'place_value_house':
      return <PlaceValueHouseLab {...props} />;
    case 'column_arithmetic_lab':
      return <ColumnArithmeticLab {...props} />;
    case 'realistic_clock_lab':
      return <RealisticClockLab {...props} />;
    case 'graduated_cylinder_lab':
      return <GraduatedCylinderLab {...props} />;
    case 'ruler_measurement_lab':
      return <RulerMeasurementLab {...props} />;
    case 'area_model_lab':
      return <AreaModelAndOpsLab {...props} />;
    case 'bar_model_solver':
      return <BarModelAndMentalLab {...props} />;
    case 'factor_tree_venn_lab':
      return <FactorTreeVennLab {...props} />;
    case 'decimal_grid_lab':
      return <DecimalGridLab {...props} />;
    case 'rational_number_line':
      return <RationalNumberLineLab {...props} />;
    case 'algebra_balance_scale':
      return <AlgebraBalanceAndInequalityLab {...props} mode="scale" />;
    case 'inequality_grapher':
      return <AlgebraBalanceAndInequalityLab {...props} mode="inequality" />;
    case 'coordinate_function_lab':
      return <CoordinateFunctionLab {...props} />;
    case 'statistics_box_histogram_lab':
      return <StatisticsHistogramBoxLab {...props} />;
    case 'data_balance_beam_lab':
      return <DataBalanceBeamLab {...props} />;
    // Preparatory Stage (Grades 1–3 Prep) Engines
    case 'prep_proportion_lab':
      return <PrepProportionLab {...props} />;
    case 'prep_venn_sets_lab':
      return <PrepVennSetsLab {...props} />;
    case 'prep_signed_ops_lab':
      return <PrepSignedOpsLab {...props} />;
    case 'prep_algebra_expr_lab':
      return <PrepAlgebraExprLab {...props} />;
    case 'prep_real_intervals_lab':
      return <PrepRealIntervalsLab {...props} />;
    case 'prep_factoring_lab':
      return <PrepFactoringLab {...props} />;
    case 'prep_angles_parallel_lab':
      return <PrepAnglesParallelLab {...props} />;
    case 'prep_triangle_quad_polygon_lab':
      return <PrepTriangleQuadPolygonLab {...props} />;
    case 'prep_coord_line_lab':
      return <PrepCoordLineLab {...props} />;
    case 'prep_similarity_trig_lab':
      return <PrepSimilarityTrigLab {...props} />;
    case 'prep_functions_rational_lab':
      return <PrepFunctionsRationalLab {...props} />;
    case 'prep_stats_lab':
      return <PrepStatsLab {...props} />;
  }
}

export const EgyptianCurriculumHub: React.FC<EgyptianCurriculumHubProps> = ({
  language,
  numeralMode,
  initialStep = 'main_menu',
  onClose,
  onLaunchLessonPathway,
  onInsertText,
  onInsertImage,
  onToggleLanguage,
  onToggleNumeralMode,
  onAwardStar,
  onCelebrate,
}) => {
  const isAr = language === 'ar';
  const [navStep, setNavStep] = useState<CurriculumNavStep>(initialStep);
  const [selectedGrade, setSelectedGrade] = useState<CurriculumGradeId>('kg1');
  const [selectedTerm, setSelectedTerm] = useState<CurriculumTermId>('term1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeLesson, setActiveLesson] = useState<CurriculumLesson | null>(null);
  const [labMode, setLabMode] = useState<'explore' | 'practice'>('explore');
  const [useSecondarySubLab, setUseSecondarySubLab] = useState<boolean>(false);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [audioMuted, setAudioMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [collapsedChapterIds, setCollapsedChapterIds] = useState<Record<string, boolean>>({});

  const gradeObj = CURRICULUM_REGISTRY[selectedGrade];
  const availableTerms = gradeObj.availableTerms || ['term1', 'term2'];
  const effectiveTerm: CurriculumTermId = availableTerms.includes(selectedTerm)
    ? selectedTerm
    : availableTerms[0];
  const termObj = gradeObj.terms[effectiveTerm];

  const isPrimary1to3 =
    selectedGrade === 'grade1' ||
    selectedGrade === 'grade2' ||
    selectedGrade === 'grade3' ||
    selectedGrade.startsWith('prep');
  const isPrimary4to6 = selectedGrade === 'grade4' || selectedGrade === 'grade5' || selectedGrade === 'grade6';

  const handleToggleAudio = () => {
    const nextMuted = !audioMuted;
    soundEngine.setMuted(nextMuted);
    setAudioMuted(nextMuted);
    if (!nextMuted) soundEngine.playClick();
  };

  const openLessonLab = (lesson: CurriculumLesson) => {
    if (onLaunchLessonPathway) {
      soundEngine.playCheck();
      onLaunchLessonPathway({
        id: lesson.id,
        country: 'egypt',
        gradeLabelAr: gradeObj.titleAr,
        gradeLabelEn: gradeObj.titleEn,
        gradeNumber: EGYPT_GRADE_NUMBER_MAP[selectedGrade] ?? 1,
        termLabelAr: termObj.titleAr,
        termLabelEn: termObj.titleEn,
        unitLabelAr: lesson.lessonRangeAr,
        unitLabelEn: lesson.lessonRangeEn,
        titleAr: lesson.titleAr,
        titleEn: lesson.titleEn,
        descAr: lesson.descAr,
        descEn: lesson.descEn,
        icon: lesson.icon,
        labEngine: lesson.labEngine,
        config: lesson.config,
        secondaryEngine: lesson.secondaryEngine,
      });
      return;
    }
    soundEngine.playClick();
    setActiveLesson(lesson);
    setLabMode('explore');
    setUseSecondarySubLab(false);
    setResetSignal((r) => r + 1);
  };

  const matchesQuery = (ls: CurriculumLesson, q: string) =>
    ls.titleAr.toLowerCase().includes(q) ||
    ls.titleEn.toLowerCase().includes(q) ||
    ls.lessonRangeAr.toLowerCase().includes(q) ||
    ls.lessonRangeEn.toLowerCase().includes(q) ||
    ls.descAr.toLowerCase().includes(q) ||
    ls.descEn.toLowerCase().includes(q);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return termObj.chapters;
    return termObj.chapters
      .map((ch) => ({
        ...ch,
        lessons: ch.lessons.filter((ls) => matchesQuery(ls, q)),
      }))
      .filter((ch) => ch.lessons.length > 0);
  }, [termObj, searchQuery]);

  const filteredAxes: CurriculumAxis[] = useMemo(() => {
    if (!termObj.axes) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return termObj.axes;
    return termObj.axes
      .map((ax) => ({
        ...ax,
        units: ax.units
          .map((u) => ({
            ...u,
            concepts: u.concepts
              .map((c) => ({
                ...c,
                lessons: c.lessons.filter((ls) => matchesQuery(ls, q)),
              }))
              .filter((c) => c.lessons.length > 0),
          }))
          .filter((u) => u.concepts.length > 0),
      }))
      .filter((ax) => ax.units.length > 0);
  }, [termObj, searchQuery]);

  const totalLessonsCount = useMemo(
    () => termObj.chapters.reduce((s, ch) => s + ch.lessons.length, 0),
    [termObj]
  );

  const renderLessonCard = (lesson: CurriculumLesson) => (
    <button
      key={lesson.id}
      type="button"
      onClick={() => openLessonLab(lesson)}
      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-500 hover:shadow-sm text-start transition-all flex flex-col justify-between gap-2.5 group"
    >
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-bold">
          <span>
            {formatNum(isAr ? lesson.lessonRangeAr : lesson.lessonRangeEn, numeralMode)}
          </span>
          <span className="text-xl" aria-hidden="true">
            {lesson.icon}
          </span>
        </div>

        <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 leading-snug">
          {formatNum(isAr ? lesson.titleAr : lesson.titleEn, numeralMode)}
        </h4>

        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
          {isAr ? lesson.titleEn : lesson.titleAr}
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
          {formatNum(isAr ? lesson.descAr : lesson.descEn, numeralMode)}
        </p>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-black text-sky-600 dark:text-sky-400">
        <span>{isAr ? 'افتح المختبر التفاعلي' : 'Open Interactive Lab'}</span>
        {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </div>
    </button>
  );

  // =======================================================
  // SAUDI MATH CURRICULUM (1–6 · 1448H) EXPLORER VIEW
  // =======================================================
  if (navStep === 'saudi_curriculum') {
    return (
      <SaudiCurriculumExplorer
        language={language}
        numeralMode={numeralMode}
        onClose={onClose}
        onBackToMainMenu={() => setNavStep('main_menu')}
        onLaunchLessonPathway={onLaunchLessonPathway}
        onInsertText={onInsertText}
        onInsertImage={onInsertImage}
        onToggleLanguage={onToggleLanguage}
        onToggleNumeralMode={onToggleNumeralMode}
        onAwardStar={onAwardStar}
        onCelebrate={onCelebrate}
      />
    );
  }

  // =======================================================
  // UAE MATH CURRICULUM (1–9) EXPLORER VIEW
  // =======================================================
  if (navStep === 'uae_curriculum') {
    return (
      <UaeCurriculumExplorer
        language={language}
        numeralMode={numeralMode}
        onClose={onClose}
        onBackToMainMenu={() => setNavStep('main_menu')}
        onSelectLessonPathway={(ctx) => onLaunchLessonPathway?.(ctx)}
        onToggleLanguage={onToggleLanguage}
        onToggleNumeralMode={onToggleNumeralMode}
      />
    );
  }

  // =======================================================
  // EGYPTIAN ENGLISH INTERACTIVE SUITE
  // =======================================================
  if (navStep === 'egyptian_english') {
    return (
      <EgyptianEnglishSuite
        language={language}
        onClose={onClose}
        onBackToMenu={() => setNavStep('main_menu')}
        onInsertText={onInsertText}
        onInsertImage={onInsertImage}
        onAwardStar={onAwardStar}
        onCelebrate={onCelebrate}
      />
    );
  }

  // =======================================================
  // EGYPTIAN ARABIC INTERACTIVE SUITE
  // =======================================================
  if (navStep === 'egyptian_arabic') {
    return (
      <EgyptianArabicSuite
        language={language}
        onClose={onClose}
        onBackToMenu={() => setNavStep('main_menu')}
        onInsertText={onInsertText}
        onInsertImage={onInsertImage}
        onAwardStar={onAwardStar}
        onCelebrate={onCelebrate}
      />
    );
  }

  // =======================================================
  // ACTIVE INTERACTIVE LESSON LAB VIEW
  // =======================================================
  if (activeLesson) {
    const activeSpec =
      useSecondarySubLab && activeLesson.secondaryEngine
        ? activeLesson.secondaryEngine
        : { labEngine: activeLesson.labEngine, config: activeLesson.config };

    return (
      <div className="flex flex-col h-full min-h-0">
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveLesson(null);
                setUseSecondarySubLab(false);
              }}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold flex items-center gap-1.5 hover:border-sky-400 shrink-0 whitespace-nowrap"
            >
              {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{isAr ? 'العودة للدروس' : 'Back to Lessons'}</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span>{SHORT_GRADE_BADGE[selectedGrade]}</span>
                <span aria-hidden="true">·</span>
                <span>{isAr ? termObj.titleAr : termObj.titleEn}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatNum(
                    isAr ? activeLesson.lessonRangeAr : activeLesson.lessonRangeEn,
                    numeralMode
                  )}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                {formatNum(isAr ? activeLesson.titleAr : activeLesson.titleEn, numeralMode)}
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                {isAr ? activeLesson.titleEn : activeLesson.titleAr}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setLabMode('explore');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  labMode === 'explore'
                    ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAr ? 'مختبر الشرح التفاعلي' : 'Explore Mode'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setLabMode('practice');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  labMode === 'practice'
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'تحدي التطبيق السريع' : 'Practice Mode'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleAudio}
              title={audioMuted ? (isAr ? 'تشغيل الصوت' : 'Unmute Audio') : isAr ? 'كتم الصوت' : 'Mute Audio'}
              className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1 ${
                audioMuted
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-600'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{audioMuted ? (isAr ? 'صامت' : 'Muted') : isAr ? 'صوت' : 'SFX'}</span>
            </button>

            {onToggleLanguage && (
              <button
                type="button"
                onClick={onToggleLanguage}
                className="px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold"
              >
                {isAr ? 'EN' : 'عربي'}
              </button>
            )}
            {onToggleNumeralMode && (
              <button
                type="button"
                onClick={onToggleNumeralMode}
                className="px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black font-mono-num"
              >
                {numeralMode === 'western' ? '٠١٢٣' : '0123'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setResetSignal((r) => r + 1);
              }}
              className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? 'إغلاق' : 'Close'}
              className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {labMode === 'explore' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
                  {formatNum(isAr ? activeLesson.descAr : activeLesson.descEn, numeralMode)}
                </p>

                {activeLesson.secondaryEngine && (
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setUseSecondarySubLab(false);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                        !useSecondarySubLab
                          ? 'bg-white dark:bg-slate-700 text-sky-600 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isAr ? 'النشاط الأساسي' : 'Main Activity'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setUseSecondarySubLab(true);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                        useSecondarySubLab
                          ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isAr
                        ? activeLesson.secondaryEngine.labelAr
                        : activeLesson.secondaryEngine.labelEn}
                    </button>
                  </div>
                )}
              </div>

              {renderLabEngine(
                activeSpec.labEngine,
                activeSpec.config,
                language,
                numeralMode,
                resetSignal
              )}
            </>
          ) : (
            <LessonPracticeQuiz
              key={`${activeLesson.id}-${resetSignal}`}
              lesson={activeLesson}
              language={language}
              numeralMode={numeralMode}
              onAwardStar={onAwardStar}
              onCelebrate={onCelebrate}
            />
          )}
        </div>
      </div>
    );
  }

  // =======================================================
  // NAVIGATION HIERARCHY: MAIN MENU -> EGYPTIAN CURRICULUM -> MATH -> GRADES -> LESSONS
  // =======================================================
  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Top Bar + Breadcrumb */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setNavStep('main_menu');
              }}
              className={`hover:text-sky-600 flex items-center gap-1 whitespace-nowrap ${
                navStep === 'main_menu' ? 'text-sky-600 font-black' : ''
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isAr ? 'القائمة الرئيسية' : 'Main Menu'}</span>
            </button>

            {(navStep === 'math_grades' || navStep === 'lessons') && (
              <>
                {isAr ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setNavStep('math_grades');
                  }}
                  className={`hover:text-sky-600 whitespace-nowrap ${
                    navStep === 'math_grades' ? 'text-sky-600 font-black' : ''
                  }`}
                >
                  {isAr ? 'المنهج المصري · الرياضيات / Math' : 'Egyptian Math Curriculum'}
                </button>
              </>
            )}

            {navStep === 'lessons' && (
              <>
                {isAr ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                <span className="text-slate-900 dark:text-white font-black whitespace-nowrap">
                  {SHORT_GRADE_BADGE[selectedGrade]}
                </span>
              </>
            )}
          </div>

          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
            {navStep === 'main_menu'
              ? isAr
                ? 'القائمة الرئيسية لمناهج الرياضيات التفاعلية'
                : 'Interactive Math Library · Main Menu'
              : navStep === 'math_grades'
              ? isAr
                ? 'المنهج المصري للرياضيات / Math · اختر الصف الدراسي'
                : 'Egyptian Mathematics · Select Grade Level'
              : isAr
              ? `${gradeObj.titleAr} — ${termObj.titleAr}`
              : `${gradeObj.titleEn} — ${termObj.titleEn}`}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleAudio}
            title={audioMuted ? (isAr ? 'تشغيل الصوت' : 'Unmute Audio') : isAr ? 'كتم الصوت' : 'Mute Audio'}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1 ${
              audioMuted
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-600'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{audioMuted ? (isAr ? 'صامت' : 'Muted') : isAr ? 'الصوت' : 'SFX'}</span>
          </button>

          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold whitespace-nowrap"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>
          )}
          {onToggleNumeralMode && (
            <button
              type="button"
              onClick={onToggleNumeralMode}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black font-mono-num whitespace-nowrap"
            >
              {numeralMode === 'western' ? '٠١٢٣' : '0123'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Stage */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto p-4 sm:p-6">
        {/* STEP 1: MAIN MENU */}
        {navStep === 'main_menu' && (
          <div className="max-w-4xl mx-auto py-4 space-y-5">
            <div className="text-center space-y-1">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                {isAr ? 'اختر المادة أو المنهج التفاعلي' : 'Select Subject or Interactive Curriculum'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'مختبرات الرياضيات التفاعلية إلى جانب اللغة الإنجليزية واللغة العربية للمنهج المصري'
                  : 'Interactive Math Curricula alongside Egyptian English & Arabic Suites'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setNavStep('egyptian_english');
                }}
                className="p-5 rounded-2xl border-2 border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50/90 to-indigo-50/70 dark:from-slate-800 dark:to-slate-900 hover:border-blue-500 text-start transition-all flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shrink-0">
                    EN
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11px] font-bold text-blue-700 dark:text-blue-300">
                      {isAr ? 'المنهج المصري 🇪🇬 · تفاعلي ومصور' : 'Egyptian Curriculum · Interactive'}
                    </div>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {isAr ? 'اللغة الإنجليزية — المنهج المصري' : 'English — Egyptian Curriculum'}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {isAr
                        ? 'الحروف والأصوات والخطين · الجرامر المصور · المحادثات · الكلمات · البراجراف · القاموس'
                        : 'Phonics & Two-Line Board · Grammar · Dialogues · Kids Vocab · Paragraph Builder · Dictionary'}
                    </p>
                  </div>
                </div>
                {isAr ? <ChevronLeft className="w-5 h-5 text-blue-600 shrink-0" /> : <ChevronRight className="w-5 h-5 text-blue-600 shrink-0" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setNavStep('egyptian_arabic');
                }}
                className="p-5 rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/90 to-amber-50/60 dark:from-slate-800 dark:to-slate-900 hover:border-emerald-500 text-start transition-all flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white font-black text-xl font-serif flex items-center justify-center shrink-0">
                    ض
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {isAr ? 'المنهج المصري 🇪🇬 · تفاعلي شامل' : 'Egyptian Curriculum · Comprehensive'}
                    </div>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {isAr ? 'اللغة العربية — المنهج المصري' : 'Arabic — Egyptian Curriculum'}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {isAr
                        ? 'الحروف والرافضة · الإملاء · الترقيم · النحو والعد والمعدود · الصرف · البلاغة · المعجم'
                        : 'Letters & Rejecting 6 · Imla · Punctuation · Nahw & Adad · Sarf · Balagha · Lexicon'}
                    </p>
                  </div>
                </div>
                {isAr ? <ChevronLeft className="w-5 h-5 text-emerald-700 shrink-0" /> : <ChevronRight className="w-5 h-5 text-emerald-700 shrink-0" />}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setNavStep('math_grades');
              }}
              className="w-full p-6 rounded-2xl border-2 border-sky-200 dark:border-sky-800 bg-gradient-to-br from-sky-50/80 to-emerald-50/70 dark:from-slate-800 dark:to-slate-900 hover:border-sky-500 text-start transition-all flex items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                  <Calculator className="w-7 h-7" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-sky-700 dark:text-sky-300">
                    {isAr ? 'المنهج المصري الرسمي 🇪🇬 · KG1 إلى الثالث الإعدادي' : 'Egyptian Official Math Curriculum · KG1 to Prep 3'}
                  </div>
                  <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    {isAr ? 'الرياضيات · المنهج المصري (Math)' : 'Egyptian Math Curriculum (الرياضيات)'}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {isAr
                      ? 'KG1–KG2 + ابتدائي (١–٦) + إعدادي (١–٣) · مختبرات تفاعلية للأعداد والجبر والهندسة والإحصاء وحساب المثلثات'
                      : 'KG1–KG2 + Primary (1–6) + Prep (1–3) · Interactive labs for Arithmetic, Algebra, Geometry, Trig & Statistics'}
                  </p>
                </div>
              </div>
              {isAr ? <ChevronLeft className="w-6 h-6 text-sky-600 shrink-0" /> : <ChevronRight className="w-6 h-6 text-sky-600 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setNavStep('saudi_curriculum');
              }}
              className="w-full p-6 rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/90 to-teal-50/70 dark:from-slate-800 dark:to-slate-900 hover:border-emerald-500 text-start transition-all flex items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <BookOpen className="w-7 h-7" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {formatNum(
                      isAr
                        ? 'المنهج السعودي المحدث 1448هـ · الصفوف 1–6 (الفصلان 1 و 2)'
                        : 'Saudi Curriculum 1448H · Grades 1–6 (Terms 1 & 2)',
                      numeralMode
                    )}
                  </div>
                  <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    {formatNum(
                      isAr ? 'مكتبة المنهج السعودي (1–6)' : 'Saudi Math Curriculum (1–6)',
                      numeralMode
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {isAr
                      ? 'مسار الدرس التفاعلي (6 محطات) + بطاقات الشرح للسبورة + مختبرات تفاعلية + واجبات A4'
                      : '6-Station interactive pathway + board cards + interactive labs & A4 homework'}
                  </p>
                </div>
              </div>
              {isAr ? <ChevronLeft className="w-6 h-6 text-emerald-600 shrink-0" /> : <ChevronRight className="w-6 h-6 text-emerald-600 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setNavStep('uae_curriculum');
              }}
              className="w-full p-6 rounded-2xl border-2 border-teal-200 dark:border-teal-800 bg-gradient-to-br from-teal-50/90 to-cyan-50/70 dark:from-slate-800 dark:to-slate-900 hover:border-teal-500 text-start transition-all flex items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-teal-700 dark:text-teal-300">
                    {formatNum(
                      isAr
                        ? 'المنهج الإماراتي 🇦🇪 · الحلقة 1 و 2 و 3 (الصفوف 1–9)'
                        : 'UAE Ministry Math Curriculum · Grades 1–9 (Terms 1 & 2)',
                      numeralMode
                    )}
                  </div>
                  <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    {formatNum(
                      isAr ? 'مكتبة المنهج الإماراتي (1–9)' : 'UAE Math Curriculum (1–9)',
                      numeralMode
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {isAr
                      ? 'مسار الدرس التفاعلي (6 محطات) ثنائي اللغة · عربي و EN Math · مختبرات وأوراق عمل'
                      : 'Bilingual 6-Station interactive lesson pathway · interactive labs & A4 worksheets'}
                  </p>
                </div>
              </div>
              {isAr ? <ChevronLeft className="w-6 h-6 text-teal-600 shrink-0" /> : <ChevronRight className="w-6 h-6 text-teal-600 shrink-0" />}
            </button>
          </div>
        )}

        {/* STEP 2: SELECT MATH GRADE (KG1–KG2, PRIMARY 1–6, PREP 1–3) */}
        {navStep === 'math_grades' && (
          <div className="max-w-5xl mx-auto py-2 space-y-6">
            {/* KG Stage */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {isAr ? 'مرحلة رياض الأطفال (KG1 & KG2)' : 'Kindergarten Stage (KG1 & KG2)'}
                </h3>
                <span className="text-xs font-bold text-slate-500">
                  {isAr ? 'الترم الأول والترم الثاني' : 'Term 1 & Term 2'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(['kg1', 'kg2'] as const).map((gId) => {
                  const g = CURRICULUM_REGISTRY[gId];
                  const t1Count = g.terms.term1.chapters.reduce((s, c) => s + c.lessons.length, 0);
                  const t2Count = g.terms.term2.chapters.reduce((s, c) => s + c.lessons.length, 0);
                  return (
                    <button
                      key={gId}
                      type="button"
                      onClick={() => {
                        soundEngine.playCheck();
                        setSelectedGrade(gId);
                        setSelectedTerm('term1');
                        setSearchQuery('');
                        setNavStep('lessons');
                      }}
                      className="p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-500 text-start transition-all flex flex-col justify-between gap-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          style={{ background: `linear-gradient(135deg, ${g.accentFrom}, ${g.accentTo})` }}
                          className="w-12 h-12 rounded-2xl text-white font-black text-base flex items-center justify-center shrink-0"
                        >
                          {SHORT_GRADE_BADGE[gId]}
                        </div>
                        <BookOpen className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-black text-slate-900 dark:text-white">
                          {isAr ? g.titleAr : g.titleEn}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {formatNum(isAr ? g.subtitleAr : g.subtitleEn, numeralMode)}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-500 font-mono-num">
                        <span>
                          {isAr
                            ? `الترم ١ (${formatNum(t1Count, numeralMode)}) · الترم ٢ (${formatNum(t2Count, numeralMode)})`
                            : `Term 1 (${t1Count}) · Term 2 (${t2Count})`}
                        </span>
                        <span className="text-sky-600 font-black">{isAr ? 'فتح ←' : 'Open →'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Primary Stage (Grades 1 to 6 - Term 1) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {isAr ? 'المرحلة الابتدائية (الصف الأول إلى السادس الابتدائي)' : 'Primary Stage (Grades 1 to 6)'}
                </h3>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {isAr ? 'الترم الأول · مختبرات فيزيائية وصوتية' : 'Term 1 · Audio-Visual Labs'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'] as const).map((gId) => {
                  const g = CURRICULUM_REGISTRY[gId];
                  const t1Count = g.terms.term1.chapters.reduce((s, c) => s + c.lessons.length, 0);
                  return (
                    <button
                      key={gId}
                      type="button"
                      onClick={() => {
                        soundEngine.playCheck();
                        setSelectedGrade(gId);
                        setSelectedTerm('term1');
                        setSearchQuery('');
                        setCollapsedChapterIds({});
                        setNavStep('lessons');
                      }}
                      className="p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-500 text-start transition-all flex flex-col justify-between gap-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          style={{ background: `linear-gradient(135deg, ${g.accentFrom}, ${g.accentTo})` }}
                          className="w-12 h-12 rounded-2xl text-white font-black text-base flex items-center justify-center shrink-0"
                        >
                          {SHORT_GRADE_BADGE[gId]}
                        </div>
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {isAr ? 'الترم ١' : 'Term 1'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                          {isAr ? g.titleAr : g.titleEn}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                          {formatNum(isAr ? g.subtitleAr : g.subtitleEn, numeralMode)}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-500 font-mono-num">
                        <span>
                          {isAr
                            ? `${formatNum(t1Count, numeralMode)} مختبراً تفاعلياً`
                            : `${t1Count} interactive labs`}
                        </span>
                        <span className="text-sky-600 font-black">{isAr ? 'دخول ←' : 'Open →'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Preparatory Stage (Grades 1 to 3 Prep - Term 1) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {isAr ? 'المرحلة الإعدادية (الأول، الثاني، الثالث الإعدادي)' : 'Preparatory Stage (Grades 1 to 3 Prep)'}
                </h3>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  {isAr ? 'الترم الأول · جبر وهندسة وإحصاء وحساب مثلثات' : 'Term 1 · Algebra, Geometry & Trig'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(['prep1', 'prep2', 'prep3'] as const).map((gId) => {
                  const g = CURRICULUM_REGISTRY[gId];
                  const t1Count = g.terms.term1.chapters.reduce((s, c) => s + c.lessons.length, 0);
                  return (
                    <button
                      key={gId}
                      type="button"
                      onClick={() => {
                        soundEngine.playCheck();
                        setSelectedGrade(gId);
                        setSelectedTerm('term1');
                        setSearchQuery('');
                        setCollapsedChapterIds({});
                        setNavStep('lessons');
                      }}
                      className="p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-500 text-start transition-all flex flex-col justify-between gap-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          style={{ background: `linear-gradient(135deg, ${g.accentFrom}, ${g.accentTo})` }}
                          className="w-12 h-12 rounded-2xl text-white font-black text-base flex items-center justify-center shrink-0"
                        >
                          {SHORT_GRADE_BADGE[gId]}
                        </div>
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          {isAr ? 'الترم ١' : 'Term 1'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                          {isAr ? g.titleAr : g.titleEn}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                          {formatNum(isAr ? g.subtitleAr : g.subtitleEn, numeralMode)}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-500 font-mono-num">
                        <span>
                          {isAr
                            ? `${formatNum(t1Count, numeralMode)} مختبراً تفاعلياً`
                            : `${t1Count} interactive labs`}
                        </span>
                        <span className="text-indigo-600 font-black">{isAr ? 'دخول ←' : 'Open →'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* STEP 4: TERM TABS + CHAPTERS / AXES + LESSONS */}
        {navStep === 'lessons' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {/* Quick Grade Switch across KG1–P6 */}
                <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  {ALL_GRADE_IDS.map((gId) => (
                    <button
                      key={gId}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedGrade(gId);
                        setSelectedTerm('term1');
                        setCollapsedChapterIds({});
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-black whitespace-nowrap transition-colors ${
                        selectedGrade === gId
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700'
                      }`}
                    >
                      {SHORT_GRADE_BADGE[gId]}
                    </button>
                  ))}
                </div>

                {/* Term Tabs */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  {availableTerms.map((tId) => {
                    const tObj = gradeObj.terms[tId];
                    return (
                      <button
                        key={tId}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedTerm(tId);
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors ${
                          effectiveTerm === tId
                            ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isAr ? tObj.titleAr : tObj.titleEn}
                        {gradeObj.stageGroup === 'kg' && (
                          <span className="font-normal opacity-80">
                            {' · '}
                            {formatNum(tId === 'term1' ? '1–60' : '61–120', numeralMode)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative min-w-[220px] flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAr ? 'ابحث باسم الدرس أو الوحدة...' : 'Search lessons or units...'}
                  className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {formatNum(isAr ? termObj.subtitleAr : termObj.subtitleEn, numeralMode)}
              <span aria-hidden="true"> · </span>
              {isAr
                ? `${formatNum(totalLessonsCount, numeralMode)} مختبراً تفاعلياً`
                : `${totalLessonsCount} interactive labs`}
            </div>

            {/* PRIMARY 4–6 EXACT HIERARCHY: AXIS -> UNIT -> CONCEPT -> LESSON */}
            {isPrimary4to6 && termObj.axes ? (
              filteredAxes.length === 0 ? (
                <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-700 text-center text-sm font-bold text-slate-500">
                  {isAr ? 'لم يتم العثور على دروس مطابقة للبحث' : 'No matching lessons found'}
                </div>
              ) : (
                <div className="space-y-8">
                  {filteredAxes.map((axis) => (
                    <section key={axis.id} className="space-y-4">
                      <div className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-xs">
                        <h3 className="text-sm sm:text-base font-black">
                          {formatNum(isAr ? axis.titleAr : axis.titleEn, numeralMode)}
                        </h3>
                      </div>

                      <div className="space-y-5 ps-1 sm:ps-3">
                        {axis.units.map((unit) => (
                          <div
                            key={unit.id}
                            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 p-4 space-y-4"
                          >
                            <h4 className="text-sm font-black text-indigo-700 dark:text-indigo-300 border-b border-slate-200 dark:border-slate-800 pb-2">
                              {formatNum(isAr ? unit.titleAr : unit.titleEn, numeralMode)}
                            </h4>

                            {unit.concepts.map((concept) => (
                              <div key={concept.id} className="space-y-2.5">
                                <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                                  {formatNum(isAr ? concept.titleAr : concept.titleEn, numeralMode)}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                  {concept.lessons.map(renderLessonCard)}
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )
            ) : filteredChapters.length === 0 ? (
              <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-700 text-center text-sm font-bold text-slate-500">
                {isAr ? 'لم يتم العثور على دروس مطابقة للبحث' : 'No matching lessons found'}
              </div>
            ) : (
              /* KG1–KG2 & PRIMARY 1–3 CHAPTERS (Expandable Chapter Cards for Primary 1–3) */
              <div className="space-y-5">
                {filteredChapters.map((chapter) => {
                  const isCollapsed = isPrimary1to3 && !searchQuery.trim() && Boolean(collapsedChapterIds[chapter.id]);
                  return (
                    <section
                      key={chapter.id}
                      className={
                        isPrimary1to3
                          ? 'rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 p-4 space-y-3'
                          : 'space-y-3'
                      }
                    >
                      <div
                        onClick={() => {
                          if (!isPrimary1to3) return;
                          soundEngine.playClick();
                          setCollapsedChapterIds((prev) => ({
                            ...prev,
                            [chapter.id]: !prev[chapter.id],
                          }));
                        }}
                        className={`flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-200 dark:border-slate-800 ${
                          isPrimary1to3 ? 'cursor-pointer select-none' : ''
                        }`}
                      >
                        <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <span>{formatNum(isAr ? chapter.titleAr : chapter.titleEn, numeralMode)}</span>
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono-num">
                            {formatNum(isAr ? chapter.rangeAr : chapter.rangeEn, numeralMode)}
                          </span>
                          {isPrimary1to3 && (
                            <span className="p-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                              {isCollapsed ? (
                                <ChevronDown className="w-4 h-4 text-slate-500" />
                              ) : (
                                <ChevronUp className="w-4 h-4 text-slate-500" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      {!isCollapsed && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {chapter.lessons.map(renderLessonCard)}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
