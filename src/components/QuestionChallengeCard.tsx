import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, Plus, RotateCw, Sparkles, XCircle } from 'lucide-react';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import {
  CustomGameQuestion,
  QuestionSubject,
  SUBJECT_LABELS,
} from '../data/gameQuestions';

interface QuestionChallengeCardProps {
  language: Language;
  questions: CustomGameQuestion[];
  actionLabelAr: string;
  actionLabelEn: string;
  onSuccess: (q: CustomGameQuestion) => void;
  onWrong?: (q: CustomGameQuestion) => void;
  onOpenQuestionManager?: () => void;
  compact?: boolean;
  defaultEnabled?: boolean;
}

export const QuestionChallengeCard: React.FC<QuestionChallengeCardProps> = ({
  language,
  questions,
  actionLabelAr,
  actionLabelEn,
  onSuccess,
  onWrong,
  onOpenQuestionManager,
  compact = false,
  defaultEnabled = true,
}) => {
  const isAr = language === 'ar';
  const [enabled, setEnabled] = useState(defaultEnabled);
  const [subjectFilter, setSubjectFilter] = useState<'all' | 'custom' | QuestionSubject>('all');
  const [qIndex, setQIndex] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const filtered = useMemo(() => {
    if (subjectFilter === 'all') return questions;
    if (subjectFilter === 'custom') {
      const cust = questions.filter((q) => q.isCustom);
      return cust.length > 0 ? cust : questions;
    }
    const bySub = questions.filter((q) => q.subject === subjectFilter);
    return bySub.length > 0 ? bySub : questions;
  }, [questions, subjectFilter]);

  const currentQ = filtered[qIndex % Math.max(1, filtered.length)];

  useEffect(() => {
    setPickedIdx(null);
    setStatus('idle');
  }, [qIndex, subjectFilter, filtered.length]);

  const handlePick = (idx: number) => {
    if (!currentQ || status === 'correct') return;
    setPickedIdx(idx);
    if (idx === currentQ.answerIdx) {
      setStatus('correct');
      soundEngine.playCheck();
      onSuccess(currentQ);
    } else {
      setStatus('wrong');
      soundEngine.playGentleWrong();
      onWrong?.(currentQ);
    }
  };

  if (!enabled) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 text-xs">
        <div className="flex items-center gap-2 font-bold text-indigo-800 dark:text-indigo-200">
          <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>
            {isAr
              ? 'تفعيل أسئلتي على هذه اللعبة (أجب صح لتنفيذ الحركة!)'
              : 'Enable Question Challenge Mode on this 3D game'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setEnabled(true)}
          className="px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold transition-colors"
        >
          {isAr ? 'تشغيل الأسئلة' : 'Enable Questions'}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-200/90 dark:border-indigo-800/80 shadow-sm ${
        compact ? 'p-3 space-y-2' : 'p-3.5 sm:p-4 space-y-2.5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-600 text-white">
            <Sparkles className="w-3 h-3" />
            <span>{isAr ? actionLabelAr : actionLabelEn}</span>
          </span>
          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value as typeof subjectFilter);
              setQIndex(0);
            }}
            className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold"
          >
            <option value="all">{isAr ? 'كل الأسئلة' : 'All Questions'}</option>
            <option value="custom">⭐ {isAr ? 'أسئلتي المضافة فقط' : 'My Custom Only'}</option>
            {(Object.keys(SUBJECT_LABELS) as QuestionSubject[]).map((sub) => (
              <option key={sub} value={sub}>
                {SUBJECT_LABELS[sub].badge} {isAr ? SUBJECT_LABELS[sub].ar : SUBJECT_LABELS[sub].en}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          {onOpenQuestionManager && (
            <button
              type="button"
              onClick={onOpenQuestionManager}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-extrabold flex items-center gap-1 hover:bg-emerald-100"
            >
              <Plus className="w-3 h-3" />
              <span>{isAr ? 'أضف سؤالاً' : 'Add Question'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setQIndex((i) => i + 1)}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-extrabold flex items-center gap-1"
            title={isAr ? 'سؤال تالي' : 'Next Question'}
          >
            <RotateCw className="w-3 h-3" />
            <span>{isAr ? 'تبديل' : 'Next'}</span>
          </button>
          <button
            type="button"
            onClick={() => setEnabled(false)}
            className="px-2 py-1 rounded-lg text-[11px] font-bold text-slate-500 hover:text-rose-600"
          >
            {isAr ? 'إخفاء' : 'Hide'}
          </button>
        </div>
      </div>

      {currentQ && (
        <>
          <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
            <span className="inline-block me-1.5 text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {SUBJECT_LABELS[currentQ.subject].badge}
            </span>
            {isAr ? currentQ.qAr : currentQ.qEn}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {currentQ.options.map((opt, idx) => {
              const isSelected = pickedIdx === idx;
              const isCorrectChoice = idx === currentQ.answerIdx;
              const showRight = status !== 'idle' && isCorrectChoice;
              const showWrong = status === 'wrong' && isSelected && !isCorrectChoice;
              return (
                <button
                  key={`${currentQ.id}-${idx}`}
                  type="button"
                  onClick={() => handlePick(idx)}
                  className={`px-2.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-all active:scale-95 flex items-center justify-center gap-1.5 ${
                    showRight
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                      : showWrong
                      ? 'bg-rose-500 text-white border-rose-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {showRight && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  {showWrong && <XCircle className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{opt}</span>
                </button>
              );
            })}
          </div>

          {status === 'correct' && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-xs font-extrabold text-emerald-700 dark:text-emerald-200">
              <span>🎉 {isAr ? 'إجابة صحيحة! تم تنفيذ المكافأة على اللعبة 3D!' : 'Correct! 3D Reward Activated!'}</span>
              <button
                type="button"
                onClick={() => setQIndex((i) => i + 1)}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
              >
                {isAr ? 'السؤال التالي ▶' : 'Next ▶'}
              </button>
            </div>
          )}
          {status === 'wrong' && (
            <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
              💡 {isAr ? 'حاول مرة أخرى أو اختر سؤالاً آخر!' : 'Try again or switch question!'}
            </div>
          )}
        </>
      )}
    </div>
  );
};
