import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  ClipboardPaste,
  CloudOff,
  FileUp,
  FolderOpen,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import {
  CustomGameQuestion,
  loadSavedQuestionBanksAsync,
  loadSavedQuestionBanksSync,
  normalizeImportedQuestions,
  parseUnstructuredQuestionsText,
  persistSavedQuestionBanks,
  QuestionSubject,
  SavedQuestionBank,
  SUBJECT_LABELS,
} from '../data/gameQuestions';
import { extractQuestionsFromFile } from '../utils/questionFileExtractor';

interface SmartQuestionImporterPanelProps {
  language: Language;
  numeralMode: NumeralMode;
  isOnline: boolean;
  subject: QuestionSubject;
  setSubject: (s: QuestionSubject) => void;
  categoryTag: string;
  setCategoryTag: (t: string) => void;
  activeQuestions: CustomGameQuestion[];
  onApplyQuestions: (nextQuestions: CustomGameQuestion[], mode: 'append' | 'replace') => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

type ImportMethodTab = 'file' | 'ai' | 'paste' | 'saved';

export const SmartQuestionImporterPanel: React.FC<SmartQuestionImporterPanelProps> = ({
  language,
  numeralMode,
  isOnline,
  subject,
  setSubject,
  categoryTag,
  setCategoryTag,
  activeQuestions,
  onApplyQuestions,
  onNotify,
}) => {
  const isAr = language === 'ar';
  const [methodTab, setMethodTab] = useState<ImportMethodTab>('file');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Preview drafts before adding to active bank
  const [previewDrafts, setPreviewDrafts] = useState<CustomGameQuestion[]>([]);
  const [previewSourceLabel, setPreviewSourceLabel] = useState<string>('');

  // File upload state
  const [isExtracting, setIsExtracting] = useState(false);
  const [preferAiRefinement, setPreferAiRefinement] = useState(false);
  const [extractedRawSnippet, setExtractedRawSnippet] = useState<string>('');

  // AI Generator state
  const [aiTopic, setAiTopic] = useState('');
  const [aiGrade, setAiGrade] = useState(isAr ? 'الصف الرابع الابتدائي' : 'Grade 4 Primary');
  const [aiCount, setAiCount] = useState(8);
  const [aiDifficulty, setAiDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [aiType, setAiType] = useState<'mcq' | 'truefalse' | 'complete' | 'mixed'>('mcq');
  const [isGenerating, setIsGenerating] = useState(false);

  // Smart paste state
  const [pasteText, setPasteText] = useState('');

  // Named saved banks (offline IndexedDB + localStorage)
  const [savedBanks, setSavedBanks] = useState<SavedQuestionBank[]>(() => loadSavedQuestionBanksSync());
  const [bankNameInput, setBankNameInput] = useState('');

  useEffect(() => {
    let mounted = true;
    loadSavedQuestionBanksAsync().then((loaded) => {
      if (mounted && loaded.length > 0) {
        setSavedBanks(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleFileChange = async (file: File) => {
    setIsExtracting(true);
    setExtractedRawSnippet('');
    try {
      const result = await extractQuestionsFromFile(file, {
        subject,
        categoryTag,
        language,
        isOnline,
        preferAiRefinement,
      });
      if (result.extractedPreviewText) {
        setExtractedRawSnippet(result.extractedPreviewText);
      }
      if (result.questions.length === 0) {
        soundEngine.playGentleWrong();
        onNotify(
          isAr
            ? 'لم يُعثر على أسئلة منسقة داخل الملف — يمكنك نسخ النص المستخرج وتعديله في تبويب "لصق نص".'
            : 'No structured questions found in this file. Try pasting text in the Smart Paste tab.',
          'err'
        );
        return;
      }
      soundEngine.playStar();
      setPreviewDrafts(result.questions);
      setPreviewSourceLabel(
        isAr
          ? `مستخرج من: ${file.name} (${result.sourceMethod === 'ai-ocr' ? 'ذكاء اصطناعي OCR' : 'تحليل محلي بدون إنترنت'})`
          : `Extracted from ${file.name} (${result.sourceMethod === 'ai-ocr' ? 'AI OCR' : 'Local Offline'})`
      );
      onNotify(
        isAr
          ? `تم تجهيز ${formatNum(result.questions.length, numeralMode)} سؤالاً للمراجعة قبل الإضافة!`
          : `Extracted ${result.questions.length} questions for preview!`
      );
    } catch (err) {
      soundEngine.playGentleWrong();
      onNotify(err instanceof Error ? err.message : 'Extraction failed', 'err');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleAiGenerate = async () => {
    if (!isOnline) {
      onNotify(
        isAr
          ? 'مولّد الأسئلة بالذكاء الاصطناعي متوقف حالياً لعدم توفر اتصال بالإنترنت.'
          : 'Cloud AI Generator is disabled while offline.',
        'err'
      );
      return;
    }
    const cleanTopic = aiTopic.trim();
    if (!cleanTopic) {
      soundEngine.playGentleWrong();
      onNotify(isAr ? 'أدخلي موضوع الدرس أولاً.' : 'Please enter a lesson topic first.', 'err');
      return;
    }
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: cleanTopic,
          grade: aiGrade,
          count: aiCount,
          difficulty: aiDifficulty,
          questionType: aiType,
          language,
          subject,
        }),
      });
      const data = (await res.json()) as { questions?: Array<Record<string, unknown>>; error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      const normalized = normalizeImportedQuestions(
        (data.questions || []) as Array<Partial<CustomGameQuestion>>,
        subject,
        categoryTag || cleanTopic
      );
      if (normalized.length === 0) {
        throw new Error(isAr ? 'لم يرجع النموذج أسئلة صالحة.' : 'No valid questions returned.');
      }
      soundEngine.playCelebration();
      setPreviewDrafts(normalized);
      setPreviewSourceLabel(
        isAr ? `مولّد ذكي: ${cleanTopic}` : `AI Generated: ${cleanTopic}`
      );
      onNotify(
        isAr
          ? `تم توليد ${formatNum(normalized.length, numeralMode)} سؤالاً — راجعيها ثم اعتمديها في الألعاب!`
          : `Generated ${normalized.length} questions! Review and add to games.`
      );
    } catch (err) {
      soundEngine.playGentleWrong();
      onNotify(
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر الاتصال بخدمة التوليد الذكي.'
          : 'Failed to generate questions.',
        'err'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSmartConvertPaste = () => {
    const parsed = parseUnstructuredQuestionsText(
      pasteText,
      subject,
      categoryTag,
      activeQuestions
    );
    if (parsed.length === 0) {
      soundEngine.playGentleWrong();
      onNotify(
        isAr
          ? 'تعذر التعرف على أسئلة — اكتبي سطراً لكل سؤال مثل: "س: ... أ) ... ب) ... الإجابة: أ" أو "السؤال | الصحيح | خطأ"'
          : 'Could not detect questions. Try "Q: ... A) ... B) ... Answer: A" or "Question | Answer".',
        'err'
      );
      return;
    }
    soundEngine.playStar();
    setPreviewDrafts(parsed);
    setPreviewSourceLabel(
      isAr ? 'محول ذكي من النص الملصوق (محلياً)' : 'Smart Paste Converter (Local Offline)'
    );
    onNotify(
      isAr
        ? `تم تحويل ${formatNum(parsed.length, numeralMode)} سؤالاً تلقائياً للمراجعة!`
        : `Converted ${parsed.length} questions for review!`
    );
  };

  const handleSaveCurrentBank = async () => {
    if (activeQuestions.length === 0) {
      onNotify(isAr ? 'لا توجد أسئلة نشطة لحفظها.' : 'No active questions to save.', 'err');
      return;
    }
    const cleanName =
      bankNameInput.trim() ||
      (categoryTag.trim()
        ? `${categoryTag.trim()}`
        : `${isAr ? SUBJECT_LABELS[subject].ar : SUBJECT_LABELS[subject].en} (${new Date().toLocaleDateString()})`);

    const nextBank: SavedQuestionBank = {
      id: `bank-${Date.now()}`,
      name: cleanName,
      subject,
      createdAt: Date.now(),
      questions: activeQuestions,
    };
    const updated = [nextBank, ...savedBanks];
    setSavedBanks(updated);
    setBankNameInput('');
    await persistSavedQuestionBanks(updated);
    soundEngine.playCheck();
    onNotify(
      isAr
        ? `✓ تم حفظ بنك الأسئلة "${cleanName}" محلياً للعمل بدون إنترنت!`
        : `✓ Saved "${cleanName}" locally for offline use!`
    );
  };

  const handleDeleteSavedBank = async (id: string) => {
    const updated = savedBanks.filter((b) => b.id !== id);
    setSavedBanks(updated);
    await persistSavedQuestionBanks(updated);
    soundEngine.playClick();
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4 shadow-sm">
      {/* Header + Save Named Bank Quick Action */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-indigo-600" />
            <span>{isAr ? 'بنك ومُدخِل الأسئلة الذكي الشامل' : 'Smart Question Bank & Universal Importer'}</span>
          </h4>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isAr
              ? 'ارفع ملفاً (PDF / Word / Excel / PPT / صورة) أو ولّد بالذكاء الاصطناعي أو الصق من واتساب، ثم احفظه للعمل بدون إنترنت.'
              : 'Upload PDF/Word/Excel/PPT/Image, generate via AI, or paste raw text — save offline for instant classroom play.'}
          </p>
        </div>

        {/* Save Named Question Bank Bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            type="text"
            value={bankNameInput}
            onChange={(e) => setBankNameInput(e.target.value)}
            placeholder={isAr ? 'اسم لحفظ البنك (مثلاً: مراجعة ٤ب)' : 'Bank name (e.g. Grade 4 Quiz)'}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500 w-44 sm:w-52"
          />
          <button
            type="button"
            onClick={handleSaveCurrentBank}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isAr ? 'حفظ بنك الأسئلة' : 'Save Bank'}</span>
          </button>
        </div>
      </div>

      {/* Shared Subject & Tag Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>{isAr ? 'تصنيف المادة' : 'Subject'}</span>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as QuestionSubject)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
          >
            {(Object.keys(SUBJECT_LABELS) as QuestionSubject[]).map((sub) => (
              <option key={sub} value={sub}>
                {SUBJECT_LABELS[sub].badge} {isAr ? SUBJECT_LABELS[sub].ar : SUBJECT_LABELS[sub].en}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>{isAr ? 'اسم الدرس / الوسم (اختياري)' : 'Lesson Tag (Optional)'}</span>
          <input
            type="text"
            value={categoryTag}
            onChange={(e) => setCategoryTag(e.target.value)}
            placeholder={isAr ? 'مثلاً: الوحدة الثالثة / جدول الضرب' : 'e.g. Unit 3 / Fractions'}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold outline-none"
          />
        </label>
      </div>

      {/* 3 Input Method Tabs + Saved Banks Tab */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-xs font-extrabold">
        <button
          type="button"
          onClick={() => setMethodTab('file')}
          className={`flex-1 min-w-[130px] px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            methodTab === 'file'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-900/60'
          }`}
        >
          <FileUp className="w-4 h-4 shrink-0" />
          <span>{isAr ? '١. رفع أي ملف / صورة' : '1. Upload Any File'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMethodTab('ai')}
          className={`flex-1 min-w-[140px] px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            methodTab === 'ai'
              ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-900/60'
          }`}
        >
          {isOnline ? <Sparkles className="w-4 h-4 shrink-0" /> : <CloudOff className="w-4 h-4 shrink-0 text-amber-500" />}
          <span>{isAr ? '٢. مولّد الذكاء الاصطناعي' : '2. AI Generator'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMethodTab('paste')}
          className={`flex-1 min-w-[140px] px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            methodTab === 'paste'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-900/60'
          }`}
        >
          <ClipboardPaste className="w-4 h-4 shrink-0" />
          <span>{isAr ? '٣. لصق وتحويل ذكي' : '3. Smart Paste'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMethodTab('saved')}
          className={`px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            methodTab === 'saved'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800'
          }`}
        >
          <BookmarkCheck className="w-4 h-4 shrink-0" />
          <span>
            {isAr
              ? `المحفوظة (${formatNum(savedBanks.length, numeralMode)})`
              : `Saved (${savedBanks.length})`}
          </span>
        </button>
      </div>

      {/* METHOD 1: UPLOAD ANY FILE */}
      {methodTab === 'file' && (
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.pptx,.xlsx,.xls,.csv,.txt,.json,image/png,image/jpeg,image/webp,application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileChange(f);
              e.target.value = '';
            }}
            className="hidden"
          />

          <button
            type="button"
            disabled={isExtracting}
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-6 px-4 rounded-2xl border-2 border-dashed border-sky-300 dark:border-sky-700 bg-sky-50/70 dark:bg-sky-950/25 hover:bg-sky-100/80 dark:hover:bg-sky-950/45 transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-60"
          >
            {isExtracting ? (
              <Loader2 className="w-8 h-8 text-sky-600 animate-spin" />
            ) : (
              <FileUp className="w-8 h-8 text-sky-600" />
            )}
            <div className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-100">
              {isExtracting
                ? isAr
                  ? 'جاري استخراج الأسئلة وتحليل الملف...'
                  : 'Extracting questions from file...'
                : isAr
                ? 'اضغطي لاختيار ملف أسئلة (PDF · Word .docx · Excel .xlsx/.csv · PowerPoint .pptx · TXT · JSON · صورة)'
                : 'Click to upload (PDF · Word .docx · Excel .xlsx/.csv · PowerPoint .pptx · TXT · JSON · Image)'}
            </div>
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {isOnline
                ? isAr
                  ? 'تعمل ملفات المستندات والجداول محلياً فوراً، والصور المطبوعة عبر OCR السحابي.'
                  : 'Documents & spreadsheets parse locally; images use Cloud AI OCR.'
                : isAr
                ? 'وضع بدون إنترنت: ملفات PDF / Word / Excel / PowerPoint / TXT / JSON تعمل محلياً بالكامل (الصور OCR فقط تتطلب إنترنت).'
                : 'Offline Mode: PDF / Word / Excel / PowerPoint / TXT / JSON work locally; Image OCR requires internet.'}
            </div>
          </button>

          {isOnline && (
            <label className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={preferAiRefinement}
                onChange={(e) => setPreferAiRefinement(e.target.checked)}
                className="accent-sky-600"
              />
              <span>
                {isAr
                  ? 'استخدام الذكاء الاصطناعي لتنقية وتوليد خيارات إضافية لملفات Word / PDF المعقدة'
                  : 'Use AI refinement to generate distractors for unstructured Word/PDF files'}
              </span>
            </label>
          )}

          {extractedRawSnippet && (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 max-h-24 overflow-y-auto">
              <span className="font-bold">{isAr ? 'مقتطف مستخرج: ' : 'Preview snippet: '}</span>
              {extractedRawSnippet}
            </div>
          )}
        </div>
      )}

      {/* METHOD 2: CLOUD AI GENERATOR */}
      {methodTab === 'ai' && (
        <div className="space-y-3">
          {!isOnline && (
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-xs font-extrabold text-amber-800 dark:text-amber-200 flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>
                {isAr
                  ? 'أنت الآن بدون اتصال بالإنترنت — مولّد الذكاء الاصطناعي السحابي متوقف مؤقتاً. يمكنك استخدام بنوكك المحفوظة أو لصق النص أو رفع ملفات محلية.'
                  : 'You are currently offline — Cloud AI Generator is disabled. Use Saved Banks, Smart Paste, or local document import.'}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="space-y-1 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>{isAr ? 'عنوان الدرس أو الموضوع' : 'Lesson Topic / Prompt'}</span>
              <input
                type="text"
                disabled={!isOnline}
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder={isAr ? 'مثلاً: الكسور المتكافئة / الجهاز التنفسي / Past Simple' : 'e.g. Equivalent Fractions / Solar System'}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold outline-none disabled:opacity-50"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>{isAr ? 'المرحلة / الصف الدراسي' : 'Grade / Stage'}</span>
              <input
                type="text"
                disabled={!isOnline}
                value={aiGrade}
                onChange={(e) => setAiGrade(e.target.value)}
                placeholder={isAr ? 'مثلاً: الصف الخامس الابتدائي' : 'e.g. Grade 5'}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold outline-none disabled:opacity-50"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="space-y-1 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>{isAr ? 'عدد الأسئلة' : 'Question Count'}</span>
              <select
                disabled={!isOnline}
                value={aiCount}
                onChange={(e) => setAiCount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold disabled:opacity-50"
              >
                {[5, 8, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>
                    {formatNum(n, numeralMode)} {isAr ? 'أسئلة' : 'Questions'}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>{isAr ? 'مستوى الصعوبة' : 'Difficulty'}</span>
              <select
                disabled={!isOnline}
                value={aiDifficulty}
                onChange={(e) => setAiDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold disabled:opacity-50"
              >
                <option value="easy">{isAr ? 'سهل (تأسيسي)' : 'Easy'}</option>
                <option value="medium">{isAr ? 'متوسط (صفي)' : 'Medium'}</option>
                <option value="hard">{isAr ? 'تحدي (للمتفوقين)' : 'Hard / Challenge'}</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>{isAr ? 'نوع الأسئلة' : 'Question Format'}</span>
              <select
                disabled={!isOnline}
                value={aiType}
                onChange={(e) => setAiType(e.target.value as 'mcq' | 'truefalse' | 'complete' | 'mixed')}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold disabled:opacity-50"
              >
                <option value="mcq">{isAr ? 'اختيار من متعدد (MCQ)' : 'Multiple Choice (MCQ)'}</option>
                <option value="truefalse">{isAr ? 'صح أم خطأ' : 'True / False'}</option>
                <option value="complete">{isAr ? 'أكمل الفراغ' : 'Fill in the Blank'}</option>
                <option value="mixed">{isAr ? 'متنوع (الكل)' : 'Mixed'}</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            disabled={!isOnline || isGenerating}
            onClick={handleAiGenerate}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-105 disabled:opacity-50 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>
              {isGenerating
                ? isAr
                  ? 'جاري توليد الأسئلة بالذكاء الاصطناعي...'
                  : 'Generating Classroom Questions...'
                : isAr
                ? 'توليد الأسئلة الآن ومراجعتها'
                : 'Generate Questions & Preview'}
            </span>
          </button>
        </div>
      )}

      {/* METHOD 3: SMART PASTE TEXT */}
      {methodTab === 'paste' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            <span>
              {isAr
                ? 'الصقي أسئلة منسقة أو غير منسقة (واتساب، وورد، س/ج، خيارات أ ب ج د، أو علامة | ) وسنحوّلها تلقائياً بدون إنترنت:'
                : 'Paste formatted or unformatted text (WhatsApp, Word, Q/A, A/B/C/D options, or | delimiters):'}
            </span>
            <button
              type="button"
              onClick={() =>
                setPasteText(
                  isAr
                    ? `1) ما عاصمة جمهورية مصر العربية؟\nأ) الإسكندرية\nب) القاهرة ✓\nج) أسوان\nد) الجيزة\n\n2) يدور كوكب الأرض حول الشمس.\nالإجابة: صح\n\nس3: كم ناتج ٩ × ٧ ؟\nج: 63`
                    : `1) What is the capital of Egypt?\nA) Alexandria\nB) Cairo ✓\nC) Aswan\nD) Giza\n\n2) Earth orbits the Sun.\nAnswer: True\n\nQ3: What is 9 × 7?\nAns: 63`
                )
              }
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300"
            >
              {isAr ? '✨ مثال للتجربة' : '✨ Load Example'}
            </button>
          </div>

          <textarea
            rows={5}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder={
              isAr
                ? '1) السؤال هنا...\nأ) خيار ١\nب) خيار ٢ ✓\nالإجابة: ب\n\nأو ببساطة: السؤال | الإجابة الصحيحة | خطأ ١ | خطأ ٢'
                : '1) Your question...\nA) Option 1\nB) Option 2 ✓\nAnswer: B'
            }
            className="w-full p-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <button
            type="button"
            onClick={handleSmartConvertPaste}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99]"
          >
            <Wand2 className="w-4 h-4" />
            <span>{isAr ? 'تحويل تلقائي لأسئلة' : 'Auto-Convert to Questions'}</span>
          </button>
        </div>
      )}

      {/* SAVED NAMED BANKS (OFFLINE LIBRARY) */}
      {methodTab === 'saved' && (
        <div className="space-y-2.5">
          {savedBanks.length === 0 ? (
            <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center space-y-2">
              <div className="text-2xl">💾</div>
              <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                {isAr
                  ? 'لا توجد بنوك أسئلة محفوظة بعد'
                  : 'No saved question banks yet'}
              </div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'اكتبي اسماً في خانة «حفظ بنك الأسئلة» بالأعلى لحفظ أسئلتك وتشغيلها في أي وقت بدون إنترنت.'
                  : 'Type a name and click "Save Bank" above to reuse your banks offline anytime.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pe-1">
              {savedBanks.map((bank) => {
                const subMeta = SUBJECT_LABELS[bank.subject] || SUBJECT_LABELS.general;
                return (
                  <div
                    key={bank.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black text-slate-900 dark:text-white truncate">
                        {subMeta.badge} {bank.name}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        {formatNum(bank.questions.length, numeralMode)}{' '}
                        {isAr ? 'سؤال · محفوظ محلياً' : 'Qs · Offline Ready'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onApplyQuestions(bank.questions, 'replace');
                          soundEngine.playCelebration();
                          onNotify(
                            isAr
                              ? `تم تحميل بنك "${bank.name}" (${formatNum(bank.questions.length, numeralMode)} سؤال)`
                              : `Loaded bank "${bank.name}"`
                          );
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black flex items-center gap-1"
                        title={isAr ? 'تشغيل هذا البنك' : 'Load this bank'}
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تشغيل' : 'Load'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSavedBank(bank.id)}
                        className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/50"
                        title={isAr ? 'حذف البنك' : 'Delete bank'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PREVIEW & EDIT STAGING AREA */}
      {previewDrafts.length > 0 && (
        <div className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/90 to-sky-50/90 dark:from-slate-950 dark:to-slate-900 border-2 border-emerald-400/70 dark:border-emerald-700 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs sm:text-sm font-black text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {isAr
                    ? `معاينة وتعديل قبل الإضافة (${formatNum(previewDrafts.length, numeralMode)} سؤال)`
                    : `Preview & Edit Before Adding (${previewDrafts.length} Qs)`}
                </span>
              </div>
              {previewSourceLabel && (
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  {previewSourceLabel}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onApplyQuestions(previewDrafts, 'append');
                  setPreviewDrafts([]);
                  soundEngine.playCelebration();
                  onNotify(
                    isAr
                      ? '✓ تمت إضافة الأسئلة إلى البنك النشط لجميع الألعاب!'
                      : '✓ Appended questions to the active game bank!'
                  );
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'إضافة للبنك' : 'Add to Bank'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyQuestions(previewDrafts, 'replace');
                  setPreviewDrafts([]);
                  soundEngine.playCelebration();
                  onNotify(
                    isAr
                      ? '✓ تم اعتماد الأسئلة الجديدة كبنك أساسي للألعاب!'
                      : '✓ Replaced active bank with new questions!'
                  );
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black shadow-xs"
              >
                {isAr ? 'اعتماد كلي (استبدال)' : 'Replace All'}
              </button>
              <button
                type="button"
                onClick={() => setPreviewDrafts([])}
                className="p-1.5 rounded-xl bg-white dark:bg-slate-800 text-rose-500 border border-rose-200 dark:border-rose-800"
                title={isAr ? 'إغلاق المعاينة' : 'Discard preview'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto space-y-2 pe-1">
            {previewDrafts.map((q, qIdx) => (
              <div
                key={q.id}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black text-sky-600 font-mono-num shrink-0">
                    #{formatNum(qIdx + 1, numeralMode)}
                  </span>
                  <input
                    type="text"
                    value={isAr ? q.qAr : q.qEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPreviewDrafts((prev) =>
                        prev.map((item) =>
                          item.id === q.id ? { ...item, qAr: val, qEn: val } : item
                        )
                      );
                    }}
                    className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewDrafts((prev) => prev.filter((item) => item.id !== q.id))}
                    className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                    title={isAr ? 'حذف من المعاينة' : 'Remove'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {q.options.map((opt, oi) => (
                    <div
                      key={oi}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[11px] ${
                        q.answerIdx === oi
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`draft-ans-${q.id}`}
                        checked={q.answerIdx === oi}
                        onChange={() =>
                          setPreviewDrafts((prev) =>
                            prev.map((item) =>
                              item.id === q.id ? { ...item, answerIdx: oi } : item
                            )
                          )
                        }
                        className="accent-emerald-600 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const v = e.target.value;
                          setPreviewDrafts((prev) =>
                            prev.map((item) => {
                              if (item.id !== q.id) return item;
                              const nextOpts = [...item.options];
                              nextOpts[oi] = v;
                              return { ...item, options: nextOpts };
                            })
                          );
                        }}
                        className="flex-1 min-w-0 bg-transparent font-bold outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
