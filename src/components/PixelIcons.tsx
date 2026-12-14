import React from "react";

interface PixelIconProps {
  className?: string;
}

/** Leaf in 16x16 crisp pixel art */
export function PixelLeafIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="9" y="2" width="5" height="2" fill="#39E75F" />
      <rect x="7" y="4" width="7" height="2" fill="#A3FF12" />
      <rect x="5" y="6" width="8" height="2" fill="#39E75F" />
      <rect x="4" y="8" width="8" height="2" fill="#168447" />
      <rect x="4" y="10" width="6" height="2" fill="#39E75F" />
      <rect x="3" y="12" width="2" height="2" fill="#A3FF12" />
      <rect x="2" y="13" width="2" height="2" fill="#168447" />
      <rect x="6" y="7" width="4" height="1" fill="#022B1D" />
      <rect x="5" y="9" width="3" height="1" fill="#022B1D" />
      <rect x="8" y="5" width="3" height="1" fill="#022B1D" />
    </svg>
  );
}

/** Tropical rainforest tree in 16x16 pixel art */
export function PixelTreeIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="5" y="2" width="6" height="2" fill="#A3FF12" />
      <rect x="3" y="4" width="10" height="3" fill="#39E75F" />
      <rect x="2" y="7" width="12" height="3" fill="#168447" />
      <rect x="4" y="5" width="3" height="1" fill="#A3FF12" />
      <rect x="9" y="6" width="2" height="1" fill="#00D9FF" />
      <rect x="7" y="10" width="2" height="4" fill="#D97706" />
      <rect x="5" y="14" width="2" height="1" fill="#D97706" />
      <rect x="9" y="14" width="2" height="1" fill="#D97706" />
    </svg>
  );
}

/** Conifer / Taiga pine tree in 16x16 pixel art */
export function PixelPineIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="7" y="1" width="2" height="2" fill="#E0F2FE" />
      <rect x="6" y="3" width="4" height="2" fill="#39E75F" />
      <rect x="5" y="5" width="6" height="2" fill="#168447" />
      <rect x="4" y="7" width="8" height="2" fill="#39E75F" />
      <rect x="3" y="9" width="10" height="2" fill="#00D9FF" />
      <rect x="2" y="11" width="12" height="1" fill="#168447" />
      <rect x="7" y="12" width="2" height="3" fill="#92400E" />
      <rect x="3" y="14" width="10" height="1" fill="#BAE6FD" />
    </svg>
  );
}

/** Caatinga cactus in 16x16 pixel art */
export function PixelCactusIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="7" y="2" width="2" height="12" fill="#A3FF12" />
      <rect x="6" y="3" width="1" height="11" fill="#39E75F" />
      <rect x="3" y="5" width="2" height="4" fill="#39E75F" />
      <rect x="4" y="8" width="3" height="2" fill="#168447" />
      <rect x="11" y="4" width="2" height="4" fill="#A3FF12" />
      <rect x="9" y="7" width="3" height="2" fill="#168447" />
      <rect x="3" y="14" width="10" height="1" fill="#F59E0B" />
    </svg>
  );
}

/** Pantanal water & marsh reed in 16x16 pixel art */
export function PixelWaterIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="7" y="2" width="2" height="2" fill="#A3FF12" />
      <rect x="6" y="4" width="4" height="3" fill="#00D9FF" />
      <rect x="5" y="7" width="6" height="3" fill="#00D9FF" />
      <rect x="7" y="5" width="1" height="3" fill="#E0F2FE" />
      <rect x="2" y="11" width="12" height="2" fill="#00D9FF" />
      <rect x="4" y="13" width="8" height="2" fill="#39E75F" />
    </svg>
  );
}

