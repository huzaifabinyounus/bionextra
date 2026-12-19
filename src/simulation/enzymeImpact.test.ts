import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeExpandedNetworkState,
  createInitialEnvState,
  createInitialSimData,
  stepKinetics,
} from './kinetics';
import { resetEnzymesToBaseline } from './pathwayData';
import {
  analyzeReactionRegulationImpact,
  computeStrainComparison,
} from './enzymeImpact';

function runSteps(
  env = createInitialEnvState(),
  enzymes = resetEnzymesToBaseline(),
  reactionOverrides = {},
  steps = 25
) {
  let sim = createInitialSimData();
  for (let i = 0; i < steps; i++) {
    sim = stepKinetics(sim, env, enzymes, 0.1, reactionOverrides).nextSim;
  }
  const network = computeExpandedNetworkState(
    sim,
    env,
    enzymes,
    true,
    reactionOverrides
  );
  return { sim, network };
}

test('Scenario 1: Hexokinase knockout in Glycolysis halts glycolysis, accumulates GLU, and blocks downstream pathways', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline().map((e) =>
    e.id === 'HK_PFK' ? { ...e, isKO: true } : e
  );
  const comp = computeStrainComparison(env, enzymes, {}, 25);

  assert.equal(comp.engNetworkState.reactions.HK1.regulationStatus, 'ko');
  assert.equal(comp.engNetworkState.reactions.HK1.rate, 0);
  assert.equal(comp.engNetworkState.reactions.PFK1.regulationStatus, 'ko');
  assert.equal(comp.engNetworkState.reactions.PYK.regulationStatus, 'downstream-blocked');
  assert.equal(comp.engNetworkState.reactions.G6PD.regulationStatus, 'downstream-blocked');
  assert.ok(comp.engNetworkState.concentrations.GLU > comp.wtNetworkState.concentrations.GLU);
  assert.ok(comp.physiology.atp.eng < comp.physiology.atp.wt);
  assert.ok(comp.products.ethanol.eng < comp.products.ethanol.wt);

  const impact = analyzeReactionRegulationImpact(
    'HK1',
    comp.engNetworkState,
    comp.wtNetworkState,
    comp
  );
  assert.ok(impact);
  assert.equal(impact.bannerTitle, 'ENZYME KNOCKOUT DETECTED');
  assert.equal(impact.reactionStatusLabel, 'BLOCKED');
  assert.equal(impact.enzymeActivityPct, 0);
  assert.ok(impact.upstreamAccumulating.some((m) => m.id === 'GLU'));
  assert.ok(impact.inactivatedReactions.length > 0);
});

test('Scenario 1b: Individual HK1 knockout via reactionOverrides propagates into stepKinetics and simulation charts', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline();
  const wt = runSteps(env, enzymes, {}, 25);
  const hk1Ko = runSteps(env, enzymes, { HK1: { isKO: true } }, 25);

  assert.equal(hk1Ko.sim.rates.HK_PFK, 0);
  assert.ok(hk1Ko.sim.substrates.GLU > wt.sim.substrates.GLU);
  assert.ok(hk1Ko.sim.atpLevel < wt.sim.atpLevel);
  assert.equal(hk1Ko.network.reactions.HK1.regulationStatus, 'ko');
  assert.equal(hk1Ko.network.reactions.PGI.regulationStatus, 'downstream-blocked');
});

test('Scenario 2: Pyruvate Kinase knockout accumulates PEP, preserves PEP->Succinate bypass, and blocks PYR branches', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline().map((e) =>
    e.id === 'PYK' ? { ...e, isKO: true } : e
  );
  const comp = computeStrainComparison(env, enzymes, {}, 25);

  assert.equal(comp.engNetworkState.reactions.ENO.active, true);
  assert.equal(comp.engNetworkState.reactions.PYK.regulationStatus, 'ko');
  assert.equal(comp.engNetworkState.reactions.PYK.rate, 0);
  assert.ok(comp.engNetworkState.concentrations.PEP > comp.wtNetworkState.concentrations.PEP);
  assert.equal(comp.engNetworkState.reactions.FRD_SUCC.active, true);
  assert.equal(comp.engNetworkState.reactions.PDC_ADH.regulationStatus, 'downstream-blocked');
  assert.equal(comp.engNetworkState.reactions.PDH.regulationStatus, 'downstream-blocked');

  const impact = analyzeReactionRegulationImpact(
    'PYK',
    comp.engNetworkState,
    comp.wtNetworkState,
    comp
  );
  assert.ok(impact);
  assert.equal(impact.bannerTitle, 'ENZYME KNOCKOUT DETECTED');
  assert.match(impact.alternativePathwayNote, /PEPC\/FRD.*Succinate/i);
});

