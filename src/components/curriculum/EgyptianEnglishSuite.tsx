import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookMarked,
  CheckCircle2,
  ClipboardCopy,
  Eraser,
  Eye,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Layers,
  MessageCircle,
  PenTool,
  Play,
  Search,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { Language } from '../../i18n';
import { soundEngine } from '../../utils/soundEngine';
import {
  CONVERSATION_SCENARIOS,
  ENGLISH_GRAMMAR_TOPICS,
  ENGLISH_LETTERS_DATA,
  ENGLISH_PHONICS_PATTERNS,
  EnglishDictEntry,
  EnglishGrammarTopic,
  EnglishLetterData,
  getEnglishLetterLineZone,
  getSuggestedDictionaryWords,
  GRAMMAR_QUIZ_QUESTIONS,
  KIDS_VOCAB_CATEGORIES,
  lookupEnglishWord,
  PARAGRAPH_CONNECTORS,
  PARAGRAPH_TOPICS,
  SENTENCE_BUILDER_CHALLENGES,
} from '../../data/egyptianEnglishData';
import {
  createConversationStamp,
  createEnglishDictCardStamp,
  createEnglishGrammarCardStamp,
  createEnglishLetterCardStamp,
  createKidsVocabCardStamp,
  createParagraphStamp,
  createPhonicsPatternStamp,
  createTwoLineWritingStamp,
} from '../../utils/languageBoardStamps';

export interface EgyptianEnglishSuiteProps {
  language?: Language;
  onClose: () => void;
  onBackToMenu?: () => void;
  onInsertText?: (txt: string) => void;
  onInsertImage?: (dataUrl: string, width: number, height: number, label: string) => void;
  onAwardStar?: (reason?: string) => void;
  onCelebrate?: () => void;
}

type EnglishTabId =
  | 'letters'
  | 'grammar'
  | 'conversations'
  | 'vocabulary'
  | 'paragraph'
  | 'dictionary';

