import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gamepad2,
  Home,
  Presentation,
  RotateCcw,
  Search,
  Sparkles,
  Type,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import {
  SAUDI_CURRICULUM_REGISTRY,
  SAUDI_GRADE_ORDER,
  SaudiChapter,
  SaudiGradeId,
  SaudiLesson,
  SaudiTermId,
  saudiLessonToCurriculumLesson,
} from '../../data/saudiCurriculum';
import { renderLabEngine } from './EgyptianCurriculumHub';
import { LessonPracticeQuiz } from './LessonPracticeQuiz';
import { LessonPathwayContext } from '../../data/lessonPathwayTypes';
import {
  formatSaudiLessonForBoardText,
  renderSaudiLessonCardDataUrl,
} from './SaudiLessonCardRenderer';

interface SaudiCurriculumExplorerProps {
  language: Language;
  numeralMode: NumeralMode;
  onClose: () => void;
  onBackToMainMenu: () => void;
  onLaunchLessonPathway?: (ctx: LessonPathwayContext) => void;
  onInsertText?: (txt: string) => void;
  onInsertImage?: (dataUrl: string, width: number, height: number, label: string) => void;
  onToggleLanguage?: () => void;
  onToggleNumeralMode?: () => void;
  onAwardStar?: (reason?: string) => void;
  onCelebrate?: () => void;
}

