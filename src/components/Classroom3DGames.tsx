import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Dices,
  Gem,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Trash2,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import {
  createBadgeTexture,
  createCheckerTexture,
  createContactShadowTexture,
  createDieFaceTexture,
  createStudioThreeContext,
  hasWebGLSupport,
  StudioThreeContext,
} from '../utils/threeSetup';
import { CustomGameQuestion } from '../data/gameQuestions';
import { QuestionChallengeCard } from './QuestionChallengeCard';

// Module-scope reusable math helpers (Zero GC in animation loop)
const _v3A = new THREE.Vector3();
const _v3B = new THREE.Vector3();
const _v2 = new THREE.Vector2();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();

const TRACK_COLORS = ['#0EA5E9', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];

function WebGLUnavailableFallback({ language }: { language: Language }) {
  return (
    <div className="w-full h-64 rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 flex flex-col items-center justify-center p-6 text-center gap-2">
      <Sparkles className="w-8 h-8 text-amber-400" />
      <div className="text-sm font-extrabold">
        {language === 'ar'
          ? 'العرض ثلاثي الأبعاد غير متاح على هذا المتصفح حالياً'
          : '3D WebGL viewport is unavailable on this browser'}
      </div>
      <div className="text-xs text-slate-400">
        {language === 'ar'
          ? 'يمكنك استخدام جميع الألعاب التفاعلية الأخرى من الأعلى.'
          : 'You can use all other interactive classroom games above.'}
      </div>
    </div>
  );
}

// ============================================================================
// 1. 3D ROCKET RACE (سباق الصواريخ 3D)
// ============================================================================

export interface RacerItem {
  id: string;
  name: string;
  score: number;
  color: string;
}

interface Race3DGameProps {
  language: Language;
  numeralMode: NumeralMode;
  racers: RacerItem[];
  setRacers: React.Dispatch<React.SetStateAction<RacerItem[]>>;
  raceTarget: number;
  setRaceTarget: React.Dispatch<React.SetStateAction<number>>;
  newRacerName: string;
  setNewRacerName: React.Dispatch<React.SetStateAction<string>>;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  questions?: CustomGameQuestion[];
  onOpenQuestionManager?: () => void;
}

function buildCompositeRocketMesh(hexColor: string, shadowTex: THREE.CanvasTexture): {
  group: THREE.Group;
  flame: THREE.Mesh;
} {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hexColor),
    roughness: 0.3,
    metalness: 0.25,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.15,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.88,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1,
  });

  const actorPivot = new THREE.Group();
  actorPivot.position.y = 0.72;
  actorPivot.rotation.z = -Math.PI / 2; // Point rocket nose along +X (track direction)
  group.add(actorPivot);

  // 1. Primary fuselage cylinder
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.15, 20), whiteMat);
  body.castShadow = true;
  actorPivot.add(body);

  // 2. Nose cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 20), hullMat);
  nose.position.y = 0.88;
  nose.castShadow = true;
  actorPivot.add(nose);

  // 3. Gold / accent collar band
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 10, 24), hullMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.52;
  actorPivot.add(collar);

  // 4. Cockpit glass canopy dome
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), glassMat);
  cockpit.position.set(0.24, 0.2, 0);
  cockpit.scale.set(0.7, 1.15, 0.9);
  actorPivot.add(cockpit);

  // 5-7. Three radial swept fins
  const finGeo = new THREE.BoxGeometry(0.36, 0.42, 0.06);
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Mesh(finGeo, hullMat);
    const angle = (i * Math.PI * 2) / 3;
    fin.position.set(Math.cos(angle) * 0.38, -0.34, Math.sin(angle) * 0.38);
    fin.rotation.y = -angle;
    fin.castShadow = true;
    actorPivot.add(fin);
  }

  // 8. Thruster nozzle bell
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.24, 18), metalMat);
  nozzle.position.y = -0.68;
  actorPivot.add(nozzle);

  // 9. Animated glowing exhaust flame cone
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xfb923c,
    transparent: true,
    opacity: 0.92,
  });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.65, 14), flameMat);
  flame.rotation.x = Math.PI;
  flame.position.y = -1.06;
  actorPivot.add(flame);

  // 10. Grounded contact shadow disc
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.1),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  group.add(shadowPlane);

  return { group, flame };
}

