/**
 * Smart DPR & pixel-budget helpers for laptop/desktop & mobile performance.
 * Large desktop viewports at DPR 2 allocate 4x more pixels than DPR 1, causing
 * heavy fillrate lag across layered whiteboard canvases. Capping DPR to 1.5
 * (and clamping total backing-store pixels) keeps ink crisp while cutting GPU
 * work by 44%–75% on HiDPI laptops.
 */

export const MAX_DESKTOP_DPR = 1.5;
export const MAX_MOBILE_DPR = 1.5;
export const MAX_BOARD_CANVAS_PIXELS = 2_800_000; // ~2.8 MP cap per full-screen layer

export function getSmartBoardDpr(width: number, height: number, turboMode = false): number {
  if (turboMode) return 1;
  const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const isLarge = Math.max(width, height) >= 900;
  const cap = isLarge ? MAX_DESKTOP_DPR : MAX_MOBILE_DPR;
  let dpr = Math.max(1, Math.min(raw, cap));
  const area = Math.max(1, width * height);
  if (area * dpr * dpr > MAX_BOARD_CANVAS_PIXELS) {
    dpr = Math.max(1, Math.sqrt(MAX_BOARD_CANVAS_PIXELS / area));
  }
  return Math.round(dpr * 100) / 100;
}

export function getSmartWebGLDpr(isSoftwareGl = false): number {
  if (isSoftwareGl) return 1;
  const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  return Math.max(1, Math.min(raw, MAX_DESKTOP_DPR));
}

export interface CanvasPerfLayerInfo {
  name: string;
  backing: string;
  megapixels: number;
}

export function inspectBoardCanvases(): CanvasPerfLayerInfo[] {
  if (typeof document === 'undefined') return [];
  const canvases = Array.from(document.querySelectorAll('canvas'));
  return canvases.map((c, idx) => {
    const label =
      c.getAttribute('data-board-canvas') ||
      c.getAttribute('aria-label') ||
      c.id ||
      `canvas-${idx}`;
    const mp = Number(((c.width * c.height) / 1_000_000).toFixed(2));
    return {
      name: label,
      backing: `${c.width}x${c.height}`,
      megapixels: mp,
    };
  });
}

let perfInstalled = false;

/**
 * Registers lightweight on-demand diagnostic helper `window.__rhsPerf()`.
 * Adds zero runtime loop overhead when unused. Passing `?perf=1` in the URL
 * logs a concise one-line FPS + canvas backing-store summary every 2 seconds.
 */
export function installPerfDiagnostics(): () => void {
  if (typeof window === 'undefined' || perfInstalled) return () => {};
  perfInstalled = true;

  const win = window as Window & {
    __rhsPerf?: () => { dpr: number; layers: CanvasPerfLayerInfo[]; totalMP: number };
    __rhsPerfMonitor?: (enable: boolean) => void;
  };

  let monitorRaf = 0;
  let monitorActive = false;

  const sampleOnce = () => {
    const layers = inspectBoardCanvases();
    const totalMP = Number(layers.reduce((sum, l) => sum + l.megapixels, 0).toFixed(2));
    const dpr = window.devicePixelRatio || 1;
    return { dpr, layers, totalMP };
  };

  win.__rhsPerf = () => {
    const info = sampleOnce();
    const summary = info.layers.map((l) => `${l.name}:${l.backing}(${l.megapixels}MP)`).join(' | ');
    console.info(`[RHS Perf] dpr=${info.dpr.toFixed(2)} total=${info.totalMP}MP :: ${summary}`);
    return info;
  };

  const setMonitor = (enable: boolean) => {
    if (enable === monitorActive) return;
    monitorActive = enable;
    if (!enable) {
      if (monitorRaf) window.cancelAnimationFrame(monitorRaf);
      monitorRaf = 0;
      return;
    }
    let frames = 0;
    let lastLog = performance.now();
    const tick = (now: number) => {
      if (!monitorActive) return;
      frames += 1;
      const elapsed = now - lastLog;
      if (elapsed >= 2000) {
        const fps = Math.round((frames * 1000) / elapsed);
        const info = sampleOnce();
        const biggest = [...info.layers].sort((a, b) => b.megapixels - a.megapixels)[0];
        console.info(
          `[RHS Perf] ${fps} FPS | dpr=${info.dpr.toFixed(2)} | total=${info.totalMP}MP | largest=${biggest ? `${biggest.name} ${biggest.backing}` : 'none'}`
        );
        frames = 0;
        lastLog = now;
      }
      monitorRaf = window.requestAnimationFrame(tick);
    };
    monitorRaf = window.requestAnimationFrame(tick);
  };

  win.__rhsPerfMonitor = setMonitor;

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('perf') === '1') {
      setMonitor(true);
    }
  } catch {
    // ignore URL parse errors
  }

  return () => {
    setMonitor(false);
    perfInstalled = false;
  };
}
