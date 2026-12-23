import {
  BackgroundLayout,
  BoardPage,
  CameraState,
  ClassroomHudState,
  CursorEffectMode,
  GeometryToolState,
  GridDensity,
  ShapeKind,
  ToolType,
} from '../types/whiteboard';
import { Language } from '../i18n';
import { NumeralMode } from './numerals';

const PREFS_KEY = 'rhs_school_prefs_v1';
const DB_NAME = 'rhs_school_board_db';
const DB_VERSION = 2;
const STORE_NAME = 'workspace';
const MEDIA_STORE_NAME = 'media_blobs';
const WORKSPACE_KEY = 'latest';
const FALLBACK_WORKSPACE_KEY = 'rhs_school_board_fallback_v1';

export interface PersistedUiPrefs {
  language?: Language;
  numeralMode?: NumeralMode;
  darkMode?: boolean;
  turboMode?: boolean;
  activeTool?: ToolType;
  activeShape?: ShapeKind;
  shapeFilled?: boolean;
  autoShapeEnabled?: boolean;
  color?: string;
  strokeSize?: number;
  opacity?: number;
  fontSize?: number;
  fontFamily?: string;
  textBgColor?: string;
  textBold?: boolean;
  textItalic?: boolean;
  textUnderline?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  gridDensity?: GridDensity;
  welcomeDismissed?: boolean;
  gridSnapEnabled?: boolean;
  ambientColorFlow?: boolean;
  interactiveThemeId?: string;
  themeMotionEnabled?: boolean;
  themeAmbientAudioEnabled?: boolean;
  themeAudioVolume?: number;
  soundMuted?: boolean;
  cursorMode?: CursorEffectMode;
  cursorEffectScale?: number;
  cursorEffectColor?: string;
}

export interface PersistedBoardWorkspace {
  pages: BoardPage[];
  currentPageIdx: number;
  camera: CameraState;
  rulerState?: GeometryToolState;
  protractorState?: GeometryToolState;
  compassState?: GeometryToolState;
  setSquareState?: GeometryToolState;
  hudState?: ClassroomHudState;
  updatedAt: number;
}

export function loadUiPrefs(): PersistedUiPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PersistedUiPrefs;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveUiPrefs(prefs: PersistedUiPrefs): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

function compactPagesForStorage(pages: BoardPage[], maxHistory = 20): BoardPage[] {
  return pages.map((pg) => {
    const history = Array.isArray(pg.history) && pg.history.length > 0 ? pg.history : [pg.elements || []];
    const safeIndex = Math.max(0, Math.min(pg.historyIndex ?? history.length - 1, history.length - 1));
    const start = Math.max(0, history.length - maxHistory);
    const trimmedHistory = history.slice(start);
    const trimmedIndex = Math.max(0, Math.min(safeIndex - start, trimmedHistory.length - 1));
    return {
      ...pg,
      elements: Array.isArray(pg.elements) ? pg.elements : [],
      history: trimmedHistory,
      historyIndex: trimmedIndex,
    };
  });
}

function openBoardDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
      if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
        db.createObjectStore(MEDIA_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function saveBoardMediaBlob(mediaId: string, blob: Blob): Promise<void> {
  try {
    const db = await openBoardDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
      const store = tx.objectStore(MEDIA_STORE_NAME);
      store.put(blob, mediaId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error('Failed to save media blob'));
      };
    });
  } catch {
    // Ignore IDB media store failure cleanly
  }
}

