import React, { useState } from "react";
import { PixelChipIcon, PixelDroneIcon, PixelLeafIcon, PixelMicIcon } from "./PixelIcons";

export const TAYA_SCENE_SRC = "/assets/aistudio/Taya_e_as_Ra_zes_Digitais_74d0b669.png";

export type TayaVisualState = "idle" | "listening" | "thinking" | "speaking";

interface TayaPortraitProps {
  state?: TayaVisualState;
  size?: "hero" | "panel" | "compact";
  statusLabel?: string;
  subtitle?: string;
}

export default function TayaPortrait({
  state = "idle",
  size = "panel",
  statusLabel,
  subtitle,
}: TayaPortraitProps) {
  const [imgError, setImgError] = useState(false);

  const stateMeta = {
    idle: {
      label: statusLabel || "TAYA · ASSISTENTE VIRTUAL",
      borderColor: "border-[#39E75F]",
      shadowStyle: "0 0 0 3px #022B1D, 0 6px 0 0 #011a11, 0 0 22px rgba(57,231,95,0.3)",
      barClass: "bg-[#022B1D]/95 border-[#39E75F] text-white",
      iconAccent: "text-[#A3FF12]",
    },
    listening: {
      label: statusLabel || "TAYA · OUVINDO VOZ...",
      borderColor: "border-[#00D9FF]",
      shadowStyle: "0 0 0 3px #022B1D, 0 6px 0 0 #011a11, 0 0 28px rgba(0,217,255,0.5)",
      barClass: "bg-[#022B1D]/95 border-[#00D9FF] text-[#00D9FF]",
      iconAccent: "text-[#00D9FF]",
    },
    thinking: {
      label: statusLabel || "TAYA · PROCESSANDO...",
      borderColor: "border-[#A3FF12]",
      shadowStyle: "0 0 0 3px #022B1D, 0 6px 0 0 #011a11, 0 0 26px rgba(163,255,18,0.45)",
      barClass: "bg-[#022B1D]/95 border-[#A3FF12] text-[#A3FF12]",
      iconAccent: "text-[#A3FF12]",
    },
    speaking: {
      label: statusLabel || "TAYA · REPRODUZINDO",
      borderColor: "border-[#39E75F]",
      shadowStyle: "0 0 0 3px #022B1D, 0 6px 0 0 #011a11, 0 0 30px rgba(57,231,95,0.55)",
      barClass: "bg-[#39E75F] border-[#A3FF12] text-[#022B1D]",
      iconAccent: "text-[#022B1D]",
    },
  }[state];

  const containerSizeClass =
    size === "hero"
      ? "w-full max-w-[330px] sm:max-w-[360px]"
      : size === "compact"
      ? "w-28"
      : "w-full max-w-[300px] lg:max-w-full";

  return (
    <div className={`relative ${containerSizeClass} mx-auto select-none`}>
      {/* Stepped Pixel Art Character Frame */}
      <div
        className={`relative bg-[#022B1D] border-[3px] ${stateMeta.borderColor} overflow-hidden transition-all duration-200`}
        style={{ boxShadow: stateMeta.shadowStyle }}
      >
        {/* Pixel Circuit Corner Blocks */}
        <span className="absolute top-0 left-0 w-3 h-3 bg-[#00D9FF] z-20 pointer-events-none" aria-hidden="true" />
        <span className="absolute top-0 right-0 w-3 h-3 bg-[#39E75F] z-20 pointer-events-none" aria-hidden="true" />
        <span className="absolute top-3 left-0 w-1.5 h-3 bg-[#022B1D] z-20 pointer-events-none" aria-hidden="true" />
        <span className="absolute top-0 left-3 w-3 h-1.5 bg-[#022B1D] z-20 pointer-events-none" aria-hidden="true" />

        {/* Taya Official Pixel Art Sprite Window */}
        <div className="relative w-full aspect-[9/10] bg-[#011a11] overflow-hidden">
          {!imgError ? (
            <img
              src={TAYA_SCENE_SRC}
              alt="Taya — Personagem Pixel Art Assistente Virtual do Raízes Digitais"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="absolute top-0 left-0 max-w-none pixel-art transition-transform duration-300"
              style={{
                width: "359%",
                height: "auto",
                transform:
                  state === "listening"
                    ? "translate(-12.4%, -20.0%) scale(1.03)"
                    : state === "speaking"
                    ? "translate(-12.4%, -20.0%) scale(1.02)"
                    : "translate(-12.4%, -20.0%)",
              }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#064E32] text-[#A3FF12] p-4 text-center gap-2">
              <PixelLeafIcon className="w-10 h-10" />
              <span className="font-display font-bold text-sm">TAYA · RAÍZES DIGITAIS</span>
            </div>
          )}

          {/* Retro pixel scanline when listening or thinking */}
          {(state === "listening" || state === "thinking") && (
            <div className="absolute inset-0 scanline-effect z-10 pointer-events-none" aria-hidden="true" />
          )}

          {/* Pixel state indicator tag top-right */}
          {size !== "compact" && (
            <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 bg-[#022B1D]/90 border-2 border-[#00D9FF] px-2 py-0.5 text-[10px] font-display font-bold text-[#00D9FF]">
              <span
                className={`w-2 h-2 inline-block ${
                  state === "listening"
                    ? "bg-[#00D9FF] animate-pixel-blink"
                    : state === "thinking"
                    ? "bg-[#A3FF12] animate-pixel-blink"
                    : "bg-[#39E75F]"
                }`}
                aria-hidden="true"
              />
              <span>
                {state === "listening"
                  ? "ESCUTA"
                  : state === "thinking"
                  ? "ANÁLISE"
                  : state === "speaking"
                  ? "VÍDEO"
                  : "ONLINE"}
              </span>
            </div>
          )}
        </div>

        {/* Stepped Pixel Bottom Plaque: Chip Icon + TAYA Status */}
        {size !== "compact" && (
          <div className={`border-t-[3px] px-3 py-2 flex flex-col gap-1.5 transition-colors ${stateMeta.barClass}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`shrink-0 ${stateMeta.iconAccent}`}>
                  {state === "listening" ? (
                    <PixelMicIcon className="w-4 h-4 animate-pixel-blink" />
                  ) : state === "speaking" ? (
                    <PixelDroneIcon className="w-4 h-4" />
                  ) : (
                    <PixelChipIcon className="w-4 h-4" />
                  )}
                </span>
                <span className="font-display font-bold text-xs tracking-wider uppercase truncate">
                  {stateMeta.label}
                </span>
              </div>

              {state === "listening" && (
                <span className="flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
                  <span className="w-1 bg-[#00D9FF] v-wave-1" />
                  <span className="w-1 bg-[#A3FF12] v-wave-2" />
                  <span className="w-1 bg-[#00D9FF] v-wave-3" />
                </span>
              )}
            </div>

            {subtitle && (
              <p className="text-[11px] font-sans text-emerald-100/95 bg-[#011a11]/85 border border-[#168447] px-2.5 py-1.5 leading-snug line-clamp-2">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
