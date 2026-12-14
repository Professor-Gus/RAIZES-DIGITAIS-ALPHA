import React, { useEffect, useState } from "react";
import { PixelChipIcon, PixelLeafIcon } from "../components/PixelIcons";
import { PixelRunCharacter, PixelRunRunnerAction } from "./types";

interface PixelRunCharacterSpriteProps {
  character: PixelRunCharacter;
  action?: PixelRunRunnerAction;
  size?: "card" | "arena";
}

/**
 * Renders the official character sprite (WIT or MAKER) with crisp pixel-art rendering.
 * When the official PNG asset has not yet been provided, displays an intentional stepped
 * Pixel Art official-slot frame without inventing unauthorized character art.
 */
export default function PixelRunCharacterSprite({
  character,
  action = "idle",
  size = "card",
}: PixelRunCharacterSpriteProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [character.officialAssetPath]);

  const isWit = character.id === "wit";
  const borderClass = isWit ? "border-[#A3FF12]" : "border-[#00D9FF]";
  const accentTextClass = isWit ? "text-[#A3FF12]" : "text-[#00D9FF]";
  const accentBgClass = isWit ? "bg-[#A3FF12]" : "bg-[#00D9FF]";

  const frameSizeClass =
    size === "arena"
      ? "w-20 h-24 sm:w-24 sm:h-28 pb-1.5"
      : "w-44 h-48 sm:w-52 sm:h-56 pt-1 pb-3";

  const actionClass =
    action === "idle"
      ? "animate-pixel-idle"
      : action === "run"
      ? "animate-pixel-run"
      : action === "jump"
      ? "animate-pixel-jump"
      : "";

  const shadowWidthOuter =
    size === "arena" ? "w-12 sm:w-14 h-1.5" : "w-24 sm:w-28 h-2";
  const shadowWidthInner =
    size === "arena" ? "w-8 sm:w-10 h-1" : "w-16 sm:w-20 h-1.5";
  const shadowAccentClass = isWit ? "bg-[#A3FF12]/30" : "bg-[#00D9FF]/30";

  return (
    <div
      className={`relative ${frameSizeClass} flex items-center justify-center select-none bg-transparent`}
      data-character-id={character.id}
      data-runner-action={action}
    >
      {!imgError ? (
        <>
          {/* Light Pixelated Shadow Base Underneath Character Feet */}
          <div
            className={`pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 z-0 flex flex-col items-center transition-transform duration-150 ${
              action === "jump"
                ? "scale-75 opacity-40"
                : action === "idle"
                ? "animate-pixel-shadow-idle"
                : "opacity-85"
            }`}
            aria-hidden="true"
          >
            <span className={`block ${shadowWidthOuter} bg-[#011a11]/85`} />
            <span className={`block ${shadowWidthInner} ${shadowAccentClass}`} />
          </div>

          <div className={`relative z-10 w-full h-full flex items-center justify-center ${actionClass}`}>
            <img
              src={character.officialAssetPath}
              alt={`Personagem oficial ${character.name} — Pixel Run Raízes Digitais`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="pixel-art w-full h-full object-contain bg-transparent border-0 shadow-none"
            />
          </div>
        </>
      ) : (
        <div
          className={`w-full h-full bg-[#022B1D]/90 border-[3px] ${borderClass} flex flex-col items-center justify-center p-2.5 text-center relative shadow-[0_0_0_2px_#011a11,4px_4px_0_#011a11]`}
        >
          {/* Stepped Pixel Corner Markers */}
          <span className={`absolute top-0 left-0 w-2 h-2 ${accentBgClass}`} aria-hidden="true" />
          <span className={`absolute bottom-0 right-0 w-2 h-2 ${accentBgClass}`} aria-hidden="true" />

          {/* Neutral Pixel Emblem Crest (does not invent character art) */}
          <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-[#064E32] border-2 ${borderClass} flex items-center justify-center mb-2`}>
            {isWit ? (
              <PixelChipIcon className="w-6 h-6 text-[#A3FF12]" />
            ) : (
              <PixelLeafIcon className="w-6 h-6 text-[#00D9FF]" />
            )}
          </div>

          <span className={`font-display font-bold text-sm sm:text-base tracking-widest uppercase ${accentTextClass}`}>
            {character.name}
          </span>

          {size === "card" && (
            <span className="text-[10px] font-mono text-emerald-100/75 mt-1 leading-tight">
              Slot arte oficial
            </span>
          )}
        </div>
      )}
    </div>
  );
}
