import {
  NETWORK_METABOLITES,
  NETWORK_REACTIONS,
  NetworkMetabolite,
  NetworkReaction,
  PathwayCategory,
} from './networkData';
import { NodeBox } from './networkLayout';

export type DedicatedPathwayId = Exclude<PathwayCategory, 'all'>;

export type PathwayAccent =
  | 'cyan'
  | 'sky'
  | 'indigo'
  | 'rose'
  | 'purple'
  | 'emerald'
  | 'amber';

export interface PathwayExplorerCardMeta {
  id: DedicatedPathwayId;
  title: string;
  shortTitle: string;
  description: string;
  detailSummary: string;
  compartmentLabel: string;
  accent: PathwayAccent;
  metaboliteIds: string[];
  reactionIds: string[];
  representativeRxnId: string;
}

export interface DedicatedZoneBox {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone: 'cytoplasm' | 'mitochondria' | 'extracellular' | 'oxidative' | 'synthetic';
}

export interface DedicatedEdgeGeometry {
  pathD: string;
  secondaryPathD?: string;
  labelX: number;
  labelY: number;
  stem?: { x1: number; y1: number; x2: number; y2: number };
}

export interface DedicatedPathwayLayout {
  pathwayId: DedicatedPathwayId;
  width: number;
  height: number;
  zones: DedicatedZoneBox[];
  nodes: Record<string, NodeBox>;
  mpcGate?: { x: number; y: number; w: number; h: number };
  edges: Record<string, DedicatedEdgeGeometry>;
}

