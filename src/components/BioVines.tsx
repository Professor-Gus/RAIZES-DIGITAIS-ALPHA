import React from "react";

interface BioVinesProps {
  visible?: boolean;
  density?: "low" | "medium" | "high";
  opacity?: number;
}

export default function BioVines({
  visible = true,
  density = "medium",
  opacity = 36,
}: BioVinesProps) {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none transition-opacity duration-500"
      style={{ opacity: opacity / 100 }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes pxVineSway {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(4px); }
        }
        @keyframes pxSporeGlow {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 1; }
        }
        .px-vine-sway { animation: pxVineSway 4.2s steps(4, end) infinite; }
        .px-spore { animation: pxSporeGlow 2.4s steps(3, end) infinite; }
      `}</style>

      {/* TOP-LEFT PIXEL CANOPY & CIRCUIT LEAF CLUSTER */}
      <div className="absolute top-0 left-0 w-56 sm:w-72 md:w-88 h-56 sm:h-72 md:h-88 px-vine-sway">
        <svg viewBox="0 0 80 80" shapeRendering="crispEdges" className="w-full h-full pixel-art">
          {/* Stepped pixel vine stems */}
          <rect x="0" y="0" width="24" height="4" fill="#064E32" />
          <rect x="4" y="4" width="12" height="4" fill="#168447" />
          <rect x="12" y="8" width="8" height="4" fill="#168447" />
          <rect x="16" y="12" width="4" height="10" fill="#064E32" />
          <rect x="20" y="20" width="4" height="14" fill="#168447" />
          <rect x="22" y="34" width="4" height="10" fill="#39E75F" opacity="0.65" />

          {/* Pixel Rainforest Leaf Clusters */}
          <rect x="2" y="2" width="14" height="6" fill="#39E75F" />
          <rect x="6" y="4" width="8" height="3" fill="#A3FF12" />
          <rect x="16" y="4" width="12" height="5" fill="#168447" />
          <rect x="24" y="6" width="10" height="4" fill="#39E75F" />
          <rect x="2" y="14" width="10" height="5" fill="#168447" />
          <rect x="4" y="16" width="6" height="2" fill="#A3FF12" />
          <rect x="10" y="24" width="10" height="4" fill="#39E75F" />

          {/* Hanging pixel tendril */}
          <rect x="8" y="20" width="2" height="14" fill="#168447" />
          <rect x="6" y="34" width="6" height="4" fill="#39E75F" />
          <rect x="8" y="38" width="2" height="8" fill="#064E32" />

          {/* Electronic Circuit Traces & Glowing Spores */}
          <rect x="30" y="16" width="10" height="2" fill="#00D9FF" className="px-spore" />
          <rect x="40" y="14" width="4" height="4" fill="#A3FF12" className="px-spore" />
          <rect x="22" y="44" width="4" height="4" fill="#00D9FF" className="px-spore" />
          <rect x="8" y="46" width="2" height="2" fill="#A3FF12" className="px-spore" />
        </svg>
      </div>

      {/* TOP-RIGHT PIXEL CANOPY & SENSOR STATION */}
      <div className="absolute top-0 right-0 w-56 sm:w-72 md:w-88 h-56 sm:h-72 md:h-88 px-vine-sway" style={{ animationDelay: "1.2s" }}>
        <svg viewBox="0 0 80 80" shapeRendering="crispEdges" className="w-full h-full pixel-art scale-x-[-1]">
          <rect x="0" y="0" width="24" height="4" fill="#064E32" />
          <rect x="4" y="4" width="12" height="4" fill="#168447" />
          <rect x="12" y="8" width="8" height="4" fill="#168447" />
          <rect x="16" y="12" width="4" height="10" fill="#064E32" />
          <rect x="20" y="20" width="4" height="14" fill="#168447" />
          <rect x="2" y="2" width="14" height="6" fill="#39E75F" />
          <rect x="6" y="4" width="8" height="3" fill="#A3FF12" />
          <rect x="16" y="4" width="12" height="5" fill="#168447" />
          <rect x="24" y="6" width="10" height="4" fill="#39E75F" />
          <rect x="8" y="20" width="2" height="16" fill="#168447" />
          <rect x="6" y="36" width="6" height="4" fill="#A3FF12" />
          {/* Circuit node */}
          <rect x="28" y="14" width="8" height="2" fill="#00D9FF" className="px-spore" />
          <rect x="36" y="12" width="4" height="4" fill="#00D9FF" className="px-spore" />
          <rect x="22" y="36" width="4" height="4" fill="#A3FF12" className="px-spore" />
        </svg>
      </div>

      {/* LATERAL ENVIRONMENTAL PIXEL SENSORS & ANTENNAS */}
      {density !== "low" && (
        <>
          <div className="hidden lg:block absolute top-[42%] left-2 w-12 h-36 opacity-80">
            <svg viewBox="0 0 16 48" shapeRendering="crispEdges" className="w-full h-full pixel-art">
              <rect x="2" y="0" width="2" height="44" fill="#168447" />
              <rect x="4" y="10" width="6" height="4" fill="#39E75F" />
              <rect x="4" y="26" width="8" height="4" fill="#064E32" />
              <rect x="10" y="26" width="2" height="4" fill="#00D9FF" className="px-spore" />
              <rect x="4" y="38" width="4" height="6" fill="#A3FF12" />
            </svg>
          </div>

          <div className="hidden lg:block absolute top-[42%] right-2 w-12 h-36 opacity-80">
            <svg viewBox="0 0 16 48" shapeRendering="crispEdges" className="w-full h-full pixel-art scale-x-[-1]">
              <rect x="2" y="0" width="2" height="44" fill="#168447" />
              <rect x="4" y="12" width="6" height="4" fill="#39E75F" />
              <rect x="4" y="28" width="8" height="4" fill="#064E32" />
              <rect x="10" y="28" width="2" height="4" fill="#00D9FF" className="px-spore" />
              <rect x="4" y="40" width="4" height="4" fill="#A3FF12" />
            </svg>
          </div>
        </>
      )}

      {/* BOTTOM PIXEL FOLIAGE SILHOUETTE STRIP */}
      <div className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none flex justify-between overflow-hidden opacity-65">
        <svg viewBox="0 0 120 20" shapeRendering="crispEdges" className="w-64 h-full pixel-art">
          <rect x="0" y="14" width="120" height="6" fill="#064E32" />
          <rect x="4" y="8" width="18" height="6" fill="#168447" />
          <rect x="10" y="6" width="10" height="4" fill="#39E75F" />
          <rect x="34" y="10" width="14" height="6" fill="#39E75F" />
          <rect x="38" y="8" width="6" height="2" fill="#A3FF12" />
          <rect x="66" y="11" width="16" height="5" fill="#168447" />
          <rect x="92" y="12" width="4" height="4" fill="#00D9FF" className="px-spore" />
        </svg>
        <svg viewBox="0 0 120 20" shapeRendering="crispEdges" className="w-64 h-full pixel-art scale-x-[-1]">
          <rect x="0" y="14" width="120" height="6" fill="#064E32" />
          <rect x="4" y="8" width="18" height="6" fill="#168447" />
          <rect x="10" y="6" width="10" height="4" fill="#39E75F" />
          <rect x="34" y="10" width="14" height="6" fill="#39E75F" />
          <rect x="66" y="11" width="16" height="5" fill="#168447" />
          <rect x="92" y="12" width="4" height="4" fill="#A3FF12" className="px-spore" />
        </svg>
      </div>
    </div>
  );
}
