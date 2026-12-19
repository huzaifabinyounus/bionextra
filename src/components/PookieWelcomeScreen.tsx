import React, { useEffect, useRef, useState } from 'react';
import {
  WELCOME_GREETERS,
  WELCOME_ROAMERS,
  evaluateWelcomeRoamer,
} from '../simulation/pookieWelcomeDirector';
import { PookieCharacter } from './PookieCharacters';
import { PookieStageActor } from './PookieStageActor';

interface PookieWelcomeScreenProps {
  onStartExit?: () => void;
  onEnter: () => void;
}

const BURST_PARTICLES = [
  { angle: -155, dist: 145, color: '#F4BFCB', kind: 'heart', delay: 0 },
  { angle: -125, dist: 168, color: '#F7E3A5', kind: 'star', delay: 20 },
  { angle: -95, dist: 155, color: '#BFDFF2', kind: 'dot', delay: 10 },
  { angle: -65, dist: 175, color: '#D8C9F0', kind: 'heart', delay: 30 },
  { angle: -35, dist: 150, color: '#C5E5D1', kind: 'star', delay: 15 },
  { angle: -10, dist: 165, color: '#F4CFB8', kind: 'dot', delay: 25 },
  { angle: 18, dist: 152, color: '#F4BFCB', kind: 'star', delay: 5 },
  { angle: 48, dist: 168, color: '#D8C9F0', kind: 'heart', delay: 35 },
  { angle: 82, dist: 148, color: '#F7E3A5', kind: 'dot', delay: 15 },
  { angle: 112, dist: 166, color: '#C5E5D1', kind: 'star', delay: 20 },
  { angle: 142, dist: 158, color: '#BFDFF2', kind: 'heart', delay: 10 },
  { angle: 172, dist: 146, color: '#F4CFB8', kind: 'dot', delay: 30 },
] as const;

const EXIT_DURATION_MS = 1050;

