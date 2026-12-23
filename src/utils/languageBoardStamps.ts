import { StampOutput } from './subjectStamps';
import {
  ArabicLetterEntry,
  ArabicLexiconEntry,
  ArabicWordConnectionTile,
  BalaghaAnalyzerItem,
  PunctuationMarkEntry,
} from '../data/egyptianArabicData';
import {
  ConversationScenario,
  EnglishDictEntry,
  EnglishGrammarTopic,
  EnglishLetterData,
  EnglishPhonicsPattern,
  KidsVocabItem,
} from '../data/egyptianEnglishData';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgHex: string,
  borderHex: string,
  radius = 22
) {
  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, radius);
  ctx.fill();
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, Math.max(8, radius - 4));
  ctx.stroke();
}

// =========================================================
// EGYPTIAN ENGLISH STAMPS
// =========================================================

export function createEnglishLetterCardStamp(letter: EnglishLetterData): StampOutput {
  const w = 540;
  const h = 300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFFFF', '#2563EB');

  // Header band
  ctx.fillStyle = '#1D4ED8';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 50, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 18px Plus Jakarta Sans, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`English Phonics · ${letter.upper} ${letter.lower}  |  ${letter.pureSoundCue}`, w / 2, 46);

  // Two-line guide on left
  const lineBoxX = 24;
  const lineBoxY = 82;
  const lineBoxW = 200;
  const lineBoxH = 128;
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(lineBoxX, lineBoxY, lineBoxW, lineBoxH, 16);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top & Bottom Blue lines, Dashed Middle Red line
  const topLineY = lineBoxY + 34;
  const midLineY = lineBoxY + 66;
  const baseLineY = lineBoxY + 98;
  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lineBoxX + 14, topLineY);
  ctx.lineTo(lineBoxX + lineBoxW - 14, topLineY);
  ctx.moveTo(lineBoxX + 14, baseLineY);
  ctx.lineTo(lineBoxX + lineBoxW - 14, baseLineY);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = '#F87171';
  ctx.beginPath();
  ctx.moveTo(lineBoxX + 14, midLineY);
  ctx.lineTo(lineBoxX + lineBoxW - 14, midLineY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 66px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${letter.upper} ${letter.lower}`, lineBoxX + lineBoxW / 2, baseLineY - 2);

  // Sound description box
  ctx.fillStyle = '#EFF6FF';
  ctx.beginPath();
  ctx.roundRect(24, 222, lineBoxW, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#1E40AF';
  ctx.font = '700 13px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.fillText(letter.soundAr.slice(0, 32), lineBoxX + lineBoxW / 2, 255);

  // 3 Words on right
  letter.words.slice(0, 3).forEach((wItem, idx) => {
    const wy = 82 + idx * 66;
    ctx.fillStyle = idx % 2 === 0 ? '#F0F9FF' : '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(242, wy, 274, 56, 12);
    ctx.fill();
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(wItem.icon, 274, wy + 38);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 20px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(wItem.word, 304, wy + 29);

    ctx.fillStyle = '#64748B';
    ctx.font = '600 12px Plus Jakarta Sans, sans-serif';
    ctx.fillText(wItem.phonetic, 304, wy + 47);

    ctx.fillStyle = '#0369A1';
    ctx.font = '700 15px Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(wItem.ar, 502, wy + 36);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 440,
    height: 245,
    label: `Letter ${letter.upper}${letter.lower}`,
  };
}

export function createTwoLineWritingStamp(
  letter: EnglishLetterData,
  drawingCanvas: HTMLCanvasElement | null
): StampOutput {
  const w = 520;
  const h = 260;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFFFF', '#4F46E5');

  ctx.fillStyle = '#4338CA';
  ctx.font = '800 17px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`تدريب الكتابة على الخطين — Letter ${letter.upper} ${letter.lower}`, w / 2, 34);

  // Two-line guide area
  const padX = 28;
  const areaY = 52;
  const areaW = w - padX * 2;
  const areaH = 178;

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(padX, areaY, areaW, areaH, 14);
  ctx.fill();

  const topLine = areaY + 46;
  const baseLine = areaY + 124;
  const descLine = areaY + 158;

  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(padX + 12, topLine);
  ctx.lineTo(padX + areaW - 12, topLine);
  ctx.moveTo(padX + 12, baseLine);
  ctx.lineTo(padX + areaW - 12, baseLine);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(padX + 12, (topLine + baseLine) / 2);
  ctx.lineTo(padX + areaW - 12, (topLine + baseLine) / 2);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padX + 12, descLine);
  ctx.lineTo(padX + areaW - 12, descLine);
  ctx.stroke();

  // Ghost model
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.font = '800 88px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${letter.upper}   ${letter.lower}`, w / 2, baseLine - 2);

  // Overlay student drawing if provided
  if (drawingCanvas) {
    ctx.drawImage(drawingCanvas, padX, areaY, areaW, areaH);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 420,
    height: 210,
    label: `Two-Line ${letter.upper}${letter.lower}`,
  };
}

