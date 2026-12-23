export type TeacherPoseMotionKind =
  | 'explain'
  | 'joy'
  | 'welcome'
  | 'notebook'
  | 'heart'
  | 'surprised'
  | 'thinking'
  | 'strict';

export type TeacherPoseSoundKind =
  | 'explain'
  | 'applause'
  | 'welcome'
  | 'page'
  | 'heart'
  | 'surprise'
  | 'think'
  | 'strict';

export interface TeacherCharacterPoseDef {
  id: string;
  labelAr: string;
  labelEn: string;
  badgeAr: string;
  badgeEn: string;
  emoji: string;
  src: string;
  motionKind: TeacherPoseMotionKind;
  soundKind: TeacherPoseSoundKind;
  accent: string;
  isCustom?: boolean;
  /** Optional pre-processed transparent data URL for uploaded cutouts */
  transparentDataUrl?: string;
}

export interface TeacherCharacterSettings {
  displayMode: 'walk' | 'corner';
  autoClose: boolean;
  soundEnabled: boolean;
}

export const TEACHER_CHAR_SETTINGS_KEY = 'rhs_teacher_char_settings_v1';
export const TEACHER_CHAR_CUSTOM_POSES_KEY = 'rhs_teacher_char_custom_poses_v1';

export const DEFAULT_TEACHER_CHAR_SETTINGS: TeacherCharacterSettings = {
  displayMode: 'walk',
  autoClose: true,
  soundEnabled: true,
};

