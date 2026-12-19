import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { PATHWAY_ANALYTICS_CONTEXT, PATHWAY_VISUALS } from './pathwayImages';
import { PATHWAY_EXPLORER_CARDS } from './pathwayViews';

test('Every pathway has a unique verified local scientific image and crisp one-line description', () => {
  const seenUrls = new Set<string>();
  const projectRoot = process.cwd();

  for (const card of PATHWAY_EXPLORER_CARDS) {
    const visual = PATHWAY_VISUALS[card.id];
    assert.ok(visual, `Missing visual metadata for pathway ${card.id}`);
    assert.equal(visual.pathwayId, card.id);
    assert.ok(
      visual.imageUrl.startsWith('/pathways/'),
      `Image for ${card.id} should be hosted locally under /pathways/`
    );
    assert.ok(
      !seenUrls.has(visual.imageUrl),
      `Duplicate imageUrl detected for ${card.id}: ${visual.imageUrl}`
    );
    seenUrls.add(visual.imageUrl);

    const diskPath = path.join(projectRoot, 'public', visual.imageUrl);
    assert.ok(
      fs.existsSync(diskPath),
      `Expected local illustration file on disk at ${diskPath}`
    );
    const stat = fs.statSync(diskPath);
    assert.ok(
      stat.size > 10_000,
      `Illustration ${diskPath} unexpectedly small (${stat.size} bytes)`
    );

    assert.ok(
      visual.galleryDescription.length >= 25 &&
        visual.galleryDescription.length <= 95,
      `Gallery description for ${card.id} should stay a concise one-line summary`
    );
    assert.ok(
      !/\b\d+\s+(metabolites|reactions|mmol)/i.test(visual.galleryDescription),
      `Gallery description should not embed metabolite/reaction/flux counters: ${visual.galleryDescription}`
    );
    assert.ok(visual.author.length > 0 && visual.license.length > 0);

    const ctx = PATHWAY_ANALYTICS_CONTEXT[card.id];
    assert.ok(ctx, `Missing analytics context for ${card.id}`);
    assert.ok(ctx.pathwayTitle.length > 0 && ctx.keyOutputs.length > 0);
  }

  assert.equal(seenUrls.size, 7);
});
