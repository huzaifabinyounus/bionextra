import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TopNav } from './components/TopNav';
import { BioreactorPanel } from './components/BioreactorPanel';
import { EnzymeControlsPanel } from './components/EnzymeControlsPanel';
import { PathwayMap, ExplorerMode } from './components/PathwayMap';
import { AnalyticsPanel, ChartHistory } from './components/AnalyticsPanel';
import { PookieLabFooter } from './components/PookieLabFooter';
import { PookieLoader } from './components/PookieLoader';
import { PookieStageOverlay } from './components/PookieStageOverlay';
import { PookieWelcomeScreen } from './components/PookieWelcomeScreen';
import {
  InspectedSelection,
  NodeDetailModal,
  ReportModal,
  TutorialModal,
} from './components/Modals';
import { StrainComparisonModal } from './components/StrainComparisonModal';
import { selectSessionCast } from './simulation/pookieWorld';
import { computeStrainComparison } from './simulation/enzymeImpact';
import {
  EnzymeDef,
  MetaboliteNode,
  PRESETS,
  PresetKey,
  resetEnzymesToBaseline,
} from './simulation/pathwayData';
import { NETWORK_REACTIONS } from './simulation/networkData';
import { DedicatedPathwayId, getDedicatedPathwayReactions } from './simulation/pathwayViews';
import { getReactionForEnzymeId } from './simulation/enzymeDatabase';
import {
  EnvState,
  ReactionOverride,
  SimData,
  applyPreset,
  computeExpandedNetworkState,
  computeRespirationMode,
  createInitialEnvState,
  createInitialSimData,
  serializeConfigJson,
  serializeRatesCsv,
  stepKinetics,
} from './simulation/kinetics';

function createEmptyHistory(): ChartHistory {
  return {
    labels: [],
    eth: [],
    mev: [],
    lac: [],
    atp: [],
    pyr: [],
  };
}

