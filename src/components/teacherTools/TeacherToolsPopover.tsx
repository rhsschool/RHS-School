import React, { useMemo, useState } from 'react';
import { Box, Briefcase, GripVertical, Search, Sparkles } from 'lucide-react';
import { Language } from '../../i18n';
import { useFloatingPanel } from '../../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from '../FloatingPanelWindow';
import { soundEngine } from '../../utils/soundEngine';
import { NumeralMode, formatNum } from '../../utils/numerals';
import {
  TEACHER_TOOL_SUBJECTS,
  TEACHER_TOOLS_CATALOG,
  TeacherSubjectId,
  TeacherToolItem,
} from './teacherToolsCatalog';

interface TeacherToolsPopoverProps {
  visible: boolean;
  onClose: () => void;
  language: Language;
  numeralMode: NumeralMode;
  onSpawnWidget: (payload: {
    toolId: string;
    titleAr: string;
    titleEn: string;
    icon: string;
    width: number;
    height: number;
    viewMode3d?: '2d' | 'split' | '3d';
  }) => void;
  onSpawnSticky: () => void;
  onToggleCalculator: () => void;
  onToggleCompass: () => void;
  onToggleRuler: () => void;
  onToggleProtractor: () => void;
  onToggleSetSquare: () => void;
  activeCalculator: boolean;
  activeCompass: boolean;
  activeRuler: boolean;
  activeProtractor: boolean;
  activeSetSquare: boolean;
}

