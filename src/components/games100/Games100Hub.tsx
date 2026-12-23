import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Database,
  Filter,
  Gamepad2,
  RotateCcw,
  Search,
  Sparkles,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { CustomGameQuestion } from '../../data/gameQuestions';
import {
  GAME_CATEGORIES,
  Game100Item,
  GameCategoryId,
  GAMES_100_CATALOG,
  SESSION_MODE_META,
} from '../../data/games100Catalog';
import { QuestionBankSetupPanel, SessionPlayersConfig } from './QuestionBankSetupPanel';
import { GameEngineRaceAndShow3D } from './GameEngineRaceAndShow3D';
import { GameEngineMysteryAndStrategy3D } from './GameEngineMysteryAndStrategy3D';
import { GameEngineActionAndMemory3D } from './GameEngineActionAndMemory3D';
import { GameEngineLogicAndLanguage3D } from './GameEngineLogicAndLanguage3D';

interface Games100HubProps {
  language: Language;
  numeralMode: NumeralMode;
  questions: CustomGameQuestion[];
  setQuestions: React.Dispatch<React.SetStateAction<CustomGameQuestion[]>>;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  muted: boolean;
  onToggleMute: () => void;
  isOnline?: boolean;
}

export const Games100Hub: React.FC<Games100HubProps> = ({
  language,
  numeralMode,
  questions,
  setQuestions,
  onCelebrate,
  onAwardPoints,
  muted,
  onToggleMute,
  isOnline,
}) => {
  const isAr = language === 'ar';

  // Prominent Question Bank & Session Setup right on hub launch
  const [view, setView] = useState<'setup' | 'catalog' | 'play'>('setup');
  const [activeCategory, setActiveCategory] = useState<'ALL' | GameCategoryId>('ALL');
  const [sessionFilter, setSessionFilter] = useState<'all' | 'solo' | 'teams'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTagFilter, setActiveTagFilter] = useState<string>('all');

  const [players, setPlayers] = useState<SessionPlayersConfig>({
    soloName: isAr ? 'البطل الصغير ⭐' : 'Star Student ⭐',
    teamAName: isAr ? 'فريق النجوم ⭐' : 'Team Stars ⭐',
    teamBName: isAr ? 'فريق الأبطال 🏆' : 'Team Heroes 🏆',
  });

  const [selectedGame, setSelectedGame] = useState<Game100Item | null>(null);
  const [activePlayMode, setActivePlayMode] = useState<'solo' | 'teams'>('solo');
  const [resetSignal, setResetSignal] = useState(0);

  // Live filtered Question Bank injected into ALL 100 games
  const activeQuestions = useMemo(() => {
    if (activeTagFilter === 'all') return questions;
    const matched = questions.filter((q) => q.categoryTag === activeTagFilter);
    return matched.length > 0 ? matched : questions;
  }, [questions, activeTagFilter]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAMES_100_CATALOG.filter((g) => {
      if (activeCategory !== 'ALL' && g.category !== activeCategory) return false;
      if (sessionFilter === 'solo' && g.sessionMode === 'teams') return false;
      if (sessionFilter === 'teams' && g.sessionMode === 'solo') return false;
      if (q) {
        const hay = `${g.id} ${g.titleAr} ${g.titleEn} ${g.taglineAr} ${g.taglineEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, sessionFilter, searchQuery]);

  const launchGame = (game: Game100Item) => {
    soundEngine.playClick();
    setSelectedGame(game);
    setActivePlayMode(game.sessionMode === 'teams' ? 'teams' : 'solo');
    setResetSignal((r) => r + 1);
    setView('play');
  };

  // RENDER 1: QUESTION BANK & SESSION SETUP SCREEN
  if (view === 'setup') {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-slate-100">
            <Gamepad2 className="w-4 h-4 text-indigo-600" />
            <span>
              {isAr
                ? 'مركز الـ ١٠٠ لعبة تفاعلية ثلاثية الأبعاد — إعداد بنك الأسئلة الموحّد'
                : '100 Interactive 3D Games Hub — Unified Question Bank Setup'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setView('catalog');
            }}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? 'استعراض الـ ١٠٠ لعبة 3D' : 'Browse All 100 3D Games'}</span>
          </button>
        </div>

        <QuestionBankSetupPanel
          language={language}
          numeralMode={numeralMode}
          isOnline={isOnline}
          questions={questions}
          setQuestions={setQuestions}
          players={players}
          setPlayers={setPlayers}
          activeTagFilter={activeTagFilter}
          setActiveTagFilter={setActiveTagFilter}
          onStartPlaying={() => setView('catalog')}
        />
      </div>
    );
  }

  // RENDER 2: ACTIVE 3D GAME VIEWPORT
  if (view === 'play' && selectedGame) {
    const modeMeta = SESSION_MODE_META[selectedGame.sessionMode];
    const BackIcon = isAr ? ArrowRight : ArrowLeft;

    return (
      <div className="space-y-3">
        {/* Persistent Top Game Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setView('catalog');
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-xs"
            >
              <BackIcon className="w-3.5 h-3.5" />
              <span>{isAr ? 'العودة إلى الـ ١٠٠ لعبة' : 'Back to 100 Games'}</span>
            </button>

            <div className="flex items-center gap-2">
              <span
                style={{ backgroundColor: selectedGame.accentHex }}
                className="w-8 h-8 rounded-xl text-white flex items-center justify-center text-base shadow-xs shrink-0"
              >
                {selectedGame.icon}
              </span>
              <div>
                <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-600 dark:text-slate-300">
                    #{formatNum(selectedGame.id, numeralMode)}
                  </span>
                  <span>{isAr ? selectedGame.titleAr : selectedGame.titleEn}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black ${modeMeta.cls}`}>
                    {isAr ? modeMeta.badgeAr : modeMeta.badgeEn}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* 1-Player / 2-Teams Interactive Toggle when mode is 'both' */}
            {selectedGame.sessionMode === 'both' && (
              <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActivePlayMode('solo');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 transition-all ${
                    activePlayMode === 'solo'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <User className="w-3 h-3" />
                  <span>{isAr ? 'طالب واحد' : '1-Player'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActivePlayMode('teams');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 transition-all ${
                    activePlayMode === 'teams'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Users className="w-3 h-3" />
                  <span>{isAr ? 'فريقان' : '2-Teams'}</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setView('setup');
              }}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 text-xs font-black flex items-center gap-1"
            >
              <Database className="w-3.5 h-3.5" />
              <span>
                {isAr
                  ? `بنك الأسئلة (${formatNum(activeQuestions.length, numeralMode)})`
                  : `Question Bank (${activeQuestions.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setResetSignal((r) => r + 1);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-xs font-black flex items-center gap-1"
              title={isAr ? 'إعادة اللعب' : 'Replay'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'إعادة' : 'Replay'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              title={isAr ? (muted ? 'تشغيل الصوت' : 'كتم الصوت') : muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            </button>
          </div>
        </div>

        {/* Dynamic Engine Router for ALL 100 Games */}
        {(selectedGame.engineFamily === 'race_duel' ||
          selectedGame.engineFamily === 'show_adventure') && (
          <GameEngineRaceAndShow3D
            game={selectedGame}
            language={language}
            numeralMode={numeralMode}
            questions={activeQuestions}
            activePlayMode={activePlayMode}
            players={players}
            onCelebrate={onCelebrate}
            onAwardPoints={onAwardPoints}
            resetSignal={resetSignal}
          />
        )}

        {(selectedGame.engineFamily === 'mystery' ||
          selectedGame.engineFamily === 'strategy') && (
          <GameEngineMysteryAndStrategy3D
            game={selectedGame}
            language={language}
            numeralMode={numeralMode}
            questions={activeQuestions}
            activePlayMode={activePlayMode}
            players={players}
            onCelebrate={onCelebrate}
            onAwardPoints={onAwardPoints}
            resetSignal={resetSignal}
          />
        )}

        {(selectedGame.engineFamily === 'action' ||
          selectedGame.engineFamily === 'memory') && (
          <GameEngineActionAndMemory3D
            game={selectedGame}
            language={language}
            numeralMode={numeralMode}
            questions={activeQuestions}
            activePlayMode={activePlayMode}
            players={players}
            onCelebrate={onCelebrate}
            onAwardPoints={onAwardPoints}
            resetSignal={resetSignal}
          />
        )}

        {(selectedGame.engineFamily === 'logic' ||
          selectedGame.engineFamily === 'language') && (
          <GameEngineLogicAndLanguage3D
            game={selectedGame}
            language={language}
            numeralMode={numeralMode}
            questions={activeQuestions}
            activePlayMode={activePlayMode}
            players={players}
            onCelebrate={onCelebrate}
            onAwardPoints={onAwardPoints}
            resetSignal={resetSignal}
          />
        )}
      </div>
    );
  }

  // RENDER 3: 100 GAMES CATALOG BROWSER (10 CATEGORIES A–J)
  const activeCatMeta = GAME_CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <div className="space-y-4">
      {/* Top Bar: Question Bank Shortcut + Search + Session Mode Filter */}
      <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-indigo-600/10 via-sky-500/10 to-emerald-500/10 border border-indigo-200 dark:border-indigo-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-indigo-600" />
              <span>
                {isAr
                  ? `مكتبة الـ ١٠٠ لعبة تفاعلية ثلاثية الأبعاد (${formatNum(filteredGames.length, numeralMode)} متاحة)`
                  : `100 Interactive 3D Classroom Games (${filteredGames.length} shown)`}
              </span>
            </h3>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
              {isAr
                ? `جميع الألعاب متصلة الآن بأسئلتك (${formatNum(activeQuestions.length, numeralMode)} سؤال جاهز) — اختر أي لعبة للبدء فوراً.`
                : `All 100 games are live-powered by your Question Bank (${activeQuestions.length} active questions).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setView('setup');
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm flex items-center gap-1.5"
            >
              <Database className="w-3.5 h-3.5" />
              <span>
                {isAr
                  ? `بنك الأسئلة وإعداد الحصة (${formatNum(questions.length, numeralMode)})`
                  : `Question Bank & Setup (${questions.length})`}
              </span>
            </button>
          </div>
        </div>

        {/* Search + Session Mode Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'ابحث باسم اللعبة أو الرقم (1 - 100)...' : 'Search by game name or # (1-100)...'}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 text-xs font-black">
            <span className="text-slate-500 flex items-center gap-1 px-1">
              <Filter className="w-3.5 h-3.5" />
            </span>
            {(
              [
                { id: 'all', ar: 'الكل (١٠٠)', en: 'All (100)' },
                { id: 'solo', ar: 'طالب واحد 1-on-1', en: '1-on-1 Solo' },
                { id: 'teams', ar: 'فريقان / مجموعة', en: 'Teams / Group' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSessionFilter(opt.id);
                }}
                className={`px-2.5 py-1.5 rounded-xl border transition-colors ${
                  sessionFilter === opt.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 10 Category Filter Tabs (A–J) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveCategory('ALL');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all ${
            activeCategory === 'ALL'
              ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
          }`}
        >
          🌟 {isAr ? 'كل الفئات (١٠٠)' : 'All Categories (100)'}
        </button>

        {GAME_CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveCategory(cat.id);
              }}
              style={isSelected ? { backgroundColor: cat.accentHex, borderColor: cat.accentHex } : undefined}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-black border transition-all flex items-center gap-1 ${
                isSelected
                  ? 'text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{isAr ? cat.titleAr.split(':')[0] : `Cat ${cat.id}`}</span>
            </button>
          );
        })}
      </div>

      {activeCatMeta && (
        <div
          style={{ borderColor: activeCatMeta.accentHex }}
          className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border-2 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">{activeCatMeta.icon}</span>
            <div>
              <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                {isAr ? activeCatMeta.titleAr : activeCatMeta.titleEn}
              </div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isAr ? activeCatMeta.subtitleAr : activeCatMeta.subtitleEn}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Games Grid */}
      {filteredGames.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
          <div className="text-sm font-black text-slate-700 dark:text-slate-200">
            {isAr ? 'لا توجد ألعاب مطابقة لخيارات البحث الحالية' : 'No games match your current filters'}
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('ALL');
              setSessionFilter('all');
              setSearchQuery('');
            }}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black"
          >
            {isAr ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredGames.map((g) => {
            const modeMeta = SESSION_MODE_META[g.sessionMode];
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => launchGame(g)}
                className="group text-start p-3.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-500 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        style={{
                          background: `linear-gradient(135deg, ${g.accentHex}, ${g.secondaryHex})`,
                        }}
                        className="w-10 h-10 rounded-xl text-white flex items-center justify-center text-xl shadow-sm group-hover:scale-105 transition-transform shrink-0"
                      >
                        {g.icon}
                      </span>
                      <div>
                        <div className="text-[10px] font-black text-slate-400">
                          #{formatNum(g.id, numeralMode)} · {isAr ? `فئة ${g.category}` : `Cat ${g.category}`}
                        </div>
                        <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
                          {isAr ? g.titleAr : g.titleEn}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {isAr ? g.taglineAr : g.taglineEn}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black ${modeMeta.cls}`}>
                    {isAr ? modeMeta.badgeAr : modeMeta.badgeEn}
                  </span>
                  <span className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                    {isAr ? 'العب 3D ←' : 'Play 3D →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
