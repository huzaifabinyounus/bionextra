import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  FileText,
  HelpCircle,
  FlaskConical,
  Sparkles,
} from 'lucide-react';
import { PRESETS, PresetKey } from '../simulation/pathwayData';
import { PookieCharacter } from './PookieCharacters';

interface TopNavProps {
  isRunning: boolean;
  activePreset: PresetKey | null;
  presetToast: string | null;
  onSelectPreset: (key: PresetKey) => void;
  onToggleSimulation: () => void;
  onResetSimulation: () => void;
  onOpenReport: () => void;
  onToggleTutorial: () => void;
  onGoHome?: () => void;
}

const PRESET_KEYS: PresetKey[] = ['wildtype', 'ethanol', 'terpene', 'lactate'];

const PRESET_PILL_STYLES: Record<PresetKey, { active: string; dot: string }> = {
  wildtype: {
    active: 'bg-[#BFDFF2] border-[#96C7E6] text-[#2E678F]',
    dot: 'bg-[#63A4CE]',
  },
  ethanol: {
    active: 'bg-[#C5E5D1] border-[#98CFB0] text-[#2A724B]',
    dot: 'bg-[#56AE7D]',
  },
  terpene: {
    active: 'bg-[#D8C9F0] border-[#BAA3E0] text-[#624798]',
    dot: 'bg-[#9474CC]',
  },
  lactate: {
    active: 'bg-[#F4CFB8] border-[#E4B090] text-[#8F4D2A]',
    dot: 'bg-[#DA8D61]',
  },
};

export const TopNav: React.FC<TopNavProps> = ({
  isRunning,
  activePreset,
  presetToast,
  onSelectPreset,
  onToggleSimulation,
  onResetSimulation,
  onOpenReport,
  onToggleTutorial,
  onGoHome,
}) => {
  return (
    <header className="border-b-2 border-[#F0DDE1] bg-gradient-to-r from-[#FFF8F0]/95 via-[#FFFCF9]/98 to-[#FFF2F4]/95 md:sticky md:top-0 z-30 shadow-[0_6px_22px_-8px_rgba(208,152,168,0.3)] backdrop-blur-sm">
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3.5">
        {/* Left: Plush Brand Logo (Kawaii DNA Buddy), Serif Title & Soft Status */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
            title="Return to Central Metabolism Explorer"
            className="pookie-btn h-12 w-12 rounded-[16px] bg-gradient-to-br from-[#F4BFCB]/55 via-[#FFFCF9] to-[#BFDFF2]/65 border-2 border-[#F0DDE1] flex items-center justify-center shrink-0 cursor-pointer shadow-[0_4px_12px_rgba(216,166,182,0.28)]"
          >
            <PookieCharacter id="dna" size={34} />
          </button>
          <div className="min-w-0">
            <div className="flex items-baseline gap-x-2.5 gap-y-0.5 flex-wrap">
              <h1 className="text-[20px] sm:text-[23px] font-bold tracking-normal text-[#594A50] leading-tight whitespace-nowrap">
                <span className="pookie-highlight" style={{ ['--hl-color' as string]: 'rgba(244, 191, 203, 0.42)' }}>
                  SynBioFlux Studio
                </span>
              </h1>
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#D8C9F0]/60 text-[#624798] border border-[#C8B5E7]">
                  v3.0
                </span>
                <span
                  id="simStatusLabel"
                  className={`text-[11.5px] font-bold inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border ${
                    isRunning
                      ? 'bg-[#C5E5D1]/65 border-[#A6D6B9] text-[#2A724B]'
                      : 'bg-[#F7E3A5]/65 border-[#E8CE82] text-[#856117]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block w-2 h-2 rounded-full ${
                      isRunning ? 'bg-[#4BA876]' : 'bg-[#D9A73E]'
                    }`}
                  />
                  {isRunning ? 'Live Simulation' : 'Paused'}
                </span>
              </div>
            </div>
            <p className="text-[12.5px] text-[#927D83] mt-0.5 truncate">
              Metabolic Engineering &amp; Kinetic Pathway Simulator
            </p>
          </div>
        </div>

        {/* Center: Cozy Rounded Pastel Strain Preset Pill Tray */}
        <nav
          className="flex flex-wrap sm:flex-nowrap items-center gap-1 bg-[#FFF8F0] border-[1.5px] border-[#F0DDE1] rounded-[20px] sm:rounded-full p-1 shadow-[inset_0_1px_4px_rgba(208,152,168,0.14)] max-w-full"
          aria-label="Metabolic Strain Presets"
        >
          <span className="hidden md:inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#927D83] pl-2.5 pr-1.5 whitespace-nowrap shrink-0">
            <FlaskConical className="w-3.5 h-3.5 text-[#B55C74]" aria-hidden="true" />
            Presets
          </span>
          {PRESET_KEYS.map((key) => {
            const preset = PRESETS[key];
            const isActive = activePreset === key;
            const style = PRESET_PILL_STYLES[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectPreset(key)}
                title={preset.description}
                aria-pressed={isActive}
                className={`pookie-btn preset-btn px-3 py-1 rounded-full text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer border inline-flex items-center gap-1.5 ${
                  isActive
                    ? `${style.active} font-bold shadow-[0_3px_10px_-2px_rgba(208,152,168,0.28)]`
                    : 'border-transparent text-[#927D83] hover:text-[#594A50] hover:bg-[#FFFCF9]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full ${isActive ? style.dot : 'bg-[#E5CDD4]'}`}
                />
                {preset.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Plush Pastel Pill Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="playPauseBtn"
            type="button"
            onClick={onToggleSimulation}
            className={`pookie-pill-btn px-4 py-1.5 font-bold text-[13px] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border-[1.5px] ${
              isRunning
                ? 'bg-[#BFDFF2] hover:bg-[#ACD4EC] text-[#2A5E82] border-[#96C7E6]'
                : 'bg-[#C5E5D1] hover:bg-[#B2DBC2] text-[#246642] border-[#99CEA9]'
            }`}
          >
            {isRunning ? (
              <Pause className="w-3.5 h-3.5" id="playIcon" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5" id="playIcon" aria-hidden="true" />
            )}
            <span id="playText">{isRunning ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            type="button"
            onClick={onResetSimulation}
            title="Reset Simulation Timeline"
            aria-label="Reset Simulation"
            className="pookie-pill-btn px-3.5 py-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] text-[#594A50] text-[13px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onOpenReport}
            className="pookie-pill-btn px-3.5 py-1.5 bg-[#D8C9F0]/80 hover:bg-[#D8C9F0] border-[1.5px] border-[#C4B0E6] text-[#59408A] text-[13px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#624798]" aria-hidden="true" />
            <span>Report</span>
          </button>

          <button
            type="button"
            onClick={onToggleTutorial}
            title="Simulation Guide & Help"
            aria-label="Open Help Guide"
            className="pookie-pill-btn p-2 bg-[#F7E3A5]/80 hover:bg-[#F7E3A5] border-[1.5px] border-[#E8CE82] text-[#856117] shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {presetToast && (
        <div
          role="status"
          aria-live="polite"
          className="bg-gradient-to-r from-[#C5E5D1]/70 via-[#FFF8F0] to-[#F4BFCB]/55 border-t border-[#E6D6DC] px-4 sm:px-6 py-1.5 text-[13px] text-[#2A724B] flex items-center justify-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#B55C74] shrink-0" aria-hidden="true" />
          <span className="font-bold">Preset Loaded:</span>
          <span className="text-[#594A50]">{presetToast}</span>
        </div>
      )}
    </header>
  );
};
