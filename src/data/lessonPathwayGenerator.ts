import {
  CommonTrapItem,
  CurriculumCountry,
  HomeworkQuestionItem,
  HookIllustrationKind,
  LessonPathwayBundle,
  LessonPathwayContext,
  PathwayChoiceQuestion,
  SolvedExampleItem,
} from './lessonPathwayTypes';

type TopicFamily =
  | 'counting_bonds'
  | 'place_value'
  | 'add_sub'
  | 'mult_div'
  | 'factors_primes'
  | 'fractions_decimals'
  | 'ratios_percent'
  | 'sets_venn'
  | 'signed_rationals'
  | 'algebra_equations'
  | 'factoring_quadratics'
  | 'coord_linear_trig'
  | 'geometry_angles_area'
  | 'measurement_clock_money'
  | 'stats_prob';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function makeStringChoices(
  correct: string,
  distractors: string[],
  rng: () => number
): Array<{ id: string; labelAr: string; labelEn: string }> {
  const unique = Array.from(new Set([correct, ...distractors])).slice(0, 4);
  return shuffleWithRng(unique, rng).map((v) => ({
    id: v,
    labelAr: v,
    labelEn: v,
  }));
}

function countryLabels(country: CurriculumCountry) {
  if (country === 'saudi') {
    return {
      countryTagAr: 'كتاب الرياضيات السعودي ١٤٤٨هـ · اختبارات نافس',
      countryTagEn: 'Saudi MOE Math 1448H · NAFES Aligned',
      currencyAr: 'ريال',
      currencyEn: 'SAR',
      cityAr: 'الرياض',
      cityEn: 'Riyadh',
    };
  }
  if (country === 'uae') {
    return {
      countryTagAr: 'منهج وزارة التربية والتعليم الإماراتية',
      countryTagEn: 'UAE MOE Curriculum · Central Exams',
      currencyAr: 'درهم',
      currencyEn: 'AED',
      cityAr: 'دبي',
      cityEn: 'Dubai',
    };
  }
  return {
    countryTagAr: 'الكتاب المدرسي المصري · نماذج المحافظات',
    countryTagEn: 'Egyptian MOE Textbook · Governorate Exams',
    currencyAr: 'جنيه',
    currencyEn: 'EGP',
    cityAr: 'القاهرة',
    cityEn: 'Cairo',
  };
}

export function detectTopicFamily(ctx: LessonPathwayContext): TopicFamily {
  const txt = `${ctx.titleAr} ${ctx.titleEn} ${ctx.descAr}`.toLowerCase();
  const eng = ctx.labEngine;

  if (eng === 'prep_venn_sets_lab' || txt.includes('المجموعات') || txt.includes('فن')) return 'sets_venn';
  if (eng === 'prep_factoring_lab' || txt.includes('تحليل') || txt.includes('تربيع') || txt.includes('فرق بين مربعين'))
    return 'factoring_quadratics';
  if (eng === 'prep_similarity_trig_lab' || eng === 'prep_coord_line_lab' || eng === 'coordinate_function_lab' || eng === 'prep_functions_rational_lab' || txt.includes('فيثاغورس') || txt.includes('المثلثية') || txt.includes('الميل') || txt.includes('الإحداثي'))
    return 'coord_linear_trig';
  if (eng === 'prep_angles_parallel_lab' || eng === 'prep_triangle_quad_polygon_lab' || eng === 'area_model_lab' && ctx.config.variant === 'perimeter_area_composite' || eng === 'shape_lab' || txt.includes('المحيط') || txt.includes('المساحة') || txt.includes('الحجم') || txt.includes('الزوايا') || txt.includes('المثلث'))
    return 'geometry_angles_area';
  if (eng === 'prep_proportion_lab' || txt.includes('التناسب') || txt.includes('النسبة') || txt.includes('المئوية') || txt.includes('الخصم'))
    return 'ratios_percent';
  if (eng === 'prep_signed_ops_lab' || eng === 'rational_number_line' || eng === 'prep_real_intervals_lab' || txt.includes('الصحيحة') || txt.includes('السالب') || txt.includes('الحقيقية') || txt.includes('الجذور'))
    return 'signed_rationals';
  if (eng === 'prep_algebra_expr_lab' || eng === 'algebra_balance_scale' || eng === 'inequality_grapher' || txt.includes('المعادلات') || txt.includes('المتباينات') || txt.includes('الجبر') || txt.includes('المقادير'))
    return 'algebra_equations';
  if (eng === 'factor_tree_venn_lab' && ctx.config.variant !== 'division_sharing_g3' || txt.includes('العوامل') || txt.includes('القواسم') || txt.includes('المضاعفات') || txt.includes('الأولية'))
    return 'factors_primes';
  if (eng === 'decimal_grid_lab' || txt.includes('الكسر') || txt.includes('الكسور') || txt.includes('العشرية') || txt.includes('الأعشار'))
    return 'fractions_decimals';
  if (eng === 'statistics_box_histogram_lab' || eng === 'data_balance_beam_lab' || eng === 'data_graph_lab' || eng === 'prep_stats_lab' || txt.includes('الإحصاء') || txt.includes('الاحتمال') || txt.includes('البيانات') || txt.includes('المتوسط') || txt.includes('الوسيط'))
    return 'stats_prob';
  if (eng === 'realistic_clock_lab' || eng === 'egyptian_money_shop' || eng === 'graduated_cylinder_lab' || eng === 'ruler_measurement_lab' || eng === 'length_ruler' || eng === 'balance_scale')
    return 'measurement_clock_money';
  if (eng === 'area_model_lab' || txt.includes('الضرب') || txt.includes('القسمة') || txt.includes('ترتيب العمليات'))
    return 'mult_div';
  if (eng === 'place_value_house' || txt.includes('القيمة المكانية') || txt.includes('القيمة المنزلية') || txt.includes('الملايين') || txt.includes('تقريب'))
    return 'place_value';
  if (eng === 'column_arithmetic_lab' || eng === 'add_sub_stage' || txt.includes('الجمع') || txt.includes('الطرح'))
    return 'add_sub';

  return 'counting_bonds';
}

function pickHookIllustration(family: TopicFamily): HookIllustrationKind {
  switch (family) {
    case 'fractions_decimals':
    case 'ratios_percent':
      return 'fractions_pizza';
    case 'algebra_equations':
    case 'factoring_quadratics':
      return 'balance_equation';
    case 'signed_rationals':
    case 'counting_bonds':
      return 'number_line_hop';
    case 'geometry_angles_area':
      return 'geometry_angles';
    case 'coord_linear_trig':
      return 'coordinate_map';
    case 'place_value':
      return 'place_value_towers';
    case 'mult_div':
    case 'factors_primes':
      return 'area_garden';
    case 'sets_venn':
      return 'venn_groups';
    case 'stats_prob':
      return 'stats_chart';
    case 'measurement_clock_money':
      return 'shopping_money';
    default:
      return 'number_line_hop';
  }
}

