import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import {
  createContactShadowTexture,
  createStudioThreeContext,
  hasWebGLSupport,
} from '../utils/threeSetup';
import { CustomGameQuestion, SUBJECT_LABELS } from '../data/gameQuestions';
import { QuestionChallengeCard } from './QuestionChallengeCard';

// Pre-allocated module math helpers (Zero GC inside animation loops)
const _v2 = new THREE.Vector2();

function WebGLFallbackNotice({ language }: { language: Language }) {
  return (
    <div className="w-full h-64 rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 flex flex-col items-center justify-center p-6 text-center gap-2">
      <Sparkles className="w-8 h-8 text-amber-400" />
      <div className="text-sm font-extrabold">
        {language === 'ar'
          ? 'العرض ثلاثي الأبعاد غير مدعوم على هذا المتصفح'
          : '3D WebGL viewport is unavailable on this browser'}
      </div>
    </div>
  );
}

function createTextBannerTexture(
  title: string,
  bgHex: string,
  fgHex = '#FFFFFF',
  borderHex = '#FFFFFF',
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const w = 512;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bgHex);
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 26);
    ctx.fill();

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = fgHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = title.length > 22 ? 32 : title.length > 14 ? 40 : 52;
    ctx.font = `900 ${fontSize}px Cairo, Plus Jakarta Sans, sans-serif`;
    ctx.fillText(title, w / 2, h / 2, w - 52);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createWheelDiscTexture(slices: string[], colors: string[], maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, size, size);
    const n = Math.max(2, slices.length);
    const arc = (Math.PI * 2) / n;

    for (let i = 0; i < n; i++) {
      const start = i * arc - Math.PI / 2;
      const end = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 6;
      const fSize = n > 10 ? 28 : n > 7 ? 34 : 42;
      ctx.font = `900 ${fSize}px Cairo, Plus Jakarta Sans, sans-serif`;
      ctx.fillText(slices[i], r - 36, 0, r * 0.65);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export interface Shared3DGameProps {
  language: Language;
  numeralMode: NumeralMode;
  questions: CustomGameQuestion[];
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
  onOpenQuestionManager?: () => void;
}

// ============================================================================
// 5. 3D CARNIVAL PRIZE WHEEL (عجلة الحظ والجوائز 3D)
// ============================================================================

const WHEEL_SLICE_COLORS = ['#0EA5E9', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#14B8A6', '#F97316'];

export const Wheel3DGame: React.FC<Shared3DGameProps> = ({
  language,
  numeralMode: _numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);
  const [entriesText, setEntriesText] = useState(
    isAr
      ? '+٢٠ نقطة ذهبية\nأحمد\nمريم\nسؤال بطل (+٣٠)\nيوسف\nسارة\nهدية مفاجأة\nعمر'
      : '+20 Gold Pts\nAhmed\nMariam\nHero Q (+30)\nYoussef\nSara\nSurprise Gift\nOmar'
  );
  const slices = useMemo(
    () =>
      entriesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
    [entriesText]
  );
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [askFollowUp, setAskFollowUp] = useState(false);

  const spinRef = useRef({
    angle: 0,
    vel: 0,
    active: false,
    lastPegIdx: -1,
    clapperKick: 0,
  });
  const slicesRef = useRef(slices);
  slicesRef.current = slices;

  const rebuildWheelRef = useRef<((items: string[]) => void) | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x0b1120,
      cameraPosition: [0, 3.3, 8.2],
      cameraTarget: [0, 2.4, 0],
      enableOrbit: true,
      minDistance: 5,
      maxDistance: 14,
    });

    const shadowTex = createContactShadowTexture();

    // Carnival floor stage
    const stageFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 6.2, 0.4, 48),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.3 })
    );
    stageFloor.position.y = -0.2;
    stageFloor.receiveShadow = true;
    ctx.scene.add(stageFloor);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.08, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.85, roughness: 0.2 })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.04;
    ctx.scene.add(glowRing);

    // Pedestal stand
    const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.78 });
    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 0.45, 24), standMat);
    basePlinth.position.y = 0.22;
    basePlinth.castShadow = true;
    ctx.scene.add(basePlinth);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 2.6, 20), standMat);
    pillar.position.set(0, 1.5, -0.35);
    pillar.castShadow = true;
    ctx.scene.add(pillar);

    // Wheel Rotor Group
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0, 2.65, 0);
    ctx.scene.add(wheelGroup);

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.88 });
    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.14, 18, 64), brassMat);
    outerRim.castShadow = true;
    wheelGroup.add(outerRim);

    const backPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(2.22, 2.22, 0.18, 48),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 })
    );
    backPlate.rotation.x = Math.PI / 2;
    wheelGroup.add(backPlate);

    const centerHub = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), brassMat);
    centerHub.position.z = 0.14;
    wheelGroup.add(centerHub);

    let faceMesh: THREE.Mesh | null = null;
    const pegsGroup = new THREE.Group();
    wheelGroup.add(pegsGroup);

    const buildWheelFace = (items: string[]) => {
      const safe = items.length >= 2 ? items : ['1', '2'];
      if (faceMesh) {
        wheelGroup.remove(faceMesh);
        (faceMesh.material as THREE.MeshStandardMaterial).map?.dispose();
        (faceMesh.material as THREE.MeshStandardMaterial).dispose();
        faceMesh.geometry.dispose();
      }
      while (pegsGroup.children.length > 0) {
        const ch = pegsGroup.children[0] as THREE.Mesh;
        pegsGroup.remove(ch);
        ch.geometry.dispose();
      }
      const tex = createWheelDiscTexture(safe, WHEEL_SLICE_COLORS, ctx.maxAnisotropy);
      const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.12 });
      faceMesh = new THREE.Mesh(new THREE.CircleGeometry(2.14, 64), faceMat);
      faceMesh.position.z = 0.11;
      wheelGroup.add(faceMesh);

      const pegGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10);
      for (let i = 0; i < safe.length; i++) {
        const ang = (i / safe.length) * Math.PI * 2 + Math.PI / 2;
        const peg = new THREE.Mesh(pegGeo, brassMat);
        peg.position.set(Math.cos(ang) * 2.1, Math.sin(ang) * 2.1, 0.14);
        peg.rotation.x = Math.PI / 2;
        pegsGroup.add(peg);
      }
    };

    buildWheelFace(slicesRef.current);
    rebuildWheelRef.current = buildWheelFace;

    // Animated Top Clapper Pointer
    const clapperPivot = new THREE.Group();
    clapperPivot.position.set(0, 5.02, 0.24);
    ctx.scene.add(clapperPivot);
    const clapper = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.56, 12),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.25, metalness: 0.3, emissive: 0x9f1239, emissiveIntensity: 0.4 })
    );
    clapper.rotation.z = Math.PI;
    clapper.position.y = -0.22;
    clapperPivot.add(clapper);

    // Ground shadow
    const gShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, 4.5),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
    );
    gShadow.rotation.x = -Math.PI / 2;
    gShadow.position.y = 0.02;
    ctx.scene.add(gShadow);

    // Click on canvas wheel to spin
    const raycaster = new THREE.Raycaster();
    const onPointerDown = (e: PointerEvent) => {
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      _v2.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(_v2, ctx.camera);
      if (faceMesh && raycaster.intersectObject(faceMesh).length > 0 && !spinRef.current.active) {
        triggerSpin();
      }
    };
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);

    ctx.startLoop((dt, elapsed) => {
      const st = spinRef.current;
      if (st.active) {
        st.angle += st.vel * dt;
        st.vel *= Math.pow(0.42, dt);
        wheelGroup.rotation.z = st.angle;

        const n = Math.max(2, slicesRef.current.length);
        const pegIdx = Math.floor((st.angle / (Math.PI * 2)) * n);
        if (pegIdx !== st.lastPegIdx) {
          st.lastPegIdx = pegIdx;
          st.clapperKick = 0.55;
          soundEngine.playWheelTick();
        }

        if (st.vel < 0.08) {
          st.active = false;
          st.vel = 0;
          setSpinning(false);
          // Determine winning slice under top pointer (PI/2)
          const normalized = (((-st.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const idx = Math.floor((normalized / (Math.PI * 2)) * n) % n;
          const won = slicesRef.current[idx] || slicesRef.current[0];
          setWinner(won);
          soundEngine.playCelebration();
          onCelebrate();
          onAwardPoints?.(15, true, `🎡 ${won}`);
        }
      } else {
        glowRing.rotation.z = elapsed * 0.4;
      }

      st.clapperKick = THREE.MathUtils.damp(st.clapperKick, 0, 12, dt);
      clapperPivot.rotation.z = -st.clapperKick;
    });

    return () => {
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    rebuildWheelRef.current?.(slices);
  }, [slices]);

  const triggerSpin = () => {
    if (spinRef.current.active || slices.length < 2) return;
    setWinner(null);
    setSpinning(true);
    spinRef.current.vel = 11 + Math.random() * 8;
    spinRef.current.active = true;
    soundEngine.playPowerBoost();
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 relative rounded-2xl overflow-hidden border-2 border-amber-400/70 bg-slate-950 shadow-xl">
          {hasWebGLSupport() ? (
            <div ref={mountRef} className="w-full h-[300px] sm:h-[360px]" />
          ) : (
            <WebGLFallbackNotice language={language} />
          )}
          {winner && (
            <div className="absolute top-3 start-3 end-3 flex items-center justify-center pointer-events-none">
              <div className="px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 font-black text-sm sm:text-base shadow-xl border-2 border-white">
                🎉 {isAr ? 'النتيجة:' : 'Winner:'} {winner}
              </div>
            </div>
          )}
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              {isAr ? 'أسماء الطلاب أو المكافآت (سطر لكل خانة):' : 'Wheel Slices (one per line):'}
            </div>
            <textarea
              rows={6}
              value={entriesText}
              onChange={(e) => setEntriesText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold resize-none"
            />
          </div>

          <div className="space-y-2">
            <button
              type="button"
              disabled={spinning}
              onClick={triggerSpin}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 disabled:opacity-50 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <Play className="w-4 h-4" />
              <span>{spinning ? (isAr ? 'تدور العجلة...' : 'Spinning...') : isAr ? 'أدر العجلة 3D!' : 'Spin 3D Wheel!'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAskFollowUp((v) => !v)}
              className="w-full py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800 text-xs font-extrabold"
            >
              {askFollowUp
                ? isAr
                  ? 'إخفاء سؤال التحقق'
                  : 'Hide Follow-up Question'
                : isAr
                ? 'طرح سؤال من بنكي للفائز!'
                : 'Ask Winner a Custom Question!'}
            </button>
          </div>
        </div>
      </div>

      {askFollowUp && (
        <QuestionChallengeCard
          language={language}
          questions={questions}
          actionLabelAr="سؤال الفائز (+٢٠ نقطة إضافية)"
          actionLabelEn="Winner Bonus Question (+20)"
          onSuccess={() => {
            onCelebrate();
            onAwardPoints?.(20, true, isAr ? '🎡 إجابة صحيحة على سؤال العجلة (+٢٠)' : '🎡 Wheel Question Bonus (+20)');
          }}
          onOpenQuestionManager={onOpenQuestionManager}
        />
      )}
    </div>
  );
};

// ============================================================================
// 6. 3D QUIZ SHOW ARENA STAGE (مسرح المسابقات والأعمدة المضيئة 3D)
// ============================================================================

const PILLAR_COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899'];

export const QuizStage3DGame: React.FC<Shared3DGameProps> = ({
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
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const currentQ = questions[qIdx % Math.max(1, questions.length)];

  const stageRef = useRef({
    picked: null as number | null,
    answerIdx: 0,
    pillarGlow: [0.35, 0.35, 0.35, 0.35],
    trophySpin: 0,
  });

  const refreshBannersRef = useRef<((opts: string[]) => void) | null>(null);
  const handlePickRef = useRef<(idx: number) => void>(() => {});

  const handlePickOption = (idx: number) => {
    if (!currentQ || picked !== null) return;
    setPicked(idx);
    stageRef.current.picked = idx;
    stageRef.current.answerIdx = currentQ.answerIdx;

    if (idx === currentQ.answerIdx) {
      setScore((s) => s + 20);
      setStreak((st) => st + 1);
      stageRef.current.trophySpin = 4.5;
      soundEngine.playTrophyFanfare();
      onCelebrate();
      onAwardPoints?.(20, true, isAr ? '🎭 بطل مسرح المسابقات (+٢٠)' : '🎭 Quiz Stage Winner (+20)');
    } else {
      setStreak(0);
      soundEngine.playGentleWrong();
      onAwardPoints?.(0, false, isAr ? '🎭 حاول السؤال التالي!' : '🎭 Try the next question!');
    }
  };
  handlePickRef.current = handlePickOption;

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x090d1a,
      cameraPosition: [0, 4.4, 9.6],
      cameraTarget: [0, 1.4, 0],
      enableOrbit: true,
      minDistance: 6,
      maxDistance: 16,
    });

    // Stage floor
    const stageMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(6.8, 7.2, 0.5, 48),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.45 })
    );
    stageMesh.position.y = -0.25;
    stageMesh.receiveShadow = true;
    ctx.scene.add(stageMesh);

    const rimLightRing = new THREE.Mesh(
      new THREE.TorusGeometry(6.4, 0.08, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
    );
    rimLightRing.rotation.x = Math.PI / 2;
    rimLightRing.position.y = 0.04;
    ctx.scene.add(rimLightRing);

    // 4 Illuminated Answer Pillars + Banner Cards
    const pillars: Array<{
      group: THREE.Group;
      beacon: THREE.Mesh;
      beaconMat: THREE.MeshStandardMaterial;
      banner: THREE.Mesh;
      hitBox: THREE.Mesh;
    }> = [];

    for (let i = 0; i < 4; i++) {
      const grp = new THREE.Group();
      const x = -3.3 + i * 2.2;
      grp.position.set(x, 0, Math.abs(i - 1.5) * 0.45 - 0.3);
      ctx.scene.add(grp);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.88, 0.45, 24),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.7 })
      );
      base.position.y = 0.22;
      base.castShadow = true;
      grp.add(base);

      const colMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(PILLAR_COLORS[i]),
        emissive: new THREE.Color(PILLAR_COLORS[i]),
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.3,
      });
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 2.0, 24), colMat);
      col.position.y = 1.4;
      col.castShadow = true;
      grp.add(col);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.85, 0.16),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.6 })
      );
      cap.position.y = 2.85;
      cap.castShadow = true;
      grp.add(cap);

      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(1.65, 0.72),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      banner.position.set(0, 2.85, 0.09);
      grp.add(banner);

      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 3.3, 1.1),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.y = 1.65;
      hitBox.userData.optIdx = i;
      grp.add(hitBox);

      pillars.push({ group: grp, beacon: col, beaconMat: colMat, banner, hitBox });
    }

    // Center Golden Stage Trophy behind pillars
    const trophyGrp = new THREE.Group();
    trophyGrp.position.set(0, 0.2, -2.5);
    ctx.scene.add(trophyGrp);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.18, metalness: 0.92, emissive: 0x78350f, emissiveIntensity: 0.25 });
    const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.5, 20), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 }));
    cupBase.position.y = 0.25;
    trophyGrp.add(cupBase);
    const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.7, 16), goldMat);
    cupStem.position.y = 0.85;
    trophyGrp.add(cupStem);
    const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.32, 0.95, 24), goldMat);
    cupBowl.position.y = 1.65;
    trophyGrp.add(cupBowl);

    const applyBanners = (opts: string[]) => {
      pillars.forEach((p, idx) => {
        const label = opts[idx] ?? `Option ${idx + 1}`;
        const mat = p.banner.material as THREE.MeshBasicMaterial;
        mat.map?.dispose();
        mat.map = createTextBannerTexture(label, PILLAR_COLORS[idx], '#FFFFFF', '#FFFFFF', ctx.maxAnisotropy);
        mat.needsUpdate = true;
      });
    };
    refreshBannersRef.current = applyBanners;
    if (currentQ) applyBanners(currentQ.options);

    const raycaster = new THREE.Raycaster();
    const hitMeshes = pillars.map((p) => p.hitBox);
    const onPointerDown = (e: PointerEvent) => {
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      _v2.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(_v2, ctx.camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.optIdx as number;
        handlePickRef.current(idx);
      }
    };
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);

    ctx.startLoop((dt, elapsed) => {
      const st = stageRef.current;
      pillars.forEach((p, idx) => {
        let targetY = Math.sin(elapsed * 2 + idx) * 0.04;
        let targetEmissive = 0.35;
        if (st.picked !== null) {
          if (idx === st.answerIdx) {
            targetY = 0.42 + Math.sin(elapsed * 6) * 0.08;
            targetEmissive = 1.3;
          } else if (idx === st.picked) {
            targetY = -0.18;
            targetEmissive = 0.1;
          } else {
            targetEmissive = 0.12;
          }
        }
        p.group.position.y = THREE.MathUtils.damp(p.group.position.y, targetY, 8, dt);
        p.beaconMat.emissiveIntensity = THREE.MathUtils.damp(p.beaconMat.emissiveIntensity, targetEmissive, 8, dt);
      });

      st.trophySpin = THREE.MathUtils.damp(st.trophySpin, 0.5, 2.2, dt);
      trophyGrp.rotation.y += st.trophySpin * dt;
    });

    return () => {
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (currentQ) {
      stageRef.current.picked = null;
      stageRef.current.answerIdx = currentQ.answerIdx;
      refreshBannersRef.current?.(currentQ.options);
    }
  }, [currentQ]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs font-extrabold">
        <div className="flex items-center gap-3">
          <span className="text-amber-600 dark:text-amber-300">🏆 {isAr ? 'النقاط:' : 'Score:'} {formatNum(score, numeralMode)}</span>
          <span className="text-emerald-600 dark:text-emerald-300">🔥 {isAr ? 'تتابع:' : 'Streak:'} {formatNum(streak, numeralMode)}</span>
        </div>
        <div className="flex items-center gap-2">
          {onOpenQuestionManager && (
            <button
              type="button"
              onClick={onOpenQuestionManager}
              className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
            >
              + {isAr ? 'إضافة أسئلة' : 'Add Questions'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setQIdx((i) => i + 1);
            }}
            className="px-3 py-1 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {isAr ? 'السؤال التالي ▶' : 'Next Question ▶'}
          </button>
        </div>
      </div>

      {currentQ && (
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-300 dark:border-sky-800 text-center space-y-2.5">
          <div className="text-xs font-extrabold text-sky-600 dark:text-sky-300">
            {SUBJECT_LABELS[currentQ.subject].badge} {isAr ? SUBJECT_LABELS[currentQ.subject].ar : SUBJECT_LABELS[currentQ.subject].en}
          </div>
          <div className="text-base sm:text-xl font-black text-slate-900 dark:text-white">
            {isAr ? currentQ.qAr : currentQ.qEn}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {currentQ.options.map((opt, idx) => {
              const isRight = picked !== null && idx === currentQ.answerIdx;
              const isWrong = picked === idx && idx !== currentQ.answerIdx;
              return (
                <button
                  key={`${currentQ.id}-s-${idx}`}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handlePickOption(idx)}
                  style={!isRight && !isWrong ? { borderColor: PILLAR_COLORS[idx] } : undefined}
                  className={`py-2 px-3 rounded-xl border-2 text-xs sm:text-sm font-black transition-all active:scale-95 ${
                    isRight
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : isWrong
                      ? 'bg-rose-500 text-white border-rose-600'
                      : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-2xl overflow-hidden border-2 border-indigo-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[270px] sm:h-[320px] cursor-pointer" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 7. 3D BASKETBALL HOOP CHALLENGE (ملعب كرة السلة التعليمي 3D)
// ============================================================================

export const Basket3DGame: React.FC<Shared3DGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);
  const [baskets, setBaskets] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [lastShotMsg, setLastShotMsg] = useState<string | null>(null);

  const shotRef = useRef({
    flying: false,
    made: true,
    t: 0,
    startX: 0,
    rimShake: 0,
  });

  const shootBallRef = useRef<(made: boolean) => void>(() => {});

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x0f172a,
      cameraPosition: [0, 4.2, 10.2],
      cameraTarget: [0, 2.2, -1.2],
      enableOrbit: true,
      minDistance: 6,
      maxDistance: 16,
    });

    // Hardwood court
    const court = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.3, 12),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.08 })
    );
    court.position.y = -0.15;
    court.receiveShadow = true;
    ctx.scene.add(court);

    const paintArea = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 })
    );
    paintArea.rotation.x = -Math.PI / 2;
    paintArea.position.set(0, 0.01, -2.5);
    ctx.scene.add(paintArea);

    // Hoop Stanchion & Glass Backboard
    const hoopGrp = new THREE.Group();
    hoopGrp.position.set(0, 0, -4.2);
    ctx.scene.add(hoopGrp);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.85 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.2, 16), poleMat);
    pole.position.set(0, 2.1, -0.7);
    pole.castShadow = true;
    hoopGrp.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.8), poleMat);
    arm.position.set(0, 3.8, -0.3);
    hoopGrp.add(arm);

    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.1, 2.1, 0.1),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transmission: 0.35, roughness: 0.12, metalness: 0.05 })
    );
    boardFrame.position.set(0, 3.9, 0.1);
    hoopGrp.add(boardFrame);

    const shooterSquare = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.8, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 })
    );
    shooterSquare.position.set(0, 3.65, 0.11);
    hoopGrp.add(shooterSquare);

    const rimGrp = new THREE.Group();
    rimGrp.position.set(0, 3.32, 0.72);
    hoopGrp.add(rimGrp);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.055, 14, 36),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.25, metalness: 0.75 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.castShadow = true;
    rimGrp.add(rim);

    // Stylized Net cylinder
    const net = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.34, 0.7, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, wireframe: true, roughness: 0.6 })
    );
    net.position.y = -0.35;
    rimGrp.add(net);

    // 3D Composite Basketball (orange sphere + dark seam rings)
    const ballGrp = new THREE.Group();
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.06 });
    const ballSphere = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 20), ballMat);
    ballSphere.castShadow = true;
    ballGrp.add(ballSphere);

    const seamMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
    const seam1 = new THREE.Mesh(new THREE.TorusGeometry(0.362, 0.015, 8, 32), seamMat);
    const seam2 = new THREE.Mesh(new THREE.TorusGeometry(0.362, 0.015, 8, 32), seamMat);
    seam2.rotation.y = Math.PI / 2;
    ballGrp.add(seam1, seam2);
    ballGrp.position.set(0, 0.4, 3.2);
    ctx.scene.add(ballGrp);

    shootBallRef.current = (made: boolean) => {
      if (shotRef.current.flying) return;
      shotRef.current.flying = true;
      shotRef.current.made = made;
      shotRef.current.t = 0;
      shotRef.current.startX = (Math.random() - 0.5) * 1.6;
      soundEngine.playBalloon();
    };

    ctx.startLoop((dt, elapsed) => {
      const st = shotRef.current;
      if (st.flying) {
        st.t += dt * 1.15;
        const u = Math.min(1, st.t);
        const startZ = 3.2;
        const hoopZ = -3.48;
        const hoopY = 3.32;

        if (st.made) {
          const x = THREE.MathUtils.lerp(st.startX, 0, Math.min(1, u * 1.25));
          const z = THREE.MathUtils.lerp(startZ, hoopZ, Math.min(1, u * 1.25));
          const arcY = 0.4 + u * (hoopY - 0.4) + Math.sin(u * Math.PI) * 2.55;
          const drop = u > 0.78 ? (u - 0.78) * 10 : 0;
          ballGrp.position.set(x, Math.max(0.36, arcY - drop), z);
        } else {
          const missOffset = st.startX >= 0 ? 0.95 : -0.95;
          const x = THREE.MathUtils.lerp(st.startX, missOffset, u);
          const z = THREE.MathUtils.lerp(startZ, hoopZ + 0.4, u);
          const arcY = 0.4 + Math.sin(u * Math.PI) * 3.1;
          ballGrp.position.set(x, Math.max(0.36, arcY), z);
        }

        ballGrp.rotation.x -= dt * 7;
        ballGrp.rotation.z += dt * 3;

        if (u >= 0.75 && st.made && st.rimShake === 0) {
          st.rimShake = 0.35;
          soundEngine.playCelebration();
        }

        if (u >= 1) {
          st.flying = false;
          setAttempts((a) => a + 1);
          if (st.made) {
            setBaskets((b) => b + 1);
            setLastShotMsg(isAr ? '🏀 هدف سلة رائع! (+٢٠ نقطة)' : '🏀 Swish! (+20 pts)');
            onCelebrate();
            onAwardPoints?.(20, true, isAr ? '🏀 تسديدة سلة ناجحة (+٢٠)' : '🏀 Basketball Swish (+20)');
          } else {
            setLastShotMsg(isAr ? 'ارتدت الكرة من الحلقة — حاول مجدداً!' : 'Bounced off the rim — try again!');
            soundEngine.playGentleWrong();
          }
        }
      } else {
        // Idle dribble bob at free-throw line
        ballGrp.position.set(0, 0.36 + Math.abs(Math.sin(elapsed * 3.2)) * 0.45, 3.2);
      }

      st.rimShake = THREE.MathUtils.damp(st.rimShake, 0, 10, dt);
      rimGrp.rotation.x = Math.sin(elapsed * 35) * st.rimShake;
    });

    return () => {
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs font-extrabold">
          <span className="px-3 py-1 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-200">
            🏀 {isAr ? 'الأهداف:' : 'Baskets:'} {formatNum(baskets, numeralMode)} / {formatNum(attempts, numeralMode)}
          </span>
          {lastShotMsg && <span className="text-emerald-600 dark:text-emerald-400">{lastShotMsg}</span>}
        </div>
        <button
          type="button"
          onClick={() => shootBallRef.current(Math.random() > 0.25)}
          className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black shadow-md active:scale-95"
        >
          🏀 {isAr ? 'رمية سريعة حرة' : 'Free Throw Shoot'}
        </button>
      </div>

      <div className="rounded-2xl overflow-hidden border-2 border-orange-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[275px] sm:h-[320px]" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>

      <QuestionChallengeCard
        language={language}
        questions={questions}
        actionLabelAr="أجب صح لتسديد الكرة في السلة!"
        actionLabelEn="Answer right to shoot a 3D swish!"
        onSuccess={() => shootBallRef.current(true)}
        onWrong={() => shootBallRef.current(false)}
        onOpenQuestionManager={onOpenQuestionManager}
      />
    </div>
  );
};

// ============================================================================
// 8. 3D BOWLING STRIKE CHALLENGE (صالة البولينج والأبطال 3D)
// ============================================================================

export const Bowling3DGame: React.FC<Shared3DGameProps> = ({
  language,
  numeralMode,
  questions,
  onCelebrate,
  onAwardPoints,
  onOpenQuestionManager,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement>(null);
  const [strikes, setStrikes] = useState(0);
  const [pinsDownCount, setPinsDownCount] = useState(0);

  const bowlRef = useRef({
    rolling: false,
    strike: true,
    t: 0,
    knocked: false,
  });

  const rollBallRef = useRef<(strike: boolean) => void>(() => {});
  const resetPinsRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x0b1021,
      cameraPosition: [0, 3.6, 8.8],
      cameraTarget: [0, 0.7, -2.5],
      enableOrbit: true,
      minDistance: 5,
      maxDistance: 15,
    });

    // Polished wooden alley lane + gutters
    const lane = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.2, 13.5),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.22, metalness: 0.1 })
    );
    lane.position.set(0, -0.1, -1.5);
    lane.receiveShadow = true;
    ctx.scene.add(lane);

    const gutterMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 });
    [-2.0, 2.0].forEach((gx) => {
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 13.5), gutterMat);
      g.position.set(gx, -0.14, -1.5);
      ctx.scene.add(g);
    });

    // Neon lane trim rails
    const neonMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 });
    [-2.35, 2.35].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 13.5), neonMat);
      rail.position.set(rx, 0.02, -1.5);
      ctx.scene.add(rail);
    });

    // 10-Pin Bowling Triangle Formation
    interface PinEntry {
      group: THREE.Group;
      homeX: number;
      homeZ: number;
      fallRotX: number;
      fallRotZ: number;
      fallen: boolean;
      vx: number;
      vz: number;
    }
    const pins: PinEntry[] = [];
    const pinWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.1 });
    const pinRedMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3 });

    const rows = [
      [0],
      [-0.36, 0.36],
      [-0.72, 0, 0.72],
      [-1.08, -0.36, 0.36, 1.08],
    ];
    rows.forEach((xs, rowIdx) => {
      const z = -4.2 - rowIdx * 0.58;
      xs.forEach((x) => {
        const grp = new THREE.Group();
        grp.position.set(x, 0, z);
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.72, 14), pinWhiteMat);
        body.position.y = 0.36;
        body.castShadow = true;
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.18, 14), pinRedMat);
        neck.position.y = 0.74;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), pinWhiteMat);
        head.position.y = 0.88;
        grp.add(body, neck, head);
        ctx.scene.add(grp);
        pins.push({
          group: grp,
          homeX: x,
          homeZ: z,
          fallRotX: 0,
          fallRotZ: 0,
          fallen: false,
          vx: 0,
          vz: 0,
        });
      });
    });

    // Bowling Ball
    const ballGrp = new THREE.Group();
    const ballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 24, 20),
      new THREE.MeshPhysicalMaterial({ color: 0x7c3aed, roughness: 0.14, metalness: 0.25, clearcoat: 1 })
    );
    ballMesh.castShadow = true;
    ballGrp.add(ballMesh);
    ballGrp.position.set(0, 0.36, 4.2);
    ctx.scene.add(ballGrp);

    const resetPins = () => {
      pins.forEach((p) => {
        p.fallen = false;
        p.group.position.set(p.homeX, 0, p.homeZ);
        p.group.rotation.set(0, 0, 0);
        p.vx = 0;
        p.vz = 0;
      });
      ballGrp.position.set(0, 0.36, 4.2);
      setPinsDownCount(0);
    };
    resetPinsRef.current = resetPins;

    rollBallRef.current = (strike: boolean) => {
      if (bowlRef.current.rolling) return;
      resetPins();
      bowlRef.current.rolling = true;
      bowlRef.current.strike = strike;
      bowlRef.current.t = 0;
      bowlRef.current.knocked = false;
      soundEngine.playPowerBoost();
    };

    ctx.startLoop((dt) => {
      const st = bowlRef.current;
      if (st.rolling) {
        st.t += dt * 1.1;
        const z = THREE.MathUtils.lerp(4.2, -6.5, Math.min(1, st.t));
        const xDrift = st.strike ? 0 : 1.45 * Math.min(1, st.t);
        ballGrp.position.set(xDrift, 0.36, z);
        ballGrp.rotation.x -= dt * 14;

        if (!st.knocked && z <= -4.0) {
          st.knocked = true;
          let count = 0;
          pins.forEach((p, idx) => {
            const shouldFall = st.strike || (Math.abs(p.homeX - xDrift) < 0.7 && idx % 2 === 0);
            if (shouldFall) {
              p.fallen = true;
              p.fallRotX = (Math.random() > 0.5 ? 1 : -1) * (1.35 + Math.random() * 0.35);
              p.fallRotZ = (Math.random() - 0.5) * 2.2;
              p.vx = (p.homeX >= 0 ? 1 : -1) * (1.2 + Math.random() * 1.8);
              p.vz = -(1.5 + Math.random() * 2.0);
              count += 1;
            }
          });
          setPinsDownCount(count);
          if (st.strike) {
            setStrikes((s) => s + 1);
            soundEngine.playTrophyFanfare();
            onCelebrate();
            onAwardPoints?.(25, true, isAr ? '🎳 سترايك كامل! (+٢٥ نقطة)' : '🎳 Full Strike! (+25 pts)');
          } else {
            soundEngine.playGentleWrong();
          }
        }

        if (st.t >= 1.15) {
          st.rolling = false;
        }
      }

      pins.forEach((p) => {
        if (p.fallen) {
          p.group.rotation.x = THREE.MathUtils.damp(p.group.rotation.x, p.fallRotX, 8, dt);
          p.group.rotation.z = THREE.MathUtils.damp(p.group.rotation.z, p.fallRotZ, 8, dt);
          p.group.position.x += p.vx * dt;
          p.group.position.z += p.vz * dt;
          p.group.position.y = THREE.MathUtils.damp(p.group.position.y, 0.14, 10, dt);
          p.vx *= Math.pow(0.15, dt);
          p.vz *= Math.pow(0.15, dt);
        }
      });
    });

    return () => {
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-200">
            🎳 {isAr ? 'السترايك:' : 'Strikes:'} {formatNum(strikes, numeralMode)}
          </span>
          <span className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-200">
            {isAr ? 'القوارير الساقطة:' : 'Pins Down:'} {formatNum(pinsDownCount, numeralMode)} / {formatNum(10, numeralMode)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => rollBallRef.current(true)}
            className="px-3.5 py-1.5 rounded-xl bg-violet-600 text-white hover:bg-violet-700 shadow-sm"
          >
            🎳 {isAr ? 'رمية سترايك تجريبية' : 'Test Bowl'}
          </button>
          <button
            type="button"
            onClick={() => resetPinsRef.current()}
            className="px-2.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'ترتيب' : 'Reset'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden border-2 border-violet-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[270px] sm:h-[315px]" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>

      <QuestionChallengeCard
        language={language}
        questions={questions}
        actionLabelAr="أجب صح لرمي كرة البولينج وإسقاط الـ ١٠ قوارير!"
        actionLabelEn="Answer right to roll a 3D bowling strike!"
        onSuccess={() => rollBallRef.current(true)}
        onWrong={() => rollBallRef.current(false)}
        onOpenQuestionManager={onOpenQuestionManager}
      />
    </div>
  );
};

// ============================================================================
// 9. 3D ARCHERY TARGET RANGE (ميدان رماية السهم الذكي 3D)
// ============================================================================

export const Archery3DGame: React.FC<Shared3DGameProps> = ({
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
  const [hits, setHits] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const currentQ = questions[qIdx % Math.max(1, questions.length)];
  const arrowStateRef = useRef({
    flying: false,
    targetIdx: 0,
    t: 0,
    stuck: false,
  });
  const shootTargetRef = useRef<(idx: number) => void>(() => {});
  const updateTargetsRef = useRef<((opts: string[]) => void) | null>(null);

  const fireAtTarget = (idx: number) => {
    if (!currentQ || picked !== null || arrowStateRef.current.flying) return;
    setPicked(idx);
    arrowStateRef.current.flying = true;
    arrowStateRef.current.targetIdx = idx;
    arrowStateRef.current.t = 0;
    arrowStateRef.current.stuck = false;
    soundEngine.playWhistle();

    window.setTimeout(() => {
      if (idx === currentQ.answerIdx) {
        setHits((h) => h + 1);
        soundEngine.playStar();
        onCelebrate();
        onAwardPoints?.(20, true, isAr ? '🏹 إصابة في المنتصف! (+٢٠ نقطة)' : '🏹 Bullseye Hit! (+20 pts)');
      } else {
        soundEngine.playGentleWrong();
      }
    }, 380);
  };
  shootTargetRef.current = fireAtTarget;

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !hasWebGLSupport()) return;
    const ctx = createStudioThreeContext(el, {
      backgroundColor: 0x0c192c,
      cameraPosition: [0, 3.6, 9.2],
      cameraTarget: [0, 1.8, -1.5],
      enableOrbit: true,
      minDistance: 6,
      maxDistance: 15,
    });

    // Meadow green range floor
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    ctx.scene.add(grass);

    const targetStandPositions = [-3.4, -1.15, 1.15, 3.4];
    const targetBanners: THREE.Mesh[] = [];
    const hitZones: THREE.Mesh[] = [];

    targetStandPositions.forEach((tx, idx) => {
      const stand = new THREE.Group();
      stand.position.set(tx, 0, -2.5);
      ctx.scene.add(stand);

      const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.3, 8), woodMat);
      legL.position.set(-0.45, 1.1, 0);
      legL.rotation.z = -0.15;
      const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.3, 8), woodMat);
      legR.position.set(0.45, 1.1, 0);
      legR.rotation.z = 0.15;
      stand.add(legL, legR);

      // Concentric target rings
      const ringColors = [0xffffff, 0x0ea5e9, 0xef4444, 0xfacc15];
      const radii = [0.85, 0.65, 0.44, 0.24];
      radii.forEach((rad, rIdx) => {
        const ring = new THREE.Mesh(
          new THREE.CylinderGeometry(rad, rad, 0.12 + rIdx * 0.02, 28),
          new THREE.MeshStandardMaterial({ color: ringColors[rIdx], roughness: 0.4 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0, 1.85, 0.05 + rIdx * 0.012);
        ring.castShadow = true;
        stand.add(ring);
      });

      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 0.75),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      banner.position.set(0, 3.15, 0.05);
      stand.add(banner);
      targetBanners.push(banner);

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 2.8, 0.8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.set(0, 2.2, 0.1);
      hit.userData.targetIdx = idx;
      stand.add(hit);
      hitZones.push(hit);
    });

    // Flying 3D Arrow
    const arrowGrp = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.6, 10),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 })
    );
    shaft.rotation.x = Math.PI / 2;
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.28, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
    );
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.9;
    const fletch = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.28, 4),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 })
    );
    fletch.rotation.x = -Math.PI / 2;
    fletch.position.z = 0.7;
    arrowGrp.add(shaft, tip, fletch);
    arrowGrp.position.set(0, 1.4, 3.5);
    ctx.scene.add(arrowGrp);

    const refreshTargets = (opts: string[]) => {
      targetBanners.forEach((b, i) => {
        const mat = b.material as THREE.MeshBasicMaterial;
        mat.map?.dispose();
        mat.map = createTextBannerTexture(
          opts[i] ?? `${i + 1}`,
          PILLAR_COLORS[i],
          '#FFFFFF',
          '#FFFFFF',
          ctx.maxAnisotropy
        );
        mat.needsUpdate = true;
      });
    };
    updateTargetsRef.current = refreshTargets;
    if (currentQ) refreshTargets(currentQ.options);

    const raycaster = new THREE.Raycaster();
    const onPointerDown = (e: PointerEvent) => {
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      _v2.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(_v2, ctx.camera);
      const hitsFound = raycaster.intersectObjects(hitZones, false);
      if (hitsFound.length > 0) {
        shootTargetRef.current(hitsFound[0].object.userData.targetIdx as number);
      }
    };
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);

    ctx.startLoop((dt, elapsed) => {
      const st = arrowStateRef.current;
      if (st.flying) {
        st.t += dt * 2.6;
        const u = Math.min(1, st.t);
        const destX = targetStandPositions[st.targetIdx] ?? 0;
        const x = THREE.MathUtils.lerp(0, destX, u);
        const z = THREE.MathUtils.lerp(3.5, -1.8, u);
        const y = THREE.MathUtils.lerp(1.4, 1.85, u) + Math.sin(u * Math.PI) * 0.7;
        arrowGrp.position.set(x, y, z);
        if (u >= 1) {
          st.flying = false;
          st.stuck = true;
        }
      } else if (!st.stuck) {
        arrowGrp.position.set(0, 1.4 + Math.sin(elapsed * 2.5) * 0.06, 3.5);
      }
    });

    return () => {
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (currentQ) {
      arrowStateRef.current.stuck = false;
      arrowStateRef.current.flying = false;
      updateTargetsRef.current?.(currentQ.options);
    }
  }, [currentQ]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <span className="px-3 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-200 flex items-center gap-1.5">
          <Target className="w-4 h-4" />
          <span>{isAr ? 'الإصابات الدقيقة:' : 'Bullseyes:'} {formatNum(hits, numeralMode)}</span>
        </span>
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
              setPicked(null);
              arrowStateRef.current.stuck = false;
              setQIdx((i) => i + 1);
            }}
            className="px-3 py-1 rounded-xl bg-sky-600 text-white"
          >
            {isAr ? 'هدف وسؤال تالي ▶' : 'Next Target ▶'}
          </button>
        </div>
      </div>

      {currentQ && (
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 text-center space-y-2">
          <div className="text-sm sm:text-lg font-black text-slate-900 dark:text-white">
            🏹 {isAr ? currentQ.qAr : currentQ.qEn}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {currentQ.options.map((opt, idx) => {
              const ok = picked !== null && idx === currentQ.answerIdx;
              const bad = picked === idx && idx !== currentQ.answerIdx;
              return (
                <button
                  key={`${currentQ.id}-ar-${idx}`}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => fireAtTarget(idx)}
                  className={`py-2 px-2.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-all active:scale-95 ${
                    ok
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : bad
                      ? 'bg-rose-500 text-white border-rose-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-2xl overflow-hidden border-2 border-emerald-400/70 bg-slate-950 shadow-xl">
        {hasWebGLSupport() ? (
          <div ref={mountRef} className="w-full h-[265px] sm:h-[310px] cursor-crosshair" />
        ) : (
          <WebGLFallbackNotice language={language} />
        )}
      </div>
    </div>
  );
};
