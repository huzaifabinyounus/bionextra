import {
  EnvState,
  ExpandedNetworkState,
  ReactionOverride,
  ReactionRegulationStatus,
  SimData,
  computeExpandedNetworkState,
  createInitialSimData,
  stepKinetics,
} from './kinetics';
import {
  NETWORK_METABOLITES,
  NETWORK_REACTIONS,
  NetworkMetabolite,
  NetworkReaction,
} from './networkData';
import { EnzymeDef, resetEnzymesToBaseline } from './pathwayData';
import { getEnzymeCatalogEntry, RegulatoryClassification } from './enzymeDatabase';

const MET_BY_ID = new Map<string, NetworkMetabolite>(
  NETWORK_METABOLITES.map((m) => [m.id, m])
);

const RXN_BY_ID = new Map<string, NetworkReaction>(
  NETWORK_REACTIONS.map((r) => [r.id, r])
);

export interface EnzymeComparisonRow {
  id: string;
  name: string;
  code: string;
  normalActivityPct: number;
  currentActivityPct: number;
  isKO: boolean;
  status: 'normal' | 'increased' | 'reduced' | 'ko';
  wtFlux: number;
  engFlux: number;
  fluxDeltaPct: number;
}

export interface KeyFluxComparisonRow {
  id: string;
  code: string;
  name: string;
  pathway: NetworkReaction['pathway'];
  wtRate: number;
  engRate: number;
  deltaPct: number;
  status: ReactionRegulationStatus;
}

export interface ProductComparisonMetric {
  label: string;
  unit: string;
  wt: number;
  eng: number;
  wtRate: number;
  engRate: number;
  deltaPct: number;
}

export interface StrainComparisonResult {
  horizonHours: number;
  hasModifications: boolean;
  enzymeComparisons: EnzymeComparisonRow[];
  keyFluxes: KeyFluxComparisonRow[];
  products: {
    ethanol: ProductComparisonMetric;
    terpene: ProductComparisonMetric;
    lactate: ProductComparisonMetric;
  };
  physiology: {
    atp: { wt: number; eng: number; delta: number };
    biomass: { wt: number; eng: number; wtGrowthRate: number; engGrowthRate: number; deltaPct: number };
    nadhRatio: { wt: number; eng: number };
  };
  wtSim: SimData;
  engSim: SimData;
  wtNetworkState: ExpandedNetworkState;
  engNetworkState: ExpandedNetworkState;
}

function pctChange(baseline: number, current: number): number {
  if (Math.abs(baseline) < 1e-6) {
    return Math.abs(current) < 1e-6 ? 0 : 100;
  }
  return Number((((current - baseline) / Math.abs(baseline)) * 100).toFixed(1));
}