export const Race3DGame: React.FC<Race3DGameProps> = ({
  language,
  numeralMode,
  racers,
  setRacers,
  raceTarget,
  setRaceTarget,
  newRacerName,
  setNewRacerName,
  onCelebrate,
  onAwardPoints,
  questions,
  onOpenQuestionManager,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<StudioThreeContext | null>(null);
  const racersRef = useRef(racers);
  racersRef.current = racers;
  const targetRef = useRef(raceTarget);
  targetRef.current = raceTarget;

  const [camPreset, setCamPreset] = useState<'overview' | 'finish' | 'top'>('overview');
  const camTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(0, 6.8, 12.5),
    target: new THREE.Vector3(0, 0.8, 0),
  });

  const rocketNodesRef = useRef<Map<string, { group: THREE.Group; flame: THREE.Mesh; currentX: number }>>(new Map());
  const lanesGroupRef = useRef<THREE.Group | null>(null);
  const shadowTexRef = useRef<THREE.CanvasTexture | null>(null);

  const webglOk = useMemo(() => hasWebGLSupport(), []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return;

    const ctx = createStudioThreeContext(container, {
      backgroundColor: 0x0f172a,
      fogNear: 20,
      fogFar: 62,
      fov: 44,
      cameraPosition: [0, 6.8, 12.5],
      cameraTarget: [0, 0.8, 0],
      enableOrbit: true,
      minDistance: 6,
      maxDistance: 24,
    });
    ctxRef.current = ctx;

    const shadowTex = createContactShadowTexture();
    shadowTexRef.current = shadowTex;

    // Extended cosmic runway ground (never boxed inside indoor walls)
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.82,
      metalness: 0.12,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ctx.scene.add(ground);

    // Subtle track deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(19, 0.16, 10.5),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.25 })
    );
    deck.position.y = 0.08;
    deck.receiveShadow = true;
    ctx.scene.add(deck);

    // Finish Line Checkered Arch at X = +7.5
    const finishArch = new THREE.Group();
    finishArch.position.set(7.5, 0.16, 0);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.72 });
    const leftPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 3.6, 16), pillarMat);
    leftPillar.position.set(0, 1.8, -4.6);
    leftPillar.castShadow = true;
    const rightPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 3.6, 16), pillarMat);
    rightPillar.position.set(0, 1.8, 4.6);
    rightPillar.castShadow = true;
    const checkerTex = createCheckerTexture(ctx.maxAnisotropy);
    const bannerMat = new THREE.MeshStandardMaterial({
      map: checkerTex,
      roughness: 0.45,
      metalness: 0.1,
    });
    const banner = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 9.6), bannerMat);
    banner.position.set(0, 3.35, 0);
    banner.castShadow = true;

    // Rotating golden finish crest star on top of arch
    const crest = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.35,
        roughness: 0.18,
        metalness: 0.92,
      })
    );
    crest.position.set(0, 4.35, 0);
    finishArch.add(leftPillar, rightPillar, banner, crest);
    ctx.scene.add(finishArch);

    // Finish threshold strip on floor
    const finishFloorStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 9.4),
      new THREE.MeshStandardMaterial({
        map: checkerTex,
        roughness: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    finishFloorStrip.rotation.x = -Math.PI / 2;
    finishFloorStrip.position.set(7.5, 0.18, 0);
    ctx.scene.add(finishFloorStrip);

    // Instanced starfield backdrop (120 stars)
    const starCount = 120;
    const starMesh = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.12, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfde047,
        emissiveIntensity: 0.7,
        roughness: 0.3,
      }),
      starCount
    );
    for (let i = 0; i < starCount; i++) {
      _v3A.set(
        (Math.random() - 0.5) * 44,
        2.5 + Math.random() * 14,
        -8 - Math.random() * 24
      );
      const s = 0.6 + Math.random() * 0.9;
      _v3B.set(s, s, s);
      _quat.setFromEuler(_euler.set(Math.random() * 3, Math.random() * 3, 0));
      _mat4.compose(_v3A, _quat, _v3B);
      starMesh.setMatrixAt(i, _mat4);
    }
    starMesh.instanceMatrix.needsUpdate = true;
    starMesh.computeBoundingSphere();
    ctx.scene.add(starMesh);

    const lanesGroup = new THREE.Group();
    lanesGroupRef.current = lanesGroup;
    ctx.scene.add(lanesGroup);

    const handleControlStart = () => {
      camTransitionRef.current.active = false;
    };
    ctx.controls?.addEventListener('start', handleControlStart);

    ctx.startLoop((delta, elapsed) => {
      crest.rotation.y += delta * 1.4;
      crest.position.y = 4.35 + Math.sin(elapsed * 2.4) * 0.14;

      if (camTransitionRef.current.active && ctx.controls) {
        const k = 1 - Math.exp(-5 * delta);
        ctx.camera.position.lerp(camTransitionRef.current.pos, k);
        ctx.controls.target.lerp(camTransitionRef.current.target, k);
        if (
          ctx.camera.position.distanceTo(camTransitionRef.current.pos) < 0.05 &&
          ctx.controls.target.distanceTo(camTransitionRef.current.target) < 0.05
        ) {
          camTransitionRef.current.active = false;
        }
      }

      const list = racersRef.current;
      const goal = Math.max(1, targetRef.current);
      const spacing = Math.min(1.85, 8.2 / Math.max(1, list.length));
      const startZ = -((list.length - 1) * spacing) / 2;

      list.forEach((r, idx) => {
        const node = rocketNodesRef.current.get(r.id);
        if (!node) return;
        const pct = Math.min(1, Math.max(0, r.score / goal));
        const targetX = -7.2 + pct * 14.7;
        node.currentX = THREE.MathUtils.damp(node.currentX, targetX, 6.5, delta);
        const z = startZ + idx * spacing;
        const hoverY = 0.18 + Math.sin(elapsed * 3.2 + idx * 1.3) * 0.07;
        node.group.position.set(node.currentX, hoverY, z);

        const movingBoost = Math.abs(targetX - node.currentX) > 0.08 ? 1.55 : 1;
        const pulse = (0.85 + Math.sin(elapsed * 18 + idx) * 0.18) * movingBoost;
        node.flame.scale.set(0.95, pulse, 0.95);
      });
    });

    return () => {
      ctx.controls?.removeEventListener('start', handleControlStart);
      rocketNodesRef.current.clear();
      ctx.dispose();
      ctxRef.current = null;
    };
  }, [webglOk]);

  // Sync racer 3D models & lane strips whenever racers array changes
  useEffect(() => {
    const ctx = ctxRef.current;
    const lanesGroup = lanesGroupRef.current;
    const shadowTex = shadowTexRef.current;
    if (!ctx || !lanesGroup || !shadowTex) return;

    // Remove deleted racers
    const activeIds = new Set(racers.map((r) => r.id));
    for (const [id, node] of rocketNodesRef.current.entries()) {
      if (!activeIds.has(id)) {
        ctx.scene.remove(node.group);
        rocketNodesRef.current.delete(id);
      }
    }

    // Add missing racers
    racers.forEach((r) => {
      if (!rocketNodesRef.current.has(r.id)) {
        const { group, flame } = buildCompositeRocketMesh(r.color, shadowTex);
        group.position.set(-7.2, 0.18, 0);
        ctx.scene.add(group);
        rocketNodesRef.current.set(r.id, { group, flame, currentX: -7.2 });
      }
    });

    // Rebuild glowing lane rails
    while (lanesGroup.children.length > 0) {
      const child = lanesGroup.children[0] as THREE.Mesh;
      child.geometry?.dispose();
      (child.material as THREE.Material)?.dispose();
      lanesGroup.remove(child);
    }

    const spacing = Math.min(1.85, 8.2 / Math.max(1, racers.length));
    const startZ = -((racers.length - 1) * spacing) / 2;
    racers.forEach((r, idx) => {
      const lane = new THREE.Mesh(
        new THREE.PlaneGeometry(15.6, Math.max(0.55, spacing * 0.62)),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(r.color),
          emissive: new THREE.Color(r.color),
          emissiveIntensity: 0.22,
          roughness: 0.55,
          transparent: true,
          opacity: 0.35,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      lane.rotation.x = -Math.PI / 2;
      lane.position.set(0.2, 0.17, startZ + idx * spacing);
      lanesGroup.add(lane);
    });
  }, [racers]);

  const applyCameraPreset = (preset: 'overview' | 'finish' | 'top') => {
    setCamPreset(preset);
    if (preset === 'overview') {
      camTransitionRef.current.pos.set(0, 6.8, 12.5);
      camTransitionRef.current.target.set(0, 0.8, 0);
    } else if (preset === 'finish') {
      camTransitionRef.current.pos.set(11.5, 4.2, 7.2);
      camTransitionRef.current.target.set(6.4, 1.4, 0);
    } else {
      camTransitionRef.current.pos.set(0, 15.5, 2.8);
      camTransitionRef.current.target.set(0, 0, 0);
    }
    camTransitionRef.current.active = true;
  };

  if (!webglOk) return <WebGLUnavailableFallback language={language} />;

  return (
    <div className="space-y-3">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            value={newRacerName}
            onChange={(e) => setNewRacerName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newRacerName.trim() && racers.length < 6) {
                setRacers((prev) => [
                  ...prev,
                  {
                    id: String(Date.now()),
                    name: newRacerName.trim(),
                    score: 0,
                    color: TRACK_COLORS[prev.length % TRACK_COLORS.length],
                  },
                ]);
                setNewRacerName('');
              }
            }}
            placeholder={language === 'ar' ? 'أضف فريق أو طالب...' : 'Add team/student...'}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none"
          />
          <button
            type="button"
            onClick={() => {
              if (!newRacerName.trim() || racers.length >= 6) return;
              setRacers((prev) => [
                ...prev,
                {
                  id: String(Date.now()),
                  name: newRacerName.trim(),
                  score: 0,
                  color: TRACK_COLORS[prev.length % TRACK_COLORS.length],
                },
              ]);
              setNewRacerName('');
            }}
            className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span>
            {language === 'ar' ? 'نقاط خط النهاية:' : 'Finish Goal:'}{' '}
            <span className="font-mono-num">{formatNum(raceTarget, numeralMode)}</span>
          </span>
          <input
            type="range"
            min={5}
            max={30}
            value={raceTarget}
            onChange={(e) => setRaceTarget(Number(e.target.value))}
            className="w-24 accent-sky-600"
          />
          <button
            type="button"
            onClick={() => {
              setRacers((prev) => prev.map((x) => ({ ...x, score: 0 })));
              soundEngine.playClick();
            }}
            className="px-2.5 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'إعادة السباق' : 'Restart'}</span>
          </button>
        </div>
      </div>

      {/* Unobstructed 3D Viewport */}
      <div className="relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden border-2 border-slate-700 bg-slate-900 shadow-xl">
        <div ref={mountRef} className="w-full h-full" />

        {/* Solid/rgba Camera Presets Dock at Bottom Center (zero backdrop-blur over WebGL) */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 px-2 py-1 rounded-xl bg-slate-900/90 border border-slate-700 text-[11px] font-bold text-white">
          {(
            [
              { id: 'overview', ar: 'منظور السباق', en: 'Track View' },
              { id: 'finish', ar: 'خط النهاية', en: 'Finish Line' },
              { id: 'top', ar: 'نظرة علوية', en: 'Top View' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyCameraPreset(p.id)}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition-colors ${
                camPreset === p.id ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {language === 'ar' ? p.ar : p.en}
            </button>
          ))}
        </div>
      </div>

      {/* Team Advance Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {racers.map((r) => {
          const reached = r.score >= raceTarget;
          return (
            <div
              key={r.id}
              className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                reached
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-extrabold truncate">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                  <span className="truncate">{r.name}</span>
                </div>
                <div className="text-[11px] font-bold text-slate-500 font-mono-num tabular-nums mt-0.5">
                  {formatNum(r.score, numeralMode)} / {formatNum(raceTarget, numeralMode)}
                  {reached && (language === 'ar' ? ' · 🏆 بطل القمة!' : ' · 🏆 Champion!')}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 font-mono-num">
                <button
                  type="button"
                  onClick={() =>
                    setRacers((prev) =>
                      prev.map((x) => (x.id === r.id ? { ...x, score: Math.max(0, x.score - 1) } : x))
                    )
                  }
                  className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                >
                  -1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStar();
                    onAwardPoints?.(5, true, `🚀 ${r.name} +5`);
                    const nextScore = Math.min(raceTarget, r.score + 1);
                    setRacers((prev) =>
                      prev.map((x) =>
                        x.id === r.id ? { ...x, score: Math.min(raceTarget, x.score + 1) } : x
                      )
                    );
                    if (nextScore === raceTarget && r.score < raceTarget) {
                      onCelebrate();
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold active:scale-95"
                >
                  +1 🚀
                </button>
                {racers.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setRacers((prev) => prev.filter((x) => x.id !== r.id))}
                    className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {questions && questions.length > 0 && (
        <QuestionChallengeCard
          language={language}
          questions={questions}
          compact
          defaultEnabled={false}
          actionLabelAr={`أجب صح لتقدم «${racers[0]?.name || 'الفريق الأول'}» صاروخاً للأمام!`}
          actionLabelEn={`Answer right to boost "${racers[0]?.name || 'Team 1'}" forward!`}
          onSuccess={() => {
            const first = racers[0];
            if (!first) return;
            const nextScore = Math.min(raceTarget, first.score + 1);
            setRacers((prev) =>
              prev.map((x) =>
                x.id === first.id ? { ...x, score: Math.min(raceTarget, x.score + 1) } : x
              )
            );
            if (nextScore === raceTarget && first.score < raceTarget) {
              onCelebrate();
            }
          }}
          onOpenQuestionManager={onOpenQuestionManager}
        />
      )}
    </div>
  );
};

// ============================================================================
// 2. 3D LUCKY DICE & BRAIN-BREAK CHALLENGE (نرد التحدي وكسر الروتين 3D)
// ============================================================================

const DICE_CLASSROOM_ACTIVITIES = [
  { ar: '⭐ نجمة مجانية جماعية! +١٠ نقاط لكل الفصل!', en: '⭐ Class Bonus Star! +10 pts for everyone!' },
  { ar: '🦘 قفزة الأبطال! اقفز مع العد من ١ إلى ١٠!', en: '🦘 Jump & Count together from 1 to 10!' },
  { ar: '🔤 اذكر ٣ كلمات تبدأ بأول حرف من اسمك!', en: '🔤 Name 3 words starting with your first letter!' },
  { ar: '👏 تصفيق إيقاعي سريع: ١-٢ · ١-٢-٣!', en: '👏 Rhythm clap together: 1-2 · 1-2-3!' },
  { ar: '🧮 تحدي ذهني: اضرب رقم النرد × ٢ بسرعة!', en: '🧮 Quick Math: Multiply the dice roll × 2!' },
  { ar: '🦁 قلّد صوت حيوان واجعل زملاءك يخمنونه!', en: '🦁 Imitate an animal sound for the class to guess!' },
  { ar: '🎨 أشر بسرعة إلى شيء في الغرفة لونه أزرق!', en: '🎨 Point quickly to something blue in the room!' },
  { ar: '🧘 استراحة تنفس: خذ نفساً عميقاً ٣ مرات!', en: '🧘 Breathing Break: 3 slow deep breaths!' },
  { ar: '✏️ اكتب كلمة جميلة على السبورة في ٥ ثوانٍ!', en: '✏️ Write a nice word on the board in 5 seconds!' },
  { ar: '🤝 قدّم كلمة تشجيع جميلة لزميلك بجانبك!', en: '🤝 Give an encouraging compliment to a classmate!' },
  { ar: '🕺 حرك يديك فوق رأسك مثل موج البحر ٥ ثوانٍ!', en: '🕺 Wave hands like ocean waves for 5 seconds!' },
  { ar: '🏆 تحدي العبقري: أجب عن سؤال المعلمة واربح ضعف النقاط!', en: '🏆 Genius Dare: Answer teacher question for 2x pts!' },
];

function targetEulerForDieValue(value: number): [number, number, number] {
  // BoxGeometry face materials: [+X:3, -X:4, +Y:1, -Y:6, +Z:2, -Z:5]
  switch (value) {
    case 1:
      return [0, 0, 0];
    case 2:
      return [-Math.PI / 2, 0, 0];
    case 3:
      return [0, 0, Math.PI / 2];
    case 4:
      return [0, 0, -Math.PI / 2];
    case 5:
      return [Math.PI / 2, 0, 0];
    case 6:
    default:
      return [Math.PI, 0, 0];
  }
}

interface Dice3DGameProps {
  language: Language;
  numeralMode: NumeralMode;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  questions?: CustomGameQuestion[];
  onOpenQuestionManager?: () => void;
}

export const Dice3DGame: React.FC<Dice3DGameProps> = ({
  language,
  numeralMode,
  onCelebrate,
  onAwardPoints,
  questions,
  onOpenQuestionManager,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [diceCount, setDiceCount] = useState<1 | 2>(2);
  const [mode, setMode] = useState<'break' | 'math'>('break');
  const [rolling, setRolling] = useState(false);
  const [values, setValues] = useState<[number, number]>([4, 3]);
  const [mathRevealed, setMathRevealed] = useState(false);

  const webglOk = useMemo(() => hasWebGLSupport(), []);

  const diceStateRef = useRef<{
    active: boolean;
    t: number;
    duration: number;
    targets: [number, number];
    spins: Array<{ rx: number; ry: number; rz: number }>;
    die1: THREE.Group | null;
    die2: THREE.Group | null;
    shadow1: THREE.Mesh | null;
    shadow2: THREE.Mesh | null;
    count: 1 | 2;
  }>({
    active: false,
    t: 0,
    duration: 1.05,
    targets: [4, 3],
    spins: [
      { rx: Math.PI * 4, ry: Math.PI * 3, rz: Math.PI * 2 },
      { rx: -Math.PI * 4, ry: Math.PI * 2, rz: Math.PI * 3 },
    ],
    die1: null,
    die2: null,
    shadow1: null,
    shadow2: null,
    count: 2,
  });
  diceStateRef.current.count = diceCount;

  const triggerRollRef = useRef<() => void>(() => {});

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return;

    const ctx = createStudioThreeContext(container, {
      backgroundColor: 0x0f172a,
      fogNear: 14,
      fogFar: 42,
      fov: 40,
      cameraPosition: [0, 6.2, 7.6],
      cameraTarget: [0, 0.4, 0],
      enableOrbit: true,
      minDistance: 4.5,
      maxDistance: 14,
    });

    const shadowTex = createContactShadowTexture();

    // Grounded Tabletop Felt Tray (Composite 7-part Arena)
    const tray = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.52, metalness: 0.12 });
    const feltMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.92, metalness: 0.02 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.88 });

    const tablePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
    );
    tablePlane.rotation.x = -Math.PI / 2;
    tablePlane.receiveShadow = true;
    ctx.scene.add(tablePlane);

    const feltBase = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.2, 5.2), feltMat);
    feltBase.position.y = 0.1;
    feltBase.receiveShadow = true;
    tray.add(feltBase);

    const railConfigs: Array<[number, number, number, number, number]> = [
      [8.1, 0.55, 0.35, 0, -2.72],
      [8.1, 0.55, 0.35, 0, 2.72],
      [0.35, 0.55, 5.2, -3.92, 0],
      [0.35, 0.55, 5.2, 3.92, 0],
    ];
    for (const [w, h, d, x, z] of railConfigs) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodMat);
      rail.position.set(x, 0.275, z);
      rail.castShadow = true;
      rail.receiveShadow = true;
      tray.add(rail);
    }
    const corners: Array<[number, number]> = [
      [-3.95, -2.75],
      [3.95, -2.75],
      [-3.95, 2.75],
      [3.95, 2.75],
    ];
    for (const [cx, cz] of corners) {
      const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.58, 12), brassMat);
      bracket.position.set(cx, 0.29, cz);
      tray.add(bracket);
    }
    ctx.scene.add(tray);

    const buildDie = (bgHex: string, pipHex: string): THREE.Group => {
      const dieGroup = new THREE.Group();
      // Face values: [+X:3, -X:4, +Y:1, -Y:6, +Z:2, -Z:5]
      const faceValues = [3, 4, 1, 6, 2, 5];
      const faceMats = faceValues.map(
        (val) =>
          new THREE.MeshStandardMaterial({
            map: createDieFaceTexture(val, bgHex, pipHex, ctx.maxAnisotropy),
            roughness: 0.26,
            metalness: 0.08,
          })
      );
      const cube = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 1.18), faceMats);
      cube.castShadow = true;
      dieGroup.add(cube);

      // Subtle bevel rim highlight sphere inside cube corners (rounded edge silhouette)
      const coreTrim = new THREE.Mesh(
        new THREE.SphereGeometry(0.76, 16, 16),
        new THREE.MeshStandardMaterial({ color: bgHex, roughness: 0.22, metalness: 0.12 })
      );
      dieGroup.add(coreTrim);
      return dieGroup;
    };

    const die1 = buildDie('#FFFBEB', '#0F172A');
    const die2 = buildDie('#EFF6FF', '#1D4ED8');
    die1.position.set(-1.3, 0.8, 0);
    die2.position.set(1.3, 0.8, 0);
    ctx.scene.add(die1, die2);

    const shadow1 = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.45, depthWrite: false })
    );
    shadow1.rotation.x = -Math.PI / 2;
    shadow1.position.set(-1.3, 0.215, 0);

    const shadow2 = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.45, depthWrite: false })
    );
    shadow2.rotation.x = -Math.PI / 2;
    shadow2.position.set(1.3, 0.215, 0);
    ctx.scene.add(shadow1, shadow2);

    diceStateRef.current.die1 = die1;
    diceStateRef.current.die2 = die2;
    diceStateRef.current.shadow1 = shadow1;
    diceStateRef.current.shadow2 = shadow2;

    const [e1x, e1y, e1z] = targetEulerForDieValue(4);
    const [e2x, e2y, e2z] = targetEulerForDieValue(3);
    die1.rotation.set(e1x, e1y, e1z);
    die2.rotation.set(e2x, e2y, e2z);

    // Click directly on 3D tray/dice to roll
    let downX = 0;
    let downY = 0;
    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };
    const onPointerUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) < 8) {
        triggerRollRef.current();
      }
    };
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);
    ctx.renderer.domElement.addEventListener('pointerup', onPointerUp);

    ctx.startLoop((delta) => {
      const ds = diceStateRef.current;
      const single = ds.count === 1;
      die2.visible = !single;
      shadow2.visible = !single;

      const x1Target = single ? 0 : -1.35;
      die1.position.x = THREE.MathUtils.damp(die1.position.x, x1Target, 10, delta);
      shadow1.position.x = die1.position.x;

      if (ds.active) {
        ds.t += delta;
        const u = Math.min(1, ds.t / ds.duration);
        const easeOut = 1 - Math.pow(1 - u, 3);
        const bounce = Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) * 2.45;
        const yPos = 0.8 + bounce;
        die1.position.y = yPos;
        die2.position.y = yPos + Math.abs(Math.sin(u * Math.PI * 2.5 + 0.4)) * (1 - u) * 0.45;

        const sScale1 = Math.max(0.55, 1 - (yPos - 0.8) * 0.16);
        shadow1.scale.set(sScale1, sScale1, 1);
        const sScale2 = Math.max(0.55, 1 - (die2.position.y - 0.8) * 0.16);
        shadow2.scale.set(sScale2, sScale2, 1);

        const [tx1, ty1, tz1] = targetEulerForDieValue(ds.targets[0]);
        const [tx2, ty2, tz2] = targetEulerForDieValue(ds.targets[1]);
        const rem = 1 - easeOut;
        die1.rotation.set(
          tx1 + ds.spins[0].rx * rem,
          ty1 + ds.spins[0].ry * rem,
          tz1 + ds.spins[0].rz * rem
        );
        die2.rotation.set(
          tx2 + ds.spins[1].rx * rem,
          ty2 + ds.spins[1].ry * rem,
          tz2 + ds.spins[1].rz * rem
        );

        if (u >= 1) {
          ds.active = false;
          die1.position.y = 0.8;
          die2.position.y = 0.8;
          die1.rotation.set(tx1, ty1, tz1);
          die2.rotation.set(tx2, ty2, tz2);
          setRolling(false);
          setValues([ds.targets[0], ds.targets[1]]);
          soundEngine.playCheck();
        }
      }
    });

    return () => {
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      ctx.renderer.domElement.removeEventListener('pointerup', onPointerUp);
      ctx.dispose();
    };
  }, [webglOk]);

  const rollDice = () => {
    if (diceStateRef.current.active) return;
    soundEngine.playWheelTick();
    setRolling(true);
    setMathRevealed(false);
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const ds = diceStateRef.current;
    ds.targets = [d1, d2];
    ds.spins = [
      {
        rx: (2 + Math.floor(Math.random() * 3)) * Math.PI * 2,
        ry: (1 + Math.floor(Math.random() * 3)) * Math.PI * 2,
        rz: (1 + Math.floor(Math.random() * 2)) * Math.PI * 2,
      },
      {
        rx: -(2 + Math.floor(Math.random() * 3)) * Math.PI * 2,
        ry: (2 + Math.floor(Math.random() * 2)) * Math.PI * 2,
        rz: -(1 + Math.floor(Math.random() * 3)) * Math.PI * 2,
      },
    ];
    ds.t = 0;
    ds.active = true;
  };
  triggerRollRef.current = rollDice;

  const total = diceCount === 1 ? values[0] : values[0] + values[1];
  const activity = DICE_CLASSROOM_ACTIVITIES[(total - 1) % DICE_CLASSROOM_ACTIVITIES.length];

  if (!webglOk) return <WebGLUnavailableFallback language={language} />;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setDiceCount(1)}
            className={`px-3 py-1.5 rounded-xl border ${
              diceCount === 1
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
            }`}
          >
            {language === 'ar' ? 'نرد واحد (١)' : '1 Die'}
          </button>
          <button
            type="button"
            onClick={() => setDiceCount(2)}
            className={`px-3 py-1.5 rounded-xl border ${
              diceCount === 2
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
            }`}
          >
            {language === 'ar' ? 'نردان (٢)' : '2 Dice'}
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('break')}
            className={`px-3 py-1.5 rounded-xl border ${
              mode === 'break'
                ? 'bg-emerald-600 text-white border-emerald-700'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
            }`}
          >
            {language === 'ar' ? '🎉 نشاط كسر الروتين' : '🎉 Brain Break'}
          </button>
          <button
            type="button"
            onClick={() => setMode('math')}
            className={`px-3 py-1.5 rounded-xl border ${
              mode === 'math'
                ? 'bg-violet-600 text-white border-violet-700'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
            }`}
          >
            {language === 'ar' ? '🧮 تحدي حسابي' : '🧮 Math Roll'}
          </button>
        </div>
      </div>

      {/* 3D Stage */}
      <div className="relative w-full h-60 sm:h-72 rounded-2xl overflow-hidden border-2 border-emerald-700/60 bg-slate-900 shadow-xl">
        <div ref={mountRef} className="w-full h-full cursor-pointer" />
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-xl bg-slate-900/90 border border-slate-700 text-xs font-extrabold text-amber-300 whitespace-nowrap">
          {rolling
            ? language === 'ar'
              ? '🎲 جاري رمي النرد...'
              : '🎲 Rolling 3D Dice...'
            : diceCount === 1
            ? `${language === 'ar' ? 'الرقم:' : 'Rolled:'} ${formatNum(values[0], numeralMode)}`
            : `${formatNum(values[0], numeralMode)} + ${formatNum(values[1], numeralMode)} = ${formatNum(total, numeralMode)}`}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <button
          type="button"
          disabled={rolling}
          onClick={rollDice}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 disabled:opacity-50 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md active:scale-95 shrink-0"
        >
          <Dices className="w-4 h-4" />
          <span>{language === 'ar' ? 'ارمِ النرد 3D!' : 'Roll 3D Dice!'}</span>
        </button>

        {mode === 'break' ? (
          <div className="flex-1 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-200">
              {language === 'ar' ? activity.ar : activity.en}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playStar();
                onCelebrate();
                onAwardPoints?.(10, true, language === 'ar' ? '🎲 أتمّ نشاط النرد 3D (+١٠)' : '🎲 Dice Dare Done (+10)');
              }}
              className="px-2.5 py-1 rounded-lg bg-amber-500 text-white text-xs font-extrabold shrink-0"
            >
              +10 ⭐
            </button>
          </div>
        ) : (
          <div className="flex-1 p-3 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-300 dark:border-violet-800 flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-violet-900 dark:text-violet-200 font-mono-num">
              {diceCount === 2
                ? `${language === 'ar' ? 'احسب الضرب:' : 'Multiply:'} ${formatNum(values[0], numeralMode)} × ${formatNum(values[1], numeralMode)} = ${mathRevealed ? formatNum(values[0] * values[1], numeralMode) : '؟'}`
                : `${language === 'ar' ? 'احسب الضعف:' : 'Double:'} ${formatNum(values[0], numeralMode)} × ٢ = ${mathRevealed ? formatNum(values[0] * 2, numeralMode) : '؟'}`}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMathRevealed(true);
                  soundEngine.playCheck();
                }}
                className="px-2.5 py-1 rounded-lg bg-violet-600 text-white text-xs font-bold"
              >
                {language === 'ar' ? 'اكشف الحل' : 'Reveal'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playStar();
                  onCelebrate();
                  onAwardPoints?.(10, true, language === 'ar' ? '🧮 حل تحدي النرد 3D (+١٠)' : '🧮 Dice Math Solved (+10)');
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold"
              >
                +10 ✓
              </button>
            </div>
          </div>
        )}
      </div>

      {questions && questions.length > 0 && (
        <QuestionChallengeCard
          language={language}
          questions={questions}
          compact
          defaultEnabled={false}
          actionLabelAr="أجب صح لرمي النرد ثلاثي الأبعاد وكسب نقاط مضاعفة!"
          actionLabelEn="Answer right to roll the 3D dice!"
          onSuccess={rollDice}
          onOpenQuestionManager={onOpenQuestionManager}
        />
      )}
    </div>
  );
};

