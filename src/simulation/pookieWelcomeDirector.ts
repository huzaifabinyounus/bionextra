import { PookieActivity } from './pookieDirector';
import { PookieCharacterId } from './pookieWorld';

export interface WelcomeRoamerSpec {
  id: string;
  characterId: PookieCharacterId;
  activity: PookieActivity;
  lane: 'sky' | 'ground_back' | 'ground_front';
  direction: 1 | -1; // 1 = left→right, -1 = right→left
  sizeDesktop: number;
  sizeMobile: number;
  yFraction: number; // viewport height fraction (0..1)
  speedPxPerSec: number;
  initialPhase: number; // 0..1 position across track on first frame so screen is alive immediately
  bobAmp: number;
  hopAmp: number;
  hopFreq: number;
  tiltAmpDeg: number;
}

export interface WelcomeCornerBuddySpec {
  id: string;
  characterId: PookieCharacterId;
  activity: PookieActivity;
  side: 'left' | 'right';
  slot: 'upper' | 'lower';
  sizeDesktop: number;
  sizeMobile: number;
  exitDirection: 1 | -1;
}

export interface WelcomeRoamerPose {
  x: number;
  y: number;
  facing: 1 | -1;
  tiltDeg: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
}

/**
 * Curated cast spanning every requested category:
 * - Cartoon boys & girls / tiny scientists in lab coats
 * - Bunnies, kittens, puppies, pandas, ducklings, teddy bears, foxes
 * - Fantasy creatures (cloud, star, butterfly, sprite)
 * - Biological buddies (DNA, molecule, yeast)
 */