export function computeStrainComparison(
  envState: EnvState,
  currentEnzymes: EnzymeDef[],
  reactionOverrides: Record<string, ReactionOverride> = {},
  elapsedSteps = 25
): StrainComparisonResult {
  const steps = Math.max(15, Math.min(60, Math.round(elapsedSteps)));
  const dt = 0.1;
  const wtEnzymes = resetEnzymesToBaseline();

  let wtSim = createInitialSimData();
  let engSim = createInitialSimData();
  let prevWtEth = wtSim.substrates.ETH;
  let prevWtMev = wtSim.substrates.MEV;
  let prevWtLac = wtSim.substrates.LAC;
  let prevEngEth = engSim.substrates.ETH;
  let prevEngMev = engSim.substrates.MEV;
  let prevEngLac = engSim.substrates.LAC;

  for (let i = 0; i < steps; i++) {
    prevWtEth = wtSim.substrates.ETH;
    prevWtMev = wtSim.substrates.MEV;
    prevWtLac = wtSim.substrates.LAC;
    prevEngEth = engSim.substrates.ETH;
    prevEngMev = engSim.substrates.MEV;
    prevEngLac = engSim.substrates.LAC;

    wtSim = stepKinetics(wtSim, envState, wtEnzymes, dt, {}).nextSim;
    engSim = stepKinetics(
      engSim,
      envState,
      currentEnzymes,
      dt,
      reactionOverrides
    ).nextSim;
  }

  const wtNetworkState = computeExpandedNetworkState(
    wtSim,
    envState,
    wtEnzymes,
    true,
    {}
  );
  const engNetworkState = computeExpandedNetworkState(
    engSim,
    envState,
    currentEnzymes,
    true,
    reactionOverrides
  );

  const enzymeComparisons: EnzymeComparisonRow[] = currentEnzymes.map((enz) => {
    const isKO = enz.isKO || enz.expr <= 0;
    const currentActivityPct = isKO ? 0 : enz.expr;
    const wtFlux = wtSim.rates[enz.id] ?? 0;
    const engFlux = engSim.rates[enz.id] ?? 0;
    const status: EnzymeComparisonRow['status'] = isKO
      ? 'ko'
      : currentActivityPct > 100
      ? 'increased'
      : currentActivityPct < 100
      ? 'reduced'
      : 'normal';
    return {
      id: enz.id,
      name: enz.name,
      code: enz.code,
      normalActivityPct: 100,
      currentActivityPct,
      isKO,
      status,
      wtFlux,
      engFlux,
      fluxDeltaPct: pctChange(wtFlux, engFlux),
    };
  });

  // Include individually overridden reactions that differ from core sliders
  for (const [rxnId, ov] of Object.entries(reactionOverrides)) {
    const rxn = RXN_BY_ID.get(rxnId);
    if (!rxn || (rxn.coreEnzymeId && rxn.coreEnzymeId === rxn.id)) continue;
    const live = engNetworkState.reactions[rxnId];
    const wtLive = wtNetworkState.reactions[rxnId];
    if (!live || !wtLive) continue;
    const isKO = live.isKO || live.expr <= 0;
    const status: EnzymeComparisonRow['status'] = isKO
      ? 'ko'
      : live.expr > live.baselineExpr
      ? 'increased'
      : live.expr < live.baselineExpr
      ? 'reduced'
      : 'normal';
    if (status === 'normal' && !ov.isKO && ov.expr === undefined) continue;
    enzymeComparisons.push({
      id: rxn.id,
      name: rxn.name,
      code: rxn.code,
      normalActivityPct: live.baselineExpr,
      currentActivityPct: isKO ? 0 : live.expr,
      isKO,
      status,
      wtFlux: wtLive.rate,
      engFlux: live.rate,
      fluxDeltaPct: pctChange(wtLive.rate, live.rate),
    });
  }

  const keyIds = new Set<string>([
    'HK1',
    'PFK1',
    'PYK',
    'PDH',
    'CS',
    'PDC_ADH',
    'LDH',
    'HMGR',
    ...Object.keys(reactionOverrides),
  ]);

  const keyFluxes: KeyFluxComparisonRow[] = Array.from(keyIds)
    .map((id) => {
      const rxn = RXN_BY_ID.get(id);
      const wtLive = wtNetworkState.reactions[id];
      const engLive = engNetworkState.reactions[id];
      if (!rxn || !wtLive || !engLive) return null;
      return {
        id: rxn.id,
        code: rxn.code,
        name: rxn.name,
        pathway: rxn.pathway,
        wtRate: wtLive.rate,
        engRate: engLive.rate,
        deltaPct: pctChange(wtLive.rate, engLive.rate),
        status: engLive.regulationStatus,
      };
    })
    .filter((row): row is KeyFluxComparisonRow => Boolean(row));

  const hasModifications = enzymeComparisons.some((e) => e.status !== 'normal');

  return {
    horizonHours: Number((steps * dt).toFixed(1)),
    hasModifications,
    enzymeComparisons,
    keyFluxes,
    products: {
      ethanol: {
        label: 'Ethanol',
        unit: 'g/L',
        wt: wtSim.substrates.ETH,
        eng: engSim.substrates.ETH,
        wtRate: (wtSim.substrates.ETH - prevWtEth) / dt,
        engRate: (engSim.substrates.ETH - prevEngEth) / dt,
        deltaPct: pctChange(wtSim.substrates.ETH, engSim.substrates.ETH),
      },
      terpene: {
        label: 'Terpene (Mev)',
        unit: 'g/L',
        wt: wtSim.substrates.MEV,
        eng: engSim.substrates.MEV,
        wtRate: (wtSim.substrates.MEV - prevWtMev) / dt,
        engRate: (engSim.substrates.MEV - prevEngMev) / dt,
        deltaPct: pctChange(wtSim.substrates.MEV, engSim.substrates.MEV),
      },
      lactate: {
        label: 'Lactate',
        unit: 'g/L',
        wt: wtSim.substrates.LAC,
        eng: engSim.substrates.LAC,
        wtRate: (wtSim.substrates.LAC - prevWtLac) / dt,
        engRate: (engSim.substrates.LAC - prevEngLac) / dt,
        deltaPct: pctChange(wtSim.substrates.LAC, engSim.substrates.LAC),
      },
    },
    physiology: {
      atp: {
        wt: wtSim.atpLevel,
        eng: engSim.atpLevel,
        delta: Number((engSim.atpLevel - wtSim.atpLevel).toFixed(1)),
      },
      biomass: {
        wt: wtSim.biomass,
        eng: engSim.biomass,
        wtGrowthRate: wtSim.growthRate,
        engGrowthRate: engSim.growthRate,
        deltaPct: pctChange(wtSim.biomass, engSim.biomass),
      },
      nadhRatio: {
        wt: wtSim.nadhRatio,
        eng: engSim.nadhRatio,
      },
    },
    wtSim,
    engSim,
    wtNetworkState,
    engNetworkState,
  };
}

