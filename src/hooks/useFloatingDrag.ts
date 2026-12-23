import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  bringPanelToFront,
  FloatingPanelTier,
  getPanelZIndex,
  loadPanelLayout,
  PANEL_ALIGN_EVENT,
  PANEL_FOCUS_EVENT,
  PANEL_RESET_EVENT,
  PanelAlignMode,
  savePanelLayout,
} from '../utils/floatingPanelStore';

export interface DragOffset {
  x: number;
  y: number;
}

export interface PanelSize {
  width: number | null;
  height: number | null;
}

export interface UseFloatingDragOptions {
  panelId?: string;
  tier?: FloatingPanelTier;
  persistCollapsed?: boolean;
}

/**
 * Reads device safe-area insets (notch, Dynamic Island, gesture home indicator)
 * exposed as CSS custom properties on :root, ensuring at least 8px margin on every edge.
 */
function getSafeViewportMargins(): { top: number; bottom: number; left: number; right: number } {
  const base = 8;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { top: base, bottom: base, left: base, right: base };
  }
  const style = window.getComputedStyle(document.documentElement);
  const parsePx = (prop: string) => {
    const val = parseFloat(style.getPropertyValue(prop));
    return Number.isFinite(val) && val > 0 ? Math.ceil(val) : 0;
  };
  return {
    top: base + parsePx('--safe-top'),
    bottom: base + parsePx('--safe-bottom'),
    left: base + parsePx('--safe-left'),
    right: base + parsePx('--safe-right'),
  };
}

/**
 * Reusable pointer-drag hook for floating toolbars, docks, and popovers.
 * Supports optional localStorage persistence, viewport clamping, dynamic z-index
 * bring-to-front on touch/pointerdown, and global Reset Panels events.
 */
