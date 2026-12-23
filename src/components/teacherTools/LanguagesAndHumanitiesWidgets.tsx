import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { GoogleMapsInteractive } from './GoogleMapsInteractive';
import { drawDetailedGlobeAtlas } from './globeTextureHelper';

export interface SubjectWidgetCommonProps {
  language: Language;
  numeralMode: NumeralMode;
  onInsertText?: (txt: string) => void;
  hideResult?: boolean;
}

/* ============================================================================
 * 1. ARABIC TOOLS (4)
 * ==========================================================================*/

const HARAKAT_MARKS = [
  { id: 'fatha', char: '\u064E', label: 'فَتْحة', symbol: 'ـَ', sound: 'أَ' },
  { id: 'damma', char: '\u064F', label: 'ضَمّة', symbol: 'ـُ', sound: 'أُ' },
  { id: 'kasra', char: '\u0650', label: 'كَسْرة', symbol: 'ـِ', sound: 'إِ' },
  { id: 'sukun', char: '\u0652', label: 'سُكُون', symbol: 'ـْ', sound: 'أْ' },
  { id: 'shadda', char: '\u0651', label: 'شَدّة', symbol: 'ـّ', sound: 'شَدّ' },
  { id: 'fathatan', char: '\u064B', label: 'تنوين فتح', symbol: 'ـً', sound: 'ـاً' },
  { id: 'dammatan', char: '\u064C', label: 'تنوين ضم', symbol: 'ـٌ', sound: 'ـٌ' },
  { id: 'kasratan', char: '\u064D', label: 'تنوين كسر', symbol: 'ـٍ', sound: 'ـٍ' },
];

const AR_PRESET_WORDS = ['كَتَبَ', 'مَدْرَسَةٌ', 'يَلْعَبُ', 'الْعِلْمُ', 'شَمْسٌ', 'قَمَرٌ'];

function parseArabicGraphemes(word: string): Array<{ base: string; marks: string }> {
  const out: Array<{ base: string; marks: string }> = [];
  for (const ch of Array.from(word)) {
    if (/[\u064B-\u065F\u0670]/.test(ch)) {
      if (out.length > 0) out[out.length - 1].marks += ch;
    } else {
      out.push({ base: ch, marks: '' });
    }
  }
  return out;
}

