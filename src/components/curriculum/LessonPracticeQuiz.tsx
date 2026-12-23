import React, { useMemo, useState } from 'react';
import { Star, RotateCcw, ArrowRight, ArrowLeft, Trophy, CheckCircle2 } from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { CurriculumLesson } from '../../data/egyptianCurriculum';
import { EgyptianCurrencyNote, EgyptianDenomination } from './EgyptianCurrencyNote';
import { primarySFX } from './soundFX';

interface PracticeChallenge {
  id: string;
  promptAr: string;
  promptEn: string;
  visualType:
    | 'emojis'
    | 'shape'
    | 'scale'
    | 'money'
    | 'equation'
    | 'compare'
    | 'pattern'
    | 'graph'
    | 'ordinal';
  visualData: {
    emojis?: string[];
    shape?: 'circle' | 'triangle' | 'square' | 'rectangle' | 'cube' | 'sphere' | 'cylinder' | 'cone';
    leftText?: string;
    rightText?: string;
    notes?: EgyptianDenomination[];
    equation?: string;
    pattern?: string[];
    graphItems?: Array<{ emoji: string; count: number; labelAr: string; labelEn: string }>;
    ordinalIdx?: number;
  };
  options: Array<{ id: string; labelAr: string; labelEn: string }>;
  correctId: string;
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeNumericOptions(ans: number, step = 1): Array<{ id: string; labelAr: string; labelEn: string }> {
  const set = new Set<number>([ans, ans + step, Math.max(0, ans - step)]);
  if (set.size < 3) set.add(ans + step * 2);
  return shuffleArr(Array.from(set)).map((n) => ({
    id: String(n),
    labelAr: String(n),
    labelEn: String(n),
  }));
}

function generateChallengesForLesson(lesson: CurriculumLesson, seed: number): PracticeChallenge[] {
  const { labEngine, config } = lesson;
  const challenges: PracticeChallenge[] = [];
  const emojisPool = ['🍎', '🍓', '🐥', '⭐', '🎈', '🍪'];

  for (let i = 0; i < 4; i++) {
    const emoji = emojisPool[(i + seed) % emojisPool.length];

    // --- PREPARATORY STAGE (GRADES 1–3 PREP) CHALLENGE GENERATORS ---
    if (labEngine === 'prep_proportion_lab') {
      if (config.variant === 'applications') {
        const pct = [20, 25, 40, 50][(i + seed) % 4];
        const base = [100, 200, 300, 400][(i + seed) % 4];
        const ans = (pct * base) / 100;
        challenges.push({
          id: `prep-app-${i}-${seed}`,
          promptAr: `احسب ${pct}% من ${base}:`,
          promptEn: `Calculate ${pct}% of ${base}:`,
          visualType: 'equation',
          visualData: { equation: `${pct}% × ${base} = ?` },
          options: makeNumericOptions(ans, 10),
          correctId: String(ans),
        });
      } else {
        const k = 2 + ((i + seed) % 4);
        const a = 2 + (i % 3);
        const b = 3 + (i % 2);
        const c = a * k;
        const ans = b * k;
        challenges.push({
          id: `prep-prop-${i}-${seed}`,
          promptAr: 'أوجد قيمة س التي تحقق التناسب:',
          promptEn: 'Find x that makes the proportion true:',
          visualType: 'equation',
          visualData: { equation: `${a} / ${b} = ${c} / x` },
          options: makeNumericOptions(ans, 2),
          correctId: String(ans),
        });
      }
      continue;
    }

    if (labEngine === 'prep_venn_sets_lab') {
      const qs = [
        { pAr: 'إذا كان س = {١، ٢، ٣} و ص = {٢، ٣، ٤}، فإن س ∩ ص =', pEn: 'If A = {1,2,3} and B = {2,3,4}, then A ∩ B =', ans: '{2, 3}', opts: ['{2, 3}', '{1, 4}', '{1, 2, 3, 4}'] },
        { pAr: 'إذا كان س = {١، ٢} و ص = {٢، ٣}، فإن س ∪ ص =', pEn: 'If A = {1,2} and B = {2,3}, then A ∪ B =', ans: '{1, 2, 3}', opts: ['{1, 2, 3}', '{2}', '{1, 3}'] },
        { pAr: 'إذا كان س = {١، ٢، ٣} و ص = {٢، ٣}، فإن س - ص =', pEn: 'If A = {1,2,3} and B = {2,3}, then A - B =', ans: '{1}', opts: ['{1}', '{2, 3}', '∅'] },
        { pAr: 'إذا كانت المجموعة ش = {١، ٢، ٣، ٤} و س = {١، ٢}، فإن سَ =', pEn: 'If U = {1,2,3,4} and A = {1,2}, then A\' =', ans: '{3, 4}', opts: ['{3, 4}', '{1, 2}', '{1, 2, 3, 4}'] },
      ];
      const q = qs[(i + seed) % qs.length];
      challenges.push({
        id: `prep-venn-${i}-${seed}`,
        promptAr: q.pAr,
        promptEn: q.pEn,
        visualType: 'equation',
        visualData: { equation: q.pEn.split('then ')[1] || 'A, B' },
        options: shuffleArr(q.opts).map((o) => ({ id: o, labelAr: o, labelEn: o })),
        correctId: q.ans,
      });
      continue;
    }

    if (labEngine === 'prep_signed_ops_lab') {
      if (config.variant === 'rationals') {
        const qs = [
          { eq: '1/2 + 1/4 = ?', ans: '3/4', opts: ['3/4', '2/6', '1/8'] },
          { eq: '3/4 - 1/2 = ?', ans: '1/4', opts: ['1/4', '2/2', '1/2'] },
          { eq: '(-2/3) × (3/4) = ?', ans: '-1/2', opts: ['-1/2', '1/2', '-6/7'] },
          { eq: '(-1/2) ÷ (-1/4) = ?', ans: '2', opts: ['2', '-2', '1/8'] },
        ];
        const q = qs[(i + seed) % qs.length];
        challenges.push({
          id: `prep-rat-${i}-${seed}`,
          promptAr: 'احسب ناتج العملية على الأعداد النسبية:',
          promptEn: 'Evaluate the rational number operation:',
          visualType: 'equation',
          visualData: { equation: q.eq },
          options: shuffleArr(q.opts).map((o) => ({ id: o, labelAr: o, labelEn: o })),
          correctId: q.ans,
        });
      } else {
        const a = -((i + seed) % 5 + 2);
        const b = ((i + seed) % 4) + 3;
        const isMul = i % 2 === 1;
        const ans = isMul ? a * (-b) : a + b;
        challenges.push({
          id: `prep-int-${i}-${seed}`,
          promptAr: isMul ? 'أوجد حاصل الضرب بالإشارات:' : 'أوجد ناتج جمع العددين الصحيحين:',
          promptEn: isMul ? 'Evaluate the signed product:' : 'Evaluate the integer sum:',
          visualType: 'equation',
          visualData: { equation: isMul ? `(${a}) × (${-b}) = ?` : `(${a}) + ${b} = ?` },
          options: shuffleArr([ans, -ans, ans + 2]).map((n) => ({ id: String(n), labelAr: String(n), labelEn: String(n) })),
          correctId: String(ans),
        });
      }
      continue;
    }

    if (labEngine === 'prep_algebra_expr_lab') {
      if (config.variant === 'linear_eq') {
        const a = 2 + ((i + seed) % 3);
        const x = 3 + ((i + seed) % 4);
        const b = 1 + (i % 4);
        const rhs = a * x + b;
        challenges.push({
          id: `prep-leq-${i}-${seed}`,
          promptAr: 'أوجد قيمة س التي تحقق المعادلة:',
          promptEn: 'Solve the linear equation for x:',
          visualType: 'equation',
          visualData: { equation: `${a}x + ${b} = ${rhs}` },
          options: makeNumericOptions(x, 1),
          correctId: String(x),
        });
      } else {
        const x = 2 + ((i + seed) % 5);
        const ans = 3 * x + 4;
        challenges.push({
          id: `prep-expr-${i}-${seed}`,
          promptAr: `احسب قيمة المقدار (3س + 4) عندما س = ${x}:`,
          promptEn: `Evaluate (3x + 4) when x = ${x}:`,
          visualType: 'equation',
          visualData: { equation: `3(${x}) + 4 = ?` },
          options: makeNumericOptions(ans, 3),
          correctId: String(ans),
        });
      }
      continue;
    }

    if (labEngine === 'prep_real_intervals_lab') {
      const v = config.variant || 'real_numbers';
      const qsMap: Record<string, Array<{ pAr: string; pEn: string; eq: string; ans: string; opts: string[] }>> = {
        real_numbers: [
          { pAr: 'العدد √5 ينتمي إلى مجموعة:', pEn: '√5 belongs to:', eq: '√5 ∈ ?', ans: "ℚ' (غير نسبي)", opts: ["ℚ' (غير نسبي)", 'ℕ (طبيعي)', 'ℤ (صحيح)'] },
          { pAr: 'أصغر مجموعة تحتوي جميع الأعداد النسبية وغير النسبية هي:', pEn: 'ℚ ∪ ℚ\' equals:', eq: "ℚ ∪ ℚ' = ?", ans: 'ℝ (ح)', opts: ['ℝ (ح)', 'ℤ (ص)', '∅'] },
        ],
        intervals: [
          { pAr: '[١، ٤] ∩ [٢، ٦] يساوي:', pEn: '[1, 4] ∩ [2, 6] =', eq: '[1, 4] ∩ [2, 6]', ans: '[2, 4]', opts: ['[2, 4]', '[1, 6]', '(2, 4)'] },
          { pAr: '[١، ٣] ∪ [٢، ٥] يساوي:', pEn: '[1, 3] ∪ [2, 5] =', eq: '[1, 3] ∪ [2, 5]', ans: '[1, 5]', opts: ['[1, 5]', '[2, 3]', '[3, 5]'] },
        ],
        real_ops: [
          { pAr: 'ما مرافق العدد (√5 + √2)؟', pEn: 'What is the conjugate of (√5 + √2)?', eq: 'Conjugate(√5 + √2)', ans: '√5 - √2', opts: ['√5 - √2', '√5 + √2', '√7'] },
          { pAr: 'حاصل ضرب (√5 + 2)(√5 - 2) =', pEn: '(√5 + 2)(√5 - 2) =', eq: '(√5 + 2)(√5 - 2) = ?', ans: '1', opts: ['1', '9', '√5'] },
        ],
        roots: [
          { pAr: 'بسّط المقدار √12 لأبسط صورة:', pEn: 'Simplify √12:', eq: '√12 = ?', ans: '2√3', opts: ['2√3', '3√2', '4√3'] },
          { pAr: 'أوجد قيمة الجذر التكعيبي ∛(-27):', pEn: 'Evaluate ∛(-27):', eq: '∛(-27) = ?', ans: '-3', opts: ['-3', '3', '-9'] },
        ],
        exponents_p2: [
          { pAr: 'أوجد ناتج 2³ × 2² =', pEn: 'Simplify 2³ × 2²:', eq: '2³ × 2² = ?', ans: '2⁵ (32)', opts: ['2⁵ (32)', '2⁶ (64)', '4⁵'] },
          { pAr: 'أي عدد غير صفري مرفوع للأس صفر (5⁰) يساوي:', pEn: 'Evaluate 5⁰:', eq: '5⁰ = ?', ans: '1', opts: ['1', '0', '5'] },
        ],
        power_of_power: [
          { pAr: 'بسّط (3²)³ في صورة قوة واحدة:', pEn: 'Simplify (3²)³:', eq: '(3²)³ = ?', ans: '3⁶', opts: ['3⁶', '3⁵', '9⁶'] },
          { pAr: 'بسّط (س⁴)² =', pEn: 'Simplify (x⁴)²:', eq: '(x⁴)² = ?', ans: 'x⁸', opts: ['x⁸', 'x⁶', '2x⁴'] },
        ],
        exp_equations: [
          { pAr: 'إذا كان 2^س = 16، فإن س =', pEn: 'If 2^x = 16, then x =', eq: '2^x = 16', ans: '4', opts: ['4', '8', '3'] },
          { pAr: 'إذا كان 5^(س - 2) = 1، فإن س =', pEn: 'If 5^(x - 2) = 1, then x =', eq: '5^(x - 2) = 1', ans: '2', opts: ['2', '0', '5'] },
        ],
      };
      const pool = qsMap[v] || qsMap.real_numbers;
      const q = pool[(i + seed) % pool.length];
      challenges.push({
        id: `prep-re-${i}-${seed}`,
        promptAr: q.pAr,
        promptEn: q.pEn,
        visualType: 'equation',
        visualData: { equation: q.eq },
        options: shuffleArr(q.opts).map((o) => ({ id: o, labelAr: o, labelEn: o })),
        correctId: q.ans,
      });
      continue;
    }

    if (labEngine === 'prep_factoring_lab') {
      const v = config.variant || 'trinomial';
      const qs =
        v === 'gcf'
          ? [
              { eq: '6x² + 9x', ans: '3x(2x + 3)', opts: ['3x(2x + 3)', '6x(x + 3)', '3(2x + 9)'] },
              { eq: '4a² - 8a', ans: '4a(a - 2)', opts: ['4a(a - 2)', '2a(2a - 8)', '4(a² - 2)'] },
            ]
          : v === 'special_cases'
          ? [
              { eq: 'x² - 25', ans: '(x - 5)(x + 5)', opts: ['(x - 5)(x + 5)', '(x - 5)²', '(x - 25)(x + 1)'] },
              { eq: 'x³ - 8', ans: '(x - 2)(x² + 2x + 4)', opts: ['(x - 2)(x² + 2x + 4)', '(x - 2)³', '(x + 2)(x² - 2x + 4)'] },
            ]
          : v === 'grouping'
          ? [
              { eq: 'ax + ay + bx + by', ans: '(a + b)(x + y)', opts: ['(a + b)(x + y)', '(a - b)(x - y)', 'ab(x + y)'] },
              { eq: 'x³ + x² + x + 1', ans: '(x² + 1)(x + 1)', opts: ['(x² + 1)(x + 1)', '(x + 1)³', '(x² - 1)(x + 1)'] },
            ]
          : [
              { eq: 'x² + 5x + 6', ans: '(x + 2)(x + 3)', opts: ['(x + 2)(x + 3)', '(x + 1)(x + 6)', '(x - 2)(x - 3)'] },
              { eq: 'x² - x - 12', ans: '(x - 4)(x + 3)', opts: ['(x - 4)(x + 3)', '(x + 4)(x - 3)', '(x - 6)(x + 2)'] },
            ];
      const q = qs[(i + seed) % qs.length];
      challenges.push({
        id: `prep-fac-${i}-${seed}`,
        promptAr: 'حلّل المقدار الجبري التالي تحليلاً كاملاً:',
        promptEn: 'Factor the algebraic expression completely:',
        visualType: 'equation',
        visualData: { equation: q.eq },
        options: shuffleArr(q.opts).map((o) => ({ id: o, labelAr: o, labelEn: o })),
        correctId: q.ans,
      });
      continue;
    }

    if (labEngine === 'prep_angles_parallel_lab') {
      if (config.variant === 'parallel_transversal') {
        const a = 50 + ((i + seed) % 4) * 15;
        const isInterior = i % 2 === 1;
        const ans = isInterior ? 180 - a : a;
        challenges.push({
          id: `prep-par-${i}-${seed}`,
          promptAr: isInterior
            ? `مستقيمان متوازيان وقاطع، إذا كانت إحدى زاويتين متداخلتين = ${a}°، فما قياس الأخرى؟`
            : `مستقيمان متوازيان وقاطع، إذا كانت إحدى زاويتين متبادلتين داخلياً = ${a}°، فما قياس الأخرى؟`,
          promptEn: isInterior
            ? `Two parallel lines cut by a transversal: one co-interior angle is ${a}°. Find the other:`
            : `Two parallel lines cut by a transversal: one alternate interior angle is ${a}°. Find the other:`,
          visualType: 'equation',
          visualData: { equation: isInterior ? `${a}° + ? = 180°` : `${a}° = ?` },
          options: makeNumericOptions(ans, 15).map((o) => ({ ...o, labelAr: `${o.id}°`, labelEn: `${o.id}°` })),
          correctId: String(ans),
        });
      } else if (config.variant === 'polygon_angles_ext') {
        const n = 4 + ((i + seed) % 4);
        const ans = i % 2 === 0 ? 360 : (n - 2) * 180;
        challenges.push({
          id: `prep-pext-${i}-${seed}`,
          promptAr: i % 2 === 0 ? `ما مجموع قياسات الزوايا الخارجة لمضلع له ${n} أضلاع؟` : `ما مجموع قياسات الزوايا الداخلة لمضلع له ${n} أضلاع؟`,
          promptEn: i % 2 === 0 ? `Sum of exterior angles of a ${n}-sided polygon?` : `Sum of interior angles of a ${n}-sided polygon?`,
          visualType: 'equation',
          visualData: { equation: `n = ${n}` },
          options: shuffleArr([360, (n - 2) * 180, n * 180]).map((v) => ({ id: String(v), labelAr: `${v}°`, labelEn: `${v}°` })),
          correctId: String(ans),
        });
      } else {
        const a = 35 + ((i + seed) % 4) * 10;
        const isSupp = i % 2 === 1;
        const ans = (isSupp ? 180 : 90) - a;
        challenges.push({
          id: `prep-ang-${i}-${seed}`,
          promptAr: isSupp ? `ما قياس الزاوية المكملة لزاوية قياسها ${a}°؟` : `ما قياس الزاوية المتممة لزاوية قياسها ${a}°؟`,
          promptEn: isSupp ? `Find the supplement of ${a}°:` : `Find the complement of ${a}°:`,
          visualType: 'equation',
          visualData: { equation: isSupp ? `180° - ${a}° = ?` : `90° - ${a}° = ?` },
          options: makeNumericOptions(ans, 10).map((o) => ({ ...o, labelAr: `${o.id}°`, labelEn: `${o.id}°` })),
          correctId: String(ans),
        });
      }
      continue;
    }

    if (labEngine === 'prep_triangle_quad_polygon_lab') {
      const v = config.variant || 'triangle';
      if (v === 'pythagoras') {
        const triples = [
          [3, 4, 5],
          [5, 12, 13],
          [6, 8, 10],
          [8, 15, 17],
        ];
        const [a, b, c] = triples[(i + seed) % triples.length];
        challenges.push({
          id: `prep-pyth-${i}-${seed}`,
          promptAr: `مثلث قائم الزاوية طولا ضلعي القائمة فيه ${a} سم و ${b} سم. ما طول الوتر؟`,
          promptEn: `Right triangle legs are ${a} cm and ${b} cm. Find the hypotenuse:`,
          visualType: 'equation',
          visualData: { equation: `${a}² + ${b}² = c²` },
          options: makeNumericOptions(c, 2),
          correctId: String(c),
        });
      } else if (v === 'medians') {
        const md = 3 + ((i + seed) % 4);
        const am = md * 2;
        challenges.push({
          id: `prep-med-${i}-${seed}`,
          promptAr: `في △ أ ب ج، نقطة م هي تلاقي المتوسطات. إذا كان م د = ${md} سم، فإن أ م =`,
          promptEn: `Centroid M splits median AD. If MD = ${md} cm, find AM:`,
          visualType: 'equation',
          visualData: { equation: `AM : MD = 2 : 1` },
          options: makeNumericOptions(am, 3),
          correctId: String(am),
        });
      } else if (v === 'isosceles') {
        const vert = [40, 50, 70, 80][(i + seed) % 4];
        const base = (180 - vert) / 2;
        challenges.push({
          id: `prep-iso-${i}-${seed}`,
          promptAr: `مثلث متساوي الساقين زاوية رأسه ${vert}°. ما قياس كل من زاويتي القاعدة؟`,
          promptEn: `Isosceles triangle vertex angle = ${vert}°. Find each base angle:`,
          visualType: 'equation',
          visualData: { equation: `(180° - ${vert}°) ÷ 2 = ?` },
          options: makeNumericOptions(base, 5).map((o) => ({ ...o, labelAr: `${o.id}°`, labelEn: `${o.id}°` })),
          correctId: String(base),
        });
      } else if (v === 'polygons') {
        const n = 5 + ((i + seed) % 4);
        const ans = (n * (n - 3)) / 2;
        challenges.push({
          id: `prep-poly-${i}-${seed}`,
          promptAr: `كم عدد أقطار المضلع الذي له ${n} أضلاع؟`,
          promptEn: `How many total diagonals does a ${n}-sided polygon have?`,
          visualType: 'equation',
          visualData: { equation: `n(n - 3) / 2  (n=${n})` },
          options: makeNumericOptions(ans, 3),
          correctId: String(ans),
        });
      } else {
        const ang1 = 45 + ((i + seed) % 4) * 10;
        const ang2 = 55;
        const ans = 180 - ang1 - ang2;
        challenges.push({
          id: `prep-tri-${i}-${seed}`,
          promptAr: `في مثلث قياسا زاويتين فيه ${ang1}° و ${ang2}°. أوجد قياس الزاوية الثالثة:`,
          promptEn: `Two angles of a triangle measure ${ang1}° and ${ang2}°. Find the third angle:`,
          visualType: 'equation',
          visualData: { equation: `180° - (${ang1}° + ${ang2}°) = ?` },
          options: makeNumericOptions(ans, 10).map((o) => ({ ...o, labelAr: `${o.id}°`, labelEn: `${o.id}°` })),
          correctId: String(ans),
        });
      }
      continue;
    }

    if (labEngine === 'prep_coord_line_lab') {
      if (config.variant === 'slope_rel') {
        const m1 = 2 + (i % 3);
        const askPerp = i % 2 === 1;
        const ans = askPerp ? `-1/${m1}` : String(m1);
        const opts = askPerp ? [`-1/${m1}`, String(m1), `1/${m1}`] : [String(m1), `-1/${m1}`, String(-m1)];
        challenges.push({
          id: `prep-slp-${i}-${seed}`,
          promptAr: askPerp ? `مستقيم ميله ${m1}. ما ميل المستقيم العمودي عليه؟` : `مستقيم ميله ${m1}. ما ميل المستقيم الموازي له؟`,
          promptEn: askPerp ? `Line slope is ${m1}. Find the perpendicular slope:` : `Line slope is ${m1}. Find the parallel slope:`,
          visualType: 'equation',
          visualData: { equation: askPerp ? `${m1} × m₂ = -1` : `m₁ = m₂ = ${m1}` },
          options: shuffleArr(opts).map((o) => ({ id: o, labelAr: o, labelEn: o })),
          correctId: ans,
        });
      } else if (config.variant === 'line_eq') {
        const m = 2 + ((i + seed) % 4);
        const c = -3 + ((i + seed) % 6);
        challenges.push({
          id: `prep-leq-${i}-${seed}`,
          promptAr: `ما ميل المستقيم الذي معادلته ص = ${m}س ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}؟`,
          promptEn: `What is the slope of y = ${m}x ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}?`,
          visualType: 'equation',
          visualData: { equation: `y = ${m}x ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}` },
          options: makeNumericOptions(m, 1),
          correctId: String(m),
        });
      } else {
        const x1 = 0;
        const y1 = 0;
        const x2 = 4 + (i % 3) * 2;
        const y2 = 6;
        const ans = `(${(x1 + x2) / 2}, ${(y1 + y2) / 2})`;
        challenges.push({
          id: `prep-crd-${i}-${seed}`,
          promptAr: `ما إحداثيات منتصف القطعة بين (0, 0) و (${x2}, ${y2})؟`,
          promptEn: `Find the midpoint between (0, 0) and (${x2}, ${y2}):`,
          visualType: 'equation',
          visualData: { equation: `M = ((x₁+x₂)/2, (y₁+y₂)/2)` },
          options: shuffleArr([ans, `(${x2}, ${y2})`, `(${x2 / 2}, ${y2})`]).map((o) => ({ id: o, labelAr: o, labelEn: o })),
          correctId: ans,
        });
      }
      continue;
    }

    if (labEngine === 'prep_similarity_trig_lab') {
      if (config.variant === 'special_angles') {
        const qs = [
          { eq: 'sin 30° = ?', ans: '1/2', opts: ['1/2', '√3/2', '1'] },
          { eq: 'cos 60° = ?', ans: '1/2', opts: ['1/2', '√3/2', '√2/2'] },
          { eq: 'tan 45° = ?', ans: '1', opts: ['1', '1/2', '√3'] },
          { eq: 'sin 60° = ?', ans: '√3/2', opts: ['√3/2', '1/2', '√3'] },
        ];
        const q = qs[(i + seed) % qs.length];
        challenges.push({
          id: `prep-sp-${i}-${seed}`,
          promptAr: 'أوجد القيمة الدقيقة للنسبة المثلثية:',
          promptEn: 'Find the exact trigonometric value:',
          visualType: 'equation',
          visualData: { equation: q.eq },
          options: shuffleArr(q.opts).map((o) => ({ id: o, labelAr: o, labelEn: o })),
          correctId: q.ans,
        });
      } else if (config.variant === 'trig_ratios') {
        challenges.push({
          id: `prep-tr-${i}-${seed}`,
          promptAr: 'في المثلث القائم ٣-٤-٥، جا θ (المقابل ٣ والوتر ٥) يساوي:',
          promptEn: 'In a 3-4-5 right triangle, sin θ (opp = 3, hyp = 5) is:',
          visualType: 'equation',
          visualData: { equation: 'sin θ = Opp / Hyp' },
          options: shuffleArr(['3/5', '4/5', '3/4']).map((o) => ({ id: o, labelAr: o, labelEn: o })),
          correctId: '3/5',
        });
      } else {
        const k = 2 + (i % 3);
        const side = 4 + (i % 3);
        const ans = k * side;
        challenges.push({
          id: `prep-sim-${i}-${seed}`,
          promptAr: `مضلعان متشابهان معامل التشابه ك = ${k}، وطول ضلع في الأصغر ${side} سم. ما طول نظيره؟`,
          promptEn: `Scale factor k = ${k} and original side = ${side} cm. Find image side:`,
          visualType: 'equation',
          visualData: { equation: `${side} × ${k} = ?` },
          options: makeNumericOptions(ans, 2),
          correctId: String(ans),
        });
      }
      continue;
    }

    if (labEngine === 'prep_functions_rational_lab') {
      const qs =
        config.variant === 'quadratic'
          ? { eq: 'f(x) = x² - 4x + 5', pAr: 'معادلة محور تماثل الدالة د(س) = س² - 4س + 5 هي:', pEn: 'Axis of symmetry of f(x) = x² - 4x + 5:', ans: 'x = 2', opts: ['x = 2', 'x = -2', 'x = 4'] }
          : config.variant === 'poly_zeros'
          ? { eq: 'f(x) = x² - 9', pAr: 'مجموعة أصفار الدالة د(س) = س² - 9 هي:', pEn: 'Real zeros Z(f) of f(x) = x² - 9:', ans: '{3, -3}', opts: ['{3, -3}', '{9}', '∅'] }
          : { eq: 'n(x) = (x + 1) / (x - 5)', pAr: 'مجال الدالة الكسرية ن(س) = (س + 1)/(س - 5) هو:', pEn: 'Domain of n(x) = (x + 1) / (x - 5):', ans: 'ℝ - {5}', opts: ['ℝ - {5}', 'ℝ - {-1}', 'ℝ'] };
      challenges.push({
        id: `prep-fn-${i}-${seed}`,
        promptAr: qs.pAr,
        promptEn: qs.pEn,
        visualType: 'equation',
        visualData: { equation: qs.eq },
        options: shuffleArr(qs.opts).map((o) => ({ id: o, labelAr: o, labelEn: o })),
        correctId: qs.ans,
      });
      continue;
    }

    if (labEngine === 'prep_stats_lab') {
      const v = config.variant || 'mean_beam';
      if (v === 'pie_sectors') {
        const pct = [25, 50, 10, 20][(i + seed) % 4];
        const ans = (pct * 360) / 100;
        challenges.push({
          id: `prep-pie-${i}-${seed}`,
          promptAr: `قطاع دائري يمثل ${pct}% من البيانات. ما قياس زاويته المركزية؟`,
          promptEn: `A circular sector represents ${pct}% of data. Find its central angle:`,
          visualType: 'equation',
          visualData: { equation: `${pct}% × 360° = ?` },
          options: makeNumericOptions(ans, 18).map((o) => ({ ...o, labelAr: `${o.id}°`, labelEn: `${o.id}°` })),
          correctId: String(ans),
        });
      } else if (v === 'dispersion') {
        const minV = 3 + i;
        const maxV = 15 + i * 2;
        const ans = maxV - minV;
        challenges.push({
          id: `prep-disp-${i}-${seed}`,
          promptAr: `أوجد المدى لمجموعة القيم التي أصغرها ${minV} وأكبرها ${maxV}:`,
          promptEn: `Find the Range if min = ${minV} and max = ${maxV}:`,
          visualType: 'equation',
          visualData: { equation: `${maxV} - ${minV} = ?` },
          options: makeNumericOptions(ans, 2),
          correctId: String(ans),
        });
      } else {
        const base = 4 + ((i + seed) % 5);
        const vals = [base - 2, base, base + 2];
        challenges.push({
          id: `prep-mean-${i}-${seed}`,
          promptAr: `ما الوسط الحسابي للقيم (${vals.join('، ')})؟`,
          promptEn: `Find the Arithmetic Mean of (${vals.join(', ')}):`,
          visualType: 'equation',
          visualData: { equation: `(${vals.join(' + ')}) ÷ 3 = ?` },
          options: makeNumericOptions(base, 1),
          correctId: String(base),
        });
      }
      continue;
    }

    // --- PRIMARY 1–6 SPECIFIC CHALLENGE GENERATORS ---
    if (labEngine === 'place_value_house') {
      if (config.variant === 'rounding_hill') {
        const num = 340 + ((i + seed) % 6) * 115;
        const ans = Math.round(num / 100) * 100;
        challenges.push({
          id: `pv-r-${i}-${seed}`,
          promptAr: 'قرّب العدد التالي لأقرب مئة (100):',
          promptEn: 'Round the number below to the nearest 100:',
          visualType: 'equation',
          visualData: { equation: `${num} ≈ ?` },
          options: makeNumericOptions(ans, 100),
          correctId: String(ans),
        });
      } else if (config.variant === 'compare_order_big') {
        const a = 450000 + ((i + seed) % 5) * 12000;
        const b = i === 2 ? a : a + (i % 2 === 0 ? -3500 : 4100);
        const ans = a > b ? '>' : a < b ? '<' : '=';
        challenges.push({
          id: `pv-c-${i}-${seed}`,
          promptAr: 'اختر علامة المقارنة الصحيحة بين العددين الكبيرين:',
          promptEn: 'Choose the correct comparison sign:',
          visualType: 'compare',
          visualData: { leftText: a.toLocaleString('en-US'), rightText: b.toLocaleString('en-US') },
          options: [
            { id: '>', labelAr: '>', labelEn: '>' },
            { id: '=', labelAr: '=', labelEn: '=' },
            { id: '<', labelAr: '<', labelEn: '<' },
          ],
          correctId: ans,
        });
      } else {
        const digits = [4, 7, 2, 8];
        const tensVal = digits[(i + seed) % digits.length] * 100;
        const shownNum = 3000 + tensVal + 56;
        challenges.push({
          id: `pv-v-${i}-${seed}`,
          promptAr: `ما قيمة الرقم ${tensVal / 100} في خانة المئات داخل العدد ${shownNum}؟`,
          promptEn: `What is the value of digit ${tensVal / 100} in ${shownNum}?`,
          visualType: 'equation',
          visualData: { equation: String(shownNum) },
          options: makeNumericOptions(tensVal, 100),
          correctId: String(tensVal),
        });
      }
      continue;
    }

    if (labEngine === 'column_arithmetic_lab') {
      if (config.variant === 'vertical_mult_g3') {
        const a = 12 + ((i + seed) % 6) * 5;
        const b = 3 + ((i + seed) % 4);
        const ans = a * b;
        challenges.push({
          id: `col-m-${i}-${seed}`,
          promptAr: 'أوجد ناتج الضرب الرأسي:',
          promptEn: 'Find the multiplication product:',
          visualType: 'equation',
          visualData: { equation: `${a} × ${b} = ?` },
          options: makeNumericOptions(ans, 4),
          correctId: String(ans),
        });
      } else if (config.variant === 'add_properties_g4') {
        const a = 14 + i * 3;
        const b = 25 + seed;
        challenges.push({
          id: `col-p-${i}-${seed}`,
          promptAr: 'أكمل خاصية الإبدال في الجمع:',
          promptEn: 'Complete the Commutative Property equation:',
          visualType: 'equation',
          visualData: { equation: `${a} + ${b} = ${b} + ?` },
          options: makeNumericOptions(a, 5),
          correctId: String(a),
        });
      } else {
        const isSub = config.variant === 'sub_2digit_borrow' || config.operation === 'sub';
        const a = 45 + ((i + seed) % 5) * 14;
        const b = 17 + ((i + seed) % 4) * 6;
        const ans = isSub ? a - b : a + b;
        challenges.push({
          id: `col-as-${i}-${seed}`,
          promptAr: isSub ? 'احسب ناتج الطرح بإعادة التجميع:' : 'احسب ناتج الجمع بإعادة التجميع:',
          promptEn: isSub ? 'Subtract with regrouping:' : 'Add with regrouping:',
          visualType: 'equation',
          visualData: { equation: `${a} ${isSub ? '−' : '+'} ${b} = ?` },
          options: makeNumericOptions(ans, 2),
          correctId: String(ans),
        });
      }
      continue;
    }

    if (labEngine === 'realistic_clock_lab') {
      const hr = 2 + ((i + seed) % 8);
      const minsPool =
        config.variant === 'oclock_half' ? [0, 30] : config.variant === 'five_min_elapsed' ? [15, 25, 45] : [12, 23, 37, 48];
      const m = minsPool[(i + seed) % minsPool.length];
      const elapsed = 30;
      const endTotal = hr * 60 + m + elapsed;
      const eh = Math.floor(endTotal / 60) > 12 ? Math.floor(endTotal / 60) - 12 : Math.floor(endTotal / 60);
      const em = endTotal % 60;
      const ansStr = `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`;
      const wrong1 = `${String(eh).padStart(2, '0')}:${String((em + 15) % 60).padStart(2, '0')}`;
      const wrong2 = `${String(eh + 1 > 12 ? 1 : eh + 1).padStart(2, '0')}:${String(em).padStart(2, '0')}`;
      challenges.push({
        id: `clk-${i}-${seed}`,
        promptAr: `إذا كانت الساعة ${String(hr).padStart(2, '0')}:${String(m).padStart(2, '0')} وأضفنا ${elapsed} دقيقة، كم تصبح الساعة؟`,
        promptEn: `If it is ${String(hr).padStart(2, '0')}:${String(m).padStart(2, '0')}, what time will it be in ${elapsed} min?`,
        visualType: 'equation',
        visualData: { equation: `🕒 ${String(hr).padStart(2, '0')}:${String(m).padStart(2, '0')} + 30m` },
        options: shuffleArr([ansStr, wrong1, wrong2]).map((s) => ({ id: s, labelAr: s, labelEn: s })),
        correctId: ansStr,
      });
      continue;
    }

    if (labEngine === 'graduated_cylinder_lab') {
      const isMass = config.unitFocus === 'mass' || i % 2 === 1;
      const val = 2 + ((i + seed) % 5);
      const ans = val * 1000;
      challenges.push({
        id: `cyl-${i}-${seed}`,
        promptAr: isMass
          ? `حوّل ${val} كيلوجرام إلى جرامات:`
          : `حوّل ${val} لتر إلى ملليلتر:`,
        promptEn: isMass ? `Convert ${val} kg to grams:` : `Convert ${val} Liters to mL:`,
        visualType: 'equation',
        visualData: { equation: isMass ? `${val} kg = ? g` : `${val} L = ? mL` },
        options: shuffleArr([ans, val * 100, val * 10]).map((n) => ({
          id: String(n),
          labelAr: `${n} ${isMass ? 'جم' : 'ملل'}`,
          labelEn: `${n} ${isMass ? 'g' : 'mL'}`,
        })),
        correctId: String(ans),
      });
      continue;
    }

    if (labEngine === 'ruler_measurement_lab') {
      const mVal = 3 + ((i + seed) % 6);
      const ansCm = mVal * 100;
      challenges.push({
        id: `rul-${i}-${seed}`,
        promptAr: `كم سنتيمتراً يساوي ${mVal} أمتار؟`,
        promptEn: `How many centimeters equal ${mVal} meters?`,
        visualType: 'equation',
        visualData: { equation: `${mVal} m = ? cm` },
        options: makeNumericOptions(ansCm, 50),
        correctId: String(ansCm),
      });
      continue;
    }

    if (labEngine === 'area_model_lab') {
      if (config.variant === 'order_of_ops') {
        const x = 2 + (i % 4);
        const y = 3 + ((i + seed) % 3);
        const ans = 2 + x * y;
        challenges.push({
          id: `ops-${i}-${seed}`,
          promptAr: 'احسب قيمة التعبير مع مراعاة ترتيب العمليات (الضرب قبل الجمع):',
          promptEn: 'Evaluate using Order of Operations (Multiply before Add):',
          visualType: 'equation',
          visualData: { equation: `2 + ${x} × ${y} = ?` },
          options: makeNumericOptions(ans, 2),
          correctId: String(ans),
        });
      } else if (config.variant === 'long_div') {
        const div = 4;
        const quot = 12 + ((i + seed) % 6) * 3;
        const tot = quot * div;
        challenges.push({
          id: `ldv-${i}-${seed}`,
          promptAr: 'أوجد خارج القسمة:',
          promptEn: 'Find the quotient:',
          visualType: 'equation',
          visualData: { equation: `${tot} ÷ ${div} = ?` },
          options: makeNumericOptions(quot, 3),
          correctId: String(quot),
        });
      } else {
        const l = 4 + ((i + seed) % 5);
        const w = 3 + ((i + seed) % 4);
        const askPerim = config.variant === 'perimeter_area_composite' && i % 2 === 1;
        const ans = askPerim ? 2 * (l + w) : l * w;
        challenges.push({
          id: `ar-${i}-${seed}`,
          promptAr: askPerim
            ? `احسب محيط مستطيل طوله ${l} وعرضه ${w}:`
            : `احسب مساحة مستطيل أبعاده ${l} × ${w}:`,
          promptEn: askPerim
            ? `Find the Perimeter of a ${l} × ${w} rectangle:`
            : `Find the Area of a ${l} × ${w} rectangle:`,
          visualType: 'equation',
          visualData: { equation: askPerim ? `P = 2 × (${l} + ${w})` : `A = ${l} × ${w}` },
          options: makeNumericOptions(ans, 2),
          correctId: String(ans),
        });
      }
      continue;
    }

    if (labEngine === 'bar_model_solver') {
      if (config.variant === 'algebraic_expressions_g6') {
        const x = 3 + ((i + seed) % 4);
        const ans = 2 * x + 5;
        challenges.push({
          id: `alg-e-${i}-${seed}`,
          promptAr: `احسب قيمة المقدار (2x + 5) عندما تكون x = ${x}:`,
          promptEn: `Evaluate (2x + 5) when x = ${x}:`,
          visualType: 'equation',
          visualData: { equation: `2(${x}) + 5 = ?` },
          options: makeNumericOptions(ans, 2),
          correctId: String(ans),
        });
      } else {
        const partA = 120 + i * 30;
        const partB = 80 + ((i + seed) % 4) * 20;
        const whole = partA + partB;
        challenges.push({
          id: `bar-${i}-${seed}`,
          promptAr: `أوجد قيمة المجهول x في النموذج الشريطي:`,
          promptEn: `Find unknown x in the Bar Model:`,
          visualType: 'equation',
          visualData: { equation: `${partA} + x = ${whole}` },
          options: makeNumericOptions(partB, 20),
          correctId: String(partB),
        });
      }
      continue;
    }

    if (labEngine === 'factor_tree_venn_lab') {
      if (config.variant === 'division_sharing_g3') {
        const plates = 4;
        const each = 3 + ((i + seed) % 4);
        const rem = config.allowRemainders ? 2 : 0;
        const total = plates * each + rem;
        challenges.push({
          id: `f-d-${i}-${seed}`,
          promptAr: config.allowRemainders
            ? `عند قسمة ${total} على ${plates} أطباق، كم يتبقى (الباقي)؟`
            : `عند توزيع ${total} بالتساوي على ${plates} أطباق، كم يأخذ كل طبق؟`,
          promptEn: config.allowRemainders
            ? `Divide ${total} by ${plates}. What is the Remainder?`
            : `Share ${total} equally onto ${plates} plates. How many per plate?`,
          visualType: 'equation',
          visualData: { equation: `${total} ÷ ${plates}` },
          options: makeNumericOptions(config.allowRemainders ? rem : each, 1),
          correctId: String(config.allowRemainders ? rem : each),
        });
      } else {
        const pairs = [
          { a: 12, b: 18, gcf: 6 },
          { a: 16, b: 24, gcf: 8 },
          { a: 15, b: 25, gcf: 5 },
          { a: 18, b: 27, gcf: 9 },
        ];
        const p = pairs[(i + seed) % pairs.length];
        challenges.push({
          id: `f-g-${i}-${seed}`,
          promptAr: `ما العامل المشترك الأكبر (ع.م.أ / GCF) للعددين ${p.a} و ${p.b}؟`,
          promptEn: `What is the GCF of ${p.a} and ${p.b}?`,
          visualType: 'equation',
          visualData: { equation: `GCF(${p.a}, ${p.b}) = ?` },
          options: makeNumericOptions(p.gcf, 2),
          correctId: String(p.gcf),
        });
      }
      continue;
    }

    if (labEngine === 'decimal_grid_lab') {
      const a = 2 + ((i + seed) % 4);
      const b = 3 + ((i + seed) % 3);
      const isMult = config.variant === 'decimal_mult';
      const ans = isMult ? ((a * b) / 100).toFixed(2) : ((a * 10 + b * 10) / 100).toFixed(2);
      const opt1 = ans;
      const opt2 = isMult ? ((a * b) / 10).toFixed(2) : ((a * 10 + b * 10 + 10) / 100).toFixed(2);
      const opt3 = isMult ? ((a + b) / 100).toFixed(2) : ((a * 10 + b * 10 - 10) / 100).toFixed(2);
      challenges.push({
        id: `dec-${i}-${seed}`,
        promptAr: isMult ? 'أوجد ناتج ضرب الكسرين العشريين:' : 'أوجد ناتج جمع الكسرين العشريين:',
        promptEn: isMult ? 'Multiply the decimals:' : 'Add the decimals:',
        visualType: 'equation',
        visualData: { equation: isMult ? `0.${a} × 0.${b} = ?` : `0.${a}0 + 0.${b}0 = ?` },
        options: shuffleArr([opt1, opt2, opt3]).map((s) => ({ id: s, labelAr: s, labelEn: s })),
        correctId: opt1,
      });
      continue;
    }

    if (labEngine === 'rational_number_line') {
      const neg = -(2 + ((i + seed) % 7));
      const ans = Math.abs(neg);
      challenges.push({
        id: `rat-${i}-${seed}`,
        promptAr: `ما قيمة القيمة المطلقة |${neg}|؟`,
        promptEn: `What is the Absolute Value |${neg}|?`,
        visualType: 'equation',
        visualData: { equation: `|${neg}| = ?` },
        options: shuffleArr([ans, neg, ans + 2]).map((n) => ({
          id: String(n),
          labelAr: String(n),
          labelEn: String(n),
        })),
        correctId: String(ans),
      });
      continue;
    }

    if (labEngine === 'algebra_balance_scale' || labEngine === 'inequality_grapher') {
      const addV = 3 + ((i + seed) % 5);
      const sol = 4 + ((i + seed) % 6);
      const rhs = sol + addV;
      challenges.push({
        id: `ab-${i}-${seed}`,
        promptAr: `حل المعادلة التالية لإيجاد قيمة x:`,
        promptEn: `Solve the equation for x:`,
        visualType: 'equation',
        visualData: { equation: `x + ${addV} = ${rhs}` },
        options: makeNumericOptions(sol, 2),
        correctId: String(sol),
      });
      continue;
    }

    if (labEngine === 'coordinate_function_lab') {
      const x = 2 + ((i + seed) % 5);
      const y = 2 * x + 1;
      challenges.push({
        id: `cf-${i}-${seed}`,
        promptAr: `في القاعدة y = 2x + 1، إذا كانت x = ${x} فما قيمة y؟`,
        promptEn: `Using y = 2x + 1, when x = ${x}, what is y?`,
        visualType: 'equation',
        visualData: { equation: `y = 2(${x}) + 1` },
        options: makeNumericOptions(y, 2),
        correctId: String(y),
      });
      continue;
    }

    if (labEngine === 'statistics_box_histogram_lab' || labEngine === 'data_balance_beam_lab') {
      const base = 4 + ((i + seed) % 4);
      const nums = [base - 2, base, base + 2];
      challenges.push({
        id: `st-${i}-${seed}`,
        promptAr: `ما الوسط الحسابي (المتوسط) للأعداد (${nums.join(' , ')})؟`,
        promptEn: `What is the Mean of (${nums.join(', ')})?`,
        visualType: 'equation',
        visualData: { equation: `Mean(${nums.join(', ')}) = ?` },
        options: makeNumericOptions(base, 1),
        correctId: String(base),
      });
      continue;
    }

    // --- EXISTING KG1 & KG2 CHALLENGE GENERATORS (Unchanged) ---
    if (labEngine === 'counting_frame' || labEngine === 'tracing_pad') {
      const pool = config.targetNumbers || config.digits || [1, 2, 3, 4, 5];
      const target = pool[(i + seed) % pool.length];
      const distractors = Array.from(
        new Set([target, Math.max(0, target - 1), target + 1, target + 2])
      ).slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(distractors.length + 1);
      }
      challenges.push({
        id: `c-${i}-${seed}`,
        promptAr:
          target === 0
            ? 'كم عنصراً داخل السلة الفارغة؟'
            : 'عدّ العناصر التالية واختر الرقم الصحيح:',
        promptEn:
          target === 0
            ? 'How many items are in the empty basket?'
            : 'Count the items below and pick the correct number:',
        visualType: 'emojis',
        visualData: { emojis: Array.from({ length: target }, () => emoji) },
        options: shuffleArr(distractors).map((n) => ({
          id: String(n),
          labelAr: String(n),
          labelEn: String(n),
        })),
        correctId: String(target),
      });
    } else if (labEngine === 'shape_lab') {
      const shapes2D: Array<'circle' | 'triangle' | 'square' | 'rectangle'> = ['circle', 'triangle', 'square', 'rectangle'];
      const shapes3D: Array<'sphere' | 'cube' | 'cylinder' | 'cone'> = ['sphere', 'cube', 'cylinder', 'cone'];
      const is3D = config.variant === 'solids_3d';
      const names: Record<string, { ar: string; en: string }> = {
        circle: { ar: 'دائرة', en: 'Circle' },
        triangle: { ar: 'مثلث', en: 'Triangle' },
        square: { ar: 'مربع', en: 'Square' },
        rectangle: { ar: 'مستطيل', en: 'Rectangle' },
        sphere: { ar: 'كرة', en: 'Sphere' },
        cube: { ar: 'مكعب', en: 'Cube' },
        cylinder: { ar: 'أسطوانة', en: 'Cylinder' },
        cone: { ar: 'مخروط', en: 'Cone' },
      };
      const pool = is3D ? shapes3D : shapes2D;
      const targetShape = pool[(i + seed) % pool.length];
      const opts = shuffleArr(pool).slice(0, 3);
      if (!opts.includes(targetShape)) opts[0] = targetShape;

      challenges.push({
        id: `s-${i}-${seed}`,
        promptAr: is3D ? 'ما اسم هذا المجسم ثلاثي الأبعاد؟' : 'ما اسم هذا الشكل الهندسي؟',
        promptEn: is3D ? 'What is the name of this 3D solid?' : 'Which 2D shape is shown?',
        visualType: 'shape',
        visualData: { shape: targetShape },
        options: shuffleArr(opts).map((sh) => ({
          id: sh,
          labelAr: names[sh].ar,
          labelEn: names[sh].en,
        })),
        correctId: targetShape,
      });
    } else if (labEngine === 'egyptian_money_shop') {
      const notesPool: EgyptianDenomination[][] = config.denominations?.includes(20)
        ? [[20], [10, 5], [10, 10], [5, 5, 1]]
        : config.denominations?.includes(10)
        ? [[10], [5, 1, 1], [10, 5], [5, 5]]
        : [[5, 1], [5, 1, 1], [1, 1, 1], [5, 5]];
      const notes = notesPool[(i + seed) % notesPool.length];
      const total = notes.reduce((s, v) => s + v, 0);
      const opts = shuffleArr([total, total + 1, Math.max(1, total - 2)]);
      challenges.push({
        id: `m-${i}-${seed}`,
        promptAr: 'احسب مجموع النقود المصرية التالية:',
        promptEn: 'Count the total amount of Egyptian Pounds:',
        visualType: 'money',
        visualData: { notes },
        options: opts.map((n) => ({
          id: String(n),
          labelAr: `${n} ج.م`,
          labelEn: `${n} L.E.`,
        })),
        correctId: String(total),
      });
    } else if (labEngine === 'balance_scale') {
      const pairs = [
        { a: '🐘 فيل', aEn: '🐘 Elephant', b: '🪶 ريشة', bEn: '🪶 Feather', ans: 'left' },
        { a: '🍎 تفاحة', aEn: '🍎 Apple', b: '🍉 بطيخة', bEn: '🍉 Watermelon', ans: 'right' },
        { a: '📘 كتاب', aEn: '📘 Book', b: '🪶 ريشة', bEn: '🪶 Feather', ans: 'left' },
        { a: '🍎 تفاحة', aEn: '🍎 Apple', b: '🚗 سيارة', bEn: '🚗 Toy Car', ans: 'right' },
      ];
      const p = pairs[(i + seed) % pairs.length];
      challenges.push({
        id: `b-${i}-${seed}`,
        promptAr: 'أي الكفتين أثقل وزناً؟',
        promptEn: 'Which side on the balance scale is Heavier?',
        visualType: 'scale',
        visualData: { leftText: p.a, rightText: p.b },
        options: [
          { id: 'left', labelAr: p.a, labelEn: p.aEn },
          { id: 'right', labelAr: p.b, labelEn: p.bEn },
        ],
        correctId: p.ans,
      });
    } else if (labEngine === 'data_graph_lab') {
      const items = [
        { emoji: '🍎', count: 2 + ((i + seed) % 3), labelAr: 'تفاح', labelEn: 'Apples' },
        { emoji: '🍌', count: 5, labelAr: 'موز', labelEn: 'Bananas' },
        { emoji: '🍇', count: 1 + (i % 2), labelAr: 'عنب', labelEn: 'Grapes' },
      ];
      const askLeast = i % 2 === 1;
      const sorted = [...items].sort((x, y) => (askLeast ? x.count - y.count : y.count - x.count));
      const winner = sorted[0];
      challenges.push({
        id: `g-${i}-${seed}`,
        promptAr: askLeast ? 'أي فاكهة هي الأقل عدداً في الرسم؟' : 'أي فاكهة هي الأكثر عدداً في الرسم؟',
        promptEn: askLeast ? 'Which fruit has the LEAST in the graph?' : 'Which fruit has the MOST in the graph?',
        visualType: 'graph',
        visualData: { graphItems: items },
        options: items.map((it) => ({
          id: it.emoji,
          labelAr: `${it.emoji} ${it.labelAr}`,
          labelEn: `${it.emoji} ${it.labelEn}`,
        })),
        correctId: winner.emoji,
      });
    } else if (labEngine === 'number_line' && config.lineMode === 'ordinal_race') {
      const racers = ['🐇', '🐢', '🦊', '🦁', '🐼'];
      const targetIdx = (i + seed) % 5;
      const ordAr = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];
      const ordEn = ['1st', '2nd', '3rd', '4th', '5th'];
      challenges.push({
        id: `o-${i}-${seed}`,
        promptAr: `من المتسابق الذي في المركز ${ordAr[targetIdx]}؟`,
        promptEn: `Which racer is in ${ordEn[targetIdx]} place?`,
        visualType: 'ordinal',
        visualData: { emojis: racers, ordinalIdx: targetIdx },
        options: shuffleArr(racers).slice(0, 3).includes(racers[targetIdx])
          ? shuffleArr(racers).slice(0, 3).map((r) => ({ id: r, labelAr: r, labelEn: r }))
          : [racers[targetIdx], racers[(targetIdx + 1) % 5], racers[(targetIdx + 2) % 5]].map((r) => ({
              id: r,
              labelAr: r,
              labelEn: r,
            })),
        correctId: racers[targetIdx],
      });
    } else if (labEngine === 'number_line' && config.lineMode === 'compare') {
      const a = 2 + ((i + seed) % 5);
      const b = i === 2 ? a : 1 + ((i + seed + 2) % 6);
      const ans = a > b ? '>' : a < b ? '<' : '=';
      challenges.push({
        id: `cmp-${i}-${seed}`,
        promptAr: 'اختر علامة المقارنة الصحيحة بين العددين:',
        promptEn: 'Choose the correct comparison sign:',
        visualType: 'compare',
        visualData: { leftText: String(a), rightText: String(b) },
        options: [
          { id: '>', labelAr: '>', labelEn: '>' },
          { id: '=', labelAr: '=', labelEn: '=' },
          { id: '<', labelAr: '<', labelEn: '<' },
        ],
        correctId: ans,
      });
    } else if (labEngine === 'number_bonds') {
      const whole = config.targetWhole || 10;
      const partA = Math.min(whole - 1, Math.max(1, 1 + ((i + seed) % (whole - 1))));
      const partB = whole - partA;
      const opts = shuffleArr([partB, partB + 1, Math.max(0, partB - 1)]);
      challenges.push({
        id: `nb-${i}-${seed}`,
        promptAr: `أكمل رابط العدد ${whole}:`,
        promptEn: `Complete the number bond for ${whole}:`,
        visualType: 'equation',
        visualData: { equation: `${partA} + ? = ${whole}` },
        options: opts.map((n) => ({ id: String(n), labelAr: String(n), labelEn: String(n) })),
        correctId: String(partB),
      });
    } else {
      const maxS = config.maxSum ?? 10;
      const isSub = config.operation === 'sub' || (config.operation === 'both' && i % 2 === 1);
      const x = isSub ? Math.min(maxS, 4 + ((i + seed) % Math.max(2, maxS - 3))) : 1 + ((i + seed) % Math.max(2, Math.floor(maxS / 2)));
      const y = isSub ? Math.min(x - 1, 1 + (i % 3)) : 1 + ((i + 1) % Math.max(2, maxS - x));
      const ans = isSub ? x - y : x + y;
      const opts = shuffleArr([ans, ans + 1, Math.max(0, ans - 1)]);
      challenges.push({
        id: `eq-${i}-${seed}`,
        promptAr: isSub ? 'أوجد ناتج الطرح:' : 'أوجد ناتج الجمع:',
        promptEn: isSub ? 'Find the subtraction answer:' : 'Find the addition answer:',
        visualType: 'equation',
        visualData: { equation: `${x} ${isSub ? '−' : '+'} ${y} = ?` },
        options: opts.map((n) => ({ id: String(n), labelAr: String(n), labelEn: String(n) })),
        correctId: String(ans),
      });
    }
  }

  return challenges;
}

