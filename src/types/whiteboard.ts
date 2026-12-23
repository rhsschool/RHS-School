export type ToolType =
  | 'select'
  | 'hand'
  | 'pen'
  | 'calligraphy'
  | 'brush'
  | 'chalk'
  | 'highlighter'
  | 'spray'
  | 'laser'
  | 'objectEraser'
  | 'pixelEraser'
  | 'shape'
  | 'text';

export type ShapeKind =
  | 'line'
  | 'dottedLine'
  | 'dashedLine'
  | 'parallelLines'
  | 'arrow'
  | 'dottedArrow'
  | 'doubleArrow'
  | 'curvedLine'
  | 'curvedArrow'
  | 'polyline'
  | 'axes2d'
  | 'square'
  | 'rectangle'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'rightTriangle'
  | 'equilateralTriangle'
  | 'rhombus'
  | 'parallelogram'
  | 'trapezoid'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'star'
  | 'heart'
  | 'arc'
  | 'sector'
  | 'curlyBracket'
  | 'squareBracket'
  | 'callout'
  | 'cube3d'
  | 'cuboid3d'
  | 'sphere3d'
  | 'cylinder3d'
  | 'cone3d'
  | 'pyramid3d'
  | 'triangularPyramid3d'
  | 'prism3d'
  | 'torus3d';

export type BackgroundLayout =
  | 'blank'
  | 'grid'
  | 'ruled'
  | 'wideRuled'
  | 'ruled9'
  | 'doubleLines'
  | 'english4Line'
  | 'arabicCalligraphy4'
  | 'frenchSeyes'
  | 'narrowRuled'
  | 'rightMarginRuled'
  | 'doubleMarginRuled'
  | 'slantCalligraphy'
  | 'dotted'
  | 'crossGrid'
  | 'engineeringGrid'
  | 'isometric'
  | 'hexagonalGrid'
  | 'polarGrid'
  | 'coordinate'
  | 'firstQuadrant'
  | 'musicStaff'
  | 'handwritingBox'
  | 'tianZiGe'
  | 'cornell'
  | 'twoColumns'
  | 'threeColumns'
  | 'weeklyPlanner'
  | 'storyboard'
  | 'checklist';

export type KidsThemeId =
  | 'none'
  | 'morning'
  | 'chalkboard'
  | 'parchment'
  | 'englishLibrary'
  | 'islamicHeritage'
  | 'mathStudio'
  | 'scienceLab'
  | 'physicsField'
  | 'chemistryBench'
  | 'observatory'
  | 'space'
  | 'geographyAtlas'
  | 'codingMatrix'
  | 'artsAtelier'
  | 'sportsHealth'
  | 'forest'
  | 'meadow'
  | 'ocean'
  | 'waterCycle'
  | 'rainbowStudio'
  | 'coralReef'
  | 'treehouseCozy'
  | 'cyberStem'
  | 'arabesqueGold'
  | 'candyWonderland'
  | 'kidsGreenChalkboard'
  | 'kidsRainbowWhiteboard'
  | 'kidsGalaxyChalkboard'
  | 'kidsCandyWhiteboard'
  | 'kidsOceanChalkboard'
  | 'kidsGardenWhiteboard'
  | 'kidsMintChalkboard'
  | 'kidsSkyWhiteboard'
  | 'kidsDoodleNotebook'
  | 'bg3dMathLab'
  | 'bg3dCalligraphyDesk'
  | 'bg3dOrbitalSpace'
  | 'bg3dConservatory'
  | 'bg3dOceanHorizon'
  | 'bg3dMarbleAtlas'
  | 'bg3dToyboxStudio'
  | 'bg3dCedarStudy'
  | 'movieParisNight'
  | 'movieIcePalace'
  | 'movieEnchantedForest'
  | 'movieCartoonSpace'
  | 'movieTropicalOcean'
  | 'movieCandyCloud'
  | 'movieMagicClassroom';

