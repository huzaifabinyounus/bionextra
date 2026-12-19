import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Box,
  Compass,
  Eye,
  EyeOff,
  Layers,
  Map as MapIcon,
  Maximize,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Route,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  LayoutMode,
  NETWORK_METABOLITES,
  NETWORK_REACTIONS,
  NetworkMetabolite,
  NetworkReaction,
  PATHWAY_TABS,
  PRODUCTION_ROUTES,
  PathwayCategory,
  ProductionRouteKey,
} from '../simulation/networkData';
import {
  computeEdgeBezierPath,
  computeNetworkLayout,
  computeSecondaryEdgePath,
} from '../simulation/networkLayout';
import { ExpandedNetworkState, SimData } from '../simulation/kinetics';
import { StrainComparisonResult } from '../simulation/enzymeImpact';
import { DedicatedPathwayId } from '../simulation/pathwayViews';
import { AnimationSpeedKey } from '../simulation/pathwayAnimation';
import { SessionCastSelection } from '../simulation/pookieWorld';
import { DedicatedPathwayView } from './DedicatedPathwayView';
import { InspectedSelection } from './Modals';
import { PathwayExplorerHome } from './PathwayExplorerHome';
import { PathwaySelectorModal } from './PathwaySelectorModal';

export type ExplorerMode =
  | { kind: 'home' }
  | { kind: 'pathway'; pathwayId: DedicatedPathwayId }
  | { kind: 'full' };

interface PathwayMapProps {
  simData: SimData;
  networkState: ExpandedNetworkState;
  strainComparison?: StrainComparisonResult;
  isRunning: boolean;
  isFullscreen?: boolean;
  explorerMode: ExplorerMode;
  sessionCast: SessionCastSelection;
  onChangeExplorerMode: (mode: ExplorerMode) => void;
  onToggleFullscreen?: () => void;
  onInspect: (selection: InspectedSelection) => void;
  onFocusBottleneck: () => void;
  onViewImpact?: () => void;
  onRestartSimulation?: () => void;
  onPathwayContextChange?: (context: {
    kind: 'home' | 'pathway' | 'full';
    pathwayId?: DedicatedPathwayId;
    locked: boolean;
  }) => void;
}

const DEFAULT_ZOOM = 1.0;
const MIN_ZOOM = 0.45;
const MAX_ZOOM = 3.2;
const SERIF_FONT = "'Times New Roman', Times, Georgia, serif";

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

const PATHWAY_PALETTE: Record<
  Exclude<PathwayCategory, 'all'>,
  {
    primary: string;
    dark: string;
    soft: string;
    tint: string;
    border: string;
    nodeFill: string;
    extrude: string;
  }
> = {
  glycolysis: {
    primary: '#4E8FB9',
    dark: '#2C648C',
    soft: '#88BEE0',
    tint: '#EDF6FC',
    border: '#B7D9F0',
    nodeFill: '#FAFDFF',
    extrude: '#DCECF7',
  },
  ppp: {
    primary: '#7A5EB6',
    dark: '#5E4494',
    soft: '#AE97DB',
    tint: '#F3EEFC',
    border: '#D2C2EE',
    nodeFill: '#FCFAFF',
    extrude: '#E8DEF8',
  },
  tca: {
    primary: '#4AA172',
    dark: '#276B47',
    soft: '#86C9A4',
    tint: '#ECF8F0',
    border: '#B6DFC6',
    nodeFill: '#F9FEFB',
    extrude: '#DAEEDF',
  },
  fermentation: {
    primary: '#C1627B',
    dark: '#964259',
    soft: '#E39BAE',
    tint: '#FDF0F4',
    border: '#EFC0CD',
    nodeFill: '#FFFAFC',
    extrude: '#F7DFE6',
  },
  terpene: {
    primary: '#C4774E',
    dark: '#96502D',
    soft: '#E3A785',
    tint: '#FDF3EC',
    border: '#F0CEB7',
    nodeFill: '#FFFBF8',
    extrude: '#F7E5D7',
  },
  amino: {
    primary: '#B68C2E',
    dark: '#7F5D14',
    soft: '#DEC06F',
    tint: '#FEF9E6',
    border: '#ECD795',
    nodeFill: '#FFFDFA',
    extrude: '#F7ECC9',
  },
  fatty: {
    primary: '#5580B4',
    dark: '#365D8D',
    soft: '#95B5DB',
    tint: '#EEF6FC',
    border: '#C6DAEE',
    nodeFill: '#FAFDFE',
    extrude: '#DCE9F5',
  },
};