// ============================================================================
// 3. 3D MYSTERY TREASURE CHESTS (صناديق الكنز 3D)
// ============================================================================

interface TreasureRewardItem {
  labelAr: string;
  labelEn: string;
  points: number;
  gemColor: number;
}

const CHEST_REWARDS: TreasureRewardItem[] = [
  { labelAr: '💎 ماسة العبقري (+٣٠ نقطة!)', labelEn: '💎 Genius Diamond (+30 pts!)', points: 30, gemColor: 0x38bdf8 },
  { labelAr: '👑 تاج التميز (+٥٠ نقطة!)', labelEn: '👑 Excellence Crown (+50 pts!)', points: 50, gemColor: 0xfacc15 },
  { labelAr: '🌟 نجمة ذهبية (+٢٠ نقطة!)', labelEn: '🌟 Golden Star (+20 pts!)', points: 20, gemColor: 0xfb923c },
  { labelAr: '🍀 زمردة الحظ (+٢٥ نقطة!)', labelEn: '🍀 Lucky Emerald (+25 pts!)', points: 25, gemColor: 0x10b981 },
  { labelAr: '🔮 جوهرة السعادة (+١٥ نقطة!)', labelEn: '🔮 Joy Sapphire (+15 pts!)', points: 15, gemColor: 0xa855f7 },
  { labelAr: '❤️ ياقوتة البطل (+٤٠ نقطة!)', labelEn: '❤️ Hero Ruby (+40 pts!)', points: 40, gemColor: 0xf43f5e },
];

