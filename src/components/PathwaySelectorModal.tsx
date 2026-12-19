import React, { useEffect, useState } from 'react';
import {
  Activity,
  Atom,
  Dna,
  Flame,
  FlaskConical,
  GitBranch,
  Leaf,
  Play,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  ANIMATION_SPEEDS,
  AnimationSpeedKey,
} from '../simulation/pathwayAnimation';
import {
  DedicatedPathwayId,
  PATHWAY_EXPLORER_CARDS,
  PathwayAccent,
} from '../simulation/pathwayViews';
import { PookieCharacter } from './PookieCharacters';

interface PathwaySelectorModalProps {
  isOpen: boolean;
  initialPathwayId?: DedicatedPathwayId;
  initialSpeed: AnimationSpeedKey;
  onStartAnimation: (
    pathwayId: DedicatedPathwayId,
    speed: AnimationSpeedKey
  ) => void;
  onClose: () => void;
}

const ACCENT_COLORS: Record<
  PathwayAccent,
  {
    primary: string;
    dark: string;
    tint: string;
    border: string;
    pillBg: string;
    pillText: string;
  }
> = {
  cyan: {
    primary: '#4E8FB9',
    dark: '#2C648C',
    tint: '#EDF6FC',
    border: '#96C7E6',
    pillBg: '#BFDFF2',
    pillText: '#24567A',
  },
  sky: {
    primary: '#7A5EB6',
    dark: '#5E4494',
    tint: '#F3EEFC',
    border: '#BBA5E2',
    pillBg: '#D8C9F0',
    pillText: '#4F3782',
  },
  indigo: {
    primary: '#4AA172',
    dark: '#276B47',
    tint: '#ECF8F0',
    border: '#96CEAB',
    pillBg: '#C5E5D1',
    pillText: '#1F593A',
  },
  rose: {
    primary: '#C1627B',
    dark: '#964259',
    tint: '#FDF0F4',
    border: '#E39BAE',
    pillBg: '#F4BFCB',
    pillText: '#7F3247',
  },
  purple: {
    primary: '#C4774E',
    dark: '#96502D',
    tint: '#FDF3EC',
    border: '#E3B091',
    pillBg: '#F4CFB8',
    pillText: '#7F4121',
  },
  emerald: {
    primary: '#B68C2E',
    dark: '#7F5D14',
    tint: '#FEF9E6',
    border: '#E5C970',
    pillBg: '#F7E3A5',
    pillText: '#6B4E0E',
  },
  amber: {
    primary: '#5580B4',
    dark: '#365D8D',
    tint: '#EEF6FC',
    border: '#9EC4E6',
    pillBg: '#BFDFF2',
    pillText: '#284A73',
  },
};

function renderIcon(id: DedicatedPathwayId) {
  switch (id) {
    case 'glycolysis':
      return <Activity className="w-4 h-4" aria-hidden="true" />;
    case 'ppp':
      return <GitBranch className="w-4 h-4" aria-hidden="true" />;
    case 'tca':
      return <RefreshCw className="w-4 h-4" aria-hidden="true" />;
    case 'fermentation':
      return <FlaskConical className="w-4 h-4" aria-hidden="true" />;
    case 'terpene':
      return <Leaf className="w-4 h-4" aria-hidden="true" />;
    case 'amino':
      return <Dna className="w-4 h-4" aria-hidden="true" />;
    case 'fatty':
      return <Flame className="w-4 h-4" aria-hidden="true" />;
    default:
      return <Atom className="w-4 h-4" aria-hidden="true" />;
  }
}

