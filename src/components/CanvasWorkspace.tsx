import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Trash2, Copy, Group, Ungroup, ArrowUpToLine, ArrowDownToLine, Move, Lock, Unlock, Minus, Plus, RotateCwSquare } from 'lucide-react';
import {
  ActiveLaserStroke,
  BoardElement,
  BoardPage,
  CameraState,
  FloatingEffectParticle,
  GeometryToolState,
  GridDensity,
  Point,
  RemoteCursor,
  ShapeElement,
  ShapeKind,
  StrokeElement,
  TextElement,
  ToolType,
} from '../types/whiteboard';
import {
  drawBackgroundPattern,
  drawShapeElement,
  drawStrokeElement,
  getElementBounds,
  getGridStep,
  hitTestElement,
  hitTestElementRect,
  renderInkLayerToCanvas,
} from '../utils/canvasRenderer';
import { recognizeAutoShape } from '../utils/shapeRecognizer';
import { formatNum, NumeralMode } from '../utils/numerals';
import { getSmartBoardDpr } from '../utils/canvasPerf';
import { Language, TRANSLATIONS } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { BoardDomElements } from './BoardDomElements';
import { BoardFrameOverlay } from './BoardFrameOverlay';
import { InteractiveThemeDef } from '../data/interactiveThemes';
import { ThemeAmbientOverlay } from './ThemeAmbientOverlay';
import {
  AmbientDensity,
  AmbientEffectMode,
  AmbientParticleEngine,
} from './AmbientParticleEngine';
import { OverlayInteractMode, ScreenMediaBackdrop } from '../hooks/useScreenCaptureOverlay';
import { ToolCursorOverlay } from './ToolCursorOverlay';

const LINEAR_SHAPES = new Set<ShapeKind>([
  'line',
  'dottedLine',
  'dashedLine',
  'parallelLines',
  'arrow',
  'dottedArrow',
  'doubleArrow',
  'curvedLine',
  'curvedArrow',
]);

interface AlignmentGuide {
  axis: 'x' | 'y';
  pos: number;
  start: number;
  end: number;
}

interface CanvasWorkspaceProps {
  page: BoardPage;
  camera: CameraState;
  setCamera: React.Dispatch<React.SetStateAction<CameraState>>;
  activeTool: ToolType;
  activeShape: ShapeKind;
  shapeFilled: boolean;
  shapeGradient?: [string, string] | null;
  autoShapeEnabled: boolean;
  color: string;
  strokeSize: number;
  opacity: number;
  fontSize: number;
  fontFamily: string;
  textBgColor: string;
  textBold?: boolean;
  textItalic?: boolean;
  textUnderline?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  darkMode: boolean;
  turboMode: boolean;
  numeralMode: NumeralMode;
  language: Language;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  onCommitElements: (nextElements: BoardElement[]) => void;
  onUpdateElement: (id: string, patch: Partial<BoardElement>, pushHistory?: boolean) => void;
  onDeleteSelected: () => void;
  onDuplicateSelected: () => void;
  onCopySelected?: () => void;
  onGroupSelected: () => void;
  onUngroupSelected: () => void;
  onBringForward: () => void;
  onSendBackward?: () => void;
  onToggleLockSelected?: () => void;
  rulerState: GeometryToolState;
  setSquareState: GeometryToolState;
  protractorState?: GeometryToolState;
  compassState?: GeometryToolState;
  particlesRef: React.MutableRefObject<FloatingEffectParticle[]>;
  canvasSizeRef: React.MutableRefObject<{ width: number; height: number }>;
  onBoardInteract?: () => void;
  drawingLocked?: boolean;
  remoteCursors?: RemoteCursor[];
  onPointerWorldMove?: (wx: number, wy: number) => void;
  gridSnapEnabled?: boolean;
  gridDensity?: GridDensity;
  showGridOverlay?: boolean;
  hasActiveStamp?: boolean;
  onStampCanvas?: (wx: number, wy: number) => void;
  ambientColorFlow?: boolean;
  cartoonOverlayDimmer?: number;
  cartoonDimmerTone?: 'auto' | 'light' | 'dark';
  onInsertTextToBoard?: (text: string) => void;
  onInsertImageToBoard?: (dataUrl: string, width: number, height: number, label: string) => void;
  activeTheme?: InteractiveThemeDef;
  themeMotionEnabled?: boolean;
  ambientParticleEffect?: Exclude<AmbientEffectMode, 'auto'> | null;
  ambientParticleDensity?: AmbientDensity;
  ambientParticleEnabled?: boolean;
  screenCaptureStream?: MediaStream | null;
  screenBackdrop?: ScreenMediaBackdrop | null;
  screenCaptureWashOpacity?: number;
  screenOverlayInteractMode?: OverlayInteractMode;
  laserColor?: string;
  laserFadeMs?: number;
  underlayOverlay?: React.ReactNode;
}

interface SnapResult extends Point {
  snapped: 'vertex' | 'edge' | 'grid' | null;
  label?: string;
}

