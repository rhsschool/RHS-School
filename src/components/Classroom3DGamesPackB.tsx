import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Brain,
  Gift,
  Hammer,
  Rocket,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import {
  createBadgeTexture,
  createCheckerTexture,
  createContactShadowTexture,
  createStudioThreeContext,
  hasWebGLSupport,
} from '../utils/threeSetup';
import { Shared3DGameProps } from './Classroom3DGamesPackA';
import { QuestionChallengeCard } from './QuestionChallengeCard';

const _v2 = new THREE.Vector2();

function WebGLFallbackNotice({ language }: { language: Language }) {
  return (
    <div className="w-full h-64 rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 flex flex-col items-center justify-center p-6 text-center gap-2">
      <Sparkles className="w-8 h-8 text-amber-400" />
      <div className="text-sm font-extrabold">
        {language === 'ar'
          ? 'العرض ثلاثي الأبعاد غير متاح على هذا المتصفح'
          : '3D WebGL viewport unavailable'}
      </div>
    </div>
  );
}

function createCardFaceTexture(text: string, bgHex: string, fgHex = '#0F172A', maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, size - 20, size - 20);
    ctx.fillStyle = fgHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = text.length > 10 ? 34 : text.length > 5 ? 46 : text.length > 2 ? 68 : 112;
    ctx.font = `900 ${fontSize}px Cairo, Plus Jakarta Sans, sans-serif`;
    ctx.fillText(text, size / 2, size / 2 + 4, size - 44);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// ============================================================================
// 10. 3D MEMORY FLIP PAVILION (طاولة بطاقات الذاكرة ثلاثية الأبعاد 3D)
// ============================================================================

const MEM_SETS = {
  emojis: ['⭐', '🚀', '🍎', '🦋', '🏆', '🎨'],
  arabic: ['أ', 'ب', 'ت', 'س', 'ش', 'ق'],
  numbers: ['١', '٢', '٣', '٤', '٥', '٦'],
};

interface MemTile {
  id: number;
  pairKey: string;
  label: string;
  flipped: boolean;
  matched: boolean;
}

