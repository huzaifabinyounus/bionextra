import { LayoutMode, NETWORK_METABOLITES, NetworkMetabolite } from './networkData';

export interface NodeBox {
  id: string;
  x: number; // center X
  y: number; // center Y
  w: number;
  h: number;
}

export interface CompartmentBox {
  id: 'cytoplasm' | 'mitochondria' | 'extracellular';
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface NetworkLayoutResult {
  mode: LayoutMode;
  width: number;
  height: number;
  compartments: CompartmentBox[];
  nodes: Record<string, NodeBox>;
  mpcGate: { x: number; y: number; w: number; h: number };
}

const NODE_W = 198;
const NODE_H = 88;

// Evenly distributed, compact 2390 x 1460 grid so metabolite cards & text scale cleanly
// Cols 0..6 (Cytoplasm): 134, 422, 710, 998, 1286, 1574, 1862 (colStep = 288 -> 90px clear gap)
// Col 7 (Extracellular): 2195 (135px clear corridor across membrane)
const ORGANIZED_POSITIONS: Record<string, { x: number; y: number }> = {
  // Row 1 (y = 105): Glucose Intake, Oxidative/Non-Oxidative PPP & DHAP Branch
  GLU: { x: 134, y: 105 },
  PG6: { x: 422, y: 105 },
  RU5P: { x: 710, y: 105 },
  R5P: { x: 998, y: 105 },
  XU5P: { x: 1286, y: 105 },
  DHAP: { x: 1862, y: 105 },

  // Row 2 (y = 315): Glycolysis Core Spine (122px clear vertical lane above for elevated badges & PPP links)
  G6P: { x: 134, y: 315 },
  F6P: { x: 422, y: 315 },
  F16BP: { x: 710, y: 315 },
  G3P: { x: 998, y: 315 },
  BPG13: { x: 1286, y: 315 },
  PG3: { x: 1574, y: 315 },
  PG2: { x: 1862, y: 315 },

  // Row 3 (y = 485): Lower Glycolysis & Optional Fatty Acid Synthesis
  FA_PALM: { x: 998, y: 485 },
  MALCOA: { x: 1286, y: 485 },
  PEP: { x: 1862, y: 485 },

  // Row 4 (y = 655): Pyruvate Hub, Upper Mevalonate Cascade & Optional Amino Acid Module
  AA_SER_ALA: { x: 134, y: 655 },
  MEV: { x: 710, y: 655 },
  HMGCOA: { x: 998, y: 655 },
  ACAC_COA: { x: 1286, y: 655 },
  ACCOA_C: { x: 1574, y: 655 },
  PYR: { x: 1862, y: 655 },

  // Row 5 (y = 835): Lower Mevalonate -> IPP -> DMAPP & Optional Amino Sink
  AA_GLU_ASP: { x: 422, y: 835 },
  MEVP: { x: 710, y: 835 },
  MEVPP: { x: 998, y: 835 },
  IPP: { x: 1286, y: 835 },
  DMAPP: { x: 1574, y: 835 },

  // Extracellular / Export Column (x = 2195, evenly spaced vertically)
  GLY: { x: 2195, y: 105 },
  SUCC_FERM: { x: 2195, y: 263 },
  LAC: { x: 2195, y: 421 },
  ETH: { x: 2195, y: 579 },
  ACE: { x: 2195, y: 737 },
  TERP: { x: 2195, y: 895 },

  // Mitochondrial Matrix & Complete TCA Ring (clearly separated below membrane band y = 925..970)
  OAA: { x: 675, y: 1055 },
  CIT: { x: 1245, y: 1055 },
  ACCOA_M: { x: 1862, y: 1055 },
  ICIT: { x: 1560, y: 1210 },
  AKG: { x: 1560, y: 1365 },
  SUCCOA: { x: 1200, y: 1390 },
  SUCC: { x: 785, y: 1390 },
  FUM: { x: 385, y: 1365 },
  MAL: { x: 385, y: 1210 },
};

export function computeNetworkLayout(mode: LayoutMode): NetworkLayoutResult {
  const scaleX = mode === 'full' ? 1.12 : mode === 'compact' ? 0.91 : 1;
  const scaleY = mode === 'full' ? 1.1 : mode === 'compact' ? 0.91 : 1;
  const nodeW = mode === 'compact' ? 178 : NODE_W;
  const nodeH = mode === 'compact' ? 80 : NODE_H;

  const width = Math.round(2390 * scaleX);
  const height = Math.round(1465 * scaleY);

  const nodes: Record<string, NodeBox> = {};
  for (const met of NETWORK_METABOLITES) {
    const base = ORGANIZED_POSITIONS[met.id];
    if (!base) continue;
    nodes[met.id] = {
      id: met.id,
      x: Math.round(base.x * scaleX),
      y: Math.round(base.y * scaleY),
      w: nodeW,
      h: nodeH,
    };
  }

  const compartments: CompartmentBox[] = [
    {
      id: 'cytoplasm',
      label: 'CYTOPLASM (CYTOSOL)',
      x: Math.round(20 * scaleX),
      y: Math.round(22 * scaleY),
      w: Math.round(1966 * scaleX),
      h: Math.round(892 * scaleY),
    },
    {
      id: 'extracellular',
      label: 'EXTRACELLULAR / EXPORT',
      x: Math.round(2016 * scaleX),
      y: Math.round(22 * scaleY),
      w: Math.round(354 * scaleX),
      h: Math.round(944 * scaleY),
    },
    {
      id: 'mitochondria',
      label: 'MITOCHONDRIAL MATRIX (TCA CYCLE)',
      x: Math.round(20 * scaleX),
      y: Math.round(976 * scaleY),
      w: Math.round(1966 * scaleX),
      h: Math.round(466 * scaleY),
    },
  ];

  const mpcGate = {
    x: Math.round(1816 * scaleX),
    y: Math.round(929 * scaleY),
    w: Math.round(92 * scaleX),
    h: Math.round(32 * scaleY),
  };

  return {
    mode,
    width,
    height,
    compartments,
    nodes,
    mpcGate,
  };
}

export function findOverlappingNodes(
  layout: NetworkLayoutResult,
  activeOptionalModules: { amino: boolean; fatty: boolean } = {
    amino: true,
    fatty: true,
  },
  minMarginPx = 10
): Array<[string, string]> {
  const visibleMets = NETWORK_METABOLITES.filter((m: NetworkMetabolite) => {
    if (m.optionalModule === 'amino' && !activeOptionalModules.amino) return false;
    if (m.optionalModule === 'fatty' && !activeOptionalModules.fatty) return false;
    return true;
  });

  const overlaps: Array<[string, string]> = [];
  for (let i = 0; i < visibleMets.length; i++) {
    for (let j = i + 1; j < visibleMets.length; j++) {
      const a = layout.nodes[visibleMets[i].id];
      const b = layout.nodes[visibleMets[j].id];
      if (!a || !b) continue;

      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);
      const minX = (a.w + b.w) / 2 + minMarginPx;
      const minY = (a.h + b.h) / 2 + minMarginPx;

      if (dx < minX && dy < minY) {
        overlaps.push([a.id, b.id]);
      }
    }
  }
  return overlaps;
}

