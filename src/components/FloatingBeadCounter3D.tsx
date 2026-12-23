import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronUp,
  Eye,
  EyeOff,
  GripHorizontal,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import {
  bringPanelToFront,
  getPanelZIndex,
  loadPanelLayout,
  PANEL_FOCUS_EVENT,
  PANEL_RESET_EVENT,
  savePanelLayout,
} from '../utils/floatingPanelStore';
import { PanelWindowControls } from './FloatingPanelWindow';
import {
  computeSorobanGeometry,
  getSorobanPlaceLabel,
  MAX_SOROBAN_COLS,
  MIN_SOROBAN_COLS,
} from '../utils/sorobanLayout';
import {
  InteractiveBeadButton,
  SOROBAN_KIDS_PALETTE,
  SOROBAN_THREE_GROUP_PALETTE,
  SorobanBead3DSvg,
} from './SorobanBead3D';
import { AbacusBeadShape } from '../types/whiteboard';

export type BeadShape = 'soroban' | 'round' | 'oval' | 'gem' | 'cube' | 'star' | 'heart';
export type BeadPaletteId = 'classic' | 'groups3' | 'rainbow' | 'ocean' | 'ruby' | 'emerald' | 'sunset' | 'royal';

interface FloatingBeadCounter3DProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
}

interface BeadColState {
  upperActive: boolean; // worth 5
  lowerActive: number;  // 0..4 worth 1 each
}

const PALETTES: Record<
  BeadPaletteId,
  { ar: string; en: string; colors: Array<{ light: string; mid: string; dark: string }> }
> = {
  classic: {
    ar: 'سوروبان ملون (أصلي)',
    en: 'Classic Soroban',
    colors: SOROBAN_KIDS_PALETTE.map((c) => ({ light: c.light, mid: c.main, dark: c.dark })),
  },
  groups3: {
    ar: 'كل ٣ أعمدة بلون',
    en: 'Every 3 Rods',
    colors: SOROBAN_THREE_GROUP_PALETTE.map((c) => ({ light: c.light, mid: c.main, dark: c.dark })),
  },
  rainbow: {
    ar: 'قوس قزح',
    en: 'Rainbow',
    colors: [
      { light: '#FDA4AF', mid: '#F43F5E', dark: '#9F1239' },
      { light: '#FDBA74', mid: '#F97316', dark: '#9A3412' },
      { light: '#FDE047', mid: '#EAB308', dark: '#854D0E' },
      { light: '#6EE7B7', mid: '#10B981', dark: '#065F46' },
      { light: '#7DD3FC', mid: '#0EA5E9', dark: '#075985' },
      { light: '#C4B5FD', mid: '#8B5CF6', dark: '#5B21B6' },
      { light: '#F9A8D4', mid: '#EC4899', dark: '#9D174D' },
    ],
  },
  ocean: {
    ar: 'أزرق محيطي',
    en: 'Ocean Blue',
    colors: [
      { light: '#BAE6FD', mid: '#0284C7', dark: '#0C4A6E' },
      { light: '#99F6E4', mid: '#0D9488', dark: '#134E4A' },
      { light: '#A5F3FC', mid: '#06B6D4', dark: '#164E63' },
      { light: '#BFDBFE', mid: '#2563EB', dark: '#1E3A8A' },
    ],
  },
  ruby: {
    ar: 'ياقوت وذهب',
    en: 'Ruby & Gold',
    colors: [
      { light: '#FCA5A5', mid: '#DC2626', dark: '#7F1D1D' },
      { light: '#FDE68A', mid: '#D97706', dark: '#78350F' },
      { light: '#FDA4AF', mid: '#E11D48', dark: '#881337' },
    ],
  },
  emerald: {
    ar: 'زمردي',
    en: 'Emerald',
    colors: [
      { light: '#A7F3D0', mid: '#059669', dark: '#064E3B' },
      { light: '#BEF264', mid: '#65A30D', dark: '#365314' },
      { light: '#99F6E4', mid: '#0D9488', dark: '#115E59' },
    ],
  },
  sunset: {
    ar: 'غروب دافئ',
    en: 'Warm Sunset',
    colors: [
      { light: '#FDBA74', mid: '#EA580C', dark: '#7C2D12' },
      { light: '#F9A8D4', mid: '#DB2777', dark: '#831843' },
      { light: '#FDE047', mid: '#CA8A04', dark: '#713F12' },
    ],
  },
  royal: {
    ar: 'أرجواني ملكي',
    en: 'Royal Violet',
    colors: [
      { light: '#DDD6FE', mid: '#7C3AED', dark: '#4C1D95' },
      { light: '#F5D0FE', mid: '#C026D3', dark: '#701A75' },
      { light: '#C7D2FE', mid: '#4F46E5', dark: '#312E81' },
    ],
  },
};