interface LessonPracticeQuizProps {
  lesson: CurriculumLesson;
  language: Language;
  numeralMode: NumeralMode;
  onAwardStar?: (reason?: string) => void;
  onCelebrate?: () => void;
}

export const LessonPracticeQuiz: React.FC<LessonPracticeQuizProps> = ({
  lesson,
  language,
  numeralMode,
  onAwardStar,
  onCelebrate,
}) => {
  const isAr = language === 'ar';
  const [seed, setSeed] = useState<number>(1);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [starsEarned, setStarsEarned] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);

  const challenges = useMemo(() => generateChallengesForLesson(lesson, seed), [lesson, seed]);
  const active = challenges[currentIdx];

  const handleRestart = () => {
    soundEngine.playClick();
    setSeed((s) => s + 1);
    setCurrentIdx(0);
    setPickedId(null);
    setStarsEarned(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-gradient-to-b from-emerald-50 to-amber-50/60 dark:from-emerald-950/40 dark:to-slate-900 p-8 text-center space-y-4 animate-ui-pop">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center shadow-md">
          <Trophy className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-black text-slate-900 dark:text-white">
          {isAr ? 'أحسنت يا بطل! أتممت التدريب بنجاح 🎉' : 'Well Done Champion! Practice Complete 🎉'}
        </h3>
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: challenges.length }).map((_, i) => (
            <Star
              key={i}
              className={`w-8 h-8 ${
                i < starsEarned ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'
              }`}
            />
          ))}
        </div>
        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
          {isAr
            ? `حصلت على ${formatNum(starsEarned, numeralMode)} من ${formatNum(challenges.length, numeralMode)} نجوم`
            : `You earned ${starsEarned} out of ${challenges.length} stars`}
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isAr ? 'تحدٍ جديد بأسئلة متجددة' : 'Play Another Set'}</span>
        </button>
      </div>
    );
  }

  if (!active) return null;

  const isCorrect = pickedId === active.correctId;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-xs font-black text-slate-500 dark:text-slate-400 font-mono-num">
          {isAr
            ? `التحدي ${formatNum(currentIdx + 1, numeralMode)} من ${formatNum(challenges.length, numeralMode)}`
            : `Challenge ${currentIdx + 1} of ${challenges.length}`}
        </span>
        <div className="flex items-center gap-1">
          {challenges.map((_, i) => (
            <Star
              key={i}
              className={`w-5 h-5 ${
                i < starsEarned ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-6 text-center space-y-5">
        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
          {formatNum(isAr ? active.promptAr : active.promptEn, numeralMode)}
        </h3>

        <div className="min-h-[110px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-center">
          {active.visualType === 'emojis' && (
            <div className="flex flex-wrap justify-center gap-2.5">
              {active.visualData.emojis?.length ? (
                active.visualData.emojis.map((em, i) => (
                  <span key={i} className="text-4xl">
                    {em}
                  </span>
                ))
              ) : (
                <span className="text-xs font-bold text-slate-400">
                  {isAr ? '🧺 السلة فارغة' : '🧺 Empty Basket'}
                </span>
              )}
            </div>
          )}

          {active.visualType === 'shape' && (
            <div className="flex items-center justify-center">
              {active.visualData.shape === 'circle' && (
                <div className="w-24 h-24 rounded-full bg-rose-500 border-4 border-slate-900" />
              )}
              {active.visualData.shape === 'square' && (
                <div className="w-24 h-24 rounded-md bg-sky-500 border-4 border-slate-900" />
              )}
              {active.visualData.shape === 'rectangle' && (
                <div className="w-36 h-20 rounded-md bg-violet-500 border-4 border-slate-900" />
              )}
              {active.visualData.shape === 'triangle' && (
                <svg width="100" height="92" viewBox="0 0 100 92">
                  <polygon points="50,6 94,86 6,86" fill="#10B981" stroke="#0F172A" strokeWidth="4" />
                </svg>
              )}
              {active.visualData.shape === 'sphere' && <span className="text-6xl">⚽</span>}
              {active.visualData.shape === 'cube' && <span className="text-6xl">🎲</span>}
              {active.visualData.shape === 'cylinder' && <span className="text-6xl">🥫</span>}
              {active.visualData.shape === 'cone' && <span className="text-6xl">🍦</span>}
            </div>
          )}

          {active.visualType === 'money' && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {active.visualData.notes?.map((n, idx) => (
                <EgyptianCurrencyNote
                  key={idx}
                  value={n}
                  language={language}
                  numeralMode={numeralMode}
                  size="sm"
                />
              ))}
            </div>
          )}

          {active.visualType === 'scale' && (
            <div className="flex items-center justify-center gap-8 text-xl font-black">
              <span className="px-4 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200">
                {active.visualData.leftText}
              </span>
              <span className="text-2xl">⚖️</span>
              <span className="px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200">
                {active.visualData.rightText}
              </span>
            </div>
          )}

          {active.visualType === 'graph' && (
            <div className="flex items-end justify-center gap-6 h-28">
              {active.visualData.graphItems?.map((gi) => (
                <div key={gi.emoji} className="flex flex-col items-center gap-1">
                  <div className="flex flex-col-reverse">
                    {Array.from({ length: gi.count }).map((_, idx) => (
                      <span key={idx} className="text-lg leading-none">
                        {gi.emoji}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] font-black font-mono-num">
                    {formatNum(gi.count, numeralMode)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {active.visualType === 'ordinal' && (
            <div className="flex items-center justify-center gap-4">
              <span className="text-2xl">🏁</span>
              {active.visualData.emojis?.map((em, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <span className="text-3xl">{em}</span>
                  <span className="text-[11px] font-black font-mono-num text-slate-400">
                    #{formatNum(idx + 1, numeralMode)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {active.visualType === 'compare' && (
            <div dir="ltr" className="flex items-center justify-center gap-6 text-3xl sm:text-4xl font-black font-mono-num">
              <span className="text-sky-600">{formatNum(active.visualData.leftText || '', numeralMode)}</span>
              <span className="w-12 h-12 rounded-xl border-2 border-dashed border-slate-400 flex items-center justify-center text-slate-400">
                ?
              </span>
              <span className="text-indigo-600">{formatNum(active.visualData.rightText || '', numeralMode)}</span>
            </div>
          )}

          {active.visualType === 'equation' && (
            <div dir="ltr" className="text-3xl sm:text-4xl font-black font-mono-num text-slate-900 dark:text-white tabular-nums">
              {formatNum(active.visualData.equation || '', numeralMode)}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {active.options.map((opt) => {
            const chosen = pickedId === opt.id;
            const rightOpt = opt.id === active.correctId;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={pickedId === active.correctId}
                onClick={() => {
                  setPickedId(opt.id);
                  if (rightOpt) {
                    primarySFX.speakCorrect(language);
                    setStarsEarned((s) => s + 1);
                    onAwardStar?.(
                      isAr
                        ? `⭐ إجابة صحيحة في ${lesson.titleAr}`
                        : `⭐ Correct in ${lesson.titleEn}`
                    );
                  } else {
                    primarySFX.speakRetry(language);
                  }
                }}
                className={`min-w-[100px] px-5 py-3 rounded-2xl text-base font-black font-mono-num border-2 transition-all active:scale-95 ${
                  chosen
                    ? rightOpt
                      ? 'bg-emerald-600 text-white border-emerald-700 scale-105'
                      : 'bg-rose-600 text-white border-rose-700'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-sky-500 text-slate-900 dark:text-white'
                }`}
              >
                {formatNum(isAr ? opt.labelAr : opt.labelEn, numeralMode)}
              </button>
            );
          })}
        </div>

        {isCorrect && (
          <div className="flex items-center justify-center gap-3 pt-1">
            <span className="text-xs font-black text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isAr ? 'أحسنت! إجابة ممتازة' : 'Awesome! Correct answer'}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (currentIdx + 1 >= challenges.length) {
                  soundEngine.playCelebration();
                  onCelebrate?.();
                  setFinished(true);
                } else {
                  setCurrentIdx((idx) => idx + 1);
                  setPickedId(null);
                }
              }}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black flex items-center gap-1"
            >
              <span>
                {currentIdx + 1 >= challenges.length
                  ? isAr
                    ? 'عرض النتيجة والاحتفال'
                    : 'Finish & Celebrate'
                  : isAr
                  ? 'السؤال التالي'
                  : 'Next Question'}
              </span>
              {isAr ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
