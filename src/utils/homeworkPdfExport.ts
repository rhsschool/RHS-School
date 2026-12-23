import { jsPDF } from 'jspdf';
import { Language } from '../i18n';
import { LessonPathwayBundle, LessonPathwayContext } from '../data/lessonPathwayTypes';
import { formatNum, NumeralMode } from './numerals';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxW && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function exportLessonSheetAsA4Pdf(
  lesson: LessonPathwayContext,
  bundle: LessonPathwayBundle,
  language: Language,
  numeralMode: NumeralMode,
  includeAnswerKey: boolean
) {
  const isAr = language === 'ar';
  // A4 at ~150 DPI: 1240 x 1754 px
  const W = 1240;
  const H = 1754;
  const pages: HTMLCanvasElement[] = [];

  const createPageCanvas = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, W - 64, H - 64);
    pages.push(c);
    return ctx;
  };

  let ctx = createPageCanvas();
  let y = 80;
  const marginX = 68;
  const contentW = W - marginX * 2;

  const ensureSpace = (needed: number) => {
    if (y + needed > H - 80) {
      ctx = createPageCanvas();
      y = 80;
    }
  };

  const drawTextLine = (
    text: string,
    opts: { size?: number; bold?: boolean; color?: string; indent?: number } = {}
  ) => {
    const size = opts.size ?? 22;
    const bold = opts.bold ?? false;
    const color = opts.color ?? '#0F172A';
    const indent = opts.indent ?? 0;
    ctx.font = `${bold ? '800' : '600'} ${size}px Cairo, Plus Jakarta Sans, sans-serif`;
    ctx.fillStyle = color;
    ctx.direction = isAr ? 'rtl' : 'ltr';
    ctx.textAlign = isAr ? 'right' : 'left';
    const lines = wrapLines(ctx, formatNum(text, numeralMode), contentW - indent);
    const startX = isAr ? W - marginX - indent : marginX + indent;
    for (const ln of lines) {
      ensureSpace(size + 14);
      ctx.fillText(ln, startX, y);
      y += size + 12;
    }
  };

  // Header Banner
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(marginX, y - 34, contentW, 118, 16);
  ctx.fill();

  ctx.font = '800 30px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(
    formatNum(isAr ? lesson.titleAr : lesson.titleEn, numeralMode),
    isAr ? W - marginX - 24 : marginX + 24,
    y + 12
  );

  ctx.font = '700 18px Cairo, Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = '#93C5FD';
  ctx.fillText(
    formatNum(
      isAr
        ? `${lesson.gradeLabelAr} · ${lesson.termLabelAr} · ${bundle.homework.versionLabelAr} · ${bundle.countryTagAr}`
        : `${lesson.gradeLabelEn} · ${lesson.termLabelEn} · ${bundle.homework.versionLabelEn} · ${bundle.countryTagEn}`,
      numeralMode
    ),
    isAr ? W - marginX - 24 : marginX + 24,
    y + 52
  );

  y += 120;

  // 1-Page Lesson Summary section
  drawTextLine(
    isAr ? 'أولاً: ملخص قوانين ومفاهيم الدرس' : 'Part 1: Lesson Rules & Summary',
    { size: 25, bold: true, color: '#0284C7' }
  );
  y += 4;
  for (const law of isAr ? bundle.summary.keyLawsAr : bundle.summary.keyLawsEn) {
    drawTextLine(`• ${law.label}: ${law.value}`, { size: 20, color: '#1E293B', indent: 12 });
  }
  y += 16;

  // Homework Questions
  drawTextLine(
    isAr
      ? `ثانياً: الواجب المنزلي الشامل (${bundle.homework.versionLabelAr})`
      : `Part 2: Comprehensive Homework (${bundle.homework.versionLabelEn})`,
    { size: 25, bold: true, color: '#059669' }
  );
  drawTextLine(isAr ? bundle.homework.coverageNoteAr : bundle.homework.coverageNoteEn, {
    size: 18,
    color: '#475569',
  });
  y += 10;

  let prevSec = '';
  bundle.homework.items.forEach((item, idx) => {
    const sec = isAr ? item.sectionAr : item.sectionEn;
    if (sec !== prevSec) {
      prevSec = sec;
      ensureSpace(60);
      y += 8;
      drawTextLine(sec, { size: 22, bold: true, color: '#4338CA' });
    }
    const qText = `${idx + 1}) ${isAr ? item.questionAr : item.questionEn}${item.formula ? `   [ ${item.formula} ]` : ''}`;
    drawTextLine(qText, { size: 20, bold: true, color: '#0F172A', indent: 10 });
    if (item.options && item.options.length > 0) {
      const optsLine = item.options
        .map((o, oi) => `(${String.fromCharCode(65 + oi)}) ${isAr ? o.labelAr : o.labelEn}`)
        .join('     ');
      drawTextLine(optsLine, { size: 18, color: '#334155', indent: 26 });
    } else {
      y += 28;
    }
    y += 8;
  });

  if (includeAnswerKey) {
    ctx = createPageCanvas();
    y = 80;
    drawTextLine(
      isAr ? 'نموذج الإجابة التفصيلي (للمعلمة)' : 'Detailed Answer Key (Teacher Copy)',
      { size: 28, bold: true, color: '#B45309' }
    );
    y += 10;
    bundle.homework.items.forEach((item, idx) => {
      const ans = isAr ? item.answerAr : item.answerEn;
      drawTextLine(`${idx + 1}) ${isAr ? 'الإجابة:' : 'Answer:'} ${ans}`, {
        size: 20,
        bold: true,
        color: '#047857',
      });
      const steps = isAr ? item.solutionStepsAr : item.solutionStepsEn;
      steps.forEach((st) => {
        drawTextLine(`— ${st}`, { size: 18, color: '#334155', indent: 18 });
      });
      y += 8;
    });
  }

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();
  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);
  });

  const safeName = (lesson.titleEn || lesson.id).replace(/[^a-z0-9-_]+/gi, '_').slice(0, 42);
  pdf.save(`homework_${safeName}.pdf`);
}
