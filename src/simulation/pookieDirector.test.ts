import assert from 'node:assert/strict';
import test from 'node:test';
import {
  QUIET_INTERVAL_MAX_MS,
  QUIET_INTERVAL_MIN_MS,
  evaluateActorAtTime,
  planNextPookieScene,
  sampleNextQuietIntervalMs,
} from './pookieDirector';
import { POOKIE_CHARACTER_CATALOG } from './pookieWorld';

function createSeededRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('Quiet intervals stay strictly within 5-12s after the initial surprise entrance', () => {
  const rng = createSeededRng(42);
  for (let i = 0; i < 40; i++) {
    const gap = sampleNextQuietIntervalMs(false, rng);
    assert.ok(
      gap >= QUIET_INTERVAL_MIN_MS && gap <= QUIET_INTERVAL_MAX_MS,
      `Expected quiet interval between 5000 and 12000ms, got ${gap}`
    );
  }
  const initial = sampleNextQuietIntervalMs(true, rng);
  assert.ok(initial >= 1500 && initial <= 3500, `Unexpected initial delay ${initial}`);
});

test('Every planned scene enters completely outside the viewport and exits completely outside', () => {
  const viewport = { width: 1440, height: 900 };
  const rng = createSeededRng(1001);
  const archetypesSeen = new Set<string>();
  const charactersSeen = new Set<string>();

  for (let i = 0; i < 45; i++) {
    const scene = planNextPookieScene({
      sceneIndex: i,
      viewport,
      obstacles: [{ left: 300, top: 200, right: 1140, bottom: 780 }],
      rng,
    });
    archetypesSeen.add(scene.archetype);
    assert.ok(scene.actors.length >= 1, 'Scene must have at least one actor');
    assert.ok(scene.totalSceneDurationMs > 3000, 'Scene should last long enough to read');

    for (const actor of scene.actors) {
      assert.ok(
        POOKIE_CHARACTER_CATALOG[actor.characterId],
        `Unknown character ${actor.characterId}`
      );
      charactersSeen.add(actor.characterId);
      const first = actor.segments[0];
      const last = actor.segments[actor.segments.length - 1];

      const entersOffscreen =
        first.fromX + actor.size < 0 || first.fromX > viewport.width;
      const exitsOffscreen =
        last.toX + actor.size < 0 || last.toX > viewport.width;

      assert.ok(
        entersOffscreen,
        `${scene.archetype}/${actor.characterId} did not enter offscreen (fromX=${first.fromX})`
      );
      assert.ok(
        exitsOffscreen,
        `${scene.archetype}/${actor.characterId} did not exit offscreen (toX=${last.toX})`
      );
    }
  }

  assert.ok(archetypesSeen.size >= 10, `Expected diverse archetypes, saw ${archetypesSeen.size}`);
  assert.ok(charactersSeen.size >= 18, `Expected diverse characters, saw ${charactersSeen.size}`);
});

test('Actor evaluation moves smoothly across the viewport with no abrupt jumps or NaNs', () => {
  const viewport = { width: 1280, height: 800 };
  const rng = createSeededRng(7);
  const scene = planNextPookieScene({ sceneIndex: 0, viewport, rng });
  const actor = scene.actors[0];

  let prev = evaluateActorAtTime(actor, actor.startDelayMs);
  assert.equal(prev.started, true);
  let maxDelta = 0;

  for (let t = 40; t <= actor.totalDurationMs; t += 40) {
    const pose = evaluateActorAtTime(actor, actor.startDelayMs + t);
    assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.y));
    assert.ok(Number.isFinite(pose.bounceY) && Number.isFinite(pose.tiltDeg));
    const dx = Math.abs(pose.x - prev.x);
    const dy = Math.abs(pose.y - prev.y);
    maxDelta = Math.max(maxDelta, Math.hypot(dx, dy));
    prev = pose;
  }

  assert.ok(
    maxDelta < 80,
    `Actor jumped unexpectedly far in 40ms frame: ${maxDelta.toFixed(1)}px`
  );
  const after = evaluateActorAtTime(
    actor,
    actor.startDelayMs + actor.totalDurationMs + 10
  );
  assert.equal(after.finished, true);
});

test('Mobile viewports scale characters down appropriately', () => {
  const rng = createSeededRng(55);
  const mobile = planNextPookieScene({
    sceneIndex: 0,
    viewport: { width: 390, height: 844 },
    rng,
  });
  const desktop = planNextPookieScene({
    sceneIndex: 0,
    viewport: { width: 1440, height: 900 },
    rng: createSeededRng(55),
  });

  assert.ok(
    mobile.actors[0].size < desktop.actors[0].size,
    'Mobile actors should be smaller than desktop actors'
  );
});
