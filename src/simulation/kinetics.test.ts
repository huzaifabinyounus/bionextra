import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPreset,
  computeEnzymeRates,
  computeExpandedNetworkState,
  computePathwayActivity,
  computeRespirationMode,
  createInitialEnvState,
  createInitialSimData,
  detectBottleneck,
  serializeConfigJson,
  serializeRatesCsv,
  stepKinetics,
} from './kinetics';
import { cloneInitialEnzymes } from './pathwayData';

test('computeRespirationMode switches at oxygen threshold 3.0', () => {
  assert.equal(computeRespirationMode(8.0), 'Aerobic');
  assert.equal(computeRespirationMode(3.1), 'Aerobic');
  assert.equal(computeRespirationMode(3.0), 'Anaerobic Fermentation');
  assert.equal(computeRespirationMode(0.5), 'Anaerobic Fermentation');
});

test('knocked-out enzymes produce exactly zero flux', () => {
  const enzymes = cloneInitialEnzymes().map((e) =>
    e.id === 'LDH' ? { ...e, isKO: true } : e
  );
  const sim = createInitialSimData();
  const rates = computeEnzymeRates(enzymes, sim.substrates, 'Aerobic');
  assert.equal(rates.LDH, 0);
  assert.ok(rates.HK_PFK > 0);
});

test('anaerobic mode inhibits PDH and boosts PDC_ADH compared to aerobic mode', () => {
  const enzymes = cloneInitialEnzymes();
  const sim = createInitialSimData();
  const aerobicRates = computeEnzymeRates(enzymes, sim.substrates, 'Aerobic');
  const anaerobicRates = computeEnzymeRates(
    enzymes,
    sim.substrates,
    'Anaerobic Fermentation'
  );

  assert.ok(anaerobicRates.PDH < aerobicRates.PDH * 0.2);
  assert.ok(anaerobicRates.PDC_ADH > aerobicRates.PDC_ADH * 1.7);
});

test('stepKinetics updates substrate pools, ATP, growth rate, and redox ratio', () => {
  const enzymes = cloneInitialEnzymes();
  const env = createInitialEnvState();
  const sim = createInitialSimData();

  const { nextSim, mode } = stepKinetics(sim, env, enzymes);
  assert.equal(mode, 'Aerobic');
  assert.ok(nextSim.substrates.ETH > sim.substrates.ETH);
  assert.ok(nextSim.substrates.MEV > sim.substrates.MEV);
  assert.ok(nextSim.atpLevel >= 20 && nextSim.atpLevel <= 100);
  assert.ok(nextSim.growthRate > 0);
  assert.ok(nextSim.nadhRatio >= 0.35 && nextSim.nadhRatio <= 3.5);
});

test('detectBottleneck identifies PDC_ADH and PDH bottlenecks cleanly', () => {
  const bottleneckPdc = detectBottleneck(
    { PYK: 6.0, PDC_ADH: 0.8, HMGR: 0.4, PDH: 4.0 },
    'Anaerobic Fermentation'
  );
  assert.equal(bottleneckPdc.id, 'PDC_ADH');

  const bottleneckPdh = detectBottleneck(
    { PYK: 6.5, PDC_ADH: 3.0, HMGR: 2.0, PDH: 0.6 },
    'Aerobic'
  );
  assert.equal(bottleneckPdh.id, 'PDH');

  const noBottleneck = detectBottleneck(
    { PYK: 6.0, PDC_ADH: 3.0, HMGR: 2.0, PDH: 3.5 },
    'Aerobic'
  );
  assert.equal(noBottleneck.id, null);
});

