import { EnzymeDef, PresetKey, PRESETS, resetEnzymesToBaseline } from './pathwayData';
import {
  NETWORK_METABOLITES,
  NETWORK_REACTIONS,
  NetworkReaction,
} from './networkData';

export type RespirationMode = 'Aerobic' | 'Anaerobic Fermentation';

export interface EnvState {
  glucoseIn: number;
  oxygen: number;
  mode: RespirationMode;
}

export interface SubstratePools {
  GLU: number;
  G6P: number;
  PYR: number;
  LAC: number;
  ETH: number;
  MEV: number;
  ACCOA_M: number;
  CIT: number;
  [key: string]: number;
}

export interface SimData {
  substrates: SubstratePools;
  targetYield: number;
  targetYieldRate: number;
  targetProductName: 'Ethanol' | 'Terpene (Mevalonate)';
  biomass: number;
  growthRate: number;
  atpLevel: number;
  nadhRatio: number;
  rates: Record<string, number>;
  bottleneck: string | null;
  bottleneckLabel: string | null;
}

export function createInitialEnvState(): EnvState {
  return {
    glucoseIn: 10.0,
    oxygen: 8.0,
    mode: 'Aerobic',
  };
}

export function createInitialSimData(): SimData {
  return {
    substrates: {
      GLU: 10.0,
      G6P: 2.0,
      PYR: 1.5,
      LAC: 0.2,
      ETH: 0.1,
      MEV: 0.05,
      ACCOA_M: 1.0,
      CIT: 1.2,
    },
    targetYield: 0.1,
    targetYieldRate: 0.0,
    targetProductName: 'Ethanol',
    biomass: 0.1,
    growthRate: 0.32,
    atpLevel: 85.0,
    nadhRatio: 1.2,
    rates: {},
    bottleneck: null,
    bottleneckLabel: null,
  };
}

export function computeRespirationMode(oxygen: number): RespirationMode {
  return oxygen > 3.0 ? 'Aerobic' : 'Anaerobic Fermentation';
}

function getCoreEnzymeOverrideMultiplier(
  coreId: string,
  reactionOverrides: Record<string, ReactionOverride>
): { isBlocked: boolean; factor: number } {
  const cascadeMap: Record<string, string[]> = {
    HK_PFK: ['HK1', 'PGI', 'PFK1', 'ALDO'],
    PYK: ['GAPDH', 'PGK', 'PGAM', 'ENO', 'PYK'],
    LDH: ['LDH'],
    PDC_ADH: ['PDC_ADH'],
    HMGR: ['ACL_ACS', 'ACAT', 'HMGS', 'HMGR', 'MVK', 'PMK', 'MVD', 'IDI', 'TPS'],
    PDH: ['PDH'],
    CS: ['CS', 'ACO', 'IDH', 'OGDH', 'SUCLG', 'SDH', 'FH', 'MDH'],
  };

  const steps = cascadeMap[coreId];
  if (!steps || Object.keys(reactionOverrides).length === 0) {
    return { isBlocked: false, factor: 1 };
  }

  // Check if Pentose Phosphate Pathway can partially bypass a PGI knockout
  const g6pdOv = reactionOverrides.G6PD;
  const gndOv = reactionOverrides.GND;
  const rpeOv = reactionOverrides.RPE;
  const tktOv = reactionOverrides.TKT_F6P;
  const pppBypassAvailable =
    !(g6pdOv?.isKO || g6pdOv?.expr === 0) &&
    !(gndOv?.isKO || gndOv?.expr === 0) &&
    !(rpeOv?.isKO || rpeOv?.expr === 0) &&
    !(tktOv?.isKO || tktOv?.expr === 0);

  let reciprocalSum = 0;
  let overrideCount = 0;

  for (const stepId of steps) {
    const ov = reactionOverrides[stepId];
    if (!ov) continue;

    if (ov.isKO || (ov.expr !== undefined && ov.expr <= 0)) {
      if (stepId === 'PGI' && pppBypassAvailable) {
        // Non-oxidative PPP recycles carbon back to F6P/G3P at reduced efficiency (~30%)
        reciprocalSum += 1 / 0.3;
        overrideCount += 1;
        continue;
      }
      return { isBlocked: true, factor: 0 };
    }

    if (ov.expr !== undefined) {
      reciprocalSum += 1 / Math.max(0.05, ov.expr / 100);
      overrideCount += 1;
    }
  }

  if (overrideCount === 0) {
    return { isBlocked: false, factor: 1 };
  }

  // Metabolic Control Analysis harmonic conductance blend for overridden steps
  const nonOverriddenCount = steps.length - overrideCount;
  const totalSteps = steps.length;
  const harmonic =
    totalSteps / (nonOverriddenCount + reciprocalSum);
  return { isBlocked: false, factor: harmonic };
}

export function computeEnzymeRates(
  enzymes: EnzymeDef[],
  substrates: SubstratePools,
  mode: RespirationMode,
  reactionOverrides: Record<string, ReactionOverride> = {}
): Record<string, number> {
  const rates: Record<string, number> = {};

  for (const enz of enzymes) {
    if (enz.isKO || enz.expr <= 0) {
      rates[enz.id] = 0;
      continue;
    }

    const overrideEffect = getCoreEnzymeOverrideMultiplier(
      enz.id,
      reactionOverrides
    );
    if (overrideEffect.isBlocked) {
      rates[enz.id] = 0;
      continue;
    }

    const substrateConc = substrates[enz.from] ?? 0;
    const exprFactor = (enz.expr / 100.0) * overrideEffect.factor;

    // Michaelis-Menten velocity: v = (Vmax * (Expr/100) * [S]) / (Km + [S])
    let v = (enz.vmax * exprFactor * substrateConc) / (enz.km + substrateConc);

    // Oxygen regulation modulators
    if (enz.id === 'PDH' && mode === 'Anaerobic Fermentation') {
      v *= 0.15;
    }
    if (enz.id === 'PDC_ADH' && mode === 'Anaerobic Fermentation') {
      v *= 1.8;
    }

    rates[enz.id] = Math.max(0, v);
  }

  return rates;
}

