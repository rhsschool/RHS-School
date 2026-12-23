import { Language } from '../i18n';
import { formatNum, NumeralMode } from './numerals';

export interface StampOutput {
  dataUrl: string;
  width: number;
  height: number;
  label: string;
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

// ---------- MATH STAMPS ----------

export function createFractionCard(
  num: number,
  den: number,
  numeralMode: NumeralMode,
  language: Language,
  opts?: { hideLabel?: boolean; shape?: 'both' | 'pie' | 'bar' }
): StampOutput {
  const safeDen = Math.max(1, Math.min(12, Math.round(den) || 1));
  const safeNum = Math.max(0, Math.min(safeDen, Math.round(num) || 0));
  const hideLabel = Boolean(opts?.hideLabel);
  const shape = opts?.shape ?? 'both';

  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = shape === 'bar' ? 210 : 270;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 20);
  ctx.fill();
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  // Title
  ctx.fillStyle = '#0369A1';
  ctx.font = '700 18px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    hideLabel
      ? language === 'ar'
        ? 'اكتب الكسر الممثل للشكل المظلل'
        : 'Write the Shaded Fraction'
      : language === 'ar'
      ? 'نموذج الكسر البصري'
      : 'Visual Fraction Model',
    canvas.width / 2,
    34
  );

  if (shape !== 'bar') {
    const cx = 118;
    const cy = 128;
    const r = 66;
    // Soft plate shadow under pie
    ctx.beginPath();
    ctx.arc(cx + 3, cy + 5, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.fill();

    if (safeDen === 1) {
      const g = ctx.createRadialGradient(cx - 22, cy - 22, 6, cx, cy, r);
      if (safeNum >= 1) {
        g.addColorStop(0, '#7DD3FC');
        g.addColorStop(0.6, '#0284C7');
        g.addColorStop(1, '#0369A1');
      } else {
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(1, '#E2E8F0');
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else {
      for (let i = 0; i < safeDen; i++) {
        const start = -Math.PI / 2 + (i * 2 * Math.PI) / safeDen;
        const end = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / safeDen;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, start, end);
        ctx.closePath();
        const g = ctx.createRadialGradient(cx - 18, cy - 18, 4, cx, cy, r);
        if (i < safeNum) {
          g.addColorStop(0, '#7DD3FC');
          g.addColorStop(0.55, '#0EA5E9');
          g.addColorStop(1, '#0369A1');
        } else {
          g.addColorStop(0, '#F8FAFC');
          g.addColorStop(1, '#E2E8F0');
        }
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    // Glossy specular top highlight arc
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, -Math.PI * 0.85, -Math.PI * 0.25);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Fraction stacked on right (or quiz blank)
  const fx = shape === 'bar' ? canvas.width / 2 : 318;
  const fyTop = shape === 'bar' ? 88 : 108;
  ctx.fillStyle = hideLabel ? '#94A3B8' : '#0F172A';
  ctx.font = '800 42px IBM Plex Mono, Cairo, sans-serif';
  ctx.fillText(hideLabel ? '?' : formatNum(safeNum, numeralMode), fx, fyTop);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(fx - 40, fyTop + 14, 80, 5);
  ctx.fillStyle = hideLabel ? '#94A3B8' : '#0F172A';
  ctx.fillText(hideLabel ? '?' : formatNum(safeDen, numeralMode), fx, fyTop + 58);

  if (!hideLabel && shape !== 'bar') {
    const d = gcd(safeNum, safeDen);
    const pct = Math.round((safeNum / safeDen) * 100);
    const simpText =
      d > 1 && safeNum > 0
        ? `= ${formatNum(safeNum / d, numeralMode)}/${formatNum(safeDen / d, numeralMode)}  (${formatNum(pct, numeralMode)}%)`
        : `${formatNum(pct, numeralMode)}%`;
    ctx.fillStyle = '#0284C7';
    ctx.font = '700 14px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillText(simpText, fx, 192);
  }

  if (shape !== 'pie') {
    const barX = 36;
    const barY = canvas.height - 48;
    const barW = canvas.width - 72;
    const barH = 28;
    const segW = barW / safeDen;
    for (let i = 0; i < safeDen; i++) {
      const bg = ctx.createLinearGradient(0, barY, 0, barY + barH);
      if (i < safeNum) {
        bg.addColorStop(0, '#34D399');
        bg.addColorStop(1, '#059669');
      } else {
        bg.addColorStop(0, '#F1F5F9');
        bg.addColorStop(1, '#CBD5E1');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(barX + i * segW, barY, segW, barH);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barX + i * segW, barY, segW, barH);
    }
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 350,
    height: Math.round(canvas.height * 0.8),
    label: `${safeNum}/${safeDen}`,
  };
}

export function createClockCard(
  hour: number,
  minute: number,
  numeralMode: NumeralMode,
  language: Language,
  opts?: { ampm?: 'AM' | 'PM' | 'none'; hideDigital?: boolean; hideHands?: boolean }
): StampOutput {
  const safeHour = Math.max(1, Math.min(12, Math.round(hour) || 12));
  const safeMin = Math.max(0, Math.min(59, Math.round(minute) || 0));
  const ampm = opts?.ampm ?? 'none';
  const hideDigital = Boolean(opts?.hideDigital);
  const hideHands = Boolean(opts?.hideHands);

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 370;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 24);
  ctx.fill();
  ctx.strokeStyle = '#0EA5E9';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  if (hideHands || hideDigital) {
    ctx.fillStyle = '#4F46E5';
    ctx.font = '700 13px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      hideHands
        ? language === 'ar'
          ? 'ارسم عقربي الساعة المناسبة'
          : 'Draw the Clock Hands'
        : language === 'ar'
        ? 'اقرأ الساعة واكتب الوقت'
        : 'Read & Write the Time',
      canvas.width / 2,
      26
    );
  }

  const cx = 160;
  const cy = 158;
  const r = 112;

  // Brushed Metallic Clock Bezel
  const bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bezelGrad.addColorStop(0, '#E2E8F0');
  bezelGrad.addColorStop(0.5, '#64748B');
  bezelGrad.addColorStop(1, '#1E293B');
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fillStyle = bezelGrad;
  ctx.fill();

  // Dial
  const dialGrad = ctx.createRadialGradient(cx - 32, cy - 36, 12, cx, cy, r);
  dialGrad.addColorStop(0, '#FFFFFF');
  dialGrad.addColorStop(1, '#F1F5F9');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = dialGrad;
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Ticks
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const r1 = isHour ? r - 14 : r - 7;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    ctx.strokeStyle = isHour ? '#0F172A' : '#94A3B8';
    ctx.lineWidth = isHour ? 3 : 1.5;
    ctx.stroke();
  }

  // Numbers 1..12
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 20px IBM Plex Mono, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n * Math.PI) / 6 - Math.PI / 2;
    const tx = cx + Math.cos(a) * (r - 28);
    const ty = cy + Math.sin(a) * (r - 28);
    ctx.fillText(formatNum(n, numeralMode), tx, ty);
  }

  if (!hideHands) {
    // Hour Hand
    const hourAngle = (((safeHour % 12) + safeMin / 60) * Math.PI) / 6 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourAngle) * 56, cy + Math.sin(hourAngle) * 56);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Minute Hand
    const minAngle = (safeMin * Math.PI) / 30 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minAngle) * 86, cy + Math.sin(minAngle) * 86);
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Brass Center Pin
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Digital LCD display box
  const hStr = String(safeHour).padStart(2, '0');
  const mStr = String(safeMin).padStart(2, '0');
  const periodLabel =
    ampm === 'none'
      ? ''
      : language === 'ar'
      ? ampm === 'AM'
        ? ' ص'
        : ' م'
      : ` ${ampm}`;

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(56, 296, 208, 46, 12);
  ctx.fill();
  ctx.strokeStyle = hideDigital ? '#475569' : '#38BDF8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = hideDigital ? '#94A3B8' : '#38BDF8';
  ctx.font = '800 24px IBM Plex Mono, Cairo, sans-serif';
  ctx.fillText(
    hideDigital ? '___ : ___' : `${formatNum(hStr, numeralMode)}:${formatNum(mStr, numeralMode)}${periodLabel}`,
    cx,
    320
  );

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 260,
    height: 300,
    label: `${language === 'ar' ? 'الساعة' : 'Clock'} ${hStr}:${mStr}`,
  };
}