const SHAPES: Array<{ id: BeadShape; ar: string; en: string; icon: string }> = [
  { id: 'soroban', ar: 'معيني 3D', en: 'Soroban 3D', icon: '🔶' },
  { id: 'round', ar: 'دائري 3D', en: 'Round 3D', icon: '⚪' },
  { id: 'oval', ar: 'بيضاوي', en: 'Oval', icon: '🥚' },
  { id: 'gem', ar: 'جوهرة', en: 'Gem', icon: '💎' },
  { id: 'cube', ar: 'مكعب', en: 'Cube', icon: '🧊' },
  { id: 'star', ar: 'نجمة', en: 'Star', icon: '⭐' },
  { id: 'heart', ar: 'قلب', en: 'Heart', icon: '💖' },
];

function createEmptyColumns(count: number): BeadColState[] {
  return Array.from({ length: count }, () => ({ upperActive: false, lowerActive: 0 }));
}

export const FloatingBeadCounter3D: React.FC<FloatingBeadCounter3DProps> = ({
  visible,
  onClose,
  language,
  numeralMode,
}) => {
  const isAr = language === 'ar';
  const [colCount, setColCount] = useState(7);
  const [columns, setColumns] = useState<BeadColState[]>(() => createEmptyColumns(7));
  const [beadShape, setBeadShape] = useState<BeadShape>('soroban');
  const [paletteId, setPaletteId] = useState<BeadPaletteId>('classic');
  const [openBack, setOpenBack] = useState(true);
  const [showCustomize, setShowCustomize] = useState(false);
  const [hideSettingsBar, setHideSettingsBar] = useState(false);
  const [inspectAudio, setInspectAudio] = useState(true);
  const [inspectVoice, setInspectVoice] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [inspectedInfo, setInspectedInfo] = useState<{
    part: 'frame' | 'rod' | 'upper' | 'lower' | 'divider' | 'reset';
    titleAr: string;
    titleEn: string;
    descAr: string;
    descEn: string;
  } | null>(null);

  const getDefaultPos = useCallback(() => {
    if (typeof window === 'undefined') return { x: 140, y: 90 };
    return {
      x: Math.max(16, Math.round((window.innerWidth - 540) / 2)),
      y: Math.max(68, Math.round(window.innerHeight * 0.14)),
    };
  }, []);

  // Draggable floating position + collapse + dynamic z-index
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    const saved = loadPanelLayout('floating_bead_counter_3d');
    if (saved && (saved.x !== 0 || saved.y !== 0)) {
      return { x: saved.x, y: saved.y };
    }
    return getDefaultPos();
  });
  const [collapsed, setCollapsed] = useState<boolean>(() =>
    Boolean(loadPanelLayout('floating_bead_counter_3d')?.collapsed)
  );
  const [zIndex, setZIndex] = useState<number>(() => getPanelZIndex('floating_bead_counter_3d', 'toolbar'));
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    curX: number;
    curY: number;
  } | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const lastHoverKeyRef = useRef<{ key: string; at: number }>({ key: '', at: 0 });
  const posRef = useRef(pos);
  posRef.current = pos;

  useEffect(() => {
    if (visible) {
      setZIndex(bringPanelToFront('floating_bead_counter_3d', 'toolbar'));
    }
  }, [visible]);

  useEffect(() => {
    const onFocus = (e: Event) => {
      const detail = (e as CustomEvent<{ panelId?: string; zIndex?: number }>).detail;
      if (detail?.panelId === 'floating_bead_counter_3d' && typeof detail.zIndex === 'number') {
        setZIndex(detail.zIndex);
      }
    };
    const onReset = () => {
      setPos(getDefaultPos());
      setCollapsed(false);
      setZIndex(getPanelZIndex('floating_bead_counter_3d', 'toolbar'));
    };
    window.addEventListener(PANEL_FOCUS_EVENT, onFocus);
    window.addEventListener(PANEL_RESET_EVENT, onReset);
    return () => {
      window.removeEventListener(PANEL_FOCUS_EVENT, onFocus);
      window.removeEventListener(PANEL_RESET_EVENT, onReset);
    };
  }, [getDefaultPos]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setColumns((prev) => {
      if (prev.length === colCount) return prev;
      if (colCount > prev.length) {
        return [...createEmptyColumns(colCount - prev.length), ...prev];
      }
      return prev.slice(prev.length - colCount);
    });
  }, [colCount]);

  const maxSafeWidth = Math.max(304, viewport.w - 24);
  const geo = useMemo(
    () =>
      computeSorobanGeometry({
        colCount,
        maxAvailableWidth: maxSafeWidth,
      }),
    [colCount, maxSafeWidth]
  );

  // Clamp position smoothly if column count grows and widget becomes wider
  useEffect(() => {
    setPos((prev) => {
      const maxX = Math.max(8, viewport.w - geo.cardWidth - 8);
      const maxY = Math.max(52, viewport.h - 140);
      const nextX = Math.max(8, Math.min(maxX, prev.x));
      const nextY = Math.max(52, Math.min(maxY, prev.y));
      if (nextX === prev.x && nextY === prev.y) return prev;
      return { x: nextX, y: nextY };
    });
  }, [geo.cardWidth, viewport.w, viewport.h]);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const startCardDrag = useCallback(
    (e: React.PointerEvent) => {
      setZIndex(bringPanelToFront('floating_bead_counter_3d', 'toolbar'));
      dragCleanupRef.current?.();
      const origX = posRef.current.x;
      const origY = posRef.current.y;
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origX,
        origY,
        curX: origX,
        curY: origY,
      };
      let rafId: number | null = null;
      const maxX = Math.max(8, viewport.w - Math.min(geo.cardWidth, viewport.w - 16) - 8);
      const maxY = Math.max(56, viewport.h - 140);

      const onMove = (ev: PointerEvent) => {
        const d = dragRef.current;
        if (!d) return;
        d.curX = Math.max(8, Math.min(maxX, d.origX + (ev.clientX - d.startX)));
        d.curY = Math.max(52, Math.min(maxY, d.origY + (ev.clientY - d.startY)));
        if (rafId === null) {
          rafId = window.requestAnimationFrame(() => {
            rafId = null;
            const el = cardRef.current;
            const active = dragRef.current;
            if (!el || !active) return;
            el.style.transform = `translate3d(${active.curX - active.origX}px, ${active.curY - active.origY}px, 0)`;
          });
        }
      };

      const cleanup = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        dragCleanupRef.current = null;
      };

      const onUp = () => {
        const final = dragRef.current;
        dragRef.current = null;
        cleanup();
        if (cardRef.current) {
          cardRef.current.style.transform = '';
        }
        if (final && (final.curX !== final.origX || final.curY !== final.origY)) {
          const nextPos = { x: final.curX, y: final.curY };
          posRef.current = nextPos;
          setPos(nextPos);
          savePanelLayout('floating_bead_counter_3d', {
            x: nextPos.x,
            y: nextPos.y,
            collapsed,
          });
        }
      };

      dragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [geo.cardWidth, viewport.w, viewport.h, collapsed]
  );

  const announcePart = useCallback(
    (
      key: string,
      part: 'frame' | 'rod' | 'upper' | 'lower' | 'divider' | 'reset',
      titleAr: string,
      titleEn: string,
      descAr: string,
      descEn: string,
      pitchIdx = 0
    ) => {
      setInspectedInfo({ part, titleAr, titleEn, descAr, descEn });
      const now = Date.now();
      if (lastHoverKeyRef.current.key === key && now - lastHoverKeyRef.current.at < 900) {
        return;
      }
      lastHoverKeyRef.current = { key, at: now };
      if (inspectAudio) {
        soundEngine.playPartInspect(pitchIdx);
      }
      if (inspectVoice) {
        soundEngine.speakText(isAr ? titleAr : titleEn, language);
      }
    },
    [inspectAudio, inspectVoice, isAr, language]
  );

  const totalBigInt = useMemo(
    () =>
      columns.reduce(
        (acc, col) => acc * 10n + BigInt((col.upperActive ? 5 : 0) + col.lowerActive),
        0n
      ),
    [columns]
  );

  if (!visible) return null;

  const palette = PALETTES[paletteId];
  const widgetWidth = Math.min(maxSafeWidth, Math.max(360, geo.cardWidth));

  const setColumnsClamped = (nextCount: number) => {
    const clamped = Math.max(MIN_SOROBAN_COLS, Math.min(MAX_SOROBAN_COLS, Math.round(nextCount)));
    if (clamped === colCount) return;
    soundEngine.playClick();
    setColCount(clamped);
    setColumns((prev) => {
      if (prev.length === clamped) return prev;
      if (clamped > prev.length) {
        return [...createEmptyColumns(clamped - prev.length), ...prev];
      }
      return prev.slice(prev.length - clamped);
    });
  };

  const renderBeadGraphic = (
    gradId: string,
    c: { light: string; mid: string; dark: string },
    active: boolean,
    w: number,
    h: number
  ) => {
    if (beadShape === 'cube') {
      return (
        <svg
          width={w}
          height={h}
          viewBox="0 0 48 26"
          className="block overflow-visible select-none"
          style={{
            filter: active
              ? 'drop-shadow(1px 3px 3px rgba(0,0,0,0.48)) drop-shadow(0 0 5px rgba(255,255,255,0.4))'
              : 'drop-shadow(1px 2px 2.5px rgba(0,0,0,0.38))',
          }}
        >
          <defs>
            <linearGradient id={gradId} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="22%" stopColor={c.light} />
              <stop offset="68%" stopColor={c.mid} />
              <stop offset="100%" stopColor={c.dark} />
            </linearGradient>
          </defs>
          <rect
            x="4"
            y="2"
            width="40"
            height="22"
            rx="5.5"
            fill={`url(#${gradId})`}
            stroke={active ? '#FEF08A' : c.dark}
            strokeWidth={active ? 1.8 : 1.1}
          />
          <rect x="8" y="4.2" width="28" height="3.8" rx="1.9" fill="rgba(255,255,255,0.48)" />
        </svg>
      );
    }

    return (
      <SorobanBead3DSvg
        shape={beadShape as AbacusBeadShape}
        uid={gradId}
        mainColor={c.mid}
        lightColor={c.light}
        darkColor={c.dark}
        isActive={active}
        width={w}
        height={h}
      />
    );
  };

  const beamTop = geo.backplatePadY + geo.upperDeckHeight;

  return (
    <div
      ref={cardRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        left: pos.x,
        top: pos.y,
        width: widgetWidth,
        maxWidth: 'calc(100vw - 16px)',
        zIndex,
        contain: 'layout style',
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        setZIndex(bringPanelToFront('floating_bead_counter_3d', 'toolbar'));
      }}
      className={`fixed rounded-3xl select-none animate-ui-pop transition-colors ${
        hideSettingsBar && !collapsed
          ? 'overflow-visible bg-transparent border-0 shadow-none'
          : openBack && !collapsed
          ? 'overflow-hidden bg-transparent border border-slate-900/20 dark:border-white/15 shadow-[0_18px_42px_-14px_rgba(15,23,42,0.45)]'
          : 'overflow-hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-2 border-slate-800/80 dark:border-slate-700 shadow-[0_18px_42px_-14px_rgba(15,23,42,0.42)]'
      }`}
    >
      {/* Compact floating button on the top edge to restore settings when hidden */}
      {hideSettingsBar && !collapsed && (
        <div className="flex justify-center mb-1 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-slate-900/90 text-white border border-white/25 shadow-lg px-2 py-0.5 backdrop-blur-md">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                startCardDrag(e);
              }}
              className="p-0.5 text-slate-300 hover:text-white cursor-grab active:cursor-grabbing touch-none"
              title={isAr ? 'اسحب لتحريك العدّاد' : 'Drag to move counter'}
              aria-label={isAr ? 'اسحب لتحريك العدّاد' : 'Drag to move counter'}
            >
              <GripHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHideSettingsBar(false);
              }}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-black text-amber-300 hover:bg-white/10 transition-colors cursor-pointer"
              title={isAr ? 'إظهار شريط الإعدادات العلوي' : 'Show top settings bar'}
              aria-label={isAr ? 'إظهار شريط الإعدادات العلوي' : 'Show top settings bar'}
            >
              <Eye className="w-3 h-3" />
              <span>{isAr ? 'إظهار الإعدادات' : 'Settings'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Draggable Header Bar */}
      {!hideSettingsBar && (
      <div
        onPointerDown={startCardDrag}
        onDoubleClick={() => {
          const def = getDefaultPos();
          setPos(def);
          savePanelLayout('floating_bead_counter_3d', { x: def.x, y: def.y, collapsed });
        }}
        className="px-3.5 py-2 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing touch-none border-b border-white/10"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="w-4 h-4 opacity-80 shrink-0" />
          <span className="text-base leading-none">🧮</span>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black truncate">
              {isAr ? 'عدّاد السوروبان الواقعي 3D' : 'Realistic 3D Soroban Counter'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          {/* Hollow / Open-Back Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setOpenBack((v) => !v);
            }}
            className={`px-2 py-1 rounded-xl text-[10px] font-black flex items-center gap-1 transition-colors ${
              openBack
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'bg-white/15 text-white/90 hover:bg-white/25'
            }`}
            title={
              isAr
                ? 'تبديل بين عدّاد مفرغ (يظهر ما خلفه) أو بخلفية'
                : 'Toggle Hollow Open Frame vs Solid Backplate'
            }
          >
            <Layers className="w-3 h-3" />
            <span className="hidden sm:inline">{isAr ? (openBack ? 'مفرغ' : 'خلفية') : openBack ? 'Open' : 'Back'}</span>
          </button>

          <button
            type="button"
            onClick={() => setInspectAudio((v) => !v)}
            className={`p-1.5 rounded-xl text-xs font-bold transition-colors ${
              inspectAudio ? 'bg-white/20 text-white' : 'bg-black/30 text-white/55'
            }`}
            title={isAr ? 'صوت التفاعل والفحص' : 'Part Sound Effects'}
          >
            {inspectAudio ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setInspectVoice((v) => !v)}
            className={`px-2 py-1 rounded-xl text-[10px] font-black transition-colors ${
              inspectVoice ? 'bg-amber-400 text-slate-950 shadow-xs' : 'bg-white/15 text-white hover:bg-white/25'
            }`}
            title={isAr ? 'نطق اسم الجزء عند التمرير' : 'Speak part names on hover'}
          >
            {isAr ? (inspectVoice ? '🗣️ نطق' : '🗣️') : inspectVoice ? '🗣️ Voice' : '🗣️'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowCustomize((v) => !v);
            }}
            className={`p-1.5 rounded-xl transition-colors ${
              showCustomize ? 'bg-amber-400 text-slate-950 shadow-xs' : 'bg-white/15 text-white hover:bg-white/25'
            }`}
            title={isAr ? 'تخصيص الأعمدة والشكل والألوان' : 'Customize Rods, Shape & Colors'}
          >
            <Settings2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onPointerEnter={() =>
              announcePart(
                'reset',
                'reset',
                'زر التصفير',
                'Reset Button',
                'يعيد جميع الخرزات إلى الصفر بضغطة واحدة',
                'Resets all beads cleanly back to zero',
                6
              )
            }
            onClick={() => {
              setColumns(createEmptyColumns(colCount));
              soundEngine.playUndo();
            }}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors"
            title={isAr ? 'تصفير العداد' : 'Reset Counter'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHideSettingsBar(true);
            }}
            className="p-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 border border-amber-400/35 transition-colors flex items-center gap-0.5 cursor-pointer"
            title={isAr ? 'إخفاء شريط الإعدادات العلوي' : 'Hide top settings bar'}
            aria-label={isAr ? 'إخفاء شريط الإعدادات العلوي' : 'Hide top settings bar'}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <ChevronUp className="w-3 h-3" />
          </button>
          <PanelWindowControls
            collapsed={collapsed}
            isCustomized={collapsed}
            onToggleCollapse={() => {
              setCollapsed((prev) => {
                const next = !prev;
                savePanelLayout('floating_bead_counter_3d', {
                  x: posRef.current.x,
                  y: posRef.current.y,
                  collapsed: next,
                });
                return next;
              });
            }}
            onReset={() => {
              const def = getDefaultPos();
              setPos(def);
              setCollapsed(false);
              savePanelLayout('floating_bead_counter_3d', { x: def.x, y: def.y, collapsed: false });
            }}
            onClose={onClose}
            language={language}
            tone="inverted"
            compact
          />
        </div>
      </div>
      )}

      {!collapsed && (
        <>

      {/* Live Numeric Readout + Quick 1..20 Rods Bar + Part Tip */}
      {!hideSettingsBar && (
      <div className="px-3 py-1.5 bg-slate-900/90 text-white border-b border-white/10 backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-extrabold text-amber-300 shrink-0">
            {isAr ? 'القيمة:' : 'Value:'}
          </span>
          <span
            dir="ltr"
            className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-amber-400/50 text-sm sm:text-base font-black font-mono-num text-amber-300 shadow-inner max-w-[240px] truncate"
            title={formatNum(totalBigInt.toLocaleString('en-US'), numeralMode)}
          >
            {formatNum(totalBigInt.toLocaleString('en-US'), numeralMode)}
          </span>
        </div>

        {/* Direct 1..20 Columns Control */}
        <div className="flex items-center gap-1 rounded-xl bg-white/10 px-1.5 py-0.5 border border-white/15">
          <span className="text-[10px] font-black text-slate-200 px-1">
            {isAr ? 'الأعمدة' : 'Rods'}
          </span>
          <button
            type="button"
            disabled={colCount <= MIN_SOROBAN_COLS}
            onClick={() => setColumnsClamped(colCount - 1)}
            className="w-5 h-5 rounded-md bg-white/15 hover:bg-white/25 disabled:opacity-35 flex items-center justify-center"
            title={isAr ? 'إنقاص عمود' : 'Remove rod'}
          >
            <Minus className="w-3 h-3" />
          </button>
          <select
            value={colCount}
            onChange={(e) => setColumnsClamped(Number(e.target.value))}
            aria-label={isAr ? 'عدد الأعمدة من 1 إلى 20' : 'Number of rods (1 to 20)'}
            className="bg-slate-950 text-amber-300 text-[11px] font-black font-mono-num rounded-md px-1 py-0.5 border border-white/20 focus:outline-none cursor-pointer"
          >
            {Array.from({ length: MAX_SOROBAN_COLS }, (_, idx) => idx + 1).map((n) => (
              <option key={n} value={n}>
                {formatNum(n, numeralMode)}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={colCount >= MAX_SOROBAN_COLS}
            onClick={() => setColumnsClamped(colCount + 1)}
            className="w-5 h-5 rounded-md bg-white/15 hover:bg-white/25 disabled:opacity-35 flex items-center justify-center"
            title={isAr ? 'زيادة عمود' : 'Add rod'}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
      )}

      {/* Inspected Part Status Strip */}
      {!hideSettingsBar && (
      <div className="px-3 py-1 bg-slate-950/85 text-[10px] font-bold text-sky-200 border-b border-white/10 backdrop-blur-md truncate">
        {inspectedInfo
          ? `${isAr ? inspectedInfo.titleAr : inspectedInfo.titleEn} · ${isAr ? inspectedInfo.descAr : inspectedInfo.descEn}`
          : isAr
          ? 'مرّر على أجزاء العدّاد للتعرّف عليها، أو اسحب/اضغط الخرزات للحساب'
          : 'Hover parts to inspect, or tap/slide beads along the rods'}
      </div>
      )}

      {/* Customization Drawer */}
      {!hideSettingsBar && showCustomize && (
        <div className="px-3.5 py-2.5 bg-slate-900/95 text-slate-100 border-b border-white/10 backdrop-blur-md space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <span className="font-black text-amber-300 shrink-0">
                {isAr ? `الأعمدة (${formatNum(colCount, numeralMode)}/٢٠):` : `Rods (${colCount}/20):`}
              </span>
              <input
                type="range"
                min={MIN_SOROBAN_COLS}
                max={MAX_SOROBAN_COLS}
                value={colCount}
                onChange={(e) => setColumnsClamped(Number(e.target.value))}
                className="flex-1 accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {SHAPES.map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setBeadShape(sh.id);
                  }}
                  className={`px-2 py-1 rounded-lg font-bold border transition-all ${
                    beadShape === sh.id
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs'
                      : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {sh.icon} {isAr ? sh.ar : sh.en}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-black text-slate-300">
              {isAr ? 'ألوان الخرزات:' : 'Colors:'}
            </span>
            {(Object.keys(PALETTES) as BeadPaletteId[]).map((pid) => {
              const p = PALETTES[pid];
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPaletteId(pid);
                  }}
                  className={`px-2 py-1 rounded-lg font-bold border flex items-center gap-1.5 transition-colors ${
                    paletteId === pid
                      ? 'bg-white text-slate-950 border-white'
                      : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {pid === 'groups3' ? (
                    <span className="flex items-center gap-0.5">
                      {p.colors.slice(0, 3).map((sw, sIdx) => (
                        <span
                          key={sIdx}
                          className="w-2.5 h-2.5 rounded-full border border-white/60"
                          style={{ backgroundColor: sw.mid }}
                        />
                      ))}
                    </span>
                  ) : (
                    <span
                      className="w-3 h-3 rounded-full border border-white/60"
                      style={{ backgroundColor: p.colors[0].mid }}
                    />
                  )}
                  <span>{isAr ? p.ar : p.en}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3D Interactive Hollow/Open-Back Soroban Frame */}
      <div
        className={`p-2.5 flex flex-col items-center ${
          openBack
            ? 'bg-transparent'
            : 'bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-950 dark:to-slate-900'
        }`}
      >
        <div
          dir="ltr"
          onPointerEnter={() =>
            announcePart(
              'frame',
              'frame',
              'الإطار الخارجي',
              'Outer Frame',
              'يحمل جميع الأعمدة والخرزات بثبات',
              'Holds all counting rods and beads',
              0
            )
          }
          className={`relative rounded-[18px] p-2.5 border-[3px] transition-all shadow-[0_14px_28px_rgba(0,0,0,0.42),inset_0_1px_1px_rgba(255,255,255,0.22)] ${
            inspectedInfo?.part === 'frame' ? 'ring-4 ring-sky-400/75' : ''
          }`}
          style={{
            width: geo.frameWidth,
            background: 'linear-gradient(155deg, #2D323C 0%, #1B1E24 44%, #111318 82%, #090A0D 100%)',
            borderColor: '#07080B',
          }}
        >
          {/* Hollow / Backed Interior Aperture */}
          <div
            className="relative rounded-[11px] overflow-hidden border"
            style={{
              paddingLeft: geo.backplatePadX,
              paddingRight: geo.backplatePadX,
              paddingTop: geo.backplatePadY,
              paddingBottom: geo.backplatePadY,
              background: openBack
                ? 'transparent'
                : 'linear-gradient(180deg, #F8FAFC 0%, #EEF2F7 100%)',
              borderColor: '#2C313A',
              boxShadow: openBack
                ? 'inset 0 6px 14px rgba(0,0,0,0.48), inset 0 -4px 10px rgba(0,0,0,0.34), inset 4px 0 10px rgba(0,0,0,0.34), inset -4px 0 10px rgba(0,0,0,0.34)'
                : 'inset 0 4px 12px rgba(0,0,0,0.22), inset 0 -3px 8px rgba(0,0,0,0.12)',
            }}
          >
            {/* Glossy Silver-White Reckoning Beam with Dark Center Groove & Black Dots */}
            <div
              onPointerEnter={(e) => {
                e.stopPropagation();
                announcePart(
                  'divider',
                  'divider',
                  'عارضة الفصل',
                  'Reckoning Beam',
                  'الخرزات الملامسة للعارضة هي التي تُحسب قيمتها',
                  'Beads pushed against this beam are counted',
                  3
                );
              }}
              style={{
                top: beamTop,
                height: geo.beamHeight,
                left: 0,
                right: 0,
                background:
                  'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 44%, #CBD5E1 56%, #E2E8F0 86%, #94A3B8 100%)',
              }}
              className={`absolute z-20 flex items-center justify-center shadow-[0_3px_6px_rgba(0,0,0,0.36),inset_0_1px_1px_rgba(255,255,255,0.85)] border-y border-slate-500/50 transition-all ${
                inspectedInfo?.part === 'divider' ? 'ring-2 ring-sky-400' : ''
              }`}
            >
              <div
                className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] pointer-events-none"
                style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)' }}
              />
              <div
                className="flex items-center relative z-10"
                style={{ gap: geo.rodGap }}
              >
                {columns.map((_, idx) => {
                  const placePower = columns.length - 1 - idx;
                  const isMarker = placePower % 3 === 0;
                  return (
                    <div
                      key={idx}
                      style={{ width: geo.rodSlotWidth }}
                      className="flex items-center justify-center"
                    >
                      {isMarker && (
                        <span
                          className="rounded-full"
                          style={{
                            width: geo.ultraCompact ? 3.5 : 5,
                            height: geo.ultraCompact ? 3.5 : 5,
                            backgroundColor: '#0F172A',
                            boxShadow: '0 0 0 1px rgba(255,255,255,0.75)',
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Columns Flex Row (Zero Overflow) */}
            <div
              className="flex items-stretch justify-center relative"
              style={{ gap: geo.rodGap }}
            >
              {columns.map((col, colIdx) => {
                const placePower = Math.max(0, columns.length - 1 - colIdx);
                const paletteLen = palette.colors.length || 1;
                const rawIdx =
                  paletteId === 'groups3'
                    ? Math.floor(placePower / 3) % paletteLen
                    : colIdx % paletteLen;
                const colorIdx = ((rawIdx % paletteLen) + paletteLen) % paletteLen;
                const beadColor = palette.colors[colorIdx] ?? palette.colors[0];
                const digitVal = (col.upperActive ? 5 : 0) + col.lowerActive;
                const placeName = getSorobanPlaceLabel(placePower, isAr, numeralMode);

                return (
                  <div
                    key={colIdx}
                    onPointerEnter={(e) => {
                      e.stopPropagation();
                      announcePart(
                        `rod-${colIdx}`,
                        'rod',
                        `عمود ${placeName}`,
                        `${placeName} Rod`,
                        `القيمة الحالية لهذا العمود: ${formatNum(digitVal, numeralMode)}`,
                        `Current rod digit: ${digitVal}`,
                        (colIdx % 5) + 1
                      );
                    }}
                    style={{ width: geo.rodSlotWidth }}
                    className="relative flex flex-col items-center shrink-0"
                  >
                    {/* Cream / Ivory Cylindrical 3D Rod */}
                    <div
                      className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 rounded-full z-0"
                      style={{
                        width: geo.rodWidth,
                        background:
                          'linear-gradient(90deg, #9C8E5B 0%, #E7DAB0 26%, #FFFCEB 48%, #D8C991 74%, #827548 100%)',
                        boxShadow: 'inset 0 0 2px rgba(0,0,0,0.45), 1.5px 2px 3px rgba(0,0,0,0.38)',
                      }}
                    />

                    {/* Upper Heaven Section (Worth 5) */}
                    <div
                      onPointerEnter={(e) => {
                        e.stopPropagation();
                        announcePart(
                          'upper',
                          'upper',
                          'قسم الخرزات العلوية (×٥)',
                          'Heaven Section (×5)',
                          'كل خرزة علوية تساوي ٥ وحدات عند إنزالها نحو العارضة',
                          'Each upper bead equals 5 units when pushed down',
                          5
                        );
                      }}
                      style={{ height: geo.upperDeckHeight }}
                      className="relative z-10 w-full flex flex-col items-center justify-start"
                    >
                      <InteractiveBeadButton
                        translateY={col.upperActive ? geo.heavenTravel : 0}
                        ariaLabel={isAr ? 'خرزة علوية (= ٥)' : 'Heaven Bead (= 5)'}
                        onTapToggle={() => {
                          if (inspectAudio) soundEngine.playPartInspect((colIdx % 6) + 2);
                          setColumns((prev) =>
                            prev.map((c, i) => (i === colIdx ? { ...c, upperActive: !c.upperActive } : c))
                          );
                        }}
                        onSlideDirection={(dir) => {
                          const target = dir === 'down';
                          setColumns((prev) => {
                            if (prev[colIdx]?.upperActive === target) return prev;
                            if (inspectAudio) soundEngine.playPartInspect((colIdx % 6) + 2);
                            return prev.map((c, i) => (i === colIdx ? { ...c, upperActive: target } : c));
                          });
                        }}
                      >
                        {renderBeadGraphic(
                          `f3d-u-${colIdx}`,
                          beadColor,
                          col.upperActive,
                          geo.beadWidth,
                          geo.beadHeight
                        )}
                      </InteractiveBeadButton>
                    </div>

                    {/* Beam Spacer */}
                    <div style={{ height: geo.beamHeight }} />

                    {/* Lower Earth Section (4 beads, worth 1 each) */}
                    <div
                      onPointerEnter={(e) => {
                        e.stopPropagation();
                        announcePart(
                          'lower',
                          'lower',
                          'قسم الخرزات السفلية (×١)',
                          'Earth Section (×1)',
                          'كل خرزة سفلية تساوي ١ وحدة عند رفعها نحو العارضة',
                          'Each lower bead equals 1 unit when pushed up',
                          2
                        );
                      }}
                      style={{
                        height: geo.lowerDeckHeight,
                        gap: geo.earthGap,
                      }}
                      className="relative z-10 w-full flex flex-col items-center justify-end"
                    >
                      {[1, 2, 3, 4].map((beadIndex) => {
                        const isActive = beadIndex <= col.lowerActive;
                        return (
                          <InteractiveBeadButton
                            key={beadIndex}
                            translateY={isActive ? -geo.earthTravel : 0}
                            ariaLabel={
                              isAr ? `خرزة سفلية #${beadIndex} (= ١)` : `Earth Bead #${beadIndex} (= 1)`
                            }
                            onTapToggle={() => {
                              if (inspectAudio) soundEngine.playPartInspect((colIdx + beadIndex) % 6);
                              setColumns((prev) =>
                                prev.map((c, i) => {
                                  if (i !== colIdx) return c;
                                  const nextLower =
                                    c.lowerActive >= beadIndex ? beadIndex - 1 : beadIndex;
                                  return { ...c, lowerActive: nextLower };
                                })
                              );
                            }}
                            onSlideDirection={(dir) => {
                              const nextVal = dir === 'up' ? beadIndex : beadIndex - 1;
                              setColumns((prev) => {
                                if (prev[colIdx]?.lowerActive === nextVal) return prev;
                                if (inspectAudio) soundEngine.playPartInspect((colIdx + beadIndex) % 6);
                                return prev.map((c, i) =>
                                  i === colIdx ? { ...c, lowerActive: nextVal } : c
                                );
                              });
                            }}
                          >
                            {renderBeadGraphic(
                              `f3d-l-${colIdx}-${beadIndex}`,
                              beadColor,
                              isActive,
                              geo.beadWidth,
                              geo.beadHeight
                            )}
                          </InteractiveBeadButton>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Aligned Digit & Place Labels Below Frame (Keeps Interior 100% Hollow) */}
        <div
          dir="ltr"
          className="mt-1.5 px-2.5 flex items-start justify-center"
          style={{ width: geo.frameWidth, gap: geo.rodGap }}
        >
          {columns.map((col, colIdx) => {
            const placePower = Math.max(0, columns.length - 1 - colIdx);
            const digitVal = (col.upperActive ? 5 : 0) + col.lowerActive;
            const placeName = getSorobanPlaceLabel(placePower, isAr, numeralMode);
            return (
              <div
                key={colIdx}
                style={{ width: geo.rodSlotWidth }}
                className="flex flex-col items-center shrink-0"
              >
                <span
                  className={`rounded-md bg-slate-900/90 text-amber-300 font-black font-mono-num border border-amber-400/40 shadow-xs text-center ${
                    geo.ultraCompact
                      ? 'px-1 py-0 text-[9px]'
                      : geo.compactLabels
                      ? 'px-1.5 py-0.5 text-[10px]'
                      : 'px-2 py-0.5 text-xs'
                  }`}
                >
                  {formatNum(digitVal, numeralMode)}
                </span>
                {!geo.ultraCompact && (
                  <span
                    className={`mt-0.5 font-extrabold text-center truncate max-w-full px-1 rounded ${
                      openBack
                        ? 'bg-slate-900/75 text-white text-[8px]'
                        : 'text-slate-700 dark:text-slate-300 text-[9px]'
                    }`}
                  >
                    {placeName}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
        </>
      )}
    </div>
  );
};
