import React, { useRef, useState } from 'react';
import {
  Box,
  RotateCw,
  X,
  RefreshCw,
  Pencil,
  Check,
  Minus,
  GripVertical,
  Magnet,
  Lock,
  Unlock,
  Settings2,
  RotateCcw,
} from 'lucide-react';
import {
  BoardElement,
  CameraState,
  GeometryToolState,
  Point,
  StrokeElement,
  TextElement,
} from '../types/whiteboard';
import { formatNum, NumeralMode } from '../utils/numerals';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { isInteractiveTarget } from '../hooks/useFloatingDrag';
import { TeacherTool3DModal } from './teacherTools/TeacherTool3DViewer';

interface GeometryToolsOverlayProps {
  camera: CameraState;
  ruler: GeometryToolState;
  setRuler: React.Dispatch<React.SetStateAction<GeometryToolState>>;
  protractor: GeometryToolState;
  setProtractor: React.Dispatch<React.SetStateAction<GeometryToolState>>;
  compass: GeometryToolState;
  setCompass: React.Dispatch<React.SetStateAction<GeometryToolState>>;
  setSquare: GeometryToolState;
  setSetSquare: React.Dispatch<React.SetStateAction<GeometryToolState>>;
  numeralMode: NumeralMode;
  language: Language;
  activeColor: string;
  strokeSize: number;
  onCommitStroke: (stroke: StrokeElement) => void;
  onCommitElementsBatch?: (els: BoardElement[]) => void;
  drawingLocked?: boolean;
}

const MAGNET_ANGLES = [-180, -150, -135, -120, -90, -60, -45, -30, -15, 0, 15, 30, 45, 60, 90, 120, 135, 150, 180];

const TOOL_COLORS = [
  { id: 'amber', bg: 'rgba(254, 243, 199, 0.9)', border: '#D97706', stroke: '#78350F', swatch: '#F59E0B' },
  { id: 'sky', bg: 'rgba(224, 242, 254, 0.9)', border: '#0284C7', stroke: '#0369A1', swatch: '#0EA5E9' },
  { id: 'emerald', bg: 'rgba(209, 250, 229, 0.9)', border: '#059669', stroke: '#065F46', swatch: '#10B981' },
  { id: 'violet', bg: 'rgba(237, 233, 254, 0.9)', border: '#7C3AED', stroke: '#4C1D95', swatch: '#8B5CF6' },
  { id: 'rose', bg: 'rgba(255, 228, 230, 0.9)', border: '#E11D48', stroke: '#881337', swatch: '#F43F5E' },
  { id: 'slate', bg: 'rgba(241, 245, 249, 0.92)', border: '#475569', stroke: '#0F172A', swatch: '#64748B' },
];

const getPalette = (colorId: string | undefined, fallbackId: string) =>
  TOOL_COLORS.find((c) => c.id === colorId) || TOOL_COLORS.find((c) => c.id === fallbackId) || TOOL_COLORS[0];

const pxPerUnitFor = (unit?: 'cm' | 'mm' | 'in') => {
  if (unit === 'in') return 48;
  if (unit === 'mm') return 4;
  return 40;
};

const unitSuffix = (unit?: 'cm' | 'mm' | 'in', isAr?: boolean) => {
  if (unit === 'in') return 'in';
  if (unit === 'mm') return isAr ? 'مم' : 'mm';
  return isAr ? 'سم' : 'cm';
};

