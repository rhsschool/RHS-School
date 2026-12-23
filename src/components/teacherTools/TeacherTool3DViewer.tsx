import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Box,
} from 'lucide-react';
import { Language } from '../../i18n';
import { soundEngine } from '../../utils/soundEngine';
import {
  createContactShadowTexture,
  createStudioThreeContext,
  hasWebGLSupport,
  StudioThreeContext,
} from '../../utils/threeSetup';
import { useFloatingPanel } from '../../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from '../FloatingPanelWindow';
import {
  buildTeacherTool3D,
  MaterialFinish3D,
  resolve3DModelKey,
  TeacherTool3DModelKey,
  TeacherTool3DState,
} from './teacherTool3DModels';

interface TeacherTool3DViewerProps {
  toolId: string;
  modelKeyOverride?: TeacherTool3DModelKey;
  titleAr: string;
  titleEn: string;
  icon?: string;
  language: Language;
  compact?: boolean;
  className?: string;
  onInsertSnapshot?: (dataUrl: string, width: number, height: number, label: string) => void;
}

const FINISH_OPTIONS: Array<{ id: MaterialFinish3D; labelAr: string; labelEn: string; swatch: string }> = [
  { id: 'studio', labelAr: 'أصلي', labelEn: 'Studio', swatch: '#38BDF8' },
  { id: 'metallic', labelAr: 'معدني', labelEn: 'Metal', swatch: '#94A3B8' },
  { id: 'wood', labelAr: 'خشبي', labelEn: 'Wood', swatch: '#B45309' },
  { id: 'glass', labelAr: 'زجاجي', labelEn: 'Glass', swatch: '#BAE6FD' },
];