export function createEnglishGrammarCardStamp(topic: EnglishGrammarTopic): StampOutput {
  const rows = topic.rows.slice(0, 6);
  const w = 700;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = '600 14px Cairo, Plus Jakarta Sans, sans-serif';
  const summaryLines = wrapLines(probe, topic.summaryAr, w - 56).slice(0, 3);
  const summaryH = Math.max(30, summaryLines.length * 22 + 12);

  const rowLayouts = rows.map((r) => {
    probe.font = '700 15px Plus Jakarta Sans, sans-serif';
    const exLines = wrapLines(probe, r.example, 405).slice(0, 2);
    probe.font = '600 13px Cairo, sans-serif';
    const arLines = wrapLines(probe, r.ar, 405).slice(0, 2);
    const height = Math.max(60, 20 + exLines.length * 20 + arLines.length * 18);
    return { row: r, exLines, arLines, height };
  });

  const rowsTotalH = rowLayouts.reduce((acc, item) => acc + item.height + 10, 0);
  const h = 104 + summaryH + rowsTotalH + 14;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFFFF', '#0284C7');

  ctx.fillStyle = '#0369A1';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 68, 14);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 20px Plus Jakarta Sans, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${topic.titleEn}  —  ${topic.titleAr}`, w / 2, 42);
  ctx.fillStyle = '#BAE6FD';
  ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
  ctx.fillText(topic.formula, w / 2, 67);

  ctx.fillStyle = '#334155';
  ctx.font = '600 14px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  summaryLines.forEach((ln, i) => {
    ctx.fillText(ln, w / 2, 104 + i * 22);
  });

  let cursorY = 98 + summaryH;
  rowLayouts.forEach(({ row: r, exLines, arLines, height }, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#F0F9FF' : '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(18, cursorY, w - 36, height, 12);
    ctx.fill();
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0369A1';
    ctx.font = '800 15px Plus Jakarta Sans, sans-serif';
    ctx.fillText(r.col1, 30, cursorY + 24);
    ctx.fillStyle = '#64748B';
    ctx.font = '600 13px Plus Jakarta Sans, sans-serif';
    ctx.fillText(r.col2, 30, cursorY + 45);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 15px Plus Jakarta Sans, sans-serif';
    exLines.forEach((ln, i) => {
      ctx.fillText(ln, 255, cursorY + 24 + i * 20);
    });
    const arStartY = cursorY + 24 + exLines.length * 20 + 2;
    ctx.fillStyle = '#475569';
    ctx.font = '600 13px Cairo, sans-serif';
    arLines.forEach((ln, i) => {
      ctx.fillText(ln, 255, arStartY + i * 18);
    });

    cursorY += height + 10;
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 520,
    height: Math.round(h * 0.75),
    label: topic.titleEn,
  };
}

export function createConversationStamp(scenario: ConversationScenario): StampOutput {
  const lines = scenario.lines.slice(0, 6);
  const w = 640;
  const h = 108 + lines.length * 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFFFF', '#0D9488');

  ctx.fillStyle = '#0F766E';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 19px Plus Jakarta Sans, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${scenario.icon} ${scenario.titleEn} — ${scenario.titleAr}`, w / 2, 49);

  lines.forEach((line, idx) => {
    const y = 86 + idx * 64;
    const isA = line.speaker === 'A';
    ctx.fillStyle = isA ? '#F0FDFA' : '#EFF6FF';
    ctx.beginPath();
    ctx.roundRect(18, y, w - 36, 54, 12);
    ctx.fill();
    ctx.strokeStyle = isA ? '#99F6E4' : '#BFDBFE';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = isA ? '#0F766E' : '#1D4ED8';
    ctx.font = '800 13px Plus Jakarta Sans, sans-serif';
    ctx.fillText(`${line.roleEn}:`, 30, y + 22);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 15px Plus Jakarta Sans, sans-serif';
    ctx.fillText(line.text.slice(0, 56), 122, y + 23);

    ctx.fillStyle = '#475569';
    ctx.font = '600 13px Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(line.ar.slice(0, 52), w - 28, y + 44);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 500,
    height: Math.round(h * 0.78),
    label: scenario.titleEn,
  };
}

