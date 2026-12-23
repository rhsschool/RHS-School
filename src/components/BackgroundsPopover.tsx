import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Grid,
  Image as ImageIcon,
  FileText,
  Trash2,
  Loader2,
  GripVertical,
  Sparkles,
  Check,
  Sun,
  Magnet,
  MonitorSmartphone,
  Frame,
  Contrast,
  Film,
  RefreshCw,
  Eye,
  EyeOff,
} from 'lucide-react';
import { BackgroundLayout, BoardFrameId, GridDensity, KidsThemeId, ThemeFitMode } from '../types/whiteboard';
import { Language, TRANSLATIONS } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import { KIDS_THEME_URLS } from '../utils/canvasRenderer';
import {
  CartoonBgDimmerTone,
  isMovieCartoonBg,
  MOVIE_CARTOON_BACKGROUNDS,
} from '../data/movieCartoonBackgrounds';

interface BackgroundsPopoverProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode?: NumeralMode;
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
  customBgSrc?: string;
  customBgFit?: 'contain' | 'cover';
  customBgOpacity?: number;
  pdfImporting?: boolean;
  showGridOverlay?: boolean;
  gridDensity?: GridDensity;
  gridSnapEnabled?: boolean;
  ambientColorFlow?: boolean;
  onChangeBgColor: (color: string) => void;
  onChangeBackgroundOpacity?: (opacity: number) => void;
  onChangeLayout: (layout: BackgroundLayout) => void;
  onChangeLineColor?: (color: string | undefined) => void;
  onChangeAccentLineColor?: (color: string | undefined) => void;
  onChangeLineWidth?: (width: number) => void;
  onToggleLayoutLines?: () => void;
  onToggleMarginLine?: () => void;
  onToggleGridOverlay?: () => void;
  onChangeGridDensity?: (density: GridDensity) => void;
  onToggleGridSnap?: () => void;
  onToggleAmbientColorFlow?: () => void;
  onChangeKidsTheme: (theme: KidsThemeId) => void;
  onChangeKidsThemeOpacity?: (opacity: number) => void;
  onChangeKidsThemeFit?: (fit: ThemeFitMode) => void;
  onChangeBoardFrame?: (frame: BoardFrameId) => void;
  onUploadCustomBg: (file: File) => void;
  onClearCustomBg: () => void;
  onChangeCustomBgFit: (fit: 'contain' | 'cover') => void;
  onChangeCustomBgOpacity: (opacity: number) => void;
  onImportPdfToBoard: (file: File) => void;
  cartoonOverlayDimmer?: number;
  cartoonDimmerTone?: CartoonBgDimmerTone;
  cycleCartoonOnly?: boolean;
  onChangeCartoonOverlayDimmer?: (val: number) => void;
  onChangeCartoonDimmerTone?: (tone: CartoonBgDimmerTone) => void;
  onToggleCycleCartoonOnly?: () => void;
}

type ThemeCategory = 'all' | 'cartoon3d' | '3d' | 'boards' | 'languages' | 'stem' | 'humanities' | 'artsSports';

const BG_SWATCHES = [
  '#FFFFFF',
  '#F8FAFC',
  '#FEFCE8',
  '#F0FDF4',
  '#EFF6FF',
  '#0F172A',
  '#064E3B',
  '#1E1B4B',
];

const LINE_COLOR_SWATCHES = [
  { color: '#2563EB', labelAr: 'أزرق كلاسيكي', labelEn: 'Classic Blue' },
  { color: '#0D9488', labelAr: 'أخضر زمردي', labelEn: 'Teal' },
  { color: '#059669', labelAr: 'أخضر عشبي', labelEn: 'Emerald' },
  { color: '#7C3AED', labelAr: 'بنفسجي', labelEn: 'Violet' },
  { color: '#E11D48', labelAr: 'وردي', labelEn: 'Rose' },
  { color: '#D97706', labelAr: 'عنبر / ذهبي', labelEn: 'Amber' },
  { color: '#334155', labelAr: 'رمادي داكن', labelEn: 'Slate' },
  { color: '#E2E8F0', labelAr: 'أبيض فاتح للسبورة الداكنة', labelEn: 'Light Chalk' },
];

const ACCENT_LINE_SWATCHES = [
  { color: '#EF4444', labelAr: 'أحمر', labelEn: 'Red' },
  { color: '#EC4899', labelAr: 'زهري', labelEn: 'Pink' },
  { color: '#F59E0B', labelAr: 'ذهبي', labelEn: 'Amber' },
  { color: '#10B981', labelAr: 'أخضر', labelEn: 'Green' },
  { color: '#6366F1', labelAr: 'نيلي', labelEn: 'Indigo' },
  { color: '#FFFFFF', labelAr: 'أبيض', labelEn: 'White' },
];

