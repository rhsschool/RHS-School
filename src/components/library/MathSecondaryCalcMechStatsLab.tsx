import React, { useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';
import {
  evalMathExpr,
  fmtNum,
  MathLabProps,
  normalCdf,
  normalPdf,
  stampMathSummaryCard,
} from './mathLabUtils';

// 1. 3D Vectors & Spatial Geometry
export const Vectors3DGeometryLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [u, setU] = useState<[number, number, number]>([3, 2, 1]);
  const [v, setV] = useState<[number, number, number]>([1, 4, -2]);

  const magU = Math.hypot(u[0], u[1], u[2]);
  const magV = Math.hypot(v[0], v[1], v[2]);
  const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const cross: [number, number, number] = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  const cosTheta = magU > 0 && magV > 0 ? Math.max(-1, Math.min(1, dot / (magU * magV))) : 1;
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;

  // Isometric 3D -> 2D projection
  const proj3D = (x: number, y: number, z: number) => ({
    px: 140 + (y - x * 0.7) * 18,
    py: 120 - z * 18 + x * 8,
  });
  const pu = proj3D(u[0], u[1], u[2]);
  const pv = proj3D(v[0], v[1], v[2]);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'المتجهات والهندسة الفراغية 3D' : '3D Vectors Lab',
        lines: [
          `u = (${u.join(', ')})  |  v = (${v.join(', ')})`,
          `u·v = ${fmtNum(dot, numeralMode)} | u×v = (${cross.join(', ')}) | θ = ${fmtNum(angleDeg, numeralMode, 1)}°`,
        ],
        accent: '#6366F1',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, u, v, dot, cross, angleDeg, isAr, numeralMode, onInsertImage]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
        <svg viewBox="0 0 280 220" className="w-full max-w-[300px] mx-auto">
          <line x1="140" y1="120" x2={proj3D(5, 0, 0).px} y2={proj3D(5, 0, 0).py} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="140" y1="120" x2={proj3D(0, 5, 0).px} y2={proj3D(0, 5, 0).py} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="140" y1="120" x2={proj3D(0, 0, 5).px} y2={proj3D(0, 0, 5).py} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="140" y1="120" x2={pu.px} y2={pu.py} stroke="#0284C7" strokeWidth="3" />
          <circle cx={pu.px} cy={pu.py} r="4.5" fill="#0284C7" />
          <line x1="140" y1="120" x2={pv.px} y2={pv.py} stroke="#059669" strokeWidth="3" />
          <circle cx={pv.px} cy={pv.py} r="4.5" fill="#059669" />
          <text x={pu.px + 6} y={pu.py} fontSize="11" fontWeight="800" fill="#0284C7">u</text>
          <text x={pv.px + 6} y={pv.py} fontSize="11" fontWeight="800" fill="#059669">v</text>
        </svg>
      </div>

      <div className="space-y-2.5 text-xs font-extrabold" dir="ltr">
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 space-y-1.5">
          <div className="text-sky-600">u = ({u.join(', ')})</div>
          <div className="grid grid-cols-3 gap-1.5">
            {u.map((val, i) => (
              <input
                key={i}
                type="number"
                value={val}
                onChange={(e) => setU((prev) => prev.map((x, idx) => (idx === i ? Number(e.target.value) || 0 : x)) as [number, number, number])}
                className="px-2 py-1 rounded border text-center font-mono-num dark:bg-slate-900"
              />
            ))}
          </div>
          <div className="text-emerald-600">v = ({v.join(', ')})</div>
          <div className="grid grid-cols-3 gap-1.5">
            {v.map((val, i) => (
              <input
                key={i}
                type="number"
                value={val}
                onChange={(e) => setV((prev) => prev.map((x, idx) => (idx === i ? Number(e.target.value) || 0 : x)) as [number, number, number])}
                className="px-2 py-1 rounded border text-center font-mono-num dark:bg-slate-900"
              />
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 p-3 font-mono-num space-y-1">
          <div>||u|| = {hideResult ? '?' : fmtNum(magU, numeralMode, 2)} | ||v|| = {hideResult ? '?' : fmtNum(magV, numeralMode, 2)}</div>
          <div>u · v = {hideResult ? '?' : fmtNum(dot, numeralMode)} {Math.abs(dot) < 1e-9 && !hideResult ? '(⊥ Orthogonal)' : ''}</div>
          <div>u × v = {hideResult ? '?' : `(${cross.join(', ')})`}</div>
          <div>θ = {hideResult ? '?' : `${fmtNum(angleDeg, numeralMode, 1)}°`}</div>
        </div>
      </div>
    </div>
  );
};

// 2. Differential Calculus Lab (Limits + Derivative & Tangent Line)
export const DifferentialCalculusLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [expr, setExpr] = useState('x^3 - 3*x');
  const [x0, setX0] = useState(1);

  const fx0 = useMemo(() => evalMathExpr(expr, x0), [expr, x0]);
  const h = 1e-4;
  const fPrime = useMemo(() => (evalMathExpr(expr, x0 + h) - evalMathExpr(expr, x0 - h)) / (2 * h), [expr, x0]);
  const fDouble = useMemo(
    () => (evalMathExpr(expr, x0 + h) - 2 * evalMathExpr(expr, x0) + evalMathExpr(expr, x0 - h)) / (h * h),
    [expr, x0]
  );

  const limLeft = evalMathExpr(expr, x0 - 0.001);
  const limRight = evalMathExpr(expr, x0 + 0.001);

  const mapX = (x: number) => 150 + (x / 4) * 125;
  const mapY = (y: number) => 105 - (y / 5) * 85;

  const curveD = useMemo(() => {
    let d = '';
    let active = false;
    for (let i = 0; i <= 140; i++) {
      const x = -4 + (i / 140) * 8;
      const y = evalMathExpr(expr, x);
      if (!Number.isFinite(y) || Math.abs(y) > 8) {
        active = false;
        continue;
      }
      d += `${active ? 'L' : 'M'}${mapX(x).toFixed(1)},${mapY(y).toFixed(1)} `;
      active = true;
    }
    return d;
  }, [expr]);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'التفاضل: النهايات والمشتقة والمماس' : 'Differential Calculus',
        lines: [
          `f(x) = ${expr}  |  x₀ = ${fmtNum(x0, numeralMode, 2)}`,
          `f(${x0}) = ${fmtNum(fx0, numeralMode, 3)} | f′(${x0}) = ${fmtNum(fPrime, numeralMode, 3)}`,
        ],
        accent: '#E11D48',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, expr, x0, fx0, fPrime, isAr, numeralMode, onInsertImage]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
        <svg viewBox="0 0 300 210" className="w-full max-w-[320px] mx-auto">
          <line x1="15" y1="105" x2="285" y2="105" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="150" y1="15" x2="150" y2="195" stroke="#94A3B8" strokeWidth="1.2" />
          {curveD && <path d={curveD} fill="none" stroke="#2563EB" strokeWidth="2.5" />}
          {!hideResult && Number.isFinite(fx0) && Number.isFinite(fPrime) && (
            <>
              <line
                x1={mapX(x0 - 1.5)}
                y1={mapY(fx0 - 1.5 * fPrime)}
                x2={mapX(x0 + 1.5)}
                y2={mapY(fx0 + 1.5 * fPrime)}
                stroke="#E11D48"
                strokeWidth="2.2"
                strokeDasharray="4 3"
              />
              <circle cx={mapX(x0)} cy={mapY(fx0)} r="5" fill="#E11D48" />
            </>
          )}
        </svg>
      </div>

      <div className="space-y-3 text-xs font-extrabold">
        <div className="space-y-1.5" dir="ltr">
          <input
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono-num text-sm font-black"
          />
          <div className="flex flex-wrap gap-1">
            {['x^3 - 3*x', 'x^2 - 1', 'sin(x)', '(x^2 - 4)/(x - 2)'].map((p) => (
              <button key={p} type="button" onClick={() => setExpr(p)} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono-num text-[11px]">
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
          <div className="flex justify-between">
            <span>{isAr ? 'النقطة x₀:' : 'Point x₀:'}</span>
            <span className="font-mono-num" dir="ltr">{fmtNum(x0, numeralMode, 2)}</span>
          </div>
          <input type="range" min={-3.5} max={3.5} step={0.1} value={x0} onChange={(e) => setX0(Number(e.target.value))} className="w-full accent-rose-600" />
        </div>

        <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-3 font-mono-num space-y-1" dir="ltr">
          <div>f(x₀) = {hideResult ? '?' : fmtNum(fx0, numeralMode, 3)} | lim→x₀ = {hideResult ? '?' : fmtNum((limLeft + limRight) / 2, numeralMode, 3)}</div>
          <div>f′(x₀) = {hideResult ? '?' : fmtNum(fPrime, numeralMode, 3)} ({fPrime > 0.05 ? '↗ Increasing' : fPrime < -0.05 ? '↘ Decreasing' : '★ Critical'})</div>
          <div>f″(x₀) = {hideResult ? '?' : fmtNum(fDouble, numeralMode, 2)} ({fDouble > 0.05 ? '∪ Concave Up' : fDouble < -0.05 ? '∩ Concave Down' : 'Inflection'})</div>
        </div>
      </div>
    </div>
  );
};

// 3. Integral Calculus Lab (Riemann Sums, Area & Volume of Revolution)
export const IntegralCalculusLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [expr, setExpr] = useState('0.25*x^2 + 1');
  const [aBound, setABound] = useState(0);
  const [bBound, setBBound] = useState(3);
  const [nRects, setNRects] = useState(8);

  const lo = Math.min(aBound, bBound);
  const hi = Math.max(aBound, bBound);
  const dx = (hi - lo) / Math.max(1, nRects);

  const riemannRects = useMemo(() => {
    const arr: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < nRects; i++) {
      const xm = lo + (i + 0.5) * dx;
      arr.push({ x: lo + i * dx, y: evalMathExpr(expr, xm) || 0 });
    }
    return arr;
  }, [expr, lo, dx, nRects]);

  const riemannSum = riemannRects.reduce((acc, r) => acc + r.y * dx, 0);

  // Simpson's rule for high-precision definite integral & volume pi * integral(f^2)
  const { exactIntegral, volumeRev } = useMemo(() => {
    const steps = 100;
    const hStep = (hi - lo) / steps;
    if (hStep <= 0) return { exactIntegral: 0, volumeRev: 0 };
    let sumArea = 0;
    let sumVol = 0;
    for (let i = 0; i <= steps; i++) {
      const x = lo + i * hStep;
      const y = evalMathExpr(expr, x) || 0;
      const w = i === 0 || i === steps ? 1 : i % 2 === 0 ? 2 : 4;
      sumArea += w * y;
      sumVol += w * y * y;
    }
    return {
      exactIntegral: (hStep / 3) * sumArea,
      volumeRev: Math.PI * (hStep / 3) * sumVol,
    };
  }, [expr, lo, hi]);

  const mapX = (x: number) => 35 + ((x + 1) / 6) * 230;
  const mapY = (y: number) => 175 - (y / 5) * 145;

  const curveD = useMemo(() => {
    let d = '';
    for (let i = 0; i <= 80; i++) {
      const x = -1 + (i / 80) * 6;
      const y = evalMathExpr(expr, x);
      if (Number.isFinite(y)) d += `${d === '' ? 'M' : 'L'}${mapX(x).toFixed(1)},${mapY(y).toFixed(1)} `;
    }
    return d;
  }, [expr]);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'التكامل والمساحات والحجوم الدورانية' : 'Integral Calculus Lab',
        lines: [
          `∫[${lo}, ${hi}] (${expr}) dx ≈ ${fmtNum(exactIntegral, numeralMode, 3)}`,
          `Riemann (n=${nRects}) = ${fmtNum(riemannSum, numeralMode, 3)} | V_x = ${fmtNum(volumeRev, numeralMode, 2)}`,
        ],
        accent: '#059669',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, lo, hi, expr, exactIntegral, nRects, riemannSum, volumeRev, isAr, numeralMode, onInsertImage]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
        <svg viewBox="0 0 280 200" className="w-full max-w-[310px] mx-auto">
          <line x1="20" y1="175" x2="265" y2="175" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1={mapX(0)} y1="15" x2={mapX(0)} y2="190" stroke="#94A3B8" strokeWidth="1.5" />
          {!hideResult &&
            riemannRects.map((r, idx) => {
              const x0p = mapX(r.x);
              const x1p = mapX(r.x + dx);
              const y0p = mapY(0);
              const y1p = mapY(r.y);
              return (
                <rect
                  key={idx}
                  x={x0p}
                  y={Math.min(y0p, y1p)}
                  width={Math.max(1, x1p - x0p)}
                  height={Math.abs(y0p - y1p)}
                  fill="rgba(16,185,129,0.28)"
                  stroke="#059669"
                  strokeWidth="1"
                />
              );
            })}
          {curveD && <path d={curveD} fill="none" stroke="#0284C7" strokeWidth="2.5" />}
        </svg>
      </div>

      <div className="space-y-2.5 text-xs font-extrabold">
        <input value={expr} onChange={(e) => setExpr(e.target.value)} dir="ltr" className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono-num text-sm font-black" />
        <div className="grid grid-cols-3 gap-2" dir="ltr">
          <div>a = {aBound}<input type="range" min={0} max={4} step={0.5} value={aBound} onChange={(e) => setABound(Number(e.target.value))} className="w-full accent-sky-600" /></div>
          <div>b = {bBound}<input type="range" min={0} max={4.5} step={0.5} value={bBound} onChange={(e) => setBBound(Number(e.target.value))} className="w-full accent-sky-600" /></div>
          <div>n = {nRects}<input type="range" min={2} max={32} value={nRects} onChange={(e) => setNRects(Number(e.target.value))} className="w-full accent-emerald-600" /></div>
        </div>
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 font-mono-num space-y-1" dir="ltr">
          <div>Riemann (n={nRects}): {hideResult ? '?' : fmtNum(riemannSum, numeralMode, 3)}</div>
          <div className="text-emerald-700 dark:text-emerald-300">Exact ∫ f(x)dx: {hideResult ? '?' : fmtNum(exactIntegral, numeralMode, 3)}</div>
          <div className="text-violet-700 dark:text-violet-300">Volume (π∫f²dx): {hideResult ? '?' : fmtNum(volumeRev, numeralMode, 2)}</div>
        </div>
      </div>
    </div>
  );
};

