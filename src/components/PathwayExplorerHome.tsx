import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { PATHWAY_VISUALS } from '../simulation/pathwayImages';
import { SessionCastSelection } from '../simulation/pookieWorld';
import {
  DedicatedPathwayId,
  PATHWAY_EXPLORER_CARDS,
  PathwayAccent,
} from '../simulation/pathwayViews';
import { PathwayPookieVignette, PookieCharacter } from './PookieCharacters';

interface PathwayExplorerHomeProps {
  sessionCast: SessionCastSelection;
  onSelectPathway: (pathwayId: DedicatedPathwayId) => void;
}

const ACCENT_STYLES: Record<
  PathwayAccent,
  {
    cardSurface: string;
    cardBorder: string;
    hoverBorder: string;
    stageBorder: string;
    washiColor: string;
    titleColor: string;
    pillBg: string;
    pillBorder: string;
    pillText: string;
    badgeBg: string;
    badgeText: string;
    strokeHex: string;
    tintHex: string;
    focusRing: string;
    shadowColor: string;
  }
> = {
  // Glycolysis: Baby Blue
  cyan: {
    cardSurface: 'bg-gradient-to-b from-[#F2F9FD] via-[#FFFCF9] to-[#EBF5FC]',
    cardBorder: 'border-[#C6E2F3]',
    hoverBorder: 'hover:border-[#8CC3E6]',
    stageBorder: 'border-[#D8EAF6]',
    washiColor: '#BFDFF2',
    titleColor: 'text-[#2C648C]',
    pillBg: 'bg-[#BFDFF2]/75 group-hover:bg-[#BFDFF2]',
    pillBorder: 'border-[#96C7E6]',
    pillText: 'text-[#24567A]',
    badgeBg: 'bg-[#BFDFF2]/50',
    badgeText: 'text-[#2C648C]',
    strokeHex: '#4E8FB9',
    tintHex: '#EAF4FC',
    focusRing: 'focus-visible:ring-[#8CC3E6]',
    shadowColor: 'shadow-[0_10px_26px_-8px_rgba(145,198,232,0.42)]',
  },
  // Pentose Phosphate Pathway: Lavender
  sky: {
    cardSurface: 'bg-gradient-to-b from-[#F6F1FC] via-[#FFFCF9] to-[#EFE9FA]',
    cardBorder: 'border-[#DFD2F2]',
    hoverBorder: 'hover:border-[#BBA5E2]',
    stageBorder: 'border-[#EAE2F8]',
    washiColor: '#D8C9F0',
    titleColor: 'text-[#5E4494]',
    pillBg: 'bg-[#D8C9F0]/75 group-hover:bg-[#D8C9F0]',
    pillBorder: 'border-[#BBA5E2]',
    pillText: 'text-[#4F3782]',
    badgeBg: 'bg-[#D8C9F0]/55',
    badgeText: 'text-[#5E4494]',
    strokeHex: '#7A5EB6',
    tintHex: '#F3EEFC',
    focusRing: 'focus-visible:ring-[#BFAEE8]',
    shadowColor: 'shadow-[0_10px_26px_-8px_rgba(182,160,224,0.42)]',
  },
  // TCA Cycle: Mint Green
  indigo: {
    cardSurface: 'bg-gradient-to-b from-[#F0FAF3] via-[#FFFCF9] to-[#E7F5EC]',
    cardBorder: 'border-[#C5E5D1]',
    hoverBorder: 'hover:border-[#90CFA9]',
    stageBorder: 'border-[#D9EFE2]',
    washiColor: '#C5E5D1',
    titleColor: 'text-[#276B47]',
    pillBg: 'bg-[#C5E5D1]/80 group-hover:bg-[#C5E5D1]',
    pillBorder: 'border-[#96CEAB]',
    pillText: 'text-[#1F593A]',
    badgeBg: 'bg-[#C5E5D1]/55',
    badgeText: 'text-[#276B47]',
    strokeHex: '#4AA172',
    tintHex: '#ECF8F0',
    focusRing: 'focus-visible:ring-[#96D5B0]',
    shadowColor: 'shadow-[0_10px_26px_-8px_rgba(150,208,173,0.4)]',
  },
  // Fermentation: Pastel Pink
  rose: {
    cardSurface: 'bg-gradient-to-b from-[#FDF1F4] via-[#FFFCF9] to-[#FBE8EE]',
    cardBorder: 'border-[#F2CCD6]',
    hoverBorder: 'hover:border-[#E5A0B2]',
    stageBorder: 'border-[#F7DCE3]',
    washiColor: '#F4BFCB',
    titleColor: 'text-[#964259]',
    pillBg: 'bg-[#F4BFCB]/75 group-hover:bg-[#F4BFCB]',
    pillBorder: 'border-[#E39BAE]',
    pillText: 'text-[#7F3247]',
    badgeBg: 'bg-[#F4BFCB]/50',
    badgeText: 'text-[#964259]',
    strokeHex: '#C1627B',
    tintHex: '#FDF0F4',
    focusRing: 'focus-visible:ring-[#EEA8B9]',
    shadowColor: 'shadow-[0_10px_26px_-8px_rgba(228,162,179,0.42)]',
  },
  // Terpene Biosynthesis: Soft Peach
  purple: {
    cardSurface: 'bg-gradient-to-b from-[#FDF3EC] via-[#FFFCF9] to-[#FCECE1]',
    cardBorder: 'border-[#F4D5C1]',
    hoverBorder: 'hover:border-[#E6B08E]',
    stageBorder: 'border-[#F8E4D6]',
    washiColor: '#F4CFB8',
    titleColor: 'text-[#96502D]',
    pillBg: 'bg-[#F4CFB8]/80 group-hover:bg-[#F4CFB8]',
    pillBorder: 'border-[#E3B091]',
    pillText: 'text-[#7F4121]',
    badgeBg: 'bg-[#F4CFB8]/55',
    badgeText: 'text-[#96502D]',
    strokeHex: '#C4774E',
    tintHex: '#FDF3EC',
    focusRing: 'focus-visible:ring-[#EDB58F]',
    shadowColor: 'shadow-[0_10px_26px_-8px_rgba(232,181,148,0.42)]',
  },
  // Amino Acid Biosynthesis: Butter Yellow
  emerald: {
    cardSurface: 'bg-gradient-to-b from-[#FEF9E8] via-[#FFFCF9] to-[#FCF3D4]',
    cardBorder: 'border-[#F2DF9F]',
    hoverBorder: 'hover:border-[#E4C567]',
    stageBorder: 'border-[#F7ECBE]',
    washiColor: '#F7E3A5',
    titleColor: 'text-[#7F5D14]',
    pillBg: 'bg-[#F7E3A5]/80 group-hover:bg-[#F7E3A5]',
    pillBorder: 'border-[#E5C970]',
    pillText: 'text-[#6B4E0E]',
    badgeBg: 'bg-[#F7E3A5]/55',
    badgeText: 'text-[#7F5D14]',
    strokeHex: '#B68C2E',
    tintHex: '#FEF9E6',
    focusRing: 'focus-visible:ring-[#E6CB70]',
    shadowColor: 'shadow-[0_10px_26px_-8px_rgba(230,202,115,0.4)]',
  },
  // Fatty Acid Biosynthesis: Soft Sky-Lavender
  amber: {
    cardSurface: 'bg-gradient-to-b from-[#F0F6FC] via-[#FFFCF9] to-[#EAEFF9]',
    cardBorder: 'border-[#D2E1F2]',
    hoverBorder: 'hover:border-[#9EC4E6]',
    stageBorder: 'border-[#E1ECF7]',
    washiColor: '#BFDFF2',
    titleColor: 'text-[#365D8D]',
    pillBg: 'bg-[#BFDFF2]/70 group-hover:bg-[#BFDFF2]',
    pillBorder: 'border-[#9EC4E6]',
    pillText: 'text-[#284A73]',
    badgeBg: 'bg-[#BFDFF2]/50',
    badgeText: 'text-[#365D8D]',
    strokeHex: '#5580B4',
    tintHex: '#EEF6FC',
    focusRing: 'focus-visible:ring-[#9ECAE8]',
    shadowColor: 'shadow-[0_10px_26px_-8px_rgba(160,194,228,0.4)]',
  },
};