export const TeacherTool3DViewer: React.FC<TeacherTool3DViewerProps> = ({
  toolId,
  modelKeyOverride,
  titleAr,
  titleEn,
  icon,
  language,
  compact = false,
  className = '',
  onInsertSnapshot,
}) => {
  const isAr = language === 'ar';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const ctxRef = useRef<StudioThreeContext | null>(null);
  const defaultCamRef = useRef<{ pos: [number, number, number]; target: [number, number, number] }>({
    pos: [4.2, 3.2, 5.2],
    target: [0, 1.1, 0],
  });

  const modelKey = useMemo(
    () => modelKeyOverride ?? resolve3DModelKey(toolId),
    [modelKeyOverride, toolId]
  );

  const [webglReady, setWebglReady] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [explode, setExplode] = useState(0);
  const [finish, setFinish] = useState<MaterialFinish3D>('studio');
  const [playing, setPlaying] = useState(true);
  const [actionCount, setActionCount] = useState(0);
  const [controlsOpen, setControlsOpen] = useState(!compact);
  const [actionLabel, setActionLabel] = useState<{ ar: string; en: string }>({
    ar: 'تفاعل',
    en: 'Interact',
  });

  const stateRef = useRef<TeacherTool3DState>({
    explode: 0,
    actionCount: 0,
    finish: 'studio',
    playing: true,
  });

  stateRef.current.explode = explode;
  stateRef.current.finish = finish;
  stateRef.current.playing = playing;
  stateRef.current.actionCount = actionCount;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!hasWebGLSupport()) {
      setWebglReady(false);
      return;
    }

    setWebglReady(true);
    setContextLost(false);

    const ctx = createStudioThreeContext(container, {
      backgroundColor: 0x0f172a,
      fogNear: 14,
      fogFar: 38,
      fov: 40,
      enableOrbit: true,
      maxPolarAngle: Math.PI * 0.49,
      minDistance: 2.2,
      maxDistance: 14,
      onContextLost: () => setContextLost(true),
      onContextRestored: () => setContextLost(false),
    });
    ctxRef.current = ctx;

    // Subtle studio floor grid & soft contact shadow plane
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(7.2, 48),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.12 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    ctx.scene.add(floor);

    const grid = new THREE.GridHelper(10, 20, 0x38bdf8, 0x334155);
    grid.position.y = 0.002;
    const gMat = grid.material as THREE.Material;
    gMat.transparent = true;
    gMat.opacity = 0.3;
    ctx.scene.add(grid);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.62, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.004;
    ctx.scene.add(shadowPlane);

    const built = buildTeacherTool3D(modelKey, {
      titleAr,
      titleEn,
      icon,
      maxAnisotropy: ctx.maxAnisotropy,
    });
    ctx.scene.add(built.group);

    setActionLabel({ ar: built.actionLabelAr, en: built.actionLabelEn });
    defaultCamRef.current = { pos: built.defaultCameraPos, target: built.defaultTarget };
    ctx.camera.position.set(...built.defaultCameraPos);
    if (ctx.controls) {
      ctx.controls.target.set(...built.defaultTarget);
      ctx.controls.update();
    }

    ctx.startLoop((delta, elapsed) => {
      built.update(delta, elapsed, stateRef.current);
    });

    return () => {
      ctxRef.current = null;
      ctx.dispose();
    };
  }, [modelKey, titleAr, titleEn, icon]);

  const handleResetCamera = () => {
    soundEngine.playClick();
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.camera.position.set(...defaultCamRef.current.pos);
    if (ctx.controls) {
      ctx.controls.target.set(...defaultCamRef.current.target);
      ctx.controls.update();
    }
    setExplode(0);
    setFinish('studio');
  };

  const handleSnapshot = () => {
    const ctx = ctxRef.current;
    if (!ctx || !onInsertSnapshot) return;
    try {
      soundEngine.playCheck();
      ctx.renderer.render(ctx.scene, ctx.camera);
      const url = ctx.renderer.domElement.toDataURL('image/png');
      const w = Math.max(240, Math.min(440, ctx.renderer.domElement.clientWidth || 380));
      const h = Math.round(w * 0.7);
      onInsertSnapshot(url, w, h, isAr ? `${titleAr} (3D)` : `${titleEn} (3D)`);
    } catch {
      // ignore tainted canvas errors
    }
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`relative w-full h-full min-h-[240px] flex flex-col rounded-xl overflow-hidden bg-slate-950 border border-slate-800 select-none ${className}`}
    >
      {/* Isolated WebGL canvas mount (no backdrop-blur overlays above this!) */}
      <div className="relative flex-1 min-h-0 w-full">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {(!webglReady || contextLost) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900 text-slate-200 p-4 text-center">
            <Box className="w-9 h-9 text-sky-400" />
            <div className="text-sm font-black">
              {isAr ? 'تعذر تشغيل العرض ثلاثي الأبعاد' : '3D WebGL view unavailable'}
            </div>
            <div className="text-xs text-slate-400">
              {isAr
                ? 'يمكنك استخدام الأداة بالوضع التفاعلي العادي أو إعادة المحاولة.'
                : 'Use the interactive 2D panel or retry.'}
            </div>
          </div>
        )}

        {/* Solid minimal corner hint (zero blur over WebGL) */}
        <div className="pointer-events-none absolute top-2 start-2 px-2 py-0.5 rounded-lg bg-slate-900/90 border border-slate-700 text-[10px] font-bold text-slate-200">
          {isAr ? 'اسحب للدوران 360° • عجلة الماوس للتكبير' : 'Drag to Orbit 360° • Scroll to Zoom'}
        </div>

        <button
          type="button"
          onClick={() => setControlsOpen((v) => !v)}
          className="absolute top-2 end-2 px-2 py-1 rounded-lg bg-slate-900/92 hover:bg-slate-800 border border-slate-700 text-[10px] font-black text-sky-300 flex items-center gap-1 cursor-pointer"
          title={isAr ? 'إظهار/إخفاء أدوات التحكم' : 'Toggle 3D Controls'}
        >
          <Box className="w-3 h-3" />
          <span>3D</span>
          {controlsOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </button>
      </div>

      {/* Collapsible solid bottom control bar */}
      {controlsOpen && (
        <div className="shrink-0 bg-slate-900 border-t border-slate-800 px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-slate-200">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActionCount((c) => c + 1);
              }}
              className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-black flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>{isAr ? actionLabel.ar : actionLabel.en}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPlaying((p) => !p);
              }}
              className={`p-1.5 rounded-lg border cursor-pointer ${
                playing
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
              title={isAr ? (playing ? 'إيقاف الحركة' : 'تشغيل الحركة') : playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>

            <label className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700">
              <span className="text-slate-300 whitespace-nowrap">{isAr ? 'تفكيك' : 'Explode'}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="w-16 sm:w-20 accent-sky-400"
              />
            </label>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-slate-800 border border-slate-700">
              {FINISH_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setFinish(opt.id);
                  }}
                  title={isAr ? opt.labelAr : opt.labelEn}
                  className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                    finish === opt.id ? 'border-white scale-125' : 'border-slate-600'
                  }`}
                  style={{ backgroundColor: opt.swatch }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetCamera}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
              title={isAr ? 'إعادة الكاميرا' : 'Reset Camera'}
            >
              <RotateCcw className="w-3 h-3" />
            </button>

            {onInsertSnapshot && (
              <button
                type="button"
                onClick={handleSnapshot}
                className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black flex items-center gap-1 cursor-pointer"
                title={isAr ? 'إدراج لقطة 3D للسبورة' : 'Insert 3D Snapshot to Board'}
              >
                <Camera className="w-3 h-3" />
                <span>{isAr ? 'للسبورة' : 'Snap'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface TeacherTool3DModalProps {
  visible: boolean;
  onClose: () => void;
  toolId: string;
  modelKeyOverride?: TeacherTool3DModelKey;
  titleAr: string;
  titleEn: string;
  icon?: string;
  language: Language;
  onInsertSnapshot?: (dataUrl: string, width: number, height: number, label: string) => void;
}

export const TeacherTool3DModal: React.FC<TeacherTool3DModalProps> = ({
  visible,
  onClose,
  toolId,
  modelKeyOverride,
  titleAr,
  titleEn,
  icon,
  language,
  onInsertSnapshot,
}) => {
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: `teacher_tool_3d_${toolId}`,
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: isAr,
    minWidth: 320,
    minHeight: 300,
    maxWidthCap: 1024,
    visible,
  });

  if (!visible) return null;

  return (
    <div
      ref={panel.containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed left-1/2 top-1/2 w-[95vw] max-w-[95vw] sm:max-w-[660px] ${
        panel.collapsed ? 'h-auto' : panel.size.height == null && !panel.maximized ? 'h-[64dvh] max-h-[85vh]' : ''
      } flex flex-col rounded-2xl bg-slate-900 border-2 border-sky-500/80 shadow-2xl overflow-hidden`}
    >
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.toggleMaximized}
        className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-800 border-b border-slate-700 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0 text-white">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-base leading-none">{icon || '🧊'}</span>
          <span className="text-xs sm:text-sm font-black truncate">
            {isAr ? `${titleAr} — معاينة 3D تفاعلية` : `${titleEn} — Interactive 3D`}
          </span>
        </div>
        <div onPointerDown={(e) => e.stopPropagation()}>
          <PanelWindowControls
            collapsed={panel.collapsed}
            maximized={panel.maximized}
            isCustomized={panel.isCustomized}
            onToggleCollapse={panel.toggleCollapsed}
            onAlign={panel.alignPanel}
            onToggleMaximize={panel.toggleMaximized}
            onReset={panel.resetPanel}
            onClose={onClose}
            language={language}
            compact
          />
        </div>
      </div>

      {!panel.collapsed && (
        <div className="flex-1 min-h-0 p-2 bg-slate-950">
          <TeacherTool3DViewer
            toolId={toolId}
            modelKeyOverride={modelKeyOverride}
            titleAr={titleAr}
            titleEn={titleEn}
            icon={icon}
            language={language}
            onInsertSnapshot={onInsertSnapshot}
          />
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