export function useFloatingDrag(
  initialOffset: DragOffset = { x: 0, y: 0 },
  options?: UseFloatingDragOptions
) {
  const panelId = options?.panelId;
  const tier = options?.tier ?? 'toolbar';
  const persistCollapsed = options?.persistCollapsed ?? false;

  const [offset, setOffset] = useState<DragOffset>(() => {
    const saved = loadPanelLayout(panelId);
    if (saved) return { x: saved.x, y: saved.y };
    return initialOffset;
  });
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (!persistCollapsed) return false;
    const saved = loadPanelLayout(panelId);
    return Boolean(saved?.collapsed);
  });
  const [dragging, setDragging] = useState(false);
  const [zIndex, setZIndex] = useState<number>(() => getPanelZIndex(panelId, tier));

  const containerRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(offset);
  offsetRef.current = offset;
  const collapsedRef = useRef(collapsed);
  collapsedRef.current = collapsed;

  const persistState = useCallback(
    (nextOffset: DragOffset, nextCollapsed: boolean) => {
      if (!panelId) return;
      const existing = loadPanelLayout(panelId);
      savePanelLayout(panelId, {
        x: nextOffset.x,
        y: nextOffset.y,
        width: existing?.width ?? null,
        height: existing?.height ?? null,
        collapsed: persistCollapsed ? nextCollapsed : false,
        maximized: existing?.maximized ?? false,
      });
    },
    [panelId, persistCollapsed]
  );

  const bringToFront = useCallback(() => {
    if (!panelId) return;
    const nextZ = bringPanelToFront(panelId, tier);
    setZIndex(nextZ);
  }, [panelId, tier]);

  // Listen to global z-index focus & Reset Panels events
  useEffect(() => {
    if (!panelId) return;
    const onFocus = (e: Event) => {
      const detail = (e as CustomEvent<{ panelId?: string; zIndex?: number }>).detail;
      if (detail?.panelId === panelId && typeof detail.zIndex === 'number') {
        setZIndex(detail.zIndex);
      }
    };
    const onReset = () => {
      setOffset(initialOffset);
      setCollapsed(false);
      setZIndex(getPanelZIndex(panelId, tier));
    };
    window.addEventListener(PANEL_FOCUS_EVENT, onFocus);
    window.addEventListener(PANEL_RESET_EVENT, onReset);
    return () => {
      window.removeEventListener(PANEL_FOCUS_EVENT, onFocus);
      window.removeEventListener(PANEL_RESET_EVENT, onReset);
    };
  }, [panelId, tier, initialOffset]);

  const clampToViewport = useCallback((nextX: number, nextY: number, dxFromCur: number, dyFromCur: number) => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return { x: nextX, y: nextY };
    const rect = el.getBoundingClientRect();
    const vw = window.visualViewport?.width ?? window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const m = getSafeViewportMargins();
    const minLeft = m.left;
    const maxLeft = rect.width <= vw - m.left - m.right ? vw - rect.width - m.right : m.left;
    const minTop = m.top;
    const maxTop = rect.height <= vh - m.top - m.bottom ? vh - rect.height - m.bottom : m.top;

    const targetLeft = rect.left + dxFromCur;
    const targetTop = rect.top + dyFromCur;

    let clampedX = nextX;
    let clampedY = nextY;
    if (targetLeft < minLeft) clampedX += minLeft - targetLeft;
    else if (targetLeft > maxLeft) clampedX += maxLeft - targetLeft;

    if (targetTop < minTop) clampedY += minTop - targetTop;
    else if (targetTop > maxTop) clampedY += maxTop - targetTop;

    return { x: Math.round(clampedX), y: Math.round(clampedY) };
  }, []);

  // Re-clamp on mount, window resize, orientation change, and mobile virtual keyboard resize
  useEffect(() => {
    const onResize = () => {
      setOffset((prev) => {
        const el = containerRef.current;
        if (!el) return prev;
        const rect = el.getBoundingClientRect();
        const vw = window.visualViewport?.width ?? window.innerWidth;
        const vh = window.visualViewport?.height ?? window.innerHeight;
        const m = getSafeViewportMargins();
        const isOut =
          rect.top < m.top ||
          rect.bottom > vh - m.bottom ||
          rect.left < m.left ||
          rect.right > vw - m.right;
        if (!isOut) return prev;
        return clampToViewport(prev.x, prev.y, 0, 0);
      });
    };
    const raf = window.requestAnimationFrame(onResize);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
    };
  }, [clampToViewport]);

  const startDrag = useCallback(
    (e: React.PointerEvent, allowInteractiveChildren = false) => {
      bringToFront();
      if (!allowInteractiveChildren && isInteractiveTarget(e.target)) {
        return;
      }
      e.stopPropagation();
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = offsetRef.current.x;
      const origY = offsetRef.current.y;
      let hasMoved = false;
      let latest = offsetRef.current;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!hasMoved && Math.hypot(dx, dy) < 3) return;
        if (!hasMoved) {
          hasMoved = true;
          setDragging(true);
        }
        const desiredX = origX + dx;
        const desiredY = origY + dy;
        const clamped = clampToViewport(
          desiredX,
          desiredY,
          desiredX - offsetRef.current.x,
          desiredY - offsetRef.current.y
        );
        latest = clamped;
        setOffset(clamped);
      };

      const onUp = () => {
        if (hasMoved) {
          setDragging(false);
          persistState(latest, collapsedRef.current);
        }
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [bringToFront, clampToViewport, persistState]
  );

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      persistState(offsetRef.current, next);
      return next;
    });
  }, [persistState]);

  const resetPosition = useCallback(() => {
    setOffset(initialOffset);
    setCollapsed(false);
    persistState(initialOffset, false);
  }, [initialOffset, persistState]);

  return {
    containerRef,
    offset,
    dragging,
    collapsed,
    setCollapsed,
    toggleCollapsed,
    zIndex,
    bringToFront,
    startDrag,
    resetPosition,
    isMoved: offset.x !== initialOffset.x || offset.y !== initialOffset.y,
  };
}

export type PanelAnchorX = 'center' | 'start' | 'end';
export type PanelAnchorY = 'top' | 'center' | 'bottom';

export interface UseFloatingPanelOptions {
  panelId: string;
  tier?: FloatingPanelTier;
  anchorX?: PanelAnchorX;
  anchorY?: PanelAnchorY;
  rtl?: boolean;
  minWidth?: number;
  minHeight?: number;
  maxWidthCap?: number;
  maxHeightCap?: number;
  persistCollapsed?: boolean;
  defaultSize?: { width?: number | null; height?: number | null };
  initialOffset?: DragOffset;
  /** Re-clamp trigger when panel visibility turns on */
  visible?: boolean;
}

