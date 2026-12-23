import React, { useEffect, useState } from 'react';
import {
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  GripVertical,
  Layers,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  PanelLeft,
  PenLine,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AbacusBeadShape,
  AbacusFrameStyle,
  ManipulativeElement,
  ToolType,
} from '../types/whiteboard';
import { formatNum, NumeralMode } from '../utils/numerals';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { isInteractiveTarget } from '../hooks/useFloatingDrag';
import {
  computeSorobanGeometry,
  getSorobanPlaceLabel,
  MAX_SOROBAN_COLS,
  MIN_SOROBAN_COLS,
} from '../utils/sorobanLayout';
import {
  BeadShapePreviewIcon,
  InteractiveBeadButton,
  SOROBAN_BEAD_SHAPES,
  SOROBAN_FRAME_THEMES,
  SOROBAN_KIDS_PALETTE,
  SOROBAN_THREE_GROUP_PALETTE,
  SorobanBead3DSvg,
} from './SorobanBead3D';

interface InteractiveAbacusCardProps {
  el: ManipulativeElement;
  activeTool: ToolType;
  drawingLocked: boolean;
  numeralMode: NumeralMode;
  language: Language;
  itemPointerClass: string;
  startDrag: (e: React.PointerEvent, el: ManipulativeElement) => void;
  onUpdateElement: (id: string, patch: Partial<ManipulativeElement>) => void;
  onDeleteElement: (id: string) => void;
}

