import React, { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Box,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  Maximize2,
  Minimize2,
  PenLine,
  RotateCcw,
  RotateCw,
  Settings2,
  Unlock,
  X,
} from 'lucide-react';
import { Language } from '../i18n';
import {
  BoardElement,
  ManipulativeElement,
  MathWidgetElement,
  ToolType,
} from '../types/whiteboard';
import { NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import { renderSubjectWidgetById } from './teacherTools/SubjectWidgetRegistry';
import { TeacherTool3DViewer } from './teacherTools/TeacherTool3DViewer';

interface MathWidgetBoardCardProps {
  el: MathWidgetElement;
  isSelected: boolean;
  itemPointerClass: string;
  activeTool: ToolType;
  drawingLocked: boolean;
  language: Language;
  numeralMode: NumeralMode;
  onStartDrag: (e: React.PointerEvent, el: MathWidgetElement) => void;
  onStartResize: (e: React.PointerEvent, el: MathWidgetElement, minW: number, minH: number) => void;
  onStartRotate?: (e: React.PointerEvent, el: MathWidgetElement) => void;
  onDuplicate?: (el: MathWidgetElement) => void;
  onBringToFront?: (id: string) => void;
  onSendToBack?: (id: string) => void;
  onUpdateElement: (id: string, patch: Partial<BoardElement>, pushHistory?: boolean) => void;
  onDeleteElement: (id: string) => void;
  onInsertImageToBoard?: (dataUrl: string, width: number, height: number, label: string) => void;
  onInsertTextToBoard?: (text: string) => void;
  onSpawnManipulative?: (kind: ManipulativeElement['kind'], overrides?: Partial<ManipulativeElement>) => void;
}

const WIDGET_ACCENTS: Record<string, string> = {
  indigo: '#4F46E5',
  sky: '#0284C7',
  emerald: '#059669',
  amber: '#D97706',
  rose: '#E11D48',
  slate: '#475569',
};

export const MathWidgetBoardCard: React.FC<MathWidgetBoardCardProps> = ({
  el,
  isSelected,
  itemPointerClass,
  activeTool,
  drawingLocked,
  language,
  numeralMode,
  onStartDrag,
  onStartResize,
  onStartRotate,
  onDuplicate,
  onBringToFront,
  onSendToBack,
  onUpdateElement,
  onDeleteElement,
  onInsertImageToBoard,
  onInsertTextToBoard,
  onSpawnManipulative,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);

  const hideResult = Boolean(el.hideResult);
  const inkPassThrough = Boolean(el.inkPassThrough);
  const fontScale = el.fontScale ?? 1;
  const opacity = el.opacity ?? 1;
  const rotation = el.rotation ?? 0;
  const accentKey = el.accentColor || 'indigo';
  const accentHex = WIDGET_ACCENTS[accentKey] || accentKey || WIDGET_ACCENTS.indigo;
  const depth3d = el.depth3d !== false;
  const viewMode3d: '2d' | 'split' | '3d' = el.viewMode3d || '2d';
  const tiltX = el.tiltX ?? 0;
  const tiltY = el.tiltY ?? 0;

  const effectiveLang: Language = el.widgetLanguage || language;
  const effectiveNumMode: NumeralMode = el.numeralMode || numeralMode;
  const isAr = effectiveLang === 'ar';

  const cardWidth = el.minimized ? Math.min(360, Math.max(250, el.width)) : el.width;
  const cardHeight = el.minimized ? 44 : el.height;

  const bodyPointerClass =
    drawingLocked || activeTool === 'hand' || inkPassThrough ? 'pointer-events-none' : 'pointer-events-auto';

  const handleReset = () => {
    soundEngine.playClick();
    onUpdateElement(
      el.id,
      {
        rotation: 0,
        opacity: 1,
        fontScale: 1,
        accentColor: 'indigo',
        hideResult: false,
        inkPassThrough: false,
        depth3d: true,
        viewMode3d: '2d',
        tiltX: 0,
        tiltY: 0,
        locked: false,
      },
      true
    );
  };

  const cycleViewMode3d = () => {
    soundEngine.playClick();
    const next: '2d' | 'split' | '3d' =
      viewMode3d === '2d' ? '3d' : viewMode3d === '3d' ? 'split' : '2d';
    const patch: Partial<MathWidgetElement> = { viewMode3d: next, depth3d: true };
    if (next === 'split' && el.width < 680) patch.width = Math.min(820, 740);
    onUpdateElement(el.id, patch, true);
  };

  const transformParts: string[] = [];
  if (depth3d && (tiltX !== 0 || tiltY !== 0)) {
    transformParts.push(`perspective(1100px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`);
  }
  if (rotation) transformParts.push(`rotate(${rotation}deg)`);
  const cardTransform = transformParts.length > 0 ? transformParts.join(' ') : undefined;

  return (
    <div
      data-math-widget-id={el.id}
      onPointerDown={(e) => {
        if (activeTool === 'objectEraser' && !drawingLocked) {
          if (el.locked) return;
          e.stopPropagation();
          soundEngine.playClick();
          onDeleteElement(el.id);
          return;
        }
        if (!inkPassThrough) {
          e.stopPropagation();
        }
      }}
      style={{
        left: el.x,
        top: el.y,
        width: cardWidth,
        height: cardHeight,
        opacity,
        transform: cardTransform,
        transformOrigin: 'center center',
        borderColor: el.locked ? '#F59E0B' : isSelected ? '#0EA5E9' : `${accentHex}88`,
        boxShadow: depth3d
          ? `0 22px 46px -14px rgba(15,23,42,0.42), 0 6px 0 -1px ${accentHex}44, 0 10px 18px -6px rgba(15,23,42,0.22)`
          : undefined,
      }}
      className={`${itemPointerClass} absolute flex flex-col rounded-2xl overflow-visible bg-white dark:bg-slate-900 shadow-2xl border-2 transition-shadow ${
        isSelected && !el.locked ? 'ring-2 ring-sky-500/70' : ''
      }`}
    >
      {/* Top Drag & Control Bar */}
      <div
        onPointerDown={(e) => {
          if (el.locked) {
            e.stopPropagation();
            return;
          }
          onStartDrag(e, el);
        }}
        style={{
          background: el.locked
            ? undefined
            : `linear-gradient(90deg, ${accentHex}18, ${accentHex}0C, transparent)`,
        }}
        className={`flex items-center justify-between gap-2 px-2.5 h-11 shrink-0 rounded-t-[14px] border-b border-slate-200 dark:border-slate-800 select-none touch-none ${
          el.locked
            ? 'bg-amber-50/90 dark:bg-amber-950/40 cursor-default'
            : 'cursor-grab active:cursor-grabbing'
        }`}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {!el.locked && <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />}
          <span className="text-base leading-none shrink-0">{el.icon || '🧮'}</span>
          <span className="text-xs font-black text-slate-800 dark:text-slate-100 truncate">
            {isAr ? el.titleAr : el.titleEn}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          {!el.minimized && (
            <>
              <button
                type="button"
                onClick={cycleViewMode3d}
                className={`px-1.5 py-0.5 rounded-lg border text-[10px] font-black flex items-center gap-1 transition-colors ${
                  viewMode3d !== '2d'
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-white/90 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-sky-700 dark:text-sky-300 hover:border-sky-400'
                }`}
                title={
                  isAr
                    ? 'تبديل الوضع التفاعلي ثلاثي الأبعاد (3D / مقسّم / 2D)'
                    : 'Cycle 3D Mode (3D / Split / 2D)'
                }
              >
                <Box className="w-3 h-3" />
                <span>{viewMode3d === 'split' ? '2D+3D' : '3D'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateElement(el.id, { widgetLanguage: effectiveLang === 'ar' ? 'en' : 'ar' }, false);
                }}
                className="px-1.5 py-0.5 rounded-lg bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-black hover:border-sky-400"
                title={isAr ? 'تبديل اللغة' : 'Switch Language'}
              >
                {effectiveLang === 'ar' ? 'EN' : 'ع'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateElement(
                    el.id,
                    { numeralMode: effectiveNumMode === 'eastern' ? 'western' : 'eastern' },
                    false
                  );
                }}
                className="px-1.5 py-0.5 rounded-lg bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-black font-mono-num hover:border-sky-400"
                title={isAr ? 'أرقام عربية / غربية' : 'Switch Numerals'}
              >
                {effectiveNumMode === 'eastern' ? '123' : '١٢٣'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateElement(el.id, { hideResult: !hideResult }, true);
                }}
                className={`p-1 rounded-lg border ${
                  hideResult
                    ? 'bg-amber-500 text-slate-950 border-amber-600'
                    : 'bg-white/90 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title={isAr ? (hideResult ? 'إظهار الحل' : 'إخفاء الناتج') : hideResult ? 'Show Solution' : 'Hide Solution'}
              >
                {hideResult ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateElement(el.id, { inkPassThrough: !inkPassThrough }, true);
                }}
                className={`p-1 rounded-lg border ${
                  inkPassThrough
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-white/90 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title={
                  isAr
                    ? inkPassThrough
                      ? 'العودة للتفاعل مع الأداة'
                      : 'السماح بالكتابة بالقلم فوق الأداة'
                    : inkPassThrough
                    ? 'Return to Widget Interaction'
                    : 'Allow Drawing Over Widget'
                }
              >
                <PenLine className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* Inspector Settings Gear */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSettingsOpen((o) => !o);
            }}
            className={`p-1 rounded-lg border ${
              settingsOpen
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white/90 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title={isAr ? 'خصائص الأداة' : 'Widget Properties'}
          >
            <Settings2 className="w-3.5 h-3.5" />
          </button>

          {/* Lock / Unlock */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onUpdateElement(el.id, { locked: !el.locked }, true);
            }}
            className={`p-1 rounded-lg border ${
              el.locked
                ? 'bg-amber-500 text-slate-950 border-amber-600'
                : 'bg-white/90 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title={isAr ? (el.locked ? 'إلغاء قفل الموضع' : 'قفل الموضع') : el.locked ? 'Unlock' : 'Lock'}
          >
            {el.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          </button>

          {/* Minimize / Restore */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onUpdateElement(el.id, { minimized: !el.minimized }, true);
            }}
            className="p-1 rounded-lg bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-400"
            title={isAr ? (el.minimized ? 'توسيع الأداة' : 'تصغير') : el.minimized ? 'Restore' : 'Minimize'}
          >
            {el.minimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Delete */}
          {!el.locked && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onDeleteElement(el.id);
              }}
              className="p-1 rounded-lg bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              title={isAr ? 'حذف' : 'Delete'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Properties Inspector Popover */}
      {settingsOpen && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-12 right-2 z-40 w-[250px] rounded-2xl bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl border border-slate-200 dark:border-slate-700 shadow-2xl p-3 text-[11px] font-bold text-slate-700 dark:text-slate-200 space-y-2.5"
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1">
            <span className="font-black text-slate-900 dark:text-white">
              {isAr ? 'خصائص الأداة' : 'Widget Settings'}
            </span>
            <button type="button" onClick={() => setSettingsOpen(false)} className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span>{isAr ? 'اللون' : 'Accent'}</span>
            <div className="flex items-center gap-1.5">
              {Object.entries(WIDGET_ACCENTS).map(([id, hex]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateElement(el.id, { accentColor: id }, true)}
                  style={{ backgroundColor: hex }}
                  className={`w-4 h-4 rounded-full border-2 ${accentKey === id ? 'border-slate-900 dark:border-white scale-125' : 'border-transparent'}`}
                />
              ))}
            </div>
          </div>

          <label className="block space-y-0.5">
            <div className="flex justify-between">
              <span>{isAr ? 'الشفافية' : 'Opacity'}</span>
              <span className="font-mono-num">{Math.round(opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.35}
              max={1}
              step={0.05}
              value={opacity}
              onChange={(e) => onUpdateElement(el.id, { opacity: Number(e.target.value) }, false)}
              className="w-full accent-indigo-600"
            />
          </label>

          <label className="block space-y-0.5">
            <div className="flex justify-between">
              <span>{isAr ? 'حجم الخط والمحتوى' : 'Content Scale'}</span>
              <span className="font-mono-num">{Math.round(fontScale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.75}
              max={1.4}
              step={0.05}
              value={fontScale}
              onChange={(e) => onUpdateElement(el.id, { fontScale: Number(e.target.value) }, false)}
              className="w-full accent-indigo-600"
            />
          </label>

          <label className="flex items-center justify-between gap-2">
            <span>{isAr ? 'الدوران' : 'Rotation'}</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={-180}
                max={180}
                value={Math.round(rotation)}
                onChange={(e) =>
                  onUpdateElement(
                    el.id,
                    { rotation: Math.max(-180, Math.min(180, Number(e.target.value) || 0)) },
                    true
                  )
                }
                className="w-16 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono-num"
              />
              <span>°</span>
            </div>
          </label>

          {/* 3D Depth & Perspective Controls */}
          <div className="space-y-1.5 pt-1.5 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-sky-700 dark:text-sky-300 font-black">
                <Box className="w-3 h-3" />
                {isAr ? 'الوضع ثلاثي الأبعاد' : '3D Mode'}
              </span>
              <button
                type="button"
                onClick={() => onUpdateElement(el.id, { depth3d: !depth3d }, true)}
                className={`px-2 py-0.5 rounded text-[10px] font-black border ${
                  depth3d
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                }`}
              >
                {depth3d ? (isAr ? 'عمق 3D' : 'Depth ON') : (isAr ? 'مسطح' : 'Flat')}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(['2d', 'split', '3d'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateElement(
                      el.id,
                      { viewMode3d: m, ...(m === 'split' && el.width < 680 ? { width: 740 } : {}) },
                      true
                    );
                  }}
                  className={`py-1 rounded text-[10px] font-black border ${
                    viewMode3d === m
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {m === '2d' ? '2D' : m === 'split' ? '2D+3D' : '3D'}
                </button>
              ))}
            </div>
            <label className="block space-y-0.5">
              <div className="flex justify-between">
                <span>{isAr ? 'ميل 3D عمودي' : '3D Tilt X'}</span>
                <span className="font-mono-num">{tiltX}°</span>
              </div>
              <input
                type="range"
                min={-16}
                max={16}
                step={1}
                value={tiltX}
                onChange={(e) => onUpdateElement(el.id, { tiltX: Number(e.target.value), depth3d: true }, false)}
                className="w-full accent-sky-600"
              />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between">
                <span>{isAr ? 'ميل 3D أفقي' : '3D Tilt Y'}</span>
                <span className="font-mono-num">{tiltY}°</span>
              </div>
              <input
                type="range"
                min={-16}
                max={16}
                step={1}
                value={tiltY}
                onChange={(e) => onUpdateElement(el.id, { tiltY: Number(e.target.value), depth3d: true }, false)}
                className="w-full accent-sky-600"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-200 dark:border-slate-800">
            {onDuplicate && (
              <button
                type="button"
                onClick={() => onDuplicate(el)}
                className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 flex items-center justify-center gap-1 text-[10px]"
                title={isAr ? 'نسخ' : 'Duplicate'}
              >
                <Copy className="w-3 h-3" />
                {isAr ? 'نسخ' : 'Copy'}
              </button>
            )}
            {onBringToFront && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBringToFront(el.id);
                }}
                className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 flex items-center justify-center gap-1 text-[10px]"
                title={isAr ? 'إحضار للأمام' : 'Bring Front'}
              >
                <ArrowUpToLine className="w-3 h-3" />
                {isAr ? 'أمام' : 'Front'}
              </button>
            )}
            {onSendToBack && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSendToBack(el.id);
                }}
                className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 flex items-center justify-center gap-1 text-[10px]"
                title={isAr ? 'إرسال للخلف' : 'Send Back'}
              >
                <ArrowDownToLine className="w-3 h-3" />
                {isAr ? 'خلف' : 'Back'}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="w-full py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center justify-center gap-1 text-[10px] font-black hover:bg-rose-100"
          >
            <RotateCcw className="w-3 h-3" />
            {isAr ? 'إعادة الضبط للوضع الافتراضي' : 'Reset Defaults'}
          </button>
        </div>
      )}

      {/* Live Interactive Tool Workspace (2D / Split / Full Interactive 3D) */}
      {!el.minimized && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          onPointerDown={(e) => {
            if (!inkPassThrough) e.stopPropagation();
          }}
          className={`${bodyPointerClass} flex-1 min-h-0 flex ${
            viewMode3d === 'split' ? 'flex-col md:flex-row gap-2.5 p-2.5' : 'flex-col p-2.5'
          } overflow-hidden rounded-b-[14px]`}
        >
          {(viewMode3d === '3d' || viewMode3d === 'split') && (
            <div className={viewMode3d === 'split' ? 'md:w-1/2 h-[220px] md:h-full min-h-[220px] shrink-0' : 'flex-1 min-h-0'}>
              <TeacherTool3DViewer
                toolId={el.toolId}
                titleAr={el.titleAr}
                titleEn={el.titleEn}
                icon={el.icon}
                language={effectiveLang}
                compact={viewMode3d === 'split'}
                onInsertSnapshot={onInsertImageToBoard}
              />
            </div>
          )}

          {viewMode3d !== '3d' && (
            <div
              className={`${
                viewMode3d === 'split' ? 'flex-1 min-h-0' : 'flex-1 min-h-0'
              } overflow-y-auto overflow-x-auto p-1 select-text`}
            >
              <div style={fontScale !== 1 ? ({ zoom: fontScale } as React.CSSProperties) : undefined}>
                {renderSubjectWidgetById(el.toolId, {
                  language: effectiveLang,
                  numeralMode: effectiveNumMode,
                  onInsertImage: onInsertImageToBoard || (() => {}),
                  onInsertText: onInsertTextToBoard,
                  onSpawnManipulative,
                  hideResult,
                  pinVersion: 0,
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rotate Handle (top center) */}
      {!el.locked && onStartRotate && (isSelected || settingsOpen) && (
        <button
          type="button"
          onPointerDown={(e) => onStartRotate(e, el)}
          className="pointer-events-auto absolute -top-7 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border-2 border-sky-500 text-sky-600 shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing touch-none z-30"
          title={isAr ? 'تدوير (Shift = ١٥°)' : 'Rotate (Shift = 15°)'}
        >
          <RotateCw className="w-3 h-3" />
        </button>
      )}

      {/* Corner Resize Handle */}
      {!el.minimized && !el.locked && (
        <div
          onPointerDown={(e) => onStartResize(e, el, 360, 260)}
          className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize bg-indigo-500/20 hover:bg-indigo-500/45 rounded-tl-md rounded-br-[14px] flex items-end justify-end p-1 touch-none z-20"
          title={isAr ? 'تكبير / تصغير' : 'Resize widget'}
        >
          <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-indigo-700 dark:border-indigo-300" />
        </div>
      )}
    </div>
  );
};
