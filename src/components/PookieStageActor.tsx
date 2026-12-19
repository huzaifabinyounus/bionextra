import React from 'react';
import { PookieActivity } from '../simulation/pookieDirector';
import { POOKIE_CHARACTER_CATALOG, PookieCharacterId } from '../simulation/pookieWorld';
import { PookieCharacter } from './PookieCharacters';

const INK = '#594A50';

interface PookieStageActorProps {
  characterId: PookieCharacterId;
  activity: PookieActivity;
  size: number;
}

const LEG_COLORS: Partial<Record<PookieCharacterId, string>> = {
  bunny: '#FFF6F8',
  kitten: '#FCE9DC',
  puppy: '#F3E0B5',
  panda: '#594A50',
  teddy: '#E2C3A7',
  duckling: '#F4AF80',
  hamster: '#F4C9AD',
  fox: '#EFAF86',
  frog: '#BCE2C8',
  capybara: '#CCA584',
  bacteria: '#F0B6C4',
  yeast: '#F0DC96',
  mushroom: '#FFFCF9',
};

const SHOE_COLORS: Partial<Record<PookieCharacterId, string>> = {
  scientist_girl: '#F4BFCB',
  scientist_boy: '#BFDFF2',
  scientist_tube: '#C5E5D1',
  scientist_coffee: '#F4CFB8',
  scientist_microscope: '#D8C9F0',
  student_reading: '#BFDFF2',
  scientist_concerned: '#F4BFCB',
  scientist_celebrate: '#F7E3A5',
  scientist_magnifying: '#D8C9F0',
  scientist_watering: '#C5E5D1',
};

function isFloatingCharacter(id: PookieCharacterId): boolean {
  return (
    id === 'ghost' ||
    id === 'star' ||
    id === 'cloud' ||
    id === 'sprite' ||
    id === 'butterfly' ||
    id === 'dna' ||
    id === 'molecule'
  );
}

/**
 * High-craft articulated 2D cartoon actor wrapper around our illustrated Pookie cast.
 * Adds real swinging legs/shoes, opposite-phase arm motion, dynamic activity props
 * (bicycle, play ball, books, sleeping Zzz, music notes, magnifying glass, bubbling flask),
 * and footstep dust puffs—all driven by compositor-friendly SVG/CSS transforms.
 */