export const ArabicHarakatWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [rawWord, setRawWord] = useState('مدرسة');
  const [activeMark, setActiveMark] = useState<string>('\u064E');
  const graphemes = useMemo(() => parseArabicGraphemes(rawWord), [rawWord]);

  const applyMarkAt = (idx: number) => {
    soundEngine.playClick();
    const copy = graphemes.map((g, i) => {
      if (i !== idx || g.base.trim() === '') return g;
      if (activeMark === 'CLEAR') return { ...g, marks: '' };
      if (activeMark === '\u0651') {
        const hasShadda = g.marks.includes('\u0651');
        const cleaned = g.marks.replace(/\u0651/g, '');
        return { ...g, marks: hasShadda ? cleaned : '\u0651' + cleaned };
      }
      const keepShadda = g.marks.includes('\u0651') ? '\u0651' : '';
      return { ...g, marks: keepShadda + activeMark };
    });
    setRawWord(copy.map((c) => c.base + c.marks).join(''));
  };

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap items-center gap-1.5">
        <input
          type="text"
          value={rawWord}
          onChange={(e) => setRawWord(e.target.value)}
          placeholder={isAr ? 'اكتب كلمة عربية...' : 'Type Arabic word...'}
          className="flex-1 min-w-[140px] px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-slate-50 dark:bg-slate-800 text-base font-bold text-center"
        />
        <button
          type="button"
          onClick={() => soundEngine.speakText(rawWord, 'ar')}
          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
        >
          🔊 {isAr ? 'نطق' : 'Speak'}
        </button>
        {onInsertText && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playCheck();
              onInsertText(rawWord);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold hover:bg-sky-700"
          >
            + {isAr ? 'للسبورة' : 'Board'}
          </button>
        )}
      </div>

      {/* Harakat Palette */}
      <div className="grid grid-cols-5 gap-1.5">
        {HARAKAT_MARKS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveMark(m.char);
            }}
            className={`py-1.5 px-1 rounded-xl border text-center transition-all ${
              activeMark === m.char
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                : 'bg-emerald-50/70 dark:bg-slate-800 border-emerald-200 dark:border-slate-700 hover:border-emerald-400'
            }`}
          >
            <div className="text-lg font-black leading-none">{m.symbol}</div>
            <div className="text-[10px] font-bold mt-1 truncate">{m.label}</div>
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveMark('CLEAR');
          }}
          className={`py-1.5 px-1 rounded-xl border text-center transition-all ${
            activeMark === 'CLEAR'
              ? 'bg-rose-600 text-white border-rose-700'
              : 'bg-rose-50 dark:bg-slate-800 border-rose-200 dark:border-slate-700 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="text-sm font-black">✕</div>
          <div className="text-[10px] font-bold mt-0.5">{isAr ? 'مسح تشكيل' : 'Clear'}</div>
        </button>
      </div>

      {/* Clickable Letter Tiles */}
      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-2">
          {isAr ? 'اضغط على أي حرف لوضع الحركة المختارة:' : 'Tap any letter to apply selected diacritic:'}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {graphemes.map((g, idx) => (
            <button
              key={`${g.base}-${idx}`}
              type="button"
              onClick={() => applyMarkAt(idx)}
              className="min-w-[44px] h-14 px-2 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-300 dark:border-emerald-700 hover:scale-105 active:scale-95 text-2xl font-black text-emerald-800 dark:text-emerald-300 shadow-sm transition-transform"
            >
              {g.base + g.marks}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold text-slate-500">{isAr ? 'أمثلة:' : 'Presets:'}</span>
        {AR_PRESET_WORDS.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setRawWord(w);
            }}
            className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-emerald-400"
          >
            {w}
          </button>
        ))}
      </div>
    </div>
  );
};

function splitArabicSyllables(word: string): string[] {
  const tokens = parseArabicGraphemes(word).filter((g) => g.base.trim().length > 0);
  if (tokens.length === 0) return [];
  const syllables: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    let chunk = tokens[i].base + tokens[i].marks;
    const next = tokens[i + 1];
    const nextIsSukun = next && next.marks.includes('\u0652');
    const nextIsMadd =
      next &&
      !next.marks &&
      ((next.base === 'ا' && tokens[i].marks.includes('\u064E')) ||
        (next.base === 'و' && tokens[i].marks.includes('\u064F')) ||
        (next.base === 'ي' && tokens[i].marks.includes('\u0650')) ||
        next.base === 'ى');
    if (nextIsSukun || nextIsMadd) {
      chunk += next.base + next.marks;
      i += 2;
    } else {
      i += 1;
    }
    syllables.push(chunk);
  }
  return syllables;
}

const AR_LETTER_BANK = ['بَ', 'تَ', 'مَـ', 'دْرَ', 'سَـ', 'ةٌ', 'كَـ', 'تَـ', 'بَ', 'قَـ', 'لَـ', 'مٌ', 'شَـ', 'مْـ', 'سٌ', 'الْـ'];

export const ArabicSyllablesWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [mode, setMode] = useState<'split' | 'build'>('split');
  const [word, setWord] = useState('مَدْرَسَةٌ');
  const [builtTiles, setBuiltTiles] = useState<string[]>(['مَـ', 'دْرَ', 'سَـ', 'ةٌ']);
  const syllables = useMemo(() => splitArabicSyllables(word), [word]);
  const builtWord = builtTiles.join('').replace(/ـ/g, '');

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setMode('split');
          }}
          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${
            mode === 'split'
              ? 'bg-emerald-600 text-white border-emerald-700'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          ✂️ {isAr ? 'تحليل لمقاطع صوتية' : 'Split Syllables'}
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setMode('build');
          }}
          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${
            mode === 'build'
              ? 'bg-indigo-600 text-white border-indigo-700'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          🧩 {isAr ? 'دمج وتكوين الكلمة' : 'Blend Letters'}
        </button>
      </div>

      {mode === 'split' ? (
        <div className="space-y-3">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-slate-50 dark:bg-slate-800 text-lg font-bold text-center"
            />
            <button
              type="button"
              onClick={() => soundEngine.speakText(word, 'ar')}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
            >
              🔊
            </button>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-slate-800/80 border border-emerald-200 dark:border-emerald-800">
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 mb-2">
              {isAr
                ? `عدد المقاطع الصوتية: ${formatNum(syllables.length, numeralMode)}`
                : `Syllables: ${formatNum(syllables.length, numeralMode)}`}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {syllables.map((syl, idx) => (
                <button
                  key={`${syl}-${idx}`}
                  type="button"
                  onClick={() => soundEngine.speakText(syl, 'ar')}
                  className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-400 text-2xl font-black text-emerald-800 dark:text-emerald-300 shadow-sm hover:scale-105 transition-transform"
                >
                  {syl}
                </button>
              ))}
            </div>
          </div>

          {onInsertText && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playCheck();
                onInsertText(`${word} = ${syllables.join(' / ')}`);
              }}
              className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
            >
              + {isAr ? 'إدراج التحليل على السبورة' : 'Insert Split to Board'}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="p-3 rounded-2xl bg-indigo-50/80 dark:bg-slate-800/80 border border-indigo-200 dark:border-indigo-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 min-h-[40px]">
              {builtTiles.map((t, i) => (
                <button
                  key={`${t}-${i}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setBuiltTiles((prev) => prev.filter((_, idx) => idx !== i));
                  }}
                  title={isAr ? 'اضغط للحذف' : 'Tap to remove'}
                  className="px-3 py-1 rounded-xl bg-white dark:bg-slate-900 border border-indigo-300 font-black text-lg text-indigo-700 dark:text-indigo-300"
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-3 py-1 rounded-xl bg-indigo-600 text-white text-xl font-black">
                {builtWord || '—'}
              </span>
              <button
                type="button"
                onClick={() => soundEngine.speakText(builtWord, 'ar')}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                🔊
              </button>
              <button
                type="button"
                onClick={() => setBuiltTiles([])}
                className="px-2 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold"
              >
                {isAr ? 'مسح' : 'Clear'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {AR_LETTER_BANK.map((tile, idx) => (
              <button
                key={`${tile}-${idx}`}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setBuiltTiles((prev) => [...prev, tile]);
                }}
                className="py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-base font-black"
              >
                {tile}
              </button>
            ))}
          </div>

          {onInsertText && builtWord && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playCheck();
                onInsertText(builtWord);
              }}
              className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
            >
              + {isAr ? 'إدراج الكلمة للسبورة' : 'Insert Word to Board'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

type ArTag = 'none' | 'noun' | 'verb' | 'particle' | 'punct';

const AR_TAG_STYLES: Record<ArTag, { ar: string; cls: string }> = {
  none: { ar: 'عادي', cls: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100' },
  noun: { ar: 'اسم', cls: 'bg-sky-100 dark:bg-sky-900/60 border-sky-500 text-sky-900 dark:text-sky-200' },
  verb: { ar: 'فعل', cls: 'bg-emerald-100 dark:bg-emerald-900/60 border-emerald-500 text-emerald-900 dark:text-emerald-200' },
  particle: { ar: 'حرف', cls: 'bg-amber-100 dark:bg-amber-900/60 border-amber-500 text-amber-900 dark:text-amber-200' },
  punct: { ar: 'إملاء/ترقيم', cls: 'bg-rose-100 dark:bg-rose-900/60 border-rose-500 text-rose-900 dark:text-rose-200' },
};

export const ArabicGrammarWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [sentence, setSentence] = useState('يقرأ التلميذُ الكتابَ في المكتبةِ !');
  const [brush, setBrush] = useState<ArTag>('noun');
  const [tags, setTags] = useState<Record<number, ArTag>>({
    0: 'verb',
    1: 'noun',
    2: 'noun',
    3: 'particle',
    4: 'noun',
    5: 'punct',
  });
  const words = useMemo(() => sentence.trim().split(/\s+/).filter(Boolean), [sentence]);

  const counts = useMemo(() => {
    const c = { noun: 0, verb: 0, particle: 0 };
    words.forEach((_, idx) => {
      const t = tags[idx];
      if (t === 'noun') c.noun++;
      if (t === 'verb') c.verb++;
      if (t === 'particle') c.particle++;
    });
    return c;
  }, [words, tags]);

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <input
        type="text"
        value={sentence}
        onChange={(e) => {
          setSentence(e.target.value);
          setTags({});
        }}
        className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
      />

      {/* Brush selector */}
      <div className="flex flex-wrap gap-1.5">
        {(['noun', 'verb', 'particle', 'punct', 'none'] as ArTag[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setBrush(t);
            }}
            className={`px-2.5 py-1 rounded-xl border-2 text-xs font-extrabold transition-all ${AR_TAG_STYLES[t].cls} ${
              brush === t ? 'ring-2 ring-indigo-500 scale-105' : 'opacity-80'
            }`}
          >
            {AR_TAG_STYLES[t].ar}
          </button>
        ))}
      </div>

      {/* Interactive words */}
      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap gap-2 justify-center">
        {words.map((w, idx) => {
          const tg = tags[idx] || 'none';
          return (
            <button
              key={`${w}-${idx}`}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTags((prev) => ({ ...prev, [idx]: brush }));
              }}
              className={`px-3 py-2 rounded-2xl border-2 text-base font-black transition-all hover:scale-105 ${AR_TAG_STYLES[tg].cls}`}
            >
              <div>{w}</div>
              {tg !== 'none' && (
                <div className="text-[10px] font-bold opacity-80">{AR_TAG_STYLES[tg].ar}</div>
              )}
            </button>
          );
        })}
      </div>

      {/* Hamza / Punctuation quick insert */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1">
          {['أ', 'إ', 'آ', 'ؤ', 'ئ', 'ة', '،', '؟', '!', '؛'].map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSentence((prev) => `${prev.trim()} ${ch}`);
              }}
              className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-black hover:border-indigo-400"
            >
              {ch}
            </button>
          ))}
        </div>
        <div className="font-bold text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
          {isAr
            ? `أسماء: ${formatNum(counts.noun, numeralMode)} | أفعال: ${formatNum(counts.verb, numeralMode)} | حروف: ${formatNum(counts.particle, numeralMode)}`
            : `Nouns: ${counts.noun} | Verbs: ${counts.verb}`}
        </div>
      </div>

      {onInsertText && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playCheck();
            onInsertText(sentence);
          }}
          className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إدراج الجملة على السبورة' : 'Insert Sentence to Board'}
        </button>
      )}
    </div>
  );
};

