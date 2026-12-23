import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  CheckCircle2,
  Crosshair,
  Eye,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { createContactShadowTexture, createStudioThreeContext } from '../../utils/threeSetup';
import {
  CustomGameQuestion,
  getCorrectAnswerText,
  getQuestionPrompt,
  getShuffledOptions,
} from '../../data/gameQuestions';
import { Game100Item } from '../../data/games100Catalog';
import { SessionPlayersConfig } from './QuestionBankSetupPanel';
import {
  create3DLabelTexture,
  ParticleBurstItem,
  spawn3DBurst,
  update3DBursts,
} from './Games3DSceneFactory';

interface GameEngineActionAndMemory3DProps {
  game: Game100Item;
  language: Language;
  numeralMode: NumeralMode;
  questions: CustomGameQuestion[];
  activePlayMode: 'solo' | 'teams';
  players: SessionPlayersConfig;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  resetSignal: number;
}

const CHOICE_COLORS = ['#0EA5E9', '#EC4899', '#10B981', '#F59E0B'];

export const GameEngineActionAndMemory3D: React.FC<GameEngineActionAndMemory3DProps> = ({
  game,
  language,
  numeralMode,
  questions,
  activePlayMode,
  players,
  onCelebrate,
  onAwardPoints,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);

  const isMemoryPairGame =
    game.sceneVariant === 'memory_cards' ||
    game.sceneVariant === 'twin_finder' ||
    game.sceneVariant === 'sound_match' ||
    game.sceneVariant === 'match_connectors' ||
    game.sceneVariant === 'flash_deck';

  const isShellGame = game.sceneVariant === 'shell_shuffle';
  const isSimonGame = game.sceneVariant === 'simon_pads' || game.sceneVariant === 'cube_memory';

  const [qIdx, setQIdx] = useState(0);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [turn, setTurn] = useState<'A' | 'B'>('A');
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'err'>('idle');
  const [pickedOptIdx, setPickedOptIdx] = useState<number | null>(null);

  // Shell Shuffle state (3 cups)
  const [gemCupIdx, setGemCupIdx] = useState(1);
  const [shellPhase, setShellPhase] = useState<'question' | 'pickCup'>('question');

  // Simon sequence state
  const [simonSeq, setSimonSeq] = useState<number[]>([0, 2, 1]);
  const [simonStep, setSimonStep] = useState(0);
  const [simonPhase, setSimonPhase] = useState<'question' | 'repeat'>('question');
  const [simonLitPad, setSimonLitPad] = useState<number | null>(null);

  // Memory Pair Cards from active Question Bank (4 pairs = 8 3D cards)
  const memoryCards = useMemo(() => {
    const slice = Array.from({ length: Math.min(4, questions.length) }, (_, idx) => {
      const q = questions[(qIdx + idx) % questions.length];
      return q;
    });
    const raw = slice.flatMap((q, idx) => [
      { uid: `q-${idx}-${q.id}`, pairId: q.id, label: getQuestionPrompt(q, language), kind: 'Q' as const },
      { uid: `a-${idx}-${q.id}`, pairId: q.id, label: getCorrectAnswerText(q), kind: 'A' as const },
    ]);
    for (let i = raw.length - 1; i > 0; i--) {
      const j = (i * 5 + game.id + qIdx) % (i + 1);
      [raw[i], raw[j]] = [raw[j], raw[i]];
    }
    return raw;
  }, [questions, qIdx, game.id, language]);

  const [flippedCardIndices, setFlippedCardIndices] = useState<number[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);

  useEffect(() => {
    setQIdx(0);
    setScoreA(0);
    setScoreB(0);
    setTurn('A');
    setFeedback('idle');
    setPickedOptIdx(null);
    setGemCupIdx(Math.floor(Math.random() * 3));
    setShellPhase('question');
    setSimonSeq([0, 2, 1]);
    setSimonStep(0);
    setSimonPhase('question');
    setFlippedCardIndices([]);
    setMatchedPairIds([]);
  }, [game.id, resetSignal, activePlayMode]);

  const currentQ = questions[qIdx % Math.max(1, questions.length)];
  const shuffled = useMemo(
    () => (currentQ ? getShuffledOptions(currentQ, qIdx + game.id) : { options: [], correctIdx: 0 }),
    [currentQ, qIdx, game.id]
  );

  const sceneFxRef = useRef<{ burstAt: (idx: number) => void; flashPad: (idx: number) => void } | null>(null);
  const simonLitRef = useRef<number | null>(null);
  simonLitRef.current = simonLitPad;
  const hitChoiceRef = useRef<(idx: number) => void>(() => {});

  const handleActionChoice = (idx: number) => {
    if (isShellGame) {
      if (shellPhase === 'pickCup') {
        const hit = idx === gemCupIdx;
        if (hit) {
          soundEngine.playCelebration();
          sceneFxRef.current?.burstAt(idx);
          setScoreA((s) => s + 25);
          onAwardPoints?.(25, true, game.titleAr);
          onCelebrate();
        } else {
          soundEngine.playGentleWrong();
        }
        setShellPhase('question');
        setGemCupIdx(Math.floor(Math.random() * 3));
        setQIdx((i) => i + 1);
        setPickedOptIdx(null);
        setFeedback('idle');
        return;
      }
    }

    if (isSimonGame && simonPhase === 'repeat') {
      soundEngine.playClick();
      setSimonLitPad(idx);
      window.setTimeout(() => setSimonLitPad(null), 260);
      if (idx === simonSeq[simonStep]) {
        const nextStep = simonStep + 1;
        if (nextStep >= simonSeq.length) {
          soundEngine.playCelebration();
          sceneFxRef.current?.burstAt(idx);
          setScoreA((s) => s + 25);
          onAwardPoints?.(25, true, game.titleAr);
          setSimonPhase('question');
          setSimonStep(0);
          setSimonSeq((prev) => [...prev, (prev.length * 3 + 1) % 4].slice(0, 5));
          setQIdx((i) => i + 1);
          setPickedOptIdx(null);
          setFeedback('idle');
        } else {
          setSimonStep(nextStep);
        }
      } else {
        soundEngine.playGentleWrong();
        setSimonStep(0);
      }
      return;
    }

    if (isMemoryPairGame) {
      if (flippedCardIndices.length >= 2 || flippedCardIndices.includes(idx)) return;
      const card = memoryCards[idx];
      if (!card || matchedPairIds.includes(card.pairId)) return;
      soundEngine.playClick();
      const nextFlip = [...flippedCardIndices, idx];
      setFlippedCardIndices(nextFlip);
      if (nextFlip.length === 2) {
        const c1 = memoryCards[nextFlip[0]];
        const c2 = memoryCards[nextFlip[1]];
        if (c1.pairId === c2.pairId && c1.uid !== c2.uid) {
          soundEngine.playStar();
          sceneFxRef.current?.burstAt(idx);
          const nextMatched = [...matchedPairIds, c1.pairId];
          setMatchedPairIds(nextMatched);
          if (turn === 'A' || activePlayMode === 'solo') setScoreA((s) => s + 20);
          else setScoreB((s) => s + 20);
          onAwardPoints?.(20, true, game.titleAr);
          setFlippedCardIndices([]);
          if (nextMatched.length >= Math.min(4, questions.length)) {
            soundEngine.playCelebration();
            onCelebrate();
          }
        } else {
          soundEngine.playGentleWrong();
          window.setTimeout(() => {
            setFlippedCardIndices([]);
            if (activePlayMode === 'teams') setTurn((t) => (t === 'A' ? 'B' : 'A'));
          }, 800);
        }
      }
      return;
    }

    // Standard 3D Action / Target Raycast Challenge (Balloon Pop, Targets, Fish, Frog, Catch Basket, Bubble Cannon, Planet Shield, Submarine, Observatory, Laser Lock)
    if (feedback !== 'idle') return;
    setPickedOptIdx(idx);
    const isRight = idx === shuffled.correctIdx;
    if (isRight) {
      setFeedback('ok');
      soundEngine.playCheck();
      sceneFxRef.current?.burstAt(idx);
      const actA = activePlayMode === 'solo' || turn === 'A';
      if (actA) setScoreA((s) => s + 15);
      else setScoreB((s) => s + 15);
      onAwardPoints?.(15, true, game.titleAr);

      if (isShellGame) {
        window.setTimeout(() => {
          setShellPhase('pickCup');
          setFeedback('idle');
        }, 650);
        return;
      }
      if (isSimonGame) {
        window.setTimeout(() => {
          setSimonPhase('repeat');
          setFeedback('idle');
          // Flash Simon sequence briefly
          simonSeq.forEach((pad, sIdx) => {
            window.setTimeout(() => {
              soundEngine.playClick();
              setSimonLitPad(pad);
              window.setTimeout(() => setSimonLitPad(null), 260);
            }, sIdx * 480);
          });
        }, 550);
        return;
      }

      window.setTimeout(() => {
        setQIdx((i) => i + 1);
        setPickedOptIdx(null);
        setFeedback('idle');
        if (activePlayMode === 'teams') setTurn((t) => (t === 'A' ? 'B' : 'A'));
      }, 850);
    } else {
      setFeedback('err');
      soundEngine.playGentleWrong();
      onAwardPoints?.(0, false, game.titleAr);
      window.setTimeout(() => {
        setPickedOptIdx(null);
        setFeedback('idle');
        if (activePlayMode === 'teams') setTurn((t) => (t === 'A' ? 'B' : 'A'));
      }, 800);
    }
  };

  hitChoiceRef.current = handleActionChoice;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const studio = createStudioThreeContext(container, {
      backgroundColor: game.bgHex,
      cameraPosition: [0, 4.4, 9.6],
      cameraTarget: [0, 1.3, 0],
      enableOrbit: false,
    });

    const { scene, camera, renderer, maxAnisotropy } = studio;
    const shadowTex = createContactShadowTexture();
    const bursts: ParticleBurstItem[] = [];

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(9.0, 9.4, 0.4, 48),
      new THREE.MeshStandardMaterial({
        color:
          game.sceneVariant === 'aquarium' || game.sceneVariant === 'submarine'
            ? 0x0369a1
            : game.sceneVariant === 'frog_lilypad'
            ? 0x047857
            : 0x1e293b,
        roughness: 0.55,
      })
    );
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    scene.add(floor);

    const targets: THREE.Group[] = [];
    const clickable: THREE.Object3D[] = [];
    const targetCount = isShellGame ? 3 : isMemoryPairGame ? 8 : Math.max(2, Math.min(4, shuffled.options.length || 4));

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 });

    for (let i = 0; i < targetCount; i++) {
      const g = new THREE.Group();
      const spread = targetCount === 8 ? 1.85 : 2.5;
      if (targetCount === 8) {
        const r = Math.floor(i / 4);
        const c = i % 4;
        g.position.set((c - 1.5) * 2.15, 0.65 + (1 - r) * 1.65, 0);
      } else {
        g.position.set((i - (targetCount - 1) / 2) * spread, 1.35, 0);
      }

      const labelText = isShellGame
        ? formatNum(`${i + 1}`, numeralMode)
        : isMemoryPairGame
        ? formatNum(`${i + 1}`, numeralMode)
        : shuffled.options[i] || `${i + 1}`;
      const col = CHOICE_COLORS[i % CHOICE_COLORS.length];
      const tex = create3DLabelTexture(labelText, col, '#FFFFFF', '#FFFFFF', maxAnisotropy);

      if (game.sceneVariant === 'balloon_pop' || game.sceneVariant === 'celebration_pop' || game.sceneVariant === 'bubble_launcher') {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.82, 24, 20),
          new THREE.MeshPhysicalMaterial({
            map: tex,
            roughness: 0.12,
            clearcoat: 1,
          })
        );
        orb.scale.set(1, 1.15, 1);
        orb.castShadow = true;
        orb.userData.hitIdx = i;
        const stringLine = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6),
          goldMat
        );
        stringLine.position.y = -1.25;
        g.add(orb, stringLine);
        clickable.push(orb);
      } else if (game.sceneVariant === 'shell_shuffle') {
        const cup = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.8, 1.35, 22),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.3 })
        );
        cup.castShadow = true;
        cup.userData.hitIdx = i;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 10, 22), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.68;
        g.add(cup, rim);
        clickable.push(cup);
      } else if (game.sceneVariant === 'simon_pads' || game.sceneVariant === 'cube_memory') {
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(1.75, 0.65, 1.55),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(col),
            emissive: new THREE.Color(col),
            emissiveIntensity: 0.22,
            roughness: 0.25,
          })
        );
        pad.userData.hitIdx = i;
        pad.name = 'simonPad';
        g.add(pad);
        clickable.push(pad);
      } else {
        // 3D Target Plaque / Lilypad / Flask / Planet / Card
        const plaque = new THREE.Mesh(
          game.sceneVariant === 'aquarium' || game.sceneVariant === 'observatory' || game.sceneVariant === 'dartboard'
            ? new THREE.CylinderGeometry(0.85, 0.85, 0.32, 26)
            : new THREE.BoxGeometry(1.85, 1.25, 0.32),
          new THREE.MeshStandardMaterial({ map: tex, roughness: 0.28, metalness: 0.18 })
        );
        if (game.sceneVariant === 'aquarium' || game.sceneVariant === 'observatory' || game.sceneVariant === 'dartboard') {
          plaque.rotation.x = Math.PI / 2;
        }
        plaque.castShadow = true;
        plaque.userData.hitIdx = i;
        const shadow = new THREE.Mesh(
          new THREE.PlaneGeometry(1.4, 1.4),
          new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.4 })
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = -1.3;
        g.add(plaque, shadow);
        clickable.push(plaque);
      }

      scene.add(g);
      targets.push(g);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickable, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.hitIdx;
        if (typeof idx === 'number') {
          hitChoiceRef.current(idx);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    sceneFxRef.current = {
      burstAt: (idx: number) => {
        const g = targets[idx];
        const pos = g ? g.position.clone() : new THREE.Vector3(0, 1.4, 0);
        spawn3DBurst(scene, pos, bursts);
      },
      flashPad: () => {},
    };

    studio.startLoop((delta, elapsed) => {
      update3DBursts(scene, bursts, delta);
      targets.forEach((g, idx) => {
        if (isSimonGame) {
          const pad = g.getObjectByName('simonPad') as THREE.Mesh | undefined;
          if (pad) {
            const lit = simonLitRef.current === idx;
            (pad.material as THREE.MeshStandardMaterial).emissiveIntensity = lit ? 1.5 : 0.22;
            g.position.y = THREE.MathUtils.damp(g.position.y, lit ? 1.65 : 1.2, 10, delta);
          }
        } else if (isShellGame) {
          g.position.y = 0.8 + Math.sin(elapsed * 2 + idx) * 0.08;
        } else if (isMemoryPairGame) {
          g.rotation.y = Math.sin(elapsed * 1.1 + idx * 0.6) * 0.14;
        } else {
          g.position.y = 1.45 + Math.sin(elapsed * 2.4 + idx * 1.3) * 0.28;
          g.rotation.y = Math.sin(elapsed * 1.2 + idx) * 0.22;
        }
      });
    });

    return () => {
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      studio.dispose();
    };
  }, [game.id, game.bgHex, game.sceneVariant, qIdx, shuffled.options, isShellGame, isSimonGame, isMemoryPairGame, numeralMode]);

  return (
    <div className="h-full flex flex-col gap-3 p-3 sm:p-4 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      {/* Live Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs text-xs sm:text-sm font-black">
        <div className="flex items-center gap-3">
          <span className="text-sky-700 dark:text-sky-300 font-mono-num">
            {activePlayMode === 'solo' ? players.soloName : players.teamAName}: {formatNum(scoreA, numeralMode)}
          </span>
          {activePlayMode === 'teams' && (
            <>
              <span className="text-slate-300">|</span>
              <span className="text-rose-600 dark:text-rose-400 font-mono-num">
                {players.teamBName}: {formatNum(scoreB, numeralMode)}
              </span>
            </>
          )}
        </div>
        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-300">
          {isShellGame && shellPhase === 'pickCup'
            ? isAr
              ? 'اختر الكوب الذي يختبئ تحته الكنز!'
              : 'Pick the 3D cup hiding the gem!'
            : isSimonGame && simonPhase === 'repeat'
            ? isAr
              ? `كرر الإضاءة (${formatNum(simonStep + 1, numeralMode)}/${formatNum(simonSeq.length, numeralMode)})`
              : `Repeat light sequence (${simonStep + 1}/${simonSeq.length})`
            : isAr
            ? game.taglineAr
            : game.taglineEn}
        </span>
      </div>

      {/* 3D Viewport */}
      <div className="relative w-full h-56 sm:h-64 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 shrink-0">
        <div ref={mountRef} className="w-full h-full cursor-crosshair" />
        <div className="pointer-events-none absolute top-3 start-3 px-3 py-1 rounded-xl bg-black/50 text-white text-[11px] font-bold border border-white/15 flex items-center gap-1.5">
          {isMemoryPairGame ? <Eye className="w-3.5 h-3.5" /> : <Crosshair className="w-3.5 h-3.5" />}
          <span>
            {isMemoryPairGame
              ? isAr
                ? 'طابق بطاقات الأسئلة مع الإجابات بالأسفل أو في المشهد'
                : 'Match Question cards with Answer cards'
              : isAr
              ? 'انقر مباشرة على الهدف 3D الصحيح أو اختره من الأزرار'
              : 'Click the right 3D target directly or use buttons below'}
          </span>
        </div>
      </div>

      {/* Memory Pairs Grid Mode */}
      {isMemoryPairGame ? (
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>
              {isAr
                ? `المطابقات: ${formatNum(matchedPairIds.length, numeralMode)} / ${formatNum(Math.min(4, questions.length), numeralMode)}`
                : `Matched: ${matchedPairIds.length} / ${Math.min(4, questions.length)}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setMatchedPairIds([]);
                setFlippedCardIndices([]);
                setQIdx((i) => i + 4);
              }}
              className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 flex items-center gap-1 font-extrabold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'مجموعة جديدة' : 'Next Set'}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {memoryCards.map((card, idx) => {
              const isMatched = matchedPairIds.includes(card.pairId);
              const isRevealed = isMatched || flippedCardIndices.includes(idx);
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleActionChoice(idx)}
                  className={`min-h-[82px] p-2.5 rounded-2xl border-2 text-xs font-black transition-all active:scale-95 flex flex-col items-center justify-center text-center gap-1 ${
                    isMatched
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-200'
                      : isRevealed
                      ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-500 text-slate-900 dark:text-white'
                      : 'bg-gradient-to-br from-indigo-600 to-sky-600 border-indigo-700 text-white hover:brightness-110'
                  }`}
                >
                  {isRevealed ? (
                    <>
                      <span className="text-[10px] opacity-75">
                        {card.kind === 'Q' ? (isAr ? 'سؤال' : 'Question') : isAr ? 'إجابة' : 'Answer'}
                      </span>
                      <span className="line-clamp-3">{card.label}</span>
                    </>
                  ) : (
                    <span className="text-xl font-mono-num">✦ {formatNum(idx + 1, numeralMode)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
          {isShellGame && shellPhase === 'pickCup' ? (
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((cupIdx) => (
                <button
                  key={cupIdx}
                  type="button"
                  onClick={() => handleActionChoice(cupIdx)}
                  className="py-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 hover:bg-amber-500 hover:text-white text-sm font-black transition-all"
                >
                  🥤 {isAr ? `كوب ${formatNum(cupIdx + 1, numeralMode)}` : `Cup ${cupIdx + 1}`}
                </button>
              ))}
            </div>
          ) : isSimonGame && simonPhase === 'repeat' ? (
            <div className="grid grid-cols-4 gap-2.5">
              {[0, 1, 2, 3].map((padIdx) => (
                <button
                  key={padIdx}
                  type="button"
                  onClick={() => handleActionChoice(padIdx)}
                  style={{ backgroundColor: CHOICE_COLORS[padIdx] }}
                  className={`py-4 rounded-2xl text-white font-black text-sm shadow-md transition-transform active:scale-95 ${
                    simonLitPad === padIdx ? 'ring-4 ring-white scale-105' : ''
                  }`}
                >
                  {formatNum(padIdx + 1, numeralMode)}
                </button>
              ))}
            </div>
          ) : currentQ ? (
            <>
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                  {isAr
                    ? `تحدي ${formatNum((qIdx % questions.length) + 1, numeralMode)} / ${formatNum(questions.length, numeralMode)}`
                    : `Challenge ${(qIdx % questions.length) + 1} / ${questions.length}`}
                </span>
              </div>
              <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {getQuestionPrompt(currentQ, language)}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {shuffled.options.map((opt, idx) => {
                  const isPicked = pickedOptIdx === idx;
                  const isRight = idx === shuffled.correctIdx;
                  const showRight = feedback !== 'idle' && isRight;
                  const showWrong = feedback === 'err' && isPicked && !isRight;
                  return (
                    <button
                      key={`${currentQ.id}-${idx}`}
                      type="button"
                      onClick={() => handleActionChoice(idx)}
                      className={`min-h-[48px] px-4 py-2.5 rounded-2xl border-2 text-sm font-black transition-all active:scale-95 flex items-center justify-center gap-2 ${
                        showRight
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : showWrong
                          ? 'bg-rose-500 text-white border-rose-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-pink-500 text-slate-900 dark:text-white'
                      }`}
                    >
                      {showRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {showWrong && <XCircle className="w-4 h-4 shrink-0" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
};
