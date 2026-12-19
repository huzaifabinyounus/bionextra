import { POOKIE_CHARACTER_CATALOG, PookieCharacterId } from './pookieWorld';

export type PookieActivity =
  | 'walk'
  | 'run'
  | 'skip'
  | 'hop'
  | 'jump'
  | 'dance'
  | 'wave'
  | 'read'
  | 'sleep'
  | 'bike'
  | 'ball'
  | 'magnify'
  | 'experiment'
  | 'carry_books'
  | 'float';

export type PookieLayer = 'back' | 'front';

export type PookieSceneArchetype =
  | 'solo_sprint'
  | 'playful_chase'
  | 'bicycle_cruise'
  | 'buddy_group_walk'
  | 'stop_and_wave'
  | 'cozy_reader'
  | 'sleepy_wanderer'
  | 'dance_parade'
  | 'ball_play'
  | 'magnifying_explorer'
  | 'bubble_experiment'
  | 'fantasy_diagonal_drift'
  | 'hop_race';

export interface PookieRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface PookieSegment {
  /** Duration of this segment in ms */
  durationMs: number;
  /** Starting world coordinate (px relative to viewport top-left) */
  fromX: number;
  fromY: number;
  /** Ending world coordinate (px relative to viewport top-left) */
  toX: number;
  toY: number;
  /** Activity performed during this segment */
  activity: PookieActivity;
  /** Vertical sine-wave amplitude for playful curved motion (px) */
  curveAmp?: number;
  /** Vertical sine-wave cycles across the segment */
  curveCycles?: number;
  /** Optional jump count for parabolic hop/jump arcs */
  hopCount?: number;
  /** Peak height of each hop (px) */
  hopHeight?: number;
  /** Easing profile for natural acceleration & deceleration */
  easing: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';
  /** Fixed facing override when stationary (1 = faces right, -1 = faces left) */
  facingOverride?: 1 | -1;
}

export interface PookieActorPlan {
  actorKey: string;
  characterId: PookieCharacterId;
  size: number;
  layer: PookieLayer;
  /** Delay after scene start before this actor enters (ms) */
  startDelayMs: number;
  /** Total active duration (sum of segments) */
  totalDurationMs: number;
  /** Initial facing direction */
  initialFacing: 1 | -1;
  segments: PookieSegment[];
}

export interface PookieScenePlan {
  id: string;
  archetype: PookieSceneArchetype;
  label: string;
  layer: PookieLayer;
  actors: PookieActorPlan[];
  totalSceneDurationMs: number;
}

export interface EvaluatedActorPose {
  x: number;
  y: number;
  /** Additional vertical hop/bounce offset (negative is up) */
  bounceY: number;
  /** Horizontal scale for squash & stretch */
  scaleX: number;
  /** Vertical scale for squash & stretch */
  scaleY: number;
  /** Facing direction: 1 = right, -1 = left */
  facing: 1 | -1;
  /** Slight lean/tilt in degrees (forward lean when running, sway when dancing) */
  tiltDeg: number;
  /** Current activity state */
  activity: PookieActivity;
  /** Opacity (smooth edge fade if needed, normally 1) */
  opacity: number;
  /** Whether the actor has started its entrance */
  started: boolean;
  /** Whether the actor has finished and exited the viewport */
  finished: boolean;
  /** Normalized progress inside current hop [0..1), 0 when grounded */
  hopPhase: number;
}

export const QUIET_INTERVAL_MIN_MS = 5000;
export const QUIET_INTERVAL_MAX_MS = 12000;
export const INITIAL_APPEARANCE_MIN_MS = 1800;
export const INITIAL_APPEARANCE_MAX_MS = 3200;

/**
 * Computes a random quiet interval between scenes.
 * First appearance arrives quickly (1.8–3.2s) so visitors immediately enjoy the world;
 * subsequent appearances wait 5–12s so the workspace stays calm and surprising.
 */
export function sampleNextQuietIntervalMs(
  isInitial: boolean,
  rng: () => number = Math.random
): number {
  const clamped = Math.max(0, Math.min(1, rng()));
  if (isInitial) {
    return Math.round(
      INITIAL_APPEARANCE_MIN_MS +
        clamped * (INITIAL_APPEARANCE_MAX_MS - INITIAL_APPEARANCE_MIN_MS)
    );
  }
  return Math.round(
    QUIET_INTERVAL_MIN_MS +
      clamped * (QUIET_INTERVAL_MAX_MS - QUIET_INTERVAL_MIN_MS)
  );
}

