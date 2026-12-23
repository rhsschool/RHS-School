import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Calculator,
  Compass,
  GraduationCap,
  Grid,
  Ruler,
  Shapes,
  Triangle,
  GripVertical,
} from 'lucide-react';
import { Language } from '../i18n';
import { NumeralMode } from '../utils/numerals';
import {
  BackgroundLayout,
  GeometryToolState,
  ManipulativeElement,
} from '../types/whiteboard';
import { GameTab } from './GamesModal';
import { SubjectFolderTab } from './SubjectFoldersModal';
import {
  CurriculumNavStep,
  EgyptianCurriculumHub,
} from './curriculum/EgyptianCurriculumHub';
import { EgyptianEnglishSuite } from './curriculum/EgyptianEnglishSuite';
import { EgyptianArabicSuite } from './curriculum/EgyptianArabicSuite';
import { LessonPathwayContext } from '../data/lessonPathwayTypes';
import { soundEngine } from '../utils/soundEngine';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';

export type LibraryCategoryId =
  | 'all'
  | 'egyptian'
  | 'saudi'
  | 'uae'
  | 'math';

export interface UnifiedLibraryHubModalProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
  currentLayout: BackgroundLayout;
  initialCategory?: LibraryCategoryId;
  initialToolId?: string | null;
  onInsertText: (txt: string) => void;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  onSpawnMathWidget?: (payload: {
    toolId: string;
    titleAr: string;
    titleEn: string;
    icon?: string;
    width: number;
    height: number;
    language: Language;
    numeralMode: NumeralMode;
  }) => void;
  onSpawnManipulative: (kind: ManipulativeElement['kind'], overrides?: Partial<ManipulativeElement>) => void;
  onSpawnManipulativesBatch: (kinds: ManipulativeElement['kind'][]) => void;
  rulerState: GeometryToolState;
  protractorState: GeometryToolState;
  compassState: GeometryToolState;
  setSquareState: GeometryToolState;
  showCalculator?: boolean;
  onToggleRuler: () => void;
  onToggleProtractor: () => void;
  onToggleCompass: () => void;
  onToggleSetSquare: () => void;
  onToggleCalculator?: () => void;
  onChangeLayout: (layout: BackgroundLayout) => void;
  onSetPenColor: (hex: string) => void;
  onOpenGamesModal: (tab: GameTab) => void;
  onOpenSubjectFolder?: (tab: SubjectFolderTab) => void;
  onOpenManipulativesPanel?: () => void;
  onToggleTimer: () => void;
  onToggleCurtain: () => void;
  onToggleSpotlight: () => void;
  onOpenStickers: () => void;
  onCelebrate: () => void;
  onToggleLanguage?: () => void;
  onToggleNumeralMode?: () => void;
  onAwardStar?: (reason?: string) => void;
  onLaunchLessonPathway?: (ctx: LessonPathwayContext) => void;
}

