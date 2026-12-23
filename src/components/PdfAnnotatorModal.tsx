import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Upload,
  ChevronLeft,
  ChevronRight,
  PenTool,
  Highlighter,
  Eraser,
  Download,
  CornerDownLeft,
  X,
  Trash2,
  BookOpen,
  File as FileSingle,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical,
  Eye,
  EyeOff,
  Stamp as StampIcon,
  Volume2,
  VolumeX,
  Undo2,
  Hand,
  ChevronsLeft,
  ChevronsRight,
  LayoutGrid,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { jsPDF } from 'jspdf';
import { formatNum, NumeralMode } from '../utils/numerals';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import { renderStampDataUrl, StampDef, TEACHER_STAMPS } from '../data/stampsAndStickers';
import { parseFlexiblePageNumber } from './PdfPagePickerModal';
import { computeSharpPdfScale, encodeCanvasSharpLightweight, getImageFormatFromDataUrl } from '../utils/mediaOptimizer';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfStampInstance {
  id: string;
  pageNumber: number;
  xPct: number; // 0..1 relative to page canvas width
  yPct: number; // 0..1 relative to page canvas height
  sizePct: number; // relative width
  src: string;
  label: string;
}

interface PdfAnnotatorModalProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
  activeBoardStamp?: StampDef | null;
  resetNonce?: number;
  onInsertPageToBoard: (dataUrl: string, width: number, height: number) => void;
  onImportAllPagesToBoard?: (
    pagesData: Array<{ dataUrl: string; width: number; height: number }>,
    startOffset?: number
  ) => void;
}