export function detectBottleneck(
  rates: Record<string, number>,
  mode: RespirationMode
): { id: string | null; label: string | null } {
  const pykRate = rates.PYK || 0;
  const pdcRate = rates.PDC_ADH || 0;
  const hmgrRate = rates.HMGR || 0;
  const pdhRate = rates.PDH || 0;

  if (pykRate > 4.0 && pdcRate < 1.5 && hmgrRate < 1.0) {
    return { id: 'PDC_ADH', label: 'PDC/ADH Fermentation Route' };
  }
  if (pykRate > 5.0 && pdhRate < 1.0 && mode === 'Aerobic') {
    return { id: 'PDH', label: 'Pyruvate Dehydrogenase (Mito Import)' };
  }
  return { id: null, label: null };
}

export function stepKinetics(
  prevSim: SimData,
  env: EnvState,
  enzymes: EnzymeDef[],
  dt = 0.1,
  reactionOverrides: Record<string, ReactionOverride> = {}
): { nextSim: SimData; mode: RespirationMode } {
  const mode = computeRespirationMode(env.oxygen);
  const rates = computeEnzymeRates(
    enzymes,
    prevSim.substrates,
    mode,
    reactionOverrides
  );

  const s = prevSim.substrates;
  const hkCoreEnz = enzymes.find((e) => e.id === 'HK_PFK');
  const hkCoreBlocked = Boolean(hkCoreEnz && (hkCoreEnz.isKO || hkCoreEnz.expr <= 0));
  const hk1Ov = reactionOverrides.HK1;
  const hk1Blocked =
    hkCoreBlocked || Boolean(hk1Ov && (hk1Ov.isKO || (hk1Ov.expr !== undefined && hk1Ov.expr <= 0)));
  const hk1Scale = hk1Blocked
    ? 0
    : ((hkCoreEnz?.expr ?? 100) / 100) * ((hk1Ov?.expr ?? 100) / 100);
  const hk1Flux = hk1Blocked
    ? 0
    : Math.max(0, (12.0 * hk1Scale * s.GLU) / (0.15 + s.GLU));

  const g6pdOv = reactionOverrides.G6PD;
  const g6pdBlocked =
    hk1Blocked || Boolean(g6pdOv && (g6pdOv.isKO || (g6pdOv.expr !== undefined && g6pdOv.expr <= 0)));
  const g6pdRatio = g6pdBlocked ? 0 : (g6pdOv?.expr ?? 100) / 100;
  const nadphSupplyFactor =
    g6pdOv === undefined
      ? 1
      : g6pdBlocked
      ? 0.82
      : g6pdRatio < 1
      ? 0.82 + 0.18 * g6pdRatio
      : Math.min(1.16, 1 + 0.08 * (g6pdRatio - 1));

  const hkRate = rates.HK_PFK || 0;
  const pykRate = rates.PYK || 0;
  const ldhRate = rates.LDH || 0;
  const pdcRate = rates.PDC_ADH || 0;
  const hmgrRate = (rates.HMGR || 0) * nadphSupplyFactor;
  const pdhRate = rates.PDH || 0;
  const csRate = rates.CS || 0;

  const pppBypassOn =
    !g6pdBlocked &&
    !(reactionOverrides.TKT_G3P?.isKO || reactionOverrides.TKT_G3P?.expr === 0);
  const effectivePykRate = hk1Blocked
    ? 0
    : hkRate > 0.01
    ? pykRate
    : pppBypassOn
    ? pykRate * 0.15
    : 0;

  // Separate Citrate Synthase entry flux from downstream TCA turnover so IDH/OGDH KO accumulates CIT
  const csCoreEnz = enzymes.find((e) => e.id === 'CS');
  const csOv = reactionOverrides.CS;
  const csBlocked =
    pdhRate <= 0.01 ||
    Boolean(csCoreEnz && (csCoreEnz.isKO || csCoreEnz.expr <= 0)) ||
    Boolean(csOv && (csOv.isKO || (csOv.expr !== undefined && csOv.expr <= 0)));
  const csEntryFlux = csBlocked
    ? 0
    : csRate > 0
    ? csRate
    : Math.max(
        0,
        (12.0 * (((csCoreEnz?.expr ?? 100) / 100) * ((csOv?.expr ?? 100) / 100)) * s.ACCOA_M) /
          (0.2 + s.ACCOA_M)
      );

  // When glycolysis is blocked at HK1 (hk1Flux = 0), G6P/PYR/ACCOA_M drain via basal maintenance/dilution
  const g6pDrain = hk1Flux <= 0.01 && effectivePykRate <= 0.01 ? s.G6P * 0.06 : 0;
  const g6pdOverflowPull = g6pdOv === undefined ? 0 : (g6pdRatio - 1) * 0.025 * Math.min(4, s.G6P);
  const pyrMaintenanceDrain = effectivePykRate <= 0.01 ? s.PYR * 0.05 : 0;
  const accoaDrain = pdhRate <= 0.01 ? s.ACCOA_M * 0.05 : 0;
  const upperGlycoPull = hkRate > 0 ? hkRate : effectivePykRate * 0.35;

  const nextSubstrates: SubstratePools = {
    GLU: Math.min(30, Math.max(0.1, s.GLU + env.glucoseIn * 0.1 - hk1Flux * 0.08)),
    G6P: Math.min(
      18,
      Math.max(
        0.05,
        s.G6P +
          hk1Flux * 0.08 -
          upperGlycoPull * 0.04 -
          effectivePykRate * 0.04 -
          g6pDrain -
          g6pdOverflowPull
      )
    ),
    PYR: Math.min(
      15,
      Math.max(
        0.05,
        s.PYR +
          effectivePykRate * 0.08 -
          (ldhRate + pdcRate + hmgrRate + pdhRate) * 0.05 -
          pyrMaintenanceDrain
      )
    ),
    LAC: s.LAC + ldhRate * 0.04,
    ETH: s.ETH + pdcRate * 0.05,
    MEV: s.MEV + hmgrRate * 0.06,
    ACCOA_M: Math.min(
      12,
      Math.max(0.05, s.ACCOA_M + pdhRate * 0.05 - csEntryFlux * 0.05 - accoaDrain)
    ),
    CIT: Math.min(
      12,
      Math.max(
        0.05,
        s.CIT +
          csEntryFlux * 0.03 -
          csRate * 0.02 -
          (csEntryFlux <= 0.01 ? s.CIT * 0.04 : 0)
      )
    ),
  };

  const ethYield = nextSubstrates.ETH;
  const mevYield = nextSubstrates.MEV;
  const isTerpenePrimary = mevYield > ethYield;
  const targetYield = isTerpenePrimary ? mevYield : ethYield;
  const targetYieldRate = (targetYield - prevSim.targetYield) / Math.max(0.05, dt);

  const bottleneckInfo = detectBottleneck(rates, mode);

  const respFactor = mode === 'Aerobic' ? 1.2 : 0.4;
  // Substrate-level glycolytic ATP contribution + mitochondrial oxidative ATP generation
  const glycoAtp = effectivePykRate * 1.65 - hk1Flux * 0.85;
  const respAtp = csRate * 3.0 * respFactor;
  const atpLevel = Math.min(
    100,
    Math.max(20, 42 + respAtp + glycoAtp)
  );
  const growthRate = Number(
    (
      0.06 +
      (atpLevel / 100) * 0.34 +
      Math.min(0.08, (effectivePykRate + csRate) * 0.004)
    ).toFixed(2)
  );

  // Dynamic NADH / NAD+ redox ratio derived from glycolytic NADH generation vs fermentation/respiration re-oxidation
  const nadhGeneration = (hk1Flux + effectivePykRate) * 0.06;
  const nadhConsumption =
    (ldhRate + pdcRate) * 0.045 + (mode === 'Aerobic' ? csRate * 0.04 : 0);
  const nadhRatio = Number(
    Math.min(3.5, Math.max(0.35, 1.15 + nadhGeneration - nadhConsumption)).toFixed(2)
  );

  return {
    mode,
    nextSim: {
      substrates: nextSubstrates,
      targetYield,
      targetYieldRate: Math.max(0, targetYieldRate),
      targetProductName: isTerpenePrimary ? 'Terpene (Mevalonate)' : 'Ethanol',
      biomass: prevSim.biomass + growthRate * 0.01,
      growthRate,
      atpLevel,
      nadhRatio,
      rates,
      bottleneck: bottleneckInfo.id,
      bottleneckLabel: bottleneckInfo.label,
    },
  };
}

