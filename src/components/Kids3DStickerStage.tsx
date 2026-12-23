import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ChevronUp,
  Pin,
  PinOff,
  Trash2,
  X,
} from 'lucide-react';
import { Language } from '../i18n';
import { NumeralMode } from '../utils/numerals';
import {
  DockedKids3DItem,
  Kids3DPoseId,
  PlacedKids3DSticker,
} from '../data/kids3DStickersCatalog';
import { Kids3DSvgArt } from './Kids3DSvgArt';
import { soundEngine } from '../utils/soundEngine';
import {
  clampUnifiedScale,
  MAX_UNIFIED_SCALE,
  MIN_UNIFIED_SCALE,
  UnifiedElementControls,
} from './UnifiedElementControls';

interface Kids3DStickerStageProps {
  items: PlacedKids3DSticker[];
  dockedItems: DockedKids3DItem[];
  language: Language;
  numeralMode?: NumeralMode;
  soundMuted: boolean;
  onUpdateItem: (instanceId: string, patch: Partial<PlacedKids3DSticker>) => void;
  onRemoveItem: (instanceId: string) => void;
  onDockItem: (item: PlacedKids3DSticker) => void;
  onClearAll: () => void;
  onClearAllDock?: () => void;
  onSpawnFromDock: (docked: DockedKids3DItem) => void;
  onRemoveFromDock: (itemId: string) => void;
}

type StickerContextMenu =
  | { type: 'board'; instanceId: string; x: number; y: number }
  | { type: 'dock'; itemId: string; x: number; y: number };

const FREE_AUTO_CLOSE_SECONDS = 12;

const POSE_CHIPS: Array<{ id: Kids3DPoseId; ar: string; en: string; emoji: string }> = [
  { id: 'welcome', ar: 'ترحيب', en: 'Wave', emoji: '👋' },
  { id: 'cheer', ar: 'تشجيع', en: 'Cheer', emoji: '👏' },
  { id: 'hero', ar: 'بطولي', en: 'Jump', emoji: '🚀' },
];

