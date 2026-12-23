import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  MousePointer2,
  Hand,
  PenTool,
  Feather,
  Paintbrush,
  Highlighter,
  Eraser,
  Shapes,
  Type,
  StickyNote,
  Undo2,
  Redo2,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Copy,
  ZoomIn,
  ZoomOut,
  Home,
  Sun,
  Moon,
  Zap,
  Keyboard,
  Download,
  Upload,
  Camera,
  Image as ImageIcon,
  Grid,
  Box,
  Timer,
  EyeOff,
  Search,
  FileText,
  Globe,
  BookOpen,
  Dices,
  Gamepad2,
  PartyPopper,
  Maximize2,
  Minimize2,
  MessageCircle,
  Check,
  X,
  SlidersHorizontal,
  Triangle,
  Circle,
  Square,
  Minus,
  ArrowRight,
  Wand2,
  Share2,
  LogOut,
  Lock,
  Loader2,
  Users,
  Magnet,
  GripVertical,
  GripHorizontal,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trophy,
  Video,
  Headphones,
  Stamp as StampIcon,
  Layers,
  Presentation,
  Columns2,
  Palette,
  Volume2,
  VolumeX,
  Monitor,
  MonitorOff,
  RefreshCw,
  Info,
  Hourglass,
  Unlock,
  Crosshair,
  Briefcase,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  AudioElement,
  BackgroundLayout,
  BoardElement,
  BoardPage,
  CameraState,
  ClassroomHudState,
  CursorEffectMode,
  DocumentElement,
  FloatingEffectParticle,
  GeometryToolState,
  GridDensity,
  HudEventTone,
  ImageElement,
  MathWidgetElement,
  RemoteCursor,
  ShapeKind,
  StickyNoteElement,
  ToolType,
} from './types/whiteboard';
import { Language, TRANSLATIONS } from './i18n';
import { formatNum, NumeralMode } from './utils/numerals';
import { FooterBrandingBar } from './components/FooterBrandingCustomizer';
import { ambientAudio, AmbientChannelId, soundEngine } from './utils/soundEngine';
import { exportPageAsImage, exportPagesAsPDF, saveProjectJson } from './utils/exportProject';
import {
  loadBoardWorkspace,
  loadUiPrefs,
  PersistedBoardWorkspace,
  PersistedUiPrefs,
  saveBoardMediaBlob,
  saveBoardWorkspace,
  saveBoardWorkspaceSync,
  saveUiPrefs,
  workspaceHasSavedEdits,
} from './utils/boardPersistence';
import { CanvasWorkspace } from './components/CanvasWorkspace';
import { BoardEraserMode, ChalkboardEraserOverlay } from './components/ChalkboardEraserOverlay';
import {
  ChalkboardLeftDock,
  DrawerSkinId,
  loadDrawerSkin,
  saveDrawerSkin,
} from './components/ChalkboardLeftDock';
import { GeometryToolsOverlay } from './components/GeometryToolsOverlay';
import { ScientificCalculator } from './components/ScientificCalculator';
import { MathManipulativesModal, createManipulativeElement } from './components/MathManipulativesPanel';
import {
  MagnifierLens,
  ScreenCurtain,
  SpotlightOverlay,
  TimerWidget,
} from './components/PresentationOverlays';
import { Hourglass3DWidget } from './components/Hourglass3DWidget';
import { WebEmbedModal, WebcamWidget } from './components/MediaWidgets';
import { PdfAnnotatorModal } from './components/PdfAnnotatorModal';
import { PdfPagePickerModal, parseFlexiblePageNumber } from './components/PdfPagePickerModal';
import { getElementBounds } from './utils/canvasRenderer';
import {
  computeSharpPdfScale,
  encodeCanvasSharpLightweight,
  optimizeImageBlob,
} from './utils/mediaOptimizer';
import { CursorEffectsLayer } from './components/CursorEffectsLayer';
import { CursorEffectsPopover } from './components/CursorEffectsPopover';
import { CURSOR_EFFECTS_CATALOG } from './data/cursorEffectsCatalog';
import { TeacherToolsPopover } from './components/teacherTools/TeacherToolsPopover';
import { EffectsAndStickersPopover, VisualEffectKind } from './components/EffectsAndStickersPopover';
import { GamesModal, GameTab } from './components/GamesModal';
import { BackgroundsPopover } from './components/BackgroundsPopover';
import { ShortcutsModal, WelcomeCard } from './components/ModalsAndWelcome';
import { ShareChildModal, RoomParticipant } from './components/ShareChildModal';
import { UnifiedLibraryHubModal, LibraryCategoryId } from './components/UnifiedLibraryHubModal';
import { SubjectFoldersModal, SubjectFolderTab } from './components/SubjectFoldersModal';
import { FloatingBeadCounter3D } from './components/FloatingBeadCounter3D';
import { ClassroomHudOverlay } from './components/ClassroomHudOverlay';
import { ScreenRecorderWidget } from './components/ScreenRecorderWidget';
import { AmbientAudioWidget } from './components/AmbientAudioWidget';
import { AnimatedStickerStage, ActiveAnimatedStickerPopup } from './components/AnimatedStickerStage';
import { AnimatedStickerDef, renderStampDataUrl, StampDef } from './data/stampsAndStickers';
import { StudyDuaOverlay } from './components/StudyDuaOverlay';
import { PdfCompanion, PdfCompanionMode } from './components/PdfCompanion';
import { SharePresentModal } from './components/SharePresentModal';
import { useFloatingDrag, useFloatingPanel } from './hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls, ResetPanelsButton } from './components/FloatingPanelWindow';
import {
  getInteractiveTheme,
  INTERACTIVE_THEMES,
  InteractiveThemeDef,
  InteractiveThemeId,
  registerCustomInteractiveThemes,
} from './data/interactiveThemes';
import {
  loadSavedCustomCartoonThemes,
  saveCustomCartoonThemes,
  StoredCustomCartoonTheme,
} from './data/cartoonThemePresets';
import {
  loadTeacherCharacterSettings,
  saveTeacherCharacterSettings,
  TeacherCharacterPoseDef,
  TeacherCharacterSettings,
} from './data/teacherCharacterPoses';
import {
  ActiveTeacherCharPopup,
  playTeacherPoseSound,
  TeacherCharacter3DStage,
} from './components/TeacherCharacter3DStage';
import {
  DockedKids3DItem,
  Kids3DItemDef,
  Kids3DPoseId,
  loadDockedKids3D,
  loadPlacedKids3D,
  PlacedKids3DSticker,
  saveDockedKids3D,
  savePlacedKids3D,
} from './data/kids3DStickersCatalog';
import { Kids3DStickerStage } from './components/Kids3DStickerStage';
import {
  CartoonBgDimmerTone,
  isMovieCartoonBg,
  loadMovieCartoonBgPrefs,
  MOVIE_CARTOON_BG_IDS,
  MovieCartoonBgPrefs,
  saveMovieCartoonBgPrefs,
} from './data/movieCartoonBackgrounds';
import { ThemePickerPopover } from './components/ThemePickerPopover';
import {
  AmbientParticlePrefs,
  loadAmbientParticlePrefs,
  resolveAmbientEffect,
  saveAmbientParticlePrefs,
} from './components/AmbientParticleEngine';
import { CelebrationPickerPopover } from './components/CelebrationPickerPopover';
import {
  ActiveCelebrationBurst,
  CelebrationEffectsStage,
} from './components/CelebrationEffectsStage';
import {
  CelebrationEffectId,
  ThreeEffectQuality,
  getCelebrationEffectMeta,
  loadEffects3DQuality,
  loadEffectsAudioMuted,
  loadLastCelebrationEffect,
  normalizeCelebrationKind,
  saveEffects3DQuality,
  saveEffectsAudioMuted,
  saveLastCelebrationEffect,
} from './data/celebrationEffects';
import { ThreeEffectsStage, ThreeEffectsStageHandle } from './components/ThreeEffectsStage';
import { effects3DAudio } from './utils/effects3DAudio';
import { useScreenCaptureOverlay } from './hooks/useScreenCaptureOverlay';
import { ScreenOverlayModal, ScreenOverlayModalReason } from './components/ScreenOverlayModal';
import { CameraPiPSnapshot } from './data/cameraFrameShapes';
import { LessonPathwayWorkspace } from './components/curriculum/LessonPathwayWorkspace';
import { LessonPathwayContext } from './data/lessonPathwayTypes';
import {
  NetworkStatusPill,
  OfflineStatusToast,
  PWAInstallButton,
  useOnlineStatus,
} from './components/PWAConnectivityBar';
import { computeViewportPopoverStyle } from './hooks/useViewportPopover';

const COLOR_GROUPS: Array<{ id: string; ar: string; en: string; colors: string[] }> = [
  {
    id: 'primary',
    ar: 'أساسية',
    en: 'Primary',
    colors: ['#0F172A', '#DC2626', '#0284C7', '#059669', '#D97706', '#7C3AED', '#EC4899', '#FFFFFF'],
  },
  {
    id: 'pastel',
    ar: 'باستيل هادئة',
    en: 'Pastel',
    colors: ['#BAE6FD', '#BBF7D0', '#FEF08A', '#FBCFE8', '#DDD6FE', '#FED7AA', '#CCFBF1', '#E2E8F0'],
  },
  {
    id: 'neon',
    ar: 'نيون مبهجة',
    en: 'Neon',
    colors: ['#00E5FF', '#39FF14', '#FF2E93', '#FFD600', '#FF6D00', '#A855F7', '#F43F5E', '#14B8A6'],
  },
];

const SHAPE_GRADIENTS: Array<{ id: string; pair: [string, string]; label: string }> = [
  { id: 'sky', pair: ['#0EA5E9', '#6366F1'], label: 'Sky → Indigo' },
  { id: 'sunset', pair: ['#F59E0B', '#EC4899'], label: 'Sunset' },
  { id: 'mint', pair: ['#10B981', '#06B6D4'], label: 'Emerald' },
  { id: 'berry', pair: ['#8B5CF6', '#F43F5E'], label: 'Berry' },
  { id: 'sun', pair: ['#FACC15', '#F97316'], label: 'Citrus' },
  { id: 'candy', pair: ['#FB7185', '#38BDF8'], label: 'Candy' },
];

const FONT_OPTIONS = [
  { value: 'Cairo, sans-serif', label: 'Cairo (عربي / حديث)' },
  { value: 'Tajawal, sans-serif', label: 'Tajawal (تعليمي واضح)' },
  { value: 'Readex Pro, sans-serif', label: 'Readex Pro (قراءة سهلة)' },
  { value: 'Amiri, serif', label: 'Amiri (نسخ / قرآني)' },
  { value: 'Aref Ruqaa, serif', label: 'Aref Ruqaa (رقعة عربي)' },
  { value: 'Reem Kufi, sans-serif', label: 'Reem Kufi (كوفي عناوين)' },
  { value: 'Plus Jakarta Sans, sans-serif', label: 'Plus Jakarta Sans (EN)' },
  { value: 'Fredoka, sans-serif', label: 'Fredoka (Kids EN)' },
  { value: 'Playfair Display, serif', label: 'Playfair Display (Serif)' },
  { value: 'IBM Plex Mono, monospace', label: 'IBM Plex Mono (Math)' },
];

function createInitialPage(index: number, darkMode: boolean, bgColorOverride?: string): BoardPage {
  return {
    id: `page-${Date.now()}-${index}`,
    name: `Page-${index}`,
    elements: [],
    backgroundColor: bgColorOverride || (darkMode ? '#0F172A' : '#FFFFFF'),
    backgroundOpacity: 1,
    layout: 'blank',
    kidsTheme: 'none',
    boardFrame: 'none',
    history: [[]],
    historyIndex: 0,
  };
}

const INITIAL_HUD_STATE: ClassroomHudState = {
  visible: false,
  points: 0,
  stars: 0,
  motivationCount: 0,
  correctCount: 0,
  tryAgainCount: 0,
  wrongCount: 0,
  streak: 0,
  level: 1,
  questionsAnswered: 0,
  questionsCorrect: 0,
};

