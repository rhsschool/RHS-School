import { jsPDF } from 'jspdf';
import { BoardPage, ManipulativeElement } from '../types/whiteboard';
import { KIDS_THEME_URLS, drawBackgroundPattern, drawBoardFrame, renderInkLayerToCanvas, shouldUseAnonymousCors } from './canvasRenderer';
import { loadMovieCartoonBgPrefs } from '../data/movieCartoonBackgrounds';
import { formatNum, NumeralMode } from './numerals';

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    if (!src) {
      resolve();
      return;
    }
    const img = new Image();
    if (shouldUseAnonymousCors(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

function drawManipulativeForExport(
  ctx: CanvasRenderingContext2D,
  el: ManipulativeElement,
  numeralMode: NumeralMode
) {
  ctx.save();
  ctx.globalAlpha = el.opacity;
  const cx = el.x + el.width / 2;
  const cy = el.y + el.height / 2;
  if (el.rotation) {
    ctx.translate(cx, cy);
    ctx.rotate((el.rotation * Math.PI) / 180);
    ctx.translate(-cx, -cy);
  }

  if (el.kind === 'base10-unit') {
    ctx.fillStyle = '#60A5FA';
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(el.x, el.y, el.width, el.height, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 13px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatNum(1, numeralMode), cx, cy);
  } else if (el.kind === 'base10-rod') {
    ctx.fillStyle = '#34D399';
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(el.x, el.y, el.width, el.height, 6);
    ctx.fill();
    ctx.stroke();
    const cellH = el.height / 10;
    ctx.beginPath();
    for (let i = 1; i < 10; i++) {
      ctx.moveTo(el.x, el.y + i * cellH);
      ctx.lineTo(el.x + el.width, el.y + i * cellH);
    }
    ctx.stroke();
  } else if (el.kind === 'base10-flat') {
    ctx.fillStyle = '#FB923C';
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(el.x, el.y, el.width, el.height, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(194,65,12,0.45)';
    ctx.lineWidth = 1;
    const cw = el.width / 10;
    const ch = el.height / 10;
    ctx.beginPath();
    for (let i = 1; i < 10; i++) {
      ctx.moveTo(el.x + i * cw, el.y);
      ctx.lineTo(el.x + i * cw, el.y + el.height);
      ctx.moveTo(el.x, el.y + i * ch);
      ctx.lineTo(el.x + el.width, el.y + i * ch);
    }
    ctx.stroke();
  } else if (el.kind === 'base10-thousand') {
    const pad = 12;
    const w = el.width - pad;
    const h = el.height - pad;
    ctx.fillStyle = '#E9D5FF';
    ctx.strokeStyle = '#6B21A8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(el.x + pad, el.y, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#A855F7';
    ctx.beginPath();
    ctx.roundRect(el.x, el.y + pad, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatNum(1000, numeralMode), el.x + w / 2, el.y + pad + h / 2);
  } else if (el.kind === 'ten-frame') {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(el.x, el.y, el.width, el.height, 14);
    ctx.fill();
    ctx.stroke();
    const padX = 12;
    const padY = 12;
    const cols = 5;
    const rows = 2;
    const cellW = (el.width - padX * 2) / cols;
    const cellH = (el.height - padY * 2) / rows;
    const cells = el.cells || Array(10).fill(0);
    for (let idx = 0; idx < 10; idx++) {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const bx = el.x + padX + c * cellW + 2;
      const by = el.y + padY + r * cellH + 2;
      const bw = cellW - 4;
      const bh = cellH - 4;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, bw, bh);
      if (cells[idx] === 1 || cells[idx] === 2) {
        ctx.fillStyle = cells[idx] === 1 ? '#EF4444' : '#3B82F6';
        ctx.beginPath();
        ctx.arc(bx + bw / 2, by + bh / 2, Math.min(bw, bh) * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (el.kind === 'number-line') {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(el.x, el.y, el.width, el.height, 14);
    ctx.fill();
    ctx.stroke();
    const min = el.min ?? 0;
    const max = el.max ?? 10;
    const step = Math.max(1, el.step ?? 1);
    const axisY = el.y + el.height * 0.66;
    const left = el.x + 28;
    const right = el.x + el.width - 28;
    const span = Math.max(1, max - min);
    const toX = (v: number) => left + ((v - min) / span) * (right - left);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(left - 8, axisY);
    ctx.lineTo(right + 8, axisY);
    ctx.stroke();

    for (const j of el.jumps || []) {
      const x1 = toX(j.from);
      const x2 = toX(j.to);
      ctx.strokeStyle = j.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x1, axisY);
      ctx.quadraticCurveTo((x1 + x2) / 2, el.y + 18, x2, axisY);
      ctx.stroke();
    }

    ctx.fillStyle = '#1E293B';
    ctx.font = '700 11px IBM Plex Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let v = min; v <= max; v += step) {
      const tx = toX(v);
      ctx.beginPath();
      ctx.moveTo(tx, axisY - 6);
      ctx.lineTo(tx, axisY + 6);
      ctx.stroke();
      ctx.fillText(formatNum(v, numeralMode), tx, axisY + 10);
    }
  } else if (el.kind === 'abacus') {
    const frameStyle = el.abacusFrameStyle ?? 'ebony-rainbow';
    const beadShape = el.abacusBeadShape ?? 'soroban';
    const openBack = el.abacusOpenBack ?? true;
    const frameFill =
      frameStyle === 'ebony-rainbow'
        ? '#1B1E24'
        : frameStyle === 'maple'
        ? '#B45309'
        : frameStyle === 'bamboo'
        ? '#826114'
        : frameStyle === 'pastel'
        ? '#0284C7'
        : frameStyle === 'modern'
        ? '#1E293B'
        : '#5C220D';
    const plateFill =
      frameStyle === 'pastel' ? '#F0F9FF' : frameStyle === 'modern' || frameStyle === 'ebony-rainbow' ? '#F8FAFC' : '#FEF3C7';

    ctx.fillStyle = frameFill;
    ctx.strokeStyle =
      frameStyle === 'ebony-rainbow'
        ? '#07080B'
        : frameStyle === 'pastel'
        ? '#0369A1'
        : frameStyle === 'modern'
        ? '#020617'
        : '#3B1506';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(el.x, el.y, el.width, el.height, 14);
    ctx.fill();
    ctx.stroke();

    if (openBack) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.roundRect(el.x + 10, el.y + 10, el.width - 20, el.height - 20, 8);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = plateFill;
      ctx.beginPath();
      ctx.roundRect(el.x + 10, el.y + 10, el.width - 20, el.height - 20, 8);
      ctx.fill();
    }

    const rainbowExportCols = [
      { fill: '#EAB308', stroke: '#92400E' },
      { fill: '#DC2626', stroke: '#7F1D1D' },
      { fill: '#16A34A', stroke: '#14532D' },
      { fill: '#F97316', stroke: '#9A3412' },
      { fill: '#DC2626', stroke: '#7F1D1D' },
      { fill: '#2563EB', stroke: '#1E3A8A' },
      { fill: '#E2E8F0', stroke: '#64748B' },
    ];
    const cols = el.columns || [];
    const barY = el.y + el.height * 0.34;
    const colW = (el.width - 28) / Math.max(1, cols.length);
    const beadHalfW = Math.max(4.5, Math.min(13, colW * 0.42));
    const beadMidHalfW = Math.max(2.5, beadHalfW * 0.54);
    cols.forEach((col, i) => {
      const rx = el.x + 14 + i * colW + colW / 2;
      ctx.fillStyle =
        frameStyle === 'ebony-rainbow'
          ? '#E7DAB0'
          : frameStyle === 'pastel' || frameStyle === 'modern'
          ? '#94A3B8'
          : '#A16207';
      ctx.fillRect(rx - 1.75, el.y + 10, 3.5, el.height - 20);

      const colPalette = rainbowExportCols[i % rainbowExportCols.length];
      const drawExportBead = (bx: number, by: number, isHeavenBead: boolean, active: boolean) => {
        const fill =
          frameStyle === 'ebony-rainbow' || frameStyle === 'pastel'
            ? colPalette.fill
            : frameStyle === 'modern'
            ? isHeavenBead
              ? '#2563EB'
              : '#0EA5E9'
            : isHeavenBead
            ? active
              ? '#E11D48'
              : '#9F1239'
            : active
            ? '#F59E0B'
            : '#B45309';
        ctx.fillStyle = fill;
        ctx.strokeStyle =
          frameStyle === 'ebony-rainbow' || frameStyle === 'pastel'
            ? colPalette.stroke
            : frameStyle === 'modern'
            ? '#1E3A8A'
            : isHeavenBead
            ? '#4C0519'
            : '#451A03';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        if (beadShape === 'round') {
          ctx.arc(bx, by, Math.min(9, beadHalfW * 0.85), 0, Math.PI * 2);
        } else if (beadShape === 'soroban' || beadShape === 'gem') {
          ctx.moveTo(bx - beadHalfW, by);
          ctx.lineTo(bx - beadMidHalfW, by - 7);
          ctx.lineTo(bx + beadMidHalfW, by - 7);
          ctx.lineTo(bx + beadHalfW, by);
          ctx.lineTo(bx + beadMidHalfW, by + 7);
          ctx.lineTo(bx - beadMidHalfW, by + 7);
          ctx.closePath();
        } else {
          ctx.ellipse(bx, by, beadHalfW, 7, 0, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();
      };

      // Heaven bead
      drawExportBead(rx, col.heaven ? barY - 12 : el.y + 28, true, col.heaven);
      // Earth beads
      for (let b = 0; b < 4; b++) {
        const active = b < col.earth;
        const by = active ? barY + 18 + b * 17 : el.y + el.height - 24 - (3 - b) * 17;
        drawExportBead(rx, by, false, active);
      }
    });

    ctx.fillStyle =
      frameStyle === 'ebony-rainbow' || frameStyle === 'pastel'
        ? '#F8FAFC'
        : frameStyle === 'modern'
        ? '#0F172A'
        : '#290F03';
    ctx.fillRect(el.x + 10, barY, el.width - 20, 6);
  } else if (el.kind === 'clock') {
    const hour = el.clockHour ?? 10;
    const minute = el.clockMinute ?? 15;
    const ampm = el.clockAmPm ?? 'AM';
    const clkNumMode = el.numeralMode ?? numeralMode;

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#C7D2FE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(el.x, el.y, el.width, el.height, 16);
    ctx.fill();
    ctx.stroke();

    const dialR = Math.min(el.width - 36, el.height - 96) * 0.48;
    const dialCx = el.x + el.width / 2;
    const dialCy = el.y + 34 + dialR;

    // Bezel & dial
    ctx.fillStyle = '#4F46E5';
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, dialR + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, dialR, 0, Math.PI * 2);
    ctx.fill();

    // Ticks
    for (let m = 0; m < 60; m++) {
      const a = ((m * 6 - 90) * Math.PI) / 180;
      const isHr = m % 5 === 0;
      const r1 = dialR * (isHr ? 0.84 : 0.9);
      const r2 = dialR * 0.96;
      ctx.strokeStyle = isHr ? '#0F172A' : '#94A3B8';
      ctx.lineWidth = isHr ? 1.8 : 0.8;
      ctx.beginPath();
      ctx.moveTo(dialCx + r1 * Math.cos(a), dialCy + r1 * Math.sin(a));
      ctx.lineTo(dialCx + r2 * Math.cos(a), dialCy + r2 * Math.sin(a));
      ctx.stroke();
    }

    // Hour numbers
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 ${Math.round(dialR * 0.19)}px Cairo, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const hr = i === 0 ? 12 : i;
      const a = ((i * 30 - 90) * Math.PI) / 180;
      ctx.fillText(
        formatNum(hr, clkNumMode),
        dialCx + dialR * 0.7 * Math.cos(a),
        dialCy + dialR * 0.7 * Math.sin(a)
      );
    }

    // Hour hand
    const hAngle = (((hour % 12) + minute / 60) * 30 - 90) * (Math.PI / 180);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dialCx, dialCy);
    ctx.lineTo(dialCx + dialR * 0.5 * Math.cos(hAngle), dialCy + dialR * 0.5 * Math.sin(hAngle));
    ctx.stroke();

    // Minute hand
    const mAngle = (minute * 6 - 90) * (Math.PI / 180);
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(dialCx, dialCy);
    ctx.lineTo(dialCx + dialR * 0.76 * Math.cos(mAngle), dialCy + dialR * 0.76 * Math.sin(mAngle));
    ctx.stroke();

    // Center cap
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, 5, 0, Math.PI * 2);
    ctx.fill();

    // Digital badge
    if (el.clockShowDigital !== false) {
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(el.x + 18, el.y + el.height - 50, el.width - 36, 36, 10);
      ctx.fill();
      ctx.fillStyle = '#FCD34D';
      ctx.font = '800 18px IBM Plex Mono, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const timeLabel = `${formatNum(String(hour).padStart(2, '0'), clkNumMode)}:${formatNum(
        String(minute).padStart(2, '0'),
        clkNumMode
      )} ${ampm}`;
      ctx.fillText(timeLabel, cx, el.y + el.height - 32);
    }
  }

  ctx.restore();
}

export async function renderPageToOffscreenCanvas(
  page: BoardPage,
  width: number,
  height: number,
  darkMode: boolean,
  numeralMode: NumeralMode
): Promise<HTMLCanvasElement> {
  const preloadQueue: Promise<void>[] = [];
  if (page.customBgSrc) {
    preloadQueue.push(preloadImage(page.customBgSrc));
  }
  const themeImgUrl = KIDS_THEME_URLS[page.kidsTheme];
  if (themeImgUrl) {
    preloadQueue.push(preloadImage(themeImgUrl));
  }
  for (const el of page.elements) {
    if (el.type === 'image' && el.src) {
      preloadQueue.push(preloadImage(el.src));
    }
  }
  if (preloadQueue.length > 0) {
    await Promise.all(preloadQueue);
  }

  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resolve(canvas);
      return;
    }

    const identityCam = { panX: 0, panY: 0, zoom: 1 };
    drawBackgroundPattern(
      ctx,
      width,
      height,
      identityCam,
      page.backgroundColor,
      page.layout,
      page.kidsTheme,
      darkMode,
      numeralMode,
      undefined,
      page.customBgSrc,
      page.customBgFit ?? 'contain',
      page.customBgOpacity ?? 1,
      page.customBgBox,
      page.kidsThemeOpacity ?? 1,
      Boolean(page.showGridOverlay),
      page.gridDensity || 'medium',
      page.kidsThemeFit ?? 'adaptive',
      page.lineColor,
      page.accentLineColor,
      undefined,
      page.backgroundOpacity ?? 1,
      loadMovieCartoonBgPrefs().overlayDimmer,
      loadMovieCartoonBgPrefs().dimmerTone,
      page.lineWidth ?? 1,
      page.showLayoutLines !== false,
      page.showMarginLine !== false
    );

    const inkCanvas = document.createElement('canvas');
    inkCanvas.width = width;
    inkCanvas.height = height;
    const inkCtx = inkCanvas.getContext('2d');
    if (inkCtx) {
      renderInkLayerToCanvas(inkCtx, page.elements, identityCam, false);
      ctx.drawImage(inkCanvas, 0, 0);
    }

    // Draw sticky notes & math manipulatives onto exported canvas so nothing is missed
    for (const el of page.elements) {
      if (el.type === 'sticky') {
        ctx.save();
        ctx.globalAlpha = el.opacity;
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        if (el.rotation) {
          ctx.translate(cx, cy);
          ctx.rotate((el.rotation * Math.PI) / 180);
          ctx.translate(-cx, -cy);
        }
        ctx.fillStyle = el.bgColor;
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.width, el.height, 12);
        ctx.fill();
        ctx.fillStyle = el.textColor;
        const fSize = el.fontSize || 16;
        ctx.font = `600 ${fSize}px Cairo, sans-serif`;
        ctx.textBaseline = 'top';
        const isArabic = /[\u0600-\u06FF]/.test(el.text);
        ctx.textAlign = isArabic ? 'right' : 'left';
        const textX = isArabic ? el.x + el.width - 14 : el.x + 14;
        const maxLineW = Math.max(40, el.width - 28);
        const wrappedLines: string[] = [];
        for (const para of el.text.split('\n')) {
          const words = para.split(/\s+/);
          let current = '';
          for (const word of words) {
            const candidate = current ? `${current} ${word}` : word;
            if (ctx.measureText(candidate).width <= maxLineW) {
              current = candidate;
            } else {
              if (current) wrappedLines.push(current);
              current = word;
            }
          }
          wrappedLines.push(current);
        }
        const maxVisibleLines = Math.max(1, Math.floor((el.height - 42) / (fSize * 1.45)));
        wrappedLines.slice(0, maxVisibleLines).forEach((line, i) => {
          ctx.fillText(line, textX, el.y + 32 + i * (fSize * 1.45), maxLineW);
        });
        ctx.restore();
      } else if (el.type === 'manipulative') {
        drawManipulativeForExport(ctx, el, numeralMode);
      } else if (el.type === 'audio' || el.type === 'document') {
        ctx.save();
        ctx.globalAlpha = el.opacity;
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        if (el.rotation) {
          ctx.translate(cx, cy);
          ctx.rotate((el.rotation * Math.PI) / 180);
          ctx.translate(-cx, -cy);
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = el.type === 'audio' ? '#6366F1' : '#0EA5E9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.width, el.height, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = el.type === 'audio' ? '#EEF2FF' : '#F0F9FF';
        ctx.beginPath();
        ctx.roundRect(el.x + 1, el.y + 1, el.width - 2, 36, [13, 13, 0, 0]);
        ctx.fill();

        ctx.fillStyle = '#0F172A';
        ctx.font = '700 13px Cairo, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        const badge = el.type === 'audio' ? '♫ ' : `[${(el.ext || 'DOC').toUpperCase()}] `;
        ctx.fillText(`${badge}${el.title}`.slice(0, 42), el.x + 14, el.y + 19, Math.max(40, el.width - 28));

        if (el.type === 'audio') {
          ctx.strokeStyle = '#6366F1';
          ctx.lineWidth = 3;
          const barY = el.y + el.height * 0.62;
          ctx.beginPath();
          ctx.moveTo(el.x + 56, barY);
          ctx.lineTo(el.x + el.width - 24, barY);
          ctx.stroke();
          ctx.fillStyle = '#4F46E5';
          ctx.beginPath();
          ctx.arc(el.x + 32, barY, 14, 0, Math.PI * 2);
          ctx.fill();
        } else if (el.previewText) {
          ctx.fillStyle = '#334155';
          ctx.font = '500 12px Cairo, sans-serif';
          ctx.textBaseline = 'top';
          el.previewText
            .split('\n')
            .slice(0, Math.max(2, Math.floor((el.height - 56) / 18)))
            .forEach((line, idx) => {
              ctx.fillText(line.slice(0, 60), el.x + 14, el.y + 46 + idx * 18, Math.max(40, el.width - 28));
            });
        }
        ctx.restore();
      } else if (el.type === 'mathWidget') {
        ctx.save();
        ctx.globalAlpha = el.opacity;
        const h = el.minimized ? 44 : el.height;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#4F46E5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.width, h, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#EEF2FF';
        ctx.beginPath();
        ctx.roundRect(el.x + 1, el.y + 1, el.width - 2, 36, [13, 13, 0, 0]);
        ctx.fill();

        ctx.fillStyle = '#1E1B4B';
        ctx.font = '800 13px Cairo, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        const label = `${el.icon || '🧮'} ${el.titleAr || el.titleEn}`.slice(0, 48);
        ctx.fillText(label, el.x + 14, el.y + 19, Math.max(40, el.width - 28));
        ctx.restore();
      }
    }

    drawBoardFrame(ctx, width, height, page.boardFrame);

    setTimeout(() => resolve(canvas), 40);
  });
}

export async function exportPageAsImage(
  page: BoardPage,
  format: 'png' | 'jpeg',
  width: number,
  height: number,
  darkMode: boolean,
  numeralMode: NumeralMode,
  filenamePrefix = 'rhs-school-whiteboard'
) {
  const canvas = await renderPageToOffscreenCanvas(page, width, height, darkMode, numeralMode);
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const dataUrl = canvas.toDataURL(mime, 0.95);
  const link = document.createElement('a');
  link.download = `${filenamePrefix}-${page.name}.${format === 'png' ? 'png' : 'jpg'}`;
  link.href = dataUrl;
  link.click();
}

export async function exportPagesAsPDF(
  pages: BoardPage[],
  width: number,
  height: number,
  darkMode: boolean,
  numeralMode: NumeralMode
) {
  const orientation = width >= height ? 'landscape' : 'portrait';
  const doc = new jsPDF({
    orientation,
    unit: 'px',
    format: [width, height],
  });

  for (let i = 0; i < pages.length; i++) {
    if (i > 0) doc.addPage([width, height], orientation);
    const canvas = await renderPageToOffscreenCanvas(pages[i], width, height, darkMode, numeralMode);
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    doc.addImage(imgData, 'JPEG', 0, 0, width, height);
  }

  doc.save('rhs-school-whiteboard.pdf');
}

export function saveProjectJson(pages: BoardPage[]) {
  const payload = {
    version: 1,
    app: "سبورة RHS school للمدربة رضوى الشافعي — Tr. Radwa El-Shafe'y",
    exportedAt: new Date().toISOString(),
    pages: pages.map((p) => ({
      ...p,
      history: [p.elements],
      historyIndex: 0,
    })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rhs-school-whiteboard-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
