import React from 'react';
import { PookieCharacterId } from '../simulation/pookieWorld';
import { PookieCharacter } from './PookieCharacters';

interface PookieLoaderProps {
  visible: boolean;
  scientistId: PookieCharacterId;
  moleculeId: PookieCharacterId;
  message?: string;
}

export const PookieLoader: React.FC<PookieLoaderProps> = ({
  visible,
  scientistId,
  moleculeId,
  message = 'Preparing your metabolic pathways...',
}) => {
  if (!visible) return null;

  return (
    <div
      data-testid="pookie-loader"
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-40 w-[360px] max-w-[92vw] bg-gradient-to-r from-[#FFFCF9] via-[#FFF8F0] to-[#FFF2F4] border-2 border-[#F4BFCB] rounded-[24px] px-4 py-3.5 shadow-[0_14px_34px_-8px_rgba(208,152,168,0.42)] pookie-enter"
    >
      <div className="flex items-center gap-3.5 relative">
        <div className="absolute -top-2 -right-1 pookie-sparkle" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" fill="#F7E3A5" stroke="#DEC06B" strokeWidth="1.2" />
          </svg>
        </div>

        <div className="bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] rounded-[18px] p-1.5 flex items-center justify-center shrink-0 shadow-[inset_0_2px_6px_rgba(244,191,203,0.22)]">
          <PookieCharacter id={scientistId} size={46} className="pookie-bob" />
        </div>

        <div className="min-w-0 flex-1 pr-2">
          <p className="text-[14px] font-bold text-[#594A50] leading-tight">
            {message}
          </p>
          <p className="text-[11px] text-[#927D83] mt-0.5">
            Brewing cozy reactions in the lab...
          </p>
          <div className="relative mt-2 h-7 flex items-center">
            <div className="h-3 w-full rounded-full bg-[#FBECEF] border-[1.5px] border-[#F0DDE1] overflow-hidden shadow-inner">
              <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#F4BFCB] via-[#D8C9F0] to-[#C5E5D1] pookie-progress-bar" />
            </div>
            <div className="absolute left-1 -top-1 pookie-molecule-glide">
              <PookieCharacter id={moleculeId} size={26} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
