import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Car,
  Flame,
  ListChecks,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { CustomGameQuestion } from '../data/gameQuestions';
import { soundEngine } from '../utils/soundEngine';

interface SharedGameProps {
  language: Language;
  numeralMode: NumeralMode;
  questions: CustomGameQuestion[];
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  onOpenQuestionManager: () => void;
}

/* ============================================================================
 * 1. CAR RACE QUIZ (🏎️ سباق السيارات)
 * ============================================================================ */
export const CarRaceGame: React.FC<SharedGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const [cars, setCars] = useState([
    { id: 'red', nameAr: 'الصاروخ الأحمر', nameEn: 'Red Racer', color: '#EF4444', accent: '#FECACA', pos: 1 },
    { id: 'sky', nameAr: 'البرق الأزرق', nameEn: 'Sky Bolt', color: '#0EA5E9', accent: '#BAE6FD', pos: 1 },
    { id: 'emerald', nameAr: 'النمر الأخضر', nameEn: 'Emerald Turbo', color: '#10B981', accent: '#A7F3D0', pos: 0 },
  ]);
  const [activeLane, setActiveLane] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [winnerName, setWinnerName] = useState<string | null>(null);
  const finishLine = 8;

  const q = questions[qIdx % Math.max(1, questions.length)];

  const handleAnswer = (optIdx: number) => {
    if (!q || winnerName || pickedIdx === q.answerIdx) return;
    setPickedIdx(optIdx);
    const activeCar = cars[activeLane];
    if (optIdx === q.answerIdx) {
      soundEngine.playCarHonkZoom();
      soundEngine.playCheck();
      const nextPos = Math.min(finishLine, activeCar.pos + 1);
      setCars((prev) => prev.map((c, idx) => (idx === activeLane ? { ...c, pos: nextPos } : c)));
      const label = language === 'ar' ? activeCar.nameAr : activeCar.nameEn;
      onAwardPoints?.(15, true, `🏎️ ${label} +15`);
      if (nextPos >= finishLine) {
        setWinnerName(label);
        onCelebrate();
        soundEngine.playTrophyFanfare();
      } else {
        window.setTimeout(() => {
          setPickedIdx(null);
          setQIdx((i) => i + 1);
          setActiveLane((l) => (l + 1) % cars.length);
        }, 700);
      }
    } else {
      soundEngine.playGentleWrong();
      onAwardPoints?.(0, false, language === 'ar' ? 'حاول مجدداً للانطلاق!' : 'Try again to boost!');
    }
  };

  const resetRace = () => {
    setCars((prev) => prev.map((c) => ({ ...c, pos: 0 })));
    setWinnerName(null);
    setPickedIdx(null);
    setActiveLane(0);
    setQIdx((i) => i + 1);
    soundEngine.playWhistle();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
          <Car className="w-5 h-5 text-rose-500" />
          <span>{language === 'ar' ? 'سباق السيارات بالأسئلة' : 'Question-Powered Car Race'}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenQuestionManager}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-xs font-extrabold flex items-center gap-1"
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'تعديل الأسئلة' : 'Edit Questions'}</span>
          </button>
          <button
            type="button"
            onClick={resetRace}
            className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'سباق جديد' : 'Restart Race'}</span>
          </button>
        </div>
      </div>

      {/* Highway Track */}
      <div className="p-3 sm:p-4 rounded-2xl bg-slate-800 border-4 border-slate-700 shadow-inner space-y-2.5">
        {cars.map((car, laneIdx) => {
          const pct = Math.min(92, 4 + (car.pos / finishLine) * 86);
          const isTurn = laneIdx === activeLane && !winnerName;
          return (
            <div
              key={car.id}
              onClick={() => !winnerName && setActiveLane(laneIdx)}
              className={`relative h-14 rounded-xl bg-slate-900/90 border-2 transition-all cursor-pointer overflow-hidden flex items-center px-3 ${
                isTurn ? 'border-amber-400 ring-2 ring-amber-400/40' : 'border-slate-700'
              }`}
            >
              {/* Dashed road line */}
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-slate-600/70 pointer-events-none" />
              {/* Checkered finish strip */}
              <div className="absolute right-3 inset-y-1 w-3 rounded bg-gradient-to-b from-white via-slate-900 to-white opacity-75 pointer-events-none" />
              {/* Lane name */}
              <span className="relative z-10 text-[11px] font-black text-white/90 bg-slate-950/75 px-2 py-0.5 rounded-lg">
                {language === 'ar' ? car.nameAr : car.nameEn} ({formatNum(car.pos, numeralMode)}/{formatNum(finishLine, numeralMode)})
              </span>
              {/* Moving Car SVG */}
              <div
                className="absolute top-1/2 -translate-y-1/2 transition-all duration-500 z-20"
                style={{ left: `${pct}%` }}
              >
                <svg width="52" height="32" viewBox="0 0 64 38" className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]">
                  <path d="M10 18 L18 7 H42 L51 18 Z" fill={car.color} stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
                  <path d="M21 10 H39 L45 17 H17 Z" fill={car.accent} opacity="0.9" />
                  <rect x="4" y="17" width="55" height="12" rx="5" fill={car.color} stroke="#FFFFFF" strokeWidth="2" />
                  <circle cx="17" cy="30" r="6" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
                  <circle cx="46" cy="30" r="6" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {winnerName ? (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-950/70 dark:to-yellow-950/50 border-2 border-amber-400 text-center space-y-2">
          <div className="text-3xl">🏆 🏎️ 🎉</div>
          <div className="text-lg font-black text-amber-900 dark:text-amber-100">
            {language === 'ar' ? `بطل السباق: ${winnerName}!` : `Race Champion: ${winnerName}!`}
          </div>
          <button
            type="button"
            onClick={resetRace}
            className="px-5 py-2 rounded-xl bg-amber-500 text-white font-black text-xs shadow"
          >
            {language === 'ar' ? 'ابدأ جولة جديدة' : 'New Race'}
          </button>
        </div>
      ) : q ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-200 dark:border-slate-700 shadow-md space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200">
              🏎️ {language === 'ar' ? `دور: ${cars[activeLane].nameAr}` : `Turn: ${cars[activeLane].nameEn}`}
            </span>
            <span className="text-slate-400 font-mono-num">
              {formatNum((qIdx % questions.length) + 1, numeralMode)} / {formatNum(questions.length, numeralMode)}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white text-center">
            {language === 'ar' ? q.qAr : q.qEn}
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {q.options.map((opt, idx) => {
              const isPicked = pickedIdx === idx;
              const isRight = idx === q.answerIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  className={`py-3 px-4 rounded-xl border-2 font-black text-sm sm:text-base transition-all active:scale-95 ${
                    pickedIdx === null
                      ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-sky-50'
                      : isRight
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : isPicked
                      ? 'bg-rose-500 text-white border-rose-600'
                      : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 opacity-60'
                  }`}
                >
                  {formatNum(opt, numeralMode)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* ============================================================================
 * 2. MONSTER TAP HUNT (👾 مطاردة الوحوش اللطيفة)
 * ============================================================================ */
const CUTE_MONSTERS = [
  { bg: '#2DD4BF', dark: '#0D9488', eye: 2, horn: '#FDE047', label: 'بوبو' },
  { bg: '#A855F7', dark: '#6B21A8', eye: 1, horn: '#F472B6', label: 'توتو' },
  { bg: '#FB7185', dark: '#BE123C', eye: 2, horn: '#38BDF8', label: 'ميمي' },
  { bg: '#FBBF24', dark: '#B45309', eye: 3, horn: '#34D399', label: 'زوزو' },
];

export const MonsterTapGame: React.FC<SharedGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const q = questions[qIdx % Math.max(1, questions.length)];

  const handleMonsterTap = (idx: number) => {
    if (!q || picked === q.answerIdx) return;
    setPicked(idx);
    if (idx === q.answerIdx) {
      soundEngine.playMonsterGiggle();
      soundEngine.playCheck();
      setScore((s) => s + 15);
      onCelebrate();
      onAwardPoints?.(15, true, language === 'ar' ? '👾 أمسكت بالوحش الصحيح! +15' : '👾 Right Monster Caught! +15');
      window.setTimeout(() => {
        setPicked(null);
        setQIdx((i) => i + 1);
      }, 900);
    } else {
      soundEngine.playGentleWrong();
      onAwardPoints?.(0, false, language === 'ar' ? 'الوحش الخطأ! جرب وحشاً آخر' : 'Oops! Tap another monster');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
          <Sparkles className="w-5 h-5 text-violet-500" />
          <span>{language === 'ar' ? 'مطاردة الوحوش اللطيفة — اضغط على الوحش صاحب الإجابة!' : 'Cute Monster Tap — Tap the monster holding the right answer!'}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-xs font-black font-mono-num">
            ⭐ {formatNum(score, numeralMode)}
          </span>
          <button
            type="button"
            onClick={onOpenQuestionManager}
            className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-xs font-extrabold"
          >
            {language === 'ar' ? '+ أسئلة' : '+ Questions'}
          </button>
        </div>
      </div>

      {q && (
        <div className="p-5 rounded-3xl bg-gradient-to-b from-violet-50 to-sky-50 dark:from-slate-900 dark:to-slate-950 border-2 border-violet-200 dark:border-slate-700 shadow-lg space-y-5">
          <div className="text-center space-y-1">
            <div className="text-[11px] font-bold text-violet-600 dark:text-violet-400 font-mono-num">
              {language === 'ar' ? 'سؤال' : 'Question'} {formatNum((qIdx % questions.length) + 1, numeralMode)} / {formatNum(questions.length, numeralMode)}
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {language === 'ar' ? q.qAr : q.qEn}
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {q.options.map((opt, idx) => {
              const m = CUTE_MONSTERS[idx % CUTE_MONSTERS.length];
              const isPicked = picked === idx;
              const isRight = idx === q.answerIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleMonsterTap(idx)}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all active:scale-95 ${
                    picked === null
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-violet-400 hover:-translate-y-1 shadow-md'
                      : isRight
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-500 ring-2 ring-emerald-400 scale-105'
                      : isPicked
                      ? 'bg-rose-100 dark:bg-rose-950/60 border-rose-400 opacity-75'
                      : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 opacity-60'
                  }`}
                >
                  {/* Answer speech sign */}
                  <div className="w-full py-1.5 px-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-sm shadow">
                    {formatNum(opt, numeralMode)}
                  </div>
                  {/* Cute Monster SVG */}
                  <svg width="74" height="74" viewBox="0 0 80 80" className="drop-shadow-md">
                    <path d="M22 24 L15 9 L30 19 Z" fill={m.horn} stroke="#FFFFFF" strokeWidth="2" />
                    <path d="M58 24 L65 9 L50 19 Z" fill={m.horn} stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="14" y="18" width="52" height="50" rx="22" fill={m.bg} stroke="#FFFFFF" strokeWidth="2.5" />
                    {m.eye === 1 ? (
                      <>
                        <circle cx="40" cy="36" r="10" fill="#FFFFFF" />
                        <circle cx="40" cy="36" r="5" fill="#0F172A" />
                        <circle cx="42" cy="34" r="1.8" fill="#FFFFFF" />
                      </>
                    ) : m.eye === 3 ? (
                      <>
                        <circle cx="26" cy="37" r="6" fill="#FFFFFF" />
                        <circle cx="40" cy="32" r="7" fill="#FFFFFF" />
                        <circle cx="54" cy="37" r="6" fill="#FFFFFF" />
                        <circle cx="26" cy="37" r="3" fill="#0F172A" />
                        <circle cx="40" cy="32" r="3.5" fill="#0F172A" />
                        <circle cx="54" cy="37" r="3" fill="#0F172A" />
                      </>
                    ) : (
                      <>
                        <circle cx="30" cy="37" r="7" fill="#FFFFFF" />
                        <circle cx="50" cy="37" r="7" fill="#FFFFFF" />
                        <circle cx="30" cy="37" r="3.5" fill="#0F172A" />
                        <circle cx="50" cy="37" r="3.5" fill="#0F172A" />
                      </>
                    )}
                    <path d="M28 51 Q40 60 52 51" stroke={m.dark} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    <polygon points="34,53 37,58 40,54" fill="#FFFFFF" />
                    <polygon points="40,54 43,58 46,53" fill="#FFFFFF" />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. TEAM BATTLE DUEL (⚔️ تحدي الفريقين)
 * ============================================================================ */
export const TeamBattleGame: React.FC<SharedGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [streakA, setStreakA] = useState(0);
  const [streakB, setStreakB] = useState(0);
  const [turn, setTurn] = useState<'A' | 'B'>('A');
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = 100;

  const q = questions[qIdx % Math.max(1, questions.length)];
  const winnerTeam = scoreA >= goal ? 'A' : scoreB >= goal ? 'B' : null;

  const answerForTeam = (idx: number) => {
    if (!q || winnerTeam || picked === q.answerIdx) return;
    setPicked(idx);
    const activeStreak = turn === 'A' ? streakA : streakB;
    if (idx === q.answerIdx) {
      const gained = activeStreak >= 2 ? 25 : 15;
      soundEngine.playCheck();
      if (turn === 'A') {
        const nextScore = scoreA + gained;
        setScoreA(nextScore);
        setStreakA((s) => s + 1);
        setStreakB(0);
        if (nextScore >= goal) {
          onCelebrate();
          soundEngine.playTrophyFanfare();
        }
      } else {
        const nextScore = scoreB + gained;
        setScoreB(nextScore);
        setStreakB((s) => s + 1);
        setStreakA(0);
        if (nextScore >= goal) {
          onCelebrate();
          soundEngine.playTrophyFanfare();
        }
      }
      onAwardPoints?.(gained, true, `${turn === 'A' ? (language === 'ar' ? 'فريق الأبطال' : 'Team A') : language === 'ar' ? 'فريق النجوم' : 'Team B'} +${gained}`);
      window.setTimeout(() => {
        setPicked(null);
        setQIdx((i) => i + 1);
        setTurn((t) => (t === 'A' ? 'B' : 'A'));
      }, 850);
    } else {
      soundEngine.playGentleWrong();
      if (turn === 'A') setStreakA(0);
      else setStreakB(0);
      onAwardPoints?.(0, false, language === 'ar' ? 'انتقل الدور للفريق المنافس!' : 'Turn passes to rival team!');
      window.setTimeout(() => {
        setPicked(null);
        setTurn((t) => (t === 'A' ? 'B' : 'A'));
      }, 750);
    }
  };

  const resetDuel = () => {
    setScoreA(0);
    setScoreB(0);
    setStreakA(0);
    setStreakB(0);
    setTurn('A');
    setPicked(null);
    setQIdx((i) => i + 1);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
          <Swords className="w-5 h-5 text-indigo-600" />
          <span>{language === 'ar' ? 'تحدي الفريقين المباشر (الهدف ١٠٠ نقطة)' : 'Team Battle Duel (First to 100 pts)'}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenQuestionManager}
            className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-xs font-extrabold"
          >
            {language === 'ar' ? '+ أسئلة' : '+ Questions'}
          </button>
          <button
            type="button"
            onClick={resetDuel}
            className="px-3 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'جولة جديدة' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Duel Scoreboard */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => !winnerTeam && setTurn('A')}
          className={`p-4 rounded-2xl border-2 text-start transition-all ${
            turn === 'A' && !winnerTeam
              ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 ring-2 ring-sky-400/40 shadow-md'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-black text-sky-700 dark:text-sky-300">
              🔵 {language === 'ar' ? 'فريق الأبطال' : 'Blue Heroes'}
            </span>
            {streakA >= 2 && (
              <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 text-[10px] font-black flex items-center gap-0.5">
                <Flame className="w-3 h-3 text-orange-500" />
                ×{formatNum(streakA, numeralMode)}
              </span>
            )}
          </div>
          <div className="text-3xl font-black font-mono-num text-slate-900 dark:text-white mt-1">
            {formatNum(scoreA, numeralMode)}
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 mt-2 overflow-hidden">
            <div className="h-full bg-sky-500 transition-all duration-300" style={{ width: `${Math.min(100, (scoreA / goal) * 100)}%` }} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => !winnerTeam && setTurn('B')}
          className={`p-4 rounded-2xl border-2 text-start transition-all ${
            turn === 'B' && !winnerTeam
              ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 ring-2 ring-rose-400/40 shadow-md'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-black text-rose-700 dark:text-rose-300">
              🔴 {language === 'ar' ? 'فريق النجوم' : 'Rose Stars'}
            </span>
            {streakB >= 2 && (
              <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 text-[10px] font-black flex items-center gap-0.5">
                <Flame className="w-3 h-3 text-orange-500" />
                ×{formatNum(streakB, numeralMode)}
              </span>
            )}
          </div>
          <div className="text-3xl font-black font-mono-num text-slate-900 dark:text-white mt-1">
            {formatNum(scoreB, numeralMode)}
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 mt-2 overflow-hidden">
            <div className="h-full bg-rose-500 transition-all duration-300" style={{ width: `${Math.min(100, (scoreB / goal) * 100)}%` }} />
          </div>
        </button>
      </div>

      {winnerTeam ? (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-950/70 dark:to-yellow-950/60 border-2 border-amber-400 text-center space-y-2">
          <Trophy className="w-10 h-10 text-amber-600 mx-auto" />
          <div className="text-xl font-black text-amber-900 dark:text-amber-100">
            {winnerTeam === 'A'
              ? language === 'ar' ? '🏆 مبروك لفريق الأبطال الفوز!' : '🏆 Blue Heroes Win!'
              : language === 'ar' ? '🏆 مبروك لفريق النجوم الفوز!' : '🏆 Rose Stars Win!'}
          </div>
          <button
            type="button"
            onClick={resetDuel}
            className="px-5 py-2 rounded-xl bg-amber-500 text-white text-xs font-black"
          >
            {language === 'ar' ? 'تحدٍّ جديد' : 'Play Again'}
          </button>
        </div>
      ) : q ? (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-200 dark:border-slate-700 shadow-md space-y-4">
          <div className="text-center text-xs font-black text-indigo-600 dark:text-indigo-400">
            {turn === 'A'
              ? language === 'ar' ? '🔵 دور فريق الأبطال الآن' : '🔵 Blue Heroes Turn'
              : language === 'ar' ? '🔴 دور فريق النجوم الآن' : '🔴 Rose Stars Turn'}
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white text-center">
            {language === 'ar' ? q.qAr : q.qEn}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {q.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => answerForTeam(idx)}
                className={`py-3.5 px-4 rounded-xl border-2 font-black text-base transition-all active:scale-95 ${
                  picked === null
                    ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-indigo-50'
                    : idx === q.answerIdx
                    ? 'bg-emerald-500 text-white border-emerald-600'
                    : picked === idx
                    ? 'bg-rose-500 text-white border-rose-600'
                    : 'bg-slate-100 dark:bg-slate-800 opacity-50'
                }`}
              >
                {formatNum(opt, numeralMode)}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* ============================================================================
 * 4. QUICK SORT ARENA (🧺 ساحة الفرز السريع)
 * ============================================================================ */
interface SortDeck {
  id: 'evenodd' | 'sunmoon' | 'vowels' | 'living';
  titleAr: string;
  titleEn: string;
  leftAr: string;
  leftEn: string;
  rightAr: string;
  rightEn: string;
  items: Array<{ label: string; bucket: 'left' | 'right' }>;
}

const SORT_DECKS: SortDeck[] = [
  {
    id: 'evenodd',
    titleAr: 'زوجي أم فردي',
    titleEn: 'Even or Odd',
    leftAr: 'عدد زوجي',
    leftEn: 'Even Number',
    rightAr: 'عدد فردي',
    rightEn: 'Odd Number',
    items: [
      { label: '١٢', bucket: 'left' },
      { label: '١٧', bucket: 'right' },
      { label: '٢٤', bucket: 'left' },
      { label: '٣٥', bucket: 'right' },
      { label: '٤٨', bucket: 'left' },
      { label: '٦٣', bucket: 'right' },
      { label: '٨٠', bucket: 'left' },
      { label: '٩٩', bucket: 'right' },
    ],
  },
  {
    id: 'sunmoon',
    titleAr: 'لام شمسية أم قمرية',
    titleEn: 'Sun vs Moon Lam',
    leftAr: '☀️ لام شمسية',
    leftEn: '☀️ Sun Lam',
    rightAr: '🌙 لام قمرية',
    rightEn: '🌙 Moon Lam',
    items: [
      { label: 'الشمس', bucket: 'left' },
      { label: 'القمر', bucket: 'right' },
      { label: 'التفاح', bucket: 'left' },
      { label: 'الكتاب', bucket: 'right' },
      { label: 'السماء', bucket: 'left' },
      { label: 'البحر', bucket: 'right' },
      { label: 'النجم', bucket: 'left' },
      { label: 'الورد', bucket: 'right' },
    ],
  },
  {
    id: 'vowels',
    titleAr: 'حروف العلة والساكنة',
    titleEn: 'Vowels vs Consonants',
    leftAr: 'Vowel (صوتي)',
    leftEn: 'Vowel (A E I O U)',
    rightAr: 'Consonant (ساكن)',
    rightEn: 'Consonant',
    items: [
      { label: 'A', bucket: 'left' },
      { label: 'B', bucket: 'right' },
      { label: 'E', bucket: 'left' },
      { label: 'K', bucket: 'right' },
      { label: 'I', bucket: 'left' },
      { label: 'M', bucket: 'right' },
      { label: 'O', bucket: 'left' },
      { label: 'T', bucket: 'right' },
    ],
  },
  {
    id: 'living',
    titleAr: 'كائن حي أم غير حي',
    titleEn: 'Living vs Non-Living',
    leftAr: '🌱 كائن حي',
    leftEn: '🌱 Living Thing',
    rightAr: '🪨 غير حي',
    rightEn: '🪨 Non-Living',
    items: [
      { label: '🐱 قطة', bucket: 'left' },
      { label: '🪑 كرسي', bucket: 'right' },
      { label: '🌳 شجرة', bucket: 'left' },
      { label: '📱 هاتف', bucket: 'right' },
      { label: '🦋 فراشة', bucket: 'left' },
      { label: '🪨 صخرة', bucket: 'right' },
      { label: '🐟 سمكة', bucket: 'left' },
      { label: '✏️ قلم', bucket: 'right' },
    ],
  },
];

export const SortingArenaGame: React.FC<{
  language: Language;
  numeralMode: NumeralMode;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
}> = ({ language, numeralMode, onCelebrate, onAwardPoints }) => {
  const [deckId, setDeckId] = useState<SortDeck['id']>('evenodd');
  const [itemIdx, setItemIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'err' | null>(null);

  const deck = useMemo(() => SORT_DECKS.find((d) => d.id === deckId) || SORT_DECKS[0], [deckId]);
  const finished = itemIdx >= deck.items.length;
  const current = deck.items[itemIdx];

  const handleSort = (choice: 'left' | 'right') => {
    if (!current || finished) return;
    if (current.bucket === choice) {
      soundEngine.playCheck();
      setFlash('ok');
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
      onAwardPoints?.(10, true, `${current.label} ✓ +10`);
      const next = itemIdx + 1;
      setItemIdx(next);
      if (next >= deck.items.length) {
        onCelebrate();
        soundEngine.playStar();
      }
      window.setTimeout(() => setFlash(null), 400);
    } else {
      soundEngine.playGentleWrong();
      setFlash('err');
      setStreak(0);
      onAwardPoints?.(0, false, language === 'ar' ? 'جرب السلة الأخرى!' : 'Try the other bucket!');
      window.setTimeout(() => setFlash(null), 450);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
          {SORT_DECKS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDeckId(d.id);
                setItemIdx(0);
                setFlash(null);
              }}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                deckId === d.id
                  ? 'bg-teal-600 text-white border-teal-700 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {language === 'ar' ? d.titleAr : d.titleEn}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs font-black font-mono-num">
          <span className="text-emerald-600">⭐ {formatNum(score, numeralMode)}</span>
          {streak >= 2 && <span className="text-amber-600">🔥 {formatNum(streak, numeralMode)}</span>}
        </div>
      </div>

      {finished ? (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-emerald-400 text-center space-y-3 shadow-lg">
          <Award className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-xl font-black text-slate-900 dark:text-white">
            {language === 'ar' ? '🎉 أحسنت! تم تصنيف جميع البطاقات بنجاح!' : '🎉 Awesome! All cards sorted!'}
          </h3>
          <button
            type="button"
            onClick={() => {
              setItemIdx(0);
              setFlash(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-black inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'إعادة التصنيف' : 'Sort Again'}</span>
          </button>
        </div>
      ) : current ? (
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border-2 border-teal-200 dark:border-slate-700 shadow-lg space-y-5 text-center">
          <div className="text-xs font-bold text-slate-400 font-mono-num">
            {formatNum(itemIdx + 1, numeralMode)} / {formatNum(deck.items.length, numeralMode)}
          </div>

          <div
            className={`mx-auto max-w-xs py-6 px-4 rounded-2xl border-2 text-3xl font-black transition-all ${
              flash === 'ok'
                ? 'bg-emerald-100 border-emerald-500 scale-105 text-emerald-900'
                : flash === 'err'
                ? 'bg-rose-100 border-rose-400 text-rose-900'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white'
            }`}
          >
            {formatNum(current.label, numeralMode)}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleSort('left')}
              className="py-5 px-4 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 hover:brightness-105 text-white font-black text-base sm:text-lg shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
            >
              <span>{language === 'ar' ? deck.leftAr : deck.leftEn}</span>
              <ArrowRight className="w-4 h-4 opacity-70" />
            </button>
            <button
              type="button"
              onClick={() => handleSort('right')}
              className="py-5 px-4 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 hover:brightness-105 text-white font-black text-base sm:text-lg shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
            >
              <span>{language === 'ar' ? deck.rightAr : deck.rightEn}</span>
              <ArrowRight className="w-4 h-4 opacity-70" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