export const Memory3DGame: React.FC<Shared3DGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);
  const [deckMode, setDeckMode] = useState<'emojis' | 'arabic' | 'numbers' | 'questions'>('emojis');
  const [tiles, setTiles] = useState<MemTile[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const buildDeck = (mode: typeof deckMode) => {
    const items: Array<{ pairKey: string; label: string }> = [];
    if (mode === 'questions' && questions.length >= 4) {
      const sample = questions.slice(0, 6);
      sample.forEach((q, idx) => {
        const key = `q-${idx}`;
        const shortQ = (isAr ? q.qAr : q.qEn).slice(0, 14);
        const ans = q.options[q.answerIdx] || '?';
        items.push({ pairKey: key, label: shortQ });
        items.push({ pairKey: key, label: ans });
      });
    } else {
      const vals = MEM_SETS[mode === 'questions' ? 'emojis' : mode];
      vals.forEach((v) => {
        items.push({ pairKey: v, label: v });
        items.push({ pairKey: v, label: v });
      });
    }
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    const deck = items.slice(0, 12).map((it, i) => ({
      id: i,
      pairKey: it.pairKey,
      label: it.label,
      flipped: false,
      matched: false,
    }));
    setTiles(deck);
    setFlippedIds([]);
    setMoves(0);
  };

  useEffect(() => {
    buildDeck(deckMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckMode]);

  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;
  const flipHandlerRef = useRef<(idx: number) => void>(() => {});

  const handleTileClick = (idx: number) => {
    const cur = tilesRef.current;
    if (!cur[idx] || cur[idx].flipped || cur[idx].matched || flippedIds.length >= 2) return;
    soundEngine.playClick();
    const nextTiles = cur.map((t, i) => (i === idx ? { ...t, flipped: true } : t));
    const nextIds = [...flippedIds, idx];
    setTiles(nextTiles);
    setFlippedIds(nextIds);

    if (nextIds.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextIds;
      if (nextTiles[a].pairKey === nextTiles[b].pairKey) {
        window.setTimeout(() => {
          soundEngine.playCheck();
          const matched = nextTiles.map((t, i) => (i === a || i === b ? { ...t, matched: true } : t));
          setTiles(matched);
          setFlippedIds([]);
          onAwardPoints?.(10, true, isAr ? '🧠 تطابق بطاقات 3D (+١٠)' : '🧠 3D Memory Match (+10)');
          if (matched.every((t) => t.matched)) {
            soundEngine.playTrophyFanfare();
            onCelebrate();
            onAwardPoints?.(25, true, isAr ? '🏆 إكمال طاولة الذاكرة 3D (+٢٥)' : '🏆 3D Memory Cleared (+25)');
          }
        }, 320);
      } else {
        window.setTimeout(() => {
          soundEngine.playGentleWrong();
          setTiles(nextTiles.map((t, i) => (i === a || i === b ? { ...t, flipped: false } : t)));
          setFlippedIds([]);
        }, 760);
      }
    }
  };
  flipHandlerRef.current = handleTileClick;

  const rebuildTexturesRef = useRef<((list: MemTile[]) => void) | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x0f172a,
      cameraPosition: [0, 5.4, 5.2],
      cameraTarget: [0, 0.1, 0],
      enableOrbit: true,
      minDistance: 4.5,
      maxDistance: 12,
    });

    const table = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 0.35, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.25 })
    );
    table.position.y = -0.2;
    table.receiveShadow = true;
    ctx.scene.add(table);

    const tileGroups: THREE.Group[] = [];
    const frontMeshes: THREE.Mesh[] = [];
    const hitBoxes: THREE.Mesh[] = [];
    const backTex = createCardFaceTexture('✦', '#0284C7', '#E0F2FE', ctx.maxAnisotropy);
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.5 });

    for (let i = 0; i < 12; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const grp = new THREE.Group();
      grp.position.set(-2.55 + col * 1.7, 0.18, -1.6 + row * 1.6);
      ctx.scene.add(grp);

      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 1.3), edgeMat);
      slab.castShadow = true;
      grp.add(slab);

      const backPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.28, 1.22),
        new THREE.MeshBasicMaterial({ map: backTex })
      );
      backPlane.rotation.x = -Math.PI / 2;
      backPlane.position.y = 0.075;
      grp.add(backPlane);

      const frontPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.28, 1.22),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      frontPlane.rotation.x = Math.PI / 2;
      frontPlane.position.y = -0.075;
      grp.add(frontPlane);

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.5, 1.4),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.userData.tileIdx = i;
      grp.add(hit);

      tileGroups.push(grp);
      frontMeshes.push(frontPlane);
      hitBoxes.push(hit);
    }

    const syncFaces = (list: MemTile[]) => {
      list.forEach((t, i) => {
        const fm = frontMeshes[i]?.material as THREE.MeshBasicMaterial | undefined;
        if (!fm) return;
        fm.map?.dispose();
        fm.map = createCardFaceTexture(t.label, '#FFFFFF', '#0F172A', ctx.maxAnisotropy);
        fm.needsUpdate = true;
      });
    };
    rebuildTexturesRef.current = syncFaces;
    if (tilesRef.current.length > 0) syncFaces(tilesRef.current);

    const raycaster = new THREE.Raycaster();
    const onPointerDown = (e: PointerEvent) => {
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      _v2.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(_v2, ctx.camera);
      const hitsFound = raycaster.intersectObjects(hitBoxes, false);
      if (hitsFound.length > 0) {
        flipHandlerRef.current(hitsFound[0].object.userData.tileIdx as number);
      }
    };
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);

    ctx.startLoop((dt) => {
      tilesRef.current.forEach((t, i) => {
        const grp = tileGroups[i];
        if (!grp) return;
        const targetRotZ = t.flipped || t.matched ? Math.PI : 0;
        const targetY = t.matched ? 0.34 : t.flipped ? 0.42 : 0.18;
        grp.rotation.z = THREE.MathUtils.damp(grp.rotation.z, targetRotZ, 10, dt);
        grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 10, dt);
      });
    });

    return () => {
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      backTex.dispose();
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tiles.length === 12) rebuildTexturesRef.current?.(tiles);
  }, [tiles]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'emojis', ar: '⭐ رموز وأشكال', en: '⭐ Icons' },
              { id: 'arabic', ar: 'أ حروف عربية', en: 'Arabic' },
              { id: 'numbers', ar: '١ أرقام', en: 'Numbers' },
              { id: 'questions', ar: '❓ سؤال وإجابة (بنكي)', en: '❓ Custom Q&A' },
            ] as const
          ).map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDeckMode(d.id)}
              className={`px-2.5 py-1.5 rounded-xl border ${
                deckMode === d.id
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isAr ? d.ar : d.en}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 font-mono-num">
          <span className="px-2.5 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center gap-1">
            <Brain className="w-3.5 h-3.5 text-sky-500" />
            {isAr ? 'المحاولات:' : 'Moves:'} {formatNum(moves, numeralMode)}
          </span>
          <button
            type="button"
            onClick={() => buildDeck(deckMode)}
            className="px-2.5 py-1 rounded-xl bg-indigo-600 text-white flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'خلط' : 'Shuffle'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden border-2 border-sky-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[300px] sm:h-[340px] cursor-pointer" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 11. 3D COSMIC PLANET HOP (رحلة الكواكب والفضاء التفاعلية 3D)
// ============================================================================

const PLANET_STOPS = [
  { ar: 'عطارد', en: 'Mercury', color: 0x94a3b8, radius: 0.34, x: -3.6, z: 1.4 },
  { ar: 'الزهرة', en: 'Venus', color: 0xfbbf24, radius: 0.44, x: -1.8, z: -1.5 },
  { ar: 'الأرض', en: 'Earth', color: 0x0ea5e9, radius: 0.5, x: 0, z: 1.8 },
  { ar: 'المريخ', en: 'Mars', color: 0xef4444, radius: 0.4, x: 1.8, z: -1.6 },
  { ar: 'زحل', en: 'Saturn', color: 0xfde047, radius: 0.58, x: 3.6, z: 1.1, hasRings: true },
];

export const SpaceHop3DGame: React.FC<Shared3DGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);
  const [planetIdx, setPlanetIdx] = useState(0);
  const targetPlanetRef = useRef(0);
  targetPlanetRef.current = planetIdx;

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x050816,
      cameraPosition: [0, 5.2, 8.8],
      cameraTarget: [0, 0.8, 0],
      enableOrbit: true,
      minDistance: 5,
      maxDistance: 16,
    });

    // Starfield points
    const starPositions = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 28;
      starPositions[i * 3 + 1] = (Math.random() - 0.2) * 14;
      starPositions[i * 3 + 2] = -6 - Math.random() * 14;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    ctx.scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.08 })));

    // Planets + Glowing Orbit Markers
    const planetMeshes: THREE.Group[] = [];
    PLANET_STOPS.forEach((p, idx) => {
      const grp = new THREE.Group();
      grp.position.set(p.x, 0.7, p.z);
      ctx.scene.add(grp);

      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius, 28, 22),
        new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.45, metalness: 0.15 })
      );
      sphere.castShadow = true;
      grp.add(sphere);

      if (p.hasRings) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(p.radius * 1.35, p.radius * 2.05, 36),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, side: THREE.DoubleSide, roughness: 0.4 })
        );
        ring.rotation.x = Math.PI * 0.42;
        ring.rotation.y = 0.25;
        grp.add(ring);
      }

      const badge = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 0.45),
        new THREE.MeshBasicMaterial({
          map: createBadgeTexture(isAr ? p.ar : p.en, '#1E293B', '#F8FAFC', ctx.maxAnisotropy),
          transparent: true,
        })
      );
      badge.position.y = p.radius + 0.52;
      grp.add(badge);
      planetMeshes.push(grp);
      void idx;
    });

    // Composite Space Shuttle
    const ship = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.7, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.3 })
    );
    hull.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.34, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.5 })
    );
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = -0.52;
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.04, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 })
    );
    wing.position.z = 0.08;
    ship.add(hull, nose, wing);
    ship.position.set(PLANET_STOPS[0].x, 1.5, PLANET_STOPS[0].z);
    ctx.scene.add(ship);

    ctx.startLoop((dt, elapsed) => {
      planetMeshes.forEach((pm, i) => {
        pm.children[0].rotation.y += dt * (0.4 + i * 0.1);
      });
      const target = PLANET_STOPS[targetPlanetRef.current] || PLANET_STOPS[0];
      ship.position.x = THREE.MathUtils.damp(ship.position.x, target.x, 4.5, dt);
      ship.position.z = THREE.MathUtils.damp(ship.position.z, target.z, 4.5, dt);
      ship.position.y = target.radius + 1.05 + Math.sin(elapsed * 3.5) * 0.12;
      ship.rotation.z = Math.sin(elapsed * 2) * 0.08;
    });

    return () => {
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const advancePlanet = () => {
    const next = (planetIdx + 1) % PLANET_STOPS.length;
    setPlanetIdx(next);
    if (next === PLANET_STOPS.length - 1) {
      soundEngine.playTrophyFanfare();
      onCelebrate();
      onAwardPoints?.(30, true, isAr ? '🪐 وصلت لكوكب زحل! (+٣٠ نقطة)' : '🪐 Reached Saturn! (+30 pts)');
    } else {
      soundEngine.playPowerBoost();
      onAwardPoints?.(15, true, `🚀 ${isAr ? PLANET_STOPS[next].ar : PLANET_STOPS[next].en} (+15)`);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap items-center gap-1.5">
          {PLANET_STOPS.map((p, idx) => (
            <button
              key={p.en}
              type="button"
              onClick={() => {
                setPlanetIdx(idx);
                soundEngine.playClick();
              }}
              className={`px-2.5 py-1 rounded-xl border ${
                planetIdx === idx
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isAr ? p.ar : p.en}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono-num">
            🪐 {formatNum(planetIdx + 1, numeralMode)} / {formatNum(PLANET_STOPS.length, numeralMode)}
          </span>
          <button
            type="button"
            onClick={advancePlanet}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white flex items-center gap-1.5 shadow-sm"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>{isAr ? 'انطلاق للكوكب التالي' : 'Fly Next Planet'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden border-2 border-sky-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[270px] sm:h-[310px]" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>

      <QuestionChallengeCard
        language={language}
        questions={questions}
        actionLabelAr="أجب صح للانتقال بالمركبة الفضائية إلى الكوكب التالي!"
        actionLabelEn="Answer right to fly to the next planet!"
        onSuccess={advancePlanet}
        onOpenQuestionManager={onOpenQuestionManager}
      />
    </div>
  );
};