export interface MetaboliteDeltaSummary {
  id: string;
  name: string;
  conc: number;
  baselineConc: number;
}

export interface ReactionImpactAnalysis {
  reaction: NetworkReaction;
  status: ReactionRegulationStatus;
  bannerTitle: string | null;
  reactionStatusLabel: 'ACTIVE' | 'REDUCED' | 'BOOSTED' | 'BLOCKED' | 'NO SUPPLY';
  enzymeActivityPct: number;
  normalActivityPct: number;
  currentRate: number;
  baselineRate: number;
  fluxDeltaPct: number;
  substrateNames: string[];
  productNames: string[];
  upstreamAccumulating: MetaboliteDeltaSummary[];
  downstreamDepleted: MetaboliteDeltaSummary[];
  inactivatedReactions: Array<{ id: string; code: string; name: string }>;
  alternativePathwayNote: string;
  atpAndProductImpact: string;
  kineticInsight: string;
  regulatoryRole: RegulatoryClassification;
  regulatoryBadgeTitle: string | null;
  regulatoryContextNote: string | null;
}

function findDownstreamNetworkNodesAndRxns(
  startRxn: NetworkReaction,
  networkState: ExpandedNetworkState
): { depletedMetIds: string[]; inactivatedRxnIds: string[] } {
  const queue: string[] = [startRxn.to];
  if (startRxn.secondaryTo) queue.push(startRxn.secondaryTo);

  const visitedMets = new Set<string>();
  const depletedMetIds: string[] = [];
  const inactivatedRxnIds: string[] = [];
  const seenRxns = new Set<string>();

  while (queue.length > 0) {
    const metId = queue.shift()!;
    if (visitedMets.has(metId)) continue;
    visitedMets.add(metId);

    if (!networkState.activeMetabolites[metId]) {
      depletedMetIds.push(metId);
    }

    for (const rxn of NETWORK_REACTIONS) {
      if (rxn.id === startRxn.id) continue;
      if (rxn.from === metId || rxn.secondaryFrom === metId) {
        const live = networkState.reactions[rxn.id];
        if (!live?.hasSupply || !live?.active) {
          if (!seenRxns.has(rxn.id)) {
            seenRxns.add(rxn.id);
            inactivatedRxnIds.push(rxn.id);
          }
          if (!visitedMets.has(rxn.to)) queue.push(rxn.to);
          if (rxn.secondaryTo && !visitedMets.has(rxn.secondaryTo)) {
            queue.push(rxn.secondaryTo);
          }
        }
      }
    }
  }

  return { depletedMetIds, inactivatedRxnIds };
}

