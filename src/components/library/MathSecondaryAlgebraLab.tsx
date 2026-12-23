import React, { useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';
import { evalMathExpr, fmtNum, MathLabProps, stampMathSummaryCard } from './mathLabUtils';

// 1. Secondary Advanced Functions & Linear Programming
export const SecondaryAdvFunctionsLPLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'functions' | 'lp'>('functions');

  // Function family + custom expression
  const [fnExpr, setFnExpr] = useState('x^3 - 3*x');
  const [aParam, setAParam] = useState(1);
  const [hParam, setHParam] = useState(0);
  const [kParam, setKParam] = useState(0);
  const [useFamily, setUseFamily] = useState<'custom' | 'exp' | 'log' | 'abs' | 'rat'>('custom');

  const evalAt = (x: number) => {
    if (useFamily === 'custom') return evalMathExpr(fnExpr, x);
    if (useFamily === 'exp') return aParam * Math.pow(2, x - hParam) + kParam;
    if (useFamily === 'log') return x - hParam > 0 ? aParam * Math.log2(x - hParam) + kParam : NaN;
    if (useFamily === 'abs') return aParam * Math.abs(x - hParam) + kParam;
    return Math.abs(x - hParam) < 0.05 ? NaN : aParam / (x - hParam) + kParam;
  };

  // Linear Programming: max P = px + qy subject to x>=0, y>=0, a1x+b1y<=c1, a2x+b2y<=c2
  const [pObj, setPObj] = useState(5);
  const [qObj, setQObj] = useState(4);
  const [c1x, setC1x] = useState(1);
  const [c1y, setC1y] = useState(1);
  const [c1r, setC1r] = useState(8);
  const [c2x, setC2x] = useState(2);
  const [c2y, setC2y] = useState(1);
  const [c2r, setC2r] = useState(12);

  // Sutherland-Hodgman polygon clipping for half-planes in [0,15]x[0,15]
  const feasibleResult = useMemo(() => {
    let poly: Array<{ x: number; y: number }> = [
      { x: 0, y: 0 },
      { x: 16, y: 0 },
      { x: 16, y: 16 },
      { x: 0, y: 16 },
    ];
    const clipHalfPlane = (
      pts: Array<{ x: number; y: number }>,
      ax: number,
      by: number,
      rhs: number
    ) => {
      if (pts.length === 0) return pts;
      const inside = (pt: { x: number; y: number }) => ax * pt.x + by * pt.y <= rhs + 1e-9;
      const intersect = (p1: { x: number; y: number }, p2: { x: number; y: number }) => {
        const f1 = ax * p1.x + by * p1.y - rhs;
        const f2 = ax * p2.x + by * p2.y - rhs;
        const t = f1 / (f1 - f2 || 1e-9);
        return { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
      };
      const out: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < pts.length; i++) {
        const cur = pts[i];
        const prev = pts[(i + pts.length - 1) % pts.length];
        const curIn = inside(cur);
        const prevIn = inside(prev);
        if (curIn) {
          if (!prevIn) out.push(intersect(prev, cur));
          out.push(cur);
        } else if (prevIn) {
          out.push(intersect(prev, cur));
        }
      }
      return out;
    };
    poly = clipHalfPlane(poly, c1x, c1y, c1r);
    poly = clipHalfPlane(poly, c2x, c2y, c2r);
    const evaluated = poly.map((pt) => ({
      x: Number(pt.x.toFixed(3)),
      y: Number(pt.y.toFixed(3)),
      val: pObj * pt.x + qObj * pt.y,
    }));
    let best = evaluated[0] || null;
    for (const v of evaluated) {
      if (!best || v.val > best.val) best = v;
    }
    return { poly: evaluated, best };
  }, [c1x, c1y, c1r, c2x, c2y, c2r, pObj, qObj]);

  const mapFx = (x: number) => 150 + (x / 6) * 130;
  const mapFy = (y: number) => 105 - (y / 6) * 90;

  const curvePath = useMemo(() => {
    let d = '';
    let drawing = false;
    for (let i = 0; i <= 160; i++) {
      const x = -6 + (i / 160) * 12;
      const y = evalAt(x);
      if (!Number.isFinite(y) || Math.abs(y) > 9) {
        drawing = false;
        continue;
      }
      const px = mapFx(x);
      const py = mapFy(y);
      d += `${drawing ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)} `;
      drawing = true;
    }
    return d;
  }, [fnExpr, aParam, hParam, kParam, useFamily]);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: tab === 'functions' ? (isAr ? 'تحليل الدوال المتقدمة' : 'Advanced Functions') : isAr ? 'البرمجة الخطية' : 'Linear Programming',
        lines:
          tab === 'functions'
            ? [useFamily === 'custom' ? `f(x) = ${fnExpr}` : `Family: ${useFamily} (a=${aParam}, h=${hParam}, k=${kParam})`]
            : [
                `Max P = ${pObj}x + ${qObj}y`,
                feasibleResult.best
                  ? `Optimal: (${fmtNum(feasibleResult.best.x, numeralMode, 2)}, ${fmtNum(feasibleResult.best.y, numeralMode, 2)}) ⇒ P = ${fmtNum(feasibleResult.best.val, numeralMode, 2)}`
                  : 'No feasible region',
              ],
        accent: '#6366F1',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, fnExpr, useFamily, aParam, hParam, kParam, pObj, qObj, feasibleResult.best, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('functions')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'functions' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'الدوال المتقدمة والتحويلات' : 'Advanced Functions & Shifts'}
        </button>
        <button
          type="button"
          onClick={() => setTab('lp')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'lp' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'البرمجة الخطية والمنطقة الممكنة' : 'Linear Programming (Feasible Region)'}
        </button>
      </div>

      {tab === 'functions' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'custom' as const, ar: 'مخصصة f(x)', en: 'Custom f(x)' },
                { id: 'exp' as const, ar: 'أسية a·2^(x-h)+k', en: 'Exponential' },
                { id: 'log' as const, ar: 'لوغاريتمية log₂', en: 'Logarithmic' },
                { id: 'abs' as const, ar: 'قيمة مطلقة |x|', en: 'Absolute |x|' },
                { id: 'rat' as const, ar: 'كسرية a/(x-h)+k', en: 'Rational' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setUseFamily(f.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border ${
                    useFamily === f.id ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isAr ? f.ar : f.en}
                </button>
              ))}
            </div>

            {useFamily === 'custom' ? (
              <div className="space-y-1.5">
                <input
                  value={fnExpr}
                  onChange={(e) => setFnExpr(e.target.value)}
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono-num text-sm font-black"
                />
                <div className="flex flex-wrap gap-1" dir="ltr">
                  {['x^3 - 3*x', 'x^2 - 4', '2^x - 2', 'ln(x+3)', 'abs(x-1)-2'].map((p) => (
                    <button key={p} type="button" onClick={() => setFnExpr(p)} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono-num font-bold">
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2 text-xs font-bold" dir="ltr">
                <div>a = {aParam} <input type="range" min={-3} max={3} step={0.5} value={aParam} onChange={(e) => setAParam(Number(e.target.value) || 1)} className="w-full accent-indigo-600" /></div>
                <div>h ({isAr ? 'إزاحة أفقية' : 'H-shift'}) = {hParam} <input type="range" min={-4} max={4} step={0.5} value={hParam} onChange={(e) => setHParam(Number(e.target.value))} className="w-full accent-sky-600" /></div>
                <div>k ({isAr ? 'إزاحة رأسية' : 'V-shift'}) = {kParam} <input type="range" min={-4} max={4} step={0.5} value={kParam} onChange={(e) => setKParam(Number(e.target.value))} className="w-full accent-emerald-600" /></div>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
            <svg viewBox="0 0 300 210" className="w-full max-w-[320px] mx-auto">
              <line x1="15" y1="105" x2="285" y2="105" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="150" y1="12" x2="150" y2="198" stroke="#94A3B8" strokeWidth="1.5" />
              {curvePath && <path d={curvePath} fill="none" stroke="#4F46E5" strokeWidth="2.5" />}
            </svg>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="space-y-2.5 text-xs font-extrabold" dir="ltr">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 flex items-center gap-1.5">
              <span>Max P =</span>
              <input type="number" value={pObj} onChange={(e) => setPObj(Number(e.target.value) || 0)} className="w-12 px-1 py-0.5 border rounded text-center font-mono-num dark:bg-slate-900" />
              <span>x +</span>
              <input type="number" value={qObj} onChange={(e) => setQObj(Number(e.target.value) || 0)} className="w-12 px-1 py-0.5 border rounded text-center font-mono-num dark:bg-slate-900" />
              <span>y</span>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 flex items-center gap-1.5">
              <input type="number" value={c1x} onChange={(e) => setC1x(Number(e.target.value) || 0)} className="w-11 px-1 py-0.5 border rounded text-center font-mono-num dark:bg-slate-900" />
              <span>x +</span>
              <input type="number" value={c1y} onChange={(e) => setC1y(Number(e.target.value) || 0)} className="w-11 px-1 py-0.5 border rounded text-center font-mono-num dark:bg-slate-900" />
              <span>y ≤</span>
              <input type="number" value={c1r} onChange={(e) => setC1r(Number(e.target.value) || 1)} className="w-12 px-1 py-0.5 border rounded text-center font-mono-num dark:bg-slate-900" />
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 flex items-center gap-1.5">
              <input type="number" value={c2x} onChange={(e) => setC2x(Number(e.target.value) || 0)} className="w-11 px-1 py-0.5 border rounded text-center font-mono-num dark:bg-slate-900" />
              <span>x +</span>
              <input type="number" value={c2y} onChange={(e) => setC2y(Number(e.target.value) || 0)} className="w-11 px-1 py-0.5 border rounded text-center font-mono-num dark:bg-slate-900" />
              <span>y ≤</span>
              <input type="number" value={c2r} onChange={(e) => setC2r(Number(e.target.value) || 1)} className="w-12 px-1 py-0.5 border rounded text-center font-mono-num dark:bg-slate-900" />
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-2.5 text-emerald-800 dark:text-emerald-200 font-mono-num">
              {hideResult ? 'Optimal Value Hidden' : feasibleResult.best ? `Optimal (${fmtNum(feasibleResult.best.x, numeralMode, 2)}, ${fmtNum(feasibleResult.best.y, numeralMode, 2)}) ⇒ Max P = ${fmtNum(feasibleResult.best.val, numeralMode, 2)}` : 'Empty'}
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
            <svg viewBox="0 0 260 210" className="w-full max-w-[280px] mx-auto">
              <line x1="30" y1="180" x2="245" y2="180" stroke="#64748B" strokeWidth="1.5" />
              <line x1="30" y1="15" x2="30" y2="180" stroke="#64748B" strokeWidth="1.5" />
              {feasibleResult.poly.length >= 3 && (
                <polygon
                  points={feasibleResult.poly.map((pt) => `${(30 + pt.x * 13).toFixed(1)},${(180 - pt.y * 10).toFixed(1)}`).join(' ')}
                  fill="rgba(16,185,129,0.28)"
                  stroke="#059669"
                  strokeWidth="2"
                />
              )}
              {!hideResult &&
                feasibleResult.poly.map((pt, idx) => {
                  const isBest = feasibleResult.best && Math.abs(pt.x - feasibleResult.best.x) < 1e-4 && Math.abs(pt.y - feasibleResult.best.y) < 1e-4;
                  return <circle key={idx} cx={30 + pt.x * 13} cy={180 - pt.y * 10} r={isBest ? 5.5 : 3.5} fill={isBest ? '#DC2626' : '#059669'} />;
                })}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};

// 2. Matrices & Determinants Lab (2x2 and 3x3 + Inverse + Cramer)
export const MatricesDeterminantsLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [size, setSize] = useState<2 | 3>(2);
  const [matA, setMatA] = useState<number[][]>([
    [3, 1, 0],
    [2, 4, 1],
    [1, 0, 2],
  ]);
  const [matB, setMatB] = useState<number[][]>([
    [1, 2, 0],
    [0, 3, -1],
    [2, 1, 1],
  ]);
  const [op, setOp] = useState<'add' | 'sub' | 'mul' | 'det' | 'inv'>('det');

  const updateCell = (which: 'A' | 'B', r: number, c: number, val: number) => {
    const setter = which === 'A' ? setMatA : setMatB;
    setter((prev) => prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row)));
  };

  const det2 = (m: number[][]) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const det3 = (m: number[][]) =>
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

  const detA = size === 2 ? det2(matA) : det3(matA);

  const resultMat = useMemo<number[][] | null>(() => {
    if (op === 'det') return null;
    if (op === 'add' || op === 'sub') {
      const sign = op === 'add' ? 1 : -1;
      return Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => matA[r][c] + sign * matB[r][c]));
    }
    if (op === 'mul') {
      return Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) =>
          Array.from({ length: size }, (_, k) => matA[r][k] * matB[k][c]).reduce((a, b) => a + b, 0)
        )
      );
    }
    // Inverse
    if (Math.abs(detA) < 1e-9) return null;
    if (size === 2) {
      return [
        [matA[1][1] / detA, -matA[0][1] / detA],
        [-matA[1][0] / detA, matA[0][0] / detA],
      ];
    }
    const cofactors = Array.from({ length: 3 }, (_, r) =>
      Array.from({ length: 3 }, (_, c) => {
        const sub = [0, 1, 2].filter((i) => i !== r).map((i) => [0, 1, 2].filter((j) => j !== c).map((j) => matA[i][j]));
        const minor = sub[0][0] * sub[1][1] - sub[0][1] * sub[1][0];
        return ((r + c) % 2 === 0 ? 1 : -1) * minor;
      })
    );
    return Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, c) => cofactors[c][r] / detA));
  }, [op, size, matA, matB, detA]);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? `المصفوفات والمحددات (${size}×${size})` : `Matrices & Determinants (${size}×${size})`,
        lines: [
          `det(A) = ${fmtNum(detA, numeralMode, 2)}`,
          resultMat ? resultMat.map((row) => `[ ${row.map((v) => fmtNum(v, numeralMode, 2)).join('  ')} ]`).join(' | ') : '',
        ].filter(Boolean),
        accent: '#7C3AED',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, size, detA, resultMat, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {([2, 3] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={`px-3 py-1 rounded-xl text-xs font-black font-mono-num border ${
                size === s ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {s}×{s}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" dir="ltr">
          {[
            { id: 'add' as const, label: 'A + B' },
            { id: 'sub' as const, label: 'A − B' },
            { id: 'mul' as const, label: 'A × B' },
            { id: 'det' as const, label: 'det(A)' },
            { id: 'inv' as const, label: 'A⁻¹' },
          ].map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setOp(o.id)}
              className={`px-3 py-1 rounded-xl text-xs font-black border ${
                op === o.id ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir="ltr">
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800 p-3">
          <div className="text-xs font-black text-sky-600 mb-2">Matrix A</div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
            {Array.from({ length: size }).map((_, r) =>
              Array.from({ length: size }).map((__, c) => (
                <input
                  key={`${r}-${c}`}
                  type="number"
                  value={matA[r][c]}
                  onChange={(e) => updateCell('A', r, c, Number(e.target.value) || 0)}
                  className="w-full py-1.5 text-center rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-mono-num text-sm font-black"
                />
              ))
            )}
          </div>
        </div>

        {(op === 'add' || op === 'sub' || op === 'mul') && (
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 p-3">
            <div className="text-xs font-black text-emerald-600 mb-2">Matrix B</div>
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
              {Array.from({ length: size }).map((_, r) =>
                Array.from({ length: size }).map((__, c) => (
                  <input
                    key={`${r}-${c}`}
                    type="number"
                    value={matB[r][c]}
                    onChange={(e) => updateCell('B', r, c, Number(e.target.value) || 0)}
                    className="w-full py-1.5 text-center rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-mono-num text-sm font-black"
                  />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 text-center" dir="ltr">
        {hideResult ? (
          <div className="text-sm font-black text-amber-600">{isAr ? 'الناتج مخفي للاختبار' : 'Result Hidden'}</div>
        ) : op === 'det' ? (
          <div className="text-lg font-black font-mono-num text-violet-700 dark:text-violet-300">
            det(A) = {fmtNum(detA, numeralMode, 3)}
          </div>
        ) : resultMat ? (
          <div className="inline-grid gap-2 p-2 rounded-xl bg-white dark:bg-slate-800 border border-violet-300" style={{ gridTemplateColumns: `repeat(${size}, minmax(56px, 1fr))` }}>
            {resultMat.flatMap((row, r) =>
              row.map((val, c) => (
                <div key={`${r}-${c}`} className="py-1 px-2 font-mono-num font-black text-sm text-violet-700 dark:text-violet-300">
                  {fmtNum(val, numeralMode, 2)}
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="text-xs font-black text-rose-600">{isAr ? 'المصفوفة منفردة (det = 0) ليس لها معكوس ضربي' : 'Singular matrix (det = 0), no inverse'}</div>
        )}
      </div>
    </div>
  );
};

// 3. Complex Numbers, Argand Plane & De Moivre's Theorem
export const ComplexNumbersArgandLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [a1, setA1] = useState(3);
  const [b1, setB1] = useState(4);
  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(-2);
  const [mode, setMode] = useState<'ops' | 'demoivre'>('ops');
  const [powN, setPowN] = useState(3);

  const r1 = Math.hypot(a1, b1);
  const theta1 = (Math.atan2(b1, a1) * 180) / Math.PI;
  const sum = { a: a1 + a2, b: b1 + b2 };
  const prod = { a: a1 * a2 - b1 * b2, b: a1 * b2 + b1 * a2 };
  const den2 = a2 * a2 + b2 * b2 || 1;
  const quot = { a: (a1 * a2 + b1 * b2) / den2, b: (b1 * a2 - a1 * b2) / den2 };

  const deMoivreR = Math.pow(r1, powN);
  const deMoivreDeg = theta1 * powN;
  const deMoivreRad = (deMoivreDeg * Math.PI) / 180;
  const dmA = deMoivreR * Math.cos(deMoivreRad);
  const dmB = deMoivreR * Math.sin(deMoivreRad);

  const mapA = (x: number, y: number) => ({ px: 140 + x * 16, py: 110 - y * 16 });
  const p1 = mapA(a1, b1);
  const p2 = mapA(a2, b2);
  const pSum = mapA(sum.a, sum.b);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'الأعداد المركبة ومستوى أرجاند' : 'Complex Numbers & Argand',
        lines: [
          `z₁ = ${a1} + ${b1}i  |  r = ${fmtNum(r1, numeralMode, 2)}, θ = ${fmtNum(theta1, numeralMode, 1)}°`,
          mode === 'ops'
            ? `z₁+z₂ = ${sum.a}+${sum.b}i | z₁·z₂ = ${prod.a}+${prod.b}i`
            : `z₁^${powN} = ${fmtNum(dmA, numeralMode, 2)} + ${fmtNum(dmB, numeralMode, 2)}i`,
        ],
        accent: '#0284C7',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, a1, b1, r1, theta1, mode, sum, prod, powN, dmA, dmB, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button type="button" onClick={() => setMode('ops')} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${mode === 'ops' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          {isAr ? 'العمليات والصورة القطبية' : 'Operations & Polar Form'}
        </button>
        <button type="button" onClick={() => setMode('demoivre')} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${mode === 'demoivre' ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          {isAr ? 'نظرية ديموافر (zⁿ)' : "De Moivre's Theorem (zⁿ)"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
          <svg viewBox="0 0 280 220" className="w-full max-w-[300px] mx-auto">
            <line x1="15" y1="110" x2="265" y2="110" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="140" y1="15" x2="140" y2="205" stroke="#94A3B8" strokeWidth="1.5" />
            <text x="250" y="104" fontSize="9" fill="#64748B">Re</text>
            <text x="145" y="24" fontSize="9" fill="#64748B">Im</text>
            <line x1="140" y1="110" x2={p1.px} y2={p1.py} stroke="#0284C7" strokeWidth="2.5" />
            <circle cx={p1.px} cy={p1.py} r="4.5" fill="#0284C7" />
            {mode === 'ops' && (
              <>
                <line x1="140" y1="110" x2={p2.px} y2={p2.py} stroke="#059669" strokeWidth="2.5" />
                <circle cx={p2.px} cy={p2.py} r="4.5" fill="#059669" />
                {!hideResult && (
                  <>
                    <line x1="140" y1="110" x2={pSum.px} y2={pSum.py} stroke="#7C3AED" strokeWidth="2" strokeDasharray="4 3" />
                    <circle cx={pSum.px} cy={pSum.py} r="4" fill="#7C3AED" />
                  </>
                )}
              </>
            )}
          </svg>
        </div>

        <div className="space-y-2.5 text-xs font-extrabold">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2" dir="ltr">
            <div className="text-sky-600">z₁ = {a1} {b1 >= 0 ? `+ ${b1}` : `− ${Math.abs(b1)}`}i</div>
            <div className="grid grid-cols-2 gap-2">
              <input type="range" min={-5} max={5} value={a1} onChange={(e) => setA1(Number(e.target.value))} className="accent-sky-600" />
              <input type="range" min={-5} max={5} value={b1} onChange={(e) => setB1(Number(e.target.value))} className="accent-sky-600" />
            </div>
            {mode === 'ops' ? (
              <>
                <div className="text-emerald-600">z₂ = {a2} {b2 >= 0 ? `+ ${b2}` : `− ${Math.abs(b2)}`}i</div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="range" min={-5} max={5} value={a2} onChange={(e) => setA2(Number(e.target.value))} className="accent-emerald-600" />
                  <input type="range" min={-5} max={5} value={b2} onChange={(e) => setB2(Number(e.target.value))} className="accent-emerald-600" />
                </div>
              </>
            ) : (
              <div>
                <div className="text-violet-600">n = {powN}</div>
                <input type="range" min={1} max={6} value={powN} onChange={(e) => setPowN(Number(e.target.value))} className="w-full accent-violet-600" />
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800 p-3 font-mono-num space-y-1" dir="ltr">
            <div>Polar z₁: r = {fmtNum(r1, numeralMode, 2)}, θ = {fmtNum(theta1, numeralMode, 1)}°</div>
            {hideResult ? (
              <div className="text-amber-600">?</div>
            ) : mode === 'ops' ? (
              <>
                <div>z₁ + z₂ = {sum.a} {sum.b >= 0 ? `+ ${sum.b}` : `− ${Math.abs(sum.b)}`}i</div>
                <div>z₁ · z₂ = {prod.a} {prod.b >= 0 ? `+ ${prod.b}` : `− ${Math.abs(prod.b)}`}i</div>
                <div>z₁ ÷ z₂ = {fmtNum(quot.a, numeralMode, 2)} {quot.b >= 0 ? `+ ${fmtNum(quot.b, numeralMode, 2)}` : `− ${fmtNum(Math.abs(quot.b), numeralMode, 2)}`}i</div>
              </>
            ) : (
              <div className="text-violet-600">
                z₁^{powN} = {fmtNum(deMoivreR, numeralMode, 1)}(cos {fmtNum(deMoivreDeg, numeralMode, 0)}° + i sin {fmtNum(deMoivreDeg, numeralMode, 0)}°) ≈ {fmtNum(dmA, numeralMode, 2)} + {fmtNum(dmB, numeralMode, 2)}i
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// 4. Sequences & Series Lab (AP, GP, S_n, S_infinity)
export const SequencesSeriesLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [seqType, setSeqType] = useState<'ap' | 'gp'>('ap');
  const [a1, setA1] = useState(2);
  const [stepParam, setStepParam] = useState(3);
  const [nCount, setNCount] = useState(7);

  const terms = useMemo(() => {
    return Array.from({ length: nCount }, (_, i) =>
      seqType === 'ap' ? a1 + i * stepParam : a1 * Math.pow(stepParam, i)
    );
  }, [seqType, a1, stepParam, nCount]);

  const partialSum = terms.reduce((acc, v) => acc + v, 0);
  const infiniteSum = seqType === 'gp' && Math.abs(stepParam) < 1 ? a1 / (1 - stepParam) : null;
  const maxAbs = Math.max(1, ...terms.map((t) => Math.abs(t)));

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: seqType === 'ap' ? (isAr ? 'المتتابعة الحسابية' : 'Arithmetic Sequence') : isAr ? 'المتتابعة الهندسية' : 'Geometric Sequence',
        lines: [
          terms.slice(0, 6).map((v) => fmtNum(v, numeralMode, 2)).join(', '),
          `S_${nCount} = ${fmtNum(partialSum, numeralMode, 2)}${infiniteSum !== null ? ` | S∞ = ${fmtNum(infiniteSum, numeralMode, 2)}` : ''}`,
        ],
        accent: '#059669',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, seqType, terms, nCount, partialSum, infiniteSum, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { setSeqType('ap'); setStepParam(3); }} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${seqType === 'ap' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          {isAr ? 'متتابعة حسابية (aₙ = a₁ + (n-1)d)' : 'Arithmetic (AP)'}
        </button>
        <button type="button" onClick={() => { setSeqType('gp'); setStepParam(0.5); }} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${seqType === 'gp' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          {isAr ? 'متتابعة هندسية (aₙ = a₁ · rⁿ⁻¹)' : 'Geometric (GP)'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-extrabold">
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
          <div>{isAr ? 'الحد الأول a₁:' : 'First term a₁:'} <span className="font-mono-num">{fmtNum(a1, numeralMode)}</span></div>
          <input type="range" min={1} max={12} value={a1} onChange={(e) => setA1(Number(e.target.value))} className="w-full accent-emerald-600" />
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
          <div>{seqType === 'ap' ? (isAr ? 'الأساس d:' : 'Difference d:') : isAr ? 'الأساس r:' : 'Ratio r:'} <span className="font-mono-num">{fmtNum(stepParam, numeralMode, 2)}</span></div>
          <input
            type="range"
            min={seqType === 'ap' ? -5 : -2}
            max={seqType === 'ap' ? 10 : 3}
            step={seqType === 'ap' ? 1 : 0.25}
            value={stepParam}
            onChange={(e) => setStepParam(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
          <div>{isAr ? 'عدد الحدود n:' : 'Terms n:'} <span className="font-mono-num">{fmtNum(nCount, numeralMode)}</span></div>
          <input type="range" min={2} max={12} value={nCount} onChange={(e) => setNCount(Number(e.target.value))} className="w-full accent-violet-600" />
        </div>
      </div>

      {/* Bars */}
      <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex items-end justify-center gap-2 h-32" dir="ltr">
        {terms.map((t, i) => {
          const pct = Math.max(8, Math.round((Math.abs(t) / maxAbs) * 86));
          return (
            <div key={i} className="flex flex-col items-center gap-1 flex-1 max-w-[44px]">
              <span className="text-[10px] font-mono-num font-bold text-slate-600 dark:text-slate-300">{fmtNum(t, numeralMode, 1)}</span>
              <div className={`w-full rounded-t-md ${t >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ height: `${pct}px` }} />
            </div>
          );
        })}
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap justify-between gap-2 text-xs font-black font-mono-num" dir="ltr">
        <span>a_{nCount} = {hideResult ? '?' : fmtNum(terms[terms.length - 1], numeralMode, 3)}</span>
        <span className="text-emerald-600">S_{nCount} = {hideResult ? '?' : fmtNum(partialSum, numeralMode, 3)}</span>
        {infiniteSum !== null && <span className="text-violet-600">S_∞ = {hideResult ? '?' : fmtNum(infiniteSum, numeralMode, 3)}</span>}
      </div>
    </div>
  );
};

// 5. Combinatorics, Binomial Theorem & Conditional Probability Lab
export const CombinatoricsBinomialProbLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'comb' | 'binomial' | 'bayes'>('comb');
  const [nVal, setNVal] = useState(5);
  const [rVal, setRVal] = useState(2);

  // Conditional probability & Bayes
  const [pA, setPA] = useState(0.3);
  const [pBgivenA, setPBgivenA] = useState(0.8);
  const [pBgivenNotA, setPBgivenNotA] = useState(0.2);

  const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
  const safeR = Math.min(rVal, nVal);
  const nPr = fact(nVal) / fact(nVal - safeR);
  const nCr = nPr / fact(safeR);

  const binomialTerms = useMemo(() => {
    const out: string[] = [];
    for (let k = 0; k <= nVal; k++) {
      const coeff = fact(nVal) / (fact(k) * fact(nVal - k));
      const aPow = nVal - k;
      const bPow = k;
      const aStr = aPow === 0 ? '' : aPow === 1 ? 'a' : `a^${aPow}`;
      const bStr = bPow === 0 ? '' : bPow === 1 ? 'b' : `b^${bPow}`;
      out.push(`${coeff === 1 && (aStr || bStr) ? '' : coeff}${aStr}${bStr}`);
    }
    return out;
  }, [nVal]);

  const pB = pA * pBgivenA + (1 - pA) * pBgivenNotA;
  const pAgivenB = pB > 0 ? (pA * pBgivenA) / pB : 0;

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'التباديل والتوافيق والاحتمال الشرطي' : 'Combinatorics, Binomial & Bayes',
        lines:
          tab === 'comb'
            ? [`${nVal}P${safeR} = ${fmtNum(nPr, numeralMode)} | ${nVal}C${safeR} = ${fmtNum(nCr, numeralMode)}`]
            : tab === 'binomial'
            ? [`(a + b)^${nVal} = ${binomialTerms.join(' + ')}`]
            : [`P(B) = ${fmtNum(pB, numeralMode, 3)} | P(A|B) = ${fmtNum(pAgivenB, numeralMode, 3)}`],
        accent: '#D97706',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, nVal, safeR, nPr, nCr, binomialTerms, pB, pAgivenB, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'comb' as const, ar: 'التباديل والتوافيق ومثلث باسكال', en: 'nPr, nCr & Pascal' },
          { id: 'binomial' as const, ar: 'نظرية ذات الحدين (a+b)ⁿ', en: 'Binomial Expansion' },
          { id: 'bayes' as const, ar: 'الاحتمال الشرطي ونظرية بيز', en: 'Conditional Prob & Bayes' },
        ].map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${tab === t.id ? 'bg-amber-600 text-white border-amber-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      {tab !== 'bayes' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-xs font-extrabold">
            <div>
              n = {fmtNum(nVal, numeralMode)}
              <input type="range" min={1} max={8} value={nVal} onChange={(e) => setNVal(Number(e.target.value))} className="w-full accent-amber-600" />
            </div>
            <div>
              r = {fmtNum(safeR, numeralMode)}
              <input type="range" min={0} max={nVal} value={safeR} onChange={(e) => setRVal(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>
          </div>

          {tab === 'comb' ? (
            <div className="grid grid-cols-2 gap-3 font-mono-num text-center" dir="ltr">
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
                <div className="text-xs text-slate-500">{nVal}P{safeR}</div>
                <div className="text-2xl font-black text-sky-600">{hideResult ? '?' : fmtNum(nPr, numeralMode)}</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
                <div className="text-xs text-slate-500">{nVal}C{safeR}</div>
                <div className="text-2xl font-black text-amber-600">{hideResult ? '?' : fmtNum(nCr, numeralMode)}</div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 font-mono-num text-xs font-black leading-relaxed" dir="ltr">
              (a + b)^{nVal} = {hideResult ? '?' : binomialTerms.join(' + ')}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3 text-xs font-extrabold">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" dir="ltr">
            <div>P(A) = {fmtNum(pA, numeralMode, 2)} <input type="range" min={0.05} max={0.95} step={0.05} value={pA} onChange={(e) => setPA(Number(e.target.value))} className="w-full accent-sky-600" /></div>
            <div>P(B|A) = {fmtNum(pBgivenA, numeralMode, 2)} <input type="range" min={0.05} max={0.95} step={0.05} value={pBgivenA} onChange={(e) => setPBgivenA(Number(e.target.value))} className="w-full accent-emerald-600" /></div>
            <div>P(B|A′) = {fmtNum(pBgivenNotA, numeralMode, 2)} <input type="range" min={0.05} max={0.95} step={0.05} value={pBgivenNotA} onChange={(e) => setPBgivenNotA(Number(e.target.value))} className="w-full accent-rose-600" /></div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap justify-between font-mono-num" dir="ltr">
            <span>P(B) = {hideResult ? '?' : fmtNum(pB, numeralMode, 3)}</span>
            <span className="text-amber-600">P(A | B) = {hideResult ? '?' : fmtNum(pAgivenB, numeralMode, 3)}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// 6. Advanced Secondary Trig (Unit Circle, ASTC, 6 Ratios & Wave Plotter)
export const SecondaryTrigLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [deg, setDeg] = useState(45);
  const rad = (deg * Math.PI) / 180;
  const sinV = Math.sin(rad);
  const cosV = Math.cos(rad);
  const tanV = Math.abs(cosV) < 1e-6 ? NaN : sinV / cosV;

  const cx = 110;
  const cy = 110;
  const rPx = 76;
  const px = cx + rPx * cosV;
  const py = cy - rPx * sinV;

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'دائرة الوحدة والنسب المثلثية' : 'Unit Circle Trigonometry',
        lines: [
          `θ = ${deg}° (${fmtNum(rad, numeralMode, 3)} rad)`,
          `sin=${fmtNum(sinV, numeralMode, 3)} | cos=${fmtNum(cosV, numeralMode, 3)} | tan=${Number.isFinite(tanV) ? fmtNum(tanV, numeralMode, 3) : '∞'}`,
        ],
        accent: '#0EA5E9',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, deg, rad, sinV, cosV, tanV, isAr, numeralMode, onInsertImage]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
        <svg viewBox="0 0 220 220" className="w-full max-w-[240px] mx-auto">
          <line x1="15" y1={cy} x2="205" y2={cy} stroke="#94A3B8" strokeWidth="1.2" />
          <line x1={cx} y1="15" x2={cx} y2="205" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx={cx} cy={cy} r={rPx} fill="none" stroke="#CBD5E1" strokeWidth="2" />
          <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#059669" strokeWidth="2.5" />
          <line x1={px} y1={cy} x2={px} y2={py} stroke="#0284C7" strokeWidth="2.5" />
          <line x1={cx} y1={cy} x2={px} y2={py} stroke="#7C3AED" strokeWidth="2.5" />
          <circle cx={px} cy={py} r="5" fill="#EA580C" />
        </svg>
      </div>

      <div className="space-y-3">
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
          <div className="flex justify-between text-xs font-extrabold">
            <span>{isAr ? 'الزاوية θ:' : 'Angle θ:'}</span>
            <span className="font-mono-num" dir="ltr">{fmtNum(deg, numeralMode)}° ({fmtNum(rad / Math.PI, numeralMode, 2)}π)</span>
          </div>
          <input type="range" min={0} max={360} value={deg} onChange={(e) => setDeg(Number(e.target.value))} className="w-full accent-sky-600" />
          <div className="flex flex-wrap gap-1" dir="ltr">
            {[0, 30, 45, 60, 90, 120, 150, 180, 270].map((a) => (
              <button key={a} type="button" onClick={() => setDeg(a)} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-[10px] font-mono-num font-bold">
                {a}°
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center font-mono-num text-xs font-black" dir="ltr">
          <div className="rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 p-2">
            <div className="text-[10px] text-slate-500">sin θ</div>
            <div className="text-sky-600">{hideResult ? '?' : fmtNum(sinV, numeralMode, 3)}</div>
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-2">
            <div className="text-[10px] text-slate-500">cos θ</div>
            <div className="text-emerald-600">{hideResult ? '?' : fmtNum(cosV, numeralMode, 3)}</div>
          </div>
          <div className="rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-2">
            <div className="text-[10px] text-slate-500">tan θ</div>
            <div className="text-violet-600">{hideResult ? '?' : Number.isFinite(tanV) ? fmtNum(tanV, numeralMode, 3) : '∞'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