export function applyPreset(presetKey: PresetKey): {
  env: EnvState;
  enzymes: EnzymeDef[];
} {
  const preset = PRESETS[presetKey];
  const enzymes = resetEnzymesToBaseline().map((enz) => {
    const override = preset.enzymeOverrides[enz.id];
    if (!override) return enz;
    return {
      ...enz,
      expr: override.expr !== undefined ? override.expr : enz.expr,
      isKO: override.isKO !== undefined ? override.isKO : enz.isKO,
    };
  });

  return {
    env: {
      glucoseIn: preset.glucoseIn,
      oxygen: preset.oxygen,
      mode: computeRespirationMode(preset.oxygen),
    },
    enzymes,
  };
}

export function serializeConfigJson(
  envState: EnvState,
  enzymes: EnzymeDef[],
  simData: SimData
): string {
  const exportObj = {
    timestamp: new Date().toISOString(),
    bioreactor: envState,
    enzymes: enzymes.map((e) => ({
      id: e.id,
      name: e.name,
      code: e.code,
      expr: e.isKO ? 0 : e.expr,
      isKO: e.isKO || e.expr <= 0,
      rate: Number((simData.rates[e.id] || 0).toFixed(3)),
    })),
    results: {
      yield: Number(simData.targetYield.toFixed(4)),
      targetProduct: simData.targetProductName,
      growthRate: simData.growthRate,
      atpLevel: Number(simData.atpLevel.toFixed(1)),
      nadhRatio: simData.nadhRatio,
    },
  };

  return JSON.stringify(exportObj, null, 2);
}

export interface PathwayActivityState {
  activeEnzymes: Record<string, boolean>;
  litEnzymes: Record<string, boolean>;
  activeNodes: Record<string, boolean>;
  cytoplasmLit: boolean;
  mitochondriaLit: boolean;
}

