import React from 'react';
import { X, Box, Grid, ArrowRightLeft, Calculator, GripVertical, Clock, PieChart } from 'lucide-react';
import { BoardElement, ManipulativeElement } from '../types/whiteboard';
import { formatNum, NumeralMode } from '../utils/numerals';
import { Language, TRANSLATIONS } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import { computeSorobanGeometry } from '../utils/sorobanLayout';

function createFractionVisualDataUrl(isAr: boolean): string {
  const c = document.createElement('canvas');
  c.width = 520;
  c.height = 240;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, c.width, c.height, 20);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

  const circles = [
    { cx: 95, parts: 2, filled: 1, color: '#0EA5E9', label: '1/2' },
    { cx: 215, parts: 3, filled: 2, color: '#10B981', label: '2/3' },
    { cx: 335, parts: 4, filled: 3, color: '#F59E0B', label: '3/4' },
  ];
  circles.forEach(({ cx, parts, filled, color, label }) => {
    const cy = 92;
    const r = 46;
    for (let i = 0; i < parts; i++) {
      const a0 = -Math.PI / 2 + (i * Math.PI * 2) / parts;
      const a1 = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / parts;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = i < filled ? color : '#F1F5F9';
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 18px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, 166);
  });

  // Fraction bar (4 segments)
  const bx = 408;
  const by = 48;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < 3 ? '#8B5CF6' : '#F1F5F9';
    ctx.fillRect(bx, by + i * 26, 82, 22);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by + i * 26, 82, 22);
  }
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 15px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(isAr ? 'شريط الكسور' : 'Fraction Bar', 449, 174);

  ctx.fillStyle = '#64748B';
  ctx.font = '700 13px Cairo, sans-serif';
  ctx.fillText(isAr ? 'دوائر وأشرطة الكسور التفاعلية' : 'Fraction Circles & Bars', c.width / 2, 214);
  return c.toDataURL('image/png');
}

interface MathManipulativesModalProps {
  visible: boolean;
  onClose: () => void;
  elements: BoardElement[];
  numeralMode: NumeralMode;
  language: Language;
  getSpawnOrigin?: () => { x: number; y: number };
  getViewportSize?: () => { width: number; height: number };
  onAddManipulative: (el: ManipulativeElement) => void;
  onInsertFractionVisual?: (dataUrl: string, width: number, height: number, label: string) => void;
  onToggleCoordinateGrid?: () => void;
}

export function createManipulativeElement(
  kind: ManipulativeElement['kind'],
  existingCount = 0,
  spawnOrigin?: { x: number; y: number },
  overrides?: Partial<ManipulativeElement>,
  viewportSize?: { width: number; height: number }
): ManipulativeElement {
  const viewW = viewportSize?.width ?? (typeof window !== 'undefined' ? window.innerWidth : 1200);
  const viewH = viewportSize?.height ?? (typeof window !== 'undefined' ? window.innerHeight : 760);
  const isCompact = viewW < 640;
  const availW = Math.max(240, viewW - (isCompact ? 24 : 56));
  const availH = Math.max(240, viewH - (isCompact ? 104 : 96));

  const offset = (existingCount % 6) * (isCompact ? 12 : 22);
  const cx = spawnOrigin?.x ?? viewW / 2;
  const cy = spawnOrigin?.y ?? availH / 2;

  if (kind === 'base10-unit') {
    const sz = isCompact ? 34 : 42;
    return {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: 'manipulative',
      kind,
      x: cx - sz / 2 + offset,
      y: cy - sz / 2 + offset,
      width: sz,
      height: sz,
      opacity: 1,
    };
  }
  if (kind === 'base10-rod') {
    const w = isCompact ? 34 : 42;
    const h = isCompact ? Math.min(170, Math.round(availH * 0.42)) : 210;
    return {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: 'manipulative',
      kind,
      x: cx - w / 2 + offset,
      y: cy - h / 2 + offset,
      width: w,
      height: h,
      opacity: 1,
    };
  }
  if (kind === 'base10-flat') {
    const sz = Math.min(200, Math.round(Math.min(availW * 0.55, availH * 0.5)));
    return {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: 'manipulative',
      kind,
      x: cx - sz / 2 + offset,
      y: cy - sz / 2 + offset,
      width: sz,
      height: sz,
      opacity: 1,
    };
  }
  if (kind === 'base10-thousand') {
    const sz = Math.min(210, Math.round(Math.min(availW * 0.58, availH * 0.52)));
    return {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: 'manipulative',
      kind,
      x: cx - sz / 2 + offset,
      y: cy - sz / 2 + offset,
      width: sz,
      height: sz,
      opacity: 1,
    };
  }
  if (kind === 'ten-frame') {
    const w = Math.min(310, Math.max(235, Math.round(availW * 0.88)));
    const h = Math.round(w * (170 / 310));
    return {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: 'manipulative',
      kind,
      x: cx - w / 2 + offset,
      y: cy - h / 2 + offset,
      width: w,
      height: h,
      cells: Array(10).fill(0),
      opacity: 1,
    };
  }
  if (kind === 'number-line') {
    const w = Math.min(640, Math.max(280, Math.round(availW * 0.9)));
    return {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: 'manipulative',
      kind,
      x: cx - w / 2,
      y: cy - 75 + offset,
      width: w,
      height: 150,
      min: 0,
      max: 20,
      step: 1,
      jumps: [],
      selectedStart: null,
      opacity: 1,
    };
  }
  if (kind === 'clock') {
    const scale = Math.min(1, availW / 340, availH / 430);
    const w = Math.max(240, Math.round(310 * scale));
    const h = Math.max(310, Math.round(390 * scale));
    return {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: 'manipulative',
      kind: 'clock',
      x: cx - w / 2 + offset,
      y: cy - h / 2 + offset,
      width: w,
      height: h,
      clockHour: 10,
      clockMinute: 15,
      clockAmPm: 'AM',
      clockShowDigital: true,
      opacity: 1,
      ...overrides,
    };
  }
  const colCount = Math.max(1, Math.min(20, overrides?.columns?.length ?? 7));
  const geo = computeSorobanGeometry({
    colCount,
    maxAvailableWidth: availW,
    desiredCardWidth: overrides?.width,
    desiredHeightScale: overrides?.abacusScale,
  });
  const abW = geo.cardWidth;
  const estH = geo.upperDeckHeight + geo.beamHeight + geo.lowerDeckHeight + 170;
  const spawnX = Math.max(12, Math.min(cx - abW / 2 + offset, Math.max(12, viewW - abW - 16)));
  const spawnY = Math.max(68, Math.min(cy - estH / 2 + offset, Math.max(68, viewH - estH - 84)));
  return {
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    type: 'manipulative',
    kind: 'abacus',
    x: spawnX,
    y: spawnY,
    width: abW,
    height: estH,
    columns: Array.from({ length: colCount }, () => ({ heaven: false, earth: 0 })),
    abacusBeadShape: 'soroban',
    abacusFrameStyle: 'ebony-rainbow',
    abacusOpenBack: true,
    abacusScale: overrides?.abacusScale ?? 1,
    abacusShowPlaceNames: true,
    abacusMuted: false,
    opacity: 1,
    ...overrides,
  };
}