export function createArithmeticCard(
  op: '+' | '-' | '×' | '÷',
  a: number,
  b: number,
  numeralMode: NumeralMode,
  language: Language,
  opts?: { showAnswer?: boolean; layout?: 'vertical' | 'horizontal' }
): StampOutput {
  const safeA = Number.isFinite(a) ? Math.trunc(a) : 0;
  const rawB = Number.isFinite(b) ? Math.trunc(b) : 1;
  const safeB = op === '÷' ? (rawB === 0 ? 1 : Math.abs(rawB)) : rawB;
  const showAnswer = Boolean(opts?.showAnswer);
  const layout = opts?.layout ?? 'vertical';

  let answerText = '';
  if (op === '+') answerText = formatNum(safeA + safeB, numeralMode);
  else if (op === '-') answerText = formatNum(safeA - safeB, numeralMode);
  else if (op === '×') answerText = formatNum(safeA * safeB, numeralMode);
  else {
    const q = Math.trunc(safeA / safeB);
    const rem = Math.abs(safeA % safeB);
    answerText =
      rem === 0
        ? formatNum(q, numeralMode)
        : language === 'ar'
        ? `${formatNum(q, numeralMode)} والباقي ${formatNum(rem, numeralMode)}`
        : `${formatNum(q, numeralMode)} R${formatNum(rem, numeralMode)}`;
  }

  const canvas = document.createElement('canvas');
  canvas.width = layout === 'horizontal' ? 420 : 310;
  canvas.height = layout === 'horizontal' ? 165 : 265;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 20);
  ctx.fill();
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#047857';
  ctx.font = '700 15px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    showAnswer
      ? language === 'ar'
        ? 'مسألة محلولة'
        : 'Solved Example'
      : language === 'ar'
      ? 'أوجد الناتج'
      : 'Solve',
    canvas.width / 2,
    30
  );

  if (layout === 'horizontal') {
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 34px IBM Plex Mono, Cairo, sans-serif';
    ctx.textAlign = 'center';
    const expr = `${formatNum(safeA, numeralMode)} ${op} ${formatNum(safeB, numeralMode)} = ${showAnswer ? answerText : '____'}`;
    ctx.fillText(expr, canvas.width / 2, 108);
  } else if (op === '÷') {
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 38px IBM Plex Mono, Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(formatNum(safeB, numeralMode), 96, 168);

    ctx.beginPath();
    ctx.moveTo(108, 120);
    ctx.lineTo(258, 120);
    ctx.moveTo(108, 120);
    ctx.quadraticCurveTo(118, 152, 104, 188);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillText(formatNum(safeA, numeralMode), 132, 168);

    if (showAnswer) {
      ctx.fillStyle = '#0284C7';
      ctx.font = '800 30px IBM Plex Mono, Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(answerText, 184, 102);
    }
  } else {
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 42px IBM Plex Mono, Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(formatNum(safeA, numeralMode), 238, 96);
    ctx.fillText(formatNum(safeB, numeralMode), 238, 148);

    ctx.fillStyle = '#DC2626';
    ctx.textAlign = 'left';
    ctx.fillText(op, 58, 148);

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(52, 166, 198, 4);

    if (showAnswer) {
      ctx.fillStyle = '#0284C7';
      ctx.textAlign = 'right';
      ctx.fillText(answerText, 238, 220);
    }
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: layout === 'horizontal' ? 336 : 248,
    height: layout === 'horizontal' ? 132 : 212,
    label: `${safeA} ${op} ${safeB}`,
  };
}

