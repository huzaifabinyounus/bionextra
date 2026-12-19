import { NETWORK_METABOLITES, NETWORK_REACTIONS, NetworkReaction } from './networkData';
import { DedicatedPathwayId, PATHWAY_EXPLORER_CARDS } from './pathwayViews';

export type RegulatoryClassification = 'rate-limiting' | 'key-regulatory' | 'standard';

export interface EnzymeCatalogEntry {
  reactionId: string;
  pathwayId: DedicatedPathwayId;
  name: string;
  code: string;
  ec: string;
  ecNote?: string;
  reactionEquation: string;
  substrates: string[];
  products: string[];
  normalActivityPct: number;
  regulatoryRole: RegulatoryClassification;
  regulatoryBadgeTitle: string | null;
  regulatoryContextNote: string | null;
  referenceOrganism: string;
  biologicalFunction: string;
  regulatoryMechanism: string;
  knockoutConsequence: string;
  decreasedActivityConsequence: string;
  increasedActivityConsequence: string;
  parameterNote: string;
  isIllustrativeModel: boolean;
}

export interface PathwayEnzymeDatabaseMeta {
  pathwayId: DedicatedPathwayId;
  title: string;
  shortTitle: string;
  referenceOrganism: string;
  regulatoryOverview: string;
  enzymeCount: number;
}

export interface PathwayEnzymeDatabase extends PathwayEnzymeDatabaseMeta {
  enzymes: EnzymeCatalogEntry[];
}

interface CuratedEnzymeScience {
  ecDisplay?: string;
  ecNote?: string;
  regulatoryRole: RegulatoryClassification;
  regulatoryContextNote: string | null;
  referenceOrganism: string;
  biologicalFunction: string;
  regulatoryMechanism: string;
  knockoutConsequence: string;
  decreasedActivityConsequence: string;
  increasedActivityConsequence: string;
  parameterNote?: string;
}

const MET_NAME_BY_ID = new Map(NETWORK_METABOLITES.map((m) => [m.id, m.name]));
const RXN_BY_ID = new Map<string, NetworkReaction>(NETWORK_REACTIONS.map((r) => [r.id, r]));

const PATHWAY_DB_META: Record<
  DedicatedPathwayId,
  Omit<PathwayEnzymeDatabaseMeta, 'enzymeCount'>
> = {
  glycolysis: {
    pathwayId: 'glycolysis',
    title: 'Glycolysis',
    shortTitle: 'Glycolysis',
    referenceOrganism: 'Saccharomyces cerevisiae / Eukaryotic Cytosol (EMP Pathway)',
    regulatoryOverview:
      'Flux control is distributed across irreversible steps—primarily PFK-1 (main allosteric pacemaker), supported by Hexokinase and Pyruvate Kinase depending on energy charge and glucose availability.',
  },
  ppp: {
    pathwayId: 'ppp',
    title: 'Pentose Phosphate Pathway',
    shortTitle: 'Pentose Phosphate',
    referenceOrganism: 'Saccharomyces cerevisiae Cytosolic PPP Reference',
    regulatoryOverview:
      'Oxidative NADPH commitment is gated by G6PD in response to the NADP⁺/NADPH ratio, whereas non-oxidative carbon reshuffling steps are reversible and mass-action driven.',
  },
  tca: {
    pathwayId: 'tca',
    title: 'TCA Cycle (Krebs Cycle)',
    shortTitle: 'TCA Cycle',
    referenceOrganism: 'Eukaryotic Mitochondrial Matrix (S. cerevisiae / Mammalian Consensus)',
    regulatoryOverview:
      'Cycle throughput is controlled by Isocitrate Dehydrogenase (IDH3) as the primary allosteric pacemaker, coordinated with PDH entry, Citrate Synthase, and α-Ketoglutarate Dehydrogenase.',
  },
  fermentation: {
    pathwayId: 'fermentation',
    title: 'Fermentation',
    shortTitle: 'Fermentation',
    referenceOrganism: 'Engineered Mixed-Fermentation Chassis (Yeast PDC/ADH + Homolactic LDH)',
    regulatoryOverview:
      'Rate-limiting control is product-specific: Pyruvate Decarboxylase (PDC) commits carbon to alcoholic fermentation, whereas Lactate Dehydrogenase (LDH) governs homolactic flux under anaerobic NADH pressure.',
  },
  terpene: {
    pathwayId: 'terpene',
    title: 'Terpene Biosynthesis',
    shortTitle: 'Terpene Biosynthesis',
    referenceOrganism: 'Engineered Cytosolic Mevalonate (MVA) Variant (Yeast ERG / Heterologous TPS)',
    regulatoryOverview:
      'In this cytosolic Mevalonate (MVA) variant, HMG-CoA Reductase (tHMGR) is the classical rate-controlling enzyme (in bacterial/plastidial MEP pathways, DXS plays the analogous regulatory role).',
  },
  amino: {
    pathwayId: 'amino',
    title: 'Amino Acid Biosynthesis',
    shortTitle: 'Amino Acid Biosynthesis',
    referenceOrganism: 'Central Carbon–Nitrogen Assimilation Chassis (Illustrative Lumped Branches)',
    regulatoryOverview:
      'Control sits at the first committed, feedback-regulated enzyme of each branch (SerA for L-serine; GDH/GS-GOGAT and Aspartate Kinase for glutamate/aspartate).',
  },
  fatty: {
    pathwayId: 'fatty',
    title: 'Fatty Acid Biosynthesis',
    shortTitle: 'Fatty Acid Biosynthesis',
    referenceOrganism: 'Cytosolic De Novo Lipid Synthesis (Yeast / Eukaryotic FAS1/2 Reference)',
    regulatoryOverview:
      'Acetyl-CoA Carboxylase (ACC1) catalyzes the first committed, rate-limiting malonyl-CoA synthesis step under tight phosphorylation and acyl-CoA feedback control.',
  },
};

