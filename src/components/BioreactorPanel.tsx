import React from 'react';
import { Info, Sliders, Sparkles } from 'lucide-react';
import { EnvState } from '../simulation/kinetics';
import { PookieCharacter } from './PookieCharacters';

interface BioreactorPanelProps {
  envState: EnvState;
  onUpdateEnv: (glucoseIn: number, oxygen: number) => void;
}

export const BioreactorPanel: React.FC<BioreactorPanelProps> = ({
  envState,
  onUpdateEnv,
}) => {
  const isAerobic = envState.mode === 'Aerobic';

  return (
    <section
      aria-labelledby="bioreactor-heading"
      style={{ ['--washi-a' as string]: '#BFDFF2' }}
      className="pookie-washi bg-gradient-to-b from-[#F3F9FD] via-[#FFFCF9] to-[#FFF8F0] border-[1.5px] border-[#C9E2F2] rounded-[22px] p-4 sm:p-5 shadow-[0_10px_26px_-8px_rgba(145,198,232,0.34)]"
    >
      <div className="flex items-center justify-between border-b border-[#DEEEF8] pb-3 mb-4 gap-2">
        <div className="min-w-0">
          <h2
            id="bioreactor-heading"
            className="text-[16.5px] font-bold text-[#594A50] inline-flex items-center gap-2"
          >
            <span className="w-7 h-7 rounded-full bg-[#BFDFF2]/70 border border-[#96C7E6] flex items-center justify-center shrink-0">
              <Sliders className="w-3.5 h-3.5 text-[#2E678F]" aria-hidden="true" />
            </span>
            <span>Bioreactor</span>
          </h2>
          <p className="text-[11px] text-[#927D83] pl-9 -mt-0.5">Batch Phase Conditions</p>
        </div>
        <div className="bg-[#FFFCF9] border border-[#DEEEF8] rounded-[14px] p-1 shrink-0 shadow-[0_2px_8px_rgba(145,198,232,0.2)]">
          <PookieCharacter id="scientist_tube" size={28} className="pookie-bob" />
        </div>
      </div>

      <div className="space-y-4">
        {/* Glucose Influx Candy Slider */}
        <div className="bg-[#FFFCF9] border border-[#E4F0F8] rounded-[16px] p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="glucoseSlider"
              className="text-[13.5px] font-bold text-[#594A50] flex items-center gap-1"
            >
              <span>
                Glucose Influx (S<sub className="text-[10.5px]">in</sub>)
              </span>
              <span className="relative group inline-flex items-center">
                <Info
                  className="w-3.5 h-3.5 text-[#927D83] hover:text-[#2E678F] cursor-help"
                  aria-label="Rate of primary carbon substrate feeding into the cytoplasm (mmol/gDCW/h)."
                />
                <span className="hidden group-hover:block pointer-events-none absolute left-0 bottom-full mb-2 w-56 p-2.5 rounded-[14px] bg-[#FFFCF9] border-[1.5px] border-[#F0DDE1] text-xs text-[#594A50] shadow-[0_8px_20px_rgba(208,152,168,0.26)] z-40 leading-relaxed">
                  Rate of primary carbon substrate feeding into the cytoplasm (mmol/gDCW/h).
                </span>
              </span>
            </label>
            <span
              id="glucoseVal"
              className="text-[12.5px] font-mono font-bold text-[#2E678F] bg-[#BFDFF2]/55 border border-[#B0D5EC] px-2.5 py-0.5 rounded-full whitespace-nowrap"
            >
              {envState.glucoseIn.toFixed(1)}{' '}
              <span className="text-[10.5px] font-normal">mmol/h</span>
            </span>
          </div>
          <input
            type="range"
            id="glucoseSlider"
            min={0}
            max={25}
            step={0.5}
            value={envState.glucoseIn}
            onChange={(e) =>
              onUpdateEnv(parseFloat(e.target.value), envState.oxygen)
            }
            className="w-full scientific-slider slider-blue"
          />
          <div className="flex justify-between text-[11px] text-[#927D83] font-mono mt-1.5">
            <span>0.0</span>
            <span>12.5</span>
            <span>25.0</span>
          </div>
        </div>

        {/* Oxygen Supply Candy Slider */}
        <div className="bg-[#FFFCF9] border border-[#F3E2D5] rounded-[16px] p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="oxygenSlider"
              className="text-[13.5px] font-bold text-[#594A50] flex items-center gap-1"
            >
              <span>
                Oxygen Supply (O<sub className="text-[10.5px]">2</sub>)
              </span>
              <span className="relative group inline-flex items-center">
                <Info
                  className="w-3.5 h-3.5 text-[#927D83] hover:text-[#99532F] cursor-help"
                  aria-label="Controls respiration state. Levels at or below 3.0 mmol/h trigger anaerobic fermentation."
                />
                <span className="hidden group-hover:block pointer-events-none absolute left-0 bottom-full mb-2 w-56 p-2.5 rounded-[14px] bg-[#FFFCF9] border-[1.5px] border-[#F0DDE1] text-xs text-[#594A50] shadow-[0_8px_20px_rgba(208,152,168,0.26)] z-40 leading-relaxed">
                  Controls respiration state. Levels at or below 3.0 mmol/h trigger anaerobic overflow fermentation.
                </span>
              </span>
            </label>
            <span
              id="oxygenVal"
              className="text-[12.5px] font-mono font-bold text-[#8F4D2A] bg-[#F4CFB8]/55 border border-[#EBC0A4] px-2.5 py-0.5 rounded-full whitespace-nowrap"
            >
              {envState.oxygen.toFixed(1)}{' '}
              <span className="text-[10.5px] font-normal">mmol/h</span>
            </span>
          </div>
          <input
            type="range"
            id="oxygenSlider"
            min={0}
            max={15}
            step={0.5}
            value={envState.oxygen}
            onChange={(e) =>
              onUpdateEnv(envState.glucoseIn, parseFloat(e.target.value))
            }
            className="w-full scientific-slider slider-peach"
          />
          <div className="flex justify-between gap-1 text-[11px] text-[#927D83] font-mono mt-1.5">
            <span>0.0 (Anaer.)</span>
            <span>3.0 Thresh.</span>
            <span>15.0</span>
          </div>
        </div>

        {/* Metabolic State Pill Status Card */}
        <div
          id="respirationModeBadge"
          className={`px-3.5 py-2.5 rounded-full border-[1.5px] flex items-center justify-between gap-3 transition-colors shadow-[0_3px_10px_-3px_rgba(208,152,168,0.2)] ${
            isAerobic
              ? 'bg-[#C5E5D1]/70 border-[#9AD0B0]'
              : 'bg-[#F7E3A5]/75 border-[#E8CE82]'
          }`}
        >
          <span className="text-[12.5px] font-bold text-[#594A50] inline-flex items-center gap-1.5">
            <Sparkles
              className={`w-3.5 h-3.5 ${isAerobic ? 'text-[#2A724B]' : 'text-[#856117]'}`}
              aria-hidden="true"
            />
            Metabolic State
          </span>
          <span
            id="modeText"
            className={`text-[12.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFCF9] border whitespace-nowrap ${
              isAerobic
                ? 'text-[#2A724B] border-[#A7D8BA]'
                : 'text-[#856117] border-[#ECD58E]'
            }`}
          >
            {envState.mode}
          </span>
        </div>
      </div>
    </section>
  );
};
