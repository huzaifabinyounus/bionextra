import {
  NETWORK_METABOLITES,
  NetworkMetabolite,
  NetworkReaction,
} from './networkData';
import {
  DedicatedPathwayId,
  DedicatedPathwayLayout,
  PATHWAY_EXPLORER_CARDS,
  getDedicatedPathwayReactions,
} from './pathwayViews';

export type AnimationSpeedKey = 'slow' | 'normal' | 'fast';

export const ANIMATION_SPEEDS: Record<
  AnimationSpeedKey,
  { key: AnimationSpeedKey; label: string; seconds: number; ms: number }
> = {
  slow: { key: 'slow', label: 'Slow', seconds: 7, ms: 7000 },
  normal: { key: 'normal', label: 'Normal', seconds: 5, ms: 5000 },
  fast: { key: 'fast', label: 'Fast', seconds: 3, ms: 3000 },
};

export type AnimationPhase =
  | 'overview'
  | 'focusing'
  | 'explaining'
  | 'blocked'
  | 'transition'
  | 'completed';

export interface ReactionEnergyBalance {
  atpConsumed: number;
  atpProduced: number;
  nadhDelta: number;
  nadphDelta: number;
  fadh2Delta: number;
  co2Released: number;
  atpLabel: string | null;
  cofactorLabel: string | null;
  otherLabels: string[];
}

export interface PathwayAnimationStep {
  stepIndex: number;
  stepNumber: number;
  totalSteps: number;
  reaction: NetworkReaction;
  substrates: NetworkMetabolite[];
  products: NetworkMetabolite[];
  activeMetaboliteIds: string[];
  explanation: string;
  energy: ReactionEnergyBalance;
}

export interface PathwayCompletionSummary {
  pathwayId: DedicatedPathwayId;
  title: string;
  totalReactions: number;
  totalAtpConsumed: number;
  totalAtpProduced: number;
  netAtp: number;
  netNadh: number;
  netNadph: number;
  netFadh2: number;
  totalCo2: number;
  stoichiometryNote: string | null;
}

export interface CameraPose {
  zoom: number;
  panX: number;
  panY: number;
}

export type InfoPanelAnchor =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left';

const MET_BY_ID = new Map<string, NetworkMetabolite>(
  NETWORK_METABOLITES.map((m) => [m.id, m])
);

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function extractLeadingCount(text: string, tokenPattern: RegExp): number {
  const match = text.match(tokenPattern);
  if (!match) return 0;
  const raw = match[1];
  return raw ? parseInt(raw, 10) : 1;
}