/** Smooth easing functions for natural cartoon acceleration/deceleration */
export function applyEasing(
  t: number,
  easing: PookieSegment['easing']
): number {
  const u = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'easeIn':
      return u * u * (2.2 * u - 1.2) < 0 ? u * u : u * u * u;
    case 'easeOut': {
      const inv = 1 - u;
      return 1 - inv * inv * inv;
    }
    case 'easeInOut':
      return u < 0.5
        ? 4 * u * u * u
        : 1 - Math.pow(-2 * u + 2, 3) / 2;
    case 'linear':
    default:
      return u;
  }
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  const idx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * arr.length);
  return arr[idx];
}

function range(min: number, max: number, rng: () => number): number {
  return min + Math.max(0, Math.min(1, rng())) * (max - min);
}

function getBaseSize(viewport: ViewportSize): number {
  if (viewport.width < 480) return 44;
  if (viewport.width < 768) return 50;
  if (viewport.width < 1280) return 58;
  return 64;
}

/** Returns safe open bottom-floor Y coordinate so characters don't clip off-screen */
function getFloorY(viewport: ViewportSize, size: number, rng: () => number): number {
  const bottomMargin = viewport.width < 640 ? 18 : 26;
  const maxFloor = viewport.height - size - bottomMargin;
  const bandHeight = Math.min(62, Math.max(24, viewport.height * 0.08));
  const minFloor = Math.max(96, maxFloor - bandHeight);
  return range(minFloor, Math.max(minFloor, maxFloor), rng);
}

/** Returns upper margin sky lane Y coordinate (gentle diagonal/drift area) */
function getUpperSkyY(viewport: ViewportSize, size: number, rng: () => number): number {
  const minSky = viewport.width < 640 ? 64 : 78;
  const maxSky = Math.max(minSky + 18, Math.min(190, viewport.height * 0.22 - size * 0.3));
  return range(minSky, maxSky, rng);
}

/** Returns an upper-to-mid Y lane intended for the `back` layer peeking softly behind cards */
function getMidBackY(viewport: ViewportSize, size: number, rng: () => number): number {
  const upperBandMax = Math.max(105, Math.min(200, viewport.height * 0.24 - size * 0.25));
  const useUpper = rng() < 0.72;
  if (useUpper) {
    return range(74, upperBandMax, rng);
  }
  const minY = Math.max(150, viewport.height * 0.28);
  const maxY = Math.max(minY + 40, viewport.height * 0.72 - size);
  return range(minY, maxY, rng);
}

/** Returns an open X pause coordinate avoiding provided keepout rects when possible */
function choosePauseX(
  viewport: ViewportSize,
  size: number,
  targetY: number,
  preferredSide: 'left' | 'right' | 'center',
  obstacles: PookieRect[],
  rng: () => number
): number {
  const margin = Math.max(28, viewport.width * 0.06);
  const maxX = Math.max(margin + 20, viewport.width - size - margin);
  const candidates: number[] = [];

  if (preferredSide === 'left') {
    candidates.push(range(margin, Math.min(maxX, viewport.width * 0.22), rng));
  } else if (preferredSide === 'right') {
    candidates.push(range(Math.max(margin, viewport.width * 0.76 - size), maxX, rng));
  } else {
    candidates.push(range(viewport.width * 0.28, viewport.width * 0.68, rng));
  }
  // Extra fallback candidates along the lower corners
  candidates.push(margin + 12, maxX - 12, viewport.width * 0.5 - size / 2);

  for (const cx of candidates) {
    const rect: PookieRect = {
      left: cx,
      top: targetY,
      right: cx + size,
      bottom: targetY + size,
    };
    const collides = obstacles.some(
      (obs) =>
        rect.left < obs.right &&
        rect.right > obs.left &&
        rect.top < obs.bottom &&
        rect.bottom > obs.top
    );
    if (!collides) {
      return Math.max(margin, Math.min(maxX, cx));
    }
  }
  return Math.max(margin, Math.min(maxX, candidates[0]));
}

function makeActorPlan(
  actorKey: string,
  characterId: PookieCharacterId,
  size: number,
  layer: PookieLayer,
  startDelayMs: number,
  segments: PookieSegment[]
): PookieActorPlan {
  const totalDurationMs = segments.reduce((acc, s) => acc + s.durationMs, 0);
  const first = segments[0];
  const initialFacing: 1 | -1 = first
    ? first.facingOverride ?? (first.toX >= first.fromX ? 1 : -1)
    : 1;
  return {
    actorKey,
    characterId,
    size,
    layer,
    startDelayMs,
    totalDurationMs,
    initialFacing,
    segments,
  };
}