// ============================================================================
// 12. 3D CANDY CLAW GRABBER (آلة المخلب السحرية للجوائز 3D)
// ============================================================================

const CAPSULE_PRIZES = [
  { ar: '+٢٠ نقطة ذهبية!', en: '+20 Gold Points!', pts: 20, color: '#F59E0B' },
  { ar: '+٣٥ نقطة سوبر ستار!', en: '+35 Superstar!', pts: 35, color: '#EC4899' },
  { ar: '+١٥ نقطة ذكاء!', en: '+15 Smart Points!', pts: 15, color: '#10B981' },
  { ar: '+٥٠ نقطة الجائزة الكبرى!', en: '+50 Grand Prize!', pts: 50, color: '#8B5CF6' },
  { ar: '+٢٥ نقطة بطل الصف!', en: '+25 Class Hero!', pts: 25, color: '#0EA5E9' },
];

export const Claw3DGame: React.FC<Shared3DGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);
  const [prizeMsg, setPrizeMsg] = useState<string | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  const clawState = useRef({
    targetX: 0,
    targetZ: 0,
    phase: 'idle' as 'idle' | 'down' | 'up',
    y: 3.1,
    grabbedIdx: -1,
  });

  const moveClaw = (dx: number, dz: number) => {
    if (clawState.current.phase !== 'idle') return;
    clawState.current.targetX = Math.max(-2.2, Math.min(2.2, clawState.current.targetX + dx));
    clawState.current.targetZ = Math.max(-1.6, Math.min(1.6, clawState.current.targetZ + dz));
    soundEngine.playClick();
  };

  const dropClaw = () => {
    if (clawState.current.phase !== 'idle') return;
    setGrabbing(true);
    setPrizeMsg(null);
    clawState.current.phase = 'down';
    soundEngine.playWhistle();
  };

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x160d2c,
      cameraPosition: [0, 4.4, 8.2],
      cameraTarget: [0, 1.8, 0],
      enableOrbit: true,
      minDistance: 5,
      maxDistance: 14,
    });

    // Arcade floor & corner neon posts
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.4, 4.8),
      new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.4, metalness: 0.35 })
    );
    tray.position.y = -0.2;
    tray.receiveShadow = true;
    ctx.scene.add(tray);

    const postMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.35, roughness: 0.25 });
    [
      [-3.0, -2.3],
      [3.0, -2.3],
      [-3.0, 2.3],
      [3.0, 2.3],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.2, 12), postMat);
      post.position.set(px, 2.1, pz);
      ctx.scene.add(post);
    });

    const topFrame = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.24, 4.8),
      new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.35, metalness: 0.5 })
    );
    topFrame.position.y = 4.2;
    ctx.scene.add(topFrame);

    // Mystery Reward Capsules inside cabinet
    const capsules: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number }> = [];
    const capCoords = [
      [-1.7, -0.8],
      [-0.6, 0.9],
      [0.4, -0.9],
      [1.6, 0.6],
      [0.1, 0.1],
      [-1.5, 0.8],
      [1.5, -0.7],
    ];
    capCoords.forEach(([cx, cz], idx) => {
      const p = CAPSULE_PRIZES[idx % CAPSULE_PRIZES.length];
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 22, 18),
        new THREE.MeshPhysicalMaterial({ color: new THREE.Color(p.color), roughness: 0.12, clearcoat: 1, metalness: 0.15 })
      );
      cap.position.set(cx, 0.42, cz);
      cap.castShadow = true;
      ctx.scene.add(cap);
      capsules.push({ mesh: cap, baseX: cx, baseZ: cz });
    });

    // Articulated 3-Prong Mechanical Claw
    const clawGrp = new THREE.Group();
    clawGrp.position.set(0, 3.1, 0);
    ctx.scene.add(clawGrp);

    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 });
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 10), metalMat);
    cable.position.y = 1.3;
    clawGrp.add(cable);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.28, 16), metalMat);
    clawGrp.add(hub);

    const prongs: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const prong = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.1), metalMat);
      prong.position.set(Math.cos(a) * 0.26, -0.35, Math.sin(a) * 0.26);
      prong.rotation.z = -Math.cos(a) * 0.35;
      prong.rotation.x = Math.sin(a) * 0.35;
      clawGrp.add(prong);
      prongs.push(prong);
    }

    ctx.startLoop((dt) => {
      const st = clawState.current;
      clawGrp.position.x = THREE.MathUtils.damp(clawGrp.position.x, st.targetX, 10, dt);
      clawGrp.position.z = THREE.MathUtils.damp(clawGrp.position.z, st.targetZ, 10, dt);

      if (st.phase === 'down') {
        st.y -= dt * 2.8;
        if (st.y <= 0.85) {
          st.y = 0.85;
          // Find closest capsule
          let bestIdx = 0;
          let bestDist = Infinity;
          capsules.forEach((c, idx) => {
            const d = Math.hypot(c.baseX - clawGrp.position.x, c.baseZ - clawGrp.position.z);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = idx;
            }
          });
          st.grabbedIdx = bestDist < 1.3 ? bestIdx : 0;
          st.phase = 'up';
          soundEngine.playCheck();
        }
      } else if (st.phase === 'up') {
        st.y += dt * 2.2;
        if (st.grabbedIdx >= 0 && capsules[st.grabbedIdx]) {
          capsules[st.grabbedIdx].mesh.position.set(clawGrp.position.x, st.y - 0.55, clawGrp.position.z);
        }
        if (st.y >= 3.1) {
          st.y = 3.1;
          st.phase = 'idle';
          setGrabbing(false);
          const won = CAPSULE_PRIZES[st.grabbedIdx % CAPSULE_PRIZES.length];
          if (capsules[st.grabbedIdx]) {
            capsules[st.grabbedIdx].mesh.position.set(capsules[st.grabbedIdx].baseX, 0.42, capsules[st.grabbedIdx].baseZ);
          }
          st.grabbedIdx = -1;
          const label = isAr ? won.ar : won.en;
          setPrizeMsg(label);
          soundEngine.playCelebration();
          onCelebrate();
          onAwardPoints?.(won.pts, true, `🎁 ${label}`);
        }
      }
      clawGrp.position.y = st.y;
    });

    return () => {
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => moveClaw(-0.55, 0)} className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-sky-100">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => moveClaw(0.55, 0)} className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-sky-100">
            <ArrowRight className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => moveClaw(0, -0.55)} className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-sky-100">
            <ArrowUp className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => moveClaw(0, 0.55)} className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-sky-100">
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={grabbing}
            onClick={dropClaw}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md flex items-center gap-1.5 disabled:opacity-50"
          >
            <Gift className="w-4 h-4" />
            <span>{grabbing ? (isAr ? 'جاري الالتقاط...' : 'Grabbing...') : isAr ? 'أنزل المخلب!' : 'Drop Claw!'}</span>
          </button>
        </div>

        {prizeMsg ? (
          <div className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border border-amber-300 font-mono-num">
            🎁 {formatNum(prizeMsg, numeralMode)}
          </div>
        ) : (
          <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono-num">
            🔮 {formatNum(CAPSULE_PRIZES.length, numeralMode)} {isAr ? 'جوائز' : 'Prizes'}
          </span>
        )}
      </div>

      <div className="rounded-2xl overflow-hidden border-2 border-pink-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[270px] sm:h-[310px]" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>

      <QuestionChallengeCard
        language={language}
        questions={questions}
        actionLabelAr="أجب صح للحصول على محاولة مجانية للمخلب السحري!"
        actionLabelEn="Answer right to trigger the 3D Prize Claw!"
        onSuccess={dropClaw}
        onOpenQuestionManager={onOpenQuestionManager}
      />
    </div>
  );
};

