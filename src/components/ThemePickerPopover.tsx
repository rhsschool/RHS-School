import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Box,
  Check,
  Contrast,
  GripVertical,
  Headphones,
  Loader2,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Trash2,
  Volume1,
  Volume2,
  VolumeX,
  Wand2,
  Waves,
} from 'lucide-react';
import { INTERACTIVE_THEMES, InteractiveThemeDef, InteractiveThemeId } from '../data/interactiveThemes';
import {
  blueprintToInteractiveTheme,
  CartoonThemeBlueprint,
  findCartoonPresetByName,
  generateFallbackCartoonTheme,
  normalizeBlueprint,
  StoredCustomCartoonTheme,
} from '../data/cartoonThemePresets';
import { Language } from '../i18n';
import { formatNum, NumeralMode } from '../utils/numerals';
import { soundEngine } from '../utils/soundEngine';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import {
  AmbientDensity,
  AmbientEffectMode,
  AmbientParticlePrefs,
} from './AmbientParticleEngine';
import { loadTheme3dDepth, saveTheme3dDepth } from './ThemeAmbientOverlay';
import { DRAWER_SKINS, DrawerSkinId } from './ChalkboardLeftDock';

interface ThemePickerPopoverProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode?: NumeralMode;
  activeThemeId: InteractiveThemeId;
  onSelectTheme: (theme: InteractiveThemeDef) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  ambientColorFlow: boolean;
  onToggleAmbientColorFlow: () => void;
  motionEnabled: boolean;
  onToggleMotion: () => void;
  soundMuted: boolean;
  onToggleSoundMuted: () => void;
  themeAmbientAudioEnabled: boolean;
  onToggleThemeAmbientAudio: () => void;
  themeAudioVolume: number;
  onChangeThemeAudioVolume: (v: number) => void;
  backgroundOpacity?: number;
  onChangeBackgroundOpacity?: (opacity: number) => void;
  customThemes?: StoredCustomCartoonTheme[];
  onSaveCustomTheme?: (entry: StoredCustomCartoonTheme) => void;
  onDeleteCustomTheme?: (themeId: string) => void;
  onResetDefaultTheme?: () => void;
  ambientFxPrefs?: AmbientParticlePrefs;
  onUpdateAmbientFxPrefs?: (patch: Partial<AmbientParticlePrefs>) => void;
  resolvedAmbientEffect?: Exclude<AmbientEffectMode, 'auto'> | null;
  drawerSkin?: DrawerSkinId;
  onSelectDrawerSkin?: (skin: DrawerSkinId) => void;
}

