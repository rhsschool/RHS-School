export type QuestionSubject = 'math' | 'arabic' | 'english' | 'science' | 'islamic' | 'general';

export interface CustomGameQuestion {
  id: string;
  subject: QuestionSubject;
  categoryTag?: string;
  qAr: string;
  qEn: string;
  options: string[];
  answerIdx: number;
  explainAr?: string;
  explainEn?: string;
  isCustom?: boolean;
}

const STORAGE_KEY = 'rhs_custom_game_questions_v1';

export const SUBJECT_LABELS: Record<QuestionSubject, { ar: string; en: string; badge: string; color: string }> = {
  math: { ar: 'الرياضيات', en: 'Math', badge: '📐', color: '#0EA5E9' },
  arabic: { ar: 'اللغة العربية', en: 'Arabic', badge: '📖', color: '#10B981' },
  english: { ar: 'الإنجليزي', en: 'English', badge: '🔤', color: '#6366F1' },
  science: { ar: 'العلوم', en: 'Science', badge: '🔬', color: '#F59E0B' },
  islamic: { ar: 'الدين والقيم', en: 'Islamic & Values', badge: '🌙', color: '#14B8A6' },
  general: { ar: 'معلومات عامة', en: 'General', badge: '🌍', color: '#EC4899' },
};

