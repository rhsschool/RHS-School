import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Crown,
  Flame,
  ListChecks,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Scissors,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { CustomGameQuestion } from '../data/gameQuestions';
import { soundEngine } from '../utils/soundEngine';

export interface ExpandedGameProps {
  language: Language;
  numeralMode: NumeralMode;
  questions: CustomGameQuestion[];
  roundSeconds: number;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  onAwardTeam?: (team: 'A' | 'B', points: number) => void;
  teamNames?: { A: string; B: string };
  onOpenQuestionManager: () => void;
}

/* ============================================================================
 * 1. MILLIONAIRE QUIZ SHOW (من سيربح المليون)
 * ============================================================================ */
const PRIZE_LADDER = [100, 200, 500, 1000, 2500, 5000, 10000, 50000, 250000, 1000000];

export const MillionaireQuizShowGame: React.FC<ExpandedGameProps> = ({
  language,
  numeralMode,
  questions,
  roundSeconds,
  onCelebrate,
  onAwardPoints,
  onAwardTeam,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const safeQuestions = useMemo(
    () => (questions.length > 0 ? questions : []),
    [questions]
  );

  const [level, setLevel] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [timeLeft, setTimeLeft] = useState(roundSeconds);
  const [timerPaused, setTimerPaused] = useState(false);

  // Lifelines
  const [used5050, setUsed5050] = useState(false);
  const [hiddenOpts, setHiddenOpts] = useState<number[]>([]);
  const [usedPoll, setUsedPoll] = useState(false);
  const [pollData, setPollData] = useState<number[] | null>(null);
  const [usedSwap, setUsedSwap] = useState(false);

  const q = safeQuestions[qIdx % Math.max(1, safeQuestions.length)];

  useEffect(() => {
    setTimeLeft(roundSeconds);
  }, [roundSeconds, qIdx]);

  useEffect(() => {
    if (status !== 'playing' || revealed || timerPaused || roundSeconds <= 0) return;
    if (timeLeft <= 0) {
      soundEngine.playTimerAlarm();
      setRevealed(true);
      setStatus('lost');
      return;
    }
    const id = window.setTimeout(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [status, revealed, timerPaused, timeLeft, roundSeconds]);

  const restartShow = () => {
    soundEngine.playDrumRoll();
    setLevel(0);
    setQIdx((i) => i + 1);
    setSelectedIdx(null);
    setRevealed(false);
    setStatus('playing');
    setTimeLeft(roundSeconds);
    setTimerPaused(false);
    setUsed5050(false);
    setHiddenOpts([]);
    setUsedPoll(false);
    setPollData(null);
    setUsedSwap(false);
  };

  const handleLockAnswer = (optIdx: number) => {
    if (!q || revealed || status !== 'playing' || hiddenOpts.includes(optIdx)) return;
    setSelectedIdx(optIdx);
    setRevealed(true);
    const isCorrect = optIdx === q.answerIdx;

    if (isCorrect) {
      const nextLevel = level + 1;
      const prize = PRIZE_LADDER[Math.min(level, PRIZE_LADDER.length - 1)];
      soundEngine.playCelebration();
      soundEngine.playApplause();
      onAwardPoints?.(20, true, isAr ? `💎 إجابة صحيحة (+${prize})` : `💎 Correct (+${prize})`);
      if (nextLevel >= PRIZE_LADDER.length) {
        setStatus('won');
        onCelebrate();
        soundEngine.playTrophyFanfare();
      }
    } else {
      soundEngine.playGentleWrong();
      setStatus('lost');
      onAwardPoints?.(0, false, isAr ? 'انتهى التحدي — حظاً أوفر!' : 'Show over — try again!');
    }
  };

  const goNextLevel = () => {
    if (level + 1 >= PRIZE_LADDER.length) {
      setStatus('won');
      return;
    }
    soundEngine.playClick();
    setLevel((l) => l + 1);
    setQIdx((i) => i + 1);
    setSelectedIdx(null);
    setRevealed(false);
    setHiddenOpts([]);
    setPollData(null);
    setTimeLeft(roundSeconds);
  };

  const apply5050 = () => {
    if (!q || used5050 || revealed || status !== 'playing') return;
    soundEngine.playPowerBoost();
    const wrongIndices = q.options
      .map((_, i) => i)
      .filter((i) => i !== q.answerIdx);
    const shuffled = [...wrongIndices].sort(() => Math.random() - 0.5);
    setHiddenOpts(shuffled.slice(0, Math.min(2, wrongIndices.length - 0)));
    setUsed5050(true);
  };

  const applyPoll = () => {
    if (!q || usedPoll || revealed || status !== 'playing') return;
    soundEngine.playMagicWand();
    const weights = q.options.map((_, i) =>
      hiddenOpts.includes(i)
        ? 0
        : i === q.answerIdx
        ? 54 + Math.floor(Math.random() * 20)
        : 8 + Math.floor(Math.random() * 14)
    );
    const sum = weights.reduce((a, b) => a + b, 0) || 1;
    const pcts = weights.map((w) => Math.round((w / sum) * 100));
    setPollData(pcts);
    setUsedPoll(true);
  };

  const applySwap = () => {
    if (usedSwap || revealed || status !== 'playing') return;
    soundEngine.playPageFlip();
    setUsedSwap(true);
    setQIdx((i) => i + 1);
    setHiddenOpts([]);
    setPollData(null);
    setSelectedIdx(null);
    setTimeLeft(roundSeconds);
  };

  if (!q) {
    return (
      <div className="p-8 text-center rounded-2xl bg-slate-900 text-white space-y-3">
        <p className="text-sm font-bold">{isAr ? 'أضف أسئلة في بنك الأسئلة أولاً' : 'Add questions in the Question Bank first'}</p>
        <button type="button" onClick={onOpenQuestionManager} className="px-4 py-2 rounded-xl bg-emerald-600 text-xs font-black">
          {isAr ? 'فتح بنك الأسئلة' : 'Open Question Bank'}
        </button>
      </div>
    );
  }

  const earnedPrize = level > 0 ? PRIZE_LADDER[Math.min(level - 1, PRIZE_LADDER.length - 1)] : 0;

  return (
    <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-3 sm:p-5 border-2 border-amber-400/40 shadow-2xl space-y-4">
      {/* Top Stage Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-lg">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-amber-300">
              {isAr ? 'مسابقة من سيربح المليون الصفّي' : 'Classroom Millionaire Quiz Show'}
            </h3>
            <p className="text-[11px] text-indigo-200 font-semibold">
              {isAr
                ? `المرحلة ${formatNum(level + 1, numeralMode)} من ${formatNum(PRIZE_LADDER.length, numeralMode)} • الرصيد الحالي: ${formatNum(earnedPrize, numeralMode)}`
                : `Stage ${level + 1} of ${PRIZE_LADDER.length} • Banked: ${earnedPrize.toLocaleString()}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div
            className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 border ${
              timeLeft <= 5 && status === 'playing' && !revealed
                ? 'bg-rose-600/90 border-rose-300 text-white animate-pulse'
                : 'bg-indigo-900/80 border-indigo-500/50 text-amber-200'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>{formatNum(timeLeft, numeralMode)}s</span>
          </div>
          <button
            type="button"
            onClick={() => setTimerPaused((p) => !p)}
            className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1"
            title={isAr ? 'إيقاف/استئناف المؤقت' : 'Pause/Resume Timer'}
          >
            {timerPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onOpenQuestionManager}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-1"
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>{isAr ? 'الأسئلة' : 'Bank'}</span>
          </button>
          <button
            type="button"
            onClick={restartShow}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'عرض جديد' : 'New Show'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Question Stage */}
        <div className="lg:col-span-8 space-y-3">
          {/* Lifelines */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={used5050 || revealed || status !== 'playing'}
              onClick={apply5050}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black border flex items-center gap-1.5 transition-all ${
                used5050
                  ? 'bg-slate-800/60 border-slate-700 text-slate-500 line-through'
                  : 'bg-sky-500/20 border-sky-400/60 text-sky-200 hover:bg-sky-500/30'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>50 : 50</span>
            </button>
            <button
              type="button"
              disabled={usedPoll || revealed || status !== 'playing'}
              onClick={applyPoll}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black border flex items-center gap-1.5 transition-all ${
                usedPoll
                  ? 'bg-slate-800/60 border-slate-700 text-slate-500 line-through'
                  : 'bg-fuchsia-500/20 border-fuchsia-400/60 text-fuchsia-200 hover:bg-fuchsia-500/30'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{isAr ? 'رأي الفصل' : 'Ask Class'}</span>
            </button>
            <button
              type="button"
              disabled={usedSwap || revealed || status !== 'playing'}
              onClick={applySwap}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black border flex items-center gap-1.5 transition-all ${
                usedSwap
                  ? 'bg-slate-800/60 border-slate-700 text-slate-500 line-through'
                  : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isAr ? 'تبديل السؤال' : 'Swap Q'}</span>
            </button>
          </div>

          {/* Question Diamond Card */}
          <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-b from-indigo-900/90 to-slate-900/95 border-2 border-amber-300/60 shadow-xl text-center space-y-2">
            <div className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
              {isAr
                ? `سؤال بقيمة ${formatNum(PRIZE_LADDER[Math.min(level, PRIZE_LADDER.length - 1)], numeralMode)} نقطة`
                : `For ${PRIZE_LADDER[Math.min(level, PRIZE_LADDER.length - 1)].toLocaleString()} Points`}
            </div>
            <div className="text-base sm:text-xl font-black text-white leading-relaxed">
              {isAr ? q.qAr : q.qEn}
            </div>
          </div>

          {/* Class Poll Chart if Active */}
          {pollData && (
            <div className="p-3 rounded-2xl bg-indigo-950/80 border border-fuchsia-400/40 grid grid-cols-4 gap-2">
              {q.options.map((_, oi) => {
                const pct = pollData[oi] ?? 0;
                const letter = ['أ', 'ب', 'ج', 'د'][oi] ?? String(oi + 1);
                return (
                  <div key={oi} className="text-center space-y-1">
                    <div className="h-14 flex items-end justify-center">
                      <div
                        className="w-6 rounded-t-lg bg-gradient-to-t from-fuchsia-500 to-amber-300 transition-all duration-500"
                        style={{ height: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                    <div className="text-[11px] font-black text-amber-200">
                      {letter}: {formatNum(pct, numeralMode)}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 4 Option Hex Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {q.options.map((opt, oi) => {
              const isHidden = hiddenOpts.includes(oi);
              const isRight = oi === q.answerIdx;
              const isPicked = selectedIdx === oi;
              const labelChar = isAr ? ['أ', 'ب', 'ج', 'د'][oi] : ['A', 'B', 'C', 'D'][oi];

              let btnStyle =
                'bg-indigo-900/70 hover:bg-indigo-800/90 border-indigo-400/50 text-white';
              if (isHidden) {
                btnStyle = 'opacity-20 pointer-events-none bg-slate-900 border-slate-800 text-slate-600';
              } else if (revealed) {
                if (isRight) {
                  btnStyle = 'bg-emerald-600 border-emerald-300 text-white shadow-lg shadow-emerald-500/30 scale-[1.01]';
                } else if (isPicked) {
                  btnStyle = 'bg-rose-600 border-rose-300 text-white';
                } else {
                  btnStyle = 'bg-slate-900/60 border-slate-700 text-slate-400';
                }
              }

              return (
                <button
                  key={oi}
                  type="button"
                  disabled={revealed || isHidden || status !== 'playing'}
                  onClick={() => handleLockAnswer(oi)}
                  className={`min-h-[52px] px-4 py-3 rounded-2xl border-2 text-start text-sm font-black transition-all flex items-center gap-2.5 ${btnStyle}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center text-xs font-black shrink-0">
                    {labelChar}
                  </span>
                  <span className="flex-1 break-words">{isHidden ? '—' : opt}</span>
                </button>
              );
            })}
          </div>

          {/* Post-Answer Control Bar */}
          {revealed && (
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15 flex flex-wrap items-center justify-between gap-2">
              {status === 'won' ? (
                <div className="flex items-center gap-2 text-amber-300 font-black text-sm">
                  <Trophy className="w-5 h-5" />
                  <span>{isAr ? 'مبروك! فزت بالمليون نقطة في الحصة!' : 'CONGRATULATIONS! 1,000,000 Points Champion!'}</span>
                </div>
              ) : status === 'lost' ? (
                <div className="text-rose-200 font-black text-xs sm:text-sm">
                  {timeLeft <= 0
                    ? isAr
                      ? '⏰ انتهى الوقت! الإجابة الصحيحة موضحة بالأخضر.'
                      : '⏰ Time up! Correct answer highlighted in green.'
                    : isAr
                    ? `❌ إجابة غير موفقة! رصيدك المحقق: ${formatNum(earnedPrize, numeralMode)}`
                    : `❌ Nice try! Banked score: ${earnedPrize.toLocaleString()}`}
                </div>
              ) : (
                <div className="text-emerald-300 font-black text-sm">
                  {isAr ? '✨ إجابة عبقرية! صعود للمرحلة التالية!' : '✨ Brilliant answer! Advance to next stage!'}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {onAwardTeam && status !== 'lost' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playStar();
                        onAwardTeam('A', 20);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-black"
                    >
                      +20 {isAr ? 'فريق أ' : 'Team A'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playStar();
                        onAwardTeam('B', 20);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-black"
                    >
                      +20 {isAr ? 'فريق ب' : 'Team B'}
                    </button>
                  </>
                )}

                {status === 'playing' ? (
                  <button
                    type="button"
                    onClick={goNextLevel}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black"
                  >
                    {isAr ? 'السؤال التالي ◀' : 'Next Question ▶'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={restartShow}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black"
                  >
                    {isAr ? 'إعادة المسابقة' : 'Play Again'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 10-Rung Prize Ladder */}
        <div className="lg:col-span-4 rounded-2xl bg-slate-900/80 border border-indigo-500/30 p-2.5 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-1 gap-1">
          {[...PRIZE_LADDER].reverse().map((val, revIdx) => {
            const actualIdx = PRIZE_LADDER.length - 1 - revIdx;
            const isCurrent = actualIdx === level && status === 'playing';
            const isPassed = actualIdx < level || status === 'won';
            const isMilestone = actualIdx === 4 || actualIdx === 9;
            return (
              <div
                key={actualIdx}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center justify-between transition-all ${
                  isCurrent
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md scale-[1.02]'
                    : isPassed
                    ? 'bg-emerald-600/30 text-emerald-200 border border-emerald-500/40'
                    : isMilestone
                    ? 'bg-indigo-900/60 text-amber-300'
                    : 'text-indigo-200/75'
                }`}
              >
                <span>{formatNum(actualIdx + 1, numeralMode)}</span>
                <span className="font-mono-num">
                  {actualIdx === 9 ? '👑 ' : ''}
                  {val.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. TWO-TEAM TUG OF WAR (شد الحبل بين فريقين)
 * ============================================================================ */
export const TugOfWarTeamsGame: React.FC<ExpandedGameProps> = ({
  language,
  numeralMode,
  questions,
  roundSeconds,
  onCelebrate,
  onAwardPoints,
  onAwardTeam,
  teamNames,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const nameA = teamNames?.A || (isAr ? 'الفريق الأزرق' : 'Team Blue');
  const nameB = teamNames?.B || (isAr ? 'الفريق الوردي' : 'Team Pink');

  // Rope balance: -5 (Team A wins) to +5 (Team B wins)
  const [ropePos, setRopePos] = useState(0);
  const [turn, setTurn] = useState<'A' | 'B'>('A');
  const [qIdx, setQIdx] = useState(0);
  const [streakA, setStreakA] = useState(0);
  const [streakB, setStreakB] = useState(0);
  const [timeLeft, setTimeLeft] = useState(roundSeconds);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [winner, setWinner] = useState<'A' | 'B' | null>(null);

  const q = questions[qIdx % Math.max(1, questions.length)];
  const nextTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (nextTimerRef.current !== null) clearTimeout(nextTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setTimeLeft(roundSeconds);
  }, [roundSeconds, qIdx, turn]);

  useEffect(() => {
    if (winner || feedback || roundSeconds <= 0) return;
    if (timeLeft <= 0) {
      soundEngine.playWhistle();
      setFeedback({
        ok: false,
        text: isAr ? 'انتهى الوقت! ينتقل الدور للفريق الآخر.' : 'Time up! Turn switches to the other team.',
      });
      nextTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
        setTurn((t) => (t === 'A' ? 'B' : 'A'));
        setQIdx((i) => i + 1);
      }, 900);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [timeLeft, winner, feedback, roundSeconds, isAr]);

  const resetTug = () => {
    if (nextTimerRef.current !== null) clearTimeout(nextTimerRef.current);
    soundEngine.playWhistle();
    setRopePos(0);
    setTurn('A');
    setStreakA(0);
    setStreakB(0);
    setWinner(null);
    setFeedback(null);
    setQIdx((i) => i + 1);
  };

  const handleAnswer = (optIdx: number) => {
    if (!q || winner || feedback) return;
    const isCorrect = optIdx === q.answerIdx;

    if (isCorrect) {
      soundEngine.playPowerBoost();
      soundEngine.playCheck();
      const currentStreak = turn === 'A' ? streakA + 1 : streakB + 1;
      const pullForce = currentStreak >= 3 ? 2 : 1;
      const nextPos =
        turn === 'A'
          ? Math.max(-5, ropePos - pullForce)
          : Math.min(5, ropePos + pullForce);

      if (turn === 'A') {
        setStreakA(currentStreak);
        setStreakB(0);
      } else {
        setStreakB(currentStreak);
        setStreakA(0);
      }

      setRopePos(nextPos);
      const teamLabel = turn === 'A' ? nameA : nameB;
      onAwardPoints?.(15, true, `🪢 ${teamLabel} +15`);
      onAwardTeam?.(turn, 15);

      if (nextPos <= -5) {
        setWinner('A');
        soundEngine.playApplause();
        soundEngine.playTrophyFanfare();
        onCelebrate();
        setFeedback({ ok: true, text: isAr ? `🏆 انتصار ساحق لـ ${nameA}!` : `🏆 ${nameA} wins the Tug of War!` });
        return;
      }
      if (nextPos >= 5) {
        setWinner('B');
        soundEngine.playApplause();
        soundEngine.playTrophyFanfare();
        onCelebrate();
        setFeedback({ ok: true, text: isAr ? `🏆 انتصار ساحق لـ ${nameB}!` : `🏆 ${nameB} wins the Tug of War!` });
        return;
      }

      setFeedback({
        ok: true,
        text: isAr
          ? `💪 سحب قوي لـ ${teamLabel}! ${pullForce === 2 ? '🔥 دفعة مزدوجة!' : ''}`
          : `💪 ${teamLabel} pulls! ${pullForce === 2 ? '🔥 2x Streak Pull!' : ''}`,
      });
    } else {
      soundEngine.playGentleWrong();
      if (turn === 'A') setStreakA(0);
      else setStreakB(0);
      setFeedback({
        ok: false,
        text: isAr
          ? `الإجابة الصحيحة: ${q.options[q.answerIdx]}`
          : `Correct answer: ${q.options[q.answerIdx]}`,
      });
    }

    nextTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      setTurn((t) => (t === 'A' ? 'B' : 'A'));
      setQIdx((i) => i + 1);
    }, 950);
  };

  // Visual rope knot percentage (0% far left = Team A wins, 50% center, 100% far right = Team B wins)
  const knotPct = 50 + (ropePos / 5) * 40;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
          <Swords className="w-5 h-5 text-indigo-600" />
          <span>{isAr ? 'شد الحبل التفاعلي بين فريقين' : '2-Team Interactive Tug of War'}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-xs font-black flex items-center gap-1">
            <Timer className="w-3.5 h-3.5" />
            {formatNum(timeLeft, numeralMode)}s
          </span>
          <button
            type="button"
            onClick={onOpenQuestionManager}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-xs font-extrabold flex items-center gap-1"
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>{isAr ? 'الأسئلة' : 'Questions'}</span>
          </button>
          <button
            type="button"
            onClick={resetTug}
            className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-black flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'جولة جديدة' : 'Restart'}</span>
          </button>
        </div>
      </div>

      {/* Animated Tug of War Field */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-b from-emerald-600 to-emerald-800 border-4 border-emerald-900 shadow-xl text-white space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div
            className={`px-3 py-2 rounded-2xl border-2 transition-all ${
              turn === 'A' && !winner
                ? 'bg-sky-500 border-white shadow-lg scale-105'
                : 'bg-sky-900/60 border-sky-400/40'
            }`}
          >
            <div className="text-xs font-black">{nameA}</div>
            <div className="text-[11px] font-bold text-sky-100">
              {isAr ? `تتابع: ${formatNum(streakA, numeralMode)}` : `Streak: ${streakA}`} {streakA >= 2 ? '🔥' : ''}
            </div>
          </div>

          <div className="text-center">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-100">
              {winner
                ? isAr
                  ? 'نهاية الشد!'
                  : 'Victory!'
                : isAr
                ? `دور: ${turn === 'A' ? nameA : nameB}`
                : `Turn: ${turn === 'A' ? nameA : nameB}`}
            </div>
            <div className="text-lg font-black font-mono-num">
              {ropePos === 0
                ? '⚖️ 0'
                : ropePos < 0
                ? `◀ ${formatNum(Math.abs(ropePos), numeralMode)}`
                : `${formatNum(ropePos, numeralMode)} ▶`}
            </div>
          </div>

          <div
            className={`px-3 py-2 rounded-2xl border-2 text-end transition-all ${
              turn === 'B' && !winner
                ? 'bg-rose-500 border-white shadow-lg scale-105'
                : 'bg-rose-900/60 border-rose-400/40'
            }`}
          >
            <div className="text-xs font-black">{nameB}</div>
            <div className="text-[11px] font-bold text-rose-100">
              {isAr ? `تتابع: ${formatNum(streakB, numeralMode)}` : `Streak: ${streakB}`} {streakB >= 2 ? '🔥' : ''}
            </div>
          </div>
        </div>

        {/* Visual Rope Track */}
        <div className="relative h-20 rounded-2xl bg-black/25 border border-white/20 flex items-center px-4 overflow-hidden">
          {/* Center Pit Line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 bg-dashed border-l-2 border-dashed border-amber-300/70" />
          {/* Win Zones */}
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-sky-500/30 flex items-center justify-center text-xl">
            🏁
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-rose-500/30 flex items-center justify-center text-xl">
            🏁
          </div>

          {/* Stretched Rope */}
          <div
            className="absolute top-1/2 -translate-y-1/2 h-2.5 rounded-full shadow-md transition-all duration-500"
            style={{
              left: '8%',
              right: '8%',
              background: 'repeating-linear-gradient(45deg, #F59E0B, #F59E0B 10px, #B45309 10px, #B45309 20px)',
            }}
          />

          {/* Pulling Characters + Center Ribbon Knot */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-500 flex items-center gap-2"
            style={{ left: `${knotPct}%` }}
          >
            <span className="text-2xl drop-shadow">🧑‍🎓</span>
            <div className="w-8 h-10 rounded-xl bg-rose-600 border-2 border-white shadow-lg flex items-center justify-center text-sm font-black">
              🎀
            </div>
            <span className="text-2xl drop-shadow">👩‍🎓</span>
          </div>
        </div>
      </div>

      {/* Question Card */}
      {q && !winner && (
        <div
          className={`p-4 rounded-2xl border-2 shadow-sm space-y-3 bg-white dark:bg-slate-900 ${
            turn === 'A' ? 'border-sky-400' : 'border-rose-400'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-black">
            <span className={turn === 'A' ? 'text-sky-600' : 'text-rose-600'}>
              {isAr ? `سؤال لـ ${turn === 'A' ? nameA : nameB}` : `Question for ${turn === 'A' ? nameA : nameB}`}
            </span>
            <span className="text-slate-400">
              {formatNum((qIdx % questions.length) + 1, numeralMode)} / {formatNum(questions.length, numeralMode)}
            </span>
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white text-center">
            {isAr ? q.qAr : q.qEn}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {q.options.map((opt, oi) => (
              <button
                key={oi}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleAnswer(oi)}
                className="min-h-[48px] px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-100 transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
          {feedback && (
            <div
              className={`px-3 py-2 rounded-xl text-xs font-black text-center ${
                feedback.ok
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>
      )}

      {winner && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-center space-y-3 shadow-lg">
          <div className="text-3xl">🏆🎉</div>
          <div className="text-lg font-black">
            {isAr
              ? `فاز ${winner === 'A' ? nameA : nameB} في مسابقة شد الحبل!`
              : `${winner === 'A' ? nameA : nameB} wins the Tug of War!`}
          </div>
          <button
            type="button"
            onClick={resetTug}
            className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-black hover:bg-slate-800"
          >
            {isAr ? 'العب مباراة جديدة' : 'Play Rematch'}
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. BALLOON POP CHALLENGE (فرقع البالونات بالإجابة الصحيحة)
 * ============================================================================ */
const BALLOON_PALETTE = [
  { bg: 'from-rose-400 to-rose-600', glow: 'shadow-rose-400/50' },
  { bg: 'from-sky-400 to-blue-600', glow: 'shadow-sky-400/50' },
  { bg: 'from-amber-300 to-orange-500', glow: 'shadow-amber-400/50' },
  { bg: 'from-emerald-400 to-teal-600', glow: 'shadow-emerald-400/50' },
];

export const BalloonPop2DGame: React.FC<ExpandedGameProps> = ({
  language,
  numeralMode,
  questions,
  roundSeconds,
  onCelebrate,
  onAwardPoints,
  onAwardTeam,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(roundSeconds);
  const [poppedState, setPoppedState] = useState<Record<number, 'right' | 'wrong'>>({});
  const [burstNote, setBurstNote] = useState<string | null>(null);

  const q = questions[qIdx % Math.max(1, questions.length)];
  const nextRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (nextRef.current !== null) clearTimeout(nextRef.current);
    };
  }, []);

  useEffect(() => {
    setTimeLeft(roundSeconds);
  }, [roundSeconds, qIdx]);

  useEffect(() => {
    if (roundSeconds <= 0 || timeLeft <= 0) return;
    const id = window.setTimeout(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          soundEngine.playTimerAlarm();
          setQIdx((i) => i + 1);
          setPoppedState({});
          return roundSeconds;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearTimeout(id);
  }, [timeLeft, roundSeconds]);

  const popBalloon = (optIdx: number) => {
    if (!q || poppedState[optIdx]) return;
    if (optIdx === q.answerIdx) {
      soundEngine.playBalloon();
      soundEngine.playBubblePop();
      const nextCombo = combo + 1;
      const pts = 10 + Math.min(20, (nextCombo - 1) * 5);
      setCombo(nextCombo);
      setScore((s) => s + pts);
      setPoppedState((prev) => ({ ...prev, [optIdx]: 'right' }));
      setBurstNote(isAr ? `🎈💥 فرقعة ذكية! +${formatNum(pts, numeralMode)} نقطة` : `🎈💥 Bullseye Pop! +${pts}`);
      onAwardPoints?.(pts, true, `🎈 +${pts}`);
      if (nextCombo % 3 === 0) onCelebrate();
      nextRef.current = window.setTimeout(() => {
        setPoppedState({});
        setBurstNote(null);
        setQIdx((i) => i + 1);
      }, 750);
    } else {
      soundEngine.playGentleWrong();
      setCombo(0);
      setPoppedState((prev) => ({ ...prev, [optIdx]: 'wrong' }));
      setBurstNote(isAr ? '💨 ليست هذه البالونة — جرّب أخرى!' : '💨 Oops! Pop another balloon!');
    }
  };

  if (!q) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
          <Sparkles className="w-5 h-5 text-sky-500" />
          <span>{isAr ? 'فرقع البالون الصحيح' : 'Balloon Pop Challenge'}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-black">
          <span className="px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" />
            {formatNum(score, numeralMode)}
          </span>
          {combo > 1 && (
            <span className="px-2.5 py-1 rounded-xl bg-orange-100 text-orange-700 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" />
              x{formatNum(combo, numeralMode)}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200 flex items-center gap-1">
            <Timer className="w-3.5 h-3.5" />
            {formatNum(timeLeft, numeralMode)}s
          </span>
          <button
            type="button"
            onClick={onOpenQuestionManager}
            className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1"
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>{isAr ? 'الأسئلة' : 'Bank'}</span>
          </button>
        </div>
      </div>

      {/* Sky Arena */}
      <div className="relative rounded-3xl bg-gradient-to-b from-sky-400 via-sky-200 to-emerald-100 dark:from-sky-950 dark:via-indigo-950 dark:to-slate-900 p-4 sm:p-6 border-2 border-sky-300 dark:border-sky-800 shadow-inner space-y-5 overflow-hidden">
        <div className="p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-white/60 shadow-md text-center">
          <div className="text-[11px] font-black text-sky-600 dark:text-sky-400">
            {isAr ? 'اختر البالون الذي يحمل الإجابة الصحيحة:' : 'Pop the balloon with the right answer:'}
          </div>
          <div className="text-base sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
            {isAr ? q.qAr : q.qEn}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2 pb-4 items-end">
          {q.options.map((opt, oi) => {
            const palette = BALLOON_PALETTE[oi % BALLOON_PALETTE.length];
            const st = poppedState[oi];
            const floatOffset = oi % 2 === 0 ? 'translate-y-0' : '-translate-y-2';

            return (
              <div key={oi} className={`flex flex-col items-center transition-all duration-300 ${floatOffset}`}>
                <button
                  type="button"
                  disabled={Boolean(st)}
                  onClick={() => popBalloon(oi)}
                  className={`relative w-full min-h-[118px] sm:min-h-[134px] rounded-[50%_50%_46%_46%] bg-gradient-to-b ${palette.bg} ${palette.glow} shadow-xl border-2 border-white/70 text-white font-black p-3 flex flex-col items-center justify-center text-center transition-all ${
                    st === 'right'
                      ? 'scale-125 opacity-0'
                      : st === 'wrong'
                      ? 'scale-75 opacity-35 grayscale'
                      : 'hover:scale-105 active:scale-95 cursor-pointer'
                  }`}
                >
                  <div className="absolute top-2.5 left-4 w-4 h-7 rounded-full bg-white/40 rotate-12 pointer-events-none" />
                  <span className="text-xs sm:text-sm drop-shadow leading-snug break-words">
                    {st === 'right' ? '💥' : opt}
                  </span>
                </button>
                {/* Balloon Knot & String */}
                <div className={`w-3 h-2.5 bg-gradient-to-b ${palette.bg} -mt-1 rounded-b-sm`} />
                <div className="w-0.5 h-8 bg-slate-500/50 dark:bg-slate-400/40" />
              </div>
            );
          })}
        </div>

        {burstNote && (
          <div className="px-4 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 text-center text-xs sm:text-sm font-black text-slate-900 dark:text-white shadow">
            {burstNote}
          </div>
        )}

        {onAwardTeam && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playStar();
                onAwardTeam('A', 10);
              }}
              className="px-3 py-1 rounded-xl bg-sky-600 text-white text-[11px] font-black shadow-xs"
            >
              <Zap className="w-3 h-3 inline me-1" />
              +10 {isAr ? 'لفريق أ' : 'Team A'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playStar();
                onAwardTeam('B', 10);
              }}
              className="px-3 py-1 rounded-xl bg-rose-600 text-white text-[11px] font-black shadow-xs"
            >
              <Award className="w-3 h-3 inline me-1" />
              +10 {isAr ? 'لفريق ب' : 'Team B'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