export const BUILTIN_TEACHER_POSES: TeacherCharacterPoseDef[] = [
  {
    id: 'pose-explain',
    labelAr: 'الشرح والتوضيح',
    labelEn: 'Explaining',
    badgeAr: 'التفاتة نحو السبورة',
    badgeEn: 'Board Turn 3D',
    emoji: '👩‍🏫',
    src: '/assets/teacher-poses/explain_board.png',
    transparentDataUrl: '/assets/teacher-poses/explain_board.png',
    motionKind: 'explain',
    soundKind: 'explain',
    accent: '#EA580C',
  },
  {
    id: 'pose-joy',
    labelAr: 'الفرح والتصفيق',
    labelEn: 'Joy & Applause',
    badgeAr: 'قفزة + نجوم 3D',
    badgeEn: 'Jump & 3D Stars',
    emoji: '👏',
    src: '/assets/teacher-poses/joy_clap.png',
    transparentDataUrl: '/assets/teacher-poses/joy_clap.png',
    motionKind: 'joy',
    soundKind: 'applause',
    accent: '#D97706',
  },
  {
    id: 'pose-clap-full',
    labelAr: 'تشجيع وتصفيق حار',
    labelEn: 'Warm Applause',
    badgeAr: 'احتفال + نجوم 3D',
    badgeEn: 'Cheer & Stars',
    emoji: '🎉',
    src: '/assets/teacher-poses/clap_full.png',
    transparentDataUrl: '/assets/teacher-poses/clap_full.png',
    motionKind: 'joy',
    soundKind: 'applause',
    accent: '#F59E0B',
  },
  {
    id: 'pose-welcome',
    labelAr: 'الترحيب والتلويح',
    labelEn: 'Welcome & Wave',
    badgeAr: 'دخول ومشي متموج',
    badgeEn: 'Wave Entrance',
    emoji: '👋',
    src: '/assets/teacher-poses/welcome.png',
    transparentDataUrl: '/assets/teacher-poses/welcome.png',
    motionKind: 'welcome',
    soundKind: 'welcome',
    accent: '#0284C7',
  },
  {
    id: 'pose-heart',
    labelAr: 'الإعجاب والقلب',
    labelEn: 'Heart & Praise',
    badgeAr: 'صعود + قلوب مضيئة',
    badgeEn: 'Float & Hearts',
    emoji: '💖',
    src: '/assets/teacher-poses/heart.png',
    transparentDataUrl: '/assets/teacher-poses/heart.png',
    motionKind: 'heart',
    soundKind: 'heart',
    accent: '#E11D48',
  },
  {
    id: 'pose-thumbs-up',
    labelAr: 'ممتاز وأحسنت!',
    labelEn: 'Thumbs Up!',
    badgeAr: 'تشجيع ونجوم 3D',
    badgeEn: 'Great Job!',
    emoji: '👍',
    src: '/assets/teacher-poses/thumbs_up.png',
    transparentDataUrl: '/assets/teacher-poses/thumbs_up.png',
    motionKind: 'joy',
    soundKind: 'applause',
    accent: '#16A34A',
  },
  {
    id: 'pose-notebook',
    labelAr: 'عرض الكشكول والدفتر',
    labelEn: 'Showing Notebook',
    badgeAr: 'عرض وتكريم 3D',
    badgeEn: 'Showcase 3D',
    emoji: '📘',
    src: '/assets/teacher-poses/notebook.png',
    transparentDataUrl: '/assets/teacher-poses/notebook.png',
    motionKind: 'notebook',
    soundKind: 'page',
    accent: '#2563EB',
  },
  {
    id: 'pose-walk-bag',
    labelAr: 'حمل الدفتر والحقيبة',
    labelEn: 'Walking with Book',
    badgeAr: 'مرور عبر السبورة',
    badgeEn: 'Glide Walk 3D',
    emoji: '👜',
    src: '/assets/teacher-poses/walk_bag.png',
    transparentDataUrl: '/assets/teacher-poses/walk_bag.png',
    motionKind: 'welcome',
    soundKind: 'welcome',
    accent: '#0891B2',
  },
  {
    id: 'pose-surprised',
    labelAr: 'الدهشة والتشويق',
    labelEn: 'Surprised!',
    badgeAr: 'تكبير فوري 3D',
    badgeEn: 'Zoom Pop 3D',
    emoji: '😲',
    src: '/assets/teacher-poses/surprised.png',
    transparentDataUrl: '/assets/teacher-poses/surprised.png',
    motionKind: 'surprised',
    soundKind: 'surprise',
    accent: '#7C3AED',
  },
  {
    id: 'pose-thinking',
    labelAr: 'التفكير والسؤال',
    labelEn: 'Thinking',
    badgeAr: 'حركة تأمل هادئة',
    badgeEn: 'Curious Float',
    emoji: '🤔',
    src: '/assets/teacher-poses/thinking.png',
    transparentDataUrl: '/assets/teacher-poses/thinking.png',
    motionKind: 'thinking',
    soundKind: 'think',
    accent: '#0D9488',
  },
  {
    id: 'pose-open-arms',
    labelAr: 'من يعرف الإجابة؟',
    labelEn: 'Who Knows?',
    badgeAr: 'دعوة للمشاركة',
    badgeEn: 'Open Prompt 3D',
    emoji: '❓',
    src: '/assets/teacher-poses/open_arms.png',
    transparentDataUrl: '/assets/teacher-poses/open_arms.png',
    motionKind: 'explain',
    soundKind: 'explain',
    accent: '#EA580C',
  },
  {
    id: 'pose-quiet',
    labelAr: 'انتباه وهدوء من فضلك',
    labelEn: 'Quiet & Focus',
    badgeAr: 'إشارة تنبيه لطيفة',
    badgeEn: 'Gentle Attention',
    emoji: '🤫',
    src: '/assets/teacher-poses/quiet.png',
    transparentDataUrl: '/assets/teacher-poses/quiet.png',
    motionKind: 'thinking',
    soundKind: 'think',
    accent: '#4F46E5',
  },
  {
    id: 'pose-strict',
    labelAr: 'التنبيه والانضباط',
    labelEn: 'Strict Focus',
    badgeAr: 'اهتزاز حازم 3D',
    badgeEn: 'Firm 3D Shake',
    emoji: '⚠️',
    src: '/assets/teacher-poses/strict.png',
    transparentDataUrl: '/assets/teacher-poses/strict.png',
    motionKind: 'strict',
    soundKind: 'strict',
    accent: '#DC2626',
  },
];

export function loadTeacherCharacterSettings(): TeacherCharacterSettings {
  try {
    const raw = window.localStorage.getItem(TEACHER_CHAR_SETTINGS_KEY);
    if (!raw) return DEFAULT_TEACHER_CHAR_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<TeacherCharacterSettings>;
    return {
      displayMode: parsed.displayMode === 'corner' ? 'corner' : 'walk',
      autoClose: parsed.autoClose !== false,
      soundEnabled: parsed.soundEnabled !== false,
    };
  } catch {
    return DEFAULT_TEACHER_CHAR_SETTINGS;
  }
}

