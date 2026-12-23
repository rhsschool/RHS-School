import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeftRight,
  CheckCircle2,
  Dices,
  LockOpen,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import {
  createContactShadowTexture,
  createDieFaceTexture,
  createStudioThreeContext,
} from '../../utils/threeSetup';
import {
  CustomGameQuestion,
  getQuestionPrompt,
  getShuffledOptions,
} from '../../data/gameQuestions';
import { Game100Item } from '../../data/games100Catalog';
import { SessionPlayersConfig } from './QuestionBankSetupPanel';
import {
  buildProceduralActor,
  create3DLabelTexture,
  ParticleBurstItem,
  spawn3DBurst,
  update3DBursts,
} from './Games3DSceneFactory';

interface GameEngineMysteryAndStrategy3DProps {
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

const PRIZE_VALUES = [25, 50, 15, 100, 30, 40, 20, 75, 60];
const TTT_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const GameEngineMysteryAndStrategy3D: React.FC<GameEngineMysteryAndStrategy3DProps> = ({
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
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [qAnsweredCorrect, setQAnsweredCorrect] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'err'>('idle');
  const [statusBanner, setStatusBanner] = useState<string>('');

  // Mystery item states
  const itemCount =
    game.sceneVariant === 'castle_doors'
      ? 3
      : game.sceneVariant === 'safe_vault' || game.sceneVariant === 'shape_vault'
      ? 3
      : game.sceneVariant === 'connect_four'
      ? 7
      : game.sceneVariant === 'tictactoe' || game.sceneVariant === 'tile_reveal' || game.sceneVariant === 'array_matrix'
      ? 9
      : 6;

  const [openedItems, setOpenedItems] = useState<boolean[]>(() => Array(itemCount).fill(false));
  const [pendingSwapPrize, setPendingSwapPrize] = useState<number | null>(null);
  const [lastRoll, setLastRoll] = useState<number>(1);
  const [boardPosA, setBoardPosA] = useState(0);
  const [boardPosB, setBoardPosB] = useState(0);
  const [wheelAngle, setWheelAngle] = useState(0);

  // Strategy board states (Tic-Tac-Toe 3x3 & Connect-4 6x7)
  const [tttCells, setTttCells] = useState<Array<'A' | 'B' | null>>(() => Array(9).fill(null));
  const [tttWinner, setTttWinner] = useState<'A' | 'B' | 'draw' | null>(null);
  const [c4Grid, setC4Grid] = useState<Array<Array<'A' | 'B' | null>>>(() =>
    Array.from({ length: 6 }, () => Array(7).fill(null))
  );

  useEffect(() => {
    setQIdx(0);
    setTurn('A');
    setScoreA(0);
    setScoreB(0);
    setPickedIdx(null);
    setQAnsweredCorrect(false);
    setFeedback('idle');
    setOpenedItems(Array(itemCount).fill(false));
    setPendingSwapPrize(null);
    setLastRoll(1);
    setBoardPosA(0);
    setBoardPosB(0);
    setWheelAngle(0);
    setTttCells(Array(9).fill(null));
    setTttWinner(null);
    setC4Grid(Array.from({ length: 6 }, () => Array(7).fill(null)));
    setStatusBanner(
      isAr
        ? 'أجب عن السؤال أولاً لتفعيل التفاعل ثلاثي الأبعاد!'
        : 'Answer the Question Bank prompt first to unlock your 3D move!'
    );
  }, [game.id, resetSignal, itemCount, activePlayMode, isAr]);

  const currentQ = questions[qIdx % Math.max(1, questions.length)];
  const shuffled = useMemo(
    () => (currentQ ? getShuffledOptions(currentQ, qIdx + game.id) : { options: [], correctIdx: 0 }),
    [currentQ, qIdx, game.id]
  );

  const isDiceGame = game.sceneVariant === 'dice_board' || game.sceneVariant === 'snakes_ladders' || game.sceneVariant === 'island_quest';
  const isWheelGame = game.sceneVariant === 'double_wheel' || game.sceneVariant === 'mega_wheel';
  const isVaultGame = game.sceneVariant === 'safe_vault' || game.sceneVariant === 'shape_vault';

  const interactiveRef = useRef({
    qAnsweredCorrect,
    openedItems,
    tttCells,
    c4Grid,
    turn,
    lastRoll,
    wheelAngle,
    boardPosA,
    boardPosB,
  });
  interactiveRef.current = {
    qAnsweredCorrect,
    openedItems,
    tttCells,
    c4Grid,
    turn,
    lastRoll,
    wheelAngle,
    boardPosA,
    boardPosB,
  };

  const handle3DTriggerRef = useRef<(index: number) => void>(() => {});
  const sceneFxRef = useRef<{ burstAt: (index: number) => void } | null>(null);

  const advanceQuestionAndTurn = () => {
    setQIdx((i) => i + 1);
    setPickedIdx(null);
    setFeedback('idle');
    setQAnsweredCorrect(false);
    if (activePlayMode === 'teams') {
      setTurn((t) => (t === 'A' ? 'B' : 'A'));
    }
  };

  const handleItemAction = (index: number) => {
    if (!interactiveRef.current.qAnsweredCorrect) {
      soundEngine.playGentleWrong();
      setStatusBanner(
        isAr ? 'أجب عن السؤال أولاً لفتح الاختيار 3D!' : 'Answer the question first to unlock!'
      );
      return;
    }

    // Strategy 1: Tic-Tac-Toe
    if (game.sceneVariant === 'tictactoe') {
      if (tttWinner || tttCells[index] !== null) return;
      const next = [...tttCells];
      next[index] = turn;
      setTttCells(next);
      soundEngine.playCheck();
      sceneFxRef.current?.burstAt(index);

      let foundWin: 'A' | 'B' | 'draw' | null = null;
      for (const [a, b, c] of TTT_LINES) {
        if (next[a] && next[a] === next[b] && next[a] === next[c]) {
          foundWin = next[a];
          break;
        }
      }
      if (!foundWin && next.every((cell) => cell !== null)) foundWin = 'draw';

      if (foundWin) {
        setTttWinner(foundWin);
        if (foundWin === 'A') setScoreA((s) => s + 50);
        if (foundWin === 'B') setScoreB((s) => s + 50);
        soundEngine.playCelebration();
        onCelebrate();
      } else {
        advanceQuestionAndTurn();
      }
      return;
    }

    // Strategy 2: Connect Four (index is column 0..6)
    if (game.sceneVariant === 'connect_four') {
      const col = index % 7;
      let targetRow = -1;
      for (let r = 5; r >= 0; r--) {
        if (c4Grid[r][col] === null) {
          targetRow = r;
          break;
        }
      }
      if (targetRow === -1) return;
      const nextGrid = c4Grid.map((row) => [...row]);
      nextGrid[targetRow][col] = turn;
      setC4Grid(nextGrid);
      soundEngine.playStar();
      sceneFxRef.current?.burstAt(col);
      if (turn === 'A') setScoreA((s) => s + 15);
      else setScoreB((s) => s + 15);
      onAwardPoints?.(15, true, game.titleAr);
      advanceQuestionAndTurn();
      return;
    }

    // Mystery / Vault / Tile / Door / Box / Apple / Envelope
    if (openedItems[index]) return;
    const nextOpened = [...openedItems];
    nextOpened[index] = true;
    setOpenedItems(nextOpened);
    const prize = PRIZE_VALUES[(index + qIdx) % PRIZE_VALUES.length];
    soundEngine.playStar();
    sceneFxRef.current?.burstAt(index);

    if (game.sceneVariant === 'swap_boxes' && activePlayMode === 'teams') {
      setPendingSwapPrize(prize);
      setStatusBanner(
        isAr
          ? `صندوق ${formatNum(prize, numeralMode)} نقطة! هل تحتفظ به أم تبدّل النقاط مع الفريق الآخر؟`
          : `Box has ${prize} pts! Keep it or Swap scores?`
      );
      return;
    }

    if (turn === 'A' || activePlayMode === 'solo') setScoreA((s) => s + prize);
    else setScoreB((s) => s + prize);

    onAwardPoints?.(prize, true, `${game.titleAr} +${prize}`);
    setStatusBanner(
      isAr
        ? `ممتاز! ربحتم +${formatNum(prize, numeralMode)} نقطة ذهبية!`
        : `Awesome! +${prize} Gold Points!`
    );

    if (nextOpened.every(Boolean)) {
      soundEngine.playCelebration();
      onCelebrate();
    } else {
      advanceQuestionAndTurn();
    }
  };

  handle3DTriggerRef.current = handleItemAction;

  const handleRollDice = () => {
    if (!qAnsweredCorrect) {
      soundEngine.playGentleWrong();
      return;
    }
    const roll = 1 + Math.floor(Math.random() * 6);
    setLastRoll(roll);
    soundEngine.playStar();
    sceneFxRef.current?.burstAt(0);
    const actingA = activePlayMode === 'solo' || turn === 'A';
    const nextPos = actingA ? Math.min(18, boardPosA + roll) : Math.min(18, boardPosB + roll);
    if (actingA) {
      setBoardPosA(nextPos);
      setScoreA((s) => s + roll * 10);
    } else {
      setBoardPosB(nextPos);
      setScoreB((s) => s + roll * 10);
    }
    onAwardPoints?.(roll * 10, true, `${game.titleAr} +${roll * 10}`);
    setStatusBanner(
      isAr
        ? `ظهر النرد ${formatNum(roll, numeralMode)}! تقدّم ${formatNum(roll, numeralMode)} خطوات!`
        : `Rolled ${roll}! Advancing ${roll} steps!`
    );
    if (nextPos >= 18) {
      soundEngine.playCelebration();
      onCelebrate();
    }
    advanceQuestionAndTurn();
  };

  const handleSpinWheel = () => {
    if (!qAnsweredCorrect) {
      soundEngine.playGentleWrong();
      return;
    }
    const spinDelta = Math.PI * 3 + Math.random() * Math.PI * 2;
    setWheelAngle((a) => a + spinDelta);
    const prize = PRIZE_VALUES[Math.floor(Math.random() * PRIZE_VALUES.length)];
    soundEngine.playStar();
    sceneFxRef.current?.burstAt(0);
    if (turn === 'A' || activePlayMode === 'solo') setScoreA((s) => s + prize);
    else setScoreB((s) => s + prize);
    onAwardPoints?.(prize, true, `${game.titleAr} +${prize}`);
    setStatusBanner(
      isAr
        ? `العجلة توقفت عند +${formatNum(prize, numeralMode)} نقطة!`
        : `Wheel landed on +${prize} points!`
    );
    advanceQuestionAndTurn();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const studio = createStudioThreeContext(container, {
      backgroundColor: game.bgHex,
      cameraPosition:
        game.sceneVariant === 'connect_four'
          ? [0, 3.8, 9.5]
          : [0, 5.2, 9.4],
      cameraTarget: [0, 1.0, 0],
      enableOrbit: false,
    });

    const { scene, camera, renderer, maxAnisotropy } = studio;
    const shadowTex = createContactShadowTexture();
    const bursts: ParticleBurstItem[] = [];

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.8, 9.2, 0.4, 48),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.15 })
    );
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    scene.add(floor);

    const clickableMeshes: THREE.Object3D[] = [];
    const propGroups: THREE.Group[] = [];
    let diceMesh: THREE.Mesh | null = null;
    let wheelGroup: THREE.Group | null = null;
    let vaultDial: THREE.Mesh | null = null;
    let tttMarkers: THREE.Group[] = [];
    let c4Discs: THREE.Mesh[][] = [];
    let pawnA: THREE.Group | null = null;
    let pawnB: THREE.Group | null = null;

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.85 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.88 });

    if (isDiceGame) {
      // Spiral 3D Board Path + 3D Tumbling Die
      const tileColors = [0x0ea5e9, 0x10b981, 0xf59e0b, 0xec4899, 0x8b5cf6];
      for (let i = 0; i < 19; i++) {
        const angle = (i / 18) * Math.PI * 1.65 - Math.PI * 0.82;
        const radius = 3.9;
        const tile = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.5, 0.2, 16),
          new THREE.MeshStandardMaterial({
            color: i === 18 ? 0xfbbf24 : tileColors[i % tileColors.length],
            roughness: 0.35,
          })
        );
        tile.position.set(Math.cos(angle) * radius, 0.1, Math.sin(angle) * radius * 0.72);
        tile.receiveShadow = true;
        scene.add(tile);
      }

      const dieMaterials = [1, 2, 3, 4, 5, 6].map(
        (v) =>
          new THREE.MeshStandardMaterial({
            map: createDieFaceTexture(v, '#FFFFFF', '#0F172A', maxAnisotropy),
            roughness: 0.25,
          })
      );
      diceMesh = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 1.35), dieMaterials);
      diceMesh.position.set(0, 1.35, 0);
      diceMesh.castShadow = true;
      diceMesh.userData.clickIdx = 0;
      scene.add(diceMesh);
      clickableMeshes.push(diceMesh);

      pawnA = buildProceduralActor('knight', game.accentHex, shadowTex);
      pawnA.scale.setScalar(0.55);
      pawnB = buildProceduralActor('knight', game.secondaryHex, shadowTex);
      pawnB.scale.setScalar(0.55);
      scene.add(pawnA);
      if (activePlayMode === 'teams') scene.add(pawnB);
    } else if (isWheelGame) {
      wheelGroup = new THREE.Group();
      wheelGroup.position.set(0, 2.2, 0);
      const colors = [0x0ea5e9, 0xf59e0b, 0x10b981, 0xec4899, 0x8b5cf6, 0xef4444];
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(2.15, 2.15, 0.26, 20, 1, false, (i * Math.PI) / 3, Math.PI / 3),
          new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.3, metalness: 0.2 })
        );
        seg.rotation.x = Math.PI / 2;
        seg.userData.clickIdx = i;
        wheelGroup.add(seg);
        clickableMeshes.push(seg);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.38, 20), goldMat);
      hub.rotation.x = Math.PI / 2;
      wheelGroup.add(hub);
      scene.add(wheelGroup);

      const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 12), goldMat);
      pointer.rotation.z = Math.PI;
      pointer.position.set(0, 4.6, 0.22);
      scene.add(pointer);
    } else if (isVaultGame) {
      const safeBody = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 3.0, 2.4),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.85 })
      );
      safeBody.position.set(0, 1.5, -0.4);
      safeBody.castShadow = true;
      vaultDial = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.28, 24), goldMat);
      vaultDial.rotation.x = Math.PI / 2;
      vaultDial.position.set(0, 1.55, 0.92);
      vaultDial.userData.clickIdx = 0;
      scene.add(safeBody, vaultDial);
      clickableMeshes.push(vaultDial);

      for (let i = 0; i < 3; i++) {
        const lockNode = new THREE.Group();
        lockNode.position.set(-2.4 + i * 2.4, 0.35, 2.1);
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.42, 0),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(game.accentHex), roughness: 0.22, metalness: 0.6 })
        );
        orb.userData.clickIdx = i;
        lockNode.add(orb);
        scene.add(lockNode);
        propGroups.push(lockNode);
        clickableMeshes.push(orb);
      }
    } else if (game.sceneVariant === 'tictactoe') {
      const boardBase = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.28, 5.6),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.3 })
      );
      boardBase.position.y = 0.14;
      scene.add(boardBase);

      for (let i = 0; i < 9; i++) {
        const row = Math.floor(i / 3);
        const col = i % 3;
        const px = (col - 1) * 1.7;
        const pz = (row - 1) * 1.7;
        const cellPad = new THREE.Mesh(
          new THREE.BoxGeometry(1.42, 0.18, 1.42),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35 })
        );
        cellPad.position.set(px, 0.35, pz);
        cellPad.userData.clickIdx = i;
        scene.add(cellPad);
        clickableMeshes.push(cellPad);

        const markerGroup = new THREE.Group();
        markerGroup.position.set(px, 0.72, pz);
        markerGroup.visible = false;
        scene.add(markerGroup);
        tttMarkers.push(markerGroup);
      }
    } else if (game.sceneVariant === 'connect_four') {
      const rack = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 5.1, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.32, metalness: 0.2 })
      );
      rack.position.set(0, 2.55, 0);
      scene.add(rack);

      for (let c = 0; c < 7; c++) {
        const colTouch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.36, 0.36, 0.35, 16),
          goldMat
        );
        colTouch.position.set((c - 3) * 0.88, 5.35, 0);
        colTouch.userData.clickIdx = c;
        scene.add(colTouch);
        clickableMeshes.push(colTouch);
      }

      c4Discs = Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 7 }, (__, c) => {
          const disc = new THREE.Mesh(
            new THREE.CylinderGeometry(0.34, 0.34, 0.56, 20),
            new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
          );
          disc.rotation.x = Math.PI / 2;
          disc.position.set((c - 3) * 0.88, 4.6 - r * 0.8, 0.04);
          scene.add(disc);
          return disc;
        })
      );
    } else {
      // Mystery Boxes, Castle Doors, Tile Reveal Grid, Apples, Envelopes, Strategy Matrix/Pyramid/Bracket
      const cols = itemCount === 3 ? 3 : itemCount === 9 ? 3 : 3;
      for (let i = 0; i < itemCount; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const xSpread = cols === 3 ? 2.55 : 2.3;
        const px = (col - (cols - 1) / 2) * xSpread;
        const pz = itemCount > 3 ? (row - 0.5) * 2.2 : 0;

        const g = new THREE.Group();
        g.position.set(px, 0, pz);

        if (game.sceneVariant === 'castle_doors') {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.55, 0.32), silverMat);
          frame.position.y = 1.28;
          const doorPivot = new THREE.Group();
          doorPivot.position.set(-0.72, 1.25, 0.12);
          doorPivot.name = 'doorPivot';
          const door = new THREE.Mesh(
            new THREE.BoxGeometry(1.44, 2.3, 0.16),
            new THREE.MeshStandardMaterial({
              map: create3DLabelTexture(
                formatNum(String(i + 1), numeralMode),
                game.accentHex,
                '#FFFFFF',
                '#FBBF24',
                maxAnisotropy
              ),
              roughness: 0.4,
            })
          );
          door.position.x = 0.72;
          door.userData.clickIdx = i;
          doorPivot.add(door);
          g.add(frame, doorPivot);
          clickableMeshes.push(door);
        } else if (game.sceneVariant === 'tile_reveal' || game.sceneVariant === 'multi_board' || game.sceneVariant === 'jeopardy_board' || game.sceneVariant === 'array_matrix' || game.sceneVariant === 'pyramid' || game.sceneVariant === 'bracket') {
          const tile = new THREE.Mesh(
            new THREE.BoxGeometry(1.85, 0.34, 1.5),
            new THREE.MeshStandardMaterial({
              map: create3DLabelTexture(
                formatNum(`${PRIZE_VALUES[i % PRIZE_VALUES.length]}★`, numeralMode),
                i % 2 === 0 ? game.accentHex : game.secondaryHex,
                '#FFFFFF',
                '#FFFFFF',
                maxAnisotropy
              ),
              roughness: 0.3,
              metalness: 0.25,
            })
          );
          tile.position.y = 0.65;
          tile.castShadow = true;
          tile.userData.clickIdx = i;
          g.add(tile);
          clickableMeshes.push(tile);
        } else if (game.sceneVariant === 'apple_tree') {
          const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.2, 0.9, 10),
            new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
          );
          trunk.position.y = 0.45;
          const apple = new THREE.Mesh(
            new THREE.SphereGeometry(0.55, 22, 18),
            new THREE.MeshStandardMaterial({
              color: i % 2 === 0 ? 0xef4444 : 0xfbbf24,
              roughness: 0.2,
              metalness: 0.15,
            })
          );
          apple.position.y = 1.2;
          apple.castShadow = true;
          apple.userData.clickIdx = i;
          g.add(trunk, apple);
          clickableMeshes.push(apple);
        } else {
          // 3D Gift / Mystery Boxes & Wax Envelopes
          const box = buildProceduralActor('gift_box', i % 2 === 0 ? game.accentHex : game.secondaryHex, shadowTex);
          box.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              obj.userData.clickIdx = i;
              clickableMeshes.push(obj);
            }
          });
          g.add(box);
        }

        scene.add(g);
        propGroups.push(g);
      }
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.clickIdx;
        if (typeof idx === 'number') {
          if (isDiceGame) handleRollDice();
          else if (isWheelGame) handleSpinWheel();
          else handle3DTriggerRef.current(idx);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    sceneFxRef.current = {
      burstAt: (index: number) => {
        const g = propGroups[index];
        const pos = g ? g.position.clone().add(new THREE.Vector3(0, 1.2, 0)) : new THREE.Vector3(0, 1.5, 0);
        spawn3DBurst(scene, pos, bursts);
      },
    };

    const matA = new THREE.MeshStandardMaterial({ color: new THREE.Color(game.accentHex), roughness: 0.25, metalness: 0.25 });
    const matB = new THREE.MeshStandardMaterial({ color: new THREE.Color(game.secondaryHex), roughness: 0.25, metalness: 0.25 });

    studio.startLoop((delta, elapsed) => {
      update3DBursts(scene, bursts, delta);
      const st = interactiveRef.current;

      if (diceMesh) {
        diceMesh.rotation.y += delta * 0.9;
        diceMesh.rotation.x = Math.sin(elapsed * 1.4) * 0.25;
      }
      if (pawnA && pawnB) {
        const aAng = (Math.min(18, st.boardPosA) / 18) * Math.PI * 1.65 - Math.PI * 0.82;
        const bAng = (Math.min(18, st.boardPosB) / 18) * Math.PI * 1.65 - Math.PI * 0.82;
        pawnA.position.x = THREE.MathUtils.damp(pawnA.position.x, Math.cos(aAng) * 3.9, 5, delta);
        pawnA.position.z = THREE.MathUtils.damp(pawnA.position.z, Math.sin(aAng) * 3.9 * 0.72, 5, delta);
        pawnB.position.x = THREE.MathUtils.damp(pawnB.position.x, Math.cos(bAng) * 3.5, 5, delta);
        pawnB.position.z = THREE.MathUtils.damp(pawnB.position.z, Math.sin(bAng) * 3.5 * 0.72, 5, delta);
      }
      if (wheelGroup) {
        wheelGroup.rotation.z = THREE.MathUtils.damp(wheelGroup.rotation.z, st.wheelAngle, 3.5, delta);
      }
      if (vaultDial) {
        const unlockedCount = st.openedItems.filter(Boolean).length;
        vaultDial.rotation.z = THREE.MathUtils.damp(vaultDial.rotation.z, unlockedCount * 2.1, 4, delta);
      }
      if (tttMarkers.length > 0) {
        tttMarkers.forEach((m, idx) => {
          const cell = st.tttCells[idx];
          if (cell && !m.visible) {
            m.visible = true;
            m.clear();
            const piece = new THREE.Mesh(
              cell === 'A'
                ? new THREE.OctahedronGeometry(0.42, 0)
                : new THREE.TorusGeometry(0.36, 0.12, 12, 24),
              cell === 'A' ? matA : matB
            );
            if (cell === 'B') piece.rotation.x = Math.PI / 2;
            m.add(piece);
          } else if (!cell && m.visible) {
            m.visible = false;
          }
          if (m.visible) m.rotation.y += delta * 1.3;
        });
      }
      if (c4Discs.length > 0) {
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 7; c++) {
            const val = st.c4Grid[r]?.[c];
            const mesh = c4Discs[r]?.[c];
            if (!mesh) continue;
            mesh.material = val === 'A' ? matA : val === 'B' ? matB : goldMat;
            mesh.scale.setScalar(val ? 1 : 0.35);
          }
        }
      }
      propGroups.forEach((g, idx) => {
        const opened = st.openedItems[idx];
        const doorPivot = g.getObjectByName('doorPivot');
        if (doorPivot) {
          doorPivot.rotation.y = THREE.MathUtils.damp(doorPivot.rotation.y, opened ? -Math.PI * 0.65 : 0, 5, delta);
        } else {
          const lid = g.getObjectByName('lid');
          if (lid) {
            lid.position.y = THREE.MathUtils.damp(lid.position.y, opened ? 1.85 : 1.05, 6, delta);
          }
          g.rotation.y = opened ? g.rotation.y + delta * 1.4 : Math.sin(elapsed * 1.8 + idx) * 0.14;
          const targetS = opened ? 0.85 : 1;
          g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, targetS, 6, delta));
        }
      });
    });

    return () => {
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      studio.dispose();
    };
  }, [game.id, game.bgHex, game.accentHex, game.secondaryHex, game.sceneVariant, itemCount, activePlayMode, isDiceGame, isWheelGame, isVaultGame, numeralMode]);

  const handleAnswer = (optIdx: number) => {
    if (!currentQ || feedback !== 'idle') return;
    setPickedIdx(optIdx);
    const isRight = optIdx === shuffled.correctIdx;
    if (isRight) {
      setFeedback('ok');
      setQAnsweredCorrect(true);
      soundEngine.playCheck();
      setStatusBanner(
        isAr
          ? 'إجابة صحيحة! انقر الآن داخل المشهد 3D أو الأزرار بالأسفل لتنفيذ حركتك!'
          : 'Correct! Click directly inside the 3D scene or the action buttons below!'
      );
    } else {
      setFeedback('err');
      soundEngine.playGentleWrong();
      onAwardPoints?.(0, false, game.titleAr);
      window.setTimeout(() => {
        advanceQuestionAndTurn();
      }, 900);
    }
  };

  return (
    <div className="h-full flex flex-col gap-3 p-3 sm:p-4 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      {/* Live Score & Turn Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs text-xs sm:text-sm font-black">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sky-700 dark:text-sky-300 font-mono-num">
            {activePlayMode === 'solo' ? players.soloName : players.teamAName}: {formatNum(scoreA, numeralMode)}
          </span>
          {activePlayMode === 'teams' && (
            <>
              <span className="text-slate-300">|</span>
              <span className="text-rose-600 dark:text-rose-400 font-mono-num">
                {players.teamBName}: {formatNum(scoreB, numeralMode)}
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-amber-600 dark:text-amber-300">
                {isAr
                  ? `الدور: ${turn === 'A' ? players.teamAName : players.teamBName}`
                  : `Turn: ${turn === 'A' ? players.teamAName : players.teamBName}`}
              </span>
            </>
          )}
        </div>
        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
          {statusBanner}
        </span>
      </div>

      {/* 3D Interactive Stage */}
      <div className="relative w-full h-60 sm:h-72 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 shrink-0">
        <div ref={mountRef} className="w-full h-full cursor-pointer" />
        <div className="pointer-events-none absolute top-3 start-3 px-3 py-1 rounded-xl bg-black/50 text-white text-[11px] font-bold border border-white/15">
          {qAnsweredCorrect
            ? isAr
              ? '✨ اضغط مباشرة على المجسم 3D لاختياره!'
              : '✨ Click directly on a 3D object!'
            : isAr
            ? game.taglineAr
            : game.taglineEn}
        </div>
      </div>

      {/* Swap Decision Modal Banner (Game #11) */}
      {pendingSwapPrize !== null && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-400 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-black text-amber-900 dark:text-amber-100">
            {isAr
              ? `قيمة الصندوق: +${formatNum(pendingSwapPrize, numeralMode)} نقطة — اختر قرار الفريق:`
              : `Box Prize: +${pendingSwapPrize} pts — Choose team action:`}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (turn === 'A') setScoreA((s) => s + pendingSwapPrize);
                else setScoreB((s) => s + pendingSwapPrize);
                setPendingSwapPrize(null);
                soundEngine.playCheck();
                advanceQuestionAndTurn();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black"
            >
              {isAr ? 'احتفظ بالنقاط!' : 'Keep Points!'}
            </button>
            <button
              type="button"
              onClick={() => {
                setScoreA(scoreB + (turn === 'B' ? pendingSwapPrize : 0));
                setScoreB(scoreA + (turn === 'A' ? pendingSwapPrize : 0));
                setPendingSwapPrize(null);
                soundEngine.playCelebration();
                onCelebrate();
                advanceQuestionAndTurn();
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-black flex items-center gap-1.5"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{isAr ? 'تبديل النقاط!' : 'Swap Scores!'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Accessible Direct Action Buttons for Unlocked 3D Step */}
      {qAnsweredCorrect && pendingSwapPrize === null && !tttWinner && (
        <div className="p-3 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 flex flex-wrap items-center justify-center gap-2">
          {isDiceGame ? (
            <button
              type="button"
              onClick={handleRollDice}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-black flex items-center gap-2 shadow-sm"
            >
              <Dices className="w-4 h-4" />
              <span>{isAr ? `ارمِ النرد الثلاثي الأبعاد! (السابق: ${formatNum(lastRoll, numeralMode)})` : `Roll 3D Die!`}</span>
            </button>
          ) : isWheelGame ? (
            <button
              type="button"
              onClick={handleSpinWheel}
              className="px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs sm:text-sm font-black flex items-center gap-2 shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAr ? 'أدر عجلة الحظ 3D الآن!' : 'Spin 3D Wheel Now!'}</span>
            </button>
          ) : (
            Array.from({ length: itemCount }).map((_, idx) => {
              const disabled =
                game.sceneVariant === 'tictactoe'
                  ? tttCells[idx] !== null
                  : game.sceneVariant === 'connect_four'
                  ? c4Grid[0][idx] !== null
                  : openedItems[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleItemAction(idx)}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border-2 border-emerald-500 text-emerald-700 dark:text-emerald-300 text-xs font-black hover:bg-emerald-600 hover:text-white disabled:opacity-40 transition-colors"
                >
                  {game.sceneVariant === 'connect_four'
                    ? `${isAr ? 'عمود' : 'Col'} ${formatNum(idx + 1, numeralMode)}`
                    : game.sceneVariant === 'tictactoe'
                    ? `${isAr ? 'خانة' : 'Cell'} ${formatNum(idx + 1, numeralMode)}`
                    : isVaultGame
                    ? `${isAr ? 'فتح القفل' : 'Unlock'} ${formatNum(idx + 1, numeralMode)}`
                    : `${game.icon} #${formatNum(idx + 1, numeralMode)}`}
                </button>
              );
            })
          )}
        </div>
      )}

      {tttWinner && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-sm text-amber-800 dark:text-amber-200">
            <Trophy className="w-5 h-5" />
            <span>
              {tttWinner === 'draw'
                ? isAr
                  ? 'تعادل رائع!'
                  : 'Draw!'
                : isAr
                ? `فاز ${tttWinner === 'A' ? players.teamAName : players.teamBName}!`
                : `${tttWinner === 'A' ? players.teamAName : players.teamBName} Wins!`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setTttCells(Array(9).fill(null));
              setTttWinner(null);
              advanceQuestionAndTurn();
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-black flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'لوحة جديدة' : 'New Board'}</span>
          </button>
        </div>
      )}

      {/* Question Bank Card */}
      {!qAnsweredCorrect && currentQ && !tttWinner && (
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span className="flex items-center gap-1.5">
              <LockOpen className="w-3.5 h-3.5 text-amber-500" />
              {isAr
                ? `أجب لفتح التفاعل 3D (${formatNum((qIdx % questions.length) + 1, numeralMode)}/${formatNum(questions.length, numeralMode)})`
                : `Answer to unlock 3D move (${(qIdx % questions.length) + 1}/${questions.length})`}
            </span>
            {currentQ.categoryTag && <span>{currentQ.categoryTag}</span>}
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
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
                  onClick={() => handleAnswer(idx)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-2xl border-2 text-sm font-black transition-all active:scale-95 flex items-center justify-center gap-2 ${
                    showRight
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : showWrong
                      ? 'bg-rose-500 text-white border-rose-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-500 text-slate-900 dark:text-white'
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
      )}
    </div>
  );
};
