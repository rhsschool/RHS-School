import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Eraser,
  Feather,
  Gamepad2,
  Highlighter,
  Layers,
  Scale,
  Search,
  Send,
  Sparkles,
  Stethoscope,
  Volume2,
  X,
} from 'lucide-react';
import { Language } from '../../i18n';
import { soundEngine } from '../../utils/soundEngine';
import {
  ADAD_CORRECTION_CHALLENGES,
  analyzeArabicWordConnections,
  ARABIC_LETTERS_28,
  ARABIC_PRIMARY_LEXICON,
  ArabicLetterEntry,
  ArabicLexiconEntry,
  BALAGHA_ANALYZER_ITEMS,
  BALAGHA_TOPIC_SECTIONS,
  generateAdadPhrase,
  HAMZA_SCALE_EXAMPLES,
  IMLA_DETECTIVE_CASES,
  IMLA_QUIZ_ITEMS,
  IMLA_RULE_SECTIONS,
  lookupArabicWord,
  MIZAN_LAB_ITEMS,
  NAHW_TOPIC_SECTIONS,
  NASAB_LAB_ITEMS,
  PUNCTUATION_DOCTOR_CASES,
  PUNCTUATION_MARKS_12,
  PUNCTUATION_STORY_WORKSHOPS,
  QUICK_IRAB_SENTENCES,
  REJECTING_LETTERS_MISTAKES,
  REJECTING_LETTERS_SET,
  REJECTING_WORD_PUZZLES,
  SARF_QUIZ_ITEMS,
  SARF_TOPIC_SECTIONS,
  stripArabicDiacritics,
  TASGHIR_LAB_ITEMS,
} from '../../data/egyptianArabicData';
import {
  createAdadPhraseStamp,
  createArabicLetterRuleStamp,
  createArabicLexiconStamp,
  createArabicRuleStamp,
  createArabicWordAssemblyStamp,
  createBalaghaAnalyzerStamp,
  createPunctuationMarkStamp,
  createSarfLabStamp,
} from '../../utils/languageBoardStamps';

export interface EgyptianArabicSuiteProps {
  language?: Language;
  onClose: () => void;
  onBackToMenu?: () => void;
  onInsertText?: (txt: string) => void;
  onInsertImage?: (dataUrl: string, width: number, height: number, label: string) => void;
  onAwardStar?: (reason?: string) => void;
  onCelebrate?: () => void;
}

type ArabicTabId =
  | 'letters'
  | 'imla'
  | 'punctuation'
  | 'nahw'
  | 'sarf'
  | 'balagha'
  | 'lexicon';

const VOWEL_WEIGHTS: Record<'kasra' | 'damma' | 'fatha' | 'sukun', { label: string; mark: string; power: number; seat: string }> = {
  kasra: { label: 'الكسرة (ـِ)', mark: 'ـِ', power: 4, seat: 'على نبرة (ئـ)' },
  damma: { label: 'الضمة (ـُ)', mark: 'ـُ', power: 3, seat: 'على واو (ؤ)' },
  fatha: { label: 'الفتحة (ـَ)', mark: 'ـَ', power: 2, seat: 'على ألف (أ)' },
  sukun: { label: 'السكون (ـْ)', mark: 'ـْ', power: 1, seat: 'على السطر (ء) في الحالات الخاصة' },
};