export const DEFAULT_GAME_QUESTIONS: CustomGameQuestion[] = [
  {
    id: 'def-m1',
    subject: 'math',
    qAr: 'كم ناتج ضرب: ٧ × ٨ ؟',
    qEn: 'What is 7 × 8?',
    options: ['54', '56', '64', '49'],
    answerIdx: 1,
    explainAr: '٧ × ٨ = ٥٦',
    explainEn: '7 × 8 = 56',
  },
  {
    id: 'def-m2',
    subject: 'math',
    qAr: 'ما الكسر المكافئ للنصف (١/٢)؟',
    qEn: 'Which fraction is equivalent to 1/2?',
    options: ['2/4', '2/3', '3/4', '1/3'],
    answerIdx: 0,
    explainAr: 'بضرب البسط والمقام في ٢ نحصل على ٢/٤.',
    explainEn: 'Multiply numerator & denominator by 2 → 2/4.',
  },
  {
    id: 'def-m3',
    subject: 'math',
    qAr: 'مجموع قياسات زوايا المثلث الداخلية يساوي:',
    qEn: 'The sum of interior angles in a triangle is:',
    options: ['90°', '180°', '270°', '360°'],
    answerIdx: 1,
  },
  {
    id: 'def-m4',
    subject: 'math',
    qAr: 'كم ضلعاً للشكل السداسي المنتظم؟',
    qEn: 'How many sides does a regular hexagon have?',
    options: ['5', '6', '7', '8'],
    answerIdx: 1,
  },
  {
    id: 'def-m5',
    subject: 'math',
    qAr: 'إذا كان مع سارة ٢٥ جنيهاً واشترت كتاباً بـ ١٢ جنيهاً، فكم يتبقى معها؟',
    qEn: 'Sara has 25 pounds and buys a book for 12. How much is left?',
    options: ['11', '12', '13', '15'],
    answerIdx: 2,
  },
  {
    id: 'def-a1',
    subject: 'arabic',
    qAr: 'أي كلمة من الآتي تبدأ بلام شمسية؟',
    qEn: 'Which Arabic word starts with a Sun Lam (لام شمسية)?',
    options: ['القمر', 'الشمس', 'الكتاب', 'البحر'],
    answerIdx: 1,
    explainAr: 'اللام في «الشمس» لا تُنطق والحرف بعدها مشدد.',
    explainEn: 'The Lam in «الشمس» is silent and followed by shadda.',
  },
  {
    id: 'def-a2',
    subject: 'arabic',
    qAr: 'ما جمع كلمة «عالم»؟',
    qEn: 'What is the plural of «عالم» (scientist)?',
    options: ['علماء', 'عالمات', 'أعلام', 'معالم'],
    answerIdx: 0,
  },
  {
    id: 'def-a3',
    subject: 'arabic',
    qAr: 'ما مضاد كلمة «النور»؟',
    qEn: 'What is the antonym of «النور» (light)?',
    options: ['الضياء', 'الظلام', 'الفجر', 'الإشراق'],
    answerIdx: 1,
  },
  {
    id: 'def-a4',
    subject: 'arabic',
    qAr: 'كلمة «يكتبُ» تدل على أي نوع من أنواع الكلمة؟',
    qEn: 'In Arabic grammar, «يكتبُ» is a:',
    options: ['اسم', 'فعل مضارع', 'حرف جر', 'فعل أمر'],
    answerIdx: 1,
  },
  {
    id: 'def-e1',
    subject: 'english',
    qAr: 'اختر الفعل الصحيح: She ___ to school every day.',
    qEn: 'Choose the right verb: She ___ to school every day.',
    options: ['go', 'goes', 'going', 'gone'],
    answerIdx: 1,
  },
  {
    id: 'def-e2',
    subject: 'english',
    qAr: 'ما عكس كلمة "Happy" بالإنجليزية؟',
    qEn: 'What is the opposite of "Happy"?',
    options: ['Glad', 'Fast', 'Sad', 'Kind'],
    answerIdx: 2,
  },
  {
    id: 'def-e3',
    subject: 'english',
    qAr: 'اختر أداة التعريف المناسبة: I ate ___ apple.',
    qEn: 'Choose the correct article: I ate ___ apple.',
    options: ['a', 'an', 'the two', 'are'],
    answerIdx: 1,
  },
  {
    id: 'def-e4',
    subject: 'english',
    qAr: 'ما جمع كلمة "Child" في اللغة الإنجليزية؟',
    qEn: 'What is the plural of "Child"?',
    options: ['Childs', 'Childrens', 'Children', 'Childes'],
    answerIdx: 2,
  },
  {
    id: 'def-s1',
    subject: 'science',
    qAr: 'ما العضو المسؤول عن ضخ الدم إلى جميع أجزاء الجسم؟',
    qEn: 'Which organ pumps blood throughout the human body?',
    options: ['الرئة', 'المعدة', 'القلب', 'الدماغ'],
    answerIdx: 2,
  },
  {
    id: 'def-s2',
    subject: 'science',
    qAr: 'أي كوكب يُعرف باسم الكوكب الأحمر؟',
    qEn: 'Which planet is known as the Red Planet?',
    options: ['الزهرة / Venus', 'المريخ / Mars', 'زحل / Saturn', 'المشتري / Jupiter'],
    answerIdx: 1,
  },
  {
    id: 'def-s3',
    subject: 'science',
    qAr: 'ما الغاز الذي تمتصه النباتات للقيام بعملية البناء الضوئي؟',
    qEn: 'Which gas do plants absorb during photosynthesis?',
    options: ['الأكسجين', 'ثاني أكسيد الكربون', 'النيتروجين', 'الهيليوم'],
    answerIdx: 1,
  },
  {
    id: 'def-s4',
    subject: 'science',
    qAr: 'عند تسخين الماء إلى ١٠٠° مئوية فإنه يتحول إلى:',
    qEn: 'When water is heated to 100°C, it changes into:',
    options: ['ثلج', 'بخار ماء', 'زجاج', 'ملح'],
    answerIdx: 1,
  },
  {
    id: 'def-i1',
    subject: 'islamic',
    qAr: 'كم عدد أركان الإسلام؟',
    qEn: 'How many pillars of Islam are there?',
    options: ['٣ أركان', '٤ أركان', '٥ أركان', '٦ أركان'],
    answerIdx: 2,
  },
  {
    id: 'def-i2',
    subject: 'islamic',
    qAr: 'ما هي السورة التي تُعرف بقلب القرآن الكريم؟',
    qEn: 'Which Surah is often called the heart of the Quran?',
    options: ['سورة الإخلاص', 'سورة يس', 'سورة الفلق', 'سورة الكوثر'],
    answerIdx: 1,
  },
  {
    id: 'def-i3',
    subject: 'islamic',
    qAr: 'ما الدعاء المستحب قبل البدء بالمذاكرة أو أي عمل نافع؟',
    qEn: 'What phrase is recommended before beginning study?',
    options: ['بسم الله ورب اشرح لي صدري', 'الحمد لله بعد الطعام', 'دعاء السفر', 'دعاء النوم'],
    answerIdx: 0,
  },
  {
    id: 'def-g1',
    subject: 'general',
    qAr: 'كم يوماً في السنة الميلادية البسيطة؟',
    qEn: 'How many days are in a standard year?',
    options: ['360', '365', '366', '354'],
    answerIdx: 1,
  },
  {
    id: 'def-g2',
    subject: 'general',
    qAr: 'ما اسم عاصمة جمهورية مصر العربية؟',
    qEn: 'What is the capital city of Egypt?',
    options: ['الإسكندرية', 'القاهرة', 'أسوان', 'الأقصر'],
    answerIdx: 1,
  },
];

