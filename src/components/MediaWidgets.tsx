import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Globe,
  Aperture,
  FlipHorizontal,
  Pause,
  Play,
  RefreshCw,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Move,
  Shapes,
  Layers,
  Crosshair,
  GripVertical,
  Sparkles,
  Upload,
  Trash2,
  Camera,
  Wand2,
  Smile,
  Palette,
  RotateCcw,
  Bot,
  Search,
  Mic,
  MicOff,
  Pencil,
  Check,
  ImagePlus,
} from 'lucide-react';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { isInteractiveTarget, useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import { encodeCanvasSharpLightweight } from '../utils/mediaOptimizer';
import {
  CAMERA_BORDER_COLORS,
  CAMERA_FRAME_SHAPES,
  CameraFrameShape,
  CameraPiPSnapshot,
  CameraPositionPreset,
  CameraSizePreset,
  getCameraShapeDef,
} from '../data/cameraFrameShapes';
import {
  AvatarResponsiveness,
  CAMERA_AVATAR_CATEGORIES,
  CAMERA_AVATARS,
  CAMERA_BG_IMAGE_PRESETS,
  CAMERA_BG_SOLID_COLORS,
  CAMERA_CARTOON_STYLES,
  CAMERA_FUN_CATEGORIES,
  CAMERA_FUN_FILTERS,
  CAMERA_TONE_FILTERS,
  CameraAvatarCategory,
  CameraBgMode,
  CameraBgSettings,
  CameraFunCategory,
  CustomAvatarRecord,
  CustomAvatarSettings,
  DEFAULT_CAMERA_BG_SETTINGS,
  DEFAULT_CUSTOM_AVATAR_SETTINGS,
  SavedCameraBgImage,
  deleteCustomAvatar,
  deleteCustomCameraBg,
  getCameraBgImageSrc,
  hasAnyCameraEnhancement,
  loadCameraBgSettings,
  loadCustomAvatarsAsync,
  loadCustomAvatarsSync,
  loadSavedCameraBgsAsync,
  loadSavedCameraBgsSync,
  saveCameraBgSettings,
  saveCustomAvatar,
  saveCustomCameraBg,
  updateCustomAvatarRecord,
} from '../data/cameraBackgrounds';
import {
  MicLipSyncEngine,
  buildDefaultCustomSettingsFromHints,
  processCustomAvatarImage,
} from '../utils/customAvatarProcessor';
import {
  CameraBackgroundProcessor,
  FaceTrackingStatus,
  SegmentationEngineStatus,
} from '../utils/cameraBackgroundProcessor';
import type { ArWebGLScene } from '../utils/arWebGLScene';

/* ---------------- Advanced Floating Camera PiP / Frame Widget ---------------- */
interface WebcamWidgetProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  onSnapToBoard: (dataUrl: string) => void;
  workspaceRef?: React.RefObject<HTMLElement | null>;
  cameraSnapshotRef?: React.MutableRefObject<CameraPiPSnapshot>;
  suppressVisualForRecording?: boolean;
}

const SIZE_PRESET_WIDTHS: Record<Exclude<CameraSizePreset, 'fill'>, number> = {
  sm: 176,
  md: 268,
  lg: 372,
};

function getSafeWorkspaceBounds(workspaceRef?: React.RefObject<HTMLElement | null>) {
  if (typeof window === 'undefined') {
    return { left: 16, top: 64, right: 1200, bottom: 680, width: 1184, height: 616 };
  }
  const rect = workspaceRef?.current?.getBoundingClientRect();
  if (rect && rect.width > 200 && rect.height > 200) {
    // Keep clear of the top edge/left toolbar/bottom dock margin inside <main>
    const padX = 14;
    const padTop = 14;
    const padBottom = 68; // leave bottom floating dock comfortable room
    return {
      left: rect.left + padX,
      top: rect.top + padTop,
      right: rect.right - padX,
      bottom: rect.bottom - padBottom,
      width: Math.max(220, rect.width - padX * 2),
      height: Math.max(180, rect.height - padTop - padBottom),
    };
  }
  return {
    left: 16,
    top: 66,
    right: window.innerWidth - 16,
    bottom: window.innerHeight - 86,
    width: Math.max(220, window.innerWidth - 32),
    height: Math.max(180, window.innerHeight - 152),
  };
}