export const PATHWAY_EXPLORER_CARDS: PathwayExplorerCardMeta[] = [
  {
    id: 'glycolysis',
    title: 'Glycolysis',
    shortTitle: 'Glycolysis',
    description:
      'Ten-step cytosolic breakdown of glucose into pyruvate with net ATP and NADH generation.',
    detailSummary:
      'Complete 10-enzyme Embden-Meyerhof-Parnas cascade converting D-glucose (C6) into two pyruvate (C3) molecules (+2 net ATP, +2 NADH).',
    compartmentLabel: 'Cytoplasm (Cytosol)',
    accent: 'cyan',
    metaboliteIds: [
      'GLU',
      'G6P',
      'F6P',
      'F16BP',
      'DHAP',
      'G3P',
      'BPG13',
      'PG3',
      'PG2',
      'PEP',
      'PYR',
    ],
    reactionIds: [
      'HK1',
      'PGI',
      'PFK1',
      'ALDO',
      'TPI',
      'GAPDH',
      'PGK',
      'PGAM',
      'ENO',
      'PYK',
    ],
    representativeRxnId: 'PYK',
  },
  {
    id: 'ppp',
    title: 'Pentose Phosphate Pathway',
    shortTitle: 'Pentose Phosphate',
    description:
      'Oxidative NADPH generation and ribose-5-phosphate synthesis returning carbons to glycolysis.',
    detailSummary:
      'Branches from Glucose-6-P to produce biosynthetic NADPH (+2 NADPH) and pentose sugars recycled into F6P and G3P.',
    compartmentLabel: 'Cytoplasm (Cytosol)',
    accent: 'sky',
    metaboliteIds: ['G6P', 'PG6', 'RU5P', 'R5P', 'XU5P', 'F6P', 'G3P'],
    reactionIds: ['G6PD', 'GND', 'RPI', 'RPE', 'TKT_F6P', 'TKT_G3P'],
    representativeRxnId: 'G6PD',
  },
  {
    id: 'tca',
    title: 'TCA Cycle (Krebs Cycle)',
    shortTitle: 'TCA Cycle',
    description:
      'Mitochondrial oxidative ring oxidizing acetyl-CoA into NADH, FADH2, and GTP/ATP.',
    detailSummary:
      'Pyruvate crosses the mitochondrial MPC transporter to fuel the cyclic 8-step tricarboxylic acid oxidation loop.',
    compartmentLabel: 'Mitochondrial Matrix',
    accent: 'indigo',
    metaboliteIds: [
      'PYR',
      'ACCOA_M',
      'CIT',
      'ICIT',
      'AKG',
      'SUCCOA',
      'SUCC',
      'FUM',
      'MAL',
      'OAA',
    ],
    reactionIds: [
      'PDH',
      'CS',
      'ACO',
      'IDH',
      'OGDH',
      'SUCLG',
      'SDH',
      'FH',
      'MDH',
    ],
    representativeRxnId: 'CS',
  },
  {
    id: 'fermentation',
    title: 'Fermentation',
    shortTitle: 'Fermentation',
    description:
      'Anaerobic and overflow branches exporting ethanol, lactate, acetate, succinate, and glycerol.',
    detailSummary:
      'Cytosolic NADH-reoxidizing fermentation sinks exporting fuels and organic acids across the plasma membrane.',
    compartmentLabel: 'Cytoplasm -> Extracellular',
    accent: 'rose',
    metaboliteIds: [
      'DHAP',
      'PEP',
      'PYR',
      'GLY',
      'SUCC_FERM',
      'LAC',
      'ETH',
      'ACE',
    ],
    reactionIds: ['GPD1', 'FRD_SUCC', 'LDH', 'PDC_ADH', 'ALD_ACE'],
    representativeRxnId: 'PDC_ADH',
  },
  {
    id: 'terpene',
    title: 'Terpene Biosynthesis',
    shortTitle: 'Terpene Biosynthesis',
    description:
      'Engineered cytosolic mevalonate pathway converting acetyl-CoA into IPP, DMAPP, and terpenes.',
    detailSummary:
      'Heterologous mevalonate cascade driven by deregulated tHMGR, 3 ATP, and 2 NADPH toward monoterpene & sesquiterpene products.',
    compartmentLabel: 'Cytoplasm -> Export',
    accent: 'purple',
    metaboliteIds: [
      'PYR',
      'ACCOA_C',
      'ACAC_COA',
      'HMGCOA',
      'MEV',
      'MEVP',
      'MEVPP',
      'IPP',
      'DMAPP',
      'TERP',
    ],
    reactionIds: [
      'ACL_ACS',
      'ACAT',
      'HMGS',
      'HMGR',
      'MVK',
      'PMK',
      'MVD',
      'IDI',
      'TPS',
    ],
    representativeRxnId: 'HMGR',
  },
  {
    id: 'amino',
    title: 'Amino Acid Biosynthesis',
    shortTitle: 'Amino Acid Biosynthesis',
    description:
      'Nitrogen assimilation routes linking central carbon precursors to serine, alanine, glutamate, and aspartate.',
    detailSummary:
      'Illustrative anabolic amino acid synthesis branching from glycolytic (3-PG, Pyruvate) and TCA (α-KG, Oxaloacetate) precursors.',
    compartmentLabel: 'Cytosol & Mitochondria',
    accent: 'emerald',
    metaboliteIds: ['PG3', 'PYR', 'AKG', 'OAA', 'AA_SER_ALA', 'AA_GLU_ASP'],
    reactionIds: ['SER_ALA_SYN', 'GLU_ASP_SYN'],
    representativeRxnId: 'SER_ALA_SYN',
  },
  {
    id: 'fatty',
    title: 'Fatty Acid Biosynthesis',
    shortTitle: 'Fatty Acid Biosynthesis',
    description:
      'Acetyl-CoA carboxylation and NADPH-driven elongation into palmitate and acyl lipids.',
    detailSummary:
      'Illustrative cytosolic lipid synthesis converting Acetyl-CoA via Malonyl-CoA into C16 palmitate using ATP and 14 NADPH.',
    compartmentLabel: 'Cytoplasm (Cytosol)',
    accent: 'amber',
    metaboliteIds: ['ACCOA_C', 'MALCOA', 'FA_PALM'],
    reactionIds: ['ACC1', 'FAS1'],
    representativeRxnId: 'ACC1',
  },
];

const DEDICATED_NODE_W = 216;
const DEDICATED_NODE_H = 96;

function makeBox(id: string, x: number, y: number, w = DEDICATED_NODE_W, h = DEDICATED_NODE_H): NodeBox {
  return { id, x, y, w, h };
}