function snapWorldPoint(
  wx: number,
  wy: number,
  ruler: GeometryToolState,
  setSquare: GeometryToolState,
  gridSnapEnabled: boolean,
  gridStep: number,
  protractor?: GeometryToolState,
  compass?: GeometryToolState,
  boardElements?: BoardElement[]
): SnapResult {
  const vertexPoints: Array<{ x: number; y: number; label?: string }> = [];
  const candidates: Array<{ x1: number; y1: number; x2: number; y2: number; unitDiv?: number; unitSuffix?: string }> = [];

  if (ruler.visible) {
    const len = ruler.length ?? 440;
    const rad = (ruler.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const isIn = ruler.unit === 'in';
    const pxPerUnit = isIn ? 48 : 40;
    const suffix = isIn ? 'in' : 'cm';

    vertexPoints.push(
      { x: ruler.x, y: ruler.y, label: `0 ${suffix}` },
      { x: ruler.x + cos * len, y: ruler.y + sin * len, label: `${(len / pxPerUnit).toFixed(1)} ${suffix}` }
    );
    // Major tick snap targets along ruler top edge
    const majorCount = Math.floor(len / pxPerUnit);
    for (let u = 1; u <= majorCount; u++) {
      const dist = u * pxPerUnit;
      vertexPoints.push({
        x: ruler.x + cos * dist,
        y: ruler.y + sin * dist,
        label: `${u} ${suffix}`,
      });
    }

    // Top edge of ruler
    candidates.push({
      x1: ruler.x,
      y1: ruler.y,
      x2: ruler.x + cos * len,
      y2: ruler.y + sin * len,
      unitDiv: pxPerUnit,
      unitSuffix: suffix,
    });
    // Bottom edge of ruler (76px height perpendicular)
    const nx = -sin * 76;
    const ny = cos * 76;
    vertexPoints.push(
      { x: ruler.x + nx, y: ruler.y + ny },
      { x: ruler.x + nx + cos * len, y: ruler.y + ny + sin * len }
    );
    candidates.push({
      x1: ruler.x + nx,
      y1: ruler.y + ny,
      x2: ruler.x + nx + cos * len,
      y2: ruler.y + ny + sin * len,
    });
  }

  if (setSquare.visible) {
    const size = 240;
    const rad = (setSquare.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const h = setSquare.variant === '30-60' ? size * Math.tan(Math.PI / 6) : size;
    const p0 = { x: setSquare.x, y: setSquare.y, label: '90°' };
    const p1 = { x: setSquare.x + cos * size, y: setSquare.y + sin * size, label: setSquare.variant === '30-60' ? '30°' : '45°' };
    const p2 = {
      x: setSquare.x - sin * h,
      y: setSquare.y + cos * h,
      label: setSquare.variant === '30-60' ? '60°' : '45°',
    };
    vertexPoints.push(p0, p1, p2);
    candidates.push({ x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, unitDiv: 40, unitSuffix: 'cm' });
    candidates.push({ x1: p0.x, y1: p0.y, x2: p2.x, y2: p2.y, unitDiv: 40, unitSuffix: 'cm' });
    candidates.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, unitDiv: 40, unitSuffix: 'cm' });
  }

  if (protractor?.visible) {
    const rad = (protractor.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    vertexPoints.push(
      { x: protractor.x, y: protractor.y, label: '0°/⊕' },
      { x: protractor.x + cos * 148, y: protractor.y + sin * 148, label: '0°' },
      { x: protractor.x - cos * 148, y: protractor.y - sin * 148, label: '180°' }
    );
    candidates.push({
      x1: protractor.x - cos * 148,
      y1: protractor.y - sin * 148,
      x2: protractor.x + cos * 148,
      y2: protractor.y + sin * 148,
    });
  }

  if (compass?.visible) {
    const r = compass.radius ?? 120;
    const rad = (compass.angle * Math.PI) / 180;
    vertexPoints.push(
      { x: compass.x, y: compass.y, label: '⊙' },
      { x: compass.x + Math.cos(rad) * r, y: compass.y + Math.sin(rad) * r, label: `r=${(r / 40).toFixed(1)}cm` }
    );
  }

  // Board points & line segments magnetic snapping (strokes endpoints & geometric shape vertices/edges)
  if (boardElements && boardElements.length > 0) {
    const recent = boardElements.slice(-40);
    for (const el of recent) {
      if (el.type === 'stroke' && el.tool !== 'pixelEraser' && el.points.length >= 2) {
        const pStart = el.points[0];
        const pEnd = el.points[el.points.length - 1];
        vertexPoints.push({ x: pStart.x, y: pStart.y }, { x: pEnd.x, y: pEnd.y });
        if (el.points.length <= 25) {
          candidates.push({ x1: pStart.x, y1: pStart.y, x2: pEnd.x, y2: pEnd.y });
        }
      } else if (el.type === 'shape') {
        const x1 = el.x;
        const y1 = el.y;
        const x2 = el.x + el.width;
        const y2 = el.y + el.height;
        if (LINEAR_SHAPES.has(el.shape)) {
          vertexPoints.push({ x: x1, y: y1 }, { x: x2, y: y2 }, { x: (x1 + x2) / 2, y: (y1 + y2) / 2 });
          candidates.push({ x1, y1, x2, y2, unitDiv: 40, unitSuffix: 'cm' });
        } else {
          const minX = Math.min(x1, x2);
          const maxX = Math.max(x1, x2);
          const minY = Math.min(y1, y2);
          const maxY = Math.max(y1, y2);
          vertexPoints.push(
            { x: minX, y: minY },
            { x: maxX, y: minY },
            { x: maxX, y: maxY },
            { x: minX, y: maxY },
            { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
          );
        }
      }
    }
  }

  // 1. Priority magnetic vertex / major tick snap
  let bestVertex: { x: number; y: number; d: number; label?: string } | null = null;
  for (const vp of vertexPoints) {
    const d = Math.hypot(wx - vp.x, wy - vp.y);
    if (d < 13 && (!bestVertex || d < bestVertex.d)) {
      bestVertex = { ...vp, d };
    }
  }
  if (bestVertex) {
    return { x: bestVertex.x, y: bestVertex.y, snapped: 'vertex', label: bestVertex.label };
  }

  // 2. Magnetic edge snap (Ruler, Set Square, Protractor baseline)
  for (const seg of candidates) {
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) continue;
    const t = Math.max(0, Math.min(1, ((wx - seg.x1) * dx + (wy - seg.y1) * dy) / lenSq));
    const px = seg.x1 + t * dx;
    const py = seg.y1 + t * dy;
    if (Math.hypot(wx - px, wy - py) < 16) {
      const label = seg.unitDiv
        ? `${((t * Math.sqrt(lenSq)) / seg.unitDiv).toFixed(1)} ${seg.unitSuffix || 'cm'}`
        : undefined;
      return { x: px, y: py, snapped: 'edge', label };
    }
  }

  // 3. Compass circumference magnetic snap
  if (compass?.visible) {
    const r = compass.radius ?? 120;
    const dist = Math.hypot(wx - compass.x, wy - compass.y);
    if (Math.abs(dist - r) < 14 && dist > 1) {
      const ang = Math.atan2(wy - compass.y, wx - compass.x);
      return {
        x: compass.x + Math.cos(ang) * r,
        y: compass.y + Math.sin(ang) * r,
        snapped: 'edge',
        label: `r=${(r / 40).toFixed(1)}cm`,
      };
    }
  }

  if (gridSnapEnabled) {
    const gx = Math.round(wx / gridStep) * gridStep;
    const gy = Math.round(wy / gridStep) * gridStep;
    if (Math.hypot(wx - gx, wy - gy) < Math.max(12, gridStep * 0.45)) {
      return { x: gx, y: gy, snapped: 'grid' };
    }
  }

  return { x: wx, y: wy, snapped: null };
}

export const CanvasWorkspace: React.FC<CanvasWorkspaceProps> = ({
  page,
  camera,
  setCamera,
  activeTool,
  activeShape,
  shapeFilled,
  shapeGradient = null,
  autoShapeEnabled,
  color,
  strokeSize,
  opacity,
  fontSize,
  fontFamily,
  textBgColor,
  textBold = false,
  textItalic = false,
  textUnderline = false,
  textAlign,
  darkMode,
  turboMode,
  numeralMode,
  language,
  selectedIds,
  setSelectedIds,
  onCommitElements,
  onUpdateElement,
  onDeleteSelected,
  onDuplicateSelected,
  onCopySelected,
  onGroupSelected,
  onUngroupSelected,
  onBringForward,
  onSendBackward,
  onToggleLockSelected,
  rulerState,
  setSquareState,
  protractorState,
  compassState,
  particlesRef,
  canvasSizeRef,
  onBoardInteract,
  drawingLocked = false,
  remoteCursors = [],
  onPointerWorldMove,
  gridSnapEnabled = false,
  gridDensity = 'medium',
  showGridOverlay = false,
  hasActiveStamp = false,
  onStampCanvas,
  ambientColorFlow = false,
  cartoonOverlayDimmer = 0.36,
  cartoonDimmerTone = 'auto',
  onInsertTextToBoard,
  onInsertImageToBoard,
  activeTheme,
  themeMotionEnabled = true,
  ambientParticleEffect = null,
  ambientParticleDensity = 'medium',
  ambientParticleEnabled = true,
  screenCaptureStream = null,
  screenBackdrop = null,
  screenCaptureWashOpacity = 0.04,
  screenOverlayInteractMode = 'draw',
  laserColor,
  laserFadeMs = 2400,
  underlayOverlay,
}) => {
  const imageBaseSizeRef = useRef<Record<string, { width: number; height: number }>>({});
  const hasDesktopOverlay = Boolean(screenCaptureStream || screenBackdrop);
  const isInteractPassthrough = hasDesktopOverlay && screenOverlayInteractMode === 'interact';
  const themePalette = activeTheme ? (darkMode ? activeTheme.night : activeTheme.day) : null;
  const selectionStroke = themePalette?.cursorColor || '#0EA5E9';
  const containerRef = useRef<HTMLDivElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const screenVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = screenVideoRef.current;
    if (!vid) return;
    if (screenCaptureStream) {
      vid.srcObject = screenCaptureStream;
      vid.play().catch(() => {});
    } else {
      vid.srcObject = null;
    }
    return () => {
      if (vid) vid.srcObject = null;
    };
  }, [screenCaptureStream]);

  const [viewportSize, setViewportSize] = useState({ width: 1280, height: 720 });
  const [spacePressed, setSpacePressed] = useState(false);
  const [ambientStep, setAmbientStep] = useState(0);
  const [themeTapBursts, setThemeTapBursts] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const lastThemeSoundTimeRef = useRef<number>(0);
  const laserFadeMsRef = useRef<number>(laserFadeMs);
  laserFadeMsRef.current = laserFadeMs;

  // Zero-lag tool-matched cursor state & DOM ref (fully isolated from React re-renders during pointer moves/clicks)
  const customCursorRef = useRef<HTMLDivElement>(null);
  const cursorVisibleRef = useRef(false);
  const hoverInteractiveRef = useRef(false);
  const isPointerPressedRef = useRef(false);
  const containerRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);
  const cursorPosRef = useRef<{ x: number; y: number }>({ x: -9999, y: -9999 });
  const cursorRafRef = useRef<number | null>(null);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [isHoveringInteractiveDom, setIsHoveringInteractiveDom] = useState(false);

  const refreshContainerRect = useCallback(() => {
    const el = containerRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cached = { left: r.left, top: r.top, width: r.width, height: r.height };
    containerRectRef.current = cached;
    return cached;
  }, []);

  const getCachedContainerRect = useCallback(() => {
    return containerRectRef.current ?? refreshContainerRect();
  }, [refreshContainerRect]);

  const setCursorPressedAttr = useCallback((pressed: boolean) => {
    if (isPointerPressedRef.current === pressed) return;
    isPointerPressedRef.current = pressed;
    if (customCursorRef.current) {
      if (pressed) {
        customCursorRef.current.dataset.pressed = 'true';
      } else {
        delete customCursorRef.current.dataset.pressed;
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (cursorRafRef.current !== null) {
        window.cancelAnimationFrame(cursorRafRef.current);
        cursorRafRef.current = null;
      }
    };
  }, []);

  const syncCustomCursorFromEvent = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const isTouchEraser = e.pointerType === 'touch' && (activeTool === 'objectEraser' || activeTool === 'pixelEraser');
    if (e.pointerType === 'touch' && !isTouchEraser) {
      if (cursorVisibleRef.current) {
        cursorVisibleRef.current = false;
        setCursorVisible(false);
      }
      return;
    }
    const rect = getCachedContainerRect();
    if (rect) {
      cursorPosRef.current.x = e.clientX - rect.left;
      cursorPosRef.current.y = e.clientY - rect.top;
      if (cursorRafRef.current === null) {
        cursorRafRef.current = window.requestAnimationFrame(() => {
          cursorRafRef.current = null;
          if (customCursorRef.current) {
            customCursorRef.current.style.transform = `translate3d(${cursorPosRef.current.x}px, ${cursorPosRef.current.y}px, 0)`;
          }
        });
      }
    }
    const target = e.target as HTMLElement | null;
    const overDom = Boolean(
      target?.closest(
        '[data-board-dom-item="true"], [data-board-widget="true"], [data-resize-handle], button, input, textarea, select, a'
      )
    );
    if (hoverInteractiveRef.current !== overDom) {
      hoverInteractiveRef.current = overDom;
      setIsHoveringInteractiveDom(overDom);
    }
    if (!cursorVisibleRef.current) {
      cursorVisibleRef.current = true;
      setCursorVisible(true);
    }
  }, [getCachedContainerRect, activeTool]);

  useEffect(() => {
    if (!ambientColorFlow) return;
    const id = window.setInterval(() => {
      setAmbientStep((s) => (s + 1) % 5);
    }, 10000);
    return () => window.clearInterval(id);
  }, [ambientColorFlow]);

  const ambientTint = React.useMemo(() => {
    if (!ambientColorFlow) return 'transparent';
    const themedTints = activeTheme
      ? (darkMode ? activeTheme.night.ambientWashColors : activeTheme.day.ambientWashColors)
      : null;
    if (themedTints && themedTints.length > 0) {
      return themedTints[ambientStep % themedTints.length];
    }
    const dayTints = [
      'rgba(56, 189, 248, 0.08)',
      'rgba(16, 185, 129, 0.08)',
      'rgba(245, 158, 11, 0.07)',
      'rgba(168, 85, 247, 0.07)',
      'rgba(244, 114, 182, 0.07)',
    ];
    const nightTints = [
      'rgba(14, 165, 233, 0.14)',
      'rgba(99, 102, 241, 0.15)',
      'rgba(20, 184, 166, 0.13)',
      'rgba(139, 92, 246, 0.14)',
      'rgba(59, 130, 246, 0.13)',
    ];
    return (darkMode ? nightTints : dayTints)[ambientStep % 5];
  }, [ambientColorFlow, ambientStep, darkMode, activeTheme]);

  // Active drawing/dragging state stored in refs for 60fps zero-lag canvas rendering
  const activeStrokeRef = useRef<StrokeElement | null>(null);
  const activeShapeRef = useRef<ShapeElement | null>(null);
  const laserStrokesRef = useRef<ActiveLaserStroke[]>([]);
  const activeLaserRef = useRef<ActiveLaserStroke | null>(null);
  const snapIndicatorRef = useRef<SnapResult | null>(null);
  const alignmentGuidesRef = useRef<AlignmentGuide[]>([]);
  const [transformHud, setTransformHud] = useState<string | null>(null);

  const interactionModeRef = useRef<
    'none' | 'pan' | 'draw' | 'shape' | 'eraseObject' | 'selectMove' | 'selectResize' | 'selectRotate' | 'marquee'
  >('none');

  // Smart eraser drag session — batches an entire swipe into ONE single Undo history entry
  const eraseSessionElementsRef = useRef<BoardElement[] | null>(null);
  const eraseSessionChangedRef = useRef(false);

  const getSpongeWorldHalfExtents = useCallback(() => {
    const spongeScreenW = Math.max(52, Math.min(100, Math.round(strokeSize * 2.8)));
    const spongeScreenH = Math.round(spongeScreenW * 0.62);
    const zoom = Math.max(0.05, camera.zoom);
    return {
      halfW: spongeScreenW / 2 / zoom,
      halfH: spongeScreenH / 2 / zoom,
    };
  }, [strokeSize, camera.zoom]);

  const sweepSmartEraseAt = useCallback(
    (wx: number, wy: number) => {
      const source = eraseSessionElementsRef.current ?? page.elements;
      const { halfW, halfH } = getSpongeWorldHalfExtents();
      let removedAny = false;
      const next = source.filter((el) => {
        if (el.locked) return true;
        if (el.type === 'stroke' && el.tool === 'pixelEraser') return true;
        const hit = hitTestElementRect(el, wx, wy, halfW, halfH);
        if (hit) removedAny = true;
        return !hit;
      });
      if (removedAny) {
        eraseSessionElementsRef.current = next;
        eraseSessionChangedRef.current = true;
        onUpdateElement('__BATCH__', { __replaceAll: next } as unknown as Partial<BoardElement>, false);
      }
    },
    [page.elements, getSpongeWorldHalfExtents, onUpdateElement]
  );

  const panStartRef = useRef<{ clientX: number; clientY: number; panX: number; panY: number }>({
    clientX: 0,
    clientY: 0,
    panX: 0,
    panY: 0,
  });

  const selectDragRef = useRef<{
    startWorldX: number;
    startWorldY: number;
    origElements: BoardElement[];
    centerX: number;
    centerY: number;
    origBounds: { x: number; y: number; width: number; height: number };
    resizeHandle?: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
  } | null>(null);

  const latestTransformElementsRef = useRef<BoardElement[] | null>(null);
  const marqueeRef = useRef<{ x1: number; y1: number; x2: number; y2: number } | null>(null);

  // Pinch zoom multi-touch tracking
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; midX: number; midY: number; zoom: number; panX: number; panY: number } | null>(
    null
  );
  const pendingCameraRef = useRef<CameraState | null>(null);
  const cameraRafRef = useRef<number | null>(null);

  const scheduleCameraUpdate = useCallback(
    (next: CameraState) => {
      pendingCameraRef.current = next;
      if (cameraRafRef.current === null) {
        cameraRafRef.current = window.requestAnimationFrame(() => {
          cameraRafRef.current = null;
          if (pendingCameraRef.current) {
            setCamera(pendingCameraRef.current);
            pendingCameraRef.current = null;
          }
        });
      }
    },
    [setCamera]
  );

  useEffect(() => {
    return () => {
      if (cameraRafRef.current !== null) {
        window.cancelAnimationFrame(cameraRafRef.current);
        cameraRafRef.current = null;
      }
    };
  }, []);

  // Inline text editor state
  const [textDraft, setTextDraft] = useState<{
    id?: string;
    x: number;
    y: number;
    text: string;
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    bgColor?: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    align?: 'left' | 'center' | 'right';
  } | null>(null);

  const t = TRANSLATIONS[language];
  const gridStep = getGridStep(gridDensity);
  const effectiveShowGrid = showGridOverlay || page.showGridOverlay || false;
  const effectiveGridDensity = page.gridDensity ?? gridDensity;

  // Debounced ResizeObserver + cached container rect (immediate initial measurement, zero layout thrash on move)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let resizeTimer: number | null = null;
    const syncSize = (rawW: number, rawH: number) => {
      const w = Math.max(300, Math.floor(rawW));
      const h = Math.max(300, Math.floor(rawH));
      setViewportSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      canvasSizeRef.current = { width: w, height: h };
    };
    const rect = refreshContainerRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      syncSize(rect.width, rect.height);
    }
    const ro = new ResizeObserver((entries) => {
      const last = entries[entries.length - 1];
      if (!last) return;
      const { width, height } = last.contentRect;
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        refreshContainerRect();
        syncSize(width, height);
      }, 70);
    });
    const onScrollOrResize = () => {
      refreshContainerRect();
    };
    ro.observe(el);
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('scroll', onScrollOrResize, { passive: true, capture: true });
    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      ro.disconnect();
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [canvasSizeRef, refreshContainerRect]);

  // Spacebar pan listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag ?? '') && !target?.isContentEditable) {
        e.preventDefault();
        setSpacePressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Coordinate conversions using cached container rect (zero forced reflow per move)
  const screenToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = getCachedContainerRect();
      const sx = clientX - (rect?.left ?? 0);
      const sy = clientY - (rect?.top ?? 0);
      return {
        x: (sx - camera.panX) / camera.zoom,
        y: (sy - camera.panY) / camera.zoom,
      };
    },
    [camera, getCachedContainerRect]
  );

  const safeBgOpacity =
    typeof page.backgroundOpacity === 'number' && Number.isFinite(page.backgroundOpacity)
      ? Math.max(0, Math.min(1, page.backgroundOpacity))
      : 1;
  const renderBackgroundRef = useRef<() => void>(() => {});
  const renderInkRef = useRef<() => void>(() => {});

  // Render background layer
  const renderBackground = useCallback(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const dpr = getSmartBoardDpr(viewportSize.width, viewportSize.height, turboMode);
    const targetW = Math.round(viewportSize.width * dpr);
    const targetH = Math.round(viewportSize.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewportSize.width, viewportSize.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = turboMode ? 'medium' : 'high';
    if (hasDesktopOverlay) {
      // Keep canvas fully transparent (0) or adjustable semi-transparent (up to 0.85)
      if (screenCaptureWashOpacity > 0) {
        ctx.fillStyle = darkMode
          ? `rgba(15, 23, 42, ${Math.min(0.85, screenCaptureWashOpacity)})`
          : `rgba(255, 255, 255, ${Math.min(0.85, screenCaptureWashOpacity)})`;
        ctx.fillRect(0, 0, viewportSize.width, viewportSize.height);
      }
      ctx.restore();
      return;
    }
    drawBackgroundPattern(
      ctx,
      viewportSize.width,
      viewportSize.height,
      camera,
      page.backgroundColor,
      page.layout,
      page.kidsTheme,
      darkMode,
      numeralMode,
      () => renderBackgroundRef.current(),
      page.customBgSrc,
      page.customBgFit ?? 'contain',
      typeof page.customBgOpacity === 'number' && Number.isFinite(page.customBgOpacity) ? page.customBgOpacity : 1,
      page.customBgBox,
      typeof page.kidsThemeOpacity === 'number' && Number.isFinite(page.kidsThemeOpacity) ? page.kidsThemeOpacity : 1,
      effectiveShowGrid,
      effectiveGridDensity,
      page.kidsThemeFit ?? 'adaptive',
      page.lineColor,
      page.accentLineColor,
      activeTheme
        ? {
            id: activeTheme.id,
            canvasPattern: activeTheme.canvasPattern,
            palette: darkMode ? activeTheme.night : activeTheme.day,
          }
        : undefined,
      safeBgOpacity,
      cartoonOverlayDimmer,
      cartoonDimmerTone,
      page.lineWidth ?? 1,
      page.showLayoutLines !== false,
      page.showMarginLine !== false
    );
    ctx.restore();
  }, [
    viewportSize,
    camera,
    page.backgroundColor,
    page.backgroundOpacity,
    page.layout,
    page.lineColor,
    page.accentLineColor,
    page.lineWidth,
    page.showLayoutLines,
    page.showMarginLine,
    page.kidsTheme,
    page.kidsThemeOpacity,
    page.kidsThemeFit,
    page.customBgSrc,
    page.customBgFit,
    page.customBgOpacity,
    page.customBgBox,
    effectiveShowGrid,
    effectiveGridDensity,
    darkMode,
    numeralMode,
    turboMode,
    activeTheme,
    hasDesktopOverlay,
    cartoonOverlayDimmer,
    cartoonDimmerTone,
    screenCaptureWashOpacity,
    safeBgOpacity,
  ]);

  renderBackgroundRef.current = renderBackground;

  useEffect(() => {
    renderBackground();
  }, [renderBackground]);

  // Render committed ink layer
  const renderInk = useCallback(() => {
    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    const dpr = getSmartBoardDpr(viewportSize.width, viewportSize.height, turboMode);
    const targetW = Math.round(viewportSize.width * dpr);
    const targetH = Math.round(viewportSize.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewportSize.width, viewportSize.height);
    renderInkLayerToCanvas(
      ctx,
      page.elements,
      camera,
      turboMode,
      () => renderInkRef.current(),
      viewportSize.width,
      viewportSize.height
    );
    ctx.restore();
  }, [viewportSize, page.elements, camera, turboMode]);

  renderInkRef.current = renderInk;

  useEffect(() => {
    renderInk();
  }, [renderInk]);

  // Selection bounding box calculation
  const selectionBounds = React.useMemo(() => {
    if (selectedIds.length === 0) return null;
    const selectedEls = page.elements.filter((el) => selectedIds.includes(el.id));
    if (selectedEls.length === 0) return null;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const el of selectedEls) {
      const b = getElementBounds(el);
      if (b.x < minX) minX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.x + b.width > maxX) maxX = b.x + b.width;
      if (b.y + b.height > maxY) maxY = b.y + b.height;
    }
    return {
      x: minX,
      y: minY,
      width: Math.max(16, maxX - minX),
      height: Math.max(16, maxY - minY),
    };
  }, [selectedIds, page.elements]);

  // On-demand animation loop for active stroke, laser pen fading, marquee, selection box, and celebration particles.
  // Completely halts requestAnimationFrame when idle so laptops stay at 0% idle CPU/GPU.
  const wakeFxLoopRef = useRef<() => void>(() => {});
  useEffect(() => {
    let rafId = 0;
    let fxWasEmpty = false;
    let disposed = false;

    const scheduleFrame = () => {
      if (disposed || rafId !== 0) return;
      rafId = requestAnimationFrame(loop);
    };

    const loop = () => {
      rafId = 0;
      if (disposed) return;
      const canvas = fxCanvasRef.current;
      if (canvas) {
        const dpr = getSmartBoardDpr(viewportSize.width, viewportSize.height, turboMode);
        const targetW = Math.round(viewportSize.width * dpr);
        const targetH = Math.round(viewportSize.height * dpr);
        const sizeChanged = canvas.width !== targetW || canvas.height !== targetH;
        if (sizeChanged) {
          canvas.width = targetW;
          canvas.height = targetH;
          fxWasEmpty = false;
        }
        const hasFxContent = Boolean(
          activeStrokeRef.current ||
            activeShapeRef.current ||
            alignmentGuidesRef.current.length > 0 ||
            snapIndicatorRef.current?.snapped ||
            activeLaserRef.current ||
            laserStrokesRef.current.length > 0 ||
            marqueeRef.current ||
            particlesRef.current.length > 0
        );
        if (!hasFxContent) {
          if (!fxWasEmpty) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
            fxWasEmpty = true;
          }
          // Stop RAF completely until next interaction or particle wake event
          return;
        }
        fxWasEmpty = false;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, viewportSize.width, viewportSize.height);

          // World-transformed previews
          ctx.save();
          ctx.translate(camera.panX, camera.panY);
          ctx.scale(camera.zoom, camera.zoom);

          if (activeStrokeRef.current) {
            drawStrokeElement(ctx, activeStrokeRef.current, turboMode);
          }
          if (activeShapeRef.current) {
            const shp = activeShapeRef.current;
            drawShapeElement(ctx, shp);

            // Live dimension / angle precision HUD while drawing shapes & lines
            const isLinear = LINEAR_SHAPES.has(shp.shape);
            const hudText = isLinear
              ? `L: ${Math.round(Math.hypot(shp.width, shp.height))}px · ∠ ${Math.round(((Math.atan2(shp.height, shp.width) * 180) / Math.PI + 360) % 360)}°`
              : `${Math.round(Math.abs(shp.width))} × ${Math.round(Math.abs(shp.height))} px`;
            const anchorX = shp.x + shp.width;
            const anchorY = shp.y + shp.height;
            ctx.save();
            ctx.font = `700 ${11 / camera.zoom}px IBM Plex Mono, monospace`;
            const tw = ctx.measureText(hudText).width + 14 / camera.zoom;
            const th = 22 / camera.zoom;
            const bx = anchorX + 10 / camera.zoom;
            const by = anchorY - th - 8 / camera.zoom;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, th, 6 / camera.zoom);
            ctx.fill();
            ctx.fillStyle = '#38BDF8';
            ctx.textBaseline = 'middle';
            ctx.fillText(hudText, bx + 7 / camera.zoom, by + th / 2);
            ctx.restore();
          }

          // Smart Magnetic Alignment Guides
          if (alignmentGuidesRef.current.length > 0) {
            ctx.save();
            ctx.strokeStyle = '#F43F5E';
            ctx.lineWidth = 1.5 / camera.zoom;
            ctx.setLineDash([5 / camera.zoom, 4 / camera.zoom]);
            for (const g of alignmentGuidesRef.current) {
              ctx.beginPath();
              if (g.axis === 'x') {
                ctx.moveTo(g.pos, g.start - 20 / camera.zoom);
                ctx.lineTo(g.pos, g.end + 20 / camera.zoom);
              } else {
                ctx.moveTo(g.start - 20 / camera.zoom, g.pos);
                ctx.lineTo(g.end + 20 / camera.zoom, g.pos);
              }
              ctx.stroke();
            }
            ctx.restore();
          }

          // Magnetic Snap Indicator Dot (Vertex, Edge, or Grid Intersection) + Measurement Badge
          if (snapIndicatorRef.current?.snapped) {
            const sp = snapIndicatorRef.current;
            const r = (sp.snapped === 'vertex' ? 7.5 : 6) / camera.zoom;
            const snapColor = sp.snapped === 'vertex' ? '#F59E0B' : sp.snapped === 'edge' ? '#10B981' : '#0EA5E9';
            ctx.save();
            ctx.strokeStyle = snapColor;
            ctx.fillStyle = sp.snapped === 'vertex' ? 'rgba(245, 158, 11, 0.28)' : sp.snapped === 'edge' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(14, 165, 233, 0.25)';
            ctx.lineWidth = 2 / camera.zoom;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (sp.snapped === 'vertex') {
              ctx.beginPath();
              ctx.moveTo(sp.x - r * 1.4, sp.y);
              ctx.lineTo(sp.x + r * 1.4, sp.y);
              ctx.moveTo(sp.x, sp.y - r * 1.4);
              ctx.lineTo(sp.x, sp.y + r * 1.4);
              ctx.stroke();
            }
            if (sp.label) {
              const formattedLabel = formatNum(sp.label, numeralMode);
              ctx.font = `800 ${Math.max(13, Math.round(14 / camera.zoom))}px IBM Plex Mono, sans-serif`;
              const padX = 9 / camera.zoom;
              const tw = ctx.measureText(formattedLabel).width + padX * 2;
              const bh = 25 / camera.zoom;
              ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
              ctx.strokeStyle = '#38BDF8';
              ctx.lineWidth = 1.8 / camera.zoom;
              ctx.beginPath();
              ctx.roundRect(sp.x + 12 / camera.zoom, sp.y - bh - 8 / camera.zoom, tw, bh, 7 / camera.zoom);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#FFFFFF';
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.fillText(formattedLabel, sp.x + 12 / camera.zoom + padX, sp.y - bh / 2 - 8 / camera.zoom);
            }
            ctx.restore();
          }

          // Laser strokes (fade out smoothly over configured fade duration)
          const now = performance.now();
          const fadeMs = Math.max(400, laserFadeMsRef.current || 2400);
          laserStrokesRef.current = laserStrokesRef.current.filter((ls) => now - ls.createdAt < fadeMs);
          const allLasers = activeLaserRef.current
            ? [...laserStrokesRef.current, activeLaserRef.current]
            : laserStrokesRef.current;

          for (const ls of allLasers) {
            if (ls.points.length < 2) continue;
            const age = activeLaserRef.current === ls ? 0 : now - ls.createdAt;
            const alpha = Math.max(0, 1 - age / fadeMs);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = ls.color;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            if (!turboMode) {
              ctx.shadowColor = ls.color;
              ctx.shadowBlur = 14;
            }
            ctx.lineWidth = Math.max(4, ls.size);
            ctx.beginPath();
            ctx.moveTo(ls.points[0].x, ls.points[0].y);
            for (let i = 1; i < ls.points.length; i++) {
              ctx.lineTo(ls.points[i].x, ls.points[i].y);
            }
            ctx.stroke();

            // Bright white inner core
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1.5, ls.size * 0.35);
            ctx.stroke();
            ctx.restore();
          }

          // Marquee selection box
          if (marqueeRef.current) {
            const m = marqueeRef.current;
            const mx = Math.min(m.x1, m.x2);
            const my = Math.min(m.y1, m.y2);
            const mw = Math.abs(m.x2 - m.x1);
            const mh = Math.abs(m.y2 - m.y1);
            ctx.save();
            ctx.fillStyle = 'rgba(14, 165, 233, 0.12)';
            ctx.strokeStyle = '#0284C7';
            ctx.lineWidth = 1.5 / camera.zoom;
            ctx.setLineDash([6 / camera.zoom, 4 / camera.zoom]);
            ctx.fillRect(mx, my, mw, mh);
            ctx.strokeRect(mx, my, mw, mh);
            ctx.restore();
          }

          ctx.restore();

          // Screen-space celebration particles (confetti, balloons, fireworks, snow, petals, rings)
          if (particlesRef.current.length > 0) {
            const nextParticles: FloatingEffectParticle[] = [];
            for (const p of particlesRef.current) {
              p.x += p.vx;
              p.y += p.vy;
              if (p.kind === 'confetti') {
                p.vy += 0.16;
                p.vx *= 0.99;
              } else if (p.kind === 'firework') {
                p.vy += 0.09;
                p.vx *= 0.985;
              } else if (p.kind === 'balloon' || p.kind === 'heart') {
                p.vx += Math.sin(p.life * 0.08) * 0.08;
              } else if (p.kind === 'snow') {
                p.vx = Math.sin(p.life * 0.06 + p.rotation) * 0.9;
              } else if (p.kind === 'petal') {
                p.vx += Math.sin(p.life * 0.05) * 0.05;
              }
              p.rotation += p.vr;
              p.life += 1;
              if (p.life < p.maxLife) {
                nextParticles.push(p);
                const alpha = Math.min(1, (p.maxLife - p.life) / 30);
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.translate(p.x, p.y);
                if (p.kind === 'ring') {
                  const rad = 10 + p.life * (p.size * 0.14);
                  ctx.strokeStyle = p.color;
                  ctx.lineWidth = 3;
                  ctx.beginPath();
                  ctx.arc(0, 0, rad, 0, Math.PI * 2);
                  ctx.stroke();
                } else if (p.kind === 'firework') {
                  ctx.fillStyle = p.color;
                  ctx.shadowColor = p.color;
                  ctx.shadowBlur = 10;
                  ctx.beginPath();
                  ctx.arc(0, 0, Math.max(2, p.size * 0.45), 0, Math.PI * 2);
                  ctx.fill();
                } else {
                  ctx.rotate((p.rotation * Math.PI) / 180);
                  const s = p.size;
                  if (p.spriteKind === 'balloon') {
                    // Glossy 3D balloon with highlight and string
                    const r = s * 0.56;
                    ctx.beginPath();
                    ctx.ellipse(0, -r * 0.1, r * 0.84, r, 0, 0, Math.PI * 2);
                    const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.35, r * 0.08, 0, 0, r);
                    grad.addColorStop(0, '#FFFFFF');
                    grad.addColorStop(0.25, p.color);
                    grad.addColorStop(1, p.color);
                    ctx.fillStyle = grad;
                    ctx.fill();
                    // Highlight sheen
                    ctx.fillStyle = 'rgba(255,255,255,0.5)';
                    ctx.beginPath();
                    ctx.ellipse(-r * 0.3, -r * 0.4, r * 0.16, r * 0.3, -0.35, 0, Math.PI * 2);
                    ctx.fill();
                    // String
                    ctx.strokeStyle = 'rgba(148,163,184,0.85)';
                    ctx.lineWidth = 1.6;
                    ctx.beginPath();
                    ctx.moveTo(0, r * 0.9);
                    ctx.quadraticCurveTo(6, r * 1.4, -3, r * 1.9);
                    ctx.stroke();
                  } else if (p.spriteKind === 'star') {
                    // Golden beveled 5-point star
                    ctx.fillStyle = p.color;
                    ctx.strokeStyle = '#FFFFFF';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    for (let sp = 0; sp < 10; sp++) {
                      const ang = (sp * Math.PI) / 5 - Math.PI / 2;
                      const rad = sp % 2 === 0 ? s * 0.65 : s * 0.29;
                      if (sp === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
                      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
                    }
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                  } else if (p.spriteKind === 'heart') {
                    const r = s * 0.52;
                    ctx.fillStyle = p.color;
                    ctx.strokeStyle = '#FFFFFF';
                    ctx.lineWidth = 1.4;
                    ctx.beginPath();
                    ctx.moveTo(0, r * 0.72);
                    ctx.bezierCurveTo(-r * 1.3, -r * 0.05, -r * 0.65, -r * 1.05, 0, -r * 0.32);
                    ctx.bezierCurveTo(r * 0.65, -r * 1.05, r * 1.3, -r * 0.05, 0, r * 0.72);
                    ctx.fill();
                    ctx.stroke();
                  } else if (p.spriteKind === 'snow') {
                    // Crystalline 6-arm snowflake
                    ctx.strokeStyle = '#E0F2FE';
                    ctx.lineWidth = 2;
                    ctx.lineCap = 'round';
                    for (let arm = 0; arm < 6; arm++) {
                      ctx.save();
                      ctx.rotate((arm * Math.PI) / 3);
                      ctx.beginPath();
                      ctx.moveTo(0, 0);
                      ctx.lineTo(0, -s * 0.55);
                      ctx.moveTo(0, -s * 0.32);
                      ctx.lineTo(-s * 0.16, -s * 0.44);
                      ctx.moveTo(0, -s * 0.32);
                      ctx.lineTo(s * 0.16, -s * 0.44);
                      ctx.stroke();
                      ctx.restore();
                    }
                  } else if (p.spriteKind === 'petal') {
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.ellipse(0, 0, s * 0.45, s * 0.24, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = 'rgba(255,255,255,0.45)';
                    ctx.beginPath();
                    ctx.ellipse(-s * 0.12, -s * 0.05, s * 0.16, s * 0.08, 0, 0, Math.PI * 2);
                    ctx.fill();
                  } else if (p.spriteKind === 'check') {
                    ctx.fillStyle = '#10B981';
                    ctx.beginPath();
                    ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = '#FFFFFF';
                    ctx.lineWidth = Math.max(2.5, s * 0.16);
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.beginPath();
                    ctx.moveTo(-s * 0.26, 0);
                    ctx.lineTo(-s * 0.05, s * 0.22);
                    ctx.lineTo(s * 0.28, -s * 0.22);
                    ctx.stroke();
                  } else if (p.spriteKind === 'confetti' || p.kind === 'confetti') {
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.roundRect(-s * 0.5, -s * 0.28, s, s * 0.56, 3);
                    ctx.fill();
                    ctx.fillStyle = 'rgba(255,255,255,0.38)';
                    ctx.fillRect(-s * 0.36, -s * 0.18, s * 0.72, s * 0.14);
                  } else if (p.emoji) {
                    ctx.font = `${p.size}px sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(p.emoji, 0, 0);
                  } else {
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
                  }
                }
                ctx.restore();
              }
            }
            particlesRef.current = nextParticles;
          }

          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    wakeFxLoopRef.current = scheduleFrame;
    const onWake = () => scheduleFrame();
    window.addEventListener('rhs-fx-wake', onWake);
    scheduleFrame();
    return () => {
      disposed = true;
      wakeFxLoopRef.current = () => {};
      window.removeEventListener('rhs-fx-wake', onWake);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [viewportSize, camera, turboMode, particlesRef]);

  // Wheel Zoom around cursor (disabled when interacting with backdrop content underneath)
  const handleWheel = (e: React.WheelEvent) => {
    if (isInteractPassthrough) return;
    e.preventDefault();
    const rect = getCachedContainerRect();
    const sx = e.clientX - (rect?.left ?? 0);
    const sy = e.clientY - (rect?.top ?? 0);

    const factor = e.deltaY < 0 ? 1.09 : 0.91;
    setCamera((prev) => {
      const nextZoom = Math.min(5, Math.max(0.1, prev.zoom * factor));
      const scaleChange = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        panX: sx - (sx - prev.panX) * scaleChange,
        panY: sy - (sy - prev.panY) * scaleChange,
      };
    });
  };

  const commitTextDraft = () => {
    if (!textDraft) return;
    const trimmed = textDraft.text.trim();
    if (trimmed) {
      const effectiveSize = textDraft.fontSize ?? Math.max(24, fontSize);
      const lineCount = textDraft.text.split('\n').length;
      const longest = Math.max(...textDraft.text.split('\n').map((l) => l.length), 8);
      const estW = Math.max(200, longest * effectiveSize * 0.65 + 32);
      const estH = Math.max(64, lineCount * effectiveSize * 1.4 + 22);

      if (textDraft.id) {
        const next = page.elements.map((el) =>
          el.id === textDraft.id && el.type === 'text'
            ? {
                ...el,
                text: textDraft.text,
                width: Math.max(el.width, estW),
                height: Math.max(el.height, estH),
                bold: textDraft.bold ?? el.bold,
                italic: textDraft.italic ?? el.italic,
                underline: textDraft.underline ?? el.underline,
                align: textDraft.align ?? el.align,
              }
            : el
        );
        onCommitElements(next);
      } else {
        const newText: TextElement = {
          id: `txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'text',
          x: textDraft.x,
          y: textDraft.y,
          width: estW,
          height: estH,
          text: textDraft.text,
          fontSize: effectiveSize,
          fontFamily,
          color,
          bgColor: textBgColor,
          opacity,
          bold: textBold,
          italic: textItalic,
          underline: textUnderline,
          align: textAlign ?? (language === 'ar' ? 'right' : 'left'),
        };
        onCommitElements([...page.elements, newText]);
      }
    }
    setTextDraft(null);
  };

  // Pointer down handler
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    wakeFxLoopRef.current();
    const freshRect = refreshContainerRect();
    syncCustomCursorFromEvent(e);
    if (e.pointerType !== 'touch') {
      setCursorPressedAttr(true);
    }
    onBoardInteract?.();
    if (isInteractPassthrough) return;
    if (
      activeTheme &&
      activeTheme.id !== 'default' &&
      themeMotionEnabled &&
      !hasDesktopOverlay &&
      e.button !== 2
    ) {
      const rect = freshRect;
      if (rect) {
        const bx = e.clientX - rect.left;
        const by = e.clientY - rect.top;
        const id = Date.now() + Math.random();
        setThemeTapBursts((prev) => [...prev.slice(-7), { id, x: bx, y: by }]);
        window.setTimeout(() => {
          setThemeTapBursts((prev) => prev.filter((b) => b.id !== id));
        }, 740);
        const nowMs = performance.now();
        if (activeTheme.tapEffectKind && nowMs - lastThemeSoundTimeRef.current > 210) {
          lastThemeSoundTimeRef.current = nowMs;
          soundEngine.playThemeInteractionSound(activeTheme.tapEffectKind);
        }
      }
    }
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Multi-touch Pinch Zoom / Two-finger Pan
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      pinchStartRef.current = {
        dist,
        midX,
        midY,
        zoom: camera.zoom,
        panX: camera.panX,
        panY: camera.panY,
      };
      activeStrokeRef.current = null;
      activeShapeRef.current = null;
      interactionModeRef.current = 'none';
      return;
    }

    if (textDraft) {
      commitTextDraft();
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer capture errors
    }

    // Panning via Hand tool, Spacebar, or Middle Mouse button
    if (activeTool === 'hand' || spacePressed || e.button === 1) {
      interactionModeRef.current = 'pan';
      panStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        panX: camera.panX,
        panY: camera.panY,
      };
      return;
    }

    const rawWorld = screenToWorld(e.clientX, e.clientY);
    if (drawingLocked) {
      return;
    }

    if (hasActiveStamp && onStampCanvas) {
      onStampCanvas(rawWorld.x, rawWorld.y);
      return;
    }

    if (activeTool === 'text') {
      // Check if clicking an existing text box to edit
      const hitText = [...page.elements]
        .reverse()
        .find((el): el is TextElement => el.type === 'text' && hitTestElement(el, rawWorld.x, rawWorld.y));
      if (hitText) {
        setTextDraft({
          id: hitText.id,
          x: hitText.x,
          y: hitText.y,
          text: hitText.text,
          fontSize: hitText.fontSize,
          fontFamily: hitText.fontFamily,
          color: hitText.color,
          bgColor: hitText.bgColor,
          bold: hitText.bold,
          italic: hitText.italic,
          underline: hitText.underline,
          align: hitText.align,
        });
      } else {
        setTextDraft({
          x: rawWorld.x,
          y: rawWorld.y,
          text: '',
          bold: textBold,
          italic: textItalic,
          underline: textUnderline,
          align: textAlign,
        });
      }
      return;
    }

    if (activeTool === 'objectEraser') {
      interactionModeRef.current = 'eraseObject';
      eraseSessionElementsRef.current = page.elements;
      eraseSessionChangedRef.current = false;
      sweepSmartEraseAt(rawWorld.x, rawWorld.y);
      return;
    }

    if (activeTool === 'select') {
      const hit = [...page.elements].reverse().find((el) => hitTestElement(el, rawWorld.x, rawWorld.y));
      const pad = 10 / camera.zoom;
      const insideSelectionBox =
        !e.shiftKey &&
        selectedIds.length > 0 &&
        selectionBounds !== null &&
        rawWorld.x >= selectionBounds.x - pad &&
        rawWorld.x <= selectionBounds.x + selectionBounds.width + pad &&
        rawWorld.y >= selectionBounds.y - pad &&
        rawWorld.y <= selectionBounds.y + selectionBounds.height + pad;

      if (hit || insideSelectionBox) {
        let nextSel = selectedIds;
        if (hit) {
          if (e.shiftKey) {
            nextSel = selectedIds.includes(hit.id)
              ? selectedIds.filter((id) => id !== hit.id)
              : [...selectedIds, hit.id];
          } else if (!selectedIds.includes(hit.id)) {
            if (hit.groupId) {
              nextSel = page.elements.filter((el) => el.groupId === hit.groupId).map((el) => el.id);
            } else {
              nextSel = [hit.id];
            }
          }
          setSelectedIds(nextSel);
          if (hit.type === 'image' && hit.stickerSoundKind) {
            soundEngine.playStickerSound(hit.stickerSoundKind);
          }
        }
        const selEls = page.elements.filter((el) => nextSel.includes(el.id));
        // Prevent dragging if every selected element is locked
        if (selEls.length > 0 && selEls.every((el) => el.locked)) {
          return;
        }
        let bx1 = Infinity;
        let by1 = Infinity;
        let bx2 = -Infinity;
        let by2 = -Infinity;
        for (const sel of selEls) {
          const b = getElementBounds(sel);
          bx1 = Math.min(bx1, b.x);
          by1 = Math.min(by1, b.y);
          bx2 = Math.max(bx2, b.x + b.width);
          by2 = Math.max(by2, b.y + b.height);
        }
        interactionModeRef.current = 'selectMove';
        selectDragRef.current = {
          startWorldX: rawWorld.x,
          startWorldY: rawWorld.y,
          origElements: JSON.parse(JSON.stringify(page.elements)),
          centerX: 0,
          centerY: 0,
          origBounds: Number.isFinite(bx1)
            ? { x: bx1, y: by1, width: Math.max(16, bx2 - bx1), height: Math.max(16, by2 - by1) }
            : { x: 0, y: 0, width: 0, height: 0 },
        };
      } else {
        setSelectedIds([]);
        interactionModeRef.current = 'marquee';
        marqueeRef.current = { x1: rawWorld.x, y1: rawWorld.y, x2: rawWorld.x, y2: rawWorld.y };
      }
      return;
    }

    if (activeTool === 'laser') {
      activeLaserRef.current = {
        id: `laser-${Date.now()}`,
        points: [{ x: rawWorld.x, y: rawWorld.y }],
        color: laserColor || color,
        size: strokeSize,
        createdAt: performance.now(),
      };
      interactionModeRef.current = 'draw';
      return;
    }

    const snapped =
      activeTool !== 'pixelEraser'
        ? snapWorldPoint(rawWorld.x, rawWorld.y, rulerState, setSquareState, gridSnapEnabled, gridStep, protractorState, compassState, page.elements)
        : { x: rawWorld.x, y: rawWorld.y, snapped: null };
    snapIndicatorRef.current = snapped.snapped ? snapped : null;

    if (activeTool === 'shape') {
      interactionModeRef.current = 'shape';
      activeShapeRef.current = {
        id: `shp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'shape',
        shape: activeShape,
        x: snapped.x,
        y: snapped.y,
        width: 0,
        height: 0,
        color,
        fillColor: color,
        gradientColors: shapeGradient ?? undefined,
        filled: shapeFilled,
        strokeWidth: strokeSize,
        opacity,
      };
      return;
    }

    // Standard drawing stroke (pen, calligraphy, brush, chalk, highlighter, spray, pixelEraser)
    interactionModeRef.current = 'draw';
    const pressure = e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5;
    const spraySeeds =
      activeTool === 'spray'
        ? Array.from({ length: 10 }, () => {
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * Math.max(8, strokeSize * 1.4);
            return { dx: snapped.x + Math.cos(a) * r, dy: snapped.y + Math.sin(a) * r, r: 1 + Math.random() * 1.4 };
          })
        : undefined;

    activeStrokeRef.current = {
      id: `str-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'stroke',
      tool: activeTool as StrokeElement['tool'],
      points: [{ x: snapped.x, y: snapped.y, pressure }],
      color,
      size: strokeSize,
      opacity,
      spraySeeds,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    syncCustomCursorFromEvent(e);
    wakeFxLoopRef.current();
    if (isInteractPassthrough) return;
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch zoom & pan
    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const start = pinchStartRef.current;
      const rect = getCachedContainerRect();
      const sx = midX - (rect?.left ?? 0);
      const sy = midY - (rect?.top ?? 0);
      const startSx = start.midX - (rect?.left ?? 0);
      const startSy = start.midY - (rect?.top ?? 0);

      const nextZoom = Math.min(5, Math.max(0.1, start.zoom * (dist / Math.max(10, start.dist))));
      const ratio = nextZoom / start.zoom;
      scheduleCameraUpdate({
        zoom: nextZoom,
        panX: sx - (startSx - start.panX) * ratio,
        panY: sy - (startSy - start.panY) * ratio,
      });
      return;
    }

    if (interactionModeRef.current === 'pan') {
      const dx = e.clientX - panStartRef.current.clientX;
      const dy = e.clientY - panStartRef.current.clientY;
      scheduleCameraUpdate({
        zoom: camera.zoom,
        panX: panStartRef.current.panX + dx,
        panY: panStartRef.current.panY + dy,
      });
      return;
    }

    const rawWorld = screenToWorld(e.clientX, e.clientY);
    onPointerWorldMove?.(rawWorld.x, rawWorld.y);

    if (drawingLocked) {
      return;
    }

    if (interactionModeRef.current === 'eraseObject') {
      sweepSmartEraseAt(rawWorld.x, rawWorld.y);
      return;
    }

    if (interactionModeRef.current === 'marquee' && marqueeRef.current) {
      marqueeRef.current.x2 = rawWorld.x;
      marqueeRef.current.y2 = rawWorld.y;
      return;
    }

    if ((interactionModeRef.current === 'selectMove' || interactionModeRef.current === 'selectResize' || interactionModeRef.current === 'selectRotate') && selectDragRef.current) {
      const drag = selectDragRef.current;
      let dx = rawWorld.x - drag.startWorldX;
      let dy = rawWorld.y - drag.startWorldY;

      if (interactionModeRef.current === 'selectMove') {
        alignmentGuidesRef.current = [];
        if (gridSnapEnabled) {
          // 1. Magnetic snap to grid intersection based on gridStep
          const candX = drag.origBounds.x + dx;
          const candY = drag.origBounds.y + dy;
          let bestDx = Math.round(candX / gridStep) * gridStep - drag.origBounds.x;
          let bestDy = Math.round(candY / gridStep) * gridStep - drag.origBounds.y;

          // 2. Smart object edge & center alignment snapping
          const ob = drag.origBounds;
          const movingX = [ob.x + dx, ob.x + ob.width / 2 + dx, ob.x + ob.width + dx];
          const movingY = [ob.y + dy, ob.y + ob.height / 2 + dy, ob.y + ob.height + dy];
          const guides: AlignmentGuide[] = [];
          let snappedObjX = false;
          let snappedObjY = false;

          for (const other of drag.origElements) {
            if (selectedIds.includes(other.id)) continue;
            if (other.type === 'stroke' && other.tool === 'pixelEraser') continue;
            const tb = getElementBounds(other);
            const targetXs = [tb.x, tb.x + tb.width / 2, tb.x + tb.width];
            const targetYs = [tb.y, tb.y + tb.height / 2, tb.y + tb.height];

            if (!snappedObjX) {
              for (const mx of movingX) {
                for (const tx of targetXs) {
                  if (Math.abs(mx - tx) < 9) {
                    bestDx = dx + (tx - mx);
                    snappedObjX = true;
                    guides.push({
                      axis: 'x',
                      pos: tx,
                      start: Math.min(tb.y, ob.y + bestDy),
                      end: Math.max(tb.y + tb.height, ob.y + ob.height + bestDy),
                    });
                    break;
                  }
                }
                if (snappedObjX) break;
              }
            }
            if (!snappedObjY) {
              for (const my of movingY) {
                for (const ty of targetYs) {
                  if (Math.abs(my - ty) < 9) {
                    bestDy = dy + (ty - my);
                    snappedObjY = true;
                    guides.push({
                      axis: 'y',
                      pos: ty,
                      start: Math.min(tb.x, ob.x + bestDx),
                      end: Math.max(tb.x + tb.width, ob.x + ob.width + bestDx),
                    });
                    break;
                  }
                }
                if (snappedObjY) break;
              }
            }
          }
          dx = bestDx;
          dy = bestDy;
          alignmentGuidesRef.current = guides;
        }

        const moved = drag.origElements.map((el) => {
          if (!selectedIds.includes(el.id) || el.locked) return el;
          if (el.type === 'stroke') {
            return {
              ...el,
              points: el.points.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })),
              spraySeeds: el.spraySeeds?.map((s) => ({ ...s, dx: s.dx + dx, dy: s.dy + dy })),
            };
          }
          return { ...el, x: el.x + dx, y: el.y + dy };
        });
        latestTransformElementsRef.current = moved;
        onUpdateElement('__BATCH__', { __replaceAll: moved } as unknown as Partial<BoardElement>, false);
        setTransformHud(
          `${Math.round(drag.origBounds.x + dx)}, ${Math.round(drag.origBounds.y + dy)}`
        );
      } else if (interactionModeRef.current === 'selectResize') {
        const ob = drag.origBounds;
        const handle = drag.resizeHandle ?? 'se';
        let anchorX = ob.x;
        let anchorY = ob.y;
        let nextW = ob.width;
        let nextH = ob.height;

        if (handle.includes('e')) {
          nextW = ob.width + dx;
        } else if (handle.includes('w')) {
          anchorX = ob.x + ob.width;
          nextW = ob.width - dx;
        }
        if (handle.includes('s')) {
          nextH = ob.height + dy;
        } else if (handle.includes('n')) {
          anchorY = ob.y + ob.height;
          nextH = ob.height - dy;
        }

        if (gridSnapEnabled) {
          nextW = Math.max(16, Math.round(nextW / gridStep) * gridStep);
          nextH = Math.max(16, Math.round(nextH / gridStep) * gridStep);
        }

        let scaleX = handle === 'n' || handle === 's' ? 1 : Math.max(0.15, nextW / Math.max(10, ob.width));
        let scaleY = handle === 'e' || handle === 'w' ? 1 : Math.max(0.15, nextH / Math.max(10, ob.height));
        if (e.shiftKey && handle.length === 2) {
          const uniform = Math.max(scaleX, scaleY);
          scaleX = uniform;
          scaleY = uniform;
        }

        const resized = drag.origElements.map((el) => {
          if (!selectedIds.includes(el.id) || el.locked) return el;
          if (el.type === 'stroke') {
            return {
              ...el,
              points: el.points.map((p) => ({
                ...p,
                x: anchorX + (p.x - anchorX) * scaleX,
                y: anchorY + (p.y - anchorY) * scaleY,
              })),
              spraySeeds: el.spraySeeds?.map((s) => ({
                ...s,
                dx: anchorX + (s.dx - anchorX) * scaleX,
                dy: anchorY + (s.dy - anchorY) * scaleY,
              })),
            };
          }
          if (el.type === 'text') {
            const avgScale = handle.length === 1 ? 1 : (scaleX + scaleY) / 2;
            return {
              ...el,
              x: anchorX + (el.x - anchorX) * scaleX,
              y: anchorY + (el.y - anchorY) * scaleY,
              width: el.width * scaleX,
              height: el.height * scaleY,
              fontSize: Math.max(12, Math.min(140, Math.round(el.fontSize * avgScale))),
            };
          }
          const nextW =
            el.type === 'audio'
              ? Math.max(280, el.width * scaleX)
              : el.type === 'document'
              ? Math.max(250, el.width * scaleX)
              : el.type === 'mathWidget'
              ? Math.max(360, el.width * scaleX)
              : el.width * scaleX;
          const nextH =
            el.type === 'audio'
              ? Math.max(148, el.height * scaleY)
              : el.type === 'document'
              ? Math.max(170, el.height * scaleY)
              : el.type === 'mathWidget'
              ? Math.max(260, el.height * scaleY)
              : el.height * scaleY;
          return {
            ...el,
            x: anchorX + (el.x - anchorX) * scaleX,
            y: anchorY + (el.y - anchorY) * scaleY,
            width: nextW,
            height: nextH,
          };
        });
        latestTransformElementsRef.current = resized;
        onUpdateElement('__BATCH__', { __replaceAll: resized } as unknown as Partial<BoardElement>, false);
        setTransformHud(`${Math.round(ob.width * scaleX)} × ${Math.round(ob.height * scaleY)} px`);
      } else if (interactionModeRef.current === 'selectRotate') {
        let angle =
          (Math.atan2(rawWorld.y - drag.centerY, rawWorld.x - drag.centerX) * 180) / Math.PI + 90;
        if (e.shiftKey) {
          angle = Math.round(angle / 15) * 15;
        }
        const rounded = Math.round(angle);
        const rad = (rounded * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const rotated = drag.origElements.map((el) => {
          if (!selectedIds.includes(el.id) || el.locked) return el;
          if (el.type === 'stroke') {
            return {
              ...el,
              points: el.points.map((p) => {
                const px = p.x - drag.centerX;
                const py = p.y - drag.centerY;
                return { ...p, x: drag.centerX + px * cos - py * sin, y: drag.centerY + px * sin + py * cos };
              }),
              spraySeeds: el.spraySeeds?.map((s) => {
                const sx = s.dx - drag.centerX;
                const sy = s.dy - drag.centerY;
                return { ...s, dx: drag.centerX + sx * cos - sy * sin, dy: drag.centerY + sx * sin + sy * cos };
              }),
            };
          }
          return { ...el, rotation: rounded };
        });
        latestTransformElementsRef.current = rotated;
        onUpdateElement('__BATCH__', { __replaceAll: rotated } as unknown as Partial<BoardElement>, false);
        setTransformHud(`${rounded}°`);
      }
      return;
    }

    if (activeLaserRef.current) {
      activeLaserRef.current.points.push({ x: rawWorld.x, y: rawWorld.y });
      return;
    }

    if (interactionModeRef.current === 'shape' && activeShapeRef.current) {
      const snapped = snapWorldPoint(rawWorld.x, rawWorld.y, rulerState, setSquareState, gridSnapEnabled, gridStep, protractorState, compassState, page.elements);
      snapIndicatorRef.current = snapped.snapped ? snapped : null;
      let w = snapped.x - activeShapeRef.current.x;
      let h = snapped.y - activeShapeRef.current.y;
      const isLinear = LINEAR_SHAPES.has(activeShape);
      if (isLinear && e.shiftKey) {
        const len = Math.hypot(w, h);
        const ang = Math.round((Math.atan2(h, w) * 180) / Math.PI / 15) * 15;
        const rad = (ang * Math.PI) / 180;
        w = Math.cos(rad) * len;
        h = Math.sin(rad) * len;
      } else if (!isLinear && (e.shiftKey || activeShape === 'square' || activeShape === 'circle' || activeShape === 'equilateralTriangle' || activeShape === 'cube3d')) {
        const maxSide = Math.max(Math.abs(w), Math.abs(h));
        w = Math.sign(w || 1) * maxSide;
        h = Math.sign(h || 1) * maxSide;
      }
      activeShapeRef.current.width = w;
      activeShapeRef.current.height = h;
      if (isLinear) {
        const lenCm = (Math.hypot(w, h) / 40).toFixed(1);
        const deg = Math.round(((Math.atan2(-h, w) * 180) / Math.PI + 360) % 360);
        snapIndicatorRef.current = {
          x: activeShapeRef.current.x + w,
          y: activeShapeRef.current.y + h,
          snapped: snapped.snapped || 'edge',
          label: `${lenCm} cm · ${deg}°`,
        };
      }
      return;
    }

    if (interactionModeRef.current === 'draw' && activeStrokeRef.current) {
      const snapped =
        activeStrokeRef.current.tool !== 'pixelEraser'
          ? snapWorldPoint(rawWorld.x, rawWorld.y, rulerState, setSquareState, false, gridStep, protractorState, compassState, page.elements)
          : { x: rawWorld.x, y: rawWorld.y, snapped: null };
      const pts = activeStrokeRef.current.points;
      if ((rulerState.visible || setSquareState.visible || compassState?.visible) && pts.length > 0 && activeStrokeRef.current.tool !== 'pixelEraser') {
        const p0 = pts[0];
        const distPx = Math.hypot(snapped.x - p0.x, snapped.y - p0.y);
        const pxPerUnit = rulerState.visible && rulerState.unit === 'in' ? 48 : 40;
        const unitStr = rulerState.visible && rulerState.unit === 'in' ? 'in' : 'cm';
        const deg = Math.round(((Math.atan2(-(snapped.y - p0.y), snapped.x - p0.x) * 180) / Math.PI + 360) % 360);
        snapIndicatorRef.current = {
          x: snapped.x,
          y: snapped.y,
          snapped: snapped.snapped || 'edge',
          label: `${(distPx / pxPerUnit).toFixed(1)} ${unitStr} · ${deg}°`,
        };
      } else {
        snapIndicatorRef.current = snapped.snapped ? snapped : null;
      }
      const pressure = e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(snapped.x - last.x, snapped.y - last.y) >= 1.5) {
        pts.push({ x: snapped.x, y: snapped.y, pressure });
        if (activeStrokeRef.current.tool === 'spray' && activeStrokeRef.current.spraySeeds) {
          const radius = Math.max(8, activeStrokeRef.current.size * 1.4);
          for (let k = 0; k < 8; k++) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * radius;
            activeStrokeRef.current.spraySeeds.push({
              dx: snapped.x + Math.cos(a) * r,
              dy: snapped.y + Math.sin(a) * r,
              r: 1 + Math.random() * 1.4,
            });
          }
        }
      }
      return;
    }

    // Hover snap preview indicator when geometry tools or grid snap are active
    if (!drawingLocked && (rulerState.visible || setSquareState.visible || protractorState?.visible || compassState?.visible || gridSnapEnabled)) {
      const hovered = snapWorldPoint(rawWorld.x, rawWorld.y, rulerState, setSquareState, gridSnapEnabled, gridStep, protractorState, compassState, page.elements);
      snapIndicatorRef.current = hovered.snapped ? hovered : null;
    } else if (snapIndicatorRef.current) {
      snapIndicatorRef.current = null;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    wakeFxLoopRef.current();
    setCursorPressedAttr(false);
    if (e.pointerType === 'touch' && cursorVisibleRef.current) {
      cursorVisibleRef.current = false;
      setCursorVisible(false);
    }
    if (isInteractPassthrough) return;
    activePointersRef.current.delete(e.pointerId);
    if (cameraRafRef.current !== null) {
      window.cancelAnimationFrame(cameraRafRef.current);
      cameraRafRef.current = null;
      if (pendingCameraRef.current) {
        setCamera(pendingCameraRef.current);
        pendingCameraRef.current = null;
      }
    }
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }

    if (interactionModeRef.current === 'eraseObject') {
      if (eraseSessionChangedRef.current && eraseSessionElementsRef.current) {
        onCommitElements(eraseSessionElementsRef.current);
      }
      eraseSessionElementsRef.current = null;
      eraseSessionChangedRef.current = false;
      interactionModeRef.current = 'none';
      return;
    }

    if (interactionModeRef.current === 'marquee' && marqueeRef.current) {
      const m = marqueeRef.current;
      const mx = Math.min(m.x1, m.x2);
      const my = Math.min(m.y1, m.y2);
      const mw = Math.abs(m.x2 - m.x1);
      const mh = Math.abs(m.y2 - m.y1);
      if (mw > 6 || mh > 6) {
        const picked = page.elements
          .filter((el) => {
            if (el.type === 'stroke' && el.tool === 'pixelEraser') return false;
            const b = getElementBounds(el);
            return b.x < mx + mw && b.x + b.width > mx && b.y < my + mh && b.y + b.height > my;
          })
          .map((el) => el.id);
        setSelectedIds(picked);
      }
      marqueeRef.current = null;
      interactionModeRef.current = 'none';
      return;
    }

    if (
      (interactionModeRef.current === 'selectMove' ||
        interactionModeRef.current === 'selectResize' ||
        interactionModeRef.current === 'selectRotate') &&
      selectDragRef.current
    ) {
      const committed = latestTransformElementsRef.current ?? [...page.elements];
      latestTransformElementsRef.current = null;
      onCommitElements(committed);
      selectDragRef.current = null;
      alignmentGuidesRef.current = [];
      setTransformHud(null);
      interactionModeRef.current = 'none';
      return;
    }

    if (activeLaserRef.current) {
      laserStrokesRef.current.push({
        ...activeLaserRef.current,
        createdAt: performance.now(),
      });
      activeLaserRef.current = null;
      interactionModeRef.current = 'none';
      return;
    }

    if (interactionModeRef.current === 'shape' && activeShapeRef.current) {
      const shp = activeShapeRef.current;
      activeShapeRef.current = null;
      interactionModeRef.current = 'none';
      if (Math.hypot(shp.width, shp.height) > 6) {
        onCommitElements([...page.elements, shp]);
      }
      return;
    }

    if (interactionModeRef.current === 'draw' && activeStrokeRef.current) {
      const stroke = activeStrokeRef.current;
      activeStrokeRef.current = null;
      interactionModeRef.current = 'none';

      // Check Auto-Shape Recognition for standard pen/brush
      if (autoShapeEnabled && (stroke.tool === 'pen' || stroke.tool === 'brush')) {
        const recognized = recognizeAutoShape(stroke.points);
        if (recognized) {
          const shapeEl: ShapeElement = {
            id: `autoshp-${Date.now()}`,
            type: 'shape',
            shape: recognized.shape,
            x: recognized.x,
            y: recognized.y,
            width: recognized.width,
            height: recognized.height,
            color: stroke.color,
            fillColor: stroke.color,
            gradientColors: shapeGradient ?? undefined,
            filled: false,
            strokeWidth: stroke.size,
            opacity: stroke.opacity,
          };
          onCommitElements([...page.elements, shapeEl]);
          return;
        }
      }

      onCommitElements([...page.elements, stroke]);
      return;
    }

    interactionModeRef.current = 'none';
  };

  // Cursor styling
  const effectiveCursorTool: ToolType = spacePressed ? 'hand' : activeTool;
  const shouldShowToolCursor =
    cursorVisible &&
    !isInteractPassthrough &&
    !drawingLocked &&
    !isHoveringInteractiveDom &&
    !textDraft;

  let cursorClass = 'cursor-crosshair';
  if (shouldShowToolCursor) cursorClass = 'cursor-none';
  else if (isInteractPassthrough) cursorClass = 'cursor-default';
  else if (activeTool === 'hand' || spacePressed) cursorClass = 'cursor-grab active:cursor-grabbing';
  else if (activeTool === 'select') cursorClass = 'cursor-default';
  else if (activeTool === 'text') cursorClass = 'cursor-text';
  else if (activeTool === 'objectEraser' || activeTool === 'pixelEraser') cursorClass = 'cursor-cell';

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (drawingLocked || isInteractPassthrough) return;
    if (activeTool !== 'select' && activeTool !== 'text') return;
    const rawWorld = screenToWorld(e.clientX, e.clientY);
    const hitText = [...page.elements]
      .reverse()
      .find((el): el is TextElement => el.type === 'text' && hitTestElement(el, rawWorld.x, rawWorld.y));
    if (hitText) {
      setTextDraft({
        id: hitText.id,
        x: hitText.x,
        y: hitText.y,
        text: hitText.text,
        fontSize: hitText.fontSize,
        fontFamily: hitText.fontFamily,
        color: hitText.color,
        bgColor: hitText.bgColor,
        bold: hitText.bold,
        italic: hitText.italic,
        underline: hitText.underline,
        align: hitText.align,
      });
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable ||
        Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
      );
    };
    const handleContextMenu = (e: MouseEvent) => {
      if (!isEditable(e.target)) e.preventDefault();
    };
    const handleSelectStart = (e: Event) => {
      if (!isEditable(e.target)) e.preventDefault();
    };
    el.addEventListener('contextmenu', handleContextMenu);
    el.addEventListener('selectstart', handleSelectStart);
    return () => {
      el.removeEventListener('contextmenu', handleContextMenu);
      el.removeEventListener('selectstart', handleSelectStart);
    };
  }, []);

  return (
    <div
      id="rhs-board-canvas"
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={(e) => {
        setCursorPressedAttr(false);
        handlePointerUp(e);
      }}
      onPointerLeave={() => {
        cursorVisibleRef.current = false;
        setCursorVisible(false);
        setCursorPressedAttr(false);
      }}
      onDoubleClick={handleDoubleClick}
      className={`relative w-full h-full overflow-hidden select-none ${cursorClass}`}
      style={{ touchAction: 'none', WebkitTouchCallout: 'none', contain: 'layout style' }}
    >
      {/* Layer 0: Optional Live Desktop / Screen Capture Overlay or Media Backdrop */}
      {screenCaptureStream && (
        <video
          ref={screenVideoRef}
          data-board-screen-video="true"
          autoPlay
          playsInline
          muted
          onLoadedMetadata={(e) => {
            e.currentTarget.play().catch(() => {});
          }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            zIndex: 0,
          }}
          className="bg-slate-950"
        />
      )}
      {!screenCaptureStream && screenBackdrop?.kind === 'video' && (
        <video
          src={screenBackdrop.url}
          data-board-screen-backdrop="video"
          autoPlay
          loop
          playsInline
          muted
          controls={isInteractPassthrough}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: isInteractPassthrough ? 'auto' : 'none',
            zIndex: 0,
          }}
          className="bg-slate-950"
        />
      )}
      {!screenCaptureStream && screenBackdrop?.kind === 'image' && (
        <img
          src={screenBackdrop.url}
          data-board-screen-backdrop="image"
          alt={screenBackdrop.name}
          draggable={false}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            zIndex: 0,
          }}
          className="bg-slate-950"
        />
      )}
      {!screenCaptureStream && screenBackdrop?.kind === 'web' && (
        <iframe
          src={screenBackdrop.url}
          title={screenBackdrop.name}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
          allow="fullscreen; autoplay"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            border: 0,
            pointerEvents: isInteractPassthrough ? 'auto' : 'none',
            zIndex: 0,
          }}
          className="bg-white"
        />
      )}

      {/* Layer 1: Background & Grid */}
      <canvas ref={bgCanvasRef} data-board-canvas="bg" className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1, contain: 'layout style paint' }} />

      {/* Optional Smooth 10s Ambient Background Tint Overlay */}
      {!hasDesktopOverlay && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-colors duration-[10000ms] ease-in-out"
          style={{ zIndex: 2, backgroundColor: ambientTint, opacity: safeBgOpacity }}
        />
      )}

      {/* Calm Theme Ambient & Interactive Weather Motion Layer */}
      {activeTheme && !hasDesktopOverlay && (
        <ThemeAmbientOverlay
          theme={activeTheme}
          motionEnabled={themeMotionEnabled}
          darkMode={darkMode}
          tapBursts={themeTapBursts}
          opacity={safeBgOpacity}
        />
      )}

      {/* Interactive Ambient Canvas Particle Engine (rain, snow, desert, autumn, space, ocean) — STRICTLY BEHIND board ink */}
      {!hasDesktopOverlay && (
        <AmbientParticleEngine
          activeEffect={ambientParticleEffect}
          density={ambientParticleDensity}
          enabled={ambientParticleEnabled && themeMotionEnabled}
          darkMode={darkMode}
          paused={hasDesktopOverlay}
          opacity={safeBgOpacity}
        />
      )}

      {/* Interactive Underlay Workspace (e.g., 6-Station Lesson Pathway at zIndex: 4 so board ink renders visibly on top) */}
      {underlayOverlay}

      {/* Layer 2: Committed Ink, Shapes, Images, Text */}
      <canvas ref={inkCanvasRef} data-board-canvas="ink" className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5, contain: 'layout style paint' }} />

      {/* Layer 3: Interactive DOM Elements (Sticky Notes, Math Manipulatives, Audio, Docs, Web Embeds) */}
      <BoardDomElements
        elements={page.elements}
        camera={camera}
        selectedIds={selectedIds}
        numeralMode={numeralMode}
        language={language}
        isInteractiveMode={activeTool === 'select' || isInteractPassthrough}
        activeTool={activeTool}
        drawingLocked={drawingLocked}
        onUpdateElement={onUpdateElement}
        onCommitAllElements={onCommitElements}
        onDeleteElement={(id) => {
          setSelectedIds((prev) => prev.filter((sid) => sid !== id));
          onCommitElements(page.elements.filter((el) => el.id !== id));
        }}
        onSelectElement={(id) => setSelectedIds([id])}
        onInsertTextToBoard={onInsertTextToBoard}
        onInsertImageToBoard={onInsertImageToBoard}
      />

      {/* Interactive Decorative Board Border / Frame */}
      <BoardFrameOverlay frame={page.boardFrame} darkMode={darkMode} language={language} />

      {/* Layer 4: Active Stroke Preview, Laser Pen & Particle Effects */}
      <canvas ref={fxCanvasRef} data-board-canvas="fx" className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 20, contain: 'layout style paint', willChange: 'transform' }} />

      {/* Layer 5: Selection Transform Box & Floating Action Bar */}
      {!drawingLocked && activeTool === 'select' && selectionBounds && (() => {
        const selectedEls = page.elements.filter((el) => selectedIds.includes(el.id));
        const anyLocked = selectedEls.some((el) => el.locked);
        const allLocked = selectedEls.length > 0 && selectedEls.every((el) => el.locked);
        return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{ zIndex: 25 }}
        >
          <div
            style={{
              left: selectionBounds.x * camera.zoom + camera.panX,
              top: selectionBounds.y * camera.zoom + camera.panY,
              width: selectionBounds.width * camera.zoom,
              height: selectionBounds.height * camera.zoom,
              borderColor: allLocked ? '#F59E0B' : selectionStroke,
              boxShadow: allLocked ? undefined : `0 0 0 1px ${selectionStroke}33`,
            }}
            className={`absolute border-2 rounded-md ${
              allLocked ? 'border-dashed' : ''
            }`}
          >
            {/* Live Transform HUD */}
            {transformHud && (
              <div
                style={{ color: selectionStroke }}
                className="pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-lg bg-slate-900/90 text-[11px] font-bold font-mono-num whitespace-nowrap shadow-lg"
              >
                {transformHud}
              </div>
            )}

            {/* Rotate Handle */}
            {!allLocked && (
              <div
                onPointerDown={(e) => {
                  e.stopPropagation();
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                  const wPt = screenToWorld(e.clientX, e.clientY);
                  interactionModeRef.current = 'selectRotate';
                  selectDragRef.current = {
                    startWorldX: wPt.x,
                    startWorldY: wPt.y,
                    origElements: JSON.parse(JSON.stringify(page.elements)),
                    centerX: selectionBounds.x + selectionBounds.width / 2,
                    centerY: selectionBounds.y + selectionBounds.height / 2,
                    origBounds: selectionBounds,
                  };
                }}
                style={{ borderColor: selectionStroke }}
                className="pointer-events-auto absolute -top-7 left-1/2 -translate-x-1/2 w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-white border-2 shadow cursor-grab touch-none"
                title={language === 'ar' ? 'تدوير (Shift لتقريب 15°)' : 'Rotate (Hold Shift for 15° snap)'}
              />
            )}

            {/* 8 Resize Handles (4 Corners + 4 Edge Midpoints) */}
            {!allLocked && (
              [
                { handle: 'nw', pos: '-top-2 -left-2', cursor: 'cursor-nwse-resize' },
                { handle: 'n', pos: '-top-2 left-1/2 -translate-x-1/2', cursor: 'cursor-ns-resize' },
                { handle: 'ne', pos: '-top-2 -right-2', cursor: 'cursor-nesw-resize' },
                { handle: 'e', pos: 'top-1/2 -translate-y-1/2 -right-2', cursor: 'cursor-ew-resize' },
                { handle: 'se', pos: '-bottom-2 -right-2', cursor: 'cursor-nwse-resize' },
                { handle: 's', pos: '-bottom-2 left-1/2 -translate-x-1/2', cursor: 'cursor-ns-resize' },
                { handle: 'sw', pos: '-bottom-2 -left-2', cursor: 'cursor-nesw-resize' },
                { handle: 'w', pos: 'top-1/2 -translate-y-1/2 -left-2', cursor: 'cursor-ew-resize' },
              ] as const
            ).map((h) => (
              <div
                key={h.handle}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                  const wPt = screenToWorld(e.clientX, e.clientY);
                  interactionModeRef.current = 'selectResize';
                  selectDragRef.current = {
                    startWorldX: wPt.x,
                    startWorldY: wPt.y,
                    origElements: JSON.parse(JSON.stringify(page.elements)),
                    centerX: selectionBounds.x + selectionBounds.width / 2,
                    centerY: selectionBounds.y + selectionBounds.height / 2,
                    origBounds: selectionBounds,
                    resizeHandle: h.handle,
                  };
                }}
                style={{ borderColor: selectionStroke }}
                className={`pointer-events-auto absolute ${h.pos} w-4 h-4 rounded-sm bg-white border-2 shadow ${h.cursor} touch-none hover:scale-110 transition-transform`}
                title={language === 'ar' ? 'تغيير الحجم (Shift للحفاظ على النسبة)' : 'Resize (Hold Shift for aspect lock)'}
              />
            ))}

            {/* Floating Action Bar for Selected Items */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              style={
                themePalette
                  ? {
                      backgroundColor: themePalette.surfaceSolid,
                      borderColor: themePalette.borderColor,
                      color: themePalette.textPrimary,
                    }
                  : undefined
              }
              className="pointer-events-auto absolute -bottom-12 left-1/2 -translate-x-1/2 max-w-[92vw] overflow-x-auto no-scrollbar flex items-center gap-1 px-2 py-1 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-xl border border-slate-200 dark:border-slate-700 whitespace-nowrap"
            >
              {!allLocked && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    try {
                      containerRef.current?.setPointerCapture?.(e.pointerId);
                    } catch {
                      // ignore
                    }
                    const wPt = screenToWorld(e.clientX, e.clientY);
                    interactionModeRef.current = 'selectMove';
                    selectDragRef.current = {
                      startWorldX: wPt.x,
                      startWorldY: wPt.y,
                      origElements: JSON.parse(JSON.stringify(page.elements)),
                      centerX: 0,
                      centerY: 0,
                      origBounds: selectionBounds,
                    };
                  }}
                  style={
                    themePalette
                      ? { backgroundColor: themePalette.accentSoft, color: themePalette.accentSoftText }
                      : undefined
                  }
                  className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-900/40 hover:opacity-85 text-sky-600 dark:text-sky-300 cursor-move touch-none"
                  title={language === 'ar' ? 'اسحب لتحريك المحدد' : 'Drag to move selection'}
                >
                  <Move className="w-4 h-4" />
                </button>
              )}
              {!allLocked && selectedIds.length === 1 && (() => {
                const singleEl = page.elements.find((el) => el.id === selectedIds[0]);
                if (!singleEl || singleEl.type !== 'image') return null;
                if (!imageBaseSizeRef.current[singleEl.id]) {
                  imageBaseSizeRef.current[singleEl.id] = {
                    width: Math.max(24, singleEl.width),
                    height: Math.max(24, singleEl.height),
                  };
                }
                const base = imageBaseSizeRef.current[singleEl.id];
                const curScale = Math.max(0.3, Math.min(2.5, Number((singleEl.width / base.width).toFixed(2))));
                const pct = Math.round(curScale * 100);
                const applyImageScale = (nextScale: number, pushHistory = false) => {
                  const clamped = Math.max(0.3, Math.min(2.5, nextScale));
                  const nextW = Math.round(base.width * clamped);
                  const nextH = Math.round(base.height * clamped);
                  const dx = (nextW - singleEl.width) / 2;
                  const dy = (nextH - singleEl.height) / 2;
                  onUpdateElement(
                    singleEl.id,
                    {
                      x: singleEl.x - dx,
                      y: singleEl.y - dy,
                      width: nextW,
                      height: nextH,
                    },
                    pushHistory
                  );
                };
                return (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/80 me-1"
                  >
                    <button
                      type="button"
                      onClick={() => applyImageScale(curScale - 0.15, true)}
                      className="p-0.5 rounded hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                      title={language === 'ar' ? 'تصغير (−)' : 'Shrink (−)'}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <input
                      type="range"
                      min={30}
                      max={250}
                      step={5}
                      value={pct}
                      aria-label={language === 'ar' ? 'حجم العنصر' : 'Element size'}
                      onChange={(e) => applyImageScale(Number(e.target.value) / 100, false)}
                      className="w-16 h-1.5 accent-indigo-600 cursor-pointer"
                    />
                    <span className="text-[9.5px] font-black font-mono-num tabular-nums text-indigo-700 dark:text-indigo-300 w-9 text-center">
                      {formatNum(pct, numeralMode)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => applyImageScale(curScale + 0.15, true)}
                      className="p-0.5 rounded hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                      title={language === 'ar' ? 'تكبير (+)' : 'Enlarge (+)'}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    {Math.abs(curScale - 1) >= 0.03 && (
                      <button
                        type="button"
                        onClick={() => applyImageScale(1, true)}
                        className="p-0.5 rounded text-sky-600 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                        title={language === 'ar' ? 'إعادة الحجم الافتراضي' : 'Reset default size'}
                      >
                        <RotateCwSquare className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })()}
              {onCopySelected && (
                <button
                  type="button"
                  onClick={onCopySelected}
                  className="px-1.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px] font-bold"
                  title={language === 'ar' ? 'نسخ (Ctrl+C)' : 'Copy (Ctrl+C)'}
                >
                  {language === 'ar' ? 'نسخ' : 'Copy'}
                </button>
              )}
              <button
                type="button"
                onClick={onDuplicateSelected}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                title={t.duplicateSelected}
              >
                <Copy className="w-4 h-4" />
              </button>
              {onToggleLockSelected && (
                <button
                  type="button"
                  onClick={onToggleLockSelected}
                  className={`p-1.5 rounded-lg transition-colors ${
                    anyLocked
                      ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                  title={anyLocked ? t.unlockElement : t.lockElement}
                >
                  {anyLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={onBringForward}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                title={t.bringFront}
              >
                <ArrowUpToLine className="w-4 h-4" />
              </button>
              {onSendBackward && (
                <button
                  type="button"
                  onClick={onSendBackward}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  title={t.sendBack}
                >
                  <ArrowDownToLine className="w-4 h-4" />
                </button>
              )}
              {selectedIds.length > 1 && (
                <button
                  type="button"
                  onClick={onGroupSelected}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  title={t.groupSelected}
                >
                  <Group className="w-4 h-4" />
                </button>
              )}
              {selectedIds.some((id) => page.elements.find((el) => el.id === id)?.groupId) && (
                <button
                  type="button"
                  onClick={onUngroupSelected}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  title={t.ungroupSelected}
                >
                  <Ungroup className="w-4 h-4" />
                </button>
              )}
              {!allLocked && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onDeleteSelected}
                  className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/40 text-rose-600 cursor-pointer"
                  title={t.deleteSelected}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
        );
      })()}

      {/* Layer 5.5: Live Remote Participant Cursors */}
      {remoteCursors.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ zIndex: 27 }}>
          {remoteCursors.map((rc) => {
            const sx = rc.x * camera.zoom + camera.panX;
            const sy = rc.y * camera.zoom + camera.panY;
            return (
              <div
                key={rc.clientId}
                style={{ transform: `translate(${sx}px, ${sy}px)` }}
                className="absolute top-0 left-0 transition-transform duration-75"
              >
                <div
                  className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-md"
                  style={{ backgroundColor: rc.color }}
                />
                <span
                  className="mt-0.5 inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold text-white shadow whitespace-nowrap"
                  style={{ backgroundColor: rc.color }}
                >
                  {rc.name}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Layer 6: Inline Direct Text Editor */}
      {textDraft && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            left: Math.max(8, Math.min(viewportSize.width - 216, textDraft.x * camera.zoom + camera.panX)),
            top: Math.max(60, Math.min(viewportSize.height - 96, textDraft.y * camera.zoom + camera.panY)),
            zIndex: 30,
          }}
          className="absolute"
        >
          <textarea
            autoFocus
            value={textDraft.text}
            onChange={(e) => setTextDraft({ ...textDraft, text: e.target.value })}
            onBlur={commitTextDraft}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setTextDraft(null);
              } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                commitTextDraft();
              }
            }}
            dir="auto"
            placeholder={language === 'ar' ? 'اكتب النص هنا...' : 'Type text here...'}
            style={{
              fontSize: `${(textDraft.fontSize ?? fontSize) * camera.zoom}px`,
              fontFamily: textDraft.fontFamily ?? fontFamily,
              fontWeight: textDraft.bold ? 700 : 400,
              fontStyle: textDraft.italic ? 'italic' : 'normal',
              textDecoration: textDraft.underline ? 'underline' : 'none',
              textAlign: textDraft.align,
              color: textDraft.color ?? color,
              backgroundColor:
                (textDraft.bgColor ?? textBgColor) === 'transparent'
                  ? 'rgba(255,255,255,0.85)'
                  : (textDraft.bgColor ?? textBgColor),
              borderColor: selectionStroke,
            }}
            className="min-w-[180px] max-w-[calc(100vw-24px)] min-h-[54px] px-3 py-2 rounded-lg border-2 shadow-xl outline-none resize"
          />
        </div>
      )}

      {/* Layer 7: Tool-Matched Custom Cursor */}
      <ToolCursorOverlay
        cursorRef={customCursorRef}
        visible={shouldShowToolCursor}
        tool={effectiveCursorTool}
        activeShape={activeShape}
        color={color}
        strokeSize={strokeSize}
        cameraZoom={camera.zoom}
        isPressed={false}
        hasActiveStamp={hasActiveStamp}
        selectionAccent={selectionStroke}
        laserColor={laserColor}
      />
    </div>
  );
};