const PathwayDiagramImage: React.FC<{
  pathwayId: DedicatedPathwayId;
  strokeHex: string;
  tintHex: string;
}> = ({ pathwayId, strokeHex, tintHex }) => {
  const [hasError, setHasError] = useState(false);
  const visual = PATHWAY_VISUALS[pathwayId];

  if (hasError) {
    const [n1, n2, n3] = visual.fallbackNodes;
    return (
      <svg
        viewBox="0 0 360 220"
        className="w-full h-full"
        role="img"
        aria-label={visual.alt}
      >
        <rect
          x="8"
          y="8"
          width="344"
          height="204"
          rx="16"
          fill="#FFFCF9"
          stroke="#F0DDE1"
        />
        <line x1="92" y1="110" x2="140" y2="110" stroke={strokeHex} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="220" y1="110" x2="268" y2="110" stroke={strokeHex} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="20" y="86" width="84" height="48" rx="12" fill={tintHex} stroke={strokeHex} strokeWidth="1.5" />
        <rect x="138" y="86" width="84" height="48" rx="12" fill={tintHex} stroke={strokeHex} strokeWidth="1.5" />
        <rect x="256" y="86" width="84" height="48" rx="12" fill={tintHex} stroke={strokeHex} strokeWidth="1.5" />
        <text x="62" y="114" textAnchor="middle" fill="#594A50" fontSize="11.5" fontWeight="700">
          {n1}
        </text>
        <text x="180" y="114" textAnchor="middle" fill="#594A50" fontSize="11.5" fontWeight="700">
          {n2}
        </text>
        <text x="298" y="114" textAnchor="middle" fill="#594A50" fontSize="11.5" fontWeight="700">
          {n3}
        </text>
      </svg>
    );
  }

  return (
    <img
      src={visual.imageUrl}
      alt={visual.alt}
      loading="eager"
      decoding="sync"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
};

export const PathwayExplorerHome: React.FC<PathwayExplorerHomeProps> = ({
  sessionCast,
  onSelectPathway,
}) => {
  return (
    <div id="pathwayExplorerHome" className="w-full relative z-10">
      {/* Cozy Illustrated Journal Hero Header */}
      <header className="relative pookie-card bg-gradient-to-r from-[#FFF8F0] via-[#FFFCF9] to-[#FCEEF2] border-[1.5px] border-[#F0DDE1] rounded-[24px] px-5 sm:px-7 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 overflow-hidden">
        {/* Soft decorative ambient blobs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-[#D8C9F0]/28 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 left-1/3 w-48 h-36 rounded-full bg-[#F7E3A5]/28 blur-2xl"
        />

        <div className="min-w-0 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4BFCB]/35 border border-[#F0DDE1] text-[11.5px] font-bold text-[#8E3F55] mb-2.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Interactive Biochemical Lab Journal</span>
          </div>
          <h2
            id="pathway-heading"
            className="text-[28px] sm:text-[34px] font-bold text-[#594A50] tracking-[-0.01em] leading-tight"
          >
            <span
              className="pookie-highlight"
              style={{ ['--hl-color' as string]: 'rgba(247, 227, 165, 0.58)' }}
            >
              Central Metabolism
            </span>
          </h2>
          <p className="text-[15.5px] text-[#927D83] mt-2 leading-snug max-w-xl">
            Explore and simulate seven interconnected metabolic pathways, regulate enzymes, and watch cozy step-by-step biochemical animations.
          </p>
        </div>

        {/* Cozy Animated Character Scene */}
        <div
          className="hidden sm:flex items-end gap-1.5 shrink-0 relative z-10 bg-[#FFFCF9]/80 border-[1.5px] border-[#F0DDE1] rounded-[20px] px-3.5 py-2.5 shadow-[0_6px_18px_-6px_rgba(208,152,168,0.28)]"
          aria-hidden="true"
        >
          <PookieCharacter id="cloud" size={34} className="pookie-float mb-2" />
          <PookieCharacter
            id={sessionCast.headerCompanion}
            size={54}
            className="pookie-bob"
          />
          <PookieCharacter id="star" size={26} className="pookie-sparkle mb-4" />
        </div>
      </header>

      {/* 7 Pastel Kawaii Scientific Pathway Cards */}
      <div className="mt-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
        {PATHWAY_EXPLORER_CARDS.map((card, idx) => {
          const style = ACCENT_STYLES[card.accent];
          const visual = PATHWAY_VISUALS[card.id];

          return (
            <button
              key={card.id}
              type="button"
              data-pathway-card={card.id}
              onClick={() => onSelectPathway(card.id)}
              style={{
                animationDelay: `${idx * 55}ms`,
                ['--washi-a' as string]: style.washiColor,
              }}
              className={`group pookie-washi pookie-enter pookie-card-hover text-left ${style.cardSurface} border-[1.5px] ${style.cardBorder} ${style.hoverBorder} ${style.shadowColor} rounded-[22px] p-3.5 flex flex-col focus-visible:outline-none focus-visible:ring-2 ${style.focusRing} cursor-pointer`}
            >
              {/* Crisp White Rounded Scientific Diagram Frame */}
              <div
                className={`aspect-[4/3] w-full bg-white border-[1.5px] ${style.stageBorder} rounded-[16px] p-3 flex items-center justify-center overflow-hidden shadow-[inset_0_2px_8px_rgba(208,152,168,0.08)]`}
              >
                <PathwayDiagramImage
                  pathwayId={card.id}
                  strokeHex={style.strokeHex}
                  tintHex={style.tintHex}
                />
              </div>

              {/* Pastel Title, Count Pill, Description & Cute Pathway Vignette + Pill CTA */}
              <div className="px-1.5 pt-3.5 pb-1 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`text-[19px] font-bold ${style.titleColor} leading-snug`}
                    >
                      {card.title}
                    </h3>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${style.badgeBg} ${style.badgeText}`}
                    >
                      {card.reactionIds.length}{' '}
                      {card.reactionIds.length === 1 ? 'step' : 'steps'}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-[#594A50]/85 mt-1.5 leading-snug line-clamp-2 min-h-[40px]">
                    {visual.galleryDescription}
                  </p>
                </div>

                <div
                  className={`pt-2.5 border-t ${style.stageBorder} flex items-center justify-between gap-2`}
                >
                  <PathwayPookieVignette pathwayId={card.id} />

                  <span
                    className={`px-3 py-1.5 rounded-full border text-[12.5px] font-bold ${style.pillBg} ${style.pillBorder} ${style.pillText} inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors shadow-[0_2px_6px_rgba(208,152,168,0.16)]`}
                  >
                    <span>Explore</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