export const UnifiedLibraryHubModal: React.FC<UnifiedLibraryHubModalProps> = ({
  visible,
  onClose,
  language,
  numeralMode,
  currentLayout,
  initialCategory = 'all',
  onInsertText,
  onInsertImage,
  rulerState,
  protractorState,
  compassState,
  setSquareState,
  showCalculator = false,
  onToggleRuler,
  onToggleProtractor,
  onToggleCompass,
  onToggleSetSquare,
  onToggleCalculator,
  onChangeLayout,
  onOpenSubjectFolder,
  onOpenManipulativesPanel,
  onCelebrate,
  onToggleLanguage,
  onToggleNumeralMode,
  onAwardStar,
  onLaunchLessonPathway,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'unified_library_hub_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 360,
    minHeight: 300,
    maxWidthCap: 1280,
    visible,
  });
  const [hubSection, setHubSection] = useState<
    'curricula' | 'egyptian_english' | 'egyptian_arabic' | 'math_studio'
  >('curricula');

  useEffect(() => {
    if (!visible) return;
    setHubSection('curricula');
  }, [visible, initialCategory]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, onClose]);

  if (!visible) return null;

  const initialStep: CurriculumNavStep =
    initialCategory === 'saudi'
      ? 'saudi_curriculum'
      : initialCategory === 'uae'
      ? 'uae_curriculum'
      : initialCategory === 'math' || initialCategory === 'egyptian'
      ? 'math_grades'
      : 'main_menu';

  const modalNode = (
    <div
      ref={panel.containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[95vw] max-w-[95vw] lg:max-w-6xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'h-[85vh] max-h-[85vh]'
      }`}
    >
      {/* Top Interactive Library & Subjects Switcher (Draggable Header) */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="px-3 sm:px-5 py-2.5 bg-slate-100/95 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 shrink-0 cursor-grab active:cursor-grabbing select-none touch-none"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHubSection('curricula');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              hubSection === 'curricula'
                ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>{isAr ? 'مناهج الرياضيات (مصري · سعودي · إماراتي)' : 'Math Curricula (Egypt · Saudi · UAE)'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHubSection('egyptian_english');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              hubSection === 'egyptian_english'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-blue-50'
            }`}
          >
            <span>🇬🇧</span>
            <span>{isAr ? 'اللغة الإنجليزية — المنهج المصري' : 'English (Egypt)'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHubSection('egyptian_arabic');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              hubSection === 'egyptian_arabic'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50'
            }`}
          >
            <span>🇪🇬</span>
            <span>{isAr ? 'اللغة العربية — المنهج المصري' : 'Arabic (Egypt)'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHubSection('math_studio');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              hubSection === 'math_studio'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            <Shapes className="w-4 h-4" />
            <span>{isAr ? 'استوديو وأدوات الرياضيات' : 'Math Studio & Board Tools'}</span>
          </button>
        </div>

        <PanelWindowControls
          collapsed={panel.collapsed}
          maximized={panel.maximized}
          isCustomized={panel.isCustomized}
          onToggleCollapse={panel.toggleCollapsed}
          onToggleMaximize={panel.toggleMaximized}
          onReset={panel.resetPanel}
          onAlign={panel.alignPanel}
          onClose={onClose}
          language={language}
          compact
        />
      </div>

      {!panel.collapsed && (
        <>
        {/* Section 1: Main Curricula & Subjects Hub */}
        {hubSection === 'curricula' ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <EgyptianCurriculumHub
              key={initialCategory}
              language={language}
              numeralMode={numeralMode}
              initialStep={initialStep}
              onClose={onClose}
              onLaunchLessonPathway={onLaunchLessonPathway}
              onInsertText={onInsertText}
              onInsertImage={onInsertImage}
              onToggleLanguage={onToggleLanguage}
              onToggleNumeralMode={onToggleNumeralMode}
              onAwardStar={onAwardStar}
              onCelebrate={onCelebrate}
            />
          </div>
        ) : hubSection === 'egyptian_english' ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <EgyptianEnglishSuite
              language={language}
              onClose={onClose}
              onBackToMenu={() => setHubSection('curricula')}
              onInsertText={onInsertText}
              onInsertImage={onInsertImage}
              onAwardStar={onAwardStar}
              onCelebrate={onCelebrate}
            />
          </div>
        ) : hubSection === 'egyptian_arabic' ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <EgyptianArabicSuite
              language={language}
              onClose={onClose}
              onBackToMenu={() => setHubSection('curricula')}
              onInsertText={onInsertText}
              onInsertImage={onInsertImage}
              onAwardStar={onAwardStar}
              onCelebrate={onCelebrate}
            />
          </div>
        ) : (
          /* Section 2: Mathematics Studio & Board Geometry Tools */
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto p-4 sm:p-6 bg-slate-50 dark:bg-slate-950 space-y-6">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-teal-500/10 border border-emerald-200 dark:border-emerald-800/60 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-emerald-600" />
                  <span>{isAr ? 'استوديو وأدوات الرياضيات التفاعلية' : 'Interactive Math Studio & Board Tools'}</span>
                </h2>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                  {isAr
                    ? 'افتحي استوديو الرياضيات المتكامل أو فعّلي أدوات الهندسة والمحسوسات والسبورة الشبكية مباشرة.'
                    : 'Launch the Math Studio or place geometry instruments, manipulatives & coordinate grids directly onto your board.'}
                </p>
              </div>
            </div>

            {/* Math Studio Card */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
                onOpenSubjectFolder?.('math');
              }}
              className="w-full p-6 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all text-start flex items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Shapes className="w-7 h-7" />
                </div>
                <div className="text-lg font-black">{isAr ? 'استوديو الرياضيات الشامل' : 'Comprehensive Math Studio'}</div>
                <p className="text-xs sm:text-sm text-emerald-50 font-medium leading-relaxed max-w-2xl">
                  {isAr
                    ? 'الساعة، الكسور، جدول الضرب، القيمة المكانية، عائلة الحقائق، بطاقات العمليات الحسابية، وأشكال الهندسة والسبورة الشبكية.'
                    : 'Clocks, fractions, multiplication table, place value, fact families, arithmetic cards, shapes & coordinate grids.'}
                </p>
              </div>
            </button>

            {/* Geometry Instruments & Math Manipulatives Quick Board Toggles */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
              <div className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-600" />
                <span>{isAr ? 'أدوات الهندسة والمحسوسات على السبورة' : 'Board Geometry Instruments & Manipulatives'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onToggleRuler();
                    soundEngine.playClick();
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all ${
                    rulerState.visible
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Ruler className="w-4 h-4" />
                  <span>{isAr ? 'المسطرة' : 'Ruler'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleProtractor();
                    soundEngine.playClick();
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all ${
                    protractorState.visible
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>{isAr ? 'المنقلة' : 'Protractor'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleCompass();
                    soundEngine.playClick();
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all ${
                    compassState.visible
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>{isAr ? 'الفرجار' : 'Compass'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleSetSquare();
                    soundEngine.playClick();
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all ${
                    setSquareState.visible
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Triangle className="w-4 h-4" />
                  <span>{isAr ? 'المثلث القائم' : 'Set Square'}</span>
                </button>
                {onToggleCalculator && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleCalculator();
                      soundEngine.playClick();
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all ${
                      showCalculator
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Calculator className="w-4 h-4" />
                    <span>{isAr ? 'الآلة الحاسبة' : 'Calculator'}</span>
                  </button>
                )}
                {onOpenManipulativesPanel && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenManipulativesPanel();
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-extrabold border bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700 flex items-center gap-1.5"
                  >
                    <span>🧱</span>
                    <span>{isAr ? 'مكعبات العد والكسور' : 'Manipulatives & Blocks'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onChangeLayout(currentLayout === 'coordinate' ? 'grid' : 'coordinate');
                    soundEngine.playClick();
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 ${
                    currentLayout === 'coordinate'
                      ? 'bg-indigo-600 text-white border-indigo-700'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Grid className="w-4 h-4" />
                  <span>{isAr ? 'شبكة الإحداثيات' : 'Coordinate Grid'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
        </>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
