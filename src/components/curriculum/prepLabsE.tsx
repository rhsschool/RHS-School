import React, { useEffect, useState } from 'react';
import { Volume2, CheckCircle2, AlertCircle, Plus, Minus } from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { LabConfig } from '../../data/curriculumTypes';
import { primarySFX } from './soundFX';

interface PrepLabProps {
  config: LabConfig;
  language: Language;
  numeralMode: NumeralMode;
  resetSignal: number;
}

/* =====================================================================
 * 1. FUNCTIONS, POLYNOMIAL ZEROS & RATIONAL FUNCTIONS LAB (Prep 3 Unit 2)
 * ===================================================================== */
export const PrepFunctionsRationalLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'quadratic';

  // Quadratic & Poly Zeros state
  const [qa, setQa] = useState(1);
  const [qb, setQb] = useState(-2);
  const [qc, setQc] = useState(-3);
  const [polyPreset, setPolyPreset] = useState<'diff_sq' | 'linear' | 'const_zero' | 'const_five' | 'no_real'>('diff_sq');

  // Rational domain & common domain & ops state
  const [ratPreset, setRatPreset] = useState(0);
  const [ratOp, setRatOp] = useState<'add' | 'sub' | 'mul' | 'div'>('add');
  const [opStep, setOpStep] = useState(0);

  useEffect(() => {
    setQa(1);
    setQb(-2);
    setQc(-3);
    setPolyPreset('diff_sq');
    setRatPreset(0);
    setRatOp('add');
    setOpStep(0);
  }, [resetSignal, variant]);

  if (variant === 'quadratic' || variant === 'poly_zeros') {
    const isZeros = variant === 'poly_zeros';

    // Polynomial presets when in poly_zeros mode
    const polyMap: Record<
      typeof polyPreset,
      { expr: string; fn: (x: number) => number; zerosAr: string; zerosEn: string; roots: number[] }
    > = {
      diff_sq: { expr: 'f(x) = x² - 4', fn: (x) => x * x - 4, zerosAr: 'ص(د) = {٢، -٢}', zerosEn: 'Z(f) = {2, -2}', roots: [-2, 2] },
      linear: { expr: 'f(x) = 2x - 6', fn: (x) => 2 * x - 6, zerosAr: 'ص(د) = {٣}', zerosEn: 'Z(f) = {3}', roots: [3] },
      const_five: { expr: 'f(x) = 5', fn: () => 5, zerosAr: 'ص(د) = ∅ (المجموعة الخالية)', zerosEn: 'Z(f) = ∅ (No zeros)', roots: [] },
      const_zero: { expr: 'f(x) = 0', fn: () => 0, zerosAr: 'ص(د) = ح (جميع الأعداد الحقيقية)', zerosEn: 'Z(f) = ℝ (All Real Numbers)', roots: [-4, -2, 0, 2, 4] },
      no_real: { expr: 'f(x) = x² + 1', fn: (x) => x * x + 1, zerosAr: 'ص(د) = ∅ (لا يقطع محور السينات)', zerosEn: 'Z(f) = ∅ (No real roots)', roots: [] },
    };

    const vertexX = qa !== 0 ? Math.round((-qb / (2 * qa)) * 100) / 100 : 0;
    const vertexY = Math.round((qa * vertexX * vertexX + qb * vertexX + qc) * 100) / 100;
    const evalFn = isZeros ? polyMap[polyPreset].fn : (x: number) => qa * x * x + qb * x + qc;

    // SVG mapping: x in [-5, 5], y in [-6, 6]
    const toPxX = (x: number) => 140 + x * 24;
    const toPxY = (y: number) => 140 - y * 18;
    const pathPts: string[] = [];
    for (let x = -5; x <= 5; x += 0.2) {
      const y = evalFn(x);
      if (y >= -7 && y <= 7) {
        pathPts.push(`${pathPts.length === 0 ? 'M' : 'L'} ${toPxX(x).toFixed(1)} ${toPxY(y).toFixed(1)}`);
      }
    }

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isZeros
                  ? isAr
                    ? 'مجموعة الأصفار الحقيقية لدوال كثيرات الحدود'
                    : 'Set of Real Zeros of Polynomials'
                  : isAr
                  ? 'مختبر الدالة التربيعية ورأس المنحنى'
                  : 'Quadratic Function & Parabola Lab'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isZeros
                  ? isAr
                    ? 'أصفار الدالة هي قيم س التي تجعل د(س) = ٠ (تقاطع المنحنى مع محور السينات)'
                    : 'Real zeros Z(f) are the x-values where f(x) = 0 (x-intercepts)'
                  : isAr
                  ? 'د(س) = أ س² + ب س + ج · استكشف الفتحة، محور التماثل، والقيمة الصغرى أو العظمى'
                  : 'f(x) = ax² + bx + c · Explore opening direction, vertex, axis of symmetry & min/max'}
              </p>
            </div>
            {!isZeros && (
              <button
                type="button"
                onClick={() => primarySFX.playCurveSweep(qa > 0)}
                className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>{isAr ? 'نغمة المنحنى' : 'Curve Sweep'}</span>
              </button>
            )}
          </div>

          {isZeros && (
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'diff_sq', label: 'x² - 4' },
                  { id: 'linear', label: '2x - 6' },
                  { id: 'const_five', label: 'f(x) = 5' },
                  { id: 'const_zero', label: 'f(x) = 0' },
                  { id: 'no_real', label: 'x² + 1' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPolyPreset(p.id);
                    primarySFX.playPlotPing(3);
                  }}
                  dir="ltr"
                  className={`px-3.5 py-2 rounded-xl text-xs font-black font-mono-num ${
                    polyPreset === p.id ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {formatNum(p.label, numeralMode)}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 flex justify-center">
              <svg viewBox="0 0 280 280" className="w-full max-w-[280px] h-auto">
                {[-4, -2, 0, 2, 4].map((u) => (
                  <g key={u}>
                    <line x1={toPxX(u)} y1="15" x2={toPxX(u)} y2="265" stroke={u === 0 ? '#0F172A' : '#E2E8F0'} strokeWidth={u === 0 ? 2 : 1} />
                    <line x1="15" y1={toPxY(u)} x2="265" y2={toPxY(u)} stroke={u === 0 ? '#0F172A' : '#E2E8F0'} strokeWidth={u === 0 ? 2 : 1} />
                  </g>
                ))}
                {!isZeros && (
                  <line x1={toPxX(vertexX)} y1="15" x2={toPxX(vertexX)} y2="265" stroke="#F59E0B" strokeWidth="1.8" strokeDasharray="4 3" />
                )}
                <path d={pathPts.join(' ')} fill="none" stroke="#0284C7" strokeWidth="3" />
                {!isZeros ? (
                  <circle cx={toPxX(vertexX)} cy={toPxY(vertexY)} r="6" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" />
                ) : (
                  polyMap[polyPreset].roots.map((r) => (
                    <circle key={r} cx={toPxX(r)} cy={toPxY(0)} r="6" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                  ))
                )}
              </svg>
            </div>

            {isZeros ? (
              <div className="space-y-3">
                <div dir="ltr" className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono-num text-lg font-black text-indigo-600">
                  {formatNum(polyMap[polyPreset].expr, numeralMode)}
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 text-center text-sm font-black text-emerald-700 dark:text-emerald-300">
                  {formatNum(isAr ? polyMap[polyPreset].zerosAr : polyMap[polyPreset].zerosEn, numeralMode)}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div dir="ltr" className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono-num text-base font-black text-sky-600">
                  {formatNum(`f(x) = ${qa}x² ${qb >= 0 ? `+ ${qb}x` : `- ${Math.abs(qb)}x`} ${qc >= 0 ? `+ ${qc}` : `- ${Math.abs(qc)}`}`, numeralMode)}
                </div>

                {[
                  { lbl: 'a (≠ 0)', val: qa, set: (v: number) => setQa(v === 0 ? 1 : v), min: -2, max: 2 },
                  { lbl: 'b', val: qb, set: setQb, min: -4, max: 4 },
                  { lbl: 'c', val: qc, set: setQc, min: -4, max: 4 },
                ].map((sl) => (
                  <div key={sl.lbl} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold font-mono-num">
                      <span>{sl.lbl}</span>
                      <span>{formatNum(sl.val, numeralMode)}</span>
                    </div>
                    <input
                      type="range"
                      min={sl.min}
                      max={sl.max}
                      step={1}
                      value={sl.val}
                      onChange={(e) => {
                        sl.set(Number(e.target.value));
                        primarySFX.playPlotPing(4);
                      }}
                      className="w-full accent-sky-600"
                    />
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-2 text-center text-xs font-black">
                  <div className="p-2.5 rounded-xl bg-pink-50 dark:bg-pink-950/30 border border-pink-200 text-pink-700 dark:text-pink-300 font-mono-num">
                    {isAr ? 'رأس المنحنى:' : 'Vertex:'} {formatNum(`(${vertexX}, ${vertexY})`, numeralMode)}
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-800 dark:text-amber-300">
                    {qa > 0
                      ? isAr
                        ? `قيمة صغرى = ${formatNum(vertexY, numeralMode)}`
                        : `Min = ${vertexY}`
                      : isAr
                      ? `قيمة عظمى = ${formatNum(vertexY, numeralMode)}`
                      : `Max = ${vertexY}`}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'rational_domain' || variant === 'common_domain') {
    const isCommon = variant === 'common_domain';
    const domainPresets = [
      { expr: 'n(x) = (x + 2) / (x - 3)', denomRoots: [3], domainAr: 'ح - {٣}', domainEn: 'ℝ - {3}' },
      { expr: 'n(x) = x / (x² - 9)', denomRoots: [-3, 3], domainAr: 'ح - {٣، -٣}', domainEn: 'ℝ - {3, -3}' },
      { expr: 'n(x) = 5 / (x² + 4)', denomRoots: [], domainAr: 'ح (المقام لا يساوي صفراً أبداً)', domainEn: 'ℝ (Denominator never 0)' },
    ];
    const commonPresets = [
      {
        n1: 'x / x²',
        n2: '(x - 1) / (x² - x)',
        d1Ar: 'ح - {٠}',
        d2Ar: 'ح - {٠، ١}',
        commonAr: 'ح - {٠، ١}',
        equalEverywhere: false,
        reasonAr: 'مختزلة كل منهما = ١/س ولكن مجالهما مختلفان؛ لذا ن₁ = ن₂ على المجال المشترك ح - {٠، ١} فقط',
        reasonEn: 'Both simplify to 1/x, so n₁ = n₂ only on the common domain ℝ - {0, 1}',
      },
      {
        n1: '(x² - 4) / (x - 2)',
        n2: '(x + 2)',
        d1Ar: 'ح - {٢}',
        d2Ar: 'ح',
        commonAr: 'ح - {٢}',
        equalEverywhere: false,
        reasonAr: 'الأولى غير معرفة عند س = ٢ بينما الثانية معرفة دائماً، فيتساويان على المجال المشترك ح - {٢}',
        reasonEn: 'n₁ excludes x = 2 while n₂ does not; equal on common domain ℝ - {2}',
      },
      {
        n1: '(x + 3) / (x² - 9)',
        n2: '1 / (x - 3)',
        d1Ar: 'ح - {٣، -٣}',
        d2Ar: 'ح - {٣}',
        commonAr: 'ح - {٣، -٣}',
        equalEverywhere: false,
        reasonAr: 'المجال المشترك يستبعد أصفار المقامين معاً: {٣، -٣}',
        reasonEn: 'Common domain excludes denominator zeros of both functions: {3, -3}',
      },
    ];

    if (isCommon) {
      const cp = commonPresets[ratPreset % commonPresets.length];
      return (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isAr ? 'المجال المشترك وتساوي دوال الكسور الجبرية' : 'Common Domain & Equality of Rational Functions'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {commonPresets.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setRatPreset(idx);
                    primarySFX.playAlgebraLock();
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold ${
                    ratPreset % commonPresets.length === idx ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isAr ? `مقارنة ${formatNum(idx + 1, numeralMode)}` : `Case ${idx + 1}`}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                <div dir="ltr" className="font-mono-num text-base font-black text-sky-600">n₁(x) = {formatNum(cp.n1, numeralMode)}</div>
                <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {isAr ? 'مجال ن₁:' : 'Domain n₁:'} {formatNum(cp.d1Ar, numeralMode)}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                <div dir="ltr" className="font-mono-num text-base font-black text-emerald-600">n₂(x) = {formatNum(cp.n2, numeralMode)}</div>
                <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {isAr ? 'مجال ن₂:' : 'Domain n₂:'} {formatNum(cp.d2Ar, numeralMode)}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-xs font-black text-amber-800 dark:text-amber-200 space-y-1">
              <div>
                {isAr ? 'المجال المشترك =' : 'Common Domain ='} {formatNum(cp.commonAr, numeralMode)}
              </div>
              <div className="font-bold">{formatNum(isAr ? cp.reasonAr : cp.reasonEn, numeralMode)}</div>
            </div>
          </div>
        </div>
      );
    }

    const dp = domainPresets[ratPreset % domainPresets.length];
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            {isAr ? 'مجال دالة الكسر الجبري = ح - {أصفار المقام}' : 'Domain of Algebraic Rational Functions = ℝ - {Denominator Zeros}'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {domainPresets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setRatPreset(idx);
                  primarySFX.playPlotPing(idx + 2);
                }}
                dir="ltr"
                className={`px-3.5 py-2 rounded-xl text-xs font-black font-mono-num ${
                  ratPreset % domainPresets.length === idx ? 'bg-sky-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {formatNum(p.expr, numeralMode)}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4">
            <svg viewBox="0 0 420 70" className="w-full h-auto">
              <line x1="20" y1="35" x2="400" y2="35" stroke="#0284C7" strokeWidth="4" />
              {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((u) => {
                const px = 210 + u * 40;
                const excluded = dp.denomRoots.includes(u);
                return (
                  <g key={u}>
                    <line x1={px} y1="28" x2={px} y2="42" stroke="#64748B" strokeWidth="1.5" />
                    <circle
                      cx={px}
                      cy="35"
                      r={excluded ? 7 : 3.5}
                      fill={excluded ? '#FFFFFF' : '#0284C7'}
                      stroke={excluded ? '#DC2626' : 'none'}
                      strokeWidth={excluded ? 3 : 0}
                    />
                    <text x={px} y="58" textAnchor="middle" fontSize="11" fontWeight="bold" fill={excluded ? '#DC2626' : '#334155'}>
                      {formatNum(u, numeralMode)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 text-xs font-black text-rose-800 dark:text-rose-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {isAr ? 'المجال =' : 'Domain ='} {formatNum(isAr ? dp.domainAr : dp.domainEn, numeralMode)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'rational_ops' (+, -, ×, ÷ workbench)
  const opsData: Record<
    typeof ratOp,
    { expr: string; stepsAr: string[]; stepsEn: string[] }
  > = {
    add: {
      expr: 'x / (x² - 4)  +  2 / (x - 2)',
      stepsAr: [
        '١) نحلل المقامات: x / [(x - 2)(x + 2)] + 2 / (x - 2)',
        '٢) المجال قبل الاختزال = ح - {٢، -٢}',
        '٣) نوحد المقامات: [x + 2(x + 2)] / [(x - 2)(x + 2)] = (3x + 4) / [(x - 2)(x + 2)]',
      ],
      stepsEn: [
        '1) Factor denominators: x / [(x - 2)(x + 2)] + 2 / (x - 2)',
        '2) Domain = ℝ - {2, -2}',
        '3) Common denominator: (3x + 4) / [(x - 2)(x + 2)]',
      ],
    },
    sub: {
      expr: 'x² / (x - 1)  -  1 / (x - 1)',
      stepsAr: [
        '١) المقام موحد: (x² - 1) / (x - 1)',
        '٢) المجال قبل الاختزال = ح - {١}',
        '٣) نحلل البسط ونختزل: (x - 1)(x + 1) / (x - 1) = x + 1',
      ],
      stepsEn: [
        '1) Combine over common denominator: (x² - 1) / (x - 1)',
        '2) Domain before cancelling = ℝ - {1}',
        '3) Factor & cancel (x - 1): Result = x + 1',
      ],
    },
    mul: {
      expr: '(x² - 9) / (x + 2)  ×  (x² - 4) / (x + 3)',
      stepsAr: [
        '١) نحلل البسوط والمقامات: [(x - 3)(x + 3) / (x + 2)] × [(x - 2)(x + 2) / (x + 3)]',
        '٢) المجال قبل الاختزال = ح - {-٢، -٣}',
        '٣) نختزل الأقواس المتشابهة: الناتج في أبسط صورة = (x - 3)(x - 2)',
      ],
      stepsEn: [
        '1) Factor numerators & denominators completely',
        '2) Domain = ℝ - {-2, -3}',
        '3) Cancel (x + 3) and (x + 2): Result = (x - 3)(x - 2)',
      ],
    },
    div: {
      expr: '(x - 5) / (x + 1)  ÷  (x² - 25) / (x + 1)',
      stepsAr: [
        '١) نحول القسمة لضرب في المعكوس الضربي: [(x - 5)/(x + 1)] × [(x + 1)/((x - 5)(x + 5))]',
        '٢) المجال = ح - أصفار (المقسوم، ومقلوب المقسوم عليه) = ح - {-١، ٥، -٥}',
        '٣) نختزل المتشابه: الناتج = ١ / (x + 5)',
      ],
      stepsEn: [
        '1) Multiply by reciprocal: [(x - 5)/(x + 1)] × [(x + 1)/((x - 5)(x + 5))]',
        '2) Domain excludes zeros of denominator & inverted divisor: ℝ - {-1, 5, -5}',
        '3) Cancel (x - 5) and (x + 1): Result = 1 / (x + 5)',
      ],
    },
  };
  const activeOp = opsData[ratOp];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
        <h3 className="text-base font-black text-slate-900 dark:text-white">
          {isAr ? 'العمليات على الكسور الجبرية خطوة بخطوة' : 'Algebraic Fraction Operations Workbench'}
        </h3>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'add', ar: 'الجمع (+)', en: 'Addition (+)' },
              { id: 'sub', ar: 'الطرح (-)', en: 'Subtraction (-)' },
              { id: 'mul', ar: 'الضرب (×)', en: 'Multiplication (×)' },
              { id: 'div', ar: 'القسمة (÷)', en: 'Division (÷)' },
            ] as const
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setRatOp(o.id);
                setOpStep(0);
                primarySFX.playAlgebraLock();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold ${
                ratOp === o.id ? 'bg-sky-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {isAr ? o.ar : o.en}
            </button>
          ))}
        </div>

        <div dir="ltr" className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono-num text-base font-black text-indigo-600">
          {formatNum(activeOp.expr, numeralMode)}
        </div>

        <div className="space-y-2">
          {(isAr ? activeOp.stepsAr : activeOp.stepsEn).map((st, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setOpStep(idx)}
              className={`w-full text-start p-3 rounded-xl border text-xs font-bold transition-all ${
                opStep >= idx
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
              }`}
            >
              {formatNum(st, numeralMode)}
            </button>
          ))}
        </div>

        {opStep < 2 && (
          <button
            type="button"
            onClick={() => {
              setOpStep((s) => Math.min(2, s + 1));
              primarySFX.playAlgebraLock();
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black"
          >
            {isAr ? 'الخطوة التالية' : 'Next Step'}
          </button>
        )}
      </div>
    </div>
  );
};

/* =====================================================================
 * 2. STATISTICS LAB (freq_table, mean_beam, pie_sectors, cum_asc, grouped_central, dispersion)
 * ===================================================================== */
export const PrepStatsLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const variant = config.variant || 'mean_beam';

  const [values, setValues] = useState([4, 6, 8, 10, 12]);
  const [groupFreqs, setGroupFreqs] = useState([4, 7, 10, 6, 3]); // classes 10-, 20-, 30-, 40-, 50-
  const [pieCounts, setPieCounts] = useState([30, 45, 25, 20]);

  useEffect(() => {
    setValues([4, 6, 8, 10, 12]);
    setGroupFreqs([4, 7, 10, 6, 3]);
    setPieCounts([30, 45, 25, 20]);
  }, [resetSignal, variant]);

  if (variant === 'pie_sectors') {
    const total = pieCounts.reduce((s, v) => s + v, 0) || 1;
    const labelsAr = ['الرياضيات', 'العلوم', 'اللغة العربية', 'الإنجليزي'];
    const labelsEn = ['Math', 'Science', 'Arabic', 'English'];
    const colors = ['#0284C7', '#10B981', '#F59E0B', '#EC4899'];

    let accDeg = 0;
    const slices = pieCounts.map((c, idx) => {
      const ang = (c / total) * 360;
      const start = accDeg;
      accDeg += ang;
      return { count: c, deg: Math.round(ang * 10) / 10, pct: Math.round((c / total) * 100), start, end: accDeg, color: colors[idx], label: isAr ? labelsAr[idx] : labelsEn[idx] };
    });

    const polar = (cx: number, cy: number, r: number, aDeg: number) => {
      const a = ((aDeg - 90) * Math.PI) / 180;
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
    };

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            {isAr ? 'مختبر القطاعات الدائرية (الجزء ÷ الكل × ٣٦٠°)' : 'Pie Chart Central Angles Lab (Part / Total × 360°)'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 flex justify-center">
              <svg viewBox="0 0 220 220" className="w-52 h-52">
                {slices.map((sl, i) => {
                  const p1 = polar(110, 110, 88, sl.start);
                  const p2 = polar(110, 110, 88, sl.end - 0.1);
                  const large = sl.end - sl.start > 180 ? 1 : 0;
                  return (
                    <path
                      key={i}
                      d={`M 110 110 L ${p1.x} ${p1.y} A 88 88 0 ${large} 1 ${p2.x} ${p2.y} Z`}
                      fill={sl.color}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="cursor-pointer hover:opacity-90"
                      onClick={() => primarySFX.speak(`${sl.label}: ${sl.deg} ${isAr ? 'درجة' : 'degrees'}`, language)}
                    />
                  );
                })}
              </svg>
            </div>

            <div className="space-y-2.5">
              {slices.map((sl, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: sl.color }} />
                    <span className="text-xs font-black truncate">{sl.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-black font-mono-num text-slate-600 dark:text-slate-300">
                      {formatNum(`${sl.deg}° (${sl.pct}%)`, numeralMode)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPieCounts((prev) => prev.map((v, i) => (i === idx ? Math.max(5, v - 5) : v)))}
                      className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-700 flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPieCounts((prev) => prev.map((v, i) => (i === idx ? Math.min(80, v + 5) : v)))}
                      className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-700 flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'freq_table' || variant === 'cum_asc' || variant === 'grouped_central') {
    const bounds = [10, 20, 30, 40, 50, 60];
    const midpoints = [15, 25, 35, 45, 55];
    const totalFreq = groupFreqs.reduce((s, f) => s + f, 0) || 1;
    const sumFx = groupFreqs.reduce((s, f, i) => s + f * midpoints[i], 0);
    const groupedMean = Math.round((sumFx / totalFreq) * 10) / 10;

    let cum = 0;
    const cumRows = [
      { upper: 10, cumFreq: 0 },
      ...groupFreqs.map((f, i) => {
        cum += f;
        return { upper: bounds[i + 1], cumFreq: cum };
      }),
    ];
    const halfN = totalFreq / 2;
    // Interpolate median from ascending cumulative frequency curve
    let approxMedian = 35;
    for (let i = 0; i < cumRows.length - 1; i++) {
      const r1 = cumRows[i];
      const r2 = cumRows[i + 1];
      if (halfN >= r1.cumFreq && halfN <= r2.cumFreq && r2.cumFreq > r1.cumFreq) {
        approxMedian = Math.round((r1.upper + ((halfN - r1.cumFreq) / (r2.cumFreq - r1.cumFreq)) * 10) * 10) / 10;
        break;
      }
    }

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            {variant === 'freq_table'
              ? isAr
                ? 'تنظيم البيانات في جدول تكراري وتمثيله بالأعمدة'
                : 'Frequency Table & Live Bar Chart Builder'
              : variant === 'cum_asc'
              ? isAr
                ? 'الجدول المتجمع الصاعد والمنحنى البياني'
                : 'Ascending Cumulative Frequency Table & Curve'
              : isAr
              ? 'الوسط الحسابي والوسيط للجدول التكراري ذي المجموعات'
              : 'Grouped Data Mean & Graphical Median via Cumulative Curve'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3">
              <svg viewBox="0 0 320 200" className="w-full h-auto">
                <line x1="40" y1="170" x2="300" y2="170" stroke="#0F172A" strokeWidth="2" />
                <line x1="40" y1="20" x2="40" y2="170" stroke="#0F172A" strokeWidth="2" />

                {variant === 'freq_table' ? (
                  groupFreqs.map((f, i) => {
                    const barH = (f / Math.max(...groupFreqs, 1)) * 125;
                    const x = 58 + i * 48;
                    return (
                      <g key={i}>
                        <rect x={x} y={170 - barH} width="30" height={barH} rx="4" fill="#0284C7" />
                        <text x={x + 15} y={165 - barH} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0369A1">
                          {formatNum(f, numeralMode)}
                        </text>
                        <text x={x + 15} y="185" textAnchor="middle" fontSize="9" fill="#64748B">
                          {formatNum(`${bounds[i]}-`, numeralMode)}
                        </text>
                      </g>
                    );
                  })
                ) : (
                  <>
                    <polyline
                      fill="none"
                      stroke="#7C3AED"
                      strokeWidth="3"
                      points={cumRows
                        .map((r, i) => `${45 + i * 48},${170 - (r.cumFreq / totalFreq) * 135}`)
                        .join(' ')}
                    />
                    {cumRows.map((r, i) => (
                      <g key={i}>
                        <circle cx={45 + i * 48} cy={170 - (r.cumFreq / totalFreq) * 135} r="4.5" fill="#7C3AED" />
                        <text x={45 + i * 48} y="185" textAnchor="middle" fontSize="9" fill="#64748B">
                          {formatNum(r.upper, numeralMode)}
                        </text>
                      </g>
                    ))}
                    {variant === 'grouped_central' && (
                      <>
                        <line x1="40" y1={170 - 0.5 * 135} x2={45 + ((approxMedian - 10) / 10) * 48} y2={170 - 0.5 * 135} stroke="#EC4899" strokeWidth="2" strokeDasharray="4 3" />
                        <line x1={45 + ((approxMedian - 10) / 10) * 48} y1={170 - 0.5 * 135} x2={45 + ((approxMedian - 10) / 10) * 48} y2="170" stroke="#EC4899" strokeWidth="2" strokeDasharray="4 3" />
                      </>
                    )}
                  </>
                )}
              </svg>
            </div>

            <div className="space-y-2">
              {groupFreqs.map((f, i) => (
                <div key={i} className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-bold">
                  <span className="font-mono-num">
                    {isAr ? `المجموعة ${formatNum(`${bounds[i]}-`, numeralMode)}` : `Class ${bounds[i]}-`}
                  </span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setGroupFreqs((p) => p.map((x, idx) => (idx === i ? Math.max(1, x - 1) : x)))} className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-mono-num font-black">{formatNum(f, numeralMode)}</span>
                    <button type="button" onClick={() => setGroupFreqs((p) => p.map((x, idx) => (idx === i ? Math.min(18, x + 1) : x)))} className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 text-xs font-black text-indigo-800 dark:text-indigo-200 font-mono-num flex justify-between">
                <span>
                  {isAr ? 'الوسط الحسابي =' : 'Grouped Mean ='} {formatNum(groupedMean, numeralMode)}
                </span>
                <span>
                  {isAr ? 'الوسيط ≈' : 'Median ≈'} {formatNum(approxMedian, numeralMode)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 'mean_beam' or 'dispersion'
  const isDisp = variant === 'dispersion';
  const n = values.length;
  const mean = Math.round((values.reduce((s, v) => s + v, 0) / n) * 100) / 100;
  const range = Math.max(...values) - Math.min(...values);
  const variance = values.reduce((s, v) => s + (v - mean) * (v - mean), 0) / n;
  const stdDev = Math.round(Math.sqrt(variance) * 100) / 100;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isDisp
                ? isAr
                  ? 'مقاييس التشتت: المدى والانحراف المعياري (σ)'
                  : 'Dispersion Lab: Range & Standard Deviation (σ)'
                : isAr
                ? 'مختبر الوسط الحسابي (مجموع القيم ÷ عددها)'
                : 'Arithmetic Mean Balance Beam'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isDisp
                ? isAr
                  ? 'عدّل القيم ولاحظ كيف تزيد أو تقل أشرطة الانحراف عن الوسط وقيمة سيجما (σ)'
                  : 'Adjust values to see deviations from the mean and Standard Deviation σ change live'
                : isAr
                ? 'حرّك القيم لمشاهدة كيف ينزاح مركز الاتزان (الوسط الحسابي) لحظياً'
                : 'Adjust data points and watch the balance fulcrum (Mean) shift live'}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              primarySFX.speak(
                isDisp
                  ? isAr
                    ? `المدى ${range} والانحراف المعياري ${stdDev}`
                    : `Range is ${range}, standard deviation is ${stdDev}`
                  : isAr
                  ? `الوسط الحسابي يساوي ${mean}`
                  : `Arithmetic mean is ${mean}`,
                language
              )
            }
            className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>{isAr ? 'استمع' : 'Speak'}</span>
          </button>
        </div>

        {/* Visual deviation / value chart */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
          {values.map((v, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-bold font-mono-num">
                <span>
                  {isAr ? `س${formatNum(idx + 1, numeralMode)}` : `x${idx + 1}`} = {formatNum(v, numeralMode)}
                </span>
                <span className="text-slate-500">
                  {isAr ? 'الانحراف عن الوسط:' : 'Dev:'} {formatNum(Math.round((v - mean) * 100) / 100, numeralMode)}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                value={v}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setValues((prev) => prev.map((item, i) => (i === idx ? next : item)));
                  primarySFX.playPlotPing(next % 8);
                }}
                className="w-full accent-sky-600"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500">{isAr ? 'الوسط الحسابي (س̄)' : 'Mean (x̄)'}</div>
            <div className="text-lg font-black text-sky-600 font-mono-num">{formatNum(mean, numeralMode)}</div>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500">{isAr ? 'المدى (أكبر - أصغر)' : 'Range'}</div>
            <div className="text-lg font-black text-amber-600 font-mono-num">{formatNum(range, numeralMode)}</div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">{isAr ? 'الانحراف المعياري (σ)' : 'Std Dev (σ)'}</div>
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-300 font-mono-num">{formatNum(stdDev, numeralMode)}</div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            {stdDev === 0
              ? isAr
                ? 'جميع القيم متساوية ⇐ الانحراف المعياري = صفر (أدنى تشتت ممكن)'
                : 'All values are equal ⟹ Standard Deviation σ = 0 (zero dispersion)'
              : isAr
              ? `كلما تقاربت القيم من الوسط الحسابي (${formatNum(mean, numeralMode)}) قل الانحراف المعياري σ`
              : `Closer values around the mean (${mean}) yield a smaller Standard Deviation σ`}
          </span>
        </div>
      </div>
    </div>
  );
};
