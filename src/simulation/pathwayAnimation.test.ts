import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIMATION_SPEEDS,
  buildPathwayAnimationSteps,
  computePathwayCompletionSummary,
  computeStepCameraPose,
} from './pathwayAnimation';
import {
  PATHWAY_EXPLORER_CARDS,
  computeDedicatedPathwayLayout,
  getDedicatedPathwayReactions,
} from './pathwayViews';

test('every pathway animation step corresponds 1-to-1 to existing reactions in the pathway', () => {
  for (const card of PATHWAY_EXPLORER_CARDS) {
    const rxns = getDedicatedPathwayReactions(card.id);
    const steps = buildPathwayAnimationSteps(card.id);

    assert.equal(steps.length, rxns.length, `${card.id} step count mismatch`);
    steps.forEach((step, index) => {
      assert.equal(step.stepNumber, index + 1);
      assert.equal(step.totalSteps, rxns.length);
      assert.equal(step.reaction.id, rxns[index].id);
      assert.ok(step.substrates.length >= 1, `${rxns[index].id} missing substrates`);
      assert.ok(step.products.length >= 1, `${rxns[index].id} missing products`);
      assert.ok(step.explanation.length > 10, `${rxns[index].id} missing explanation`);
    });
  }
});

test('speed presets match Slow 7s, Normal 5s, Fast 3s requirements', () => {
  assert.equal(ANIMATION_SPEEDS.slow.seconds, 7);
  assert.equal(ANIMATION_SPEEDS.slow.ms, 7000);
  assert.equal(ANIMATION_SPEEDS.normal.seconds, 5);
  assert.equal(ANIMATION_SPEEDS.normal.ms, 5000);
  assert.equal(ANIMATION_SPEEDS.fast.seconds, 3);
  assert.equal(ANIMATION_SPEEDS.fast.ms, 3000);
});

test('glycolysis and terpene completion summaries tally real ATP and cofactor balances accurately', () => {
  const gly = computePathwayCompletionSummary('glycolysis');
  assert.equal(gly.totalReactions, 10);
  assert.equal(gly.totalAtpConsumed, 2); // HK1, PFK1
  assert.equal(gly.totalAtpProduced, 2); // PGK, PYK (per triose)
  assert.equal(gly.netNadh, 1); // GAPDH

  const ppp = computePathwayCompletionSummary('ppp');
  assert.equal(ppp.totalReactions, 6);
  assert.equal(ppp.netNadph, 2); // G6PD, GND
  assert.equal(ppp.totalCo2, 1);

  const tca = computePathwayCompletionSummary('tca');
  assert.equal(tca.totalReactions, 9);
  assert.equal(tca.totalAtpProduced, 1); // SUCLG GTP/ATP
  assert.equal(tca.netNadh, 4); // PDH, IDH, OGDH, MDH
  assert.equal(tca.netFadh2, 1); // SDH

  const terp = computePathwayCompletionSummary('terpene');
  assert.equal(terp.totalReactions, 9);
  assert.equal(terp.totalAtpConsumed, 4); // ACL_ACS, MVK, PMK, MVD
  assert.equal(terp.netNadph, -2); // HMGR
});

test('camera pose zooms in closely on each reaction without clipping and selects a valid info anchor', () => {
  for (const card of PATHWAY_EXPLORER_CARDS) {
    const layout = computeDedicatedPathwayLayout(card.id);
    const steps = buildPathwayAnimationSteps(card.id);

    for (const step of steps) {
      const { camera, infoAnchor } = computeStepCameraPose(layout, step);
      assert.ok(
        camera.zoom >= 1.15 && camera.zoom <= 2.5,
        `${card.id}/${step.reaction.id} zoom out of range: ${camera.zoom}`
      );
      assert.ok(Number.isFinite(camera.panX) && Number.isFinite(camera.panY));
      assert.ok(
        ['bottom-right', 'bottom-left', 'top-right', 'top-left'].includes(infoAnchor)
      );

      // Verify every active metabolite node stays completely inside the visible viewBox
      for (const metId of step.activeMetaboliteIds) {
        const box = layout.nodes[metId];
        assert.ok(box, `missing node ${metId}`);
        const vx1 = (camera.panX + (box.x - box.w / 2) * camera.zoom) / layout.width;
        const vx2 = (camera.panX + (box.x + box.w / 2) * camera.zoom) / layout.width;
        const vy1 = (camera.panY + (box.y - box.h / 2) * camera.zoom) / layout.height;
        const vy2 = (camera.panY + (box.y + box.h / 2) * camera.zoom) / layout.height;
        assert.ok(
          vx1 >= 0.01 && vx2 <= 0.99 && vy1 >= 0.01 && vy2 <= 0.99,
          `${card.id}/${step.reaction.id}/${metId} clipped: vx=[${vx1.toFixed(2)},${vx2.toFixed(2)}] vy=[${vy1.toFixed(2)},${vy2.toFixed(2)}]`
        );
      }
    }
  }
});