export type BoardFrameId =
  | 'none'
  | 'classicWood'
  | 'crayonRainbow'
  | 'neonTech'
  | 'islamicGold'
  | 'natureVines'
  | 'spaceStation'
  | 'chalkTray'
  | 'curtainTheater';

export type ThemeFitMode = 'adaptive' | 'cover' | 'contain';

export type CursorEffectMode =
  | 'normal'
  | 'laserDot'
  | 'haloSpotlight'
  | 'pointerWand'
  | 'miniCursors'
  | 'ribbon'
  | 'neon'
  | 'stars'
  | 'ripples'
  | 'cat'
  | 'octopus'
  | 'trailingDot'
  | 'glowRings'
  | 'butterflies'
  | 'bubbles'
  | 'fireflies'
  | 'magicDust'
  | 'geoBurst';

export type GridDensity = 'fine' | 'medium' | 'coarse';

export interface Point {
  x: number;
  y: number;
  pressure?: number;
}

export interface BaseElement {
  id: string;
  groupId?: string;
  rotation?: number;
  opacity: number;
  locked?: boolean;
}

export interface StrokeElement extends BaseElement {
  type: 'stroke';
  tool: 'pen' | 'calligraphy' | 'brush' | 'chalk' | 'highlighter' | 'spray' | 'pixelEraser';
  points: Point[];
  color: string;
  size: number;
  spraySeeds?: Array<{ dx: number; dy: number; r: number }>;
}

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shape: ShapeKind;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  fillColor?: string;
  gradientColors?: [string, string];
  filled: boolean;
  strokeWidth: number;
}

export interface TextElement extends BaseElement {
  type: 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  bgColor: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: 'left' | 'center' | 'right';
}

export interface ImageElement extends BaseElement {
  type: 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  label?: string;
  stampId?: string;
  stickerSoundKind?: 'celebrate' | 'star' | 'magic' | 'whistle' | 'laugh' | 'boost' | 'gentleWrong';
}

export interface StickyNoteElement extends BaseElement {
  type: 'sticky';
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  bgColor: string;
  textColor: string;
  fontSize?: number;
}

export interface ManipulativeJump {
  id: string;
  from: number;
  to: number;
  color: string;
}

export type AbacusBeadShape = 'soroban' | 'round' | 'oval' | 'gem' | 'star' | 'heart';
export type AbacusFrameStyle = 'ebony-rainbow' | 'rosewood' | 'maple' | 'bamboo' | 'pastel' | 'modern';

export interface AbacusColumn {
  heaven: boolean;
  earth: number; // 0..4
}

export interface ManipulativeElement extends BaseElement {
  type: 'manipulative';
  kind: 'base10-unit' | 'base10-rod' | 'base10-flat' | 'base10-thousand' | 'ten-frame' | 'number-line' | 'abacus' | 'clock';
  x: number;
  y: number;
  width: number;
  height: number;
  // ten-frame state
  cells?: Array<0 | 1 | 2>;
  // number-line & abacus state
  min?: number;
  max?: number;
  step?: number;
  jumps?: ManipulativeJump[];
  selectedStart?: number | null;
  numeralMode?: 'western' | 'eastern';
  // abacus state
  columns?: AbacusColumn[];
  abacusBeadShape?: AbacusBeadShape;
  abacusFrameStyle?: AbacusFrameStyle;
  abacusScale?: number;
  abacusShowPlaceNames?: boolean;
  abacusMuted?: boolean;
  abacusOpenBack?: boolean;
  minimized?: boolean;
  abacusDockSide?: 'free' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  // interactive clock state
  clockHour?: number;
  clockMinute?: number;
  clockAmPm?: 'AM' | 'PM';
  clockShowDigital?: boolean;
  // teacher-tool customization
  hideNumbers?: boolean;
  accentColor?: string;
  fontScale?: number;
}

export interface WebEmbedElement extends BaseElement {
  type: 'embed';
  x: number;
  y: number;
  width: number;
  height: number;
  url: string;
  title: string;
}