export const GeometryToolsOverlay: React.FC<GeometryToolsOverlayProps> = ({
  camera,
  ruler,
  setRuler,
  protractor,
  setProtractor,
  compass,
  setCompass,
  setSquare,
  setSetSquare,
  numeralMode,
  language,
  activeColor,
  strokeSize,
  onCommitStroke,
  onCommitElementsBatch,
  drawingLocked = false,
}) => {
  const isAr = language === 'ar';
  const rootRef = useRef<HTMLDivElement>(null);
  const [magneticSnap, setMagneticSnap] = useState(true);
  const [openInspector, setOpenInspector] = useState<'ruler' | 'protractor' | 'compass' | 'setSquare' | null>(null);
  const [preview3d, setPreview3d] = useState<'ruler' | 'protractor' | 'compass' | 'setSquare' | null>(null);
  const [activeHud, setActiveHud] = useState<{ x: number; y: number; text: string } | null>(null);
  const [compassSweepDeg, setCompassSweepDeg] = useState<number | null>(null);
  const compassPointsRef = useRef<Point[]>([]);
  const compassPrevAngleRef = useRef<number>(0);

  const protractorMeasureAngle = protractor.measureAngle ?? 45;
  const setProtractorMeasureAngle = (val: number | ((prev: number) => number)) => {
    setProtractor((prev) => {
      const curr = prev.measureAngle ?? 45;
      const max = prev.fullCircle ? 360 : 180;
      const next = typeof val === 'function' ? val(curr) : val;
      return { ...prev, measureAngle: Math.max(0, Math.min(max, next)) };
    });
  };

  const commitBatch = (els: BoardElement[]) => {
    if (onCommitElementsBatch) {
      onCommitElementsBatch(els);
    } else {
      const firstStroke = els.find((e): e is StrokeElement => e.type === 'stroke');
      if (firstStroke) onCommitStroke(firstStroke);
    }
  };

  const getToolSnapTargets = (exclude: 'ruler' | 'protractor' | 'compass' | 'setSquare') => {
    const pts: Array<{ x: number; y: number }> = [];
    if (exclude !== 'ruler' && ruler.visible) {
      const len = ruler.length ?? 440;
      const rRad = (ruler.angle * Math.PI) / 180;
      pts.push({ x: ruler.x, y: ruler.y });
      pts.push({ x: ruler.x + Math.cos(rRad) * len, y: ruler.y + Math.sin(rRad) * len });
    }
    if (exclude !== 'protractor' && protractor.visible) {
      pts.push({ x: protractor.x, y: protractor.y });
    }
    if (exclude !== 'compass' && compass.visible) {
      pts.push({ x: compass.x, y: compass.y });
    }
    if (exclude !== 'setSquare' && setSquare.visible) {
      const sScale = setSquare.scale ?? 1;
      const sSize = 240 * sScale;
      const sRad = (setSquare.angle * Math.PI) / 180;
      const sh = setSquare.variant === '30-60' ? sSize * Math.tan(Math.PI / 6) : sSize;
      pts.push({ x: setSquare.x, y: setSquare.y });
      pts.push({ x: setSquare.x + Math.cos(sRad) * sSize, y: setSquare.y + Math.sin(sRad) * sSize });
      pts.push({ x: setSquare.x - Math.sin(sRad) * sh, y: setSquare.y + Math.cos(sRad) * sh });
    }
    return pts;
  };

  const startDrag = (
    e: React.PointerEvent,
    toolKey: 'ruler' | 'protractor' | 'compass' | 'setSquare',
    state: GeometryToolState,
    setter: React.Dispatch<React.SetStateAction<GeometryToolState>>
  ) => {
    if (drawingLocked || state.locked || isInteractiveTarget(e.target)) return;
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = state.x;
    const origY = state.y;
    let moved = false;
    const targets = magneticSnap ? getToolSnapTargets(toolKey) : [];

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      let nextX = origX + dx / camera.zoom;
      let nextY = origY + dy / camera.zoom;
      let snapped = false;

      if (magneticSnap && !ev.altKey) {
        for (const tp of targets) {
          if (Math.hypot(nextX - tp.x, nextY - tp.y) <= 14) {
            nextX = tp.x;
            nextY = tp.y;
            snapped = true;
            break;
          }
        }
      }

      setter((prev) => ({ ...prev, x: nextX, y: nextY }));
      setActiveHud({
        x: nextX * camera.zoom + camera.panX,
        y: nextY * camera.zoom + camera.panY - 34,
        text: snapped ? '🧲 ' + (isAr ? 'التقاط مغناطيسي' : 'Snapped') : `${Math.round(state.angle)}°`,
      });
    };
    const onUp = () => {
      setActiveHud(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
  };

  const startRotate = (
    e: React.PointerEvent,
    state: GeometryToolState,
    setter: React.Dispatch<React.SetStateAction<GeometryToolState>>
  ) => {
    if (drawingLocked || state.locked) return;
    e.stopPropagation();
    const cxScreen = state.x * camera.zoom + camera.panX;
    const cyScreen = state.y * camera.zoom + camera.panY;
    const nm = state.numeralMode || numeralMode;

    const parentRect = rootRef.current?.getBoundingClientRect();
    const onMove = (ev: PointerEvent) => {
      const px = ev.clientX - (parentRect?.left ?? 0);
      const py = ev.clientY - (parentRect?.top ?? 0);
      let deg = Math.round((Math.atan2(py - cyScreen, px - cxScreen) * 180) / Math.PI);
      if (ev.shiftKey) {
        deg = Math.round(deg / 15) * 15;
      } else if (magneticSnap && !ev.altKey) {
        for (const ma of MAGNET_ANGLES) {
          if (Math.abs(deg - ma) <= 3) {
            deg = ma;
            break;
          }
        }
      }
      setter((prev) => ({ ...prev, angle: deg }));
      setActiveHud({
        x: px + 14,
        y: py - 24,
        text: `∠ ${formatNum(deg, nm)}°`,
      });
    };
    const onUp = () => {
      setActiveHud(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
  };

  const startRulerResize = (e: React.PointerEvent) => {
    if (drawingLocked || ruler.locked) return;
    e.stopPropagation();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const origLen = ruler.length ?? 440;
    const rad = (ruler.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const pxPerUnit = pxPerUnitFor(ruler.unit);
    const nm = ruler.numeralMode || numeralMode;

    const parentRect = rootRef.current?.getBoundingClientRect();
    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / camera.zoom;
      const dy = (ev.clientY - startClientY) / camera.zoom;
      const projDelta = dx * cos + dy * sin;
      let nextLen = Math.max(160, Math.min(980, Math.round(origLen + projDelta)));
      if (magneticSnap && !ev.altKey) {
        const snapStep = ruler.unit === 'mm' ? 20 : pxPerUnit / 2;
        const nearestHalf = Math.round(nextLen / snapStep) * snapStep;
        if (Math.abs(nextLen - nearestHalf) <= 6) nextLen = nearestHalf;
      }
      setRuler((prev) => ({ ...prev, length: nextLen }));
      const val = ruler.unit === 'mm' ? Math.round(nextLen / 4) : (nextLen / pxPerUnit).toFixed(1);
      setActiveHud({
        x: ev.clientX - (parentRect?.left ?? 0) + 12,
        y: ev.clientY - (parentRect?.top ?? 0) - 24,
        text: `${formatNum(val, nm)} ${unitSuffix(ruler.unit, isAr)}`,
      });
    };
    const onUp = () => {
      setActiveHud(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
  };

  const stampRulerLine = () => {
    if (drawingLocked) return;
    const len = ruler.length ?? 440;
    const rad = (ruler.angle * Math.PI) / 180;
    const pts: Point[] = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const d = (len * i) / steps;
      pts.push({ x: ruler.x + Math.cos(rad) * d, y: ruler.y + Math.sin(rad) * d });
    }
    onCommitStroke({
      id: `ruler-ln-${Date.now()}`,
      type: 'stroke',
      tool: 'pen',
      points: pts,
      color: activeColor,
      size: strokeSize,
      opacity: 1,
    });
    soundEngine.playCheck();
  };

  const stampProtractorAngle = () => {
    if (drawingLocked) return;
    const rWorld = 135;
    const nm = protractor.numeralMode || numeralMode;
    const baseRad = (protractor.angle * Math.PI) / 180;
    const rayRad = ((protractor.angle - protractorMeasureAngle) * Math.PI) / 180;
    const cx = protractor.x;
    const cy = protractor.y;

    const rayBase: StrokeElement = {
      id: `ang-b-${Date.now()}`,
      type: 'stroke',
      tool: 'pen',
      points: [
        { x: cx, y: cy },
        { x: cx + Math.cos(baseRad) * rWorld, y: cy + Math.sin(baseRad) * rWorld },
      ],
      color: activeColor,
      size: strokeSize,
      opacity: 1,
    };

    const rayArm: StrokeElement = {
      id: `ang-a-${Date.now() + 1}`,
      type: 'stroke',
      tool: 'pen',
      points: [
        { x: cx, y: cy },
        { x: cx + Math.cos(rayRad) * rWorld, y: cy + Math.sin(rayRad) * rWorld },
      ],
      color: activeColor,
      size: strokeSize,
      opacity: 1,
    };

    const arcPts: Point[] = [];
    const arcR = 46;
    const stepCount = Math.max(8, Math.ceil(protractorMeasureAngle / 4));
    for (let i = 0; i <= stepCount; i++) {
      const deg = (protractorMeasureAngle * i) / stepCount;
      const a = ((protractor.angle - deg) * Math.PI) / 180;
      arcPts.push({ x: cx + Math.cos(a) * arcR, y: cy + Math.sin(a) * arcR });
    }
    const arcStroke: StrokeElement = {
      id: `ang-arc-${Date.now() + 2}`,
      type: 'stroke',
      tool: 'pen',
      points: arcPts,
      color: '#E11D48',
      size: Math.max(2, strokeSize * 0.7),
      opacity: 1,
    };

    const midRad = ((protractor.angle - protractorMeasureAngle / 2) * Math.PI) / 180;
    const labelText: TextElement = {
      id: `ang-txt-${Date.now() + 3}`,
      type: 'text',
      x: cx + Math.cos(midRad) * 74 - 32,
      y: cy + Math.sin(midRad) * 74 - 16,
      width: 72,
      height: 32,
      text: `${formatNum(protractorMeasureAngle, nm)}°`,
      fontSize: 18,
      fontFamily: 'IBM Plex Mono, monospace',
      color: '#E11D48',
      bgColor: 'transparent',
      opacity: 1,
      align: 'center',
    };

    commitBatch([rayBase, rayArm, arcStroke, labelText]);
    soundEngine.playCheck();
  };

  const stampSetSquareTriangle = () => {
    if (drawingLocked) return;
    const size = 240 * (setSquare.scale ?? 1);
    const h = setSquare.variant === '30-60' ? size * Math.tan(Math.PI / 6) : size;
    const rad = (setSquare.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const p0 = { x: setSquare.x, y: setSquare.y };
    const p1 = { x: setSquare.x + cos * size, y: setSquare.y + sin * size };
    const p2 = { x: setSquare.x - sin * h, y: setSquare.y + cos * h };

    onCommitStroke({
      id: `setsq-${Date.now()}`,
      type: 'stroke',
      tool: 'pen',
      points: [p0, p1, p2, p0],
      color: activeColor,
      size: strokeSize,
      opacity: 1,
    });
    soundEngine.playCheck();
  };

  const renderCommonInspectorFields = (
    state: GeometryToolState,
    setter: React.Dispatch<React.SetStateAction<GeometryToolState>>,
    defaultColorId: string,
    onReset: () => void,
    extra?: React.ReactNode
  ) => {
    const nm = state.numeralMode || numeralMode;
    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        onPointerDown={(e) => e.stopPropagation()}
        className="w-[248px] rounded-2xl bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl border border-slate-200 dark:border-slate-700 shadow-2xl p-3 text-[11px] font-bold text-slate-700 dark:text-slate-200 space-y-2.5 cursor-default select-none"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
          <span className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <Settings2 className="w-3.5 h-3.5 text-sky-600" />
            {isAr ? 'إعدادات الأداة' : 'Tool Settings'}
          </span>
          <button
            type="button"
            onClick={() => setOpenInspector(null)}
            className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {extra}

        {/* Angle */}
        <label className="flex items-center justify-between gap-2">
          <span>{isAr ? 'زاوية التدوير' : 'Rotation'}</span>
          <div className="flex items-center gap-1">
            <input
              type="number"
              min={-180}
              max={180}
              value={Math.round(state.angle)}
              onChange={(e) => setter((p) => ({ ...p, angle: Math.max(-180, Math.min(180, Number(e.target.value) || 0)) }))}
              className="w-16 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
            />
            <span>°</span>
          </div>
        </label>

        {/* Opacity */}
        <label className="block space-y-1">
          <div className="flex items-center justify-between">
            <span>{isAr ? 'الشفافية' : 'Opacity'}</span>
            <span className="font-mono-num">{Math.round((state.opacity ?? 0.92) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.25}
            max={1}
            step={0.05}
            value={state.opacity ?? 0.92}
            onChange={(e) => setter((p) => ({ ...p, opacity: Number(e.target.value) }))}
            className="w-full accent-sky-600"
          />
        </label>

        {/* Color Swatches */}
        <div className="flex items-center justify-between gap-2">
          <span>{isAr ? 'اللون' : 'Color'}</span>
          <div className="flex items-center gap-1">
            {TOOL_COLORS.map((c) => {
              const active = (state.color || defaultColorId) === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setter((p) => ({ ...p, color: c.id }));
                  }}
                  style={{ backgroundColor: c.swatch }}
                  className={`w-4.5 h-4.5 rounded-full border-2 transition-transform ${
                    active ? 'border-slate-900 dark:border-white scale-125' : 'border-transparent hover:scale-110'
                  }`}
                  title={c.id}
                />
              );
            })}
          </div>
        </div>

        {/* Toggles: Show Ticks & Numerals */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setter((p) => ({ ...p, showTicks: p.showTicks === false ? true : false }));
            }}
            className={`py-1 px-2 rounded-lg border text-[10px] font-black ${
              state.showTicks !== false
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
            }`}
          >
            {state.showTicks !== false ? (isAr ? 'الأرقام ظاهرة' : 'Ticks On') : isAr ? 'الأرقام مخفية' : 'Ticks Off'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setter((p) => ({ ...p, numeralMode: nm === 'eastern' ? 'western' : 'eastern' }));
            }}
            className="py-1 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[10px] font-black font-mono-num"
          >
            {nm === 'eastern' ? '١٢٣ ← 123' : '123 ← ١٢٣'}
          </button>
        </div>

        {/* Lock & Reset */}
        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setter((p) => ({ ...p, locked: !p.locked }));
            }}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1 text-[10px] font-black border ${
              state.locked
                ? 'bg-amber-500 text-slate-950 border-amber-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            {state.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
            {state.locked ? (isAr ? 'مقفلة' : 'Locked') : isAr ? 'قفل' : 'Lock'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onReset();
            }}
            className="py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1 text-[10px] font-black bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100"
          >
            <RotateCcw className="w-3 h-3" />
            {isAr ? 'إعادة' : 'Reset'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div ref={rootRef} className="geom-overlay-root pointer-events-none absolute inset-0 overflow-hidden" style={{ zIndex: 28 }}>
      {/* 1. Smart Ruler */}
      {ruler.visible && (() => {
        const rulerLen = ruler.length ?? 440;
        const unit = ruler.unit ?? 'cm';
        const pxPerUnit = pxPerUnitFor(unit);
        const pal = getPalette(ruler.color, 'amber');
        const opacity = ruler.opacity ?? 0.92;
        const showTicks = ruler.showTicks !== false;
        const nm = ruler.numeralMode || numeralMode;
        const zeroOffset = ruler.zeroOffset ?? 0;
        const fontSize = ruler.fontSize ?? 11;
        const unitDisplayVal = unit === 'mm' ? Math.round(rulerLen / 4) : (rulerLen / pxPerUnit).toFixed(1);
        const unitLabel = `${formatNum(unitDisplayVal, nm)} ${unitSuffix(unit, isAr)}`;

        const tickStepPx = unit === 'in' ? 48 : 10;
        const tickCount = Math.floor(rulerLen / tickStepPx) + 1;

        return (
          <div
            style={{
              left: ruler.x * camera.zoom + camera.panX,
              top: ruler.y * camera.zoom + camera.panY,
              width: rulerLen * camera.zoom,
              height: 76 * camera.zoom,
              transform: `rotate(${ruler.angle}deg)`,
              transformOrigin: '0 0',
            }}
            onPointerDown={(e) => startDrag(e, 'ruler', ruler, setRuler)}
            className={`${ruler.locked ? 'pointer-events-none' : 'pointer-events-auto cursor-grab active:cursor-grabbing'} absolute select-none touch-none`}
            dir="ltr"
          >
            {/* Visual Ruler Body */}
            <div
              style={{ backgroundColor: pal.bg, borderColor: pal.border, opacity }}
              className={`absolute inset-0 rounded-md backdrop-blur-sm border-2 shadow-xl ${
                ruler.locked ? 'border-dashed' : ''
              }`}
            >
              {/* Top edge ruler ticks */}
              <svg className="w-full h-full overflow-visible">
                {Array.from({ length: tickCount }).map((_, idx) => {
                  const isInch = unit === 'in';
                  const isMm = unit === 'mm';
                  const xPos = idx * tickStepPx * camera.zoom;
                  const isMajor = isInch ? true : idx % 4 === 0;
                  const isHalf = !isInch && idx % 2 === 0 && !isMajor;
                  const tickH = isMajor ? 18 : isHalf ? 13 : 8;
                  const rawLabelVal = isInch ? idx : isMm ? Math.round((idx / 4) * 10) : Math.round(idx / 4);
                  const shiftedVal = rawLabelVal - zeroOffset;
                  return (
                    <g key={idx}>
                      <line
                        x1={xPos}
                        y1={0}
                        x2={xPos}
                        y2={tickH * camera.zoom}
                        stroke={pal.stroke}
                        strokeWidth={isMajor ? 1.6 : 1}
                      />
                      {showTicks && isMajor && (idx > 0 || zeroOffset !== 0) && (
                        <text
                          x={xPos}
                          y={28 * camera.zoom}
                          textAnchor="middle"
                          fill={pal.stroke}
                          className="font-mono-num font-bold"
                          style={{ fontSize: `${Math.max(8, fontSize * camera.zoom)}px` }}
                        >
                          {formatNum(shiftedVal, nm)}
                        </text>
                      )}
                    </g>
                  );
                })}
                {/* Zero marker triangle if offset shifted */}
                {zeroOffset !== 0 && (() => {
                  const zIdx = unit === 'in' ? zeroOffset : unit === 'mm' ? zeroOffset / 2.5 : zeroOffset * 4;
                  const zx = zIdx * tickStepPx * camera.zoom;
                  if (zx < 0 || zx > rulerLen * camera.zoom) return null;
                  return <polygon points={`${zx - 5},0 ${zx + 5},0 ${zx},8`} fill="#E11D48" />;
                })()}
              </svg>
            </div>

            {/* Draggable Right-Edge Resize Grip */}
            {!ruler.locked && (
              <div
                onPointerDown={startRulerResize}
                className="pointer-events-auto absolute top-0 bottom-0 -right-2 w-4 cursor-ew-resize flex items-center justify-center touch-none group"
                title={isAr ? 'اسحب لتغيير طول المسطرة' : 'Drag to resize ruler length'}
              >
                <div className="w-1.5 h-8 rounded-full bg-amber-600 group-hover:bg-sky-600 shadow" />
              </div>
            )}

            {/* Controls Bar (always interactive so user can unlock!) */}
            <div
              onPointerDown={(e) => {
                if (!isInteractiveTarget(e.target)) {
                  startDrag(e, 'ruler', ruler, setRuler);
                } else {
                  e.stopPropagation();
                }
              }}
              className="pointer-events-auto absolute bottom-1.5 left-2 right-3 flex items-center justify-between gap-1 text-[11px] font-bold text-slate-900 cursor-grab active:cursor-grabbing"
            >
              <span className="font-mono-num truncate flex items-center gap-1 bg-white/75 rounded px-1">
                {!ruler.locked && <GripVertical className="w-3 h-3 opacity-60 shrink-0" />}
                {formatNum(Math.round(ruler.angle), nm)}° · {unitLabel}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setMagneticSnap((s) => !s)}
                  className={`p-1 rounded text-[10px] ${magneticSnap ? 'bg-emerald-600 text-white' : 'bg-white/80 text-slate-600'}`}
                  title={isAr ? 'الالتقاط المغناطيسي' : 'Magnetic snap'}
                >
                  <Magnet className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() =>
                    setRuler((p) => ({
                      ...p,
                      angle: p.angle === 0 ? 45 : p.angle === 45 ? 90 : 0,
                    }))
                  }
                  className="px-1.5 py-0.5 rounded bg-white/85 hover:bg-white text-[10px] font-mono-num"
                  title="0° / 45° / 90°"
                >
                  ∠
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={stampRulerLine}
                  className="px-1.5 py-0.5 rounded bg-sky-600 text-white hover:bg-sky-700 text-[10px] flex items-center gap-0.5"
                  title={isAr ? 'رسم خط مستقيم على طول المسطرة' : 'Draw line along ruler'}
                >
                  <Minus className="w-3 h-3" />
                  <span>{isAr ? 'خط' : 'Line'}</span>
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() =>
                    setRuler((p) => ({
                      ...p,
                      unit: p.unit === 'cm' ? 'mm' : p.unit === 'mm' ? 'in' : 'cm',
                    }))
                  }
                  className="px-1.5 py-0.5 rounded bg-white/85 hover:bg-white text-[10px] uppercase"
                  title={isAr ? 'تبديل الوحدة (سم / مم / إنش)' : 'Switch Unit (cm / mm / in)'}
                >
                  {unit}
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setRuler((p) => ({ ...p, locked: !p.locked }))}
                  className={`p-1 rounded ${ruler.locked ? 'bg-amber-500 text-slate-950' : 'bg-white/85 hover:bg-white text-slate-700'}`}
                  title={isAr ? (ruler.locked ? 'فك القفل' : 'قفل للكتابة بجانبها') : ruler.locked ? 'Unlock' : 'Lock'}
                >
                  {ruler.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    soundEngine.playClick();
                    setPreview3d((cur) => (cur === 'ruler' ? null : 'ruler'));
                  }}
                  className={`px-1 py-0.5 rounded text-[9px] font-black flex items-center gap-0.5 ${preview3d === 'ruler' ? 'bg-sky-600 text-white' : 'bg-white/85 hover:bg-white text-sky-700'}`}
                  title={isAr ? 'معاينة المسطرة 3D' : 'Inspect Ruler in 3D'}
                >
                  <Box className="w-3 h-3" />
                  <span>3D</span>
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setOpenInspector((cur) => (cur === 'ruler' ? null : 'ruler'))}
                  className={`p-1 rounded ${openInspector === 'ruler' ? 'bg-sky-600 text-white' : 'bg-white/85 hover:bg-white text-slate-700'}`}
                  title={isAr ? 'إعدادات المسطرة' : 'Ruler Settings'}
                >
                  <Settings2 className="w-3 h-3" />
                </button>
                {!ruler.locked && (
                  <button
                    type="button"
                    onPointerDown={(e) => startRotate(e, ruler, setRuler)}
                    className="p-1 rounded bg-white/85 hover:bg-white cursor-grab touch-none"
                    title={isAr ? 'تدوير (Shift = ١٥°)' : 'Rotate (Shift = 15°)'}
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (openInspector === 'ruler') setOpenInspector(null);
                    setRuler((p) => ({ ...p, visible: false }));
                  }}
                  className="p-1 rounded bg-rose-500/90 text-white hover:bg-rose-600 cursor-pointer"
                  aria-label={isAr ? 'إغلاق المسطرة' : 'Close Ruler'}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Ruler Inspector Popover */}
            {openInspector === 'ruler' && (
              <div
                className="pointer-events-auto absolute top-full mt-2 left-0 z-50"
                style={{ transform: `rotate(${-ruler.angle}deg)`, transformOrigin: '0 0' }}
              >
                {renderCommonInspectorFields(
                  ruler,
                  setRuler,
                  'amber',
                  () =>
                    setRuler((p) => ({
                      ...p,
                      angle: 0,
                      length: 440,
                      unit: 'cm',
                      opacity: 0.92,
                      color: 'amber',
                      showTicks: true,
                      zeroOffset: 0,
                      fontSize: 11,
                      locked: false,
                    })),
                  <div className="space-y-2">
                    <label className="flex items-center justify-between gap-2">
                      <span>{isAr ? `الطول (${unitSuffix(unit, true)})` : `Length (${unit})`}</span>
                      <input
                        type="number"
                        min={unit === 'mm' ? 40 : 4}
                        max={unit === 'mm' ? 245 : unit === 'in' ? 20 : 24.5}
                        step={unit === 'mm' ? 5 : 0.5}
                        value={unit === 'mm' ? Math.round(rulerLen / 4) : Number((rulerLen / pxPerUnit).toFixed(1))}
                        onChange={(e) => {
                          const v = Number(e.target.value) || 10;
                          const nextPx = Math.max(160, Math.min(980, Math.round(v * (unit === 'mm' ? 4 : pxPerUnit))));
                          setRuler((p) => ({ ...p, length: nextPx }));
                        }}
                        className="w-20 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2">
                      <span>{isAr ? 'نقطة الصفر' : 'Zero Offset'}</span>
                      <input
                        type="number"
                        min={0}
                        max={unit === 'mm' ? 100 : 10}
                        step={unit === 'mm' ? 10 : 1}
                        value={zeroOffset}
                        onChange={(e) => setRuler((p) => ({ ...p, zeroOffset: Math.max(0, Number(e.target.value) || 0) }))}
                        className="w-16 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      <span>{isAr ? 'الوحدة' : 'Unit'}</span>
                      <div className="grid grid-cols-3 gap-1">
                        {(['cm', 'mm', 'in'] as const).map((u) => (
                          <button
                            key={u}
                            type="button"
                            onClick={() => setRuler((p) => ({ ...p, unit: u, zeroOffset: 0 }))}
                            className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                              unit === u ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* 2. Protractor (180° / 360°) */}
      {protractor.visible && (() => {
        const pal = getPalette(protractor.color, 'sky');
        const opacity = protractor.opacity ?? 0.9;
        const showTicks = protractor.showTicks !== false;
        const nm = protractor.numeralMode || numeralMode;
        const fontSize = protractor.fontSize ?? 10;
        const scale = protractor.scale ?? 1;

        return (
          <div
            style={{
              left: protractor.x * camera.zoom + camera.panX,
              top: protractor.y * camera.zoom + camera.panY,
              width: 300 * camera.zoom * scale,
              height: (protractor.fullCircle ? 300 : 165) * camera.zoom * scale,
              transform: `translate(-50%, ${protractor.fullCircle ? '-50%' : '-91.43%'}) rotate(${protractor.angle}deg)`,
              transformOrigin: protractor.fullCircle ? '50% 50%' : '50% 91.43%',
            }}
            onPointerDown={(e) => startDrag(e, 'protractor', protractor, setProtractor)}
            className={`${protractor.locked ? 'pointer-events-none' : 'pointer-events-auto cursor-grab active:cursor-grabbing'} absolute select-none touch-none`}
            dir="ltr"
          >
            <svg
              viewBox={protractor.fullCircle ? '-160 -160 320 320' : '-160 -160 320 175'}
              className="w-full h-full drop-shadow-xl"
              style={{ opacity }}
            >
              {protractor.fullCircle ? (
                <circle
                  cx={0}
                  cy={0}
                  r={148}
                  fill={pal.bg}
                  stroke={pal.border}
                  strokeWidth={2}
                />
              ) : (
                <path
                  d="M -148 0 A 148 148 0 0 1 148 0 Z"
                  fill={pal.bg}
                  stroke={pal.border}
                  strokeWidth={2}
                />
              )}

              {/* Shaded Interactive Sector Wedge */}
              {protractorMeasureAngle > 0 && (() => {
                const rad = (-protractorMeasureAngle * Math.PI) / 180;
                const wx = Math.cos(rad) * 124;
                const wy = Math.sin(rad) * 124;
                const largeArc = protractorMeasureAngle > 180 ? 1 : 0;
                const wedgeD = protractorMeasureAngle >= 360
                  ? `M 0 0 m -124,0 a 124,124 0 1,0 248,0 a 124,124 0 1,0 -248,0`
                  : `M 0 0 L 124 0 A 124 124 0 ${largeArc} 0 ${wx} ${wy} Z`;
                return <path d={wedgeD} fill="rgba(225, 29, 72, 0.18)" stroke="none" />;
              })()}

              {/* Baseline 0° ray */}
              <line x1={0} y1={0} x2={146} y2={0} stroke={pal.stroke} strokeWidth={2} />
              <circle cx={0} cy={0} r={4.5} fill={pal.border} />

              {/* Degree ticks */}
              {Array.from({ length: protractor.fullCircle ? 360 : 181 }).map((_, deg) => {
                const rad = (-deg * Math.PI) / 180;
                const rOuter = 148;
                const rInner = deg % 30 === 0 ? 127 : deg % 10 === 0 ? 134 : deg % 5 === 0 ? 139 : 144;
                const showLine = deg % 5 === 0 || deg % 2 === 0;
                if (!showLine) return null;
                return (
                  <g key={deg}>
                    <line
                      x1={Math.cos(rad) * rInner}
                      y1={Math.sin(rad) * rInner}
                      x2={Math.cos(rad) * rOuter}
                      y2={Math.sin(rad) * rOuter}
                      stroke={pal.stroke}
                      strokeWidth={deg % 30 === 0 ? 1.6 : deg % 10 === 0 ? 1.1 : 0.65}
                    />
                    {showTicks && deg % 30 === 0 && (protractor.fullCircle ? deg < 360 : true) && (
                      <text
                        x={Math.cos(rad) * 111}
                        y={Math.sin(rad) * 111}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={pal.stroke}
                        className="font-mono-num font-bold"
                        style={{ fontSize: `${fontSize}px` }}
                      >
                        {formatNum(deg, nm)}°
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Interactive measurement ray */}
              {(() => {
                const rad = (-protractorMeasureAngle * Math.PI) / 180;
                const rx = Math.cos(rad) * 142;
                const ry = Math.sin(rad) * 142;
                return (
                  <g>
                    <line x1={0} y1={0} x2={rx} y2={ry} stroke="#E11D48" strokeWidth={2.5} strokeDasharray="4 3" />
                    <circle
                      cx={rx}
                      cy={ry}
                      r={18}
                      fill="transparent"
                      className="pointer-events-auto cursor-pointer touch-none"
                      onPointerDown={(e) => {
                        if (drawingLocked) return;
                        e.stopPropagation();
                        const cx = protractor.x * camera.zoom + camera.panX;
                        const cy = protractor.y * camera.zoom + camera.panY;
                        const parentRect = rootRef.current?.getBoundingClientRect();
                        const onMove = (ev: PointerEvent) => {
                          const px = ev.clientX - (parentRect?.left ?? 0);
                          const py = ev.clientY - (parentRect?.top ?? 0);
                          let deg = Math.round((-Math.atan2(py - cy, px - cx) * 180) / Math.PI) + protractor.angle;
                          if (!protractor.fullCircle) {
                            deg = Math.max(0, Math.min(180, ((deg % 360) + 360) % 360));
                          } else {
                            deg = ((deg % 360) + 360) % 360;
                          }
                          if (ev.shiftKey) {
                            deg = Math.round(deg / 5) * 5;
                          } else if (magneticSnap && !ev.altKey) {
                            const nearest15 = Math.round(deg / 15) * 15;
                            if (Math.abs(deg - nearest15) <= 2) deg = nearest15;
                          }
                          setProtractorMeasureAngle(deg);
                          setActiveHud({
                            x: px + 14,
                            y: py - 24,
                            text: `∠ ${formatNum(deg, nm)}°`,
                          });
                        };
                        const onUp = () => {
                          setActiveHud(null);
                          window.removeEventListener('pointermove', onMove);
                          window.removeEventListener('pointerup', onUp);
                          window.removeEventListener('pointercancel', onUp);
                        };
                        window.addEventListener('pointermove', onMove, { passive: true });
                        window.addEventListener('pointerup', onUp, { passive: true });
                        window.addEventListener('pointercancel', onUp, { passive: true });
                      }}
                    />
                    <circle
                      cx={rx}
                      cy={ry}
                      r={10}
                      fill="#E11D48"
                      stroke="#FFFFFF"
                      strokeWidth={2}
                      className="pointer-events-none"
                    />
                  </g>
                );
              })()}
            </svg>

            {/* Toolbar under protractor */}
            <div
              onPointerDown={(e) => {
                if (!isInteractiveTarget(e.target)) {
                  startDrag(e, 'protractor', protractor, setProtractor);
                } else {
                  e.stopPropagation();
                }
              }}
              className="pointer-events-auto absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 dark:bg-slate-900/95 shadow-lg border border-sky-300 dark:border-slate-700 text-xs whitespace-nowrap cursor-grab active:cursor-grabbing touch-none"
            >
              {!protractor.locked && <GripVertical className="w-3 h-3 text-slate-400 shrink-0" />}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setProtractorMeasureAngle((a) => Math.max(0, a - 1))}
                className="px-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
              >
                -
              </button>
              <span className="font-bold text-rose-600 font-mono-num px-0.5">
                ∠ {formatNum(protractorMeasureAngle, nm)}°
              </span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() =>
                  setProtractorMeasureAngle((a) => Math.min(protractor.fullCircle ? 360 : 180, a + 1))
                }
                className="px-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
              >
                +
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={stampProtractorAngle}
                className="px-2 py-0.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center gap-1"
                title={isAr ? 'رسم هذه الزاوية' : 'Stamp angle'}
              >
                <Check className="w-3 h-3" />
                <span>{isAr ? 'رسم' : 'Stamp'}</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setProtractor((p) => ({ ...p, fullCircle: !p.fullCircle }))}
                className="px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 font-semibold"
              >
                {protractor.fullCircle ? '360°' : '180°'}
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setProtractor((p) => ({ ...p, locked: !p.locked }))}
                className={`p-1 rounded-full ${protractor.locked ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                title={isAr ? 'قفل / فك قفل' : 'Lock / Unlock'}
              >
                {protractor.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  soundEngine.playClick();
                  setPreview3d((cur) => (cur === 'protractor' ? null : 'protractor'));
                }}
                className={`px-1 py-0.5 rounded-full text-[9px] font-black flex items-center gap-0.5 ${preview3d === 'protractor' ? 'bg-sky-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-700'}`}
                title={isAr ? 'معاينة المنقلة 3D' : 'Inspect Protractor in 3D'}
              >
                <Box className="w-3 h-3" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpenInspector((cur) => (cur === 'protractor' ? null : 'protractor'))}
                className={`p-1 rounded-full ${openInspector === 'protractor' ? 'bg-sky-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                title={isAr ? 'إعدادات المنقلة' : 'Protractor Settings'}
              >
                <Settings2 className="w-3 h-3" />
              </button>
              {!protractor.locked && (
                <button
                  type="button"
                  onPointerDown={(e) => startRotate(e, protractor, setProtractor)}
                  className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-grab touch-none"
                  title={isAr ? 'تدوير المنقلة' : 'Rotate Protractor'}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (openInspector === 'protractor') setOpenInspector(null);
                  setProtractor((p) => ({ ...p, visible: false }));
                }}
                className="p-1 rounded-full hover:bg-rose-100 text-rose-500 cursor-pointer"
                aria-label={isAr ? 'إغلاق المنقلة' : 'Close Protractor'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {openInspector === 'protractor' && (
              <div
                className="pointer-events-auto absolute top-full mt-12 left-1/2 -translate-x-1/2 z-50"
                style={{ transform: `translate(-50%, 0) rotate(${-protractor.angle}deg)` }}
              >
                {renderCommonInspectorFields(
                  protractor,
                  setProtractor,
                  'sky',
                  () =>
                    setProtractor((p) => ({
                      ...p,
                      angle: 0,
                      measureAngle: 45,
                      fullCircle: false,
                      opacity: 0.9,
                      color: 'sky',
                      showTicks: true,
                      scale: 1,
                      locked: false,
                    })),
                  <div className="space-y-2">
                    <label className="flex items-center justify-between gap-2">
                      <span>{isAr ? 'الزاوية المقيسة' : 'Measure Angle'}</span>
                      <input
                        type="number"
                        min={0}
                        max={protractor.fullCircle ? 360 : 180}
                        value={protractorMeasureAngle}
                        onChange={(e) => setProtractorMeasureAngle(Number(e.target.value) || 0)}
                        className="w-16 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex items-center justify-between">
                        <span>{isAr ? 'الحجم' : 'Scale'}</span>
                        <span className="font-mono-num">{Math.round(scale * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.65}
                        max={1.65}
                        step={0.05}
                        value={scale}
                        onChange={(e) => setProtractor((p) => ({ ...p, scale: Number(e.target.value) }))}
                        className="w-full accent-sky-600"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* 3. Geometry Compass */}
      {compass.visible && (() => {
        const radius = compass.radius ?? 120;
        const unit = compass.unit ?? 'cm';
        const pal = getPalette(compass.color, 'sky');
        const opacity = compass.opacity ?? 0.95;
        const showGuide = compass.showTicks !== false;
        const nm = compass.numeralMode || numeralMode;
        const rad = (compass.angle * Math.PI) / 180;
        const tipX = Math.cos(rad) * radius;
        const tipY = Math.sin(rad) * radius;
        const pivotScreenX = compass.x * camera.zoom + camera.panX;
        const pivotScreenY = compass.y * camera.zoom + camera.panY;
        const rDisplay =
          unit === 'mm' ? Math.round(radius / 4) : unit === 'in' ? (radius / 48).toFixed(1) : (radius / 40).toFixed(1);

        return (
          <div
            style={{ left: pivotScreenX, top: pivotScreenY }}
            className="pointer-events-none absolute"
          >
            <svg
              width={400}
              height={400}
              viewBox="-200 -200 400 400"
              className="overflow-visible -translate-x-1/2 -translate-y-1/2"
              style={{ opacity }}
            >
              {showGuide && (
                <>
                  <circle
                    cx={0}
                    cy={0}
                    r={radius * camera.zoom}
                    fill="none"
                    stroke={pal.border}
                    strokeWidth={1.3}
                    strokeDasharray="4 4"
                    opacity={0.6}
                  />
                  <line
                    x1={0}
                    y1={0}
                    x2={tipX * camera.zoom}
                    y2={tipY * camera.zoom}
                    stroke={pal.border}
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                    opacity={0.75}
                  />
                </>
              )}
              <line
                x1={0}
                y1={0}
                x2={(tipX * camera.zoom) / 2}
                y2={(tipY * camera.zoom) / 2 - 48}
                stroke="#475569"
                strokeWidth={5}
                strokeLinecap="round"
              />
              {!compass.locked && (
                <line
                  x1={0}
                  y1={0}
                  x2={(tipX * camera.zoom) / 2}
                  y2={(tipY * camera.zoom) / 2 - 48}
                  stroke="transparent"
                  strokeWidth={22}
                  strokeLinecap="round"
                  className="pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
                  onPointerDown={(e) => startDrag(e, 'compass', compass, setCompass)}
                />
              )}
              <line
                x1={(tipX * camera.zoom) / 2}
                y1={(tipY * camera.zoom) / 2 - 48}
                x2={tipX * camera.zoom}
                y2={tipY * camera.zoom}
                stroke="#475569"
                strokeWidth={5}
                strokeLinecap="round"
              />
              {!compass.locked && (
                <line
                  x1={(tipX * camera.zoom) / 2}
                  y1={(tipY * camera.zoom) / 2 - 48}
                  x2={tipX * camera.zoom}
                  y2={tipY * camera.zoom}
                  stroke="transparent"
                  strokeWidth={22}
                  strokeLinecap="round"
                  className="pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
                  onPointerDown={(e) => startDrag(e, 'compass', compass, setCompass)}
                />
              )}
              {!compass.locked && (
                <circle
                  cx={0}
                  cy={0}
                  r={18}
                  fill="transparent"
                  className="pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
                  onPointerDown={(e) => startDrag(e, 'compass', compass, setCompass)}
                />
              )}
              <circle cx={0} cy={0} r={10} fill="#0F172A" stroke={pal.border} strokeWidth={3} className="pointer-events-none" />
              {!compass.locked && (
                <circle
                  cx={tipX * camera.zoom * 0.65}
                  cy={tipY * camera.zoom * 0.65}
                  r={7}
                  fill={pal.border}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  className="pointer-events-auto cursor-ew-resize touch-none"
                  onPointerDown={(e) => {
                    if (drawingLocked) return;
                    e.stopPropagation();
                    const parentRect = rootRef.current?.getBoundingClientRect();
                    const onMove = (ev: PointerEvent) => {
                      const px = ev.clientX - (parentRect?.left ?? 0);
                      const py = ev.clientY - (parentRect?.top ?? 0);
                      const wx = (px - camera.panX) / camera.zoom;
                      const wy = (py - camera.panY) / camera.zoom;
                      let nextDist = Math.round(Math.hypot(wx - compass.x, wy - compass.y) / 0.65);
                      if (magneticSnap && !ev.altKey) {
                        const nearest = Math.round(nextDist / 20) * 20;
                        if (Math.abs(nextDist - nearest) <= 6) nextDist = nearest;
                      }
                      const clampedR = Math.max(30, Math.min(340, nextDist));
                      const nextAng = (Math.atan2(wy - compass.y, wx - compass.x) * 180) / Math.PI;
                      setCompass((prev) => ({ ...prev, radius: clampedR, angle: nextAng }));
                      setActiveHud({
                        x: px + 14,
                        y: py - 24,
                        text: `r = ${formatNum(
                          unit === 'mm' ? Math.round(clampedR / 4) : (clampedR / pxPerUnitFor(unit)).toFixed(1),
                          nm
                        )} ${unitSuffix(unit, isAr)}`,
                      });
                    };
                    const onUp = () => {
                      setActiveHud(null);
                      window.removeEventListener('pointermove', onMove);
                      window.removeEventListener('pointerup', onUp);
                      window.removeEventListener('pointercancel', onUp);
                    };
                    window.addEventListener('pointermove', onMove, { passive: true });
                    window.addEventListener('pointerup', onUp, { passive: true });
                    window.addEventListener('pointercancel', onUp, { passive: true });
                  }}
                />
              )}
              <g
                transform={`translate(${tipX * camera.zoom}, ${tipY * camera.zoom})`}
                className="pointer-events-auto cursor-crosshair touch-none"
                onPointerDown={(e) => {
                  if (drawingLocked) return;
                  e.stopPropagation();
                  compassPrevAngleRef.current = rad;
                  let totalSweptRad = 0;
                  setCompassSweepDeg(0);
                  compassPointsRef.current = [
                    { x: compass.x + Math.cos(rad) * radius, y: compass.y + Math.sin(rad) * radius },
                  ];
                  const parentRect = rootRef.current?.getBoundingClientRect();
                  const onMove = (ev: PointerEvent) => {
                    const px = ev.clientX - (parentRect?.left ?? 0);
                    const py = ev.clientY - (parentRect?.top ?? 0);
                    const wx = (px - camera.panX) / camera.zoom;
                    const wy = (py - camera.panY) / camera.zoom;
                    const nextAng = Math.atan2(wy - compass.y, wx - compass.x);
                    let delta = nextAng - compassPrevAngleRef.current;
                    while (delta > Math.PI) delta -= Math.PI * 2;
                    while (delta < -Math.PI) delta += Math.PI * 2;
                    totalSweptRad += delta;
                    const steps = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 90)));
                    for (let s = 1; s <= steps; s++) {
                      const a = compassPrevAngleRef.current + (delta * s) / steps;
                      compassPointsRef.current.push({
                        x: compass.x + Math.cos(a) * radius,
                        y: compass.y + Math.sin(a) * radius,
                      });
                    }
                    compassPrevAngleRef.current = nextAng;
                    const sweptDeg = Math.min(360, Math.round((Math.abs(totalSweptRad) * 180) / Math.PI));
                    setCompassSweepDeg(sweptDeg);
                    setActiveHud({
                      x: px + 14,
                      y: py - 24,
                      text: `r=${formatNum(rDisplay, nm)}${unit} · ${formatNum(sweptDeg, nm)}°`,
                    });
                    setCompass((prev) => ({ ...prev, angle: (nextAng * 180) / Math.PI }));
                  };
                  const onUp = () => {
                    setActiveHud(null);
                    setCompassSweepDeg(null);
                    window.removeEventListener('pointermove', onMove);
                    window.removeEventListener('pointerup', onUp);
                    window.removeEventListener('pointercancel', onUp);
                    if (compassPointsRef.current.length > 2) {
                      onCommitStroke({
                        id: `comp-${Date.now()}`,
                        type: 'stroke',
                        tool: 'pen',
                        points: compassPointsRef.current,
                        color: activeColor,
                        size: strokeSize,
                        opacity: 1,
                      });
                      soundEngine.playClick();
                    }
                    compassPointsRef.current = [];
                  };
                  window.addEventListener('pointermove', onMove, { passive: true });
                  window.addEventListener('pointerup', onUp, { passive: true });
                  window.addEventListener('pointercancel', onUp, { passive: true });
                }}
              >
                <circle r={12} fill="#E11D48" stroke="#FFFFFF" strokeWidth={2.5} />
                <Pencil className="w-3 h-3 text-white -translate-x-1.5 -translate-y-1.5" />
              </g>
            </svg>

            {/* Compass Controls */}
            <div
              onPointerDown={(e) => {
                if (!isInteractiveTarget(e.target)) {
                  startDrag(e, 'compass', compass, setCompass);
                } else {
                  e.stopPropagation();
                }
              }}
              className="pointer-events-auto absolute top-10 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 shadow-xl border border-slate-200 dark:border-slate-700 text-xs whitespace-nowrap cursor-grab active:cursor-grabbing touch-none"
            >
              {!compass.locked && <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
              <span className="font-bold font-mono-num text-sky-600 dark:text-sky-400">
                r = {formatNum(rDisplay, nm)} {unitSuffix(unit, isAr)}
                {compassSweepDeg !== null ? ` · ${formatNum(compassSweepDeg, nm)}°` : ''}
              </span>
              <input
                type="range"
                min={30}
                max={340}
                value={radius}
                onChange={(e) => setCompass((p) => ({ ...p, radius: Number(e.target.value) }))}
                className="w-16 accent-sky-600"
              />
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  const pts: Point[] = [];
                  for (let d = 0; d <= 360; d += 3) {
                    const a = (d * Math.PI) / 180;
                    pts.push({ x: compass.x + Math.cos(a) * radius, y: compass.y + Math.sin(a) * radius });
                  }
                  onCommitStroke({
                    id: `comp-full-${Date.now()}`,
                    type: 'stroke',
                    tool: 'pen',
                    points: pts,
                    color: activeColor,
                    size: strokeSize,
                    opacity: 1,
                  });
                  soundEngine.playCheck();
                }}
                className="px-2 py-0.5 rounded bg-sky-600 text-white font-semibold hover:bg-sky-700"
              >
                {isAr ? 'دائرة' : 'Circle'}
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setCompass((p) => ({ ...p, locked: !p.locked }))}
                className={`p-1 rounded ${compass.locked ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                title={isAr ? 'قفل / فك قفل' : 'Lock / Unlock'}
              >
                {compass.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  soundEngine.playClick();
                  setPreview3d((cur) => (cur === 'compass' ? null : 'compass'));
                }}
                className={`px-1 py-0.5 rounded text-[9px] font-black flex items-center gap-0.5 ${preview3d === 'compass' ? 'bg-sky-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-700'}`}
                title={isAr ? 'معاينة الفرجار 3D' : 'Inspect Compass in 3D'}
              >
                <Box className="w-3 h-3" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpenInspector((cur) => (cur === 'compass' ? null : 'compass'))}
                className={`p-1 rounded ${openInspector === 'compass' ? 'bg-sky-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                title={isAr ? 'إعدادات الفرجار' : 'Compass Settings'}
              >
                <Settings2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (openInspector === 'compass') setOpenInspector(null);
                  setCompass((p) => ({ ...p, visible: false }));
                }}
                className="p-1 rounded hover:bg-rose-100 text-rose-500 cursor-pointer"
                aria-label={isAr ? 'إغلاق الفرجار' : 'Close Compass'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {openInspector === 'compass' && (
              <div className="pointer-events-auto absolute top-22 left-1/2 -translate-x-1/2 z-50">
                {renderCommonInspectorFields(
                  compass,
                  setCompass,
                  'sky',
                  () =>
                    setCompass((p) => ({
                      ...p,
                      radius: 120,
                      angle: 0,
                      unit: 'cm',
                      opacity: 0.95,
                      color: 'sky',
                      showTicks: true,
                      locked: false,
                    })),
                  <div className="space-y-2">
                    <label className="flex items-center justify-between gap-2">
                      <span>{isAr ? `نصف القطر (${unitSuffix(unit, true)})` : `Radius (${unit})`}</span>
                      <input
                        type="number"
                        min={unit === 'mm' ? 8 : 0.8}
                        max={unit === 'mm' ? 85 : 8.5}
                        step={unit === 'mm' ? 2 : 0.2}
                        value={Number(rDisplay)}
                        onChange={(e) => {
                          const v = Number(e.target.value) || 3;
                          const nextPx = Math.max(30, Math.min(340, Math.round(v * (unit === 'mm' ? 4 : pxPerUnitFor(unit)))));
                          setCompass((p) => ({ ...p, radius: nextPx }));
                        }}
                        className="w-20 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      <span>{isAr ? 'الوحدة' : 'Unit'}</span>
                      <div className="grid grid-cols-3 gap-1">
                        {(['cm', 'mm', 'in'] as const).map((u) => (
                          <button
                            key={u}
                            type="button"
                            onClick={() => setCompass((p) => ({ ...p, unit: u }))}
                            className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                              unit === u ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* 4. Set Square */}
      {setSquare.visible && (() => {
        const scale = setSquare.scale ?? 1;
        const size = 240 * camera.zoom * scale;
        const height = (setSquare.variant === '30-60' ? 240 * Math.tan(Math.PI / 6) : 240) * camera.zoom * scale;
        const pal = getPalette(setSquare.color, 'emerald');
        const opacity = setSquare.opacity ?? 0.88;
        const showTicks = setSquare.showTicks !== false;
        const nm = setSquare.numeralMode || numeralMode;
        return (
          <div
            style={{
              left: setSquare.x * camera.zoom + camera.panX,
              top: setSquare.y * camera.zoom + camera.panY,
              width: size,
              height,
              transform: `rotate(${setSquare.angle}deg)`,
              transformOrigin: '0 0',
            }}
            onPointerDown={(e) => startDrag(e, 'setSquare', setSquare, setSetSquare)}
            className={`${setSquare.locked ? 'pointer-events-none' : 'pointer-events-auto cursor-grab active:cursor-grabbing'} absolute select-none touch-none`}
          >
            <svg viewBox={`0 0 ${size} ${height}`} className="w-full h-full drop-shadow-xl overflow-visible" style={{ opacity }}>
              <polygon
                points={`0,0 ${size},0 0,${height}`}
                fill={pal.bg}
                stroke={pal.border}
                strokeWidth={2}
              />
              {showTicks &&
                Array.from({ length: 25 }).map((_, idx) => {
                  const xPos = idx * 10 * camera.zoom * scale;
                  if (xPos > size) return null;
                  const isMajor = idx % 4 === 0;
                  return (
                    <line
                      key={`tx-${idx}`}
                      x1={xPos}
                      y1={0}
                      x2={xPos}
                      y2={(isMajor ? 11 : 6) * camera.zoom}
                      stroke={pal.stroke}
                      strokeWidth={isMajor ? 1.3 : 0.8}
                    />
                  );
                })}
              {showTicks &&
                Array.from({ length: 25 }).map((_, idx) => {
                  const yPos = idx * 10 * camera.zoom * scale;
                  if (yPos > height) return null;
                  const isMajor = idx % 4 === 0;
                  return (
                    <line
                      key={`ty-${idx}`}
                      x1={0}
                      y1={yPos}
                      x2={(isMajor ? 11 : 6) * camera.zoom}
                      y2={yPos}
                      stroke={pal.stroke}
                      strokeWidth={isMajor ? 1.3 : 0.8}
                    />
                  );
                })}
              <polygon
                points={`${size * 0.16},${height * 0.16} ${size * 0.55},${height * 0.16} ${size * 0.16},${height * 0.55}`}
                fill="rgba(255,255,255,0.4)"
                stroke={pal.border}
                strokeWidth={1.2}
              />
              <rect x={0} y={0} width={14 * camera.zoom} height={14 * camera.zoom} fill="none" stroke={pal.border} strokeWidth={1.5} />
            </svg>
            <div
              onPointerDown={(e) => {
                if (!isInteractiveTarget(e.target)) {
                  startDrag(e, 'setSquare', setSquare, setSetSquare);
                } else {
                  e.stopPropagation();
                }
              }}
              className="pointer-events-auto absolute top-2 left-2 flex items-center gap-1 bg-white/94 dark:bg-slate-900/94 px-2 py-1 rounded-lg shadow border border-emerald-300 dark:border-slate-700 text-[10px] font-bold cursor-grab active:cursor-grabbing touch-none"
            >
              {!setSquare.locked && <GripVertical className="w-3 h-3 text-emerald-600/60 shrink-0" />}
              <span className="font-mono-num text-emerald-700 dark:text-emerald-300">
                {setSquare.variant === '30-60' ? '30°-60°' : '45°-45°'} · {formatNum(Math.round(setSquare.angle), nm)}°
              </span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={stampSetSquareTriangle}
                className="px-1.5 py-0.5 rounded bg-emerald-600 text-white hover:bg-emerald-700"
              >
                {isAr ? 'رسم' : 'Stamp'}
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() =>
                  setSetSquare((p) => ({
                    ...p,
                    variant: p.variant === '30-60' ? '45' : '30-60',
                  }))
                }
                className="p-1 rounded hover:bg-emerald-100"
                title={isAr ? 'تبديل نوع المثلث' : 'Switch angles'}
              >
                <RefreshCw className="w-3 h-3" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setSetSquare((p) => ({ ...p, locked: !p.locked }))}
                className={`p-1 rounded ${setSquare.locked ? 'bg-amber-500 text-slate-950' : 'hover:bg-emerald-100'}`}
                title={isAr ? 'قفل / فك قفل' : 'Lock / Unlock'}
              >
                {setSquare.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  soundEngine.playClick();
                  setPreview3d((cur) => (cur === 'setSquare' ? null : 'setSquare'));
                }}
                className={`px-1 py-0.5 rounded text-[9px] font-black flex items-center gap-0.5 ${preview3d === 'setSquare' ? 'bg-sky-600 text-white' : 'hover:bg-emerald-100 text-sky-700'}`}
                title={isAr ? 'معاينة المثلث 3D' : 'Inspect Set Square in 3D'}
              >
                <Box className="w-3 h-3" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpenInspector((cur) => (cur === 'setSquare' ? null : 'setSquare'))}
                className={`p-1 rounded ${openInspector === 'setSquare' ? 'bg-sky-600 text-white' : 'hover:bg-emerald-100'}`}
                title={isAr ? 'إعدادات المثلث' : 'Set Square Settings'}
              >
                <Settings2 className="w-3 h-3" />
              </button>
              {!setSquare.locked && (
                <button
                  type="button"
                  onPointerDown={(e) => startRotate(e, setSquare, setSetSquare)}
                  className="p-1 rounded hover:bg-emerald-100 cursor-grab touch-none"
                  title={isAr ? 'تدوير (Shift = ١٥°)' : 'Rotate (Shift = 15°)'}
                >
                  <RotateCw className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (openInspector === 'setSquare') setOpenInspector(null);
                  setSetSquare((p) => ({ ...p, visible: false }));
                }}
                className="p-1 rounded hover:bg-rose-100 text-rose-500 cursor-pointer"
                aria-label={isAr ? 'إغلاق المثلث' : 'Close Set Square'}
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            {openInspector === 'setSquare' && (
              <div
                className="pointer-events-auto absolute top-full mt-2 left-0 z-50"
                style={{ transform: `rotate(${-setSquare.angle}deg)`, transformOrigin: '0 0' }}
              >
                {renderCommonInspectorFields(
                  setSquare,
                  setSetSquare,
                  'emerald',
                  () =>
                    setSetSquare((p) => ({
                      ...p,
                      variant: '45',
                      angle: 0,
                      scale: 1,
                      opacity: 0.88,
                      color: 'emerald',
                      showTicks: true,
                      locked: false,
                    })),
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-1">
                      {(['45', '30-60'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSetSquare((p) => ({ ...p, variant: v }))}
                          className={`py-1 rounded text-[10px] font-black border ${
                            (setSquare.variant || '45') === v
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {v === '30-60' ? '30°-60°-90°' : '45°-45°-90°'}
                        </button>
                      ))}
                    </div>
                    <label className="block space-y-1">
                      <div className="flex items-center justify-between">
                        <span>{isAr ? 'الحجم' : 'Scale'}</span>
                        <span className="font-mono-num">{Math.round(scale * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.6}
                        max={1.8}
                        step={0.05}
                        value={scale}
                        onChange={(e) => setSetSquare((p) => ({ ...p, scale: Number(e.target.value) }))}
                        className="w-full accent-emerald-600"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* Live Numeric & Magnetic Snap HUD Readout */}
      {activeHud && (
        <div
          style={{ left: activeHud.x, top: activeHud.y }}
          className="pointer-events-none absolute z-40 px-3 py-1.5 rounded-xl bg-slate-950/95 text-white text-sm sm:text-base font-black font-mono-num shadow-2xl border-2 border-sky-400 whitespace-nowrap tabular-nums"
        >
          {activeHud.text}
        </div>
      )}

      {/* Interactive 3D Geometry Instrument Viewer Modal */}
      {preview3d && (
        <TeacherTool3DModal
          visible={Boolean(preview3d)}
          onClose={() => setPreview3d(null)}
          toolId={preview3d}
          modelKeyOverride={
            preview3d === 'setSquare'
              ? 'setsquare'
              : preview3d === 'ruler'
              ? 'ruler'
              : preview3d === 'protractor'
              ? 'protractor'
              : 'compass'
          }
          titleAr={
            preview3d === 'ruler'
              ? 'المسطرة الهندسية'
              : preview3d === 'protractor'
              ? 'المنقلة الهندسية'
              : preview3d === 'compass'
              ? 'الفرجار الهندسي'
              : 'المثلثات الهندسية'
          }
          titleEn={
            preview3d === 'ruler'
              ? 'Geometry Ruler'
              : preview3d === 'protractor'
              ? 'Geometry Protractor'
              : preview3d === 'compass'
              ? 'Geometry Compass'
              : 'Set Squares'
          }
          icon={
            preview3d === 'ruler'
              ? '📏'
              : preview3d === 'protractor'
              ? '📐'
              : preview3d === 'compass'
              ? '🧭'
              : '📐'
          }
          language={language}
        />
      )}
    </div>
  );
};
