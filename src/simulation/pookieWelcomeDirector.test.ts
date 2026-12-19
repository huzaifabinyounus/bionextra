import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WELCOME_GREETERS,
  WELCOME_ROAMERS,
  evaluateWelcomeRoamer,
} from './pookieWelcomeDirector';
import { POOKIE_CHARACTER_CATALOG } from './pookieWorld';

test('Welcome screen cast covers humans, animals, fantasy, and biological characters', () => {
  const allIds = [
    ...WELCOME_ROAMERS.map((r) => r.characterId),
    ...WELCOME_GREETERS.map((g) => g.characterId),
  ];
  const categories = new Set(
    allIds.map((id) => {
      assert.ok(POOKIE_CHARACTER_CATALOG[id], `Unknown character: ${id}`);
      return POOKIE_CHARACTER_CATALOG[id].category;
    })
  );
  assert.ok(categories.has('human'));
  assert.ok(categories.has('animal'));
  assert.ok(categories.has('fantasy'));
  assert.ok(categories.has('biological'));
  assert.ok(allIds.length >= 16);
});

test('Welcome roamers travel smoothly across the full viewport and wrap cleanly', () => {
  const spec = WELCOME_ROAMERS.find((r) => r.id === 'front-bunny-hop')!;
  const p0 = evaluateWelcomeRoamer(spec, 0, 1440, 900, 0);
  const p1 = evaluateWelcomeRoamer(spec, 1.0, 1440, 900, 0);
  assert.ok(Number.isFinite(p0.x) && Number.isFinite(p0.y));
  assert.ok(Number.isFinite(p1.x) && Number.isFinite(p1.y));
  assert.ok(Math.abs(p1.x - p0.x) > 50, 'Expected visible travel across screen');
  assert.equal(p0.facing, 1);
  assert.equal(p0.opacity, 1);

  const leftMover = WELCOME_ROAMERS.find((r) => r.direction === -1)!;
  const l0 = evaluateWelcomeRoamer(leftMover, 0, 1440, 900, 0);
  const l1 = evaluateWelcomeRoamer(leftMover, 1.0, 1440, 900, 0);
  assert.ok(l1.x < l0.x, 'Right-to-left character should move left');
  assert.equal(l0.facing, -1);
});

test('Exit scatter pushes welcome roamers offscreen and fades them out cleanly', () => {
  const spec = WELCOME_ROAMERS[0];
  const idle = evaluateWelcomeRoamer(spec, 2.0, 1440, 900, 0);
  const exiting = evaluateWelcomeRoamer(spec, 2.0, 1440, 900, 1);
  assert.ok(
    Math.sign(exiting.x - idle.x) === spec.direction,
    'Character should dash out along its travel direction'
  );
  assert.equal(exiting.opacity, 0);
});

test('Welcome roamers clamp Y coordinates neatly on mobile viewports', () => {
  for (const spec of WELCOME_ROAMERS) {
    const pose = evaluateWelcomeRoamer(spec, 1.5, 390, 844, 0);
    assert.ok(pose.y >= 10 && pose.y <= 844, `Out of bounds y=${pose.y} for ${spec.id}`);
  }
});