/** Mangrove aerial roots in 16x16 pixel art */
export function PixelMangroveIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="4" y="2" width="8" height="3" fill="#A3FF12" />
      <rect x="2" y="5" width="12" height="2" fill="#39E75F" />
      <rect x="7" y="7" width="2" height="4" fill="#D97706" />
      <rect x="5" y="8" width="2" height="2" fill="#B45309" />
      <rect x="9" y="8" width="2" height="2" fill="#B45309" />
      <rect x="3" y="10" width="2" height="3" fill="#D97706" />
      <rect x="11" y="10" width="2" height="3" fill="#D97706" />
      <rect x="7" y="11" width="2" height="2" fill="#B45309" />
      <rect x="2" y="13" width="12" height="2" fill="#00D9FF" />
    </svg>
  );
}

/** Patrol Drone sprite in 16x16 pixel art */
export function PixelDroneIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="1" y="3" width="5" height="1" fill="#00D9FF" />
      <rect x="10" y="3" width="5" height="1" fill="#00D9FF" />
      <rect x="3" y="4" width="1" height="2" fill="#94A3B8" />
      <rect x="12" y="4" width="1" height="2" fill="#94A3B8" />
      <rect x="3" y="6" width="10" height="2" fill="#E2E8F0" />
      <rect x="5" y="8" width="6" height="3" fill="#064E32" />
      <rect x="7" y="8" width="2" height="2" fill="#00D9FF" />
      <rect x="6" y="11" width="1" height="2" fill="#39E75F" />
      <rect x="9" y="11" width="1" height="2" fill="#39E75F" />
    </svg>
  );
}

/** Tech Chip / Sensor in 16x16 pixel art */
export function PixelChipIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="5" y="1" width="2" height="2" fill="#39E75F" />
      <rect x="9" y="1" width="2" height="2" fill="#39E75F" />
      <rect x="5" y="13" width="2" height="2" fill="#39E75F" />
      <rect x="9" y="13" width="2" height="2" fill="#39E75F" />
      <rect x="1" y="5" width="2" height="2" fill="#00D9FF" />
      <rect x="1" y="9" width="2" height="2" fill="#00D9FF" />
      <rect x="13" y="5" width="2" height="2" fill="#00D9FF" />
      <rect x="13" y="9" width="2" height="2" fill="#00D9FF" />
      <rect x="3" y="3" width="10" height="10" fill="#064E32" />
      <rect x="4" y="4" width="8" height="8" fill="#022B1D" />
      <rect x="6" y="6" width="4" height="4" fill="#A3FF12" />
    </svg>
  );
}

/** Jaguar / Animal paw print in 16x16 pixel art */
export function PixelPawIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="5" width="2" height="3" fill="#A3FF12" />
      <rect x="5" y="3" width="2" height="3" fill="#39E75F" />
      <rect x="9" y="3" width="2" height="3" fill="#39E75F" />
      <rect x="12" y="5" width="2" height="3" fill="#A3FF12" />
      <rect x="5" y="8" width="6" height="5" fill="#39E75F" />
      <rect x="4" y="10" width="8" height="3" fill="#A3FF12" />
    </svg>
  );
}

/** Explorer Binoculars in 16x16 pixel art */
export function PixelBinocularsIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="3" y="4" width="3" height="4" fill="#168447" />
      <rect x="10" y="4" width="3" height="4" fill="#168447" />
      <rect x="6" y="5" width="4" height="2" fill="#39E75F" />
      <rect x="2" y="8" width="4" height="4" fill="#064E32" />
      <rect x="10" y="8" width="4" height="4" fill="#064E32" />
      <rect x="3" y="9" width="2" height="2" fill="#00D9FF" />
      <rect x="11" y="9" width="2" height="2" fill="#00D9FF" />
    </svg>
  );
}

/** Retro Computer / Video Screen in 16x16 pixel art */
export function PixelComputerIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="1" y="2" width="14" height="9" fill="#39E75F" />
      <rect x="2" y="3" width="12" height="7" fill="#022B1D" />
      <rect x="4" y="5" width="4" height="3" fill="#00D9FF" />
      <rect x="9" y="5" width="3" height="1" fill="#A3FF12" />
      <rect x="9" y="7" width="2" height="1" fill="#A3FF12" />
      <rect x="6" y="11" width="4" height="2" fill="#168447" />
      <rect x="4" y="13" width="8" height="2" fill="#39E75F" />
    </svg>
  );
}