export interface AudioElement extends BaseElement {
  type: 'audio';
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  title: string;
  mimeType?: string;
  fileSize?: number;
  mediaBlobId?: string;
  isEphemeral?: boolean;
}

export interface DocumentElement extends BaseElement {
  type: 'document';
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  title: string;
  ext: string;
  mimeType?: string;
  fileSize?: number;
  previewText?: string;
  mediaBlobId?: string;
  isEphemeral?: boolean;
}

export interface MathWidgetElement extends BaseElement {
  type: 'mathWidget';
  toolId: string;
  titleAr: string;
  titleEn: string;
  icon?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minimized?: boolean;
  numeralMode?: 'western' | 'eastern';
  widgetLanguage?: 'ar' | 'en';
  hideResult?: boolean;
  accentColor?: string;
  fontScale?: number;
  inkPassThrough?: boolean;
  depth3d?: boolean;
  viewMode3d?: '2d' | 'split' | '3d';
  tiltX?: number;
  tiltY?: number;
  customConfig?: Record<string, unknown>;
}

export type BoardElement =
  | StrokeElement
  | ShapeElement
  | TextElement
  | ImageElement
  | StickyNoteElement
  | ManipulativeElement
  | WebEmbedElement
  | AudioElement
  | DocumentElement
  | MathWidgetElement;

export interface BoardPage {
  id: string;
  name: string;
  elements: BoardElement[];
  backgroundColor: string;
  backgroundOpacity?: number;
  layout: BackgroundLayout;
  lineColor?: string;
  accentLineColor?: string;
  lineWidth?: number;
  showLayoutLines?: boolean;
  showMarginLine?: boolean;
  kidsTheme: KidsThemeId;
  kidsThemeOpacity?: number;
  kidsThemeFit?: ThemeFitMode;
  boardFrame?: BoardFrameId;
  showGridOverlay?: boolean;
  gridDensity?: GridDensity;
  customBgSrc?: string;
  customBgFit?: 'contain' | 'cover';
  customBgOpacity?: number;
  customBgBox?: { x: number; y: number; width: number; height: number };
  history: BoardElement[][];
  historyIndex: number;
}

export type HudEventTone = 'star' | 'correct' | 'motivate' | 'tryAgain' | 'wrong';

export interface ClassroomHudState {
  visible: boolean;
  points: number;
  stars: number;
  motivationCount: number;
  correctCount: number;
  tryAgainCount: number;
  wrongCount: number;
  streak: number;
  level: number;
  questionsAnswered: number;
  questionsCorrect: number;
  lastEventText?: string;
  lastEventTone?: HudEventTone;
}

export interface RemoteCursor {
  clientId: string;
  role: 'teacher' | 'child';
  name: string;
  x: number;
  y: number;
  color: string;
  updatedAt: number;
}

export interface CameraState {
  panX: number;
  panY: number;
  zoom: number;
}

export interface ActiveLaserStroke {
  id: string;
  points: Point[];
  color: string;
  size: number;
  createdAt: number;
}

export interface FloatingEffectParticle {
  id: string;
  kind: 'confetti' | 'balloon' | 'heart' | 'star' | 'check' | 'sparkle' | 'firework' | 'snow' | 'petal' | 'ring';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  life: number;
  maxLife: number;
  emoji?: string;
  spriteKind?: 'star' | 'balloon' | 'heart' | 'confetti' | 'snow' | 'petal' | 'trophy' | 'check' | 'bolt' | 'bell' | 'wand';
}

export interface GeometryToolState {
  visible: boolean;
  x: number;
  y: number;
  angle: number;
  length?: number;
  radius?: number;
  fullCircle?: boolean;
  variant?: '45' | '30-60';
  unit?: 'cm' | 'mm' | 'in';
  locked?: boolean;
  opacity?: number;
  showTicks?: boolean;
  color?: string;
  fontSize?: number;
  numeralMode?: 'western' | 'eastern';
  zeroOffset?: number;
  measureAngle?: number;
  scale?: number;
  depth3d?: boolean;
  tiltDeg?: number;
}
