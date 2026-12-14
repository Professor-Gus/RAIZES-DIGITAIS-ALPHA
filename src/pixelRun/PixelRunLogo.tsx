import React from "react";
import { PixelDroneIcon, PixelLeafIcon } from "../components/PixelIcons";

interface PixelRunLogoProps {
  compact?: boolean;
}

export default function PixelRunLogo({ compact = false }: PixelRunLogoProps) {
  return (
    <div className="inline-flex flex-col items-center select-none">
      {/* Raízes Digitais Top Kicker */}
      <div className="inline-flex items-center gap-2 bg-[#022B1D] border-2 border-[#00D9FF] px-3 py-1 mb-2 shadow-[2px_2px_0_#011a11]">
        <PixelLeafIcon className="w-3.5 h-3.5 shrink-0" />
        <span className="font-display font-bold text-[10px] sm:text-xs tracking-[0.16em] text-[#00D9FF] uppercase whitespace-nowrap">
          RAÍZES DIGITAIS · MINI GAME
        </span>
        <PixelDroneIcon className="w-3.5 h-3.5 shrink-0" />
      </div>

      {/* Stepped Arcade Title Plaque */}
      <div
        className={`relative bg-[#064E32] border-[3px] border-[#39E75F] shadow-[0_0_0_3px_#022B1D,0_6px_0_0_#011a11,0_0_24px_rgba(57,231,95,0.3)] ${
          compact ? "px-4 py-2" : "px-6 sm:px-10 py-3 sm:py-4"
        }`}
      >
        <span className="absolute top-0 left-0 w-2.5 h-2.5 bg-[#00D9FF]" aria-hidden="true" />
        <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[#A3FF12]" aria-hidden="true" />
        <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-[#A3FF12]" aria-hidden="true" />
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#00D9FF]" aria-hidden="true" />

        <div className="flex items-center justify-center gap-2 sm:gap-3">
          {/* Pixel Speed Bars Left */}
          <span className="hidden xs:flex flex-col gap-1 items-end" aria-hidden="true">
            <span className="w-5 h-1 bg-[#00D9FF]" />
            <span className="w-3 h-1 bg-[#A3FF12]" />
            <span className="w-6 h-1 bg-[#39E75F]" />
          </span>

          <h1
            className={`font-display font-bold uppercase tracking-wider leading-none whitespace-nowrap ${
              compact ? "text-xl sm:text-2xl" : "text-3xl sm:text-5xl"
            }`}
            style={{
              textShadow: "3px 3px 0px #022B1D, 0 0 16px rgba(163,255,18,0.45)",
            }}
          >
            <span className="text-white">PIXEL</span>{" "}
            <span className="text-[#A3FF12]">RUN</span>
          </h1>

          {/* Pixel Speed Bars Right */}
          <span className="hidden xs:flex flex-col gap-1 items-start" aria-hidden="true">
            <span className="w-5 h-1 bg-[#00D9FF]" />
            <span className="w-3 h-1 bg-[#A3FF12]" />
            <span className="w-6 h-1 bg-[#39E75F]" />
          </span>
        </div>
      </div>
    </div>
  );
}
