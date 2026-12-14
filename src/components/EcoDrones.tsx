import React, { useState } from "react";
import { playScannerSound } from "../utils/audio";

interface EcoDronesProps {
  visible?: boolean;
  onDroneInspect?: (name: string, status: string) => void;
}

export default function EcoDrones({
  visible = true,
  onDroneInspect,
}: EcoDronesProps) {
  const [activeToast, setActiveToast] = useState<{
    drone: string;
    telemetry: string;
  } | null>(null);

  const [toastTimeout, setToastTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  if (!visible) return null;

  const handleDroneClick = (name: string, telemetry: string) => {
    try {
      playScannerSound();
    } catch (_) {}

    if (onDroneInspect) {
      onDroneInspect(name, telemetry);
    }

    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }

    setActiveToast({ drone: name, telemetry });
    const timer = setTimeout(() => {
      setActiveToast(null);
    }, 4500);
    setToastTimeout(timer);
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-25 overflow-hidden select-none"
      aria-hidden="true"
    >
      <style>{`
        @keyframes pxDroneAlfa {
          0%, 100% { transform: translate(0px, 0px); }
          25% { transform: translate(6px, -8px); }
          50% { transform: translate(-4px, -3px); }
          75% { transform: translate(4px, -11px); }
        }
        @keyframes pxDroneBeta {
          0%, 100% { transform: translate(0px, 0px); }
          33% { transform: translate(-7px, -9px); }
          66% { transform: translate(5px, -4px); }
        }
        @keyframes pxDroneMicro {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes pxRotorBlink {
          0%, 49% { opacity: 1; transform: scaleX(1); }
          50%, 100% { opacity: 0.55; transform: scaleX(0.45); }
        }
        @keyframes pxBeamPulse {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.65; }
        }
        .px-drone-alfa { animation: pxDroneAlfa 6.5s steps(8, end) infinite; }
        .px-drone-beta { animation: pxDroneBeta 7.5s steps(8, end) infinite 1s; }
        .px-drone-micro { animation: pxDroneMicro 4.5s steps(4, end) infinite 0.5s; }
        .px-rotor { animation: pxRotorBlink 0.22s steps(2, end) infinite; }
        .px-beam { animation: pxBeamPulse 2.4s steps(4, end) infinite; }
      `}</style>

      {/* RD-01 • PATRULHA (Top-Left Pixel Quad-Drone matching reference banner) */}
      <button
        type="button"
        onClick={() =>
          handleDroneClick(
            "RD-01 • PATRULHA",
            "Dossel florestal monitorado em tempo real · Qualidade do ar 99% · Umidade 86%"
          )
        }
        className="pointer-events-auto absolute top-16 left-3 sm:left-8 md:left-14 px-drone-alfa cursor-pointer group flex flex-col items-center focus:outline-none"
        title="Inspecionar Drone RD-01 • Patrulha"
      >
        {/* Pixel holographic downward scan cone */}
        <svg
          viewBox="0 0 40 32"
          shapeRendering="crispEdges"
          className="w-20 h-14 -mb-2 order-2 px-beam pixel-art pointer-events-none"
        >
          <rect x="16" y="0" width="8" height="4" fill="#00D9FF" opacity="0.55" />
          <rect x="12" y="4" width="16" height="6" fill="#00D9FF" opacity="0.38" />
          <rect x="8" y="10" width="24" height="8" fill="#39E75F" opacity="0.24" />
          <rect x="4" y="18" width="32" height="6" fill="#39E75F" opacity="0.14" />
          <rect x="10" y="14" width="20" height="2" fill="#A3FF12" opacity="0.7" />
        </svg>

        {/* Pixel Drone Sprite */}
        <svg
          viewBox="0 0 32 18"
          shapeRendering="crispEdges"
          className="w-20 h-11 sm:w-24 sm:h-12 order-1 pixel-art group-hover:scale-110 transition-transform drop-shadow-[0_4px_0_rgba(2,43,29,0.95)]"
        >
          {/* Spinning pixel rotors */}
          <rect x="1" y="2" width="9" height="2" fill="#00D9FF" className="px-rotor" style={{ transformOrigin: "5px 3px" }} />
          <rect x="22" y="2" width="9" height="2" fill="#00D9FF" className="px-rotor" style={{ transformOrigin: "26px 3px" }} />
          <rect x="4" y="4" width="3" height="2" fill="#94A3B8" />
          <rect x="25" y="4" width="3" height="2" fill="#94A3B8" />
          {/* Arms & carbon hull */}
          <rect x="3" y="6" width="26" height="3" fill="#E2E8F0" />
          <rect x="9" y="5" width="14" height="6" fill="#FFFFFF" />
          <rect x="10" y="7" width="12" height="5" fill="#064E32" />
          <rect x="12" y="11" width="8" height="2" fill="#168447" />
          {/* Optical Cyan Sensor Eye */}
          <rect x="14" y="8" width="4" height="3" fill="#00D9FF" />
          <rect x="15" y="9" width="2" height="1" fill="#FFFFFF" />
          {/* LEDs */}
          <rect x="10" y="9" width="2" height="2" fill="#EF4444" className="animate-pixel-blink" />
          <rect x="20" y="9" width="2" height="2" fill="#A3FF12" className="animate-pixel-blink" />
          {/* Ion pixel feet */}
          <rect x="11" y="13" width="2" height="3" fill="#39E75F" />
          <rect x="19" y="13" width="2" height="3" fill="#39E75F" />
        </svg>

        {/* Pixel Telemetry Tag */}
        <div className="order-3 mt-1 bg-[#022B1D]/95 border-2 border-[#39E75F] px-2 py-0.5 text-[9px] font-display font-bold text-[#A3FF12] tracking-wider flex items-center gap-1.5 shadow-[2px_2px_0_#011a11]">
          <span className="w-1.5 h-1.5 bg-[#00D9FF] inline-block animate-pixel-blink" />
          <span>RD-01</span>
          <span className="hidden sm:inline text-[#00D9FF]">·</span>
          <span className="hidden sm:inline text-white">PATRULHA</span>
        </div>
      </button>

      {/* RD-02 • SONDA (Top-Right Pixel Acoustic Probe) */}
      <button
        type="button"
        onClick={() =>
          handleDroneClick(
            "RD-02 • SONDA",
            "Sonda acústica e reconhecimento de voz sintonizados · Rede ambiental 100%"
          )
        }
        className="pointer-events-auto absolute top-20 right-3 sm:right-8 md:right-16 px-drone-beta cursor-pointer group flex flex-col items-center focus:outline-none"
        title="Inspecionar Drone RD-02 • Sonda"
      >
        <svg
          viewBox="0 0 28 18"
          shapeRendering="crispEdges"
          className="w-18 h-11 sm:w-22 sm:h-12 pixel-art group-hover:scale-110 transition-transform drop-shadow-[0_4px_0_rgba(2,43,29,0.95)]"
        >
          {/* Antennas */}
          <rect x="10" y="1" width="2" height="3" fill="#A3FF12" />
          <rect x="16" y="1" width="2" height="3" fill="#A3FF12" />
          <rect x="8" y="3" width="12" height="2" fill="#00D9FF" className="px-rotor" style={{ transformOrigin: "14px 4px" }} />
          {/* Side pixel wings */}
          <rect x="2" y="7" width="6" height="4" fill="#168447" />
          <rect x="20" y="7" width="6" height="4" fill="#168447" />
          <rect x="3" y="8" width="4" height="2" fill="#39E75F" />
          <rect x="21" y="8" width="4" height="2" fill="#39E75F" />
          {/* Core sphere in pixels */}
          <rect x="8" y="5" width="12" height="9" fill="#022B1D" />
          <rect x="9" y="6" width="10" height="7" fill="#00D9FF" />
          <rect x="11" y="7" width="6" height="5" fill="#064E32" />
          <rect x="12" y="8" width="4" height="3" fill="#A3FF12" className="animate-pixel-blink" />
          {/* Lower thrusters */}
          <rect x="11" y="14" width="2" height="2" fill="#39E75F" />
          <rect x="15" y="14" width="2" height="2" fill="#39E75F" />
        </svg>

        <div className="mt-1 bg-[#022B1D]/95 border-2 border-[#00D9FF] px-2 py-0.5 text-[9px] font-display font-bold text-[#00D9FF] tracking-wider flex items-center gap-1.5 shadow-[2px_2px_0_#011a11]">
          <span className="w-1.5 h-1.5 bg-[#A3FF12] inline-block animate-pixel-blink" />
          <span>RD-02</span>
          <span className="hidden sm:inline text-[#39E75F]">·</span>
          <span className="hidden sm:inline text-white">SONDA</span>
        </div>
      </button>

      {/* RD-03 • SENTINELA (Bottom-Left Botanical Pixel Micro-Drone) */}
      <button
        type="button"
        onClick={() =>
          handleDroneClick(
            "RD-03 • SENTINELA",
            "Sentinela botânico ativo · Holograma de folhas e circuitos operante"
          )
        }
        className="pointer-events-auto hidden md:flex flex-col items-center absolute bottom-24 left-5 px-drone-micro cursor-pointer group focus:outline-none"
        title="Inspecionar Drone RD-03 • Sentinela"
      >
        <svg
          viewBox="0 0 22 14"
          shapeRendering="crispEdges"
          className="w-14 h-9 pixel-art group-hover:scale-115 transition-transform drop-shadow-[0_3px_0_rgba(2,43,29,0.95)]"
        >
          <rect x="2" y="3" width="5" height="2" fill="#A3FF12" className="px-rotor" style={{ transformOrigin: "4px 4px" }} />
          <rect x="15" y="3" width="5" height="2" fill="#A3FF12" className="px-rotor" style={{ transformOrigin: "17px 4px" }} />
          <rect x="6" y="5" width="10" height="6" fill="#064E32" />
          <rect x="7" y="6" width="8" height="4" fill="#39E75F" />
          <rect x="9" y="7" width="4" height="2" fill="#00D9FF" className="animate-pixel-blink" />
          <rect x="4" y="9" width="2" height="2" fill="#168447" />
          <rect x="16" y="9" width="2" height="2" fill="#168447" />
        </svg>

        <div className="mt-1 bg-[#022B1D]/95 border-2 border-[#168447] px-2 py-0.5 text-[9px] font-display font-bold text-[#39E75F] tracking-wider flex items-center gap-1 shadow-[2px_2px_0_#011a11]">
          <span className="w-1.5 h-1.5 bg-[#39E75F] inline-block animate-pixel-blink" />
          <span>RD-03 · SENTINELA</span>
        </div>
      </button>

      {/* Pixel Telemetry Modal Toast when inspecting a drone */}
      {activeToast && (
        <div className="pointer-events-auto fixed top-24 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92vw] sm:w-auto animate-fade-in">
          <div className="bg-[#022B1D] border-[3px] border-[#00D9FF] p-3.5 shadow-[0_0_0_3px_#011a11,0_6px_0_0_#011a11] flex items-start gap-3 text-left">
            <div className="w-9 h-9 bg-[#064E32] border-2 border-[#39E75F] flex items-center justify-center shrink-0">
              <span className="w-3 h-3 bg-[#A3FF12] animate-pixel-blink inline-block" />
            </div>
            <div className="space-y-1 pr-2 flex-1">
              <div className="flex items-center gap-2 text-xs font-display font-bold uppercase text-[#A3FF12]">
                <span>{activeToast.drone}</span>
                <span className="text-[#00D9FF]" aria-hidden="true">·</span>
                <span className="text-[#39E75F]">ONLINE</span>
              </div>
              <p className="text-xs font-sans text-emerald-50/95 leading-snug">
                {activeToast.telemetry}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveToast(null)}
              className="text-emerald-200 hover:text-white text-xs font-mono font-bold px-2 py-1 border border-[#168447] bg-[#064E32] shrink-0 cursor-pointer"
            >
              X
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