function buildAlternativePathwayNote(
  rxn: NetworkReaction,
  networkState: ExpandedNetworkState
): string {
  const id = rxn.id;

  if (id === 'HK1') {
    return 'No alternative hexokinase isozyme or transport-phosphorylation bypass is active in this model. Glucose cannot enter glycolysis or the Pentose Phosphate Pathway, starving pyruvate, TCA respiration, fermentation, and mevalonate synthesis.';
  }
  if (id === 'PGI') {
    const pppBypass = networkState.reactions.TKT_F6P?.active;
    return pppBypass
      ? 'Partial bypass active: the Pentose Phosphate Pathway (G6PD -> 6PGDH -> RPE -> TKT/TAL) recycles G6P carbon back into F6P and G3P, sustaining reduced lower-glycolytic flux.'
      : 'Both direct PGI conversion and the Pentose Phosphate Pathway return route are inactive, isolating upper G6P from lower glycolysis.';
  }
  if (id === 'PFK1' || id === 'ALDO') {
    const tktG3p = networkState.reactions.TKT_G3P?.active;
    return tktG3p
      ? 'Partial non-oxidative PPP bypass (R5P -> G3P via TKT2) can route limited carbon into lower glycolysis, though direct upper-glycolytic throughput is lost.'
      : 'No active glycolytic bypass circumvents this upper-phase step; triose phosphate formation (DHAP/G3P) stops.';
  }
  if (id === 'PYK') {
    const frdActive = networkState.reactions.FRD_SUCC?.active;
    return frdActive
      ? 'Alternative bypass active at PEP: anaplerotic PEPC/FRD still converts accumulating PEP into secreted Succinate, whereas all Pyruvate-dependent branches (Ethanol, Lactate, PDH -> TCA, and Terpene) lose their substrate.'
      : 'No bypass supplies cytosolic Pyruvate when Pyruvate Kinase and anaplerotic sinks are blocked; Ethanol, Lactate, TCA, and Terpene branches starve.';
  }
  if (id === 'LDH') {
    return 'Alternative Pyruvate branches remain fully active: Pyruvate is redirected toward PDC+ADH (Ethanol), PDH (Mitochondrial TCA respiration), POX/ALD (Acetate), and tHMGR (Terpene synthesis), eliminating lactate byproduct loss.';
  }
  if (id === 'PDC_ADH') {
    return 'Pyruvate bypasses Ethanol synthesis via LDH (Lactate), POX/ALD (Acetate), PDH (TCA Cycle), and tHMGR (Mevalonate). Under anaerobic conditions, cells rely on LDH and GPD1 (Glycerol) for NAD+ regeneration.';
  }
  if (id === 'PDH' || rxn.pathway === 'tca') {
    return id === 'IDH'
      ? 'Isocitrate Dehydrogenase (rate-limiting TCA pacemaker) is interrupted, accumulating Citrate and Isocitrate while blocking α-Ketoglutarate, Succinyl-CoA, NADH, and GTP/ATP generation; cellular ATP relies on cytosolic glycolysis.'
      : 'Mitochondrial oxidative respiration is interrupted, so cellular ATP supply falls back to cytosolic glycolytic substrate-level phosphorylation while cytosolic fermentation and mevalonate pathways remain active.';
  }
  if (rxn.pathway === 'ppp') {
    return id === 'G6PD'
      ? 'Blocking G6PD shuts down oxidative NADPH regeneration and ribose-5-phosphate synthesis in the PPP, while primary carbon catabolism continues through Glycolysis (PGI -> PFK1 -> PYK).'
      : 'Main Glycolysis (HK -> PGI -> PFK1 -> PYK) continues independently as the primary carbon bypass, though cytosolic NADPH regeneration and ribose-5-P supply are reduced.';
  }
  if (rxn.pathway === 'terpene') {
    return 'Native central carbon pathways (Glycolysis, PPP, TCA Cycle, and Fermentation) remain unaffected and redirect excess Acetyl-CoA / Pyruvate away from heterologous terpene synthesis.';
  }
  if (rxn.id === 'ACC1' || rxn.pathway === 'fatty') {
    return 'Blocking Acetyl-CoA Carboxylase halts Malonyl-CoA and de novo lipid elongation while conserving cytosolic Acetyl-CoA and NADPH for the Mevalonate/Terpene pathway and central metabolism.';
  }
  if (rxn.illustrative) {
    return 'Illustrative biosynthetic branch: interrupting this step preserves core central carbon energy metabolism while reducing biomass/lipid sink demand.';
  }
  return 'Alternative parallel carbon routes remain available depending on branchpoint supply.';
}

