import React, { useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';
import { evalMathExpr, fmtNum, gcdInt, MathLabProps, stampMathSummaryCard } from './mathLabUtils';

// 1. Number Sets (N, Z, Q, R) & Interval Operations (Union, Intersection, Difference, Complement)
export const NumberSetsIntervalsLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'sets' | 'intervals'>('intervals');

  // Number classifier
  const [exprInput, setExprInput] = useState('sqrt(2)');
  const numVal = useMemo(() => evalMathExpr(exprInput, 0), [exprInput]);
  const classification = useMemo(() => {
    if (!Number.isFinite(numVal)) return { valid: false, N: false, Z: false, Q: false, I: false, R: false };
    const isInt = Math.abs(numVal - Math.round(numVal)) < 1e-9;
    const isNat = isInt && Math.round(numVal) >= 0;
    const cleaned = exprInput.trim().toLowerCase();
    // Heuristic exact irrational detection for common radicals/pi/e + rational fraction check
    const hasIrrationalToken =
      cleaned.includes('pi') ||
      /\be\b/.test(cleaned) ||
      (cleaned.includes('sqrt') && !isInt) ||
      cleaned.includes('sin') ||
      cleaned.includes('cos');
    let isRat = !hasIrrationalToken;
    if (!hasIrrationalToken) {
      // Also check if decimal has <= 6 digits
      isRat = true;
    } else if (isInt) {
      isRat = true;
    }
    return {
      valid: true,
      N: isNat,
      Z: isInt,
      Q: isRat,
      I: !isRat,
      R: true,
    };
  }, [numVal, exprInput]);

  // Intervals X and Y on [-8, 8]
  const [xA, setXA] = useState(-3);
  const [xB, setXB] = useState(4);
  const [xClosedA, setXClosedA] = useState(true);
  const [xClosedB, setXClosedB] = useState(false);

  const [yA, setYA] = useState(1);
  const [yB, setYB] = useState(6);
  const [yClosedA, setYClosedA] = useState(false);
  const [yClosedB, setYClosedB] = useState(true);

  const [setOp, setSetOp] = useState<'union' | 'inter' | 'xminusy' | 'yminusx'>('inter');

  const normX = xA <= xB ? { a: xA, b: xB, ca: xClosedA, cb: xClosedB } : { a: xB, b: xA, ca: xClosedB, cb: xClosedA };
  const normY = yA <= yB ? { a: yA, b: yB, ca: yClosedA, cb: yClosedB } : { a: yB, b: yA, ca: yClosedB, cb: yClosedA };

  type Seg = { a: number; b: number; ca: boolean; cb: boolean };
  const resultSegs = useMemo<Seg[]>(() => {
    const inSet = (v: number, s: Seg) =>
      (s.ca ? v >= s.a : v > s.a) && (s.cb ? v <= s.b : v < s.b);
    // Exact boundary analysis via critical points
    const pts = Array.from(new Set([normX.a, normX.b, normY.a, normY.b])).sort((m, n) => m - n);
    const out: Seg[] = [];

    const checkPoint = (v: number) => {
      const inX = inSet(v, normX);
      const inY = inSet(v, normY);
      if (setOp === 'union') return inX || inY;
      if (setOp === 'inter') return inX && inY;
      if (setOp === 'xminusy') return inX && !inY;
      return inY && !inX;
    };

    for (let i = 0; i < pts.length - 1; i++) {
      const l = pts[i];
      const r = pts[i + 1];
      const mid = (l + r) / 2;
      if (checkPoint(mid)) {
        const ca = checkPoint(l);
        const cb = checkPoint(r);
        if (out.length > 0 && Math.abs(out[out.length - 1].b - l) < 1e-9 && (out[out.length - 1].cb || ca)) {
          out[out.length - 1].b = r;
          out[out.length - 1].cb = cb;
        } else {
          out.push({ a: l, b: r, ca, cb });
        }
      }
    }
    return out;
  }, [normX, normY, setOp]);

  const fmtSeg = (s: Seg) =>
    `${s.ca ? '[' : '('}${fmtNum(s.a, numeralMode)}, ${fmtNum(s.b, numeralMode)}${s.cb ? ']' : ')'}`;
  const resultNotation =
    resultSegs.length === 0 ? '∅' : resultSegs.map(fmtSeg).join(' ∪ ');

  const mapX = (v: number) => 40 + ((v + 8) / 16) * 440;

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      if (tab === 'intervals') {
        const opSym = setOp === 'union' ? '∪' : setOp === 'inter' ? '∩' : '−';
        stampMathSummaryCard({
          title: isAr ? 'الفترات والعمليات عليها' : 'Interval Operations',
          lines: [
            `X = ${fmtSeg(normX)}   |   Y = ${fmtSeg(normY)}`,
            `${setOp === 'yminusx' ? 'Y − X' : `X ${opSym} Y`} = ${resultNotation}`,
          ],
          accent: '#0EA5E9',
          onInsertImage,
        });
      } else {
        stampMathSummaryCard({
          title: isAr ? 'مجموعات الأعداد ℕ ℤ ℚ ℝ' : 'Number Sets Classifier',
          lines: [
            `${exprInput} ≈ ${fmtNum(numVal, numeralMode, 4)}`,
            `${classification.N ? 'ℕ ' : ''}${classification.Z ? 'ℤ ' : ''}${classification.Q ? 'ℚ ' : ''}${
              classification.I ? "ℚ′ " : ''
            }ℝ`,
          ],
          accent: '#6366F1',
          onInsertImage,
        });
      }
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, setOp, normX, normY, resultNotation, exprInput, numVal, classification, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('intervals')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'intervals' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'الفترات والاتحاد والتقاطع والفرق' : 'Intervals (∪ ∩ −)'}
        </button>
        <button
          type="button"
          onClick={() => setTab('sets')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'sets' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'مجموعات الأعداد (ط، ص، ن، ح)' : 'Number Sets (ℕ ℤ ℚ ℝ)'}
        </button>
      </div>

      {tab === 'intervals' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Interval X */}
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-black text-sky-700 dark:text-sky-300">
                <span>{isAr ? 'الفترة س (X):' : 'Interval X:'}</span>
                <span className="font-mono-num" dir="ltr">{fmtSeg(normX)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button type="button" onClick={() => setXClosedA((v) => !v)} className="px-2 py-1 rounded bg-sky-100 dark:bg-sky-900/50 font-black">
                  {xClosedA ? '[ مغلقة' : '( مفتوحة'}
                </button>
                <input type="range" min={-7} max={7} value={xA} onChange={(e) => setXA(Number(e.target.value))} className="flex-1 accent-sky-600" />
                <input type="range" min={-7} max={7} value={xB} onChange={(e) => setXB(Number(e.target.value))} className="flex-1 accent-sky-600" />
                <button type="button" onClick={() => setXClosedB((v) => !v)} className="px-2 py-1 rounded bg-sky-100 dark:bg-sky-900/50 font-black">
                  {xClosedB ? '] مغلقة' : ') مفتوحة'}
                </button>
              </div>
            </div>

            {/* Interval Y */}
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-black text-emerald-700 dark:text-emerald-300">
                <span>{isAr ? 'الفترة ص (Y):' : 'Interval Y:'}</span>
                <span className="font-mono-num" dir="ltr">{fmtSeg(normY)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button type="button" onClick={() => setYClosedA((v) => !v)} className="px-2 py-1 rounded bg-emerald-100 dark:bg-emerald-900/50 font-black">
                  {yClosedA ? '[ مغلقة' : '( مفتوحة'}
                </button>
                <input type="range" min={-7} max={7} value={yA} onChange={(e) => setYA(Number(e.target.value))} className="flex-1 accent-emerald-600" />
                <input type="range" min={-7} max={7} value={yB} onChange={(e) => setYB(Number(e.target.value))} className="flex-1 accent-emerald-600" />
                <button type="button" onClick={() => setYClosedB((v) => !v)} className="px-2 py-1 rounded bg-emerald-100 dark:bg-emerald-900/50 font-black">
                  {yClosedB ? '] مغلقة' : ') مفتوحة'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
            {[
              { id: 'union' as const, label: 'X ∪ Y' },
              { id: 'inter' as const, label: 'X ∩ Y' },
              { id: 'xminusy' as const, label: 'X − Y' },
              { id: 'yminusx' as const, label: 'Y − X' },
            ].map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => setSetOp(op.id)}
                className={`px-3 py-1 rounded-xl text-xs font-black border ${
                  setOp === op.id ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {op.label}
              </button>
            ))}
          </div>

          {/* Stacked SVG Number Line */}
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 overflow-x-auto" dir="ltr">
            <svg viewBox="0 0 520 155" className="w-full max-w-[560px] mx-auto select-none">
              {/* Axis */}
              <line x1="25" y1="82" x2="495" y2="82" stroke="#64748B" strokeWidth="2" />
              {Array.from({ length: 17 }).map((_, i) => {
                const v = i - 8;
                const px = mapX(v);
                return (
                  <g key={v}>
                    <line x1={px} y1="76" x2={px} y2="88" stroke="#64748B" strokeWidth="1.5" />
                    <text x={px} y="102" fontSize="10" textAnchor="middle" fill="#64748B" fontWeight="700">
                      {v}
                    </text>
                  </g>
                );
              })}

              {/* X above axis */}
              <line x1={mapX(normX.a)} y1="44" x2={mapX(normX.b)} y2="44" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
              <circle cx={mapX(normX.a)} cy="44" r="5.5" fill={normX.ca ? '#0284C7' : '#FFFFFF'} stroke="#0284C7" strokeWidth="2.5" />
              <circle cx={mapX(normX.b)} cy="44" r="5.5" fill={normX.cb ? '#0284C7' : '#FFFFFF'} stroke="#0284C7" strokeWidth="2.5" />
              <text x="14" y="48" fontSize="12" fontWeight="800" fill="#0284C7">X</text>

              {/* Y slightly lower */}
              <line x1={mapX(normY.a)} y1="62" x2={mapX(normY.b)} y2="62" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
              <circle cx={mapX(normY.a)} cy="62" r="5.5" fill={normY.ca ? '#059669' : '#FFFFFF'} stroke="#059669" strokeWidth="2.5" />
              <circle cx={mapX(normY.b)} cy="62" r="5.5" fill={normY.cb ? '#059669' : '#FFFFFF'} stroke="#059669" strokeWidth="2.5" />
              <text x="14" y="66" fontSize="12" fontWeight="800" fill="#059669">Y</text>

              {/* Result at bottom */}
              {!hideResult &&
                resultSegs.map((seg, idx) => (
                  <g key={idx}>
                    <line x1={mapX(seg.a)} y1="128" x2={mapX(seg.b)} y2="128" stroke="#7C3AED" strokeWidth="7" strokeLinecap="round" />
                    <circle cx={mapX(seg.a)} cy="128" r="6" fill={seg.ca ? '#7C3AED' : '#FFFFFF'} stroke="#7C3AED" strokeWidth="2.5" />
                    <circle cx={mapX(seg.b)} cy="128" r="6" fill={seg.cb ? '#7C3AED' : '#FFFFFF'} stroke="#7C3AED" strokeWidth="2.5" />
                  </g>
                ))}
              <text x="14" y="132" fontSize="11" fontWeight="800" fill="#7C3AED">R</text>
            </svg>
          </div>

          <div className="rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 flex items-center justify-between text-xs font-black">
            <span>{isAr ? 'الناتج:' : 'Result:'}</span>
            <span className="font-mono-num text-base text-violet-700 dark:text-violet-300" dir="ltr">
              {hideResult ? '?' : resultNotation}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={exprInput}
              onChange={(e) => setExprInput(e.target.value)}
              dir="ltr"
              placeholder="e.g. -5, 3/4, sqrt(2), pi"
              className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono-num font-black text-sm"
            />
            {['7', '-5', '3/4', 'sqrt(2)', 'sqrt(9)', 'pi'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setExprInput(p)}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono-num font-bold"
              >
                {p}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { key: 'N', ok: classification.N, ar: 'طبيعي ℕ', en: 'Natural ℕ' },
              { key: 'Z', ok: classification.Z, ar: 'صحيح ℤ', en: 'Integer ℤ' },
              { key: 'Q', ok: classification.Q, ar: 'نسبي ℚ', en: 'Rational ℚ' },
              { key: 'I', ok: classification.I, ar: 'غير نسبي ℚ′', en: 'Irrational' },
              { key: 'R', ok: classification.R, ar: 'حقيقي ℝ', en: 'Real ℝ' },
            ].map((badge) => (
              <div
                key={badge.key}
                className={`rounded-xl border p-2.5 text-center font-extrabold text-xs ${
                  !hideResult && badge.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                }`}
              >
                {isAr ? badge.ar : badge.en}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// 2. Exponents & Square/Cube Roots Lab
export const ExponentsRadicalsLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'exponents' | 'radicals'>('exponents');

  const [baseA, setBaseA] = useState(2);
  const [expM, setExpM] = useState(3);
  const [expN, setExpN] = useState(2);
  const [law, setLaw] = useState<'mul' | 'div' | 'pow' | 'neg'>('mul');

  const [radN, setRadN] = useState(72);
  const [radRoot, setRadRoot] = useState<2 | 3>(2);

  const simplifyRadical = (val: number, rootDeg: 2 | 3) => {
    const absV = Math.abs(Math.round(val));
    if (absV === 0) return { outside: 0, inside: 0 };
    let outside = 1;
    let inside = absV;
    for (let f = 2; Math.pow(f, rootDeg) <= inside; f++) {
      const p = Math.pow(f, rootDeg);
      while (inside % p === 0) {
        outside *= f;
        inside /= p;
      }
    }
    return { outside: val < 0 && rootDeg === 3 ? -outside : outside, inside };
  };

  const radSimp = simplifyRadical(radN, radRoot);
  const radDecimal = radRoot === 2 ? Math.sqrt(Math.max(0, radN)) : Math.cbrt(radN);

  const resExp = law === 'mul' ? expM + expN : law === 'div' ? expM - expN : law === 'pow' ? expM * expN : -expM;
  const evalPower = Math.pow(baseA, resExp);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'الأسس والجذور' : 'Exponents & Radicals',
        lines:
          tab === 'exponents'
            ? [`${baseA}^(${resExp}) = ${fmtNum(evalPower, numeralMode, 4)}`]
            : [
                `${radRoot === 2 ? '√' : '∛'}${radN} = ${radSimp.outside}${
                  radSimp.inside > 1 ? `${radRoot === 2 ? '√' : '∛'}${radSimp.inside}` : ''
                } ≈ ${fmtNum(radDecimal, numeralMode, 4)}`,
              ],
        accent: '#7C3AED',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, baseA, resExp, evalPower, radRoot, radN, radSimp, radDecimal, isAr, numeralMode, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('exponents')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'exponents' ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'قوانين الأسس الصحيحة' : 'Laws of Exponents'}
        </button>
        <button
          type="button"
          onClick={() => setTab('radicals')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'radicals' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'الجذر التربيعي √ والتكعيبي ∛' : 'Square √ & Cube ∛ Roots'}
        </button>
      </div>

      {tab === 'exponents' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {[
              { id: 'mul' as const, label: 'aᵐ × aⁿ = aᵐ⁺ⁿ' },
              { id: 'div' as const, label: 'aᵐ ÷ aⁿ = aᵐ⁻ⁿ' },
              { id: 'pow' as const, label: '(aᵐ)ⁿ = aᵐⁿ' },
              { id: 'neg' as const, label: 'a⁻ᵐ = 1/aᵐ' },
            ].map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLaw(l.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono-num border ${
                  law === l.id ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'الأساس a' : 'Base a'}</span>
                <span className="font-mono-num">{fmtNum(baseA, numeralMode)}</span>
              </div>
              <input type="range" min={2} max={10} value={baseA} onChange={(e) => setBaseA(Number(e.target.value))} className="w-full accent-violet-600" />
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'الأس m' : 'Exp m'}</span>
                <span className="font-mono-num">{fmtNum(expM, numeralMode)}</span>
              </div>
              <input type="range" min={-3} max={6} value={expM} onChange={(e) => setExpM(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>
            {law !== 'neg' && (
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
                <div className="flex justify-between text-xs font-extrabold">
                  <span>{isAr ? 'الأس n' : 'Exp n'}</span>
                  <span className="font-mono-num">{fmtNum(expN, numeralMode)}</span>
                </div>
                <input type="range" min={-3} max={6} value={expN} onChange={(e) => setExpN(Number(e.target.value))} className="w-full accent-emerald-600" />
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-violet-200 dark:border-violet-800 p-4 text-center space-y-1 font-mono-num" dir="ltr">
            <div className="text-lg font-black text-slate-800 dark:text-white">
              {law === 'mul' && `${baseA}^(${expM}) × ${baseA}^(${expN}) = ${baseA}^(${expM} + ${expN})`}
              {law === 'div' && `${baseA}^(${expM}) ÷ ${baseA}^(${expN}) = ${baseA}^(${expM} − ${expN})`}
              {law === 'pow' && `(${baseA}^(${expM}))^(${expN}) = ${baseA}^(${expM} × ${expN})`}
              {law === 'neg' && `${baseA}^(-${expM}) = 1 / ${baseA}^(${expM})`}
            </div>
            <div className="text-xl font-black text-violet-600 dark:text-violet-400">
              = {hideResult ? '?' : `${baseA}^(${resExp}) = ${fmtNum(evalPower, numeralMode, 5)}`}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRadRoot(2)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border ${
                radRoot === 2 ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isAr ? 'الجذر التربيعي √' : 'Square Root √'}
            </button>
            <button
              type="button"
              onClick={() => setRadRoot(3)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border ${
                radRoot === 3 ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isAr ? 'الجذر التكعيبي ∛' : 'Cube Root ∛'}
            </button>
            <input
              type="number"
              min={radRoot === 3 ? -216 : 0}
              max={500}
              value={radN}
              onChange={(e) => setRadN(Number(e.target.value) || 0)}
              className="w-28 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono-num font-black text-sm"
            />
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800 p-4 flex flex-wrap items-center justify-between gap-2 font-mono-num" dir="ltr">
            <div className="text-xl font-black">
              {radRoot === 2 ? '√' : '∛'}
              {fmtNum(radN, numeralMode)}
            </div>
            <div className="text-xl font-black text-sky-600 dark:text-sky-400">
              {hideResult ? (
                '= ?'
              ) : (
                <>
                  ={' '}
                  {radSimp.inside === 0
                    ? '0'
                    : radSimp.inside === 1
                    ? fmtNum(radSimp.outside, numeralMode)
                    : `${radSimp.outside === 1 ? '' : fmtNum(radSimp.outside, numeralMode)}${radRoot === 2 ? '√' : '∛'}${fmtNum(radSimp.inside, numeralMode)}`}
                  <span className="ms-2 text-sm text-slate-500">≈ {fmtNum(radDecimal, numeralMode, 4)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 3. Algebraic Expressions, Factoring & Cartesian Product Lab
export const AlgebraFactoringCartesianLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'factor' | 'cartesian'>('factor');

  // Factoring (x + p)(x + q) & Difference of squares
  const [p, setP] = useState(3);
  const [q, setQ] = useState(4);
  const bSum = p + q;
  const cProd = p * q;

  // Cartesian Product X x Y
  const [setXStr, setSetXStr] = useState('1, 2, 3');
  const [setYStr, setSetYStr] = useState('4, 5');
  const setX = useMemo(() => setXStr.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5), [setXStr]);
  const setY = useMemo(() => setYStr.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5), [setYStr]);
  const pairs = useMemo(() => setX.flatMap((x) => setY.map((y) => ({ x, y }))), [setX, setY]);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: tab === 'factor' ? (isAr ? 'التحليل ومساحة المقادير' : 'Factoring & Area Tiles') : isAr ? 'الضرب الديكارتي X × Y' : 'Cartesian Product',
        lines:
          tab === 'factor'
            ? [`(x ${p >= 0 ? `+ ${p}` : `- ${Math.abs(p)}`})(x ${q >= 0 ? `+ ${q}` : `- ${Math.abs(q)}`}) = x² ${bSum >= 0 ? `+ ${bSum}` : `- ${Math.abs(bSum)}`}x ${cProd >= 0 ? `+ ${cProd}` : `- ${Math.abs(cProd)}`}`]
            : [`n(X×Y) = ${setX.length} × ${setY.length} = ${pairs.length}`],
        accent: '#059669',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, p, q, bSum, cProd, setX.length, setY.length, pairs.length, isAr, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('factor')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'factor' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'المقادير الجبرية والتحليل (Area Model)' : 'Factoring & Area Expansion'}
        </button>
        <button
          type="button"
          onClick={() => setTab('cartesian')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'cartesian' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'الضرب الديكارتي X × Y' : 'Cartesian Product X × Y'}
        </button>
      </div>

      {tab === 'factor' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex justify-between text-xs font-extrabold">
                <span>p</span>
                <span className="font-mono-num">{fmtNum(p, numeralMode)}</span>
              </div>
              <input type="range" min={-8} max={8} value={p} onChange={(e) => setP(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex justify-between text-xs font-extrabold">
                <span>q</span>
                <span className="font-mono-num">{fmtNum(q, numeralMode)}</span>
              </div>
              <input type="range" min={-8} max={8} value={q} onChange={(e) => setQ(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>
          </div>

          {/* 2x2 Area Model Box */}
          <div className="grid grid-cols-2 gap-2 max-w-md mx-auto font-mono-num text-center" dir="ltr">
            <div className="rounded-xl bg-sky-100 dark:bg-sky-900/50 border border-sky-300 dark:border-sky-700 p-4">
              <div className="text-[10px] font-bold text-slate-500">x · x</div>
              <div className="text-lg font-black text-sky-800 dark:text-sky-200">x²</div>
            </div>
            <div className="rounded-xl bg-amber-100 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700 p-4">
              <div className="text-[10px] font-bold text-slate-500">x · ({p})</div>
              <div className="text-lg font-black text-amber-800 dark:text-amber-200">{p}x</div>
            </div>
            <div className="rounded-xl bg-amber-100 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700 p-4">
              <div className="text-[10px] font-bold text-slate-500">({q}) · x</div>
              <div className="text-lg font-black text-amber-800 dark:text-amber-200">{q}x</div>
            </div>
            <div className="rounded-xl bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-300 dark:border-emerald-700 p-4">
              <div className="text-[10px] font-bold text-slate-500">({p}) · ({q})</div>
              <div className="text-lg font-black text-emerald-800 dark:text-emerald-200">{cProd}</div>
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-center font-mono-num text-sm font-black" dir="ltr">
            x² {bSum >= 0 ? `+ ${bSum}` : `− ${Math.abs(bSum)}`}x {cProd >= 0 ? `+ ${cProd}` : `− ${Math.abs(cProd)}`} ={' '}
            <span className="text-emerald-600">
              {hideResult ? '(x + ?)(x + ?)' : `(x ${p >= 0 ? `+ ${p}` : `− ${Math.abs(p)}`})(x ${q >= 0 ? `+ ${q}` : `− ${Math.abs(q)}`})`}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir="ltr">
            <div>
              <label className="text-xs font-extrabold block mb-1">X = {'{ ... }'}</label>
              <input value={setXStr} onChange={(e) => setSetXStr(e.target.value)} className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono-num text-sm font-bold" />
            </div>
            <div>
              <label className="text-xs font-extrabold block mb-1">Y = {'{ ... }'}</label>
              <input value={setYStr} onChange={(e) => setSetYStr(e.target.value)} className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono-num text-sm font-bold" />
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
            <div className="text-xs font-extrabold text-indigo-600">
              {isAr ? `عدد الأزواج المرتبة ن(س×ص) = ${fmtNum(pairs.length, numeralMode)}` : `n(X × Y) = ${pairs.length}`}
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono-num text-xs font-bold" dir="ltr">
              {hideResult
                ? '?'
                : pairs.map((pr, idx) => (
                    <span key={idx} className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                      ({pr.x}, {pr.y})
                    </span>
                  ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 4. Linear & Quadratic Equations / Inequalities Solver & Grapher
export const EquationsInequalitiesSolverTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'quadratic' | 'system' | 'ineq'>('quadratic');

  // Quadratic ax^2 + bx + c = 0
  const [qa, setQa] = useState(1);
  const [qb, setQb] = useState(-5);
  const [qc, setQc] = useState(6);

  // System a1x + b1y = c1, a2x + b2y = c2
  const [a1, setA1] = useState(2);
  const [b1, setB1] = useState(1);
  const [c1, setC1] = useState(5);
  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(-1);
  const [c2, setC2] = useState(1);

  // Inequality mx + k > 0
  const [inM, setInM] = useState(-2);
  const [inK, setInK] = useState(6);

  const safeA = qa === 0 ? 1 : qa;
  const disc = qb * qb - 4 * safeA * qc;
  const vx = -qb / (2 * safeA);
  const vy = safeA * vx * vx + qb * vx + qc;
  const roots =
    disc > 1e-9
      ? [(-qb - Math.sqrt(disc)) / (2 * safeA), (-qb + Math.sqrt(disc)) / (2 * safeA)]
      : Math.abs(disc) <= 1e-9
      ? [vx]
      : [];

  const detSys = a1 * b2 - a2 * b1;
  const sysX = detSys !== 0 ? (c1 * b2 - c2 * b1) / detSys : NaN;
  const sysY = detSys !== 0 ? (a1 * c2 - a2 * c1) / detSys : NaN;

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'حل المعادلات والمتباينات' : 'Equations & Inequalities Solver',
        lines:
          tab === 'quadratic'
            ? [`${safeA}x² + ${qb}x + ${qc} = 0`, `Δ = ${fmtNum(disc, numeralMode)} | Roots: ${roots.map((r) => fmtNum(r, numeralMode, 2)).join(', ') || 'None in ℝ'}`]
            : tab === 'system'
            ? [`(x, y) = (${fmtNum(sysX, numeralMode, 2)}, ${fmtNum(sysY, numeralMode, 2)})`]
            : [`${inM}x + ${inK} > 0 ⇒ x ${inM < 0 ? '<' : '>'} ${fmtNum(-inK / (inM || 1), numeralMode, 2)}`],
        accent: '#2563EB',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, safeA, qb, qc, disc, roots, sysX, sysY, inM, inK, isAr, numeralMode, onInsertImage]);

  // SVG coordinate helper [-6, 6] mapped to 280x210
  const mapPx = (x: number) => 140 + (x / 6) * 120;
  const mapPy = (y: number) => 105 - (y / 8) * 90;

  const quadPath = useMemo(() => {
    const pts: string[] = [];
    for (let x = -6; x <= 6; x += 0.2) {
      const y = safeA * x * x + qb * x + qc;
      if (y >= -10 && y <= 10) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${mapPx(x).toFixed(1)},${mapPy(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [safeA, qb, qc]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'quadratic' as const, ar: 'معادلة الدرجة الثانية (القانون العام)', en: 'Quadratic + Graph' },
          { id: 'system' as const, ar: 'حل معادلتين في متغيرين', en: '2×2 Linear System' },
          { id: 'ineq' as const, ar: 'المتباينات الخطية', en: 'Linear Inequality' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
              tab === t.id ? 'bg-blue-600 text-white border-blue-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      {tab === 'quadratic' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2.5">
            <div className="grid grid-cols-3 gap-2" dir="ltr">
              <div>
                <label className="text-[11px] font-bold">a</label>
                <input type="number" value={qa} onChange={(e) => setQa(Number(e.target.value) || 1)} className="w-full px-2 py-1 rounded border font-mono-num text-sm font-black dark:bg-slate-900" />
              </div>
              <div>
                <label className="text-[11px] font-bold">b</label>
                <input type="number" value={qb} onChange={(e) => setQb(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border font-mono-num text-sm font-black dark:bg-slate-900" />
              </div>
              <div>
                <label className="text-[11px] font-bold">c</label>
                <input type="number" value={qc} onChange={(e) => setQc(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border font-mono-num text-sm font-black dark:bg-slate-900" />
              </div>
            </div>
            <div className="text-xs font-extrabold space-y-1 pt-1">
              <div>Δ = b² − 4ac = <span className="font-mono-num text-blue-600">{hideResult ? '؟' : fmtNum(disc, numeralMode)}</span></div>
              <div>{isAr ? 'رأس المنحنى:' : 'Vertex:'} <span className="font-mono-num" dir="ltr">{hideResult ? '(?, ?)' : `(${fmtNum(vx, numeralMode, 2)}, ${fmtNum(vy, numeralMode, 2)})`}</span></div>
              <div>
                {isAr ? 'مجموعة الحل في ℝ:' : 'Roots in ℝ:'}{' '}
                <span className="font-mono-num text-emerald-600" dir="ltr">
                  {hideResult ? '؟' : roots.length > 0 ? `{${roots.map((r) => fmtNum(r, numeralMode, 2)).join(', ')}}` : '∅'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
            <svg viewBox="0 0 280 210" className="w-full max-w-[300px] mx-auto">
              <line x1="10" y1="105" x2="270" y2="105" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="140" y1="10" x2="140" y2="200" stroke="#94A3B8" strokeWidth="1.5" />
              {quadPath && <path d={quadPath} fill="none" stroke="#2563EB" strokeWidth="2.5" />}
              {!hideResult &&
                roots.map((r, i) => (
                  <circle key={i} cx={mapPx(r)} cy={105} r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
                ))}
            </svg>
          </div>
        </div>
      )}

      {tab === 'system' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir="ltr">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex items-center gap-1.5 text-xs font-mono-num font-black">
              <input type="number" value={a1} onChange={(e) => setA1(Number(e.target.value) || 0)} className="w-12 px-1 py-1 border rounded text-center dark:bg-slate-900" />
              <span>x +</span>
              <input type="number" value={b1} onChange={(e) => setB1(Number(e.target.value) || 0)} className="w-12 px-1 py-1 border rounded text-center dark:bg-slate-900" />
              <span>y =</span>
              <input type="number" value={c1} onChange={(e) => setC1(Number(e.target.value) || 0)} className="w-12 px-1 py-1 border rounded text-center dark:bg-slate-900" />
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex items-center gap-1.5 text-xs font-mono-num font-black">
              <input type="number" value={a2} onChange={(e) => setA2(Number(e.target.value) || 0)} className="w-12 px-1 py-1 border rounded text-center dark:bg-slate-900" />
              <span>x +</span>
              <input type="number" value={b2} onChange={(e) => setB2(Number(e.target.value) || 0)} className="w-12 px-1 py-1 border rounded text-center dark:bg-slate-900" />
              <span>y =</span>
              <input type="number" value={c2} onChange={(e) => setC2(Number(e.target.value) || 0)} className="w-12 px-1 py-1 border rounded text-center dark:bg-slate-900" />
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 p-3 text-center text-sm font-black font-mono-num">
            {hideResult ? '?' : detSys === 0 ? (isAr ? 'مستقيمان متوازيان أو منطبقان (Δ=0)' : 'Parallel / Coincident Lines (Δ=0)') : `(x, y) = (${fmtNum(sysX, numeralMode, 3)}, ${fmtNum(sysY, numeralMode, 3)})`}
          </div>
        </div>
      )}

      {tab === 'ineq' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3" dir="ltr">
            <div>
              <label className="text-xs font-bold">m ({isAr ? 'معامل س' : 'coeff of x'}): {inM}</label>
              <input type="range" min={-6} max={6} value={inM} onChange={(e) => setInM(Number(e.target.value) || 1)} className="w-full accent-blue-600" />
            </div>
            <div>
              <label className="text-xs font-bold">k: {inK}</label>
              <input type="range" min={-12} max={12} value={inK} onChange={(e) => setInK(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-center font-mono-num font-black text-sm" dir="ltr">
            {inM === 0
              ? `${inK} > 0`
              : `${inM}x ${inK >= 0 ? `+ ${inK}` : `− ${Math.abs(inK)}`} > 0  ⇒  ${
                  hideResult ? '?' : `x ${inM < 0 ? '<' : '>'} ${fmtNum(-inK / inM, numeralMode, 2)}`
                }`}
            {inM < 0 && <div className="text-[11px] font-bold text-amber-600 mt-1">{isAr ? 'تنبيه: عند القسمة على عدد سالب تتغير علامة التباين!' : 'Dividing by a negative flips the inequality sign!'}</div>}
          </div>
        </div>
      )}
    </div>
  );
};

// 5. Relations, Functions & Direct/Inverse Variation Lab
export const RelationsVariationLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'relation' | 'variation'>('variation');

  // Arrow mapping X={1,2,3} -> Y={2,4,6}
  const [arrows, setArrows] = useState<Array<[number, number]>>([
    [1, 2],
    [2, 4],
    [3, 6],
  ]);

  const toggleArrow = (x: number, y: number) => {
    soundEngine.playClick();
    setArrows((prev) => {
      const exists = prev.some(([px, py]) => px === x && py === y);
      return exists ? prev.filter(([px, py]) => !(px === x && py === y)) : [...prev, [x, y]];
    });
  };

  const xCounts = [1, 2, 3].map((x) => arrows.filter(([px]) => px === x).length);
  const isFunction = xCounts.every((c) => c === 1);
  const rangeVals = Array.from(new Set(arrows.map(([, y]) => y))).sort((a, b) => a - b);

  // Variation y = kx vs y = k/x
  const [varType, setVarType] = useState<'direct' | 'inverse'>('direct');
  const [kVal, setKVal] = useState(4);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: tab === 'variation' ? (isAr ? 'التغير الطردي والعكسي' : 'Direct & Inverse Variation') : isAr ? 'العلاقات والدوال' : 'Relations & Functions',
        lines:
          tab === 'variation'
            ? [varType === 'direct' ? `y = ${kVal}x (طردي)` : `y = ${kVal}/x (عكسي)`]
            : [`Function: ${isFunction ? 'Yes' : 'No'} | Range: {${rangeVals.join(', ')}}`],
        accent: '#0284C7',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, tab, varType, kVal, isFunction, rangeVals, isAr, onInsertImage]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('variation')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'variation' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'التغير الطردي y=kx والعكسي y=k/x' : 'Direct & Inverse Variation'}
        </button>
        <button
          type="button"
          onClick={() => setTab('relation')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            tab === 'relation' ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
          }`}
        >
          {isAr ? 'العلاقة والدالة والمخطط السهمي' : 'Arrow Diagram & Function Check'}
        </button>
      </div>

      {tab === 'variation' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setVarType('direct')}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
                  varType === 'direct' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? 'تغير طردي (y = kx)' : 'Direct (y = kx)'}
              </button>
              <button
                type="button"
                onClick={() => setVarType('inverse')}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
                  varType === 'inverse' ? 'bg-amber-600 text-white border-amber-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? 'تغير عكسي (y = k/x)' : 'Inverse (y = k/x)'}
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs font-extrabold">
              <span>k = {fmtNum(kVal, numeralMode)}</span>
              <input type="range" min={1} max={12} value={kVal} onChange={(e) => setKVal(Number(e.target.value))} className="w-32 accent-sky-600" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
              <svg viewBox="0 0 260 190" className="w-full max-w-[280px] mx-auto">
                <line x1="25" y1="165" x2="245" y2="165" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1="25" y1="15" x2="25" y2="165" stroke="#94A3B8" strokeWidth="1.5" />
                {varType === 'direct' ? (
                  <line x1="25" y1="165" x2="235" y2={Math.max(15, 165 - kVal * 12)} stroke="#059669" strokeWidth="3" />
                ) : (
                  <path
                    d={Array.from({ length: 30 })
                      .map((_, i) => {
                        const x = 0.5 + i * 0.35;
                        const y = kVal / x;
                        const px = 25 + x * 18;
                        const py = Math.max(15, 165 - y * 12);
                        return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="3"
                  />
                )}
              </svg>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
              <table className="w-full text-xs font-mono-num text-center" dir="ltr">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                    <th className="py-1">x</th>
                    <th className="py-1">y</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 4, 8].map((xv) => (
                    <tr key={xv} className="border-b border-slate-100 dark:border-slate-700/50 font-bold">
                      <td className="py-1">{fmtNum(xv, numeralMode)}</td>
                      <td className="py-1 text-sky-600">{hideResult ? '?' : fmtNum(varType === 'direct' ? kVal * xv : kVal / xv, numeralMode, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            {isAr ? 'اضغط على الأزواج أدناه لتبديل الأسهم من س إلى ص:' : 'Toggle pairs below to add/remove arrows X → Y:'}
          </div>
          <div className="grid grid-cols-3 gap-2 max-w-md mx-auto" dir="ltr">
            {[1, 2, 3].map((x) =>
              [2, 4, 6].map((y) => {
                const active = arrows.some(([px, py]) => px === x && py === y);
                return (
                  <button
                    key={`${x}-${y}`}
                    type="button"
                    onClick={() => toggleArrow(x, y)}
                    className={`py-1.5 rounded-xl font-mono-num text-xs font-black border ${
                      active ? 'bg-violet-600 text-white border-violet-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {x} → {y}
                  </button>
                );
              })
            )}
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap justify-between text-xs font-extrabold">
            <span className={isFunction ? 'text-emerald-600' : 'text-rose-500'}>
              {hideResult ? '؟' : isFunction ? (isAr ? '✓ العلاقة تمثل دالة (كل عنصر في س له سهم واحد)' : '✓ Valid Function') : isAr ? '✗ ليست دالة' : '✗ Not a Function'}
            </span>
            <span className="font-mono-num" dir="ltr">
              {isAr ? 'المدى:' : 'Range:'} {hideResult ? '?' : `{${rangeVals.join(', ')}}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

// 6. Basic Trigonometry (Right Triangle sin / cos / tan)
export const BasicTrigLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [adj, setAdj] = useState(4);
  const [opp, setOpp] = useState(3);
  const hyp = Math.hypot(adj, opp);
  const deg = (Math.atan2(opp, adj) * 180) / Math.PI;
  const g = gcdInt(adj, opp);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'النسب المثلثية للمثلث القائم' : 'Right Triangle Trigonometry',
        lines: [
          `adj=${adj}, opp=${opp}, hyp=${fmtNum(hyp, numeralMode, 2)}, θ=${fmtNum(deg, numeralMode, 1)}°`,
          `sin=${fmtNum(opp / hyp, numeralMode, 3)} | cos=${fmtNum(adj / hyp, numeralMode, 3)} | tan=${fmtNum(opp / adj, numeralMode, 3)}`,
        ],
        accent: '#0EA5E9',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, adj, opp, hyp, deg, isAr, numeralMode, onInsertImage]);

  const maxSide = Math.max(adj, opp, 1);
  const scale = 120 / maxSide;
  const x0 = 60;
  const y0 = 155;
  const x1 = x0 + adj * scale;
  const y1 = y0 - opp * scale;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3" dir="ltr">
          <svg viewBox="0 0 260 190" className="w-full max-w-[290px] mx-auto">
            <polygon points={`${x0},${y0} ${x1},${y0} ${x1},${y1}`} fill="rgba(14,165,233,0.14)" stroke="#0284C7" strokeWidth="2.5" />
            <rect x={x1 - 12} y={y0 - 12} width="12" height="12" fill="none" stroke="#64748B" strokeWidth="1.5" />
            <text x={(x0 + x1) / 2} y={y0 + 18} fontSize="11" fontWeight="800" textAnchor="middle" fill="#0284C7">
              {adj}
            </text>
            <text x={x1 + 14} y={(y0 + y1) / 2} fontSize="11" fontWeight="800" fill="#059669">
              {opp}
            </text>
            <text x={(x0 + x1) / 2 - 14} y={(y0 + y1) / 2 - 6} fontSize="11" fontWeight="800" fill="#7C3AED">
              {hideResult ? '?' : fmtNum(hyp, numeralMode, 2)}
            </text>
            <text x={x0 + 26} y={y0 - 8} fontSize="10" fontWeight="800" fill="#EA580C">
              {fmtNum(deg, numeralMode, 1)}°
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
            <div>
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'المجاور (a)' : 'Adjacent (a)'}</span>
                <span className="font-mono-num">{fmtNum(adj, numeralMode)}</span>
              </div>
              <input type="range" min={1} max={12} value={adj} onChange={(e) => setAdj(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'المقابل (b)' : 'Opposite (b)'}</span>
                <span className="font-mono-num">{fmtNum(opp, numeralMode)}</span>
              </div>
              <input type="range" min={1} max={12} value={opp} onChange={(e) => setOpp(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono-num text-xs font-black" dir="ltr">
            <div className="rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 p-2">
              <div className="text-[10px] text-slate-500">sin θ (جا)</div>
              <div className="text-sky-700 dark:text-sky-300">{hideResult ? '?' : fmtNum(opp / hyp, numeralMode, 3)}</div>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-2">
              <div className="text-[10px] text-slate-500">cos θ (جتا)</div>
              <div className="text-emerald-700 dark:text-emerald-300">{hideResult ? '?' : fmtNum(adj / hyp, numeralMode, 3)}</div>
            </div>
            <div className="rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-2">
              <div className="text-[10px] text-slate-500">tan θ (ظا)</div>
              <div className="text-violet-700 dark:text-violet-300">
                {hideResult ? '?' : `${opp / g}/${adj / g} ≈ ${fmtNum(opp / adj, numeralMode, 3)}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 7. Prep Analytic Geometry Lab (Distance, Midpoint, Slope & Line Equation)
export const AnalyticGeometryLabTool: React.FC<MathLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  hideResult = false,
  pinVersion = 0,
}) => {
  const isAr = language === 'ar';
  const [x1, setX1] = useState(-2);
  const [y1, setY1] = useState(1);
  const [x2, setX2] = useState(4);
  const [y2, setY2] = useState(5);

  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const slope = dx === 0 ? NaN : dy / dx;
  const intercept = dx === 0 ? NaN : y1 - slope * x1;

  const mapC = (x: number, y: number) => ({
    px: 140 + x * 18,
    py: 110 - y * 16,
  });
  const pA = mapC(x1, y1);
  const pB = mapC(x2, y2);
  const pM = mapC(mx, my);

  const lastPinRef = useRef(pinVersion);
  useEffect(() => {
    if (pinVersion > lastPinRef.current) {
      lastPinRef.current = pinVersion;
      stampMathSummaryCard({
        title: isAr ? 'الهندسة التحليلية' : 'Analytic Geometry',
        lines: [
          `A(${x1}, ${y1}), B(${x2}, ${y2})`,
          `AB = ${fmtNum(dist, numeralMode, 3)} | M(${fmtNum(mx, numeralMode, 1)}, ${fmtNum(my, numeralMode, 1)}) | m = ${
            Number.isFinite(slope) ? fmtNum(slope, numeralMode, 2) : '∞'
          }`,
        ],
        accent: '#0D9488',
        onInsertImage,
      });
      soundEngine.playCheck();
    }
  }, [pinVersion, x1, y1, x2, y2, dist, mx, my, slope, isAr, numeralMode, onInsertImage]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" dir="ltr">
        <svg viewBox="0 0 280 220" className="w-full max-w-[300px] mx-auto">
          <line x1="15" y1="110" x2="265" y2="110" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="140" y1="15" x2="140" y2="205" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1={pA.px} y1={pA.py} x2={pB.px} y2={pB.py} stroke="#0D9488" strokeWidth="3" />
          <circle cx={pA.px} cy={pA.py} r="5.5" fill="#0284C7" />
          <circle cx={pB.px} cy={pB.py} r="5.5" fill="#7C3AED" />
          {!hideResult && <circle cx={pM.px} cy={pM.py} r="4.5" fill="#F59E0B" />}
          <text x={pA.px + 7} y={pA.py - 6} fontSize="10" fontWeight="800" fill="#0284C7">A({x1},{y1})</text>
          <text x={pB.px + 7} y={pB.py - 6} fontSize="10" fontWeight="800" fill="#7C3AED">B({x2},{y2})</text>
        </svg>
      </div>

      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2" dir="ltr">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 text-xs font-bold">
            <div>x₁={x1}, y₁={y1}</div>
            <input type="range" min={-6} max={6} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="w-full accent-sky-600" />
            <input type="range" min={-5} max={5} value={y1} onChange={(e) => setY1(Number(e.target.value))} className="w-full accent-sky-600" />
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 text-xs font-bold">
            <div>x₂={x2}, y₂={y2}</div>
            <input type="range" min={-6} max={6} value={x2} onChange={(e) => setX2(Number(e.target.value))} className="w-full accent-violet-600" />
            <input type="range" min={-5} max={5} value={y2} onChange={(e) => setY2(Number(e.target.value))} className="w-full accent-violet-600" />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-800 border border-teal-200 dark:border-teal-800 p-3 text-xs font-extrabold space-y-1">
          <div>{isAr ? 'البعد بين النقطتين AB:' : 'Distance AB:'} <span className="font-mono-num text-teal-600">{hideResult ? '؟' : fmtNum(dist, numeralMode, 3)}</span></div>
          <div>{isAr ? 'نقطة المنتصف M:' : 'Midpoint M:'} <span className="font-mono-num" dir="ltr">{hideResult ? '(?, ?)' : `(${fmtNum(mx, numeralMode, 1)}, ${fmtNum(my, numeralMode, 1)})`}</span></div>
          <div>
            {isAr ? 'الميل (m) والعمودي:' : 'Slope (m) & ⊥:'}{' '}
            <span className="font-mono-num text-indigo-600" dir="ltr">
              {hideResult ? '؟' : Number.isFinite(slope) ? `m = ${fmtNum(slope, numeralMode, 2)} | m⊥ = ${slope === 0 ? '∞' : fmtNum(-1 / slope, numeralMode, 2)}` : '∞ | m⊥ = 0'}
            </span>
          </div>
          {!hideResult && Number.isFinite(slope) && (
            <div className="font-mono-num text-slate-600 dark:text-slate-300" dir="ltr">
              y = {fmtNum(slope, numeralMode, 2)}x {intercept >= 0 ? `+ ${fmtNum(intercept, numeralMode, 2)}` : `− ${fmtNum(Math.abs(intercept), numeralMode, 2)}`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
