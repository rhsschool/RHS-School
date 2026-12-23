import React, { useEffect, useMemo, useState } from 'react';
import { formatNum } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { SubjectWidgetCommonProps } from './LanguagesAndHumanitiesWidgets';

/* ============================================================================
 * 1. SCIENCE TOOLS (4)
 * ==========================================================================*/

export const ScienceThermometerWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [celsius, setCelsius] = useState(25);
  const fahrenheit = Math.round((celsius * 9) / 5 + 32);
  const kelvin = Math.round(celsius + 273.15);
  const pct = Math.max(4, Math.min(100, ((celsius + 20) / 140) * 100));

  const stateInfo =
    celsius <= 0
      ? { color: '#0284C7', ar: 'تجمد / بارد جداً ❄️', en: 'Freezing ❄️' }
      : celsius < 20
      ? { color: '#0EA5E9', ar: 'بارد 🧊', en: 'Cool 🧊' }
      : celsius <= 40
      ? { color: '#F59E0B', ar: 'معتدل / دافئ ☀️', en: 'Warm ☀️' }
      : { color: '#EF4444', ar: 'ساخن / غليان 🔥', en: 'Hot / Boiling 🔥' };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex items-center justify-around gap-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        {/* Visual Thermometer */}
        <svg viewBox="0 0 60 150" className="w-20 h-44 shrink-0">
          <rect x="22" y="10" width="16" height="106" rx="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <rect
            x="25"
            y={112 - pct * 0.96}
            width="10"
            height={pct * 0.96 + 6}
            rx="5"
            fill={stateInfo.color}
          />
          <circle cx="30" cy="126" r="16" fill={stateInfo.color} stroke="#475569" strokeWidth="2" />
          {[0, 25, 50, 75, 100].map((t) => {
            const y = 110 - ((t + 20) / 140) * 96;
            return <line key={t} x1="40" y1={y} x2="48" y2={y} stroke="#475569" strokeWidth="1.5" />;
          })}
        </svg>

        <div className="flex-1 space-y-2">
          <div className="text-3xl font-black tabular-nums" style={{ color: stateInfo.color }}>
            {formatNum(celsius, numeralMode)}°C
          </div>
          <div className="text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums">
            {formatNum(fahrenheit, numeralMode)}°F · {formatNum(kelvin, numeralMode)} K
          </div>
          <div className="text-xs font-extrabold px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 inline-block">
            {isAr ? stateInfo.ar : stateInfo.en}
          </div>
        </div>
      </div>

      <input
        type="range"
        min={-20}
        max={120}
        value={celsius}
        onChange={(e) => setCelsius(Number(e.target.value))}
        className="w-full"
      />

      <div className="flex flex-wrap gap-1.5">
        {[
          { val: 0, ar: 'تجمد 0°', en: 'Freeze 0°' },
          { val: 22, ar: 'الغرفة 22°', en: 'Room 22°' },
          { val: 37, ar: 'الجسم 37°', en: 'Body 37°' },
          { val: 100, ar: 'غليان 100°', en: 'Boil 100°' },
        ].map((p) => (
          <button
            key={p.val}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCelsius(p.val);
            }}
            className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-teal-500"
          >
            {isAr ? p.ar : p.en}
          </button>
        ))}
      </div>
    </div>
  );
};

export const ScienceCylinderWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [waterMl, setWaterMl] = useState(45);
  const [stoneDropped, setStoneDropped] = useState(false);
  const stoneVol = 18;
  const totalMl = Math.min(100, waterMl + (stoneDropped ? stoneVol : 0));

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex items-center justify-around gap-4 p-3 rounded-2xl bg-teal-50/60 dark:bg-slate-800 border border-teal-200 dark:border-teal-800">
        <svg viewBox="0 0 80 150" className="w-24 h-44 shrink-0">
          <rect x="24" y="12" width="32" height="122" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
          <rect x="16" y="134" width="48" height="7" rx="3" fill="#64748B" />
          {/* Liquid with curved meniscus */}
          <path
            d={`M25,${132 - totalMl * 1.1} Q40,${136 - totalMl * 1.1} 55,${132 - totalMl * 1.1} L55,133 L25,133 Z`}
            fill="#0EA5E9"
            opacity="0.72"
          />
          {stoneDropped && (
            <ellipse cx="40" cy="123" rx="9" ry="7" fill="#64748B" stroke="#334155" strokeWidth="1.5" />
          )}
          {[20, 40, 60, 80, 100].map((mark) => {
            const y = 132 - mark * 1.1;
            return (
              <g key={mark}>
                <line x1="24" y1={y} x2="36" y2={y} stroke="#0F172A" strokeWidth="1.2" />
                <text x="58" y={y + 3} fontSize="7" fill="#334155" fontWeight="bold">
                  {mark}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex-1 space-y-2 text-xs">
          <div className="text-2xl font-black text-sky-700 dark:text-sky-300 tabular-nums">
            {formatNum(totalMl, numeralMode)} mL
          </div>
          <div className="font-bold text-slate-600 dark:text-slate-300 tabular-nums">
            ({formatNum((totalMl / 1000).toFixed(3), numeralMode)} L)
          </div>
          {stoneDropped && (
            <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-teal-300 font-bold tabular-nums">
              {isAr
                ? `حجم الجسم بالإزاحة = ${formatNum(totalMl, numeralMode)} - ${formatNum(waterMl, numeralMode)} = ${formatNum(totalMl - waterMl, numeralMode)} cm³`
                : `Displaced Volume = ${totalMl - waterMl} cm³`}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playBubblePop();
              setStoneDropped((v) => !v);
            }}
            className={`px-3 py-1.5 rounded-xl font-extrabold text-white ${
              stoneDropped ? 'bg-rose-600' : 'bg-teal-600'
            }`}
          >
            {stoneDropped
              ? isAr ? 'إخراج الحجر' : 'Remove Solid'
              : isAr ? 'إسقاط جسم صلب (إزاحة)' : 'Drop Solid (Displacement)'}
          </button>
        </div>
      </div>

      <label className="block text-xs font-bold">
        {isAr ? `كمية الماء الابتدائية: ${formatNum(waterMl, numeralMode)} مل` : `Initial Water: ${waterMl} mL`}
        <input
          type="range"
          min={10}
          max={80}
          value={waterMl}
          onChange={(e) => setWaterMl(Number(e.target.value))}
          className="w-full mt-1"
        />
      </label>
    </div>
  );
};

export const ScienceMagnifierWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [specimen, setSpecimen] = useState<'leaf' | 'crystal' | 'microbe'>('leaf');
  const [zoom, setZoom] = useState(2.5);
  const [focusPos, setFocusPos] = useState({ x: 50, y: 50 });

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'leaf' as const, ar: '🍃 ثغور الورقة', en: '🍃 Leaf Stomata' },
          { id: 'crystal' as const, ar: '💎 بلورات الملح', en: '💎 Salt Crystals' },
          { id: 'microbe' as const, ar: '🦠 كائن مجهري', en: '🦠 Microorganism' },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSpecimen(s.id);
            }}
            className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border ${
              specimen === s.id
                ? 'bg-teal-600 text-white border-teal-700'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? s.ar : s.en}
          </button>
        ))}
      </div>

      <div
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setFocusPos({
            x: Math.max(10, Math.min(90, ((e.clientX - r.left) / r.width) * 100)),
            y: Math.max(10, Math.min(90, ((e.clientY - r.top) / r.height) * 100)),
          });
        }}
        className="relative h-48 rounded-2xl overflow-hidden border-2 border-teal-400 bg-slate-900 cursor-zoom-in"
      >
        <svg viewBox="0 0 200 120" className="w-full h-full">
          <g transform={`translate(${focusPos.x * (1 - zoom) + 50 * (zoom - 1) - 30}, ${focusPos.y * (1 - zoom) + 30 * (zoom - 1) - 20}) scale(${zoom})`}>
            {specimen === 'leaf' && (
              <>
                <rect width="200" height="120" fill="#14532D" />
                {[30, 70, 110, 150].map((cx, i) => (
                  <g key={i} transform={`translate(${cx}, ${40 + (i % 2) * 35})`}>
                    <ellipse cx="0" cy="0" rx="14" ry="8" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
                    <ellipse cx="0" cy="0" rx="6" ry="2.2" fill="#052E16" />
                  </g>
                ))}
              </>
            )}
            {specimen === 'crystal' && (
              <>
                <rect width="200" height="120" fill="#0F172A" />
                {[40, 85, 130].map((cx, i) => (
                  <rect key={i} x={cx} y={25 + i * 12} width="26" height="26" transform={`rotate(${i * 18} ${cx + 13} ${38 + i * 12})`} fill="#BAE6FD" opacity="0.85" stroke="#38BDF8" strokeWidth="2" />
                ))}
              </>
            )}
            {specimen === 'microbe' && (
              <>
                <rect width="200" height="120" fill="#1E1B4B" />
                <ellipse cx="95" cy="58" rx="34" ry="18" fill="#34D399" opacity="0.85" stroke="#A7F3D0" strokeWidth="2" />
                <circle cx="88" cy="56" r="6" fill="#065F46" />
                <circle cx="110" cy="60" r="4" fill="#FDE047" />
              </>
            )}
          </g>
        </svg>
        <div
          style={{ left: `${focusPos.x}%`, top: `${focusPos.y}%` }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-amber-300 shadow-[0_0_0_9999px_rgba(0,0,0,0.22)]"
        />
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[11px] font-black tabular-nums">
          {formatNum(zoom.toFixed(1), numeralMode)}x
        </div>
      </div>

      <label className="block text-xs font-bold">
        {isAr ? `قوة التكبير: ${formatNum(zoom.toFixed(1), numeralMode)}x` : `Magnification: ${zoom.toFixed(1)}x`}
        <input type="range" min={1} max={6} step={0.5} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full" />
      </label>
    </div>
  );
};

