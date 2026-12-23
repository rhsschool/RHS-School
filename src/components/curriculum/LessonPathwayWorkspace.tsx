import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Compass,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FlaskConical,
  GripVertical,
  HelpCircle,
  Layers,
  Maximize2,
  Minimize2,
  MousePointer2,
  Pause,
  PenLine,
  Play,
  Presentation,
  Printer,
  RefreshCw,
  RotateCcw,
  Ruler,
  Star,
  Timer,
  Triangle,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, formatTime, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { ToolType } from '../../types/whiteboard';
import { LessonPathwayContext, PathwayChoiceQuestion } from '../../data/lessonPathwayTypes';
import { generateLessonPathway } from '../../data/lessonPathwayGenerator';
import { MathFormulaText } from './MathFormulaText';
import { HookVisualScene } from './HookVisualScene';
import { exportLessonSheetAsA4Pdf } from '../../utils/homeworkPdfExport';
import { renderLabEngine } from './EgyptianCurriculumHub';

export type PathwayStationId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface LessonPathwayWorkspaceProps {
  lesson: LessonPathwayContext;
  language: Language;
  numeralMode: NumeralMode;
  activeTool: ToolType;
  drawingLocked: boolean;
  onClose: () => void;
  onSwitchLesson: () => void;
  onSetLanguage: (lang: Language) => void;
  onSetNumeralMode: (mode: NumeralMode) => void;
  onInsertText: (txt: string) => void;
  onAwardStar?: (reason?: string) => void;
  onCelebrate?: () => void;
  onToggleCalculator?: () => void;
  onToggleRuler?: () => void;
  onToggleProtractor?: () => void;
  onToggleCompass?: () => void;
  onSetSelectTool?: () => void;
}

const DRAWING_TOOLS = new Set<ToolType>([
  'pen',
  'calligraphy',
  'brush',
  'chalk',
  'highlighter',
  'spray',
  'pixelEraser',
  'objectEraser',
  'shape',
  'text',
  'laser',
]);

