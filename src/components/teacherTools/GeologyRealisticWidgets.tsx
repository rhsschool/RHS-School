import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Language } from '../../i18n';
import { NumeralMode, formatNum } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { createStudioThreeContext, hasWebGLSupport } from '../../utils/threeSetup';
import { TeacherTool3DViewer } from './TeacherTool3DViewer';
import { createSedimentaryStrataTexture } from './realisticScienceTextures';

interface CommonProps {
  language: Language;
  numeralMode: NumeralMode;
  onInsertText?: (txt: string) => void;
  hideResult?: boolean;
}

/* ============================================================================
 * 1. INTERACTIVE 3D GEOLOGY EARTH LAYERS
 * ==========================================================================*/
export const GeologyEarthLayersRealisticWidget: React.FC<CommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [layer, setLayer] = useState<'crust' | 'mantle' | 'outer' | 'inner'>('crust');

  const layers = {
    crust: {
      ar: 'القشرة الأرضية (Crust)',
      en: 'Crust',
      depth: '5 - 70 km',
      temp: '0 - 400 °C',
      pressure: '0.1 GPa',
      stateAr: 'صلبة (صخور قارية ومحيطية)',
      stateEn: 'Solid (granite & basalt)',
      compAr: 'السيليكا والألومنيوم (سيال) / المغنيسيوم (سيما)',
      compEn: 'Silicate, Aluminum & Magnesium',
      color: '#16A34A',
      pct: 12,
      descAr: 'الغلاف الخارجي الصلب الذي يضم القارات وقيعان المحيطات وتتحرك عليه الصفائح التكتونية.',
      descEn: 'Outer solid rocky shell carrying continents, oceans, and tectonic plates.',
    },
    mantle: {
      ar: 'الوشاح (Mantle)',
      en: 'Mantle',
      depth: '70 - 2,900 km',
      temp: '1,000 - 3,700 °C',
      pressure: '135 GPa',
      stateAr: 'لدن (تيارات حمل حراري بطيئة)',
      stateEn: 'Plastic ductile silicate rock',
      compAr: 'أكاسيد الحديد والمغنيسيوم والسيليكون',
      compEn: 'Iron, Magnesium & Silicon oxides',
      color: '#DC2626',
      pct: 48,
      descAr: 'أسمك طبقات الأرض (نحو 80% من حجمها)، وتتحرك فيه تيارات الحمل التي تدفع القارات وتُغذي البراكين.',
      descEn: 'Thickest layer (~80% of Earth volume) driving mantle convection & volcanism.',
    },
    outer: {
      ar: 'اللب الخارجي (Outer Core)',
      en: 'Outer Core',
      depth: '2,900 - 5,150 km',
      temp: '4,000 - 5,000 °C',
      pressure: '300 GPa',
      stateAr: 'مصهور سائل عالي الكثافة',
      stateEn: 'Molten liquid metal',
      compAr: 'حديد ونيكل مصهوران',
      compEn: 'Liquid Iron & Nickel',
      color: '#F59E0B',
      pct: 25,
      descAr: 'دوران المصهور المعدني فيه يُنتج المجال المغناطيسي للأرض الذي يحمي الكوكب من الإشعاعات الشمسية.',
      descEn: 'Convecting molten iron-nickel generates Earth’s protective magnetic field.',
    },
    inner: {
      ar: 'اللب الداخلي (Inner Core)',
      en: 'Inner Core',
      depth: '5,150 - 6,371 km',
      temp: '5,400 - 6,000 °C',
      pressure: '360 GPa',
      stateAr: 'صلب جداً رغم الحرارة الهائلة',
      stateEn: 'Ultra-dense solid sphere',
      compAr: 'حديد ونيكل بلوريان',
      compEn: 'Crystalline Iron & Nickel',
      color: '#FDE047',
      pct: 15,
      descAr: 'مركز الأرض شديد الضغط والكثافة؛ يبقى صلباً بسبب الضغط الهائل الذي يمنع انصهاره.',
      descEn: 'Solid iron-nickel core kept solid by immense pressure at Earth’s center.',
    },
  };

  const info = layers[layer];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div
        className="h-[260px] rounded-2xl overflow-hidden border border-slate-700"
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        <TeacherTool3DViewer
          toolId="tt-geol-earth3d"
          modelKeyOverride="earthLayers"
          titleAr="طبقات الأرض 3D"
          titleEn="Earth Layers 3D"
          icon="🌍"
          language={language}
          compact={true}
        />
      </div>

      {/* Depth bar selector */}
      <div className="flex h-3 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 cursor-pointer">
        {(['crust', 'mantle', 'outer', 'inner'] as const).map((k) => (
          <button
            key={k}
            type="button"
            style={{ width: `${layers[k].pct}%`, backgroundColor: layers[k].color }}
            onClick={() => {
              soundEngine.playClick();
              setLayer(k);
            }}
            className={`h-full transition-opacity cursor-pointer ${
              layer === k ? 'opacity-100 ring-2 ring-white inset-0' : 'opacity-65 hover:opacity-90'
            }`}
            title={isAr ? layers[k].ar : layers[k].en}
          />
        ))}
      </div>

      {/* Layer Chips */}
      <div className="grid grid-cols-4 gap-1.5 text-[11px] font-extrabold">
        {(['crust', 'mantle', 'outer', 'inner'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLayer(k);
            }}
            className={`py-1.5 rounded-xl border transition cursor-pointer ${
              layer === k
                ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400'
            }`}
          >
            {k === 'crust'
              ? isAr ? 'القشرة' : 'Crust'
              : k === 'mantle'
              ? isAr ? 'الوشاح' : 'Mantle'
              : k === 'outer'
              ? isAr ? 'لب خارجي' : 'Outer Core'
              : isAr ? 'لب داخلي' : 'Inner Core'}
          </button>
        ))}
      </div>

      {/* Live scientific metrics */}
      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="font-black text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: info.color }} />
            {isAr ? info.ar : info.en}
          </div>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200">
            {isAr ? info.stateAr : info.stateEn}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
          <div className="rounded-lg bg-white dark:bg-slate-900 p-1.5 border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] text-slate-400">{isAr ? 'العمق' : 'Depth'}</div>
            <div dir="ltr" className="tabular-nums">{formatNum(info.depth, numeralMode)}</div>
          </div>
          <div className="rounded-lg bg-white dark:bg-slate-900 p-1.5 border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] text-slate-400">{isAr ? 'الحرارة' : 'Temp'}</div>
            <div dir="ltr" className="tabular-nums">{formatNum(info.temp, numeralMode)}</div>
          </div>
          <div className="rounded-lg bg-white dark:bg-slate-900 p-1.5 border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] text-slate-400">{isAr ? 'الضغط' : 'Pressure'}</div>
            <div dir="ltr" className="tabular-nums">{formatNum(info.pressure, numeralMode)}</div>
          </div>
        </div>
        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
          {isAr ? info.descAr : info.descEn}
        </p>
        <div className="text-[10px] font-bold text-slate-500">
          🧪 {isAr ? 'التركيب:' : 'Composition:'} {isAr ? info.compAr : info.compEn}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. INTERACTIVE 3D ROCK CYCLE & SPECIMENS
 * ==========================================================================*/