export const InteractiveAbacusCard: React.FC<InteractiveAbacusCardProps> = ({
  el,
  activeTool,
  drawingLocked,
  numeralMode,
  language,
  itemPointerClass,
  startDrag,
  onUpdateElement,
  onDeleteElement,
}) => {
  const isAr = language === 'ar';
  const [hideValue, setHideValue] = useState(false);
  const [showPartsTip, setShowPartsTip] = useState(false);
  const [showCustomizeBar, setShowCustomizeBar] = useState(true);
  const [groupByThreeColors, setGroupByThreeColors] = useState(false);
  const [hideTopBar, setHideTopBar] = useState(false);
  const [inkPassThrough, setInkPassThrough] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const cols =
    el.columns && el.columns.length >= MIN_SOROBAN_COLS
      ? el.columns.slice(0, MAX_SOROBAN_COLS)
      : Array.from({ length: 7 }, () => ({ heaven: false, earth: 0 }));

  const abacusNumMode = el.numeralMode ?? numeralMode;
  const beadShape: AbacusBeadShape = el.abacusBeadShape ?? 'soroban';
  const frameStyleId: AbacusFrameStyle = el.abacusFrameStyle ?? 'ebony-rainbow';
  const frameTheme =
    SOROBAN_FRAME_THEMES.find((f) => f.id === frameStyleId) || SOROBAN_FRAME_THEMES[0];
  const heightScale = Math.max(0.72, Math.min(1.38, el.abacusScale ?? 1));
  const showPlaceNames = el.abacusShowPlaceNames ?? true;
  const muted = el.abacusMuted ?? false;
  const openBack = el.abacusOpenBack ?? true;
  const minimized = Boolean(el.minimized);
  const isLocked = Boolean(el.locked);

  const maxSafeCardW = Math.max(300, viewport.w - 32);
  const geo = computeSorobanGeometry({
    colCount: cols.length,
    maxAvailableWidth: maxSafeCardW,
    desiredCardWidth: el.width,
    desiredHeightScale: heightScale,
  });

  const totalBigInt = cols.reduce(
    (acc, col) => acc * 10n + BigInt((col.heaven ? 5 : 0) + col.earth),
    0n
  );

  const setColumnCount = (targetLen: number) => {
    const clamped = Math.max(MIN_SOROBAN_COLS, Math.min(MAX_SOROBAN_COLS, Math.round(targetLen)));
    if (clamped === cols.length) return;
    if (!muted) soundEngine.playClick();
    const nextCols =
      clamped > cols.length
        ? [
            ...Array.from({ length: clamped - cols.length }, () => ({ heaven: false, earth: 0 })),
            ...cols,
          ]
        : cols.slice(cols.length - clamped);

    const nextGeo = computeSorobanGeometry({
      colCount: clamped,
      maxAvailableWidth: maxSafeCardW,
      desiredHeightScale: heightScale,
    });

    const clampedX = Math.max(12, Math.min(el.x, Math.max(12, viewport.w - nextGeo.cardWidth - 16)));
    onUpdateElement(el.id, {
      columns: nextCols,
      width: nextGeo.cardWidth,
      x: clampedX,
    });
  };

  const adjustHeightScale = (next: number) => {
    const clamped = Math.max(0.72, Math.min(1.38, Number(next.toFixed(2))));
    if (!muted) soundEngine.playClick();
    onUpdateElement(el.id, { abacusScale: clamped });
  };

  const dockCycle = () => {
    if (!muted) soundEngine.playClick();
    const order: Array<'top-left' | 'top-right' | 'bottom-right' | 'bottom-left'> = [
      'top-left',
      'top-right',
      'bottom-right',
      'bottom-left',
    ];
    const currIdx = order.indexOf(
      (el.abacusDockSide as 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left') || 'bottom-left'
    );
    const nextDock = order[(currIdx + 1) % order.length];
    const activeW = minimized ? Math.min(310, geo.cardWidth) : geo.cardWidth;
    const estH = minimized
      ? 50
      : geo.upperDeckHeight + geo.beamHeight + geo.lowerDeckHeight + 170;
    const padX = 16;
    const topSafe = 74;
    const botSafe = 92;

    const targetX =
      nextDock === 'top-left' || nextDock === 'bottom-left'
        ? padX
        : Math.max(padX, viewport.w - activeW - padX);
    const targetY =
      nextDock === 'top-left' || nextDock === 'top-right'
        ? topSafe
        : Math.max(topSafe, viewport.h - estH - botSafe);

    onUpdateElement(el.id, {
      x: targetX,
      y: targetY,
      abacusDockSide: nextDock,
    });
  };

  const startResizeEdge = (e: React.PointerEvent, mode: 'width' | 'height' | 'both') => {
    if (isLocked || drawingLocked || activeTool === 'hand') return;
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const baseW = geo.cardWidth;
    const baseScale = heightScale;
    const minW = Math.min(maxSafeCardW, 320);

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      const patch: Partial<ManipulativeElement> = {};
      if (mode === 'width' || mode === 'both') {
        const nextW = Math.max(minW, Math.min(maxSafeCardW, Math.round(baseW + dx)));
        patch.width = nextW;
      }
      if (mode === 'height' || mode === 'both') {
        const nextScale = Math.max(
          0.72,
          Math.min(1.38, Number((baseScale + dy / 220).toFixed(2)))
        );
        patch.abacusScale = nextScale;
      }
      onUpdateElement(el.id, patch);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const beamTop = geo.backplatePadY + geo.upperDeckHeight;
  const bodyPointerClass =
    drawingLocked || activeTool === 'hand' || inkPassThrough
      ? 'pointer-events-none'
      : 'pointer-events-auto';

  // Minimized Compact Docked Pill View
  if (minimized) {
    return (
      <div
        onPointerDown={(e) => {
          if (activeTool === 'objectEraser' && !drawingLocked && !isLocked) {
            e.stopPropagation();
            soundEngine.playClick();
            onDeleteElement(el.id);
            return;
          }
          if (!isInteractiveTarget(e.target) && !isLocked) {
            startDrag(e, el);
          } else {
            e.stopPropagation();
          }
        }}
        style={{
          left: Math.max(8, Math.min(el.x, Math.max(8, viewport.w - 310))),
          top: el.y,
        }}
        dir={isAr ? 'rtl' : 'ltr'}
        className={`${itemPointerClass} absolute flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border border-slate-700/90 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.55)] bg-slate-900/95 text-white backdrop-blur-md select-none cursor-grab active:cursor-grabbing touch-none min-w-[240px] max-w-[320px]`}
      >
        <div
          onPointerDown={(e) => {
            if (!isLocked) startDrag(e, el);
          }}
          className="flex items-center gap-2 min-w-0 flex-1"
        >
          <GripVertical className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-xs font-black truncate">{isAr ? 'السوروبان' : 'Soroban'}</span>
          <span
            dir="ltr"
            className="px-2 py-0.5 rounded-lg bg-slate-950 text-amber-300 font-mono-num font-black text-xs tabular-nums border border-amber-500/40"
          >
            {hideValue ? '؟؟؟' : formatNum(totalBigInt.toLocaleString('en-US'), abacusNumMode)}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              onUpdateElement(el.id, { minimized: false });
            }}
            className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black flex items-center gap-1 cursor-pointer"
            title={isAr ? 'استعادة المعداد' : 'Restore Soroban'}
          >
            <Maximize2 className="w-3 h-3" />
            <span>{isAr ? 'فتح' : 'Open'}</span>
          </button>
          {!isLocked && (
            <button
              type="button"
              onClick={() => onDeleteElement(el.id)}
              className="p-1 rounded-lg hover:bg-rose-950/60 text-rose-400 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onPointerDown={(e) => {
        if (activeTool === 'objectEraser' && !drawingLocked && !isLocked) {
          e.stopPropagation();
          soundEngine.playClick();
          onDeleteElement(el.id);
          return;
        }
        if (!inkPassThrough) {
          if (!isInteractiveTarget(e.target) && !isLocked) {
            startDrag(e, el);
          } else {
            e.stopPropagation();
          }
        }
      }}
      style={{
        left: Math.max(8, Math.min(el.x, Math.max(8, viewport.w - geo.cardWidth - 12))),
        top: el.y,
        width: geo.cardWidth,
        maxWidth: 'calc(100vw - 24px)',
      }}
      className={`${itemPointerClass} absolute select-none touch-none transition-[width] duration-150 ${
        openBack
          ? 'bg-transparent p-1'
          : 'bg-white/92 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border-2 border-slate-300 dark:border-slate-700 shadow-[0_24px_56px_-12px_rgba(15,23,42,0.48)] p-2.5'
      }`}
      dir="ltr"
    >
      {/* Small floating restore button on top edge when settings bar is hidden */}
      {hideTopBar && (
        <div className="flex justify-center mb-1 pointer-events-none" dir={isAr ? 'rtl' : 'ltr'}>
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-slate-900/90 text-white border border-white/25 shadow-md px-2 py-0.5 backdrop-blur-md"
          >
            {!isLocked && (
              <button
                type="button"
                onPointerDown={(e) => startDrag(e, el)}
                className="p-0.5 text-slate-300 hover:text-white cursor-grab active:cursor-grabbing touch-none"
                title={isAr ? 'اسحب لتحريك العدّاد' : 'Drag to move Soroban'}
                aria-label={isAr ? 'اسحب لتحريك العدّاد' : 'Drag to move Soroban'}
              >
                <GripVertical className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!muted) soundEngine.playClick();
                setHideTopBar(false);
              }}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-black text-amber-300 hover:bg-white/10 transition-colors cursor-pointer"
              title={isAr ? 'إظهار شريط الإعدادات العلوي' : 'Show top settings bar'}
              aria-label={isAr ? 'إظهار شريط الإعدادات العلوي' : 'Show top settings bar'}
            >
              <Eye className="w-3 h-3" />
              <span>{isAr ? 'إظهار الإعدادات' : 'Settings'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Sleek Floating Top Control Bar (Drag handle + Live Total + Actions) */}
      {!hideTopBar && (
      <div
        onPointerDown={(e) => {
          if (!isLocked) startDrag(e, el);
        }}
        className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 mb-1.5 rounded-xl border shadow-md backdrop-blur-md touch-none ${
          isLocked
            ? 'bg-slate-900/95 border-amber-500/70 text-white cursor-default'
            : 'bg-slate-900/92 border-slate-700/90 text-white cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex items-center gap-1.5 text-xs font-extrabold min-w-0">
          {!isLocked && <GripVertical className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
          <span className="truncate text-slate-100">{isAr ? 'عدّاد السوروبان' : 'Soroban 3D'}</span>
          <span
            dir="ltr"
            className="px-2.5 py-0.5 rounded-lg bg-slate-950 text-amber-300 font-mono-num font-black text-xs shadow-inner border border-amber-500/45 tabular-nums max-w-[155px] truncate"
            title={totalBigInt.toLocaleString('en-US')}
          >
            {hideValue ? '؟؟؟' : formatNum(totalBigInt.toLocaleString('en-US'), abacusNumMode)}
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setShowCustomizeBar((v) => !v)}
            className={`p-1 rounded-md cursor-pointer ${
              showCustomizeBar ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-800 text-slate-200'
            }`}
            title={isAr ? 'إظهار / إخفاء شريط الأعمدة والألوان' : 'Toggle Customize Bar'}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => adjustHeightScale(heightScale - 0.12)}
            disabled={heightScale <= 0.73}
            className="p-1 rounded-md hover:bg-slate-800 text-slate-200 disabled:opacity-35 cursor-pointer"
            title={isAr ? 'تصغير ارتفاع المعداد' : 'Compact height'}
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => adjustHeightScale(heightScale + 0.12)}
            disabled={heightScale >= 1.37}
            className="p-1 rounded-md hover:bg-slate-800 text-slate-200 disabled:opacity-35 cursor-pointer"
            title={isAr ? 'تكبير ارتفاع المعداد' : 'Expand height'}
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setHideValue((v) => !v)}
            className={`p-1 rounded-md cursor-pointer ${
              hideValue ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-800 text-slate-200'
            }`}
            title={isAr ? 'إخفاء / إظهار القراءة' : 'Hide / Show Readout'}
          >
            {hideValue ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement(el.id, { abacusMuted: !muted })}
            className="p-1 rounded-md hover:bg-slate-800 text-slate-200 cursor-pointer"
            title={isAr ? 'كتم / تشغيل الصوت' : 'Mute / Unmute'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setShowPartsTip((v) => !v)}
            className={`p-1 rounded-md cursor-pointer ${
              showPartsTip ? 'bg-violet-500 text-white' : 'hover:bg-slate-800 text-slate-200'
            }`}
            title={isAr ? 'تعرّف على أجزاء المعداد' : 'Explore Soroban Parts'}
          >
            <Compass className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              setInkPassThrough((v) => !v);
            }}
            className={`p-1 rounded-md cursor-pointer ${
              inkPassThrough ? 'bg-emerald-500 text-slate-950' : 'hover:bg-slate-800 text-slate-200'
            }`}
            title={
              isAr
                ? inkPassThrough
                  ? 'العودة لتحريك الخرزات'
                  : 'السماح بالكتابة فوق إطار المعداد'
                : inkPassThrough
                ? 'Return to Soroban Bead Interaction'
                : 'Allow Drawing Over Frame'
            }
          >
            <PenLine className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={dockCycle}
            className="p-1 rounded-md hover:bg-slate-800 text-slate-200 cursor-pointer"
            title={isAr ? 'نقل لزاوية السبورة لتوسيع مساحة الكتابة' : 'Dock to corner for writing space'}
          >
            <PanelLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              onUpdateElement(el.id, { locked: !isLocked });
            }}
            className={`p-1 rounded-md cursor-pointer ${
              isLocked ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-800 text-slate-200'
            }`}
            title={isAr ? (isLocked ? 'فتح القفل' : 'قفل الموضع') : isLocked ? 'Unlock' : 'Lock position'}
          >
            {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              onUpdateElement(el.id, {
                numeralMode: abacusNumMode === 'eastern' ? 'western' : 'eastern',
              });
            }}
            className="px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-[10px] font-black font-mono-num text-amber-300 cursor-pointer"
            title={isAr ? 'تبديل نظام الأرقام' : 'Toggle Numerals'}
          >
            {abacusNumMode === 'eastern' ? '٠١٢' : '123'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playAbacusBead(true);
              onUpdateElement(el.id, {
                columns: Array.from({ length: cols.length }, () => ({ heaven: false, earth: 0 })),
              });
            }}
            className="p-1 rounded-md hover:bg-slate-800 text-slate-200 cursor-pointer"
            title={isAr ? 'تصفير العداد' : 'Reset Abacus'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              onUpdateElement(el.id, { minimized: true });
            }}
            className="p-1 rounded-md hover:bg-slate-800 text-slate-200 cursor-pointer"
            title={isAr ? 'تصغير لشريط مصغر' : 'Minimize'}
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              setHideTopBar(true);
            }}
            className="p-1 rounded-md bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border border-amber-400/30 cursor-pointer"
            title={isAr ? 'إخفاء شريط الإعدادات العلوي' : 'Hide top settings bar'}
            aria-label={isAr ? 'إخفاء شريط الإعدادات العلوي' : 'Hide top settings bar'}
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          {!isLocked && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteElement(el.id);
              }}
              className={`${
                !drawingLocked ? 'pointer-events-auto' : ''
              } p-1 rounded-md hover:bg-rose-950/70 text-rose-400 cursor-pointer`}
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
      )}

      {/* Interactive Soroban Body */}
      <div className={bodyPointerClass}>
        {!hideTopBar && showPartsTip && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            dir={isAr ? 'rtl' : 'ltr'}
            className="mb-1.5 px-2.5 py-1.5 rounded-xl bg-violet-950/90 text-violet-100 border border-violet-500/60 text-[10px] font-bold shadow-md leading-relaxed backdrop-blur-md"
          >
            {isAr
              ? '• العلوية = ٥  |  • السفلية (٤) = ١ لكل خرزة  |  • العارضة البيضاء: تحسب الخرزات الملامسة لها  |  • مفرغ ليظهر لوح السبورة تحته، مع دعم ١ إلى ٢٠ عموداً'
              : '• Upper bead = 5  |  • Lower beads (4) = 1 each  |  • White beam: touching beads count  |  • Open-back frame lets board show through (1–20 rods)'}
          </div>
        )}

        {/* Column Count (1–20) + Open/Backed Toggle + Bead Shapes + Frame Styles */}
        {!hideTopBar && showCustomizeBar && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="mb-2 px-2.5 py-1.5 rounded-xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-slate-300/80 dark:border-slate-700 shadow-sm flex flex-wrap items-center justify-between gap-2 text-[10px]"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {/* 1 to 20 Columns Control */}
            <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
              <span>{isAr ? 'الأعمدة:' : 'Rods:'}</span>
              <button
                type="button"
                onClick={() => setColumnCount(cols.length - 1)}
                disabled={cols.length <= MIN_SOROBAN_COLS}
                className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-amber-100 disabled:opacity-40 font-black flex items-center justify-center cursor-pointer"
                aria-label={isAr ? 'إنقاص عمود' : 'Decrease columns'}
              >
                -
              </button>
              <select
                value={cols.length}
                onChange={(e) => setColumnCount(Number(e.target.value))}
                className="h-5 px-1 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-mono-num font-black text-[11px] text-slate-900 dark:text-amber-200 cursor-pointer focus:outline-none"
                aria-label={isAr ? 'عدد الأعمدة' : 'Column count'}
              >
                {Array.from({ length: MAX_SOROBAN_COLS }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {formatNum(String(n), abacusNumMode)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setColumnCount(cols.length + 1)}
                disabled={cols.length >= MAX_SOROBAN_COLS}
                className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-amber-100 disabled:opacity-40 font-black flex items-center justify-center cursor-pointer"
                aria-label={isAr ? 'إضافة عمود' : 'Increase columns'}
              >
                +
              </button>
              <input
                type="range"
                min={MIN_SOROBAN_COLS}
                max={MAX_SOROBAN_COLS}
                value={cols.length}
                onChange={(e) => setColumnCount(Number(e.target.value))}
                className="w-16 sm:w-20 accent-amber-500 cursor-pointer"
                title={isAr ? 'اسحب لاختيار ١ إلى ٢٠ عموداً' : 'Slide 1–20 columns'}
                aria-label={isAr ? 'منزلق عدد الأعمدة' : 'Columns slider'}
              />
              <button
                type="button"
                onClick={() => onUpdateElement(el.id, { abacusShowPlaceNames: !showPlaceNames })}
                className={`px-1.5 h-5 rounded border font-extrabold cursor-pointer ${
                  showPlaceNames
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-700 dark:text-slate-300'
                }`}
              >
                {isAr ? 'الخانات' : 'Places'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!muted) soundEngine.playClick();
                  onUpdateElement(el.id, { abacusOpenBack: !openBack });
                }}
                className={`px-1.5 h-5 rounded border font-extrabold flex items-center gap-1 cursor-pointer ${
                  openBack
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-700 dark:text-slate-300'
                }`}
                title={isAr ? 'إظهار المعداد مفرغاً أم بخلفية' : 'Toggle hollow open-back vs solid backing'}
              >
                <Layers className="w-3 h-3" />
                <span>{openBack ? (isAr ? 'مفرغ' : 'Open') : isAr ? 'خلفية' : 'Backed'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!muted) soundEngine.playClick();
                  setGroupByThreeColors((v) => !v);
                }}
                className={`px-1.5 h-5 rounded border font-extrabold flex items-center gap-1 cursor-pointer ${
                  groupByThreeColors
                    ? 'bg-violet-600 text-white border-violet-700'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-700 dark:text-slate-300'
                }`}
                title={isAr ? 'تلوين كل ٣ أعمدة بلون مختلف (آحاد/ألوف/ملايين...)' : 'Color every 3 rods by place-value group'}
              >
                <span className="flex items-center gap-0.5">
                  {SOROBAN_THREE_GROUP_PALETTE.slice(0, 3).map((sw, idx) => (
                    <span
                      key={idx}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: sw.main }}
                    />
                  ))}
                </span>
                <span>{isAr ? 'كل ٣ أعمدة' : '3-Rod'}</span>
              </button>
            </div>

            {/* Bead Shape Picker */}
            <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-300/70 dark:border-slate-600">
              {SOROBAN_BEAD_SHAPES.map((s) => {
                const active = beadShape === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (!muted) soundEngine.playClick();
                      onUpdateElement(el.id, { abacusBeadShape: s.id });
                    }}
                    title={isAr ? `خرز ${s.ar}` : `${s.en} beads`}
                    className={`px-1 py-0.5 rounded transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 shadow-2xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <BeadShapePreviewIcon shape={s.id} />
                  </button>
                );
              })}
            </div>

            {/* Frame Material Swatches */}
            <div className="flex items-center gap-1">
              {SOROBAN_FRAME_THEMES.map((f) => {
                const active = frameStyleId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      if (!muted) soundEngine.playClick();
                      onUpdateElement(el.id, { abacusFrameStyle: f.id });
                    }}
                    style={{ backgroundColor: f.swatch }}
                    title={isAr ? f.ar : f.en}
                    className={`w-4 h-4 rounded-full border border-white/80 shadow-xs transition-transform cursor-pointer ${
                      active ? 'ring-2 ring-amber-500 ring-offset-1 scale-110' : 'hover:scale-110 opacity-85'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Photorealistic 3D Hollow ("مفرغ") Physical Soroban Frame */}
        <div className="w-full flex flex-col items-center overflow-hidden">
          <div
            className="relative rounded-[14px] p-[9px] sm:p-[11px] overflow-hidden"
            style={{
              width: geo.frameWidth,
              maxWidth: '100%',
              background: frameTheme.frameGrad,
              border: `2.5px solid ${frameTheme.border}`,
              boxShadow: openBack
                ? `inset 0 1.5px 1.5px ${frameTheme.frameInnerLip}, inset 0 -4px 8px rgba(0,0,0,0.6), 0 18px 34px -6px rgba(0,0,0,0.45), 0 6px 12px rgba(0,0,0,0.28)`
                : `inset 0 1.5px 1.5px ${frameTheme.frameInnerLip}, inset 0 -5px 10px rgba(0,0,0,0.52), 0 12px 24px rgba(0,0,0,0.34)`,
            }}
          >
            {frameTheme.woodGrainOpacity > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: frameTheme.woodGrainOpacity,
                  backgroundImage:
                    'repeating-linear-gradient(12deg, rgba(255,235,205,0.18) 0px, rgba(255,235,205,0.18) 2px, rgba(0,0,0,0.25) 2px, rgba(0,0,0,0.25) 7px)',
                }}
              />
            )}

            {/* Inner Molded Aperture (Open / Hollow when openBack is true!) */}
            <div
              className="relative rounded-[7px] flex items-stretch justify-center overflow-hidden"
              style={{
                paddingLeft: geo.backplatePadX,
                paddingRight: geo.backplatePadX,
                paddingTop: geo.backplatePadY,
                paddingBottom: geo.backplatePadY,
                gap: geo.rodGap,
                background: openBack ? 'transparent' : frameTheme.plateGrad,
                border: `1.5px solid ${frameTheme.innerMoldingBorder}`,
                boxShadow: openBack
                  ? 'inset 0 8px 14px rgba(0,0,0,0.45), inset 0 -3px 8px rgba(0,0,0,0.28), inset 4px 0 10px rgba(0,0,0,0.25), inset -4px 0 10px rgba(0,0,0,0.25)'
                  : 'inset 0 8px 16px rgba(0,0,0,0.34), inset 0 -3px 8px rgba(0,0,0,0.18)',
              }}
            >
              {/* Crisp Glossy White / Metallic Reckoning Beam with Dark Groove & Unit Dots */}
              <div
                className="absolute left-0 right-0 z-20 pointer-events-none flex items-center justify-center"
                style={{
                  top: beamTop,
                  height: geo.beamHeight,
                  paddingLeft: geo.backplatePadX,
                  paddingRight: geo.backplatePadX,
                  gap: geo.rodGap,
                  background: frameTheme.beamGrad,
                  boxShadow:
                    '0 4px 8px rgba(0,0,0,0.48), inset 0 1px 1px rgba(255,255,255,0.75), inset 0 -1px 1px rgba(0,0,0,0.35)',
                }}
              >
                {/* Thin center horizon groove */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px]"
                  style={{ backgroundColor: frameTheme.beamGrooveColor }}
                />
                {cols.map((_, idx) => {
                  const rev = cols.length - 1 - idx;
                  const dotSize = geo.ultraCompact ? 3.5 : geo.compactLabels ? 5 : 6.5;
                  return (
                    <div
                      key={`bd-${idx}`}
                      style={{ width: geo.rodSlotWidth }}
                      className="relative z-10 flex justify-center shrink-0"
                    >
                      {rev % 3 === 0 && (
                        <span
                          style={{
                            width: dotSize,
                            height: dotSize,
                            backgroundColor: frameTheme.beamDotColor,
                            boxShadow: `0 0 0 1px ${frameTheme.beamDotRing}`,
                          }}
                          className="rounded-full"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {cols.map((col, colIdx) => {
                const placePower = cols.length - 1 - colIdx;
                const groupColor =
                  SOROBAN_THREE_GROUP_PALETTE[
                    Math.floor(placePower / 3) % SOROBAN_THREE_GROUP_PALETTE.length
                  ];
                const kidColColor = groupByThreeColors
                  ? groupColor
                  : SOROBAN_KIDS_PALETTE[colIdx % SOROBAN_KIDS_PALETTE.length];

                const heavenColors =
                  groupByThreeColors || frameTheme.colorfulColumns
                    ? kidColColor
                    : frameStyleId === 'modern'
                    ? { main: '#2563EB', light: '#93C5FD', dark: '#1E3A8A' }
                    : col.heaven
                    ? { main: '#E11D48', light: '#FDA4AF', dark: '#881337' }
                    : { main: '#9F1239', light: '#FB7185', dark: '#4C0519' };

                const earthColors =
                  groupByThreeColors || frameTheme.colorfulColumns
                    ? kidColColor
                    : frameStyleId === 'modern'
                    ? { main: '#0EA5E9', light: '#7DD3FC', dark: '#0369A1' }
                    : { main: '#EAB308', light: '#FEF08A', dark: '#854D0E' };

                return (
                  <div
                    key={colIdx}
                    style={{ width: geo.rodSlotWidth }}
                    className="relative flex flex-col items-center shrink-0"
                  >
                    {/* Cream / Metallic Cylindrical 3D Rod Running Full Inner Height */}
                    <div
                      className="absolute left-1/2 -translate-x-1/2 z-0 rounded-full"
                      style={{
                        top: -geo.backplatePadY,
                        bottom: -geo.backplatePadY,
                        width: geo.rodWidth,
                        background: frameTheme.rodGrad,
                        boxShadow: '2px 2px 4px rgba(0,0,0,0.42)',
                      }}
                    />

                    {/* Upper Deck: 1 Heaven Bead (Worth 5) */}
                    <div
                      style={{ height: geo.upperDeckHeight }}
                      className="w-full flex flex-col justify-start items-center z-10"
                    >
                      <InteractiveBeadButton
                        translateY={col.heaven ? geo.heavenTravel : 0}
                        ariaLabel={isAr ? 'خرزة الخمسة' : 'Heaven bead (5)'}
                        onTapToggle={() => {
                          if (!muted) soundEngine.playAbacusBead(true);
                          const next = cols.map((c, i) =>
                            i === colIdx ? { ...c, heaven: !c.heaven } : c
                          );
                          onUpdateElement(el.id, { columns: next });
                        }}
                        onSlideDirection={(dir) => {
                          const wantActive = dir === 'down';
                          if (col.heaven === wantActive) return;
                          if (!muted) soundEngine.playAbacusBead(true);
                          const next = cols.map((c, i) =>
                            i === colIdx ? { ...c, heaven: wantActive } : c
                          );
                          onUpdateElement(el.id, { columns: next });
                        }}
                      >
                        <SorobanBead3DSvg
                          shape={beadShape}
                          uid={`ab-h-${el.id}-${colIdx}`}
                          mainColor={heavenColors.main}
                          lightColor={heavenColors.light}
                          darkColor={heavenColors.dark}
                          isActive={col.heaven}
                          width={geo.beadWidth}
                          height={geo.beadHeight}
                        />
                      </InteractiveBeadButton>
                    </div>

                    {/* Reckoning Beam Spacer */}
                    <div style={{ height: geo.beamHeight }} />

                    {/* Lower Deck: 4 Earth Beads (1 each) */}
                    <div
                      style={{
                        height: geo.lowerDeckHeight,
                        gap: geo.earthGap,
                      }}
                      className="w-full flex flex-col justify-end items-center z-10"
                    >
                      {[1, 2, 3, 4].map((beadNum) => {
                        const isActive = beadNum <= col.earth;
                        const cMain = isActive
                          ? earthColors.main
                          : frameTheme.colorfulColumns || frameStyleId === 'modern'
                          ? earthColors.main
                          : '#B45309';

                        return (
                          <InteractiveBeadButton
                            key={beadNum}
                            translateY={isActive ? -geo.earthTravel : 0}
                            ariaLabel={isAr ? `خرزة ${beadNum}` : `Earth bead ${beadNum}`}
                            onTapToggle={() => {
                              if (!muted) soundEngine.playAbacusBead(false);
                              const nextVal = isActive ? beadNum - 1 : beadNum;
                              const next = cols.map((c, i) =>
                                i === colIdx ? { ...c, earth: nextVal } : c
                              );
                              onUpdateElement(el.id, { columns: next });
                            }}
                            onSlideDirection={(dir) => {
                              const nextVal =
                                dir === 'up'
                                  ? Math.max(col.earth, beadNum)
                                  : Math.min(col.earth, beadNum - 1);
                              if (nextVal === col.earth) return;
                              if (!muted) soundEngine.playAbacusBead(false);
                              const next = cols.map((c, i) =>
                                i === colIdx ? { ...c, earth: nextVal } : c
                              );
                              onUpdateElement(el.id, { columns: next });
                            }}
                          >
                            <SorobanBead3DSvg
                              shape={beadShape}
                              uid={`ab-e-${el.id}-${colIdx}-${beadNum}`}
                              mainColor={cMain}
                              lightColor={earthColors.light}
                              darkColor={earthColors.dark}
                              isActive={isActive}
                              width={geo.beadWidth}
                              height={geo.beadHeight}
                            />
                          </InteractiveBeadButton>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Per-Rod Digit Values & Optional Place Names Neatly Below Frame (keeps interior 100% open!) */}
          <div
            className="mt-1.5 flex items-start justify-center"
            style={{
              width: geo.frameWidth,
              paddingLeft: geo.backplatePadX + 11,
              paddingRight: geo.backplatePadX + 11,
              gap: geo.rodGap,
            }}
          >
            {cols.map((col, colIdx) => {
              const powerOfTen = cols.length - 1 - colIdx;
              const placeShort = getSorobanPlaceLabel(powerOfTen, isAr, abacusNumMode);
              const colValue = (col.heaven ? 5 : 0) + col.earth;
              return (
                <div
                  key={`lbl-${colIdx}`}
                  style={{ width: geo.rodSlotWidth }}
                  className="flex flex-col items-center shrink-0"
                >
                  <span
                    className={`rounded-md bg-slate-900/95 text-amber-200 border border-slate-700/80 font-black font-mono-num shadow-sm tabular-nums ${
                      geo.ultraCompact
                        ? 'px-1 py-0 text-[9px]'
                        : geo.compactLabels
                        ? 'px-1.5 py-0.5 text-[10px]'
                        : 'px-2 py-0.5 text-[11px]'
                    }`}
                  >
                    {hideValue ? '؟' : formatNum(colValue, abacusNumMode)}
                  </span>
                  {showPlaceNames && (
                    <span
                      title={placeShort}
                      className={`mt-0.5 px-1 rounded bg-white/85 dark:bg-slate-900/85 text-slate-900 dark:text-slate-100 font-extrabold truncate max-w-full shadow-2xs ${
                        geo.ultraCompact
                          ? 'text-[7px]'
                          : geo.compactLabels
                          ? 'text-[8px]'
                          : 'text-[9px]'
                      }`}
                    >
                      {placeShort}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Edge & Corner Resize Handles (when unlocked) */}
      {!isLocked && (
        <>
          <div
            onPointerDown={(e) => startResizeEdge(e, 'width')}
            title={isAr ? 'اسحب لتغيير عرض المعداد' : 'Drag to resize width'}
            className="absolute top-12 bottom-6 -right-1 w-2.5 cursor-ew-resize hover:bg-amber-500/35 rounded-r-lg touch-none z-30"
          />
          <div
            onPointerDown={(e) => startResizeEdge(e, 'height')}
            title={isAr ? 'اسحب لتغيير ارتفاع المعداد' : 'Drag to resize height'}
            className="absolute left-6 right-6 -bottom-1 h-2.5 cursor-ns-resize hover:bg-amber-500/35 rounded-b-lg touch-none z-30"
          />
          <div
            onPointerDown={(e) => startResizeEdge(e, 'both')}
            title={isAr ? 'اسحب لتكبير أو تصغير المعداد بحرية' : 'Drag to resize Soroban freely'}
            className="absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 border-2 border-white shadow-md flex items-center justify-center cursor-nwse-resize touch-none z-30"
          >
            <span className="text-[9px] font-black leading-none">↘</span>
          </div>
        </>
      )}
    </div>
  );
};