export const EgyptianArabicSuite: React.FC<EgyptianArabicSuiteProps> = ({
  onClose,
  onBackToMenu,
  onInsertText,
  onInsertImage,
  onAwardStar,
  onCelebrate,
}) => {
  const [activeTab, setActiveTab] = useState<ArabicTabId>('letters');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 2400);
  };

  const pushImageToBoard = (stamp: {
    dataUrl: string;
    width: number;
    height: number;
    label: string;
  }) => {
    soundEngine.playStampSound('check');
    onInsertImage?.(stamp.dataUrl, stamp.width, stamp.height, stamp.label);
    notify(`تم إرسال «${stamp.label}» إلى السبورة`);
  };

  const pushTextToBoard = (txt: string, label = 'النص') => {
    soundEngine.playStampSound('check');
    onInsertText?.(txt);
    notify(`تم إرسال ${label} إلى السبورة`);
  };

  // =========================================================
  // TAB 1: ARABIC LETTERS, REJECTING LETTERS, BASELINE & GAME
  // =========================================================
  const [selectedLetterIdx, setSelectedLetterIdx] = useState(0);
  const [customLetterInput, setCustomLetterInput] = useState('');
  const [baselineFilter, setBaselineFilter] = useState<'all' | 'on' | 'descends'>('all');
  const [builderWord, setBuilderWord] = useState('زهرة');
  const [selectedTileIdx, setSelectedTileIdx] = useState(0);
  const [rejectGameIdx, setRejectGameIdx] = useState(0);
  const [rejectGameChosen, setRejectGameChosen] = useState<number[]>([]);
  const [rejectGameChecked, setRejectGameChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [rejectGameScore, setRejectGameScore] = useState(0);
  const [arPenColor, setArPenColor] = useState('#0F766E');

  const arCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingArRef = useRef(false);
  const lastArPtRef = useRef<{ x: number; y: number } | null>(null);

  const activeArabicLetter: ArabicLetterEntry = ARABIC_LETTERS_28[selectedLetterIdx];

  const handleLetterInputPick = (raw: string) => {
    setCustomLetterInput(raw);
    const ch = Array.from(stripArabicDiacritics(raw))[0];
    if (!ch) return;
    const foundIdx = ARABIC_LETTERS_28.findIndex(
      (item) => item.letter === ch || (ch === 'أ' && item.letter === 'ا') || (ch === 'إ' && item.letter === 'ا')
    );
    if (foundIdx >= 0) {
      setSelectedLetterIdx(foundIdx);
    }
  };

  const clearArCanvas = () => {
    const cvs = arCanvasRef.current;
    if (!cvs) return;
    cvs.getContext('2d')?.clearRect(0, 0, cvs.width, cvs.height);
  };

  useEffect(() => {
    clearArCanvas();
  }, [selectedLetterIdx]);

  const getArPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cvs = arCanvasRef.current;
    if (!cvs) return { x: 0, y: 0 };
    const rect = cvs.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * cvs.width,
      y: ((e.clientY - rect.top) / rect.height) * cvs.height,
    };
  };

  const onArDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingArRef.current = true;
    lastArPtRef.current = getArPt(e);
  };

  const onArMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingArRef.current || !lastArPtRef.current) return;
    const cvs = arCanvasRef.current;
    const ctx = cvs?.getContext('2d');
    if (!cvs || !ctx) return;
    const pt = getArPt(e);
    ctx.strokeStyle = arPenColor;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastArPtRef.current.x, lastArPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastArPtRef.current = pt;
  };

  const onArUp = () => {
    isDrawingArRef.current = false;
    lastArPtRef.current = null;
  };

  const filteredLetters = useMemo(() => {
    if (baselineFilter === 'all') return ARABIC_LETTERS_28;
    if (baselineFilter === 'on') return ARABIC_LETTERS_28.filter((l) => l.baselinePosition === 'on');
    return ARABIC_LETTERS_28.filter((l) => l.baselinePosition !== 'on');
  }, [baselineFilter]);

  const activeRejectPuzzle = REJECTING_WORD_PUZZLES[rejectGameIdx % REJECTING_WORD_PUZZLES.length];
  const wordAssemblyTiles = useMemo(
    () => analyzeArabicWordConnections(builderWord),
    [builderWord]
  );

  // =========================================================
  // TAB 2: IMLA RULES + HAMZA SCALE + IMLA QUIZ + DETECTIVE
  // =========================================================
  const [selectedImlaId, setSelectedImlaId] = useState(IMLA_RULE_SECTIONS[0].id);
  const [prevVowel, setPrevVowel] = useState<'kasra' | 'damma' | 'fatha' | 'sukun'>('kasra');
  const [hamzaVowel, setHamzaVowel] = useState<'kasra' | 'damma' | 'fatha' | 'sukun'>('fatha');
  const [imlaQuizIdx, setImlaQuizIdx] = useState(0);
  const [imlaQuizPick, setImlaQuizPick] = useState<number | null>(null);
  const [imlaQuizScore, setImlaQuizScore] = useState(0);
  const [detectiveIdx, setDetectiveIdx] = useState(0);
  const [detectivePickedToken, setDetectivePickedToken] = useState<number | null>(null);
  const [detectiveReplacement, setDetectiveReplacement] = useState<string | null>(null);
  const [detectiveScore, setDetectiveScore] = useState(0);

  const activeImlaSection =
    IMLA_RULE_SECTIONS.find((s) => s.id === selectedImlaId) ?? IMLA_RULE_SECTIONS[0];

  const hamzaScaleWinner = useMemo(() => {
    const p = VOWEL_WEIGHTS[prevVowel];
    const h = VOWEL_WEIGHTS[hamzaVowel];
    const strongest = p.power >= h.power ? p : h;
    const keyMap: Record<'kasra' | 'damma' | 'fatha' | 'sukun', string> = {
      kasra: 'كسر',
      damma: 'ضم',
      fatha: 'فتح',
      sukun: 'سكون',
    };
    const examples = HAMZA_SCALE_EXAMPLES[`${keyMap[prevVowel]}-${keyMap[hamzaVowel]}`] ?? [];
    return {
      winnerName: strongest.label,
      seat: strongest.seat,
      diff: p.power - h.power,
      pPower: p.power,
      hPower: h.power,
      examples,
    };
  }, [prevVowel, hamzaVowel]);

  const activeImlaQuiz = IMLA_QUIZ_ITEMS[imlaQuizIdx % IMLA_QUIZ_ITEMS.length];
  const activeDetectiveCase = IMLA_DETECTIVE_CASES[detectiveIdx % IMLA_DETECTIVE_CASES.length];

  // =========================================================
  // TAB 3: PUNCTUATION + PUNCTUATION DOCTOR + STORY WORKSHOP
  // =========================================================
  const [doctorIdx, setDoctorIdx] = useState(0);
  const [doctorPick, setDoctorPick] = useState<string | null>(null);
  const [doctorScore, setDoctorScore] = useState(0);
  const [storyWorkshopIdx, setStoryWorkshopIdx] = useState(0);
  const [storyAnswers, setStoryAnswers] = useState<Record<number, string>>({});
  const [storyActiveSlot, setStoryActiveSlot] = useState<number>(0);
  const [storyChecked, setStoryChecked] = useState(false);
  const activeDoctorCase = PUNCTUATION_DOCTOR_CASES[doctorIdx % PUNCTUATION_DOCTOR_CASES.length];
  const activeStoryWorkshop =
    PUNCTUATION_STORY_WORKSHOPS[storyWorkshopIdx % PUNCTUATION_STORY_WORKSHOPS.length];

  // =========================================================
  // TAB 4: NAHW + INTERACTIVE ADAD & MADUD GENERATOR + IRAB CARDS
  // =========================================================
  const [selectedNahwId, setSelectedNahwId] = useState(NAHW_TOPIC_SECTIONS[0].id);
  const [adadNum, setAdadNum] = useState(12);
  const [adadNounSing, setAdadNounSing] = useState('طالب');
  const [adadNounPlur, setAdadNounPlur] = useState('طلاب');
  const [adadGender, setAdadGender] = useState<'m' | 'f'>('m');
  const [adadCase, setAdadCase] = useState<'raf' | 'nasb' | 'jarr'>('raf');
  const [adadChallengeIdx, setAdadChallengeIdx] = useState(0);
  const [adadChallengePick, setAdadChallengePick] = useState<number | null>(null);
  const [irabSentenceIdx, setIrabSentenceIdx] = useState(0);
  const [activeIrabTokenIdx, setActiveIrabTokenIdx] = useState<number>(0);
  const [irabSelfTestMode, setIrabSelfTestMode] = useState(false);
  const [irabSelfTestPick, setIrabSelfTestPick] = useState<string | null>(null);

  const activeNahwSection =
    NAHW_TOPIC_SECTIONS.find((s) => s.id === selectedNahwId) ?? NAHW_TOPIC_SECTIONS[0];

  const generatedAdad = useMemo(
    () => generateAdadPhrase(adadNum, adadNounSing, adadNounPlur, adadGender, adadCase),
    [adadNum, adadNounSing, adadNounPlur, adadGender, adadCase]
  );

  const activeAdadChallenge =
    ADAD_CORRECTION_CHALLENGES[adadChallengeIdx % ADAD_CORRECTION_CHALLENGES.length];
  const activeIrabSentence = QUICK_IRAB_SENTENCES[irabSentenceIdx % QUICK_IRAB_SENTENCES.length];

  // =========================================================
  // TAB 5: SARF + MIZAN / TASGHIR / NASAB / QUIZ LAB
  // =========================================================
  const [selectedSarfId, setSelectedSarfId] = useState(SARF_TOPIC_SECTIONS[0].id);
  const [sarfLabMode, setSarfLabMode] = useState<'mizan' | 'tasghir' | 'nasab' | 'quiz'>('mizan');
  const [mizanIdx, setMizanIdx] = useState(0);
  const [tasghirIdx, setTasghirIdx] = useState(0);
  const [nasabIdx, setNasabIdx] = useState(0);
  const [sarfQuizIdx, setSarfQuizIdx] = useState(0);
  const [sarfQuizPick, setSarfQuizPick] = useState<number | null>(null);
  const [sarfQuizScore, setSarfQuizScore] = useState(0);

  const activeSarfSection =
    SARF_TOPIC_SECTIONS.find((s) => s.id === selectedSarfId) ?? SARF_TOPIC_SECTIONS[0];
  const activeSarfQuiz = SARF_QUIZ_ITEMS[sarfQuizIdx % SARF_QUIZ_ITEMS.length];

  // =========================================================
  // TAB 6: BALAGHA + IMAGERY ANALYZER
  // =========================================================
  const [selectedBalaghaId, setSelectedBalaghaId] = useState(BALAGHA_TOPIC_SECTIONS[0].id);
  const [analyzerIdx, setAnalyzerIdx] = useState(0);
  const [balaghaQuizRevealed, setBalaghaQuizRevealed] = useState(false);
  const [balaghaPick, setBalaghaPick] = useState<string | null>(null);
  const [balaghaScore, setBalaghaScore] = useState(0);

  const activeBalaghaSection =
    BALAGHA_TOPIC_SECTIONS.find((s) => s.id === selectedBalaghaId) ?? BALAGHA_TOPIC_SECTIONS[0];
  const activeAnalyzer = BALAGHA_ANALYZER_ITEMS[analyzerIdx % BALAGHA_ANALYZER_ITEMS.length];

  // =========================================================
  // TAB 7: PRIMARY LEXICON + LINGUISTIC TREASURE GAME
  // =========================================================
  const [lexQuery, setLexQuery] = useState('الْاِجْتِهَادُ');
  const [lexCategoryFilter, setLexCategoryFilter] = useState<string>('الكل');
  const [lexGameActive, setLexGameActive] = useState(false);
  const [lexGameMode, setLexGameMode] = useState<'synonym' | 'plural'>('synonym');
  const [lexGameStep, setLexGameStep] = useState(0);
  const [lexGameScore, setLexGameScore] = useState(0);
  const [lexGameStreak, setLexGameStreak] = useState(0);
  const [lexGamePick, setLexGamePick] = useState<string | null>(null);

  const filteredLexiconList = useMemo(
    () =>
      lexCategoryFilter === 'الكل'
        ? ARABIC_PRIMARY_LEXICON
        : ARABIC_PRIMARY_LEXICON.filter((e) => e.category === lexCategoryFilter),
    [lexCategoryFilter]
  );

  const activeLexEntry: ArabicLexiconEntry = useMemo(() => {
    return lookupArabicWord(lexQuery) ?? ARABIC_PRIMARY_LEXICON[0];
  }, [lexQuery]);

  const lexPuzzle = useMemo(() => {
    const pool =
      lexGameMode === 'plural'
        ? ARABIC_PRIMARY_LEXICON.filter((e) => e.singularOrPluralLabel === 'الجمع' || e.singularOrPluralLabel === 'المفرد')
        : ARABIC_PRIMARY_LEXICON;
    const safePool = pool.length >= 4 ? pool : ARABIC_PRIMARY_LEXICON;
    const target = safePool[lexGameStep % safePool.length];
    const askAntonym = lexGameMode === 'synonym' && lexGameStep % 2 === 1 && target.antonym !== '—';
    const d1 = safePool[(lexGameStep + 3) % safePool.length];
    const d2 = safePool[(lexGameStep + 7) % safePool.length];
    const d3 = safePool[(lexGameStep + 11) % safePool.length];
    const correctVal =
      lexGameMode === 'plural'
        ? target.singularOrPluralValue
        : askAntonym
        ? target.antonym
        : target.synonym;
    const rawOpts = [
      correctVal,
      lexGameMode === 'plural' ? d1.singularOrPluralValue : askAntonym ? d1.antonym : d1.synonym,
      lexGameMode === 'plural' ? d2.singularOrPluralValue : askAntonym ? d2.antonym : d2.synonym,
      lexGameMode === 'plural' ? d3.singularOrPluralValue : askAntonym ? d3.antonym : d3.synonym,
    ].map((x) => (x === '—' ? d1.meaning.split(' ')[0] : x));
    const shift = lexGameStep % rawOpts.length;
    return {
      target,
      askAntonym,
      askLabel:
        lexGameMode === 'plural'
          ? target.singularOrPluralLabel
          : askAntonym
          ? 'المضاد'
          : 'المرادف',
      correctVal,
      options: Array.from(new Set([...rawOpts.slice(shift), ...rawOpts.slice(0, shift)])),
    };
  }, [lexGameStep, lexGameMode]);

  const tabs: Array<{ id: ArabicTabId; label: string; icon: React.ReactNode }> = [
    { id: 'letters', label: '١. ركن الحروف والسطر', icon: <Feather className="w-4 h-4" /> },
    { id: 'imla', label: '٢. قواعد الإملاء', icon: <Highlighter className="w-4 h-4" /> },
    { id: 'punctuation', label: '٣. علامات الترقيم', icon: <Stethoscope className="w-4 h-4" /> },
    { id: 'nahw', label: '٤. النحو والعد والمعدود', icon: <Scale className="w-4 h-4" /> },
    { id: 'sarf', label: '٥. علم الصرف', icon: <Layers className="w-4 h-4" /> },
    { id: 'balagha', label: '٦. علم البلاغة', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'lexicon', label: '٧. المعجم المبسط', icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <div dir="rtl" className="flex flex-col h-full min-h-0 bg-slate-50 dark:bg-slate-950">
      {/* Subject Top Header */}
      <div className="px-4 sm:px-6 py-3 bg-gradient-to-r from-emerald-800 via-teal-700 to-emerald-600 text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {onBackToMenu && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToMenu();
              }}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold flex items-center gap-1.5 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>القائمة الرئيسية</span>
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-sm sm:text-lg font-black truncate">
              🇪🇬 اللغة العربية — المنهج المصري الشامل والتفاعلي
            </h2>
            <p className="text-[11px] text-emerald-100 font-semibold truncate">
              الحروف والرافضة · الإملاء · علامات الترقيم · النحو والعد والمعدود · الصرف · البلاغة · المعجم الابتدائي
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {toastMsg && (
            <span className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs font-black shadow">
              ✓ {toastMsg}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-500 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 7-Tab Navigation */}
      <div className="px-3 sm:px-5 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5 shrink-0">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab(tab.id);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Stage Body */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-5">
        {/* ===================================================== */}
        {/* TAB 1: ARABIC LETTERS, REJECTING 6, BASELINE & TRAINING RULER */}
        {/* ===================================================== */}
        {activeTab === 'letters' && (
          <div className="max-w-6xl mx-auto space-y-5">
            {/* Letters Grid + Baseline Filter */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    الحروف الهجائية (٢٨ حرفاً) — اتجاه الكتابة من اليمين إلى اليسار (←)
                  </h3>
                  <p className="text-xs text-slate-500">
                    الحروف المميّزة بالعنبر هي «الحروف الرافضة الستة» (ا، د، ذ، ر، ز، و) التي لا تتصل بما بعدها.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: 'كل الحروف (٢٨)' },
                    { id: 'on', label: 'تستقر على السطر' },
                    { id: 'descends', label: 'ينزل جزء منها أسفل السطر' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setBaselineFilter(f.id as 'all' | 'on' | 'descends')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        baselineFilter === f.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
                {filteredLetters.map((item) => {
                  const realIdx = ARABIC_LETTERS_28.findIndex((x) => x.letter === item.letter);
                  const active = realIdx === selectedLetterIdx;
                  return (
                    <button
                      key={item.letter}
                      type="button"
                      onClick={() => {
                        setSelectedLetterIdx(realIdx);
                        soundEngine.speakText(`${item.name}. ${item.soundCue}`, 'ar', 0.9);
                      }}
                      className={`py-2 rounded-xl border text-center transition-all ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow scale-105'
                          : item.isRejecting
                          ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 hover:border-amber-500'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-emerald-400'
                      }`}
                    >
                      <div className="text-xl font-black font-serif">{item.letter}</div>
                      <div className="text-[10px] font-bold opacity-80">{item.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Training Ruler ("مسطرة التدريب التفاعلية") */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-base font-black text-slate-900 dark:text-white">
                      بطاقة حرف {activeArabicLetter.name} ({activeArabicLetter.letter})
                    </h4>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-lg text-xs font-black ${
                        activeArabicLetter.isRejecting
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                      }`}
                    >
                      {activeArabicLetter.isRejecting
                        ? 'حرف رافض (يتصل بما قبله فقط ولا يتصل بما بعده)'
                        : 'حرف متصل (يتصل بما قبله وبما بعده)'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={2}
                      value={customLetterInput}
                      onChange={(e) => handleLetterInputPick(e.target.value)}
                      placeholder="اكتب حرفاً..."
                      className="w-24 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center text-sm font-black"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        soundEngine.speakText(
                          `${activeArabicLetter.name}. ${activeArabicLetter.examples.start}`,
                          'ar',
                          0.9
                        )
                      }
                      className="p-2 rounded-xl bg-emerald-600 text-white"
                      title="نطق الحرف"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 4 Forms */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { title: 'أول الكلمة', form: activeArabicLetter.forms.start, ex: activeArabicLetter.examples.start },
                    { title: 'وسط الكلمة', form: activeArabicLetter.forms.middle, ex: activeArabicLetter.examples.middle },
                    { title: 'آخر متصل', form: activeArabicLetter.forms.endConnected, ex: activeArabicLetter.examples.end },
                    { title: 'منفصل', form: activeArabicLetter.forms.isolated, ex: activeArabicLetter.examples.isolated },
                  ].map((f) => (
                    <div
                      key={f.title}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-1"
                    >
                      <div className="text-[11px] font-bold text-slate-500">{f.title}</div>
                      <div className="text-3xl font-black text-emerald-700 dark:text-emerald-300 font-serif">
                        {f.form}
                      </div>
                      <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{f.ex}</div>
                    </div>
                  ))}
                </div>

                <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-xs font-extrabold text-sky-900 dark:text-sky-200">
                  📍 موضع الكتابة على السطر: {activeArabicLetter.baselineNote}
                </div>
              </div>

              {/* Baseline Writing Practice Canvas */}
              <div className="lg:col-span-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      مسطرة التدريب التفاعلية على السطر
                    </h4>
                    <p className="text-xs text-slate-500">
                      الخط الأحمر يمثل السطر الأساسي للكتابة العربية (من اليمين إلى اليسار ←).
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {['#0F766E', '#1D4ED8', '#B45309', '#9F1239'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setArPenColor(c)}
                        style={{ backgroundColor: c }}
                        className={`w-5 h-5 rounded-full border-2 ${
                          arPenColor === c ? 'border-slate-900 scale-110' : 'border-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="relative rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-amber-50/40 overflow-hidden select-none">
                  <svg viewBox="0 0 560 180" className="w-full h-44 pointer-events-none block" preserveAspectRatio="none">
                    {/* Upper guide */}
                    <line x1="16" y1="36" x2="544" y2="36" stroke="#99F6E4" strokeWidth="1.8" strokeDasharray="6 4" />
                    {/* Red Main Baseline */}
                    <line x1="16" y1="118" x2="544" y2="118" stroke="#EF4444" strokeWidth="3" />
                    {/* Lower descender guide */}
                    <line x1="16" y1="158" x2="544" y2="158" stroke="#CBD5E1" strokeWidth="1.5" />
                    <text
                      x="280"
                      y="114"
                      textAnchor="middle"
                      fill="rgba(15, 118, 110, 0.22)"
                      fontSize="94"
                      fontWeight="800"
                      fontFamily="Amiri, Cairo, serif"
                    >
                      {activeArabicLetter.forms.start}   {activeArabicLetter.forms.middle}   {activeArabicLetter.forms.isolated}
                    </text>
                  </svg>
                  <canvas
                    ref={arCanvasRef}
                    width={560}
                    height={180}
                    onPointerDown={onArDown}
                    onPointerMove={onArMove}
                    onPointerUp={onArUp}
                    onPointerCancel={onArUp}
                    className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={clearArCanvas}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>مسح التدريب</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushImageToBoard(
                        createArabicLetterRuleStamp(activeArabicLetter, arCanvasRef.current)
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال البطاقة والتدريب للسبورة</span>
                  </button>
                </div>
              </div>
            </div>

            {/* The 6 Rejecting Letters Rule + Common Mistakes */}
            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-black text-amber-900 dark:text-amber-200">
                    الحروف الرافضة الستة (ا ، د ، ذ ، ر ، ز ، و) — القاعدة والأخطاء الشائعة
                  </h4>
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    تمسك يد الحرف الذي قبلها فقط، وترفض الاتصال بالحرف الذي بعدها وتترك مسافة واضحة.
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {Array.from(REJECTING_LETTERS_SET).map((ch) => (
                    <span
                      key={ch}
                      className="w-9 h-9 rounded-xl bg-amber-600 text-white font-black text-lg flex items-center justify-center shadow-xs"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {REJECTING_LETTERS_MISTAKES.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-emerald-700 dark:text-emerald-300">
                        ✅ {m.right}
                      </span>
                      <span className="font-bold text-rose-600">❌ {m.wrong}</span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300 font-semibold">{m.rule}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Word Assembly & Connection Factory */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    🧩 مصنع تركيب وتوصيل الكلمات العربية (اتصال الحروف يميناً ويساراً)
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    اكتب أي كلمة عربية لترى شكل كل حرف ومواضع الاتصال أو الانفصال بسبب الحروف الرافضة.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushImageToBoard(
                      createArabicWordAssemblyStamp(builderWord, wordAssemblyTiles)
                    )
                  }
                  disabled={wordAssemblyTiles.length === 0}
                  className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black flex items-center gap-1.5 disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال تحليل الكلمة للسبورة</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={builderWord}
                  onChange={(e) => {
                    setBuilderWord(e.target.value);
                    setSelectedTileIdx(0);
                  }}
                  placeholder="اكتب كلمة عربية..."
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-black w-48"
                />
                {['زهرة', 'المدرسة', 'الوطن', 'مروءة', 'صديق', 'دراسة'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setBuilderWord(preset);
                      setSelectedTileIdx(0);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border ${
                      builderWord === preset
                        ? 'bg-teal-600 text-white border-teal-700'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {wordAssemblyTiles.length > 0 && (
                <>
                  <div className="flex flex-wrap items-center justify-center gap-1.5 py-2">
                    {wordAssemblyTiles.map((tile, idx) => (
                      <React.Fragment key={`${tile.char}-${idx}`}>
                        <button
                          type="button"
                          onClick={() => setSelectedTileIdx(idx)}
                          className={`min-w-20 px-3 py-2.5 rounded-2xl border-2 text-center transition-all ${
                            selectedTileIdx === idx ? 'scale-105 shadow-sm ring-2 ring-teal-500/40' : ''
                          } ${
                            tile.isRejecting
                              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-900 dark:text-amber-200'
                              : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                          }`}
                        >
                          <div className="text-3xl font-black font-serif">{tile.positionalForm}</div>
                          <div className="text-[11px] font-black mt-1">
                            {tile.isRejecting ? 'رافض ⚠️' : 'متصل 🤝'}
                          </div>
                        </button>
                        {idx < wordAssemblyTiles.length - 1 && (
                          <span className="text-xs font-black px-1 text-slate-500">
                            {tile.connectsLeft ? '🔗' : '✂️'}
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  {wordAssemblyTiles[selectedTileIdx] && (
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 text-center">
                      الحرف ({wordAssemblyTiles[selectedTileIdx].char}): {wordAssemblyTiles[selectedTileIdx].ruleAr}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Game: صائد الحروف الرافضة وبناء الكلمة */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-emerald-600" />
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    لعبة «صائد الحروف الرافضة» ({(rejectGameIdx % REJECTING_WORD_PUZZLES.length) + 1} / {REJECTING_WORD_PUZZLES.length}): اضغط على كل حرف رافض داخل «{activeRejectPuzzle.word}»!
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-black tabular-nums">
                    النقاط: {rejectGameScore} ⭐
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectGameIdx((i) => i + 1);
                      setRejectGameChosen([]);
                      setRejectGameChecked('idle');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black"
                  >
                    كلمة تالية ↻
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 py-2">
                {activeRejectPuzzle.slots.map((sl, idx) => {
                  const picked = rejectGameChosen.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setRejectGameChecked('idle');
                        setRejectGameChosen((prev) =>
                          picked ? prev.filter((k) => k !== idx) : [...prev, idx]
                        );
                      }}
                      className={`w-16 h-16 rounded-2xl border-2 text-2xl font-black font-serif transition-all ${
                        picked
                          ? 'bg-amber-500 text-white border-amber-700 scale-105'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                      }`}
                    >
                      {sl.expected}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const expectedIndices = activeRejectPuzzle.slots
                      .map((s, idx) => (s.isRejecting ? idx : -1))
                      .filter((x) => x >= 0);
                    const match =
                      expectedIndices.length === rejectGameChosen.length &&
                      expectedIndices.every((x) => rejectGameChosen.includes(x));
                    if (match) {
                      soundEngine.playStar();
                      if (rejectGameChecked !== 'correct') setRejectGameScore((s) => s + 1);
                      onAwardStar?.('تحديد الحروف الرافضة بدقة');
                      setRejectGameChecked('correct');
                    } else {
                      soundEngine.playGentleWrong();
                      setRejectGameChecked('wrong');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black"
                >
                  تحقق من الإجابة
                </button>
              </div>

              {rejectGameChecked !== 'idle' && (
                <div
                  className={`p-3 rounded-xl text-xs font-black text-center ${
                    rejectGameChecked === 'correct'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {rejectGameChecked === 'correct'
                    ? `✓ أحسنت! ${activeRejectPuzzle.explanation}`
                    : '✕ راجع الحروف الستة (ا، د، ذ، ر، ز، و) واخترها فقط!'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 2: IMLA RULES + HAMZA BALANCE + QUIZ */}
        {/* ===================================================== */}
        {activeTab === 'imla' && (
          <div className="max-w-6xl mx-auto space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {IMLA_RULE_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedImlaId(sec.id);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black transition-all ${
                    selectedImlaId === sec.id
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {sec.title}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-black text-emerald-600">{activeImlaSection.badge}</div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {activeImlaSection.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {activeImlaSection.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushImageToBoard(
                      createArabicRuleStamp(
                        activeImlaSection.title,
                        activeImlaSection.summary,
                        activeImlaSection.subRules.map((sr) => ({
                          heading: sr.heading,
                          detail: sr.points[0] ?? '',
                          example: sr.examples.map((e) => e.word).join(' · '),
                        })),
                        '#059669'
                      )
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال ملخص القاعدة للسبورة</span>
                </button>
              </div>

              <div className="space-y-4">
                {activeImlaSection.subRules.map((sr, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5"
                  >
                    <h4 className="text-sm font-black text-emerald-800 dark:text-emerald-300">
                      {sr.heading}
                    </h4>
                    <ul className="space-y-1 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {sr.points.map((pt, j) => (
                        <li key={j}>• {pt}</li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {sr.examples.map((ex, k) => (
                        <div
                          key={k}
                          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 text-xs"
                        >
                          <span className="font-black text-slate-900 dark:text-white">{ex.word}</span>
                          <span className="text-slate-500"> — {ex.note}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Hamza Balance + Imla Challenge */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Hamza Balance */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    ⚖️ ميزان أقوى الحركتين للهمزة المتوسطة
                  </h4>
                  <span className="text-[11px] font-black text-sky-700 dark:text-sky-300">
                    الكسرة &gt; الضمة &gt; الفتحة &gt; السكون
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="font-black text-slate-600 dark:text-slate-300 mb-1">
                      حركة الحرف الذي قبلها:
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['kasra', 'damma', 'fatha', 'sukun'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setPrevVowel(v)}
                          className={`p-2 rounded-xl font-black border ${
                            prevVowel === v
                              ? 'bg-sky-600 text-white border-sky-700'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {VOWEL_WEIGHTS[v].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-black text-slate-600 dark:text-slate-300 mb-1">
                      حركة الهمزة نفسها:
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['kasra', 'damma', 'fatha', 'sukun'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setHamzaVowel(v)}
                          className={`p-2 rounded-xl font-black border ${
                            hamzaVowel === v
                              ? 'bg-indigo-600 text-white border-indigo-700'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {VOWEL_WEIGHTS[v].label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Animated SVG Balance Beam + Winner + Real Words */}
                <svg viewBox="0 0 320 78" className="w-full h-20">
                  <polygon points="160,64 148,74 172,74" fill="#0284C7" />
                  <line x1="160" y1="36" x2="160" y2="66" stroke="#0284C7" strokeWidth="4" />
                  <g
                    transform={`rotate(${Math.max(-14, Math.min(14, (hamzaScaleWinner.hPower - hamzaScaleWinner.pPower) * 4.5))} 160 36)`}
                  >
                    <line x1="45" y1="36" x2="275" y2="36" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
                    <rect x="26" y="14" width="84" height="22" rx="7" fill="#4F46E5" />
                    <text x="68" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">
                      الهمزة ({hamzaScaleWinner.hPower})
                    </text>
                    <rect x="210" y="14" width="84" height="22" rx="7" fill="#0284C7" />
                    <text x="252" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">
                      ما قبلها ({hamzaScaleWinner.pPower})
                    </text>
                  </g>
                </svg>

                <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-center space-y-1.5">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    الحركة الأقوى: <span className="font-black text-sky-700 dark:text-sky-300">{hamzaScaleWinner.winnerName}</span>
                  </div>
                  <div className="text-base font-black text-indigo-800 dark:text-indigo-200">
                    تُكتب الهمزة: {hamzaScaleWinner.seat}
                  </div>
                  {hamzaScaleWinner.examples.length > 0 && (
                    <div className="pt-1.5 flex flex-wrap justify-center gap-2">
                      {hamzaScaleWinner.examples.map((ex, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => soundEngine.speakText(ex.word, 'ar', 0.85)}
                          className="px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5"
                          title={ex.reason}
                        >
                          <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                          <span>{ex.word}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Imla Quick Challenge */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                    تحدي الإملاء السريع ({(imlaQuizIdx % IMLA_QUIZ_ITEMS.length) + 1} / {IMLA_QUIZ_ITEMS.length})
                  </h4>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-black tabular-nums">
                      النقاط: {imlaQuizScore} ⭐
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setImlaQuizIdx((i) => (i + 1) % IMLA_QUIZ_ITEMS.length);
                        setImlaQuizPick(null);
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-black"
                    >
                      سؤال تالٍ
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm font-black text-slate-900 dark:text-white">
                  {activeImlaQuiz.prompt}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {activeImlaQuiz.options.map((opt, idx) => {
                    const right = idx === activeImlaQuiz.correctIndex;
                    const picked = imlaQuizPick === idx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (imlaQuizPick !== null) return;
                          setImlaQuizPick(idx);
                          if (right) {
                            soundEngine.playStar();
                            setImlaQuizScore((s) => s + 1);
                            onAwardStar?.('إجابة صحيحة في تحدي الإملاء');
                          } else {
                            soundEngine.playGentleWrong();
                          }
                        }}
                        className={`p-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all ${
                          imlaQuizPick === null
                            ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                            : right
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                            : picked
                            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300'
                            : 'opacity-55'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {imlaQuizPick !== null && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
                    {activeImlaQuiz.explanation}
                  </div>
                )}
              </div>
            </div>

            {/* Imla Detective Lab ("صائد الخطأ الإملائي") */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 border border-amber-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    🔍 مختبر صائد الخطأ الإملائي ({(detectiveIdx % IMLA_DETECTIVE_CASES.length) + 1} / {IMLA_DETECTIVE_CASES.length}) — {activeDetectiveCase.ruleCategory}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    اضغط أولاً على الكلمة المكتوبة خطأً داخل الجملة، ثم اختر التصويب الصحيح.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700 text-xs font-black tabular-nums text-amber-800 dark:text-amber-300">
                    الرصيد: {detectiveScore} ⭐
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDetectiveIdx((i) => (i + 1) % IMLA_DETECTIVE_CASES.length);
                      setDetectivePickedToken(null);
                      setDetectiveReplacement(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-black"
                  >
                    جملة جديدة ↻
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-2 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700">
                {activeDetectiveCase.tokens.map((tok, idx) => {
                  const isTarget = idx === activeDetectiveCase.wrongTokenIndex;
                  const isChosen = detectivePickedToken === idx;
                  const solved = detectiveReplacement === activeDetectiveCase.correctReplacement;
                  return (
                    <button
                      key={`${tok}-${idx}`}
                      type="button"
                      onClick={() => {
                        setDetectivePickedToken(idx);
                        if (isTarget) {
                          soundEngine.playCheck();
                        } else {
                          soundEngine.playGentleWrong();
                        }
                      }}
                      className={`px-3.5 py-2 rounded-xl border-2 text-base font-black font-serif transition-all ${
                        isChosen && isTarget
                          ? solved
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                            : 'bg-amber-100 dark:bg-amber-950/50 border-amber-500 text-amber-900 dark:text-amber-200'
                          : isChosen
                          ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-700 dark:text-rose-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      {solved && isTarget ? activeDetectiveCase.correctReplacement : tok}
                    </button>
                  );
                })}
              </div>

              {detectivePickedToken === activeDetectiveCase.wrongTokenIndex && (
                <div className="space-y-2">
                  <div className="text-xs font-black text-amber-800 dark:text-amber-300 text-center">
                    ✓ أحسنت اكتشاف الكلمة! اختر الآن رسمها الصحيح:
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {activeDetectiveCase.correctionOptions.map((opt) => {
                      const isRight = opt === activeDetectiveCase.correctReplacement;
                      const picked = detectiveReplacement === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setDetectiveReplacement(opt);
                            if (isRight) {
                              soundEngine.playStar();
                              if (detectiveReplacement !== opt) setDetectiveScore((s) => s + 1);
                              onAwardStar?.('تصحيح خطأ إملائي');
                            } else {
                              soundEngine.playGentleWrong();
                            }
                          }}
                          className={`px-4 py-2 rounded-xl border-2 text-sm font-black ${
                            picked
                              ? isRight
                                ? 'bg-emerald-600 text-white border-emerald-700'
                                : 'bg-rose-600 text-white border-rose-700'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {detectiveReplacement && (
                    <div className="p-2.5 rounded-xl bg-white/90 dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 text-center">
                      {activeDetectiveCase.explanation}
                    </div>
                  )}
                </div>
              )}
              {detectivePickedToken !== null && detectivePickedToken !== activeDetectiveCase.wrongTokenIndex && (
                <div className="text-xs font-bold text-rose-600 dark:text-rose-400 text-center">
                  ✕ هذه الكلمة مكتوبة بشكل صحيح؛ ابحث عن الكلمة المخالفة لقاعدة ({activeDetectiveCase.ruleCategory}).
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 3: PUNCTUATION MARKS & PUNCTUATION DOCTOR */}
        {/* ===================================================== */}
        {activeTab === 'punctuation' && (
          <div className="max-w-6xl mx-auto space-y-5">
            {/* Punctuation Doctor Interactive Game */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-rose-50 to-amber-50 dark:from-slate-900 dark:to-slate-800 border border-rose-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-rose-600" />
                  <h3 className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                    طبيب علامات الترقيم ({(doctorIdx % PUNCTUATION_DOCTOR_CASES.length) + 1} / {PUNCTUATION_DOCTOR_CASES.length}) — ضع العلامة الصحيحة!
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-rose-200 dark:border-slate-700 text-xs font-black tabular-nums text-rose-700 dark:text-rose-300">
                    النقاط: {doctorScore} ⭐
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDoctorIdx((i) => (i + 1) % PUNCTUATION_DOCTOR_CASES.length);
                      setDoctorPick(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black"
                  >
                    حالة جديدة ↻
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-slate-700 text-base sm:text-lg font-black text-slate-900 dark:text-white text-center">
                {activeDoctorCase.beforeSlot}{' '}
                <span className="inline-block min-w-10 px-2 py-0.5 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 mx-1">
                  {doctorPick ?? '؟'}
                </span>{' '}
                {activeDoctorCase.afterSlot}
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                {activeDoctorCase.choices.map((sym) => {
                  const isRight = sym === activeDoctorCase.correctSymbol;
                  const picked = doctorPick === sym;
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => {
                        if (doctorPick === activeDoctorCase.correctSymbol) return;
                        setDoctorPick(sym);
                        if (isRight) {
                          soundEngine.playStar();
                          setDoctorScore((s) => s + 1);
                          onAwardStar?.('علامة الترقيم الصحيحة');
                        } else {
                          soundEngine.playGentleWrong();
                        }
                      }}
                      className={`min-w-14 px-3 h-12 rounded-xl border-2 text-xl font-black transition-all ${
                        picked
                          ? isRight
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-rose-600 text-white border-rose-700'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>

              {doctorPick !== null && (
                <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-900 text-xs font-extrabold text-slate-800 dark:text-slate-200 text-center">
                  {doctorPick === activeDoctorCase.correctSymbol ? '✓ أحسنت! ' : '💡 '}
                  {activeDoctorCase.explanation}
                </div>
              )}
            </div>

            {/* Full Paragraph Punctuation Story Workshop */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    📝 ورشة ترقيم الفقرة الكاملة: «{activeStoryWorkshop.title}»
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    اضغط على كل فراغ داخل القصة واختر علامة الترقيم المناسبة ثم افحص الفقرة كلها.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStoryWorkshopIdx((i) => (i + 1) % PUNCTUATION_STORY_WORKSHOPS.length);
                      setStoryAnswers({});
                      setStoryActiveSlot(0);
                      setStoryChecked(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black"
                  >
                    فقرة أخرى ↻
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const assembled = activeStoryWorkshop.segments
                        .map((seg, i) => `${seg}${storyAnswers[i] ?? activeStoryWorkshop.slots[i]?.correct ?? ''}`)
                        .join(' ');
                      pushTextToBoard(`${activeStoryWorkshop.title}\n${assembled}`, 'الفقرة المرقمة');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال للسبورة</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-slate-800/70 border border-rose-200 dark:border-slate-700 leading-loose text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {activeStoryWorkshop.segments.map((seg, idx) => {
                  const slot = activeStoryWorkshop.slots[idx];
                  const val = storyAnswers[idx];
                  const isActive = storyActiveSlot === idx;
                  const isRight = storyChecked && slot && val === slot.correct;
                  const isWrong = storyChecked && slot && val !== slot.correct;
                  return (
                    <React.Fragment key={idx}>
                      <span>{seg}</span>
                      {slot && (
                        <button
                          type="button"
                          onClick={() => setStoryActiveSlot(idx)}
                          className={`inline-flex items-center justify-center min-w-8 h-7 px-2 mx-1 rounded-lg border-2 text-sm font-black transition-all ${
                            isRight
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : isWrong
                              ? 'bg-rose-600 text-white border-rose-700'
                              : isActive
                              ? 'bg-amber-500 text-white border-amber-700 scale-105'
                              : 'bg-white dark:bg-slate-900 border-rose-300 dark:border-slate-600 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {val ?? '؟'}
                        </button>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {activeStoryWorkshop.slots[storyActiveSlot] && (
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-700 dark:text-slate-200">
                      اختر علامة الموضع رقم ({storyActiveSlot + 1}):
                    </span>
                    {activeStoryWorkshop.slots[storyActiveSlot].choices.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setStoryAnswers((prev) => ({ ...prev, [storyActiveSlot]: ch }));
                          setStoryChecked(false);
                        }}
                        className={`w-10 h-9 rounded-lg border-2 font-black text-base ${
                          storyAnswers[storyActiveSlot] === ch
                            ? 'bg-rose-600 text-white border-rose-700'
                            : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {storyChecked && (
                      <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                        {activeStoryWorkshop.slots[storyActiveSlot].reason}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setStoryChecked(true);
                        const allRight = activeStoryWorkshop.slots.every(
                          (sl, i) => storyAnswers[i] === sl.correct
                        );
                        if (allRight) {
                          soundEngine.playStar();
                          onAwardStar?.('ترقيم فقرة كاملة بنجاح');
                        } else {
                          soundEngine.playCheck();
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black"
                    >
                      فحص ترقيم الفقرة
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 12 Punctuation Marks Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PUNCTUATION_MARKS_12.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-2xl font-black flex items-center justify-center border border-rose-200 dark:border-rose-800">
                          {m.symbol}
                        </span>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">{m.name}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => pushImageToBoard(createPunctuationMarkStamp(m))}
                        className="p-1.5 rounded-lg bg-rose-50 dark:bg-slate-800 text-rose-600"
                        title="إرسال البطاقة للسبورة"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                    <ul className="space-y-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {m.uses.map((u, i) => (
                        <li key={i}>• {u}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-sky-800 dark:text-sky-300">
                    مثال: {m.example}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 4: NAHW & INTERACTIVE ADAD GENERATOR */}
        {/* ===================================================== */}
        {activeTab === 'nahw' && (
          <div className="max-w-6xl mx-auto space-y-5">
            {/* Nahw Section Selector */}
            <div className="flex flex-wrap gap-1.5">
              {NAHW_TOPIC_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedNahwId(sec.id);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black ${
                    selectedNahwId === sec.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {sec.title}
                </button>
              ))}
            </div>

            {/* Active Nahw Rule Cards */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {activeNahwSection.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {activeNahwSection.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushImageToBoard(
                      createArabicRuleStamp(
                        activeNahwSection.title,
                        activeNahwSection.summary,
                        activeNahwSection.cards.map((c) => ({
                          heading: c.heading,
                          detail: c.detail,
                          example: c.examples[0],
                        })),
                        '#0284C7'
                      )
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال ملخص النحو للسبورة</span>
                </button>
              </div>

              <div className="space-y-3">
                {activeNahwSection.cards.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <h4 className="text-sm font-black text-sky-800 dark:text-sky-300">{c.heading}</h4>
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 leading-relaxed">
                      {c.detail}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {c.examples.map((ex, k) => (
                        <span
                          key={k}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200"
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Adad & Madud Generator */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800 border border-sky-200 dark:border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-black text-slate-900 dark:text-white">
                    🔢 مولّد تمارين العدد والمعدود التفاعلي (من ١ إلى ٩٩٩)
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    أدخل أي عدد والمعدود ونوعه وموقعه الإعرابي ليكتب البرنامج الصياغة العربية الصحيحة وإعرابها فوراً.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushImageToBoard(
                      createAdadPhraseStamp(
                        adadNum,
                        generatedAdad.phrase,
                        generatedAdad.countedState,
                        generatedAdad.adadIrab
                      )
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال التمرين للسبورة</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                <div>
                  <label className="block font-black text-slate-700 dark:text-slate-200 mb-1">العدد:</label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={adadNum}
                    onChange={(e) => setAdadNum(Math.max(1, Math.min(999, Number(e.target.value) || 1)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-black"
                  />
                </div>
                <div>
                  <label className="block font-black text-slate-700 dark:text-slate-200 mb-1">مفرد المعدود:</label>
                  <input
                    type="text"
                    value={adadNounSing}
                    onChange={(e) => setAdadNounSing(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-black text-slate-700 dark:text-slate-200 mb-1">جمع المعدود:</label>
                  <input
                    type="text"
                    value={adadNounPlur}
                    onChange={(e) => setAdadNounPlur(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-black text-slate-700 dark:text-slate-200 mb-1">نوع المعدود:</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAdadGender('m');
                        if (adadNounSing === 'طالبة') {
                          setAdadNounSing('طالب');
                          setAdadNounPlur('طلاب');
                        }
                      }}
                      className={`flex-1 py-2 rounded-xl font-black border ${
                        adadGender === 'm' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-900'
                      }`}
                    >
                      مذكر
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAdadGender('f');
                        if (adadNounSing === 'طالب') {
                          setAdadNounSing('طالبة');
                          setAdadNounPlur('طالبات');
                        }
                      }}
                      className={`flex-1 py-2 rounded-xl font-black border ${
                        adadGender === 'f' ? 'bg-pink-600 text-white border-pink-700' : 'bg-white dark:bg-slate-900'
                      }`}
                    >
                      مؤنث
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block font-black text-slate-700 dark:text-slate-200 mb-1">الموقع الإعرابي:</label>
                  <div className="flex gap-1">
                    {([
                      { id: 'raf', l: 'رفع' },
                      { id: 'nasb', l: 'نصب' },
                      { id: 'jarr', l: 'جر' },
                    ] as const).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setAdadCase(c.id)}
                        className={`flex-1 py-2 rounded-xl font-black border ${
                          adadCase === c.id ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-900'
                        }`}
                      >
                        {c.l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 space-y-2.5">
                <div className="text-2xl sm:text-3xl font-black text-center text-sky-800 dark:text-sky-300 font-serif">
                  {generatedAdad.phrase}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-200">
                    • إعراب العدد: {generatedAdad.adadIrab}
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-200">
                    • حالة المعدود: {generatedAdad.countedState}
                  </div>
                  <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-slate-800 font-bold text-indigo-900 dark:text-indigo-200">
                    • العدد الترتيبي (على وزن فاعل): {generatedAdad.ordinalPhrase}
                  </div>
                  <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-slate-800 font-bold text-violet-900 dark:text-violet-200">
                    • تعريف العدد بـ (أل): {generatedAdad.definitePhrase}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {generatedAdad.rulesApplied.map((r, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] font-bold text-amber-900 dark:text-amber-200"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Adad Correction Challenge */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                  ✏️ تحدي تصويب العدد والمعدود ({(adadChallengeIdx % ADAD_CORRECTION_CHALLENGES.length) + 1} / {ADAD_CORRECTION_CHALLENGES.length})
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setAdadChallengeIdx((i) => (i + 1) % ADAD_CORRECTION_CHALLENGES.length);
                    setAdadChallengePick(null);
                  }}
                  className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-black"
                >
                  تحدٍّ آخر ↻
                </button>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-slate-800 space-y-1">
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {activeAdadChallenge.wrongSentence}
                </div>
                <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  {activeAdadChallenge.highlightHint}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeAdadChallenge.options.map((opt, idx) => {
                  const isRight = idx === activeAdadChallenge.correctIndex;
                  const picked = adadChallengePick === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        if (adadChallengePick !== null) return;
                        setAdadChallengePick(idx);
                        if (isRight) {
                          soundEngine.playStar();
                          onAwardStar?.('تصويب العدد والمعدود');
                        } else {
                          soundEngine.playGentleWrong();
                        }
                      }}
                      className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-black text-start transition-all ${
                        adadChallengePick === null
                          ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-500'
                          : isRight
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                          : picked
                          ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300'
                          : 'opacity-55'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {adadChallengePick !== null && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                  {activeAdadChallenge.explanation}
                </div>
              )}
            </div>

            {/* Quick Irab Cards */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                  بطاقات الإعراب السريعة ({(irabSentenceIdx % QUICK_IRAB_SENTENCES.length) + 1} / {QUICK_IRAB_SENTENCES.length}) — اضغط على أي كلمة!
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIrabSelfTestMode((v) => !v);
                      setIrabSelfTestPick(null);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-black ${
                      irabSelfTestMode
                        ? 'bg-amber-600 text-white'
                        : 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    {irabSelfTestMode ? 'وضع العرض المباشر' : 'اختبر نفسك في الإعراب'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIrabSentenceIdx((i) => (i + 1) % QUICK_IRAB_SENTENCES.length);
                      setActiveIrabTokenIdx(0);
                      setIrabSelfTestPick(null);
                    }}
                    className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-black"
                  >
                    جملة أخرى ↻
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-2 py-2">
                {activeIrabSentence.tokens.map((tok, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveIrabTokenIdx(idx);
                      setIrabSelfTestPick(null);
                    }}
                    className={`px-4 py-2 rounded-xl border-2 text-lg font-black font-serif transition-all ${
                      activeIrabTokenIdx === idx
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {tok.word}
                  </button>
                ))}
              </div>

              {activeIrabSentence.tokens[activeIrabTokenIdx] && (
                irabSelfTestMode && irabSelfTestPick !== activeIrabSentence.tokens[activeIrabTokenIdx].irabRole ? (
                  <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 space-y-2">
                    <div className="text-xs font-black text-amber-900 dark:text-amber-200">
                      ما الموقع الإعرابي الصحيح لكلمة «{activeIrabSentence.tokens[activeIrabTokenIdx].word}»؟
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {Array.from(
                        new Set([
                          activeIrabSentence.tokens[activeIrabTokenIdx].irabRole,
                          'مبتدأ',
                          'خبر',
                          'فاعل',
                          'مفعول به',
                          'اسم مجرور',
                        ])
                      )
                        .slice(0, 4)
                        .map((roleOpt) => {
                          const isRight = roleOpt === activeIrabSentence.tokens[activeIrabTokenIdx].irabRole;
                          const picked = irabSelfTestPick === roleOpt;
                          return (
                            <button
                              key={roleOpt}
                              type="button"
                              onClick={() => {
                                setIrabSelfTestPick(roleOpt);
                                if (isRight) {
                                  soundEngine.playStar();
                                  onAwardStar?.('إعراب كلمة صحيح');
                                } else {
                                  soundEngine.playGentleWrong();
                                }
                              }}
                              className={`px-3 py-1.5 rounded-xl border text-xs font-black ${
                                picked && !isRight
                                  ? 'bg-rose-50 border-rose-400 text-rose-700'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-sky-500'
                              }`}
                            >
                              {roleOpt}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                    <span className="font-black text-sky-700 dark:text-sky-300">
                      {activeIrabSentence.tokens[activeIrabTokenIdx].word}:{' '}
                    </span>
                    {activeIrabSentence.tokens[activeIrabTokenIdx].irabRole} ·{' '}
                    {activeIrabSentence.tokens[activeIrabTokenIdx].caseState} · وعلامته{' '}
                    <span className="font-black text-emerald-700 dark:text-emerald-300">
                      {activeIrabSentence.tokens[activeIrabTokenIdx].sign}
                    </span>{' '}
                    ({activeIrabSentence.tokens[activeIrabTokenIdx].reason}).
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 5: SARF + MIZAN / TASGHIR / NASAB LAB */}
        {/* ===================================================== */}
        {activeTab === 'sarf' && (
          <div className="max-w-6xl mx-auto space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {SARF_TOPIC_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedSarfId(sec.id);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black ${
                    selectedSarfId === sec.id
                      ? 'bg-teal-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {sec.title}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {activeSarfSection.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {activeSarfSection.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushImageToBoard(
                      createArabicRuleStamp(
                        activeSarfSection.title,
                        activeSarfSection.summary,
                        activeSarfSection.points.map((p) => ({
                          heading: p.label,
                          detail: p.explanation,
                          example: p.examples[0],
                        })),
                        '#0D9488'
                      )
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال ملخص الصرف للسبورة</span>
                </button>
              </div>

              <div className="space-y-3">
                {activeSarfSection.points.map((pt, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <h4 className="text-sm font-black text-teal-800 dark:text-teal-300">{pt.label}</h4>
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {pt.explanation}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {pt.examples.map((ex, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-700 text-xs font-bold"
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Mizan / Tasghir / Nasab Lab */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-slate-900 dark:to-slate-800 border border-teal-200 dark:border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-black text-slate-900 dark:text-white">
                  ⚙️ آلة الميزان الصرفي ومختبر التصغير والنسب
                </h4>
                <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  {([
                    { id: 'mizan', l: 'الميزان الصرفي' },
                    { id: 'tasghir', l: 'مختبر التصغير' },
                    { id: 'nasab', l: 'مختبر النسب' },
                    { id: 'quiz', l: 'تحدي الصرف ⭐' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSarfLabMode(m.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-black ${
                        sarfLabMode === m.id ? 'bg-teal-600 text-white' : ''
                      }`}
                    >
                      {m.l}
                    </button>
                  ))}
                </div>
              </div>

              {sarfLabMode === 'mizan' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {MIZAN_LAB_ITEMS.map((it, i) => (
                      <button
                        key={it.word}
                        type="button"
                        onClick={() => setMizanIdx(i)}
                        className={`px-3 py-1.5 rounded-xl text-sm font-black border ${
                          mizanIdx === i
                            ? 'bg-teal-600 text-white border-teal-700'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {it.word}
                      </button>
                    ))}
                  </div>
                  {(() => {
                    const item = MIZAN_LAB_ITEMS[mizanIdx];
                    return (
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-700 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-lg font-black">
                            {item.word} ← الوزن: <span className="text-teal-600">{item.scale}</span> (الجذر: {item.root})
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              pushImageToBoard(
                                createSarfLabStamp(
                                  'الميزان الصرفي',
                                  `الجذر: ${item.root}`,
                                  `${item.word}  ←  وزنها: ${item.scale}`,
                                  item.note,
                                  item.letters
                                )
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-black flex items-center gap-1"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>إرسال بطاقة للسبورة</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap justify-center gap-2.5">
                          {item.letters.map((lt, k) => (
                            <div
                              key={k}
                              className={`px-4 py-2.5 rounded-xl border-2 text-center ${
                                lt.kind === 'root'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                                  : lt.kind === 'extra'
                                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-900 dark:text-amber-200'
                                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-700 dark:text-rose-300 line-through'
                              }`}
                            >
                              <div className="text-xl font-black font-serif">{lt.ch}</div>
                              <div className="text-xs font-black mt-1">↓</div>
                              <div className="text-lg font-black text-teal-700 dark:text-teal-300 font-serif">{lt.mapTo}</div>
                            </div>
                          ))}
                        </div>
                        <div className="text-xs font-bold text-slate-600 dark:text-slate-300 text-center">
                          {item.note}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {sarfLabMode === 'tasghir' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {TASGHIR_LAB_ITEMS.map((t, i) => (
                      <button
                        key={t.base}
                        type="button"
                        onClick={() => setTasghirIdx(i)}
                        className={`px-3 py-1.5 rounded-xl text-sm font-black border ${
                          tasghirIdx === i
                            ? 'bg-teal-600 text-white border-teal-700'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {t.base}
                      </button>
                    ))}
                  </div>
                  {(() => {
                    const t = TASGHIR_LAB_ITEMS[tasghirIdx];
                    return (
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-xl font-black text-slate-900 dark:text-white">
                            {t.base} ← المصغّر: <span className="text-teal-600">{t.diminutive}</span> ({t.pattern})
                          </div>
                          <div className="text-xs font-bold text-slate-600 dark:text-slate-300">{t.reason}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            pushImageToBoard(
                              createSarfLabStamp(
                                'مختبر التصغير',
                                t.pattern,
                                `${t.base}  ←  ${t.diminutive}`,
                                t.reason
                              )
                            )
                          }
                          className="px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-black flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>إرسال بطاقة للسبورة</span>
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}

              {sarfLabMode === 'nasab' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {NASAB_LAB_ITEMS.map((n, i) => (
                      <button
                        key={n.base}
                        type="button"
                        onClick={() => setNasabIdx(i)}
                        className={`px-3 py-1.5 rounded-xl text-sm font-black border ${
                          nasabIdx === i
                            ? 'bg-teal-600 text-white border-teal-700'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {n.base}
                      </button>
                    ))}
                  </div>
                  {(() => {
                    const n = NASAB_LAB_ITEMS[nasabIdx];
                    return (
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-xl font-black text-slate-900 dark:text-white">
                            {n.base} ← المنسوب: <span className="text-teal-600">{n.nisba}</span>
                          </div>
                          <div className="text-xs font-bold text-slate-600 dark:text-slate-300">{n.rule}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            pushImageToBoard(
                              createSarfLabStamp(
                                'مختبر النسب',
                                'ياء النسب المشددة',
                                `${n.base}  ←  ${n.nisba}`,
                                n.rule
                              )
                            )
                          }
                          className="px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-black flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>إرسال بطاقة للسبورة</span>
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}

              {sarfLabMode === 'quiz' && (
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-700 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                      تحدي علم الصرف ({(sarfQuizIdx % SARF_QUIZ_ITEMS.length) + 1} / {SARF_QUIZ_ITEMS.length}) — {activeSarfQuiz.topic}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 text-xs font-black tabular-nums">
                        النقاط: {sarfQuizScore} ⭐
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSarfQuizIdx((i) => (i + 1) % SARF_QUIZ_ITEMS.length);
                          setSarfQuizPick(null);
                        }}
                        className="px-3 py-1 rounded-lg bg-teal-600 text-white text-xs font-black"
                      >
                        سؤال تالٍ ↻
                      </button>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm font-black text-slate-900 dark:text-white">
                    {activeSarfQuiz.prompt}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {activeSarfQuiz.options.map((opt, idx) => {
                      const isRight = idx === activeSarfQuiz.correctIndex;
                      const picked = sarfQuizPick === idx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (sarfQuizPick !== null) return;
                            setSarfQuizPick(idx);
                            if (isRight) {
                              soundEngine.playStar();
                              setSarfQuizScore((s) => s + 1);
                              onAwardStar?.('إجابة صحيحة في علم الصرف');
                            } else {
                              soundEngine.playGentleWrong();
                            }
                          }}
                          className={`p-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all ${
                            sarfQuizPick === null
                              ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                              : isRight
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                              : picked
                              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300'
                              : 'opacity-55'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {sarfQuizPick !== null && (
                    <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-xs font-bold text-teal-900 dark:text-teal-200">
                      {activeSarfQuiz.explanation}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 6: BALAGHA & IMAGERY LAB */}
        {/* ===================================================== */}
        {activeTab === 'balagha' && (
          <div className="max-w-6xl mx-auto space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {BALAGHA_TOPIC_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedBalaghaId(sec.id);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black ${
                    selectedBalaghaId === sec.id
                      ? 'bg-violet-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {sec.branchName}: {sec.title}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-black text-violet-600">{activeBalaghaSection.branchName}</div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {activeBalaghaSection.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {activeBalaghaSection.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushImageToBoard(
                      createArabicRuleStamp(
                        `${activeBalaghaSection.branchName} — ${activeBalaghaSection.title}`,
                        activeBalaghaSection.summary,
                        activeBalaghaSection.items.map((it) => ({
                          heading: it.term,
                          detail: it.detail,
                          example: it.example,
                        })),
                        '#7C3AED'
                      )
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال ملخص البلاغة للسبورة</span>
                </button>
              </div>

              <div className="space-y-3">
                {activeBalaghaSection.items.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5"
                  >
                    <h4 className="text-sm font-black text-violet-800 dark:text-violet-300">{it.term}</h4>
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {it.detail}
                    </p>
                    <div className="text-xs font-black text-sky-700 dark:text-sky-300">
                      مثال: {it.example}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Balagha Imagery Analyzer Lab */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-violet-50 to-fuchsia-50 dark:from-slate-900 dark:to-slate-800 border border-violet-200 dark:border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                  🎨 مختبر الصور البيانية والمحسنات ({(analyzerIdx % BALAGHA_ANALYZER_ITEMS.length) + 1} / {BALAGHA_ANALYZER_ITEMS.length})
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-violet-200 dark:border-slate-700 text-xs font-black tabular-nums text-violet-700 dark:text-violet-300">
                    النقاط: {balaghaScore} ⭐
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAnalyzerIdx((i) => (i + 1) % BALAGHA_ANALYZER_ITEMS.length);
                      setBalaghaQuizRevealed(false);
                      setBalaghaPick(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-slate-700 text-xs font-black"
                  >
                    مثال آخر ↻
                  </button>
                  <button
                    type="button"
                    onClick={() => pushImageToBoard(createBalaghaAnalyzerStamp(activeAnalyzer))}
                    className="px-3 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-black flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال التحليل للسبورة</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-slate-700 text-center space-y-3">
                <div className="text-xl sm:text-2xl font-black font-serif text-slate-900 dark:text-white">
                  «{activeAnalyzer.sentence}»
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto">
                  {activeAnalyzer.options.map((opt) => {
                    const isRight = opt === activeAnalyzer.type;
                    const picked = balaghaPick === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (balaghaPick !== null) return;
                          setBalaghaPick(opt);
                          setBalaghaQuizRevealed(true);
                          if (isRight) {
                            soundEngine.playStar();
                            setBalaghaScore((s) => s + 1);
                            onAwardStar?.('تحليل بلاغي صحيح');
                          } else {
                            soundEngine.playGentleWrong();
                          }
                        }}
                        className={`px-3 py-2 rounded-xl border-2 text-xs font-black transition-all ${
                          balaghaPick === null
                            ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-violet-500'
                            : isRight
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                            : picked
                            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300'
                            : 'opacity-55'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {!balaghaQuizRevealed ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCheck();
                      setBalaghaQuizRevealed(true);
                    }}
                    className="px-4 py-1.5 rounded-xl bg-violet-100 dark:bg-violet-950/50 text-violet-800 dark:text-violet-200 text-xs font-black"
                  >
                    اكشف التحليل وسر الجمال مباشرة
                  </button>
                ) : (
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="font-black text-violet-700 dark:text-violet-300">
                      {activeAnalyzer.branch} — {activeAnalyzer.type}
                    </div>
                    {activeAnalyzer.pillars && (
                      <div className="flex flex-wrap justify-center gap-2">
                        {activeAnalyzer.pillars.mushabbah && (
                          <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 font-bold">
                            المشبه: {activeAnalyzer.pillars.mushabbah}
                          </span>
                        )}
                        {activeAnalyzer.pillars.mushabbahBih && (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-bold">
                            المشبه به: {activeAnalyzer.pillars.mushabbahBih}
                          </span>
                        )}
                        {activeAnalyzer.pillars.tool && (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 font-bold">
                            الأداة: {activeAnalyzer.pillars.tool}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-200">
                      سر الجمال: {activeAnalyzer.secretOfBeauty}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 7: PRIMARY ARABIC LEXICON & TREASURE GAME */}
        {/* ===================================================== */}
        {activeTab === 'lexicon' && (
          <div className="max-w-5xl mx-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  المعجم العربي المبسط (للمرحلة الابتدائية)
                </h3>
                <p className="text-xs text-slate-500">
                  ابحث عن أي كلمة أو اختر من الكلمات المقترحة لعرض النطق بالتشكيل والمعنى والمرادف والمضاد والمفرد والجمع.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setLexGameActive((v) => !v);
                  setLexGamePick(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                  lexGameActive
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-100 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-300'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>{lexGameActive ? 'العودة للمعجم' : 'لعبة الكنز اللغوي ⭐'}</span>
              </button>
            </div>

            {lexGameActive ? (
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-base font-black text-slate-900 dark:text-white">
                    🏆 لعبة الكنز اللغوي — اختر <span className="text-amber-600">{lexPuzzle.askLabel}</span> الصحيح لكلمة:
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setLexGameMode('synonym');
                          setLexGamePick(null);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                          lexGameMode === 'synonym' ? 'bg-amber-500 text-white' : ''
                        }`}
                      >
                        المرادف والمضاد
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLexGameMode('plural');
                          setLexGamePick(null);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                          lexGameMode === 'plural' ? 'bg-amber-500 text-white' : ''
                        }`}
                      >
                        المفرد والجمع
                      </button>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 text-xs font-black tabular-nums">
                      النجوم: {lexGameScore} ⭐ | السلسلة: {lexGameStreak}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-slate-800 text-center space-y-1">
                  <div className="text-3xl font-black font-serif text-emerald-800 dark:text-emerald-300">
                    {lexPuzzle.target.icon} {lexPuzzle.target.word}
                  </div>
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    ({lexPuzzle.target.meaning})
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {lexPuzzle.options.map((opt) => {
                    const isRight = opt === lexPuzzle.correctVal;
                    const picked = lexGamePick === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setLexGamePick(opt);
                          if (isRight) {
                            soundEngine.playStar();
                            setLexGameScore((s) => s + 1);
                            setLexGameStreak((st) => st + 1);
                            onAwardStar?.(`كنز لغوي: ${lexPuzzle.target.word}`);
                            if ((lexGameScore + 1) % 3 === 0) onCelebrate?.();
                            window.setTimeout(() => {
                              setLexGamePick(null);
                              setLexGameStep((s) => s + 1);
                            }, 950);
                          } else {
                            soundEngine.playGentleWrong();
                            setLexGameStreak(0);
                          }
                        }}
                        className={`p-3.5 rounded-xl border-2 text-base font-black transition-all ${
                          picked
                            ? isRight
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        value={lexQuery}
                        onChange={(e) => setLexQuery(e.target.value)}
                        placeholder="ابحث بالكلمة أو المرادف أو المضاد أو الجذر (مثلاً: التعاون، القمر، الكسل، ج هـ د)..."
                        className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {['الكل', 'أخلاق وقيم', 'مدرسة وعلم', 'طبيعة وكون', 'أسرة ومجتمع', 'أفعال وصفات'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setLexCategoryFilter(cat)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                          lexCategoryFilter === cat
                            ? 'bg-emerald-700 text-white'
                            : 'bg-emerald-50 dark:bg-slate-800 text-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {filteredLexiconList.map((entry) => (
                      <button
                        key={entry.word}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setLexQuery(entry.word);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          activeLexEntry.word === entry.word
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {entry.icon} {entry.word}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Active Lexicon Card */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{activeLexEntry.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-2xl font-black font-serif text-slate-900 dark:text-white">
                            {activeLexEntry.word}
                          </h4>
                          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-black">
                            {activeLexEntry.pos}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          <span className="text-xs font-bold text-slate-500">التقطيع الصوتي:</span>
                          {activeLexEntry.pronunciation.split('ـ').map((syl, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-xs font-black text-emerald-800 dark:text-emerald-300"
                            >
                              {syl}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          soundEngine.speakText(
                            `${activeLexEntry.word}. ${activeLexEntry.example}`,
                            'ar',
                            0.88
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1.5"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>استماع</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => pushImageToBoard(createArabicLexiconStamp(activeLexEntry))}
                        className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black flex items-center gap-1.5"
                      >
                        <Send className="w-4 h-4" />
                        <span>إرسال البطاقة للسبورة</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-slate-800 text-sm font-black text-emerald-900 dark:text-emerald-200">
                    المعنى المبسط: {activeLexEntry.meaning}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700">
                      <div className="font-bold text-slate-500">المرادف</div>
                      <div className="text-sm font-black text-sky-800 dark:text-sky-300 mt-0.5">
                        {activeLexEntry.synonym}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-slate-800 border border-rose-200 dark:border-slate-700">
                      <div className="font-bold text-slate-500">المضاد</div>
                      <div className="text-sm font-black text-rose-800 dark:text-rose-300 mt-0.5">
                        {activeLexEntry.antonym}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700">
                      <div className="font-bold text-slate-500">{activeLexEntry.singularOrPluralLabel}</div>
                      <div className="text-sm font-black text-amber-800 dark:text-amber-300 mt-0.5">
                        {activeLexEntry.singularOrPluralValue}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      مثال في جملة: «{activeLexEntry.example}»
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