export function createKidsVocabCardStamp(item: KidsVocabItem, categoryTitle: string): StampOutput {
  const w = 440;
  const h = 260;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFFFF', '#F59E0B');

  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 42, 12);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 16px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(categoryTitle, w / 2, 41);

  if (item.colorHex) {
    ctx.fillStyle = item.colorHex;
    ctx.beginPath();
    ctx.arc(82, 124, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.font = '56px sans-serif';
    ctx.fillText(item.icon, 82, 142);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 34px Plus Jakarta Sans, sans-serif';
  ctx.fillText(item.word, 140, 114);

  ctx.fillStyle = '#64748B';
  ctx.font = '600 15px Plus Jakarta Sans, sans-serif';
  ctx.fillText(item.phonetic, 140, 140);

  ctx.fillStyle = '#B45309';
  ctx.font = '800 22px Cairo, sans-serif';
  ctx.fillText(item.ar, 140, 174);

  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.roundRect(18, 192, w - 36, 50, 12);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.font = '700 14px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(item.example.slice(0, 54), w / 2, 223);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 360,
    height: 212,
    label: item.word,
  };
}

export function createParagraphStamp(title: string, paragraphText: string): StampOutput {
  const w = 620;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = '600 18px Plus Jakarta Sans, sans-serif';
  const lines = wrapLines(probe, paragraphText, w - 76);
  const h = Math.max(220, 120 + lines.length * 32);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFDF7', '#7C3AED');

  ctx.fillStyle = '#6D28D9';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 52, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 20px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`✍️ ${title}`, w / 2, 47);

  ctx.fillStyle = '#0F172A';
  ctx.font = '600 18px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'left';
  lines.forEach((ln, idx) => {
    const y = 104 + idx * 32;
    ctx.strokeStyle = '#EDE9FE';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(32, y + 8);
    ctx.lineTo(w - 32, y + 8);
    ctx.stroke();
    ctx.fillText(ln, 34, y);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 480,
    height: Math.round(h * 0.78),
    label: title,
  };
}