export const PathwaySelectorModal: React.FC<PathwaySelectorModalProps> = ({
  isOpen,
  initialPathwayId = 'glycolysis',
  initialSpeed,
  onStartAnimation,
  onClose,
}) => {
  const [selectedId, setSelectedId] =
    useState<DedicatedPathwayId>(initialPathwayId);
  const [speed, setSpeed] = useState<AnimationSpeedKey>(initialSpeed);

  useEffect(() => {
    if (isOpen) {
      setSelectedId(initialPathwayId);
      setSpeed(initialSpeed);
    }
  }, [isOpen, initialPathwayId, initialSpeed]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedCard =
    PATHWAY_EXPLORER_CARDS.find((c) => c.id === selectedId) ??
    PATHWAY_EXPLORER_CARDS[0];
  const selectedTheme = ACCENT_COLORS[selectedCard.accent];

  return (
    <div
      id="pathwaySelectorModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pathwaySelectorTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#594A50]/35 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="pookie-enter bg-[#FFF8F0] border-2 border-[#F0DDE1] rounded-[26px] max-w-2xl w-full p-5 sm:p-6 shadow-[0_24px_60px_-12px_rgba(180,130,148,0.42)] relative max-h-[90vh] flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pathway animation selector"
          className="pookie-pill-btn absolute top-4 right-4 p-2 bg-[#FFFCF9] border border-[#F0DDE1] text-[#927D83] hover:text-[#594A50] hover:bg-[#FFF2F4] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="pr-10 pb-3.5 border-b border-[#F0DDE1] shrink-0 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-[#F4BFCB]/60 to-[#D8C9F0]/60 border-[1.5px] border-[#F0DDE1] flex items-center justify-center shrink-0">
            <PookieCharacter id="scientist_girl" size={40} className="pookie-bob" />
          </div>
          <div>
            <h3
              id="pathwaySelectorTitle"
              className="text-[20px] font-bold text-[#594A50]"
            >
              Pathway Animation Mode
            </h3>
            <p className="text-[13px] text-[#927D83] mt-0.5">
              Select any metabolic pathway to watch a guided, reaction-by-reaction biochemical presentation.
            </p>
          </div>
        </div>

        {/* Rounded Pastel Pathway Selection Cards */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 py-4 overflow-y-auto pr-1 flex-1"
          role="radiogroup"
          aria-label="Choose metabolic pathway to animate"
        >
          {PATHWAY_EXPLORER_CARDS.map((card, idx) => {
            const theme = ACCENT_COLORS[card.accent];
            const isSelected = card.id === selectedId;
            const isLast = idx === PATHWAY_EXPLORER_CARDS.length - 1;

            return (
              <button
                key={card.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                data-anim-select-pathway={card.id}
                onClick={() => setSelectedId(card.id)}
                style={
                  isSelected
                    ? {
                        backgroundColor: theme.tint,
                        borderColor: theme.primary,
                      }
                    : undefined
                }
                className={`pookie-btn text-left rounded-[18px] border-[1.5px] p-3.5 cursor-pointer flex items-start gap-3 ${
                  isSelected
                    ? 'shadow-[0_8px_18px_-6px_rgba(208,152,168,0.34)]'
                    : 'bg-[#FFFCF9] border-[#F0DDE1] hover:bg-[#FFF2F4]/65'
                } ${isLast ? 'sm:col-span-2' : ''}`}
              >
                <div
                  style={{
                    backgroundColor: theme.tint,
                    borderColor: theme.border,
                    color: theme.primary,
                  }}
                  className="w-9 h-9 rounded-[12px] border-[1.5px] flex items-center justify-center shrink-0 mt-0.5"
                >
                  {renderIcon(card.id)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ color: isSelected ? theme.dark : '#594A50' }}
                      className="text-[14.5px] font-bold leading-snug"
                    >
                      {card.title}
                    </span>
                    <span
                      style={{ backgroundColor: theme.tint, color: theme.dark }}
                      className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full whitespace-nowrap tabular-nums"
                    >
                      {card.reactionIds.length}{' '}
                      {card.reactionIds.length === 1 ? 'step' : 'steps'}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#927D83] mt-0.5 leading-snug line-clamp-2">
                    {card.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Pill Speed Selector & Play Footer */}
        <div className="pt-3.5 border-t border-[#F0DDE1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12.5px] font-bold text-[#927D83]">
              Speed:
            </span>
            <div
              className="inline-flex items-center bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] rounded-full p-0.5"
              role="group"
              aria-label="Reaction explanation duration"
            >
              {(['slow', 'normal', 'fast'] as const).map((key) => {
                const opt = ANIMATION_SPEEDS[key];
                const active = speed === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSpeed(key)}
                    aria-pressed={active}
                    className={`px-3 py-1 text-xs rounded-full transition-colors cursor-pointer whitespace-nowrap font-mono tabular-nums ${
                      active
                        ? 'bg-[#FFFCF9] text-[#594A50] border border-[#F0DDE1] font-bold shadow-xs'
                        : 'text-[#927D83] hover:text-[#594A50] border border-transparent'
                    }`}
                  >
                    {opt.label} ({opt.seconds}s)
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="pookie-pill-btn px-4 py-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] text-[#594A50] text-[13px] font-semibold cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="button"
              data-anim-start-button="true"
              onClick={() => onStartAnimation(selectedId, speed)}
              style={{
                backgroundColor: selectedTheme.pillBg,
                borderColor: selectedTheme.border,
                color: selectedTheme.pillText,
              }}
              className="pookie-pill-btn px-5 py-1.5 border-[1.5px] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Play {selectedCard.shortTitle}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