export const ArabicWritingLinesWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [sampleText, setSampleText] = useState('بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ — أ ب ت ث ج ح خ');
  const [fontSize, setFontSize] = useState(34);
  const [lineGap, setLineGap] = useState(74);
  const [showGuides, setShowGuides] = useState(true);

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
        />
        <label className="text-[11px] font-bold flex items-center gap-1">
          <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} />
          {isAr ? 'خطوط التوجيه' : 'Guides'}
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label className="flex items-center gap-2">
          <span>{isAr ? `حجم الخط: ${formatNum(fontSize, numeralMode)}` : `Size: ${fontSize}`}</span>
          <input type="range" min={22} max={52} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="flex-1" />
        </label>
        <label className="flex items-center gap-2">
          <span>{isAr ? `تباعد الأسطر: ${formatNum(lineGap, numeralMode)}` : `Gap: ${lineGap}`}</span>
          <input type="range" min={54} max={104} value={lineGap} onChange={(e) => setLineGap(Number(e.target.value))} className="flex-1" />
        </label>
      </div>

      {/* Ruled Arabic Calligraphy Sheet */}
      <div className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-[#FFFDF7] dark:bg-slate-900 p-3 space-y-2 overflow-hidden">
        {[0, 1, 2].map((rowIdx) => (
          <div
            key={rowIdx}
            style={{ height: lineGap }}
            className="relative flex items-center px-3"
          >
            {showGuides && (
              <>
                <div className="absolute left-0 right-0 top-[22%] border-t border-dashed border-sky-300/80" />
                <div className="absolute left-0 right-0 top-[68%] border-t-2 border-rose-400/85" />
                <div className="absolute left-0 right-0 top-[88%] border-t border-dashed border-amber-400/70" />
              </>
            )}
            <div
              style={{ fontSize }}
              className={`relative z-10 w-full leading-none font-bold select-text [font-family:'Amiri','Cairo',serif] ${
                rowIdx === 0
                  ? 'text-slate-900 dark:text-white'
                  : rowIdx === 1
                  ? 'text-slate-400/60 dark:text-slate-500/50'
                  : 'text-transparent'
              }`}
            >
              {sampleText}
            </div>
          </div>
        ))}
      </div>

      {onInsertText && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playCheck();
            onInsertText(sampleText);
          }}
          className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إدراج النص على السبورة' : 'Insert Sample to Board'}
        </button>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. ENGLISH TOOLS (4)
 * ==========================================================================*/

const PHONICS_ITEMS = [
  { key: 'Aa', word: 'Apple', ipa: '/æ/', hint: 'Short A' },
  { key: 'Bb', word: 'Ball', ipa: '/b/', hint: 'Bilabial' },
  { key: 'Cc', word: 'Cat', ipa: '/k/', hint: 'Hard C' },
  { key: 'Dd', word: 'Dog', ipa: '/d/', hint: 'Alveolar' },
  { key: 'Ee', word: 'Elephant', ipa: '/ɛ/', hint: 'Short E' },
  { key: 'Ff', word: 'Fish', ipa: '/f/', hint: 'Fricative' },
  { key: 'Gg', word: 'Goat', ipa: '/g/', hint: 'Hard G' },
  { key: 'Hh', word: 'Hat', ipa: '/h/', hint: 'Glottal' },
  { key: 'Ii', word: 'Igloo', ipa: '/ɪ/', hint: 'Short I' },
  { key: 'Oo', word: 'Octopus', ipa: '/ɒ/', hint: 'Short O' },
  { key: 'Uu', word: 'Umbrella', ipa: '/ʌ/', hint: 'Short U' },
  { key: 'sh', word: 'Ship', ipa: '/ʃ/', hint: 'Digraph' },
  { key: 'ch', word: 'Chair', ipa: '/tʃ/', hint: 'Digraph' },
  { key: 'th', word: 'Think', ipa: '/θ/', hint: 'Digraph' },
  { key: 'ph', word: 'Phone', ipa: '/f/', hint: 'Digraph' },
  { key: 'ee', word: 'Tree', ipa: '/iː/', hint: 'Long E' },
];

export const EnglishPhonicsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [selected, setSelected] = useState(PHONICS_ITEMS[0]);
  const [flipped, setFlipped] = useState(false);

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      {/* Interactive Flip Card */}
      <div
        onClick={() => {
          soundEngine.playClick();
          setFlipped((v) => !v);
        }}
        className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-950/60 border-2 border-sky-300 dark:border-sky-700 cursor-pointer flex items-center justify-between gap-4 shadow-sm"
      >
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            {flipped ? `${selected.hint} · ${selected.ipa}` : isAr ? 'اضغط لقلب البطاقة' : 'Tap Card to Flip'}
          </div>
          <div className="text-4xl font-black text-indigo-700 dark:text-indigo-300 mt-0.5">
            {flipped ? selected.word : selected.key}
          </div>
        </div>
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => soundEngine.speakText(`${selected.key}. ${selected.word}`, 'en')}
            className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
          >
            🔊 {isAr ? 'نطق' : 'Speak'}
          </button>
          {onInsertText && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playCheck();
                onInsertText(`${selected.key} — ${selected.word}`);
              }}
              className="px-2.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
            >
              +
            </button>
          )}
        </div>
      </div>

      {/* Letter & Digraph Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
        {PHONICS_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setSelected(item);
              setFlipped(false);
              soundEngine.speakText(item.word, 'en');
            }}
            className={`py-2 rounded-xl border text-sm font-black transition-all ${
              selected.key === item.key
                ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
            }`}
          >
            {item.key}
          </button>
        ))}
      </div>
    </div>
  );
};

const EN_ONSETS = ['c', 'b', 's', 'm', 'p', 't', 'sh', 'st', 'bl'];
const EN_VOWELS = ['a', 'e', 'i', 'o', 'u', 'ee', 'oo', 'ai'];
const EN_CODAS = ['t', 'p', 'n', 'g', 'ck', 'nd', 'st', 'm'];

export const EnglishWordBuilderWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [tiles, setTiles] = useState<string[]>(['c', 'a', 't']);
  const word = tiles.join('');

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-3 rounded-2xl bg-sky-50/80 dark:bg-slate-800 border-2 border-sky-200 dark:border-sky-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {tiles.map((t, i) => (
            <button
              key={`${t}-${i}`}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTiles((prev) => prev.filter((_, idx) => idx !== i));
              }}
              className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-indigo-400 text-2xl font-black text-indigo-700 dark:text-indigo-300"
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="px-3 py-1 rounded-xl bg-indigo-600 text-white text-xl font-black tracking-wide">
            {word || '—'}
          </span>
          <button
            type="button"
            onClick={() => soundEngine.speakText(word, 'en')}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
          >
            🔊 {isAr ? 'نطق' : 'Read'}
          </button>
          <button
            type="button"
            onClick={() => setTiles([])}
            className="px-2.5 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-1">
          <span className="text-[10px] font-black text-sky-600 w-14 self-center">Onsets:</span>
          {EN_ONSETS.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTiles((prev) => [...prev, o]);
              }}
              className="px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-900/50 text-sky-900 dark:text-sky-200 font-black text-sm hover:scale-105"
            >
              {o}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          <span className="text-[10px] font-black text-rose-600 w-14 self-center">Vowels:</span>
          {EN_VOWELS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTiles((prev) => [...prev, v]);
              }}
              className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-900/50 text-rose-900 dark:text-rose-200 font-black text-sm hover:scale-105"
            >
              {v}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          <span className="text-[10px] font-black text-emerald-600 w-14 self-center">Endings:</span>
          {EN_CODAS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTiles((prev) => [...prev, c]);
              }}
              className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200 font-black text-sm hover:scale-105"
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {onInsertText && word && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playCheck();
            onInsertText(word);
          }}
          className="w-full py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إدراج الكلمة للسبورة' : 'Insert Word to Board'}
        </button>
      )}
    </div>
  );
};

export const EnglishFourLinesWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [text, setText] = useState('Aa Bb Cc Dd — Apple, Sun, Sky');
  const [fontSize, setFontSize] = useState(34);

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border border-sky-300 dark:border-sky-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
        />
        <label className="text-[11px] font-bold flex items-center gap-1.5">
          <span>{formatNum(fontSize, numeralMode)}px</span>
          <input type="range" min={22} max={48} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
        </label>
      </div>

      {/* Classic 4-line Guide */}
      <div className="rounded-2xl border-2 border-sky-200 dark:border-sky-800 bg-[#FFFDF7] dark:bg-slate-900 p-3 space-y-3">
        {[0, 1].map((row) => (
          <div key={row} className="relative h-20 flex items-center px-2">
            {/* 1. Top Ascender Line (Blue) */}
            <div className="absolute left-0 right-0 top-[14%] border-t-2 border-sky-400" />
            {/* 2. Mid x-height Line (Dashed Red/Blue) */}
            <div className="absolute left-0 right-0 top-[42%] border-t border-dashed border-sky-400/80" />
            {/* 3. Baseline (Solid Red) */}
            <div className="absolute left-0 right-0 top-[70%] border-t-2 border-rose-500" />
            {/* 4. Descender Line (Blue) */}
            <div className="absolute left-0 right-0 top-[92%] border-t border-sky-400/75" />
            <div
              style={{ fontSize }}
              className={`relative z-10 w-full leading-none font-semibold tracking-wide [font-family:'Plus_Jakarta_Sans',sans-serif] ${
                row === 0 ? 'text-slate-900 dark:text-white' : 'text-slate-400/55'
              }`}
            >
              {text}
            </div>
          </div>
        ))}
      </div>

      {onInsertText && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playCheck();
            onInsertText(text);
          }}
          className="w-full py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إدراج النص للسبورة' : 'Insert to Board'}
        </button>
      )}
    </div>
  );
};