export function createPlaceValueCard(
  value: number,
  numeralMode: NumeralMode,
  language: Language,
  opts?: { blankMode?: boolean }
): StampOutput {
  const safeVal = Math.max(0, Math.min(99999, Math.trunc(Math.abs(value)) || 0));
  const blankMode = Boolean(opts?.blankMode);
  const str = String(safeVal);
  const colCount = Math.max(3, Math.min(5, str.length));
  const padded = str.padStart(colCount, '0').split('');

  const placeNamesAr = ['الآحاد', 'العشرات', 'المئات', 'الألوف', 'عشرات الألوف'];
  const placeNamesEn = ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten-Thous.'];
  const colors = ['#F59E0B', '#0EA5E9', '#10B981', '#8B5CF6', '#EC4899'];

  const colW = 112;
  const gap = 10;
  const canvasW = Math.max(400, colCount * colW + (colCount - 1) * gap + 48);
  const canvasH = 260;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvasW, canvasH, 22);
  ctx.fill();
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvasW - 12, canvasH - 12);

  ctx.fillStyle = '#0369A1';
  ctx.font = '800 20px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    language === 'ar'
      ? `جدول القيمة المكانية: ${blankMode ? '______' : formatNum(safeVal, numeralMode)}`
      : `Place Value Chart: ${blankMode ? '______' : formatNum(safeVal, numeralMode)}`,
    canvasW / 2,
    38
  );

  const startX = (canvasW - (colCount * colW + (colCount - 1) * gap)) / 2;
  padded.forEach((digitChar, idx) => {
    // idx 0 is highest place; placeIdx 0 is Ones
    const placeIdx = colCount - 1 - idx;
    const bx = startX + idx * (colW + gap);
    const colColor = colors[placeIdx % colors.length];

    ctx.fillStyle = colColor;
    ctx.beginPath();
    ctx.roundRect(bx, 60, colW, 38, [12, 12, 0, 0]);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 14px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(
      language === 'ar' ? placeNamesAr[placeIdx] : placeNamesEn[placeIdx],
      bx + colW / 2,
      84
    );

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(bx, 98, colW, 96, [0, 0, 12, 12]);
    ctx.fill();
    ctx.strokeStyle = colColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (!blankMode) {
      ctx.fillStyle = '#0F172A';
      ctx.font = '800 44px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(formatNum(digitChar, numeralMode), bx + colW / 2, 158);
    }
  });

  // Expanded form footer
  const expandedParts = padded
    .map((d, idx) => Number(d) * Math.pow(10, colCount - 1 - idx))
    .filter((n) => n > 0);
  const expandedText =
    expandedParts.length > 0
      ? expandedParts.map((n) => formatNum(n, numeralMode)).join(' + ')
      : formatNum(0, numeralMode);

  ctx.fillStyle = '#475569';
  ctx.font = '700 17px IBM Plex Mono, Cairo, sans-serif';
  ctx.fillText(
    blankMode
      ? language === 'ar'
        ? 'الصيغة الممتدة: _____ + _____ + _____'
        : 'Expanded Form: _____ + _____ + _____'
      : `${language === 'ar' ? 'الصيغة الممتدة: ' : 'Expanded: '}${expandedText}`,
    canvasW / 2,
    230
  );

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: Math.round(canvasW * 0.8),
    height: Math.round(canvasH * 0.8),
    label: `Place Value ${safeVal}`,
  };
}

