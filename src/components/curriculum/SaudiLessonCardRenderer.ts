import {
  SaudiChapter,
  SaudiGrade,
  SaudiLesson,
  SaudiTerm,
} from '../../data/saudiCurriculum';
import { formatNum, NumeralMode } from '../../utils/numerals';

interface RenderSaudiLessonCardOptions {
  grade: SaudiGrade;
  term: SaudiTerm;
  chapter: SaudiChapter;
  lesson: SaudiLesson;
  numeralMode: NumeralMode;
  darkMode: boolean;
}

function wrapRtlLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a crisp high-DPI PNG data URL of a Saudi Math lesson explanation card
 * ready for live annotation on the interactive whiteboard.
 */
export function renderSaudiLessonCardDataUrl({
  grade,
  term,
  chapter,
  lesson,
  numeralMode,
  darkMode,
}: RenderSaudiLessonCardOptions): string {
  const width = 900;
  const paddingX = 48;
  const maxTextWidth = width - paddingX * 2 - 48;

  const dpr = 2;
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');

  const titleText = formatNum(lesson.titleAr, numeralMode);
  const explanationText = formatNum(lesson.explanationAr, numeralMode);
  const breadcrumbText = formatNum(
    `المنهج السعودي ١٤٤٨هـ · ${grade.titleAr} · ${term.titleAr} · ${chapter.numberLabelAr}: ${chapter.titleAr}`,
    numeralMode
  );
  const footerText = formatNum(
    'سبورة أ. رضوى الشافعي · بطاقة شرح تفاعلية جاهزة للكتابة والتوضيح',
    numeralMode
  );

  let titleLines = [titleText];
  let expLines = [explanationText];

  if (mctx) {
    mctx.font = '900 32px Cairo, "Segoe UI", Tahoma, sans-serif';
    titleLines = wrapRtlLines(mctx, titleText, width - paddingX * 2 - 20);
    mctx.font = '700 24px Cairo, "Segoe UI", Tahoma, sans-serif';
    expLines = wrapRtlLines(mctx, explanationText, maxTextWidth);
  }

  const titleHeight = titleLines.length * 44;
  const expBoxHeight = Math.max(120, expLines.length * 38 + 64);
  const height = 165 + titleHeight + expBoxHeight + 86;

  const canvas = document.createElement('canvas');
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(dpr, dpr);

  // Outer Card Background
  drawRoundedRect(ctx, 8, 8, width - 16, height - 16, 28);
  ctx.fillStyle = darkMode ? '#0f172a' : '#ffffff';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = darkMode ? '#334155' : '#cbd5e1';
  ctx.stroke();

  // Top Accent Header Band
  ctx.save();
  drawRoundedRect(ctx, 8, 8, width - 16, 86, 28);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, 8, width, 94);
  grad.addColorStop(0, grade.accentFrom);
  grad.addColorStop(1, grade.accentTo);
  ctx.fillStyle = grad;
  ctx.fillRect(8, 8, width - 16, 86);
  ctx.restore();

  // Square bottom corners of header strip for crisp transition
  ctx.fillStyle = gradOrSolid(ctx, grade.accentFrom, grade.accentTo, width);
  ctx.fillRect(8, 66, width - 16, 28);

  // Header Breadcrumb (RTL)
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px Cairo, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(breadcrumbText, width - paddingX, 51, width - paddingX * 2 - 64);

  // Icon badge on top-left
  ctx.font = '400 34px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(lesson.icon, paddingX, 53);

  // Lesson Title
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = darkMode ? '#f8fafc' : '#0f172a';
  ctx.font = '900 32px Cairo, "Segoe UI", Tahoma, sans-serif';
  let cursorY = 122;
  for (const line of titleLines) {
    ctx.fillText(line, width - paddingX, cursorY);
    cursorY += 44;
  }

  cursorY += 16;

  // Explanation Box
  drawRoundedRect(ctx, paddingX, cursorY, width - paddingX * 2, expBoxHeight, 20);
  ctx.fillStyle = darkMode ? '#1e293b' : '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = darkMode ? '#475569' : '#e2e8f0';
  ctx.stroke();

  // Accent right bar inside explanation box
  drawRoundedRect(ctx, width - paddingX - 10, cursorY + 14, 6, expBoxHeight - 28, 3);
  ctx.fillStyle = grade.accentFrom;
  ctx.fill();

  // Label "ملخص وشرح الدرس"
  ctx.fillStyle = grade.accentFrom;
  ctx.font = '800 17px Cairo, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('ملخص وفكرة الدرس:', width - paddingX - 28, cursorY + 18);

  // Explanation text lines
  ctx.fillStyle = darkMode ? '#e2e8f0' : '#1e293b';
  ctx.font = '700 24px Cairo, "Segoe UI", Tahoma, sans-serif';
  let expY = cursorY + 52;
  for (const line of expLines) {
    ctx.fillText(line, width - paddingX - 28, expY);
    expY += 38;
  }

  // Footer Watermark
  ctx.fillStyle = darkMode ? '#94a3b8' : '#64748b';
  ctx.font = '700 15px Cairo, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(footerText, width - paddingX, height - 44);

  return canvas.toDataURL('image/png');
}

function gradOrSolid(
  ctx: CanvasRenderingContext2D,
  from: string,
  to: string,
  width: number
): CanvasGradient {
  const g = ctx.createLinearGradient(0, 0, width, 0);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  return g;
}

/** Formats clean editable whiteboard text for the lesson */
export function formatSaudiLessonForBoardText(
  grade: SaudiGrade,
  chapter: SaudiChapter,
  lesson: SaudiLesson,
  numeralMode: NumeralMode
): string {
  return formatNum(
    `📘 ${lesson.titleAr}\n(${grade.titleAr} - ${chapter.numberLabelAr}: ${chapter.titleAr})\n\n${lesson.explanationAr}`,
    numeralMode
  );
}