export const ScienceStatesCyclesWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'matter' | 'water'>('matter');
  const [stateOfMatter, setStateOfMatter] = useState<'solid' | 'liquid' | 'gas'>('solid');
  const [cycleStep, setCycleStep] = useState(0);

  const waterSteps = [
    { icon: '☀️', ar: 'التبخر: تسخن الشمس مياه البحار فيتصاعد البخار.', en: 'Evaporation: Sun heats water into vapor.' },
    { icon: '☁️', ar: 'التكثف: يبرد البخار في السماء مكوناً السحب.', en: 'Condensation: Vapor cools into clouds.' },
    { icon: '🌧️', ar: 'الهطول: تسقط الأمطار والثلوج إلى الأرض.', en: 'Precipitation: Rain/snow falls back to Earth.' },
    { icon: '🌊', ar: 'التجمع والجريان: تعود المياه للأنهار والبحار.', en: 'Collection: Water returns to rivers & seas.' },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setTab('matter')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === 'matter' ? 'bg-teal-600 text-white border-teal-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
        >
          ⚛️ {isAr ? 'حالات المادة الثلاث' : 'States of Matter'}
        </button>
        <button
          type="button"
          onClick={() => setTab('water')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === 'water' ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
        >
          🌧️ {isAr ? 'دورة الماء والحياة' : 'Water / Life Cycle'}
        </button>
      </div>

      {tab === 'matter' ? (
        <div className="space-y-2.5">
          <div className="flex gap-1.5">
            {[
              { id: 'solid' as const, ar: '🧊 صلب', en: '🧊 Solid' },
              { id: 'liquid' as const, ar: '💧 سائل', en: '💧 Liquid' },
              { id: 'gas' as const, ar: '💨 غاز', en: '💨 Gas' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setStateOfMatter(m.id);
                }}
                className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${stateOfMatter === m.id ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
              >
                {isAr ? m.ar : m.en}
              </button>
            ))}
          </div>
          <svg viewBox="0 0 180 90" className="w-full h-36 rounded-2xl bg-slate-900 border border-slate-700">
            {Array.from({ length: 12 }).map((_, i) => {
              const col = i % 4;
              const row = Math.floor(i / 4);
              const cx = stateOfMatter === 'solid' ? 54 + col * 22 : stateOfMatter === 'liquid' ? 35 + col * 32 + (row % 2) * 8 : 22 + ((i * 37) % 136);
              const cy = stateOfMatter === 'solid' ? 24 + row * 22 : stateOfMatter === 'liquid' ? 46 + row * 15 : 18 + ((i * 29) % 56);
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r="7.5"
                  fill={stateOfMatter === 'solid' ? '#38BDF8' : stateOfMatter === 'liquid' ? '#34D399' : '#F472B6'}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              );
            })}
          </svg>
          <div className="text-xs font-bold text-center">
            {stateOfMatter === 'solid'
              ? isAr ? 'جزيئات متراصة وثابتة الشكل والحجم.' : 'Tightly packed particles; fixed shape & volume.'
              : stateOfMatter === 'liquid'
              ? isAr ? 'جزيئات متقاربة تنزلق وتأخذ شكل الإناء.' : 'Close particles that slide and take container shape.'
              : isAr ? 'جزيئات متباعدة تتحرك بحرية وتملأ الحيز.' : 'Spread-out particles moving freely to fill space.'}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            {waterSteps.map((st, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCycleStep(idx);
                }}
                className={`p-2.5 rounded-2xl border text-start transition-all ${
                  cycleStep === idx ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="text-xl">{st.icon}</div>
                <div className="text-xs font-bold mt-1">{isAr ? st.ar : st.en}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. PHYSICS TOOLS (4)
 * ==========================================================================*/

export const PhysicsVectorsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [f1, setF1] = useState(40);
  const [a1, setA1] = useState(0);
  const [f2, setF2] = useState(30);
  const [a2, setA2] = useState(90);

  const rad1 = (a1 * Math.PI) / 180;
  const rad2 = (a2 * Math.PI) / 180;
  const rx = f1 * Math.cos(rad1) + f2 * Math.cos(rad2);
  const ry = f1 * Math.sin(rad1) + f2 * Math.sin(rad2);
  const resMag = Math.hypot(rx, ry);
  const resAng = Math.round((Math.atan2(ry, rx) * 180) / Math.PI);

  const scale = 1.25;
  const cx = 130;
  const cy = 90;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <svg viewBox="0 0 260 180" className="w-full h-44 rounded-2xl bg-slate-900 border border-violet-700">
        <defs>
          <marker id="arrB" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#38BDF8" /></marker>
          <marker id="arrG" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#34D399" /></marker>
          <marker id="arrR" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#F43F5E" /></marker>
        </defs>
        <line x1="15" y1={cy} x2="245" y2={cy} stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <line x1={cx} y1="10" x2={cx} y2="170" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <line x1={cx} y1={cy} x2={cx + f1 * scale * Math.cos(rad1)} y2={cy - f1 * scale * Math.sin(rad1)} stroke="#38BDF8" strokeWidth="3" markerEnd="url(#arrB)" />
        <line x1={cx} y1={cy} x2={cx + f2 * scale * Math.cos(rad2)} y2={cy - f2 * scale * Math.sin(rad2)} stroke="#34D399" strokeWidth="3" markerEnd="url(#arrG)" />
        <line x1={cx} y1={cy} x2={cx + rx * scale} y2={cy - ry * scale} stroke="#F43F5E" strokeWidth="3.5" strokeDasharray="5 2" markerEnd="url(#arrR)" />
      </svg>

      <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-xs font-black text-center tabular-nums">
        {isAr
          ? `المحصلة R = ${formatNum(resMag.toFixed(1), numeralMode)} N · الزاوية = ${formatNum(resAng, numeralMode)}°`
          : `Resultant R = ${resMag.toFixed(1)} N · Angle = ${resAng}°`}
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label>F1 ({formatNum(f1, numeralMode)} N)<input type="range" min={0} max={70} value={f1} onChange={(e) => setF1(Number(e.target.value))} className="w-full" /></label>
        <label>θ1 ({formatNum(a1, numeralMode)}°)<input type="range" min={0} max={360} value={a1} onChange={(e) => setA1(Number(e.target.value))} className="w-full" /></label>
        <label>F2 ({formatNum(f2, numeralMode)} N)<input type="range" min={0} max={70} value={f2} onChange={(e) => setF2(Number(e.target.value))} className="w-full" /></label>
        <label>θ2 ({formatNum(a2, numeralMode)}°)<input type="range" min={0} max={360} value={a2} onChange={(e) => setA2(Number(e.target.value))} className="w-full" /></label>
      </div>
    </div>
  );
};

export const PhysicsPendulumWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [lengthM, setLengthM] = useState(1.2);
  const [maxAngle, setMaxAngle] = useState(30);
  const [running, setRunning] = useState(true);
  const [angleNow, setAngleNow] = useState(30);

  const period = 2 * Math.PI * Math.sqrt(lengthM / 9.8);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - t0) / 1000;
      const omega = (2 * Math.PI) / period;
      setAngleNow(maxAngle * Math.cos(omega * elapsed));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, period, maxAngle]);

  const lenPx = 45 + lengthM * 36;
  const rad = (angleNow * Math.PI) / 180;
  const bobX = 110 + lenPx * Math.sin(rad);
  const bobY = 18 + lenPx * Math.cos(rad);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <svg viewBox="0 0 220 155" className="w-full h-44 rounded-2xl bg-slate-900 border border-violet-700">
        <line x1="60" y1="18" x2="160" y2="18" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
        <line x1="110" y1="18" x2={bobX} y2={bobY} stroke="#E2E8F0" strokeWidth="2.2" />
        <circle cx="110" cy="18" r="4" fill="#F59E0B" />
        <circle cx={bobX} cy={bobY} r="12" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
      </svg>

      <div className="flex items-center justify-between text-xs font-black px-2 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 tabular-nums">
        <span>
          {isAr
            ? `الزمن الدوري T = ${formatNum(period.toFixed(2), numeralMode)} s`
            : `Period T = ${period.toFixed(2)} s`}
        </span>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="px-3 py-1 rounded-lg bg-violet-600 text-white"
        >
          {running ? (isAr ? 'إيقاف' : 'Pause') : isAr ? 'تشغيل' : 'Play'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label>{isAr ? `الطول: ${formatNum(lengthM.toFixed(1), numeralMode)} m` : `Length: ${lengthM.toFixed(1)} m`}<input type="range" min={0.4} max={2.5} step={0.1} value={lengthM} onChange={(e) => setLengthM(Number(e.target.value))} className="w-full" /></label>
        <label>{isAr ? `الزاوية: ${formatNum(maxAngle, numeralMode)}°` : `Angle: ${maxAngle}°`}<input type="range" min={5} max={50} value={maxAngle} onChange={(e) => setMaxAngle(Number(e.target.value))} className="w-full" /></label>
      </div>
    </div>
  );
};

export const PhysicsCircuitWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [closed, setClosed] = useState(true);
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(4);

  const current = closed ? voltage / resistance : 0;
  const glow = Math.min(1, current / 3);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <svg viewBox="0 0 240 135" className="w-full h-40 rounded-2xl bg-slate-900 border border-slate-700">
        {/* Wire Loop */}
        <rect x="35" y="25" width="170" height="85" rx="14" fill="none" stroke={closed ? '#38BDF8' : '#64748B'} strokeWidth="4" />
        {/* Battery */}
        <rect x="23" y="54" width="24" height="26" fill="#0F172A" />
        <line x1="25" y1="62" x2="45" y2="62" stroke="#F59E0B" strokeWidth="4" />
        <line x1="30" y1="71" x2="40" y2="71" stroke="#F59E0B" strokeWidth="2.5" />
        {/* Switch */}
        <rect x="92" y="16" width="56" height="18" fill="#0F172A" />
        <circle cx="98" cy="25" r="3.5" fill="#E2E8F0" />
        <circle cx="142" cy="25" r="3.5" fill="#E2E8F0" />
        <line x1="98" y1="25" x2={closed ? 142 : 134} y2={closed ? 25 : 10} stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
        {/* Bulb */}
        <circle cx="205" cy="67" r="18" fill={closed ? `rgba(250,204,21,${0.25 + glow * 0.75})` : '#1E293B'} stroke="#FACC15" strokeWidth="2.5" />
        <text x="205" y="72" textAnchor="middle" fontSize="14">💡</text>
        {/* Resistor */}
        <rect x="94" y="102" width="52" height="16" rx="4" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
        <text x="120" y="113" textAnchor="middle" fontSize="8" fill="#FFFFFF" fontWeight="bold">{resistance}Ω</text>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setClosed((v) => !v);
          }}
          className={`px-3 py-1.5 rounded-xl text-white ${closed ? 'bg-emerald-600' : 'bg-rose-600'}`}
        >
          {closed ? (isAr ? 'المفتاح مغلق (تيار يسري)' : 'Switch Closed (ON)') : isAr ? 'المفتاح مفتوح (متوقف)' : 'Switch Open (OFF)'}
        </button>
        <span className="tabular-nums text-sky-700 dark:text-sky-300">
          I = {formatNum(current.toFixed(2), numeralMode)} A
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label>{isAr ? `الجهد: ${formatNum(voltage, numeralMode)} V` : `Voltage: ${voltage} V`}<input type="range" min={1.5} max={12} step={1.5} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="w-full" /></label>
        <label>{isAr ? `المقاومة: ${formatNum(resistance, numeralMode)} Ω` : `Resistance: ${resistance} Ω`}<input type="range" min={1} max={12} value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="w-full" /></label>
      </div>
    </div>
  );
};

export const PhysicsOpticsWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [mode, setMode] = useState<'prism' | 'lens'>('prism');
  const [angle, setAngle] = useState(25);
  const [focal, setFocal] = useState(55);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setMode('prism')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${mode === 'prism' ? 'bg-violet-600 text-white border-violet-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
        >
          🔺 {isAr ? 'منشور وتحلل الضوء' : 'Prism Dispersion'}
        </button>
        <button
          type="button"
          onClick={() => setMode('lens')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${mode === 'lens' ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
        >
          🔍 {isAr ? 'عدسة محدبة والبؤرة' : 'Converging Lens'}
        </button>
      </div>

      <svg viewBox="0 0 260 135" className="w-full h-40 rounded-2xl bg-slate-950 border border-slate-700">
        {mode === 'prism' ? (
          <>
            <polygon points="125,22 75,112 175,112" fill="rgba(186,230,253,0.22)" stroke="#7DD3FC" strokeWidth="2.5" />
            <line x1="15" y1={72 + (angle - 25) * 0.6} x2="98" y2="70" stroke="#FFFFFF" strokeWidth="3" />
            {['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6'].map((col, idx) => (
              <line
                key={col}
                x1="146"
                y1="72"
                x2="250"
                y2={42 + idx * 14 + (angle - 25) * 0.4}
                stroke={col}
                strokeWidth="2.5"
              />
            ))}
          </>
        ) : (
          <>
            <line x1="10" y1="68" x2="250" y2="68" stroke="rgba(255,255,255,0.25)" strokeDasharray="3 3" />
            <ellipse cx="120" cy="68" rx="12" ry="52" fill="rgba(125,211,252,0.28)" stroke="#38BDF8" strokeWidth="2.5" />
            <circle cx={120 + focal} cy="68" r="4" fill="#FACC15" />
            <text x={120 + focal} y="82" textAnchor="middle" fontSize="9" fill="#FACC15">F</text>
            {[36, 52, 84, 100].map((y, idx) => (
              <polyline
                key={idx}
                points={`15,${y} 120,${y} ${120 + focal * 1.45},${68 + (68 - y) * 0.45}`}
                fill="none"
                stroke="#FDE047"
                strokeWidth="2"
              />
            ))}
          </>
        )}
      </svg>

      {mode === 'prism' ? (
        <label className="block text-xs font-bold">
          {isAr ? `زاوية سقوط الشعاع: ${formatNum(angle, numeralMode)}°` : `Incident Angle: ${angle}°`}
          <input type="range" min={5} max={45} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full" />
        </label>
      ) : (
        <label className="block text-xs font-bold">
          {isAr ? `البعد البؤري: ${formatNum(focal, numeralMode)} mm` : `Focal Length: ${focal} mm`}
          <input type="range" min={30} max={95} value={focal} onChange={(e) => setFocal(Number(e.target.value))} className="w-full" />
        </label>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. CHEMISTRY TOOLS (3)
 * ==========================================================================*/

const ELEMENTS = [
  { z: 1, sym: 'H', ar: 'هيدروجين', en: 'Hydrogen', mass: '1.008', group: '1', stateAr: 'غاز', stateEn: 'Gas', shells: [1] },
  { z: 2, sym: 'He', ar: 'هيليوم', en: 'Helium', mass: '4.003', group: '18', stateAr: 'غاز نبيل', stateEn: 'Noble Gas', shells: [2] },
  { z: 6, sym: 'C', ar: 'كربون', en: 'Carbon', mass: '12.01', group: '14', stateAr: 'صلب لافلز', stateEn: 'Solid', shells: [2, 4] },
  { z: 7, sym: 'N', ar: 'نيتروجين', en: 'Nitrogen', mass: '14.01', group: '15', stateAr: 'غاز', stateEn: 'Gas', shells: [2, 5] },
  { z: 8, sym: 'O', ar: 'أكسجين', en: 'Oxygen', mass: '16.00', group: '16', stateAr: 'غاز', stateEn: 'Gas', shells: [2, 6] },
  { z: 11, sym: 'Na', ar: 'صوديوم', en: 'Sodium', mass: '22.99', group: '1', stateAr: 'فلز صلب', stateEn: 'Metal', shells: [2, 8, 1] },
  { z: 12, sym: 'Mg', ar: 'ماغنسيوم', en: 'Magnesium', mass: '24.31', group: '2', stateAr: 'فلز صلب', stateEn: 'Metal', shells: [2, 8, 2] },
  { z: 17, sym: 'Cl', ar: 'كلور', en: 'Chlorine', mass: '35.45', group: '17', stateAr: 'غاز هالوجين', stateEn: 'Gas', shells: [2, 8, 7] },
  { z: 20, sym: 'Ca', ar: 'كالسيوم', en: 'Calcium', mass: '40.08', group: '2', stateAr: 'فلز قلوي', stateEn: 'Metal', shells: [2, 8, 8, 2] },
  { z: 26, sym: 'Fe', ar: 'حديد', en: 'Iron', mass: '55.85', group: '8', stateAr: 'فلز انتقالي', stateEn: 'Metal', shells: [2, 8, 14, 2] },
  { z: 29, sym: 'Cu', ar: 'نحاس', en: 'Copper', mass: '63.55', group: '11', stateAr: 'فلز انتقالي', stateEn: 'Metal', shells: [2, 8, 18, 1] },
  { z: 79, sym: 'Au', ar: 'ذهب', en: 'Gold', mass: '196.97', group: '11', stateAr: 'فلز ثمين', stateEn: 'Metal', shells: [2, 8, 18, 32, 18, 1] },
];

export const ChemistryPeriodicWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [el, setEl] = useState(ELEMENTS[2]);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
        {ELEMENTS.map((item) => (
          <button
            key={item.sym}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setEl(item);
            }}
            className={`p-2 rounded-xl border text-center transition-all ${
              el.sym === item.sym
                ? 'bg-pink-600 text-white border-pink-700 shadow-sm'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-pink-400'
            }`}
          >
            <div className="text-[10px] font-bold opacity-80 tabular-nums">{formatNum(item.z, numeralMode)}</div>
            <div className="text-base font-black">{item.sym}</div>
          </button>
        ))}
      </div>

      <div className="p-3 rounded-2xl bg-pink-50/70 dark:bg-slate-800 border border-pink-200 dark:border-pink-800 flex items-center justify-between gap-4">
        <div className="space-y-1 text-xs">
          <div className="text-xl font-black text-pink-700 dark:text-pink-300">
            {el.sym} — {isAr ? el.ar : el.en}
          </div>
          <div className="font-bold tabular-nums">
            {isAr ? `العدد الذري: ${formatNum(el.z, numeralMode)}` : `Atomic #: ${el.z}`} ·{' '}
            {isAr ? `الكتلة: ${formatNum(el.mass, numeralMode)}` : `Mass: ${el.mass}`}
          </div>
          <div className="font-bold">
            {isAr ? `المجموعة: ${formatNum(el.group, numeralMode)} · الحالة: ${el.stateAr}` : `Group: ${el.group} · ${el.stateEn}`}
          </div>
          <div className="font-bold text-indigo-600 dark:text-indigo-300 tabular-nums">
            {isAr ? `التوزيع الإلكتروني: ${el.shells.map((s) => formatNum(s, numeralMode)).join(' , ')}` : `Shells: ${el.shells.join(', ')}`}
          </div>
        </div>

        {/* Mini Bohr Shells */}
        <svg viewBox="0 0 80 80" className="w-20 h-20 shrink-0">
          <circle cx="40" cy="40" r="8" fill="#DB2777" />
          <text x="40" y="43" textAnchor="middle" fontSize="8" fill="#FFF" fontWeight="bold">{el.sym}</text>
          {el.shells.slice(0, 4).map((count, sIdx) => {
            const rad = 14 + sIdx * 7.5;
            return (
              <g key={sIdx}>
                <circle cx="40" cy="40" r={rad} fill="none" stroke="#94A3B8" strokeWidth="1" />
                {Array.from({ length: Math.min(count, 8) }).map((_, ei) => {
                  const a = (ei * Math.PI * 2) / Math.min(count, 8);
                  return <circle key={ei} cx={40 + Math.cos(a) * rad} cy={40 + Math.sin(a) * rad} r="2" fill="#0EA5E9" />;
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

const ATOM_NAMES = ['?', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];

export const ChemistryAtomsMoleculesWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [protons, setProtons] = useState(6);
  const [neutrons, setNeutrons] = useState(6);
  const [electrons, setElectrons] = useState(6);
  const [molecule, setMolecule] = useState<'H2O' | 'CO2' | 'CH4'>('H2O');
  const [tab, setTab] = useState<'atom' | 'mol'>('atom');

  const charge = protons - electrons;
  const symbol = ATOM_NAMES[protons] || `#${protons}`;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setTab('atom')} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === 'atom' ? 'bg-pink-600 text-white border-pink-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>⚛️ {isAr ? 'تركيب الذرة' : 'Build Atom'}</button>
        <button type="button" onClick={() => setTab('mol')} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === 'mol' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>🧬 {isAr ? 'نماذج الجزيئات' : 'Molecules'}</button>
      </div>

      {tab === 'atom' ? (
        <div className="space-y-2.5">
          <div className="p-3 rounded-2xl bg-slate-900 text-white flex items-center justify-around">
            <div className="text-center">
              <div className="text-3xl font-black text-pink-400">{symbol}</div>
              <div className="text-[11px] font-bold tabular-nums">
                {isAr ? `العدد الكتلي: ${formatNum(protons + neutrons, numeralMode)}` : `Mass: ${protons + neutrons}`}
              </div>
              <div className="text-[11px] font-bold text-sky-300 tabular-nums">
                {isAr ? `الشحنة: ${charge > 0 ? '+' : ''}${formatNum(charge, numeralMode)}` : `Charge: ${charge > 0 ? '+' : ''}${charge}`}
              </div>
            </div>
            <svg viewBox="0 0 90 90" className="w-24 h-24">
              <circle cx="45" cy="45" r="24" fill="none" stroke="#475569" strokeDasharray="3 2" />
              <circle cx="45" cy="45" r="36" fill="none" stroke="#475569" strokeDasharray="3 2" />
              <circle cx="45" cy="45" r="10" fill="#EC4899" />
              {Array.from({ length: electrons }).map((_, i) => {
                const rad = i < 2 ? 24 : 36;
                const count = i < 2 ? Math.min(electrons, 2) : electrons - 2;
                const idx = i < 2 ? i : i - 2;
                const a = (idx * Math.PI * 2) / Math.max(1, count);
                return <circle key={i} cx={45 + Math.cos(a) * rad} cy={45 + Math.sin(a) * rad} r="3" fill="#38BDF8" />;
              })}
            </svg>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs font-bold text-center">
            {[
              { label: isAr ? 'بروتون (+)' : 'Protons', val: protons, set: setProtons, max: 10, min: 1 },
              { label: isAr ? 'نيوترون (0)' : 'Neutrons', val: neutrons, set: setNeutrons, max: 12, min: 0 },
              { label: isAr ? 'إلكترون (-)' : 'Electrons', val: electrons, set: setElectrons, max: 10, min: 0 },
            ].map((row, idx) => (
              <div key={idx} className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div>{row.label}</div>
                <div className="text-base font-black tabular-nums my-1">{formatNum(row.val, numeralMode)}</div>
                <div className="flex justify-center gap-1">
                  <button type="button" onClick={() => row.set((v) => Math.max(row.min, v - 1))} className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-700">-</button>
                  <button type="button" onClick={() => row.set((v) => Math.min(row.max, v + 1))} className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-700">+</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex gap-1.5">
            {(['H2O', 'CO2', 'CH4'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMolecule(m)} className={`flex-1 py-1.5 rounded-xl text-xs font-black border ${molecule === m ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>{m}</button>
            ))}
          </div>
          <svg viewBox="0 0 200 100" className="w-full h-36 rounded-2xl bg-slate-900 border border-indigo-700">
            {molecule === 'H2O' && (
              <>
                <line x1="100" y1="45" x2="65" y2="75" stroke="#94A3B8" strokeWidth="4" />
                <line x1="100" y1="45" x2="135" y2="75" stroke="#94A3B8" strokeWidth="4" />
                <circle cx="100" cy="45" r="18" fill="#EF4444" /><text x="100" y="50" textAnchor="middle" fill="#FFF" fontWeight="bold" fontSize="13">O</text>
                <circle cx="65" cy="75" r="11" fill="#F8FAFC" /><text x="65" y="79" textAnchor="middle" fill="#0F172A" fontWeight="bold" fontSize="10">H</text>
                <circle cx="135" cy="75" r="11" fill="#F8FAFC" /><text x="135" y="79" textAnchor="middle" fill="#0F172A" fontWeight="bold" fontSize="10">H</text>
              </>
            )}
            {molecule === 'CO2' && (
              <>
                <line x1="50" y1="50" x2="150" y2="50" stroke="#94A3B8" strokeWidth="6" />
                <circle cx="100" cy="50" r="16" fill="#475569" /><text x="100" y="54" textAnchor="middle" fill="#FFF" fontWeight="bold" fontSize="12">C</text>
                <circle cx="50" cy="50" r="15" fill="#EF4444" /><text x="50" y="54" textAnchor="middle" fill="#FFF" fontWeight="bold" fontSize="12">O</text>
                <circle cx="150" cy="50" r="15" fill="#EF4444" /><text x="150" y="54" textAnchor="middle" fill="#FFF" fontWeight="bold" fontSize="12">O</text>
              </>
            )}
            {molecule === 'CH4' && (
              <>
                <line x1="100" y1="50" x2="100" y2="18" stroke="#94A3B8" strokeWidth="3" />
                <line x1="100" y1="50" x2="100" y2="82" stroke="#94A3B8" strokeWidth="3" />
                <line x1="100" y1="50" x2="64" y2="50" stroke="#94A3B8" strokeWidth="3" />
                <line x1="100" y1="50" x2="136" y2="50" stroke="#94A3B8" strokeWidth="3" />
                <circle cx="100" cy="50" r="15" fill="#475569" /><text x="100" y="54" textAnchor="middle" fill="#FFF" fontWeight="bold" fontSize="12">C</text>
                {[[100, 18], [100, 82], [64, 50], [136, 50]].map(([x, y], i) => (
                  <g key={i}><circle cx={x} cy={y} r="9" fill="#F8FAFC" /><text x={x} y={y + 3.5} textAnchor="middle" fill="#0F172A" fontWeight="bold" fontSize="9">H</text></g>
                ))}
              </>
            )}
          </svg>
        </div>
      )}
    </div>
  );
};

export const ChemistryBeakerWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [mixture, setMixture] = useState<'acid' | 'neutral' | 'base' | 'fizz'>('neutral');

  const cfg = {
    acid: { ph: 2, color: '#EF4444', ar: 'حمض قوي (ورقة عباد الشمس أحمر)', en: 'Strong Acid (Red Litmus)', fizz: false },
    neutral: { ph: 7, color: '#22C55E', ar: 'محلول متعادل (ماء نقي)', en: 'Neutral Solution (Water)', fizz: false },
    base: { ph: 12, color: '#3B82F6', ar: 'قلوي/قاعدي (ورقة عباد الشمس أزرق)', en: 'Alkaline Base (Blue Litmus)', fizz: false },
    fizz: { ph: 6, color: '#F59E0B', ar: 'تفاعل كربونات + خل (تصاعد غاز CO₂!)', en: 'Baking Soda + Vinegar (CO₂ Fizz!)', fizz: true },
  }[mixture];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-2 gap-1.5 text-xs font-extrabold">
        <button type="button" onClick={() => { soundEngine.playClick(); setMixture('acid'); }} className="py-1.5 rounded-xl bg-rose-100 text-rose-800 border border-rose-300">+ {isAr ? 'حمض + كاشف' : 'Acid + Litmus'}</button>
        <button type="button" onClick={() => { soundEngine.playClick(); setMixture('base'); }} className="py-1.5 rounded-xl bg-sky-100 text-sky-800 border border-sky-300">+ {isAr ? 'قاعدة + كاشف' : 'Base + Litmus'}</button>
        <button type="button" onClick={() => { soundEngine.playClick(); setMixture('neutral'); }} className="py-1.5 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300">💧 {isAr ? 'تعادل' : 'Neutral'}</button>
        <button type="button" onClick={() => { soundEngine.playBubblePop(); setMixture('fizz'); }} className="py-1.5 rounded-xl bg-amber-100 text-amber-800 border border-amber-300">🫧 {isAr ? 'فوران وتفاعل' : 'Fizz Reaction'}</button>
      </div>

      <div className="flex items-center justify-around p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        <svg viewBox="0 0 90 100" className="w-24 h-28">
          <path d="M22,18 L22,84 Q22,90 28,90 L62,90 Q68,90 68,84 L68,18" fill="#FFF" stroke="#475569" strokeWidth="2.5" />
          <rect x="24" y="42" width="42" height="46" rx="4" fill={cfg.color} opacity="0.78" />
          {cfg.fizz &&
            [32, 42, 52, 60].map((cx, i) => (
              <circle key={i} cx={cx} cy={34 - i * 4} r={2.5 + (i % 2)} fill="#FDE047" />
            ))}
        </svg>
        <div className="space-y-1.5 text-xs">
          <div className="text-2xl font-black tabular-nums" style={{ color: cfg.color }}>
            pH = {formatNum(cfg.ph, numeralMode)}
          </div>
          <div className="font-bold max-w-[180px]">{isAr ? cfg.ar : cfg.en}</div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. BIOLOGY TOOLS (2)
 * ==========================================================================*/

export const BiologyCellOrganWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [model, setModel] = useState<'animal' | 'plant'>('plant');
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPart, setSelectedPart] = useState('nucleus');

  const parts = {
    nucleus: { ar: 'النواة: مركز التحكم وتخزين المادة الوراثية DNA.', en: 'Nucleus: Control center storing DNA.' },
    mito: { ar: 'الميتوكوندريا: مصنع إنتاج الطاقة للخلية.', en: 'Mitochondria: Powerhouse producing ATP energy.' },
    chloro: { ar: 'البلاستيدة الخضراء: تقوم بالبناء الضوئي في الخلية النباتية.', en: 'Chloroplast: Carries out photosynthesis in plant cells.' },
    wall: { ar: 'الجدار الخلوي: يمنح الخلية النباتية شكلاً ثابتاً وحماية.', en: 'Cell Wall: Gives plant cell rigid support & shape.' },
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setModel('plant')} className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border ${model === 'plant' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>🌿 {isAr ? 'خلية نباتية' : 'Plant Cell'}</button>
          <button type="button" onClick={() => setModel('animal')} className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border ${model === 'animal' ? 'bg-rose-600 text-white border-rose-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>🧬 {isAr ? 'خلية حيوانية' : 'Animal Cell'}</button>
        </div>
        <label className="text-xs font-bold flex items-center gap-1">
          <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} />
          {isAr ? 'التسميات' : 'Labels'}
        </label>
      </div>

      <svg viewBox="0 0 220 120" className="w-full h-40 rounded-2xl bg-slate-900 border border-emerald-700">
        {model === 'plant' ? (
          <rect x="25" y="15" width="170" height="90" rx="14" fill="#86EFAC" stroke="#15803D" strokeWidth="6" onClick={() => setSelectedPart('wall')} className="cursor-pointer" />
        ) : (
          <ellipse cx="110" cy="60" rx="82" ry="44" fill="#FECDD3" stroke="#E11D48" strokeWidth="4" />
        )}
        <circle cx="80" cy="54" r="18" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2" onClick={() => { soundEngine.playClick(); setSelectedPart('nucleus'); }} className="cursor-pointer" />
        <ellipse cx="145" cy="40" rx="14" ry="7" fill="#F97316" onClick={() => { soundEngine.playClick(); setSelectedPart('mito'); }} className="cursor-pointer" />
        {model === 'plant' && (
          <ellipse cx="142" cy="76" rx="15" ry="8" fill="#16A34A" stroke="#DCFCE7" strokeWidth="1.5" onClick={() => { soundEngine.playClick(); setSelectedPart('chloro'); }} className="cursor-pointer" />
        )}
        {showLabels && (
          <>
            <text x="80" y="57" textAnchor="middle" fontSize="8" fill="#FFF" fontWeight="bold">{isAr ? 'النواة' : 'Nucleus'}</text>
            <text x="145" y="43" textAnchor="middle" fontSize="6.5" fill="#FFF" fontWeight="bold">{isAr ? 'ميتوكوندريا' : 'Mito'}</text>
            {model === 'plant' && <text x="142" y="79" textAnchor="middle" fontSize="6.5" fill="#FFF" fontWeight="bold">{isAr ? 'بلاستيدة' : 'Chloro'}</text>}
          </>
        )}
      </svg>

      <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold">
        {isAr ? parts[selectedPart as keyof typeof parts]?.ar : parts[selectedPart as keyof typeof parts]?.en}
      </div>
    </div>
  );
};

export const BiologyClassifyWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [group, setGroup] = useState<'mammal' | 'bird' | 'reptile' | 'fish'>('mammal');
  const data = {
    mammal: { icon: '🦁', ar: 'الثدييات', en: 'Mammals', skinAr: 'شعر أو فرو', skinEn: 'Hair / Fur', breathAr: 'الرئتين', breathEn: 'Lungs', birthAr: 'تلد وترضع صغارها', birthEn: 'Live birth & milk' },
    bird: { icon: '🦅', ar: 'الطيور', en: 'Birds', skinAr: 'الريش', skinEn: 'Feathers', breathAr: 'الرئتين', breathEn: 'Lungs', birthAr: 'تضع بيضاً له قشرة صلبة', birthEn: 'Hard-shelled eggs' },
    reptile: { icon: '🐢', ar: 'الزواحف', en: 'Reptiles', skinAr: 'حراشف جافة', skinEn: 'Dry scales', breathAr: 'الرئتين', breathEn: 'Lungs', birthAr: 'بيض ذو قشرة جلدية', birthEn: 'Leathery eggs' },
    fish: { icon: '🐟', ar: 'الأسماك', en: 'Fish', skinAr: 'قشور ملساء', skinEn: 'Wet scales', breathAr: 'الخياشيم', breathEn: 'Gills', birthAr: 'بيض في الماء', birthEn: 'Eggs in water' },
  }[group];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-4 gap-1.5">
        {(['mammal', 'bird', 'reptile', 'fish'] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setGroup(g);
            }}
            className={`py-2 rounded-xl text-xs font-extrabold border ${group === g ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
          >
            {g === 'mammal' ? '🦁' : g === 'bird' ? '🦅' : g === 'reptile' ? '🐢' : '🐟'}
          </button>
        ))}
      </div>
      <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 space-y-1.5 text-xs">
        <div className="text-base font-black">{data.icon} {isAr ? data.ar : data.en}</div>
        <div><strong>{isAr ? 'غطاء الجسم:' : 'Body Covering:'}</strong> {isAr ? data.skinAr : data.skinEn}</div>
        <div><strong>{isAr ? 'التنفس:' : 'Breathing:'}</strong> {isAr ? data.breathAr : data.breathEn}</div>
        <div><strong>{isAr ? 'التكاثر:' : 'Reproduction:'}</strong> {isAr ? data.birthAr : data.birthEn}</div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. ICT TOOLS (3)
 * ==========================================================================*/

export const IctBinaryWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [bits, setBits] = useState<number[]>([0, 0, 1, 0, 1, 0, 1, 0]);
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  const decimal = bits.reduce((sum, b, i) => sum + b * weights[i], 0);

  const setFromDecimal = (val: number) => {
    const clamped = Math.max(0, Math.min(255, Math.floor(val || 0)));
    setBits(weights.map((w) => ((clamped & w) > 0 ? 1 : 0)));
  };

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="grid grid-cols-8 gap-1">
        {bits.map((b, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setBits((prev) => prev.map((v, idx) => (idx === i ? (v ? 0 : 1) : v)));
            }}
            className={`p-2 rounded-xl border-2 text-center transition-all ${
              b ? 'bg-cyan-600 text-white border-cyan-800 shadow-sm' : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
            }`}
          >
            <div className="text-[9px] font-bold opacity-75">{weights[i]}</div>
            <div className="text-lg font-black tabular-nums">{b}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <div className="text-[10px] font-bold text-slate-500">{isAr ? 'العشري' : 'Decimal'}</div>
          <input
            type="number"
            min={0}
            max={255}
            value={decimal}
            onChange={(e) => setFromDecimal(Number(e.target.value))}
            className="w-full text-center text-lg font-black bg-transparent outline-none tabular-nums"
          />
        </div>
        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <div className="text-[10px] font-bold text-slate-500">{isAr ? 'الثنائي' : 'Binary'}</div>
          <div className="text-sm font-black font-mono mt-1">{bits.join('')}</div>
        </div>
        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <div className="text-[10px] font-bold text-slate-500">{isAr ? 'ست عشري' : 'Hex'}</div>
          <div className="text-lg font-black font-mono mt-0.5 tabular-nums">
            0x{formatNum(decimal.toString(16).toUpperCase().padStart(2, '0'), numeralMode)}
          </div>
        </div>
      </div>
    </div>
  );
};

export const IctLogicGatesWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [gate, setGate] = useState<'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR'>('AND');
  const [a, setA] = useState<0 | 1>(1);
  const [b, setB] = useState<0 | 1>(0);

  const compute = (ia: 0 | 1, ib: 0 | 1) => {
    if (gate === 'AND') return ia & ib;
    if (gate === 'OR') return ia | ib;
    if (gate === 'NOT') return ia ? 0 : 1;
    if (gate === 'XOR') return ia ^ ib;
    if (gate === 'NOR') return ia | ib ? 0 : 1;
    return ia & ib ? 0 : 1;
  };
  const out = compute(a, b);

  return (
    <div dir="ltr" className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap gap-1.5">
        {(['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setGate(g);
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-black border ${gate === g ? 'bg-cyan-600 text-white border-cyan-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="p-3 rounded-2xl bg-slate-900 text-white flex items-center justify-around gap-3">
        <div className="space-y-2">
          <button type="button" onClick={() => setA(a ? 0 : 1)} className={`block px-3 py-1.5 rounded-xl font-black text-xs ${a ? 'bg-emerald-500' : 'bg-slate-700'}`}>
            A = {a}
          </button>
          {gate !== 'NOT' && (
            <button type="button" onClick={() => setB(b ? 0 : 1)} className={`block px-3 py-1.5 rounded-xl font-black text-xs ${b ? 'bg-emerald-500' : 'bg-slate-700'}`}>
              B = {b}
            </button>
          )}
        </div>

        <div className="px-5 py-3 rounded-2xl bg-cyan-600/30 border-2 border-cyan-400 text-lg font-black">
          {gate}
        </div>

        <div className={`px-4 py-2 rounded-2xl border-2 font-black text-sm ${out ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-slate-800 text-slate-400 border-slate-600'}`}>
          OUT = {out} {out ? '💡' : ''}
        </div>
      </div>

      <div className="text-[11px] font-bold text-center text-slate-500">
        {isAr ? 'اضغط على A و B لتبديل 0 / 1 ومراقبة المخرج الفوري' : 'Click inputs A & B to toggle 0/1 and watch live output'}
      </div>
    </div>
  );
};

export const IctFlowchartWidget: React.FC<SubjectWidgetCommonProps> = ({ language, numeralMode }) => {
  const isAr = language === 'ar';
  const [steps, setSteps] = useState([
    { id: '1', kind: 'start', text: isAr ? 'البداية (Start)' : 'Start' },
    { id: '2', kind: 'process', text: isAr ? 'إدخال الدرجة X' : 'Read Score X' },
    { id: '3', kind: 'decision', text: isAr ? 'هل X >= 50 ؟' : 'Is X >= 50?' },
    { id: '4', kind: 'process', text: isAr ? 'طباعة: ناجح ✓' : 'Print Pass ✓' },
    { id: '5', kind: 'end', text: isAr ? 'النهاية (End)' : 'End' },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5 text-slate-800 dark:text-slate-100">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveIdx((i) => (i + 1) % steps.length);
          }}
          className="px-3 py-1.5 rounded-xl bg-cyan-600 text-white text-xs font-extrabold"
        >
          ▶ {isAr ? 'تشغيل الخطوة التالية' : 'Step Forward'}
        </button>
        <span className="text-xs font-bold text-slate-500 tabular-nums">
          {isAr ? `الخطوة ${formatNum(activeIdx + 1, numeralMode)} / ${formatNum(steps.length, numeralMode)}` : `Step ${activeIdx + 1}/${steps.length}`}
        </span>
      </div>

      <div className="space-y-1.5">
        {steps.map((st, idx) => (
          <div key={st.id} className="flex items-center gap-2">
            <input
              type="text"
              value={st.text}
              onChange={(e) => setSteps((prev) => prev.map((p) => (p.id === st.id ? { ...p, text: e.target.value } : p)))}
              className={`flex-1 px-3 py-1.5 text-xs font-black border-2 transition-all ${
                st.kind === 'start' || st.kind === 'end' ? 'rounded-full' : st.kind === 'decision' ? 'rounded-none skew-x-[-8deg]' : 'rounded-xl'
              } ${
                activeIdx === idx
                  ? 'bg-cyan-600 text-white border-cyan-800 shadow-md scale-[1.02]'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. ACTIVITIES & UNIVERSAL AIDS (4)
 * ==========================================================================*/

export const ActivitiesRoleAssignerWidget: React.FC<SubjectWidgetCommonProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [namesText, setNamesText] = useState(
    isAr ? 'أحمد، سارة، عمر، مريم، يوسف' : 'Omar, Sara, Ali, Mona, Ziad'
  );
  const roles = useMemo(
    () =>
      isAr
        ? [
            { icon: '👑', label: 'قائد المجموعة' },
            { icon: '✍️', label: 'كاتب الملاحظات' },
            { icon: '🎤', label: 'المتحدث الرسمي' },
            { icon: '🔍', label: 'الباحث والمراجع' },
            { icon: '⏱️', label: 'منسق الوقت' },
          ]
        : [
            { icon: '👑', label: 'Team Leader' },
            { icon: '✍️', label: 'Recorder / Writer' },
            { icon: '🎤', label: 'Speaker' },
            { icon: '🔍', label: 'Researcher' },
            { icon: '⏱️', label: 'Timekeeper' },
          ],
    [isAr]
  );
  const [seed, setSeed] = useState(0);

  const students = namesText
    .split(/[،,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        <input
          type="text"
          value={namesText}
          onChange={(e) => setNamesText(e.target.value)}
          className="flex-1 px-2.5 py-1.5 rounded-xl border border-orange-300 dark:border-orange-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
        />
        <button
          type="button"
          onClick={() => {
            soundEngine.playCheck();
            setSeed((s) => s + 1);
          }}
          className="px-3 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-extrabold whitespace-nowrap"
        >
          🎲 {isAr ? 'توزيع الأدوار' : 'Shuffle Roles'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {roles.map((r, idx) => {
          const assigned = students.length > 0 ? students[(idx + seed) % students.length] : '—';
          return (
            <div key={idx} className="p-2.5 rounded-2xl bg-orange-50/70 dark:bg-slate-800 border border-orange-200 dark:border-orange-800 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold">{r.icon} {r.label}</span>
              <span className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-orange-300 text-xs font-black text-orange-700 dark:text-orange-300">
                {assigned}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ActivitiesScoreboardWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [teams, setTeams] = useState([
    { id: '1', name: isAr ? 'فريق النسور' : 'Eagles', score: 15, color: '#0EA5E9' },
    { id: '2', name: isAr ? 'فريق النجوم' : 'Stars', score: 12, color: '#F59E0B' },
    { id: '3', name: isAr ? 'فريق الرواد' : 'Pioneers', score: 18, color: '#10B981' },
  ]);
  const [energy, setEnergy] = useState(80);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-amber-800 space-y-1">
        <div className="flex items-center justify-between text-xs font-black">
          <span>🔥 {isAr ? 'مقياس حماس الفصل' : 'Class Energy Meter'}</span>
          <span className="tabular-nums">{formatNum(energy, numeralMode)}%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 transition-all" style={{ width: `${energy}%` }} />
        </div>
        <input type="range" min={0} max={100} value={energy} onChange={(e) => setEnergy(Number(e.target.value))} className="w-full" />
      </div>

      <div className="space-y-2">
        {teams.map((t) => (
          <div key={t.id} className="p-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
            <input
              type="text"
              value={t.name}
              onChange={(e) => setTeams((prev) => prev.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))}
              className="font-black text-xs bg-transparent outline-none flex-1 min-w-0"
              style={{ color: t.color }}
            />
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setTeams((p) => p.map((x) => (x.id === t.id ? { ...x, score: Math.max(0, x.score - 1) } : x)))} className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-700 font-black">-</button>
              <span className="min-w-[36px] text-center font-black text-base tabular-nums">{formatNum(t.score, numeralMode)}</span>
              <button type="button" onClick={() => { soundEngine.playStar(); setTeams((p) => p.map((x) => (x.id === t.id ? { ...x, score: x.score + 1 } : x))); }} className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-black">+</button>
              <button type="button" onClick={() => { soundEngine.playCelebration(); setTeams((p) => p.map((x) => (x.id === t.id ? { ...x, score: x.score + 5 } : x))); }} className="px-2 h-7 rounded-lg bg-amber-500 text-slate-950 font-black text-xs">+5</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const UniversalQaCompareWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  hideResult,
  onInsertText,
}) => {
  const isAr = language === 'ar';
  const [mode, setMode] = useState<'qa' | 'compare'>('qa');
  const [question, setQuestion] = useState(isAr ? 'ما الفرق بين المربع والمستطيل؟' : 'What is the difference between a square and a rectangle?');
  const [answer, setAnswer] = useState(isAr ? 'المربع أضلاعه الأربعة متساوية، أما المستطيل فكل ضلعين متقابلين متساويان.' : 'A square has 4 equal sides; a rectangle has equal opposite sides.');
  const [flipped, setFlipped] = useState(false);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setMode('qa')} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${mode === 'qa' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>❓ {isAr ? 'بطاقة سؤال وجواب' : 'Q & A Card'}</button>
        <button type="button" onClick={() => setMode('compare')} className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${mode === 'compare' ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>⚖️ {isAr ? 'مقارنة مزدوجة' : 'Side-by-Side'}</button>
      </div>

      {mode === 'qa' ? (
        <div className="space-y-2">
          <div
            onClick={() => {
              soundEngine.playClick();
              setFlipped((v) => !v);
            }}
            className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 dark:from-slate-800 dark:to-indigo-950/60 border-2 border-indigo-300 dark:border-indigo-700 cursor-pointer text-center space-y-2"
          >
            <div className="text-[10px] font-black text-indigo-600 dark:text-indigo-400">
              {flipped ? (isAr ? 'الإجابة النموذجية (اضغط للرجوع)' : 'Answer (Tap to flip)') : isAr ? 'السؤال (اضغط لكشف الإجابة)' : 'Question (Tap to reveal)'}
            </div>
            <div className="text-sm font-black">
              {flipped ? (hideResult ? '••••••' : answer) : question}
            </div>
          </div>
          <input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} className="w-full px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold" />
          <input type="text" value={answer} onChange={(e) => setAnswer(e.target.value)} className="w-full px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={4} className="p-2.5 rounded-2xl border-2 border-sky-300 dark:border-sky-700 bg-sky-50/60 dark:bg-slate-800 text-xs font-bold" />
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={4} className="p-2.5 rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-slate-800 text-xs font-bold" />
        </div>
      )}

      {onInsertText && (
        <button
          type="button"
          onClick={() => onInsertText(`${question}\n${answer}`)}
          className="w-full py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
        >
          + {isAr ? 'إدراج على السبورة' : 'Insert to Board'}
        </button>
      )}
    </div>
  );
};

export const UniversalQuickTimerWidget: React.FC<SubjectWidgetCommonProps> = ({
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!running) return;
    const iv = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          soundEngine.playTimerAlarm();
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [running]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-3 text-slate-800 dark:text-slate-100">
      <div className="p-3 rounded-2xl bg-slate-900 text-white text-center space-y-2">
        <div className="text-4xl font-black font-mono tabular-nums text-sky-400">
          {formatNum(String(mins).padStart(2, '0'), numeralMode)}:
          {formatNum(String(secs).padStart(2, '0'), numeralMode)}
        </div>
        <div className="flex justify-center gap-1.5 text-xs font-extrabold">
          {[30, 60, 120, 300].map((s) => (
            <button key={s} type="button" onClick={() => { setRunning(false); setSecondsLeft(s); }} className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-700">
              {formatNum(s >= 60 ? `${s / 60}m` : `${s}s`, numeralMode)}
            </button>
          ))}
        </div>
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => { soundEngine.playClick(); setRunning((r) => !r); }} className={`px-4 py-1.5 rounded-xl text-xs font-black ${running ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'}`}>
            {running ? (isAr ? 'إيقاف' : 'Pause') : isAr ? 'بدء' : 'Start'}
          </button>
          <button type="button" onClick={() => { setRunning(false); setSecondsLeft(60); }} className="px-3 py-1.5 rounded-xl bg-slate-700 text-xs font-bold">
            {isAr ? 'إعادة' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Quick Tally Counter */}
      <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between">
        <span className="text-xs font-black">🔢 {isAr ? 'عداد سريع:' : 'Quick Counter:'}</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setCount((c) => Math.max(0, c - 1))} className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border font-black">-</button>
          <span className="min-w-[32px] text-center text-lg font-black tabular-nums">{formatNum(count, numeralMode)}</span>
          <button type="button" onClick={() => { soundEngine.playClick(); setCount((c) => c + 1); }} className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-black">+</button>
        </div>
      </div>
    </div>
  );
};