export const LessonPathwayWorkspace: React.FC<LessonPathwayWorkspaceProps> = ({
  lesson,
  language,
  numeralMode,
  activeTool,
  drawingLocked,
  onClose,
  onSwitchLesson,
  onSetLanguage,
  onSetNumeralMode,
  onInsertText,
  onAwardStar,
  onCelebrate,
  onToggleCalculator,
  onToggleRuler,
  onToggleProtractor,
  onToggleCompass,
  onSetSelectTool,
}) => {
  const isAr = language === 'ar';
  const [station, setStation] = useState<PathwayStationId>(1);
  const [minimized, setMinimized] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [forceInteract, setForceInteract] = useState(false);

  // Floating position & dimensions inside board workspace
  const [box, setBox] = useState(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const w = Math.min(980, Math.max(360, vw - 160));
    const h = Math.min(640, Math.max(420, vh - 185));
    return {
      x: Math.max(68, Math.round((vw - w) / 2)),
      y: Math.max(16, Math.round((vh - h - 110) / 2)),
      w,
      h,
    };
  });

  // Infinite procedural seeds
  const [seeds, setSeeds] = useState({ hook: 1, example: 1, exercise: 1, homework: 1 });

  // Reset seeds when lesson changes
  useEffect(() => {
    setSeeds({ hook: 1, example: 1, exercise: 1, homework: 1 });
    setStation(1);
    setRevealedSteps(1);
    setExampleRevealMap({});
    setSelectedAnswers({});
    setCheckedQuestions({});
    setExitAnswers({});
    setExitSubmitted(false);
  }, [lesson.id, lesson.country]);

  const bundle = useMemo(() => generateLessonPathway(lesson, seeds), [lesson, seeds]);

  // Station 2: Step-by-step reveal
  const [revealedSteps, setRevealedSteps] = useState(1);

  // Station 3: Lab state
  const [labResetSignal, setLabResetSignal] = useState(0);
  const [useSecondaryLab, setUseSecondaryLab] = useState(false);

  // Station 4: Example progressive reveal steps
  const [exampleRevealMap, setExampleRevealMap] = useState<Record<string, number>>({});

  // Station 1 & 5: Interactive answer state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [exerciseTierFilter, setExerciseTierFilter] = useState<'all' | 'basic' | 'applied' | 'challenge'>('all');

  // Station 6 & 7: Exit Ticket + Summary / Homework + Answer Key
  const [station6SubTab, setStation6SubTab] = useState<'exit' | 'summary'>('exit');
  const [station7SubTab, setStation7SubTab] = useState<'homework' | 'answerKey'>('homework');
  const [exitAnswers, setExitAnswers] = useState<Record<string, string>>({});
  const [exitSubmitted, setExitSubmitted] = useState(false);
  const [exitSecondsLeft, setExitSecondsLeft] = useState(180);
  const [exitTimerRunning, setExitTimerRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!exitTimerRunning) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = window.setInterval(() => {
      setExitSecondsLeft((prev) => {
        if (prev <= 1) {
          setExitTimerRunning(false);
          soundEngine.playCelebration();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [exitTimerRunning]);

  // Pen pass-through logic:
  // When user picks a drawing tool (pen, highlighter, shape, eraser, laser), allow drawing directly over the card unless forceInteract is toggled!
  const isBoardDrawingActive = !drawingLocked && DRAWING_TOOLS.has(activeTool) && !forceInteract;
  const bodyPointerClass = isBoardDrawingActive ? 'pointer-events-none' : 'pointer-events-auto';

  const startDragBox = (e: React.PointerEvent) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = box.x;
    const origY = box.y;
    const onMove = (ev: PointerEvent) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setBox((prev) => ({
        ...prev,
        x: Math.max(8, Math.min(vw - 240, origX + (ev.clientX - startX))),
        y: Math.max(8, Math.min(vh - 120, origY + (ev.clientY - startY))),
      }));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startResizeBox = (e: React.PointerEvent) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = box.w;
    const origH = box.h;
    const onMove = (ev: PointerEvent) => {
      setBox((prev) => ({
        ...prev,
        w: Math.max(360, Math.min(window.innerWidth - 32, origW + (ev.clientX - startX))),
        h: Math.max(340, Math.min(window.innerHeight - 100, origH + (ev.clientY - startY))),
      }));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleSelectOption = (q: PathwayChoiceQuestion, optId: string) => {
    if (checkedQuestions[q.id]) return;
    soundEngine.playClick();
    setSelectedAnswers((p) => ({ ...p, [q.id]: optId }));
  };

  const handleCheckQuestion = (q: PathwayChoiceQuestion) => {
    const picked = selectedAnswers[q.id];
    if (!picked) return;
    setCheckedQuestions((p) => ({ ...p, [q.id]: true }));
    if (picked === q.correctId) {
      soundEngine.playCheck();
      onAwardStar?.(isAr ? lesson.titleAr : lesson.titleEn);
      if (q.tier === 'challenge') onCelebrate?.();
    } else {
      soundEngine.playGentleWrong();
    }
  };

  const countryFlag = lesson.country === 'saudi' ? '🇸🇦' : lesson.country === 'uae' ? '🇦🇪' : '🇪🇬';

  const stationTabs: Array<{ id: PathwayStationId; num: string; labelAr: string; labelEn: string }> = [
    { id: 1, num: '1', labelAr: 'تهيئة', labelEn: 'Warm-up' },
    { id: 2, num: '2', labelAr: 'شرح بصري', labelEn: 'Explain' },
    { id: 3, num: '3', labelAr: 'مختبر حر', labelEn: 'Free Lab' },
    { id: 4, num: '4', labelAr: 'أمثلة وفخاخ', labelEn: 'Examples & Traps' },
    { id: 5, num: '5', labelAr: 'تمرينات', labelEn: 'Exercises' },
    { id: 6, num: '6', labelAr: 'تذكرة خروج', labelEn: 'Exit Ticket' },
    { id: 7, num: '7', labelAr: 'الواجب', labelEn: 'Homework' },
  ];

  // Language & Numeral 3-way switcher required by prompt:
  // (عربي 1,2,3 | عربي ١,٢,٣ | English Math)
  const langModeKey =
    language === 'en' ? 'en' : numeralMode === 'eastern' ? 'ar_eastern' : 'ar_western';

  const applyThreeWaySwitch = (mode: 'ar_eastern' | 'ar_western' | 'en') => {
    soundEngine.playClick();
    if (mode === 'en') {
      onSetLanguage('en');
      onSetNumeralMode('western');
    } else if (mode === 'ar_eastern') {
      onSetLanguage('ar');
      onSetNumeralMode('eastern');
    } else {
      onSetLanguage('ar');
      onSetNumeralMode('western');
    }
  };

  const containerStyle: React.CSSProperties = minimized
    ? {
        left: box.x,
        top: box.y,
        width: Math.min(460, box.w),
        height: 48,
        zIndex: 4,
      }
    : expanded
    ? {
        left: 72,
        top: 12,
        width: 'calc(100% - 96px)',
        height: 'calc(100% - 90px)',
        zIndex: 4,
      }
    : {
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        zIndex: 4,
      };

  const totalExercisesCorrect = bundle.exercises.filter(
    (q) => checkedQuestions[q.id] && selectedAnswers[q.id] === q.correctId
  ).length;

  const filteredExercises =
    exerciseTierFilter === 'all'
      ? bundle.exercises
      : bundle.exercises.filter((q) => q.tier === exerciseTierFilter);

  return (
    <>
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        style={containerStyle}
        onPointerDown={(e) => {
          if (!isBoardDrawingActive) e.stopPropagation();
        }}
        className="absolute flex flex-col rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-2 border-sky-400/70 dark:border-sky-700 shadow-2xl overflow-hidden transition-[box-shadow] select-none"
      >
        {/* Top Interactive Control Header (Always pointer-events-auto so teacher can switch stations/tools anytime) */}
        <div
          onPointerDown={startDragBox}
          className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-gradient-to-r from-slate-900 via-sky-950 to-indigo-950 text-white cursor-grab active:cursor-grabbing touch-none shrink-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <GripVertical className="w-4 h-4 text-sky-300 shrink-0" />
            <span className="text-base shrink-0">{countryFlag}</span>
            <span className="text-base shrink-0">{lesson.icon}</span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black truncate max-w-[230px] sm:max-w-[340px]">
                {formatNum(isAr ? lesson.titleAr : lesson.titleEn, numeralMode)}
              </div>
              {!minimized && (
                <div className="text-[10px] font-bold text-sky-200/90 truncate">
                  {formatNum(
                    isAr
                      ? `${lesson.gradeLabelAr} · ${lesson.termLabelAr}`
                      : `${lesson.gradeLabelEn} · ${lesson.termLabelEn}`,
                    numeralMode
                  )}
                </div>
              )}
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 shrink-0"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {!minimized && (
              <>
                {/* 3-Way Language & Numeral Switcher */}
                <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-white/10 border border-white/15">
                  <button
                    type="button"
                    onClick={() => applyThreeWaySwitch('ar_western')}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black transition-colors ${
                      langModeKey === 'ar_western'
                        ? 'bg-white text-slate-900'
                        : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    عربي 123
                  </button>
                  <button
                    type="button"
                    onClick={() => applyThreeWaySwitch('ar_eastern')}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black transition-colors ${
                      langModeKey === 'ar_eastern'
                        ? 'bg-white text-slate-900'
                        : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    عربي ١٢٣
                  </button>
                  <button
                    type="button"
                    onClick={() => applyThreeWaySwitch('en')}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black transition-colors ${
                      langModeKey === 'en'
                        ? 'bg-white text-slate-900'
                        : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    Math EN
                  </button>
                </div>

                {/* Pen Write-Over vs Interactive Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (isBoardDrawingActive) {
                      setForceInteract(true);
                    } else if (DRAWING_TOOLS.has(activeTool)) {
                      setForceInteract(false);
                    } else {
                      onSetSelectTool?.();
                    }
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center gap-1 border transition-colors ${
                    isBoardDrawingActive
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40 hover:bg-emerald-500/30'
                  }`}
                  title={
                    isAr
                      ? 'التبديل بين الكتابة بالقلم فوق المحطة والتفاعل مع أزرار الدرس'
                      : 'Toggle between drawing over the lesson and interacting with controls'
                  }
                >
                  {isBoardDrawingActive ? (
                    <>
                      <PenLine className="w-3.5 h-3.5" />
                      <span className="hidden md:inline">{isAr ? 'وضع القلم نشط (اضغط للتفاعل)' : 'Ink Mode (Click to Interact)'}</span>
                    </>
                  ) : (
                    <>
                      <MousePointer2 className="w-3.5 h-3.5" />
                      <span className="hidden md:inline">{isAr ? 'تفاعل نشط' : 'Interactive'}</span>
                    </>
                  )}
                </button>

                {/* Change Lesson */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSwitchLesson();
                  }}
                  className="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-extrabold flex items-center gap-1"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isAr ? 'تغيير الدرس' : 'Switch'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMinimized((m) => !m);
              }}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              title={isAr ? (minimized ? 'توسيع' : 'تصغير') : minimized ? 'Restore' : 'Minimize'}
            >
              {minimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            </button>

            {!minimized && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setExpanded((v) => !v);
                }}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-black"
                title={isAr ? 'ملء مساحة السبورة' : 'Expand Workspace'}
              >
                {expanded ? '▣' : '⛶'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-white"
              title={isAr ? 'إغلاق مسار الدرس' : 'Close Lesson Pathway'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 6 Stations Navigation Bar (Always interactive so teacher can flip stations even with Pen selected!) */}
        {!minimized && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="pointer-events-auto px-2.5 py-2 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0"
          >
            {stationTabs.map((tab) => {
              const active = station === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setStation(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  <span className="font-mono-num opacity-85">{formatNum(tab.num, numeralMode)}.</span>
                  <span>{isAr ? tab.labelAr : tab.labelEn}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Station Body */}
        {!minimized && (
          <div className={`${bodyPointerClass} flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 select-text`}>
            {/* ================================================================= */}
            {/* STATION 1: WARM-UP & HOOK                                          */}
            {/* ================================================================= */}
            {station === 1 && (
              <div className="space-y-5 max-w-4xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch rounded-2xl border border-sky-200 dark:border-sky-800 bg-gradient-to-br from-sky-50/80 via-white to-emerald-50/60 dark:from-slate-800/80 dark:to-slate-900 p-4 sm:p-5">
                  <div className="md:col-span-5 flex flex-col justify-center">
                    <HookVisualScene
                      kind={bundle.hook.illustration}
                      numeralMode={numeralMode}
                      isAr={isAr}
                    />
                  </div>
                  <div className="md:col-span-7 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="text-xs font-black text-sky-700 dark:text-sky-300">
                        {isAr ? bundle.hook.badgeAr : bundle.hook.badgeEn}
                      </div>
                      <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
                        {formatNum(isAr ? bundle.hook.storyTitleAr : bundle.hook.storyTitleEn, numeralMode)}
                      </h3>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-relaxed">
                        {formatNum(isAr ? bundle.hook.storyBodyAr : bundle.hook.storyBodyEn, numeralMode)}
                      </p>
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-extrabold text-amber-800 dark:text-amber-200">
                      {formatNum(isAr ? bundle.hook.curiosityPromptAr : bundle.hook.curiosityPromptEn, numeralMode)}
                    </div>
                  </div>
                </div>

                {/* Prior Knowledge Question */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                      <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                        {isAr ? 'سؤال التهيئة والربط بالمكتسبات القبلية' : 'Warm-Up Prior Knowledge Check'}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSeeds((s) => ({ ...s, hook: s.hook + 1 }));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 text-xs font-extrabold flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{isAr ? 'سؤال تمهيدي آخر' : 'New Warm-up'}</span>
                    </button>
                  </div>

                  <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">
                    <MathFormulaText
                      text={isAr ? bundle.hook.priorQuestion.promptAr : bundle.hook.priorQuestion.promptEn}
                      language={language}
                      numeralMode={numeralMode}
                    />
                  </p>

                  {bundle.hook.priorQuestion.formula && (
                    <div className="py-1">
                      <MathFormulaText
                        text={bundle.hook.priorQuestion.formula}
                        language={language}
                        numeralMode={numeralMode}
                        block
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {bundle.hook.priorQuestion.options.map((opt) => {
                      const q = bundle.hook.priorQuestion;
                      const picked = selectedAnswers[q.id] === opt.id;
                      const checked = checkedQuestions[q.id];
                      const isRight = opt.id === q.correctId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectOption(q, opt.id)}
                          className={`p-3 rounded-xl border-2 text-sm font-black transition-all ${
                            checked
                              ? isRight
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                : picked
                                ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                                : 'border-slate-200 dark:border-slate-700 opacity-60'
                              : picked
                              ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
                              : 'border-slate-200 dark:border-slate-700 hover:border-sky-400'
                          }`}
                        >
                          <MathFormulaText
                            text={isAr ? opt.labelAr : opt.labelEn}
                            language={language}
                            numeralMode={numeralMode}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={!selectedAnswers[bundle.hook.priorQuestion.id] || checkedQuestions[bundle.hook.priorQuestion.id]}
                      onClick={() => handleCheckQuestion(bundle.hook.priorQuestion)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-black"
                    >
                      {isAr ? 'تحقق من الإجابة' : 'Check Answer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setStation(2);
                      }}
                      className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black"
                    >
                      {isAr ? 'الانتقال إلى الشرح البصري ←' : 'Go to Visual Explanation →'}
                    </button>
                  </div>

                  {checkedQuestions[bundle.hook.priorQuestion.id] && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1 text-xs font-bold">
                      <div className="font-black text-emerald-700 dark:text-emerald-300">
                        {selectedAnswers[bundle.hook.priorQuestion.id] === bundle.hook.priorQuestion.correctId
                          ? isAr
                            ? '✓ إجابة رائعة! انطلاق ممتاز للدرس'
                            : '✓ Excellent! Ready for the lesson!'
                          : isAr
                          ? '💡 راجعي الخطوات التالية:'
                          : '💡 Review the quick steps:'}
                      </div>
                      {(isAr ? bundle.hook.priorQuestion.stepsAr : bundle.hook.priorQuestion.stepsEn).map((st, idx) => (
                        <div key={idx} className="text-slate-700 dark:text-slate-300">
                          <MathFormulaText text={st} language={language} numeralMode={numeralMode} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STATION 2: VISUAL EXPLANATION CARD (STEP-BY-STEP REVEAL)           */}
            {/* ================================================================= */}
            {station === 2 && (
              <div className="space-y-4 max-w-4xl mx-auto">
                <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-indigo-600 via-sky-600 to-teal-600 text-white flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold opacity-90">
                        {isAr ? bundle.countryTagAr : bundle.countryTagEn}
                      </div>
                      <h3 className="text-base sm:text-lg font-black">
                        {formatNum(isAr ? lesson.titleAr : lesson.titleEn, numeralMode)}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCheck();
                        const stepsTxt = (isAr ? bundle.explanation.visualStepsAr : bundle.explanation.visualStepsEn)
                          .map((s) => `${s.heading}: ${s.detail}`)
                          .join('\n');
                        onInsertText(
                          `${isAr ? lesson.titleAr : lesson.titleEn}\n${bundle.explanation.goldenRuleFormula}\n${stepsTxt}`
                        );
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-black flex items-center gap-1.5 shadow-sm hover:bg-sky-50"
                    >
                      <Presentation className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إدراج البطاقة على السبورة' : 'Pin Explanation to Board'}</span>
                    </button>
                  </div>

                  <div className="p-5 space-y-5">
                    {/* Core Concept & Golden Rule */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 space-y-1.5">
                        <div className="text-xs font-black text-sky-700 dark:text-sky-300">
                          {isAr ? 'المفهوم الأساسي للدرس' : 'Core Concept'}
                        </div>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-relaxed">
                          <MathFormulaText
                            text={isAr ? bundle.explanation.coreConceptAr : bundle.explanation.coreConceptEn}
                            language={language}
                            numeralMode={numeralMode}
                          />
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
                        <div className="text-xs font-black text-amber-800 dark:text-amber-300">
                          {isAr ? bundle.explanation.goldenRuleTitleAr : bundle.explanation.goldenRuleTitleEn}
                        </div>
                        <div>
                          <MathFormulaText
                            text={bundle.explanation.goldenRuleFormula}
                            language={language}
                            numeralMode={numeralMode}
                            block
                          />
                        </div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          <MathFormulaText
                            text={isAr ? bundle.explanation.goldenRuleNoteAr : bundle.explanation.goldenRuleNoteEn}
                            language={language}
                            numeralMode={numeralMode}
                          />
                        </p>
                      </div>
                    </div>

                    {/* Step-by-Step Reveal Controls */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                        <div className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <Layers className="w-4 h-4 text-indigo-600" />
                          <span>{isAr ? 'العرض التدريجي لخطوات الحل' : 'Step-by-Step Visual Reveal'}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              const maxSteps = bundle.explanation.visualStepsAr.length;
                              setRevealedSteps((s) => Math.min(maxSteps, s + 1));
                            }}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black"
                          >
                            {isAr ? 'إظهار الخطوة التالية +' : 'Reveal Next +'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setRevealedSteps(bundle.explanation.visualStepsAr.length);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold"
                          >
                            {isAr ? 'إظهار الكل' : 'Show All'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setRevealedSteps(1);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold"
                          >
                            {isAr ? 'خطوة ١ فقط' : 'Reset Steps'}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {(isAr ? bundle.explanation.visualStepsAr : bundle.explanation.visualStepsEn).map((st, idx) => {
                          const visible = idx < revealedSteps;
                          if (!visible) {
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  setRevealedSteps(idx + 1);
                                }}
                                className="w-full p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-400 hover:text-indigo-600 hover:border-indigo-400 text-start transition-colors"
                              >
                                {isAr
                                  ? `🔒 الخطوة ${formatNum(idx + 1, numeralMode)} مخفية — اضغطي لإظهارها تدريجياً`
                                  : `🔒 Step ${idx + 1} hidden — Click to reveal`}
                              </button>
                            );
                          }
                          return (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-1.5 animate-ui-pop"
                            >
                              <div className="text-xs sm:text-sm font-black text-emerald-800 dark:text-emerald-300">
                                {formatNum(st.heading, numeralMode)}
                              </div>
                              <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                                <MathFormulaText text={st.detail} language={language} numeralMode={numeralMode} />
                              </p>
                              {st.formula && (
                                <MathFormulaText
                                  text={st.formula}
                                  language={language}
                                  numeralMode={numeralMode}
                                  block
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STATION 3: INTERACTIVE FREE LAB (2D SUBJECT LAB OR MATH LAB)      */}
            {/* ================================================================= */}
            {station === 3 && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="text-xs font-black text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4" />
                      <span>
                        {isAr ? 'المختبر الرياضي التفاعلي الحر' : 'Interactive Math Sandbox Lab'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-0.5">
                      {formatNum(isAr ? bundle.labBrief.goalAr : bundle.labBrief.goalEn, numeralMode)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {lesson.secondaryEngine && (
                      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-900">
                        <button
                          type="button"
                          onClick={() => setUseSecondaryLab(false)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-black ${
                            !useSecondaryLab ? 'bg-white dark:bg-slate-700 text-sky-600 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isAr ? 'المختبر الأساسي' : 'Primary Lab'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setUseSecondaryLab(true)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-black ${
                            useSecondaryLab ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isAr ? lesson.secondaryEngine.labelAr : lesson.secondaryEngine.labelEn}
                        </button>
                      </div>
                    )}

                    {/* Quick Board Instruments Launchers for Math */}
                    {onToggleRuler && (
                      <button
                        type="button"
                        onClick={onToggleRuler}
                        className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-extrabold flex items-center gap-1 hover:border-sky-400"
                      >
                        <Ruler className="w-3.5 h-3.5 text-sky-600" />
                        <span>{isAr ? 'مسطرة' : 'Ruler'}</span>
                      </button>
                    )}
                    {onToggleProtractor && (
                      <button
                        type="button"
                        onClick={onToggleProtractor}
                        className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-extrabold flex items-center gap-1 hover:border-sky-400"
                      >
                        <Triangle className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{isAr ? 'منقلة' : 'Protractor'}</span>
                      </button>
                    )}
                    {onToggleCompass && (
                      <button
                        type="button"
                        onClick={onToggleCompass}
                        className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-extrabold flex items-center gap-1 hover:border-sky-400"
                      >
                        <Compass className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{isAr ? 'فرجار' : 'Compass'}</span>
                      </button>
                    )}
                    {onToggleCalculator && (
                      <button
                        type="button"
                        onClick={onToggleCalculator}
                        className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-extrabold flex items-center gap-1 hover:border-sky-400"
                      >
                        <Calculator className="w-3.5 h-3.5 text-amber-600" />
                        <span>{isAr ? 'حاسبة' : 'Calc'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setLabResetSignal((n) => n + 1);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] font-black flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
                    </button>
                  </div>
                </div>

                {/* Live Interactive Simulation Stage */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/50 p-3">
                  {renderLabEngine(
                    useSecondaryLab && lesson.secondaryEngine
                      ? lesson.secondaryEngine.labEngine
                      : lesson.labEngine,
                    useSecondaryLab && lesson.secondaryEngine
                      ? lesson.secondaryEngine.config
                      : lesson.config,
                    language,
                    numeralMode,
                    labResetSignal
                  )}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STATION 4: SOLVED EXAMPLES + COMMON TRAPS                         */}
            {/* ================================================================= */}
            {station === 4 && (
              <div className="space-y-5 max-w-4xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      {isAr ? 'أمثلة وزارية محلولة خطوة بخطوة' : 'Graduated Textbook & Exam Solved Examples'}
                    </h3>
                    <p className="text-xs font-bold text-slate-500">
                      {isAr ? bundle.countryTagAr : bundle.countryTagEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCheck();
                      setExampleRevealMap({});
                      setSeeds((s) => ({ ...s, example: s.example + 1 }));
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{isAr ? 'توليد مثال جديد مشابه ♾️' : 'Generate Similar Examples ♾️'}</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {bundle.examples.map((ex) => {
                    const shownCount = exampleRevealMap[ex.id] ?? 1;
                    const steps = isAr ? ex.stepsAr : ex.stepsEn;
                    const allShown = shownCount >= steps.length;
                    return (
                      <div
                        key={ex.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                          <span className="text-indigo-700 dark:text-indigo-300 font-black">
                            {isAr ? ex.levelLabelAr : ex.levelLabelEn}
                          </span>
                          <span className="text-slate-500">
                            {isAr ? ex.sourceTagAr : ex.sourceTagEn}
                          </span>
                        </div>

                        <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                          <MathFormulaText
                            text={isAr ? ex.problemAr : ex.problemEn}
                            language={language}
                            numeralMode={numeralMode}
                          />
                        </p>

                        {ex.formula && (
                          <div>
                            <MathFormulaText
                              text={ex.formula}
                              language={language}
                              numeralMode={numeralMode}
                              block
                            />
                          </div>
                        )}

                        <div className="space-y-1.5">
                          {steps.slice(0, shownCount).map((st, idx) => (
                            <div
                              key={idx}
                              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200"
                            >
                              <span className="font-black text-sky-600 me-1.5 font-mono-num">
                                {formatNum(`${idx + 1}.`, numeralMode)}
                              </span>
                              <MathFormulaText text={st} language={language} numeralMode={numeralMode} />
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-2">
                            {!allShown && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  setExampleRevealMap((m) => ({ ...m, [ex.id]: shownCount + 1 }));
                                }}
                                className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-black"
                              >
                                {isAr ? 'الخطوة التالية' : 'Next Step'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setExampleRevealMap((m) => ({
                                  ...m,
                                  [ex.id]: allShown ? 0 : steps.length,
                                }));
                              }}
                              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold flex items-center gap-1"
                            >
                              {allShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              <span>{allShown ? (isAr ? 'إخفاء الحل' : 'Hide') : isAr ? 'إظهار الحل الكامل' : 'Reveal All'}</span>
                            </button>
                          </div>

                          {allShown && (
                            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-black text-emerald-700 dark:text-emerald-300">
                              {isAr ? 'الناتج النهائي: ' : 'Final Answer: '}
                              <MathFormulaText
                                text={isAr ? ex.finalAnswerAr : ex.finalAnswerEn}
                                language={language}
                                numeralMode={numeralMode}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Common Traps Box */}
                <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/25 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-black text-sm sm:text-base">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    <span>{isAr ? '⚠️ انتبه للفخ! — أشهر الأخطاء الشائعة وطريقة تجنبها' : '⚠️ Watch Out! Common Traps & How to Avoid Them'}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {bundle.traps.map((trap) => (
                      <div
                        key={trap.id}
                        className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/70 space-y-2"
                      >
                        <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                          {formatNum(isAr ? trap.titleAr : trap.titleEn, numeralMode)}
                        </div>
                        <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-xs font-bold text-rose-700 dark:text-rose-300">
                          <MathFormulaText
                            text={isAr ? trap.wrongAr : trap.wrongEn}
                            language={language}
                            numeralMode={numeralMode}
                          />
                        </div>
                        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <MathFormulaText
                            text={isAr ? trap.rightAr : trap.rightEn}
                            language={language}
                            numeralMode={numeralMode}
                          />
                        </div>
                        <div className="text-[11px] font-extrabold text-amber-800 dark:text-amber-300">
                          💡 <MathFormulaText text={isAr ? trap.tipAr : trap.tipEn} language={language} numeralMode={numeralMode} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STATION 5: TIERED EXERCISES + TOP ACHIEVERS CHALLENGE             */}
            {/* ================================================================= */}
            {station === 5 && (
              <div className="space-y-4 max-w-4xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    {(
                      [
                        { id: 'all', ar: 'الكل', en: 'All' },
                        { id: 'basic', ar: '١. أساسي', en: '1. Basic' },
                        { id: 'applied', ar: '٢. تطبيقي', en: '2. Applied' },
                        { id: 'challenge', ar: '٣. تحدي المتفوقين', en: '3. Challenge' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setExerciseTierFilter(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors ${
                          exerciseTierFilter === t.id
                            ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {formatNum(isAr ? t.ar : t.en, numeralMode)}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1 font-mono-num">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      <span>
                        {formatNum(`${totalExercisesCorrect} / ${bundle.exercises.length}`, numeralMode)}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCheck();
                        setSeeds((s) => ({ ...s, exercise: s.exercise + 1 }));
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{isAr ? 'توليد تمرينات جديدة ♾️' : 'New Exercises ♾️'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {filteredExercises.map((q, idx) => {
                    const picked = selectedAnswers[q.id];
                    const checked = checkedQuestions[q.id];
                    const isRight = picked === q.correctId;
                    const tierLabel =
                      q.tier === 'challenge'
                        ? isAr
                          ? '🌟 تحدي المتفوقين (قدرات عليا)'
                          : '🌟 High-Order Challenge'
                        : q.tier === 'applied'
                        ? isAr
                          ? 'المستوى ٢ · تطبيقي'
                          : 'Level 2 · Applied'
                        : isAr
                        ? 'المستوى ١ · أساسي'
                        : 'Level 1 · Basic';

                    return (
                      <div
                        key={q.id}
                        className={`rounded-2xl border-2 p-4 space-y-3 ${
                          q.tier === 'challenge'
                            ? 'border-amber-300 dark:border-amber-700 bg-amber-50/40 dark:bg-amber-950/20'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                          <span className="font-black text-indigo-700 dark:text-indigo-300">
                            {formatNum(`${idx + 1}. ${tierLabel}`, numeralMode)}
                          </span>
                          <span className="text-slate-500">
                            {isAr ? q.sourceTagAr : q.sourceTagEn}
                          </span>
                        </div>

                        <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                          <MathFormulaText
                            text={isAr ? q.promptAr : q.promptEn}
                            language={language}
                            numeralMode={numeralMode}
                          />
                        </p>

                        {q.formula && (
                          <MathFormulaText
                            text={q.formula}
                            language={language}
                            numeralMode={numeralMode}
                            block
                          />
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {q.options.map((opt) => {
                            const active = picked === opt.id;
                            const correct = opt.id === q.correctId;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleSelectOption(q, opt.id)}
                                className={`p-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all ${
                                  checked
                                    ? correct
                                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                      : active
                                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                                      : 'border-slate-200 dark:border-slate-700 opacity-55'
                                    : active
                                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
                                    : 'border-slate-200 dark:border-slate-700 hover:border-sky-400'
                                }`}
                              >
                                <MathFormulaText
                                  text={isAr ? opt.labelAr : opt.labelEn}
                                  language={language}
                                  numeralMode={numeralMode}
                                />
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={!picked || checked}
                            onClick={() => handleCheckQuestion(q)}
                            className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-45 text-white text-xs font-black"
                          >
                            {isAr ? 'تصحيح فوري' : 'Check Answer'}
                          </button>

                          {checked && (
                            <span
                              className={`text-xs font-black flex items-center gap-1 ${
                                isRight ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {isRight ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                              <span>
                                {isRight
                                  ? isAr
                                    ? 'إجابة صحيحة! (+نجمة)'
                                    : 'Correct! (+Star)'
                                  : isAr
                                  ? 'إجابة غير صحيحة — راجعي الحل'
                                  : 'Check solution below'}
                              </span>
                            </span>
                          )}
                        </div>

                        {checked && (
                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 text-xs font-bold space-y-1">
                            {(isAr ? q.stepsAr : q.stepsEn).map((s, si) => (
                              <div key={si} className="text-slate-700 dark:text-slate-200">
                                <MathFormulaText text={s} language={language} numeralMode={numeralMode} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STATION 6: EXIT TICKET + 1-PAGE VISUAL LESSON SUMMARY             */}
            {/* ================================================================= */}
            {station === 6 && (
              <div className="space-y-4 max-w-4xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    {(
                      [
                        { id: 'exit', icon: Timer, ar: 'تذكرة الخروج (3 أسئلة)', en: 'Exit Ticket (3 Qs)' },
                        { id: 'summary', icon: BookOpen, ar: 'ملخص الدرس (صفحة واحدة)', en: '1-Page Summary' },
                      ] as const
                    ).map((t) => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setStation6SubTab(t.id);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-colors ${
                            station6SubTab === t.id
                              ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-xs'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{formatNum(isAr ? t.ar : t.en, numeralMode)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 6A. EXIT TICKET */}
                {station6SubTab === 'exit' && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <h4 className="text-base font-black text-slate-900 dark:text-white">
                          {isAr ? 'بطاقة الخروج السريعة (تقييم ختام الحصة)' : 'Quick Exit Ticket (End-of-Lesson Check)'}
                        </h4>
                        <p className="text-xs font-bold text-slate-500">
                          {isAr
                            ? '3 أسئلة مركزة مع مؤقت زمني وتصحيح فوري لقياس إتقان الدرس.'
                            : '3 focused questions with a live countdown timer and instant grading.'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-mono-num text-sm font-black">
                          {formatTime(exitSecondsLeft, numeralMode)}
                        </div>
                        <button
                          type="button"
                          onClick={() => setExitTimerRunning((r) => !r)}
                          className="p-2 rounded-xl bg-sky-600 text-white"
                          title={exitTimerRunning ? (isAr ? 'إيقاف' : 'Pause') : isAr ? 'تشغيل المؤقت' : 'Start Timer'}
                        >
                          {exitTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setExitTimerRunning(false);
                            setExitSecondsLeft(180);
                          }}
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"
                          title={isAr ? 'إعادة المؤقت 3 دقائق' : 'Reset 3:00'}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {bundle.exitTicket.map((q, qi) => {
                        const picked = exitAnswers[q.id];
                        return (
                          <div
                            key={q.id}
                            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5"
                          >
                            <div className="text-sm font-black text-slate-900 dark:text-white">
                              <span className="font-mono-num me-1.5">{formatNum(`${qi + 1})`, numeralMode)}</span>
                              <MathFormulaText
                                text={isAr ? q.promptAr : q.promptEn}
                                language={language}
                                numeralMode={numeralMode}
                              />
                            </div>
                            {q.formula && (
                              <MathFormulaText
                                text={q.formula}
                                language={language}
                                numeralMode={numeralMode}
                                block
                              />
                            )}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {q.options.map((opt) => {
                                const active = picked === opt.id;
                                const right = opt.id === q.correctId;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    disabled={exitSubmitted}
                                    onClick={() => {
                                      soundEngine.playClick();
                                      setExitAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                                    }}
                                    className={`p-2 rounded-xl border-2 text-xs font-black ${
                                      exitSubmitted
                                        ? right
                                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                          : active
                                          ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                                          : 'border-slate-200 dark:border-slate-700 opacity-55'
                                        : active
                                        ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
                                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                                    }`}
                                  >
                                    <MathFormulaText
                                      text={isAr ? opt.labelAr : opt.labelEn}
                                      language={language}
                                      numeralMode={numeralMode}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setExitSubmitted(true);
                          setExitTimerRunning(false);
                          const score = bundle.exitTicket.filter((q) => exitAnswers[q.id] === q.correctId).length;
                          if (score >= 2) {
                            soundEngine.playCelebration();
                            onAwardStar?.(lesson.titleAr);
                            onCelebrate?.();
                          } else {
                            soundEngine.playCheck();
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5"
                      >
                        <Star className="w-4 h-4" />
                        <span>{isAr ? 'تصحيح بطاقة الخروج الآن' : 'Grade Exit Ticket'}</span>
                      </button>

                      {exitSubmitted && (
                        <div className="text-sm font-black text-emerald-700 dark:text-emerald-300 font-mono-num">
                          {formatNum(
                            `${isAr ? 'النتيجة:' : 'Score:'} ${bundle.exitTicket.filter((q) => exitAnswers[q.id] === q.correctId).length} / ${bundle.exitTicket.length}`,
                            numeralMode
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 6B. 1-PAGE VISUAL LESSON SUMMARY */}
                {station6SubTab === 'summary' && (
                  <div className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <div className="text-xs font-black text-indigo-600 dark:text-indigo-300">
                          {isAr ? bundle.countryTagAr : bundle.countryTagEn}
                        </div>
                        <h4 className="text-lg font-black text-slate-900 dark:text-white">
                          {formatNum(isAr ? bundle.summary.headlineAr : bundle.summary.headlineEn, numeralMode)}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playCheck();
                          const laws = (isAr ? bundle.summary.keyLawsAr : bundle.summary.keyLawsEn)
                            .map((l) => `• ${l.label}: ${l.value}`)
                            .join('\n');
                          onInsertText(`${isAr ? bundle.summary.headlineAr : bundle.summary.headlineEn}\n${laws}`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black flex items-center gap-1.5"
                      >
                        <Presentation className="w-3.5 h-3.5" />
                        <span>{isAr ? 'إرسال الملخص للسبورة' : 'Send Summary to Board'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {(isAr ? bundle.summary.keyLawsAr : bundle.summary.keyLawsEn).map((law, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 space-y-1.5"
                        >
                          <div className="text-xs font-black text-sky-800 dark:text-sky-300">
                            {formatNum(law.label, numeralMode)}
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                            <MathFormulaText text={law.value} language={language} numeralMode={numeralMode} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        {isAr ? 'خطوات التطبيق السريعة:' : 'Quick Checklist:'}
                      </div>
                      {(isAr ? bundle.summary.quickChecklistAr : bundle.summary.quickChecklistEn).map((c, idx) => (
                        <div key={idx} className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          ✓ <MathFormulaText text={c} language={language} numeralMode={numeralMode} />
                        </div>
                      ))}
                    </div>

                    <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs font-extrabold text-amber-900 dark:text-amber-200">
                      🌟 <MathFormulaText text={isAr ? bundle.summary.examTipAr : bundle.summary.examTipEn} language={language} numeralMode={numeralMode} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================================================================= */}
            {/* STATION 7: COMPREHENSIVE HOMEWORK + ANSWER KEY + A4/PDF EXPORT    */}
            {/* ================================================================= */}
            {station === 7 && (
              <div className="space-y-4 max-w-4xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    {(
                      [
                        { id: 'homework', icon: ClipboardList, ar: 'الواجب المنزلي الشامل', en: 'Full Homework' },
                        { id: 'answerKey', icon: FileCheck2, ar: 'نموذج الإجابة', en: 'Answer Key' },
                      ] as const
                    ).map((t) => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setStation7SubTab(t.id);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-colors ${
                            station7SubTab === t.id
                              ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-xs'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{formatNum(isAr ? t.ar : t.en, numeralMode)}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Print A4 & Download PDF Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        window.print();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-400 text-xs font-black flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5 text-sky-600" />
                      <span>{isAr ? 'طباعة A4' : 'Print A4'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCheck();
                        exportLessonSheetAsA4Pdf(
                          lesson,
                          bundle,
                          language,
                          numeralMode,
                          station7SubTab === 'answerKey'
                        );
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isAr ? 'حفظ PDF (A4)' : 'Download PDF'}</span>
                    </button>
                  </div>
                </div>

                {/* 7A. COMPREHENSIVE HOMEWORK */}
                {station7SubTab === 'homework' && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <div className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                          {formatNum(
                            `${isAr ? bundle.homework.versionLabelAr : bundle.homework.versionLabelEn} · ${isAr ? bundle.countryTagAr : bundle.countryTagEn}`,
                            numeralMode
                          )}
                        </div>
                        <h4 className="text-base font-black text-slate-900 dark:text-white">
                          {formatNum(isAr ? `الواجب المنزلي الشامل — ${lesson.titleAr}` : `Comprehensive Homework — ${lesson.titleEn}`, numeralMode)}
                        </h4>
                        <p className="text-xs font-bold text-slate-500">
                          {formatNum(isAr ? bundle.homework.coverageNoteAr : bundle.homework.coverageNoteEn, numeralMode)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playCheck();
                          setSeeds((s) => ({ ...s, homework: s.homework + 1 }));
                        }}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{isAr ? 'توليد نسخة واجب جديدة' : 'New Homework Form'}</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {bundle.homework.items.map((item, idx) => {
                        const prevSec =
                          idx > 0
                            ? isAr
                              ? bundle.homework.items[idx - 1].sectionAr
                              : bundle.homework.items[idx - 1].sectionEn
                            : '';
                        const curSec = isAr ? item.sectionAr : item.sectionEn;
                        return (
                          <React.Fragment key={item.id}>
                            {curSec !== prevSec && (
                              <div className="pt-2 text-xs font-black text-indigo-700 dark:text-indigo-300 border-b border-indigo-100 dark:border-indigo-900/50 pb-1">
                                {curSec}
                              </div>
                            )}
                            <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                              <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                                <span className="font-mono-num me-1.5">{formatNum(`${idx + 1})`, numeralMode)}</span>
                                <MathFormulaText
                                  text={isAr ? item.questionAr : item.questionEn}
                                  language={language}
                                  numeralMode={numeralMode}
                                />
                              </div>
                              {item.formula && (
                                <MathFormulaText
                                  text={item.formula}
                                  language={language}
                                  numeralMode={numeralMode}
                                  block
                                />
                              )}
                              {item.options && (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                                  {item.options.map((opt, oi) => (
                                    <div
                                      key={oi}
                                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                                    >
                                      <span className="font-mono-num me-1">{String.fromCharCode(65 + oi)})</span>
                                      <MathFormulaText
                                        text={isAr ? opt.labelAr : opt.labelEn}
                                        language={language}
                                        numeralMode={numeralMode}
                                      />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 7B. SEPARATE ANSWER KEY TAB */}
                {station7SubTab === 'answerKey' && (
                  <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-slate-900 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-200 dark:border-amber-800">
                      <div>
                        <h4 className="text-base font-black text-amber-900 dark:text-amber-200">
                          {formatNum(
                            isAr
                              ? `نموذج الإجابة التفصيلي — ${bundle.homework.versionLabelAr}`
                              : `Detailed Answer Key — ${bundle.homework.versionLabelEn}`,
                            numeralMode
                          )}
                        </h4>
                        <p className="text-xs font-bold text-slate-500">
                          {isAr ? 'مخصص للمعلمة للتصحيح السريع ومناقشة الخطوات.' : 'Teacher copy with full worked solutions.'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {bundle.homework.items.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-black text-slate-700 dark:text-slate-200">
                              <span className="font-mono-num me-1.5">{formatNum(`${idx + 1})`, numeralMode)}</span>
                              <MathFormulaText
                                text={isAr ? item.questionAr : item.questionEn}
                                language={language}
                                numeralMode={numeralMode}
                              />
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-black">
                              <MathFormulaText
                                text={isAr ? item.answerAr : item.answerEn}
                                language={language}
                                numeralMode={numeralMode}
                              />
                            </span>
                          </div>
                          <div className="space-y-0.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                            {(isAr ? item.solutionStepsAr : item.solutionStepsEn).map((st, si) => (
                              <div key={si}>
                                — <MathFormulaText text={st} language={language} numeralMode={numeralMode} />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Corner Resize Handle */}
        {!minimized && !expanded && (
          <div
            onPointerDown={startResizeBox}
            className="pointer-events-auto absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize bg-sky-500/20 hover:bg-sky-500/45 rounded-tl-md flex items-end justify-end p-1 touch-none z-20"
            title={isAr ? 'تغيير حجم مساحة الدرس' : 'Resize workspace'}
          >
            <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-sky-700 dark:border-sky-300" />
          </div>
        )}
      </div>

      {/* Dedicated A4 Print-Only Sheet (activated seamlessly by window.print()) */}
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="hidden print:block curriculum-a4-print-root p-8 bg-white text-slate-900 space-y-6"
      >
        <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black">
              {formatNum(isAr ? lesson.titleAr : lesson.titleEn, numeralMode)}
            </h1>
            <div className="text-xs font-bold text-slate-600">
              {formatNum(
                `${isAr ? lesson.gradeLabelAr : lesson.gradeLabelEn} · ${isAr ? lesson.termLabelAr : lesson.termLabelEn} · ${isAr ? bundle.homework.versionLabelAr : bundle.homework.versionLabelEn}`,
                numeralMode
              )}
            </div>
          </div>
          <div className="text-xs font-bold text-slate-500">
            {isAr ? bundle.countryTagAr : bundle.countryTagEn}
          </div>
        </div>

        <div className="space-y-2 border border-slate-300 rounded-xl p-4">
          <h2 className="text-sm font-black">
            {isAr ? 'ملخص قوانين الدرس' : 'Lesson Summary'}
          </h2>
          {(isAr ? bundle.summary.keyLawsAr : bundle.summary.keyLawsEn).map((l, idx) => (
            <div key={idx} className="text-xs font-bold">
              • {l.label}: <MathFormulaText text={l.value} language={language} numeralMode={numeralMode} />
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-black">
            {isAr ? 'الواجب المنزلي الشامل' : 'Comprehensive Homework'}
          </h2>
          {bundle.homework.items.map((item, idx) => (
            <div key={item.id} className="border-b border-slate-200 pb-2.5 space-y-1">
              <div className="text-xs font-black">
                {formatNum(`${idx + 1}) `, numeralMode)}
                <MathFormulaText
                  text={isAr ? item.questionAr : item.questionEn}
                  language={language}
                  numeralMode={numeralMode}
                />
                {item.formula && (
                  <span className="ms-2 font-mono-num">
                    <MathFormulaText text={item.formula} language={language} numeralMode={numeralMode} />
                  </span>
                )}
              </div>
              {item.options ? (
                <div className="flex flex-wrap gap-4 text-xs">
                  {item.options.map((o, oi) => (
                    <span key={oi}>
                      {String.fromCharCode(65 + oi)}){' '}
                      <MathFormulaText text={isAr ? o.labelAr : o.labelEn} language={language} numeralMode={numeralMode} />
                    </span>
                  ))}
                </div>
              ) : (
                <div className="h-8" />
              )}
            </div>
          ))}
        </div>

        {station7SubTab === 'answerKey' && (
          <div className="pt-4 border-t-2 border-slate-900 space-y-2">
            <h2 className="text-base font-black">
              {isAr ? 'نموذج الإجابة التفصيلي' : 'Answer Key'}
            </h2>
            {bundle.homework.items.map((item, idx) => (
              <div key={item.id} className="text-xs font-bold">
                {formatNum(`${idx + 1}) `, numeralMode)}
                <MathFormulaText text={isAr ? item.answerAr : item.answerEn} language={language} numeralMode={numeralMode} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