test('Scenario 3: Lactate Dehydrogenase knockout stops Lactate while keeping Ethanol and Terpene routes active', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline().map((e) =>
    e.id === 'LDH' ? { ...e, isKO: true } : e
  );
  const comp = computeStrainComparison(env, enzymes, {}, 25);

  assert.equal(comp.engNetworkState.reactions.LDH.regulationStatus, 'ko');
  assert.equal(comp.engNetworkState.reactions.LDH.rate, 0);
  assert.equal(comp.engNetworkState.activeMetabolites.LAC, false);
  assert.equal(comp.engNetworkState.reactions.PDC_ADH.active, true);
  assert.equal(comp.engNetworkState.reactions.HMGR.active, true);
  assert.ok(comp.products.lactate.eng < comp.products.lactate.wt);

  const impact = analyzeReactionRegulationImpact(
    'LDH',
    comp.engNetworkState,
    comp.wtNetworkState,
    comp
  );
  assert.ok(impact);
  assert.equal(impact.bannerTitle, 'ENZYME KNOCKOUT DETECTED');
  assert.match(impact.alternativePathwayNote, /PDC\+ADH/);
});

test('Scenario 4: Reduced enzyme activity (30%) lowers flux, sets reduced status, and reports kinetic throttling', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline().map((e) =>
    e.id === 'PDC_ADH' ? { ...e, expr: 30 } : e
  );
  const comp = computeStrainComparison(env, enzymes, {}, 25);

  const pdc = comp.engNetworkState.reactions.PDC_ADH;
  assert.equal(pdc.regulationStatus, 'reduced');
  assert.equal(pdc.expr, 30);
  assert.ok(pdc.rate < comp.wtNetworkState.reactions.PDC_ADH.rate * 0.5);
  assert.ok(comp.products.ethanol.eng < comp.products.ethanol.wt);

  const impact = analyzeReactionRegulationImpact(
    'PDC_ADH',
    comp.engNetworkState,
    comp.wtNetworkState,
    comp
  );
  assert.ok(impact);
  assert.equal(impact.bannerTitle, 'REDUCED ENZYME ACTIVITY');
  assert.equal(impact.reactionStatusLabel, 'REDUCED');
  assert.equal(impact.enzymeActivityPct, 30);
  assert.equal(impact.normalActivityPct, 100);
});

test('Scenario 5: Increased enzyme activity (150%) raises reaction rate and analyzes substrate/bottleneck constraints', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline().map((e) =>
    e.id === 'HMGR' ? { ...e, expr: 150 } : e
  );
  const comp = computeStrainComparison(env, enzymes, {}, 25);

  const hmgr = comp.engNetworkState.reactions.HMGR;
  assert.equal(hmgr.regulationStatus, 'increased');
  assert.equal(hmgr.expr, 150);
  assert.ok(hmgr.rate > comp.wtNetworkState.reactions.HMGR.rate);
  assert.ok(comp.products.terpene.eng > comp.products.terpene.wt);

  const impact = analyzeReactionRegulationImpact(
    'HMGR',
    comp.engNetworkState,
    comp.wtNetworkState,
    comp
  );
  assert.ok(impact);
  assert.equal(impact.bannerTitle, 'ENZYME ACTIVITY INCREASED');
  assert.equal(impact.reactionStatusLabel, 'BOOSTED');
});

test('Scenario 6: Restoring all enzymes to 100% matches Wild Type baseline with zero modifications', () => {
  const env = createInitialEnvState();
  const restored = resetEnzymesToBaseline();
  const comp = computeStrainComparison(env, restored, {}, 25);

  assert.equal(comp.hasModifications, false);
  assert.equal(comp.products.ethanol.deltaPct, 0);
  assert.equal(comp.products.terpene.deltaPct, 0);
  assert.equal(comp.physiology.atp.delta, 0);

  for (const rxn of Object.values(comp.engNetworkState.reactions)) {
    assert.equal(rxn.regulationStatus, 'normal');
  }
});

test('Slider dragged to 0% acts identically to Knockout', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline().map((e) =>
    e.id === 'PYK' ? { ...e, expr: 0, isKO: false } : e
  );
  const comp = computeStrainComparison(env, enzymes, {}, 20);
  assert.equal(comp.engSim.rates.PYK, 0);
  assert.equal(comp.engNetworkState.reactions.PYK.isKO, true);
  assert.equal(comp.engNetworkState.reactions.PYK.regulationStatus, 'ko');
});
