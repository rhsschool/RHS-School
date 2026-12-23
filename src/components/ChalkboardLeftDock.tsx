import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Feather,
  GripHorizontal,
  Hand,
  Highlighter,
  Magnet,
  MousePointer2,
  Paintbrush,
  PenTool,
  Shapes,
  SlidersHorizontal,
  StickyNote,
  Type,
  Wand2,
} from 'lucide-react';
import { ToolType } from '../types/whiteboard';
import { ThemeModePalette } from '../data/interactiveThemes';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';

export type LeftDockPenId = 'normal' | 'calligraphy' | 'highlighter' | 'fine' | 'marker';

export type DrawerSkinId =
  | 'auto'
  | 'classicWood'
  | 'lightOak'
  | 'playfulKids'
  | 'glass'
  | 'sleekDark'
  | 'pastel';

export interface DrawerSkinDef {
  id: DrawerSkinId;
  ar: string;
  en: string;
  swatch: string;
}

export const DRAWER_SKINS: readonly DrawerSkinDef[] = [
  { id: 'auto', ar: 'تلقائي (يطابق السبورة)', en: 'Auto (Match Board)', swatch: 'linear-gradient(135deg,#0EA5E9,#10B981,#6366F1)' },
  { id: 'classicWood', ar: 'خشبي كلاسيكي', en: 'Classic Wood', swatch: 'linear-gradient(135deg,#8A5328,#5C3114)' },
  { id: 'lightOak', ar: 'خشب فاتح / بلوط', en: 'Light Oak', swatch: 'linear-gradient(135deg,#E7C89E,#B7834C)' },
  { id: 'playfulKids', ar: 'ملون / مرح للأطفال', en: 'Playful Kids', swatch: 'linear-gradient(135deg,#38BDF8,#FBBF24,#FB7185)' },
  { id: 'glass', ar: 'زجاجي شفاف', en: 'Frosted Glass', swatch: 'linear-gradient(135deg,rgba(255,255,255,0.9),rgba(186,230,253,0.65))' },
  { id: 'sleekDark', ar: 'داكن أنيق', en: 'Sleek Dark', swatch: 'linear-gradient(135deg,#1E293B,#020617)' },
  { id: 'pastel', ar: 'باستيل هادئ', en: 'Soft Pastel', swatch: 'linear-gradient(135deg,#FCE7F3,#E0E7FF,#DCFCE7)' },
] as const;

export const DRAWER_SKIN_LS_KEY = 'rhs_drawer_skin_v1';
const LS_COLLAPSED_KEY = 'rhs_left_dock_collapsed_v1';
const LS_POS_KEY = 'rhs_drawer_pos_v1';

