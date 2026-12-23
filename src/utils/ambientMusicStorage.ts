import type { AmbientChannelId } from './soundEngine';

const MUSIC_DB_NAME = 'rhs_school_ambient_music_db';
const MUSIC_DB_VERSION = 1;
const MUSIC_STORE = 'tracks';
const PREFS_KEY = 'rhs_school_ambient_prefs_v1';

export interface SavedCustomAmbientTrack {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  addedAt: number;
}

export interface AmbientSelectionPrefs {
  activeChannels?: AmbientChannelId[];
  activeCustomTrackIds?: string[];
  volume?: number;
  mixMode?: boolean;
}

function openMusicDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(MUSIC_DB_NAME, MUSIC_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MUSIC_STORE)) {
        db.createObjectStore(MUSIC_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open music IndexedDB'));
  });
}

export async function loadSavedCustomTracks(): Promise<SavedCustomAmbientTrack[]> {
  try {
    const db = await openMusicDb();
    return await new Promise<SavedCustomAmbientTrack[]>((resolve, reject) => {
      const tx = db.transaction(MUSIC_STORE, 'readonly');
      const store = tx.objectStore(MUSIC_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        db.close();
        const items = Array.isArray(req.result) ? (req.result as SavedCustomAmbientTrack[]) : [];
        items.sort((a, b) => a.addedAt - b.addedAt);
        resolve(items);
      };
      req.onerror = () => {
        db.close();
        reject(req.error || new Error('Failed to read saved tracks'));
      };
    });
  } catch {
    return [];
  }
}

export async function saveCustomTrackFile(file: File): Promise<SavedCustomAmbientTrack> {
  const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || file.name;
  const track: SavedCustomAmbientTrack = {
    id: `custom-music-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    mimeType: file.type || 'audio/mpeg',
    size: file.size,
    blob: file,
    addedAt: Date.now(),
  };

  const db = await openMusicDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(MUSIC_STORE, 'readwrite');
    const store = tx.objectStore(MUSIC_STORE);
    store.put(track);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to save custom music track'));
    };
  });

  return track;
}

export async function deleteSavedCustomTrack(trackId: string): Promise<void> {
  const db = await openMusicDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(MUSIC_STORE, 'readwrite');
    const store = tx.objectStore(MUSIC_STORE);
    store.delete(trackId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to delete saved music track'));
    };
  });
}

export function loadAmbientSelectionPrefs(): AmbientSelectionPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as AmbientSelectionPrefs;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveAmbientSelectionPrefs(prefs: AmbientSelectionPrefs): void {
  try {
    const prev = loadAmbientSelectionPrefs();
    window.localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prev, ...prefs }));
  } catch {
    // ignore storage quota / private mode
  }
}