export const MathManipulativesModal: React.FC<MathManipulativesModalProps> = ({
  visible,
  onClose,
  elements,
  numeralMode,
  language,
  getSpawnOrigin,
  getViewportSize,
  onAddManipulative,
  onInsertFractionVisual,
  onToggleCoordinateGrid,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'math_manipulatives_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: isAr,
    minWidth: 300,
    minHeight: 190,
    maxWidthCap: 1024,
    visible,
  });

  if (!visible) return null;
  const t = TRANSLATIONS[language];

  // Live Base-10 Place Value Counter from board elements
  const units = elements.filter((e) => e.type === 'manipulative' && e.kind === 'base10-unit').length;
  const rods = elements.filter((e) => e.type === 'manipulative' && e.kind === 'base10-rod').length;
  const flats = elements.filter((e) => e.type === 'manipulative' && e.kind === 'base10-flat').length;
  const thousands = elements.filter((e) => e.type === 'manipulative' && e.kind === 'base10-thousand').length;
  const totalValue = units + rods * 10 + flats * 100 + thousands * 1000;

  const spawn = (kind: ManipulativeElement['kind']) => {
    soundEngine.playClick();
    onAddManipulative(
      createManipulativeElement(kind, elements.length, getSpawnOrigin?.(), undefined, getViewportSize?.())
    );
  };

  return (
    <div
      ref={panel.containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={panel.getFloatingStyle({ baseTransformX: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed bottom-20 left-1/2 w-[92vw] max-w-2xl ${
        panel.collapsed ? 'h-auto' : panel.size.height == null && !panel.maximized ? 'max-h-[78dvh]' : ''
      } flex flex-col rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden select-none`}
    >
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.toggleMaximized}
        className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 cursor-grab active:cursor-grabbing touch-none shrink-0"
        title={isAr ? 'اسحب للتحريك (نقر مزدوج للتكبير)' : 'Drag to move (double-click to maximize)'}
      >
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <Box className="w-5 h-5 text-sky-600 shrink-0" />
          <span className="truncate">{t.manipulatives}</span>
        </div>
        <PanelWindowControls
          collapsed={panel.collapsed}
          maximized={panel.maximized}
          isCustomized={panel.isCustomized}
          onToggleCollapse={panel.toggleCollapsed}
          onToggleMaximize={panel.toggleMaximized}
          onReset={panel.resetPanel}
          onClose={onClose}
          language={language}
          compact
        />
      </div>

      {!panel.collapsed && (
        <div className="flex-1 min-h-0 overflow-y-auto p-4">

      {/* Live Place Value Counter */}
      <div className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
          {language === 'ar' ? 'عدّاد القيمة المكانية المباشر (مكعبات الأساس ١٠):' : 'Live Base-10 Place Value Counter:'}
        </span>
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold font-mono-num">
          <span className="text-violet-600 dark:text-violet-400">
            {language === 'ar' ? 'ألوف:' : '1000s:'} {formatNum(thousands, numeralMode)}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400">
            {language === 'ar' ? 'مئات:' : '100s:'} {formatNum(flats, numeralMode)}
          </span>
          <span className="text-sky-600 dark:text-sky-400">
            {language === 'ar' ? 'عشرات:' : '10s:'} {formatNum(rods, numeralMode)}
          </span>
          <span className="text-amber-600 dark:text-amber-400">
            {language === 'ar' ? 'آحاد:' : '1s:'} {formatNum(units, numeralMode)}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900">
            = {formatNum(totalValue, numeralMode)}
          </span>
        </div>
      </div>

      {/* Manipulative Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => spawn('base10-unit')}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-amber-400 bg-amber-50/50 dark:bg-amber-950/20 flex flex-col items-center gap-1.5 transition-colors"
        >
          <div className="w-6 h-6 rounded bg-amber-400 border-2 border-amber-600" />
          <span className="text-xs font-bold">{language === 'ar' ? 'آحاد (١)' : 'Unit (1)'}</span>
        </button>

        <button
          type="button"
          onClick={() => spawn('base10-rod')}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-sky-400 bg-sky-50/50 dark:bg-sky-950/20 flex flex-col items-center gap-1.5 transition-colors"
        >
          <div className="w-3 h-7 rounded bg-sky-400 border-2 border-sky-600" />
          <span className="text-xs font-bold">{language === 'ar' ? 'عشرات (١٠)' : 'Rod (10)'}</span>
        </button>

        <button
          type="button"
          onClick={() => spawn('base10-flat')}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 flex flex-col items-center gap-1.5 transition-colors"
        >
          <div className="w-7 h-7 rounded bg-emerald-400 border-2 border-emerald-600" />
          <span className="text-xs font-bold">{language === 'ar' ? 'مئات (١٠٠)' : 'Flat (100)'}</span>
        </button>

        <button
          type="button"
          onClick={() => spawn('base10-thousand')}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400 bg-violet-50/50 dark:bg-violet-950/20 flex flex-col items-center gap-1.5 transition-colors"
        >
          <div className="w-7 h-7 rounded bg-violet-500 border-2 border-violet-700 shadow-sm" />
          <span className="text-xs font-bold">{language === 'ar' ? 'ألوف (١٠٠٠)' : 'Cube (1000)'}</span>
        </button>

        <button
          type="button"
          onClick={() => spawn('ten-frame')}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-rose-400 bg-rose-50/40 dark:bg-rose-950/20 flex flex-col items-center gap-1.5 transition-colors"
        >
          <Grid className="w-6 h-6 text-rose-500" />
          <span className="text-xs font-bold">{t.tenFrames}</span>
        </button>

        <button
          type="button"
          onClick={() => spawn('number-line')}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/20 flex flex-col items-center gap-1.5 transition-colors"
        >
          <ArrowRightLeft className="w-6 h-6 text-indigo-500" />
          <span className="text-xs font-bold">{t.numberLine}</span>
        </button>

        <button
          type="button"
          onClick={() => spawn('abacus')}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-amber-500 bg-orange-50/40 dark:bg-orange-950/20 flex flex-col items-center gap-1.5 transition-colors"
        >
          <Calculator className="w-6 h-6 text-amber-600" />
          <span className="text-xs font-bold">{t.abacus}</span>
        </button>

        <button
          type="button"
          onClick={() => spawn('clock')}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/25 flex flex-col items-center gap-1.5 transition-colors"
        >
          <Clock className="w-6 h-6 text-indigo-600" />
          <span className="text-xs font-bold">{language === 'ar' ? 'الساعة التفاعلية' : 'Interactive Clock'}</span>
        </button>

        {onInsertFractionVisual && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onInsertFractionVisual(
                createFractionVisualDataUrl(language === 'ar'),
                420,
                195,
                language === 'ar' ? 'الكسور' : 'Fractions'
              );
            }}
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-purple-500 bg-purple-50/50 dark:bg-purple-950/25 flex flex-col items-center gap-1.5 transition-colors"
          >
            <PieChart className="w-6 h-6 text-purple-600" />
            <span className="text-xs font-bold">{language === 'ar' ? 'دوائر وأشرطة الكسور' : 'Fraction Circles & Bars'}</span>
          </button>
        )}

        {onToggleCoordinateGrid && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleCoordinateGrid();
            }}
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-500 bg-teal-50/50 dark:bg-teal-950/25 flex flex-col items-center gap-1.5 transition-colors"
          >
            <Grid className="w-6 h-6 text-teal-600" />
            <span className="text-xs font-bold">{language === 'ar' ? 'ورقة الإحداثيات / الشبكة' : 'Coordinate / Grid Paper'}</span>
          </button>
        )}
        </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
