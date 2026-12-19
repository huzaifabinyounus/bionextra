import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEdgeBezierPath,
  computeNetworkLayout,
  findOverlappingNodes,
} from './networkLayout';
import { NETWORK_METABOLITES, NETWORK_REACTIONS } from './networkData';

test('all three network layout modes place every metabolite with zero overlaps', () => {
  for (const mode of ['organized', 'full', 'compact'] as const) {
    const layout = computeNetworkLayout(mode);
    for (const met of NETWORK_METABOLITES) {
      assert.ok(layout.nodes[met.id], `Missing layout node for ${met.id} in ${mode}`);
    }
    const overlaps = findOverlappingNodes(layout, { amino: true, fatty: true }, 10);
    assert.deepEqual(
      overlaps,
      [],
      `Expected zero node overlaps in ${mode} layout, found: ${JSON.stringify(overlaps)}`
    );
  }
});

test('all network reactions have valid source/target metabolites and badges clear metabolite cards', () => {
  for (const mode of ['organized', 'full', 'compact'] as const) {
    const layout = computeNetworkLayout(mode);
    const metIds = new Set(NETWORK_METABOLITES.map((m) => m.id));
    const badgeCollisions: string[] = [];

    for (const rxn of NETWORK_REACTIONS) {
      assert.ok(metIds.has(rxn.from), `Unknown source ${rxn.from} on ${rxn.id}`);
      assert.ok(metIds.has(rxn.to), `Unknown target ${rxn.to} on ${rxn.id}`);
      const pathInfo = computeEdgeBezierPath(
        rxn.id,
        layout.nodes[rxn.from],
        layout.nodes[rxn.to],
        layout
      );
      assert.ok(pathInfo.pathD.startsWith('M '), `Invalid pathD on ${rxn.id}`);
      assert.ok(Number.isFinite(pathInfo.labelX) && Number.isFinite(pathInfo.labelY));

      const bw = Math.max(84, (rxn.code.length + 5) * 7.6 + 18);
      const bh = 26;
      for (const met of NETWORK_METABOLITES) {
        const node = layout.nodes[met.id];
        if (!node) continue;
        const dx = Math.abs(pathInfo.labelX - node.x);
        const dy = Math.abs(pathInfo.labelY - node.y);
        if (dx < (bw + node.w) / 2 + 2 && dy < (bh + node.h) / 2 + 2) {
          badgeCollisions.push(`${mode}:${rxn.id}->${met.id}`);
        }
      }
    }

    assert.deepEqual(
      badgeCollisions,
      [],
      `Expected zero badge-node collisions in ${mode}, found: ${JSON.stringify(badgeCollisions)}`
    );

    const badgeOverlaps: string[] = [];
    const placed = NETWORK_REACTIONS.map((rxn) => {
      const p = computeEdgeBezierPath(rxn.id, layout.nodes[rxn.from], layout.nodes[rxn.to], layout);
      const bw = Math.max(84, (rxn.code.length + 5) * 7.6 + 18);
      return { id: rxn.id, x: p.labelX, y: p.labelY, w: bw, h: 26 };
    });
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i];
        const b = placed[j];
        if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + 4) {
          badgeOverlaps.push(`${mode}:${a.id}<->${b.id}`);
        }
      }
    }
    assert.deepEqual(
      badgeOverlaps,
      [],
      `Expected zero badge-badge overlaps in ${mode}, found: ${JSON.stringify(badgeOverlaps)}`
    );
  }
});