export const GeologyRockCycleRealisticWidget: React.FC<CommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [rock, setRock] = useState<'igneous' | 'sedimentary' | 'metamorphic' | 'volcano'>('igneous');

  const rocks = {
    igneous: {
      icon: '🌋',
      ar: 'الصخور النارية (Igneous)',
      en: 'Igneous Rocks',
      examplesAr: 'الجرانيت (جوفي خشن) • البازلت (سطحي دقيق) • البيومس',
      examplesEn: 'Granite (plutonic) • Basalt (volcanic) • Pumice',
      processAr: 'تنشأ من تبريد وتبلور الصهارة (الماجما أو اللافا).',
      processEn: 'Formed by cooling and crystallization of magma or lava.',
      nextAr: '← التجوية والتعرية تحولها إلى رسوبيات',
    },
    sedimentary: {
      icon: '🪨',
      ar: 'الصخور الرسوبية (Sedimentary)',
      en: 'Sedimentary Rocks',
      examplesAr: 'الحجر الرملي • الحجر الجيري • الطفل • الكونجلوميرات',
      examplesEn: 'Sandstone • Limestone • Shale • Conglomerate',
      processAr: 'تتكون في طبقات أفقية من ترسيب وتضاغط وتلاحم الفتات الصخري والأحافير.',
      processEn: 'Layered rocks formed via deposition, compaction & cementation.',
      nextAr: '← الحرارة والضغط الشديدان يحولانها إلى متحولة',
    },
    metamorphic: {
      icon: '💎',
      ar: 'الصخور المتحولة (Metamorphic)',
      en: 'Metamorphic Rocks',
      examplesAr: 'الرخام (من الحجر الجيري) • الكوارتزيت • النايس • الإردواز',
      examplesEn: 'Marble • Quartzite • Gneiss • Slate',
      processAr: 'تتغير بنيتها ومعادنها بفعل الحرارة والضغط المرتفعين دون انصهار كامل.',
      processEn: 'Recrystallized under intense heat and pressure without melting.',
      nextAr: '← الانصهار في الأعماق يعيدها إلى ماجما',
    },
    volcano: {
      icon: '🔥',
      ar: 'مصدر الصهارة والثوران البركاني',
      en: 'Magma Chamber & Eruption',
      examplesAr: 'الحمم البركانية (Lava) • الرماد البركاني • الغازات',
      examplesEn: 'Molten lava • Volcanic ash • Gases',
      processAr: 'عندما تنصهر الصخور تحت ضغط وحرارة الأعماق تصعد الصهارة وتبدأ دورة جديدة.',
      processEn: 'Deep rock melts into magma that rises and erupts to start a new cycle.',
      nextAr: '← التبريد والتصلب يكوّن صخوراً نارية جديدة',
    },
  }[rock];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div
        className="h-[260px] rounded-2xl overflow-hidden border border-slate-700"
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        <TeacherTool3DViewer
          toolId="tt-geol-rockcycle"
          modelKeyOverride={rock === 'volcano' ? 'volcano' : 'rockCycle'}
          titleAr="دورة الصخور 3D"
          titleEn="Rock Cycle 3D"
          icon="🪨"
          language={language}
          compact={true}
        />
      </div>

      <div className="grid grid-cols-4 gap-1.5 text-[11px] font-extrabold">
        {(['igneous', 'sedimentary', 'metamorphic', 'volcano'] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setRock(r);
            }}
            className={`py-1.5 rounded-xl border transition cursor-pointer ${
              rock === r
                ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400'
            }`}
          >
            {r === 'igneous'
              ? isAr ? '🌋 نارية' : 'Igneous'
              : r === 'sedimentary'
              ? isAr ? '🪨 رسوبية' : 'Sedimentary'
              : r === 'metamorphic'
              ? isAr ? '💎 متحولة' : 'Metamorphic'
              : isAr ? '🔥 بركان' : 'Magma'}
          </button>
        ))}
      </div>

      <div className="p-3 rounded-2xl bg-amber-50/80 dark:bg-slate-800 border border-amber-200 dark:border-amber-800 space-y-1 text-xs">
        <div className="font-black text-amber-800 dark:text-amber-300">
          {rocks.icon} {isAr ? rocks.ar : rocks.en}
        </div>
        <div className="font-bold text-slate-700 dark:text-slate-200">
          {isAr ? rocks.processAr : rocks.processEn}
        </div>
        <div className="text-[11px] text-slate-600 dark:text-slate-300">
          <strong>{isAr ? 'أمثلة:' : 'Examples:'}</strong> {isAr ? rocks.examplesAr : rocks.examplesEn}
        </div>
        {isAr && <div className="text-[10px] font-extrabold text-amber-700 dark:text-amber-400 pt-0.5">{rocks.nextAr}</div>}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. INTERACTIVE 3D FOLDS, FAULTS (WITH SEISMIC WAVES) & STRATOVOLCANO
 * ==========================================================================*/
