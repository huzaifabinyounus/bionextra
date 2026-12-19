import React from 'react';
import { StructureMotif } from '../simulation/networkData';

interface MoleculeDiagramProps {
  motif: StructureMotif;
  formula: string;
}

export const MoleculeDiagram: React.FC<MoleculeDiagramProps> = ({
  motif,
  formula,
}) => {
  return (
    <div className="bg-gradient-to-r from-[#FFF8F0] to-[#FCEEF2] border-[1.5px] border-[#F0DDE1] rounded-[16px] p-3.5 flex items-center justify-between gap-3">
      <svg
        viewBox="0 0 180 78"
        className="w-40 h-16 shrink-0"
        role="img"
        aria-label={`Molecular structure motif for ${formula}`}
      >
        {motif === 'hexose' && (
          <g stroke="#4E8FB9" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="48,38 66,18 96,18 114,38 96,58 66,58" fill="#FFFCF9" fillOpacity="0.95" />
            <line x1="114" y1="38" x2="136" y2="26" />
            <line x1="48" y1="38" x2="28" y2="38" />
            <circle cx="96" cy="18" r="5" fill="#FFFCF9" stroke="#C4774E" />
            <text x="96" y="20.5" textAnchor="middle" fill="#96502D" fontSize="6.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">O</text>
            <text x="148" y="27" textAnchor="middle" fill="#96502D" fontSize="9.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">P</text>
            <text x="19" y="41" textAnchor="middle" fill="#927D83" fontSize="8" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">OH</text>
          </g>
        )}

        {motif === 'pentose' && (
          <g stroke="#7A5EB6" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="88,16 118,34 106,62 70,62 58,34" fill="#FFFCF9" fillOpacity="0.95" />
            <line x1="118" y1="34" x2="142" y2="26" />
            <circle cx="88" cy="16" r="5" fill="#FFFCF9" stroke="#C4774E" />
            <text x="88" y="18.5" textAnchor="middle" fill="#96502D" fontSize="6.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">O</text>
            <text x="155" y="29" textAnchor="middle" fill="#96502D" fontSize="9" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">PO4</text>
          </g>
        )}

        {motif === 'triose' && (
          <g stroke="#4E8FB9" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="26,48 56,28 88,48 120,28 148,42" />
            <line x1="88" y1="48" x2="88" y2="66" />
            <line x1="120" y1="28" x2="120" y2="12" stroke="#C4774E" />
            <text x="157" y="45" fill="#96502D" fontSize="9" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">P</text>
            <text x="120" y="10" textAnchor="middle" fill="#96502D" fontSize="8" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">O</text>
          </g>
        )}

        {motif === 'carboxylate' && (
          <g stroke="#7A5EB6" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="28,46 60,26 94,46 126,26" />
            <line x1="92" y1="46" x2="92" y2="64" stroke="#B68C2E" />
            <line x1="96" y1="46" x2="96" y2="64" stroke="#B68C2E" />
            <line x1="126" y1="26" x2="148" y2="38" stroke="#C1627B" />
            <text x="94" y="74" textAnchor="middle" fill="#7F5D14" fontSize="8.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">O</text>
            <text x="157" y="43" fill="#964259" fontSize="9" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">O⁻</text>
          </g>
        )}

        {motif === 'alcohol' && (
          <g stroke="#C1627B" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="36,46 72,26 108,46 138,30" />
            <text x="152" y="32" textAnchor="middle" fill="#964259" fontSize="9.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">OH</text>
            <text x="27" y="54" textAnchor="middle" fill="#927D83" fontSize="8" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">CH3</text>
          </g>
        )}

        {motif === 'coa' && (
          <g stroke="#B68C2E" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="24,44 52,26 80,44 106,30" />
            <line x1="52" y1="26" x2="52" y2="12" />
            <rect x="112" y="20" width="48" height="24" rx="10" fill="#FFFCF9" stroke="#7A5EB6" />
            <text x="136" y="35.5" textAnchor="middle" fill="#594A50" fontSize="9.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">SCoA</text>
            <text x="52" y="10" textAnchor="middle" fill="#7F5D14" fontSize="8" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">O</text>
          </g>
        )}

        {motif === 'terpene' && (
          <g stroke="#7A5EB6" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22,46 46,24 72,46 98,24 124,46 150,24" />
            <line x1="46" y1="24" x2="46" y2="10" />
            <line x1="96" y1="26" x2="122" y2="48" stroke="#4AA172" strokeWidth="1.6" />
            <text x="158" y="24" fill="#96502D" fontSize="8.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">PP</text>
          </g>
        )}

        {motif === 'amino' && (
          <g stroke="#4AA172" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="32,46 66,26 102,46 134,28" />
            <line x1="66" y1="26" x2="66" y2="62" stroke="#4E8FB9" />
            <text x="66" y="73" textAnchor="middle" fill="#2C648C" fontSize="8.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">NH3+</text>
            <text x="148" y="30" fill="#964259" fontSize="8.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">COO⁻</text>
          </g>
        )}

        {motif === 'lipid' && (
          <g stroke="#B68C2E" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20,46 38,28 56,46 74,28 92,46 110,28 128,46 146,28" />
            <text x="158" y="32" fill="#964259" fontSize="8.5" fontFamily="'Times New Roman', serif" fontWeight="700" stroke="none">COO⁻</text>
          </g>
        )}
      </svg>

      <div className="text-right min-w-0 bg-[#FFFCF9] border border-[#F0DDE1] rounded-[12px] px-3 py-1.5">
        <span className="block text-[10.5px] font-bold text-[#927D83]">
          Formula
        </span>
        <span className="text-[16px] font-mono font-bold text-[#594A50]">
          {formula}
        </span>
      </div>
    </div>
  );
};