function straightHorizontal(
  from: NodeBox,
  to: NodeBox,
  elevate = -68
): DedicatedEdgeGeometry {
  const dir = to.x >= from.x ? 1 : -1;
  const sx = from.x + (dir * from.w) / 2;
  const ex = to.x - (dir * to.w) / 2;
  const sy = from.y;
  const ey = to.y;
  const midX = Math.round((sx + ex) / 2);
  const midY = Math.round((sy + ey) / 2);
  return {
    pathD: `M ${sx} ${sy} L ${ex} ${ey}`,
    labelX: midX,
    labelY: midY + elevate,
    stem: { x1: midX, y1: midY + elevate + (elevate < 0 ? 15 : -15), x2: midX, y2: midY },
  };
}

function straightVertical(from: NodeBox, to: NodeBox): DedicatedEdgeGeometry {
  const dir = to.y >= from.y ? 1 : -1;
  const sx = from.x;
  const sy = from.y + (dir * from.h) / 2;
  const ex = to.x;
  const ey = to.y - (dir * to.h) / 2;
  return {
    pathD: `M ${sx} ${sy} L ${ex} ${ey}`,
    labelX: Math.round((sx + ex) / 2),
    labelY: Math.round((sy + ey) / 2),
  };
}

function buildGlycolysisLayout(): DedicatedPathwayLayout {
  // Spacious 2-row cascade:
  // Row 1 (Upper Investment + Triose Split): GLU -> G6P -> F6P -> F16BP -> G3P (+ DHAP above/right)
  // Row 2 (Lower Pay-Off): G3P -> BPG13 -> PG3 -> PG2 -> PEP -> PYR
  const width = 1660;
  const height = 840;
  const nodes: Record<string, NodeBox> = {
    GLU: makeBox('GLU', 165, 250),
    G6P: makeBox('G6P', 490, 250),
    F6P: makeBox('F6P', 815, 250),
    F16BP: makeBox('F16BP', 1135, 250),
    DHAP: makeBox('DHAP', 1485, 130),
    G3P: makeBox('G3P', 1485, 370),
    BPG13: makeBox('BPG13', 1485, 650),
    PG3: makeBox('PG3', 1135, 650),
    PG2: makeBox('PG2', 815, 650),
    PEP: makeBox('PEP', 490, 650),
    PYR: makeBox('PYR', 165, 650),
  };

  const zones: DedicatedZoneBox[] = [
    {
      id: 'gly-upper',
      label: 'UPPER GLYCOLYSIS (ENERGY INVESTMENT PHASE · -2 ATP)',
      x: 32,
      y: 26,
      w: 1596,
      h: 424,
      tone: 'cytoplasm',
    },
    {
      id: 'gly-lower',
      label: 'LOWER GLYCOLYSIS (PAY-OFF PHASE · +4 ATP, +2 NADH)',
      x: 32,
      y: 476,
      w: 1596,
      h: 334,
      tone: 'cytoplasm',
    },
  ];

  // ALDO: F16BP -> G3P (main) + F16BP -> DHAP (secondary)
  const aldoFrom = nodes.F16BP;
  const aldoTo = nodes.G3P;
  const aldoSec = nodes.DHAP;

  const edges: Record<string, DedicatedEdgeGeometry> = {
    HK1: straightHorizontal(nodes.GLU, nodes.G6P, -66),
    PGI: straightHorizontal(nodes.G6P, nodes.F6P, -66),
    PFK1: straightHorizontal(nodes.F6P, nodes.F16BP, -66),
    ALDO: {
      pathD: `M ${aldoFrom.x + aldoFrom.w / 2} ${aldoFrom.y + 18} C ${aldoFrom.x + 180} ${aldoFrom.y + 40}, ${aldoTo.x - 160} ${aldoTo.y}, ${aldoTo.x - aldoTo.w / 2} ${aldoTo.y}`,
      secondaryPathD: `M ${aldoFrom.x + aldoFrom.w / 2} ${aldoFrom.y - 18} C ${aldoFrom.x + 180} ${aldoFrom.y - 40}, ${aldoSec.x - 160} ${aldoSec.y}, ${aldoSec.x - aldoSec.w / 2} ${aldoSec.y}`,
      labelX: 1310,
      labelY: 250,
    },
    TPI: straightVertical(nodes.DHAP, nodes.G3P),
    GAPDH: straightVertical(nodes.G3P, nodes.BPG13),
    PGK: straightHorizontal(nodes.BPG13, nodes.PG3, -68),
    PGAM: straightHorizontal(nodes.PG3, nodes.PG2, -68),
    ENO: straightHorizontal(nodes.PG2, nodes.PEP, -68),
    PYK: straightHorizontal(nodes.PEP, nodes.PYR, -68),
  };

  return { pathwayId: 'glycolysis', width, height, zones, nodes, edges };
}