function SynBioFluxStudio() {
  const [isRunning, setIsRunning] = useState(true);
  const [activePreset, setActivePreset] = useState<PresetKey | null>('wildtype');
  const [presetToast, setPresetToast] = useState<string | null>(null);
  const [envState, setEnvState] = useState<EnvState>(createInitialEnvState);
  const [enzymes, setEnzymes] = useState<EnzymeDef[]>(resetEnzymesToBaseline);
  const [reactionOverrides, setReactionOverrides] = useState<
    Record<string, ReactionOverride>
  >({});
  const [simData, setSimData] = useState<SimData>(createInitialSimData);
  const [history, setHistory] = useState<ChartHistory>(createEmptyHistory);

  const [inspected, setInspected] = useState<InspectedSelection | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isStrainComparisonOpen, setIsStrainComparisonOpen] = useState(false);
  const [highlightedEnzymeId, setHighlightedEnzymeId] = useState<string | null>(
    null
  );
  const [explorerMode, setExplorerMode] = useState<ExplorerMode>({
    kind: 'home',
  });
  const [sessionCast] = useState(() =>
    selectSessionCast(Math.floor(Math.random() * 12))
  );
  const [loaderMessage, setLoaderMessage] = useState<string | null>(null);
  const loaderTimerRef = useRef<number | null>(null);
  const workspaceKind = explorerMode.kind;
  const [sidebarPathwayId, setSidebarPathwayId] =
    useState<DedicatedPathwayId>('glycolysis');
  const [isPathwayLocked, setIsPathwayLocked] = useState(false);
  const [fullscreenPanel, setFullscreenPanel] = useState<
    'pathway' | 'yield' | 'energy' | null
  >(null);

  useEffect(() => {
    if (!fullscreenPanel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        !inspected &&
        !isReportOpen &&
        !isTutorialOpen &&
        !isStrainComparisonOpen
      ) {
        setFullscreenPanel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreenPanel, inspected, isReportOpen, isTutorialOpen, isStrainComparisonOpen]);

  // Refs so simulation interval always reads latest controls without resetting timer
  const isRunningRef = useRef(isRunning);
  const envRef = useRef(envState);
  const enzymesRef = useRef(enzymes);
  const reactionOverridesRef = useRef(reactionOverrides);
  const simDataRef = useRef(simData);
  const isPathwayLockedRef = useRef(isPathwayLocked);
  const timeStepRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  isRunningRef.current = isRunning;
  envRef.current = envState;
  enzymesRef.current = enzymes;
  reactionOverridesRef.current = reactionOverrides;
  simDataRef.current = simData;
  isPathwayLockedRef.current = isPathwayLocked;

  const runStep = useCallback(() => {
    if (!isRunningRef.current) return;

    timeStepRef.current += 0.1;
    const tLabel = timeStepRef.current.toFixed(1);

    const { nextSim, mode } = stepKinetics(
      simDataRef.current,
      envRef.current,
      enzymesRef.current,
      0.1,
      reactionOverridesRef.current
    );

    if (mode !== envRef.current.mode) {
      setEnvState((prev) => ({ ...prev, mode }));
    }
    simDataRef.current = nextSim;
    setSimData(nextSim);

    setHistory((prev) => {
      const maxPoints = 30;
      const trim = <T,>(arr: T[], val: T): T[] =>
        arr.length >= maxPoints ? [...arr.slice(1), val] : [...arr, val];

      return {
        labels: trim(prev.labels, tLabel),
        eth: trim(prev.eth, nextSim.substrates.ETH),
        mev: trim(prev.mev, nextSim.substrates.MEV),
        lac: trim(prev.lac, nextSim.substrates.LAC),
        atp: trim(prev.atp, nextSim.atpLevel),
        pyr: trim(prev.pyr, nextSim.substrates.PYR),
      };
    });
  }, []);

  // Run initial kinetic step immediately on mount, then every 300ms
  useEffect(() => {
    runStep();
    const intervalId = window.setInterval(runStep, 300);
    return () => {
      window.clearInterval(intervalId);
      if (loaderTimerRef.current) window.clearTimeout(loaderTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [runStep]);

  const triggerPookieLoader = useCallback((message: string) => {
    setLoaderMessage(message);
    if (loaderTimerRef.current) window.clearTimeout(loaderTimerRef.current);
    loaderTimerRef.current = window.setTimeout(() => {
      setLoaderMessage(null);
    }, 750);
  }, []);

  const networkState = useMemo(
    () =>
      computeExpandedNetworkState(
        simData,
        envState,
        enzymes,
        isRunning,
        reactionOverrides
      ),
    [simData, envState, enzymes, isRunning, reactionOverrides]
  );

  const strainComparison = useMemo(
    () =>
      computeStrainComparison(
        envState,
        enzymes,
        reactionOverrides,
        25
      ),
    [envState, enzymes, reactionOverrides]
  );

  const handleUpdateEnv = useCallback((glucoseIn: number, oxygen: number) => {
    setActivePreset(null);
    setEnvState({
      glucoseIn,
      oxygen,
      mode: computeRespirationMode(oxygen),
    });
  }, []);

  const handleUpdateExpr = useCallback((enzId: string, expr: number) => {
    const clamped = Math.max(0, Math.min(300, expr));
    setActivePreset(null);
    setEnzymes((prev) =>
      prev.map((e) =>
        e.id === enzId
          ? { ...e, expr: clamped, isKO: clamped <= 0 }
          : e
      )
    );
  }, []);

  const handleToggleKO = useCallback((enzId: string) => {
    setActivePreset(null);
    setEnzymes((prev) =>
      prev.map((e) => {
        if (e.id !== enzId) return e;
        const currentlyKO = e.isKO || e.expr <= 0;
        if (currentlyKO) {
          return {
            ...e,
            isKO: false,
            expr: e.expr <= 0 ? 100 : e.expr,
          };
        }
        return { ...e, isKO: true };
      })
    );
  }, []);

  const handleUpdateReactionExpr = useCallback(
    (reactionId: string, expr: number) => {
      const clamped = Math.max(0, Math.min(300, expr));
      const rxn = NETWORK_REACTIONS.find((r) => r.id === reactionId);
      if (rxn?.coreEnzymeId && rxn.coreEnzymeId === rxn.id) {
        handleUpdateExpr(rxn.coreEnzymeId, clamped);
        setReactionOverrides((prev) => {
          const next = { ...prev };
          delete next[reactionId];
          return next;
        });
        return;
      }
      setActivePreset(null);
      setReactionOverrides((prev) => {
        const coreEnz = rxn?.coreEnzymeId
          ? enzymesRef.current.find((e) => e.id === rxn.coreEnzymeId)
          : undefined;
        const coreIsBaseline =
          !coreEnz || (!coreEnz.isKO && coreEnz.expr === 100);
        if (clamped === 100 && coreIsBaseline) {
          const next = { ...prev };
          delete next[reactionId];
          return next;
        }
        return {
          ...prev,
          [reactionId]: {
            ...prev[reactionId],
            expr: clamped,
            isKO: clamped <= 0,
          },
        };
      });
    },
    [handleUpdateExpr]
  );

  const handleToggleReactionKO = useCallback(
    (reactionId: string) => {
      const rxn = NETWORK_REACTIONS.find((r) => r.id === reactionId);
      if (rxn?.coreEnzymeId && rxn.coreEnzymeId === rxn.id) {
        handleToggleKO(rxn.coreEnzymeId);
        setReactionOverrides((prev) => {
          const next = { ...prev };
          delete next[reactionId];
          return next;
        });
        return;
      }
      setActivePreset(null);
      setReactionOverrides((prev) => {
        const coreEnz = rxn?.coreEnzymeId
          ? enzymesRef.current.find((e) => e.id === rxn.coreEnzymeId)
          : undefined;
        const coreKO = coreEnz ? coreEnz.isKO || coreEnz.expr <= 0 : false;
        const coreIsBaseline =
          !coreEnz || (!coreEnz.isKO && coreEnz.expr === 100);
        const ov = prev[reactionId];
        const currentlyKO =
          ov?.isKO !== undefined
            ? ov.isKO || (ov.expr !== undefined && ov.expr <= 0)
            : ov?.expr !== undefined
            ? ov.expr <= 0
            : coreKO;
        if (currentlyKO) {
          const fallbackExpr = coreEnz && !coreKO ? coreEnz.expr : 100;
          const restoredExpr = ov?.expr && ov.expr > 0 ? ov.expr : fallbackExpr;
          if (restoredExpr === 100 && coreIsBaseline) {
            const next = { ...prev };
            delete next[reactionId];
            return next;
          }
          return {
            ...prev,
            [reactionId]: {
              ...ov,
              isKO: false,
              expr: restoredExpr,
            },
          };
        }
        return {
          ...prev,
          [reactionId]: {
            ...ov,
            isKO: true,
          },
        };
      });
    },
    [handleToggleKO]
  );

  const handleResetPathway = useCallback((pathwayId: DedicatedPathwayId) => {
    setActivePreset(null);
    const rxns = getDedicatedPathwayReactions(pathwayId);
    const rxnIds = new Set(rxns.map((r) => r.id));
    const coreIdsToReset = new Set(
      rxns
        .map((r) => r.coreEnzymeId)
        .filter((id): id is string => Boolean(id))
    );

    setReactionOverrides((prev) => {
      const next = { ...prev };
      for (const id of rxnIds) {
        delete next[id];
      }
      return next;
    });

    if (coreIdsToReset.size > 0) {
      setEnzymes((prev) =>
        prev.map((e) =>
          coreIdsToReset.has(e.id) ? { ...e, expr: 100, isKO: false } : e
        )
      );
    }
  }, []);

  const handleResetEnzymes = useCallback(() => {
    setActivePreset(null);
    setEnzymes(resetEnzymesToBaseline());
    setReactionOverrides({});
  }, []);

  const handleToggleSimulation = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const handleResetSimulation = useCallback(() => {
    timeStepRef.current = 0;
    const freshSim = createInitialSimData();
    simDataRef.current = freshSim;
    setSimData(freshSim);
    setHistory(createEmptyHistory());
    triggerPookieLoader('Resetting metabolic cultures...');
  }, [triggerPookieLoader]);

  const handleSelectPreset = useCallback((key: PresetKey) => {
    const { env, enzymes: presetEnzymes } = applyPreset(key);
    setEnvState(env);
    setEnzymes(presetEnzymes);
    setReactionOverrides({});
    setActivePreset(key);

    if (!isPathwayLockedRef.current) {
      if (key === 'ethanol' || key === 'lactate') {
        setSidebarPathwayId('fermentation');
      } else if (key === 'terpene') {
        setSidebarPathwayId('terpene');
      }
    }

    const preset = PRESETS[key];
    setPresetToast(`${preset.label} — ${preset.description}`);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setPresetToast(null);
    }, 4500);
  }, []);

  const handleChangeExplorerMode = useCallback(
    (nextMode: ExplorerMode) => {
      setExplorerMode(nextMode);
      if (nextMode.kind === 'pathway') {
        setIsPathwayLocked(true);
        setSidebarPathwayId(nextMode.pathwayId);
        triggerPookieLoader('Preparing your metabolic pathways...');
      } else if (nextMode.kind === 'home') {
        setIsPathwayLocked(false);
        setFullscreenPanel(null);
      } else {
        setIsPathwayLocked(false);
        triggerPookieLoader('Connecting full metabolic network...');
      }
    },
    [triggerPookieLoader]
  );

  const handlePathwayContextChange = useCallback(
    ({
      pathwayId,
      locked,
    }: {
      kind: 'home' | 'pathway' | 'full';
      pathwayId?: DedicatedPathwayId;
      locked: boolean;
    }) => {
      setIsPathwayLocked(locked);
      if (pathwayId) {
        setSidebarPathwayId(pathwayId);
      }
    },
    []
  );

  const handleFocusEnzymeSlider = useCallback((enzymeId: string) => {
    setFullscreenPanel(null);
    const rxn = getReactionForEnzymeId(enzymeId);
    const targetId = rxn?.id ?? enzymeId;
    if (rxn && !isPathwayLockedRef.current) {
      setSidebarPathwayId(rxn.pathway);
    }
    window.setTimeout(() => {
      const slider = document.getElementById(`slider-${targetId}`);
      if (slider) {
        slider.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 40);
    setHighlightedEnzymeId(targetId);
    window.setTimeout(() => {
      setHighlightedEnzymeId((curr) => (curr === targetId ? null : curr));
    }, 2500);
  }, []);

  const handleFocusBottleneck = useCallback(() => {
    const bottleneckId = simDataRef.current.bottleneck;
    if (!bottleneckId) return;
    handleFocusEnzymeSlider(bottleneckId);
  }, [handleFocusEnzymeSlider]);

  const handleExport = useCallback((format: 'json' | 'csv') => {
    if (format === 'json') {
      const jsonStr = serializeConfigJson(
        envRef.current,
        enzymesRef.current,
        simDataRef.current
      );
      const href =
        'data:text/json;charset=utf-8,' + encodeURIComponent(jsonStr);
      const anchor = document.createElement('a');
      anchor.setAttribute('href', href);
      anchor.setAttribute('download', 'synbio_pathway_config.json');
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } else {
      const csvStr = serializeRatesCsv(enzymesRef.current, simDataRef.current);
      const href =
        'data:text/csv;charset=utf-8,' + encodeURIComponent(csvStr);
      const anchor = document.createElement('a');
      anchor.setAttribute('href', href);
      anchor.setAttribute('download', 'kinetic_rates.csv');
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    }
  }, []);

  // Preserve global window API compatibility from v2.4
  useEffect(() => {
    const win = window as unknown as Record<string, unknown>;
    win.loadPreset = handleSelectPreset;
    win.toggleSimulation = handleToggleSimulation;
    win.resetSimulation = handleResetSimulation;
    win.openReportModal = () => setIsReportOpen(true);
    win.closeReportModal = () => setIsReportOpen(false);
    win.toggleTutorial = () => setIsTutorialOpen((prev) => !prev);
    win.updateEnzymeExpr = handleUpdateExpr;
    win.toggleKO = handleToggleKO;
    win.resetEnzymes = handleResetEnzymes;
    win.inspectNode = (
      item: MetaboliteNode | EnzymeDef,
      kind: 'substrate' | 'enzyme'
    ) => setInspected({ id: item.id, kind, fallbackItem: item });
    win.closeModal = () => setInspected(null);
    win.focusEnzymeControl = handleFocusBottleneck;
    win.exportConfig = handleExport;
  }, [
    handleSelectPreset,
    handleToggleSimulation,
    handleResetSimulation,
    handleUpdateExpr,
    handleToggleKO,
    handleResetEnzymes,
    handleFocusBottleneck,
    handleExport,
  ]);

  return (
    <div
      className="min-h-screen flex flex-col pookie-page-bg text-[#594A50] overflow-x-clip relative"
      data-sim-running={isRunning ? 'true' : 'false'}
    >
      {/* Subtle non-blocking ambient sparkles & clouds in page margins */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="hidden 2xl:block absolute top-28 left-5 opacity-45 pookie-float">
          <svg width="46" height="28" viewBox="0 0 46 28" fill="none">
            <path d="M12 24H36C40.4 24 44 20.6 44 16.5C44 12.6 40.9 9.5 37 9.1C35.8 4.4 31.6 1 26.5 1C21.1 1 16.6 5 15.8 10.2C11.4 10.6 8 14 8 18.2C8 21.4 9.8 24 12 24Z" fill="#FFFCF9" stroke="#F0DDE1" strokeWidth="1.5" />
          </svg>
        </div>
        <div className="hidden 2xl:block absolute top-52 right-6 opacity-50 pookie-sparkle">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" fill="#F7E3A5" stroke="#E5C878" strokeWidth="1" />
          </svg>
        </div>
        <div className="hidden 2xl:block absolute bottom-40 left-7 opacity-40 pookie-sparkle">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" fill="#D8C9F0" stroke="#B7A0DC" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {/* Global full-screen roaming Pookie character stage (back & front layers) */}
      <PookieStageOverlay />

      <TopNav
        isRunning={isRunning}
        activePreset={activePreset}
        presetToast={presetToast}
        onSelectPreset={handleSelectPreset}
        onToggleSimulation={handleToggleSimulation}
        onResetSimulation={handleResetSimulation}
        onOpenReport={() => setIsReportOpen(true)}
        onToggleTutorial={() => setIsTutorialOpen((prev) => !prev)}
        onGoHome={() => handleChangeExplorerMode({ kind: 'home' })}
      />

      <PookieLoader
        visible={loaderMessage !== null}
        scientistId={sessionCast.loaderScientist}
        moleculeId={sessionCast.loaderMolecule}
        message={loaderMessage ?? undefined}
      />

      {workspaceKind === 'home' ? (
        <main className="relative z-10 flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <PathwayMap
            simData={simData}
            networkState={networkState}
            strainComparison={strainComparison}
            isRunning={isRunning}
            isFullscreen={fullscreenPanel === 'pathway'}
            explorerMode={explorerMode}
            sessionCast={sessionCast}
            onChangeExplorerMode={handleChangeExplorerMode}
            onToggleFullscreen={() =>
              setFullscreenPanel((prev) =>
                prev === 'pathway' ? null : 'pathway'
              )
            }
            onInspect={(selection) => setInspected(selection)}
            onFocusBottleneck={handleFocusBottleneck}
            onViewImpact={() => setIsStrainComparisonOpen(true)}
            onRestartSimulation={handleResetSimulation}
            onPathwayContextChange={handlePathwayContextChange}
          />
        </main>
      ) : (
        <main className="relative z-10 flex-1 max-w-[1920px] w-full mx-auto px-4 sm:px-5 py-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[300px_minmax(0,1fr)_296px] gap-4 items-start">
          {/* LEFT SIDEBAR: Bioreactor & Pathway-Specific Enzyme Regulation */}
          <aside
            aria-label="Bioreactor and enzyme controls"
            className="min-w-0 flex flex-col gap-4 order-2 xl:order-1"
          >
            <BioreactorPanel
              envState={envState}
              onUpdateEnv={handleUpdateEnv}
            />
            <EnzymeControlsPanel
              activePathwayId={sidebarPathwayId}
              isPathwayLocked={isPathwayLocked}
              networkState={networkState}
              highlightedEnzymeId={highlightedEnzymeId}
              bottleneckId={simData.bottleneck}
              onSelectSidebarPathway={setSidebarPathwayId}
              onUpdateReactionExpr={handleUpdateReactionExpr}
              onToggleReactionKO={handleToggleReactionKO}
              onResetPathway={handleResetPathway}
              onResetEnzymes={handleResetEnzymes}
              onInspectEnzyme={(reactionId) =>
                setInspected({ id: reactionId, kind: 'enzyme' })
              }
            />
          </aside>

          {/* CENTER STAGE: Pathway Workspace / Full Interactive Network */}
          <div className="min-w-0 md:col-span-2 xl:col-span-1 order-1 xl:order-2">
            <PathwayMap
              simData={simData}
              networkState={networkState}
              strainComparison={strainComparison}
              isRunning={isRunning}
              isFullscreen={fullscreenPanel === 'pathway'}
              explorerMode={explorerMode}
              sessionCast={sessionCast}
              onChangeExplorerMode={handleChangeExplorerMode}
              onToggleFullscreen={() =>
                setFullscreenPanel((prev) =>
                  prev === 'pathway' ? null : 'pathway'
                )
              }
              onInspect={(selection) => setInspected(selection)}
              onFocusBottleneck={handleFocusBottleneck}
              onViewImpact={() => setIsStrainComparisonOpen(true)}
              onRestartSimulation={handleResetSimulation}
              onPathwayContextChange={handlePathwayContextChange}
            />
          </div>

          {/* RIGHT SIDEBAR: Live Analytics & Charts */}
          <aside
            aria-label="Live analytics and simulation charts"
            className="min-w-0 order-3"
          >
            <AnalyticsPanel
              simData={simData}
              history={history}
              activePathwayId={
                workspaceKind === 'pathway' ? sidebarPathwayId : 'all'
              }
              strainComparison={strainComparison}
              onOpenStrainComparison={() => setIsStrainComparisonOpen(true)}
              fullscreenChart={
                fullscreenPanel === 'yield' || fullscreenPanel === 'energy'
                  ? fullscreenPanel
                  : null
              }
              onToggleChartFullscreen={(chart) =>
                setFullscreenPanel((prev) => (prev === chart ? null : chart))
              }
            />
          </aside>
        </main>
      )}

      <PookieLabFooter cast={sessionCast} />

      <NodeDetailModal
        inspected={inspected}
        simData={simData}
        networkState={networkState}
        onUpdateReactionExpr={handleUpdateReactionExpr}
        onToggleReactionKO={handleToggleReactionKO}
        onSelectInspect={(next) => setInspected(next)}
        onFocusEnzymeSlider={handleFocusEnzymeSlider}
        onClose={() => setInspected(null)}
      />

      <ReportModal
        isOpen={isReportOpen}
        envState={envState}
        simData={simData}
        enzymes={enzymes}
        onClose={() => setIsReportOpen(false)}
        onExport={handleExport}
      />

      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      <StrainComparisonModal
        isOpen={isStrainComparisonOpen}
        comparison={strainComparison}
        onResetAll={handleResetEnzymes}
        onClose={() => setIsStrainComparisonOpen(false)}
      />
    </div>
  );
}

export default function App() {
  const [introStage, setIntroStage] = useState<'welcome' | 'transitioning' | 'entered'>('welcome');

  const handleStartExit = useCallback(() => {
    setIntroStage('transitioning');
  }, []);

  const handleEnter = useCallback(() => {
    setIntroStage('entered');
  }, []);

  return (
    <>
      {introStage !== 'welcome' ? (
        <div
          aria-hidden={introStage === 'transitioning' ? true : undefined}
          className={introStage === 'transitioning' ? 'pointer-events-none select-none' : undefined}
        >
          <SynBioFluxStudio />
        </div>
      ) : null}
      {introStage !== 'entered' ? (
        <PookieWelcomeScreen
          onStartExit={handleStartExit}
          onEnter={handleEnter}
        />
      ) : null}
    </>
  );
}