const LayoutPreviewIcon: React.FC<{
  id: BackgroundLayout;
  active: boolean;
  lineColor?: string;
  accentLineColor?: string;
  lineWidth?: number;
  showLayoutLines?: boolean;
  showMarginLine?: boolean;
}> = ({
  id,
  active,
  lineColor,
  accentLineColor,
  lineWidth = 1,
  showLayoutLines = true,
  showMarginLine = true,
}) => {
  const stroke = lineColor || (active ? '#FFFFFF' : '#64748B');
  const accent = lineColor || (active ? '#BAE6FD' : '#0EA5E9');
  const marginAccent = accentLineColor || '#F43F5E';
  const sw = Math.max(0.6, Math.min(2.4, lineWidth * 0.85));
  return (
    <svg viewBox="0 0 44 28" className="w-11 h-7 rounded-md border border-current/20 bg-black/5 dark:bg-white/5 shrink-0">
      {id === 'blank' && <circle cx="22" cy="14" r="3" fill={accent} opacity="0.6" />}
      {id === 'grid' && showLayoutLines && (
        <>
          {[11, 22, 33].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="28" stroke={stroke} strokeOpacity="0.45" strokeWidth={sw} />
          ))}
          {[7, 14, 21].map((y) => (
            <line key={y} x1="0" y1={y} x2="44" y2={y} stroke={stroke} strokeOpacity="0.45" strokeWidth={sw} />
          ))}
        </>
      )}
      {(id === 'ruled' || id === 'narrowRuled' || id === 'wideRuled' || id === 'ruled9' || id === 'rightMarginRuled' || id === 'doubleMarginRuled') && (
        <>
          {showLayoutLines &&
            (id === 'wideRuled' ? [9, 19] : id === 'ruled' || id === 'rightMarginRuled' || id === 'doubleMarginRuled' ? [7, 14, 21] : [5, 10, 15, 20, 25]).map((y) => (
              <line key={y} x1="0" y1={y} x2="44" y2={y} stroke={accent} strokeOpacity="0.72" strokeWidth={sw} />
            ))}
          {showMarginLine && (
            <>
              {id !== 'rightMarginRuled' && (
                <line x1="9" y1="0" x2="9" y2="28" stroke={marginAccent} strokeOpacity="0.7" strokeWidth={sw} />
              )}
              {(id === 'rightMarginRuled' || id === 'doubleMarginRuled') && (
                <line x1="35" y1="0" x2="35" y2="28" stroke={marginAccent} strokeOpacity="0.7" strokeWidth={sw} />
              )}
            </>
          )}
        </>
      )}
      {id === 'doubleLines' && (
        <>
          {showLayoutLines && (
            <>
              <line x1="0" y1="8" x2="44" y2="8" stroke={accent} strokeWidth={sw} />
              <line x1="0" y1="16" x2="44" y2="16" stroke={accent} strokeWidth={sw} />
              <line x1="0" y1="22" x2="44" y2="22" stroke={accent} strokeOpacity="0.45" strokeWidth={sw} />
            </>
          )}
          {showMarginLine && (
            <line x1="0" y1="12" x2="44" y2="12" stroke={marginAccent} strokeDasharray="2 2" strokeWidth={Math.max(0.6, sw * 0.9)} />
          )}
        </>
      )}
      {id === 'english4Line' && (
        <>
          {showLayoutLines && (
            <>
              <line x1="0" y1="5" x2="44" y2="5" stroke={accent} strokeWidth={sw} />
              <line x1="0" y1="11" x2="44" y2="11" stroke={stroke} strokeDasharray="2 2" strokeOpacity="0.6" strokeWidth={Math.max(0.6, sw * 0.8)} />
              <line x1="0" y1="23" x2="44" y2="23" stroke={accent} strokeWidth={sw} />
            </>
          )}
          {showMarginLine && (
            <line x1="0" y1="17" x2="44" y2="17" stroke={marginAccent} strokeWidth={Math.max(0.8, sw * 1.1)} />
          )}
        </>
      )}
      {id === 'arabicCalligraphy4' && (
        <>
          {showLayoutLines && (
            <>
              <line x1="0" y1="5" x2="44" y2="5" stroke={stroke} strokeDasharray="2 2" strokeOpacity="0.55" strokeWidth={sw * 0.8} />
              <line x1="0" y1="11" x2="44" y2="11" stroke={accent} strokeWidth={sw} />
              <line x1="0" y1="23" x2="44" y2="23" stroke={stroke} strokeDasharray="2 2" strokeOpacity="0.55" strokeWidth={sw * 0.8} />
            </>
          )}
          {showMarginLine && (
            <line x1="0" y1="17" x2="44" y2="17" stroke={marginAccent} strokeWidth={Math.max(0.9, sw * 1.2)} />
          )}
        </>
      )}
      {id === 'frenchSeyes' && (
        <>
          {showLayoutLines && (
            <>
              {[5, 8, 11, 17, 20, 23].map((y) => (
                <line key={`m-${y}`} x1="0" y1={y} x2="44" y2={y} stroke={stroke} strokeOpacity="0.28" strokeWidth={Math.max(0.45, sw * 0.55)} />
              ))}
              {[14, 26, 38].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="28" stroke={accent} strokeOpacity="0.58" strokeWidth={sw} />
              ))}
              {[14, 26].map((y) => (
                <line key={y} x1="0" y1={y} x2="44" y2={y} stroke={accent} strokeOpacity="0.65" strokeWidth={sw} />
              ))}
            </>
          )}
          {showMarginLine && (
            <line x1="7" y1="0" x2="7" y2="28" stroke={marginAccent} strokeOpacity="0.8" strokeWidth={sw} />
          )}
        </>
      )}
      {id === 'slantCalligraphy' && (
        <>
          {showLayoutLines && [8, 18].map((y) => (
            <line key={y} x1="0" y1={y} x2="44" y2={y} stroke={accent} strokeOpacity="0.72" strokeWidth={sw} />
          ))}
          {showMarginLine && [4, 16, 28, 40].map((x) => (
            <line key={x} x1={x - 10} y1="28" x2={x + 8} y2="0" stroke={marginAccent} strokeOpacity="0.48" strokeWidth={Math.max(0.55, sw * 0.7)} />
          ))}
        </>
      )}
      {id === 'dotted' && showLayoutLines && (
        <>
          {[8, 17, 26, 35].map((x) =>
            [6, 14, 22].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={Math.max(0.8, Math.min(2.1, 0.7 + lineWidth * 0.4))} fill={stroke} opacity="0.7" />
            ))
          )}
        </>
      )}
      {id === 'crossGrid' && showLayoutLines && (
        <>
          {[9, 22, 35].map((x) =>
            [7, 14, 21].map((y) => (
              <g key={`${x}-${y}`} stroke={accent} strokeWidth={sw} strokeOpacity="0.75">
                <line x1={x - 2.2} y1={y} x2={x + 2.2} y2={y} />
                <line x1={x} y1={y - 2.2} x2={x} y2={y + 2.2} />
              </g>
            ))
          )}
        </>
      )}
      {id === 'engineeringGrid' && (
        <>
          {showLayoutLines && [6, 11, 16, 27, 32, 37].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="28" stroke={stroke} strokeOpacity="0.3" strokeWidth={Math.max(0.4, sw * 0.5)} />
          ))}
          {showLayoutLines && [5, 10, 19, 24].map((y) => (
            <line key={y} x1="0" y1={y} x2="44" y2={y} stroke={stroke} strokeOpacity="0.3" strokeWidth={Math.max(0.4, sw * 0.5)} />
          ))}
          {showMarginLine && (
            <>
              <line x1="22" y1="0" x2="22" y2="28" stroke={marginAccent} strokeOpacity="0.75" strokeWidth={Math.max(0.8, sw * 1.1)} />
              <line x1="0" y1="14" x2="44" y2="14" stroke={marginAccent} strokeOpacity="0.75" strokeWidth={Math.max(0.8, sw * 1.1)} />
            </>
          )}
        </>
      )}
      {id === 'hexagonalGrid' && showLayoutLines && (
        <g fill="none" stroke={accent} strokeOpacity="0.72" strokeWidth={sw}>
          <polygon points="10,7 16,7 19,12 16,17 10,17 7,12" />
          <polygon points="22,7 28,7 31,12 28,17 22,17 19,12" />
          <polygon points="16,17 22,17 25,22 22,27 16,27 13,22" />
        </g>
      )}
      {id === 'polarGrid' && (
        <>
          {showLayoutLines && (
            <>
              <circle cx="22" cy="14" r="5" fill="none" stroke={stroke} strokeOpacity="0.55" strokeWidth={sw} />
              <circle cx="22" cy="14" r="10" fill="none" stroke={accent} strokeOpacity="0.68" strokeWidth={sw} />
              <line x1="12" y1="4" x2="32" y2="24" stroke={stroke} strokeOpacity="0.4" strokeWidth={Math.max(0.5, sw * 0.7)} />
              <line x1="32" y1="4" x2="12" y2="24" stroke={stroke} strokeOpacity="0.4" strokeWidth={Math.max(0.5, sw * 0.7)} />
            </>
          )}
          {showMarginLine && (
            <>
              <line x1="4" y1="14" x2="40" y2="14" stroke={marginAccent} strokeWidth={Math.max(0.8, sw * 1.1)} />
              <line x1="22" y1="2" x2="22" y2="26" stroke={marginAccent} strokeWidth={Math.max(0.8, sw * 1.1)} />
            </>
          )}
        </>
      )}
      {id === 'isometric' && showLayoutLines && (
        <>
          <path d="M0 14 L22 2 L44 14 L22 26 Z" fill="none" stroke={accent} strokeOpacity="0.75" strokeWidth={sw} />
          <line x1="22" y1="2" x2="22" y2="26" stroke={stroke} strokeOpacity="0.45" strokeWidth={sw} />
        </>
      )}
      {id === 'coordinate' && (
        <>
          {showMarginLine && (
            <>
              <line x1="2" y1="14" x2="42" y2="14" stroke={accentLineColor || accent} strokeWidth={Math.max(0.9, sw * 1.3)} />
              <line x1="22" y1="2" x2="22" y2="26" stroke={accentLineColor || accent} strokeWidth={Math.max(0.9, sw * 1.3)} />
            </>
          )}
          <path d="M 8 22 Q 22 4 36 8" fill="none" stroke={active ? '#FDE047' : '#10B981'} strokeWidth="1.4" />
        </>
      )}
      {id === 'firstQuadrant' && (
        <>
          {showLayoutLines && (
            <>
              <line x1="18" y1="3" x2="18" y2="22" stroke={stroke} strokeOpacity="0.38" strokeWidth={sw * 0.7} />
              <line x1="28" y1="3" x2="28" y2="22" stroke={stroke} strokeOpacity="0.38" strokeWidth={sw * 0.7} />
              <line x1="8" y1="12" x2="39" y2="12" stroke={stroke} strokeOpacity="0.38" strokeWidth={sw * 0.7} />
            </>
          )}
          {showMarginLine && (
            <>
              <line x1="8" y1="22" x2="40" y2="22" stroke={accentLineColor || accent} strokeWidth={Math.max(1, sw * 1.35)} />
              <line x1="8" y1="22" x2="8" y2="3" stroke={accentLineColor || accent} strokeWidth={Math.max(1, sw * 1.35)} />
            </>
          )}
        </>
      )}
      {id === 'musicStaff' && showLayoutLines && (
        <>
          {[6, 10, 14, 18, 22].map((y) => (
            <line key={y} x1="2" y1={y} x2="42" y2={y} stroke={stroke} strokeOpacity="0.7" strokeWidth={sw} />
          ))}
          <circle cx="16" cy="18" r="2.2" fill={accent} />
          <line x1="18" y1="18" x2="18" y2="8" stroke={accent} strokeWidth="1.2" />
        </>
      )}
      {(id === 'handwritingBox' || id === 'tianZiGe') && (
        <>
          {[6, 19, 32].map((x) => (
            <g key={x}>
              {showLayoutLines && (
                <rect x={x} y="6" width="10" height="16" fill="none" stroke={accent} strokeOpacity="0.75" strokeWidth={sw} />
              )}
              {showMarginLine && (
                <>
                  <line x1={x} y1="14" x2={x + 10} y2="14" stroke={stroke} strokeDasharray="1.5 1.5" strokeOpacity="0.55" strokeWidth={Math.max(0.5, sw * 0.8)} />
                  <line x1={x + 5} y1="6" x2={x + 5} y2="22" stroke={stroke} strokeDasharray="1.5 1.5" strokeOpacity="0.55" strokeWidth={Math.max(0.5, sw * 0.8)} />
                  {id === 'tianZiGe' && (
                    <>
                      <line x1={x} y1="6" x2={x + 10} y2="22" stroke={marginAccent} strokeDasharray="1.5 1.5" strokeOpacity="0.5" strokeWidth={Math.max(0.45, sw * 0.7)} />
                      <line x1={x + 10} y1="6" x2={x} y2="22" stroke={marginAccent} strokeDasharray="1.5 1.5" strokeOpacity="0.5" strokeWidth={Math.max(0.45, sw * 0.7)} />
                    </>
                  )}
                </>
              )}
            </g>
          ))}
        </>
      )}
      {id === 'cornell' && (
        <>
          {showMarginLine && (
            <>
              <line x1="2" y1="7" x2="42" y2="7" stroke={marginAccent} strokeOpacity="0.8" strokeWidth={Math.max(0.8, sw * 1.1)} />
              <line x1="14" y1="7" x2="14" y2="21" stroke={marginAccent} strokeOpacity="0.8" strokeWidth={Math.max(0.8, sw * 1.1)} />
              <line x1="2" y1="21" x2="42" y2="21" stroke={marginAccent} strokeOpacity="0.8" strokeWidth={Math.max(0.8, sw * 1.1)} />
            </>
          )}
          {showLayoutLines && (
            <>
              <line x1="17" y1="12" x2="40" y2="12" stroke={accent} strokeOpacity="0.6" strokeWidth={sw} />
              <line x1="17" y1="16" x2="40" y2="16" stroke={accent} strokeOpacity="0.6" strokeWidth={sw} />
            </>
          )}
        </>
      )}
      {(id === 'twoColumns' || id === 'threeColumns') && (
        <>
          {showLayoutLines && [12, 18, 23].map((y) => (
            <line key={y} x1="2" y1={y} x2="42" y2={y} stroke={accent} strokeOpacity="0.58" strokeWidth={sw} />
          ))}
          {showMarginLine && (
            <>
              <line x1="2" y1="6" x2="42" y2="6" stroke={marginAccent} strokeWidth={Math.max(0.8, sw * 1.1)} />
              {id === 'twoColumns' ? (
                <line x1="22" y1="2" x2="22" y2="26" stroke={marginAccent} strokeWidth={Math.max(0.8, sw * 1.1)} />
              ) : (
                <>
                  <line x1="15" y1="2" x2="15" y2="26" stroke={marginAccent} strokeWidth={Math.max(0.8, sw * 1.1)} />
                  <line x1="29" y1="2" x2="29" y2="26" stroke={marginAccent} strokeWidth={Math.max(0.8, sw * 1.1)} />
                </>
              )}
            </>
          )}
        </>
      )}
      {id === 'weeklyPlanner' && (
        <>
          {[4, 14, 24, 34].map((x) =>
            [4, 15].map((y) => (
              <g key={`${x}-${y}`}>
                <rect x={x} y={y} width="7" height="9" rx="1" fill="none" stroke={showMarginLine ? marginAccent : accent} strokeOpacity="0.72" strokeWidth={Math.max(0.6, sw * 0.85)} />
                {showLayoutLines && <line x1={x} y1={y + 3} x2={x + 7} y2={y + 3} stroke={accent} strokeOpacity="0.65" strokeWidth={Math.max(0.5, sw * 0.7)} />}
              </g>
            ))
          )}
        </>
      )}
      {id === 'storyboard' && (
        <>
          {[4, 17, 30].map((x) =>
            [4, 15].map((y) => (
              <g key={`${x}-${y}`}>
                {showMarginLine && (
                  <rect x={x} y={y} width="10" height="6" rx="1" fill="none" stroke={accent} strokeOpacity="0.8" strokeWidth={Math.max(0.6, sw * 0.85)} />
                )}
                {showLayoutLines && (
                  <line x1={x} y1={y + 8.5} x2={x + 10} y2={y + 8.5} stroke={stroke} strokeOpacity="0.6" strokeWidth={Math.max(0.5, sw * 0.75)} />
                )}
              </g>
            ))
          )}
        </>
      )}
      {id === 'checklist' && (
        <>
          {[7, 14, 21].map((y) => (
            <g key={y}>
              {showMarginLine && (
                <rect x="6" y={y - 3.5} width="4" height="4" rx="0.7" fill="none" stroke={marginAccent} strokeWidth={Math.max(0.6, sw * 0.85)} />
              )}
              {showLayoutLines && (
                <line x1="13" y1={y} x2="39" y2={y} stroke={accent} strokeOpacity="0.72" strokeWidth={sw} />
              )}
            </g>
          ))}
        </>
      )}
    </svg>
  );
};