interface SentenceChallenge {
  id: string;
  target: string[];
  tense: string;
}

const EN_SENTENCES: SentenceChallenge[] = [
  { id: 's1', target: ['She', 'reads', 'a', 'book', 'every', 'day', '.'], tense: 'Present Simple' },
  { id: 's2', target: ['They', 'are', 'playing', 'football', 'now', '.'], tense: 'Present Continuous' },
  { id: 's3', target: ['Did', 'you', 'finish', 'your', 'homework', '?'], tense: 'Past Question' },
];

export const EnglishGrammarTilesWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [challengeIdx, setChallengeIdx] = useState(0);
  const current = EN_SENTENCES[challengeIdx];
  const [pool, setPool] = useState<string[]>(() => [...current.target].sort(() => 0.5 - Math.random()));
  const [picked, setPicked] = useState<string[]>([]);

  const loadChallenge = (idx: number) => {
    soundEngine.playClick();
    setChallengeIdx(idx);
    const t = EN_SENTENCES[idx].target;
    setPool([...t].reverse());
    setPicked([]);
  };

  const isCorrect = picked.length === current.target.length && picked.every((w, i) => w === current.target[i]);

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1">
          {EN_SENTENCES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => loadChallenge(idx)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border ${
                challengeIdx === idx
                  ? 'bg-indigo-600 text-white border-indigo-700'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {s.tense}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => soundEngine.speakText(picked.join(' ') || current.target.join(' '), 'en')}
          className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold"
        >
          🔊
        </button>
      </div>

      {/* Assembled Sentence */}
      <div
        className={`min-h-[54px] p-2.5 rounded-2xl border-2 flex flex-wrap items-center gap-1.5 ${
          isCorrect
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500'
            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
        }`}
      >
        {picked.length === 0 && (
          <span className="text-xs text-slate-400 font-semibold">
            {isAr ? 'اضغط على البطاقات بالترتيب الصحيح:' : 'Click word tiles below in order:'}
          </span>
        )}
        {picked.map((w, idx) => (
          <button
            key={`${w}-${idx}`}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPicked((prev) => prev.filter((_, i) => i !== idx));
              setPool((prev) => [...prev, w]);
            }}
            className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-indigo-400 text-sm font-black"
          >
            {w}
          </button>
        ))}
        {isCorrect && <span className="ml-auto text-emerald-600 font-black text-xs">✓ Correct!</span>}
      </div>

      {/* Available Tiles */}
      <div className="flex flex-wrap gap-1.5">
        {pool.map((w, idx) => (
          <button
            key={`${w}-pool-${idx}`}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPool((prev) => prev.filter((_, i) => i !== idx));
              setPicked((prev) => [...prev, w]);
            }}
            className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-300 dark:border-indigo-700 text-sm font-bold hover:scale-105"
          >
            {w}
          </button>
        ))}
      </div>

      {onInsertText && picked.length > 0 && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playCheck();
            onInsertText(picked.join(' '));
          }}
          className="w-full py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إدراج الجملة للسبورة' : 'Insert Sentence to Board'}
        </button>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. GEOGRAPHY TOOLS (3) — including Real Three.js 3D Globe + fallback
 * ==========================================================================*/

interface GlobeLandmark {
  id: string;
  ar: string;
  en: string;
  lat: number;
  lon: number;
  color: string;
}

const GLOBE_PINS: GlobeLandmark[] = [
  { id: 'egypt', ar: 'مصر / النيل', en: 'Egypt / Nile', lat: 26.8, lon: 30.8, color: '#F59E0B' },
  { id: 'europe', ar: 'أوروبا', en: 'Europe', lat: 48.8, lon: 10.0, color: '#38BDF8' },
  { id: 'asia', ar: 'آسيا', en: 'Asia', lat: 35.0, lon: 100.0, color: '#10B981' },
  { id: 'americas', ar: 'الأمريكتان', en: 'Americas', lat: 19.0, lon: -99.0, color: '#F43F5E' },
  { id: 'pacific', ar: 'المحيط الهادئ', en: 'Pacific Ocean', lat: 0, lon: -155, color: '#A855F7' },
];