export const PookieStageActor: React.FC<PookieStageActorProps> = ({
  characterId,
  activity,
  size,
}) => {
  const meta = POOKIE_CHARACTER_CATALOG[characterId];
  const floatingKind = isFloatingCharacter(characterId) || activity === 'float';
  const showLegs = !floatingKind && activity !== 'sleep' && activity !== 'read';
  const legColor = LEG_COLORS[characterId] ?? '#FCE5D8';
  const shoeColor = SHOE_COLORS[characterId] ?? meta.accentHex;

  const isRunning = activity === 'run';
  const isWalking =
    activity === 'walk' ||
    activity === 'carry_books' ||
    activity === 'magnify' ||
    activity === 'experiment' ||
    activity === 'ball';
  const isHopping = activity === 'hop' || activity === 'jump' || activity === 'skip';
  const isCycling = activity === 'bike';
  const isDancing = activity === 'dance';
  const isWaving = activity === 'wave';

  const legClassA = isRunning
    ? 'pookie-limb-leg-run-a'
    : isWalking
    ? 'pookie-limb-leg-walk-a'
    : isHopping
    ? 'pookie-limb-leg-hop-a'
    : isCycling
    ? 'pookie-limb-pedal-a'
    : isDancing
    ? 'pookie-limb-dance-a'
    : '';

  const legClassB = isRunning
    ? 'pookie-limb-leg-run-b'
    : isWalking
    ? 'pookie-limb-leg-walk-b'
    : isHopping
    ? 'pookie-limb-leg-hop-b'
    : isCycling
    ? 'pookie-limb-pedal-b'
    : isDancing
    ? 'pookie-limb-dance-b'
    : '';

  const armSwingClass = isRunning
    ? 'pookie-limb-arm-run'
    : isWalking
    ? 'pookie-limb-arm-walk'
    : isWaving
    ? 'pookie-limb-arm-wave'
    : isDancing
    ? 'pookie-limb-arm-dance'
    : '';

  // Extra width/height padding for bicycle, ball, bubbles, dust puffs
  const frameSize = isCycling ? Math.round(size * 1.48) : Math.round(size * 1.24);
  const bodySize = isCycling ? Math.round(size * 0.86) : Math.round(size * 0.96);

  return (
    <div
      style={{ width: frameSize, height: Math.round(size * 1.28) }}
      className="relative flex items-end justify-center select-none pointer-events-none"
    >
      {/* Trailing dust puffs for runners/hoppers */}
      {(isRunning || isHopping) && (
        <svg
          width={Math.round(size * 0.55)}
          height={Math.round(size * 0.34)}
          viewBox="0 0 36 22"
          className="absolute bottom-[4px] -left-[4px] overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <circle cx="24" cy="14" r="5" fill="#F4DCE2" opacity="0.8" className="pookie-dust-1" />
          <circle cx="14" cy="11" r="3.8" fill="#FFF8F0" stroke="#F0DDE1" strokeWidth="1" className="pookie-dust-2" />
          <circle cx="6" cy="15" r="2.8" fill="#F4BFCB" opacity="0.65" className="pookie-dust-3" />
        </svg>
      )}

      {/* Bouncing play ball prop */}
      {activity === 'ball' && (
        <svg
          width={Math.round(size * 0.42)}
          height={Math.round(size * 0.56)}
          viewBox="0 0 28 36"
          className="absolute bottom-[2px] -right-[8px] overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <g className="pookie-play-ball">
            <circle cx="14" cy="24" r="9.5" fill="#C5E5D1" stroke={INK} strokeWidth="1.8" />
            <path d="M 6.5 21 Q 14 25 21.5 21" fill="none" stroke="#F4BFCB" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="11" cy="20" r="2" fill="#FFFCF9" opacity="0.8" />
          </g>
        </svg>
      )}

      {/* Floating activity sparkles / Zzz / music notes */}
      {activity === 'sleep' && (
        <div
          aria-hidden="true"
          className="absolute -top-[4px] right-[4px] flex flex-col items-end font-serif font-bold text-[#8D6EC9] leading-none pointer-events-none"
        >
          <span className="text-[12px] pookie-zzz-2">z</span>
          <span className="text-[15px] pookie-zzz-1 -mt-0.5 mr-1">Z</span>
        </div>
      )}

      {isDancing && (
        <svg
          width={Math.round(size * 0.7)}
          height={Math.round(size * 0.48)}
          viewBox="0 0 46 30"
          className="absolute -top-[8px] left-1/2 -translate-x-1/2 overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <text x="6" y="20" fontSize="14" fill="#C45C73" className="pookie-note-1">♪</text>
          <text x="29" y="16" fontSize="13" fill="#8D6EC9" className="pookie-note-2">♫</text>
        </svg>
      )}

      {isWaving && (
        <svg
          width={Math.round(size * 0.72)}
          height={Math.round(size * 0.44)}
          viewBox="0 0 48 28"
          className="absolute -top-[6px] right-[0px] overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M 10 14 L 12 18 L 16 20 L 12 22 L 10 26 L 8 22 L 4 20 L 8 18 Z"
            fill="#F7E3A5"
            stroke="#D9B65B"
            strokeWidth="1"
            className="pookie-sparkle"
          />
          <rect
            x="21"
            y="2"
            width="24"
            height="15"
            rx="7.5"
            fill="#FFFCF9"
            stroke="#F0DDE1"
            strokeWidth="1.4"
          />
          <text
            x="33"
            y="12.5"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill={INK}
            fontFamily="'Times New Roman', Georgia, serif"
          >
            Hi!
          </text>
        </svg>
      )}

      {/* Main articulated character body */}
      <div
        className={`relative flex flex-col items-center justify-end ${
          isCycling ? 'mb-[12px]' : 'mb-[2px]'
        }`}
      >
        <div
          className={`relative flex items-center justify-center ${
            isDancing ? 'pookie-dance-body' : ''
          }`}
          style={{ width: bodySize, height: bodySize }}
        >
          {/* Back/foreground animated waving or swinging little arm */}
          {!floatingKind && (isWaving || isDancing || isRunning || isWalking) && (
            <svg
              width={bodySize}
              height={bodySize}
              viewBox="0 0 64 64"
              className="absolute inset-0 overflow-visible pointer-events-none z-20"
              aria-hidden="true"
            >
              {isWaving ? (
                <g className={armSwingClass} style={{ transformOrigin: '45px 38px' }}>
                  <path
                    d="M 44 38 Q 53 31 53 21"
                    fill="none"
                    stroke={shoeColor}
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 44 38 Q 53 31 53 21"
                    fill="none"
                    stroke={INK}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="53" cy="20" r="3.4" fill="#FCE5D8" stroke={INK} strokeWidth="1.5" />
                </g>
              ) : (
                <g className={armSwingClass} style={{ transformOrigin: '43px 39px' }}>
                  <path
                    d="M 43 39 L 50 46"
                    fill="none"
                    stroke={legColor}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 43 39 L 50 46"
                    fill="none"
                    stroke={INK}
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </svg>
          )}

          {/* Core illustrated Pookie SVG (slightly trimmed shadow handled by stage) */}
          <PookieCharacter
            id={characterId}
            size={bodySize}
            className="relative z-10 [&_ellipse[fill='#EAD5DC']]:opacity-0"
          />

          {/* Handheld props layered cleanly in front */}
          {activity === 'carry_books' && (
            <svg
              width={Math.round(bodySize * 0.48)}
              height={Math.round(bodySize * 0.36)}
              viewBox="0 0 32 24"
              className="absolute bottom-[6px] -right-[6px] z-30 pointer-events-none"
              aria-hidden="true"
            >
              <rect x="2" y="13" width="26" height="8" rx="2.5" fill="#BFDFF2" stroke={INK} strokeWidth="1.6" />
              <rect x="4" y="6" width="24" height="7.5" rx="2.5" fill="#F4BFCB" stroke={INK} strokeWidth="1.6" />
              <rect x="6" y="1" width="20" height="5.5" rx="2" fill="#F7E3A5" stroke={INK} strokeWidth="1.5" />
            </svg>
          )}

          {activity === 'read' && (
            <svg
              width={Math.round(bodySize * 0.56)}
              height={Math.round(bodySize * 0.38)}
              viewBox="0 0 36 24"
              className="absolute bottom-[3px] right-[-4px] z-30 pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M 3 5 L 18 8 L 33 5 L 33 20 L 18 22 L 3 20 Z"
                fill="#FFFCF9"
                stroke={INK}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <line x1="18" y1="8" x2="18" y2="22" stroke={INK} strokeWidth="1.4" />
              <line x1="7" y1="10" x2="14" y2="11.5" stroke="#BFDFF2" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="7" y1="14" x2="14" y2="15.5" stroke="#F4BFCB" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="22" y1="11.5" x2="29" y2="10" stroke="#C5E5D1" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          )}

          {activity === 'magnify' && (
            <svg
              width={Math.round(bodySize * 0.44)}
              height={Math.round(bodySize * 0.44)}
              viewBox="0 0 28 28"
              className="absolute bottom-[4px] -right-[10px] z-30 pookie-magnify-sweep pointer-events-none"
              aria-hidden="true"
            >
              <line x1="6" y1="22" x2="15" y2="13" stroke="#9B7562" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="19" cy="9" r="6.5" fill="#BFDFF2" fillOpacity="0.6" stroke={INK} strokeWidth="1.8" />
              <path d="M 16 6.5 Q 18.5 5 21 6.5" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}

          {activity === 'experiment' && (
            <svg
              width={Math.round(bodySize * 0.44)}
              height={Math.round(bodySize * 0.62)}
              viewBox="0 0 28 40"
              className="absolute bottom-[4px] -right-[10px] z-30 overflow-visible pointer-events-none"
              aria-hidden="true"
            >
              <path d="M 11 14 L 17 14 L 22 33 Q 22 36 18 36 L 10 36 Q 6 36 6 33 Z" fill="#EEF9F2" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M 8 25 L 20 25 L 21.5 32 Q 21.5 34.5 18 34.5 L 10 34.5 Q 6.5 34.5 6.5 32 Z" fill="#C5E5D1" />
              <circle cx="13" cy="9" r="3" fill="#D8C9F0" stroke={INK} strokeWidth="1.2" className="pookie-bubble-1" />
              <circle cx="19" cy="4" r="2.2" fill="#F4BFCB" stroke={INK} strokeWidth="1.1" className="pookie-bubble-2" />
            </svg>
          )}
        </div>

        {/* Articulated legs & cute rounded shoes/paws */}
        {showLegs && (
          <svg
            width={bodySize}
            height={Math.round(bodySize * 0.28)}
            viewBox="0 0 64 18"
            className="-mt-[10px] overflow-visible z-0 pointer-events-none"
            aria-hidden="true"
          >
            {/* Left leg */}
            <g className={legClassA} style={{ transformOrigin: '25px 2px' }}>
              <line x1="25" y1="2" x2="23" y2="12" stroke={legColor} strokeWidth="5.8" strokeLinecap="round" />
              <line x1="25" y1="2" x2="23" y2="12" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
              <ellipse cx="25.5" cy="13.5" rx="5.2" ry="3.4" fill={shoeColor} stroke={INK} strokeWidth="1.6" />
            </g>
            {/* Right leg */}
            <g className={legClassB} style={{ transformOrigin: '39px 2px' }}>
              <line x1="39" y1="2" x2="41" y2="12" stroke={legColor} strokeWidth="5.8" strokeLinecap="round" />
              <line x1="39" y1="2" x2="41" y2="12" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
              <ellipse cx="43.5" cy="13.5" rx="5.2" ry="3.4" fill={shoeColor} stroke={INK} strokeWidth="1.6" />
            </g>
          </svg>
        )}

        {/* Cute sleeping blanket cushion when napping */}
        {activity === 'sleep' && (
          <svg
            width={Math.round(bodySize * 1.1)}
            height={Math.round(bodySize * 0.22)}
            viewBox="0 0 70 16"
            className="-mt-[8px] z-20 pointer-events-none"
            aria-hidden="true"
          >
            <rect x="6" y="4" width="58" height="10" rx="5" fill="#D8C9F0" stroke={INK} strokeWidth="1.6" />
            <circle cx="18" cy="9" r="2" fill="#FFFCF9" opacity="0.7" />
            <circle cx="34" cy="9" r="2" fill="#FFFCF9" opacity="0.7" />
            <circle cx="50" cy="9" r="2" fill="#FFFCF9" opacity="0.7" />
          </svg>
        )}
      </div>

      {/* Tiny pastel bicycle with spinning spoked wheels */}
      {isCycling && (
        <svg
          width={frameSize}
          height={Math.round(size * 0.56)}
          viewBox="0 0 96 38"
          className="absolute bottom-[0px] left-1/2 -translate-x-1/2 overflow-visible z-10 pointer-events-none"
          aria-hidden="true"
        >
          {/* Back wheel */}
          <g className="pookie-wheel-spin" style={{ transformOrigin: '24px 25px' }}>
            <circle cx="24" cy="25" r="10.5" fill="#FFFCF9" stroke={INK} strokeWidth="2.4" />
            <line x1="24" y1="14.5" x2="24" y2="35.5" stroke="#D8C9F0" strokeWidth="1.4" />
            <line x1="13.5" y1="25" x2="34.5" y2="25" stroke="#D8C9F0" strokeWidth="1.4" />
            <circle cx="24" cy="25" r="2.2" fill="#F4BFCB" stroke={INK} strokeWidth="1.2" />
          </g>
          {/* Front wheel */}
          <g className="pookie-wheel-spin" style={{ transformOrigin: '72px 25px' }}>
            <circle cx="72" cy="25" r="10.5" fill="#FFFCF9" stroke={INK} strokeWidth="2.4" />
            <line x1="72" y1="14.5" x2="72" y2="35.5" stroke="#BFDFF2" strokeWidth="1.4" />
            <line x1="61.5" y1="25" x2="82.5" y2="25" stroke="#BFDFF2" strokeWidth="1.4" />
            <circle cx="72" cy="25" r="2.2" fill="#F4BFCB" stroke={INK} strokeWidth="1.2" />
          </g>
          {/* Pastel bike frame */}
          <path
            d="M 24 25 L 44 25 L 58 12 L 36 12 Z M 58 12 L 72 25 M 58 12 L 54 5 L 62 4"
            fill="none"
            stroke="#E89CB0"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 24 25 L 44 25 L 58 12 L 36 12 Z M 58 12 L 72 25 M 58 12 L 54 5 L 62 4"
            fill="none"
            stroke={INK}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cute basket on front */}
          <rect x="64" y="4" width="11" height="8" rx="2.5" fill="#F7E3A5" stroke={INK} strokeWidth="1.5" />
          {/* Seat */}
          <line x1="31" y1="10" x2="41" y2="10" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
