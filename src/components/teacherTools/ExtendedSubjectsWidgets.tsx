import React, { useEffect, useMemo, useState } from 'react';
import { formatNum } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { SubjectWidgetCommonProps } from './LanguagesAndHumanitiesWidgets';

/* ============================================================================
 * SUBJECT 2: LITERACY (القرائية والتأسيس اللغوي)
 * ==========================================================================*/

export const LiteracyMaddBoardWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [letter, setLetter] = useState('ب');
  const [mode, setMode] = useState<'fatha' | 'damma' | 'kasra' | 'maddA' | 'maddW' | 'maddY' | 'sukun' | 'shadda'>('maddA');

  const LETTERS = ['أ', 'ب', 'ت', 'ج', 'د', 'ر', 'س', 'ص', 'ط', 'ع', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي'];
  const forms: Record<typeof mode, { label: string; ex: string }> = {
    fatha: { label: 'فتحة قصيرة (ـَ)', ex: `${letter}َ` },
    damma: { label: 'ضمة قصيرة (ـُ)', ex: `${letter}ُ` },
    kasra: { label: 'كسرة قصيرة (ـِ)', ex: `${letter}ِ` },
    maddA: { label: 'مد بالألف (ا)', ex: `${letter}َا` },
    maddW: { label: 'مد بالواو (و)', ex: `${letter}ُو` },
    maddY: { label: 'مد بالياء (ي)', ex: `${letter}ِي` },
    sukun: { label: 'سكون (ـْ)', ex: `أَ${letter}ْ` },
    shadda: { label: 'شدة (ـّ)', ex: `أَ${letter}َّ` },
  };

  const current = forms[mode].ex;

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 dark:from-slate-800 dark:to-emerald-950/50 border-2 border-emerald-300 dark:border-emerald-700 flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-black text-emerald-700 dark:text-emerald-300">{forms[mode].label}</div>
          <div className="text-5xl font-black text-slate-900 dark:text-white mt-1 [font-family:'Amiri','Cairo',serif]">
            {current}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <button type="button" onClick={() => soundEngine.speakText(current, 'ar')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
            🔊 {isAr ? 'نطق' : 'Speak'}
          </button>
          {onInsertText && (
            <button type="button" onClick={() => { soundEngine.playCheck(); onInsertText(current); }} className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold">
              + {isAr ? 'للسبورة' : 'Board'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {(Object.keys(forms) as Array<keyof typeof forms>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode(k);
            }}
            className={`py-1.5 px-1 rounded-xl text-[11px] font-extrabold border ${
              mode === k ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {forms[k].label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1">
        {LETTERS.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLetter(ch);
            }}
            className={`w-8 h-8 rounded-xl border text-sm font-black ${
              letter === ch ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
};

const SIMILAR_GROUPS = [
  { id: 'baa', title: 'ب / ت / ث / ن / ي', items: [{ ch: 'ب', dots: 'نقطة واحدة أسفل الحرف' }, { ch: 'ت', dots: 'نقطتان أعلى الحرف' }, { ch: 'ث', dots: 'ثلاث نقاط أعلى الحرف' }, { ch: 'ن', dots: 'نقطة واحدة داخل الطبق' }, { ch: 'ي', dots: 'نقطتان أسفل الحرف' }] },
  { id: 'jeem', title: 'ج / ح / خ', items: [{ ch: 'ج', dots: 'نقطة في البطن' }, { ch: 'ح', dots: 'بدون نقاط' }, { ch: 'خ', dots: 'نقطة فوق الرأس' }] },
  { id: 'dal', title: 'د / ذ · ر / ز', items: [{ ch: 'د', dots: 'بدون نقطة' }, { ch: 'ذ', dots: 'نقطة أعلى الحرف' }, { ch: 'ر', dots: 'بدون نقطة (منزلق)' }, { ch: 'ز', dots: 'نقطة أعلى الحرف' }] },
  { id: 'seen', title: 'س / ش · ص / ض', items: [{ ch: 'س', dots: 'ثلاث أسنان بدون نقاط' }, { ch: 'ش', dots: 'ثلاث نقاط أعلى الأسنان' }, { ch: 'ص', dots: 'بدون نقطة' }, { ch: 'ض', dots: 'نقطة واحدة أعلى الحرف' }] },
  { id: 'taa', title: 'ط / ظ · ع / غ · ف / ق', items: [{ ch: 'ط', dots: 'بدون نقطة' }, { ch: 'ظ', dots: 'نقطة واحدة' }, { ch: 'ع', dots: 'بدون نقطة' }, { ch: 'غ', dots: 'نقطة أعلى' }, { ch: 'ف', dots: 'نقطة واحدة' }, { ch: 'ق', dots: 'نقطتان' }] },
];

export const LiteracySimilarLettersWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [groupIdx, setGroupIdx] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const grp = SIMILAR_GROUPS[groupIdx];
  const sel = grp.items[activeIdx] || grp.items[0];

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap gap-1.5">
        {SIMILAR_GROUPS.map((g, i) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setGroupIdx(i);
              setActiveIdx(0);
            }}
            className={`px-2.5 py-1 rounded-xl text-xs font-black border ${
              groupIdx === i ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {g.title}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {grp.items.map((it, idx) => (
          <button
            key={it.ch}
            type="button"
            onClick={() => {
              setActiveIdx(idx);
              soundEngine.speakText(it.ch, 'ar');
            }}
            className={`w-16 h-16 rounded-2xl border-2 text-4xl font-black transition-all ${
              activeIdx === idx
                ? 'bg-amber-400 text-slate-950 border-amber-600 scale-110 shadow-md'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {it.ch}
          </button>
        ))}
      </div>

      <div className="p-3 rounded-2xl bg-amber-50 dark:bg-slate-800 border border-amber-300 dark:border-amber-700 flex items-center justify-between gap-2">
        <div className="text-xs font-black">
          <span className="text-2xl ml-2 text-amber-700 dark:text-amber-300">{sel.ch}</span>
          {sel.dots}
        </div>
        {onInsertText && (
          <button type="button" onClick={() => onInsertText(`${sel.ch} — ${sel.dots}`)} className="px-2.5 py-1 rounded-xl bg-sky-600 text-white text-xs font-bold">
            + {isAr ? 'للسبورة' : 'Board'}
          </button>
        )}
      </div>
    </div>
  );
};

export const LiteracySightWordsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [words, setWords] = useState(['هذا', 'هذه', 'أنا', 'نحن', 'في', 'على', 'إلى', 'مِن', 'كانَ', 'سوف', 'الذي', 'التي']);
  const [idx, setIdx] = useState(0);
  const [custom, setCustom] = useState('');

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-950/60 border-2 border-sky-300 dark:border-sky-700 text-center space-y-2">
        <div className="text-[11px] font-bold text-sky-600 dark:text-sky-400">{isAr ? 'بطاقة الكلمة البصرية' : 'Sight Word Card'}</div>
        <div className="text-5xl font-black text-indigo-700 dark:text-indigo-300">{words[idx]}</div>
        <div className="flex justify-center gap-2 pt-2">
          <button type="button" onClick={() => soundEngine.speakText(words[idx], 'ar')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">🔊 {isAr ? 'استماع' : 'Listen'}</button>
          <button type="button" onClick={() => { soundEngine.playClick(); setIdx((i) => (i + 1) % words.length); }} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">{isAr ? 'التالية ➔' : 'Next ➔'}</button>
          {onInsertText && <button type="button" onClick={() => onInsertText(words[idx])} className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold">+ {isAr ? 'للسبورة' : 'Board'}</button>}
        </div>
      </div>

      <div className="flex gap-1.5">
        <input type="text" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder={isAr ? 'أضف كلمة بصرية جديدة...' : 'Add sight word...'} className="flex-1 px-2.5 py-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold" />
        <button type="button" onClick={() => { if (!custom.trim()) return; setWords((w) => [...w, custom.trim()]); setIdx(words.length); setCustom(''); }} className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold">+</button>
      </div>
    </div>
  );
};

/* ============================================================================
 * SUBJECT 3 & 4 EXTRAS: ARABIC RHETORIC + ENGLISH VOCABULARY
 * ==========================================================================*/

export const ArabicRhetoricWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [selected, setSelected] = useState<'tashbih' | 'istiara' | 'kinaya' | 'tibaq'>('tashbih');
  const devices = {
    tashbih: { title: 'التشبيه', ex: 'الجندي كالأسد في الشجاعة', parts: 'المشبه: الجندي · أداة التشبيه: الكاف · المشبه به: الأسد · وجه الشبه: الشجاعة' },
    istiara: { title: 'الاستعارة', ex: 'تبكي السماءُ على فراقِ الصالحين', parts: 'استعارة مكنية: شبّه السماء بإنسان يبكي وحُذف المشبه به مع قرينة (تبكي)' },
    kinaya: { title: 'الكناية', ex: 'فلانٌ كثيرُ الرمادِ', parts: 'كناية عن صفة وهي الكرم والجود' },
    tibaq: { title: 'الطباق والجناس', ex: '﴿ وتَحسَبُهم أيقاظاً وهُم رُقود ﴾', parts: 'طباق إيجاب بين (أيقاظاً) و(رقود) يوضح المعنى ويؤكده' },
  };
  const d = devices[selected];

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {(Object.keys(devices) as Array<keyof typeof devices>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelected(k);
            }}
            className={`py-1.5 rounded-xl text-xs font-extrabold border ${
              selected === k ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {devices[k].title}
          </button>
        ))}
      </div>

      <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-slate-800 border-2 border-emerald-300 dark:border-emerald-700 space-y-2">
        <div className="text-base font-black text-emerald-800 dark:text-emerald-300">{d.ex}</div>
        <div className="text-xs font-bold text-slate-600 dark:text-slate-300">{d.parts}</div>
      </div>

      {onInsertText && (
        <button type="button" onClick={() => onInsertText(`${d.title}: ${d.ex}\n${d.parts}`)} className="w-full py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold">
          + {isAr ? 'إدراج المثال للسبورة' : 'Insert to Board'}
        </button>
      )}
    </div>
  );
};

export const EnglishVocabCardsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const deck = [
    { word: 'Happy', ar: 'سعيد', syn: 'Glad / Joyful', ant: 'Sad', ex: 'She feels happy today.' },
    { word: 'Brave', ar: 'شجاع', syn: 'Courageous / Bold', ant: 'Cowardly', ex: 'The brave firefighter helped.' },
    { word: 'Fast', ar: 'سريع', syn: 'Quick / Rapid', ant: 'Slow', ex: 'A cheetah is very fast.' },
    { word: 'Bright', ar: 'مشرق / ذكي', syn: 'Shining / Clever', ant: 'Dark / Dim', ex: 'The sun is bright.' },
  ];
  const [idx, setIdx] = useState(0);
  const c = deck[idx];

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-3.5 rounded-2xl bg-sky-50/80 dark:bg-slate-800 border-2 border-sky-300 dark:border-sky-700 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-black text-sky-700 dark:text-sky-300">{c.word}</div>
            <div className="text-xs font-bold text-slate-500">{c.ar}</div>
          </div>
          <button type="button" onClick={() => soundEngine.speakText(`${c.word}. ${c.ex}`, 'en')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
            🔊 Speak
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 rounded-xl bg-emerald-100/80 dark:bg-emerald-950/40 font-bold"><strong>Synonym:</strong> {c.syn}</div>
          <div className="p-2 rounded-xl bg-rose-100/80 dark:bg-rose-950/40 font-bold"><strong>Antonym:</strong> {c.ant}</div>
        </div>
        <div className="text-xs italic text-slate-600 dark:text-slate-300">“{c.ex}”</div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => { soundEngine.playClick(); setIdx((i) => (i + 1) % deck.length); }} className="flex-1 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">
          {isAr ? 'البطاقة التالية ➔' : 'Next Card ➔'}
        </button>
        {onInsertText && (
          <button type="button" onClick={() => onInsertText(`${c.word} (${c.ar})\nSyn: ${c.syn} | Ant: ${c.ant}`)} className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold">
            + {isAr ? 'للسبورة' : 'Board'}
          </button>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * SUBJECT 5: FOREIGN LANGUAGES (FR / IT / DE / ES)
 * ==========================================================================*/

const FL_DATA = {
  fr: {
    nameAr: 'الفرنسية',
    nameEn: 'French',
    langCode: 'en' as const,
    chars: ['é', 'è', 'ê', 'ë', 'à', 'â', 'ù', 'û', 'ç', 'œ', 'î', 'ï'],
    sample: 'Bonjour ! Je vais à l’école.',
    verbs: [
      { pron: 'Je', verb: 'suis / ai' },
      { pron: 'Tu', verb: 'es / as' },
      { pron: 'Il / Elle', verb: 'est / a' },
      { pron: 'Nous', verb: 'sommes / avons' },
    ],
  },
  it: {
    nameAr: 'الإيطالية',
    nameEn: 'Italian',
    langCode: 'en' as const,
    chars: ['à', 'è', 'é', 'ì', 'ò', 'ó', 'ù', 'À', 'È', 'É'],
    sample: 'Ciao! Come stai oggi?',
    verbs: [
      { pron: 'Io', verb: 'sono / ho' },
      { pron: 'Tu', verb: 'sei / hai' },
      { pron: 'Lui / Lei', verb: 'è / ha' },
      { pron: 'Noi', verb: 'siamo / abbiamo' },
    ],
  },
  de: {
    nameAr: 'الألمانية',
    nameEn: 'German',
    langCode: 'en' as const,
    chars: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'],
    sample: 'Guten Morgen! Ich lerne Deutsch.',
    verbs: [
      { pron: 'Ich', verb: 'bin / habe' },
      { pron: 'Du', verb: 'bist / hast' },
      { pron: 'Er / Sie', verb: 'ist / hat' },
      { pron: 'Wir', verb: 'sind / haben' },
    ],
  },
  es: {
    nameAr: 'الإسبانية',
    nameEn: 'Spanish',
    langCode: 'en' as const,
    chars: ['ñ', 'á', 'é', 'í', 'ó', 'ú', 'ü', '¿', '¡'],
    sample: '¡Hola! ¿Cómo estás?',
    verbs: [
      { pron: 'Yo', verb: 'soy / tengo' },
      { pron: 'Tú', verb: 'eres / tienes' },
      { pron: 'Él / Ella', verb: 'es / tiene' },
      { pron: 'Nosotros', verb: 'somos / tenemos' },
    ],
  },
};

export const ForeignSpecialCharsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [lang, setLang] = useState<keyof typeof FL_DATA>('fr');
  const [text, setText] = useState(FL_DATA.fr.sample);
  const cfg = FL_DATA[lang];

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(FL_DATA) as Array<keyof typeof FL_DATA>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLang(k);
              setText(FL_DATA[k].sample);
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${
              lang === k ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? FL_DATA[k].nameAr : FL_DATA[k].nameEn}
          </button>
        ))}
      </div>

      <div className="flex gap-1.5">
        <input type="text" value={text} onChange={(e) => setText(e.target.value)} className="flex-1 px-3 py-1.5 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold" />
        <button type="button" onClick={() => soundEngine.speakText(text, cfg.langCode)} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">🔊</button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {cfg.chars.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setText((p) => p + ch);
            }}
            className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:border-indigo-500 text-base font-black"
          >
            {ch}
          </button>
        ))}
      </div>

      {onInsertText && (
        <button type="button" onClick={() => { soundEngine.playCheck(); onInsertText(text); }} className="w-full py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold">
          + {isAr ? 'إدراج النص للسبورة' : 'Insert to Board'}
        </button>
      )}
    </div>
  );
};

export const ForeignConjugationWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [lang, setLang] = useState<keyof typeof FL_DATA>('fr');
  const cfg = FL_DATA[lang];

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        {(Object.keys(FL_DATA) as Array<keyof typeof FL_DATA>).map((k) => (
          <button key={k} type="button" onClick={() => setLang(k)} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${lang === k ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            {isAr ? FL_DATA[k].nameAr : FL_DATA[k].nameEn}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {cfg.verbs.map((row, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              soundEngine.speakText(`${row.pron} ${row.verb.split('/')[0]}`, 'en');
              onInsertText?.(`${row.pron} → ${row.verb}`);
            }}
            className="p-2.5 rounded-2xl bg-indigo-50/70 dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-start hover:border-indigo-500"
          >
            <div className="text-[11px] font-black text-indigo-600 dark:text-indigo-400">{row.pron}</div>
            <div className="text-sm font-black">{row.verb}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * SUBJECT 6, 7, 8, 9 EXTRAS (SCIENCE / PHYSICS / CHEMISTRY / BIOLOGY)
 * ==========================================================================*/

export const ScienceInvestigationWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [obs, setObs] = useState(isAr ? 'ذوبان السكر أسرع في الماء الساخن' : 'Sugar dissolves faster in hot water');
  const [hyp, setHyp] = useState(isAr ? 'كلما زادت الحرارة زادت سرعة الذوبان' : 'Higher temperature speeds up dissolving');
  const [conc, setConc] = useState(isAr ? 'الفرضية صحيحة بناءً على التجربة' : 'Hypothesis confirmed by experiment');

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2 text-slate-800 dark:text-slate-100 text-xs">
      <label className="block font-bold">{isAr ? '1. الملاحظة والسؤال:' : '1. Observation:'}<input value={obs} onChange={(e) => setObs(e.target.value)} className="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-teal-300 dark:border-teal-700 bg-slate-50 dark:bg-slate-800" /></label>
      <label className="block font-bold">{isAr ? '2. الفرضية العلمية:' : '2. Hypothesis:'}<input value={hyp} onChange={(e) => setHyp(e.target.value)} className="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-sky-300 dark:border-sky-700 bg-slate-50 dark:bg-slate-800" /></label>
      <label className="block font-bold">{isAr ? '3. النتيجة والاستنتاج:' : '3. Conclusion:'}<input value={conc} onChange={(e) => setConc(e.target.value)} className="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-slate-50 dark:bg-slate-800" /></label>
      {onInsertText && (
        <button type="button" onClick={() => onInsertText(`الملاحظة: ${obs}\nالفرضية: ${hyp}\nالاستنتاج: ${conc}`)} className="w-full py-1.5 rounded-xl bg-teal-600 text-white font-extrabold">
          + {isAr ? 'إدراج خطة التجربة للسبورة' : 'Insert Investigation to Board'}
        </button>
      )}
    </div>
  );
};

export const PhysicsDensityMotionWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [mass, setMass] = useState(120);
  const [vol, setVol] = useState(100);
  const density = mass / Math.max(1, vol);
  const floats = density <= 1.0;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-3 rounded-2xl bg-sky-50/70 dark:bg-slate-800 border border-sky-200 dark:border-sky-800 flex items-center justify-around gap-3">
        <svg viewBox="0 0 110 100" className="w-28 h-28 shrink-0 rounded-xl bg-white dark:bg-slate-900 border">
          <rect x="10" y="34" width="90" height="58" fill="#BAE6FD" opacity="0.7" />
          <rect
            x="40"
            y={floats ? 24 : 64}
            width="28"
            height="24"
            rx="4"
            fill={floats ? '#F59E0B' : '#475569'}
            stroke="#0F172A"
            strokeWidth="1.5"
          />
          <text x="55" y="96" textAnchor="middle" fontSize="7" fill="#0369A1" fontWeight="bold">Water = 1.0 g/cm³</text>
        </svg>
        <div className="space-y-1.5 text-xs">
          <div className="text-xl font-black text-violet-700 dark:text-violet-300 tabular-nums">
            ρ = {formatNum(density.toFixed(2), numeralMode)} g/cm³
          </div>
          <div className={`px-2.5 py-1 rounded-xl font-black inline-block ${floats ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
            {floats ? (isAr ? 'يطفو فوق الماء ⛵' : 'Floats ⛵') : isAr ? 'يغوص في الماء ⚓' : 'Sinks ⚓'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs font-bold">
        <label>{isAr ? `الكتلة: ${formatNum(mass, numeralMode)} g` : `Mass: ${mass} g`}<input type="range" min={20} max={250} value={mass} onChange={(e) => setMass(Number(e.target.value))} className="w-full" /></label>
        <label>{isAr ? `الحجم: ${formatNum(vol, numeralMode)} cm³` : `Volume: ${vol} cm³`}<input type="range" min={20} max={200} value={vol} onChange={(e) => setVol(Number(e.target.value))} className="w-full" /></label>
      </div>
    </div>
  );
};

export const PhysicsWavesMagnetWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'wave' | 'magnet'>('wave');
  const [amp, setAmp] = useState(22);
  const [freq, setFreq] = useState(3);
  const [flipRight, setFlipRight] = useState(false);

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 240; x += 4) {
      const y = 50 + Math.sin((x / 240) * Math.PI * 2 * freq) * amp;
      pts.push(`${x === 0 ? 'M' : 'L'}${x},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [amp, freq]);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setTab('wave')} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === 'wave' ? 'bg-violet-600 text-white border-violet-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>〰️ {isAr ? 'الموجات والصوت' : 'Waves'}</button>
        <button type="button" onClick={() => setTab('magnet')} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === 'magnet' ? 'bg-rose-600 text-white border-rose-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>🧲 {isAr ? 'المغناطيسية' : 'Magnetism'}</button>
      </div>

      {tab === 'wave' ? (
        <div className="space-y-2">
          <svg viewBox="0 0 240 100" className="w-full h-32 rounded-2xl bg-slate-900 border border-violet-700">
            <line x1="0" y1="50" x2="240" y2="50" stroke="rgba(255,255,255,0.2)" strokeDasharray="4 2" />
            <path d={wavePath} fill="none" stroke="#A78BFA" strokeWidth="3" />
          </svg>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <label>{isAr ? `السعة: ${formatNum(amp, numeralMode)}` : `Amplitude: ${amp}`}<input type="range" min={5} max={42} value={amp} onChange={(e) => setAmp(Number(e.target.value))} className="w-full" /></label>
            <label>{isAr ? `التردد: ${formatNum(freq, numeralMode)} Hz` : `Freq: ${freq} Hz`}<input type="range" min={1} max={8} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-full" /></label>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-center">
          <div className="p-4 rounded-2xl bg-slate-900 flex items-center justify-center gap-6">
            <div className="flex rounded-lg overflow-hidden font-black text-white text-sm border border-white/20">
              <span className="px-4 py-2 bg-rose-600">N</span>
              <span className="px-4 py-2 bg-sky-600">S</span>
            </div>
            <span className="text-xl text-amber-400 font-black">
              {flipRight ? '← ❌ →' : '→ 💚 ←'}
            </span>
            <div className="flex rounded-lg overflow-hidden font-black text-white text-sm border border-white/20">
              <span className={`px-4 py-2 ${flipRight ? 'bg-sky-600' : 'bg-rose-600'}`}>{flipRight ? 'S' : 'N'}</span>
              <span className={`px-4 py-2 ${flipRight ? 'bg-rose-600' : 'bg-sky-600'}`}>{flipRight ? 'N' : 'S'}</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs font-black">
            <span>{flipRight ? (isAr ? 'أقطاب متشابهة (S-S) ← تنافر' : 'Like poles repel') : isAr ? 'أقطاب مختلفة (S-N) ← تجاذب' : 'Opposite poles attract'}</span>
            <button type="button" onClick={() => setFlipRight((v) => !v)} className="px-3 py-1.5 rounded-xl bg-violet-600 text-white">
              {isAr ? 'عكس القطب' : 'Flip Pole'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const ChemistryEquationBalancerWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [c1, setC1] = useState(1);
  const [c2, setC2] = useState(1);
  const [c3, setC3] = useState(1);
  // H2 + O2 -> H2O : balanced at c1=2, c2=1, c3=2
  const leftH = c1 * 2;
  const leftO = c2 * 2;
  const rightH = c3 * 2;
  const rightO = c3 * 1;
  const balanced = leftH === rightH && leftO === rightO;

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className={`p-3 rounded-2xl border-2 text-center space-y-2 ${balanced ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
        <div className="flex flex-wrap items-center justify-center gap-2 text-lg font-black">
          <input type="number" min={1} max={6} value={c1} onChange={(e) => setC1(Math.max(1, Number(e.target.value)))} className="w-11 text-center rounded-lg border border-pink-400 bg-white dark:bg-slate-900" />
          <span>H₂ +</span>
          <input type="number" min={1} max={6} value={c2} onChange={(e) => setC2(Math.max(1, Number(e.target.value)))} className="w-11 text-center rounded-lg border border-pink-400 bg-white dark:bg-slate-900" />
          <span>O₂ →</span>
          <input type="number" min={1} max={6} value={c3} onChange={(e) => setC3(Math.max(1, Number(e.target.value)))} className="w-11 text-center rounded-lg border border-pink-400 bg-white dark:bg-slate-900" />
          <span>H₂O</span>
        </div>
        <div className="text-xs font-extrabold tabular-nums">
          H: {formatNum(leftH, numeralMode)} vs {formatNum(rightH, numeralMode)} · O: {formatNum(leftO, numeralMode)} vs {formatNum(rightO, numeralMode)}
        </div>
        <div className="text-xs font-black text-emerald-700 dark:text-emerald-300">
          {balanced ? (isAr ? '✓ المعادلة الكيميائية موزونة!' : '✓ Equation Balanced!') : isAr ? 'عدّل المعاملات لموازنة الذرات' : 'Adjust coefficients to balance'}
        </div>
      </div>
    </div>
  );
};

export const ChemistryBondsWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [bond, setBond] = useState<'ionic' | 'covalent' | 'metallic'>('ionic');
  const data = {
    ionic: { ar: 'الرابطة الأيونية', en: 'Ionic Bond', descAr: 'انتقال إلكترونات من فلز (+) إلى لافلز (-) مثل NaCl.', descEn: 'Electron transfer from metal to nonmetal (NaCl).' },
    covalent: { ar: 'الرابطة التساهمية', en: 'Covalent Bond', descAr: 'مشاركة أزواج من الإلكترونات بين ذرات اللافلزات مثل H₂O.', descEn: 'Sharing electron pairs between nonmetals (H₂O).' },
    metallic: { ar: 'الرابطة الفلزية', en: 'Metallic Bond', descAr: 'سحابة من الإلكترونات الحرة تربط أيونات الفلز الموجبة.', descEn: 'Sea of delocalized electrons binding metal cations.' },
  }[bond];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        {(['ionic', 'covalent', 'metallic'] as const).map((b) => (
          <button key={b} type="button" onClick={() => setBond(b)} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${bond === b ? 'bg-pink-600 text-white border-pink-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            {b === 'ionic' ? (isAr ? 'أيونية' : 'Ionic') : b === 'covalent' ? (isAr ? 'تساهمية' : 'Covalent') : isAr ? 'فلزية' : 'Metallic'}
          </button>
        ))}
      </div>
      <div className="p-3.5 rounded-2xl bg-pink-50/70 dark:bg-slate-800 border border-pink-200 dark:border-pink-800 space-y-1">
        <div className="text-sm font-black text-pink-700 dark:text-pink-300">{isAr ? data.ar : data.en}</div>
        <div className="text-xs font-bold">{isAr ? data.descAr : data.descEn}</div>
      </div>
    </div>
  );
};

export const BiologyGeneticsWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [p1, setP1] = useState<[string, string]>(['T', 't']);
  const [p2, setP2] = useState<[string, string]>(['T', 't']);

  const grid = [
    p1[0] + p2[0], p1[0] + p2[1],
    p1[1] + p2[0], p1[1] + p2[1],
  ].map((pair) => pair.split('').sort().join(''));

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex justify-center gap-4 text-xs font-black">
        <div>Parent 1: {p1.join('')} <button type="button" onClick={() => setP1(p1[1] === 't' ? ['T', 'T'] : ['T', 't'])} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Toggle</button></div>
        <div>Parent 2: {p2.join('')} <button type="button" onClick={() => setP2(p2[1] === 't' ? ['t', 't'] : ['T', 't'])} className="px-2 py-0.5 rounded bg-sky-100 text-sky-800">Toggle</button></div>
      </div>
      <div className="grid grid-cols-3 gap-1.5 max-w-[230px] mx-auto text-center text-sm font-black">
        <div className="p-2 rounded bg-slate-100 dark:bg-slate-800 text-xs">{isAr ? 'بانيت' : 'Punnett'}</div>
        <div className="p-2 rounded bg-sky-100 dark:bg-sky-900/50">{p2[0]}</div>
        <div className="p-2 rounded bg-sky-100 dark:bg-sky-900/50">{p2[1]}</div>
        <div className="p-2 rounded bg-emerald-100 dark:bg-emerald-900/50">{p1[0]}</div>
        <div className="p-2 rounded bg-white dark:bg-slate-900 border-2 border-emerald-400">{grid[0]}</div>
        <div className="p-2 rounded bg-white dark:bg-slate-900 border-2 border-emerald-400">{grid[1]}</div>
        <div className="p-2 rounded bg-emerald-100 dark:bg-emerald-900/50">{p1[1]}</div>
        <div className="p-2 rounded bg-white dark:bg-slate-900 border-2 border-emerald-400">{grid[2]}</div>
        <div className="p-2 rounded bg-white dark:bg-slate-900 border-2 border-emerald-400">{grid[3]}</div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SUBJECT 11, 12, 13, 14, 15, 16, 17 EXTRAS (HISTORY / SOCIAL / GEOLOGY / PSY / LOGIC / ICT / REL)
 * ==========================================================================*/

export const HistoryCausesEffectsWidget: React.FC<SubjectWidgetCommonProps> = ({ language, onInsertText }) => {
  const isAr = language === 'ar';
  const [event, setEvent] = useState(isAr ? 'حفر قناة السويس (1869)' : 'Opening of Suez Canal (1869)');
  const [cause, setCause] = useState(isAr ? 'اختصار طريق التجارة بين الشرق والغرب' : 'Shorter trade route between East & West');
  const [effect, setEffect] = useState(isAr ? 'ازدهار الملاحة العالمية وزيادة الأهمية الاستراتيجية' : 'Boosted global shipping & strategic role');

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2 text-xs text-slate-800 dark:text-slate-100">
      <label className="block font-bold">{isAr ? 'الحدث والشخصية:' : 'Event / Figure:'}<input value={event} onChange={(e) => setEvent(e.target.value)} className="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-slate-50 dark:bg-slate-800" /></label>
      <label className="block font-bold">{isAr ? 'الأسباب (بم تفسر؟):' : 'Causes:'}<input value={cause} onChange={(e) => setCause(e.target.value)} className="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-sky-300 dark:border-sky-700 bg-slate-50 dark:bg-slate-800" /></label>
      <label className="block font-bold">{isAr ? 'النتائج (ما النتائج المترتبة؟):' : 'Effects:'}<input value={effect} onChange={(e) => setEffect(e.target.value)} className="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-slate-50 dark:bg-slate-800" /></label>
      {onInsertText && (
        <button type="button" onClick={() => onInsertText(`${event}\nالسبب: ${cause}\nالنتيجة: ${effect}`)} className="w-full py-1.5 rounded-xl bg-amber-600 text-white font-extrabold">
          + {isAr ? 'إدراج البطاقة للسبورة' : 'Insert to Board'}
        </button>
      )}
    </div>
  );
};

export const SocialCompareAnalysisWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [left, setLeft] = useState(isAr ? 'البيئة الزراعية: وفرة المياه والتربة الخصبة' : 'Agricultural Zone: Fertile soil & rivers');
  const [right, setRight] = useState(isAr ? 'البيئة الصناعية: المصانع والطاقة والنقل' : 'Industrial Zone: Factories & transport');
  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="grid grid-cols-2 gap-2.5 text-xs text-slate-800 dark:text-slate-100">
      <div className="p-2.5 rounded-2xl bg-emerald-50/70 dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 space-y-1">
        <div className="font-black text-emerald-700 dark:text-emerald-300">{isAr ? 'الجانب / الإقليم الأول' : 'Region / Aspect A'}</div>
        <textarea rows={5} value={left} onChange={(e) => setLeft(e.target.value)} className="w-full bg-white dark:bg-slate-900 rounded-xl p-2 border border-slate-200 dark:border-slate-700 font-bold" />
      </div>
      <div className="p-2.5 rounded-2xl bg-amber-50/70 dark:bg-slate-800 border border-amber-300 dark:border-amber-700 space-y-1">
        <div className="font-black text-amber-700 dark:text-amber-300">{isAr ? 'الجانب / الإقليم الثاني' : 'Region / Aspect B'}</div>
        <textarea rows={5} value={right} onChange={(e) => setRight(e.target.value)} className="w-full bg-white dark:bg-slate-900 rounded-xl p-2 border border-slate-200 dark:border-slate-700 font-bold" />
      </div>
    </div>
  );
};

