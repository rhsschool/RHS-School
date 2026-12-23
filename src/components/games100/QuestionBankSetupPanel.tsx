import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  Eraser,
  FolderPlus,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  User,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import {
  CustomGameQuestion,
  DEFAULT_GAME_QUESTIONS,
  parseSmartQuestionsInput,
  QuestionSubject,
  SUBJECT_LABELS,
} from '../../data/gameQuestions';
import { SmartQuestionImporterPanel } from '../SmartQuestionImporterPanel';

export interface SessionPlayersConfig {
  soloName: string;
  teamAName: string;
  teamBName: string;
}

interface QuestionBankSetupPanelProps {
  language: Language;
  numeralMode: NumeralMode;
  questions: CustomGameQuestion[];
  setQuestions: React.Dispatch<React.SetStateAction<CustomGameQuestion[]>>;
  players: SessionPlayersConfig;
  setPlayers: React.Dispatch<React.SetStateAction<SessionPlayersConfig>>;
  activeTagFilter: string;
  setActiveTagFilter: (tag: string) => void;
  onStartPlaying: () => void;
  isOnline?: boolean;
}

export const QuestionBankSetupPanel: React.FC<QuestionBankSetupPanelProps> = ({
  language,
  numeralMode,
  questions,
  setQuestions,
  players,
  setPlayers,
  activeTagFilter,
  setActiveTagFilter,
  onStartPlaying,
  isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true,
}) => {
  const isAr = language === 'ar';
  const [entryMode, setEntryMode] = useState<'single' | 'bulk'>('single');
  const [subject, setSubject] = useState<QuestionSubject>('math');
  const [customTag, setCustomTag] = useState('');
  const [prompt, setPrompt] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [wrong1, setWrong1] = useState('');
  const [wrong2, setWrong2] = useState('');
  const [wrong3, setWrong3] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const uniqueTags = Array.from(
    new Set(
      questions
        .map((q) => q.categoryTag)
        .filter((t): t is string => Boolean(t && t.trim()))
    )
  );

  const customCount = questions.filter((q) => q.isCustom).length;

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const handleAddSingle = () => {
    const cleanPrompt = prompt.trim();
    const cleanCorrect = correctAnswer.trim();
    if (!cleanPrompt || !cleanCorrect) {
      soundEngine.playGentleWrong();
      flashNotice(
        isAr
          ? 'يرجى كتابة السؤال والإجابة الصحيحة أولاً'
          : 'Please enter both the Question and the Correct Answer'
      );
      return;
    }

    const distractors = [wrong1.trim(), wrong2.trim(), wrong3.trim()].filter(Boolean);
    const autoDistractors = [...distractors];
    if (autoDistractors.length === 0) {
      const otherAnswers = questions
        .map((q) => q.options[q.answerIdx])
        .filter((a) => a && a !== cleanCorrect);
      for (const candidate of otherAnswers) {
        if (!autoDistractors.includes(candidate) && autoDistractors.length < 3) {
          autoDistractors.push(candidate);
        }
      }
      if (autoDistractors.length < 2) {
        autoDistractors.push(isAr ? 'خيار بديل ١' : 'Option B', isAr ? 'خيار بديل ٢' : 'Option C');
      }
    }

    const rawOptions = [cleanCorrect, ...autoDistractors.slice(0, 3)];
    const shift = questions.length % rawOptions.length;
    const rotated = [...rawOptions.slice(shift), ...rawOptions.slice(0, shift)];
    const answerIdx = Math.max(0, rotated.indexOf(cleanCorrect));

    const nextQ: CustomGameQuestion = {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      subject,
      categoryTag: customTag.trim() || undefined,
      qAr: cleanPrompt,
      qEn: cleanPrompt,
      options: rotated,
      answerIdx,
      isCustom: true,
    };

    soundEngine.playCheck();
    setQuestions((prev) => [nextQ, ...prev]);
    setPrompt('');
    setCorrectAnswer('');
    setWrong1('');
    setWrong2('');
    setWrong3('');
    flashNotice(isAr ? 'تمت إضافة السؤال إلى بنك الألعاب الـ ١٠٠!' : 'Added to all 100 3D Games!');
  };

  const handleBulkAdd = (replaceExisting: boolean) => {
    const parsed = parseSmartQuestionsInput(bulkText, subject, customTag, replaceExisting ? [] : questions);
    if (parsed.length === 0) {
      soundEngine.playGentleWrong();
      flashNotice(
        isAr
          ? 'تأكدي من كتابة كل سؤال في سطر بالشكل: السؤال | الإجابة الصحيحة | خطأ 1 | خطأ 2'
          : 'Write one question per line: Question | Correct Answer | Wrong 1 | Wrong 2'
      );
      return;
    }
    soundEngine.playCelebration();
    setQuestions((prev) => (replaceExisting ? parsed : [...parsed, ...prev]));
    setBulkText('');
    flashNotice(
      isAr
        ? `تم حقن ${formatNum(parsed.length, numeralMode)} سؤالاً في جميع الألعاب الـ ١٠٠!`
        : `Injected ${parsed.length} questions into all 100 3D games!`
    );
  };

  const handleClearAndPasteMode = () => {
    soundEngine.playClick();
    setQuestions([]);
    setEntryMode('bulk');
    flashNotice(
      isAr
        ? 'تم تفريغ البنك! الصقي قائمة أسئلتك الآن واضغطي حفظ'
        : 'Bank cleared! Paste your custom questions list now'
    );
  };

  const handleLoadSampleQuestions = () => {
    soundEngine.playCheck();
    setQuestions(DEFAULT_GAME_QUESTIONS);
    setActiveTagFilter('all');
    flashNotice(
      isAr ? 'تم تحميل الأسئلة التجريبية الجاهزة' : 'Sample questions loaded cleanly'
    );
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Hero Setup Header */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-sky-700 dark:text-sky-300">
              {isAr
                ? 'بنك الأسئلة الموحد · تشغيل فوري لجميع الألعاب الـ ١٠٠ ثلاثية الأبعاد'
                : 'Unified Question Bank · Powers All 100 Interactive 3D Games'}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {isAr
                ? 'إعداد الحصة وبنك الأسئلة المشترك'
                : 'Question Bank & Classroom Session Setup'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {isAr
                ? 'أدخلي أسئلتك مرة واحدة هنا (عربي، إنجليزي، رياضيات، علوم أو أي مادة) وستعمل فوراً في كل الألعاب من اللعبة ١ حتى اللعبة ١٠٠.'
                : 'Enter your custom questions once here (Arabic, English, Math, Science, or any subject) and every single one of the 100 3D games plays with them immediately.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLoadSampleQuestions}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-extrabold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isAr ? 'تحميل أمثلة جاهزة' : 'Load Sample'}</span>
            </button>
            <button
              type="button"
              onClick={handleClearAndPasteMode}
              className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800 text-xs font-extrabold flex items-center gap-1.5 transition-colors"
            >
              <Eraser className="w-4 h-4" />
              <span>{isAr ? 'مسح الكل ولصق أسئلتي' : 'Clear & Paste Mine'}</span>
            </button>
            <button
              type="button"
              disabled={questions.length === 0}
              onClick={() => {
                soundEngine.playClick();
                onStartPlaying();
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 disabled:opacity-50 text-white text-sm font-black flex items-center gap-2 shadow-md transition-all active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {isAr
                  ? `ابدأ اللعب (${formatNum(questions.length, numeralMode)} سؤال)`
                  : `Launch 100 Games (${questions.length} Qs)`}
              </span>
            </button>
          </div>
        </div>

        {notice && (
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-xs sm:text-sm font-extrabold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Session Players & Teams Setup */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-3 shadow-xs">
          <label className="space-y-1 text-xs font-bold text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
              <User className="w-3.5 h-3.5" />
              {isAr ? 'اسم الطالب (لألعاب 1-on-1 الفردية)' : 'Solo Student Name (1-on-1)'}
            </span>
            <input
              type="text"
              value={players.soloName}
              onChange={(e) => setPlayers((p) => ({ ...p, soloName: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-extrabold outline-none focus:ring-2 focus:ring-sky-500"
            />
          </label>
          <label className="space-y-1 text-xs font-bold text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
              <Users className="w-3.5 h-3.5" />
              {isAr ? 'اسم الفريق الأول (فريق أ)' : 'Team 1 Name'}
            </span>
            <input
              type="text"
              value={players.teamAName}
              onChange={(e) => setPlayers((p) => ({ ...p, teamAName: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-extrabold outline-none focus:ring-2 focus:ring-rose-500"
            />
          </label>
          <label className="space-y-1 text-xs font-bold text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
              <Users className="w-3.5 h-3.5" />
              {isAr ? 'اسم الفريق الثاني (فريق ب)' : 'Team 2 Name'}
            </span>
            <input
              type="text"
              value={players.teamBName}
              onChange={(e) => setPlayers((p) => ({ ...p, teamBName: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-extrabold outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>
        </div>

        {/* Universal Smart Question Importer (File Upload, Cloud AI Generator, Smart Paste, Offline Saved Banks) */}
        <SmartQuestionImporterPanel
          language={language}
          numeralMode={numeralMode}
          isOnline={isOnline}
          subject={subject}
          setSubject={setSubject}
          categoryTag={customTag}
          setCategoryTag={setCustomTag}
          activeQuestions={questions}
          onApplyQuestions={(next, mode) => {
            setQuestions((prev) => (mode === 'replace' ? next : [...next, ...prev]));
          }}
          onNotify={(msg) => flashNotice(msg)}
        />

        {/* Main Split: Question Input Form + Active Question Bank List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left/Start Column: Add / Bulk Paste */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setEntryMode('single')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
                    entryMode === 'single'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إضافة سؤال واحد' : 'Add One by One'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEntryMode('bulk')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
                    entryMode === 'bulk'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>{isAr ? 'لصق مجموعة أسئلة' : 'Bulk Paste List'}</span>
                </button>
              </div>
            </div>

            {/* Subject + Custom Category Tag */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>{isAr ? 'المادة' : 'Subject'}</span>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as QuestionSubject)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                >
                  {(Object.keys(SUBJECT_LABELS) as QuestionSubject[]).map((sub) => (
                    <option key={sub} value={sub}>
                      {SUBJECT_LABELS[sub].badge} {isAr ? SUBJECT_LABELS[sub].ar : SUBJECT_LABELS[sub].en}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>{isAr ? 'وسم / عنوان الدرس (اختياري)' : 'Topic Tag (Optional)'}</span>
                <input
                  type="text"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  placeholder={isAr ? 'مثلاً: جدول الضرب / Unit 3' : 'e.g. Fractions / Phonics'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold outline-none"
                />
              </label>
            </div>

            {entryMode === 'single' ? (
              <div className="space-y-3">
                <label className="block space-y-1 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isAr ? '١. نص السؤال أو التحدي' : '1. Question / Prompt'}</span>
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={isAr ? 'مثلاً: ما ناتج ٦ × ٩ ؟ أو ما عكس كلمة سريع؟' : 'e.g. What is 6 × 9?'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </label>

                <label className="block space-y-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <span>{isAr ? '٢. الإجابة الصحيحة' : '2. Correct Answer'}</span>
                  <input
                    type="text"
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    placeholder={isAr ? 'الإجابة الصحيحة (تستخدم في كل الألعاب)' : 'Exact correct answer'}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-sm font-black outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>

                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {isAr
                      ? '٣. خيارات خاطئة / مشتتات (٢ إلى ٣ خيارات)'
                      : '3. Distractors / Wrong Options (2–3 options)'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={wrong1}
                      onChange={(e) => setWrong1(e.target.value)}
                      placeholder={isAr ? 'خطأ ١' : 'Wrong 1'}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold outline-none"
                    />
                    <input
                      type="text"
                      value={wrong2}
                      onChange={(e) => setWrong2(e.target.value)}
                      placeholder={isAr ? 'خطأ ٢' : 'Wrong 2'}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold outline-none"
                    />
                    <input
                      type="text"
                      value={wrong3}
                      onChange={(e) => setWrong3(e.target.value)}
                      placeholder={isAr ? 'خطأ ٣ (اختياري)' : 'Wrong 3 (opt)'}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddSingle}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'إضافة السؤال إلى بنك الـ ١٠٠ لعبة' : 'Add Question to 100-Game Bank'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold text-indigo-900 dark:text-indigo-200 leading-relaxed">
                  {isAr
                    ? 'اكتبي كل سؤال في سطر بصيغة: السؤال | الإجابة الصحيحة | خطأ ١ | خطأ ٢ | خطأ ٣ — أو اكتبي: السؤال | الإجابة الصحيحة (وسيتم توليد خيارات تلقائياً).'
                    : 'One line per question: Question | Correct Answer | Wrong 1 | Wrong 2 — or simply: Question | Answer.'}
                </div>
                <textarea
                  rows={7}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={
                    isAr
                      ? 'كم عدد أضلاع المثلث؟ | 3 | 4 | 5 | 6\nعاصمة السعودية؟ | الرياض | جدة | الدمام | مكة\n7 × 6 = ؟ | 42 | 36 | 48 | 49'
                      : '7 × 6 = ? | 42 | 36 | 48 | 49\nCapital of UAE? | Abu Dhabi | Dubai | Sharjah | Ajman'
                  }
                  className="w-full p-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleBulkAdd(false)}
                    className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>{isAr ? 'إضافة على البنك الحالي' : 'Append to Current Bank'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAdd(true)}
                    className="py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isAr ? 'استبدال البنك بهذه الأسئلة' : 'Replace Bank with These'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right/End Column: Active Questions List */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  {isAr
                    ? `الأسئلة النشطة الآن (${formatNum(questions.length, numeralMode)})`
                    : `Active Question Bank (${questions.length})`}
                </h3>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {isAr
                    ? `أسئلة مخصصة مضافة: ${formatNum(customCount, numeralMode)} · جاهزة في كل الألعاب`
                    : `Custom questions: ${customCount} · Live across all 100 games`}
                </div>
              </div>

              {uniqueTags.length > 0 && (
                <select
                  value={activeTagFilter}
                  onChange={(e) => setActiveTagFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                >
                  <option value="all">{isAr ? 'كل التصنيفات' : 'All Tags'}</option>
                  {uniqueTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {questions.length === 0 ? (
              <div className="flex-1 min-h-[240px] rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-6 text-center gap-3">
                <div className="text-3xl">📝</div>
                <div className="text-sm font-black text-slate-700 dark:text-slate-200">
                  {isAr ? 'بنك الأسئلة فارغ حالياً' : 'Your Question Bank is currently empty'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  {isAr
                    ? 'أضيفي أسئلتك من اليمين أو اضغطي "تحميل أمثلة جاهزة" لتجربة الـ ١٠٠ لعبة فوراً.'
                    : 'Add your custom questions on the left or click "Load Sample" to test all 100 3D games.'}
                </p>
              </div>
            ) : (
              <div className="flex-1 max-h-[360px] overflow-y-auto space-y-2 pe-1">
                {questions.map((q, idx) => {
                  const correct = q.options[q.answerIdx] ?? q.options[0];
                  return (
                    <div
                      key={q.id}
                      className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex items-start justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">#{formatNum(idx + 1, numeralMode)}</span>
                          <span>·</span>
                          <span>{SUBJECT_LABELS[q.subject].badge} {isAr ? SUBJECT_LABELS[q.subject].ar : SUBJECT_LABELS[q.subject].en}</span>
                          {q.categoryTag && (
                            <>
                              <span>·</span>
                              <span className="text-indigo-600 dark:text-indigo-300">{q.categoryTag}</span>
                            </>
                          )}
                        </div>
                        <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
                          {isAr ? q.qAr : q.qEn}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                          <span className="text-emerald-700 dark:text-emerald-300">
                            ✓ {correct}
                          </span>
                          <span className="text-slate-400">|</span>
                          <span className="text-slate-500 dark:text-slate-400 truncate">
                            {q.options.filter((_, i) => i !== q.answerIdx).join(' · ')}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setQuestions((prev) => prev.filter((item) => item.id !== q.id));
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/60 shrink-0"
                        title={isAr ? 'حذف السؤال' : 'Delete question'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