const FoldsFaults3DCanvas: React.FC<{
  mode: 'fold' | 'fault';
  amount: number; // -1..1 (syncline..anticline or normal..reverse)
  quakeNonce: number;
}> = ({ mode, amount, quakeNonce }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const amountRef = useRef(amount);
  const quakeTimeRef = useRef(-10);
  amountRef.current = amount;

  useEffect(() => {
    if (quakeNonce > 0) {
      quakeTimeRef.current = 0;
    }
  }, [quakeNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !hasWebGLSupport()) return;

    const ctx = createStudioThreeContext(container, {
      backgroundColor: 0x0f172a,
      fov: 40,
      enableOrbit: true,
      cameraPosition: [3.2, 2.7, 5.2],
      cameraTarget: [0, 0.9, 0],
    });

    const strataTex = createSedimentaryStrataTexture(ctx.maxAnisotropy);
    const matStrata = new THREE.MeshStandardMaterial({
      map: strataTex,
      roughness: 0.84,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const basePed = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.16, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.2 })
    );
    basePed.position.y = 0.08;
    ctx.scene.add(basePed);

    let foldGeo: THREE.BoxGeometry | null = null;
    let foldOrigY: Float32Array | null = null;
    let blockL: THREE.Mesh | null = null;
    let blockR: THREE.Mesh | null = null;
    const waveRings: THREE.Mesh[] = [];

    if (mode === 'fold') {
      foldGeo = new THREE.BoxGeometry(4.6, 1.45, 2.1, 44, 6, 4);
      const pos = foldGeo.attributes.position;
      foldOrigY = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i++) foldOrigY[i] = pos.getY(i);
      const mesh = new THREE.Mesh(foldGeo, matStrata);
      mesh.position.y = 1.0;
      ctx.scene.add(mesh);

      // Compressional stress arrows on left & right sides
      const arrowMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.35 });
      [-1, 1].forEach((side) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 16), arrowMat);
        cone.rotation.z = side === -1 ? -Math.PI / 2 : Math.PI / 2;
        cone.position.set(side * 2.75, 1.0, 0);
        ctx.scene.add(cone);
      });
    } else {
      const geoL = new THREE.BoxGeometry(2.2, 1.5, 2.1);
      const geoR = new THREE.BoxGeometry(2.2, 1.5, 2.1);
      blockL = new THREE.Mesh(geoL, matStrata);
      blockL.position.set(-1.12, 0.96, 0);
      blockR = new THREE.Mesh(geoR, matStrata);
      blockR.position.set(1.12, 0.96, 0);
      ctx.scene.add(blockL, blockR);

      // Fault fracture plane glowing crimson
      const faultPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 2.2),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
      );
      faultPlane.rotation.y = Math.PI / 2;
      faultPlane.rotation.x = 0.25;
      faultPlane.position.set(0, 1.02, 0);
      ctx.scene.add(faultPlane);

      // Expanding 3D seismic wave rings from earthquake focus
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.35, 0.04, 10, 48),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 })
        );
        ring.position.set(0, 0.98, 1.08);
        waveRings.push(ring);
        ctx.scene.add(ring);
      }
    }

    ctx.startLoop((dt, elapsed) => {
      if (mode === 'fold' && foldGeo && foldOrigY) {
        const pos = foldGeo.attributes.position;
        const amp = amountRef.current * 0.65;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const wave = Math.cos((x / 2.3) * Math.PI * 0.95) * amp;
          pos.setY(i, foldOrigY[i] + wave);
        }
        pos.needsUpdate = true;
        foldGeo.computeVertexNormals();
      } else if (mode === 'fault' && blockL && blockR) {
        const disp = amountRef.current * 0.58;
        const shake =
          quakeTimeRef.current >= 0 && quakeTimeRef.current < 1.8
            ? Math.sin(elapsed * 42) * (1 - quakeTimeRef.current / 1.8) * 0.1
            : 0;
        blockL.position.y = 0.96 - disp * 0.45 + shake;
        blockR.position.y = 0.96 + disp * 0.55 - shake;
        blockR.position.x = 1.12 + shake * 0.6;

        if (quakeTimeRef.current >= 0) {
          quakeTimeRef.current += dt;
          waveRings.forEach((ring, idx) => {
            const p = quakeTimeRef.current - idx * 0.28;
            if (p > 0 && p < 1.5) {
              ring.scale.setScalar(1 + p * 3.8);
              (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.85 * (1 - p / 1.5));
            } else {
              (ring.material as THREE.MeshBasicMaterial).opacity = 0;
            }
          });
        }
      }
    });

    return () => ctx.dispose();
  }, [mode]);

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
};