/**
 * Full floating window controller supporting:
 * - Smooth Pointer-Event Drag & Drop with boundary clamping
 * - Smooth corner Resize with edge-pinning math & min/max viewport bounds
 * - Collapse / Minimize to title bar + Maximize / Restore Default Size
 * - Dynamic z-index focus stacking per tier
 * - Automatic localStorage persistence & global Reset Panels support
 */
export function useFloatingPanel(options: UseFloatingPanelOptions) {
  const {
    panelId,
    tier = 'popover',
    anchorX = 'center',
    anchorY = 'bottom',
    rtl = false,
    minWidth = 280,
    minHeight = 160,
    maxWidthCap,
    maxHeightCap,
    persistCollapsed = false,
    defaultSize,
    initialOffset = { x: 0, y: 0 },
    visible = true,
  } = options;

  const [offset, setOffset] = useState<DragOffset>(() => {
    const saved = loadPanelLayout(panelId);
    return saved ? { x: saved.x, y: saved.y } : initialOffset;
  });

  const [size, setSize] = useState<PanelSize>(() => {
    const saved = loadPanelLayout(panelId);
    if (saved && (saved.width != null || saved.height != null)) {
      return { width: saved.width ?? null, height: saved.height ?? null };
    }
    return { width: defaultSize?.width ?? null, height: defaultSize?.height ?? null };
  });

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (!persistCollapsed) return false;
    return Boolean(loadPanelLayout(panelId)?.collapsed);
  });

  const [maximized, setMaximized] = useState<boolean>(() => {
    return Boolean(loadPanelLayout(panelId)?.maximized);
  });

  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [zIndex, setZIndex] = useState<number>(() => getPanelZIndex(panelId, tier));

  const containerRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(offset);
  offsetRef.current = offset;
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const collapsedRef = useRef(collapsed);
  collapsedRef.current = collapsed;
  const maximizedRef = useRef(maximized);
  maximizedRef.current = maximized;

  const persistAll = useCallback(
    (nextOffset: DragOffset, nextSize: PanelSize, nextCollapsed: boolean, nextMaximized: boolean) => {
      savePanelLayout(panelId, {
        x: nextOffset.x,
        y: nextOffset.y,
        width: nextSize.width,
        height: nextSize.height,
        collapsed: persistCollapsed ? nextCollapsed : false,
        maximized: nextMaximized,
      });
    },
    [panelId, persistCollapsed]
  );

  const bringToFront = useCallback(() => {
    const nextZ = bringPanelToFront(panelId, tier);
    setZIndex(nextZ);
  }, [panelId, tier]);

  // Bring to front automatically whenever panel opens
  useEffect(() => {
    if (visible) {
      bringToFront();
    }
  }, [visible, bringToFront]);

  // Listen for peer focus & global Reset Panels
  useEffect(() => {
    const onFocus = (e: Event) => {
      const detail = (e as CustomEvent<{ panelId?: string; zIndex?: number }>).detail;
      if (detail?.panelId === panelId && typeof detail.zIndex === 'number') {
        setZIndex(detail.zIndex);
      }
    };
    const onReset = () => {
      setOffset(initialOffset);
      setSize({ width: defaultSize?.width ?? null, height: defaultSize?.height ?? null });
      setCollapsed(false);
      setMaximized(false);
      setZIndex(getPanelZIndex(panelId, tier));
    };
    window.addEventListener(PANEL_FOCUS_EVENT, onFocus);
    window.addEventListener(PANEL_RESET_EVENT, onReset);
    return () => {
      window.removeEventListener(PANEL_FOCUS_EVENT, onFocus);
      window.removeEventListener(PANEL_RESET_EVENT, onReset);
    };
  }, [panelId, tier, initialOffset, defaultSize?.width, defaultSize?.height]);

  const clampToViewport = useCallback(
    (nextX: number, nextY: number, dxFromCur: number, dyFromCur: number) => {
      const el = containerRef.current;
      if (!el || typeof window === 'undefined') return { x: nextX, y: nextY };
      const rect = el.getBoundingClientRect();
      const vw = window.visualViewport?.width ?? window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const m = getSafeViewportMargins();
      const minLeft = m.left;
      const maxLeft = rect.width <= vw - m.left - m.right ? vw - rect.width - m.right : m.left;
      const minTop = m.top;
      const maxTop = rect.height <= vh - m.top - m.bottom ? vh - rect.height - m.bottom : m.top;

      const targetLeft = rect.left + dxFromCur;
      const targetTop = rect.top + dyFromCur;

      let clampedX = nextX;
      let clampedY = nextY;
      if (targetLeft < minLeft) clampedX += minLeft - targetLeft;
      else if (targetLeft > maxLeft) clampedX += maxLeft - targetLeft;

      if (targetTop < minTop) clampedY += minTop - targetTop;
      else if (targetTop > maxTop) clampedY += maxTop - targetTop;

      return { x: Math.round(clampedX), y: Math.round(clampedY) };
    },
    []
  );

  // Stamp panel ID on container element so header controls can trigger alignment cleanly
  useEffect(() => {
    if (!visible) return;
    if (containerRef.current) {
      containerRef.current.dataset.floatingPanelId = panelId;
    }
  }, [panelId, visible]);

  const alignPanel = useCallback(
    (align: PanelAlignMode) => {
      bringToFront();
      const el = containerRef.current;
      if (!el || typeof window === 'undefined') return;
      if (maximizedRef.current) {
        setMaximized(false);
      }
      const rect = el.getBoundingClientRect();
      const vw = window.visualViewport?.width ?? window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const m = getSafeViewportMargins();
      const usableW = vw - m.left - m.right;
      const usableH = vh - m.top - m.bottom;

      let targetLeft = m.left;
      if (align === 'center') {
        targetLeft = rect.width <= usableW ? m.left + (usableW - rect.width) / 2 : m.left;
      } else if (align === 'right') {
        targetLeft = rect.width <= usableW ? vw - rect.width - m.right : m.left;
      } else {
        targetLeft = m.left;
      }

      const deltaX = targetLeft - rect.left;
      let targetTop = rect.top;
      const maxTop = rect.height <= usableH ? vh - rect.height - m.bottom : m.top;
      if (targetTop < m.top) targetTop = m.top;
      else if (targetTop > maxTop) targetTop = maxTop;
      const deltaY = targetTop - rect.top;

      const nextOffset = {
        x: Math.round(offsetRef.current.x + deltaX),
        y: Math.round(offsetRef.current.y + deltaY),
      };
      setOffset(nextOffset);
      persistAll(nextOffset, sizeRef.current, collapsedRef.current, false);
    },
    [bringToFront, persistAll]
  );

  // Listen for quick-align commands targeting this panel
  useEffect(() => {
    const onAlign = (e: Event) => {
      const detail = (e as CustomEvent<{ panelId?: string; align?: PanelAlignMode }>).detail;
      if (detail?.panelId === panelId && detail.align) {
        alignPanel(detail.align);
      }
    };
    window.addEventListener(PANEL_ALIGN_EVENT, onAlign);
    return () => window.removeEventListener(PANEL_ALIGN_EVENT, onAlign);
  }, [panelId, alignPanel]);

  // Re-clamp on visibility change, resize, orientation change & mobile keyboard resize so no panel edge ever clips offscreen
  useEffect(() => {
    if (!visible) return;
    const ensureInBounds = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vw = window.visualViewport?.width ?? window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const m = getSafeViewportMargins();
      const usableW = Math.max(200, vw - m.left - m.right);
      const usableH = Math.max(120, vh - m.top - m.bottom);

      setSize((prevSize) => {
        const nextW =
          prevSize.width != null
            ? Math.max(Math.min(minWidth, usableW), Math.min(usableW, prevSize.width))
            : null;
        const nextH =
          prevSize.height != null
            ? Math.max(Math.min(minHeight, usableH), Math.min(usableH, prevSize.height))
            : null;
        if (nextW === prevSize.width && nextH === prevSize.height) return prevSize;
        return { width: nextW, height: nextH };
      });

      setOffset((prev) => {
        const isOut =
          rect.top < m.top ||
          rect.bottom > vh - m.bottom ||
          rect.left < m.left ||
          rect.right > vw - m.right;
        if (!isOut) return prev;
        return clampToViewport(prev.x, prev.y, 0, 0);
      });
    };

    const raf = window.requestAnimationFrame(ensureInBounds);
    const timer = window.setTimeout(ensureInBounds, 140);
    window.addEventListener('resize', ensureInBounds);
    window.addEventListener('orientationchange', ensureInBounds);
    window.visualViewport?.addEventListener('resize', ensureInBounds);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', ensureInBounds);
      window.removeEventListener('orientationchange', ensureInBounds);
      window.visualViewport?.removeEventListener('resize', ensureInBounds);
    };
  }, [visible, clampToViewport, minWidth, minHeight, collapsed, maximized]);

  const startDrag = useCallback(
    (e: React.PointerEvent, allowInteractiveChildren = false) => {
      bringToFront();
      if (maximizedRef.current) return;
      if (!allowInteractiveChildren && isInteractiveTarget(e.target)) {
        return;
      }
      e.stopPropagation();
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = offsetRef.current.x;
      const origY = offsetRef.current.y;
      let hasMoved = false;
      let latest = offsetRef.current;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!hasMoved && Math.hypot(dx, dy) < 3) return;
        if (!hasMoved) {
          hasMoved = true;
          setDragging(true);
        }
        const desiredX = origX + dx;
        const desiredY = origY + dy;
        const clamped = clampToViewport(
          desiredX,
          desiredY,
          desiredX - offsetRef.current.x,
          desiredY - offsetRef.current.y
        );
        latest = clamped;
        setOffset(clamped);
      };

      const onUp = () => {
        if (hasMoved) {
          setDragging(false);
          persistAll(latest, sizeRef.current, collapsedRef.current, maximizedRef.current);
        }
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [bringToFront, clampToViewport, persistAll]
  );

  const startResize = useCallback(
    (e: React.PointerEvent, horizontalDir?: 'right' | 'left') => {
      e.stopPropagation();
      e.preventDefault();
      bringToFront();

      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const hDir = horizontalDir ?? (rtl ? 'left' : 'right');
      const startX = e.clientX;
      const startY = e.clientY;
      const origW = sizeRef.current.width ?? rect.width;
      const origH = sizeRef.current.height ?? rect.height;
      const origX = offsetRef.current.x;
      const origY = offsetRef.current.y;

      const effectiveMinW = Math.min(minWidth, vw - 16);
      const effectiveMinH = Math.min(minHeight, vh - 16);
      const effectiveMaxW = Math.min(vw - 16, maxWidthCap ?? vw - 16);
      const effectiveMaxH = Math.min(vh - 16, maxHeightCap ?? vh - 16);

      if (maximizedRef.current) {
        setMaximized(false);
      }
      if (collapsedRef.current) {
        setCollapsed(false);
      }

      setResizing(true);
      let latestSize: PanelSize = { width: origW, height: origH };
      let latestOffset: DragOffset = { x: origX, y: origY };

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;

        const rawW = hDir === 'right' ? origW + dx : origW - dx;
        const rawH = origH + dy;

        const nextW = Math.round(Math.max(effectiveMinW, Math.min(effectiveMaxW, rawW)));
        const nextH = Math.round(Math.max(effectiveMinH, Math.min(effectiveMaxH, rawH)));
        const dw = nextW - origW;
        const dh = nextH - origH;

        let nextX = origX;
        if (anchorX === 'center') {
          nextX = origX + (hDir === 'right' ? dw / 2 : -dw / 2);
        } else if (anchorX === 'end') {
          nextX = origX + (hDir === 'right' ? dw : 0);
        } else if (anchorX === 'start') {
          nextX = origX + (hDir === 'left' ? -dw : 0);
        }

        let nextY = origY;
        if (anchorY === 'center') {
          nextY = origY + dh / 2;
        } else if (anchorY === 'bottom') {
          nextY = origY + dh;
        }

        latestSize = { width: nextW, height: nextH };
        latestOffset = { x: Math.round(nextX), y: Math.round(nextY) };
        setSize(latestSize);
        setOffset(latestOffset);
      };

      const onUp = () => {
        setResizing(false);
        const clamped = clampToViewport(latestOffset.x, latestOffset.y, 0, 0);
        latestOffset = clamped;
        setOffset(clamped);
        persistAll(clamped, latestSize, false, false);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [
      anchorX,
      anchorY,
      bringToFront,
      clampToViewport,
      maxHeightCap,
      maxWidthCap,
      minHeight,
      minWidth,
      persistAll,
      rtl,
    ]
  );

  const toggleCollapsed = useCallback(() => {
    bringToFront();
    setCollapsed((prev) => {
      const next = !prev;
      persistAll(offsetRef.current, sizeRef.current, next, maximizedRef.current);
      return next;
    });
  }, [bringToFront, persistAll]);

  const toggleMaximized = useCallback(() => {
    bringToFront();
    setMaximized((prev) => {
      const next = !prev;
      if (next && collapsedRef.current) {
        setCollapsed(false);
      }
      persistAll(offsetRef.current, sizeRef.current, false, next);
      return next;
    });
  }, [bringToFront, persistAll]);

  const resetPanel = useCallback(() => {
    bringToFront();
    const defSize: PanelSize = {
      width: defaultSize?.width ?? null,
      height: defaultSize?.height ?? null,
    };
    setOffset(initialOffset);
    setSize(defSize);
    setCollapsed(false);
    setMaximized(false);
    persistAll(initialOffset, defSize, false, false);
  }, [bringToFront, defaultSize?.height, defaultSize?.width, initialOffset, persistAll]);

  const resetPositionOnly = useCallback(() => {
    bringToFront();
    setOffset(initialOffset);
    persistAll(initialOffset, sizeRef.current, collapsedRef.current, maximizedRef.current);
  }, [bringToFront, initialOffset, persistAll]);

  /**
   * Computes transform + dimensions cleanly for `fixed` centered/anchored popovers & modals.
   */
  const getFloatingStyle = (options?: { baseTransformX?: string; baseTransformY?: string }): React.CSSProperties => {
    if (maximized && typeof window !== 'undefined') {
      const maxW = Math.min(window.innerWidth - 16, maxWidthCap ?? window.innerWidth - 16);
      const maxH = Math.min(window.innerHeight - 16, maxHeightCap ?? window.innerHeight - 16);
      if (collapsed) {
        return {
          position: 'fixed',
          top: '12px',
          left: '50%',
          transform: 'translate3d(-50%, 0, 0)',
          width: `${Math.min(520, maxW)}px`,
          maxWidth: 'calc(100vw - 16px)',
          height: 'auto',
          zIndex,
        };
      }
      return {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate3d(-50%, -50%, 0)',
        width: `${maxW}px`,
        maxWidth: 'calc(100vw - 16px)',
        height: `${maxH}px`,
        maxHeight: 'calc(100dvh - 16px)',
        zIndex,
      };
    }

    const tx = options?.baseTransformX
      ? `calc(${options.baseTransformX} + ${offset.x}px)`
      : `${offset.x}px`;
    const ty = options?.baseTransformY
      ? `calc(${options.baseTransformY} + ${offset.y}px)`
      : `${offset.y}px`;

    const style: React.CSSProperties = {
      transform: `translate3d(${tx}, ${ty}, 0)`,
      maxWidth: '95vw',
      zIndex,
    };

    if (size.width != null) {
      style.width = `${size.width}px`;
    }
    if (collapsed) {
      style.height = 'auto';
    } else {
      style.maxHeight = '85vh';
      if (size.height != null) {
        style.height = `${size.height}px`;
      }
    }

    return style;
  };

  return {
    containerRef,
    offset,
    size,
    dragging,
    resizing,
    collapsed,
    maximized,
    zIndex,
    setCollapsed,
    setMaximized,
    bringToFront,
    alignPanel,
    startDrag,
    startResize,
    toggleCollapsed,
    toggleMaximized,
    resetPanel,
    resetPositionOnly,
    getFloatingStyle,
    isMoved: offset.x !== initialOffset.x || offset.y !== initialOffset.y,
    isCustomized:
      offset.x !== initialOffset.x ||
      offset.y !== initialOffset.y ||
      size.width != null ||
      size.height != null ||
      maximized,
  };
}

/**
 * Helper to check if a pointer event originated on an interactive child element.
 */
export function isInteractiveTarget(target: EventTarget | null): boolean {
  let node = target as Node | null;
  while (node && !(node instanceof Element)) {
    node = node.parentElement;
  }
  if (!node) return false;
  return Boolean(node.closest('button, input, select, textarea, a, label, [data-no-drag]'));
}