const RUNNER_CAST: readonly PookieCharacterId[] = [
  'bunny',
  'puppy',
  'kitten',
  'fox',
  'hamster',
  'scientist_girl',
  'scientist_boy',
  'duckling',
  'bacteria',
];

const BIKE_CAST: readonly PookieCharacterId[] = [
  'scientist_girl',
  'scientist_boy',
  'scientist_coffee',
  'bunny',
  'teddy',
  'fox',
  'capybara',
];

const DANCE_CAST: readonly PookieCharacterId[] = [
  'bunny',
  'kitten',
  'puppy',
  'duckling',
  'teddy',
  'frog',
  'scientist_celebrate',
  'star',
  'sprite',
  'mushroom',
];

const READER_CAST: readonly PookieCharacterId[] = [
  'student_reading',
  'scientist_boy',
  'panda',
  'teddy',
  'fox',
  'bunny',
];

const SLEEPER_CAST: readonly PookieCharacterId[] = [
  'panda',
  'kitten',
  'fox',
  'capybara',
  'teddy',
  'cloud',
];

const EXPLORER_CAST: readonly PookieCharacterId[] = [
  'scientist_magnifying',
  'scientist_girl',
  'scientist_boy',
  'fox',
  'teddy',
  'bunny',
];

const SCIENCE_CAST: readonly PookieCharacterId[] = [
  'scientist_tube',
  'scientist_microscope',
  'scientist_watering',
  'yeast',
  'molecule',
  'dna',
];

const FANTASY_CAST: readonly PookieCharacterId[] = [
  'ghost',
  'star',
  'cloud',
  'sprite',
  'butterfly',
  'dna',
  'molecule',
];

const HOP_CAST: readonly PookieCharacterId[] = [
  'frog',
  'bunny',
  'duckling',
  'mushroom',
  'hamster',
  'puppy',
];

const ALL_ARCHETYPES: readonly PookieSceneArchetype[] = [
  'solo_sprint',
  'playful_chase',
  'bicycle_cruise',
  'buddy_group_walk',
  'stop_and_wave',
  'cozy_reader',
  'sleepy_wanderer',
  'dance_parade',
  'ball_play',
  'magnifying_explorer',
  'bubble_experiment',
  'fantasy_diagonal_drift',
  'hop_race',
];

const CHASE_PAIRS: ReadonlyArray<[PookieCharacterId, PookieCharacterId]> = [
  ['duckling', 'puppy'],
  ['butterfly', 'kitten'],
  ['star', 'fox'],
  ['yeast', 'bacteria'],
  ['sprite', 'bunny'],
  ['molecule', 'scientist_magnifying'],
];

const GROUP_TRIOS: ReadonlyArray<[PookieCharacterId, PookieCharacterId, PookieCharacterId]> = [
  ['scientist_girl', 'bunny', 'duckling'],
  ['scientist_boy', 'puppy', 'teddy'],
  ['panda', 'frog', 'mushroom'],
  ['kitten', 'hamster', 'sprite'],
  ['scientist_tube', 'capybara', 'yeast'],
];

