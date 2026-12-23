import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Compass,
  GripVertical,
  Ruler,
  Triangle,
  Calculator,
  Box,
  Grid,
  ArrowRightLeft,
  Clock,
  PieChart,
  CornerDownLeft,
  Check,
  Wand2,
  Shapes,
  Shuffle,
  Pin,
  PinOff,
  Eye,
  EyeOff,
  Layers,
} from 'lucide-react';
import {
  BackgroundLayout,
  GeometryToolState,
  ManipulativeElement,
  ShapeKind,
  ToolType,
} from '../types/whiteboard';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import { createManipulativeElement } from './MathManipulativesPanel';
import {
  createArithmeticCard,
  createClockCard,
  createFactFamilyCard,
  createFractionCard,
  createMultiplicationChartCard,
  createPlaceValueCard,
} from '../utils/subjectStamps';

export type SubjectFolderTab = 'math';

interface SubjectFoldersModalProps {
  visible: boolean;
  initialTab: SubjectFolderTab;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
  onToggleNumeralMode: () => void;
  // Current Board & Tools State
  currentLayout: BackgroundLayout;
  elementsCount: number;
  getSpawnOrigin?: () => { x: number; y: number };
  rulerState: GeometryToolState;
  protractorState: GeometryToolState;
  compassState: GeometryToolState;
  setSquareState: GeometryToolState;
  showCalculator: boolean;
  activeTool: ToolType;
  activeShape: ShapeKind;
  shapeFilled: boolean;
  autoShapeEnabled: boolean;
  fontFamily: string;
  // Actions
  onToggleRuler: () => void;
  onToggleProtractor: () => void;
  onToggleCompass: () => void;
  onToggleSetSquare: () => void;
  onToggleCalculator: () => void;
  onOpenManipulativesPanel: () => void;
  onAddManipulative: (el: ManipulativeElement) => void;
  onAddManipulativesBatch?: (els: ManipulativeElement[]) => void;
  onChangeLayout: (layout: BackgroundLayout) => void;
  onSelectShape: (shape: ShapeKind) => void;
  onSetShapeFilled: (filled: boolean) => void;
  onToggleAutoShape: () => void;
  onSetTool: (tool: ToolType) => void;
  onSetFontFamily: (font: string) => void;
  onInsertText: (txt: string) => void;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
}



const MATH_SYMBOLS = [
  '+', '−', '×', '÷', '=', '≠', '≈', '<', '>', '≤', '≥', '±',
  '²', '³', '√', '∛', '°', '∠', '△', '□', '○', '▭', '◇',
  '⊥', '∥', '≅', '∼', '∈', '∉', '∪', '∩', '∅', '∑', 'π', '%', '∞',
  '½', '⅓', '⅔', '¼', '¾', '⅕', '⅖', '⅛', '(', ')', '[', ']', '{', '}',
  '،', '.', '٫', ':', '٪', 'ج.م', '$', '£', '€',
];

const MATH_SHAPES: Array<{ id: ShapeKind; ar: string; en: string; symbol: string }> = [
  { id: 'line', ar: 'مستقيم', en: 'Line', symbol: '╱' },
  { id: 'dottedLine', ar: 'منقط', en: 'Dotted', symbol: '⋯' },
  { id: 'parallelLines', ar: 'متوازيان', en: 'Parallel', symbol: '═' },
  { id: 'arrow', ar: 'سهم', en: 'Arrow', symbol: '→' },
  { id: 'dottedArrow', ar: 'سهم منقط', en: 'Dot Arrow', symbol: '⇢' },
  { id: 'doubleArrow', ar: 'سهم مزدوج', en: 'Double', symbol: '↔' },
  { id: 'square', ar: 'مربع', en: 'Square', symbol: '□' },
  { id: 'rectangle', ar: 'مستطيل', en: 'Rect', symbol: '▭' },
  { id: 'circle', ar: 'دائرة', en: 'Circle', symbol: '○' },
  { id: 'ellipse', ar: 'بيضاوي', en: 'Ellipse', symbol: '⬭' },
  { id: 'triangle', ar: 'مثلث', en: 'Triangle', symbol: '△' },
  { id: 'rhombus', ar: 'معين', en: 'Rhombus', symbol: '◇' },
  { id: 'pentagon', ar: 'خماسي', en: 'Pentagon', symbol: '⬠' },
  { id: 'hexagon', ar: 'سداسي', en: 'Hexagon', symbol: '⬡' },
  { id: 'star', ar: 'نجمة', en: 'Star', symbol: '★' },
  { id: 'cube3d', ar: 'مكعب 3D', en: '3D Cube', symbol: '🧊' },
  { id: 'pyramid3d', ar: 'هرم 3D', en: '3D Pyramid', symbol: '🔺' },
];

