import React, { useState } from 'react';
import { Leaf } from 'lucide-react';
import { PlantInstance, SPECIES_CATALOG, SpeciesId } from '../types/nature';

interface HerbariumSectionProps {
  plants: PlantInstance[];
  selectedSpecies: SpeciesId;
  onSelectForPlanting: (id: SpeciesId) => void;
}

export const HerbariumSection: React.FC<HerbariumSectionProps> = ({
  plants,
  selectedSpecies,
  onSelectForPlanting,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="herbario" className="border-t border-[#DCE2DC] py-16">
      <div className="mb-10 max-w-2xl">
        <h2 className="text-2xl font-semibold text-[#14241B] sm:text-3xl [text-wrap:balance]">
          Herbário de espécies nativas
        </h2>
        <p className="mt-2 text-base leading-relaxed text-[#4E6155]">
          Cada espécie reage ao vento e cresce no ritmo natural do seu santuário. Selecione uma
          prancha abaixo para plantar no cenário principal.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {SPECIES_CATALOG.map((sp) => {
          const count = plants.filter((p) => p.species === sp.id).length;
          const isSelected = selectedSpecies === sp.id;
          const imgFailed = failedImages[sp.id];

          return (
            <article
              key={sp.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#DCE2DC] bg-white"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E7ECE7] bg-[#F7F7F3]">
                {!imgFailed ? (
                  <img
                    src={sp.imagePath}
                    alt={`Ilustração botânica de ${sp.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [sp.id]: true }))}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#EEF3EE] p-4 text-[#4E6155]">
                    <Leaf className="h-7 w-7 text-[#1F6E4A]" />
                    <span className="text-sm font-medium text-[#14241B]">{sp.name}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-1.5 text-xs text-[#4E6155]">
                  <span>{sp.biome}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {count} {count === 1 ? 'exemplar' : 'exemplares'}
                  </span>
                </div>

                <h3 className="mt-2 text-xl font-semibold text-[#14241B]">{sp.name}</h3>
                <p className="text-xs italic text-[#4E6155]">{sp.scientificName}</p>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#2E3F35]">
                  {sp.description}
                </p>

                <div className="mt-5 pt-4 border-t border-[#ECEFEC]">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectForPlanting(sp.id);
                      document.getElementById('santuario')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`w-full min-h-[40px] rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6E4A] ${
                      isSelected
                        ? 'bg-[#1F6E4A] text-white'
                        : 'border border-[#DCE2DC] bg-white text-[#14241B] hover:bg-[#F4F6F4]'
                    }`}
                  >
                    {isSelected ? 'Selecionada para plantar' : 'Selecionar espécie'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
