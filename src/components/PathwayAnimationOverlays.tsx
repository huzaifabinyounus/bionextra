import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ListTree,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { ReactionImpactAnalysis } from '../simulation/enzymeImpact';
import {
  ANIMATION_SPEEDS,
  AnimationPhase,
  AnimationSpeedKey,
  InfoPanelAnchor,
  PathwayAnimationStep,
  PathwayCompletionSummary,
} from '../simulation/pathwayAnimation';
import { PookieCharacter } from './PookieCharacters';

interface ThemeColors {
  primary: string;
  dark: string;
  tint: string;
  border: string;
}

interface ReactionInfoPanelProps {
  step: PathwayAnimationStep;
  theme: ThemeColors;
  anchor: InfoPanelAnchor;
  isPaused: boolean;
  isBlockedPhase?: boolean;
  stepElapsedMs: number;
  stepDurationMs: number;
  impact: ReactionImpactAnalysis | null;
  isMobileInline?: boolean;
  onViewImpact?: () => void;
  onContinueExploration?: () => void;
  onChangeEnzymeActivity?: (rxnId: string) => void;
  onRestartSimulation?: () => void;
}

export const ReactionInfoPanel: React.FC<ReactionInfoPanelProps> = ({
  step,
  theme,
  anchor,
  isPaused,
  isBlockedPhase = false,
  stepElapsedMs,
  stepDurationMs,
  impact,
  isMobileInline = false,
  onViewImpact,
  onContinueExploration,
  onChangeEnzymeActivity,
  onRestartSimulation,
}) => {
  const { reaction, substrates, products, energy } = step;
  const pct = Math.min(
    100,
    Math.max(0, Math.round((stepElapsedMs / Math.max(1, stepDurationMs)) * 100))
  );
  const remainingSec = Math.max(
    0,
    (stepDurationMs - stepElapsedMs) / 1000
  ).toFixed(1);

  const status = impact?.status ?? 'normal';
  const isKO = status === 'ko';
  const isDownstreamBlocked = status === 'downstream-blocked';
  const isReduced = status === 'reduced';
  const isIncreased = status === 'increased';

  const visualTheme = isKO
    ? {
        stripe: '#C45C73',
        border: '#EEB9C5',
        headerBg: '#FCEBEF',
        headingColor: '#A13850',
        badgeBg: '#FCEBEF',
        badgeBorder: '#EEB9C5',
        badgeText: '#A13850',
      }
    : isDownstreamBlocked
    ? {
        stripe: '#A8949A',
        border: '#E5D3D8',
        headerBg: '#F9F0F3',
        headingColor: '#69575D',
        badgeBg: '#F9F0F3',
        badgeBorder: '#E5D3D8',
        badgeText: '#69575D',
      }
    : isReduced
    ? {
        stripe: '#D99B52',
        border: '#F0CFA0',
        headerBg: '#FDF3E3',
        headingColor: '#8A5618',
        badgeBg: '#FDF3E3',
        badgeBorder: '#F0CFA0',
        badgeText: '#8A5618',
      }
    : isIncreased
    ? {
        stripe: '#4DA67E',
        border: '#B4DFC6',
        headerBg: '#ECF7F0',
        headingColor: '#256B49',
        badgeBg: '#ECF7F0',
        badgeBorder: '#B4DFC6',
        badgeText: '#256B49',
      }
    : {
        stripe: theme.primary,
        border: theme.border,
        headerBg: 'transparent',
        headingColor: theme.dark,
        badgeBg: theme.tint,
        badgeBorder: theme.border,
        badgeText: theme.dark,
      };

  const anchorClasses: Record<InfoPanelAnchor, string> = {
    'bottom-right': 'bottom-3.5 right-3.5',
    'bottom-left': 'bottom-3.5 left-3.5',
    'top-right': 'top-3.5 right-3.5',
    'top-left': 'top-3.5 left-3.5',
  };

  return (
    <aside
      data-hud="true"
      data-testid="reaction-info-panel"
      data-regulation-status={status}
      aria-live="polite"
      aria-label={`Reaction ${step.stepNumber} of ${step.totalSteps}: ${reaction.name}`}
      style={{
        borderColor: visualTheme.border,
        boxShadow: isKO
          ? '0 10px 28px -8px rgba(196, 92, 115, 0.32)'
          : '0 10px 28px -8px rgba(216, 201, 240, 0.5)',
      }}
      className={
        isMobileInline
          ? 'mt-3 bg-[#FFFCF9] border-[1.5px] rounded-[22px] overflow-hidden sm:hidden'
          : `hidden sm:block absolute ${anchorClasses[anchor]} z-20 ${
              isKO ? 'w-[364px] max-w-[43%]' : 'w-[350px] max-w-[41%]'
            } max-h-[calc(100%-28px)] overflow-y-auto bg-[#FFFCF9] border-[1.5px] rounded-[22px] transition-all duration-300`
      }
    >
      {/* Plush pastel top ribbon */}
      <div
        style={{ backgroundColor: visualTheme.stripe }}
        className="h-[6px] w-full shrink-0"
        aria-hidden="true"
      />

      {/* Regulation Status Banner (KO / Reduced / Increased / Downstream Blocked) */}
      {impact?.bannerTitle && (
        <div
          style={{
            backgroundColor: visualTheme.headerBg,
            borderColor: visualTheme.badgeBorder,
            color: visualTheme.headingColor,
          }}
          className="px-3.5 py-2 border-b flex items-center justify-between gap-2"
        >
          <span className="text-[11.5px] font-bold tracking-wide inline-flex items-center gap-1.5">
            {isKO ? (
              <PookieCharacter id="scientist_concerned" size={28} />
            ) : null}
            {isKO || isDownstreamBlocked ? (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : isReduced ? (
              <TrendingDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{impact.bannerTitle}</span>
          </span>
          <span
            style={{
              borderColor: visualTheme.badgeBorder,
              color: visualTheme.headingColor,
            }}
            className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#FFFCF9] border shrink-0"
          >
            {impact.reactionStatusLabel}
          </span>
        </div>
      )}

      <div className={`${isKO ? 'p-3 space-y-2' : 'p-3.5 space-y-2.5'} text-[#594A50]`}>
        {/* Header: Step # + Name */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] font-mono text-[#927D83]">
              <span
                style={{ color: visualTheme.headingColor }}
                className="font-bold tabular-nums"
              >
                Reaction {step.stepNumber} of {step.totalSteps}
              </span>
              <span aria-hidden="true">·</span>
              <span>EC {reaction.ec}</span>
            </div>
            <h3
              style={{ color: visualTheme.headingColor }}
              className="text-[16px] font-bold leading-snug mt-0.5"
            >
              {reaction.name}
            </h3>
          </div>
          <span
            style={{
              backgroundColor: visualTheme.badgeBg,
              borderColor: visualTheme.badgeBorder,
              color: visualTheme.badgeText,
            }}
            className="px-2.5 py-0.5 text-[11.5px] font-mono font-bold border rounded-full shrink-0"
          >
            {reaction.code}
          </span>
        </div>

        {/* Key Regulatory / Rate-Limiting Classification */}
        {impact?.regulatoryBadgeTitle && (
          <div className="bg-[#F7E3A5]/55 border border-[#EBD085] rounded-[14px] px-2.5 py-1.5 text-[#7A5316]">
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-tight leading-tight">
              <Award className="w-3.5 h-3.5 shrink-0 text-[#B88323]" aria-hidden="true" />
              <span>{impact.regulatoryBadgeTitle}</span>
            </div>
            {impact.regulatoryContextNote && (
              <div className="text-[10.5px] text-[#7A5316]/90 leading-tight pl-[20px] mt-0.5">
                {impact.regulatoryContextNote}
              </div>
            )}
          </div>
        )}

        {/* Substrate -> Expected Product representation */}
        <div
          className={`bg-gradient-to-r from-[#FFF2F4] via-[#FFFCF9] to-[#FFF8F0] border border-[#F0DDE1] rounded-[14px] px-3 ${
            isKO ? 'py-1.5' : 'py-2'
          } flex flex-wrap items-center gap-1.5 text-[12.5px]`}
        >
          <span className="font-bold text-[#594A50]">
            {substrates.map((m) => m.shortName).join(' + ')}
          </span>
          <ArrowRight
            style={{ color: visualTheme.stripe }}
            className="w-3.5 h-3.5 shrink-0"
            aria-hidden="true"
          />
          <span className="font-bold text-[#594A50]">
            {products.map((m) => m.shortName).join(' + ')}
          </span>
          {isKO && (
            <span className="ml-auto px-2 py-0.5 rounded-full bg-[#FCEBEF] border border-[#EEB9C5] text-[10px] font-mono font-bold text-[#A13850]">
              NO CONVERSION
            </span>
          )}
        </div>

        {/* Live Kinetic Telemetry Grid */}
        {impact && (
          <div
            className={`grid grid-cols-3 gap-2 bg-[#FFF8F0] border border-[#F0DDE1] rounded-[14px] px-2.5 ${
              isKO ? 'py-1.5' : 'py-2'
            } text-[11.5px] font-mono`}
          >
            <div>
              <span className="block text-[10px] text-[#927D83]">Status</span>
              <span
                style={{ color: visualTheme.headingColor }}
                className="font-bold leading-tight"
              >
                {impact.reactionStatusLabel}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-[#927D83]">Activity</span>
              <span
                style={{ color: visualTheme.headingColor }}
                className="font-bold tabular-nums"
              >
                {isReduced || isIncreased
                  ? `${impact.normalActivityPct}% → ${impact.enzymeActivityPct}%`
                  : `${impact.enzymeActivityPct}%`}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-[#927D83]">Flux</span>
              <span
                style={{ color: visualTheme.headingColor }}
                className="font-bold tabular-nums"
              >
                {impact.currentRate.toFixed(2)} mmol/h
              </span>
            </div>
          </div>
        )}

        {/* Reduced / Increased Flux Delta Line */}
        {impact && (isReduced || isIncreased) && (
          <div className="text-[11.5px] font-mono px-3 py-1.5 rounded-full border border-[#F0DDE1] bg-[#FFF8F0] flex items-center justify-between gap-2">
            <span className="text-[#927D83]">Rate vs Normal</span>
            <span
              style={{ color: visualTheme.headingColor }}
              className="font-bold tabular-nums"
            >
              {impact.baselineRate.toFixed(2)} → {impact.currentRate.toFixed(2)} (
              {impact.fluxDeltaPct >= 0 ? '+' : ''}
              {impact.fluxDeltaPct}%)
            </span>
          </div>
        )}

        {/* Enzyme Explanation / Kinetic & Biological Consequence Details */}
        {isKO && impact ? (
          <div className="space-y-2 text-[11.5px] leading-snug">
            <div className="bg-[#FCEBEF]/80 border border-[#EEB9C5] rounded-[14px] p-2.5 space-y-1 max-h-[104px] overflow-y-auto">
              <div className="text-[10.5px] font-bold uppercase tracking-wide text-[#A13850]">
                Biological Consequences
              </div>
              <p className="text-[#594A50]">{impact.kineticInsight}</p>
              {impact.upstreamAccumulating.length > 0 && (
                <p className="text-[#69575D]">
                  <strong className="text-[#594A50]">Accumulating Upstream:</strong>{' '}
                  {impact.upstreamAccumulating
                    .map((m) => `${m.name} (${m.conc.toFixed(2)} mM)`)
                    .join(', ')}
                </p>
              )}
              {impact.inactivatedReactions.length > 0 && (
                <p className="text-[#69575D]">
                  <strong className="text-[#594A50]">Starved Downstream Steps:</strong>{' '}
                  {impact.inactivatedReactions.map((r) => r.code).join(', ')}
                </p>
              )}
              <p className="text-[#69575D]">
                <strong className="text-[#594A50]">Alternative Pathways:</strong>{' '}
                {impact.alternativePathwayNote}
              </p>
              <p className="text-[#69575D]">
                <strong className="text-[#594A50]">ATP &amp; Yield Effect:</strong>{' '}
                {impact.atpAndProductImpact}
              </p>
            </div>

            {/* Required Action Buttons on Knockout */}
            <div className="grid grid-cols-2 gap-1.5">
              {onViewImpact && (
                <button
                  type="button"
                  onClick={onViewImpact}
                  data-testid="ko-view-impact-btn"
                  className="pookie-pill-btn px-2.5 py-1.5 rounded-full bg-[#BFDFF2] hover:bg-[#AED5EC] border border-[#92C2DF] text-[#285678] text-[11.5px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>View Impact</span>
                </button>
              )}
              {onContinueExploration && (
                <button
                  type="button"
                  onClick={onContinueExploration}
                  data-testid="ko-continue-exploration-btn"
                  title="Continue Network Exploration"
                  className="pookie-pill-btn px-2.5 py-1.5 rounded-full bg-[#FFFCF9] hover:bg-[#FFF2F4] border border-[#F0DDE1] text-[#594A50] text-[11.5px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0 text-[#4C8BB8]" aria-hidden="true" />
                  <span>Explore Network</span>
                </button>
              )}
              {onChangeEnzymeActivity && (
                <button
                  type="button"
                  onClick={() => onChangeEnzymeActivity(reaction.id)}
                  data-testid="ko-change-enzyme-btn"
                  title="Change Enzyme Activity"
                  className="pookie-pill-btn px-2.5 py-1.5 rounded-full bg-[#F7E3A5]/80 hover:bg-[#F7E3A5] border border-[#E6CA7A] text-[#7A5316] text-[11.5px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Change Activity</span>
                </button>
              )}
              {onRestartSimulation && (
                <button
                  type="button"
                  onClick={onRestartSimulation}
                  data-testid="ko-restart-sim-btn"
                  title="Restart Simulation"
                  className="pookie-pill-btn px-2.5 py-1.5 rounded-full bg-[#FCEBEF] hover:bg-[#F6D5DD] border border-[#EEB9C5] text-[#A13850] text-[11.5px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Restart Sim</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-1.5 text-[12.5px] leading-snug">
            <div>
              <span className="font-bold text-[#927D83]">Enzyme: </span>
              <span className="font-bold text-[#594A50]">
                {reaction.name} ({reaction.code})
              </span>
            </div>
            <p className="text-[#594A50]/90">
              {impact && status !== 'normal' ? impact.kineticInsight : step.explanation}
            </p>
            {isDownstreamBlocked && impact && (
              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                {onViewImpact && (
                  <button
                    type="button"
                    onClick={onViewImpact}
                    className="pookie-pill-btn px-3 py-1 rounded-full bg-[#BFDFF2] hover:bg-[#AED5EC] border border-[#92C2DF] text-[#285678] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <BarChart3 className="w-3 h-3" aria-hidden="true" />
                    <span>View Impact</span>
                  </button>
                )}
                {onRestartSimulation && (
                  <button
                    type="button"
                    onClick={onRestartSimulation}
                    className="pookie-pill-btn px-3 py-1 rounded-full bg-[#FFFCF9] hover:bg-[#FFF2F4] border border-[#F0DDE1] text-[#594A50] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Restart Sim</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Energy & Cofactor Information */}
        {(energy.atpLabel || energy.cofactorLabel || energy.otherLabels.length > 0) && (
          <div className="pt-2 border-t border-[#F0DDE1] flex flex-wrap items-center gap-1.5 text-[11.5px] font-mono">
            {energy.atpLabel && (
              <span
                className={`px-2 py-0.5 rounded-full font-bold border ${
                  energy.atpProduced > 0
                    ? 'bg-[#C5E5D1]/45 border-[#9ED0B2] text-[#256B49]'
                    : 'bg-[#F4CFB8]/45 border-[#E6B89A] text-[#8A5024]'
                }`}
              >
                {energy.atpLabel}
              </span>
            )}
            {energy.cofactorLabel && (
              <span
                className={`px-2 py-0.5 rounded-full font-bold border ${
                  energy.nadhDelta > 0 || energy.nadphDelta > 0 || energy.fadh2Delta > 0
                    ? 'bg-[#BFDFF2]/45 border-[#9AC7E3] text-[#285678]'
                    : 'bg-[#F4BFCB]/40 border-[#E5A7B6] text-[#8F354C]'
                }`}
              >
                {energy.cofactorLabel}
              </span>
            )}
            {energy.otherLabels.map((lbl) => (
              <span
                key={lbl}
                className="px-2 py-0.5 rounded-full bg-[#FFF8F0] border border-[#F0DDE1] text-[#927D83]"
              >
                {lbl}
              </span>
            ))}
          </div>
        )}

        {/* Step Pause Timer Indicator (hidden when locked at KO) */}
        {!isBlockedPhase && (
          <div className="pt-1">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#927D83] mb-1 tabular-nums">
              <span>{isPaused ? 'Paused on this reaction' : 'Reading pause'}</span>
              <span>{remainingSec}s</span>
            </div>
            <div className="h-2 w-full bg-[#FFF2F4] border border-[#F0DDE1] rounded-full overflow-hidden p-[1px]">
              <div
                style={{
                  width: `${pct}%`,
                  backgroundColor: visualTheme.stripe,
                }}
                className="h-full rounded-full transition-[width] duration-100 ease-linear"
              />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

interface AnimationCompletionCardProps {
  summary: PathwayCompletionSummary;
  theme: ThemeColors;
  hasModifications?: boolean;
  onViewImpact?: () => void;
  onReplay: () => void;
  onChoosePathway: () => void;
  onExit: () => void;
}

const CONFETTI_DOTS = [
  { left: '6%', top: '14%', color: '#F4BFCB', size: 8, delay: '0s' },
  { left: '16%', top: '76%', color: '#BFDFF2', size: 7, delay: '0.2s' },
  { left: '28%', top: '10%', color: '#F7E3A5', size: 9, delay: '0.35s' },
  { left: '46%', top: '16%', color: '#D8C9F0', size: 6, delay: '0.1s' },
  { left: '68%', top: '12%', color: '#C5E5D1', size: 8, delay: '0.45s' },
  { left: '84%', top: '20%', color: '#F4CFB8', size: 7, delay: '0.25s' },
  { left: '92%', top: '72%', color: '#F4BFCB', size: 8, delay: '0.5s' },
];

export const AnimationCompletionCard: React.FC<AnimationCompletionCardProps> = ({
  summary,
  theme,
  hasModifications = false,
  onViewImpact,
  onReplay,
  onChoosePathway,
  onExit,
}) => {
  const cofactorRows: Array<{ label: string; value: string; tone: string; bg: string; border: string }> = [];

  if (summary.totalAtpConsumed > 0 || summary.totalAtpProduced > 0) {
    if (summary.totalAtpConsumed > 0) {
      cofactorRows.push({
        label: 'ATP Consumed',
        value: `${summary.totalAtpConsumed} ATP`,
        tone: '#8A5024',
        bg: '#FFF2E8',
        border: '#F0CFB8',
      });
    }
    if (summary.totalAtpProduced > 0) {
      cofactorRows.push({
        label: summary.pathwayId === 'tca' ? 'GTP / ATP Produced' : 'ATP Produced',
        value: `+${summary.totalAtpProduced} ${
          summary.pathwayId === 'tca' ? 'GTP/ATP' : 'ATP'
        }`,
        tone: '#256B49',
        bg: '#EEF9F2',
        border: '#C5E5D1',
      });
    }
  }

  if (summary.netNadh !== 0) {
    cofactorRows.push({
      label: summary.netNadh > 0 ? 'NADH Generated' : 'NADH Consumed',
      value:
        summary.netNadh > 0
          ? `+${summary.netNadh} NADH`
          : `${summary.netNadh} NADH`,
      tone: summary.netNadh > 0 ? '#285678' : '#8F354C',
      bg: summary.netNadh > 0 ? '#EEF6FC' : '#FCEBEF',
      border: summary.netNadh > 0 ? '#BFDFF2' : '#F4BFCB',
    });
  }

  if (summary.netNadph !== 0) {
    cofactorRows.push({
      label: summary.netNadph > 0 ? 'NADPH Generated' : 'NADPH Consumed',
      value:
        summary.netNadph > 0
          ? `+${summary.netNadph} NADPH`
          : `${summary.netNadph} NADPH`,
      tone: summary.netNadph > 0 ? '#285678' : '#5E4296',
      bg: summary.netNadph > 0 ? '#EEF6FC' : '#F4EEFC',
      border: summary.netNadph > 0 ? '#BFDFF2' : '#D8C9F0',
    });
  }

  if (summary.netFadh2 !== 0) {
    cofactorRows.push({
      label: 'FADH2 Generated',
      value: `+${summary.netFadh2} FADH2`,
      tone: '#5E4296',
      bg: '#F4EEFC',
      border: '#D8C9F0',
    });
  }

  if (summary.totalCo2 > 0) {
    cofactorRows.push({
      label: 'CO2 Released',
      value: `+${summary.totalCo2} CO2`,
      tone: '#69575D',
      bg: '#FFF8F0',
      border: '#F0DDE1',
    });
  }

  return (
    <div
      data-testid="pathway-completed-card"
      role="status"
      aria-live="polite"
      style={{
        borderColor: theme.border,
        boxShadow: '0 10px 28px -10px rgba(216, 201, 240, 0.55)',
      }}
      className="relative mt-3.5 bg-gradient-to-br from-[#FFF8F0] via-[#FFFCF9] to-[#F3EEFC] border-[1.5px] rounded-[24px] overflow-hidden shrink-0"
    >
      {/* Confetti pastel dots */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {CONFETTI_DOTS.map((dot, i) => (
          <span
            key={i}
            style={{
              left: dot.left,
              top: dot.top,
              width: dot.size,
              height: dot.size,
              backgroundColor: dot.color,
              animationDelay: dot.delay,
            }}
            className="pookie-confetti absolute rounded-full opacity-75"
          />
        ))}
      </div>

      <div
        style={{ backgroundColor: theme.primary }}
        className="h-[6px] w-full relative z-10"
        aria-hidden="true"
      />
      <div className="relative z-10 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex items-center -space-x-2 shrink-0 bg-[#FFFCF9] border border-[#F0DDE1] rounded-full px-2 py-1 shadow-[0_4px_12px_-4px_rgba(244,191,203,0.45)]"
              aria-hidden="true"
            >
              <PookieCharacter id="scientist_celebrate" size={44} className="pookie-bob" />
              <PookieCharacter id="star" size={22} className="pookie-sparkle -mt-3" />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7E3A5]/65 border border-[#EBD085] text-[10.5px] font-bold text-[#7A5316] mb-1">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                <span>Yay! Run Complete</span>
              </div>
              <h3
                style={{ color: theme.dark }}
                className="text-[18px] font-bold leading-snug flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
                <span>Pathway Completed</span>
              </h3>
              <p className="text-[13px] text-[#927D83]">
                {summary.title} · {summary.totalReactions}{' '}
                {summary.totalReactions === 1 ? 'reaction' : 'reactions'} illustrated
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasModifications && onViewImpact && (
              <button
                type="button"
                onClick={onViewImpact}
                className="pookie-pill-btn px-3.5 py-1.5 rounded-full bg-[#BFDFF2] hover:bg-[#AED5EC] border border-[#92C2DF] text-[#285678] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Strain Comparison</span>
              </button>
            )}

            <button
              type="button"
              onClick={onReplay}
              style={{
                backgroundColor: theme.tint,
                borderColor: theme.border,
                color: theme.dark,
              }}
              className="pookie-pill-btn px-3.5 py-1.5 rounded-full border-[1.5px] text-[12.5px] font-bold hover:brightness-97 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={onChoosePathway}
              className="pookie-pill-btn px-3 py-1.5 rounded-full bg-[#FFFCF9] hover:bg-[#FFF2F4] border border-[#F0DDE1] text-[#594A50] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ListTree className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
              <span>Other Pathway</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className="pookie-pill-btn px-3 py-1.5 rounded-full bg-[#FFFCF9] hover:bg-[#FCEBEF] border border-[#F0DDE1] text-[#927D83] hover:text-[#A13850] text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
            >
              Exit Animation
            </button>
          </div>
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
          <div className="bg-[#FFFCF9] border border-[#F0DDE1] rounded-[16px] px-3 py-2">
            <span className="block text-[11px] text-[#927D83]">
              Total Reactions
            </span>
            <span className="text-[15px] font-mono font-bold text-[#594A50] tabular-nums">
              {summary.totalReactions}
            </span>
          </div>
          {cofactorRows.map((row) => (
            <div
              key={row.label}
              style={{ backgroundColor: row.bg, borderColor: row.border }}
              className="border rounded-[16px] px-3 py-2"
            >
              <span className="block text-[11px] text-[#927D83]">
                {row.label}
              </span>
              <span
                style={{ color: row.tone }}
                className="text-[15px] font-mono font-bold tabular-nums"
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {summary.stoichiometryNote && (
          <p className="text-[12px] text-[#927D83] leading-snug">
            {summary.stoichiometryNote}
          </p>
        )}
      </div>
    </div>
  );
};

interface AnimationPlaybackBarProps {
  pathwayTitle: string;
  theme: ThemeColors;
  phase: AnimationPhase;
  stepIndex: number;
  totalSteps: number;
  isPaused: boolean;
  speed: AnimationSpeedKey;
  onPlayOrResume: () => void;
  onPause: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onRestart: () => void;
  onChangeSpeed: (speed: AnimationSpeedKey) => void;
  onExit: () => void;
}

export const AnimationPlaybackBar: React.FC<AnimationPlaybackBarProps> = ({
  pathwayTitle,
  theme,
  phase,
  stepIndex,
  totalSteps,
  isPaused,
  speed,
  onPlayOrResume,
  onPause,
  onPrevStep,
  onNextStep,
  onRestart,
  onChangeSpeed,
  onExit,
}) => {
  const completedSteps =
    phase === 'completed'
      ? totalSteps
      : phase === 'overview'
      ? 0
      : stepIndex + 1;
  const progressPct =
    totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const isCompleted = phase === 'completed';
  const isBlocked = phase === 'blocked';

  return (
    <div
      data-testid="animation-playback-bar"
      className="mt-3.5 bg-gradient-to-r from-[#FFF8F0] via-[#FFFCF9] to-[#FFF2F4] border-[1.5px] border-[#F0DDE1] rounded-[22px] p-3.5 space-y-2.5 shrink-0 shadow-[0_6px_18px_-8px_rgba(244,191,203,0.45)]"
    >
      {/* Top Row: Step status & progress bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
        <div className="flex items-center gap-2 min-w-0">
          <span
            style={{ color: isBlocked ? '#A13850' : theme.dark }}
            className="font-bold truncate"
          >
            {pathwayTitle} · Animation Mode
          </span>
          <span aria-hidden="true" className="text-[#927D83]">
            ·
          </span>
          <span
            data-testid="animation-step-readout"
            className={`px-2.5 py-0.5 rounded-full font-mono font-bold tabular-nums whitespace-nowrap border text-[11.5px] ${
              isBlocked
                ? 'bg-[#FCEBEF] border-[#EEB9C5] text-[#A13850]'
                : 'bg-[#FFFCF9] border-[#F0DDE1] text-[#594A50]'
            }`}
          >
            {phase === 'overview'
              ? `Overview · ${totalSteps} reactions`
              : phase === 'completed'
              ? `Completed · ${totalSteps} / ${totalSteps}`
              : isBlocked
              ? `Blocked at Step ${stepIndex + 1} of ${totalSteps}`
              : `Step ${stepIndex + 1} of ${totalSteps}`}
          </span>
        </div>

        <span className="px-2.5 py-0.5 rounded-full bg-[#FFFCF9] border border-[#F0DDE1] text-[11.5px] font-mono font-bold text-[#927D83] tabular-nums whitespace-nowrap">
          {progressPct}% complete
        </span>
      </div>

      {/* Candy progress bar */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalSteps}
        aria-valuenow={completedSteps}
        aria-label="Pathway animation progress"
        className="h-3 w-full bg-[#FFF2F4] border border-[#F0DDE1] rounded-full overflow-hidden p-[2px]"
      >
        <div
          style={{
            width: `${progressPct}%`,
            backgroundColor: isBlocked ? '#C45C73' : theme.primary,
          }}
          className="h-full rounded-full transition-[width] duration-300 ease-out"
        />
      </div>

      {/* Bottom Row: Transport controls + Speed selector + Exit */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {isBlocked ? (
            <span
              data-testid="animation-blocked-pill"
              className="px-3 py-1.5 rounded-full bg-[#FCEBEF] border border-[#EEB9C5] text-[#A13850] text-[12px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Stopped at Knockout</span>
            </span>
          ) : isCompleted ? (
            <button
              type="button"
              onClick={onPlayOrResume}
              style={{
                backgroundColor: theme.tint,
                borderColor: theme.border,
                color: theme.dark,
              }}
              className="pookie-pill-btn px-3.5 py-1.5 rounded-full border-[1.5px] text-[12.5px] font-bold hover:brightness-97 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Play</span>
            </button>
          ) : isPaused ? (
            <button
              type="button"
              onClick={onPlayOrResume}
              className="pookie-pill-btn px-3.5 py-1.5 rounded-full bg-[#C5E5D1] hover:bg-[#B4DCC3] border border-[#96CCA9] text-[#256B49] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resume</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              className="pookie-pill-btn px-3.5 py-1.5 rounded-full bg-[#F7E3A5] hover:bg-[#F1D88A] border border-[#E4C56D] text-[#7A5316] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pause</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPrevStep}
            disabled={phase === 'overview' || (stepIndex <= 0 && phase !== 'completed')}
            className="pookie-pill-btn px-3 py-1.5 rounded-full bg-[#FFFCF9] hover:bg-[#FFF2F4] disabled:opacity-45 disabled:cursor-not-allowed border border-[#F0DDE1] text-[#594A50] text-[12.5px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
            <span>Previous Step</span>
          </button>

          <button
            type="button"
            onClick={onNextStep}
            disabled={isCompleted}
            className="pookie-pill-btn px-3 py-1.5 rounded-full bg-[#FFFCF9] hover:bg-[#FFF2F4] disabled:opacity-45 disabled:cursor-not-allowed border border-[#F0DDE1] text-[#594A50] text-[12.5px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Next Step</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="pookie-pill-btn px-3 py-1.5 rounded-full bg-[#FFFCF9] hover:bg-[#D8C9F0]/35 border border-[#F0DDE1] text-[#594A50] text-[12.5px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
            <span>Restart</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Speed selector pill tray */}
          <div
            className="inline-flex items-center bg-[#FFFCF9] border border-[#F0DDE1] rounded-full p-0.5 gap-0.5"
            role="group"
            aria-label="Animation explanation speed"
          >
            {(['slow', 'normal', 'fast'] as const).map((key) => {
              const opt = ANIMATION_SPEEDS[key];
              const active = speed === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeSpeed(key)}
                  aria-pressed={active}
                  style={
                    active
                      ? {
                          backgroundColor: theme.tint,
                          borderColor: theme.border,
                          color: theme.dark,
                        }
                      : undefined
                  }
                  className={`px-2.5 py-1 text-[11.5px] rounded-full transition-colors cursor-pointer whitespace-nowrap font-mono tabular-nums ${
                    active
                      ? 'border font-bold'
                      : 'text-[#927D83] hover:text-[#594A50] border border-transparent'
                  }`}
                >
                  {opt.label} {opt.seconds}s
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onExit}
            className="pookie-pill-btn px-3 py-1.5 rounded-full bg-[#FFFCF9] hover:bg-[#FCEBEF] border border-[#F0DDE1] hover:border-[#EEB9C5] text-[#A13850] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exit Animation</span>
          </button>
        </div>
      </div>
    </div>
  );
};