export const SaudiCurriculumExplorer: React.FC<SaudiCurriculumExplorerProps> = ({
  language,
  numeralMode,
  onClose,
  onBackToMainMenu,
  onLaunchLessonPathway,
  onInsertText,
  onInsertImage,
  onToggleLanguage,
  onToggleNumeralMode,
  onAwardStar,
  onCelebrate,
}) => {
  const isAr = language === 'ar';
  const [selectedGradeId, setSelectedGradeId] = useState<SaudiGradeId>('saudi1');
  const [selectedTermId, setSelectedTermId] = useState<SaudiTermId>('term1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [collapsedChapterIds, setCollapsedChapterIds] = useState<Record<string, boolean>>({});
  const [activeSelection, setActiveSelection] = useState<{
    chapter: SaudiChapter;
    lesson: SaudiLesson;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<'explanation' | 'lab' | 'practice'>('explanation');
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [audioMuted, setAudioMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [sentFeedback, setSentFeedback] = useState<string | null>(null);

  const gradeObj = SAUDI_CURRICULUM_REGISTRY[selectedGradeId];
  const termObj = gradeObj.terms[selectedTermId];

  const handleToggleAudio = () => {
    const nextMuted = !audioMuted;
    soundEngine.setMuted(nextMuted);
    setAudioMuted(nextMuted);
    if (!nextMuted) soundEngine.playClick();
  };

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return termObj.chapters;
    return termObj.chapters
      .map((ch) => ({
        ...ch,
        lessons: ch.lessons.filter(
          (ls) =>
            ls.titleAr.toLowerCase().includes(q) ||
            ls.explanationAr.toLowerCase().includes(q) ||
            ch.titleAr.toLowerCase().includes(q)
        ),
      }))
      .filter((ch) => ch.lessons.length > 0);
  }, [termObj, searchQuery]);

  const totalLessonsCount = useMemo(
    () => termObj.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
    [termObj]
  );

  const handleSendCardToBoard = (chapter: SaudiChapter, lesson: SaudiLesson) => {
    soundEngine.playCheck();
    const isDark =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark');

    if (onInsertImage) {
      const dataUrl = renderSaudiLessonCardDataUrl({
        grade: gradeObj,
        term: termObj,
        chapter,
        lesson,
        numeralMode,
        darkMode: isDark,
      });
      if (dataUrl) {
        onInsertImage(dataUrl, 620, 340, lesson.titleAr);
        onClose();
        return;
      }
    }
    if (onInsertText) {
      onInsertText(formatSaudiLessonForBoardText(gradeObj, chapter, lesson, numeralMode));
      setSentFeedback(isAr ? 'تم إرسال بطاقة الدرس إلى السبورة' : 'Lesson sent to whiteboard');
      setTimeout(() => setSentFeedback(null), 2200);
      onClose();
    }
  };

  const handleInsertEditableText = (chapter: SaudiChapter, lesson: SaudiLesson) => {
    soundEngine.playClick();
    if (onInsertText) {
      onInsertText(formatSaudiLessonForBoardText(gradeObj, chapter, lesson, numeralMode));
      onClose();
    }
  };

  const openLessonDetail = (chapter: SaudiChapter, lesson: SaudiLesson) => {
    if (onLaunchLessonPathway) {
      soundEngine.playCheck();
      onLaunchLessonPathway({
        id: lesson.id,
        country: 'saudi',
        gradeLabelAr: gradeObj.titleAr,
        gradeLabelEn: gradeObj.titleEn,
        gradeNumber: gradeObj.gradeNumber,
        termLabelAr: termObj.titleAr,
        termLabelEn: termObj.titleEn,
        unitLabelAr: `${chapter.numberLabelAr}: ${chapter.titleAr}`,
        unitLabelEn: `${termObj.titleEn} · ${chapter.titleAr}`,
        titleAr: lesson.titleAr,
        titleEn: lesson.titleAr,
        descAr: lesson.explanationAr,
        descEn: lesson.explanationAr,
        icon: lesson.icon,
        labEngine: lesson.labEngine,
        config: lesson.config,
      });
      return;
    }
    soundEngine.playClick();
    setActiveSelection({ chapter, lesson });
    setActiveTab('explanation');
    setResetSignal((r) => r + 1);
  };

  // =======================================================
  // ACTIVE LESSON DETAIL VIEW (EXPLANATION + SEND TO BOARD + LAB + QUIZ)
  // =======================================================
  if (activeSelection) {
    const { chapter, lesson } = activeSelection;
    const adaptedLesson = saudiLessonToCurriculumLesson(gradeObj, termObj, chapter, lesson);

    return (
      <div className="flex flex-col h-full min-h-0">
        {/* Top Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveSelection(null);
              }}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold flex items-center gap-1.5 hover:border-emerald-500 shrink-0 whitespace-nowrap"
            >
              {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{isAr ? 'العودة للدروس' : 'Back to Lessons'}</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                <span>{formatNum(gradeObj.titleAr, numeralMode)}</span>
                <span aria-hidden="true">·</span>
                <span>{termObj.titleAr}</span>
                <span aria-hidden="true">·</span>
                <span>{formatNum(chapter.numberLabelAr, numeralMode)}</span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate flex items-center gap-2">
                <span aria-hidden="true">{lesson.icon}</span>
                <span>{formatNum(lesson.titleAr, numeralMode)}</span>
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Primary Teacher Action: Send Card to Live Whiteboard */}
            <button
              type="button"
              onClick={() => handleSendCardToBoard(chapter, lesson)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm whitespace-nowrap transition-colors active:scale-95"
            >
              <Presentation className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'إرسال / عرض على السبورة' : 'Display on Whiteboard'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleInsertEditableText(chapter, lesson)}
              title={isAr ? 'إدراج شرح الدرس كنص قابل للتعديل على السبورة' : 'Insert as editable whiteboard text'}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-700 dark:text-slate-200 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Type className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{isAr ? 'إدراج كنص' : 'Insert Text'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleAudio}
              title={audioMuted ? (isAr ? 'تشغيل الصوت' : 'Unmute') : isAr ? 'كتم الصوت' : 'Mute'}
              className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1 ${
                audioMuted
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-600'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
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
              onClick={onClose}
              aria-label={isAr ? 'إغلاق' : 'Close'}
              className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs for Lesson: Explanation Card | Interactive Lab | Quick Quiz */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab('explanation');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                activeTab === 'explanation'
                  ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{isAr ? 'بطاقة شرح الدرس' : 'Lesson Explanation'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab('lab');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                activeTab === 'lab'
                  ? 'bg-white dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAr ? 'المختبر التفاعلي' : 'Interactive Lab'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab('practice');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                activeTab === 'practice'
                  ? 'bg-white dark:bg-slate-700 text-amber-700 dark:text-amber-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>{isAr ? 'تمرين سريع' : 'Quick Exercise'}</span>
            </button>
          </div>

          {activeTab !== 'explanation' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setResetSignal((r) => r + 1);
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'إعادة ضبط النشاط' : 'Reset Activity'}</span>
            </button>
          )}
        </div>

        {/* Lesson Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {sentFeedback && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{sentFeedback}</span>
            </div>
          )}

          {activeTab === 'explanation' && (
            <div className="max-w-3xl mx-auto space-y-5">
              {/* Structured Lesson Explanation Card */}
              <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <div
                  style={{
                    background: `linear-gradient(135deg, ${gradeObj.accentFrom}, ${gradeObj.accentTo})`,
                  }}
                  className="px-6 py-4 text-white flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-bold opacity-90 truncate">
                      {formatNum(
                        `المنهج السعودي ١٤٤٨هـ · ${gradeObj.titleAr} · ${termObj.titleAr}`,
                        numeralMode
                      )}
                    </div>
                    <div className="text-sm font-black truncate">
                      {formatNum(`${chapter.numberLabelAr}: ${chapter.titleAr}`, numeralMode)}
                    </div>
                  </div>
                  <div className="text-3xl shrink-0" aria-hidden="true">
                    {lesson.icon}
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      {isAr ? 'عنوان الدرس' : 'Lesson Title'}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                      {formatNum(lesson.titleAr, numeralMode)}
                    </h3>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border-r-4 border-emerald-600 space-y-2">
                    <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                      {isAr ? 'ملخص وفكرة الدرس' : 'Lesson Summary & Key Idea'}
                    </div>
                    <p className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 leading-relaxed">
                      {formatNum(lesson.explanationAr, numeralMode)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSendCardToBoard(chapter, lesson)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black flex items-center gap-2 shadow-sm transition-all active:scale-95"
                    >
                      <Presentation className="w-4 h-4 shrink-0" />
                      <span>{isAr ? 'إرسال / عرض بطاقة الدرس على السبورة' : 'Display Lesson Card on Board'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveTab('lab');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-xs sm:text-sm font-extrabold flex items-center gap-2 hover:border-sky-400"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>{isAr ? 'جرّب المختبر التفاعلي للدرس' : 'Open Lesson Lab'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveTab('practice');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs sm:text-sm font-extrabold flex items-center gap-2 hover:border-amber-400"
                    >
                      <Gamepad2 className="w-4 h-4 shrink-0" />
                      <span>{isAr ? 'ابدأ تمرين سريع' : 'Start Quick Quiz'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'lab' && (
            <div className="space-y-4">
              <div className="px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                  {formatNum(lesson.explanationAr, numeralMode)}
                </p>
                <button
                  type="button"
                  onClick={() => handleSendCardToBoard(chapter, lesson)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5 shrink-0"
                >
                  <Presentation className="w-3.5 h-3.5" />
                  <span>{isAr ? 'عرض على السبورة' : 'Send to Board'}</span>
                </button>
              </div>
              {renderLabEngine(
                lesson.labEngine,
                lesson.config,
                language,
                numeralMode,
                resetSignal
              )}
            </div>
          )}

          {activeTab === 'practice' && (
            <LessonPracticeQuiz
              key={`${lesson.id}-${resetSignal}`}
              lesson={adaptedLesson}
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
  // BROWSER VIEW: GRADES 1–6 -> TERM 1 / TERM 2 -> CHAPTERS -> LESSONS
  // =======================================================
  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header Bar + Breadcrumb */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToMainMenu();
              }}
              className="hover:text-emerald-600 flex items-center gap-1 whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isAr ? 'القائمة الرئيسية' : 'Main Menu'}</span>
            </button>
            {isAr ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            <span className="text-emerald-700 dark:text-emerald-400 font-black whitespace-nowrap">
              {isAr ? 'المنهج السعودي (1–6) · 1448هـ' : 'Saudi Curriculum (1–6)'}
            </span>
            {isAr ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            <span className="text-slate-900 dark:text-white font-black whitespace-nowrap">
              {formatNum(gradeObj.titleAr, numeralMode)}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
            {formatNum(
              `مكتبة الرياضيات السعودية ١٤٤٨هـ — ${gradeObj.titleAr} (${termObj.titleAr})`,
              numeralMode
            )}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleAudio}
            title={audioMuted ? (isAr ? 'تشغيل الصوت' : 'Unmute') : isAr ? 'كتم الصوت' : 'Mute'}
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

      {/* Main Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {/* Grade 1–6 Switcher Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {SAUDI_GRADE_ORDER.map((gId) => {
            const g = SAUDI_CURRICULUM_REGISTRY[gId];
            const isSelected = gId === selectedGradeId;
            return (
              <button
                key={gId}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedGradeId(gId);
                  setSearchQuery('');
                  setCollapsedChapterIds({});
                }}
                className={`p-3 rounded-2xl border-2 text-start transition-all flex items-center gap-2.5 ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/90 dark:bg-emerald-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-300'
                }`}
              >
                <div
                  style={{ background: `linear-gradient(135deg, ${g.accentFrom}, ${g.accentTo})` }}
                  className="w-9 h-9 rounded-xl text-white font-black text-sm flex items-center justify-center shrink-0 font-mono-num"
                >
                  {formatNum(g.badgeText, numeralMode)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-slate-900 dark:text-white truncate">
                    {formatNum(g.titleAr.replace('الصف ', '').replace(' الابتدائي', ''), numeralMode)}
                  </div>
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate">
                    {isAr ? 'الابتدائي' : g.titleEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Term Tabs + Search Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800">
            {(['term1', 'term2'] as const).map((tId) => {
              const t = gradeObj.terms[tId];
              const count = t.chapters.reduce((sum, c) => sum + c.lessons.length, 0);
              const active = selectedTermId === tId;
              return (
                <button
                  key={tId}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedTermId(tId);
                    setCollapsedChapterIds({});
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {formatNum(
                    `${isAr ? t.titleAr : t.titleEn} (${count})`,
                    numeralMode
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 flex-1 min-w-[220px] max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? 'ابحث باسم الدرس أو الفصل أو الفكرة...' : 'Search lesson or chapter...'}
                className="w-full pr-9 pl-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 whitespace-nowrap font-mono-num">
              {formatNum(`${totalLessonsCount} درس`, numeralMode)}
            </span>
          </div>
        </div>

        {/* Chapters & Lessons List */}
        {filteredChapters.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
            {isAr ? 'لا توجد دروس مطابقة لبحثك في هذا الفصل.' : 'No matching lessons found.'}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredChapters.map((chapter) => {
              const isCollapsed = Boolean(collapsedChapterIds[chapter.id]);
              return (
                <section
                  key={chapter.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedChapterIds((prev) => ({
                        ...prev,
                        [chapter.id]: !prev[chapter.id],
                      }))
                    }
                    className="w-full px-4 sm:px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: gradeObj.accentFrom }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-black text-white shrink-0 whitespace-nowrap"
                      >
                        {formatNum(chapter.numberLabelAr, numeralMode)}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                        {formatNum(chapter.titleAr, numeralMode)}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 text-xs font-bold text-slate-500 dark:text-slate-400">
                      <span className="font-mono-num">
                        {formatNum(`${chapter.lessons.length} دروس`, numeralMode)}
                      </span>
                      {isCollapsed ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronUp className="w-4 h-4" />
                      )}
                    </div>
                  </button>

                  {!isCollapsed && (
                    <div className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {chapter.lessons.map((lesson, idx) => (
                        <div
                          key={lesson.id}
                          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 transition-all flex flex-col justify-between gap-3 group shadow-2xs"
                        >
                          <button
                            type="button"
                            onClick={() => openLessonDetail(chapter, lesson)}
                            className="text-start space-y-2 focus:outline-none"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                              <span className="font-mono-num">
                                {formatNum(`الدرس ${idx + 1}`, numeralMode)}
                              </span>
                              <span className="text-xl" aria-hidden="true">
                                {lesson.icon}
                              </span>
                            </div>
                            <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-snug">
                              {formatNum(lesson.titleAr, numeralMode)}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                              {formatNum(lesson.explanationAr, numeralMode)}
                            </p>
                          </button>

                          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openLessonDetail(chapter, lesson)}
                              className="text-[11px] font-black text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                            >
                              <span>{isAr ? 'شرح وتطبيق الدرس' : 'Explain & Practice'}</span>
                              {isAr ? (
                                <ChevronLeft className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSendCardToBoard(chapter, lesson)}
                              title={isAr ? 'إرسال بطاقة الشرح إلى السبورة فوراً' : 'Send card directly to board'}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold flex items-center gap-1 transition-colors shrink-0"
                            >
                              <Presentation className="w-3 h-3" />
                              <span>{isAr ? 'عرض على السبورة' : 'To Board'}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