const CURATED_SCIENCE: Record<string, CuratedEnzymeScience> = {
  // 1. GLYCOLYSIS (10)
  HK1: {
    regulatoryRole: 'key-regulatory',
    regulatoryContextNote: 'Committed glucose phosphorylation entry gate',
    referenceOrganism: 'Saccharomyces cerevisiae (Hxk2 / Hxk1) cytosolic glycolysis',
    biologicalFunction:
      'Phosphorylates incoming D-glucose using ATP to produce Glucose-6-phosphate, trapping carbon intracellularly and creating a concentration gradient for uptake.',
    regulatoryMechanism:
      'Irreversible phosphorylation step; feedback-inhibited by Glucose-6-phosphate (mammalian hexokinases I–III) or Trehalose-6-phosphate (S. cerevisiae Hxk2).',
    knockoutConsequence:
      'Complete halt of glucose entry into both Glycolysis and the Pentose Phosphate Pathway; extracellular/intracellular Glucose accumulates while all downstream pools deplete.',
    decreasedActivityConsequence:
      'Throttles total carbon entry (1–99%), reducing G6P supply proportionally to both upper glycolysis and PPP without triggering an alternative hexose route in this model.',
    increasedActivityConsequence:
      'Raises initial glucose phosphorylation capacity (>100%), though total flux quickly becomes governed by downstream PFK-1 demand and glucose influx.',
  },
  PGI: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Pgi1) cytosolic EMP glycolysis',
    biologicalFunction:
      'Catalyzes the reversible aldose-ketose isomerization of Glucose-6-phosphate into Fructose-6-phosphate.',
    regulatoryMechanism:
      'Operates near thermodynamic equilibrium with no classic allosteric pacemaker control; flux direction responds dynamically to [G6P]/[F6P] mass action.',
    knockoutConsequence:
      'Blocks direct G6P → F6P conversion and triggers G6P accumulation; however, the non-oxidative Pentose Phosphate Pathway (G6PD → RPE → TKT/TAL) partially bypasses PGI to supply F6P and G3P.',
    decreasedActivityConsequence:
      'Slows direct hexose isomerization and diverts a higher share of G6P carbon through the Pentose Phosphate Pathway.',
    increasedActivityConsequence:
      'Accelerates rapid G6P ↔ F6P equilibration; rarely rate-limiting in wild-type central metabolism.',
  },
  PFK1: {
    regulatoryRole: 'rate-limiting',
    regulatoryContextNote: 'Primary glycolytic allosteric pacemaker',
    referenceOrganism: 'S. cerevisiae (Pfk1/Pfk2 hetero-octamer) / Eukaryotic EMP',
    biologicalFunction:
      'Catalyzes the ATP-dependent phosphorylation of Fructose-6-phosphate to Fructose-1,6-bisphosphate, committing hexose carbon irreversibly to glycolysis.',
    regulatoryMechanism:
      'Principal rate-limiting enzyme of glycolysis. Allosterically activated by Fructose-2,6-bisphosphate and AMP (low energy charge), and inhibited by high ATP and mitochondrial Citrate.',
    knockoutConsequence:
      'Blocks upper-to-lower glycolytic commitment at F6P → F1,6BP. G6P and F6P accumulate behind the block, F1,6BP and DHAP deplete, and only minor non-oxidative PPP recycling (R5P → G3P) sustains residual lower flux.',
    decreasedActivityConsequence:
      'Strongly restricts overall glycolytic throughput and ATP synthesis while redirecting excess G6P toward the Pentose Phosphate Pathway.',
    increasedActivityConsequence:
      'Relieves upper glycolytic commitment bottlenecks when ATP/citrate inhibition permits, increasing triose phosphate supply to Pyruvate Kinase.',
  },
  ALDO: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Fba1) Class II F1,6BP aldolase',
    biologicalFunction:
      'Cleaves six-carbon Fructose-1,6-bisphosphate into two interconvertible three-carbon triose phosphates: Glyceraldehyde-3-phosphate (G3P) and Dihydroxyacetone phosphate (DHAP).',
    regulatoryMechanism:
      'Near-equilibrium reversible cleavage governed primarily by substrate/product concentrations rather than allosteric effectors.',
    knockoutConsequence:
      'Eliminates direct cleavage of F1,6BP into DHAP and G3P; F1,6BP accumulates strongly, glycerol synthesis (GPD1) loses DHAP, and lower glycolysis depends strictly on PPP-derived G3P.',
    decreasedActivityConsequence:
      'Causes F1,6BP buildup and lowers triose phosphate delivery into GAPDH and glycerol redox balancing.',
    increasedActivityConsequence:
      'Clears F1,6BP rapidly into G3P and DHAP, yielding modest gains only if upstream PFK-1 supply is already elevated.',
  },
  TPI: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Tpi1) cytosolic triose isomerase',
    biologicalFunction:
      'Rapidly interconverts Dihydroxyacetone phosphate (DHAP) and Glyceraldehyde-3-phosphate (G3P) so both halves of glucose enter pay-off glycolysis.',
    regulatoryMechanism:
      'Diffusion-limited, near-equilibrium catalyst without classic allosteric control; partitions trioses between G3P oxidation and DHAP glycerol synthesis.',
    knockoutConsequence:
      'Halts conversion of DHAP into G3P, halving effective carbon yield per glucose into lower glycolysis while diverting accumulating DHAP toward Glycerol (GPD1).',
    decreasedActivityConsequence:
      'Increases DHAP pool relative to G3P, slightly elevating glycerol overflow during high NADH states.',
    increasedActivityConsequence:
      'Maintains rapid triose equilibration; negligible flux gain above normal 100% due to high basal catalytic efficiency.',
  },
  GAPDH: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Tdh1/2/3) cytosolic glycolysis',
    biologicalFunction:
      'Oxidizes and phosphorylates Glyceraldehyde-3-phosphate using NAD⁺ and inorganic phosphate (Pi) to form high-energy 1,3-Bisphosphoglycerate and cytosolic NADH.',
    regulatoryMechanism:
      'Coupled directly to cytosolic NAD⁺/NADH redox ratio and inorganic phosphate availability; sensitive to oxidative thiol modification and high NADH accumulation.',
    knockoutConsequence:
      'Interrupts entry into the ATP pay-off phase of glycolysis; all downstream intermediates (1,3-BPG through Pyruvate), fermentation products, and mitochondrial PDH inputs collapse.',
    decreasedActivityConsequence:
      'Throttles lower glycolytic ATP generation and limits cytosolic NADH supply, slowing both respiration and fermentation.',
    increasedActivityConsequence:
      'Enhances G3P oxidation capacity, particularly beneficial when NAD⁺ regeneration (via LDH, PDC+ADH, or respiration) prevents NADH stalling.',
  },
  PGK: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Pgk1) cytosolic glycolysis',
    biologicalFunction:
      'Transfers the high-energy acyl-phosphate from 1,3-Bisphosphoglycerate to ADP, generating the first substrate-level ATP molecule and 3-Phosphoglycerate.',
    regulatoryMechanism:
      'Reversible substrate-level phosphorylation controlled by [1,3-BPG]/[3-PG] and ADP/ATP mass-action ratios.',
    knockoutConsequence:
      'Blocks substrate-level ATP recovery from 1,3-BPG; 1,3-BPG accumulates, downstream 3-PG through Pyruvate deplete, and Serine/Alanine synthesis loses 3-PG.',
    decreasedActivityConsequence:
      'Creates a mid-payoff bottleneck reducing net ATP yield and 3-PG supply.',
    increasedActivityConsequence:
      'Drives rapid conversion of 1,3-BPG to 3-PG, pulling flux through GAPDH.',
  },
  PGAM: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Gpm1) cofactor-dependent phosphoglycerate mutase',
    biologicalFunction:
      'Relocates the phosphate ester from C3 to C2 of glycerate, converting 3-Phosphoglycerate into 2-Phosphoglycerate.',
    regulatoryMechanism:
      'Reversible isomerization operating near equilibrium; regulated minimally by mass action (2,3-BPG serves as catalytic primer).',
    knockoutConsequence:
      'Arrests lower glycolysis at 3-PG; 3-PG accumulates (available only for illustrative Ser/Ala synthesis) while 2-PG, PEP, and Pyruvate collapse.',
    decreasedActivityConsequence:
      'Slows 3-PG → 2-PG flux and lowers downstream PEP and Pyruvate generation.',
    increasedActivityConsequence:
      'Accelerates 3-PG equilibration with minimal global rate control unless severely depleted upstream.',
  },
  ENO: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Eno1/2) cytosolic enolase',
    biologicalFunction:
      'Dehydrates 2-Phosphoglycerate to Phosphoenolpyruvate (PEP), creating an enol-phosphate bond with very high phosphoryl-transfer potential.',
    regulatoryMechanism:
      'Reversible Mg²⁺-dependent dehydration without primary allosteric gating; inhibited experimentally by fluoride.',
    knockoutConsequence:
      'Prevents PEP synthesis; 2-PG accumulates while Pyruvate, ATP production at PYK, and anaplerotic PEP → Succinate (PEPC/FRD) all lose substrate.',
    decreasedActivityConsequence:
      'Reduces PEP pool size and downstream ATP generation at Pyruvate Kinase.',
    increasedActivityConsequence:
      'Increases 2-PG → PEP conversion capacity when upstream triose flux is high.',
  },
  PYK: {
    regulatoryRole: 'key-regulatory',
    regulatoryContextNote: 'Irreversible pay-off exit & F1,6BP feed-forward control',
    referenceOrganism: 'S. cerevisiae (Cdc19 / Pyk1) cytosolic glycolysis',
    biologicalFunction:
      'Transfers the phosphoryl group from PEP to ADP, producing Pyruvate and a second substrate-level ATP molecule.',
    regulatoryMechanism:
      'Key irreversible regulatory exit enzyme of glycolysis. Strongly feed-forward activated by Fructose-1,6-bisphosphate (F1,6BP) and inhibited by high ATP and L-alanine.',
    knockoutConsequence:
      'Accumulates PEP upstream and halts Pyruvate synthesis. All Pyruvate-dependent branches (Ethanol, Lactate, Acetate, PDH → TCA, Cytosolic Mevalonate) stop, while PEP → Succinate (PEPC/FRD) remains an active anaplerotic bypass.',
    decreasedActivityConsequence:
      'Builds up PEP and shifts flux slightly into anaplerotic PEP carboxylation while starving Pyruvate-consuming pathways.',
    increasedActivityConsequence:
      'Pulls PEP rapidly into Pyruvate and raises glycolytic ATP yield when PEP supply is abundant.',
  },

  // 2. PENTOSE PHOSPHATE PATHWAY (6)
  G6PD: {
    regulatoryRole: 'rate-limiting',
    regulatoryContextNote: 'Rate-limiting oxidative PPP NADPH gate',
    referenceOrganism: 'S. cerevisiae (Zwf1) / Mammalian G6PD cytosolic PPP',
    biologicalFunction:
      'Catalyzes the committed, NADP⁺-dependent oxidation of Glucose-6-phosphate in the oxidative PPP (lumped with 6-phosphogluconolactonase in this model to yield 6-Phosphogluconate and NADPH).',
    regulatoryMechanism:
      'Primary rate-limiting enzyme of the Pentose Phosphate Pathway. Tightly regulated by the cytosolic NADP⁺/NADPH ratio (strongly product-inhibited by NADPH and activated by NADP⁺ demand).',
    knockoutConsequence:
      'Shuts down the entire oxidative and downstream PPP in this network, depleting NADPH generation and Ribose-5-P synthesis while leaving main Glycolysis (via PGI) intact.',
    decreasedActivityConsequence:
      'Directly throttles oxidative PPP flux and cytosolic NADPH regeneration (limiting NADPH-intensive terpene and lipid synthesis).',
    increasedActivityConsequence:
      'Redirects additional G6P into oxidative NADPH production, supporting higher biosynthetic demand in Terpene (tHMGR) and Fatty Acid pathways.',
  },
  GND: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Gnd1/2) cytosolic oxidative PPP',
    biologicalFunction:
      'Catalyzes oxidative decarboxylation of 6-Phosphogluconate to Ribulose-5-phosphate, releasing CO₂ and a second cytosolic NADPH equivalent.',
    regulatoryMechanism:
      'Inhibited by rising NADPH and ATP; closely coupled to upstream G6PD supply.',
    knockoutConsequence:
      'Accumulates 6-Phosphogluconate and blocks Ribulose-5-phosphate, Ribose-5-P, Xylulose-5-P, and non-oxidative PPP recycling.',
    decreasedActivityConsequence:
      'Lowers second-step NADPH yield and causes 6-Phosphogluconate accumulation.',
    increasedActivityConsequence:
      'Prevents 6-Phosphogluconate buildup during high G6PD activity.',
  },
  RPI: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Rki1) non-oxidative PPP',
    biologicalFunction:
      'Reversibly isomerizes ketopentose Ribulose-5-phosphate into aldopentose Ribose-5-phosphate for nucleotide synthesis and transketolase rearrangement.',
    regulatoryMechanism:
      'Near-equilibrium isomerization governed by pentose phosphate demand and mass action.',
    knockoutConsequence:
      'Halts Ribose-5-phosphate formation and blocks the R5P → G3P return branch (TKT2), while the Xylulose-5-P → F6P branch remains active.',
    decreasedActivityConsequence:
      'Partitions more Ribulose-5-P toward Xylulose-5-P rather than Ribose-5-P.',
    increasedActivityConsequence:
      'Accelerates Ribulose-5-P ↔ Ribose-5-P equilibration toward nucleotide and TKT2 carbon return.',
  },
  RPE: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Rpe1) non-oxidative PPP',
    biologicalFunction:
      'Reversibly epimerizes Ribulose-5-phosphate at C3 to produce Xylulose-5-phosphate.',
    regulatoryMechanism:
      'Equilibrium enzyme controlled by pentose substrate/product pools.',
    knockoutConsequence:
      'Stops Xylulose-5-phosphate synthesis and shuts off the TKT/TAL return branch into F6P, eliminating the PPP bypass around PGI.',
    decreasedActivityConsequence:
      'Limits carbon return from PPP into Fructose-6-phosphate.',
    increasedActivityConsequence:
      'Facilitates rapid supply of Xylulose-5-P for transketolase carbon recycling.',
  },
  TKT_F6P: {
    ecDisplay: '2.2.1.1 / 2.2.1.2',
    ecNote: 'Lumped Transketolase (EC 2.2.1.1) and Transaldolase (EC 2.2.1.2) return route',
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Tkl1/2 + Tal1) non-oxidative PPP',
    biologicalFunction:
      'Transfers two- and three-carbon ketol units across pentose intermediates to recycle Xylulose-5-phosphate back into glycolytic Fructose-6-phosphate.',
    regulatoryMechanism:
      'Thiamine pyrophosphate (TPP)-dependent reversible carbon rearrangement operating near equilibrium.',
    knockoutConsequence:
      'Accumulates Xylulose-5-P and removes the PPP bypass to F6P (making any PGI knockout non-bypassable at F6P).',
    decreasedActivityConsequence:
      'Slows pentose-to-F6P recycling and raises Xylulose-5-P concentration.',
    increasedActivityConsequence:
      'Improves non-oxidative carbon recovery back into upper glycolysis.',
  },
  TKT_G3P: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Tkl1/2) non-oxidative PPP',
    biologicalFunction:
      'Transfers a C2 unit from Ribose-5-P/ketol donors to produce Glyceraldehyde-3-phosphate (G3P), linking PPP directly to lower glycolysis.',
    regulatoryMechanism:
      'TPP-dependent reversible reaction governed by intracellular R5P and G3P concentrations.',
    knockoutConsequence:
      'Accumulates Ribose-5-P and closes the direct PPP → G3P carbon return route.',
    decreasedActivityConsequence:
      'Reduces G3P return flux from pentose sugars while elevating R5P.',
    increasedActivityConsequence:
      'Enhances carbon recovery from Ribose-5-P into lower glycolysis.',
  },

  // 3. TCA CYCLE (9)
  PDH: {
    regulatoryRole: 'key-regulatory',
    regulatoryContextNote: 'Irreversible mitochondrial acetyl-CoA entry gate',
    referenceOrganism: 'S. cerevisiae (Pda1/Pdb1/Lat1/Lpd1) mitochondrial PDH complex',
    biologicalFunction:
      'Oxidatively decarboxylates mitochondrial Pyruvate (imported via MPC) to Acetyl-CoA, generating NADH and CO₂ to fuel the TCA cycle.',
    regulatoryMechanism:
      'Key irreversible regulatory gate controlled by product inhibition (Acetyl-CoA, NADH), oxygen/respiration status (downregulated under anaerobic conditions), and covalent phosphorylation by PDK/PDP.',
    knockoutConsequence:
      'Severs glycolysis from mitochondrial respiration. Mitochondrial Acetyl-CoA depletes, the entire TCA cycle shuts down, ATP drops to cytosolic glycolysis levels, and cytosolic Pyruvate diverts toward Ethanol, Lactate, or Terpene branches.',
    decreasedActivityConsequence:
      'Restricts oxidative TCA respiration and mitochondrial ATP yield, redirecting Pyruvate into overflow fermentation.',
    increasedActivityConsequence:
      'Pulls more Pyruvate into mitochondria under aerobic conditions, elevating TCA flux and cellular ATP charge.',
  },
  CS: {
    regulatoryRole: 'key-regulatory',
    regulatoryContextNote: 'Committed TCA cycle condensation step',
    referenceOrganism: 'S. cerevisiae (Cit1) mitochondrial Citrate Synthase',
    biologicalFunction:
      'Condenses two-carbon Acetyl-CoA with four-carbon Oxaloacetate to form six-carbon Citrate and release CoA-SH.',
    regulatoryMechanism:
      'Key irreversible entry control point of the TCA ring; inhibited by high ATP, NADH, Succinyl-CoA, and Citrate, and governed by mitochondrial Oxaloacetate availability.',
    knockoutConsequence:
      'Stops TCA cycle entry completely; mitochondrial Acetyl-CoA builds up while Citrate and all downstream TCA intermediates collapse, lowering oxidative ATP production.',
    decreasedActivityConsequence:
      'Throttles TCA entry flux and reduces mitochondrial NADH/FADH2 generation.',
    increasedActivityConsequence:
      'Accelerates Acetyl-CoA entry into Citrate when PDH supply and Oxaloacetate are sufficient.',
  },
  ACO: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Aco1) / Mitochondrial Aconitase (ACO2)',
    biologicalFunction:
      'Catalyzes reversible stereospecific isomerization of Citrate to Isocitrate via cis-aconitate using an iron-sulfur [4Fe–4S] cluster.',
    regulatoryMechanism:
      'Reversible equilibrium step without primary allosteric regulation; sensitive to reactive oxygen species (ROS) damaging the [4Fe–4S] cluster.',
    knockoutConsequence:
      'Causes mitochondrial Citrate accumulation and blocks Isocitrate formation, shutting down downstream TCA oxidation (IDH → MDH) and oxidative ATP synthesis.',
    decreasedActivityConsequence:
      'Elevates Citrate levels while restricting Isocitrate supply to IDH.',
    increasedActivityConsequence:
      'Rapidly equilibrates Citrate into Isocitrate with minimal control gain unless previously oxidized/damaged.',
  },
  IDH: {
    regulatoryRole: 'rate-limiting',
    regulatoryContextNote: 'Primary allosteric pacemaker of the TCA cycle',
    referenceOrganism: 'S. cerevisiae (Idh1/Idh2) / Eukaryotic NAD⁺-dependent IDH3',
    biologicalFunction:
      'Catalyzes the oxidative decarboxylation of Isocitrate to α-Ketoglutarate, producing the first cycle NADH and releasing CO₂.',
    regulatoryMechanism:
      'Primary rate-limiting pacemaker of the TCA cycle. Allosterically activated by ADP (and Ca²⁺ in mammals) signaling energy demand, and strongly inhibited by ATP and NADH.',
    knockoutConsequence:
      'Halts the TCA cycle mid-oxidative phase: Citrate and Isocitrate accumulate upstream, while α-Ketoglutarate through Oxaloacetate deplete, blocking mitochondrial NADH/GTP/FADH2 synthesis and amino acid α-KG precursor supply.',
    decreasedActivityConsequence:
      'Acts as a direct TCA throttle, causing Isocitrate/Citrate buildup and lowering respiratory ATP charge.',
    increasedActivityConsequence:
      'Relieves the classical TCA bottleneck when upstream Citrate/Isocitrate supply and NAD⁺ are available, boosting respiratory ATP and α-KG output.',
  },
  OGDH: {
    regulatoryRole: 'key-regulatory',
    regulatoryContextNote: 'Irreversible NADH-yielding TCA control point',
    referenceOrganism: 'S. cerevisiae (Kgd1/Kgd2/Lpd1) α-Ketoglutarate Dehydrogenase',
    biologicalFunction:
      'Oxidatively decarboxylates α-Ketoglutarate with CoA and NAD⁺ to form high-energy Succinyl-CoA, NADH, and CO₂.',
    regulatoryMechanism:
      'Irreversible key regulatory multienzyme complex strongly inhibited by its products (Succinyl-CoA and NADH) and high ATP/ADP ratio.',
    knockoutConsequence:
      'Accumulates α-Ketoglutarate (which remains accessible for Glutamate synthesis) while halting Succinyl-CoA, GTP/ATP (SCS), and succinate-to-oxaloacetate cycle regeneration.',
    decreasedActivityConsequence:
      'Slows lower TCA turnover, raising α-Ketoglutarate pools while lowering GTP/ATP and FADH2 output.',
    increasedActivityConsequence:
      'Speeds α-Ketoglutarate oxidation into Succinyl-CoA when NAD⁺ and CoA are abundant.',
  },
  SUCLG: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Lsc1/Lsc2) / Mammalian SUCLG',
    biologicalFunction:
      'Cleaves the high-energy thioester bond of Succinyl-CoA coupled to GDP/ADP phosphorylation, yielding Succinate and GTP/ATP.',
    regulatoryMechanism:
      'Reversible substrate-level phosphorylation governed by Succinyl-CoA, GDP/GTP, and Pi levels.',
    knockoutConsequence:
      'Blocks substrate-level GTP/ATP generation inside the TCA cycle, accumulates Succinyl-CoA, and arrests Succinate → Fumarate → Malate → Oxaloacetate regeneration.',
    decreasedActivityConsequence:
      'Reduces mitochondrial GTP/ATP synthesis and bottlenecks cycle completion.',
    increasedActivityConsequence:
      'Accelerates Succinyl-CoA turnover into Succinate.',
  },
  SDH: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Sdh1–4) / Mitochondrial Complex II',
    biologicalFunction:
      'Oxidizes Succinate to Fumarate using FAD, directly feeding electrons via ubiquinone into the mitochondrial electron transport chain.',
    regulatoryMechanism:
      'Embedded inner-membrane respiratory complex regulated by Oxaloacetate competitive inhibition and cellular succinate/fumarate redox state.',
    knockoutConsequence:
      'Accumulates Succinate, eliminates Complex II FADH2 electron input, and blocks Fumarate, Malate, and Oxaloacetate regeneration.',
    decreasedActivityConsequence:
      'Raises Succinate levels and reduces respiratory ATP contribution from Complex II.',
    increasedActivityConsequence:
      'Increases succinate oxidation when Succinate supply from SUCLG is high.',
  },
  FH: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Fum1) mitochondrial Fumarase',
    biologicalFunction:
      'Catalyzes stereospecific hydration of Fumarate to L-Malate.',
    regulatoryMechanism:
      'Near-equilibrium reversible hydration without allosteric pacemaker gating.',
    knockoutConsequence:
      'Causes Fumarate accumulation and depletes mitochondrial Malate and Oxaloacetate, stalling Citrate Synthase turnover.',
    decreasedActivityConsequence:
      'Slows Fumarate clearance and reduces Malate regeneration.',
    increasedActivityConsequence:
      'Rapidly equilibrates Fumarate to Malate with minimal rate-controlling effect.',
  },
  MDH: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Mdh1) mitochondrial Malate Dehydrogenase',
    biologicalFunction:
      'Oxidizes L-Malate using NAD⁺ to regenerate Oxaloacetate and produce the final NADH of the TCA cycle.',
    regulatoryMechanism:
      'Thermodynamically unfavorable standard ΔG°′ pulled strongly forward by Citrate Synthase consumption of Oxaloacetate and regulated by NADH/NAD⁺ ratio.',
    knockoutConsequence:
      'Accumulates Malate and depletes mitochondrial Oxaloacetate, preventing Citrate Synthase condensation from closing the catalytic cycle.',
    decreasedActivityConsequence:
      'Limits Oxaloacetate regeneration and reduces final NADH yield.',
    increasedActivityConsequence:
      'Maintains abundant Oxaloacetate acceptor pool for Citrate Synthase.',
  },

  // 4. FERMENTATION (5)
  GPD1: {
    ecDisplay: '1.1.1.8 / 3.1.3.21',
    ecNote: 'Sequential Glycerol-3-P Dehydrogenase (EC 1.1.1.8) + Glycerol-3-phosphatase (EC 3.1.3.21)',
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Gpd1/2 + Gpp1/2) cytosolic glycerol redox valve',
    biologicalFunction:
      'Reduces DHAP to Glycerol-3-phosphate (consuming NADH) and dephosphorylates it to secreted Glycerol, acting as a cytosolic redox sink.',
    regulatoryMechanism:
      'Induced under osmotic stress (HOG pathway) and elevated cytosolic NADH/NAD⁺ ratios when respiratory or ethanologenic NAD⁺ regeneration is insufficient.',
    knockoutConsequence:
      'Eliminates glycerol byproduct formation and preserves more triose carbon for lower glycolysis/ethanol, though cells lose an anaerobic NADH safety valve.',
    decreasedActivityConsequence:
      'Reduces glycerol carbon loss while retaining higher glycolytic flux toward Pyruvate.',
    increasedActivityConsequence:
      'Diverts extra DHAP into Glycerol, consuming cytosolic NADH and lowering carbon yield to Ethanol/Terpenes.',
  },
  FRD_SUCC: {
    ecDisplay: '4.1.1.31 / 1.3.5.4',
    ecNote: 'Lumped anaerobic PEP Carboxylase (EC 4.1.1.31) -> Reductive TCA -> Fumarate Reductase (EC 1.3.5.4)',
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'Engineered Mixed-Acid Bacterial/Yeast Anaplerotic Succinate Branch',
    biologicalFunction:
      'Fixes CO₂ onto PEP and sequentially reduces oxaloacetate/fumarate to secrete Succinate while re-oxidizing 2 NADH.',
    regulatoryMechanism:
      'Activated under anaerobic fermentation conditions and rising PEP pools (for instance when Pyruvate Kinase is throttled or knocked out).',
    knockoutConsequence:
      'Stops fermentative Succinate export while redirecting PEP strictly toward Pyruvate Kinase (if active).',
    decreasedActivityConsequence:
      'Conserves PEP for Pyruvate Kinase and lowers succinate byproduct formation.',
    increasedActivityConsequence:
      'Pulls PEP into secreted Succinate (even bypassing PYK knockouts) and regenerates NAD⁺ anaerobically.',
  },
  LDH: {
    regulatoryRole: 'rate-limiting',
    regulatoryContextNote: 'Key regulatory control for homolactic fermentation',
    referenceOrganism: 'Homolactic Bacteria / Mammalian Lactate Fermentation Reference (LDH-A)',
    biologicalFunction:
      'Directly reduces Pyruvate to L-Lactate while oxidizing cytosolic NADH back to NAD⁺ in a single step.',
    regulatoryMechanism:
      'Rate-controlling enzyme of homolactic fermentation. Competes with PDC and PDH at the Pyruvate hub; stimulated by high NADH/NAD⁺ and F1,6BP in bacterial LDHs.',
    knockoutConsequence:
      'Eliminates Lactate secretion (0.00 mmol/h) without blocking Glycolysis, Ethanol (PDC+ADH), TCA Cycle, or Terpene routes—a classic metabolic engineering deletion to purify biofuel/terpene yields.',
    decreasedActivityConsequence:
      'Reduces unwanted Lactate byproduct drain and leaves more Pyruvate for Ethanol or Mevalonate synthesis.',
    increasedActivityConsequence:
      'Accelerates Lactate overflow and NADH re-oxidation at the expense of Ethanol and Terpene titers.',
  },
  PDC_ADH: {
    ecDisplay: '4.1.1.1 / 1.1.1.1',
    ecNote: 'Coupled Pyruvate Decarboxylase (EC 4.1.1.1) + Alcohol Dehydrogenase (EC 1.1.1.1)',
    regulatoryRole: 'rate-limiting',
    regulatoryContextNote: 'Key regulatory control (PDC) for alcoholic fermentation',
    referenceOrganism: 'Saccharomyces cerevisiae (Pdc1/5/6 + Adh1) Ethanologenic Fermentation',
    biologicalFunction:
      'Decarboxylates Pyruvate to acetaldehyde + CO₂ (via rate-controlling PDC) and reduces acetaldehyde to secreted Ethanol using NADH (via ADH).',
    regulatoryMechanism:
      'Pyruvate Decarboxylase (PDC) is the rate-controlling commitment step of alcoholic fermentation, exhibiting cooperative activation by Pyruvate and strong upregulation under anaerobic conditions.',
    knockoutConsequence:
      'Stops Ethanol synthesis completely while Pyruvate routes through LDH (Lactate), POX/ALD (Acetate), PDH (TCA), and Acetyl-CoA (Terpene).',
    decreasedActivityConsequence:
      'Throttles Ethanol titer and slows anaerobic NAD⁺ recycling unless compensated by LDH or GPD1.',
    increasedActivityConsequence:
      'Drives high-titer Ethanol fermentation, especially when coupled with anaerobic conditions and LDH deletion.',
  },
  ALD_ACE: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae / E. coli Overflow Acetate Route (Ald6 / PoxB)',
    biologicalFunction:
      'Converts pyruvate/acetaldehyde overflow into secreted Acetate, generating cytosolic reducing equivalents.',
    regulatoryMechanism:
      'Driven by high glycolytic Pyruvate overflow exceeding mitochondrial respiratory capacity.',
    knockoutConsequence:
      'Eliminates Acetate overflow byproduct while preserving Pyruvate for Ethanol, Lactate, TCA, and Terpenes.',
    decreasedActivityConsequence:
      'Reduces Acetate byproduct accumulation and carbon waste.',
    increasedActivityConsequence:
      'Diverts additional Pyruvate into Acetate secretion.',
  },

  // 5. TERPENE BIOSYNTHESIS (9)
  ACL_ACS: {
    ecDisplay: '4.1.1.1 / 6.2.1.1',
    ecNote: 'Cytosolic PDH-bypass (PDC/ALD/ACS, EC 6.2.1.1)',
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae Cytosolic PDH-Bypass (Ald6 + Acs1/Acs2)',
    biologicalFunction:
      'Supplies cytosolic Acetyl-CoA from Pyruvate using ATP and CoA-SH to feed the engineered mevalonate and fatty acid pathways.',
    regulatoryMechanism:
      'Controlled by cytosolic ATP/CoA availability and acetyl-CoA synthetase acetylation state (often engineered via S. enterica Acs L641P for deregulated flux).',
    knockoutConsequence:
      'Depletes cytosolic Acetyl-CoA, halting both downstream Mevalonate Terpene synthesis and de novo Fatty Acid synthesis while sparing mitochondrial TCA respiration.',
    decreasedActivityConsequence:
      'Limits cytosolic Acetyl-CoA supply, starving both Terpene and Fatty Acid precursors.',
    increasedActivityConsequence:
      'Expands cytosolic Acetyl-CoA availability for ACAT/HMGS and ACC1.',
  },
  ACAT: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae ERG10 Cytosolic Acetyl-CoA Acetyltransferase',
    biologicalFunction:
      'Condenses two molecules of cytosolic Acetyl-CoA into Acetoacetyl-CoA, releasing CoA-SH.',
    regulatoryMechanism:
      'Thermodynamically reversible Claisen condensation driven forward by rapid HMGS consumption of Acetoacetyl-CoA.',
    knockoutConsequence:
      'Accumulates cytosolic Acetyl-CoA (favoring Fatty Acid synthesis if ACC1 is active) and blocks the entire Mevalonate → Terpene cascade.',
    decreasedActivityConsequence:
      'Reduces Acetoacetyl-CoA delivery into HMG-CoA synthesis.',
    increasedActivityConsequence:
      'Pulls cytosolic Acetyl-CoA efficiently into the upper Mevalonate pathway.',
  },
  HMGS: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae ERG13 / Engineered HMG-CoA Synthase',
    biologicalFunction:
      'Condenses Acetoacetyl-CoA with a third Acetyl-CoA molecule to form 3-hydroxy-3-methylglutaryl-CoA (HMG-CoA).',
    regulatoryMechanism:
      'Irreversible condensation coupled directly to ACAT flux and cytosolic Acetyl-CoA concentration.',
    knockoutConsequence:
      'Causes Acetoacetyl-CoA accumulation and prevents HMG-CoA formation, silencing tHMGR and all downstream terpene synthesis.',
    decreasedActivityConsequence:
      'Throttles HMG-CoA supply to tHMGR.',
    increasedActivityConsequence:
      'Pushes more Acetoacetyl-CoA toward tHMGR, preventing upstream reversal.',
  },
  HMGR: {
    regulatoryRole: 'rate-limiting',
    regulatoryContextNote: 'MVA pathway pacemaker (analogous to DXS in MEP variant)',
    referenceOrganism: 'Engineered Truncated Yeast tHMGR1 (Cytosolic Mevalonate Variant)',
    biologicalFunction:
      'Reduces HMG-CoA to Mevalonate using 2 NADPH, serving as the committed rate-limiting step of the cytosolic Mevalonate (MVA) terpene pathway.',
    regulatoryMechanism:
      'Canonical rate-limiting pacemaker of the MVA pathway. Native full-length HMGR undergoes ER membrane sterol-regulated degradation; truncated tHMGR removes feedback ubiquitination, leaving NADPH and HMG-CoA supply as kinetic limits. (In bacterial/plastidial MEP pathways, DXS is the corresponding rate-limiting enzyme.)',
    knockoutConsequence:
      'Completely shuts down Mevalonate, IPP, DMAPP, and Terpene synthesis, causing HMG-CoA accumulation while sparing native Glycolysis, TCA, and Fermentation.',
    decreasedActivityConsequence:
      'Sharp drop in Mevalonate flux and final Terpene titer with HMG-CoA buildup upstream.',
    increasedActivityConsequence:
      'Significantly boosts Mevalonate and Terpene production until constrained by cytosolic NADPH (from PPP G6PD), ATP, or cytosolic Acetyl-CoA supply.',
  },
  MVK: {
    regulatoryRole: 'key-regulatory',
    regulatoryContextNote: 'Secondary MVA feedback-inhibited step (FPP/GPP)',
    referenceOrganism: 'S. cerevisiae ERG12 Mevalonate Kinase',
    biologicalFunction:
      'Phosphorylates Mevalonate at the C5 hydroxyl using ATP to produce Mevalonate-5-phosphate.',
    regulatoryMechanism:
      'Subject to potent competitive feedback inhibition by downstream prenyl diphosphates (GPP, FPP) in native yeast/eukaryotic hosts when overexpressed tHMGR increases flux.',
    knockoutConsequence:
      'Causes Mevalonate accumulation and blocks Mevalonate-5-P, IPP, DMAPP, and final Terpene generation.',
    decreasedActivityConsequence:
      'Creates a mid-MVA bottleneck accumulating Mevalonate.',
    increasedActivityConsequence:
      'Relieves feedback bottleneck downstream of tHMGR so Mevalonate converts smoothly into prenyl diphosphates.',
  },
  PMK: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae ERG8 Phosphomevalonate Kinase',
    biologicalFunction:
      'Catalyzes the second ATP-dependent phosphorylation, converting Mevalonate-5-phosphate to Mevalonate-5-diphosphate.',
    regulatoryMechanism:
      'Governed primarily by ATP/ADP ratio and Mevalonate-5-phosphate availability.',
    knockoutConsequence:
      'Accumulates Mevalonate-5-phosphate and halts IPP/DMAPP/Terpene formation.',
    decreasedActivityConsequence:
      'Slows conversion of Mevalonate-5-P to Mevalonate-5-PP.',
    increasedActivityConsequence:
      'Prevents Mevalonate-5-P accumulation during high tHMGR/MVK overexpression.',
  },
  MVD: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae ERG19 / MVD1 Mevalonate Diphosphate Decarboxylase',
    biologicalFunction:
      'Catalyzes ATP-dependent decarboxylation and dehydration of Mevalonate-5-diphosphate into universal C5 isoprene unit IPP (+ CO₂ + ADP).',
    regulatoryMechanism:
      'Irreversible committed step driven by ATP hydrolysis; no strong allosteric feedback.',
    knockoutConsequence:
      'Accumulates Mevalonate-5-PP and prevents IPP, DMAPP, and Terpene formation.',
    decreasedActivityConsequence:
      'Limits IPP formation while raising Mevalonate-5-PP concentration.',
    increasedActivityConsequence:
      'Accelerates IPP generation when upstream kinase flux is elevated.',
  },
  IDI: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae IDI1 Isopentenyl-diphosphate Delta-isomerase',
    biologicalFunction:
      'Reversibly isomerizes IPP into its electrophilic allylic isomer DMAPP, setting the IPP:DMAPP stoichiometry required by prenyltransferases.',
    regulatoryMechanism:
      'Equilibrium isomerase; overexpression is commonly used in metabolic engineering to balance the 1:1 / 2:1 IPP:DMAPP starter ratio for sesquiterpenes and monoterpenes.',
    knockoutConsequence:
      'Accumulates IPP and blocks DMAPP generation in the linear MVA branch, stopping downstream Terpene Synthase activity.',
    decreasedActivityConsequence:
      'Starves DMAPP primer availability for prenyl chain elongation.',
    increasedActivityConsequence:
      'Eliminates IPP ↔ DMAPP equilibration bottlenecks for Terpene Synthases.',
  },
  TPS: {
    ecDisplay: '4.2.3.x (Terpene Synthase family)',
    ecNote: 'Family-level EC (exact 4th digit depends on target mono-/sesquiterpene product)',
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'Heterologous Prenyltransferase (GPPS/FPPS) + Plant/Microbial TPS',
    biologicalFunction:
      'Condenses prenyl diphosphate precursors (DMAPP/IPP) and cyclizes them into volatile/exported monoterpene or sesquiterpene target products.',
    regulatoryMechanism:
      'Irreversible PPi-releasing cyclization driven by prenyl diphosphate supply; product toxicity or poor expression can cause upstream IPP/DMAPP toxicity.',
    knockoutConsequence:
      'Eliminates final Terpene product synthesis while accumulating prenyl diphosphates (DMAPP/IPP).',
    decreasedActivityConsequence:
      'Caps final Terpene titer and causes prenyl diphosphate accumulation upstream.',
    increasedActivityConsequence:
      'Acts as a terminal metabolic pull, maximizing Terpene conversion when MVA flux is boosted.',
  },

  // 6. AMINO ACID BIOSYNTHESIS (2 Illustrative Lumped Branches)
  SER_ALA_SYN: {
    ecDisplay: '1.1.1.95 (SerA) / 2.6.1.2 (ALT)',
    ecNote: 'Lumped illustrative reaction combining 3-PG -> Serine (SerA committed step) and Pyruvate -> Alanine (ALT)',
    regulatoryRole: 'key-regulatory',
    regulatoryContextNote: 'Committed SerA step feedback-inhibited by L-serine',
    referenceOrganism: 'Illustrative Lumped Model (SerA/PHGDH + Alanine Transaminase)',
    biologicalFunction:
      'Routes glycolytic 3-Phosphoglycerate and Pyruvate into cytosolic L-serine and L-alanine biomass amino acid pools using assimilated nitrogen.',
    regulatoryMechanism:
      'In the Serine branch, the first committed enzyme 3-Phosphoglycerate Dehydrogenase (SerA/PHGDH, EC 1.1.1.95) is classically allosterically feedback-inhibited by L-serine. In the Alanine branch, ALT (EC 2.6.1.2) operates near equilibrium without classic end-product inhibition.',
    knockoutConsequence:
      'Stops illustrative Serine/Alanine synthesis from 3-PG and Pyruvate while sparing carbon for lower glycolysis and pyruvate fermentation/respiration.',
    decreasedActivityConsequence:
      'Reduces Ser/Ala biomass drain and leaves slightly more 3-PG/Pyruvate in central carbon metabolism.',
    increasedActivityConsequence:
      'Draws more glycolytic 3-PG and Pyruvate toward amino acid biomass pools.',
    parameterNote:
      'Kinetic Vmax/Km parameters for this combined Ser/Ala branch are model abstractions; individual enzyme-level constants vary by organism.',
  },
  GLU_ASP_SYN: {
    ecDisplay: '1.4.1.2 (GDH) / 2.6.1.1 (AAT)',
    ecNote: 'Lumped illustrative reaction combining α-KG -> Glutamate (GDH) and OAA -> Aspartate (AAT)',
    regulatoryRole: 'key-regulatory',
    regulatoryContextNote: 'Nitrogen assimilation gate (GDH / GS-GOGAT) & Asp branch',
    referenceOrganism: 'Illustrative Lumped Model (Glutamate Dehydrogenase + Aspartate Transaminase)',
    biologicalFunction:
      'Assimilates NH₄⁺ using NADPH onto TCA intermediates α-Ketoglutarate and Oxaloacetate to produce Glutamate and Aspartate nitrogen donors.',
    regulatoryMechanism:
      'Glutamate Dehydrogenase (GDH) and the parallel GS-GOGAT cycle respond sensitively to cellular nitrogen status, α-Ketoglutarate/glutamine ratio, and NADPH availability; Aspartate Kinase (immediately downstream of AAT) mediates aspartate-family feedback regulation.',
    knockoutConsequence:
      'Interrupts illustrative Glutamate/Aspartate assimilation from TCA intermediates while leaving the core TCA cycle ring uninterrupted.',
    decreasedActivityConsequence:
      'Lowers amino acid biomass synthesis from α-KG and Oxaloacetate.',
    increasedActivityConsequence:
      'Increases TCA carbon and NADPH pull toward Glutamate/Aspartate biomass pools.',
    parameterNote:
      'Kinetic Vmax/Km parameters for this combined Glu/Asp branch are model abstractions.',
  },

  // 7. FATTY ACID BIOSYNTHESIS (2 Illustrative Steps)
  ACC1: {
    regulatoryRole: 'rate-limiting',
    regulatoryContextNote: 'First committed & rate-limiting lipid synthesis step',
    referenceOrganism: 'S. cerevisiae (Acc1) / Eukaryotic Cytosolic Fatty Acid Initiation',
    biologicalFunction:
      'Catalyzes the biotin- and ATP-dependent carboxylation of cytosolic Acetyl-CoA with bicarbonate (HCO₃⁻) to form Malonyl-CoA.',
    regulatoryMechanism:
      'Primary rate-limiting and committed enzyme of de novo fatty acid biosynthesis. Activated allosterically by Citrate; inhibited by long-chain fatty acyl-CoAs and inhibitory phosphorylation by AMPK / yeast Snf1 kinase during energy stress.',
    knockoutConsequence:
      'Eliminates Malonyl-CoA formation and shuts down downstream Fatty Acid Synthase (FAS1/2) lipid production while freeing cytosolic Acetyl-CoA for the Mevalonate/Terpene pathway.',
    decreasedActivityConsequence:
      'Reduces Malonyl-CoA and lipid carbon drain, a standard engineering strategy to boost cytosolic Acetyl-CoA availability for Terpene production.',
    increasedActivityConsequence:
      'Strongly increases Malonyl-CoA production and competes directly with ACAT/HMGS for cytosolic Acetyl-CoA.',
    parameterNote:
      'Illustrative module Vmax/Km values represent simplified cytosolic lipid demand.',
  },
  FAS1: {
    regulatoryRole: 'standard',
    regulatoryContextNote: null,
    referenceOrganism: 'S. cerevisiae (Fas1/Fas2) Cytosolic Type I Fatty Acid Synthase',
    biologicalFunction:
      'Sequentially elongates Malonyl-CoA extender units into C16 Palmitate and acyl lipids through iterative condensation and NADPH-dependent reductions (14 NADPH per palmitate).',
    regulatoryMechanism:
      'Tightly coupled to Malonyl-CoA supply from ACC1 and cytosolic NADPH availability (from PPP G6PD/GND); modulated transcriptionally by lipid demand.',
    knockoutConsequence:
      'Accumulates Malonyl-CoA and halts Palmitate / acyl-lipid formation while conserving substantial cytosolic NADPH.',
    decreasedActivityConsequence:
      'Bottlenecks lipid elongation, causing Malonyl-CoA buildup and sparing NADPH.',
    increasedActivityConsequence:
      'Rapidly consumes Malonyl-CoA and NADPH toward Palmitate synthesis when ACC1 is active.',
    parameterNote:
      'Illustrative module Vmax/Km values represent simplified multi-cycle FAS kinetics.',
  },
};