export function createEnglishDictCardStamp(entry: EnglishDictEntry): StampOutput {
  const w = 560;
  const h = 290;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFFFF', '#4F46E5');

  ctx.fillStyle = '#4338CA';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 58, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${entry.icon}  ${entry.word}   ${entry.phonetic}`, 28, 51);

  ctx.textAlign = 'right';
  ctx.font = '700 15px Cairo, sans-serif';
  ctx.fillStyle = '#C7D2FE';
  ctx.fillText(`${entry.posAr} (${entry.pos})`, w - 28, 50);

  ctx.fillStyle = '#1E1B4B';
  ctx.font = '800 24px Cairo, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(entry.ar, w - 28, 108);

  ctx.fillStyle = '#475569';
  ctx.font = '600 14px Cairo, sans-serif';
  ctx.fillText(entry.arDetail.slice(0, 62), w - 28, 134);

  entry.examples.slice(0, 2).forEach((ex, idx) => {
    const ey = 152 + idx * 62;
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(18, ey, w - 36, 52, 12);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 14px Plus Jakarta Sans, sans-serif';
    ctx.fillText(`• ${ex.en.slice(0, 62)}`, 28, ey + 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4338CA';
    ctx.font = '600 13px Cairo, sans-serif';
    ctx.fillText(ex.ar.slice(0, 58), w - 28, ey + 42);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 450,
    height: 235,
    label: entry.word,
  };
}

// =========================================================
// EGYPTIAN ARABIC STAMPS
// =========================================================

export function createArabicLetterRuleStamp(
  entry: ArabicLetterEntry,
  drawingCanvas?: HTMLCanvasElement | null
): StampOutput {
  const w = 600;
  const h = drawingCanvas ? 410 : 285;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const accent = entry.isRejecting ? '#D97706' : '#059669';
  drawRoundedCard(ctx, w, h, '#FFFDF7', accent);

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 20px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `حرف ${entry.name} (${entry.letter}) — ${entry.isRejecting ? 'من الحروف الرافضة ⚠️' : 'حرف متصل 🤝'}`,
    w / 2,
    49
  );

  // 4 forms RTL
  const boxes = [
    { label: 'أول الكلمة', form: entry.forms.start, ex: entry.examples.start },
    { label: 'وسط الكلمة', form: entry.forms.middle, ex: entry.examples.middle },
    { label: 'آخر متصل', form: entry.forms.endConnected, ex: entry.examples.end },
    { label: 'منفصل', form: entry.forms.isolated, ex: entry.examples.isolated },
  ];
  const bw = 126;
  const gap = 14;
  const rightX = w - 24 - bw;
  boxes.forEach((b, idx) => {
    const bx = rightX - idx * (bw + gap);
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(bx, 86, bw, 134, 14);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 44px Cairo, Amiri, sans-serif';
    ctx.fillText(b.form, bx + bw / 2, 144);
    ctx.fillStyle = accent;
    ctx.font = '700 13px Cairo, sans-serif';
    ctx.fillText(b.label, bx + bw / 2, 178);
    ctx.fillStyle = '#475569';
    ctx.font = '600 13px Cairo, sans-serif';
    ctx.fillText(b.ex, bx + bw / 2, 204);
  });

  // Baseline note
  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.roundRect(18, 232, w - 36, 38, 10);
  ctx.fill();
  ctx.fillStyle = '#92400E';
  ctx.font = '700 14px Cairo, sans-serif';
  ctx.fillText(entry.baselineNote, w / 2, 256);

  if (drawingCanvas) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(24, 282, w - 48, 112, 12);
    ctx.fill();
    ctx.strokeStyle = '#F87171';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(34, 354);
    ctx.lineTo(w - 34, 354);
    ctx.stroke();
    ctx.drawImage(drawingCanvas, 24, 282, w - 48, 112);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 480,
    height: Math.round(h * 0.8),
    label: `حرف ${entry.name}`,
  };
}

export function createArabicRuleStamp(
  title: string,
  subtitle: string,
  rows: Array<{ heading: string; detail: string; example?: string }>,
  accentHex = '#0D9488'
): StampOutput {
  const safeRows = rows.slice(0, 6);
  const w = 700;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = '600 13px Cairo, sans-serif';
  const subtitleLines = wrapLines(probe, subtitle, w - 64).slice(0, 2);

  const rowLayouts = safeRows.map((r) => {
    probe.font = '800 15px Cairo, sans-serif';
    const headLines = wrapLines(probe, r.heading, r.example ? 410 : w - 72).slice(0, 2);
    probe.font = '600 14px Cairo, sans-serif';
    const detailLines = wrapLines(probe, r.detail, w - 72).slice(0, 4);
    const headerPart = Math.max(26, headLines.length * 20);
    const detailPart = detailLines.length * 21;
    const height = Math.max(64, 22 + headerPart + detailPart);
    return { row: r, headLines, detailLines, headerPart, height };
  });

  const headerH = 62 + subtitleLines.length * 20;
  const rowsTotalH = rowLayouts.reduce((acc, item) => acc + item.height + 10, 0);
  const h = headerH + 28 + rowsTotalH + 10;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFDF7', accentHex);

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, headerH, 14);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 20px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, w / 2, 46);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 13px Cairo, sans-serif';
  subtitleLines.forEach((ln, i) => {
    ctx.fillText(ln, w / 2, 70 + i * 19);
  });

  let cursorY = headerH + 28;
  rowLayouts.forEach(({ row: r, headLines, detailLines, headerPart, height }, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(18, cursorY, w - 36, height, 12);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.fillStyle = accentHex;
    ctx.font = '800 15px Cairo, sans-serif';
    headLines.forEach((ln, i) => {
      ctx.fillText(ln, w - 30, cursorY + 24 + i * 20);
    });

    if (r.example) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0369A1';
      ctx.font = '700 13px Cairo, Amiri, sans-serif';
      ctx.fillText(r.example, 30, cursorY + 24);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1E293B';
    ctx.font = '600 14px Cairo, sans-serif';
    detailLines.forEach((ln, i) => {
      ctx.fillText(ln, w - 30, cursorY + 26 + headerPart + i * 21);
    });

    cursorY += height + 10;
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 520,
    height: Math.round(h * 0.75),
    label: title,
  };
}

export function createPunctuationMarkStamp(mark: PunctuationMarkEntry): StampOutput {
  const w = 520;
  const h = 250;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFDF7', '#E11D48');

  ctx.fillStyle = '#BE123C';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 48, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 20px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`علامات الترقيم — ${mark.name}`, w / 2, 45);

  ctx.fillStyle = '#FFE4E6';
  ctx.beginPath();
  ctx.roundRect(w - 134, 80, 110, 100, 16);
  ctx.fill();
  ctx.fillStyle = '#9F1239';
  ctx.font = '800 54px Cairo, Amiri, sans-serif';
  ctx.fillText(mark.symbol, w - 79, 146);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 14px Cairo, sans-serif';
  mark.uses.slice(0, 2).forEach((u, idx) => {
    ctx.fillText(`• ${u.slice(0, 48)}`, w - 150, 108 + idx * 30);
  });

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(18, 192, w - 36, 42, 10);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369A1';
  ctx.font = '700 15px Cairo, Amiri, sans-serif';
  ctx.fillText(mark.example.slice(0, 62), w / 2, 219);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 420,
    height: 200,
    label: mark.name,
  };
}

export function createAdadPhraseStamp(
  num: number,
  phrase: string,
  countedState: string,
  adadIrab: string
): StampOutput {
  const w = 580;
  const h = 230;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFDF7', '#0284C7');

  ctx.fillStyle = '#0369A1';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 48, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 19px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`قاعدة العدد والمعدود — العدد (${num})`, w / 2, 45);

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 32px Cairo, Amiri, sans-serif';
  ctx.fillText(phrase, w / 2, 112);

  ctx.fillStyle = '#EFF6FF';
  ctx.beginPath();
  ctx.roundRect(20, 134, w - 40, 78, 12);
  ctx.fill();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E3A8A';
  ctx.font = '700 14px Cairo, sans-serif';
  ctx.fillText(`إعراب العدد: ${adadIrab.slice(0, 64)}`, w - 32, 162);
  ctx.fillStyle = '#0F766E';
  ctx.fillText(`المعدود: ${countedState.slice(0, 64)}`, w - 32, 192);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 460,
    height: 184,
    label: `العدد ${num}`,
  };
}

export function createBalaghaAnalyzerStamp(item: BalaghaAnalyzerItem): StampOutput {
  const w = 600;
  const h = 250;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFDF7', '#7C3AED');

  ctx.fillStyle = '#6D28D9';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 48, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 19px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${item.branch} — ${item.type}`, w / 2, 45);

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 24px Amiri, Cairo, sans-serif';
  ctx.fillText(item.sentence, w / 2, 110);

  ctx.fillStyle = '#F5F3FF';
  ctx.beginPath();
  ctx.roundRect(18, 134, w - 36, 98, 12);
  ctx.fill();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#4C1D95';
  ctx.font = '700 14px Cairo, sans-serif';
  const pillarLine = item.pillars
    ? `الأركان: المشبه (${item.pillars.mushabbah ?? '—'}) · المشبه به (${item.pillars.mushabbahBih ?? '—'})`
    : `النوع الفني: ${item.type}`;
  ctx.fillText(pillarLine.slice(0, 68), w - 30, 166);
  ctx.fillStyle = '#334155';
  ctx.fillText(`سر الجمال: ${item.secretOfBeauty.slice(0, 68)}`, w - 30, 204);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 480,
    height: 200,
    label: item.type,
  };
}