export function saveTeacherCharacterSettings(settings: TeacherCharacterSettings): void {
  try {
    window.localStorage.setItem(TEACHER_CHAR_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCustomTeacherPoses(): TeacherCharacterPoseDef[] {
  try {
    const raw = window.localStorage.getItem(TEACHER_CHAR_CUSTOM_POSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomTeacherPoses(poses: TeacherCharacterPoseDef[]): void {
  try {
    window.localStorage.setItem(TEACHER_CHAR_CUSTOM_POSES_KEY, JSON.stringify(poses));
  } catch {
    // Ignore storage quota errors
  }
}

// Module-level cache of processed transparent PNG cutouts
const cutoutCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

/**
 * Automatically removes solid chroma-green or edge-matched background color
 * (e.g. blue/green/white studio backdrop) with soft edge feathering, green-spill
 * suppression, and tight bounding-box cropping so the character floats cleanly
 * over the whiteboard with zero opaque box or halo.
 */
export function processCutoutFromCanvas(
  sourceCanvas: HTMLCanvasElement,
  mode: 'auto' | 'green' | 'edge' = 'auto',
  maxDim = 560
): string {
  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;
  if (srcW <= 2 || srcH <= 2) return '';

  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';
  ctx.drawImage(sourceCanvas, 0, 0, w, h);

  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  // Check if image already has real alpha transparency
  let transparentCount = 0;
  for (let i = 3; i < d.length; i += 16) {
    if (d[i] < 200) transparentCount++;
  }
  const hasRealAlpha = transparentCount > (d.length / 16) * 0.06;

  if (!hasRealAlpha) {
    // Sample corners to detect dominant backdrop color
    const samplePx = (x: number, y: number) => {
      const idx = (y * w + x) * 4;
      return [d[idx], d[idx + 1], d[idx + 2]] as const;
    };
    const corners = [
      samplePx(2, 2),
      samplePx(w - 3, 2),
      samplePx(2, h - 3),
      samplePx(w - 3, h - 3),
      samplePx(Math.floor(w / 2), 2),
    ];
    const avgR = corners.reduce((s, c) => s + c[0], 0) / corners.length;
    const avgG = corners.reduce((s, c) => s + c[1], 0) / corners.length;
    const avgB = corners.reduce((s, c) => s + c[2], 0) / corners.length;

    const isChromaGreen =
      mode === 'green' || (mode === 'auto' && avgG > avgR + 38 && avgG > avgB + 38 && avgG > 110);

    if (isChromaGreen) {
      // Global chroma-key + interior hole clearing (heart hole, arm gaps, under pointer)
      // with smooth feather ramp & green-spill suppression so the white niqab stays crisp.
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const maxRB = Math.max(r, b);
        const greenExcess = g - maxRB;

        if (greenExcess > 52) {
          d[i + 3] = 0;
        } else if (greenExcess > 16) {
          // Soft anti-aliased edge feathering
          const t = (greenExcess - 16) / (52 - 16);
          const alphaFactor = Math.max(0, 1 - t * t);
          d[i + 3] = Math.round(d[i + 3] * alphaFactor);
          // Despill residual green bounce off white niqab / hands
          d[i + 1] = Math.min(g, maxRB + 6);
        } else if (greenExcess > 4) {
          // Very light spill removal along outer white niqab edge
          d[i + 1] = Math.min(g, maxRB + 4);
        }
      }
    } else {
      // Edge-connected flood-fill for uploaded blue/white/solid backdrops
      // (protects interior white niqab while stripping exterior background!)
      const visited = new Uint8Array(w * h);
      const stack: number[] = [];
      const threshold = 48;
      const featherThreshold = 78;

      const colorDist = (idx: number) => {
        const dr = d[idx] - avgR;
        const dg = d[idx + 1] - avgG;
        const db = d[idx + 2] - avgB;
        return Math.sqrt(dr * dr + dg * dg + db * db);
      };

      const push = (x: number, y: number) => {
        if (x < 0 || x >= w || y < 0 || y >= h) return;
        const p = y * w + x;
        if (visited[p]) return;
        const dist = colorDist(p * 4);
        if (dist <= featherThreshold) {
          visited[p] = 1;
          stack.push(p);
        }
      };

      for (let x = 0; x < w; x++) {
        push(x, 0);
        push(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        push(0, y);
        push(w - 1, y);
      }

      while (stack.length > 0) {
        const p = stack.pop()!;
        const idx = p * 4;
        const dist = colorDist(idx);
        if (dist <= threshold) {
          d[idx + 3] = 0;
          const x = p % w;
          const y = (p - x) / w;
          push(x + 1, y);
          push(x - 1, y);
          push(x, y + 1);
          push(x, y - 1);
        } else {
          const t = (dist - threshold) / (featherThreshold - threshold);
          d[idx + 3] = Math.round(d[idx + 3] * Math.min(1, t));
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  // Tightly crop transparent margins so grounded 3D shadow sits cleanly beneath her shoes
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let found = false;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  if (!found) {
    return work.toDataURL('image/png');
  }

  const pad = 6;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);

  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);

  const out = document.createElement('canvas');
  out.width = cropW;
  out.height = cropH;
  const octx = out.getContext('2d');
  if (!octx) return work.toDataURL('image/png');
  octx.drawImage(work, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

  return out.toDataURL('image/png');
}

export function getTransparentPoseUrl(pose: TeacherCharacterPoseDef): Promise<string> {
  if (pose.transparentDataUrl) {
    return Promise.resolve(pose.transparentDataUrl);
  }
  const cached = cutoutCache.get(pose.src);
  if (cached) return Promise.resolve(cached);

  const existing = inFlightCache.get(pose.src);
  if (existing) return existing;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    if (/^https?:\/\//i.test(pose.src) && typeof window !== 'undefined') {
      try {
        if (new URL(pose.src, window.location.href).origin !== window.location.origin) {
          img.crossOrigin = 'anonymous';
        }
      } catch {
        // Skip crossOrigin for unparseable URLs
      }
    }
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        if (!ctx) {
          resolve(pose.src);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const pngUrl = processCutoutFromCanvas(c, 'auto', 560);
        cutoutCache.set(pose.src, pngUrl);
        resolve(pngUrl);
      } catch {
        resolve(pose.src);
      } finally {
        inFlightCache.delete(pose.src);
      }
    };
    img.onerror = () => {
      inFlightCache.delete(pose.src);
      resolve(pose.src);
    };
    img.src = pose.src;
  });

  inFlightCache.set(pose.src, promise);
  return promise;
}

export function readCachedCutoutUrl(pose: TeacherCharacterPoseDef): string | null {
  if (pose.transparentDataUrl) return pose.transparentDataUrl;
  return cutoutCache.get(pose.src) || null;
}

export async function processUploadedCharacterFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0);
      resolve(processCutoutFromCanvas(c, 'auto', 460));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function sliceSpriteSheetIntoCutouts(
  file: File,
  cols: number,
  rows: number
): Promise<string[]> {
  const safeCols = Math.max(1, Math.min(6, Math.round(cols)));
  const safeRows = Math.max(1, Math.min(6, Math.round(rows)));

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read sprite sheet'));
    reader.readAsDataURL(file);
  });

  return new Promise<string[]>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const cellW = Math.floor(img.naturalWidth / safeCols);
      const cellH = Math.floor(img.naturalHeight / safeRows);
      const results: string[] = [];
      for (let r = 0; r < safeRows; r++) {
        for (let c = 0; c < safeCols; c++) {
          const cellCanvas = document.createElement('canvas');
          cellCanvas.width = cellW;
          cellCanvas.height = cellH;
          const ctx = cellCanvas.getContext('2d');
          if (!ctx) continue;
          ctx.drawImage(img, c * cellW, r * cellH, cellW, cellH, 0, 0, cellW, cellH);
          const png = processCutoutFromCanvas(cellCanvas, 'auto', 380);
          if (png) results.push(png);
        }
      }
      resolve(results);
    };
    img.onerror = () => resolve([]);
    img.src = dataUrl;
  });
}