interface Treasure3DGameProps {
  language: Language;
  numeralMode: NumeralMode;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  questions?: CustomGameQuestion[];
  onOpenQuestionManager?: () => void;
}

export const Treasure3DGame: React.FC<Treasure3DGameProps> = ({
  language,
  numeralMode,
  onCelebrate,
  onAwardPoints,
  questions,
  onOpenQuestionManager,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const webglOk = useMemo(() => hasWebGLSupport(), []);
  const [rewards, setRewards] = useState<TreasureRewardItem[]>(() => [...CHEST_REWARDS].sort(() => Math.random() - 0.5));
  const [openedFlags, setOpenedFlags] = useState<boolean[]>([false, false, false, false, false, false]);
  const [lastPickedIdx, setLastPickedIdx] = useState<number | null>(null);

  const openedRef = useRef(openedFlags);
  openedRef.current = openedFlags;
  const openChestFnRef = useRef<(idx: number) => void>(() => {});

  const chestNodesRef = useRef<
    Array<{
      root: THREE.Group;
      lidPivot: THREE.Group;
      gem: THREE.Mesh;
      hitProxy: THREE.Mesh;
      lidAngle: number;
      gemY: number;
      hoverAmt: number;
    }>
  >([]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return;

    const ctx = createStudioThreeContext(container, {
      backgroundColor: 0x1e1b4b,
      fogNear: 15,
      fogFar: 44,
      fov: 42,
      cameraPosition: [0, 5.2, 9.6],
      cameraTarget: [0, 0.7, 0],
      enableOrbit: false,
    });

    const shadowTex = createContactShadowTexture();

    // Extended warm sand / stage ground
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 70),
      new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.85, metalness: 0.08 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    ctx.scene.add(floor);

    const stageDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(6.8, 7.2, 0.28, 36),
      new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.55, metalness: 0.2 })
    );
    stageDisc.position.y = 0.14;
    stageDisc.receiveShadow = true;
    ctx.scene.add(stageDisc);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.58, metalness: 0.1 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.9 });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.88 });

    const nodes: typeof chestNodesRef.current = [];
    const hitProxies: THREE.Object3D[] = [];

    const positions: Array<[number, number]> = [
      [-3.3, -1.35],
      [0, -1.65],
      [3.3, -1.35],
      [-3.3, 1.55],
      [0, 1.75],
      [3.3, 1.55],
    ];

    positions.forEach(([px, pz], idx) => {
      const root = new THREE.Group();
      root.position.set(px, 0.28, pz);

      // Base box
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.78, 1.08), woodMat);
      base.position.y = 0.39;
      base.castShadow = true;
      base.receiveShadow = true;
      root.add(base);

      // Gold side straps
      for (const sx of [-0.55, 0, 0.55]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 1.12), goldMat);
        strap.position.set(sx, 0.39, 0);
        root.add(strap);
      }

      // Velvet interior liner
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 0.94), velvetMat);
      cushion.position.y = 0.74;
      root.add(cushion);

      // Front gold clasp plate
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.08), goldMat);
      clasp.position.set(0, 0.68, 0.56);
      root.add(clasp);

      // Articulated Lid Pivot at back top edge
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.78, -0.54);
      const lidBox = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.36, 1.08), woodMat);
      lidBox.position.set(0, 0.18, 0.54);
      lidBox.castShadow = true;
      const lidArch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.54, 0.54, 1.52, 16, 1, false, 0, Math.PI),
        woodMat
      );
      lidArch.rotation.z = Math.PI / 2;
      lidArch.position.set(0, 0.36, 0.54);
      lidArch.castShadow = true;
      const lidGoldBand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 1.12), goldMat);
      lidGoldBand.position.set(0, 0.32, 0.54);
      lidPivot.add(lidBox, lidArch, lidGoldBand);
      root.add(lidPivot);

      // Number medallion badge on front
      const badgeTex = createBadgeTexture(
        formatNum(idx + 1, numeralMode),
        '#F59E0B',
        '#FFFFFF',
        ctx.maxAnisotropy
      );
      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(0.28, 20),
        new THREE.MeshBasicMaterial({ map: badgeTex })
      );
      badge.position.set(0, 0.38, 0.565);
      root.add(badge);

      // Floating 3D Faceted Gem inside
      const reward = rewards[idx] || CHEST_REWARDS[idx];
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.36, 0),
        new THREE.MeshStandardMaterial({
          color: reward.gemColor,
          emissive: reward.gemColor,
          emissiveIntensity: 0.45,
          roughness: 0.12,
          metalness: 0.75,
        })
      );
      gem.position.set(0, 0.5, 0);
      gem.visible = false;
      root.add(gem);

      // Contact shadow
      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 1.65),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.48, depthWrite: false })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.015;
      root.add(sh);

      // Invisible simplified raycast proxy box
      const hitProxy = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.45, 1.35),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitProxy.position.y = 0.65;
      hitProxy.userData.chestIndex = idx;
      root.add(hitProxy);
      hitProxies.push(hitProxy);

      ctx.scene.add(root);
      nodes.push({ root, lidPivot, gem, hitProxy, lidAngle: 0, gemY: 0.5, hoverAmt: 0 });
    });

    chestNodesRef.current = nodes;

    const raycaster = new THREE.Raycaster();
    let hoveredIdx = -1;
    let lastMoveCheck = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      _v2.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _v2.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_v2, ctx.camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      return hits.length > 0 ? Number(hits[0].object.userData.chestIndex) : -1;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 45) return;
      lastMoveCheck = now;
      hoveredIdx = updatePointer(ev);
      ctx.renderer.domElement.style.cursor = hoveredIdx >= 0 ? 'pointer' : 'default';
    };

    const onPointerDown = (ev: PointerEvent) => {
      const hitIdx = updatePointer(ev);
      if (hitIdx >= 0) {
        openChestFnRef.current(hitIdx);
      }
    };

    ctx.renderer.domElement.addEventListener('pointermove', onPointerMove);
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);

    ctx.startLoop((delta, elapsed) => {
      nodes.forEach((node, idx) => {
        const isOpened = openedRef.current[idx];
        const targetLid = isOpened ? -1.42 : hoveredIdx === idx ? -0.14 : 0;
        node.lidAngle = THREE.MathUtils.damp(node.lidAngle, targetLid, 8, delta);
        node.lidPivot.rotation.x = node.lidAngle;

        const targetHover = !isOpened && hoveredIdx === idx ? 0.14 : 0;
        node.hoverAmt = THREE.MathUtils.damp(node.hoverAmt, targetHover, 10, delta);
        node.root.position.y = 0.28 + node.hoverAmt;

        node.gem.visible = isOpened || node.lidAngle < -0.25;
        if (node.gem.visible) {
          const targetGemY = isOpened ? 1.48 + Math.sin(elapsed * 3.2 + idx) * 0.1 : 0.6;
          node.gemY = THREE.MathUtils.damp(node.gemY, targetGemY, 7, delta);
          node.gem.position.y = node.gemY;
          node.gem.rotation.y += delta * 2.1;
        }
      });
    });

    return () => {
      ctx.renderer.domElement.removeEventListener('pointermove', onPointerMove);
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      chestNodesRef.current = [];
      ctx.dispose();
    };
  }, [webglOk, numeralMode, rewards]);

  const handleOpenChest = (idx: number) => {
    if (openedFlags[idx]) return;
    const reward = rewards[idx];
    setOpenedFlags((prev) => prev.map((v, i) => (i === idx ? true : v)));
    setLastPickedIdx(idx);
    soundEngine.playStar();
    onCelebrate();
    onAwardPoints?.(
      reward.points,
      true,
      language === 'ar' ? reward.labelAr : reward.labelEn
    );
  };
  openChestFnRef.current = handleOpenChest;

  const shuffleChests = () => {
    setRewards([...CHEST_REWARDS].sort(() => Math.random() - 0.5));
    setOpenedFlags([false, false, false, false, false, false]);
    setLastPickedIdx(null);
    soundEngine.playClick();
  };

  if (!webglOk) return <WebGLUnavailableFallback language={language} />;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
          <Gem className="w-4 h-4 text-amber-500" />
          <span>
            {language === 'ar'
              ? 'اضغط على أي صندوق كنز 3D لفتحه وكشف الجائزة!'
              : 'Click any 3D Treasure Chest to open your prize!'}
          </span>
        </h3>
        <button
          type="button"
          onClick={shuffleChests}
          className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'إغلاق وخلط الكنوز' : 'Shuffle Chests'}</span>
        </button>
      </div>

      <div className="relative w-full h-64 sm:h-76 rounded-2xl overflow-hidden border-2 border-indigo-700/60 bg-indigo-950 shadow-xl">
        <div ref={mountRef} className="w-full h-full" />
        {lastPickedIdx !== null && rewards[lastPickedIdx] && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-10 px-4 py-1.5 rounded-xl bg-slate-900/90 border border-amber-400 text-xs sm:text-sm font-black text-amber-300 whitespace-nowrap">
            {language === 'ar' ? rewards[lastPickedIdx].labelAr : rewards[lastPickedIdx].labelEn}
          </div>
        )}
      </div>

      {/* Quick Accessible Numbered Tap Buttons */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {rewards.map((rw, idx) => {
          const isOpen = openedFlags[idx];
          return (
            <button
              key={idx}
              type="button"
              disabled={isOpen}
              onClick={() => handleOpenChest(idx)}
              className={`py-2 px-2 rounded-xl border text-xs font-extrabold transition-all ${
                isOpen
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-800 dark:text-amber-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-amber-400 active:scale-95'
              }`}
            >
              {isOpen
                ? `+${formatNum(rw.points, numeralMode)} ⭐`
                : `${language === 'ar' ? 'صندوق' : 'Chest'} ${formatNum(idx + 1, numeralMode)}`}
            </button>
          );
        })}
      </div>

      {questions && questions.length > 0 && (
        <QuestionChallengeCard
          language={language}
          questions={questions}
          compact
          defaultEnabled={false}
          actionLabelAr="أجب صح لفتح صندوق كنز مغلق تلقائياً!"
          actionLabelEn="Answer right to unlock the next treasure chest!"
          onSuccess={() => {
            const nextClosed = openedFlags.findIndex((opened) => !opened);
            if (nextClosed >= 0) handleOpenChest(nextClosed);
          }}
          onOpenQuestionManager={onOpenQuestionManager}
        />
      )}
    </div>
  );
};

