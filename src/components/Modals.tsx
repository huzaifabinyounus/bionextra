import React, { useEffect } from 'react';
import {
  X,
  Download,
  FileSpreadsheet,
  Award,
  Sparkles,
} from 'lucide-react';
import {
  NETWORK_METABOLITES,
  NETWORK_REACTIONS,
  NetworkMetabolite,
  NetworkReaction,
} from '../simulation/networkData';
import {
  ExpandedNetworkState,
  EnvState,
  SimData,
} from '../simulation/kinetics';
import { EnzymeDef, MetaboliteNode } from '../simulation/pathwayData';
import { getEnzymeCatalogEntry } from '../simulation/enzymeDatabase';
import { PATHWAY_VISUALS } from '../simulation/pathwayImages';
import { PATHWAY_EXPLORER_CARDS } from '../simulation/pathwayViews';
import { MoleculeDiagram } from './MoleculeDiagram';
import { PookieCharacter } from './PookieCharacters';

export interface InspectedSelection {
  id: string;
  kind: 'substrate' | 'enzyme';
  fallbackItem?: MetaboliteNode | EnzymeDef;
}

interface NodeDetailModalProps {
  inspected: InspectedSelection | null;
  simData: SimData;
  networkState: ExpandedNetworkState;
  onUpdateReactionExpr: (reactionId: string, expr: number) => void;
  onToggleReactionKO: (reactionId: string) => void;
  onSelectInspect: (next: InspectedSelection) => void;
  onFocusEnzymeSlider: (coreEnzymeId: string) => void;
  onClose: () => void;
}