function buildPppLayout(): DedicatedPathwayLayout {
  const width = 1540;
  const height = 780;
  const nodes: Record<string, NodeBox> = {
    G6P: makeBox('G6P', 180, 210),
    PG6: makeBox('PG6', 540, 210),
    RU5P: makeBox('RU5P', 900, 210),
    R5P: makeBox('R5P', 1290, 145),
    XU5P: makeBox('XU5P', 1290, 355),
    F6P: makeBox('F6P', 540, 585),
    G3P: makeBox('G3P', 900, 585),
  };

  const zones: DedicatedZoneBox[] = [
    {
      id: 'ppp-ox',
      label: 'OXIDATIVE PHASE (+2 NADPH & CO2)',
      x: 32,
      y: 26,
      w: 1020,
      h: 390,
      tone: 'oxidative',
    },
    {
      id: 'ppp-nonox',
      label: 'NON-OXIDATIVE PENTOSE INTERCONVERSION',
      x: 1084,
      y: 26,
      w: 424,
      h: 440,
      tone: 'cytoplasm',
    },
    {
      id: 'ppp-return',
      label: 'GLYCOLYTIC CARBON RETURN (TRANSKETOLASE / TRANSALDOLASE)',
      x: 32,
      y: 448,
      w: 1020,
      h: 300,
      tone: 'cytoplasm',
    },
  ];

  const rpiFrom = nodes.RU5P;
  const rpiTo = nodes.R5P;
  const rpeTo = nodes.XU5P;
  const xuToF6p = nodes.F6P;
  const r5ToG3p = nodes.G3P;

  const edges: Record<string, DedicatedEdgeGeometry> = {
    G6PD: straightHorizontal(nodes.G6P, nodes.PG6, -68),
    GND: straightHorizontal(nodes.PG6, nodes.RU5P, -68),
    RPI: {
      pathD: `M ${rpiFrom.x + rpiFrom.w / 2} ${rpiFrom.y - 16} C ${rpiFrom.x + 190} ${rpiFrom.y - 25}, ${rpiTo.x - 190} ${rpiTo.y}, ${rpiTo.x - rpiTo.w / 2} ${rpiTo.y}`,
      labelX: 1095,
      labelY: 162,
    },
    RPE: {
      pathD: `M ${rpiFrom.x + rpiFrom.w / 2} ${rpiFrom.y + 18} C ${rpiFrom.x + 190} ${rpiFrom.y + 35}, ${rpeTo.x - 190} ${rpeTo.y}, ${rpeTo.x - rpeTo.w / 2} ${rpeTo.y}`,
      labelX: 1095,
      labelY: 316,
    },
    TKT_F6P: {
      pathD: `M ${rpeTo.x - 45} ${rpeTo.y + rpeTo.h / 2} C ${rpeTo.x - 80} ${xuToF6p.y + 80}, ${xuToF6p.x + 140} ${xuToF6p.y + 90}, ${xuToF6p.x + xuToF6p.w / 2} ${xuToF6p.y + 18}`,
      labelX: 735,
      labelY: 676,
    },
    TKT_G3P: {
      pathD: `M ${rpiTo.x + 10} ${rpiTo.y + rpiTo.h / 2} C ${rpiTo.x + 40} ${r5ToG3p.y - 10}, ${r5ToG3p.x + 160} ${r5ToG3p.y}, ${r5ToG3p.x + r5ToG3p.w / 2} ${r5ToG3p.y}`,
      labelX: 1122,
      labelY: 545,
    },
  };

  return { pathwayId: 'ppp', width, height, zones, nodes, edges };
}