export function loadDrawerSkin(): DrawerSkinId {
  try {
    const raw = window.localStorage.getItem(DRAWER_SKIN_LS_KEY);
    if (DRAWER_SKINS.some((s) => s.id === raw)) return raw as DrawerSkinId;
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export function saveDrawerSkin(skin: DrawerSkinId): void {
  try {
    window.localStorage.setItem(DRAWER_SKIN_LS_KEY, skin);
  } catch {
    // ignore storage errors
  }
}

interface SavedDrawerPos {
  x: number;
  y: number;
}

function loadDrawerPos(): SavedDrawerPos | null {
  try {
    const raw = window.localStorage.getItem(LS_POS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedDrawerPos>;
    if (typeof parsed.x === 'number' && Number.isFinite(parsed.x) && typeof parsed.y === 'number' && Number.isFinite(parsed.y)) {
      return { x: parsed.x, y: parsed.y };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveDrawerPos(pos: SavedDrawerPos | null): void {
  try {
    if (!pos) window.localStorage.removeItem(LS_POS_KEY);
    else window.localStorage.setItem(LS_POS_KEY, JSON.stringify(pos));
  } catch {
    // ignore storage errors
  }
}

/** Checks perceived brightness of a hex color to guarantee crisp icon & border contrast. */
function isHexDark(hex: string): boolean {
  const clean = (hex || '').replace('#', '').trim();
  if (clean.length !== 3 && clean.length !== 6) return false;
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return false;
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

export interface ResolvedDrawerTheme {
  shellBg: string;
  shellBorder: string;
  shellShadow: string;
  textColor: string;
  mutedTextColor: string;
  dividerColor: string;
  btnBgHover: string;
  btnActiveBg: string;
  btnActiveText: string;
  trayBg: string;
  trayBorder: string;
  trayLipBg: string;
  penRingIdle: string;
  penActiveGlow: string;
  handleBg: string;
  backdropBlur: boolean;
  isDarkShell: boolean;
}

export function resolveDrawerSkinStyle(
  skin: DrawerSkinId,
  palette: ThemeModePalette,
  boardBgColor: string,
  darkMode: boolean
): ResolvedDrawerTheme {
  const boardIsDark = isHexDark(boardBgColor) || palette.isDarkSurface || darkMode;

  switch (skin) {
    case 'classicWood':
      return {
        shellBg: 'linear-gradient(180deg, rgba(72,38,16,0.96) 0%, rgba(108,60,25,0.94) 52%, rgba(56,29,12,0.97) 100%)',
        shellBorder: 'rgba(251,191,36,0.45)',
        shellShadow: '0 14px 34px rgba(15,23,42,0.46), inset 0 1px 0 rgba(254,243,199,0.22)',
        textColor: '#FEF3C7',
        mutedTextColor: 'rgba(253,230,138,0.78)',
        dividerColor: 'rgba(253,230,138,0.25)',
        btnBgHover: 'rgba(255,255,255,0.14)',
        btnActiveBg: '#F59E0B',
        btnActiveText: '#1C1917',
        trayBg: 'linear-gradient(135deg, #8A5328 0%, #5F3516 55%, #3E210C 100%)',
        trayBorder: 'rgba(251,191,36,0.35)',
        trayLipBg: 'linear-gradient(180deg, #B5753C 0%, #6D3D19 100%)',
        penRingIdle: 'rgba(255,255,255,0.34)',
        penActiveGlow: 'rgba(253,224,71,0.65)',
        handleBg: 'rgba(0,0,0,0.22)',
        backdropBlur: false,
        isDarkShell: true,
      };
    case 'lightOak':
      return {
        shellBg: 'linear-gradient(180deg, rgba(242,222,190,0.96) 0%, rgba(224,191,142,0.95) 55%, rgba(201,158,104,0.96) 100%)',
        shellBorder: 'rgba(120,53,15,0.35)',
        shellShadow: '0 12px 28px rgba(69,26,3,0.24), inset 0 1px 0 rgba(255,255,255,0.65)',
        textColor: '#451A03',
        mutedTextColor: 'rgba(120,53,15,0.75)',
        dividerColor: 'rgba(120,53,15,0.2)',
        btnBgHover: 'rgba(120,53,15,0.11)',
        btnActiveBg: '#92400E',
        btnActiveText: '#FEF3C7',
        trayBg: 'linear-gradient(135deg, #CFA46F 0%, #B1824B 60%, #8C5E2D 100%)',
        trayBorder: 'rgba(120,53,15,0.32)',
        trayLipBg: 'linear-gradient(180deg, #DFBE90 0%, #A9773E 100%)',
        penRingIdle: 'rgba(69,26,3,0.28)',
        penActiveGlow: 'rgba(180,83,9,0.55)',
        handleBg: 'rgba(120,53,15,0.1)',
        backdropBlur: false,
        isDarkShell: false,
      };
    case 'playfulKids':
      return {
        shellBg: 'linear-gradient(180deg, rgba(224,242,254,0.96) 0%, rgba(254,249,195,0.95) 50%, rgba(252,231,243,0.96) 100%)',
        shellBorder: 'rgba(14,165,233,0.52)',
        shellShadow: '0 12px 30px rgba(14,165,233,0.24), inset 0 1px 0 rgba(255,255,255,0.85)',
        textColor: '#0F172A',
        mutedTextColor: '#475569',
        dividerColor: 'rgba(14,165,233,0.22)',
        btnBgHover: 'rgba(14,165,233,0.14)',
        btnActiveBg: '#0284C7',
        btnActiveText: '#FFFFFF',
        trayBg: 'linear-gradient(135deg, #38BDF8 0%, #818CF8 55%, #F472B6 100%)',
        trayBorder: 'rgba(255,255,255,0.72)',
        trayLipBg: 'linear-gradient(180deg, #FDE047 0%, #F59E0B 100%)',
        penRingIdle: 'rgba(15,23,42,0.25)',
        penActiveGlow: 'rgba(14,165,233,0.55)',
        handleBg: 'rgba(14,165,233,0.12)',
        backdropBlur: true,
        isDarkShell: false,
      };
    case 'glass':
      return {
        shellBg: boardIsDark ? 'rgba(15,23,42,0.58)' : 'rgba(255,255,255,0.68)',
        shellBorder: boardIsDark ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.85)',
        shellShadow: '0 14px 36px rgba(15,23,42,0.24), inset 0 1px 0 rgba(255,255,255,0.5)',
        textColor: boardIsDark ? '#F8FAFC' : '#0F172A',
        mutedTextColor: boardIsDark ? 'rgba(226,232,240,0.78)' : '#475569',
        dividerColor: boardIsDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)',
        btnBgHover: boardIsDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.08)',
        btnActiveBg: palette.accent,
        btnActiveText: palette.accentForeground,
        trayBg: boardIsDark ? 'rgba(30,41,59,0.68)' : 'rgba(15,23,42,0.14)',
        trayBorder: boardIsDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.16)',
        trayLipBg: boardIsDark ? 'rgba(148,163,184,0.35)' : 'rgba(100,116,139,0.25)',
        penRingIdle: boardIsDark ? 'rgba(255,255,255,0.38)' : 'rgba(15,23,42,0.25)',
        penActiveGlow: palette.accent,
        handleBg: boardIsDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
        backdropBlur: true,
        isDarkShell: boardIsDark,
      };
    case 'sleekDark':
      return {
        shellBg: 'linear-gradient(180deg, rgba(15,23,42,0.96) 0%, rgba(30,41,59,0.95) 55%, rgba(2,6,23,0.97) 100%)',
        shellBorder: 'rgba(251,191,36,0.36)',
        shellShadow: '0 16px 38px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.1)',
        textColor: '#F8FAFC',
        mutedTextColor: '#94A3B8',
        dividerColor: 'rgba(148,163,184,0.24)',
        btnBgHover: 'rgba(255,255,255,0.11)',
        btnActiveBg: '#F59E0B',
        btnActiveText: '#0F172A',
        trayBg: 'linear-gradient(135deg, #334155 0%, #1E293B 60%, #0F172A 100%)',
        trayBorder: 'rgba(251,191,36,0.28)',
        trayLipBg: 'linear-gradient(180deg, #475569 0%, #1E293B 100%)',
        penRingIdle: 'rgba(255,255,255,0.34)',
        penActiveGlow: 'rgba(251,191,36,0.65)',
        handleBg: 'rgba(255,255,255,0.07)',
        backdropBlur: true,
        isDarkShell: true,
      };
    case 'pastel':
      return {
        shellBg: 'linear-gradient(180deg, rgba(253,242,248,0.96) 0%, rgba(238,242,255,0.95) 52%, rgba(240,253,244,0.96) 100%)',
        shellBorder: 'rgba(167,139,250,0.45)',
        shellShadow: '0 12px 28px rgba(139,92,246,0.18), inset 0 1px 0 rgba(255,255,255,0.9)',
        textColor: '#312E81',
        mutedTextColor: '#6B7280',
        dividerColor: 'rgba(139,92,246,0.18)',
        btnBgHover: 'rgba(139,92,246,0.12)',
        btnActiveBg: '#7C3AED',
        btnActiveText: '#FFFFFF',
        trayBg: 'linear-gradient(135deg, #DDD6FE 0%, #FBCFE8 55%, #BBF7D0 100%)',
        trayBorder: 'rgba(139,92,246,0.3)',
        trayLipBg: 'linear-gradient(180deg, #C4B5FD 0%, #A78BFA 100%)',
        penRingIdle: 'rgba(49,46,129,0.22)',
        penActiveGlow: 'rgba(124,58,237,0.48)',
        handleBg: 'rgba(139,92,246,0.09)',
        backdropBlur: true,
        isDarkShell: false,
      };
    case 'auto':
    default: {
      // Automatically syncs with the active board theme & background contrast!
      const isDark = palette.isDarkSurface || isHexDark(palette.surfaceSolid);
      return {
        shellBg: palette.surfaceBg,
        shellBorder: palette.borderColor,
        shellShadow: `0 14px 36px -10px ${palette.frameGlow !== 'transparent' ? palette.frameGlow : isDark ? 'rgba(0,0,0,0.5)' : 'rgba(15,23,42,0.24)'}`,
        textColor: palette.textPrimary,
        mutedTextColor: palette.textMuted,
        dividerColor: palette.borderColor,
        btnBgHover: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
        btnActiveBg: palette.accent,
        btnActiveText: palette.accentForeground,
        // Tinted recessed tray guarantees bright chalk sticks never wash out on white OR dark themes
        trayBg: isDark
          ? 'linear-gradient(135deg, rgba(15,23,42,0.72) 0%, rgba(30,41,59,0.72) 100%)'
          : 'linear-gradient(135deg, rgba(30,41,59,0.78) 0%, rgba(51,65,85,0.72) 100%)',
        trayBorder: palette.borderColor,
        trayLipBg: palette.accentSoft,
        penRingIdle: isDark ? 'rgba(255,255,255,0.36)' : 'rgba(15,23,42,0.3)',
        penActiveGlow: palette.accent,
        handleBg: palette.surfaceSubtle,
        backdropBlur: true,
        isDarkShell: isDark,
      };
    }
  }
}

interface LeftDockPenSpec {
  id: LeftDockPenId;
  tool: 'pen' | 'calligraphy' | 'highlighter' | 'brush';
  strokeSize: number;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
}

export const LEFT_DOCK_PENS: readonly LeftDockPenSpec[] = [
  {
    id: 'normal',
    tool: 'pen',
    strokeSize: 4,
    labelAr: 'خط عادي',
    labelEn: 'Normal Pen',
    descAr: 'كتابة يومية متوازنة (دون تغيير اللون)',
    descEn: 'Balanced writing (keeps current color)',
  },
  {
    id: 'calligraphy',
    tool: 'calligraphy',
    strokeSize: 6,
    labelAr: 'قلم كاليجرافي',
    labelEn: 'Calligraphy Pen',
    descAr: 'سنّ عريض مائل للخط العربي والزخرفة',
    descEn: 'Angled chisel nib for expressive lettering',
  },
  {
    id: 'highlighter',
    tool: 'highlighter',
    strokeSize: 18,
    labelAr: 'قلم تحديد',
    labelEn: 'Highlighter',
    descAr: 'تظليل شفاف للعناوين والكلمات المهمة',
    descEn: 'Translucent marker for key highlights',
  },
  {
    id: 'fine',
    tool: 'pen',
    strokeSize: 2,
    labelAr: 'حبر ناعم',
    labelEn: 'Fine Ink',
    descAr: 'سنّ دقيق للتفاصيل والشرح الصغير',
    descEn: 'Ultra-fine tip for crisp details',
  },
  {
    id: 'marker',
    tool: 'brush',
    strokeSize: 11,
    labelAr: 'خط سميك',
    labelEn: 'Thick Marker',
    descAr: 'خط عريض واضح من بعيد',
    descEn: 'Bold stroke for high visibility',
  },
] as const;

export const MINI_CHALK_STICKS = [
  { id: 'coral', color: '#F87171', ar: 'طباشير أحمر مرجاني', en: 'Coral Red Chalk' },
  { id: 'pink', color: '#F472B6', ar: 'طباشير وردي', en: 'Pink Chalk' },
  { id: 'blue', color: '#38BDF8', ar: 'طباشير أزرق سماوي', en: 'Sky Blue Chalk' },
  { id: 'purple', color: '#C084FC', ar: 'طباشير بنفسجي', en: 'Purple Chalk' },
  { id: 'green', color: '#4ADE80', ar: 'طباشير أخضر', en: 'Green Chalk' },
  { id: 'yellow', color: '#FDE047', ar: 'طباشير أصفر', en: 'Yellow Chalk' },
] as const;

export function resolveActiveLeftPenId(tool: ToolType, strokeSize: number): LeftDockPenId | null {
  if (tool === 'calligraphy') return 'calligraphy';
  if (tool === 'highlighter') return 'highlighter';
  if (tool === 'brush') return 'marker';
  if (tool === 'pen') {
    return strokeSize <= 2.5 ? 'fine' : 'normal';
  }
  return null;
}

interface ChalkboardLeftDockProps {
  activeTool: ToolType;
  strokeSize: number;
  currentColor: string;
  lastChalkColor?: string;
  boardBgColor: string;
  darkMode: boolean;
  themePalette: ThemeModePalette;
  drawerSkin: DrawerSkinId;
  language: Language;
  zIndex?: number;
  disabled?: boolean;
  gridSnapEnabled: boolean;
  hasSelection: boolean;
  pensBtnRef: React.RefObject<HTMLButtonElement | null>;
  erasersBtnRef: React.RefObject<HTMLButtonElement | null>;
  shapesBtnRef: React.RefObject<HTMLButtonElement | null>;
  propsBtnRef: React.RefObject<HTMLButtonElement | null>;
  onSelectTool: (tool: ToolType) => void;
  onSelectPen: (tool: 'pen' | 'calligraphy' | 'highlighter' | 'brush', strokeSize: number) => void;
  onActivateChalkMode: (colorHex?: string) => void;
  onActivateSpongeEraser: () => void;
  onTogglePensMenu: () => void;
  onToggleErasersMenu: () => void;
  onToggleShapesMenu: () => void;
  onTogglePropsMenu: () => void;
  onInsertStickyNote: () => void;
  onToggleGridSnap: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onSelectQuickColor: (hex: string) => void;
  onBringToFrontZ?: () => void;
}

/** Slim horizontal pen silhouette — neutral barrel representing TOOL/LINE TYPE only (ink dot reflects selected color). */
const SlimPenSvg: React.FC<{ id: LeftDockPenId; inkColor: string; ringStroke: string }> = ({
  id,
  inkColor,
  ringStroke,
}) => {
  const safeInk = inkColor === '#0F172A' || inkColor === '#000000' ? '#334155' : inkColor;

  if (id === 'calligraphy') {
    return (
      <svg viewBox="0 0 64 16" className="w-full h-full overflow-visible" aria-hidden="true">
        <rect x="0" y="3" width="38" height="10" rx="2" fill="#4B2E1E" stroke={ringStroke} strokeWidth="1" />
        <rect x="2" y="4.5" width="30" height="2.2" rx="1" fill="#8D5B3E" opacity="0.55" />
        <rect x="37" y="2.6" width="5" height="10.8" rx="1" fill="#D4A04A" />
        <path d="M 42 4 L 53 4.8 L 62 2.5 L 59.5 13 L 52 11.4 L 42 12 Z" fill="#C9A25B" stroke="#6B4A1B" strokeWidth="0.7" />
        <line x1="47" y1="8" x2="58" y2="7.5" stroke="#3F2A0D" strokeWidth="0.8" />
        <circle cx="59.8" cy="7.7" r="1.8" fill={safeInk} stroke="#FFFFFF" strokeWidth="0.6" />
      </svg>
    );
  }

  if (id === 'highlighter') {
    return (
      <svg viewBox="0 0 64 16" className="w-full h-full overflow-visible" aria-hidden="true">
        <rect x="0" y="2" width="40" height="12" rx="2.5" fill="#475569" stroke={ringStroke} strokeWidth="1" />
        <rect x="4" y="3.5" width="30" height="3" rx="1.2" fill="#94A3B8" opacity="0.5" />
        <rect x="36" y="2" width="6" height="12" rx="1" fill="#1E293B" />
        <rect x="28" y="2" width="5" height="12" fill={safeInk} opacity="0.82" />
        <path d="M 42 4.2 L 50 4.2 L 60 2 L 62 12.6 L 50 11.8 L 42 11.8 Z" fill={safeInk} fillOpacity="0.85" stroke="#FFFFFF" strokeWidth="0.7" />
      </svg>
    );
  }

  if (id === 'fine') {
    return (
      <svg viewBox="0 0 64 16" className="w-full h-full overflow-visible" aria-hidden="true">
        <rect x="0" y="4.5" width="41" height="7" rx="1.8" fill="#64748B" stroke={ringStroke} strokeWidth="1" />
        <rect x="2" y="5.7" width="35" height="1.5" rx="0.7" fill="#E2E8F0" opacity="0.7" />
        <rect x="40" y="4.8" width="4" height="6.4" rx="0.8" fill="#E2E8F0" />
        <polygon points="44,5.4 53,6.8 53,9.2 44,10.6" fill="#CBD5E1" stroke="#475569" strokeWidth="0.6" />
        <line x1="53" y1="8" x2="62.5" y2="8" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="62" cy="8" r="1.4" fill={safeInk} />
      </svg>
    );
  }

  if (id === 'marker') {
    return (
      <svg viewBox="0 0 64 16" className="w-full h-full overflow-visible" aria-hidden="true">
        <rect x="0" y="2.2" width="41" height="11.6" rx="2.8" fill="#27272A" stroke={ringStroke} strokeWidth="1" />
        <rect x="3" y="3.8" width="31" height="2.4" rx="1" fill="#71717A" opacity="0.55" />
        <rect x="32" y="2.2" width="5" height="11.6" fill={safeInk} />
        <path d="M 41 3.4 L 49 4.2 L 49 11.8 L 41 12.6 Z" fill="#3F3F46" />
        <path d="M 49 4.2 L 59 4.2 C 62 4.2 63 5.8 63 8 C 63 10.2 62 11.8 59 11.8 L 49 11.8 Z" fill={safeInk} stroke="#FFFFFF" strokeWidth="0.6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 16" className="w-full h-full overflow-visible" aria-hidden="true">
      <rect x="0" y="3.5" width="40" height="9" rx="2" fill="#334155" stroke={ringStroke} strokeWidth="1" />
      <rect x="2" y="4.9" width="32" height="1.9" rx="0.9" fill="#94A3B8" opacity="0.6" />
      <line x1="33" y1="3.8" x2="33" y2="12.2" stroke="#0F172A" strokeWidth="1" opacity="0.6" />
      <line x1="36" y1="3.8" x2="36" y2="12.2" stroke="#0F172A" strokeWidth="1" opacity="0.6" />
      <polygon points="40,3.8 56,6.8 56,9.2 40,12.2" fill="#CBD5E1" stroke="#475569" strokeWidth="0.6" />
      <polygon points="56,6.8 62.5,8 56,9.2" fill={safeInk} stroke="#1E293B" strokeWidth="0.5" />
    </svg>
  );
};

interface TipInfo {
  id: string;
  title: string;
  desc?: string;
}

export const ChalkboardLeftDock: React.FC<ChalkboardLeftDockProps> = ({
  activeTool,
  strokeSize,
  currentColor,
  lastChalkColor,
  boardBgColor,
  darkMode,
  themePalette,
  drawerSkin,
  language,
  zIndex = 34,
  disabled = false,
  gridSnapEnabled,
  hasSelection,
  pensBtnRef,
  erasersBtnRef,
  shapesBtnRef,
  propsBtnRef,
  onSelectTool,
  onSelectPen,
  onActivateChalkMode,
  onActivateSpongeEraser,
  onTogglePensMenu,
  onToggleErasersMenu,
  onToggleShapesMenu,
  onTogglePropsMenu,
  onInsertStickyNote,
  onToggleGridSnap,
  onBringForward,
  onSendBackward,
  onSelectQuickColor,
  onBringToFrontZ,
}) => {
  const isAr = language === 'ar';
  const skin = resolveDrawerSkinStyle(drawerSkin, themePalette, boardBgColor, darkMode);

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(LS_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pos, setPos] = useState<SavedDrawerPos | null>(() => loadDrawerPos());
  const [isDragging, setIsDragging] = useState(false);
  const [poppedChalkId, setPoppedChalkId] = useState<string | null>(null);
  // STRICT hover-only tooltip state — NEVER persists after click, pointerup, or drawing!
  const [hoveredTip, setHoveredTipState] = useState<TipInfo | null>(null);
  const hoveredTipRef = useRef<TipInfo | null>(null);

  const setHoveredTip = useCallback((info: TipInfo | null) => {
    hoveredTipRef.current = info;
    setHoveredTipState(info);
  }, []);

  const dockRef = useRef<HTMLDivElement | null>(null);
  const longPressRef = useRef<number | null>(null);
  const popTimerRef = useRef<number | null>(null);

  const clearTip = useCallback(() => {
    if (longPressRef.current !== null) {
      window.clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
    if (hoveredTipRef.current !== null) {
      hoveredTipRef.current = null;
      setHoveredTipState(null);
    }
  }, []);

  // Immediately clear any visible tooltip whenever the user taps/draws anywhere on the board
  useEffect(() => {
    const handleGlobalDown = () => clearTip();
    window.addEventListener('pointerdown', handleGlobalDown, { capture: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGlobalDown, { capture: true });
      if (longPressRef.current !== null) window.clearTimeout(longPressRef.current);
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
    };
  }, [clearTip]);

  // Clamp saved position inside viewport on window resize
  useEffect(() => {
    const onResize = () => {
      setPos((cur) => {
        if (!cur) return null;
        const maxX = Math.max(4, window.innerWidth - 104);
        const maxY = Math.max(56, window.innerHeight - 130);
        return {
          x: Math.max(4, Math.min(maxX, cur.x)),
          y: Math.max(56, Math.min(maxY, cur.y)),
        };
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleCollapsed = () => {
    soundEngine.playClick();
    clearTip();
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(LS_COLLAPSED_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const resetPosition = () => {
    soundEngine.playClick();
    clearTip();
    setPos(null);
    saveDrawerPos(null);
  };

  const handleStartDrag = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    clearTip();
    onBringToFrontZ?.();

    const node = dockRef.current;
    const rect = node?.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const originX = pos?.x ?? (rect ? rect.left : 4);
    const originY = pos?.y ?? (rect ? rect.top : Math.round(window.innerHeight * 0.16));
    const width = Math.max(44, rect?.width ?? 94);
    const height = Math.max(60, rect?.height ?? 320);
    setIsDragging(true);

    let lastPos: SavedDrawerPos = { x: originX, y: originY };
    let dragRaf: number | null = null;
    const applyDragDom = () => {
      dragRaf = null;
      if (dockRef.current) {
        dockRef.current.style.left = `${lastPos.x}px`;
        dockRef.current.style.top = `${lastPos.y}px`;
      }
    };
    const onMove = (ev: PointerEvent) => {
      const maxX = Math.max(4, window.innerWidth - width - 4);
      const maxY = Math.max(54, window.innerHeight - Math.min(height, window.innerHeight - 130) - 72);
      lastPos = {
        x: Math.round(Math.max(4, Math.min(maxX, originX + (ev.clientX - startX)))),
        y: Math.round(Math.max(54, Math.min(maxY, originY + (ev.clientY - startY)))),
      };
      if (dragRaf === null) {
        dragRaf = window.requestAnimationFrame(applyDragDom);
      }
    };
    const onUp = () => {
      if (dragRaf !== null) {
        window.cancelAnimationFrame(dragRaf);
        dragRaf = null;
      }
      setIsDragging(false);
      setPos(lastPos);
      saveDrawerPos(lastPos);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
  };

  // Hover-only binding helpers (plus brief hold for touchscreens, clearing immediately on release/move)
  const tipHandlers = (info: TipInfo) => ({
    onMouseEnter: () => setHoveredTip(info),
    onMouseLeave: () => clearTip(),
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (longPressRef.current !== null) window.clearTimeout(longPressRef.current);
        longPressRef.current = window.setTimeout(() => setHoveredTip(info), 420);
      }
    },
    onPointerUp: () => clearTip(),
    onPointerCancel: () => clearTip(),
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType === 'touch' && longPressRef.current !== null) {
        window.clearTimeout(longPressRef.current);
        longPressRef.current = null;
      }
    },
  });

  const activePenId = resolveActiveLeftPenId(activeTool, strokeSize);
  const isChalkActive = activeTool === 'chalk';
  const isSpongeActive = activeTool === 'objectEraser';
  const isAnyPenMenuTool = ['pen', 'calligraphy', 'brush', 'chalk', 'highlighter', 'spray', 'laser'].includes(activeTool);
  const isAnyEraserTool = activeTool === 'objectEraser' || activeTool === 'pixelEraser';

  // Auto-flip tooltips inward based on current horizontal position of the drawer
  const openTipsLeft =
    typeof window !== 'undefined' && pos !== null && pos.x > window.innerWidth * 0.55;

  const positionStyle: React.CSSProperties = pos
    ? { left: `${pos.x}px`, top: `${pos.y}px`, zIndex }
    : { left: '4px', top: '50%', transform: 'translateY(-50%)', zIndex };

  const quickSwatches = Array.from(
    new Set([themePalette.defaultInkColor, themePalette.accent, '#E11D48', '#059669'])
  ).slice(0, 4);

  if (collapsed) {
    return (
      <div
        ref={dockRef}
        dir="ltr"
        data-left-tool-dock="true"
        style={
          pos
            ? {
                left: `${Math.max(0, Math.min(window.innerWidth - 34, pos.x))}px`,
                top: `${Math.max(58, Math.min(window.innerHeight - 130, pos.y))}px`,
                zIndex,
              }
            : { left: '0px', top: '50%', transform: 'translateY(-50%)', zIndex }
        }
        className="fixed flex flex-col items-center pointer-events-auto select-none"
      >
        <div
          style={{
            background: skin.shellBg,
            borderColor: skin.shellBorder,
            boxShadow: skin.shellShadow,
            color: skin.textColor,
            backdropFilter: skin.backdropBlur ? 'blur(18px)' : undefined,
          }}
          className="flex flex-col items-center gap-1 py-2 px-1 rounded-2xl border-2"
        >
          <div
            onPointerDown={handleStartDrag}
            onDoubleClick={resetPosition}
            className="cursor-grab active:cursor-grabbing p-0.5 rounded-md touch-none opacity-80 hover:opacity-100"
            title={isAr ? 'اسحب لتحريك الدرج' : 'Drag drawer'}
          >
            <GripHorizontal className="w-3.5 h-3.5" />
          </div>
          <button
            type="button"
            onClick={toggleCollapsed}
            className="flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 rounded-xl transition-transform hover:scale-105 cursor-pointer"
            style={{ backgroundColor: skin.handleBg }}
            aria-label={isAr ? 'فتح درج الأدوات' : 'Open Tool Drawer'}
            {...tipHandlers({ id: 'expand', title: isAr ? 'فتح درج الأدوات' : 'Open Drawer' })}
          >
            {openTipsLeft ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            <span className="w-1.5 h-5 rounded-full opacity-75" style={{ backgroundColor: skin.btnActiveBg }} />
          </button>
        </div>

        {hoveredTip && (
          <div
            role="tooltip"
            dir={isAr ? 'rtl' : 'ltr'}
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl bg-slate-900/95 text-white border border-amber-300/40 shadow-xl px-2.5 py-1 text-[10.5px] font-extrabold ${
              openTipsLeft ? 'right-full mr-2' : 'left-full ml-2'
            }`}
          >
            {hoveredTip.title}
          </div>
        )}
      </div>
    );
  }

  const renderGridBtn = (
    id: string,
    icon: React.ReactNode,
    active: boolean,
    label: string,
    desc: string,
    onClick: () => void,
    options?: {
      refEl?: React.RefObject<HTMLButtonElement | null>;
      extraDisabled?: boolean;
      customBg?: string;
    }
  ) => (
    <button
      key={id}
      ref={options?.refEl}
      type="button"
      disabled={disabled || options?.extraDisabled}
      onClick={() => {
        clearTip();
        onClick();
      }}
      aria-label={label}
      aria-pressed={active}
      style={{
        backgroundColor: active ? skin.btnActiveBg : options?.customBg ?? 'transparent',
        color: active ? skin.btnActiveText : skin.textColor,
      }}
      className={`w-8 h-7 sm:w-9 sm:h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed active:scale-95 ${
        active ? 'shadow-sm ring-1 ring-white/40' : ''
      }`}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.backgroundColor = skin.btnBgHover;
        setHoveredTip({ id, title: label, desc });
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.backgroundColor = options?.customBg ?? 'transparent';
        clearTip();
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') {
          if (longPressRef.current !== null) window.clearTimeout(longPressRef.current);
          longPressRef.current = window.setTimeout(() => setHoveredTip({ id, title: label, desc }), 420);
        }
      }}
      onPointerUp={() => clearTip()}
      onPointerCancel={() => clearTip()}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch' && longPressRef.current !== null) {
          window.clearTimeout(longPressRef.current);
          longPressRef.current = null;
        }
      }}
    >
      {icon}
    </button>
  );

  return (
    <div
      ref={dockRef}
      dir="ltr"
      data-left-tool-dock="true"
      data-drawer-skin={drawerSkin}
      style={positionStyle}
      className={`fixed pointer-events-none select-none ${isDragging ? 'scale-[1.01]' : ''}`}
    >
      <div
        style={{
          background: skin.shellBg,
          borderColor: skin.shellBorder,
          boxShadow: skin.shellShadow,
          color: skin.textColor,
          backdropFilter: skin.backdropBlur ? 'blur(18px)' : undefined,
        }}
        className="pointer-events-auto relative flex flex-col items-center gap-1.5 p-1.5 rounded-2xl border-2 w-[82px] sm:w-[92px] max-h-[calc(100dvh-8.5rem)] overflow-y-auto no-scrollbar transition-colors duration-300"
      >
        {/* DRAG HANDLE + COLLAPSE (< / >) */}
        <div
          className="w-full flex items-center justify-between gap-1 px-1 py-0.5 rounded-xl shrink-0"
          style={{ backgroundColor: skin.handleBg }}
        >
          <div
            onPointerDown={handleStartDrag}
            onDoubleClick={resetPosition}
            onMouseEnter={() =>
              setHoveredTip({
                id: 'drag',
                title: isAr ? 'اسحب لنقل الدرج' : 'Drag Drawer',
                desc: isAr ? 'نقر مزدوج لإرجاعه لمكانه' : 'Double-click to reset',
              })
            }
            onMouseLeave={clearTip}
            className="flex-1 flex items-center justify-center py-0.5 cursor-grab active:cursor-grabbing touch-none opacity-85 hover:opacity-100"
          >
            <GripHorizontal className="w-4 h-3.5" style={{ color: skin.mutedTextColor }} />
          </div>
          <button
            type="button"
            onClick={toggleCollapsed}
            className="p-0.5 rounded-lg hover:bg-black/15 cursor-pointer shrink-0 transition-transform active:scale-90"
            aria-label={isAr ? 'طي الدرج الجانبي' : 'Collapse Drawer'}
            {...tipHandlers({
              id: 'collapse',
              title: isAr ? 'طي الدرج الجانبي' : 'Collapse Drawer',
            })}
          >
            {openTipsLeft ? (
              <ChevronRight className="w-3.5 h-3.5" style={{ color: skin.textColor }} />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" style={{ color: skin.textColor }} />
            )}
          </button>
        </div>

        {/* 1. FIVE SLIM MINIATURE PENS (Tool/Line type ONLY — never overrides ink color) */}
        <div className="w-full flex flex-col items-center gap-1 py-0.5 shrink-0">
          {LEFT_DOCK_PENS.map((pen) => {
            const isActive = activePenId === pen.id;
            const label = isAr ? `${pen.labelAr} • ${pen.labelEn}` : pen.labelEn;
            const desc = isAr ? pen.descAr : pen.descEn;
            return (
              <button
                key={pen.id}
                type="button"
                disabled={disabled}
                onClick={() => {
                  soundEngine.playClick();
                  clearTip();
                  onSelectPen(pen.tool, pen.strokeSize);
                }}
                aria-label={label}
                aria-pressed={isActive}
                style={{
                  filter: isActive ? `drop-shadow(0 2px 6px ${skin.penActiveGlow})` : 'drop-shadow(0 1px 2px rgba(0,0,0,0.35))',
                }}
                className={`relative w-[60px] h-[16px] sm:w-[68px] sm:h-[17px] flex items-center transition-transform duration-150 cursor-pointer disabled:opacity-45 focus:outline-none ${
                  isActive ? 'translate-x-1 scale-[1.07]' : 'hover:translate-x-0.5'
                }`}
                {...tipHandlers({ id: `pen-${pen.id}`, title: label, desc })}
              >
                <SlimPenSvg
                  id={pen.id}
                  inkColor={currentColor}
                  ringStroke={isActive ? '#FDE68A' : skin.penRingIdle}
                />
                {isActive && (
                  <span
                    className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-2.5 rounded-r-full"
                    style={{ backgroundColor: skin.btnActiveBg }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 2. MINIATURE CHALK HOLDER (6 direct-select colored chalk sticks with active highlight & memory) */}
        <div
          className={`w-full rounded-xl p-1 border transition-all shrink-0 ${
            isChalkActive ? 'ring-2 ring-amber-300/80' : ''
          }`}
          style={{
            background: skin.trayBg,
            borderColor: isChalkActive ? '#FCD34D' : skin.trayBorder,
          }}
        >
          <div className="grid grid-cols-3 gap-1 place-items-center">
            {MINI_CHALK_STICKS.map((chalk) => {
              const popped = poppedChalkId === chalk.id;
              const isSelectedChalk = isChalkActive && currentColor.toLowerCase() === chalk.color.toLowerCase();
              const isRememberedChalk =
                !isSelectedChalk &&
                Boolean(lastChalkColor) &&
                lastChalkColor!.toLowerCase() === chalk.color.toLowerCase();
              return (
                <button
                  key={chalk.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    soundEngine.playClick();
                    clearTip();
                    setPoppedChalkId(chalk.id);
                    if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
                    popTimerRef.current = window.setTimeout(() => setPoppedChalkId(null), 380);
                    onActivateChalkMode(chalk.color);
                  }}
                  aria-label={isAr ? chalk.ar : chalk.en}
                  aria-pressed={isSelectedChalk}
                  data-chalk-color={chalk.color}
                  className={`relative h-4.5 w-3.5 sm:h-5 sm:w-4 rounded-[3px] border transition-all duration-150 cursor-pointer disabled:opacity-45 ${
                    isSelectedChalk
                      ? 'border-white ring-2 ring-amber-200 -translate-y-1 scale-115 shadow-[0_0_10px_rgba(255,255,255,0.8)] z-10'
                      : popped
                      ? 'border-black/25 -translate-y-1 scale-115 shadow-[inset_1px_0_2px_rgba(255,255,255,0.65),0_2px_3px_rgba(0,0,0,0.4)]'
                      : isRememberedChalk
                      ? 'border-white/80 ring-1 ring-white/65 hover:-translate-y-0.5 hover:scale-105 shadow-[inset_1px_0_2px_rgba(255,255,255,0.65),0_2px_3px_rgba(0,0,0,0.4)]'
                      : 'border-black/25 shadow-[inset_1px_0_2px_rgba(255,255,255,0.65),0_2px_3px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 hover:scale-105'
                  }`}
                  style={{
                    background: `linear-gradient(90deg, ${chalk.color} 0%, ${chalk.color} 72%, rgba(0,0,0,0.14) 100%)`,
                  }}
                  {...tipHandlers({
                    id: `chalk-${chalk.id}`,
                    title: isAr ? chalk.ar : chalk.en,
                    desc: isAr ? 'اختيار اللون مباشرة وتفعيل الطباشير' : 'Selects color & activates chalk immediately',
                  })}
                >
                  <span className="absolute top-0 inset-x-0 h-1 rounded-t-[2px] bg-white/60 pointer-events-none" />
                  {isSelectedChalk && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_3px_rgba(0,0,0,0.6)] pointer-events-none" />
                  )}
                  {isRememberedChalk && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/80 pointer-events-none" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-1 h-1 w-full rounded-sm" style={{ background: skin.trayLipBg }} />
        </div>

        {/* 3. SMART YELLOW SPONGE ERASER (direct drag-and-erase touching strokes, shapes, text & stickers) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            soundEngine.playClick();
            clearTip();
            onActivateSpongeEraser();
          }}
          aria-label={isAr ? 'الممحاة الصفراء الذكية' : 'Smart Yellow Sponge Eraser'}
          aria-pressed={isSpongeActive}
          className={`w-[54px] h-[28px] sm:w-[60px] sm:h-[30px] rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-45 shrink-0 ${
            isSpongeActive
              ? 'scale-110 ring-2 ring-amber-300 shadow-[0_0_12px_rgba(253,224,71,0.75)]'
              : 'hover:scale-105 drop-shadow-[0_3px_5px_rgba(15,23,42,0.42)]'
          }`}
          {...tipHandlers({
            id: 'sponge',
            title: isAr ? 'الممحاة الصفراء الذكية • Smart Eraser' : 'Smart Yellow Sponge Eraser',
            desc: isAr ? 'تمسح الخطوط والأشكال والنصوص والملصقات عند ملامستها (مع التراجع)' : 'Erases lines, shapes, text & stickers on contact (Undo supported)',
          })}
        >
          <svg viewBox="0 0 60 40" className="w-full h-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="drawerSpongeBody" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="48%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#CA8A04" />
              </linearGradient>
              <linearGradient id="drawerSpongeTop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
            </defs>
            <rect x="3" y="25" width="54" height="11" rx="4.5" fill="#78350F" opacity="0.55" />
            <rect x="2" y="7" width="56" height="27" rx="7.5" fill="url(#drawerSpongeBody)" stroke="#A16207" strokeWidth="1.5" />
            <rect x="4" y="8.5" width="52" height="10" rx="5" fill="url(#drawerSpongeTop)" opacity="0.92" />
            <g fill="#B45309" opacity="0.45">
              <ellipse cx="13" cy="18" rx="2.4" ry="1.8" />
              <ellipse cx="26" cy="14.5" rx="1.9" ry="1.4" />
              <ellipse cx="42" cy="17.5" rx="2.6" ry="1.9" />
              <ellipse cx="19" cy="25.5" rx="2.1" ry="1.6" />
              <ellipse cx="34" cy="24" rx="2.5" ry="1.7" />
              <ellipse cx="49" cy="26.5" rx="1.8" ry="1.3" />
            </g>
            <rect x="7" y="30.5" width="46" height="2.4" rx="1.2" fill="#FFFFFF" opacity="0.65" />
          </svg>
        </button>

        {/* DIVIDER */}
        <div className="w-full h-px shrink-0" style={{ backgroundColor: skin.dividerColor }} />

        {/* 4. ALL MERGED RIGHT-SIDE TOOLS (2 compact columns — zero right toolbar needed!) */}
        <div className="w-full grid grid-cols-2 gap-1 place-items-center shrink-0">
          {renderGridBtn(
            'select',
            <MousePointer2 className="w-3.5 h-3.5" />,
            activeTool === 'select',
            isAr ? 'التحديد / السهم (V)' : 'Select (V)',
            isAr ? 'اختيار وتحريك العناصر' : 'Select & move items',
            () => onSelectTool('select')
          )}
          {renderGridBtn(
            'hand',
            <Hand className="w-3.5 h-3.5" />,
            activeTool === 'hand',
            isAr ? 'اليد / التحريك (H)' : 'Hand / Pan (H)',
            isAr ? 'تحريك مساحة السبورة' : 'Pan around the board',
            () => onSelectTool('hand')
          )}
          {renderGridBtn(
            'pensMenu',
            activeTool === 'calligraphy' ? (
              <Feather className="w-3.5 h-3.5" />
            ) : activeTool === 'brush' ? (
              <Paintbrush className="w-3.5 h-3.5" />
            ) : activeTool === 'highlighter' ? (
              <Highlighter className="w-3.5 h-3.5" />
            ) : activeTool === 'laser' ? (
              <Wand2 className="w-3.5 h-3.5" />
            ) : (
              <PenTool className="w-3.5 h-3.5" />
            ),
            isAnyPenMenuTool,
            isAr ? 'أنواع الأقلام والفرشاة' : 'Brushes & Pen Types',
            isAr ? 'قلم، ريشة، سبراي، ليزر...' : 'Pen, brush, spray, laser...',
            onTogglePensMenu,
            { refEl: pensBtnRef }
          )}
          {renderGridBtn(
            'shapes',
            <Shapes className="w-3.5 h-3.5" />,
            activeTool === 'shape',
            isAr ? 'الأشكال الهندسية' : 'Shapes',
            isAr ? 'رسم أشكال 2D و 3D' : 'Draw 2D & 3D shapes',
            onToggleShapesMenu,
            { refEl: shapesBtnRef }
          )}
          {renderGridBtn(
            'text',
            <Type className="w-3.5 h-3.5" />,
            activeTool === 'text',
            isAr ? 'النص (T)' : 'Text (T)',
            isAr ? 'إضافة نص قابل للتحرير' : 'Add editable text',
            () => onSelectTool('text')
          )}
          {renderGridBtn(
            'sticky',
            <StickyNote className="w-3.5 h-3.5" />,
            false,
            isAr ? 'ملاحظة / بطاقة' : 'Sticky Note',
            isAr ? 'إدراج بطاقة ملاحظات' : 'Insert sticky note card',
            onInsertStickyNote
          )}
          {renderGridBtn(
            'erasersMenu',
            <Eraser className="w-3.5 h-3.5" />,
            isAnyEraserTool,
            isAr ? 'أنواع الممحاة (E)' : 'Eraser Modes (E)',
            isAr ? 'ممحاة عناصر / ممحاة نقطية' : 'Object or pixel eraser',
            onToggleErasersMenu,
            { refEl: erasersBtnRef }
          )}
          {renderGridBtn(
            'snap',
            <Magnet className="w-3.5 h-3.5" />,
            gridSnapEnabled,
            isAr ? 'المحاذاة للشبكة' : 'Grid Snap',
            isAr ? 'تثبيت العناصر بمحاذاة الشبكة' : 'Snap items to grid',
            onToggleGridSnap
          )}
          {renderGridBtn(
            'layerUp',
            <ArrowUpFromLine className="w-3.5 h-3.5" />,
            false,
            isAr ? 'ترتيب للأمام (طبقات)' : 'Bring Forward',
            isAr ? 'تقديم العنصر المحدد للأمام' : 'Move selected item up',
            onBringForward,
            { extraDisabled: !hasSelection }
          )}
          {renderGridBtn(
            'layerDown',
            <ArrowDownToLine className="w-3.5 h-3.5" />,
            false,
            isAr ? 'ترتيب للخلف (طبقات)' : 'Send Backward',
            isAr ? 'إرجاع العنصر المحدد للخلف' : 'Move selected item down',
            onSendBackward,
            { extraDisabled: !hasSelection }
          )}
        </div>

        {/* DIVIDER */}
        <div className="w-full h-px shrink-0" style={{ backgroundColor: skin.dividerColor }} />

        {/* 5. QUICK COLOR SWATCHES + COLOR/PROPS PICKER */}
        <div className="w-full flex flex-col items-center gap-1.5 shrink-0 pb-0.5">
          <div className="grid grid-cols-4 gap-1 place-items-center">
            {quickSwatches.map((qc) => (
              <button
                key={qc}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  clearTip();
                  onSelectQuickColor(qc);
                }}
                aria-label={qc}
                style={{ backgroundColor: qc }}
                className={`w-3.5 h-3.5 rounded-full border border-white/80 shadow-sm transition-transform hover:scale-125 cursor-pointer ${
                  currentColor.toLowerCase() === qc.toLowerCase() ? 'ring-2 ring-amber-300 scale-115' : ''
                }`}
                {...tipHandlers({
                  id: `color-${qc}`,
                  title: isAr ? 'لون سريع' : 'Quick Color',
                  desc: qc,
                })}
              />
            ))}
          </div>

          <button
            ref={propsBtnRef}
            type="button"
            onClick={() => {
              clearTip();
              onTogglePropsMenu();
            }}
            aria-label={isAr ? 'منتقي اللون والخصائص' : 'Color & Properties Picker'}
            style={{ backgroundColor: skin.handleBg, color: skin.textColor, borderColor: skin.dividerColor }}
            className="w-full py-1 px-1.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all hover:brightness-110 active:scale-95 cursor-pointer"
            {...tipHandlers({
              id: 'props',
              title: isAr ? 'الألوان والسمك والخط' : 'Colors, Thickness & Font',
              desc: isAr ? 'لوحة الألوان الكاملة للكتابة والطباشير' : 'Full color palette for ink & chalk',
            })}
          >
            <span
              className="w-4 h-4 rounded-full border-2 border-white shadow-sm shrink-0"
              style={{ backgroundColor: currentColor }}
            />
            <SlidersHorizontal className="w-3 h-3 opacity-80 shrink-0" />
          </button>
        </div>
      </div>

      {/* STRICT HOVER-ONLY TOOLTIP (outside scrollable container so never clipped; auto-flips inward!) */}
      {hoveredTip && !isDragging && (
        <div
          role="tooltip"
          dir={isAr ? 'rtl' : 'ltr'}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 z-50 whitespace-nowrap rounded-xl bg-slate-900/95 text-white border border-amber-300/40 shadow-2xl px-2.5 py-1.5 text-start ${
            openTipsLeft ? 'right-full mr-2.5' : 'left-full ml-2.5'
          }`}
        >
          <div className="text-[11px] font-extrabold text-amber-200 leading-tight">{hoveredTip.title}</div>
          {hoveredTip.desc && (
            <div className="text-[9.5px] font-medium text-slate-300 mt-0.5">{hoveredTip.desc}</div>
          )}
        </div>
      )}
    </div>
  );
};