export const ThemePickerPopover: React.FC<ThemePickerPopoverProps> = ({
  visible,
  onClose,
  language,
  numeralMode = 'western',
  activeThemeId,
  onSelectTheme,
  darkMode,
  onToggleDarkMode,
  ambientColorFlow,
  onToggleAmbientColorFlow,
  motionEnabled,
  onToggleMotion,
  soundMuted,
  onToggleSoundMuted,
  themeAmbientAudioEnabled,
  onToggleThemeAmbientAudio,
  themeAudioVolume,
  onChangeThemeAudioVolume,
  backgroundOpacity = 1,
  onChangeBackgroundOpacity,
  customThemes = [],
  onSaveCustomTheme,
  onDeleteCustomTheme,
  onResetDefaultTheme,
  ambientFxPrefs,
  onUpdateAmbientFxPrefs,
  resolvedAmbientEffect = null,
  drawerSkin = 'auto',
  onSelectDrawerSkin,
}) => {
  const isAr = language === 'ar';
  const [aiOpen, setAiOpen] = useState(false);
  const [characterInput, setCharacterInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [previewEntry, setPreviewEntry] = useState<StoredCustomCartoonTheme | null>(null);
  const [previewDark, setPreviewDark] = useState<boolean>(darkMode);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [depth3dEnabled, setDepth3dEnabled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? loadTheme3dDepth() : true
  );

  const handleToggle3dDepth = () => {
    const next = !depth3dEnabled;
    setDepth3dEnabled(next);
    saveTheme3dDepth(next);
    soundEngine.playClick();
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!depth3dEnabled || !motionEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = ((nx - 0.5) * 14).toFixed(2);
    const rx = ((0.5 - ny) * 12).toFixed(2);
    e.currentTarget.style.setProperty('--rx', `${rx}deg`);
    e.currentTarget.style.setProperty('--ry', `${ry}deg`);
    e.currentTarget.style.setProperty('--tz', '8px');
    e.currentTarget.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--glint', '1');
  };

  const handleCardPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
    e.currentTarget.style.setProperty('--tz', '0px');
    e.currentTarget.style.setProperty('--glint', '0');
  };

  const panel = useFloatingPanel({
    panelId: 'theme_picker_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: isAr,
    minWidth: 300,
    minHeight: 200,
    maxWidthCap: 1080,
    visible,
  });

  if (!visible) return null;

  const customThemeDefs = customThemes.map((c) => c.theme);
  const allThemes = [...INTERACTIVE_THEMES, ...customThemeDefs];
  const customIdSet = new Set(customThemeDefs.map((t) => t.id));
  const customEntryById = new Map(customThemes.map((c) => [c.theme.id, c]));

  const activeDef = allThemes.find((t) => t.id === activeThemeId) || INTERACTIVE_THEMES[0];
  const activePal = darkMode ? activeDef.night : activeDef.day;
  const themedCount = INTERACTIVE_THEMES.length - 1 + customThemeDefs.length;
  const volPct = Math.round(Math.max(0, Math.min(1, themeAudioVolume)) * 100);
  const bgOpacityPct = Math.round(Math.max(0, Math.min(1, backgroundOpacity)) * 100);

  const showNotice = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(null), 2800);
  };

  const handleGenerateCartoonTheme = async (overrideName?: string) => {
    const query = (overrideName ?? characterInput).trim();
    if (!query) {
      showNotice(isAr ? 'اكتبي اسم شخصية كرتونية أو فيلم أولاً' : 'Enter a character or movie name first');
      return;
    }
    if (overrideName) setCharacterInput(overrideName);
    setGenerating(true);
    setPreviewDark(darkMode);
    soundEngine.playClick();

    // 1. Instant built-in presets check
    const preset = findCartoonPresetByName(query);
    if (preset) {
      const bp: CartoonThemeBlueprint = { ...preset, characterName: query };
      const theme = blueprintToInteractiveTheme(bp);
      setPreviewEntry({ blueprint: bp, theme, createdAt: Date.now() });
      setGenerating(false);
      soundEngine.playStar();
      return;
    }

    // 2. Try server-side Gemini API endpoint
    try {
      const resp = await fetch('/api/ai/generate-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterName: query }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { blueprint?: Partial<CartoonThemeBlueprint> };
        if (data?.blueprint) {
          const bp = normalizeBlueprint(data.blueprint, query, 'ai');
          const theme = blueprintToInteractiveTheme(bp);
          setPreviewEntry({ blueprint: bp, theme, createdAt: Date.now() });
          setGenerating(false);
          soundEngine.playStar();
          return;
        }
      }
    } catch {
      // Fall through to deterministic smart palette fallback
    }

    // 3. Deterministic smart keyword/hash fallback (honestly badged as Smart Palette)
    const fallbackBp = generateFallbackCartoonTheme(query);
    const theme = blueprintToInteractiveTheme(fallbackBp);
    setPreviewEntry({ blueprint: fallbackBp, theme, createdAt: Date.now() });
    setGenerating(false);
    soundEngine.playStar();
  };

  const handleApplyAndSavePreview = (saveToList: boolean) => {
    if (!previewEntry) return;
    if (saveToList) {
      onSaveCustomTheme?.(previewEntry);
    }
    onSelectTheme(previewEntry.theme);
    soundEngine.playCheck();
    showNotice(
      saveToList
        ? isAr
          ? `تم حفظ وتطبيق ثيم "${previewEntry.theme.nameAr}" بنجاح ✨`
          : `Saved & applied "${previewEntry.theme.nameEn}" theme ✨`
        : isAr
        ? `تم تطبيق معاينة ثيم "${previewEntry.theme.nameAr}" ✨`
        : `Applied "${previewEntry.theme.nameEn}" preview ✨`
    );
  };

  const popoverNode = (
    <div
      ref={panel.containerRef}
      style={panel.getFloatingStyle({ baseTransformX: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className="fixed bottom-20 left-1/2 w-[95vw] max-w-[95vw] md:max-w-2xl flex flex-col"
    >
      <div
        className={`relative animate-ui-pop ${activeDef.uiRadiusClass} backdrop-blur-2xl shadow-[0_22px_55px_-12px_rgba(15,23,42,0.36)] border-2 flex flex-col overflow-hidden ${
          panel.collapsed ? 'h-auto' : panel.size.height != null || panel.maximized ? 'h-full' : 'max-h-[85vh]'
        }`}
        style={{
          backgroundColor: activePal.surfaceSolid,
          borderColor: activePal.borderColor,
          color: activePal.textPrimary,
        }}
      >
        {/* Header Bar */}
        <div
          onPointerDown={(e) => panel.startDrag(e)}
          onDoubleClick={panel.toggleMaximized}
          className="flex items-center justify-between gap-2 px-4 py-3 border-b cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
          style={{ borderColor: activePal.borderColor }}
          title={isAr ? 'اسحب لتحريك القائمة (نقر مزدوج للتكبير)' : 'Drag to move (double-click to maximize)'}
        >
          <div className="flex items-center gap-2 min-w-0">
            <GripVertical className="w-4 h-4 opacity-50 shrink-0" />
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
              style={{ background: activePal.toolbarActiveGrad, color: activePal.accentForeground }}
            >
              <Palette className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold truncate">
                {isAr
                  ? `الثيمات التفاعلية بالصوت والصورة (${themedCount} ثيماً)`
                  : `Interactive Audio-Visual Themes (${themedCount})`}
              </h2>
              {!panel.collapsed && (
                <p className="text-[11px] opacity-75 truncate">
                  {isAr
                    ? 'حركة تفاعلية باللمس ومطر وثلوج وأمواج · صوت طبيعي تلقائي وأختام مخصصة'
                    : 'Interactive rain, snow, waves & foliage · Auto ambient audio & custom stamps'}
                </p>
              )}
            </div>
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
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">

        {/* Independent Quick Controls Row */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="grid grid-cols-2 sm:grid-cols-6 gap-2 mb-3.5"
        >
          {/* Day / Night Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="px-2 py-2 rounded-2xl border text-[11px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95"
            style={{
              backgroundColor: darkMode ? activePal.accentSoft : activePal.surfaceSubtle,
              borderColor: darkMode ? activePal.accent : activePal.borderColor,
              color: darkMode ? activePal.accentSoftText : activePal.textPrimary,
            }}
          >
            {darkMode ? <Moon className="w-3.5 h-3.5 shrink-0" /> : <Sun className="w-3.5 h-3.5 shrink-0" />}
            <span>{darkMode ? (isAr ? 'ليلي' : 'Night') : isAr ? 'نهاري' : 'Day'}</span>
          </button>

          {/* Gradual 10s Background Color Transition */}
          <button
            type="button"
            onClick={onToggleAmbientColorFlow}
            className="px-2 py-2 rounded-2xl border text-[11px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95"
            style={{
              backgroundColor: ambientColorFlow ? activePal.accentSoft : activePal.surfaceSubtle,
              borderColor: ambientColorFlow ? activePal.accent : activePal.borderColor,
              color: ambientColorFlow ? activePal.accentSoftText : activePal.textPrimary,
            }}
            title={isAr ? 'تدرج لوني هادئ كل ١٠ ثوانٍ في الخلفية' : 'Smooth 10s ambient color transitions'}
          >
            <Waves className="w-3.5 h-3.5 shrink-0" />
            <span>{isAr ? 'تدرج ١٠ث' : '10s Flow'}</span>
          </button>

          {/* Edge & Weather Motion Toggle */}
          <button
            type="button"
            onClick={onToggleMotion}
            className="px-2 py-2 rounded-2xl border text-[11px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95"
            style={{
              backgroundColor: motionEnabled ? activePal.accentSoft : activePal.surfaceSubtle,
              borderColor: motionEnabled ? activePal.accent : activePal.borderColor,
              color: motionEnabled ? activePal.accentSoftText : activePal.textPrimary,
            }}
            title={isAr ? 'تشغيل/إيقاف الحركة التفاعلية في الخلفية' : 'Toggle animated background motion'}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{motionEnabled ? (isAr ? 'الحركة تعمل' : 'Motion On') : isAr ? 'الحركة متوقفة' : 'Motion Off'}</span>
          </button>

          {/* 3D Depth & Parallax Toggle */}
          <button
            type="button"
            onClick={handleToggle3dDepth}
            className="px-2 py-2 rounded-2xl border text-[11px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95"
            style={{
              backgroundColor: depth3dEnabled && motionEnabled ? activePal.accentSoft : activePal.surfaceSubtle,
              borderColor: depth3dEnabled && motionEnabled ? activePal.accent : activePal.borderColor,
              color: depth3dEnabled && motionEnabled ? activePal.accentSoftText : activePal.textPrimary,
            }}
            title={
              isAr
                ? 'تفعيل/إيقاف عمق وتفاعل 3D للثيمات والبطاقات'
                : 'Toggle interactive 3D depth & parallax for themes'
            }
          >
            <Box className="w-3.5 h-3.5 shrink-0" />
            <span>{depth3dEnabled ? (isAr ? 'عمق 3D' : '3D On') : isAr ? 'بدون 3D' : '3D Off'}</span>
          </button>

          {/* Auto Nature / Music Audio Sync Toggle */}
          <button
            type="button"
            onClick={onToggleThemeAmbientAudio}
            className="px-2 py-2 rounded-2xl border text-[11px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95"
            style={{
              backgroundColor: themeAmbientAudioEnabled ? activePal.accentSoft : activePal.surfaceSubtle,
              borderColor: themeAmbientAudioEnabled ? activePal.accent : activePal.borderColor,
              color: themeAmbientAudioEnabled ? activePal.accentSoftText : activePal.textPrimary,
            }}
            title={
              isAr
                ? 'تشغيل صوت الطبيعة أو الموسيقى المرافقة للثيم تلقائياً'
                : 'Auto-play matching ambient nature/music track with theme'
            }
          >
            <Headphones className="w-3.5 h-3.5 shrink-0" />
            <span>{themeAmbientAudioEnabled ? (isAr ? 'صوت الثيم' : 'Theme Audio') : isAr ? 'بدون خلفية' : 'No Ambient'}</span>
          </button>

          {/* Sound Effects Mute/Unmute Toggle */}
          <button
            type="button"
            onClick={onToggleSoundMuted}
            className="px-2 py-2 rounded-2xl border text-[11px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95"
            style={{
              backgroundColor: !soundMuted ? activePal.accentSoft : activePal.surfaceSubtle,
              borderColor: !soundMuted ? activePal.accent : activePal.borderColor,
              color: !soundMuted ? activePal.accentSoftText : activePal.textPrimary,
            }}
            title={isAr ? 'كتم أو تشغيل المؤثرات الصوتية للثيم والسبورة' : 'Mute or unmute theme & board sound effects'}
          >
            {soundMuted ? <VolumeX className="w-3.5 h-3.5 shrink-0 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 shrink-0" />}
            <span>{soundMuted ? (isAr ? 'الصوت مكتوم' : 'Muted') : isAr ? 'الصوت مفعّل' : 'Sound On'}</span>
          </button>
        </div>

        {/* Quick Drawer Skin / Style Selector (linked to unified collapsible side drawer) */}
        {onSelectDrawerSkin && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="mb-3.5 px-3 py-2.5 rounded-2xl border space-y-2"
            style={{
              backgroundColor: activePal.surfaceSubtle,
              borderColor: activePal.borderColor,
              color: activePal.textPrimary,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold">
                <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: activePal.accent }} />
                <span>{isAr ? 'شكل الدرج الجانبي للأدوات' : 'Side Drawer Skin / Style'}</span>
              </div>
              <span className="text-[10px] font-bold opacity-75">
                {isAr ? 'يُحفظ تلقائياً' : 'Auto-saved'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {DRAWER_SKINS.map((sk) => {
                const selected = drawerSkin === sk.id;
                return (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectDrawerSkin(sk.id);
                    }}
                    style={{
                      backgroundColor: selected ? activePal.accentSoft : activePal.surfaceSolid,
                      borderColor: selected ? activePal.accent : activePal.borderColor,
                      color: selected ? activePal.accentSoftText : activePal.textPrimary,
                    }}
                    className={`px-2 py-1 rounded-xl border text-[10.5px] font-extrabold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                      selected ? 'ring-1 ring-amber-300 shadow-xs' : 'hover:opacity-90'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ background: sk.swatch }}
                    />
                    <span>{isAr ? sk.ar : sk.en}</span>
                    {selected && <Check className="w-3 h-3 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Theme Sound Volume Slider Bar */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="mb-3.5 px-3 py-2.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3"
          style={{
            backgroundColor: activePal.surfaceSubtle,
            borderColor: activePal.borderColor,
            color: activePal.textPrimary,
          }}
        >
          <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-extrabold">
              {volPct === 0 || soundMuted ? (
                <VolumeX className="w-4 h-4 text-rose-500 shrink-0" />
              ) : volPct < 45 ? (
                <Volume1 className="w-4 h-4 shrink-0" style={{ color: activePal.accent }} />
              ) : (
                <Volume2 className="w-4 h-4 shrink-0" style={{ color: activePal.accent }} />
              )}
              <span>{isAr ? 'درجة صوت الثيم' : 'Theme Sound Volume'}</span>
            </div>
            <span
              className="sm:hidden px-2 py-0.5 rounded-lg text-[11px] font-extrabold font-mono-num tabular-nums"
              style={{ backgroundColor: activePal.accentSoft, color: activePal.accentSoftText }}
            >
              {formatNum(volPct, numeralMode)}%
            </span>
          </div>

          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <input
              type="range"
              min={0}
              max={100}
              value={volPct}
              aria-label={isAr ? 'درجة صوت الثيم' : 'Theme sound volume'}
              onChange={(e) => onChangeThemeAudioVolume(Number(e.target.value) / 100)}
              className="w-full h-2 rounded-lg cursor-pointer"
              style={{ accentColor: activePal.accent }}
            />
            <span
              className="hidden sm:inline-flex px-2 py-0.5 rounded-lg text-[11px] font-extrabold font-mono-num tabular-nums shrink-0"
              style={{ backgroundColor: activePal.accentSoft, color: activePal.accentSoftText }}
            >
              {formatNum(volPct, numeralMode)}%
            </span>
            <button
              type="button"
              onClick={() => soundEngine.playThemePreview(activeThemeId)}
              className="px-2 py-1 rounded-xl border text-[11px] font-bold flex items-center gap-1 shrink-0 transition-transform active:scale-95"
              style={{
                backgroundColor: activePal.surfaceSolid,
                borderColor: activePal.borderColor,
                color: activePal.accent,
              }}
              title={isAr ? 'معاينة نغمة الثيم الحالي بالدرجة المحددة' : 'Test active theme chime at this volume'}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">{isAr ? 'تجربة' : 'Test'}</span>
            </button>
          </div>

          {soundMuted && (
            <span className="text-[10px] font-bold text-rose-500 shrink-0">
              {isAr ? 'الصوت العام مكتوم' : 'Master muted'}
            </span>
          )}
        </div>

        {/* Background Transparency / Opacity Slider Bar */}
        {onChangeBackgroundOpacity && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="mb-3.5 px-3 py-2.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3"
            style={{
              backgroundColor: activePal.surfaceSubtle,
              borderColor: activePal.borderColor,
              color: activePal.textPrimary,
            }}
          >
            <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
              <div className="flex items-center gap-1.5 text-xs font-extrabold">
                <Contrast className="w-4 h-4 shrink-0" style={{ color: activePal.accent }} />
                <span>{isAr ? 'شفافية الخلفية' : 'Background Opacity'}</span>
              </div>
              <span
                className="sm:hidden px-2 py-0.5 rounded-lg text-[11px] font-extrabold font-mono-num tabular-nums"
                style={{ backgroundColor: activePal.accentSoft, color: activePal.accentSoftText }}
              >
                {formatNum(bgOpacityPct, numeralMode)}%
              </span>
            </div>

            <div className="flex items-center gap-2 flex-1 min-w-0">
              <input
                type="range"
                min={0}
                max={100}
                value={bgOpacityPct}
                aria-label={isAr ? 'شفافية الخلفية' : 'Background opacity'}
                onChange={(e) => onChangeBackgroundOpacity(Number(e.target.value) / 100)}
                className="w-full h-2 rounded-lg cursor-pointer"
                style={{ accentColor: activePal.accent }}
              />
              <span
                className="hidden sm:inline-flex px-2 py-0.5 rounded-lg text-[11px] font-extrabold font-mono-num tabular-nums shrink-0"
                style={{ backgroundColor: activePal.accentSoft, color: activePal.accentSoftText }}
              >
                {formatNum(bgOpacityPct, numeralMode)}%
              </span>
              <div className="hidden xs:flex items-center gap-1 shrink-0">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onChangeBackgroundOpacity(pct / 100);
                    }}
                    className="px-1.5 py-0.5 rounded-lg border text-[10px] font-extrabold font-mono-num transition-transform active:scale-95"
                    style={{
                      backgroundColor: bgOpacityPct === pct ? activePal.accent : activePal.surfaceSolid,
                      borderColor: bgOpacityPct === pct ? activePal.accent : activePal.borderColor,
                      color: bgOpacityPct === pct ? activePal.accentForeground : activePal.textPrimary,
                    }}
                  >
                    {formatNum(pct, numeralMode)}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Interactive Ambient Effects (Canvas Particle Engine) Controls */}
        {ambientFxPrefs && onUpdateAmbientFxPrefs && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="mb-3.5 px-3 py-2.5 rounded-2xl border space-y-2.5"
            style={{
              backgroundColor: activePal.surfaceSubtle,
              borderColor: ambientFxPrefs.enabled ? activePal.accent : activePal.borderColor,
              color: activePal.textPrimary,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold">
                <Sparkles className="w-4 h-4 shrink-0" style={{ color: activePal.accent }} />
                <span>
                  {isAr ? 'السمات التفاعلية الغامرة (تأثيرات الجو)' : 'Immersive Ambient Effects'}
                </span>
                {ambientFxPrefs.enabled && resolvedAmbientEffect && (
                  <span
                    className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md"
                    style={{ backgroundColor: activePal.accentSoft, color: activePal.accentSoftText }}
                  >
                    {resolvedAmbientEffect === 'rain'
                      ? isAr ? 'مطر' : 'Rain'
                      : resolvedAmbientEffect === 'snow'
                      ? isAr ? 'ثلج' : 'Snow'
                      : resolvedAmbientEffect === 'desert'
                      ? isAr ? 'رمال' : 'Desert'
                      : resolvedAmbientEffect === 'autumn'
                      ? isAr ? 'خريف' : 'Autumn'
                      : resolvedAmbientEffect === 'space'
                      ? isAr ? 'فضاء' : 'Space'
                      : isAr ? 'محيط' : 'Ocean'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onToggleThemeAmbientAudio();
                  }}
                  className="px-2 py-1 rounded-xl border text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor:
                      themeAmbientAudioEnabled && !soundMuted ? activePal.accentSoft : activePal.surfaceSolid,
                    borderColor:
                      themeAmbientAudioEnabled && !soundMuted ? activePal.accent : activePal.borderColor,
                    color:
                      themeAmbientAudioEnabled && !soundMuted ? activePal.accentSoftText : activePal.textPrimary,
                  }}
                  title={isAr ? 'تشغيل/كتم صوت المطر والجو التفاعلي' : 'Toggle ambient rain/scene audio'}
                >
                  {soundMuted || !themeAmbientAudioEnabled ? (
                    <VolumeX className="w-3 h-3 text-rose-500" />
                  ) : (
                    <Volume2 className="w-3 h-3" />
                  )}
                  <span>{isAr ? 'صوت الجو' : 'FX Audio'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateAmbientFxPrefs({ enabled: !ambientFxPrefs.enabled });
                  }}
                  className="px-2.5 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer transition-transform active:scale-95"
                  style={{
                    backgroundColor: ambientFxPrefs.enabled ? activePal.accent : activePal.surfaceSolid,
                    borderColor: ambientFxPrefs.enabled ? activePal.accent : activePal.borderColor,
                    color: ambientFxPrefs.enabled ? activePal.accentForeground : activePal.textPrimary,
                  }}
                >
                  {ambientFxPrefs.enabled ? (isAr ? 'مفعّلة' : 'On') : isAr ? 'موقوفة' : 'Off'}
                </button>
              </div>
            </div>

            {ambientFxPrefs.enabled && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1.5 border-t" style={{ borderColor: activePal.borderColor }}>
                {/* Mode Pills */}
                <div className="flex items-center gap-1 flex-wrap">
                  {(
                    [
                      { id: 'auto', ar: 'تلقائي', en: 'Auto', icon: '✨' },
                      { id: 'rain', ar: 'مطر', en: 'Rain', icon: '🌧️' },
                      { id: 'snow', ar: 'ثلج', en: 'Snow', icon: '❄️' },
                      { id: 'desert', ar: 'رمال', en: 'Sand', icon: '🏜️' },
                      { id: 'autumn', ar: 'خريف', en: 'Leaves', icon: '🍂' },
                      { id: 'space', ar: 'فضاء', en: 'Space', icon: '🌠' },
                      { id: 'ocean', ar: 'محيط', en: 'Ocean', icon: '🫧' },
                    ] as Array<{ id: AmbientEffectMode; ar: string; en: string; icon: string }>
                  ).map((m) => {
                    const active = ambientFxPrefs.mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateAmbientFxPrefs({ mode: m.id });
                        }}
                        className="px-2 py-0.5 rounded-lg border text-[10px] font-extrabold flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
                        style={{
                          backgroundColor: active ? activePal.accent : activePal.surfaceSolid,
                          borderColor: active ? activePal.accent : activePal.borderColor,
                          color: active ? activePal.accentForeground : activePal.textPrimary,
                        }}
                      >
                        <span>{m.icon}</span>
                        <span>{isAr ? m.ar : m.en}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Density Selector */}
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] font-bold opacity-75 me-0.5">
                    {isAr ? 'الكثافة:' : 'Density:'}
                  </span>
                  {(
                    [
                      { id: 'light', ar: 'خفيف', en: 'Low' },
                      { id: 'medium', ar: 'متوسط', en: 'Med' },
                      { id: 'heavy', ar: 'كثيف', en: 'High' },
                    ] as Array<{ id: AmbientDensity; ar: string; en: string }>
                  ).map((d) => {
                    const active = ambientFxPrefs.density === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateAmbientFxPrefs({ density: d.id });
                        }}
                        className="px-2 py-0.5 rounded-lg border text-[10px] font-extrabold cursor-pointer"
                        style={{
                          backgroundColor: active ? activePal.accentSoft : activePal.surfaceSolid,
                          borderColor: active ? activePal.accent : activePal.borderColor,
                          color: active ? activePal.accentSoftText : activePal.textPrimary,
                        }}
                      >
                        {isAr ? d.ar : d.en}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI Cartoon Character Theme Generator Section */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="mb-3.5 rounded-2xl border-2 overflow-hidden transition-all"
          style={{
            borderColor: aiOpen ? activePal.accent : activePal.borderColor,
            backgroundColor: activePal.surfaceSubtle,
          }}
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setAiOpen((v) => !v);
              }}
              className="flex-1 flex items-center gap-2 text-start cursor-pointer min-w-0"
            >
              <span
                className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
                style={{ background: activePal.toolbarActiveGrad, color: activePal.accentForeground }}
              >
                <Wand2 className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black truncate">
                  {isAr ? 'ثيم شخصية كرتونية (AI)' : 'Cartoon Character Theme (AI)'}
                </div>
                <div className="text-[10px] opacity-75 truncate">
                  {isAr
                    ? 'اكتبي اسم أي شخصية أو فيلم (Ladybug، Elsa، سبايدر مان...) لتوليد ثيم كامل متناسق'
                    : 'Type any character or movie name to generate a custom high-contrast theme'}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              {onResetDefaultTheme && activeThemeId !== 'default' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onResetDefaultTheme();
                    showNotice(isAr ? 'تمت إعادة التعيين للثيم الافتراضي' : 'Reset to default theme');
                  }}
                  className="px-2 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:opacity-90"
                  style={{
                    backgroundColor: activePal.surfaceSolid,
                    borderColor: activePal.borderColor,
                    color: activePal.textPrimary,
                  }}
                  title={isAr ? 'إعادة التعيين للثيم الافتراضي' : 'Reset to default theme'}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">{isAr ? 'افتراضي' : 'Default'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setAiOpen((v) => !v)}
                className="px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer"
                style={{
                  backgroundColor: aiOpen ? activePal.accent : activePal.surfaceSolid,
                  color: aiOpen ? activePal.accentForeground : activePal.accent,
                }}
              >
                {aiOpen ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'فتح المولّد' : 'Open'}
              </button>
            </div>
          </div>

          {aiOpen && (
            <div
              className="px-3 pb-3 pt-2 border-t space-y-2.5"
              style={{ borderColor: activePal.borderColor, backgroundColor: activePal.surfaceSolid }}
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={characterInput}
                  onChange={(e) => setCharacterInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleGenerateCartoonTheme();
                    }
                  }}
                  placeholder={isAr ? 'مثال: Ladybug، Cat Noir، Elsa، Anna، سبونج بوب...' : 'e.g., Ladybug, Cat Noir, Elsa, Anna...'}
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold outline-none"
                  style={{
                    backgroundColor: activePal.surfaceSubtle,
                    borderColor: activePal.borderColor,
                    color: activePal.textPrimary,
                  }}
                />
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => void handleGenerateCartoonTheme()}
                  className="px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer transition-transform active:scale-95 disabled:opacity-60"
                  style={{
                    background: activePal.toolbarActiveGrad,
                    color: activePal.accentForeground,
                  }}
                >
                  {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>{isAr ? 'توليد الثيم' : 'Generate'}</span>
                </button>
              </div>

              {/* Quick Suggestions */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {['Ladybug', 'Cat Noir', 'Elsa', 'Anna', 'Spider-Man', 'Barbie', 'SpongeBob', 'Simba'].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => void handleGenerateCartoonTheme(name)}
                    className="px-2 py-0.5 rounded-full border text-[10px] font-bold cursor-pointer hover:scale-105 transition-transform"
                    style={{
                      backgroundColor: activePal.surfaceSubtle,
                      borderColor: activePal.borderColor,
                      color: activePal.textPrimary,
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>

              {/* Live Preview Card */}
              {previewEntry && (() => {
                const pPal = previewDark ? previewEntry.theme.night : previewEntry.theme.day;
                const bp = previewEntry.blueprint;
                const sourceLabel =
                  bp.source === 'ai'
                    ? isAr ? 'مولّد بالذكاء الاصطناعي' : 'AI Generated'
                    : bp.source === 'preset'
                    ? isAr ? 'فوري من القاموس' : 'Instant Preset'
                    : isAr ? 'ذكي تلقائي' : 'Smart Palette';
                return (
                  <div
                    className="rounded-2xl border-2 p-3 space-y-2.5 shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, ${pPal.boardGradStops[0]} 0%, ${pPal.boardGradStops[1]} 55%, ${pPal.boardGradStops[2]} 100%)`,
                      borderColor: pPal.accent,
                      color: pPal.textPrimary,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-2xl">{bp.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-black flex items-center gap-1.5 flex-wrap">
                            <span className="truncate">{bp.characterName}</span>
                            {bp.franchise && (
                              <span
                                className="text-[9px] font-black px-1.5 py-0.5 rounded-md"
                                style={{ backgroundColor: pPal.accentSoft, color: pPal.accentSoftText }}
                              >
                                {bp.franchise}
                              </span>
                            )}
                            <span
                              className="text-[9px] font-bold px-1.5 py-0.5 rounded-md border"
                              style={{ borderColor: pPal.accent, color: pPal.accent }}
                            >
                              {sourceLabel}
                            </span>
                          </div>
                          <div className="text-[11px] font-bold opacity-85">
                            {isAr
                              ? `معاينة التباين: ١٢٣ · ${formatNum(123, numeralMode)} · ABC`
                              : `Contrast preview: ${formatNum(123, numeralMode)} · أ ب ج · ABC`}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewDark((d) => !d)}
                          className="p-1.5 rounded-lg border cursor-pointer"
                          style={{ borderColor: pPal.borderColor, backgroundColor: pPal.surfaceSolid, color: pPal.textPrimary }}
                          title={isAr ? 'معاينة النهاري/الليلي' : 'Toggle Day/Night preview'}
                        >
                          {previewDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                        </button>
                        {bp.motifEmojis.map((m, i) => (
                          <span key={i} className="text-base">{m}</span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        {previewEntry.theme.swatchColors.map((sw, idx) => (
                          <span
                            key={idx}
                            className="w-5 h-5 rounded-full border border-black/20 shadow-2xs"
                            style={{ backgroundColor: sw }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleApplyAndSavePreview(false)}
                          className="px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold cursor-pointer"
                          style={{
                            backgroundColor: pPal.surfaceSolid,
                            borderColor: pPal.accent,
                            color: pPal.textPrimary,
                          }}
                        >
                          {isAr ? 'معاينة وتطبيق' : 'Apply Preview'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyAndSavePreview(true)}
                          className="px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer shadow-xs"
                          style={{
                            background: pPal.toolbarActiveGrad,
                            color: pPal.accentForeground,
                          }}
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{isAr ? 'حفظ في سماتي' : 'Save to My Themes'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {feedbackMsg && (
            <div
              className="px-3 py-1.5 text-[11px] font-extrabold text-center border-t"
              style={{
                backgroundColor: activePal.accentSoft,
                color: activePal.accentSoftText,
                borderColor: activePal.borderColor,
              }}
            >
              {feedbackMsg}
            </div>
          )}
        </div>

        {/* Themes Grid */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {allThemes.map((theme) => {
            const isSelected = theme.id === activeThemeId;
            const isCustom = customIdSet.has(theme.id);
            const customMeta = isCustom ? customEntryById.get(theme.id)?.blueprint : undefined;
            const palette = darkMode ? theme.night : theme.day;
            const [g0, g1, g2] = palette.boardGradStops;
            const boardPreviewBg =
              theme.id === 'sunny-farmstead'
                ? `linear-gradient(180deg, ${g0} 0%, ${g1} 68%, #4ADE80 100%)`
                : theme.id === 'ocean-waves'
                ? `linear-gradient(180deg, ${g0} 0%, ${g1} 62%, #06B6D4 100%)`
                : `linear-gradient(135deg, ${g0} 0%, ${g1} 52%, ${g2} 100%)`;

            return (
              <div
                key={theme.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectTheme(theme)}
                onPointerMove={handleCardPointerMove}
                onPointerLeave={handleCardPointerLeave}
                onPointerCancel={handleCardPointerLeave}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTheme(theme);
                  }
                }}
                className={`theme-3d-card group relative ${theme.uiRadiusClass === 'rounded-[32px]' ? 'rounded-3xl' : 'rounded-2xl'} border-2 p-2.5 text-start cursor-pointer active:scale-[0.985] flex items-center gap-3`}
                style={{
                  background: boardPreviewBg,
                  borderColor: isSelected ? palette.accent : palette.borderColor,
                  color: palette.textPrimary,
                  boxShadow: isSelected
                    ? `0 12px 28px -8px ${palette.accent}75, inset 0 0 0 1px ${palette.accent}44`
                    : `0 6px 16px -6px rgba(15,23,42,0.16)`,
                }}
              >
                {/* Miniature Whiteboard Scene Preview Card */}
                <div
                  className={`${depth3dEnabled && motionEnabled ? 'theme-3d-card-pop' : ''} relative w-16 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 overflow-hidden shadow-sm border-2`}
                  style={{
                    background: boardPreviewBg,
                    borderColor: palette.frameOuterColor !== 'transparent' ? palette.frameOuterColor : palette.borderColor,
                  }}
                >
                  {theme.id === 'cloud-rainbow' && (
                    <span
                      className="absolute top-0 inset-x-0 h-1.5"
                      style={{
                        background: 'linear-gradient(90deg,#F43F5E,#FACC15,#4ADE80,#38BDF8,#A855F7)',
                      }}
                    />
                  )}
                  {theme.id === 'fun-carnival' && (
                    <span
                      className="absolute top-0 inset-x-0 h-1.5"
                      style={{
                        background: 'repeating-linear-gradient(90deg,#F43F5E 0 6px,#FACC15 6px 12px,#06B6D4 12px 18px)',
                      }}
                    />
                  )}
                  {theme.id === 'aurora-borealis' && (
                    <span
                      className="absolute top-0 inset-x-0 h-4 opacity-80 blur-[2px]"
                      style={{ background: 'linear-gradient(90deg,transparent,#10B981,#8B5CF6,transparent)' }}
                    />
                  )}
                  {(theme.id === 'rainy-window' || theme.id === 'thunder-storm') && (
                    <span
                      className="absolute inset-0 opacity-35"
                      style={{
                        background:
                          'repeating-linear-gradient(115deg, transparent 0 7px, rgba(56,189,248,0.55) 7px 8.5px)',
                      }}
                    />
                  )}
                  {(theme.id === 'golden-oasis' || theme.id === 'sunny-farmstead' || theme.id === 'snowy-winter') && (
                    <span
                      className="absolute bottom-0 inset-x-0 h-2.5 opacity-80"
                      style={{
                        backgroundColor:
                          theme.id === 'golden-oasis'
                            ? '#D97706'
                            : theme.id === 'snowy-winter'
                            ? '#FFFFFF'
                            : '#22C55E',
                        borderTopLeftRadius: '100%',
                        borderTopRightRadius: '60%',
                      }}
                    />
                  )}
                  <span
                    className={`${depth3dEnabled && motionEnabled ? 'theme-3d-card-emoji' : ''} relative z-10 drop-shadow-sm`}
                    style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.2))' }}
                  >
                    {theme.emoji}
                  </span>
                </div>

                {/* Theme Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs sm:text-sm font-extrabold truncate">
                      {isAr ? theme.nameAr : theme.nameEn}
                    </span>
                    {isCustom && (
                      <span
                        className="inline-flex items-center text-[9px] font-black px-1.5 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: palette.accentSoft,
                          color: palette.accentSoftText,
                          borderColor: palette.accent,
                        }}
                      >
                        {customMeta?.source === 'ai'
                          ? 'AI'
                          : customMeta?.franchise || (isAr ? 'مخصص' : 'Custom')}
                      </span>
                    )}
                    {theme.id.endsWith('-3d') && (
                      <span
                        className="inline-flex items-center text-[9px] font-black px-1.5 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: palette.accent,
                          color: palette.accentForeground,
                          borderColor: palette.accent,
                        }}
                      >
                        3D
                      </span>
                    )}
                    {theme.ambientChannel && (
                      <span
                        className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md"
                        style={{
                          backgroundColor: palette.accentSoft,
                          color: palette.accentSoftText,
                        }}
                      >
                        <Headphones className="w-2.5 h-2.5" />
                        {isAr ? 'صوت + حركة' : 'Audio+FX'}
                      </span>
                    )}
                    {isSelected && (
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 shadow-xs"
                        style={{ backgroundColor: palette.accent, color: palette.accentForeground }}
                      >
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] truncate opacity-85 mt-0.5" style={{ color: palette.textMuted }}>
                    {isAr ? theme.descAr : theme.descEn}
                  </p>

                  {/* 3 Distinct Swatch Dots + Stamps Count */}
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <div className="flex items-center gap-1">
                      {theme.swatchColors.map((sw, idx) => (
                        <span
                          key={idx}
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shadow-2xs"
                          style={{ backgroundColor: sw }}
                        />
                      ))}
                    </div>
                    {theme.stamps.length > 0 && (
                      <span className="text-[10px] font-bold opacity-80 whitespace-nowrap">
                        {isAr ? `· ${theme.stamps.length} أختام` : `· ${theme.stamps.length} stamps`}
                      </span>
                    )}
                  </div>
                </div>

                {/* Test Sound Chime + Delete Custom Button */}
                <div className="flex items-center gap-1 shrink-0">
                  {isCustom && onDeleteCustomTheme && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundEngine.playClick();
                        onDeleteCustomTheme(theme.id);
                      }}
                      className="p-2 rounded-xl border transition-colors hover:scale-105 text-rose-500 cursor-pointer"
                      style={{
                        backgroundColor: palette.surfaceSolid,
                        borderColor: palette.borderColor,
                      }}
                      title={isAr ? 'حذف الثيم المخصص' : 'Delete custom theme'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEngine.playThemePreview(theme.id);
                    }}
                    className="p-2 rounded-xl border transition-colors shrink-0 hover:scale-105"
                    style={{
                      backgroundColor: palette.surfaceSolid,
                      borderColor: palette.borderColor,
                      color: palette.accent,
                    }}
                    title={isAr ? `تجربة صوت: ${theme.sound.labelAr}` : `Preview sound: ${theme.sound.labelEn}`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
          </div>
        )}

        {!panel.collapsed && !panel.maximized && (
          <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(popoverNode, document.body) : popoverNode;
};