const PastelHeart: React.FC<{ color: string; size?: number; className?: string }> = ({
  color,
  size = 18,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 20.5C12 20.5 4 15.2 4 9.2C4 6.3 6.2 4.2 8.8 4.2C10.5 4.2 11.6 5.2 12 6.3C12.4 5.2 13.5 4.2 15.2 4.2C17.8 4.2 20 6.3 20 9.2C20 15.2 12 20.5 12 20.5Z"
      fill={color}
      stroke="#594A50"
      strokeWidth="1.2"
      strokeOpacity="0.45"
    />
  </svg>
);

const PastelFlower: React.FC<{ petalColor: string; size?: number; className?: string }> = ({
  petalColor,
  size = 24,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="14" cy="7.5" r="4.6" fill={petalColor} stroke="#594A50" strokeWidth="1" strokeOpacity="0.35" />
    <circle cx="20.2" cy="12" r="4.6" fill={petalColor} stroke="#594A50" strokeWidth="1" strokeOpacity="0.35" />
    <circle cx="17.8" cy="19.3" r="4.6" fill={petalColor} stroke="#594A50" strokeWidth="1" strokeOpacity="0.35" />
    <circle cx="10.2" cy="19.3" r="4.6" fill={petalColor} stroke="#594A50" strokeWidth="1" strokeOpacity="0.35" />
    <circle cx="7.8" cy="12" r="4.6" fill={petalColor} stroke="#594A50" strokeWidth="1" strokeOpacity="0.35" />
    <circle cx="14" cy="14" r="4" fill="#F7E3A5" stroke="#594A50" strokeWidth="1" strokeOpacity="0.4" />
  </svg>
);

const PastelStar: React.FC<{ color: string; size?: number; className?: string }> = ({
  color,
  size = 22,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 2L14.5 9.2L22 12L14.5 14.8L12 22L9.5 14.8L2 12L9.5 9.2L12 2Z"
      fill={color}
      stroke="#594A50"
      strokeWidth="1"
      strokeOpacity="0.35"
    />
  </svg>
);

export const PookieWelcomeScreen: React.FC<PookieWelcomeScreenProps> = ({
  onStartExit,
  onEnter,
}) => {
  const [phase, setPhase] = useState<'idle' | 'exiting'>('idle');
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const roamerElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const shadowElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const exitStartRef = useRef<number | null>(null);
  const phaseRef = useRef<'idle' | 'exiting'>('idle');
  const enteredRef = useRef<boolean>(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Dedicated Welcome Stage rAF loop (100% stopped and cleaned up on unmount)
  useEffect(() => {
    let disposed = false;
    let rafId: number | null = null;
    const startMs = performance.now();
    let pausedAtMs: number | null = null;
    let pausedAccumMs = 0;

    const renderFrame = (now: number) => {
      if (disposed) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const elapsedSec = Math.max(0, (now - startMs - pausedAccumMs) / 1000);

      let exitProgress = 0;
      if (phaseRef.current === 'exiting' && exitStartRef.current !== null) {
        exitProgress = Math.min(1, (now - exitStartRef.current) / EXIT_DURATION_MS);
      }

      for (const spec of WELCOME_ROAMERS) {
        const pose = evaluateWelcomeRoamer(
          spec,
          reducedMotion ? 0 : elapsedSec,
          vw,
          vh,
          exitProgress
        );
        const el = roamerElsRef.current[spec.id];
        if (el) {
          el.style.transform =
            `translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px, 0) ` +
            `rotate(${pose.tiltDeg.toFixed(2)}deg) ` +
            `scale(${(pose.scaleX * pose.facing).toFixed(3)}, ${pose.scaleY.toFixed(3)})`;
          el.style.opacity = pose.opacity.toFixed(3);
        }

        const shadow = shadowElsRef.current[spec.id];
        if (shadow && spec.lane !== 'sky') {
          const size = vw < 640 ? spec.sizeMobile : spec.sizeDesktop;
          const baseGroundY = Math.max(
            42,
            Math.min(vh - size - 26, vh * spec.yFraction - size * 0.6)
          );
          const lift = Math.max(0, baseGroundY - pose.y);
          const shScale = Math.max(0.45, 1 - lift / 58);
          shadow.style.transform =
            `translate3d(${(pose.x + size * 0.24).toFixed(1)}px, ${(baseGroundY + size * 1.17).toFixed(1)}px, 0) ` +
            `scaleX(${shScale.toFixed(2)})`;
          shadow.style.opacity = (pose.opacity * Math.max(0.18, 0.45 - lift / 120)).toFixed(3);
        }
      }

      if (!reducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    // Draw initial frame immediately so zero empty flash occurs
    renderFrame(performance.now());

    const onVisibility = () => {
      if (document.hidden) {
        pausedAtMs = performance.now();
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        if (pausedAtMs !== null) {
          pausedAccumMs += performance.now() - pausedAtMs;
          pausedAtMs = null;
        }
        if (!reducedMotion && rafId === null && !disposed) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      }
    };

    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }, [reducedMotion]);

  // Trigger clean exit timer when START EXPLORING is clicked
  useEffect(() => {
    if (phase !== 'exiting') return;
    const duration = reducedMotion ? 220 : EXIT_DURATION_MS;
    const timer = window.setTimeout(() => {
      if (!enteredRef.current) {
        enteredRef.current = true;
        onEnter();
      }
    }, duration);
    return () => window.clearTimeout(timer);
  }, [phase, reducedMotion, onEnter]);

  const handleStartClick = () => {
    if (phaseRef.current === 'exiting') return;
    phaseRef.current = 'exiting';
    exitStartRef.current = performance.now();
    onStartExit?.();
    setPhase('exiting');
  };

  const skyRoamers = WELCOME_ROAMERS.filter((r) => r.lane === 'sky');
  const backRoamers = WELCOME_ROAMERS.filter((r) => r.lane === 'ground_back');
  const frontRoamers = WELCOME_ROAMERS.filter((r) => r.lane === 'ground_front');

  const renderRoamerList = (list: typeof WELCOME_ROAMERS) =>
    list.map((spec) => {
      const size = isMobile ? spec.sizeMobile : spec.sizeDesktop;
      return (
        <React.Fragment key={spec.id}>
          {spec.lane !== 'sky' && (
            <div
              ref={(el) => {
                shadowElsRef.current[spec.id] = el;
              }}
              style={{
                width: Math.round(size * 0.72),
                height: 8,
                transform: 'translate3d(-300px, -300px, 0)',
              }}
              className="fixed top-0 left-0 rounded-full bg-[#C89EA9]/45 pointer-events-none will-change-transform"
            />
          )}
          <div
            ref={(el) => {
              roamerElsRef.current[spec.id] = el;
            }}
            data-welcome-actor={spec.characterId}
            data-welcome-activity={phase === 'exiting' ? 'wave' : spec.activity}
            style={{
              transform: 'translate3d(-300px, -300px, 0)',
              transformOrigin: 'center bottom',
            }}
            className="fixed top-0 left-0 pointer-events-none will-change-transform"
          >
            <PookieStageActor
              characterId={spec.characterId}
              activity={phase === 'exiting' ? 'wave' : spec.activity}
              size={size}
            />
          </div>
        </React.Fragment>
      );
    });

  const isExiting = phase === 'exiting';

  return (
    <div
      id="pookieWelcomeScreen"
      role="region"
      aria-label="Welcome to SynBioFlux Studio"
      data-welcome-phase={phase}
      className={`fixed inset-0 z-[60] overflow-hidden select-none pookie-welcome-sky font-serif ${
        isExiting ? 'pookie-welcome-exit' : ''
      }`}
    >
      {/* ==================== DECORATIVE PASTEL SKY ELEMENTS ==================== */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {/* Soft sunlit pastel halo behind centerpiece */}
        <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] sm:w-[760px] sm:h-[760px] rounded-full bg-[radial-gradient(circle,rgba(255,252,249,0.92)_0%,rgba(247,227,165,0.28)_38%,rgba(244,191,203,0.2)_62%,transparent_76%)] pookie-welcome-halo" />

        {/* Fluffy drifting clouds */}
        <svg
          width="160"
          height="66"
          viewBox="0 0 160 66"
          className="absolute top-[6%] left-[4%] opacity-85 pookie-cloud-drift-slow"
          fill="none"
        >
          <path d="M32 56H126C141 56 152 46 152 33C152 21 142 11 129 10C125 -1 112 -2 98 5C88 -2 71 0 65 11C52 9 39 17 37 29C22 30 10 38 10 47C10 53 19 56 32 56Z" fill="#FFFCF9" stroke="#F0DDE1" strokeWidth="2" />
        </svg>

        <svg
          width="136"
          height="58"
          viewBox="0 0 140 60"
          className="absolute top-[11%] right-[5%] opacity-80 pookie-cloud-drift-alt"
          fill="none"
        >
          <path d="M26 50H112C124 50 133 41 133 30C133 19 124 11 113 10C108 1 95 0 85 6C74 -2 58 2 53 13C40 12 29 20 27 30C15 31 7 37 7 43C7 48 16 50 26 50Z" fill="#FFFCF9" stroke="#E4EEF7" strokeWidth="2" />
        </svg>

        <svg
          width="112"
          height="48"
          viewBox="0 0 120 50"
          className="hidden sm:block absolute top-[28%] left-[12%] opacity-65 pookie-cloud-drift-slow"
          fill="none"
        >
          <path d="M22 42H96C106 42 114 35 114 26C114 17 106 10 96 10C91 2 78 1 70 7C60 1 46 4 42 14C31 14 22 21 20 29C11 30 6 34 6 38C6 41 13 42 22 42Z" fill="#FFF8F0" stroke="#F0DDE1" strokeWidth="1.8" />
        </svg>

        {/* Twinkling stars, hearts & sparkles scattered cleanly */}
        <PastelStar color="#F7E3A5" size={24} className="absolute top-[14%] left-[22%] pookie-sparkle" />
        <PastelStar color="#D8C9F0" size={20} className="absolute top-[22%] right-[19%] pookie-sparkle" />
        <PastelHeart color="#F4BFCB" size={18} className="absolute top-[31%] left-[8%] pookie-float" />
        <PastelHeart color="#D8C9F0" size={16} className="absolute top-[29%] right-[9%] pookie-float" />
        <PastelStar color="#BFDFF2" size={18} className="hidden sm:block absolute top-[48%] left-[6%] pookie-sparkle" />
        <PastelStar color="#C5E5D1" size={20} className="hidden sm:block absolute top-[44%] right-[7%] pookie-sparkle" />
        <PastelFlower petalColor="#F4BFCB" size={24} className="hidden md:block absolute top-[58%] left-[14%] pookie-bob" />
        <PastelFlower petalColor="#D8C9F0" size={22} className="hidden md:block absolute top-[56%] right-[14%] pookie-bob" />

        {/* Rolling storybook pastel meadow hills */}
        <svg
          viewBox="0 0 1440 280"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 right-0 w-full h-[30vh] min-h-[170px] max-h-[270px]"
        >
          {/* Back lavender-blue hill */}
          <path
            d="M0 110 C220 40, 440 150, 720 85 C990 24, 1210 120, 1440 62 L1440 280 L0 280 Z"
            fill="#E7EFFA"
            stroke="#CFDFF2"
            strokeWidth="3"
          />
          {/* Mid soft mint meadow hill */}
          <path
            d="M0 148 C280 96, 520 190, 820 126 C1100 68, 1290 148, 1440 118 L1440 280 L0 280 Z"
            fill="#DCF2E4"
            stroke="#BDE2CB"
            strokeWidth="3"
          />
          {/* Soft peach/cream cobblestone walking path */}
          <path
            d="M0 190 C340 158, 640 220, 980 182 C1210 158, 1340 186, 1440 176 L1440 280 L0 280 Z"
            fill="#FCEBE1"
            stroke="#F2D1BF"
            strokeWidth="3"
          />
          {/* Subtle warm ivory lower border ribbon */}
          <path
            d="M0 240 C360 224, 760 256, 1440 232 L1440 280 L0 280 Z"
            fill="#FFF3EE"
          />
        </svg>

        {/* Tiny meadow flowers along the hill edge */}
        <PastelFlower petalColor="#F4BFCB" size={22} className="absolute bottom-[13vh] left-[9%] opacity-90 pookie-bob" />
        <PastelFlower petalColor="#FFFCF9" size={18} className="absolute bottom-[11vh] left-[27%] opacity-85" />
        <PastelFlower petalColor="#D8C9F0" size={21} className="absolute bottom-[14vh] right-[23%] opacity-90 pookie-bob" />
        <PastelFlower petalColor="#F4CFB8" size={19} className="absolute bottom-[10vh] right-[8%] opacity-85" />
      </div>

      {/* ==================== SKY DRIFTING CHARACTERS ==================== */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5]">
        {renderRoamerList(skyRoamers)}
      </div>

      {/* ==================== BACK GROUND PROMENADE ==================== */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[8]">
        {renderRoamerList(backRoamers)}
      </div>

      {/* ==================== CENTERPIECE HERO CARD ==================== */}
      <main className="relative z-[20] min-h-screen w-full flex flex-col items-center justify-center px-4 pb-24 sm:pb-28 pt-10">
        <div className="relative w-full max-w-[680px]">
          {/* Animated Greeter Characters framing the Welcome Card on Desktop/Tablet */}
          {WELCOME_GREETERS.map((g) => {
            const size = isMobile ? g.sizeMobile : g.sizeDesktop;
            const posClass =
              g.side === 'left' && g.slot === 'upper'
                ? 'hidden sm:block -left-[78px] lg:-left-[104px] top-4'
                : g.side === 'right' && g.slot === 'upper'
                ? 'hidden sm:block -right-[76px] lg:-right-[104px] top-2'
                : g.side === 'left' && g.slot === 'lower'
                ? 'hidden md:block -left-[88px] lg:-left-[118px] bottom-6'
                : 'hidden md:block -right-[86px] lg:-right-[114px] bottom-10';
            const exitClass = isExiting
              ? g.exitDirection === -1
                ? 'pookie-greet-exit-left'
                : 'pookie-greet-exit-right'
              : g.slot === 'upper'
              ? 'pookie-bob'
              : 'pookie-float';

            return (
              <div
                key={g.id}
                aria-hidden="true"
                className={`pointer-events-none absolute ${posClass} ${exitClass} z-20`}
              >
                <PookieStageActor
                  characterId={g.characterId}
                  activity={isExiting ? 'wave' : g.activity}
                  size={size}
                />
              </div>
            );
          })}

          {/* Illustrated Pastel Storybook Welcome Card */}
          <div
            className={`relative bg-[#FFFCF9]/92 backdrop-blur-md border-[2.5px] border-[#F0DDE1] rounded-[34px] px-6 sm:px-11 pt-9 pb-10 text-center shadow-[0_24px_60px_-18px_rgba(198,142,158,0.42),0_0_0_8px_rgba(255,252,249,0.52)] ${
              isExiting ? 'pookie-card-exit' : 'pookie-welcome-card-enter'
            }`}
          >
            {/* Cute pastel washi tape topper */}
            <div
              aria-hidden="true"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(135deg, rgba(244,191,203,0.68) 0px, rgba(244,191,203,0.68) 7px, rgba(255,252,249,0.8) 7px, rgba(255,252,249,0.8) 14px)',
              }}
              className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 h-6 rounded-[6px] border border-[#EBCAD3] shadow-[0_3px_10px_rgba(208,152,168,0.22)] -rotate-1"
            />

            {/* SynBioFlux Studio Plush Brand Logo & Name */}
            <div className="pookie-welcome-reveal pookie-welcome-reveal-1 inline-flex items-center gap-3 px-4 py-2 rounded-full bg-gradient-to-r from-[#FFF2F4] via-[#FFFCF9] to-[#EBF5FC] border-[1.8px] border-[#F0DDE1] shadow-[0_6px_18px_-8px_rgba(208,152,168,0.38)] mb-5">
              <div className="h-11 w-11 rounded-[15px] bg-gradient-to-br from-[#F4BFCB]/60 via-[#FFFCF9] to-[#BFDFF2]/70 border-[1.5px] border-[#F0DDE1] flex items-center justify-center shrink-0 pookie-bob">
                <PookieCharacter id="dna" size={32} />
              </div>
              <div className="text-left leading-tight pr-1">
                <div className="text-[16px] sm:text-[18px] font-bold text-[#594A50] tracking-normal">
                  SynBioFlux Studio
                </div>
                <div className="text-[11px] font-bold text-[#8B6DA8] uppercase tracking-[0.06em]">
                  Pookie Science Lab
                </div>
              </div>
            </div>

            {/* Main Welcome Heading */}
            <h1 className="pookie-welcome-reveal pookie-welcome-reveal-2 text-[30px] sm:text-[42px] md:text-[46px] font-bold text-[#594A50] leading-[1.15] tracking-normal">
              Welcome to{' '}
              <span
                className="pookie-highlight inline-block"
                style={{ ['--hl-color' as string]: 'rgba(244, 191, 203, 0.5)' }}
              >
                SynBioFlux Studio!
              </span>
            </h1>

            {/* Subtitle */}
            <p className="pookie-welcome-reveal pookie-welcome-reveal-3 mt-4 text-[16px] sm:text-[19px] text-[#7D666E] max-w-[490px] mx-auto leading-relaxed">
              Explore the magical world of metabolic engineering.
            </p>

            {/* Decorative pastel micro-chips hinting at the lab world */}
            <div
              aria-hidden="true"
              className="pookie-welcome-reveal pookie-welcome-reveal-4 mt-5 flex flex-wrap items-center justify-center gap-2 text-[12px] font-bold"
            >
              <span className="px-3 py-1 rounded-full bg-[#BFDFF2]/45 border border-[#C7E2F4] text-[#356C91]">
                7 Pathways
              </span>
              <span className="px-3 py-1 rounded-full bg-[#D8C9F0]/45 border border-[#D4C3EE] text-[#614896]">
                Animated Reactions
              </span>
              <span className="px-3 py-1 rounded-full bg-[#C5E5D1]/50 border border-[#B2DEC2] text-[#2F724D]">
                Enzyme Regulation
              </span>
            </div>

            {/* ==================== ANIMATED START EXPLORING BUTTON ==================== */}
            <div className="pookie-welcome-reveal pookie-welcome-reveal-5 mt-10 sm:mt-11 relative inline-flex items-center justify-center">
              {/* Radiating sparkle/heart burst on click */}
              {isExiting && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center z-40"
                >
                  {BURST_PARTICLES.map((p, idx) => {
                    const rad = (p.angle * Math.PI) / 180;
                    const tx = Math.cos(rad) * p.dist;
                    const ty = Math.sin(rad) * p.dist;
                    return (
                      <span
                        key={idx}
                        style={
                          {
                            ['--burst-x' as string]: `${tx.toFixed(1)}px`,
                            ['--burst-y' as string]: `${ty.toFixed(1)}px`,
                            animationDelay: `${p.delay}ms`,
                          } as React.CSSProperties
                        }
                        className="absolute pookie-burst-particle"
                      >
                        {p.kind === 'heart' ? (
                          <PastelHeart color={p.color} size={20} />
                        ) : p.kind === 'star' ? (
                          <PastelStar color={p.color} size={20} />
                        ) : (
                          <span
                            style={{ backgroundColor: p.color }}
                            className="block w-3.5 h-3.5 rounded-full border border-[#594A50]/25"
                          />
                        )}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Cute Pookie Bunny sitting snugly on top-right edge of the button */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-[33px] sm:-top-[39px] -right-[8px] sm:-right-[16px] z-30 ${
                  isExiting ? 'pookie-greet-exit-right' : 'pookie-button-buddy'
                }`}
              >
                <PookieCharacter id="bunny" size={isMobile ? 42 : 52} />
              </div>

              {/* Tiny Kitten friend peeking on bottom-left corner */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -bottom-[14px] -left-[18px] sm:-left-[28px] z-30 ${
                  isExiting ? 'pookie-greet-exit-left' : 'pookie-float'
                }`}
              >
                <PookieCharacter id="kitten" size={isMobile ? 34 : 42} />
              </div>

              {/* Soft glowing aura behind button */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-full pookie-start-aura"
              />

              <button
                id="startExploringBtn"
                type="button"
                onClick={handleStartClick}
                disabled={isExiting}
                className={`relative z-20 inline-flex items-center justify-center gap-2 sm:gap-2.5 whitespace-nowrap px-6 sm:px-11 py-3.5 sm:py-[18px] rounded-full text-[15.5px] sm:text-[21px] font-bold tracking-[0.04em] text-[#594A50] border-[2.5px] border-[#FFFCF9] cursor-pointer pookie-start-btn focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D8C9F0] ${
                  isExiting ? 'pookie-start-btn-clicked' : ''
                }`}
              >
                <PastelStar color="#FFFCF9" size={18} className="shrink-0" />
                <span>START EXPLORING</span>
                <span aria-hidden="true" className="text-[20px] leading-none">
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ==================== FRONT GROUND PARADE (RUNNING, HOPPING, PLAYING) ==================== */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[25]">
        {renderRoamerList(frontRoamers)}
      </div>
    </div>
  );
};