// 4. Dynamics & Mechanics Lab (SUVAT, Inclined Plane FBD, 1D Collisions)
export const DynamicsMechanicsLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'suvat' | 'incline' | 'collision'>('incline');

  // SUVAT
  const [v0, setV0] = useState(4);
  const [acc, setAcc] = useState(2);
  const [timeT, setTimeT] = useState(5);
  const vFinal = v0 + acc * timeT;
  const dispS = v0 * timeT + 0.5 * acc * timeT * timeT;

  // Inclined plane (g = 9.8)
  const [thetaDeg, setThetaDeg] = useState(30);
  const [massKg, setMassKg] = useState(10);
  const [mu, setMu] = useState(0.2);
  const rad = (thetaDeg * Math.PI) / 180;
  const gAcc = 9.8;
  const fParallel = massKg * gAcc * Math.sin(rad);
  const normalN = massKg * gAcc * Math.cos(rad);
  const frictionF = mu * normalN;
  const netForce = Math.max(0, fParallel - frictionF);
  const blockAcc = netForce / massKg;

  // 1D Collision
  const [m1, setM1] = useState(4);
  const [u1, setU1] = useState(6);
  const [m2, setM2] = useState(2);
  const [u2, setU2] = useState(-3);
  const [restE, setRestE] = useState(1); // 1=elastic, 0=inelastic
  const v1After = (m1 * u1 + m2 * u2 + m2 * restE * (u2 - u1)) / (m1 + m2);
  const v2After = (m1 * u1 + m2 * u2 + m1 * restE * (u1 - u2)) / (m1 + m2);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'الديناميكا والميكانيكا' : 'Dynamics & Mechanics Lab',
        lines:
          tab === 'suvat'
            ? [`v₀=${v0}, a=${acc}, t=${timeT} ⇒ v=${fmtNum(vFinal, numeralMode, 2)} m/s, s=${fmtNum(dispS, numeralMode, 2)} m`]
            : tab === 'incline'
            ? [`θ=${thetaDeg}°, m=${massKg}kg, μ=${mu} ⇒ a = ${fmtNum(blockAcc, numeralMode, 2)} m/s²`]
            : [`m₁=${m1}, u₁=${u1}, m₂=${m2}, u₂=${u2}, e=${restE} ⇒ v₁′=${fmtNum(v1After, numeralMode, 2)}, v₂′=${fmtNum(v2After, numeralMode, 2)}`],
        accent: '#EA580C',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, v0, acc, timeT, vFinal, dispS, thetaDeg, massKg, mu, blockAcc, m1, u1, m2, u2, restE, v1After, v2After, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'incline' as const, ar: 'المستوى المائل والاحتكاك', en: 'Inclined Plane FBD' },
          { id: 'suvat' as const, ar: 'معادلات الحركة بعجلة منتظمة', en: 'SUVAT Kinematics' },
          { id: 'collision' as const, ar: 'كمية الحركة والتصادم', en: '1D Momentum & Collisions' },
        ].map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${tab === t.id ? 'bg-orange-600 text-white border-orange-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      {tab === 'incline' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
            <svg viewBox="0 0 260 180" className="w-full max-w-[280px] mx-auto">
              <polygon
                points={`30,155 230,155 230,${(155 - 200 * Math.tan(Math.min(0.85, rad))).toFixed(1)}`}
                fill="rgba(234,88,12,0.14)"
                stroke="#EA580C"
                strokeWidth="2.5"
              />
              <text x="58" y="149" fontSize="11" fontWeight="800" fill="#EA580C">
                θ={thetaDeg}°
              </text>
            </svg>
          </div>
          <div className="space-y-2 text-xs font-extrabold" dir="ltr">
            <div>Angle θ = {thetaDeg}° <input type="range" min={5} max={55} value={thetaDeg} onChange={(e) => setThetaDeg(Number(e.target.value))} className="w-full accent-orange-600" /></div>
            <div>Mass m = {massKg} kg <input type="range" min={1} max={30} value={massKg} onChange={(e) => setMassKg(Number(e.target.value))} className="w-full accent-sky-600" /></div>
            <div>Friction μ = {mu} <input type="range" min={0} max={0.8} step={0.05} value={mu} onChange={(e) => setMu(Number(e.target.value))} className="w-full accent-rose-600" /></div>
            <div className="rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 p-3 font-mono-num space-y-1">
              <div>mg·sinθ = {hideResult ? '?' : fmtNum(fParallel, numeralMode, 2)} N | f = {hideResult ? '?' : fmtNum(frictionF, numeralMode, 2)} N</div>
              <div className="text-orange-700 dark:text-orange-300">a = {hideResult ? '?' : `${fmtNum(blockAcc, numeralMode, 2)} m/s²`}</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'suvat' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3 text-xs font-extrabold" dir="ltr">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>v₀ = {v0} m/s <input type="range" min={0} max={20} value={v0} onChange={(e) => setV0(Number(e.target.value))} className="w-full accent-sky-600" /></div>
            <div>a = {acc} m/s² <input type="range" min={-5} max={10} step={0.5} value={acc} onChange={(e) => setAcc(Number(e.target.value))} className="w-full accent-orange-600" /></div>
            <div>t = {timeT} s <input type="range" min={0} max={12} step={0.5} value={timeT} onChange={(e) => setTimeT(Number(e.target.value))} className="w-full accent-emerald-600" /></div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex justify-between font-mono-num text-sm font-black">
            <span>v = {hideResult ? '?' : `${fmtNum(vFinal, numeralMode, 2)} m/s`}</span>
            <span className="text-orange-600">s = {hideResult ? '?' : `${fmtNum(dispS, numeralMode, 2)} m`}</span>
          </div>
        </div>
      )}

      {tab === 'collision' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3 text-xs font-extrabold" dir="ltr">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <div>m₁(kg)<input type="number" value={m1} onChange={(e) => setM1(Math.max(1, Number(e.target.value) || 1))} className="w-full px-2 py-1 border rounded dark:bg-slate-800" /></div>
            <div>u₁(m/s)<input type="number" value={u1} onChange={(e) => setU1(Number(e.target.value) || 0)} className="w-full px-2 py-1 border rounded dark:bg-slate-800" /></div>
            <div>m₂(kg)<input type="number" value={m2} onChange={(e) => setM2(Math.max(1, Number(e.target.value) || 1))} className="w-full px-2 py-1 border rounded dark:bg-slate-800" /></div>
            <div>u₂(m/s)<input type="number" value={u2} onChange={(e) => setU2(Number(e.target.value) || 0)} className="w-full px-2 py-1 border rounded dark:bg-slate-800" /></div>
            <div>e (0..1)<input type="number" min={0} max={1} step={0.25} value={restE} onChange={(e) => setRestE(Math.max(0, Math.min(1, Number(e.target.value) || 0)))} className="w-full px-2 py-1 border rounded dark:bg-slate-800" /></div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap justify-between font-mono-num">
            <span>P_total = {fmtNum(m1 * u1 + m2 * u2, numeralMode, 2)} kg·m/s</span>
            <span className="text-orange-600">v₁′ = {hideResult ? '?' : fmtNum(v1After, numeralMode, 2)} m/s | v₂′ = {hideResult ? '?' : fmtNum(v2After, numeralMode, 2)} m/s</span>
          </div>
        </div>
      )}
    </div>
  );
};

