import React, { useEffect, useState } from 'react';
import { Volume2, CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';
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

const gcd = (a: number, b: number): number => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};

/* =====================================================================
 * 1. PROPORTION & APPLICATIONS (1-1 & 1-2 Prep 1)
 * ===================================================================== */
export const PrepProportionLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const mode = config.variant === 'applications' ? 'applications' : 'proportion';

  // Proportion state: a/b vs c/d
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [c, setC] = useState(6);
  const [d, setD] = useState(8);

  // Applications sub-mode
  const [appTab, setAppTab] = useState<'percent' | 'scale' | 'division'>('percent');
  const [pct, setPct] = useState(35);
  const [baseAmount, setBaseAmount] = useState(200);
  const [mapCm, setMapCm] = useState(4);
  const [scaleDenom, setScaleDenom] = useState(100000); // 1 : 100,000 -> 1 cm = 1 km
  const [divTotal, setDivTotal] = useState(120);
  const [ratioLeft, setRatioLeft] = useState(2);
  const [ratioRight, setRatioRight] = useState(3);

  useEffect(() => {
    setA(3);
    setB(4);
    setC(6);
    setD(8);
    setPct(35);
    setBaseAmount(200);
    setMapCm(4);
    setScaleDenom(100000);
    setDivTotal(120);
    setRatioLeft(2);
    setRatioRight(3);
  }, [resetSignal]);

  if (mode === 'proportion') {
    const leftCross = a * d;
    const rightCross = b * c;
    const isProportional = leftCross === rightCross;
    const autoMatchD = Math.round((b * c) / a);

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'مختبر التناسب وحاصل ضرب الطرفين والوسطين' : 'Proportion & Cross-Product Tuner'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'تتناسب الكميات عندما يتساوى أ/ب = ج/د أي أ × د = ب × ج' : 'Quantities are proportional when a/b = c/d (a × d = b × c)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (autoMatchD >= 1 && autoMatchD <= 24) {
                  setD(autoMatchD);
                  primarySFX.playAlgebraLock();
                  primarySFX.speak(
                    isAr ? `الآن النسبتان متساويتان لأن ${a} في ${autoMatchD} يساوي ${b} في ${c}` : 'Balanced proportion!',
                    language
                  );
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-extrabold whitespace-nowrap shrink-0 hover:bg-teal-700"
            >
              {isAr ? 'ضبط تلقائي للتناسب' : 'Auto-Balance Proportion'}
            </button>
          </div>

          {/* Dual Ratio Visual Equation & Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 text-center space-y-2">
              <div className="text-xs font-bold text-slate-500">{isAr ? 'النسبة الأولى (أ / ب)' : 'First Ratio (a / b)'}</div>
              <div className="text-3xl font-black text-sky-600 dark:text-sky-400 font-mono-num">
                {formatNum(`${a} / ${b}`, numeralMode)}
              </div>
              <div className="h-4 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden flex">
                <div className="bg-sky-500 transition-all" style={{ width: `${(a / (a + b)) * 100}%` }} />
                <div className="bg-sky-200 dark:bg-sky-900 flex-1" />
              </div>
            </div>

            <div className={`rounded-xl border-2 p-4 text-center space-y-1 transition-colors ${
              isProportional
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                : 'border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
            }`}>
              <div className="flex items-center justify-center gap-1.5 text-sm font-black">
                {isProportional ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                <span>
                  {isProportional
                    ? isAr ? 'تناسب صحيح (=)' : 'Proportional (=)'
                    : isAr ? 'غير متناسب (≠)' : 'Not Proportional (≠)'}
                </span>
              </div>
              <div className="text-xs font-bold font-mono-num">
                {formatNum(`الطرفان: ${a} × ${d} = ${leftCross}`, numeralMode)}
              </div>
              <div className="text-xs font-bold font-mono-num">
                {formatNum(`الوسطان: ${b} × ${c} = ${rightCross}`, numeralMode)}
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 text-center space-y-2">
              <div className="text-xs font-bold text-slate-500">{isAr ? 'النسبة الثانية (ج / د)' : 'Second Ratio (c / d)'}</div>
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 font-mono-num">
                {formatNum(`${c} / ${d}`, numeralMode)}
              </div>
              <div className="h-4 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden flex">
                <div className="bg-indigo-500 transition-all" style={{ width: `${(c / (c + d)) * 100}%` }} />
                <div className="bg-indigo-200 dark:bg-indigo-900 flex-1" />
              </div>
            </div>
          </div>

          {/* 4 Sliders */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: isAr ? 'أ (الحد الأول)' : 'a (1st)', val: a, set: setA, max: 12 },
              { label: isAr ? 'ب (الحد الثاني)' : 'b (2nd)', val: b, set: setB, max: 16 },
              { label: isAr ? 'ج (الحد الثالث)' : 'c (3rd)', val: c, set: setC, max: 18 },
              { label: isAr ? 'د (الحد الرابع)' : 'd (4th)', val: d, set: setD, max: 24 },
            ].map((item, idx) => (
              <label key={idx} className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
                <div className="flex justify-between text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  <span>{item.label}</span>
                  <span className="font-mono-num text-sky-600">{formatNum(item.val, numeralMode)}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={item.max}
                  value={item.val}
                  onChange={(e) => {
                    const nv = Number(e.target.value);
                    item.set(nv);
                    primarySFX.playBlockSnap(nv % 6);
                  }}
                  className="w-full accent-sky-600"
                />
              </label>
            ))}
          </div>

          {/* Proportional Ratio Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs font-bold border-collapse">
              <thead>
                <tr className="bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  <th className="p-2 border border-slate-300 dark:border-slate-700">{isAr ? 'مضاعف النسبة' : 'Scale Factor'}</th>
                  {[1, 2, 3, 4, 5].map((k) => (
                    <th key={k} className="p-2 border border-slate-300 dark:border-slate-700 font-mono-num">
                      ×{formatNum(k, numeralMode)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-900 font-mono-num">
                <tr>
                  <td className="p-2 border border-slate-200 dark:border-slate-700 font-extrabold text-sky-600">{isAr ? 'الكمية ١' : 'Qty 1'}</td>
                  {[1, 2, 3, 4, 5].map((k) => (
                    <td key={k} className="p-2 border border-slate-200 dark:border-slate-700">{formatNum(a * k, numeralMode)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 dark:border-slate-700 font-extrabold text-indigo-600">{isAr ? 'الكمية ٢' : 'Qty 2'}</td>
                  {[1, 2, 3, 4, 5].map((k) => (
                    <td key={k} className="p-2 border border-slate-200 dark:border-slate-700">{formatNum(b * k, numeralMode)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Applications of Ratio & Proportion (Percentage | Scale | Proportional Division)
  const pctValue = Math.round(((pct * baseAmount) / 100) * 100) / 100;
  const realKm = (mapCm * scaleDenom) / 100000;
  const sumParts = ratioLeft + ratioRight;
  const share1 = Math.round(((divTotal * ratioLeft) / sumParts) * 100) / 100;
  const share2 = Math.round(((divTotal * ratioRight) / sumParts) * 100) / 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit">
        {[
          { id: 'percent' as const, ar: 'النسبة المئوية (%)', en: 'Percentage (%)' },
          { id: 'scale' as const, ar: 'مقياس الرسم', en: 'Map Scale' },
          { id: 'division' as const, ar: 'التقسيم التناسبي', en: 'Proportional Division' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              primarySFX.playClick();
              setAppTab(t.id);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors ${
              appTab === t.id
                ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      {appTab === 'percent' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5">
          {/* 10x10 Percentage Grid */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
              {isAr ? 'شبكة المئة (كل مربع يمثل ١٪):' : '100-Square Percent Grid (1 square = 1%):'}
            </div>
            <div className="grid grid-cols-10 gap-1 max-w-[260px] mx-auto bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
              {Array.from({ length: 100 }, (_, i) => {
                const filled = i < pct;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setPct(i + 1);
                      primarySFX.playBlockSnap((i + 1) % 8);
                    }}
                    className={`aspect-square rounded-[3px] transition-colors ${
                      filled ? 'bg-teal-500' : 'bg-slate-200 dark:bg-slate-700 hover:bg-teal-200'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
              <div className="text-xs font-bold text-slate-500">{isAr ? 'معادلة النسبة المئوية' : 'Percentage Formula'}</div>
              <div className="text-xl font-black text-teal-700 dark:text-teal-300 font-mono-num">
                {formatNum(`${pct}% × ${baseAmount} = ${pctValue}`, numeralMode)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 font-mono-num">
                {formatNum(`الكسر العشري = ${(pct / 100).toFixed(2)}`, numeralMode)}
              </div>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'النسبة المئوية' : 'Percentage'}</span>
                <span className="font-mono-num text-teal-600">{formatNum(`${pct}%`, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={pct}
                onChange={(e) => {
                  setPct(Number(e.target.value));
                  primarySFX.playRulerSlide();
                }}
                className="w-full accent-teal-600"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'القيمة الكلية' : 'Total Amount'}</span>
                <span className="font-mono-num text-sky-600">{formatNum(baseAmount, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={50}
                max={1000}
                step={50}
                value={baseAmount}
                onChange={(e) => {
                  setBaseAmount(Number(e.target.value));
                  primarySFX.playClick();
                }}
                className="w-full accent-sky-600"
              />
            </label>
          </div>
        </div>
      )}

      {appTab === 'scale' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'مقياس الرسم = الطول في الرسم ÷ الطول الحقيقي' : 'Scale = Drawing Length ÷ Real Length'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
              <div className="text-xs font-extrabold text-slate-500">
                {isAr ? 'الطول على الخريطة (بالسنتيمتر)' : 'Map Length (cm)'}
              </div>
              <div className="h-8 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 rounded-lg relative flex items-center px-2">
                <div
                  className="h-2.5 bg-sky-600 rounded-full transition-all"
                  style={{ width: `${(mapCm / 12) * 100}%` }}
                />
              </div>
              <input
                type="range"
                min={1}
                max={12}
                value={mapCm}
                onChange={(e) => {
                  setMapCm(Number(e.target.value));
                  primarySFX.playRulerSlide();
                }}
                className="w-full accent-sky-600"
              />
              <div className="text-sm font-black font-mono-num text-sky-700 dark:text-sky-300">
                {formatNum(`${mapCm} سم`, numeralMode)}
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
              <div className="text-xs font-extrabold text-slate-500">
                {isAr ? 'اختر مقياس الرسم' : 'Select Scale Ratio'}
              </div>
              <div className="flex flex-wrap gap-2">
                {[50000, 100000, 250000, 500000].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setScaleDenom(s);
                      primarySFX.playAlgebraLock();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black font-mono-num border ${
                      scaleDenom === s
                        ? 'bg-teal-600 text-white border-teal-700'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {formatNum(`1 : ${s.toLocaleString('en-US')}`, numeralMode)}
                  </button>
                ))}
              </div>
              <div className="pt-2 text-base font-black text-emerald-700 dark:text-emerald-300 font-mono-num">
                {isAr
                  ? `المسافة الحقيقية = ${formatNum(realKm, numeralMode)} كم`
                  : `Real Distance = ${realKm} km`}
              </div>
            </div>
          </div>
        </div>
      )}

      {appTab === 'division' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          <div className="text-sm font-black text-slate-900 dark:text-white font-mono-num">
            {isAr
              ? `تقسيم مبلغ ${formatNum(divTotal, numeralMode)} ج.م بنسبة ${formatNum(ratioLeft, numeralMode)} : ${formatNum(ratioRight, numeralMode)}`
              : `Split ${divTotal} in ratio ${ratioLeft} : ${ratioRight}`}
          </div>

          <div className="h-10 rounded-xl overflow-hidden flex border border-slate-300 dark:border-slate-600 font-mono-num text-xs font-black text-white">
            <div
              style={{ width: `${(ratioLeft / sumParts) * 100}%` }}
              className="bg-sky-600 flex items-center justify-center transition-all"
            >
              {formatNum(`${share1}`, numeralMode)}
            </div>
            <div
              style={{ width: `${(ratioRight / sumParts) * 100}%` }}
              className="bg-amber-600 flex items-center justify-center transition-all"
            >
              {formatNum(`${share2}`, numeralMode)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="rounded-xl bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-xs font-bold">{isAr ? 'المبلغ الكلي' : 'Total'}: {formatNum(divTotal, numeralMode)}</div>
              <input
                type="range"
                min={30}
                max={300}
                step={10}
                value={divTotal}
                onChange={(e) => setDivTotal(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>
            <label className="rounded-xl bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-xs font-bold">{isAr ? 'أجزاء الأول' : 'Part 1'}: {formatNum(ratioLeft, numeralMode)}</div>
              <input
                type="range"
                min={1}
                max={8}
                value={ratioLeft}
                onChange={(e) => {
                  setRatioLeft(Number(e.target.value));
                  primarySFX.playBlockSnap(Number(e.target.value));
                }}
                className="w-full accent-sky-600"
              />
            </label>
            <label className="rounded-xl bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-xs font-bold">{isAr ? 'أجزاء الثاني' : 'Part 2'}: {formatNum(ratioRight, numeralMode)}</div>
              <input
                type="range"
                min={1}
                max={8}
                value={ratioRight}
                onChange={(e) => {
                  setRatioRight(Number(e.target.value));
                  primarySFX.playBlockSnap(Number(e.target.value));
                }}
                className="w-full accent-amber-600"
              />
            </label>
          </div>

          <div className="text-xs font-bold text-slate-600 dark:text-slate-300 font-mono-num">
            {isAr
              ? `مجموع الأجزاء = ${formatNum(sumParts, numeralMode)} ← قيمة الجزء الواحد = ${formatNum(
                  Math.round((divTotal / sumParts) * 100) / 100,
                  numeralMode
                )}`
              : `Total parts = ${sumParts} -> Value per part = ${Math.round((divTotal / sumParts) * 100) / 100}`}
          </div>
        </div>
      )}
    </div>
  );
};

/* =====================================================================
 * 2. VENN DIAGRAM & SET OPERATIONS LAB (1-3 Prep 1)
 * ===================================================================== */
type VennZone = 'A' | 'AB' | 'B' | 'U';
type SetOperation = 'union' | 'intersect' | 'diffAB' | 'diffBA' | 'compA';

export const PrepVennSetsLab: React.FC<PrepLabProps> = ({
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const [zones, setZones] = useState<Record<number, VennZone>>({
    1: 'A',
    2: 'A',
    3: 'AB',
    4: 'AB',
    5: 'B',
    6: 'B',
    7: 'U',
    8: 'U',
  });
  const [selectedEl, setSelectedEl] = useState<number>(1);
  const [op, setOp] = useState<SetOperation>('intersect');

  useEffect(() => {
    setZones({ 1: 'A', 2: 'A', 3: 'AB', 4: 'AB', 5: 'B', 6: 'B', 7: 'U', 8: 'U' });
    setSelectedEl(1);
    setOp('intersect');
  }, [resetSignal]);

  const setA = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => zones[n] === 'A' || zones[n] === 'AB');
  const setB = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => zones[n] === 'B' || zones[n] === 'AB');

  const resultSet = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => {
    const z = zones[n];
    if (op === 'union') return z === 'A' || z === 'AB' || z === 'B';
    if (op === 'intersect') return z === 'AB';
    if (op === 'diffAB') return z === 'A';
    if (op === 'diffBA') return z === 'B';
    return z === 'B' || z === 'U'; // compA
  });

  const opMeta: Record<SetOperation, { sym: string; ar: string; en: string }> = {
    union: { sym: 'س ∪ ص', ar: 'الاتحاد: كل عناصر س أو ص', en: 'Union (A ∪ B)' },
    intersect: { sym: 'س ∩ ص', ar: 'التقاطع: العناصر المشتركة بين س و ص', en: 'Intersection (A ∩ B)' },
    diffAB: { sym: 'س - ص', ar: 'الفرق: العناصر الموجودة في س وليست في ص', en: 'Difference (A - B)' },
    diffBA: { sym: 'ص - س', ar: 'الفرق: العناصر الموجودة في ص وليست في س', en: 'Difference (B - A)' },
    compA: { sym: "س'", ar: 'مكملة س: كل عناصر ش غير الموجودة في س', en: "Complement (A')" },
  };

  const zoneCoords: Record<VennZone, Array<{ x: number; y: number }>> = {
    A: [{ x: 115, y: 120 }, { x: 145, y: 165 }, { x: 100, y: 170 }, { x: 135, y: 95 }],
    AB: [{ x: 220, y: 115 }, { x: 220, y: 155 }, { x: 205, y: 135 }, { x: 235, y: 135 }],
    B: [{ x: 300, y: 120 }, { x: 330, y: 165 }, { x: 285, y: 170 }, { x: 315, y: 95 }],
    U: [{ x: 45, y: 45 }, { x: 395, y: 45 }, { x: 45, y: 230 }, { x: 395, y: 230 }],
  };

  const placeInZone = (zone: VennZone) => {
    setZones((prev) => ({ ...prev, [selectedEl]: zone }));
    primarySFX.playBlockSnap(selectedEl);
  };

  const groupedZones: Record<VennZone, number[]> = { A: [], AB: [], B: [], U: [] };
  [1, 2, 3, 4, 5, 6, 7, 8].forEach((n) => groupedZones[zones[n]].push(n));

  return (
    <div className="space-y-4">
      {/* Operation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          {(Object.keys(opMeta) as SetOperation[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setOp(k);
                primarySFX.playAlgebraLock();
                primarySFX.speak(isAr ? opMeta[k].ar : opMeta[k].en, language);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors whitespace-nowrap ${
                op === k
                  ? 'bg-white dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isAr ? opMeta[k].sym : opMeta[k].en}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            primarySFX.speak(
              isAr ? `${opMeta[op].ar}. الناتج يضم ${resultSet.length} عناصر` : opMeta[op].en,
              language
            )
          }
          className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-xs font-extrabold flex items-center gap-1.5"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>{isAr ? 'استمع للعملية' : 'Speak'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Interactive SVG Venn Diagram */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          <svg viewBox="0 0 440 265" className="w-full max-w-[520px] mx-auto select-none">
            <defs>
              <clipPath id="prepClipA">
                <circle cx="165" cy="135" r="88" />
              </clipPath>
              <clipPath id="prepClipB">
                <circle cx="275" cy="135" r="88" />
              </clipPath>
            </defs>

            {/* Universal Set Box */}
            <rect
              x="12"
              y="14"
              width="416"
              height="240"
              rx="18"
              fill={op === 'compA' ? 'rgba(14,165,233,0.14)' : 'rgba(148,163,184,0.08)'}
              stroke="#64748b"
              strokeWidth="2"
              className="cursor-pointer"
              onClick={() => placeInZone('U')}
            />
            <text x="26" y="34" className="fill-slate-500 text-[13px] font-black">
              {isAr ? 'ش (الشاملة)' : 'U (Universal)'}
            </text>

            {/* Circle A Base */}
            <circle
              cx="165"
              cy="135"
              r="88"
              fill={
                op === 'union' || op === 'diffAB'
                  ? 'rgba(14,165,233,0.22)'
                  : op === 'compA'
                  ? '#ffffff'
                  : 'rgba(14,165,233,0.07)'
              }
              stroke="#0284c7"
              strokeWidth="2.5"
              className="cursor-pointer"
              onClick={() => placeInZone('A')}
            />

            {/* Circle B Base */}
            <circle
              cx="275"
              cy="135"
              r="88"
              fill={
                op === 'union' || op === 'diffBA' || op === 'compA'
                  ? 'rgba(16,185,129,0.22)'
                  : 'rgba(16,185,129,0.07)'
              }
              stroke="#059669"
              strokeWidth="2.5"
              className="cursor-pointer"
              onClick={() => placeInZone('B')}
            />

            {/* Exclude overlap when diffAB, diffBA, or compA */}
            {(op === 'diffAB' || op === 'diffBA' || op === 'compA') && (
              <circle
                cx="165"
                cy="135"
                r="88"
                clipPath="url(#prepClipB)"
                fill="rgba(255,255,255,0.75)"
                className="cursor-pointer"
                onClick={() => placeInZone('AB')}
              />
            )}

            {/* Highlight Intersection when op === 'intersect' or clickable AB hit zone */}
            <circle
              cx="165"
              cy="135"
              r="88"
              clipPath="url(#prepClipB)"
              fill={op === 'intersect' ? 'rgba(99,102,241,0.34)' : 'transparent'}
              className="cursor-pointer"
              onClick={() => placeInZone('AB')}
            />

            <text x="125" y="65" className="fill-sky-700 dark:fill-sky-300 text-sm font-black">
              {isAr ? 'س' : 'A'}
            </text>
            <text x="305" y="65" className="fill-emerald-700 dark:fill-emerald-300 text-sm font-black">
              {isAr ? 'ص' : 'B'}
            </text>

            {/* Render Elements inside Zones */}
            {(Object.keys(groupedZones) as VennZone[]).map((z) =>
              groupedZones[z].map((num, idx) => {
                const pos = zoneCoords[z][idx % zoneCoords[z].length];
                const isSelected = selectedEl === num;
                const isInResult = resultSet.includes(num);
                return (
                  <g
                    key={num}
                    transform={`translate(${pos.x + Math.floor(idx / 4) * 26}, ${pos.y})`}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedEl(num);
                      primarySFX.playClick();
                    }}
                  >
                    <circle
                      r={isSelected ? 16 : 14}
                      fill={isInResult ? '#0284c7' : '#e2e8f0'}
                      stroke={isSelected ? '#f59e0b' : '#475569'}
                      strokeWidth={isSelected ? 3 : 1.5}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`text-xs font-black font-mono-num ${isInResult ? 'fill-white' : 'fill-slate-800'}`}
                    >
                      {formatNum(num, numeralMode)}
                    </text>
                  </g>
                );
              })
            )}
          </svg>
          <p className="text-[11px] font-bold text-slate-500 text-center">
            {isAr
              ? 'اضغط على أي عنصر لتحديده ثم اضغط داخل منطقة (س، التقاطع، ص، أو خارج الدائرتين ش) لنقله.'
              : 'Click an element to select it, then click a zone (A, A∩B, B, or U) to move it.'}
          </p>
        </div>

        {/* Zone Mover & Output Panel */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
              {isAr ? `نقل العنصر (${formatNum(selectedEl, numeralMode)}) إلى:` : `Move ${selectedEl} to:`}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { z: 'A' as VennZone, label: isAr ? 'س فقط' : 'Only A' },
                { z: 'AB' as VennZone, label: isAr ? 'س ∩ ص' : 'Both (A∩B)' },
                { z: 'B' as VennZone, label: isAr ? 'ص فقط' : 'Only B' },
                { z: 'U' as VennZone, label: isAr ? 'خارجاً (ش)' : 'Outside (U)' },
              ].map((btn) => (
                <button
                  key={btn.z}
                  type="button"
                  onClick={() => placeInZone(btn.z)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-extrabold border ${
                    zones[selectedEl] === btn.z
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-xs font-bold font-mono-num bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
            <div>{isAr ? 'س' : 'A'} = &#123; {formatNum(setA.join(' , '), numeralMode)} &#125;</div>
            <div>{isAr ? 'ص' : 'B'} = &#123; {formatNum(setB.join(' , '), numeralMode)} &#125;</div>
          </div>

          <div className="rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 p-3 space-y-1">
            <div className="text-xs font-black text-sky-700 dark:text-sky-300">
              {isAr ? opMeta[op].ar : opMeta[op].en}
            </div>
            <div className="text-sm font-black text-slate-900 dark:text-white font-mono-num">
              {formatNum(
                resultSet.length > 0 ? `{ ${resultSet.join(' , ')} }` : '∅ (المجموعة الخالية)',
                numeralMode
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
 * 3. SIGNED INTEGERS & RATIONAL NUMBER OPERATIONS (1-4 & 1-5 Prep 1)
 * ===================================================================== */
export const PrepSignedOpsLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const isRational = config.variant === 'rationals';

  const [intA, setIntA] = useState(-3);
  const [intB, setIntB] = useState(5);
  const [op, setOp] = useState<'+' | '-' | '×' | '÷'>('+');

  // Rational inputs (n1/d1 op n2/d2)
  const [n1, setN1] = useState(-1);
  const [d1, setD1] = useState(2);
  const [n2, setN2] = useState(3);
  const [d2, setD2] = useState(4);

  useEffect(() => {
    setIntA(-3);
    setIntB(5);
    setOp('+');
    setN1(-1);
    setD1(2);
    setN2(3);
    setD2(4);
  }, [resetSignal]);

  if (!isRational) {
    const safeB = op === '÷' && intB === 0 ? 1 : intB;
    const result =
      op === '+'
        ? intA + safeB
        : op === '-'
        ? intA - safeB
        : op === '×'
        ? intA * safeB
        : Math.round((intA / safeB) * 100) / 100;

    const clampedPos = Math.max(-10, Math.min(10, result));

    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'مختبر العمليات على الأعداد الصحيحة (ص)' : 'Signed Integer Operations Lab (ℤ)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'الموجب (+) يتحرك يميناً أو لأعلى، والسالب (-) يتحرك يساراً أو لأسفل' : 'Positive moves right/up, negative moves left/down'}
              </p>
            </div>
            <div className="flex gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
              {(['+', '-', '×', '÷'] as const).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    setOp(sym);
                    primarySFX.playPlotPing(sym === '+' ? 2 : sym === '-' ? 0 : 4);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-black ${
                    op === sym
                      ? 'bg-white dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {/* Number Line + Thermal Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-center">
            <div className="lg:col-span-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
              <div className="text-center text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono-num">
                {formatNum(`(${intA}) ${op} (${safeB}) = ${result}`, numeralMode)}
              </div>

              <svg viewBox="0 0 640 110" className="w-full select-none">
                <line x1="20" y1="68" x2="620" y2="68" stroke="#64748b" strokeWidth="2.5" />
                {Array.from({ length: 21 }, (_, idx) => {
                  const v = idx - 10;
                  const x = 35 + idx * 28.5;
                  const isZero = v === 0;
                  const isStart = v === Math.max(-10, Math.min(10, intA));
                  const isRes = Math.round(clampedPos) === v;
                  return (
                    <g key={v}>
                      <line
                        x1={x}
                        y1={isZero ? 54 : 60}
                        x2={x}
                        y2={isZero ? 82 : 76}
                        stroke={isZero ? '#0f172a' : '#94a3b8'}
                        strokeWidth={isZero ? 2.5 : 1.5}
                      />
                      <text
                        x={x}
                        y="98"
                        textAnchor="middle"
                        className={`text-[10px] font-mono-num ${isZero ? 'fill-slate-900 dark:fill-white font-black' : 'fill-slate-500'}`}
                      >
                        {formatNum(v, numeralMode)}
                      </text>
                      {isStart && (
                        <circle cx={x} cy="40" r="7" fill="#0284c7" />
                      )}
                      {isRes && (
                        <circle cx={x} cy="68" r="8" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                      )}
                    </g>
                  );
                })}
              </svg>
              <div className="flex justify-center gap-4 text-xs font-bold">
                <span className="text-sky-600">{isAr ? '● موضع البداية (أ)' : '● Start (a)'}</span>
                <span className="text-emerald-600">{isAr ? '● موضع الناتج' : '● Result'}</span>
              </div>
            </div>

            {/* Thermal Elevation Indicator */}
            <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 flex flex-col items-center gap-2">
              <div className="text-xs font-extrabold text-slate-500">{isAr ? 'مقياس الحرارة / الارتفاع' : 'Thermal Gauge'}</div>
              <div className="w-8 h-32 rounded-full bg-slate-100 dark:bg-slate-700 p-1 flex flex-col justify-end relative overflow-hidden">
                <div
                  className={`w-full rounded-full transition-all ${result >= 0 ? 'bg-rose-500' : 'bg-sky-500'}`}
                  style={{ height: `${Math.min(100, Math.max(8, ((result + 15) / 30) * 100))}%` }}
                />
              </div>
              <div className="text-sm font-black font-mono-num">
                {formatNum(`${result}°`, numeralMode)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'العدد الأول (أ)' : 'First Integer (a)'}</span>
                <span className="font-mono-num text-sky-600">{formatNum(intA, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={-10}
                max={10}
                value={intA}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setIntA(v);
                  primarySFX.playPlotPing(v + 10);
                }}
                className="w-full accent-sky-600"
              />
            </label>
            <label className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'العدد الثاني (ب)' : 'Second Integer (b)'}</span>
                <span className="font-mono-num text-emerald-600">{formatNum(safeB, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={-10}
                max={10}
                value={safeB}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (op === '÷' && v === 0) return;
                  setIntB(v);
                  primarySFX.playPlotPing(v + 10);
                }}
                className="w-full accent-emerald-600"
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  // Rational Numbers Lab (n1/d1 op n2/d2)
  let resNum = 0;
  let resDen = 1;
  if (op === '+') {
    resNum = n1 * d2 + n2 * d1;
    resDen = d1 * d2;
  } else if (op === '-') {
    resNum = n1 * d2 - n2 * d1;
    resDen = d1 * d2;
  } else if (op === '×') {
    resNum = n1 * n2;
    resDen = d1 * d2;
  } else {
    const safeN2 = n2 === 0 ? 1 : n2;
    resNum = n1 * d2;
    resDen = d1 * safeN2;
  }
  if (resDen < 0) {
    resNum = -resNum;
    resDen = -resDen;
  }
  const factor = gcd(resNum, resDen);
  const simpN = resNum / factor;
  const simpD = resDen / factor;
  const decVal = Math.round((simpN / simpD) * 100) / 100;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            {isAr ? 'مختبر العمليات على الأعداد النسبية (ن)' : 'Rational Numbers Operations Lab (ℚ)'}
          </h3>
          <div className="flex gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
            {(['+', '-', '×', '÷'] as const).map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  setOp(sym);
                  primarySFX.playAlgebraLock();
                }}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-black ${
                  op === sym ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>

        {/* Equation + Step-by-Step Card */}
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-3 text-center">
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono-num">
            {formatNum(`(${n1}/${d1}) ${op} (${n2}/${d2}) = ${simpD === 1 ? simpN : `${simpN}/${simpD}`}`, numeralMode)}
          </div>
          <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300 font-mono-num">
            {op === '+' || op === '-'
              ? isAr
                ? `توحيد المقامات على ${formatNum(d1 * d2, numeralMode)}: (${formatNum(n1 * d2, numeralMode)} ${op} ${formatNum(n2 * d1, numeralMode)}) / ${formatNum(d1 * d2, numeralMode)} ← القيمة العشرية ≈ ${formatNum(decVal, numeralMode)}`
                : `Common Denominator ${d1 * d2}: (${n1 * d2} ${op} ${n2 * d1}) / ${d1 * d2} ≈ ${decVal}`
              : op === '×'
              ? isAr
                ? `البسط × البسط والمقام × المقام: (${formatNum(n1 * n2, numeralMode)}) / (${formatNum(d1 * d2, numeralMode)}) ≈ ${formatNum(decVal, numeralMode)}`
                : `Multiply numerators & denominators: (${n1 * n2})/(${d1 * d2}) ≈ ${decVal}`
              : isAr
              ? `نضرب في المعكوس الضربي للمقسوم عليه: (${formatNum(n1, numeralMode)}/${formatNum(d1, numeralMode)}) × (${formatNum(d2, numeralMode)}/${formatNum(n2 || 1, numeralMode)})`
              : `Multiply by reciprocal: (${n1}/${d1}) × (${d2}/${n2 || 1})`}
          </div>
        </div>

        {/* Sliders for n1, d1, n2, d2 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: isAr ? 'بسط الأول' : 'Num 1', val: n1, set: setN1, min: -6, max: 6 },
            { label: isAr ? 'مقام الأول' : 'Den 1', val: d1, set: setD1, min: 1, max: 8 },
            { label: isAr ? 'بسط الثاني' : 'Num 2', val: n2, set: setN2, min: -6, max: 6 },
            { label: isAr ? 'مقام الثاني' : 'Den 2', val: d2, set: setD2, min: 1, max: 8 },
          ].map((ctl, idx) => (
            <label key={idx} className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{ctl.label}</span>
                <span className="font-mono-num text-indigo-600">{formatNum(ctl.val, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={ctl.min}
                max={ctl.max}
                value={ctl.val}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (op === '÷' && idx === 2 && v === 0) return;
                  ctl.set(v);
                  primarySFX.playBlockSnap(Math.abs(v));
                }}
                className="w-full accent-indigo-600"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
 * 4. EXPRESSIONS & LINEAR EQUATION STEP BALANCE LAB (2-1 & 2-2 Prep 1)
 * ===================================================================== */
export const PrepAlgebraExprLab: React.FC<PrepLabProps> = ({
  config,
  language,
  numeralMode,
  resetSignal,
}) => {
  const isAr = language === 'ar';
  const mode = config.variant === 'linear_eq' ? 'linear_eq' : 'expressions';

  // Expressions & Formulas state
  const [xVal, setXVal] = useState(4);
  const [yVal, setYVal] = useState(3);
  const [formulaIdx, setFormulaIdx] = useState(0);

  // Linear Equation Solver: a*x + b = c -> tracked steps
  const [eqA, setEqA] = useState(2);
  const [eqB, setEqB] = useState(5);
  const [eqTargetX, setEqTargetX] = useState(4);
  const [stepConst, setStepConst] = useState(5);
  const [stepCoeff, setStepCoeff] = useState(2);
  const [stepRhs, setStepRhs] = useState(13);

  useEffect(() => {
    setXVal(4);
    setYVal(3);
    setFormulaIdx(0);
    setEqA(2);
    setEqB(5);
    setEqTargetX(4);
    setStepConst(5);
    setStepCoeff(2);
    setStepRhs(2 * 4 + 5);
  }, [resetSignal]);

  const loadNewEq = (na: number, nb: number, nx: number) => {
    setEqA(na);
    setEqB(nb);
    setEqTargetX(nx);
    setStepCoeff(na);
    setStepConst(nb);
    setStepRhs(na * nx + nb);
    primarySFX.playClick();
  };

  if (mode === 'expressions') {
    const formulas = [
      {
        titleAr: 'محيط المستطيل: ٢(س + ص)',
        titleEn: 'Rectangle Perimeter: 2(x + y)',
        verbalAr: 'ضعف مجموع الطول (س) والعرض (ص)',
        verbalEn: 'Twice the sum of length x and width y',
        calc: () => 2 * (xVal + yVal),
        detail: () => `2 × (${xVal} + ${yVal}) = ${2 * (xVal + yVal)}`,
      },
      {
        titleAr: 'مقدار خطي: ٣س - ص + ٥',
        titleEn: 'Linear Expression: 3x - y + 5',
        verbalAr: 'ثلاثة أمثال العدد س مطروحاً منه ص مضافاً إليه ٥',
        verbalEn: 'Three times x minus y plus 5',
        calc: () => 3 * xVal - yVal + 5,
        detail: () => `3(${xVal}) - ${yVal} + 5 = ${3 * xVal - yVal + 5}`,
      },
      {
        titleAr: 'مساحة المثلث: ½ س × ص',
        titleEn: 'Triangle Area: ½ x · y',
        verbalAr: 'نصف حاصل ضرب القاعدة (س) في الارتفاع (ص)',
        verbalEn: 'Half the product of base x and height y',
        calc: () => 0.5 * xVal * yVal,
        detail: () => `0.5 × ${xVal} × ${yVal} = ${0.5 * xVal * yVal}`,
      },
    ];
    const f = formulas[formulaIdx];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {formulas.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setFormulaIdx(idx);
                primarySFX.playAlgebraLock();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border whitespace-nowrap ${
                formulaIdx === idx
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {formatNum(isAr ? item.titleAr : item.titleEn, numeralMode)}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
          <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
            {isAr ? 'التعبير اللفظي:' : 'Verbal Phrase:'}{' '}
            <span className="text-slate-900 dark:text-white font-black">{formatNum(isAr ? f.verbalAr : f.verbalEn, numeralMode)}</span>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 text-center space-y-2">
            <div className="text-xs font-bold text-slate-500">{isAr ? 'التعويض المباشر' : 'Live Substitution'}</div>
            <div className="text-2xl sm:text-3xl font-black text-sky-700 dark:text-sky-300 font-mono-num">
              {formatNum(f.detail(), numeralMode)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'قيمة المتغير س' : 'Variable x'}</span>
                <span className="font-mono-num text-sky-600">{formatNum(xVal, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={-5}
                max={12}
                value={xVal}
                onChange={(e) => {
                  setXVal(Number(e.target.value));
                  primarySFX.playBlockSnap(Math.abs(Number(e.target.value)));
                }}
                className="w-full accent-sky-600"
              />
            </label>
            <label className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span>{isAr ? 'قيمة المتغير ص' : 'Variable y'}</span>
                <span className="font-mono-num text-emerald-600">{formatNum(yVal, numeralMode)}</span>
              </div>
              <input
                type="range"
                min={-5}
                max={12}
                value={yVal}
                onChange={(e) => {
                  setYVal(Number(e.target.value));
                  primarySFX.playBlockSnap(Math.abs(Number(e.target.value)));
                }}
                className="w-full accent-emerald-600"
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  // Linear Equation Step Solver
  const isSolved = stepConst === 0 && stepCoeff === 1;
  const rhsStr = stepRhs;
  const lhsStr = `${stepCoeff === 1 ? '' : stepCoeff}${isAr ? 'س' : 'x'}${
    stepConst > 0 ? ` + ${stepConst}` : stepConst < 0 ? ` - ${Math.abs(stepConst)}` : ''
  }`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { a: 2, b: 5, x: 4 },
            { a: 3, b: -4, x: 5 },
            { a: 4, b: 7, x: 3 },
          ].map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => loadNewEq(preset.a, preset.b, preset.x)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono-num border ${
                eqA === preset.a && eqB === preset.b
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              {formatNum(
                `${preset.a}${isAr ? 'س' : 'x'} ${preset.b >= 0 ? '+' : '-'} ${Math.abs(preset.b)} = ${preset.a * preset.x + preset.b}`,
                numeralMode
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => loadNewEq(eqA, eqB, eqTargetX)}
          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isAr ? 'ابدأ من جديد' : 'Restart Equation'}</span>
        </button>
      </div>

      {/* Balance Scale Visual */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-5 text-center">
        <svg viewBox="0 0 420 125" className="w-full max-w-[440px] mx-auto select-none">
          <polygon points="210,72 195,112 225,112" fill="#475569" />
          <line x1="75" y1="68" x2="345" y2="68" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          {/* Left Pan */}
          <rect x="40" y="24" width="130" height="40" rx="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <text x="105" y="49" textAnchor="middle" className="fill-sky-900 text-base font-black font-mono-num">
            {formatNum(lhsStr, numeralMode)}
          </text>
          {/* Equal sign */}
          <text x="210" y="50" textAnchor="middle" className="fill-emerald-600 text-2xl font-black">
            =
          </text>
          {/* Right Pan */}
          <rect x="250" y="24" width="130" height="40" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <text x="315" y="49" textAnchor="middle" className="fill-emerald-900 text-base font-black font-mono-num">
            {formatNum(rhsStr, numeralMode)}
          </text>
        </svg>

        {isSolved ? (
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-black">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-mono-num">
              {isAr ? `أحسنت! مجموعة الحل = { ${formatNum(rhsStr, numeralMode)} }` : `Solved! Solution Set = { ${rhsStr} }`}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2.5">
            {stepConst !== 0 && (
              <button
                type="button"
                onClick={() => {
                  setStepRhs((r) => r - stepConst);
                  setStepConst(0);
                  primarySFX.playAlgebraLock();
                  primarySFX.speak(
                    isAr ? `بإضافة المعكوس الجمعي للطرفين نحصل على ${stepCoeff} س يساوي ${stepRhs - stepConst}` : 'Added inverse to both sides',
                    language
                  );
                }}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold font-mono-num"
              >
                {formatNum(
                  stepConst > 0
                    ? `${isAr ? 'اطرح' : 'Subtract'} ${stepConst} ${isAr ? 'من الطرفين' : 'both sides'}`
                    : `${isAr ? 'أضف' : 'Add'} ${Math.abs(stepConst)} ${isAr ? 'للطرفين' : 'both sides'}`,
                  numeralMode
                )}
              </button>
            )}

            {stepConst === 0 && stepCoeff !== 1 && (
              <button
                type="button"
                onClick={() => {
                  const ans = stepRhs / stepCoeff;
                  setStepRhs(ans);
                  setStepCoeff(1);
                  primarySFX.speakCorrect(language);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold font-mono-num"
              >
                {formatNum(
                  `${isAr ? 'اقسم الطرفين على' : 'Divide both sides by'} ${stepCoeff}`,
                  numeralMode
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