export function generateLessonPathway(
  ctx: LessonPathwayContext,
  seeds: { hook: number; example: number; exercise: number; homework: number }
): LessonPathwayBundle {
  const family = detectTopicFamily(ctx);
  const cMeta = countryLabels(ctx.country);
  const baseHash = hashStr(`${ctx.id}-${ctx.country}-${ctx.gradeNumber}`);

  const hookRng = mulberry32(baseHash ^ (seeds.hook * 2654435761));
  const exRng = mulberry32(baseHash ^ ((seeds.example + 11) * 2246822519));
  const prRng = mulberry32(baseHash ^ ((seeds.exercise + 37) * 3266489917));
  const hwRng = mulberry32(baseHash ^ ((seeds.homework + 73) * 668265263));

  const g = ctx.gradeNumber;

  // Helpers to build rich math problems per topic family
  const buildTopicProblems = (rng: () => number, count: number, tag: string) => {
    const items: Array<{
      promptAr: string;
      promptEn: string;
      formula?: string;
      ansStr: string;
      distractors: string[];
      stepsAr: string[];
      stepsEn: string[];
    }> = [];

    for (let i = 0; i < count; i++) {
      if (family === 'counting_bonds') {
        const target = g <= 1 ? 10 : 20;
        const a = randInt(rng, 2, target - 2);
        const b = target - a;
        items.push({
          promptAr: `ما العدد الناقص لتكوين ${target} في الجملة العددية؟`,
          promptEn: `Find the missing part to make ${target}:`,
          formula: `${a} + ? = ${target}`,
          ansStr: String(b),
          distractors: [String(b + 1), String(Math.max(1, b - 1)), String(target)],
          stepsAr: [`نبدأ من العدد ${a}.`, `نعد للأمام حتى نصل إلى ${target}.`, `الفرق هو ${target} - ${a} = ${b}.`],
          stepsEn: [`Start at ${a}.`, `Count up to reach ${target}.`, `Missing part: ${target} - ${a} = ${b}.`],
        });
      } else if (family === 'place_value') {
        const digit = randInt(rng, 2, 9);
        const zeros = g >= 4 ? [3, 4, 5, 6][i % 4] : [1, 2][i % 2];
        const placePower = Math.pow(10, zeros);
        const num = randInt(rng, 1, 8) * placePower * 10 + digit * placePower + randInt(rng, 12, 98);
        const ans = digit * placePower;
        items.push({
          promptAr: `ما القيمة المكانية للرقم ${digit} في العدد ${num}؟`,
          promptEn: `What is the place value of digit ${digit} in ${num}?`,
          formula: `${num}`,
          ansStr: String(ans),
          distractors: [String(digit), String(ans / 10), String(ans * 10)],
          stepsAr: [
            `نحدد منزلة الرقم ${digit} داخل العدد ${num}.`,
            `على يمين الرقم ${digit} توجد ${zeros} منازل.`,
            `إذن قيمته المكانية تساوي ${digit} × ${placePower} = ${ans}.`,
          ],
          stepsEn: [
            `Locate digit ${digit} inside ${num}.`,
            `There are ${zeros} digits to its right.`,
            `Place value = ${digit} × ${placePower} = ${ans}.`,
          ],
        });
      } else if (family === 'add_sub') {
        const maxVal = g <= 1 ? 18 : g === 2 ? 95 : 850;
        const a = randInt(rng, Math.floor(maxVal * 0.35), maxVal);
        const b = randInt(rng, 5, Math.floor(a * 0.65));
        const isSub = i % 2 === 1;
        const ans = isSub ? a - b : a + b;
        items.push({
          promptAr: isSub ? `احسب ناتج الطرح بدقة:` : `أوجد ناتج الجمع مع إعادة التجميع إن لزم:`,
          promptEn: isSub ? `Find the exact difference:` : `Find the exact sum:`,
          formula: isSub ? `${a} - ${b} = ?` : `${a} + ${b} = ?`,
          ansStr: String(ans),
          distractors: [String(ans + 10), String(Math.max(0, ans - 10)), String(ans + 2)],
          stepsAr: [
            `نرتب الآحاد تحت الآحاد والعشرات تحت العشرات.`,
            isSub ? `نطرح الآحاد ثم العشرات (${a} - ${b}).` : `نجمع الآحاد ثم العشرات (${a} + ${b}).`,
            `الناتج النهائي = ${ans}.`,
          ],
          stepsEn: [
            `Align place values vertically (ones under ones, tens under tens).`,
            isSub ? `Subtract each column with regrouping if needed.` : `Add each column and regroup 10s as needed.`,
            `Final result = ${ans}.`,
          ],
        });
      } else if (family === 'mult_div') {
        if (i % 2 === 0) {
          const a = g >= 4 ? randInt(rng, 12, 34) : randInt(rng, 3, 9);
          const b = g >= 5 ? randInt(rng, 11, 24) : randInt(rng, 4, 9);
          const ans = a * b;
          items.push({
            promptAr: `احسب حاصل الضرب باستخدام نموذج المساحة أو التوزيع:`,
            promptEn: `Multiply using area model or partial products:`,
            formula: `${a} × ${b} = ?`,
            ansStr: String(ans),
            distractors: [String(ans + b), String(Math.max(1, ans - a)), String(ans + 10)],
            stepsAr: [
              `نحلل العامل إلى آحاد وعشرات: ${a} × ${b}.`,
              `نحسب النواتج الجزئية بدقة ثم نجمعها.`,
              `حاصل الضرب = ${ans}.`,
            ],
            stepsEn: [
              `Decompose factors into tens and ones: ${a} × ${b}.`,
              `Compute partial products and sum them.`,
              `Total product = ${ans}.`,
            ],
          });
        } else {
          const divisor = randInt(rng, 3, 9);
          const q = randInt(rng, 6, g >= 4 ? 28 : 12);
          const dividend = divisor * q;
          items.push({
            promptAr: `أوجد خارج القسمة الصحيح:`,
            promptEn: `Find the quotient:`,
            formula: `${dividend} ÷ ${divisor} = ?`,
            ansStr: String(q),
            distractors: [String(q + 1), String(Math.max(1, q - 1)), String(q + 2)],
            stepsAr: [
              `نسأل: ما العدد الذي إذا ضُرب في ${divisor} أعطى ${dividend}؟`,
              `بالتجربة والقسمة خطوة بخطوة: ${q} × ${divisor} = ${dividend}.`,
              `إذن خارج القسمة = ${q}.`,
            ],
            stepsEn: [
              `Ask: what number multiplied by ${divisor} equals ${dividend}?`,
              `Verify step by step: ${q} × ${divisor} = ${dividend}.`,
              `Quotient = ${q}.`,
            ],
          });
        }
      } else if (family === 'factors_primes') {
        const base = randInt(rng, 2, 5);
        const m1 = randInt(rng, 2, 4);
        const m2 = m1 + 1;
        const n1 = base * m1;
        const n2 = base * m2;
        const isLcm = i % 2 === 1;
        const ans = isLcm ? (n1 * n2) / gcd(n1, n2) : gcd(n1, n2);
        items.push({
          promptAr: isLcm
            ? `أوجد المضاعف المشترك الأصغر (م.م.أ) للعددين ${n1} و ${n2}:`
            : `أوجد العامل المشترك الأكبر (ع.م.أ) للعددين ${n1} و ${n2}:`,
          promptEn: isLcm
            ? `Find the Least Common Multiple (LCM) of ${n1} and ${n2}:`
            : `Find the Greatest Common Factor (GCF) of ${n1} and ${n2}:`,
          formula: isLcm ? `LCM(${n1}, ${n2}) = ?` : `GCF(${n1}, ${n2}) = ?`,
          ansStr: String(ans),
          distractors: [String(isLcm ? gcd(n1, n2) : (n1 * n2) / gcd(n1, n2)), String(ans + 2), String(Math.max(1, ans - 1))],
          stepsAr: [
            `نحلل ${n1} و ${n2} إلى عواملهما الأولية.`,
            isLcm ? `نأخذ كل العوامل الأولية بأكبر تكرار مشترك وغير مشترك.` : `نضرب العوامل الأولية المشتركة فقط.`,
            `الناتج = ${ans}.`,
          ],
          stepsEn: [
            `Factor ${n1} and ${n2} into primes.`,
            isLcm ? `Multiply highest powers of all prime factors.` : `Multiply the common prime factors.`,
            `Result = ${ans}.`,
          ],
        });
      } else if (family === 'fractions_decimals') {
        if (i % 2 === 0) {
          const d1 = [2, 3, 4, 5][i % 4];
          const d2 = d1 * 2;
          const n1 = randInt(rng, 1, d1 - 1);
          const n2 = 1;
          const sumNum = n1 * 2 + n2;
          const gDiv = gcd(sumNum, d2);
          const ans = `${sumNum / gDiv}/${d2 / gDiv}`;
          items.push({
            promptAr: `اجمع الكسرين في أبسط صورة:`,
            promptEn: `Add the fractions in simplest form:`,
            formula: `${n1}/${d1} + ${n2}/${d2} = ?`,
            ansStr: ans,
            distractors: [`${n1 + n2}/${d1 + d2}`, `${sumNum + 1}/${d2}`, `${n1}/${d2}`],
            stepsAr: [
              `نوحد المقامات بجعل المقام المشترك = ${d2}.`,
              `نحوّل ${n1}/${d1} إلى كسر مكافئ: ${n1 * 2}/${d2}.`,
              `نجمع البسطين ونبسط الناتج: (${n1 * 2} + ${n2})/${d2} = ${ans}.`,
            ],
            stepsEn: [
              `Find common denominator: ${d2}.`,
              `Rewrite ${n1}/${d1} as ${n1 * 2}/${d2}.`,
              `Add numerators and simplify: (${n1 * 2} + ${n2})/${d2} = ${ans}.`,
            ],
          });
        } else {
          const a = Number((randInt(rng, 12, 48) / 10).toFixed(1));
          const b = Number((randInt(rng, 11, 35) / 10).toFixed(1));
          const ans = Number((a + b).toFixed(1));
          items.push({
            promptAr: `اجمع العددين العشريين بدقة:`,
            promptEn: `Add the decimals:`,
            formula: `${a} + ${b} = ?`,
            ansStr: String(ans),
            distractors: [String(Number((ans + 0.1).toFixed(1))), String(Number((ans + 1).toFixed(1))), String(Number(Math.max(0.1, ans - 0.5).toFixed(1)))],
            stepsAr: [
              `نرتب الفاصلة العشرية تحت الفاصلة العشرية تماماً.`,
              `نجمع الأجزاء من عشرة أولاً ثم الآحاد.`,
              `الناتج = ${ans}.`,
            ],
            stepsEn: [
              `Line up decimal points vertically.`,
              `Add tenths first, then ones.`,
              `Sum = ${ans}.`,
            ],
          });
        }
      } else if (family === 'ratios_percent') {
        if (i % 2 === 0) {
          const k = randInt(rng, 2, 5);
          const a = randInt(rng, 2, 5);
          const b = a + randInt(rng, 1, 4);
          const c = a * k;
          const x = b * k;
          items.push({
            promptAr: `أوجد قيمة المجهول س التي تحقق التناسب:`,
            promptEn: `Solve the proportion for x:`,
            formula: `${a}/${b} = ${c}/x`,
            ansStr: String(x),
            distractors: [String(x + k), String(b + k), String(Math.max(2, x - 2))],
            stepsAr: [
              `نطبق الضرب التبادلي (الطرفين × الوسطين): ${a} × س = ${b} × ${c}.`,
              `إذن س = (${b} × ${c}) ÷ ${a}.`,
              `س = ${x}.`,
            ],
            stepsEn: [
              `Cross-multiply: ${a}x = ${b} × ${c}.`,
              `Divide both sides by ${a}: x = ${b * c} ÷ ${a}.`,
              `x = ${x}.`,
            ],
          });
        } else {
          const pct = [10, 20, 25, 40, 50][i % 5];
          const base = [120, 200, 240, 300, 400][randInt(rng, 0, 4)];
          const ans = (pct * base) / 100;
          items.push({
            promptAr: `في أحد العروض، احسب قيمة ${pct}% من ${base} ${cMeta.currencyAr}:`,
            promptEn: `Calculate ${pct}% of ${base} ${cMeta.currencyEn}:`,
            formula: `${pct}% × ${base} = ?`,
            ansStr: String(ans),
            distractors: [String(ans + 10), String(Math.max(5, ans - 10)), String(base - ans)],
            stepsAr: [
              `نحوّل النسبة المئوية إلى كسر: ${pct}/100.`,
              `نضرب في الكمية الكلية: (${pct}/100) × ${base}.`,
              `الناتج = ${ans} ${cMeta.currencyAr}.`,
            ],
            stepsEn: [
              `Convert percent to fraction: ${pct}/100.`,
              `Multiply by ${base}: (${pct}/100) × ${base}.`,
              `Value = ${ans} ${cMeta.currencyEn}.`,
            ],
          });
        }
      } else if (family === 'sets_venn') {
        const s1 = [1, 2, 3, 4];
        const s2 = [3, 4, 5, 6];
        const mode = i % 3;
        const ans = mode === 0 ? '{3, 4}' : mode === 1 ? '{1, 2, 3, 4, 5, 6}' : '{1, 2}';
        const sym = mode === 0 ? '∩' : mode === 1 ? '∪' : '-';
        items.push({
          promptAr: `إذا كانت س = {${s1.join('، ')}} و ص = {${s2.join('، ')}}، فأوجد س ${sym} ص:`,
          promptEn: `If A = {${s1.join(', ')}} and B = {${s2.join(', ')}}, find A ${sym} B:`,
          formula: `A ${sym} B = ?`,
          ansStr: ans,
          distractors: ['{3, 4}', '{1, 2, 3, 4, 5, 6}', '{1, 2}', '{5, 6}'].filter((v) => v !== ans),
          stepsAr: [
            `نرسم مخطط فن للمجموعتين س و ص.`,
            mode === 0
              ? `التقاطع يضم العناصر المشتركة بين س و ص فقط.`
              : mode === 1
              ? `الاتحاد يضم جميع العناصر دون تكرار.`
              : `الفرق س - ص يضم العناصر الموجودة في س وغير الموجودة في ص.`,
            `الإجابة = ${ans}.`,
          ],
          stepsEn: [
            `Visualize sets A and B on a Venn diagram.`,
            mode === 0
              ? `Intersection takes elements present in both sets.`
              : mode === 1
              ? `Union combines all unique elements from both sets.`
              : `Difference A - B keeps elements in A not in B.`,
            `Answer = ${ans}.`,
          ],
        });
      } else if (family === 'signed_rationals') {
        const a = -randInt(rng, 3, 12);
        const b = randInt(rng, 2, 9);
        const isMul = i % 2 === 1;
        const bSigned = isMul ? -b : b;
        const ans = isMul ? a * bSigned : a + bSigned;
        items.push({
          promptAr: isMul ? `احسب ناتج ضرب العددين الصحيحين:` : `احسب ناتج جمع العددين الصحيحين:`,
          promptEn: isMul ? `Evaluate the signed product:` : `Evaluate the signed integer sum:`,
          formula: isMul ? `(${a}) × (${bSigned}) = ?` : `(${a}) + ${bSigned} = ?`,
          ansStr: String(ans),
          distractors: [String(-ans), String(ans + 2), String(ans - 2)],
          stepsAr: [
            isMul
              ? `سالب × سالب = موجب (الإشارتان متشابهتان).`
              : `الإشارتان مختلفتان: نطرح القيمتين ونضع إشارة الأكبر في القيمة المطلقة.`,
            `الحساب العددي يعطي ${ans}.`,
          ],
          stepsEn: [
            isMul
              ? `Negative × Negative = Positive (same signs give positive).`
              : `Different signs: subtract magnitudes and keep the sign of the larger absolute value.`,
            `Result = ${ans}.`,
          ],
        });
      } else if (family === 'algebra_equations') {
        const a = randInt(rng, 2, 6);
        const x = randInt(rng, 2, 9);
        const b = randInt(rng, 1, 10);
        const c = a * x + b;
        items.push({
          promptAr: `حل المعادلة الخطية الآتية لإيجاد قيمة س:`,
          promptEn: `Solve the linear equation for x:`,
          formula: `${a}x + ${b} = ${c}`,
          ansStr: String(x),
          distractors: [String(x + 1), String(Math.max(1, x - 1)), String(c - b)],
          stepsAr: [
            `ننقل ${b} إلى الطرف الآخر بعكس الإشارة (نطرح ${b} من الطرفين): ${a}س = ${c - b}.`,
            `نقسم الطرفين على المعامل ${a}: س = ${c - b} ÷ ${a}.`,
            `إذن س = ${x}.`,
          ],
          stepsEn: [
            `Subtract ${b} from both sides: ${a}x = ${c - b}.`,
            `Divide both sides by ${a}: x = ${c - b} ÷ ${a}.`,
            `Solution: x = ${x}.`,
          ],
        });
      } else if (family === 'factoring_quadratics') {
        const r1 = randInt(rng, 2, 6);
        const r2 = r1 + randInt(rng, 1, 4);
        const b = r1 + r2;
        const c = r1 * r2;
        const ans = `(x + ${r1})(x + ${r2})`;
        items.push({
          promptAr: `حلّل المقدار الثلاثي الآتي تحليلاً كاملاً:`,
          promptEn: `Factor the quadratic trinomial completely:`,
          formula: `x^2 + ${b}x + ${c}`,
          ansStr: ans,
          distractors: [`(x - ${r1})(x - ${r2})`, `(x + ${r1})(x - ${r2})`, `(x + ${b})(x + 1)`],
          stepsAr: [
            `نبحث عن عددين حاصل ضربهما = ${c} ومجموعهما = ${b}.`,
            `العددان هما ${r1} و ${r2} لأن ${r1}×${r2}=${c} و ${r1}+${r2}=${b}.`,
            `التحليل = (س + ${r1})(س + ${r2}).`,
          ],
          stepsEn: [
            `Find two numbers with product = ${c} and sum = ${b}.`,
            `They are ${r1} and ${r2} since ${r1}×${r2}=${c} and ${r1}+${r2}=${b}.`,
            `Factored form: ${ans}.`,
          ],
        });
      } else if (family === 'coord_linear_trig') {
        if (i % 2 === 0) {
          const m = randInt(rng, 2, 5);
          const x1 = randInt(rng, 1, 4);
          const y1 = randInt(rng, 1, 5);
          const dx = randInt(rng, 2, 4);
          const x2 = x1 + dx;
          const y2 = y1 + m * dx;
          items.push({
            promptAr: `احسب ميل المستقيم المار بالنقطتين (${x1}، ${y1}) و (${x2}، ${y2}):`,
            promptEn: `Find the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2}):`,
            formula: `m = (y2 - y1) / (x2 - x1)`,
            ansStr: String(m),
            distractors: [String(m + 1), `1/${m}`, String(-m)],
            stepsAr: [
              `نطبق قانون الميل: م = (ص٢ - ص١) ÷ (س٢ - س١).`,
              `م = (${y2} - ${y1}) ÷ (${x2} - ${x1}) = ${y2 - y1} ÷ ${dx}.`,
              `إذن الميل = ${m}.`,
            ],
            stepsEn: [
              `Apply slope formula: m = (y₂ - y₁) / (x₂ - x₁).`,
              `m = (${y2} - ${y1}) / (${x2} - ${x1}) = ${y2 - y1} / ${dx}.`,
              `Slope m = ${m}.`,
            ],
          });
        } else {
          const triples = [
            [3, 4, 5],
            [6, 8, 10],
            [5, 12, 13],
            [8, 15, 17],
          ];
          const [a, b, c] = triples[i % triples.length];
          items.push({
            promptAr: `في مثلث قائم الزاوية طولا ضلعي القائمة فيه ${a} سم و ${b} سم، ما طول الوتر؟`,
            promptEn: `In a right triangle with legs ${a} cm and ${b} cm, find the hypotenuse:`,
            formula: `c^2 = ${a}^2 + ${b}^2`,
            ansStr: String(c),
            distractors: [String(a + b), String(c + 2), String(c - 1)],
            stepsAr: [
              `نطبق نظرية فيثاغورس: الوتر² = ${a}² + ${b}².`,
              `الوتر² = ${a * a} + ${b * b} = ${c * c}.`,
              `نأخذ الجذر التربيعي: الوتر = √${c * c} = ${c} سم.`,
            ],
            stepsEn: [
              `Apply Pythagorean theorem: c² = ${a}² + ${b}².`,
              `c² = ${a * a} + ${b * b} = ${c * c}.`,
              `Take square root: c = √${c * c} = ${c} cm.`,
            ],
          });
        }
      } else if (family === 'geometry_angles_area') {
        if (i % 2 === 0) {
          const l = randInt(rng, 5, 14);
          const w = randInt(rng, 3, l - 1);
          const isArea = i % 4 === 0;
          const ans = isArea ? l * w : 2 * (l + w);
          items.push({
            promptAr: isArea
              ? `مستطيل طوله ${l} سم وعرضه ${w} سم. احسب مساحته:`
              : `مستطيل طوله ${l} سم وعرضه ${w} سم. احسب محيطه:`,
            promptEn: isArea
              ? `A rectangle has length ${l} cm and width ${w} cm. Find its area:`
              : `A rectangle has length ${l} cm and width ${w} cm. Find its perimeter:`,
            formula: isArea ? `A = ${l} × ${w}` : `P = 2 × (${l} + ${w})`,
            ansStr: String(ans),
            distractors: [String(isArea ? 2 * (l + w) : l * w), String(ans + 4), String(l + w)],
            stepsAr: [
              isArea ? `قانون المساحة = الطول × العرض.` : `قانون المحيط = 2 × (الطول + العرض).`,
              isArea ? `${l} × ${w} = ${ans} سم².` : `2 × (${l} + ${w}) = 2 × ${l + w} = ${ans} سم.`,
            ],
            stepsEn: [
              isArea ? `Area formula: A = l × w.` : `Perimeter formula: P = 2(l + w).`,
              isArea ? `${l} × ${w} = ${ans} cm².` : `2 × (${l} + ${w}) = ${ans} cm.`,
            ],
          });
        } else {
          const a1 = randInt(rng, 35, 75);
          const a2 = randInt(rng, 40, 75);
          const a3 = 180 - a1 - a2;
          items.push({
            promptAr: `مثلث قياس زاويتين فيه ${a1}° و ${a2}°. ما قياس الزاوية الثالثة؟`,
            promptEn: `A triangle has two angles measuring ${a1}° and ${a2}°. Find the third angle:`,
            formula: `180° - (${a1}° + ${a2}°) = ?`,
            ansStr: `${a3}°`,
            distractors: [`${90 - Math.min(a1, a2)}°`, `${a3 + 10}°`, `${a1 + a2}°`],
            stepsAr: [
              `مجموع قياسات زوايا المثلث الداخلية = 180°.`,
              `نجمع الزاويتين المعلومتين: ${a1}° + ${a2}° = ${a1 + a2}°.`,
              `نطرح من 180°: 180° - ${a1 + a2}° = ${a3}°.`,
            ],
            stepsEn: [
              `Interior angles of a triangle sum to 180°.`,
              `Sum known angles: ${a1}° + ${a2}° = ${a1 + a2}°.`,
              `Subtract: 180° - ${a1 + a2}° = ${a3}°.`,
            ],
          });
        }
      } else if (family === 'measurement_clock_money') {
        if (i % 2 === 0) {
          const paid = [20, 50, 100][i % 3];
          const price = randInt(rng, 6, paid - 4);
          const ans = paid - price;
          items.push({
            promptAr: `اشترى طالب حقيبة بمبلغ ${price} ${cMeta.currencyAr} ودفع ورقة ${paid} ${cMeta.currencyAr}. كم الباقي؟`,
            promptEn: `A student spent ${price} ${cMeta.currencyEn} and paid with ${paid} ${cMeta.currencyEn}. What is the change?`,
            formula: `${paid} - ${price} = ?`,
            ansStr: String(ans),
            distractors: [String(ans + 5), String(Math.max(1, ans - 2)), String(paid + price)],
            stepsAr: [
              `المتبقي = المبلغ المدفوع - ثمن المشتريات.`,
              `${paid} - ${price} = ${ans} ${cMeta.currencyAr}.`,
            ],
            stepsEn: [
              `Change = Amount paid - Cost.`,
              `${paid} - ${price} = ${ans} ${cMeta.currencyEn}.`,
            ],
          });
        } else {
          const meters = randInt(rng, 2, 9);
          const ans = meters * 100;
          items.push({
            promptAr: `حوّل الطول ${meters} أمتار إلى سنتيمترات:`,
            promptEn: `Convert ${meters} meters to centimeters:`,
            formula: `${meters} m = ? cm`,
            ansStr: String(ans),
            distractors: [String(meters * 10), String(meters * 1000), String(ans + 100)],
            stepsAr: [
              `كل 1 متر يساوي 100 سنتيمتر.`,
              `نضرب في 100: ${meters} × 100 = ${ans} سم.`,
            ],
            stepsEn: [
              `1 meter = 100 centimeters.`,
              `Multiply by 100: ${meters} × 100 = ${ans} cm.`,
            ],
          });
        }
      } else {
        // stats_prob
        const mean = randInt(rng, 6, 15);
        const vals = [mean - 3, mean - 1, mean, mean + 1, mean + 3];
        items.push({
          promptAr: `أوجد المتوسط الحسابي للقيم: ${vals.join('، ')}:`,
          promptEn: `Find the mean (average) of the values: ${vals.join(', ')}:`,
          formula: `(${vals.join(' + ')}) / ${vals.length}`,
          ansStr: String(mean),
          distractors: [String(mean + 2), String(mean - 2), String(vals[0])],
          stepsAr: [
            `المتوسط الحسابي = مجموع القيم ÷ عددها.`,
            `المجموع = ${mean * 5}، وعدد القيم = 5.`,
            `المتوسط = ${mean * 5} ÷ 5 = ${mean}.`,
          ],
          stepsEn: [
            `Mean = Sum of values ÷ Count.`,
            `Sum = ${mean * 5}, Count = 5.`,
            `Mean = ${mean * 5} ÷ 5 = ${mean}.`,
          ],
        });
      }

      if (tag === 'challenge' && i === count - 1 && items[items.length - 1]) {
        items[items.length - 1].promptAr = `🌟 تحدي المتفوقين: ${items[items.length - 1].promptAr}`;
        items[items.length - 1].promptEn = `🌟 Challenge Problem: ${items[items.length - 1].promptEn}`;
      }
    }
    return items;
  };

  // Hook & Warm-up Story tailored by topic family
  const hookStories: Record<
    TopicFamily,
    {
      badgeAr: string;
      badgeEn: string;
      titleAr: string;
      titleEn: string;
      bodyAr: string;
      bodyEn: string;
      promptAr: string;
      promptEn: string;
    }
  > = {
    counting_bonds: {
      badgeAr: 'لغز الاستكشاف السريع',
      badgeEn: 'Warm-up Discovery Puzzle',
      titleAr: 'سلة الفاكهة الذكية',
      titleEn: 'The Smart Fruit Basket',
      bodyAr: `في رحلة مدرسية بمدينة ${cMeta.cityAr}، جهزنا علبة تتسع لـ 10 ثمرات، وضعنا فيها 6 تفاحات. كم ثمرة نحتاج لإكمال العلبة قبل البدء؟`,
      bodyEn: `On a school trip in ${cMeta.cityEn}, a 10-slot box has 6 apples inside. How many more fit before we close the box?`,
      promptAr: 'جرب العد ذهنياً قبل أن نكشف قاعدة الدرس!',
      promptEn: 'Predict mentally before uncovering the lesson rule!',
    },
    place_value: {
      badgeAr: 'موقف حياتي واقعي',
      badgeEn: 'Real-World Hook',
      titleAr: 'لوحة عداد الزوار في المعرض',
      titleEn: 'Exhibition Visitor Counter',
      bodyAr: `وصل عداد الزوار إلى 35,420 زائراً! لماذا تختلف قيمة الرقم 5 عن قيمة الرقم 3 رغم أنهما في نفس العدد؟`,
      bodyEn: `The visitor board reads 35,420! Why does digit 5 carry a totally different value than digit 3 in the same number?`,
      promptAr: 'كل خطوة لليسار تضرب القيمة في 10!',
      promptEn: 'Each step left multiplies place value by 10!',
    },
    add_sub: {
      badgeAr: 'تحدي البداية',
      badgeEn: 'Opening Challenge',
      titleAr: 'نقاط فريق المدرسة',
      titleEn: 'School Team Scoreboard',
      bodyAr: `سجل الفريق 38 نقطة في الشوط الأول، وأضاف 27 نقطة في الشوط الثاني. كيف نحسب المجموع بسرعة دون أخطاء في الآحاد والعشرات؟`,
      bodyEn: `A team scored 38 points in half 1 and 27 in half 2. How do we combine tens and ones smoothly without losing any regrouping?`,
      promptAr: 'تذكّر: كل 10 آحاد تتحول إلى 1 عشرة!',
      promptEn: 'Remember: 10 ones bundle into 1 ten!',
    },
    mult_div: {
      badgeAr: 'موقف حياتي',
      badgeEn: 'Real-World Context',
      titleAr: 'حديقة الصفوف المتساوية',
      titleEn: 'The Array Garden',
      bodyAr: `زار طلاب الصف حديقة مزروعة في 6 صفوف، في كل صف 14 شتلة. هل نجمع 14 ست مرات أم نبتكر طريقة أسرع؟`,
      bodyEn: `A garden has 6 rows with 14 plants each. Should we add 14 six times, or split 14 into 10 + 4 to multiply in seconds?`,
      promptAr: 'اكتشف قوة التقسيم ونموذج المساحة!',
      promptEn: 'Discover the power of splitting & area models!',
    },
    factors_primes: {
      badgeAr: 'لغز التوزيع',
      badgeEn: 'Grouping Puzzle',
      titleAr: 'تجهيز حقائب المسابقة',
      titleEn: 'Packing Contest Kits',
      bodyAr: `لدينا 24 قلماً و 36 دفتراً نريد توزيعها على أكبر عدد من الحقائب المتطابقة دون باقٍ. ما أكبر عدد ممكن من الحقائب؟`,
      bodyEn: `We have 24 pens and 36 notebooks to pack into the greatest number of identical kits with zero leftovers. How many kits?`,
      promptAr: 'هذا اللغز هو جوهر القاسم والمضاعف المشترك!',
      promptEn: 'This puzzle unlocks GCF & LCM!',
    },
    fractions_decimals: {
      badgeAr: 'قصة البداية',
      badgeEn: 'Real-Life Story',
      titleAr: 'تقاسم البيتزا بالتساوي',
      titleEn: 'Fair Pizza Sharing',
      bodyAr: `أكل كريم 1/2 فطيرة، وأكلت سلمى 1/4 فطيرة مماثلة. هل مجموع ما أكلاه يساوي 2/6 أم 3/4؟ ولماذا؟`,
      bodyEn: `Karim ate 1/2 a pizza and Salma ate 1/4 of an identical pizza. Is the total 2/6 or 3/4? Why must slices match in size first?`,
      promptAr: 'المقام يحدد حجم القطعة — فلا نجمع قبل توحيد الحجم!',
      promptEn: 'Denominators set slice size — match sizes before adding!',
    },
    ratios_percent: {
      badgeAr: 'موقف من الحياة',
      badgeEn: 'Real-World Hook',
      titleAr: 'عرض التخفيض في المكتبة',
      titleEn: 'Bookstore Discount Sign',
      bodyAr: `كتاب سعره 120 ${cMeta.currencyAr} وعليه خصم 25%. كيف نعرف مقدار التوفير والسعر بعد الخصم في ثوانٍ؟`,
      bodyEn: `A ${cMeta.currencyEn} 120 book has a 25% discount tag. How do we find the savings and final price in seconds?`,
      promptAr: 'النسبة المئوية هي نسبة مقامها 100!',
      promptEn: 'Percent literally means per 100!',
    },
    sets_venn: {
      badgeAr: 'لغز التصنيف',
      badgeEn: 'Sorting Puzzle',
      titleAr: 'أندية النشاط المدرسي',
      titleEn: 'School Activity Clubs',
      bodyAr: `في الفصل طلاب يحبون البرمجة وطلاب يحبون الشطرنج، وبعضهم يشارك في الناديين معاً! كيف نعدهم دون تكرار المشتركين مرتين؟`,
      bodyEn: `Some students join Coding, some join Chess, and several join BOTH! How do we avoid counting overlapping students twice?`,
      promptAr: 'دائرتا فن تكشفان التقاطع والاتحاد فوراً!',
      promptEn: 'Venn circles reveal overlap & union immediately!',
    },
    signed_rationals: {
      badgeAr: 'تجربة واقعية',
      badgeEn: 'Real-World Hook',
      titleAr: 'مصعد البرج والطقس البارد',
      titleEn: 'Tower Elevator & Thermometer',
      bodyAr: `نزل المصعد 3 طوابق تحت الأرض (-3) ثم صعد 7 طوابق للأعلى! عند أي طابق يتوقف المصعد الآن؟`,
      bodyEn: `An elevator starts 3 floors below ground (-3) and rises 7 floors! Which floor does it reach?`,
      promptAr: 'خط الأعداد الموجه يشرح الإشارات ببساطة!',
      promptEn: 'The directed number line makes signs intuitive!',
    },
    algebra_equations: {
      badgeAr: 'لغز الميزان',
      badgeEn: 'Balance Scale Mystery',
      titleAr: 'الصندوق السري المتوازن',
      titleEn: 'The Balanced Mystery Box',
      bodyAr: `على الكفة اليمنى صندوقان متطابقان (2x) وكتلة 4 كجم، وعلى الكفة اليسرى 14 كجم والميزان متزن تماماً! ما كتلة الصندوق الواحد؟`,
      bodyEn: `Two identical mystery boxes (2x) plus 4 kg balance 14 kg on the other pan! How heavy is one box?`,
      promptAr: 'ما نفعله بكفة يجب أن نفعله بالكفة الأخرى ليظل الميزان متزناً!',
      promptEn: 'Whatever we do to one side, do to the other to preserve balance!',
    },
    factoring_quadratics: {
      badgeAr: 'تحدي هندسي جبري',
      badgeEn: 'Algebraic Area Puzzle',
      titleAr: 'أبعاد اللوحة المستطيلة',
      titleEn: 'Dimensions of a Rectangular Frame',
      bodyAr: `مساحة لوحة مستطيلة تساوي x² + 5x + 6 وحدة مربعة. ما طولا ضلعيها بدلالة x؟`,
      bodyEn: `A rectangular canvas has area x² + 5x + 6 square units. What binomial expressions represent its length and width?`,
      promptAr: 'التحليل يعيد المساحة إلى حاصل ضرب بعدين!',
      promptEn: 'Factoring reverses expansion back into length × width!',
    },
    coord_linear_trig: {
      badgeAr: 'خريطة الكنز والانحدار',
      badgeEn: 'Map & Slope Challenge',
      titleAr: 'أقصر طريق أم طريق مائل؟',
      titleEn: 'Slope & Direct Distance',
      bodyAr: `طائرة مسيرة تتحرك شرقاً 6 أمتار ثم شمالاً 8 أمتار. كم تبعد مباشرة عن نقطة البداية، وما ميل مسارها؟`,
      bodyEn: `A drone flies 6 m east then 8 m north. How far is it straight-line from start, and what is the slope of its path?`,
      promptAr: 'الإحداثيات وفيثاغورس والمثلث القائم تجيب بدقة!',
      promptEn: 'Coordinates, Pythagoras, and right triangles solve it fast!',
    },
    geometry_angles_area: {
      badgeAr: 'استكشاف هندسي',
      badgeEn: 'Geometry Discovery',
      titleAr: 'تصميم ملعب المدرسة',
      titleEn: 'Designing the School Court',
      bodyAr: `نحتاج لسياج حول الملعب وعشب لتغطية أرضيته. هل السياج يقيس المحيط أم المساحة؟ ولماذا تتشابه زوايا المثلثات؟`,
      bodyEn: `We need fencing around the court and turf to cover inside it. Which measures perimeter and which measures area?`,
      promptAr: 'المحيط يلتف حول الحدود، والمساحة تملأ الداخل!',
      promptEn: 'Perimeter wraps the boundary; area tiles the interior!',
    },
    measurement_clock_money: {
      badgeAr: 'موقف يومي',
      badgeEn: 'Daily Life Hook',
      titleAr: 'رحلة السوق والوقت',
      titleEn: 'Market & Schedule Puzzle',
      bodyAr: `بدأت الحصة الساعة 8:15 واستمرت 45 دقيقة، ثم ذهبنا للمتجر بـ 50 ${cMeta.currencyAr}. كيف نضبط الوقت والنقود والقياسات بدقة؟`,
      bodyEn: `Class started at 8:15 for 45 minutes, followed by a ${cMeta.currencyEn} 50 shopping task. How do we track units accurately?`,
      promptAr: 'توحيد الوحدات هو سر القياس الصحيح!',
      promptEn: 'Matching units is the secret to accurate measurement!',
    },
    stats_prob: {
      badgeAr: 'قراءة البيانات',
      badgeEn: 'Data Detective Hook',
      titleAr: 'تحليل نتائج الفصل',
      titleEn: 'Class Results Detective',
      bodyAr: `حصل 5 طلاب على الدرجات (12، 14، 15، 14، 20). ما القيمة التي تمثل المركز، وما احتمال اختيار طالب درجته فوق 14 عشوائياً؟`,
      bodyEn: `Five students scored (12, 14, 15, 14, 20). Which value best summarizes the center, and what is the chance of picking > 14?`,
      promptAr: 'الأرقام تروي قصة — والتمثيل البياني يكشفها!',
      promptEn: 'Data tells a story — charts & averages reveal it!',
    },
  };

  const hookMeta = hookStories[family];
  const [hookQ] = buildTopicProblems(hookRng, 1, 'hook');
  const exRaw = buildTopicProblems(exRng, 3, 'example');
  const prRaw = buildTopicProblems(prRng, 5, 'exercise');
  const exitRaw = buildTopicProblems(mulberry32(baseHash ^ (seeds.exercise * 997 + 17)), 3, 'exit');
  const hwRaw = buildTopicProblems(hwRng, 8, 'homework');

  const priorQuestion: PathwayChoiceQuestion = {
    id: `hook-q-${ctx.id}-${seeds.hook}`,
    promptAr: hookQ.promptAr,
    promptEn: hookQ.promptEn,
    formula: hookQ.formula,
    options: makeStringChoices(hookQ.ansStr, hookQ.distractors, hookRng),
    correctId: hookQ.ansStr,
    stepsAr: hookQ.stepsAr,
    stepsEn: hookQ.stepsEn,
  };

  // Golden Rule + Visual Explanation Card tailored to the exact lesson & topic family
  const ruleMap: Record<
    TopicFamily,
    {
      ruleTitleAr: string;
      ruleTitleEn: string;
      formula: string;
      noteAr: string;
      noteEn: string;
      stepsAr: Array<{ heading: string; detail: string; formula?: string }>;
      stepsEn: Array<{ heading: string; detail: string; formula?: string }>;
    }
  > = {
    counting_bonds: {
      ruleTitleAr: 'قاعدة الكل والأجزاء',
      ruleTitleEn: 'Part-Part-Whole Rule',
      formula: 'Part 1 + Part 2 = Whole',
      noteAr: 'يمكننا تكوين نفس العدد بطرق متعددة باستخدام إطار العشرة أو خط الأعداد.',
      noteEn: 'Any whole number can be split into complementary pairs on a ten-frame or number line.',
      stepsAr: [
        { heading: '١. حدّد الكل', detail: 'انظر إلى العدد الكلي المطلوب تكوينه (مثل 10 أو 20).' },
        { heading: '٢. عُدّ الجزء المعلوم', detail: 'ضع القطع المعلومة في الإطار ولاحظ الفراغات المتبقية.' },
        { heading: '٣. استنتج الجزء الناقص', detail: 'الفراغات المتبقية تساوي: الكل − الجزء المعلوم.', formula: '10 - a = b' },
      ],
      stepsEn: [
        { heading: '1. Identify the Whole', detail: 'Check the target total (e.g., 10 or 20).' },
        { heading: '2. Count the Known Part', detail: 'Fill the known counters inside the frame and spot empty cells.' },
        { heading: '3. Find the Missing Part', detail: 'Subtract the known part from the whole.', formula: '10 - a = b' },
      ],
    },
    place_value: {
      ruleTitleAr: 'قاعدة القيمة المكانية (×10)',
      ruleTitleEn: 'Base-10 Place Value Rule (×10)',
      formula: 'Digit Value = Digit × 10^n',
      noteAr: 'كل منزلة تساوي 10 أضعاف المنزلة التي على يمينها مباشرة.',
      noteEn: 'Every place value is 10 times greater than the place immediately to its right.',
      stepsAr: [
        { heading: '١. قسّم العدد كل 3 أرقام', detail: 'ابدأ من اليمين: الوحدات، الألوف، الملايين، المليارات.' },
        { heading: '٢. حدّد اسم المنزلة', detail: 'اقرأ اسم الدورة وموقع الرقم (آحاد، عشرات، مئات).' },
        { heading: '٣. اكتب الصيغة الممتدة', detail: 'أضف أصفاراً بعدد المنازل الواقعة على يمين الرقم.', formula: '3,450 = 3000 + 400 + 50' },
      ],
      stepsEn: [
        { heading: '1. Group Digits in Threes', detail: 'From right to left: Ones, Thousands, Millions, Billions.' },
        { heading: '2. Name the Place', detail: 'Identify whether the digit sits in ones, tens, or hundreds of that period.' },
        { heading: '3. Expand Value', detail: 'Multiply the digit by its power of ten.', formula: '3,450 = 3000 + 400 + 50' },
      ],
    },
    add_sub: {
      ruleTitleAr: 'قاعدة المحاذاة وإعادة التجميع',
      ruleTitleEn: 'Alignment & Regrouping Rule',
      formula: '10 Ones = 1 Ten · 10 Tens = 1 Hundred',
      noteAr: 'نبدأ دائماً من منزلة الآحاد يميناً، ونُعيد التجميع عند الوصول إلى 10 أو عند عدم كفاية المطروح منه.',
      noteEn: 'Always start from the ones column on the right and regroup in groups of 10.',
      stepsAr: [
        { heading: '١. رتّب المنازل عمودياً', detail: 'الآحاد تحت الآحاد والعشرات تحت العشرات بدقة.' },
        { heading: '٢. ابدأ من اليمين (الآحاد)', detail: 'اجمع أو اطرح الآحاد أولاً.' },
        { heading: '٣. أعد التجميع عند الحاجة', detail: 'رحّل العشرة في الجمع، أو استلف عشرة بـ 10 آحاد في الطرح.' },
      ],
      stepsEn: [
        { heading: '1. Align Columns', detail: 'Line up ones, tens, and hundreds vertically.' },
        { heading: '2. Start at the Ones', detail: 'Always compute from right to left.' },
        { heading: '3. Regroup Cleanly', detail: 'Carry 1 ten when summing >= 10, or borrow 1 ten = 10 ones when needed.' },
      ],
    },
    mult_div: {
      ruleTitleAr: 'الربط بين الضرب والقسمة والتوزيع',
      ruleTitleEn: 'Distributive Area & Division Rule',
      formula: 'a × (b + c) = (a × b) + (a × c)',
      noteAr: 'في القسمة المطولة نطبق الدورة الرباعية: اقسم ← اضرب ← اطرح ← أنزل الرقم التالي.',
      noteEn: 'In long division repeat: Divide -> Multiply -> Subtract -> Bring Down.',
      stepsAr: [
        { heading: '١. حلّل العدد لصيغة ممتدة', detail: 'فكّك الأعداد الكبيرة إلى عشرات وآحاد داخل نموذج المساحة.' },
        { heading: '٢. احسب النواتج الجزئية', detail: 'اضرب كل جزء على حدة ثم اجمع كل المساحات.' },
        { heading: '٣. تحقق بالعملية العكسية', detail: 'المقسوم = (المقسوم عليه × الناتج) + الباقي.', formula: 'Dividend = Divisor × Quotient + R' },
      ],
      stepsEn: [
        { heading: '1. Decompose Factors', detail: 'Split multi-digit numbers into tens and ones.' },
        { heading: '2. Multiply & Sum Parts', detail: 'Compute each box of the area model and add them.' },
        { heading: '3. Check with Inverse Operation', detail: 'Verify division with multiplication plus remainder.', formula: 'Dividend = Divisor × Quotient + R' },
      ],
    },
    factors_primes: {
      ruleTitleAr: 'قاعدة شجرة العوامل الأولية',
      ruleTitleEn: 'Prime Factorization Rule',
      formula: 'GCF(a,b) × LCM(a,b) = a × b',
      noteAr: 'العدد الأولي له عاملان فقط (1 ونفسه)، وأصغر عدد أولي هو 2.',
      noteEn: 'A prime number has exactly two factors (1 and itself); 2 is the smallest prime.',
      stepsAr: [
        { heading: '١. حلّل كل عدد إلى عوامل أولية', detail: 'استخدم شجرة العوامل حتى تصل لأعداد أولية فقط.' },
        { heading: '٢. لإيجاد ع.م.أ (GCF)', detail: 'خذ حاصل ضرب العوامل الأولية المشتركة فقط.' },
        { heading: '٣. لإيجاد م.م.أ (LCM)', detail: 'خذ كل العوامل المشتركة وغير المشتركة بأكبر أس.' },
      ],
      stepsEn: [
        { heading: '1. Build Factor Trees', detail: 'Break each number down into prime factors.' },
        { heading: '2. Find GCF', detail: 'Multiply only the overlapping prime factors.' },
        { heading: '3. Find LCM', detail: 'Multiply the highest power of every prime factor appearing.' },
      ],
    },
    fractions_decimals: {
      ruleTitleAr: 'قاعدة الكسور المكافئة وتوحيد المقامات',
      ruleTitleEn: 'Common Denominator & Decimal Alignment',
      formula: 'a/b + c/d = (a·d + b·c) / (b·d)',
      noteAr: 'في جمع وطرح الكسور الاعتيادية نوحّد المقامات؛ وفي الأعداد العشرية نساوي الخانات بالأصفار.',
      noteEn: 'Match denominators before +/- fractions; align decimal points before +/- decimals.',
      stepsAr: [
        { heading: '١. وحّد المقامات أو الخانات', detail: 'أوجد المقام المشترك للكسور أو ضع أصفاراً لمساواة المنازل العشرية.' },
        { heading: '٢. نفّذ العملية على البسط', detail: 'اجمع أو اطرح البسطين مع إبقاء المقام الموحد ثابتاً.' },
        { heading: '٣. بسّط لأبسط صورة', detail: 'اقسم البسط والمقام على ع.م.أ.', formula: '(n ÷ g) / (d ÷ g)' },
      ],
      stepsEn: [
        { heading: '1. Match Size / Places', detail: 'Find a common denominator or align decimal points with trailing zeros.' },
        { heading: '2. Operate on Numerators', detail: 'Add or subtract numerators while keeping the common denominator fixed.' },
        { heading: '3. Simplify Completely', detail: 'Divide numerator and denominator by their GCF.', formula: '(n ÷ g) / (d ÷ g)' },
      ],
    },
    ratios_percent: {
      ruleTitleAr: 'قانون التناسب والنسبة المئوية',
      ruleTitleEn: 'Proportion & Percentage Law',
      formula: 'a/b = c/d  <=>  a·d = b·c',
      noteAr: 'في التناسب: حاصل ضرب الطرفين يساوي حاصل ضرب الوسطين، وثابت التناسب k = y/x.',
      noteEn: 'Cross products are always equal in a proportion, and k = y/x is constant.',
      stepsAr: [
        { heading: '١. نظّم الكميات في نسبة', detail: 'تأكد من تطابق ترتيب الوحدات في البسط والمقام.' },
        { heading: '٢. طبّق الضرب التبادلي', detail: 'اضرب الطرفين وساوِهما بحاصل ضرب الوسطين.' },
        { heading: '٣. اقسم لإيجاد المجهول أو النسبة', detail: 'استخرج قيمة س أو مقدار النسبة المئوية.', formula: 'Part = (% / 100) × Whole' },
      ],
      stepsEn: [
        { heading: '1. Set Up Matching Units', detail: 'Keep corresponding units in numerators and denominators.' },
        { heading: '2. Cross-Multiply', detail: 'Multiply diagonally across the equals sign.' },
        { heading: '3. Solve for Unknown', detail: 'Divide to isolate the variable or calculate percent.', formula: 'Part = (% / 100) × Whole' },
      ],
    },
    sets_venn: {
      ruleTitleAr: 'قوانين العمليات على المجموعات',
      ruleTitleEn: 'Set Operations Laws',
      formula: 'n(A ∪ B) = n(A) + n(B) - n(A ∩ B)',
      noteAr: 'المجموعة تضم عناصر غير مكررة، والترتيب داخلها لا يغير قيمتها.',
      noteEn: 'Sets contain distinct elements; element order inside braces does not change the set.',
      stepsAr: [
        { heading: '١. التقاطع (∩)', detail: 'العناصر المشتركة الموجودة في المجموعتين معاً.' },
        { heading: '٢. الاتحاد (∪)', detail: 'جميع عناصر المجموعتين دون تكرار أي عنصر.' },
        { heading: '٣. الفرق (−) والمكملة', detail: 'عناصر س غير الموجودة في ص؛ والمكملة هي ما ينقص س لتبلغ الشاملة.' },
      ],
      stepsEn: [
        { heading: '1. Intersection (∩)', detail: 'Elements shared by both sets.' },
        { heading: '2. Union (∪)', detail: 'All elements in either set with duplicates removed.' },
        { heading: '3. Difference (−) & Complement', detail: 'Elements in A only; Complement is elements in Universal set outside A.' },
      ],
    },
    signed_rationals: {
      ruleTitleAr: 'قواعد الإشارات للأعداد الصحيحة والنسبية',
      ruleTitleEn: 'Signed Number Rules',
      formula: '(+)×(+) = +  |  (-)×(-) = +  |  (+)×(-) = -',
      noteAr: 'القيمة المطلقة |a| تقيس المسافة عن الصفر وتكون موجبة أو صفراً دائماً.',
      noteEn: 'Absolute value |a| measures distance from zero and is never negative.',
      stepsAr: [
        { heading: '١. في الجمع بالإشارات', detail: 'تشابه الإشارة -> نجمع ونحتفظ بالإشارة؛ اختلافها -> نطرح ونأخذ إشارة الأكبر مطلقاً.' },
        { heading: '٢. تحويل الطرح إلى جمع', detail: 'اطرح العدد = أضف معكوسه الجمعي.', formula: 'a - b = a + (-b)' },
        { heading: '٣. في الضرب والقسمة', detail: 'الإشارتان المتشابهتان تعطي (+) والمختلفتان تعطي (-).' },
      ],
      stepsEn: [
        { heading: '1. Adding Signed Numbers', detail: 'Same signs -> add & keep sign; opposite signs -> subtract & keep larger magnitude sign.' },
        { heading: '2. Subtract via Additive Inverse', detail: 'Add the opposite.', formula: 'a - b = a + (-b)' },
        { heading: '3. Multiply & Divide', detail: 'Like signs yield positive (+); unlike signs yield negative (-).' },
      ],
    },
    algebra_equations: {
      ruleTitleAr: 'قاعدة العمليات العكسية لحل المعادلات والمتباينات',
      ruleTitleEn: 'Inverse Operations Balance Law',
      formula: 'ax + b = c  =>  x = (c - b) / a',
      noteAr: 'انتبه: عند ضرب أو قسمة المتباينة على عدد سالب تُعكس علامة التباين فوراً!',
      noteEn: 'Alert: Multiplying or dividing an inequality by a negative number flips the inequality sign!',
      stepsAr: [
        { heading: '١. بسّط كل طرف', detail: 'وزّع الأقواس واجمع الحدود الجبرية المتشابهة.' },
        { heading: '٢. افصل المتغيرات عن الأعداد', detail: 'انقل الثابت بالعملية العكسية (الجمع <-> الطرح).' },
        { heading: '٣. اقسم على المعامل وتحقق', detail: 'اقسم على معامل س وعوّض بالحل في المعادلة الأصلية.' },
      ],
      stepsEn: [
        { heading: '1. Simplify Each Side', detail: 'Distribute parentheses and combine like terms.' },
        { heading: '2. Isolate Variable Term', detail: 'Undo addition/subtraction using inverse operations.' },
        { heading: '3. Divide & Verify', detail: 'Divide by coefficient and plug solution back in to check.' },
      ],
    },
    factoring_quadratics: {
      ruleTitleAr: 'قوانين تحليل كثيرات الحدود',
      ruleTitleEn: 'Polynomial Factoring Formulas',
      formula: 'a^2 - b^2 = (a - b)(a + b)',
      noteAr: 'ابدأ دائماً بإخراج العامل المشترك الأكبر قبل أي نوع تحليل آخر.',
      noteEn: 'Always check for a Greatest Common Factor (GCF) first before factoring binomials or trinomials.',
      stepsAr: [
        { heading: '١. أخرج العامل المشترك (إن وُجد)', detail: 'ابحث عن أكبر عامل عددي ومتغير مشترك بين كل الحدود.' },
        { heading: '٢. حدّد نوع المقدار', detail: 'فرق بين مربعين أم مقدار ثلاثي x² + bx + c.' },
        { heading: '٣. ابحث عن عددين للحد الأوسط', detail: 'حاصل ضربهما = الحد المطلق c ومجموعهما = معامل س (b).' },
      ],
      stepsEn: [
        { heading: '1. Factor Out GCF First', detail: 'Extract the greatest common factor across all terms.' },
        { heading: '2. Identify Structure', detail: 'Difference of squares or quadratic trinomial x² + bx + c.' },
        { heading: '3. Match Sum & Product', detail: 'Find two numbers that multiply to c and add to b.' },
      ],
    },
    coord_linear_trig: {
      ruleTitleAr: 'قوانين الميل وفيثاغورس والنسب المثلثية',
      ruleTitleEn: 'Slope, Pythagoras & Trig Laws',
      formula: 'y = mx + b  |  a^2 + b^2 = c^2',
      noteAr: 'النسب المثلثية للزاوية الحادة: sin = مقابل/وتر، cos = مجاور/وتر، tan = مقابل/مجاور.',
      noteEn: 'Right-triangle ratios (SOH-CAH-TOA): sin = Opp/Hyp, cos = Adj/Hyp, tan = Opp/Adj.',
      stepsAr: [
        { heading: '١. حدّد النقاط أو أضلاع المثلث', detail: 'عيّن (x₁, y₁) و (x₂, y₂) أو حدّد الوتر والمقابل والمجاور.' },
        { heading: '٢. عوّض في القانون المناسب', detail: 'قانون الميل m أو معادلة فيثاغورس أو النسبة المثلثية.' },
        { heading: '٣. بسّط وفسّر النتيجة', detail: 'تحقق من الإشارة الموجبة/السايبة للميل أو معقولية الطول.' },
      ],
      stepsEn: [
        { heading: '1. Label Points or Triangle Sides', detail: 'Identify coordinates or Opp / Adj / Hyp relative to the angle.' },
        { heading: '2. Substitute Into Formula', detail: 'Use slope, Pythagorean theorem, or trig ratio.' },
        { heading: '3. Simplify & Check', detail: 'Confirm sign of slope or reasonableness of hypotenuse/ratio.' },
      ],
    },
    geometry_angles_area: {
      ruleTitleAr: 'قوانين الزوايا والمحيط والمساحة',
      ruleTitleEn: 'Angle, Perimeter & Area Rules',
      formula: 'Triangle = 180°  |  Area(rect) = l × w',
      noteAr: 'مجموع زوايا المثلث 180°، والشكل الرباعي 360°، والمتجاورتان على مستقيم 180°.',
      noteEn: 'Triangle angles sum to 180°, quadrilaterals to 360°, and linear pairs to 180°.',
      stepsAr: [
        { heading: '١. صنّف الشكل أو العلاقة الهندسية', detail: 'مثلث، متوازي أضلاع، توازي، أم زوايا متقابلة بالرأس.' },
        { heading: '٢. اختر الصيغة الهندسية الصحيحة', detail: 'ميّز بين المحيط (جمع الأضلاع) والمساحة (الضرب بالوحدات المربعة).' },
        { heading: '٣. عوّض بالأبعاد واكتب الوحدة', detail: 'سم للمحيط، سم² للمساحة، سم³ للحجم، ودرجة (°) للزاوية.' },
      ],
      stepsEn: [
        { heading: '1. Classify the Shape / Angle Pair', detail: 'Identify triangle, polygon, parallel lines, or solid.' },
        { heading: '2. Select the Matching Formula', detail: 'Distinguish linear perimeter from square-unit area or cubic volume.' },
        { heading: '3. Compute & Attach Units', detail: 'Label cm, cm², cm³, or degrees (°) clearly.' },
      ],
    },
    measurement_clock_money: {
      ruleTitleAr: 'قوانين التحويل المتري والزمن والنقود',
      ruleTitleEn: 'Metric Conversion, Time & Money Rules',
      formula: '1 m = 100 cm · 1 kg = 1000 g · 1 L = 1000 mL · 1 h = 60 min',
      noteAr: 'عند التحويل من وحدة كبيرة إلى صغيرة نضرب، ومن صغيرة إلى كبيرة نقسم.',
      noteEn: 'Big unit -> Small unit: Multiply. Small unit -> Big unit: Divide.',
      stepsAr: [
        { heading: '١. حدّد الوحدتين المعطاة والمطلوبة', detail: 'هل نحول لطول أم كتلة أم سعة أم وقت أم نقود؟' },
        { heading: '٢. حدّد معامل التحويل', detail: '100 للسنتيمتر، 1000 للكيلو/اللتر، و 60 للدقائق.' },
        { heading: '٣. نفّذ العملية وتحقق', detail: 'تحقق أن العدد يصبح أكبر عند النزول لوحدة أصغر.' },
      ],
      stepsEn: [
        { heading: '1. Identify Given & Target Units', detail: 'Check whether length, mass, capacity, time, or currency.' },
        { heading: '2. Pick Conversion Factor', detail: '×/÷ by 100 (cm), 1000 (kg/L/km), or 60 (min/sec).' },
        { heading: '3. Compute & Sanity Check', detail: 'Smaller units always yield larger numerical counts.' },
      ],
    },
    stats_prob: {
      ruleTitleAr: 'قوانين الإحصاء والاحتمالات',
      ruleTitleEn: 'Statistics & Probability Laws',
      formula: 'Mean = Sum / n  |  P(E) = Favorable / Total',
      noteAr: 'الاحتمال يقع دائماً بين 0 (مستحيل) و 1 (مؤكد) أو من 0% إلى 100%.',
      noteEn: 'Probability always lies between 0 (impossible) and 1 (certain), or 0% to 100%.',
      stepsAr: [
        { heading: '١. رتّب البيانات تصاعدياً', detail: 'الترتيب ضروري لإيجاد الوسيط والمدى والربيعيات بدقة.' },
        { heading: '٢. احسب مقياس النزعة المطلوب', detail: 'المتوسط = المجموع ÷ العدد، المنوال = الأكثر تكراراً.' },
        { heading: '٣. في الاحتمال', detail: 'اقسم عدد النواتج المطلوبة على إجمالي فضاء العينة.', formula: '0 <= P(E) <= 1' },
      ],
      stepsEn: [
        { heading: '1. Order Data First', detail: 'Sorting from least to greatest reveals median, range, and quartiles.' },
        { heading: '2. Compute Center Measure', detail: 'Mean = Sum ÷ n; Mode = most frequent value.' },
        { heading: '3. Compute Probability', detail: 'Divide favorable outcomes by total sample space.', formula: '0 <= P(E) <= 1' },
      ],
    },
  };

  const rule = ruleMap[family];

  const examples: SolvedExampleItem[] = exRaw.map((ex, idx) => {
    const level: 'easy' | 'medium' | 'advanced' = idx === 0 ? 'easy' : idx === 1 ? 'medium' : 'advanced';
    return {
      id: `ex-${ctx.id}-${seeds.example}-${idx}`,
      level,
      levelLabelAr: idx === 0 ? 'سهل · مباشر' : idx === 1 ? 'متوسط · كتاب مدرسي' : 'فكرة عليا · امتحانات',
      levelLabelEn: idx === 0 ? 'Level 1 · Direct' : idx === 1 ? 'Level 2 · Textbook' : 'Level 3 · High-Order',
      sourceTagAr: cMeta.countryTagAr,
      sourceTagEn: cMeta.countryTagEn,
      problemAr: ex.promptAr,
      problemEn: ex.promptEn,
      formula: ex.formula,
      stepsAr: ex.stepsAr,
      stepsEn: ex.stepsEn,
      finalAnswerAr: ex.ansStr,
      finalAnswerEn: ex.ansStr,
    };
  });

  const trapsByFamily: Record<TopicFamily, CommonTrapItem[]> = {
    counting_bonds: [
      {
        id: 't1',
        titleAr: 'العدّ المكرر أو تخطي الرقم الأول',
        titleEn: 'Counting the starting number as the first jump',
        wrongAr: 'البدء بالعد من 6 عند حساب 6 + 3: 6، 7، 8 = 8 ❌',
        wrongEn: 'Counting 6 as hop #1 in 6 + 3: 6, 7, 8 = 8 ❌',
        rightAr: 'ننطق 6 ثم نقفز 3 خطوات للأمام: 7، 8، 9 = 9 ✅',
        rightEn: 'Hold 6 and count 3 hops forward: 7, 8, 9 = 9 ✅',
        tipAr: 'ضع إصبعك على العدد الأول قبل أن تبدأ العد للأمام.',
        tipEn: 'Place your marker on the starting number before hopping.',
      },
      {
        id: 't2',
        titleAr: 'الخلط بين أزواج العشرة',
        titleEn: 'Confusing complementary pairs to 10',
        wrongAr: 'الاعتقاد أن 7 + 4 = 10 ❌',
        wrongEn: 'Thinking 7 + 4 = 10 ❌',
        rightAr: '7 + 3 = 10 (تذكر دائماً الخانات الفارغة في إطار العشرة) ✅',
        rightEn: '7 + 3 = 10 (count the empty cells in the 10-frame) ✅',
        tipAr: 'استخدم إطار العشرة للتحقق بصرياً.',
        tipEn: 'Check visually on the 10-frame!',
      },
    ],
    place_value: [
      {
        id: 't1',
        titleAr: 'الخلط بين القيمة والمنزلة (الخانة)',
        titleEn: 'Confusing Digit Value vs Place Name',
        wrongAr: 'كتابة "مئات الألوف" عند السؤال عن القيمة الرقمية ❌',
        wrongEn: 'Writing "hundred thousands" when asked for numerical value ❌',
        rightAr: 'المنزلة اسم (مئات الألوف)، بينما القيمة رقم بأصفار (400,000) ✅',
        rightEn: 'Place is a name; Value is the digit with zeros (400,000) ✅',
        tipAr: 'كلمة "قيمة" تعني رقماً، وكلمة "منزلة" تعني اسماً.',
        tipEn: '"Value" expects a number; "Place" expects a word.',
      },
      {
        id: 't2',
        titleAr: 'نسيان الأصفار الفاصلة في الصيغة القياسية',
        titleEn: 'Dropping zero placeholders',
        wrongAr: 'كتابة "ثلاثة ملايين وخمسين" هكذا: 350 ❌',
        wrongEn: 'Writing "three million and fifty" as 350 ❌',
        rightAr: 'حجز كل منزلة خالية بصفر: 3,000,050 ✅',
        rightEn: 'Fill empty places with zeros: 3,000,050 ✅',
        tipAr: 'قسّم العدد إلى دوائر من 3 خانات قبل الكتابة.',
        tipEn: 'Draw 3-digit period slots before filling digits.',
      },
    ],
    add_sub: [
      {
        id: 't1',
        titleAr: 'طرح الأصغر من الأكبر في العمود نفسه',
        titleEn: 'Subtracting top from bottom without borrowing',
        wrongAr: 'في 52 - 18 كتابة 8 - 2 = 6 في الآحاد ❌',
        wrongEn: 'In 52 - 18, computing 8 - 2 = 6 in the ones place ❌',
        rightAr: 'نستلف 1 عشرة فتصبح الآحاد 12 ثم 12 - 8 = 4 ✅',
        rightEn: 'Borrow 1 ten so ones become 12, then 12 - 8 = 4 ✅',
        tipAr: 'إذا كان الرقم العلوي أصغر من السفلي استلف فوراً!',
        tipEn: 'If top digit < bottom digit, regroup first!',
      },
      {
        id: 't2',
        titleAr: 'نسيان إضافة الواحد المُرحّل في الجمع',
        titleEn: 'Forgetting to add the carried 1',
        wrongAr: 'جمع 37 + 25 = 52 (نسيان ترحيل العشرة) ❌',
        wrongEn: '37 + 25 = 52 (forgetting the carried ten) ❌',
        rightAr: '7+5=12 (2 ونرحّل 1)، ثم 1+3+2=6 => 62 ✅',
        rightEn: '7+5=12 (write 2, carry 1), then 1+3+2=6 => 62 ✅',
        tipAr: 'اكتب الرقم المرحّل واضحاً أعلى العمود التالي.',
        tipEn: 'Write carried digits visibly above the next column.',
      },
    ],
    mult_div: [
      {
        id: 't1',
        titleAr: 'نسيان صفر العشرات في الضرب العمودي',
        titleEn: 'Forgetting the placeholder zero in 2-digit multiplication',
        wrongAr: 'ضرب العشرات دون وضع 0 في خانة الآحاد بالسطر الثاني ❌',
        wrongEn: 'Multiplying the tens digit without placing 0 in the ones spot ❌',
        rightAr: 'نضع 0 في السطر الثاني قبل الضرب في رقم العشرات ✅',
        rightEn: 'Always place a 0 placeholder on row 2 before multiplying by tens ✅',
        tipAr: 'تذكر أن رقم 2 في 24 قيمته 20 وليس 2!',
        tipEn: 'Remember the 2 in 24 represents 20, not 2!',
      },
      {
        id: 't2',
        titleAr: 'قبول باقٍ أكبر من المقسوم عليه',
        titleEn: 'Leaving a remainder larger than the divisor',
        wrongAr: '29 ÷ 4 = 6 والباقي 5 ❌',
        wrongEn: '29 ÷ 4 = 6 R 5 ❌',
        rightAr: 'يجب أن يكون الباقي دائماً أصغر من المقسوم عليه: 7 والباقي 1 ✅',
        rightEn: 'Remainder must always be < divisor: 7 R 1 ✅',
        tipAr: 'قارن الباقي بالمقسوم عليه بعد كل طرح.',
        tipEn: 'Always check Remainder < Divisor after subtracting.',
      },
    ],
    factors_primes: [
      {
        id: 't1',
        titleAr: 'اعتبار العدد 1 عدداً أولياً',
        titleEn: 'Counting 1 as a prime number',
        wrongAr: 'كتابة أن 1 أولي أو تحليل 6 = 1 × 2 × 3 ❌',
        wrongEn: 'Listing 1 as prime ❌',
        rightAr: 'العدد 1 ليس أولياً لأن له عاملاً واحداً فقط؛ وأصغر أولي هو 2 ✅',
        rightEn: '1 is neither prime nor composite; smallest prime is 2 ✅',
        tipAr: 'العدد الأولي يملك عاملين مختلفين بالضبط.',
        tipEn: 'A prime needs exactly two distinct factors.',
      },
    ],
    fractions_decimals: [
      {
        id: 't1',
        titleAr: 'جمع البسط مع البسط والمقام مع المقام!',
        titleEn: 'Adding denominators directly!',
        wrongAr: '1/2 + 1/3 = 2/5 ❌ (فخ شائع جداً!)',
        wrongEn: '1/2 + 1/3 = 2/5 ❌ (classic trap!)',
        rightAr: 'نوحد المقامات أولاً: 3/6 + 2/6 = 5/6 ✅',
        rightEn: 'Match denominators first: 3/6 + 2/6 = 5/6 ✅',
        tipAr: 'المقام لا يُجمع ولا يُطرح أبداً — وحّده أولاً!',
        tipEn: 'Never add denominators — find a common one first!',
      },
      {
        id: 't2',
        titleAr: 'مقارنة الأعداد العشرية بعدد الأرقام لا بالقيمة',
        titleEn: 'Thinking longer decimal = larger number',
        wrongAr: 'الظن أن 0.25 > 0.4 لأن 25 > 4 ❌',
        wrongEn: 'Thinking 0.25 > 0.4 because 25 > 4 ❌',
        rightAr: 'نساوي الخانات: 0.40 > 0.25 ✅',
        rightEn: 'Pad zeros to equal places: 0.40 > 0.25 ✅',
        tipAr: 'أضف صفراً على يمين العشري لتتساوى المنازل قبل المقارنة.',
        tipEn: 'Pad trailing zeros so decimal lengths match!',
      },
    ],
    ratios_percent: [
      {
        id: 't1',
        titleAr: 'عكس ترتيب حدي النسبة في التناسب',
        titleEn: 'Flipping ratio order across the equals sign',
        wrongAr: 'وضع (أقلام / سعر) = (سعر / أقلام) ❌',
        wrongEn: 'Setting (items / cost) = (cost / items) ❌',
        rightAr: 'حافظ على نفس الترتيب: (أقلام / سعر) = (أقلام / سعر) ✅',
        rightEn: 'Keep matching units aligned: (items / cost) = (items / cost) ✅',
        tipAr: 'اكتب اسم الوحدة بجوار البسط والمقام قبل الحل.',
        tipEn: 'Label numerator and denominator units before cross-multiplying.',
      },
    ],
    sets_venn: [
      {
        id: 't1',
        titleAr: 'الخلط بين رمزي التقاطع (∩) والاتحاد (∪)',
        titleEn: 'Mixing up Intersection (∩) and Union (∪)',
        wrongAr: 'أخذ كل العناصر عند علامة ∩ ❌',
        wrongEn: 'Taking all elements for ∩ ❌',
        rightAr: '∩ يشبه الجسر الصغير للعناصر المشتركة فقط، و ∪ مثل الوعاء الذي يجمع الكل ✅',
        rightEn: '∩ holds shared elements only; ∪ is the cup holding everything ✅',
        tipAr: '∪ = وعاء يجمع الكل، ∩ = تقاطع مشترك فقط.',
        tipEn: '∪ = Unite ALL; ∩ = Shared ONLY.',
      },
    ],
    signed_rationals: [
      {
        id: 't1',
        titleAr: 'تطبيق قاعدة (سالب × سالب = موجب) على الجمع!',
        titleEn: 'Applying (-)(-) = + to addition!',
        wrongAr: '(-4) + (-3) = +7 ❌',
        wrongEn: '(-4) + (-3) = +7 ❌',
        rightAr: 'في الجمع بإشارتين سالبتين نجمع وتبقى الإشارة سالبة: -7 ✅',
        rightEn: 'Adding two negatives stays negative: -4 + (-3) = -7 ✅',
        tipAr: 'خسارة 4 ثم خسارة 3 = خسارة 7 (-7)!',
        tipEn: 'Losing 4 plus losing 3 = losing 7 (-7)!',
      },
    ],
    algebra_equations: [
      {
        id: 't1',
        titleAr: 'نسيان قلب علامة المتباينة عند القسمة على سالب',
        titleEn: 'Forgetting to flip inequality when dividing by negative',
        wrongAr: '-2x < 10 => x < -5 ❌',
        wrongEn: '-2x < 10 => x < -5 ❌',
        rightAr: 'عند القسمة على -2 نعكس الإشارة: x > -5 ✅',
        rightEn: 'Dividing by -2 flips the sign: x > -5 ✅',
        tipAr: 'السالب يقلب اتجاه المتباينة دائماً عند الضرب أو القسمة.',
        tipEn: 'Dividing/multiplying by negative ALWAYS flips < to >.',
      },
      {
        id: 't2',
        titleAr: 'نسيان عكس الإشارة عند نقل الحد للطرف الآخر',
        titleEn: 'Forgetting sign flip when moving a term',
        wrongAr: 'x + 5 = 12 => x = 12 + 5 = 17 ❌',
        wrongEn: 'x + 5 = 12 => x = 12 + 5 = 17 ❌',
        rightAr: 'نطرح 5 من الطرفين: x = 12 - 5 = 7 ✅',
        rightEn: 'Subtract 5 from both sides: x = 12 - 5 = 7 ✅',
        tipAr: 'تحقق بتعويض القيمة في المعادلة الأصلية.',
        tipEn: 'Plug your answer back in to verify equality!',
      },
    ],
    factoring_quadratics: [
      {
        id: 't1',
        titleAr: 'نسيان الحد الأوسط في فك مربع مجموع حدين',
        titleEn: 'Forgetting the middle term 2ab in (x + a)²',
        wrongAr: '(x + 3)^2 = x^2 + 9 ❌',
        wrongEn: '(x + 3)^2 = x^2 + 9 ❌',
        rightAr: '(x + 3)^2 = x^2 + 6x + 9 ✅',
        rightEn: '(x + 3)^2 = x^2 + 6x + 9 ✅',
        tipAr: 'تذكر الحد الأوسط دائماً: 2 × الأول × الثاني.',
        tipEn: 'Never drop the middle term 2ab!',
      },
    ],
    coord_linear_trig: [
      {
        id: 't1',
        titleAr: 'قلب قانون الميل (وضع السينات في البسط)',
        titleEn: 'Inverting slope as Δx / Δy',
        wrongAr: 'm = (x2 - x1) / (y2 - y1) ❌',
        wrongEn: 'm = (x2 - x1) / (y2 - y1) ❌',
        rightAr: 'الميل دائماً فرق الصادات ÷ فرق السينات (Rise / Run) ✅',
        rightEn: 'Slope is always Rise / Run = Δy / Δx ✅',
        tipAr: 'تذكر: الصعود (y) فوق الجري (x).',
        tipEn: 'Rise (y) always sits on top of Run (x)!',
      },
    ],
    geometry_angles_area: [
      {
        id: 't1',
        titleAr: 'الخلط بين قانوني المحيط والمساحة',
        titleEn: 'Swapping Perimeter and Area formulas',
        wrongAr: 'الظن أن مساحة مستطيل 5×3 تساوي 2×(5+3) ❌',
        wrongEn: 'Using 2(l + w) to find Area ❌',
        rightAr: 'المساحة = الطول × العرض (سم²)، والمحيط = مجموع الأضلاع (سم) ✅',
        rightEn: 'Area = l × w (cm²); Perimeter = sum of all sides (cm) ✅',
        tipAr: 'المحيط له وحدة طول (سم)، والمساحة وحدتها مربعة (سم²).',
        tipEn: 'Perimeter uses cm; Area uses square units cm².',
      },
    ],
    measurement_clock_money: [
      {
        id: 't1',
        titleAr: 'التحويل بالعد العشري (100) في الساعات والدقائق!',
        titleEn: 'Using base-100 instead of base-60 for time!',
        wrongAr: 'حساب ساعة وربع = 1.25 ساعة = 125 دقيقة ❌',
        wrongEn: 'Thinking 1 hr 25 min = 125 min ❌',
        rightAr: 'الساعة = 60 دقيقة، إذن 1 ساعة و 25 دقيقة = 60 + 25 = 85 دقيقة ✅',
        rightEn: '1 hour = 60 minutes, so 1 hr 25 min = 60 + 25 = 85 min ✅',
        tipAr: 'انتبه: الساعة 60 دقيقة وليس 100!',
        tipEn: 'Time uses 60 minutes per hour, not 100!',
      },
    ],
    stats_prob: [
      {
        id: 't1',
        titleAr: 'استخراج الوسيط قبل ترتيب القيم!',
        titleEn: 'Picking the middle value before sorting!',
        wrongAr: 'في (9، 2، 7) اختيار 2 كوسيط فوراً ❌',
        wrongEn: 'Picking 2 as median of (9, 2, 7) without sorting ❌',
        rightAr: 'نرتب أولاً: (2، 7، 9) فيكون الوسيط = 7 ✅',
        rightEn: 'Sort first: (2, 7, 9) -> Median = 7 ✅',
        tipAr: 'لا تستخرج الوسيط أبداً قبل الترتيب التصاعدي!',
        tipEn: 'Always sort the data before picking the median!',
      },
    ],
  };

  const exercises: PathwayChoiceQuestion[] = prRaw.map((ex, idx) => {
    const tier: 'basic' | 'applied' | 'challenge' = idx < 2 ? 'basic' : idx < 4 ? 'applied' : 'challenge';
    return {
      id: `pr-${ctx.id}-${seeds.exercise}-${idx}`,
      tier,
      sourceTagAr: cMeta.countryTagAr,
      sourceTagEn: cMeta.countryTagEn,
      promptAr: ex.promptAr,
      promptEn: ex.promptEn,
      formula: ex.formula,
      options: makeStringChoices(ex.ansStr, ex.distractors, prRng),
      correctId: ex.ansStr,
      stepsAr: ex.stepsAr,
      stepsEn: ex.stepsEn,
    };
  });

  const exitTicket: PathwayChoiceQuestion[] = exitRaw.map((ex, idx) => ({
    id: `exit-${ctx.id}-${seeds.exercise}-${idx}`,
    promptAr: ex.promptAr,
    promptEn: ex.promptEn,
    formula: ex.formula,
    options: makeStringChoices(ex.ansStr, ex.distractors, mulberry32(baseHash + idx + seeds.exercise)),
    correctId: ex.ansStr,
    stepsAr: ex.stepsAr,
    stepsEn: ex.stepsEn,
  }));

  const homeworkItems: HomeworkQuestionItem[] = hwRaw.map((hw, idx) => {
    const isMcq = idx < 3;
    const sectionAr =
      idx < 3
        ? 'أولاً: أسئلة المفاهيم والاختيار من متعدد'
        : idx < 5
        ? 'ثانياً: أسئلة التطبيق المباشر بالخطوات'
        : idx < 7
        ? 'ثالثاً: المسائل الكلامية والحياتية'
        : 'رابعاً: تحدي الامتحانات والقدرات العليا';
    const sectionEn =
      idx < 3
        ? 'Part A: Concepts & Multiple Choice'
        : idx < 5
        ? 'Part B: Step-by-Step Computation'
        : idx < 7
        ? 'Part C: Real-World Word Problems'
        : 'Part D: Past Exam & Challenge Question';

    return {
      id: `hw-${ctx.id}-${seeds.homework}-${idx}`,
      sectionAr,
      sectionEn,
      sourceTagAr: cMeta.countryTagAr,
      sourceTagEn: cMeta.countryTagEn,
      questionAr: hw.promptAr,
      questionEn: hw.promptEn,
      formula: hw.formula,
      options: isMcq ? makeStringChoices(hw.ansStr, hw.distractors, hwRng) : undefined,
      answerAr: hw.ansStr,
      answerEn: hw.ansStr,
      solutionStepsAr: hw.stepsAr,
      solutionStepsEn: hw.stepsEn,
    };
  });

  const versionLettersAr = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
  const versionLettersEn = ['A', 'B', 'C', 'D', 'E', 'F'];
  const vIdx = Math.max(0, (seeds.homework - 1) % versionLettersAr.length);

  return {
    topicKey: family,
    countryTagAr: cMeta.countryTagAr,
    countryTagEn: cMeta.countryTagEn,
    hook: {
      illustration: pickHookIllustration(family),
      badgeAr: hookMeta.badgeAr,
      badgeEn: hookMeta.badgeEn,
      storyTitleAr: `${ctx.titleAr} — ${hookMeta.titleAr}`,
      storyTitleEn: `${ctx.titleEn} — ${hookMeta.titleEn}`,
      storyBodyAr: hookMeta.bodyAr,
      storyBodyEn: hookMeta.bodyEn,
      curiosityPromptAr: hookMeta.promptAr,
      curiosityPromptEn: hookMeta.promptEn,
      priorQuestion,
    },
    explanation: {
      coreConceptAr: ctx.descAr,
      coreConceptEn: ctx.descEn,
      goldenRuleTitleAr: rule.ruleTitleAr,
      goldenRuleTitleEn: rule.ruleTitleEn,
      goldenRuleFormula: rule.formula,
      goldenRuleNoteAr: rule.noteAr,
      goldenRuleNoteEn: rule.noteEn,
      visualStepsAr: rule.stepsAr,
      visualStepsEn: rule.stepsEn,
    },
    labBrief: {
      goalAr: `استكشفي مفهوم "${ctx.titleAr}" عملياً بتغيير القيم وملاحظة النتيجة الفورية على السبورة.`,
      goalEn: `Explore "${ctx.titleEn}" hands-on by adjusting values and observing real-time mathematical relationships.`,
      teacherActionsAr: [
        'اسحبي المنزلقات أو أضيفي العناصر لإظهار الحالة للطالبات.',
        'فعّلي "إخفاء النتيجة" لسؤال الصف قبل كشف الحل.',
        'استخدمي أدوات الهندسة وأقلام السبورة للشرح مباشرة فوق المختبر.',
      ],
      teacherActionsEn: [
        'Drag sliders or counters to model the concept live.',
        'Use "Hide Result" to ask students to predict before revealing.',
        'Annotate directly over the lab with board pens and geometry tools.',
      ],
    },
    examples,
    traps: trapsByFamily[family],
    exercises,
    exitTicket,
    summary: {
      headlineAr: `ملخص درس: ${ctx.titleAr}`,
      headlineEn: `Lesson Summary: ${ctx.titleEn}`,
      keyLawsAr: [
        { label: rule.ruleTitleAr, value: rule.formula },
        { label: 'الفكرة المحورية', value: ctx.descAr },
        { label: 'تذكير مهم', value: rule.noteAr },
      ],
      keyLawsEn: [
        { label: rule.ruleTitleEn, value: rule.formula },
        { label: 'Core Idea', value: ctx.descEn },
        { label: 'Key Reminder', value: rule.noteEn },
      ],
      quickChecklistAr: rule.stepsAr.map((s) => `${s.heading}: ${s.detail}`),
      quickChecklistEn: rule.stepsEn.map((s) => `${s.heading}: ${s.detail}`),
      examTipAr: `في اختبارات ${ctx.country === 'saudi' ? 'نافس والوزارة' : ctx.country === 'uae' ? 'الوزارة الإماراتية' : 'المحافظات والكتاب المدرسي'}: اكتب القانون أولاً ثم عوّض بالوحدات وتحقق من معقولية الناتج.`,
      examTipEn: `Exam Tip: State the governing rule first, substitute with matching units, and verify reasonableness.`,
    },
    homework: {
      versionLabelAr: `نموذج (${versionLettersAr[vIdx]})`,
      versionLabelEn: `Form (${versionLettersEn[vIdx]})`,
      coverageNoteAr: `واجب منزلي شامل يغطي جميع جزئيات درس "${ctx.titleAr}" ومطابق لأسئلة ${cMeta.countryTagAr}.`,
      coverageNoteEn: `Comprehensive homework covering every sub-skill of "${ctx.titleEn}" aligned with ${cMeta.countryTagEn}.`,
      items: homeworkItems,
    },
  };
}
