import React, { useEffect, useRef, useState } from 'react';
import {
  PookieActivity,
  PookieRect,
  PookieSceneArchetype,
  PookieScenePlan,
  evaluateActorAtTime,
  planNextPookieScene,
  sampleNextQuietIntervalMs,
} from '../simulation/pookieDirector';
import { PookieStageActor } from './PookieStageActor';

/**
 * Samples unobstructed screen regions so stationary pauses (wave / read / sleep)
 * avoid sitting on top of active cards, charts, or controls.
 */
function sampleKeepoutRects(): PookieRect[] {
  if (typeof document === 'undefined') return [];
  const selectors = [
    '[data-pathway-card]',
    'aside',
    '[role="dialog"]',
    '#pathwaySvg',
    'header',
  ];
  const nodes = document.querySelectorAll(selectors.join(','));
  const rects: PookieRect[] = [];
  nodes.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 120 && r.height > 80) {
      rects.push({
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
      });
    }
  });
  return rects;
}

/**
 * Full-viewport non-interactive Pookie Character Animation Manager.
 *
 * - Runs a single global requestAnimationFrame loop across the whole app.
 * - Spawns surprise scenes every 5–12s (first surprise arrives quickly in 1.8–3.2s).
 * - Animates position, facing flip, bounce, squash-and-stretch, and tilt purely via
 *   direct DOM transform writes (zero 60fps React re-renders).
 * - Separates actors across a `back` layer (passing gently behind cards at z-[2])
 *   and a `front` open-margin/floor layer (z-[35])—never blocking clicks or content.
 * - Automatically pauses when the browser tab is hidden or prefers-reduced-motion is set.
 */