export const Kids3DStickerStage: React.FC<Kids3DStickerStageProps> = ({
  items,
  dockedItems,
  language,
  numeralMode = 'western',
  soundMuted,
  onUpdateItem,
  onRemoveItem,
  onDockItem,
  onClearAll,
  onClearAllDock,
  onSpawnFromDock,
  onRemoveFromDock,
}) => {
  const isAr = language === 'ar';
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<StickerContextMenu | null>(null);
  const [showPinnedList, setShowPinnedList] = useState(false);
  const [tiltMap, setTiltMap] = useState<Record<string, { rx: number; ry: number }>>({});
  const [freeCountdownMap, setFreeCountdownMap] = useState<Record<string, number>>({});

  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ id: string; startDist: number; startScale: number } | null>(null);
  const longPressRef = useRef<number | null>(null);
  const freeIdleRef = useRef<Record<string, number>>({});
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onRemoveItemRef = useRef(onRemoveItem);
  onRemoveItemRef.current = onRemoveItem;

  const pinnedBoardItems = useMemo(() => items.filter((it) => it.pinned), [items]);
  const totalPinnedCount = pinnedBoardItems.length + dockedItems.length;
  const hasFreeItems = useMemo(() => items.some((it) => !it.pinned), [items]);

  const playIfAllowed = (fn: () => void) => {
    if (!soundMuted) fn();
  };

  const clearLongPress = () => {
    if (longPressRef.current != null) {
      window.clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearLongPress();
  }, []);

  // Dismiss context menu on Escape or outside click
  useEffect(() => {
    if (!contextMenu && !showPinnedList) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContextMenu(null);
        setShowPinnedList(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [contextMenu, showPinnedList]);

  // Keep pinned list closed automatically when everything is unpinned/cleared
  useEffect(() => {
    if (totalPinnedCount === 0 && showPinnedList) {
      setShowPinnedList(false);
    }
  }, [totalPinnedCount, showPinnedList]);

  // Gentle auto-close timer for unpinned (free) stickers — pauses while hovering, selected, dragging, or context menu open
  useEffect(() => {
    if (!hasFreeItems) {
      freeIdleRef.current = {};
      setFreeCountdownMap({});
      return;
    }

    const intervalId = window.setInterval(() => {
      const currentItems = itemsRef.current;
      const aliveIds = new Set(currentItems.map((it) => it.instanceId));
      const nextIdle: Record<string, number> = {};
      const nextCountdown: Record<string, number> = {};
      const toRemove: string[] = [];

      currentItems.forEach((it) => {
        if (it.pinned) return;
        const isPaused =
          hoveredId === it.instanceId ||
          selectedId === it.instanceId ||
          dragRef.current?.id === it.instanceId ||
          (contextMenu?.type === 'board' && contextMenu.instanceId === it.instanceId);

        const prev = freeIdleRef.current[it.instanceId] ?? 0;
        const nextVal = isPaused ? 0 : prev + 1;
        nextIdle[it.instanceId] = nextVal;
        const remaining = Math.max(0, FREE_AUTO_CLOSE_SECONDS - nextVal);
        nextCountdown[it.instanceId] = remaining;
        if (nextVal >= FREE_AUTO_CLOSE_SECONDS) {
          toRemove.push(it.instanceId);
        }
      });

      Object.keys(freeIdleRef.current).forEach((id) => {
        if (!aliveIds.has(id)) delete freeIdleRef.current[id];
      });
      freeIdleRef.current = nextIdle;
      setFreeCountdownMap(nextCountdown);

      toRemove.forEach((id) => onRemoveItemRef.current(id));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [hasFreeItems, hoveredId, selectedId, contextMenu]);

  const openBoardContextMenu = (instanceId: string, clientX: number, clientY: number) => {
    const menuW = 200;
    const menuH = 190;
    setSelectedId(instanceId);
    setContextMenu({
      type: 'board',
      instanceId,
      x: Math.max(8, Math.min(window.innerWidth - menuW - 8, clientX)),
      y: Math.max(8, Math.min(window.innerHeight - menuH - 8, clientY)),
    });
  };

  const openDockContextMenu = (itemId: string, clientX: number, clientY: number) => {
    const menuW = 200;
    const menuH = 140;
    setContextMenu({
      type: 'dock',
      itemId,
      x: Math.max(8, Math.min(window.innerWidth - menuW - 8, clientX)),
      y: Math.max(8, Math.min(window.innerHeight - menuH - 8, clientY)),
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, item: PlacedKids3DSticker) => {
    if (e.button === 2) return; // Handled by onContextMenu
    e.stopPropagation();
    setContextMenu(null);
    setSelectedId(item.instanceId);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      clearLongPress();
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = { id: item.instanceId, startDist: Math.max(10, dist), startScale: item.scale };
      dragRef.current = null;
      return;
    }

    dragRef.current = {
      id: item.instanceId,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
      moved: false,
    };

    const startX = e.clientX;
    const startY = e.clientY;
    clearLongPress();
    longPressRef.current = window.setTimeout(() => {
      if (dragRef.current && dragRef.current.id === item.instanceId && !dragRef.current.moved) {
        dragRef.current = null;
        openBoardContextMenu(item.instanceId, startX, startY);
      }
    }, 520);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>, item: PlacedKids3DSticker) => {
    // Live 3D tilt parallax response
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setTiltMap((prev) => ({
      ...prev,
      [item.instanceId]: { rx: -ny * 14, ry: nx * 18 },
    }));

    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pinchRef.current && pinchRef.current.id === item.instanceId && pointersRef.current.size >= 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const nextScale = clampUnifiedScale(pinchRef.current.startScale * (dist / pinchRef.current.startDist));
      onUpdateItem(item.instanceId, { scale: nextScale });
      return;
    }

    if (dragRef.current && dragRef.current.id === item.instanceId) {
      const dist = Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY);
      if (dist > 6) {
        dragRef.current.moved = true;
        clearLongPress();
      }
      if (dragRef.current.moved) {
        const dxPct = ((e.clientX - dragRef.current.startX) / Math.max(1, window.innerWidth)) * 100;
        const dyPct = ((e.clientY - dragRef.current.startY) / Math.max(1, window.innerHeight)) * 100;
        const nxPct = Math.max(6, Math.min(94, dragRef.current.origX + dxPct));
        const nyPct = Math.max(10, Math.min(86, dragRef.current.origY + dyPct));
        onUpdateItem(item.instanceId, { x: nxPct, y: nyPct });
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    clearLongPress();
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      dragRef.current = null;
    }
  };

  const handlePointerLeave = (id: string) => {
    setHoveredId((prev) => (prev === id ? null : prev));
    setTiltMap((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleUnpinBoardItem = (instanceId: string) => {
    playIfAllowed(() => soundEngine.playClick());
    freeIdleRef.current[instanceId] = 0;
    onUpdateItem(instanceId, { pinned: false });
    setContextMenu(null);
  };

  const handlePinBoardItem = (instanceId: string) => {
    playIfAllowed(() => soundEngine.playClick());
    delete freeIdleRef.current[instanceId];
    onUpdateItem(instanceId, { pinned: true });
    setContextMenu(null);
  };

  const handleClearEverythingPinned = () => {
    playIfAllowed(() => soundEngine.playClick());
    onClearAll();
    onClearAllDock?.();
    setShowPinnedList(false);
    setContextMenu(null);
    setSelectedId(null);
  };

  const getMotionClass = (item: PlacedKids3DSticker) => {
    if (item.pose === 'hero' || item.motion === 'hero-spin' || item.motion === 'rocket') {
      return 'kids3d-motion-hero';
    }
    if (item.pose === 'cheer' || item.motion === 'clap' || item.motion === 'jump-cheer') {
      return 'kids3d-motion-clap';
    }
    if (item.motion === 'stars' || item.motion === 'trophy') return 'kids3d-motion-spin';
    if (item.motion === 'surprised') return 'kids3d-motion-zoom';
    if (item.motion === 'heart') return 'kids3d-motion-beat';
    return 'kids3d-motion-float';
  };

  const activeBoardContextItem =
    contextMenu?.type === 'board'
      ? items.find((it) => it.instanceId === contextMenu.instanceId) || null
      : null;
  const activeDockContextItem =
    contextMenu?.type === 'dock'
      ? dockedItems.find((dk) => dk.itemId === contextMenu.itemId) || null
      : null;

  return (
    <>
      {/* Click-away backdrop for context menu */}
      {contextMenu && (
        <div
          className="fixed inset-0 z-[139]"
          onPointerDown={() => setContextMenu(null)}
          onContextMenu={(e) => {
            e.preventDefault();
            setContextMenu(null);
          }}
        />
      )}

      {/* Floating interactive 3D stickers layer */}
      {items.length > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-[122] overflow-hidden"
          style={{ perspective: '1200px' }}
          onPointerDown={() => {
            setSelectedId(null);
            setContextMenu(null);
          }}
        >
          {items.map((item) => {
            const isSelected = selectedId === item.instanceId;
            const tilt = tiltMap[item.instanceId] || { rx: 0, ry: 0 };
            const sizePx = Math.round(118 * item.scale);
            const remainingFreeSec = freeCountdownMap[item.instanceId];

            return (
              <div
                key={item.instanceId}
                dir={isAr ? 'rtl' : 'ltr'}
                onPointerEnter={() => setHoveredId(item.instanceId)}
                onPointerDown={(e) => handlePointerDown(e, item)}
                onPointerMove={(e) => handlePointerMove(e, item)}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={() => handlePointerLeave(item.instanceId)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  clearLongPress();
                  openBoardContextMenu(item.instanceId, e.clientX, e.clientY);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  playIfAllowed(() => soundEngine.playClick());
                  onRemoveItem(item.instanceId);
                }}
                onWheel={(e) => {
                  e.stopPropagation();
                  const delta = e.deltaY < 0 ? 0.1 : -0.1;
                  onUpdateItem(item.instanceId, {
                    scale: clampUnifiedScale(item.scale + delta),
                  });
                }}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 select-none touch-none flex flex-col items-center group cursor-grab active:cursor-grabbing"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transformStyle: 'preserve-3d',
                  zIndex: isSelected ? 128 : 122,
                }}
              >
                {/* Status corner badge: quick unpin when pinned, or free-mode indicator when unpinned */}
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (item.pinned) handleUnpinBoardItem(item.instanceId);
                    else handlePinBoardItem(item.instanceId);
                  }}
                  className={`absolute -top-2 end-0 z-10 flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-black shadow-md border cursor-pointer transition-all ${
                    item.pinned
                      ? 'bg-indigo-600/95 hover:bg-amber-600 text-white border-white/80 opacity-85 group-hover:opacity-100'
                      : 'bg-amber-500/95 hover:bg-indigo-600 text-white border-white/80 opacity-95'
                  }`}
                  title={
                    isAr
                      ? item.pinned
                        ? 'مثبت — انقر لفك التثبيت'
                        : 'حر (غير مثبت) — انقر لتثبيته'
                      : item.pinned
                      ? 'Pinned — click to unpin'
                      : 'Free — click to pin'
                  }
                >
                  {item.pinned ? (
                    <>
                      <Pin className="w-2.5 h-2.5" />
                      <span className="hidden group-hover:inline">{isAr ? 'فك' : 'Unpin'}</span>
                    </>
                  ) : (
                    <>
                      <PinOff className="w-2.5 h-2.5" />
                      <span>
                        {isAr ? 'حر' : 'Free'}
                        {typeof remainingFreeSec === 'number' && remainingFreeSec < FREE_AUTO_CLOSE_SECONDS
                          ? ` ${remainingFreeSec}ث`
                          : ''}
                      </span>
                    </>
                  )}
                </button>

                {/* 3D tilted cutout wrapper — zero opaque box */}
                <div
                  className="transition-transform duration-150 ease-out kids3d-enter"
                  style={{
                    width: `${sizePx}px`,
                    height: `${sizePx}px`,
                    transform: `perspective(1000px) rotate(${item.rotation}deg) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <div
                    className={`w-full h-full ${getMotionClass(item)}`}
                    style={{
                      filter:
                        'drop-shadow(0 14px 20px rgba(15,23,42,0.28)) drop-shadow(0 3px 6px rgba(255,255,255,0.25))',
                    }}
                  >
                    <Kids3DSvgArt
                      itemId={item.itemId}
                      pose={item.pose}
                      customDataUrl={item.customDataUrl}
                      alt={isAr ? item.nameAr : item.nameEn}
                    />
                  </div>
                </div>

                {/* Soft dynamic grounded shadow */}
                <div
                  className="pointer-events-none -mt-2 rounded-full bg-slate-950/28 dark:bg-black/50 blur-sm kids3d-shadow-pulse"
                  style={{
                    width: `${Math.round(sizePx * 0.62)}px`,
                    height: `${Math.max(8, Math.round(sizePx * 0.12))}px`,
                  }}
                />

                {/* Unified Element Size, Rotation, Pin/Unpin, Pose & Delete Floating Bar */}
                <div
                  className={`mt-1.5 transition-opacity ${
                    isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto'
                  }`}
                >
                  <UnifiedElementControls
                    language={language}
                    numeralMode={numeralMode}
                    scale={item.scale}
                    minScale={MIN_UNIFIED_SCALE}
                    maxScale={MAX_UNIFIED_SCALE}
                    defaultScale={item.isCharacter ? 1.15 : 1.05}
                    rotation={item.rotation}
                    pinned={item.pinned}
                    onChangeScale={(nextScale) => onUpdateItem(item.instanceId, { scale: nextScale })}
                    onResetScale={() =>
                      onUpdateItem(item.instanceId, {
                        scale: item.isCharacter ? 1.15 : 1.05,
                        rotation: 0,
                      })
                    }
                    onChangeRotation={(nextRot) => onUpdateItem(item.instanceId, { rotation: nextRot })}
                    onTogglePin={() =>
                      item.pinned
                        ? handleUnpinBoardItem(item.instanceId)
                        : handlePinBoardItem(item.instanceId)
                    }
                    onDelete={() => {
                      playIfAllowed(() => soundEngine.playClick());
                      onRemoveItem(item.instanceId);
                    }}
                    extraControls={
                      <>
                        {item.isCharacter &&
                          POSE_CHIPS.map((pc) => (
                            <button
                              key={pc.id}
                              type="button"
                              onClick={() => {
                                playIfAllowed(() => soundEngine.playClick());
                                onUpdateItem(item.instanceId, { pose: pc.id });
                              }}
                              className={`px-1.5 py-0.5 rounded-lg cursor-pointer ${
                                item.pose === pc.id
                                  ? 'bg-amber-500 text-white'
                                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                              title={isAr ? pc.ar : pc.en}
                            >
                              {pc.emoji}
                            </button>
                          ))}
                        <button
                          type="button"
                          onClick={() => {
                            playIfAllowed(() => soundEngine.playClick());
                            onDockItem(item);
                          }}
                          className="p-1 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 cursor-pointer"
                          title={isAr ? 'تثبيت في الشريط السفلي' : 'Pin to bottom dock'}
                        >
                          <ArrowDownToLine className="w-3 h-3" />
                        </button>
                      </>
                    }
                  />
                </div>
              </div>
            );
          })}

          {/* Floating compact "Clear All" pill when 2+ stickers are on board */}
          {items.length >= 2 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                playIfAllowed(() => soundEngine.playClick());
                onClearAll();
              }}
              className="pointer-events-auto fixed top-16 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-rose-600/95 hover:bg-rose-700 text-white text-[11px] font-black shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>{isAr ? `مسح كل ستيكرات 3D (${items.length})` : `Clear All 3D (${items.length})`}</span>
            </button>
          )}
        </div>
      )}

      {/* Right-click / Long-press Context Menu for Board or Dock Sticker */}
      {contextMenu && (activeBoardContextItem || activeDockContextItem) && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          className="fixed z-[140] w-52 rounded-2xl bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl border border-slate-200 dark:border-slate-700 shadow-2xl p-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-black text-slate-500 dark:text-slate-400 border-b border-slate-200/70 dark:border-slate-800 truncate">
            {activeBoardContextItem
              ? isAr
                ? activeBoardContextItem.nameAr
                : activeBoardContextItem.nameEn
              : isAr
              ? activeDockContextItem!.nameAr
              : activeDockContextItem!.nameEn}
          </div>

          {activeBoardContextItem && (
            <div className="pt-1 space-y-0.5">
              <button
                type="button"
                onClick={() =>
                  activeBoardContextItem.pinned
                    ? handleUnpinBoardItem(activeBoardContextItem.instanceId)
                    : handlePinBoardItem(activeBoardContextItem.instanceId)
                }
                className="w-full px-2.5 py-2 rounded-xl flex items-center gap-2 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-700 dark:text-amber-300 cursor-pointer text-start"
              >
                {activeBoardContextItem.pinned ? (
                  <>
                    <PinOff className="w-3.5 h-3.5" />
                    <span>{isAr ? 'فك التثبيت' : 'Unpin'}</span>
                  </>
                ) : (
                  <>
                    <Pin className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تثبيت على السبورة' : 'Pin to board'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playIfAllowed(() => soundEngine.playClick());
                  onDockItem(activeBoardContextItem);
                  setContextMenu(null);
                }}
                className="w-full px-2.5 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 cursor-pointer text-start"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>{isAr ? 'تثبيت في الشريط السفلي' : 'Pin to bottom dock'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playIfAllowed(() => soundEngine.playClick());
                  onRemoveItem(activeBoardContextItem.instanceId);
                  setContextMenu(null);
                }}
                className="w-full px-2.5 py-2 rounded-xl flex items-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-300 cursor-pointer text-start"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'حذف' : 'Delete'}</span>
              </button>

              {items.length >= 2 && (
                <button
                  type="button"
                  onClick={handleClearEverythingPinned}
                  className="w-full px-2.5 py-1.5 rounded-xl flex items-center gap-2 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-200 cursor-pointer border-t border-slate-200/70 dark:border-slate-800 mt-1 pt-2 text-start"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مسح الكل' : 'Clear All'}</span>
                </button>
              )}
            </div>
          )}

          {activeDockContextItem && (
            <div className="pt-1 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onSpawnFromDock(activeDockContextItem);
                  setContextMenu(null);
                }}
                className="w-full px-2.5 py-2 rounded-xl flex items-center gap-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 cursor-pointer text-start"
              >
                <Pin className="w-3.5 h-3.5" />
                <span>{isAr ? 'إظهار على السبورة' : 'Show on board'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playIfAllowed(() => soundEngine.playClick());
                  onRemoveFromDock(activeDockContextItem.itemId);
                  setContextMenu(null);
                }}
                className="w-full px-2.5 py-2 rounded-xl flex items-center gap-2 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-700 dark:text-amber-300 cursor-pointer text-start"
              >
                <PinOff className="w-3.5 h-3.5" />
                <span>{isAr ? 'فك التثبيت من الشريط' : 'Unpin from dock'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sleek Bottom Dock Bar + Pinned Stickers Manager List */}
      {(dockedItems.length > 0 || pinnedBoardItems.length > 0) && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className="fixed bottom-20 end-3 z-[119] flex flex-col items-end gap-2 max-w-[90vw]"
        >
          {/* Compact Popover List: Currently Pinned Stickers */}
          {showPinnedList && (
            <div className="w-72 sm:w-80 rounded-2xl bg-white/97 dark:bg-slate-900/97 backdrop-blur-xl border border-amber-300/90 dark:border-amber-700/80 shadow-2xl p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 dark:text-slate-100">
                  <Pin className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {isAr
                      ? `الستيكرات المثبتة حاليًا (${totalPinnedCount})`
                      : `Pinned Stickers (${totalPinnedCount})`}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleClearEverythingPinned}
                    className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-[10px] font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                    <span>{isAr ? 'مسح الكل' : 'Clear All'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPinnedList(false)}
                    className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                    title={isAr ? 'إغلاق' : 'Close'}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-1.5 pe-0.5">
                {pinnedBoardItems.map((it) => (
                  <div
                    key={it.instanceId}
                    className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70"
                  >
                    <div className="w-8 h-8 shrink-0">
                      <Kids3DSvgArt
                        itemId={it.itemId}
                        pose={it.pose}
                        customDataUrl={it.customDataUrl}
                        alt={isAr ? it.nameAr : it.nameEn}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-black text-slate-800 dark:text-slate-100 truncate">
                        {isAr ? it.nameAr : it.nameEn}
                      </div>
                      <div className="text-[9.5px] font-bold text-indigo-600 dark:text-indigo-400">
                        {isAr ? 'مثبت على السبورة' : 'Pinned on board'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnpinBoardItem(it.instanceId)}
                      className="px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 border border-amber-300/80 dark:border-amber-700/70 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold whitespace-nowrap cursor-pointer"
                    >
                      {isAr ? 'إلغاء التثبيت' : 'Unpin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playIfAllowed(() => soundEngine.playClick());
                        onRemoveItem(it.instanceId);
                      }}
                      className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                      title={isAr ? 'حذف' : 'Delete'}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {dockedItems.map((dk) => (
                  <div
                    key={dk.itemId}
                    className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70"
                  >
                    <div className="w-8 h-8 shrink-0">
                      <Kids3DSvgArt
                        itemId={dk.itemId}
                        pose={dk.pose}
                        customDataUrl={dk.customDataUrl}
                        alt={isAr ? dk.nameAr : dk.nameEn}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-black text-slate-800 dark:text-slate-100 truncate">
                        {isAr ? dk.nameAr : dk.nameEn}
                      </div>
                      <div className="text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400">
                        {isAr ? 'مثبت بالشريط السفلي' : 'Pinned to dock'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playIfAllowed(() => soundEngine.playClick());
                        onRemoveFromDock(dk.itemId);
                      }}
                      className="px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 border border-amber-300/80 dark:border-amber-700/70 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold whitespace-nowrap cursor-pointer"
                    >
                      {isAr ? 'إلغاء التثبيت' : 'Unpin'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Dock Strip */}
          <div className="flex items-center gap-1 px-2 py-1.5 rounded-2xl bg-white/94 dark:bg-slate-900/94 backdrop-blur-xl border border-amber-300/80 dark:border-amber-700/70 shadow-xl max-w-[65vw] overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => {
                playIfAllowed(() => soundEngine.playClick());
                setShowPinnedList((v) => !v);
              }}
              className={`px-2 py-1.5 rounded-xl flex items-center gap-1 text-[10.5px] font-black whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                showPinnedList
                  ? 'bg-amber-500 text-white'
                  : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 hover:bg-amber-100'
              }`}
              title={isAr ? 'إدارة الستيكرات المثبتة حاليًا' : 'Manage pinned stickers'}
            >
              <Pin className="w-3 h-3" />
              <span>{isAr ? `المثبتة (${totalPinnedCount})` : `Pinned (${totalPinnedCount})`}</span>
              <ChevronUp className={`w-3 h-3 transition-transform ${showPinnedList ? 'rotate-180' : ''}`} />
            </button>

            {dockedItems.map((dk) => (
              <div
                key={dk.itemId}
                className="relative group shrink-0"
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openDockContextMenu(dk.itemId, e.clientX, e.clientY);
                }}
              >
                <button
                  type="button"
                  onClick={() => onSpawnFromDock(dk)}
                  className="w-10 h-10 p-0.5 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-transform hover:-translate-y-1 active:scale-95 cursor-pointer"
                  title={isAr ? `إظهار: ${dk.nameAr} (انقر باليمين لإلغاء التثبيت)` : `Show: ${dk.nameEn} (right-click to unpin)`}
                >
                  <Kids3DSvgArt
                    itemId={dk.itemId}
                    pose={dk.pose}
                    customDataUrl={dk.customDataUrl}
                    alt={isAr ? dk.nameAr : dk.nameEn}
                  />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playIfAllowed(() => soundEngine.playClick());
                    onRemoveFromDock(dk.itemId);
                  }}
                  className="absolute -top-1 -end-1 w-4.5 h-4.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-sm opacity-80 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title={isAr ? 'إلغاء التثبيت من الشريط' : 'Unpin from dock'}
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

