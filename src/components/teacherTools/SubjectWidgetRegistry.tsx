import React, { useState } from 'react';
import { Box, SlidersHorizontal } from 'lucide-react';
import { Language } from '../../i18n';
import { BackgroundLayout, GeometryToolState, ManipulativeElement } from '../../types/whiteboard';
import { NumeralMode } from '../../utils/numerals';
import { renderMathWorkspaceById } from '../library/MathWidgetRegistry';
import { TeacherTool3DViewer } from './TeacherTool3DViewer';
import { TeacherTool3DModelKey } from './teacherTool3DModels';
import {
  GeologyEarthLayersRealisticWidget,
  GeologyMineralsFaultsRealisticWidget,
  GeologyRockCycleRealisticWidget,
} from './GeologyRealisticWidgets';
import {
  ArabicGrammarWidget,
  ArabicHarakatWidget,
  ArabicSyllablesWidget,
  ArabicWritingLinesWidget,
  CivicRightsMatrixWidget,
  CivicSymbolsWidget,
  EnglishFourLinesWidget,
  EnglishGrammarTilesWidget,
  EnglishPhonicsWidget,
  EnglishWordBuilderWidget,
  GeographyCompassTerrainWidget,
  GeographyGlobe3DWidget,
  GeographyMapsPinsWidget,
  HistoryRoutesEventsWidget,
  HistoryTimelineWidget,
  PhilosophyArgumentWidget,
  PhilosophyScaleWidget,
  ReligionScriptureCardsWidget,
  ReligionValuesTreeWidget,
  SocialStudiesBoardWidget,
} from './LanguagesAndHumanitiesWidgets';
import {
  ActivitiesRoleAssignerWidget,
  ActivitiesScoreboardWidget,
  BiologyCellOrganWidget,
  BiologyClassifyWidget,
  ChemistryAtomsMoleculesWidget,
  ChemistryBeakerWidget,
  ChemistryPeriodicWidget,
  IctBinaryWidget,
  IctFlowchartWidget,
  IctLogicGatesWidget,
  PhysicsCircuitWidget,
  PhysicsOpticsWidget,
  PhysicsPendulumWidget,
  PhysicsVectorsWidget,
  ScienceCylinderWidget,
  ScienceMagnifierWidget,
  ScienceStatesCyclesWidget,
  ScienceThermometerWidget,
  UniversalQaCompareWidget,
  UniversalQuickTimerWidget,
} from './StemAndClassroomWidgets';
import {
  ArabicRhetoricWidget,
  ArtColorWheelWidget,
  BiologyGeneticsWidget,
  ChemistryBondsWidget,
  ChemistryEquationBalancerWidget,
  EnglishVocabCardsWidget,
  ExtraEcoSustainabilityWidget,
  ExtraEntrepreneurshipWidget,
  ExtraMediaSpeakingWidget,
  ForeignConjugationWidget,
  ForeignSpecialCharsWidget,
  HistoryCausesEffectsWidget,
  HomeEconBudgetWidget,
  HomeEconMealsWidget,
  HomeEconSafetyStepsWidget,
  IctNetworkHardwareWidget,
  LiteracyMaddBoardWidget,
  LiteracySightWordsWidget,
  LiteracySimilarLettersWidget,
  LogicFallacyCheckerWidget,
  LogicSyllogismWidget,
  MusicPianoMetronomeWidget,
  PeFitnessPlanWidget,
  PeIntervalTimerWidget,
  PhysicsDensityMotionWidget,
  PhysicsWavesMagnetWidget,
  PsychologyConceptMapWidget,
  ReligionConceptsWidget,
  ScienceInvestigationWidget,
  SocialCompareAnalysisWidget,
  VocationalCareersWidget,
  VocationalProjectStepsWidget,
} from './ExtendedSubjectsWidgets';

const NOOP_GEO: GeometryToolState = {
  visible: false,
  x: 0,
  y: 0,
  angle: 0,
  length: 300,
  unit: 'cm',
};

