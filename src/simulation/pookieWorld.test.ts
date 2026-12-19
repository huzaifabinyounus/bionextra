import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PATHWAY_POOKIE_SCENES,
  POOKIE_CHARACTER_CATALOG,
  PookieCategory,
  selectSessionCast,
} from './pookieWorld';
import { PATHWAY_EXPLORER_CARDS } from './pathwayViews';

test('Pookie character catalog includes all 4 requested character categories cleanly', () => {
  const entries = Object.values(POOKIE_CHARACTER_CATALOG);
  const categories = new Set<PookieCategory>(entries.map((c) => c.category));

  assert.ok(categories.has('human'), 'Should include human characters');
  assert.ok(categories.has('animal'), 'Should include animal characters');
  assert.ok(categories.has('fantasy'), 'Should include fantasy characters');
  assert.ok(categories.has('biological'), 'Should include biological characters');
  assert.ok(entries.length >= 28, 'Should include diverse illustrated cast');

  for (const meta of entries) {
    assert.ok(meta.name.length > 0);
    assert.ok(/^#[0-9A-F]{6}$/i.test(meta.accentHex));
  }
});

test('Every pathway card has a valid Pookie character vignette', () => {
  for (const card of PATHWAY_EXPLORER_CARDS) {
    const scene = PATHWAY_POOKIE_SCENES[card.id];
    assert.ok(scene, `Missing Pookie vignette for ${card.id}`);
    assert.ok(
      POOKIE_CHARACTER_CATALOG[scene.primaryCharacter],
      `Unknown primary character ${scene.primaryCharacter}`
    );
    if (scene.secondaryCharacter) {
      assert.ok(
        POOKIE_CHARACTER_CATALOG[scene.secondaryCharacter],
        `Unknown secondary character ${scene.secondaryCharacter}`
      );
    }
    assert.ok(scene.caption.length > 0);
  }
});

test('Session rotation selects varied valid characters across different seeds', () => {
  const cast0 = selectSessionCast(0);
  const cast1 = selectSessionCast(1);
  const cast2 = selectSessionCast(2);

  assert.ok(POOKIE_CHARACTER_CATALOG[cast0.headerCompanion]);
  assert.ok(POOKIE_CHARACTER_CATALOG[cast0.cornerBuddy.character]);
  assert.ok(POOKIE_CHARACTER_CATALOG[cast0.walkingPair.characters[0]]);
  assert.ok(POOKIE_CHARACTER_CATALOG[cast0.chasingPair.characters[1]]);
  assert.ok(POOKIE_CHARACTER_CATALOG[cast0.stationaryScene.character]);

  assert.notEqual(
    cast0.headerCompanion,
    cast1.headerCompanion,
    'Different session seeds should rotate header companions'
  );
  assert.notEqual(
    cast1.walkingPair.id,
    cast2.walkingPair.id,
    'Different session seeds should rotate walking promenade pairs'
  );
});
