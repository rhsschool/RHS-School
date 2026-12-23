import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  CircleDot,
  Download,
  GripVertical,
  LayoutTemplate,
  Mic,
  MicOff,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Square,
  Trash2,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import { ambientAudio, soundEngine } from '../utils/soundEngine';
import { CameraPiPSnapshot, traceCameraFramePath } from '../data/cameraFrameShapes';
import { BoardElement, CameraState } from '../types/whiteboard';

export type RecordingScope = 'board-only' | 'full-screen';

interface ScreenRecorderWidgetProps {
  visible: boolean;
  onOpen?: () => void;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
  boardStageRef: React.RefObject<HTMLDivElement | null>;
  cameraSnapshotRef: React.MutableRefObject<CameraPiPSnapshot>;
  cameraActive: boolean;
  onOpenCamera: () => void;
  onSetSuppressCameraVisual: (suppress: boolean) => void;
  onStatusChange?: (status: 'idle' | 'recording' | 'paused') => void;
  boardElements?: BoardElement[];
  camera?: CameraState;
  fallbackBgColor?: string;
}

interface RecordedPreview {
  url: string;
  fileName: string;
  sizeBytes: number;
  durationSec: number;
  scope: RecordingScope;
  mimeType: string;
}

function selectSupportedMimeType(hasAudio: boolean): string {
  if (typeof MediaRecorder === 'undefined') return 'video/webm';
  const candidates = hasAudio
    ? [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4',
      ]
    : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // continue checking
    }
  }
  return '';
}

function formatByteSize(bytes: number, language: Language, numeralMode: NumeralMode): string {
  if (bytes < 1024 * 1024) {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return `${formatNum(kb, numeralMode)} ${language === 'ar' ? 'ك.ب' : 'KB'}`;
  }
  const mb = (bytes / (1024 * 1024)).toFixed(1);
  return `${formatNum(mb, numeralMode)} ${language === 'ar' ? 'م.ب' : 'MB'}`;
}