interface ScienceRealisticShellProps {
  toolId: string;
  modelKey: TeacherTool3DModelKey;
  titleAr: string;
  titleEn: string;
  icon: string;
  language: Language;
  defaultView?: '3d' | 'interactive';
  onInsertSnapshot?: (dataUrl: string, width: number, height: number, label: string) => void;
  children: React.ReactNode;
}

const ScienceRealisticShell: React.FC<ScienceRealisticShellProps> = ({
  toolId,
  modelKey,
  titleAr,
  titleEn,
  icon,
  language,
  defaultView = '3d',
  onInsertSnapshot,
  children,
}) => {
  const isAr = language === 'ar';
  const [view, setView] = useState<'3d' | 'interactive'>(defaultView);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 px-1 py-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-1.5 min-w-0 px-1.5">
          <span className="text-sm leading-none shrink-0">{icon}</span>
          <span className="text-[11px] font-black text-slate-700 dark:text-slate-200 truncate">
            {isAr ? titleAr : titleEn}
          </span>
        </div>
        <div
          className="flex items-center gap-1 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setView('3d')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 transition-colors cursor-pointer ${
              view === '3d'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Box className="w-3 h-3" />
            <span>{isAr ? 'نموذج 3D واقعي' : 'Realistic 3D'}</span>
          </button>
          <button
            type="button"
            onClick={() => setView('interactive')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 transition-colors cursor-pointer ${
              view === 'interactive'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>{isAr ? 'اللوحة التفاعلية' : 'Interactive Lab'}</span>
          </button>
        </div>
      </div>

      {view === '3d' ? (
        <div
          className="h-[315px] w-full rounded-2xl overflow-hidden border border-slate-700 shadow-inner"
          onPointerDown={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
        >
          <TeacherTool3DViewer
            toolId={toolId}
            modelKeyOverride={modelKey}
            titleAr={titleAr}
            titleEn={titleEn}
            icon={icon}
            language={language}
            compact={false}
            onInsertSnapshot={onInsertSnapshot}
          />
        </div>
      ) : (
        <div>{children}</div>
      )}
    </div>
  );
};

export interface SubjectWorkspaceRenderOptions {
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  onInsertText?: (text: string) => void;
  onSpawnManipulative?: (kind: ManipulativeElement['kind'], overrides?: Partial<ManipulativeElement>) => void;
  onChangeLayout?: (layout: BackgroundLayout) => void;
  onCloseParent?: () => void;
  rulerState?: GeometryToolState;
  protractorState?: GeometryToolState;
  compassState?: GeometryToolState;
  setSquareState?: GeometryToolState;
  onToggleRuler?: () => void;
  onToggleProtractor?: () => void;
  onToggleCompass?: () => void;
  onToggleSetSquare?: () => void;
  hideResult?: boolean;
  pinVersion?: number;
}

export function renderSubjectWidgetById(
  toolId: string,
  opts: SubjectWorkspaceRenderOptions
): React.ReactNode {
  const common = {
    language: opts.language,
    numeralMode: opts.numeralMode,
    onInsertText: opts.onInsertText,
    hideResult: opts.hideResult,
  };

  switch (toolId) {
    // Literacy & Arabic
    case 'tt-lit-madd':
      return <LiteracyMaddBoardWidget {...common} />;
    case 'tt-lit-similar':
      return <LiteracySimilarLettersWidget {...common} />;
    case 'tt-lit-sightwords':
      return <LiteracySightWordsWidget {...common} />;
    case 'tt-ar-harakat':
      return <ArabicHarakatWidget {...common} />;
    case 'tt-ar-syllables':
      return <ArabicSyllablesWidget {...common} />;
    case 'tt-ar-grammar':
      return <ArabicGrammarWidget {...common} />;
    case 'tt-ar-rhetoric':
      return <ArabicRhetoricWidget {...common} />;
    case 'tt-ar-lines':
      return <ArabicWritingLinesWidget {...common} />;

    // English & Foreign Languages
    case 'tt-en-phonics':
      return <EnglishPhonicsWidget {...common} />;
    case 'tt-en-word-builder':
      return <EnglishWordBuilderWidget {...common} />;
    case 'tt-en-fourlines':
      return <EnglishFourLinesWidget {...common} />;
    case 'tt-en-grammar':
      return <EnglishGrammarTilesWidget {...common} />;
    case 'tt-en-vocab':
      return <EnglishVocabCardsWidget {...common} />;
    case 'tt-fl-chars':
      return <ForeignSpecialCharsWidget {...common} />;
    case 'tt-fl-conjugation':
      return <ForeignConjugationWidget {...common} />;

    // Science, Physics, Chemistry, Biology (Realistic PBR 3D + Interactive Lab)
    case 'tt-sci-thermometer':
      return (
        <ScienceRealisticShell
          toolId="tt-sci-thermometer"
          modelKey="thermometer"
          titleAr="ميزان الحرارة الزجاجي"
          titleEn="Mercury Thermometer"
          icon="🌡️"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ScienceThermometerWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-sci-cylinder':
      return (
        <ScienceRealisticShell
          toolId="tt-sci-cylinder"
          modelKey="cylinder"
          titleAr="المخبار المدرج الزجاجي"
          titleEn="Graduated Cylinder"
          icon="🧪"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ScienceCylinderWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-sci-magnifier':
      return (
        <ScienceRealisticShell
          toolId="tt-sci-magnifier"
          modelKey="magnifier"
          titleAr="عدسة الفحص والبلورات"
          titleEn="Science Magnifier & Crystals"
          icon="🔍"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ScienceMagnifierWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-sci-states-cycles':
      return (
        <ScienceRealisticShell
          toolId="tt-sci-states-cycles"
          modelKey="states"
          titleAr="حالات المادة وجزيئات H₂O"
          titleEn="States of Matter Chamber"
          icon="💧"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ScienceStatesCyclesWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-sci-investigation':
      return (
        <ScienceRealisticShell
          toolId="tt-sci-investigation"
          modelKey="magnifier"
          titleAr="لوحة الملاحظات والتجارب"
          titleEn="Scientific Investigation"
          icon="📋"
          language={opts.language}
          defaultView="interactive"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ScienceInvestigationWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-phy-vectors':
      return (
        <ScienceRealisticShell
          toolId="tt-phy-vectors"
          modelKey="balance"
          titleAr="محاكي القوى والمتجهات"
          titleEn="Force Vectors & Balance"
          icon="➡️"
          language={opts.language}
          defaultView="interactive"
          onInsertSnapshot={opts.onInsertImage}
        >
          <PhysicsVectorsWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-phy-pendulum':
      return (
        <ScienceRealisticShell
          toolId="tt-phy-pendulum"
          modelKey="pendulum"
          titleAr="البندول والحركة الاهتزازية"
          titleEn="Oscillating Pendulum"
          icon="⏱️"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <PhysicsPendulumWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-phy-circuit':
      return (
        <ScienceRealisticShell
          toolId="tt-phy-circuit"
          modelKey="circuit"
          titleAr="الدائرة الكهربائية الواقعية"
          titleEn="Electric Circuit Bench"
          icon="💡"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <PhysicsCircuitWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-phy-optics':
      return (
        <ScienceRealisticShell
          toolId="tt-phy-optics"
          modelKey="optics"
          titleAr="المنشور الضوئي والطيف"
          titleEn="Optical Prism Bench"
          icon="🌈"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <PhysicsOpticsWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-phy-density':
      return (
        <ScienceRealisticShell
          toolId="tt-phy-density"
          modelKey="density"
          titleAr="حوض الكثافة والطفو"
          titleEn="Density & Buoyancy Tank"
          icon="⚓"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <PhysicsDensityMotionWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-phy-waves':
      return (
        <ScienceRealisticShell
          toolId="tt-phy-waves"
          modelKey="waves"
          titleAr="الموجات والمغناطيسية"
          titleEn="Wave Machine & Magnet"
          icon="〰️"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <PhysicsWavesMagnetWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-chem-periodic':
      return (
        <ScienceRealisticShell
          toolId="tt-chem-periodic"
          modelKey="atom"
          titleAr="الجدول الدوري والعناصر"
          titleEn="Periodic Table Explorer"
          icon="⚛️"
          language={opts.language}
          defaultView="interactive"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ChemistryPeriodicWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-chem-atoms':
      return (
        <ScienceRealisticShell
          toolId="tt-chem-atoms"
          modelKey="atom"
          titleAr="الذرة والمدارات الكمّية"
          titleEn="Atomic Orbital Model"
          icon="🧬"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ChemistryAtomsMoleculesWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-chem-beaker':
      return (
        <ScienceRealisticShell
          toolId="tt-chem-beaker"
          modelKey="beaker"
          titleAr="كأس التفاعل ومقياس pH"
          titleEn="Reaction Beaker & pH"
          icon="⚗️"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ChemistryBeakerWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-chem-balancer':
      return (
        <ScienceRealisticShell
          toolId="tt-chem-balancer"
          modelKey="molecule"
          titleAr="موازن المعادلات الكيميائية"
          titleEn="Equation Balancer"
          icon="⚖️"
          language={opts.language}
          defaultView="interactive"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ChemistryEquationBalancerWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-chem-bonds':
      return (
        <ScienceRealisticShell
          toolId="tt-chem-bonds"
          modelKey="molecule"
          titleAr="الروابط والنماذج الجزيئية"
          titleEn="Chemical Bonds & CPK Model"
          icon="🔗"
          language={opts.language}
          defaultView="interactive"
          onInsertSnapshot={opts.onInsertImage}
        >
          <ChemistryBondsWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-bio-cell':
      return (
        <ScienceRealisticShell
          toolId="tt-bio-cell"
          modelKey="cell"
          titleAr="الخلية الحية وعضياتها"
          titleEn="3D Living Cell Cutaway"
          icon="🦠"
          language={opts.language}
          defaultView="3d"
          onInsertSnapshot={opts.onInsertImage}
        >
          <BiologyCellOrganWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-bio-classify':
      return (
        <ScienceRealisticShell
          toolId="tt-bio-classify"
          modelKey="cell"
          titleAr="لوحة التصنيف الحيوي"
          titleEn="Biological Classification"
          icon="🦁"
          language={opts.language}
          defaultView="interactive"
          onInsertSnapshot={opts.onInsertImage}
        >
          <BiologyClassifyWidget {...common} />
        </ScienceRealisticShell>
      );
    case 'tt-bio-genetics':
      return (
        <ScienceRealisticShell
          toolId="tt-bio-genetics"
          modelKey="molecule"
          titleAr="مخطط الوراثة ومربع بانيت"
          titleEn="Genetics & Punnett Square"
          icon="🧬"
          language={opts.language}
          defaultView="interactive"
          onInsertSnapshot={opts.onInsertImage}
        >
          <BiologyGeneticsWidget {...common} />
        </ScienceRealisticShell>
      );

    // Geography, History, Social Studies, Geology (Realistic PBR 3D)
    case 'tt-geo-globe3d':
      return <GeographyGlobe3DWidget {...common} />;
    case 'tt-geo-maps':
      return <GeographyMapsPinsWidget {...common} />;
    case 'tt-geo-compass':
      return <GeographyCompassTerrainWidget {...common} />;
    case 'tt-his-timeline':
      return <HistoryTimelineWidget {...common} />;
    case 'tt-his-routes':
      return <HistoryRoutesEventsWidget {...common} />;
    case 'tt-his-causes':
      return <HistoryCausesEffectsWidget {...common} />;
    case 'tt-soc-board':
      return <SocialStudiesBoardWidget {...common} />;
    case 'tt-soc-compare':
      return <SocialCompareAnalysisWidget {...common} />;
    case 'tt-geol-earth3d':
      return <GeologyEarthLayersRealisticWidget {...common} />;
    case 'tt-geol-rockcycle':
      return <GeologyRockCycleRealisticWidget {...common} />;
    case 'tt-geol-minerals':
      return <GeologyMineralsFaultsRealisticWidget {...common} />;

    // Philosophy, Psychology, Logic, ICT
    case 'tt-phil-argument':
      return <PhilosophyArgumentWidget {...common} />;
    case 'tt-phil-scale':
      return <PhilosophyScaleWidget {...common} />;
    case 'tt-psy-concept':
      return <PsychologyConceptMapWidget {...common} />;
    case 'tt-log-syllogism':
      return <LogicSyllogismWidget {...common} />;
    case 'tt-log-fallacy':
      return <LogicFallacyCheckerWidget {...common} />;
    case 'tt-ict-binary':
      return <IctBinaryWidget {...common} />;
    case 'tt-ict-logic':
      return <IctLogicGatesWidget {...common} />;
    case 'tt-ict-flowchart':
      return <IctFlowchartWidget {...common} />;
    case 'tt-ict-network':
      return <IctNetworkHardwareWidget {...common} />;

    // Religion, Civic, PE, Home Econ, Vocational, Art/Music/Activities, Extra
    case 'tt-rel-cards':
      return <ReligionScriptureCardsWidget {...common} />;
    case 'tt-rel-values':
      return <ReligionValuesTreeWidget {...common} />;
    case 'tt-rel-concepts':
      return <ReligionConceptsWidget {...common} />;
    case 'tt-civ-symbols':
      return <CivicSymbolsWidget {...common} />;
    case 'tt-civ-rights':
      return <CivicRightsMatrixWidget {...common} />;
    case 'tt-pe-interval':
      return <PeIntervalTimerWidget {...common} />;
    case 'tt-pe-fitness':
      return <PeFitnessPlanWidget {...common} />;
    case 'tt-he-meals':
      return <HomeEconMealsWidget {...common} />;
    case 'tt-he-budget':
      return <HomeEconBudgetWidget {...common} />;
    case 'tt-he-steps':
      return <HomeEconSafetyStepsWidget {...common} />;
    case 'tt-voc-careers':
      return <VocationalCareersWidget {...common} />;
    case 'tt-voc-project':
      return <VocationalProjectStepsWidget {...common} />;
    case 'tt-art-tools':
      return <ArtColorWheelWidget {...common} />;
    case 'tt-music-tools':
      return <MusicPianoMetronomeWidget {...common} />;
    case 'tt-act-roles':
      return <ActivitiesRoleAssignerWidget {...common} />;
    case 'tt-act-scoreboard':
      return <ActivitiesScoreboardWidget {...common} />;
    case 'tt-uni-qa':
      return <UniversalQaCompareWidget {...common} />;
    case 'tt-uni-timer':
      return <UniversalQuickTimerWidget {...common} />;
    case 'tt-extra-entrepreneur':
      return <ExtraEntrepreneurshipWidget {...common} />;
    case 'tt-extra-eco':
      return <ExtraEcoSustainabilityWidget {...common} />;
    case 'tt-extra-media':
      return <ExtraMediaSpeakingWidget {...common} />;

    default:
      return renderMathWorkspaceById(toolId, {
        language: opts.language,
        numeralMode: opts.numeralMode,
        onInsertImage: opts.onInsertImage,
        onInsertText: opts.onInsertText,
        onSpawnManipulative: opts.onSpawnManipulative,
        onChangeLayout: opts.onChangeLayout || (() => {}),
        onCloseParent: opts.onCloseParent || (() => {}),
        rulerState: opts.rulerState || NOOP_GEO,
        protractorState: opts.protractorState || NOOP_GEO,
        compassState: opts.compassState || NOOP_GEO,
        setSquareState: opts.setSquareState || NOOP_GEO,
        onToggleRuler: opts.onToggleRuler || (() => {}),
        onToggleProtractor: opts.onToggleProtractor || (() => {}),
        onToggleCompass: opts.onToggleCompass || (() => {}),
        onToggleSetSquare: opts.onToggleSetSquare || (() => {}),
        hideResult: Boolean(opts.hideResult),
        pinVersion: opts.pinVersion ?? 0,
      });
  }
}
