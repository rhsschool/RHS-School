import { useCallback, useEffect, useRef, useState } from 'react';

export interface ScreenMediaBackdrop {
  kind: 'image' | 'video' | 'web';
  url: string;
  name: string;
}

export type OverlayInteractMode = 'draw' | 'interact';

export type ScreenCaptureAttemptResult =
  | 'started'
  | 'stopped'
  | 'cancelled'
  | 'policy-blocked'
  | 'unsupported'
  | 'error';

export interface ScreenCaptureOverlayState {
  stream: MediaStream | null;
  backdrop: ScreenMediaBackdrop | null;
  isActive: boolean;
  isStarting: boolean;
  washOpacity: number;
  setWashOpacity: React.Dispatch<React.SetStateAction<number>>;
  interactMode: OverlayInteractMode;
  setInteractMode: React.Dispatch<React.SetStateAction<OverlayInteractMode>>;
  startCapture: () => Promise<ScreenCaptureAttemptResult>;
  startMediaBackdrop: (file: File) => 'started' | 'error';
  startWebBackdrop: (rawUrl: string) => 'started' | 'error';
  stopCapture: () => void;
  toggleCapture: () => Promise<ScreenCaptureAttemptResult>;
}

function isDisplayCaptureDisallowedByPolicy(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const docAny = document as unknown as {
      featurePolicy?: { allowsFeature?: (feature: string) => boolean };
      permissionsPolicy?: { allowsFeature?: (feature: string) => boolean };
    };
    if (docAny.permissionsPolicy?.allowsFeature) {
      return docAny.permissionsPolicy.allowsFeature('display-capture') === false;
    }
    if (docAny.featurePolicy?.allowsFeature) {
      return docAny.featurePolicy.allowsFeature('display-capture') === false;
    }
  } catch {
    // ignore policy inspection errors
  }
  return false;
}

function normalizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Manages a live Screen / Window / Tab MediaStream (or fallback image/video/web backdrop)
 * displayed behind the transparent whiteboard canvas with draw-over vs interact-underneath switching.
 */
export function useScreenCaptureOverlay(): ScreenCaptureOverlayState {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [backdrop, setBackdrop] = useState<ScreenMediaBackdrop | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [washOpacity, setWashOpacity] = useState(0.04);
  const [interactMode, setInteractMode] = useState<OverlayInteractMode>('draw');

  const streamRef = useRef<MediaStream | null>(null);
  const backdropRef = useRef<ScreenMediaBackdrop | null>(null);
  const backdropObjectUrlRef = useRef<string | null>(null);

  const revokeBackdropUrl = useCallback(() => {
    if (backdropObjectUrlRef.current) {
      try {
        URL.revokeObjectURL(backdropObjectUrlRef.current);
      } catch {
        // ignore
      }
      backdropObjectUrlRef.current = null;
    }
  }, []);

  const stopCapture = useCallback(() => {
    const active = streamRef.current;
    streamRef.current = null;
    if (active) {
      active.getTracks().forEach((track) => {
        track.onended = null;
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
    }
    revokeBackdropUrl();
    backdropRef.current = null;
    setStream(null);
    setBackdrop(null);
    setInteractMode('draw');
    setIsStarting(false);
  }, [revokeBackdropUrl]);

  const startMediaBackdrop = useCallback(
    (file: File): 'started' | 'error' => {
      const mime = (file.type || '').toLowerCase();
      const lowerName = file.name.toLowerCase();
      const isVideo =
        mime.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv)$/i.test(lowerName);
      const isImage =
        mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(lowerName);

      if (!isVideo && !isImage) {
        return 'error';
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.onended = null;
          try {
            track.stop();
          } catch {
            // ignore
          }
        });
        streamRef.current = null;
      }
      revokeBackdropUrl();

      const url = URL.createObjectURL(file);
      backdropObjectUrlRef.current = url;
      const nextBackdrop: ScreenMediaBackdrop = {
        kind: isVideo ? 'video' : 'image',
        url,
        name: file.name,
      };
      backdropRef.current = nextBackdrop;
      setStream(null);
      setBackdrop(nextBackdrop);
      return 'started';
    },
    [revokeBackdropUrl]
  );

  const startWebBackdrop = useCallback(
    (rawUrl: string): 'started' | 'error' => {
      const safeUrl = normalizeHttpUrl(rawUrl);
      if (!safeUrl) return 'error';

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.onended = null;
          try {
            track.stop();
          } catch {
            // ignore
          }
        });
        streamRef.current = null;
      }
      revokeBackdropUrl();

      const nextBackdrop: ScreenMediaBackdrop = {
        kind: 'web',
        url: safeUrl,
        name: safeUrl,
      };
      backdropRef.current = nextBackdrop;
      setStream(null);
      setBackdrop(nextBackdrop);
      return 'started';
    },
    [revokeBackdropUrl]
  );

  const startCapture = useCallback(async (): Promise<ScreenCaptureAttemptResult> => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getDisplayMedia !== 'function'
    ) {
      return 'unsupported';
    }

    if (isDisplayCaptureDisallowedByPolicy()) {
      return 'policy-blocked';
    }

    setIsStarting(true);
    try {
      const mediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      // Replace any previous stream or backdrop only after the user confirms a new stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.onended = null;
          try {
            track.stop();
          } catch {
            // ignore
          }
        });
      }
      revokeBackdropUrl();
      backdropRef.current = null;
      setBackdrop(null);

      streamRef.current = mediaStream;
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          stopCapture();
        };
      }

      setStream(mediaStream);
      setIsStarting(false);
      return 'started';
    } catch (err) {
      setIsStarting(false);
      const name = err instanceof Error ? err.name : '';
      const msg = err instanceof Error ? err.message.toLowerCase() : '';

      if (
        msg.includes('permissions policy') ||
        msg.includes('feature policy') ||
        msg.includes('disallowed') ||
        msg.includes('not allowed in this document') ||
        isDisplayCaptureDisallowedByPolicy()
      ) {
        return 'policy-blocked';
      }

      if (name === 'NotSupportedError' || name === 'TypeError') {
        return 'unsupported';
      }

      if (
        name === 'AbortError' ||
        name === 'NotAllowedError' ||
        msg.includes('cancel') ||
        msg.includes('abort') ||
        msg.includes('denied') ||
        msg.includes('dismissed')
      ) {
        return 'cancelled';
      }

      return 'error';
    }
  }, [revokeBackdropUrl, stopCapture]);

  const toggleCapture = useCallback(async (): Promise<ScreenCaptureAttemptResult> => {
    if (streamRef.current || backdropRef.current) {
      stopCapture();
      return 'stopped';
    }
    return startCapture();
  }, [startCapture, stopCapture]);

  useEffect(() => {
    return () => {
      const active = streamRef.current;
      streamRef.current = null;
      active?.getTracks().forEach((track) => {
        track.onended = null;
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      revokeBackdropUrl();
    };
  }, [revokeBackdropUrl]);

  return {
    stream,
    backdrop,
    isActive: Boolean(stream || backdrop),
    isStarting,
    washOpacity,
    setWashOpacity,
    interactMode,
    setInteractMode,
    startCapture,
    startMediaBackdrop,
    startWebBackdrop,
    stopCapture,
    toggleCapture,
  };
}