export const SubjectFoldersModal: React.FC<SubjectFoldersModalProps> = ({
  visible,
  initialTab,
  onClose,
  language,
  numeralMode,
  onToggleNumeralMode,
  currentLayout,
  elementsCount,
  getSpawnOrigin,
  rulerState,
  protractorState,
  compassState,
  setSquareState,
  showCalculator,
  activeTool,
  activeShape,
  shapeFilled,
  autoShapeEnabled,
  fontFamily,
  onToggleRuler,
  onToggleProtractor,
  onToggleCompass,
  onToggleSetSquare,
  onToggleCalculator,
  onOpenManipulativesPanel,
  onAddManipulative,
  onAddManipulativesBatch,
  onChangeLayout,
  onSelectShape,
  onSetShapeFilled,
  onToggleAutoShape,
  onSetTool,
  onSetFontFamily,
  onInsertText,
  onInsertImage,
}) => {
  const [tab, setTab] = useState<SubjectFolderTab>(initialTab);
  const [keepOpen, setKeepOpen] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Math generator states
  const [fracNum, setFracNum] = useState(1);
  const [fracDen, setFracDen] = useState(4);
  const [fracShape, setFracShape] = useState<'both' | 'pie' | 'bar'>('both');
  const [fracHideLabel, setFracHideLabel] = useState(false);

  const [clockHour, setClockHour] = useState(3);
  const [clockMin, setClockMin] = useState(30);
  const [clockAmPm, setClockAmPm] = useState<'AM' | 'PM' | 'none'>('none');
  const [clockHideDigital, setClockHideDigital] = useState(false);
  const [clockHideHands, setClockHideHands] = useState(false);

  const [arithOp, setArithOp] = useState<'+' | '-' | '×' | '÷'>('+');
  const [arithA, setArithA] = useState(24);
  const [arithB, setArithB] = useState(13);
  const [arithShowAnswer, setArithShowAnswer] = useState(false);
  const [arithLayout, setArithLayout] = useState<'vertical' | 'horizontal'>('vertical');

  const [placeValNum, setPlaceValNum] = useState(4527);
  const [placeValBlank, setPlaceValBlank] = useState(false);
  const [base10BuildNum, setBase10BuildNum] = useState(124);

  const [ffMode, setFfMode] = useState<'addSub' | 'mulDiv'>('addSub');
  const [ffA, setFfA] = useState(5);
  const [ffB, setFfB] = useState(3);
  const [ffBlankTop, setFfBlankTop] = useState(false);

  const panel = useFloatingPanel({
    panelId: 'subject_folders_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: language === 'ar',
    minWidth: 360,
    minHeight: 300,
    maxWidthCap: 1280,
    visible,
  });

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab, visible]);

  if (!visible) return null;

  const isAr = language === 'ar';

  const notifyAdded = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => {
      setFeedbackMsg((cur) => (cur === msg ? null : cur));
    }, 1800);
  };

  const maybeClose = () => {
    if (!keepOpen) onClose();
  };

  const stamp = (out: { dataUrl: string; width: number; height: number; label: string }) => {
    onInsertImage(out.dataUrl, out.width, out.height, out.label);
    soundEngine.playCheck();
    notifyAdded(isAr ? `✓ أُضيف: ${out.label}` : `✓ Added: ${out.label}`);
    maybeClose();
  };

  const spawnManipulative = (kind: ManipulativeElement['kind']) => {
    soundEngine.playClick();
    onAddManipulative(createManipulativeElement(kind, elementsCount, getSpawnOrigin?.()));
    notifyAdded(isAr ? '✓ أُضيف المجسم للسبورة' : '✓ Manipulative added');
    maybeClose();
  };

  const spawnNumberWithBase10 = () => {
    const val = Math.max(1, Math.min(599, Math.trunc(base10BuildNum) || 1));
    const h = Math.floor(val / 100);
    const t = Math.floor((val % 100) / 10);
    const u = val % 10;
    const origin = getSpawnOrigin?.();
    const cx = (origin?.x ?? 460) - 180;
    const cy = (origin?.y ?? 300) - 90;
    const batch: ManipulativeElement[] = [];
    const ts = Date.now();
    for (let i = 0; i < h; i++) {
      batch.push({
        id: `m-${ts}-f-${i}`,
        type: 'manipulative',
        kind: 'base10-flat',
        x: cx + i * 162,
        y: cy,
        width: 150,
        height: 150,
        opacity: 1,
      });
    }
    const rodStartX = cx + h * 164 + (h > 0 ? 14 : 0);
    for (let i = 0; i < t; i++) {
      batch.push({
        id: `m-${ts}-r-${i}`,
        type: 'manipulative',
        kind: 'base10-rod',
        x: rodStartX + i * 34,
        y: cy,
        width: 28,
        height: 150,
        opacity: 1,
      });
    }
    const unitStartX = rodStartX + t * 34 + (t > 0 ? 14 : 0);
    for (let i = 0; i < u; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      batch.push({
        id: `m-${ts}-u-${i}`,
        type: 'manipulative',
        kind: 'base10-unit',
        x: unitStartX + col * 34,
        y: cy + row * 34,
        width: 28,
        height: 28,
        opacity: 1,
      });
    }
    soundEngine.playCheck();
    if (onAddManipulativesBatch) {
      onAddManipulativesBatch(batch);
    } else {
      batch.forEach((el) => onAddManipulative(el));
    }
    notifyAdded(isAr ? `✓ تم تكوين العدد ${formatNum(val, numeralMode)}` : `✓ Built ${val}`);
    maybeClose();
  };

  const randomizeArithmetic = () => {
    soundEngine.playClick();
    if (arithOp === '+') {
      setArithA(10 + Math.floor(Math.random() * 80));
      setArithB(5 + Math.floor(Math.random() * 50));
    } else if (arithOp === '-') {
      const b = 5 + Math.floor(Math.random() * 40);
      setArithB(b);
      setArithA(b + 5 + Math.floor(Math.random() * 50));
    } else if (arithOp === '×') {
      setArithA(2 + Math.floor(Math.random() * 11));
      setArithB(2 + Math.floor(Math.random() * 11));
    } else {
      const b = 2 + Math.floor(Math.random() * 9);
      const q = 2 + Math.floor(Math.random() * 12);
      setArithB(b);
      setArithA(b * q);
    }
  };



  const arithPreviewB = arithOp === '÷' ? (arithB === 0 ? 1 : Math.abs(arithB)) : arithB;
  const arithAnswerPreview = (() => {
    if (arithOp === '+') return formatNum(arithA + arithPreviewB, numeralMode);
    if (arithOp === '-') return formatNum(arithA - arithPreviewB, numeralMode);
    if (arithOp === '×') return formatNum(arithA * arithPreviewB, numeralMode);
    const q = Math.trunc(arithA / arithPreviewB);
    const rem = Math.abs(arithA % arithPreviewB);
    return rem === 0
      ? formatNum(q, numeralMode)
      : isAr
      ? `${formatNum(q, numeralMode)} والباقي ${formatNum(rem, numeralMode)}`
      : `${formatNum(q, numeralMode)} R${formatNum(rem, numeralMode)}`;
  })();

  const placeDigits = String(Math.max(0, Math.min(99999, Math.trunc(Math.abs(placeValNum)) || 0)));

  const modalNode = (
    <div
      ref={panel.containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[95vw] max-w-[95vw] lg:max-w-5xl flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'h-[85vh] max-h-[85vh]'
      }`}
    >
      {/* Top Subject Folder Switcher (Draggable Header) */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-slate-100/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 shrink-0 cursor-grab active:cursor-grabbing select-none touch-none"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <button
            type="button"
            onClick={() => setTab('math')}
            className="px-3 sm:px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
          >
            <Compass className="w-4 h-4" />
            <span>{isAr ? 'ملف الرياضيات والماث' : 'Math Folder'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {feedbackMsg && (
            <span className="px-2.5 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-extrabold">
              {feedbackMsg}
            </span>
          )}
          <button
            type="button"
            onClick={() => setKeepOpen((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 border transition-colors ${
              keepOpen
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
            title={
              isAr
                ? 'عند التفعيل يمكنك إضافة عدة أدوات متتالية دون إغلاق الملف'
                : 'Keep folder open while adding multiple items'
            }
          >
            {keepOpen ? <Pin className="w-3.5 h-3.5" /> : <PinOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {keepOpen
                ? isAr
                  ? 'إبقاء مفتوحاً'
                  : 'Keep Open'
                : isAr
                ? 'إغلاق بعد الإدراج'
                : 'Auto-Close'}
            </span>
          </button>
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

      {/* Scrollable Folder Workspace */}
      {!panel.collapsed && (
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50/70 dark:bg-slate-950">
          {/* ================= 1. MATH & GEOMETRY FOLDER ================= */}
          {tab === 'math' && (
            <>
              {/* 1. Interactive Geometry Instruments */}
              <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                    {isAr ? '١. الحقيبة الهندسية التفاعلية (تُفتح مباشرة على السبورة)' : '1. Interactive Geometry Instruments'}
                  </h3>
                  <button
                    type="button"
                    onClick={onToggleNumeralMode}
                    className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 text-xs font-extrabold font-mono-num"
                  >
                    {numeralMode === 'western'
                      ? isAr
                        ? 'الأرقام: 0123 (اضغط للتحويل إلى ١٢٣)'
                        : 'Numerals: 0123'
                      : isAr
                      ? 'الأرقام: ١٢٣ (اضغط للتحويل إلى 0123)'
                      : 'Numerals: ١٢٣'}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleRuler();
                      notifyAdded(rulerState.visible ? (isAr ? 'تم إخفاء المسطرة' : 'Ruler hidden') : (isAr ? '✓ تم فتح المسطرة' : '✓ Ruler opened'));
                      maybeClose();
                    }}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                      rulerState.visible
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <Ruler className="w-5 h-5" />
                    <span>{isAr ? 'المسطرة الذكية' : 'Smart Ruler'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleProtractor();
                      notifyAdded(protractorState.visible ? (isAr ? 'تم إخفاء المنقلة' : 'Protractor hidden') : (isAr ? '✓ تم فتح المنقلة' : '✓ Protractor opened'));
                      maybeClose();
                    }}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                      protractorState.visible
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <span className="text-lg leading-none">📐</span>
                    <span>{isAr ? 'منقلة الزوايا 180°/360°' : 'Protractor'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleCompass();
                      notifyAdded(compassState.visible ? (isAr ? 'تم إخفاء الفرجار' : 'Compass hidden') : (isAr ? '✓ تم فتح الفرجار' : '✓ Compass opened'));
                      maybeClose();
                    }}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                      compassState.visible
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <Compass className="w-5 h-5" />
                    <span>{isAr ? 'الفرجار (البرجل)' : 'Compass'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleSetSquare();
                      notifyAdded(setSquareState.visible ? (isAr ? 'تم إخفاء المثلث' : 'Set Square hidden') : (isAr ? '✓ تم فتح المثلث القائم' : '✓ Set Square opened'));
                      maybeClose();
                    }}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                      setSquareState.visible
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <Triangle className="w-5 h-5" />
                    <span>{isAr ? 'مثلث قائم الزاوية' : 'Set Square'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleCalculator();
                      notifyAdded(showCalculator ? (isAr ? 'تم إخفاء الحاسبة' : 'Calculator hidden') : (isAr ? '✓ تم فتح الآلة الحاسبة' : '✓ Calculator opened'));
                      maybeClose();
                    }}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                      showCalculator
                        ? 'bg-sky-600 text-white border-sky-700 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                    }`}
                  >
                    <Calculator className="w-5 h-5" />
                    <span>{isAr ? 'آلة حاسبة علمية' : 'Scientific Calculator'}</span>
                  </button>
                </div>
              </section>

              {/* 2. K-6 Math Manipulatives + Auto Base-10 Number Builder */}
              <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-sky-700 dark:text-sky-400">
                    {isAr ? '٢. مجسمات الرياضيات البصرية التفاعلية (تُضاف وتُحرَّك على السبورة)' : '2. Interactive Math Manipulatives'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenManipulativesPanel();
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>{isAr ? 'فتح لوحة عدّاد الأساس ١٠' : 'Open Base-10 Counter'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => spawnManipulative('base10-unit')}
                    className="p-3 rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20 hover:border-amber-400 flex flex-col items-center gap-1.5"
                  >
                    <div className="w-5 h-5 rounded bg-amber-400 border-2 border-amber-600" />
                    <span>{isAr ? 'آحاد (١)' : 'Unit (1)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => spawnManipulative('base10-rod')}
                    className="p-3 rounded-2xl border border-sky-200 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/20 hover:border-sky-400 flex flex-col items-center gap-1.5"
                  >
                    <div className="w-2.5 h-6 rounded bg-sky-400 border-2 border-sky-600" />
                    <span>{isAr ? 'عشرات (١٠)' : 'Rod (10)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => spawnManipulative('base10-flat')}
                    className="p-3 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 hover:border-emerald-400 flex flex-col items-center gap-1.5"
                  >
                    <div className="w-6 h-6 rounded bg-emerald-400 border-2 border-emerald-600" />
                    <span>{isAr ? 'مئات (١٠٠)' : 'Flat (100)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => spawnManipulative('ten-frame')}
                    className="p-3 rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20 hover:border-rose-400 flex flex-col items-center gap-1.5"
                  >
                    <Grid className="w-5 h-5 text-rose-600" />
                    <span>{isAr ? 'الإطار العشري' : 'Ten Frame'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => spawnManipulative('number-line')}
                    className="p-3 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20 hover:border-indigo-400 flex flex-col items-center gap-1.5"
                  >
                    <ArrowRightLeft className="w-5 h-5 text-indigo-600" />
                    <span>{isAr ? 'خط الأعداد' : 'Number Line'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => spawnManipulative('abacus')}
                    className="p-3 rounded-2xl border border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20 hover:border-orange-400 flex flex-col items-center gap-1.5"
                  >
                    <Calculator className="w-5 h-5 text-orange-600" />
                    <span>{isAr ? 'عدّاد السوروبان' : 'Soroban Abacus'}</span>
                  </button>
                </div>

                {/* Quick Base-10 Number Builder */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-300">
                    {isAr ? 'تكوين عدد فوري بالمكعبات (١ - ٥٩٩):' : 'Build Number with Base-10 Blocks (1-599):'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={599}
                    value={base10BuildNum}
                    onChange={(e) => setBase10BuildNum(Math.max(1, Math.min(599, Number(e.target.value) || 1)))}
                    className="w-24 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center"
                  />
                  <button
                    type="button"
                    onClick={spawnNumberWithBase10}
                    className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold flex items-center gap-1.5"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إنزال المكعبات للسبورة' : 'Build Blocks'}</span>
                  </button>
                </div>
              </section>

              {/* 3. Math Grids, Coordinate Planes, Shapes & 3D Solids */}
              <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-indigo-700 dark:text-indigo-400">
                    {isAr ? '٣. الشبكات البيانية وجميع الأشكال والمجسمات الهندسية' : '3. Math Grids, Shapes & 3D Solids'}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleAutoShape}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 border ${
                        autoShapeEnabled
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تعرف تلقائي للأشكال' : 'Auto-Shape'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetShapeFilled(!shapeFilled)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                        shapeFilled
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {shapeFilled ? (isAr ? 'الشكل: مصمت' : 'Filled') : isAr ? 'الشكل: مفرغ' : 'Outlined'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSetFontFamily('IBM Plex Mono, monospace');
                        onSetTool('text');
                        onClose();
                      }}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                        fontFamily.includes('IBM Plex Mono')
                          ? 'bg-indigo-600 text-white border-indigo-700'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isAr ? 'خط المعادلات Math' : 'Math Font'}
                    </button>
                  </div>
                </div>

                {/* Math Layouts */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
                  {(
                    [
                      { id: 'grid', ar: 'شبكة مربعات', en: 'Square Grid' },
                      { id: 'coordinate', ar: 'مستوى إحداثي X/Y', en: 'Coordinate Plane' },
                      { id: 'dotted', ar: 'شبكة منقطة', en: 'Dotted Grid' },
                      { id: 'isometric', ar: 'شبكة أيزومترية 3D', en: 'Isometric 3D' },
                    ] as Array<{ id: BackgroundLayout; ar: string; en: string }>
                  ).map((lay) => (
                    <button
                      key={lay.id}
                      type="button"
                      onClick={() => {
                        onChangeLayout(lay.id);
                        soundEngine.playClick();
                        notifyAdded(isAr ? `✓ تخطيط: ${lay.ar}` : `✓ Layout: ${lay.en}`);
                      }}
                      className={`px-3 py-2 rounded-xl border flex items-center justify-center gap-1.5 ${
                        currentLayout === lay.id
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                      }`}
                    >
                      {currentLayout === lay.id && <Check className="w-3.5 h-3.5" />}
                      <span>{isAr ? lay.ar : lay.en}</span>
                    </button>
                  ))}
                </div>

                {/* All 17 Math Shapes & Lines */}
                <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-9 gap-1.5 text-[11px] font-bold">
                  {MATH_SHAPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onSelectShape(s.id);
                        onClose();
                      }}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-0.5 transition-all ${
                        activeTool === 'shape' && activeShape === s.id
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                      }`}
                    >
                      <span className="text-sm">{s.symbol}</span>
                      <span className="truncate w-full text-center">{isAr ? s.ar : s.en}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* 4. Math Card Generators: Fractions, Clock, Arithmetic */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Visual Fraction Generator */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-extrabold text-sm text-sky-700 dark:text-sky-400">
                      <PieChart className="w-4 h-4" />
                      <span>{isAr ? 'بطاقة الكسور التفاعلية' : 'Interactive Fraction Pie'}</span>
                    </div>
                    <span className="text-xs font-mono-num font-black text-sky-600">
                      {formatNum(fracNum, numeralMode)} / {formatNum(fracDen, numeralMode)}
                    </span>
                  </div>

                  {/* Clickable Live SVG Fraction Pie */}
                  <div className="flex items-center justify-center gap-3 py-1">
                    <svg width={92} height={92} viewBox="0 0 100 100" className="cursor-pointer shrink-0">
                      {Array.from({ length: fracDen }).map((_, idx) => {
                        if (fracDen === 1) {
                          return (
                            <circle
                              key={idx}
                              cx={50}
                              cy={50}
                              r={44}
                              fill={fracNum >= 1 ? '#0EA5E9' : '#E2E8F0'}
                              stroke="#0369A1"
                              strokeWidth={2}
                              onClick={() => {
                                soundEngine.playClick();
                                setFracNum(fracNum >= 1 ? 0 : 1);
                              }}
                            />
                          );
                        }
                        const a0 = -Math.PI / 2 + (idx * 2 * Math.PI) / fracDen;
                        const a1 = -Math.PI / 2 + ((idx + 1) * 2 * Math.PI) / fracDen;
                        const x1 = 50 + 44 * Math.cos(a0);
                        const y1 = 50 + 44 * Math.sin(a0);
                        const x2 = 50 + 44 * Math.cos(a1);
                        const y2 = 50 + 44 * Math.sin(a1);
                        const largeArc = a1 - a0 > Math.PI ? 1 : 0;
                        const filled = idx < fracNum;
                        return (
                          <path
                            key={idx}
                            d={`M 50 50 L ${x1} ${y1} A 44 44 0 ${largeArc} 1 ${x2} ${y2} Z`}
                            fill={filled ? '#0EA5E9' : '#F1F5F9'}
                            stroke="#0369A1"
                            strokeWidth={1.8}
                            onClick={() => {
                              soundEngine.playClick();
                              setFracNum(filled && idx === fracNum - 1 ? idx : idx + 1);
                            }}
                          />
                        );
                      })}
                    </svg>
                    {/* Quick Fraction Presets */}
                    <div className="grid grid-cols-3 gap-1 text-[10px] font-bold font-mono-num">
                      {[
                        [1, 2],
                        [1, 3],
                        [1, 4],
                        [2, 3],
                        [3, 4],
                        [3, 5],
                      ].map(([n, d]) => (
                        <button
                          key={`${n}/${d}`}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setFracDen(d);
                            setFracNum(n);
                          }}
                          className={`px-2 py-1 rounded-lg border ${
                            fracNum === n && fracDen === d
                              ? 'bg-sky-600 text-white border-sky-700'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {formatNum(n, numeralMode)}/{formatNum(d, numeralMode)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold">
                    <label className="flex-1">
                      {isAr ? 'البسط:' : 'Num:'}
                      <input
                        type="number"
                        min={0}
                        max={fracDen}
                        value={fracNum}
                        onChange={(e) => setFracNum(Math.max(0, Math.min(fracDen, Number(e.target.value) || 0)))}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                      />
                    </label>
                    <label className="flex-1">
                      {isAr ? 'المقام:' : 'Den:'}
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={fracDen}
                        onChange={(e) => {
                          const d = Math.max(1, Math.min(12, Number(e.target.value) || 1));
                          setFracDen(d);
                          if (fracNum > d) setFracNum(d);
                        }}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-bold">
                    <div className="flex items-center gap-1">
                      {(['both', 'pie', 'bar'] as const).map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => setFracShape(sh)}
                          className={`px-2 py-1 rounded-lg border ${
                            fracShape === sh
                              ? 'bg-sky-600 text-white border-sky-700'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {sh === 'both' ? (isAr ? 'كلاهما' : 'Both') : sh === 'pie' ? (isAr ? 'دائرة' : 'Pie') : isAr ? 'شريط' : 'Bar'}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setFracHideLabel((v) => !v)}
                      className={`px-2 py-1 rounded-lg border flex items-center gap-1 ${
                        fracHideLabel
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {fracHideLabel ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{isAr ? 'اختبار (?)' : 'Quiz (?)'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      stamp(
                        createFractionCard(fracNum, fracDen, numeralMode, language, {
                          shape: fracShape,
                          hideLabel: fracHideLabel,
                        })
                      )
                    }
                    className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? `إدراج الكسر (${formatNum(fracNum, numeralMode)}/${formatNum(fracDen, numeralMode)})`
                        : 'Insert Fraction Card'}
                    </span>
                  </button>
                </div>

                {/* Analog Clock Generator */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-extrabold text-sm text-indigo-700 dark:text-indigo-400">
                      <Clock className="w-4 h-4" />
                      <span>{isAr ? 'ساعة تعليم الوقت' : 'Teaching Clock Stamp'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setClockHour(1 + Math.floor(Math.random() * 12));
                        setClockMin([0, 5, 10, 15, 20, 30, 45][Math.floor(Math.random() * 7)]);
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100"
                      title={isAr ? 'وقت عشوائي' : 'Random Time'}
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Live Analog Clock Preview (Clickable Hours 1..12!) */}
                  <div className="flex items-center justify-center gap-3">
                    <svg width={96} height={96} viewBox="0 0 100 100" className="shrink-0">
                      <circle cx={50} cy={50} r={44} fill="#F8FAFC" stroke="#4F46E5" strokeWidth={3} />
                      {Array.from({ length: 12 }).map((_, i) => {
                        const hr = i === 0 ? 12 : i;
                        const a = ((i * 30 - 90) * Math.PI) / 180;
                        const hx = 50 + 34 * Math.cos(a);
                        const hy = 50 + 34 * Math.sin(a);
                        const active = clockHour === hr;
                        return (
                          <g
                            key={hr}
                            onClick={() => {
                              soundEngine.playClick();
                              setClockHour(hr);
                            }}
                            className="cursor-pointer"
                          >
                            <circle cx={hx} cy={hy} r={7} fill={active ? '#4F46E5' : 'transparent'} />
                            <text
                              x={hx}
                              y={hy + 2.8}
                              textAnchor="middle"
                              className={`text-[8px] font-bold font-mono-num ${
                                active ? 'fill-white' : 'fill-slate-600'
                              }`}
                            >
                              {hr}
                            </text>
                          </g>
                        );
                      })}
                      {!clockHideHands && (
                        <>
                          {(() => {
                            const ha = ((((clockHour % 12) + clockMin / 60) * 30 - 90) * Math.PI) / 180;
                            return (
                              <line
                                x1={50}
                                y1={50}
                                x2={50 + 21 * Math.cos(ha)}
                                y2={50 + 21 * Math.sin(ha)}
                                stroke="#DC2626"
                                strokeWidth={3.8}
                                strokeLinecap="round"
                              />
                            );
                          })()}
                          {(() => {
                            const ma = ((clockMin * 6 - 90) * Math.PI) / 180;
                            return (
                              <line
                                x1={50}
                                y1={50}
                                x2={50 + 30 * Math.cos(ma)}
                                y2={50 + 30 * Math.sin(ma)}
                                stroke="#0284C7"
                                strokeWidth={2.4}
                                strokeLinecap="round"
                              />
                            );
                          })()}
                        </>
                      )}
                      <circle cx={50} cy={50} r={3.5} fill="#0F172A" />
                    </svg>
                    <div className="grid grid-cols-2 gap-1 text-[11px] font-bold font-mono-num">
                      {[0, 15, 30, 45].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setClockMin(m);
                          }}
                          className={`px-2 py-1 rounded-lg border ${
                            clockMin === m
                              ? 'bg-indigo-600 text-white border-indigo-700'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          :{formatNum(String(m).padStart(2, '0'), numeralMode)}
                        </button>
                      ))}
                      {(['none', 'AM', 'PM'] as const).map((ap) => (
                        <button
                          key={ap}
                          type="button"
                          onClick={() => setClockAmPm(ap)}
                          className={`px-1.5 py-0.5 rounded-lg border text-[10px] ${
                            clockAmPm === ap
                              ? 'bg-sky-600 text-white border-sky-700'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {ap === 'none' ? '—' : isAr ? (ap === 'AM' ? 'ص' : 'م') : ap}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold">
                    <label className="flex-1">
                      {isAr ? 'الساعة:' : 'Hour:'}
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={clockHour}
                        onChange={(e) => setClockHour(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                      />
                    </label>
                    <label className="flex-1">
                      {isAr ? 'الدقائق:' : 'Min:'}
                      <input
                        type="number"
                        min={0}
                        max={59}
                        step={5}
                        value={clockMin}
                        onChange={(e) => setClockMin(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setClockHideDigital((v) => !v);
                        if (!clockHideDigital) setClockHideHands(false);
                      }}
                      className={`flex-1 py-1 rounded-lg border ${
                        clockHideDigital
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isAr ? 'إخفاء الرقمي' : 'Hide Digital'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setClockHideHands((v) => !v);
                        if (!clockHideHands) setClockHideDigital(false);
                      }}
                      className={`flex-1 py-1 rounded-lg border ${
                        clockHideHands
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isAr ? 'إخفاء العقارب' : 'Blank Face'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      stamp(
                        createClockCard(clockHour, clockMin, numeralMode, language, {
                          ampm: clockAmPm,
                          hideDigital: clockHideDigital,
                          hideHands: clockHideHands,
                        })
                      )
                    }
                    className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إدراج الساعة على السبورة' : 'Insert Analog Clock'}</span>
                  </button>
                </div>

                {/* Vertical/Horizontal Arithmetic & Multiplication Table */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-emerald-700 dark:text-emerald-400">
                      {isAr ? 'بطاقة مسألة حسابية وجدول الضرب' : 'Arithmetic Card & × Table'}
                    </span>
                    <button
                      type="button"
                      onClick={randomizeArithmetic}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100"
                      title={isAr ? 'أرقام عشوائية' : 'Random Problem'}
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-bold" dir="ltr">
                    <input
                      type="number"
                      value={arithA}
                      onChange={(e) => setArithA(Number(e.target.value) || 0)}
                      className="w-16 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center"
                    />
                    <select
                      value={arithOp}
                      onChange={(e) => {
                        const nextOp = e.target.value as '+' | '-' | '×' | '÷';
                        setArithOp(nextOp);
                        if (nextOp === '÷' && arithB === 0) setArithB(2);
                      }}
                      className="px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num font-black"
                    >
                      <option value="+">+</option>
                      <option value="-">-</option>
                      <option value="×">×</option>
                      <option value="÷">÷</option>
                    </select>
                    <input
                      type="number"
                      min={arithOp === '÷' ? 1 : undefined}
                      value={arithB}
                      onChange={(e) => {
                        const v = Number(e.target.value) || 0;
                        setArithB(arithOp === '÷' ? Math.max(1, Math.abs(v)) : v);
                      }}
                      className="w-16 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center"
                    />
                    <span className="text-xs font-mono-num font-bold text-emerald-700 dark:text-emerald-300 ms-auto">
                      = {arithAnswerPreview}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setArithLayout((l) => (l === 'vertical' ? 'horizontal' : 'vertical'))}
                      className="flex-1 py-1 rounded-lg border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                    >
                      {arithLayout === 'vertical'
                        ? isAr
                          ? 'الشكل: رأسي'
                          : 'Layout: Vertical'
                        : isAr
                        ? 'الشكل: أفقي'
                        : 'Layout: Horizontal'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setArithShowAnswer((v) => !v)}
                      className={`flex-1 py-1 rounded-lg border flex items-center justify-center gap-1 ${
                        arithShowAnswer
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {arithShowAnswer ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{arithShowAnswer ? (isAr ? 'مع الحل' : 'Solved') : isAr ? 'تمرين للطالب' : 'Exercise'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      stamp(
                        createArithmeticCard(arithOp, arithA, arithPreviewB, numeralMode, language, {
                          showAnswer: arithShowAnswer,
                          layout: arithLayout,
                        })
                      )
                    }
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إدراج المسألة للسبورة' : 'Insert Arithmetic Card'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => stamp(createMultiplicationChartCard(numeralMode, language))}
                    className="w-full py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Shapes className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إدراج جدول الضرب الكامل (١ - ١٢)' : 'Insert Multiplication Table (1-12)'}</span>
                  </button>
                </div>
              </div>

              {/* 5. Place Value Chart & Fact Family Triangle */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Place Value Table */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-sky-700 dark:text-sky-400">
                      {isAr ? '٥. جدول القيمة المكانية والصيغة الممتدة' : '5. Place Value Chart & Expanded Form'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPlaceValBlank((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        placeValBlank
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {placeValBlank ? (isAr ? 'جدول فارغ للتمرين' : 'Blank Quiz') : isAr ? 'مع الأرقام' : 'Filled'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold">
                    <input
                      type="number"
                      min={0}
                      max={99999}
                      value={placeValNum}
                      onChange={(e) => setPlaceValNum(Math.max(0, Math.min(99999, Number(e.target.value) || 0)))}
                      className="w-32 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center text-base font-extrabold"
                    />
                    <div className="flex-1 flex items-center justify-center gap-1.5 overflow-x-auto" dir="ltr">
                      {placeDigits.padStart(Math.max(3, placeDigits.length), '0').split('').map((d, i, arr) => {
                        const labels = isAr
                          ? ['آحاد', 'عشرات', 'مئات', 'ألوف', 'ع.ألوف']
                          : ['1s', '10s', '100s', '1K', '10K'];
                        const pIdx = arr.length - 1 - i;
                        return (
                          <div key={i} className="px-2 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-center min-w-[44px]">
                            <div className="text-[9px] text-sky-700 dark:text-sky-300">{labels[pIdx]}</div>
                            <div className="text-sm font-black font-mono-num">
                              {placeValBlank ? '?' : formatNum(d, numeralMode)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        stamp(createPlaceValueCard(placeValNum, numeralMode, language, { blankMode: placeValBlank }))
                      }
                      className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold shrink-0"
                    >
                      {isAr ? 'إدراج الجدول' : 'Insert'}
                    </button>
                  </div>
                </div>

                {/* Fact Family Triangle */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-indigo-700 dark:text-indigo-400">
                      {isAr ? '٦. مثلث الحقائق الرياضية (Fact Family)' : '6. Fact Family Triangle'}
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setFfMode('addSub')}
                        className={`px-2 py-1 rounded-lg border ${
                          ffMode === 'addSub'
                            ? 'bg-indigo-600 text-white border-indigo-700'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        + / −
                      </button>
                      <button
                        type="button"
                        onClick={() => setFfMode('mulDiv')}
                        className={`px-2 py-1 rounded-lg border ${
                          ffMode === 'mulDiv'
                            ? 'bg-indigo-600 text-white border-indigo-700'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        × / ÷
                      </button>
                      <button
                        type="button"
                        onClick={() => setFfBlankTop((v) => !v)}
                        className={`px-2 py-1 rounded-lg border ${
                          ffBlankTop
                            ? 'bg-amber-500 text-white border-amber-600'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isAr ? 'اختبار (?)' : 'Quiz (?)'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold" dir="ltr">
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={ffA}
                      onChange={(e) => setFfA(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
                      className="w-16 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center"
                    />
                    <span className="font-mono-num font-black">{ffMode === 'addSub' ? '+' : '×'}</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={ffB}
                      onChange={(e) => setFfB(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
                      className="w-16 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num text-center"
                    />
                    <span className="font-mono-num font-black">
                      = {ffBlankTop ? '?' : formatNum(ffMode === 'addSub' ? ffA + ffB : ffA * ffB, numeralMode)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        stamp(createFactFamilyCard(ffMode, ffA, ffB, numeralMode, language, { blankTop: ffBlankTop }))
                      }
                      className="ms-auto px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shrink-0"
                    >
                      {isAr ? 'إدراج المثلث' : 'Insert'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 7. Math Quick Symbols & Digits Strip */}
              <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                  {isAr
                    ? '٧. رموز الرياضيات والأرقام السريعة (اضغط لإدراج الرمز كنص قابل للتحريك على السبورة):'
                    : '7. Quick Math Symbols & Digits (Click to insert onto board):'}
                </div>
                <div className="flex flex-wrap gap-1.5" dir="ltr">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                    const label = formatNum(d, numeralMode);
                    return (
                      <button
                        key={`digit-${d}`}
                        type="button"
                        onClick={() => {
                          onInsertText(label);
                          soundEngine.playClick();
                          notifyAdded(isAr ? `✓ أُضيف ${label}` : `✓ Inserted ${label}`);
                        }}
                        className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-600 hover:text-white font-mono-num font-black text-base transition-colors"
                      >
                        {label}
                      </button>
                    );
                  })}
                  {MATH_SYMBOLS.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => {
                        onInsertText(sym);
                        soundEngine.playClick();
                        notifyAdded(isAr ? `✓ أُضيف ${sym}` : `✓ Inserted ${sym}`);
                      }}
                      className="min-w-[36px] h-9 px-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-600 hover:text-white font-mono-num font-bold text-sm transition-colors"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