function buildTcaLayout(): DedicatedPathwayLayout {
  const width = 1560;
  const height = 980;
  const nodes: Record<string, NodeBox> = {
    PYR: makeBox('PYR', 1320, 118),
    ACCOA_M: makeBox('ACCOA_M', 1320, 345),
    CIT: makeBox('CIT', 780, 345),
    ICIT: makeBox('ICIT', 1075, 515),
    AKG: makeBox('AKG', 1075, 705),
    SUCCOA: makeBox('SUCCOA', 780, 845),
    SUCC: makeBox('SUCC', 485, 845),
    FUM: makeBox('FUM', 210, 705),
    MAL: makeBox('MAL', 210, 515),
    OAA: makeBox('OAA', 465, 345),
  };

  const zones: DedicatedZoneBox[] = [
    {
      id: 'tca-cyto',
      label: 'CYTOSOLIC PYRUVATE SUPPLY',
      x: 1090,
      y: 26,
      w: 440,
      h: 162,
      tone: 'cytoplasm',
    },
    {
      id: 'tca-mito',
      label: 'MITOCHONDRIAL MATRIX · TRICARBOXYLIC ACID (KREBS) CYCLE',
      x: 32,
      y: 240,
      w: 1496,
      h: 710,
      tone: 'mitochondria',
    },
  ];

  const mpcGate = { x: 1272, y: 198, w: 96, h: 34 };

  const edges: Record<string, DedicatedEdgeGeometry> = {
    PDH: {
      pathD: `M ${nodes.PYR.x} ${nodes.PYR.y + nodes.PYR.h / 2} L ${nodes.ACCOA_M.x} ${nodes.ACCOA_M.y - nodes.ACCOA_M.h / 2}`,
      labelX: 1438,
      labelY: 264,
      stem: { x1: 1384, y1: 264, x2: 1320, y2: 264 },
    },
    CS: {
      pathD: `M ${nodes.ACCOA_M.x - nodes.ACCOA_M.w / 2} ${nodes.ACCOA_M.y} L ${nodes.CIT.x + nodes.CIT.w / 2} ${nodes.CIT.y}`,
      secondaryPathD: `M ${nodes.OAA.x + nodes.OAA.w / 2} ${nodes.OAA.y} L ${nodes.CIT.x - nodes.CIT.w / 2} ${nodes.CIT.y}`,
      labelX: 1050,
      labelY: 278,
      stem: { x1: 1050, y1: 294, x2: 1050, y2: 345 },
    },
    ACO: {
      pathD: `M ${nodes.CIT.x + nodes.CIT.w / 2} ${nodes.CIT.y + 18} C ${nodes.CIT.x + 220} ${nodes.CIT.y + 30}, ${nodes.ICIT.x} ${nodes.ICIT.y - 90}, ${nodes.ICIT.x} ${nodes.ICIT.y - nodes.ICIT.h / 2}`,
      labelX: 988,
      labelY: 410,
    },
    IDH: straightVertical(nodes.ICIT, nodes.AKG),
    OGDH: {
      pathD: `M ${nodes.AKG.x} ${nodes.AKG.y + nodes.AKG.h / 2} C ${nodes.AKG.x} ${nodes.SUCCOA.y}, ${nodes.SUCCOA.x + 170} ${nodes.SUCCOA.y}, ${nodes.SUCCOA.x + nodes.SUCCOA.w / 2} ${nodes.SUCCOA.y}`,
      labelX: 1018,
      labelY: 822,
    },
    SUCLG: straightHorizontal(nodes.SUCCOA, nodes.SUCC, -68),
    SDH: {
      pathD: `M ${nodes.SUCC.x - nodes.SUCC.w / 2} ${nodes.SUCC.y} C ${nodes.FUM.x + 50} ${nodes.SUCC.y}, ${nodes.FUM.x} ${nodes.FUM.y + 90}, ${nodes.FUM.x} ${nodes.FUM.y + nodes.FUM.h / 2}`,
      labelX: 290,
      labelY: 822,
    },
    FH: straightVertical(nodes.FUM, nodes.MAL),
    MDH: {
      pathD: `M ${nodes.MAL.x} ${nodes.MAL.y - nodes.MAL.h / 2} C ${nodes.MAL.x} ${nodes.OAA.y + 10}, ${nodes.OAA.x - 160} ${nodes.OAA.y}, ${nodes.OAA.x - nodes.OAA.w / 2} ${nodes.OAA.y}`,
      labelX: 274,
      labelY: 400,
    },
  };

  return { pathwayId: 'tca', width, height, zones, nodes, mpcGate, edges };
}