export function createArabicLexiconStamp(entry: ArabicLexiconEntry): StampOutput {
  const w = 580;
  const h = 280;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFDF7', '#059669');

  ctx.fillStyle = '#047857';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px Cairo, Amiri, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${entry.icon}  ${entry.word}  (${entry.pos})`, w / 2, 50);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 17px Cairo, sans-serif';
  ctx.fillText(`المعنى: ${entry.meaning.slice(0, 56)}`, w - 26, 108);

  ctx.fillStyle = '#065F46';
  ctx.font = '700 15px Cairo, sans-serif';
  ctx.fillText(`المرادف: ${entry.synonym}   |   المضاد: ${entry.antonym}`, w - 26, 146);
  ctx.fillStyle = '#0369A1';
  ctx.fillText(`${entry.singularOrPluralLabel}: ${entry.singularOrPluralValue}   |   النطق: ${entry.pronunciation}`, w - 26, 180);

  ctx.fillStyle = '#ECFDF5';
  ctx.beginPath();
  ctx.roundRect(18, 200, w - 36, 62, 12);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#064E3B';
  ctx.font = '700 16px Cairo, Amiri, sans-serif';
  ctx.fillText(`«${entry.example}»`, w / 2, 238);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 465,
    height: 224,
    label: entry.word,
  };
}

export function createPhonicsPatternStamp(pattern: EnglishPhonicsPattern): StampOutput {
  const w = 580;
  const h = 300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFFFF', '#7C3AED');

  ctx.fillStyle = '#6D28D9';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 54, 14);
  ctx.fill();
  const patternKindLabel =
    pattern.kind === 'digraph'
      ? 'صوت مركب'
      : pattern.kind === 'long_vowel'
      ? 'مد طويل'
      : 'صوت مع R';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 19px Plus Jakarta Sans, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${patternKindLabel}  ·  ${pattern.pattern}  (${pattern.phonetic})`, w / 2, 48);

  ctx.fillStyle = '#F5F3FF';
  ctx.beginPath();
  ctx.roundRect(22, 82, 185, 132, 16);
  ctx.fill();
  ctx.strokeStyle = '#DDD6FE';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#5B21B6';
  ctx.font = '800 54px Plus Jakarta Sans, sans-serif';
  ctx.fillText(pattern.pattern, 114, 152);
  ctx.fillStyle = '#64748B';
  ctx.font = '700 16px Plus Jakarta Sans, sans-serif';
  ctx.fillText(pattern.phonetic, 114, 188);

  ctx.fillStyle = '#EDE9FE';
  ctx.beginPath();
  ctx.roundRect(22, 226, 185, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#4C1D95';
  ctx.font = '700 13px Cairo, sans-serif';
  ctx.fillText(pattern.soundAr.slice(0, 30), 114, 259);

  pattern.words.slice(0, 3).forEach((wItem, idx) => {
    const wy = 82 + idx * 68;
    ctx.fillStyle = idx % 2 === 0 ? '#FAF5FF' : '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(224, wy, 334, 58, 12);
    ctx.fill();
    ctx.strokeStyle = '#E9D5FF';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(wItem.icon, 256, wy + 38);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 20px Plus Jakarta Sans, sans-serif';
    ctx.fillText(wItem.word, 286, wy + 29);
    ctx.fillStyle = '#64748B';
    ctx.font = '600 12px Plus Jakarta Sans, sans-serif';
    ctx.fillText(wItem.phonetic, 286, wy + 48);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#6D28D9';
    ctx.font = '700 15px Cairo, sans-serif';
    ctx.fillText(wItem.ar, 544, wy + 36);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 465,
    height: 240,
    label: `Phonics ${pattern.pattern}`,
  };
}

export function createArabicWordAssemblyStamp(
  word: string,
  tiles: ArabicWordConnectionTile[]
): StampOutput {
  const safeTiles = tiles.slice(0, 10);
  const bw = Math.min(82, Math.max(54, Math.floor(620 / Math.max(safeTiles.length, 1)) - 10));
  const gap = 10;
  const w = Math.max(560, 64 + safeTiles.length * (bw + gap));
  const h = 290;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFDF7', '#0D9488');

  ctx.fillStyle = '#0F766E';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 54, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 20px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`مصنع تحليل وتوصيل الكلمة: «${word}»`, w / 2, 48);

  const totalRowW = safeTiles.length * bw + Math.max(0, safeTiles.length - 1) * gap;
  const startRightX = w / 2 + totalRowW / 2 - bw;

  safeTiles.forEach((tile, idx) => {
    const bx = startRightX - idx * (bw + gap);
    ctx.fillStyle = tile.isRejecting ? '#FEF3C7' : '#ECFDF5';
    ctx.beginPath();
    ctx.roundRect(bx, 88, bw, 128, 12);
    ctx.fill();
    ctx.strokeStyle = tile.isRejecting ? '#D97706' : '#10B981';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 34px Cairo, Amiri, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tile.positionalForm, bx + bw / 2, 136);

    ctx.fillStyle = tile.isRejecting ? '#B45309' : '#047857';
    ctx.font = '700 11px Cairo, sans-serif';
    const connTag = tile.connectsRight && tile.connectsLeft
      ? 'يمين + يسار'
      : tile.connectsRight
      ? 'يمين فقط'
      : tile.connectsLeft
      ? 'يسار فقط'
      : 'منفصل';
    ctx.fillText(connTag, bx + bw / 2, 168);

    ctx.fillStyle = '#475569';
    ctx.font = '700 11px Cairo, sans-serif';
    ctx.fillText(tile.isRejecting ? 'رافض' : 'متصل', bx + bw / 2, 194);
  });

  const rejectingCount = safeTiles.filter((t) => t.isRejecting).length;
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(18, 232, w - 36, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.font = '700 14px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    rejectingCount > 0
      ? `عدد الحروف الرافضة: ${rejectingCount} (تتصل بما قبلها فقط وتنفصل عمّا بعدها)`
      : 'جميع حروف هذه الكلمة تتصل يميناً ويساراً حسب موضعها.',
    w / 2,
    257
  );

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: Math.round(w * 0.78),
    height: 226,
    label: `تحليل ${word}`,
  };
}

