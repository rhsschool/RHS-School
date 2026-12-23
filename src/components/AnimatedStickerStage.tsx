import React, { useEffect, useState } from 'react';
import { Pin, Volume2, X } from 'lucide-react';
import {
  AnimatedStickerDef,
  renderAnimatedStickerDataUrl,
  renderCutoutStickerDataUrl,
} from '../data/stampsAndStickers';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { ImageElement } from '../types/whiteboard';

export interface ActiveAnimatedStickerPopup {
  instanceId: string;
  sticker: AnimatedStickerDef;
  is3D?: boolean;
}

interface AnimatedStickerStageProps {
  popups: ActiveAnimatedStickerPopup[];
  language: Language;
  darkMode?: boolean;
  onDismiss: (instanceId: string) => void;
  onReplay?: (instanceId: string, is3D?: boolean) => void;
  onInteract?: (instanceId: string) => void;
  onPinToBoard: (
    dataUrl: string,
    width: number,
    height: number,
    label: string,
    stickerSoundKind?: ImageElement['stickerSoundKind']
  ) => void;
}

const CutoutStickerImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const [cutoutUrl, setCutoutUrl] = useState<string>(src);

  useEffect(() => {
    let active = true;
    renderCutoutStickerDataUrl(src).then((res) => {
      if (active && res) setCutoutUrl(res);
    });
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <img
      src={cutoutUrl}
      alt={alt}
      className={className}
      draggable={false}
      style={{
        filter:
          'drop-shadow(0 0 2px #ffffff) drop-shadow(0 0 2px #ffffff) drop-shadow(0 12px 22px rgba(15,23,42,0.34))',
      }}
    />
  );
};

export const AnimatedStickerStage: React.FC<AnimatedStickerStageProps> = ({
  popups,
  language,
  onDismiss,
  onReplay,
  onPinToBoard,
}) => {
  const [popCounters, setPopCounters] = useState<Record<string, number>>({});
  const [pinningId, setPinningId] = useState<string | null>(null);

  if (popups.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-14 sm:top-20 z-35 flex flex-col items-center gap-3 px-4">
      {popups.map((item) => {
        const st = item.sticker;
        const popCount = popCounters[item.instanceId] || 0;

        const baseAnimClass =
          st.animation === 'bounce'
            ? 'animate-bounce'
            : st.animation === 'pulse'
            ? 'animate-pulse'
            : st.animation === 'float'
            ? 'animate-sticker-float'
            : 'animate-sticker-tada';

        const handleStickerClick = () => {
          soundEngine.playStickerSound(st.soundKind);
          setPopCounters((prev) => ({
            ...prev,
            [item.instanceId]: (prev[item.instanceId] || 0) + 1,
          }));
          onReplay?.(item.instanceId, false);
        };

        const handlePin = async (e: React.MouseEvent) => {
          e.stopPropagation();
          if (pinningId === item.instanceId) return;
          setPinningId(item.instanceId);
          soundEngine.playStickerSound(st.soundKind);
          try {
            if (st.imageUrl) {
              const cutout = await renderCutoutStickerDataUrl(st.imageUrl);
              onPinToBoard(
                cutout || st.imageUrl,
                260,
                260,
                language === 'ar' ? st.ar : st.en,
                st.soundKind
              );
            } else {
              const url = renderAnimatedStickerDataUrl(st, language);
              if (url) {
                onPinToBoard(
                  url,
                  320,
                  168,
                  language === 'ar' ? st.ar : st.en,
                  st.soundKind
                );
              }
            }
            onDismiss(item.instanceId);
          } finally {
            setPinningId(null);
          }
        };

        // Pure transparent cutout 2D sticker floating cleanly directly over the board!
        return (
          <div
            key={`${item.instanceId}-${popCount}`}
            onClick={handleStickerClick}
            className={`pointer-events-auto cursor-pointer select-none relative flex flex-col items-center justify-center gap-1.5 bg-transparent transition-transform hover:scale-[1.04] ${
              popCount > 0 ? 'animate-pop' : baseAnimClass
            }`}
            title={language === 'ar' ? 'انقر لتشغيل الصوت والحركة' : 'Click to pop & play sound'}
          >
            {/* Compact floating action strip (no heavy sticker box background!) */}
            <div
              className="flex items-center gap-1.5 bg-slate-900/75 rounded-full px-2 py-1 shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={handleStickerClick}
                className="p-1 rounded-full hover:bg-white/20 text-sky-300 cursor-pointer"
                title={language === 'ar' ? 'إعادة الصوت والحركة' : 'Replay Sound'}
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handlePin}
                disabled={pinningId === item.instanceId}
                className="px-2 py-0.5 rounded-full hover:bg-white/20 text-amber-300 flex items-center gap-1 text-[11px] font-black cursor-pointer whitespace-nowrap"
                title={language === 'ar' ? 'تثبيت مفرّغ على السبورة' : 'Pin Transparent 2D Sticker'}
              >
                <Pin className="w-3 h-3" />
                <span>{language === 'ar' ? 'تثبيت' : 'Pin'}</span>
              </button>
              <button
                type="button"
                onClick={() => onDismiss(item.instanceId)}
                className="p-1 rounded-full hover:bg-rose-500/40 text-rose-300 cursor-pointer"
                title={language === 'ar' ? 'إخفاء' : 'Dismiss'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {st.imageUrl ? (
              <CutoutStickerImage
                src={st.imageUrl}
                alt={language === 'ar' ? st.ar : st.en}
                className="w-56 h-56 sm:w-68 sm:h-68 object-contain pointer-events-none"
              />
            ) : (
              <div className="relative flex flex-col items-center pointer-events-none px-3">
                <div
                  className="relative flex items-center justify-center"
                  style={{ filter: 'drop-shadow(0 10px 18px rgba(15,23,42,0.32))' }}
                >
                  <span className="text-7xl sm:text-8xl leading-none">{st.emoji}</span>
                  <span className="absolute -top-2 -end-5 text-3xl sm:text-4xl">{st.accentEmoji}</span>
                </div>
                <div
                  dir={language === 'ar' ? 'rtl' : 'ltr'}
                  style={{
                    color: st.border,
                    WebkitTextStroke: '3.5px #FFFFFF',
                    paintOrder: 'stroke fill',
                    textShadow: '0 4px 12px rgba(15,23,42,0.28)',
                  }}
                  className="text-2xl sm:text-4xl font-black text-center leading-tight mt-1 whitespace-nowrap"
                >
                  {language === 'ar' ? st.ar : st.en}
                </div>
                <div
                  dir={language === 'ar' ? 'rtl' : 'ltr'}
                  style={{
                    color: '#0F172A',
                    WebkitTextStroke: '2.5px #FFFFFF',
                    paintOrder: 'stroke fill',
                    textShadow: '0 2px 8px rgba(15,23,42,0.2)',
                  }}
                  className="text-sm sm:text-base font-black text-center mt-0.5 whitespace-nowrap"
                >
                  {language === 'ar' ? st.badgeAr : st.badgeEn}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