/** Pixel Antenna / Station */
export function PixelAntennaIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="7" y="1" width="2" height="2" fill="#A3FF12" />
      <rect x="4" y="2" width="2" height="2" fill="#00D9FF" />
      <rect x="10" y="2" width="2" height="2" fill="#00D9FF" />
      <rect x="7" y="3" width="2" height="9" fill="#39E75F" />
      <rect x="5" y="9" width="6" height="2" fill="#168447" />
      <rect x="3" y="12" width="10" height="3" fill="#064E32" />
      <rect x="4" y="13" width="8" height="1" fill="#00D9FF" />
    </svg>
  );
}

/** Speech bubble matching reference image */
export function PixelSpeechIcon({ className = "w-5 h-5" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="2" width="12" height="8" fill="currentColor" />
      <rect x="1" y="3" width="14" height="6" fill="currentColor" />
      <rect x="4" y="10" width="3" height="2" fill="currentColor" />
      <rect x="4" y="12" width="2" height="2" fill="currentColor" />
      <rect x="4" y="5" width="2" height="2" fill="#A3FF12" />
      <rect x="7" y="5" width="2" height="2" fill="#A3FF12" />
      <rect x="10" y="5" width="2" height="2" fill="#A3FF12" />
    </svg>
  );
}

/** Pixel Gear matching top-right gear of reference image */
export function PixelGearIcon({ className = "w-5 h-5" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="6" y="1" width="4" height="2" fill="currentColor" />
      <rect x="6" y="13" width="4" height="2" fill="currentColor" />
      <rect x="1" y="6" width="2" height="4" fill="currentColor" />
      <rect x="13" y="6" width="2" height="4" fill="currentColor" />
      <rect x="3" y="3" width="2" height="2" fill="currentColor" />
      <rect x="11" y="3" width="2" height="2" fill="currentColor" />
      <rect x="3" y="11" width="2" height="2" fill="currentColor" />
      <rect x="11" y="11" width="2" height="2" fill="currentColor" />
      <rect x="4" y="4" width="8" height="8" fill="currentColor" />
      <rect x="6" y="6" width="4" height="4" fill="#022B1D" />
    </svg>
  );
}

/** Pixel Play Triangle */
export function PixelPlayIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="4" y="2" width="2" height="12" fill="currentColor" />
      <rect x="6" y="3" width="2" height="10" fill="currentColor" />
      <rect x="8" y="4" width="2" height="8" fill="currentColor" />
      <rect x="10" y="6" width="2" height="4" fill="currentColor" />
      <rect x="12" y="7" width="1" height="2" fill="currentColor" />
    </svg>
  );
}

/** Pixel Right Arrow */
export function PixelArrowRightIcon({ className = "w-5 h-5" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="7" width="10" height="2" fill="currentColor" />
      <rect x="9" y="4" width="2" height="2" fill="currentColor" />
      <rect x="11" y="6" width="2" height="4" fill="currentColor" />
      <rect x="9" y="10" width="2" height="2" fill="currentColor" />
      <rect x="7" y="3" width="2" height="2" fill="currentColor" />
      <rect x="7" y="11" width="2" height="2" fill="currentColor" />
    </svg>
  );
}

/** Pixel Microphone */
export function PixelMicIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="6" y="1" width="4" height="8" fill="currentColor" />
      <rect x="5" y="2" width="6" height="6" fill="currentColor" />
      <rect x="3" y="6" width="2" height="4" fill="currentColor" />
      <rect x="11" y="6" width="2" height="4" fill="currentColor" />
      <rect x="4" y="10" width="8" height="2" fill="currentColor" />
      <rect x="7" y="12" width="2" height="2" fill="currentColor" />
      <rect x="5" y="14" width="6" height="1" fill="currentColor" />
    </svg>
  );
}