export function createFactFamilyCard(
  mode: 'addSub' | 'mulDiv',
  partA: number,
  partB: number,
  numeralMode: NumeralMode,
  language: Language,
  opts?: { blankTop?: boolean }
): StampOutput {
  const a = Math.max(1, Math.min(99, Math.trunc(partA) || 1));
  const b = Math.max(1, Math.min(99, Math.trunc(partB) || 1));
  const top = mode === 'addSub' ? a + b : a * b;
  const blankTop = Boolean(opts?.blankTop);

  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 290;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 22);
  ctx.fill();
  ctx.strokeStyle = '#6366F1';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#4338CA';
  ctx.font = '800 18px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    language === 'ar'
      ? mode === 'addSub'
        ? 'مثلث حقائق الجمع والطرح'
        : 'مثلث حقائق الضرب والقسمة'
      : mode === 'addSub'
      ? 'Addition & Subtraction Fact Family'
      : 'Multiplication & Division Fact Family',
    canvas.width / 2,
    34
  );

  // Triangle on left
  const tx = 135;
  const tyTop = 76;
  const tyBot = 240;
  ctx.beginPath();
  ctx.moveTo(tx, tyTop);
  ctx.lineTo(tx - 88, tyBot);
  ctx.lineTo(tx + 88, tyBot);
  ctx.closePath();
  ctx.fillStyle = '#EEF2FF';
  ctx.fill();
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Operator symbols in triangle center
  ctx.fillStyle = '#6366F1';
  ctx.font = '800 22px IBM Plex Mono, sans-serif';
  ctx.fillText(mode === 'addSub' ? '+ / −' : '× / ÷', tx, 178);

  // Nodes
  const drawNode = (nx: number, ny: number, txt: string, bg: string) => {
    ctx.beginPath();
    ctx.arc(nx, ny, 26, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = '#312E81';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 22px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillText(txt, nx, ny + 8);
  };

  drawNode(tx, tyTop + 12, blankTop ? '?' : formatNum(top, numeralMode), '#FEF3C7');
  drawNode(tx - 78, tyBot - 8, formatNum(a, numeralMode), '#DCFCE7');
  drawNode(tx + 78, tyBot - 8, formatNum(b, numeralMode), '#E0F2FE');

  // 4 Fact Equations on right
  const op1 = mode === 'addSub' ? '+' : '×';
  const op2 = mode === 'addSub' ? '−' : '÷';
  const tStr = blankTop ? '___' : formatNum(top, numeralMode);
  const aStr = formatNum(a, numeralMode);
  const bStr = formatNum(b, numeralMode);
  const eqs = [
    `${aStr} ${op1} ${bStr} = ${tStr}`,
    `${bStr} ${op1} ${aStr} = ${tStr}`,
    `${tStr} ${op2} ${aStr} = ${bStr}`,
    `${tStr} ${op2} ${bStr} = ${aStr}`,
  ];

  eqs.forEach((eq, idx) => {
    const ey = 78 + idx * 46;
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(256, ey, 198, 36, 10);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 18px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillText(eq, 355, ey + 24);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 384,
    height: 232,
    label: `Fact Family ${a},${b}`,
  };
}

export function createMultiplicationChartCard(
  numeralMode: NumeralMode,
  language: Language
): StampOutput {
  const canvas = document.createElement('canvas');
  canvas.width = 660;
  canvas.height = 660;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 22);
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  const margin = 36;
  const headerH = 44;
  const cellW = (canvas.width - margin * 2) / 13;
  const cellH = (canvas.height - margin - headerH - 16) / 13;

  ctx.fillStyle = '#0369A1';
  ctx.font = '800 22px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    language === 'ar' ? 'جدول الضرب (١ - ١٢)' : 'Multiplication Table (1 - 12)',
    canvas.width / 2,
    34
  );

  ctx.textBaseline = 'middle';
  for (let r = 0; r <= 12; r++) {
    for (let c = 0; c <= 12; c++) {
      const x = margin + c * cellW;
      const y = headerH + 8 + r * cellH;
      const isHeader = r === 0 || c === 0;
      const isDiag = r === c && r > 0;
      ctx.fillStyle = isHeader
        ? '#0284C7'
        : isDiag
        ? '#FEF3C7'
        : (r + c) % 2 === 0
        ? '#F8FAFC'
        : '#FFFFFF';
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, cellW, cellH);

      ctx.fillStyle = isHeader ? '#FFFFFF' : isDiag ? '#B45309' : '#0F172A';
      ctx.font = isHeader ? '800 15px IBM Plex Mono, sans-serif' : '600 14px IBM Plex Mono, sans-serif';
      const val =
        r === 0 && c === 0
          ? '×'
          : r === 0
          ? formatNum(c, numeralMode)
          : c === 0
          ? formatNum(r, numeralMode)
          : formatNum(r * c, numeralMode);
      ctx.fillText(val, x + cellW / 2, y + cellH / 2 + 1);
    }
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 480,
    height: 480,
    label: language === 'ar' ? 'جدول الضرب' : 'Multiplication Table',
  };
}

// ---------- ENGLISH STAMPS ----------

export function createPhonicsCard(
  pattern: string,
  word: string,
  hint: string,
  icon: string
): StampOutput {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EEF2FF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 22);
  ctx.fill();
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#4338CA';
  ctx.font = '800 62px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(pattern, 125, 106);

  ctx.font = '60px sans-serif';
  ctx.fillText(icon, 268, 106);

  // Ruled writing band for sample word
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(24, 134, 312, 82, 14);
  ctx.fill();
  ctx.strokeStyle = '#93C5FD';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(36, 178);
  ctx.lineTo(324, 178);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 32px Plus Jakarta Sans, sans-serif';
  ctx.fillText(word, 180, 174);

  ctx.fillStyle = '#64748B';
  ctx.font = '600 14px Plus Jakarta Sans, sans-serif';
  ctx.fillText(hint, 180, 204);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 280,
    height: 186,
    label: `${pattern} - ${word}`,
  };
}

export function createCvcWordCard(onset: string, vowel: string, coda: string): StampOutput {
  const word = `${onset}${vowel}${coda}`;
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 22);
  ctx.fill();
  ctx.strokeStyle = '#6366F1';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  const slots = [
    { txt: onset, bg: '#DBEAFE', border: '#2563EB', color: '#1E3A8A', w: 86 },
    { txt: vowel, bg: '#FFE4E6', border: '#E11D48', color: '#9F1239', w: 86 },
    { txt: coda, bg: '#DBEAFE', border: '#2563EB', color: '#1E3A8A', w: 110 },
  ];

  let sx = 44;
  slots.forEach((s) => {
    ctx.fillStyle = s.bg;
    ctx.beginPath();
    ctx.roundRect(sx, 28, s.w, 92, 16);
    ctx.fill();
    ctx.strokeStyle = s.border;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = s.color;
    ctx.font = '800 44px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.txt, sx + s.w / 2, 88);
    sx += s.w + 14;
  });

  // 4-Line Blended Word Band
  const lineY = 148;
  ctx.strokeStyle = '#93C5FD';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(40, lineY);
  ctx.lineTo(360, lineY);
  ctx.moveTo(40, lineY + 46);
  ctx.lineTo(360, lineY + 46);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = '#FCA5A5';
  ctx.beginPath();
  ctx.moveTo(40, lineY + 23);
  ctx.lineTo(360, lineY + 23);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 40px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(word, 200, lineY + 42);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 320,
    height: 192,
    label: word,
  };
}

