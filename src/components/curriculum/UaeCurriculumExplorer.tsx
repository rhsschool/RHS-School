import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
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
  UAE_CURRICULUM_REGISTRY,
  UAE_GRADE_ORDER,
  UaeChapter,
  UaeGradeId,
  UaeLesson,
  UaeTermId,
} from '../../data/uaeCurriculum';
import { LessonPathwayContext } from '../../data/lessonPathwayTypes';

interface UaeCurriculumExplorerProps {
  language: Language;
  numeralMode: NumeralMode;
  onClose: () => void;
  onBackToMainMenu: () => void;
  onSelectLessonPathway: (ctx: LessonPathwayContext) => void;
  onToggleLanguage?: () => void;
  onToggleNumeralMode?: () => void;
}

export const UaeCurriculumExplorer: React.FC<UaeCurriculumExplorerProps> = ({
  language,
  numeralMode,
  onClose,
  onBackToMainMenu,
  onSelectLessonPathway,
  onToggleLanguage,
  onToggleNumeralMode,
}) => {
  const isAr = language === 'ar';
  const [selectedGradeId, setSelectedGradeId] = useState<UaeGradeId>('uae1');
  const [selectedTermId, setSelectedTermId] = useState<UaeTermId>('term1');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedChapterIds, setCollapsedChapterIds] = useState<Record<string, boolean>>({});
  const [audioMuted, setAudioMuted] = useState<boolean>(() => soundEngine.isMuted());

  const gradeObj = UAE_CURRICULUM_REGISTRY[selectedGradeId];
  const termObj = gradeObj.terms[selectedTermId];

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return termObj.chapters;
    return termObj.chapters
      .map((ch) => ({
        ...ch,
        lessons: ch.lessons.filter(
          (ls) =>
            ls.titleAr.toLowerCase().includes(q) ||
            ls.titleEn.toLowerCase().includes(q) ||
            ls.explanationAr.toLowerCase().includes(q) ||
            ch.titleAr.toLowerCase().includes(q)
        ),
      }))
      .filter((ch) => ch.lessons.length > 0);
  }, [termObj, searchQuery]);

  const totalLessonsCount = useMemo(
    () => termObj.chapters.reduce((s, ch) => s + ch.lessons.length, 0),
    [termObj]
  );

  const handleToggleAudio = () => {
    const nextMuted = !audioMuted;
    soundEngine.setMuted(nextMuted);
    setAudioMuted(nextMuted);
    if (!nextMuted) soundEngine.playClick();
  };

  const launchUaeLesson = (chapter: UaeChapter, lesson: UaeLesson) => {
    soundEngine.playCheck();
    onSelectLessonPathway({
      id: lesson.id,
      country: 'uae',
      gradeLabelAr: gradeObj.titleAr,
      gradeLabelEn: gradeObj.titleEn,
      gradeNumber: gradeObj.gradeNumber,
      termLabelAr: termObj.titleAr,
      termLabelEn: termObj.titleEn,
      unitLabelAr: `${chapter.numberLabelAr}: ${chapter.titleAr}`,
      unitLabelEn: `${chapter.numberLabelEn}: ${chapter.titleEn}`,
      titleAr: lesson.titleAr,
      titleEn: lesson.titleEn,
      descAr: lesson.explanationAr,
      descEn: lesson.explanationEn,
      icon: lesson.icon,
      labEngine: lesson.labEngine,
      config: lesson.config,
    });
  };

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
              className="hover:text-teal-600 flex items-center gap-1 whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isAr ? 'القائمة الرئيسية' : 'Main Menu'}</span>
            </button>
            {isAr ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            <span className="text-teal-700 dark:text-teal-400 font-black whitespace-nowrap">
              {isAr ? 'المنهج الإماراتي (1–9)' : 'UAE Curriculum (1–9)'}
            </span>
            {isAr ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            <span className="text-slate-900 dark:text-white font-black whitespace-nowrap">
              {formatNum(isAr ? gradeObj.titleAr : gradeObj.titleEn, numeralMode)}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
            {formatNum(
              isAr
                ? `مكتبة الرياضيات الإماراتية — ${gradeObj.titleAr} (${termObj.titleAr})`
                : `UAE Math Curriculum — ${gradeObj.titleEn} (${termObj.titleEn})`,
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
                : 'bg-teal-50 dark:bg-teal-950/40 border-teal-300 text-teal-700 dark:text-teal-300'
            }`}
          >
            {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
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

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToMainMenu();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold flex items-center gap-1"
          >
            {isAr ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            <span>{isAr ? 'تغيير الدولة / المنهج' : 'Switch Country'}</span>
          </button>
          <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
            {isAr
              ? '🇦🇪 اختاري أي درس لفتح مسار الدرس التفاعلي (6 محطات) داخل السبورة'
              : '🇦🇪 Select any lesson to launch the 6-Station Interactive Pathway'}
          </span>
        </div>

        {/* Grades 1–9 Switcher */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
          {UAE_GRADE_ORDER.map((gId) => {
            const g = UAE_CURRICULUM_REGISTRY[gId];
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
                className={`p-2.5 rounded-2xl border-2 text-start transition-all flex flex-col gap-1 ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/90 dark:bg-teal-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-300'
                }`}
              >
                <div
                  style={{ background: `linear-gradient(135deg, ${g.accentFrom}, ${g.accentTo})` }}
                  className="w-8 h-8 rounded-xl text-white font-black text-xs flex items-center justify-center font-mono-num"
                >
                  {formatNum(g.gradeNumber, numeralMode)}
                </div>
                <div className="text-[11px] font-black text-slate-900 dark:text-white truncate">
                  {isAr ? `الصف ${formatNum(g.gradeNumber, numeralMode)}` : `Grade ${g.gradeNumber}`}
                </div>
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate">
                  {isAr ? g.cycleLabelAr : g.cycleLabelEn}
                </div>
              </button>
            );
          })}
        </div>

        {/* Term Tabs & Search */}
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
                      ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {formatNum(`${isAr ? t.titleAr : t.titleEn} (${count})`, numeralMode)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 flex-1 min-w-[220px] max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? 'ابحث باسم الدرس أو الوحدة...' : 'Search UAE lessons...'}
                className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
              />
            </div>
            <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 whitespace-nowrap font-mono-num">
              {formatNum(`${totalLessonsCount} ${isAr ? 'دروس' : 'lessons'}`, numeralMode)}
            </span>
          </div>
        </div>

        {/* Chapters & Lessons */}
        {filteredChapters.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm font-bold text-slate-500">
            {isAr ? 'لا توجد دروس مطابقة للبحث.' : 'No matching lessons found.'}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredChapters.map((ch) => {
              const isCollapsed = Boolean(collapsedChapterIds[ch.id]);
              return (
                <section
                  key={ch.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedChapterIds((prev) => ({
                        ...prev,
                        [ch.id]: !prev[ch.id],
                      }))
                    }
                    className="w-full px-4 sm:px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: gradeObj.accentFrom }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-black text-white shrink-0 whitespace-nowrap"
                      >
                        {formatNum(isAr ? ch.numberLabelAr : ch.numberLabelEn, numeralMode)}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                        {formatNum(isAr ? ch.titleAr : ch.titleEn, numeralMode)}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-xs font-bold text-slate-500">
                      <span className="font-mono-num">
                        {formatNum(`${ch.lessons.length}`, numeralMode)}
                      </span>
                      {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                    </div>
                  </button>

                  {!isCollapsed && (
                    <div className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {ch.lessons.map((lesson, idx) => (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => launchUaeLesson(ch, lesson)}
                          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-500 hover:shadow-sm text-start transition-all flex flex-col justify-between gap-2.5 group"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                              <span className="font-mono-num">
                                {formatNum(isAr ? `الدرس ${idx + 1}` : `Lesson ${idx + 1}`, numeralMode)}
                              </span>
                              <span className="text-xl" aria-hidden="true">
                                {lesson.icon}
                              </span>
                            </div>
                            <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 leading-snug">
                              {formatNum(isAr ? lesson.titleAr : lesson.titleEn, numeralMode)}
                            </h4>
                            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                              {isAr ? lesson.titleEn : lesson.titleAr}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                              {formatNum(isAr ? lesson.explanationAr : lesson.explanationEn, numeralMode)}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-black text-teal-600 dark:text-teal-400">
                            <span className="flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{isAr ? 'فتح مسار الدرس (٦ محطات)' : 'Open 6-Station Pathway'}</span>
                            </span>
                            {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          </div>
                        </button>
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
