import React from "react";

interface PixelRunSceneBgProps {
  /** Compact height variant for cards vs full arena/title backdrop */
  variant?: "title" | "arena" | "card";
  /** Optional scroll offset prepared for Phase 2 infinite scrolling */
  scrollOffset?: number;
}

/**
 * 8/16-bit Pixel Art Tropical Rainforest & Eco-Tech Background
 * Features layered Brazilian jungle canopy, pixel waterfall, solar panels,
 * environmental sensors, patrol drones, and circuit-traced ground track.
 */
export default function PixelRunSceneBg({
  variant = "title",
  scrollOffset = 0,
}: PixelRunSceneBgProps) {
  const heightClass =
    variant === "card"
      ? "h-24"
      : variant === "arena"
      ? "h-full min-h-[240px]"
      : "h-full min-h-[260px]";

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#022B1D] select-none ${heightClass}`}
      data-scroll-offset={scrollOffset}
    >
      {/* Layer 1: Sky & Sun / Tech Horizon (Prepared for Parallax) */}
      <svg
        viewBox="0 0 320 140"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        className="w-full h-full pixel-art block"
        aria-hidden="true"
      >
        {/* Night/Twilight Tropical Sky */}
        <rect x="0" y="0" width="320" height="44" fill="#032E24" />
        <rect x="0" y="44" width="320" height="36" fill="#064E32" />
        <rect x="0" y="80" width="320" height="32" fill="#0A5C39" />

        {/* Pixel Stars & Tech Grid Nodes */}
        <rect x="18" y="8" width="2" height="2" fill="#00D9FF" />
        <rect x="54" y="14" width="2" height="2" fill="#A3FF12" />
        <rect x="108" y="6" width="2" height="2" fill="#00D9FF" />
        <rect x="166" y="12" width="2" height="2" fill="#A3FF12" />
        <rect x="218" y="7" width="2" height="2" fill="#00D9FF" />
        <rect x="284" y="15" width="2" height="2" fill="#39E75F" />

        {/* Pixel Sun/Energy Orb in Sky */}
        <rect x="256" y="12" width="16" height="16" fill="#A3FF12" opacity="0.22" />
        <rect x="260" y="16" width="8" height="8" fill="#A3FF12" />

        {/* Distant Forest Hills */}
        <rect x="0" y="48" width="60" height="44" fill="#043B27" />
        <rect x="44" y="40" width="52" height="52" fill="#064E32" />
        <rect x="92" y="50" width="70" height="42" fill="#043B27" />
        <rect x="150" y="38" width="66" height="54" fill="#064E32" />
        <rect x="212" y="46" width="60" height="46" fill="#043B27" />
        <rect x="264" y="42" width="56" height="50" fill="#064E32" />

        {/* Pixel Waterfall on Right Horizon */}
        <rect x="278" y="50" width="16" height="60" fill="#008BB5" />
        <rect x="282" y="50" width="6" height="60" fill="#00D9FF" />
        <rect x="284" y="58" width="2" height="12" fill="#E0F2FE" />
        <rect x="286" y="78" width="2" height="14" fill="#E0F2FE" />
        <rect x="272" y="106" width="28" height="4" fill="#00D9FF" />
        <rect x="276" y="104" width="18" height="2" fill="#E0F2FE" />

        {/* Brazilian Tropical Trees (Layer 2 Canopy) */}
        {/* Tree 1 Left */}
        <rect x="18" y="64" width="8" height="46" fill="#78350F" />
        <rect x="20" y="66" width="4" height="44" fill="#B45309" />
        <rect x="4" y="44" width="36" height="14" fill="#168447" />
        <rect x="10" y="36" width="24" height="10" fill="#39E75F" />
        <rect x="14" y="32" width="14" height="6" fill="#A3FF12" />
        {/* Hanging pixel vine */}
        <rect x="34" y="58" width="2" height="14" fill="#39E75F" />
        <rect x="36" y="68" width="2" height="4" fill="#A3FF12" />

        {/* Tree 2 Center-Left */}
        <rect x="82" y="72" width="6" height="38" fill="#78350F" />
        <rect x="70" y="54" width="30" height="12" fill="#168447" />
        <rect x="74" y="46" width="22" height="10" fill="#39E75F" />
        <rect x="78" y="44" width="12" height="4" fill="#A3FF12" />

        {/* Palm / Tropical Fronds Center-Right */}
        <rect x="188" y="66" width="6" height="44" fill="#92400E" />
        <rect x="172" y="60" width="18" height="4" fill="#39E75F" />
        <rect x="192" y="58" width="18" height="4" fill="#39E75F" />
        <rect x="176" y="54" width="14" height="4" fill="#A3FF12" />
        <rect x="190" y="54" width="14" height="4" fill="#A3FF12" />
        <rect x="184" y="62" width="12" height="4" fill="#168447" />

        {/* Solar Panels (Placas Solares) */}
        <g>
          {/* Solar Panel Unit 1 */}
          <rect x="122" y="96" width="4" height="14" fill="#475569" />
          <rect x="112" y="88" width="24" height="10" fill="#022B1D" />
          <rect x="114" y="89" width="20" height="8" fill="#0369A1" />
          <rect x="116" y="90" width="4" height="6" fill="#00D9FF" />
          <rect x="122" y="90" width="4" height="6" fill="#00D9FF" />
          <rect x="128" y="90" width="4" height="6" fill="#00D9FF" />
          <rect x="114" y="93" width="20" height="1" fill="#022B1D" />

          {/* Solar Panel Unit 2 */}
          <rect x="150" y="98" width="4" height="12" fill="#475569" />
          <rect x="142" y="91" width="20" height="9" fill="#022B1D" />
          <rect x="144" y="92" width="16" height="7" fill="#0369A1" />
          <rect x="146" y="93" width="4" height="5" fill="#00D9FF" />
          <rect x="152" y="93" width="6" height="5" fill="#00D9FF" />
        </g>

        {/* Environmental Sensor Tower (Sensores) */}
        <g>
          <rect x="236" y="76" width="4" height="34" fill="#64748B" />
          <rect x="232" y="104" width="12" height="6" fill="#064E32" />
          <rect x="230" y="84" width="16" height="8" fill="#022B1D" />
          <rect x="232" y="86" width="12" height="4" fill="#00D9FF" />
          {/* Blinking sensor antenna tip */}
          <rect x="237" y="70" width="2" height="6" fill="#94A3B8" />
          <rect x="236" y="68" width="4" height="2" fill="#A3FF12">
            <animate attributeName="opacity" values="1;0.2;1" dur="1.4s" repeatCount="indefinite" />
          </rect>
        </g>

        {/* Patrol Drones (Drones) */}
        <g>
          {/* Drone 1 Left-Center */}
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0; 0 -3; 0 0"
            dur="2.2s"
            repeatCount="indefinite"
          />
          <rect x="52" y="26" width="8" height="2" fill="#00D9FF" />
          <rect x="66" y="26" width="8" height="2" fill="#00D9FF" />
          <rect x="56" y="28" width="14" height="4" fill="#E2E8F0" />
          <rect x="60" y="30" width="6" height="3" fill="#00D9FF" />
          <rect x="59" y="33" width="8" height="6" fill="#00D9FF" opacity="0.18" />
        </g>

        <g>
          {/* Drone 2 Right */}
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0; 0 3; 0 0"
            dur="2.6s"
            repeatCount="indefinite"
          />
          <rect x="210" y="30" width="6" height="2" fill="#A3FF12" />
          <rect x="222" y="30" width="6" height="2" fill="#A3FF12" />
          <rect x="213" y="32" width="12" height="3" fill="#CBD5E1" />
          <rect x="217" y="34" width="4" height="2" fill="#00D9FF" />
        </g>

        {/* Pixel Ground Track (Endless Runner Floor Prepared) */}
        <rect x="0" y="110" width="320" height="4" fill="#39E75F" />
        <rect x="0" y="114" width="320" height="4" fill="#168447" />
        <rect x="0" y="118" width="320" height="22" fill="#022B1D" />

        {/* Pixel Grass Tufts & Tech Circuit Traces on Ground */}
        <rect x="14" y="108" width="4" height="2" fill="#A3FF12" />
        <rect x="64" y="108" width="6" height="2" fill="#A3FF12" />
        <rect x="134" y="108" width="4" height="2" fill="#39E75F" />
        <rect x="198" y="108" width="6" height="2" fill="#A3FF12" />
        <rect x="258" y="108" width="4" height="2" fill="#39E75F" />

        {/* Underground Pixel Circuit Roots */}
        <rect x="12" y="124" width="42" height="2" fill="#00D9FF" opacity="0.55" />
        <rect x="54" y="124" width="4" height="8" fill="#00D9FF" opacity="0.55" />
        <rect x="52" y="132" width="8" height="4" fill="#A3FF12" opacity="0.7" />

        <rect x="116" y="128" width="64" height="2" fill="#39E75F" opacity="0.55" />
        <rect x="180" y="122" width="4" height="8" fill="#39E75F" opacity="0.55" />
        <rect x="178" y="120" width="8" height="4" fill="#00D9FF" opacity="0.7" />

        <rect x="228" y="126" width="56" height="2" fill="#00D9FF" opacity="0.55" />
        <rect x="284" y="126" width="4" height="8" fill="#A3FF12" opacity="0.7" />
      </svg>
    </div>
  );
}