export const PdfAnnotatorModal: React.FC<PdfAnnotatorModalProps> = ({
  visible,
  onClose,
  language,
  numeralMode,
  activeBoardStamp = null,
  resetNonce,
  onInsertPageToBoard,
  onImportAllPagesToBoard,
}) => {
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [pageNum, setPageNum] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [showPageIndex, setShowPageIndex] = useState(false);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});

  // Flipbook display & independent internal zoom/pan
  const [spreadMode, setSpreadMode] = useState<'single' | 'book'>('book');
  const [flipAnim, setFlipAnim] = useState<'none' | 'next' | 'prev'>('none');
  const [viewScale, setViewScale] = useState(0.75);
  const [slotDimsA, setSlotDimsA] = useState<{ width: number; height: number } | null>(null);
  const [slotDimsB, setSlotDimsB] = useState<{ width: number; height: number } | null>(null);
  const [showInkLayer, setShowInkLayer] = useState(true);

  // Tools
  const [tool, setTool] = useState<'pen' | 'highlighter' | 'eraser' | 'pan' | 'stamp'>('pen');
  const [penColor, setPenColor] = useState('#E11D48');
  const [penWidth, setPenWidth] = useState(4);

  // Stamps inside PDF book
  const [showStampTray, setShowStampTray] = useState(false);
  const [selectedPdfStamp, setSelectedPdfStamp] = useState<StampDef | null>(activeBoardStamp || TEACHER_STAMPS[0]);
  const [stampMuted, setStampMuted] = useState(() => soundEngine.isStampMuted());
  const [placedStamps, setPlacedStamps] = useState<PdfStampInstance[]>([]);

  // Dual canvas refs (left/primary page & optional right page in 2-page book spread)
  const pdfCanvasARef = useRef<HTMLCanvasElement>(null);
  const drawCanvasARef = useRef<HTMLCanvasElement>(null);
  const pdfCanvasBRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasBRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  // Per-page ink dataUrl cache
  const annotationsMapRef = useRef<Map<number, string>>(new Map());
  const stampCacheRef = useRef<Map<string, string>>(new Map());
  const fetchedThumbsRef = useRef<Set<number>>(new Set());
  const drawingSlotRef = useRef<{ slot: 'A' | 'B'; page: number } | null>(null);
  const isPanningRef = useRef<{ startX: number; startY: number; scrollLeft: number; scrollTop: number } | null>(null);
  const renderTaskARef = useRef<pdfjsLib.RenderTask | null>(null);
  const renderTaskBRef = useRef<pdfjsLib.RenderTask | null>(null);

  const panel = useFloatingPanel({
    panelId: 'pdf_annotator_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: language === 'ar',
    minWidth: 360,
    minHeight: 300,
    visible,
  });
  const prevResetNonceRef = useRef(resetNonce);

  useEffect(() => {
    if (resetNonce !== undefined && resetNonce !== prevResetNonceRef.current) {
      prevResetNonceRef.current = resetNonce;
      setPdfDoc(null);
      setFileName('');
      setPageNum(1);
      setPageInput('1');
      setTotalPages(0);
      setThumbs({});
      setSlotDimsA(null);
      setSlotDimsB(null);
      setShowPageIndex(false);
      setPlacedStamps([]);
      setPdfError(null);
      annotationsMapRef.current.clear();
      fetchedThumbsRef.current.clear();
    }
  }, [resetNonce]);

  useEffect(() => {
    if (activeBoardStamp) {
      setSelectedPdfStamp(activeBoardStamp);
      setTool('stamp');
    }
  }, [activeBoardStamp]);

  const getCachedStampUrl = useCallback(
    (stamp: StampDef) => {
      const key = `${stamp.id}-${language}`;
      let url = stampCacheRef.current.get(key);
      if (!url) {
        url = renderStampDataUrl(stamp, language);
        stampCacheRef.current.set(key, url);
      }
      return url;
    },
    [language]
  );

  const effectiveSecondPage =
    spreadMode === 'book' && pageNum + 1 <= totalPages ? pageNum + 1 : null;

  const computeFitScale = useCallback(
    (wA: number, hA: number, wB: number, hB: number, mode: 'single' | 'book') => {
      const vp = viewportRef.current;
      const availW = Math.max(240, (vp?.clientWidth || window.innerWidth * 0.85) - 64);
      const availH = Math.max(220, (vp?.clientHeight || window.innerHeight * 0.6) - 48);
      const totalW = mode === 'book' && wB > 0 ? wA + wB : wA;
      const maxH = Math.max(hA, hB);
      const fit = Math.min(availW / Math.max(1, totalW), availH / Math.max(1, maxH));
      return Math.max(0.25, Math.min(1.5, Number(fit.toFixed(2))));
    },
    []
  );

  const renderSingleTarget = async (
    doc: pdfjsLib.PDFDocumentProxy,
    num: number,
    pdfCanvas: HTMLCanvasElement,
    drawCanvas: HTMLCanvasElement,
    taskRef: React.MutableRefObject<pdfjsLib.RenderTask | null>,
    onDims: (dims: { width: number; height: number }) => void
  ) => {
    try {
      taskRef.current?.cancel();
    } catch {
      // ignore cancellation error
    }
    const page = await doc.getPage(num);
    const baseVp = page.getViewport({ scale: 1 });
    const sharpScale = computeSharpPdfScale(baseVp.width, baseVp.height, 2050, 1.85, 2.5);
    const viewport = page.getViewport({ scale: sharpScale });
    pdfCanvas.width = viewport.width;
    pdfCanvas.height = viewport.height;
    drawCanvas.width = viewport.width;
    drawCanvas.height = viewport.height;
    onDims({ width: viewport.width, height: viewport.height });

    const ctx = pdfCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, pdfCanvas.width, pdfCanvas.height);
      const task = page.render({ canvasContext: ctx, viewport, canvas: pdfCanvas });
      taskRef.current = task;
      await task.promise;
      taskRef.current = null;
    }

    const drawCtx = drawCanvas.getContext('2d');
    if (drawCtx) {
      drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      const saved = annotationsMapRef.current.get(num);
      if (saved) {
        const img = new Image();
        img.onload = () => drawCtx.drawImage(img, 0, 0);
        img.src = saved;
      }
    }
    return { width: viewport.width, height: viewport.height };
  };

  useEffect(() => {
    if (!visible || !pdfDoc) return;
    let cancelled = false;
    setLoading(true);
    const run = async () => {
      try {
        let dimsA = { width: 0, height: 0 };
        let dimsB = { width: 0, height: 0 };
        if (pdfCanvasARef.current && drawCanvasARef.current) {
          dimsA = await renderSingleTarget(
            pdfDoc,
            pageNum,
            pdfCanvasARef.current,
            drawCanvasARef.current,
            renderTaskARef,
            (d) => { if (!cancelled) setSlotDimsA(d); }
          );
        }
        if (effectiveSecondPage && pdfCanvasBRef.current && drawCanvasBRef.current && !cancelled) {
          dimsB = await renderSingleTarget(
            pdfDoc,
            effectiveSecondPage,
            pdfCanvasBRef.current,
            drawCanvasBRef.current,
            renderTaskBRef,
            (d) => { if (!cancelled) setSlotDimsB(d); }
          );
        } else if (!cancelled) {
          setSlotDimsB(null);
        }
        if (!cancelled && dimsA.width > 0) {
          setViewScale((cur) => cur || computeFitScale(dimsA.width, dimsA.height, dimsB.width, dimsB.height, spreadMode));
        }
      } catch {
        // ignore cancel
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
      try {
        renderTaskARef.current?.cancel();
        renderTaskBRef.current?.cancel();
      } catch {
        // ignore
      }
    };
  }, [visible, pdfDoc, pageNum, effectiveSecondPage, spreadMode, computeFitScale]);

  useEffect(() => {
    setPageInput(String(pageNum));
  }, [pageNum]);

  useEffect(() => {
    if (!visible || !pdfDoc || !showPageIndex) return;
    let cancelled = false;
    const targets = new Set<number>();
    for (let i = 1; i <= Math.min(totalPages, 12); i++) targets.add(i);
    for (let i = Math.max(1, pageNum - 6); i <= Math.min(totalPages, pageNum + 8); i++) targets.add(i);

    const buildThumbs = async () => {
      for (const pNum of targets) {
        if (cancelled) return;
        if (fetchedThumbsRef.current.has(pNum)) continue;
        fetchedThumbsRef.current.add(pNum);
        try {
          const p = await pdfDoc.getPage(pNum);
          if (cancelled) return;
          const vp = p.getViewport({ scale: 0.22 });
          const c = document.createElement('canvas');
          c.width = vp.width;
          c.height = vp.height;
          const ctx = c.getContext('2d');
          if (!ctx) continue;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, c.width, c.height);
          await p.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
          if (!cancelled) {
            const url = c.toDataURL('image/jpeg', 0.72);
            setThumbs((prev) => (prev[pNum] ? prev : { ...prev, [pNum]: url }));
          }
        } catch {
          fetchedThumbsRef.current.delete(pNum);
        }
      }
    };
    buildThumbs();
    return () => {
      cancelled = true;
    };
  }, [visible, pdfDoc, showPageIndex, pageNum, totalPages]);

  if (!visible) return null;

  const savePageInk = (slot: 'A' | 'B', pNum: number) => {
    const dc = slot === 'A' ? drawCanvasARef.current : drawCanvasBRef.current;
    if (!dc) return;
    annotationsMapRef.current.set(pNum, dc.toDataURL('image/png'));
  };

  const saveAllVisibleInk = () => {
    savePageInk('A', pageNum);
    if (effectiveSecondPage) savePageInk('B', effectiveSecondPage);
  };

  const goToPage = (nextPage: number, direction: 'next' | 'prev' | 'none') => {
    const clamped = Math.max(1, Math.min(totalPages || 1, nextPage));
    if (clamped === pageNum) return;
    saveAllVisibleInk();
    if (direction !== 'none') {
      soundEngine.playPageFlip();
      setFlipAnim(direction);
      window.setTimeout(() => setFlipAnim('none'), 370);
    }
    setPageNum(clamped);
  };

  const stepAmount = spreadMode === 'book' ? 2 : 1;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setPdfError(null);
    try {
      const buffer = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
      annotationsMapRef.current.clear();
      fetchedThumbsRef.current.clear();
      setPlacedStamps([]);
      setThumbs({});
      setShowPageIndex(false);
      setPdfDoc(doc);
      setFileName(file.name);
      setTotalPages(doc.numPages);
      setPageNum(1);
      setPageInput('1');
      // Calculate responsive fit scale based on first page dimensions & viewport
      const firstPage = await doc.getPage(1);
      const baseVp1 = firstPage.getViewport({ scale: 1 });
      const scale1 = computeSharpPdfScale(baseVp1.width, baseVp1.height, 2050, 1.85, 2.5);
      const vp = firstPage.getViewport({ scale: scale1 });
      const secondPage = doc.numPages > 1 && spreadMode === 'book' ? await doc.getPage(2) : null;
      const baseVp2 = secondPage ? secondPage.getViewport({ scale: 1 }) : null;
      const scale2 = baseVp2 ? computeSharpPdfScale(baseVp2.width, baseVp2.height, 2050, 1.85, 2.5) : 1.85;
      const vp2 = secondPage ? secondPage.getViewport({ scale: scale2 }) : null;
      setViewScale(computeFitScale(vp.width, vp.height, vp2?.width ?? 0, vp2?.height ?? 0, spreadMode));
      soundEngine.playPageFlip();
    } catch {
      setPdfError(
        language === 'ar'
          ? 'تعذر فتح ملف PDF؛ تأكدي أنه ملف صحيح وغير محمي بكلمة مرور.'
          : 'Could not open PDF file. Check that it is valid and unlocked.'
      );
      setLoading(false);
    }
    e.target.value = '';
  };

  const handleCanvasPointerDown = (
    e: React.PointerEvent<HTMLCanvasElement>,
    slot: 'A' | 'B',
    targetPage: number
  ) => {
    if (tool === 'pan') {
      if (viewportRef.current) {
        isPanningRef.current = {
          startX: e.clientX,
          startY: e.clientY,
          scrollLeft: viewportRef.current.scrollLeft,
          scrollTop: viewportRef.current.scrollTop,
        };
      }
      return;
    }

    const canvas = slot === 'A' ? drawCanvasARef.current : drawCanvasBRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    // Direct Click-to-Stamp on PDF page!
    if (tool === 'stamp' && selectedPdfStamp) {
      e.stopPropagation();
      const xPct = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
      const yPct = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top) / rect.height));
      const stampSrc = getCachedStampUrl(selectedPdfStamp);
      setPlacedStamps((prev) => [
        ...prev,
        {
          id: `pdf-st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          pageNumber: targetPage,
          xPct,
          yPct,
          sizePct: 0.22,
          src: stampSrc,
          label: language === 'ar' ? selectedPdfStamp.ar : selectedPdfStamp.en,
        },
      ]);
      soundEngine.playStampSound(selectedPdfStamp.soundKind);
      return;
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer capture failure
    }
    drawingSlotRef.current = { slot, page: targetPage };

    const ptX = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const ptY = ((e.clientY - rect.top) * canvas.height) / rect.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(ptX, ptY);
    ctx.lineTo(ptX + 0.01, ptY + 0.01);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = Math.max(16, penWidth * 4.5);
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = Math.max(14, penWidth * 3.5);
      ctx.strokeStyle = penColor;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.lineWidth = penWidth;
      ctx.strokeStyle = penColor;
    }
    ctx.stroke();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'pan' && isPanningRef.current && viewportRef.current) {
      const dx = e.clientX - isPanningRef.current.startX;
      const dy = e.clientY - isPanningRef.current.startY;
      viewportRef.current.scrollLeft = isPanningRef.current.scrollLeft - dx;
      viewportRef.current.scrollTop = isPanningRef.current.scrollTop - dy;
      return;
    }

    const active = drawingSlotRef.current;
    if (!active) return;
    const canvas = active.slot === 'A' ? drawCanvasARef.current : drawCanvasBRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ptX = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const ptY = ((e.clientY - rect.top) * canvas.height) / rect.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(ptX, ptY);
    ctx.stroke();
  };

  const handleCanvasPointerUp = () => {
    if (isPanningRef.current) {
      isPanningRef.current = null;
      return;
    }
    const active = drawingSlotRef.current;
    if (!active) return;
    drawingSlotRef.current = null;
    const canvas = active.slot === 'A' ? drawCanvasARef.current : drawCanvasBRef.current;
    const ctx = canvas?.getContext('2d');
    ctx?.closePath();
    if (ctx) {
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    savePageInk(active.slot, active.page);
  };

  // Independent internal PDF viewport mouse-wheel zooming (never zooms main whiteboard behind it!)
  const handleViewportWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!pdfDoc) return;
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setViewScale((prev) => Math.max(0.4, Math.min(3.2, Number((prev + delta).toFixed(2)))));
    }
  };

  const compositePageWithStamps = async (
    doc: pdfjsLib.PDFDocumentProxy,
    num: number
  ): Promise<{ dataUrl: string; width: number; height: number }> => {
    const p = await doc.getPage(num);
    const baseVp = p.getViewport({ scale: 1 });
    const sharpScale = computeSharpPdfScale(baseVp.width, baseVp.height, 2050, 1.85, 2.5);
    const vp = p.getViewport({ scale: sharpScale });
    const temp = document.createElement('canvas');
    temp.width = vp.width;
    temp.height = vp.height;
    const tCtx = temp.getContext('2d')!;
    tCtx.imageSmoothingEnabled = true;
    tCtx.imageSmoothingQuality = 'high';
    tCtx.fillStyle = '#FFFFFF';
    tCtx.fillRect(0, 0, vp.width, vp.height);
    await p.render({ canvasContext: tCtx, viewport: vp, canvas: temp }).promise;

    const annUrl = annotationsMapRef.current.get(num);
    if (annUrl) {
      await new Promise<void>((res) => {
        const img = new Image();
        img.onload = () => {
          tCtx.drawImage(img, 0, 0);
          res();
        };
        img.onerror = () => res();
        img.src = annUrl;
      });
    }

    const pageStamps = placedStamps.filter((st) => st.pageNumber === num);
    for (const st of pageStamps) {
      await new Promise<void>((res) => {
        const img = new Image();
        img.onload = () => {
          const w = vp.width * st.sizePct;
          const h = w;
          tCtx.drawImage(img, st.xPct * vp.width - w / 2, st.yPct * vp.height - h / 2, w, h);
          res();
        };
        img.onerror = () => res();
        img.src = st.src;
      });
    }

    return {
      dataUrl: encodeCanvasSharpLightweight(temp, { hasAlpha: false, quality: 0.9 }),
      width: vp.width,
      height: vp.height,
    };
  };

  const exportAnnotatedPdf = async () => {
    if (!pdfDoc) return;
    saveAllVisibleInk();
    setLoading(true);
    try {
      const first = await compositePageWithStamps(pdfDoc, 1);
      const doc = new jsPDF({
        orientation: first.width >= first.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [first.width, first.height],
      });
      doc.addImage(first.dataUrl, getImageFormatFromDataUrl(first.dataUrl), 0, 0, first.width, first.height);

      for (let i = 2; i <= totalPages; i++) {
        const item = await compositePageWithStamps(pdfDoc, i);
        doc.addPage([item.width, item.height], item.width >= item.height ? 'landscape' : 'portrait');
        doc.addImage(item.dataUrl, getImageFormatFromDataUrl(item.dataUrl), 0, 0, item.width, item.height);
      }
      doc.save(fileName ? `RHS-${fileName}` : 'annotated-lesson.pdf');
      soundEngine.playCheck();
    } finally {
      setLoading(false);
    }
  };

  const renderPageSlot = (slot: 'A' | 'B', targetPageNum: number) => {
    const pCanvasRef = slot === 'A' ? pdfCanvasARef : pdfCanvasBRef;
    const dCanvasRef = slot === 'A' ? drawCanvasARef : drawCanvasBRef;
    const dims = slot === 'A' ? slotDimsA : slotDimsB;
    const pageStamps = placedStamps.filter((s) => s.pageNumber === targetPageNum);

    return (
      <div
        key={`page-slot-${slot}`}
        style={
          dims
            ? {
                width: Math.round(dims.width * viewScale),
                height: Math.round(dims.height * viewScale),
              }
            : undefined
        }
        className={`relative bg-white shadow-[0_18px_40px_-14px_rgba(15,23,42,0.45)] border border-slate-300/90 overflow-hidden shrink-0 transition-[width,height] duration-150 ${
          spreadMode === 'book'
            ? slot === 'A'
              ? 'rounded-s-lg border-e-2 border-e-slate-300/80'
              : 'rounded-e-lg border-s-2 border-s-slate-300/80'
            : 'rounded-xl'
        }`}
      >
        <canvas ref={pCanvasRef} className="block w-full h-full" />
        <canvas
          ref={dCanvasRef}
          onPointerDown={(e) => handleCanvasPointerDown(e, slot, targetPageNum)}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          style={{ opacity: showInkLayer ? 1 : 0 }}
          className={`absolute inset-0 w-full h-full touch-none transition-opacity ${
            tool === 'pan' ? 'cursor-grab active:cursor-grabbing' : tool === 'stamp' ? 'cursor-pointer' : 'cursor-crosshair'
          }`}
        />

        {/* Placed Interactive Stamps Overlay */}
        {pageStamps.map((st) => (
          <img
            key={st.id}
            src={st.src}
            alt={st.label}
            draggable={false}
            style={{
              left: `${st.xPct * 100}%`,
              top: `${st.yPct * 100}%`,
              width: `${st.sizePct * 100}%`,
            }}
            className="pointer-events-none select-none absolute -translate-x-1/2 -translate-y-1/2 animate-stamp-impact drop-shadow-md"
          />
        ))}

        {/* Book Page Corner Fold & Center Spine Shading */}
        {spreadMode === 'book' && (
          <div
            className={`pointer-events-none absolute inset-y-0 w-8 ${
              slot === 'A'
                ? 'end-0 bg-gradient-to-l from-slate-900/12 to-transparent'
                : 'start-0 bg-gradient-to-r from-slate-900/12 to-transparent'
            }`}
          />
        )}

        {/* Discrete corner page tag */}
        <div className="pointer-events-none absolute bottom-2 end-2.5 px-2 py-0.5 rounded-md bg-slate-900/70 text-white text-[10px] font-bold font-mono-num">
          {formatNum(targetPageNum, numeralMode)}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={panel.containerRef}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      className={`fixed top-1/2 left-1/2 w-[95vw] max-w-[95vw] lg:max-w-6xl flex flex-col rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-2 border-sky-200/80 dark:border-slate-700/80 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.45)] overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'h-[85vh] max-h-[85vh]'
      }`}
    >
      {/* Draggable Book Header Bar */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-gradient-to-r from-sky-50 via-white to-indigo-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={language === 'ar' ? 'اسحبي لتحريك الكتاب على السبورة' : 'Drag to move book window'}
      >
          <div className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm min-w-0">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
            <BookOpen className="w-5 h-5 text-sky-600 shrink-0" />
            <span className="truncate">
              {language === 'ar' ? 'كتاب PDF التفاعلي' : 'Interactive PDF Flipbook'}
            </span>
            {fileName && (
              <span className="hidden md:inline text-[11px] font-semibold text-slate-500 truncate max-w-[160px]">
                · {fileName}
              </span>
            )}
          </div>

          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center gap-1.5"
          >
            <label className="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 whitespace-nowrap shadow-sm">
              <Upload className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'فتح PDF' : 'Open PDF'}</span>
              <input type="file" accept="application/pdf" onChange={handleFileUpload} className="hidden" />
            </label>

            {pdfDoc && (
              <>
                {/* View Mode Toggle: Single Page vs Open 2-Page Book */}
                <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      saveAllVisibleInk();
                      setSpreadMode('single');
                      if (slotDimsA) {
                        setViewScale(computeFitScale(slotDimsA.width, slotDimsA.height, 0, 0, 'single'));
                      }
                    }}
                    className={`px-2 py-1 rounded-lg flex items-center gap-1 whitespace-nowrap ${
                      spreadMode === 'single' ? 'bg-white dark:bg-slate-900 text-sky-600 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <FileSingle className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{language === 'ar' ? 'صفحة' : '1-Page'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      saveAllVisibleInk();
                      setSpreadMode('book');
                      if (slotDimsA) {
                        const bW = slotDimsB?.width ?? slotDimsA.width;
                        const bH = slotDimsB?.height ?? slotDimsA.height;
                        setViewScale(computeFitScale(slotDimsA.width, slotDimsA.height, bW, bH, 'book'));
                      }
                    }}
                    className={`px-2 py-1 rounded-lg flex items-center gap-1 whitespace-nowrap ${
                      spreadMode === 'book' ? 'bg-white dark:bg-slate-900 text-sky-600 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{language === 'ar' ? 'كتاب مفتوح' : '2-Page Book'}</span>
                  </button>
                </div>

                {/* Drawing & Annotation Layer Toolbar */}
                <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setTool('pan')}
                    className={`p-1.5 rounded-lg ${tool === 'pan' ? 'bg-sky-100 text-sky-700' : ''}`}
                    title={language === 'ar' ? 'تحريك الصفحة عند التكبير' : 'Pan zoomed PDF'}
                  >
                    <Hand className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTool('pen')}
                    className={`p-1.5 rounded-lg ${tool === 'pen' ? 'bg-sky-100 text-sky-700' : ''}`}
                    title={language === 'ar' ? 'قلم كتابة' : 'Pen'}
                  >
                    <PenTool className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTool('highlighter')}
                    className={`p-1.5 rounded-lg ${tool === 'highlighter' ? 'bg-amber-100 text-amber-700' : ''}`}
                    title={language === 'ar' ? 'تظليل وتحديد' : 'Highlighter'}
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTool('eraser')}
                    className={`p-1.5 rounded-lg ${tool === 'eraser' ? 'bg-rose-100 text-rose-700' : ''}`}
                    title={language === 'ar' ? 'ممحاة' : 'Eraser'}
                  >
                    <Eraser className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTool('stamp');
                      setShowStampTray((v) => !v);
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                      tool === 'stamp' ? 'bg-rose-600 text-white shadow-xs' : 'hover:bg-rose-50 text-rose-600'
                    }`}
                    title={language === 'ar' ? 'أختام التقييم والمكافآت' : 'Interactive Stamps'}
                  >
                    <StampIcon className="w-3.5 h-3.5" />
                    <span className="hidden lg:inline">{language === 'ar' ? 'الأختام' : 'Stamps'}</span>
                  </button>

                  <div className="hidden sm:flex items-center gap-0.5 ps-1 border-s border-slate-200 dark:border-slate-700">
                    {['#E11D48', '#0284C7', '#16A34A', '#FACC15', '#7C3AED'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setPenColor(c);
                          if (tool === 'pan' || tool === 'eraser' || tool === 'stamp') setTool('pen');
                        }}
                        style={{ backgroundColor: c }}
                        className={`w-4 h-4 rounded-full mx-0.5 ${penColor === c ? 'ring-2 ring-offset-1 ring-slate-900 dark:ring-white' : ''}`}
                      />
                    ))}
                  </div>

                  {/* Ink visibility & Clear */}
                  <button
                    type="button"
                    onClick={() => setShowInkLayer((v) => !v)}
                    className={`p-1.5 rounded-lg ${!showInkLayer ? 'bg-amber-100 text-amber-700' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    title={language === 'ar' ? 'إظهار/إخفاء الكتابة' : 'Show/Hide Ink Layer'}
                  >
                    {showInkLayer ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      [
                        { ref: drawCanvasARef, p: pageNum },
                        ...(effectiveSecondPage ? [{ ref: drawCanvasBRef, p: effectiveSecondPage }] : []),
                      ].forEach(({ ref, p }) => {
                        const dc = ref.current;
                        const ctx = dc?.getContext('2d');
                        if (dc && ctx) {
                          ctx.clearRect(0, 0, dc.width, dc.height);
                          annotationsMapRef.current.delete(p);
                        }
                      });
                    }}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500"
                    title={language === 'ar' ? 'مسح كتابة الصفحة' : 'Clear Page Ink'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Quick Page Index Toggle */}
                <button
                  type="button"
                  onClick={() => setShowPageIndex((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 whitespace-nowrap border ${
                    showPageIndex
                      ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-sky-50'
                  }`}
                  title={language === 'ar' ? 'فهرس الصفحات للوصول السريع' : 'Pages Index & Quick Jump'}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{language === 'ar' ? 'الفهرس' : 'Pages'}</span>
                </button>

                {/* Export / Send to Board Actions */}
                <button
                  type="button"
                  onClick={async () => {
                    if (!pdfDoc) return;
                    saveAllVisibleInk();
                    const res = await compositePageWithStamps(pdfDoc, pageNum);
                    onInsertPageToBoard(res.dataUrl, res.width * 0.7, res.height * 0.7);
                    soundEngine.playCheck();
                    onClose();
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap"
                >
                  <CornerDownLeft className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">
                    {language === 'ar'
                      ? `إدراج ص ${formatNum(pageNum, numeralMode)}`
                      : `Insert P.${formatNum(pageNum, numeralMode)}`}
                  </span>
                </button>

                {onImportAllPagesToBoard && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!pdfDoc) return;
                      saveAllVisibleInk();
                      setLoading(true);
                      try {
                        const out: Array<{ dataUrl: string; width: number; height: number }> = [];
                        for (let i = 1; i <= totalPages; i++) {
                          out.push(await compositePageWithStamps(pdfDoc, i));
                        }
                        onImportAllPagesToBoard(out, Math.max(0, pageNum - 1));
                        soundEngine.playCheck();
                        onClose();
                      } finally {
                        setLoading(false);
                      }
                    }}
                    className="hidden md:flex px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold items-center gap-1 whitespace-nowrap"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                    <span className="hidden xl:inline">{language === 'ar' ? 'فتح كل الصفحات' : 'Open All'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={exportAnnotatedPdf}
                  className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">{language === 'ar' ? 'حفظ PDF' : 'Save PDF'}</span>
                </button>
              </>
            )}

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
        </div>

        {!panel.collapsed && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Collapsible PDF Stamp Tray */}
        {pdfDoc && showStampTray && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-rose-50/75 dark:bg-slate-800/90 border-b border-rose-200/70 dark:border-slate-700 overflow-x-auto no-scrollbar"
          >
            <span className="text-[11px] font-extrabold text-rose-700 dark:text-rose-300 whitespace-nowrap me-1">
              {language === 'ar' ? 'اختاري الختم ثم اضغطي على الصفحة:' : 'Pick stamp, click page:'}
            </span>
            {TEACHER_STAMPS.map((st) => {
              const selected = tool === 'stamp' && selectedPdfStamp?.id === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setSelectedPdfStamp(st);
                    setTool('stamp');
                  }}
                  style={{
                    borderColor: selected ? st.ringColor : undefined,
                  }}
                  className={`px-2 py-1 rounded-xl border text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 transition-all ${
                    selected
                      ? 'bg-white dark:bg-slate-900 shadow-sm scale-105 ring-2 ring-rose-400'
                      : 'bg-white/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 hover:bg-white'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: st.ringColor }} />
                  <span>{language === 'ar' ? st.ar : st.en}</span>
                </button>
              );
            })}
            <div className="flex items-center gap-1 ms-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  const next = !stampMuted;
                  soundEngine.setStampMuted(next);
                  setStampMuted(next);
                }}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                title={stampMuted ? (language === 'ar' ? 'تشغيل صوت الختم' : 'Unmute Stamp') : (language === 'ar' ? 'كتم صوت الختم' : 'Mute Stamp')}
              >
                {stampMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-600" />}
              </button>
              {placedStamps.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setPlacedStamps((prev) => prev.slice(0, -1))}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold flex items-center gap-1"
                  >
                    <Undo2 className="w-3 h-3" />
                    <span>{language === 'ar' ? 'تراجع ختم' : 'Undo Stamp'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPlacedStamps((prev) =>
                        prev.filter((s) => s.pageNumber !== pageNum && s.pageNumber !== effectiveSecondPage)
                      )
                    }
                    className="px-2 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[11px] font-bold"
                  >
                    {language === 'ar' ? 'مسح أختام الصفحة' : 'Clear Page Stamps'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Collapsible Page Index & Quick Jump Grid */}
        {pdfDoc && showPageIndex && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="px-3 sm:px-4 py-2.5 bg-sky-50/90 dark:bg-slate-800/95 border-b border-sky-200 dark:border-slate-700 max-h-44 overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 mb-2 text-[11px] font-extrabold text-sky-900 dark:text-sky-200">
              <span>
                {language === 'ar'
                  ? `فهرس الصفحات (${formatNum(totalPages, numeralMode)}) — اضغطي للانتقال مباشرة:`
                  : `Page Index (${formatNum(totalPages, numeralMode)}) — Click to jump directly:`}
              </span>
              <button
                type="button"
                onClick={() => setShowPageIndex(false)}
                className="p-1 rounded-lg hover:bg-rose-100 text-rose-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => {
                const isActive = pNum === pageNum || pNum === effectiveSecondPage;
                const thumb = thumbs[pNum];
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => {
                      goToPage(pNum, pNum > pageNum ? 'next' : 'prev');
                      setShowPageIndex(false);
                    }}
                    className={`rounded-xl p-1 border flex flex-col items-center gap-0.5 transition-all ${
                      isActive
                        ? 'bg-sky-600 text-white border-sky-700 shadow-sm scale-105'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                    }`}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={`P.${pNum}`}
                        className="w-full h-11 object-contain rounded-md bg-white"
                      />
                    ) : (
                      <div className="w-full h-11 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[11px] font-extrabold font-mono-num text-slate-500">
                        {formatNum(pNum, numeralMode)}
                      </div>
                    )}
                    <span className="text-[10px] font-extrabold font-mono-num">
                      {formatNum(pNum, numeralMode)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Independent Zoomable Book Stage */}
        {pdfError && (
          <div className="px-4 py-2 bg-rose-600 text-white text-xs font-extrabold flex items-center justify-between gap-2">
            <span>{pdfError}</span>
            <button type="button" onClick={() => setPdfError(null)} className="p-0.5 rounded hover:bg-white/20">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <div
          ref={viewportRef}
          onWheel={handleViewportWheel}
          className="relative flex-1 overflow-auto bg-gradient-to-br from-amber-50/70 via-slate-200 to-sky-100/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-start p-4 sm:p-6"
        >
          {!pdfDoc ? (
            <div className="my-auto mx-auto text-center max-w-md p-8 rounded-3xl bg-white/95 dark:bg-slate-900/95 border-2 border-dashed border-sky-300 dark:border-slate-700 shadow-xl">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-sky-500/25">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-base font-extrabold mb-1.5">
                {language === 'ar' ? 'كتاب PDF التفاعلي والكتابة المباشرة' : 'Interactive Open-Book PDF Reader'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-5 leading-relaxed">
                {language === 'ar'
                  ? 'افتحي أي كتاب أو ملزمة ككتاب حقيقي مع تقليب الصفحات بالصوت، وتكبير داخلي مستقل، وأقلام كتابة وأختام تقييم صوتية مباشرة.'
                  : 'Read any PDF as an animated open book with realistic page-flip audio, independent internal zoom, direct drawing, and interactive stamps.'}
              </p>
              <label className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-extrabold cursor-pointer shadow-md">
                <Upload className="w-4 h-4" />
                <span>{language === 'ar' ? 'اختيار ملف PDF' : 'Choose PDF File'}</span>
                <input type="file" accept="application/pdf" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          ) : (
            <div className="relative my-auto mx-auto flex flex-col items-center">
              {loading && (
                <div className="fixed z-30 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-slate-900/85 text-white text-xs font-bold shadow-lg pointer-events-none">
                  {language === 'ar' ? 'جاري تجهيز الصفحات...' : 'Rendering Book Pages...'}
                </div>
              )}

              {/* Book Outer Desk Binding Frame */}
              <div
                className={`relative flex items-stretch justify-center gap-0 transition-all duration-150 ${
                  flipAnim === 'next'
                    ? 'animate-book-flip-next'
                    : flipAnim === 'prev'
                    ? 'animate-book-flip-prev'
                    : ''
                } ${
                  spreadMode === 'book'
                    ? 'p-2 sm:p-3 rounded-2xl bg-gradient-to-b from-amber-800 via-amber-900 to-amber-950 shadow-[0_24px_60px_-10px_rgba(0,0,0,0.5)]'
                    : ''
                }`}
              >
                {renderPageSlot('A', pageNum)}
                {effectiveSecondPage && renderPageSlot('B', effectiveSecondPage)}
              </div>
            </div>
          )}
        </div>

        {/* Footer Page Turn + Independent Zoom Controls + Pen Thickness */}
        {pdfDoc && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 bg-slate-100/95 dark:bg-slate-800/95 border-t border-slate-200 dark:border-slate-700 text-xs font-bold"
          >
            {/* Flipbook Page Turn Controls + Direct Page Jump */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={pageNum <= 1}
                onClick={() => goToPage(1, 'prev')}
                className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 disabled:opacity-35 hover:bg-sky-50"
                title={language === 'ar' ? 'الصفحة الأولى' : 'First Page'}
              >
                {language === 'ar' ? <ChevronsRight className="w-3.5 h-3.5" /> : <ChevronsLeft className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                disabled={pageNum <= 1}
                onClick={() => goToPage(pageNum - stepAmount, 'prev')}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 disabled:opacity-35 flex items-center gap-1 hover:bg-sky-50"
              >
                {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span className="hidden sm:inline">{language === 'ar' ? 'السابق' : 'Prev'}</span>
              </button>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = parseFlexiblePageNumber(pageInput, totalPages, pageNum);
                  setPageInput(String(target));
                  goToPage(target, target > pageNum ? 'next' : 'prev');
                }}
                className="flex items-center gap-1 font-mono-num"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onBlur={() => {
                    const target = parseFlexiblePageNumber(pageInput, totalPages, pageNum);
                    setPageInput(String(target));
                    if (target !== pageNum) {
                      goToPage(target, target > pageNum ? 'next' : 'prev');
                    }
                  }}
                  className="w-12 px-1.5 py-1 rounded-lg border border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-900 text-center"
                  title={language === 'ar' ? 'اكتبي رقم الصفحة ثم اضغطي Enter' : 'Type page number & press Enter'}
                />
                {effectiveSecondPage && <span>– {formatNum(effectiveSecondPage, numeralMode)}</span>}
                <span className="text-slate-500">/ {formatNum(totalPages, numeralMode)}</span>
                <button
                  type="submit"
                  className="px-2 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-extrabold"
                >
                  {language === 'ar' ? 'انتقال' : 'Go'}
                </button>
              </form>

              <button
                type="button"
                disabled={pageNum >= totalPages}
                onClick={() => goToPage(pageNum + stepAmount, 'next')}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 disabled:opacity-35 flex items-center gap-1 hover:bg-sky-50"
              >
                <span className="hidden sm:inline">{language === 'ar' ? 'التالي' : 'Next'}</span>
                {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>

              <button
                type="button"
                disabled={pageNum >= totalPages}
                onClick={() => goToPage(totalPages, 'next')}
                className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 disabled:opacity-35 hover:bg-sky-50"
                title={language === 'ar' ? 'الصفحة الأخيرة' : 'Last Page'}
              >
                {language === 'ar' ? <ChevronsLeft className="w-3.5 h-3.5" /> : <ChevronsRight className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Pen Stroke Thickness */}
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-[11px] text-slate-500">{language === 'ar' ? 'سمك القلم:' : 'Size:'}</span>
              <input
                type="range"
                min={2}
                max={14}
                value={penWidth}
                onChange={(e) => setPenWidth(Number(e.target.value))}
                className="w-20 accent-sky-600"
              />
            </div>

            {/* Independent Internal PDF Zoom Controls */}
            <div className="flex items-center gap-1 font-mono-num">
              <button
                type="button"
                onClick={() => setViewScale((s) => Math.max(0.4, Number((s - 0.15).toFixed(2))))}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50"
                title={language === 'ar' ? 'تصغير الكتاب فقط' : 'Zoom Out PDF'}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[46px] text-center">{formatNum(Math.round(viewScale * 100), numeralMode)}%</span>
              <button
                type="button"
                onClick={() => setViewScale((s) => Math.min(3.2, Number((s + 0.15).toFixed(2))))}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50"
                title={language === 'ar' ? 'تكبير الكتاب فقط' : 'Zoom In PDF'}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {[0.75, 1, 1.25].map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setViewScale(sc)}
                  className={`hidden md:inline-block px-2 py-1 rounded-lg border ${
                    Math.abs(viewScale - sc) < 0.05
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {formatNum(Math.round(sc * 100), numeralMode)}%
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  if (slotDimsA) {
                    setViewScale(
                      computeFitScale(
                        slotDimsA.width,
                        slotDimsA.height,
                        slotDimsB?.width ?? 0,
                        slotDimsB?.height ?? 0,
                        spreadMode
                      )
                    );
                  } else {
                    setViewScale(spreadMode === 'book' ? 0.65 : 0.9);
                  }
                }}
                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-sky-50"
              >
                {language === 'ar' ? 'ملائم' : 'Fit'}
              </button>
            </div>
          </div>
        )}
          </div>
        )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={language === 'ar'} language={language} />
      )}
    </div>
  );
};