export const GeographyGlobe3DWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [viewMode, setViewMode] = useState<'gmaps' | 'globe3d'>('gmaps');
  const mountRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef({ x: 0.36, y: -0.58 });
  const zoomRef = useRef(2.65);
  const [webglFailed, setWebglFailed] = useState(false);
  const [activePin, setActivePin] = useState<GlobeLandmark>(GLOBE_PINS[0]);
  const [autoSpin, setAutoSpin] = useState(true);
  const autoSpinRef = useRef(true);
  autoSpinRef.current = autoSpin;

  useEffect(() => {
    if (viewMode !== 'globe3d') return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 280;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = zoomRef.current;

    // High-resolution 2048x1024 realistic coastlines, rivers, borders & labels
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 2048;
    texCanvas.height = 1024;
    const ctx = texCanvas.getContext('2d');
    if (ctx) {
      drawDetailedGlobeAtlas(ctx, 2048, 1024, language);
    }

    const globeTex = new THREE.CanvasTexture(texCanvas);
    globeTex.colorSpace = THREE.SRGBColorSpace;
    globeTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const globeGeo = new THREE.SphereGeometry(1, 64, 48);
    const globeMat = new THREE.MeshStandardMaterial({
      map: globeTex,
      roughness: 0.48,
      metalness: 0.06,
    });
    const globeGroup = new THREE.Group();
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeMesh);

    // Subtle atmospheric rim halo
    const atmoGeo = new THREE.SphereGeometry(1.035, 48, 36);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: '#38BDF8',
      transparent: true,
      opacity: 0.13,
      side: THREE.BackSide,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Pins on globe surface (pinhead + thin stem)
    GLOBE_PINS.forEach((pin) => {
      const phi = (90 - pin.lat) * (Math.PI / 180);
      const theta = (pin.lon + 180) * (Math.PI / 180);
      const x = -Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);
      const pinMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 16, 16),
        new THREE.MeshBasicMaterial({ color: pin.color })
      );
      pinMesh.position.set(x * 1.028, y * 1.028, z * 1.028);
      globeGroup.add(pinMesh);
    });

    scene.add(globeGroup);
    scene.add(new THREE.AmbientLight('#FFFFFF', 0.92));
    const dirLight = new THREE.DirectionalLight('#FFFBEB', 1.15);
    dirLight.position.set(3.5, 2.2, 4);
    scene.add(dirLight);
    const rimLight = new THREE.DirectionalLight('#7DD3FC', 0.35);
    rimLight.position.set(-3, -1, -3);
    scene.add(rimLight);

    let raf = 0;
    const renderLoop = () => {
      if (autoSpinRef.current) rotRef.current.y += 0.0028;
      globeGroup.rotation.x = rotRef.current.x;
      globeGroup.rotation.y = rotRef.current.y;
      camera.position.z = zoomRef.current;
      renderer?.render(scene, camera);
      raf = requestAnimationFrame(renderLoop);
    };
    raf = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(raf);
      globeGeo.dispose();
      globeMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      globeTex.dispose();
      renderer?.dispose();
    };
  }, [viewMode, language]);

  const focusPin = (pin: GlobeLandmark) => {
    soundEngine.playClick();
    setActivePin(pin);
    setAutoSpin(false);
    rotRef.current.x = (pin.lat * Math.PI) / 180;
    rotRef.current.y = ((-pin.lon - 90) * Math.PI) / 180;
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      {/* Mode Switcher: Live Detailed Google Maps vs High-Detail 3D Globe */}
      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setViewMode('gmaps');
          }}
          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
            viewMode === 'gmaps'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
          }`}
        >
          🛰️ {isAr ? 'خريطة Google التفصيلية (الأكثر وضوحاً)' : 'Detailed Google Maps'}
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setViewMode('globe3d');
          }}
          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
            viewMode === 'globe3d'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
          }`}
        >
          🌐 {isAr ? 'كرة أرضية 3D عالية الدقة' : 'HD 3D Globe'}
        </button>
      </div>

      {viewMode === 'gmaps' ? (
        <GoogleMapsInteractive
          language={isAr ? 'ar' : 'en'}
          numeralMode={numeralMode}
          defaultCenter={{ lat: 24, lng: 28 }}
          defaultZoom={3}
          defaultLayer="hybrid"
          heightClass="h-[290px]"
          showSearch={true}
          showPinComposer={true}
          showRegions={true}
          onFallbackRequested={() => setViewMode('globe3d')}
        />
      ) : (
        <>
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              const startX = e.clientX;
              const startY = e.clientY;
              const origX = rotRef.current.x;
              const origY = rotRef.current.y;
              setAutoSpin(false);
              const onMove = (ev: PointerEvent) => {
                rotRef.current.y = origY + (ev.clientX - startX) * 0.01;
                rotRef.current.x = Math.max(-1.2, Math.min(1.2, origX + (ev.clientY - startY) * 0.01));
              };
              const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
              };
              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
            }}
            className="relative h-[290px] rounded-2xl overflow-hidden bg-gradient-to-b from-slate-950 via-sky-950 to-slate-900 border border-sky-700 cursor-grab active:cursor-grabbing touch-none"
          >
            {!webglFailed ? (
              <div ref={mountRef} className="w-full h-full" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                🌍 {isAr ? 'عرض الكرة الأرضية البديل' : '2D Globe View'}
              </div>
            )}
            <div className="absolute top-2 left-2 flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  zoomRef.current = Math.max(1.55, zoomRef.current - 0.25);
                }}
                className="w-7 h-7 rounded-lg bg-slate-900/80 text-white font-black border border-white/20 cursor-pointer"
              >
                +
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  zoomRef.current = Math.min(4.2, zoomRef.current + 0.25);
                }}
                className="w-7 h-7 rounded-lg bg-slate-900/80 text-white font-black border border-white/20 cursor-pointer"
              >
                -
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoSpin((v) => !v);
                }}
                className={`px-2 h-7 rounded-lg text-[10px] font-extrabold border border-white/20 cursor-pointer ${
                  autoSpin ? 'bg-emerald-600 text-white' : 'bg-slate-900/80 text-slate-200'
                }`}
              >
                {autoSpin ? (isAr ? 'دوران مستمر' : 'Spinning') : isAr ? 'متوقف' : 'Paused'}
              </button>
            </div>
            <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-950/80 text-white text-[11px] font-bold tabular-nums">
              📍 {isAr ? activePin.ar : activePin.en} ({formatNum(activePin.lat, numeralMode)}°,{' '}
              {formatNum(activePin.lon, numeralMode)}°)
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {GLOBE_PINS.map((pin) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => focusPin(pin)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                  activePin.id === pin.id
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                📍 {isAr ? pin.ar : pin.en}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const GeographyMapsPinsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';

  return (
    <GoogleMapsInteractive
      language={isAr ? 'ar' : 'en'}
      numeralMode={numeralMode}
      defaultCenter={{ lat: 26.8, lng: 32.5 }}
      defaultZoom={5}
      defaultLayer="hybrid"
      heightClass="h-[300px]"
      showSearch={true}
      showPinComposer={true}
      showRegions={true}
    />
  );
};

const COMPASS_DIRS = [
  { deg: 0, ar: 'شمال (N)', en: 'North (N)' },
  { deg: 45, ar: 'شمال شرق (NE)', en: 'Northeast (NE)' },
  { deg: 90, ar: 'شرق (E)', en: 'East (E)' },
  { deg: 135, ar: 'جنوب شرق (SE)', en: 'Southeast (SE)' },
  { deg: 180, ar: 'جنوب (S)', en: 'South (S)' },
  { deg: 225, ar: 'جنوب غرب (SW)', en: 'Southwest (SW)' },
  { deg: 270, ar: 'غرب (W)', en: 'West (W)' },
  { deg: 315, ar: 'شمال غرب (NW)', en: 'Northwest (NW)' },
];

export const GeographyCompassTerrainWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [heading, setHeading] = useState(45);
  const [elevation, setElevation] = useState(1250);

  const dirMeta = COMPASS_DIRS.reduce((best, curr) => {
    const diffCurr = Math.min(Math.abs(curr.deg - heading), 360 - Math.abs(curr.deg - heading));
    const diffBest = Math.min(Math.abs(best.deg - heading), 360 - Math.abs(best.deg - heading));
    return diffCurr < diffBest ? curr : best;
  }, COMPASS_DIRS[0]);

  const terrainLabel =
    elevation > 1500
      ? isAr ? 'جبال مرتفعة (بارد)' : 'High Mountains (Cold)'
      : elevation > 500
      ? isAr ? 'هضبة معتدلة' : 'Plateau (Mild)'
      : isAr ? 'سهل ساحلي / وادي دافئ' : 'Coastal Plain / Valley (Warm)';

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        {/* Interactive Compass Rose */}
        <div className="flex flex-col items-center p-3 rounded-2xl bg-sky-50/70 dark:bg-slate-800 border border-sky-200 dark:border-sky-800">
          <svg viewBox="0 0 120 120" className="w-36 h-36">
            <circle cx="60" cy="60" r="52" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
            <text x="60" y="18" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#DC2626">N</text>
            <text x="60" y="109" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">S</text>
            <text x="106" y="64" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">E</text>
            <text x="14" y="64" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">W</text>
            <g transform={`rotate(${heading} 60 60)`}>
              <polygon points="60,22 66,60 54,60" fill="#EF4444" />
              <polygon points="60,98 66,60 54,60" fill="#475569" />
              <circle cx="60" cy="60" r="4.5" fill="#0F172A" />
            </g>
          </svg>
          <div className="text-xs font-black text-sky-700 dark:text-sky-300 tabular-nums mt-1">
            {isAr ? dirMeta.ar : dirMeta.en} · {formatNum(heading, numeralMode)}°
          </div>
          <input
            type="range"
            min={0}
            max={359}
            value={heading}
            onChange={(e) => setHeading(Number(e.target.value))}
            className="w-full mt-2"
          />
        </div>

        {/* Terrain Elevation Profile */}
        <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200 dark:border-amber-800 space-y-2">
          <div className="text-xs font-black">{isAr ? 'مؤشر التضاريس والارتفاع' : 'Terrain & Elevation'}</div>
          <svg viewBox="0 0 140 70" className="w-full h-24 rounded-xl bg-gradient-to-b from-sky-200 to-sky-50 dark:from-slate-900 dark:to-slate-800">
            <polygon points="0,70 35,45 75,18 110,48 140,62 140,70" fill="#92400E" opacity="0.8" />
            <polygon points="65,26 75,18 85,27" fill="#FFFFFF" />
            <circle cx={20 + (elevation / 2500) * 90} cy={62 - (elevation / 2500) * 44} r="4" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
          </svg>
          <div className="text-xs font-extrabold text-amber-800 dark:text-amber-300 tabular-nums">
            {formatNum(elevation, numeralMode)} m — {terrainLabel}
          </div>
          <input
            type="range"
            min={0}
            max={2500}
            step={50}
            value={elevation}
            onChange={(e) => setElevation(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. HISTORY & SOCIAL STUDIES TOOLS (3)
 * ==========================================================================*/

interface TimelineNode {
  id: string;
  year: number;
  title: string;
  detail: string;
}

export const HistoryTimelineWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [nodes, setNodes] = useState<TimelineNode[]>([
    { id: 't1', year: -3100, title: isAr ? 'توحيد القطرين' : 'Unification of Egypt', detail: isAr ? 'الملك مينا وبداية الأسرات' : 'King Narmer / Dynasty I' },
    { id: 't2', year: 622, title: isAr ? 'الهجرة النبوية' : 'The Hijrah', detail: isAr ? 'بداية التقويم الهجري' : 'Start of Hijri Calendar' },
    { id: 't3', year: 1869, title: isAr ? 'افتتاح قناة السويس' : 'Suez Canal Opening', detail: isAr ? 'ممر ملاحي عالمي' : 'Global maritime link' },
    { id: 't4', year: 1973, title: isAr ? 'انتصار أكتوبر' : 'October Victory', detail: isAr ? 'عبور قناة السويس واسترداد الأرض' : 'Crossing of Suez Canal' },
  ]);
  const [selectedId, setSelectedId] = useState('t1');
  const [newYear, setNewYear] = useState('2024');
  const [newTitle, setNewTitle] = useState('');

  const sorted = useMemo(() => [...nodes].sort((a, b) => a.year - b.year), [nodes]);
  const active = sorted.find((n) => n.id === selectedId) || sorted[0];

  const formatYear = (y: number) =>
    y < 0
      ? `${formatNum(Math.abs(y), numeralMode)} ${isAr ? 'ق.م' : 'BCE'}`
      : `${formatNum(y, numeralMode)} ${isAr ? 'م' : 'CE'}`;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap gap-1.5">
        <input
          type="number"
          value={newYear}
          onChange={(e) => setNewYear(e.target.value)}
          className="w-24 px-2 py-1 rounded-xl border border-amber-300 dark:border-amber-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold tabular-nums"
          placeholder="Year"
        />
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder={isAr ? 'أضف حدثاً تاريخياً جديداً...' : 'Add historical milestone...'}
          className="flex-1 min-w-[140px] px-2.5 py-1 rounded-xl border border-amber-300 dark:border-amber-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
        />
        <button
          type="button"
          onClick={() => {
            if (!newTitle.trim()) return;
            soundEngine.playCheck();
            const id = `t-${Date.now()}`;
            setNodes((prev) => [...prev, { id, year: Number(newYear) || 2000, title: newTitle.trim(), detail: isAr ? 'حدث مضاف' : 'Custom milestone' }]);
            setSelectedId(id);
            setNewTitle('');
          }}
          className="px-3 py-1 rounded-xl bg-amber-600 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إضافة' : 'Add'}
        </button>
      </div>

      {/* Horizontal Timeline Bar */}
      <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200 dark:border-amber-800 overflow-x-auto">
        <div className="relative flex items-center justify-between gap-3 min-w-[440px] py-3">
          <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1 bg-amber-400/70 rounded-full" />
          {sorted.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedId(n.id);
              }}
              className={`relative z-10 px-2.5 py-1.5 rounded-xl border-2 text-center transition-all ${
                active?.id === n.id
                  ? 'bg-amber-600 text-white border-amber-800 scale-105 shadow-md'
                  : 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700'
              }`}
            >
              <div className="text-[10px] font-black tabular-nums">{formatYear(n.year)}</div>
              <div className="text-[11px] font-bold truncate max-w-[110px]">{n.title}</div>
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-amber-700 dark:text-amber-400">{formatYear(active.year)}</div>
            <div className="text-sm font-black">{active.title}</div>
            <div className="text-xs text-slate-500">{active.detail}</div>
          </div>
          {onInsertText && (
            <button
              type="button"
              onClick={() => onInsertText(`${formatYear(active.year)} — ${active.title}`)}
              className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold shrink-0"
            >
              + {isAr ? 'للسبورة' : 'Board'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const HistoryRoutesEventsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [routeId, setRouteId] = useState<'nile' | 'silk' | 'trade'>('nile');
  const [step, setStep] = useState(1);

  const routes = {
    nile: {
      titleAr: 'مسار الحضارة على ضفاف النيل',
      titleEn: 'Nile Civilization Route',
      stops: [
        { x: 53, y: 42, ar: 'طيبة (الأقصر)', en: 'Thebes' },
        { x: 53, y: 31, ar: 'منف (الجيزة)', en: 'Memphis' },
        { x: 52, y: 20, ar: 'الإسكندرية', en: 'Alexandria' },
      ],
    },
    silk: {
      titleAr: 'طريق الحرير التجاري التاريخي',
      titleEn: 'Historic Silk Road',
      stops: [
        { x: 82, y: 25, ar: 'الصين', en: 'China' },
        { x: 66, y: 24, ar: 'سمرقند وبغداد', en: 'Samarkand' },
        { x: 54, y: 24, ar: 'الشام ومصر', en: 'Levant & Egypt' },
      ],
    },
    trade: {
      titleAr: 'الرحلات البحرية الكبرى',
      titleEn: 'Maritime Exploration',
      stops: [
        { x: 46, y: 20, ar: 'أوروبا', en: 'Europe' },
        { x: 49, y: 44, ar: 'رأس الرجاء الصالح', en: 'Cape of Good Hope' },
        { x: 71, y: 29, ar: 'الهند', en: 'India' },
      ],
    },
  };

  const current = routes[routeId];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap gap-1.5">
        {(['nile', 'silk', 'trade'] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setRouteId(id);
              setStep(1);
            }}
            className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border ${
              routeId === id
                ? 'bg-amber-600 text-white border-amber-700'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? routes[id].titleAr : routes[id].titleEn}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 100 56" className="w-full h-48 rounded-2xl border border-amber-300 dark:border-amber-800 bg-[#FEF7E5] dark:bg-slate-900">
        <path d="M44,10 L86,12 L88,36 L44,48 Z" fill="#FDE68A" opacity="0.55" stroke="#D97706" strokeWidth="0.4" />
        <polyline
          points={current.stops.slice(0, step + 1).map((s) => `${s.x},${s.y}`).join(' ')}
          fill="none"
          stroke="#DC2626"
          strokeWidth="1.2"
          strokeDasharray="2 1"
        />
        {current.stops.map((s, idx) => (
          <g key={idx}>
            <circle cx={s.x} cy={s.y} r={idx <= step ? 2.2 : 1.4} fill={idx <= step ? '#DC2626' : '#94A3B8'} stroke="#FFF" strokeWidth="0.5" />
            <text x={s.x} y={s.y - 3.2} textAnchor="middle" fontSize="3.2" fontWeight="bold" fill="#78350F">
              {`${formatNum(idx + 1, numeralMode)}. ${isAr ? s.ar : s.en}`}
            </text>
          </g>
        ))}
      </svg>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % current.stops.length)}
          className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-extrabold"
        >
          {isAr ? 'تتبع المحطة التالية ➔' : 'Next Historical Stop ➔'}
        </button>
        <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
          {isAr ? current.stops[step].ar : current.stops[step].en}
        </span>
      </div>
    </div>
  );
};

export const SocialStudiesBoardWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'resources' | 'map' | 'timeline'>('resources');
  const [selectedRes, setSelectedRes] = useState(0);

  const resources = [
    { icon: '🌾', ar: 'الزراعة والموارد المائية', en: 'Agriculture & Water', share: 38, noteAr: 'الدلتا والوادي ومحاصيل الغذاء', noteEn: 'Delta, valley & food crops' },
    { icon: '⚡', ar: 'الطاقة المتجددة والتعدين', en: 'Energy & Minerals', share: 32, noteAr: 'طاقة شمسية ورياح وغاز طبيعي', noteEn: 'Solar, wind & natural gas' },
    { icon: '🏭', ar: 'الصناعة والخدمات والتجارة', en: 'Industry & Services', share: 30, noteAr: 'مناطق صناعية ونقل بحري', noteEn: 'Industrial hubs & logistics' },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        {[
          { id: 'resources' as const, ar: '📊 الموارد والسكان', en: '📊 Resources' },
          { id: 'map' as const, ar: '📍 الخريطة والدبابيس', en: '📍 Map & Pins' },
          { id: 'timeline' as const, ar: '⏳ الخط الزمني', en: '⏳ Timeline' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setTab(t.id);
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${
              tab === t.id
                ? 'bg-amber-600 text-white border-amber-700'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      {tab === 'resources' && (
        <div className="space-y-2.5">
          {resources.map((r, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedRes(idx)}
              className={`w-full p-2.5 rounded-2xl border text-start transition-all ${
                selectedRes === idx
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-500'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black">
                <span>{r.icon} {isAr ? r.ar : r.en}</span>
                <span className="tabular-nums">{formatNum(r.share, numeralMode)}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 mt-1.5 overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${r.share}%` }} />
              </div>
              <div className="text-[11px] text-slate-500 mt-1">{isAr ? r.noteAr : r.noteEn}</div>
            </button>
          ))}
        </div>
      )}
      {tab === 'map' && <GeographyMapsPinsWidget language={language} numeralMode={numeralMode} />}
      {tab === 'timeline' && <HistoryTimelineWidget language={language} numeralMode={numeralMode} />}
    </div>
  );
};

/* ============================================================================
 * 5. PHILOSOPHY, RELIGION, CIVIC TOOLS (6)
 * ==========================================================================*/

export const PhilosophyArgumentWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [premise1, setPremise1] = useState(isAr ? 'كل إنسان مفكر يسعى إلى المعرفة.' : 'All rational beings seek knowledge.');
  const [premise2, setPremise2] = useState(isAr ? 'الطالب إنسان مفكر.' : 'A student is a rational being.');
  const [evidence, setEvidence] = useState(isAr ? 'الملاحظة والبحث والتجربة العلمية.' : 'Observation and inquiry.');
  const [conclusion, setConclusion] = useState(isAr ? 'إذن الطالب يسعى إلى المعرفة.' : 'Therefore, a student seeks knowledge.');

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div className="p-2.5 rounded-2xl bg-indigo-50/70 dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800">
        <div className="text-[10px] font-black text-indigo-600 dark:text-indigo-400">
          1. {isAr ? 'المقدمة الكبرى' : 'Major Premise'}
        </div>
        <input type="text" value={premise1} onChange={(e) => setPremise1(e.target.value)} className="w-full mt-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold" />
      </div>

      <div className="p-2.5 rounded-2xl bg-sky-50/70 dark:bg-slate-800 border border-sky-200 dark:border-sky-800">
        <div className="text-[10px] font-black text-sky-600 dark:text-sky-400">
          2. {isAr ? 'المقدمة الصغرى' : 'Minor Premise'}
        </div>
        <input type="text" value={premise2} onChange={(e) => setPremise2(e.target.value)} className="w-full mt-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold" />
      </div>

      <div className="p-2.5 rounded-2xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200 dark:border-amber-800">
        <div className="text-[10px] font-black text-amber-600 dark:text-amber-400">
          3. {isAr ? 'الدليل والبرهان' : 'Evidence & Reasoning'}
        </div>
        <input type="text" value={evidence} onChange={(e) => setEvidence(e.target.value)} className="w-full mt-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold" />
      </div>

      <div className="p-2.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border-2 border-emerald-500">
        <div className="text-[10px] font-black text-emerald-700 dark:text-emerald-300">
          ∴ {isAr ? 'النتيجة المنطقية' : 'Logical Conclusion'}
        </div>
        <input type="text" value={conclusion} onChange={(e) => setConclusion(e.target.value)} className="w-full mt-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 text-xs font-black" />
      </div>

      {onInsertText && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playCheck();
            onInsertText(`${premise1}\n+ ${premise2}\n∴ ${conclusion}`);
          }}
          className="w-full py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إدراج الحجة المنطقية للسبورة' : 'Insert Argument to Board'}
        </button>
      )}
    </div>
  );
};

