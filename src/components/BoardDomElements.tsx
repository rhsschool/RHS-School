import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Plus,
  RotateCcw,
  GripVertical,
  ExternalLink,
  Copy,
  SplitSquareHorizontal,
  Lock,
  Unlock,
  Clock,
  Eye,
  EyeOff,
  Dices,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Download,
  FileText,
  Music,
  Type as TypeIcon,
  Settings2,
  ArrowUpToLine,
  ArrowDownToLine,
  RotateCw,
} from 'lucide-react';
import {
  AudioElement,
  BoardElement,
  CameraState,
  DocumentElement,
  ManipulativeElement,
  MathWidgetElement,
  StickyNoteElement,
  ToolType,
  WebEmbedElement,
} from '../types/whiteboard';
import { formatNum, NumeralMode } from '../utils/numerals';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { isInteractiveTarget } from '../hooks/useFloatingDrag';
import { InteractiveAbacusCard } from './InteractiveAbacusCard';
import { MathWidgetBoardCard } from './MathWidgetBoardCard';

interface BoardDomElementsProps {
  elements: BoardElement[];
  camera: CameraState;
  selectedIds: string[];
  numeralMode: NumeralMode;
  language: Language;
  isInteractiveMode: boolean;
  activeTool?: ToolType;
  drawingLocked?: boolean;
  onUpdateElement: (id: string, patch: Partial<BoardElement>, pushHistory?: boolean) => void;
  onCommitAllElements?: (next: BoardElement[]) => void;
  onDeleteElement: (id: string) => void;
  onSelectElement: (id: string) => void;
  onInsertTextToBoard?: (text: string) => void;
  onInsertImageToBoard?: (dataUrl: string, width: number, height: number, label: string) => void;
}

type DomBoardElement =
  | StickyNoteElement
  | ManipulativeElement
  | WebEmbedElement
  | AudioElement
  | DocumentElement
  | MathWidgetElement;

function formatMediaTime(secs: number, numeralMode: NumeralMode): string {
  if (!Number.isFinite(secs) || secs < 0) return formatNum('0:00', numeralMode);
  const whole = Math.floor(secs);
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  const raw = `${mins}:${String(rem).padStart(2, '0')}`;
  return formatNum(raw, numeralMode);
}