export function createEnglishHandwritingStrip(
  text: string,
  opts?: { tracingDots?: boolean }
): StampOutput {
  const clean = text.trim() || 'Aa Bb Cc';
  const tracing = Boolean(opts?.tracingDots);
  const canvasW = Math.max(460, Math.min(920, clean.length * 26 + 90));
  const canvasH = 165;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvasW, canvasH, 18);
  ctx.fill();
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = 3;
  ctx.strokeRect(5, 5, canvasW - 10, canvasH - 10);

  // 4 Primary Handwriting Lines (ascender, midline dashed, baseline, descender)
  const topY = 40;
  const midY = 74;
  const baseY = 108;
  const descY = 136;

  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(24, topY);
  ctx.lineTo(canvasW - 24, topY);
  ctx.moveTo(24, baseY);
  ctx.lineTo(canvasW - 24, baseY);
  ctx.stroke();

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(24, descY);
  ctx.lineTo(canvasW - 24, descY);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = '#F87171';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(24, midY);
  ctx.lineTo(canvasW - 24, midY);
  ctx.stroke();
  ctx.restore();

  ctx.font = '700 44px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  if (tracing) {
    ctx.fillStyle = 'rgba(100, 116, 139, 0.34)';
    ctx.fillText(clean, canvasW / 2, baseY - 2);
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(79, 70, 229, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.strokeText(clean, canvasW / 2, baseY - 2);
    ctx.restore();
  } else {
    ctx.fillStyle = '#0F172A';
    ctx.fillText(clean, canvasW / 2, baseY - 2);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: Math.round(canvasW * 0.82),
    height: Math.round(canvasH * 0.82),
    label: clean,
  };
}

export function createEnglishWordBoxCard(
  word: string,
  meaning?: string,
  opts?: { blankBoxes?: boolean }
): StampOutput {
  const clean = word.trim() || 'Apple';
  const blankBoxes = Boolean(opts?.blankBoxes);
  const chars = Array.from(clean);
  const boxSize = 52;
  const gap = 8;
  const spaceGap = 24;

  const totalBoxesW = chars.reduce((acc, ch, i) => {
    const w = ch === ' ' ? spaceGap : boxSize;
    return acc + w + (i < chars.length - 1 ? gap : 0);
  }, 0);

  const canvasW = Math.max(380, totalBoxesW + 72);
  const canvasH = meaning?.trim() ? 220 : 185;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvasW, canvasH, 20);
  ctx.fill();
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvasW - 12, canvasH - 12);

  // Title (hide full spelling in blank quiz mode)
  ctx.fillStyle = '#0369A1';
  ctx.font = '800 26px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(blankBoxes ? 'Spell the Word (Dictation)' : clean, canvasW / 2, 46);

  let curX = (canvasW - totalBoxesW) / 2;
  const boxY = 74;
  chars.forEach((ch, idx) => {
    if (ch === ' ') {
      curX += spaceGap + gap;
      return;
    }
    ctx.fillStyle = '#F0F9FF';
    ctx.beginPath();
    ctx.roundRect(curX, boxY, boxSize, 68, 12);
    ctx.fill();
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dashed mid-line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(curX + 6, boxY + 34);
    ctx.lineTo(curX + boxSize - 6, boxY + 34);
    ctx.stroke();
    ctx.restore();

    if (!blankBoxes || idx === 0) {
      ctx.fillStyle = blankBoxes ? '#94A3B8' : '#0F172A';
      ctx.font = '800 32px Plus Jakarta Sans, sans-serif';
      ctx.fillText(ch, curX + boxSize / 2, boxY + 46);
    }
    curX += boxSize + gap;
  });

  if (meaning?.trim()) {
    ctx.fillStyle = '#475569';
    ctx.font = '700 18px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(meaning.trim(), canvasW / 2, 186);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: Math.round(canvasW * 0.8),
    height: Math.round(canvasH * 0.8),
    label: clean,
  };
}

export function createEnglishGrammarCard(
  title: string,
  rows: Array<{ left: string; right: string; example: string }>
): StampOutput {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 110 + rows.length * 64;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 22);
  ctx.fill();
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  // Header
  ctx.fillStyle = '#4F46E5';
  ctx.beginPath();
  ctx.roundRect(14, 14, canvas.width - 28, 56, 14);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, canvas.width / 2, 49);

  rows.forEach((r, idx) => {
    const y = 86 + idx * 64;
    ctx.fillStyle = idx % 2 === 0 ? '#F8FAFC' : '#EEF2FF';
    ctx.beginPath();
    ctx.roundRect(18, y, canvas.width - 36, 54, 12);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#312E81';
    ctx.font = '800 17px Plus Jakarta Sans, sans-serif';
    ctx.fillText(r.left, 32, y + 33);

    ctx.fillStyle = '#0284C7';
    ctx.font = '700 16px Plus Jakarta Sans, sans-serif';
    ctx.fillText(r.right, 205, y + 33);

    ctx.fillStyle = '#334155';
    ctx.font = '600 15px Plus Jakarta Sans, sans-serif';
    ctx.fillText(r.example, 382, y + 33);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 495,
    height: Math.round(canvas.height * 0.78),
    label: title,
  };
}

// ---------- ARABIC STAMPS ----------

export function createArabicPositionCard(
  letter: string,
  name: string,
  startForm: string,
  midForm: string,
  endForm: string,
  word: string,
  icon: string
): StampOutput {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 280;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 24);
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  // Header
  ctx.fillStyle = '#92400E';
  ctx.font = '800 22px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`مواضع حرف ${name} (${letter}) — ${icon} ${word}`, canvas.width / 2, 42);

  const forms = [
    { label: 'أول الكلمة', form: startForm, bg: '#E0F2FE', border: '#0284C7' },
    { label: 'وسط الكلمة', form: midForm, bg: '#DCFCE7', border: '#059669' },
    { label: 'آخر الكلمة', form: endForm, bg: '#FCE7F3', border: '#DB2777' },
    { label: 'منفصل', form: letter, bg: '#FEF3C7', border: '#D97706' },
  ];

  // Draw right-to-left visually
  const boxW = 114;
  const gap = 16;
  const startX = canvas.width - 30 - boxW;
  forms.forEach((f, idx) => {
    const bx = startX - idx * (boxW + gap);
    ctx.fillStyle = f.bg;
    ctx.beginPath();
    ctx.roundRect(bx, 68, boxW, 178, 16);
    ctx.fill();
    ctx.strokeStyle = f.border;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 54px Cairo, Amiri, sans-serif';
    ctx.fillText(f.form, bx + boxW / 2, 152);

    ctx.fillStyle = '#334155';
    ctx.font = '700 15px Cairo, sans-serif';
    ctx.fillText(f.label, bx + boxW / 2, 224);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 448,
    height: 224,
    label: `مواضع ${letter}`,
  };
}