export const PhilosophyScaleWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [leftPoints, setLeftPoints] = useState<string[]>([isAr ? 'يسرّع البحث' : 'Speeds up research']);
  const [rightPoints, setRightPoints] = useState<string[]>([isAr ? 'يتطلب التحقق من المصادر' : 'Requires source checking']);
  const [input, setInput] = useState('');

  const tiltDeg = Math.max(-18, Math.min(18, (rightPoints.length - leftPoints.length) * 6));

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isAr ? 'أضف فكرة أو رأياً للميزان...' : 'Add viewpoint...'}
          className="flex-1 px-2.5 py-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
        />
        <button
          type="button"
          onClick={() => {
            if (!input.trim()) return;
            soundEngine.playClick();
            setLeftPoints((p) => [...p, input.trim()]);
            setInput('');
          }}
          className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold"
        >
          + {isAr ? 'مؤيد' : 'Pro'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!input.trim()) return;
            soundEngine.playClick();
            setRightPoints((p) => [...p, input.trim()]);
            setInput('');
          }}
          className="px-2.5 py-1 rounded-xl bg-rose-600 text-white text-xs font-bold"
        >
          + {isAr ? 'معارض/نقد' : 'Con'}
        </button>
      </div>

      {/* Visual Balance Beam */}
      <div className="flex flex-col items-center py-2">
        <div
          style={{ transform: `rotate(${tiltDeg}deg)` }}
          className="w-4/5 h-2 rounded-full bg-indigo-600 transition-transform duration-300 relative"
        >
          <span className="absolute -left-2 -top-2 w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-black flex items-center justify-center tabular-nums">
            {formatNum(leftPoints.length, numeralMode)}
          </span>
          <span className="absolute -right-2 -top-2 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center tabular-nums">
            {formatNum(rightPoints.length, numeralMode)}
          </span>
        </div>
        <div className="w-3 h-5 bg-slate-500 rounded-b-md" />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
          <div className="font-black text-emerald-700 dark:text-emerald-300">{isAr ? 'الرأي الأول / المزايا' : 'Side A / Pros'}</div>
          {leftPoints.map((pt, idx) => (
            <div key={idx} className="flex items-center justify-between gap-1 bg-white dark:bg-slate-900 px-2 py-1 rounded-lg">
              <span className="truncate">{pt}</span>
              <button type="button" onClick={() => setLeftPoints((p) => p.filter((_, i) => i !== idx))} className="text-rose-500 font-bold">×</button>
            </div>
          ))}
        </div>
        <div className="p-2.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-1">
          <div className="font-black text-rose-700 dark:text-rose-300">{isAr ? 'الرأي الثاني / النقد' : 'Side B / Cons'}</div>
          {rightPoints.map((pt, idx) => (
            <div key={idx} className="flex items-center justify-between gap-1 bg-white dark:bg-slate-900 px-2 py-1 rounded-lg">
              <span className="truncate">{pt}</span>
              <button type="button" onClick={() => setRightPoints((p) => p.filter((_, i) => i !== idx))} className="text-rose-500 font-bold">×</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const REL_CARDS = [
  { id: 'r1', type: 'قرآن كريم', text: '﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾', value: 'طلب العلم والدعاء', hint: 'سورة طه - الآية 114' },
  { id: 'r2', type: 'حديث شريف', text: '«إنما بُعثتُ لأُتممَ مكارمَ الأخلاقِ»', value: 'حسن الخلق', hint: 'حديث نبوي شريف' },
  { id: 'r3', type: 'قيمة إيمانية', text: '﴿ وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ ﴾', value: 'التعاون والإيجابية', hint: 'سورة المائدة - الآية 2' },
];

export const ReligionScriptureCardsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [idx, setIdx] = useState(0);
  const [highlightWord, setHighlightWord] = useState<string | null>(null);
  const card = REL_CARDS[idx];
  const words = card.text.split(/\s+/);

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        {REL_CARDS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setIdx(i);
              setHighlightWord(null);
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${
              idx === i
                ? 'bg-emerald-700 text-white border-emerald-800'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {c.value}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-slate-800 dark:to-emerald-950/50 border-2 border-emerald-300 dark:border-emerald-700 text-center space-y-2">
        <div className="text-[11px] font-black text-emerald-700 dark:text-emerald-300">
          {card.type} · {card.hint}
        </div>
        <div className="flex flex-wrap justify-center gap-1.5 py-2">
          {words.map((w, wi) => (
            <button
              key={wi}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHighlightWord(highlightWord === w ? null : w);
              }}
              className={`px-2 py-1 rounded-xl text-xl font-black [font-family:'Amiri','Cairo',serif] transition-all ${
                highlightWord === w
                  ? 'bg-amber-300 text-slate-950 scale-105 shadow-sm'
                  : 'hover:bg-white/60 dark:hover:bg-slate-800'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
        <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
          {isAr ? `القيمة المستفادة: ${card.value}` : `Key Value: ${card.value}`}
        </div>
      </div>

      {onInsertText && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playCheck();
            onInsertText(`${card.text}\n(${card.value})`);
          }}
          className="w-full py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إدراج البطاقة للسبورة' : 'Insert Card to Board'}
        </button>
      )}
    </div>
  );
};

export const ReligionValuesTreeWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [checked, setChecked] = useState<Record<string, boolean>>({ v1: true, v2: true });
  const values = [
    { id: 'v1', ar: 'الصدق في القول والعمل', icon: '🌟' },
    { id: 'v2', ar: 'الأمانة وحفظ الحقوق', icon: '🤝' },
    { id: 'v3', ar: 'بر الوالدين واحترام الكبير', icon: '💚' },
    { id: 'v4', ar: 'المحافظة على الصلاة', icon: '🕌' },
    { id: 'v5', ar: 'التعاون وإماطة الأذى', icon: '🌿' },
    { id: 'v6', ar: 'النظافة والنظام', icon: '✨' },
  ];
  const score = values.filter((v) => checked[v.id]).length;

  return (
    <div dir="rtl" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs font-black">
        <span>🌳 {isAr ? 'شجرة وسُلّم القيم والأعمال' : 'Values Tree & Ladder'}</span>
        <span className="tabular-nums text-emerald-700 dark:text-emerald-300">
          {formatNum(score, numeralMode)} / {formatNum(values.length, numeralMode)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {values.map((v) => {
          const active = Boolean(checked[v.id]);
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                soundEngine.playCheck();
                setChecked((prev) => ({ ...prev, [v.id]: !prev[v.id] }));
              }}
              className={`p-2.5 rounded-2xl border-2 text-start flex items-center gap-2 transition-all ${
                active
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <span className="text-xl">{v.icon}</span>
              <span className="text-xs font-extrabold">{v.ar}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const CivicSymbolsWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [selected, setSelected] = useState<'flag' | 'constitution' | 'institutions'>('flag');

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        {[
          { id: 'flag' as const, ar: '🏳️ العلم والشعار', en: '🏳️ Flag & Emblem' },
          { id: 'constitution' as const, ar: '📜 الدستور والقانون', en: '📜 Constitution' },
          { id: 'institutions' as const, ar: '🏛️ مؤسسات الدولة', en: '🏛️ Institutions' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelected(item.id);
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${
              selected === item.id
                ? 'bg-rose-600 text-white border-rose-700'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? item.ar : item.en}
          </button>
        ))}
      </div>

      {selected === 'flag' && (
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="w-40 mx-auto rounded-lg overflow-hidden border border-slate-400 shadow">
            <div className="h-6 bg-red-600" />
            <div className="h-6 bg-white flex items-center justify-center text-amber-500 text-xs font-black">🦅</div>
            <div className="h-6 bg-black" />
          </div>
          <div className="text-xs font-bold text-center">
            {isAr
              ? 'الأحمر: الكفاح والتضحية · الأبيض: السلام والنقاء · الأسود: التخلص من الظلم · النسر: القوة والشجاعة'
              : 'Red: Sacrifice · White: Peace · Black: Overcoming injustice · Eagle: Strength'}
          </div>
        </div>
      )}

      {selected === 'constitution' && (
        <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200 dark:border-amber-800 text-xs space-y-1.5">
          <div className="font-black text-sm">{isAr ? 'مبادئ الدستور والمواطنة' : 'Constitution & Citizenship'}</div>
          <div>• {isAr ? 'المساواة أمام القانون وتكافؤ الفرص للجميع.' : 'Equality before the law and equal opportunity.'}</div>
          <div>• {isAr ? 'احترام حرية التعبير والرأي في إطار القانون.' : 'Freedom of expression within civic responsibility.'}</div>
        </div>
      )}

      {selected === 'institutions' && (
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          {[
            { icon: '⚖️', ar: 'السلطة القضائية', en: 'Judiciary', descAr: 'تطبيق العدالة', descEn: 'Justice' },
            { icon: '🏛️', ar: 'السلطة التشريعية', en: 'Legislature', descAr: 'سنّ القوانين', descEn: 'Laws' },
            { icon: '🏢', ar: 'السلطة التنفيذية', en: 'Executive', descAr: 'إدارة الخدمات', descEn: 'Services' },
          ].map((b, i) => (
            <div key={i} className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-2xl">{b.icon}</div>
              <div className="font-black mt-1">{isAr ? b.ar : b.en}</div>
              <div className="text-[10px] text-slate-500">{isAr ? b.descAr : b.descEn}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface CivicScenario {
  id: string;
  ar: string;
  en: string;
  answer: 'right' | 'duty';
}

const CIVIC_SCENARIOS: CivicScenario[] = [
  { id: 'c1', ar: 'الحصول على تعليم جيد ورعاية صحية في المدرسة', en: 'Receiving quality education & healthcare', answer: 'right' },
  { id: 'c2', ar: 'الحفاظ على نظافة الفصل والممتلكات العامة', en: 'Keeping classrooms & public property clean', answer: 'duty' },
  { id: 'c3', ar: 'احترام إشارات المرور وقواعد النظام', en: 'Following traffic rules & public order', answer: 'duty' },
  { id: 'c4', ar: 'التعبير عن الرأي بأدب واحترام في حوار الفصل', en: 'Expressing opinions respectfully in class', answer: 'right' },
];

export const CivicRightsMatrixWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'ok' | 'try'>('none');
  const current = CIVIC_SCENARIOS[idx];

  const check = (choice: 'right' | 'duty') => {
    if (choice === current.answer) {
      soundEngine.playCheck();
      setFeedback('ok');
    } else {
      soundEngine.playGentleWrong();
      setFeedback('try');
    }
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-center space-y-2">
        <div className="text-[11px] font-black text-rose-600 dark:text-rose-400">
          {isAr ? 'صنّف الموقف التالي:' : 'Classify this civic scenario:'}
        </div>
        <div className="text-sm font-black">{isAr ? current.ar : current.en}</div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => check('right')}
          className="py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black"
        >
          🛡️ {isAr ? 'حق من الحقوق' : 'Civic Right'}
        </button>
        <button
          type="button"
          onClick={() => check('duty')}
          className="py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black"
        >
          🤝 {isAr ? 'واجب ومسؤولية' : 'Civic Duty'}
        </button>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className={`font-black ${feedback === 'ok' ? 'text-emerald-600' : feedback === 'try' ? 'text-amber-600' : 'text-slate-400'}`}>
          {feedback === 'ok'
            ? isAr ? '✓ إجابة صحيحة وممتازة!' : '✓ Correct!'
            : feedback === 'try'
            ? isAr ? 'فكّر مرة أخرى!' : 'Try again!'
            : ''}
        </span>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setIdx((i) => (i + 1) % CIVIC_SCENARIOS.length);
            setFeedback('none');
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 font-extrabold"
        >
          {isAr ? 'الموقف التالي ➔' : 'Next Scenario ➔'}
        </button>
      </div>
    </div>
  );
};