function formatReadableBytes(bytes: number | undefined, language: Language, numeralMode: NumeralMode): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) {
    return `${formatNum(bytes, numeralMode)} ${language === 'ar' ? 'بايت' : 'B'}`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${formatNum(Math.round(kb), numeralMode)} ${language === 'ar' ? 'ك.ب' : 'KB'}`;
  }
  const mb = (kb / 1024).toFixed(1);
  return `${formatNum(mb, numeralMode)} ${language === 'ar' ? 'م.ب' : 'MB'}`;
}

function triggerBlobDownload(src: string, filename: string) {
  try {
    if (src.startsWith('data:')) {
      const [meta, payload] = src.split(',');
      const mimeMatch = /data:([^;]+)/.exec(meta || '');
      const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
      const bin = atob(payload || '');
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const blobUrl = URL.createObjectURL(new Blob([arr], { type: mime }));
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      return;
    }
    const a = document.createElement('a');
    a.href = src;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    // ignore download error
  }
}

interface AudioBoardCardProps {
  el: AudioElement;
  isSelected: boolean;
  itemPointerClass: string;
  activeTool: ToolType;
  drawingLocked: boolean;
  language: Language;
  numeralMode: NumeralMode;
  onStartDrag: (e: React.PointerEvent, el: DomBoardElement) => void;
  onStartResize: (e: React.PointerEvent, el: DomBoardElement, minW: number, minH: number, heightLocked?: boolean) => void;
  onUpdateElement: (id: string, patch: Partial<BoardElement>, pushHistory?: boolean) => void;
  onDuplicate: (el: DomBoardElement) => void;
  onDeleteElement: (id: string) => void;
}

const AudioBoardCard: React.FC<AudioBoardCardProps> = ({
  el,
  isSelected,
  itemPointerClass,
  activeTool,
  drawingLocked,
  language,
  numeralMode,
  onStartDrag,
  onStartResize,
  onUpdateElement,
  onDuplicate,
  onDeleteElement,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
  }, [muted]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || loadError) return;
    if (audio.paused) {
      audio.play().catch(() => {
        setLoadError(true);
      });
    } else {
      audio.pause();
    }
  };

  const skipSeconds = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const target = Math.max(0, Math.min(duration || audio.duration || 0, audio.currentTime + delta));
    audio.currentTime = target;
    setCurrentTime(target);
  };

  const cycleRate = () => {
    soundEngine.playClick();
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : prev === 1.5 ? 0.75 : 1));
  };

  const extLabel = (el.title.split('.').pop() || 'AUDIO').toUpperCase().slice(0, 5);
  const sizeLabel = formatReadableBytes(el.fileSize, language, numeralMode);
  const pct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div
      onPointerDown={(e) => {
        if (activeTool === 'objectEraser' && !drawingLocked) {
          if (el.locked) return;
          e.stopPropagation();
          soundEngine.playClick();
          onDeleteElement(el.id);
          return;
        }
        if (!isInteractiveTarget(e.target)) {
          onStartDrag(e, el);
        } else {
          e.stopPropagation();
        }
      }}
      style={{
        left: el.x,
        top: el.y,
        width: el.width,
        height: el.height,
        transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
      }}
      className={`${itemPointerClass} absolute flex flex-col justify-between rounded-2xl overflow-hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-xl border transition-shadow select-none ${
        activeTool === 'objectEraser' && !drawingLocked ? 'cursor-pointer hover:ring-2 hover:ring-rose-500' : ''
      } ${isSelected ? 'ring-2 ring-sky-500 border-sky-400' : 'border-indigo-200/80 dark:border-indigo-800/70'}`}
    >
      <audio
        ref={audioRef}
        src={el.src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d)) setDuration(d);
          setLoadError(false);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => setLoadError(true)}
      />

      {/* Top Drag & Actions Header */}
      <div
        onPointerDown={(e) => onStartDrag(e, el)}
        className="flex items-center justify-between gap-2 px-3 py-2 bg-gradient-to-r from-indigo-50/90 to-sky-50/90 dark:from-indigo-950/60 dark:to-sky-950/50 border-b border-indigo-100 dark:border-indigo-900/60 cursor-grab active:cursor-grabbing touch-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 shrink-0 text-indigo-400" />
          <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Music className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate" dir="auto">
              {el.title}
            </div>
            <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-300 font-mono-num truncate">
              {extLabel}{sizeLabel ? ` · ${sizeLabel}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => triggerBlobDownload(el.src, el.title)}
            className="p-1 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-slate-600 dark:text-slate-300 cursor-pointer"
            title={language === 'ar' ? 'تنزيل المقطع الصوتي' : 'Download Audio'}
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement(el.id, { locked: !el.locked })}
            className={`p-1 rounded-lg cursor-pointer ${
              el.locked
                ? 'bg-amber-200/80 text-amber-950 dark:bg-amber-900/60 dark:text-amber-200'
                : 'hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-slate-600 dark:text-slate-300'
            }`}
            title={language === 'ar' ? (el.locked ? 'إلغاء القفل' : 'قفل') : (el.locked ? 'Unlock' : 'Lock')}
          >
            {el.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(el)}
            className="p-1 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-slate-600 dark:text-slate-300 cursor-pointer"
            title={language === 'ar' ? 'تكرار' : 'Duplicate'}
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          {!el.locked && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteElement(el.id);
              }}
              className="p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 cursor-pointer"
              aria-label="Delete"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Player Controls */}
      <div className="flex-1 flex flex-col justify-center gap-2.5 px-3.5 py-2.5" onPointerDown={(e) => e.stopPropagation()}>
        {loadError ? (
          <div className="text-xs font-bold text-rose-600 dark:text-rose-400 text-center py-2">
            {language === 'ar'
              ? 'تعذر تشغيل هذا الملف الصوتي في المتصفح (أو انتهت صلاحيته المؤقتة).'
              : 'Unable to play this audio file in browser.'}
          </div>
        ) : (
          <>
            {/* Scrub bar & time */}
            <div className="space-y-1">
              <div className="relative flex items-center">
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 100}
                  step={0.1}
                  value={duration > 0 ? currentTime : 0}
                  onChange={(e) => {
                    const nextT = Number(e.target.value);
                    if (audioRef.current) {
                      audioRef.current.currentTime = nextT;
                    }
                    setCurrentTime(nextT);
                  }}
                  aria-label={language === 'ar' ? 'شريط التقديم الصوتي' : 'Audio seek'}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-indigo-600 bg-slate-200 dark:bg-slate-700"
                  style={{
                    background: `linear-gradient(to right, #4F46E5 ${pct}%, rgba(148,163,184,0.35) ${pct}%)`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold font-mono-num tabular-nums text-slate-500 dark:text-slate-400">
                <span>{formatMediaTime(currentTime, numeralMode)}</span>
                <span>{duration > 0 ? formatMediaTime(duration, numeralMode) : formatNum('0:00', numeralMode)}</span>
              </div>
            </div>

            {/* Playback Action Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-500/25 transition-transform active:scale-95 cursor-pointer shrink-0"
                  title={isPlaying ? (language === 'ar' ? 'إيقاف مؤقت' : 'Pause') : (language === 'ar' ? 'تشغيل' : 'Play')}
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ms-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => skipSeconds(-5)}
                  className="px-2 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 text-[11px] font-extrabold font-mono-num text-slate-700 dark:text-slate-200 cursor-pointer"
                  title={language === 'ar' ? 'رجوع ٥ ثوانٍ' : 'Back 5s'}
                >
                  -{formatNum(5, numeralMode)}{language === 'ar' ? 'ث' : 's'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (audioRef.current) {
                      audioRef.current.currentTime = 0;
                    }
                    setCurrentTime(0);
                  }}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 text-slate-600 dark:text-slate-300 cursor-pointer"
                  title={language === 'ar' ? 'من البداية' : 'Restart'}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={cycleRate}
                  className="px-2 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 text-[11px] font-extrabold font-mono-num cursor-pointer"
                  title={language === 'ar' ? 'سرعة التشغيل' : 'Playback Speed'}
                >
                  {formatNum(playbackRate, numeralMode)}×
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className={`p-1.5 rounded-xl cursor-pointer ${
                    muted
                      ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200'
                  }`}
                  title={muted ? (language === 'ar' ? 'إلغاء الكتم' : 'Unmute') : (language === 'ar' ? 'كتم الصوت' : 'Mute')}
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom-Right Resize Handle */}
      <div
        onPointerDown={(e) => onStartResize(e, el, 280, 148)}
        className="absolute bottom-0.5 right-0.5 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-0.5 opacity-55 hover:opacity-100 touch-none"
        title={language === 'ar' ? 'تغيير حجم مشغل الصوت' : 'Resize Audio Player'}
      >
        <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-indigo-600 dark:border-indigo-400 rounded-br-sm" />
      </div>
    </div>
  );
};

interface DocumentBoardCardProps {
  el: DocumentElement;
  isSelected: boolean;
  itemPointerClass: string;
  activeTool: ToolType;
  drawingLocked: boolean;
  language: Language;
  numeralMode: NumeralMode;
  onStartDrag: (e: React.PointerEvent, el: DomBoardElement) => void;
  onStartResize: (e: React.PointerEvent, el: DomBoardElement, minW: number, minH: number, heightLocked?: boolean) => void;
  onUpdateElement: (id: string, patch: Partial<BoardElement>, pushHistory?: boolean) => void;
  onDuplicate: (el: DomBoardElement) => void;
  onDeleteElement: (id: string) => void;
  onInsertTextToBoard?: (text: string) => void;
}

const DocumentBoardCard: React.FC<DocumentBoardCardProps> = ({
  el,
  isSelected,
  itemPointerClass,
  activeTool,
  drawingLocked,
  language,
  numeralMode,
  onStartDrag,
  onStartResize,
  onUpdateElement,
  onDuplicate,
  onDeleteElement,
  onInsertTextToBoard,
}) => {
  const extUpper = (el.ext || 'DOC').toUpperCase();
  const sizeLabel = formatReadableBytes(el.fileSize, language, numeralMode);
  const isWord = extUpper === 'DOC' || extUpper === 'DOCX' || extUpper === 'RTF';
  const isSlides = extUpper === 'PPT' || extUpper === 'PPTX';
  const isSheet = extUpper === 'XLS' || extUpper === 'XLSX' || extUpper === 'CSV';
  const badgeClasses = isWord
    ? 'bg-sky-600 text-white'
    : isSlides
    ? 'bg-amber-600 text-white'
    : isSheet
    ? 'bg-emerald-600 text-white'
    : 'bg-slate-700 text-white';

  return (
    <div
      onPointerDown={(e) => {
        if (activeTool === 'objectEraser' && !drawingLocked) {
          if (el.locked) return;
          e.stopPropagation();
          soundEngine.playClick();
          onDeleteElement(el.id);
          return;
        }
        if (!isInteractiveTarget(e.target)) {
          onStartDrag(e, el);
        } else {
          e.stopPropagation();
        }
      }}
      style={{
        left: el.x,
        top: el.y,
        width: el.width,
        height: el.height,
        transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
      }}
      className={`${itemPointerClass} absolute flex flex-col rounded-2xl overflow-hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-xl border transition-shadow ${
        activeTool === 'objectEraser' && !drawingLocked ? 'cursor-pointer hover:ring-2 hover:ring-rose-500' : ''
      } ${isSelected ? 'ring-2 ring-sky-500 border-sky-400' : 'border-slate-200 dark:border-slate-700'}`}
    >
      {/* Header */}
      <div
        onPointerDown={(e) => onStartDrag(e, el)}
        className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing touch-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 shrink-0 text-slate-400" />
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tracking-wide shrink-0 ${badgeClasses}`}>
            {extUpper}
          </span>
          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate" dir="auto">
            {el.title}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onUpdateElement(el.id, { locked: !el.locked })}
            className={`p-1 rounded-lg cursor-pointer ${
              el.locked
                ? 'bg-amber-200/80 text-amber-950 dark:bg-amber-900/60 dark:text-amber-200'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title={language === 'ar' ? (el.locked ? 'إلغاء القفل' : 'قفل') : (el.locked ? 'Unlock' : 'Lock')}
          >
            {el.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(el)}
            className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
            title={language === 'ar' ? 'تكرار' : 'Duplicate'}
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          {!el.locked && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteElement(el.id);
              }}
              className="p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 cursor-pointer"
              aria-label="Delete"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Content / Preview */}
      <div className="flex-1 flex flex-col min-h-0 p-3 gap-2" onPointerDown={(e) => e.stopPropagation()}>
        {el.previewText ? (
          <div
            dir="auto"
            className="flex-1 min-h-0 overflow-y-auto rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-2.5 text-xs leading-relaxed font-medium text-slate-800 dark:text-slate-200 whitespace-pre-wrap select-text"
          >
            {el.previewText}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-1.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-dashed border-slate-300 dark:border-slate-700 p-3">
            <FileText className="w-7 h-7 text-sky-500" />
            <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 line-clamp-2" dir="auto">
              {el.title}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {extUpper}{sizeLabel ? ` · ${sizeLabel}` : ''}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-1.5 shrink-0">
          {el.previewText && onInsertTextToBoard ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playCheck();
                onInsertTextToBoard(el.previewText!.slice(0, 900));
              }}
              className="flex-1 px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <TypeIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'ar' ? 'إدراج النص للسبورة' : 'Insert Text to Board'}</span>
            </button>
          ) : (
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate font-mono-num">
              {sizeLabel || extUpper}
            </div>
          )}

          <button
            type="button"
            onClick={() => triggerBlobDownload(el.src, el.title)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            title={language === 'ar' ? 'تنزيل / حفظ الملف' : 'Download File'}
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{language === 'ar' ? 'تنزيل' : 'Download'}</span>
          </button>
        </div>
      </div>

      {/* Bottom-Right Resize Handle */}
      <div
        onPointerDown={(e) => onStartResize(e, el, 250, 170)}
        className="absolute bottom-0.5 right-0.5 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-0.5 opacity-55 hover:opacity-100 touch-none"
        title={language === 'ar' ? 'تغيير حجم المستند' : 'Resize Document Card'}
      >
        <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-sky-600 dark:border-sky-400 rounded-br-sm" />
      </div>
    </div>
  );
};