function getMetaboliteColors(
  met: NetworkMetabolite,
  isActive: boolean,
  isLit: boolean,
  isSelectedOrHovered: boolean
) {
  const palette = PATHWAY_PALETTE[met.pathway] ?? PATHWAY_PALETTE.glycolysis;

  if (!isActive) {
    return {
      fill: '#F9F0F3',
      extrude: '#F0E1E6',
      stroke: isSelectedOrHovered ? '#927D83' : '#E6D0D7',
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

  return {
    fill: palette.nodeFill,
    extrude: palette.extrude,
    stroke: isLit ? palette.primary : palette.border,
    halo: palette.primary,
    topRim: palette.primary,
    tag: palette.dark,
    title: '#594A50',
    conc: palette.dark,
    unit: '#927D83',
  };
}

export const PathwayMap: React.FC<PathwayMapProps> = ({
  simData,
  networkState,
  strainComparison,
  isRunning,
  isFullscreen = false,
  explorerMode,
  sessionCast,
  onChangeExplorerMode,
  onToggleFullscreen,
  onInspect,
  onFocusBottleneck,
  onViewImpact,
  onRestartSimulation,
  onPathwayContextChange,
}) => {
  const setExplorerMode = onChangeExplorerMode;

  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [animationActive, setAnimationActive] = useState(false);
  const [animationRunToken, setAnimationRunToken] = useState(0);
  const [animationSpeed, setAnimationSpeed] = useState<AnimationSpeedKey>('normal');

  // Default to 2D mode for crisp scientific readability
  const [is3D, setIs3D] = useState(false);
  const [camPitch, setCamPitch] = useState(14);
  const [camYaw, setCamYaw] = useState(-3);

  const [layoutMode, setLayoutMode] = useState<LayoutMode>('organized');
  const [pathwayFilter, setPathwayFilter] = useState<PathwayCategory>('all');
  const [routeKey, setRouteKey] = useState<ProductionRouteKey>('none');
  const [optionalModules, setOptionalModules] = useState<{
    amino: boolean;
    fatty: boolean;
  }>({ amino: false, fatty: false });

  const [animateFlux, setAnimateFlux] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);

  const [hoveredMetId, setHoveredMetId] = useState<string | null>(null);
  const [hoveredRxnId, setHoveredRxnId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [pan, setPan] = useState({ x: 0, y: 0 });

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

  const layout = useMemo(() => computeNetworkLayout(layoutMode), [layoutMode]);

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
    setZoom(0.98);
    setPan({ x: Math.round(layout.width * 0.01), y: Math.round(layout.height * 0.01) });
  }, [layout.width, layout.height]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      zoomAroundClientPoint(e.clientX, e.clientY, factor);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAroundClientPoint]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input') || target.closest('[data-hud="true"]')) {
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
    const scale = info ? info.baseScale : 0.45;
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

  const visibleMetabolites = useMemo(
    () =>
      NETWORK_METABOLITES.filter((m) => {
        if (m.optionalModule === 'amino' && !optionalModules.amino) return false;
        if (m.optionalModule === 'fatty' && !optionalModules.fatty) return false;
        return true;
      }),
    [optionalModules]
  );

  const visibleReactions = useMemo(
    () =>
      NETWORK_REACTIONS.filter((r) => {
        if (r.optionalModule === 'amino' && !optionalModules.amino) return false;
        if (r.optionalModule === 'fatty' && !optionalModules.fatty) return false;
        return true;
      }),
    [optionalModules]
  );

  const activeRoute = useMemo(
    () => PRODUCTION_ROUTES.find((r) => r.key === routeKey) || PRODUCTION_ROUTES[0],
    [routeKey]
  );

  const focusId = hoveredMetId || selectedNodeId;
  const connectedToFocus = useMemo(() => {
    if (!focusId) return { rxns: new Set<string>(), mets: new Set<string>() };
    const rxns = new Set<string>();
    const mets = new Set<string>([focusId]);
    for (const r of visibleReactions) {
      if (
        r.from === focusId ||
        r.to === focusId ||
        r.secondaryFrom === focusId ||
        r.secondaryTo === focusId
      ) {
        rxns.add(r.id);
        mets.add(r.from);
        mets.add(r.to);
        if (r.secondaryFrom) mets.add(r.secondaryFrom);
        if (r.secondaryTo) mets.add(r.secondaryTo);
      }
    }
    return { rxns, mets };
  }, [focusId, visibleReactions]);

  const isMetHighlighted = (met: NetworkMetabolite): boolean => {
    if (routeKey !== 'none') {
      return activeRoute.nodeIds.includes(met.id);
    }
    if (pathwayFilter !== 'all') {
      return (
        met.pathway === pathwayFilter ||
        Boolean(met.sharedPathways?.includes(pathwayFilter))
      );
    }
    if (focusId) {
      return connectedToFocus.mets.has(met.id);
    }
    return true;
  };

  const isRxnHighlighted = (rxn: NetworkReaction): boolean => {
    if (routeKey !== 'none') {
      return activeRoute.reactionIds.includes(rxn.id);
    }
    if (pathwayFilter !== 'all') {
      return rxn.pathway === pathwayFilter;
    }
    if (hoveredRxnId) {
      return hoveredRxnId === rxn.id;
    }
    if (focusId) {
      return connectedToFocus.rxns.has(rxn.id);
    }
    return true;
  };

  const handleSelectPathwayTab = (key: PathwayCategory) => {
    setPathwayFilter(key);
    setRouteKey('none');
    if (key === 'amino') setOptionalModules((prev) => ({ ...prev, amino: true }));
    if (key === 'fatty') setOptionalModules((prev) => ({ ...prev, fatty: true }));
  };

  useEffect(() => {
    if (!onPathwayContextChange) return;
    if (explorerMode.kind === 'pathway') {
      onPathwayContextChange({
        kind: 'pathway',
        pathwayId: explorerMode.pathwayId,
        locked: true,
      });
    } else if (explorerMode.kind === 'full') {
      onPathwayContextChange({
        kind: 'full',
        pathwayId: pathwayFilter !== 'all' ? pathwayFilter : undefined,
        locked: pathwayFilter !== 'all',
      });
    } else {
      onPathwayContextChange({ kind: 'home', locked: false });
    }
  }, [explorerMode, pathwayFilter, onPathwayContextChange]);

  const hoveredMet = hoveredMetId
    ? NETWORK_METABOLITES.find((m) => m.id === hoveredMetId)
    : undefined;
  const hoveredRxn = hoveredRxnId
    ? NETWORK_REACTIONS.find((r) => r.id === hoveredRxnId)
    : undefined;

  const boardStyle = is3D
    ? {
        transform: `rotateX(${camPitch}deg) rotateY(${camYaw}deg)`,
      }
    : undefined;

  const minimapRect = {
    x: clamp(-pan.x / zoom, 0, layout.width),
    y: clamp(-pan.y / zoom, 0, layout.height),
    w: clamp(layout.width / zoom, 120, layout.width),
    h: clamp(layout.height / zoom, 90, layout.height),
  };

  const handleMinimapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * layout.width;
    const wy = ((e.clientY - rect.top) / rect.height) * layout.height;
    const targetPanX = layout.width / 2 - wx * zoom;
    const targetPanY = layout.height / 2 - wy * zoom;
    setPan(clampPan(targetPanX, targetPanY, zoom));
  };

  return (
    <section
      aria-labelledby="pathway-heading"
      className={
        isFullscreen
          ? 'fixed inset-0 z-40 pookie-page-bg p-3 sm:p-5 flex flex-col'
          : explorerMode.kind === 'home'
          ? 'w-full flex flex-col'
          : 'bg-[#FFFCF9] border-[1.5px] border-[#F0DDE1] rounded-[24px] p-4 sm:p-5 flex flex-col shadow-[0_12px_30px_-10px_rgba(208,152,168,0.3)]'
      }
    >
      {explorerMode.kind === 'home' ? (
        <PathwayExplorerHome
          sessionCast={sessionCast}
          onSelectPathway={(pathwayId) => {
            setAnimationActive(false);
            setExplorerMode({ kind: 'pathway', pathwayId });
          }}
        />
      ) : explorerMode.kind === 'pathway' ? (
        <DedicatedPathwayView
          pathwayId={explorerMode.pathwayId}
          networkState={networkState}
          strainComparison={strainComparison}
          isRunning={isRunning}
          isFullscreen={isFullscreen}
          onToggleFullscreen={onToggleFullscreen}
          onBackToExplorer={() => {
            setAnimationActive(false);
            setExplorerMode({ kind: 'home' });
          }}
          onOpenFullNetwork={() => {
            setAnimationActive(false);
            setExplorerMode({ kind: 'full' });
          }}
          onInspect={onInspect}
          onViewImpact={onViewImpact}
          onRestartSimulation={onRestartSimulation}
          animationActive={animationActive}
          animationRunToken={animationRunToken}
          animationSpeed={animationSpeed}
          onChangeAnimationSpeed={setAnimationSpeed}
          onOpenAnimationSelector={() => setIsSelectorOpen(true)}
          onExitAnimation={() => setAnimationActive(false)}
        />
      ) : (
        <>
          {/* Header Row 1: Back to Explorer, Title, Layout Mode, 3D, Flux Animation, Legend, Fullscreen */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F0DDE1] shrink-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setExplorerMode({ kind: 'home' })}
                  className="pookie-pill-btn px-3.5 py-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] text-[#594A50] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
                  <span>Back to Pathway Explorer</span>
                </button>
                <h2
                  id="pathway-heading"
                  className="text-[19px] font-bold text-[#594A50]"
                >
                  Full Metabolic Network
                </h2>
                <span className="text-[11px] font-mono font-bold text-[#927D83] bg-[#FFF2F4] border border-[#F0DDE1] px-2.5 py-0.5 rounded-full">
                  {visibleMetabolites.length} metabolites · {visibleReactions.length} reactions
                </span>
              </div>
              <p className="text-[13px] text-[#927D83] mt-1">
                Drag to pan, scroll wheel to zoom at pointer, click any metabolite or enzyme to inspect or regulate.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
              <button
                type="button"
                onClick={() => setIsSelectorOpen(true)}
                data-testid="play-pathway-btn"
                className="pookie-pill-btn px-3.5 py-1.5 bg-[#C5E5D1] hover:bg-[#B2DBC2] border-[1.5px] border-[#96CEAB] text-[#226641] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Play Pathway</span>
              </button>

              {/* Layout Arrangement Mode Selector */}
              <div
                className="flex items-center bg-[#FFF8F0] border-[1.5px] border-[#F0DDE1] rounded-full p-0.5"
                role="group"
                aria-label="Network layout mode"
              >
                <span className="px-2.5 text-[11px] font-mono text-[#927D83] hidden sm:inline-flex items-center gap-1">
                  <Layers className="w-3 h-3" aria-hidden="true" />
                  Layout
                </span>
                {(['organized', 'full', 'compact'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setLayoutMode(mode);
                      handleResetView();
                    }}
                    aria-pressed={layoutMode === mode}
                    className={`px-2.5 py-1 text-xs rounded-full capitalize transition-colors cursor-pointer whitespace-nowrap ${
                      layoutMode === mode
                        ? 'bg-[#BFDFF2]/80 text-[#2C648C] border border-[#96C7E6] font-bold'
                        : 'text-[#927D83] hover:text-[#594A50] border border-transparent font-medium'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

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
                title={is3D ? 'Switch to 2D Top-Down View' : 'Switch to Optional 3D Depth View'}
                className={`pookie-pill-btn px-3 py-1.5 border-[1.5px] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  is3D
                    ? 'bg-[#D8C9F0]/80 border-[#BBA5E2] text-[#5E4494]'
                    : 'bg-[#FFFCF9] border-[#F0DDE1] text-[#594A50] hover:bg-[#FFF2F4]'
                }`}
              >
                <Box className="w-3.5 h-3.5 text-[#5E4494]" aria-hidden="true" />
                <span>{is3D ? '3D View' : '2D Default'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowLegend((prev) => !prev)}
                aria-pressed={showLegend}
                className="pookie-pill-btn px-3 py-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] text-[#594A50] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {showLegend ? (
                  <EyeOff className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-[#4E8FB9]" aria-hidden="true" />
                )}
                <span>Legend</span>
              </button>

              {onToggleFullscreen && (
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  aria-pressed={isFullscreen}
                  aria-label={
                    isFullscreen
                      ? 'Exit fullscreen for Central Metabolism and Engineering Map'
                      : 'Enter fullscreen for Central Metabolism and Engineering Map'
                  }
                  title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen Map'}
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

          {/* Header Row 2: Pathway Pill Tabs, Route Dropdown & Optional Modules */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 border-b border-[#F0DDE1] mb-3 shrink-0">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label="Filter metabolic pathways"
            >
              {PATHWAY_TABS.map((tab) => {
                const active = pathwayFilter === tab.key && routeKey === 'none';
                const tabPalette = tab.key !== 'all' ? PATHWAY_PALETTE[tab.key] : null;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectPathwayTab(tab.key)}
                    style={
                      active && tabPalette
                        ? {
                            borderColor: tabPalette.border,
                            color: tabPalette.dark,
                            backgroundColor: tabPalette.tint,
                          }
                        : undefined
                    }
                    className={`px-3 py-1 text-xs rounded-full transition-colors cursor-pointer whitespace-nowrap border ${
                      active
                        ? tabPalette
                          ? 'font-bold shadow-[0_2px_6px_rgba(208,152,168,0.16)]'
                          : 'border-[#96C7E6] text-[#2C648C] font-bold bg-[#BFDFF2]/65'
                        : 'border-transparent text-[#927D83] hover:text-[#594A50] hover:bg-[#FFF2F4]'
                    }`}
                  >
                    {tab.label}
                    {tab.optional && (
                      <span className="ml-1 text-[10px] text-[#96502D]">
                        (Illust.)
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-[#FFF8F0] border-[1.5px] border-[#F0DDE1] rounded-full px-3 py-1">
                <Route className="w-3.5 h-3.5 text-[#4E8FB9] shrink-0" aria-hidden="true" />
                <label htmlFor="route-select" className="text-[11.5px] text-[#927D83] whitespace-nowrap">
                  Route:
                </label>
                <select
                  id="route-select"
                  value={routeKey}
                  onChange={(e) => {
                    setRouteKey(e.target.value as ProductionRouteKey);
                    if (e.target.value !== 'none') setPathwayFilter('all');
                  }}
                  className="bg-transparent text-xs font-bold text-[#594A50] focus:outline-none cursor-pointer"
                >
                  {PRODUCTION_ROUTES.map((r) => (
                    <option key={r.key} value={r.key} className="bg-[#FFFCF9] text-[#594A50]">
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() =>
                  setOptionalModules((prev) => ({ ...prev, amino: !prev.amino }))
                }
                aria-pressed={optionalModules.amino}
                className={`pookie-pill-btn px-3 py-1 text-[11.5px] border-[1.5px] cursor-pointer whitespace-nowrap font-bold ${
                  optionalModules.amino
                    ? 'bg-[#C5E5D1]/80 border-[#96CEAB] text-[#226641]'
                    : 'bg-[#FFFCF9] border-[#F0DDE1] text-[#927D83] hover:text-[#594A50]'
                }`}
              >
                {optionalModules.amino ? '− Amino' : '+ Amino'}
              </button>

              <button
                type="button"
                onClick={() =>
                  setOptionalModules((prev) => ({ ...prev, fatty: !prev.fatty }))
                }
                aria-pressed={optionalModules.fatty}
                className={`pookie-pill-btn px-3 py-1 text-[11.5px] border-[1.5px] cursor-pointer whitespace-nowrap font-bold ${
                  optionalModules.fatty
                    ? 'bg-[#F7E3A5]/80 border-[#E5C970] text-[#7F5D14]'
                    : 'bg-[#FFFCF9] border-[#F0DDE1] text-[#927D83] hover:text-[#594A50]'
                }`}
              >
                {optionalModules.fatty ? '− Fatty Acid' : '+ Fatty Acid'}
              </button>
            </div>
          </div>

          {/* Main Large Interactive Viewport */}
          <div
            ref={containerRef}
            id="pathwayContainer"
            data-view-mode={is3D ? '3d' : '2d'}
            data-layout-mode={layoutMode}
            data-sim-lit={isRunning ? 'true' : 'false'}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            className={`relative w-full border-[1.5px] rounded-[20px] overflow-hidden select-none touch-none transition-colors duration-300 shadow-[inset_0_2px_12px_rgba(208,152,168,0.12)] ${
              isRunning
                ? 'pookie-dot-paper border-[#F0DDE1]'
                : 'bg-[#FBF0F3] bg-[radial-gradient(#ECCAD4_1px,transparent_1px)] [background-size:22px_22px] border-[#EAD0D8]'
            } ${is3D ? 'pathway-stage-3d' : ''} ${
              isFullscreen
                ? 'flex-1 min-h-0'
                : 'h-[450px] sm:h-[490px] xl:h-[528px] min-h-[420px]'
            } cursor-grab active:cursor-grabbing`}
          >
            {/* Top-Left Floating Pill Zoom Controls */}
            <div
              data-hud="true"
              className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1 bg-[#FFFCF9]/95 border-[1.5px] border-[#F0DDE1] rounded-full p-1 px-1.5 shadow-[0_6px_16px_-4px_rgba(208,152,168,0.28)]"
            >
              <button
                type="button"
                onClick={() => handleZoomButton(1.22)}
                aria-label="Zoom in network"
                title="Zoom In"
                className="p-1.5 rounded-full hover:bg-[#FFF2F4] text-[#594A50] transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleZoomButton(1 / 1.22)}
                aria-label="Zoom out network"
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
                aria-label="Fit network to screen"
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
              <button
                type="button"
                onClick={() => setShowMinimap((p) => !p)}
                aria-pressed={showMinimap}
                aria-label="Toggle mini-map"
                title="Toggle Mini-Map"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  showMinimap
                    ? 'bg-[#BFDFF2]/80 text-[#2C648C]'
                    : 'hover:bg-[#FFF2F4] text-[#927D83] hover:text-[#594A50]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Optional 3D Camera Rotation Controls */}
            {is3D && (
              <div
                data-hud="true"
                className="absolute top-14 left-3 z-20 flex items-center gap-3 bg-[#FFFCF9]/95 border-[1.5px] border-[#F0DDE1] rounded-full px-3.5 py-1.5 shadow-[0_6px_16px_-4px_rgba(208,152,168,0.28)] text-xs"
              >
                <span className="inline-flex items-center gap-1 font-mono font-bold text-[#2C648C]">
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

            {/* Route Active Banner inside Canvas */}
            {routeKey !== 'none' && (
              <div
                data-hud="true"
                className="absolute bottom-3 left-3 z-20 bg-[#FFFCF9]/98 border-[1.5px] border-[#96C7E6] rounded-[16px] px-3.5 py-2 max-w-md shadow-[0_8px_20px_-6px_rgba(145,198,232,0.38)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-[#2C648C]">
                    Highlighted: {activeRoute.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRouteKey('none')}
                    className="text-[11.5px] text-[#927D83] hover:text-[#594A50] underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <p className="text-[12px] text-[#927D83] mt-0.5">{activeRoute.description}</p>
              </div>
            )}

            {/* Hover Floating Scientific Tooltip */}
            {(hoveredMet || hoveredRxn) && (
              <div
                data-hud="true"
                role="status"
                className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-[#FFFCF9]/98 border-[1.5px] border-[#F0DDE1] rounded-[16px] px-4 py-2 shadow-[0_10px_24px_-6px_rgba(208,152,168,0.34)] max-w-sm"
              >
                {hoveredMet && (
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[13px] font-bold text-[#594A50]">{hoveredMet.name}</span>
                      <span
                        style={{ color: PATHWAY_PALETTE[hoveredMet.pathway]?.primary ?? '#4E8FB9' }}
                        className="text-[13px] font-mono font-bold"
                      >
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
                      <span
                        style={{ color: PATHWAY_PALETTE[hoveredRxn.pathway]?.primary ?? '#4E8FB9' }}
                        className="text-[13px] font-mono font-bold"
                      >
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

            {/* Collapsible Pathway Legend Overlay */}
            {showLegend && (
              <div
                data-hud="true"
                aria-label="Metabolic network legend"
                className="absolute top-3 right-3 z-20 w-64 bg-[#FFFCF9]/98 border-[1.5px] border-[#F0DDE1] rounded-[18px] p-3.5 shadow-[0_10px_24px_-6px_rgba(208,152,168,0.34)] text-xs space-y-2"
              >
                <div className="flex items-center justify-between border-b border-[#F0DDE1] pb-1.5">
                  <span className="font-bold text-[#594A50]">Pathway Colour Legend</span>
                  <button
                    type="button"
                    onClick={() => setShowLegend(false)}
                    className="text-[11.5px] text-[#927D83] hover:text-[#594A50] cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5 text-[#594A50]">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1.5 rounded-full bg-[#4E8FB9]" />
                    <span>Glycolysis (Baby Blue)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1.5 rounded-full bg-[#7A5EB6]" />
                    <span>Pentose Phosphate (Lavender)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1.5 rounded-full bg-[#4AA172]" />
                    <span>TCA Cycle (Mint)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1.5 rounded-full bg-[#C1627B]" />
                    <span>Fermentation (Pink)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1.5 rounded-full bg-[#C4774E]" />
                    <span>Terpene Biosynthesis (Peach)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1.5 rounded-full bg-[#B68C2E]" />
                    <span>Amino Acid (Butter Yellow)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1.5 rounded-full bg-[#5580B4]" />
                    <span>Fatty Acid (Sky Blue)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-0.5 border-t border-dashed border-[#BFA8AF]" />
                    <span>Inactive / Zero-Flux Reaction</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1.5 rounded-full bg-[#D46F88]" />
                    <span>Knocked Out (KO) / Bottleneck</span>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Mini-Map */}
            {showMinimap && (
              <div
                data-hud="true"
                className="hidden sm:block absolute bottom-3 right-3 z-20 bg-[#FFFCF9]/95 border-[1.5px] border-[#F0DDE1] rounded-[14px] p-1.5 shadow-[0_6px_16px_-4px_rgba(208,152,168,0.28)]"
              >
                <svg
                  width={168}
                  height={94}
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  onClick={handleMinimapClick}
                  className="cursor-crosshair block"
                  role="img"
                  aria-label="Network mini-map navigation"
                >
                  {layout.compartments.map((comp) => (
                    <rect
                      key={`mm-${comp.id}`}
                      x={comp.x}
                      y={comp.y}
                      width={comp.w}
                      height={comp.h}
                      rx={16}
                      fill="#FFF2F4"
                      stroke="#F0DDE1"
                      strokeWidth={14}
                    />
                  ))}
                  {visibleMetabolites.map((met) => {
                    const box = layout.nodes[met.id];
                    if (!box) return null;
                    return (
                      <rect
                        key={`mm-node-${met.id}`}
                        x={box.x - box.w / 2}
                        y={box.y - box.h / 2}
                        width={box.w}
                        height={box.h}
                        rx={10}
                        fill={PATHWAY_PALETTE[met.pathway]?.primary ?? '#0E7490'}
                        opacity={networkState.activeMetabolites[met.id] ? 0.88 : 0.3}
                      />
                    );
                  })}
                  <rect
                    x={minimapRect.x}
                    y={minimapRect.y}
                    width={minimapRect.w}
                    height={minimapRect.h}
                    fill="#0E7490"
                    fillOpacity="0.12"
                    stroke="#0E7490"
                    strokeWidth={22}
                  />
                </svg>
              </div>
            )}

            {/* Unified Scalable & Optional-3D Network Plane */}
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
                  {/* Directional Arrowheads per Pathway */}
                  <marker id="net-arrow-glycolysis" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0E7490" />
                  </marker>
                  <marker id="net-arrow-ppp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D5B9B" />
                  </marker>
                  <marker id="net-arrow-tca" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#5B3E9E" />
                  </marker>
                  <marker id="net-arrow-fermentation" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#A83850" />
                  </marker>
                  <marker id="net-arrow-terpene" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#7442A8" />
                  </marker>
                  <marker id="net-arrow-amino" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E7A48" />
                  </marker>
                  <marker id="net-arrow-fatty" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#A86414" />
                  </marker>
                  <marker id="net-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#C45C73" />
                  </marker>
                  <marker id="net-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E7A48" />
                  </marker>
                  <marker id="net-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#B4690E" />
                  </marker>
                  <marker id="net-arrow-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#ABA69B" />
                  </marker>
                </defs>

                {/* Primary Cytoplasm <rect> kept as direct child rect:nth-of-type(1) inside #pathwaySvg for compat */}
                <rect
                  x={0}
                  y={0}
                  width={1}
                  height={1}
                  fill="none"
                  opacity={0}
                  aria-hidden="true"
                />

                {/* Transformed Unified Network Viewport */}
                <g
                  id="networkViewport"
                  transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
                >
                  {/* Biological Compartments */}
                  {layout.compartments.map((comp) => {
                    const isLit =
                      comp.id === 'cytoplasm'
                        ? networkState.cytoplasmLit
                        : comp.id === 'mitochondria'
                        ? networkState.mitochondriaLit
                        : networkState.extracellularLit;

                    const fillColor =
                      comp.id === 'cytoplasm'
                        ? '#FFF4F6'
                        : comp.id === 'mitochondria'
                        ? '#F4EEFC'
                        : '#EEF6FC';

                    const strokeColor =
                      comp.id === 'mitochondria'
                        ? '#C8B5EA'
                        : comp.id === 'extracellular'
                        ? '#9EC7E3'
                        : '#EBCED5';

                    return (
                      <g key={comp.id} data-compartment={comp.id} data-lit={isLit ? 'true' : 'false'}>
                        {is3D && (
                          <rect
                            x={comp.x + 8}
                            y={comp.y + 10}
                            width={comp.w}
                            height={comp.h}
                            rx={20}
                            fill="#EFE1E5"
                            opacity={0.65}
                          />
                        )}
                        <rect
                          x={comp.x}
                          y={comp.y}
                          width={comp.w}
                          height={comp.h}
                          rx={20}
                          fill={fillColor}
                          fillOpacity={0.85}
                          stroke={strokeColor}
                          strokeOpacity={isLit ? 0.9 : 0.48}
                          strokeWidth={1.5}
                          strokeDasharray={comp.id === 'extracellular' ? '8 5' : undefined}
                        />
                        {comp.id === 'mitochondria' && (
                          <rect
                            x={comp.x + 10}
                            y={comp.y + 10}
                            width={comp.w - 20}
                            height={comp.h - 20}
                            rx={14}
                            fill="none"
                            stroke="#C8B5EA"
                            strokeOpacity={0.5}
                            strokeDasharray="7 5"
                          />
                        )}
                        <text
                          x={comp.x + 26}
                          y={comp.y + 36}
                          fill={
                            isLit
                              ? comp.id === 'mitochondria'
                                ? '#5E4296'
                                : comp.id === 'extracellular'
                                ? '#285678'
                                : '#594A50'
                              : '#927D83'
                          }
                          fontSize="16"
                          fontWeight="700"
                          fontFamily={SERIF_FONT}
                          letterSpacing="0.04em"
                        >
                          {comp.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Mitochondrial Pyruvate Carrier (MPC) Gate */}
                  <g aria-hidden="true">
                    <rect
                      x={layout.mpcGate.x}
                      y={layout.mpcGate.y}
                      width={layout.mpcGate.w}
                      height={layout.mpcGate.h}
                      rx={10}
                      fill={networkState.reactions.PDH?.lit ? '#FFFCF9' : '#F9F0F3'}
                      stroke={networkState.reactions.PDH?.lit ? '#8D6EC9' : '#E5D3D8'}
                      strokeWidth={1.5}
                    />
                    <text
                      x={layout.mpcGate.x + layout.mpcGate.w / 2}
                      y={layout.mpcGate.y + layout.mpcGate.h / 2 + 5}
                      textAnchor="middle"
                      fill={networkState.reactions.PDH?.lit ? '#5E4296' : '#927D83'}
                      fontSize="13.5"
                      fontWeight="700"
                      fontFamily={SERIF_FONT}
                    >
                      MPC
                    </text>
                  </g>

                  {/* Curved Reaction Connections & Animated Flux Particles */}
                  {visibleReactions.map((rxn) => {
                    const fromBox = layout.nodes[rxn.from];
                    const toBox = layout.nodes[rxn.to];
                    if (!fromBox || !toBox) return null;

                    const geom = computeEdgeBezierPath(rxn.id, fromBox, toBox, layout);
                    const live = networkState.reactions[rxn.id];
                    const rate = live?.rate ?? 0;
                    const isActive = Boolean(live?.active);
                    const isLit = Boolean(live?.lit);
                    const isKO = Boolean(live?.isKO);
                    const regStatus = live?.regulationStatus ?? 'normal';
                    const isDownstreamBlocked = regStatus === 'downstream-blocked';
                    const isReduced = regStatus === 'reduced';
                    const isIncreased = regStatus === 'increased';
                    const isBottleneck = Boolean(live?.bottleneck);
                    const highlighted = isRxnHighlighted(rxn);
                    const rxnPalette =
                      PATHWAY_PALETTE[rxn.pathway] ?? PATHWAY_PALETTE.glycolysis;

                    const secondaryFromBox = rxn.secondaryFrom
                      ? layout.nodes[rxn.secondaryFrom]
                      : null;
                    const secondaryToBox = rxn.secondaryTo
                      ? layout.nodes[rxn.secondaryTo]
                      : null;
                    const secondaryPathD = secondaryFromBox
                      ? computeSecondaryEdgePath(rxn.id, secondaryFromBox, toBox)
                      : secondaryToBox
                      ? computeSecondaryEdgePath(rxn.id, fromBox, secondaryToBox)
                      : null;

                    const strokeWidth = !isActive || isKO || isDownstreamBlocked
                      ? 2.0
                      : isIncreased
                      ? clamp(3.0 + rate * 0.25, 3.0, 5.8)
                      : isReduced
                      ? clamp(1.9 + rate * 0.18, 1.9, 3.6)
                      : clamp(2.2 + rate * 0.24, 2.2, 5.2);

                    const haloColor = isBottleneck
                      ? '#C45C73'
                      : rxnPalette.primary;

                    const coreColor = isKO
                      ? '#C45C73'
                      : isDownstreamBlocked || !isActive
                      ? '#C5B6BC'
                      : isBottleneck
                      ? '#C45C73'
                      : isIncreased
                      ? '#4DA67E'
                      : isReduced
                      ? '#D99B52'
                      : isLit
                      ? rxnPalette.primary
                      : rxnPalette.soft;

                    const markerId = isKO || isBottleneck
                      ? 'url(#net-arrow-red)'
                      : isDownstreamBlocked || !isActive
                      ? 'url(#net-arrow-dim)'
                      : isIncreased
                      ? 'url(#net-arrow-green)'
                      : isReduced
                      ? 'url(#net-arrow-amber)'
                      : `url(#net-arrow-${rxn.pathway})`;

                    const particleColor = '#FFFCF9';

                    const animSeconds = isIncreased
                      ? clamp(1.5 - rate * 0.08, 0.32, 1.4)
                      : isReduced
                      ? clamp(2.8 - rate * 0.08, 1.1, 2.8)
                      : clamp(2.1 - rate * 0.11, 0.42, 2.1);

                    return (
                      <g
                        key={`rxn-${rxn.id}`}
                        data-pathway-id={rxn.id}
                        data-active={isActive ? 'true' : 'false'}
                        data-lit={isLit ? 'true' : 'false'}
                        opacity={highlighted ? 1 : 0.18}
                      >
                        {secondaryPathD && (
                          <path
                            d={secondaryPathD}
                            fill="none"
                            stroke={coreColor}
                            strokeWidth={Math.max(1.8, strokeWidth * 0.8)}
                            strokeDasharray={!isActive ? '6 6' : undefined}
                            strokeLinecap="round"
                            markerEnd={markerId}
                            opacity={!isActive ? 0.5 : 0.9}
                          />
                        )}

                        {/* Bottleneck subtle alert halo */}
                        {isLit && isBottleneck && (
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
                            stroke={coreColor}
                            strokeWidth={1.3}
                            strokeDasharray="3 3"
                            opacity={isLit ? 0.85 : 0.45}
                          />
                        )}

                        {/* Main Reaction Path */}
                        <path
                          d={geom.pathD}
                          fill="none"
                          stroke={coreColor}
                          strokeWidth={strokeWidth}
                          strokeDasharray={isKO || !isActive ? '6 6' : undefined}
                          strokeLinecap="round"
                          markerEnd={markerId}
                          opacity={isKO ? 0.78 : !isActive ? 0.55 : 0.95}
                        />

                        {/* Animated Moving Flux Ticks */}
                        {isLit && animateFlux && (
                          <path
                            d={geom.pathD}
                            fill="none"
                            stroke={particleColor}
                            strokeWidth={Math.max(1.8, strokeWidth * 0.44)}
                            strokeLinecap="round"
                            className="flux-flow-animated"
                            style={{ animationDuration: `${animSeconds}s` }}
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Clickable Metabolite Nodes & Interactive Enzyme Badges */}
                  <g id="pathwayNodes">
                    {visibleMetabolites.map((met) => {
                      const box = layout.nodes[met.id];
                      if (!box) return null;

                      const isActive = Boolean(networkState.activeMetabolites[met.id]);
                      const isLit = isRunning && isActive;
                      const highlighted = isMetHighlighted(met);
                      const isFocus = hoveredMetId === met.id || selectedNodeId === met.id;
                      const colors = getMetaboliteColors(met, isActive, isLit, isFocus);
                      const conc = (networkState.concentrations[met.id] ?? 0).toFixed(2);

                      const left = box.x - box.w / 2;
                      const top = box.y - box.h / 2;
                      const scaleFactor = isFocus ? 1.03 : 1;

                      return (
                        <g
                          key={met.id}
                          role="button"
                          tabIndex={0}
                          data-node-id={met.id}
                          data-active={isActive ? 'true' : 'false'}
                          data-lit={isLit ? 'true' : 'false'}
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
                          opacity={highlighted ? (isActive ? 1 : 0.72) : 0.18}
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

                          {isFocus && isActive && (
                            <rect
                              x={left - 2.5}
                              y={top - 2.5}
                              width={box.w + 5}
                              height={box.h + 5}
                              rx={16}
                              fill="none"
                              stroke={colors.halo}
                              strokeOpacity={0.48}
                              strokeWidth={2.5}
                            />
                          )}

                          <rect
                            x={left}
                            y={top}
                            width={box.w}
                            height={box.h}
                            rx={14}
                            fill={colors.fill}
                            stroke={colors.stroke}
                            strokeWidth={isFocus ? 2.1 : isLit ? 1.7 : 1.25}
                          />

                          {isActive && colors.topRim !== 'transparent' && (
                            <line
                              x1={left + 10}
                              y1={top + 1.5}
                              x2={left + box.w - 10}
                              y2={top + 1.5}
                              stroke={colors.topRim}
                              strokeWidth={1.5}
                              strokeOpacity={0.75}
                              strokeLinecap="round"
                            />
                          )}

                          <text
                            x={left + 12}
                            y={top + 20}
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
                            x={left + box.w - 11}
                            y={top + 20}
                            textAnchor="end"
                            fill="#927D83"
                            fontSize="11"
                            fontWeight="400"
                            fontFamily={SERIF_FONT}
                          >
                            {met.formula.length > 13
                              ? met.formula.slice(0, 12) + '…'
                              : met.formula}
                          </text>

                          <text
                            x={left + 12}
                            y={top + 48}
                            fill={colors.title}
                            fontSize="15.5"
                            fontWeight="700"
                            fontFamily={SERIF_FONT}
                          >
                            {met.shortName}
                          </text>

                          <text
                            x={left + 12}
                            y={top + 73}
                            fill={colors.conc}
                            fontSize="15"
                            fontWeight="700"
                            fontFamily={SERIF_FONT}
                          >
                            {conc}{' '}
                            <tspan fill={colors.unit} fontWeight="400" fontSize="11.5">
                              mM
                            </tspan>
                          </text>
                        </g>
                      );
                    })}

                    {/* Clickable Enzyme Badges */}
                    {visibleReactions.map((rxn) => {
                      const fromBox = layout.nodes[rxn.from];
                      const toBox = layout.nodes[rxn.to];
                      if (!fromBox || !toBox) return null;

                      const geom = computeEdgeBezierPath(rxn.id, fromBox, toBox, layout);
                      const live = networkState.reactions[rxn.id];
                      const isActive = Boolean(live?.active);
                      const isLit = Boolean(live?.lit);
                      const isKO = Boolean(live?.isKO);
                      const regStatus = live?.regulationStatus ?? 'normal';
                      const isDownstreamBlocked = regStatus === 'downstream-blocked';
                      const isReduced = regStatus === 'reduced';
                      const isIncreased = regStatus === 'increased';
                      const isBottleneck = Boolean(live?.bottleneck);
                      const highlighted = isRxnHighlighted(rxn);
                      const rate = live?.rate ?? 0;

                      const badgeText = `${rxn.code} ${
                        isKO
                          ? 'KO'
                          : isDownstreamBlocked
                          ? '0.0'
                          : isBottleneck
                          ? 'LOW'
                          : rate.toFixed(1)
                      }`;
                      const bw = Math.max(86, badgeText.length * 7.6 + 20);
                      const bh = 26;
                      const left = geom.labelX - bw / 2;
                      const top = geom.labelY - bh / 2;

                      const rxnPalette =
                        PATHWAY_PALETTE[rxn.pathway] ?? PATHWAY_PALETTE.glycolysis;

                      const bgFill = isKO
                        ? '#FCEBEF'
                        : isDownstreamBlocked || !isActive
                        ? '#F9F0F3'
                        : isBottleneck
                        ? '#FCEBEF'
                        : isIncreased
                        ? '#ECF7F0'
                        : isReduced
                        ? '#FDF3E3'
                        : '#FFFCF9';

                      const strokeCol = isKO
                        ? '#C45C73'
                        : isDownstreamBlocked || !isActive
                        ? '#E5D3D8'
                        : isBottleneck
                        ? '#C45C73'
                        : isIncreased
                        ? '#4DA67E'
                        : isReduced
                        ? '#D99B52'
                        : rxnPalette.primary;

                      const textCol = isKO
                        ? '#A13850'
                        : isDownstreamBlocked || !isActive
                        ? '#927D83'
                        : isBottleneck
                        ? '#A13850'
                        : isIncreased
                        ? '#256B49'
                        : isReduced
                        ? '#8A5618'
                        : '#594A50';

                      return (
                        <g
                          key={`badge-${rxn.id}`}
                          role="button"
                          tabIndex={0}
                          data-badge-id={rxn.id}
                          data-active={isActive ? 'true' : 'false'}
                          data-lit={isLit ? 'true' : 'false'}
                          aria-label={`Inspect enzyme ${rxn.name} (${rxn.code}), ${
                            isKO
                              ? 'Knocked out'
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
                          opacity={highlighted ? (isKO ? 0.95 : isActive ? 1 : 0.72) : 0.18}
                          className="cursor-pointer focus:outline-none"
                        >
                          <rect
                            x={left}
                            y={top}
                            width={bw}
                            height={bh}
                            rx={13}
                            fill={bgFill}
                            stroke={strokeCol}
                            strokeWidth={isLit ? 1.6 : 1.2}
                          />
                          <text
                            x={geom.labelX}
                            y={geom.labelY + 4.5}
                            textAnchor="middle"
                            fill={textCol}
                            fontSize="12"
                            fontWeight="700"
                            fontFamily={SERIF_FONT}
                          >
                            {rxn.code}{' '}
                            <tspan
                              fill={
                                isKO
                                  ? '#A13850'
                                  : isBottleneck
                                  ? '#A13850'
                                  : isLit
                                  ? rxnPalette.primary
                                  : '#927D83'
                              }
                              fontSize="11"
                            >
                              {isKO ? 'KO' : isBottleneck ? 'LOW' : rate.toFixed(1)}
                            </tspan>
                          </text>

                          {/* Optional Cofactor Tag Above Active High-Value Reactions */}
                          {rxn.cofactorOut &&
                            (rxn.cofactorOut.includes('ATP') ||
                              rxn.cofactorOut.includes('NADPH') ||
                              rxn.cofactorOut.includes('FADH2') ||
                              rxn.cofactorOut.includes('GTP')) &&
                            isActive && (
                              <text
                                x={geom.labelX}
                                y={top - 6}
                                textAnchor="middle"
                                fill="#9C6A22"
                                fontSize="11"
                                fontWeight="700"
                                paintOrder="stroke"
                                stroke="#FFF8F5"
                                strokeWidth={3}
                                fontFamily={SERIF_FONT}
                              >
                                {rxn.cofactorOut}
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
        </>
      )}

      {/* Bottleneck Notification Bar */}
      <div
        id="bottleneckBanner"
        role="alert"
        className={`mt-3.5 p-3.5 rounded-[18px] bg-[#FDEBF0] border-[1.5px] border-[#E89EB0] flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-[0_6px_18px_-6px_rgba(220,130,152,0.3)] ${
          simData.bottleneck ? '' : 'hidden'
        }`}
      >
        <div className="flex items-center gap-2.5 text-[13.5px] text-[#594A50]">
          <AlertTriangle className="w-4 h-4 text-[#96364D] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-bold text-[#96364D]">
              Metabolic Bottleneck Detected:
            </strong>{' '}
            <span id="bottleneckName" className="font-bold">{simData.bottleneckLabel || 'PDC Step'}</span>{' '}
            is limiting downstream carbon flux.
          </span>
        </div>
        <button
          type="button"
          onClick={onFocusBottleneck}
          className="pookie-pill-btn px-3.5 py-1.5 bg-[#D46F88] hover:bg-[#BF5B74] text-[#FFFCF9] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer border border-[#BF5B74]"
        >
          <span>Locate Enzyme Control</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <PathwaySelectorModal
        isOpen={isSelectorOpen}
        initialPathwayId={
          explorerMode.kind === 'pathway' ? explorerMode.pathwayId : 'glycolysis'
        }
        initialSpeed={animationSpeed}
        onStartAnimation={(pathwayId, speed) => {
          setAnimationSpeed(speed);
          setExplorerMode({ kind: 'pathway', pathwayId });
          setAnimationActive(true);
          setAnimationRunToken((t) => t + 1);
          setIsSelectorOpen(false);
        }}
        onClose={() => setIsSelectorOpen(false)}
      />
    </section>
  );
};
