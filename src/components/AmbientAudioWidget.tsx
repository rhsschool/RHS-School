import React, { useEffect, useState } from 'react';
import {
  Music,
  CloudRain,
  CloudLightning,
  Waves,
  Trees,
  Radio,
  Play,
  Square,
  Volume2,
  Volume1,
  Mic,
  MicOff,
  GripVertical,
  X,
  Headphones,
  Plus,
  Trash2,
  BookmarkCheck,
  Wind,
  Sparkles,
  Snowflake,
  Moon,
} from 'lucide-react';
import {
  ambientAudio,
  AmbientChannelId,
  AmbientStatusSnapshot,
} from '../utils/soundEngine';
import {
  loadAmbientSelectionPrefs,
  saveAmbientSelectionPrefs,
} from '../utils/ambientMusicStorage';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';

interface AmbientAudioWidgetProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
}

type ChannelGroup = 'all' | 'music' | 'kids' | 'nature';

const CHANNELS: Array<{
  id: AmbientChannelId;
  group: Exclude<ChannelGroup, 'all'>;
  ar: string;
  en: string;
  subAr: string;
  subEn: string;
  icon: React.ReactNode;
  accent: string;
}> = [
  {
    id: 'calmNay',
    group: 'music',
    ar: 'ناي هادئ وشجي',
    en: 'Serene Nay Flute',
    subAr: 'تقاسيم ناي ناعمة ومريحة للروح والتركيز',
    subEn: 'Breathy calm wooden bamboo flute',
    icon: <Wind className="w-4 h-4" />,
    accent: 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  },
  {
    id: 'kidsLullaby',
    group: 'kids',
    ar: 'موسيقى طفولية هادئة',
    en: 'Calm Kids Music Box',
    subAr: 'صندوق موسيقى حالم ولطيف للأطفال',
    subEn: 'Gentle twinkling children’s lullaby',
    icon: <Sparkles className="w-4 h-4" />,
    accent: 'text-pink-600 bg-pink-50 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-800',
  },
  {
    id: 'kidsKalimba',
    group: 'kids',
    ar: 'كاليمبا الأطفال السعيدة',
    en: 'Happy Kids Kalimba',
    subAr: 'ألحان خشبية لطيفة محببة للأطفال',
    subEn: 'Playful calm thumb-piano chimes',
    icon: <Music className="w-4 h-4" />,
    accent: 'text-teal-600 bg-teal-50 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800',
  },
  {
    id: 'pianoStory',
    group: 'kids',
    ar: 'بيانو الحكايات الهادئ',
    en: 'Warm Story Piano',
    subAr: 'نغمات بيانو دافئة لوقت القصة والكتابة',
    subEn: 'Soft felt piano for reading & writing',
    icon: <Music className="w-4 h-4" />,
    accent: 'text-violet-600 bg-violet-50 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800',
  },
  {
    id: 'arabicOud',
    group: 'music',
    ar: 'أوتار شرقية هادئة',
    en: 'Warm Plucked Strings',
    subAr: 'عزف وتري هادئ وعميق للتأمل',
    subEn: 'Warm acoustic plucked harmony',
    icon: <Music className="w-4 h-4" />,
    accent: 'text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
  },
  {
    id: 'spaceDream',
    group: 'music',
    ar: 'ألحان الفضاء الحالمة',
    en: 'Dreamy Space Synth',
    subAr: 'موسيقى كونية هادئة للتفكير والإبداع',
    subEn: 'Floating ethereal cosmic pads',
    icon: <Moon className="w-4 h-4" />,
    accent: 'text-purple-600 bg-purple-50 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800',
  },
  {
    id: 'calmMusic',
    group: 'music',
    ar: 'موسيقى هادئة للتركيز',
    en: 'Calm Focus Pad',
    subAr: 'نغمات دافئة ومريحة للدرس',
    subEn: 'Warm soothing study harmony',
    icon: <Music className="w-4 h-4" />,
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800',
  },
  {
    id: 'rain',
    group: 'nature',
    ar: 'صوت المطر الخفيف',
    en: 'Gentle Rain',
    subAr: 'زخات مطر ناعمة للهدوء',
    subEn: 'Soft rainfall patter',
    icon: <CloudRain className="w-4 h-4" />,
    accent: 'text-sky-600 bg-sky-50 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
  },
  {
    id: 'thunderRain',
    group: 'nature',
    ar: 'مطر ورعد دافئ',
    en: 'Rain & Distant Thunder',
    subAr: 'مطر غزير لطيف مع هدير رعد بعيد',
    subEn: 'Steady rainfall with cozy distant thunder',
    icon: <CloudLightning className="w-4 h-4" />,
    accent: 'text-slate-700 bg-slate-100 border-slate-300 dark:bg-slate-800 dark:text-sky-300 dark:border-slate-700',
  },
  {
    id: 'ocean',
    group: 'nature',
    ar: 'أمواج البحر',
    en: 'Ocean Waves',
    subAr: 'أمواج متناغمة مسترخية',
    subEn: 'Breathing surf swell',
    icon: <Waves className="w-4 h-4" />,
    accent: 'text-cyan-600 bg-cyan-50 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800',
  },
  {
    id: 'forest',
    group: 'nature',
    ar: 'نسيم الغابة والطيور',
    en: 'Forest Breeze & Birds',
    subAr: 'نسيم شجر وتغريد لطيف',
    subEn: 'Soft wind & calm birds',
    icon: <Trees className="w-4 h-4" />,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    id: 'winterWind',
    group: 'nature',
    ar: 'نسيم الشتاء وأجراس الثلج',
    en: 'Winter Breeze & Chimes',
    subAr: 'هواء شتوي ناعم مع رنين ثلجي رقيق',
    subEn: 'Soft winter air & snow crystal chimes',
    icon: <Snowflake className="w-4 h-4" />,
    accent: 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800',
  },
  {
    id: 'pinkNoise',
    group: 'nature',
    ar: 'ضوضاء وردية هادئة',
    en: 'Soft Pink Noise',
    subAr: 'عزل التشتت وتركيز عميق',
    subEn: 'Anti-distraction soft wash',
    icon: <Radio className="w-4 h-4" />,
    accent: 'text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
  },
];

