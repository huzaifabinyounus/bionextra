import test from 'node:test';
import assert from 'node:assert/strict';
import { NETWORK_REACTIONS } from './networkData';
import {
  PATHWAY_EXPLORER_CARDS,
  computeDedicatedPathwayLayout,
  findDedicatedBadgeCollisions,
  findOverlappingDedicatedNodes,
  getDedicatedPathwayMetabolites,
  getDedicatedPathwayReactions,
} from './pathwayViews';

test('explorer cards define all 7 requested major pathways cleanly', () => {
  assert.equal(PATHWAY_EXPLORER_CARDS.length, 7);
  const titles = PATHWAY_EXPLORER_CARDS.map((c) => c.title);
  assert.deepEqual(titles, [
    'Glycolysis',
    'Pentose Phosphate Pathway',
    'TCA Cycle (Krebs Cycle)',
    'Fermentation',
    'Terpene Biosynthesis',
    'Amino Acid Biosynthesis',
    'Fatty Acid Biosynthesis',
  ]);
});

test('all 43 network reactions are covered across the 7 dedicated pathways with valid nodes', () => {
  const coveredRxns = new Set<string>();

  for (const card of PATHWAY_EXPLORER_CARDS) {
    const mets = getDedicatedPathwayMetabolites(card.id);
    const rxns = getDedicatedPathwayReactions(card.id);
    const metSet = new Set(mets.map((m) => m.id));
    const layout = computeDedicatedPathwayLayout(card.id);

    assert.equal(mets.length, card.metaboliteIds.length);
    assert.equal(rxns.length, card.reactionIds.length);

    for (const r of rxns) {
      coveredRxns.add(r.id);
      assert.ok(metSet.has(r.from), `${card.id}: missing from node ${r.from}`);
      assert.ok(metSet.has(r.to), `${card.id}: missing to node ${r.to}`);
      if (r.secondaryFrom) {
        assert.ok(metSet.has(r.secondaryFrom), `${card.id}: missing secondaryFrom ${r.secondaryFrom}`);
      }
      if (r.secondaryTo) {
        assert.ok(metSet.has(r.secondaryTo), `${card.id}: missing secondaryTo ${r.secondaryTo}`);
      }
      assert.ok(layout.edges[r.id], `${card.id}: missing edge geometry for ${r.id}`);
    }
  }

  for (const r of NETWORK_REACTIONS) {
    assert.ok(coveredRxns.has(r.id), `Reaction ${r.id} not covered by any dedicated pathway`);
  }
});

test('glycolysis dedicated pathway includes all 11 metabolites from glucose to pyruvate', () => {
  const mets = getDedicatedPathwayMetabolites('glycolysis').map((m) => m.id);
  assert.deepEqual(mets, [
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
  ]);
});

test('every dedicated pathway layout has zero node overlaps and zero badge-node collisions', () => {
  for (const card of PATHWAY_EXPLORER_CARDS) {
    const layout = computeDedicatedPathwayLayout(card.id);
    const nodeOverlaps = findOverlappingDedicatedNodes(layout);
    assert.deepEqual(
      nodeOverlaps,
      [],
      `${card.id} had overlapping nodes: ${JSON.stringify(nodeOverlaps)}`
    );

    const badgeCollisions = findDedicatedBadgeCollisions(card.id);
    assert.deepEqual(
      badgeCollisions,
      [],
      `${card.id} had badge collisions: ${JSON.stringify(badgeCollisions)}`
    );
  }
});