export function splitArabicUnits(
  input: string,
  mode: 'syllables' | 'letters' = 'syllables'
): string[] {
  const clean = input.trim();
  if (!clean) return [];
  // Explicit syllable split using '/' or '-'
  if (clean.includes('/') || clean.includes('-')) {
    return clean
      .split(/[\/-]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Group each base letter with its diacritic marks
  const rawUnits: Array<{ base: string; marks: string }> = [];
  const marksRegex = /[\u064B-\u065F\u0670]/;
  for (const ch of Array.from(clean)) {
    if (ch === ' ' || ch === 'ـ') continue;
    if (marksRegex.test(ch) && rawUnits.length > 0) {
      rawUnits[rawUnits.length - 1].marks += ch;
    } else {
      rawUnits.push({ base: ch, marks: '' });
    }
  }

  if (mode === 'letters') {
    return rawUnits.map((u) => `${u.base}${u.marks}`);
  }

  // Phonetic Syllable Analysis (التحليل الصوتي):
  // 1. Expand Shadda (ّ) into [Sukun letter, Vowel letter]
  const expanded: Array<{ base: string; marks: string }> = [];
  for (const u of rawUnits) {
    if (u.marks.includes('ّ')) {
      const restMarks = u.marks.replace(/ّ/g, '');
      expanded.push({ base: u.base, marks: 'ْ' });
      expanded.push({ base: u.base, marks: restMarks });
    } else {
      expanded.push(u);
    }
  }

  // 2. Merge Sukun and Madd letters (ا / و / ي / ى) with preceding syllable
  const syllables: string[] = [];
  for (let i = 0; i < expanded.length; i++) {
    const cur = expanded[i];
    const hasSukun = cur.marks.includes('ْ');
    const prev = i > 0 ? expanded[i - 1] : null;

    const isMaddAlif =
      (cur.base === 'ا' || cur.base === 'ى') &&
      cur.marks === '' &&
      prev !== null &&
      !prev.marks.includes('ْ') &&
      (prev.marks.includes('َ') || prev.marks === '');
    const isMaddWaw =
      cur.base === 'و' &&
      cur.marks === '' &&
      prev !== null &&
      prev.marks.includes('ُ');
    const isMaddYa =
      cur.base === 'ي' &&
      cur.marks === '' &&
      prev !== null &&
      prev.marks.includes('ِ');

    if ((hasSukun || isMaddAlif || isMaddWaw || isMaddYa) && syllables.length > 0) {
      syllables[syllables.length - 1] += `${cur.base}${cur.marks}`;
    } else {
      syllables.push(`${cur.base}${cur.marks}`);
    }
  }

  return syllables;
}

export function createArabicAnalysisCard(
  wordInput: string,
  opts?: { mode?: 'syllables' | 'letters'; blankBoxes?: boolean }
): StampOutput {
  const mode = opts?.mode ?? 'syllables';
  const blankBoxes = Boolean(opts?.blankBoxes);
  const displayWord = wordInput.replace(/[\/-]+/g, '').trim() || 'مَدْرَسَة';
  const units = splitArabicUnits(wordInput.trim() || 'مَدْ/رَ/سَة', mode);
  const boxW = Math.max(82, ...units.map((u) => u.length * 16 + 44));
  const gap = 14;
  const totalW = units.length * boxW + Math.max(0, units.length - 1) * gap;
  const canvasW = Math.max(440, totalW + 72);
  const canvasH = 230;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvasW, canvasH, 22);
  ctx.fill();
  ctx.strokeStyle = '#0D9488';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvasW - 12, canvasH - 12);

  ctx.fillStyle = '#0F766E';
  ctx.font = '800 22px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    blankBoxes ? `حلل الكلمة الآتية: ${displayWord}` : `تحليل الكلمة: ${displayWord}`,
    canvasW / 2,
    46
  );

  // Draw boxes right-to-left for Arabic
  const rightEdge = canvasW - (canvasW - totalW) / 2 - boxW;
  units.forEach((unit, idx) => {
    const bx = rightEdge - idx * (boxW + gap);
    ctx.fillStyle = '#F0FDFA';
    ctx.beginPath();
    ctx.roundRect(bx, 78, boxW, 114, 16);
    ctx.fill();
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (!blankBoxes) {
      ctx.fillStyle = '#0F172A';
      ctx.font = '800 34px Cairo, Amiri, sans-serif';
      ctx.fillText(unit, bx + boxW / 2, 146);
    }
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: Math.round(canvasW * 0.8),
    height: Math.round(canvasH * 0.8),
    label: displayWord,
  };
}