export const GeologyMineralsFaultsRealisticWidget: React.FC<CommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [struct, setStruct] = useState<'volcano' | 'fold' | 'fault'>('volcano');
  const [amount, setAmount] = useState(0.7);
  const [quakeNonce, setQuakeNonce] = useState(0);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        {(['volcano', 'fold', 'fault'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setStruct(s);
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
              struct === s
                ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-rose-400'
            }`}
          >
            {s === 'volcano'
              ? isAr ? '🌋 بركان طبقي' : 'Stratovolcano'
              : s === 'fold'
              ? isAr ? '〰️ الطيات' : 'Folds'
              : isAr ? '⚡ الفوالق والزلازل' : 'Faults & Quakes'}
          </button>
        ))}
      </div>

      <div
        className="h-[250px] rounded-2xl overflow-hidden border border-slate-700 bg-slate-950"
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        {struct === 'volcano' ? (
          <TeacherTool3DViewer
            toolId="tt-geol-minerals"
            modelKeyOverride="volcano"
            titleAr="البركان الطبقي 3D"
            titleEn="Stratovolcano 3D"
            icon="🌋"
            language={language}
            compact={true}
          />
        ) : (
          <FoldsFaults3DCanvas mode={struct} amount={amount} quakeNonce={quakeNonce} />
        )}
      </div>

      {struct === 'fold' && (
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
          <div className="flex justify-between font-extrabold">
            <span>{isAr ? 'طية مقعرة ← الضغط → طية محدبة' : 'Syncline ← Compression → Anticline'}</span>
            <span className="text-amber-600">{amount >= 0 ? (isAr ? 'محدبة' : 'Anticline') : isAr ? 'مقعرة' : 'Syncline'}</span>
          </div>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.05}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
        </div>
      )}

      {struct === 'fault' && (
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2 font-extrabold">
            <span>{amount >= 0 ? (isAr ? 'فالق معكوس (قوى ضغط)' : 'Reverse Fault') : isAr ? 'فالق عادي (قوى شد)' : 'Normal Fault'}</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setQuakeNonce((n) => n + 1);
              }}
              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black cursor-pointer"
            >
              ⚡ {isAr ? 'إطلاق موجة زلزال' : 'Trigger Quake'}
            </button>
          </div>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.05}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
        </div>
      )}

      {struct === 'volcano' && (
        <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200 dark:border-amber-800 text-[11px] font-bold">
          {isAr
            ? 'مجسم واقعي لبركان طبقي يوضح غرفة الصهارة (الماجما)، تدفقات الحمم البركانية، وتصاعد الرماد والغازات — اسحب للدوران 360° واضغط زر «ثوران».'
            : 'Realistic stratovolcano showing magma chamber, flowing lava channels, and ash plumes — drag to orbit 360° and tap Erupt.'}
        </div>
      )}
    </div>
  );
};
