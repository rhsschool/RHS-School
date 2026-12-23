import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  Highlighter,
  Maximize2,
  Minimize2,
  MousePointer2,
  PenTool,
  PictureInPicture2,
  Presentation,
  Trash2,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import { computeSharpPdfScale } from '../utils/mediaOptimizer';
import { parseFlexiblePageNumber } from './PdfPagePickerModal';
import {
  bringPanelToFront,
  getPanelZIndex,
  loadPanelLayout,
  PANEL_FOCUS_EVENT,
  PANEL_RESET_EVENT,
  savePanelLayout,
} from '../utils/floatingPanelStore';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type PdfCompanionMode = 'split' | 'floating';

interface PdfCompanionProps {
  visible: boolean;
  mode: PdfCompanionMode;
  onChangeMode: (mode: PdfCompanionMode) => void;
  splitSide: 'start' | 'end';
  onToggleSplitSide: () => void;
  onClose: () => void;
  onOpenShareGuide: () => void;
  language: Language;
  numeralMode: NumeralMode;
}

const INK_COLORS = ['#E11D48', '#0284C7', '#16A34A', '#F59E0B', '#7C3AED'];

export const PdfCompanion: React.FC<PdfCompanionProps> = ({
  visible,
  mode,
  onChangeMode,
  splitSide,
  onToggleSplitSide,
  onClose,
  onOpenShareGuide,
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';

  // PDF Document state (completely separate from main whiteboard pages)
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [fileName, setFileName] = useState('');
  const [pageNum, setPageNum] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Viewport & Zoom state
  const [fitWidth, setFitWidth] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pageDims, setPageDims] = useState<{ width: number; height: number } | null>(null);
  const [containerWidth, setContainerWidth] = useState(460);

  // Independent PDF Transparent Annotation Overlay state
  const [annotateEnabled, setAnnotateEnabled] = useState(false);
  const [showInk, setShowInk] = useState(true);
  const [tool, setTool] = useState<'pen' | 'highlighter' | 'eraser'>('pen');
  const [penColor, setPenColor] = useState('#E11D48');
  const [penWidth, setPenWidth] = useState(4);
  const [inkHistoryVersion, setInkHistoryVersion] = useState(0);

  // Floating PiP Window geometry & opacity (persisted in localStorage)
  const getDefaultFloatingPos = useCallback(
    () => ({
      x: typeof window !== 'undefined' ? Math.max(20, window.innerWidth - 520) : 420,
      y: 78,
    }),
    []
  );
  const [floatingMinimized, setFloatingMinimized] = useState(() =>
    Boolean(loadPanelLayout('pdf_companion_floating')?.collapsed)
  );
  const [floatingOpacity, setFloatingOpacity] = useState(1);
  const [floatingPos, setFloatingPos] = useState(() => {
    const saved = loadPanelLayout('pdf_companion_floating');
    if (saved && (saved.x !== 0 || saved.y !== 0)) {
      return { x: saved.x, y: saved.y };
    }
    return getDefaultFloatingPos();
  });
  const [floatingSize, setFloatingSize] = useState(() => {
    const saved = loadPanelLayout('pdf_companion_floating');
    return {
      width: saved?.width ?? 470,
      height: saved?.height ?? 560,
    };
  });
  const [floatingZIndex, setFloatingZIndex] = useState<number>(() =>
    getPanelZIndex('pdf_companion_floating', 'toolbar')
  );
  const floatingPosRef = useRef(floatingPos);
  floatingPosRef.current = floatingPos;
  const floatingSizeRef = useRef(floatingSize);
  floatingSizeRef.current = floatingSize;

  // Refs
  const viewportRef = useRef<HTMLDivElement>(null);
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);
  const annotationsMapRef = useRef<Map<number, string>>(new Map());
  const undoMapRef = useRef<Map<number, string[]>>(new Map());
  const isDrawingRef = useRef(false);

  const dragWindowRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const resizeWindowRef = useRef<{
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  // Track viewport container width for Fit-to-Width responsiveness
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !visible || (mode === 'floating' && floatingMinimized)) return;
    const updateWidth = () => {
      if (el.clientWidth > 60) setContainerWidth(el.clientWidth);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [visible, mode, floatingMinimized]);

  // Keep floating window inside viewport if browser resizes & sync Reset Panels / Z-index
  useEffect(() => {
    const onFocus = (e: Event) => {
      const detail = (e as CustomEvent<{ panelId?: string; zIndex?: number }>).detail;
      if (detail?.panelId === 'pdf_companion_floating' && typeof detail.zIndex === 'number') {
        setFloatingZIndex(detail.zIndex);
      }
    };
    const onReset = () => {
      setFloatingPos(getDefaultFloatingPos());
      setFloatingSize({ width: 470, height: 560 });
      setFloatingMinimized(false);
      setFloatingZIndex(getPanelZIndex('pdf_companion_floating', 'toolbar'));
    };
    window.addEventListener(PANEL_FOCUS_EVENT, onFocus);
    window.addEventListener(PANEL_RESET_EVENT, onReset);
    return () => {
      window.removeEventListener(PANEL_FOCUS_EVENT, onFocus);
      window.removeEventListener(PANEL_RESET_EVENT, onReset);
    };
  }, [getDefaultFloatingPos]);

  useEffect(() => {
    if (visible && mode === 'floating') {
      setFloatingZIndex(bringPanelToFront('pdf_companion_floating', 'toolbar'));
    }
  }, [visible, mode]);

  useEffect(() => {
    if (mode !== 'floating') return;
    const onResize = () => {
      setFloatingPos((prev) => ({
        x: Math.max(8, Math.min(window.innerWidth - 180, prev.x)),
        y: Math.max(52, Math.min(window.innerHeight - 90, prev.y)),
      }));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [mode]);

  // Render active PDF page with sharp scaling & restore separate ink layer
  useEffect(() => {
    if (!visible || !pdfDoc || (mode === 'floating' && floatingMinimized)) return;
    let cancelled = false;
    setLoading(true);

    const renderPage = async () => {
      try {
        try {
          renderTaskRef.current?.cancel();
        } catch {
          // ignore
        }
        const page = await pdfDoc.getPage(pageNum);
        if (cancelled) return;
        const baseVp = page.getViewport({ scale: 1 });
        const sharpScale = computeSharpPdfScale(baseVp.width, baseVp.height, 1900, 1.8, 2.5);
        const vp = page.getViewport({ scale: sharpScale });

        const pCanvas = pdfCanvasRef.current;
        const dCanvas = drawCanvasRef.current;
        if (!pCanvas || !dCanvas) return;

        pCanvas.width = vp.width;
        pCanvas.height = vp.height;
        dCanvas.width = vp.width;
        dCanvas.height = vp.height;
        setPageDims({ width: vp.width, height: vp.height });

        const pCtx = pCanvas.getContext('2d');
        if (pCtx) {
          pCtx.fillStyle = '#FFFFFF';
          pCtx.fillRect(0, 0, pCanvas.width, pCanvas.height);
          const task = page.render({ canvasContext: pCtx, viewport: vp, canvas: pCanvas });
          renderTaskRef.current = task;
          await task.promise;
          renderTaskRef.current = null;
        }

        if (cancelled) return;
        const dCtx = dCanvas.getContext('2d');
        if (dCtx) {
          dCtx.clearRect(0, 0, dCanvas.width, dCanvas.height);
          const savedInk = annotationsMapRef.current.get(pageNum);
          if (savedInk) {
            const img = new Image();
            img.onload = () => {
              if (!cancelled) dCtx.drawImage(img, 0, 0, dCanvas.width, dCanvas.height);
            };
            img.src = savedInk;
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (!cancelled && !msg.toLowerCase().includes('cancel')) {
          setErrorMsg(
            isAr
              ? 'تعذر عرض هذه الصفحة من ملف PDF.'
              : 'Could not render this PDF page.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    renderPage();
    return () => {
      cancelled = true;
      try {
        renderTaskRef.current?.cancel();
      } catch {
        // ignore
      }
    };
  }, [visible, pdfDoc, pageNum, mode, floatingMinimized, isAr]);

  useEffect(() => {
    setPageInput(String(pageNum));
  }, [pageNum]);

  const loadPdfFile = useCallback(
    async (file: File) => {
      if (!file) return;
      if (file.type && !file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
        setErrorMsg(
          isAr ? 'يرجى اختيار ملف بصيغة PDF فقط.' : 'Please select a valid PDF file.'
        );
        return;
      }
      setLoading(true);
      setErrorMsg(null);
      try {
        const buffer = await file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
        annotationsMapRef.current.clear();
        undoMapRef.current.clear();
        setInkHistoryVersion((v) => v + 1);
        setPdfDoc(doc);
        setFileName(file.name);
        setTotalPages(doc.numPages);
        setPageNum(1);
        setPageInput('1');
        setFitWidth(true);
        setFloatingMinimized(false);
        soundEngine.playPageFlip();
      } catch {
        setErrorMsg(
          isAr
            ? 'تعذر فتح ملف PDF — تأكدي أن الملف سليم وغير محمي بكلمة مرور.'
            : 'Unable to open PDF. Make sure the file is valid and not password-protected.'
        );
      } finally {
        setLoading(false);
      }
    },
    [isAr]
  );

  if (!visible) return null;

  const saveCurrentPageInk = () => {
    const dc = drawCanvasRef.current;
    if (!dc) return;
    annotationsMapRef.current.set(pageNum, dc.toDataURL('image/png'));
  };

  const pushUndoSnapshot = () => {
    const dc = drawCanvasRef.current;
    if (!dc) return;
    const prev = undoMapRef.current.get(pageNum) || [];
    const snap = dc.toDataURL('image/png');
    undoMapRef.current.set(pageNum, [...prev.slice(-14), snap]);
    setInkHistoryVersion((v) => v + 1);
  };

  const handleUndoInk = () => {
    const stack = undoMapRef.current.get(pageNum);
    const dc = drawCanvasRef.current;
    const ctx = dc?.getContext('2d');
    if (!stack || stack.length === 0 || !dc || !ctx) return;
    const previous = stack[stack.length - 1];
    undoMapRef.current.set(pageNum, stack.slice(0, -1));
    setInkHistoryVersion((v) => v + 1);
    ctx.clearRect(0, 0, dc.width, dc.height);
    if (previous) {
      annotationsMapRef.current.set(pageNum, previous);
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, dc.width, dc.height);
      img.src = previous;
    } else {
      annotationsMapRef.current.delete(pageNum);
    }
    soundEngine.playClick();
  };

  const handleClearPageInk = () => {
    const dc = drawCanvasRef.current;
    const ctx = dc?.getContext('2d');
    if (!dc || !ctx) return;
    pushUndoSnapshot();
    ctx.clearRect(0, 0, dc.width, dc.height);
    annotationsMapRef.current.delete(pageNum);
    soundEngine.playClick();
  };

  const goToPage = (target: number) => {
    const clamped = Math.max(1, Math.min(totalPages || 1, target));
    if (clamped === pageNum) return;
    saveCurrentPageInk();
    setPageNum(clamped);
    soundEngine.playPageFlip();
  };

  // Compute displayed CSS width/height
  const computedScale = pageDims
    ? fitWidth
      ? Math.max(0.2, (containerWidth - 28) / pageDims.width)
      : zoom * ((containerWidth - 28) / pageDims.width)
    : 1;

  const displayW = pageDims ? Math.max(180, Math.round(pageDims.width * computedScale)) : 360;
  const displayH = pageDims ? Math.max(220, Math.round(pageDims.height * computedScale)) : 480;
  const displayPct = Math.round((fitWidth ? 1 : zoom) * 100);
  const canUndoPageInk = Boolean(inkHistoryVersion >= 0 && (undoMapRef.current.get(pageNum)?.length ?? 0) > 0);

  // Pointer drawing handlers on transparent PDF overlay canvas
  const handleInkPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!annotateEnabled) return;
    e.stopPropagation();
    const dc = drawCanvasRef.current;
    if (!dc) return;
    pushUndoSnapshot();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    isDrawingRef.current = true;
    const rect = dc.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * dc.width) / rect.width;
    const y = ((e.clientY - rect.top) * dc.height) / rect.height;
    const ctx = dc.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.lineWidth = Math.max(18, penWidth * 4.5);
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = Math.max(16, penWidth * 4);
      ctx.strokeStyle = penColor;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.lineWidth = penWidth;
      ctx.strokeStyle = penColor;
    }
    ctx.stroke();
  };

  const handleInkPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !annotateEnabled) return;
    const dc = drawCanvasRef.current;
    const ctx = dc?.getContext('2d');
    if (!dc || !ctx) return;
    const rect = dc.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * dc.width) / rect.width;
    const y = ((e.clientY - rect.top) * dc.height) / rect.height;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleInkPointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const dc = drawCanvasRef.current;
    const ctx = dc?.getContext('2d');
    ctx?.closePath();
    if (ctx) {
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    saveCurrentPageInk();
  };

  // Drag & Resize handlers for Floating PiP Window
  const startWindowDrag = (e: React.PointerEvent) => {
    if (mode !== 'floating') return;
    if ((e.target as HTMLElement)?.closest('button, input, label, select, textarea, a')) return;
    e.preventDefault();
    setFloatingZIndex(bringPanelToFront('pdf_companion_floating', 'toolbar'));
    dragWindowRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: floatingPos.x,
      origY: floatingPos.y,
    };
    const onMove = (ev: PointerEvent) => {
      if (!dragWindowRef.current) return;
      const dx = ev.clientX - dragWindowRef.current.startX;
      const dy = ev.clientY - dragWindowRef.current.startY;
      setFloatingPos({
        x: Math.max(8, Math.min(window.innerWidth - 180, dragWindowRef.current.origX + dx)),
        y: Math.max(52, Math.min(window.innerHeight - 80, dragWindowRef.current.origY + dy)),
      });
    };
    const onUp = () => {
      dragWindowRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      savePanelLayout('pdf_companion_floating', {
        x: floatingPosRef.current.x,
        y: floatingPosRef.current.y,
        width: floatingSizeRef.current.width,
        height: floatingSizeRef.current.height,
        collapsed: floatingMinimized,
      });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startWindowResize = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFloatingZIndex(bringPanelToFront('pdf_companion_floating', 'toolbar'));
    const origPos = { ...floatingPosRef.current };
    resizeWindowRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: floatingSize.width,
      origH: floatingSize.height,
    };
    const onMove = (ev: PointerEvent) => {
      if (!resizeWindowRef.current) return;
      const rawDx = ev.clientX - resizeWindowRef.current.startX;
      const dx = isAr ? -rawDx : rawDx;
      const dy = ev.clientY - resizeWindowRef.current.startY;
      const nextWidth = Math.max(300, Math.min(window.innerWidth - 28, resizeWindowRef.current.origW + dx));
      const nextHeight = Math.max(260, Math.min(window.innerHeight - 90, resizeWindowRef.current.origH + dy));
      setFloatingSize({ width: nextWidth, height: nextHeight });
      if (isAr) {
        const appliedDw = nextWidth - resizeWindowRef.current.origW;
        setFloatingPos({
          x: Math.max(8, Math.min(window.innerWidth - nextWidth - 8, origPos.x - appliedDw)),
          y: origPos.y,
        });
      }
    };
    const onUp = () => {
      resizeWindowRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      savePanelLayout('pdf_companion_floating', {
        x: floatingPosRef.current.x,
        y: floatingPosRef.current.y,
        width: floatingSizeRef.current.width,
        height: floatingSizeRef.current.height,
        collapsed: floatingMinimized,
      });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Drag-and-Drop PDF file handlers
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadPdfFile(file);
  };

  // Minimized Floating Pill
  if (mode === 'floating' && floatingMinimized) {
    return (
      <div
        onPointerDown={() => setFloatingZIndex(bringPanelToFront('pdf_companion_floating', 'toolbar'))}
        style={{ left: floatingPos.x, top: floatingPos.y, zIndex: floatingZIndex }}
        className="fixed flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-2 border-sky-400 shadow-xl select-none"
      >
        <div
          onPointerDown={startWindowDrag}
          className="flex items-center gap-1.5 cursor-grab active:cursor-grabbing text-xs font-extrabold text-slate-800 dark:text-white touch-none"
        >
          <GripVertical className="w-4 h-4 text-slate-400" />
          <FileText className="w-4 h-4 text-sky-600" />
          <span className="max-w-[130px] truncate">{fileName || (isAr ? 'مرافق PDF' : 'PDF Companion')}</span>
          {pdfDoc && (
            <span className="text-[11px] font-mono-num text-sky-600 dark:text-sky-300">
              · {formatNum(pageNum, numeralMode)}/{formatNum(totalPages, numeralMode)}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setFloatingMinimized(false);
            savePanelLayout('pdf_companion_floating', {
              x: floatingPosRef.current.x,
              y: floatingPosRef.current.y,
              width: floatingSizeRef.current.width,
              height: floatingSizeRef.current.height,
              collapsed: false,
            });
          }}
          className="p-1.5 rounded-lg bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-200 hover:bg-sky-200"
          title={isAr ? 'استعادة النافذة' : 'Restore Window'}
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setFloatingMinimized(false);
            savePanelLayout('pdf_companion_floating', {
              x: floatingPosRef.current.x,
              y: floatingPosRef.current.y,
              width: floatingSizeRef.current.width,
              height: floatingSizeRef.current.height,
              collapsed: false,
            });
            onChangeMode('split');
          }}
          className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-200"
          title={isAr ? 'تثبيت بجانب السبورة (Split)' : 'Dock Side-by-Side'}
        >
          <Columns2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-500"
          title={isAr ? 'إغلاق' : 'Close'}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const innerContent = (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className="relative flex flex-col w-full h-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 overflow-hidden"
    >
      {/* Top Header Bar */}
      <div
        onPointerDown={mode === 'floating' ? startWindowDrag : undefined}
        className={`flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 text-white select-none shrink-0 ${
          mode === 'floating' ? 'cursor-grab active:cursor-grabbing touch-none' : ''
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {mode === 'floating' && <GripVertical className="w-4 h-4 opacity-80 shrink-0" />}
          <FileText className="w-4 h-4 shrink-0" />
          <span className="text-xs font-black truncate max-w-[140px]">
            {fileName || (isAr ? 'مرافق PDF المباشر' : 'Live PDF Companion')}
          </span>
        </div>

        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex items-center gap-1 shrink-0"
        >
          {/* Open Local PDF */}
          <label className="px-2 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-extrabold cursor-pointer flex items-center gap-1 whitespace-nowrap">
            <Upload className="w-3.5 h-3.5" />
            <span>{isAr ? 'فتح PDF' : 'Open'}</span>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) loadPdfFile(file);
                e.target.value = '';
              }}
            />
          </label>

          {/* Switch Mode: Split View <-> Floating PiP */}
          {mode === 'split' ? (
            <>
              <button
                type="button"
                onClick={onToggleSplitSide}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white"
                title={
                  isAr
                    ? splitSide === 'end'
                      ? 'نقل المرافق للجهة المقابلة'
                      : 'إرجاع المرافق للجهة الافتراضية'
                    : splitSide === 'end'
                    ? 'Move Companion to Opposite Side'
                    : 'Move Companion Back'
                }
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('floating')}
                className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                title={isAr ? 'تحويل إلى نافذة عائمة (PiP)' : 'Switch to Floating PiP'}
              >
                <PictureInPicture2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAr ? 'عائم' : 'Float'}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onChangeMode('split')}
                className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                title={isAr ? 'تثبيت بجانب السبورة (Split View)' : 'Dock Side-by-Side'}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAr ? 'تثبيت' : 'Dock'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFloatingMinimized(true);
                  savePanelLayout('pdf_companion_floating', {
                    x: floatingPosRef.current.x,
                    y: floatingPosRef.current.y,
                    width: floatingSizeRef.current.width,
                    height: floatingSizeRef.current.height,
                    collapsed: true,
                  });
                }}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white"
                title={isAr ? 'تصغير' : 'Minimize'}
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* Share / Present View Helper Button */}
          <button
            type="button"
            onClick={onOpenShareGuide}
            className="px-2 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shadow-xs"
            title={isAr ? 'دليل مشاركة السبورة + PDF في Meet / Zoom' : 'Share / Present View Guide'}
          >
            <Presentation className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAr ? 'مشاركة العرض' : 'Present'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-rose-500 text-white transition-colors"
            title={isAr ? 'إغلاق مرافق PDF' : 'Close PDF Companion'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sub-Toolbar: Navigation, Zoom/Fit-Width, Opacity (in Floating), & Separate Annotation Toggle */}
      {pdfDoc && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs shrink-0">
          {/* Page Navigation */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={pageNum <= 1}
              onClick={() => goToPage(pageNum - 1)}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
              title={isAr ? 'الصفحة السابقة' : 'Previous Page'}
            >
              {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goToPage(parseFlexiblePageNumber(pageInput, totalPages, pageNum));
              }}
              className="flex items-center gap-1"
            >
              <input
                type="text"
                inputMode="numeric"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={() => setPageInput(String(pageNum))}
                className="w-9 px-1 py-0.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center text-[11px] font-bold font-mono-num"
              />
              <span className="text-[11px] font-bold text-slate-500 font-mono-num">
                / {formatNum(totalPages, numeralMode)}
              </span>
            </form>
            <button
              type="button"
              disabled={pageNum >= totalPages}
              onClick={() => goToPage(pageNum + 1)}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
              title={isAr ? 'الصفحة التالية' : 'Next Page'}
            >
              {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>

          {/* Zoom & Fit-to-Width */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setFitWidth(false);
                setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))));
              }}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              title={isAr ? 'تصغير' : 'Zoom Out'}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold font-mono-num w-10 text-center tabular-nums">
              {formatNum(displayPct, numeralMode)}%
            </span>
            <button
              type="button"
              onClick={() => {
                setFitWidth(false);
                setZoom((z) => Math.min(2.6, Number((z + 0.15).toFixed(2))));
              }}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              title={isAr ? 'تكبير' : 'Zoom In'}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setFitWidth(true);
                setZoom(1);
              }}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border whitespace-nowrap ${
                fitWidth
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
              title={isAr ? 'ملاءمة لعرض النافذة' : 'Fit to Width'}
            >
              {isAr ? 'ملاءمة' : 'Fit Width'}
            </button>
          </div>

          {/* Separate PDF Annotation Overlay Toggle & Floating Opacity */}
          <div className="flex items-center gap-1.5">
            {mode === 'floating' && (
              <label
                className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400"
                title={isAr ? 'شفافية النافذة العائمة' : 'Window Opacity'}
              >
                <span>{isAr ? 'شفافية' : 'Opacity'}</span>
                <input
                  type="range"
                  min={45}
                  max={100}
                  value={Math.round(floatingOpacity * 100)}
                  onChange={(e) => setFloatingOpacity(Number(e.target.value) / 100)}
                  className="w-14 accent-sky-600"
                />
              </label>
            )}

            <button
              type="button"
              onClick={() => setAnnotateEnabled((v) => !v)}
              className={`px-2 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1 border whitespace-nowrap transition-colors ${
                annotateEnabled
                  ? 'bg-rose-600 text-white border-rose-700'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-rose-50'
              }`}
              title={
                isAr
                  ? 'طبقة كتابة وتظليل منفصلة فوق الـ PDF (لا تعدّل السبورة)'
                  : 'Separate transparent annotation overlay on PDF'
              }
            >
              {annotateEnabled ? <PenTool className="w-3.5 h-3.5" /> : <MousePointer2 className="w-3.5 h-3.5" />}
              <span>{isAr ? (annotateEnabled ? 'تعديل PDF مفعل' : 'كتابة على PDF') : annotateEnabled ? 'Annotating' : 'Annotate'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Optional Separate Annotation Bar when enabled */}
      {pdfDoc && annotateEnabled && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 bg-rose-50/90 dark:bg-slate-800/90 border-b border-rose-200 dark:border-slate-700 text-[11px] shrink-0">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTool('pen')}
              className={`p-1.5 rounded-lg ${tool === 'pen' ? 'bg-sky-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'}`}
              title={isAr ? 'قلم' : 'Pen'}
            >
              <PenTool className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTool('highlighter')}
              className={`p-1.5 rounded-lg ${tool === 'highlighter' ? 'bg-amber-500 text-white' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'}`}
              title={isAr ? 'تظليل' : 'Highlighter'}
            >
              <Highlighter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTool('eraser')}
              className={`p-1.5 rounded-lg ${tool === 'eraser' ? 'bg-rose-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'}`}
              title={isAr ? 'ممحاة' : 'Eraser'}
            >
              <Eraser className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-1 ps-1.5">
              {INK_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setPenColor(c);
                    if (tool === 'eraser') setTool('pen');
                  }}
                  style={{ backgroundColor: c }}
                  className={`w-4 h-4 rounded-full ${penColor === c ? 'ring-2 ring-offset-1 ring-slate-900 dark:ring-white' : ''}`}
                />
              ))}
            </div>

            <input
              type="range"
              min={2}
              max={12}
              value={penWidth}
              onChange={(e) => setPenWidth(Number(e.target.value))}
              className="w-14 accent-sky-600 ms-1"
              title={isAr ? 'سماكة الخط' : 'Stroke width'}
            />
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!canUndoPageInk}
              onClick={handleUndoInk}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 disabled:opacity-35"
              title={isAr ? 'تراجع' : 'Undo'}
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowInk((v) => !v)}
              className={`p-1.5 rounded-lg ${showInk ? 'bg-white dark:bg-slate-900' : 'bg-amber-200 text-amber-900'}`}
              title={isAr ? 'إظهار/إخفاء الكتابة' : 'Toggle Overlay'}
            >
              {showInk ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleClearPageInk}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-900 text-rose-600 hover:bg-rose-100"
              title={isAr ? 'مسح تعليقات الصفحة' : 'Clear Page Annotations'}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Error Alert Banner */}
      {errorMsg && (
        <div className="px-3 py-2 bg-rose-600 text-white text-xs font-extrabold flex items-center justify-between gap-2 shrink-0">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="p-0.5 rounded hover:bg-white/20">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Scrollable PDF Viewport */}
      <div
        ref={viewportRef}
        className={`relative flex-1 overflow-auto p-3 flex flex-col items-center bg-slate-200/75 dark:bg-slate-950/90 ${
          isDragOver ? 'ring-4 ring-inset ring-sky-500 bg-sky-50/80 dark:bg-sky-950/60' : ''
        }`}
      >
        {!pdfDoc ? (
          <div className="my-auto max-w-sm w-full p-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-dashed border-sky-300 dark:border-slate-700 text-center space-y-3 shadow-sm">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white">
              {isAr ? 'مرافق الـ PDF بدون دمج في السبورة' : 'Live PDF Companion (Non-Destructive)'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isAr
                ? 'اسحبي ملف PDF وأفلتيه هنا أو اختاريه من جهازك لعرضه بجانب السبورة أو كنافذة عائمة دون دمجه في صفحات السبورة.'
                : 'Drag & drop any local PDF here or pick a file to view side-by-side or in a floating PiP window without baking it into the board.'}
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:brightness-105 text-white text-xs font-extrabold cursor-pointer shadow-md">
              <Upload className="w-4 h-4" />
              <span>{isAr ? 'اختيار ملف PDF من الجهاز' : 'Choose Local PDF File'}</span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) loadPdfFile(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        ) : (
          <div
            style={{ width: displayW, height: displayH }}
            className="relative bg-white shadow-lg border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden shrink-0"
          >
            <canvas ref={pdfCanvasRef} className="block w-full h-full" />
            <canvas
              ref={drawCanvasRef}
              onPointerDown={handleInkPointerDown}
              onPointerMove={handleInkPointerMove}
              onPointerUp={handleInkPointerUp}
              onPointerCancel={handleInkPointerUp}
              style={{
                opacity: showInk ? 1 : 0,
                pointerEvents: annotateEnabled ? 'auto' : 'none',
              }}
              className={`absolute inset-0 w-full h-full touch-none transition-opacity ${
                annotateEnabled ? 'cursor-crosshair' : ''
              }`}
            />
            {loading && (
              <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 flex items-center justify-center text-xs font-extrabold text-sky-700 dark:text-sky-300">
                {isAr ? 'جاري التحميل...' : 'Rendering...'}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Corner Resize Handle for Floating PiP Mode */}
      {mode === 'floating' && (
        <div
          onPointerDown={startWindowResize}
          title={isAr ? 'اسحب لتغيير حجم النافذة' : 'Drag to resize window'}
          className={`absolute bottom-0 end-0 w-7 h-7 flex items-end justify-end p-1.5 text-slate-400 hover:text-sky-600 touch-none ${
            isAr ? 'cursor-nesw-resize' : 'cursor-nwse-resize'
          }`}
        >
          <svg
            viewBox="0 0 16 16"
            className={`w-3.5 h-3.5 ${isAr ? 'scale-x-[-1]' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M14 5L5 14" />
            <path d="M14 10L10 14" />
          </svg>
        </div>
      )}
    </div>
  );

  if (mode === 'floating') {
    return (
      <div
        onPointerDown={(e) => {
          e.stopPropagation();
          setFloatingZIndex(bringPanelToFront('pdf_companion_floating', 'toolbar'));
        }}
        style={{
          left: floatingPos.x,
          top: floatingPos.y,
          width: floatingSize.width,
          height: floatingSize.height,
          opacity: floatingOpacity,
          zIndex: floatingZIndex,
        }}
        className="fixed rounded-2xl border-2 border-sky-400/90 dark:border-sky-600 shadow-[0_24px_60px_-14px_rgba(15,23,42,0.45)] overflow-hidden"
      >
        {innerContent}
      </div>
    );
  }

  return innerContent;
};