test('applyPreset configures bioethanol, terpene, lactate, and wildtype presets accurately', () => {
  const eth = applyPreset('ethanol');
  assert.equal(eth.env.glucoseIn, 18);
  assert.equal(eth.env.oxygen, 0.5);
  assert.equal(eth.env.mode, 'Anaerobic Fermentation');
  assert.equal(eth.enzymes.find((e) => e.id === 'PDC_ADH')?.expr, 250);
  assert.equal(eth.enzymes.find((e) => e.id === 'LDH')?.isKO, true);

  const terp = applyPreset('terpene');
  assert.equal(terp.env.glucoseIn, 15);
  assert.equal(terp.env.oxygen, 6);
  assert.equal(terp.enzymes.find((e) => e.id === 'HMGR')?.expr, 280);
  assert.equal(terp.enzymes.find((e) => e.id === 'LDH')?.isKO, true);

  const lac = applyPreset('lactate');
  assert.equal(lac.enzymes.find((e) => e.id === 'LDH')?.expr, 220);
  assert.equal(lac.enzymes.find((e) => e.id === 'PDC_ADH')?.isKO, true);

  const wt = applyPreset('wildtype');
  assert.equal(wt.env.glucoseIn, 10);
  assert.equal(wt.env.oxygen, 8);
  assert.ok(wt.enzymes.every((e) => !e.isKO && e.expr === 100));
});

test('JSON and CSV serializers output valid structured formats', () => {
  const enzymes = cloneInitialEnzymes();
  const env = createInitialEnvState();
  const sim = createInitialSimData();

  const json = JSON.parse(serializeConfigJson(env, enzymes, sim));
  assert.equal(json.bioreactor.glucoseIn, 10);
  assert.equal(json.enzymes.length, 7);

  const csv = serializeRatesCsv(enzymes, sim);
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, 8);
  assert.ok(lines[0].startsWith('Enzyme,Code,Expression,IsKO'));
});

test('computePathwayActivity distinguishes active lit pathways from KO or paused pathways', () => {
  const env = createInitialEnvState();
  const sim = createInitialSimData();
  const enzymes = cloneInitialEnzymes().map((e) =>
    e.id === 'PDC_ADH' || e.id === 'PDH' ? { ...e, isKO: true } : e
  );
  const { nextSim } = stepKinetics(sim, env, enzymes);

  const runningActivity = computePathwayActivity(nextSim, enzymes, true);
  assert.equal(runningActivity.activeEnzymes.HK_PFK, true);
  assert.equal(runningActivity.litEnzymes.HK_PFK, true);
  assert.equal(runningActivity.activeEnzymes.PDC_ADH, false);
  assert.equal(runningActivity.litEnzymes.PDC_ADH, false);
  assert.equal(runningActivity.activeEnzymes.CS, false);
  assert.equal(runningActivity.activeNodes.ETH, false);
  assert.equal(runningActivity.activeNodes.ACCOA_M, false);
  assert.equal(runningActivity.activeNodes.CIT, false);
  assert.equal(runningActivity.activeNodes.MEV, true);
  assert.equal(runningActivity.cytoplasmLit, true);
  assert.equal(runningActivity.mitochondriaLit, false);

  const pausedActivity = computePathwayActivity(nextSim, enzymes, false);
  assert.equal(pausedActivity.litEnzymes.HK_PFK, false);
  assert.equal(pausedActivity.cytoplasmLit, false);
  assert.equal(pausedActivity.mitochondriaLit, false);
});

test('computeExpandedNetworkState populates all expanded pathways and cascades knockouts accurately', () => {
  const env = createInitialEnvState();
  const enzymes = cloneInitialEnzymes();
  const { nextSim } = stepKinetics(createInitialSimData(), env, enzymes);

  const fullState = computeExpandedNetworkState(nextSim, env, enzymes, true);
  assert.ok(fullState.concentrations.F16BP > 0.1);
  assert.ok(fullState.concentrations.PG6 > 0.1);
  assert.ok(fullState.concentrations.AKG > 0.1);
  assert.ok(fullState.concentrations.TERP > 0.01);
  assert.equal(fullState.reactions.PFK1.lit, true);
  assert.equal(fullState.reactions.IDH.lit, true);
  assert.equal(fullState.reactions.TPS.lit, true);
  assert.equal(fullState.activeMetabolites.IPP, true);

  // Knocking out G6PD silences oxidative PPP while Glycolysis continues
  const pppKo = computeExpandedNetworkState(nextSim, env, enzymes, true, {
    G6PD: { isKO: true },
  });
  assert.equal(pppKo.reactions.G6PD.active, false);
  assert.equal(pppKo.reactions.GND.active, false);
  assert.equal(pppKo.activeMetabolites.RU5P, false);
  assert.equal(pppKo.reactions.PFK1.active, true);
});