export function computePathwayActivity(
  simData: SimData,
  enzymes: EnzymeDef[],
  isRunning: boolean
): PathwayActivityState {
  const rawActive: Record<string, boolean> = {};

  for (const enz of enzymes) {
    const rate = simData.rates[enz.id] ?? 0;
    rawActive[enz.id] = !enz.isKO && enz.expr > 0 && rate > 0.15;
  }

  const gluPresent = (simData.substrates.GLU ?? 0) > 0.05;
  const hkActive = gluPresent && Boolean(rawActive.HK_PFK);
  const pykActive = hkActive && Boolean(rawActive.PYK);
  const ldhActive = pykActive && Boolean(rawActive.LDH);
  const pdcActive = pykActive && Boolean(rawActive.PDC_ADH);
  const hmgrActive = pykActive && Boolean(rawActive.HMGR);
  const pdhActive = pykActive && Boolean(rawActive.PDH);
  const csActive = pdhActive && Boolean(rawActive.CS);

  const activeEnzymes: Record<string, boolean> = {
    HK_PFK: hkActive,
    PYK: pykActive,
    LDH: ldhActive,
    PDC_ADH: pdcActive,
    HMGR: hmgrActive,
    PDH: pdhActive,
    CS: csActive,
  };

  const litEnzymes: Record<string, boolean> = {};
  for (const key of Object.keys(activeEnzymes)) {
    litEnzymes[key] = isRunning && activeEnzymes[key];
  }

  const activeNodes: Record<string, boolean> = {
    GLU: gluPresent,
    G6P: hkActive,
    PYR: pykActive,
    LAC: ldhActive,
    ETH: pdcActive,
    MEV: hmgrActive,
    ACCOA_M: pdhActive,
    CIT: csActive,
  };

  const cytoplasmLit =
    isRunning &&
    (hkActive || pykActive || ldhActive || pdcActive || hmgrActive);

  const mitochondriaLit = isRunning && (pdhActive || csActive);

  return {
    activeEnzymes,
    litEnzymes,
    activeNodes,
    cytoplasmLit,
    mitochondriaLit,
  };
}

export interface ReactionOverride {
  expr?: number;
  isKO?: boolean;
}

export type ReactionRegulationStatus =
  | 'normal'
  | 'increased'
  | 'reduced'
  | 'ko'
  | 'downstream-blocked';

export interface ExpandedReactionState {
  id: string;
  expr: number;
  baselineExpr: number;
  isKO: boolean;
  rate: number;
  baselineRate: number;
  active: boolean;
  lit: boolean;
  bottleneck: boolean;
  hasSupply: boolean;
  regulationStatus: ReactionRegulationStatus;
}

export interface ExpandedNetworkState {
  concentrations: Record<string, number>;
  reactions: Record<string, ExpandedReactionState>;
  activeMetabolites: Record<string, boolean>;
  cytoplasmLit: boolean;
  mitochondriaLit: boolean;
  extracellularLit: boolean;
}

function resolveReactionParams(
  rxn: NetworkReaction,
  coreMap: Record<string, EnzymeDef>,
  overrides: Record<string, ReactionOverride>
): { expr: number; baselineExpr: number; isKO: boolean } {
  const ov = overrides[rxn.id];
  const core = rxn.coreEnzymeId ? coreMap[rxn.coreEnzymeId] : undefined;
  const baselineExpr = 100;
  const expr =
    ov?.expr !== undefined ? ov.expr : core ? core.expr : rxn.defaultExpr;
  const isKO =
    (ov?.isKO !== undefined ? ov.isKO : core ? core.isKO : false) ||
    expr <= 0;
  return {
    expr: isKO ? 0 : expr,
    baselineExpr,
    isKO,
  };
}

function mmRate(
  vmax: number,
  km: number,
  expr: number,
  isKO: boolean,
  s: number
): number {
  if (isKO || expr <= 0 || s <= 0.01) return 0;
  return Math.max(0, (vmax * (expr / 100) * s) / (km + s));
}

function isActiveParam(p: { expr: number; isKO: boolean }): boolean {
  return !p.isKO && p.expr > 0;
}

function upstreamAccumulationFactor(
  downstreamParam: { expr: number; isKO: boolean; baselineExpr: number },
  upstreamActive: boolean
): number {
  if (!upstreamActive) return 1;
  if (downstreamParam.isKO || downstreamParam.expr <= 0) return 1.85;
  const ratio = downstreamParam.expr / Math.max(1, downstreamParam.baselineExpr);
  if (ratio < 1) {
    return 1 + 0.65 * (1 - ratio);
  }
  if (ratio > 1) {
    return Math.max(0.72, 1 - 0.14 * Math.min(2, ratio - 1));
  }
  return 1;
}

function stepEfficiencyFactor(
  param: { expr: number; isKO: boolean; baselineExpr: number }
): number {
  if (param.isKO || param.expr <= 0) return 0;
  const ratio = param.expr / Math.max(1, param.baselineExpr);
  // Bounded saturation scaling for intermediate metabolite pools
  return Math.min(1.35, 0.25 + 0.75 * Math.pow(ratio, 0.65));
}

