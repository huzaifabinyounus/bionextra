import React from 'react';
import { SessionCastSelection } from '../simulation/pookieWorld';
import { PookieCharacter } from './PookieCharacters';

interface PookieLabFooterProps {
  cast: SessionCastSelection;
}

export const PookieLabFooter: React.FC<PookieLabFooterProps> = ({ cast }) => {
  return (
    <footer
      aria-label="Cozy Pookie Science laboratory promenade"
      className="mt-auto border-t-2 border-[#F0DDE1] bg-gradient-to-b from-[#FFF8F0]/95 to-[#FFFCF9] relative overflow-hidden z-10"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 relative z-10">
        {/* Left Cozy Stationary Lab Desk Vignette */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] rounded-[16px] px-2.5 py-1 flex items-end -space-x-2 shrink-0 shadow-[0_3px_10px_rgba(208,152,168,0.16)] pookie-bob" aria-hidden="true">
            <PookieCharacter id={cast.stationaryScene.character} size={38} />
            {cast.stationaryScene.companion && (
              <PookieCharacter id={cast.stationaryScene.companion} size={30} />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#594A50] truncate flex items-center gap-1.5">
              <span>SynBioFlux Laboratory</span>
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#F4BFCB]/45 text-[#8A3B52] border border-[#F0DDE1]">
                Pookie Science
              </span>
            </p>
            <p className="text-[11.5px] text-[#927D83] truncate mt-0.5">
              {cast.stationaryScene.label}
            </p>
          </div>
        </div>

        {/* Tiny Center Decorative Lab Shelf Props */}
        <div className="hidden lg:flex items-center gap-3 opacity-80" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
            <rect x="8" y="18" width="12" height="8" rx="2.5" fill="#F4CFB8" stroke="#594A50" strokeWidth="1.3" />
            <path d="M14 18V11" stroke="#594A50" strokeWidth="1.3" />
            <ellipse cx="10.5" cy="11" rx="4" ry="2.4" transform="rotate(-25 10.5 11)" fill="#C5E5D1" stroke="#594A50" strokeWidth="1.2" />
            <ellipse cx="17.5" cy="10.5" rx="4" ry="2.4" transform="rotate(24 17.5 10.5)" fill="#C5E5D1" stroke="#594A50" strokeWidth="1.2" />
          </svg>
          <svg width="24" height="26" viewBox="0 0 26 28" fill="none">
            <path d="M10 4H16V10L21 22C21.5 23.3 20.5 25 19 25H7C5.5 25 4.5 23.3 5 22L10 10V4Z" fill="#BFDFF2" fillOpacity="0.6" stroke="#594A50" strokeWidth="1.3" />
            <path d="M7.5 18H18.5L20 22C20.2 22.8 19.6 24 18.8 24H7.2C6.4 24 5.8 22.8 6 22L7.5 18Z" fill="#D8C9F0" />
            <rect x="9" y="2.5" width="8" height="2.4" rx="1.2" fill="#F4BFCB" stroke="#594A50" strokeWidth="1.1" />
          </svg>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="pookie-sparkle">
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" fill="#F7E3A5" stroke="#DEC06B" strokeWidth="1.1" />
          </svg>
        </div>

        {/* Right Cozy Corner Scene */}
        <div
          className="hidden sm:flex items-center gap-2.5 shrink-0"
          aria-hidden="true"
        >
          <span className="text-[11.5px] text-[#927D83] italic">
            {cast.cornerBuddy.label}
          </span>
          <div className="bg-[#D8C9F0]/30 border-[1.5px] border-[#E7DFF5] rounded-[16px] px-2.5 py-1 flex items-end -space-x-1.5 pookie-float">
            <PookieCharacter id={cast.cornerBuddy.character} size={36} />
            {cast.cornerBuddy.companion && (
              <PookieCharacter id={cast.cornerBuddy.companion} size={28} />
            )}
          </div>
        </div>
      </div>

      {/* Soft pastel floor trim */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-2 w-full bg-gradient-to-r from-[#FCECF0] via-[#F7E3A5]/40 to-[#D8C9F0]/45 border-t border-[#F0DDE1]"
      />
    </footer>
  );
};