export function planNextPookieScene(options: {
  sceneIndex: number;
  viewport: ViewportSize;
  obstacles?: PookieRect[];
  lastArchetype?: PookieSceneArchetype | null;
  rng?: () => number;
}): PookieScenePlan {
  const { sceneIndex, viewport, obstacles = [], lastArchetype = null } = options;
  const rng = options.rng ?? Math.random;
  const baseSize = getBaseSize(viewport);
  const offscreenPad = Math.max(96, baseSize + 36);
  const isNarrow = viewport.width < 640;

  // Choose an archetype avoiding immediate repetition
  const pool = lastArchetype
    ? ALL_ARCHETYPES.filter((a) => a !== lastArchetype)
    : ALL_ARCHETYPES;
  const archetype = pick(pool, rng);

  // Direction: true = left-to-right, false = right-to-left
  const leftToRight = rng() >= 0.48;
  const startX = (size: number) =>
    leftToRight ? -size - offscreenPad : viewport.width + offscreenPad;
  const endX = (size: number) =>
    leftToRight ? viewport.width + offscreenPad : -size - offscreenPad;
  const distFactor = Math.max(0.75, Math.min(1.65, viewport.width / 1280));
  const idPrefix = `scene-${sceneIndex}-${archetype}`;

  const allowBackLayer = sceneIndex > 0;
  let actors: PookieActorPlan[] = [];
  let layer: PookieLayer = 'front';
  let label = '';

  switch (archetype) {
    case 'solo_sprint': {
      const char = pick(RUNNER_CAST, rng);
      const size = Math.round(baseSize * range(0.92, 1.08, rng));
      layer = allowBackLayer && rng() < 0.2 ? 'back' : 'front';
      const y =
        layer === 'back'
          ? getMidBackY(viewport, size, rng)
          : getFloorY(viewport, size, rng);
      const dur = Math.round(range(6400, 8200, rng) * distFactor);
      actors = [
        makeActorPlan(`${idPrefix}-runner`, char, size, layer, 0, [
          {
            durationMs: dur,
            fromX: startX(size),
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'run',
            curveAmp: 4,
            curveCycles: 2,
            easing: 'easeInOut',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} sprinting across`;
      break;
    }

    case 'playful_chase': {
      const [leader, chaser] = pick(CHASE_PAIRS, rng);
      const s1 = Math.round(baseSize * 0.9);
      const s2 = Math.round(baseSize * 1.02);
      layer = allowBackLayer && rng() < 0.2 ? 'back' : 'front';
      const y =
        layer === 'back'
          ? getMidBackY(viewport, s2, rng)
          : getFloorY(viewport, s2, rng);
      const dur = Math.round(range(7000, 8800, rng) * distFactor);
      const isFlyer = leader === 'butterfly' || leader === 'star' || leader === 'sprite';
      actors = [
        makeActorPlan(`${idPrefix}-leader`, leader, s1, layer, 0, [
          {
            durationMs: dur,
            fromX: startX(s1),
            fromY: isFlyer ? y - 16 : y + 4,
            toX: endX(s1),
            toY: isFlyer ? y - 20 : y + 4,
            activity: isFlyer ? 'float' : 'skip',
            curveAmp: isFlyer ? 16 : 5,
            curveCycles: isFlyer ? 3 : 2,
            hopCount: isFlyer ? 0 : Math.round(4 * distFactor),
            hopHeight: isFlyer ? 0 : 18,
            easing: 'linear',
          },
        ]),
        makeActorPlan(`${idPrefix}-chaser`, chaser, s2, layer, 420, [
          {
            durationMs: dur + 180,
            fromX: startX(s2),
            fromY: y,
            toX: endX(s2),
            toY: y,
            activity: 'run',
            curveAmp: 6,
            curveCycles: 3,
            easing: 'easeInOut',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[chaser].name} playfully chasing ${POOKIE_CHARACTER_CATALOG[leader].name}`;
      break;
    }

    case 'bicycle_cruise': {
      const char = pick(BIKE_CAST, rng);
      const size = Math.round(baseSize * 1.08);
      layer = allowBackLayer && rng() < 0.18 ? 'back' : 'front';
      const y =
        layer === 'back'
          ? getMidBackY(viewport, size, rng)
          : getFloorY(viewport, size, rng);
      const dur = Math.round(range(6200, 8200, rng) * distFactor);
      actors = [
        makeActorPlan(`${idPrefix}-biker`, char, size, layer, 0, [
          {
            durationMs: dur,
            fromX: startX(size),
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'bike',
            curveAmp: 2.5,
            curveCycles: 2,
            easing: 'easeInOut',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} cycling across the lab`;
      break;
    }

    case 'buddy_group_walk': {
      const trio = pick(GROUP_TRIOS, rng);
      const count = isNarrow ? 2 : 3;
      layer = allowBackLayer && rng() < 0.2 ? 'back' : 'front';
      const yBase =
        layer === 'back'
          ? getMidBackY(viewport, baseSize, rng)
          : getFloorY(viewport, baseSize, rng);
      const dur = Math.round(range(7800, 10200, rng) * distFactor);
      actors = trio.slice(0, count).map((char, i) => {
        const size = Math.round(baseSize * (1 - i * 0.08));
        const yOff = i === 1 ? -6 : i === 2 ? 2 : 0;
        const act: PookieActivity =
          i === 0 ? 'walk' : i === 1 ? 'skip' : 'carry_books';
        return makeActorPlan(`${idPrefix}-buddy-${i}`, char, size, layer, i * 520, [
          {
            durationMs: dur,
            fromX: startX(size),
            fromY: yBase + yOff,
            toX: endX(size),
            toY: yBase + yOff,
            activity: act,
            hopCount: act === 'skip' ? Math.round(5 * distFactor) : 0,
            hopHeight: act === 'skip' ? 14 : 0,
            easing: 'linear',
          },
        ]);
      });
      label = 'Little group walking together';
      break;
    }

    case 'stop_and_wave': {
      const char = pick(
        ['scientist_girl', 'scientist_boy', 'bunny', 'kitten', 'teddy', 'frog'] as const,
        rng
      );
      const size = Math.round(baseSize * 1.04);
      layer = 'front';
      const y = getFloorY(viewport, size, rng);
      const pauseSide = leftToRight ? 'left' : 'right';
      const stopX = choosePauseX(viewport, size, y, pauseSide, obstacles, rng);
      const enterDur = Math.round(range(2400, 3200, rng));
      const waveDur = Math.round(range(2400, 3400, rng));
      const exitDur = Math.round(range(3200, 4400, rng) * distFactor);
      actors = [
        makeActorPlan(`${idPrefix}-waver`, char, size, layer, 0, [
          {
            durationMs: enterDur,
            fromX: startX(size),
            fromY: y,
            toX: stopX,
            toY: y,
            activity: 'walk',
            easing: 'easeOut',
          },
          {
            durationMs: waveDur,
            fromX: stopX,
            fromY: y,
            toX: stopX,
            toY: y,
            activity: 'wave',
            facingOverride: leftToRight ? 1 : -1,
            easing: 'linear',
          },
          {
            durationMs: exitDur,
            fromX: stopX,
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'skip',
            hopCount: Math.round(4 * distFactor),
            hopHeight: 16,
            easing: 'easeIn',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} stops to say hi!`;
      break;
    }

    case 'cozy_reader': {
      const char = pick(READER_CAST, rng);
      const size = Math.round(baseSize * 1.02);
      layer = 'front';
      const y = getFloorY(viewport, size, rng);
      const pauseSide = leftToRight ? 'left' : 'right';
      const stopX = choosePauseX(viewport, size, y, pauseSide, obstacles, rng);
      actors = [
        makeActorPlan(`${idPrefix}-reader`, char, size, layer, 0, [
          {
            durationMs: 2800,
            fromX: startX(size),
            fromY: y,
            toX: stopX,
            toY: y,
            activity: 'carry_books',
            easing: 'easeOut',
          },
          {
            durationMs: 3600,
            fromX: stopX,
            fromY: y,
            toX: stopX,
            toY: y,
            activity: 'read',
            facingOverride: leftToRight ? 1 : -1,
            easing: 'linear',
          },
          {
            durationMs: Math.round(4400 * distFactor),
            fromX: stopX,
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'walk',
            easing: 'easeIn',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} reading pathway notes`;
      break;
    }

    case 'sleepy_wanderer': {
      const char = pick(SLEEPER_CAST, rng);
      const size = Math.round(baseSize * 1.02);
      layer = 'front';
      const y = getFloorY(viewport, size, rng);
      const pauseSide = leftToRight ? 'right' : 'left';
      const stopX = choosePauseX(viewport, size, y, pauseSide, obstacles, rng);
      actors = [
        makeActorPlan(`${idPrefix}-sleeper`, char, size, layer, 0, [
          {
            durationMs: Math.round(3600 * distFactor),
            fromX: startX(size),
            fromY: y,
            toX: stopX,
            toY: y,
            activity: 'walk',
            easing: 'easeOut',
          },
          {
            durationMs: 3800,
            fromX: stopX,
            fromY: y,
            toX: stopX,
            toY: y,
            activity: 'sleep',
            facingOverride: leftToRight ? 1 : -1,
            easing: 'linear',
          },
          {
            durationMs: 2600,
            fromX: stopX,
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'walk',
            easing: 'easeIn',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} taking a tiny nap`;
      break;
    }

    case 'dance_parade': {
      const c1 = pick(DANCE_CAST, rng);
      const c2 = pick(
        DANCE_CAST.filter((c) => c !== c1),
        rng
      );
      const size = Math.round(baseSize * 0.98);
      layer = 'front';
      const y = getFloorY(viewport, size, rng);
      const midX = choosePauseX(viewport, size * 2, y, 'center', obstacles, rng);
      actors = [c1, c2].map((char, idx) => {
        const offset = idx * (size * 0.92);
        const stopAt = Math.min(viewport.width - size - 24, midX + offset);
        return makeActorPlan(`${idPrefix}-dancer-${idx}`, char, size, layer, idx * 340, [
          {
            durationMs: Math.round(2800 * distFactor),
            fromX: startX(size),
            fromY: y,
            toX: stopAt,
            toY: y,
            activity: 'skip',
            hopCount: 3,
            hopHeight: 15,
            easing: 'easeOut',
          },
          {
            durationMs: 3200,
            fromX: stopAt,
            fromY: y,
            toX: stopAt,
            toY: y,
            activity: 'dance',
            facingOverride: idx % 2 === 0 ? 1 : -1,
            easing: 'linear',
          },
          {
            durationMs: Math.round(3200 * distFactor),
            fromX: stopAt,
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'hop',
            hopCount: Math.round(4 * distFactor),
            hopHeight: 20,
            easing: 'easeIn',
          },
        ]);
      });
      label = 'Little dance break!';
      break;
    }

    case 'ball_play': {
      const char = pick(['puppy', 'kitten', 'bunny', 'scientist_boy', 'teddy', 'frog'] as const, rng);
      const size = Math.round(baseSize * 1.0);
      layer = 'front';
      const y = getFloorY(viewport, size, rng);
      const dur = Math.round(range(6200, 7800, rng) * distFactor);
      actors = [
        makeActorPlan(`${idPrefix}-ballplayer`, char, size, layer, 0, [
          {
            durationMs: dur,
            fromX: startX(size),
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'ball',
            hopCount: Math.round(4 * distFactor),
            hopHeight: 12,
            easing: 'linear',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} playing with a bouncy ball`;
      break;
    }

    case 'magnifying_explorer': {
      const char = pick(EXPLORER_CAST, rng);
      const size = Math.round(baseSize * 1.02);
      layer = allowBackLayer && rng() < 0.18 ? 'back' : 'front';
      const y =
        layer === 'back'
          ? getMidBackY(viewport, size, rng)
          : getFloorY(viewport, size, rng);
      const stopX = choosePauseX(viewport, size, y, leftToRight ? 'center' : 'left', obstacles, rng);
      actors = [
        makeActorPlan(`${idPrefix}-explorer`, char, size, layer, 0, [
          {
            durationMs: Math.round(3200 * distFactor),
            fromX: startX(size),
            fromY: y,
            toX: stopX,
            toY: y,
            activity: 'magnify',
            easing: 'easeOut',
          },
          {
            durationMs: 2200,
            fromX: stopX,
            fromY: y,
            toX: stopX,
            toY: y,
            activity: 'magnify',
            facingOverride: leftToRight ? 1 : -1,
            easing: 'linear',
          },
          {
            durationMs: Math.round(3600 * distFactor),
            fromX: stopX,
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'walk',
            easing: 'easeIn',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} investigating clues`;
      break;
    }

    case 'bubble_experiment': {
      const char = pick(SCIENCE_CAST, rng);
      const size = Math.round(baseSize * 1.02);
      layer = allowBackLayer && rng() < 0.18 ? 'back' : 'front';
      const y =
        layer === 'back'
          ? getMidBackY(viewport, size, rng)
          : getFloorY(viewport, size, rng);
      const dur = Math.round(range(7200, 9200, rng) * distFactor);
      actors = [
        makeActorPlan(`${idPrefix}-chemist`, char, size, layer, 0, [
          {
            durationMs: dur,
            fromX: startX(size),
            fromY: y,
            toX: endX(size),
            toY: y,
            activity: 'experiment',
            curveAmp: 4,
            curveCycles: 2,
            easing: 'easeInOut',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} carrying bubbling experiments`;
      break;
    }

    case 'fantasy_diagonal_drift': {
      const char = pick(FANTASY_CAST, rng);
      const companion = pick(
        FANTASY_CAST.filter((c) => c !== char),
        rng
      );
      const size = Math.round(baseSize * 0.96);
      layer = allowBackLayer && rng() < 0.32 ? 'back' : 'front';
      const yStart = getUpperSkyY(viewport, size, rng);
      const yEnd = Math.min(
        viewport.height - size - 64,
        yStart + range(60, Math.min(260, viewport.height * 0.32), rng)
      );
      const flipVert = rng() < 0.5;
      const fromY = flipVert ? yEnd : yStart;
      const toY = flipVert ? yStart : yEnd;
      const dur = Math.round(range(7400, 9600, rng) * distFactor);
      actors = [
        makeActorPlan(`${idPrefix}-fantasy-a`, char, size, layer, 0, [
          {
            durationMs: dur,
            fromX: startX(size),
            fromY,
            toX: endX(size),
            toY,
            activity: 'float',
            curveAmp: 22,
            curveCycles: 2.5,
            easing: 'easeInOut',
          },
        ]),
        makeActorPlan(
          `${idPrefix}-fantasy-b`,
          companion,
          Math.round(size * 0.72),
          layer,
          680,
          [
            {
              durationMs: dur,
              fromX: startX(size),
              fromY: fromY + 26,
              toX: endX(size),
              toY: toY + 18,
              activity: 'float',
              curveAmp: 18,
              curveCycles: 3,
              easing: 'easeInOut',
            },
          ]
        ),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[char].name} drifting across the sky`;
      break;
    }

    case 'hop_race': {
      const c1 = pick(HOP_CAST, rng);
      const c2 = pick(
        HOP_CAST.filter((c) => c !== c1),
        rng
      );
      const size = Math.round(baseSize * 0.94);
      layer = 'front';
      const y = getFloorY(viewport, size, rng);
      const hops = Math.max(5, Math.round(7 * distFactor));
      const d1 = Math.round(range(6800, 8200, rng) * distFactor);
      const d2 = Math.round(range(7200, 8800, rng) * distFactor);
      actors = [
        makeActorPlan(`${idPrefix}-hopper-0`, c1, size, layer, 0, [
          {
            durationMs: d1,
            fromX: startX(size),
            fromY: y - 4,
            toX: endX(size),
            toY: y - 4,
            activity: 'hop',
            hopCount: hops,
            hopHeight: 34,
            easing: 'linear',
          },
        ]),
        makeActorPlan(`${idPrefix}-hopper-1`, c2, Math.round(size * 0.92), layer, 320, [
          {
            durationMs: d2,
            fromX: startX(size),
            fromY: y + 4,
            toX: endX(size),
            toY: y + 4,
            activity: 'jump',
            hopCount: hops - 1,
            hopHeight: 42,
            easing: 'linear',
          },
        ]),
      ];
      label = `${POOKIE_CHARACTER_CATALOG[c1].name} & ${POOKIE_CHARACTER_CATALOG[c2].name} hop race!`;
      break;
    }
  }

  const totalSceneDurationMs = actors.reduce(
    (max, actor) => Math.max(max, actor.startDelayMs + actor.totalDurationMs),
    0
  );

  return {
    id: idPrefix,
    archetype,
    label,
    layer,
    actors,
    totalSceneDurationMs,
  };
}

/**
 * Evaluates a single actor's smooth position, velocity facing, bounce, squash-and-stretch,
 * tilt, and current activity at `elapsedMs` since the scene started.
 */
export function evaluateActorAtTime(
  actor: PookieActorPlan,
  elapsedMs: number
): EvaluatedActorPose {
  const localT = elapsedMs - actor.startDelayMs;
  const first = actor.segments[0];
  const last = actor.segments[actor.segments.length - 1];

  if (!first || !last) {
    return {
      x: -200,
      y: -200,
      bounceY: 0,
      scaleX: 1,
      scaleY: 1,
      facing: 1,
      tiltDeg: 0,
      activity: 'walk',
      opacity: 0,
      started: false,
      finished: true,
      hopPhase: 0,
    };
  }

  if (localT < 0) {
    return {
      x: first.fromX,
      y: first.fromY,
      bounceY: 0,
      scaleX: 1,
      scaleY: 1,
      facing: actor.initialFacing,
      tiltDeg: 0,
      activity: first.activity,
      opacity: 1,
      started: false,
      finished: false,
      hopPhase: 0,
    };
  }

  if (localT >= actor.totalDurationMs) {
    return {
      x: last.toX,
      y: last.toY,
      bounceY: 0,
      scaleX: 1,
      scaleY: 1,
      facing: last.facingOverride ?? (last.toX >= last.fromX ? 1 : -1),
      tiltDeg: 0,
      activity: last.activity,
      opacity: 0,
      started: true,
      finished: true,
      hopPhase: 0,
    };
  }

  // Locate active segment
  let cursor = 0;
  let seg = last;
  let segElapsed = 0;
  for (const candidate of actor.segments) {
    if (localT < cursor + candidate.durationMs) {
      seg = candidate;
      segElapsed = localT - cursor;
      break;
    }
    cursor += candidate.durationMs;
  }

  const rawProgress = seg.durationMs > 0 ? segElapsed / seg.durationMs : 1;
  const eased = applyEasing(rawProgress, seg.easing);

  const dx = seg.toX - seg.fromX;
  const x = seg.fromX + dx * eased;
  let y = seg.fromY + (seg.toY - seg.fromY) * eased;

  if (seg.curveAmp && seg.curveCycles) {
    y += Math.sin(rawProgress * Math.PI * 2 * seg.curveCycles) * seg.curveAmp;
  }

  const facing: 1 | -1 =
    seg.facingOverride ?? (Math.abs(dx) > 0.5 ? (dx >= 0 ? 1 : -1) : actor.initialFacing);

  let bounceY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let tiltDeg = 0;
  let hopPhase = 0;

  // Authentic cartoon biomechanics synchronized to footsteps / hops / activities
  if (seg.hopCount && seg.hopCount > 0 && seg.hopHeight && seg.hopHeight > 0) {
    const cycle = (rawProgress * seg.hopCount) % 1;
    hopPhase = cycle;
    // Brief anticipation & landing squash on ground edges [0..0.12] and [0.88..1]
    if (cycle < 0.12) {
      const k = Math.sin((cycle / 0.12) * Math.PI);
      scaleX = 1 + k * 0.12;
      scaleY = 1 - k * 0.12;
      bounceY = k * 2.5;
    } else if (cycle > 0.88) {
      const k = Math.sin(((cycle - 0.88) / 0.12) * Math.PI);
      scaleX = 1 + k * 0.14;
      scaleY = 1 - k * 0.14;
      bounceY = k * 3;
    } else {
      const airU = (cycle - 0.12) / 0.76;
      const arc = 4 * airU * (1 - airU); // parabolic 0 -> 1 -> 0
      bounceY = -arc * seg.hopHeight;
      const stretch = Math.sin(airU * Math.PI) * 0.08;
      scaleX = 1 - stretch * 0.65;
      scaleY = 1 + stretch;
      tiltDeg = (airU < 0.5 ? -6 : 5) * facing;
    }
  } else {
    switch (seg.activity) {
      case 'run': {
        const stride = (segElapsed / 290) * Math.PI * 2;
        const step = Math.abs(Math.sin(stride));
        bounceY = -step * 9.5;
        scaleX = 1 + (1 - step) * 0.04;
        scaleY = 1 - (1 - step) * 0.035;
        tiltDeg = 8.5 * facing + Math.sin(stride) * 2.2;
        break;
      }
      case 'walk':
      case 'carry_books':
      case 'magnify':
      case 'experiment': {
        const stride = (segElapsed / 560) * Math.PI * 2;
        const step = Math.abs(Math.sin(stride));
        bounceY = -step * 4.5;
        tiltDeg = Math.sin(stride) * 3.5;
        break;
      }
      case 'bike': {
        const pedal = (segElapsed / 460) * Math.PI * 2;
        bounceY = -Math.abs(Math.sin(pedal)) * 2.5;
        tiltDeg = 4 * facing + Math.sin(pedal) * 1.4;
        break;
      }
      case 'dance': {
        const beat = (segElapsed / 420) * Math.PI * 2;
        const jump = Math.abs(Math.sin(beat));
        bounceY = -jump * 10;
        tiltDeg = Math.sin(beat / 2) * 11;
        scaleX = 1 + (1 - jump) * 0.07;
        scaleY = 1 - (1 - jump) * 0.06;
        break;
      }
      case 'wave': {
        const sway = (segElapsed / 680) * Math.PI * 2;
        bounceY = -Math.abs(Math.sin(sway)) * 3;
        tiltDeg = Math.sin(sway) * 4.5;
        break;
      }
      case 'sleep': {
        const breath = (segElapsed / 1800) * Math.PI * 2;
        scaleX = 1 + Math.sin(breath) * 0.025;
        scaleY = 1 - Math.sin(breath) * 0.025;
        tiltDeg = 3 * facing;
        break;
      }
      case 'read': {
        const nod = (segElapsed / 1400) * Math.PI * 2;
        bounceY = Math.sin(nod) * 1.2;
        tiltDeg = Math.sin(nod) * 2;
        break;
      }
      case 'float': {
        const bob = (segElapsed / 1200) * Math.PI * 2;
        bounceY = Math.sin(bob) * 5;
        tiltDeg = Math.sin(bob) * 5.5;
        break;
      }
      default:
        break;
    }
  }

  return {
    x,
    y,
    bounceY,
    scaleX,
    scaleY,
    facing,
    tiltDeg,
    activity: seg.activity,
    opacity: 1,
    started: true,
    finished: false,
    hopPhase,
  };
}