export const NodeDetailModal: React.FC<NodeDetailModalProps> = ({
  inspected,
  simData,
  networkState,
  onUpdateReactionExpr,
  onToggleReactionKO,
  onSelectInspect,
  onFocusEnzymeSlider,
  onClose,
}) => {
  useEffect(() => {
    if (!inspected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspected, onClose]);

  const isOpen = inspected !== null;

  const met: NetworkMetabolite | undefined =
    inspected?.kind === 'substrate'
      ? NETWORK_METABOLITES.find((m) => m.id === inspected.id)
      : undefined;

  const rxn: NetworkReaction | undefined =
    inspected?.kind === 'enzyme'
      ? NETWORK_REACTIONS.find((r) => r.id === inspected.id) ||
        NETWORK_REACTIONS.find((r) => r.coreEnzymeId === inspected.id)
      : undefined;

  const producingRxns = met
    ? NETWORK_REACTIONS.filter((r) => r.to === met.id || r.secondaryTo === met.id)
    : [];
  const consumingRxns = met
    ? NETWORK_REACTIONS.filter((r) => r.from === met.id || r.secondaryFrom === met.id)
    : [];

  const rxnLive = rxn ? networkState.reactions[rxn.id] : undefined;

  return (
    <div
      id="nodeDetailModal"
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-0 bg-[#594A50]/30 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 ${
        isOpen ? '' : 'hidden'
      }`}
    >
      <div className="bg-[#FFF8F0] border-[1.5px] border-[#F0DDE1] rounded-[26px] max-w-xl w-full p-6 shadow-[0_18px_48px_-12px_rgba(216,201,240,0.65)] relative max-h-[88vh] flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspection modal"
          className="pookie-pill-btn absolute top-4 right-4 p-2 rounded-full text-[#927D83] hover:text-[#594A50] bg-[#FFFCF9] hover:bg-[#FFF2F4] border border-[#F0DDE1] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3.5 mb-4 pr-10 shrink-0 border-b border-[#F0DDE1] pb-3.5">
          <div
            id="modalIcon"
            className={`w-12 h-12 rounded-[18px] border-[1.5px] flex items-center justify-center shrink-0 shadow-[0_4px_12px_-4px_rgba(216,201,240,0.5)] ${
              rxn?.type === 'heterologous'
                ? 'bg-gradient-to-br from-[#F4EEFC] to-[#D8C9F0]/65 border-[#C4B2E6]'
                : 'bg-gradient-to-br from-[#EEF6FC] to-[#BFDFF2]/65 border-[#9EC7E3]'
            }`}
          >
            <PookieCharacter id="scientist_magnifying" size={40} />
          </div>
          <div className="min-w-0">
            <h3 id="modalTitle" className="text-[20px] font-bold text-[#594A50] truncate">
              {met
                ? met.name
                : rxn
                ? rxn.name
                : inspected?.fallbackItem?.name || 'Inspection Details'}
            </h3>
            <p id="modalSubtitle" className="text-[12px] text-[#927D83] font-mono truncate">
              {met
                ? `KEGG ${met.kegg} · ${met.compartment} · ${met.pathway.toUpperCase()}${
                    met.illustrative ? ' · Illustrative Module' : ''
                  }`
                : rxn
                ? `${rxn.code} · EC ${rxn.ec} · ${
                    rxn.type === 'heterologous' ? 'Synthetic' : 'Native'
                  }${rxn.illustrative ? ' · Illustrative' : ''}`
                : 'Metabolic Inspector'}
            </p>
          </div>
        </div>

        <div id="modalBody" className="space-y-4 text-[14px] text-[#594A50] overflow-y-auto pr-1 flex-1">
          {met && (
            <>
              <MoleculeDiagram motif={met.motif} formula={met.formula} />

              <div className="grid grid-cols-2 gap-3 bg-[#FFFCF9] border border-[#F0DDE1] p-3.5 rounded-[18px] font-mono text-[13px]">
                <div className="bg-[#EEF6FC]/70 border border-[#BFDFF2] rounded-[12px] px-3 py-2">
                  <span className="block text-[11px] text-[#927D83] mb-0.5">
                    Concentration
                  </span>
                  <span className="text-[#285678] font-bold tabular-nums">
                    {(
                      networkState.concentrations[met.id] ??
                      simData.substrates[met.id] ??
                      0
                    ).toFixed(3)}{' '}
                    mM
                  </span>
                </div>
                <div className="bg-[#F4EEFC]/70 border border-[#D8C9F0] rounded-[12px] px-3 py-2">
                  <span className="block text-[11px] text-[#927D83] mb-0.5">
                    Compartment
                  </span>
                  <span className="text-[#5E4296] font-bold capitalize">{met.compartment}</span>
                </div>
                <div className="bg-[#FFF2E8]/75 border border-[#F4CFB8] rounded-[12px] px-3 py-2">
                  <span className="block text-[11px] text-[#927D83] mb-0.5">
                    Category
                  </span>
                  <span className="text-[#8A5024] font-bold capitalize">{met.type}</span>
                </div>
                <div className="bg-[#EEF9F2]/80 border border-[#C5E5D1] rounded-[12px] px-3 py-2">
                  <span className="block text-[11px] text-[#927D83] mb-0.5">
                    Pathway Status
                  </span>
                  <span
                    className={
                      networkState.activeMetabolites[met.id]
                        ? 'text-[#256B49] font-bold'
                        : 'text-[#927D83] font-bold'
                    }
                  >
                    {networkState.activeMetabolites[met.id] ? 'Active Pool' : 'Inactive / Low'}
                  </span>
                </div>
              </div>

              <p className="text-[#594A50] leading-relaxed text-[14px]">{met.role}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#FFFCF9] border border-[#C5E5D1] rounded-[18px] p-3">
                  <h4 className="text-[12px] font-bold text-[#256B49] mb-2">
                    Producing Reactions ({producingRxns.length})
                  </h4>
                  {producingRxns.length === 0 ? (
                    <p className="text-xs text-[#927D83]">Extracellular carbon influx</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {producingRxns.map((r) => (
                        <li key={r.id}>
                          <button
                            type="button"
                            onClick={() => onSelectInspect({ id: r.id, kind: 'enzyme' })}
                            className="pookie-pill-btn w-full text-left text-xs px-3 py-1.5 rounded-full bg-[#EEF9F2] hover:bg-[#C5E5D1]/60 border border-[#C5E5D1] text-[#594A50] flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="font-mono font-bold text-[#256B49]">{r.code}</span>
                            <span className="font-mono text-[#927D83] tabular-nums">
                              {(networkState.reactions[r.id]?.rate ?? 0).toFixed(2)} mmol/h
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-[#FFFCF9] border border-[#BFDFF2] rounded-[18px] p-3">
                  <h4 className="text-[12px] font-bold text-[#285678] mb-2">
                    Consuming Reactions ({consumingRxns.length})
                  </h4>
                  {consumingRxns.length === 0 ? (
                    <p className="text-xs text-[#927D83]">Secreted terminal sink</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {consumingRxns.map((r) => (
                        <li key={r.id}>
                          <button
                            type="button"
                            onClick={() => onSelectInspect({ id: r.id, kind: 'enzyme' })}
                            className="pookie-pill-btn w-full text-left text-xs px-3 py-1.5 rounded-full bg-[#EEF6FC] hover:bg-[#BFDFF2]/65 border border-[#BFDFF2] text-[#594A50] flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="font-mono font-bold text-[#285678]">{r.code}</span>
                            <span className="font-mono text-[#927D83] tabular-nums">
                              {(networkState.reactions[r.id]?.rate ?? 0).toFixed(2)} mmol/h
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}

          {rxn && rxnLive && (() => {
            const catalog = getEnzymeCatalogEntry(rxn.id);
            const isEffectivelyKO = rxnLive.isKO || rxnLive.expr <= 0;
            const effectiveExpr = isEffectivelyKO ? 0 : rxnLive.expr;
            const statusText = isEffectivelyKO
              ? 'Knocked Out (0%)'
              : rxnLive.regulationStatus === 'downstream-blocked'
              ? 'No Supply (Blocked)'
              : rxnLive.bottleneck
              ? 'Bottleneck'
              : rxnLive.regulationStatus === 'reduced'
              ? 'Decreased Activity'
              : rxnLive.regulationStatus === 'increased'
              ? 'Increased Activity'
              : rxnLive.active
              ? 'Normal / Active'
              : 'Inactive';
            const statusColor = isEffectivelyKO
              ? 'text-[#A13850]'
              : rxnLive.regulationStatus === 'downstream-blocked'
              ? 'text-[#927D83]'
              : rxnLive.bottleneck || rxnLive.regulationStatus === 'reduced'
              ? 'text-[#8A5618]'
              : rxnLive.active
              ? 'text-[#256B49]'
              : 'text-[#927D83]';

            return (
              <>
                {/* Key Regulatory / Rate-Limiting Classification */}
                {catalog?.regulatoryBadgeTitle ? (
                  <div className="bg-[#F7E3A5]/55 border border-[#EBD085] rounded-[16px] px-3.5 py-2.5 text-[#7A5316]">
                    <div className="text-[12px] font-bold tracking-wide inline-flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-[#B88323] shrink-0" aria-hidden="true" />
                      <span>{catalog.regulatoryBadgeTitle}</span>
                    </div>
                    {catalog.regulatoryContextNote && (
                      <p className="text-[12.5px] text-[#7A5316]/90 mt-0.5">
                        {catalog.regulatoryContextNote}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="bg-[#FFFCF9] border border-[#F0DDE1] rounded-[14px] px-3.5 py-2 text-[12px] text-[#927D83]">
                    <span className="font-bold text-[#594A50]">Regulatory Classification:</span>{' '}
                    Standard catalytic step (non-pacemaker in canonical reference conditions)
                  </div>
                )}

                {/* Reference Organism / Pathway Variant */}
                {catalog && (
                  <div className="text-[12.5px] text-[#927D83]">
                    <span className="font-bold text-[#594A50]">Reference Variant:</span>{' '}
                    {catalog.referenceOrganism}
                  </div>
                )}

                {/* Kinetic & Enzymatic Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-[#FFFCF9] border border-[#F0DDE1] p-3.5 rounded-[18px] font-mono text-[12.5px]">
                  <div className="bg-[#FFF8F0] border border-[#F0DDE1] rounded-[12px] px-2.5 py-2">
                    <span className="block text-[10.5px] text-[#927D83] mb-0.5">EC Number</span>
                    <span className="text-[#594A50] font-bold">
                      {catalog?.ec ?? rxn.ec}
                    </span>
                  </div>
                  <div className="bg-[#F4EEFC]/65 border border-[#D8C9F0] rounded-[12px] px-2.5 py-2">
                    <span className="block text-[10.5px] text-[#927D83] mb-0.5">
                      V<sub>max</sub> / K<sub>m</sub>
                    </span>
                    <span className="text-[#5E4296] font-bold tabular-nums">
                      {rxn.vmax.toFixed(1)} · {rxn.km.toFixed(2)} mM
                    </span>
                  </div>
                  <div className="bg-[#FFF8F0] border border-[#F0DDE1] rounded-[12px] px-2.5 py-2">
                    <span className="block text-[10.5px] text-[#927D83] mb-0.5">Normal Activity</span>
                    <span className="text-[#594A50] font-bold tabular-nums">100%</span>
                  </div>
                  <div className="bg-[#EEF6FC]/70 border border-[#BFDFF2] rounded-[12px] px-2.5 py-2">
                    <span className="block text-[10.5px] text-[#927D83] mb-0.5">
                      Current Rate
                    </span>
                    <span className="text-[#285678] font-bold tabular-nums">
                      {rxnLive.rate.toFixed(2)} mmol/h
                    </span>
                    <span className="block text-[10px] text-[#927D83] tabular-nums">
                      WT: {rxnLive.baselineRate.toFixed(2)} mmol/h
                    </span>
                  </div>
                  <div className="bg-[#FFF2E8]/70 border border-[#F4CFB8] rounded-[12px] px-2.5 py-2">
                    <span className="block text-[10.5px] text-[#927D83] mb-0.5">
                      Current Activity
                    </span>
                    <span className="text-[#8A5024] font-bold tabular-nums">
                      {effectiveExpr}%
                    </span>
                  </div>
                  <div className="bg-[#FFF8F0] border border-[#F0DDE1] rounded-[12px] px-2.5 py-2">
                    <span className="block text-[10.5px] text-[#927D83] mb-0.5">Status</span>
                    <span className={`font-bold ${statusColor}`}>
                      {statusText}
                    </span>
                  </div>
                </div>

                {catalog?.ecNote && (
                  <p className="text-[11.5px] text-[#927D83] -mt-2">
                    Note: {catalog.ecNote}
                  </p>
                )}

                {/* Catalysed Reaction + Substrates & Products */}
                <div className="bg-[#FFFCF9] border border-[#F0DDE1] p-3.5 rounded-[18px] space-y-2.5 text-[13px]">
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#927D83] mb-1">
                      Catalysed Reaction
                    </span>
                    <p className="font-bold text-[#594A50]">
                      {catalog?.reactionEquation ?? `${rxn.from} → ${rxn.to}`}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#F0DDE1]">
                    <div>
                      <span className="block text-[11px] font-bold text-[#927D83] mb-0.5">
                        Substrates &amp; Cofactors
                      </span>
                      <ul className="list-disc list-inside text-[12.5px] text-[#594A50] space-y-0.5">
                        {(catalog?.substrates ?? [rxn.from]).map((sub) => (
                          <li key={sub}>{sub}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="block text-[11px] font-bold text-[#285678] mb-0.5">
                        Products &amp; Byproducts
                      </span>
                      <ul className="list-disc list-inside text-[12.5px] text-[#594A50] space-y-0.5">
                        {(catalog?.products ?? [rxn.to]).map((prod) => (
                          <li key={prod}>{prod}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Biological Function & Regulatory Mechanism */}
                {catalog && (
                  <div className="space-y-2.5 text-[13px] leading-relaxed">
                    <div className="bg-[#EEF6FC]/65 border border-[#BFDFF2] rounded-[16px] p-3">
                      <h4 className="text-[11.5px] font-bold uppercase tracking-wider text-[#285678] mb-1">
                        Biological Function
                      </h4>
                      <p className="text-[#594A50]">{catalog.biologicalFunction}</p>
                    </div>

                    <div className="bg-[#FDF3E3]/80 border border-[#F0CFA0] rounded-[16px] p-3">
                      <h4 className="text-[11.5px] font-bold uppercase tracking-wider text-[#8A5618] mb-1">
                        Regulatory Mechanism
                      </h4>
                      <p className="text-[#594A50]">{catalog.regulatoryMechanism}</p>
                    </div>

                    <div className="bg-[#FCEBEF]/80 border border-[#EEB9C5] rounded-[16px] p-3">
                      <h4 className="text-[11.5px] font-bold uppercase tracking-wider text-[#A13850] mb-1">
                        Consequences of Enzyme Knockout (0%)
                      </h4>
                      <p className="text-[#594A50]">{catalog.knockoutConsequence}</p>
                    </div>

                    <div className="bg-[#FFFCF9] border border-[#F0DDE1] rounded-[16px] p-3 space-y-1.5">
                      <h4 className="text-[11.5px] font-bold uppercase tracking-wider text-[#8A5618]">
                        Consequences of Altered Activity
                      </h4>
                      <p className="text-[#594A50]">
                        <strong className="text-[#8A5024]">Decreased (1–99%):</strong>{' '}
                        {catalog.decreasedActivityConsequence}
                      </p>
                      <p className="text-[#594A50]">
                        <strong className="text-[#256B49]">Increased (&gt;100%):</strong>{' '}
                        {catalog.increasedActivityConsequence}
                      </p>
                    </div>

                    <p className="text-[11.5px] text-[#927D83]">
                      {catalog.parameterNote}
                    </p>
                  </div>
                )}

                {/* Direct Simulation Control Inside Inspector */}
                <div className="bg-gradient-to-r from-[#FFF2F4] to-[#F4EEFC] border-[1.5px] border-[#F0DDE1] p-4 rounded-[18px] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#594A50]">
                      Enzyme Regulation Control
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(isEffectivelyKO || effectiveExpr !== 100) && (
                        <button
                          type="button"
                          onClick={() => onUpdateReactionExpr(rxn.id, 100)}
                          className="pookie-pill-btn px-3 py-1 rounded-full bg-[#FFFCF9] hover:bg-[#BFDFF2]/55 text-[#285678] border border-[#9EC7E3] text-xs font-bold cursor-pointer"
                        >
                          Restore 100%
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleReactionKO(rxn.id)}
                        className={`pookie-pill-btn px-3 py-1 rounded-full text-xs font-bold cursor-pointer border ${
                          isEffectivelyKO
                            ? 'bg-[#C45C73] hover:bg-[#B24A61] text-[#FFFCF9] border-[#A13850]'
                            : 'bg-[#FFFCF9] hover:bg-[#FCEBEF] text-[#594A50] hover:text-[#A13850] border-[#F0DDE1] hover:border-[#EEB9C5]'
                        }`}
                      >
                        {isEffectivelyKO ? 'Restore Enzyme' : 'Knockout Enzyme'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label htmlFor="modal-enzyme-expr" className="text-xs font-semibold text-[#927D83]">
                      Activity
                    </label>
                    <input
                      id="modal-enzyme-expr"
                      type="range"
                      min={0}
                      max={300}
                      step={5}
                      value={effectiveExpr}
                      onChange={(e) =>
                        onUpdateReactionExpr(rxn.id, parseFloat(e.target.value))
                      }
                      className={`scientific-slider slider-lavender flex-1 ${
                        isEffectivelyKO ? 'opacity-55' : ''
                      }`}
                    />
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFFCF9] border border-[#D8C9F0] font-mono text-xs font-bold text-[#5E4296] min-w-[54px] text-center tabular-nums">
                      {effectiveExpr}%
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onFocusEnzymeSlider(rxn.id);
                      onClose();
                    }}
                    className="text-xs font-semibold text-[#285678] hover:text-[#1D405B] underline cursor-pointer"
                  >
                    Locate in Enzyme Regulation sidebar ({rxn.code})
                  </button>
                </div>
              </>
            );
          })()}
        </div>

        <div className="mt-5 pt-3 border-t border-[#F0DDE1] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="pookie-pill-btn px-5 py-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border border-[#F0DDE1] text-[#594A50] rounded-full text-[13.5px] font-bold cursor-pointer"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};

interface ReportModalProps {
  isOpen: boolean;
  envState: EnvState;
  simData: SimData;
  enzymes: EnzymeDef[];
  onClose: () => void;
  onExport: (format: 'json' | 'csv') => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  envState,
  simData,
  enzymes,
  onClose,
  onExport,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const ldhActive = !enzymes.find((e) => e.id === 'LDH')?.isKO;

  return (
    <div
      id="reportModal"
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-labelledby="report-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-0 bg-[#594A50]/30 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 ${
        isOpen ? '' : 'hidden'
      }`}
    >
      <div className="bg-[#FFF8F0] border-[1.5px] border-[#F0DDE1] rounded-[26px] max-w-2xl w-full p-6 shadow-[0_18px_48px_-12px_rgba(244,191,203,0.55)] relative max-h-[88vh] flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close analysis report"
          className="pookie-pill-btn absolute top-4 right-4 p-2 rounded-full text-[#927D83] hover:text-[#594A50] bg-[#FFFCF9] hover:bg-[#FFF2F4] border border-[#F0DDE1] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3.5 border-b border-[#F0DDE1] pb-4 mb-4 pr-10">
          <div className="w-12 h-12 rounded-[18px] bg-gradient-to-br from-[#EEF6FC] to-[#BFDFF2]/75 border-[1.5px] border-[#9EC7E3] flex items-center justify-center shrink-0">
            <PookieCharacter id="scientist_girl" size={40} />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F7E3A5]/65 border border-[#EBD085] text-[10px] font-bold text-[#7A5316] mb-0.5">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Lab Notebook Report</span>
            </div>
            <h3 id="report-modal-title" className="text-[20px] font-bold text-[#594A50]">
              Metabolic Engineering Analysis Report
            </h3>
            <p className="text-[12.5px] text-[#927D83]">
              Strain Optimization &amp; Yield Summary
            </p>
          </div>
        </div>

        <div
          id="reportContent"
          className="space-y-5 text-[14px] text-[#594A50] overflow-y-auto pr-1 flex-1"
        >
          {/* Performance Snapshot */}
          <div className="p-4 bg-[#FFFCF9] border border-[#F0DDE1] rounded-[20px]">
            <h4 className="text-[14px] font-bold text-[#594A50] mb-3">
              Strain Performance Snapshot
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-[13px]">
              <div className="bg-[#EEF9F2] border border-[#C5E5D1] rounded-[14px] px-3 py-2">
                <span className="block text-[11px] text-[#927D83]">Growth Rate</span>
                <span className="text-[#256B49] font-bold tabular-nums">
                  {simData.growthRate.toFixed(2)} h⁻¹
                </span>
              </div>
              <div className="bg-[#EEF6FC] border border-[#BFDFF2] rounded-[14px] px-3 py-2">
                <span className="block text-[11px] text-[#927D83]">Target Yield</span>
                <span className="text-[#285678] font-bold tabular-nums">
                  {simData.targetYield.toFixed(3)} g/L
                </span>
              </div>
              <div className="bg-[#FDF3E3] border border-[#F7E3A5] rounded-[14px] px-3 py-2">
                <span className="block text-[11px] text-[#927D83]">Energy Pool</span>
                <span className="text-[#8A5618] font-bold tabular-nums">
                  {simData.atpLevel.toFixed(0)}% ATP
                </span>
              </div>
              <div className="bg-[#F4EEFC] border border-[#D8C9F0] rounded-[14px] px-3 py-2">
                <span className="block text-[11px] text-[#927D83]">Redox Ratio</span>
                <span className="text-[#5E4296] font-bold tabular-nums">
                  {simData.nadhRatio.toFixed(2)}
                </span>
              </div>
              <div className="bg-[#FFF2F4] border border-[#F4BFCB] rounded-[14px] px-3 py-2">
                <span className="block text-[11px] text-[#927D83]">Glucose Feed</span>
                <span className="text-[#8F354C] font-bold tabular-nums">
                  {envState.glucoseIn.toFixed(1)} mmol/h
                </span>
              </div>
              <div className="bg-[#FFF2E8] border border-[#F4CFB8] rounded-[14px] px-3 py-2">
                <span className="block text-[11px] text-[#927D83]">Respiration</span>
                <span className="text-[#8A5024] font-bold">{envState.mode}</span>
              </div>
            </div>
          </div>

          {/* Enzyme Flux Summary Table */}
          <div>
            <h4 className="text-[15px] font-bold text-[#594A50] mb-2">
              Enzyme Expression &amp; Flux Profile
            </h4>
            <div className="overflow-x-auto border border-[#F0DDE1] rounded-[18px] bg-[#FFFCF9]">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead className="bg-[#FFF2F4] text-[#927D83] text-xs">
                  <tr>
                    <th className="py-2.5 px-3.5 border-b border-[#F0DDE1] font-bold">Enzyme</th>
                    <th className="py-2.5 px-3.5 border-b border-[#F0DDE1] font-bold">Status</th>
                    <th className="py-2.5 px-3.5 border-b border-[#F0DDE1] text-right font-bold">
                      Expression
                    </th>
                    <th className="py-2.5 px-3.5 border-b border-[#F0DDE1] text-right font-bold">
                      Flux (mmol/h)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0DDE1] bg-[#FFFCF9]">
                  {enzymes.map((e) => (
                    <tr key={e.id} className="hover:bg-[#FFF8F0]/70 transition-colors">
                      <td className="py-2 px-3.5 text-[#594A50] font-semibold">
                        {e.name}{' '}
                        <span className="text-xs font-mono text-[#927D83]">
                          ({e.code})
                        </span>
                      </td>
                      <td className="py-2 px-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                            e.isKO
                              ? 'bg-[#FCEBEF] border-[#EEB9C5] text-[#A13850]'
                              : 'bg-[#EEF9F2] border-[#C5E5D1] text-[#256B49]'
                          }`}
                        >
                          {e.isKO ? 'Knocked Out' : 'Active'}
                        </span>
                      </td>
                      <td className="py-2 px-3.5 text-right font-mono text-[#594A50] tabular-nums">
                        {e.isKO ? '0%' : `${e.expr}%`}
                      </td>
                      <td className="py-2 px-3.5 text-right font-mono font-bold text-[#285678] tabular-nums">
                        {(simData.rates[e.id] ?? 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Engineering Recommendations */}
          <div className="bg-[#FFFCF9] border border-[#F0DDE1] rounded-[18px] p-4">
            <h4 className="text-[15px] font-bold text-[#594A50] mb-2">
              Engineering Recommendations
            </h4>
            <ul className="list-disc list-inside text-[#927D83] space-y-1.5 text-[13.5px]">
              {simData.bottleneck && (
                <li className="text-[#A13850]">
                  <strong>Overcome Bottleneck:</strong> Increase expression of{' '}
                  <span className="font-mono font-bold">{simData.bottleneck}</span> to relieve downstream carbon accumulation.
                </li>
              )}
              {ldhActive && (
                <li>
                  Knock out the competing <strong className="text-[#594A50]">LDH</strong> branch to prevent lactate byproduct yield loss under high glucose feed.
                </li>
              )}
              <li>
                Maintain optimal dissolved oxygen supply to balance NADH/NAD⁺ cofactor regeneration and ATP charge.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#F0DDE1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onExport('json')}
              className="pookie-pill-btn px-4 py-1.5 bg-[#FFFCF9] hover:bg-[#EEF6FC] text-[#594A50] border border-[#F0DDE1] rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#285678]" aria-hidden="true" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => onExport('csv')}
              className="pookie-pill-btn px-4 py-1.5 bg-[#FFFCF9] hover:bg-[#EEF9F2] text-[#594A50] border border-[#F0DDE1] rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#256B49]" aria-hidden="true" />
              Export Kinetic Data
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pookie-pill-btn px-5 py-1.5 bg-[#BFDFF2] hover:bg-[#AED5EC] text-[#285678] font-bold rounded-full text-[13.5px] cursor-pointer border border-[#92C2DF]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      id="tutorialOverlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-0 bg-[#594A50]/30 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 ${
        isOpen ? '' : 'hidden'
      }`}
    >
      <div className="bg-[#FFF8F0] border-[1.5px] border-[#F0DDE1] rounded-[26px] max-w-lg w-full p-6 shadow-[0_18px_48px_-12px_rgba(247,227,165,0.6)] relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close help guide"
          className="pookie-pill-btn absolute top-4 right-4 p-2 rounded-full text-[#927D83] hover:text-[#594A50] bg-[#FFFCF9] hover:bg-[#FFF2F4] border border-[#F0DDE1] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3.5 mb-4 pr-10 border-b border-[#F0DDE1] pb-3.5">
          <div className="w-12 h-12 rounded-[18px] bg-gradient-to-br from-[#FFF9E3] to-[#F7E3A5]/80 border-[1.5px] border-[#EBD085] flex items-center justify-center shrink-0">
            <PookieCharacter id="student_reading" size={42} />
          </div>
          <div>
            <span className="inline-block px-2 py-0.5 rounded-full bg-[#F4BFCB]/45 border border-[#EEB9C5] text-[10px] font-bold text-[#8F354C] mb-0.5">
              Quick Lab Guide
            </span>
            <h3 id="tutorial-title" className="text-[20px] font-bold text-[#594A50]">
              SynBioFlux Studio Guide
            </h3>
          </div>
        </div>

        <div className="space-y-3 text-[14px] text-[#594A50] leading-relaxed max-h-[65vh] overflow-y-auto pr-1">
          <p>
            SynBioFlux models central carbon metabolism and heterologous bio-production in real time using Michaelis-Menten kinetic rate equations.
          </p>
          <div className="space-y-2">
            <div className="bg-[#EEF6FC]/70 border border-[#BFDFF2] rounded-[14px] px-3.5 py-2.5 text-[13px]">
              <strong className="text-[#285678]">Bioreactor Conditions:</strong>{' '}
              <span className="text-[#594A50]">
                Adjust Glucose Influx and Oxygen Supply to transition between Aerobic Respiration and Anaerobic Fermentation.
              </span>
            </div>
            <div className="bg-[#EEF9F2]/75 border border-[#C5E5D1] rounded-[14px] px-3.5 py-2.5 text-[13px]">
              <strong className="text-[#256B49]">Enzyme Regulation &amp; KOs:</strong>{' '}
              <span className="text-[#594A50]">
                Knock out competing branches (such as LDH or PDC+ADH) or overexpress target enzymes (such as tHMGR) up to 300%.
              </span>
            </div>
            <div className="bg-[#F4EEFC]/75 border border-[#D8C9F0] rounded-[14px] px-3.5 py-2.5 text-[13px]">
              <strong className="text-[#5E4296]">Pathway Map Inspection:</strong>{' '}
              <span className="text-[#594A50]">
                Click any pathway card to open its interactive simulation workspace, or click metabolites and reaction badges for kinetic constants (V<sub>max</sub>, K<sub>m</sub>) and flux rates.
              </span>
            </div>
            <div className="bg-[#FCEBEF]/80 border border-[#EEB9C5] rounded-[14px] px-3.5 py-2.5 text-[13px]">
              <strong className="text-[#A13850]">Bottleneck Alerts:</strong>{' '}
              <span className="text-[#594A50]">
                Rose reaction paths and alert banners highlight rate-limiting steps restricting downstream carbon yield.
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0DDE1]">
            <h4 className="text-[12.5px] font-bold text-[#594A50] mb-1.5">
              Pathway Illustration Credits (Wikimedia Commons)
            </h4>
            <ul className="space-y-1 text-[11.5px] text-[#927D83]">
              {PATHWAY_EXPLORER_CARDS.map((card) => {
                const visual = PATHWAY_VISUALS[card.id];
                return (
                  <li key={card.id}>
                    <strong className="text-[#594A50]">{card.title}:</strong>{' '}
                    {visual.sourceTitle} by {visual.author} ({visual.license})
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="pookie-pill-btn mt-6 w-full py-2.5 bg-gradient-to-r from-[#F4BFCB] via-[#F7D0DA] to-[#F4CFB8] hover:brightness-98 text-[#594A50] font-bold rounded-full text-[14px] cursor-pointer border border-[#E6B2BF] shadow-[0_6px_16px_-6px_rgba(244,191,203,0.7)]"
        >
          Return to Simulator
        </button>
      </div>
    </div>
  );
};