export function computeEdgeBezierPath(
  reactionId: string,
  from: NodeBox,
  to: NodeBox,
  layout: NetworkLayoutResult
): {
  pathD: string;
  labelX: number;
  labelY: number;
  stem?: { x1: number; y1: number; x2: number; y2: number };
} {
  // 1. G6P (bottom left col 0) -> PG6 (top col 1), centered cleanly in the 4-node inter-column quad
  if (reactionId === 'G6PD') {
    const sx = from.x + 48;
    const sy = from.y - from.h / 2;
    const ex = to.x - 48;
    const ey = to.y + to.h / 2;
    const midX = Math.round((sx + ex) / 2);
    const midY = Math.round((sy + ey) / 2);
    return {
      pathD: `M ${sx} ${sy} C ${sx + 24} ${midY}, ${ex - 24} ${midY}, ${ex} ${ey}`,
      labelX: midX,
      labelY: midY,
    };
  }

  // 2. RU5P -> XU5P (curves cleanly above R5P in Row 1)
  if (reactionId === 'RPE') {
    const sx = from.x + 20;
    const sy = from.y - from.h / 2;
    const ex = to.x - 20;
    const ey = to.y - to.h / 2;
    const topY = Math.round(sy - 36);
    return {
      pathD: `M ${sx} ${sy} C ${sx + 40} ${topY}, ${ex - 40} ${topY}, ${ex} ${ey}`,
      labelX: Math.round((sx + ex) / 2),
      labelY: Math.round(topY + 4),
    };
  }

  // 3. R5P -> F6P (sweeps cleanly inside the 122px inter-row lane between Row 1 and Row 2)
  if (reactionId === 'TKT_F6P') {
    const sx = from.x - 24;
    const sy = from.y + from.h / 2;
    const ex = to.x + 18;
    const ey = to.y - from.h / 2;
    const laneY = Math.round((sy + ey) / 2 - 4);
    return {
      pathD: `M ${sx} ${sy} C ${sx - 60} ${laneY}, ${ex + 140} ${laneY}, ${ex} ${ey}`,
      labelX: Math.round((sx + ex) / 2 + 12),
      labelY: laneY,
    };
  }

  // 4. XU5P -> G3P (diagonal inside the open col 3-4 gap)
  if (reactionId === 'TKT_G3P') {
    const sx = from.x - 30;
    const sy = from.y + from.h / 2;
    const ex = to.x + 28;
    const ey = to.y - from.h / 2;
    const midY = Math.round((sy + ey) / 2);
    return {
      pathD: `M ${sx} ${sy} C ${sx - 20} ${midY}, ${ex + 20} ${midY}, ${ex} ${ey}`,
      labelX: Math.round((sx + ex) / 2 + 16),
      labelY: Math.round(midY - 2),
    };
  }

  // 5. G3P <-> DHAP (TPI routes along upper half of Row 1-2 lane, avoiding XU5P and PG3)
  if (reactionId === 'TPI') {
    const sx = from.x + from.w * 0.34;
    const sy = from.y - from.h / 2;
    const ex = to.x - to.w / 2;
    const ey = to.y + 12;
    const laneY = Math.round(sy - 92);
    return {
      pathD: `M ${sx} ${sy} C ${sx + 90} ${laneY}, ${ex - 140} ${ey}, ${ex} ${ey}`,
      labelX: Math.round((sx + ex) * 0.56),
      labelY: Math.round(laneY + 8),
    };
  }

  // 6. DHAP -> Glycerol (straight horizontal across membrane)
  if (reactionId === 'GPD1') {
    const sx = from.x + from.w / 2;
    const sy = from.y;
    const ex = to.x - to.w / 2;
    const ey = to.y;
    return {
      pathD: `M ${sx} ${sy} L ${ex} ${ey}`,
      labelX: Math.round((sx + ex) / 2),
      labelY: Math.round(sy - 26),
      stem: { x1: Math.round((sx + ex) / 2), y1: Math.round(sy - 12), x2: Math.round((sx + ex) / 2), y2: sy },
    };
  }

  // 7. PEP -> Fermentative Succinate (cleanly above PYR exports)
  if (reactionId === 'FRD_SUCC') {
    const sx = from.x + from.w / 2;
    const sy = from.y - 8;
    const ex = to.x - to.w / 2;
    const ey = to.y + 6;
    const midX = Math.round((sx + ex) / 2);
    return {
      pathD: `M ${sx} ${sy} C ${midX} ${sy}, ${midX - 20} ${ey}, ${ex} ${ey}`,
      labelX: midX,
      labelY: Math.round((sy + ey) / 2 - 2),
    };
  }

  // 8. PYR -> Lactate / Ethanol / Acetate (staggered cleanly in export corridor)
  if (reactionId === 'LDH') {
    const sx = from.x + from.w / 2;
    const sy = from.y - 20;
    const ex = to.x - to.w / 2;
    const ey = to.y;
    const midX = Math.round((sx + ex) / 2);
    return {
      pathD: `M ${sx} ${sy} C ${midX} ${sy - 24}, ${midX - 18} ${ey}, ${ex} ${ey}`,
      labelX: midX - 2,
      labelY: Math.round((sy + ey) / 2 - 14),
    };
  }

  if (reactionId === 'PDC_ADH') {
    const sx = from.x + from.w / 2;
    const sy = from.y - 2;
    const ex = to.x - to.w / 2;
    const ey = to.y;
    const midX = Math.round((sx + ex) / 2);
    return {
      pathD: `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ey}, ${ex} ${ey}`,
      labelX: midX,
      labelY: Math.round((sy + ey) / 2 - 2),
    };
  }

  if (reactionId === 'POX_ALD') {
    const sx = from.x + from.w / 2;
    const sy = from.y + 18;
    const ex = to.x - to.w / 2;
    const ey = to.y;
    const midX = Math.round((sx + ex) / 2);
    return {
      pathD: `M ${sx} ${sy} C ${midX} ${sy + 14}, ${midX - 12} ${ey}, ${ex} ${ey}`,
      labelX: midX,
      labelY: Math.round((sy + ey) / 2 + 12),
    };
  }

  // 9. DMAPP -> Terpene Products
  if (reactionId === 'TPS') {
    const sx = from.x + from.w / 2;
    const sy = from.y + 8;
    const ex = to.x - to.w / 2;
    const ey = to.y;
    const midX = Math.round((sx + ex) / 2);
    return {
      pathD: `M ${sx} ${sy} C ${midX - 50} ${sy + 4}, ${midX + 50} ${ey}, ${ex} ${ey}`,
      labelX: Math.round(sx + (ex - sx) * 0.64),
      labelY: Math.round(sy + (ey - sy) * 0.62),
    };
  }

  // 10. PYR -> MPC Gate -> ACCOA_M (Mitochondria)
  if (reactionId === 'PDH') {
    const sx = from.x;
    const sy = from.y + from.h / 2;
    const gateX = layout.mpcGate.x + layout.mpcGate.w / 2;
    const gateY = layout.mpcGate.y + layout.mpcGate.h / 2;
    const ex = to.x;
    const ey = to.y - to.h / 2;
    return {
      pathD: `M ${sx} ${sy} C ${sx} ${gateY - 50}, ${gateX} ${gateY - 30}, ${gateX} ${gateY} C ${gateX} ${ey - 25}, ${ex} ${ey - 25}, ${ex} ${ey}`,
      labelX: Math.round(gateX),
      labelY: Math.round(sy + (gateY - sy) * 0.36),
    };
  }

  // 11. ACCOA_M -> CIT (Citrate Synthase)
  if (reactionId === 'CS') {
    const sx = from.x - from.w / 2;
    const sy = from.y;
    const ex = to.x + to.w / 2;
    const ey = to.y;
    return {
      pathD: `M ${sx} ${sy} L ${ex} ${ey}`,
      labelX: Math.round((sx + ex) / 2),
      labelY: Math.round(sy - 34),
      stem: {
        x1: Math.round((sx + ex) / 2),
        y1: Math.round(sy - 20),
        x2: Math.round((sx + ex) / 2),
        y2: sy,
      },
    };
  }

  // 12. Optional ACCOA_C -> MALCOA (clean smooth elbow through empty Col 5 Row 3 cell)
  if (reactionId === 'ACC1') {
    const sx = from.x;
    const sy = from.y - from.h / 2;
    const ex = to.x + to.w / 2;
    const ey = to.y;
    return {
      pathD: `M ${sx} ${sy} C ${sx} ${ey}, ${sx - 40} ${ey}, ${ex} ${ey}`,
      labelX: Math.round(sx - 24),
      labelY: ey,
    };
  }

  // 13. Optional PYR -> AA_SER_ALA (sweeps cleanly below Row 3 / above Row 4 nodes)
  if (reactionId === 'SER_ALA_SYN') {
    const sx = from.x - 45;
    const sy = from.y - from.h / 2;
    const ex = to.x + 40;
    const ey = to.y - from.h / 2;
    const laneY = Math.round(sy - 46);
    return {
      pathD: `M ${sx} ${sy} C ${sx - 180} ${laneY}, ${ex + 180} ${laneY}, ${ex} ${ey}`,
      labelX: Math.round((sx + ex) * 0.42),
      labelY: Math.round(laneY - 4),
    };
  }

  // 14. Optional AKG (Mito) -> AA_GLU_ASP (Cytoplasm)
  if (reactionId === 'GLU_ASP_SYN') {
    const sx = from.x - from.w / 2;
    const sy = from.y - 14;
    const ex = to.x + 20;
    const ey = to.y + to.h / 2;
    const midY = Math.round(layout.mpcGate.y + 16);
    return {
      pathD: `M ${sx} ${sy} C ${sx - 320} ${sy - 80}, ${ex + 120} ${midY + 60}, ${ex} ${ey}`,
      labelX: Math.round((sx + ex) * 0.56),
      labelY: Math.round(midY - 6),
    };
  }

  // General directional connector
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  let sx = from.x;
  let sy = from.y;
  let ex = to.x;
  let ey = to.y;

  if (Math.abs(dx) >= Math.abs(dy) * 1.15) {
    sx = dx > 0 ? from.x + from.w / 2 : from.x - from.w / 2;
    ex = dx > 0 ? to.x - to.w / 2 : to.x + to.w / 2;
  } else if (Math.abs(dy) >= Math.abs(dx) * 1.15) {
    sy = dy > 0 ? from.y + from.h / 2 : from.y - from.h / 2;
    ey = dy > 0 ? to.y - to.h / 2 : to.y + to.h / 2;
  } else {
    sx = dx > 0 ? from.x + from.w / 2 : from.x - from.w / 2;
    ex = dx > 0 ? to.x - to.w / 2 : to.x + to.w / 2;
    sy = dy > 0 ? from.y + 10 : from.y - 10;
    ey = dy > 0 ? to.y - 10 : to.y + 10;
  }

  const c1x = Math.round(sx + (ex - sx) * 0.48);
  const c1y = sy;
  const c2x = Math.round(sx + (ex - sx) * 0.52);
  const c2y = ey;

  const isHorizontal = Math.abs(dy) < 28;
  const pathD = isHorizontal
    ? `M ${sx} ${sy} L ${ex} ${ey}`
    : `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`;

  const midX = Math.round((sx + ex) / 2);
  const midY = Math.round((sy + ey) / 2);

  if (isHorizontal) {
    // Elevate horizontal badges cleanly above the nodes inside the generous inter-row lane
    const elevatedY = midY - 64;
    return {
      pathD,
      labelX: midX,
      labelY: elevatedY,
      stem: { x1: midX, y1: elevatedY + 14, x2: midX, y2: midY },
    };
  }

  return {
    pathD,
    labelX: midX,
    labelY: midY,
  };
}

