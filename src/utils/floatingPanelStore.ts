export type FloatingPanelTier = 'toolbar' | 'popover' | 'modal';
export type PanelAlignMode = 'left' | 'center' | 'right';

export interface PersistedPanelLayout {
  x: number;
  y: number;
  width?: number | null;
  height?: number | null;
  collapsed?: boolean;
  maximized?: boolean;
}

const STORAGE_KEY = 'rhs_whiteboard_panels_v1';
const LEGACY_KEYS = ['rhs_bead_counter_pos_v1', 'rhs_pdf_companion_layout_v1'];

export const PANEL_RESET_EVENT = 'rhs-floating-panels-reset';
export const PANEL_FOCUS_EVENT = 'rhs-floating-panels-focus';
export const PANEL_ALIGN_EVENT = 'rhs-floating-panels-align';

const TIER_BOUNDS: Record<FloatingPanelTier, { base: number; max: number }> = {
  toolbar: { base: 40, max: 59 },
  popover: { base: 160, max: 179 },
  modal: { base: 220, max: 239 },
};

const tierCounters: Record<FloatingPanelTier, number> = {
  toolbar: TIER_BOUNDS.toolbar.base,
  popover: TIER_BOUNDS.popover.base,
  modal: TIER_BOUNDS.modal.base,
};

const panelZIndices = new Map<string, number>();

function readAllLayouts(): Record<string, PersistedPanelLayout> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, PersistedPanelLayout>;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function writeAllLayouts(map: Record<string, PersistedPanelLayout>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

export function loadPanelLayout(panelId?: string): PersistedPanelLayout | null {
  if (!panelId) return null;
  const all = readAllLayouts();
  const entry = all[panelId];
  if (!entry || typeof entry !== 'object') return null;
  return {
    x: typeof entry.x === 'number' && Number.isFinite(entry.x) ? entry.x : 0,
    y: typeof entry.y === 'number' && Number.isFinite(entry.y) ? entry.y : 0,
    width: typeof entry.width === 'number' && Number.isFinite(entry.width) && entry.width > 0 ? entry.width : null,
    height: typeof entry.height === 'number' && Number.isFinite(entry.height) && entry.height > 0 ? entry.height : null,
    collapsed: Boolean(entry.collapsed),
    maximized: Boolean(entry.maximized),
  };
}

export function savePanelLayout(panelId: string | undefined, layout: PersistedPanelLayout): void {
  if (!panelId) return;
  const all = readAllLayouts();
  const isDefault =
    layout.x === 0 &&
    layout.y === 0 &&
    (layout.width == null || layout.width <= 0) &&
    (layout.height == null || layout.height <= 0) &&
    !layout.collapsed &&
    !layout.maximized;

  if (isDefault) {
    if (panelId in all) {
      delete all[panelId];
      writeAllLayouts(all);
    }
    return;
  }

  all[panelId] = {
    x: Math.round(layout.x),
    y: Math.round(layout.y),
    width: layout.width != null ? Math.round(layout.width) : null,
    height: layout.height != null ? Math.round(layout.height) : null,
    collapsed: Boolean(layout.collapsed),
    maximized: Boolean(layout.maximized),
  };
  writeAllLayouts(all);
}

export function resetAllPanelLayouts(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    LEGACY_KEYS.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }

  tierCounters.toolbar = TIER_BOUNDS.toolbar.base;
  tierCounters.popover = TIER_BOUNDS.popover.base;
  tierCounters.modal = TIER_BOUNDS.modal.base;
  panelZIndices.clear();

  window.dispatchEvent(new CustomEvent(PANEL_RESET_EVENT));
}

export function getPanelZIndex(panelId: string | undefined, tier: FloatingPanelTier = 'popover'): number {
  const bounds = TIER_BOUNDS[tier];
  if (!panelId) return bounds.base;
  return panelZIndices.get(panelId) ?? bounds.base;
}

export function bringPanelToFront(panelId: string | undefined, tier: FloatingPanelTier = 'popover'): number {
  const bounds = TIER_BOUNDS[tier];
  if (!panelId) return bounds.base;

  const current = panelZIndices.get(panelId) ?? bounds.base;
  const topInTier = tierCounters[tier];
  if (current === topInTier && current > bounds.base) {
    return current;
  }

  let next = topInTier + 1;
  if (next > bounds.max) {
    // Renormalize existing entries in this tier so z-index never leaks into upper tiers
    const tierEntries: Array<[string, number]> = [];
    panelZIndices.forEach((z, id) => {
      if (z >= bounds.base && z <= bounds.max && id !== panelId) {
        tierEntries.push([id, z]);
      }
    });
    tierEntries.sort((a, b) => a[1] - b[1]);
    let cursor = bounds.base;
    for (const [id] of tierEntries) {
      panelZIndices.set(id, cursor);
      cursor = Math.min(bounds.max - 1, cursor + 1);
    }
    next = Math.min(bounds.max, cursor + 1);
  }

  tierCounters[tier] = next;
  panelZIndices.set(panelId, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PANEL_FOCUS_EVENT, { detail: { panelId, tier, zIndex: next } }));
  }
  return next;
}