export function loadGameQuestions(): CustomGameQuestion[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_QUESTIONS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_GAME_QUESTIONS;
    return parsed.filter(
      (q): q is CustomGameQuestion =>
        q &&
        typeof q.id === 'string' &&
        typeof q.qAr === 'string' &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        typeof q.answerIdx === 'number'
    );
  } catch {
    return DEFAULT_GAME_QUESTIONS;
  }
}

export function saveGameQuestions(questions: CustomGameQuestion[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
  } catch {
    // Ignore quota issues
  }
}

/**
 * Parses lines of the format:
 *   Question text | Option A | Option B | Option C | Option D | 2
 * (last number is 1-based index of the correct option; defaults to 1 if omitted)
 */
export function parseBulkQuestionsText(
  rawText: string,
  subject: QuestionSubject = 'general'
): CustomGameQuestion[] {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const created: CustomGameQuestion[] = [];

  lines.forEach((line, idx) => {
    const parts = line
      .split(/[|،;]/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length < 3) return;
    const prompt = parts[0];
    let ansNum = 1;
    let rawOpts = parts.slice(1);
    const last = rawOpts[rawOpts.length - 1];
    if (/^[1-4١-٤]$/.test(last)) {
      const easternMap: Record<string, number> = { '١': 1, '٢': 2, '٣': 3, '٤': 4 };
      ansNum = easternMap[last] ?? Number(last);
      rawOpts = rawOpts.slice(0, -1);
    }
    const cleanOpts = rawOpts.slice(0, 4);
    while (cleanOpts.length < 2) cleanOpts.push('---');
    const safeIdx = Math.max(0, Math.min(cleanOpts.length - 1, ansNum - 1));
    created.push({
      id: `bulk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      subject,
      qAr: prompt,
      qEn: prompt,
      options: cleanOpts,
      answerIdx: safeIdx,
      isCustom: true,
    });
  });

  return created;
}

/**
 * Smart multi-format parser tailored for teachers pasting custom lists:
 * Supports:
 * 1) "Question | Correct Answer | Wrong 1 | Wrong 2 | Wrong 3"
 * 2) "Question | Opt 1 | Opt 2 | Opt 3 | Opt 4 | 2" (explicit 1-based answer index)
 * 3) "Question | Correct Answer" (auto-creates distractors from other answers in the batch)
 * 4) Tab-separated or semicolon-separated lines
 */
export function parseSmartQuestionsInput(
  rawText: string,
  subject: QuestionSubject = 'general',
  categoryTag?: string,
  existingPool: CustomGameQuestion[] = []
): CustomGameQuestion[] {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const parsedRaw: Array<{
    prompt: string;
    opts: string[];
    ansIdx: number;
    twoPartOnly: boolean;
  }> = [];

  for (const line of lines) {
    const cleanLine = line.replace(/^\d+[\).\-\s]+/, '').trim();
    if (!cleanLine) continue;
    const sepRegex = cleanLine.includes('|')
      ? /\|/
      : cleanLine.includes('\t')
      ? /\t/
      : cleanLine.includes('؛')
      ? /؛/
      : cleanLine.includes(';')
      ? /;/
      : /[،]/;

    const parts = cleanLine
      .split(sepRegex)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length < 2) continue;
    const prompt = parts[0];
    let rawOpts = parts.slice(1);
    let ansIdx = 0;

    if (rawOpts.length >= 3) {
      const last = rawOpts[rawOpts.length - 1];
      if (/^[1-4١-٤]$/.test(last)) {
        const easternMap: Record<string, number> = { '١': 1, '٢': 2, '٣': 3, '٤': 4 };
        const ansNum = easternMap[last] ?? Number(last);
        rawOpts = rawOpts.slice(0, -1);
        ansIdx = Math.max(0, Math.min(rawOpts.length - 1, ansNum - 1));
      }
    }

    parsedRaw.push({
      prompt,
      opts: rawOpts.slice(0, 4),
      ansIdx,
      twoPartOnly: rawOpts.length === 1,
    });
  }

  const answerCorpus = [
    ...parsedRaw.map((p) => p.opts[p.ansIdx]).filter(Boolean),
    ...existingPool.map((q) => q.options[q.answerIdx]).filter(Boolean),
  ];

  const now = Date.now();
  return parsedRaw.map((item, idx) => {
    const correctAns = item.opts[item.ansIdx] || item.opts[0];
    let finalOpts = [...item.opts];

    if (item.twoPartOnly || finalOpts.length < 2) {
      const distractors = answerCorpus.filter((a) => a && a !== correctAns);
      const uniqueDistractors: string[] = [];
      for (const d of distractors) {
        if (!uniqueDistractors.includes(d) && uniqueDistractors.length < 3) {
          uniqueDistractors.push(d);
        }
      }
      const numeric = Number(correctAns);
      if (!Number.isNaN(numeric) && Number.isFinite(numeric)) {
        const offsets = [1, -1, 2, 3, -2, 10];
        for (const off of offsets) {
          if (uniqueDistractors.length >= 3) break;
          const cand = String(numeric + off);
          if (cand !== correctAns && !uniqueDistractors.includes(cand)) {
            uniqueDistractors.push(cand);
          }
        }
      }
      const genericFallbacks = ['غير ذلك', 'خيار بديل', 'ليس أياً مما سبق', 'Other'];
      for (const fb of genericFallbacks) {
        if (uniqueDistractors.length >= 2) break;
        if (fb !== correctAns && !uniqueDistractors.includes(fb)) {
          uniqueDistractors.push(fb);
        }
      }
      finalOpts = [correctAns, ...uniqueDistractors.slice(0, 3)];
    }

    const cleanCorrect = finalOpts[item.ansIdx] ?? correctAns;
    const rotated = rotateDeterministic(finalOpts, idx);
    const newAnsIdx = Math.max(0, rotated.indexOf(cleanCorrect));

    return {
      id: `q100-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      subject,
      categoryTag: categoryTag?.trim() || undefined,
      qAr: item.prompt,
      qEn: item.prompt,
      options: rotated,
      answerIdx: newAnsIdx,
      isCustom: true,
    };
  });
}

function rotateDeterministic<T>(arr: T[], seed: number): T[] {
  if (arr.length <= 1) return arr;
  const shift = seed % arr.length;
  return [...arr.slice(shift), ...arr.slice(0, shift)];
}

export function getQuestionPrompt(q: CustomGameQuestion, language: 'ar' | 'en'): string {
  return language === 'ar' ? q.qAr || q.qEn : q.qEn || q.qAr;
}

export function getCorrectAnswerText(q: CustomGameQuestion): string {
  return q.options[q.answerIdx] ?? q.options[0] ?? '';
}

export function getDistractors(q: CustomGameQuestion): string[] {
  return q.options.filter((_, idx) => idx !== q.answerIdx);
}

export function getShuffledOptions(
  q: CustomGameQuestion,
  seedOffset = 0
): { options: string[]; correctIdx: number } {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answerIdx }));
  const n = indexed.length;
  const out = [...indexed];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.abs((seedOffset * 31 + i * 17 + q.id.charCodeAt(0)) % (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return {
    options: out.map((o) => o.text),
    correctIdx: Math.max(0, out.findIndex((o) => o.isCorrect)),
  };
}

export function buildSpellingTokens(answerText: string): {
  targetTokens: string[];
  poolTokens: Array<{ id: string; char: string; isDecoy: boolean }>;
} {
  const clean = answerText.trim().replace(/\s+/g, '');
  const chars = Array.from(clean).slice(0, 10);
  const isArabic = /[\u0600-\u06FF]/.test(clean);
  const decoyAlphabet = isArabic
    ? ['أ', 'ب', 'ت', 'س', 'م', 'ن', 'ر', 'ل', 'ق', 'ك']
    : /^[0-9]+$/.test(clean)
    ? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
    : ['A', 'E', 'R', 'S', 'T', 'L', 'N', 'O', 'M', 'P'];

  const decoys = decoyAlphabet.filter((c) => !chars.includes(c)).slice(0, 3);
  const raw = [
    ...chars.map((char, i) => ({ id: `t-${i}-${char}`, char, isDecoy: false })),
    ...decoys.map((char, i) => ({ id: `d-${i}-${char}`, char, isDecoy: true })),
  ];
  for (let i = raw.length - 1; i > 0; i--) {
    const j = (i * 7 + clean.length * 3) % (i + 1);
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }
  return { targetTokens: chars, poolTokens: raw };
}

export interface SavedQuestionBank {
  id: string;
  name: string;
  subject: QuestionSubject;
  createdAt: number;
  questions: CustomGameQuestion[];
}

const SAVED_BANKS_KEY = 'rhs_saved_question_banks_v1';
const QBANK_IDB_NAME = 'rhs_school_qbank_db';
const QBANK_IDB_STORE = 'banks';

function openQBankDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(QBANK_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(QBANK_IDB_STORE)) {
        db.createObjectStore(QBANK_IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open QBank IndexedDB'));
  });
}

