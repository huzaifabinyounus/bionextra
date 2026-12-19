import React from 'react';
import {
  PATHWAY_POOKIE_SCENES,
  POOKIE_CHARACTER_CATALOG,
  PookieCharacterId,
} from '../simulation/pookieWorld';
import { DedicatedPathwayId } from '../simulation/pathwayViews';

const INK = '#594A50';
const BLUSH = '#F6B2C1';
const COAT = '#FFFCF9';

interface PookieCharacterProps {
  id: PookieCharacterId;
  size?: number;
  className?: string;
  decorative?: boolean;
}

const KawaiiFace: React.FC<{
  cx?: number;
  cy?: number;
  mood?: 'happy' | 'calm' | 'concerned' | 'excited' | 'sleep';
}> = ({ cx = 32, cy = 28, mood = 'happy' }) => {
  const leftEye = cx - 5.5;
  const rightEye = cx + 5.5;

  if (mood === 'sleep') {
    return (
      <g stroke={INK} strokeWidth="1.7" fill="none" strokeLinecap="round">
        <path d={`M ${leftEye - 2.2} ${cy} Q ${leftEye} ${cy + 2} ${leftEye + 2.2} ${cy}`} />
        <path d={`M ${rightEye - 2.2} ${cy} Q ${rightEye} ${cy + 2} ${rightEye + 2.2} ${cy}`} />
        <ellipse cx={leftEye - 3} cy={cy + 3.2} rx="2.6" ry="1.4" fill={BLUSH} stroke="none" opacity="0.85" />
        <ellipse cx={rightEye + 3} cy={cy + 3.2} rx="2.6" ry="1.4" fill={BLUSH} stroke="none" opacity="0.85" />
        <path d={`M ${cx - 1.6} ${cy + 4} Q ${cx} ${cy + 5.2} ${cx + 1.6} ${cy + 4}`} />
      </g>
    );
  }

  return (
    <g>
      <ellipse cx={leftEye - 3} cy={cy + 3} rx="2.7" ry="1.5" fill={BLUSH} opacity="0.85" />
      <ellipse cx={rightEye + 3} cy={cy + 3} rx="2.7" ry="1.5" fill={BLUSH} opacity="0.85" />
      <g className="pookie-eye">
        <circle cx={leftEye} cy={cy} r="2.1" fill={INK} />
        <circle cx={rightEye} cy={cy} r="2.1" fill={INK} />
        <circle cx={leftEye - 0.6} cy={cy - 0.7} r="0.7" fill="#FFFFFF" />
        <circle cx={rightEye - 0.6} cy={cy - 0.7} r="0.7" fill="#FFFFFF" />
      </g>
      {mood === 'concerned' ? (
        <g stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d={`M ${leftEye - 2.4} ${cy - 4.2} L ${leftEye + 1.8} ${cy - 3.2}`} />
          <path d={`M ${rightEye - 1.8} ${cy - 3.2} L ${rightEye + 2.4} ${cy - 4.2}`} />
          <path d={`M ${cx - 2.5} ${cy + 5} Q ${cx} ${cy + 2.8} ${cx + 2.5} ${cy + 5}`} />
        </g>
      ) : mood === 'excited' ? (
        <path
          d={`M ${cx - 3} ${cy + 3.2} Q ${cx} ${cy + 7.2} ${cx + 3} ${cy + 3.2} Z`}
          fill="#F28FA4"
          stroke={INK}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      ) : mood === 'calm' ? (
        <path
          d={`M ${cx - 2} ${cy + 3.6} Q ${cx} ${cy + 4.8} ${cx + 2} ${cy + 3.6}`}
          fill="none"
          stroke={INK}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M ${cx - 3} ${cy + 3.2} Q ${cx - 1.5} ${cy + 5.2} ${cx} ${cy + 3.7} Q ${cx + 1.5} ${cy + 5.2} ${cx + 3} ${cy + 3.2}`}
          fill="none"
          stroke={INK}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

function renderCharacterGraphic(id: PookieCharacterId) {
  switch (id) {
    /* =================== HUMAN SCIENTISTS & STUDENTS =================== */
    case 'scientist_girl':
      return (
        <g>
          {/* Hair back */}
          <ellipse cx="32" cy="24" rx="16" ry="14" fill="#A67C7E" stroke={INK} strokeWidth="1.9" />
          {/* Lab coat body */}
          <path d="M 20 39 Q 20 33 32 33 Q 44 33 44 39 L 46 53 Q 32 56 18 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M 32 34 L 32 53" stroke="#E5C6CE" strokeWidth="1.5" />
          {/* Head */}
          <circle cx="32" cy="25" r="13" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          {/* Bangs & Pink bow */}
          <path d="M 19 23 Q 25 14 32 16 Q 39 14 45 23 Q 38 18 32 20 Q 25 18 19 23 Z" fill="#A67C7E" stroke={INK} strokeWidth="1.7" />
          <ellipse cx="42" cy="14" rx="4" ry="2.6" fill="#F6C9D2" stroke={INK} strokeWidth="1.5" transform="rotate(-18 42 14)" />
          <circle cx="42" cy="14" r="1.4" fill="#F29CB0" stroke={INK} strokeWidth="1.2" />
          <KawaiiFace cx={32} cy={26} mood="happy" />
          {/* Waving arm */}
          <path d="M 44 38 Q 52 33 50 26" fill="none" stroke={COAT} strokeWidth="5.5" strokeLinecap="round" className="pookie-wave" />
          <path d="M 44 38 Q 52 33 50 26" fill="none" stroke={INK} strokeWidth="1.9" strokeLinecap="round" className="pookie-wave" />
        </g>
      );

    case 'scientist_boy':
      return (
        <g>
          {/* Lab coat */}
          <path d="M 20 39 Q 20 33 32 33 Q 44 33 44 39 L 45 53 Q 32 55 19 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" />
          <path d="M 27 34 L 32 41 L 37 34" fill="#C9E4F5" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          {/* Head */}
          <circle cx="32" cy="24.5" r="12.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          {/* Hair + soft baby blue cap */}
          <path d="M 19.5 22 Q 24 11 32 12 Q 41 11 44.5 22 Q 38 17 32 18 Q 26 17 19.5 22 Z" fill="#7D6B6E" stroke={INK} strokeWidth="1.8" />
          {/* Clipboard in hand */}
          <rect x="40" y="37" width="11" height="14" rx="2" fill="#F6D5BE" stroke={INK} strokeWidth="1.6" />
          <rect x="42" y="39.5" width="7" height="9" rx="1" fill="#FFFCF7" />
          <rect x="43.5" y="35.5" width="4" height="2.5" rx="1" fill="#C9E4F5" stroke={INK} strokeWidth="1.3" />
          <KawaiiFace cx={32} cy={26} mood="happy" />
        </g>
      );

    case 'scientist_tube':
      return (
        <g>
          <path d="M 20 39 Q 20 33 32 33 Q 44 33 44 39 L 45 53 Q 32 55 19 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" />
          <circle cx="32" cy="24.5" r="12.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          <path d="M 19 23 Q 24 11 32 12 Q 40 11 45 23 Q 37 17 32 19 Q 26 17 19 23 Z" fill="#6F5B5E" stroke={INK} strokeWidth="1.7" />
          <circle cx="21" cy="18" r="3.6" fill="#6F5B5E" stroke={INK} strokeWidth="1.6" />
          <circle cx="43" cy="18" r="3.6" fill="#6F5B5E" stroke={INK} strokeWidth="1.6" />
          {/* Test tube with mint liquid & bubble */}
          <rect x="44.5" y="25" width="7" height="19" rx="3.5" fill="#E6F6EC" stroke={INK} strokeWidth="1.7" transform="rotate(10 48 34)" />
          <rect x="45.2" y="33" width="5.6" height="10" rx="2.8" fill="#A6DFBD" transform="rotate(10 48 34)" />
          <circle cx="49" cy="21" r="2" fill="#CDEBD8" stroke={INK} strokeWidth="1.2" className="pookie-bubble-1" />
          <KawaiiFace cx={32} cy={26} mood="happy" />
        </g>
      );

    case 'scientist_coffee':
      return (
        <g>
          <path d="M 20 39 Q 20 33 32 33 Q 44 33 44 39 L 45 53 Q 32 55 19 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" />
          <circle cx="32" cy="24.5" r="12.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          <path d="M 20 21 Q 26 12 32 13 Q 38 12 44 21 Q 36 18 32 19 Q 27 18 20 21 Z" fill="#8C6E63" stroke={INK} strokeWidth="1.7" />
          {/* Glasses */}
          <circle cx="26.5" cy="26" r="4" fill="none" stroke={INK} strokeWidth="1.4" />
          <circle cx="37.5" cy="26" r="4" fill="none" stroke={INK} strokeWidth="1.4" />
          <line x1="30.5" y1="26" x2="33.5" y2="26" stroke={INK} strokeWidth="1.4" />
          <KawaiiFace cx={32} cy={26} mood="calm" />
          {/* Peach Coffee Cup */}
          <rect x="42" y="37" width="10" height="11" rx="2.5" fill="#F6D5BE" stroke={INK} strokeWidth="1.6" />
          <path d="M 52 40 Q 56 40 56 43 Q 56 46 52 46" fill="none" stroke={INK} strokeWidth="1.5" />
          <path d="M 45 34 Q 44 31 46 29 M 49 34 Q 48 31 50 29" fill="none" stroke="#C9A8B0" strokeWidth="1.4" strokeLinecap="round" className="pookie-bob" />
        </g>
      );

    case 'scientist_microscope':
      return (
        <g>
          {/* Pastel Lavender Microscope */}
          <rect x="37" y="45" width="17" height="5" rx="2.5" fill="#DDD2F5" stroke={INK} strokeWidth="1.7" />
          <path d="M 49 45 Q 53 35 47 28" fill="none" stroke="#B9A6E3" strokeWidth="4" strokeLinecap="round" />
          <path d="M 49 45 Q 53 35 47 28" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="41" y="24" width="6" height="13" rx="2" fill="#C9E4F5" stroke={INK} strokeWidth="1.6" transform="rotate(-24 44 30)" />
          {/* Scientist */}
          <path d="M 14 40 Q 14 34 25 34 Q 35 34 35 40 L 36 53 Q 25 55 13 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" />
          <circle cx="25" cy="25" r="11.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          <path d="M 14 23 Q 19 13 25 14 Q 31 13 36 23 Q 30 18 25 19 Q 20 18 14 23 Z" fill="#9D7D82" stroke={INK} strokeWidth="1.7" />
          <KawaiiFace cx={25.5} cy={26} mood="calm" />
        </g>
      );

    case 'student_reading':
      return (
        <g>
          {/* Stack of Pastel Books */}
          <rect x="14" y="46" width="36" height="7" rx="3" fill="#C9E4F5" stroke={INK} strokeWidth="1.7" />
          <rect x="17" y="40" width="30" height="6.5" rx="3" fill="#F6C9D2" stroke={INK} strokeWidth="1.7" />
          {/* Sitting student */}
          <path d="M 22 29 Q 22 25 32 25 Q 42 25 42 29 L 42 40 L 22 40 Z" fill="#DDD2F5" stroke={INK} strokeWidth="1.8" />
          <circle cx="32" cy="19.5" r="10.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.8" />
          <path d="M 21.5 18 Q 26 9 32 10 Q 38 9 42.5 18 Q 36 14 32 15 Q 27 14 21.5 18 Z" fill="#7D6B6E" stroke={INK} strokeWidth="1.6" />
          <KawaiiFace cx={32} cy={20.5} mood="calm" />
          {/* Open paper/book */}
          <path d="M 22 33 L 32 35 L 42 33 L 42 41 L 32 43 L 22 41 Z" fill="#FFFCF7" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="32" y1="35" x2="32" y2="43" stroke={INK} strokeWidth="1.4" />
        </g>
      );

    case 'scientist_concerned':
      return (
        <g>
          {/* Concerned lab coat scientist */}
          <path d="M 18 39 Q 18 33 30 33 Q 42 33 42 39 L 43 53 Q 30 55 17 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" />
          <circle cx="30" cy="24.5" r="12.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          <path d="M 17.5 22 Q 24 12 30 13 Q 37 12 42.5 22 Q 35 18 30 19 Q 24 18 17.5 22 Z" fill="#8C6B70" stroke={INK} strokeWidth="1.7" />
          <KawaiiFace cx={30} cy={25.5} mood="concerned" />
          {/* Soft coral warning triangle sign */}
          <path d="M 48 27 L 57 44 L 39 44 Z" fill="#FBECEE" stroke="#B83B52" strokeWidth="2" strokeLinejoin="round" />
          <line x1="48" y1="33" x2="48" y2="38.5" stroke="#B83B52" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="48" cy="41.2" r="1.1" fill="#B83B52" />
        </g>
      );

    case 'scientist_celebrate':
      return (
        <g>
          {/* Raised arms */}
          <path d="M 20 36 L 12 24 M 44 36 L 52 24" stroke={COAT} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 20 36 L 12 24 M 44 36 L 52 24" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M 20 39 Q 20 33 32 33 Q 44 33 44 39 L 45 53 Q 32 55 19 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" />
          <circle cx="32" cy="24.5" r="12.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          <path d="M 19.5 22 Q 24 12 32 13 Q 40 12 44.5 22 Q 37 17 32 18.5 Q 26 17 19.5 22 Z" fill="#9E767B" stroke={INK} strokeWidth="1.7" />
          <KawaiiFace cx={32} cy={25.5} mood="excited" />
          {/* Celebration Stars */}
          <path d="M 11 14 L 12.6 17.4 L 16 18 L 13.4 20.4 L 14 24 L 11 22.2 L 8 24 L 8.6 20.4 L 6 18 L 9.4 17.4 Z" fill="#F8E7A9" stroke={INK} strokeWidth="1.3" className="pookie-sparkle" />
          <path d="M 53 12 L 54.4 15 L 57.5 15.5 L 55.2 17.6 L 55.8 20.8 L 53 19.2 L 50.2 20.8 L 50.8 17.6 L 48.5 15.5 L 51.6 15 Z" fill="#F8E7A9" stroke={INK} strokeWidth="1.3" className="pookie-sparkle" />
        </g>
      );

    case 'scientist_magnifying':
      return (
        <g>
          <path d="M 19 39 Q 19 33 31 33 Q 43 33 43 39 L 44 53 Q 31 55 18 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" />
          <circle cx="31" cy="24.5" r="12.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          <path d="M 18.5 22 Q 24 12 31 13 Q 38 12 43.5 22 Q 36 17 31 18.5 Q 25 17 18.5 22 Z" fill="#766366" stroke={INK} strokeWidth="1.7" />
          <KawaiiFace cx={31} cy={25.5} mood="happy" />
          {/* Magnifying glass */}
          <line x1="41" y1="45" x2="48" y2="38" stroke="#9B7562" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="51" cy="34" r="6.5" fill="#C9E4F5" fillOpacity="0.55" stroke={INK} strokeWidth="1.9" />
          <path d="M 48.5 31.5 Q 50.5 30 52.5 31" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );

    case 'scientist_watering':
      return (
        <g>
          <path d="M 16 39 Q 16 33 27 33 Q 38 33 38 39 L 39 53 Q 27 55 15 53 Z" fill={COAT} stroke={INK} strokeWidth="1.9" />
          <circle cx="27" cy="24.5" r="11.5" fill="#FCE5D8" stroke={INK} strokeWidth="1.9" />
          <path d="M 15.5 22 Q 21 12 27 13 Q 33 12 38.5 22 Q 32 17 27 18.5 Q 21 17 15.5 22 Z" fill="#8C6E63" stroke={INK} strokeWidth="1.7" />
          <KawaiiFace cx={27} cy={25.5} mood="happy" />
          {/* Watering can */}
          <rect x="37" y="34" width="10" height="8" rx="3" fill="#C9E4F5" stroke={INK} strokeWidth="1.5" />
          <line x1="47" y1="36" x2="52" y2="33" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
          {/* Flask sprout */}
          <path d="M 46 53 L 49 45 L 53 45 L 56 53 Z" fill="#E3F5EB" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M 51 45 L 51 39 M 51 41 Q 47 38 46 41 Q 49 43 51 41 M 51 40 Q 55 37 56 40 Q 53 42 51 40" fill="#A3DEC0" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );

    /* =================== ANIMAL CHARACTERS =================== */
    case 'bunny':
      return (
        <g>
          {/* Ears */}
          <ellipse cx="24" cy="16" rx="5" ry="12" fill="#FDE1E7" stroke={INK} strokeWidth="1.9" transform="rotate(-8 24 16)" />
          <ellipse cx="40" cy="16" rx="5" ry="12" fill="#FDE1E7" stroke={INK} strokeWidth="1.9" transform="rotate(8 40 16)" />
          <ellipse cx="24" cy="16" rx="2.4" ry="7.5" fill="#F6C9D2" transform="rotate(-8 24 16)" />
          <ellipse cx="40" cy="16" rx="2.4" ry="7.5" fill="#F6C9D2" transform="rotate(8 40 16)" />
          {/* Body */}
          <ellipse cx="32" cy="44" rx="12" ry="10" fill="#FFF9FA" stroke={INK} strokeWidth="1.9" />
          {/* Head */}
          <ellipse cx="32" cy="30" rx="15" ry="12.5" fill="#FFF9FA" stroke={INK} strokeWidth="1.9" />
          <KawaiiFace cx={32} cy={30} mood="happy" />
        </g>
      );

    case 'kitten':
      return (
        <g>
          <path d="M 43 48 Q 54 44 52 34" fill="none" stroke="#F6D5BE" strokeWidth="5" strokeLinecap="round" className="pookie-tail" />
          <path d="M 43 48 Q 54 44 52 34" fill="none" stroke={INK} strokeWidth="1.9" strokeLinecap="round" className="pookie-tail" />
          <ellipse cx="31" cy="44" rx="12" ry="10" fill="#FFF6EE" stroke={INK} strokeWidth="1.9" />
          {/* Ears */}
          <path d="M 19 25 L 17 13 L 27 20 Z" fill="#F6D5BE" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M 43 25 L 45 13 L 35 20 Z" fill="#F6D5BE" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <ellipse cx="31" cy="30" rx="14.5" ry="12" fill="#FFF6EE" stroke={INK} strokeWidth="1.9" />
          <line x1="14" y1="30" x2="19" y2="31" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
          <line x1="43" y1="31" x2="48" y2="30" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
          <KawaiiFace cx={31} cy={30} mood="happy" />
        </g>
      );

    case 'puppy':
      return (
        <g>
          <path d="M 43 46 Q 53 41 51 35" fill="none" stroke="#E9C77B" strokeWidth="4.5" strokeLinecap="round" className="pookie-tail" />
          <path d="M 43 46 Q 53 41 51 35" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" className="pookie-tail" />
          <ellipse cx="32" cy="44" rx="12" ry="10" fill="#FBF0D4" stroke={INK} strokeWidth="1.9" />
          {/* Floppy ears */}
          <ellipse cx="17" cy="29" rx="5" ry="9" fill="#E9C77B" stroke={INK} strokeWidth="1.9" transform="rotate(14 17 29)" />
          <ellipse cx="47" cy="29" rx="5" ry="9" fill="#E9C77B" stroke={INK} strokeWidth="1.9" transform="rotate(-14 47 29)" />
          <ellipse cx="32" cy="29" rx="14" ry="12.5" fill="#FBF0D4" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="32" cy="31" rx="2" ry="1.4" fill={INK} />
          <KawaiiFace cx={32} cy={28.5} mood="excited" />
          {/* Tiny mint play ball */}
          <circle cx="51" cy="50" r="5" fill="#CDEBD8" stroke={INK} strokeWidth="1.6" />
        </g>
      );

    case 'panda':
      return (
        <g>
          <circle cx="20" cy="18" r="5" fill={INK} />
          <circle cx="44" cy="18" r="5" fill={INK} />
          <ellipse cx="32" cy="44" rx="13" ry="10" fill="#FFFCF7" stroke={INK} strokeWidth="1.9" />
          <path d="M 19 42 Q 32 37 45 42" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="32" cy="29" rx="14.5" ry="12.5" fill="#FFFCF7" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="26" cy="28" rx="4.2" ry="3.6" fill="#685A5F" transform="rotate(-15 26 28)" />
          <ellipse cx="38" cy="28" rx="4.2" ry="3.6" fill="#685A5F" transform="rotate(15 38 28)" />
          <KawaiiFace cx={32} cy={28.5} mood="calm" />
        </g>
      );

    case 'teddy':
      return (
        <g>
          <circle cx="20" cy="18" r="5.5" fill="#EAD0B8" stroke={INK} strokeWidth="1.9" />
          <circle cx="44" cy="18" r="5.5" fill="#EAD0B8" stroke={INK} strokeWidth="1.9" />
          <circle cx="20" cy="18" r="2.6" fill="#F6C9D2" />
          <circle cx="44" cy="18" r="2.6" fill="#F6C9D2" />
          <ellipse cx="32" cy="44" rx="12.5" ry="10" fill="#EAD0B8" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="32" cy="29" rx="14.5" ry="12.5" fill="#EAD0B8" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="32" cy="33" rx="6" ry="4.5" fill="#FFF7EE" />
          <KawaiiFace cx={32} cy={28.5} mood="happy" />
        </g>
      );

    case 'duckling':
      return (
        <g>
          <ellipse cx="32" cy="42" rx="12" ry="11" fill="#F8E7A9" stroke={INK} strokeWidth="1.9" />
          <circle cx="32" cy="26" r="12.5" fill="#F8E7A9" stroke={INK} strokeWidth="1.9" />
          <path d="M 30 13 Q 33 9 36 13" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
          <ellipse cx="32" cy="30" rx="4.5" ry="2.6" fill="#F6B88E" stroke={INK} strokeWidth="1.5" />
          <KawaiiFace cx={32} cy={25} mood="calm" />
        </g>
      );

    case 'hamster':
      return (
        <g>
          <circle cx="21" cy="19" r="4.5" fill="#F6D5BE" stroke={INK} strokeWidth="1.8" />
          <circle cx="43" cy="19" r="4.5" fill="#F6D5BE" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="32" cy="36" rx="16" ry="17" fill="#F6D5BE" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="32" cy="42" rx="11" ry="10" fill="#FFFCF7" />
          <KawaiiFace cx={32} cy={28.5} mood="happy" />
          {/* Little sugar seed */}
          <ellipse cx="32" cy="42" rx="4" ry="3" fill="#F8E7A9" stroke={INK} strokeWidth="1.4" />
        </g>
      );

    case 'fox':
      return (
        <g>
          <path d="M 42 46 Q 56 44 54 31 Q 47 33 44 41 Z" fill="#F6C5A3" stroke={INK} strokeWidth="1.8" className="pookie-tail" />
          <ellipse cx="31" cy="44" rx="12" ry="10" fill="#F6C5A3" stroke={INK} strokeWidth="1.9" />
          <path d="M 18 25 L 17 12 L 28 20 Z" fill="#F6C5A3" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M 44 25 L 45 12 L 34 20 Z" fill="#F6C5A3" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <ellipse cx="31" cy="30" rx="14.5" ry="12" fill="#F6C5A3" stroke={INK} strokeWidth="1.9" />
          <path d="M 17 31 Q 24 38 31 35 Q 38 38 45 31 Q 38 41 31 41 Q 24 41 17 31 Z" fill="#FFFCF7" />
          <KawaiiFace cx={31} cy={29} mood="calm" />
        </g>
      );

    case 'frog':
      return (
        <g>
          <ellipse cx="32" cy="40" rx="15" ry="13" fill="#CDEBD8" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="32" cy="44" rx="10" ry="7.5" fill="#F1FAF4" />
          <circle cx="22" cy="24" r="5.5" fill="#CDEBD8" stroke={INK} strokeWidth="1.9" />
          <circle cx="42" cy="24" r="5.5" fill="#CDEBD8" stroke={INK} strokeWidth="1.9" />
          <KawaiiFace cx={32} cy={26} mood="happy" />
        </g>
      );

    case 'capybara':
      return (
        <g>
          <ellipse cx="32" cy="43" rx="15" ry="11" fill="#D9B79B" stroke={INK} strokeWidth="1.9" />
          <rect x="19" y="21" width="26" height="20" rx="10" fill="#D9B79B" stroke={INK} strokeWidth="1.9" />
          <circle cx="22" cy="22" r="3.4" fill="#C9A283" stroke={INK} strokeWidth="1.6" />
          <circle cx="42" cy="22" r="3.4" fill="#C9A283" stroke={INK} strokeWidth="1.6" />
          {/* Little ATP citrus fruit balanced on head */}
          <circle cx="32" cy="15.5" r="5" fill="#F8E7A9" stroke={INK} strokeWidth="1.6" />
          <path d="M 32 10.5 Q 35 8 36 10.5" fill="#CDEBD8" stroke={INK} strokeWidth="1.3" />
          <KawaiiFace cx={32} cy={30.5} mood="calm" />
        </g>
      );

    /* =================== FANTASY CHARACTERS =================== */
    case 'ghost':
      return (
        <g className="pookie-float">
          <path
            d="M 18 48 L 18 28 Q 18 14 32 14 Q 46 14 46 28 L 46 48 Q 42 52 38 48 Q 35 52 32 48 Q 29 52 26 48 Q 22 52 18 48 Z"
            fill="#EFEAFB"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <KawaiiFace cx={32} cy={29} mood="happy" />
        </g>
      );

    case 'star':
      return (
        <g className="pookie-sparkle">
          <path
            d="M 32 10 L 38.5 23 L 53 25 L 42.5 35 L 45 49 L 32 42.5 L 19 49 L 21.5 35 L 11 25 L 25.5 23 Z"
            fill="#F8E7A9"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <KawaiiFace cx={32} cy={31} mood="happy" />
        </g>
      );

    case 'cloud':
      return (
        <g className="pookie-float">
          <path
            d="M 18 42 Q 11 42 11 35 Q 11 29 17 28 Q 19 19 29 19 Q 36 16 42 22 Q 52 23 52 32 Q 52 42 44 42 Z"
            fill="#DCF0FA"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <KawaiiFace cx={32} cy={32} mood="calm" />
        </g>
      );

    case 'mushroom':
      return (
        <g>
          <rect x="24" y="34" width="16" height="17" rx="6" fill="#FFFCF7" stroke={INK} strokeWidth="1.9" />
          <path d="M 13 35 Q 13 15 32 15 Q 51 15 51 35 Z" fill="#F6C9D2" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="23" cy="24" r="3" fill="#FFFCF7" />
          <circle cx="38" cy="22" r="3.5" fill="#FFFCF7" />
          <circle cx="43" cy="29" r="2.2" fill="#FFFCF7" />
          <KawaiiFace cx={32} cy={41} mood="happy" />
        </g>
      );

    case 'sprite':
      return (
        <g className="pookie-float">
          <ellipse cx="18" cy="31" rx="7" ry="4" fill="#C9E4F5" stroke={INK} strokeWidth="1.5" transform="rotate(-20 18 31)" />
          <ellipse cx="46" cy="31" rx="7" ry="4" fill="#C9E4F5" stroke={INK} strokeWidth="1.5" transform="rotate(20 46 31)" />
          <circle cx="32" cy="33" r="13" fill="#DDD2F5" stroke={INK} strokeWidth="1.9" />
          <circle cx="32" cy="17" r="2.5" fill="#F8E7A9" stroke={INK} strokeWidth="1.4" />
          <line x1="32" y1="20" x2="32" y2="19" stroke={INK} strokeWidth="1.6" />
          <KawaiiFace cx={32} cy={33} mood="happy" />
        </g>
      );

    case 'butterfly':
      return (
        <g className="pookie-float">
          <ellipse cx="21" cy="27" rx="10" ry="8" fill="#C9E4F5" stroke={INK} strokeWidth="1.8" transform="rotate(-18 21 27)" />
          <ellipse cx="43" cy="27" rx="10" ry="8" fill="#C9E4F5" stroke={INK} strokeWidth="1.8" transform="rotate(18 43 27)" />
          <ellipse cx="23" cy="39" rx="7" ry="6" fill="#DDD2F5" stroke={INK} strokeWidth="1.8" transform="rotate(14 23 39)" />
          <ellipse cx="41" cy="39" rx="7" ry="6" fill="#DDD2F5" stroke={INK} strokeWidth="1.8" transform="rotate(-14 41 39)" />
          <rect x="29" y="21" width="6" height="24" rx="3" fill="#F8E7A9" stroke={INK} strokeWidth="1.8" />
          <KawaiiFace cx={32} cy={30} mood="calm" />
        </g>
      );

    /* =================== BIOLOGICAL CHARACTERS =================== */
    case 'bacteria':
      return (
        <g>
          {/* Flagella */}
          <path d="M 48 31 Q 54 27 57 31 Q 60 35 55 37" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" className="pookie-tail" />
          <path d="M 48 37 Q 54 41 58 38" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" className="pookie-tail" />
          {/* Pill capsule */}
          <rect x="13" y="22" width="35" height="22" rx="11" fill="#F6C9D2" stroke={INK} strokeWidth="1.9" />
          <circle cx="20" cy="27" r="2" fill="#FFFCF7" opacity="0.65" />
          <KawaiiFace cx={30} cy={33} mood="happy" />
        </g>
      );

    case 'dna':
      return (
        <g className="pookie-orbit">
          <path d="M 22 14 C 42 20, 22 36, 42 48" fill="none" stroke="#8EBFE3" strokeWidth="4" strokeLinecap="round" />
          <path d="M 42 14 C 22 20, 42 36, 22 48" fill="none" stroke="#B79FE5" strokeWidth="4" strokeLinecap="round" />
          <path d="M 22 14 C 42 20, 22 36, 42 48" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 42 14 C 22 20, 42 36, 22 48" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="32" cy="31" r="9.5" fill="#C9E4F5" stroke={INK} strokeWidth="1.8" />
          <KawaiiFace cx={32} cy={31} mood="happy" />
        </g>
      );

    case 'molecule':
      return (
        <g className="pookie-bob">
          <line x1="32" y1="32" x2="18" y2="21" stroke={INK} strokeWidth="2.2" />
          <line x1="32" y1="32" x2="46" y2="21" stroke={INK} strokeWidth="2.2" />
          <circle cx="17" cy="20" r="6.5" fill="#CDEBD8" stroke={INK} strokeWidth="1.8" />
          <circle cx="47" cy="20" r="6.5" fill="#F8E7A9" stroke={INK} strokeWidth="1.8" />
          <circle cx="32" cy="36" r="13.5" fill="#DDD2F5" stroke={INK} strokeWidth="1.9" />
          <KawaiiFace cx={32} cy={36} mood="happy" />
        </g>
      );

    case 'yeast':
      return (
        <g>
          {/* Rising bubbles */}
          <circle cx="48" cy="18" r="3" fill="#C9E4F5" stroke={INK} strokeWidth="1.4" className="pookie-bubble-1" />
          <circle cx="54" cy="25" r="2.2" fill="#CDEBD8" stroke={INK} strokeWidth="1.3" className="pookie-bubble-2" />
          {/* Budding yeast silhouette */}
          <circle cx="42" cy="25" r="7" fill="#F8E7A9" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="29" cy="36" rx="14.5" ry="13.5" fill="#F8E7A9" stroke={INK} strokeWidth="1.9" />
          <KawaiiFace cx={29} cy={36} mood="happy" />
        </g>
      );
  }
}

export const PookieCharacter: React.FC<PookieCharacterProps> = ({
  id,
  size = 44,
  className = '',
  decorative = true,
}) => {
  const meta = POOKIE_CHARACTER_CATALOG[id];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 select-none ${className}`}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `${meta.name} — ${meta.defaultActivity}`}
    >
      <ellipse cx="32" cy="54" rx="16" ry="3.5" fill="#EAD5DC" opacity="0.65" />
      {renderCharacterGraphic(id)}
    </svg>
  );
};

export const PathwayPookieVignette: React.FC<{
  pathwayId: DedicatedPathwayId;
}> = ({ pathwayId }) => {
  const scene = PATHWAY_POOKIE_SCENES[pathwayId];
  const motionClass =
    scene.motion === 'float'
      ? 'pookie-float'
      : scene.motion === 'bob'
      ? 'pookie-bob'
      : '';

  return (
    <div
      className="inline-flex items-center gap-1 min-w-0"
      title={scene.caption}
      aria-hidden="true"
    >
      <div className={`inline-flex items-center -space-x-2 ${motionClass}`}>
        <PookieCharacter id={scene.primaryCharacter} size={34} />
        {scene.secondaryCharacter && (
          <PookieCharacter id={scene.secondaryCharacter} size={28} />
        )}
      </div>
      <span className="text-[11.5px] text-[#927D83] italic truncate hidden sm:inline">
        {scene.caption}
      </span>
    </div>
  );
};