export function createArabicCopybookCard(
  text: string,
  opts?: { fontStyle?: 'amiri' | 'cairo'; tracing?: boolean }
): StampOutput {
  const clean = text.trim() || 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ';
  const fontStyle = opts?.fontStyle ?? 'amiri';
  const tracing = Boolean(opts?.tracing);
  const canvasW = Math.max(480, Math.min(920, clean.length * 24 + 100));
  const canvasH = 180;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvasW, canvasH, 20);
  ctx.fill();
  ctx.strokeStyle = '#0D9488';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(5, 5, canvasW - 10, canvasH - 10);

  // Copybook guide lines (top guide, red baseline, bottom descender guide)
  const topY = 48;
  const baseY = 114;
  const lowY = 148;

  ctx.strokeStyle = '#99F6E4';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(24, topY);
  ctx.lineTo(canvasW - 24, topY);
  ctx.moveTo(24, lowY);
  ctx.lineTo(canvasW - 24, lowY);
  ctx.stroke();

  ctx.strokeStyle = '#F87171';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, baseY);
  ctx.lineTo(canvasW - 24, baseY);
  ctx.stroke();

  const fontName = fontStyle === 'amiri' ? 'Amiri, serif' : 'Cairo, sans-serif';
  ctx.font = `700 44px ${fontName}`;
  ctx.textAlign = 'center';
  if (tracing) {
    ctx.fillStyle = 'rgba(15, 118, 110, 0.25)';
    ctx.fillText(clean, canvasW / 2, baseY - 6);
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.strokeText(clean, canvasW / 2, baseY - 6);
    ctx.restore();
  } else {
    ctx.fillStyle = '#0F172A';
    ctx.fillText(clean, canvasW / 2, baseY - 6);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: Math.round(canvasW * 0.8),
    height: Math.round(canvasH * 0.8),
    label: clean,
  };
}

export const LUNAR_LETTERS = new Set(['أ', 'ا', 'إ', 'آ', 'ب', 'ج', 'ح', 'خ', 'ع', 'غ', 'ف', 'ق', 'ك', 'م', 'ه', 'و', 'ي']);
export const SOLAR_LETTERS = new Set(['ت', 'ث', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ل', 'ن']);

export function classifySolarLunar(wordInput: string): {
  isSolar: boolean;
  isValidAl: boolean;
  nextLetter: string;
  cleanWord: string;
} {
  const cleanWord = wordInput.trim();
  const stripped = cleanWord.replace(/[\u064B-\u065F\u0670]/g, '');
  if (!stripped.startsWith('ال') || stripped.length < 3) {
    return { isSolar: false, isValidAl: false, nextLetter: stripped[0] ?? '', cleanWord };
  }
  const nextLetter = stripped[2];
  return {
    isSolar: SOLAR_LETTERS.has(nextLetter),
    isValidAl: SOLAR_LETTERS.has(nextLetter) || LUNAR_LETTERS.has(nextLetter),
    nextLetter,
    cleanWord,
  };
}

export function createSolarLunarCard(wordInput: string): StampOutput {
  const info = classifySolarLunar(wordInput || 'الشَّمْس');
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;

  const accent = info.isSolar ? '#D97706' : '#0284C7';
  const bg = info.isSolar ? '#FFFBEB' : '#F0F9FF';

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 22);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = accent;
  ctx.font = '800 22px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    info.isSolar ? '☀️ نوع اللام: لام شمسية' : '🌙 نوع اللام: لام قمرية',
    canvas.width / 2,
    46
  );

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 48px Cairo, Amiri, sans-serif';
  ctx.fillText(info.cleanWord || 'الشَّمْس', canvas.width / 2, 122);

  ctx.fillStyle = '#475569';
  ctx.font = '700 16px Cairo, sans-serif';
  ctx.fillText(
    info.isSolar
      ? `تُكتب اللام ولا تُنطق — الحرف (${info.nextLetter}) بعد الـ مشدّد`
      : `تُكتب اللام وتُنطق ساكنة (الْـ) — الحرف (${info.nextLetter}) قمري`,
    canvas.width / 2,
    180
  );

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 384,
    height: 176,
    label: info.cleanWord,
  };
}

export function createArabicGrammarCard(
  title: string,
  subtitle: string,
  items: Array<{ label: string; detail: string; example: string }>
): StampOutput {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 128 + items.length * 68;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 22);
  ctx.fill();
  ctx.strokeStyle = '#0D9488';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#0F766E';
  ctx.beginPath();
  ctx.roundRect(14, 14, canvas.width - 28, 72, 14);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, canvas.width / 2, 46);
  ctx.font = '600 14px Cairo, sans-serif';
  ctx.fillStyle = '#CCFBF1';
  ctx.fillText(subtitle, canvas.width / 2, 72);

  items.forEach((it, idx) => {
    const y = 102 + idx * 68;
    ctx.fillStyle = idx % 2 === 0 ? '#F0FDFA' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(18, y, canvas.width - 36, 58, 12);
    ctx.fill();
    ctx.strokeStyle = '#CCFBF1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.fillStyle = '#115E59';
    ctx.font = '800 17px Cairo, sans-serif';
    ctx.fillText(it.label, canvas.width - 32, y + 36);

    ctx.fillStyle = '#334155';
    ctx.font = '600 14px Cairo, sans-serif';
    ctx.fillText(it.detail, canvas.width - 190, y + 36);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0369A1';
    ctx.font = '700 15px Cairo, Amiri, sans-serif';
    ctx.fillText(it.example, 32, y + 36);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 500,
    height: Math.round(canvas.height * 0.78),
    label: title,
  };
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const words = text.split(/\s+/);
  let line = '';
  let y = startY;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      linesDrawn++;
      if (linesDrawn >= maxLines) return y;
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
  }
  return y;
}