function buildReactionEquation(rxn: NetworkReaction): string {
  const fromName = MET_NAME_BY_ID.get(rxn.from) ?? rxn.from;
  const secFrom = rxn.secondaryFrom
    ? ` + ${MET_NAME_BY_ID.get(rxn.secondaryFrom) ?? rxn.secondaryFrom}`
    : '';
  const cofIn = rxn.cofactorIn ? ` + ${rxn.cofactorIn}` : '';

  const toName = MET_NAME_BY_ID.get(rxn.to) ?? rxn.to;
  const secTo = rxn.secondaryTo
    ? ` + ${MET_NAME_BY_ID.get(rxn.secondaryTo) ?? rxn.secondaryTo}`
    : '';
  const cofOut = rxn.cofactorOut ? ` + ${rxn.cofactorOut}` : '';

  const arrow = rxn.reversible ? ' ⇄ ' : ' → ';
  return `${fromName}${secFrom}${cofIn}${arrow}${toName}${secTo}${cofOut}`;
}

const ALL_ENTRIES: EnzymeCatalogEntry[] = NETWORK_REACTIONS.map((rxn) => {
  const science = CURATED_SCIENCE[rxn.id];
  const fromName = MET_NAME_BY_ID.get(rxn.from) ?? rxn.from;
  const toName = MET_NAME_BY_ID.get(rxn.to) ?? rxn.to;
  const substrates = [
    fromName,
    ...(rxn.secondaryFrom ? [MET_NAME_BY_ID.get(rxn.secondaryFrom) ?? rxn.secondaryFrom] : []),
    ...(rxn.cofactorIn ? [rxn.cofactorIn] : []),
  ];
  const products = [
    toName,
    ...(rxn.secondaryTo ? [MET_NAME_BY_ID.get(rxn.secondaryTo) ?? rxn.secondaryTo] : []),
    ...(rxn.cofactorOut ? [rxn.cofactorOut] : []),
  ];

  const regulatoryRole: RegulatoryClassification = science?.regulatoryRole ?? 'standard';
  const regulatoryBadgeTitle =
    regulatoryRole !== 'standard' ? 'RATE-LIMITING / KEY REGULATORY ENZYME' : null;

  return {
    reactionId: rxn.id,
    pathwayId: rxn.pathway,
    name: rxn.name,
    code: rxn.code,
    ec: science?.ecDisplay ?? (rxn.ec || 'Unavailable'),
    ecNote: science?.ecNote,
    reactionEquation: buildReactionEquation(rxn),
    substrates,
    products,
    normalActivityPct: 100,
    regulatoryRole,
    regulatoryBadgeTitle,
    regulatoryContextNote: science?.regulatoryContextNote ?? null,
    referenceOrganism:
      science?.referenceOrganism ?? PATHWAY_DB_META[rxn.pathway].referenceOrganism,
    biologicalFunction: science?.biologicalFunction ?? rxn.role,
    regulatoryMechanism:
      science?.regulatoryMechanism ??
      'Regulatory mechanism unavailable in reference database.',
    knockoutConsequence:
      science?.knockoutConsequence ??
      `Halts ${fromName} → ${toName} conversion and depletes downstream pathway intermediates.`,
    decreasedActivityConsequence:
      science?.decreasedActivityConsequence ??
      `Reduces catalytic rate proportionally (1–99%), slowing ${fromName} consumption.`,
    increasedActivityConsequence:
      science?.increasedActivityConsequence ??
      `Increases maximal catalytic capacity (>100%) subject to substrate and cofactor saturation.`,
    parameterNote:
      science?.parameterNote ??
      (rxn.illustrative
        ? 'Illustrative network step using simplified kinetic scaling.'
        : `Michaelis-Menten model defaults: Vmax = ${rxn.vmax.toFixed(1)} mmol/h, Km = ${rxn.km.toFixed(2)} mM (normal baseline 100%).`),
    isIllustrativeModel: Boolean(rxn.illustrative),
  };
});