export const WELCOME_ROAMERS: readonly WelcomeRoamerSpec[] = [
  // === UPPER SKY DRIFTING LANE ===
  {
    id: 'sky-dna',
    characterId: 'dna',
    activity: 'float',
    lane: 'sky',
    direction: 1,
    sizeDesktop: 54,
    sizeMobile: 38,
    yFraction: 0.13,
    speedPxPerSec: 46,
    initialPhase: 0.16,
    bobAmp: 12,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 5,
  },
  {
    id: 'sky-butterfly',
    characterId: 'butterfly',
    activity: 'float',
    lane: 'sky',
    direction: -1,
    sizeDesktop: 46,
    sizeMobile: 32,
    yFraction: 0.18,
    speedPxPerSec: 62,
    initialPhase: 0.78,
    bobAmp: 16,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 8,
  },
  {
    id: 'sky-molecule',
    characterId: 'molecule',
    activity: 'float',
    lane: 'sky',
    direction: -1,
    sizeDesktop: 50,
    sizeMobile: 34,
    yFraction: 0.25,
    speedPxPerSec: 40,
    initialPhase: 0.36,
    bobAmp: 10,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 4,
  },
  {
    id: 'sky-sprite',
    characterId: 'sprite',
    activity: 'float',
    lane: 'sky',
    direction: 1,
    sizeDesktop: 44,
    sizeMobile: 32,
    yFraction: 0.09,
    speedPxPerSec: 54,
    initialPhase: 0.68,
    bobAmp: 14,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 6,
  },
  {
    id: 'sky-star',
    characterId: 'star',
    activity: 'float',
    lane: 'sky',
    direction: 1,
    sizeDesktop: 42,
    sizeMobile: 30,
    yFraction: 0.22,
    speedPxPerSec: 36,
    initialPhase: 0.9,
    bobAmp: 11,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 7,
  },

  // === GROUND BACK PROMENADE (soft group walking & cycling) ===
  {
    id: 'back-boy-books',
    characterId: 'scientist_boy',
    activity: 'carry_books',
    lane: 'ground_back',
    direction: 1,
    sizeDesktop: 58,
    sizeMobile: 40,
    yFraction: 0.78,
    speedPxPerSec: 58,
    initialPhase: 0.14,
    bobAmp: 4,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 2.5,
  },
  {
    id: 'back-panda-bike',
    characterId: 'panda',
    activity: 'bike',
    lane: 'ground_back',
    direction: -1,
    sizeDesktop: 60,
    sizeMobile: 42,
    yFraction: 0.77,
    speedPxPerSec: 88,
    initialPhase: 0.82,
    bobAmp: 2.5,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 2,
  },
  {
    id: 'back-lab-girl',
    characterId: 'scientist_tube',
    activity: 'experiment',
    lane: 'ground_back',
    direction: 1,
    sizeDesktop: 56,
    sizeMobile: 40,
    yFraction: 0.785,
    speedPxPerSec: 58,
    initialPhase: 0.22, // walks behind boy as a cozy pair
    bobAmp: 4,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 3,
  },
  {
    id: 'back-fox-magnify',
    characterId: 'fox',
    activity: 'magnify',
    lane: 'ground_back',
    direction: -1,
    sizeDesktop: 54,
    sizeMobile: 38,
    yFraction: 0.79,
    speedPxPerSec: 52,
    initialPhase: 0.56,
    bobAmp: 4,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 3,
  },

  // === GROUND FRONT LIVELY PARADE (running, hopping, chasing, playing) ===
  {
    id: 'front-bunny-hop',
    characterId: 'bunny',
    activity: 'hop',
    lane: 'ground_front',
    direction: 1,
    sizeDesktop: 64,
    sizeMobile: 44,
    yFraction: 0.835,
    speedPxPerSec: 92,
    initialPhase: 0.31,
    bobAmp: 0,
    hopAmp: 28,
    hopFreq: 1.55,
    tiltAmpDeg: 4,
  },
  {
    id: 'front-puppy-run',
    characterId: 'puppy',
    activity: 'run',
    lane: 'ground_front',
    direction: 1,
    sizeDesktop: 62,
    sizeMobile: 42,
    yFraction: 0.845,
    speedPxPerSec: 112,
    initialPhase: 0.08,
    bobAmp: 5.5,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 5,
  },
  {
    id: 'front-kitten-ball',
    characterId: 'kitten',
    activity: 'ball',
    lane: 'ground_front',
    direction: -1,
    sizeDesktop: 62,
    sizeMobile: 42,
    yFraction: 0.84,
    speedPxPerSec: 68,
    initialPhase: 0.71,
    bobAmp: 4.5,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 3.5,
  },
  {
    id: 'front-duck-skip',
    characterId: 'duckling',
    activity: 'skip',
    lane: 'ground_front',
    direction: -1,
    sizeDesktop: 56,
    sizeMobile: 38,
    yFraction: 0.855,
    speedPxPerSec: 78,
    initialPhase: 0.92,
    bobAmp: 0,
    hopAmp: 18,
    hopFreq: 1.75,
    tiltAmpDeg: 4.5,
  },
  {
    id: 'front-teddy-walk',
    characterId: 'teddy',
    activity: 'dance',
    lane: 'ground_front',
    direction: 1,
    sizeDesktop: 60,
    sizeMobile: 42,
    yFraction: 0.85,
    speedPxPerSec: 48,
    initialPhase: 0.52,
    bobAmp: 5,
    hopAmp: 0,
    hopFreq: 0,
    tiltAmpDeg: 3,
  },
  {
    id: 'front-scientist-girl',
    characterId: 'scientist_girl',
    activity: 'skip',
    lane: 'ground_front',
    direction: -1,
    sizeDesktop: 64,
    sizeMobile: 44,
    yFraction: 0.845,
    speedPxPerSec: 74,
    initialPhase: 0.44,
    bobAmp: 0,
    hopAmp: 16,
    hopFreq: 1.35,
    tiltAmpDeg: 3.5,
  },
  {
    id: 'front-yeast-hop',
    characterId: 'yeast',
    activity: 'hop',
    lane: 'ground_front',
    direction: 1,
    sizeDesktop: 52,
    sizeMobile: 36,
    yFraction: 0.86,
    speedPxPerSec: 66,
    initialPhase: 0.64,
    bobAmp: 0,
    hopAmp: 20,
    hopFreq: 1.6,
    tiltAmpDeg: 4,
  },
];