export function analyzeReactionRegulationImpact(
  rxnId: string,
  networkState: ExpandedNetworkState,
  wtNetworkState: ExpandedNetworkState,
  strainComparison: StrainComparisonResult
): ReactionImpactAnalysis | null {
  const rxn = RXN_BY_ID.get(rxnId);
  const live = networkState.reactions[rxnId];
  const wtLive = wtNetworkState.reactions[rxnId];
  if (!rxn || !live) return null;

  const status = live.regulationStatus;
  const currentRate = live.rate;
  const baselineRate = wtLive?.rate ?? live.baselineRate;
  const fluxDeltaPct = pctChange(baselineRate, currentRate);

  const primarySub = MET_BY_ID.get(rxn.from);
  const secSub = rxn.secondaryFrom ? MET_BY_ID.get(rxn.secondaryFrom) : undefined;
  const primaryProd = MET_BY_ID.get(rxn.to);
  const secProd = rxn.secondaryTo ? MET_BY_ID.get(rxn.secondaryTo) : undefined;

  const substrateNames = [primarySub?.shortName ?? rxn.from];
  if (secSub) substrateNames.push(secSub.shortName);
  const productNames = [primaryProd?.shortName ?? rxn.to];
  if (secProd) productNames.push(secProd.shortName);

  const upstreamIds = [rxn.from, ...(rxn.secondaryFrom ? [rxn.secondaryFrom] : [])];
  const upstreamAccumulating: MetaboliteDeltaSummary[] = upstreamIds
    .map((id) => {
      const m = MET_BY_ID.get(id);
      const conc = networkState.concentrations[id] ?? 0;
      const baseConc = wtNetworkState.concentrations[id] ?? conc;
      return {
        id,
        name: m?.shortName ?? id,
        conc,
        baselineConc: baseConc,
      };
    })
    .filter((m) => m.conc >= m.baselineConc * 1.02 || status === 'ko' || status === 'reduced');

  const { depletedMetIds, inactivatedRxnIds } = findDownstreamNetworkNodesAndRxns(
    rxn,
    networkState
  );

  const downstreamDepleted: MetaboliteDeltaSummary[] = depletedMetIds
    .slice(0, 6)
    .map((id) => {
      const m = MET_BY_ID.get(id);
      return {
        id,
        name: m?.shortName ?? id,
        conc: networkState.concentrations[id] ?? 0,
        baselineConc: wtNetworkState.concentrations[id] ?? 0,
      };
    });

  const inactivatedReactions = inactivatedRxnIds
    .slice(0, 6)
    .map((id) => {
      const r = RXN_BY_ID.get(id);
      return {
        id,
        code: r?.code ?? id,
        name: r?.name ?? id,
      };
    });

  const { products, physiology } = strainComparison;
  const atpDeltaStr =
    physiology.atp.delta === 0
      ? 'unchanged'
      : `${physiology.atp.delta > 0 ? '+' : ''}${physiology.atp.delta.toFixed(1)}% pts`;

  const ethSummary = `Ethanol ${products.ethanol.eng.toFixed(2)} vs ${products.ethanol.wt.toFixed(2)} g/L (${products.ethanol.deltaPct >= 0 ? '+' : ''}${products.ethanol.deltaPct}%)`;
  const terpSummary = `Terpene ${products.terpene.eng.toFixed(2)} vs ${products.terpene.wt.toFixed(2)} g/L`;
  const lacSummary = `Lactate ${products.lactate.eng.toFixed(2)} vs ${products.lactate.wt.toFixed(2)} g/L`;

  const atpAndProductImpact = `ATP charge is ${physiology.atp.eng.toFixed(0)}% (${atpDeltaStr} vs Wild Type). Target production: ${ethSummary}, ${terpSummary}, ${lacSummary}. Biomass reaches ${physiology.biomass.eng.toFixed(3)} g/L (${physiology.biomass.deltaPct >= 0 ? '+' : ''}${physiology.biomass.deltaPct}%).`;

  const alternativePathwayNote = buildAlternativePathwayNote(rxn, networkState);

  let bannerTitle: string | null = null;
  let reactionStatusLabel: ReactionImpactAnalysis['reactionStatusLabel'] = 'ACTIVE';
  let kineticInsight = rxn.role;

  const subConc = networkState.concentrations[rxn.from] ?? 0;
  const saturationRatio = subConc > 0 ? subConc / (rxn.km + subConc) : 0;

  if (status === 'ko') {
    bannerTitle = 'ENZYME KNOCKOUT DETECTED';
    reactionStatusLabel = 'BLOCKED';
    const upNames = upstreamAccumulating.map((u) => `${u.name} (${u.conc.toFixed(2)} mM)`).join(', ');
    const downNames = downstreamDepleted.map((d) => d.name).join(', ');
    kineticInsight = `${rxn.name} (${rxn.code}) is knocked out at 0% activity, stopping ${substrateNames.join(' + ')} → ${productNames.join(' + ')} (${currentRate.toFixed(2)} mmol/h). ${
      upNames ? `Upstream substrate ${upNames} accumulates.` : ''
    } ${
      downNames
        ? `Downstream pools (${downNames}${depletedMetIds.length > 6 ? ', …' : ''}) become depleted.`
        : 'Immediate product pool drops to baseline floor.'
    }`;
  } else if (status === 'downstream-blocked') {
    bannerTitle = 'DOWNSTREAM REACTION BLOCKED';
    reactionStatusLabel = 'NO SUPPLY';
    kineticInsight = `Although ${rxn.name} (${rxn.code}) expression is ${live.expr}%, an upstream knockout has depleted its substrate (${substrateNames.join(', ')} at ${subConc.toFixed(2)} mM), reducing reaction flux to 0.00 mmol/h.`;
  } else if (status === 'reduced') {
    bannerTitle = 'REDUCED ENZYME ACTIVITY';
    reactionStatusLabel = 'REDUCED';
    kineticInsight = `${rxn.name} activity is lowered from ${live.baselineExpr}% to ${live.expr}%, decreasing catalytic Vmax capacity and slowing reaction flux from ${baselineRate.toFixed(2)} to ${currentRate.toFixed(2)} mmol/h (${fluxDeltaPct}%). Upstream ${substrateNames.join(', ')} builds up while downstream supply is throttled.`;
  } else if (status === 'increased') {
    bannerTitle = 'ENZYME ACTIVITY INCREASED';
    reactionStatusLabel = 'BOOSTED';
    const satPct = Math.round(saturationRatio * 100);
    const bottleneckRxn = Array.from(RXN_BY_ID.values()).find(
      (r) =>
        r.pathway === rxn.pathway &&
        r.id !== rxn.id &&
        (networkState.reactions[r.id]?.isKO || networkState.reactions[r.id]?.bottleneck)
    );
    const bottleneckNote = bottleneckRxn
      ? ` Downstream throughput remains constrained by ${bottleneckRxn.code} (${networkState.reactions[bottleneckRxn.id]?.isKO ? 'knocked out' : 'bottleneck'}).`
      : saturationRatio < 0.72
      ? ` Substrate saturation is only ${satPct}% ([S]=${subConc.toFixed(2)} mM vs Km=${rxn.km.toFixed(2)} mM), so upstream substrate supply limits linear flux scaling.`
      : ` Active site saturation (${satPct}%) sustains higher pathway throughput (${baselineRate.toFixed(2)} → ${currentRate.toFixed(2)} mmol/h, +${Math.max(0, fluxDeltaPct)}%).`;
    kineticInsight = `${rxn.name} is overexpressed at ${live.expr}% (normal ${live.baselineExpr}%), raising Vmax capacity.${bottleneckNote}`;
  }

  if (rxn.illustrative) {
    kineticInsight += ' (Illustrative module with heuristic kinetic scaling.)';
  }

  const catalog = getEnzymeCatalogEntry(rxn.id);

  return {
    reaction: rxn,
    status,
    bannerTitle,
    reactionStatusLabel,
    enzymeActivityPct: live.isKO ? 0 : live.expr,
    normalActivityPct: live.baselineExpr,
    currentRate,
    baselineRate,
    fluxDeltaPct,
    substrateNames,
    productNames,
    upstreamAccumulating,
    downstreamDepleted,
    inactivatedReactions,
    alternativePathwayNote,
    atpAndProductImpact,
    kineticInsight,
    regulatoryRole: catalog?.regulatoryRole ?? 'standard',
    regulatoryBadgeTitle: catalog?.regulatoryBadgeTitle ?? null,
    regulatoryContextNote: catalog?.regulatoryContextNote ?? null,
  };
}
