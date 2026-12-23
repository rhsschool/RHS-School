import React, { useState } from 'react';
import {
  CheckCircle2,
  Flame,
  GripVertical,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { ClassroomHudState, HudEventTone } from '../types/whiteboard';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import { soundEngine } from '../utils/soundEngine';

interface ClassroomHudOverlayProps {
  hud: ClassroomHudState;
  language: Language;
  numeralMode: NumeralMode;
  canUndo?: boolean;
  onRecordMark: (kind: HudEventTone) => void;
  onUndoHud?: () => void;
  onResetHud: () => void;
  onClose: () => void;
}

export const ClassroomHudOverlay: React.FC<ClassroomHudOverlayProps> = ({
  hud,
  language,
  numeralMode,
  canUndo = false,
  onRecordMark,
  onUndoHud,
  onResetHud,
  onClose,
}) => {
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'classroom_hud_overlay',
    tier: 'toolbar',
    anchorX: isAr ? 'start' : 'end',
    anchorY: 'top',
    rtl: isAr,
    minWidth: 240,
    minHeight: 160,
    maxWidthCap: 560,
    persistCollapsed: true,
    visible: hud.visible,
  });

  if (!hud.visible) return null;

  const levelStep = 100;
  const levelProgress = hud.points % levelStep;

  const toggleMute = () => {
    const next = !muted;
    soundEngine.setMuted(next);
    setMuted(next);
  };

  return (
    <div
      ref={panel.containerRef}
      style={{
        top: 68,
        right: isAr ? undefined : 14,
        left: isAr ? 14 : undefined,
        ...panel.getFloatingStyle(),
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className="fixed select-none w-[264px] sm:w-[280px] max-w-[calc(100vw-20px)] flex flex-col"
    >
      <div
        className={`relative w-full rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-amber-300/90 dark:border-amber-500/40 shadow-xl flex flex-col overflow-hidden ${
          panel.collapsed ? 'h-auto' : panel.size.height != null || panel.maximized ? 'h-full' : ''
        }`}
      >
        {/* Slim Draggable Header */}
        <div
          onPointerDown={(e) => panel.startDrag(e, true)}
          onDoubleClick={panel.toggleMaximized}
          className="flex items-center justify-between px-2.5 py-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white cursor-grab active:cursor-grabbing touch-none shrink-0"
          title={isAr ? 'اسحب لتحريك المؤشر (نقر مزدوج للتكبير)' : 'Drag HUD (double-click to maximize)'}
        >
          <div className="flex items-center gap-1 text-[11px] font-black truncate min-w-0">
            <GripVertical className="w-3.5 h-3.5 opacity-80 shrink-0" />
            <Trophy className="w-3.5 h-3.5 shrink-0 text-yellow-100" />
            <span className="truncate">{isAr ? 'النقاط والنجوم' : 'Points & Stars'}</span>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={toggleMute}
              className="p-1 rounded-md hover:bg-white/20"
              title={isAr ? (muted ? 'تشغيل الصوت' : 'كتم الصوت') : muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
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
        </div>

        {!panel.collapsed ? (
          <div className="p-2.5 space-y-2 flex-1 min-h-0 overflow-y-auto" onPointerDown={(e) => e.stopPropagation()}>
            {/* Clean Compact Primary Score Row */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-1.5">
                <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
                <span className="text-2xl font-black text-amber-600 dark:text-amber-300 font-mono-num tabular-nums leading-none">
                  {formatNum(hud.points, numeralMode)}
                </span>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {isAr ? 'نقطة' : 'pts'}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                  <span className="text-xl font-black text-slate-800 dark:text-slate-100 font-mono-num tabular-nums leading-none">
                    {formatNum(hud.stars, numeralMode)}
                  </span>
                </div>
                {hud.streak > 1 && (
                  <span className="text-xs font-extrabold text-rose-600 dark:text-rose-400 flex items-center gap-0.5 tabular-nums">
                    <Flame className="w-3.5 h-3.5" />
                    {formatNum(hud.streak, numeralMode)}
                  </span>
                )}
              </div>
            </div>

            {/* Slim Progress Bar */}
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 transition-all duration-300"
                style={{ width: `${Math.max(8, (levelProgress / levelStep) * 100)}%` }}
              />
            </div>

            {/* Clean Unboxed Tally Metadata */}
            <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
              <span className="text-emerald-600 dark:text-emerald-400">
                ✓ {formatNum(hud.correctCount, numeralMode)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-violet-600 dark:text-violet-400">
                ✨ {formatNum(hud.motivationCount, numeralMode)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-sky-600 dark:text-sky-400">
                🔄 {formatNum(hud.tryAgainCount, numeralMode)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-rose-600 dark:text-rose-400">
                ✗ {formatNum(hud.wrongCount, numeralMode)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isAr ? `م${formatNum(hud.level, numeralMode)}` : `L${formatNum(hud.level, numeralMode)}`}
              </span>
            </div>

            {/* Single-Row Easy Quick Actions */}
            <div className="grid grid-cols-5 gap-1">
              <button
                type="button"
                onClick={() => onRecordMark('star')}
                className="py-1.5 px-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"
                title={isAr ? 'نجمة (+١٠)' : 'Star (+10)'}
              >
                <Star className="w-3.5 h-3.5 fill-white" />
                <span className="truncate">{isAr ? 'نجمة' : 'Star'}</span>
              </button>

              <button
                type="button"
                onClick={() => onRecordMark('motivate')}
                className="py-1.5 px-1 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[10px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"
                title={isAr ? 'تحفيز (+٥)' : 'Praise (+5)'}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="truncate">{isAr ? 'تحفيز' : 'Praise'}</span>
              </button>

              <button
                type="button"
                onClick={() => onRecordMark('correct')}
                className="py-1.5 px-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"
                title={isAr ? 'صح (+١٠)' : 'Right (+10)'}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="truncate">{isAr ? 'صح' : 'Right'}</span>
              </button>

              <button
                type="button"
                onClick={() => onRecordMark('tryAgain')}
                className="py-1.5 px-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"
                title={isAr ? 'حاول مرة أخرى' : 'Try Again'}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="truncate">{isAr ? 'حاول' : 'Retry'}</span>
              </button>

              <button
                type="button"
                onClick={() => onRecordMark('wrong')}
                className="py-1.5 px-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"
                title={isAr ? 'خطأ (-٥)' : 'Wrong (-5)'}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span className="truncate">{isAr ? 'خطأ' : 'Wrong'}</span>
              </button>
            </div>

            {/* Minimal Undo & Reset Footer */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-200/80 dark:border-slate-800 text-[11px] font-bold">
              {onUndoHud ? (
                <button
                  type="button"
                  disabled={!canUndo}
                  onClick={onUndoHud}
                  className="px-2 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 flex items-center gap-1 transition-colors"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تراجع' : 'Undo'}</span>
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={onResetHud}
                className="px-2 py-1 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? 'تصفير' : 'Reset'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Ultra-Compact Collapsed Strip with One-Tap Star Award */
          <div
            className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs font-black font-mono-num tabular-nums text-slate-800 dark:text-slate-100"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <span title={isAr ? 'النقاط' : 'Points'}>🏆 {formatNum(hud.points, numeralMode)}</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span title={isAr ? 'النجوم' : 'Stars'} className="text-amber-600 dark:text-amber-300">
                ⭐ {formatNum(hud.stars, numeralMode)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onRecordMark('star')}
              className="px-2 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-extrabold active:scale-95 transition-transform"
              title={isAr ? 'إضافة نجمة (+١٠)' : 'Award Star (+10)'}
            >
              +⭐
            </button>
          </div>
        )}
        {!panel.collapsed && !panel.maximized && (
          <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
        )}
      </div>
    </div>
  );
};