export const PookieStageOverlay: React.FC = () => {
  const [activeScene, setActiveScene] = useState<PookieScenePlan | null>(null);
  const [actorActivities, setActorActivities] = useState<Record<string, PookieActivity>>({});
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const actorElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const shadowElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const activeSceneRef = useRef<PookieScenePlan | null>(null);
  const lastArchetypeRef = useRef<PookieSceneArchetype | null>(null);
  const sceneIndexRef = useRef<number>(0);
  const activitiesCacheRef = useRef<Record<string, PookieActivity>>({});

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      activeSceneRef.current = null;
      setActiveScene(null);
      return;
    }

    let disposed = false;
    let timerId: number | null = null;
    let rafId: number | null = null;
    let sceneStartMs = 0;
    let pausedAtMs: number | null = null;
    let accumulatedPauseMs = 0;

    const clearScheduled = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const scheduleNextScene = (isInitial: boolean) => {
      if (disposed) return;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      const delay = sampleNextQuietIntervalMs(isInitial);
      timerId = window.setTimeout(() => {
        if (disposed || document.hidden) {
          scheduleNextScene(false);
          return;
        }
        startNewScene();
      }, delay);
    };

    const stepFrame = (now: number) => {
      if (disposed || document.hidden) return;
      const scene = activeSceneRef.current;
      if (!scene) return;

      const elapsed = now - sceneStartMs - accumulatedPauseMs;
      let anyRunning = false;
      let activityChanged = false;

      for (const actor of scene.actors) {
        const pose = evaluateActorAtTime(actor, elapsed);
        if (!pose.finished) anyRunning = true;

        const el = actorElsRef.current[actor.actorKey];
        if (el) {
          if (!pose.started || pose.finished) {
            el.style.opacity = '0';
          } else {
            el.style.opacity = String(pose.opacity);
            el.style.transform =
              `translate3d(${pose.x.toFixed(1)}px, ${(pose.y + pose.bounceY).toFixed(1)}px, 0) ` +
              `rotate(${pose.tiltDeg.toFixed(2)}deg) ` +
              `scale(${(pose.scaleX * pose.facing).toFixed(3)}, ${pose.scaleY.toFixed(3)})`;
          }
        }

        const shadow = shadowElsRef.current[actor.actorKey];
        if (shadow) {
          if (!pose.started || pose.finished) {
            shadow.style.opacity = '0';
          } else {
            const lift = Math.max(0, -pose.bounceY);
            const shScale = Math.max(0.45, 1 - lift / 68);
            const shOpacity = Math.max(0.18, 0.55 - lift / 120);
            shadow.style.opacity = shOpacity.toFixed(2);
            shadow.style.transform =
              `translate3d(${(pose.x + actor.size * 0.25).toFixed(1)}px, ${(pose.y + actor.size * 1.16).toFixed(1)}px, 0) ` +
              `scaleX(${shScale.toFixed(2)})`;
          }
        }

        if (activitiesCacheRef.current[actor.actorKey] !== pose.activity) {
          activitiesCacheRef.current[actor.actorKey] = pose.activity;
          activityChanged = true;
        }
      }

      if (activityChanged) {
        setActorActivities({ ...activitiesCacheRef.current });
      }

      if (anyRunning && elapsed < scene.totalSceneDurationMs + 250) {
        rafId = window.requestAnimationFrame(stepFrame);
      } else {
        activeSceneRef.current = null;
        activitiesCacheRef.current = {};
        setActiveScene(null);
        setActorActivities({});
        scheduleNextScene(false);
      }
    };

    const startNewScene = () => {
      if (disposed) return;
      const viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      if (viewport.width < 280 || viewport.height < 280) {
        scheduleNextScene(false);
        return;
      }

      const plan = planNextPookieScene({
        sceneIndex: sceneIndexRef.current++,
        viewport,
        obstacles: sampleKeepoutRects(),
        lastArchetype: lastArchetypeRef.current,
      });

      lastArchetypeRef.current = plan.archetype;
      activeSceneRef.current = plan;

      const initialActs: Record<string, PookieActivity> = {};
      for (const a of plan.actors) {
        initialActs[a.actorKey] = a.segments[0]?.activity ?? 'walk';
      }
      activitiesCacheRef.current = initialActs;
      setActorActivities(initialActs);
      setActiveScene(plan);

      sceneStartMs = performance.now();
      accumulatedPauseMs = 0;
      pausedAtMs = null;
      rafId = window.requestAnimationFrame(stepFrame);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pausedAtMs = performance.now();
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        if (pausedAtMs !== null) {
          accumulatedPauseMs += performance.now() - pausedAtMs;
          pausedAtMs = null;
        }
        if (activeSceneRef.current && rafId === null) {
          rafId = window.requestAnimationFrame(stepFrame);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    scheduleNextScene(true);

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearScheduled();
      activeSceneRef.current = null;
    };
  }, [reducedMotion]);

  if (reducedMotion || !activeScene) {
    return null;
  }

  const backActors = activeScene.actors.filter((a) => a.layer === 'back');
  const frontActors = activeScene.actors.filter((a) => a.layer === 'front');

  const renderActors = (actors: typeof activeScene.actors) =>
    actors.map((actor) => {
      const activity =
        actorActivities[actor.actorKey] ?? actor.segments[0]?.activity ?? 'walk';
      const isFloating =
        activity === 'float' ||
        actor.characterId === 'ghost' ||
        actor.characterId === 'cloud' ||
        actor.characterId === 'butterfly' ||
        actor.characterId === 'star';

      return (
        <React.Fragment key={actor.actorKey}>
          {!isFloating && (
            <div
              ref={(el) => {
                shadowElsRef.current[actor.actorKey] = el;
              }}
              style={{
                width: Math.round(actor.size * 0.72),
                height: 8,
                opacity: 0,
                transform: 'translate3d(-300px, -300px, 0)',
              }}
              className="fixed top-0 left-0 rounded-full bg-[#D9B6C1]/60 will-change-transform pointer-events-none"
            />
          )}
          <div
            ref={(el) => {
              actorElsRef.current[actor.actorKey] = el;
            }}
            data-pookie-actor={actor.characterId}
            data-pookie-activity={activity}
            style={{
              opacity: 0,
              transform: 'translate3d(-300px, -300px, 0)',
              transformOrigin: 'center bottom',
            }}
            className="fixed top-0 left-0 will-change-transform pointer-events-none"
          >
            <PookieStageActor
              characterId={actor.characterId}
              activity={activity}
              size={actor.size}
            />
          </div>
        </React.Fragment>
      );
    });

  return (
    <>
      {backActors.length > 0 && (
        <div
          id="pookieStageBack"
          data-pookie-layer="back"
          data-pookie-scene={activeScene.archetype}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none overflow-hidden z-[2]"
        >
          {renderActors(backActors)}
        </div>
      )}
      {frontActors.length > 0 && (
        <div
          id="pookieStageFront"
          data-pookie-layer="front"
          data-pookie-scene={activeScene.archetype}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none overflow-hidden z-[35]"
        >
          {renderActors(frontActors)}
        </div>
      )}
    </>
  );
};
