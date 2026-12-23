import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Bell, CheckCircle2, Flame, RotateCcw, Sparkles, Timer, Trophy, XCircle } from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { createCheckerTexture, createContactShadowTexture, createStudioThreeContext } from '../../utils/threeSetup';
import {
  CustomGameQuestion,
  getQuestionPrompt,
  getShuffledOptions,
} from '../../data/gameQuestions';
import { Game100Item } from '../../data/games100Catalog';
import { SessionPlayersConfig } from './QuestionBankSetupPanel';
import {
  buildProceduralActor,
  ParticleBurstItem,
  spawn3DBurst,
  update3DBursts,
} from './Games3DSceneFactory';

interface GameEngineRaceAndShow3DProps {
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

export const GameEngineRaceAndShow3D: React.FC<GameEngineRaceAndShow3DProps> = ({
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
  const [turn, setTurn] = useState<'A' | 'B'>('A');
  const [buzzedTeam, setBuzzedTeam] = useState<'A' | 'B' | null>(null);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [streak, setStreak] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'err'>('idle');
  const [winner, setWinner] = useState<'A' | 'B' | null>(null);

  const isTimedMode = game.sceneVariant === 'sprint_60' || game.sceneVariant === 'hot_timer' || game.sceneVariant === 'rapid_finale';
  const initialSeconds = game.sceneVariant === 'hot_timer' ? 12 : game.sceneVariant === 'sprint_60' ? 60 : 45;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [timeExpired, setTimeExpired] = useState(false);

  const goalPoints =
    game.sceneVariant === 'star_ladder' || game.sceneVariant === 'podium_climb'
      ? 8
      : game.sceneVariant === 'boss' || game.sceneVariant === 'meteor_shield' || game.sceneVariant === 'treasure_rescue'
      ? 6
      : 7;

  const isBuzzerGame = game.sceneVariant === 'buzzer' || game.sceneVariant === 'mental_duel';

  // Reset on game switch or manual replay
  useEffect(() => {
    setQIdx(0);
    setTurn('A');
    setBuzzedTeam(null);
    setScoreA(0);
    setScoreB(0);
    setStreak(0);
    setPickedIdx(null);
    setFeedback('idle');
    setWinner(null);
    setSecondsLeft(initialSeconds);
    setTimeExpired(false);
  }, [game.id, resetSignal, initialSeconds, activePlayMode]);

  // Timer countdown for sprint / hot-timer modes
  useEffect(() => {
    if (!isTimedMode || winner || timeExpired) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          soundEngine.playWhistle();
          if (game.sceneVariant === 'hot_timer' && activePlayMode === 'teams') {
            // Bomb popped on current turn -> other team scores
            setTurn((t) => {
              const other = t === 'A' ? 'B' : 'A';
              if (other === 'A') setScoreA((s) => s + 1);
              else setScoreB((s) => s + 1);
              return other;
            });
            return initialSeconds;
          }
          setTimeExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimedMode, winner, timeExpired, game.sceneVariant, activePlayMode, initialSeconds]);

  const currentQ = questions[qIdx % Math.max(1, questions.length)];
  const shuffled = useMemo(
    () => (currentQ ? getShuffledOptions(currentQ, qIdx + game.id) : { options: [], correctIdx: 0 }),
    [currentQ, qIdx, game.id]
  );

  // Refs for 3D render loop
  const stateRef = useRef({
    scoreA: 0,
    scoreB: 0,
    goal: goalPoints,
    turn: 'A' as 'A' | 'B',
    buzzedTeam: null as 'A' | 'B' | null,
    activePlayMode,
    impulseA: 0,
    impulseB: 0,
    kickAnim: 0,
    kickSuccess: false,
    secondsRatio: 1,
  });
  stateRef.current.scoreA = scoreA;
  stateRef.current.scoreB = scoreB;
  stateRef.current.goal = goalPoints;
  stateRef.current.turn = turn;
  stateRef.current.buzzedTeam = buzzedTeam;
  stateRef.current.activePlayMode = activePlayMode;
  stateRef.current.secondsRatio = Math.max(0, secondsLeft / Math.max(1, initialSeconds));

  const sceneHookRef = useRef<{ burst: (isA: boolean) => void; kick: (ok: boolean) => void } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const studio = createStudioThreeContext(container, {
      backgroundColor: game.bgHex,
      cameraPosition:
        game.sceneVariant === 'soccer'
          ? [0, 3.8, 8.8]
          : game.sceneVariant === 'mountain' || game.sceneVariant === 'star_ladder'
          ? [0, 4.4, 10.2]
          : [0, 4.8, 9.8],
      cameraTarget: [0, 1.1, 0],
      enableOrbit: true,
      minDistance: 5,
      maxDistance: 16,
    });

    const { scene, maxAnisotropy } = studio;
    const shadowTex = createContactShadowTexture();
    const bursts: ParticleBurstItem[] = [];

    // Ground Stage / Arena Floor
    const floorMat = new THREE.MeshStandardMaterial({
      color:
        game.sceneVariant === 'boat'
          ? 0x0284c7
          : game.sceneVariant === 'soccer' || game.sceneVariant === 'farm' || game.sceneVariant === 'zoo'
          ? 0x15803d
          : game.sceneVariant === 'mountain'
          ? 0xe2e8f0
          : 0x1e293b,
      roughness: game.sceneVariant === 'boat' ? 0.2 : 0.72,
      metalness: game.sceneVariant === 'boat' ? 0.2 : 0.08,
    });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10, 0.5, 48), floorMat);
    floor.position.y = -0.25;
    floor.receiveShadow = true;
    scene.add(floor);