export const WebcamWidget: React.FC<WebcamWidgetProps> = ({
  visible,
  onClose,
  language,
  onSnapToBoard,
  workspaceRef,
  cameraSnapshotRef,
  suppressVisualForRecording = false,
}) => {
  const isAr = language === 'ar';
  const videoRef = useRef<HTMLVideoElement>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement>(null);
  const arSceneRef = useRef<ArWebGLScene | null>(null);
  const previewBoxRef = useRef<HTMLDivElement>(null);
  const lastPreviewSizeRef = useRef('');
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const bgProcessorRef = useRef<CameraBackgroundProcessor | null>(null);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameContainerRef = useRef<HTMLDivElement>(null);

  const [pos, setPos] = useState<{ x: number; y: number }>(() => ({
    x: typeof window !== 'undefined' ? Math.max(24, window.innerWidth - 310) : 720,
    y: 88,
  }));
  const [frameWidth, setFrameWidth] = useState<number>(268);
  const [sizePreset, setSizePreset] = useState<CameraSizePreset>('md');
  const [frameShape, setFrameShape] = useState<CameraFrameShape>('rounded');
  const [borderColor, setBorderColor] = useState<string>('#38BDF8');
  const [mirrored, setMirrored] = useState(true);
  const [paused, setPaused] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [aboveBoards, setAboveBoards] = useState(true);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [retryNonce, setRetryNonce] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [selected, setSelected] = useState(false);
  const [activePanel, setActivePanel] = useState<'none' | 'position' | 'size' | 'frame' | 'background'>('none');
  const [bgTab, setBgTab] = useState<'bg' | 'beauty' | 'cartoon' | 'fun' | 'avatar'>('bg');
  const [funCategory, setFunCategory] = useState<'all' | CameraFunCategory>('all');
  const [avatarCategory, setAvatarCategory] = useState<CameraAvatarCategory>('all');
  const [avatarQuery, setAvatarQuery] = useState('');
  const [savedCustomAvatars, setSavedCustomAvatars] = useState<CustomAvatarRecord[]>(() =>
    typeof window !== 'undefined' ? loadCustomAvatarsSync() : []
  );
  const [editingAvatarId, setEditingAvatarId] = useState<string | null>(null);
  const [editingAvatarName, setEditingAvatarName] = useState('');
  const [avatarDraft, setAvatarDraft] = useState<{
    img: HTMLImageElement;
    previewUrl: string;
    name: string;
    zoom: number;
    panX: number;
    panY: number;
    removeBg: boolean;
    edgeFeather: number;
    settings: CustomAvatarSettings;
  } | null>(null);
  const [micSyncEnabled, setMicSyncEnabled] = useState(false);
  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const customAvatarImgRef = useRef<HTMLImageElement | null>(null);
  const customAvatarCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const micLipSyncRef = useRef<MicLipSyncEngine | null>(null);
  const savedCustomAvatarsRef = useRef<CustomAvatarRecord[]>(savedCustomAvatars);
  savedCustomAvatarsRef.current = savedCustomAvatars;
  const [bgSettings, setBgSettings] = useState<CameraBgSettings>(() =>
    typeof window !== 'undefined' ? loadCameraBgSettings() : { ...DEFAULT_CAMERA_BG_SETTINGS }
  );
  const [savedCustomBgs, setSavedCustomBgs] = useState<SavedCameraBgImage[]>(() =>
    typeof window !== 'undefined' ? loadSavedCameraBgsSync() : []
  );
  const [segStatus, setSegStatus] = useState<SegmentationEngineStatus>('idle');
  const [faceStatus, setFaceStatus] = useState<FaceTrackingStatus>('idle');
  const [useWebGL, setUseWebGL] = useState<boolean>(true);
  const [glReady, setGlReady] = useState<boolean>(false);
  const [hasBgRef, setHasBgRef] = useState(false);
  const bgSettingsRef = useRef<CameraBgSettings>(bgSettings);
  bgSettingsRef.current = bgSettings;
  const mirroredRef = useRef(mirrored);
  mirroredRef.current = mirrored;

  const isBgSegActive = bgSettings.mode !== 'none';
  const isBeautyActive =
    bgSettings.beautySmooth > 0 ||
    bgSettings.brightness !== 100 ||
    bgSettings.warmth > 0 ||
    bgSettings.toneFilter !== 'none';
  const isCartoonActive = bgSettings.cartoonStyle !== 'none';
  const isFunActive = bgSettings.funFilter !== 'none';
  const isAvatarActive = bgSettings.avatarEnabled;
  const isProcessingActive = hasAnyCameraEnhancement(bgSettings);
  const isTransparentBg = bgSettings.mode === 'transparent';

  const updateBgSettings = useCallback((patch: Partial<CameraBgSettings>) => {
    setBgSettings((prev) => {
      const next = { ...prev, ...patch };
      saveCameraBgSettings(next);
      return next;
    });
  }, []);

  const shapeDef = getCameraShapeDef(frameShape);
  const frameHeight = Math.round(frameWidth / shapeDef.aspectRatio);

  const clampPosition = useCallback(
    (nx: number, ny: number, w: number, h: number) => {
      const b = getSafeWorkspaceBounds(workspaceRef);
      const maxX = Math.max(b.left, b.right - w);
      const maxY = Math.max(b.top, b.bottom - h);
      return {
        x: Math.max(b.left, Math.min(maxX, nx)),
        y: Math.max(b.top, Math.min(maxY, ny)),
      };
    },
    [workspaceRef]
  );

  const isArRef = useRef(isAr);
  isArRef.current = isAr;

  // Maintain persistent MediaStream independently of size, position, shape, or minimize state
  useEffect(() => {
    if (!visible) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      return;
    }

    let cancelled = false;
    setError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(isArRef.current ? 'المتصفح لا يدعم الكاميرا' : 'Camera API unsupported');
      return;
    }

    const attachStream = (s: MediaStream) => {
      if (cancelled) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      streamRef.current = s;
      if (videoRef.current) {
        videoRef.current.srcObject = s;
        videoRef.current.play().catch(() => {});
      }
    };

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: facingMode } }, audio: false })
      .then(attachStream)
      .catch(() => {
        // Fallback to any default camera on single-webcam desktops/laptops
        return navigator.mediaDevices
          .getUserMedia({ video: true, audio: false })
          .then(attachStream)
          .catch(() => {
            if (!cancelled) {
              setError(
                isArRef.current
                  ? 'يرجى السماح بصلاحية الكاميرا من المتصفح'
                  : 'Please allow camera access in browser permissions'
              );
            }
          });
      });

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [visible, facingMode, retryNonce]);

  // Re-attach srcObject if minimized toggled back to visible without touching the MediaStream
  useEffect(() => {
    if (visible && !minimized && videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
      if (!paused) {
        videoRef.current.play().catch(() => {});
      }
    }
  }, [visible, minimized, paused]);

  // Clamp position smoothly on window resize or shape/size change
  useEffect(() => {
    if (!visible) return;
    const syncBounds = () => {
      setPos((prev) => clampPosition(prev.x, prev.y, frameWidth, frameHeight));
    };
    syncBounds();
    window.addEventListener('resize', syncBounds);
    return () => window.removeEventListener('resize', syncBounds);
  }, [visible, frameWidth, frameHeight, clampPosition]);

  // Deselect mini toolbar on click outside the camera widget
  useEffect(() => {
    if (!visible || (!selected && activePanel === 'none')) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (target && frameContainerRef.current?.contains(target)) return;
      setSelected(false);
      setActivePanel('none');
    };
    document.addEventListener('pointerdown', handleOutside, true);
    return () => document.removeEventListener('pointerdown', handleOutside, true);
  }, [visible, selected, activePanel]);

  const clampedPos = clampPosition(pos.x, pos.y, frameWidth, frameHeight);

  // Hydrate full saved uploaded backgrounds gallery from IndexedDB & migrate legacy single upload
  useEffect(() => {
    let active = true;
    loadSavedCameraBgsAsync().then((list) => {
      if (!active) return;
      const legacy = bgSettingsRef.current.customImageSrc;
      if (legacy && !list.some((item) => item.dataUrl === legacy)) {
        const migrated: SavedCameraBgImage = {
          id: `legacy_${Date.now()}`,
          name: isArRef.current ? 'خلفية محفوظة' : 'Saved BG',
          dataUrl: legacy,
          createdAt: Date.now(),
        };
        saveCustomCameraBg(migrated)
          .then((merged) => {
            if (!active) return;
            setSavedCustomBgs(merged);
            if (bgSettingsRef.current.presetId === 'custom') {
              updateBgSettings({ presetId: `saved:${migrated.id}` });
            }
          })
          .catch(() => {});
      } else {
        setSavedCustomBgs(list);
      }
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, [updateBgSettings]);

  // Hydrate saved custom uploaded avatars from IndexedDB
  useEffect(() => {
    let active = true;
    loadCustomAvatarsAsync()
      .then((list) => {
        if (!active) return;
        setSavedCustomAvatars(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Preload active custom avatar cutout image for zero-stall 60fps rendering
  useEffect(() => {
    const cid = bgSettings.customAvatarId;
    if (!cid) {
      customAvatarImgRef.current = null;
      return;
    }
    const rec = savedCustomAvatars.find((a) => a.id === cid);
    if (!rec) {
      customAvatarImgRef.current = null;
      return;
    }
    const cached = customAvatarCacheRef.current.get(rec.dataUrl);
    if (cached && cached.complete) {
      customAvatarImgRef.current = cached;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customAvatarCacheRef.current.set(rec.dataUrl, img);
      if (bgSettingsRef.current.customAvatarId === cid) {
        customAvatarImgRef.current = img;
      }
    };
    img.src = rec.dataUrl;
  }, [bgSettings.customAvatarId, savedCustomAvatars]);

  // Clean up mic lip-sync stream when turning off avatar mode or unmounting
  useEffect(() => {
    if (!isAvatarActive && micLipSyncRef.current?.isActive()) {
      micLipSyncRef.current.stop();
      setMicSyncEnabled(false);
    }
  }, [isAvatarActive]);

  useEffect(() => {
    return () => {
      micLipSyncRef.current?.stop();
    };
  }, []);

  // Preload active virtual background image (built-in SVG or any saved uploaded photo)
  useEffect(() => {
    if (bgSettings.mode !== 'image') {
      bgImageRef.current = null;
      return;
    }
    const src = getCameraBgImageSrc(bgSettings, savedCustomBgs);
    if (!src) {
      bgImageRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      bgImageRef.current = img;
    };
    img.src = src;
  }, [bgSettings.mode, bgSettings.presetId, bgSettings.customImageSrc, savedCustomBgs]);

  // Run unified Zoom/Meet-grade WebGL AR + MediaPipe pipeline (with automatic 2D Canvas fallback)
  useEffect(() => {
    if (!visible || error || !isProcessingActive) return;

    if (!bgProcessorRef.current) {
      bgProcessorRef.current = new CameraBackgroundProcessor(
        (status) => setSegStatus(status),
        (fStatus) => setFaceStatus(fStatus)
      );
    }
    const processor = bgProcessorRef.current;
    if (isBgSegActive && !isAvatarActive) {
      processor.ensureEngine();
    }
    if (isFunActive || isAvatarActive) {
      processor.ensureFaceEngine();
    }
    setSegStatus(processor.getStatus());
    setFaceStatus(processor.getFaceStatus());

    let cancelled = false;
    let rafId = 0;
    let timerId = 0;
    let glLoading = false;

    const scheduleNext = () => {
      if (cancelled) return;
      rafId = window.requestAnimationFrame(renderTick);
    };

    const ensureLazyWebGL = (glCanvas: HTMLCanvasElement) => {
      if (arSceneRef.current || glLoading) return;
      glLoading = true;
      import('../utils/arWebGLScene')
        .then((mod) => {
          glLoading = false;
          if (cancelled || !useWebGL) return;
          const scene = new mod.ArWebGLScene(glCanvas);
          if (!scene.isReady()) {
            scene.dispose();
            setGlReady(false);
            setUseWebGL(false);
            return;
          }
          arSceneRef.current = scene;
          setGlReady(true);
        })
        .catch(() => {
          glLoading = false;
          if (!cancelled) {
            setGlReady(false);
            setUseWebGL(false);
          }
        });
    };

    const renderTick = () => {
      if (cancelled) return;
      if (document.hidden || paused) {
        scheduleNext();
        return;
      }

      const vid = videoRef.current;
      if (!vid || vid.readyState < 2 || vid.videoWidth === 0) {
        scheduleNext();
        return;
      }

      try {
        const box = previewBoxRef.current;
        if (box && (bgSettingsRef.current.funFilter !== 'none' || bgSettingsRef.current.avatarEnabled)) {
          const rw = Math.round(box.clientWidth);
          const rh = Math.round(box.clientHeight);
          if (rw > 0 && rh > 0) {
            const key = `${rw}x${rh}`;
            if (lastPreviewSizeRef.current && lastPreviewSizeRef.current !== key) {
              console.warn(`[CameraAR] Preview size changed: ${lastPreviewSizeRef.current} -> ${key}`);
              processor.recenterFilter();
              arSceneRef.current?.recenter();
            }
            lastPreviewSizeRef.current = key;
          }
        }

        if (bgSettingsRef.current.avatarEnabled) {
          const canvas = outputCanvasRef.current;
          if (canvas) {
            const cid = bgSettingsRef.current.customAvatarId;
            const customRec = cid
              ? savedCustomAvatarsRef.current.find((a) => a.id === cid) || null
              : null;
            const customPayload =
              customRec && customAvatarImgRef.current
                ? { img: customAvatarImgRef.current, settings: customRec.settings }
                : null;
            const audioLevel = micLipSyncRef.current?.isActive()
              ? micLipSyncRef.current.getMouthLevel()
              : 0;
            processor.renderAvatarFrame(
              vid,
              canvas,
              bgSettingsRef.current,
              mirroredRef.current,
              bgImageRef.current,
              customPayload,
              audioLevel
            );
          }
          scheduleNext();
          return;
        }

        const wantWebGL = useWebGL && bgSettingsRef.current.funFilter !== 'none';
        const glCanvas = webglCanvasRef.current;
        if (wantWebGL && glCanvas) {
          ensureLazyWebGL(glCanvas);
          const arScene = arSceneRef.current;
          if (arScene && arScene.isReady()) {
            const pose = processor.renderBaseAndDetect(vid, bgSettingsRef.current, bgImageRef.current);
            const baseCanvas = processor.getBaseCanvas();
            if (baseCanvas.width > 0 && baseCanvas.height > 0) {
              const ok = arScene.renderFrame(
                baseCanvas,
                pose,
                bgSettingsRef.current.funFilter,
                mirroredRef.current,
                bgSettingsRef.current.mode === 'transparent',
                bgSettingsRef.current.filterOffsetY,
                bgSettingsRef.current.filterScale,
                baseCanvas.width,
                baseCanvas.height,
                bgSettingsRef.current.occluderEnabled
              );
              if (!ok) {
                arScene.dispose();
                arSceneRef.current = null;
                setGlReady(false);
                setUseWebGL(false);
              } else if (arScene.isSoftwareRenderer()) {
                // Pace software WebGL cleanly so the whiteboard UI NEVER freezes!
                arScene.afterDraw(scheduleNext, (id) => {
                  timerId = id;
                });
                return;
              }
            }
          } else {
            // While lazy WebGL module initializes, draw live 2D frame with zero freeze/blackout
            const canvas = outputCanvasRef.current;
            if (canvas) {
              processor.renderFrame(vid, canvas, bgSettingsRef.current, mirroredRef.current, bgImageRef.current);
            }
          }
        } else {
          const canvas = outputCanvasRef.current;
          if (canvas) {
            processor.renderFrame(vid, canvas, bgSettingsRef.current, mirroredRef.current, bgImageRef.current);
          }
        }
      } catch (err) {
        console.warn('[CameraAR] Recovered from frame error:', err);
        if (arSceneRef.current) {
          arSceneRef.current.dispose();
          arSceneRef.current = null;
        }
        setGlReady(false);
        setUseWebGL(false);
      }

      scheduleNext();
    };
    scheduleNext();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [visible, error, isProcessingActive, isBgSegActive, isFunActive, isAvatarActive, paused, useWebGL]);

  // Clean up WebGL & processor state on unmount (and dispose WebGL when enhancements turn off or avatar mode takes over)
  useEffect(() => {
    if ((!isProcessingActive || !isFunActive || isAvatarActive) && arSceneRef.current) {
      arSceneRef.current.dispose();
      arSceneRef.current = null;
      setGlReady(false);
    }
  }, [isProcessingActive, isFunActive, isAvatarActive]);

  useEffect(() => {
    return () => {
      arSceneRef.current?.dispose();
      arSceneRef.current = null;
      bgProcessorRef.current?.dispose();
    };
  }, []);

  // Sync live snapshot for Board-Only Recording compositor
  useEffect(() => {
    if (!cameraSnapshotRef) return;
    const activeCanvas =
      useWebGL && isFunActive && !isAvatarActive && glReady ? webglCanvasRef.current : outputCanvasRef.current;
    cameraSnapshotRef.current = {
      active: Boolean(visible && !error),
      minimized: Boolean(minimized || suppressVisualForRecording),
      videoEl: videoRef.current,
      canvasEl: isProcessingActive ? activeCanvas : null,
      isTransparentBg,
      viewportRect: {
        x: clampedPos.x,
        y: clampedPos.y,
        width: frameWidth,
        height: frameHeight,
      },
      shape: frameShape,
      borderColor,
      mirrored,
    };
  }, [
    cameraSnapshotRef,
    visible,
    error,
    minimized,
    suppressVisualForRecording,
    isProcessingActive,
    isFunActive,
    isAvatarActive,
    useWebGL,
    glReady,
    isTransparentBg,
    clampedPos.x,
    clampedPos.y,
    frameWidth,
    frameHeight,
    frameShape,
    borderColor,
    mirrored,
  ]);

  if (!visible) return null;

  const applySizePreset = (preset: CameraSizePreset) => {
    setSizePreset(preset);
    const b = getSafeWorkspaceBounds(workspaceRef);
    let targetW = 268;
    if (preset === 'fill') {
      const maxFitW = Math.min(b.width - 16, Math.floor((b.height - 24) * shapeDef.aspectRatio));
      targetW = Math.max(200, Math.min(760, maxFitW));
    } else {
      targetW = Math.min(SIZE_PRESET_WIDTHS[preset], b.width - 12);
    }
    const targetH = Math.round(targetW / shapeDef.aspectRatio);
    setFrameWidth(targetW);
    setPos((prev) =>
      preset === 'fill'
        ? {
            x: b.left + Math.max(0, (b.width - targetW) / 2),
            y: b.top + Math.max(0, (b.height - targetH) / 2),
          }
        : clampPosition(prev.x, prev.y, targetW, targetH)
    );
    soundEngine.playClick();
  };

  const applyPositionPreset = (preset: CameraPositionPreset) => {
    const b = getSafeWorkspaceBounds(workspaceRef);
    let nx = b.left;
    let ny = b.top;
    if (preset === 'top-left') {
      nx = b.left;
      ny = b.top;
    } else if (preset === 'top-right') {
      nx = b.right - frameWidth;
      ny = b.top;
    } else if (preset === 'bottom-left') {
      nx = b.left;
      ny = b.bottom - frameHeight;
    } else if (preset === 'bottom-right') {
      nx = b.right - frameWidth;
      ny = b.bottom - frameHeight;
    } else {
      nx = b.left + (b.width - frameWidth) / 2;
      ny = b.top + (b.height - frameHeight) / 2;
    }
    setPos(clampPosition(nx, ny, frameWidth, frameHeight));
    soundEngine.playClick();
  };

  const startDrag = (e: React.PointerEvent) => {
    if (isInteractiveTarget(e.target)) return;
    e.stopPropagation();
    setSelected(true);
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = clampedPos.x;
    const oy = clampedPos.y;
    const onMove = (ev: PointerEvent) => {
      setPos(clampPosition(ox + (ev.clientX - sx), oy + (ev.clientY - sy), frameWidth, frameHeight));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startResize = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setSelected(true);
    const sx = e.clientX;
    const sy = e.clientY;
    const origW = frameWidth;
    const b = getSafeWorkspaceBounds(workspaceRef);
    const maxW = Math.min(b.width - 12, Math.floor((b.height - 12) * shapeDef.aspectRatio), 760);

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - sx;
      const dy = (ev.clientY - sy) * shapeDef.aspectRatio;
      const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      const nextW = Math.max(130, Math.min(maxW, Math.round(origW + delta)));
      const nextH = Math.round(nextW / shapeDef.aspectRatio);
      setFrameWidth(nextW);
      setSizePreset(nextW < 210 ? 'sm' : nextW < 320 ? 'md' : nextW < 460 ? 'lg' : 'fill');
      setPos((prev) => clampPosition(prev.x, prev.y, nextW, nextH));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const toggleFreeze = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (paused) {
      vid.play().catch(() => {});
      setPaused(false);
    } else {
      vid.pause();
      setPaused(true);
    }
  };

  const captureFrame = () => {
    const activeCanvas =
      useWebGL && isFunActive && !isAvatarActive && glReady ? webglCanvasRef.current : outputCanvasRef.current;
    if (isProcessingActive && activeCanvas && activeCanvas.width > 0) {
      onSnapToBoard(
        encodeCanvasSharpLightweight(activeCanvas, {
          hasAlpha: isTransparentBg,
          quality: 0.92,
        })
      );
      soundEngine.playCheck();
      return;
    }
    const vid = videoRef.current;
    if (!vid || vid.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (mirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(vid, 0, 0);
    onSnapToBoard(encodeCanvasSharpLightweight(canvas, { hasAlpha: false, quality: 0.91 }));
    soundEngine.playCheck();
  };

  const handleUploadBgImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    imageFiles.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        const img = new Image();
        img.onload = () => {
          const maxSide = 960;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height, 1));
          const c = document.createElement('canvas');
          c.width = Math.max(160, Math.round(img.width * scale));
          c.height = Math.max(90, Math.round(img.height * scale));
          const ctx = c.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, c.width, c.height);
          const compressed = c.toDataURL('image/jpeg', 0.8);
          const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 22) || (isAr ? 'خلفية محفوظة' : 'Saved BG');
          const entry: SavedCameraBgImage = {
            id: `bg_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
            name: cleanName,
            dataUrl: compressed,
            createdAt: Date.now() + idx,
          };
          saveCustomCameraBg(entry)
            .then((nextList) => {
              setSavedCustomBgs(nextList);
              if (idx === imageFiles.length - 1) {
                updateBgSettings({
                  mode: 'image',
                  presetId: `saved:${entry.id}`,
                  customImageSrc: null,
                });
                soundEngine.playCheck();
              }
            })
            .catch(() => {});
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDeleteSavedBg = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteCustomCameraBg(id)
      .then((nextList) => {
        setSavedCustomBgs(nextList);
        if (bgSettings.presetId === `saved:${id}`) {
          const fallbackPreset = nextList[0] ? `saved:${nextList[0].id}` : 'classroom';
          updateBgSettings({ presetId: fallbackPreset });
        }
        soundEngine.playClick();
      })
      .catch(() => {});
  };

  const handleCaptureEmptyWall = () => {
    const vid = videoRef.current;
    if (!vid || vid.videoWidth === 0) return;
    if (!bgProcessorRef.current) {
      bgProcessorRef.current = new CameraBackgroundProcessor((status) => setSegStatus(status));
    }
    const ok = bgProcessorRef.current.captureBackgroundReference(vid);
    if (ok) {
      setHasBgRef(true);
      soundEngine.playCheck();
    }
  };

  const handleToggleMicSync = async () => {
    if (!micLipSyncRef.current) {
      micLipSyncRef.current = new MicLipSyncEngine();
    }
    if (micSyncEnabled) {
      micLipSyncRef.current.stop();
      setMicSyncEnabled(false);
      soundEngine.playClick();
      return;
    }
    const ok = await micLipSyncRef.current.start();
    setMicSyncEnabled(ok);
    if (ok) soundEngine.playCheck();
  };

  const handlePickAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const defaultName =
          file.name.replace(/\.[^.]+$/, '').slice(0, 22) ||
          (isAr ? 'شخصيتي' : 'My Avatar');
        const settings = buildDefaultCustomSettingsFromHints();
        const previewUrl = processCustomAvatarImage(img, {
          zoom: 1,
          panX: 0,
          panY: 0,
          removeBg: settings.removeBg,
          edgeFeather: settings.edgeFeather,
          outputSize: 360,
        });
        setAvatarDraft({
          img,
          previewUrl,
          name: defaultName,
          zoom: 1,
          panX: 0,
          panY: 0,
          removeBg: settings.removeBg,
          edgeFeather: settings.edgeFeather,
          settings,
        });
        soundEngine.playClick();
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const updateAvatarDraftCrop = (
    patch: Partial<{ zoom: number; panX: number; panY: number; removeBg: boolean; edgeFeather: number; name: string }>
  ) => {
    setAvatarDraft((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...patch };
      const shouldReprocess =
        patch.zoom !== undefined ||
        patch.panX !== undefined ||
        patch.panY !== undefined ||
        patch.removeBg !== undefined ||
        patch.edgeFeather !== undefined;
      if (shouldReprocess) {
        next.previewUrl = processCustomAvatarImage(next.img, {
          zoom: next.zoom,
          panX: next.panX,
          panY: next.panY,
          removeBg: next.removeBg,
          edgeFeather: next.edgeFeather,
          outputSize: 360,
        });
        next.settings = {
          ...next.settings,
          removeBg: next.removeBg,
          edgeFeather: next.edgeFeather,
        };
      }
      return next;
    });
  };

  const handleSaveAvatarDraft = () => {
    if (!avatarDraft || !avatarDraft.previewUrl) return;
    const entry: CustomAvatarRecord = {
      id: `av_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: avatarDraft.name.trim().slice(0, 28) || (isAr ? 'شخصيتي' : 'My Avatar'),
      dataUrl: avatarDraft.previewUrl,
      settings: avatarDraft.settings,
      createdAt: Date.now(),
    };
    saveCustomAvatar(entry)
      .then((nextList) => {
        setSavedCustomAvatars(nextList);
        updateBgSettings({ avatarEnabled: true, customAvatarId: entry.id });
        setAvatarCategory('all');
        setAvatarDraft(null);
        soundEngine.playCheck();
      })
      .catch(() => {});
  };

  const handleUpdateCustomAvatarSettings = (
    id: string,
    patch: Partial<CustomAvatarSettings>
  ) => {
    setSavedCustomAvatars((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, settings: { ...a.settings, ...patch } } : a
      )
    );
    updateCustomAvatarRecord(id, { settings: patch as CustomAvatarSettings }).catch(() => {});
  };

  const handleRenameCustomAvatar = (id: string) => {
    const clean = editingAvatarName.trim().slice(0, 28);
    setEditingAvatarId(null);
    if (!clean) return;
    setSavedCustomAvatars((prev) =>
      prev.map((a) => (a.id === id ? { ...a, name: clean } : a))
    );
    updateCustomAvatarRecord(id, { name: clean }).catch(() => {});
    soundEngine.playClick();
  };

  const handleDeleteCustomAvatar = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteCustomAvatar(id)
      .then((nextList) => {
        setSavedCustomAvatars(nextList);
        if (bgSettings.customAvatarId === id) {
          updateBgSettings({ customAvatarId: null });
        }
        soundEngine.playClick();
      })
      .catch(() => {});
  };

  // Show compact pill when user minimizes without dropping the camera MediaStream
  if (minimized) {
    return (
      <div
        style={{ zIndex: 36 }}
        className="fixed bottom-16 end-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 text-white border border-sky-400/70 shadow-xl backdrop-blur-md text-xs font-extrabold"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="flex items-center gap-1.5 hover:text-sky-300 cursor-pointer"
          title={isAr ? 'إظهار الكاميرا' : 'Show Camera'}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{isAr ? 'إظهار الكاميرا' : 'Show Camera'}</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 rounded-full hover:bg-rose-500/30 text-rose-300 cursor-pointer"
          title={isAr ? 'إيقاف الكاميرا' : 'Stop Camera'}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const controlsVisible = hovered || selected || activePanel !== 'none' || Boolean(error);
  const bounds = getSafeWorkspaceBounds(workspaceRef);
  const placeToolbarAbove = clampedPos.y - bounds.top > 70;
  const hasBorder = borderColor !== 'transparent';
  const zOrder = aboveBoards ? 36 : 26;

  return (
    <div
      ref={frameContainerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={(e) => {
        setSelected(true);
        startDrag(e);
      }}
      style={{
        left: clampedPos.x,
        top: clampedPos.y,
        width: frameWidth,
        height: frameHeight,
        zIndex: zOrder,
        opacity: suppressVisualForRecording ? 0 : 1,
        pointerEvents: suppressVisualForRecording ? 'none' : 'auto',
      }}
      className="fixed select-none cursor-grab active:cursor-grabbing touch-none group"
    >
      {/* Outer Shape Contour Wrapper (Handles drop-shadow + clean colored rim matching exact clip-path) */}
      <div
        className="w-full h-full relative"
        style={{
          filter: isTransparentBg
            ? 'drop-shadow(0 10px 18px rgba(15, 23, 42, 0.28))'
            : 'drop-shadow(0 14px 28px rgba(15, 23, 42, 0.34))',
        }}
      >
        <div
          className="w-full h-full transition-all duration-200"
          style={{
            padding: hasBorder && !isTransparentBg ? '4px' : '0px',
            backgroundColor: hasBorder && !isTransparentBg ? borderColor : 'transparent',
            borderRadius: isTransparentBg ? undefined : shapeDef.borderRadius,
            clipPath: isTransparentBg ? undefined : shapeDef.clipPath,
          }}
        >
          <div
            ref={previewBoxRef}
            className={`w-full h-full ${isTransparentBg ? 'bg-transparent' : 'bg-slate-950'} overflow-hidden relative flex items-center justify-center`}
            style={{
              borderRadius: !isTransparentBg
                ? shapeDef.innerBorderRadius || shapeDef.borderRadius
                : undefined,
              clipPath: isTransparentBg ? undefined : shapeDef.clipPath,
            }}
          >
            {error ? (
              <div className="p-3 text-center space-y-2">
                <p className="text-[11px] font-bold text-rose-300 leading-snug">{error}</p>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setRetryNonce((n) => n + 1)}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                >
                  {isAr ? 'إعادة المحاولة' : 'Retry'}
                </button>
              </div>
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    transform: mirrored ? 'scaleX(-1)' : undefined,
                  }}
                  className={`w-full h-full object-cover ${isProcessingActive ? 'opacity-0 absolute inset-0 pointer-events-none' : ''}`}
                />
                {isProcessingActive && (
                  <canvas
                    ref={outputCanvasRef}
                    className={`w-full h-full z-10 ${isTransparentBg ? 'object-contain' : 'object-cover'} ${
                      useWebGL && isFunActive && !isAvatarActive && glReady ? 'opacity-0 absolute inset-0 pointer-events-none' : 'relative'
                    }`}
                  />
                )}
                {isProcessingActive && useWebGL && isFunActive && !isAvatarActive && (
                  <canvas
                    ref={webglCanvasRef}
                    className={`w-full h-full z-10 ${isTransparentBg ? 'object-contain' : 'object-cover'} ${
                      !glReady ? 'opacity-0 absolute inset-0 pointer-events-none' : 'relative'
                    }`}
                  />
                )}
              </>
            )}

            {isProcessingActive && !error && (faceStatus === 'loading' || segStatus === 'loading') && (
              <div className="pointer-events-none absolute bottom-2 start-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-900/90 text-white text-[9px] font-bold whitespace-nowrap border border-white/15">
                {faceStatus === 'loading'
                  ? isAr
                    ? 'جاري تفعيل تتبع الوجه 3D...'
                    : 'Loading 3D Tracking...'
                  : isAr
                  ? 'جاري تجهيز عزل الخلفية...'
                  : 'Loading Cutout...'}
              </div>
            )}

            {paused && !error && (
              <div className="pointer-events-none absolute top-2 start-2 px-2 py-0.5 rounded-full bg-amber-500/90 text-white text-[10px] font-black">
                {isAr ? 'مُجمّدة' : 'Paused'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Aspect-Ratio Preserving Corner Drag Resize Handle */}
      {controlsVisible && (
        <button
          type="button"
          onPointerDown={startResize}
          className="absolute -bottom-1.5 -end-1.5 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border-2 border-sky-500 shadow-lg flex items-center justify-center text-sky-600 dark:text-sky-300 cursor-nwse-resize hover:scale-110 transition-transform z-20 touch-none"
          title={isAr ? 'اسحب لتغيير الحجم مع الحفاظ على التناسب' : 'Drag to resize (aspect locked)'}
        >
          <Maximize2 className="w-3 h-3" />
        </button>
      )}

      {/* Compact Hover / Selection Mini Control Bar */}
      {controlsVisible && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={`animate-ui-pop absolute left-1/2 -translate-x-1/2 ${
            placeToolbarAbove ? 'bottom-full mb-2' : 'top-full mt-2'
          } z-30 flex flex-col items-center gap-1.5 max-w-[92vw]`}
        >
          {/* Main Icon Strip */}
          <div className="flex items-center gap-0.5 sm:gap-1 px-2 py-1 rounded-2xl bg-slate-900/95 text-white border border-slate-700/90 shadow-2xl whitespace-nowrap">
            <span
              className="px-1 text-slate-400 flex items-center cursor-grab"
              title={isAr ? 'اسحب الإطار لتحريكه' : 'Drag frame to move'}
            >
              <Move className="w-3.5 h-3.5" />
            </span>

            {/* Position Menu Toggle */}
            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'position' ? 'none' : 'position'))}
              className={`p-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                activePanel === 'position' ? 'bg-sky-600 text-white' : 'hover:bg-white/10'
              }`}
              title={isAr ? 'تحديد سريع للمكان' : 'Quick Position'}
            >
              <Crosshair className="w-3.5 h-3.5" />
            </button>

            {/* Size Menu Toggle */}
            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'size' ? 'none' : 'size'))}
              className={`px-1.5 py-1 rounded-xl text-[11px] font-black transition-colors cursor-pointer ${
                activePanel === 'size' ? 'bg-sky-600 text-white' : 'hover:bg-white/10'
              }`}
              title={isAr ? 'حجم الكاميرا' : 'Size Presets'}
            >
              {sizePreset === 'sm' ? 'S' : sizePreset === 'md' ? 'M' : sizePreset === 'lg' ? 'L' : 'Max'}
            </button>

            {/* Frame Shape & Color Menu Toggle */}
            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'frame' ? 'none' : 'frame'))}
              className={`p-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                activePanel === 'frame' ? 'bg-violet-600 text-white' : 'hover:bg-white/10'
              }`}
              title={isAr ? 'شكل الإطار والحدود' : 'Frame Shape & Border'}
            >
              <Shapes className="w-3.5 h-3.5" />
            </button>

            {/* Virtual Background, Beauty & Funny Filters Toggle */}
            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'background' ? 'none' : 'background'))}
              className={`px-1.5 py-1 rounded-xl text-[10px] font-extrabold flex items-center gap-1 transition-colors cursor-pointer ${
                activePanel === 'background'
                  ? 'bg-emerald-600 text-white'
                  : isProcessingActive
                  ? 'bg-emerald-600/80 text-white hover:bg-emerald-500'
                  : 'hover:bg-white/10'
              }`}
              title={
                isAr
                  ? 'خلفيات الكاميرا وفلاتر التجميل والفلاتر المضحكة'
                  : 'Camera Backgrounds, Beauty & Fun Filters'
              }
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isAr ? 'تأثيرات' : 'FX'}</span>
            </button>

            <div className="h-4 border-s border-slate-700 mx-0.5" />

            {/* Mirror Flip */}
            <button
              type="button"
              onClick={() => {
                bgProcessorRef.current?.recenterFilter();
                arSceneRef.current?.recenter();
                setMirrored((m) => !m);
              }}
              className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                mirrored ? 'bg-sky-600 text-white' : 'hover:bg-white/10'
              }`}
              title={isAr ? 'عكس أفقي (مرآة)' : 'Mirror Flip'}
            >
              <FlipHorizontal className="w-3.5 h-3.5" />
            </button>

            {/* Freeze / Resume */}
            <button
              type="button"
              onClick={toggleFreeze}
              disabled={Boolean(error)}
              className={`p-1.5 rounded-xl transition-colors disabled:opacity-40 cursor-pointer ${
                paused ? 'bg-amber-500 text-white' : 'hover:bg-white/10'
              }`}
              title={isAr ? 'تجميد / استئناف الصورة' : 'Freeze / Resume'}
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            {/* Switch Front/Back Camera */}
            <button
              type="button"
              onClick={() => {
                setPaused(false);
                setFacingMode((f) => (f === 'user' ? 'environment' : 'user'));
              }}
              className="p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
              title={isAr ? 'تبديل الكاميرا' : 'Switch Camera'}
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            {/* Z-Order Layer Toggle */}
            <button
              type="button"
              onClick={() => setAboveBoards((v) => !v)}
              className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                !aboveBoards ? 'bg-indigo-600 text-white' : 'hover:bg-white/10'
              }`}
              title={
                aboveBoards
                  ? isAr
                    ? 'الطبقة: أمام العناصر (انقر للخلف قليلاً)'
                    : 'Layer: Front (tap to lower behind toolbars)'
                  : isAr
                  ? 'الطبقة: خلف الأدوات العائمة'
                  : 'Layer: Lower Z-order'
              }
            >
              <Layers className="w-3.5 h-3.5" />
            </button>

            {/* Snap Frame onto Whiteboard */}
            <button
              type="button"
              onClick={captureFrame}
              disabled={Boolean(error)}
              className="p-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-40 cursor-pointer"
              title={isAr ? 'التقاط صورة للسبورة' : 'Snap to Board'}
            >
              <Aperture className="w-3.5 h-3.5" />
            </button>

            {/* Hide / Minimize without cutting stream */}
            <button
              type="button"
              onClick={() => {
                setActivePanel('none');
                setSelected(false);
                setMinimized(true);
              }}
              className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 cursor-pointer"
              title={isAr ? 'إخفاء مؤقت (دون إيقاف البث)' : 'Minimize (keep stream live)'}
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>

            {/* Stop / Close Camera */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-rose-600 text-rose-400 hover:text-white cursor-pointer"
              title={isAr ? 'إيقاف الكاميرا' : 'Stop Camera'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Sub-Panel: Quick Position Presets */}
          {activePanel === 'position' && (
            <div className="animate-ui-pop flex items-center gap-1 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-xl text-[11px] font-bold">
              {(
                [
                  { id: 'top-right', label: isAr ? 'أعلى يمين' : 'Top R' },
                  { id: 'top-left', label: isAr ? 'أعلى يسار' : 'Top L' },
                  { id: 'center', label: isAr ? 'وسط' : 'Center' },
                  { id: 'bottom-right', label: isAr ? 'أسفل يمين' : 'Bot R' },
                  { id: 'bottom-left', label: isAr ? 'أسفل يسار' : 'Bot L' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPositionPreset(p.id)}
                  className="px-2 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-600 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {/* Sub-Panel: Quick Size Presets */}
          {activePanel === 'size' && (
            <div className="animate-ui-pop flex items-center gap-1 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-xl text-[11px] font-bold">
              {(
                [
                  { id: 'sm', label: isAr ? 'صغير' : 'Small', icon: <Minimize2 className="w-3 h-3" /> },
                  { id: 'md', label: isAr ? 'متوسط' : 'Medium' },
                  { id: 'lg', label: isAr ? 'كبير' : 'Large' },
                  { id: 'fill', label: isAr ? 'ملء المساحة' : 'Fill', icon: <Maximize2 className="w-3 h-3" /> },
                ] as Array<{ id: CameraSizePreset; label: string; icon?: React.ReactNode }>
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => applySizePreset(s.id)}
                  className={`px-2.5 py-1 rounded-xl flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                    sizePreset === s.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {s.icon}
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Sub-Panel: 20 Frame Shapes with Mini Previews & 12 Border Colors */}
          {activePanel === 'frame' && (
            <div className="animate-ui-pop p-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl space-y-2 w-[290px] sm:w-[320px] max-w-[92vw]">
              <div className="flex items-center justify-between px-0.5 text-[10px] font-black">
                <span className="flex items-center gap-1">
                  <Shapes className="w-3.5 h-3.5 text-violet-500" />
                  {isAr ? 'أشكال إطار الكاميرا' : 'Camera Frame Shapes'}
                </span>
                <span className="font-mono-num text-[9px] text-slate-500">
                  {CAMERA_FRAME_SHAPES.length}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 max-h-52 overflow-y-auto pe-0.5">
                {CAMERA_FRAME_SHAPES.map((sh) => {
                  const active = frameShape === sh.id;
                  const previewW = sh.aspectRatio >= 1 ? 26 : Math.round(26 * sh.aspectRatio);
                  const previewH = sh.aspectRatio >= 1 ? Math.round(26 / sh.aspectRatio) : 26;
                  return (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => {
                        setFrameShape(sh.id);
                        soundEngine.playClick();
                      }}
                      title={isAr ? sh.ar : sh.en}
                      className={`p-1.5 rounded-xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                        active
                          ? 'bg-violet-50 dark:bg-violet-950/40 border-violet-500 ring-2 ring-violet-500/30 text-violet-700 dark:text-violet-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-violet-400'
                      }`}
                    >
                      <span
                        className="block shrink-0 transition-colors"
                        style={{
                          width: previewW,
                          height: previewH,
                          background: active
                            ? 'linear-gradient(135deg,#8B5CF6,#38BDF8)'
                            : borderColor !== 'transparent'
                            ? borderColor
                            : '#94A3B8',
                          borderRadius: sh.borderRadius,
                          clipPath: sh.clipPath,
                        }}
                      />
                      <span className="text-[8.5px] font-bold truncate max-w-full leading-none">
                        {isAr ? sh.ar : sh.en}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-[9.5px] font-extrabold text-slate-500 block">
                  {isAr ? 'لون الإطار:' : 'Border Color:'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {CAMERA_BORDER_COLORS.map((bc) => (
                    <button
                      key={bc.id}
                      type="button"
                      onClick={() => setBorderColor(bc.color)}
                      style={{
                        backgroundColor: bc.color === 'transparent' ? '#E2E8F0' : bc.color,
                      }}
                      className={`w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 flex items-center justify-center text-[9px] font-black text-slate-600 cursor-pointer transition-transform hover:scale-110 ${
                        borderColor === bc.color ? 'ring-2 ring-sky-500 ring-offset-1' : ''
                      }`}
                      title={isAr ? bc.ar : bc.en}
                    >
                      {bc.color === 'transparent' ? '×' : ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sub-Panel: 4-Tab Camera Effects (Backgrounds / Beauty / Cartoon / Hats, Headwear, Wigs & Filters) */}
          {activePanel === 'background' && (
            <div className="animate-ui-pop p-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl space-y-2.5 w-[308px] sm:w-[356px] max-w-[94vw] max-h-[64vh] overflow-y-auto">
              {/* Header + Reset */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  {isAr ? 'استوديو الكاميرا والفلاتر' : 'Camera Studio & FX'}
                </span>
                {isProcessingActive && (
                  <button
                    type="button"
                    onClick={() => {
                      updateBgSettings({
                        mode: 'none',
                        beautySmooth: 0,
                        brightness: 100,
                        warmth: 0,
                        toneFilter: 'none',
                        cartoonStyle: 'none',
                        cartoonIntensity: 68,
                        funFilter: 'none',
                        filterOffsetY: 0,
                        filterScale: 100,
                        avatarEnabled: false,
                      });
                      soundEngine.playClick();
                    }}
                    className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 text-slate-600 dark:text-slate-300 flex items-center gap-0.5 cursor-pointer"
                    title={isAr ? 'إعادة ضبط الكل' : 'Reset all effects'}
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
                  </button>
                )}
              </div>

              {/* 1-Click Mode Toggle: Camera + Filters vs Full Live Cartoon Avatar */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
                <button
                  type="button"
                  onClick={() => {
                    updateBgSettings({ avatarEnabled: false });
                    if (bgTab === 'avatar') setBgTab('fun');
                    soundEngine.playClick();
                  }}
                  className={`px-2 py-1 rounded-lg text-[9.5px] font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    !isAvatarActive
                      ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Camera className="w-3 h-3 shrink-0" />
                  <span>{isAr ? 'الكاميرا + الفلاتر' : 'Camera + FX'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateBgSettings({ avatarEnabled: true });
                    setBgTab('avatar');
                    soundEngine.playClick();
                  }}
                  className={`px-2 py-1 rounded-lg text-[9.5px] font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    isAvatarActive
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Bot className="w-3 h-3 shrink-0" />
                  <span>{isAr ? 'أفاتار كرتوني حي' : 'Live Avatar'}</span>
                </button>
              </div>

              {/* 5-Tab Switcher: Background / Beauty / Cartoon / Hats & Filters / Live Avatar */}
              <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 text-[8.5px] font-extrabold">
                {(
                  [
                    {
                      id: 'bg' as const,
                      ar: 'خلفية',
                      en: 'Backdrop',
                      icon: <Sparkles className="w-3 h-3 shrink-0" />,
                      active: isBgSegActive,
                    },
                    {
                      id: 'beauty' as const,
                      ar: 'تجميل',
                      en: 'Beauty',
                      icon: <Wand2 className="w-3 h-3 shrink-0" />,
                      active: isBeautyActive,
                    },
                    {
                      id: 'cartoon' as const,
                      ar: 'كرتون',
                      en: 'Cartoon',
                      icon: <Palette className="w-3 h-3 shrink-0" />,
                      active: isCartoonActive,
                    },
                    {
                      id: 'fun' as const,
                      ar: 'فلاتر',
                      en: 'Hats',
                      icon: <Smile className="w-3 h-3 shrink-0" />,
                      active: isFunActive,
                    },
                    {
                      id: 'avatar' as const,
                      ar: 'أفاتار',
                      en: 'Avatar',
                      icon: <Bot className="w-3 h-3 shrink-0" />,
                      active: isAvatarActive,
                    },
                  ]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setBgTab(t.id);
                      soundEngine.playClick();
                    }}
                    className={`relative px-0.5 py-1.5 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all whitespace-nowrap cursor-pointer ${
                      bgTab === t.id
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t.icon}
                    <span className="truncate max-w-full leading-none">{isAr ? t.ar : t.en}</span>
                    {t.active && (
                      <span className="absolute top-0.5 end-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {/* TAB 1: Virtual Backgrounds (18 Presets + Upload + Solid + Blur + Hide) */}
              {bgTab === 'bg' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="grid grid-cols-5 gap-1 text-[10px] font-bold flex-1">
                      {(
                        [
                          { id: 'none', ar: 'بدون', en: 'None' },
                          { id: 'blur', ar: 'تغبيش ناعم', en: 'Blur' },
                          { id: 'transparent', ar: 'إخفاء', en: 'Hide' },
                          { id: 'color', ar: 'لون', en: 'Color' },
                          { id: 'image', ar: 'خلفيات', en: 'Presets' },
                        ] as Array<{ id: CameraBgMode; ar: string; en: string }>
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            updateBgSettings({ mode: m.id });
                            soundEngine.playClick();
                          }}
                          className={`px-1 py-1.5 rounded-xl border transition-all whitespace-nowrap cursor-pointer ${
                            bgSettings.mode === m.id
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {isAr ? m.ar : m.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  {isBgSegActive && (
                    <div className="flex items-center justify-between text-[9px] font-bold text-slate-500 dark:text-slate-400 px-0.5">
                      <span>{isAr ? 'حالة العزل:' : 'Cutout Engine:'}</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        {segStatus === 'ml'
                          ? isAr
                            ? 'عزل ذكي AI'
                            : 'AI Cutout'
                          : segStatus === 'loading'
                          ? isAr
                            ? 'جاري تجهيز العزل...'
                            : 'Loading AI...'
                          : isAr
                          ? 'وضع محلي'
                          : 'Local Mode'}
                      </span>
                    </div>
                  )}

                  {/* Blur Slider */}
                  {bgSettings.mode === 'blur' && (
                    <div className="space-y-1 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span>{isAr ? 'قوة تمويه الخلفية' : 'Blur Strength'}</span>
                        <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
                          {bgSettings.blurStrength}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={26}
                        value={bgSettings.blurStrength}
                        onChange={(e) => updateBgSettings({ blurStrength: Number(e.target.value) })}
                        className="w-full h-1.5 accent-emerald-600 cursor-pointer"
                      />
                    </div>
                  )}

                  {/* Solid Color Swatches */}
                  {bgSettings.mode === 'color' && (
                    <div className="grid grid-cols-4 gap-1.5">
                      {CAMERA_BG_SOLID_COLORS.map((sc) => {
                        const active = bgSettings.solidColor.toLowerCase() === sc.color.toLowerCase();
                        return (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => {
                              updateBgSettings({ solidColor: sc.color });
                              soundEngine.playClick();
                            }}
                            className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                              active
                                ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/30'
                                : 'border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                            }`}
                            title={isAr ? sc.ar : sc.en}
                          >
                            <span
                              className="w-6 h-6 rounded-full border border-black/15 shadow-xs"
                              style={{ backgroundColor: sc.color }}
                            />
                            <span className="text-[9px] font-bold truncate max-w-full">
                              {isAr ? sc.ar : sc.en}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* 18 Built-in Background Images + Permanent Saved Uploaded Gallery */}
                  {bgSettings.mode === 'image' && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => bgFileInputRef.current?.click()}
                          className="flex-1 px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{isAr ? 'رفع وحفظ صورة مع الخلفيات' : 'Upload & Save Photo'}</span>
                        </button>
                        <input
                          ref={bgFileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleUploadBgImage}
                          className="hidden"
                        />
                      </div>

                      <div className="flex items-center justify-between px-0.5 text-[9px] font-bold text-slate-500">
                        <span>
                          {savedCustomBgs.length > 0
                            ? isAr
                              ? `الخلفيات (${savedCustomBgs.length} محفوظة + ${CAMERA_BG_IMAGE_PRESETS.length} جاهزة)`
                              : `Backdrops (${savedCustomBgs.length} saved + ${CAMERA_BG_IMAGE_PRESETS.length} built-in)`
                            : isAr
                            ? 'اختر خلفية جاهزة أو ارفع صورك'
                            : 'Pick a scene or upload your own'}
                        </span>
                        <span className="font-mono-num">
                          {savedCustomBgs.length + CAMERA_BG_IMAGE_PRESETS.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pe-0.5">
                        {savedCustomBgs.map((saved) => {
                          const targetPreset = `saved:${saved.id}`;
                          const active = bgSettings.presetId === targetPreset;
                          return (
                            <div
                              key={saved.id}
                              role="button"
                              tabIndex={0}
                              onClick={() => {
                                updateBgSettings({ presetId: targetPreset });
                                soundEngine.playClick();
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  updateBgSettings({ presetId: targetPreset });
                                  soundEngine.playClick();
                                }
                              }}
                              className={`group/bg relative h-12 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                                active
                                  ? 'border-sky-500 ring-2 ring-sky-500/30'
                                  : 'border-sky-200 dark:border-sky-800 hover:border-sky-400'
                              }`}
                              title={saved.name}
                            >
                              <img
                                src={saved.dataUrl}
                                alt={saved.name}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={(e) => handleDeleteSavedBg(saved.id, e)}
                                className="absolute top-0.5 end-0.5 w-4 h-4 rounded-full bg-rose-600/90 hover:bg-rose-700 text-white flex items-center justify-center shadow-xs cursor-pointer"
                                title={isAr ? 'حذف هذه الخلفية' : 'Delete saved background'}
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                              </button>
                              <span className="absolute bottom-0 inset-x-0 bg-sky-900/70 text-white text-[8px] font-bold py-0.5 px-0.5 truncate text-center">
                                {saved.name}
                              </span>
                            </div>
                          );
                        })}
                        {CAMERA_BG_IMAGE_PRESETS.map((preset) => {
                          const active = bgSettings.presetId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                updateBgSettings({ presetId: preset.id });
                                soundEngine.playClick();
                              }}
                              className={`relative h-12 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                                active
                                  ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                                  : 'border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                              }`}
                              title={isAr ? preset.ar : preset.en}
                            >
                              <img
                                src={preset.dataUrl}
                                alt={isAr ? preset.ar : preset.en}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute bottom-0 inset-x-0 bg-black/55 text-white text-[8px] font-bold py-0.5 px-0.5 truncate text-center">
                                {isAr ? preset.ar : preset.en}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Edge Feather + Offline/Chroma fallback */}
                  {isBgSegActive && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                      {isTransparentBg && (
                        <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 leading-snug">
                          {isAr
                            ? 'تم إخفاء الخلفية بالكامل لتظهري مباشرة فوق السبورة.'
                            : 'Background hidden — you float directly over the whiteboard.'}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                        <span>{isAr ? 'نعومة الحواف' : 'Edge Softness'}</span>
                        <input
                          type="range"
                          min={0}
                          max={10}
                          value={bgSettings.feather}
                          onChange={(e) => updateBgSettings({ feather: Number(e.target.value) })}
                          className="w-28 h-1.5 accent-emerald-600 cursor-pointer"
                        />
                      </div>

                      {segStatus === 'fallback' && (
                        <div className="p-2 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-1.5">
                          <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                            <span>{isAr ? 'حساسية العزل' : 'Cutout Sensitivity'}</span>
                            <input
                              type="range"
                              min={15}
                              max={85}
                              value={bgSettings.sensitivity}
                              onChange={(e) => updateBgSettings({ sensitivity: Number(e.target.value) })}
                              className="w-24 h-1.5 accent-amber-600 cursor-pointer"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1">
                              {(
                                [
                                  { id: 'auto', ar: 'تلقائي', en: 'Auto' },
                                  { id: 'green', ar: 'كروما خضراء', en: 'Green' },
                                  { id: 'blue', ar: 'زرقاء', en: 'Blue' },
                                ] as const
                              ).map((ch) => (
                                <button
                                  key={ch.id}
                                  type="button"
                                  onClick={() => updateBgSettings({ chromaColor: ch.id })}
                                  className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold border cursor-pointer ${
                                    bgSettings.chromaColor === ch.id
                                      ? 'bg-amber-600 text-white border-amber-700'
                                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                  }`}
                                >
                                  {isAr ? ch.ar : ch.en}
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={handleCaptureEmptyWall}
                              className="px-1.5 py-0.5 rounded-md bg-slate-800 text-white text-[9px] font-bold flex items-center gap-1 cursor-pointer"
                              title={
                                isAr
                                  ? 'ابتعدي عن الكاميرا لحظة ثم اضغطي لالتقاط خلفية الغرفة بدقة عالية'
                                  : 'Step aside and capture empty background for crisp cutout'
                              }
                            >
                              <Camera className="w-2.5 h-2.5" />
                              <span>
                                {hasBgRef ? (isAr ? 'تم الالتقاط' : 'Saved') : isAr ? 'التقاط الخلفية' : 'Capture BG'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Skin-Smoothing Beauty, Brightness, Warmth & Color Tones */}
              {bgTab === 'beauty' && (
                <div className="space-y-2.5">
                  {/* Skin Smoothing Slider */}
                  <div className="space-y-1 p-2 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-800/50">
                    <div className="flex items-center justify-between text-[10px] font-extrabold">
                      <span>{isAr ? 'تنعيم البشرة وإشراقها' : 'Skin Smoothing'}</span>
                      <span className="font-mono-num text-rose-600 dark:text-rose-400">
                        {bgSettings.beautySmooth}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={bgSettings.beautySmooth}
                      onChange={(e) => updateBgSettings({ beautySmooth: Number(e.target.value) })}
                      className="w-full h-1.5 accent-rose-500 cursor-pointer"
                    />
                  </div>

                  {/* Brightness (Ring-Light) Slider */}
                  <div className="space-y-1 p-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/50">
                    <div className="flex items-center justify-between text-[10px] font-extrabold">
                      <span>{isAr ? 'الإضاءة (Ring Light)' : 'Brightness'}</span>
                      <span className="font-mono-num text-amber-600 dark:text-amber-400">
                        {bgSettings.brightness}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={80}
                      max={135}
                      value={bgSettings.brightness}
                      onChange={(e) => updateBgSettings({ brightness: Number(e.target.value) })}
                      className="w-full h-1.5 accent-amber-500 cursor-pointer"
                    />
                  </div>

                  {/* Warmth Slider */}
                  <div className="space-y-1 p-2 rounded-xl bg-orange-50/60 dark:bg-orange-950/20 border border-orange-200/80 dark:border-orange-800/50">
                    <div className="flex items-center justify-between text-[10px] font-extrabold">
                      <span>{isAr ? 'دفء لون البشرة' : 'Skin Warmth'}</span>
                      <span className="font-mono-num text-orange-600 dark:text-orange-400">
                        {bgSettings.warmth}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={bgSettings.warmth}
                      onChange={(e) => updateBgSettings({ warmth: Number(e.target.value) })}
                      className="w-full h-1.5 accent-orange-500 cursor-pointer"
                    />
                  </div>

                  {/* Tone / Color Filter Swatches */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="text-[10px] font-extrabold text-slate-600 dark:text-slate-300">
                        {isAr ? 'تأثير اللون' : 'Color Tone'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          updateBgSettings({
                            beautySmooth: 0,
                            brightness: 100,
                            warmth: 0,
                            toneFilter: 'none',
                          });
                          soundEngine.playClick();
                        }}
                        className="text-[9px] font-bold text-slate-500 hover:text-rose-500 cursor-pointer"
                      >
                        {isAr ? 'إعادة ضبط التجميل' : 'Reset Beauty'}
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {CAMERA_TONE_FILTERS.map((tf) => {
                        const active = bgSettings.toneFilter === tf.id;
                        return (
                          <button
                            key={tf.id}
                            type="button"
                            onClick={() => {
                              updateBgSettings({ toneFilter: tf.id });
                              soundEngine.playClick();
                            }}
                            className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                              active
                                ? 'border-rose-500 ring-2 ring-rose-500/30 bg-rose-50/40 dark:bg-rose-950/30'
                                : 'border-slate-200 dark:border-slate-700 hover:border-rose-400'
                            }`}
                          >
                            <span
                              className="w-6 h-6 rounded-full border border-black/10 shadow-xs"
                              style={{ background: tf.swatch }}
                            />
                            <span className="text-[9px] font-bold truncate max-w-full">
                              {isAr ? tf.ar : tf.en}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Real-time Cartoon / Anime / Comic / Sketch Transform */}
              {bgTab === 'cartoon' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-[9.5px] font-bold text-slate-500 dark:text-slate-400">
                      {isAr ? 'تحويل الكاميرا إلى رسوم متحركة وفنون' : 'Turn Camera Into Cartoon & Art'}
                    </span>
                    {isCartoonActive && (
                      <button
                        type="button"
                        onClick={() => {
                          updateBgSettings({ cartoonStyle: 'none', cartoonIntensity: 68 });
                          soundEngine.playClick();
                        }}
                        className="text-[9px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Clear'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {CAMERA_CARTOON_STYLES.map((style) => {
                      const active = bgSettings.cartoonStyle === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => {
                            updateBgSettings({ cartoonStyle: style.id });
                            soundEngine.playClick();
                          }}
                          title={isAr ? style.descAr : style.descEn}
                          className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                            active
                              ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/35 ring-2 ring-amber-500/30 scale-[1.02]'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:border-amber-400'
                          }`}
                        >
                          <span
                            className="w-full h-8 rounded-lg flex items-center justify-center text-lg shadow-inner border border-white/40"
                            style={{ background: style.swatch }}
                          >
                            {style.emoji}
                          </span>
                          <span className="text-[9.5px] font-extrabold text-center truncate max-w-full">
                            {isAr ? style.ar : style.en}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {isCartoonActive && (
                    <div className="p-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-800/40 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-extrabold text-amber-800 dark:text-amber-200">
                        <span>{isAr ? 'قوة التأثير الكرتوني' : 'Cartoon Intensity'}</span>
                        <span className="font-mono-num">{bgSettings.cartoonIntensity}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        step={2}
                        value={bgSettings.cartoonIntensity}
                        onChange={(e) =>
                          updateBgSettings({ cartoonIntensity: Number(e.target.value) })
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                  )}

                  {(() => {
                    const activeStyle = CAMERA_CARTOON_STYLES.find(
                      (s) => s.id === bgSettings.cartoonStyle
                    );
                    return (
                      <p className="text-[9.5px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/40 rounded-xl px-2 py-1 text-center leading-snug">
                        {activeStyle
                          ? `${activeStyle.emoji} ${isAr ? activeStyle.descAr : activeStyle.descEn}`
                          : isAr
                          ? 'يعمل التحويل الكرتوني فوراً مع الخلفيات الافتراضية والقبعات.'
                          : 'Works live with virtual backgrounds, hats & wigs.'}
                      </p>
                    );
                  })()}
                </div>
              )}

              {/* TAB 4: Categorized Hats, Headwear/Hijabs, Wigs & Interactive Face Filters */}
              {bgTab === 'fun' && (() => {
                const filteredFunFilters =
                  funCategory === 'all'
                    ? CAMERA_FUN_FILTERS
                    : CAMERA_FUN_FILTERS.filter((f) => f.category === funCategory);
                const activeDef = CAMERA_FUN_FILTERS.find((f) => f.id === bgSettings.funFilter);
                const hint = activeDef ? (isAr ? activeDef.hintAr : activeDef.hintEn) : undefined;

                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 px-0.5 text-[9px] font-bold text-slate-500 dark:text-slate-400">
                      <span>
                        {isAr
                          ? 'قبعات، غطاء رأس، باروكات وفلاتر تفاعلية'
                          : 'Hats, Headwear, Wigs & Face FX'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isFunActive && (
                          <button
                            type="button"
                            onClick={() => {
                              updateBgSettings({ funFilter: 'none' });
                              soundEngine.playClick();
                            }}
                            className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                          >
                            {isAr ? 'إزالة' : 'Clear'}
                          </button>
                        )}
                        <span className="font-mono-num">
                          {funCategory === 'all'
                            ? CAMERA_FUN_FILTERS.length - 1
                            : filteredFunFilters.length}
                        </span>
                      </div>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
                      {CAMERA_FUN_CATEGORIES.map((cat) => {
                        const selectedCat = funCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              setFunCategory(cat.id);
                              soundEngine.playClick();
                            }}
                            className={`px-2 py-1 rounded-full text-[9px] font-extrabold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                              selectedCat
                                ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-violet-400'
                            }`}
                          >
                            {isAr ? cat.ar : cat.en}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pe-0.5">
                      {filteredFunFilters.map((ff) => {
                        const active = bgSettings.funFilter === ff.id;
                        return (
                          <button
                            key={ff.id}
                            type="button"
                            onClick={() => {
                              updateBgSettings({ funFilter: ff.id });
                              soundEngine.playClick();
                            }}
                            title={isAr ? ff.hintAr || ff.ar : ff.hintEn || ff.en}
                            className={`p-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                              active
                                ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/40 ring-2 ring-violet-500/30 scale-[1.02]'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:border-violet-400'
                            }`}
                          >
                            <span className="text-xl leading-none">{ff.emoji}</span>
                            <span className="text-[8.5px] font-extrabold text-center truncate max-w-full mt-0.5">
                              {isAr ? ff.ar : ff.en}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Fit Calibration: Vertical Offset, Scale & Instant Recenter */}
                    <div className="p-2 rounded-xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[9.5px] font-extrabold text-slate-700 dark:text-slate-200">
                        <span>{isAr ? 'ضبط سريع لتركيب الفلتر' : 'Quick Filter Fit'}</span>
                        <button
                          type="button"
                          onClick={() => {
                            bgProcessorRef.current?.recenterFilter();
                            arSceneRef.current?.recenter();
                            updateBgSettings({ filterOffsetY: 0, filterScale: 100 });
                            soundEngine.playClick();
                          }}
                          className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-violet-300/80 dark:border-violet-700 hover:bg-violet-50 dark:hover:bg-violet-950/50 text-[8.5px] font-extrabold text-violet-700 dark:text-violet-300 flex items-center gap-0.5 cursor-pointer"
                          title={isAr ? 'إعادة الفلتر فوراً إلى منتصف إطار الكاميرا' : 'Recenter filter inside camera frame'}
                        >
                          <Crosshair className="w-2.5 h-2.5" />
                          <span>{isAr ? 'إعادة توسيط الفلتر' : 'Recenter Filter'}</span>
                        </button>
                      </div>

                      <label className="block space-y-0.5">
                        <div className="flex items-center justify-between text-[9px] font-bold text-slate-600 dark:text-slate-300">
                          <span>{isAr ? 'إزاحة للأعلى / للأسفل' : 'Vertical Offset'}</span>
                          <span className="font-mono-num">
                            {bgSettings.filterOffsetY > 0
                              ? `+${bgSettings.filterOffsetY}`
                              : bgSettings.filterOffsetY}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-40}
                          max={40}
                          step={1}
                          value={bgSettings.filterOffsetY}
                          onChange={(e) =>
                            updateBgSettings({ filterOffsetY: Number(e.target.value) })
                          }
                          className="w-full h-1.5 rounded-lg accent-violet-600 cursor-pointer"
                        />
                      </label>

                      <label className="block space-y-0.5">
                        <div className="flex items-center justify-between text-[9px] font-bold text-slate-600 dark:text-slate-300">
                          <span>{isAr ? 'تكبير / تصغير' : 'Scale'}</span>
                          <span className="font-mono-num">{bgSettings.filterScale}%</span>
                        </div>
                        <input
                          type="range"
                          min={70}
                          max={145}
                          step={1}
                          value={bgSettings.filterScale}
                          onChange={(e) =>
                            updateBgSettings({ filterScale: Number(e.target.value) })
                          }
                          className="w-full h-1.5 rounded-lg accent-violet-600 cursor-pointer"
                        />
                      </label>

                      {/* Quick Occluder On/Off Toggle for AR head-depth testing */}
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                        <span className="text-[9px] font-bold text-slate-600 dark:text-slate-300">
                          {isAr ? 'قناع الحجب الخفي (Occluder)' : 'Head Occluder'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !bgSettings.occluderEnabled;
                            updateBgSettings({ occluderEnabled: next });
                            arSceneRef.current?.setOccluderEnabled(next);
                            soundEngine.playClick();
                          }}
                          className={`px-2 py-0.5 rounded-md text-[8.5px] font-extrabold border transition-colors cursor-pointer ${
                            bgSettings.occluderEnabled
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                          }`}
                          title={
                            isAr
                              ? 'تبديل قناع الحجب الشفاف لإخفاء الأجزاء الخلفية خلف الرأس فقط'
                              : 'Toggle invisible head occluder (hides rear parts behind the head)'
                          }
                        >
                          {bgSettings.occluderEnabled
                            ? isAr
                              ? 'مفعّل'
                              : 'ON'
                            : isAr
                            ? 'متوقف'
                            : 'OFF'}
                        </button>
                      </div>
                    </div>

                    <p className="text-[9.5px] font-bold text-violet-700 dark:text-violet-300 bg-violet-50/80 dark:bg-violet-950/30 border border-violet-200/70 dark:border-violet-800/40 rounded-xl px-2 py-1 text-center leading-snug">
                      {hint
                        ? `${activeDef?.emoji || ''} ${hint}`
                        : isAr
                        ? 'تتفاعل القبعات والباروكات وغطاء الرأس مع حركة رأسك وتظهر في الصور والتسجيل.'
                        : 'Hats, headwear & wigs follow head movement in live video & snapshots.'}
                    </p>
                  </div>
                );
              })()}

              {/* TAB 5: Live Cartoon Avatar / Puppet Mode (10 Built-in + Custom Photo Upload + Low-Latency Tuning) */}
              {bgTab === 'avatar' && (() => {
                const activeCustom = bgSettings.customAvatarId
                  ? savedCustomAvatars.find((a) => a.id === bgSettings.customAvatarId) || null
                  : null;
                const activeAvatar =
                  CAMERA_AVATARS.find((a) => a.id === bgSettings.avatarId) || CAMERA_AVATARS[0];
                const q = avatarQuery.trim().toLowerCase();
                const showCustom =
                  avatarCategory === 'all' || avatarCategory === 'custom';
                const filteredCustom = showCustom
                  ? savedCustomAvatars.filter((a) => !q || a.name.toLowerCase().includes(q))
                  : [];
                const filteredBuiltIn =
                  avatarCategory === 'custom'
                    ? []
                    : CAMERA_AVATARS.filter((av) => {
                        if (avatarCategory !== 'all' && av.category !== avatarCategory) return false;
                        if (!q) return true;
                        return (
                          av.ar.toLowerCase().includes(q) ||
                          av.en.toLowerCase().includes(q) ||
                          av.descAr.toLowerCase().includes(q)
                        );
                      });

                return (
                  <div className="space-y-2">
                    {/* Top Status + Upload Trigger */}
                    <div className="flex items-center justify-between gap-1.5 px-0.5 text-[9px] font-bold text-slate-600 dark:text-slate-300">
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[8.5px] font-extrabold ${
                          faceStatus === 'ml'
                            ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                            : faceStatus === 'loading'
                            ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                            : faceStatus === 'fallback'
                            ? 'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {faceStatus === 'ml'
                          ? isAr ? 'تتبع مباشر سريع' : 'Live Fast Tracking'
                          : faceStatus === 'loading'
                          ? isAr ? 'جاري التجهيز...' : 'Loading...'
                          : faceStatus === 'fallback'
                          ? isAr ? 'عرض الفيديو العادي' : 'Video Fallback'
                          : isAr ? 'جاهز للتشغيل' : 'Ready'}
                      </span>
                      <button
                        type="button"
                        onClick={() => avatarFileInputRef.current?.click()}
                        className="px-2 py-1 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-700 text-white text-[9px] font-extrabold flex items-center gap-1 cursor-pointer shadow-xs"
                        title={isAr ? 'رفع صورة وتحويلها لأفاتار متحرك' : 'Upload PNG/JPG/WebP to create a live avatar'}
                      >
                        <ImagePlus className="w-3 h-3 shrink-0" />
                        <span>{isAr ? '+ تحويل صورة لأفاتار' : '+ Photo Avatar'}</span>
                      </button>
                      <input
                        ref={avatarFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePickAvatarFile}
                        className="hidden"
                      />
                    </div>

                    {/* Inline Custom Image-to-Avatar Creator (Crop, Bg Removal & Feathering) */}
                    {avatarDraft && (
                      <div className="p-2 rounded-xl bg-fuchsia-50/90 dark:bg-fuchsia-950/40 border border-fuchsia-300 dark:border-fuchsia-700 space-y-2">
                        <div className="flex items-center justify-between text-[9.5px] font-black text-fuchsia-800 dark:text-fuchsia-200">
                          <span>{isAr ? 'تجهيز الأفاتار من الصورة' : 'Prepare Photo Avatar'}</span>
                          <button
                            type="button"
                            onClick={() => setAvatarDraft(null)}
                            className="p-0.5 rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-600 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex gap-2 items-center">
                          <div className="relative w-20 h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-fuchsia-300 overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={avatarDraft.previewUrl}
                              alt={avatarDraft.name}
                              className="w-full h-full object-contain"
                            />
                            {/* Subtle Eye & Mouth Guide Dots */}
                            <span
                              className="absolute w-1.5 h-1.5 rounded-full bg-sky-500/80 ring-1 ring-white pointer-events-none"
                              style={{ left: `${(0.5 - avatarDraft.settings.eyeSpacing) * 100}%`, top: `${avatarDraft.settings.eyeY * 100}%`, transform: 'translate(-50%,-50%)' }}
                            />
                            <span
                              className="absolute w-1.5 h-1.5 rounded-full bg-sky-500/80 ring-1 ring-white pointer-events-none"
                              style={{ left: `${(0.5 + avatarDraft.settings.eyeSpacing) * 100}%`, top: `${avatarDraft.settings.eyeY * 100}%`, transform: 'translate(-50%,-50%)' }}
                            />
                            <span
                              className="absolute w-3 h-1 rounded-full bg-rose-500/85 ring-1 ring-white pointer-events-none"
                              style={{ left: '50%', top: `${avatarDraft.settings.mouthY * 100}%`, transform: 'translate(-50%,-50%)' }}
                            />
                          </div>

                          <div className="flex-1 min-w-0 space-y-1">
                            <input
                              type="text"
                              value={avatarDraft.name}
                              onChange={(e) => updateAvatarDraftCrop({ name: e.target.value })}
                              placeholder={isAr ? 'اسم الشخصية' : 'Avatar name'}
                              className="w-full px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-fuchsia-200 dark:border-fuchsia-700 text-[10px] font-bold outline-none focus:ring-1 focus:ring-fuchsia-500"
                            />
                            <label className="flex items-center justify-between text-[8.5px] font-bold">
                              <span>{isAr ? 'تقريب القص' : 'Zoom'}</span>
                              <input
                                type="range"
                                min={1}
                                max={2.4}
                                step={0.05}
                                value={avatarDraft.zoom}
                                onChange={(e) => updateAvatarDraftCrop({ zoom: Number(e.target.value) })}
                                className="w-24 h-1.5 accent-fuchsia-600 cursor-pointer"
                              />
                            </label>
                            <label className="flex items-center justify-between text-[8.5px] font-bold">
                              <span>{isAr ? 'إزاحة عمودية' : 'Pan Y'}</span>
                              <input
                                type="range"
                                min={-0.45}
                                max={0.45}
                                step={0.02}
                                value={avatarDraft.panY}
                                onChange={(e) => updateAvatarDraftCrop({ panY: Number(e.target.value) })}
                                className="w-24 h-1.5 accent-fuchsia-600 cursor-pointer"
                              />
                            </label>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[9px] font-bold">
                          <label className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={avatarDraft.removeBg}
                              onChange={(e) => updateAvatarDraftCrop({ removeBg: e.target.checked })}
                              className="accent-fuchsia-600"
                            />
                            <span>{isAr ? 'إزالة الخلفية' : 'Remove BG'}</span>
                          </label>
                          <label className="flex items-center gap-1">
                            <span>{isAr ? 'نعومة الحواف' : 'Feather'}</span>
                            <input
                              type="range"
                              min={0}
                              max={8}
                              step={1}
                              value={avatarDraft.edgeFeather}
                              onChange={(e) => updateAvatarDraftCrop({ edgeFeather: Number(e.target.value) })}
                              className="w-16 h-1.5 accent-fuchsia-600 cursor-pointer"
                            />
                          </label>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handleSaveAvatarDraft}
                            className="flex-1 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-700 text-white text-[10px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{isAr ? 'حفظ كأفاتار حي' : 'Save Live Avatar'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAvatarDraft(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-[9.5px] font-bold cursor-pointer"
                          >
                            {isAr ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Search Bar + Category Filter Pills */}
                    <div className="space-y-1.5">
                      <div className="relative">
                        <Search className="w-3 h-3 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2 pointer-events-none" />
                        <input
                          type="text"
                          value={avatarQuery}
                          onChange={(e) => setAvatarQuery(e.target.value)}
                          placeholder={isAr ? 'ابحث عن شخصية (قطة، معلمة، ثعلب...)' : 'Search avatars...'}
                          className="w-full ps-6 pe-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[9.5px] font-bold outline-none focus:ring-1 focus:ring-fuchsia-500"
                        />
                      </div>
                      <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
                        {CAMERA_AVATAR_CATEGORIES.map((cat) => {
                          const selectedCat = avatarCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setAvatarCategory(cat.id);
                                soundEngine.playClick();
                              }}
                              className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                                selectedCat
                                  ? 'bg-fuchsia-600 text-white border-fuchsia-600 shadow-xs'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-fuchsia-400'
                              }`}
                            >
                              {isAr ? cat.ar : cat.en}
                              {cat.id === 'custom' && savedCustomAvatars.length > 0
                                ? ` (${savedCustomAvatars.length})`
                                : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Avatars Grid (Custom Uploaded + 10 Built-in Characters) */}
                    <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pe-0.5">
                      {filteredCustom.map((rec) => {
                        const selectedCustom = isAvatarActive && bgSettings.customAvatarId === rec.id;
                        const isEditing = editingAvatarId === rec.id;
                        return (
                          <div
                            key={rec.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              if (isEditing) return;
                              updateBgSettings({ avatarEnabled: true, customAvatarId: rec.id });
                              soundEngine.playClick();
                            }}
                            onKeyDown={(e) => {
                              if (!isEditing && (e.key === 'Enter' || e.key === ' ')) {
                                updateBgSettings({ avatarEnabled: true, customAvatarId: rec.id });
                                soundEngine.playClick();
                              }
                            }}
                            className={`relative p-1 rounded-xl border flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                              selectedCustom
                                ? 'border-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-950/35 ring-2 ring-fuchsia-500/30'
                                : 'border-sky-200 dark:border-sky-800 bg-slate-50/70 dark:bg-slate-800/70 hover:border-fuchsia-400'
                            }`}
                          >
                            <div className="relative w-full h-10 rounded-lg bg-white/80 dark:bg-slate-900 overflow-hidden flex items-center justify-center border border-black/5">
                              <img
                                src={rec.dataUrl}
                                alt={rec.name}
                                className="w-full h-full object-contain"
                              />
                              <button
                                type="button"
                                onClick={(e) => handleDeleteCustomAvatar(rec.id, e)}
                                className="absolute top-0.5 end-0.5 w-3.5 h-3.5 rounded-full bg-rose-600/90 hover:bg-rose-700 text-white flex items-center justify-center cursor-pointer"
                                title={isAr ? 'حذف' : 'Delete'}
                              >
                                <Trash2 className="w-2 h-2" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingAvatarId(rec.id);
                                  setEditingAvatarName(rec.name);
                                }}
                                className="absolute top-0.5 start-0.5 w-3.5 h-3.5 rounded-full bg-slate-800/80 hover:bg-sky-600 text-white flex items-center justify-center cursor-pointer"
                                title={isAr ? 'إعادة التسمية' : 'Rename'}
                              >
                                <Pencil className="w-2 h-2" />
                              </button>
                            </div>
                            {isEditing ? (
                              <input
                                type="text"
                                autoFocus
                                value={editingAvatarName}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => setEditingAvatarName(e.target.value)}
                                onBlur={() => handleRenameCustomAvatar(rec.id)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleRenameCustomAvatar(rec.id);
                                  if (e.key === 'Escape') setEditingAvatarId(null);
                                }}
                                className="w-full px-1 py-0.5 rounded bg-white dark:bg-slate-900 border border-fuchsia-400 text-[8px] font-bold text-center outline-none"
                              />
                            ) : (
                              <span className="text-[8.5px] font-extrabold text-center truncate max-w-full">
                                {rec.name}
                              </span>
                            )}
                          </div>
                        );
                      })}

                      {filteredBuiltIn.map((av) => {
                        const selectedAv =
                          isAvatarActive &&
                          !bgSettings.customAvatarId &&
                          bgSettings.avatarId === av.id;
                        return (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => {
                              updateBgSettings({
                                avatarEnabled: true,
                                avatarId: av.id,
                                customAvatarId: null,
                              });
                              soundEngine.playClick();
                            }}
                            title={isAr ? av.descAr : av.descEn}
                            className={`p-1 rounded-xl border flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                              selectedAv
                                ? 'border-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-950/35 ring-2 ring-fuchsia-500/30 scale-[1.02]'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:border-fuchsia-400'
                            }`}
                          >
                            <span
                              className="w-full h-10 rounded-lg flex items-center justify-center text-2xl shadow-inner border border-white/50"
                              style={{ background: av.swatch }}
                            >
                              {av.emoji}
                            </span>
                            <span className="text-[8.5px] font-extrabold text-center truncate max-w-full">
                              {isAr ? av.ar : av.en}
                            </span>
                          </button>
                        );
                      })}

                      {filteredCustom.length === 0 && filteredBuiltIn.length === 0 && (
                        <div className="col-span-3 py-3 text-center text-[9.5px] font-bold text-slate-400">
                          {avatarCategory === 'custom'
                            ? isAr
                              ? 'لا توجد شخصيات مرفوعة بعد — اضغطي «+ تحويل صورة لأفاتار».'
                              : 'No custom avatars yet — click "+ Photo Avatar".'
                            : isAr
                            ? 'لا توجد نتائج مطابقة للبحث.'
                            : 'No matching avatars.'}
                        </div>
                      )}
                    </div>

                    {/* Responsiveness Speed Selector + Optional Mic Lip-Sync Fallback */}
                    <div className="p-2 rounded-xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[9px] font-extrabold text-slate-700 dark:text-slate-200">
                        <span>{isAr ? 'سرعة الاستجابة' : 'Response Speed'}</span>
                        <button
                          type="button"
                          onClick={handleToggleMicSync}
                          className={`px-1.5 py-0.5 rounded-md text-[8px] font-extrabold flex items-center gap-0.5 border cursor-pointer transition-colors ${
                            micSyncEnabled
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-emerald-400'
                          }`}
                          title={
                            isAr
                              ? 'مزامنة صوتية خفيفة للفم عند تأخر تتبع الوجه'
                              : 'Optional mic lip-sync fallback when landmarks lag'
                          }
                        >
                          {micSyncEnabled ? <Mic className="w-2.5 h-2.5" /> : <MicOff className="w-2.5 h-2.5" />}
                          <span>{isAr ? (micSyncEnabled ? 'مزامنة الصوت مفعّلة' : 'مزامنة صوتية') : micSyncEnabled ? 'Mic Sync ON' : 'Mic Sync'}</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            { id: 'fast' as AvatarResponsiveness, ar: 'سريع ⚡', en: 'Fast ⚡' },
                            { id: 'balanced' as AvatarResponsiveness, ar: 'متوازن', en: 'Balanced' },
                            { id: 'smooth' as AvatarResponsiveness, ar: 'ناعم', en: 'Smooth' },
                          ]
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              updateBgSettings({ avatarResponsiveness: opt.id });
                              bgProcessorRef.current?.setAvatarResponsiveness(opt.id);
                              soundEngine.playClick();
                            }}
                            className={`py-1 rounded-lg text-[8.5px] font-extrabold border transition-all cursor-pointer ${
                              bgSettings.avatarResponsiveness === opt.id
                                ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {isAr ? opt.ar : opt.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Tuning Panel for Active Custom Photo Avatar */}
                    {activeCustom && isAvatarActive && (
                      <div className="p-2 rounded-xl bg-sky-50/75 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/60 space-y-1">
                        <div className="flex items-center justify-between text-[9px] font-extrabold text-sky-800 dark:text-sky-200">
                          <span>{isAr ? `ضبط «${activeCustom.name}»` : `Tune "${activeCustom.name}"`}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateCustomAvatarSettings(activeCustom.id, {
                                ...DEFAULT_CUSTOM_AVATAR_SETTINGS,
                                removeBg: activeCustom.settings.removeBg,
                                edgeFeather: activeCustom.settings.edgeFeather,
                              })
                            }
                            className="text-[8px] text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                          >
                            {isAr ? 'إعادة ضبط' : 'Reset'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[8.5px] font-bold">
                          <label className="space-y-0.5">
                            <span className="block">{isAr ? 'حجم الوجه' : 'Face Size'}</span>
                            <input
                              type="range"
                              min={0.7}
                              max={1.4}
                              step={0.02}
                              value={activeCustom.settings.faceScale}
                              onChange={(e) =>
                                handleUpdateCustomAvatarSettings(activeCustom.id, { faceScale: Number(e.target.value) })
                              }
                              className="w-full h-1 accent-sky-600 cursor-pointer"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span className="block">{isAr ? 'إزاحة الرأس' : 'Head Offset'}</span>
                            <input
                              type="range"
                              min={-0.25}
                              max={0.25}
                              step={0.01}
                              value={activeCustom.settings.headOffsetY}
                              onChange={(e) =>
                                handleUpdateCustomAvatarSettings(activeCustom.id, { headOffsetY: Number(e.target.value) })
                              }
                              className="w-full h-1 accent-sky-600 cursor-pointer"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span className="block">{isAr ? 'موضع الفم/الذقن' : 'Mouth Y'}</span>
                            <input
                              type="range"
                              min={0.48}
                              max={0.84}
                              step={0.01}
                              value={activeCustom.settings.mouthY}
                              onChange={(e) =>
                                handleUpdateCustomAvatarSettings(activeCustom.id, { mouthY: Number(e.target.value) })
                              }
                              className="w-full h-1 accent-sky-600 cursor-pointer"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span className="block">{isAr ? 'حساسية الفم' : 'Mouth Gain'}</span>
                            <input
                              type="range"
                              min={0.6}
                              max={2.2}
                              step={0.05}
                              value={activeCustom.settings.mouthSensitivity}
                              onChange={(e) =>
                                handleUpdateCustomAvatarSettings(activeCustom.id, { mouthSensitivity: Number(e.target.value) })
                              }
                              className="w-full h-1 accent-sky-600 cursor-pointer"
                            />
                          </label>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-0.5 text-[8.5px] font-bold">
                          <label className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={activeCustom.settings.showAnimatedEyes}
                              onChange={(e) =>
                                handleUpdateCustomAvatarSettings(activeCustom.id, { showAnimatedEyes: e.target.checked })
                              }
                              className="accent-sky-600"
                            />
                            <span>{isAr ? 'عيون ورموش حية' : 'Live Eyes'}</span>
                          </label>
                          <label className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={activeCustom.settings.showAnimatedMouth}
                              onChange={(e) =>
                                handleUpdateCustomAvatarSettings(activeCustom.id, { showAnimatedMouth: e.target.checked })
                              }
                              className="accent-sky-600"
                            />
                            <span>{isAr ? 'فم متحرك' : 'Live Mouth'}</span>
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Global Avatar Framing & Recenter */}
                    <div className="p-2 rounded-xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[9px] font-extrabold text-slate-700 dark:text-slate-200">
                        <span>{isAr ? 'توسيط وحجم داخل الكاميرا' : 'Camera Framing'}</span>
                        <button
                          type="button"
                          onClick={() => {
                            bgProcessorRef.current?.recenterFilter();
                            updateBgSettings({ filterOffsetY: 0, filterScale: 100 });
                            soundEngine.playClick();
                          }}
                          className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-fuchsia-300/80 dark:border-fuchsia-700 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/50 text-[8.5px] font-extrabold text-fuchsia-700 dark:text-fuchsia-300 flex items-center gap-0.5 cursor-pointer"
                          title={isAr ? 'إعادة توسيط الشخصية داخل إطار الكاميرا' : 'Recenter avatar inside camera frame'}
                        >
                          <Crosshair className="w-2.5 h-2.5" />
                          <span>{isAr ? 'إعادة توسيط' : 'Recenter'}</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 text-[8.5px] font-bold text-slate-600 dark:text-slate-300">
                        <label className="space-y-0.5">
                          <span>{isAr ? 'إزاحة رأسية' : 'Vertical'}</span>
                          <input
                            type="range"
                            min={-40}
                            max={40}
                            step={1}
                            value={bgSettings.filterOffsetY}
                            onChange={(e) => updateBgSettings({ filterOffsetY: Number(e.target.value) })}
                            className="w-full h-1 rounded-lg accent-fuchsia-600 cursor-pointer"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span>{isAr ? `الحجم ${bgSettings.filterScale}%` : `Scale ${bgSettings.filterScale}%`}</span>
                          <input
                            type="range"
                            min={75}
                            max={135}
                            step={1}
                            value={bgSettings.filterScale}
                            onChange={(e) => updateBgSettings({ filterScale: Number(e.target.value) })}
                            className="w-full h-1 rounded-lg accent-fuchsia-600 cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>

                    <p className="text-[9px] font-bold text-fuchsia-800 dark:text-fuchsia-300 bg-fuchsia-50/80 dark:bg-fuchsia-950/30 border border-fuchsia-200/70 dark:border-fuchsia-800/40 rounded-xl px-2 py-1 text-center leading-snug">
                      {faceStatus === 'fallback'
                        ? isAr
                          ? 'تعذر تحميل التتبع — تم الرجوع للفيديو العادي تلقائياً.'
                          : 'Tracking unavailable — showing normal camera feed smoothly.'
                        : activeCustom
                        ? isAr
                          ? `✨ «${activeCustom.name}» محفوظ محلياً ويتحرك مع الكلام والرمش وإمالة الرأس.`
                          : `✨ "${activeCustom.name}" saved locally and synced to speech & head tilt.`
                        : `${activeAvatar.emoji} ${isAr ? activeAvatar.descAr : activeAvatar.descEn}`}
                    </p>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ---------------- Web / YouTube Embed Modal ---------------- */
interface WebEmbedModalProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  onInsertEmbed: (url: string, title: string) => void;
}

export function normalizeEmbedUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const withProto = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(withProto);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    if (u.hostname.includes('youtube.com')) {
      if (u.searchParams.get('v')) {
        return `https://www.youtube.com/embed/${u.searchParams.get('v')}`;
      }
      const match = u.pathname.match(/^\/(?:shorts|live|embed)\/([^/?#]+)/);
      if (match?.[1]) {
        return `https://www.youtube.com/embed/${match[1]}`;
      }
    }
    if (u.hostname === 'youtu.be' && u.pathname.length > 1) {
      return `https://www.youtube.com/embed/${u.pathname.replace(/^\/+/, '').split('/')[0]}`;
    }
    if (u.hostname.includes('vimeo.com')) {
      const vimeoMatch = u.pathname.match(/\/(\d+)(?:$|\/|\?)/);
      if (vimeoMatch?.[1]) {
        return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
      }
    }
    return u.toString();
  } catch {
    return '';
  }
}

export const WebEmbedModal: React.FC<WebEmbedModalProps> = ({
  visible,
  onClose,
  language,
  onInsertEmbed,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'web_embed_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 300,
    minHeight: 200,
    maxWidthCap: 600,
    visible,
  });
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  if (!visible) return null;

  return (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[94vw] max-w-[95vw] sm:max-w-md flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[85vh]'
      }`}
    >
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
        title={isAr ? 'اسحب لتحريك النافذة' : 'Drag to move'}
      >
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <Globe className="w-5 h-5 text-sky-600 shrink-0" />
          <span className="truncate">{isAr ? 'تضمين فيديو يوتيوب أو موقع' : 'Embed YouTube or Webpage'}</span>
        </div>
        <PanelWindowControls
          collapsed={panel.collapsed}
          maximized={panel.maximized}
          isCustomized={panel.isCustomized}
          onToggleCollapse={panel.toggleCollapsed}
          onToggleMaximize={panel.toggleMaximized}
          onReset={panel.resetPanel}
          onClose={onClose}
          language={language}
          compact
        />
      </div>

      {!panel.collapsed && (
        <div className="flex-1 min-h-0 overflow-y-auto p-5">

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
              {language === 'ar' ? 'الرابط (URL)' : 'Link (URL)'}
            </label>
            <input
              type="url"
              dir="ltr"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (urlError) setUrlError(null);
              }}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-sky-500"
            />
            {urlError && (
              <p className="mt-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">{urlError}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">
              {language === 'ar' ? 'عنوان النافذة (اختياري)' : 'Title (Optional)'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={language === 'ar' ? 'فيديو تعليمي' : 'Educational Video'}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
          >
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => {
              const normalized = normalizeEmbedUrl(url);
              if (!normalized) {
                setUrlError(
                  language === 'ar' ? 'يرجى إدخال رابط موقع أو يوتيوب صحيح.' : 'Please enter a valid http/https or YouTube URL.'
                );
                return;
              }
              onInsertEmbed(normalized, title || 'Web Frame');
              setUrl('');
              setTitle('');
              setUrlError(null);
              onClose();
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white"
          >
            {language === 'ar' ? 'إدراج على السبورة' : 'Insert to Board'}
          </button>
        </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