export const TeacherToolsPopover: React.FC<TeacherToolsPopoverProps> = ({
  visible,
  onClose,
  language,
  numeralMode,
  onSpawnWidget,
  onSpawnSticky,
  onToggleCalculator,
  onToggleCompass,
  onToggleRuler,
  onToggleProtractor,
  onToggleSetSquare,
  activeCalculator,
  activeCompass,
  activeRuler,
  activeProtractor,
  activeSetSquare,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<TeacherSubjectId>('math');
  const [search, setSearch] = useState('');
  const [spawnIn3D, setSpawnIn3D] = useState(true);
  const isAr = language === 'ar';
  const panel = useFloatingPanel({
    panelId: 'teacher_tools_popover',
    tier: 'popover',
    anchorX: 'center',
    anchorY: 'bottom',
    rtl: isAr,
    minWidth: 340,
    minHeight: 220,
    maxWidthCap: 1120,
    visible,
  });

  const activeSubjectDef =
    TEACHER_TOOL_SUBJECTS.find((s) => s.id === selectedSubject) || TEACHER_TOOL_SUBJECTS[0];

  const visibleTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      return TEACHER_TOOLS_CATALOG.filter((t) => {
        const hay = `${t.titleAr} ${t.titleEn} ${t.descAr} ${t.descEn} ${t.keywords || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return TEACHER_TOOLS_CATALOG.filter((t) => t.subject === selectedSubject);
  }, [selectedSubject, search]);

  if (!visible) return null;

  const isToolActiveOnBoard = (item: TeacherToolItem): boolean => {
    if (item.launch === 'toggleCalculator') return activeCalculator;
    if (item.launch === 'toggleCompass') return activeCompass;
    if (item.launch === 'toggleRuler') return activeRuler;
    if (item.launch === 'toggleProtractor') return activeProtractor;
    if (item.launch === 'toggleSetSquare') return activeSetSquare;
    return false;
  };

  const launchTool = (item: TeacherToolItem) => {
    soundEngine.playCheck();
    switch (item.launch) {
      case 'toggleCalculator':
        onToggleCalculator();
        break;
      case 'toggleCompass':
        onToggleCompass();
        break;
      case 'toggleRuler':
        onToggleRuler();
        break;
      case 'toggleProtractor':
        onToggleProtractor();
        break;
      case 'toggleSetSquare':
        onToggleSetSquare();
        break;
      case 'spawnSticky':
        onSpawnSticky();
        onClose();
        break;
      case 'boardWidget':
      default:
        if (item.widgetToolId) {
          onSpawnWidget({
            toolId: item.widgetToolId,
            titleAr: item.titleAr,
            titleEn: item.titleEn,
            icon: item.icon,
            width: spawnIn3D ? Math.max(700, item.defaultWidth || 580) : item.defaultWidth || 580,
            height: spawnIn3D ? Math.max(460, item.defaultHeight || 440) : item.defaultHeight || 440,
            viewMode3d: spawnIn3D ? 'split' : '2d',
          });
          onClose();
        }
        break;
    }
  };

  return (
    <div
      ref={panel.containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={panel.getFloatingStyle({ baseTransformX: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed bottom-20 left-1/2 w-[96vw] max-w-4xl ${
        panel.collapsed ? 'h-auto' : panel.size.height == null && !panel.maximized ? 'h-[74dvh] max-h-[640px]' : ''
      } flex flex-col rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-2 border-emerald-300 dark:border-emerald-800 shadow-[0_24px_65px_-12px_rgba(15,23,42,0.38)] overflow-hidden animate-ui-pop`}
    >
      {/* Header */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.toggleMaximized}
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-emerald-50 via-sky-50 to-indigo-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 border-b border-slate-200 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Briefcase className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">
              {isAr ? 'أدوات المعلم التفاعلية لكل المواد' : 'Teacher Subject Interactive Tools'}
            </h3>
            {!panel.collapsed && (
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                {isAr
                  ? `${formatNum(TEACHER_TOOL_SUBJECTS.length, numeralMode)} مادة وتخصصاً — اضغط على أي أداة لوضعها تفاعلياً على السبورة`
                  : `${TEACHER_TOOL_SUBJECTS.length} Subjects — Click any tool to place directly onto canvas`}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2" onPointerDown={(e) => e.stopPropagation()}>
          {!panel.collapsed && (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSpawnIn3D((v) => !v);
                }}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black flex items-center gap-1 cursor-pointer transition-colors ${
                  spawnIn3D
                    ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
                title={isAr ? 'فتح الأدوات بالوضع ثلاثي الأبعاد التفاعلي' : 'Open tools in interactive 3D mode'}
              >
                <Box className="w-3.5 h-3.5" />
                <span>{isAr ? (spawnIn3D ? 'وضع 3D مُفعّل' : 'وضع 2D') : spawnIn3D ? '3D Mode ON' : '2D Mode'}</span>
              </button>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 left-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isAr ? 'ابحث عن أداة أو مادة...' : 'Search tool or subject...'}
                  className="w-36 sm:w-52 pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold outline-none focus:border-emerald-500"
                />
              </div>
            </>
          )}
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

      {/* Main Split Content: 23 Subjects Sidebar + Interactive Tool Cards */}
      {!panel.collapsed && (
        <div className="flex-1 min-h-0 flex flex-col sm:flex-row">
        {/* Subjects List */}
        <aside className="sm:w-64 shrink-0 border-b sm:border-b-0 sm:border-e border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-2 overflow-x-auto sm:overflow-y-auto flex sm:flex-col gap-1 no-scrollbar">
          {TEACHER_TOOL_SUBJECTS.map((subj, idx) => {
            const active = !search.trim() && selectedSubject === subj.id;
            const count = TEACHER_TOOLS_CATALOG.filter((t) => t.subject === subj.id).length;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSearch('');
                  setSelectedSubject(subj.id);
                }}
                className={`px-2.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-between gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                    : 'bg-white/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="text-base leading-none shrink-0">{subj.icon}</span>
                  <span className="truncate">
                    {formatNum(idx + 1, numeralMode)}. {isAr ? subj.labelAr : subj.labelEn}
                  </span>
                </span>
                <span
                  className={`text-[10px] font-black px-1.5 py-0.5 rounded-lg tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {formatNum(count, numeralMode)}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Subject Interactive Tools Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{search.trim() ? '🔍' : activeSubjectDef.icon}</span>
              <div>
                <div className="text-sm font-black text-slate-900 dark:text-white">
                  {search.trim()
                    ? isAr
                      ? `نتائج البحث (${formatNum(visibleTools.length, numeralMode)})`
                      : `Search Results (${visibleTools.length})`
                    : isAr
                    ? activeSubjectDef.labelAr
                    : activeSubjectDef.labelEn}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'أدوات عملية قابلة للسحب وتغيير الحجم والتصغير والتفاعل الحي على السبورة'
                    : 'Draggable, resizable, minimizable, live interactive canvas tools'}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {visibleTools.map((tool) => {
              const isOn = isToolActiveOnBoard(tool);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => launchTool(tool)}
                  className={`p-3 rounded-2xl border-2 text-start flex items-start gap-3 transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer shadow-[0_6px_0_-2px_rgba(15,23,42,0.08)] hover:shadow-[0_12px_22px_-8px_rgba(14,165,233,0.28)] ${
                    isOn
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 shadow-md'
                      : 'bg-slate-50/80 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-sky-400 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl shrink-0 shadow-sm">
                    {tool.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 leading-snug">
                        {isAr ? tool.titleAr : tool.titleEn}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-lg whitespace-nowrap shrink-0 flex items-center gap-1 ${
                          isOn
                            ? 'bg-emerald-600 text-white'
                            : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                        {isOn
                          ? isAr ? 'مُفعّل ✓' : 'Active ✓'
                          : spawnIn3D
                          ? '3D'
                          : isAr ? 'وضع بالسبورة' : 'Place'}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-snug mt-1">
                      {isAr ? tool.descAr : tool.descEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        </div>
      )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={isAr} language={language} />
      )}
    </div>
  );
};