    // Decorative glowing rim ring
    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.8, 0.09, 10, 64),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(game.accentHex),
        emissive: new THREE.Color(game.accentHex),
        emissiveIntensity: 0.45,
        roughness: 0.3,
      })
    );
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.02;
    scene.add(rimRing);

    const actorA = buildProceduralActor(game.sceneVariant, game.accentHex, shadowTex);
    const actorB = buildProceduralActor(game.sceneVariant, game.secondaryHex, shadowTex);

    // Variant-specific stage landmarks
    const dynamicProps: THREE.Object3D[] = [];
    let ropeGroup: THREE.Group | null = null;
    let ballMesh: THREE.Mesh | null = null;
    let keeperGroup: THREE.Group | null = null;
    let bossGroup: THREE.Group | null = null;
    let bridgePlanks: THREE.Mesh[] = [];
    let ladderRungs: THREE.Mesh[] = [];
    let collectibleGroup: THREE.Group | null = null;
    let clockHand: THREE.Mesh | null = null;

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.85 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72, metalness: 0.05 });

    if (game.sceneVariant === 'tug') {
      ropeGroup = new THREE.Group();
      const rope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 8.6, 14),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 })
      );
      rope.rotation.z = Math.PI / 2;
      rope.position.y = 0.85;
      const centerKnot = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
      centerKnot.position.y = 0.85;
      ropeGroup.add(rope, centerKnot);
      actorA.position.set(-3.2, 0, 0);
      actorB.position.set(3.2, 0, 0);
      ropeGroup.add(actorA, actorB);
      scene.add(ropeGroup);

      const centerLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.04, 4.5),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );
      centerLine.position.y = 0.02;
      scene.add(centerLine);
    } else if (game.sceneVariant === 'soccer') {
      actorA.position.set(-3.2, 0, 2.2);
      actorB.position.set(3.2, 0, 2.2);
      scene.add(actorA, actorB);

      // 3D Goal Frame
      const goal = new THREE.Group();
      goal.position.set(0, 0, -3.2);
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 14), metalMat);
      postL.position.set(-2.4, 1.2, 0);
      const postR = postL.clone();
      postR.position.x = 2.4;
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.9, 14), metalMat);
      crossbar.rotation.z = Math.PI / 2;
      crossbar.position.set(0, 2.4, 0);
      const net = new THREE.Mesh(
        new THREE.BoxGeometry(4.7, 2.3, 1.1),
        new THREE.MeshStandardMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.45 })
      );
      net.position.set(0, 1.15, -0.55);
      goal.add(postL, postR, crossbar, net);
      scene.add(goal);

      keeperGroup = buildProceduralActor('knight', '#F59E0B', shadowTex);
      keeperGroup.scale.setScalar(0.85);
      keeperGroup.position.set(0, 0, -2.5);
      scene.add(keeperGroup);

      ballMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.38, 1),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, map: createCheckerTexture(maxAnisotropy) })
      );
      ballMesh.castShadow = true;
      ballMesh.position.set(0, 0.38, 2.4);
      scene.add(ballMesh);
    } else if (game.sceneVariant === 'boss' || game.sceneVariant === 'meteor_shield' || game.sceneVariant === 'treasure_rescue') {
      bossGroup = buildProceduralActor(
        game.sceneVariant === 'treasure_rescue' ? 'gift_box' : 'boss',
        game.secondaryHex,
        shadowTex
      );
      bossGroup.scale.setScalar(1.55);
      bossGroup.position.set(0, 0, -1.6);
      scene.add(bossGroup);

      actorA.position.set(-2.3, 0, 2.1);
      actorB.position.set(2.3, 0, 2.1);
      scene.add(actorA);
      if (activePlayMode === 'teams') scene.add(actorB);
    } else if (game.sceneVariant === 'bridge' || game.sceneVariant === 'fraction_bridge') {
      const canyonL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 4.2), woodMat);
      canyonL.position.set(-4.6, 0.6, 0);
      const canyonR = canyonL.clone();
      canyonR.position.x = 4.6;
      scene.add(canyonL, canyonR);
      for (let i = 0; i < goalPoints; i++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 1.9), goldMat);
        plank.position.set(-2.6 + i * (5.2 / (goalPoints - 1)), 1.38, 0);
        plank.scale.setScalar(0.01);
        scene.add(plank);
        bridgePlanks.push(plank);
      }
      actorA.position.set(-4.2, 1.4, -0.5);
      actorB.position.set(-4.2, 1.4, 0.6);
      scene.add(actorA);
      if (activePlayMode === 'teams') scene.add(actorB);
    } else if (game.sceneVariant === 'star_ladder' || game.sceneVariant === 'podium_climb' || game.sceneVariant === 'mountain') {
      // Rising 3D stair steps / mountain tiers
      for (let i = 0; i < goalPoints; i++) {
        const step = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 0.25, 1.8),
          new THREE.MeshStandardMaterial({
            color: i === goalPoints - 1 ? 0xfbbf24 : 0x334155,
            roughness: 0.35,
            metalness: i === goalPoints - 1 ? 0.8 : 0.2,
          })
        );
        step.position.set(-3.2 + i * 0.92, 0.2 + i * 0.38, 0);
        step.receiveShadow = true;
        scene.add(step);
        ladderRungs.push(step);
      }
      const peakTrophy = buildProceduralActor('trophy_gala', '#FBBF24', shadowTex);
      peakTrophy.scale.setScalar(0.8);
      peakTrophy.position.set(-3.2 + (goalPoints - 1) * 0.92, 0.35 + (goalPoints - 1) * 0.38, -0.5);
      scene.add(peakTrophy);
      actorA.position.set(-3.2, 0.35, 0.45);
      actorB.position.set(-3.2, 0.35, -0.45);
      scene.add(actorA);
      if (activePlayMode === 'teams') scene.add(actorB);
    } else if (game.sceneVariant === 'buzzer' || game.sceneVariant === 'mental_duel') {
      const podA = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.25, 0.7, 24),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(game.accentHex), roughness: 0.3 })
      );
      podA.position.set(-2.4, 0.35, 0.4);
      const domeA = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.25, roughness: 0.2 })
      );
      domeA.position.set(-2.4, 0.7, 0.4);
      domeA.name = 'domeA';

      const podB = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.25, 0.7, 24),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(game.secondaryHex), roughness: 0.3 })
      );
      podB.position.set(2.4, 0.35, 0.4);
      const domeB = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xef4444, emissiveIntensity: 0.25, roughness: 0.2 })
      );
      domeB.position.set(2.4, 0.7, 0.4);
      domeB.name = 'domeB';

      scene.add(podA, domeA, podB, domeB);
      dynamicProps.push(domeA, domeB);
    } else if (game.sceneVariant === 'clock_race' || game.sceneVariant === 'hot_timer' || game.sceneVariant === 'sprint_60') {
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, 0.24, 36), metalMat);
      dial.position.set(0, 1.8, -1.2);
      dial.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(
        new THREE.CylinderGeometry(2.15, 2.15, 0.26, 36),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
      );
      face.position.copy(dial.position);
      face.rotation.x = Math.PI / 2;
      clockHand = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.75, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.35 })
      );
      clockHand.position.set(0, 1.8, -0.95);
      clockHand.geometry.translate(0, 0.7, 0);
      scene.add(dial, face, clockHand);

      actorA.position.set(-2.8, 0, 1.6);
      actorB.position.set(2.8, 0, 1.6);
      scene.add(actorA);
      if (activePlayMode === 'teams') scene.add(actorB);
    } else if (
      game.sceneVariant === 'bakery' ||
      game.sceneVariant === 'toy_shop' ||
      game.sceneVariant === 'schoolbag' ||
      game.sceneVariant === 'zoo' ||
      game.sceneVariant === 'farm' ||
      game.sceneVariant === 'theatre_stage' ||
      game.sceneVariant === 'story_path' ||
      game.sceneVariant === 'trophy_gala' ||
      game.sceneVariant === 'rapid_finale'
    ) {
      // Center celebratory turntable + growing stack of 3D rewards
      const stage = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.45, 36), metalMat);
      stage.position.set(0, 0.22, 0);
      scene.add(stage);

      const hero = buildProceduralActor(game.sceneVariant === 'trophy_gala' ? 'trophy_gala' : game.sceneVariant, game.accentHex, shadowTex);
      hero.scale.setScalar(1.25);
      hero.position.set(0, 0.45, 0);
      scene.add(hero);
      dynamicProps.push(hero);

      collectibleGroup = new THREE.Group();
      scene.add(collectibleGroup);
      for (let i = 0; i < goalPoints; i++) {
        const ang = (i / goalPoints) * Math.PI * 2;
        const item = new THREE.Mesh(
          game.sceneVariant === 'bakery'
            ? new THREE.ConeGeometry(0.32, 0.52, 16)
            : game.sceneVariant === 'toy_shop'
            ? new THREE.CylinderGeometry(0.3, 0.3, 0.1, 20)
            : new THREE.OctahedronGeometry(0.28, 0),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? new THREE.Color(game.accentHex) : 0xfbbf24,
            roughness: 0.24,
            metalness: 0.55,
          })
        );
        item.position.set(Math.cos(ang) * 2.1, 1.25, Math.sin(ang) * 2.1);
        item.scale.setScalar(0.01);
        collectibleGroup.add(item);
      }
    } else {
      // Standard 3D Race Lanes (Rockets, Cars, Boats, Balloons, Coaster, Relay, Grand Clash)
      const checkerTex = createCheckerTexture(maxAnisotropy);
      const finishLine = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9, 5.2),
        new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.4 })
      );
      finishLine.rotation.x = -Math.PI / 2;
      finishLine.position.set(4.5, 0.03, 0);
      scene.add(finishLine);

      const laneGeo = new THREE.BoxGeometry(9.6, 0.08, 1.45);
      const laneA = new THREE.Mesh(
        laneGeo,
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
      );
      laneA.position.set(0, 0.01, -1.1);
      const laneB = new THREE.Mesh(
        laneGeo,
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
      );
      laneB.position.set(0, 0.01, 1.1);
      scene.add(laneA, laneB);

      actorA.position.set(-4.2, 0.05, -1.1);
      actorB.position.set(-4.2, 0.05, 1.1);
      scene.add(actorA);
      if (activePlayMode === 'teams') scene.add(actorB);
    }

    sceneHookRef.current = {
      burst: (isA: boolean) => {
        const origin = isA ? actorA.position.clone() : actorB.position.clone();
        origin.y += 1.1;
        spawn3DBurst(scene, origin, bursts);
      },
      kick: (ok: boolean) => {
        stateRef.current.kickAnim = 1;
        stateRef.current.kickSuccess = ok;
      },
    };

    studio.startLoop((delta, elapsed) => {
      const st = stateRef.current;
      update3DBursts(scene, bursts, delta);

      const pA = Math.min(1, st.scoreA / Math.max(1, st.goal));
      const pB = Math.min(1, st.scoreB / Math.max(1, st.goal));

      if (ropeGroup) {
        const diff = st.scoreB - st.scoreA;
        const targetX = THREE.MathUtils.clamp(diff * 0.55, -2.5, 2.5);
        ropeGroup.position.x = THREE.MathUtils.damp(ropeGroup.position.x, targetX, 6, delta);
        actorA.rotation.z = Math.sin(elapsed * 7) * 0.06;
        actorB.rotation.z = -Math.sin(elapsed * 7) * 0.06;
      } else if (ballMesh && keeperGroup) {
        keeperGroup.position.x = Math.sin(elapsed * 2.4) * 1.4;
        if (st.kickAnim > 0) {
          st.kickAnim = Math.max(0, st.kickAnim - delta * 1.4);
          const progress = 1 - st.kickAnim;
          const targetX = st.kickSuccess ? (Math.sin(elapsed * 9) > 0 ? 1.3 : -1.3) : 0;
          const targetZ = st.kickSuccess ? -3.1 : -2.1;
          ballMesh.position.z = THREE.MathUtils.lerp(2.4, targetZ, progress);
          ballMesh.position.x = THREE.MathUtils.lerp(0, targetX, progress);
          ballMesh.position.y = 0.38 + Math.sin(progress * Math.PI) * 1.2;
          ballMesh.rotation.x -= delta * 14;
        } else {
          ballMesh.position.x = THREE.MathUtils.damp(ballMesh.position.x, 0, 5, delta);
          ballMesh.position.y = THREE.MathUtils.damp(ballMesh.position.y, 0.38, 5, delta);
          ballMesh.position.z = THREE.MathUtils.damp(ballMesh.position.z, 2.4, 5, delta);
        }
      } else if (bossGroup) {
        const hpRatio = Math.max(0.15, 1 - (st.scoreA + st.scoreB) / Math.max(1, st.goal));
        const targetScale = 1.55 * (0.45 + 0.55 * hpRatio);
        bossGroup.scale.setScalar(THREE.MathUtils.damp(bossGroup.scale.x, targetScale, 5, delta));
        bossGroup.position.y = Math.sin(elapsed * 2.5) * 0.14;
        bossGroup.rotation.y = Math.sin(elapsed * 1.3) * 0.35;
      } else if (bridgePlanks.length > 0) {
        const builtCount = st.scoreA + st.scoreB;
        bridgePlanks.forEach((plank, i) => {
          const target = i < builtCount ? 1 : 0.01;
          plank.scale.setScalar(THREE.MathUtils.damp(plank.scale.x, target, 8, delta));
        });
        const targetX = -4.2 + Math.min(1, builtCount / Math.max(1, st.goal)) * 8.4;
        actorA.position.x = THREE.MathUtils.damp(actorA.position.x, targetX, 5, delta);
      } else if (ladderRungs.length > 0) {
        const idxA = Math.min(ladderRungs.length - 1, st.scoreA);
        const idxB = Math.min(ladderRungs.length - 1, st.scoreB);
        const stepA = ladderRungs[idxA];
        const stepB = ladderRungs[idxB];
        actorA.position.x = THREE.MathUtils.damp(actorA.position.x, stepA.position.x, 5, delta);
        actorA.position.y = THREE.MathUtils.damp(actorA.position.y, stepA.position.y + 0.15, 5, delta);
        actorB.position.x = THREE.MathUtils.damp(actorB.position.x, stepB.position.x, 5, delta);
        actorB.position.y = THREE.MathUtils.damp(actorB.position.y, stepB.position.y + 0.15, 5, delta);
      } else if (isBuzzerGame && dynamicProps.length >= 2) {
        const dA = dynamicProps[0] as THREE.Mesh;
        const dB = dynamicProps[1] as THREE.Mesh;
        (dA.material as THREE.MeshStandardMaterial).emissiveIntensity =
          st.buzzedTeam === 'A' ? 1.4 : 0.25;
        (dB.material as THREE.MeshStandardMaterial).emissiveIntensity =
          st.buzzedTeam === 'B' ? 1.4 : 0.25;
        dA.scale.y = THREE.MathUtils.damp(dA.scale.y, st.buzzedTeam === 'A' ? 0.72 : 1, 10, delta);
        dB.scale.y = THREE.MathUtils.damp(dB.scale.y, st.buzzedTeam === 'B' ? 0.72 : 1, 10, delta);
      } else if (clockHand) {
        clockHand.rotation.z = -(1 - st.secondsRatio) * Math.PI * 2;
        actorA.position.y = Math.abs(Math.sin(elapsed * 4)) * 0.25;
        actorB.position.y = Math.abs(Math.cos(elapsed * 4)) * 0.25;
      } else if (collectibleGroup && dynamicProps.length > 0) {
        dynamicProps[0].rotation.y += delta * 0.8;
        const total = st.scoreA + st.scoreB;
        collectibleGroup.children.forEach((child, idx) => {
          const target = idx < total ? 1 : 0.01;
          child.scale.setScalar(THREE.MathUtils.damp(child.scale.x, target, 7, delta));
          child.rotation.y += delta * 1.8;
          child.position.y = 1.2 + Math.sin(elapsed * 3 + idx) * 0.18;
        });
      } else {
        // Race Lanes
        const targetXA = -4.2 + pA * 8.4;
        const targetXB = -4.2 + pB * 8.4;
        actorA.position.x = THREE.MathUtils.damp(actorA.position.x, targetXA, 5, delta);
        actorB.position.x = THREE.MathUtils.damp(actorB.position.x, targetXB, 5, delta);
        const bobA = game.sceneVariant === 'balloon_race' ? 0.4 + pA * 1.6 : 0.05;
        const bobB = game.sceneVariant === 'balloon_race' ? 0.4 + pB * 1.6 : 0.05;
        actorA.position.y = bobA + Math.sin(elapsed * 4) * 0.08;
        actorB.position.y = bobB + Math.cos(elapsed * 4) * 0.08;
      }
    });

    return () => {
      studio.dispose();
    };
  }, [game.id, game.bgHex, game.accentHex, game.secondaryHex, game.sceneVariant, activePlayMode, goalPoints, isBuzzerGame]);

  const handleSelectOption = (optIdx: number) => {
    if (!currentQ || feedback !== 'idle' || winner || timeExpired) return;
    if (isBuzzerGame && activePlayMode === 'teams' && !buzzedTeam) {
      soundEngine.playGentleWrong();
      return;
    }

    const actingTeam: 'A' | 'B' =
      activePlayMode === 'solo' ? 'A' : isBuzzerGame && buzzedTeam ? buzzedTeam : turn;

    setPickedIdx(optIdx);
    const isCorrect = optIdx === shuffled.correctIdx;

    if (isCorrect) {
      setFeedback('ok');
      soundEngine.playCheck();
      sceneHookRef.current?.burst(actingTeam === 'A');
      sceneHookRef.current?.kick(true);
      const nextStreak = streak + 1;
      setStreak(nextStreak);

      const newA = actingTeam === 'A' ? scoreA + 1 : scoreA;
      const newB = actingTeam === 'B' ? scoreB + 1 : scoreB;
      setScoreA(newA);
      setScoreB(newB);

      const actorLabel =
        activePlayMode === 'solo'
          ? players.soloName
          : actingTeam === 'A'
          ? players.teamAName
          : players.teamBName;
      onAwardPoints?.(10, true, `${actorLabel} · ${game.titleAr}`);

      if (newA >= goalPoints || newB >= goalPoints) {
        setWinner(newA >= goalPoints ? 'A' : 'B');
        soundEngine.playCelebration();
        onCelebrate();
      } else {
        window.setTimeout(() => {
          setQIdx((i) => i + 1);
          setPickedIdx(null);
          setFeedback('idle');
          setBuzzedTeam(null);
          if (activePlayMode === 'teams') {
            setTurn((t) => (t === 'A' ? 'B' : 'A'));
            if (game.sceneVariant === 'hot_timer') setSecondsLeft(initialSeconds);
          }
        }, 900);
      }
    } else {
      setFeedback('err');
      setStreak(0);
      soundEngine.playGentleWrong();
      sceneHookRef.current?.kick(false);
      onAwardPoints?.(0, false, game.titleAr);
      window.setTimeout(() => {
        setPickedIdx(null);
        setFeedback('idle');
        setBuzzedTeam(null);
        if (activePlayMode === 'teams') {
          setTurn((t) => (t === 'A' ? 'B' : 'A'));
        }
      }, 950);
    }
  };

  return (
    <div className="h-full flex flex-col gap-3 p-3 sm:p-4 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      {/* Live Score & Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-black">
          <div className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: game.accentHex }} />
            <span>{activePlayMode === 'solo' ? players.soloName : players.teamAName}:</span>
            <span className="font-mono-num text-base">
              {formatNum(scoreA, numeralMode)} / {formatNum(goalPoints, numeralMode)}
            </span>
          </div>

          {activePlayMode === 'teams' && (
            <>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: game.secondaryHex }} />
                <span>{players.teamBName}:</span>
                <span className="font-mono-num text-base">
                  {formatNum(scoreB, numeralMode)} / {formatNum(goalPoints, numeralMode)}
                </span>
              </div>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-300">
                {isAr
                  ? `الدور الآن: ${turn === 'A' ? players.teamAName : players.teamBName}`
                  : `Turn: ${turn === 'A' ? players.teamAName : players.teamBName}`}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs font-extrabold">
          {streak > 1 && (
            <span className="text-amber-600 dark:text-amber-300 flex items-center gap-1 font-mono-num">
              <Flame className="w-4 h-4" />
              {formatNum(streak, numeralMode)}×
            </span>
          )}
          {isTimedMode && (
            <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1 font-mono-num">
              <Timer className="w-4 h-4" />
              {formatNum(secondsLeft, numeralMode)}s
            </span>
          )}
        </div>
      </div>

      {/* 3D WebGL Viewport */}
      <div className="relative w-full h-60 sm:h-72 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner bg-slate-900 shrink-0">
        <div ref={mountRef} className="w-full h-full" />
        <div className="pointer-events-none absolute top-3 start-3 px-3 py-1 rounded-xl bg-black/45 text-white text-[11px] font-bold border border-white/15">
          {isAr ? game.taglineAr : game.taglineEn}
        </div>
      </div>

      {/* Buzzer Buttons for Buzzer Duel / Mental Duel */}
      {isBuzzerGame && activePlayMode === 'teams' && !winner && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setBuzzedTeam('A');
            }}
            className={`py-3 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all active:scale-95 ${
              buzzedTeam === 'A'
                ? 'bg-sky-600 text-white border-sky-700 shadow-lg scale-[1.02]'
                : 'bg-white dark:bg-slate-900 border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>{isAr ? `جرس ${players.teamAName}` : `${players.teamAName} Buzzer`}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setBuzzedTeam('B');
            }}
            className={`py-3 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all active:scale-95 ${
              buzzedTeam === 'B'
                ? 'bg-rose-600 text-white border-rose-700 shadow-lg scale-[1.02]'
                : 'bg-white dark:bg-slate-900 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>{isAr ? `جرس ${players.teamBName}` : `${players.teamBName} Buzzer`}</span>
          </button>
        </div>
      )}

      {/* Winner Banner or Active Question Bank Challenge */}
      {winner || timeExpired ? (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-50 to-emerald-50 dark:from-slate-900 dark:to-emerald-950/40 border-2 border-amber-300 dark:border-amber-700 text-center space-y-3">
          <Trophy className="w-10 h-10 text-amber-500 mx-auto" />
          <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {timeExpired
              ? isAr
                ? `انتهى الوقت! نتيجتك: ${formatNum(scoreA, numeralMode)} إجابة صحيحة`
                : `Time Up! Final Score: ${scoreA}`
              : activePlayMode === 'solo'
              ? isAr
                ? `أحسنت يا ${players.soloName}! فوز رائع في ${game.titleAr}`
                : `Awesome job ${players.soloName}! Victory!`
              : isAr
              ? `فاز ${winner === 'A' ? players.teamAName : players.teamBName} بالمسابقة!`
              : `${winner === 'A' ? players.teamAName : players.teamBName} Wins!`}
          </div>
          <button
            type="button"
            onClick={() => {
              setScoreA(0);
              setScoreB(0);
              setWinner(null);
              setTimeExpired(false);
              setSecondsLeft(initialSeconds);
              setQIdx((i) => i + 1);
            }}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isAr ? 'جولة جديدة الآن' : 'Play Again'}</span>
          </button>
        </div>
      ) : currentQ ? (
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              {isBuzzerGame && activePlayMode === 'teams' && !buzzedTeam
                ? isAr
                  ? 'اضغط أحد الجرسين أعلاه أولاً لفتح الإجابة!'
                  : 'Press a team buzzer above first!'
                : isAr
                ? `سؤال ${formatNum((qIdx % questions.length) + 1, numeralMode)} من ${formatNum(questions.length, numeralMode)}`
                : `Question ${(qIdx % questions.length) + 1} of ${questions.length}`}
            </span>
            {currentQ.categoryTag && <span>{currentQ.categoryTag}</span>}
          </div>

          <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
            {getQuestionPrompt(currentQ, language)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {shuffled.options.map((opt, idx) => {
              const isPicked = pickedIdx === idx;
              const isRight = idx === shuffled.correctIdx;
              const showRight = feedback !== 'idle' && isRight;
              const showWrong = feedback === 'err' && isPicked && !isRight;
              return (
                <button
                  key={`${currentQ.id}-${idx}`}
                  type="button"
                  disabled={isBuzzerGame && activePlayMode === 'teams' && !buzzedTeam}
                  onClick={() => handleSelectOption(idx)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-2xl border-2 text-sm font-black transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 ${
                    showRight
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow-md'
                      : showWrong
                      ? 'bg-rose-500 text-white border-rose-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-500 text-slate-900 dark:text-white'
                  }`}
                >
                  {showRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {showWrong && <XCircle className="w-4 h-4 shrink-0" />}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
};