const ThemeThumbImg: React.FC<{ src: string; alt: string; accent?: string }> = ({ src, alt }) => {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  const effectiveSrc =
    attempt === 0 || src.startsWith('data:') || src.startsWith('blob:')
      ? src
      : `${src}${src.includes('?') ? '&' : '?'}r=${attempt}`;

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-sky-100 via-indigo-50 to-fuchsia-100 dark:from-slate-800 dark:to-slate-700 text-slate-600 dark:text-slate-300 px-2 text-center">
        <ImageIcon className="w-5 h-5 opacity-70 mb-0.5" />
        <span className="text-[9px] font-bold truncate max-w-full">{alt}</span>
      </div>
    );
  }

  return (
    <img
      key={`${src}-${attempt}`}
      src={effectiveSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => {
        if (attempt < 1 && !src.startsWith('data:') && !src.startsWith('blob:')) {
          setAttempt((a) => a + 1);
        } else {
          setFailed(true);
        }
      }}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
};

export const BackgroundsPopover: React.FC<BackgroundsPopoverProps> = ({
  visible,
  onClose,
  language,
  numeralMode = 'western',
  backgroundColor,
  backgroundOpacity = 1,
  layout,
  lineColor,
  accentLineColor,
  lineWidth = 1,
  showLayoutLines = true,
  showMarginLine = true,
  kidsTheme,
  kidsThemeOpacity = 1,
  kidsThemeFit = 'adaptive',
  boardFrame = 'none',
  customBgSrc,
  customBgFit = 'contain',
  customBgOpacity = 1,
  pdfImporting = false,
  showGridOverlay = false,
  gridDensity = 'medium',
  gridSnapEnabled = false,
  ambientColorFlow = false,
  onChangeBgColor,
  onChangeBackgroundOpacity,
  onChangeLayout,
  onChangeLineColor,
  onChangeAccentLineColor,
  onChangeLineWidth,
  onToggleLayoutLines,
  onToggleMarginLine,
  onToggleGridOverlay,
  onChangeGridDensity,
  onToggleGridSnap,
  onToggleAmbientColorFlow,
  onChangeKidsTheme,
  onChangeKidsThemeOpacity,
  onChangeKidsThemeFit,
  onChangeBoardFrame,
  onUploadCustomBg,
  onClearCustomBg,
  onChangeCustomBgFit,
  onChangeCustomBgOpacity,
  onImportPdfToBoard,
  cartoonOverlayDimmer = 0.36,
  cartoonDimmerTone = 'auto',
  cycleCartoonOnly = false,
  onChangeCartoonOverlayDimmer,
  onChangeCartoonDimmerTone,
  onToggleCycleCartoonOnly,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'backgrounds_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: isAr,
    minWidth: 320,
    minHeight: 220,
    maxWidthCap: 920,
    visible,
  });
  const [themeCat, setThemeCat] = useState<ThemeCategory>('all');
  const [layoutCat, setLayoutCat] = useState<'all' | 'writing' | 'math' | 'planning' | 'arts'>('all');

  if (!visible) return null;
  const t = TRANSLATIONS[language];
  const safeBgOpacity =
    typeof backgroundOpacity === 'number' && Number.isFinite(backgroundOpacity)
      ? Math.max(0, Math.min(1, backgroundOpacity))
      : 1;
  const safeKidsOpacity =
    typeof kidsThemeOpacity === 'number' && Number.isFinite(kidsThemeOpacity)
      ? Math.max(0, Math.min(1, kidsThemeOpacity))
      : 1;
  const safeCustomBgOpacity =
    typeof customBgOpacity === 'number' && Number.isFinite(customBgOpacity)
      ? Math.max(0, Math.min(1, customBgOpacity))
      : 1;
  const safeDimmer =
    typeof cartoonOverlayDimmer === 'number' && Number.isFinite(cartoonOverlayDimmer)
      ? Math.max(0, Math.min(0.85, cartoonOverlayDimmer))
      : 0.36;
  const bgOpacityPct = Math.round(safeBgOpacity * 100);

  const layouts: Array<{
    id: BackgroundLayout;
    label: string;
    cat: 'basic' | 'writing' | 'math' | 'planning' | 'arts';
  }> = [
    { id: 'blank', label: t.layoutBlank, cat: 'basic' },
    // Writing & Languages
    { id: 'ruled', label: t.layoutRuled, cat: 'writing' },
    { id: 'wideRuled', label: t.layoutWideRuled, cat: 'writing' },
    { id: 'narrowRuled', label: t.layoutNarrow, cat: 'writing' },
    { id: 'rightMarginRuled', label: t.layoutRightMarginRuled, cat: 'writing' },
    { id: 'doubleMarginRuled', label: t.layoutDoubleMarginRuled, cat: 'writing' },
    { id: 'ruled9', label: t.layoutRuled9, cat: 'writing' },
    { id: 'arabicCalligraphy4', label: t.layoutArabicCalligraphy4, cat: 'writing' },
    { id: 'doubleLines', label: t.layoutDouble, cat: 'writing' },
    { id: 'english4Line', label: t.layoutEnglish4Line, cat: 'writing' },
    { id: 'frenchSeyes', label: t.layoutFrenchSeyes, cat: 'writing' },
    { id: 'slantCalligraphy', label: t.layoutSlantCalligraphy, cat: 'writing' },
    { id: 'handwritingBox', label: t.layoutHandwritingBox, cat: 'writing' },
    { id: 'tianZiGe', label: t.layoutTianZiGe, cat: 'writing' },
    // Math, Grids & Engineering
    { id: 'grid', label: t.layoutGrid, cat: 'math' },
    { id: 'engineeringGrid', label: t.layoutEngineeringGrid, cat: 'math' },
    { id: 'dotted', label: t.layoutDotted, cat: 'math' },
    { id: 'crossGrid', label: t.layoutCrossGrid, cat: 'math' },
    { id: 'isometric', label: t.layoutIsometric, cat: 'math' },
    { id: 'hexagonalGrid', label: t.layoutHexagonalGrid, cat: 'math' },
    { id: 'coordinate', label: t.layoutCoordinate, cat: 'math' },
    { id: 'firstQuadrant', label: t.layoutFirstQuadrant, cat: 'math' },
    { id: 'polarGrid', label: t.layoutPolarGrid, cat: 'math' },
    // Planning & Study Organization
    { id: 'cornell', label: t.layoutCornell, cat: 'planning' },
    { id: 'twoColumns', label: t.layoutTwoColumns, cat: 'planning' },
    { id: 'threeColumns', label: t.layoutThreeColumns, cat: 'planning' },
    { id: 'weeklyPlanner', label: t.layoutWeeklyPlanner, cat: 'planning' },
    { id: 'checklist', label: t.layoutChecklist, cat: 'planning' },
    // Arts & Music
    { id: 'musicStaff', label: t.layoutMusicStaff, cat: 'arts' },
    { id: 'storyboard', label: t.layoutStoryboard, cat: 'arts' },
  ];

  const layoutCategories: Array<{
    id: 'all' | 'writing' | 'math' | 'planning' | 'arts';
    ar: string;
    en: string;
  }> = [
    { id: 'all', ar: `الكل (${layouts.length})`, en: `All (${layouts.length})` },
    { id: 'writing', ar: 'الكتابة والخط', en: 'Writing & Lines' },
    { id: 'math', ar: 'الشبكات والرياضيات', en: 'Grids & Math' },
    { id: 'planning', ar: 'التنظيم والمذاكرة', en: 'Planning & Study' },
    { id: 'arts', ar: 'الموسيقى والقصة', en: 'Music & Story' },
  ];

  const visibleLayouts =
    layoutCat === 'all'
      ? layouts
      : layouts.filter((l) => l.cat === layoutCat || l.cat === 'basic');

  const categories: Array<{ id: ThemeCategory; ar: string; en: string }> = [
    { id: 'all', ar: 'كل المواد', en: 'All Subjects' },
    { id: 'cartoon3d', ar: 'خلفيات أفلام كرتونية (3D Backgrounds)', en: '3D Movie Cartoon Backgrounds' },
    { id: '3d', ar: 'خلفيات 3D واسعة', en: '3D Spatial Boards' },
    { id: 'boards', ar: 'سبورات وألواح للأطفال', en: 'Kids Boards & Chalkboards' },
    { id: 'languages', ar: 'العربية والإنجليزية والدين', en: 'Languages & Religion' },
    { id: 'stem', ar: 'الرياضيات والعلوم والبرمجة', en: 'Math, Science & Coding' },
    { id: 'humanities', ar: 'الدراسات والجغرافيا', en: 'Social Studies' },
    { id: 'artsSports', ar: 'الفنون والرياضة والطبيعة', en: 'Arts, PE & Nature' },
  ];

  const themes: Array<{
    id: KidsThemeId;
    label: string;
    subjectHint: string;
    category: ThemeCategory;
    extraCategories?: ThemeCategory[];
    imgSrc?: string;
    is8k?: boolean;
  }> = [
    { id: 'none', label: isAr ? 'بدون خلفية' : 'None', subjectHint: isAr ? 'سادة' : 'Clean', category: 'all' },
    {
      id: 'bg3dMathLab',
      label: t.themeBg3dMathLab,
      subjectHint: isAr ? 'مساحة كتابة واسعة 3D · الرياضيات' : 'Wide 3D Center · Math',
      category: '3d',
      extraCategories: ['stem', 'boards'],
    },
    {
      id: 'bg3dCalligraphyDesk',
      label: t.themeBg3dCalligraphyDesk,
      subjectHint: isAr ? 'مساحة كتابة واسعة 3D · اللغات' : 'Wide 3D Center · Languages',
      category: '3d',
      extraCategories: ['languages', 'boards'],
    },
    {
      id: 'bg3dOrbitalSpace',
      label: t.themeBg3dOrbitalSpace,
      subjectHint: isAr ? 'لوح فضائي 3D · العلوم والفلك' : 'Wide 3D Dark Slate · Science',
      category: '3d',
      extraCategories: ['stem'],
    },
    {
      id: 'bg3dConservatory',
      label: t.themeBg3dConservatory,
      subjectHint: isAr ? 'مساحة كتابة واسعة 3D · الطبيعة' : 'Wide 3D Center · Nature',
      category: '3d',
      extraCategories: ['artsSports', 'stem'],
    },
    {
      id: 'bg3dOceanHorizon',
      label: t.themeBg3dOceanHorizon,
      subjectHint: isAr ? 'مساحة كتابة واسعة 3D · الهدوء' : 'Wide 3D Center · Calm Ocean',
      category: '3d',
      extraCategories: ['artsSports', 'boards'],
    },
    {
      id: 'bg3dMarbleAtlas',
      label: t.themeBg3dMarbleAtlas,
      subjectHint: isAr ? 'مساحة كتابة واسعة 3D · التاريخ' : 'Wide 3D Center · Atlas',
      category: '3d',
      extraCategories: ['humanities'],
    },
    {
      id: 'bg3dToyboxStudio',
      label: t.themeBg3dToyboxStudio,
      subjectHint: isAr ? 'مساحة كتابة واسعة 3D · للأطفال' : 'Wide 3D Center · Kids Fun',
      category: '3d',
      extraCategories: ['boards'],
    },
    {
      id: 'bg3dCedarStudy',
      label: t.themeBg3dCedarStudy,
      subjectHint: isAr ? 'مساحة كتابة واسعة 3D · إطار خشبي' : 'Wide 3D Center · Cedar Frame',
      category: '3d',
      extraCategories: ['boards', 'languages'],
    },
    {
      id: 'kidsGreenChalkboard',
      label: t.themeKidsGreenChalkboard,
      subjectHint: isAr ? 'سبورة خضراء للأطفال' : 'Kids Chalkboard',
      category: 'boards',
      imgSrc: KIDS_THEME_URLS.kidsGreenChalkboard,
      is8k: true,
    },
    {
      id: 'kidsRainbowWhiteboard',
      label: t.themeKidsRainbowWhiteboard,
      subjectHint: isAr ? 'سبورة بيضاء مبهجة' : 'Rainbow Whiteboard',
      category: 'boards',
      imgSrc: KIDS_THEME_URLS.kidsRainbowWhiteboard,
      is8k: true,
    },
    {
      id: 'kidsGalaxyChalkboard',
      label: t.themeKidsGalaxyChalkboard,
      subjectHint: isAr ? 'سبورة الفضاء للأطفال' : 'Space Chalkboard',
      category: 'boards',
      extraCategories: ['stem'],
      imgSrc: KIDS_THEME_URLS.kidsGalaxyChalkboard,
      is8k: true,
    },
    {
      id: 'kidsCandyWhiteboard',
      label: t.themeKidsCandyWhiteboard,
      subjectHint: isAr ? 'سبورة باستيل للأطفال' : 'Pastel Whiteboard',
      category: 'boards',
      imgSrc: KIDS_THEME_URLS.kidsCandyWhiteboard,
      is8k: true,
    },
    {
      id: 'kidsOceanChalkboard',
      label: t.themeKidsOceanChalkboard,
      subjectHint: isAr ? 'سبورة البحر للأطفال' : 'Ocean Chalkboard',
      category: 'boards',
      extraCategories: ['artsSports'],
      imgSrc: KIDS_THEME_URLS.kidsOceanChalkboard,
      is8k: true,
    },
    {
      id: 'kidsGardenWhiteboard',
      label: t.themeKidsGardenWhiteboard,
      subjectHint: isAr ? 'سبورة الطبيعة البيضاء' : 'Garden Whiteboard',
      category: 'boards',
      extraCategories: ['artsSports'],
      imgSrc: KIDS_THEME_URLS.kidsGardenWhiteboard,
      is8k: true,
    },
    {
      id: 'kidsMintChalkboard',
      label: t.themeKidsMintChalkboard,
      subjectHint: isAr ? 'سبورة نعناعية هادئة' : 'Mint Chalkboard',
      category: 'boards',
    },
    {
      id: 'kidsSkyWhiteboard',
      label: t.themeKidsSkyWhiteboard,
      subjectHint: isAr ? 'سبورة السحاب والصفاء' : 'Sky Whiteboard',
      category: 'boards',
    },
    {
      id: 'kidsDoodleNotebook',
      label: t.themeKidsDoodleNotebook,
      subjectHint: isAr ? 'سبورة الدفتر المدرسي' : 'Notebook Board',
      category: 'boards',
      extraCategories: ['languages'],
    },
    {
      id: 'chalkboard',
      label: t.themeChalkboard,
      subjectHint: isAr ? 'الفصل العام' : 'General Class',
      category: 'languages',
      extraCategories: ['boards'],
      imgSrc: KIDS_THEME_URLS.chalkboard,
      is8k: true,
    },
    {
      id: 'parchment',
      label: t.themeParchment,
      subjectHint: isAr ? 'اللغة العربية' : 'Arabic',
      category: 'languages',
      imgSrc: KIDS_THEME_URLS.parchment,
      is8k: true,
    },
    {
      id: 'englishLibrary',
      label: t.themeEnglishLibrary,
      subjectHint: isAr ? 'اللغة الإنجليزية' : 'English',
      category: 'languages',
      imgSrc: KIDS_THEME_URLS.englishLibrary,
      is8k: true,
    },
    {
      id: 'islamicHeritage',
      label: t.themeIslamicHeritage,
      subjectHint: isAr ? 'القرآن والتربية الدينية' : 'Islamic Studies',
      category: 'languages',
      imgSrc: KIDS_THEME_URLS.islamicHeritage,
      is8k: true,
    },
    {
      id: 'morning',
      label: t.themeMorning,
      subjectHint: isAr ? 'التأسيس ورياض الأطفال' : 'Early Learning',
      category: 'languages',
      extraCategories: ['boards'],
    },
    {
      id: 'mathStudio',
      label: t.themeMathStudio,
      subjectHint: isAr ? 'الرياضيات والهندسة' : 'Mathematics',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.mathStudio,
      is8k: true,
    },
    {
      id: 'scienceLab',
      label: t.themeScienceLab,
      subjectHint: isAr ? 'العلوم والأحياء' : 'Science & Bio',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.scienceLab,
      is8k: true,
    },
    {
      id: 'physicsField',
      label: t.themePhysicsField,
      subjectHint: isAr ? 'الفيزياء والحركة' : 'Physics',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.physicsField,
      is8k: true,
    },
    {
      id: 'chemistryBench',
      label: t.themeChemistryBench,
      subjectHint: isAr ? 'الكيمياء والتجارب' : 'Chemistry',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.chemistryBench,
      is8k: true,
    },
    {
      id: 'codingMatrix',
      label: t.themeCodingMatrix,
      subjectHint: isAr ? 'الحاسب والبرمجة' : 'CS & Coding',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.codingMatrix,
      is8k: true,
    },
    {
      id: 'observatory',
      label: t.themeObservatory,
      subjectHint: isAr ? 'علم الفلك' : 'Astronomy',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.observatory,
      is8k: true,
    },
    {
      id: 'space',
      label: t.themeSpace,
      subjectHint: isAr ? 'الفضاء والكواكب' : 'Space',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.space,
      is8k: true,
    },
    {
      id: 'geographyAtlas',
      label: t.themeGeographyAtlas,
      subjectHint: isAr ? 'الدراسات والتاريخ' : 'History & Geo',
      category: 'humanities',
      imgSrc: KIDS_THEME_URLS.geographyAtlas,
      is8k: true,
    },
    {
      id: 'waterCycle',
      label: t.themeWaterCycle,
      subjectHint: isAr ? 'البيئة والمناخ' : 'Environment',
      category: 'humanities',
      imgSrc: KIDS_THEME_URLS.waterCycle,
      is8k: true,
    },
    {
      id: 'artsAtelier',
      label: t.themeArtsAtelier,
      subjectHint: isAr ? 'الفنون والموسيقى' : 'Arts & Music',
      category: 'artsSports',
      imgSrc: KIDS_THEME_URLS.artsAtelier,
      is8k: true,
    },
    {
      id: 'sportsHealth',
      label: t.themeSportsHealth,
      subjectHint: isAr ? 'التربية البدنية والصحة' : 'PE & Health',
      category: 'artsSports',
      imgSrc: KIDS_THEME_URLS.sportsHealth,
      is8k: true,
    },
    {
      id: 'forest',
      label: t.themeForest,
      subjectHint: isAr ? 'الحكايات والطبيعة' : 'Storytelling',
      category: 'artsSports',
      imgSrc: KIDS_THEME_URLS.forest,
      is8k: true,
    },
    {
      id: 'meadow',
      label: t.themeMeadow,
      subjectHint: isAr ? 'النباتات والطبيعة' : 'Meadow',
      category: 'artsSports',
      imgSrc: KIDS_THEME_URLS.meadow,
      is8k: true,
    },
    {
      id: 'ocean',
      label: t.themeOcean,
      subjectHint: isAr ? 'البيئة البحرية' : 'Marine Life',
      category: 'artsSports',
      imgSrc: KIDS_THEME_URLS.ocean,
      is8k: true,
    },
    {
      id: 'rainbowStudio',
      label: t.themeRainbowStudio,
      subjectHint: isAr ? 'الألوان والإبداع' : 'Arts & Crafts',
      category: 'artsSports',
      imgSrc: KIDS_THEME_URLS.rainbowStudio,
      is8k: true,
    },
    {
      id: 'coralReef',
      label: t.themeCoralReef,
      subjectHint: isAr ? 'البحار والشعاب' : 'Coral Ocean',
      category: 'artsSports',
      imgSrc: KIDS_THEME_URLS.coralReef,
      is8k: true,
    },
    {
      id: 'treehouseCozy',
      label: t.themeTreehouseCozy,
      subjectHint: isAr ? 'القراءة والقصص' : 'Story & Reading',
      category: 'languages',
      imgSrc: KIDS_THEME_URLS.treehouseCozy,
      is8k: true,
    },
    {
      id: 'cyberStem',
      label: t.themeCyberStem,
      subjectHint: isAr ? 'الذكاء والتقنية' : 'Future STEM',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.cyberStem,
      is8k: true,
    },
    {
      id: 'arabesqueGold',
      label: t.themeArabesqueGold,
      subjectHint: isAr ? 'العربية والقرآن' : 'Arabic & Islamic',
      category: 'languages',
      imgSrc: KIDS_THEME_URLS.arabesqueGold,
      is8k: true,
    },
    {
      id: 'candyWonderland',
      label: t.themeCandyWonderland,
      subjectHint: isAr ? 'الحساب والمرح' : 'Fun Early Math',
      category: 'stem',
      imgSrc: KIDS_THEME_URLS.candyWonderland,
      is8k: true,
    },
    ...MOVIE_CARTOON_BACKGROUNDS.map((mb) => ({
      id: mb.id,
      label: isAr ? mb.nameAr : mb.nameEn,
      subjectHint: isAr ? `فيلم كرتوني 3D · ${mb.hintAr}` : `3D Movie · ${mb.hintEn}`,
      category: 'cartoon3d' as ThemeCategory,
      extraCategories: ['boards' as ThemeCategory],
      imgSrc: mb.svgUrl,
      is8k: false,
    })),
  ];

  const filteredThemes =
    themeCat === 'all'
      ? themes
      : themes.filter((th) => th.id === 'none' || th.category === themeCat || th.extraCategories?.includes(themeCat));

  const popoverNode = (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed bottom-20 left-1/2 w-[95vw] sm:w-[92vw] max-w-[95vw] md:max-w-3xl flex flex-col rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_20px_50px_-12px_rgba(15,23,42,0.3)] border border-slate-200/80 dark:border-slate-700/80 overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[85vh]'
      }`}
    >
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-slate-200/80 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center gap-2 font-extrabold text-sm min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <Grid className="w-4 h-4 text-sky-600 shrink-0" />
          <span className="truncate">{t.backgrounds}</span>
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
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto p-4 sm:p-5 space-y-4">

        {/* Attach Custom Image Background or PDF Worksheet directly to Board */}
        <div className="p-3 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/60 space-y-2.5">
          <div className="text-xs font-extrabold text-sky-900 dark:text-sky-200">
            {isAr ? 'إرفاق خلفية أو ملف PDF للكتابة عليه مباشرة' : 'Attach Custom Background or PDF Worksheet'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="cursor-pointer py-2 px-3 rounded-xl bg-white dark:bg-slate-900 border border-sky-300/80 dark:border-sky-700 hover:border-sky-500 text-xs font-bold flex items-center justify-center gap-2 text-sky-700 dark:text-sky-300 shadow-2xs transition-all">
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'إرفاق صورة خلفية' : 'Attach Background Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadCustomBg(file);
                  e.target.value = '';
                }}
              />
            </label>

            <label className="cursor-pointer py-2 px-3 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all">
              {pdfImporting ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <FileText className="w-4 h-4 shrink-0" />}
              <span>
                {pdfImporting
                  ? isAr
                    ? 'جاري استيراد PDF...'
                    : 'Importing PDF...'
                  : isAr
                  ? 'إرفاق ملف PDF للسبورة'
                  : 'Attach PDF Pages to Board'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                disabled={pdfImporting}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportPdfToBoard(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {customBgSrc && (
            <div className="pt-2 border-t border-sky-200/70 dark:border-sky-800/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 font-bold">
                <button
                  type="button"
                  onClick={() => onChangeCustomBgFit('contain')}
                  className={`px-2 py-1 rounded-lg ${customBgFit === 'contain' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
                >
                  {isAr ? 'ورقة عمل (احتواء)' : 'Fit Sheet'}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeCustomBgFit('cover')}
                  className={`px-2 py-1 rounded-lg ${customBgFit === 'cover' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
                >
                  {isAr ? 'ملء الشاشة' : 'Fill Screen'}
                </button>
              </div>

              <label className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                <span>{isAr ? 'الوضوح:' : 'Opacity:'}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(safeCustomBgOpacity * 100)}
                  onChange={(e) => onChangeCustomBgOpacity(Number(e.target.value) / 100)}
                  className="w-20 accent-sky-600"
                />
                <span className="font-mono-num tabular-nums w-8 text-end">
                  {formatNum(Math.round(safeCustomBgOpacity * 100), numeralMode)}%
                </span>
              </label>

              <button
                type="button"
                onClick={onClearCustomBg}
                className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 hover:bg-rose-100 font-bold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'إزالة الخلفية' : 'Remove'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Universal Board Background Opacity / Transparency Control */}
        {onChangeBackgroundOpacity && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                <Contrast className="w-4 h-4 text-sky-600 shrink-0" />
                <span>{isAr ? 'شفافية الخلفية' : 'Background Opacity'}</span>
              </div>
              <div className="flex items-center gap-1">
                {[0, 25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onChangeBackgroundOpacity(pct / 100);
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold font-mono-num border transition-colors ${
                      bgOpacityPct === pct
                        ? 'bg-sky-600 text-white border-sky-700 shadow-2xs'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                    }`}
                  >
                    {formatNum(pct, numeralMode)}%
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={bgOpacityPct}
                aria-label={isAr ? 'شفافية الخلفية' : 'Background opacity'}
                onChange={(e) => onChangeBackgroundOpacity(Number(e.target.value) / 100)}
                className="flex-1 h-2 rounded-lg accent-sky-600 cursor-pointer"
              />
              <span className="px-2 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-800 text-xs font-black font-mono-num tabular-nums w-12 text-center shrink-0">
                {formatNum(bgOpacityPct, numeralMode)}%
              </span>
            </div>
          </div>
        )}

        {/* Board Colors */}
        <div>
          <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">{t.bgColor}</div>
          <div className="flex flex-wrap items-center gap-2">
            {BG_SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onChangeKidsTheme('none');
                  onChangeBgColor(c);
                }}
                style={{ backgroundColor: c }}
                className={`w-8 h-8 rounded-xl border border-slate-300 dark:border-slate-600 transition-transform hover:scale-110 active:scale-95 ${
                  backgroundColor === c && kidsTheme === 'none' ? 'ring-2 ring-sky-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                }`}
                title={c}
              />
            ))}
            <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:border-sky-400">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => {
                  onChangeKidsTheme('none');
                  onChangeBgColor(e.target.value);
                }}
                className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
              />
              <span>{isAr ? 'مخصص' : 'Custom'}</span>
            </label>
          </div>
          {onToggleAmbientColorFlow && (
            <div className="mt-2.5 flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
              <div>
                <div className="font-extrabold text-slate-800 dark:text-slate-100">
                  {isAr ? 'تدرج لوني هادئ متغير (اختياري)' : 'Smooth Ambient Color Flow (Optional)'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'إضاءة لونية ناعمة للخلفية — يمكن إيقافها للتركيز التام'
                    : 'Subtle calming mood tint transitions; keep off for focused teaching'}
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleAmbientColorFlow}
                className={`px-3 py-1.5 rounded-xl font-extrabold border whitespace-nowrap transition-colors ${
                  ambientColorFlow
                    ? 'bg-teal-600 text-white border-teal-700'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {ambientColorFlow ? (isAr ? 'مفعّل' : 'On') : isAr ? 'متوقف' : 'Off'}
              </button>
            </div>
          )}
        </div>

        {/* Grid & Line Layouts */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">{t.layouts}</div>
            <div className="flex flex-wrap items-center gap-1">
              {layoutCategories.map((c) => {
                const active = layoutCat === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setLayoutCat(c.id);
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                        : 'bg-slate-50/90 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-400'
                    }`}
                  >
                    {isAr ? c.ar : c.en}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[260px] overflow-y-auto pe-1">
            {visibleLayouts.map((l) => {
              const active = layout === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onChangeLayout(l.id);
                  }}
                  className={`px-2.5 py-2 rounded-2xl text-xs font-bold border flex items-center gap-2 transition-all active:scale-98 ${
                    active
                      ? 'bg-sky-600 text-white border-sky-700 shadow-md shadow-sky-600/20'
                      : 'bg-slate-50/90 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  <LayoutPreviewIcon
                    id={l.id}
                    active={active}
                    lineColor={lineColor}
                    accentLineColor={accentLineColor}
                    lineWidth={lineWidth}
                    showLayoutLines={showLayoutLines}
                    showMarginLine={showMarginLine}
                  />
                  <span className="truncate">{l.label}</span>
                </button>
              );
            })}
          </div>

          {/* Ruled & Grid Line Thickness, Visibility & Colors */}
          {(onChangeLineColor ||
            onChangeAccentLineColor ||
            onChangeLineWidth ||
            onToggleLayoutLines ||
            onToggleMarginLine) && (
            <div className="mt-2.5 p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
              {onChangeLineWidth && (
                <div className="space-y-1.5 pb-2 border-b border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
                      {isAr ? '📏 سمك خطوط التخطيط:' : '📏 Layout Line Thickness:'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {[0.5, 1, 1.5, 2, 3].map((preset) => {
                        const active = Math.abs(lineWidth - preset) < 0.05;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onChangeLineWidth(preset);
                            }}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold font-mono-num border transition-all cursor-pointer ${
                              active
                                ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-400'
                            }`}
                          >
                            {formatNum(preset, numeralMode)}px
                          </button>
                        );
                      })}
                      <span className="px-2 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 text-[10px] font-black font-mono-num">
                        {formatNum(Number(lineWidth.toFixed(2)), numeralMode)}px
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500">{isAr ? 'رفيع' : 'Thin'}</span>
                    <input
                      type="range"
                      min={0.5}
                      max={4}
                      step={0.25}
                      value={lineWidth}
                      onChange={(e) => onChangeLineWidth(parseFloat(e.target.value))}
                      className="flex-1 accent-sky-600 cursor-pointer h-2"
                      aria-label={isAr ? 'سمك خطوط التخطيط' : 'Layout line thickness'}
                    />
                    <span className="text-[10px] font-bold text-slate-500">{isAr ? 'سميك' : 'Thick'}</span>
                  </div>
                </div>
              )}

              {(onChangeLineColor || onToggleLayoutLines) && (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
                      {isAr ? '🎨 لون الأسطر والخطوط:' : '🎨 Lines & Grid Color:'}
                    </span>
                    {onToggleLayoutLines && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onToggleLayoutLines();
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border flex items-center gap-1 transition-all cursor-pointer ${
                          showLayoutLines
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-600'
                        }`}
                        title={
                          showLayoutLines
                            ? isAr
                              ? 'إخفاء لون الأسطر والخطوط'
                              : 'Hide layout lines'
                            : isAr
                            ? 'إظهار لون الأسطر والخطوط'
                            : 'Show layout lines'
                        }
                      >
                        {showLayoutLines ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{showLayoutLines ? (isAr ? 'ظاهر' : 'Shown') : isAr ? 'مخفي' : 'Hidden'}</span>
                      </button>
                    )}
                  </div>
                  {onChangeLineColor && (
                    <div
                      className={`flex flex-wrap items-center gap-1.5 transition-opacity ${
                        showLayoutLines ? 'opacity-100' : 'opacity-45 pointer-events-none'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onChangeLineColor(undefined);
                        }}
                        className={`px-2 py-1 rounded-lg text-[11px] font-extrabold border transition-all cursor-pointer ${
                          !lineColor
                            ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isAr ? 'تلقائي' : 'Auto'}
                      </button>
                      {LINE_COLOR_SWATCHES.map((sw) => {
                        const active = lineColor?.toLowerCase() === sw.color.toLowerCase();
                        return (
                          <button
                            key={sw.color}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onChangeLineColor(sw.color);
                            }}
                            style={{ backgroundColor: sw.color }}
                            className={`w-6 h-6 rounded-lg border border-slate-300 dark:border-slate-600 transition-transform hover:scale-110 cursor-pointer ${
                              active ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-slate-900 scale-110' : ''
                            }`}
                            title={isAr ? sw.labelAr : sw.labelEn}
                          />
                        );
                      })}
                      <label className="flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold cursor-pointer hover:border-sky-400">
                        <input
                          type="color"
                          value={lineColor || '#2563EB'}
                          onChange={(e) => onChangeLineColor(e.target.value)}
                          className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <span>{isAr ? 'مخصص' : 'Custom'}</span>
                      </label>
                    </div>
                  )}
                </div>
              )}

              {(onChangeAccentLineColor || onToggleMarginLine) && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                      {isAr ? '📍 لون خط الهامش / المنتصف:' : '📍 Margin / Accent Line:'}
                    </span>
                    {onToggleMarginLine && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onToggleMarginLine();
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border flex items-center gap-1 transition-all cursor-pointer ${
                          showMarginLine
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-600'
                        }`}
                        title={
                          showMarginLine
                            ? isAr
                              ? 'إخفاء خط الهامش / المنتصف'
                              : 'Hide margin / accent line'
                            : isAr
                            ? 'إظهار خط الهامش / المنتصف'
                            : 'Show margin / accent line'
                        }
                      >
                        {showMarginLine ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{showMarginLine ? (isAr ? 'ظاهر' : 'Shown') : isAr ? 'مخفي' : 'Hidden'}</span>
                      </button>
                    )}
                  </div>
                  {onChangeAccentLineColor && (
                    <div
                      className={`flex flex-wrap items-center gap-1.5 transition-opacity ${
                        showMarginLine ? 'opacity-100' : 'opacity-45 pointer-events-none'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onChangeAccentLineColor(undefined);
                        }}
                        className={`px-2 py-1 rounded-lg text-[11px] font-extrabold border transition-all cursor-pointer ${
                          !accentLineColor
                            ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isAr ? 'تلقائي' : 'Auto'}
                      </button>
                      {ACCENT_LINE_SWATCHES.map((sw) => {
                        const active = accentLineColor?.toLowerCase() === sw.color.toLowerCase();
                        return (
                          <button
                            key={sw.color}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onChangeAccentLineColor(sw.color);
                            }}
                            style={{ backgroundColor: sw.color }}
                            className={`w-6 h-6 rounded-lg border border-slate-300 dark:border-slate-600 transition-transform hover:scale-110 cursor-pointer ${
                              active ? 'ring-2 ring-rose-500 ring-offset-1 dark:ring-offset-slate-900 scale-110' : ''
                            }`}
                            title={isAr ? sw.labelAr : sw.labelEn}
                          />
                        );
                      })}
                      <label className="flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold cursor-pointer hover:border-rose-400">
                        <input
                          type="color"
                          value={accentLineColor || '#EF4444'}
                          onChange={(e) => onChangeAccentLineColor(e.target.value)}
                          className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <span>{isAr ? 'مخصص' : 'Custom'}</span>
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Grid Overlay Visibility & Density + Magnetic Snap */}
          {(onToggleGridOverlay || onChangeGridDensity || onToggleGridSnap) && (
            <div className="mt-2.5 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
              <div className="flex items-center gap-1.5">
                {onToggleGridSnap && (
                  <button
                    type="button"
                    onClick={onToggleGridSnap}
                    className={`px-2.5 py-1 rounded-xl border flex items-center gap-1 ${
                      gridSnapEnabled
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Magnet className="w-3.5 h-3.5" />
                    <span>{t.gridSnap}</span>
                  </button>
                )}
                {onToggleGridOverlay && (
                  <button
                    type="button"
                    onClick={onToggleGridOverlay}
                    className={`px-2.5 py-1 rounded-xl border flex items-center gap-1 ${
                      showGridOverlay
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>{t.showGrid}</span>
                  </button>
                )}
              </div>

              {onChangeGridDensity && (
                <div className="flex items-center gap-1">
                  <span className="text-slate-500">{t.gridDensity}:</span>
                  {(
                    [
                      { id: 'fine', label: t.gridFine },
                      { id: 'medium', label: t.gridMedium },
                      { id: 'coarse', label: t.gridCoarse },
                    ] as Array<{ id: GridDensity; label: string }>
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onChangeGridDensity(d.id)}
                      className={`px-2 py-0.5 rounded-lg border ${
                        gridDensity === d.id
                          ? 'bg-indigo-600 text-white border-indigo-700'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 8K UHD Educational Backgrounds Gallery */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{t.kidsThemes}</span>
            </div>

            {Boolean(KIDS_THEME_URLS[kidsTheme]) && (
              <div className="flex flex-wrap items-center gap-2">
                {onChangeKidsThemeFit && (
                  <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
                    <MonitorSmartphone className="w-3.5 h-3.5 text-sky-600 mx-1 shrink-0" />
                    {(
                      [
                        { id: 'adaptive', ar: 'تلقائي حسب الجهاز', en: 'Smart Fit' },
                        { id: 'cover', ar: 'ملء الشاشة', en: 'Fill' },
                        { id: 'contain', ar: 'إطار كامل', en: 'Full Frame' },
                      ] as Array<{ id: ThemeFitMode; ar: string; en: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onChangeKidsThemeFit(m.id)}
                        className={`px-2 py-1 rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                          kidsThemeFit === m.id
                            ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {isAr ? m.ar : m.en}
                      </button>
                    ))}
                  </div>
                )}

                {onChangeKidsThemeOpacity && (
                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-xl">
                    <span>{isAr ? 'السطوع:' : 'Intensity:'}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(safeKidsOpacity * 100)}
                      onChange={(e) => onChangeKidsThemeOpacity(Number(e.target.value) / 100)}
                      className="w-16 sm:w-20 accent-sky-600"
                    />
                    <span className="w-8 text-end font-mono-num tabular-nums">
                      {formatNum(Math.round(safeKidsOpacity * 100), numeralMode)}%
                    </span>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Subject Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setThemeCat(cat.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 transition-all ${
                  themeCat === cat.id
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isAr ? cat.ar : cat.en}
              </button>
            ))}
          </div>

          {/* Dedicated 3D Movie Cartoon Backgrounds Controls: Overlay Dimmer + 10s Auto-Cycle */}
          {(themeCat === 'cartoon3d' || isMovieCartoonBg(kidsTheme)) && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="rounded-2xl border-2 border-fuchsia-300/80 dark:border-fuchsia-700/70 bg-gradient-to-br from-fuchsia-50/85 via-violet-50/80 to-sky-50/85 dark:from-fuchsia-950/35 dark:via-violet-950/35 dark:to-sky-950/35 p-3 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-black text-fuchsia-900 dark:text-fuchsia-200">
                  <Film className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400 shrink-0" />
                  <span>
                    {isAr
                      ? 'خلفيات أفلام كرتونية (3D Backgrounds)'
                      : '3D Movie Cartoon Backgrounds'}
                  </span>
                </div>

                {onToggleCycleCartoonOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onToggleCycleCartoonOnly();
                    }}
                    className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                      cycleCartoonOnly && ambientColorFlow
                        ? 'bg-fuchsia-600 text-white border-fuchsia-700 shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-fuchsia-800 dark:text-fuchsia-200 border-fuchsia-300 dark:border-fuchsia-700 hover:bg-fuchsia-50'
                    }`}
                    title={
                      isAr
                        ? 'تبديل تلقائي كل ١٠ ثوانٍ بين الخلفيات الكرتونية فقط'
                        : 'Auto-switch every 10s through Cartoon 3D Backgrounds only'
                    }
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${cycleCartoonOnly && ambientColorFlow ? 'animate-spin' : ''}`}
                      style={cycleCartoonOnly && ambientColorFlow ? { animationDuration: '4s' } : undefined}
                    />
                    <span>
                      {isAr
                        ? cycleCartoonOnly && ambientColorFlow
                          ? 'تبديل الكرتون كل ١٠ث: يعمل'
                          : 'تبديل الخلفيات الكرتونية فقط كل ١٠ث'
                        : cycleCartoonOnly && ambientColorFlow
                        ? '10s Cartoon Cycle: ON'
                        : '10s Cartoon-Only Cycle'}
                    </span>
                  </button>
                )}
              </div>

              {/* Overlay Dimmer Slider & Tone Switch for Crystal-Clear Handwriting */}
              {onChangeCartoonOverlayDimmer && (
                <div className="space-y-2 pt-1.5 border-t border-fuchsia-200/70 dark:border-fuchsia-800/60">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-slate-800 dark:text-slate-100">
                      {isAr
                        ? 'طبقة التعتيم / التهدئة لوضوح الكتابة:'
                        : 'Overlay Dimmer for Clear Writing:'}
                    </span>
                    <div className="flex items-center gap-1">
                      {[0, 25, 40, 60, 75].map((pct) => {
                        const curPct = Math.round(safeDimmer * 100);
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onChangeCartoonOverlayDimmer(pct / 100);
                            }}
                            className={`px-1.5 py-0.5 rounded-lg border text-[10px] font-extrabold font-mono-num cursor-pointer ${
                              curPct === pct
                                ? 'bg-violet-600 text-white border-violet-700'
                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {formatNum(pct, numeralMode)}%
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="range"
                      min={0}
                      max={85}
                      step={1}
                      value={Math.round(safeDimmer * 100)}
                      aria-label={isAr ? 'طبقة التعتيم لوضوح الكتابة' : 'Overlay dimmer opacity'}
                      onChange={(e) => onChangeCartoonOverlayDimmer(Number(e.target.value) / 100)}
                      className="flex-1 min-w-[120px] h-2 rounded-lg accent-violet-600 cursor-pointer"
                    />
                    <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-violet-300 dark:border-violet-700 text-violet-800 dark:text-violet-200 text-[11px] font-black font-mono-num tabular-nums w-11 text-center shrink-0">
                      {formatNum(Math.round(safeDimmer * 100), numeralMode)}%
                    </span>

                    {onChangeCartoonDimmerTone && (
                      <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-[10px] font-extrabold">
                        {(
                          [
                            { id: 'auto', ar: 'تلقائي', en: 'Auto' },
                            { id: 'light', ar: 'فاتح', en: 'Light' },
                            { id: 'dark', ar: 'داكن', en: 'Dark' },
                          ] as const
                        ).map((tn) => (
                          <button
                            key={tn.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onChangeCartoonDimmerTone(tn.id);
                            }}
                            className={`px-2 py-0.5 rounded-lg cursor-pointer transition-colors ${
                              cartoonDimmerTone === tn.id
                                ? 'bg-violet-600 text-white'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {isAr ? tn.ar : tn.en}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Thumbnail Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {filteredThemes.map((th) => {
              const active = kidsTheme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onChangeKidsTheme(th.id);
                  }}
                  className={`group relative rounded-2xl border overflow-hidden text-start transition-all hover:-translate-y-0.5 bg-white dark:bg-slate-800 ${
                    active
                      ? 'ring-2 ring-sky-500 border-sky-500 shadow-md shadow-sky-500/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center">
                    {th.imgSrc ? (
                      <ThemeThumbImg src={th.imgSrc} alt={th.label} />
                    ) : th.id === 'morning' ? (
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #E0F2FE 0%, #FEF9C3 60%, #DCFCE7 100%)' }}
                      >
                        <Sun className="w-6 h-6 text-amber-500 drop-shadow-xs" />
                      </div>
                    ) : th.id === 'kidsMintChalkboard' ? (
                      <div
                        className="w-full h-full p-1.5 flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #D97706, #92400E)' }}
                      >
                        <div
                          className="w-full h-full rounded-md border border-white/20 flex items-end justify-start p-1 gap-1"
                          style={{ background: 'radial-gradient(circle, #115E59 0%, #093431 100%)' }}
                        >
                          <span className="w-3 h-1 rounded-full bg-white/90" />
                          <span className="w-3 h-1 rounded-full bg-amber-300" />
                          <span className="w-3 h-1 rounded-full bg-pink-300" />
                        </div>
                      </div>
                    ) : th.id === 'kidsSkyWhiteboard' ? (
                      <div
                        className="w-full h-full p-1.5 flex items-center justify-center"
                        style={{ background: 'linear-gradient(180deg, #7DD3FC 0%, #BAE6FD 100%)' }}
                      >
                        <div className="w-full h-full rounded-lg bg-white border-2 border-sky-400 shadow-xs" />
                      </div>
                    ) : th.id === 'kidsDoodleNotebook' ? (
                      <div className="w-full h-full p-1.5 flex items-center justify-center bg-amber-100">
                        <div className="relative w-full h-full rounded-lg bg-[#FFFDF7] border-2 border-amber-400">
                          <span className="absolute -end-1 top-2 w-2 h-2.5 rounded-r bg-rose-500" />
                          <span className="absolute -end-1 top-5 w-2 h-2.5 rounded-r bg-sky-500" />
                        </div>
                      </div>
                    ) : th.id.startsWith('bg3d') ? (
                      <div
                        className="w-full h-full p-2 flex items-center justify-center relative"
                        style={{
                          background:
                            th.id === 'bg3dMathLab'
                              ? 'linear-gradient(135deg, #DBEAFE, #E0E7FF)'
                              : th.id === 'bg3dCalligraphyDesk'
                                ? 'linear-gradient(135deg, #F5E6CC, #DFC8A2)'
                                : th.id === 'bg3dOrbitalSpace'
                                  ? 'linear-gradient(135deg, #030712, #1E1B4B)'
                                  : th.id === 'bg3dConservatory'
                                    ? 'linear-gradient(135deg, #DCFCE7, #D1FAE5)'
                                    : th.id === 'bg3dOceanHorizon'
                                      ? 'linear-gradient(135deg, #CFFAFE, #BAE6FD)'
                                      : th.id === 'bg3dMarbleAtlas'
                                        ? 'linear-gradient(135deg, #E2E8F0, #CBD5E1)'
                                        : th.id === 'bg3dToyboxStudio'
                                          ? 'linear-gradient(135deg, #FEF3C7, #FCE7F3)'
                                          : 'linear-gradient(135deg, #78350F, #451A03)',
                        }}
                      >
                        <div
                          className="w-full h-full rounded-lg border shadow-md flex items-center justify-center"
                          style={{
                            background: th.id === 'bg3dOrbitalSpace' ? '#0B1324' : '#FFFFFF',
                            borderColor:
                              th.id === 'bg3dOrbitalSpace'
                                ? 'rgba(56,189,248,0.6)'
                                : 'rgba(148,163,184,0.45)',
                          }}
                        >
                          <span
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                              th.id === 'bg3dOrbitalSpace'
                                ? 'bg-sky-500/20 text-sky-300'
                                : 'bg-slate-900/5 text-slate-600'
                            }`}
                          >
                            3D · {isAr ? 'مساحة حرة' : 'Wide'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-[11px] font-bold">
                        {isAr ? 'سادة' : 'Clean'}
                      </div>
                    )}

                    {active && (
                      <span className="absolute top-1.5 end-1.5 w-5 h-5 rounded-full bg-sky-600 text-white flex items-center justify-center shadow-sm">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="p-2">
                    <div className="text-[11px] font-extrabold truncate text-slate-800 dark:text-slate-100">
                      {th.label}
                    </div>
                    <div className="text-[10px] font-medium truncate text-slate-500 dark:text-slate-400">
                      {th.subjectHint}{th.is8k ? ' · 8K' : ''}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Board Borders & Frames (سور وإطارات السبورة التفاعلية) */}
        {onChangeBoardFrame && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                <Frame className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  {isAr ? 'سور وإطارات السبورة التفاعلية' : 'Interactive Board Frames & Borders'}
                </span>
              </div>
              {boardFrame !== 'none' && (
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  {isAr ? '✨ اضغط على زوايا الإطار للتفاعل!' : '✨ Tap frame corners on board!'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {(
                [
                  { id: 'none', emoji: '⬜', ar: 'بدون إطار', en: 'No Frame', grad: 'linear-gradient(135deg, #CBD5E1, #94A3B8)' },
                  { id: 'classicWood', emoji: '🪵', ar: 'إطار خشبي', en: 'Oak Wood', grad: 'linear-gradient(135deg, #78350F, #D97706)' },
                  { id: 'crayonRainbow', emoji: '🌈', ar: 'سور قوس قزح', en: 'Rainbow', grad: 'linear-gradient(90deg, #F43F5E, #F59E0B, #10B981, #0EA5E9)' },
                  { id: 'neonTech', emoji: '⚡', ar: 'إطار النيون', en: 'Cyber Neon', grad: 'linear-gradient(135deg, #0F172A, #06B6D4, #7C3AED)' },
                  { id: 'islamicGold', emoji: '🏮', ar: 'زخرفة ذهبية', en: 'Arabesque', grad: 'linear-gradient(135deg, #064E3B, #D97706)' },
                  { id: 'natureVines', emoji: '🌿', ar: 'سور الطبيعة', en: 'Vines', grad: 'linear-gradient(135deg, #14532D, #22C55E)' },
                  { id: 'spaceStation', emoji: '🚀', ar: 'محطة الفضاء', en: 'Space', grad: 'linear-gradient(135deg, #1E1B4B, #38BDF8)' },
                  { id: 'chalkTray', emoji: '📝', ar: 'رف الطباشير', en: 'Chalk Tray', grad: 'linear-gradient(135deg, #44403C, #A8A29E)' },
                  { id: 'curtainTheater', emoji: '🎭', ar: 'مسرح الأبطال', en: 'Theater', grad: 'linear-gradient(135deg, #881337, #F43F5E)' },
                ] as Array<{ id: BoardFrameId; emoji: string; ar: string; en: string; grad: string }>
              ).map((fr) => {
                const active = boardFrame === fr.id;
                return (
                  <button
                    key={fr.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onChangeBoardFrame(fr.id);
                    }}
                    className={`p-2 rounded-2xl border text-center transition-all hover:-translate-y-0.5 ${
                      active
                        ? 'ring-2 ring-indigo-500 border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400'
                    }`}
                  >
                    <div
                      className="h-5 w-full rounded-lg mb-1.5 flex items-center justify-center text-xs shadow-inner"
                      style={{ background: fr.grad }}
                    >
                      <span>{fr.emoji}</span>
                    </div>
                    <div className="text-[10px] font-extrabold truncate text-slate-800 dark:text-slate-100">
                      {isAr ? fr.ar : fr.en}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(popoverNode, document.body) : popoverNode;
};
