import React from 'react';
import { Award, Dna, Info, Lock, RotateCcw } from 'lucide-react';
import {
  getAllPathwayEnzymeDatabases,
  getPathwayEnzymeDatabase,
} from '../simulation/enzymeDatabase';
import { ExpandedNetworkState } from '../simulation/kinetics';
import { NETWORK_REACTIONS } from '../simulation/networkData';
import { DedicatedPathwayId } from '../simulation/pathwayViews';
import { PookieCharacter } from './PookieCharacters';

const PATHWAY_THEME_MAP: Record<
  DedicatedPathwayId,
  { primary: string; dark: string; tint: string; border: string; washi: string }
> = {
  glycolysis: { primary: '#4E8FB9', dark: '#2C648C', tint: '#EDF6FC', border: '#C6E2F3', washi: '#BFDFF2' },
  ppp: { primary: '#7A5EB6', dark: '#5E4494', tint: '#F3EEFC', border: '#DFD2F2', washi: '#D8C9F0' },
  tca: { primary: '#4AA172', dark: '#276B47', tint: '#ECF8F0', border: '#C5E5D1', washi: '#C5E5D1' },
  fermentation: { primary: '#C1627B', dark: '#964259', tint: '#FDF0F4', border: '#F2CCD6', washi: '#F4BFCB' },
  terpene: { primary: '#C4774E', dark: '#96502D', tint: '#FDF3EC', border: '#F4D5C1', washi: '#F4CFB8' },
  amino: { primary: '#B68C2E', dark: '#7F5D14', tint: '#FEF9E6', border: '#F2DF9F', washi: '#F7E3A5' },
  fatty: { primary: '#5580B4', dark: '#365D8D', tint: '#EEF6FC', border: '#D2E1F2', washi: '#BFDFF2' },
};

const RXN_BY_ID = new Map(NETWORK_REACTIONS.map((r) => [r.id, r]));

interface EnzymeControlsPanelProps {
  activePathwayId: DedicatedPathwayId;
  isPathwayLocked: boolean;
  networkState: ExpandedNetworkState;
  highlightedEnzymeId: string | null;
  bottleneckId: string | null;
  onSelectSidebarPathway: (pathwayId: DedicatedPathwayId) => void;
  onUpdateReactionExpr: (reactionId: string, expr: number) => void;
  onToggleReactionKO: (reactionId: string) => void;
  onResetPathway: (pathwayId: DedicatedPathwayId) => void;
  onResetEnzymes: () => void;
  onInspectEnzyme: (reactionId: string) => void;
}

