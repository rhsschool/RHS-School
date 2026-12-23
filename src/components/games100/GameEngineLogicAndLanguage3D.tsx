import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  CheckCircle2,
  Delete,
  RotateCcw,
  Sparkles,
  ToggleLeft,
  XCircle,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { createContactShadowTexture, createStudioThreeContext } from '../../utils/threeSetup';
import {
  buildSpellingTokens,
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

interface GameEngineLogicAndLanguage3DProps {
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

const CUBE_PALETTE = ['#0EA5E9', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];

export const GameEngineLogicAndLanguage3D: React.FC<GameEngineLogicAndLanguage3DProps> = ({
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

  const [qIdx, setQIdx] = useState(0);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [turn, setTurn] = useState<'A' | 'B'>('A');
  const [progressLevel, setProgressLevel] = useState(0);
  const [tiltTarget, setTiltTarget] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'err'>('idle');
  const [pickedOptIdx, setPickedOptIdx] = useState<number | null>(null);

  // Spelling / Language cube state
  const [forceMcqMode, setForceMcqMode] = useState(false);
  const [pickedTokenIds, setPickedTokenIds] = useState<string[]>([]);

  const currentQ = questions[qIdx % Math.max(1, questions.length)];
  const correctAnswer = currentQ ? getCorrectAnswerText(currentQ) : '';
  const cleanSpellingChars = useMemo(
    () => Array.from(correctAnswer.trim().replace(/\s+/g, '')),
    [correctAnswer]
  );

  const canUseSpellingCubes =
    game.engineFamily === 'language' &&
    !forceMcqMode &&
    cleanSpellingChars.length >= 2 &&
    cleanSpellingChars.length <= 10;

  const spellingData = useMemo(
    () => buildSpellingTokens(correctAnswer),
    [correctAnswer]
  );

  const shuffled = useMemo(
    () => (currentQ ? getShuffledOptions(currentQ, qIdx + game.id) : { options: [], correctIdx: 0 }),
    [currentQ, qIdx, game.id]
  );

  const sceneFxRef = useRef<{ burst: (colorHex?: number) => void } | null>(null);
  const progressRef = useRef(0);
  progressRef.current = progressLevel;
  const tiltRef = useRef(0);
  tiltRef.current = tiltTarget;
  const pickedTokenIdsRef = useRef<string[]>([]);
  pickedTokenIdsRef.current = pickedTokenIds;

  useEffect(() => {
    setQIdx(0);
    setScoreA(0);
    setScoreB(0);
    setTurn('A');
    setProgressLevel(0);
    setTiltTarget(0);
    setFeedback('idle');
    setPickedOptIdx(null);
    setPickedTokenIds([]);
    setForceMcqMode(false);
  }, [game.id, resetSignal, activePlayMode]);

  const advanceNextQuestion = () => {
    setQIdx((i) => i + 1);
    setPickedOptIdx(null);
    setPickedTokenIds([]);
    setFeedback('idle');
    setTiltTarget(0);
    if (activePlayMode === 'teams') {
      setTurn((t) => (t === 'A' ? 'B' : 'A'));
    }
  };

  const awardSuccess = (pts = 20) => {
    soundEngine.playCheck();
    setFeedback('ok');
    setProgressLevel((p) => (p >= 8 ? 1 : p + 1));
    setTiltTarget(0);
    sceneFxRef.current?.burst(0x10b981);
    if (activePlayMode === 'teams' && turn === 'B') {
      setScoreB((s) => s + pts);
    } else {
      setScoreA((s) => s + pts);
    }
    onAwardPoints?.(pts, true, game.titleAr);
    onCelebrate();
    window.setTimeout(advanceNextQuestion, 850);
  };

  const handleMcqPick = (idx: number) => {
    if (feedback !== 'idle') return;
    setPickedOptIdx(idx);
    if (idx === shuffled.correctIdx) {
      awardSuccess(20);
    } else {
      soundEngine.playGentleWrong();
      setFeedback('err');
      setTiltTarget(idx % 2 === 0 ? -0.32 : 0.32);
      onAwardPoints?.(0, false, game.titleAr);
      window.setTimeout(() => {
        setFeedback('idle');
        setPickedOptIdx(null);
      }, 650);
    }
  };

  const handleCubeTokenClick = (token: { id: string; char: string; isDecoy: boolean }) => {
    if (!canUseSpellingCubes || feedback !== 'idle') return;
    if (pickedTokenIds.includes(token.id)) return;
    soundEngine.playClick();

    const nextIds = [...pickedTokenIds, token.id];
    setPickedTokenIds(nextIds);

    const assembled = nextIds
      .map((id) => spellingData.poolTokens.find((t) => t.id === id)?.char ?? '')
      .join('');
    const targetStr = spellingData.targetTokens.join('');

    if (nextIds.length >= spellingData.targetTokens.length) {
      if (assembled === targetStr) {
        awardSuccess(25);
      } else {
        soundEngine.playGentleWrong();
        setFeedback('err');
        setTiltTarget(-0.25);
        window.setTimeout(() => {
          setPickedTokenIds([]);
          setFeedback('idle');
          setTiltTarget(0);
        }, 700);
      }
    }
  };

  const cubeClickRef = useRef<(index: number) => void>(() => {});
  cubeClickRef.current = (index: number) => {
    const tok = spellingData.poolTokens[index];
    if (tok) handleCubeTokenClick(tok);
  };

  // Three.js PBR Stage
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const studio = createStudioThreeContext(container, {
      backgroundColor: game.bgHex,
      cameraPosition: [0, 4.6, 9.2],
      cameraTarget: [0, 1.3, 0],
      fov: 44,
    });
    const { scene, camera, renderer } = studio;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();
    const bursts: ParticleBurstItem[] = [];
    const createdTex: THREE.Texture[] = [];

    // Ground stage plinth
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.9, 0.36, 40),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 })
    );
    floor.position.y = -0.18;
    floor.receiveShadow = true;
    scene.add(floor);

    const accentRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.55, 0.06, 12, 48),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(game.accentHex),
        emissive: new THREE.Color(game.accentHex),
        emissiveIntensity: 0.35,
      })
    );
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 0.02;
    scene.add(accentRing);

    const variant = game.sceneVariant;
    const isScale = variant === 'balance_scale';
    const isTrain =
      variant === 'sorting_train' ||
      variant === 'skip_train' ||
      variant === 'syllable_train' ||
      variant === 'sequence_builder';
    const isFactory = variant === 'factory_machine' || variant === 'pipe_counter';

    // 1) Balance Scale Pivot Group
    let scaleBeam: THREE.Group | null = null;
    if (isScale) {
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.85 });
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.7, 20), brassMat);
      pillar.position.y = 1.35;
      pillar.castShadow = true;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.24, 24), brassMat);
      base.position.y = 0.12;
      scene.add(pillar, base);

      scaleBeam = new THREE.Group();
      scaleBeam.position.y = 2.65;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 0.18), brassMat);
      scaleBeam.add(bar);

      [-2.3, 2.3].forEach((px, sideIdx) => {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 10), brassMat);
        cord.position.set(px, -0.55, 0);
        const pan = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.65, 0.22, 24),
          new THREE.MeshStandardMaterial({
            color: sideIdx === 0 ? 0x0ea5e9 : 0x10b981,
            roughness: 0.28,
            metalness: 0.65,
          })
        );
        pan.position.set(px, -1.15, 0);
        scaleBeam?.add(cord, pan);
      });
      scene.add(scaleBeam);
    }

    // 2) Train Assembly
    const trainGroup = new THREE.Group();
    const trainWheels: THREE.Mesh[] = [];
    if (isTrain) {
      const railL = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.08, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 })
      );
      railL.position.set(0, 0.04, 0.55);
      const railR = railL.clone();
      railR.position.z = -0.55;
      scene.add(railL, railR);

      // Locomotive
      const loco = new THREE.Group();
      const boiler = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 1.4, 20),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(game.accentHex), roughness: 0.3, metalness: 0.3 })
      );
      boiler.rotation.z = Math.PI / 2;
      boiler.position.set(1.5, 0.72, 0);
      boiler.castShadow = true;
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.15, 1.0),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(game.secondaryHex), roughness: 0.32 })
      );
      cab.position.set(0.55, 0.9, 0);
      const chimney = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.12, 0.55, 14),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.25 })
      );
      chimney.position.set(1.9, 1.3, 0);
      loco.add(boiler, cab, chimney);
      trainGroup.add(loco);

      // 3 Cargo cars
      for (let c = 0; c < 3; c++) {
        const car = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.52, 0.92),
          new THREE.MeshStandardMaterial({
            color: CUBE_PALETTE[c % CUBE_PALETTE.length],
            roughness: 0.35,
            metalness: 0.2,
          })
        );
        car.position.set(-0.6 - c * 1.45, 0.58, 0);
        car.castShadow = true;
        trainGroup.add(car);
      }

      for (let w = 0; w < 5; w++) {
        for (const wz of [-0.52, 0.52]) {
          const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.24, 0.24, 0.1, 16),
            new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.6 })
          );
          wheel.rotation.x = Math.PI / 2;
          wheel.position.set(1.8 - w * 1.25, 0.24, wz);
          trainGroup.add(wheel);
          trainWheels.push(wheel);
        }
      }
      scene.add(trainGroup);
    }

    // 3) Factory Gears / Pipes
    const gears: THREE.Mesh[] = [];
    if (isFactory) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 2.2, 1.8),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(game.accentHex), roughness: 0.32, metalness: 0.35 })
      );
      box.position.set(0, 1.15, -0.5);
      box.castShadow = true;
      scene.add(box);

      const glassTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 1.8, 20),
        new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.58, roughness: 0.08, clearcoat: 1 })
      );
      glassTube.position.set(0, 2.8, -0.5);
      scene.add(glassTube);

      for (let g = 0; g < 2; g++) {
        const gear = new THREE.Mesh(
          new THREE.TorusGeometry(0.52, 0.12, 8, 12),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 })
        );
        gear.position.set(g === 0 ? -1.45 : 1.45, 1.45, 0.2);
        scene.add(gear);
        gears.push(gear);
      }
    }

    // 4) Progress Stack Blocks (visible across Logic & Tower/Bridge/Cube games)
    const stackBlocks: THREE.Mesh[] = [];
    if (!isScale && !isTrain) {
      const stackX = isFactory ? 2.4 : 0;
      for (let i = 0; i < 8; i++) {
        const blk = new THREE.Mesh(
          new THREE.BoxGeometry(1.5 - i * 0.07, 0.38, 1.1 - i * 0.05),
          new THREE.MeshStandardMaterial({
            color: CUBE_PALETTE[i % CUBE_PALETTE.length],
            roughness: 0.28,
            metalness: 0.25,
          })
        );
        blk.position.set(stackX, 0.22 + i * 0.42, 0);
        blk.castShadow = true;
        blk.visible = false;
        scene.add(blk);
        stackBlocks.push(blk);
      }
    }

    // 5) Language 3D Interactive Letter Cubes (when canUseSpellingCubes)
    const letterCubeMeshes: THREE.Mesh[] = [];
    if (game.engineFamily === 'language') {
      const tokens = canUseSpellingCubes ? spellingData.poolTokens : [];
      const count = tokens.length;
      const spacing = Math.min(1.15, 7.6 / Math.max(1, count));
      const startX = -((count - 1) * spacing) / 2;

      tokens.forEach((tok, idx) => {
        const color = CUBE_PALETTE[idx % CUBE_PALETTE.length];
        const tex = create3DLabelTexture(tok.char, color, '#FFFFFF', '#FDE047', maxAniso);
        createdTex.push(tex);
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(0.84, 0.84, 0.84),
          new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.3,
            metalness: 0.15,
          })
        );
        cube.position.set(startX + idx * spacing, 0.72, 2.2);
        cube.castShadow = true;
        cube.userData = { cubeIdx: idx };
        scene.add(cube);
        letterCubeMeshes.push(cube);
      });
    }

    sceneFxRef.current = {
      burst: (colorHex = 0x10b981) => {
        spawn3DBurst(scene, new THREE.Vector3(0, 2.1, 0.5), bursts, [colorHex, 0xfbbf24, 0x38bdf8, 0xf43f5e], 22);
      },
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handlePointerDown = (ev: PointerEvent) => {
      if (letterCubeMeshes.length === 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(letterCubeMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.cubeIdx;
        if (typeof idx === 'number') {
          cubeClickRef.current(idx);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    studio.startLoop((delta, elapsed) => {
      if (scaleBeam) {
        scaleBeam.rotation.z += (tiltRef.current - scaleBeam.rotation.z) * Math.min(1, delta * 8);
      }

      if (isTrain) {
        const targetX = -1.6 + progressRef.current * 0.48;
        trainGroup.position.x += (targetX - trainGroup.position.x) * Math.min(1, delta * 4);
        trainGroup.position.y = Math.sin(elapsed * 6) * 0.025;
        trainWheels.forEach((w) => {
          w.rotation.y -= delta * 2.5;
        });
      }

      gears.forEach((g, idx) => {
        g.rotation.z += delta * (idx === 0 ? 1.8 : -1.8);
      });

      stackBlocks.forEach((blk, idx) => {
        const shouldShow = idx < progressRef.current;
        blk.visible = shouldShow;
        if (shouldShow) {
          blk.rotation.y = Math.sin(elapsed * 1.4 + idx * 0.4) * 0.08;
        }
      });

      letterCubeMeshes.forEach((cube, idx) => {
        const isUsed = pickedTokenIdsRef.current.includes(spellingData.poolTokens[idx]?.id ?? '');
        const targetY = isUsed ? 1.55 : 0.72 + Math.sin(elapsed * 2.4 + idx * 0.6) * 0.08;
        cube.position.y += (targetY - cube.position.y) * Math.min(1, delta * 9);
        cube.scale.setScalar(isUsed ? 0.72 : 1.0);
      });

      update3DBursts(scene, bursts, delta);
    });

    return () => {
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      createdTex.forEach((t) => t.dispose());
      shadowTex.dispose();
      studio.dispose();
    };
  }, [game.id, game.bgHex, game.accentHex, game.secondaryHex, game.sceneVariant, game.engineFamily, canUseSpellingCubes, spellingData]);

  const promptText = currentQ ? getQuestionPrompt(currentQ, language) : '';
  const assembledChars = pickedTokenIds.map(
    (id) => spellingData.poolTokens.find((t) => t.id === id)?.char ?? ''
  );

  return (
    <div className="space-y-3">
      {/* Scoreboard Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        {activePlayMode === 'teams' ? (
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-3 py-1 rounded-xl text-xs font-black border ${
                turn === 'A'
                  ? 'bg-sky-600 text-white border-sky-500 shadow-sm'
                  : 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-200 border-sky-200'
              }`}
            >
              {players.teamAName}: {formatNum(scoreA, numeralMode)}
            </span>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-black border ${
                turn === 'B'
                  ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-200 border-rose-200'
              }`}
            >
              {players.teamBName}: {formatNum(scoreB, numeralMode)}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-300 text-xs font-black flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {players.soloName}: {formatNum(scoreA, numeralMode)}
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-200 border border-indigo-200 text-xs font-bold">
              {isAr ? `المرحلة ${formatNum(progressLevel, numeralMode)} / ٨` : `Stage ${progressLevel} / 8`}
            </span>
          </div>
        )}

        {game.engineFamily === 'language' && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setForceMcqMode((m) => !m);
              setPickedTokenIds([]);
            }}
            className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1"
          >
            <ToggleLeft className="w-3.5 h-3.5 text-teal-600" />
            <span>
              {canUseSpellingCubes
                ? isAr
                  ? 'التبديل للاختيارات'
                  : 'Switch to MCQ'
                : isAr
                ? 'وضع مكعبات الحروف'
                : 'Letter Cubes Mode'}
            </span>
          </button>
        )}
      </div>

      {/* 3D Viewport */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg bg-slate-950">
        <div ref={mountRef} className="w-full h-[250px] sm:h-[290px]" />

        <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-xl bg-slate-900/90 text-white text-[11px] font-black border border-white/15">
            {game.icon} {isAr ? game.taglineAr : game.taglineEn}
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-slate-900/90 text-emerald-300 text-[11px] font-black border border-emerald-400/30">
            {isAr ? `سؤال ${formatNum((qIdx % questions.length) + 1, numeralMode)} / ${formatNum(questions.length, numeralMode)}` : `Q ${(qIdx % questions.length) + 1} / ${questions.length}`}
          </span>
        </div>

        {feedback !== 'idle' && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2">
            <span
              className={`px-4 py-1.5 rounded-xl text-xs font-black shadow-lg flex items-center gap-1.5 ${
                feedback === 'ok' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              {feedback === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {feedback === 'ok'
                ? isAr
                  ? 'إجابة رائعة! +٢٠ نقطة'
                  : 'Awesome! +20 Points'
                : isAr
                ? 'حاول مرة أخرى!'
                : 'Try again!'}
            </span>
          </div>
        )}
      </div>

      {/* Live Question Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-200 dark:border-indigo-900 shadow-sm space-y-3">
        <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white text-center">
          {promptText}
        </div>

        {canUseSpellingCubes ? (
          <div className="space-y-3">
            {/* Target Slots */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              {spellingData.targetTokens.map((_, slotIdx) => {
                const filledChar = assembledChars[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-base font-black border-2 transition-all ${
                      filledChar
                        ? 'bg-teal-600 text-white border-teal-500 shadow-sm scale-105'
                        : 'bg-white dark:bg-slate-900 text-slate-300 border-dashed border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {filledChar || '•'}
                  </div>
                );
              })}
            </div>

            {/* Clickable Pool Tiles */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {spellingData.poolTokens.map((tok, i) => {
                const used = pickedTokenIds.includes(tok.id);
                return (
                  <button
                    key={tok.id}
                    type="button"
                    disabled={used || feedback !== 'idle'}
                    onClick={() => handleCubeTokenClick(tok)}
                    style={!used ? { backgroundColor: CUBE_PALETTE[i % CUBE_PALETTE.length] } : undefined}
                    className={`w-11 h-11 rounded-xl font-black text-base transition-all ${
                      used
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 opacity-40 cursor-not-allowed'
                        : 'text-white shadow-md hover:-translate-y-0.5 active:scale-95'
                    }`}
                  >
                    {tok.char}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPickedTokenIds((prev) => prev.slice(0, -1));
                }}
                disabled={pickedTokenIds.length === 0}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 disabled:opacity-40"
              >
                <Delete className="w-3.5 h-3.5" />
                <span>{isAr ? 'تراجع' : 'Backspace'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPickedTokenIds([]);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? 'مسح' : 'Clear'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {shuffled.options.map((opt, idx) => {
              const isPicked = pickedOptIdx === idx;
              const isRight = idx === shuffled.correctIdx;
              let cls =
                'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-indigo-400 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/30';
              if (feedback === 'ok' && isRight) {
                cls = 'bg-emerald-600 border-emerald-500 text-white shadow-md';
              } else if (feedback === 'err' && isPicked) {
                cls = 'bg-rose-600 border-rose-500 text-white';
              }
              return (
                <button
                  key={`${qIdx}-${idx}`}
                  type="button"
                  onClick={() => handleMcqPick(idx)}
                  className={`px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all flex items-center justify-between gap-2 ${cls}`}
                >
                  <span>{opt}</span>
                  <span className="w-6 h-6 rounded-lg bg-black/10 flex items-center justify-center text-[11px]">
                    {formatNum(idx + 1, numeralMode)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
