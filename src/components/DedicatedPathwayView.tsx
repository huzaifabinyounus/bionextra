import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Compass,
  Maximize,
  Maximize2,
  Minimize2,
  Network,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ExpandedNetworkState, ReactionRegulationStatus } from '../simulation/kinetics';
import {
  StrainComparisonResult,
  analyzeReactionRegulationImpact,
} from '../simulation/enzymeImpact';
import { NetworkMetabolite, NetworkReaction } from '../simulation/networkData';
import {
  DedicatedPathwayId,
  PATHWAY_EXPLORER_CARDS,
  computeDedicatedPathwayLayout,
  getDedicatedPathwayMetabolites,
  getDedicatedPathwayReactions,
} from '../simulation/pathwayViews';
import {
  ANIMATION_SPEEDS,
  AnimationPhase,
  AnimationSpeedKey,
  CameraPose,
  buildPathwayAnimationSteps,
  computePathwayCompletionSummary,
  computeStepCameraPose,
} from '../simulation/pathwayAnimation';
import { InspectedSelection } from './Modals';
import {
  AnimationCompletionCard,
  AnimationPlaybackBar,
  ReactionInfoPanel,
} from './PathwayAnimationOverlays';

interface DedicatedPathwayViewProps {
  pathwayId: DedicatedPathwayId;
  networkState: ExpandedNetworkState;
  strainComparison?: StrainComparisonResult;
  isRunning: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onBackToExplorer: () => void;
  onOpenFullNetwork: () => void;
  onInspect: (selection: InspectedSelection) => void;
  onViewImpact?: () => void;
  onRestartSimulation?: () => void;
  animationActive?: boolean;
  animationRunToken?: number;
  animationSpeed?: AnimationSpeedKey;
  onChangeAnimationSpeed?: (speed: AnimationSpeedKey) => void;
  onOpenAnimationSelector?: () => void;
  onExitAnimation?: () => void;
}

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 3.2;
const SERIF_FONT = "'Times New Roman', Times, Georgia, serif";

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

interface PathwayColorTheme {
  primary: string;
  dark: string;
  soft: string;
  tint: string;
  border: string;
  zoneFill: string;
  nodeFill: string;
  extrude: string;
}

const PATHWAY_COLOR_THEMES: Record<DedicatedPathwayId, PathwayColorTheme> = {
  // Glycolysis: Baby Blue
  glycolysis: {
    primary: '#4E8FB9',
    dark: '#2C648C',
    soft: '#88BEE0',
    tint: '#EDF6FC',
    border: '#B7D9F0',
    zoneFill: '#F2F9FD',
    nodeFill: '#FAFDFF',
    extrude: '#DCECF7',
  },
  // Pentose Phosphate Pathway: Lavender
  ppp: {
    primary: '#7A5EB6',
    dark: '#5E4494',
    soft: '#AE97DB',
    tint: '#F3EEFC',
    border: '#D2C2EE',
    zoneFill: '#F6F2FC',
    nodeFill: '#FCFAFF',
    extrude: '#E8DEF8',
  },
  // TCA Cycle: Mint Green
  tca: {
    primary: '#4AA172',
    dark: '#276B47',
    soft: '#86C9A4',
    tint: '#ECF8F0',
    border: '#B6DFC6',
    zoneFill: '#F0FAF3',
    nodeFill: '#F9FEFB',
    extrude: '#DAEEDF',
  },
  // Fermentation: Pastel Pink
  fermentation: {
    primary: '#C1627B',
    dark: '#964259',
    soft: '#E39BAE',
    tint: '#FDF0F4',
    border: '#EFC0CD',
    zoneFill: '#FEF4F7',
    nodeFill: '#FFFAFC',
    extrude: '#F7DFE6',
  },
  // Terpene Biosynthesis: Soft Peach
  terpene: {
    primary: '#C4774E',
    dark: '#96502D',
    soft: '#E3A785',
    tint: '#FDF3EC',
    border: '#F0CEB7',
    zoneFill: '#FEF6F0',
    nodeFill: '#FFFBF8',
    extrude: '#F7E5D7',
  },
  // Amino Acid Biosynthesis: Butter Yellow
  amino: {
    primary: '#B68C2E',
    dark: '#7F5D14',
    soft: '#DEC06F',
    tint: '#FEF9E6',
    border: '#ECD795',
    zoneFill: '#FEFAEC',
    nodeFill: '#FFFDFA',
    extrude: '#F7ECC9',
  },
  // Fatty Acid Biosynthesis: Soft Sky-Lavender
  fatty: {
    primary: '#5580B4',
    dark: '#365D8D',
    soft: '#95B5DB',
    tint: '#EEF6FC',
    border: '#C6DAEE',
    zoneFill: '#F2F7FC',
    nodeFill: '#FAFDFE',
    extrude: '#DCE9F5',
  },
};

function getDedicatedNodeColors(
  met: NetworkMetabolite,
  pathwayId: DedicatedPathwayId,
  isActive: boolean,
  isLit: boolean,
  isFocus: boolean
) {
  const theme = PATHWAY_COLOR_THEMES[pathwayId];

  if (!isActive) {
    return {
      fill: '#F9F0F3',
      extrude: '#F0E1E6',
      stroke: isFocus ? '#927D83' : '#E6D0D7',
      halo: '#B6A2A8',
      topRim: 'transparent',
      tag: '#927D83',
      title: '#927D83',
      conc: '#927D83',
      unit: '#AD9BA1',
    };
  }

  if (met.type === 'byproduct') {
    return {
      fill: '#FEF4F7',
      extrude: '#F5DFE6',
      stroke: isLit ? '#C1627B' : '#E39BAE',
      halo: '#C1627B',
      topRim: '#E39BAE',
      tag: '#964259',
      title: '#594A50',
      conc: '#964259',
      unit: '#927D83',
    };
  }

  if (met.type === 'energy') {
    return {
      fill: '#FEF9E8',
      extrude: '#F5E8C3',
      stroke: isLit ? '#B68C2E' : '#DFC272',
      halo: '#D4A848',
      topRim: '#DFC272',
      tag: '#7F5D14',
      title: '#594A50',
      conc: '#7F5D14',
      unit: '#927D83',
    };
  }

  if (met.type === 'target' || met.type === 'substrate') {
    return {
      fill: theme.nodeFill,
      extrude: theme.extrude,
      stroke: isLit ? theme.primary : theme.border,
      halo: theme.primary,
      topRim: theme.primary,
      tag: theme.dark,
      title: '#594A50',
      conc: theme.dark,
      unit: '#927D83',
    };
  }

  return {
    fill: '#FFFCF9',
    extrude: theme.extrude,
    stroke: isLit ? theme.primary : theme.border,
    halo: theme.primary,
    topRim: theme.soft,
    tag: theme.dark,
    title: '#594A50',
    conc: theme.dark,
    unit: '#927D83',
  };
}

function formatCofactorSummary(rxn: NetworkReaction): string | null {
  if (rxn.cofactorOut && rxn.cofactorIn) {
    if (rxn.cofactorOut.startsWith('+')) return rxn.cofactorOut;
    return `${rxn.cofactorIn} → ${rxn.cofactorOut}`;
  }
  if (rxn.cofactorOut) return rxn.cofactorOut;
  if (rxn.cofactorIn) return `Uses ${rxn.cofactorIn}`;
  return null;
}