async function loadBoardMediaBlob(mediaId: string): Promise<Blob | null> {
  try {
    const db = await openBoardDb();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readonly');
      const store = tx.objectStore(MEDIA_STORE_NAME);
      const req = store.get(mediaId);
      req.onsuccess = () => {
        db.close();
        resolve(req.result instanceof Blob ? req.result : null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

/**
 * Synchronous best-effort snapshot into localStorage so quick page reloads,
 * tab closes, offline restarts, or iframe unmounts preserve the very latest edits immediately.
 */
export function saveBoardWorkspaceSync(workspace: PersistedBoardWorkspace, updatedAt = Date.now()): void {
  try {
    const fullPayload: PersistedBoardWorkspace = {
      ...workspace,
      pages: compactPagesForStorage(workspace.pages, 6),
      updatedAt,
    };
    const serializedFull = JSON.stringify(fullPayload);
    if (serializedFull.length < 4_200_000) {
      window.localStorage.setItem(FALLBACK_WORKSPACE_KEY, serializedFull);
      return;
    }

    // If multi-history copy exceeds ~4.2MB, store latest-only snapshot (history=[elements])
    const slimPayload: PersistedBoardWorkspace = {
      ...workspace,
      pages: compactPagesForStorage(workspace.pages, 1),
      updatedAt,
    };
    const serializedSlim = JSON.stringify(slimPayload);
    if (serializedSlim.length < 4_200_000) {
      window.localStorage.setItem(FALLBACK_WORKSPACE_KEY, serializedSlim);
    }
  } catch {
    // Ignore localStorage quota or private mode restrictions; IndexedDB handles larger payloads
  }
}

export async function saveBoardWorkspace(
  workspace: PersistedBoardWorkspace,
  opts?: { skipSyncMirror?: boolean }
): Promise<void> {
  const ts = Date.now();
  const payload: PersistedBoardWorkspace = {
    ...workspace,
    pages: compactPagesForStorage(workspace.pages, 20),
    updatedAt: ts,
  };

  if (!opts?.skipSyncMirror) {
    saveBoardWorkspaceSync(workspace, ts);
  }

  try {
    const db = await openBoardDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(payload, WORKSPACE_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error('IndexedDB write failed'));
      };
    });
  } catch {
    // localStorage fallback already attempted above
  }
}

function normalizeLoadedWorkspace(raw: unknown): PersistedBoardWorkspace | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<PersistedBoardWorkspace>;
  if (!Array.isArray(candidate.pages) || candidate.pages.length === 0) return null;

  const normalizedPages: BoardPage[] = candidate.pages
    .filter((p): p is BoardPage => Boolean(p && typeof p === 'object' && typeof p.id === 'string'))
    .map((p, idx) => {
      const elements = Array.isArray(p.elements)
        ? p.elements.filter((el) => Boolean(el && typeof el === 'object' && typeof el.id === 'string' && typeof el.type === 'string'))
        : [];
      const history = Array.isArray(p.history) && p.history.length > 0 ? p.history : [elements];
      const historyIndex =
        typeof p.historyIndex === 'number' &&
        Number.isFinite(p.historyIndex) &&
        p.historyIndex >= 0 &&
        p.historyIndex < history.length
          ? p.historyIndex
          : history.length - 1;
      const safeBgOpacity =
        typeof p.backgroundOpacity === 'number' && Number.isFinite(p.backgroundOpacity)
          ? Math.max(0, Math.min(1, p.backgroundOpacity))
          : 1;
      const safeKidsOpacity =
        typeof p.kidsThemeOpacity === 'number' && Number.isFinite(p.kidsThemeOpacity)
          ? Math.max(0, Math.min(1, p.kidsThemeOpacity))
          : 1;
      const safeCustomOpacity =
        typeof p.customBgOpacity === 'number' && Number.isFinite(p.customBgOpacity)
          ? Math.max(0, Math.min(1, p.customBgOpacity))
          : 1;
      const safeCustomFit = p.customBgFit === 'cover' || p.customBgFit === 'contain' ? p.customBgFit : 'contain';
      return {
        ...p,
        name: p.name || `Page-${idx + 1}`,
        elements,
        backgroundColor: typeof p.backgroundColor === 'string' && p.backgroundColor.trim() ? p.backgroundColor : '#FFFFFF',
        backgroundOpacity: safeBgOpacity,
        layout: (p.layout || 'blank') as BackgroundLayout,
        kidsTheme: typeof p.kidsTheme === 'string' && p.kidsTheme.trim() ? p.kidsTheme : 'none',
        kidsThemeOpacity: safeKidsOpacity,
        customBgOpacity: safeCustomOpacity,
        customBgFit: safeCustomFit,
        lineWidth:
          typeof p.lineWidth === 'number' && Number.isFinite(p.lineWidth)
            ? Math.max(0.5, Math.min(4, p.lineWidth))
            : undefined,
        showLayoutLines: typeof p.showLayoutLines === 'boolean' ? p.showLayoutLines : undefined,
        showMarginLine: typeof p.showMarginLine === 'boolean' ? p.showMarginLine : undefined,
        history,
        historyIndex,
      };
    });

  if (normalizedPages.length === 0) return null;

  const safeIdx =
    typeof candidate.currentPageIdx === 'number' && Number.isFinite(candidate.currentPageIdx)
      ? Math.max(0, Math.min(Math.floor(candidate.currentPageIdx), normalizedPages.length - 1))
      : 0;

  const cam = candidate.camera;
  const safeCamera: CameraState =
    cam &&
    typeof cam.panX === 'number' &&
    Number.isFinite(cam.panX) &&
    typeof cam.panY === 'number' &&
    Number.isFinite(cam.panY) &&
    typeof cam.zoom === 'number' &&
    Number.isFinite(cam.zoom) &&
    cam.zoom > 0.05 &&
    cam.zoom <= 10
      ? cam
      : { panX: 0, panY: 0, zoom: 1 };

  const hud = candidate.hudState;
  const safeHud: ClassroomHudState | undefined =
    hud &&
    typeof hud === 'object' &&
    typeof hud.stars === 'number' &&
    typeof hud.points === 'number'
      ? {
          visible: Boolean(hud.visible),
          points: hud.points,
          stars: hud.stars,
          motivationCount: typeof hud.motivationCount === 'number' ? hud.motivationCount : 0,
          correctCount: typeof hud.correctCount === 'number' ? hud.correctCount : 0,
          tryAgainCount: typeof hud.tryAgainCount === 'number' ? hud.tryAgainCount : 0,
          wrongCount: typeof hud.wrongCount === 'number' ? hud.wrongCount : 0,
          streak: typeof hud.streak === 'number' ? hud.streak : 0,
          level: typeof hud.level === 'number' ? hud.level : 1,
          questionsAnswered: typeof hud.questionsAnswered === 'number' ? hud.questionsAnswered : 0,
          questionsCorrect: typeof hud.questionsCorrect === 'number' ? hud.questionsCorrect : 0,
          lastEventText: typeof hud.lastEventText === 'string' ? hud.lastEventText : undefined,
          lastEventTone: hud.lastEventTone,
        }
      : undefined;

  return {
    pages: normalizedPages,
    currentPageIdx: safeIdx,
    camera: safeCamera,
    rulerState: candidate.rulerState,
    protractorState: candidate.protractorState,
    compassState: candidate.compassState,
    setSquareState: candidate.setSquareState,
    hudState: safeHud,
    updatedAt: typeof candidate.updatedAt === 'number' ? candidate.updatedAt : 0,
  };
}