function buildFermentationLayout(): DedicatedPathwayLayout {
  const width = 1480;
  const height = 840;
  const nodes: Record<string, NodeBox> = {
    DHAP: makeBox('DHAP', 255, 155),
    PEP: makeBox('PEP', 255, 360),
    PYR: makeBox('PYR', 255, 605),
    GLY: makeBox('GLY', 1170, 145),
    SUCC_FERM: makeBox('SUCC_FERM', 1170, 295),
    LAC: makeBox('LAC', 1170, 445),
    ETH: makeBox('ETH', 1170, 595),
    ACE: makeBox('ACE', 1170, 745),
  };

  const zones: DedicatedZoneBox[] = [
    {
      id: 'ferm-cyto',
      label: 'CYTOSOLIC CARBON PRECURSORS',
      x: 32,
      y: 26,
      w: 500,
      h: 782,
      tone: 'cytoplasm',
    },
    {
      id: 'ferm-extra',
      label: 'EXTRACELLULAR FERMENTATION & REDOX SINKS',
      x: 880,
      y: 26,
      w: 568,
      h: 782,
      tone: 'extracellular',
    },
  ];

  const edges: Record<string, DedicatedEdgeGeometry> = {
    GPD1: {
      pathD: `M ${nodes.DHAP.x + nodes.DHAP.w / 2} ${nodes.DHAP.y} L ${nodes.GLY.x - nodes.GLY.w / 2} ${nodes.GLY.y}`,
      labelX: 710,
      labelY: 120,
      stem: { x1: 710, y1: 135, x2: 710, y2: 150 },
    },
    FRD_SUCC: {
      pathD: `M ${nodes.PEP.x + nodes.PEP.w / 2} ${nodes.PEP.y} C ${620} ${nodes.PEP.y}, ${780} ${nodes.SUCC_FERM.y}, ${nodes.SUCC_FERM.x - nodes.SUCC_FERM.w / 2} ${nodes.SUCC_FERM.y}`,
      labelX: 710,
      labelY: 325,
    },
    LDH: {
      pathD: `M ${nodes.PYR.x + nodes.PYR.w / 2} ${nodes.PYR.y - 24} C ${620} ${nodes.PYR.y - 80}, ${780} ${nodes.LAC.y}, ${nodes.LAC.x - nodes.LAC.w / 2} ${nodes.LAC.y}`,
      labelX: 710,
      labelY: 468,
    },
    PDC_ADH: {
      pathD: `M ${nodes.PYR.x + nodes.PYR.w / 2} ${nodes.PYR.y} L ${nodes.ETH.x - nodes.ETH.w / 2} ${nodes.ETH.y}`,
      labelX: 710,
      labelY: 598,
    },
    ALD_ACE: {
      pathD: `M ${nodes.PYR.x + nodes.PYR.w / 2} ${nodes.PYR.y + 24} C ${620} ${nodes.PYR.y + 70}, ${780} ${nodes.ACE.y}, ${nodes.ACE.x - nodes.ACE.w / 2} ${nodes.ACE.y}`,
      labelX: 710,
      labelY: 722,
    },
  };

  return { pathwayId: 'fermentation', width, height, zones, nodes, edges };
}

function buildTerpeneLayout(): DedicatedPathwayLayout {
  const width = 1660;
  const height = 780;
  const nodes: Record<string, NodeBox> = {
    PYR: makeBox('PYR', 175, 225),
    ACCOA_C: makeBox('ACCOA_C', 495, 225),
    ACAC_COA: makeBox('ACAC_COA', 815, 225),
    HMGCOA: makeBox('HMGCOA', 1135, 225),
    MEV: makeBox('MEV', 1455, 225),
    MEVP: makeBox('MEVP', 1455, 575),
    MEVPP: makeBox('MEVPP', 1135, 575),
    IPP: makeBox('IPP', 815, 575),
    DMAPP: makeBox('DMAPP', 495, 575),
    TERP: makeBox('TERP', 175, 575),
  };

  const zones: DedicatedZoneBox[] = [
    {
      id: 'terp-upper',
      label: 'UPPER MEVALONATE PATHWAY (PYRUVATE -> MEVALONATE · tHMGR RATE STEP)',
      x: 32,
      y: 26,
      w: 1596,
      h: 332,
      tone: 'synthetic',
    },
    {
      id: 'terp-lower',
      label: 'ISOPRENE ACTIVATION & TERPENOID SYNTHESIS (MEV -> IPP / DMAPP -> TERPENES)',
      x: 32,
      y: 392,
      w: 1596,
      h: 354,
      tone: 'synthetic',
    },
  ];

  const edges: Record<string, DedicatedEdgeGeometry> = {
    ACL_ACS: straightHorizontal(nodes.PYR, nodes.ACCOA_C, -68),
    ACAT: straightHorizontal(nodes.ACCOA_C, nodes.ACAC_COA, -68),
    HMGS: straightHorizontal(nodes.ACAC_COA, nodes.HMGCOA, -68),
    HMGR: straightHorizontal(nodes.HMGCOA, nodes.MEV, -68),
    MVK: straightVertical(nodes.MEV, nodes.MEVP),
    PMK: straightHorizontal(nodes.MEVP, nodes.MEVPP, -68),
    MVD: straightHorizontal(nodes.MEVPP, nodes.IPP, -68),
    IDI: straightHorizontal(nodes.IPP, nodes.DMAPP, -68),
    TPS: straightHorizontal(nodes.DMAPP, nodes.TERP, -68),
  };

  return { pathwayId: 'terpene', width, height, zones, nodes, edges };
}