export function parseReactionEnergy(rxn: NetworkReaction): ReactionEnergyBalance {
  const cin = rxn.cofactorIn ?? '';
  const cout = rxn.cofactorOut ?? '';

  // ATP / GTP accounting directly from reaction cofactor annotations
  let atpConsumed = 0;
  let atpProduced = 0;

  if (/\bATP\b/i.test(cin)) {
    atpConsumed = extractLeadingCount(cin, /(\d+)?\s*ATP\b/i) || 1;
  }
  if (/\b(ATP|GTP\/ATP)\b/i.test(cout)) {
    atpProduced = extractLeadingCount(cout, /\+?(\d+)?\s*(?:GTP\/)?ATP\b/i) || 1;
  }

  // NADH accounting
  let nadhDelta = 0;
  if (/\bNADH\b/i.test(cin)) {
    nadhDelta -= extractLeadingCount(cin, /(\d+)?\s*NADH\b/i) || 1;
  }
  if (/\bNADH\b/i.test(cout)) {
    nadhDelta += extractLeadingCount(cout, /\+?(\d+)?\s*NADH\b/i) || 1;
  }

  // NADPH accounting
  let nadphDelta = 0;
  if (/\bNADPH\b/i.test(cin)) {
    nadphDelta -= extractLeadingCount(cin, /(\d+)?\s*NADPH\b/i) || 1;
  }
  if (/\bNADPH\b/i.test(cout)) {
    nadphDelta += extractLeadingCount(cout, /\+?(\d+)?\s*NADPH\b/i) || 1;
  }

  // FADH2 accounting
  let fadh2Delta = 0;
  if (/\bFADH2\b/i.test(cout)) {
    fadh2Delta += extractLeadingCount(cout, /\+?(\d+)?\s*FADH2\b/i) || 1;
  }

  // CO2 released
  let co2Released = 0;
  if (/\bCO2\b/i.test(cout)) {
    co2Released += extractLeadingCount(cout, /\+?(\d+)?\s*CO2\b/i) || 1;
  }

  let atpLabel: string | null = null;
  if (atpConsumed > 0 && atpProduced === 0) {
    const suffix = /\bAMP\b/i.test(cout) ? ' (to AMP + PPi)' : '';
    atpLabel = `${atpConsumed} ATP consumed${suffix}`;
  } else if (atpProduced > 0 && atpConsumed === 0) {
    const isGtp = /GTP\/ATP/i.test(cout);
    atpLabel = `+${atpProduced} ${isGtp ? 'GTP / ATP' : 'ATP'} produced`;
  }

  const cofactorParts: string[] = [];
  if (nadhDelta > 0) {
    cofactorParts.push(`+${nadhDelta} NADH generated`);
  } else if (nadhDelta < 0) {
    cofactorParts.push(`${Math.abs(nadhDelta)} NADH consumed (NAD+ regenerated)`);
  }
  if (nadphDelta > 0) {
    cofactorParts.push(`+${nadphDelta} NADPH generated`);
  } else if (nadphDelta < 0) {
    cofactorParts.push(`${Math.abs(nadphDelta)} NADPH consumed`);
  }
  if (fadh2Delta > 0) {
    cofactorParts.push(`+${fadh2Delta} FADH2 generated`);
  }
  const cofactorLabel = cofactorParts.length > 0 ? cofactorParts.join(' · ') : null;

  const otherLabels: string[] = [];
  if (co2Released > 0) {
    otherLabels.push(`+${co2Released} CO2 released`);
  }
  if (/CoA-SH/i.test(cout)) {
    otherLabels.push('CoA-SH released');
  }
  if (/PPi/i.test(cout) && !/AMP/i.test(cout)) {
    otherLabels.push('PPi released');
  }
  if (/NH4\+/i.test(cin)) {
    otherLabels.push('NH4+ assimilated');
  }
  if (/HCO3/i.test(cin)) {
    otherLabels.push('HCO3⁻ carboxylation');
  }

  return {
    atpConsumed,
    atpProduced,
    nadhDelta,
    nadphDelta,
    fadh2Delta,
    co2Released,
    atpLabel,
    cofactorLabel,
    otherLabels,
  };
}

export function buildPathwayAnimationSteps(
  pathwayId: DedicatedPathwayId
): PathwayAnimationStep[] {
  const reactions = getDedicatedPathwayReactions(pathwayId);
  const totalSteps = reactions.length;

  return reactions.map((rxn, idx) => {
    const substrates: NetworkMetabolite[] = [];
    const primarySub = MET_BY_ID.get(rxn.from);
    if (primarySub) substrates.push(primarySub);
    if (rxn.secondaryFrom) {
      const secSub = MET_BY_ID.get(rxn.secondaryFrom);
      if (secSub) substrates.push(secSub);
    }

    const products: NetworkMetabolite[] = [];
    const primaryProd = MET_BY_ID.get(rxn.to);
    if (primaryProd) products.push(primaryProd);
    if (rxn.secondaryTo) {
      const secProd = MET_BY_ID.get(rxn.secondaryTo);
      if (secProd) products.push(secProd);
    }

    const activeMetaboliteIds = Array.from(
      new Set([
        ...substrates.map((m) => m.id),
        ...products.map((m) => m.id),
      ])
    );

    const energy = parseReactionEnergy(rxn);
    const reversibilityNote = rxn.reversible
      ? ' This step is reversible under physiological conditions.'
      : '';

    return {
      stepIndex: idx,
      stepNumber: idx + 1,
      totalSteps,
      reaction: rxn,
      substrates,
      products,
      activeMetaboliteIds,
      explanation: `${rxn.role}${reversibilityNote}`,
      energy,
    };
  });
}