export const DedicatedPathwayView: React.FC<DedicatedPathwayViewProps> = ({
  pathwayId,
  networkState,
  strainComparison,
  isRunning,
  isFullscreen = false,
  onToggleFullscreen,
  onBackToExplorer,
  onOpenFullNetwork,
  onInspect,
  onViewImpact,
  onRestartSimulation,
  animationActive = false,
  animationRunToken = 0,
  animationSpeed = 'normal',
  onChangeAnimationSpeed,
  onOpenAnimationSelector,
  onExitAnimation,
}) => {
  const [is3D, setIs3D] = useState(false);
  const [camPitch, setCamPitch] = useState(14);
  const [camYaw, setCamYaw] = useState(-3);
  const [animateFlux, setAnimateFlux] = useState(true);

  const [hoveredMetId, setHoveredMetId] = useState<string | null>(null);
  const [hoveredRxnId, setHoveredRxnId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Pathway Animation Mode state
  const [animPhase, setAnimPhase] = useState<AnimationPhase>('overview');
  const [animStepIndex, setAnimStepIndex] = useState(0);
  const [animPaused, setAnimPaused] = useState(false);
  const [stepElapsedMs, setStepElapsedMs] = useState(0);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const stepElapsedRef = useRef(stepElapsedMs);
  zoomRef.current = zoom;
  panRef.current = pan;
  stepElapsedRef.current = stepElapsedMs;

  const animRafRef = useRef<number | null>(null);
  const animTimerRef = useRef<number | null>(null);
  const animTickRef = useRef<number | null>(null);
  const remainingExplainMsRef = useRef<number | null>(null);
  const animPausedRef = useRef(animPaused);
  const networkStateRef = useRef(networkState);
  animPausedRef.current = animPaused;
  networkStateRef.current = networkState;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    moved: boolean;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
    moved: false,
  });

  // Reset pan/zoom cleanly whenever switching between pathways
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setHoveredMetId(null);
    setHoveredRxnId(null);
    setSelectedNodeId(null);
  }, [pathwayId]);

  const cardMeta = useMemo(
    () =>
      PATHWAY_EXPLORER_CARDS.find((c) => c.id === pathwayId) ??
      PATHWAY_EXPLORER_CARDS[0],
    [pathwayId]
  );
  const theme = PATHWAY_COLOR_THEMES[pathwayId];

  const layout = useMemo(
    () => computeDedicatedPathwayLayout(pathwayId),
    [pathwayId]
  );
  const metabolites = useMemo(
    () => getDedicatedPathwayMetabolites(pathwayId),
    [pathwayId]
  );
  const reactions = useMemo(
    () => getDedicatedPathwayReactions(pathwayId),
    [pathwayId]
  );
  const animSteps = useMemo(
    () => buildPathwayAnimationSteps(pathwayId),
    [pathwayId]
  );
  const completionSummary = useMemo(
    () => computePathwayCompletionSummary(pathwayId),
    [pathwayId]
  );

  const clearAnimTimers = useCallback(() => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    if (animTimerRef.current !== null) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    if (animTickRef.current !== null) {
      window.clearInterval(animTickRef.current);
      animTickRef.current = null;
    }
  }, []);

  const animateCameraTo = useCallback(
    (target: CameraPose, durationMs: number, onComplete?: () => void) => {
      if (animRafRef.current !== null) {
        window.cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || durationMs <= 0) {
        setZoom(target.zoom);
        setPan({ x: target.panX, y: target.panY });
        onComplete?.();
        return;
      }

      const startZoom = zoomRef.current;
      const startPanX = panRef.current.x;
      const startPanY = panRef.current.y;
      const startTime = performance.now();

      const frame = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        const eased =
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        setZoom(startZoom + (target.zoom - startZoom) * eased);
        setPan({
          x: startPanX + (target.panX - startPanX) * eased,
          y: startPanY + (target.panY - startPanY) * eased,
        });

        if (t < 1) {
          animRafRef.current = window.requestAnimationFrame(frame);
        } else {
          animRafRef.current = null;
          onComplete?.();
        }
      };

      animRafRef.current = window.requestAnimationFrame(frame);
    },
    []
  );

  const jumpToStep = useCallback(
    (idx: number) => {
      const targetStep = animSteps[idx];
      if (!targetStep) return;
      clearAnimTimers();
      remainingExplainMsRef.current = null;
      setAnimStepIndex(idx);
      setStepElapsedMs(0);

      const liveRxn = networkStateRef.current.reactions[targetStep.reaction.id];
      const isStepKO = Boolean(liveRxn?.isKO || (liveRxn && liveRxn.expr <= 0));

      if (animPausedRef.current || isStepKO) {
        const { camera: stepCam } = computeStepCameraPose(layout, targetStep);
        setAnimPhase('focusing');
        animateCameraTo(stepCam, 560, () => {
          const latestRxn = networkStateRef.current.reactions[targetStep.reaction.id];
          if (latestRxn?.isKO || (latestRxn && latestRxn.expr <= 0)) {
            setAnimPaused(true);
            setAnimPhase('blocked');
          } else {
            setAnimPhase('explaining');
          }
        });
      } else {
        setAnimPhase('focusing');
      }
    },
    [animSteps, clearAnimTimers, layout, animateCameraTo]
  );

  const triggerCompletion = useCallback(() => {
    clearAnimTimers();
    remainingExplainMsRef.current = null;
    setAnimPaused(false);
    setAnimPhase('completed');
  }, [clearAnimTimers]);

  const restartAnimation = useCallback(() => {
    clearAnimTimers();
    remainingExplainMsRef.current = null;
    setIs3D(false);
    setAnimPaused(false);
    setAnimStepIndex(0);
    setStepElapsedMs(0);
    setAnimPhase('overview');
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [clearAnimTimers]);

  // Initialize or clean up Animation Mode whenever activated / switched / exited
  useEffect(() => {
    if (!animationActive) {
      clearAnimTimers();
      remainingExplainMsRef.current = null;
      return;
    }

    restartAnimation();
    return () => {
      clearAnimTimers();
    };
  }, [animationActive, animationRunToken, pathwayId, restartAnimation, clearAnimTimers]);

  // Declarative step-by-step phase driver with clean pause/resume support
  useEffect(() => {
    if (!animationActive) return;

    if (animPhase === 'completed') {
      animateCameraTo({ zoom: 1, panX: 0, panY: 0 }, 780);
      return () => clearAnimTimers();
    }

    if (animPaused) {
      if (animPhase === 'explaining') {
        const totalMs = ANIMATION_SPEEDS[animationSpeed].ms;
        remainingExplainMsRef.current = Math.max(
          0,
          totalMs - stepElapsedRef.current
        );
      }
      clearAnimTimers();
      return;
    }

    if (animPhase === 'overview') {
      animTimerRef.current = window.setTimeout(() => {
        setAnimStepIndex(0);
        setStepElapsedMs(0);
        setAnimPhase('focusing');
      }, 650);
      return () => clearAnimTimers();
    }

    if (animPhase === 'transition') {
      const targetStep = animSteps[animStepIndex];
      if (!targetStep) return;
      const { camera: stepCam } = computeStepCameraPose(layout, targetStep);
      const curZoom = Math.max(0.5, zoomRef.current);
      const pullbackZoom = Math.max(
        1.0,
        Math.min(curZoom, stepCam.zoom) * 0.72
      );
      const curWorldX = (layout.width * 0.5 - panRef.current.x) / curZoom;
      const curWorldY = (layout.height * 0.5 - panRef.current.y) / curZoom;
      const tgtWorldX = (layout.width * 0.5 - stepCam.panX) / stepCam.zoom;
      const tgtWorldY = (layout.height * 0.5 - stepCam.panY) / stepCam.zoom;
      const midWorldX = (curWorldX + tgtWorldX) * 0.5;
      const midWorldY = (curWorldY + tgtWorldY) * 0.5;
      const pullbackCam: CameraPose = {
        zoom: pullbackZoom,
        panX: layout.width * 0.5 - midWorldX * pullbackZoom,
        panY: layout.height * 0.5 - midWorldY * pullbackZoom,
      };
      animateCameraTo(pullbackCam, 420, () => {
        if (!animPausedRef.current) {
          setAnimPhase('focusing');
        }
      });
      return () => clearAnimTimers();
    }

    if (animPhase === 'blocked') {
      clearAnimTimers();
      return;
    }

    if (animPhase === 'focusing') {
      const targetStep = animSteps[animStepIndex];
      if (!targetStep) return;
      const { camera: stepCam } = computeStepCameraPose(layout, targetStep);
      animateCameraTo(stepCam, 700, () => {
        const liveRxn = networkStateRef.current.reactions[targetStep.reaction.id];
        const isStepKO = Boolean(liveRxn?.isKO || (liveRxn && liveRxn.expr <= 0));
        if (isStepKO) {
          setAnimPaused(true);
          setAnimPhase('blocked');
        } else if (!animPausedRef.current) {
          setAnimPhase('explaining');
        }
      });
      return () => clearAnimTimers();
    }

    if (animPhase === 'explaining') {
      const currentStep = animSteps[animStepIndex];
      const liveRxn = currentStep
        ? networkStateRef.current.reactions[currentStep.reaction.id]
        : undefined;
      if (liveRxn?.isKO || (liveRxn && liveRxn.expr <= 0)) {
        setAnimPaused(true);
        setAnimPhase('blocked');
        return;
      }

      const totalMs = ANIMATION_SPEEDS[animationSpeed].ms;
      const remaining = Math.min(
        totalMs,
        remainingExplainMsRef.current ?? totalMs
      );
      const alreadyElapsed = totalMs - remaining;
      const startTs = performance.now();

      animTickRef.current = window.setInterval(() => {
        const nextElapsed = Math.min(
          totalMs,
          alreadyElapsed + (performance.now() - startTs)
        );
        setStepElapsedMs(nextElapsed);
      }, 80);

      animTimerRef.current = window.setTimeout(() => {
        remainingExplainMsRef.current = null;
        setStepElapsedMs(totalMs);
        if (animStepIndex + 1 < animSteps.length) {
          setAnimStepIndex((prev) => prev + 1);
          setStepElapsedMs(0);
          setAnimPhase('transition');
        } else {
          setAnimPhase('completed');
        }
      }, remaining);

      return () => clearAnimTimers();
    }
  }, [
    animationActive,
    animPhase,
    animPaused,
    animStepIndex,
    animationSpeed,
    animSteps,
    layout,
    clearAnimTimers,
    animateCameraTo,
  ]);

  // Synchronize live KO / Restore changes while viewing a reaction step
  useEffect(() => {
    if (!animationActive) return;
    const step = animSteps[animStepIndex];
    if (!step) return;
    const liveRxn = networkState.reactions[step.reaction.id];
    const isStepKO = Boolean(liveRxn?.isKO || (liveRxn && liveRxn.expr <= 0));

    if (animPhase === 'explaining' && isStepKO) {
      clearAnimTimers();
      setAnimPaused(true);
      setAnimPhase('blocked');
    } else if (animPhase === 'blocked' && !isStepKO) {
      setAnimPhase('explaining');
    }
  }, [
    animationActive,
    animPhase,
    animStepIndex,
    animSteps,
    networkState,
    clearAnimTimers,
  ]);

  const clampPan = useCallback(
    (nx: number, ny: number, z: number) => {
      const maxPanX = layout.width * Math.max(0.65, z * 0.72);
      const maxPanY = layout.height * Math.max(0.65, z * 0.72);
      const minPanX = -layout.width * Math.max(0.75, z * 0.88);
      const minPanY = -layout.height * Math.max(0.75, z * 0.88);
      return {
        x: clamp(nx, minPanX, maxPanX),
        y: clamp(ny, minPanY, maxPanY),
      };
    },
    [layout.width, layout.height]
  );

  const getViewBoxScaleInfo = useCallback(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return null;
    const rect = svgEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const baseScale = Math.min(rect.width / layout.width, rect.height / layout.height);
    const offsetX = (rect.width - layout.width * baseScale) / 2;
    const offsetY = (rect.height - layout.height * baseScale) / 2;
    return { rect, baseScale, offsetX, offsetY };
  }, [layout.width, layout.height]);

  const zoomAroundClientPoint = useCallback(
    (clientX: number, clientY: number, factor: number) => {
      const info = getViewBoxScaleInfo();
      const newZoom = clamp(zoom * factor, MIN_ZOOM, MAX_ZOOM);
      if (!info) {
        setZoom(newZoom);
        return;
      }
      const vx = (clientX - info.rect.left - info.offsetX) / info.baseScale;
      const vy = (clientY - info.rect.top - info.offsetY) / info.baseScale;
      const worldX = (vx - pan.x) / zoom;
      const worldY = (vy - pan.y) / zoom;
      const nextPan = clampPan(vx - worldX * newZoom, vy - worldY * newZoom, newZoom);
      setZoom(newZoom);
      setPan(nextPan);
    },
    [getViewBoxScaleInfo, zoom, pan.x, pan.y, clampPan]
  );

  const handleZoomButton = useCallback(
    (factor: number) => {
      const info = getViewBoxScaleInfo();
      if (!info) {
        setZoom((z) => clamp(z * factor, MIN_ZOOM, MAX_ZOOM));
        return;
      }
      const cx = info.rect.left + info.rect.width / 2;
      const cy = info.rect.top + info.rect.height / 2;
      zoomAroundClientPoint(cx, cy, factor);
    },
    [getViewBoxScaleInfo, zoomAroundClientPoint]
  );

  const handleResetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleFitScreen = useCallback(() => {
    setZoom(0.96);
    setPan({
      x: Math.round(layout.width * 0.02),
      y: Math.round(layout.height * 0.02),
    });
  }, [layout.width, layout.height]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (animationActive && !animPaused) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      zoomAroundClientPoint(e.clientX, e.clientY, factor);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAroundClientPoint, animationActive, animPaused]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (animationActive && !animPaused) return;
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('[data-hud="true"]')
    ) {
      return;
    }

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values()) as Array<{
        x: number;
        y: number;
      }>;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = { dist, zoom };
      dragStateRef.current.dragging = false;
      return;
    }

    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values()) as Array<{
        x: number;
        y: number;
      }>;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (pinchStartRef.current.dist > 10) {
        const nextZoom = clamp(
          (pinchStartRef.current.zoom * dist) / pinchStartRef.current.dist,
          MIN_ZOOM,
          MAX_ZOOM
        );
        setZoom(nextZoom);
      }
      return;
    }

    if (!dragStateRef.current.dragging) return;
    const dxScreen = e.clientX - dragStateRef.current.startX;
    const dyScreen = e.clientY - dragStateRef.current.startY;
    if (Math.hypot(dxScreen, dyScreen) > 4) {
      dragStateRef.current.moved = true;
    }
    if (!dragStateRef.current.moved) return;

    const info = getViewBoxScaleInfo();
    const scale = info ? info.baseScale : 0.55;
    const nextPan = clampPan(
      dragStateRef.current.origPanX + dxScreen / scale,
      dragStateRef.current.origPanY + dyScreen / scale,
      zoom
    );
    setPan(nextPan);
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    dragStateRef.current.dragging = false;
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 30);
  };

  const hoveredMet = hoveredMetId
    ? metabolites.find((m) => m.id === hoveredMetId)
    : undefined;
  const hoveredRxn = hoveredRxnId
    ? reactions.find((r) => r.id === hoveredRxnId)
    : undefined;

  const currentAnimStep = animSteps[animStepIndex];
  const currentStepCameraInfo = useMemo(() => {
    if (!animationActive || !currentAnimStep) return null;
    return computeStepCameraPose(layout, currentAnimStep);
  }, [animationActive, currentAnimStep, layout]);

  const handleAnimPrevStep = () => {
    if (animPhase === 'completed') {
      jumpToStep(animSteps.length - 1);
      return;
    }
    if (animStepIndex > 0) {
      jumpToStep(animStepIndex - 1);
    }
  };

  const handleAnimNextStep = () => {
    if (animPhase === 'overview') {
      jumpToStep(0);
      return;
    }
    if (animStepIndex + 1 < animSteps.length) {
      jumpToStep(animStepIndex + 1);
    } else {
      triggerCompletion();
    }
  };

  const handleAnimPlayOrResume = () => {
    if (animPhase === 'completed') {
      restartAnimation();
      return;
    }
    setAnimPaused(false);
  };

  const handleAnimPause = () => {
    setAnimPaused(true);
  };

  const handleExitAnim = () => {
    clearAnimTimers();
    remainingExplainMsRef.current = null;
    setAnimPaused(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    onExitAnimation?.();
  };

  const handleChangeSpeed = (nextSpeed: AnimationSpeedKey) => {
    remainingExplainMsRef.current = null;
    setStepElapsedMs(0);
    onChangeAnimationSpeed?.(nextSpeed);
  };

  const boardStyle = is3D
    ? { transform: `rotateX(${camPitch}deg) rotateY(${camYaw}deg)` }
    : undefined;

  const isStepFocused =
    animationActive &&
    (animPhase === 'focusing' ||
      animPhase === 'explaining' ||
      animPhase === 'blocked' ||
      animPhase === 'transition');
  const focusedRxnId = isStepFocused ? currentAnimStep?.reaction.id : null;
  const focusedMetIds = useMemo(
    () =>
      new Set<string>(
        isStepFocused && currentAnimStep
          ? currentAnimStep.activeMetaboliteIds
          : []
      ),
    [isStepFocused, currentAnimStep]
  );

  const currentStepImpact = useMemo(() => {
    if (!animationActive || !currentAnimStep || !strainComparison) return null;
    return analyzeReactionRegulationImpact(
      currentAnimStep.reaction.id,
      networkState,
      strainComparison.wtNetworkState,
      strainComparison
    );
  }, [animationActive, currentAnimStep, networkState, strainComparison]);

  const handleRestartSimAndAnim = useCallback(() => {
    onRestartSimulation?.();
    restartAnimation();
  }, [onRestartSimulation, restartAnimation]);

  return (
    <div
      id="dedicatedPathwayView"
      data-pathway-id={pathwayId}
      data-animation-active={animationActive ? 'true' : 'false'}
      data-animation-phase={animationActive ? animPhase : undefined}
      className="flex flex-col flex-1 min-h-0"
    >
      {/* Header Row */}
      <div className="pb-3.5 border-b border-[#F0DDE1] shrink-0 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (animationActive) handleExitAnim();
              onBackToExplorer();
            }}
            className="pookie-pill-btn px-3.5 py-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] text-[#594A50] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
            <span>Back to Pathway Explorer</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            {onOpenAnimationSelector && (
              <button
                type="button"
                onClick={onOpenAnimationSelector}
                data-testid="play-pathway-btn"
                className="pookie-pill-btn px-3.5 py-1.5 bg-[#C5E5D1] hover:bg-[#B2DBC2] border-[1.5px] border-[#96CEAB] text-[#226641] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{animationActive ? 'Switch Pathway' : 'Play Pathway'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (animationActive) handleExitAnim();
                onOpenFullNetwork();
              }}
              className="pookie-pill-btn px-3.5 py-1.5 bg-[#BFDFF2]/85 hover:bg-[#BFDFF2] border-[1.5px] border-[#96C7E6] text-[#2A5E82] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Full Metabolic Network</span>
            </button>

            {!animationActive && (
              <>
                <button
                  type="button"
                  onClick={() => setAnimateFlux((prev) => !prev)}
                  aria-pressed={animateFlux}
                  title={animateFlux ? 'Pause Flux Particles' : 'Resume Flux Particles'}
                  className={`pookie-pill-btn px-3 py-1.5 border-[1.5px] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    animateFlux
                      ? 'bg-[#FFFCF9] border-[#C5E5D1] text-[#276B47] hover:bg-[#EEF9F2]'
                      : 'bg-[#F7E3A5]/80 border-[#E5C970] text-[#7F5D14]'
                  }`}
                >
                  {animateFlux ? (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {animateFlux ? 'Flux Motion' : 'Motion Paused'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIs3D((prev) => !prev)}
                  aria-pressed={is3D}
                  aria-label="Toggle 3D perspective view"
                  className={`pookie-pill-btn px-3 py-1.5 border-[1.5px] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    is3D
                      ? 'bg-[#D8C9F0]/80 border-[#BBA5E2] text-[#5E4494]'
                      : 'bg-[#FFFCF9] border-[#F0DDE1] text-[#594A50] hover:bg-[#FFF2F4]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-[#5E4494]" aria-hidden="true" />
                  <span>{is3D ? '3D View' : '2D View'}</span>
                </button>
              </>
            )}

            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-pressed={isFullscreen}
                aria-label={
                  isFullscreen
                    ? `Exit fullscreen for ${cardMeta.title}`
                    : `Enter fullscreen for ${cardMeta.title}`
                }
                className="pookie-pill-btn px-3 py-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] text-[#594A50] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
                )}
                <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2
              id="pathway-heading"
              style={{ color: theme.dark }}
              className="text-[21px] font-bold leading-tight"
            >
              {cardMeta.title}
            </h2>
            <span
              style={{ backgroundColor: theme.tint, borderColor: theme.border, color: theme.dark }}
              className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border"
            >
              {metabolites.length} metabolites · {reactions.length}{' '}
              {reactions.length === 1 ? 'reaction' : 'reactions'} · {cardMeta.compartmentLabel}
            </span>
          </div>
          <p className="text-[13px] text-[#927D83] mt-0.5">
            {cardMeta.detailSummary}
          </p>
        </div>
      </div>

      {/* Main Dedicated Interactive Pathway Diagram */}
      <div
        ref={containerRef}
        id="pathwayContainer"
        data-view-mode={is3D ? '3d' : '2d'}
        data-sim-lit={isRunning ? 'true' : 'false'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        className={`relative mt-3.5 w-full border-[1.5px] rounded-[20px] overflow-hidden select-none touch-none transition-colors duration-300 shadow-[inset_0_2px_12px_rgba(208,152,168,0.12)] ${
          isRunning
            ? 'pookie-dot-paper border-[#F0DDE1]'
            : 'bg-[#FBF0F3] bg-[radial-gradient(#ECCAD4_1px,transparent_1px)] [background-size:22px_22px] border-[#EAD0D8]'
        } ${is3D ? 'pathway-stage-3d' : ''} ${
          isFullscreen
            ? 'flex-1 min-h-0'
            : 'h-[450px] sm:h-[500px] xl:h-[570px] min-h-[420px]'
        } cursor-grab active:cursor-grabbing`}
      >
        {/* Top-Left Floating Pill Zoom & Pan HUD */}
        <div
          data-hud="true"
          className={`absolute ${
            animationActive &&
            (animPhase === 'explaining' || animPhase === 'blocked') &&
            currentStepCameraInfo?.infoAnchor === 'top-left'
              ? 'bottom-3 left-3'
              : 'top-3 left-3'
          } z-20 flex flex-wrap items-center gap-1 bg-[#FFFCF9]/95 border-[1.5px] border-[#F0DDE1] rounded-full p-1 px-1.5 shadow-[0_6px_16px_-4px_rgba(208,152,168,0.28)]`}
        >
          {animationActive ? (
            <span
              id="zoomLevelReadout"
              className="px-2.5 py-0.5 text-[11.5px] font-mono font-bold text-[#594A50] tabular-nums"
            >
              Zoom {Math.round(zoom * 100)}%
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleZoomButton(1.22)}
                aria-label="Zoom in pathway"
                title="Zoom In"
                className="p-1.5 rounded-full hover:bg-[#FFF2F4] text-[#594A50] transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleZoomButton(1 / 1.22)}
                aria-label="Zoom out pathway"
                title="Zoom Out"
                className="p-1.5 rounded-full hover:bg-[#FFF2F4] text-[#594A50] transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" aria-hidden="true" />
              </button>
              <span
                id="zoomLevelReadout"
                className="px-1.5 text-[11.5px] font-mono font-bold text-[#594A50] tabular-nums min-w-[42px] text-center"
              >
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleFitScreen}
                aria-label="Fit pathway to screen"
                title="Fit to Screen"
                className="px-2.5 py-1 rounded-full hover:bg-[#FFF2F4] text-xs font-bold text-[#594A50] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Maximize className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
                <span>Fit</span>
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset zoom and pan"
                title="Reset Zoom (100%)"
                className="px-2.5 py-1 rounded-full hover:bg-[#FFF2F4] text-xs font-bold text-[#594A50] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </>
          )}
        </div>

        {/* Optional 3D Camera Controls */}
        {is3D && (
          <div
            data-hud="true"
            className="absolute top-14 left-3 z-20 flex items-center gap-3 bg-[#FFFCF9]/95 border-[1.5px] border-[#F0DDE1] rounded-full px-3.5 py-1.5 shadow-[0_6px_16px_-4px_rgba(208,152,168,0.28)] text-xs"
          >
            <span style={{ color: theme.primary }} className="inline-flex items-center gap-1 font-mono font-bold">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              3D Cam
            </span>
            <label className="flex items-center gap-1.5 text-[11.5px] font-mono text-[#594A50]">
              Tilt
              <input
                type="range"
                min={0}
                max={26}
                step={1}
                value={camPitch}
                onChange={(e) => setCamPitch(parseInt(e.target.value, 10))}
                className="w-16 scientific-slider slider-lavender"
                aria-label="3D camera pitch tilt"
              />
            </label>
            <label className="flex items-center gap-1.5 text-[11.5px] font-mono text-[#594A50]">
              Yaw
              <input
                type="range"
                min={-14}
                max={14}
                step={1}
                value={camYaw}
                onChange={(e) => setCamYaw(parseInt(e.target.value, 10))}
                className="w-16 scientific-slider slider-lavender"
                aria-label="3D camera yaw rotation"
              />
            </label>
          </div>
        )}

        {/* Interactive Hover Tooltip */}
        {!animationActive && (hoveredMet || hoveredRxn) && (
          <div
            data-hud="true"
            role="status"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-[#FFFCF9]/98 border-[1.5px] border-[#F0DDE1] rounded-[16px] px-4 py-2 shadow-[0_10px_24px_-6px_rgba(208,152,168,0.34)] max-w-sm"
          >
            {hoveredMet && (
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13px] font-bold text-[#594A50]">
                    {hoveredMet.name}
                  </span>
                  <span style={{ color: theme.primary }} className="text-[13px] font-mono font-bold tabular-nums">
                    {(networkState.concentrations[hoveredMet.id] ?? 0).toFixed(3)} mM
                  </span>
                </div>
                <p className="text-[11.5px] font-mono text-[#927D83] mt-0.5">
                  {hoveredMet.formula} · {hoveredMet.compartment} · KEGG {hoveredMet.kegg}
                </p>
              </div>
            )}
            {hoveredRxn && (
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13px] font-bold text-[#594A50]">
                    {hoveredRxn.name} ({hoveredRxn.code})
                  </span>
                  <span style={{ color: theme.primary }} className="text-[13px] font-mono font-bold tabular-nums">
                    {(networkState.reactions[hoveredRxn.id]?.rate ?? 0).toFixed(2)} mmol/h
                  </span>
                </div>
                <p className="text-[11.5px] font-mono text-[#927D83] mt-0.5">
                  EC {hoveredRxn.ec} · {hoveredRxn.from} → {hoveredRxn.to}
                  {hoveredRxn.cofactorOut ? ` (${hoveredRxn.cofactorOut})` : ''}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Animation Mode Floating Reaction Information Panel (Desktop/Tablet inside stage) */}
        {animationActive &&
          (animPhase === 'explaining' || animPhase === 'blocked') &&
          currentAnimStep &&
          currentStepCameraInfo && (
            <ReactionInfoPanel
              step={currentAnimStep}
              theme={theme}
              anchor={currentStepCameraInfo.infoAnchor}
              isPaused={animPaused}
              isBlockedPhase={animPhase === 'blocked'}
              stepElapsedMs={stepElapsedMs}
              stepDurationMs={ANIMATION_SPEEDS[animationSpeed].ms}
              impact={currentStepImpact}
              onViewImpact={onViewImpact}
              onContinueExploration={handleExitAnim}
              onChangeEnzymeActivity={(rxnId) => onInspect({ id: rxnId, kind: 'enzyme' })}
              onRestartSimulation={handleRestartSimAndAnim}
            />
          )}

        {/* SVG Pathway Diagram */}
        <div
          style={boardStyle}
          className={`w-full h-full ${is3D ? 'pathway-board-3d' : 'pathway-board-2d'}`}
        >
          <svg
            ref={svgRef}
            id="pathwaySvg"
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            preserveAspectRatio="xMidYMid meet"
            onClick={(e) => {
              if (e.target === svgRef.current && !dragStateRef.current.moved) {
                setSelectedNodeId(null);
              }
            }}
            className="block w-full h-full select-none"
          >
            <defs>
              <marker id="ded-arrow-lit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={theme.primary} />
              </marker>
              <marker id="ded-arrow-soft" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.6" markerHeight="5.6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={theme.soft} />
              </marker>
              <marker id="ded-arrow-synth-lit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#7442A8" />
              </marker>
              <marker id="ded-arrow-synth" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.6" markerHeight="5.6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#A57FD0" />
              </marker>
              <marker id="ded-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.4" markerHeight="6.4" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E7A48" />
              </marker>
              <marker id="ded-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#B4690E" />
              </marker>
              <marker id="ded-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.4" markerHeight="6.4" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#C45C73" />
              </marker>
              <marker id="ded-arrow-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#C5B6BC" />
              </marker>
            </defs>

            <rect x={0} y={0} width={1} height={1} fill="none" opacity={0} aria-hidden="true" />

            <g
              id="networkViewport"
              transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
            >
              {/* Zones / Biological Compartments */}
              {layout.zones.map((zone) => {
                const fillColor =
                  zone.tone === 'mitochondria'
                    ? '#F3EFFB'
                    : zone.tone === 'synthetic'
                    ? '#F6F0FC'
                    : zone.tone === 'extracellular'
                    ? theme.tint
                    : theme.zoneFill;

                const strokeColor =
                  zone.tone === 'mitochondria'
                    ? '#B8A4E3'
                    : zone.tone === 'synthetic'
                    ? '#C7A8EA'
                    : theme.border;

                return (
                  <g key={zone.id}>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx={18}
                      fill={fillColor}
                      fillOpacity={0.85}
                      stroke={strokeColor}
                      strokeOpacity={isRunning ? 0.9 : 0.52}
                      strokeWidth={1.5}
                      strokeDasharray={zone.tone === 'extracellular' ? '8 5' : undefined}
                    />
                    <text
                      x={zone.x + 22}
                      y={zone.y + 32}
                      fill={isRunning ? theme.dark : '#927D83'}
                      fontSize="14.5"
                      fontWeight="700"
                      fontFamily={SERIF_FONT}
                      letterSpacing="0.04em"
                    >
                      {zone.label}
                    </text>
                  </g>
                );
              })}

              {/* MPC Gate (when present, e.g. TCA Cycle) */}
              {layout.mpcGate && (
                <g aria-hidden="true">
                  <rect
                    x={layout.mpcGate.x}
                    y={layout.mpcGate.y}
                    width={layout.mpcGate.w}
                    height={layout.mpcGate.h}
                    rx={10}
                    fill={networkState.reactions.PDH?.lit ? '#FFFCF9' : '#F9F0F3'}
                    stroke={networkState.reactions.PDH?.lit ? theme.primary : '#E5D3D8'}
                    strokeWidth={1.5}
                  />
                  <text
                    x={layout.mpcGate.x + layout.mpcGate.w / 2}
                    y={layout.mpcGate.y + layout.mpcGate.h / 2 + 5}
                    textAnchor="middle"
                    fill={networkState.reactions.PDH?.lit ? theme.dark : '#927D83'}
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily={SERIF_FONT}
                  >
                    MPC
                  </text>
                </g>
              )}

              {/* Directional Reaction Connectors */}
              {reactions.map((rxn) => {
                const geom = layout.edges[rxn.id];
                if (!geom) return null;

                const live = networkState.reactions[rxn.id];
                const rate = live?.rate ?? 0;
                const isActive = Boolean(live?.active);
                const isLit = Boolean(live?.lit);
                const isKO = Boolean(live?.isKO);
                const hasSupply = live?.hasSupply ?? true;
                const isBottleneck = Boolean(live?.bottleneck);
                const regStatus: ReactionRegulationStatus =
                  live?.regulationStatus ?? (isKO ? 'ko' : !hasSupply ? 'downstream-blocked' : 'normal');

                const isAnimCompleted = animationActive && animPhase === 'completed';
                const isAnimFocusedRxn = isStepFocused && focusedRxnId === rxn.id;
                const isAnimDimmedRxn = isStepFocused && focusedRxnId !== rxn.id;

                const strokeWidth = isAnimFocusedRxn
                  ? regStatus === 'increased'
                    ? 5.0
                    : regStatus === 'reduced'
                    ? 3.2
                    : 4.2
                  : regStatus === 'ko' || regStatus === 'downstream-blocked' || !isActive
                  ? 2.2
                  : clamp(2.4 + rate * 0.24, 2.4, 5.4);

                const statusColor =
                  regStatus === 'ko'
                    ? '#C45C73'
                    : regStatus === 'downstream-blocked'
                    ? '#C5B6BC'
                    : regStatus === 'increased'
                    ? '#4DA67E'
                    : regStatus === 'reduced'
                    ? '#D99B52'
                    : isBottleneck
                    ? '#C45C73'
                    : rxn.type === 'heterologous'
                    ? isLit || isAnimFocusedRxn
                      ? '#8D6EC9'
                      : '#B59EE0'
                    : isLit || isAnimFocusedRxn
                    ? theme.primary
                    : theme.soft;

                const haloColor =
                  regStatus === 'ko'
                    ? '#C45C73'
                    : regStatus === 'downstream-blocked'
                    ? '#C5B6BC'
                    : regStatus === 'increased'
                    ? '#4DA67E'
                    : regStatus === 'reduced'
                    ? '#D99B52'
                    : isBottleneck
                    ? '#C45C73'
                    : rxn.type === 'heterologous'
                    ? '#8D6EC9'
                    : theme.primary;

                const markerId =
                  regStatus === 'ko' || isBottleneck
                    ? 'url(#ded-arrow-red)'
                    : regStatus === 'downstream-blocked' || !isActive
                    ? 'url(#ded-arrow-dim)'
                    : regStatus === 'increased'
                    ? 'url(#ded-arrow-green)'
                    : regStatus === 'reduced'
                    ? 'url(#ded-arrow-amber)'
                    : rxn.type === 'heterologous'
                    ? isLit || isAnimFocusedRxn
                      ? 'url(#ded-arrow-synth-lit)'
                      : 'url(#ded-arrow-synth)'
                    : isLit || isAnimFocusedRxn || isAnimCompleted
                    ? 'url(#ded-arrow-lit)'
                    : 'url(#ded-arrow-soft)';

                const particleColor = '#FFFCF9';

                const animSeconds = isAnimFocusedRxn
                  ? regStatus === 'increased'
                    ? 0.65
                    : regStatus === 'reduced'
                    ? 1.9
                    : 1.05
                  : clamp(2.0 - rate * 0.1, 0.45, 2.0);

                const canFlow = !isKO && hasSupply && rate > 0.05;
                const edgeOpacity = isAnimDimmedRxn
                  ? 0.95
                  : isAnimFocusedRxn
                  ? 1
                  : regStatus === 'ko'
                  ? 0.92
                  : regStatus === 'downstream-blocked' || !isActive
                  ? 0.48
                  : 0.95;

                const showDirectionalFlow =
                  canFlow &&
                  (isAnimFocusedRxn ||
                    (isAnimCompleted && isActive) ||
                    (!isStepFocused && isLit && animateFlux));

                return (
                  <g
                    key={`ded-rxn-${rxn.id}`}
                    data-pathway-id={rxn.id}
                    data-active={isActive ? 'true' : 'false'}
                    data-lit={isLit ? 'true' : 'false'}
                    data-regulation-status={regStatus}
                    data-anim-focused={isAnimFocusedRxn ? 'true' : 'false'}
                    style={{ transition: 'opacity 300ms ease' }}
                    opacity={isAnimDimmedRxn ? 0.34 : 1}
                  >
                    {isAnimFocusedRxn && (
                      <path
                        d={geom.pathD}
                        fill="none"
                        stroke={haloColor}
                        strokeWidth={strokeWidth + (regStatus === 'ko' ? 12 : 9)}
                        strokeLinecap="round"
                        opacity={regStatus === 'ko' ? 0.32 : 0.22}
                      />
                    )}
                    {isAnimFocusedRxn && geom.secondaryPathD && (
                      <path
                        d={geom.secondaryPathD}
                        fill="none"
                        stroke={haloColor}
                        strokeWidth={strokeWidth + 7}
                        strokeLinecap="round"
                        opacity={0.2}
                      />
                    )}
                    {geom.secondaryPathD && (
                      <path
                        d={geom.secondaryPathD}
                        fill="none"
                        stroke={statusColor}
                        strokeWidth={Math.max(2.0, strokeWidth * 0.85)}
                        strokeDasharray={
                          regStatus === 'ko' || regStatus === 'downstream-blocked' || !isActive
                            ? '6 6'
                            : undefined
                        }
                        strokeLinecap="round"
                        markerEnd={markerId}
                        opacity={!isActive && !isAnimFocusedRxn ? 0.5 : 0.95}
                      />
                    )}
                    {!isStepFocused && isLit && isBottleneck && (
                      <path
                        d={geom.pathD}
                        fill="none"
                        stroke={haloColor}
                        strokeWidth={strokeWidth + 6}
                        strokeLinecap="round"
                        className="bottleneck-pulse"
                        opacity={0.35}
                      />
                    )}
                    {geom.stem && (
                      <line
                        x1={geom.stem.x1}
                        y1={geom.stem.y1}
                        x2={geom.stem.x2}
                        y2={geom.stem.y2}
                        stroke={statusColor}
                        strokeWidth={isAnimFocusedRxn ? 1.8 : 1.3}
                        strokeDasharray="3 3"
                        opacity={isLit || isAnimFocusedRxn ? 0.9 : 0.45}
                      />
                    )}
                    <path
                      d={geom.pathD}
                      fill="none"
                      stroke={statusColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={
                        regStatus === 'ko' || regStatus === 'downstream-blocked' || !isActive
                          ? '7 6'
                          : undefined
                      }
                      strokeLinecap="round"
                      markerEnd={markerId}
                      opacity={edgeOpacity}
                    />
                    {showDirectionalFlow && (
                      <path
                        d={geom.pathD}
                        fill="none"
                        stroke={particleColor}
                        strokeWidth={Math.max(2.0, strokeWidth * 0.48)}
                        strokeLinecap="round"
                        className="flux-flow-animated"
                        style={{ animationDuration: `${animSeconds}s` }}
                      />
                    )}
                    {isAnimFocusedRxn && canFlow && geom.secondaryPathD && (
                      <path
                        d={geom.secondaryPathD}
                        fill="none"
                        stroke={particleColor}
                        strokeWidth={Math.max(1.8, strokeWidth * 0.42)}
                        strokeLinecap="round"
                        className="flux-flow-animated"
                        style={{ animationDuration: `${animSeconds}s` }}
                      />
                    )}
                  </g>
                );
              })}

              {/* Metabolite Cards & Clickable Enzyme Badges */}
              <g id="pathwayNodes">
                {metabolites.map((met) => {
                  const box = layout.nodes[met.id];
                  if (!box) return null;

                  const focusedRxnLive = currentAnimStep
                    ? networkState.reactions[currentAnimStep.reaction.id]
                    : undefined;
                  const focusedRegStatus = focusedRxnLive?.regulationStatus ?? 'normal';

                  const isAnimCompleted = animationActive && animPhase === 'completed';
                  const isAnimMet = isStepFocused && focusedMetIds.has(met.id);
                  const isAnimDimmed = isStepFocused && !focusedMetIds.has(met.id);

                  const liveMetActive = Boolean(networkState.activeMetabolites[met.id]);
                  const isActive = isAnimMet
                    ? focusedRegStatus !== 'downstream-blocked'
                    : liveMetActive;
                  const isLit =
                    (isAnimMet &&
                      focusedRegStatus !== 'ko' &&
                      focusedRegStatus !== 'downstream-blocked') ||
                    (isAnimCompleted && liveMetActive) ||
                    (isRunning && liveMetActive);
                  const isFocus =
                    isAnimMet ||
                    hoveredMetId === met.id ||
                    selectedNodeId === met.id;
                  const baseColors = getDedicatedNodeColors(
                    met,
                    pathwayId,
                    isActive,
                    isLit,
                    isFocus
                  );

                  const isBlockedHighlightMet =
                    isAnimMet && focusedRegStatus === 'ko';
                  const isIncreasedHighlightMet =
                    isAnimMet && focusedRegStatus === 'increased';
                  const isReducedHighlightMet =
                    isAnimMet && focusedRegStatus === 'reduced';
                  const isDownstreamBlockedMet =
                    isAnimMet && focusedRegStatus === 'downstream-blocked';

                  const colors = isBlockedHighlightMet
                    ? {
                        ...baseColors,
                        fill: '#FCEBEF',
                        extrude: '#F4D4DD',
                        stroke: '#C45C73',
                        halo: '#C45C73',
                        topRim: '#C45C73',
                        tag: '#A13850',
                        conc: '#A13850',
                      }
                    : isIncreasedHighlightMet
                    ? {
                        ...baseColors,
                        fill: '#ECF7F0',
                        extrude: '#D4ECDD',
                        stroke: '#4DA67E',
                        halo: '#4DA67E',
                        topRim: '#4DA67E',
                        tag: '#256B49',
                        conc: '#256B49',
                      }
                    : isReducedHighlightMet
                    ? {
                        ...baseColors,
                        fill: '#FDF3E3',
                        extrude: '#F5E3C2',
                        stroke: '#D99B52',
                        halo: '#D99B52',
                        topRim: '#D99B52',
                        tag: '#8A5618',
                        conc: '#8A5618',
                      }
                    : isDownstreamBlockedMet
                    ? {
                        ...baseColors,
                        fill: '#F9F0F3',
                        extrude: '#EFE0E5',
                        stroke: '#C5B6BC',
                        halo: '#C5B6BC',
                        topRim: 'transparent',
                        tag: '#927D83',
                        title: '#927D83',
                        conc: '#927D83',
                      }
                    : baseColors;

                  const conc = (networkState.concentrations[met.id] ?? 0).toFixed(2);

                  const left = box.x - box.w / 2;
                  const top = box.y - box.h / 2;
                  const scaleFactor = isFocus ? 1.03 : 1;

                  const roleCaption =
                    isAnimMet && currentAnimStep
                      ? currentAnimStep.reaction.from === met.id ||
                        currentAnimStep.reaction.secondaryFrom === met.id
                        ? focusedRegStatus === 'ko'
                          ? 'ACCUMULATING SUBSTRATE'
                          : 'SUBSTRATE'
                        : focusedRegStatus === 'ko'
                        ? 'BLOCKED PRODUCT'
                        : focusedRegStatus === 'downstream-blocked'
                        ? 'STARVED PRODUCT'
                        : 'PRODUCT'
                      : null;

                  return (
                    <g
                      key={met.id}
                      role="button"
                      tabIndex={0}
                      data-node-id={met.id}
                      data-active={isActive ? 'true' : 'false'}
                      data-lit={isLit ? 'true' : 'false'}
                      data-anim-focused={isAnimMet ? 'true' : 'false'}
                      aria-label={`Inspect metabolite ${met.name}, concentration ${conc} mM`}
                      onMouseEnter={() => setHoveredMetId(met.id)}
                      onMouseLeave={() =>
                        setHoveredMetId((curr) => (curr === met.id ? null : curr))
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragStateRef.current.moved) return;
                        setSelectedNodeId(met.id);
                        onInspect({ id: met.id, kind: 'substrate' });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedNodeId(met.id);
                          onInspect({ id: met.id, kind: 'substrate' });
                        }
                      }}
                      style={{ transition: 'opacity 300ms ease' }}
                      opacity={isAnimDimmed ? 0.38 : isActive ? 1 : 0.72}
                      transform={`translate(${box.x}, ${box.y}) scale(${scaleFactor}) translate(${-box.x}, ${-box.y})`}
                      className="cursor-pointer focus:outline-none"
                    >
                      {is3D && (
                        <rect
                          x={left + 4}
                          y={top + 5}
                          width={box.w}
                          height={box.h}
                          rx={14}
                          fill={colors.extrude}
                          stroke={colors.stroke}
                          strokeOpacity={0.45}
                          strokeWidth={1}
                        />
                      )}
                      {(isFocus || isAnimCompleted) && (isActive || isAnimMet) && (
                        <rect
                          x={left - 3.5}
                          y={top - 3.5}
                          width={box.w + 7}
                          height={box.h + 7}
                          rx={17}
                          fill="none"
                          stroke={
                            isBlockedHighlightMet
                              ? '#C45C73'
                              : isIncreasedHighlightMet
                              ? '#4DA67E'
                              : isReducedHighlightMet
                              ? '#D99B52'
                              : isDownstreamBlockedMet
                              ? '#C5B6BC'
                              : theme.primary
                          }
                          strokeOpacity={isAnimMet ? 0.62 : 0.38}
                          strokeWidth={isAnimMet ? 3.5 : 2.2}
                        />
                      )}

                      {roleCaption && (
                        <text
                          x={box.x}
                          y={top - 9}
                          textAnchor="middle"
                          fill={
                            isBlockedHighlightMet
                              ? '#A13850'
                              : isIncreasedHighlightMet
                              ? '#256B49'
                              : isReducedHighlightMet
                              ? '#8A5618'
                              : isDownstreamBlockedMet
                              ? '#927D83'
                              : theme.dark
                          }
                          fontSize="11"
                          fontWeight="700"
                          fontFamily={SERIF_FONT}
                          letterSpacing="0.06em"
                          paintOrder="stroke"
                          stroke="#FFF8F5"
                          strokeWidth={4}
                        >
                          {roleCaption}
                        </text>
                      )}

                      <rect
                        x={left}
                        y={top}
                        width={box.w}
                        height={box.h}
                        rx={14}
                        fill={colors.fill}
                        stroke={colors.stroke}
                        strokeDasharray={
                          isBlockedHighlightMet || isDownstreamBlockedMet ? '6 4' : undefined
                        }
                        strokeWidth={isAnimMet ? 2.4 : isFocus ? 2.1 : isLit ? 1.8 : 1.4}
                      />

                      {isActive && colors.topRim !== 'transparent' && (
                        <line
                          x1={left + 10}
                          y1={top + 1.5}
                          x2={left + box.w - 10}
                          y2={top + 1.5}
                          stroke={colors.topRim}
                          strokeWidth={1.6}
                          strokeOpacity={0.75}
                          strokeLinecap="round"
                        />
                      )}

                      <text
                        x={left + 13}
                        y={top + 22}
                        fill={colors.tag}
                        fontSize="10.5"
                        fontWeight="700"
                        fontFamily={SERIF_FONT}
                        letterSpacing="0.04em"
                      >
                        {met.illustrative
                          ? 'ILLUSTRATIVE'
                          : met.type.toUpperCase()}
                      </text>

                      <text
                        x={left + box.w - 12}
                        y={top + 22}
                        textAnchor="end"
                        fill="#927D83"
                        fontSize="11.5"
                        fontWeight="400"
                        fontFamily={SERIF_FONT}
                      >
                        {met.formula.length > 14
                          ? met.formula.slice(0, 13) + '…'
                          : met.formula}
                      </text>

                      <text
                        x={left + 13}
                        y={top + 53}
                        fill={colors.title}
                        fontSize="16.5"
                        fontWeight="700"
                        fontFamily={SERIF_FONT}
                      >
                        {met.shortName}
                      </text>

                      <text
                        x={left + 13}
                        y={top + 80}
                        fill={colors.conc}
                        fontSize="15.5"
                        fontWeight="700"
                        fontFamily={SERIF_FONT}
                      >
                        {conc}{' '}
                        <tspan fill={colors.unit} fontWeight="400" fontSize="12">
                          mM
                        </tspan>
                      </text>
                    </g>
                  );
                })}

                {/* Enzyme Badges & Cofactor Annotations */}
                {reactions.map((rxn) => {
                  const geom = layout.edges[rxn.id];
                  if (!geom) return null;

                  const live = networkState.reactions[rxn.id];
                  const isActive = Boolean(live?.active);
                  const isLit = Boolean(live?.lit);
                  const isKO = Boolean(live?.isKO);
                  const isBottleneck = Boolean(live?.bottleneck);
                  const rate = live?.rate ?? 0;
                  const regStatus: ReactionRegulationStatus =
                    live?.regulationStatus ?? (isKO ? 'ko' : !isActive ? 'downstream-blocked' : 'normal');

                  const badgeText = `${rxn.code} ${
                    isKO
                      ? 'KO (0%)'
                      : regStatus === 'downstream-blocked'
                      ? 'NO SUPPLY'
                      : isBottleneck
                      ? 'LOW'
                      : regStatus === 'increased'
                      ? `${rate.toFixed(1)} (${live?.expr}%)`
                      : regStatus === 'reduced'
                      ? `${rate.toFixed(1)} (${live?.expr}%)`
                      : rate.toFixed(1)
                  }`;
                  const bw = Math.max(96, badgeText.length * 7.5 + 22);
                  const bh = 28;
                  const left = geom.labelX - bw / 2;
                  const top = geom.labelY - bh / 2;

                  const bgFill =
                    regStatus === 'ko'
                      ? '#FCEBEF'
                      : regStatus === 'downstream-blocked' || !isActive
                      ? '#F9F0F3'
                      : regStatus === 'increased'
                      ? '#ECF7F0'
                      : regStatus === 'reduced'
                      ? '#FDF3E3'
                      : isBottleneck
                      ? '#FCEBEF'
                      : '#FFFCF9';

                  const strokeCol =
                    regStatus === 'ko'
                      ? '#C45C73'
                      : regStatus === 'downstream-blocked' || !isActive
                      ? '#C5B6BC'
                      : regStatus === 'increased'
                      ? '#4DA67E'
                      : regStatus === 'reduced'
                      ? '#D99B52'
                      : isBottleneck
                      ? '#C45C73'
                      : rxn.type === 'heterologous'
                      ? '#8D6EC9'
                      : theme.primary;

                  const textCol =
                    regStatus === 'ko'
                      ? '#A13850'
                      : regStatus === 'downstream-blocked' || !isActive
                      ? '#927D83'
                      : regStatus === 'increased'
                      ? '#256B49'
                      : regStatus === 'reduced'
                      ? '#8A5618'
                      : isBottleneck
                      ? '#A13850'
                      : '#594A50';

                  const cofactorNote = formatCofactorSummary(rxn);

                  const isAnimCompleted = animationActive && animPhase === 'completed';
                  const isAnimFocusedBadge = isStepFocused && focusedRxnId === rxn.id;
                  const isAnimDimmedBadge = isStepFocused && focusedRxnId !== rxn.id;

                  return (
                    <g
                      key={`ded-badge-${rxn.id}`}
                      role="button"
                      tabIndex={0}
                      data-badge-id={rxn.id}
                      data-active={isActive ? 'true' : 'false'}
                      data-lit={isLit ? 'true' : 'false'}
                      data-regulation-status={regStatus}
                      data-anim-focused={isAnimFocusedBadge ? 'true' : 'false'}
                      aria-label={`Inspect enzyme ${rxn.name} (${rxn.code}), ${
                        isKO
                          ? 'Knocked out (0%)'
                          : `${live?.expr ?? 100}% expression, rate ${rate.toFixed(1)} mmol/h`
                      }`}
                      onMouseEnter={() => setHoveredRxnId(rxn.id)}
                      onMouseLeave={() =>
                        setHoveredRxnId((curr) => (curr === rxn.id ? null : curr))
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragStateRef.current.moved) return;
                        onInspect({ id: rxn.id, kind: 'enzyme' });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onInspect({ id: rxn.id, kind: 'enzyme' });
                        }
                      }}
                      style={{ transition: 'opacity 300ms ease' }}
                      opacity={
                        isAnimDimmedBadge
                          ? 0.36
                          : isAnimFocusedBadge || isAnimCompleted
                          ? 1
                          : isKO
                          ? 0.96
                          : isActive
                          ? 1
                          : 0.72
                      }
                      className="cursor-pointer focus:outline-none"
                    >
                      {isAnimFocusedBadge && (
                        <rect
                          x={left - 4}
                          y={top - 4}
                          width={bw + 8}
                          height={bh + 8}
                          rx={16}
                          fill="none"
                          stroke={strokeCol}
                          strokeOpacity={isKO ? 0.72 : 0.55}
                          strokeWidth={isKO ? 3.5 : 3}
                        />
                      )}
                      {isAnimFocusedBadge && regStatus !== 'normal' && (
                        <text
                          x={geom.labelX}
                          y={top - (cofactorNote ? 22 : 9)}
                          textAnchor="middle"
                          fill={textCol}
                          fontSize="10.5"
                          fontWeight="700"
                          fontFamily={SERIF_FONT}
                          letterSpacing="0.06em"
                          paintOrder="stroke"
                          stroke="#FFF8F5"
                          strokeWidth={4}
                        >
                          {regStatus === 'ko'
                            ? 'KNOCKOUT · BLOCKED'
                            : regStatus === 'reduced'
                            ? 'REDUCED ACTIVITY'
                            : regStatus === 'increased'
                            ? 'INCREASED ACTIVITY'
                            : 'UPSTREAM BLOCKED'}
                        </text>
                      )}
                      <rect
                        x={left}
                        y={top}
                        width={bw}
                        height={bh}
                        rx={13}
                        fill={
                          isAnimFocusedBadge && regStatus === 'normal'
                            ? theme.tint
                            : bgFill
                        }
                        stroke={strokeCol}
                        strokeWidth={isAnimFocusedBadge ? 2.4 : isLit ? 1.7 : 1.3}
                      />
                      <text
                        x={geom.labelX}
                        y={geom.labelY + 4.5}
                        textAnchor="middle"
                        fill={textCol}
                        fontSize="12.5"
                        fontWeight="700"
                        fontFamily={SERIF_FONT}
                      >
                        {badgeText}
                      </text>

                      {cofactorNote && (
                        <text
                          x={geom.labelX}
                          y={top - 7}
                          textAnchor="middle"
                          fill={
                            cofactorNote.includes('+') || cofactorNote.includes('ATP') || cofactorNote.includes('NADPH')
                              ? '#A86414'
                              : '#4E504B'
                          }
                          fontSize="11.5"
                          fontWeight="700"
                          paintOrder="stroke"
                          stroke="#FFF8F5"
                          strokeWidth={3.5}
                          fontFamily={SERIF_FONT}
                        >
                          {cofactorNote}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Mobile inline Reaction Info Panel & Completion Card below stage */}
      {animationActive &&
        (animPhase === 'explaining' || animPhase === 'blocked') &&
        currentAnimStep &&
        currentStepCameraInfo && (
          <ReactionInfoPanel
            step={currentAnimStep}
            theme={theme}
            anchor={currentStepCameraInfo.infoAnchor}
            isPaused={animPaused}
            isBlockedPhase={animPhase === 'blocked'}
            stepElapsedMs={stepElapsedMs}
            stepDurationMs={ANIMATION_SPEEDS[animationSpeed].ms}
            impact={currentStepImpact}
            onViewImpact={onViewImpact}
            onContinueExploration={handleExitAnim}
            onChangeEnzymeActivity={(rxnId) => onInspect({ id: rxnId, kind: 'enzyme' })}
            onRestartSimulation={handleRestartSimAndAnim}
            isMobileInline
          />
        )}

      {animationActive && animPhase === 'completed' && (
        <AnimationCompletionCard
          summary={completionSummary}
          theme={theme}
          hasModifications={Boolean(strainComparison?.hasModifications)}
          onViewImpact={onViewImpact}
          onReplay={restartAnimation}
          onChoosePathway={() => onOpenAnimationSelector?.()}
          onExit={handleExitAnim}
        />
      )}

      {/* Playback Control Bar */}
      {animationActive && (
        <AnimationPlaybackBar
          pathwayTitle={cardMeta.title}
          theme={theme}
          phase={animPhase}
          stepIndex={animStepIndex}
          totalSteps={animSteps.length}
          isPaused={animPaused}
          speed={animationSpeed}
          onPlayOrResume={handleAnimPlayOrResume}
          onPause={handleAnimPause}
          onPrevStep={handleAnimPrevStep}
          onNextStep={handleAnimNextStep}
          onRestart={restartAnimation}
          onChangeSpeed={handleChangeSpeed}
          onExit={handleExitAnim}
        />
      )}
    </div>
  );
};
