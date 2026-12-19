import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAllPathwayEnzymeDatabases,
  getEnzymeCatalogEntry,
  getPathwayEnzymeDatabase,
} from './enzymeDatabase';
import { analyzeReactionRegulationImpact, computeStrainComparison } from './enzymeImpact';
import { createInitialEnvState } from './kinetics';
import { NETWORK_REACTIONS } from './networkData';
import { resetEnzymesToBaseline } from './pathwayData';

test('all 7 pathways have complete isolated enzyme databases covering all 43 network reactions', () => {
  const dbs = getAllPathwayEnzymeDatabases();
  assert.equal(dbs.length, 7);

  const expectedCounts: Record<string, number> = {
    glycolysis: 10,
    ppp: 6,
    tca: 9,
    fermentation: 5,
    terpene: 9,
    amino: 2,
    fatty: 2,
  };

  const seenRxnIds = new Set<string>();
  for (const db of dbs) {
    assert.equal(db.enzymes.length, expectedCounts[db.pathwayId]);
    assert.equal(db.enzymeCount, expectedCounts[db.pathwayId]);
    assert.ok(db.referenceOrganism.length > 10);

    for (const entry of db.enzymes) {
      assert.equal(entry.pathwayId, db.pathwayId);
      assert.ok(!seenRxnIds.has(entry.reactionId), `Duplicate reactionId ${entry.reactionId}`);
      seenRxnIds.add(entry.reactionId);

      assert.ok(entry.name.length > 2);
      assert.ok(entry.code.length > 1);
      assert.ok(entry.ec.length > 2);
      assert.ok(entry.reactionEquation.length > 5);
      assert.ok(entry.substrates.length >= 1);
      assert.ok(entry.products.length >= 1);
      assert.equal(entry.normalActivityPct, 100);
      assert.ok(entry.biologicalFunction.length > 15);
      assert.ok(entry.regulatoryMechanism.length > 15);
      assert.ok(entry.knockoutConsequence.length > 15);
      assert.ok(entry.decreasedActivityConsequence.length > 10);
      assert.ok(entry.increasedActivityConsequence.length > 10);
    }
  }

  assert.equal(seenRxnIds.size, NETWORK_REACTIONS.length);
});

test('key regulatory and rate-limiting enzymes are accurately labeled per pathway', () => {
  assert.equal(getEnzymeCatalogEntry('PFK1')?.regulatoryRole, 'rate-limiting');
  assert.equal(
    getEnzymeCatalogEntry('PFK1')?.regulatoryBadgeTitle,
    'RATE-LIMITING / KEY REGULATORY ENZYME'
  );
  assert.equal(getEnzymeCatalogEntry('G6PD')?.regulatoryRole, 'rate-limiting');
  assert.equal(getEnzymeCatalogEntry('IDH')?.regulatoryRole, 'rate-limiting');
  assert.equal(getEnzymeCatalogEntry('PDC_ADH')?.regulatoryRole, 'rate-limiting');
  assert.equal(getEnzymeCatalogEntry('LDH')?.regulatoryRole, 'rate-limiting');
  assert.equal(getEnzymeCatalogEntry('HMGR')?.regulatoryRole, 'rate-limiting');
  assert.match(getEnzymeCatalogEntry('HMGR')?.regulatoryMechanism ?? '', /DXS/);
  assert.equal(getEnzymeCatalogEntry('SER_ALA_SYN')?.regulatoryRole, 'key-regulatory');
  assert.equal(getEnzymeCatalogEntry('ACC1')?.regulatoryRole, 'rate-limiting');

  // Equilibrium steps should not carry false pacemaker flags
  assert.equal(getEnzymeCatalogEntry('PGI')?.regulatoryRole, 'standard');
  assert.equal(getEnzymeCatalogEntry('PGI')?.regulatoryBadgeTitle, null);

  // Fermentation database must only include fermentation enzymes
  const fermIds = getPathwayEnzymeDatabase('fermentation').enzymes.map((e) => e.reactionId);
  assert.deepEqual(fermIds, ['GPD1', 'FRD_SUCC', 'LDH', 'PDC_ADH', 'ALD_ACE']);
});

test('PFK-1 knockout blocks PFK1 reaction individually while keeping HK1 active and depleting F16BP', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline();
  const comp = computeStrainComparison(env, enzymes, { PFK1: { isKO: true } }, 25);

  assert.equal(comp.engNetworkState.reactions.HK1.active, true);
  assert.equal(comp.engNetworkState.reactions.PGI.active, true);
  assert.equal(comp.engNetworkState.reactions.PFK1.regulationStatus, 'ko');
  assert.equal(comp.engNetworkState.reactions.PFK1.rate, 0);
  assert.equal(comp.engNetworkState.reactions.ALDO.regulationStatus, 'downstream-blocked');
  assert.ok(comp.engNetworkState.concentrations.F6P > comp.wtNetworkState.concentrations.F6P);
  assert.equal(comp.engNetworkState.activeMetabolites.F16BP, false);
  assert.ok(comp.physiology.atp.eng < comp.physiology.atp.wt);

  const impact = analyzeReactionRegulationImpact(
    'PFK1',
    comp.engNetworkState,
    comp.wtNetworkState,
    comp
  );
  assert.ok(impact);
  assert.equal(impact.bannerTitle, 'ENZYME KNOCKOUT DETECTED');
  assert.equal(impact.regulatoryBadgeTitle, 'RATE-LIMITING / KEY REGULATORY ENZYME');
});

test('G6PD reduced activity (30%) throttles oxidative PPP without stopping Glycolysis', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline();
  const comp = computeStrainComparison(env, enzymes, { G6PD: { expr: 30 } }, 25);

  const g6pd = comp.engNetworkState.reactions.G6PD;
  assert.equal(g6pd.regulationStatus, 'reduced');
  assert.equal(g6pd.expr, 30);
  assert.ok(g6pd.rate < comp.wtNetworkState.reactions.G6PD.rate * 0.5);
  assert.ok(comp.engNetworkState.concentrations.PG6 < comp.wtNetworkState.concentrations.PG6);
  assert.equal(comp.engNetworkState.reactions.PFK1.active, true);
});

test('IDH knockout blocks Isocitrate Dehydrogenase in TCA Cycle and depletes downstream AKG..OAA', () => {
  const env = createInitialEnvState();
  const enzymes = resetEnzymesToBaseline();
  const comp = computeStrainComparison(env, enzymes, { IDH: { isKO: true } }, 25);

  assert.equal(comp.engNetworkState.reactions.IDH.regulationStatus, 'ko');
  assert.equal(comp.engNetworkState.reactions.IDH.rate, 0);
  assert.equal(comp.engNetworkState.reactions.OGDH.regulationStatus, 'downstream-blocked');
  assert.equal(comp.engNetworkState.reactions.MDH.regulationStatus, 'downstream-blocked');
  assert.ok(comp.engNetworkState.concentrations.ICIT > comp.wtNetworkState.concentrations.ICIT);
  assert.ok(comp.physiology.atp.eng < comp.physiology.atp.wt);
});