export function createSarfLabStamp(
  title: string,
  badge: string,
  headline: string,
  detail: string,
  tiles?: Array<{ ch: string; mapTo: string; kind: 'root' | 'extra' | 'dropped' }>
): StampOutput {
  const safeTiles = (tiles ?? []).slice(0, 8);
  const w = 620;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = '600 14px Cairo, sans-serif';
  const detailLines = wrapLines(probe, detail, w - 68).slice(0, 3);
  const tilesH = safeTiles.length > 0 ? 96 : 0;
  const h = 152 + tilesH + detailLines.length * 22;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawRoundedCard(ctx, w, h, '#FFFDF7', '#D97706');

  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, 52, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 18px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${title} — ${badge}`, w / 2, 46);

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 26px Cairo, Amiri, sans-serif';
  ctx.fillText(headline, w / 2, 102);

  if (safeTiles.length > 0) {
    const bw = Math.min(72, Math.floor((w - 60) / safeTiles.length) - 8);
    const gap = 8;
    const totalW = safeTiles.length * bw + (safeTiles.length - 1) * gap;
    const rightX = w / 2 + totalW / 2 - bw;
    safeTiles.forEach((t, idx) => {
      const bx = rightX - idx * (bw + gap);
      const bg = t.kind === 'root' ? '#FEF3C7' : t.kind === 'dropped' ? '#FFE4E6' : '#ECFDF5';
      const border = t.kind === 'root' ? '#F59E0B' : t.kind === 'dropped' ? '#FB7185' : '#10B981';
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(bx, 122, bw, 76, 10);
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 22px Cairo, Amiri, sans-serif';
      ctx.fillText(t.ch, bx + bw / 2, 154);

      ctx.fillStyle = '#475569';
      ctx.font = '700 13px Cairo, sans-serif';
      ctx.fillText(t.mapTo, bx + bw / 2, 182);
    });
  }

  const boxY = 122 + tilesH;
  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.roundRect(20, boxY, w - 40, detailLines.length * 22 + 20, 12);
  ctx.fill();
  ctx.fillStyle = '#78350F';
  ctx.font = '600 14px Cairo, sans-serif';
  ctx.textAlign = 'center';
  detailLines.forEach((ln, i) => {
    ctx.fillText(ln, w / 2, boxY + 24 + i * 22);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: 485,
    height: Math.round(h * 0.78),
    label: title,
  };
}