/** Friendly animated buddies framing the central welcome card */
export const WELCOME_GREETERS: readonly WelcomeCornerBuddySpec[] = [
  {
    id: 'greet-left-scientist',
    characterId: 'scientist_celebrate',
    activity: 'wave',
    side: 'left',
    slot: 'upper',
    sizeDesktop: 72,
    sizeMobile: 48,
    exitDirection: -1,
  },
  {
    id: 'greet-right-microscope',
    characterId: 'scientist_microscope',
    activity: 'experiment',
    side: 'right',
    slot: 'upper',
    sizeDesktop: 70,
    sizeMobile: 48,
    exitDirection: 1,
  },
  {
    id: 'greet-left-reader',
    characterId: 'student_reading',
    activity: 'read',
    side: 'left',
    slot: 'lower',
    sizeDesktop: 68,
    sizeMobile: 44,
    exitDirection: -1,
  },
  {
    id: 'greet-right-cloud',
    characterId: 'cloud',
    activity: 'float',
    side: 'right',
    slot: 'lower',
    sizeDesktop: 66,
    sizeMobile: 44,
    exitDirection: 1,
  },
];

/**
 * Evaluates a roaming character's seamless wrap-around cartoon pose across the full viewport.
 * When `exitProgress > 0`, characters turn/dash briskly offscreen toward their exit edge
 * for a joyful goodbye transition into the main website.
 */
export function evaluateWelcomeRoamer(
  spec: WelcomeRoamerSpec,
  elapsedSec: number,
  viewportWidth: number,
  viewportHeight: number,
  exitProgress = 0
): WelcomeRoamerPose {
  const isMobile = viewportWidth < 640;
  const size = isMobile ? spec.sizeMobile : spec.sizeDesktop;
  const pad = size + 72;
  const trackSpan = Math.max(360, viewportWidth + pad * 2);

  // Seamless looping progress along full viewport width (including offscreen entry/exit)
  const rawProgress =
    spec.initialPhase + (elapsedSec * spec.speedPxPerSec) / trackSpan;
  const wrapped = ((rawProgress % 1) + 1) % 1;

  let x =
    spec.direction === 1
      ? -pad + wrapped * trackSpan
      : viewportWidth + pad - wrapped * trackSpan;

  const baseY = Math.max(
    42,
    Math.min(viewportHeight - size - 26, viewportHeight * spec.yFraction - size * 0.6)
  );

  // Vertical motion: smooth sinusoidal bob or snappy parabolic hop with squash-and-stretch
  let offsetY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let tiltDeg = 0;

  if (spec.hopAmp > 0 && spec.hopFreq > 0) {
    const hopPhase = ((elapsedSec * spec.hopFreq + spec.initialPhase * 3) % 1 + 1) % 1;
    // Ease both ends of each hop so takeoff and landing don't snap at the loop seam.
    const easedPhase = hopPhase * hopPhase * (3 - 2 * hopPhase);
    const arc = Math.sin(Math.PI * easedPhase);
    offsetY = -arc * spec.hopAmp;
    const landingDistance = Math.min(hopPhase, 1 - hopPhase);
    const landingBlend = 1 - Math.min(1, landingDistance / 0.12);
    const flightStretch = Math.sin(Math.PI * hopPhase);
    scaleX = 1 + landingBlend * 0.1 - flightStretch * 0.035;
    scaleY = 1 - landingBlend * 0.09 + flightStretch * 0.055;
    tiltDeg = Math.cos(2 * Math.PI * hopPhase) * spec.tiltAmpDeg * spec.direction * (0.25 + arc * 0.75);
  } else {
    const wave = Math.sin(elapsedSec * (spec.lane === 'sky' ? 1.8 : 5.4) + spec.initialPhase * 9);
    offsetY = wave * spec.bobAmp;
    tiltDeg = Math.cos(elapsedSec * (spec.lane === 'sky' ? 1.3 : 4.2) + spec.initialPhase * 7) * spec.tiltAmpDeg;
  }

  // Goodbye exit scatter: dash smoothly offscreen when START EXPLORING is clicked
  const exit = Math.max(0, Math.min(1, exitProgress));
  let opacity = 1;
  if (exit > 0) {
    const easedExit = exit * exit * (3 - 2 * exit);
    const dashDist = viewportWidth * 0.65 + pad;
    x += spec.direction * easedExit * dashDist;
    offsetY -= Math.sin(exit * Math.PI) * (spec.lane === 'sky' ? 42 : 22);
    opacity = Math.max(0, 1 - Math.max(0, (exit - 0.52) / 0.48));
  }

  return {
    x,
    y: baseY + offsetY,
    facing: spec.direction,
    tiltDeg,
    scaleX,
    scaleY,
    opacity,
  };
}
