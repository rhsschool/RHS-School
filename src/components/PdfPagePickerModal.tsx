import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  GripVertical,
  CornerDownLeft,
  Layers,
  Loader2,
  Hash,
  LayoutGrid,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';

interface PdfPagePickerModalProps {
  visible: boolean;
  pdfDoc: pdfjsLib.PDFDocumentProxy | null;
  fileName: string;
  language: Language;
  numeralMode: NumeralMode;
  importing: boolean;
  onClose: () => void;
  onImportPages: (pageNumbers: number[], startIndexInSelection?: number) => void;
}

const ARABIC_DIGIT_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

export function parseFlexiblePageNumber(raw: string, maxPages: number, fallback: number): number {
  const normalized = raw
    .trim()
    .replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_DIGIT_MAP[ch] ?? ch)
    .replace(/[^\d]/g, '');
  if (!normalized) return fallback;
  const parsed = Number.parseInt(normalized, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(1, Math.min(Math.max(1, maxPages), parsed));
}

export const PdfPagePickerModal: React.FC<PdfPagePickerModalProps> = ({
  visible,
  pdfDoc,
  fileName,
  language,
  numeralMode,
  importing,
  onClose,
  onImportPages,
}) => {
  const isAr = language === 'ar';
  const totalPages = pdfDoc?.numPages || 1;
  const [selectedPage, setSelectedPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [rangeStart, setRangeStart] = useState('1');
  const [rangeEnd, setRangeEnd] = useState('1');
  const [showGrid, setShowGrid] = useState(true);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);
  const fetchedThumbsRef = useRef<Set<number>>(new Set());
  const panel = useFloatingPanel({
    panelId: 'pdf_page_picker_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 340,
    minHeight: 260,
    visible,
  });

  // Reset state whenever a new PDF opens
  useEffect(() => {
    if (!visible || !pdfDoc) return;
    fetchedThumbsRef.current.clear();
    setSelectedPage(1);
    setPageInput('1');
    setRangeStart('1');
    setRangeEnd(String(Math.min(pdfDoc.numPages, 5)));
    setThumbs({});
  }, [visible, pdfDoc]);

  // Render live preview of the currently selected page
  useEffect(() => {
    if (!visible || !pdfDoc) return;
    let cancelled = false;
    setPreviewLoading(true);

    const renderPreview = async () => {
      try {
        try {
          renderTaskRef.current?.cancel();
        } catch {
          // ignore
        }
        const page = await pdfDoc.getPage(selectedPage);
        if (cancelled || !previewCanvasRef.current) return;
        const viewport = page.getViewport({ scale: 0.95 });
        const canvas = previewCanvasRef.current;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const task = page.render({ canvasContext: ctx, viewport, canvas });
        renderTaskRef.current = task;
        await task.promise;
        renderTaskRef.current = null;
      } catch {
        // ignore cancel
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    };

    renderPreview();
    return () => {
      cancelled = true;
      try {
        renderTaskRef.current?.cancel();
      } catch {
        // ignore
      }
    };
  }, [visible, pdfDoc, selectedPage]);

  // Lazy-render lightweight thumbnails around current page & first pages
  useEffect(() => {
    if (!visible || !pdfDoc || !showGrid) return;
    let cancelled = false;

    const candidateSet = new Set<number>();
    for (let i = 1; i <= Math.min(totalPages, 12); i++) candidateSet.add(i);
    for (let i = Math.max(1, selectedPage - 6); i <= Math.min(totalPages, selectedPage + 6); i++) {
      candidateSet.add(i);
    }

    const runThumbs = async () => {
      for (const pNum of candidateSet) {
        if (cancelled) return;
        if (fetchedThumbsRef.current.has(pNum)) continue;
        fetchedThumbsRef.current.add(pNum);
        try {
          const page = await pdfDoc.getPage(pNum);
          if (cancelled) return;
          const vp = page.getViewport({ scale: 0.24 });
          const c = document.createElement('canvas');
          c.width = vp.width;
          c.height = vp.height;
          const ctx = c.getContext('2d');
          if (!ctx) continue;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
          if (!cancelled) {
            const url = c.toDataURL('image/jpeg', 0.72);
            setThumbs((prev) => (prev[pNum] ? prev : { ...prev, [pNum]: url }));
          }
        } catch {
          fetchedThumbsRef.current.delete(pNum);
        }
      }
    };

    runThumbs();
    return () => {
      cancelled = true;
    };
  }, [visible, pdfDoc, showGrid, selectedPage, totalPages]);

  if (!visible || !pdfDoc) return null;

  const selectPage = (num: number) => {
    const clamped = Math.max(1, Math.min(totalPages, num));
    setSelectedPage(clamped);
    setPageInput(String(clamped));
  };

  const commitPageInput = () => {
    const target = parseFlexiblePageNumber(pageInput, totalPages, selectedPage);
    selectPage(target);
  };

  const handleInsertRange = () => {
    const s = parseFlexiblePageNumber(rangeStart, totalPages, 1);
    const e = parseFlexiblePageNumber(rangeEnd, totalPages, totalPages);
    const from = Math.min(s, e);
    const to = Math.max(s, e);
    const list: number[] = [];
    for (let i = from; i <= to; i++) list.push(i);
    const offsetInRange = selectedPage >= from && selectedPage <= to ? selectedPage - from : 0;
    onImportPages(list, offsetInRange);
  };

  const handleInsertAll = () => {
    const all: number[] = [];
    for (let i = 1; i <= totalPages; i++) all.push(i);
    onImportPages(all, Math.max(0, selectedPage - 1));
  };

  return (
    <div
      ref={panel.containerRef}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      className={`fixed top-1/2 left-1/2 w-[95vw] max-w-[95vw] lg:max-w-4xl flex flex-col rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-2 border-sky-200/80 dark:border-slate-700/80 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.45)] overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[85vh]'
      }`}
    >
      {/* Header */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="flex items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-sky-50 via-white to-indigo-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <FileText className="w-5 h-5 text-sky-600 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
              {isAr ? 'تحديد والوصول السريع لصفحات الملف' : 'PDF Page Picker & Direct Jump'}
            </h3>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              {fileName} · {formatNum(totalPages, numeralMode)} {isAr ? 'صفحة' : 'pages'}
            </p>
          </div>
        </div>

        <div onPointerDown={(e) => e.stopPropagation()} className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border ${
              showGrid
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAr ? 'فهرس الصفحات' : 'Page Grid'}</span>
          </button>
          <PanelWindowControls
            collapsed={panel.collapsed}
            maximized={panel.maximized}
            isCustomized={panel.isCustomized}
            onToggleCollapse={panel.toggleCollapsed}
            onToggleMaximize={panel.toggleMaximized}
            onReset={panel.resetPanel}
            onClose={onClose}
            disabledClose={importing}
            language={language}
            compact
          />
        </div>
      </div>

      {!panel.collapsed && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Direct Jump Bar */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-sky-50/70 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs font-bold"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitPageInput();
            }}
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="flex items-center gap-1 text-sky-800 dark:text-sky-300">
              <Hash className="w-3.5 h-3.5" />
              <span>{isAr ? 'الانتقال مباشرة لصفحة:' : 'Go to page:'}</span>
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={commitPageInput}
              placeholder={`1-${totalPages}`}
              className="w-16 px-2 py-1 rounded-xl border-2 border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-900 text-center font-mono-num focus:outline-none focus:border-sky-500"
            />
            <span className="text-slate-500 dark:text-slate-400 font-mono-num">
              / {formatNum(totalPages, numeralMode)}
            </span>
            <button
              type="submit"
              className="px-3 py-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold shadow-xs"
            >
              {isAr ? 'انتقال' : 'Go'}
            </button>
          </form>

          {/* Navigation Arrows */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={selectedPage <= 1}
              onClick={() => selectPage(1)}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-35"
              title={isAr ? 'الصفحة الأولى' : 'First Page'}
            >
              {isAr ? <ChevronsRight className="w-3.5 h-3.5" /> : <ChevronsLeft className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              disabled={selectedPage <= 1}
              onClick={() => selectPage(selectedPage - 1)}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-35"
              title={isAr ? 'السابق' : 'Previous'}
            >
              {isAr ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>
            <span className="px-2 font-mono-num text-sky-700 dark:text-sky-300">
              {formatNum(selectedPage, numeralMode)}
            </span>
            <button
              type="button"
              disabled={selectedPage >= totalPages}
              onClick={() => selectPage(selectedPage + 1)}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-35"
              title={isAr ? 'التالي' : 'Next'}
            >
              {isAr ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              disabled={selectedPage >= totalPages}
              onClick={() => selectPage(totalPages)}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-35"
              title={isAr ? 'الصفحة الأخيرة' : 'Last Page'}
            >
              {isAr ? <ChevronsLeft className="w-3.5 h-3.5" /> : <ChevronsRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Body: Live Page Preview + Page Index Grid */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Preview Canvas Stage */}
          <div
            className={`${
              showGrid ? 'md:col-span-7' : 'md:col-span-12'
            } relative overflow-auto bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4`}
          >
            {previewLoading && (
              <div className="absolute top-3 end-3 z-10 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-bold flex items-center gap-1.5">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>{isAr ? 'جاري المعاينة...' : 'Rendering...'}</span>
              </div>
            )}
            <div className="relative bg-white rounded-xl shadow-lg border border-slate-300/80 overflow-hidden max-w-full">
              <canvas ref={previewCanvasRef} className="block max-w-full max-h-[46dvh] w-auto h-auto" />
              <div className="absolute bottom-2 end-2 px-2 py-0.5 rounded-md bg-slate-900/75 text-white text-[11px] font-bold font-mono-num">
                {isAr ? `صفحة ${formatNum(selectedPage, numeralMode)}` : `Page ${formatNum(selectedPage, numeralMode)}`}
              </div>
            </div>
          </div>

          {/* Clickable Page Grid */}
          {showGrid && (
            <div className="md:col-span-5 border-t md:border-t-0 md:border-s border-slate-200 dark:border-slate-800 overflow-y-auto p-3 bg-white/70 dark:bg-slate-900/60 max-h-[28dvh] md:max-h-none">
              <div className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 mb-2">
                {isAr ? 'اضغطي على أي صفحة للانتقال الفوري إليها:' : 'Click any page to preview & select:'}
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-3 gap-2">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => {
                  const active = pNum === selectedPage;
                  const thumbUrl = thumbs[pNum];
                  return (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => selectPage(pNum)}
                      onDoubleClick={() => onImportPages([pNum], 0)}
                      className={`group rounded-xl p-1.5 border text-center transition-all flex flex-col items-center gap-1 ${
                        active
                          ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 ring-2 ring-sky-400/60 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                      }`}
                    >
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={`Page ${pNum}`}
                          className="w-full h-16 object-contain rounded-lg bg-white border border-slate-200/70"
                        />
                      ) : (
                        <div className="w-full h-16 rounded-lg bg-slate-200/70 dark:bg-slate-700/60 flex items-center justify-center text-xs font-extrabold text-slate-500 dark:text-slate-300 font-mono-num">
                          {formatNum(pNum, numeralMode)}
                        </div>
                      )}
                      <span
                        className={`text-[11px] font-extrabold font-mono-num ${
                          active ? 'text-sky-700 dark:text-sky-300' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {formatNum(pNum, numeralMode)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Insertion Actions */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 bg-slate-100/95 dark:bg-slate-800/95 border-t border-slate-200 dark:border-slate-700 text-xs font-bold"
        >
          {/* Insert Specific Single Page */}
          <button
            type="button"
            disabled={importing}
            onClick={() => onImportPages([selectedPage], 0)}
            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold flex items-center gap-1.5 shadow-md disabled:opacity-50"
          >
            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CornerDownLeft className="w-4 h-4" />}
            <span>
              {isAr
                ? `إدراج صفحة ${formatNum(selectedPage, numeralMode)} للسبورة`
                : `Insert Page ${formatNum(selectedPage, numeralMode)}`}
            </span>
          </button>

          {/* Insert Page Range */}
          <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-2xl border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] text-slate-500">{isAr ? 'من:' : 'From:'}</span>
            <input
              type="text"
              inputMode="numeric"
              value={rangeStart}
              onChange={(e) => setRangeStart(e.target.value)}
              className="w-11 px-1 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num text-xs"
            />
            <span className="text-[11px] text-slate-500">{isAr ? 'إلى:' : 'To:'}</span>
            <input
              type="text"
              inputMode="numeric"
              value={rangeEnd}
              onChange={(e) => setRangeEnd(e.target.value)}
              className="w-11 px-1 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num text-xs"
            />
            <button
              type="button"
              disabled={importing}
              onClick={handleInsertRange}
              className="px-2.5 py-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-extrabold disabled:opacity-50"
            >
              {isAr ? 'إدراج النطاق' : 'Insert Range'}
            </button>
          </div>

          {/* Insert All & Land on Selected Page */}
          <button
            type="button"
            disabled={importing}
            onClick={handleInsertAll}
            className="px-3.5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Layers className="w-4 h-4" />
            <span>
              {isAr
                ? `إدراج الكل (${formatNum(totalPages, numeralMode)}) والبدء من ص ${formatNum(selectedPage, numeralMode)}`
                : `Import All (${formatNum(totalPages, numeralMode)}) & Open P.${formatNum(selectedPage, numeralMode)}`}
            </span>
          </button>
        </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