export const EgyptianEnglishSuite: React.FC<EgyptianEnglishSuiteProps> = ({
  onClose,
  onBackToMenu,
  onInsertText,
  onInsertImage,
  onAwardStar,
}) => {
  const [activeTab, setActiveTab] = useState<EnglishTabId>('letters');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const notifyBoard = (msg: string) => {
    setFeedbackToast(msg);
    window.setTimeout(() => setFeedbackToast((prev) => (prev === msg ? null : prev)), 2400);
  };

  const pushImageToBoard = (stamp: {
    dataUrl: string;
    width: number;
    height: number;
    label: string;
  }) => {
    soundEngine.playStampSound('check');
    onInsertImage?.(stamp.dataUrl, stamp.width, stamp.height, stamp.label);
    notifyBoard(`تم إرسال «${stamp.label}» إلى السبورة`);
  };

  const pushTextToBoard = (txt: string, label = 'بطاقة') => {
    soundEngine.playStampSound('check');
    onInsertText?.(txt);
    notifyBoard(`تم إرسال ${label} إلى السبورة`);
  };

  // =========================================================
  // TAB 1: LETTERS, PURE PHONICS & TWO-LINE BOARD
  // =========================================================
  const [selectedLetterIdx, setSelectedLetterIdx] = useState(0);
  const [speechRate, setSpeechRate] = useState<0.65 | 0.9 | 1.15>(0.9);
  const [soundMode, setSoundMode] = useState<'pure' | 'name'>('pure');
  const [lineGuideMode, setLineGuideMode] = useState<'both' | 'upper' | 'lower'>('both');
  const [writeTargetMode, setWriteTargetMode] = useState<'letter' | 'word'>('letter');
  const [showStrokeArrows, setShowStrokeArrows] = useState(true);
  const [penColor, setPenColor] = useState('#1D4ED8');
  const [traceCheckMsg, setTraceCheckMsg] = useState<string | null>(null);
  const [selectedPatternIdx, setSelectedPatternIdx] = useState(0);
  const [phonicsQuizIdx, setPhonicsQuizIdx] = useState(0);
  const [phonicsQuizResult, setPhonicsQuizResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [phonicsScore, setPhonicsScore] = useState(0);
  const [phonicsStreak, setPhonicsStreak] = useState(0);

  const writeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const activeLetter: EnglishLetterData = ENGLISH_LETTERS_DATA[selectedLetterIdx];
  const activeLetterZone = useMemo(
    () => getEnglishLetterLineZone(activeLetter.lower),
    [activeLetter.lower]
  );
  const activePhonicsPattern = ENGLISH_PHONICS_PATTERNS[selectedPatternIdx];

  const speakLetterSound = (letter: EnglishLetterData, mode: 'pure' | 'name' = soundMode) => {
    if (mode === 'name') {
      soundEngine.speakText(letter.upper, 'en', speechRate);
    } else {
      soundEngine.speakText(`${letter.pureSoundSpeak}. ${letter.words[0].word}`, 'en', speechRate);
    }
  };

  const clearWritingCanvas = () => {
    const cvs = writeCanvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    ctx?.clearRect(0, 0, cvs.width, cvs.height);
    setTraceCheckMsg(null);
  };

  useEffect(() => {
    clearWritingCanvas();
  }, [selectedLetterIdx, lineGuideMode, writeTargetMode]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cvs = writeCanvasRef.current;
    if (!cvs) return { x: 0, y: 0 };
    const rect = cvs.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * cvs.width,
      y: ((e.clientY - rect.top) / rect.height) * cvs.height,
    };
  };

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPtRef.current = getCanvasPoint(e);
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPtRef.current) return;
    const cvs = writeCanvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handleCanvasUp = () => {
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  const checkTwoLineWriting = () => {
    const cvs = writeCanvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const img = ctx.getImageData(0, 0, cvs.width, cvs.height).data;
    let paintedPixels = 0;
    let topHalfPainted = 0;
    let bottomHalfPainted = 0;
    for (let y = 0; y < cvs.height; y += 2) {
      for (let x = 0; x < cvs.width; x += 2) {
        const alpha = img[(y * cvs.width + x) * 4 + 3];
        if (alpha > 30) {
          paintedPixels++;
          if (y < cvs.height * 0.5) topHalfPainted++;
          else bottomHalfPainted++;
        }
      }
    }
    if (paintedPixels < 45) {
      soundEngine.playGentleWrong();
      setTraceCheckMsg('اكتب الحرف فوق السطرين أولاً بالقلم ثم اضغط فحص الكتابة!');
      return;
    }
    if (paintedPixels < 110) {
      soundEngine.playCheck();
      setTraceCheckMsg('بداية جميلة! أكمل تتبع الخطوط بالكامل على الخطين لتحصل على نجمة.');
      return;
    }
    const balanced = topHalfPainted > 15 && bottomHalfPainted > 15;
    soundEngine.playStar();
    onAwardStar?.(`كتابة حرف ${activeLetter.upper}${activeLetter.lower} على الخطين`);
    setTraceCheckMsg(
      balanced
        ? `ممتاز! كتابة واضحة ومتوازنة للحرف (${activeLetter.upper} ${activeLetter.lower}) بين الخطين — أحسنت!`
        : `رائع! تم التحقق من كتابة الحرف (${activeLetter.upper} ${activeLetter.lower}) بنجاح.`
    );
  };

  const phonicsQuestion = useMemo(() => {
    const target = ENGLISH_LETTERS_DATA[phonicsQuizIdx % ENGLISH_LETTERS_DATA.length];
    const distractors = [
      ENGLISH_LETTERS_DATA[(phonicsQuizIdx + 5) % ENGLISH_LETTERS_DATA.length],
      ENGLISH_LETTERS_DATA[(phonicsQuizIdx + 11) % ENGLISH_LETTERS_DATA.length],
      ENGLISH_LETTERS_DATA[(phonicsQuizIdx + 17) % ENGLISH_LETTERS_DATA.length],
    ];
    const pool = [target, ...distractors];
    // Deterministic shuffle based on phonicsQuizIdx
    const shift = phonicsQuizIdx % pool.length;
    const rotated = [...pool.slice(shift), ...pool.slice(0, shift)];
    return { target, options: rotated };
  }, [phonicsQuizIdx]);

  // =========================================================
  // TAB 2: GRAMMAR MODULE + SENTENCE BUILDER + QUIZ
  // =========================================================
  const [selectedGrammarId, setSelectedGrammarId] = useState(ENGLISH_GRAMMAR_TOPICS[0].id);
  const [grammarSubMode, setGrammarSubMode] = useState<'explain' | 'builder' | 'quiz'>('explain');
  const [grammarPracticeTopicFilter, setGrammarPracticeTopicFilter] = useState<string>('all');
  const [builderIdx, setBuilderIdx] = useState(0);
  const [builderPicked, setBuilderPicked] = useState<string[]>([]);
  const [builderStatus, setBuilderStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [builderScore, setBuilderScore] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizChosen, setQuizChosen] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const activeGrammar: EnglishGrammarTopic =
    ENGLISH_GRAMMAR_TOPICS.find((t) => t.id === selectedGrammarId) ?? ENGLISH_GRAMMAR_TOPICS[0];

  const filteredBuilderChallenges = useMemo(
    () =>
      grammarPracticeTopicFilter === 'all'
        ? SENTENCE_BUILDER_CHALLENGES
        : SENTENCE_BUILDER_CHALLENGES.filter((c) => c.topicId === grammarPracticeTopicFilter),
    [grammarPracticeTopicFilter]
  );

  const activeBuilderChallenge =
    filteredBuilderChallenges[builderIdx % Math.max(1, filteredBuilderChallenges.length)] ??
    SENTENCE_BUILDER_CHALLENGES[0];

  const shuffledBuilderWords = useMemo(() => {
    const words = [...activeBuilderChallenge.targetWords];
    return words.sort((a, b) => a.localeCompare(b));
  }, [activeBuilderChallenge]);

  const filteredQuizQuestions = useMemo(
    () =>
      grammarPracticeTopicFilter === 'all'
        ? GRAMMAR_QUIZ_QUESTIONS
        : GRAMMAR_QUIZ_QUESTIONS.filter((q) => q.topicId === grammarPracticeTopicFilter),
    [grammarPracticeTopicFilter]
  );

  const activeQuizQuestion =
    filteredQuizQuestions[quizIdx % Math.max(1, filteredQuizQuestions.length)] ??
    GRAMMAR_QUIZ_QUESTIONS[0];

  // =========================================================
  // TAB 3: CONVERSATIONS (SPEAK LINE / FULL DIALOGUE / ROLE-PLAY)
  // =========================================================
  const [selectedConvIdx, setSelectedConvIdx] = useState(0);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [showArabicTrans, setShowArabicTrans] = useState(true);
  const [rolePlayRole, setRolePlayRole] = useState<'all' | 'A' | 'B'>('all');
  const [dialogueQuizPicked, setDialogueQuizPicked] = useState<number | null>(null);
  const playSeqTimerRef = useRef<number | null>(null);

  const activeConv = CONVERSATION_SCENARIOS[selectedConvIdx];

  const stopDialoguePlayback = () => {
    if (playSeqTimerRef.current) {
      window.clearTimeout(playSeqTimerRef.current);
      playSeqTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveLineIdx(null);
  };

  useEffect(() => {
    return () => {
      stopDialoguePlayback();
    };
  }, []);

  const playLineAt = (idx: number, autoContinue: boolean) => {
    if (idx >= activeConv.lines.length) {
      setActiveLineIdx(null);
      return;
    }
    setActiveLineIdx(idx);
    const line = activeConv.lines[idx];
    soundEngine.speakText(line.text, 'en', 0.9);
    if (autoContinue) {
      const waitMs = Math.max(1900, line.text.length * 68);
      playSeqTimerRef.current = window.setTimeout(() => {
        playLineAt(idx + 1, true);
      }, waitMs);
    }
  };

  // =========================================================
  // TAB 4: KIDS VOCABULARY + TREASURE MATCH MINI-GAME
  // =========================================================
  const [selectedVocabCatId, setSelectedVocabCatId] = useState(KIDS_VOCAB_CATEGORIES[0].id);
  const [vocabGameActive, setVocabGameActive] = useState(false);
  const [vocabGameStep, setVocabGameStep] = useState(0);
  const [vocabGameScore, setVocabGameScore] = useState(0);
  const [vocabGameStreak, setVocabGameStreak] = useState(0);
  const [vocabGamePick, setVocabGamePick] = useState<string | null>(null);
  const [vocabFlipHideMode, setVocabFlipHideMode] = useState<'none' | 'en' | 'ar'>('none');
  const [vocabRevealedWords, setVocabRevealedWords] = useState<Record<string, boolean>>({});

  const activeVocabCat =
    KIDS_VOCAB_CATEGORIES.find((c) => c.id === selectedVocabCatId) ?? KIDS_VOCAB_CATEGORIES[0];

  const vocabGamePuzzle = useMemo(() => {
    const items = activeVocabCat.items;
    const target = items[vocabGameStep % items.length];
    const choices = [
      target,
      items[(vocabGameStep + 2) % items.length],
      items[(vocabGameStep + 4) % items.length],
      items[(vocabGameStep + 6) % items.length],
    ];
    const rot = vocabGameStep % choices.length;
    return {
      target,
      choices: [...choices.slice(rot), ...choices.slice(0, rot)],
    };
  }, [activeVocabCat, vocabGameStep]);

  // =========================================================
  // TAB 5: PARAGRAPH BUILDER WITH LIVE CHECKER & AUTO-FIX
  // =========================================================
  const [paraTopicId, setParaTopicId] = useState(PARAGRAPH_TOPICS[0].id);
  const [customTitle, setCustomTitle] = useState('My School');
  const [topicSentence, setTopicSentence] = useState(PARAGRAPH_TOPICS[0].topicStarters[0]);
  const [supportSentences, setSupportSentences] = useState<string[]>([
    PARAGRAPH_TOPICS[0].supportingOptions[0],
    PARAGRAPH_TOPICS[0].supportingOptions[1],
  ]);
  const [customSupportInput, setCustomSupportInput] = useState('');
  const [closingSentence, setClosingSentence] = useState(PARAGRAPH_TOPICS[0].closingOptions[0]);

  const activeParaTopic =
    PARAGRAPH_TOPICS.find((t) => t.id === paraTopicId) ?? PARAGRAPH_TOPICS[0];

  const handleSelectParaTopic = (id: string) => {
    const found = PARAGRAPH_TOPICS.find((t) => t.id === id);
    if (!found) return;
    setParaTopicId(id);
    setCustomTitle(found.titleEn);
    setTopicSentence(found.topicStarters[0]);
    setSupportSentences([found.supportingOptions[0], found.supportingOptions[1]]);
    setClosingSentence(found.closingOptions[0]);
  };

  const fullParagraphText = useMemo(() => {
    return [topicSentence, ...supportSentences, closingSentence]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' ');
  }, [topicSentence, supportSentences, closingSentence]);

  const paragraphChecks = useMemo(() => {
    const raw = [topicSentence, ...supportSentences, closingSentence].filter((s) => s.trim().length > 0);
    const issues: string[] = [];
    raw.forEach((s, i) => {
      const trimmed = s.trim();
      if (!/^[A-Z]/.test(trimmed)) {
        issues.push(`الجملة ${i + 1} تحتاج البدء بحرف كبير (Capital letter).`);
      }
      if (!/[.!?]$/.test(trimmed)) {
        issues.push(`الجملة ${i + 1} تحتاج علامة ترقيم نهائية ( . أو ! ).`);
      }
    });
    if (raw.length < 3) {
      issues.push('يُفضّل أن تتكون الفقرة من 3 جمل قصيرة على الأقل.');
    }
    return issues;
  }, [topicSentence, supportSentences, closingSentence]);

  const autoFixSentence = (s: string) => {
    const t = s.trim().replace(/\s+/g, ' ');
    if (!t) return '';
    const cap = t.charAt(0).toUpperCase() + t.slice(1);
    return /[.!?]$/.test(cap) ? cap : `${cap}.`;
  };

  const handleAutoFixParagraph = () => {
    soundEngine.playCheck();
    setTopicSentence((s) => autoFixSentence(s));
    setSupportSentences((arr) => arr.map(autoFixSentence).filter(Boolean));
    setClosingSentence((s) => autoFixSentence(s));
  };

  // =========================================================
  // TAB 6: INTERACTIVE DICTIONARY
  // =========================================================
  const [dictQuery, setDictQuery] = useState('school');
  const [dictPosFilter, setDictPosFilter] = useState<'all' | 'noun' | 'verb' | 'adjective'>('all');
  const suggestedWords = useMemo(() => getSuggestedDictionaryWords(dictPosFilter), [dictPosFilter]);

  const dictResult: EnglishDictEntry | null = useMemo(() => {
    const found = lookupEnglishWord(dictQuery);
    if (found) return found;
    const clean = dictQuery.trim();
    if (!clean) return null;
    return {
      word: clean,
      pos: 'word',
      posAr: 'كلمة مخصصة',
      phonetic: `/${clean.toLowerCase()}/`,
      ar: 'كلمة إنجليزية — اضغط زر الاستماع لسماع النطق الصحيح',
      arDetail: 'ابحث من الكلمات المقترحة لعرض الترجمة التفصيلية والأمثلة، أو أرسل هذه البطاقة للسبورة.',
      icon: '📘',
      examples: [
        { en: `We are learning the word "${clean}" today.`, ar: `نتعلم كلمة "${clean}" اليوم في الفصل.` },
        { en: `Please write "${clean}" neatly on two lines.`, ar: `من فضلك اكتب "${clean}" بخط جميل على السطرين.` },
      ],
    };
  }, [dictQuery]);

  // =========================================================
  // ILLUSTRATED GRAMMAR SVG RENDERER
  // =========================================================
  const renderGrammarVisual = (topic: EnglishGrammarTopic) => {
    switch (topic.visualType) {
      case 'pronouns':
        return (
          <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/80 border border-sky-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-black text-sky-800 dark:text-sky-200 text-center">
              جسر الضمائر البصري (Subject Pronoun → Possessive)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2" dir="ltr">
              {[
                { sub: 'I', pos: 'my', icon: '🙋', ar: 'أنا / لي' },
                { sub: 'He', pos: 'his', icon: '👦', ar: 'هو / له' },
                { sub: 'She', pos: 'her', icon: '👧', ar: 'هي / لها' },
                { sub: 'It', pos: 'its', icon: '🐱', ar: 'لغير العاقل' },
                { sub: 'We', pos: 'our', icon: '👨‍👩‍👧', ar: 'نحن / لنا' },
                { sub: 'They', pos: 'their', icon: '👥', ar: 'هم / لهم' },
              ].map((p) => (
                <div
                  key={p.sub}
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 text-center space-y-1"
                >
                  <div className="text-xl">{p.icon}</div>
                  <div className="text-xs font-black text-sky-700 dark:text-sky-300">
                    {p.sub} → <span className="text-indigo-600 dark:text-indigo-300">{p.pos}</span>
                  </div>
                  <div dir="rtl" className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {p.ar}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'be_do_have':
        return (
          <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-slate-800/80 border border-indigo-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-black text-indigo-800 dark:text-indigo-200 text-center">
              شجرة الأفعال المساعدة (Be / Do / Have)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" dir="ltr">
              {[
                { title: 'Verb to BE (يكون)', items: ['I → am', 'He / She / It → is', 'We / You / They → are'], color: 'text-blue-700 dark:text-blue-300' },
                { title: 'Verb to DO (يعمل/سؤال)', items: ['I / We / You / They → do', 'He / She / It → does', "Negative → don't / doesn't"], color: 'text-teal-700 dark:text-teal-300' },
                { title: 'Verb to HAVE (يمتلك)', items: ['I / We / You / They → have', 'He / She / It → has', "Negative → don't/doesn't have"], color: 'text-amber-700 dark:text-amber-300' },
              ].map((card) => (
                <div key={card.title} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 space-y-1.5">
                  <div className={`text-xs font-black ${card.color}`}>{card.title}</div>
                  {card.items.map((it) => (
                    <div key={it} className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      • {it}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      case 'adj_adv':
        return (
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-slate-800/80 border border-emerald-200 dark:border-slate-700 space-y-2">
            <div className="text-xs font-black text-emerald-800 dark:text-emerald-200 text-center">
              سُلّم المقارنة والتفضيل المصور (Comparison Ladder)
            </div>
            <svg viewBox="0 0 540 120" className="w-full h-28">
              <rect x="40" y="72" width="120" height="32" rx="8" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
              <text x="100" y="93" textAnchor="middle" fill="#0C4A6E" fontSize="13" fontWeight="800">tall (طويل)</text>
              <rect x="200" y="48" width="140" height="56" rx="8" fill="#A7F3D0" stroke="#059669" strokeWidth="2" />
              <text x="270" y="76" textAnchor="middle" fill="#064E3B" fontSize="13" fontWeight="800">taller than</text>
              <text x="270" y="94" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700">(أطول من)</text>
              <rect x="380" y="20" width="130" height="84" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
              <text x="445" y="58" textAnchor="middle" fill="#78350F" fontSize="13" fontWeight="800">the tallest</text>
              <text x="445" y="78" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="700">(الأطول على الإطلاق)</text>
            </svg>
          </div>
        );
      case 'questions':
        return (
          <div className="p-4 rounded-2xl bg-violet-50/70 dark:bg-slate-800/80 border border-violet-200 dark:border-slate-700 space-y-2">
            <div className="text-xs font-black text-violet-800 dark:text-violet-200 text-center">
              قطار تكوين السؤال بالإنجليزية (Wh-Question Train)
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2" dir="ltr">
              {[
                { step: '1. Wh-Word', ex: 'Where / What / When', cls: 'bg-violet-600 text-white' },
                { step: '2. Helping Verb', ex: 'do / does / did / is', cls: 'bg-sky-600 text-white' },
                { step: '3. Subject', ex: 'you / he / Ali', cls: 'bg-emerald-600 text-white' },
                { step: '4. Main Verb?', ex: 'live / play / go?', cls: 'bg-amber-500 text-white' },
              ].map((car) => (
                <div key={car.step} className={`px-3 py-2 rounded-xl text-center ${car.cls}`}>
                  <div className="text-[11px] font-black">{car.step}</div>
                  <div className="text-xs font-bold opacity-95">{car.ex}</div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'plural_count':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir="ltr">
            <div className="p-3.5 rounded-2xl bg-sky-50/80 dark:bg-slate-800/80 border border-sky-200 dark:border-slate-700 space-y-1.5">
              <div className="text-xs font-black text-sky-800 dark:text-sky-200">
                Countable Nouns (أسماء تُعد: مفرد وجمع)
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-white">
                🍎 an apple → 🍎🍎 two apples · How many?
              </div>
              <div dir="rtl" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                تأخذ a / an في المفرد و s في الجمع ونسأل عنها بـ How many
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-slate-800/80 border border-amber-200 dark:border-slate-700 space-y-1.5">
              <div className="text-xs font-black text-amber-800 dark:text-amber-200">
                Uncountable Nouns (أسماء لا تُعد: مفرد دائماً)
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-white">
                💧 water · 🥛 milk · 🍚 rice · How much?
              </div>
              <div dir="rtl" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                تُعامل معاملة المفرد (is) ولا تأخذ a / an ونسأل عنها بـ How much
              </div>
            </div>
          </div>
        );
      case 'prepositions':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'in (داخل)', cx: 50, cy: 52, type: 'in' },
                { label: 'on (فوق)', cx: 50, cy: 26, type: 'on' },
                { label: 'under (تحت)', cx: 50, cy: 84, type: 'under' },
                { label: 'next to (بجوار)', cx: 82, cy: 56, type: 'next' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-2xl bg-sky-50/70 dark:bg-slate-800/80 border border-sky-200 dark:border-slate-700 flex flex-col items-center gap-1.5"
                >
                  <svg viewBox="0 0 110 100" className="w-24 h-20">
                    <rect
                      x={item.type === 'next' ? 14 : 30}
                      y={item.type === 'under' ? 22 : 38}
                      width="44"
                      height="36"
                      rx="6"
                      fill="#FDE68A"
                      stroke="#D97706"
                      strokeWidth="2.5"
                    />
                    <circle cx={item.cx} cy={item.cy} r="12" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
                  </svg>
                  <span className="text-xs font-black text-sky-900 dark:text-sky-200" dir="ltr">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center" dir="ltr">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 text-xs font-black text-amber-800 dark:text-amber-300">
                AT → 7:00 / night
              </div>
              <div className="p-2 rounded-xl bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 text-xs font-black text-sky-800 dark:text-sky-300">
                ON → Monday / May 5th
              </div>
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-xs font-black text-emerald-800 dark:text-emerald-300">
                IN → August / Summer / 2025
              </div>
            </div>
          </div>
        );
      case 'present_tenses':
      case 'past_simple':
        return (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-sky-50 to-emerald-50 dark:from-slate-800 dark:to-slate-900 border border-indigo-200 dark:border-slate-700 space-y-2">
            <div className="text-xs font-extrabold text-indigo-800 dark:text-indigo-200 text-center">
              خط الزمن البصري (Visual Grammar Timeline)
            </div>
            <svg viewBox="0 0 560 95" className="w-full h-24">
              <line x1="30" y1="48" x2="530" y2="48" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
              <circle
                cx="120"
                cy="48"
                r={topic.visualType === 'past_simple' ? 15 : 10}
                fill={topic.visualType === 'past_simple' ? '#F59E0B' : '#CBD5E1'}
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <circle
                cx="280"
                cy="48"
                r={topic.visualType === 'present_tenses' ? 15 : 10}
                fill={topic.visualType === 'present_tenses' ? '#10B981' : '#CBD5E1'}
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <circle cx="440" cy="48" r="10" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2.5" />
              <text x="120" y="22" textAnchor="middle" fill="#B45309" fontSize="13" fontWeight="800">
                Past (الماضي)
              </text>
              <text x="280" y="22" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="800">
                Now (الآن / العادة)
              </text>
              <text x="440" y="22" textAnchor="middle" fill="#475569" fontSize="13" fontWeight="800">
                Future (المستقبل)
              </text>
              <text x="280" y="82" textAnchor="middle" fill="#0369A1" fontSize="13" fontWeight="700">
                {topic.formula}
              </text>
            </svg>
            <div className="flex flex-wrap justify-center gap-1.5" dir="ltr">
              {topic.keyMarkers.map((m) => (
                <span
                  key={m}
                  className="px-2.5 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-xs font-extrabold text-indigo-700 dark:text-indigo-300"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <div className="p-4 rounded-2xl bg-sky-50/80 dark:bg-slate-800/80 border border-sky-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-black text-sky-700 dark:text-sky-300">القاعدة المصورة (Key Structure)</div>
              <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono" dir="ltr">
                {topic.formula}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {topic.keyMarkers.map((m) => (
                <span
                  key={m}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-sky-300 dark:border-slate-600 text-xs font-extrabold text-sky-800 dark:text-sky-200"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        );
    }
  };

  const tabs: Array<{ id: EnglishTabId; label: string; icon: React.ReactNode }> = [
    { id: 'letters', label: '١. الحروف والأصوات والخطين', icon: <PenTool className="w-4 h-4" /> },
    { id: 'grammar', label: '٢. الجرامر المفصل والمصور', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'conversations', label: '٣. المحادثات التدريبية', icon: <MessageCircle className="w-4 h-4" /> },
    { id: 'vocabulary', label: '٤. الكلمات المصورة للأطفال', icon: <Layers className="w-4 h-4" /> },
    { id: 'paragraph', label: '٥. صانع البراجراف', icon: <Wand2 className="w-4 h-4" /> },
    { id: 'dictionary', label: '٦. القاموس التفاعلي', icon: <BookMarked className="w-4 h-4" /> },
  ];

  return (
    <div dir="rtl" className="flex flex-col h-full min-h-0 bg-slate-50 dark:bg-slate-950">
      {/* Subject Header */}
      <div className="px-4 sm:px-6 py-3 bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-600 text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {onBackToMenu && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                stopDialoguePlayback();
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
              🇬🇧 اللغة الإنجليزية — المنهج المصري التفاعلي
            </h2>
            <p className="text-[11px] text-sky-100 font-semibold truncate">
              صوتيات نقية · كتابة على الخطين · جرامر مصور · محادثات · كلمات أطفال · براجراف · قاموس
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {feedbackToast && (
            <span className="px-3 py-1 rounded-xl bg-emerald-500 text-white text-xs font-black shadow">
              ✓ {feedbackToast}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              stopDialoguePlayback();
              onClose();
            }}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-500 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Section Navigation Bar */}
      <div className="px-3 sm:px-5 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5 shrink-0">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                stopDialoguePlayback();
                setActiveTab(tab.id);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Body Stage */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-5">
        {/* ===================================================== */}
        {/* TAB 1: LETTERS, PURE SOUND & TWO-LINE BOARD */}
        {/* ===================================================== */}
        {activeTab === 'letters' && (
          <div className="max-w-6xl mx-auto space-y-5">
            {/* A-Z Grid */}
            <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    اختر الحرف للاستماع لصوته النقي والتدرب على كتابته (A–Z)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    اضغط على أي حرف للتشغيل الفوري، وتحكّم في سرعة النطق أو بدّل بين الصوت النقي واسم الحرف.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setSoundMode('pure')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                        soundMode === 'pure' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      الصوت النقي (Phonics)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSoundMode('name')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                        soundMode === 'name' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      اسم الحرف
                    </button>
                  </div>

                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800" dir="ltr">
                    {([0.65, 0.9, 1.15] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSpeechRate(r)}
                        className={`px-2 py-1 rounded-lg text-xs font-black ${
                          speechRate === r ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {r === 0.65 ? 'بطيء' : r === 0.9 ? 'عادي' : 'سريع'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-7 sm:grid-cols-13 gap-1.5" dir="ltr">
                {ENGLISH_LETTERS_DATA.map((l, i) => {
                  const sel = i === selectedLetterIdx;
                  return (
                    <button
                      key={l.upper}
                      type="button"
                      onClick={() => {
                        setSelectedLetterIdx(i);
                        speakLetterSound(l);
                      }}
                      className={`py-2 rounded-xl border text-center transition-all ${
                        sel
                          ? 'bg-blue-600 text-white border-blue-700 shadow-sm scale-105'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-blue-400'
                      }`}
                    >
                      <div className="text-base font-black leading-none">{l.upper}</div>
                      <div className={`text-xs font-bold mt-0.5 ${sel ? 'text-sky-100' : 'text-slate-500'}`}>
                        {l.lower}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Letter Details + Two-Line Writing Board */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: Pure Sound & Illustrated Words */}
              <div className="lg:col-span-5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      dir="ltr"
                      className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-3xl font-black shadow"
                    >
                      {activeLetter.upper}
                      {activeLetter.lower}
                    </div>
                    <div>
                      <div className="text-sm font-black text-blue-700 dark:text-blue-300" dir="ltr">
                        {activeLetter.pureSoundCue}
                      </div>
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                        {activeLetter.soundAr}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500 mt-0.5" dir="ltr">
                        Name: {activeLetter.namePhonetic}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakLetterSound(activeLetter)}
                    className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>إعادة النطق</span>
                  </button>
                </div>

                {/* Illustrated Words */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                    كلمات مصورة بصوت الحرف:
                  </div>
                  <div className="space-y-2">
                    {activeLetter.words.map((w) => (
                      <div
                        key={w.word}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{w.icon}</span>
                          <div dir="ltr">
                            <div className="text-sm font-black text-slate-900 dark:text-white">{w.word}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{w.phonetic}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-blue-700 dark:text-blue-300">{w.ar}</span>
                          <button
                            type="button"
                            onClick={() => soundEngine.speakText(w.word, 'en', speechRate)}
                            className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-blue-600 dark:text-blue-300"
                            title="استماع للكلمة"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => pushImageToBoard(createEnglishLetterCardStamp(activeLetter))}
                    className="flex-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال بطاقة الحرف للسبورة</span>
                  </button>
                </div>
              </div>

              {/* Right: Interactive Two-Line Board ("مسطرة التدريب على الخطين") */}
              <div className="lg:col-span-7 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      مسطرة التدريب على الخطين (Two-Line Writing Board)
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      تعلّم منطقة الحرف (Sky / Grass / Worm) واكتب الحرف أو الكلمة على السطرين.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWriteTargetMode('letter')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        writeTargetMode === 'letter'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      الحرف ({activeLetter.upper} {activeLetter.lower})
                    </button>
                    <button
                      type="button"
                      onClick={() => setWriteTargetMode('word')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        writeTargetMode === 'word'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      الكلمة ({activeLetter.words[0].word})
                    </button>
                    {writeTargetMode === 'letter' &&
                      (['both', 'upper', 'lower'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setLineGuideMode(m)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                            lineGuideMode === m
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {m === 'both' ? 'Capital + Small' : m === 'upper' ? `Capital (${activeLetter.upper})` : `Small (${activeLetter.lower})`}
                        </button>
                      ))}
                    <button
                      type="button"
                      onClick={() => setShowStrokeArrows((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black border ${
                        showStrokeArrows
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 border-slate-300'
                      }`}
                    >
                      {showStrokeArrows ? 'إخفاء أسهم الاتجاه' : 'إظهار أسهم الاتجاه'}
                    </button>
                  </div>
                </div>

                {/* Writing Canvas Container with Two-Line Ruled Overlay */}
                <div className="relative rounded-2xl border-2 border-blue-300 dark:border-blue-800 bg-slate-50 overflow-hidden select-none" dir="ltr">
                  {/* Ruled Lines SVG Backdrop */}
                  <svg
                    viewBox="0 0 600 220"
                    className="w-full h-56 pointer-events-none block"
                    preserveAspectRatio="none"
                  >
                    {/* Top Blue Line (Ascender) */}
                    <line x1="16" y1="44" x2="584" y2="44" stroke="#3B82F6" strokeWidth="2.5" />
                    {/* Middle Dashed Red Line */}
                    <line x1="16" y1="104" x2="584" y2="104" stroke="#EF4444" strokeWidth="2" strokeDasharray="8 6" />
                    {/* Bottom Blue Base Line */}
                    <line x1="16" y1="164" x2="584" y2="164" stroke="#2563EB" strokeWidth="3" />
                    {/* Descender Guide */}
                    <line x1="16" y1="202" x2="584" y2="202" stroke="#CBD5E1" strokeWidth="1.5" />

                    {/* Ghost Letters or Word */}
                    {writeTargetMode === 'word' ? (
                      <text
                        x="300"
                        y="162"
                        textAnchor="middle"
                        fill="rgba(148, 163, 184, 0.38)"
                        fontSize="108"
                        fontWeight="800"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {activeLetter.words[0].word}
                      </text>
                    ) : (
                      <>
                        <text
                          x={lineGuideMode === 'both' ? 190 : 300}
                          y="162"
                          textAnchor="middle"
                          fill="rgba(148, 163, 184, 0.38)"
                          fontSize="148"
                          fontWeight="800"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {lineGuideMode === 'lower' ? '' : activeLetter.upper}
                        </text>
                        {lineGuideMode !== 'upper' && (
                          <text
                            x={lineGuideMode === 'both' ? 405 : 300}
                            y="162"
                            textAnchor="middle"
                            fill="rgba(148, 163, 184, 0.38)"
                            fontSize="148"
                            fontWeight="800"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            {activeLetter.lower}
                          </text>
                        )}
                      </>
                    )}

                    {/* Numbered Directional Stroke Arrows */}
                    {writeTargetMode === 'letter' && showStrokeArrows && lineGuideMode !== 'lower' &&
                      activeLetter.upperArrows.map((arr) => {
                        const ox = lineGuideMode === 'both' ? 130 : 240;
                        const oy = 32;
                        const sc = 1.25;
                        return (
                          <g key={`u-${arr.num}`}>
                            <line
                              x1={ox + arr.x1 * sc}
                              y1={oy + arr.y1 * sc}
                              x2={ox + arr.x2 * sc}
                              y2={oy + arr.y2 * sc}
                              stroke="#F97316"
                              strokeWidth="3"
                              strokeDasharray="4 3"
                            />
                            <circle cx={ox + arr.x1 * sc} cy={oy + arr.y1 * sc} r="10" fill="#EA580C" />
                            <text
                              x={ox + arr.x1 * sc}
                              y={oy + arr.y1 * sc + 4}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize="11"
                              fontWeight="800"
                            >
                              {arr.num}
                            </text>
                          </g>
                        );
                      })}
                    {writeTargetMode === 'letter' && showStrokeArrows && lineGuideMode !== 'upper' &&
                      activeLetter.lowerArrows.map((arr) => {
                        const ox = lineGuideMode === 'both' ? 345 : 240;
                        const oy = 32;
                        const sc = 1.25;
                        return (
                          <g key={`l-${arr.num}`}>
                            <line
                              x1={ox + arr.x1 * sc}
                              y1={oy + arr.y1 * sc}
                              x2={ox + arr.x2 * sc}
                              y2={oy + arr.y2 * sc}
                              stroke="#10B981"
                              strokeWidth="3"
                              strokeDasharray="4 3"
                            />
                            <circle cx={ox + arr.x1 * sc} cy={oy + arr.y1 * sc} r="10" fill="#059669" />
                            <text
                              x={ox + arr.x1 * sc}
                              y={oy + arr.y1 * sc + 4}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize="11"
                              fontWeight="800"
                            >
                              {arr.num}
                            </text>
                          </g>
                        );
                      })}
                  </svg>

                  {/* Interactive Drawing Canvas Overlay */}
                  <canvas
                    ref={writeCanvasRef}
                    width={600}
                    height={220}
                    onPointerDown={handleCanvasDown}
                    onPointerMove={handleCanvasMove}
                    onPointerUp={handleCanvasUp}
                    onPointerCancel={handleCanvasUp}
                    className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
                  />
                </div>

                {/* Pen Color & Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">لون القلم:</span>
                    {['#1D4ED8', '#DC2626', '#059669', '#7C3AED'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setPenColor(c)}
                        style={{ backgroundColor: c }}
                        className={`w-6 h-6 rounded-full border-2 ${
                          penColor === c ? 'border-slate-900 scale-110' : 'border-white'
                        }`}
                        aria-label={`Color ${c}`}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={clearWritingCanvas}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>مسح</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={checkTwoLineWriting}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>فحص الكتابة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        pushImageToBoard(
                          createTwoLineWritingStamp(activeLetter, writeCanvasRef.current)
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>إرسال التمرين للسبورة</span>
                    </button>
                  </div>
                </div>

                {traceCheckMsg && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
                    {traceCheckMsg}
                  </div>
                )}

                {/* Sky / Grass / Worm Zone Guide */}
                <div
                  className={`p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                    activeLetterZone.zone === 'sky'
                      ? 'bg-sky-50/80 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200'
                      : activeLetterZone.zone === 'worm'
                      ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                      : 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  }`}
                >
                  <div className="font-black">
                    {activeLetterZone.zone === 'sky' ? '☁️' : activeLetterZone.zone === 'worm' ? '🪱' : '🌱'}{' '}
                    منطقة الحرف ({activeLetter.lower}): {activeLetterZone.labelAr}
                  </div>
                  <div className="font-semibold opacity-90">{activeLetterZone.descAr}</div>
                </div>

                {/* Step-by-step instructions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-orange-50/70 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900">
                    <div className="font-black text-orange-800 dark:text-orange-300 mb-1">
                      خطوات كتابة ({activeLetter.upper}):
                    </div>
                    <ul className="space-y-0.5 text-slate-700 dark:text-slate-300 font-semibold">
                      {activeLetter.upperSteps.map((st, idx) => (
                        <li key={idx}>
                          {idx + 1}. {st}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900">
                    <div className="font-black text-emerald-800 dark:text-emerald-300 mb-1">
                      خطوات كتابة ({activeLetter.lower}):
                    </div>
                    <ul className="space-y-0.5 text-slate-700 dark:text-slate-300 font-semibold">
                      {activeLetter.lowerSteps.map((st, idx) => (
                        <li key={idx}>
                          {idx + 1}. {st}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Digraphs & Vowel Teams Explorer */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-violet-600" />
                    <span>مختبر الأصوات المركبة والمد الطويل (Digraphs & Vowel Teams)</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    اضغط على أي مقطع صوتي مركب لسماع نطقه الدقيق مع أمثلة مصورة من المنهج المصري.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => pushImageToBoard(createPhonicsPatternStamp(activePhonicsPattern))}
                  className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال بطاقة الصوت للسبورة</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5" dir="ltr">
                {ENGLISH_PHONICS_PATTERNS.map((pat, idx) => (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => {
                      setSelectedPatternIdx(idx);
                      soundEngine.speakText(pat.speakCue, 'en', speechRate);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all ${
                      idx === selectedPatternIdx
                        ? 'bg-violet-600 text-white border-violet-700 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-violet-400'
                    }`}
                  >
                    {pat.pattern}{' '}
                    <span className={`font-mono text-[11px] ${idx === selectedPatternIdx ? 'text-violet-100' : 'text-slate-500'}`}>
                      {pat.phonetic}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-stretch">
                <div className="p-3.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-2xl font-black text-violet-700 dark:text-violet-300" dir="ltr">
                      {activePhonicsPattern.pattern}{' '}
                      <span className="text-sm font-mono text-slate-500">{activePhonicsPattern.phonetic}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-1">
                      {activePhonicsPattern.soundAr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => soundEngine.speakText(activePhonicsPattern.speakCue, 'en', speechRate)}
                    className="w-full py-1.5 rounded-lg bg-violet-600 text-white text-xs font-black flex items-center justify-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>اسمع المقطع</span>
                  </button>
                </div>

                {activePhonicsPattern.words.map((pw) => (
                  <button
                    key={pw.word}
                    type="button"
                    onClick={() => soundEngine.speakText(pw.word, 'en', speechRate)}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-violet-400 flex items-center justify-between gap-2 text-start transition-all"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{pw.icon}</span>
                      <div dir="ltr">
                        <div className="text-sm font-black text-slate-900 dark:text-white">{pw.word}</div>
                        <div className="text-[11px] font-mono text-slate-500">{pw.phonetic}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-extrabold text-violet-700 dark:text-violet-300">{pw.ar}</span>
                      <Volume2 className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Phonics Matching Mini-Game */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-sky-50 dark:from-slate-900 dark:to-slate-800 border border-indigo-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-indigo-600" />
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    لعبة التطابق السريعة: اسمع الصوت واختر الحرف أو الصورة المناسبة!
                  </h4>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-xs font-black tabular-nums text-indigo-700 dark:text-indigo-300">
                    النقاط: {phonicsScore} ⭐ | السلسلة: {phonicsStreak}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakLetterSound(phonicsQuestion.target, 'pure')}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black flex items-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>اسمع الصوت المطلوب ({phonicsQuestion.target.words[0].icon})</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" dir="ltr">
                {phonicsQuestion.options.map((opt) => (
                  <button
                    key={opt.upper}
                    type="button"
                    onClick={() => {
                      if (opt.upper === phonicsQuestion.target.upper) {
                        soundEngine.playStar();
                        setPhonicsScore((s) => s + 1);
                        setPhonicsStreak((st) => st + 1);
                        onAwardStar?.('مطابقة صوت الحرف الإنجليزي');
                        setPhonicsQuizResult('correct');
                        window.setTimeout(() => {
                          setPhonicsQuizResult('idle');
                          setPhonicsQuizIdx((p) => p + 1);
                        }, 1100);
                      } else {
                        soundEngine.playGentleWrong();
                        setPhonicsStreak(0);
                        setPhonicsQuizResult('wrong');
                      }
                    }}
                    className="p-3 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 flex items-center justify-center gap-3 transition-all"
                  >
                    <span className="text-2xl font-black text-indigo-700 dark:text-indigo-300">
                      {opt.upper} {opt.lower}
                    </span>
                    <span className="text-2xl">{opt.words[0].icon}</span>
                  </button>
                ))}
              </div>
              {phonicsQuizResult !== 'idle' && (
                <div
                  className={`flex items-center gap-1.5 text-xs font-black ${
                    phonicsQuizResult === 'correct' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {phonicsQuizResult === 'correct'
                    ? `✓ أحسنت! هذا صوت حرف ${phonicsQuestion.target.upper} (${phonicsQuestion.target.words[0].word})`
                    : '✕ حاول مرة أخرى واستمع جيداً للصوت!'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 2: GRAMMAR EXPLAINED + BUILDER + QUICK QUIZ */}
        {/* ===================================================== */}
        {activeTab === 'grammar' && (
          <div className="max-w-6xl mx-auto space-y-4">
            {/* Topic Selector + Mode Switch */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {ENGLISH_GRAMMAR_TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedGrammarId(topic.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                      selectedGrammarId === topic.id
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {topic.titleAr}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setGrammarSubMode('explain')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black ${
                    grammarSubMode === 'explain' ? 'bg-white dark:bg-slate-700 text-sky-700' : ''
                  }`}
                >
                  الشرح المصور
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGrammarSubMode('builder');
                    setBuilderPicked([]);
                    setBuilderStatus('idle');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black ${
                    grammarSubMode === 'builder' ? 'bg-white dark:bg-slate-700 text-indigo-700' : ''
                  }`}
                >
                  مكوّن الجملة النحوية
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGrammarSubMode('quiz');
                    setQuizChosen(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black ${
                    grammarSubMode === 'quiz' ? 'bg-white dark:bg-slate-700 text-emerald-700' : ''
                  }`}
                >
                  اختبار الجرامر السريع
                </button>
              </div>
            </div>

            {grammarSubMode === 'explain' && (
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-sky-600 dark:text-sky-400">
                      {activeGrammar.gradeHint}
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">
                      {activeGrammar.titleAr}{' '}
                      <span className="text-sky-600 dark:text-sky-400 font-bold" dir="ltr">
                        ({activeGrammar.titleEn})
                      </span>
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {activeGrammar.summaryAr}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => pushImageToBoard(createEnglishGrammarCardStamp(activeGrammar))}
                    className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال بطاقة القاعدة للسبورة</span>
                  </button>
                </div>

                {renderGrammarVisual(activeGrammar)}

                {/* Colored Grammar Table */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-black">
                      <tr>
                        <th className="p-3 text-start">العنصر / الفاعل</th>
                        <th className="p-3 text-start">الصيغة / التركيب</th>
                        <th className="p-3 text-start">مثال باللغة الإنجليزية</th>
                        <th className="p-3 text-start">المعنى بالعربية</th>
                        <th className="p-3 text-center">استماع</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {activeGrammar.rows.map((r, i) => (
                        <tr key={i} className="hover:bg-sky-50/40 dark:hover:bg-slate-800/40">
                          <td className="p-3 font-black text-sky-700 dark:text-sky-300" dir="ltr">
                            {r.col1}
                          </td>
                          <td className="p-3 font-bold text-indigo-700 dark:text-indigo-300" dir="ltr">
                            {r.col2}
                          </td>
                          <td className="p-3 font-bold text-slate-900 dark:text-white" dir="ltr">
                            {r.example}
                          </td>
                          <td className="p-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {r.ar}
                          </td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => soundEngine.speakText(r.example, 'en', speechRate)}
                              className="p-1.5 rounded-lg bg-sky-50 dark:bg-slate-800 text-sky-600"
                              title="استمع للمثال"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-1">
                  <div className="text-xs font-black text-amber-800 dark:text-amber-300">
                    نصائح مهمة للتطبيق:
                  </div>
                  {activeGrammar.tipsAr.map((tip, i) => (
                    <div key={i} className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      • {tip}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {grammarSubMode === 'builder' && (
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      مكوّن الجملة النحوية ({(builderIdx % filteredBuilderChallenges.length) + 1} / {filteredBuilderChallenges.length})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      رتّب الكلمات بالضغط عليها لتكوين جملة إنجليزية صحيحة قواعدياً.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-black tabular-nums">
                      النقاط: {builderScore} ⭐
                    </span>
                    <select
                      value={grammarPracticeTopicFilter}
                      onChange={(e) => {
                        setGrammarPracticeTopicFilter(e.target.value);
                        setBuilderIdx(0);
                        setBuilderPicked([]);
                        setBuilderStatus('idle');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold border border-slate-200 dark:border-slate-700"
                    >
                      <option value="all">كل القواعد</option>
                      {ENGLISH_GRAMMAR_TOPICS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.titleAr}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setBuilderIdx((i) => i + 1);
                        setBuilderPicked([]);
                        setBuilderStatus('idle');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black"
                    >
                      جملة أخرى ↻
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-sm font-black text-indigo-900 dark:text-indigo-200">
                  المطلوب: {activeBuilderChallenge.promptAr} ({activeBuilderChallenge.hintAr})
                </div>

                {/* Built Sentence Area */}
                <div
                  dir="ltr"
                  className="min-h-16 p-3 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center gap-2"
                >
                  {builderPicked.length === 0 ? (
                    <span className="text-xs text-slate-400 font-bold">
                      Click words below in order...
                    </span>
                  ) : (
                    builderPicked.map((w, idx) => (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        onClick={() => {
                          setBuilderPicked((prev) => prev.filter((_, k) => k !== idx));
                          setBuilderStatus('idle');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-sm font-black"
                      >
                        {w}
                      </button>
                    ))
                  )}
                </div>

                {/* Available Word Chips */}
                <div className="flex flex-wrap gap-2" dir="ltr">
                  {shuffledBuilderWords.map((w, idx) => {
                    const usedCount = builderPicked.filter((p) => p === w).length;
                    const totalCount = shuffledBuilderWords.filter((p) => p === w).length;
                    const disabled = usedCount >= totalCount;
                    return (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          soundEngine.playClick();
                          setBuilderPicked((prev) => [...prev, w]);
                          setBuilderStatus('idle');
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-sm font-black transition-all ${
                          disabled
                            ? 'opacity-40 bg-slate-100 dark:bg-slate-800 border-slate-200'
                            : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-indigo-500'
                        }`}
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const expected = activeBuilderChallenge.targetWords.join(' ');
                      const actual = builderPicked.join(' ');
                      if (actual === expected) {
                        soundEngine.playStar();
                        soundEngine.speakText(expected, 'en', 0.9);
                        if (builderStatus !== 'correct') setBuilderScore((s) => s + 1);
                        onAwardStar?.('ترتيب جملة إنجليزية صحيحة');
                        setBuilderStatus('correct');
                      } else {
                        soundEngine.playGentleWrong();
                        setBuilderStatus('wrong');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black"
                  >
                    تحقق من الجملة
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBuilderPicked([]);
                      setBuilderStatus('idle');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                  >
                    إعادة الترتيب
                  </button>
                  {builderPicked.length > 0 && (
                    <button
                      type="button"
                      onClick={() => pushTextToBoard(builderPicked.join(' '), 'الجملة')}
                      className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>إرسال للسبورة</span>
                    </button>
                  )}
                </div>

                {builderStatus !== 'idle' && (
                  <div
                    className={`p-3 rounded-xl text-xs font-black ${
                      builderStatus === 'correct'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                    }`}
                  >
                    {builderStatus === 'correct'
                      ? `✓ ممتاز! ${activeBuilderChallenge.ruleExplanationAr}`
                      : `✕ حاول مرة أخرى! تلميح: ${activeBuilderChallenge.hintAr}`}
                  </div>
                )}
              </div>
            )}

            {grammarSubMode === 'quiz' && (
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                    اختبار الجرامر السريع ({(quizIdx % filteredQuizQuestions.length) + 1} / {filteredQuizQuestions.length})
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-black tabular-nums">
                      النتيجة: {quizScore} ⭐
                    </span>
                    <select
                      value={grammarPracticeTopicFilter}
                      onChange={(e) => {
                        setGrammarPracticeTopicFilter(e.target.value);
                        setQuizIdx(0);
                        setQuizChosen(null);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold border border-slate-200 dark:border-slate-700"
                    >
                      <option value="all">كل القواعد</option>
                      {ENGLISH_GRAMMAR_TOPICS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.titleAr}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => pushTextToBoard(`${activeQuizQuestion.question}\n(${activeQuizQuestion.options.join(' / ')})`, 'سؤال الجرامر')}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>للسبورة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizIdx((i) => (i + 1) % filteredQuizQuestions.length);
                        setQuizChosen(null);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-black"
                    >
                      السؤال التالي
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{activeQuizQuestion.arPrompt}</div>
                  <div className="text-lg font-black text-slate-900 dark:text-white" dir="ltr">
                    {activeQuizQuestion.question}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" dir="ltr">
                  {activeQuizQuestion.options.map((opt, idx) => {
                    const isPicked = quizChosen === idx;
                    const isCorrect = idx === activeQuizQuestion.correctIndex;
                    const cls =
                      quizChosen === null
                        ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-500'
                        : isCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                        : isPicked
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-60';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (quizChosen !== null) return;
                          setQuizChosen(idx);
                          if (isCorrect) {
                            soundEngine.playStar();
                            setQuizScore((s) => s + 1);
                            onAwardStar?.('إجابة صحيحة في اختبار الجرامر');
                          } else {
                            soundEngine.playGentleWrong();
                          }
                        }}
                        className={`p-3.5 rounded-xl border-2 text-sm font-black text-left transition-all ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {quizChosen !== null && (
                  <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs font-extrabold text-sky-900 dark:text-sky-200">
                    {activeQuizQuestion.explanationAr}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 3: CONVERSATIONS & ROLE-PLAY */}
        {/* ===================================================== */}
        {activeTab === 'conversations' && (
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="flex flex-wrap gap-2">
              {CONVERSATION_SCENARIOS.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    stopDialoguePlayback();
                    soundEngine.playClick();
                    setSelectedConvIdx(idx);
                    setDialogueQuizPicked(null);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                    idx === selectedConvIdx
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span>{sc.icon}</span>
                  <span>{sc.titleAr}</span>
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {activeConv.icon} {activeConv.titleAr} —{' '}
                    <span className="text-teal-600" dir="ltr">
                      {activeConv.titleEn}
                    </span>
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">
                    {activeConv.levelAr} · {activeConv.settingEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (activeLineIdx !== null) stopDialoguePlayback();
                      else playLineAt(0, true);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                      activeLineIdx !== null
                        ? 'bg-rose-600 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {activeLineIdx !== null ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{activeLineIdx !== null ? 'إيقاف التشغيل' : 'تشغيل المحادثة كاملة'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowArabicTrans((v) => !v)}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black"
                  >
                    {showArabicTrans ? 'إخفاء الترجمة العربية' : 'إظهار الترجمة العربية'}
                  </button>

                  <button
                    type="button"
                    onClick={() => pushImageToBoard(createConversationStamp(activeConv))}
                    className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال الحوار للسبورة</span>
                  </button>
                </div>
              </div>

              {/* Key Expressions */}
              <div className="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800 space-y-2">
                <div className="text-xs font-black text-teal-800 dark:text-teal-300">
                  تعبيرات ومفاتيح المحادثة (اضغط للاستماع):
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeConv.keyExpressions.map((expr) => (
                    <button
                      key={expr.en}
                      type="button"
                      onClick={() => soundEngine.speakText(expr.en, 'en', speechRate)}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-700 text-xs flex items-center gap-2 hover:border-teal-500 transition-all"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span dir="ltr" className="font-black text-slate-900 dark:text-white">{expr.en}</span>
                      <span className="text-teal-700 dark:text-teal-300 font-semibold">({expr.ar})</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Role-Play Toggle */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-black text-slate-600 dark:text-slate-300">وضع تمثيل الأدوار:</span>
                {(['all', 'A', 'B'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRolePlayRole(r)}
                    className={`px-3 py-1 rounded-lg font-black ${
                      rolePlayRole === r
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {r === 'all'
                      ? 'عرض الطرفين'
                      : r === 'A'
                      ? `دور (${activeConv.lines[0]?.roleAr ?? 'A'})`
                      : `دور (${activeConv.lines[1]?.roleAr ?? 'B'})`}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {activeConv.lines.map((line, idx) => {
                  const isActive = activeLineIdx === idx;
                  const dimmed = rolePlayRole !== 'all' && line.speaker !== rolePlayRole;
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl border transition-all flex flex-wrap items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-500 shadow-sm'
                          : line.speaker === 'A'
                          ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                          : 'bg-blue-50/50 dark:bg-slate-800/40 border-blue-200 dark:border-slate-700'
                      } ${dimmed ? 'opacity-45' : ''}`}
                    >
                      <div className="space-y-1 flex-1 min-w-[200px]" dir="ltr">
                        <div className="text-xs font-black text-teal-700 dark:text-teal-300">
                          {line.roleEn} ({line.roleAr})
                        </div>
                        <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                          {line.text}
                        </div>
                        {showArabicTrans && (
                          <div dir="rtl" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {line.ar}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          stopDialoguePlayback();
                          playLineAt(idx, false);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 text-xs font-black flex items-center gap-1"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>استماع</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Fill-in-the-blank Interactive Dialogue Check */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center gap-2 text-xs font-black text-teal-800 dark:text-teal-300">
                  <HelpCircle className="w-4 h-4" />
                  <span>أكمل الحوار التفاعلي: {activeConv.fillBlank.arHint}</span>
                </div>
                <div dir="ltr" className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {activeConv.fillBlank.promptEn}
                </div>
                <div className="flex flex-wrap gap-2" dir="ltr">
                  {activeConv.fillBlank.options.map((opt, idx) => {
                    const isPicked = dialogueQuizPicked === idx;
                    const isRight = idx === activeConv.fillBlank.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setDialogueQuizPicked(idx);
                          if (isRight) {
                            soundEngine.playStar();
                            soundEngine.speakText(opt, 'en', speechRate);
                            onAwardStar?.(`إكمال حوار ${activeConv.titleAr}`);
                          } else {
                            soundEngine.playGentleWrong();
                          }
                        }}
                        className={`px-3.5 py-2 rounded-xl border-2 text-xs font-black transition-all ${
                          dialogueQuizPicked === null
                            ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                            : isRight
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                            : isPicked
                            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 opacity-60'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {dialogueQuizPicked !== null && (
                  <div className="text-xs font-bold text-teal-800 dark:text-teal-200">
                    {activeConv.fillBlank.explanationAr}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 4: KIDS VOCABULARY + TREASURE MATCH */}
        {/* ===================================================== */}
        {activeTab === 'vocabulary' && (
          <div className="max-w-6xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {KIDS_VOCAB_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedVocabCatId(cat.id);
                      setVocabGamePick(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                      selectedVocabCatId === cat.id
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.titleAr}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setVocabGameActive((v) => !v);
                  setVocabGamePick(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                  vocabGameActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-300'
                }`}
              >
                <Gamepad2 className="w-4 h-4" />
                <span>{vocabGameActive ? 'عرض البطاقات المصورة' : 'لعبة بطاقة الكنز والمطابقة'}</span>
              </button>
            </div>

            {vocabGameActive ? (
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      🏆 بطاقة الكنز المصورة — {activeVocabCat.titleAr}
                    </h3>
                    <p className="text-xs text-slate-500">
                      استمع للكلمة واختر الصورة والمعنى الصحيح لكسب النجوم!
                    </p>
                  </div>
                  <div className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-xs font-black tabular-nums">
                    النقاط: {vocabGameScore} ⭐ | السلسلة: {vocabGameStreak}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div dir="ltr" className="space-y-0.5">
                    <div className="text-2xl font-black text-slate-900 dark:text-white">
                      {vocabGamePuzzle.target.word}
                    </div>
                    <div className="text-xs font-mono text-slate-500">{vocabGamePuzzle.target.phonetic}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => soundEngine.speakText(vocabGamePuzzle.target.word, 'en', speechRate)}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-black flex items-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>اسمع الكلمة</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {vocabGamePuzzle.choices.map((ch) => {
                    const isRight = ch.word === vocabGamePuzzle.target.word;
                    const picked = vocabGamePick === ch.word;
                    return (
                      <button
                        key={ch.word}
                        type="button"
                        onClick={() => {
                          setVocabGamePick(ch.word);
                          if (isRight) {
                            soundEngine.playStar();
                            setVocabGameScore((s) => s + 1);
                            setVocabGameStreak((st) => st + 1);
                            onAwardStar?.(`مطابقة كلمة ${ch.word}`);
                            window.setTimeout(() => {
                              setVocabGamePick(null);
                              setVocabGameStep((s) => s + 1);
                            }, 950);
                          } else {
                            soundEngine.playGentleWrong();
                            setVocabGameStreak(0);
                          }
                        }}
                        className={`p-4 rounded-2xl border-2 text-center space-y-1.5 transition-all ${
                          picked
                            ? isRight
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500'
                              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-500'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                        }`}
                      >
                        {ch.colorHex ? (
                          <div
                            style={{ backgroundColor: ch.colorHex }}
                            className="w-12 h-12 rounded-full mx-auto border border-slate-300"
                          />
                        ) : (
                          <div className="text-4xl">{ch.icon}</div>
                        )}
                        <div className="text-sm font-black text-slate-900 dark:text-white">{ch.ar}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-black text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-amber-600" />
                    <span>وضع بطاقات التسميع والحفظ (Flip Cards):</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {([
                      { id: 'none', label: 'إظهار الوجهين' },
                      { id: 'en', label: 'إخفاء الإنجليزية للتسميع' },
                      { id: 'ar', label: 'إخفاء العربية للتسميع' },
                    ] as const).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setVocabFlipHideMode(m.id);
                          setVocabRevealedWords({});
                        }}
                        className={`px-2.5 py-1 rounded-lg font-black ${
                          vocabFlipHideMode === m.id
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {activeVocabCat.items.map((item) => {
                    const isRevealed = vocabRevealedWords[item.word] ?? false;
                    const hideEn = vocabFlipHideMode === 'en' && !isRevealed;
                    const hideAr = vocabFlipHideMode === 'ar' && !isRevealed;
                    return (
                      <div
                        key={item.word}
                        className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          {item.colorHex ? (
                            <div
                              style={{ backgroundColor: item.colorHex }}
                              className="w-11 h-11 rounded-2xl border border-slate-300 shrink-0"
                            />
                          ) : (
                            <span className="text-4xl">{item.icon}</span>
                          )}
                          <div className="flex items-center gap-1">
                            {vocabFlipHideMode !== 'none' && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  if (!isRevealed) soundEngine.speakText(item.word, 'en', speechRate);
                                  setVocabRevealedWords((prev) => ({
                                    ...prev,
                                    [item.word]: !isRevealed,
                                  }));
                                }}
                                className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-[11px] font-black"
                              >
                                {isRevealed ? 'إخفاء' : 'اكشف'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => soundEngine.speakText(`${item.word}. ${item.example}`, 'en', speechRate)}
                              className="p-1.5 rounded-lg bg-amber-50 dark:bg-slate-800 text-amber-600"
                              title="استمع"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                pushImageToBoard(createKidsVocabCardStamp(item, activeVocabCat.titleAr))
                              }
                              className="p-1.5 rounded-lg bg-blue-50 dark:bg-slate-800 text-blue-600"
                              title="إرسال البطاقة للسبورة"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div dir="ltr">
                          <div className="text-lg font-black text-slate-900 dark:text-white">
                            {hideEn ? '• • • • •' : item.word}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {hideEn ? 'Tap Reveal' : item.phonetic}
                          </div>
                        </div>
                        <div className="text-sm font-black text-amber-700 dark:text-amber-300">
                          {hideAr ? 'اضغط «اكشف» للتأكد' : item.ar}
                        </div>
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300" dir="ltr">
                          {hideEn ? item.exampleAr : item.example}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 5: PARAGRAPH BUILDER */}
        {/* ===================================================== */}
        {activeTab === 'paragraph' && (
          <div className="max-w-5xl mx-auto space-y-4">
            {/* Topic Picker */}
            <div className="flex flex-wrap gap-2">
              {PARAGRAPH_TOPICS.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    handleSelectParaTopic(pt.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                    paraTopicId === pt.id
                      ? 'bg-violet-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span>{pt.icon}</span>
                  <span>{pt.titleAr}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Builder Controls */}
              <div className="lg:col-span-7 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 dark:text-slate-200 mb-1">
                    عنوان البراجراف (Title):
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
                  />
                </div>

                {/* Step 1: Topic Sentence */}
                <div className="space-y-1.5">
                  <div className="text-xs font-black text-violet-700 dark:text-violet-300">
                    ١. الجملة الافتتاحية (Topic Sentence):
                  </div>
                  <div className="flex flex-wrap gap-1.5" dir="ltr">
                    {activeParaTopic.topicStarters.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTopicSentence(st)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          topicSentence === st
                            ? 'bg-violet-600 text-white border-violet-700'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={topicSentence}
                    onChange={(e) => setTopicSentence(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                  />
                </div>

                {/* Step 2: Supporting Short Varied Sentences */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-sky-700 dark:text-sky-300">
                    ٢. الجمل الداعمة القصيرة المتنوعة (اختر، ارتّب، أو أضف بأدوات الربط):
                  </div>
                  <div className="flex flex-wrap gap-1.5" dir="ltr">
                    {activeParaTopic.supportingOptions.map((opt) => {
                      const added = supportSentences.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSupportSentences((prev) =>
                              added ? prev.filter((x) => x !== opt) : [...prev, opt]
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                            added
                              ? 'bg-sky-600 text-white border-sky-700'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {added ? '✓ ' : '+ '}
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {/* Connectors & Helpful Word Bank */}
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                      <span dir="rtl" className="text-[11px] font-black text-slate-600 dark:text-slate-300">
                        أدوات الربط:
                      </span>
                      {PARAGRAPH_CONNECTORS.map((conn) => (
                        <button
                          key={conn.word}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setCustomSupportInput((prev) =>
                              prev.trim().startsWith(conn.word) ? prev : `${conn.word} ${prev.trim()}`.trim() + ' '
                            );
                          }}
                          className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-600 text-[11px] font-black text-sky-700 dark:text-sky-300"
                          title={conn.ar}
                        >
                          {conn.word}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                      <span dir="rtl" className="text-[11px] font-black text-slate-600 dark:text-slate-300">
                        بنك الكلمات:
                      </span>
                      {activeParaTopic.vocabularyHints.map((hintWord) => (
                        <button
                          key={hintWord}
                          type="button"
                          onClick={() => {
                            soundEngine.speakText(hintWord, 'en', speechRate);
                            setCustomSupportInput((prev) => `${prev.trim()} ${hintWord}`.trim());
                          }}
                          className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-bold text-amber-800 dark:text-amber-300"
                        >
                          + {hintWord}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selected sentences with reorder / remove controls */}
                  {supportSentences.length > 0 && (
                    <div className="space-y-1" dir="ltr">
                      {supportSentences.map((s, idx) => (
                        <div
                          key={`${s}-${idx}`}
                          className="px-2.5 py-1.5 rounded-lg bg-sky-50/70 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs font-bold"
                        >
                          <span className="truncate">{idx + 1}. {s}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                setSupportSentences((prev) => {
                                  const next = [...prev];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  return next;
                                })
                              }
                              className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-35"
                              aria-label="Move up"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === supportSentences.length - 1}
                              onClick={() =>
                                setSupportSentences((prev) => {
                                  const next = [...prev];
                                  [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                                  return next;
                                })
                              }
                              className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-35"
                              aria-label="Move down"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSupportSentences((prev) => prev.filter((_, k) => k !== idx))
                              }
                              className="p-1 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-600"
                              aria-label="Remove sentence"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2" dir="ltr">
                    <input
                      type="text"
                      value={customSupportInput}
                      onChange={(e) => setCustomSupportInput(e.target.value)}
                      placeholder="Write a short sentence..."
                      className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!customSupportInput.trim()) return;
                        setSupportSentences((prev) => [...prev, customSupportInput.trim()]);
                        setCustomSupportInput('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-black"
                    >
                      إضافة
                    </button>
                  </div>
                </div>

                {/* Step 3: Closing */}
                <div className="space-y-1.5">
                  <div className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                    ٣. الجملة الختامية (Closing Sentence):
                  </div>
                  <div className="flex flex-wrap gap-1.5" dir="ltr">
                    {activeParaTopic.closingOptions.map((cl) => (
                      <button
                        key={cl}
                        type="button"
                        onClick={() => setClosingSentence(cl)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          closingSentence === cl
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {cl}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={closingSentence}
                    onChange={(e) => setClosingSentence(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Live Paragraph Preview + Auto Checker */}
              <div className="lg:col-span-5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      معاينة البراجراف المكتمل
                    </h4>
                    <span className="text-xs font-bold text-slate-500">
                      {fullParagraphText.split(/\s+/).filter(Boolean).length} كلمة
                    </span>
                  </div>

                  <div dir="ltr" className="p-4 rounded-2xl bg-violet-50/70 dark:bg-slate-800 border border-violet-200 dark:border-slate-700 space-y-2">
                    <div className="text-center font-black text-violet-800 dark:text-violet-300 underline">
                      {customTitle || activeParaTopic.titleEn}
                    </div>
                    <p className="text-sm leading-relaxed font-semibold text-slate-900 dark:text-white">
                      {fullParagraphText}
                    </p>
                  </div>

                  {/* Live Capitalization & Punctuation Check */}
                  <div
                    className={`p-3 rounded-xl text-xs font-bold space-y-1 ${
                      paragraphChecks.length === 0
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 border border-emerald-200'
                        : 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 border border-amber-200'
                    }`}
                  >
                    {paragraphChecks.length === 0 ? (
                      <div>✓ فحص الترقيم والحروف الكبيرة: ممتاز! كل الجمل تبدأ بحرف كبير وتنتهي بنقطة.</div>
                    ) : (
                      <>
                        {paragraphChecks.map((iss, i) => (
                          <div key={i}>• {iss}</div>
                        ))}
                        <button
                          type="button"
                          onClick={handleAutoFixParagraph}
                          className="mt-1 px-3 py-1 rounded-lg bg-amber-600 text-white font-black"
                        >
                          تصحيح تلقائي للحروف والنقاط
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => soundEngine.speakText(fullParagraphText, 'en', speechRate)}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4 text-violet-600" />
                    <span>استماع</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(fullParagraphText).catch(() => {});
                      notifyBoard('تم نسخ البراجراف');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center gap-1.5"
                  >
                    <ClipboardCopy className="w-4 h-4" />
                    <span>نسخ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushImageToBoard(
                        createParagraphStamp(customTitle || activeParaTopic.titleEn, fullParagraphText)
                      )
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال للسبورة</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* TAB 6: INTERACTIVE DICTIONARY */}
        {/* ===================================================== */}
        {activeTab === 'dictionary' && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                  <input
                    type="text"
                    value={dictQuery}
                    onChange={(e) => setDictQuery(e.target.value)}
                    placeholder="ابحث بالإنجليزية أو العربية (مثلاً: school, مدرسة, brave, invent)..."
                    className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  {([
                    { id: 'all', label: 'الكل' },
                    { id: 'noun', label: 'أسماء (Noun)' },
                    { id: 'verb', label: 'أفعال (Verb)' },
                    { id: 'adjective', label: 'صفات (Adj)' },
                  ] as const).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDictPosFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        dictPosFilter === f.id
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5" dir="ltr">
                {suggestedWords.slice(0, 24).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setDictQuery(w);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      dictQuery.toLowerCase() === w.toLowerCase()
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {dictResult && (
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{dictResult.icon}</span>
                    <div dir="ltr">
                      <div className="flex items-center gap-2">
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                          {dictResult.word}
                        </h3>
                        <span className="px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                          {dictResult.pos}
                        </span>
                      </div>
                      <div className="text-sm font-mono text-slate-500">{dictResult.phonetic}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => soundEngine.speakText(dictResult.word, 'en', speechRate)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>نطق الكلمة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => pushImageToBoard(createEnglishDictCardStamp(dictResult))}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      <span>إرسال البطاقة للسبورة</span>
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-slate-800 space-y-1.5">
                  <div className="text-base font-black text-indigo-900 dark:text-indigo-200">
                    المعنى ({dictResult.posAr}): {dictResult.ar}
                  </div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {dictResult.arDetail}
                  </div>
                  {(dictResult.synonyms?.length || dictResult.antonyms?.length) && (
                    <div className="flex flex-wrap gap-3 pt-1 text-xs font-bold" dir="ltr">
                      {dictResult.synonyms?.length ? (
                        <span className="text-emerald-700 dark:text-emerald-300">
                          Synonyms: {dictResult.synonyms.join(', ')}
                        </span>
                      ) : null}
                      {dictResult.antonyms?.length ? (
                        <span className="text-rose-700 dark:text-rose-300">
                          Antonyms: {dictResult.antonyms.join(', ')}
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                    أمثلة توضيحية مترجمة:
                  </div>
                  {dictResult.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white" dir="ltr">
                          {ex.en}
                        </div>
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                          {ex.ar}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => soundEngine.speakText(ex.en, 'en', speechRate)}
                        className="p-1.5 rounded-lg bg-white dark:bg-slate-700 text-indigo-600"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