export const EnzymeControlsPanel: React.FC<EnzymeControlsPanelProps> = ({
  activePathwayId,
  isPathwayLocked,
  networkState,
  highlightedEnzymeId,
  bottleneckId,
  onSelectSidebarPathway,
  onUpdateReactionExpr,
  onToggleReactionKO,
  onResetPathway,
  onResetEnzymes,
  onInspectEnzyme,
}) => {
  const db = getPathwayEnzymeDatabase(activePathwayId);
  const theme = PATHWAY_THEME_MAP[activePathwayId];
  const allDbs = getAllPathwayEnzymeDatabases();

  const activePathwayHasMods = db.enzymes.some((entry) => {
    const live = networkState.reactions[entry.reactionId];
    if (!live) return false;
    return live.isKO || live.expr !== 100;
  });

  const anyNetworkMods = allDbs.some((other) =>
    other.enzymes.some((entry) => {
      const live = networkState.reactions[entry.reactionId];
      return Boolean(live && (live.isKO || live.expr !== 100));
    })
  );

  const modifiedOtherPathways = !isPathwayLocked
    ? allDbs
        .filter((other) => other.pathwayId !== activePathwayId)
        .map((other) => {
          const count = other.enzymes.filter((entry) => {
            const live = networkState.reactions[entry.reactionId];
            return Boolean(live && (live.isKO || live.expr !== 100));
          }).length;
          return { pathwayId: other.pathwayId, shortTitle: other.shortTitle, count };
        })
        .filter((item) => item.count > 0)
    : [];

  return (
    <section
      aria-labelledby="enzyme-controls-heading"
      data-active-pathway={activePathwayId}
      data-pathway-locked={isPathwayLocked ? 'true' : 'false'}
      style={{ ['--washi-a' as string]: theme.washi }}
      className="pookie-washi bg-gradient-to-b from-[#F8F3FD] via-[#FFFCF9] to-[#FFF8F0] border-[1.5px] border-[#DFD2F2] rounded-[22px] p-4 flex flex-col shadow-[0_10px_26px_-8px_rgba(182,160,224,0.34)]"
    >
      {/* Panel Header & Pill Reset Controls */}
      <div className="flex flex-wrap items-center justify-between border-b border-[#EDE5FA] pb-3 mb-3 gap-2">
        <h2
          id="enzyme-controls-heading"
          className="text-[16px] font-bold text-[#594A50] inline-flex items-center gap-2"
        >
          <span className="w-7 h-7 rounded-full bg-[#C5E5D1]/75 border border-[#96CEAB] flex items-center justify-center shrink-0">
            <Dna className="w-3.5 h-3.5 text-[#276B47]" aria-hidden="true" />
          </span>
          <span>Enzyme Lab</span>
        </h2>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="reset-pathway-btn"
            onClick={() => onResetPathway(activePathwayId)}
            disabled={!activePathwayHasMods}
            title={`Reset all enzymes in ${db.shortTitle} to 100%`}
            className="pookie-pill-btn px-2.5 py-1 bg-[#FFFCF9] hover:bg-[#FFF2F4] disabled:opacity-45 disabled:hover:bg-[#FFFCF9] border border-[#F0DDE1] text-[11px] font-bold text-[#594A50] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:cursor-default"
          >
            <RotateCcw className="w-3 h-3 text-[#927D83]" aria-hidden="true" />
            Reset
          </button>

          <button
            type="button"
            data-testid="reset-all-btn"
            onClick={onResetEnzymes}
            disabled={!anyNetworkMods}
            title="Reset all enzymes across all 7 pathways to 100%"
            className="pookie-pill-btn px-2.5 py-1 bg-[#FFFCF9] hover:bg-[#FFF2F4] disabled:opacity-45 disabled:hover:bg-[#FFFCF9] border border-[#F0DDE1] text-[11px] font-bold text-[#927D83] hover:text-[#594A50] whitespace-nowrap cursor-pointer disabled:cursor-default"
          >
            All 100%
          </button>
        </div>
      </div>

      {/* Pathway Scope Badge or Creamy Dropdown Selector */}
      <div
        style={{
          backgroundColor: theme.tint,
          borderColor: theme.border,
        }}
        className="rounded-[16px] border-[1.5px] px-3 py-2.5 mb-3 space-y-1.5"
      >
        {isPathwayLocked ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div
                style={{ color: theme.dark }}
                className="text-[13px] font-bold leading-tight truncate"
              >
                {db.title}
              </div>
              <div className="text-[11px] font-mono text-[#927D83] mt-0.5">
                {db.enzymeCount} {db.enzymeCount === 1 ? 'enzyme' : 'enzymes'} · Pathway-specific
              </div>
            </div>
            <span className="w-6 h-6 rounded-full bg-[#FFFCF9] border border-[#F0DDE1] flex items-center justify-center shrink-0">
              <Lock
                style={{ color: theme.primary }}
                className="w-3 h-3"
                aria-hidden="true"
              />
            </span>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label
              htmlFor="sidebar-pathway-select"
              style={{ color: theme.dark }}
              className="block text-[11px] font-bold uppercase tracking-wider"
            >
              Pathway Enzyme Database
            </label>
            <select
              id="sidebar-pathway-select"
              value={activePathwayId}
              onChange={(e) =>
                onSelectSidebarPathway(e.target.value as DedicatedPathwayId)
              }
              style={{ borderColor: theme.border }}
              className="pookie-select w-full px-3 py-1.5 text-[12.5px] font-bold text-[#594A50] focus:outline-none cursor-pointer"
            >
              {allDbs.map((item) => (
                <option key={item.pathwayId} value={item.pathwayId}>
                  {item.title} ({item.enzymeCount})
                </option>
              ))}
            </select>
          </div>
        )}

        <p className="text-[11px] text-[#927D83] leading-snug">
          {db.referenceOrganism}
        </p>

        {modifiedOtherPathways.length > 0 && (
          <div className="pt-1.5 border-t border-[#F0DDE1] flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-[#927D83]">Modified:</span>
            {modifiedOtherPathways.map((item) => (
              <button
                key={item.pathwayId}
                type="button"
                onClick={() => onSelectSidebarPathway(item.pathwayId)}
                className="px-2 py-0.5 rounded-full bg-[#FFFCF9] border border-[#C6E2F3] font-bold text-[#2C648C] hover:bg-[#BFDFF2]/50 cursor-pointer"
              >
                {item.shortTitle} ({item.count})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Individual Rounded Kawaii Enzyme Cards */}
      <div id="enzymeControlList" className="space-y-2.5">
        {db.enzymes.map((entry) => {
          const rxn = RXN_BY_ID.get(entry.reactionId);
          const live = networkState.reactions[entry.reactionId];
          const isKO = live ? live.isKO || live.expr <= 0 : false;
          const effectiveExpr = isKO ? 0 : live?.expr ?? 100;
          const regStatus = live?.regulationStatus ?? 'normal';
          const isDownstreamBlocked = regStatus === 'downstream-blocked';
          const isReduced = !isKO && !isDownstreamBlocked && effectiveExpr < 100;
          const isIncreased = !isKO && !isDownstreamBlocked && effectiveExpr > 100;
          const isBottleneck =
            !isKO &&
            (Boolean(live?.bottleneck) ||
              bottleneckId === entry.reactionId ||
              (rxn?.coreEnzymeId !== undefined && bottleneckId === rxn.coreEnzymeId));
          const isHighlighted =
            highlightedEnzymeId === entry.reactionId ||
            (rxn?.coreEnzymeId !== undefined && highlightedEnzymeId === rxn.coreEnzymeId);
          const isRegulatory = entry.regulatoryRole !== 'standard';

          const statusLabel = isKO
            ? 'Knocked Out'
            : isDownstreamBlocked
            ? 'No Supply'
            : isReduced
            ? 'Decreased'
            : isIncreased
            ? 'Boosted'
            : isBottleneck
            ? 'Bottleneck'
            : 'Active';

          const statusBadgeClass = isKO
            ? 'bg-[#F4BFCB]/65 text-[#8A2F44] border-[#E39AAE]'
            : isDownstreamBlocked
            ? 'bg-[#F4EAED] text-[#927D83] border-[#E5D2D8]'
            : isReduced || isBottleneck
            ? 'bg-[#F4CFB8]/65 text-[#8F4D2A] border-[#E6B89A]'
            : isIncreased
            ? 'bg-[#C5E5D1]/75 text-[#226641] border-[#96CEAB]'
            : 'bg-[#C5E5D1]/45 text-[#276B47] border-[#B4DEC3]';

          const cardClass = isKO
            ? 'bg-[#FDEBF0] border-[#E89EB0] shadow-[0_6px_16px_-6px_rgba(220,130,152,0.34)]'
            : isHighlighted
            ? 'bg-[#FEF7DC] border-[#E5C870] shadow-[0_6px_18px_-4px_rgba(230,200,110,0.45)]'
            : isReduced
            ? 'bg-[#FDF3EB] border-[#F0C8AE]'
            : isIncreased
            ? 'bg-[#F0FAF3] border-[#B8E0C7]'
            : isDownstreamBlocked
            ? 'bg-[#F9F1F3] border-[#EAD9DE]'
            : 'bg-[#FFFCF9] border-[#F0DDE1] hover:border-[#DFC7CE]';

          const primarySub = entry.substrates[0] ?? rxn?.from ?? '';
          const primaryProd = entry.products[0] ?? rxn?.to ?? '';
          const arrowSymbol = rxn?.reversible ? '⇄' : '→';

          return (
            <div
              key={entry.reactionId}
              id={`enz-card-${entry.reactionId}`}
              data-testid="enzyme-control-card"
              data-reaction-id={entry.reactionId}
              data-pathway-id={entry.pathwayId}
              data-regulatory-role={entry.regulatoryRole}
              data-regulation-status={regStatus}
              className={`rounded-[16px] border-[1.5px] p-3 transition-all shadow-[0_4px_12px_-6px_rgba(208,152,168,0.22)] ${cardClass}`}
            >
              {/* Butter-Yellow Rate-Limiting Ribbon */}
              {isRegulatory && entry.regulatoryBadgeTitle && (
                <div className="mb-2 rounded-[10px] bg-[#F7E3A5]/60 border border-[#EAD080] px-2.5 py-1 text-[#7D5B12] text-left">
                  <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-tight leading-tight">
                    <Award className="w-3 h-3 shrink-0 text-[#A87D1C]" aria-hidden="true" />
                    <span>{entry.regulatoryBadgeTitle}</span>
                  </div>
                  {entry.regulatoryContextNote && (
                    <div className="text-[10.5px] text-[#856117] leading-tight mt-0.5 pl-[18px]">
                      {entry.regulatoryContextNote}
                    </div>
                  )}
                </div>
              )}

              {/* Concerned Scientist KO Card */}
              {isKO && (
                <div className="mb-2 rounded-[12px] bg-[#FFFCF9] border border-[#EBB0BF] px-2.5 py-1.5 flex items-center gap-2 text-[#8E2F44]">
                  <PookieCharacter id="scientist_concerned" size={28} />
                  <div className="min-w-0 leading-tight">
                    <div className="text-[11px] font-bold">
                      Reaction Knocked Out (0% Flux)
                    </div>
                    <div className="text-[10px] text-[#927D83]">
                      Downstream flux via {entry.code} is paused.
                    </div>
                  </div>
                </div>
              )}

              {/* Row 1: Enzyme Title + Pill Status + Cute Pill Switch Toggle */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onInspectEnzyme(entry.reactionId)}
                      className="text-left text-[13.5px] font-bold text-[#594A50] hover:text-[#2C648C] leading-snug cursor-pointer transition-colors"
                      title={`Open detailed enzyme information panel for ${entry.name}`}
                    >
                      {entry.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectEnzyme(entry.reactionId)}
                      aria-label={`View enzyme details for ${entry.name}`}
                      title="Enzyme Info Panel"
                      className="p-0.5 rounded-full text-[#927D83] hover:text-[#2C648C] hover:bg-[#BFDFF2]/45 shrink-0 cursor-pointer transition-colors"
                    >
                      <Info className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center flex-wrap gap-1.5 mt-1 text-[10.5px]">
                    <span className="font-mono font-bold text-[#594A50] bg-[#FFF2F4] border border-[#F0DDE1] px-1.5 py-0.5 rounded-full whitespace-nowrap">
                      {entry.code}
                    </span>
                    <span className="font-mono text-[#927D83] whitespace-nowrap">
                      EC {rxn?.ec || entry.ec}
                    </span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${statusBadgeClass}`}
                    >
                      {statusLabel}
                    </span>
                  </div>
                </div>

                {/* Plush Pill Knockout Toggle Switch */}
                <button
                  type="button"
                  onClick={() => onToggleReactionKO(entry.reactionId)}
                  aria-pressed={isKO}
                  aria-label={
                    isKO
                      ? `Restore ${entry.name} (${entry.code})`
                      : `Knockout ${entry.name} (${entry.code})`
                  }
                  title={isKO ? 'Restore Enzyme' : 'Knockout Enzyme (0%)'}
                  className="flex flex-col items-center gap-0.5 shrink-0 cursor-pointer group"
                >
                  <span
                    className={`pookie-switch ${
                      isKO
                        ? 'bg-[#D97A90] border-[#C25C74]'
                        : 'bg-[#C5E5D1] border-[#96CEAB]'
                    }`}
                  >
                    <span
                      className={`pookie-switch-thumb ${
                        isKO ? 'translate-x-0' : 'translate-x-[19px]'
                      }`}
                    />
                  </span>
                  <span
                    className={`text-[9.5px] font-bold tracking-wide ${
                      isKO ? 'text-[#96364D]' : 'text-[#276B47]'
                    }`}
                  >
                    {isKO ? 'KO' : 'ON'}
                  </span>
                </button>
              </div>

              {/* Row 2: Catalysed Reaction Chip */}
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#594A50] bg-[#FFF8F0] border border-[#F0DDE1] rounded-full px-3 py-1 mb-2">
                <span className="truncate font-semibold">
                  {primarySub} {arrowSymbol} {primaryProd}
                </span>
                <span className="font-mono font-bold text-[#594A50] tabular-nums whitespace-nowrap shrink-0">
                  {(live?.rate ?? 0).toFixed(2)} mmol/h
                </span>
              </div>

              {/* Row 3: Candy Activity Slider + Pill Value Readout */}
              <div className="flex items-center gap-2">
                <label htmlFor={`slider-${entry.reactionId}`} className="sr-only">
                  {entry.name} activity percentage
                </label>
                <input
                  type="range"
                  id={`slider-${entry.reactionId}`}
                  min={0}
                  max={300}
                  step={5}
                  value={effectiveExpr}
                  onChange={(e) =>
                    onUpdateReactionExpr(entry.reactionId, parseFloat(e.target.value))
                  }
                  className={`w-full scientific-slider ${
                    isIncreased ? 'slider-teal' : isReduced ? 'slider-peach' : 'slider-lavender'
                  } ${isKO ? 'opacity-50' : ''} ${isHighlighted ? 'ring-2 ring-[#E5A0B2] rounded-full' : ''}`}
                />
                <span
                  id={`expr-val-${entry.reactionId}`}
                  className={`text-[11.5px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 tabular-nums min-w-[46px] text-center ${
                    isKO
                      ? 'bg-[#F4BFCB]/60 text-[#8A2F44] border-[#E39AAE]'
                      : isReduced
                      ? 'bg-[#F4CFB8]/60 text-[#8F4D2A] border-[#E6B89A]'
                      : isIncreased
                      ? 'bg-[#C5E5D1]/70 text-[#226641] border-[#96CEAB]'
                      : 'bg-[#D8C9F0]/55 text-[#5E4494] border-[#C8B5E7]'
                  }`}
                >
                  {effectiveExpr}%
                </span>
              </div>

              {/* Normal Reference + Restore 100% Pill */}
              <div className="flex items-center justify-between mt-1.5 text-[10.5px] text-[#927D83]">
                <span>Normal: 100%</span>
                {(isKO || effectiveExpr !== 100) && (
                  <button
                    type="button"
                    onClick={() => onUpdateReactionExpr(entry.reactionId, 100)}
                    className="font-bold text-[#2C648C] bg-[#BFDFF2]/55 hover:bg-[#BFDFF2] px-2 py-0.5 rounded-full border border-[#B0D5EC] cursor-pointer transition-colors"
                  >
                    Restore 100%
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
