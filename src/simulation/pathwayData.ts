export type MetaboliteType = 'substrate' | 'intermediate' | 'target' | 'byproduct';
export type CompartmentType = 'cytoplasm' | 'mitochondria';
export type EnzymeType = 'native' | 'heterologous';
export type PresetKey = 'wildtype' | 'ethanol' | 'terpene' | 'lactate';

export interface MetaboliteNode {
  id: string;
  name: string;
  type: MetaboliteType;
  compartment: CompartmentType;
  x: number; // percentage (kept for compatibility)
  y: number; // percentage (kept for compatibility)
  svgX: number; // 960x640 viewBox X coordinate
  svgY: number; // 960x640 viewBox Y coordinate
  width: number;
  height: number;
  formula: string;
  kegg: string;
}

export interface EnzymeDef {
  id: string;
  name: string;
  code: string;
  from: string;
  to: string;
  vmax: number;
  km: number;
  expr: number;
  isKO: boolean;
  type: EnzymeType;
  role: string;
}

export interface PathwayData {
  nodes: MetaboliteNode[];
  enzymes: EnzymeDef[];
}

export interface PresetConfig {
  key: PresetKey;
  label: string;
  description: string;
  glucoseIn: number;
  oxygen: number;
  enzymeOverrides: Record<string, { expr?: number; isKO?: boolean }>;
}

export const INITIAL_PATHWAY_NODES: MetaboliteNode[] = [
  {
    id: 'GLU',
    name: 'Glucose',
    type: 'substrate',
    compartment: 'cytoplasm',
    x: 10,
    y: 24,
    svgX: 100,
    svgY: 155,
    width: 156,
    height: 68,
    formula: 'C6H12O6',
    kegg: 'C00031',
  },
  {
    id: 'G6P',
    name: 'Glucose-6-P',
    type: 'intermediate',
    compartment: 'cytoplasm',
    x: 37,
    y: 24,
    svgX: 355,
    svgY: 155,
    width: 156,
    height: 68,
    formula: 'C6H13O9P',
    kegg: 'C00092',
  },
  {
    id: 'PYR',
    name: 'Pyruvate',
    type: 'intermediate',
    compartment: 'cytoplasm',
    x: 64,
    y: 24,
    svgX: 610,
    svgY: 155,
    width: 156,
    height: 68,
    formula: 'C3H3O3⁻',
    kegg: 'C00022',
  },
  {
    id: 'LAC',
    name: 'Lactate',
    type: 'byproduct',
    compartment: 'cytoplasm',
    x: 88,
    y: 13,
    svgX: 845,
    svgY: 82,
    width: 156,
    height: 68,
    formula: 'C3H5O3⁻',
    kegg: 'C00186',
  },
  {
    id: 'ETH',
    name: 'Ethanol',
    type: 'target',
    compartment: 'cytoplasm',
    x: 88,
    y: 36,
    svgX: 845,
    svgY: 228,
    width: 156,
    height: 68,
    formula: 'C2H6O',
    kegg: 'C00469',
  },
  {
    id: 'MEV',
    name: 'Mevalonate (Terpene)',
    type: 'target',
    compartment: 'cytoplasm',
    x: 67,
    y: 54,
    svgX: 640,
    svgY: 345,
    width: 186,
    height: 68,
    formula: 'C6H12O4',
    kegg: 'C00418',
  },
  {
    id: 'ACCOA_M',
    name: 'Acetyl-CoA (Mito)',
    type: 'intermediate',
    compartment: 'mitochondria',
    x: 37,
    y: 84,
    svgX: 355,
    svgY: 535,
    width: 176,
    height: 70,
    formula: 'C23H38N7O17P3S',
    kegg: 'C00024',
  },
  {
    id: 'CIT',
    name: 'Citrate (TCA)',
    type: 'intermediate',
    compartment: 'mitochondria',
    x: 72,
    y: 84,
    svgX: 690,
    svgY: 535,
    width: 176,
    height: 70,
    formula: 'C6H5O7³⁻',
    kegg: 'C00158',
  },
];

