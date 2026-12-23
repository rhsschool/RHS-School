import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { CelebrationEffectId, ThreeEffectQuality } from '../data/celebrationEffects';
import { hasWebGLSupport } from '../utils/threeSetup';

export interface ThreeEffectsStageHandle {
  play: (id: CelebrationEffectId, qualityOverride?: ThreeEffectQuality) => void;
  stop: () => void;
}

interface ThreeEffectsStageProps {
  quality: ThreeEffectQuality;
  onFallback?: (id: CelebrationEffectId) => void;
}

type EngineClass = typeof import('../utils/effects3DEngine').SharedEffects3DEngine;
type EngineInstance = InstanceType<EngineClass>;

let engineModulePromise: Promise<typeof import('../utils/effects3DEngine')> | null = null;
let cachedWebGLSupport: boolean | null = null;

function loadEngineModule(): Promise<typeof import('../utils/effects3DEngine')> {
  if (!engineModulePromise) {
    engineModulePromise = import('../utils/effects3DEngine');
  }
  return engineModulePromise;
}

function checkWebGL(): boolean {
  if (cachedWebGLSupport === null) {
    cachedWebGLSupport = hasWebGLSupport();
  }
  return cachedWebGLSupport;
}

/**
 * Single shared, pointer-events-none WebGL 3D Effects Stage mounted above the board.
 * - Zero WebGL context created on initial page load (lazy-loads on first effect click).
 * - Decoupled from CanvasWorkspace pointermove / drawing RAF loop via imperative ref.
 * - Engine auto-disposes effect geometry/materials and halts its loop after each run (2.2–4.0s).
 */
export const ThreeEffectsStage = forwardRef<ThreeEffectsStageHandle, ThreeEffectsStageProps>(
  ({ quality, onFallback }, ref) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<EngineInstance | null>(null);
    const qualityRef = useRef<ThreeEffectQuality>(quality);
    const onFallbackRef = useRef(onFallback);
    const unmountedRef = useRef(false);
    const playTokenRef = useRef(0);

    qualityRef.current = quality;
    onFallbackRef.current = onFallback;

    useEffect(() => {
      unmountedRef.current = false;
      return () => {
        unmountedRef.current = true;
        playTokenRef.current += 1;
        engineRef.current?.dispose();
        engineRef.current = null;
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        play: (id: CelebrationEffectId, qualityOverride?: ThreeEffectQuality) => {
          if (unmountedRef.current) return;
          const q = qualityOverride || qualityRef.current;
          const token = ++playTokenRef.current;

          if (!checkWebGL()) {
            onFallbackRef.current?.(id);
            return;
          }

          const existing = engineRef.current;
          if (existing) {
            existing.play(id, q);
            return;
          }

          loadEngineModule()
            .then((mod) => {
              if (unmountedRef.current || token !== playTokenRef.current) return;
              const container = mountRef.current;
              if (!container) return;
              if (!engineRef.current) {
                engineRef.current = new mod.SharedEffects3DEngine(container);
              }
              engineRef.current.play(id, q);
            })
            .catch(() => {
              if (!unmountedRef.current && token === playTokenRef.current) {
                onFallbackRef.current?.(id);
              }
            });
        },
        stop: () => {
          playTokenRef.current += 1;
          engineRef.current?.stop();
        },
      }),
      []
    );

    return (
      <div
        ref={mountRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none overflow-hidden"
        style={{ zIndex: 58, contain: 'layout style paint' }}
      />
    );
  }
);

ThreeEffectsStage.displayName = 'ThreeEffectsStage';