// ============================================================================
// 13. 3D WHACK-THE-ANSWER ARCADE (مطرقة السرعة والإجابات الذكية 3D)
// ============================================================================

export const Whack3DGame: React.FC<Shared3DGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const currentQ = questions[qIdx % Math.max(1, questions.length)];
  const whackState = useRef({
    malletSwing: 0,
    malletTargetX: 0,
    malletTargetZ: 0,
    podPop: [1, 1, 1, 1],
  });
  const whackHandlerRef = useRef<(idx: number) => void>(() => {});
  const syncPodLabelsRef = useRef<((opts: string[]) => void) | null>(null);

  const whackPod = (idx: number) => {
    if (!currentQ) return;
    whackState.current.malletSwing = 1.0;
    const positions = [
      [-1.8, -0.7],
      [1.8, -0.7],
      [-1.8, 1.1],
      [1.8, 1.1],
    ];
    whackState.current.malletTargetX = positions[idx][0];
    whackState.current.malletTargetZ = positions[idx][1];
    whackState.current.podPop[idx] = 0.15;

    if (idx === currentQ.answerIdx) {
      setScore((s) => s + 20);
      setStatusMsg(isAr ? '🔨 ضربة سريعة صحيحة! (+٢٠ نقطة)' : '🔨 Direct Hit! (+20 pts)');
      soundEngine.playGavel();
      soundEngine.playStar();
      onCelebrate();
      onAwardPoints?.(20, true, isAr ? '🔨 مطرقة السرعة (+٢٠)' : '🔨 Speed Mallet Hit (+20)');
      window.setTimeout(() => {
        setStatusMsg(null);
        setQIdx((i) => i + 1);
      }, 950);
    } else {
      setStatusMsg(isAr ? 'ليس هذا المكعب — اضرب الإجابة الصحيحة!' : 'Not that pod — whack the right answer!');
      soundEngine.playGentleWrong();
    }
  };
  whackHandlerRef.current = whackPod;

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x1e1030,
      cameraPosition: [0, 5.0, 6.8],
      cameraTarget: [0, 0.8, 0.2],
      enableOrbit: true,
      minDistance: 5,
      maxDistance: 13,
    });

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.6, 4.6),
      new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.4, metalness: 0.3 })
    );
    deck.position.y = -0.3;
    deck.receiveShadow = true;
    ctx.scene.add(deck);

    const podCoords = [
      [-1.8, -0.7],
      [1.8, -0.7],
      [-1.8, 1.1],
      [1.8, 1.1],
    ];
    const podColors = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899'];
    const podGroups: THREE.Group[] = [];
    const labelPlanes: THREE.Mesh[] = [];
    const hitBoxes: THREE.Mesh[] = [];

    podCoords.forEach(([px, pz], idx) => {
      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
      );
      hole.position.set(px, 0.02, pz);
      ctx.scene.add(hole);

      const podGrp = new THREE.Group();
      podGrp.position.set(px, 0.45, pz);
      ctx.scene.add(podGrp);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.72, 0.8, 24),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(podColors[idx]), roughness: 0.25, metalness: 0.2 })
      );
      cap.castShadow = true;
      podGrp.add(cap);

      const lbl = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 0.62),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      lbl.position.set(0, 0.72, 0.22);
      lbl.rotation.x = -0.35;
      podGrp.add(lbl);
      labelPlanes.push(lbl);

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.8, 1.5),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.userData.podIdx = idx;
      podGrp.add(hit);
      hitBoxes.push(hit);
      podGroups.push(podGrp);
    });

    // Oversized Cushioned Toy Mallet
    const mallet = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.08, 1.8, 12),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.3 })
    );
    handle.position.y = 0.9;
    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 1.15, 20),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.25, metalness: 0.15 })
    );
    head.rotation.z = Math.PI / 2;
    head.position.y = 1.8;
    mallet.add(handle, head);
    mallet.position.set(0, 1.6, 0.2);
    ctx.scene.add(mallet);

    const applyPodLabels = (opts: string[]) => {
      labelPlanes.forEach((lp, i) => {
        const mat = lp.material as THREE.MeshBasicMaterial;
        mat.map?.dispose();
        mat.map = createCardFaceTexture(opts[i] ?? `${i + 1}`, '#FFFFFF', '#0F172A', ctx.maxAnisotropy);
        mat.needsUpdate = true;
      });
    };
    syncPodLabelsRef.current = applyPodLabels;
    if (currentQ) applyPodLabels(currentQ.options);

    const raycaster = new THREE.Raycaster();
    const onPointerDown = (e: PointerEvent) => {
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      _v2.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(_v2, ctx.camera);
      const hits = raycaster.intersectObjects(hitBoxes, false);
      if (hits.length > 0) {
        whackHandlerRef.current(hits[0].object.userData.podIdx as number);
      }
    };
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);

    ctx.startLoop((dt, elapsed) => {
      const st = whackState.current;
      st.malletSwing = THREE.MathUtils.damp(st.malletSwing, 0, 10, dt);
      mallet.position.x = THREE.MathUtils.damp(mallet.position.x, st.malletTargetX, 12, dt);
      mallet.position.z = THREE.MathUtils.damp(mallet.position.z, st.malletTargetZ, 12, dt);
      mallet.rotation.x = -st.malletSwing * 1.15;

      podGroups.forEach((pg, idx) => {
        st.podPop[idx] = THREE.MathUtils.damp(st.podPop[idx], 1, 7, dt);
        pg.position.y = 0.45 * st.podPop[idx] + Math.sin(elapsed * 3 + idx * 1.4) * 0.08;
      });
    });

    return () => {
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (currentQ) syncPodLabelsRef.current?.(currentQ.options);
  }, [currentQ]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <span className="px-3 py-1 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200 flex items-center gap-1.5">
          <Hammer className="w-4 h-4" />
          <span>{isAr ? 'النقاط:' : 'Score:'} {formatNum(score, numeralMode)}</span>
        </span>
        {statusMsg && <span className="text-amber-600 dark:text-amber-300">{statusMsg}</span>}
        <div className="flex items-center gap-2">
          {onOpenQuestionManager && (
            <button
              type="button"
              onClick={onOpenQuestionManager}
              className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white"
            >
              + {isAr ? 'أسئلتي' : 'My Questions'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setStatusMsg(null);
              setQIdx((i) => i + 1);
            }}
            className="px-3 py-1 rounded-xl bg-indigo-600 text-white"
          >
            {isAr ? 'سؤال تالي ▶' : 'Next ▶'}
          </button>
        </div>
      </div>

      {currentQ && (
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 text-center space-y-2">
          <div className="text-sm sm:text-lg font-black text-slate-900 dark:text-white">
            🔨 {isAr ? currentQ.qAr : currentQ.qEn}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {currentQ.options.map((opt, idx) => (
              <button
                key={`${currentQ.id}-wk-${idx}`}
                type="button"
                onClick={() => whackPod(idx)}
                className="py-2 px-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-rose-400 text-xs sm:text-sm font-extrabold active:scale-95"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl overflow-hidden border-2 border-rose-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[265px] sm:h-[305px] cursor-pointer" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 14. 3D SOCCER PENALTY KICK (ضربات الجزاء التعليمية 3D)
// ============================================================================

export const Soccer3DGame: React.FC<Shared3DGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);
  const [goals, setGoals] = useState(0);
  const [kicks, setKicks] = useState(0);

  const kickRef = useRef({
    kicking: false,
    isGoal: true,
    t: 0,
    lane: 0,
    keeperTargetX: 0,
  });
  const kickBallRef = useRef<(isGoal: boolean) => void>(() => {});

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x052e16,
      cameraPosition: [0, 3.6, 8.8],
      cameraTarget: [0, 1.2, -2.5],
      enableOrbit: true,
      minDistance: 5,
      maxDistance: 15,
    });

    const checkerTex = createCheckerTexture(ctx.maxAnisotropy);
    const shadowTex = createContactShadowTexture();

    // Stadium green turf
    const field = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
    );
    field.rotation.x = -Math.PI / 2;
    field.receiveShadow = true;
    ctx.scene.add(field);

    // Penalty box line markings
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const boxLine = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.22, 24), lineMat);
    boxLine.rotation.x = -Math.PI / 2;
    boxLine.position.set(0, 0.01, 2.8);
    ctx.scene.add(boxLine);

    // Goal Frame + Net
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.2 });
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.5, 12), postMat);
    postL.position.set(-2.6, 1.25, -4.0);
    const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.5, 12), postMat);
    postR.position.set(2.6, 1.25, -4.0);
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.38, 12), postMat);
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, 2.5, -4.0);
    const netMesh = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 2.4, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, wireframe: true, roughness: 0.6 })
    );
    netMesh.position.set(0, 1.2, -4.75);
    ctx.scene.add(postL, postR, crossbar, netMesh);

    // Animated Goalkeeper
    const keeper = new THREE.Group();
    keeper.position.set(0, 0, -3.5);
    const kBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 1.1, 14),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
    );
    kBody.position.y = 0.9;
    const kHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 })
    );
    kHead.position.y = 1.68;
    const kArms = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.18, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.35 })
    );
    kArms.position.y = 1.28;
    keeper.add(kBody, kHead, kArms);
    ctx.scene.add(keeper);

    // Checkered 3D Soccer Ball
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 24, 20),
      new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.32, metalness: 0.08 })
    );
    ball.position.set(0, 0.36, 2.8);
    ball.castShadow = true;
    ctx.scene.add(ball);

    const bShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 1.1),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.6, depthWrite: false })
    );
    bShadow.rotation.x = -Math.PI / 2;
    bShadow.position.set(0, 0.02, 2.8);
    ctx.scene.add(bShadow);

    kickBallRef.current = (isGoal: boolean) => {
      if (kickRef.current.kicking) return;
      const lane = (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 0.8);
      kickRef.current.kicking = true;
      kickRef.current.isGoal = isGoal;
      kickRef.current.t = 0;
      kickRef.current.lane = lane;
      kickRef.current.keeperTargetX = isGoal ? -lane * 0.85 : lane;
      soundEngine.playPowerBoost();
    };

    ctx.startLoop((dt, elapsed) => {
      const st = kickRef.current;
      if (st.kicking) {
        st.t += dt * 1.45;
        const u = Math.min(1, st.t);
        const destZ = st.isGoal ? -4.5 : -3.2;
        const bx = THREE.MathUtils.lerp(0, st.lane, u);
        const bz = THREE.MathUtils.lerp(2.8, destZ, u);
        const by = 0.36 + Math.sin(u * Math.PI) * 1.65;
        ball.position.set(bx, by, bz);
        ball.rotation.x -= dt * 12;
        ball.rotation.z += dt * 4;
        bShadow.position.set(bx, 0.02, bz);

        keeper.position.x = THREE.MathUtils.damp(keeper.position.x, st.keeperTargetX, 9, dt);
        keeper.rotation.z = -keeper.position.x * 0.25;

        if (u >= 1) {
          st.kicking = false;
          setKicks((k) => k + 1);
          if (st.isGoal) {
            setGoals((g) => g + 1);
            soundEngine.playTrophyFanfare();
            onCelebrate();
            onAwardPoints?.(20, true, isAr ? '⚽ هدف ذهبي في المرمى! (+٢٠ نقطة)' : '⚽ GOAL! (+20 pts)');
          } else {
            soundEngine.playGentleWrong();
          }
          window.setTimeout(() => {
            ball.position.set(0, 0.36, 2.8);
            bShadow.position.set(0, 0.02, 2.8);
            keeper.position.x = 0;
            keeper.rotation.z = 0;
          }, 850);
        }
      } else {
        keeper.position.x = Math.sin(elapsed * 2.2) * 0.7;
      }
    });

    return () => {
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <span className="px-3 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-200">
          ⚽ {isAr ? 'الأهداف:' : 'Goals:'} {formatNum(goals, numeralMode)} / {formatNum(kicks, numeralMode)}
        </span>
        <button
          type="button"
          onClick={() => kickBallRef.current(Math.random() > 0.25)}
          className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
        >
          ⚽ {isAr ? 'تسديدة جزاء حرة' : 'Free Penalty Kick'}
        </button>
      </div>

      <div className="rounded-2xl overflow-hidden border-2 border-emerald-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[270px] sm:h-[310px]" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>

      <QuestionChallengeCard
        language={language}
        questions={questions}
        actionLabelAr="أجب صح لتسديد ضربة الجزاء داخل الشباك!"
        actionLabelEn="Answer right to score a 3D goal!"
        onSuccess={() => kickBallRef.current(true)}
        onWrong={() => kickBallRef.current(false)}
        onOpenQuestionManager={onOpenQuestionManager}
      />
    </div>
  );
};