export const AmbientAudioWidget: React.FC<AmbientAudioWidgetProps> = ({
  visible,
  onClose,
  language,
  numeralMode,
}) => {
  const [status, setStatus] = useState<AmbientStatusSnapshot>(() => ambientAudio.getSnapshot());
  const [mixMode, setMixMode] = useState<boolean>(() => Boolean(loadAmbientSelectionPrefs().mixMode));
  const [groupFilter, setGroupFilter] = useState<ChannelGroup>('all');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [savingTrack, setSavingTrack] = useState(false);
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'ambient_audio_widget',
    tier: 'toolbar',
    anchorX: 'center',
    anchorY: 'top',
    rtl: isAr,
    minWidth: 290,
    minHeight: 190,
    maxWidthCap: 860,
    persistCollapsed: true,
    visible,
  });

  useEffect(() => {
    return ambientAudio.subscribe(setStatus);
  }, []);

  if (!visible) return null;

  const volumePct = Math.round(status.volume * 100);
  const filteredChannels =
    groupFilter === 'all' ? CHANNELS : CHANNELS.filter((ch) => ch.group === groupFilter);

  const handleUploadCustomMusic = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;
    setUploadError(null);
    setSavingTrack(true);
    try {
      let lastAddedId: string | null = null;
      for (const file of files) {
        const isAudio =
          file.type.startsWith('audio/') ||
          /\.(mp3|wav|ogg|m4a|aac|flac|webm|opus)$/i.test(file.name);
        if (!isAudio) {
          setUploadError(
            isAr
              ? 'يرجى اختيار ملف صوتي صحيح (MP3, WAV, M4A, OGG).'
              : 'Please select a valid audio file (MP3, WAV, M4A, OGG).'
          );
          continue;
        }
        const saved = await ambientAudio.addCustomTrack(file);
        lastAddedId = saved.id;
      }
      if (lastAddedId) {
        if (mixMode) ambientAudio.toggleCustomTrack(lastAddedId);
        else ambientAudio.selectSoloCustomTrack(lastAddedId);
      }
    } catch {
      setUploadError(
        isAr
          ? 'تعذر حفظ الملف الصوتي في المتصفح.'
          : 'Could not save audio track in browser storage.'
      );
    } finally {
      setSavingTrack(false);
    }
  };

  const formatTrackSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    const label = mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return formatNum(label, numeralMode);
  };

  return (
    <div
      ref={panel.containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      style={panel.getFloatingStyle({ baseTransformX: '-50%' })}
      className="fixed top-16 left-1/2 w-[94vw] max-w-md flex flex-col"
    >
      <div
        className={`relative animate-ui-pop rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-[0_24px_60px_-14px_rgba(15,23,42,0.35)] flex flex-col overflow-hidden ${
          panel.collapsed ? 'h-auto' : panel.size.height != null || panel.maximized ? 'h-full' : 'max-h-[82dvh]'
        }`}
      >
        {/* Draggable Header */}
        <div
          onPointerDown={(e) => panel.startDrag(e)}
          onDoubleClick={panel.toggleMaximized}
          className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
          title={isAr ? 'اسحب لتحريك النافذة (نقر مزدوج للتكبير)' : 'Drag to move (double-click to maximize)'}
        >
          <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900 dark:text-white min-w-0">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
            <Headphones className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="truncate">{isAr ? 'الموسيقى الهادئة والناي والطبيعة' : 'Calm Music, Flute & Nature'}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => ambientAudio.togglePlay()}
              className={`px-2.5 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1 transition-all active:scale-95 ${
                status.isPlaying
                  ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
              }`}
            >
              {status.isPlaying ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
              <span className="hidden xs:inline">{status.isPlaying ? (isAr ? 'إيقاف' : 'Stop') : (isAr ? 'تشغيل' : 'Play')}</span>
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
              compact
            />
          </div>
        </div>

        {!panel.collapsed && (
          <div className="flex-1 min-h-0 overflow-y-auto p-4">

        {/* Category Filter Tabs + Mix Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2.5">
          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                { id: 'all', ar: 'الكل', en: 'All' },
                { id: 'kids', ar: 'أطفال 🧸', en: 'Kids' },
                { id: 'music', ar: 'ناي وموسيقى 🎵', en: 'Flute & Music' },
                { id: 'nature', ar: 'مطر وطبيعة 🌧️', en: 'Nature' },
              ] as Array<{ id: ChannelGroup; ar: string; en: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGroupFilter(tab.id)}
                className={`px-2 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
                  groupFilter === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !mixMode;
              setMixMode(next);
              saveAmbientSelectionPrefs({ mixMode: next });
            }}
            className={`px-2 py-1 rounded-xl border text-[10px] font-extrabold transition-colors ${
              mixMode
                ? 'bg-emerald-600 text-white border-emerald-700'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title={isAr ? 'دمج الناي أو الموسيقى مع صوت المطر' : 'Layer multiple sounds together'}
          >
            {mixMode ? (isAr ? 'دمج متعدد: مفعل' : 'Layer Mix: ON') : (isAr ? 'صوت واحد / دمج' : 'Single / Mix')}
          </button>
        </div>

        <div className="space-y-1.5 mb-4 max-h-60 overflow-y-auto pr-0.5">
          {filteredChannels.map((ch) => {
            const isSelected = status.activeChannels.includes(ch.id);
            const activeAndPlaying = isSelected && status.isPlaying;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  if (mixMode) ambientAudio.toggleChannel(ch.id);
                  else ambientAudio.selectSoloChannel(ch.id);
                }}
                className={`w-full px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 text-start transition-all ${
                  activeAndPlaying
                    ? 'border-indigo-500 bg-indigo-50/90 dark:bg-indigo-950/50 shadow-sm'
                    : isSelected
                    ? 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/80'
                    : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${ch.accent}`}>
                    {ch.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                      {isAr ? ch.ar : ch.en}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {isAr ? ch.subAr : ch.subEn}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold shrink-0 ${
                    activeAndPlaying
                      ? 'bg-indigo-600 text-white'
                      : isSelected
                      ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      : 'text-slate-400'
                  }`}
                >
                  {activeAndPlaying
                    ? isAr
                      ? 'يعمل'
                      : 'Playing'
                    : isSelected
                    ? isAr
                      ? 'محدد'
                      : 'Ready'
                    : isAr
                    ? 'تشغيل'
                    : 'Select'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Saved Custom Teacher Music Section */}
        <div className="mb-4 p-3 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/25 border border-indigo-200/80 dark:border-indigo-900/70 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
              <BookmarkCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>{isAr ? 'موسيقاي المحفوظة' : 'My Saved Music'}</span>
            </div>
            <label className="px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shadow-xs transition-all active:scale-95">
              <Plus className="w-3.5 h-3.5" />
              <span>
                {savingTrack
                  ? isAr
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : isAr
                  ? 'إضافة موسيقى'
                  : 'Add Music'}
              </span>
              <input
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
                multiple
                onChange={handleUploadCustomMusic}
                className="hidden"
              />
            </label>
          </div>

          {uploadError && (
            <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400 px-1">{uploadError}</div>
          )}

          {status.savedTracks.length === 0 ? (
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 leading-relaxed">
              {isAr
                ? 'أضيفي مقطوعات موسيقية هادئة من جهازك وستبقى محفوظة هنا تلقائياً في كل مرة تفتحين فيها السبورة.'
                : 'Add calm music files from your device — they stay saved here automatically whenever you open the board.'}
            </p>
          ) : (
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
              {status.savedTracks.map((tr) => {
                const isSelected = status.activeCustomTrackIds.includes(tr.id);
                const activeAndPlaying = isSelected && status.isPlaying;
                return (
                  <div
                    key={tr.id}
                    onClick={() => {
                      if (mixMode) ambientAudio.toggleCustomTrack(tr.id);
                      else ambientAudio.selectSoloCustomTrack(tr.id);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (mixMode) ambientAudio.toggleCustomTrack(tr.id);
                        else ambientAudio.selectSoloCustomTrack(tr.id);
                      }
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-start cursor-pointer transition-all ${
                      activeAndPlaying
                        ? 'border-indigo-500 bg-white dark:bg-slate-900 shadow-sm'
                        : isSelected
                        ? 'border-indigo-300 dark:border-indigo-700 bg-white/80 dark:bg-slate-900/70'
                        : 'border-indigo-200/70 dark:border-slate-700 bg-white/75 dark:bg-slate-900/60 hover:border-indigo-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                        <Music className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {tr.name}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <span>{formatTrackSize(tr.size)}</span>
                          <span>·</span>
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {isAr ? 'محفوظة' : 'Saved'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                          activeAndPlaying
                            ? 'bg-indigo-600 text-white'
                            : isSelected
                            ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                            : 'text-slate-400'
                        }`}
                      >
                        {activeAndPlaying
                          ? isAr
                            ? 'يعمل'
                            : 'Playing'
                          : isSelected
                          ? isAr
                            ? 'محدد'
                            : 'Ready'
                          : isAr
                          ? 'تشغيل'
                          : 'Play'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          ambientAudio.removeCustomTrack(tr.id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-500 transition-colors"
                        title={isAr ? 'حذف المقطوعة المحفوظة' : 'Delete saved track'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Master Volume Slider */}
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
              <Volume2 className="w-4 h-4 text-sky-600" />
              <span>{isAr ? 'مستوى الصوت' : 'Volume'}</span>
            </div>
            <span className="text-xs font-extrabold font-mono-num tabular-nums text-sky-700 dark:text-sky-300">
              {formatNum(volumePct, numeralMode)}%
              {status.isCurrentlyDucked && (
                <span className="ms-1 text-amber-600 dark:text-amber-400">
                  ({isAr ? 'مخفض للمايك' : 'Ducked'})
                </span>
              )}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={volumePct}
            onChange={(e) => ambientAudio.setVolume(Number(e.target.value) / 100)}
            className="w-full accent-indigo-600 cursor-pointer"
          />

          {/* Mic Priority Auto-Ducking + Manual Quick-Duck */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => ambientAudio.setMicAutoDuck(!status.micAutoDuck)}
              className={`px-2.5 py-2 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                status.micAutoDuck
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
              }`}
              title={
                isAr
                  ? 'عند الكلام في المايك تنخفض الموسيقى تلقائياً لتظل واضحة ثم تعود بعد الصمت'
                  : 'Automatically lower background music whenever you speak into the microphone'
              }
            >
              {status.micAutoDuck ? <Mic className="w-3.5 h-3.5 shrink-0" /> : <MicOff className="w-3.5 h-3.5 shrink-0" />}
              <span className="truncate">
                {status.micAutoDuck
                  ? isAr
                    ? 'خفض تلقائي للمايك ✓'
                    : 'Auto Mic Duck ✓'
                  : isAr
                  ? 'تفضيل صوت المايك'
                  : 'Mic Auto-Duck'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => ambientAudio.setManualDuck(!status.manualDuck)}
              className={`px-2.5 py-2 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                status.manualDuck
                  ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400'
              }`}
              title={
                isAr
                  ? 'خفض سريع للخلفية أثناء الشرح يدوياً بنقرة واحدة'
                  : 'Manually duck background audio while speaking'
              }
            >
              <Volume1 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {status.manualDuck
                  ? isAr
                    ? 'إرجاع الصوت الطبيعي'
                    : 'Restore Volume'
                  : isAr
                  ? 'خفض سريع للخلفية'
                  : 'Quick Duck'}
              </span>
            </button>
          </div>

          {status.micAutoDuck && (
            <div className="text-[10px] font-bold text-center text-emerald-700 dark:text-emerald-300">
              {status.isCurrentlyDucked
                ? isAr
                  ? '🎙️ تم رصد صوتك — الخلفية مخفضة تلقائياً للوضوح التام'
                  : '🎙️ Voice detected — music smoothly ducked'
                : isAr
                ? '🎙️ المايك جاهز: تكلمي وسينخفض الصوت تلقائياً'
                : '🎙️ Mic listening: speaks ducks background audio'}
            </div>
          )}

          {status.micPermissionError === 'denied' && (
            <div className="text-[10px] font-bold text-center text-rose-600 dark:text-rose-400">
              {isAr
                ? 'تعذر الوصول للمايك — يمكنك استخدام زر «خفض سريع للخلفية» بدلاً منه'
                : 'Mic permission blocked — use Quick Duck button instead'}
            </div>
          )}
        </div>
          </div>
        )}

        {!panel.collapsed && !panel.maximized && (
          <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
        )}
      </div>
    </div>
  );
};