// ============================================================================
// 4. 3D BALLOON & ANSWER POP ARENA (تصويب البالونات والأهداف 3D)
// ============================================================================

interface PopPrompt {
  promptAr: string;
  promptEn: string;
  choices: string[];
  answer: string;
}

function generatePopPrompt(customQuestions?: CustomGameQuestion[]): PopPrompt {
  const customPrompts: PopPrompt[] = (customQuestions || [])
    .filter((q) => q.options.length >= 2 && q.options.length <= 5)
    .map((q) => {
      const padded = [...q.options];
      while (padded.length < 5) padded.push(`★${padded.length + 1}`);
      return {
        promptAr: q.qAr,
        promptEn: q.qEn,
        choices: padded.slice(0, 5),
        answer: q.options[q.answerIdx] ?? q.options[0],
      };
    });
  const bank: PopPrompt[] = [
    ...customPrompts,
    { promptAr: 'كم ناتج: ٦ × ٧ ؟', promptEn: '6 × 7 = ?', choices: ['36', '42', '48', '35', '49'], answer: '42' },
    { promptAr: 'ما جمع كلمة «كتاب»؟', promptEn: 'Plural of «كتاب»?', choices: ['كتب', 'كاتب', 'مكتبة', 'كتابة', 'مكتب'], answer: 'كتب' },
    { promptAr: 'مضاد كلمة "Hot":', promptEn: 'Opposite of "Hot":', choices: ['Warm', 'Cold', 'Big', 'Fast', 'Tall'], answer: 'Cold' },
    { promptAr: 'كم ناتج: ٤٥ ÷ ٥ ؟', promptEn: '45 ÷ 5 = ?', choices: ['7', '8', '9', '10', '6'], answer: '9' },
    { promptAr: 'الكوكب الأقرب للشمس:', promptEn: 'Closest planet to Sun:', choices: ['عطارد', 'المريخ', 'زحل', 'نبتون', 'أورانوس'], answer: 'عطارد' },
    { promptAr: 'كم ناتج: ٨ × ٩ ؟', promptEn: '8 × 9 = ?', choices: ['64', '72', '81', '63', '56'], answer: '72' },
    { promptAr: 'أداة الاستفهام للسؤال عن المكان:', promptEn: 'Question word for Place:', choices: ['متى', 'أين', 'كم', 'لماذا', 'كيف'], answer: 'أين' },
  ];
  return bank[Math.floor(Math.random() * bank.length)];
}