async function rehydrateStoredMediaElements(ws: PersistedBoardWorkspace): Promise<PersistedBoardWorkspace> {
  const mediaRefs = new Set<string>();
  for (const pg of ws.pages) {
    for (const el of pg.elements) {
      if ((el.type === 'audio' || el.type === 'document') && 'mediaBlobId' in el) {
        const blobId = (el as { mediaBlobId?: string }).mediaBlobId;
        if (typeof blobId === 'string' && blobId) {
          mediaRefs.add(blobId);
        }
      }
    }
  }
  if (mediaRefs.size === 0) return ws;

  const resolvedUrls = new Map<string, string>();
  await Promise.all(
    Array.from(mediaRefs).map(async (id) => {
      const blob = await loadBoardMediaBlob(id);
      if (blob) {
        resolvedUrls.set(id, URL.createObjectURL(blob));
      }
    })
  );

  if (resolvedUrls.size === 0) return ws;

  return {
    ...ws,
    pages: ws.pages.map((pg) => ({
      ...pg,
      elements: pg.elements.map((el) => {
        if (el.type === 'audio' || el.type === 'document') {
          const blobId = (el as { mediaBlobId?: string }).mediaBlobId;
          if (blobId && resolvedUrls.has(blobId)) {
            return { ...el, src: resolvedUrls.get(blobId)!, isEphemeral: false };
          }
        }
        return el;
      }),
    })),
  };
}

export async function loadBoardWorkspace(): Promise<PersistedBoardWorkspace | null> {
  let idbWorkspace: PersistedBoardWorkspace | null = null;
  let lsWorkspace: PersistedBoardWorkspace | null = null;

  try {
    const db = await openBoardDb();
    const record = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(WORKSPACE_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(req.result);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
    idbWorkspace = normalizeLoadedWorkspace(record);
  } catch {
    // Fall through cleanly
  }

  try {
    const raw = window.localStorage.getItem(FALLBACK_WORKSPACE_KEY);
    if (raw) {
      lsWorkspace = normalizeLoadedWorkspace(JSON.parse(raw));
    }
  } catch {
    // Ignore parse error
  }

  const chosen =
    idbWorkspace && lsWorkspace
      ? lsWorkspace.updatedAt > idbWorkspace.updatedAt
        ? lsWorkspace
        : idbWorkspace
      : idbWorkspace || lsWorkspace;

  return chosen ? rehydrateStoredMediaElements(chosen) : null;
}

export function workspaceHasSavedEdits(ws: PersistedBoardWorkspace): boolean {
  if (ws.pages.length > 1) return true;
  if (ws.hudState && (ws.hudState.stars > 0 || ws.hudState.points > 0)) return true;
  const first = ws.pages[0];
  if (!first) return false;
  if (first.elements.length > 0) return true;
  if (first.customBgSrc) return true;
  if (first.layout !== 'blank' || first.kidsTheme !== 'none') return true;
  if (
    first.showGridOverlay ||
    first.lineColor ||
    first.accentLineColor ||
    (typeof first.lineWidth === 'number' && first.lineWidth !== 1) ||
    first.showLayoutLines === false ||
    first.showMarginLine === false
  )
    return true;
  if (first.backgroundColor && first.backgroundColor !== '#FFFFFF' && first.backgroundColor !== '#0F172A') {
    return true;
  }
  return false;
}