function buildAminoLayout(): DedicatedPathwayLayout {
  const width = 1360;
  const height = 740;
  const nodes: Record<string, NodeBox> = {
    PG3: makeBox('PG3', 240, 155),
    PYR: makeBox('PYR', 240, 305),
    AA_SER_ALA: makeBox('AA_SER_ALA', 1070, 230),
    AKG: makeBox('AKG', 240, 495),
    OAA: makeBox('OAA', 240, 645),
    AA_GLU_ASP: makeBox('AA_GLU_ASP', 1070, 570),
  };

  const zones: DedicatedZoneBox[] = [
    {
      id: 'aa-gly',
      label: 'GLYCOLYTIC AMINO ACID PRECURSORS (CYTOSOL)',
      x: 32,
      y: 26,
      w: 1296,
      h: 344,
      tone: 'cytoplasm',
    },
    {
      id: 'aa-tca',
      label: 'TCA NITROGEN ASSIMILATION (MITOCHONDRIAL -> CYTOSOL)',
      x: 32,
      y: 394,
      w: 1296,
      h: 320,
      tone: 'mitochondria',
    },
  ];

  const edges: Record<string, DedicatedEdgeGeometry> = {
    SER_ALA_SYN: {
      pathD: `M ${nodes.PG3.x + nodes.PG3.w / 2} ${nodes.PG3.y} C ${620} ${nodes.PG3.y}, ${720} ${nodes.AA_SER_ALA.y - 16}, ${nodes.AA_SER_ALA.x - nodes.AA_SER_ALA.w / 2} ${nodes.AA_SER_ALA.y - 16}`,
      secondaryPathD: `M ${nodes.PYR.x + nodes.PYR.w / 2} ${nodes.PYR.y} C ${620} ${nodes.PYR.y}, ${720} ${nodes.AA_SER_ALA.y + 16}, ${nodes.AA_SER_ALA.x - nodes.AA_SER_ALA.w / 2} ${nodes.AA_SER_ALA.y + 16}`,
      labelX: 655,
      labelY: 230,
    },
    GLU_ASP_SYN: {
      pathD: `M ${nodes.AKG.x + nodes.AKG.w / 2} ${nodes.AKG.y} C ${620} ${nodes.AKG.y}, ${720} ${nodes.AA_GLU_ASP.y - 16}, ${nodes.AA_GLU_ASP.x - nodes.AA_GLU_ASP.w / 2} ${nodes.AA_GLU_ASP.y - 16}`,
      secondaryPathD: `M ${nodes.OAA.x + nodes.OAA.w / 2} ${nodes.OAA.y} C ${620} ${nodes.OAA.y}, ${720} ${nodes.AA_GLU_ASP.y + 16}, ${nodes.AA_GLU_ASP.x - nodes.AA_GLU_ASP.w / 2} ${nodes.AA_GLU_ASP.y + 16}`,
      labelX: 655,
      labelY: 570,
    },
  };

  return { pathwayId: 'amino', width, height, zones, nodes, edges };
}