export const ScreenRecorderWidget: React.FC<ScreenRecorderWidgetProps> = ({
  visible,
  onOpen,
  onClose,
  language,
  numeralMode,
  boardStageRef,
  cameraSnapshotRef,
  cameraActive,
  onOpenCamera,
  onSetSuppressCameraVisual,
  onStatusChange,
  boardElements = [],
  camera = { panX: 0, panY: 0, zoom: 1 },
  fallbackBgColor = '#ffffff',
}) => {
  const isAr = language === 'ar';

  const [scope, setScope] = useState<RecordingScope>('board-only');
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [includeMic, setIncludeMic] = useState(true);
  const [includeCamera, setIncludeCamera] = useState(true);
  const [includeSystemAudio, setIncludeSystemAudio] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [micWarning, setMicWarning] = useState<string | null>(null);
  const [hasSystemAudioConnected, setHasSystemAudioConnected] = useState(false);
  const [preview, setPreview] = useState<RecordedPreview | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const displayStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const canvasStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const pausedRef = useRef<boolean>(false);
  const elapsedSecRef = useRef<number>(0);

  // Live snapshots read inside the 30fps compositor without re-creating callbacks
  const boardElementsRef = useRef<BoardElement[]>(boardElements);
  boardElementsRef.current = boardElements;
  const cameraStateRef = useRef<CameraState>(camera);
  cameraStateRef.current = camera;
  const fallbackBgRef = useRef<string>(fallbackBgColor);
  fallbackBgRef.current = fallbackBgColor;
  const includeCameraRef = useRef<boolean>(includeCamera);
  includeCameraRef.current = includeCamera;

  const previewUrlRef = useRef<string | null>(null);
  previewUrlRef.current = preview?.url ?? null;

  const panel = useFloatingPanel({
    panelId: 'screen_recorder_widget',
    tier: 'toolbar',
    anchorX: isAr ? 'start' : 'end',
    anchorY: 'bottom',
    rtl: isAr,
    minWidth: 290,
    minHeight: 200,
    maxWidthCap: 760,
    persistCollapsed: true,
    visible,
  });

  useEffect(() => {
    onStatusChange?.(status);
  }, [status, onStatusChange]);

  const cleanupRecordingResources = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    displayStreamRef.current?.getTracks().forEach((t) => {
      t.onended = null;
      try {
        t.stop();
      } catch {
        // ignore
      }
    });
    displayStreamRef.current = null;

    micStreamRef.current?.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {
        // ignore
      }
    });
    micStreamRef.current = null;

    canvasStreamRef.current?.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {
        // ignore
      }
    });
    canvasStreamRef.current = null;

    soundEngine.releaseRecordStream();
    ambientAudio.releaseRecordStream();

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    onSetSuppressCameraVisual(false);
    mediaRecorderRef.current = null;
    pausedRef.current = false;
  }, [onSetSuppressCameraVisual]);

  useEffect(() => {
    return () => {
      cleanupRecordingResources();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, [cleanupRecordingResources]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    const raw = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return formatNum(raw, numeralMode);
  };

  const downloadPreview = (item: RecordedPreview) => {
    const a = document.createElement('a');
    a.href = item.url;
    a.download = item.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const deletePreview = () => {
    if (preview?.url) {
      URL.revokeObjectURL(preview.url);
    }
    setPreview(null);
  };

  const acquireMicStream = async (): Promise<MediaStream | null> => {
    if (!includeMic) return null;
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicWarning(
        isAr
          ? 'الميكروفون غير مدعوم هنا — يستمر التسجيل بدونه.'
          : 'Microphone unavailable — continuing without mic.'
      );
      return null;
    }
    try {
      const ms = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStreamRef.current = ms;
      return ms;
    } catch {
      setMicWarning(
        isAr
          ? 'تم رفض أو عدم وجود الميكروفون — يستمر التسجيل بدونه.'
          : 'Microphone unavailable or denied — recording continues without mic.'
      );
      return null;
    }
  };

  /**
   * Builds a clean 30fps offscreen canvas compositor over ONLY the board stage container
   * (`boardStageRef`), explicitly excluding toolbars, floating popovers, PDF companion panel,
   * and the recording HUD indicator.
   */
  const createBoardOnlyVideoStream = (stageEl: HTMLDivElement): MediaStream | null => {
    const rect = stageEl.getBoundingClientRect();
    const rawW = Math.max(320, Math.round(rect.width));
    const rawH = Math.max(240, Math.round(rect.height));
    // Clamp resolution cleanly to max 1920x1080 even numbers for smooth 30fps VP9/VP8 encoding
    const maxScale = Math.min(1.25, 1920 / rawW, 1080 / rawH);
    const scale = Math.max(0.5, maxScale);
    const outW = Math.max(320, Math.floor((rawW * scale) / 2) * 2);
    const outH = Math.max(240, Math.floor((rawH * scale) / 2) * 2);

    const compCanvas = document.createElement('canvas');
    compCanvas.width = outW;
    compCanvas.height = outH;
    const ctx = compCanvas.getContext('2d');
    if (!ctx) return null;

    const drawCompositedFrame = () => {
      rafRef.current = requestAnimationFrame(drawCompositedFrame);
      if (pausedRef.current) return;

      const stageBox = stageEl.getBoundingClientRect();
      const sw = Math.max(1, stageBox.width);
      const sh = Math.max(1, stageBox.height);

      // 1. Base solid backdrop (uses dark slate behind live screen overlay or backdrop if active)
      const screenVideo = stageEl.querySelector('video[data-board-screen-video="true"]') as HTMLVideoElement | null;
      const backdropVideo = stageEl.querySelector('video[data-board-screen-backdrop="video"]') as HTMLVideoElement | null;
      const backdropImg = stageEl.querySelector('img[data-board-screen-backdrop="image"]') as HTMLImageElement | null;

      const activeVid =
        screenVideo && screenVideo.srcObject && screenVideo.readyState >= 2
          ? screenVideo
          : backdropVideo && backdropVideo.readyState >= 2
          ? backdropVideo
          : null;
      const activeImg = !activeVid && backdropImg && backdropImg.complete && backdropImg.naturalWidth > 0 ? backdropImg : null;

      ctx.save();
      ctx.fillStyle = activeVid || activeImg ? '#0F172A' : fallbackBgRef.current || '#ffffff';
      ctx.fillRect(0, 0, outW, outH);

      // 2. Desktop / Screen Capture Overlay Video or Media Backdrop (object-fit: contain inside board stage)
      if (activeVid && activeVid.videoWidth > 0 && activeVid.videoHeight > 0) {
        const vw = activeVid.videoWidth;
        const vh = activeVid.videoHeight;
        const vidScale = Math.min(outW / vw, outH / vh);
        const dw = vw * vidScale;
        const dh = vh * vidScale;
        const dx = (outW - dw) / 2;
        const dy = (outH - dh) / 2;
        try {
          ctx.drawImage(activeVid, dx, dy, dw, dh);
        } catch {
          // cross-frame guard
        }
      } else if (activeImg) {
        const iw = activeImg.naturalWidth;
        const ih = activeImg.naturalHeight;
        const imgScale = Math.min(outW / iw, outH / ih);
        const dw = iw * imgScale;
        const dh = ih * imgScale;
        const dx = (outW - dw) / 2;
        const dy = (outH - dh) / 2;
        try {
          ctx.drawImage(activeImg, dx, dy, dw, dh);
        } catch {
          // cross-frame guard
        }
      }

      // 3. Draw board canvases strictly inside stageEl: bg -> ink -> fx
      const bgCanvas = stageEl.querySelector('canvas[data-board-canvas="bg"]') as HTMLCanvasElement | null;
      const inkCanvas = stageEl.querySelector('canvas[data-board-canvas="ink"]') as HTMLCanvasElement | null;
      const fxCanvas = stageEl.querySelector('canvas[data-board-canvas="fx"]') as HTMLCanvasElement | null;

      [bgCanvas, inkCanvas, fxCanvas].forEach((layer) => {
        if (!layer || layer.width === 0 || layer.height === 0) return;
        try {
          ctx.drawImage(layer, 0, 0, outW, outH);
        } catch {
          // ignore tainted/unready frame
        }
      });

      // 4. Composite visible sticky notes from DOM overlay so annotations on stickies show in Board-Only video
      const cam = cameraStateRef.current;
      const sxRatio = outW / sw;
      const syRatio = outH / sh;
      boardElementsRef.current.forEach((el) => {
        if (el.type !== 'sticky') return;
        const x = (el.x * cam.zoom + cam.panX) * sxRatio;
        const y = (el.y * cam.zoom + cam.panY) * syRatio;
        const w = el.width * cam.zoom * sxRatio;
        const h = el.height * cam.zoom * syRatio;
        if (x + w < 0 || y + h < 0 || x > outW || y > outH) return;

        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
        ctx.shadowBlur = 10 * sxRatio;
        ctx.shadowOffsetY = 4 * syRatio;
        ctx.fillStyle = el.bgColor || '#FEF08A';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 14 * sxRatio);
        ctx.fill();
        ctx.shadowColor = 'transparent';

        if (el.text) {
          ctx.fillStyle = el.textColor || '#1E293B';
          const fs = Math.max(10, Math.round((el.fontSize || 16) * cam.zoom * sxRatio));
          ctx.font = `700 ${fs}px "Cairo", "Tajawal", sans-serif`;
          ctx.textBaseline = 'top';
          const pad = 10 * sxRatio;
          const lines = el.text.split('\n');
          let lineY = y + pad;
          for (const rawLine of lines) {
            if (lineY + fs > y + h - pad / 2) break;
            ctx.fillText(rawLine, x + pad, lineY, Math.max(10, w - pad * 2));
            lineY += fs * 1.35;
          }
        }
        ctx.restore();
      });

      // 5. Composite Live Camera PiP Frame cleanly if enabled & visible inside board stage
      const camSnap = cameraSnapshotRef.current;
      const useProcessedCanvas = Boolean(
        camSnap.canvasEl && camSnap.canvasEl.width > 0 && camSnap.canvasEl.height > 0
      );
      const rawVidReady = Boolean(
        camSnap.videoEl && camSnap.videoEl.readyState >= 2 && camSnap.videoEl.videoWidth > 0
      );
      if (
        includeCameraRef.current &&
        camSnap.active &&
        !camSnap.minimized &&
        (useProcessedCanvas || rawVidReady)
      ) {
        const vx = (camSnap.viewportRect.x - stageBox.left) * sxRatio;
        const vy = (camSnap.viewportRect.y - stageBox.top) * syRatio;
        const vwBox = camSnap.viewportRect.width * sxRatio;
        const vhBox = camSnap.viewportRect.height * syRatio;

        if (vwBox > 12 && vhBox > 12) {
          ctx.save();
          if (!camSnap.isTransparentBg) {
            // Outer soft shadow
            ctx.shadowColor = 'rgba(15, 23, 42, 0.34)';
            ctx.shadowBlur = 18 * sxRatio;
            ctx.shadowOffsetY = 6 * syRatio;
            traceCameraFramePath(ctx, vx, vy, vwBox, vhBox, camSnap.shape);
            ctx.fillStyle = '#0F172A';
            ctx.fill();
            ctx.shadowColor = 'transparent';
          }

          // Clip inner camera feed with object-fit: cover + optional mirror
          ctx.save();
          traceCameraFramePath(ctx, vx, vy, vwBox, vhBox, camSnap.shape);
          ctx.clip();

          const src = useProcessedCanvas ? camSnap.canvasEl! : camSnap.videoEl!;
          const srcW = useProcessedCanvas ? camSnap.canvasEl!.width : camSnap.videoEl!.videoWidth;
          const srcH = useProcessedCanvas ? camSnap.canvasEl!.height : camSnap.videoEl!.videoHeight;
          const vidRatio = srcW / srcH;
          const boxRatio = vwBox / vhBox;
          let drawW = vwBox;
          let drawH = vhBox;
          if (vidRatio > boxRatio) {
            drawH = vhBox;
            drawW = vhBox * vidRatio;
          } else {
            drawW = vwBox;
            drawH = vwBox / vidRatio;
          }
          const offsetX = vx + (vwBox - drawW) / 2;
          const offsetY = vy + (vhBox - drawH) / 2;

          // Processed canvas is already mirrored during background compositing
          if (!useProcessedCanvas && camSnap.mirrored) {
            ctx.translate(vx + vwBox / 2, 0);
            ctx.scale(-1, 1);
            ctx.translate(-(vx + vwBox / 2), 0);
          }
          try {
            ctx.drawImage(src, offsetX, offsetY, drawW, drawH);
          } catch {
            // ignore transient frame error
          }
          ctx.restore();

          // Colored Frame Border
          if (!camSnap.isTransparentBg && camSnap.borderColor && camSnap.borderColor !== 'transparent') {
            traceCameraFramePath(ctx, vx, vy, vwBox, vhBox, camSnap.shape);
            ctx.lineWidth = Math.max(2.5, 4 * sxRatio);
            ctx.strokeStyle = camSnap.borderColor;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      ctx.restore();
    };

    drawCompositedFrame();
    if (typeof compCanvas.captureStream !== 'function') {
      return null;
    }
    const stream = compCanvas.captureStream(30);
    canvasStreamRef.current = stream;
    return stream;
  };

  const startRecording = async () => {
    setErrorMsg(null);
    setMicWarning(null);

    if (typeof MediaRecorder === 'undefined') {
      setErrorMsg(
        isAr
          ? 'المتصفح الحالي لا يدعم ميزة تسجيل الفيديو (MediaRecorder).'
          : 'This browser does not support video recording (MediaRecorder).'
      );
      return;
    }

    // Clear previous unsaved preview URL if starting fresh
    if (preview?.url) {
      URL.revokeObjectURL(preview.url);
      setPreview(null);
    }

    try {
      const videoTracks: MediaStreamTrack[] = [];
      const audioSources: MediaStream[] = [];
      let sysConnected = false;

      if (scope === 'board-only') {
        const stageEl = boardStageRef.current;
        if (!stageEl) {
          setErrorMsg(isAr ? 'تعذر العثور على مساحة السبورة.' : 'Board workspace area not found.');
          return;
        }
        const compStream = createBoardOnlyVideoStream(stageEl);
        if (!compStream || compStream.getVideoTracks().length === 0) {
          setErrorMsg(
            isAr
              ? 'تعذر تهيئة مسجل لوحة السبورة في هذا المتصفح.'
              : 'Could not initialize board canvas capture in this browser.'
          );
          return;
        }
        videoTracks.push(...compStream.getVideoTracks());

        if (includeSystemAudio) {
          const sfxStream = soundEngine.getRecordStream();
          const ambStream = ambientAudio.getRecordStream();
          if (sfxStream && sfxStream.getAudioTracks().length > 0) {
            audioSources.push(sfxStream);
            sysConnected = true;
          }
          if (ambStream && ambStream.getAudioTracks().length > 0) {
            audioSources.push(ambStream);
            sysConnected = true;
          }
        }
      } else {
        if (!navigator.mediaDevices?.getDisplayMedia) {
          setErrorMsg(
            isAr
              ? 'مشاركة الشاشة الكاملة غير مدعومة أو محجوبة في هذا المتصفح.'
              : 'Full-screen capture is unsupported or blocked in this browser.'
          );
          return;
        }

        // Hide floating camera visually in Full-Screen mode only if teacher excluded camera
        onSetSuppressCameraVisual(!includeCamera);

        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: { ideal: 30, max: 30 } },
          audio: includeSystemAudio,
        });
        displayStreamRef.current = displayStream;
        videoTracks.push(...displayStream.getVideoTracks());

        const sysTracks = displayStream.getAudioTracks();
        if (includeSystemAudio && sysTracks.length > 0) {
          audioSources.push(new MediaStream(sysTracks));
          sysConnected = true;
        }
      }

      const micStream = await acquireMicStream();
      if (micStream && micStream.getAudioTracks().length > 0) {
        audioSources.push(micStream);
      }

      setHasSystemAudioConnected(sysConnected);

      const finalTracks: MediaStreamTrack[] = [...videoTracks];
      if (audioSources.length > 0) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const mixCtx = new AudioCtx();
        audioCtxRef.current = mixCtx;
        const dest = mixCtx.createMediaStreamDestination();

        audioSources.forEach((srcStream, idx) => {
          if (srcStream.getAudioTracks().length === 0) return;
          try {
            const node = mixCtx.createMediaStreamSource(srcStream);
            const gain = mixCtx.createGain();
            // Slightly boost mic track for clarity
            gain.gain.value = idx === audioSources.length - 1 && micStream ? 1.05 : 1.0;
            node.connect(gain).connect(dest);
          } catch {
            // ignore unsupported empty audio source
          }
        });

        dest.stream.getAudioTracks().forEach((tr) => finalTracks.push(tr));
      }

      const mixedStream = new MediaStream(finalTracks);
      const hasAudio = finalTracks.some((t) => t.kind === 'audio');
      const mimeType = selectSupportedMimeType(hasAudio);
      const recorder = mimeType
        ? new MediaRecorder(mixedStream, { mimeType })
        : new MediaRecorder(mixedStream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      const sessionScope = scope;
      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || 'video/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const recordedDuration = elapsedSecRef.current;
        chunksRef.current = [];
        cleanupRecordingResources();
        setStatus('idle');

        if (blob.size > 0) {
          const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
          const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
          const prefix = sessionScope === 'board-only' ? 'RHS-Board' : 'RHS-Screen';
          const url = URL.createObjectURL(blob);
          setPreview({
            url,
            fileName: `${prefix}-${stamp}.${ext}`,
            sizeBytes: blob.size,
            durationSec: recordedDuration,
            scope: sessionScope,
            mimeType: finalMime,
          });
        }
      };

      if (displayStreamRef.current) {
        const firstVideoTrack = displayStreamRef.current.getVideoTracks()[0];
        if (firstVideoTrack) {
          firstVideoTrack.onended = () => {
            if (recorder.state !== 'inactive') {
              recorder.stop();
            }
          };
        }
      }

      mediaRecorderRef.current = recorder;
      pausedRef.current = false;
      elapsedSecRef.current = 0;
      setElapsedSec(0);
      recorder.start(500);
      setStatus('recording');

      timerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => {
          const next = prev + 1;
          elapsedSecRef.current = next;
          return next;
        });
      }, 1000);
    } catch (err) {
      cleanupRecordingResources();
      setStatus('idle');
      const name = err instanceof Error ? err.name : '';
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      const isPolicyBlocked =
        msg.includes('permissions policy') ||
        msg.includes('feature policy') ||
        msg.includes('disallowed');
      const isCancelled =
        !isPolicyBlocked &&
        (name === 'AbortError' ||
          name === 'NotAllowedError' ||
          msg.includes('abort') ||
          msg.includes('cancel') ||
          msg.includes('dismissed'));
      if (isPolicyBlocked) {
        setErrorMsg(
          isAr
            ? 'تسجيل الشاشة الكاملة محجوب داخل نافذة المعاينة. اختاري وضع «مساحة السبورة فقط» أعلاه أو افتحي التطبيق في تبويب مستقل.'
            : 'Full-screen capture is blocked inside this embedded preview. Switch to "Board Only" above or open in a standalone tab.'
        );
      } else if (!isCancelled) {
        setErrorMsg(
          isAr
            ? 'تعذر بدء التسجيل — يرجى التحقق من أذونات المتصفح.'
            : 'Could not start recording. Please verify browser permissions.'
        );
      }
    }
  };

  const togglePause = () => {
    const rec = mediaRecorderRef.current;
    if (!rec) return;
    if (rec.state === 'recording') {
      rec.pause();
      pausedRef.current = true;
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setStatus('paused');
    } else if (rec.state === 'paused') {
      rec.resume();
      pausedRef.current = false;
      timerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => {
          const next = prev + 1;
          elapsedSecRef.current = next;
          return next;
        });
      }, 1000);
      setStatus('recording');
    }
  };

  const stopRecording = () => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    } else {
      cleanupRecordingResources();
      setStatus('idle');
    }
  };

  return (
    <>
      {/* 1. Compact Non-Intrusive Floating Live Recording Indicator (always outside boardStageRef) */}
      {status !== 'idle' && (
        <div
          style={{ zIndex: 48 }}
          className="fixed top-14 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/92 text-white border border-white/15 shadow-2xl backdrop-blur-xl text-xs font-extrabold select-none"
        >
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              status === 'recording' ? 'bg-rose-500 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <span className="whitespace-nowrap">
            {scope === 'board-only'
              ? isAr
                ? 'تسجيل السبورة'
                : 'Board REC'
              : isAr
              ? 'تسجيل الشاشة'
              : 'Screen REC'}
          </span>
          <span className="font-mono-num tabular-nums px-1.5 py-0.5 rounded-md bg-white/10">
            {formatTimer(elapsedSec)}
          </span>
          <button
            type="button"
            onClick={togglePause}
            className="p-1.5 rounded-full bg-amber-500/90 hover:bg-amber-500 text-white transition-colors"
            title={status === 'paused' ? (isAr ? 'استئناف' : 'Resume') : isAr ? 'إيقاف مؤقت' : 'Pause'}
          >
            {status === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={stopRecording}
            className="px-2.5 py-1 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1 whitespace-nowrap transition-colors"
            title={isAr ? 'إيقاف ومعاينة التسجيل' : 'Stop & Preview'}
          >
            <Square className="w-3 h-3 fill-white" />
            <span>{isAr ? 'إنهاء' : 'Stop'}</span>
          </button>
        </div>
      )}

      {/* 2. Setup & Control Drawer */}
      {visible && (
        <div
          ref={panel.containerRef}
          style={{
            bottom: 92,
            right: isAr ? undefined : 18,
            left: isAr ? 18 : undefined,
            ...panel.getFloatingStyle(),
          }}
          onPointerDown={(e) => {
            e.stopPropagation();
            panel.bringToFront();
          }}
          className="fixed w-[328px] sm:w-[356px] max-w-[94vw] select-none flex flex-col"
        >
          <div
            className={`relative rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-2 border-rose-400/80 dark:border-rose-600/60 shadow-2xl flex flex-col overflow-hidden ${
              panel.collapsed ? 'h-auto' : panel.size.height != null || panel.maximized ? 'h-full' : 'max-h-[80dvh]'
            }`}
          >
            {/* Draggable Header */}
            <div
              onPointerDown={(e) => panel.startDrag(e, true)}
              onDoubleClick={panel.toggleMaximized}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-gradient-to-r from-rose-600 to-orange-500 text-white cursor-grab active:cursor-grabbing touch-none shrink-0"
              title={isAr ? 'اسحب لتحريك اللوحة (نقر مزدوج للتكبير)' : 'Drag to move (double-click to maximize)'}
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold min-w-0">
                <GripVertical className="w-3.5 h-3.5 opacity-80 shrink-0" />
                <Video className="w-4 h-4 shrink-0" />
                <span className="truncate">{isAr ? 'استوديو التسجيل المرن' : 'Flexible Lesson Recorder'}</span>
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
                tone="inverted"
                compact
              />
            </div>

            {!panel.collapsed && (
              <div className="p-3.5 space-y-3 text-xs font-bold flex-1 min-h-0 overflow-y-auto">
              {/* Recording Scope Picker */}
              <div>
                <div className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300 mb-1.5">
                  {isAr ? 'نطاق التسجيل:' : 'Recording Scope:'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={status !== 'idle'}
                    onClick={() => setScope('board-only')}
                    className={`p-2.5 rounded-2xl border text-start transition-all disabled:opacity-60 ${
                      scope === 'board-only'
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 text-sky-900 dark:text-sky-100 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold mb-0.5">
                      <LayoutTemplate className="w-4 h-4 text-sky-600 shrink-0" />
                      <span>{isAr ? 'السبورة فقط' : 'Board Only'}</span>
                    </div>
                    <p className="text-[10px] font-semibold opacity-80 leading-snug">
                      {isAr ? 'بدون أشرطة الأدوات أو القوائم' : 'Clean canvas without toolbars'}
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={status !== 'idle'}
                    onClick={() => setScope('full-screen')}
                    className={`p-2.5 rounded-2xl border text-start transition-all disabled:opacity-60 ${
                      scope === 'full-screen'
                        ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-100 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold mb-0.5">
                      <Monitor className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{isAr ? 'الشاشة بالأدوات' : 'Full Screen + UI'}</span>
                    </div>
                    <p className="text-[10px] font-semibold opacity-80 leading-snug">
                      {isAr ? 'كامل الواجهة أو النافذة/التبويب' : 'Entire app UI, window, or tab'}
                    </p>
                  </button>
                </div>
              </div>

              {/* Mix Toggles (Mic, Camera Overlay, System/Board Audio) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                  {isAr ? 'خيارات الصوت والكاميرا:' : 'Audio & Camera Options:'}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    disabled={status !== 'idle'}
                    onClick={() => setIncludeMic((v) => !v)}
                    className={`px-2 py-2 rounded-xl text-[11px] font-extrabold flex flex-col items-center gap-1 border transition-colors disabled:opacity-60 ${
                      includeMic
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-400'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {includeMic ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    <span className="truncate max-w-full">{isAr ? 'الميكروفون' : 'Mic'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={status !== 'idle'}
                    onClick={() => setIncludeCamera((v) => !v)}
                    className={`px-2 py-2 rounded-xl text-[11px] font-extrabold flex flex-col items-center gap-1 border transition-colors disabled:opacity-60 ${
                      includeCamera
                        ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-400'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {includeCamera ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
                    <span className="truncate max-w-full">{isAr ? 'الكاميرا' : 'Camera'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={status !== 'idle'}
                    onClick={() => setIncludeSystemAudio((v) => !v)}
                    className={`px-2 py-2 rounded-xl text-[11px] font-extrabold flex flex-col items-center gap-1 border transition-colors disabled:opacity-60 ${
                      includeSystemAudio
                        ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-400'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {includeSystemAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    <span className="truncate max-w-full">
                      {scope === 'board-only'
                        ? isAr
                          ? 'صوت السبورة'
                          : 'Board Audio'
                        : isAr
                        ? 'صوت النظام'
                        : 'System Audio'}
                    </span>
                  </button>
                </div>

                {/* Quick Camera Helper if user enabled Camera Overlay while Webcam isn't open yet */}
                {includeCamera && !cameraActive && status === 'idle' && (
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-800 dark:text-purple-200">
                    <span>
                      {isAr
                        ? 'الكاميرا غير مفتوحة حالياً'
                        : 'Camera window is not open yet'}
                    </span>
                    <button
                      type="button"
                      onClick={onOpenCamera}
                      className="px-2 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-extrabold whitespace-nowrap shrink-0"
                    >
                      {isAr ? 'تشغيل الكاميرا' : 'Open Camera'}
                    </button>
                  </div>
                )}
              </div>

              {/* Timer Strip */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800">
                <div className="flex items-center gap-2">
                  <CircleDot
                    className={`w-4 h-4 ${
                      status === 'recording'
                        ? 'text-rose-600 animate-pulse'
                        : status === 'paused'
                        ? 'text-amber-500'
                        : 'text-slate-400'
                    }`}
                  />
                  <span className="text-lg font-black font-mono-num tabular-nums text-slate-900 dark:text-white">
                    {formatTimer(elapsedSec)}
                  </span>
                </div>
                <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-300">
                  {status === 'idle'
                    ? isAr
                      ? 'جاهز للتسجيل'
                      : 'Ready'
                    : hasSystemAudioConnected
                    ? isAr
                      ? '✓ الصوت متصل'
                      : '✓ Audio Live'
                    : isAr
                    ? 'تسجيل نشط'
                    : 'Recording Live'}
                </span>
              </div>

              {micWarning && (
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-[11px] text-center">
                  {micWarning}
                </div>
              )}

              {errorMsg && (
                <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 text-rose-700 dark:text-rose-200 text-[11px] text-center">
                  {errorMsg}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {status === 'idle' ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 hover:brightness-105 text-white font-extrabold flex items-center justify-center gap-2 shadow-md active:scale-95 transition-transform"
                  >
                    <CircleDot className="w-4 h-4" />
                    <span>
                      {scope === 'board-only'
                        ? isAr
                          ? 'بدء تسجيل السبورة'
                          : 'Record Board'
                        : isAr
                        ? 'بدء تسجيل الشاشة'
                        : 'Record Screen'}
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={togglePause}
                      className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold flex items-center justify-center gap-1.5"
                    >
                      {status === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                      <span>{status === 'paused' ? (isAr ? 'استئناف' : 'Resume') : isAr ? 'إيقاف مؤقت' : 'Pause'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="flex-1 py-2.5 rounded-2xl bg-slate-900 dark:bg-rose-600 hover:opacity-90 text-white font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <Square className="w-3.5 h-3.5 fill-white" />
                      <span>{isAr ? 'إنهاء ومعاينة' : 'Stop & Preview'}</span>
                    </button>
                  </>
                )}
              </div>
              </div>
            )}

            {!panel.collapsed && !panel.maximized && (
              <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
            )}
          </div>
        </div>
      )}

      {/* 3. Post-Recording Video Preview Modal */}
      {preview && (
        <div
          style={{ zIndex: 55 }}
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-ui-pop">
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{isAr ? 'معاينة وحفظ تسجيل الحصة' : 'Recording Preview & Save'}</span>
              </div>
              <button
                type="button"
                onClick={deletePreview}
                className="p-1 rounded-lg hover:bg-white/20"
                title={isAr ? 'إغلاق' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                <video
                  src={preview.url}
                  controls
                  playsInline
                  className="w-full max-h-[54vh] object-contain mx-auto"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 px-1">
                <span className="truncate max-w-[240px]">{preview.fileName}</span>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono-num">
                    {formatTimer(preview.durationSec)}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {formatByteSize(preview.sizeBytes, language, numeralMode)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => downloadPreview(preview)}
                  className="flex-1 min-w-[140px] py-2.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>{isAr ? 'تحميل الفيديو' : 'Download Video'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    deletePreview();
                    onOpen?.();
                  }}
                  className="py-2.5 px-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-extrabold text-xs flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إعادة التسجيل' : 'Re-record'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    deletePreview();
                    onClose();
                  }}
                  className="py-2.5 px-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-extrabold text-xs flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حذف' : 'Delete'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