export function createOnlineDictCard(opts: {
  englishText: string;
  arabicText: string;
  partOfSpeech?: string;
  partOfSpeechAr?: string;
  phonetic?: string;
  example?: string;
}): StampOutput {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 290;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 560, 290);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(1, '#EEF2FF');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, 560, 290, 22);
  ctx.fill();
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 548, 278);

  const head = ctx.createLinearGradient(14, 14, 546, 76);
  head.addColorStop(0, '#4F46E5');
  head.addColorStop(1, '#0284C7');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.roundRect(14, 14, 532, 58, 14);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px Plus Jakarta Sans, Cairo, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`📘 ${opts.englishText.slice(0, 32)}`, 28, 51);

  if (opts.partOfSpeech) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#E0E7FF';
    ctx.font = '700 14px Plus Jakarta Sans, Cairo, sans-serif';
    const posLabel = opts.partOfSpeechAr
      ? `${opts.partOfSpeech} (${opts.partOfSpeechAr})`
      : opts.partOfSpeech;
    ctx.fillText(posLabel, 532, 49);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F766E';
  ctx.font = '800 32px Cairo, sans-serif';
  ctx.fillText(opts.arabicText.slice(0, 42), 280, 126);

  if (opts.phonetic) {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 16px Plus Jakarta Sans, sans-serif';
    ctx.fillText(opts.phonetic, 280, 160);
  }

  if (opts.example) {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(28, 186, 504, 78, 14);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '700 16px Plus Jakarta Sans, Cairo, sans-serif';
    drawWrappedText(ctx, `Ex: ${opts.example}`, 280, 218, 468, 24, 2);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 448,
    height: 232,
    label: opts.englishText.slice(0, 28),
  };
}

export function createPhonicsCompareCard(opts: {
  pattern: string;
  shortWord: string;
  shortAr: string;
  shortIcon: string;
  longWord: string;
  longAr: string;
  longIcon: string;
  rule: string;
}): StampOutput {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 260;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, 560, 260, 22);
  ctx.fill();
  ctx.strokeStyle = '#7C3AED';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 548, 248);

  ctx.fillStyle = '#5B21B6';
  ctx.font = '800 18px Plus Jakarta Sans, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`✨ Short vs Long Vowel (${opts.pattern})`, 280, 36);

  // Left box: Short
  ctx.fillStyle = '#FFF1F2';
  ctx.beginPath();
  ctx.roundRect(26, 56, 220, 134, 16);
  ctx.fill();
  ctx.strokeStyle = '#FDA4AF';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '38px sans-serif';
  ctx.fillText(opts.shortIcon, 136, 102);
  ctx.fillStyle = '#BE123C';
  ctx.font = '900 32px Plus Jakarta Sans, sans-serif';
  ctx.fillText(opts.shortWord, 136, 146);
  ctx.fillStyle = '#475569';
  ctx.font = '700 15px Cairo, sans-serif';
  ctx.fillText(opts.shortAr, 136, 174);

  // Arrow center
  ctx.fillStyle = '#7C3AED';
  ctx.font = '900 30px sans-serif';
  ctx.fillText('➔', 280, 132);

  // Right box: Long
  ctx.fillStyle = '#EEF2FF';
  ctx.beginPath();
  ctx.roundRect(314, 56, 220, 134, 16);
  ctx.fill();
  ctx.strokeStyle = '#818CF8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '38px sans-serif';
  ctx.fillText(opts.longIcon, 424, 102);
  ctx.fillStyle = '#4338CA';
  ctx.font = '900 32px Plus Jakarta Sans, sans-serif';
  ctx.fillText(opts.longWord, 424, 146);
  ctx.fillStyle = '#475569';
  ctx.font = '700 15px Cairo, sans-serif';
  ctx.fillText(opts.longAr, 424, 174);

  ctx.fillStyle = '#334155';
  ctx.font = '700 14px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.fillText(opts.rule.slice(0, 68), 280, 228);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 448,
    height: 208,
    label: `${opts.shortWord} → ${opts.longWord}`,
  };
}

export function createArabicDictCard(entry: {
  word: string;
  pos: string;
  meaning: string;
  synonym?: string;
  antonym?: string;
  plural?: string;
  example: string;
  icon: string;
}): StampOutput {
  const canvas = document.createElement('canvas');
  canvas.width = 580;
  canvas.height = 310;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 580, 310);
  bg.addColorStop(0, '#FFFDF7');
  bg.addColorStop(1, '#F0FDFA');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, 580, 310, 22);
  ctx.fill();
  ctx.strokeStyle = '#0D9488';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 568, 298);

  // Header
  ctx.fillStyle = '#0F766E';
  ctx.beginPath();
  ctx.roundRect(14, 14, 552, 64, 14);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'right';
  ctx.font = '900 30px Cairo, Amiri, sans-serif';
  ctx.fillText(`${entry.icon} ${entry.word}`, 548, 56);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#CCFBF1';
  ctx.font = '800 16px Cairo, sans-serif';
  ctx.fillText(`(${entry.pos})`, 32, 54);

  // Meaning
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 18px Cairo, sans-serif';
  drawWrappedText(ctx, `المعنى: ${entry.meaning}`, 552, 114, 520, 26, 2);

  // Meta pills line
  const parts: string[] = [];
  if (entry.synonym) parts.push(`المرادف: ${entry.synonym}`);
  if (entry.antonym) parts.push(`المضاد: ${entry.antonym}`);
  if (entry.plural) parts.push(`الجمع: ${entry.plural}`);
  if (parts.length > 0) {
    ctx.fillStyle = '#0369A1';
    ctx.font = '800 15px Cairo, sans-serif';
    ctx.fillText(parts.join('   |   ').slice(0, 74), 552, 194);
  }

  // Example box
  ctx.fillStyle = '#ECFDF5';
  ctx.beginPath();
  ctx.roundRect(22, 220, 536, 66, 14);
  ctx.fill();
  ctx.strokeStyle = '#99F6E4';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#115E59';
  ctx.font = '700 17px Cairo, Amiri, sans-serif';
  ctx.fillText(`مثال: ${entry.example.slice(0, 58)}`, 540, 260);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 464,
    height: 248,
    label: entry.word,
  };
}
