import { DedicatedPathwayId } from './pathwayViews';

export interface PathwayVisualMeta {
  pathwayId: DedicatedPathwayId;
  imageUrl: string;
  alt: string;
  galleryDescription: string;
  sourceTitle: string;
  author: string;
  license: string;
  commonsUrl: string;
  fallbackNodes: [string, string, string];
}

export interface PathwayAnalyticsContextMeta {
  pathwayTitle: string;
  keyOutputs: string;
  cofactorNote: string;
}

export const PATHWAY_VISUALS: Record<DedicatedPathwayId, PathwayVisualMeta> = {
  glycolysis: {
    pathwayId: 'glycolysis',
    imageUrl: '/pathways/glycolysis.png',
    alt: 'Scientific biochemical diagram of the ten-step glycolysis pathway converting glucose to pyruvate',
    galleryDescription: 'Breakdown of glucose to pyruvate producing ATP and NADH.',
    sourceTitle: 'Glycolysis metabolic pathway diagram',
    author: 'WYassineMrabet',
    license: 'CC BY-SA 3.0',
    commonsUrl: 'https://commons.wikimedia.org/wiki/File:Glycolysis.svg',
    fallbackNodes: ['Glucose', 'F1,6BP', 'Pyruvate'],
  },
  ppp: {
    pathwayId: 'ppp',
    imageUrl: '/pathways/ppp.png',
    alt: 'Scientific biochemical diagram of the oxidative and non-oxidative pentose phosphate pathway',
    galleryDescription: 'Generates NADPH and pentose sugars for nucleotide synthesis.',
    sourceTitle: 'Pentose phosphate pathway (English)',
    author: 'Pink Bee',
    license: 'CC BY-SA 4.0',
    commonsUrl:
      'https://commons.wikimedia.org/wiki/File:Pentose_phosphate_pathway_en.svg',
    fallbackNodes: ['G6P', 'Ribulose-5-P', 'Ribose-5-P'],
  },
  tca: {
    pathwayId: 'tca',
    imageUrl: '/pathways/tca.png',
    alt: 'Scientific cyclic biochemical diagram of the tricarboxylic acid (Krebs) cycle',
    galleryDescription:
      'Cyclic oxidation of acetyl-CoA powering cellular respiration.',
    sourceTitle: 'Citric acid cycle with aconitate',
    author: 'Narayanese',
    license: 'CC BY-SA 3.0',
    commonsUrl:
      'https://commons.wikimedia.org/wiki/File:Citric_acid_cycle_with_aconitate_2.svg',
    fallbackNodes: ['Acetyl-CoA', 'Citrate', 'Oxaloacetate'],
  },
  fermentation: {
    pathwayId: 'fermentation',
    imageUrl: '/pathways/fermentation.png',
    alt: 'Scientific biochemical diagram showing glucose fermentation branches to lactate, ethanol, acetate, and succinate',
    galleryDescription:
      'Anaerobic pathways regenerating NAD⁺ via ethanol or lactate.',
    sourceTitle: 'Overview of the biochemical pathways for fermentation of glucose',
    author: 'Timothy Hackmann (Frontiers in Microbiology)',
    license: 'CC BY-SA 4.0',
    commonsUrl:
      'https://commons.wikimedia.org/wiki/File:Overview_of_the_biochemical_pathways_for_fermentation_of_glucose.png',
    fallbackNodes: ['Pyruvate', 'Lactate / Ethanol', 'NAD⁺'],
  },
  terpene: {
    pathwayId: 'terpene',
    imageUrl: '/pathways/terpene.png',
    alt: 'Scientific biochemical diagram of the mevalonate pathway producing IPP, DMAPP, and isoprenoids',
    galleryDescription:
      'Mevalonate cascade converting acetyl-CoA into isoprenoid terpenes.',
    sourceTitle: 'Mevalonate pathway diagram',
    author: 'Sav_vas',
    license: 'CC0 Public Domain',
    commonsUrl: 'https://commons.wikimedia.org/wiki/File:Mevalonate_pathway.svg',
    fallbackNodes: ['Acetyl-CoA', 'Mevalonate', 'IPP / Terpenes'],
  },
  amino: {
    pathwayId: 'amino',
    imageUrl: '/pathways/amino.png',
    alt: 'Scientific metabolic map showing central carbon intermediates branching into amino acid biosynthesis',
    galleryDescription:
      'Nitrogen assimilation linking central precursors to amino acids.',
    sourceTitle: 'Amino acid biosynthesis overview',
    author: 'Pillsmarch',
    license: 'CC BY 4.0',
    commonsUrl:
      'https://commons.wikimedia.org/wiki/File:Amino_acid_biosynthesis.svg',
    fallbackNodes: ['3-PG / α-KG', 'Transamination', 'Amino Acids'],
  },
  fatty: {
    pathwayId: 'fatty',
    imageUrl: '/pathways/fatty.png',
    alt: 'Scientific biochemical cycle diagram of fatty acid biosynthesis from acetyl-CoA and malonyl-CoA to palmitate',
    galleryDescription:
      'Malonyl-CoA elongation synthesizing palmitate and cellular lipids.',
    sourceTitle: 'Fatty acid biosynthesis cycle',
    author: 'Boghog',
    license: 'CC0 Public Domain',
    commonsUrl:
      'https://commons.wikimedia.org/wiki/File:Fatty_acid_biosynthesis.svg',
    fallbackNodes: ['Acetyl-CoA', 'Malonyl-CoA', 'Palmitate'],
  },
};

export const PATHWAY_ANALYTICS_CONTEXT: Record<
  DedicatedPathwayId,
  PathwayAnalyticsContextMeta
> = {
  glycolysis: {
    pathwayTitle: 'Glycolysis Metrics',
    keyOutputs: 'Pyruvate pool, net ATP yield, and upstream carbon throughput.',
    cofactorNote: 'Generates cytosolic ATP & NADH powering downstream branches.',
  },
  ppp: {
    pathwayTitle: 'Pentose Phosphate Metrics',
    keyOutputs: 'Oxidative NADPH supply and pentose precursor partitioning.',
    cofactorNote: 'Supports anabolic terpene and fatty acid reduction reactions.',
  },
  tca: {
    pathwayTitle: 'TCA Cycle Metrics',
    keyOutputs: 'Mitochondrial ATP charge, biomass growth (μ), and NADH turnover.',
    cofactorNote: 'Requires sufficient dissolved oxygen to oxidize mitochondrial NADH.',
  },
  fermentation: {
    pathwayTitle: 'Fermentation Metrics',
    keyOutputs: 'Ethanol and lactate titers alongside cytosolic NAD⁺ recovery.',
    cofactorNote: 'Active under anaerobic conditions or high glucose overflow.',
  },
  terpene: {
    pathwayTitle: 'Terpene Biosynthesis Metrics',
    keyOutputs: 'Mevalonate-derived terpene titer and rate-limiting HMGR throughput.',
    cofactorNote: 'Consumes cytosolic acetyl-CoA, ATP, and NADPH equivalents.',
  },
  amino: {
    pathwayTitle: 'Amino Acid Biosynthesis Metrics',
    keyOutputs: 'Biomass growth rate (μ) coupled to 3-PG, Pyruvate, α-KG, and OAA.',
    cofactorNote: 'Balances central carbon precursor drain with cellular energy.',
  },
  fatty: {
    pathwayTitle: 'Fatty Acid Biosynthesis Metrics',
    keyOutputs: 'Malonyl-CoA formation via ACC1 and NADPH-driven acyl elongation.',
    cofactorNote: 'High ATP and NADPH demand competing with terpene biosynthesis.',
  },
};