// 5. Secondary Statistics Lab (Pearson Correlation & Regression + Normal Distribution Z-score)
export const SecondaryStatisticsLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'regression' | 'normal'>('regression');

  // Scatter points
  const [ptsText, setPtsText] = useState('1,2; 2,4; 3,5; 4,7; 5,9');
  const points = useMemo(() => {
    return ptsText
      .split(';')
      .map((pair) => pair.split(',').map((s) => Number(s.trim())))
      .filter((arr) => arr.length === 2 && Number.isFinite(arr[0]) && Number.isFinite(arr[1]));
  }, [ptsText]);

  const statsReg = useMemo(() => {
    const n = points.length;
    if (n < 2) return { r: 0, slope: 0, intercept: 0 };
    const meanX = points.reduce((s, p) => s + p[0], 0) / n;
    const meanY = points.reduce((s, p) => s + p[1], 0) / n;
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    for (const [x, y] of points) {
      sxy += (x - meanX) * (y - meanY);
      sxx += (x - meanX) * (x - meanX);
      syy += (y - meanY) * (y - meanY);
    }
    const slope = sxx > 0 ? sxy / sxx : 0;
    const intercept = meanY - slope * meanX;
    const r = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
    return { r, slope, intercept };
  }, [points]);

  // Normal distribution Z1..Z2
  const [z1, setZ1] = useState(-1);
  const [z2, setZ2] = useState(1);
  const zLow = Math.min(z1, z2);
  const zHigh = Math.max(z1, z2);
  const probZ = Math.max(0, normalCdf(zHigh) - normalCdf(zLow));

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: tab === 'regression' ? (isAr ? 'الارتباط والانحدار الخطي' : 'Correlation & Regression') : isAr ? 'التوزيع الطبيعي المعياري Z' : 'Normal Distribution',
        lines:
          tab === 'regression'
            ? [`r = ${fmtNum(statsReg.r, numeralMode, 3)} | ŷ = ${fmtNum(statsReg.intercept, numeralMode, 2)} + ${fmtNum(statsReg.slope, numeralMode, 2)}x`]
            : [`P(${zLow} ≤ Z ≤ ${zHigh}) = ${fmtNum(probZ * 100, numeralMode, 2)}%`],
        accent: '#0284C7',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, statsReg, zLow, zHigh, probZ, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button type="button" onClick={() => setTab('regression')} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${tab === 'regression' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          {isAr ? 'معامل ارتباط بيرسون والانحدار' : 'Pearson r & Linear Regression'}
        </button>
        <button type="button" onClick={() => setTab('normal')} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${tab === 'normal' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          {isAr ? 'التوزيع الطبيعي والدرجة المعيارية Z' : 'Normal Curve & Z-Scores'}
        </button>
      </div>

      {tab === 'regression' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
            <svg viewBox="0 0 260 190" className="w-full max-w-[280px] mx-auto">
              <line x1="25" y1="165" x2="245" y2="165" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="25" y1="15" x2="25" y2="165" stroke="#94A3B8" strokeWidth="1.5" />
              {!hideResult && (
                <line
                  x1={25}
                  y1={165 - statsReg.intercept * 12}
                  x2={235}
                  y2={165 - (statsReg.intercept + statsReg.slope * 7) * 12}
                  stroke="#0284C7"
                  strokeWidth="2.5"
                />
              )}
              {points.map(([x, y], i) => (
                <circle key={i} cx={25 + x * 30} cy={165 - y * 12} r="4.5" fill="#EA580C" />
              ))}
            </svg>
          </div>
          <div className="space-y-2 text-xs font-extrabold">
            <label className="block">{isAr ? 'نقاط البيانات (x,y; ...):' : 'Data points (x,y; ...):'}</label>
            <input value={ptsText} onChange={(e) => setPtsText(e.target.value)} dir="ltr" className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono-num" />
            <div className="rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 p-3 font-mono-num space-y-1" dir="ltr">
              <div>r = {hideResult ? '?' : fmtNum(statsReg.r, numeralMode, 4)} (R² = {hideResult ? '?' : fmtNum(statsReg.r * statsReg.r, numeralMode, 3)})</div>
              <div>ŷ = {hideResult ? '?' : `${fmtNum(statsReg.intercept, numeralMode, 2)} + ${fmtNum(statsReg.slope, numeralMode, 2)}x`}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
            <svg viewBox="0 0 280 180" className="w-full max-w-[300px] mx-auto">
              <line x1="20" y1="150" x2="260" y2="150" stroke="#94A3B8" strokeWidth="1.5" />
              {!hideResult && (
                <polygon
                  points={
                    `${20 + ((zLow + 3.5) / 7) * 240},150 ` +
                    Array.from({ length: 30 })
                      .map((_, i) => {
                        const z = zLow + (i / 29) * (zHigh - zLow);
                        const px = 20 + ((z + 3.5) / 7) * 240;
                        const py = 150 - normalPdf(z) * 290;
                        return `${px.toFixed(1)},${py.toFixed(1)}`;
                      })
                      .join(' ') +
                    ` ${20 + ((zHigh + 3.5) / 7) * 240},150`
                  }
                  fill="rgba(79,70,229,0.28)"
                />
              )}
              <path
                d={Array.from({ length: 65 })
                  .map((_, i) => {
                    const z = -3.5 + (i / 64) * 7;
                    const px = 20 + ((z + 3.5) / 7) * 240;
                    const py = 150 - normalPdf(z) * 290;
                    return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#4F46E5"
                strokeWidth="2.5"
              />
            </svg>
          </div>
          <div className="space-y-2.5 text-xs font-extrabold" dir="ltr">
            <div>z₁ = {z1} <input type="range" min={-3} max={3} step={0.1} value={z1} onChange={(e) => setZ1(Number(e.target.value))} className="w-full accent-indigo-600" /></div>
            <div>z₂ = {z2} <input type="range" min={-3} max={3} step={0.1} value={z2} onChange={(e) => setZ2(Number(e.target.value))} className="w-full accent-indigo-600" /></div>
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 p-3 font-mono-num">
              P({zLow} ≤ Z ≤ {zHigh}) = {hideResult ? '?' : `${fmtNum(probZ, numeralMode, 4)} (${fmtNum(probZ * 100, numeralMode, 2)}%)`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
