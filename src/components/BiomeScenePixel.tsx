import React from "react";
import { BiomeId } from "./BiomeConfig";

interface BiomeScenePixelProps {
  biomeId: BiomeId;
}

export default function BiomeScenePixel({ biomeId }: BiomeScenePixelProps) {
  return (
    <div className="relative w-full h-36 sm:h-44 bg-[#022B1D] border-2 border-[#39E75F]/75 overflow-hidden select-none shadow-[inset_0_0_24px_rgba(2,43,29,0.9)]">
      <style>{`
        @keyframes pixelFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes pixelWaterShift {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(6px); }
        }
        @keyframes pixelSnowFall {
          0% { transform: translateY(-6px); opacity: 0.3; }
          50% { transform: translateY(8px); opacity: 1; }
          100% { transform: translateY(20px); opacity: 0.2; }
        }
        .px-float { animation: pixelFloat 2.8s steps(3, end) infinite; }
        .px-water { animation: pixelWaterShift 2.2s steps(3, end) infinite; }
        .px-snow { animation: pixelSnowFall 3s steps(6, end) infinite; }
      `}</style>

      {/* Pixel Grid Horizon SVG Scene */}
      <svg
        viewBox="0 0 240 88"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        className="w-full h-full pixel-art block"
        aria-hidden="true"
      >
        {/* === AMAZÔNIA === */}
        {biomeId === "amazonia" && (
          <>
            <rect width="240" height="88" fill="#032619" />
            {/* Twilight cyan canopy glow */}
            <rect x="0" y="0" width="240" height="22" fill="#064E32" />
            <rect x="30" y="4" width="180" height="10" fill="#0a5f3e" />
            {/* Distant jungle silhouettes */}
            <rect x="0" y="22" width="44" height="36" fill="#043924" />
            <rect x="44" y="28" width="38" height="30" fill="#064E32" />
            <rect x="118" y="24" width="56" height="34" fill="#043924" />
            <rect x="180" y="20" width="60" height="38" fill="#064E32" />

            {/* Lush pixel rainforest canopy & waterfall right */}
            <rect x="200" y="14" width="16" height="44" fill="#00D9FF" />
            <rect x="204" y="18" width="4" height="40" fill="#E0F2FE" />
            <rect x="210" y="24" width="4" height="34" fill="#7DD3FC" />

            {/* River winding across lower half */}
            <rect x="0" y="58" width="240" height="30" fill="#053E2B" />
            <rect x="52" y="60" width="188" height="18" fill="#0284C7" />
            <g className="px-water">
              <rect x="66" y="65" width="22" height="2" fill="#00D9FF" />
              <rect x="116" y="70" width="28" height="2" fill="#BAE6FD" />
              <rect x="170" y="64" width="18" height="2" fill="#00D9FF" />
            </g>

            {/* Giant Ceiba / Samaúma Pixel Tree (left-center) */}
            <rect x="24" y="32" width="10" height="36" fill="#92400E" />
            <rect x="22" y="60" width="14" height="8" fill="#B45309" />
            <rect x="8" y="14" width="44" height="14" fill="#168447" />
            <rect x="14" y="8" width="32" height="10" fill="#39E75F" />
            <rect x="18" y="10" width="12" height="4" fill="#A3FF12" />

            {/* Pixel Scarlet Macaw (Arara) on branch */}
            <rect x="148" y="34" width="16" height="3" fill="#78350F" />
            <rect x="150" y="24" width="6" height="10" fill="#EF4444" />
            <rect x="154" y="26" width="4" height="5" fill="#00D9FF" />
            <rect x="148" y="24" width="2" height="3" fill="#FDE047" />
            <rect x="152" y="34" width="3" height="8" fill="#EF4444" />

            {/* Pixel Jaguar on left bank */}
            <rect x="8" y="64" width="14" height="8" fill="#F59E0B" />
            <rect x="20" y="62" width="6" height="6" fill="#F59E0B" />
            <rect x="10" y="66" width="2" height="2" fill="#022B1D" />
            <rect x="15" y="68" width="2" height="2" fill="#022B1D" />
            <rect x="4" y="66" width="4" height="2" fill="#D97706" />

            {/* Hovering Cyan Eco-Drone & Tree Sensor */}
            <g className="px-float">
              <rect x="92" y="16" width="14" height="4" fill="#E2E8F0" />
              <rect x="88" y="14" width="6" height="2" fill="#00D9FF" />
              <rect x="104" y="14" width="6" height="2" fill="#00D9FF" />
              <rect x="97" y="20" width="4" height="3" fill="#00D9FF" />
              <rect x="98" y="23" width="2" height="12" fill="#39E75F" opacity="0.55" />
            </g>
          </>
        )}

        {/* === TAIGA === */}
        {biomeId === "taiga" && (
          <>
            <rect width="240" height="88" fill="#021f24" />
            {/* Boreal aurora sky streaks */}
            <rect x="18" y="6" width="90" height="4" fill="#39E75F" opacity="0.45" />
            <rect x="48" y="10" width="110" height="4" fill="#00D9FF" opacity="0.55" />
            <rect x="120" y="4" width="80" height="3" fill="#A3FF12" opacity="0.35" />

            {/* Snowy mountains */}
            <rect x="10" y="34" width="52" height="28" fill="#0F3A47" />
            <rect x="26" y="24" width="20" height="12" fill="#E0F2FE" />
            <rect x="130" y="30" width="66" height="32" fill="#0F3A47" />
            <rect x="152" y="20" width="22" height="12" fill="#BAE6FD" />

            {/* Snow-covered ground & frozen river */}
            <rect x="0" y="62" width="240" height="26" fill="#0E4A53" />
            <rect x="0" y="62" width="240" height="6" fill="#E0F2FE" />
            <rect x="64" y="70" width="108" height="10" fill="#00D9FF" />
            <g className="px-water">
              <rect x="82" y="74" width="24" height="2" fill="#E0F2FE" />
              <rect x="126" y="73" width="20" height="2" fill="#BAE6FD" />
            </g>

            {/* Pixel Boreal Pine Trees with Snow Caps */}
            {[20, 48, 86, 174, 206].map((x, idx) => (
              <g key={x}>
                <rect x={x + 6} y="54" width="4" height="10" fill="#78350F" />
                <rect x={x} y="44" width="16" height="10" fill="#064E32" />
                <rect x={x + 2} y="36" width="12" height="8" fill="#168447" />
                <rect x={x + 4} y="28" width="8" height="8" fill="#39E75F" />
                <rect x={x + 6} y="24" width="4" height="4" fill="#E0F2FE" />
                {idx % 2 === 0 && <rect x={x + 3} y="36" width="6" height="2" fill="#E0F2FE" />}
              </g>
            ))}

            {/* Pixel Wolf / Boreal Deer Silhouette */}
            <rect x="124" y="54" width="14" height="6" fill="#94A3B8" />
            <rect x="136" y="50" width="5" height="6" fill="#CBD5E1" />
            <rect x="125" y="60" width="2" height="4" fill="#64748B" />
            <rect x="135" y="60" width="2" height="4" fill="#64748B" />
            <rect x="138" y="48" width="2" height="2" fill="#00D9FF" />

            {/* Falling Pixel Snowflakes */}
            <g className="px-snow">
              <rect x="34" y="14" width="2" height="2" fill="#FFFFFF" />
              <rect x="74" y="22" width="2" height="2" fill="#BAE6FD" />
              <rect x="114" y="10" width="2" height="2" fill="#FFFFFF" />
              <rect x="156" y="18" width="2" height="2" fill="#BAE6FD" />
              <rect x="196" y="12" width="2" height="2" fill="#FFFFFF" />
            </g>
          </>
        )}

        {/* === CAATINGA === */}
        {biomeId === "caatinga" && (
          <>
            <rect width="240" height="88" fill="#1b260b" />
            {/* Warm semi-arid amber-emerald sky */}
            <rect x="0" y="0" width="240" height="32" fill="#2c3a10" />
            {/* Pixel Sun */}
            <rect x="184" y="10" width="18" height="18" fill="#F59E0B" />
            <rect x="188" y="14" width="10" height="10" fill="#FDE047" />

            {/* Mesas / Chapada silhouettes */}
            <rect x="12" y="38" width="58" height="22" fill="#3b4d16" />
            <rect x="128" y="42" width="68" height="18" fill="#29380f" />

            {/* Cracked Dry Earth */}
            <rect x="0" y="60" width="240" height="28" fill="#92400E" />
            <rect x="0" y="60" width="240" height="4" fill="#D97706" />
            <rect x="24" y="68" width="14" height="2" fill="#78350F" />
            <rect x="76" y="74" width="20" height="2" fill="#78350F" />
            <rect x="150" y="69" width="18" height="2" fill="#78350F" />

            {/* Tall Mandacaru Pixel Cacti */}
            <g>
              <rect x="44" y="26" width="6" height="36" fill="#39E75F" />
              <rect x="34" y="34" width="6" height="12" fill="#A3FF12" />
              <rect x="38" y="42" width="8" height="4" fill="#168447" />
              <rect x="54" y="30" width="6" height="14" fill="#39E75F" />
              <rect x="48" y="40" width="8" height="4" fill="#168447" />
            </g>
            <g>
              <rect x="164" y="34" width="5" height="28" fill="#39E75F" />
              <rect x="156" y="40" width="5" height="10" fill="#A3FF12" />
              <rect x="160" y="46" width="5" height="4" fill="#168447" />
            </g>

            {/* Solar Moisture Sensor Tower */}
            <rect x="108" y="34" width="4" height="26" fill="#00D9FF" />
            <rect x="102" y="30" width="16" height="4" fill="#A3FF12" />
            <rect x="109" y="26" width="2" height="4" fill="#00D9FF" className="animate-pixel-blink" />

            {/* Pixel Armadillo (Tatu-bola) & Carcará */}
            <rect x="78" y="56" width="12" height="6" fill="#D97706" />
            <rect x="80" y="54" width="8" height="4" fill="#F59E0B" />
            <rect x="90" y="58" width="4" height="3" fill="#FDE047" />
          </>
        )}

        {/* === PANTANAL === */}
        {biomeId === "pantanal" && (
          <>
            <rect width="240" height="88" fill="#03292c" />
            <rect x="0" y="0" width="240" height="26" fill="#064E32" />
            {/* Flooded wetland horizon */}
            <rect x="0" y="48" width="240" height="40" fill="#0369A1" />
            <rect x="0" y="50" width="240" height="4" fill="#00D9FF" opacity="0.55" />

            {/* Marsh grass islands */}
            <rect x="0" y="44" width="56" height="12" fill="#168447" />
            <rect x="148" y="42" width="92" height="14" fill="#064E32" />
            <rect x="74" y="66" width="20" height="4" fill="#39E75F" />
            <rect x="124" y="72" width="22" height="4" fill="#A3FF12" />

            {/* Animated water ripples & pixel fish */}
            <g className="px-water">
              <rect x="34" y="64" width="22" height="2" fill="#00D9FF" />
              <rect x="164" y="68" width="26" height="2" fill="#BAE6FD" />
              <rect x="100" y="58" width="16" height="2" fill="#00D9FF" />
            </g>

            {/* Pixel Tuiuiú Stork (White body, black head, red neck) */}
            <rect x="174" y="34" width="10" height="6" fill="#FFFFFF" />
            <rect x="182" y="24" width="3" height="10" fill="#FFFFFF" />
            <rect x="182" y="28" width="3" height="3" fill="#EF4444" />
            <rect x="182" y="21" width="4" height="4" fill="#0F172A" />
            <rect x="186" y="22" width="6" height="2" fill="#1E293B" />
            <rect x="177" y="40" width="2" height="10" fill="#0F172A" />
            <rect x="181" y="40" width="2" height="10" fill="#0F172A" />

            {/* Pixel Capybara on left marsh */}
            <rect x="18" y="42" width="14" height="8" fill="#92400E" />
            <rect x="30" y="40" width="6" height="6" fill="#B45309" />

            {/* Floating Acoustic Buoy Sensor */}
            <g className="px-float">
              <rect x="108" y="48" width="6" height="8" fill="#A3FF12" />
              <rect x="110" y="42" width="2" height="6" fill="#00D9FF" />
              <rect x="109" y="40" width="4" height="2" fill="#00D9FF" className="animate-pixel-blink" />
            </g>
          </>
        )}

        {/* === MANGUEZAL === */}
        {biomeId === "manguezal" && (
          <>
            <rect width="240" height="88" fill="#022B1D" />
            <rect x="0" y="0" width="240" height="26" fill="#064E32" />
            {/* Tidal estuarine water */}
            <rect x="0" y="56" width="240" height="32" fill="#075985" />
            <rect x="0" y="56" width="240" height="4" fill="#00D9FF" opacity="0.6" />
            <g className="px-water">
              <rect x="26" y="64" width="24" height="2" fill="#00D9FF" />
              <rect x="112" y="70" width="28" height="2" fill="#39E75F" />
              <rect x="182" y="65" width="22" height="2" fill="#00D9FF" />
            </g>

            {/* Mudbank */}
            <rect x="148" y="52" width="92" height="10" fill="#78350F" />

            {/* Iconic Mangrove Trees with Aerial Prop Roots (Raízes Aéreas) */}
            {[36, 98].map((x) => (
              <g key={x}>
                {/* Lush pixel canopy */}
                <rect x={x - 16} y="16" width="44" height="14" fill="#168447" />
                <rect x={x - 10} y="10" width="32" height="8" fill="#39E75F" />
                <rect x={x - 4} y="12" width="14" height="4" fill="#A3FF12" />
                {/* Trunk */}
                <rect x={x + 4} y="30" width="6" height="14" fill="#B45309" />
                {/* Tangled aerial prop roots entering water */}
                <rect x={x - 4} y="42" width="4" height="18" fill="#D97706" />
                <rect x={x - 10} y="48" width="6" height="14" fill="#92400E" />
                <rect x={x + 10} y="42" width="4" height="18" fill="#D97706" />
                <rect x={x + 14} y="48" width="6" height="14" fill="#92400E" />
                <rect x={x + 5} y="44" width="4" height="18" fill="#B45309" />
              </g>
            ))}

            {/* Pixel Fiddler Crab (Caranguejo) on mudflat */}
            <rect x="182" y="49" width="8" height="4" fill="#EF4444" />
            <rect x="179" y="47" width="3" height="3" fill="#F97316" />
            <rect x="190" y="51" width="3" height="2" fill="#EF4444" />

            {/* Pixel Tide & Salinity Digital Probe */}
            <g className="px-float">
              <rect x="158" y="36" width="4" height="22" fill="#00D9FF" />
              <rect x="155" y="34" width="10" height="4" fill="#39E75F" />
              <rect x="159" y="30" width="2" height="4" fill="#A3FF12" className="animate-pixel-blink" />
            </g>
          </>
        )}
      </svg>

      {/* Pixel HUD Overlay Corner Stamp */}
      <div className="absolute top-2 left-2 bg-[#022B1D]/90 border-2 border-[#00D9FF] px-2 py-0.5 text-[10px] font-display font-bold text-[#00D9FF] uppercase tracking-wider">
        CENÁRIO PIXEL · {biomeId.toUpperCase()}
      </div>

      {/* Live blinking pixel sensor indicator top-right */}
      <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-[#022B1D]/90 border-2 border-[#39E75F] px-2 py-0.5 text-[10px] font-display font-bold text-[#A3FF12]">
        <span className="w-2 h-2 bg-[#A3FF12] inline-block animate-pixel-blink" aria-hidden="true" />
        <span>SENSOR ATIVO</span>
      </div>
    </div>
  );
}