export async function saveActiveQuestionsOffline(questions: CustomGameQuestion[]): Promise<void> {
  saveGameQuestions(questions);
  try {
    const db = await openQBankDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(QBANK_IDB_STORE, 'readwrite');
      tx.objectStore(QBANK_IDB_STORE).put(questions, 'active_questions');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // localStorage copy already written
  }
}

export async function loadActiveQuestionsOffline(): Promise<CustomGameQuestion[] | null> {
  try {
    const db = await openQBankDb();
    const res = await new Promise<CustomGameQuestion[] | null>((resolve, reject) => {
      const tx = db.transaction(QBANK_IDB_STORE, 'readonly');
      const req = tx.objectStore(QBANK_IDB_STORE).get('active_questions');
      req.onsuccess = () => {
        db.close();
        resolve(Array.isArray(req.result) && req.result.length > 0 ? req.result : null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
    if (res) return res;
  } catch {
    // fallback below
  }
  return null;
}

export function loadSavedQuestionBanksSync(): SavedQuestionBank[] {
  try {
    const raw = window.localStorage.getItem(SAVED_BANKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is SavedQuestionBank =>
        Boolean(b && typeof b.id === 'string' && typeof b.name === 'string' && Array.isArray(b.questions))
    );
  } catch {
    return [];
  }
}

export async function persistSavedQuestionBanks(banks: SavedQuestionBank[]): Promise<void> {
  try {
    window.localStorage.setItem(SAVED_BANKS_KEY, JSON.stringify(banks));
  } catch {
    // ignore quota limits
  }
  try {
    const db = await openQBankDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(QBANK_IDB_STORE, 'readwrite');
      tx.objectStore(QBANK_IDB_STORE).put(banks, 'saved_banks');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // localStorage fallback preserved
  }
}

export async function loadSavedQuestionBanksAsync(): Promise<SavedQuestionBank[]> {
  try {
    const db = await openQBankDb();
    const res = await new Promise<SavedQuestionBank[] | null>((resolve, reject) => {
      const tx = db.transaction(QBANK_IDB_STORE, 'readonly');
      const req = tx.objectStore(QBANK_IDB_STORE).get('saved_banks');
      req.onsuccess = () => {
        db.close();
        resolve(Array.isArray(req.result) ? req.result : null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
    if (res && res.length > 0) return res;
  } catch {
    // fallback to localStorage
  }
  return loadSavedQuestionBanksSync();
}

export function normalizeImportedQuestions(
  items: Array<Partial<CustomGameQuestion> & { q?: string; question?: string; answer?: string; options?: string[] }>,
  defaultSubject: QuestionSubject = 'general',
  categoryTag?: string
): CustomGameQuestion[] {
  const now = Date.now();
  const out: CustomGameQuestion[] = [];
  items.forEach((raw, idx) => {
    const qAr = String(raw.qAr || raw.q || raw.question || raw.qEn || '').trim();
    const qEn = String(raw.qEn || raw.q || raw.question || raw.qAr || '').trim();
    if (!qAr && !qEn) return;
    let options = Array.isArray(raw.options)
      ? raw.options.map((o) => String(o || '').trim()).filter(Boolean)
      : [];
    if (options.length === 0 && raw.answer) {
      options = [String(raw.answer).trim(), 'خيار 2', 'خيار 3'];
    }
    if (options.length < 2) return;
    const ansIdx =
      typeof raw.answerIdx === 'number' && raw.answerIdx >= 0 && raw.answerIdx < options.length
        ? raw.answerIdx
        : 0;
    out.push({
      id: `imp-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      subject: raw.subject || defaultSubject,
      categoryTag: raw.categoryTag || categoryTag || undefined,
      qAr: qAr || qEn,
      qEn: qEn || qAr,
      options: options.slice(0, 4),
      answerIdx: Math.min(ansIdx, Math.min(options.length, 4) - 1),
      explainAr: raw.explainAr ? String(raw.explainAr) : undefined,
      explainEn: raw.explainEn ? String(raw.explainEn) : undefined,
      isCustom: true,
    });
  });
  return out;
}

/**
 * Intelligent unstructured-text parser for WhatsApp messages, Word docs, PDFs, or pasted quizzes.
 * Handles:
 * - Structured pipe/tab/semicolon lines (`Q | Ans | Wrong1 | Wrong2`)
 * - Multi-line blocks with `س:` / `س1:` / `1)` / `Q:` + options `أ)` `ب)` `A)` `B)` `-` + `الإجابة:` / `Answer:` / `*` / `✓`
 * - Inline Q&A (`س: ... ج: ...` or `Question? Answer`)
 */
export function parseUnstructuredQuestionsText(
  rawText: string,
  subject: QuestionSubject = 'general',
  categoryTag?: string,
  existingPool: CustomGameQuestion[] = []
): CustomGameQuestion[] {
  const clean = rawText.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];

  // Try structured line-by-line parser first if majority of non-empty lines contain delimiters
  const rawLines = clean.split('\n').map((l) => l.trim()).filter(Boolean);
  const delimitedCount = rawLines.filter((l) => /[|\t؛]/.test(l)).length;
  if (delimitedCount >= Math.max(1, Math.floor(rawLines.length * 0.55))) {
    const structured = parseSmartQuestionsInput(clean, subject, categoryTag, existingPool);
    if (structured.length > 0) return structured;
  }

  // Parse multi-line Q&A blocks (WhatsApp / Word / Exam style)
  interface DraftBlock {
    prompt: string;
    options: Array<{ text: string; isMarkedCorrect: boolean }>;
    explicitAnswer?: string;
    explicitLetter?: string;
  }

  const blocks: DraftBlock[] = [];
  let cur: DraftBlock | null = null;

  const optionPrefixRe = /^(?:[\(\[]?([A-Da-dأبجدهـ1-4١-٤])[\)\.\-\:]\s+|[-•*▪]\s+)/;
  const answerLineRe = /^(?:الإجابة(?:\s+الصحيحة)?|الجواب|الحل|الاجابة|Answer|Ans|Correct(?:\s+Answer)?)\s*[:\-–=]\s*(.+)$/i;
  const qHeaderRe = /^(?:(?:سؤال|س|Q|Question)\s*\d*[:.\-\)]*\s*|\d+\s*[\).\-\:]\s+)(.+)$/i;

  const commitCur = () => {
    if (!cur) return;
    if (cur.prompt.trim()) {
      blocks.push(cur);
    }
    cur = null;
  };

  for (const line of rawLines) {
    // Check explicit answer line first
    const ansMatch = line.match(answerLineRe);
    if (ansMatch && cur) {
      const val = ansMatch[1].trim();
      const letterMatch = val.match(/^[\(\[]?([A-Da-dأبجدهـ1-4١-٤])[\)\.\s]?$/);
      if (letterMatch) {
        cur.explicitLetter = letterMatch[1].toUpperCase();
      } else {
        cur.explicitAnswer = val.replace(/[✓✔*]/g, '').trim();
      }
      continue;
    }

    // Check inline Q + Ans with `?` or `؟` followed by text or `ج:`
    const inlineQaMatch = line.match(/^(.+?[؟?])\s*(?:ج\s*[:\-]|A\s*[:\-]|الإجابة\s*[:\-])\s*(.+)$/i);
    if (inlineQaMatch) {
      commitCur();
      blocks.push({
        prompt: inlineQaMatch[1].replace(qHeaderRe, '$1').trim(),
        options: [],
        explicitAnswer: inlineQaMatch[2].trim(),
      });
      continue;
    }

    // Check option line
    const optMatch = line.match(optionPrefixRe);
    if (optMatch && cur) {
      const isMarked = /[✓✔★]|\*\s*$|\(صح\)|\(correct\)/i.test(line);
      const optText = line
        .replace(optionPrefixRe, '')
        .replace(/[✓✔★]|\(صح\)|\(correct\)|\*/gi, '')
        .trim();
      if (optText) {
        cur.options.push({ text: optText, isMarkedCorrect: isMarked });
      }
      continue;
    }

    // Check new question header
    const qMatch = line.match(qHeaderRe);
    if (qMatch) {
      commitCur();
      cur = {
        prompt: qMatch[1].trim(),
        options: [],
      };
      continue;
    }

    // Plain line ending in question mark or dash blank starts a new block
    if (!cur || cur.options.length > 0 || cur.explicitAnswer || cur.explicitLetter) {
      commitCur();
      // Check if plain line has "Question : Answer" or "Question - Answer"
      const splitColon = line.split(/\s*(?:[:：]|=>|->|—)\s*/);
      if (splitColon.length === 2 && splitColon[0].length > 3 && splitColon[1].length >= 1) {
        blocks.push({
          prompt: splitColon[0].trim(),
          options: [],
          explicitAnswer: splitColon[1].trim(),
        });
      } else {
        cur = { prompt: line, options: [] };
      }
    } else {
      cur.prompt = `${cur.prompt} ${line}`.trim();
    }
  }
  commitCur();

  const letterToIdx = (letter?: string): number => {
    if (!letter) return -1;
    const map: Record<string, number> = {
      A: 0, 'أ': 0, 'ا': 0, '1': 0, '١': 0,
      B: 1, 'ب': 1, '2': 1, '٢': 1,
      C: 2, 'ج': 2, '3': 2, '٣': 2,
      D: 3, 'د': 3, 'ه': 3, '4': 3, '٤': 3,
    };
    return map[letter] ?? -1;
  };

  const answerCorpus = [
    ...blocks.map((b) => b.explicitAnswer).filter((x): x is string => Boolean(x)),
    ...existingPool.map((q) => q.options[q.answerIdx]).filter(Boolean),
  ];

  const now = Date.now();
  const result: CustomGameQuestion[] = [];

  blocks.forEach((b, idx) => {
    let opts = b.options.map((o) => o.text).filter(Boolean).slice(0, 4);
    let ansIdx = b.options.findIndex((o) => o.isMarkedCorrect);

    if (ansIdx < 0 && b.explicitLetter) {
      const li = letterToIdx(b.explicitLetter);
      if (li >= 0 && li < opts.length) ansIdx = li;
    }

    if (ansIdx < 0 && b.explicitAnswer && opts.length > 0) {
      const targetLower = b.explicitAnswer.toLowerCase();
      ansIdx = opts.findIndex(
        (o) => o.toLowerCase() === targetLower || o.toLowerCase().includes(targetLower)
      );
      if (ansIdx < 0) {
        opts = [b.explicitAnswer, ...opts].slice(0, 4);
        ansIdx = 0;
      }
    }

    // If question is True/False phrased without explicit options
    if (opts.length === 0 && b.explicitAnswer && /^(صح|خطأ|صواب|true|false)$/i.test(b.explicitAnswer)) {
      const isArabicTf = /[\u0600-\u06FF]/.test(b.prompt + b.explicitAnswer);
      const isTrue = /^(صح|صواب|true)$/i.test(b.explicitAnswer);
      opts = isArabicTf ? ['صح', 'خطأ'] : ['True', 'False'];
      ansIdx = isTrue ? 0 : 1;
    }

    // If Q&A without distractors, synthesize plausible distractors from corpus/numbers
    if (opts.length < 2) {
      const correctAns = b.explicitAnswer || opts[0];
      if (!correctAns) return;
      const distractors: string[] = [];
      for (const cand of answerCorpus) {
        if (cand !== correctAns && !distractors.includes(cand) && distractors.length < 3) {
          distractors.push(cand);
        }
      }
      const num = Number(correctAns);
      if (!Number.isNaN(num) && Number.isFinite(num)) {
        for (const delta of [1, -1, 2, -2, 5, 10]) {
          if (distractors.length >= 3) break;
          const v = String(num + delta);
          if (v !== correctAns && !distractors.includes(v)) distractors.push(v);
        }
      }
      const fallbacks = /[\u0600-\u06FF]/.test(b.prompt)
        ? ['خيار بديل ١', 'خيار بديل ٢', 'غير ذلك']
        : ['Option B', 'Option C', 'None of the above'];
      for (const fb of fallbacks) {
        if (distractors.length >= 3) break;
        if (fb !== correctAns && !distractors.includes(fb)) distractors.push(fb);
      }
      const combined = [correctAns, ...distractors.slice(0, 3)];
      const rotated = rotateDeterministic(combined, idx);
      opts = rotated;
      ansIdx = Math.max(0, rotated.indexOf(correctAns));
    }

    if (ansIdx < 0) ansIdx = 0;

    result.push({
      id: `smart-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      subject,
      categoryTag: categoryTag?.trim() || undefined,
      qAr: b.prompt,
      qEn: b.prompt,
      options: opts,
      answerIdx: Math.max(0, Math.min(opts.length - 1, ansIdx)),
      isCustom: true,
    });
  });

  return result;
}