function buildFattyLayout(): DedicatedPathwayLayout {
  const width = 1280;
  const height = 520;
  const nodes: Record<string, NodeBox> = {
    ACCOA_C: makeBox('ACCOA_C', 210, 275),
    MALCOA: makeBox('MALCOA', 640, 275),
    FA_PALM: makeBox('FA_PALM', 1070, 275),
  };

  const zones: DedicatedZoneBox[] = [
    {
      id: 'fatty-cyto',
      label: 'CYTOSOLIC FATTY ACID BIOSYNTHESIS (ACETYL-CoA -> MALONYL-CoA -> PALMITATE)',
      x: 32,
      y: 36,
      w: 1216,
      h: 448,
      tone: 'cytoplasm',
    },
  ];

  const edges: Record<string, DedicatedEdgeGeometry> = {
    ACC1: straightHorizontal(nodes.ACCOA_C, nodes.MALCOA, -60),
    FAS1: straightHorizontal(nodes.MALCOA, nodes.FA_PALM, -60),
  };

  return { pathwayId: 'fatty', width, height, zones, nodes, edges };
}

export function computeDedicatedPathwayLayout(
  pathwayId: DedicatedPathwayId
): DedicatedPathwayLayout {
  switch (pathwayId) {
    case 'glycolysis':
      return buildGlycolysisLayout();
    case 'ppp':
      return buildPppLayout();
    case 'tca':
      return buildTcaLayout();
    case 'fermentation':
      return buildFermentationLayout();
    case 'terpene':
      return buildTerpeneLayout();
    case 'amino':
      return buildAminoLayout();
    case 'fatty':
      return buildFattyLayout();
  }
}

export function getDedicatedPathwayMetabolites(
  pathwayId: DedicatedPathwayId
): NetworkMetabolite[] {
  const meta = PATHWAY_EXPLORER_CARDS.find((c) => c.id === pathwayId);
  if (!meta) return [];
  const metMap = new Map(NETWORK_METABOLITES.map((m) => [m.id, m]));
  return meta.metaboliteIds
    .map((id) => metMap.get(id))
    .filter((m): m is NetworkMetabolite => Boolean(m));
}

export function getDedicatedPathwayReactions(
  pathwayId: DedicatedPathwayId
): NetworkReaction[] {
  const meta = PATHWAY_EXPLORER_CARDS.find((c) => c.id === pathwayId);
  if (!meta) return [];
  const rxnMap = new Map(NETWORK_REACTIONS.map((r) => [r.id, r]));
  return meta.reactionIds
    .map((id) => rxnMap.get(id))
    .filter((r): r is NetworkReaction => Boolean(r));
}

export function findOverlappingDedicatedNodes(
  layout: DedicatedPathwayLayout,
  minMarginPx = 14
): Array<[string, string]> {
  const boxes = Object.values(layout.nodes);
  const overlaps: Array<[string, string]> = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);
      if (
        dx < (a.w + b.w) / 2 + minMarginPx &&
        dy < (a.h + b.h) / 2 + minMarginPx
      ) {
        overlaps.push([a.id, b.id]);
      }
    }
  }
  return overlaps;
}

export function findDedicatedBadgeCollisions(
  pathwayId: DedicatedPathwayId
): Array<{ rxnId: string; nodeId: string }> {
  const layout = computeDedicatedPathwayLayout(pathwayId);
  const reactions = getDedicatedPathwayReactions(pathwayId);
  const collisions: Array<{ rxnId: string; nodeId: string }> = [];

  for (const rxn of reactions) {
    const geom = layout.edges[rxn.id];
    if (!geom) continue;
    const bw = Math.max(92, (rxn.code.length + 5) * 8 + 20);
    const bh = 28;
    const bLeft = geom.labelX - bw / 2;
    const bRight = geom.labelX + bw / 2;
    const bTop = geom.labelY - bh / 2;
    const bBottom = geom.labelY + bh / 2;

    for (const node of Object.values(layout.nodes)) {
      const nLeft = node.x - node.w / 2 - 4;
      const nRight = node.x + node.w / 2 + 4;
      const nTop = node.y - node.h / 2 - 4;
      const nBottom = node.y + node.h / 2 + 4;

      if (bLeft < nRight && bRight > nLeft && bTop < nBottom && bBottom > nTop) {
        collisions.push({ rxnId: rxn.id, nodeId: node.id });
      }
    }
  }
  return collisions;
}