export function computePathwayCompletionSummary(
  pathwayId: DedicatedPathwayId
): PathwayCompletionSummary {
  const meta =
    PATHWAY_EXPLORER_CARDS.find((c) => c.id === pathwayId) ??
    PATHWAY_EXPLORER_CARDS[0];
  const steps = buildPathwayAnimationSteps(pathwayId);

  let totalAtpConsumed = 0;
  let totalAtpProduced = 0;
  let netNadh = 0;
  let netNadph = 0;
  let netFadh2 = 0;
  let totalCo2 = 0;

  for (const step of steps) {
    totalAtpConsumed += step.energy.atpConsumed;
    totalAtpProduced += step.energy.atpProduced;
    netNadh += step.energy.nadhDelta;
    netNadph += step.energy.nadphDelta;
    netFadh2 += step.energy.fadh2Delta;
    totalCo2 += step.energy.co2Released;
  }

  let stoichiometryNote: string | null = null;
  if (pathwayId === 'glycolysis') {
    stoichiometryNote =
      'Step totals show 1× per enzyme (2 ATP consumed in upper phase, 2 ATP + 1 NADH per triose in lower phase). Per molecule of glucose (2× trioses), glycolysis nets +2 ATP and +2 NADH.';
  } else if (pathwayId === 'tca') {
    stoichiometryNote =
      'Totals represent one turn from Pyruvate through PDH and the TCA ring (+1 GTP/ATP, +4 NADH, +1 FADH2, +3 CO2).';
  } else if (pathwayId === 'terpene') {
    stoichiometryNote =
      'Each mevalonate unit to IPP/DMAPP consumes 3 ATP (MVK, PMK, MVD) and 2 NADPH (tHMGR), plus 1 ATP for cytosolic Acetyl-CoA activation.';
  }

  return {
    pathwayId,
    title: meta.title,
    totalReactions: steps.length,
    totalAtpConsumed,
    totalAtpProduced,
    netAtp: totalAtpProduced - totalAtpConsumed,
    netNadh,
    netNadph,
    netFadh2,
    totalCo2,
    stoichiometryNote,
  };
}

interface NormRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function rectOverlapArea(a: NormRect, b: NormRect): number {
  const ox = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const oy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  return ox * oy;
}