export const BoardDomElements: React.FC<BoardDomElementsProps> = ({
  elements,
  camera,
  selectedIds,
  numeralMode,
  language,
  activeTool = 'select',
  drawingLocked = false,
  onUpdateElement,
  onCommitAllElements,
  onDeleteElement,
  onSelectElement,
  onInsertTextToBoard,
  onInsertImageToBoard,
}) => {
  const [resizingEmbedId, setResizingEmbedId] = useState<string | null>(null);
  const [openInspectorId, setOpenInspectorId] = useState<string | null>(null);
  const blockInteractive = drawingLocked || activeTool === 'hand';
  const itemPointerClass = blockInteractive ? 'pointer-events-none' : 'pointer-events-auto';

  const domElements = elements.filter(
    (el): el is DomBoardElement =>
      el.type === 'sticky' ||
      el.type === 'manipulative' ||
      el.type === 'embed' ||
      el.type === 'audio' ||
      el.type === 'document' ||
      el.type === 'mathWidget'
  );

  if (domElements.length === 0) return null;

  const commitBatch = (nextEls: BoardElement[]) => {
    if (onCommitAllElements) {
      onCommitAllElements(nextEls);
    } else {
      onUpdateElement('__BATCH__', { __replaceAll: nextEls } as unknown as Partial<BoardElement>, true);
    }
  };

  const startDrag = (e: React.PointerEvent, el: DomBoardElement) => {
    if (drawingLocked || activeTool === 'hand') return;
    if (isInteractiveTarget(e.target)) return;
    if (activeTool === 'objectEraser') {
      if (el.locked) return;
      e.stopPropagation();
      soundEngine.playClick();
      onDeleteElement(el.id);
      return;
    }
    e.stopPropagation();
    onSelectElement(el.id);
    if (el.locked) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = el.x;
    const origY = el.y;
    let lastX = origX;
    let lastY = origY;
    let moved = false;

    const handleMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 3) return;
      if (!moved) {
        moved = true;
        if (el.type === 'embed') setResizingEmbedId(el.id);
      }
      const dx = (ev.clientX - startX) / camera.zoom;
      const dy = (ev.clientY - startY) / camera.zoom;
      let nextX = origX + dx;
      let nextY = origY + dy;

      // Magnetic 14px alignment snap for Base-10 manipulatives to nearby manipulatives
      if (el.type === 'manipulative' && el.kind.startsWith('base10-')) {
        for (const other of domElements) {
          if (other.id === el.id || other.type !== 'manipulative' || !other.kind.startsWith('base10-')) continue;
          const xTargets = [other.x, other.x + other.width + 6, other.x - el.width - 6];
          const yTargets = [other.y, other.y + other.height + 6, other.y - el.height - 6];
          for (const tx of xTargets) {
            if (Math.abs(nextX - tx) < 12) {
              nextX = tx;
              break;
            }
          }
          for (const ty of yTargets) {
            if (Math.abs(nextY - ty) < 12) {
              nextY = ty;
              break;
            }
          }
        }
      }

      lastX = nextX;
      lastY = nextY;
      onUpdateElement(el.id, { x: nextX, y: nextY }, false);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (el.type === 'embed') setResizingEmbedId(null);
      if (moved && Math.hypot(lastX - origX, lastY - origY) > 1) {
        onUpdateElement(el.id, { x: lastX, y: lastY }, true);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const startResize = (
    e: React.PointerEvent,
    el: DomBoardElement,
    minW: number,
    minH: number,
    heightLocked = false
  ) => {
    if (drawingLocked || activeTool === 'hand' || el.locked) return;
    e.stopPropagation();
    onSelectElement(el.id);
    if (el.type === 'embed') setResizingEmbedId(el.id);

    const startX = e.clientX;
    const startY = e.clientY;
    const origW = el.width;
    const origH = el.height;
    let lastW = origW;
    let lastH = origH;

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / camera.zoom;
      const dy = (ev.clientY - startY) / camera.zoom;
      lastW = Math.max(minW, Math.min(1100, Math.round(origW + dx)));
      lastH = heightLocked ? origH : Math.max(minH, Math.min(820, Math.round(origH + dy)));
      onUpdateElement(el.id, { width: lastW, height: lastH }, false);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (el.type === 'embed') setResizingEmbedId(null);
      if (lastW !== origW || lastH !== origH) {
        onUpdateElement(el.id, { width: lastW, height: lastH }, true);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const startRotate = (e: React.PointerEvent, el: DomBoardElement) => {
    if (drawingLocked || activeTool === 'hand' || el.locked) return;
    e.stopPropagation();
    onSelectElement(el.id);

    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const cxScreen = cx * camera.zoom + camera.panX;
    const cyScreen = cy * camera.zoom + camera.panY;
    let lastDeg = el.rotation ?? 0;

    const parentRect = (e.currentTarget as HTMLElement)?.closest('.board-dom-overlay')?.getBoundingClientRect();
    const offsetLeft = parentRect?.left ?? 0;
    const offsetTop = parentRect?.top ?? 0;

    const handleMove = (ev: PointerEvent) => {
      const px = ev.clientX - offsetLeft;
      const py = ev.clientY - offsetTop;
      let deg = Math.round(((Math.atan2(py - cyScreen, px - cxScreen) * 180) / Math.PI) + 90);
      if (deg > 180) deg -= 360;
      if (deg < -180) deg += 360;
      if (ev.shiftKey) {
        deg = Math.round(deg / 15) * 15;
      } else if (Math.abs(deg) <= 3) {
        deg = 0;
      }
      lastDeg = deg;
      onUpdateElement(el.id, { rotation: deg }, false);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      onUpdateElement(el.id, { rotation: lastDeg }, true);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const bringElementToFront = (id: string) => {
    const idx = elements.findIndex((x) => x.id === id);
    if (idx === -1 || idx === elements.length - 1) return;
    const next = [...elements];
    const [item] = next.splice(idx, 1);
    next.push(item);
    commitBatch(next);
  };

  const sendElementToBack = (id: string) => {
    const idx = elements.findIndex((x) => x.id === id);
    if (idx <= 0) return;
    const next = [...elements];
    const [item] = next.splice(idx, 1);
    next.unshift(item);
    commitBatch(next);
  };

  const duplicateDomElement = (el: DomBoardElement) => {
    soundEngine.playClick();
    const copy = JSON.parse(JSON.stringify(el)) as BoardElement & { x: number; y: number };
    copy.id = `dup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    copy.x += 34;
    copy.y += 22;
    commitBatch([...elements, copy]);
  };

  const breakApartManipulative = (el: ManipulativeElement) => {
    soundEngine.playCheck();
    const ts = Date.now();
    const replacements: ManipulativeElement[] = [];

    if (el.kind === 'base10-thousand') {
      // Break 1000 cube into 10 hundred flats (2 rows of 5)
      for (let i = 0; i < 10; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        replacements.push({
          id: `m-${ts}-flat-${i}`,
          type: 'manipulative',
          kind: 'base10-flat',
          x: el.x + col * 158,
          y: el.y + row * 158,
          width: 150,
          height: 150,
          opacity: 1,
        });
      }
    } else if (el.kind === 'base10-flat') {
      // Break 100 flat into 10 ten-rods
      for (let i = 0; i < 10; i++) {
        replacements.push({
          id: `m-${ts}-rod-${i}`,
          type: 'manipulative',
          kind: 'base10-rod',
          x: el.x + i * 32,
          y: el.y,
          width: 28,
          height: 150,
          opacity: 1,
        });
      }
    } else if (el.kind === 'base10-rod') {
      // Break 10 rod into 10 unit cubes (2 rows of 5)
      for (let i = 0; i < 10; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        replacements.push({
          id: `m-${ts}-unit-${i}`,
          type: 'manipulative',
          kind: 'base10-unit',
          x: el.x + col * 34,
          y: el.y + row * 34,
          width: 28,
          height: 28,
          opacity: 1,
        });
      }
    }

    if (replacements.length > 0) {
      const next = elements.flatMap((item) => (item.id === el.id ? replacements : [item]));
      commitBatch(next);
    }
  };

  const startClockHandDrag = (
    e: React.PointerEvent,
    el: ManipulativeElement,
    hand: 'hour' | 'minute'
  ) => {
    if (drawingLocked || activeTool === 'hand') return;
    if (activeTool === 'objectEraser') {
      if (el.locked) return;
      e.stopPropagation();
      soundEngine.playClick();
      onDeleteElement(el.id);
      return;
    }
    e.stopPropagation();
    e.preventDefault();
    onSelectElement(el.id);

    const svgEl = (e.currentTarget as Element).closest('svg');
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const origHour = el.clockHour ?? 10;
    const origMin = el.clockMinute ?? 15;
    let curHour = origHour;
    let curMin = origMin;

    const updateFromClient = (clientX: number, clientY: number, commit: boolean) => {
      const rad = Math.atan2(clientY - cy, clientX - cx);
      let degFromTop = (rad * 180) / Math.PI + 90;
      degFromTop = ((degFromTop % 360) + 360) % 360;

      if (hand === 'minute') {
        const nextMin = Math.round(degFromTop / 6) % 60;
        if (curMin >= 45 && nextMin <= 15) {
          curHour = curHour === 12 ? 1 : curHour + 1;
        } else if (curMin <= 15 && nextMin >= 45) {
          curHour = curHour === 1 ? 12 : curHour - 1;
        }
        if (nextMin !== curMin || commit) {
          if (nextMin !== curMin) soundEngine.playClick();
          curMin = nextMin;
          onUpdateElement(el.id, { clockHour: curHour, clockMinute: curMin }, commit);
        }
      } else {
        let nextHour = Math.round(degFromTop / 30) % 12;
        if (nextHour === 0) nextHour = 12;
        if (nextHour !== curHour || commit) {
          if (nextHour !== curHour) soundEngine.playClick();
          curHour = nextHour;
          onUpdateElement(el.id, { clockHour: curHour }, commit);
        }
      }
    };

    // Jump right away when clicking/tapping dial track or grabbing hand
    updateFromClient(e.clientX, e.clientY, false);

    const handleMove = (ev: PointerEvent) => {
      updateFromClient(ev.clientX, ev.clientY, false);
    };

    const handleUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      const changed = curHour !== origHour || curMin !== origMin;
      if (changed) {
        updateFromClient(ev.clientX, ev.clientY, true);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  return (
    <div
      className="board-dom-overlay pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 15 }}
    >
      <div
        className="origin-top-left"
        style={{
          transform: `translate(${camera.panX}px, ${camera.panY}px) scale(${camera.zoom})`,
        }}
      >
        {domElements.map((el) => {
          const isSelected = selectedIds.includes(el.id);

          if (el.type === 'sticky') {
            const noteFontSize = el.fontSize ?? 14;
            return (
              <div
                key={el.id}
                onPointerDown={(e) => {
                  if (activeTool === 'objectEraser' && !drawingLocked) {
                    e.stopPropagation();
                    soundEngine.playClick();
                    onDeleteElement(el.id);
                    return;
                  }
                  if (!isInteractiveTarget(e.target)) {
                    startDrag(e, el);
                  } else {
                    e.stopPropagation();
                  }
                }}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  height: el.height,
                  backgroundColor: el.bgColor,
                  color: el.textColor,
                  transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                }}
                className={`${itemPointerClass} absolute flex flex-col rounded-xl shadow-lg border transition-shadow ${
                  activeTool === 'objectEraser' && !drawingLocked ? 'cursor-pointer hover:ring-2 hover:ring-rose-500' : ''
                } ${isSelected ? 'ring-2 ring-sky-500 border-sky-400' : 'border-black/10'}`}
              >
                <div
                  onPointerDown={(e) => startDrag(e, el)}
                  className="flex items-center justify-between px-2 py-1.5 cursor-grab active:cursor-grabbing border-b border-black/10 select-none touch-none gap-1"
                >
                  <div className="flex items-center gap-1">
                    <GripVertical className="w-3.5 h-3.5 opacity-50" />
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { fontSize: Math.max(11, noteFontSize - 2) })}
                      className="px-1 rounded hover:bg-black/10 text-[10px] font-extrabold"
                      title={language === 'ar' ? 'تصغير الخط' : 'Smaller text'}
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { fontSize: Math.min(32, noteFontSize + 2) })}
                      className="px-1 rounded hover:bg-black/10 text-[10px] font-extrabold"
                      title={language === 'ar' ? 'تكبير الخط' : 'Larger text'}
                    >
                      A+
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    {['#FEF08A', '#BBF7D0', '#BAE6FD', '#FBCFE8', '#FED7AA'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => onUpdateElement(el.id, { bgColor: c })}
                        style={{ backgroundColor: c }}
                        className="w-3 h-3 rounded-full border border-black/20"
                        title={c}
                      />
                    ))}
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { locked: !el.locked })}
                      className={`p-0.5 rounded ${el.locked ? 'bg-amber-300/80 text-amber-950' : 'hover:bg-black/10'}`}
                      title={language === 'ar' ? (el.locked ? 'إلغاء القفل' : 'قفل العنصر') : (el.locked ? 'Unlock' : 'Lock')}
                    >
                      {el.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => duplicateDomElement(el)}
                      className="p-0.5 rounded hover:bg-black/10"
                      title={language === 'ar' ? 'تكرار' : 'Duplicate'}
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    {!el.locked && (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteElement(el.id);
                        }}
                        className={`${!drawingLocked ? 'pointer-events-auto' : ''} p-1 rounded hover:bg-black/10 cursor-pointer`}
                        aria-label="Delete"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  value={el.text}
                  onChange={(e) => onUpdateElement(el.id, { text: e.target.value }, false)}
                  onBlur={() => onUpdateElement(el.id, { text: el.text }, true)}
                  placeholder={language === 'ar' ? 'اكتب ملاحظتك هنا...' : 'Write your note...'}
                  dir="auto"
                  style={{ fontSize: `${noteFontSize}px` }}
                  className="flex-1 w-full bg-transparent p-3 resize-none outline-none font-semibold leading-relaxed"
                />
                {/* Bottom-Right Resize Corner */}
                <div
                  onPointerDown={(e) => startResize(e, el, 160, 120)}
                  className="absolute bottom-0.5 right-0.5 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-0.5 opacity-50 hover:opacity-100 touch-none"
                  title={language === 'ar' ? 'تغيير حجم الملاحظة' : 'Resize sticky note'}
                >
                  <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-slate-700/70 rounded-br-sm" />
                </div>
              </div>
            );
          }

          if (el.type === 'embed') {
            return (
              <div
                key={el.id}
                onPointerDown={(e) => {
                  if (activeTool === 'objectEraser' && !drawingLocked) {
                    e.stopPropagation();
                    soundEngine.playClick();
                    onDeleteElement(el.id);
                    return;
                  }
                  e.stopPropagation();
                }}
                style={{ left: el.x, top: el.y, width: el.width, height: el.height }}
                className={`${itemPointerClass} absolute flex flex-col rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-xl border ${
                  isSelected ? 'ring-2 ring-sky-500 border-sky-400' : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                <div
                  onPointerDown={(e) => startDrag(e, el)}
                  className="flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-800 cursor-grab active:cursor-grabbing border-b border-slate-200 dark:border-slate-700 touch-none"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold truncate text-slate-700 dark:text-slate-200">
                    <GripVertical className="w-4 h-4 shrink-0 text-slate-400" />
                    <span className="truncate">{el.title || el.url}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={el.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerDown={(e) => e.stopPropagation()}
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteElement(el.id);
                      }}
                      className={`${!drawingLocked ? 'pointer-events-auto' : ''} p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-500 cursor-pointer`}
                      aria-label="Close"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <iframe
                  src={el.url}
                  title={el.title || 'Embedded content'}
                  className={`flex-1 w-full bg-white ${resizingEmbedId === el.id ? 'pointer-events-none' : ''}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <div
                  onPointerDown={(e) => startResize(e, el, 260, 180)}
                  className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize bg-sky-500/20 hover:bg-sky-500/40 rounded-tl-md flex items-end justify-end p-1 touch-none"
                  title={language === 'ar' ? 'تغيير حجم الإطار' : 'Resize embed frame'}
                >
                  <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-sky-700 dark:border-sky-300" />
                </div>
              </div>
            );
          }

          if (el.type === 'audio') {
            return (
              <AudioBoardCard
                key={el.id}
                el={el}
                isSelected={isSelected}
                itemPointerClass={itemPointerClass}
                activeTool={activeTool}
                drawingLocked={drawingLocked}
                language={language}
                numeralMode={numeralMode}
                onStartDrag={startDrag}
                onStartResize={startResize}
                onUpdateElement={onUpdateElement}
                onDuplicate={duplicateDomElement}
                onDeleteElement={onDeleteElement}
              />
            );
          }

          if (el.type === 'document') {
            return (
              <DocumentBoardCard
                key={el.id}
                el={el}
                isSelected={isSelected}
                itemPointerClass={itemPointerClass}
                activeTool={activeTool}
                drawingLocked={drawingLocked}
                language={language}
                numeralMode={numeralMode}
                onStartDrag={startDrag}
                onStartResize={startResize}
                onUpdateElement={onUpdateElement}
                onDuplicate={duplicateDomElement}
                onDeleteElement={onDeleteElement}
                onInsertTextToBoard={onInsertTextToBoard}
              />
            );
          }

          if (el.type === 'mathWidget') {
            return (
              <MathWidgetBoardCard
                key={el.id}
                el={el}
                isSelected={isSelected}
                itemPointerClass={itemPointerClass}
                activeTool={activeTool}
                drawingLocked={drawingLocked}
                language={language}
                numeralMode={numeralMode}
                onStartDrag={startDrag}
                onStartResize={startResize}
                onStartRotate={startRotate}
                onDuplicate={duplicateDomElement}
                onBringToFront={bringElementToFront}
                onSendToBack={sendElementToBack}
                onUpdateElement={onUpdateElement}
                onDeleteElement={onDeleteElement}
                onInsertImageToBoard={onInsertImageToBoard}
                onInsertTextToBoard={onInsertTextToBoard}
              />
            );
          }

          // Manipulative Elements: Base-10 blocks
          if (
            el.kind === 'base10-unit' ||
            el.kind === 'base10-rod' ||
            el.kind === 'base10-flat' ||
            el.kind === 'base10-thousand'
          ) {
            return (
              <div
                key={el.id}
                onPointerDown={(e) => startDrag(e, el)}
                style={{ left: el.x, top: el.y, width: el.width, height: el.height }}
                className={`${itemPointerClass} absolute group cursor-grab active:cursor-grabbing select-none touch-none ${
                  activeTool === 'objectEraser' && !drawingLocked ? 'cursor-pointer hover:ring-2 hover:ring-rose-500 rounded-md' : ''
                } ${isSelected ? 'ring-2 ring-sky-500 rounded-md' : ''}`}
              >
                {/* Floating action controls on hover/select */}
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className={`${
                    isSelected ? 'opacity-100' : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100'
                  } ${!drawingLocked ? 'pointer-events-auto' : ''} absolute -top-7 left-0 pb-1 flex items-center gap-1 bg-white/95 dark:bg-slate-900/95 px-1 py-0.5 rounded-lg shadow border border-slate-200 dark:border-slate-700 z-20 transition-opacity`}
                >
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => duplicateDomElement(el)}
                    className="px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-900/50 hover:bg-sky-100 text-sky-700 dark:text-sky-300 text-[10px] font-extrabold font-mono-num"
                    title={language === 'ar' ? 'نسخ' : 'Duplicate'}
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onUpdateElement(el.id, { locked: !el.locked }, true)}
                    className={`p-1 rounded ${el.locked ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600'}`}
                    title={language === 'ar' ? 'قفل / فك قفل' : 'Lock / Unlock'}
                  >
                    {el.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => bringElementToFront(el.id)}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600"
                    title={language === 'ar' ? 'إحضار للأمام' : 'Bring Front'}
                  >
                    <ArrowUpToLine className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => sendElementToBack(el.id)}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600"
                    title={language === 'ar' ? 'إرسال للخلف' : 'Send Back'}
                  >
                    <ArrowDownToLine className="w-3 h-3" />
                  </button>
                  {(el.kind === 'base10-thousand' || el.kind === 'base10-flat' || el.kind === 'base10-rod') && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => breakApartManipulative(el)}
                      className="px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-900/50 hover:bg-amber-100 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold flex items-center gap-0.5 whitespace-nowrap"
                      title={language === 'ar' ? 'فك إلى ١٠ وحدات أصغر' : 'Break into 10'}
                    >
                      <SplitSquareHorizontal className="w-3 h-3" />
                      <span>{language === 'ar' ? 'فك ÷١٠' : '÷10'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteElement(el.id);
                    }}
                    className="p-1 rounded bg-rose-500 text-white hover:bg-rose-600 cursor-pointer"
                    title={language === 'ar' ? 'حذف' : 'Delete'}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                {el.kind === 'base10-unit' && (
                  <div
                    className="w-full h-full rounded border border-amber-700 shadow-[inset_1px_1px_0_rgba(255,255,255,0.65),0_2px_4px_rgba(0,0,0,0.22)] flex items-center justify-center text-[10px] font-black text-amber-950 font-mono-num"
                    style={{ background: 'linear-gradient(145deg, #FDE047, #F59E0B 65%, #D97706)' }}
                  >
                    {formatNum(1, numeralMode)}
                  </div>
                )}
                {el.kind === 'base10-rod' && (
                  <div
                    className="w-full h-full rounded border border-sky-800 shadow-[inset_1px_1px_0_rgba(255,255,255,0.55),0_3px_6px_rgba(0,0,0,0.22)] grid grid-rows-10 overflow-hidden"
                    style={{ background: 'linear-gradient(90deg, #7DD3FC, #0EA5E9 55%, #0369A1)' }}
                  >
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <div key={idx} className="border-b border-sky-900/40 last:border-b-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]" />
                    ))}
                  </div>
                )}
                {el.kind === 'base10-flat' && (
                  <div
                    className="w-full h-full rounded border border-emerald-800 shadow-[inset_1px_1px_0_rgba(255,255,255,0.5),0_4px_10px_rgba(0,0,0,0.2)] grid grid-cols-10 grid-rows-10 overflow-hidden"
                    style={{ background: 'linear-gradient(145deg, #6EE7B7, #10B981 58%, #047857)' }}
                  >
                    {Array.from({ length: 100 }).map((_, idx) => (
                      <div key={idx} className="border-r border-b border-emerald-950/30" />
                    ))}
                  </div>
                )}
                {el.kind === 'base10-thousand' && (
                  <div
                    className="relative w-full h-full rounded-lg border-2 border-violet-900 shadow-[inset_2px_2px_0_rgba(255,255,255,0.4),0_6px_14px_rgba(76,29,149,0.35)] flex flex-col items-center justify-center overflow-hidden"
                    style={{ background: 'linear-gradient(145deg, #C4B5FD, #7C3AED 55%, #4C1D95)' }}
                  >
                    <div className="absolute inset-0 grid grid-cols-10 grid-rows-10 opacity-35">
                      {Array.from({ length: 100 }).map((_, idx) => (
                        <div key={idx} className="border-r border-b border-violet-950/50" />
                      ))}
                    </div>
                    <span className="relative z-10 px-2.5 py-0.5 rounded-md bg-white/95 text-violet-950 font-black font-mono-num text-sm shadow">
                      {formatNum(1000, numeralMode)}
                    </span>
                  </div>
                )}
              </div>
            );
          }

          if (el.kind === 'ten-frame') {
            const cells = el.cells || Array(10).fill(0);
            const redCount = cells.filter((c) => c === 1).length;
            const blueCount = cells.filter((c) => c === 2).length;
            return (
              <div
                key={el.id}
                onPointerDown={(e) => {
                  if (activeTool === 'objectEraser' && !drawingLocked) {
                    e.stopPropagation();
                    soundEngine.playClick();
                    onDeleteElement(el.id);
                    return;
                  }
                  if (!isInteractiveTarget(e.target)) {
                    startDrag(e, el);
                  } else {
                    e.stopPropagation();
                  }
                }}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  opacity: el.opacity ?? 1,
                  transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                  borderColor: el.locked ? '#F59E0B' : el.accentColor || undefined,
                }}
                className={`${itemPointerClass} absolute bg-white dark:bg-slate-900 rounded-xl border-2 border-amber-800/40 dark:border-slate-700 shadow-lg p-2.5 select-none cursor-grab active:cursor-grabbing touch-none`}
              >
                <div
                  onPointerDown={(e) => startDrag(e, el)}
                  className="flex items-center justify-between mb-2 cursor-grab active:cursor-grabbing text-xs font-semibold text-slate-600 dark:text-slate-300 touch-none"
                >
                  <span className="flex items-center gap-1.5 font-mono-num">
                    {!el.locked && <GripVertical className="w-3.5 h-3.5 text-slate-400" />}
                    {el.hideNumbers
                      ? language === 'ar'
                        ? 'إطار العشرة (مخفي)'
                        : 'Ten-Frame (Hidden)'
                      : `${formatNum(redCount, el.numeralMode ?? numeralMode)} + ${formatNum(blueCount, el.numeralMode ?? numeralMode)} = ${formatNum(redCount + blueCount, el.numeralMode ?? numeralMode)}`}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { hideNumbers: !el.hideNumbers }, true)}
                      className={`p-1 rounded ${el.hideNumbers ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                      title={language === 'ar' ? 'إخفاء / إظهار الناتج' : 'Hide / Show Count'}
                    >
                      {el.hideNumbers ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { locked: !el.locked }, true)}
                      className={`p-1 rounded ${el.locked ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                      title={language === 'ar' ? 'قفل / فك قفل' : 'Lock / Unlock'}
                    >
                      {el.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => duplicateDomElement(el)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title={language === 'ar' ? 'تكرار الإطار' : 'Duplicate'}
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { cells: Array(10).fill(0) })}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title={language === 'ar' ? 'تصفير' : 'Reset'}
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteElement(el.id);
                      }}
                      className={`${!drawingLocked ? 'pointer-events-auto' : ''} p-1 rounded hover:bg-rose-100 text-rose-500 cursor-pointer`}
                      aria-label="Close"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div
                  className="grid grid-cols-5 gap-1.5 p-2 rounded-xl border-2 border-[#451A03] shadow-inner"
                  style={{ background: 'linear-gradient(180deg, #92400E, #451A03)' }}
                >
                  {cells.map((val, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        const next = [...cells];
                        next[idx] = ((val + 1) % 3) as 0 | 1 | 2;
                        onUpdateElement(el.id, { cells: next });
                      }}
                      className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-slate-900 border border-amber-900/50 shadow-inner flex items-center justify-center transition-transform active:scale-90"
                    >
                      {val === 1 && (
                        <span
                          className="w-6 h-6 rounded-full shadow-md border border-rose-900"
                          style={{ background: 'radial-gradient(circle at 32% 28%, #FDA4AF, #E11D48 58%, #881337)' }}
                        />
                      )}
                      {val === 2 && (
                        <span
                          className="w-6 h-6 rounded-full shadow-md border border-sky-900"
                          style={{ background: 'radial-gradient(circle at 32% 28%, #BAE6FD, #0284C7 58%, #0C4A6E)' }}
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          }

          if (el.kind === 'number-line') {
            const step = el.step ?? 1;
            const min = el.min ?? 0;
            const max = el.max ?? 20;
            const jumps = el.jumps ?? [];
            const selectedStart = el.selectedStart ?? null;
            const lineNumMode = el.numeralMode ?? numeralMode;
            const ticks: number[] = [];
            for (let v = min; v <= max + 0.0001 && ticks.length < 25; v += step) {
              ticks.push(Math.round(v * 100) / 100);
            }
            const effectiveMax = ticks[ticks.length - 1] ?? max;
            const innerW = el.width - 48;
            const getTickX = (val: number) => 24 + ((val - min) / Math.max(0.5, effectiveMax - min)) * innerW;
            const totalJumpSum = Math.round(jumps.reduce((acc, j) => acc + (j.to - j.from), 0) * 100) / 100;

            const cycleStep = () => {
              const steps = [0.5, 1, 2, 5, 10];
              const idx = steps.indexOf(step);
              const nextStep = steps[(idx + 1) % steps.length];
              const spanCount = nextStep === 0.5 ? 12 : 20;
              onUpdateElement(el.id, {
                step: nextStep,
                max: Math.round((min + spanCount * nextStep) * 100) / 100,
                jumps: [],
                selectedStart: null,
              });
            };

            const toggleNegativePreset = () => {
              soundEngine.playClick();
              if (min < 0) {
                onUpdateElement(el.id, { min: 0, max: 20, step: 1, jumps: [], selectedStart: null });
              } else {
                onUpdateElement(el.id, { min: -10, max: 10, step: 1, jumps: [], selectedStart: null });
              }
            };

            return (
              <div
                key={el.id}
                onPointerDown={(e) => {
                  if (activeTool === 'objectEraser' && !drawingLocked) {
                    e.stopPropagation();
                    soundEngine.playClick();
                    onDeleteElement(el.id);
                    return;
                  }
                  if (!isInteractiveTarget(e.target)) {
                    startDrag(e, el);
                  } else {
                    e.stopPropagation();
                  }
                }}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  opacity: el.opacity ?? 1,
                  transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                  borderColor: el.locked ? '#F59E0B' : el.accentColor || undefined,
                }}
                className={`${itemPointerClass} absolute bg-gradient-to-b from-amber-50/95 to-white/95 dark:from-slate-900/95 dark:to-slate-950/95 backdrop-blur rounded-xl border-2 border-indigo-400/70 dark:border-slate-700 shadow-xl p-3 select-none cursor-grab active:cursor-grabbing touch-none`}
                dir="ltr"
              >
                <div
                  onPointerDown={(e) => startDrag(e, el)}
                  className="flex flex-wrap items-center justify-between gap-2 mb-1 cursor-grab active:cursor-grabbing text-xs text-slate-600 dark:text-slate-300 touch-none"
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    <GripVertical className="w-3.5 h-3.5 text-slate-400" />
                    <span>{language === 'ar' ? 'خط الأعداد' : 'Number Line'}</span>
                    {jumps.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 font-mono-num text-[11px] font-extrabold">
                        Σ {totalJumpSum >= 0 ? '+' : ''}
                        {formatNum(totalJumpSum, lineNumMode)}
                      </span>
                    )}
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    {/* Arabic vs English numerals toggle directly on Number Line */}
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateElement(el.id, { numeralMode: lineNumMode === 'eastern' ? 'western' : 'eastern' });
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold font-mono-num border ${
                        lineNumMode === 'eastern'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-sky-600 text-white border-sky-700'
                      }`}
                      title={language === 'ar' ? 'تبديل أرقام عربي / إنجليزي' : 'Switch Arabic / English numerals'}
                    >
                      {lineNumMode === 'eastern' ? '٠١٢٣' : '123'}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={toggleNegativePreset}
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold font-mono-num ${
                        min < 0
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                      title={language === 'ar' ? 'تبديل الأعداد السالبة (-١٠ إلى ١٠)' : 'Toggle negative range (-10 to 10)'}
                    >
                      {min < 0 ? `${formatNum(0, lineNumMode)}..${formatNum(20, lineNumMode)}` : `${formatNum(-10, lineNumMode)}..${formatNum(10, lineNumMode)}`}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={cycleStep}
                      className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-[10px] font-extrabold font-mono-num"
                      title={language === 'ar' ? 'تغيير مقدار القفزة (٠.٥ / ١ / ٢ / ٥ / ١٠)' : 'Change step interval'}
                    >
                      {language === 'ar' ? 'الخطوة' : 'Step'}: {formatNum(step, lineNumMode)}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        onUpdateElement(el.id, {
                          min: Math.round((min - 5 * step) * 100) / 100,
                          max: Math.round((effectiveMax - 5 * step) * 100) / 100,
                        })
                      }
                      className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-mono-num"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        onUpdateElement(el.id, {
                          min: Math.round((min + 5 * step) * 100) / 100,
                          max: Math.round((effectiveMax + 5 * step) * 100) / 100,
                        })
                      }
                      className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-mono-num"
                    >
                      ▶
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { hideNumbers: !el.hideNumbers }, true)}
                      className={`p-1 rounded ${el.hideNumbers ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                      title={language === 'ar' ? 'إخفاء / إظهار الأعداد' : 'Hide / Show Numbers'}
                    >
                      {el.hideNumbers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => setOpenInspectorId((cur) => (cur === el.id ? null : el.id))}
                      className={`p-1 rounded ${openInspectorId === el.id ? 'bg-indigo-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                      title={language === 'ar' ? 'إعدادات خط الأعداد' : 'Number Line Settings'}
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { locked: !el.locked }, true)}
                      className={`p-1 rounded ${el.locked ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                      title={language === 'ar' ? 'قفل / فك قفل' : 'Lock / Unlock'}
                    >
                      {el.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { jumps: [], selectedStart: null })}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title={language === 'ar' ? 'مسح القفزات' : 'Clear jumps'}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteElement(el.id);
                      }}
                      className={`${!drawingLocked ? 'pointer-events-auto' : ''} p-1 rounded hover:bg-rose-100 text-rose-500 cursor-pointer`}
                      aria-label="Close"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {openInspectorId === el.id && (
                  <div
                    dir={language === 'ar' ? 'rtl' : 'ltr'}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="mb-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 text-[10px] font-bold flex flex-wrap items-center gap-2"
                  >
                    <label className="flex items-center gap-1">
                      <span>{language === 'ar' ? 'من' : 'Min'}</span>
                      <input
                        type="number"
                        value={min}
                        onChange={(e) => onUpdateElement(el.id, { min: Number(e.target.value) || 0 }, true)}
                        className="w-12 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-center"
                      />
                    </label>
                    <label className="flex items-center gap-1">
                      <span>{language === 'ar' ? 'إلى' : 'Max'}</span>
                      <input
                        type="number"
                        value={max}
                        onChange={(e) => onUpdateElement(el.id, { max: Number(e.target.value) || 20 }, true)}
                        className="w-12 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-center"
                      />
                    </label>
                    <label className="flex items-center gap-1">
                      <span>{language === 'ar' ? 'الخطوة' : 'Step'}</span>
                      <input
                        type="number"
                        step="0.5"
                        min="0.1"
                        value={step}
                        onChange={(e) => onUpdateElement(el.id, { step: Math.max(0.1, Number(e.target.value) || 1) }, true)}
                        className="w-12 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-center"
                      />
                    </label>
                    <label className="flex items-center gap-1">
                      <span>{language === 'ar' ? 'شفافية' : 'Alpha'}</span>
                      <input
                        type="range"
                        min={0.35}
                        max={1}
                        step={0.05}
                        value={el.opacity ?? 1}
                        onChange={(e) => onUpdateElement(el.id, { opacity: Number(e.target.value) }, false)}
                        className="w-16 accent-indigo-600"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => duplicateDomElement(el)}
                      className="px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300"
                    >
                      <Copy className="w-3 h-3 inline" />
                    </button>
                    <button
                      type="button"
                      onClick={() => bringElementToFront(el.id)}
                      className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700"
                    >
                      <ArrowUpToLine className="w-3 h-3 inline" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendElementToBack(el.id)}
                      className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700"
                    >
                      <ArrowDownToLine className="w-3 h-3 inline" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(
                          el.id,
                          { min: 0, max: 20, step: 1, opacity: 1, rotation: 0, hideNumbers: false, locked: false, jumps: [], selectedStart: null },
                          true
                        )
                      }
                      className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700"
                    >
                      {language === 'ar' ? 'إعادة' : 'Reset'}
                    </button>
                  </div>
                )}
                <svg width={el.width - 24} height={98} className="overflow-visible">
                  <defs>
                    <linearGradient id={`domRuler-${el.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FEF3C7" />
                      <stop offset="100%" stopColor="#FDE68A" stopOpacity="0.65" />
                    </linearGradient>
                    <marker id={`domNlArrow-${el.id}-blue`} markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                      <polygon points="0 0, 6 3, 0 6" fill="#0284C7" />
                    </marker>
                    <marker id={`domNlArrow-${el.id}-rose`} markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                      <polygon points="0 0, 6 3, 0 6" fill="#E11D48" />
                    </marker>
                  </defs>
                  {/* Ruler strip under axis */}
                  <rect x={8} y={62} width={el.width - 40} height={30} rx={6} fill={`url(#domRuler-${el.id})`} stroke="#D97706" strokeOpacity="0.35" strokeWidth="1" />
                  {/* Jump Arcs (click arc to remove individual jump) */}
                  {jumps.map((j) => {
                    const x1 = getTickX(j.from);
                    const x2 = getTickX(j.to);
                    if (x1 < 8 || x2 < 8 || x1 > el.width - 8 || x2 > el.width - 8) return null;
                    const midX = (x1 + x2) / 2;
                    const arcH = Math.min(54, Math.max(22, Math.abs(x2 - x1) * 0.35));
                    const diff = Math.round((j.to - j.from) * 100) / 100;
                    const label = `${diff >= 0 ? '+' : ''}${formatNum(diff, lineNumMode)}`;
                    const mUrl = j.to >= j.from ? `url(#domNlArrow-${el.id}-blue)` : `url(#domNlArrow-${el.id}-rose)`;
                    return (
                      <g
                        key={j.id}
                        data-no-drag="true"
                        className="cursor-pointer group/arc"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateElement(el.id, { jumps: jumps.filter((item) => item.id !== j.id) });
                        }}
                      >
                        <title>{language === 'ar' ? 'انقر لحذف هذه القفزة' : 'Click to remove jump'}</title>
                        <path
                          d={`M ${x1} 61 Q ${midX} ${61 - arcH} ${x2} 59`}
                          fill="none"
                          stroke={j.color}
                          strokeWidth={2.6}
                          strokeLinecap="round"
                          markerEnd={mUrl}
                          className="group-hover/arc:stroke-rose-500"
                        />
                        <rect x={midX - 15} y={48 - arcH * 0.58} width={30} height={14} rx={4} fill="#FFFFFF" stroke={j.color} strokeWidth={1} />
                        <text
                          x={midX}
                          y={58 - arcH * 0.58}
                          textAnchor="middle"
                          fill={j.color}
                          className="text-[10px] font-black group-hover/arc:fill-rose-500 font-mono-num"
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })}
                  {/* Axis Line */}
                  <line x1={12} y1={62} x2={el.width - 36} y2={62} stroke="#334155" strokeWidth={2.4} />
                  {ticks.map((val) => {
                    const tx = getTickX(val);
                    const isPicked = selectedStart === val;
                    const isZero = val === 0;
                    return (
                      <g
                        key={val}
                        data-no-drag="true"
                        className="cursor-pointer"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => {
                          soundEngine.playClick();
                          if (selectedStart === null) {
                            onUpdateElement(el.id, { selectedStart: val });
                          } else {
                            if (selectedStart !== val) {
                              const nextJumps = [
                                ...jumps,
                                {
                                  id: `${Date.now()}-${Math.random()}`,
                                  from: selectedStart,
                                  to: val,
                                  color: val > selectedStart ? '#0284C7' : '#E11D48',
                                },
                              ];
                              onUpdateElement(el.id, { jumps: nextJumps, selectedStart: null });
                            } else {
                              onUpdateElement(el.id, { selectedStart: null });
                            }
                          }
                        }}
                      >
                        <line x1={tx} y1={55} x2={tx} y2={69} stroke={isZero ? '#DC2626' : '#334155'} strokeWidth={isZero ? 2.5 : 1.8} />
                        <circle
                          cx={tx}
                          cy={62}
                          r={isPicked ? 7 : 5}
                          fill={isPicked ? '#F59E0B' : isZero ? '#EF4444' : 'transparent'}
                          className={isPicked ? '' : 'hover:fill-sky-400/50'}
                        />
                        {!el.hideNumbers && (
                          <text
                            x={tx}
                            y={84}
                            textAnchor="middle"
                            className={`text-[11px] font-bold font-mono-num ${
                              isPicked ? 'fill-amber-700 font-black' : isZero ? 'fill-rose-700 font-black' : 'fill-slate-800'
                            }`}
                          >
                            {formatNum(val, lineNumMode)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
                {/* Right-edge stretch handle */}
                <div
                  onPointerDown={(e) => startResize(e, el, 360, el.height, true)}
                  className="absolute top-0 bottom-0 right-0 w-2.5 cursor-ew-resize hover:bg-sky-500/20 rounded-r-xl touch-none"
                  title={language === 'ar' ? 'توسيع خط الأعداد' : 'Resize number line width'}
                />
              </div>
            );
          }

          if (el.kind === 'abacus') {
            return (
              <InteractiveAbacusCard
                key={el.id}
                el={el}
                activeTool={activeTool}
                drawingLocked={drawingLocked}
                numeralMode={numeralMode}
                language={language}
                itemPointerClass={itemPointerClass}
                startDrag={startDrag}
                onUpdateElement={onUpdateElement}
                onDeleteElement={onDeleteElement}
              />
            );
          }

          if (el.kind === 'clock') {
            const hour = el.clockHour ?? 10;
            const minute = el.clockMinute ?? 15;
            const ampm = el.clockAmPm ?? 'AM';
            const showDigital = el.clockShowDigital ?? true;
            const clockNumMode = el.numeralMode ?? numeralMode;
            const boxW = Math.max(240, el.width || 310);
            const boxH = Math.max(310, el.height || 390);
            const dialSize = Math.max(170, Math.min(boxW - 28, boxH - 128));

            const hourAngleDeg = ((hour % 12) + minute / 60) * 30 - 90;
            const hourAngleRad = (hourAngleDeg * Math.PI) / 180;
            const hxTip = 60 + 25 * Math.cos(hourAngleRad);
            const hyTip = 60 + 25 * Math.sin(hourAngleRad);

            const minAngleDeg = minute * 6 - 90;
            const minAngleRad = (minAngleDeg * Math.PI) / 180;
            const mxTip = 60 + 39 * Math.cos(minAngleRad);
            const myTip = 60 + 39 * Math.sin(minAngleRad);

            const stepMinutes = (delta: number) => {
              soundEngine.playClick();
              const totalMins = (((hour % 12) * 60 + minute + delta) % 720 + 720) % 720;
              const nextHr = Math.floor(totalMins / 60) || 12;
              const nextMin = totalMins % 60;
              onUpdateElement(el.id, { clockHour: nextHr, clockMinute: nextMin });
            };

            return (
              <div
                key={el.id}
                onPointerDown={(e) => startDrag(e, el)}
                style={{
                  left: el.x,
                  top: el.y,
                  width: boxW,
                  minHeight: boxH,
                  opacity: el.opacity ?? 1,
                  transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                  borderColor: el.locked ? '#F59E0B' : el.accentColor || undefined,
                }}
                className={`${itemPointerClass} absolute rounded-2xl bg-gradient-to-b from-white via-indigo-50/40 to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 backdrop-blur-md shadow-2xl border-2 ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-300/60'
                    : 'border-indigo-200 dark:border-slate-700'
                } p-2.5 select-none cursor-grab active:cursor-grabbing touch-none flex flex-col justify-between`}
                dir="ltr"
              >
                {/* Header Drag Strip */}
                <div
                  onPointerDown={(e) => startDrag(e, el)}
                  className="flex items-center justify-between gap-1 pb-1.5 border-b border-indigo-100 dark:border-slate-800 cursor-grab active:cursor-grabbing touch-none"
                >
                  <div className="flex items-center gap-1 text-xs font-extrabold text-indigo-800 dark:text-indigo-200">
                    <GripVertical className="w-3.5 h-3.5 text-indigo-400" />
                    <Clock className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{language === 'ar' ? 'الساعة' : 'Clock'}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        onUpdateElement(el.id, {
                          numeralMode: clockNumMode === 'eastern' ? 'western' : 'eastern',
                        })
                      }
                      className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-[10px] font-black font-mono-num text-indigo-700 dark:text-indigo-300"
                      title={language === 'ar' ? 'تبديل الأرقام' : 'Toggle Numerals'}
                    >
                      {clockNumMode === 'eastern' ? '٠١٢' : '123'}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateElement(el.id, { clockShowDigital: !showDigital });
                      }}
                      className="p-1 rounded hover:bg-indigo-100 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-300"
                      title={language === 'ar' ? 'إظهار/إخفاء الرقمية' : 'Show/Hide Digital Time'}
                    >
                      {showDigital ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onUpdateElement(el.id, { locked: !el.locked })}
                      className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${
                        el.locked ? 'text-amber-600' : 'text-slate-500'
                      }`}
                      title={language === 'ar' ? (el.locked ? 'فك القفل' : 'قفل التحريك') : el.locked ? 'Unlock' : 'Lock'}
                    >
                      {el.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => setOpenInspectorId((cur) => (cur === el.id ? null : el.id))}
                      className={`p-1 rounded ${openInspectorId === el.id ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-100 dark:hover:bg-slate-800 text-indigo-600'}`}
                      title={language === 'ar' ? 'إعدادات الساعة' : 'Clock Settings'}
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                    </button>
                    {!el.locked && (
                      <button
                        type="button"
                        onPointerDown={(e) => startRotate(e, el)}
                        className="p-1 rounded hover:bg-indigo-100 dark:hover:bg-slate-800 text-indigo-600 cursor-grab touch-none"
                        title={language === 'ar' ? 'تدوير' : 'Rotate'}
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => duplicateDomElement(el)}
                      className="p-1 rounded hover:bg-indigo-100 dark:hover:bg-slate-800 text-indigo-600"
                      title={language === 'ar' ? 'تكرار' : 'Duplicate'}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteElement(el.id);
                      }}
                      className={`${!drawingLocked ? 'pointer-events-auto' : ''} p-1 rounded hover:bg-rose-100 text-rose-500 cursor-pointer`}
                      aria-label="Close"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {openInspectorId === el.id && (
                  <div
                    dir={language === 'ar' ? 'rtl' : 'ltr'}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="my-1.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 text-[10px] font-bold space-y-1.5"
                  >
                    <div className="flex items-center gap-1.5">
                      <label className="flex items-center gap-1">
                        <span>{language === 'ar' ? 'س' : 'H'}</span>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={hour}
                          onChange={(e) => onUpdateElement(el.id, { clockHour: Math.max(1, Math.min(12, Number(e.target.value) || 12)) }, true)}
                          className="w-11 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-center"
                        />
                      </label>
                      <label className="flex items-center gap-1">
                        <span>{language === 'ar' ? 'د' : 'M'}</span>
                        <input
                          type="number"
                          min={0}
                          max={59}
                          value={minute}
                          onChange={(e) => onUpdateElement(el.id, { clockMinute: Math.max(0, Math.min(59, Number(e.target.value) || 0)) }, true)}
                          className="w-11 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-center"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => onUpdateElement(el.id, { clockAmPm: ampm === 'AM' ? 'PM' : 'AM' }, true)}
                        className="px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300"
                      >
                        {ampm}
                      </button>
                    </div>
                    <label className="flex items-center justify-between gap-2">
                      <span>{language === 'ar' ? 'الشفافية' : 'Opacity'}</span>
                      <input
                        type="range"
                        min={0.35}
                        max={1}
                        step={0.05}
                        value={el.opacity ?? 1}
                        onChange={(e) => onUpdateElement(el.id, { opacity: Number(e.target.value) }, false)}
                        className="w-24 accent-indigo-600"
                      />
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateElement(el.id, { hideNumbers: !el.hideNumbers }, true)}
                        className={`flex-1 py-0.5 rounded border ${el.hideNumbers ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}
                      >
                        {el.hideNumbers ? (language === 'ar' ? 'إظهار الأرقام' : 'Show #') : language === 'ar' ? 'إخفاء الأرقام' : 'Hide #'}
                      </button>
                      <button
                        type="button"
                        onClick={() => bringElementToFront(el.id)}
                        className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700"
                      >
                        <ArrowUpToLine className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => sendElementToBack(el.id)}
                        className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700"
                      >
                        <ArrowDownToLine className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateElement(
                            el.id,
                            { opacity: 1, rotation: 0, hideNumbers: false, locked: false, clockShowDigital: true },
                            true
                          )
                        }
                        className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700"
                      >
                        {language === 'ar' ? 'إعادة' : 'Reset'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Interactive SVG Clock Face */}
                <div className="flex items-center justify-center my-1">
                  <svg
                    width={dialSize}
                    height={dialSize}
                    viewBox="0 0 120 120"
                    className="drop-shadow-md select-none overflow-visible"
                  >
                    <defs>
                      <linearGradient id={`domClkRim-${el.id}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#818CF8" />
                        <stop offset="50%" stopColor="#4F46E5" />
                        <stop offset="100%" stopColor="#1E1B4B" />
                      </linearGradient>
                      <radialGradient id={`domClkFace-${el.id}`} cx="38%" cy="32%" r="72%">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#F1F5F9" />
                      </radialGradient>
                    </defs>

                    {/* Outer Classroom Bezel & Dial */}
                    <circle cx={60} cy={60} r={57} fill={`url(#domClkRim-${el.id})`} />
                    <circle cx={60} cy={60} r={51} fill={`url(#domClkFace-${el.id})`} stroke="#CBD5E1" strokeWidth={1.2} />

                    {/* Outer Invisible Minute Track Ring — drag anywhere along rim to spin minute hand effortlessly */}
                    <circle
                      cx={60}
                      cy={60}
                      r={44}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={14}
                      data-no-drag="true"
                      className="cursor-pointer"
                      onPointerDown={(e) => startClockHandDrag(e, el, 'minute')}
                    />

                    {/* 60 Minute Tick Marks */}
                    {Array.from({ length: 60 }).map((_, m) => {
                      const a = ((m * 6 - 90) * Math.PI) / 180;
                      const isHr = m % 5 === 0;
                      const r1 = isHr ? 43.5 : 46.2;
                      const r2 = 49;
                      return (
                        <line
                          key={`dtk-${m}`}
                          x1={60 + r1 * Math.cos(a)}
                          y1={60 + r1 * Math.sin(a)}
                          x2={60 + r2 * Math.cos(a)}
                          y2={60 + r2 * Math.sin(a)}
                          stroke={isHr ? '#1E293B' : '#94A3B8'}
                          strokeWidth={isHr ? 1.5 : 0.7}
                          className="pointer-events-none"
                        />
                      );
                    })}

                    {/* 12 Clickable Hour Numbers */}
                    {Array.from({ length: 12 }).map((_, i) => {
                      const hr = i === 0 ? 12 : i;
                      const a = ((i * 30 - 90) * Math.PI) / 180;
                      const nx = 60 + 35.5 * Math.cos(a);
                      const ny = 60 + 35.5 * Math.sin(a);
                      const isActiveHr = hour === hr;
                      return (
                        <g
                          key={hr}
                          data-no-drag="true"
                          className="cursor-pointer"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            soundEngine.playClick();
                            onUpdateElement(el.id, { clockHour: hr });
                          }}
                        >
                          <circle cx={nx} cy={ny} r={6.8} fill={isActiveHr ? '#4F46E5' : 'transparent'} />
                          {!el.hideNumbers && (
                            <text
                              x={nx}
                              y={ny + 3.1}
                              textAnchor="middle"
                              className={`text-[9px] font-black font-mono-num ${
                                isActiveHr ? 'fill-white' : 'fill-slate-800'
                              }`}
                            >
                              {formatNum(hr, clockNumMode)}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* HOUR HAND (Red, thick + large drag handle) */}
                    <g
                      data-no-drag="true"
                      className="cursor-grab active:cursor-grabbing"
                      onPointerDown={(e) => startClockHandDrag(e, el, 'hour')}
                    >
                      <line
                        x1={60}
                        y1={60}
                        x2={hxTip}
                        y2={hyTip}
                        stroke="transparent"
                        strokeWidth={14}
                        strokeLinecap="round"
                      />
                      <line
                        x1={60}
                        y1={60}
                        x2={hxTip}
                        y2={hyTip}
                        stroke="#DC2626"
                        strokeWidth={4.4}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={hxTip}
                        cy={hyTip}
                        r={4.2}
                        fill="#FCA5A5"
                        stroke="#DC2626"
                        strokeWidth={1.6}
                      />
                    </g>

                    {/* MINUTE HAND (Blue, long + large drag handle) */}
                    <g
                      data-no-drag="true"
                      className="cursor-grab active:cursor-grabbing"
                      onPointerDown={(e) => startClockHandDrag(e, el, 'minute')}
                    >
                      <line
                        x1={60}
                        y1={60}
                        x2={mxTip}
                        y2={myTip}
                        stroke="transparent"
                        strokeWidth={14}
                        strokeLinecap="round"
                      />
                      <line
                        x1={60}
                        y1={60}
                        x2={mxTip}
                        y2={myTip}
                        stroke="#0284C7"
                        strokeWidth={3}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={mxTip}
                        cy={myTip}
                        r={4.5}
                        fill="#BAE6FD"
                        stroke="#0284C7"
                        strokeWidth={1.6}
                      />
                    </g>

                    {/* Brass Center Cap */}
                    <circle cx={60} cy={60} r={4.2} fill="#F59E0B" stroke="#0F172A" strokeWidth={1.2} className="pointer-events-none" />
                  </svg>
                </div>

                {/* Live Digital LCD + Quick Minute Step Controls */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 text-white shadow-inner">
                    <span className="text-[10px] font-bold text-slate-300">
                      {language === 'ar' ? 'اسحب العقارب' : 'Drag hands'}
                    </span>
                    {showDigital ? (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateElement(el.id, { clockAmPm: ampm === 'AM' ? 'PM' : 'AM' });
                        }}
                        className="text-lg font-black font-mono-num tracking-wider text-amber-300 hover:text-amber-200 cursor-pointer"
                        title={language === 'ar' ? 'تبديل صباحاً / مساءً' : 'Toggle AM / PM'}
                      >
                        {formatNum(String(hour).padStart(2, '0'), clockNumMode)}:
                        {formatNum(String(minute).padStart(2, '0'), clockNumMode)}{' '}
                        <span className="text-xs font-extrabold">
                          {language === 'ar' ? (ampm === 'AM' ? 'ص' : 'م') : ampm}
                        </span>
                      </button>
                    ) : (
                      <span className="text-base font-black font-mono-num text-indigo-300">?? : ??</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold font-mono-num">
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => stepMinutes(-15)}
                      className="flex-1 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      -{formatNum(15, clockNumMode)}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => stepMinutes(-5)}
                      className="flex-1 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      -{formatNum(5, clockNumMode)}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => stepMinutes(5)}
                      className="flex-1 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 text-indigo-800 dark:text-indigo-200 cursor-pointer"
                    >
                      +{formatNum(5, clockNumMode)}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => stepMinutes(15)}
                      className="flex-1 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 text-indigo-800 dark:text-indigo-200 cursor-pointer"
                    >
                      +{formatNum(15, clockNumMode)}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => {
                        soundEngine.playClick();
                        const rHr = Math.floor(Math.random() * 12) + 1;
                        const rMin = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][Math.floor(Math.random() * 12)];
                        onUpdateElement(el.id, { clockHour: rHr, clockMinute: rMin });
                      }}
                      className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/50 hover:bg-amber-200 text-amber-800 dark:text-amber-200 cursor-pointer"
                      title={language === 'ar' ? 'وقت عشوائي للتحدي' : 'Random Quiz Time'}
                    >
                      <Dices className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Corner Resize Handle */}
                <div
                  onPointerDown={(e) => startResize(e, el, 240, 310)}
                  className="absolute bottom-1 right-1 w-4 h-4 cursor-nwse-resize flex items-end justify-end opacity-60 hover:opacity-100 touch-none"
                  title={language === 'ar' ? 'تغيير حجم الساعة' : 'Resize Clock'}
                >
                  <span className="w-2.5 h-2.5 border-r-2 border-b-2 border-indigo-500 rounded-br-sm" />
                </div>
              </div>
            );
          }

          return (
            <div
              key={el.id}
              style={{ left: el.x, top: el.y }}
              className="pointer-events-auto absolute p-2 bg-white rounded shadow"
            >
              <Plus className="w-4 h-4" />
            </div>
          );
        })}
      </div>
    </div>
  );
};