/** Pixel Mic Off */
export function PixelMicOffIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="6" y="2" width="4" height="6" fill="currentColor" opacity="0.65" />
      <rect x="4" y="10" width="8" height="2" fill="currentColor" opacity="0.65" />
      <rect x="7" y="12" width="2" height="2" fill="currentColor" opacity="0.65" />
      <rect x="2" y="2" width="2" height="2" fill="#EF4444" />
      <rect x="4" y="4" width="2" height="2" fill="#EF4444" />
      <rect x="6" y="6" width="2" height="2" fill="#EF4444" />
      <rect x="8" y="8" width="2" height="2" fill="#EF4444" />
      <rect x="10" y="10" width="2" height="2" fill="#EF4444" />
      <rect x="12" y="12" width="2" height="2" fill="#EF4444" />
    </svg>
  );
}

/** Pixel Speaker On */
export function PixelVolumeOnIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="6" width="3" height="4" fill="currentColor" />
      <rect x="5" y="4" width="2" height="8" fill="currentColor" />
      <rect x="7" y="2" width="2" height="12" fill="currentColor" />
      <rect x="11" y="5" width="1" height="6" fill="#00D9FF" />
      <rect x="13" y="3" width="1" height="10" fill="#A3FF12" />
    </svg>
  );
}

/** Pixel Speaker Off */
export function PixelVolumeOffIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="6" width="3" height="4" fill="currentColor" />
      <rect x="5" y="4" width="2" height="8" fill="currentColor" />
      <rect x="7" y="2" width="2" height="12" fill="currentColor" />
      <rect x="11" y="5" width="2" height="2" fill="#EF4444" />
      <rect x="13" y="7" width="2" height="2" fill="#EF4444" />
      <rect x="11" y="9" width="2" height="2" fill="#EF4444" />
      <rect x="13" y="5" width="2" height="2" fill="#EF4444" />
      <rect x="13" y="9" width="2" height="2" fill="#EF4444" />
    </svg>
  );
}

/** Pixel Reset / Replay Loop */
export function PixelResetIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="5" y="2" width="6" height="2" fill="currentColor" />
      <rect x="3" y="4" width="2" height="3" fill="currentColor" />
      <rect x="11" y="4" width="2" height="2" fill="currentColor" />
      <rect x="1" y="6" width="5" height="2" fill="currentColor" />
      <rect x="3" y="10" width="2" height="2" fill="currentColor" />
      <rect x="5" y="12" width="6" height="2" fill="currentColor" />
      <rect x="11" y="9" width="2" height="3" fill="currentColor" />
    </svg>
  );
}

/** Pixel Fullscreen Expand */
export function PixelFullscreenIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="2" width="4" height="2" fill="currentColor" />
      <rect x="2" y="2" width="2" height="4" fill="currentColor" />
      <rect x="10" y="2" width="4" height="2" fill="currentColor" />
      <rect x="12" y="2" width="2" height="4" fill="currentColor" />
      <rect x="2" y="12" width="4" height="2" fill="currentColor" />
      <rect x="2" y="10" width="2" height="4" fill="currentColor" />
      <rect x="10" y="12" width="4" height="2" fill="currentColor" />
      <rect x="12" y="10" width="2" height="4" fill="currentColor" />
    </svg>
  );
}

/** Pixel Checkmark */
export function PixelCheckIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="8" width="2" height="2" fill="currentColor" />
      <rect x="4" y="10" width="2" height="2" fill="currentColor" />
      <rect x="6" y="8" width="2" height="2" fill="currentColor" />
      <rect x="8" y="6" width="2" height="2" fill="currentColor" />
      <rect x="10" y="4" width="2" height="2" fill="currentColor" />
      <rect x="12" y="2" width="2" height="2" fill="currentColor" />
    </svg>
  );
}