export function computeStepCameraPose(
  layout: DedicatedPathwayLayout,
  step: PathwayAnimationStep
): { camera: CameraPose; infoAnchor: InfoPanelAnchor } {
  const rxn = step.reaction;
  const involvedIds = [
    rxn.from,
    rxn.to,
    rxn.secondaryFrom,
    rxn.secondaryTo,
  ].filter((id): id is string => Boolean(id));

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const focusRectsWorld: NormRect[] = [];

  for (const id of involvedIds) {
    const box = layout.nodes[id];
    if (!box) continue;
    const x1 = box.x - box.w / 2;
    const y1 = box.y - box.h / 2 - 18; // include SUBSTRATE/PRODUCT caption above card
    const x2 = box.x + box.w / 2;
    const y2 = box.y + box.h / 2;
    minX = Math.min(minX, x1);
    minY = Math.min(minY, y1);
    maxX = Math.max(maxX, x2);
    maxY = Math.max(maxY, y2);
    focusRectsWorld.push({ x1, y1, x2, y2 });
  }

  const edge = layout.edges[rxn.id];
  if (edge) {
    const bx1 = edge.labelX - 60;
    const by1 = edge.labelY - 34; // include cofactor annotation above enzyme badge
    const bx2 = edge.labelX + 60;
    const by2 = edge.labelY + 20;
    minX = Math.min(minX, bx1);
    minY = Math.min(minY, by1);
    maxX = Math.max(maxX, bx2);
    maxY = Math.max(maxY, by2);
    focusRectsWorld.push({ x1: bx1, y1: by1, x2: bx2, y2: by2 });
  }

  if (!Number.isFinite(minX)) {
    return {
      camera: { zoom: 1, panX: 0, panY: 0 },
      infoAnchor: 'bottom-right',
    };
  }

  const rawW = maxX - minX;
  const rawH = maxY - minY;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const isVertical = rawH > rawW * 1.05;
  let zoom: number;
  let baseVx: number;
  let baseVy: number;

  if (isVertical) {
    zoom = clamp(
      Math.min((layout.width * 0.50) / rawW, (layout.height * 0.72) / rawH),
      1.25,
      2.50
    );
    baseVx = 0.34;
    baseVy = 0.50;
  } else {
    const hFrac = rawH > 230 ? 0.68 : 0.52;
    zoom = clamp(
      Math.min((layout.width * 0.54) / rawW, (layout.height * hFrac) / rawH),
      1.20,
      2.40
    );
    const inUpperHalf = cy <= layout.height * 0.54;
    baseVx = 0.34;
    baseVy =
      rawH * zoom > layout.height * 0.52
        ? 0.50
        : inUpperHalf
        ? 0.33
        : 0.67;
  }

  const maxPanX = layout.width * Math.max(0.95, zoom * 1.05);
  const minPanX = -layout.width * Math.max(0.95, zoom * 1.15);
  const maxPanY = layout.height * Math.max(0.95, zoom * 1.05);
  const minPanY = -layout.height * Math.max(0.95, zoom * 1.15);

  const candidates: Array<{
    anchor: InfoPanelAnchor;
    rect: NormRect;
    cx: number;
    cy: number;
    bias: number;
  }> = [
    {
      anchor: 'bottom-right',
      rect: { x1: 0.56, y1: 0.24, x2: 0.99, y2: 0.99 },
      cx: 0.775,
      cy: 0.62,
      bias: 0,
    },
    {
      anchor: 'bottom-left',
      rect: { x1: 0.01, y1: 0.24, x2: 0.44, y2: 0.99 },
      cx: 0.225,
      cy: 0.62,
      bias: 0.06,
    },
    {
      anchor: 'top-right',
      rect: { x1: 0.56, y1: 0.01, x2: 0.99, y2: 0.76 },
      cx: 0.775,
      cy: 0.38,
      bias: 0.03,
    },
    {
      anchor: 'top-left',
      rect: { x1: 0.01, y1: 0.01, x2: 0.45, y2: 0.76 },
      cx: 0.23,
      cy: 0.38,
      bias: 0.16,
    },
  ];

  // Try side-clear framing first; nudge gently if needed while preserving viewport margin
  const shifts: Array<[number, number]> = [
    [0, 0],
    [-0.08, 0],
    [0.08, 0],
    [0.16, 0],
    [0.26, 0],
    [-0.14, 0],
    [0, -0.08],
    [0, 0.08],
    [-0.08, -0.08],
    [0.18, -0.08],
    [0.18, 0.08],
  ];

  let bestAnchor: InfoPanelAnchor = 'bottom-right';
  let bestPanX = clamp(baseVx * layout.width - cx * zoom, minPanX, maxPanX);
  let bestPanY = clamp(baseVy * layout.height - cy * zoom, minPanY, maxPanY);
  let bestScore = Infinity;

  for (const [sx, sy] of shifts) {
    const tvx = clamp(baseVx + sx, 0.22, 0.76) * layout.width;
    const tvy = clamp(baseVy + sy, 0.24, 0.76) * layout.height;
    const candPanX = clamp(tvx - cx * zoom, minPanX, maxPanX);
    const candPanY = clamp(tvy - cy * zoom, minPanY, maxPanY);

    const vx1 = (candPanX + minX * zoom) / layout.width;
    const vx2 = (candPanX + maxX * zoom) / layout.width;
    const vy1 = (candPanY + minY * zoom) / layout.height;
    const vy2 = (candPanY + maxY * zoom) / layout.height;
    const outOfBoundsPenalty =
      (vx1 < 0.02 || vx2 > 0.98 || vy1 < 0.02 || vy2 > 0.98) ? 500 : 0;

    const projectedRects: NormRect[] = focusRectsWorld.map((r) => ({
      x1: (candPanX + r.x1 * zoom) / layout.width,
      y1: (candPanY + r.y1 * zoom) / layout.height,
      x2: (candPanX + r.x2 * zoom) / layout.width,
      y2: (candPanY + r.y2 * zoom) / layout.height,
    }));

    const projCenterX = (candPanX + cx * zoom) / layout.width;
    const projCenterY = (candPanY + cy * zoom) / layout.height;

    for (const cand of candidates) {
      let overlap = 0;
      for (const pr of projectedRects) {
        overlap += rectOverlapArea(cand.rect, pr);
      }
      const dist = Math.hypot(cand.cx - projCenterX, cand.cy - projCenterY);
      const shiftPenalty = (Math.abs(sx) + Math.abs(sy)) * 0.65;
      const score =
        outOfBoundsPenalty + overlap * 1000 + shiftPenalty + dist * 0.1 + cand.bias;
      if (score < bestScore) {
        bestScore = score;
        bestAnchor = cand.anchor;
        bestPanX = candPanX;
        bestPanY = candPanY;
      }
    }
  }

  return {
    camera: { zoom, panX: bestPanX, panY: bestPanY },
    infoAnchor: bestAnchor,
  };
}
