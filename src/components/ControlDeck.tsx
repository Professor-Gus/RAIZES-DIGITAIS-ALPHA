import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  EnvironmentState,
  SPECIES_CATALOG,
  SpeciesId,
  TIME_OF_DAY_OPTIONS,
  TimeOfDay,
} from '../types/nature';

interface ControlDeckProps {
  selectedSpecies: SpeciesId;
  onSelectSpecies: (id: SpeciesId) => void;
  environment: EnvironmentState;
  onChangeEnvironment: (patch: Partial<EnvironmentState>) => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  audioVolume: number;
  onChangeVolume: (vol: number) => void;
}

export const ControlDeck: React.FC<ControlDeckProps> = ({
  selectedSpecies,
  onSelectSpecies,
  environment,
  onChangeEnvironment,
  audioEnabled,
  onToggleAudio,
  audioVolume,
  onChangeVolume,
}) => {
  return (
    <aside className="flex flex-col gap-6 rounded-xl border border-[#DCE2DC] bg-white p-6">
      {/* Species selection */}
      <section aria-labelledby="species-heading">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 id="species-heading" className="text-lg font-semibold text-[#14241B]">
            Espécie para plantar
          </h2>
          <span className="text-xs text-[#4E6155]">Clique no terreno</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {SPECIES_CATALOG.map((sp) => {
            const active = selectedSpecies === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => onSelectSpecies(sp.id)}
                className={`flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6E4A] ${
                  active
                    ? 'border-[#1F6E4A] bg-[#EEF5F0] text-[#14241B]'
                    : 'border-[#DCE2DC] bg-white text-[#2E3F35] hover:border-[#B8C4BA] hover:bg-[#F9FBF9]'
                }`}
                aria-pressed={active}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: sp.accentHex }}
                  aria-hidden="true"
                />
                <span className="truncate text-sm font-medium">{sp.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#E7ECE7]" />

      {/* Time of day segmented control */}
      <section aria-labelledby="time-heading">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 id="time-heading" className="text-lg font-semibold text-[#14241B]">
            Período do dia
          </h2>
          <span className="font-mono text-xs text-[#4E6155] tabular-nums">
            {TIME_OF_DAY_OPTIONS.find((t) => t.id === environment.timeOfDay)?.hourHint}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#EEF2EE] p-1">
          {TIME_OF_DAY_OPTIONS.map((opt) => {
            const active = environment.timeOfDay === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeEnvironment({ timeOfDay: opt.id as TimeOfDay })}
                className={`min-h-[40px] rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6E4A] ${
                  active
                    ? 'bg-white text-[#14241B] shadow-xs'
                    : 'text-[#4E6155] hover:text-[#14241B]'
                }`}
                aria-pressed={active}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#E7ECE7]" />

      {/* Climate sliders */}
      <section aria-labelledby="climate-heading" className="flex flex-col gap-4">
        <h2 id="climate-heading" className="text-lg font-semibold text-[#14241B]">
          Clima e atmosfera
        </h2>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <label htmlFor="slider-wind" className="font-medium text-[#2E3F35]">
              Vento
            </label>
            <span className="font-mono text-xs text-[#14241B] tabular-nums">
              {environment.windSpeed} km/h
            </span>
          </div>
          <input
            id="slider-wind"
            type="range"
            min={0}
            max={40}
            step={1}
            value={environment.windSpeed}
            onChange={(e) => onChangeEnvironment({ windSpeed: Number(e.target.value) })}
            className="nature-slider"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <label htmlFor="slider-rain" className="font-medium text-[#2E3F35]">
              Chuva
            </label>
            <span className="font-mono text-xs text-[#14241B] tabular-nums">
              {environment.rainIntensity}%
            </span>
          </div>
          <input
            id="slider-rain"
            type="range"
            min={0}
            max={100}
            step={1}
            value={environment.rainIntensity}
            onChange={(e) => onChangeEnvironment({ rainIntensity: Number(e.target.value) })}
            className="nature-slider"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <label htmlFor="slider-sun" className="font-medium text-[#2E3F35]">
              Luz solar
            </label>
            <span className="font-mono text-xs text-[#14241B] tabular-nums">
              {environment.sunlight}%
            </span>
          </div>
          <input
            id="slider-sun"
            type="range"
            min={15}
            max={100}
            step={1}
            value={environment.sunlight}
            onChange={(e) => onChangeEnvironment({ sunlight: Number(e.target.value) })}
            className="nature-slider"
          />
        </div>
      </section>

      <hr className="border-[#E7ECE7]" />

      {/* Soundscape control */}
      <section aria-labelledby="sound-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="sound-heading" className="text-lg font-semibold text-[#14241B]">
              Som ambiente
            </h2>
            <p className="text-xs text-[#4E6155]">Vento, chuva e sinos suaves</p>
          </div>
          <button
            type="button"
            onClick={onToggleAudio}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6E4A] ${
              audioEnabled
                ? 'bg-[#1F6E4A] text-white hover:bg-[#18583B]'
                : 'border border-[#DCE2DC] bg-white text-[#14241B] hover:bg-[#F4F6F4]'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{audioEnabled ? 'Som ativo' : 'Ativar som'}</span>
          </button>
        </div>

        {audioEnabled && (
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-[#4E6155]">
              <label htmlFor="slider-volume">Volume</label>
              <span className="font-mono tabular-nums">{Math.round(audioVolume * 100)}%</span>
            </div>
            <input
              id="slider-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioVolume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="nature-slider"
            />
          </div>
        )}
      </section>
    </aside>
  );
};