export const INITIAL_ENZYMES: EnzymeDef[] = [
  {
    id: 'HK_PFK',
    name: 'Hexokinase & PFK',
    code: 'HK/PFK',
    from: 'GLU',
    to: 'G6P',
    vmax: 12.0,
    km: 0.15,
    expr: 100,
    isKO: false,
    type: 'native',
    role: 'Glycolysis Initiation',
  },
  {
    id: 'PYK',
    name: 'Pyruvate Kinase',
    code: 'PYK',
    from: 'G6P',
    to: 'PYR',
    vmax: 15.0,
    km: 0.2,
    expr: 100,
    isKO: false,
    type: 'native',
    role: 'Pyruvate Synthesis',
  },
  {
    id: 'LDH',
    name: 'Lactate Dehydrogenase',
    code: 'LDH',
    from: 'PYR',
    to: 'LAC',
    vmax: 8.0,
    km: 0.4,
    expr: 40,
    isKO: false,
    type: 'native',
    role: 'Anaerobic Lactate Branch',
  },
  {
    id: 'PDC_ADH',
    name: 'PDC & ADH Pathway',
    code: 'PDC+ADH',
    from: 'PYR',
    to: 'ETH',
    vmax: 10.0,
    km: 0.3,
    expr: 100,
    isKO: false,
    type: 'native',
    role: 'Ethanol Fermentation Route',
  },
  {
    id: 'HMGR',
    name: 'HMG-CoA Reductase (Syn)',
    code: 'tHMGR',
    from: 'PYR',
    to: 'MEV',
    vmax: 6.0,
    km: 0.1,
    expr: 80,
    isKO: false,
    type: 'heterologous',
    role: 'Synthetic Terpene Engine',
  },
  {
    id: 'PDH',
    name: 'Pyruvate Dehydrogenase',
    code: 'PDH',
    from: 'PYR',
    to: 'ACCOA_M',
    vmax: 14.0,
    km: 0.25,
    expr: 100,
    isKO: false,
    type: 'native',
    role: 'Mitochondrial Import',
  },
  {
    id: 'CS',
    name: 'Citrate Synthase',
    code: 'CS',
    from: 'ACCOA_M',
    to: 'CIT',
    vmax: 12.0,
    km: 0.2,
    expr: 100,
    isKO: false,
    type: 'native',
    role: 'TCA Respiration',
  },
];

export const PRESETS: Record<PresetKey, PresetConfig> = {
  wildtype: {
    key: 'wildtype',
    label: 'Wild Type',
    description: 'Baseline aerobic metabolism with native enzyme expression.',
    glucoseIn: 10,
    oxygen: 8,
    enzymeOverrides: {},
  },
  ethanol: {
    key: 'ethanol',
    label: 'Bioethanol',
    description: 'Anaerobic fermentation with LDH knockout and 250% PDC+ADH.',
    glucoseIn: 18,
    oxygen: 0.5,
    enzymeOverrides: {
      PDC_ADH: { expr: 250 },
      LDH: { isKO: true },
    },
  },
  terpene: {
    key: 'terpene',
    label: 'Terpene High-Yield',
    description: 'Aerobic heterologous tHMGR overexpression (280%) with LDH knockout.',
    glucoseIn: 15,
    oxygen: 6,
    enzymeOverrides: {
      HMGR: { expr: 280 },
      LDH: { isKO: true },
    },
  },
  lactate: {
    key: 'lactate',
    label: 'Lactate Overflow',
    description: 'Anaerobic lactate synthesis (220% LDH) with PDC+ADH knockout.',
    glucoseIn: 16,
    oxygen: 1.0,
    enzymeOverrides: {
      LDH: { expr: 220 },
      PDC_ADH: { isKO: true },
    },
  },
};

export function cloneInitialEnzymes(): EnzymeDef[] {
  return INITIAL_ENZYMES.map((e) => ({ ...e }));
}

export function resetEnzymesToBaseline(): EnzymeDef[] {
  return INITIAL_ENZYMES.map((e) => ({
    ...e,
    expr: 100,
    isKO: false,
  }));
}