export const GeologyEarthLayersWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [layer, setLayer] = useState<'crust' | 'mantle' | 'outer' | 'inner'>('crust');
  const info = {
    crust: { ar: 'القشرة الأرضية (Crust)', en: 'Crust', depth: '5 - 70 km', temp: '0 - 400 °C', color: '#92400E', descAr: 'الطبقة الخارجية الصلبة من الصخور القارية والمحيطية.', descEn: 'Outer solid rocky shell.' },
    mantle: { ar: 'الوشاح (Mantle)', en: 'Mantle', depth: '2900 km', temp: '1000 - 3700 °C', color: '#EA580C', descAr: 'صخور لدنة تتحرك فيها تيارات الحمل الحراري.', descEn: 'Hot flowing silicate rock layer.' },
    outer: { ar: 'اللب الخارجي (Outer Core)', en: 'Outer Core', depth: '2200 km', temp: '4500 °C', color: '#F59E0B', descAr: 'مصهور الحديد والنيكل السائل المولّد للمجال المغناطيسي.', descEn: 'Liquid iron & nickel generating magnetic field.' },
    inner: { ar: 'اللب الداخلي (Inner Core)', en: 'Inner Core', depth: '1220 km', temp: '5500 °C', color: '#FEF08A', descAr: 'صلب جداً بسبب الضغط الهائل، غني بالحديد والنيكل.', descEn: 'Solid iron-nickel sphere under extreme pressure.' },
  }[layer];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex items-center justify-around gap-3">
        <svg viewBox="0 0 120 120" className="w-36 h-36 shrink-0">
          <circle cx="60" cy="60" r="56" fill="#92400E" opacity={layer === 'crust' ? 1 : 0.7} onClick={() => setLayer('crust')} className="cursor-pointer" />
          <circle cx="60" cy="60" r="46" fill="#EA580C" opacity={layer === 'mantle' ? 1 : 0.75} onClick={() => setLayer('mantle')} className="cursor-pointer" />
          <circle cx="60" cy="60" r="28" fill="#F59E0B" opacity={layer === 'outer' ? 1 : 0.75} onClick={() => setLayer('outer')} className="cursor-pointer" />
          <circle cx="60" cy="60" r="14" fill="#FEF08A" opacity={layer === 'inner' ? 1 : 0.8} onClick={() => setLayer('inner')} className="cursor-pointer" />
        </svg>
        <div className="space-y-1.5 text-xs flex-1">
          <div className="text-base font-black text-amber-700 dark:text-amber-300">{isAr ? info.ar : info.en}</div>
          <div className="font-bold">📏 {info.depth} · 🌡️ {info.temp}</div>
          <div className="text-slate-600 dark:text-slate-300">{isAr ? info.descAr : info.descEn}</div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-1.5 text-xs font-extrabold">
        {(['crust', 'mantle', 'outer', 'inner'] as const).map((k) => (
          <button key={k} type="button" onClick={() => { soundEngine.playClick(); setLayer(k); }} className={`py-1.5 rounded-xl border ${layer === k ? 'bg-amber-600 text-white border-amber-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            {k === 'crust' ? (isAr ? 'القشرة' : 'Crust') : k === 'mantle' ? (isAr ? 'الوشاح' : 'Mantle') : k === 'outer' ? (isAr ? 'لب خارجي' : 'Outer') : isAr ? 'لب داخلي' : 'Inner'}
          </button>
        ))}
      </div>
    </div>
  );
};

export const GeologyRockCycleWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [rock, setRock] = useState<'igneous' | 'sedimentary' | 'metamorphic'>('igneous');
  const rocks = {
    igneous: { icon: '🌋', ar: 'الصخور النارية', en: 'Igneous Rocks', exAr: 'الجرانيت والبازلت — تنشأ من تبريد وتصلب الصهارة (الماجما).', exEn: 'Granite & Basalt — formed from cooling magma.' },
    sedimentary: { icon: '🪨', ar: 'الصخور الرسوبية', en: 'Sedimentary Rocks', exAr: 'الحجر الجيري والرملي — تتكون من التجوية والترسيب والتصخر.', exEn: 'Limestone & Sandstone — formed from compaction of sediments.' },
    metamorphic: { icon: '💎', ar: 'الصخور المتحولة', en: 'Metamorphic Rocks', exAr: 'الرخام والكوارتزيت — تتكون بفعل الحرارة والضغط الشديدين.', exEn: 'Marble & Quartzite — formed under heat & pressure.' },
  }[rock];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-3 gap-2">
        {(['igneous', 'sedimentary', 'metamorphic'] as const).map((r) => (
          <button key={r} type="button" onClick={() => setRock(r)} className={`p-2 rounded-xl border text-xs font-black ${rock === r ? 'bg-amber-600 text-white border-amber-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            {r === 'igneous' ? '🌋 ' + (isAr ? 'نارية' : 'Igneous') : r === 'sedimentary' ? '🪨 ' + (isAr ? 'رسوبية' : 'Sedimentary') : '💎 ' + (isAr ? 'متحولة' : 'Metamorphic')}
          </button>
        ))}
      </div>
      <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200 dark:border-amber-800 space-y-1">
        <div className="text-base font-black">{rocks.icon} {isAr ? rocks.ar : rocks.en}</div>
        <div className="text-xs font-bold">{isAr ? rocks.exAr : rocks.exEn}</div>
      </div>
    </div>
  );
};

export const GeologyMineralsFaultsWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [struct, setStruct] = useState<'fold' | 'fault' | 'volcano'>('fold');
  const desc = {
    fold: isAr ? 'الطيات (Folds): انثناء الطبقات الرسوبية نتيجة قوى الضغط (محدبة ومقعرة).' : 'Folds: Bent rock layers from compression.',
    fault: isAr ? 'الفوالق (Faults): كسور وتشققات في الصخور مع إزاحة نسبية تسبب الزلازل.' : 'Faults: Fractures with displacement causing earthquakes.',
    volcano: isAr ? 'البراكين (Volcanoes): خروج الصهارة والغازات من باطن الأرض للسطح.' : 'Volcanoes: Magma & gases erupting to the surface.',
  }[struct];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        {(['fold', 'fault', 'volcano'] as const).map((s) => (
          <button key={s} type="button" onClick={() => setStruct(s)} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${struct === s ? 'bg-rose-600 text-white border-rose-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            {s === 'fold' ? (isAr ? 'الطيات' : 'Folds') : s === 'fault' ? (isAr ? 'الفوالق' : 'Faults') : isAr ? 'البراكين' : 'Volcano'}
          </button>
        ))}
      </div>
      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
        {desc}
      </div>
    </div>
  );
};

export const PsychologyConceptMapWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [stage, setStage] = useState(0);
  const steps = [
    { icon: '👁️', ar: 'المثير (Stimulus)', en: 'Stimulus' },
    { icon: '🧠', ar: 'الإدراك والمعالجة (Perception)', en: 'Perception & Memory' },
    { icon: '🔥', ar: 'الدافع والانفعال (Motivation)', en: 'Motivation & Emotion' },
    { icon: '🏃', ar: 'الاستجابة والسلوك (Response)', en: 'Behavioral Response' },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-2 gap-2">
        {steps.map((s, idx) => (
          <button key={idx} type="button" onClick={() => { soundEngine.playClick(); setStage(idx); }} className={`p-3 rounded-2xl border-2 text-center transition-all ${stage === idx ? 'bg-indigo-600 text-white border-indigo-800 shadow-md' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            <div className="text-2xl">{s.icon}</div>
            <div className="text-xs font-black mt-1">{isAr ? s.ar : s.en}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const LogicSyllogismWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [mode, setMode] = useState<'deduction' | 'induction'>('deduction');
  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-xs text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setMode('deduction')} className={`flex-1 py-1.5 rounded-xl font-extrabold border ${mode === 'deduction' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>{isAr ? 'القياس والاستنباط (عام → خاص)' : 'Deduction'}</button>
        <button type="button" onClick={() => setMode('induction')} className={`flex-1 py-1.5 rounded-xl font-extrabold border ${mode === 'induction' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>{isAr ? 'الاستقراء (خاص → عام)' : 'Induction'}</button>
      </div>
      <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 space-y-1.5 font-bold">
        {mode === 'deduction' ? (
          <>
            <div>• {isAr ? 'مقدمة كبرى: كل المعادن تتمدد بالحرارة.' : 'Major: All metals expand when heated.'}</div>
            <div>• {isAr ? 'مقدمة صغرى: الحديد معدن.' : 'Minor: Iron is a metal.'}</div>
            <div className="text-emerald-700 dark:text-emerald-300 font-black">∴ {isAr ? 'النتيجة: الحديد يتمدد بالحرارة.' : 'Conclusion: Iron expands when heated.'}</div>
          </>
        ) : (
          <>
            <div>• {isAr ? 'ملاحظة 1: الحديد يتمدد بالحرارة.' : 'Obs 1: Iron expands.'}</div>
            <div>• {isAr ? 'ملاحظة 2: النحاس والألمنيوم يتمددان بالحرارة.' : 'Obs 2: Copper & Aluminum expand.'}</div>
            <div className="text-emerald-700 dark:text-emerald-300 font-black">∴ {isAr ? 'التعميم الاستقرائي: كل المعادن تتمدد بالحرارة.' : 'Generalization: Metals expand when heated.'}</div>
          </>
        )}
      </div>
    </div>
  );
};

export const LogicFallacyCheckerWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [idx, setIdx] = useState(0);
  const cases = [
    { qAr: '«يجب أن تصدق كلامي لأنني الأكبر سناً!»', qEn: '“Believe me because I am older!”', nameAr: 'الاحتكام إلى السلطة / الشخصنة', nameEn: 'Appeal to Authority / Ad Hominem' },
    { qAr: '«جميع الناس يفعلون ذلك، إذن هو صحيح!»', qEn: '“Everyone does it, so it must be true!”', nameAr: 'مغالطة الاحتكام إلى الجماهير', nameEn: 'Bandwagon Fallacy' },
    { qAr: '«أما أن توافقني تماماً أو أنك عدو للنجاح!»', qEn: '“Agree 100% or you oppose success!”', nameAr: 'مغالطة الإحراج الزائف (ثنائية كاذبة)', nameEn: 'False Dilemma' },
  ];
  const cur = cases[idx];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-3.5 rounded-2xl bg-rose-50/70 dark:bg-slate-800 border border-rose-300 dark:border-rose-700 space-y-2 text-center">
        <div className="text-sm font-black">{isAr ? cur.qAr : cur.qEn}</div>
        <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 text-xs font-extrabold text-rose-700 dark:text-rose-300 inline-block">
          🔍 {isAr ? cur.nameAr : cur.nameEn}
        </div>
      </div>
      <button type="button" onClick={() => setIdx((i) => (i + 1) % cases.length)} className="w-full py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">
        {isAr ? 'فحص حجة ومغالطة أخرى ➔' : 'Next Fallacy Case ➔'}
      </button>
    </div>
  );
};

export const IctNetworkHardwareWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [step, setStep] = useState(0);
  const nodes = [
    { icon: '⌨️', ar: 'وحدات الإدخال', en: 'Input Units', descAr: 'لوحة المفاتيح، الماوس، الميكروفون، الماسح الضوئي.', descEn: 'Keyboard, Mouse, Mic, Scanner.' },
    { icon: '⚙️', ar: 'المعالجة (CPU)', en: 'Processing (CPU)', descAr: 'وحدة الحساب والمنطق + وحدة التحكم.', descEn: 'ALU + Control Unit.' },
    { icon: '💾', ar: 'التخزين والذاكرة', en: 'Memory & Storage', descAr: 'RAM المؤقتة و SSD/HDD الدائمة.', descEn: 'RAM & Permanent Storage.' },
    { icon: '🖥️', ar: 'وحدات الإخراج والشبكة', en: 'Output & Network', descAr: 'الشاشة، الطابعة، الراوتر ونقل البيانات.', descEn: 'Monitor, Printer, Router.' },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {nodes.map((n, i) => (
          <button key={i} type="button" onClick={() => { soundEngine.playClick(); setStep(i); }} className={`p-2.5 rounded-2xl border-2 text-center ${step === i ? 'bg-cyan-600 text-white border-cyan-800 shadow-sm' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            <div className="text-2xl">{n.icon}</div>
            <div className="text-[11px] font-black mt-1">{isAr ? n.ar : n.en}</div>
          </button>
        ))}
      </div>
      <div className="p-3 rounded-2xl bg-cyan-50/70 dark:bg-slate-800 border border-cyan-200 dark:border-cyan-800 text-xs font-bold">
        {isAr ? nodes[step].descAr : nodes[step].descEn}
      </div>
    </div>
  );
};

export const ReligionConceptsWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [idx, setIdx] = useState(0);
  const topics = [
    { ar: 'أركان الإسلام الخمسة', descAr: 'الشهادتان، إقام الصلاة، إيتاء الزكاة، صوم رمضان، حج البيت لمن استطاع إليه سبيلاً.' },
    { ar: 'آداب التعامل في المدرسة', descAr: 'إفشاء السلام، الاستئذان، خفض الصوت، احترام المعلم والزملاء.' },
    { ar: 'الفرق بين الفرض والسنة', descAr: 'الفرض واجب يثاب فاعله ويعاقب تاركه؛ والسنة ما واظب عليه النبي ﷺ يُثاب فاعله.' },
  ];
  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap gap-1.5">
        {topics.map((t, i) => (
          <button key={i} type="button" onClick={() => setIdx(i)} className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border ${idx === i ? 'bg-emerald-700 text-white border-emerald-800' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>{t.ar}</button>
        ))}
      </div>
      <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 text-xs font-bold">
        {topics[idx].descAr}
      </div>
      {!isAr && <div className="text-[10px] text-slate-400">Islamic Concepts & Etiquette Explorer</div>}
    </div>
  );
};

/* ============================================================================
 * SUBJECT 19, 20, 21, 22, 23: PE, HOME ECON, VOCATIONAL, ART/MUSIC, BONUS
 * ==========================================================================*/

export const PeIntervalTimerWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [workSec, setWorkSec] = useState(30);
  const [restSec, setRestSec] = useState(15);
  const [rounds, setRounds] = useState(4);
  const [currentRound, setCurrentRound] = useState(1);
  const [phase, setPhase] = useState<'work' | 'rest'>('work');
  const [left, setLeft] = useState(30);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const iv = window.setInterval(() => {
      setLeft((prev) => {
        if (prev > 1) return prev - 1;
        soundEngine.playWhistle();
        if (phase === 'work') {
          setPhase('rest');
          return restSec;
        } else {
          if (currentRound < rounds) {
            setCurrentRound((r) => r + 1);
            setPhase('work');
            return workSec;
          }
          setRunning(false);
          return 0;
        }
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [running, phase, restSec, workSec, currentRound, rounds]);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className={`p-3 rounded-2xl text-center text-white ${phase === 'work' ? 'bg-emerald-600' : 'bg-amber-600'}`}>
        <div className="text-xs font-black uppercase">
          {phase === 'work' ? (isAr ? 'تمرين نشط 🏃' : 'WORK 🏃') : isAr ? 'استراحة 💧' : 'REST 💧'} ·{' '}
          {isAr ? `الجولة ${formatNum(currentRound, numeralMode)}/${formatNum(rounds, numeralMode)}` : `Round ${currentRound}/${rounds}`}
        </div>
        <div className="text-4xl font-black font-mono tabular-nums my-1">{formatNum(left, numeralMode)}s</div>
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => setRunning((r) => !r)} className="px-4 py-1 rounded-xl bg-slate-900/80 text-xs font-black">
            {running ? (isAr ? 'إيقاف' : 'Pause') : isAr ? 'بدء' : 'Start'}
          </button>
          <button type="button" onClick={() => { setRunning(false); setPhase('work'); setCurrentRound(1); setLeft(workSec); }} className="px-3 py-1 rounded-xl bg-white/20 text-xs font-bold">
            {isAr ? 'إعادة' : 'Reset'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs font-bold text-center">
        <label>{isAr ? `عمل (${workSec}ث)` : `Work (${workSec}s)`}<input type="range" min={10} max={60} step={5} value={workSec} onChange={(e) => { const v = Number(e.target.value); setWorkSec(v); if (!running && phase === 'work') setLeft(v); }} className="w-full" /></label>
        <label>{isAr ? `راحة (${restSec}ث)` : `Rest (${restSec}s)`}<input type="range" min={5} max={30} step={5} value={restSec} onChange={(e) => setRestSec(Number(e.target.value))} className="w-full" /></label>
        <label>{isAr ? `جولات (${rounds})` : `Rounds (${rounds})`}<input type="range" min={1} max={10} value={rounds} onChange={(e) => setRounds(Number(e.target.value))} className="w-full" /></label>
      </div>
    </div>
  );
};

export const PeFitnessPlanWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [done, setDone] = useState<Record<number, boolean>>({});
  const drills = [
    { icon: '🤸', ar: 'إحماء المفاصل والمشي الخفيف (3 دقائق)', en: 'Joint Warm-up & Light Jog (3m)' },
    { icon: '🧘', ar: 'إطالة الذراعين والظهر والساقين', en: 'Upper & Lower Body Stretching' },
    { icon: '🏃', ar: 'القفز والتوازن والتحمل القلبي', en: 'Jumping Jacks & Cardio Balance' },
    { icon: '💧', ar: 'التهدئة وشرب الماء والتنفس العميق', en: 'Cool Down, Hydration & Breathing' },
  ];
  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2 text-xs text-slate-800 dark:text-slate-100">
      {drills.map((d, i) => (
        <button key={i} type="button" onClick={() => { soundEngine.playCheck(); setDone((p) => ({ ...p, [i]: !p[i] })); }} className={`w-full p-2.5 rounded-2xl border-2 text-start flex items-center gap-2 ${done[i] ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          <span className="text-xl">{d.icon}</span>
          <span className="font-extrabold flex-1">{isAr ? d.ar : d.en}</span>
          <span>{done[i] ? '✓' : '○'}</span>
        </button>
      ))}
    </div>
  );
};

export const HomeEconMealsWidget: React.FC<SubjectWidgetCommonProps> = ({ language, numeralMode }) => {
  const isAr = language === 'ar';
  const [items, setItems] = useState({ carbs: 35, protein: 25, veggies: 30, dairy: 10 });
  const total = items.carbs + items.protein + items.veggies + items.dairy;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-xs text-slate-800 dark:text-slate-100">
      <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 flex justify-between font-black">
        <span>🥗 {isAr ? 'توازن الطبق الصحي' : 'Balanced Plate'}</span>
        <span className={`tabular-nums ${total === 100 ? 'text-emerald-600' : 'text-amber-600'}`}>{formatNum(total, numeralMode)}%</span>
      </div>
      {[
        { k: 'carbs' as const, ar: '🍞 نشويات وحبوب', en: '🍞 Carbs & Grains' },
        { k: 'protein' as const, ar: '🍗 بروتينات', en: '🍗 Proteins' },
        { k: 'veggies' as const, ar: '🥦 خضروات وفواكه', en: '🥦 Veggies & Fruits' },
        { k: 'dairy' as const, ar: '🥛 ألبان ودهون صحية', en: '🥛 Dairy & Healthy Fats' },
      ].map((row) => (
        <label key={row.k} className="block font-bold">
          <div className="flex justify-between"><span>{isAr ? row.ar : row.en}</span><span className="tabular-nums">{formatNum(items[row.k], numeralMode)}%</span></div>
          <input type="range" min={0} max={60} step={5} value={items[row.k]} onChange={(e) => setItems((p) => ({ ...p, [row.k]: Number(e.target.value) }))} className="w-full" />
        </label>
      ))}
    </div>
  );
};

export const HomeEconBudgetWidget: React.FC<SubjectWidgetCommonProps> = ({ language, numeralMode }) => {
  const isAr = language === 'ar';
  const [income, setIncome] = useState(5000);
  const [essentials, setEssentials] = useState(2800);
  const [savings, setSavings] = useState(1000);
  const remaining = income - essentials - savings;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-xs text-slate-800 dark:text-slate-100">
      <div className="p-3 rounded-2xl bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-amber-700 text-center">
        <div className="text-[11px] font-bold">{isAr ? 'الفائض / المصروفات الإضافية:' : 'Remaining Balance:'}</div>
        <div className={`text-2xl font-black tabular-nums ${remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
          {formatNum(remaining, numeralMode)}
        </div>
      </div>
      <label className="block font-bold">{isAr ? `الدخل الشهري: ${formatNum(income, numeralMode)}` : `Income: ${income}`}<input type="range" min={1000} max={15000} step={500} value={income} onChange={(e) => setIncome(Number(e.target.value))} className="w-full" /></label>
      <label className="block font-bold">{isAr ? `الاحتياجات الأساسية: ${formatNum(essentials, numeralMode)}` : `Essentials: ${essentials}`}<input type="range" min={500} max={10000} step={100} value={essentials} onChange={(e) => setEssentials(Number(e.target.value))} className="w-full" /></label>
      <label className="block font-bold">{isAr ? `الادخار والطوارئ: ${formatNum(savings, numeralMode)}` : `Savings: ${savings}`}<input type="range" min={0} max={6000} step={100} value={savings} onChange={(e) => setSavings(Number(e.target.value))} className="w-full" /></label>
    </div>
  );
};

export const HomeEconSafetyStepsWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const steps = [
    isAr ? '1. غسل اليدين وتعقيم سطح الإعداد جيداً.' : '1. Wash hands and sanitize prep surface.',
    isAr ? '2. فصل اللحوم النيئة عن الخضروات بأدوات مختلفة.' : '2. Separate raw foods from produce.',
    isAr ? '3. الالتزام بدرجة حرارة الطهي الآمنة وإغلاق الغاز.' : '3. Follow safe cooking temp & gas safety.',
    isAr ? '4. ترتيب الأدوات وتنظيف المطبخ بعد الانتهاء.' : '4. Organize tools & clean kitchen after.',
  ];
  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2 text-xs text-slate-800 dark:text-slate-100">
      {steps.map((s, i) => (
        <button key={i} type="button" onClick={() => setChecked((p) => ({ ...p, [i]: !p[i] }))} className={`w-full p-2.5 rounded-xl border text-start font-bold ${checked[i] ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          {checked[i] ? '✅ ' : '⬜ '}{s}
        </button>
      ))}
    </div>
  );
};

export const VocationalCareersWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [job, setJob] = useState<'carpenter' | 'electrician' | 'programmer' | 'chef'>('carpenter');
  const jobs = {
    carpenter: { icon: '🪚', ar: 'النجار المحترف', en: 'Carpenter', toolsAr: 'المنشار، الشاكوش، المتر، المسحج', toolsEn: 'Saw, Hammer, Tape, Plane', skillAr: 'الدقة في القياس وتنفيذ التصميمات الخشبية.', skillEn: 'Precision measurement & woodworking.' },
    electrician: { icon: '⚡', ar: 'فني الكهرباء', en: 'Electrician', toolsAr: 'المفك المعزول، جهاز الأفوميتر، الكماشة', toolsEn: 'Insulated driver, Multimeter, Pliers', skillAr: 'إجراءات الأمان الكهربائي وفحص الدوائر.', skillEn: 'Electrical safety & circuit testing.' },
    programmer: { icon: '💻', ar: 'المبرمج الرقمي', en: 'Developer', toolsAr: 'الحاسوب، محرر الأكواد، أدوات الاختبار', toolsEn: 'Computer, Code Editor, Debugger', skillAr: 'التفكير المنطقي وحل المشكلات البرمجية.', skillEn: 'Logical thinking & debugging.' },
    chef: { icon: '👨‍🍳', ar: 'الطاهي (الشيف)', en: 'Chef', toolsAr: 'أواني الطهي، ميزان الحرارة، السكاكين الآمنة', toolsEn: 'Cookware, Thermometer, Knives', skillAr: 'التخطيط الغذائي والنظافة والذوق.', skillEn: 'Meal planning, hygiene & taste.' },
  }[job];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-4 gap-1.5">
        {(['carpenter', 'electrician', 'programmer', 'chef'] as const).map((j) => (
          <button key={j} type="button" onClick={() => setJob(j)} className={`py-2 rounded-xl border text-lg ${job === j ? 'bg-amber-500 text-slate-950 border-amber-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            {j === 'carpenter' ? '🪚' : j === 'electrician' ? '⚡' : j === 'programmer' ? '💻' : '👨‍🍳'}
          </button>
        ))}
      </div>
      <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200 dark:border-amber-700 text-xs space-y-1">
        <div className="text-base font-black">{jobs.icon} {isAr ? jobs.ar : jobs.en}</div>
        <div><strong>{isAr ? 'الأدوات:' : 'Tools:'}</strong> {isAr ? jobs.toolsAr : jobs.toolsEn}</div>
        <div><strong>{isAr ? 'المهارة:' : 'Key Skill:'}</strong> {isAr ? jobs.skillAr : jobs.skillEn}</div>
      </div>
    </div>
  );
};

export const VocationalProjectStepsWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [step, setStep] = useState(0);
  const phases = [
    { ar: '1. تحديد الخامات والأدوات المطلوبة للمشروع', en: '1. Gather required materials & tools' },
    { ar: '2. ارتداء معدات السلامة المهنية (القفازات/النظارة)', en: '2. Wear PPE safety gear' },
    { ar: '3. خطوات التنفيذ والتركيب بدقة', en: '3. Execute assembly accurately' },
    { ar: '4. فحص الجودة والتشطيب النهائي وحل المشكلات', en: '4. Quality inspection & troubleshooting' },
  ];
  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2 text-xs text-slate-800 dark:text-slate-100">
      {phases.map((p, i) => (
        <button key={i} type="button" onClick={() => setStep(i)} className={`w-full p-2.5 rounded-xl border text-start font-bold ${step === i ? 'bg-orange-600 text-white border-orange-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          {isAr ? p.ar : p.en}
        </button>
      ))}
    </div>
  );
};

export const ArtColorWheelWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [hue, setHue] = useState(210);
  const [showThirds, setShowThirds] = useState(true);
  const mainColor = `hsl(${hue}, 82%, 52%)`;
  const compColor = `hsl(${(hue + 180) % 360}, 82%, 52%)`;
  const tri1 = `hsl(${(hue + 120) % 360}, 82%, 52%)`;
  const tri2 = `hsl(${(hue + 240) % 360}, 82%, 52%)`;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-black">
        {[
          { label: isAr ? 'الأساسي' : 'Primary', c: mainColor },
          { label: isAr ? 'المكمل' : 'Complementary', c: compColor },
          { label: isAr ? 'ثلاثي 1' : 'Triad 1', c: tri1 },
          { label: isAr ? 'ثلاثي 2' : 'Triad 2', c: tri2 },
        ].map((sw, i) => (
          <div key={i} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <div className="h-9 rounded-lg mb-1 border border-black/10" style={{ backgroundColor: sw.c }} />
            {sw.label}
          </div>
        ))}
      </div>

      <label className="block text-xs font-bold">
        {isAr ? 'تدوير عجلة الألوان:' : 'Rotate Color Wheel:'}
        <input type="range" min={0} max={360} value={hue} onChange={(e) => setHue(Number(e.target.value))} className="w-full" />
      </label>

      {/* Rule of Thirds Composition Preview */}
      <div className="relative h-24 rounded-2xl border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${mainColor}33, ${compColor}33)` }}>
        {showThirds && (
          <>
            <div className="absolute inset-y-0 left-1/3 border-l border-dashed border-slate-500/60" />
            <div className="absolute inset-y-0 left-2/3 border-l border-dashed border-slate-500/60" />
            <div className="absolute inset-x-0 top-1/3 border-t border-dashed border-slate-500/60" />
            <div className="absolute inset-x-0 top-2/3 border-t border-dashed border-slate-500/60" />
          </>
        )}
        <button type="button" onClick={() => setShowThirds((v) => !v)} className="relative z-10 px-3 py-1 rounded-xl bg-white/90 dark:bg-slate-900/90 text-xs font-extrabold border">
          {showThirds ? (isAr ? 'شبكة الأثلاث والتكوين ✓' : 'Rule of Thirds ✓') : isAr ? 'إظهار شبكة التكوين' : 'Show Composition Grid'}
        </button>
      </div>
    </div>
  );
};

export const MusicPianoMetronomeWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [bpm, setBpm] = useState(90);
  const [metroOn, setMetroOn] = useState(false);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (!metroOn) return;
    const iv = window.setInterval(() => {
      soundEngine.playWheelTick();
      setBeat((b) => (b + 1) % 4);
    }, Math.round(60000 / bpm));
    return () => window.clearInterval(iv);
  }, [metroOn, bpm]);

  const notes = [
    { name: 'Do', freq: 261.63 },
    { name: 'Re', freq: 293.66 },
    { name: 'Mi', freq: 329.63 },
    { name: 'Fa', freq: 349.23 },
    { name: 'Sol', freq: 392.0 },
    { name: 'La', freq: 440.0 },
    { name: 'Si', freq: 493.88 },
    { name: 'Do+', freq: 523.25 },
  ];

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      {/* Interactive Piano Keys */}
      <div className="grid grid-cols-8 gap-1 p-2 rounded-2xl bg-slate-900">
        {notes.map((n) => (
          <button
            key={n.name}
            type="button"
            onPointerDown={() => soundEngine.playTone(n.freq, 'piano', 0.45)}
            className="h-24 rounded-b-xl bg-white hover:bg-sky-50 active:bg-amber-200 text-slate-900 font-black text-xs flex flex-col justify-end items-center pb-2 shadow transition-colors"
          >
            {n.name}
          </button>
        ))}
      </div>

      {/* Metronome */}
      <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`w-3 h-3 rounded-full ${metroOn && beat === i ? 'bg-rose-500 scale-125' : 'bg-slate-300 dark:bg-slate-600'} transition-transform`} />
          ))}
          <span className="font-black ml-1 tabular-nums">{formatNum(bpm, numeralMode)} BPM</span>
        </div>
        <button type="button" onClick={() => setMetroOn((v) => !v)} className={`px-3 py-1 rounded-xl font-black text-white ${metroOn ? 'bg-rose-600' : 'bg-indigo-600'}`}>
          {metroOn ? (isAr ? 'إيقاف المترونوم' : 'Stop Beat') : isAr ? 'تشغيل الإيقاع' : 'Start Metronome'}
        </button>
        <input type="range" min={50} max={160} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-full" />
      </div>
    </div>
  );
};

export const ExtraEntrepreneurshipWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [idea, setIdea] = useState(isAr ? 'تطبيق مدرسي لتبادل الكتب المستعملة' : 'School book-sharing app');
  const [problem, setProblem] = useState(isAr ? 'ارتفاع تكلفة الكتب وتراكمها' : 'High book cost & waste');
  const [solution, setSolution] = useState(isAr ? 'منصة مجانية بتقييمات الطلاب' : 'Free student exchange hub');
  const [audience, setAudience] = useState(isAr ? 'طلاب المرحلة الإعدادية والثانوية' : 'Prep & Secondary students');

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2 text-xs text-slate-800 dark:text-slate-100">
      <input value={idea} onChange={(e) => setIdea(e.target.value)} placeholder={isAr ? 'فكرة المشروع' : 'Project Idea'} className="w-full px-2.5 py-1.5 rounded-xl border border-indigo-300 bg-slate-50 dark:bg-slate-800 font-black" />
      <div className="grid grid-cols-2 gap-2">
        <textarea rows={3} value={problem} onChange={(e) => setProblem(e.target.value)} placeholder={isAr ? 'المشكلة' : 'Problem'} className="p-2 rounded-xl border bg-rose-50/50 dark:bg-slate-800 font-bold" />
        <textarea rows={3} value={solution} onChange={(e) => setSolution(e.target.value)} placeholder={isAr ? 'الحل المقترح' : 'Solution'} className="p-2 rounded-xl border bg-emerald-50/50 dark:bg-slate-800 font-bold" />
      </div>
      <input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder={isAr ? 'الجمهور المستهدف' : 'Target Audience'} className="w-full px-2.5 py-1.5 rounded-xl border bg-slate-50 dark:bg-slate-800 font-bold" />
      {onInsertText && (
        <button type="button" onClick={() => onInsertText(`المشروع: ${idea}\nالمشكلة: ${problem}\nالحل: ${solution}\nالجمهور: ${audience}`)} className="w-full py-1.5 rounded-xl bg-indigo-600 text-white font-extrabold">
          + {isAr ? 'إدراج خطة المشروع للسبورة' : 'Insert Canvas to Board'}
        </button>
      )}
    </div>
  );
};

export const ExtraEcoSustainabilityWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [saved, setSaved] = useState(3);
  const items = [
    { icon: '♻️', ar: 'الورق والكرتون', binAr: 'سلة الورق الزرقاء', binEn: 'Paper Bin' },
    { icon: '🧴', ar: 'البلاستيك', binAr: 'سلة التدوير الصفراء', binEn: 'Plastic Bin' },
    { icon: '🔋', ar: 'النفايات الإلكترونية', binAr: 'نقطة جمع متخصصة', binEn: 'E-Waste Point' },
    { icon: '🍏', ar: 'بقايا عضوية (سماد)', binAr: 'سلة السماد العضوي الخضراء', binEn: 'Compost Bin' },
  ];
  const [idx, setIdx] = useState(0);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-xs text-slate-800 dark:text-slate-100">
      <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 flex items-center justify-between font-black">
        <span>🌍 {isAr ? 'نقاط الاستدامة البيئية' : 'Eco Sustainability Score'}</span>
        <span className="tabular-nums text-emerald-700 dark:text-emerald-300">+{formatNum(saved * 10, numeralMode)}</span>
      </div>
      <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-2">
        <div className="text-3xl">{items[idx].icon}</div>
        <div className="font-black text-sm">{isAr ? items[idx].ar : items[idx].binEn}</div>
        <div className="text-emerald-600 font-bold">{isAr ? items[idx].binAr : items[idx].binEn}</div>
        <button type="button" onClick={() => { soundEngine.playCheck(); setSaved((s) => s + 1); setIdx((i) => (i + 1) % items.length); }} className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-extrabold">
          ♻️ {isAr ? 'فرز وتدوير العنصر التالي' : 'Sort & Next Item'}
        </button>
      </div>
    </div>
  );
};

export const ExtraMediaSpeakingWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [stage, setStage] = useState(0);
  const steps = [
    { icon: '🎯', ar: 'المرسل والجمهور والرسالة الإعلامية', en: 'Sender, Audience & Message' },
    { icon: '🗣️', ar: 'نبرة الصوت والتواصل البصري', en: 'Voice Tone & Eye Contact' },
    { icon: '📐', ar: 'بناء العرض (مقدمة ← محتوى ← خاتمة)', en: 'Structure: Hook → Body → Close' },
  ];
  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2 text-xs text-slate-800 dark:text-slate-100">
      {steps.map((s, i) => (
        <button key={i} type="button" onClick={() => { soundEngine.playClick(); setStage(i); }} className={`w-full p-2.5 rounded-2xl border-2 text-start flex items-center gap-2 ${stage === i ? 'bg-indigo-600 text-white border-indigo-800' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          <span className="text-xl">{s.icon}</span>
          <span className="font-black">{isAr ? s.ar : s.en}</span>
        </button>
      ))}
    </div>
  );
};