export function computeExpandedNetworkState(
  simData: SimData,
  env: EnvState,
  coreEnzymes: EnzymeDef[],
  isRunning: boolean,
  overrides: Record<string, ReactionOverride> = {}
): ExpandedNetworkState {
  const coreMap: Record<string, EnzymeDef> = {};
  for (const enz of coreEnzymes) {
    coreMap[enz.id] = enz;
  }

  const params: Record<
    string,
    { expr: number; baselineExpr: number; isKO: boolean }
  > = {};
  for (const rxn of NETWORK_REACTIONS) {
    params[rxn.id] = resolveReactionParams(rxn, coreMap, overrides);
  }

  const s = simData.substrates;
  const anaerobicBoost = env.mode === 'Anaerobic Fermentation' ? 1.55 : 0.75;
  const aerobicFactor = env.mode === 'Aerobic' ? 1.0 : 0.22;

  const concentrations: Record<string, number> = {
    GLU: s.GLU ?? 0,
    G6P: s.G6P ?? 0,
    PYR: s.PYR ?? 0,
    LAC: s.LAC ?? 0,
    ETH: s.ETH ?? 0,
    MEV: s.MEV ?? 0,
    ACCOA_M: s.ACCOA_M ?? 0,
    CIT: s.CIT ?? 0,
  };

  // Bypass-aware cascading glycolytic and PPP connectivity
  const hkUp = isActiveParam(params.HK1) && concentrations.GLU > 0.05;
  const pgiUp = hkUp && isActiveParam(params.PGI);

  const g6pdActive = hkUp && isActiveParam(params.G6PD);
  const gndActive = g6pdActive && isActiveParam(params.GND);
  const rpiActive = gndActive && isActiveParam(params.RPI);
  const rpeActive = gndActive && isActiveParam(params.RPE);
  const tktF6pActive = rpeActive && isActiveParam(params.TKT_F6P);
  const tktG3pActive = rpiActive && isActiveParam(params.TKT_G3P);

  // PPP recycles F6P even if PGI alone is knocked out
  const f6pSupplied = pgiUp || tktF6pActive;
  const pfkUp = f6pSupplied && isActiveParam(params.PFK1);
  const aldoUp = pfkUp && isActiveParam(params.ALDO);
  const g3pSupplied = aldoUp || tktG3pActive;

  const gapdhUp = g3pSupplied && isActiveParam(params.GAPDH);
  const pgkUp = gapdhUp && isActiveParam(params.PGK);
  const pgamUp = pgkUp && isActiveParam(params.PGAM);
  const enoUp = pgamUp && isActiveParam(params.ENO);
  const pykActive = enoUp && isActiveParam(params.PYK);

  // Reflect upstream accumulation when an enzyme is knocked out or reduced, and PPP bypass fraction
  const f6pFromPgi = pgiUp ? 1 : tktF6pActive ? 0.35 : 0;
  concentrations.F6P = f6pSupplied
    ? Number(
        (
          concentrations.G6P *
          0.48 *
          f6pFromPgi *
          stepEfficiencyFactor(pgiUp ? params.PGI : params.TKT_F6P) *
          upstreamAccumulationFactor(params.PFK1, f6pSupplied)
        ).toFixed(3)
      )
    : 0.02;

  concentrations.F16BP = pfkUp
    ? Number(
        (
          concentrations.F6P *
          0.72 *
          stepEfficiencyFactor(params.PFK1) *
          upstreamAccumulationFactor(params.ALDO, pfkUp)
        ).toFixed(3)
      )
    : 0.01;

  concentrations.DHAP = aldoUp
    ? Number(
        (
          concentrations.F16BP *
          0.52 *
          stepEfficiencyFactor(params.ALDO) *
          upstreamAccumulationFactor(params.TPI, aldoUp)
        ).toFixed(3)
      )
    : 0.01;

  const g3pBase = aldoUp
    ? concentrations.F16BP * 0.56 * stepEfficiencyFactor(params.ALDO)
    : tktG3pActive
    ? concentrations.G6P * 0.14
    : 0;
  concentrations.G3P = g3pSupplied
    ? Number(
        (g3pBase * upstreamAccumulationFactor(params.GAPDH, g3pSupplied)).toFixed(3)
      )
    : 0.01;

  concentrations.BPG13 = gapdhUp
    ? Number(
        (
          concentrations.G3P *
          0.42 *
          stepEfficiencyFactor(params.GAPDH) *
          upstreamAccumulationFactor(params.PGK, gapdhUp)
        ).toFixed(3)
      )
    : 0.01;

  concentrations.PG3 = pgkUp
    ? Number(
        (
          concentrations.G3P *
          0.85 *
          stepEfficiencyFactor(params.PGK) *
          upstreamAccumulationFactor(params.PGAM, pgkUp)
        ).toFixed(3)
      )
    : 0.02;

  concentrations.PG2 = pgamUp
    ? Number(
        (
          concentrations.PG3 *
          0.44 *
          stepEfficiencyFactor(params.PGAM) *
          upstreamAccumulationFactor(params.ENO, pgamUp)
        ).toFixed(3)
      )
    : 0.01;

  concentrations.PEP = enoUp
    ? Number(
        (
          concentrations.PG2 *
          0.78 *
          stepEfficiencyFactor(params.ENO) *
          upstreamAccumulationFactor(params.PYK, enoUp)
        ).toFixed(3)
      )
    : 0.02;

  // PPP intermediate pools with upstream accumulation
  concentrations.PG6 = g6pdActive
    ? Number(
        (
          concentrations.G6P *
          0.28 *
          stepEfficiencyFactor(params.G6PD) *
          upstreamAccumulationFactor(params.GND, g6pdActive)
        ).toFixed(3)
      )
    : 0.01;

  concentrations.RU5P = gndActive
    ? Number(
        (
          concentrations.PG6 *
          0.65 *
          stepEfficiencyFactor(params.GND)
        ).toFixed(3)
      )
    : 0.01;

  concentrations.R5P = rpiActive
    ? Number(
        (
          concentrations.RU5P *
          0.6 *
          stepEfficiencyFactor(params.RPI) *
          upstreamAccumulationFactor(params.TKT_G3P, rpiActive)
        ).toFixed(3)
      )
    : 0.01;

  concentrations.XU5P = rpeActive
    ? Number(
        (
          concentrations.RU5P *
          0.55 *
          stepEfficiencyFactor(params.RPE) *
          upstreamAccumulationFactor(params.TKT_F6P, rpeActive)
        ).toFixed(3)
      )
    : 0.01;

  // Expanded Fermentation sinks (PEP -> Succinate stays active if ENO is active even when PYK is KO)
  const ldhActive = pykActive && isActiveParam(params.LDH);
  const pdcActive = pykActive && isActiveParam(params.PDC_ADH);
  const aceActive = pykActive && isActiveParam(params.ALD_ACE);
  const succFermActive = enoUp && isActiveParam(params.FRD_SUCC);
  const glyActive = aldoUp && isActiveParam(params.GPD1);

  if (!ldhActive) {
    concentrations.LAC = 0.02;
  }
  if (!pdcActive) {
    concentrations.ETH = 0.02;
  }
  concentrations.ACE = aceActive
    ? Number(
        (
          0.18 +
          concentrations.PYR * 0.24 * (params.ALD_ACE.expr / 100)
        ).toFixed(3)
      )
    : 0.02;
  concentrations.SUCC_FERM = succFermActive
    ? Number(
        (
          0.12 +
          concentrations.PEP *
            0.32 *
            anaerobicBoost *
            (params.FRD_SUCC.expr / 100)
        ).toFixed(3)
      )
    : 0.02;
  concentrations.GLY = glyActive
    ? Number(
        (
          0.15 +
          concentrations.DHAP *
            0.45 *
            Math.max(0.7, simData.nadhRatio * 0.6) *
            (params.GPD1.expr / 100)
        ).toFixed(3)
      )
    : 0.02;

  // Expanded Terpene / Mevalonate pools
  const aclUp = pykActive && isActiveParam(params.ACL_ACS);
  const acatUp = aclUp && isActiveParam(params.ACAT);
  const hmgsUp = acatUp && isActiveParam(params.HMGS);
  const hmgrUp = hmgsUp && isActiveParam(params.HMGR);
  const mvkUp = hmgrUp && isActiveParam(params.MVK);
  const pmkUp = mvkUp && isActiveParam(params.PMK);
  const mvdUp = pmkUp && isActiveParam(params.MVD);
  const idiUp = mvdUp && isActiveParam(params.IDI);
  const tpsUp = idiUp && isActiveParam(params.TPS);

  concentrations.ACCOA_C = aclUp
    ? Number(
        (
          concentrations.PYR *
          0.36 *
          stepEfficiencyFactor(params.ACL_ACS) *
          upstreamAccumulationFactor(params.ACAT, aclUp)
        ).toFixed(3)
      )
    : 0.02;
  concentrations.ACAC_COA = acatUp
    ? Number(
        (
          concentrations.ACCOA_C *
          0.58 *
          stepEfficiencyFactor(params.ACAT) *
          upstreamAccumulationFactor(params.HMGS, acatUp)
        ).toFixed(3)
      )
    : 0.01;
  concentrations.HMGCOA = hmgsUp
    ? Number(
        (
          concentrations.ACAC_COA *
          0.72 *
          stepEfficiencyFactor(params.HMGS) *
          upstreamAccumulationFactor(params.HMGR, hmgsUp)
        ).toFixed(3)
      )
    : 0.01;
  if (!hmgrUp) {
    concentrations.MEV = 0.02;
  }
  concentrations.MEVP = mvkUp
    ? Number(
        (
          concentrations.MEV *
          0.42 *
          stepEfficiencyFactor(params.MVK) *
          upstreamAccumulationFactor(params.PMK, mvkUp)
        ).toFixed(3)
      )
    : 0.01;
  concentrations.MEVPP = pmkUp
    ? Number(
        (
          concentrations.MEVP *
          0.68 *
          stepEfficiencyFactor(params.PMK) *
          upstreamAccumulationFactor(params.MVD, pmkUp)
        ).toFixed(3)
      )
    : 0.01;
  concentrations.IPP = mvdUp
    ? Number(
        (
          concentrations.MEVPP *
          0.74 *
          stepEfficiencyFactor(params.MVD) *
          upstreamAccumulationFactor(params.IDI, mvdUp)
        ).toFixed(3)
      )
    : 0.01;
  concentrations.DMAPP = idiUp
    ? Number(
        (
          concentrations.IPP *
          0.62 *
          stepEfficiencyFactor(params.IDI) *
          upstreamAccumulationFactor(params.TPS, idiUp)
        ).toFixed(3)
      )
    : 0.01;
  concentrations.TERP = tpsUp
    ? Number(
        (concentrations.MEV * 0.68 * stepEfficiencyFactor(params.TPS)).toFixed(3)
      )
    : 0.02;

  // TCA Cycle intermediates
  const pdhUp = pykActive && isActiveParam(params.PDH);
  const csUp = pdhUp && isActiveParam(params.CS);
  const acoUp = csUp && isActiveParam(params.ACO);
  const idhUp = acoUp && isActiveParam(params.IDH);
  const ogdhUp = idhUp && isActiveParam(params.OGDH);
  const suclgUp = ogdhUp && isActiveParam(params.SUCLG);
  const sdhUp = suclgUp && isActiveParam(params.SDH);
  const fhUp = sdhUp && isActiveParam(params.FH);
  const mdhUp = fhUp && isActiveParam(params.MDH);

  concentrations.ICIT = acoUp
    ? Number(
        (
          concentrations.CIT *
          0.32 *
          stepEfficiencyFactor(params.ACO) *
          upstreamAccumulationFactor(params.IDH, acoUp)
        ).toFixed(3)
      )
    : 0.02;
  concentrations.AKG = idhUp
    ? Number(
        (
          (concentrations.ICIT * 0.85 * aerobicFactor + 0.08) *
          stepEfficiencyFactor(params.IDH) *
          upstreamAccumulationFactor(params.OGDH, idhUp)
        ).toFixed(3)
      )
    : 0.02;
  concentrations.SUCCOA = ogdhUp
    ? Number(
        (
          concentrations.AKG *
          0.48 *
          stepEfficiencyFactor(params.OGDH) *
          upstreamAccumulationFactor(params.SUCLG, ogdhUp)
        ).toFixed(3)
      )
    : 0.01;
  concentrations.SUCC = suclgUp
    ? Number(
        (
          concentrations.AKG *
          0.72 *
          stepEfficiencyFactor(params.SUCLG) *
          upstreamAccumulationFactor(params.SDH, suclgUp)
        ).toFixed(3)
      )
    : 0.02;
  concentrations.FUM = sdhUp
    ? Number(
        (
          concentrations.SUCC *
          0.45 *
          stepEfficiencyFactor(params.SDH) *
          upstreamAccumulationFactor(params.FH, sdhUp)
        ).toFixed(3)
      )
    : 0.01;
  concentrations.MAL = fhUp
    ? Number(
        (
          concentrations.FUM *
          0.92 *
          stepEfficiencyFactor(params.FH) *
          upstreamAccumulationFactor(params.MDH, fhUp)
        ).toFixed(3)
      )
    : 0.02;
  concentrations.OAA = mdhUp
    ? Number((concentrations.MAL * 0.35 * stepEfficiencyFactor(params.MDH)).toFixed(3))
    : 0.01;

  // Illustrative Optional Modules
  const serActive = pgkUp && isActiveParam(params.SER_ALA_SYN);
  const gluAspActive = idhUp && isActiveParam(params.GLU_ASP_SYN);
  const accActive = aclUp && isActiveParam(params.ACC1);
  const fasActive = accActive && isActiveParam(params.FAS1);

  concentrations.AA_SER_ALA = serActive
    ? Number(
        (concentrations.PG3 * 0.55 * stepEfficiencyFactor(params.SER_ALA_SYN)).toFixed(3)
      )
    : 0.02;
  concentrations.AA_GLU_ASP = gluAspActive
    ? Number(
        (concentrations.AKG * 0.62 * stepEfficiencyFactor(params.GLU_ASP_SYN)).toFixed(3)
      )
    : 0.02;
  concentrations.MALCOA = accActive
    ? Number(
        (
          concentrations.ACCOA_C *
          0.46 *
          stepEfficiencyFactor(params.ACC1) *
          upstreamAccumulationFactor(params.FAS1, accActive)
        ).toFixed(3)
      )
    : 0.01;
  concentrations.FA_PALM = fasActive
    ? Number(
        (concentrations.MALCOA * 0.78 * stepEfficiencyFactor(params.FAS1)).toFixed(3)
      )
    : 0.02;

  // Upstream supply gates so knocked-out parents silence downstream reaction arrows cleanly
  const supplyGates: Record<string, boolean> = {
    HK1: concentrations.GLU > 0.05,
    PGI: hkUp,
    PFK1: f6pSupplied,
    ALDO: pfkUp,
    TPI: aldoUp,
    GAPDH: g3pSupplied,
    PGK: gapdhUp,
    PGAM: pgkUp,
    ENO: pgamUp,
    PYK: enoUp,
    G6PD: hkUp,
    GND: g6pdActive,
    RPI: gndActive,
    RPE: gndActive,
    TKT_F6P: rpeActive,
    TKT_G3P: rpiActive,
    LDH: pykActive,
    PDC_ADH: pykActive,
    ALD_ACE: pykActive,
    FRD_SUCC: enoUp,
    GPD1: aldoUp,
    PDH: pykActive,
    CS: pdhUp,
    ACO: csUp,
    IDH: acoUp,
    OGDH: idhUp,
    SUCLG: ogdhUp,
    SDH: suclgUp,
    FH: sdhUp,
    MDH: fhUp,
    ACL_ACS: pykActive,
    ACAT: aclUp,
    HMGS: acatUp,
    HMGR: hmgsUp,
    MVK: hmgrUp,
    PMK: mvkUp,
    MVD: pmkUp,
    IDI: mvdUp,
    TPS: idiUp,
    SER_ALA_SYN: pgkUp,
    GLU_ASP_SYN: idhUp,
    ACC1: aclUp,
    FAS1: accActive,
  };

  // Compute baseline substrate pools under 100% reference for clean flux comparisons
  const baselineRefConcs: Record<string, number> = {
    GLU: Math.max(0.5, s.GLU ?? 10),
    G6P: 2.0,
    F6P: 0.96,
    F16BP: 0.69,
    DHAP: 0.36,
    G3P: 0.39,
    BPG13: 0.16,
    PG3: 0.33,
    PG2: 0.15,
    PEP: 0.12,
    PYR: 1.5,
    PG6: 0.56,
    RU5P: 0.36,
    R5P: 0.22,
    XU5P: 0.2,
    ACCOA_M: 1.0,
    CIT: 1.2,
    ICIT: 0.38,
    AKG: 0.4,
    SUCCOA: 0.19,
    SUCC: 0.29,
    FUM: 0.13,
    MAL: 0.12,
    OAA: 0.04,
    ACCOA_C: 0.54,
    ACAC_COA: 0.31,
    HMGCOA: 0.23,
    MEV: 0.5,
    MEVP: 0.21,
    MEVPP: 0.14,
    IPP: 0.11,
    DMAPP: 0.07,
    MALCOA: 0.25,
  };

  const reactions: Record<string, ExpandedReactionState> = {};
  for (const rxn of NETWORK_REACTIONS) {
    const p = params[rxn.id];
    const hasSupply = Boolean(supplyGates[rxn.id]);
    const coreRate =
      rxn.coreEnzymeId &&
      simData.rates[rxn.coreEnzymeId] !== undefined &&
      !overrides[rxn.id]
        ? simData.rates[rxn.coreEnzymeId]
        : null;

    let rate = 0;
    if (hasSupply && !p.isKO && p.expr > 0) {
      if (coreRate !== null && rxn.id === rxn.coreEnzymeId) {
        rate = coreRate;
      } else {
        const subConc = concentrations[rxn.from] ?? 0;
        rate = mmRate(rxn.vmax, rxn.km, p.expr, p.isKO, subConc);
        if (rxn.pathway === 'tca') rate *= aerobicFactor;
        if (rxn.id === 'FRD_SUCC') rate *= anaerobicBoost;
        if (rxn.id === 'GPD1') rate *= Math.max(0.55, simData.nadhRatio * 0.75);
      }
    }

    let baselineRate = mmRate(
      rxn.vmax,
      rxn.km,
      p.baselineExpr,
      false,
      baselineRefConcs[rxn.from] ?? concentrations[rxn.from] ?? 1.0
    );
    if (rxn.pathway === 'tca') baselineRate *= aerobicFactor;
    if (rxn.id === 'PDH' && env.mode === 'Anaerobic Fermentation') baselineRate *= 0.15;
    if (rxn.id === 'PDC_ADH' && env.mode === 'Anaerobic Fermentation') baselineRate *= 1.8;
    if (rxn.id === 'FRD_SUCC') baselineRate *= anaerobicBoost;

    const active = hasSupply && !p.isKO && p.expr > 0 && rate > 0.08;
    const isBottleneck =
      !p.isKO &&
      hasSupply &&
      ((rxn.coreEnzymeId && simData.bottleneck === rxn.coreEnzymeId) ||
        (rxn.id === 'PFK1' && simData.bottleneck === 'HK_PFK'));

    let regulationStatus: ReactionRegulationStatus;
    if (p.isKO || p.expr <= 0) {
      regulationStatus = 'ko';
    } else if (!hasSupply) {
      regulationStatus = 'downstream-blocked';
    } else if (p.expr > p.baselineExpr) {
      regulationStatus = 'increased';
    } else if (p.expr < p.baselineExpr) {
      regulationStatus = 'reduced';
    } else {
      regulationStatus = 'normal';
    }

    reactions[rxn.id] = {
      id: rxn.id,
      expr: p.expr,
      baselineExpr: p.baselineExpr,
      isKO: p.isKO,
      rate,
      baselineRate,
      active,
      lit: isRunning && active,
      bottleneck: Boolean(isBottleneck),
      hasSupply,
      regulationStatus,
    };
  }

  const activeMetabolites: Record<string, boolean> = {};
  for (const met of NETWORK_METABOLITES) {
    if (met.id === 'GLU') {
      activeMetabolites[met.id] = concentrations.GLU > 0.05;
      continue;
    }
    const incoming = NETWORK_REACTIONS.filter(
      (r) => r.to === met.id || r.secondaryTo === met.id
    );
    activeMetabolites[met.id] = incoming.some((r) => reactions[r.id]?.active);
  }

  const cytoplasmLit =
    isRunning &&
    NETWORK_REACTIONS.some(
      (r) =>
        r.pathway !== 'tca' &&
        !r.optionalModule &&
        reactions[r.id]?.active
    );

  const mitochondriaLit =
    isRunning &&
    NETWORK_REACTIONS.some(
      (r) => r.pathway === 'tca' && reactions[r.id]?.active
    );

  const extracellularLit =
    isRunning &&
    (['LAC', 'ETH', 'ACE', 'SUCC_FERM', 'GLY', 'TERP'] as const).some(
      (id) => activeMetabolites[id]
    );

  return {
    concentrations,
    reactions,
    activeMetabolites,
    cytoplasmLit,
    mitochondriaLit,
    extracellularLit,
  };
}

export function serializeRatesCsv(enzymes: EnzymeDef[], simData: SimData): string {
  let csv = 'Enzyme,Code,Expression,IsKO,CurrentFlux_mmol_h\n';
  for (const e of enzymes) {
    const rate = (simData.rates[e.id] || 0).toFixed(3);
    csv += `"${e.name}","${e.code}",${e.expr},${e.isKO},${rate}\n`;
  }
  return csv;
}