/** Pixel Trash Bin */
export function PixelTrashIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="5" y="1" width="6" height="2" fill="currentColor" />
      <rect x="2" y="3" width="12" height="2" fill="currentColor" />
      <rect x="4" y="5" width="8" height="9" fill="currentColor" />
      <rect x="6" y="7" width="1" height="5" fill="#022B1D" />
      <rect x="9" y="7" width="1" height="5" fill="#022B1D" />
    </svg>
  );
}

/** Pixel Shield / Lock */
export function PixelShieldIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="3" y="2" width="10" height="6" fill="currentColor" />
      <rect x="4" y="8" width="8" height="3" fill="currentColor" />
      <rect x="5" y="11" width="6" height="2" fill="currentColor" />
      <rect x="7" y="13" width="2" height="2" fill="currentColor" />
      <rect x="7" y="4" width="2" height="4" fill="#022B1D" />
      <rect x="6" y="5" width="4" height="2" fill="#022B1D" />
    </svg>
  );
}

/** Pixel Upload Arrow */
export function PixelUploadIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="7" y="2" width="2" height="8" fill="currentColor" />
      <rect x="5" y="4" width="2" height="2" fill="currentColor" />
      <rect x="9" y="4" width="2" height="2" fill="currentColor" />
      <rect x="2" y="11" width="2" height="3" fill="currentColor" />
      <rect x="12" y="11" width="2" height="3" fill="currentColor" />
      <rect x="2" y="13" width="12" height="2" fill="currentColor" />
    </svg>
  );
}

/** Pixel Eye */
export function PixelEyeIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="4" y="4" width="8" height="2" fill="currentColor" />
      <rect x="2" y="6" width="12" height="4" fill="currentColor" />
      <rect x="4" y="10" width="8" height="2" fill="currentColor" />
      <rect x="6" y="6" width="4" height="4" fill="#022B1D" />
      <rect x="7" y="7" width="2" height="2" fill="#00D9FF" />
    </svg>
  );
}

/** Pixel Send */
export function PixelSendIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="3" width="4" height="2" fill="currentColor" />
      <rect x="2" y="5" width="8" height="2" fill="currentColor" />
      <rect x="6" y="7" width="8" height="2" fill="currentColor" />
      <rect x="2" y="9" width="8" height="2" fill="currentColor" />
      <rect x="2" y="11" width="4" height="2" fill="currentColor" />
    </svg>
  );
}

/** Pixel Gamepad Controller */
export function PixelGamepadIcon({ className = "w-4 h-4" }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`} aria-hidden="true">
      <rect x="2" y="4" width="12" height="7" fill="currentColor" />
      <rect x="1" y="6" width="2" height="6" fill="currentColor" />
      <rect x="13" y="6" width="2" height="6" fill="currentColor" />
      <rect x="3" y="11" width="2" height="2" fill="currentColor" />
      <rect x="11" y="11" width="2" height="2" fill="currentColor" />
      {/* D-Pad */}
      <rect x="4" y="6" width="1" height="3" fill="#022B1D" />
      <rect x="3" y="7" width="3" height="1" fill="#022B1D" />
      {/* Action Buttons */}
      <rect x="10" y="6" width="1" height="1" fill="#00D9FF" />
      <rect x="12" y="7" width="1" height="1" fill="#A3FF12" />
      <rect x="10" y="8" width="1" height="1" fill="#A3FF12" />
      <rect x="9" y="7" width="1" height="1" fill="#00D9FF" />
    </svg>
  );
}

/** Pixel Loading Blocks Indicator (Retro 8-bit) */
export function PixelLoader({ label = "Carregando..." }: { label?: string }) {
  return (
    <div className="inline-flex items-center gap-2 font-display text-xs text-[#A3FF12]" role="status" aria-live="polite">
      <span className="inline-flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="w-2.5 h-2.5 bg-[#39E75F] border border-[#022B1D] inline-block"
            style={{
              animation: `pixelLoaderBlock 0.8s steps(2, end) infinite ${i * 0.14}s`,
            }}
          />
        ))}
      </span>
      <span>{label}</span>
    </div>
  );
}