interface Pop3DGameProps {
  language: Language;
  numeralMode: NumeralMode;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  questions?: CustomGameQuestion[];
  onOpenQuestionManager?: () => void;
}

export const Pop3DGame: React.FC<Pop3DGameProps> = ({
  language,
  numeralMode,
  onCelebrate,
  onAwardPoints,
  questions,
  onOpenQuestionManager,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const webglOk = useMemo(() => hasWebGLSupport(), []);
  const [popMode, setPopMode] = useState<'quiz' | 'arcade'>('quiz');
  const [quizPrompt, setQuizPrompt] = useState<PopPrompt>(() => generatePopPrompt(questions));
  const [arcadeActive, setArcadeActive] = useState(false);
  const [arcadeTime, setArcadeTime] = useState(25);
  const [arcadeScore, setArcadeScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const balloonNodesRef = useRef<
    Array<{
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      badgeMat: THREE.MeshBasicMaterial;
      sphereMat: THREE.MeshStandardMaterial;
      baseX: number;
      baseY: number;
      baseZ: number;
      phase: number;
      value: string;
      isBomb: boolean;
      points: number;
      popped: boolean;
      respawnTimer: number;
    }>
  >([]);

  const popHandlerRef = useRef<(idx: number) => void>(() => {});
  const ctxRef = useRef<StudioThreeContext | null>(null);

  useEffect(() => {
    if (!arcadeActive) return;
    if (arcadeTime <= 0) {
      setArcadeActive(false);
      soundEngine.playCelebration();
      onCelebrate();
      return;
    }
    const id = window.setTimeout(() => setArcadeTime((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [arcadeActive, arcadeTime, onCelebrate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return;

    const ctx = createStudioThreeContext(container, {
      backgroundColor: 0x0c4a6e,
      fogNear: 14,
      fogFar: 42,
      fov: 45,
      cameraPosition: [0, 2.4, 9.8],
      cameraTarget: [0, 1.8, 0],
      enableOrbit: false,
    });
    ctxRef.current = ctx;

    // Grounded sky cloud meadow floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 70),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    ctx.scene.add(floor);

    const nodes: typeof balloonNodesRef.current = [];
    const hitMeshes: THREE.Object3D[] = [];
    const xSlots = [-3.6, -1.8, 0, 1.8, 3.6];
    const palette = ['#F43F5E', '#F59E0B', '#10B981', '#8B5CF6', '#0EA5E9'];

    for (let i = 0; i < 5; i++) {
      const group = new THREE.Group();
      const sphereMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(palette[i]),
        roughness: 0.22,
        metalness: 0.12,
      });
      // 1. Balloon body
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.68, 22, 18), sphereMat);
      sphere.scale.set(1, 1.15, 1);
      sphere.castShadow = true;
      group.add(sphere);

      // 2. Tied neck knot
      const knot = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.2, 12), sphereMat);
      knot.position.y = -0.82;
      group.add(knot);

      // 3. String tail
      const stringMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 1.25, 6),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
      );
      stringMesh.position.y = -1.48;
      group.add(stringMesh);

      // 4. Crisp front badge displaying answer / points
      const badgeMat = new THREE.MeshBasicMaterial({
        map: createBadgeTexture(String(i + 1), palette[i], '#FFFFFF', ctx.maxAnisotropy),
      });
      const badge = new THREE.Mesh(new THREE.CircleGeometry(0.42, 22), badgeMat);
      badge.position.set(0, 0.04, 0.69);
      group.add(badge);

      // Hit proxy
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.84, 12, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData.balloonIdx = i;
      group.add(hitMesh);
      hitMeshes.push(hitMesh);

      const baseY = 1.9 + (i % 2) * 0.65;
      group.position.set(xSlots[i], baseY, (i % 2 === 0 ? 0.3 : -0.4));
      ctx.scene.add(group);

      nodes.push({
        group,
        hitMesh,
        badgeMat,
        sphereMat,
        baseX: xSlots[i],
        baseY,
        baseZ: i % 2 === 0 ? 0.3 : -0.4,
        phase: i * 1.1,
        value: '',
        isBomb: false,
        points: 10,
        popped: false,
        respawnTimer: 0,
      });
    }
    balloonNodesRef.current = nodes;

    // Burst shard pool (16 small flying confetti cubes)
    const shards: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number }> = [];
    const shardGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(
        shardGeo,
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
      );
      m.visible = false;
      ctx.scene.add(m);
      shards.push({ mesh: m, vel: new THREE.Vector3(), life: 0 });
    }

    const raycaster = new THREE.Raycaster();
    const onPointerDown = (ev: PointerEvent) => {
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      _v2.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _v2.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_v2, ctx.camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const bIdx = Number(hits[0].object.userData.balloonIdx);
        const node = nodes[bIdx];
        if (node && !node.popped) {
          // Spawn bursts at balloon position
          shards.forEach((s, si) => {
            s.mesh.position.copy(node.group.position);
            s.mesh.visible = true;
            (s.mesh.material as THREE.MeshStandardMaterial).color.copy(node.sphereMat.color);
            const ang = (si / shards.length) * Math.PI * 2;
            s.vel.set(Math.cos(ang) * 3.5, 2.2 + Math.random() * 2.5, Math.sin(ang) * 2.5);
            s.life = 0.65;
          });
          popHandlerRef.current(bIdx);
        }
      }
    };
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);

    ctx.startLoop((delta, elapsed) => {
      nodes.forEach((node) => {
        if (node.popped) {
          node.group.visible = false;
          if (node.respawnTimer > 0) {
            node.respawnTimer -= delta;
            if (node.respawnTimer <= 0) {
              node.popped = false;
              node.group.visible = true;
            }
          }
          return;
        }
        node.group.visible = true;
        node.group.position.x = node.baseX + Math.sin(elapsed * 1.4 + node.phase) * 0.22;
        node.group.position.y = node.baseY + Math.sin(elapsed * 2.1 + node.phase) * 0.35;
        node.group.rotation.y = Math.sin(elapsed * 1.2 + node.phase) * 0.25;
      });

      shards.forEach((s) => {
        if (s.life <= 0) {
          s.mesh.visible = false;
          return;
        }
        s.life -= delta;
        s.vel.y -= 9.5 * delta;
        s.mesh.position.addScaledVector(s.vel, delta);
        s.mesh.rotation.x += delta * 6;
        s.mesh.rotation.y += delta * 5;
      });
    });

    return () => {
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      balloonNodesRef.current = [];
      ctx.dispose();
      ctxRef.current = null;
    };
  }, [webglOk]);

  // Sync balloon labels & colors whenever mode or quizPrompt updates
  useEffect(() => {
    const ctx = ctxRef.current;
    const nodes = balloonNodesRef.current;
    if (!ctx || nodes.length === 0) return;
    const palette = ['#F43F5E', '#F59E0B', '#10B981', '#8B5CF6', '#0EA5E9'];

    if (popMode === 'quiz') {
      nodes.forEach((node, i) => {
        const label = quizPrompt.choices[i] || '';
        const col = palette[i % palette.length];
        node.value = label;
        node.isBomb = false;
        node.points = 15;
        node.popped = false;
        node.respawnTimer = 0;
        node.sphereMat.color.set(col);
        node.badgeMat.map?.dispose();
        node.badgeMat.map = createBadgeTexture(formatNum(label, numeralMode), col, '#FFFFFF', ctx.maxAnisotropy);
        node.badgeMat.needsUpdate = true;
      });
    } else {
      const specs = [
        { label: '+15⭐', col: '#F59E0B', pts: 15, bomb: false },
        { label: '+10', col: '#10B981', pts: 10, bomb: false },
        { label: '💣', col: '#1E293B', pts: -5, bomb: true },
        { label: '+5', col: '#0EA5E9', pts: 5, bomb: false },
        { label: '+20🏆', col: '#8B5CF6', pts: 20, bomb: false },
      ];
      nodes.forEach((node, i) => {
        const sp = specs[i];
        node.value = sp.label;
        node.isBomb = sp.bomb;
        node.points = sp.pts;
        node.popped = false;
        node.respawnTimer = 0;
        node.sphereMat.color.set(sp.col);
        node.badgeMat.map?.dispose();
        node.badgeMat.map = createBadgeTexture(sp.label, sp.col, '#FFFFFF', ctx.maxAnisotropy);
        node.badgeMat.needsUpdate = true;
      });
    }
  }, [popMode, quizPrompt, numeralMode]);

  popHandlerRef.current = (idx: number) => {
    const node = balloonNodesRef.current[idx];
    if (!node) return;

    if (popMode === 'quiz') {
      node.popped = true;
      if (node.value === quizPrompt.answer) {
        soundEngine.playBalloon();
        soundEngine.playCheck();
        onCelebrate();
        const msg = language === 'ar' ? '🎯 إصابة رائعة! +١٥ نقطة' : '🎯 Bullseye! +15 pts';
        setFeedback(msg);
        onAwardPoints?.(15, true, msg);
        window.setTimeout(() => {
          setQuizPrompt(generatePopPrompt(questions));
          setFeedback(null);
        }, 700);
      } else {
        soundEngine.playGentleWrong();
        const msg = language === 'ar' ? '💥 ليس هذا البالون — جرب الإجابة الصحيحة!' : '💥 Wrong balloon — find the right answer!';
        setFeedback(msg);
        onAwardPoints?.(0, false, msg);
      }
    } else {
      if (!arcadeActive) return;
      node.popped = true;
      node.respawnTimer = 0.85;
      if (node.isBomb) {
        soundEngine.playGentleWrong();
        setArcadeScore((s) => Math.max(0, s - 5));
        setFeedback(language === 'ar' ? '💣 احترس من القنبلة! -٥' : '💣 Watch out for bombs! -5');
        onAwardPoints?.(-5, false, language === 'ar' ? '💣 قنبلة بالون (-٥)' : '💣 Bomb hit (-5)');
      } else {
        soundEngine.playBalloon();
        setArcadeScore((s) => s + node.points);
        setFeedback(`${node.value} 🎉`);
        onAwardPoints?.(node.points, true, `🎈 ${node.value}`);
      }
    }
  };

  if (!webglOk) return <WebGLUnavailableFallback language={language} />;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setPopMode('quiz');
              setArcadeActive(false);
              setFeedback(null);
            }}
            className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 ${
              popMode === 'quiz'
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'صياد الإجابة 3D' : 'Quiz Target 3D'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPopMode('arcade');
              setFeedback(null);
            }}
            className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 ${
              popMode === 'arcade'
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'فرقعة سريعة ٢٥ث' : '25s Speed Pop'}</span>
          </button>
        </div>

        {popMode === 'quiz' ? (
          <div className="flex items-center gap-1.5">
            {onOpenQuestionManager && (
              <button
                type="button"
                onClick={onOpenQuestionManager}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                + {language === 'ar' ? 'أسئلتي' : 'My Questions'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setQuizPrompt(generatePopPrompt(questions));
                setFeedback(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
            >
              {language === 'ar' ? 'سؤال جديد ◀' : 'New Question ▶'}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-black font-mono-num">
            <span className="text-rose-600">⏱ {formatNum(arcadeTime, numeralMode)}s</span>
            <span className="text-emerald-600">🏆 {formatNum(arcadeScore, numeralMode)}</span>
            <button
              type="button"
              onClick={() => {
                setArcadeTime(25);
                setArcadeScore(0);
                setArcadeActive(true);
                setFeedback(null);
              }}
              className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1"
            >
              <Play className="w-3 h-3" />
              <span>{arcadeActive ? (language === 'ar' ? 'إعادة' : 'Restart') : language === 'ar' ? 'ابدأ!' : 'Start!'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Prompt Banner */}
      {popMode === 'quiz' && (
        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-sky-300 dark:border-slate-700 text-center text-base sm:text-lg font-black text-slate-900 dark:text-white">
          {language === 'ar' ? quizPrompt.promptAr : quizPrompt.promptEn}
        </div>
      )}

      {/* 3D Sky Stage */}
      <div className="relative w-full h-64 sm:h-76 rounded-2xl overflow-hidden border-2 border-sky-700/60 bg-sky-950 shadow-xl">
        <div ref={mountRef} className="w-full h-full cursor-crosshair" />
        {feedback && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-10 px-3.5 py-1 rounded-xl bg-slate-900/90 border border-slate-700 text-xs font-extrabold text-white whitespace-nowrap">
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
};