export default function App() {
  const [initialPrefs] = useState<PersistedUiPrefs>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('child') === '1' ? {} : loadUiPrefs();
  });

  // Localization, Numerals, Theme & Performance
  const [language, setLanguage] = useState<Language>(() =>
    initialPrefs.language === 'en' ? 'en' : 'ar'
  );
  const [numeralMode, setNumeralMode] = useState<NumeralMode>(() =>
    initialPrefs.numeralMode === 'eastern' ? 'eastern' : 'western'
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => Boolean(initialPrefs.darkMode));
  const [turboMode, setTurboMode] = useState<boolean>(() => Boolean(initialPrefs.turboMode));
  const [ambientColorFlow, setAmbientColorFlow] = useState<boolean>(() =>
    Boolean(initialPrefs.ambientColorFlow)
  );
  const [customCartoonThemes, setCustomCartoonThemes] = useState<StoredCustomCartoonTheme[]>(() => {
    const loaded = loadSavedCustomCartoonThemes();
    registerCustomInteractiveThemes(loaded.map((c) => c.theme));
    return loaded;
  });
  const [interactiveThemeId, setInteractiveThemeId] = useState<InteractiveThemeId>(() => {
    const loaded = loadSavedCustomCartoonThemes();
    registerCustomInteractiveThemes(loaded.map((c) => c.theme));
    return getInteractiveTheme(initialPrefs.interactiveThemeId).id;
  });
  const [teacherCharSettings, setTeacherCharSettings] = useState<TeacherCharacterSettings>(() =>
    loadTeacherCharacterSettings()
  );
  const [teacherCharPopup, setTeacherCharPopup] = useState<ActiveTeacherCharPopup | null>(null);
  const [placedKids3D, setPlacedKids3D] = useState<PlacedKids3DSticker[]>(() => loadPlacedKids3D());
  const [dockedKids3D, setDockedKids3D] = useState<DockedKids3DItem[]>(() => loadDockedKids3D());
  const [cartoonBgPrefs, setCartoonBgPrefs] = useState<MovieCartoonBgPrefs>(() =>
    loadMovieCartoonBgPrefs()
  );
  const [ambientFxPrefs, setAmbientFxPrefs] = useState<AmbientParticlePrefs>(() =>
    loadAmbientParticlePrefs()
  );
  const [themeMotionEnabled, setThemeMotionEnabled] = useState<boolean>(() =>
    initialPrefs.themeMotionEnabled !== false
  );
  const [themeAmbientAudioEnabled, setThemeAmbientAudioEnabled] = useState<boolean>(() =>
    initialPrefs.themeAmbientAudioEnabled !== false
  );
  const [themeAudioVolume, setThemeAudioVolume] = useState<number>(() =>
    typeof initialPrefs.themeAudioVolume === 'number' && Number.isFinite(initialPrefs.themeAudioVolume)
      ? Math.max(0, Math.min(1, initialPrefs.themeAudioVolume))
      : ambientAudio.getSnapshot().volume
  );
  const themeStartedAmbientRef = useRef<AmbientChannelId | null>(null);
  const [soundMuted, setSoundMuted] = useState<boolean>(() => Boolean(initialPrefs.soundMuted));
  const [uiCollapsed, setUiCollapsed] = useState(false);
  const [drawerSkin, setDrawerSkin] = useState<DrawerSkinId>(() => loadDrawerSkin());
  const handleSelectDrawerSkin = useCallback((nextSkin: DrawerSkinId) => {
    setDrawerSkin(nextSkin);
    saveDrawerSkin(nextSkin);
  }, []);

  const activeTheme = getInteractiveTheme(interactiveThemeId);
  const themePalette = darkMode ? activeTheme.night : activeTheme.day;

  // Live Share & Child Writing Mode state
  const [roomId, setRoomId] = useState<string | null>(() => {
    const p = new URLSearchParams(window.location.search).get('room');
    return p ? p.trim() : null;
  });
  const [isRemoteChildRole] = useState<boolean>(
    () => new URLSearchParams(window.location.search).get('child') === '1'
  );
  const [isChildMode, setIsChildMode] = useState<boolean>(
    () => new URLSearchParams(window.location.search).get('child') === '1'
  );
  const [welcomeDismissed, setWelcomeDismissed] = useState<boolean>(() =>
    Boolean(initialPrefs.welcomeDismissed)
  );
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return !params.get('room') && params.get('child') !== '1' && !initialPrefs.welcomeDismissed;
  });
  const [showShareModal, setShowShareModal] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [roomParticipants, setRoomParticipants] = useState<RoomParticipant[]>([]);
  const [childCanWrite, setChildCanWrite] = useState(true);
  const [remoteCursors, setRemoteCursors] = useState<RemoteCursor[]>([]);
  const [pdfImporting, setPdfImporting] = useState(false);
  const [pendingBoardPdf, setPendingBoardPdf] = useState<{
    doc: pdfjsLib.PDFDocumentProxy;
    fileName: string;
  } | null>(null);
  const [showPageJumpPopover, setShowPageJumpPopover] = useState(false);
  const [boardPageJumpInput, setBoardPageJumpInput] = useState('1');

  const t = TRANSLATIONS[language];

  // Sync HTML dir/lang/dark class
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    soundEngine.setMuted(soundMuted);
    if (soundMuted && themeStartedAmbientRef.current) {
      ambientAudio.stop();
      themeStartedAmbientRef.current = null;
    }
  }, [soundMuted]);

  useEffect(() => {
    soundEngine.setThemeSoundProfile(interactiveThemeId);
  }, [interactiveThemeId]);

  useEffect(() => {
    soundEngine.setThemeSoundVolume(themeAudioVolume);
  }, [themeAudioVolume]);

  useEffect(() => {
    if (
      typeof initialPrefs.themeAudioVolume === 'number' &&
      Number.isFinite(initialPrefs.themeAudioVolume)
    ) {
      ambientAudio.setVolume(Math.max(0, Math.min(1, initialPrefs.themeAudioVolume)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pages & Undo/Redo
  const [pages, setPages] = useState<BoardPage[]>(() => [
    createInitialPage(1, Boolean(initialPrefs.darkMode), themePalette.boardBg),
  ]);
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const currentPage = pages[currentPageIdx] || pages[0];

  const [camera, setCamera] = useState<CameraState>({ panX: 0, panY: 0, zoom: 1 });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [gridSnapEnabled, setGridSnapEnabled] = useState<boolean>(() => Boolean(initialPrefs.gridSnapEnabled));

  // Active Drawing Tool & Properties
  const [activeTool, setActiveTool] = useState<ToolType>(() => initialPrefs.activeTool || 'pen');
  const [activeShape, setActiveShape] = useState<ShapeKind>(() => initialPrefs.activeShape || 'rectangle');
  const [shapeMenuTab, setShapeMenuTab] = useState<'lines' | '2d' | '3d'>('2d');
  const [shapeFilled, setShapeFilled] = useState<boolean>(() => Boolean(initialPrefs.shapeFilled));
  const [shapeGradient, setShapeGradient] = useState<[string, string] | null>(null);
  const [autoShapeEnabled, setAutoShapeEnabled] = useState<boolean>(() =>
    Boolean(initialPrefs.autoShapeEnabled)
  );
  const [color, setColor] = useState<string>(
    () => initialPrefs.color || (initialPrefs.darkMode ? '#F8FAFC' : '#0F172A')
  );
  const [lastChalkColor, setLastChalkColor] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem('rhs_last_chalk_color_v1');
      if (saved && /^#[0-9a-fA-F]{3,8}$/.test(saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return '#F87171';
  });
  const lastChalkColorRef = useRef<string>(lastChalkColor);
  lastChalkColorRef.current = lastChalkColor;
  const rememberChalkColor = useCallback((hex: string) => {
    lastChalkColorRef.current = hex;
    setLastChalkColor(hex);
    try {
      window.localStorage.setItem('rhs_last_chalk_color_v1', hex);
    } catch {
      // ignore storage errors
    }
  }, []);
  const [strokeSize, setStrokeSize] = useState<number>(() =>
    typeof initialPrefs.strokeSize === 'number' ? initialPrefs.strokeSize : 4
  );
  const [opacity, setOpacity] = useState<number>(() =>
    typeof initialPrefs.opacity === 'number' ? initialPrefs.opacity : 1
  );
  const [fontSize, setFontSize] = useState<number>(() =>
    typeof initialPrefs.fontSize === 'number' ? initialPrefs.fontSize : 28
  );
  const [fontFamily, setFontFamily] = useState<string>(
    () => initialPrefs.fontFamily || 'Cairo, sans-serif'
  );
  const [textBgColor, setTextBgColor] = useState<string>(
    () => initialPrefs.textBgColor || 'transparent'
  );
  const [textBold, setTextBold] = useState<boolean>(() => Boolean(initialPrefs.textBold));
  const [textItalic, setTextItalic] = useState<boolean>(() => Boolean(initialPrefs.textItalic));
  const [textUnderline, setTextUnderline] = useState<boolean>(() => Boolean(initialPrefs.textUnderline));
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>(
    () => initialPrefs.textAlign || 'right'
  );

  // Popovers & Menus
  const [openMenu, setOpenMenu] = useState<
    | 'none'
    | 'pens'
    | 'erasers'
    | 'shapes'
    | 'props'
    | 'export'
    | 'backgrounds'
    | 'themes'
    | 'math'
    | 'media'
    | 'effects'
    | 'cursorEffects'
    | 'teacherTools'
    | 'celebrate'
    | 'clearAll'
  >('none');

  // Floating & Modal Widgets
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [pdfResetNonce, setPdfResetNonce] = useState(0);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showManipulatives, setShowManipulatives] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [showHourglass3D, setShowHourglass3D] = useState(false);
  const [laserColor, setLaserColor] = useState('#EF4444');
  const [laserTrailFade, setLaserTrailFade] = useState<'long' | 'short'>('long');
  const [viewFrozen, setViewFrozen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCurtain, setShowCurtain] = useState(false);
  const [showSpotlight, setShowSpotlight] = useState(false);
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [showWebcam, setShowWebcam] = useState(false);
  const [showWebEmbed, setShowWebEmbed] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfCompanionOpen, setPdfCompanionOpen] = useState(false);
  const [pdfCompanionMode, setPdfCompanionMode] = useState<PdfCompanionMode>('split');
  const [pdfSplitRatio, setPdfSplitRatio] = useState(43);
  const [pdfSplitSide, setPdfSplitSide] = useState<'start' | 'end'>('end');
  const [showSharePresentGuide, setShowSharePresentGuide] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [gmpQuotaDismissed, setGmpQuotaDismissed] = useState(false);
  const mainStageRef = useRef<HTMLElement>(null);
  const boardStageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const boardEl = boardStageRef.current || document.getElementById('rhs-board-canvas');
    if (!boardEl) return;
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
    boardEl.addEventListener('contextmenu', handleContextMenu);
    boardEl.addEventListener('selectstart', handleSelectStart);
    return () => {
      boardEl.removeEventListener('contextmenu', handleContextMenu);
      boardEl.removeEventListener('selectstart', handleSelectStart);
    };
  }, []);

  const screenCapture = useScreenCaptureOverlay();
  const cameraSnapshotRef = useRef<CameraPiPSnapshot>({
    active: false,
    minimized: false,
    videoEl: null,
    viewportRect: { x: 0, y: 0, width: 0, height: 0 },
    shape: 'rounded',
    borderColor: '#38BDF8',
    mirrored: true,
  });
  const [suppressCameraVisual, setSuppressCameraVisual] = useState(false);
  const [recorderStatus, setRecorderStatus] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [showRecorder, setShowRecorder] = useState(false);
  const [showAmbientAudio, setShowAmbientAudio] = useState(false);
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [ambientDucked, setAmbientDucked] = useState(false);
  const [boardNotice, setBoardNotice] = useState<{ text: string; tone: 'error' | 'info' } | null>(null);
  const boardNoticeTimerRef = useRef<number | null>(null);
  const showBoardNotice = useCallback((text: string, tone: 'error' | 'info' = 'error') => {
    setBoardNotice({ text, tone });
    if (boardNoticeTimerRef.current) window.clearTimeout(boardNoticeTimerRef.current);
    boardNoticeTimerRef.current = window.setTimeout(() => setBoardNotice(null), 4200);
  }, []);
  const [screenOverlayModalReason, setScreenOverlayModalReason] =
    useState<ScreenOverlayModalReason | null>(null);
  const [showOverlayTechNote, setShowOverlayTechNote] = useState(false);
  const handleToggleScreenOverlay = useCallback(async () => {
    const res = await screenCapture.toggleCapture();
    if (res === 'started') {
      setScreenOverlayModalReason(null);
      setShowOverlayTechNote(false);
      return;
    }
    if (res === 'stopped') {
      setShowOverlayTechNote(false);
      return;
    }
    if (res === 'policy-blocked' || res === 'unsupported' || res === 'error') {
      setScreenOverlayModalReason(res);
      return;
    }
    if (res === 'cancelled') {
      showBoardNotice(
        language === 'ar'
          ? 'تم إلغاء اختيار نافذة العرض — اضغطي مجدداً للمحاولة.'
          : 'Screen selection was cancelled — click again to retry.',
        'info'
      );
    }
  }, [language, screenCapture, showBoardNotice]);
  const [activeStamp, setActiveStamp] = useState<StampDef | null>(null);
  const [effectsInitialTab, setEffectsInitialTab] = useState<'stamps' | 'stickers' | 'effects' | 'teacher3d' | 'kids3d' | 'cursor'>('stamps');
  const [animatedPopups, setAnimatedPopups] = useState<ActiveAnimatedStickerPopup[]>([]);
  const [libraryHub, setLibraryHub] = useState<{
    open: boolean;
    category: LibraryCategoryId;
    toolId: string | null;
  }>({
    open: false,
    category: 'all',
    toolId: null,
  });
  const [activeLessonPathway, setActiveLessonPathway] = useState<LessonPathwayContext | null>(null);
  const [hudStack, setHudStack] = useState<ClassroomHudState[]>([INITIAL_HUD_STATE]);
  const hud = hudStack[hudStack.length - 1];
  const canUndoHud = hudStack.length > 1;
  const [gamesModal, setGamesModal] = useState<{ open: boolean; tab: GameTab }>({
    open: false,
    tab: 'wheel3d',
  });
  const [duaModalMode, setDuaModalMode] = useState<'start' | 'end' | null>(null);
  const [subjectFolderModal, setSubjectFolderModal] = useState<{ open: boolean; tab: SubjectFolderTab }>({
    open: false,
    tab: 'math',
  });
  const [showBeadCounter3D, setShowBeadCounter3D] = useState(false);

  const [cursorMode, setCursorMode] = useState<CursorEffectMode>(
    () => initialPrefs.cursorMode || 'normal'
  );
  const [cursorEffectScale, setCursorEffectScale] = useState<number>(() =>
    typeof initialPrefs.cursorEffectScale === 'number' ? initialPrefs.cursorEffectScale : 1
  );
  const [cursorEffectColor, setCursorEffectColor] = useState<string>(
    () => initialPrefs.cursorEffectColor || 'auto'
  );
  const asideDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'aside_toolbar', tier: 'toolbar', persistCollapsed: true });
  const dockDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'bottom_dock', tier: 'toolbar', persistCollapsed: true });
  const childBarDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'child_bar', tier: 'toolbar', persistCollapsed: true });
  const exportMenuDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'export_submenu', tier: 'popover' });
  const pensMenuDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'pens_submenu', tier: 'popover' });
  const erasersMenuDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'erasers_submenu', tier: 'popover' });
  const shapesMenuDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'shapes_submenu', tier: 'popover' });
  const propsMenuDrag = useFloatingDrag({ x: 0, y: 0 }, { panelId: 'props_submenu', tier: 'popover' });
  const pageJumpDrag = useFloatingPanel({
    panelId: 'page_jump_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: language === 'ar',
    minWidth: 240,
    minHeight: 150,
    maxWidthCap: 460,
    visible: showPageJumpPopover,
  });
  const mediaPopoverDrag = useFloatingPanel({
    panelId: 'media_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: language === 'ar',
    minWidth: 300,
    minHeight: 190,
    maxWidthCap: 720,
    visible: openMenu === 'media',
  });
  const clearAllPopoverDrag = useFloatingPanel({
    panelId: 'clear_all_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: language === 'ar',
    minWidth: 280,
    minHeight: 180,
    maxWidthCap: 580,
    visible: openMenu === 'clearAll',
  });

  // Interactive Geometry Instruments
  const [rulerState, setRulerState] = useState<GeometryToolState>({
    visible: false,
    x: 220,
    y: 260,
    angle: 0,
    length: 440,
    unit: 'cm',
  });
  const [protractorState, setProtractorState] = useState<GeometryToolState>({
    visible: false,
    x: 520,
    y: 340,
    angle: 0,
    fullCircle: false,
  });
  const [compassState, setCompassState] = useState<GeometryToolState>({
    visible: false,
    x: 540,
    y: 320,
    angle: 0,
    radius: 120,
  });
  const [setSquareState, setSetSquareState] = useState<GeometryToolState>({
    visible: false,
    x: 360,
    y: 200,
    angle: 0,
    variant: '45',
  });

  const particlesRef = useRef<FloatingEffectParticle[]>([]);
  const [lastCelebrationEffect, setLastCelebrationEffect] = useState<CelebrationEffectId>(() =>
    loadLastCelebrationEffect()
  );
  const [celebrationBursts, setCelebrationBursts] = useState<ActiveCelebrationBurst[]>([]);
  const celebrateTimersRef = useRef<Map<string, number>>(new Map());
  const [effectsMuted, setEffectsMuted] = useState<boolean>(() => loadEffectsAudioMuted());
  const [effectsQuality, setEffectsQuality] = useState<ThreeEffectQuality>(() =>
    loadEffects3DQuality()
  );
  const threeEffectsRef = useRef<ThreeEffectsStageHandle | null>(null);
  const isOnline = useOnlineStatus();
  const celebrateBtnRef = useRef<HTMLButtonElement | null>(null);
  const exportBtnRef = useRef<HTMLButtonElement | null>(null);
  const pensBtnRef = useRef<HTMLButtonElement | null>(null);
  const erasersBtnRef = useRef<HTMLButtonElement | null>(null);
  const shapesBtnRef = useRef<HTMLButtonElement | null>(null);
  const propsBtnRef = useRef<HTMLButtonElement | null>(null);
  const boardClearUndoStackRef = useRef<
    Array<{
      pages: BoardPage[];
      currentPageIdx: number;
      camera: CameraState;
      animatedPopups: ActiveAnimatedStickerPopup[];
      rulerState: GeometryToolState;
      protractorState: GeometryToolState;
      compassState: GeometryToolState;
      setSquareState: GeometryToolState;
    }>
  >([]);
  const boardClearRedoStackRef = useRef<
    Array<{
      pages: BoardPage[];
      currentPageIdx: number;
      camera: CameraState;
      animatedPopups: ActiveAnimatedStickerPopup[];
      rulerState: GeometryToolState;
      protractorState: GeometryToolState;
      compassState: GeometryToolState;
      setSquareState: GeometryToolState;
    }>
  >([]);
  const [canUndoBoardClear, setCanUndoBoardClear] = useState(false);
  const [canRedoBoardClear, setCanRedoBoardClear] = useState(false);
  const [eraserSweep, setEraserSweep] = useState<{ mode: BoardEraserMode; id: number } | null>(null);
  const [eraserSoundMuted, setEraserSoundMuted] = useState(false);
  const eraserSweepRef = useRef<{ mode: BoardEraserMode; id: number } | null>(null);
  const eraserSweepSeqRef = useRef(0);
  const eraserSweepCommittedRef = useRef(false);
  const isEraserSweeping = eraserSweep !== null;
  const copiedElementsRef = useRef<BoardElement[]>([]);
  const canvasSizeRef = useRef({ width: 1280, height: 720 });
  const imageInputRef = useRef<HTMLInputElement>(null);
  const projectInputRef = useRef<HTMLInputElement>(null);
  const boardPdfInputRef = useRef<HTMLInputElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const clientIdRef = useRef(`cli-${Math.random().toString(36).slice(2, 9)}`);
  const isApplyingRemoteRef = useRef(false);
  const lastCursorSentRef = useRef(0);
  const pagesRef = useRef(pages);
  pagesRef.current = pages;
  const currentPageIdxRef = useRef(currentPageIdx);
  currentPageIdxRef.current = currentPageIdx;
  const childCanWriteRef = useRef(childCanWrite);
  childCanWriteRef.current = childCanWrite;
  const hasHydratedRef = useRef(isRemoteChildRole);
  const [workspaceHydrated, setWorkspaceHydrated] = useState<boolean>(isRemoteChildRole);
  const userEditedBeforeHydrationRef = useRef(false);
  const skipNextAutoFitRef = useRef(false);
  const latestWorkspaceRef = useRef<PersistedBoardWorkspace>({
    pages,
    currentPageIdx,
    camera,
    rulerState,
    protractorState,
    compassState,
    setSquareState,
    hudState: hud,
    updatedAt: Date.now(),
  });
  latestWorkspaceRef.current = {
    pages,
    currentPageIdx,
    camera,
    rulerState,
    protractorState,
    compassState,
    setSquareState,
    hudState: hud,
    updatedAt: Date.now(),
  };

  // Hydrate saved board edits on mount (IndexedDB + synchronous localStorage mirror)
  useEffect(() => {
    if (isRemoteChildRole) return;
    let active = true;
    loadBoardWorkspace()
      .then((saved) => {
        if (!active) return;
        if (saved && !userEditedBeforeHydrationRef.current) {
          skipNextAutoFitRef.current = true;
          setPages(saved.pages);
          setCurrentPageIdx(saved.currentPageIdx);
          setCamera(saved.camera);
          if (saved.rulerState) setRulerState(saved.rulerState);
          if (saved.protractorState) setProtractorState(saved.protractorState);
          if (saved.compassState) setCompassState(saved.compassState);
          if (saved.setSquareState) setSetSquareState(saved.setSquareState);
          if (saved.hudState) setHudStack([saved.hudState]);
          if (workspaceHasSavedEdits(saved)) {
            setShowWelcome(false);
            setWelcomeDismissed(true);
          }
        }
      })
      .finally(() => {
        if (active) {
          hasHydratedRef.current = true;
          setWorkspaceHydrated(true);
          if (userEditedBeforeHydrationRef.current) {
            saveBoardWorkspaceSync(latestWorkspaceRef.current);
            saveBoardWorkspace(latestWorkspaceRef.current);
          }
        }
      });
    return () => {
      active = false;
    };
  }, [isRemoteChildRole]);

  // Persist UI preferences automatically
  useEffect(() => {
    if (isRemoteChildRole) return;
    saveUiPrefs({
      language,
      numeralMode,
      darkMode,
      turboMode,
      activeTool,
      activeShape,
      shapeFilled,
      autoShapeEnabled,
      color,
      strokeSize,
      opacity,
      fontSize,
      fontFamily,
      textBgColor,
      textBold,
      textItalic,
      textUnderline,
      textAlign,
      welcomeDismissed,
      gridSnapEnabled,
      ambientColorFlow,
      interactiveThemeId,
      themeMotionEnabled,
      themeAmbientAudioEnabled,
      themeAudioVolume,
      soundMuted,
      cursorMode,
      cursorEffectScale,
      cursorEffectColor,
    });
  }, [
    isRemoteChildRole,
    language,
    numeralMode,
    darkMode,
    turboMode,
    activeTool,
    activeShape,
    shapeFilled,
    autoShapeEnabled,
    color,
    strokeSize,
    opacity,
    fontSize,
    fontFamily,
    textBgColor,
    textBold,
    textItalic,
    textUnderline,
    textAlign,
    welcomeDismissed,
    gridSnapEnabled,
    ambientColorFlow,
    interactiveThemeId,
    themeMotionEnabled,
    themeAmbientAudioEnabled,
    themeAudioVolume,
    soundMuted,
    cursorMode,
    cursorEffectScale,
    cursorEffectColor,
  ]);

  useEffect(() => {
    const onResize = () => setIsDesktopViewport(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onGmpQuota = () => {
      setGmpQuotaExceeded(true);
      setGmpQuotaDismissed(false);
    };
    window.addEventListener('gmp-quota-exceeded', onGmpQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onGmpQuota);
  }, []);

  // Fast dual auto-save (IndexedDB + localStorage mirror) so strokes, text, pages, and HUD survive disconnects/restarts
  useEffect(() => {
    if (isRemoteChildRole || !workspaceHydrated) return;
    const timer = window.setTimeout(() => {
      saveBoardWorkspace(latestWorkspaceRef.current);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [
    isRemoteChildRole,
    workspaceHydrated,
    pages,
    currentPageIdx,
    camera,
    rulerState,
    protractorState,
    compassState,
    setSquareState,
    hud,
  ]);

  useEffect(() => {
    if (isRemoteChildRole) return;
    const flushNow = () => {
      if (hasHydratedRef.current || userEditedBeforeHydrationRef.current) {
        saveBoardWorkspaceSync(latestWorkspaceRef.current);
        saveBoardWorkspace(latestWorkspaceRef.current);
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('pagehide', flushNow);
    window.addEventListener('beforeunload', flushNow);
    window.addEventListener('blur', flushNow);
    window.addEventListener('offline', flushNow);
    window.addEventListener('online', flushNow);
    document.addEventListener('freeze', flushNow);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      window.removeEventListener('beforeunload', flushNow);
      window.removeEventListener('blur', flushNow);
      window.removeEventListener('offline', flushNow);
      window.removeEventListener('online', flushNow);
      document.removeEventListener('freeze', flushNow);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isRemoteChildRole]);

  const sendWs = useCallback((payload: unknown) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  // Page element mutation with Undo/Redo history
  const commitElements = useCallback(
    (nextElements: BoardElement[]) => {
      userEditedBeforeHydrationRef.current = true;
      boardClearRedoStackRef.current = [];
      setCanRedoBoardClear(false);
      const targetPageId = pagesRef.current[currentPageIdxRef.current]?.id;
      setPages((prev) =>
        prev.map((pg, idx) => {
          if (idx !== currentPageIdx) return pg;
          const sliced = pg.history.slice(0, pg.historyIndex + 1);
          const nextHistory = [...sliced, nextElements].slice(-60);
          return {
            ...pg,
            elements: nextElements,
            history: nextHistory,
            historyIndex: nextHistory.length - 1,
          };
        })
      );
      if (targetPageId && !isApplyingRemoteRef.current) {
        sendWs({ type: 'page:elements', pageId: targetPageId, elements: nextElements });
      }
    },
    [currentPageIdx, sendWs]
  );

  const updateElement = useCallback(
    (id: string, patch: Partial<BoardElement>, pushHistory = true) => {
      userEditedBeforeHydrationRef.current = true;
      const activeIdx = currentPageIdxRef.current;
      const currentPg = pagesRef.current[activeIdx];
      let nextElementsForWs: BoardElement[] | null = null;
      if (currentPg) {
        if (id === '__BATCH__' && (patch as unknown as { __replaceAll?: BoardElement[] }).__replaceAll) {
          nextElementsForWs = (patch as unknown as { __replaceAll: BoardElement[] }).__replaceAll;
        } else {
          nextElementsForWs = currentPg.elements.map((el) =>
            el.id === id ? ({ ...el, ...patch } as BoardElement) : el
          );
        }
      }
      setPages((prev) =>
        prev.map((pg, idx) => {
          if (idx !== activeIdx) return pg;
          let nextElements: BoardElement[];
          if (id === '__BATCH__' && (patch as unknown as { __replaceAll?: BoardElement[] }).__replaceAll) {
            nextElements = (patch as unknown as { __replaceAll: BoardElement[] }).__replaceAll;
          } else {
            nextElements = pg.elements.map((el) => (el.id === id ? ({ ...el, ...patch } as BoardElement) : el));
          }
          if (!pushHistory) {
            return { ...pg, elements: nextElements };
          }
          const sliced = pg.history.slice(0, pg.historyIndex + 1);
          const nextHistory = [...sliced, nextElements].slice(-60);
          return {
            ...pg,
            elements: nextElements,
            history: nextHistory,
            historyIndex: nextHistory.length - 1,
          };
        })
      );
      if (pushHistory && currentPg?.id && nextElementsForWs && !isApplyingRemoteRef.current) {
        sendWs({ type: 'page:elements', pageId: currentPg.id, elements: nextElementsForWs });
      }
    },
    [sendWs]
  );

  const captureClearSnapshot = useCallback(() => {
    return {
      pages: JSON.parse(JSON.stringify(pagesRef.current)) as BoardPage[],
      currentPageIdx: currentPageIdxRef.current,
      camera: { ...camera },
      animatedPopups: JSON.parse(JSON.stringify(animatedPopups)) as ActiveAnimatedStickerPopup[],
      rulerState: { ...rulerState },
      protractorState: { ...protractorState },
      compassState: { ...compassState },
      setSquareState: { ...setSquareState },
    };
  }, [camera, animatedPopups, rulerState, protractorState, compassState, setSquareState]);

  const pushClearSnapshot = useCallback(() => {
    const snap = captureClearSnapshot();
    boardClearUndoStackRef.current = [...boardClearUndoStackRef.current.slice(-9), snap];
    boardClearRedoStackRef.current = [];
    setCanUndoBoardClear(true);
    setCanRedoBoardClear(false);
  }, [captureClearSnapshot]);

  const restoreClearSnapshot = useCallback(
    (snap: ReturnType<typeof captureClearSnapshot>) => {
      userEditedBeforeHydrationRef.current = true;
      skipNextAutoFitRef.current = true;
      setPages(snap.pages);
      setCurrentPageIdx(Math.max(0, Math.min(snap.currentPageIdx, snap.pages.length - 1)));
      setCamera(snap.camera);
      setAnimatedPopups(snap.animatedPopups);
      setRulerState(snap.rulerState);
      setProtractorState(snap.protractorState);
      setCompassState(snap.compassState);
      setSetSquareState(snap.setSquareState);
      setSelectedIds([]);
      setConfirmClear(false);
      setOpenMenu('none');
      if (roomId && !isRemoteChildRole) {
        sendWs({
          type: 'room:sync',
          pages: snap.pages.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
          currentPageIdx: Math.max(0, Math.min(snap.currentPageIdx, snap.pages.length - 1)),
          childCanWrite,
        });
      }
    },
    [roomId, isRemoteChildRole, sendWs, childCanWrite]
  );

  const handleUndo = useCallback(() => {
    if (eraserSweepRef.current) {
      const wasCommitted = eraserSweepCommittedRef.current;
      eraserSweepRef.current = null;
      eraserSweepCommittedRef.current = false;
      setEraserSweep(null);
      if (!wasCommitted) {
        boardClearUndoStackRef.current = boardClearUndoStackRef.current.slice(0, -1);
        setCanUndoBoardClear(boardClearUndoStackRef.current.length > 0);
        showBoardNotice(
          language === 'ar' ? 'تم إلغاء المسح والإبقاء على محتوى السبورة.' : 'Clear cancelled — board content kept.',
          'info'
        );
        return;
      }
    }

    const activeIdx = currentPageIdxRef.current;
    const pg = pagesRef.current[activeIdx];
    if (pg && pg.historyIndex > 0) {
      const nextEls = pg.history[pg.historyIndex - 1];
      setPages((prev) =>
        prev.map((item, idx) => {
          if (idx !== activeIdx || item.historyIndex <= 0) return item;
          const nextIndex = item.historyIndex - 1;
          return { ...item, historyIndex: nextIndex, elements: item.history[nextIndex] };
        })
      );
      if (nextEls && !isApplyingRemoteRef.current) {
        sendWs({ type: 'page:elements', pageId: pg.id, elements: nextEls });
      }
      setSelectedIds([]);
      soundEngine.playUndo();
      return;
    }

    if (boardClearUndoStackRef.current.length > 0) {
      const currentSnap = captureClearSnapshot();
      const prevSnap = boardClearUndoStackRef.current[boardClearUndoStackRef.current.length - 1];
      boardClearUndoStackRef.current = boardClearUndoStackRef.current.slice(0, -1);
      boardClearRedoStackRef.current = [...boardClearRedoStackRef.current.slice(-9), currentSnap];
      setCanUndoBoardClear(boardClearUndoStackRef.current.length > 0);
      setCanRedoBoardClear(true);
      restoreClearSnapshot(prevSnap);
      soundEngine.playUndo();
      showBoardNotice(
        language === 'ar' ? 'تم التراجع واستعادة محتوى السبورة بنجاح.' : 'Restored cleared board content.',
        'info'
      );
    }
  }, [sendWs, captureClearSnapshot, restoreClearSnapshot, language, showBoardNotice]);

  const handleRedo = useCallback(() => {
    const activeIdx = currentPageIdxRef.current;
    const pg = pagesRef.current[activeIdx];
    if (pg && pg.historyIndex < pg.history.length - 1) {
      const nextEls = pg.history[pg.historyIndex + 1];
      setPages((prev) =>
        prev.map((item, idx) => {
          if (idx !== activeIdx || item.historyIndex >= item.history.length - 1) return item;
          const nextIndex = item.historyIndex + 1;
          return { ...item, historyIndex: nextIndex, elements: item.history[nextIndex] };
        })
      );
      if (nextEls && !isApplyingRemoteRef.current) {
        sendWs({ type: 'page:elements', pageId: pg.id, elements: nextEls });
      }
      setSelectedIds([]);
      soundEngine.playClick();
      return;
    }

    if (boardClearRedoStackRef.current.length > 0) {
      const currentSnap = captureClearSnapshot();
      const redoSnap = boardClearRedoStackRef.current[boardClearRedoStackRef.current.length - 1];
      boardClearRedoStackRef.current = boardClearRedoStackRef.current.slice(0, -1);
      boardClearUndoStackRef.current = [...boardClearUndoStackRef.current.slice(-9), currentSnap];
      setCanUndoBoardClear(true);
      setCanRedoBoardClear(boardClearRedoStackRef.current.length > 0);
      restoreClearSnapshot(redoSnap);
      soundEngine.playClick();
    }
  }, [sendWs, captureClearSnapshot, restoreClearSnapshot]);

  // Selection actions
  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    commitElements(currentPage.elements.filter((el) => !selectedIds.includes(el.id)));
    setSelectedIds([]);
  }, [selectedIds, currentPage.elements, commitElements]);

  const handleDuplicateSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const clones: BoardElement[] = [];
    const newIds: string[] = [];
    currentPage.elements.forEach((el) => {
      if (!selectedIds.includes(el.id)) return;
      const copy = JSON.parse(JSON.stringify(el)) as BoardElement;
      copy.id = `dup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      if (copy.type === 'stroke') {
        copy.points = copy.points.map((p) => ({ ...p, x: p.x + 24, y: p.y + 24 }));
      } else {
        copy.x += 24;
        copy.y += 24;
      }
      clones.push(copy);
      newIds.push(copy.id);
    });
    commitElements([...currentPage.elements, ...clones]);
    setSelectedIds(newIds);
  }, [selectedIds, currentPage.elements, commitElements]);

  const handleGroupSelected = useCallback(() => {
    if (selectedIds.length < 2) return;
    const gid = `grp-${Date.now()}`;
    commitElements(
      currentPage.elements.map((el) => (selectedIds.includes(el.id) ? { ...el, groupId: gid } : el))
    );
  }, [selectedIds, currentPage.elements, commitElements]);

  const handleUngroupSelected = useCallback(() => {
    commitElements(
      currentPage.elements.map((el) => (selectedIds.includes(el.id) ? { ...el, groupId: undefined } : el))
    );
  }, [selectedIds, currentPage.elements, commitElements]);

  const handleBringForward = useCallback(() => {
    if (selectedIds.length === 0) return;
    const rest = currentPage.elements.filter((el) => !selectedIds.includes(el.id));
    const sel = currentPage.elements.filter((el) => selectedIds.includes(el.id));
    commitElements([...rest, ...sel]);
  }, [selectedIds, currentPage.elements, commitElements]);

  const handleSendBackward = useCallback(() => {
    if (selectedIds.length === 0) return;
    const rest = currentPage.elements.filter((el) => !selectedIds.includes(el.id));
    const sel = currentPage.elements.filter((el) => selectedIds.includes(el.id));
    commitElements([...sel, ...rest]);
  }, [selectedIds, currentPage.elements, commitElements]);

  const handleToggleLockSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const selectedEls = currentPage.elements.filter((el) => selectedIds.includes(el.id));
    const allLocked = selectedEls.every((el) => el.locked);
    commitElements(
      currentPage.elements.map((el) =>
        selectedIds.includes(el.id) ? ({ ...el, locked: !allLocked } as BoardElement) : el
      )
    );
  }, [selectedIds, currentPage.elements, commitElements]);

  const handleCopySelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const sel = currentPage.elements.filter((el) => selectedIds.includes(el.id));
    if (sel.length > 0) {
      copiedElementsRef.current = JSON.parse(JSON.stringify(sel)) as BoardElement[];
      soundEngine.playClick();
    }
  }, [selectedIds, currentPage.elements]);

  const handlePasteCopied = useCallback(() => {
    const buf = copiedElementsRef.current;
    if (!buf || buf.length === 0) return false;
    const clones: BoardElement[] = [];
    const newIds: string[] = [];
    buf.forEach((el) => {
      const copy = JSON.parse(JSON.stringify(el)) as BoardElement;
      copy.id = `paste-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      copy.locked = false;
      if (copy.type === 'stroke') {
        copy.points = copy.points.map((p) => ({ ...p, x: p.x + 28, y: p.y + 28 }));
      } else {
        copy.x += 28;
        copy.y += 28;
      }
      clones.push(copy);
      newIds.push(copy.id);
    });
    copiedElementsRef.current = clones;
    commitElements([...currentPage.elements, ...clones]);
    setSelectedIds(newIds);
    soundEngine.playCheck();
    return true;
  }, [currentPage.elements, commitElements]);

  const toggleHudVisible = useCallback(() => {
    setHudStack((prev) => {
      const cur = prev[prev.length - 1];
      return [...prev.slice(0, -1), { ...cur, visible: !cur.visible }];
    });
  }, []);

  const hideHud = useCallback(() => {
    setHudStack((prev) => {
      const cur = prev[prev.length - 1];
      return [...prev.slice(0, -1), { ...cur, visible: false }];
    });
  }, []);

  const resetHud = useCallback(() => {
    setHudStack((prev) => [{ ...INITIAL_HUD_STATE, visible: prev[prev.length - 1].visible }]);
    soundEngine.playClick();
  }, []);

  const undoHud = useCallback(() => {
    setHudStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    soundEngine.playClick();
  }, []);

  const recordHudMark = useCallback(
    (kind: HudEventTone, customReason?: string, forceVisible = true, customPoints?: number) => {
      if (!customReason) {
        if (kind === 'star') soundEngine.playStar();
        else if (kind === 'motivate') soundEngine.playStampSound('reward');
        else if (kind === 'correct') soundEngine.playCheck();
        else if (kind === 'tryAgain') soundEngine.playStampSound('encourage');
        else if (kind === 'wrong') soundEngine.playGentleWrong();
      }
      setHudStack((stack) => {
        const prev = stack[stack.length - 1];
        let pointsDelta = 0;
        if (typeof customPoints === 'number') {
          pointsDelta = customPoints;
        } else if (kind === 'star') {
          pointsDelta = 10;
        } else if (kind === 'motivate') {
          pointsDelta = 5;
        } else if (kind === 'correct') {
          pointsDelta = 10;
        } else if (kind === 'wrong') {
          pointsDelta = -5;
        }
        const nextPoints = Math.max(0, prev.points + pointsDelta);
        const nextLevel = Math.floor(nextPoints / 100) + 1;
        if (nextLevel > prev.level && pointsDelta > 0) {
          soundEngine.playLevelUp();
        }
        const defaultReason =
          kind === 'star'
            ? language === 'ar'
              ? '⭐ نجمة تحفيز جديدة (+١٠ نقاط) — رضوى الشافعي'
              : '⭐ Bonus Star (+10 pts) — Tr. Radwa'
            : kind === 'motivate'
            ? language === 'ar'
              ? '✨ علامة تحفيز وتشجيع (+٥ نقاط)'
              : '✨ Motivation & Praise (+5 pts)'
            : kind === 'correct'
            ? language === 'ar'
              ? '✓ إجابة صحيحة ممتازة (+١٠ نقاط)'
              : '✓ Correct Answer (+10 pts)'
            : kind === 'tryAgain'
            ? language === 'ar'
              ? '🔄 حاول مرة أخرى — أنت قريب من الحل!'
              : '🔄 Try Again — Almost there!'
            : language === 'ar'
            ? '✗ علامة خطأ (-٥ نقاط) · راجع الحل'
            : '✗ Wrong Answer (-5 pts) · Review';

        const next: ClassroomHudState = {
          ...prev,
          visible: forceVisible ? true : prev.visible,
          points: nextPoints,
          stars: kind === 'star' || kind === 'correct' ? prev.stars + 1 : prev.stars,
          motivationCount: kind === 'motivate' ? prev.motivationCount + 1 : prev.motivationCount,
          correctCount: kind === 'correct' ? prev.correctCount + 1 : prev.correctCount,
          tryAgainCount: kind === 'tryAgain' ? prev.tryAgainCount + 1 : prev.tryAgainCount,
          wrongCount: kind === 'wrong' ? prev.wrongCount + 1 : prev.wrongCount,
          streak: kind === 'correct' ? prev.streak + 1 : kind === 'wrong' ? 0 : prev.streak,
          level: nextLevel,
          questionsAnswered:
            kind === 'correct' || kind === 'wrong' ? prev.questionsAnswered + 1 : prev.questionsAnswered,
          questionsCorrect: kind === 'correct' ? prev.questionsCorrect + 1 : prev.questionsCorrect,
          lastEventText: customReason || defaultReason,
          lastEventTone: kind,
        };
        return [...stack.slice(-14), next];
      });
    },
    [language]
  );

  const awardHudPoints = useCallback(
    (pointsDelta: number, isCorrect: boolean, reason: string) => {
      setHudStack((stack) => {
        const prev = stack[stack.length - 1];
        const nextPoints = Math.max(0, prev.points + pointsDelta);
        const nextLevel = Math.floor(nextPoints / 100) + 1;
        if (nextLevel > prev.level && pointsDelta > 0) {
          soundEngine.playLevelUp();
        }
        const tone: HudEventTone = isCorrect ? 'correct' : 'wrong';
        const next: ClassroomHudState = {
          ...prev,
          visible: true,
          points: nextPoints,
          stars: isCorrect ? prev.stars + 1 : prev.stars,
          correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
          wrongCount: isCorrect ? prev.wrongCount : prev.wrongCount + 1,
          streak: isCorrect ? prev.streak + 1 : 0,
          level: nextLevel,
          questionsAnswered: prev.questionsAnswered + 1,
          questionsCorrect: prev.questionsCorrect + (isCorrect ? 1 : 0),
          lastEventText: reason,
          lastEventTone: tone,
        };
        return [...stack.slice(-14), next];
      });
    },
    []
  );

  const getSafeViewportMetrics = useCallback(() => {
    const viewW = Math.max(260, canvasSizeRef.current.width || window.innerWidth || 1024);
    const viewH = Math.max(260, canvasSizeRef.current.height || window.innerHeight || 720);
    const isCompact = viewW < 640;
    const isTablet = viewW >= 640 && viewW < 1024;
    const padX = isCompact ? 12 : isTablet ? 20 : 28;
    const padTop = isCompact ? 14 : 18;
    const padBottom = isChildMode || uiCollapsed ? 18 : isCompact ? 82 : 76;
    const availScreenW = Math.max(200, viewW - padX * 2);
    const availScreenH = Math.max(180, viewH - padTop - padBottom);
    const availWorldW = availScreenW / Math.max(0.1, camera.zoom);
    const availWorldH = availScreenH / Math.max(0.1, camera.zoom);
    const centerWorldX = (viewW / 2 - camera.panX) / camera.zoom;
    const centerWorldY = (padTop + availScreenH / 2 - camera.panY) / camera.zoom;
    return {
      viewW,
      viewH,
      isCompact,
      isTablet,
      padX,
      padTop,
      padBottom,
      availScreenW,
      availScreenH,
      availWorldW,
      availWorldH,
      centerWorldX,
      centerWorldY,
    };
  }, [camera.panX, camera.panY, camera.zoom, isChildMode, uiCollapsed]);

  const computeFitCameraForPage = useCallback(
    (pg: BoardPage): CameraState => {
      const viewW = Math.max(260, canvasSizeRef.current.width || window.innerWidth || 1024);
      const viewH = Math.max(260, canvasSizeRef.current.height || window.innerHeight || 720);
      const isCompact = viewW < 640;
      const padX = isCompact ? 12 : 24;
      const padTop = isCompact ? 14 : 18;
      const padBottom = isChildMode || uiCollapsed ? 18 : isCompact ? 82 : 76;
      const availW = Math.max(200, viewW - padX * 2);
      const availH = Math.max(180, viewH - padTop - padBottom);

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      if (pg.customBgSrc && pg.customBgFit !== 'cover' && pg.customBgBox) {
        minX = Math.min(minX, pg.customBgBox.x);
        minY = Math.min(minY, pg.customBgBox.y);
        maxX = Math.max(maxX, pg.customBgBox.x + pg.customBgBox.width);
        maxY = Math.max(maxY, pg.customBgBox.y + pg.customBgBox.height);
      }

      for (const el of pg.elements) {
        if (el.type === 'stroke' && el.tool === 'pixelEraser') continue;
        const b = getElementBounds(el);
        if (b.width <= 0 && b.height <= 0) continue;
        minX = Math.min(minX, b.x);
        minY = Math.min(minY, b.y);
        maxX = Math.max(maxX, b.x + b.width);
        maxY = Math.max(maxY, b.y + b.height);
      }

      if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
        return { panX: 0, panY: 0, zoom: 1 };
      }

      const bW = Math.max(40, maxX - minX);
      const bH = Math.max(40, maxY - minY);
      const alreadyFitsCleanly =
        bW <= availW &&
        bH <= availH &&
        minX >= padX - 8 &&
        maxX <= viewW - padX + 8 &&
        minY >= padTop - 8 &&
        maxY <= viewH - padBottom + 10;

      if (alreadyFitsCleanly) {
        return { panX: 0, panY: 0, zoom: 1 };
      }

      const fitZoom = Number(
        Math.min(1, Math.max(0.15, Math.min(availW / bW, availH / bH))).toFixed(3)
      );
      const cx = minX + bW / 2;
      const cy = minY + bH / 2;
      return {
        zoom: fitZoom,
        panX: Math.round(viewW / 2 - cx * fitZoom),
        panY: Math.round(padTop + availH / 2 - cy * fitZoom),
      };
    },
    [isChildMode, uiCollapsed]
  );

  // Auto-adapt camera when switching pages or resizing/rotating device if page content overflows viewport
  useEffect(() => {
    const applyResponsiveFitIfNeeded = (onlyIfOverflow = false) => {
      const pg = pagesRef.current[currentPageIdxRef.current];
      if (!pg) return;
      const fitted = computeFitCameraForPage(pg);
      if (onlyIfOverflow) {
        if (fitted.zoom < 1 || fitted.panX !== 0 || fitted.panY !== 0) {
          setCamera(fitted);
        }
        return;
      }
      if (fitted.zoom !== 1 || fitted.panX !== 0 || fitted.panY !== 0) {
        setCamera(fitted);
      } else {
        setCamera((prev) => (prev.zoom === 1 && prev.panX === 0 && prev.panY === 0 ? prev : fitted));
      }
    };

    const justRestored = skipNextAutoFitRef.current;
    skipNextAutoFitRef.current = false;
    const raf = window.requestAnimationFrame(() => applyResponsiveFitIfNeeded(justRestored));
    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => applyResponsiveFitIfNeeded(true), 160);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.cancelAnimationFrame(raf);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [currentPage.id, computeFitCameraForPage]);

  // Insert Helpers (Image, Sticker, Text, Sticky Note, Embed) — proportional to active device
  const insertImageDataUrl = useCallback(
    (
      src: string,
      width = 340,
      height = 255,
      label?: string,
      stickerSoundKind?: ImageElement['stickerSoundKind']
    ) => {
      const { isCompact, availWorldW, availWorldH, centerWorldX, centerWorldY } = getSafeViewportMetrics();
      const minTarget = isCompact ? Math.min(220, availWorldW * 0.65) : 320;
      const maxDim = Math.max(width, height, 1);
      const upScale = maxDim < minTarget ? minTarget / maxDim : 1;
      let finalW = width * upScale;
      let finalH = height * upScale;

      const maxAllowedW = Math.max(160, availWorldW * (isCompact ? 0.88 : 0.78));
      const maxAllowedH = Math.max(150, availWorldH * (isCompact ? 0.78 : 0.8));
      if (finalW > maxAllowedW || finalH > maxAllowedH) {
        const downScale = Math.min(maxAllowedW / finalW, maxAllowedH / finalH);
        finalW *= downScale;
        finalH *= downScale;
      }

      finalW = Math.round(finalW);
      finalH = Math.round(finalH);
      const cx = centerWorldX - finalW / 2;
      const cy = centerWorldY - finalH / 2;
      const imgEl: ImageElement = {
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type: 'image',
        x: cx,
        y: cy,
        width: finalW,
        height: finalH,
        src,
        label,
        stickerSoundKind,
        opacity: 1,
      };
      commitElements([...currentPage.elements, imgEl]);
      return imgEl.id;
    },
    [getSafeViewportMetrics, currentPage.elements, commitElements]
  );

  useEffect(() => {
    return ambientAudio.subscribe((snap) => {
      setAmbientPlaying(snap.isPlaying);
      setAmbientDucked(snap.isCurrentlyDucked);
      setThemeAudioVolume(snap.volume);
    });
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
          setIsFullscreen(true);
          return;
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
        return;
      }
    } catch {
      // Fallback when Fullscreen API is blocked in embedded iframe
    }
    setUiCollapsed((prev) => {
      const next = !prev;
      setIsFullscreen(next);
      return next;
    });
  }, []);

  const handleStampCanvas = useCallback(
    (wx: number, wy: number) => {
      if (!activeStamp || viewFrozen) return;
      const { isCompact, isTablet } = getSafeViewportMetrics();
      const src = renderStampDataUrl(activeStamp, language);
      const size = Math.round((isCompact ? 150 : isTablet ? 190 : 225) / Math.max(0.7, Math.min(1.5, camera.zoom)));
      const imgEl: ImageElement = {
        id: `stamp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type: 'image',
        x: wx - size / 2,
        y: wy - size / 2,
        width: size,
        height: size,
        src,
        label: language === 'ar' ? activeStamp.ar : activeStamp.en,
        stampId: activeStamp.id,
        opacity: 1,
      };
      commitElements([...currentPage.elements, imgEl]);
      soundEngine.playStampSound(activeStamp.soundKind);

      const stampLabel = language === 'ar' ? activeStamp.ar : activeStamp.en;
      if (activeStamp.soundKind === 'wrong') {
        recordHudMark('wrong', `✗ ${stampLabel}`, false, -5);
      } else if (activeStamp.soundKind === 'encourage') {
        recordHudMark('tryAgain', `🔄 ${stampLabel}`, false, 0);
      } else if (activeStamp.soundKind === 'check') {
        recordHudMark('correct', `✓ ${stampLabel}`, false, 10);
      } else if (activeStamp.soundKind === 'star') {
        recordHudMark('star', `⭐ ${stampLabel}`, false, 10);
      } else {
        recordHudMark('motivate', `✨ ${stampLabel}`, false, 15);
      }

      // Subtle tactile ring + sparkle feedback at the exact stamp position
      const sx = wx * camera.zoom + camera.panX;
      const sy = wy * camera.zoom + camera.panY;
      const ts = Date.now();
      particlesRef.current.push({
        id: `stamp-ring-${ts}`,
        kind: 'ring',
        x: sx,
        y: sy,
        vx: 0,
        vy: 0,
        size: 22,
        color: activeStamp.ringColor,
        rotation: 0,
        vr: 0,
        life: 0,
        maxLife: 28,
      });
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        particlesRef.current.push({
          id: `stamp-sp-${ts}-${i}`,
          kind: 'star',
          spriteKind: 'star',
          x: sx,
          y: sy,
          vx: Math.cos(ang) * 3.1,
          vy: Math.sin(ang) * 3.1,
          size: 14,
          color: activeStamp.ringColor,
          rotation: Math.random() * 360,
          vr: 6,
          life: 0,
          maxLife: 32,
        });
      }
      window.dispatchEvent(new Event('rhs-fx-wake'));
    },
    [activeStamp, viewFrozen, language, currentPage.elements, commitElements, camera, getSafeViewportMetrics, recordHudMark]
  );

  const handleClearBoardStamps = useCallback(() => {
    const remaining = currentPage.elements.filter((el) => !(el.type === 'image' && el.stampId));
    if (remaining.length !== currentPage.elements.length) {
      commitElements(remaining);
    }
  }, [currentPage.elements, commitElements]);

  const showClearCompleteNotice = useCallback(
    (mode: BoardEraserMode) => {
      if (mode === 'full') {
        showBoardNotice(
          language === 'ar'
            ? 'تم مسح كل ما هو موجود على السبورة بالكامل — يمكنك الضغط على تراجع للاستعادة.'
            : 'Cleared everything on the board — click Undo anytime to restore.',
          'info'
        );
      } else if (mode === 'pageFull') {
        showBoardNotice(
          language === 'ar'
            ? 'تم مسح الصفحة الحالية بالكامل — يمكنك الضغط على تراجع للاستعادة.'
            : 'Cleared the current page completely — click Undo anytime to restore.',
          'info'
        );
      } else if (mode === 'exceptBg') {
        showBoardNotice(
          language === 'ar'
            ? 'تم مسح جميع العناصر والرسومات مع الإبقاء على الخلفية — يمكنك الضغط على تراجع للاستعادة.'
            : 'Cleared all content while keeping the background — click Undo anytime to restore.',
          'info'
        );
      } else if (mode === 'pdfs') {
        showBoardNotice(
          language === 'ar'
            ? 'تم مسح كل ملفات وصفحات الـ PDF — يمكنك الضغط على تراجع للاستعادة.'
            : 'Cleared all PDF files and pages — click Undo anytime to restore.',
          'info'
        );
      } else {
        showBoardNotice(
          language === 'ar'
            ? 'تم مسح الكتابة والرسومات والنصوص والستيكرات مع الإبقاء على الخلفية والشبكة والقوالب.'
            : 'Cleared ink, text & stickers while keeping background, grid & templates.',
          'info'
        );
      }
    },
    [language, showBoardNotice]
  );

  // Execute the underlying board clear mutation (undo snapshot is always captured BEFORE the eraser sweep starts)
  const applyClearMode = useCallback(
    (mode: BoardEraserMode) => {
      userEditedBeforeHydrationRef.current = true;

      if (mode === 'full') {
        const freshPage = createInitialPage(1, darkMode);
        setPages([freshPage]);
        setCurrentPageIdx(0);
        setSelectedIds([]);
        setAnimatedPopups([]);
        setPendingBoardPdf(null);
        setPdfResetNonce((n) => n + 1);
        setCamera({ panX: 0, panY: 0, zoom: 1 });
        setRulerState((p) => ({ ...p, visible: false }));
        setProtractorState((p) => ({ ...p, visible: false }));
        setCompassState((p) => ({ ...p, visible: false }));
        setSetSquareState((p) => ({ ...p, visible: false }));
        if (roomId && !isRemoteChildRole) {
          sendWs({
            type: 'room:sync',
            pages: [{ ...freshPage, history: [[]], historyIndex: 0 }],
            currentPageIdx: 0,
            childCanWrite,
          });
        }
        return;
      }

      if (mode === 'pageFull') {
        const activeIdx = currentPageIdxRef.current;
        const activePage = pagesRef.current[activeIdx];
        setPages((prev) =>
          prev.map((pg, idx) =>
            idx === activeIdx
              ? {
                  ...pg,
                  elements: [],
                  history: [[]],
                  historyIndex: 0,
                  customBgSrc: undefined,
                  customBgBox: undefined,
                  customBgOpacity: 1,
                }
              : pg
          )
        );
        setSelectedIds([]);
        setCamera({ panX: 0, panY: 0, zoom: 1 });
        if (roomId && !isRemoteChildRole && activePage?.id) {
          sendWs({ type: 'page:elements', pageId: activePage.id, elements: [] });
          sendWs({
            type: 'page:meta',
            pageId: activePage.id,
            patch: { customBgSrc: undefined, customBgBox: undefined, customBgOpacity: 1 },
          });
        }
        return;
      }

      if (mode === 'exceptBg') {
        const nextPages = pagesRef.current.map((pg) => {
          if (pg.elements.length === 0) return pg;
          return {
            ...pg,
            elements: [],
            history: [[]],
            historyIndex: 0,
          };
        });
        setPages(nextPages);
        setSelectedIds([]);
        setAnimatedPopups([]);
        setRulerState((p) => ({ ...p, visible: false }));
        setProtractorState((p) => ({ ...p, visible: false }));
        setCompassState((p) => ({ ...p, visible: false }));
        setSetSquareState((p) => ({ ...p, visible: false }));
        if (roomId && !isRemoteChildRole) {
          sendWs({
            type: 'room:sync',
            pages: nextPages.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
            currentPageIdx: currentPageIdxRef.current,
            childCanWrite,
          });
        }
        return;
      }

      if (mode === 'pdfs') {
        const isPdfPage = (pg: BoardPage) => pg.id.startsWith('pdf-page-') || /^pdf\b/i.test(pg.name.trim());
        const isPdfElement = (el: BoardElement) =>
          el.type === 'image' && (el.label === 'PDF Page' || /\bpdf\b/i.test(el.label || ''));

        const prevPages = pagesRef.current;
        const currentId = prevPages[currentPageIdxRef.current]?.id;
        const filteredPages = prevPages
          .filter((pg) => !isPdfPage(pg))
          .map((pg) => {
            const remainingElements = pg.elements.filter((el) => !isPdfElement(el));
            if (remainingElements.length === pg.elements.length) return pg;
            return {
              ...pg,
              elements: remainingElements,
              history: [remainingElements],
              historyIndex: 0,
            };
          });

        let nextPages: BoardPage[];
        let nextIdx: number;
        if (filteredPages.length === 0) {
          nextPages = [createInitialPage(1, darkMode)];
          nextIdx = 0;
          setCamera({ panX: 0, panY: 0, zoom: 1 });
        } else {
          nextPages = filteredPages;
          const preservedIdx = currentId ? nextPages.findIndex((p) => p.id === currentId) : -1;
          nextIdx = preservedIdx >= 0 ? preservedIdx : Math.min(currentPageIdxRef.current, nextPages.length - 1);
        }

        setPages(nextPages);
        setCurrentPageIdx(nextIdx);
        setSelectedIds([]);
        setPendingBoardPdf(null);
        setPdfResetNonce((n) => n + 1);
        if (roomId && !isRemoteChildRole) {
          sendWs({
            type: 'room:sync',
            pages: nextPages.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
            currentPageIdx: nextIdx,
            childCanWrite,
          });
        }
        return;
      }

      // mode === 'drawings': clear pen strokes, shapes, text, sticky notes & stamps only
      // while preserving background, grid/lines, templates/PDFs, regular images & widgets.
      const isInkTextOrSticker = (el: BoardElement) =>
        el.type === 'stroke' ||
        el.type === 'shape' ||
        el.type === 'text' ||
        el.type === 'sticky' ||
        (el.type === 'image' && Boolean(el.stampId));

      const nextPages = pagesRef.current.map((pg) => {
        const remaining = pg.elements.filter((el) => !isInkTextOrSticker(el));
        if (remaining.length === pg.elements.length) return pg;
        return {
          ...pg,
          elements: remaining,
          history: [remaining],
          historyIndex: 0,
        };
      });
      const activeElements = nextPages[currentPageIdxRef.current]?.elements ?? [];
      setPages(nextPages);
      setSelectedIds((prev) => prev.filter((id) => activeElements.some((el) => el.id === id)));
      if (roomId && !isRemoteChildRole) {
        sendWs({
          type: 'room:sync',
          pages: nextPages.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
          currentPageIdx: currentPageIdxRef.current,
          childCanWrite,
        });
      }
    },
    [darkMode, roomId, isRemoteChildRole, sendWs, childCanWrite]
  );

  // Unified interactive giant chalkboard eraser launcher for EVERY clear action
  const startBoardEraserSweep = useCallback(
    (mode: BoardEraserMode) => {
      if (eraserSweepRef.current) return;
      pushClearSnapshot();
      setConfirmClear(false);
      setOpenMenu('none');
      eraserSweepCommittedRef.current = false;
      const nextSweep = { mode, id: ++eraserSweepSeqRef.current };
      eraserSweepRef.current = nextSweep;
      setEraserSweep(nextSweep);
    },
    [pushClearSnapshot]
  );

  const handleEraserCommitEarly = useCallback(() => {
    const active = eraserSweepRef.current;
    if (!active || eraserSweepCommittedRef.current) return;
    eraserSweepCommittedRef.current = true;
    applyClearMode(active.mode);
  }, [applyClearMode]);

  const handleEraserSweepComplete = useCallback(
    (_skipped: boolean) => {
      const active = eraserSweepRef.current;
      if (!active) return;
      if (!eraserSweepCommittedRef.current) {
        eraserSweepCommittedRef.current = true;
        applyClearMode(active.mode);
      }
      eraserSweepRef.current = null;
      setEraserSweep(null);
      showClearCompleteNotice(active.mode);
    },
    [applyClearMode, showClearCompleteNotice]
  );

  // Clear EVERYTHING on the whiteboard: all pages, PDFs, files, images, text, drawings, stamps, stickers, themes & overlays
  const handleClearEntireBoard = useCallback(() => {
    startBoardEraserSweep('full');
  }, [startBoardEraserSweep]);

  // Clear everything EXCEPT backgrounds (keeps page colors, lines, grids, themes & custom background images)
  const handleClearExceptBackground = useCallback(() => {
    startBoardEraserSweep('exceptBg');
  }, [startBoardEraserSweep]);

  // Clear all PDF pages & PDF elements from the board and PDF book viewer
  const handleClearAllPdfs = useCallback(() => {
    startBoardEraserSweep('pdfs');
  }, [startBoardEraserSweep]);

  // Clear all writing, drawings, text & stickers across the board while keeping backgrounds, grids & templates
  const handleClearAllDrawings = useCallback(() => {
    startBoardEraserSweep('drawings');
  }, [startBoardEraserSweep]);

  // Clear current page completely (quick clear button) using the same giant eraser animation
  const handleClearCurrentPage = useCallback(() => {
    startBoardEraserSweep('pageFull');
  }, [startBoardEraserSweep]);

  const animatedDismissTimersRef = useRef<Map<string, number>>(new Map());

  const scheduleAnimatedDismiss = useCallback((instanceId: string, delayMs = 6000) => {
    const existing = animatedDismissTimersRef.current.get(instanceId);
    if (existing !== undefined) window.clearTimeout(existing);
    const tid = window.setTimeout(() => {
      animatedDismissTimersRef.current.delete(instanceId);
      setAnimatedPopups((prev) => prev.filter((item) => item.instanceId !== instanceId));
    }, delayMs);
    animatedDismissTimersRef.current.set(instanceId, tid);
  }, []);

  const handleTriggerAnimatedSticker = useCallback(
    (st: AnimatedStickerDef, prefer3D = false) => {
      soundEngine.playStickerEffect(st.soundKind);
      const instanceId = `anim-${st.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const is3D = Boolean(prefer3D);
      setAnimatedPopups((prev) => [...prev.slice(-1), { instanceId, sticker: st, is3D }]);
      scheduleAnimatedDismiss(instanceId, is3D ? 10000 : 6500);
    },
    [scheduleAnimatedDismiss]
  );

  const insertStickyNote = () => {
    soundEngine.playClick();
    const { availWorldW, availWorldH, centerWorldX, centerWorldY } = getSafeViewportMetrics();
    const w = Math.max(180, Math.min(280, Math.round(availWorldW * 0.82)));
    const h = Math.max(150, Math.min(220, Math.round(availWorldH * 0.62)));
    const cx = centerWorldX - w / 2;
    const cy = centerWorldY - h / 2;
    const note: StickyNoteElement = {
      id: `note-${Date.now()}`,
      type: 'sticky',
      x: cx,
      y: cy,
      width: w,
      height: h,
      text: '',
      bgColor: '#FEF08A',
      textColor: '#1E293B',
      opacity: 1,
    };
    commitElements([...currentPage.elements, note]);
  };

  const insertBoardText = (txt: string) => {
    const { isCompact, availWorldW, centerWorldX, centerWorldY } = getSafeViewportMetrics();
    const hasArabic = /[\u0600-\u06FF]/.test(txt);
    const fSize = isCompact ? (hasArabic ? 26 : 23) : hasArabic ? 36 : 32;
    const charW = fSize * 0.68;
    const maxW = Math.max(200, Math.round(availWorldW * 0.86));
    const lines = txt.split('\n');
    const longestLine = Math.max(...lines.map((l) => l.length), 6);
    const w = Math.min(maxW, Math.max(isCompact ? 180 : 260, Math.round(longestLine * charW + 32)));
    const wrappedLines = lines.reduce(
      (sum, ln) => sum + Math.max(1, Math.ceil((Math.max(1, ln.length) * charW) / Math.max(120, w - 24))),
      0
    );
    const h = Math.max(68, Math.round(wrappedLines * fSize * 1.45 + 24));
    const cx = centerWorldX - w / 2;
    const cy = centerWorldY - h / 2;
    commitElements([
      ...currentPage.elements,
      {
        id: `txt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type: 'text',
        x: cx,
        y: cy,
        width: w,
        height: h,
        text: txt,
        fontSize: fSize,
        fontFamily: hasArabic ? 'Cairo, sans-serif' : 'Plus Jakarta Sans, sans-serif',
        color: darkMode ? '#F8FAFC' : '#0F172A',
        bgColor: 'transparent',
        opacity: 1,
        align: 'center',
      },
    ]);
  };

  // Clipboard Paste (Ctrl+V) for images or copied board elements
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      const items = e.clipboardData?.items;
      let handledImage = false;
      if (items) {
        for (const item of Array.from(items)) {
          if (item.type.startsWith('image/')) {
            const blob = item.getAsFile();
            if (!blob) continue;
            handledImage = true;
            optimizeImageBlob(blob, { maxDimension: 2048, quality: 0.91 })
              .then(({ dataUrl, width, height }) => {
                const maxW = 540;
                const ratio = width > maxW ? maxW / width : 1;
                insertImageDataUrl(dataUrl, width * ratio, height * ratio);
              })
              .catch(() => {
                showBoardNotice(language === 'ar' ? 'تعذر لصق الصورة.' : 'Could not paste image.');
              });
            e.preventDefault();
            break;
          }
        }
      }
      if (!handledImage && copiedElementsRef.current.length > 0) {
        handlePasteCopied();
        e.preventDefault();
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [insertImageDataUrl, handlePasteCopied]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;

      const isLocked = isRemoteChildRole && !childCanWrite;

      if (e.key === 'Escape') {
        if (duaModalMode) { setDuaModalMode(null); return; }
        if (showSharePresentGuide) { setShowSharePresentGuide(false); return; }
        if (activeStamp) { setActiveStamp(null); return; }
        if (showShortcuts) { setShowShortcuts(false); return; }
        if (showAmbientAudio) { setShowAmbientAudio(false); return; }
        if (showShareModal) { setShowShareModal(false); return; }
        if (gamesModal.open) { setGamesModal((s) => ({ ...s, open: false })); return; }
        if (subjectFolderModal.open) { setSubjectFolderModal((s) => ({ ...s, open: false })); return; }
        if (showBeadCounter3D) { setShowBeadCounter3D(false); return; }
        if (libraryHub.open) { setLibraryHub((s) => ({ ...s, open: false })); return; }
        if (showPdfModal) { setShowPdfModal(false); return; }
        if (showWebEmbed) { setShowWebEmbed(false); return; }
        if (openMenu !== 'none') { setOpenMenu('none'); return; }
        if (confirmClear) { setConfirmClear(false); return; }
        if (selectedIds.length > 0) { setSelectedIds([]); return; }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (!isLocked) {
          if (e.shiftKey) handleRedo();
          else handleUndo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        if (!isLocked) handleRedo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        if (!isLocked) handleDuplicateSelected();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleCopySelected();
        }
        return;
      }

      if (
        (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
        activeTool === 'select' &&
        selectedIds.length > 0 &&
        !isLocked
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        commitElements(
          currentPage.elements.map((el) => {
            if (!selectedIds.includes(el.id) || el.locked) return el;
            if (el.type === 'stroke') {
              return {
                ...el,
                points: el.points.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })),
              };
            }
            return { ...el, x: el.x + dx, y: el.y + dy };
          })
        );
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (!isLocked) handleDeleteSelected();
        return;
      }

      if (e.key === 'Home') {
        e.preventDefault();
        setCamera({ panX: 0, panY: 0, zoom: 1 });
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === 'v') setActiveTool('select');
      else if (k === 'h') setActiveTool('hand');
      else if (k === 'p') setActiveTool('pen');
      else if (k === 'e') setActiveTool('objectEraser');
      else if (k === 'l') { setActiveTool('shape'); setActiveShape('line'); }
      else if (k === 'a') { setActiveTool('shape'); setActiveShape('arrow'); }
      else if (k === 'r') { setActiveTool('shape'); setActiveShape('rectangle'); }
      else if (k === 'c') { setActiveTool('shape'); setActiveShape('circle'); }
      else if (k === 't') setActiveTool('text');
      else if (k === 'k') setActiveTool('laser');
      else if (k === 's') setShowSpotlight((v) => !v);
      else if (k === 'g') setShowMagnifier((v) => !v);
      else if (k === 'n') setShowTimer((v) => !v);
      else if (e.key === '?') setShowShortcuts((v) => !v);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleUndo,
    handleRedo,
    handleDeleteSelected,
    handleDuplicateSelected,
    handleCopySelected,
    activeTool,
    selectedIds,
    currentPage.elements,
    commitElements,
    isRemoteChildRole,
    childCanWrite,
    activeStamp,
    showShortcuts,
    showAmbientAudio,
    showShareModal,
    showSharePresentGuide,
    duaModalMode,
    gamesModal.open,
    subjectFolderModal.open,
    showBeadCounter3D,
    libraryHub.open,
    showPdfModal,
    showWebEmbed,
    openMenu,
    confirmClear,
  ]);

  // Cleanup celebration timers on unmount
  useEffect(() => {
    const timers = celebrateTimersRef.current;
    return () => {
      timers.forEach((tid) => window.clearTimeout(tid));
      timers.clear();
    };
  }, []);

  // Keep independent 3D effects audio mute strictly isolated from mic & screen-share audio
  const handleToggleEffectsMuted = useCallback(() => {
    setEffectsMuted((prev) => {
      const next = !prev;
      effects3DAudio.setMuted(next);
      saveEffectsAudioMuted(next);
      return next;
    });
  }, []);

  const handleChangeEffectsQuality = useCallback((q: ThreeEffectQuality) => {
    setEffectsQuality(q);
    saveEffects3DQuality(q);
  }, []);

  // Legacy 2D fallback used ONLY when WebGL is unavailable on the device
  const triggerLegacyEffectFallback = useCallback((kind: VisualEffectKind) => {
    const w = canvasSizeRef.current.width;
    const h = canvasSizeRef.current.height;
    const palette = ['#0EA5E9', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6', '#EF4444'];
    const ts = Date.now();
    const stageKind = normalizeCelebrationKind(kind);
    if (stageKind) {
      const meta = getCelebrationEffectMeta(stageKind);
      const burstId = `celeb-${stageKind}-${ts}-${Math.random().toString(36).slice(2, 6)}`;
      setCelebrationBursts((prev) => [...prev.slice(-3), { id: burstId, kind: stageKind }]);
      const tid = window.setTimeout(() => {
        celebrateTimersRef.current.delete(burstId);
        setCelebrationBursts((prev) => prev.filter((item) => item.id !== burstId));
      }, meta.durationMs);
      celebrateTimersRef.current.set(burstId, tid);
    }

    if (
      kind === 'rocket' ||
      kind === 'airplane' ||
      kind === 'bubbles' ||
      kind === 'butterflies' ||
      kind === 'cars' ||
      kind === 'applause' ||
      kind === 'trophy'
    ) {
      if (kind === 'trophy') {
        for (let i = 0; i < 28; i++) {
          particlesRef.current.push({
            id: `fx-tr-${ts}-${i}`,
            kind: 'sparkle',
            spriteKind: 'star',
            x: w * (0.14 + Math.random() * 0.72),
            y: h * (0.25 + Math.random() * 0.45),
            vx: (Math.random() - 0.5) * 4.5,
            vy: -(1.6 + Math.random() * 3.2),
            size: 16 + Math.random() * 10,
            color: i % 2 === 0 ? '#FACC15' : '#F59E0B',
            rotation: Math.random() * 360,
            vr: (Math.random() - 0.5) * 8,
            life: 0,
            maxLife: 85 + Math.random() * 40,
          });
        }
        window.dispatchEvent(new Event('rhs-fx-wake'));
      }
      return;
    }

    const meta = getCelebrationEffectMeta(kind);
    const count = 28;
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        id: `fx-${ts}-${i}`,
        kind: kind === 'confetti' ? 'confetti' : 'sparkle',
        x: w * (0.15 + Math.random() * 0.7),
        y: h * (0.2 + Math.random() * 0.5),
        vx: (Math.random() - 0.5) * 6,
        vy: -(1.5 + Math.random() * 3.5),
        size: 18 + Math.random() * 14,
        color: meta.palette[i % meta.palette.length] || palette[i % palette.length],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 6,
        life: 0,
        maxLife: 95 + Math.random() * 40,
        emoji: meta.emoji,
      });
    }
    window.dispatchEvent(new Event('rhs-fx-wake'));
  }, []);

  // Visual & Audio Effects Spawner — Shared 3D Engine + Independent Cached Audio
  const triggerEffect = useCallback(
    (kind: VisualEffectKind, broadcast = true) => {
      const normalized = normalizeCelebrationKind(String(kind)) ?? 'applause';
      if (broadcast) {
        setLastCelebrationEffect(normalized);
        saveLastCelebrationEffect(normalized);
        sendWs({ type: 'effect:trigger', kind: normalized });
      }
      // Play independent cached effect SFX (respects dedicated Mute/Unmute only)
      effects3DAudio.play(normalized);
      // Play realistic shared 3D effect above board (auto-disposes & stops loop after 2–4s)
      if (threeEffectsRef.current) {
        threeEffectsRef.current.play(normalized, effectsQuality);
      } else {
        triggerLegacyEffectFallback(normalized);
      }
    },
    [sendWs, effectsQuality, triggerLegacyEffectFallback]
  );

  const handleSelectCelebrationEffect = useCallback(
    (id: CelebrationEffectId) => {
      setLastCelebrationEffect(id);
      saveLastCelebrationEffect(id);
      triggerEffect(id);
    },
    [triggerEffect]
  );

  const handleInteractCelebrationBurst = useCallback((burstId: string) => {
    const existing = celebrateTimersRef.current.get(burstId);
    if (existing !== undefined) {
      window.clearTimeout(existing);
    }
    const tid = window.setTimeout(() => {
      celebrateTimersRef.current.delete(burstId);
      setCelebrationBursts((prev) => prev.filter((item) => item.id !== burstId));
    }, 3400);
    celebrateTimersRef.current.set(burstId, tid);
  }, []);

  // Live Collaborative WebSocket Room Effect
  useEffect(() => {
    if (!roomId) {
      wsRef.current?.close();
      wsRef.current = null;
      setWsConnected(false);
      setRoomParticipants([]);
      return;
    }

    let cancelled = false;
    let reconnectTimer: number | null = null;

    const connect = () => {
      if (cancelled) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const role = isRemoteChildRole ? 'child' : 'teacher';
      const displayName = isRemoteChildRole
        ? language === 'ar'
          ? 'الطفل'
          : 'Student'
        : "Tr. Radwa El-Shafe'y";
      const wsUrl = `${proto}//${window.location.host}/ws-board?room=${encodeURIComponent(
        roomId
      )}&role=${role}&clientId=${encodeURIComponent(clientIdRef.current)}&name=${encodeURIComponent(displayName)}`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        setWsConnected(true);
        if (!isRemoteChildRole) {
          ws.send(
            JSON.stringify({
              type: 'room:sync',
              pages: pagesRef.current.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
              currentPageIdx: currentPageIdxRef.current,
              childCanWrite: childCanWriteRef.current,
            })
          );
        }
      };

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as { type: string; [key: string]: unknown };
          if (msg.type === 'room:init' || msg.type === 'room:sync') {
            if (Array.isArray(msg.participants)) {
              setRoomParticipants(msg.participants as RoomParticipant[]);
            }
            if (typeof msg.childCanWrite === 'boolean') {
              setChildCanWrite(msg.childCanWrite);
            }
            const incomingPages = msg.pages as BoardPage[] | undefined;
            if (incomingPages && incomingPages.length > 0 && (isRemoteChildRole || msg.type === 'room:sync')) {
              isApplyingRemoteRef.current = true;
              setPages(
                incomingPages.map((p) => ({
                  ...p,
                  history: Array.isArray(p.history) && p.history.length > 0 ? p.history : [p.elements || []],
                  historyIndex: typeof p.historyIndex === 'number' ? p.historyIndex : 0,
                }))
              );
              if (typeof msg.currentPageIdx === 'number') {
                setCurrentPageIdx(msg.currentPageIdx);
              }
              setTimeout(() => {
                isApplyingRemoteRef.current = false;
              }, 0);
            }
          } else if (msg.type === 'room:presence') {
            if (Array.isArray(msg.participants)) {
              setRoomParticipants(msg.participants as RoomParticipant[]);
            }
            if (typeof msg.childCanWrite === 'boolean') {
              setChildCanWrite(msg.childCanWrite);
            }
          } else if (msg.type === 'permission:set') {
            setChildCanWrite(Boolean(msg.childCanWrite));
          } else if (msg.type === 'page:nav') {
            if (typeof msg.currentPageIdx === 'number') {
              setCurrentPageIdx(msg.currentPageIdx);
            }
          } else if (msg.type === 'page:meta') {
            const pid = String(msg.pageId || '');
            const patch = msg.patch as Partial<BoardPage> | undefined;
            if (pid && patch) {
              setPages((prev) => prev.map((pg) => (pg.id === pid ? { ...pg, ...patch } : pg)));
            }
          } else if (msg.type === 'page:elements') {
            const pid = String(msg.pageId || '');
            const els = msg.elements as BoardElement[] | undefined;
            if (pid && Array.isArray(els)) {
              isApplyingRemoteRef.current = true;
              setPages((prev) =>
                prev.map((pg) =>
                  pg.id === pid ? { ...pg, elements: els, history: [...pg.history.slice(-20), els], historyIndex: Math.min(20, pg.history.length) } : pg
                )
              );
              setTimeout(() => {
                isApplyingRemoteRef.current = false;
              }, 0);
            }
          } else if (msg.type === 'element:add') {
            const pid = String(msg.pageId || '');
            const el = msg.element as BoardElement | undefined;
            if (pid && el?.id) {
              setPages((prev) =>
                prev.map((pg) =>
                  pg.id === pid && !pg.elements.some((x) => x.id === el.id)
                    ? { ...pg, elements: [...pg.elements, el] }
                    : pg
                )
              );
            }
          } else if (msg.type === 'cursor:move') {
            const cid = String(msg.clientId || '');
            if (!cid || cid === clientIdRef.current) return;
            const rc: RemoteCursor = {
              clientId: cid,
              role: msg.role === 'teacher' ? 'teacher' : 'child',
              name: String(msg.name || 'Student'),
              x: Number(msg.x || 0),
              y: Number(msg.y || 0),
              color: String(msg.color || '#E11D48'),
              updatedAt: Date.now(),
            };
            setRemoteCursors((prev) => {
              const now = Date.now();
              const filtered = prev.filter((c) => c.clientId !== cid && now - c.updatedAt < 4000);
              return [...filtered, rc];
            });
          } else if (msg.type === 'effect:trigger') {
            triggerEffect(msg.kind as VisualEffectKind, false);
          }
        } catch {
          // ignore invalid frame
        }
      };

      ws.onclose = () => {
        if (cancelled) return;
        setWsConnected(false);
        reconnectTimer = window.setTimeout(connect, 2000);
      };
    };

    const handleOnlineReconnect = () => {
      if (cancelled) return;
      if (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED) {
        if (reconnectTimer) window.clearTimeout(reconnectTimer);
        connect();
      }
    };

    window.addEventListener('online', handleOnlineReconnect);
    connect();
    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnlineReconnect);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [roomId, isRemoteChildRole, language, triggerEffect]);

  // Once local IndexedDB hydration completes, push latest teacher workspace if room socket connected earlier
  useEffect(() => {
    if (
      !isRemoteChildRole &&
      roomId &&
      workspaceHydrated &&
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN
    ) {
      wsRef.current.send(
        JSON.stringify({
          type: 'room:sync',
          pages: pagesRef.current.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
          currentPageIdx: currentPageIdxRef.current,
          childCanWrite: childCanWriteRef.current,
        })
      );
    }
  }, [isRemoteChildRole, roomId, workspaceHydrated]);

  // Prune stale remote cursors
  useEffect(() => {
    if (remoteCursors.length === 0) return;
    const tmr = window.setInterval(() => {
      const now = Date.now();
      setRemoteCursors((prev) => prev.filter((c) => now - c.updatedAt < 3500));
    }, 1500);
    return () => window.clearInterval(tmr);
  }, [remoteCursors.length]);

  const computeWorldBox = useCallback(
    (natW: number, natH: number) => {
      const viewW = Math.max(260, canvasSizeRef.current.width || window.innerWidth || 1024);
      const viewH = Math.max(260, canvasSizeRef.current.height || window.innerHeight || 720);
      const isCompact = viewW < 640;
      const padX = isCompact ? 12 : 28;
      const padTop = isCompact ? 14 : 18;
      const padBottom = isChildMode || uiCollapsed ? 18 : isCompact ? 82 : 76;
      const maxW = Math.max(200, viewW - padX * 2);
      const maxH = Math.max(180, viewH - padTop - padBottom);
      const ratio = Math.min(maxW / Math.max(1, natW), maxH / Math.max(1, natH));
      const width = Math.round(natW * ratio);
      const height = Math.round(natH * ratio);
      return {
        x: Math.round((viewW - width) / 2),
        y: Math.round(padTop + (maxH - height) / 2),
        width,
        height,
      };
    },
    [isChildMode, uiCollapsed]
  );

  // Page management
  const addPage = () => {
    userEditedBeforeHydrationRef.current = true;
    soundEngine.playClick();
    const newPg = createInitialPage(pages.length + 1, darkMode, themePalette.boardBg);
    const nextPages = [...pages, newPg];
    const nextIdx = pages.length;
    setPages(nextPages);
    setCurrentPageIdx(nextIdx);
    setSelectedIds([]);
    if (roomId && !isRemoteChildRole) {
      sendWs({
        type: 'room:sync',
        pages: nextPages.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
        currentPageIdx: nextIdx,
        childCanWrite,
      });
    }
  };

  const duplicatePage = () => {
    userEditedBeforeHydrationRef.current = true;
    soundEngine.playClick();
    const copy: BoardPage = {
      ...JSON.parse(JSON.stringify(currentPage)),
      id: `page-${Date.now()}`,
      name: `Page-${pages.length + 1}`,
    };
    const next = [...pages];
    next.splice(currentPageIdx + 1, 0, copy);
    const nextIdx = currentPageIdx + 1;
    setPages(next);
    setCurrentPageIdx(nextIdx);
    if (roomId && !isRemoteChildRole) {
      sendWs({
        type: 'room:sync',
        pages: next.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
        currentPageIdx: nextIdx,
        childCanWrite,
      });
    }
  };

  const deletePage = () => {
    if (pages.length <= 1) return;
    userEditedBeforeHydrationRef.current = true;
    const next = pages.filter((_, idx) => idx !== currentPageIdx);
    const nextIdx = Math.max(0, currentPageIdx - 1);
    setPages(next);
    setCurrentPageIdx(nextIdx);
    setSelectedIds([]);
    if (roomId && !isRemoteChildRole) {
      sendWs({
        type: 'room:sync',
        pages: next.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
        currentPageIdx: nextIdx,
        childCanWrite,
      });
    }
  };

  const updateCurrentPageMeta = (patch: Partial<BoardPage>) => {
    userEditedBeforeHydrationRef.current = true;
    const targetId = currentPage.id;
    setPages((prev) => prev.map((pg, idx) => (idx === currentPageIdx ? { ...pg, ...patch } : pg)));
    if (roomId && !isRemoteChildRole) {
      sendWs({ type: 'page:meta', pageId: targetId, patch });
    }
  };

  const handleToggleDarkMode = () => {
    const nextDark = !darkMode;
    const prevPal = darkMode ? activeTheme.night : activeTheme.day;
    const nextPal = nextDark ? activeTheme.night : activeTheme.day;
    setDarkMode(nextDark);
    if (!currentPage.customBgSrc && currentPage.kidsTheme === 'none') {
      updateCurrentPageMeta({ backgroundColor: nextPal.boardBg });
      if (
        color === prevPal.defaultInkColor ||
        color === '#0F172A' ||
        color === '#F8FAFC' ||
        prevPal.isDarkSurface !== nextPal.isDarkSurface
      ) {
        setColor(nextPal.defaultInkColor);
      }
    }
  };

  const handleSelectInteractiveTheme = (nextTheme: InteractiveThemeDef) => {
    const prevPal = darkMode ? activeTheme.night : activeTheme.day;
    const nextPal = darkMode ? nextTheme.night : nextTheme.day;
    setInteractiveThemeId(nextTheme.id);
    soundEngine.setThemeSoundProfile(nextTheme.id);
    soundEngine.playThemePreview(nextTheme.id);

    if (themeAmbientAudioEnabled && !soundMuted) {
      if (nextTheme.ambientChannel) {
        ambientAudio.selectSoloChannel(nextTheme.ambientChannel);
        themeStartedAmbientRef.current = nextTheme.ambientChannel;
      } else if (themeStartedAmbientRef.current) {
        ambientAudio.stop();
        themeStartedAmbientRef.current = null;
      }
    }

    const knownDefaultInks = new Set<string>(['#0F172A', '#F8FAFC']);
    INTERACTIVE_THEMES.forEach((th) => {
      knownDefaultInks.add(th.day.defaultInkColor);
      knownDefaultInks.add(th.night.defaultInkColor);
    });
    customCartoonThemes.forEach((c) => {
      knownDefaultInks.add(c.theme.day.defaultInkColor);
      knownDefaultInks.add(c.theme.night.defaultInkColor);
    });

    if (!currentPage.customBgSrc && currentPage.kidsTheme === 'none') {
      const needsOpacityReset =
        typeof currentPage.backgroundOpacity !== 'number' ||
        !Number.isFinite(currentPage.backgroundOpacity) ||
        currentPage.backgroundOpacity <= 0.01;
      updateCurrentPageMeta({
        backgroundColor: nextPal.boardBg,
        ...(needsOpacityReset ? { backgroundOpacity: 1 } : {}),
      });
      if (
        knownDefaultInks.has(color) ||
        color === prevPal.defaultInkColor ||
        prevPal.isDarkSurface !== nextPal.isDarkSurface
      ) {
        setColor(nextPal.defaultInkColor);
      }
    }
  };

  const handleSaveCustomCartoonTheme = (entry: StoredCustomCartoonTheme) => {
    setCustomCartoonThemes((prev) => {
      const filtered = prev.filter((item) => item.theme.id !== entry.theme.id);
      const next = [entry, ...filtered];
      registerCustomInteractiveThemes(next.map((c) => c.theme));
      saveCustomCartoonThemes(next);
      return next;
    });
  };

  const handleDeleteCustomCartoonTheme = (themeId: string) => {
    setCustomCartoonThemes((prev) => {
      const next = prev.filter((item) => item.theme.id !== themeId);
      registerCustomInteractiveThemes(next.map((c) => c.theme));
      saveCustomCartoonThemes(next);
      return next;
    });
    if (interactiveThemeId === themeId) {
      handleSelectInteractiveTheme(INTERACTIVE_THEMES[0]);
    }
  };

  const handleResetDefaultTheme = () => {
    handleSelectInteractiveTheme(INTERACTIVE_THEMES[0]);
  };

  const handleUpdateTeacherCharSettings = (patch: Partial<TeacherCharacterSettings>) => {
    setTeacherCharSettings((prev) => {
      const next = { ...prev, ...patch };
      saveTeacherCharacterSettings(next);
      return next;
    });
  };

  const handleTriggerTeacherPose = (pose: TeacherCharacterPoseDef) => {
    setTeacherCharPopup({
      instanceId: `tchar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pose,
      startedAt: Date.now(),
    });
    playTeacherPoseSound(pose, teacherCharSettings.soundEnabled && !soundMuted);
  };

  const playKids3DSound = (kind: Kids3DItemDef['sound']) => {
    if (soundMuted) return;
    if (kind === 'applause') soundEngine.playApplause();
    else if (kind === 'celebrate') soundEngine.playCelebration();
    else if (kind === 'magic') soundEngine.playStickerSound('magic');
    else if (kind === 'laugh') soundEngine.playStickerSound('laugh');
    else if (kind === 'check') soundEngine.playCheck();
    else if (kind === 'boost') soundEngine.playStickerSound('boost');
    else soundEngine.playStar();
  };

  const handleSpawnKids3DSticker = (item: Kids3DItemDef, pose?: Kids3DPoseId) => {
    const offset = (placedKids3D.length % 5) * 6 - 12;
    const newItem: PlacedKids3DSticker = {
      instanceId: `k3d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemId: item.id,
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      accent: item.accent,
      pose: pose || item.defaultPose || 'welcome',
      x: Math.max(18, Math.min(82, 50 + offset)),
      y: Math.max(22, Math.min(72, 46 + (placedKids3D.length % 3) * 5 - 5)),
      scale: item.isCharacter ? 1.15 : 1.05,
      rotation: 0,
      pinned: true,
      isCharacter: Boolean(item.isCharacter),
      sound: item.sound,
      motion: item.motion,
      customDataUrl: item.customDataUrl,
      createdAt: Date.now(),
    };
    setPlacedKids3D((prev) => {
      const next = [...prev.slice(-11), newItem];
      savePlacedKids3D(next);
      return next;
    });
    playKids3DSound(item.sound);
  };

  const handleUpdateKids3DItem = (instanceId: string, patch: Partial<PlacedKids3DSticker>) => {
    setPlacedKids3D((prev) => {
      const next = prev.map((it) => (it.instanceId === instanceId ? { ...it, ...patch } : it));
      savePlacedKids3D(next);
      return next;
    });
  };

  const handleRemoveKids3DItem = (instanceId: string) => {
    setPlacedKids3D((prev) => {
      const next = prev.filter((it) => it.instanceId !== instanceId);
      savePlacedKids3D(next);
      return next;
    });
  };

  const handleDockKids3DItem = (item: PlacedKids3DSticker) => {
    setDockedKids3D((prev) => {
      const filtered = prev.filter((d) => d.itemId !== item.itemId);
      const next: DockedKids3DItem[] = [
        ...filtered,
        {
          itemId: item.itemId,
          pose: item.pose,
          nameAr: item.nameAr,
          nameEn: item.nameEn,
          accent: item.accent,
          customDataUrl: item.customDataUrl,
        },
      ];
      saveDockedKids3D(next);
      return next;
    });
    handleRemoveKids3DItem(item.instanceId);
  };

  const handleClearAllKids3D = () => {
    setPlacedKids3D([]);
    savePlacedKids3D([]);
  };

  const handleSpawnFromKids3DDock = (docked: DockedKids3DItem) => {
    handleSpawnKids3DSticker(
      {
        id: docked.itemId,
        category: docked.customDataUrl ? 'custom' : 'core',
        nameAr: docked.nameAr,
        nameEn: docked.nameEn,
        badgeAr: '',
        badgeEn: '',
        accent: docked.accent,
        secondary: docked.accent,
        keywords: [],
        motion: 'walk-wave',
        sound: 'star',
        isCharacter: docked.itemId.startsWith('char-'),
        customDataUrl: docked.customDataUrl,
      },
      docked.pose
    );
  };

  const handleUnpinKids3DItem = (instanceId: string) => {
    setPlacedKids3D((prev) => {
      const next = prev.map((it) => (it.instanceId === instanceId ? { ...it, pinned: false } : it));
      savePlacedKids3D(next);
      return next;
    });
  };

  const handleRemoveFromKids3DDock = (itemId: string) => {
    setDockedKids3D((prev) => {
      const next = prev.filter((d) => d.itemId !== itemId);
      saveDockedKids3D(next);
      return next;
    });
  };

  const handleClearAllDockedKids3D = () => {
    setDockedKids3D([]);
    saveDockedKids3D([]);
  };

  const handleUpdateCartoonBgPrefs = (patch: Partial<MovieCartoonBgPrefs>) => {
    setCartoonBgPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveMovieCartoonBgPrefs(next);
      return next;
    });
  };

  const handleUpdateAmbientFxPrefs = (patch: Partial<AmbientParticlePrefs>) => {
    setAmbientFxPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveAmbientParticlePrefs(next);
      return next;
    });
  };

  const handleToggleCycleCartoonOnly = () => {
    const turningOn = !(cartoonBgPrefs.cycleCartoonOnly && ambientColorFlow);
    handleUpdateCartoonBgPrefs({ cycleCartoonOnly: turningOn });
    if (turningOn) {
      if (!ambientColorFlow) setAmbientColorFlow(true);
      const curTheme = pagesRef.current[currentPageIdxRef.current]?.kidsTheme;
      if (!curTheme || !isMovieCartoonBg(curTheme)) {
        const firstId = cartoonBgPrefs.selectedId || MOVIE_CARTOON_BG_IDS[0];
        updateCurrentPageMeta({ kidsTheme: firstId });
        handleUpdateCartoonBgPrefs({ selectedId: firstId, cycleCartoonOnly: true });
      }
    }
  };

  // Auto-cycle through 3D Movie Cartoon Backgrounds every 10 seconds when enabled alongside 10s Flow
  useEffect(() => {
    if (!ambientColorFlow || !cartoonBgPrefs.cycleCartoonOnly) return;
    const id = window.setInterval(() => {
      const activeIdx = currentPageIdxRef.current;
      const pg = pagesRef.current[activeIdx];
      if (!pg) return;
      const curPos = MOVIE_CARTOON_BG_IDS.indexOf(pg.kidsTheme);
      const nextTheme = MOVIE_CARTOON_BG_IDS[(curPos + 1) % MOVIE_CARTOON_BG_IDS.length];
      setPages((prevPages) =>
        prevPages.map((p, idx) => (idx === activeIdx ? { ...p, kidsTheme: nextTheme } : p))
      );
      setCartoonBgPrefs((prevPrefs) => {
        const nextPrefs = { ...prevPrefs, selectedId: nextTheme };
        saveMovieCartoonBgPrefs(nextPrefs);
        return nextPrefs;
      });
    }, 10000);
    return () => window.clearInterval(id);
  }, [ambientColorFlow, cartoonBgPrefs.cycleCartoonOnly]);

  const handleToggleThemeAmbientAudio = () => {
    const next = !themeAmbientAudioEnabled;
    setThemeAmbientAudioEnabled(next);
    if (!next) {
      if (themeStartedAmbientRef.current) {
        ambientAudio.stop();
        themeStartedAmbientRef.current = null;
      }
    } else if (!soundMuted && activeTheme.ambientChannel) {
      ambientAudio.selectSoloChannel(activeTheme.ambientChannel);
      themeStartedAmbientRef.current = activeTheme.ambientChannel;
    }
  };

  const handleChangeThemeAudioVolume = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setThemeAudioVolume(clamped);
    ambientAudio.setVolume(clamped);
    soundEngine.setThemeSoundVolume(clamped);
  };

  // Attach Custom Image Background directly to Current Board Page (HD crisp & lightweight)
  const handleUploadCustomBg = (file: File) => {
    optimizeImageBlob(file, { maxDimension: 2200, quality: 0.91 })
      .then(({ dataUrl, width, height }) => {
        const box = computeWorldBox(width, height);
        updateCurrentPageMeta({
          customBgSrc: dataUrl,
          customBgFit: 'contain',
          customBgOpacity: 1,
          customBgBox: box,
          kidsTheme: 'none',
        });
        setCamera({ panX: 0, panY: 0, zoom: 1 });
        soundEngine.playCheck();
      })
      .catch(() => {
        showBoardNotice(language === 'ar' ? 'تعذر قراءة أو تجهيز صورة الخلفية.' : 'Could not process the background image.');
      });
  };

  // Import array of rendered PDF pages as locked interactive whiteboard backgrounds
  const handleImportRenderedPdfPages = useCallback(
    (
      pagesData: Array<{ dataUrl: string; width: number; height: number }>,
      startOffset = 0,
      pageLabels?: number[]
    ) => {
      if (pagesData.length === 0) return;
      userEditedBeforeHydrationRef.current = true;
      const newPages: BoardPage[] = pagesData.map((pd, i) => {
        const docPageNum = pageLabels?.[i] ?? i + 1;
        return {
          id: `pdf-page-${Date.now()}-${i}`,
          name: `PDF ص${docPageNum}`,
          elements: [],
          backgroundColor: darkMode ? '#0F172A' : '#F8FAFC',
          layout: 'blank',
          kidsTheme: 'none',
          customBgSrc: pd.dataUrl,
          customBgFit: 'contain',
          customBgOpacity: 1,
          customBgBox: computeWorldBox(pd.width, pd.height),
          history: [[]],
          historyIndex: 0,
        };
      });

      const currentIsBlankEmpty =
        pages.length === 1 && pages[0].elements.length === 0 && !pages[0].customBgSrc;
      const nextPages = currentIsBlankEmpty ? newPages : [...pages, ...newPages];
      const baseIdx = currentIsBlankEmpty ? 0 : pages.length;
      const clampedOffset = Math.max(0, Math.min(newPages.length - 1, startOffset));
      const targetIdx = baseIdx + clampedOffset;

      setPages(nextPages);
      setCurrentPageIdx(targetIdx);
      setSelectedIds([]);
      setCamera({ panX: 0, panY: 0, zoom: 1 });
      setOpenMenu('none');
      soundEngine.playCheck();

      if (roomId && !isRemoteChildRole) {
        sendWs({
          type: 'room:sync',
          pages: nextPages.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
          currentPageIdx: targetIdx,
          childCanWrite,
        });
      }
    },
    [pages, darkMode, computeWorldBox, roomId, isRemoteChildRole, sendWs, childCanWrite]
  );

  // Render specific selected page numbers from a loaded PDF document onto the board (HD Sharp + Lightweight)
  const handleConfirmBoardPdfImport = async (pageNumbers: number[], startIndexInSelection = 0) => {
    if (!pendingBoardPdf || pageNumbers.length === 0) return;
    const { doc } = pendingBoardPdf;
    setPdfImporting(true);
    try {
      const rendered: Array<{ dataUrl: string; width: number; height: number }> = [];
      for (const pageNo of pageNumbers) {
        const page = await doc.getPage(pageNo);
        const baseVp = page.getViewport({ scale: 1 });
        const sharpScale = computeSharpPdfScale(baseVp.width, baseVp.height, 2050, 1.9, 2.6);
        const vp = page.getViewport({ scale: sharpScale });
        const canvas = document.createElement('canvas');
        canvas.width = vp.width;
        canvas.height = vp.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
          rendered.push({
            dataUrl: encodeCanvasSharpLightweight(canvas, { hasAlpha: false, quality: 0.9 }),
            width: vp.width,
            height: vp.height,
          });
        }
        // Yield briefly between pages so the UI stays responsive on multi-page PDFs
        await new Promise((r) => window.setTimeout(r, 0));
      }
      handleImportRenderedPdfPages(rendered, startIndexInSelection, pageNumbers);
      setPendingBoardPdf(null);
    } catch {
      showBoardNotice(language === 'ar' ? 'تعذر تجهيز صفحات ملف PDF المحددة.' : 'Failed to render selected PDF pages.');
    } finally {
      setPdfImporting(false);
    }
  };

  // Direct PDF File -> Opens Page Picker for multi-page PDFs (or inserts single page immediately)
  const handleImportPdfToBoard = async (file: File) => {
    setPdfImporting(true);
    try {
      const buffer = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
      if (doc.numPages <= 1) {
        const page = await doc.getPage(1);
        const baseVp = page.getViewport({ scale: 1 });
        const sharpScale = computeSharpPdfScale(baseVp.width, baseVp.height, 2050, 1.9, 2.6);
        const vp = page.getViewport({ scale: sharpScale });
        const canvas = document.createElement('canvas');
        canvas.width = vp.width;
        canvas.height = vp.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
          handleImportRenderedPdfPages(
            [
              {
                dataUrl: encodeCanvasSharpLightweight(canvas, { hasAlpha: false, quality: 0.9 }),
                width: vp.width,
                height: vp.height,
              },
            ],
            0,
            [1]
          );
        }
      } else {
        setOpenMenu('none');
        setPendingBoardPdf({ doc, fileName: file.name });
      }
    } catch {
      showBoardNotice(
        language === 'ar'
          ? 'تعذر فتح ملف PDF؛ تأكدي أنه غير تالف أو محمي بكلمة مرور.'
          : 'Could not open PDF file; check that it is valid and not password-protected.'
      );
    } finally {
      setPdfImporting(false);
    }
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('File read failed'));
      reader.readAsDataURL(file);
    });

  const extractDocxPreviewText = async (file: File): Promise<string | undefined> => {
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const view = new DataView(buf.buffer);
      let offset = 0;
      const decoder = new TextDecoder('utf-8');
      while (offset + 30 <= buf.length) {
        if (view.getUint32(offset, true) !== 0x04034b50) break;
        const flags = view.getUint16(offset + 6, true);
        const method = view.getUint16(offset + 8, true);
        let compSize = view.getUint32(offset + 18, true);
        const nameLen = view.getUint16(offset + 26, true);
        const extraLen = view.getUint16(offset + 28, true);
        const nameStart = offset + 30;
        const dataStart = nameStart + nameLen + extraLen;
        const entryName = decoder.decode(buf.slice(nameStart, nameStart + nameLen));

        if ((flags & 0x08) !== 0 && compSize === 0) {
          // Locate next local header or central directory if data descriptor is used
          let scan = dataStart;
          while (scan + 4 <= buf.length) {
            const sig = view.getUint32(scan, true);
            if (sig === 0x04034b50 || sig === 0x02014b50 || sig === 0x08074b50) {
              compSize = scan - dataStart;
              break;
            }
            scan++;
          }
        }

        if (entryName === 'word/document.xml') {
          const slice = buf.slice(dataStart, dataStart + compSize);
          let xmlText = '';
          if (method === 0) {
            xmlText = decoder.decode(slice);
          } else if (method === 8 && typeof DecompressionStream !== 'undefined') {
            const stream = new Blob([slice]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
            xmlText = await new Response(stream).text();
          }
          if (xmlText) {
            const parsed = new DOMParser().parseFromString(xmlText, 'application/xml');
            const paragraphs = Array.from(parsed.getElementsByTagNameNS('*', 'p'));
            const lines = paragraphs
              .map((p) =>
                Array.from(p.getElementsByTagNameNS('*', 't'))
                  .map((tNode) => tNode.textContent || '')
                  .join('')
                  .trim()
              )
              .filter(Boolean);
            if (lines.length > 0) {
              return lines.join('\n').slice(0, 5000);
            }
          }
          break;
        }
        offset = dataStart + compSize;
        if ((flags & 0x08) !== 0 && offset + 16 <= buf.length && view.getUint32(offset, true) === 0x08074b50) {
          offset += 16;
        }
      }
    } catch {
      // Fallback to attachment card without inline text preview
    }
    return undefined;
  };

  // Universal File / Image / Audio / Document Attach Handler
  const handleUniversalBoardFile = async (file: File) => {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const mime = (file.type || '').toLowerCase();

    const isImage =
      mime.startsWith('image/') ||
      ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg', 'heic'].includes(ext);
    const isAudio =
      mime.startsWith('audio/') ||
      ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'opus', 'weba'].includes(ext);
    const isPdf = mime === 'application/pdf' || ext === 'pdf';

    if (isPdf) {
      await handleImportPdfToBoard(file);
      return;
    }

    if (isImage) {
      try {
        const { dataUrl, width, height } = await optimizeImageBlob(file, {
          maxDimension: 2048,
          quality: 0.91,
        });
        const maxW = 540;
        const ratio = width > maxW ? maxW / width : 1;
        const insertedId = insertImageDataUrl(dataUrl, width * ratio, height * ratio, file.name);
        setActiveTool('select');
        setSelectedIds([insertedId]);
        soundEngine.playCheck();
      } catch {
        showBoardNotice(
          language === 'ar'
            ? 'تعذر قراءة ملف الصورة أو صيغته غير مدعومة.'
            : 'Could not read or process the selected image file.'
        );
      }
      return;
    }

    if (isAudio) {
      setPdfImporting(true);
      try {
        const audioId = `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
        const useBlobStore = file.size > 16 * 1024 * 1024;
        let src: string;
        let mediaBlobId: string | undefined;
        if (useBlobStore) {
          mediaBlobId = audioId;
          await saveBoardMediaBlob(mediaBlobId, file);
          src = URL.createObjectURL(file);
        } else {
          src = await readFileAsDataUrl(file);
        }
        const { availWorldW, availWorldH, centerWorldX, centerWorldY } = getSafeViewportMetrics();
        const w = Math.max(280, Math.min(360, Math.round(availWorldW * 0.85)));
        const h = Math.max(148, Math.min(168, Math.round(availWorldH * 0.55)));
        const audioEl: AudioElement = {
          id: audioId,
          type: 'audio',
          x: Math.round(centerWorldX - w / 2),
          y: Math.round(centerWorldY - h / 2),
          width: w,
          height: h,
          src,
          title: file.name,
          mimeType: file.type || undefined,
          fileSize: file.size,
          mediaBlobId,
          isEphemeral: false,
          opacity: 1,
        };
        commitElements([...currentPage.elements, audioEl]);
        setSelectedIds([audioEl.id]);
        soundEngine.playCheck();
      } catch {
        showBoardNotice(
          language === 'ar'
            ? 'تعذر تحميل الملف الصوتي؛ تأكدي أن الصيغة مدعومة (MP3 / WAV / OGG / M4A / AAC).'
            : 'Could not load audio file (MP3, WAV, OGG, M4A, AAC).'
        );
      } finally {
        setPdfImporting(false);
      }
      return;
    }

    // Generic Document / Word / PowerPoint / Text / Presentation attachment
    setPdfImporting(true);
    try {
      let previewText: string | undefined;
      if (['txt', 'md', 'csv', 'json', 'log'].includes(ext) || mime.startsWith('text/')) {
        const txt = await file.text();
        if (txt.trim()) previewText = txt.trim().slice(0, 5000);
      } else if (ext === 'rtf') {
        const raw = await file.text();
        const cleaned = raw
          .replace(/\\par[d]?/g, '\n')
          .replace(/\\'[0-9a-fA-F]{2}/g, ' ')
          .replace(/\\[a-z]+-?\d*\s?/gi, '')
          .replace(/[{}]/g, '')
          .trim();
        if (cleaned) previewText = cleaned.slice(0, 5000);
      } else if (ext === 'docx') {
        previewText = await extractDocxPreviewText(file);
      }

      const docId = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const useBlobStore = file.size > 14 * 1024 * 1024;
      let src: string;
      let mediaBlobId: string | undefined;
      if (useBlobStore) {
        mediaBlobId = docId;
        await saveBoardMediaBlob(mediaBlobId, file);
        src = URL.createObjectURL(file);
      } else {
        src = await readFileAsDataUrl(file);
      }
      const { availWorldW, availWorldH, centerWorldX, centerWorldY } = getSafeViewportMetrics();
      const targetW = previewText ? 380 : 300;
      const targetH = previewText ? 260 : 195;
      const w = Math.max(250, Math.min(targetW, Math.round(availWorldW * 0.85)));
      const h = Math.max(170, Math.min(targetH, Math.round(availWorldH * 0.72)));

      const docEl: DocumentElement = {
        id: docId,
        type: 'document',
        x: Math.round(centerWorldX - w / 2),
        y: Math.round(centerWorldY - h / 2),
        width: w,
        height: h,
        src,
        title: file.name,
        ext: (ext || 'file').toUpperCase(),
        mimeType: file.type || undefined,
        fileSize: file.size,
        previewText,
        mediaBlobId,
        isEphemeral: false,
        opacity: 1,
      };
      commitElements([...currentPage.elements, docEl]);
      setSelectedIds([docEl.id]);
      soundEngine.playCheck();
    } catch {
      showBoardNotice(
        language === 'ar'
          ? 'تعذر إرفاق هذا الملف على السبورة.'
          : 'Could not attach this file to the board.'
      );
    } finally {
      setPdfImporting(false);
    }
  };

  // File Uploads (HD crisp + lightweight WebP optimization)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    optimizeImageBlob(file, { maxDimension: 2048, quality: 0.91 })
      .then(({ dataUrl, width, height }) => {
        const maxW = 540;
        const ratio = width > maxW ? maxW / width : 1;
        insertImageDataUrl(dataUrl, width * ratio, height * ratio, file.name);
        soundEngine.playCheck();
      })
      .catch(() => {
        showBoardNotice(language === 'ar' ? 'تعذر قراءة ملف الصورة أو صيغته غير مدعومة.' : 'Could not read or process image file.');
      });
    e.target.value = '';
  };

  const handleProjectImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => {
      showBoardNotice(language === 'ar' ? 'تعذر قراءة ملف المشروع.' : 'Could not read project file.');
    };
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (Array.isArray(data.pages) && data.pages.length > 0) {
          userEditedBeforeHydrationRef.current = true;
          setPages(data.pages);
          setCurrentPageIdx(0);
          setSelectedIds([]);
          soundEngine.playCheck();
          showBoardNotice(language === 'ar' ? 'تم استيراد ملف السبورة بنجاح.' : 'Board project imported.', 'info');
        } else {
          showBoardNotice(language === 'ar' ? 'ملف المشروع لا يحتوي على صفحات صالحة.' : 'Project file has no valid board pages.');
        }
      } catch {
        showBoardNotice(language === 'ar' ? 'ملف المشروع غير صالح (JSON غير سليم).' : 'Invalid project JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const toggleMenu = (m: typeof openMenu) => {
    setOpenMenu((prev) => (prev === m ? 'none' : m));
  };

  const lineShapesList: Array<{ id: ShapeKind; label: string; icon: React.ReactNode }> = [
    { id: 'line', label: t.line, icon: <Minus className="w-4 h-4" /> },
    { id: 'dottedLine', label: t.dottedLine, icon: <span className="font-mono-num text-xs">···</span> },
    { id: 'dashedLine', label: t.dashedLine, icon: <span className="font-mono-num text-xs">- - -</span> },
    { id: 'parallelLines', label: t.parallelLines, icon: <span className="font-mono-num text-xs">═</span> },
    { id: 'arrow', label: t.arrow, icon: <ArrowRight className="w-4 h-4" /> },
    { id: 'dottedArrow', label: t.dottedArrow, icon: <span className="text-xs">⇢</span> },
    { id: 'doubleArrow', label: t.doubleArrow, icon: <span className="text-xs">↔</span> },
    { id: 'curvedLine', label: t.curvedLine, icon: <span className="text-xs">∿</span> },
    { id: 'curvedArrow', label: t.curvedArrow, icon: <span className="text-xs">↪</span> },
    { id: 'polyline', label: t.polyline, icon: <span className="text-xs">⟋⟍</span> },
    { id: 'axes2d', label: t.axes2d, icon: <span className="text-xs">┼</span> },
  ];

  const shapes2DList: Array<{ id: ShapeKind; label: string; icon: React.ReactNode }> = [
    { id: 'square', label: t.square, icon: <Square className="w-4 h-4" /> },
    { id: 'rectangle', label: t.rectangle, icon: <span className="w-4 h-3 border-2 border-current rounded-[2px] inline-block" /> },
    { id: 'circle', label: t.circle, icon: <Circle className="w-4 h-4" /> },
    { id: 'ellipse', label: t.ellipse, icon: <span className="w-4 h-2.5 border-2 border-current rounded-full inline-block" /> },
    { id: 'triangle', label: t.triangle, icon: <Triangle className="w-4 h-4" /> },
    { id: 'rightTriangle', label: t.rightTriangle, icon: <span className="text-xs">⊿</span> },
    { id: 'equilateralTriangle', label: t.equilateralTriangle, icon: <span className="text-xs">▲</span> },
    { id: 'rhombus', label: t.rhombus, icon: <span className="text-xs">◇</span> },
    { id: 'parallelogram', label: t.parallelogram, icon: <span className="text-xs">▱</span> },
    { id: 'trapezoid', label: t.trapezoid, icon: <span className="text-xs">⏢</span> },
    { id: 'pentagon', label: t.pentagon, icon: <span className="text-xs">⬠</span> },
    { id: 'hexagon', label: t.hexagon, icon: <span className="text-xs">⬡</span> },
    { id: 'octagon', label: t.octagon, icon: <span className="text-xs">🛑</span> },
    { id: 'star', label: t.star, icon: <span className="text-xs">★</span> },
    { id: 'heart', label: t.heart, icon: <span className="text-xs">♥</span> },
    { id: 'arc', label: t.arc, icon: <span className="text-xs">⌒</span> },
    { id: 'sector', label: t.sector, icon: <span className="text-xs">◔</span> },
    { id: 'curlyBracket', label: t.curlyBracket, icon: <span className="font-mono-num text-xs">{'{ }'}</span> },
    { id: 'squareBracket', label: t.squareBracket, icon: <span className="font-mono-num text-xs">[ ]</span> },
    { id: 'callout', label: t.callout, icon: <span className="text-xs">💬</span> },
  ];

  const shapes3DList: Array<{ id: ShapeKind; label: string; icon: React.ReactNode }> = [
    { id: 'cube3d', label: t.cube3d, icon: <Box className="w-4 h-4" /> },
    { id: 'cuboid3d', label: t.cuboid3d, icon: <span className="text-xs">▭</span> },
    { id: 'sphere3d', label: t.sphere3d, icon: <span className="text-xs">🌐</span> },
    { id: 'cylinder3d', label: t.cylinder3d, icon: <span className="text-xs">🛢️</span> },
    { id: 'cone3d', label: t.cone3d, icon: <span className="text-xs">🍦</span> },
    { id: 'pyramid3d', label: t.pyramid3d, icon: <span className="text-xs">🔺</span> },
    { id: 'triangularPyramid3d', label: t.triangularPyramid3d, icon: <span className="text-xs">⛰️</span> },
    { id: 'prism3d', label: t.prism3d, icon: <span className="text-xs">⏣</span> },
    { id: 'torus3d', label: t.torus3d, icon: <span className="text-xs">🍩</span> },
  ];

  const visibleShapesList =
    shapeMenuTab === 'lines' ? lineShapesList : shapeMenuTab === '3d' ? shapes3DList : shapes2DList;

  const isCarnivalTheme = activeTheme.id === 'fun-carnival';
  const activeToolBtnStyle: React.CSSProperties = {
    background: themePalette.toolbarActiveGrad,
    color: themePalette.accentForeground,
    boxShadow: `0 6px 18px -4px ${themePalette.accent}66`,
  };
  const themedPopoverSurfaceStyle: React.CSSProperties = {
    backgroundColor: themePalette.surfaceSolid,
    borderColor: themePalette.borderColor,
    color: themePalette.textPrimary,
  };

  const themeCssVars = {
    '--theme-app-bg': themePalette.appBg,
    '--theme-board-bg': themePalette.boardBg,
    '--theme-surface': themePalette.surfaceBg,
    '--theme-surface-solid': themePalette.surfaceSolid,
    '--theme-surface-subtle': themePalette.surfaceSubtle,
    '--theme-border': themePalette.borderColor,
    '--theme-text': themePalette.textPrimary,
    '--theme-text-muted': themePalette.textMuted,
    '--theme-accent': themePalette.accent,
    '--theme-accent-hover': themePalette.accentHover,
    '--theme-accent-fg': themePalette.accentForeground,
    '--theme-accent-soft': themePalette.accentSoft,
    '--theme-accent-soft-text': themePalette.accentSoftText,
    '--theme-cursor': themePalette.cursorColor,
    backgroundColor: themePalette.appBg,
    color: themePalette.textPrimary,
  } as React.CSSProperties;

  return (
    <div
      style={themeCssVars}
      className={`relative app-viewport-shell overflow-hidden flex flex-col ${
        ambientColorFlow ? 'theme-gradual-bg' : 'transition-colors duration-500'
      }`}
    >
      {gmpQuotaExceeded && !gmpQuotaDismissed && (
        <div
          role="alert"
          dir={language === 'ar' ? 'rtl' : 'ltr'}
          className="sticky top-0 z-50 w-full bg-amber-100 border-b border-amber-300 text-amber-950 px-3 py-1.5 flex items-center justify-between gap-2 text-xs font-bold shadow-sm"
        >
          <span className="truncate">
            {language === 'ar'
              ? 'تم بلوغ حد الاستخدام المؤقت لمفتاح خرائط Google التجريبي.'
              : 'Google Maps demo key quota limit reached.'}{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-extrabold text-amber-900 hover:text-amber-700"
            >
              {language === 'ar' ? 'تعرّف على الحل' : 'Learn how to fix'}
            </a>
          </span>
          <button
            type="button"
            onClick={() => setGmpQuotaDismissed(true)}
            className="shrink-0 p-0.5 rounded-lg hover:bg-amber-200 text-amber-900 cursor-pointer"
            aria-label={language === 'ar' ? 'إغلاق التنبيه' : 'Dismiss warning'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Hidden File Inputs */}
      <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
      <input ref={projectInputRef} type="file" accept=".json,application/json" onChange={handleProjectImport} className="hidden" />
      <input
        ref={boardPdfInputRef}
        type="file"
        accept="application/pdf,.pdf,application/msword,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx,application/vnd.ms-powerpoint,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,.pptx,application/vnd.ms-excel,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,.xlsx,text/plain,.txt,.md,.csv,.rtf,image/png,image/jpeg,image/webp,image/gif,image/*,audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a,audio/aac,.mp3,.wav,.ogg,.m4a,.aac,audio/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleUniversalBoardFile(file);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* 1. TOP FLOATING HEADER BAR */}
      {!uiCollapsed && !isChildMode && (
        <header
          style={{
            backgroundColor: themePalette.surfaceBg,
            borderColor: themePalette.borderColor,
            color: themePalette.textPrimary,
          }}
          className="relative z-30 flex items-center justify-between gap-2 sm:gap-3 safe-header-pad pb-1.5 sm:pb-2 backdrop-blur-2xl border-b-2 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.12)] transition-colors duration-500"
        >
          {/* Brand Identity */}
          <div className="flex items-center gap-2 min-w-0 shrink">
            <button
              type="button"
              onClick={() => setShowWelcome(true)}
              className="flex items-center gap-2 text-start group min-w-0"
            >
              <div
                style={activeToolBtnStyle}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform shrink-0"
              >
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="12" rx="2.5" />
                  <path d="M8 20l4-4 4 4" />
                  <path d="M7.5 10.5c2-2 4.5 1 6.5-1.5l2.5-1" />
                </svg>
              </div>
              <div className="truncate max-w-[130px] sm:max-w-[200px] 2xl:max-w-none">
                <h1
                  style={{ color: themePalette.textPrimary }}
                  className="text-xs sm:text-sm font-extrabold tracking-tight truncate"
                >
                  <span className="xl:hidden">سبورة RHS · رضوى الشافعي</span>
                  <span className="hidden xl:inline">
                    {language === 'ar'
                      ? 'سبورة RHS school للمدربة رضوى الشافعي'
                      : "RHS School Whiteboard — Trainer Radwa El-Shafe'y (رضوى الشافعي)"}
                  </span>
                </h1>
              </div>
            </button>
          </div>

          {/* Primary Top Bar Controls: Media Broadcast + Du'a + Utilities */}
          <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 overflow-x-auto no-scrollbar touch-pan-x">
            {/* Prominent Live Broadcast Group: Camera PiP + Desktop Overlay + Recorder */}
            <div className="flex items-center gap-1 p-0.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shrink-0">
              {/* Camera PiP Quick Toggle */}
              <button
                type="button"
                onClick={() => setShowWebcam((v) => !v)}
                className={`px-2 sm:px-2.5 py-1 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-all active:scale-95 ${
                  showWebcam
                    ? 'bg-purple-600 text-white border-purple-700 shadow-sm shadow-purple-600/30'
                    : 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-200 border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/60'
                }`}
                title={
                  showWebcam
                    ? language === 'ar'
                      ? 'إغلاق نافذة الكاميرا'
                      : 'Close Camera Window'
                    : language === 'ar'
                    ? 'مشاركة الكاميرا على السبورة'
                    : 'Share Camera on Board'
                }
              >
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {showWebcam
                    ? language === 'ar'
                      ? 'الكاميرا نشطة'
                      : 'Cam On'
                    : language === 'ar'
                    ? 'مشاركة الكاميرا'
                    : 'Camera'}
                </span>
                {showWebcam && <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse shrink-0" />}
              </button>

              {/* Desktop / Screen Capture Overlay Toggle */}
              <button
                type="button"
                disabled={screenCapture.isStarting}
                onClick={handleToggleScreenOverlay}
                className={`px-2 sm:px-2.5 py-1 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-all active:scale-95 disabled:opacity-60 ${
                  screenCapture.isActive
                    ? 'bg-sky-600 text-white border-sky-700 shadow-sm shadow-sky-600/30'
                    : 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-200 border-sky-200 dark:border-sky-800 hover:bg-sky-100 dark:hover:bg-sky-900/60'
                }`}
                title={screenCapture.isActive ? t.stopScreenOverlay : t.screenOverlay}
              >
                {screenCapture.isActive ? (
                  <>
                    <MonitorOff className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.stopScreenOverlay}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse shrink-0" />
                  </>
                ) : (
                  <>
                    <Monitor className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.screenOverlay}</span>
                  </>
                )}
              </button>

              {/* Flexible Lesson Recorder Quick Button */}
              <button
                type="button"
                onClick={() => setShowRecorder((v) => !v)}
                className={`px-2 sm:px-2.5 py-1 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 border transition-all active:scale-95 ${
                  recorderStatus !== 'idle' || showRecorder
                    ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                    : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200 border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                }`}
                title={t.screenRecorder}
              >
                <Video className={`w-3.5 h-3.5 shrink-0 ${recorderStatus === 'recording' ? 'animate-pulse' : ''}`} />
                <span>{language === 'ar' ? 'تسجيل' : 'REC'}</span>
              </button>
            </div>

            {/* Start of Lesson Du'a Button */}
            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                setDuaModalMode('start');
              }}
              className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 active:scale-95 text-white text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 shadow-sm shadow-amber-500/25 transition-all"
              title={language === 'ar' ? 'دعاء بداية المذاكرة والحصة' : "Start of Lesson Du'a"}
            >
              <span>🤲</span>
              <span className="hidden md:inline">{language === 'ar' ? 'بداية الحصة' : 'Start Du\'a'}</span>
            </button>

            {/* End of Lesson Du'a + Peace & Smile Finale Button */}
            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                setDuaModalMode('end');
              }}
              className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 active:scale-95 text-white text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 shadow-sm shadow-emerald-500/25 transition-all"
              title={language === 'ar' ? 'دعاء نهاية المذاكرة وعلامة السلام' : "End of Lesson Du'a & Peace"}
            >
              <span>✌️😊</span>
              <span className="hidden md:inline">{language === 'ar' ? 'ختام الحصة' : 'End Du\'a'}</span>
            </button>

            {/* WhatsApp numbers (wide screens only so top tools never overflow) */}
            <div className="hidden 2xl:flex items-center gap-1.5 shrink-0" dir="ltr">
              <a
                href="https://wa.me/201154748626"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold hover:bg-emerald-100 whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>+201154748626</span>
              </a>
              <a
                href="https://wa.me/201102525183"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold hover:bg-emerald-100 whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>+201102525183</span>
              </a>
            </div>

            {/* Online/Offline Status & PWA Install Button */}
            <NetworkStatusPill isOnline={isOnline} language={language} />
            <PWAInstallButton language={language} />

            {/* Language Switch */}
            <button
              type="button"
              onClick={() => setLanguage((l) => (l === 'ar' ? 'en' : 'ar'))}
              className="px-2 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-xs font-bold whitespace-nowrap shrink-0"
            >
              {language === 'ar' ? 'EN' : 'عربي'}
            </button>

            {/* Numeral Style Switch */}
            <button
              type="button"
              onClick={() => setNumeralMode((m) => (m === 'western' ? 'eastern' : 'western'))}
              className="px-2 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-xs font-bold font-mono-num whitespace-nowrap shrink-0"
              title="0123 / ٠١٢٣"
            >
              {numeralMode === 'western' ? '٠١٢٣' : '0123'}
            </button>

            {/* Turbo Mode */}
            <button
              type="button"
              onClick={() => setTurboMode((v) => !v)}
              className={`p-1.5 sm:px-2 sm:py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                turboMode
                  ? 'bg-amber-500 text-white border-amber-600'
                  : 'bg-slate-100 dark:bg-slate-800 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title={t.turboHint}
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">{t.turboMode}</span>
            </button>

            {/* Interactive Theme Selector Button */}
            <button
              type="button"
              onClick={() => toggleMenu('themes')}
              style={
                openMenu === 'themes'
                  ? {
                      backgroundColor: themePalette.accent,
                      borderColor: themePalette.accentHover,
                      color: themePalette.accentForeground,
                    }
                  : {
                      backgroundColor: themePalette.accentSoft,
                      borderColor: themePalette.borderColor,
                      color: themePalette.accentSoftText,
                    }
              }
              className="px-2 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 border transition-all active:scale-95"
              title={language === 'ar' ? 'اختيار ثيم السبورة (١٠ ثيمات تفاعلية)' : 'Select Board Theme (10 Interactive Themes)'}
            >
              <Palette className="w-3.5 h-3.5 shrink-0" />
              <span>{activeTheme.emoji}</span>
              <span className="hidden xl:inline">{language === 'ar' ? 'الثيمات' : 'Themes'}</span>
            </button>

            {/* Quick Sound Mute / Unmute Toggle */}
            <button
              type="button"
              onClick={() => setSoundMuted((m) => !m)}
              className={`p-1.5 rounded-xl border transition-colors shrink-0 ${
                soundMuted
                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title={
                soundMuted
                  ? language === 'ar'
                    ? 'تشغيل المؤثرات الصوتية'
                    : 'Unmute Sound Effects'
                  : language === 'ar'
                  ? 'كتم المؤثرات الصوتية'
                  : 'Mute Sound Effects'
              }
            >
              {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Light / Dark Mode */}
            <button
              type="button"
              onClick={handleToggleDarkMode}
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
              title={darkMode ? t.lightMode : t.darkMode}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {/* Shortcuts */}
            <button
              type="button"
              onClick={() => setShowShortcuts(true)}
              className="hidden sm:flex p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
              title={t.shortcuts}
            >
              <Keyboard className="w-4 h-4" />
            </button>

            {/* Live Score HUD Quick Toggle */}
            <button
              type="button"
              onClick={toggleHudVisible}
              className={`px-2 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 border transition-all active:scale-95 ${
                hud.visible
                  ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
              }`}
              title={language === 'ar' ? 'مؤشر النقاط والنجوم' : 'Live Scoreboard HUD'}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span className="hidden xl:inline font-mono-num tabular-nums">
                {formatNum(hud.points, numeralMode)}
              </span>
            </button>

            {/* Ambient & Nature Audio Quick Toggle */}
            <button
              type="button"
              onClick={() => setShowAmbientAudio((v) => !v)}
              className={`px-2 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 border transition-all active:scale-95 ${
                ambientPlaying
                  ? ambientDucked
                    ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                    : 'bg-teal-600 text-white border-teal-700 shadow-sm'
                  : showAmbientAudio
                  ? 'bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 border-teal-300 dark:border-teal-700'
                  : 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800 hover:bg-teal-100'
              }`}
              title={language === 'ar' ? 'مشغل الموسيقى الهادئة وأصوات الطبيعة' : 'Calm Music & Nature Sounds'}
            >
              <Headphones className={`w-3.5 h-3.5 ${ambientPlaying ? 'animate-pulse' : ''}`} />
              <span className="hidden 2xl:inline">
                {ambientPlaying
                  ? ambientDucked
                    ? language === 'ar'
                      ? 'خُفض للمايك'
                      : 'Ducked'
                    : language === 'ar'
                    ? 'صوت هادئ'
                    : 'Ambient'
                  : language === 'ar'
                  ? 'أصوات الطبيعة'
                  : 'Nature Audio'}
              </span>
            </button>

            {/* Share Screen / Live Child Writing Button */}
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className={`px-2 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 border transition-all active:scale-95 ${
                roomId
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm shadow-emerald-600/20'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
              }`}
              title={language === 'ar' ? 'مشاركة السبورة مع الطفل ليكتب' : 'Share Board & Child Write'}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">
                {roomId
                  ? `${language === 'ar' ? 'مشاركة نشطة' : 'Live'} (${formatNum(roomParticipants.length, numeralMode)})`
                  : language === 'ar'
                  ? 'مشاركة مع الطفل'
                  : 'Share Child'}
              </span>
            </button>

            {/* Share / Present View Helper Guide Button */}
            <button
              type="button"
              onClick={() => setShowSharePresentGuide(true)}
              className="px-2 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 transition-all active:scale-95"
              title={language === 'ar' ? 'دليل عرض ومشاركة السبورة مع الـ PDF' : 'Share / Present View Guide'}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">{language === 'ar' ? 'دليل العرض' : 'Guide'}</span>
            </button>

            {/* Export / Save / Import Dropdown Trigger */}
            <div className="relative shrink-0">
              <button
                ref={exportBtnRef}
                type="button"
                onClick={() => toggleMenu('export')}
                style={activeToolBtnStyle}
                className="px-2.5 sm:px-3 py-1.5 rounded-xl active:scale-95 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.exportMenu}</span>
              </button>
            </div>

            {/* Global Reset All Floating Panels Button */}
            <ResetPanelsButton
              language={language}
              onResetComplete={() =>
                showBoardNotice(
                  language === 'ar'
                    ? 'تمت إعادة ترتيب جميع القوائم والأشرطة لمواقعها الافتراضية'
                    : 'All floating panels and toolbars reset to defaults',
                  'info'
                )
              }
              compact
            />

            {/* Collapse UI Toggle */}
            <button
              type="button"
              onClick={() => setUiCollapsed(true)}
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
              title={t.collapseUI}
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </header>
      )}

      {/* Viewport-Clamped Export / Save / Import Dropdown (unclipped outside header overflow-x-auto) */}
      {!uiCollapsed && !isChildMode && openMenu === 'export' && (
        <div
          ref={exportMenuDrag.containerRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            exportMenuDrag.bringToFront();
          }}
          style={{
            ...themedPopoverSurfaceStyle,
            ...computeViewportPopoverStyle(exportBtnRef.current, {
              width: 228,
              placement: 'below',
              rtl: language === 'ar',
            }),
            transform: `translate3d(${exportMenuDrag.offset.x}px, ${exportMenuDrag.offset.y}px, 0)`,
            zIndex: exportMenuDrag.zIndex,
          }}
          className="animate-ui-pop rounded-2xl backdrop-blur-2xl border shadow-2xl p-1.5 text-xs font-semibold"
        >
          <div
            onPointerDown={(e) => exportMenuDrag.startDrag(e)}
            onDoubleClick={exportMenuDrag.resetPosition}
            className="flex items-center justify-between gap-1 px-2 py-1 mb-1 border-b border-slate-200/70 dark:border-slate-700/70 cursor-grab active:cursor-grabbing select-none touch-none"
            title={language === 'ar' ? 'اسحب لتحريك القائمة (نقر مزدوج للإعادة)' : 'Drag menu (double-click to reset)'}
          >
            <span className="flex items-center gap-1 text-[11px] font-extrabold opacity-80">
              <GripVertical className="w-3.5 h-3.5" />
              <span>{t.exportMenu}</span>
            </span>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setOpenMenu('none')}
              className="p-0.5 rounded-lg hover:bg-rose-500/15 text-rose-500 cursor-pointer"
              title={language === 'ar' ? 'إغلاق' : 'Close'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              exportPageAsImage(currentPage, 'png', canvasSizeRef.current.width, canvasSizeRef.current.height, darkMode, numeralMode);
              setOpenMenu('none');
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-start"
          >
            <Download className="w-3.5 h-3.5 text-sky-600" />
            <span>{t.exportPNG}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportPageAsImage(currentPage, 'jpeg', canvasSizeRef.current.width, canvasSizeRef.current.height, darkMode, numeralMode);
              setOpenMenu('none');
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-start"
          >
            <Download className="w-3.5 h-3.5 text-sky-600" />
            <span>{t.exportJPG}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportPageAsImage(currentPage, 'png', canvasSizeRef.current.width, canvasSizeRef.current.height, darkMode, numeralMode, 'screenshot');
              setOpenMenu('none');
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-start"
          >
            <Camera className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t.screenshot}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportPagesAsPDF([currentPage], canvasSizeRef.current.width, canvasSizeRef.current.height, darkMode, numeralMode);
              setOpenMenu('none');
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-start"
          >
            <FileText className="w-3.5 h-3.5 text-rose-600" />
            <span>{t.exportPDFCurrent}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportPagesAsPDF(pages, canvasSizeRef.current.width, canvasSizeRef.current.height, darkMode, numeralMode);
              setOpenMenu('none');
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-start"
          >
            <FileText className="w-3.5 h-3.5 text-rose-600" />
            <span>{t.exportPDFAll}</span>
          </button>
          <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
          <button
            type="button"
            onClick={() => {
              saveProjectJson(pages);
              setOpenMenu('none');
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-start"
          >
            <Download className="w-3.5 h-3.5 text-indigo-600" />
            <span>{t.saveProject}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              projectInputRef.current?.click();
              setOpenMenu('none');
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-start"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-600" />
            <span>{t.loadProject}</span>
          </button>
        </div>
      )}

      {/* Compact Child Mode Header */}
      {isChildMode && (
        <header
          style={{
            backgroundColor: themePalette.surfaceBg,
            borderColor: themePalette.borderColor,
            color: themePalette.textPrimary,
          }}
          className="relative z-30 flex items-center justify-between gap-2 px-3 sm:px-5 py-2 backdrop-blur-2xl border-b shadow-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div
              style={activeToolBtnStyle}
              className="w-7 h-7 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0"
            >
              R
            </div>
            <span className="text-xs sm:text-sm font-extrabold truncate">
              {language === 'ar'
                ? 'سبورة RHS school للمدربة رضوى الشافعي'
                : "RHS School Whiteboard — Trainer Radwa El-Shafe'y (رضوى الشافعي)"}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {roomId && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold ${
                  wsConnected
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>{wsConnected ? (language === 'ar' ? 'متصل مع المعلمة' : 'Connected') : '...'}</span>
              </span>
            )}
            {isRemoteChildRole && !childCanWrite && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 text-xs font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'بانتظار فتح القلم' : 'Pen Locked'}</span>
              </span>
            )}
            {!isRemoteChildRole && (
              <button
                type="button"
                onClick={() => setIsChildMode(false)}
                className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 border border-rose-200 dark:border-rose-800 text-xs font-bold flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'خروج وضع الطفل' : 'Exit Child Mode'}</span>
              </button>
            )}
          </div>
        </header>
      )}

      {/* Collapsed Floating Expand Button */}
      {uiCollapsed && !isChildMode && (
        <button
          type="button"
          onClick={() => setUiCollapsed(false)}
          className="fixed top-3 end-3 z-50 px-3 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-700 shadow-xl text-xs font-bold flex items-center gap-1.5"
        >
          <Maximize2 className="w-4 h-4 text-sky-600" />
          <span>{t.expandUI}</span>
        </button>
      )}

      {/* 2. MAIN INFINITE CANVAS STAGE (+ Live Side-by-Side PDF Companion) */}
      <main
        ref={mainStageRef}
        className="relative flex-1 overflow-hidden flex flex-col md:flex-row"
      >
        <div
          ref={boardStageRef}
          style={{ WebkitTouchCallout: 'none' }}
          className={`relative flex-1 min-w-0 min-h-0 h-full overflow-hidden select-none ${
            pdfCompanionOpen && pdfCompanionMode === 'split' && pdfSplitSide === 'start'
              ? 'order-3'
              : 'order-1'
          }`}
        >
          <CanvasWorkspace
            page={currentPage}
            camera={camera}
            setCamera={setCamera}
            activeTool={activeTool}
            activeShape={activeShape}
            shapeFilled={shapeFilled}
            shapeGradient={shapeGradient}
            autoShapeEnabled={autoShapeEnabled}
            color={color}
            strokeSize={strokeSize}
            opacity={opacity}
            fontSize={fontSize}
            fontFamily={fontFamily}
            textBgColor={textBgColor}
            textBold={textBold}
            textItalic={textItalic}
            textUnderline={textUnderline}
            textAlign={textAlign}
            darkMode={darkMode}
            turboMode={turboMode}
            numeralMode={numeralMode}
            language={language}
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
            onCommitElements={commitElements}
            onUpdateElement={updateElement}
            onDeleteSelected={handleDeleteSelected}
            onDuplicateSelected={handleDuplicateSelected}
            onCopySelected={handleCopySelected}
            onGroupSelected={handleGroupSelected}
            onUngroupSelected={handleUngroupSelected}
            onBringForward={handleBringForward}
            onSendBackward={handleSendBackward}
            onToggleLockSelected={handleToggleLockSelected}
            rulerState={rulerState}
            setSquareState={setSquareState}
            protractorState={protractorState}
            compassState={compassState}
            particlesRef={particlesRef}
            canvasSizeRef={canvasSizeRef}
            drawingLocked={viewFrozen || (isRemoteChildRole && !childCanWrite)}
            laserColor={laserColor}
            laserFadeMs={laserTrailFade === 'short' ? 950 : 2400}
            remoteCursors={remoteCursors}
            gridSnapEnabled={gridSnapEnabled}
            hasActiveStamp={Boolean(activeStamp)}
            onStampCanvas={handleStampCanvas}
            ambientColorFlow={ambientColorFlow}
            cartoonOverlayDimmer={cartoonBgPrefs.overlayDimmer}
            cartoonDimmerTone={cartoonBgPrefs.dimmerTone}
            activeTheme={activeTheme}
            themeMotionEnabled={themeMotionEnabled}
            ambientParticleEffect={resolveAmbientEffect(
              ambientFxPrefs.mode,
              interactiveThemeId,
              currentPage.kidsTheme
            )}
            ambientParticleDensity={ambientFxPrefs.density}
            ambientParticleEnabled={ambientFxPrefs.enabled}
            screenCaptureStream={screenCapture.stream}
            screenBackdrop={screenCapture.backdrop}
            screenCaptureWashOpacity={screenCapture.washOpacity}
            screenOverlayInteractMode={screenCapture.interactMode}
            onInsertTextToBoard={insertBoardText}
            onInsertImageToBoard={(url, w, h, label) => insertImageDataUrl(url, w, h, label)}
            onPointerWorldMove={(wx, wy) => {
              if (!roomId) return;
              const now = performance.now();
              if (now - lastCursorSentRef.current > 50) {
                lastCursorSentRef.current = now;
                sendWs({ type: 'cursor:move', x: wx, y: wy, color });
              }
            }}
            onBoardInteract={() => {
              if (openMenu !== 'none') setOpenMenu('none');
            }}
            underlayOverlay={
              activeLessonPathway ? (
                <LessonPathwayWorkspace
                  lesson={activeLessonPathway}
                  language={language}
                  numeralMode={numeralMode}
                  activeTool={activeTool}
                  drawingLocked={viewFrozen || (isRemoteChildRole && !childCanWrite)}
                  onClose={() => setActiveLessonPathway(null)}
                  onSwitchLesson={() =>
                    setLibraryHub((prev) => ({
                      ...prev,
                      open: true,
                      category:
                        activeLessonPathway.country === 'saudi'
                          ? 'saudi'
                          : activeLessonPathway.country === 'uae'
                          ? 'uae'
                          : 'egyptian',
                    }))
                  }
                  onSetLanguage={(lang) => setLanguage(lang)}
                  onSetNumeralMode={(mode) => setNumeralMode(mode)}
                  onInsertText={insertBoardText}
                  onAwardStar={(reason) => recordHudMark('star', reason, true, 10)}
                  onCelebrate={() => triggerEffect('confetti')}
                  onToggleCalculator={() => setShowCalculator((v) => !v)}
                  onToggleRuler={() => setRulerState((p) => ({ ...p, visible: !p.visible }))}
                  onToggleProtractor={() => setProtractorState((p) => ({ ...p, visible: !p.visible }))}
                  onToggleCompass={() => setCompassState((p) => ({ ...p, visible: !p.visible }))}
                  onSetSelectTool={() => setActiveTool('select')}
                />
              ) : null
            }
          />

          {/* Geometry Tools Overlay (Ruler, Protractor, Compass, Set Square) */}
          <GeometryToolsOverlay
            camera={camera}
            ruler={rulerState}
            setRuler={setRulerState}
            protractor={protractorState}
            setProtractor={setProtractorState}
            compass={compassState}
            setCompass={setCompassState}
            setSquare={setSquareState}
            setSetSquare={setSetSquareState}
            numeralMode={numeralMode}
            language={language}
            activeColor={color}
            strokeSize={strokeSize}
            drawingLocked={viewFrozen || (isRemoteChildRole && !childCanWrite)}
            onCommitStroke={(s) => commitElements([...currentPage.elements, s])}
            onCommitElementsBatch={(els) => commitElements([...currentPage.elements, ...els])}
          />

          {/* Giant Interactive Chalkboard Eraser Sweep Overlay */}
          {eraserSweep && (
            <ChalkboardEraserOverlay
              key={eraserSweep.id}
              mode={eraserSweep.mode}
              sweepId={eraserSweep.id}
              stageRef={boardStageRef}
              cleanBgColor={darkMode ? '#0F172A' : '#FFFFFF'}
              language={language}
              globalSoundMuted={soundMuted}
              eraserSoundMuted={eraserSoundMuted}
              onToggleEraserSound={() => setEraserSoundMuted((m) => !m)}
              onCommitEarly={handleEraserCommitEarly}
              onComplete={handleEraserSweepComplete}
            />
          )}

          {/* Floating Unfreeze Banner when Presentation Freeze View is active */}
          {viewFrozen && (
            <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-slate-900/95 text-white border border-sky-400/50 shadow-2xl text-xs font-extrabold animate-ui-pop">
              <Lock className="w-4 h-4 text-sky-400 shrink-0" />
              <span>
                {language === 'ar'
                  ? 'العرض مجمّد للمناقشة — الرسم والتعديل متوقفان مؤقتاً'
                  : 'View Frozen for Discussion — Drawing paused'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setViewFrozen(false);
                  soundEngine.playClick();
                }}
                className="px-2.5 py-1 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'إلغاء التجميد' : 'Unfreeze'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Side-by-Side Adjustable Divider (shown only in Split View) */}
        {pdfCompanionOpen && pdfCompanionMode === 'split' && (
          <div
            role="separator"
            aria-orientation={isDesktopViewport ? 'vertical' : 'horizontal'}
            title={
              language === 'ar'
                ? 'اسحبي لتغيير حجم السبورة وملف الـ PDF (نقر مزدوج لإعادة الضبط)'
                : 'Drag to resize Split View (double-click to reset)'
            }
            onDoubleClick={() => setPdfSplitRatio(43)}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const stage = mainStageRef.current;
              if (!stage) return;
              const rect = stage.getBoundingClientRect();
              const isRtl = document.documentElement.dir === 'rtl';
              const pdfOnLeft =
                (!isRtl && pdfSplitSide === 'start') || (isRtl && pdfSplitSide === 'end');

              let splitRaf: number | null = null;
              let pendingRatio = 43;
              const onMove = (ev: PointerEvent) => {
                if (window.innerWidth >= 768) {
                  const relX = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100;
                  pendingRatio = pdfOnLeft ? relX : 100 - relX;
                } else {
                  const relY = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100;
                  pendingRatio = pdfSplitSide === 'start' ? relY : 100 - relY;
                }
                if (splitRaf === null) {
                  splitRaf = window.requestAnimationFrame(() => {
                    splitRaf = null;
                    setPdfSplitRatio(Math.max(25, Math.min(72, Math.round(pendingRatio))));
                  });
                }
              };
              const onUp = () => {
                if (splitRaf !== null) {
                  window.cancelAnimationFrame(splitRaf);
                  splitRaf = null;
                  setPdfSplitRatio(Math.max(25, Math.min(72, Math.round(pendingRatio))));
                }
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onUp);
              };
              window.addEventListener('pointermove', onMove, { passive: true });
              window.addEventListener('pointerup', onUp);
              window.addEventListener('pointercancel', onUp);
            }}
            className="order-2 z-20 shrink-0 w-full h-2.5 md:w-2.5 md:h-auto bg-slate-200/90 dark:bg-slate-800 hover:bg-sky-500 dark:hover:bg-sky-600 cursor-row-resize md:cursor-col-resize flex items-center justify-center transition-colors touch-none"
          >
            <div className="w-10 h-1 md:w-1 md:h-10 rounded-full bg-slate-400/80 dark:bg-slate-500" />
          </div>
        )}

        {/* Persistent Live PDF Companion Slot (preserves PDF & annotations across Split <-> Floating PiP) */}
        <div
          style={
            pdfCompanionOpen && pdfCompanionMode === 'split'
              ? isDesktopViewport
                ? { width: `${pdfSplitRatio}%`, minWidth: 280 }
                : { height: `${pdfSplitRatio}%`, minHeight: 220 }
              : undefined
          }
          className={
            !pdfCompanionOpen
              ? 'hidden'
              : pdfCompanionMode === 'split'
              ? `min-w-0 min-h-0 overflow-hidden shrink-0 border-slate-200 dark:border-slate-800 ${
                  pdfSplitSide === 'start'
                    ? 'order-1 border-b md:border-b-0 md:border-e'
                    : 'order-3 border-t md:border-t-0 md:border-s'
                }`
              : 'w-0 h-0 overflow-visible shrink-0'
          }
        >
          <PdfCompanion
            visible={pdfCompanionOpen}
            mode={pdfCompanionMode}
            onChangeMode={setPdfCompanionMode}
            splitSide={pdfSplitSide}
            onToggleSplitSide={() => setPdfSplitSide((s) => (s === 'end' ? 'start' : 'end'))}
            onClose={() => setPdfCompanionOpen(false)}
            onOpenShareGuide={() => setShowSharePresentGuide(true)}
            language={language}
            numeralMode={numeralMode}
          />
        </div>

        {/* SINGLE UNIFIED DRAGGABLE, COLLAPSIBLE & THEME-SYNCED TOOL DRAWER (Right floating toolbar merged & removed) */}
        {!uiCollapsed && !isChildMode && (
          <ChalkboardLeftDock
            activeTool={activeTool}
            strokeSize={strokeSize}
            currentColor={color}
            lastChalkColor={lastChalkColor}
            boardBgColor={currentPage.backgroundColor}
            darkMode={darkMode}
            themePalette={themePalette}
            drawerSkin={drawerSkin}
            language={language}
            zIndex={asideDrag.zIndex}
            disabled={isEraserSweeping}
            gridSnapEnabled={gridSnapEnabled}
            hasSelection={selectedIds.length > 0}
            pensBtnRef={pensBtnRef}
            erasersBtnRef={erasersBtnRef}
            shapesBtnRef={shapesBtnRef}
            propsBtnRef={propsBtnRef}
            onBringToFrontZ={() => asideDrag.bringToFront()}
            onSelectTool={(tool) => {
              setActiveTool(tool);
              setOpenMenu('none');
            }}
            onSelectPen={(tool, nextSize) => {
              // Line/tool type ONLY — never overrides selected ink color
              setActiveTool(tool);
              setStrokeSize(nextSize);
              setOpenMenu('none');
            }}
            onActivateChalkMode={(colorHex) => {
              // Direct chalk color selection: selects the exact swatch color & activates Chalk Mode immediately
              const nextHex = colorHex || lastChalkColorRef.current || '#F87171';
              rememberChalkColor(nextHex);
              setColor(nextHex);
              setShapeGradient(null);
              setActiveTool('chalk');
              setStrokeSize((s) => Math.max(s, 6));
              setOpenMenu('none');
            }}
            onActivateSpongeEraser={() => {
              // Smart yellow sponge eraser: erases lines, shapes, text & stickers on contact with Undo support
              setActiveTool('objectEraser');
              setOpenMenu('none');
            }}
            onTogglePensMenu={() => {
              if (!['pen', 'calligraphy', 'brush', 'chalk', 'highlighter', 'spray', 'laser'].includes(activeTool)) {
                setActiveTool('pen');
              }
              toggleMenu('pens');
            }}
            onToggleErasersMenu={() => {
              if (activeTool !== 'objectEraser' && activeTool !== 'pixelEraser') {
                setActiveTool('objectEraser');
              }
              toggleMenu('erasers');
            }}
            onToggleShapesMenu={() => {
              setActiveTool('shape');
              toggleMenu('shapes');
            }}
            onTogglePropsMenu={() => toggleMenu('props')}
            onInsertStickyNote={insertStickyNote}
            onToggleGridSnap={() => {
              soundEngine.playClick();
              setGridSnapEnabled((v) => !v);
            }}
            onBringForward={handleBringForward}
            onSendBackward={handleSendBackward}
            onSelectQuickColor={(hex) => {
              setColor(hex);
              setShapeGradient(null);
            }}
          />
        )}

        {/* Viewport-Clamped Drawing Submenus (rendered outside aside overflow so zero clipping occurs) */}
        {!uiCollapsed && !isChildMode && openMenu === 'pens' && (
          <div
            ref={pensMenuDrag.containerRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              pensMenuDrag.bringToFront();
            }}
            style={{
              ...themedPopoverSurfaceStyle,
              ...computeViewportPopoverStyle(pensBtnRef.current, {
                width: 240,
                placement: 'side',
                rtl: language === 'ar',
              }),
              transform: `translate3d(${pensMenuDrag.offset.x}px, ${pensMenuDrag.offset.y}px, 0)`,
              zIndex: pensMenuDrag.zIndex,
            }}
            className="animate-ui-pop rounded-2xl backdrop-blur-2xl border-2 shadow-2xl p-2 space-y-1 text-xs font-bold"
          >
            <div
              onPointerDown={(e) => pensMenuDrag.startDrag(e)}
              onDoubleClick={pensMenuDrag.resetPosition}
              className="flex items-center justify-between gap-1 px-1.5 pb-1.5 mb-1 border-b border-slate-200/70 dark:border-slate-700/70 cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <span className="flex items-center gap-1 text-[11px] opacity-80">
                <GripVertical className="w-3.5 h-3.5" />
                <span>{t.pen}</span>
              </span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpenMenu('none')}
                className="p-0.5 rounded-lg hover:bg-rose-500/15 text-rose-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {(
              [
                { id: 'pen', label: t.pen },
                { id: 'calligraphy', label: t.calligraphy },
                { id: 'brush', label: t.brush },
                { id: 'chalk', label: t.chalk },
                { id: 'highlighter', label: t.highlighter },
                { id: 'spray', label: t.spray },
                { id: 'laser', label: `${t.laser} (K)` },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  if (p.id === 'chalk') {
                    setColor(lastChalkColorRef.current || '#F87171');
                    setShapeGradient(null);
                  }
                  setActiveTool(p.id);
                  setOpenMenu('none');
                }}
                style={
                  activeTool === p.id
                    ? { backgroundColor: themePalette.accent, color: themePalette.accentForeground }
                    : { color: themePalette.textPrimary }
                }
                className={`w-full px-3 py-2 rounded-xl text-start flex items-center justify-between ${
                  activeTool === p.id ? '' : 'hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <span>{p.label}</span>
              </button>
            ))}
            <div className="pt-1 border-t" style={{ borderColor: themePalette.borderColor }}>
              <button
                type="button"
                onClick={() => setAutoShapeEnabled((v) => !v)}
                style={
                  autoShapeEnabled
                    ? { backgroundColor: themePalette.accentSoft, color: themePalette.accentSoftText }
                    : { color: themePalette.textPrimary }
                }
                className={`w-full px-3 py-2 rounded-xl flex items-center justify-between ${
                  autoShapeEnabled ? '' : 'hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <span>{t.autoShape}</span>
                {autoShapeEnabled && <Check className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        )}

        {!uiCollapsed && !isChildMode && openMenu === 'erasers' && (
          <div
            ref={erasersMenuDrag.containerRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              erasersMenuDrag.bringToFront();
            }}
            style={{
              ...themedPopoverSurfaceStyle,
              ...computeViewportPopoverStyle(erasersBtnRef.current, {
                width: 230,
                placement: 'side',
                rtl: language === 'ar',
              }),
              transform: `translate3d(${erasersMenuDrag.offset.x}px, ${erasersMenuDrag.offset.y}px, 0)`,
              zIndex: erasersMenuDrag.zIndex,
            }}
            className="animate-ui-pop rounded-2xl backdrop-blur-2xl border-2 shadow-2xl p-2 space-y-1 text-xs font-bold"
          >
            <div
              onPointerDown={(e) => erasersMenuDrag.startDrag(e)}
              onDoubleClick={erasersMenuDrag.resetPosition}
              className="flex items-center justify-between gap-1 px-1.5 pb-1.5 mb-1 border-b border-slate-200/70 dark:border-slate-700/70 cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <span className="flex items-center gap-1 text-[11px] opacity-80">
                <GripVertical className="w-3.5 h-3.5" />
                <span>{t.objectEraser}</span>
              </span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpenMenu('none')}
                className="p-0.5 rounded-lg hover:bg-rose-500/15 text-rose-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => { setActiveTool('objectEraser'); setOpenMenu('none'); }}
              className={`w-full px-3 py-2 rounded-xl text-start ${
                activeTool === 'objectEraser' ? 'bg-rose-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {t.objectEraser}
            </button>
            <button
              type="button"
              onClick={() => { setActiveTool('pixelEraser'); setOpenMenu('none'); }}
              className={`w-full px-3 py-2 rounded-xl text-start ${
                activeTool === 'pixelEraser' ? 'bg-rose-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {t.pixelEraser}
            </button>
          </div>
        )}

        {!uiCollapsed && !isChildMode && openMenu === 'shapes' && (
          <div
            ref={shapesMenuDrag.containerRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              shapesMenuDrag.bringToFront();
            }}
            style={{
              ...themedPopoverSurfaceStyle,
              ...computeViewportPopoverStyle(shapesBtnRef.current, {
                width: 320,
                placement: 'side',
                rtl: language === 'ar',
              }),
              transform: `translate3d(${shapesMenuDrag.offset.x}px, ${shapesMenuDrag.offset.y}px, 0)`,
              zIndex: shapesMenuDrag.zIndex,
            }}
            className="animate-ui-pop rounded-2xl backdrop-blur-2xl border-2 shadow-2xl p-3 space-y-2.5"
          >
            <div
              onPointerDown={(e) => shapesMenuDrag.startDrag(e)}
              onDoubleClick={shapesMenuDrag.resetPosition}
              className="flex items-center justify-between gap-1 pb-1.5 border-b border-slate-200/70 dark:border-slate-700/70 cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <span className="flex items-center gap-1 text-xs font-extrabold opacity-85">
                <GripVertical className="w-3.5 h-3.5" />
                <span>{t.shapes}</span>
              </span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpenMenu('none')}
                className="p-0.5 rounded-lg hover:bg-rose-500/15 text-rose-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {/* Outline / Solid Fill / Gradient Mode */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => { setShapeFilled(false); setShapeGradient(null); }}
                className={`flex-1 py-1 rounded-lg ${!shapeFilled && !shapeGradient ? 'bg-white dark:bg-slate-900 shadow-sm text-sky-600' : ''}`}
              >
                {t.outlined}
              </button>
              <button
                type="button"
                onClick={() => { setShapeFilled(true); setShapeGradient(null); }}
                className={`flex-1 py-1 rounded-lg ${shapeFilled && !shapeGradient ? 'bg-white dark:bg-slate-900 shadow-sm text-sky-600' : ''}`}
              >
                {t.filled}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShapeFilled(true);
                  if (!shapeGradient) setShapeGradient(SHAPE_GRADIENTS[0].pair);
                }}
                className={`flex-1 py-1 rounded-lg ${shapeGradient ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-sm' : ''}`}
              >
                {language === 'ar' ? 'تدرج لوني' : 'Gradient'}
              </button>
            </div>

            {shapeGradient && (
              <div className="flex items-center justify-between gap-1.5 px-1">
                {SHAPE_GRADIENTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => { setShapeFilled(true); setShapeGradient(g.pair); }}
                    style={{ background: `linear-gradient(135deg, ${g.pair[0]}, ${g.pair[1]})` }}
                    className={`w-7 h-5 rounded-lg border border-white/70 shadow-xs ${
                      shapeGradient[0] === g.pair[0] ? 'ring-2 ring-sky-500 scale-110' : ''
                    }`}
                    title={g.label}
                  />
                ))}
              </div>
            )}

            {/* Lines / 2D / 3D Category Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-extrabold">
              <button
                type="button"
                onClick={() => setShapeMenuTab('lines')}
                className={`flex-1 py-1 rounded-lg ${shapeMenuTab === 'lines' ? 'bg-sky-600 text-white' : ''}`}
              >
                {language === 'ar' ? `الخطوط (${lineShapesList.length})` : `Lines (${lineShapesList.length})`}
              </button>
              <button
                type="button"
                onClick={() => setShapeMenuTab('2d')}
                className={`flex-1 py-1 rounded-lg ${shapeMenuTab === '2d' ? 'bg-sky-600 text-white' : ''}`}
              >
                {language === 'ar' ? `أشكال 2D (${shapes2DList.length})` : `2D (${shapes2DList.length})`}
              </button>
              <button
                type="button"
                onClick={() => setShapeMenuTab('3d')}
                className={`flex-1 py-1 rounded-lg ${shapeMenuTab === '3d' ? 'bg-violet-600 text-white' : ''}`}
              >
                {language === 'ar' ? `مجسمات 3D (${shapes3DList.length})` : `3D (${shapes3DList.length})`}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 max-h-60 overflow-y-auto">
              {visibleShapesList.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setActiveTool('shape');
                    setActiveShape(s.id);
                    setOpenMenu('none');
                  }}
                  className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 ${
                    activeShape === s.id
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  {s.icon}
                  <span className="truncate w-full text-center">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {!uiCollapsed && !isChildMode && openMenu === 'props' && (
          <div
            ref={propsMenuDrag.containerRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              propsMenuDrag.bringToFront();
            }}
            style={{
              ...themedPopoverSurfaceStyle,
              ...computeViewportPopoverStyle(propsBtnRef.current, {
                width: 300,
                placement: 'side',
                rtl: language === 'ar',
              }),
              transform: `translate3d(${propsMenuDrag.offset.x}px, ${propsMenuDrag.offset.y}px, 0)`,
              zIndex: propsMenuDrag.zIndex,
            }}
            className="animate-ui-pop rounded-2xl backdrop-blur-2xl border-2 shadow-2xl p-3 space-y-3 text-xs font-bold"
          >
            <div
              onPointerDown={(e) => propsMenuDrag.startDrag(e)}
              onDoubleClick={propsMenuDrag.resetPosition}
              className="flex items-center justify-between gap-1 pb-1.5 border-b border-slate-200/70 dark:border-slate-700/70 cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <span className="flex items-center gap-1 text-xs font-extrabold opacity-85">
                <GripVertical className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'خصائص الخط واللون' : 'Stroke & Text Properties'}</span>
              </span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpenMenu('none')}
                className="p-0.5 rounded-lg hover:bg-rose-500/15 text-rose-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span>{t.color}</span>
                <label className="flex items-center gap-1.5 text-[11px] cursor-pointer px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => { setColor(e.target.value); setShapeGradient(null); }}
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <span>{language === 'ar' ? 'لون مخصص' : 'Picker'}</span>
                </label>
              </div>
              {COLOR_GROUPS.map((grp) => (
                <div key={grp.id} className="space-y-1">
                  <div className="text-[10px] text-slate-400">{language === 'ar' ? grp.ar : grp.en}</div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {grp.colors.map((c) => (
                      <button
                        key={`${grp.id}-${c}`}
                        type="button"
                        onClick={() => { setColor(c); setShapeGradient(null); }}
                        style={{ backgroundColor: c }}
                        className={`w-6 h-6 rounded-full border border-slate-300 dark:border-slate-600 transition-transform hover:scale-110 ${
                          color === c ? 'ring-2 ring-sky-500 ring-offset-1' : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>{t.thickness}</span>
                <span className="font-mono-num">{formatNum(strokeSize, numeralMode)}px</span>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                value={strokeSize}
                onChange={(e) => setStrokeSize(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>{t.opacity}</span>
                <span className="font-mono-num">{formatNum(Math.round(opacity * 100), numeralMode)}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={Math.round(opacity * 100)}
                onChange={(e) => setOpacity(Number(e.target.value) / 100)}
                className="w-full accent-sky-600"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex justify-between">
                <span>{t.fontSize}</span>
                <span className="font-mono-num">{formatNum(fontSize, numeralMode)}px</span>
              </div>
              <input
                type="range"
                min={14}
                max={84}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>

              {/* Bold / Italic / Underline & Align */}
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setTextBold((v) => !v)}
                    className={`p-1.5 rounded-lg border ${textBold ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
                    title="Bold"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextItalic((v) => !v)}
                    className={`p-1.5 rounded-lg border ${textItalic ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
                    title="Italic"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextUnderline((v) => !v)}
                    className={`p-1.5 rounded-lg border ${textUnderline ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
                    title="Underline"
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setTextAlign('right')}
                    className={`p-1.5 rounded-lg border ${textAlign === 'right' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextAlign('center')}
                    className={`p-1.5 rounded-lg border ${textAlign === 'center' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextAlign('left')}
                    className={`p-1.5 rounded-lg border ${textAlign === 'left' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px]">{t.textBg}:</span>
                {['transparent', '#FEF08A', '#BAE6FD', '#BBF7D0', '#FBCFE8', '#DDD6FE'].map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setTextBgColor(bg)}
                    style={{ backgroundColor: bg === 'transparent' ? '#FFFFFF' : bg }}
                    className={`w-5 h-5 rounded border border-slate-300 ${
                      textBgColor === bg ? 'ring-2 ring-sky-500' : ''
                    }`}
                  />
                ))}
                <input
                  type="color"
                  value={textBgColor === 'transparent' ? '#FEF08A' : textBgColor}
                  onChange={(e) => setTextBgColor(e.target.value)}
                  className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                  title={language === 'ar' ? 'خلفية نص مخصصة' : 'Custom highlight'}
                />
              </div>
            </div>
          </div>
        )}

        {/* KID-FRIENDLY CHILD WRITING BAR */}
        {isChildMode && (
          <div
            ref={childBarDrag.containerRef}
            style={{
              transform: `translate3d(calc(-50% + ${childBarDrag.offset.x}px), ${childBarDrag.offset.y}px, 0)`,
              zIndex: childBarDrag.zIndex,
            }}
            onPointerDown={(e) => childBarDrag.startDrag(e)}
            className="fixed bottom-4 left-1/2 max-w-[96vw]"
          >
            <div className="animate-ui-pop flex items-center gap-1.5 sm:gap-2 px-3 py-2 rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-2 border-sky-300/80 dark:border-sky-700/80 shadow-[0_18px_45px_-10px_rgba(2,132,199,0.3)] overflow-x-auto no-scrollbar touch-pan-x">
              <div
                onPointerDown={(e) => childBarDrag.startDrag(e, true)}
                onDoubleClick={childBarDrag.resetPosition}
                className="p-1 rounded-xl text-slate-400 hover:text-sky-600 cursor-grab active:cursor-grabbing touch-none shrink-0 flex items-center gap-1"
                title={language === 'ar' ? 'اسحب لتحريك الشريط' : 'Drag to move bar'}
              >
                <GripVertical className="w-4 h-4" />
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => childBarDrag.toggleCollapsed()}
                  className="p-0.5 rounded-md hover:bg-sky-100 dark:hover:bg-sky-900/40 text-slate-500 cursor-pointer"
                  title={childBarDrag.collapsed ? (language === 'ar' ? 'إظهار الأدوات' : 'Expand Bar') : (language === 'ar' ? 'طي الشريط' : 'Collapse Bar')}
                >
                  {childBarDrag.collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
              {childBarDrag.collapsed ? (
                <button
                  type="button"
                  onClick={() => childBarDrag.toggleCollapsed()}
                  className="px-2 py-1 rounded-xl text-xs font-extrabold text-sky-700 dark:text-sky-300 whitespace-nowrap"
                >
                  {language === 'ar' ? 'أدوات الكتابة' : 'Writing Bar'}
                </button>
              ) : (
                <>
            <button
              type="button"
              onClick={() => setActiveTool('pen')}
              className={`p-2.5 rounded-2xl transition-all active:scale-95 shrink-0 ${
                activeTool === 'pen' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800'
              }`}
              title={t.pen}
            >
              <PenTool className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('brush')}
              className={`p-2.5 rounded-2xl transition-all active:scale-95 shrink-0 ${
                activeTool === 'brush' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800'
              }`}
              title={t.brush}
            >
              <Paintbrush className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('highlighter')}
              className={`p-2.5 rounded-2xl transition-all active:scale-95 shrink-0 ${
                activeTool === 'highlighter' ? 'bg-amber-500 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800'
              }`}
              title={t.highlighter}
            >
              <Highlighter className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('objectEraser')}
              className={`p-2.5 rounded-2xl transition-all active:scale-95 shrink-0 ${
                activeTool === 'objectEraser' ? 'bg-rose-600 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800 text-rose-600'
              }`}
              title={t.objectEraser}
            >
              <Eraser className="w-5 h-5" />
            </button>
            <button
              type="button"
              disabled={currentPage.historyIndex <= 0 && !canUndoBoardClear}
              onClick={handleUndo}
              className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 disabled:opacity-35 shrink-0"
              title={t.undo}
            >
              <Undo2 className="w-5 h-5" />
            </button>

            <div className="h-6 border-s border-slate-200 dark:border-slate-700 mx-0.5 shrink-0" />

            {['#DC2626', '#0284C7', '#059669', '#D97706', '#7C3AED', '#0F172A'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c);
                  if (activeTool === 'chalk') rememberChalkColor(c);
                  if (activeTool === 'objectEraser' || activeTool === 'hand') setActiveTool('pen');
                }}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-full border-2 border-white dark:border-slate-700 shadow shrink-0 transition-transform ${
                  color.toLowerCase() === c.toLowerCase() ? 'ring-2 ring-sky-500 scale-115' : 'hover:scale-110'
                }`}
              />
            ))}
            {!['#dc2626', '#0284c7', '#059669', '#d97706', '#7c3aed', '#0f172a'].includes(color.toLowerCase()) && (
              <button
                type="button"
                onClick={() => toggleMenu('props')}
                style={{ backgroundColor: color }}
                className="w-7 h-7 rounded-full border-2 border-white dark:border-slate-700 ring-2 ring-amber-400 scale-110 shadow shrink-0 transition-transform"
                title={language === 'ar' ? `اللون النشط: ${color}` : `Active color: ${color}`}
                aria-label={language === 'ar' ? `اللون النشط: ${color}` : `Active color: ${color}`}
              />
            )}

            <div className="h-6 border-s border-slate-200 dark:border-slate-700 mx-0.5 shrink-0" />

            <button
              type="button"
              onClick={() => setStrokeSize((s) => (s >= 8 ? 4 : 10))}
              className="px-2.5 py-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold shrink-0"
              title={t.thickness}
            >
              {strokeSize >= 8 ? (language === 'ar' ? 'سميك' : 'Thick') : language === 'ar' ? 'رفيع' : 'Thin'}
            </button>

            <button
              type="button"
              onClick={() => setCamera(computeFitCameraForPage(currentPage))}
              className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 shrink-0"
              title={t.resetView}
            >
              <Home className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => triggerEffect('confetti')}
              className="px-3 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-extrabold shadow-md flex items-center gap-1 shrink-0 active:scale-95"
            >
              <span>🎉</span>
              <span>{language === 'ar' ? 'تم!' : 'Done!'}</span>
            </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* FLOATING BOTTOM DOCK (Pages, Undo/Redo, Zoom & Studio Toolkits) */}
        {!uiCollapsed && !isChildMode && (
          <div
            ref={dockDrag.containerRef}
            style={{
              transform: `translate3d(calc(-50% + ${dockDrag.offset.x}px), ${dockDrag.offset.y}px, 0)`,
              zIndex: dockDrag.zIndex,
            }}
            onPointerDown={(e) => dockDrag.startDrag(e)}
            className="absolute safe-bottom-dock left-1/2 max-w-[95vw]"
          >
            <div
              style={{
                backgroundColor: themePalette.surfaceBg,
                borderColor: themePalette.borderColor,
                color: themePalette.textPrimary,
                boxShadow: `0 16px 42px -12px ${themePalette.frameGlow !== 'transparent' ? themePalette.frameGlow : 'rgba(15,23,42,0.24)'}`,
              }}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 ${activeTheme.uiRadiusClass} backdrop-blur-2xl border-2 overflow-x-auto no-scrollbar touch-pan-x transition-shadow duration-200`}
            >
            <div
              onPointerDown={(e) => dockDrag.startDrag(e, true)}
              onDoubleClick={dockDrag.resetPosition}
              style={{ color: themePalette.textMuted }}
              className="p-1 rounded-xl hover:opacity-90 cursor-grab active:cursor-grabbing touch-none shrink-0 flex items-center gap-1"
              title={language === 'ar' ? 'اسحب لتحريك الشريط السفلي (نقر مزدوج لإرجاعه)' : 'Drag dock (double-click to reset)'}
            >
              <GripVertical className="w-4 h-4 shrink-0" />
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  dockDrag.toggleCollapsed();
                }}
                className="p-0.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                title={dockDrag.collapsed ? (language === 'ar' ? 'توسيع الشريط السفلي' : 'Expand Dock') : (language === 'ar' ? 'طي الشريط السفلي' : 'Collapse Dock')}
              >
                {dockDrag.collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
            {dockDrag.collapsed ? (
              <button
                type="button"
                onClick={() => dockDrag.toggleCollapsed()}
                className="px-2.5 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap hover:bg-black/5 dark:hover:bg-white/10"
              >
                {language === 'ar' ? 'شريط التحكم السفلي' : 'Control Dock'}
              </button>
            ) : (
              <>
            {/* Undo / Redo / Clear */}
            <button
              type="button"
              disabled={currentPage.historyIndex <= 0 && !canUndoBoardClear}
              onClick={handleUndo}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 shrink-0"
              title={`${t.undo} (Ctrl+Z)`}
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={currentPage.historyIndex >= currentPage.history.length - 1 && !canRedoBoardClear}
              onClick={handleRedo}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 shrink-0"
              title={`${t.redo} (Ctrl+Y)`}
            >
              <Redo2 className="w-4 h-4" />
            </button>

            {/* Clear Current Page (drawings, files & backgrounds) with inline confirmation */}
            {!confirmClear ? (
              <button
                type="button"
                disabled={isEraserSweeping}
                onClick={() => {
                  if (openMenu === 'clearAll') setOpenMenu('none');
                  setConfirmClear(true);
                }}
                className="p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                title={t.clearPage}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-300 text-xs font-bold shrink-0">
                <span className="text-rose-700 dark:text-rose-200">{t.confirmClear}</span>
                <button
                  type="button"
                  disabled={isEraserSweeping}
                  onClick={handleClearCurrentPage}
                  className="p-1 rounded bg-rose-600 text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="p-1 rounded bg-slate-200 dark:bg-slate-700"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Clear All Options Menu Launcher */}
            <button
              type="button"
              disabled={isEraserSweeping}
              onClick={() => {
                setConfirmClear(false);
                toggleMenu('clearAll');
              }}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 transition-all active:scale-95 border disabled:opacity-40 disabled:cursor-not-allowed ${
                openMenu === 'clearAll'
                  ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                  : 'bg-rose-50/90 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 border-rose-200/80 dark:border-rose-800/70 text-rose-700 dark:text-rose-300'
              }`}
              title={
                language === 'ar'
                  ? 'فتح قائمة خيارات المسح (كل شيء / ما عدا الخلفية / ملفات PDF / الكتابة والرسومات)'
                  : 'Open Clear All Options Menu'
              }
            >
              <Eraser className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'ar' ? 'مسح الكل' : 'Clear All'}</span>
            </button>

            <div className="h-5 border-s border-slate-200 dark:border-slate-700 mx-0.5 shrink-0" />

            {/* Multi-page Controls */}
            <button
              type="button"
              disabled={currentPageIdx === 0}
              onClick={() => {
                const nextIdx = Math.max(0, currentPageIdx - 1);
                setCurrentPageIdx(nextIdx);
                setSelectedIds([]);
                if (roomId && !isRemoteChildRole) sendWs({ type: 'page:nav', currentPageIdx: nextIdx });
              }}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 shrink-0"
            >
              {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setBoardPageJumpInput(String(currentPageIdx + 1));
                  setShowPageJumpPopover((v) => !v);
                }}
                className="text-xs font-bold font-mono-num whitespace-nowrap px-2 py-1 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 border border-transparent hover:border-sky-200 dark:hover:border-slate-700 transition-colors"
                title={language === 'ar' ? 'اضغطي للانتقال السريع لأي صفحة' : 'Click to jump to a specific board page'}
              >
                {formatNum(currentPageIdx + 1, numeralMode)} / {formatNum(pages.length, numeralMode)}
              </button>
            </div>
            <button
              type="button"
              disabled={currentPageIdx >= pages.length - 1}
              onClick={() => {
                const nextIdx = Math.min(pages.length - 1, currentPageIdx + 1);
                setCurrentPageIdx(nextIdx);
                setSelectedIds([]);
                if (roomId && !isRemoteChildRole) sendWs({ type: 'page:nav', currentPageIdx: nextIdx });
              }}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 shrink-0"
            >
              {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={addPage}
              className="p-1.5 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 hover:bg-sky-100 shrink-0"
              title={t.addPage}
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={duplicatePage}
              className="hidden sm:flex p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              title={t.duplicatePage}
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            {pages.length > 1 && (
              <button
                type="button"
                onClick={deletePage}
                className="p-1.5 rounded-xl hover:bg-rose-50 text-rose-500 shrink-0"
                title={t.deletePage}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <div className="h-5 border-s border-slate-200 dark:border-slate-700 mx-0.5 shrink-0" />

            {/* Zoom Controls */}
            <button
              type="button"
              onClick={() => setCamera((c) => ({ ...c, zoom: Math.max(0.1, c.zoom * 0.85) }))}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              title={t.zoomOut}
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold font-mono-num min-w-[44px] text-center shrink-0">
              {formatNum(Math.round(camera.zoom * 100), numeralMode)}%
            </span>
            <button
              type="button"
              onClick={() => setCamera((c) => ({ ...c, zoom: Math.min(5, c.zoom * 1.15) }))}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              title={t.zoomIn}
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCamera(computeFitCameraForPage(currentPage))}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              title={t.resetView}
            >
              <Home className="w-4 h-4" />
            </button>

            <div className="h-5 border-s border-slate-200 dark:border-slate-700 mx-0.5 shrink-0" />

            {/* Studio Toolkits */}
            <button
              type="button"
              onClick={() => toggleMenu('themes')}
              style={
                openMenu === 'themes'
                  ? {
                      background: themePalette.toolbarActiveGrad,
                      borderColor: themePalette.accentHover,
                      color: themePalette.accentForeground,
                    }
                  : {
                      backgroundColor: themePalette.accentSoft,
                      borderColor: themePalette.borderColor,
                      color: themePalette.accentSoftText,
                    }
              }
              className="px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-all active:scale-95"
              title={language === 'ar' ? 'تغيير ثيم السبورة (١٠ ثيمات تفاعلية)' : 'Board Themes (10 Interactive Themes)'}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>{activeTheme.emoji}</span>
              <span className="hidden md:inline">{language === 'ar' ? 'الثيمات' : 'Themes'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleMenu('backgrounds')}
              style={
                openMenu === 'backgrounds'
                  ? activeToolBtnStyle
                  : isCarnivalTheme
                  ? { backgroundColor: '#FEF3C7', color: '#B45309', border: '1px solid #F59E0B' }
                  : { color: themePalette.textPrimary }
              }
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 ${
                openMenu === 'backgrounds' ? '' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Grid
                className="w-4 h-4"
                style={{ color: openMenu === 'backgrounds' ? themePalette.accentForeground : themePalette.accent }}
              />
              <span className="hidden md:inline">{t.backgrounds}</span>
            </button>

            <button
              type="button"
              onClick={() => boardPdfInputRef.current?.click()}
              disabled={pdfImporting}
              className="px-2 py-1 rounded-2xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-rose-500/10 text-rose-500 transition-all active:scale-95"
              title={
                language === 'ar'
                  ? 'إرفاق ملف أو مستند (PDF / Word / نص) أو صورة أو مقطع صوتي مباشرة على السبورة'
                  : 'Attach File, Document, Image, or Audio onto the Board'
              }
            >
              <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950/70 border border-rose-300/80 dark:border-rose-700/70 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                {pdfImporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
              </span>
              <span className="hidden md:inline">{language === 'ar' ? 'إرفاق ملف' : 'Attach File'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                setPdfCompanionOpen((v) => !v);
              }}
              style={
                pdfCompanionOpen
                  ? activeToolBtnStyle
                  : isCarnivalTheme
                  ? { backgroundColor: '#ECFEFF', borderColor: '#06B6D4', color: '#0E7490' }
                  : {
                      backgroundColor: themePalette.accentSoft,
                      borderColor: themePalette.borderColor,
                      color: themePalette.accentSoftText,
                    }
              }
              className="px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 border"
              title={language === 'ar' ? 'فتح مرافق PDF بجانب السبورة أو كنافذة عائمة بدون دمجه' : 'Live PDF Companion (Split View / Floating PiP without baking)'}
            >
              <Columns2 className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'مرافق PDF' : 'PDF Companion'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                setShowPdfModal((v) => !v);
              }}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 border ${
                showPdfModal
                  ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                  : 'bg-rose-50/90 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/70 hover:bg-rose-100'
              }`}
              title={language === 'ar' ? 'فتح عارض الكتب التفاعلي PDF (تقليب صفحات + أختام)' : 'Open Interactive PDF Flipbook'}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'كتاب PDF' : 'PDF Book'}</span>
            </button>

            {/* Unified Presentation, Interactive Library & Standalone 3D Bead Counter */}
            <button
              type="button"
              onClick={() => toggleMenu('media')}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 ${
                openMenu === 'media'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : viewFrozen || showHourglass3D || showTimer || activeTool === 'laser'
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/50'
                    : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              title={t.presentation}
            >
              <Presentation
                className="w-4 h-4 text-amber-500"
                style={openMenu === 'media' ? { color: 'white' } : undefined}
              />
              <span className="hidden md:inline">{t.presentation}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                setLibraryHub((prev) =>
                  prev.open && prev.category === 'all' && !prev.toolId
                    ? { open: false, category: 'all', toolId: null }
                    : { open: true, category: 'all', toolId: null }
                );
              }}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 border ${
                libraryHub.open
                  ? 'bg-violet-600 text-white border-violet-700 shadow-sm'
                  : 'bg-violet-50/90 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border-violet-200/80 dark:border-violet-800/70 hover:bg-violet-100'
              }`}
              title={language === 'ar' ? 'المكتبة التفاعلية للرياضيات (المناهج والأدوات)' : 'Interactive Math Library'}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{t.library}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                setShowBeadCounter3D((v) => !v);
              }}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 border ${
                showBeadCounter3D
                  ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                  : 'bg-amber-50/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70 hover:bg-amber-100'
              }`}
              title={language === 'ar' ? 'العداد التفاعلي ثلاثي الأبعاد (3D)' : 'Standalone 3D Bead Counter'}
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="2.5" y="3.5" width="19" height="17" rx="3" stroke="currentColor" strokeWidth="2" />
                <line x1="2.5" y1="9.5" x2="21.5" y2="9.5" stroke="currentColor" strokeWidth="1.6" />
                <line x1="8" y1="4.5" x2="8" y2="19.5" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
                <line x1="12" y1="4.5" x2="12" y2="19.5" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
                <line x1="16" y1="4.5" x2="16" y2="19.5" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
                <circle cx="8" cy="6.6" r="1.7" fill="#F43F5E" />
                <circle cx="12" cy="14" r="1.7" fill="#10B981" />
                <circle cx="16" cy="16.8" r="1.7" fill="#0EA5E9" />
              </svg>
              <span>{language === 'ar' ? 'عداد 3D' : '3D Counter'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEffectsInitialTab('stamps');
                if (openMenu === 'effects' && effectsInitialTab === 'stamps') {
                  setOpenMenu('none');
                } else {
                  setOpenMenu('effects');
                }
              }}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 border ${
                activeStamp
                  ? 'bg-rose-600 text-white border-rose-700 shadow-sm animate-pulse'
                  : openMenu === 'effects' && effectsInitialTab === 'stamps'
                  ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                  : 'bg-rose-50/90 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/70 hover:bg-rose-100'
              }`}
              title={language === 'ar' ? 'الأختام الصوتية التفاعلية' : 'Interactive Sound Stamps'}
            >
              <StampIcon className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'الأختام' : 'Stamps'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEffectsInitialTab('stickers');
                toggleMenu('effects');
              }}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 ${
                openMenu === 'effects' && effectsInitialTab !== 'stamps' ? 'bg-rose-600 text-white shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <PartyPopper className="w-4 h-4 text-rose-500" style={openMenu === 'effects' && effectsInitialTab !== 'stamps' ? { color: 'white' } : undefined} />
              <span className="hidden md:inline">{t.effectsAndGames}</span>
            </button>

            {/* Dedicated Cursor & Pointer Effects Menu Button */}
            {(() => {
              const activeCursorMeta = CURSOR_EFFECTS_CATALOG.find((c) => c.id === cursorMode);
              const isActive = cursorMode !== 'normal';
              return (
                <button
                  type="button"
                  onClick={() => toggleMenu('cursorEffects')}
                  aria-expanded={openMenu === 'cursorEffects'}
                  className={`px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 border cursor-pointer ${
                    openMenu === 'cursorEffects'
                      ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                      : isActive
                        ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-400/60 shadow-sm'
                        : 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/70 hover:bg-indigo-100'
                  }`}
                  title={
                    language === 'ar'
                      ? 'تأثيرات مؤشر الماوس والقلم (مؤشرات ملاحقة، نيون، شريط ملون، قطة، أخطبوط فضائي...)'
                      : 'Cursor & Pointer Effects (Followers, Neon, Ribbon, Cat, Space Octopus...)'
                  }
                >
                  <MousePointer2 className="w-4 h-4 shrink-0" />
                  <span className="hidden md:inline">
                    {language === 'ar' ? 'تأثيرات المؤشر' : 'Cursor FX'}
                  </span>
                  {activeCursorMeta && (
                    <span className="text-sm leading-none" aria-hidden="true">
                      {activeCursorMeta.icon}
                    </span>
                  )}
                </button>
              );
            })()}

            {/* Dedicated Comprehensive Teacher Tools Button (23 Subjects) */}
            <button
              type="button"
              onClick={() => toggleMenu('teacherTools')}
              aria-expanded={openMenu === 'teacherTools'}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 border cursor-pointer ${
                openMenu === 'teacherTools'
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                  : 'bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/70 hover:bg-emerald-100'
              }`}
              title={
                language === 'ar'
                  ? 'أدوات المعلم التفاعلية الشاملة (٢٣ مادة دراسية وأداة حية على السبورة)'
                  : 'Comprehensive Teacher Tools (23 Interactive Subjects)'
              }
            >
              <Briefcase className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'أدوات المعلم' : 'Teacher Tools'}</span>
            </button>

            {/* Live HUD Pill */}
            <button
              type="button"
              onClick={toggleHudVisible}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 border transition-all active:scale-95 ${
                hud.visible
                  ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                  : 'bg-amber-50/90 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70'
              }`}
              title={language === 'ar' ? 'إظهار/إخفاء مؤشر النقاط' : 'Toggle Live Score HUD'}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span className="font-mono-num tabular-nums">{formatNum(hud.points, numeralMode)}</span>
            </button>

            {/* Deliberate Celebration & Encouragement Effects Picker */}
            <button
              ref={celebrateBtnRef}
              type="button"
              onClick={() => toggleMenu('celebrate')}
              aria-expanded={openMenu === 'celebrate'}
              aria-haspopup="dialog"
              className={`relative w-8 h-8 flex items-center justify-center rounded-full border text-sm transition-all hover:scale-110 active:scale-90 shrink-0 cursor-pointer ${
                openMenu === 'celebrate'
                  ? 'bg-amber-400 text-slate-900 border-amber-500 ring-2 ring-amber-300/80 shadow-md'
                  : 'bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/70 border-amber-200/80 dark:border-amber-800/70'
              }`}
              title={
                language === 'ar'
                  ? `مؤثرات التشجيع والاحتفال (الأخير: ${getCelebrationEffectMeta(lastCelebrationEffect).ar})`
                  : `Celebration Effects (Last: ${getCelebrationEffectMeta(lastCelebrationEffect).en})`
              }
            >
              🎉
            </button>

            <button
              type="button"
              onClick={() => { setOpenMenu('none'); setGamesModal({ open: true, tab: 'wheel3d' }); }}
              style={
                isCarnivalTheme
                  ? { background: 'linear-gradient(135deg, #F43F5E 0%, #F59E0B 50%, #06B6D4 100%)', color: '#FFFFFF' }
                  : activeToolBtnStyle
              }
              className="px-2.5 sm:px-3 py-1.5 rounded-2xl active:scale-95 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all"
            >
              <Dices className="w-4 h-4" />
              <span className="hidden sm:inline">{t.games}</span>
            </button>

            <button
              type="button"
              onClick={() => { setOpenMenu('none'); setGamesModal({ open: true, tab: 'hub100' }); }}
              className="px-2.5 sm:px-3 py-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-700 hover:to-fuchsia-700 text-white active:scale-95 text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm transition-all"
              title={language === 'ar' ? 'مركز ١٠٠ لعبة تعليمية ثلاثية الأبعاد' : '100 Interactive 3D Games Hub'}
            >
              <Gamepad2 className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'ar' ? '١٠٠ لعبة 3D' : '100 Games 3D'}</span>
            </button>
              </>
            )}
            </div>

          </div>
        )}

        {!uiCollapsed && !isChildMode && showPageJumpPopover && (
          <div
            ref={pageJumpDrag.containerRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              pageJumpDrag.bringToFront();
            }}
            style={pageJumpDrag.getFloatingStyle({ baseTransformX: '-50%' })}
            className="fixed bottom-20 left-1/2 w-72 max-w-[95vw]"
          >
            <div
              style={{
                ...themedPopoverSurfaceStyle,
                ...(pageJumpDrag.size.width != null || pageJumpDrag.size.height != null || pageJumpDrag.maximized
                  ? { height: '100%' }
                  : {}),
              }}
              className={`animate-ui-pop relative flex flex-col w-full rounded-2xl backdrop-blur-xl border-2 shadow-2xl p-3 space-y-2.5 overflow-hidden ${
                pageJumpDrag.maximized ? 'h-full' : ''
              }`}
            >
              <div
                onPointerDown={pageJumpDrag.startDrag}
                onDoubleClick={pageJumpDrag.resetPanel}
                className="flex items-center justify-between gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
              >
                <span className="flex items-center gap-1.5 min-w-0 truncate">
                  <GripVertical className="w-3.5 h-3.5 opacity-60 shrink-0" />
                  <span className="truncate">{language === 'ar' ? 'الانتقال المباشر لصفحة' : 'Jump to Page'}</span>
                </span>
                <PanelWindowControls
                  language={language}
                  collapsed={pageJumpDrag.collapsed}
                  onToggleCollapse={pageJumpDrag.toggleCollapsed}
                  maximized={pageJumpDrag.maximized}
                  onToggleMaximize={pageJumpDrag.toggleMaximized}
                  isCustomized={pageJumpDrag.isCustomized}
                  onReset={pageJumpDrag.resetPanel}
                  onClose={() => setShowPageJumpPopover(false)}
                  compact
                />
              </div>

              {!pageJumpDrag.collapsed && (
                <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-y-auto">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const targetPage = parseFlexiblePageNumber(boardPageJumpInput, pages.length, currentPageIdx + 1);
                      const nextIdx = targetPage - 1;
                      setCurrentPageIdx(nextIdx);
                      setSelectedIds([]);
                      if (roomId && !isRemoteChildRole) sendWs({ type: 'page:nav', currentPageIdx: nextIdx });
                      setShowPageJumpPopover(false);
                    }}
                    className="flex items-center gap-1.5 shrink-0"
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      autoFocus
                      value={boardPageJumpInput}
                      onChange={(e) => setBoardPageJumpInput(e.target.value)}
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border border-sky-300 dark:border-sky-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold font-mono-num text-center"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
                    >
                      {language === 'ar' ? 'انتقال' : 'Go'}
                    </button>
                  </form>

                  <div className="flex-1 min-h-0 max-h-40 overflow-y-auto grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-200 dark:border-slate-800">
                    {pages.map((pg, idx) => (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => {
                          setCurrentPageIdx(idx);
                          setSelectedIds([]);
                          if (roomId && !isRemoteChildRole) sendWs({ type: 'page:nav', currentPageIdx: idx });
                          setShowPageJumpPopover(false);
                        }}
                        className={`px-2 py-1.5 rounded-xl text-[11px] font-bold truncate border transition-colors ${
                          idx === currentPageIdx
                            ? 'bg-sky-600 text-white border-sky-700'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                        }`}
                        title={pg.name}
                      >
                        {formatNum(idx + 1, numeralMode)} · {pg.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!pageJumpDrag.collapsed && !pageJumpDrag.maximized && (
                <PanelResizeHandle
                  onPointerDown={pageJumpDrag.startResize}
                  rtl={language === 'ar'}
                  language={language}
                />
              )}
            </div>
          </div>
        )}

        {/* Active Board Stamp Quick Indicator Bar */}
        {activeStamp && !uiCollapsed && !isChildMode && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-rose-600 text-white shadow-xl border border-rose-400 text-xs font-extrabold animate-ui-pop">
            <StampIcon className="w-4 h-4 shrink-0" />
            <span>
              {language === 'ar'
                ? `وضع الختم: "${activeStamp.ar}" — انقري على السبورة أو الـ PDF للطباعة`
                : `Stamp Armed: "${activeStamp.en}" — Click Board or PDF to stamp`}
            </span>
            <button
              type="button"
              onClick={() => {
                setEffectsInitialTab('stamps');
                setOpenMenu('effects');
              }}
              className="px-2 py-0.5 rounded-lg bg-white/20 hover:bg-white/30"
            >
              {language === 'ar' ? 'تبديل' : 'Switch'}
            </button>
            <button
              type="button"
              onClick={() => setActiveStamp(null)}
              className="p-1 rounded-lg bg-white text-rose-600 hover:bg-rose-50"
              title={language === 'ar' ? 'إنهاء وضع الختم' : 'Exit Stamp Mode'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* STUDIO FLOATING POPOVERS */}
        <ThemePickerPopover
          visible={openMenu === 'themes'}
          onClose={() => setOpenMenu('none')}
          language={language}
          numeralMode={numeralMode}
          activeThemeId={interactiveThemeId}
          onSelectTheme={handleSelectInteractiveTheme}
          darkMode={darkMode}
          onToggleDarkMode={handleToggleDarkMode}
          ambientColorFlow={ambientColorFlow}
          onToggleAmbientColorFlow={() => setAmbientColorFlow((v) => !v)}
          motionEnabled={themeMotionEnabled}
          onToggleMotion={() => setThemeMotionEnabled((v) => !v)}
          soundMuted={soundMuted}
          onToggleSoundMuted={() => setSoundMuted((m) => !m)}
          themeAmbientAudioEnabled={themeAmbientAudioEnabled}
          onToggleThemeAmbientAudio={handleToggleThemeAmbientAudio}
          themeAudioVolume={themeAudioVolume}
          onChangeThemeAudioVolume={handleChangeThemeAudioVolume}
          backgroundOpacity={currentPage.backgroundOpacity ?? 1}
          onChangeBackgroundOpacity={(op) => updateCurrentPageMeta({ backgroundOpacity: op })}
          customThemes={customCartoonThemes}
          onSaveCustomTheme={handleSaveCustomCartoonTheme}
          onDeleteCustomTheme={handleDeleteCustomCartoonTheme}
          onResetDefaultTheme={handleResetDefaultTheme}
          ambientFxPrefs={ambientFxPrefs}
          onUpdateAmbientFxPrefs={handleUpdateAmbientFxPrefs}
          resolvedAmbientEffect={resolveAmbientEffect(
            ambientFxPrefs.mode,
            interactiveThemeId,
            currentPage.kidsTheme
          )}
          drawerSkin={drawerSkin}
          onSelectDrawerSkin={handleSelectDrawerSkin}
        />

        <BackgroundsPopover
          visible={openMenu === 'backgrounds'}
          onClose={() => setOpenMenu('none')}
          language={language}
          numeralMode={numeralMode}
          backgroundColor={currentPage.backgroundColor}
          backgroundOpacity={currentPage.backgroundOpacity ?? 1}
          layout={currentPage.layout}
          lineColor={currentPage.lineColor}
          accentLineColor={currentPage.accentLineColor}
          lineWidth={currentPage.lineWidth ?? 1}
          showLayoutLines={currentPage.showLayoutLines !== false}
          showMarginLine={currentPage.showMarginLine !== false}
          kidsTheme={currentPage.kidsTheme}
          kidsThemeOpacity={currentPage.kidsThemeOpacity}
          customBgSrc={currentPage.customBgSrc}
          customBgFit={currentPage.customBgFit}
          customBgOpacity={currentPage.customBgOpacity}
          pdfImporting={pdfImporting}
          showGridOverlay={Boolean(currentPage.showGridOverlay)}
          gridDensity={currentPage.gridDensity || 'medium'}
          gridSnapEnabled={gridSnapEnabled}
          ambientColorFlow={ambientColorFlow}
          onChangeBgColor={(c) => updateCurrentPageMeta({ backgroundColor: c })}
          onChangeBackgroundOpacity={(op) => updateCurrentPageMeta({ backgroundOpacity: op })}
          onChangeLayout={(l) => updateCurrentPageMeta({ layout: l })}
          onChangeLineColor={(c) => updateCurrentPageMeta({ lineColor: c })}
          onChangeAccentLineColor={(c) => updateCurrentPageMeta({ accentLineColor: c })}
          onChangeLineWidth={(w) => updateCurrentPageMeta({ lineWidth: w })}
          onToggleLayoutLines={() =>
            updateCurrentPageMeta({ showLayoutLines: currentPage.showLayoutLines === false })
          }
          onToggleMarginLine={() =>
            updateCurrentPageMeta({ showMarginLine: currentPage.showMarginLine === false })
          }
          onToggleGridOverlay={() => updateCurrentPageMeta({ showGridOverlay: !currentPage.showGridOverlay })}
          onChangeGridDensity={(d: GridDensity) => updateCurrentPageMeta({ gridDensity: d })}
          onToggleGridSnap={() => setGridSnapEnabled((v) => !v)}
          onToggleAmbientColorFlow={() => setAmbientColorFlow((v) => !v)}
          onChangeKidsTheme={(th) => {
            const patch: Partial<BoardPage> = { kidsTheme: th };
            if (th !== 'none') {
              const bgOp = currentPage.backgroundOpacity;
              if (typeof bgOp !== 'number' || !Number.isFinite(bgOp) || bgOp <= 0.01) {
                patch.backgroundOpacity = 1;
              }
              const ktOp = currentPage.kidsThemeOpacity;
              if (typeof ktOp !== 'number' || !Number.isFinite(ktOp) || ktOp <= 0.01) {
                patch.kidsThemeOpacity = 1;
              }
              if (currentPage.customBgSrc && currentPage.customBgFit === 'cover') {
                patch.customBgFit = 'contain';
              }
            }
            updateCurrentPageMeta(patch);
            if (isMovieCartoonBg(th)) {
              handleUpdateCartoonBgPrefs({ selectedId: th });
            }
          }}
          onChangeKidsThemeOpacity={(op) => updateCurrentPageMeta({ kidsThemeOpacity: op })}
          kidsThemeFit={currentPage.kidsThemeFit ?? 'adaptive'}
          onChangeKidsThemeFit={(fit) => updateCurrentPageMeta({ kidsThemeFit: fit })}
          boardFrame={currentPage.boardFrame ?? 'none'}
          onChangeBoardFrame={(bf) => updateCurrentPageMeta({ boardFrame: bf })}
          onUploadCustomBg={handleUploadCustomBg}
          onClearCustomBg={() =>
            updateCurrentPageMeta({ customBgSrc: undefined, customBgBox: undefined, customBgOpacity: 1 })
          }
          onChangeCustomBgFit={(fit) => updateCurrentPageMeta({ customBgFit: fit })}
          onChangeCustomBgOpacity={(op) => updateCurrentPageMeta({ customBgOpacity: op })}
          onImportPdfToBoard={handleImportPdfToBoard}
          cartoonOverlayDimmer={cartoonBgPrefs.overlayDimmer}
          cartoonDimmerTone={cartoonBgPrefs.dimmerTone}
          cycleCartoonOnly={cartoonBgPrefs.cycleCartoonOnly}
          onChangeCartoonOverlayDimmer={(val) => handleUpdateCartoonBgPrefs({ overlayDimmer: val })}
          onChangeCartoonDimmerTone={(tone: CartoonBgDimmerTone) =>
            handleUpdateCartoonBgPrefs({ dimmerTone: tone })
          }
          onToggleCycleCartoonOnly={handleToggleCycleCartoonOnly}
        />

        {/* Presentation & Multimedia Popover */}
        {openMenu === 'media' && (
          <div
            ref={mediaPopoverDrag.containerRef}
            style={mediaPopoverDrag.getFloatingStyle({ baseTransformX: '-50%' })}
            onPointerDown={() => mediaPopoverDrag.bringToFront()}
            className="fixed bottom-20 left-1/2 w-[95vw] max-w-[95vw] sm:max-w-lg"
          >
            <div
              style={{
                ...themedPopoverSurfaceStyle,
                ...(mediaPopoverDrag.size.width != null || mediaPopoverDrag.size.height != null || mediaPopoverDrag.maximized
                  ? { height: '100%' }
                  : {}),
              }}
              className={`animate-ui-pop relative flex flex-col w-full ${activeTheme.uiRadiusClass} backdrop-blur-2xl shadow-[0_20px_50px_-12px_rgba(15,23,42,0.3)] border-2 p-4 sm:p-5 overflow-hidden ${
                mediaPopoverDrag.maximized ? 'h-full' : 'max-h-[85vh]'
              }`}
            >
              <div
                onPointerDown={mediaPopoverDrag.startDrag}
                onDoubleClick={mediaPopoverDrag.resetPanel}
                className={`flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none touch-none shrink-0 ${
                  mediaPopoverDrag.collapsed ? '' : 'pb-2 mb-3 border-b'
                }`}
                style={{ borderColor: themePalette.borderColor }}
                title={language === 'ar' ? 'اسحب لتحريك النافذة' : 'Drag to move'}
              >
                <span className="font-bold text-sm flex items-center gap-1.5 min-w-0">
                  <GripVertical className="w-4 h-4 opacity-50 shrink-0" />
                  <span className="truncate">{t.presentation}</span>
                </span>
                <PanelWindowControls
                  language={language}
                  collapsed={mediaPopoverDrag.collapsed}
                  onToggleCollapse={mediaPopoverDrag.toggleCollapsed}
                  maximized={mediaPopoverDrag.maximized}
                  onToggleMaximize={mediaPopoverDrag.toggleMaximized}
                  isCustomized={mediaPopoverDrag.isCustomized}
                  onReset={mediaPopoverDrag.resetPanel}
                  onClose={() => setOpenMenu('none')}
                  compact
                />
              </div>
              {!mediaPopoverDrag.collapsed && (
                <div className="flex-1 min-h-0 overflow-y-auto">
              {/* Live Laser Pointer & Pacing Quick Controls */}
              <div
                className="mb-3 p-2.5 rounded-2xl border bg-gradient-to-br from-amber-50/80 via-white/90 to-sky-50/70 dark:from-slate-800/80 dark:via-slate-900/80 dark:to-slate-800/80"
                style={{ borderColor: themePalette.borderColor }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTool(activeTool === 'laser' ? 'pen' : 'laser');
                      soundEngine.playClick();
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all cursor-pointer ${
                      activeTool === 'laser'
                        ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                    }`}
                  >
                    <Crosshair className="w-4 h-4" />
                    <span>{language === 'ar' ? 'مؤشر الليزر' : 'Laser Pointer'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {[
                      { hex: '#EF4444', label: language === 'ar' ? 'أحمر' : 'Red' },
                      { hex: '#10B981', label: language === 'ar' ? 'أخضر' : 'Green' },
                      { hex: '#06B6D4', label: language === 'ar' ? 'سماوي' : 'Cyan' },
                      { hex: '#F59E0B', label: language === 'ar' ? 'ذهبي' : 'Gold' },
                    ].map((swatch) => (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => {
                          setLaserColor(swatch.hex);
                          setActiveTool('laser');
                        }}
                        title={swatch.label}
                        className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                          laserColor === swatch.hex
                            ? 'scale-115 border-slate-900 dark:border-white shadow'
                            : 'border-white/80 dark:border-slate-700 opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setLaserTrailFade((f) => (f === 'long' ? 'short' : 'long'))}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-sky-400 cursor-pointer"
                      title={language === 'ar' ? 'تبديل مدة تلاشي أثر الليزر' : 'Toggle laser trail fade duration'}
                    >
                      {laserTrailFade === 'short'
                        ? language === 'ar'
                          ? 'تلاشي سريع'
                          : 'Short Trail'
                        : language === 'ar'
                          ? 'تلاشي ممتد'
                          : 'Long Trail'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] font-extrabold">
                  <button
                    type="button"
                    onClick={() => {
                      setShowHourglass3D((v) => !v);
                      setOpenMenu('none');
                    }}
                    className={`px-2.5 py-2 rounded-xl border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      showHourglass3D
                        ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                    }`}
                  >
                    <Hourglass className="w-4 h-4 shrink-0" />
                    <span>{language === 'ar' ? 'ساعة رملية 3D' : '3D Hourglass'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setViewFrozen((v) => !v);
                      setOpenMenu('none');
                      soundEngine.playClick();
                    }}
                    className={`px-2.5 py-2 rounded-xl border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      viewFrozen
                        ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                    }`}
                  >
                    {viewFrozen ? <Unlock className="w-4 h-4 shrink-0" /> : <Lock className="w-4 h-4 shrink-0" />}
                    <span>{language === 'ar' ? 'تجميد العرض' : 'Freeze View'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      void handleToggleFullscreen();
                      setOpenMenu('none');
                    }}
                    className={`px-2.5 py-2 rounded-xl border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isFullscreen
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {isFullscreen ? <Minimize2 className="w-4 h-4 shrink-0" /> : <Maximize2 className="w-4 h-4 shrink-0" />}
                    <span>{language === 'ar' ? 'ملء الشاشة' : 'Fullscreen'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
                <button type="button" onClick={() => { setShowTimer((v) => !v); setOpenMenu('none'); }} className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 hover:border-sky-400 ${showTimer ? 'bg-sky-100 dark:bg-sky-950/60 border-sky-400 text-sky-900 dark:text-sky-100' : 'bg-slate-50/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'}`}>
                  <Timer className="w-5 h-5 text-sky-600" />
                  <span>{t.timer}</span>
                </button>
                <button type="button" onClick={() => { setShowCurtain((v) => !v); setOpenMenu('none'); }} className="p-3 rounded-xl border bg-slate-50/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1.5 hover:border-sky-400">
                  <EyeOff className="w-5 h-5 text-indigo-600" />
                  <span>{t.curtain}</span>
                </button>
                <button type="button" onClick={() => { setShowSpotlight((v) => !v); setOpenMenu('none'); }} className="p-3 rounded-xl border bg-slate-50/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1.5 hover:border-sky-400">
                  <Sun className="w-5 h-5 text-amber-500" />
                  <span>{t.spotlight}</span>
                </button>
                <button type="button" onClick={() => { setShowMagnifier((v) => !v); setOpenMenu('none'); }} className="p-3 rounded-xl border bg-slate-50/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1.5 hover:border-sky-400">
                  <Search className="w-5 h-5 text-emerald-600" />
                  <span>{t.magnifier}</span>
                </button>
                <button type="button" onClick={() => { setShowPdfModal(true); setOpenMenu('none'); }} className="p-3 rounded-xl border bg-slate-50/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1.5 hover:border-sky-400">
                  <FileText className="w-5 h-5 text-rose-600" />
                  <span>{t.pdfAnnotator}</span>
                </button>
                <button type="button" onClick={() => { imageInputRef.current?.click(); setOpenMenu('none'); }} className="p-3 rounded-xl border bg-slate-50/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1.5 hover:border-sky-400">
                  <ImageIcon className="w-5 h-5 text-sky-600" />
                  <span>{t.insertImage}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setShowWebcam((v) => !v); setOpenMenu('none'); }}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 ${
                    showWebcam
                      ? 'bg-purple-100 dark:bg-purple-950/60 border-purple-400 text-purple-800 dark:text-purple-200'
                      : 'bg-slate-50/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  <Camera className="w-5 h-5 text-purple-600" />
                  <span>{t.webcam}</span>
                </button>
                <button type="button" onClick={() => { setShowWebEmbed(true); setOpenMenu('none'); }} className="p-3 rounded-xl border bg-slate-50/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1.5 hover:border-sky-400">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <span>{t.webEmbed}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { handleToggleScreenOverlay(); setOpenMenu('none'); }}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 col-span-2 ${
                    screenCapture.isActive
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:border-sky-400'
                  }`}
                >
                  {screenCapture.isActive ? <MonitorOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
                  <span>{screenCapture.isActive ? t.stopScreenOverlay : t.screenOverlay}</span>
                </button>
                <button type="button" onClick={() => { setShowRecorder(true); setOpenMenu('none'); }} className="p-3 rounded-xl border bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 flex flex-col items-center gap-1.5 hover:border-rose-400 col-span-2">
                  <Video className="w-5 h-5" />
                  <span>{t.screenRecorder}</span>
                </button>
              </div>
                </div>
              )}
              {!mediaPopoverDrag.collapsed && !mediaPopoverDrag.maximized && (
                <PanelResizeHandle
                  onPointerDown={mediaPopoverDrag.startResize}
                  rtl={language === 'ar'}
                  language={language}
                />
              )}
            </div>
          </div>
        )}

        {/* Clear All Options Menu Popover */}
        {openMenu === 'clearAll' && (
          <div
            ref={clearAllPopoverDrag.containerRef}
            style={clearAllPopoverDrag.getFloatingStyle({ baseTransformX: '-50%' })}
            onPointerDown={() => clearAllPopoverDrag.bringToFront()}
            className="fixed bottom-20 left-1/2 w-[95vw] max-w-[95vw] sm:max-w-md"
          >
            <div
              style={{
                ...themedPopoverSurfaceStyle,
                ...(clearAllPopoverDrag.size.width != null ||
                clearAllPopoverDrag.size.height != null ||
                clearAllPopoverDrag.maximized
                  ? { height: '100%' }
                  : {}),
              }}
              className={`animate-ui-pop relative flex flex-col w-full ${activeTheme.uiRadiusClass} backdrop-blur-2xl shadow-[0_20px_50px_-12px_rgba(15,23,42,0.32)] border-2 p-4 sm:p-5 overflow-hidden ${
                clearAllPopoverDrag.maximized ? 'h-full' : 'max-h-[85vh]'
              }`}
            >
              <div
                onPointerDown={clearAllPopoverDrag.startDrag}
                onDoubleClick={clearAllPopoverDrag.resetPanel}
                className={`flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none touch-none shrink-0 ${
                  clearAllPopoverDrag.collapsed ? '' : 'pb-2.5 mb-3 border-b border-slate-200 dark:border-slate-800'
                }`}
                title={language === 'ar' ? 'اسحب لتحريك القائمة' : 'Drag to move'}
              >
                <span className="font-extrabold text-sm flex items-center gap-2 text-rose-700 dark:text-rose-300 min-w-0">
                  <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                  <Eraser className="w-4 h-4 shrink-0" />
                  <span className="truncate">{language === 'ar' ? 'اختاري نوع المسح المطلوب' : 'Choose What to Clear'}</span>
                </span>
                <PanelWindowControls
                  language={language}
                  collapsed={clearAllPopoverDrag.collapsed}
                  onToggleCollapse={clearAllPopoverDrag.toggleCollapsed}
                  maximized={clearAllPopoverDrag.maximized}
                  onToggleMaximize={clearAllPopoverDrag.toggleMaximized}
                  isCustomized={clearAllPopoverDrag.isCustomized}
                  onReset={clearAllPopoverDrag.resetPanel}
                  onClose={() => setOpenMenu('none')}
                  compact
                />
              </div>

              {!clearAllPopoverDrag.collapsed && (
                <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2" onPointerDown={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  disabled={isEraserSweeping}
                  onClick={handleClearEntireBoard}
                  className="w-full p-3 rounded-2xl border border-rose-200 dark:border-rose-800/80 bg-rose-50/90 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-start flex items-start gap-3 transition-all active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <div className="p-2 rounded-xl bg-rose-600 text-white shrink-0 mt-0.5">
                    <Trash2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-extrabold text-rose-800 dark:text-rose-200">
                      {language === 'ar' ? 'امسح كل ما هو موجود على السبورة' : 'Clear everything on the board'}
                    </div>
                    <div className="text-[11px] font-medium text-rose-700/80 dark:text-rose-300/80 mt-0.5">
                      {language === 'ar'
                        ? 'يمسح الصفحات والخلفيات والملفات والنصوص والرسومات والأختام تدريجياً بالممحاة الكبيرة'
                        : 'Wipes all pages, backgrounds, files, text, drawings & stamps with the big eraser'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isEraserSweeping}
                  onClick={handleClearExceptBackground}
                  className="w-full p-3 rounded-2xl border border-amber-200 dark:border-amber-800/80 bg-amber-50/80 dark:bg-amber-950/30 hover:bg-amber-100/90 dark:hover:bg-amber-900/40 text-start flex items-start gap-3 transition-all active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <div className="p-2 rounded-xl bg-amber-500 text-white shrink-0 mt-0.5">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-200">
                      {language === 'ar' ? 'امسح كله ما عدا الخلفية' : 'Clear everything except background'}
                    </div>
                    <div className="text-[11px] font-medium text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                      {language === 'ar'
                        ? 'يزيل كل الرسومات والنصوص والصور والملحقات مع الإبقاء على الخلفية فقط'
                        : 'Removes all interactive layers & drawings while keeping only the background'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isEraserSweeping}
                  onClick={handleClearAllPdfs}
                  className="w-full p-3 rounded-2xl border border-sky-200 dark:border-sky-800/80 bg-sky-50/80 dark:bg-sky-950/30 hover:bg-sky-100/90 dark:hover:bg-sky-900/40 text-start flex items-start gap-3 transition-all active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <div className="p-2 rounded-xl bg-sky-600 text-white shrink-0 mt-0.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-extrabold text-sky-900 dark:text-sky-200">
                      {language === 'ar' ? 'امسح كل ملفات الـ PDF' : 'Clear all PDF files'}
                    </div>
                    <div className="text-[11px] font-medium text-sky-800/80 dark:text-sky-300/80 mt-0.5">
                      {language === 'ar'
                        ? 'يحذف جميع صفحات وملفات الـ PDF المرفقة على السبورة وكتاب الـ PDF التفاعلي'
                        : 'Removes all attached PDF pages from the board & flipbook viewer'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isEraserSweeping}
                  onClick={handleClearAllDrawings}
                  className="w-full p-3 rounded-2xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/80 dark:bg-indigo-950/30 hover:bg-indigo-100/90 dark:hover:bg-indigo-900/40 text-start flex items-start gap-3 transition-all active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <div className="p-2 rounded-xl bg-indigo-600 text-white shrink-0 mt-0.5">
                    <PenTool className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-extrabold text-indigo-900 dark:text-indigo-200">
                      {language === 'ar' ? 'مسح الكتابة والرسومات فقط' : 'Clear writing & drawings only'}
                    </div>
                    <div className="text-[11px] font-medium text-indigo-800/80 dark:text-indigo-300/80 mt-0.5">
                      {language === 'ar'
                        ? 'يزيل خطوط القلم والأشكال والنصوص والستيكرات فقط مع الإبقاء على الخلفية والشبكة والقوالب'
                        : 'Removes pen strokes, shapes, text & stickers while keeping background, grid & templates'}
                    </div>
                  </div>
                </button>
              </div>
              )}
              {!clearAllPopoverDrag.collapsed && !clearAllPopoverDrag.maximized && (
                <PanelResizeHandle
                  onPointerDown={clearAllPopoverDrag.startResize}
                  rtl={language === 'ar'}
                  language={language}
                />
              )}
            </div>
          </div>
        )}

        {/* Unified Interactive Teachers Library & 3D Science Hub (Math + Arabic + English + All Subjects) */}
        <UnifiedLibraryHubModal
          visible={libraryHub.open}
          onClose={() => setLibraryHub((prev) => ({ ...prev, open: false }))}
          language={language}
          numeralMode={numeralMode}
          currentLayout={currentPage.layout}
          initialCategory={libraryHub.category}
          initialToolId={libraryHub.toolId}
          onInsertText={insertBoardText}
          onInsertImage={(url, w, h, label) => insertImageDataUrl(url, w, h, label)}
          onSpawnMathWidget={(payload) => {
            const { centerWorldX, centerWorldY } = getSafeViewportMetrics();
            const w = Math.min(720, Math.max(420, payload.width));
            const h = Math.min(540, Math.max(320, payload.height));
            const widgetEl: MathWidgetElement = {
              id: `mathw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              type: 'mathWidget',
              toolId: payload.toolId,
              titleAr: payload.titleAr,
              titleEn: payload.titleEn,
              icon: payload.icon,
              x: Math.round(centerWorldX - w / 2),
              y: Math.round(centerWorldY - h / 2),
              width: w,
              height: h,
              minimized: false,
              locked: false,
              opacity: 1,
              widgetLanguage: payload.language,
              numeralMode: payload.numeralMode,
            };
            commitElements([...currentPage.elements, widgetEl]);
            setSelectedIds([widgetEl.id]);
          }}
          onSpawnManipulative={(kind, overrides) => {
            const { centerWorldX, centerWorldY } = getSafeViewportMetrics();
            const origin = { x: centerWorldX, y: centerWorldY };
            const el = createManipulativeElement(
              kind,
              currentPage.elements.length,
              origin,
              overrides,
              canvasSizeRef.current
            );
            commitElements([...currentPage.elements, el]);
          }}
          onSpawnManipulativesBatch={(kinds) => {
            const { centerWorldX, centerWorldY } = getSafeViewportMetrics();
            const origin = { x: centerWorldX, y: centerWorldY };
            const created = kinds.map((k, idx) =>
              createManipulativeElement(k, currentPage.elements.length + idx, origin, undefined, canvasSizeRef.current)
            );
            commitElements([...currentPage.elements, ...created]);
          }}
          rulerState={rulerState}
          protractorState={protractorState}
          compassState={compassState}
          setSquareState={setSquareState}
          showCalculator={showCalculator}
          onToggleRuler={() => setRulerState((p) => ({ ...p, visible: !p.visible }))}
          onToggleProtractor={() => setProtractorState((p) => ({ ...p, visible: !p.visible }))}
          onToggleCompass={() => setCompassState((p) => ({ ...p, visible: !p.visible }))}
          onToggleSetSquare={() => setSetSquareState((p) => ({ ...p, visible: !p.visible }))}
          onToggleCalculator={() => setShowCalculator((v) => !v)}
          onChangeLayout={(layout) => updateCurrentPageMeta({ layout })}
          onSetPenColor={(hex) => {
            setColor(hex);
            setActiveTool('pen');
          }}
          onOpenGamesModal={(tab) => setGamesModal({ open: true, tab })}
          onOpenSubjectFolder={(tab) => setSubjectFolderModal({ open: true, tab })}
          onOpenManipulativesPanel={() => setShowManipulatives(true)}
          onToggleTimer={() => setShowTimer((v) => !v)}
          onToggleCurtain={() => setShowCurtain((v) => !v)}
          onToggleSpotlight={() => setShowSpotlight((v) => !v)}
          onOpenStickers={() => {
            setEffectsInitialTab('stickers');
            setOpenMenu('effects');
          }}
          onCelebrate={() => triggerEffect('confetti')}
          onToggleLanguage={() => setLanguage((l) => (l === 'ar' ? 'en' : 'ar'))}
          onToggleNumeralMode={() => setNumeralMode((m) => (m === 'western' ? 'eastern' : 'western'))}
          onAwardStar={(reason) => recordHudMark('star', reason, true, 10)}
          onLaunchLessonPathway={(ctx) => {
            setActiveLessonPathway(ctx);
            setLibraryHub((prev) => ({ ...prev, open: false }));
          }}
        />

        <EffectsAndStickersPopover
          visible={openMenu === 'effects'}
          onClose={() => setOpenMenu('none')}
          language={language}
          cursorMode={cursorMode}
          setCursorMode={setCursorMode}
          onTriggerEffect={triggerEffect}
          onInsertSticker={(url, w, h, label, soundKind) =>
            insertImageDataUrl(url, w, h, label, soundKind)
          }
          initialTab={effectsInitialTab}
          activeStamp={activeStamp}
          onSelectStamp={(st) => setActiveStamp(st)}
          onClearBoardStamps={handleClearBoardStamps}
          onTriggerAnimatedSticker={handleTriggerAnimatedSticker}
          activeTheme={activeTheme}
          teacherCharSettings={teacherCharSettings}
          onUpdateTeacherCharSettings={handleUpdateTeacherCharSettings}
          onTriggerTeacherPose={handleTriggerTeacherPose}
          onSpawnKids3DSticker={handleSpawnKids3DSticker}
          onClearAllKids3D={handleClearAllKids3D}
          placedKids3DCount={placedKids3D.length}
          placedKids3D={placedKids3D}
          dockedKids3D={dockedKids3D}
          onUnpinKids3DItem={handleUnpinKids3DItem}
          onRemoveKids3DItem={handleRemoveKids3DItem}
          onRemoveFromKids3DDock={handleRemoveFromKids3DDock}
          onClearAllDockedKids3D={handleClearAllDockedKids3D}
          soundMuted={soundMuted}
          effectsMuted={effectsMuted}
          onToggleEffectsMuted={handleToggleEffectsMuted}
          effectsQuality={effectsQuality}
          onChangeEffectsQuality={handleChangeEffectsQuality}
        />

        <CursorEffectsPopover
          visible={openMenu === 'cursorEffects'}
          onClose={() => setOpenMenu('none')}
          language={language}
          cursorMode={cursorMode}
          setCursorMode={setCursorMode}
          effectScale={cursorEffectScale}
          setEffectScale={setCursorEffectScale}
          effectColor={cursorEffectColor}
          setEffectColor={setCursorEffectColor}
          turboMode={turboMode}
          onDisableTurbo={() => setTurboMode(false)}
        />

        <TeacherToolsPopover
          visible={openMenu === 'teacherTools'}
          onClose={() => setOpenMenu('none')}
          language={language}
          numeralMode={numeralMode}
          onSpawnWidget={(payload) => {
            const { centerWorldX, centerWorldY } = getSafeViewportMetrics();
            const isSplit3d = payload.viewMode3d === 'split';
            const w = Math.min(isSplit3d ? 860 : 720, Math.max(400, payload.width));
            const h = Math.min(580, Math.max(320, payload.height));
            const widgetEl: MathWidgetElement = {
              id: `mathw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              type: 'mathWidget',
              toolId: payload.toolId,
              titleAr: payload.titleAr,
              titleEn: payload.titleEn,
              icon: payload.icon,
              x: Math.round(centerWorldX - w / 2),
              y: Math.round(centerWorldY - h / 2),
              width: w,
              height: h,
              minimized: false,
              locked: false,
              opacity: 1,
              widgetLanguage: language,
              numeralMode,
              depth3d: true,
              viewMode3d: payload.viewMode3d || '2d',
            };
            commitElements([...currentPage.elements, widgetEl]);
            setSelectedIds([widgetEl.id]);
          }}
          onSpawnSticky={insertStickyNote}
          onToggleCalculator={() => setShowCalculator((v) => !v)}
          onToggleCompass={() => setCompassState((p) => ({ ...p, visible: !p.visible }))}
          onToggleRuler={() => setRulerState((p) => ({ ...p, visible: !p.visible }))}
          onToggleProtractor={() => setProtractorState((p) => ({ ...p, visible: !p.visible }))}
          onToggleSetSquare={() => setSetSquareState((p) => ({ ...p, visible: !p.visible }))}
          activeCalculator={showCalculator}
          activeCompass={compassState.visible}
          activeRuler={rulerState.visible}
          activeProtractor={protractorState.visible}
          activeSetSquare={setSquareState.visible}
        />

        <CelebrationPickerPopover
          visible={openMenu === 'celebrate'}
          onClose={() => setOpenMenu('none')}
          onSelectEffect={handleSelectCelebrationEffect}
          lastSelectedEffect={lastCelebrationEffect}
          language={language}
          darkMode={darkMode}
          activeTheme={activeTheme}
          themePalette={themePalette}
          anchorButtonRef={celebrateBtnRef}
          effectsMuted={effectsMuted}
          onToggleEffectsMuted={handleToggleEffectsMuted}
          effectsQuality={effectsQuality}
          onChangeEffectsQuality={handleChangeEffectsQuality}
        />

        {/* FLOATING WIDGETS & OVERLAYS */}
        <ScientificCalculator
          visible={showCalculator}
          onClose={() => setShowCalculator(false)}
          numeralMode={numeralMode}
          language={language}
          onInsertResult={insertBoardText}
        />

        <MathManipulativesModal
          visible={showManipulatives}
          onClose={() => setShowManipulatives(false)}
          elements={currentPage.elements}
          numeralMode={numeralMode}
          language={language}
          getSpawnOrigin={() => {
            const { centerWorldX, centerWorldY } = getSafeViewportMetrics();
            return { x: centerWorldX, y: centerWorldY };
          }}
          getViewportSize={() => canvasSizeRef.current}
          onAddManipulative={(el) => commitElements([...currentPage.elements, el])}
          onInsertFractionVisual={(url, w, h, label) => insertImageDataUrl(url, w, h, label)}
          onToggleCoordinateGrid={() => {
            updateCurrentPageMeta({
              layout: currentPage.layout === 'coordinate' ? 'grid' : 'coordinate',
              showGridOverlay: true,
            });
            setShowManipulatives(false);
          }}
        />

        <FloatingBeadCounter3D
          visible={showBeadCounter3D}
          onClose={() => setShowBeadCounter3D(false)}
          language={language}
          numeralMode={numeralMode}
        />

        <SubjectFoldersModal
          visible={subjectFolderModal.open}
          initialTab={subjectFolderModal.tab}
          onClose={() => setSubjectFolderModal((s) => ({ ...s, open: false }))}
          language={language}
          numeralMode={numeralMode}
          onToggleNumeralMode={() => setNumeralMode((m) => (m === 'western' ? 'eastern' : 'western'))}
          currentLayout={currentPage.layout}
          elementsCount={currentPage.elements.length}
          getSpawnOrigin={() => {
            const { centerWorldX, centerWorldY } = getSafeViewportMetrics();
            return { x: centerWorldX, y: centerWorldY };
          }}
          rulerState={rulerState}
          protractorState={protractorState}
          compassState={compassState}
          setSquareState={setSquareState}
          showCalculator={showCalculator}
          activeTool={activeTool}
          activeShape={activeShape}
          shapeFilled={shapeFilled}
          autoShapeEnabled={autoShapeEnabled}
          fontFamily={fontFamily}
          onToggleRuler={() => setRulerState((p) => ({ ...p, visible: !p.visible }))}
          onToggleProtractor={() => setProtractorState((p) => ({ ...p, visible: !p.visible }))}
          onToggleCompass={() => setCompassState((p) => ({ ...p, visible: !p.visible }))}
          onToggleSetSquare={() => setSetSquareState((p) => ({ ...p, visible: !p.visible }))}
          onToggleCalculator={() => setShowCalculator((v) => !v)}
          onOpenManipulativesPanel={() => setShowManipulatives(true)}
          onAddManipulative={(el) => commitElements([...currentPage.elements, el])}
          onAddManipulativesBatch={(els) => commitElements([...currentPage.elements, ...els])}
          onChangeLayout={(layout) => updateCurrentPageMeta({ layout })}
          onSelectShape={(shape) => {
            setActiveShape(shape);
            setActiveTool('shape');
          }}
          onSetShapeFilled={setShapeFilled}
          onToggleAutoShape={() => setAutoShapeEnabled((v) => !v)}
          onSetTool={setActiveTool}
          onSetFontFamily={setFontFamily}
          onInsertText={insertBoardText}
          onInsertImage={(url, w, h, label) => insertImageDataUrl(url, w, h, label)}
        />

        <TimerWidget
          visible={showTimer}
          onClose={() => setShowTimer(false)}
          numeralMode={numeralMode}
          language={language}
        />

        <Hourglass3DWidget
          visible={showHourglass3D}
          onClose={() => setShowHourglass3D(false)}
          numeralMode={numeralMode}
          language={language}
        />

        <ScreenCurtain visible={showCurtain} onClose={() => setShowCurtain(false)} language={language} />
        <SpotlightOverlay visible={showSpotlight} onClose={() => setShowSpotlight(false)} language={language} />
        <MagnifierLens
          visible={showMagnifier}
          onClose={() => setShowMagnifier(false)}
          language={language}
          numeralMode={numeralMode}
        />

        <WebcamWidget
          visible={showWebcam}
          onClose={() => setShowWebcam(false)}
          language={language}
          onSnapToBoard={(url) => insertImageDataUrl(url, 380, 220, 'Webcam Snap')}
          workspaceRef={boardStageRef}
          cameraSnapshotRef={cameraSnapshotRef}
          suppressVisualForRecording={suppressCameraVisual}
        />

        <WebEmbedModal
          visible={showWebEmbed}
          onClose={() => setShowWebEmbed(false)}
          language={language}
          onInsertEmbed={(url, title) => {
            const { availWorldW, availWorldH, centerWorldX, centerWorldY } = getSafeViewportMetrics();
            const w = Math.max(240, Math.min(480, Math.round(availWorldW * 0.88)));
            const h = Math.max(180, Math.min(Math.round(w * (300 / 440)), Math.round(availWorldH * 0.72)));
            commitElements([
              ...currentPage.elements,
              {
                id: `emb-${Date.now()}`,
                type: 'embed',
                x: centerWorldX - w / 2,
                y: centerWorldY - h / 2,
                width: w,
                height: h,
                url,
                title,
                opacity: 1,
              },
            ]);
          }}
        />

        <PdfAnnotatorModal
          visible={showPdfModal}
          onClose={() => setShowPdfModal(false)}
          language={language}
          numeralMode={numeralMode}
          activeBoardStamp={activeStamp}
          resetNonce={pdfResetNonce}
          onInsertPageToBoard={(url, w, h) => insertImageDataUrl(url, w, h, 'PDF Page')}
          onImportAllPagesToBoard={(pagesData, startOffset) =>
            handleImportRenderedPdfPages(pagesData, startOffset)
          }
        />

        <PdfPagePickerModal
          visible={Boolean(pendingBoardPdf)}
          pdfDoc={pendingBoardPdf?.doc ?? null}
          fileName={pendingBoardPdf?.fileName ?? ''}
          language={language}
          numeralMode={numeralMode}
          importing={pdfImporting}
          onClose={() => {
            if (!pdfImporting) setPendingBoardPdf(null);
          }}
          onImportPages={handleConfirmBoardPdfImport}
        />

        <AmbientAudioWidget
          visible={showAmbientAudio}
          onClose={() => setShowAmbientAudio(false)}
          language={language}
          numeralMode={numeralMode}
        />

        <AnimatedStickerStage
          popups={animatedPopups}
          language={language}
          darkMode={darkMode}
          onReplay={(id, is3D) => scheduleAnimatedDismiss(id, is3D ? 12000 : 6000)}
          onInteract={(id) => scheduleAnimatedDismiss(id, 12000)}
          onDismiss={(id) => {
            const tid = animatedDismissTimersRef.current.get(id);
            if (tid !== undefined) {
              window.clearTimeout(tid);
              animatedDismissTimersRef.current.delete(id);
            }
            setAnimatedPopups((prev) => prev.filter((item) => item.instanceId !== id));
          }}
          onPinToBoard={(url, w, h, label, soundKind) =>
            insertImageDataUrl(url, w, h, label, soundKind)
          }
        />

        <TeacherCharacter3DStage
          popup={teacherCharPopup}
          settings={teacherCharSettings}
          onUpdateSettings={handleUpdateTeacherCharSettings}
          onDismiss={() => setTeacherCharPopup(null)}
          language={language}
          numeralMode={numeralMode}
        />

        <Kids3DStickerStage
          items={placedKids3D}
          dockedItems={dockedKids3D}
          language={language}
          numeralMode={numeralMode}
          soundMuted={soundMuted}
          onUpdateItem={handleUpdateKids3DItem}
          onRemoveItem={handleRemoveKids3DItem}
          onDockItem={handleDockKids3DItem}
          onClearAll={handleClearAllKids3D}
          onClearAllDock={handleClearAllDockedKids3D}
          onSpawnFromDock={handleSpawnFromKids3DDock}
          onRemoveFromDock={handleRemoveFromKids3DDock}
        />

        <ThreeEffectsStage
          ref={threeEffectsRef}
          quality={effectsQuality}
          onFallback={triggerLegacyEffectFallback}
        />

        <CelebrationEffectsStage
          bursts={celebrationBursts}
          language={language}
          onInteractBurst={handleInteractCelebrationBurst}
        />

        <ShareChildModal
          visible={showShareModal}
          onClose={() => setShowShareModal(false)}
          language={language}
          numeralMode={numeralMode}
          roomId={roomId}
          connected={wsConnected}
          participants={roomParticipants}
          childCanWrite={childCanWrite}
          onStartRoom={() => {
            const newRoom = `RHS-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
            setRoomId(newRoom);
          }}
          onEndRoom={() => {
            setRoomId(null);
          }}
          onSyncNow={() => {
            sendWs({
              type: 'room:sync',
              pages: pagesRef.current.map((p) => ({ ...p, history: [p.elements], historyIndex: 0 })),
              currentPageIdx: currentPageIdxRef.current,
              childCanWrite,
            });
            soundEngine.playCheck();
          }}
          onToggleChildWrite={(allow) => {
            setChildCanWrite(allow);
            sendWs({ type: 'permission:set', childCanWrite: allow });
          }}
          onEnterLocalChildMode={() => setIsChildMode(true)}
        />

        <GamesModal
          visible={gamesModal.open}
          onClose={() => setGamesModal((p) => ({ ...p, open: false }))}
          initialTab={gamesModal.tab}
          language={language}
          numeralMode={numeralMode}
          isOnline={isOnline}
          onCelebrate={() => triggerEffect('confetti')}
          onAwardPoints={awardHudPoints}
        />

        <StudyDuaOverlay
          mode={duaModalMode}
          language={language}
          numeralMode={numeralMode}
          hud={hud}
          onClose={() => setDuaModalMode(null)}
          onCelebrateBoard={() => triggerEffect(duaModalMode === 'end' ? 'fireworks' : 'stars')}
          onAwardWelcomeBonus={(pts, reason) => awardHudPoints(pts, true, reason)}
        />

        <SharePresentModal
          visible={showSharePresentGuide}
          onClose={() => setShowSharePresentGuide(false)}
          language={language}
          pdfOpen={pdfCompanionOpen}
          pdfMode={pdfCompanionMode}
          onOpenPdfMode={(m) => {
            setPdfCompanionMode(m);
            setPdfCompanionOpen(true);
          }}
          onOpenRecorder={() => setShowRecorder(true)}
        />

        <ClassroomHudOverlay
          hud={hud}
          language={language}
          numeralMode={numeralMode}
          canUndo={canUndoHud}
          onRecordMark={(kind) => recordHudMark(kind)}
          onUndoHud={undoHud}
          onResetHud={resetHud}
          onClose={hideHud}
        />

        <ScreenRecorderWidget
          visible={showRecorder}
          onOpen={() => setShowRecorder(true)}
          onClose={() => setShowRecorder(false)}
          language={language}
          numeralMode={numeralMode}
          boardStageRef={boardStageRef}
          cameraSnapshotRef={cameraSnapshotRef}
          cameraActive={showWebcam}
          onOpenCamera={() => setShowWebcam(true)}
          onSetSuppressCameraVisual={setSuppressCameraVisual}
          onStatusChange={setRecorderStatus}
          boardElements={currentPage.elements}
          camera={camera}
          fallbackBgColor={currentPage.backgroundColor}
        />

        <ShortcutsModal visible={showShortcuts} onClose={() => setShowShortcuts(false)} language={language} />

        <WelcomeCard
          visible={showWelcome}
          onDismiss={() => {
            setShowWelcome(false);
            setWelcomeDismissed(true);
          }}
          onSelectTemplate={(layout: BackgroundLayout) => {
            setWelcomeDismissed(true);
            updateCurrentPageMeta({ layout });
          }}
          language={language}
        />

        {/* Active Desktop / Overlay Mode Floating Control Bar */}
        {screenCapture.isActive && !isChildMode && (
          <div
            className="absolute top-3 start-3 z-40 max-w-[calc(100vw-1.5rem)] flex flex-col gap-1.5"
            dir={language === 'ar' ? 'rtl' : 'ltr'}
          >
            <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-slate-900/92 text-white border border-sky-500/60 shadow-2xl backdrop-blur-md text-xs font-bold">
              <div className="flex items-center gap-1.5 pe-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="whitespace-nowrap">
                  {screenCapture.stream
                    ? language === 'ar'
                      ? 'عرض سطح المكتب'
                      : 'Desktop Live'
                    : screenCapture.backdrop?.kind === 'web'
                    ? language === 'ar'
                      ? 'تراكب موقع تفاعلي'
                      : 'Web Overlay'
                    : language === 'ar'
                    ? 'خلفية العرض'
                    : 'Backdrop'}
                </span>
              </div>

              {/* Draw Over vs Interact Underneath Switch */}
              <div className="flex items-center p-0.5 rounded-xl bg-slate-800 border border-slate-700">
                <button
                  type="button"
                  onClick={() => screenCapture.setInteractMode('draw')}
                  className={`px-2 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap transition-colors ${
                    screenCapture.interactMode === 'draw'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                  title={
                    language === 'ar'
                      ? 'وضع الرسم والكتابة فوق الشاشة المعروضة'
                      : 'Draw & annotate over displayed screen'
                  }
                >
                  <PenTool className="w-3 h-3 shrink-0" />
                  <span>{language === 'ar' ? 'الرسم فوق الشاشة' : 'Draw Over'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => screenCapture.setInteractMode('interact')}
                  className={`px-2 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap transition-colors ${
                    screenCapture.interactMode === 'interact'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                  title={
                    language === 'ar'
                      ? 'التفاعل مع الموقع أو الفيديو أو عناصر السبورة أسفل الحبر'
                      : 'Interact with webpage, video, or board widgets underneath'
                  }
                >
                  <MousePointer2 className="w-3 h-3 shrink-0" />
                  <span>{language === 'ar' ? 'التفاعل مع الأسفل' : 'Interact Below'}</span>
                </button>
              </div>

              {/* Adjustable Transparency / Wash Slider (0% = full transparent -> 85% tinted) */}
              <label className="flex items-center gap-1.5 text-[11px] text-slate-200 border-s border-slate-700 ps-2">
                <span className="whitespace-nowrap">
                  {language === 'ar' ? 'التعتيم' : 'Tint'}
                </span>
                <input
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.05}
                  value={screenCapture.washOpacity}
                  onChange={(e) => screenCapture.setWashOpacity(Number(e.target.value))}
                  className="w-16 accent-sky-400 cursor-pointer"
                />
                <span className="font-mono-num text-[10px] text-sky-300 w-7 text-center">
                  {formatNum(Math.round(screenCapture.washOpacity * 100), numeralMode)}%
                </span>
              </label>

              {/* Switch Source / Re-pick Screen */}
              <button
                type="button"
                onClick={() => setScreenOverlayModalReason('switch')}
                className="px-2 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sky-200 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap transition-colors"
                title={language === 'ar' ? 'تبديل النافذة أو المصدر' : 'Switch Screen / Source'}
              >
                <RefreshCw className="w-3 h-3 shrink-0" />
                <span>{language === 'ar' ? 'تبديل المصدر' : 'Switch'}</span>
              </button>

              {/* Browser Technical Limits Info Button */}
              <button
                type="button"
                onClick={() => setShowOverlayTechNote((v) => !v)}
                className={`p-1 rounded-xl border text-[11px] transition-colors ${
                  showOverlayTechNote
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
                title={language === 'ar' ? 'معلومة عن قيود المتصفح' : 'Browser limitations info'}
                aria-label="Overlay technical note"
              >
                <Info className="w-3.5 h-3.5" />
              </button>

              {/* Exit Overlay Mode -> Return to Normal Whiteboard */}
              <button
                type="button"
                onClick={() => {
                  setShowOverlayTechNote(false);
                  screenCapture.stopCapture();
                }}
                className="px-2.5 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap transition-colors"
              >
                <MonitorOff className="w-3 h-3 shrink-0" />
                <span>{language === 'ar' ? 'خروج للسبورة' : 'Exit Overlay'}</span>
              </button>
            </div>

            {showOverlayTechNote && (
              <div className="max-w-md px-3 py-2 rounded-2xl bg-slate-900/95 text-slate-200 border border-amber-400/50 shadow-xl text-[11px] leading-relaxed flex items-start justify-between gap-2">
                <span>
                  {screenCapture.stream
                    ? language === 'ar'
                      ? 'لأسباب أمان المتصفح، تبقى نافذة اختيار الشاشة من المتصفح ولا تمرر النقرات للبرامج الخارجية خارج التبويب؛ استخدمي «التفاعل مع الأسفل» لتحريك عناصر السبورة تحت الحبر، أو بدّلي للنافذة الأخرى مباشرة.'
                      : 'For browser security, clicks inside this tab cannot pass into external OS windows outside the browser; "Interact Below" controls underlying board widgets beneath the ink.'
                    : language === 'ar'
                    ? 'في وضع «التفاعل مع الأسفل» يمكنك تصفح الصفحة أو تشغيل الفيديو وعناصر السبورة أسفل الحبر مباشرة، ثم العودة لوضع «الرسم فوق الشاشة».'
                    : 'In "Interact Below" mode you can scroll webpages, play video, and interact with board items beneath your ink, then switch back to "Draw Over".'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowOverlayTechNote(false)}
                  className="p-0.5 rounded-lg hover:bg-white/10 shrink-0"
                  aria-label="Close hint"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        <ScreenOverlayModal
          visible={screenOverlayModalReason !== null}
          reason={screenOverlayModalReason ?? 'policy-blocked'}
          language={language}
          onClose={() => setScreenOverlayModalReason(null)}
          onRetryLive={async () => {
            const res = await screenCapture.startCapture();
            if (res === 'started') {
              setScreenOverlayModalReason(null);
            } else if (res === 'policy-blocked' || res === 'unsupported' || res === 'error') {
              setScreenOverlayModalReason(res);
            } else if (res === 'cancelled') {
              setScreenOverlayModalReason(null);
            }
          }}
          onSelectBackdropFile={(file) => {
            const res = screenCapture.startMediaBackdrop(file);
            if (res === 'started') {
              setScreenOverlayModalReason(null);
            } else {
              showBoardNotice(
                language === 'ar'
                  ? 'يرجى اختيار ملف صورة أو فيديو صالح للعرض في الخلفية.'
                  : 'Please choose a valid image or video file for the backdrop.',
                'error'
              );
            }
          }}
          onSelectWebUrl={(url) => {
            const res = screenCapture.startWebBackdrop(url);
            if (res === 'started') {
              setScreenOverlayModalReason(null);
              return true;
            }
            return false;
          }}
        />

        {/* Inline File/Import Notice Toast */}
        {boardNotice && (
          <div
            role="status"
            className={`fixed top-16 left-1/2 -translate-x-1/2 z-[80] max-w-[92vw] px-4 py-2 rounded-2xl shadow-xl border text-xs font-extrabold flex items-center gap-2 ${
              boardNotice.tone === 'error'
                ? 'bg-rose-600 text-white border-rose-700'
                : 'bg-emerald-600 text-white border-emerald-700'
            }`}
          >
            <span>{boardNotice.text}</span>
            <button
              type="button"
              onClick={() => setBoardNotice(null)}
              className="p-0.5 rounded-lg hover:bg-white/20"
              aria-label="Close notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Offline / Reconnected Friendly Toast */}
        <OfflineStatusToast isOnline={isOnline} language={language} />

        {/* Cursor Trails & Companions */}
        <CursorEffectsLayer
          mode={cursorMode}
          turboMode={turboMode}
          themeAccentColor={activeTheme.id === 'default' ? undefined : themePalette.cursorColor}
          scale={cursorEffectScale}
          customColor={cursorEffectColor}
        />
      </main>

      {/* 3. FOOTER BAR (Customizable with offline persistence) */}
      {!uiCollapsed && !isChildMode && (
        <FooterBrandingBar language={language} themePalette={themePalette} />
      )}
    </div>
  );
}