export function computeSecondaryEdgePath(
  reactionId: string,
  sourceBox: NodeBox,
  targetBox: NodeBox
): string {
  // Aldolase secondary split: F16BP -> DHAP smoothly along lower inter-row lane
  if (reactionId === 'ALDO') {
    const sx = sourceBox.x + 28;
    const sy = sourceBox.y - sourceBox.h / 2;
    const ex = targetBox.x - 24;
    const ey = targetBox.y + targetBox.h / 2;
    const laneY = Math.round((sy + ey) / 2 + 18);
    return `M ${sx} ${sy} C ${sx + 180} ${laneY}, ${ex - 180} ${laneY}, ${ex} ${ey}`;
  }

  const dx = targetBox.x - sourceBox.x;
  const dy = targetBox.y - sourceBox.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const sx = dx > 0 ? sourceBox.x + sourceBox.w / 2 : sourceBox.x - sourceBox.w / 2;
    const ex = dx > 0 ? targetBox.x - targetBox.w / 2 : targetBox.x + targetBox.w / 2;
    const c1x = Math.round(sx + (ex - sx) * 0.5);
    return `M ${sx} ${sourceBox.y} C ${c1x} ${sourceBox.y}, ${c1x} ${targetBox.y}, ${ex} ${targetBox.y}`;
  }

  const sy = dy > 0 ? sourceBox.y + sourceBox.h / 2 : sourceBox.y - sourceBox.h / 2;
  const ey = dy > 0 ? targetBox.y - targetBox.h / 2 : targetBox.y + targetBox.h / 2;
  const c1y = Math.round(sy + (ey - sy) * 0.5);
  return `M ${sourceBox.x} ${sy} C ${sourceBox.x} ${c1y}, ${targetBox.x} ${c1y}, ${targetBox.x} ${ey}`;
}