const ENTRY_BY_RXN_ID = new Map<string, EnzymeCatalogEntry>(
  ALL_ENTRIES.map((e) => [e.reactionId, e])
);

const PATHWAY_DATABASES: Record<DedicatedPathwayId, PathwayEnzymeDatabase> =
  PATHWAY_EXPLORER_CARDS.reduce((acc, card) => {
    const entries = card.reactionIds
      .map((rxnId) => ENTRY_BY_RXN_ID.get(rxnId))
      .filter((entry): entry is EnzymeCatalogEntry => Boolean(entry));
    const meta = PATHWAY_DB_META[card.id];
    acc[card.id] = {
      ...meta,
      enzymeCount: entries.length,
      enzymes: entries,
    };
    return acc;
  }, {} as Record<DedicatedPathwayId, PathwayEnzymeDatabase>);

export function getPathwayEnzymeDatabase(
  pathwayId: DedicatedPathwayId
): PathwayEnzymeDatabase {
  return PATHWAY_DATABASES[pathwayId];
}

export function getAllPathwayEnzymeDatabases(): PathwayEnzymeDatabase[] {
  return PATHWAY_EXPLORER_CARDS.map((card) => PATHWAY_DATABASES[card.id]);
}

export function getEnzymeCatalogEntry(
  id: string
): EnzymeCatalogEntry | undefined {
  const direct = ENTRY_BY_RXN_ID.get(id);
  if (direct) return direct;
  const byCore = NETWORK_REACTIONS.find((r) => r.coreEnzymeId === id);
  return byCore ? ENTRY_BY_RXN_ID.get(byCore.id) : undefined;
}

export function getReactionForEnzymeId(id: string): NetworkReaction | undefined {
  return RXN_BY_ID.get(id) ?? NETWORK_REACTIONS.find((r) => r.coreEnzymeId === id);
}
