import { PIXEL_RUN_ENGINE_CONFIG } from "./constants";

/**
 * Progressive speed curve: starts moderate, ramps gently with distance, capped at maxSpeed.
 */
export function computeSpeedForDistance(distanceMeters: number): number {
  const safeDist = Math.max(0, distanceMeters);
  return Math.min(
    PIXEL_RUN_ENGINE_CONFIG.maxSpeed,
    PIXEL_RUN_ENGINE_CONFIG.baseSpeed +
      safeDist * PIXEL_RUN_ENGINE_CONFIG.speedRampPerMeter
  );
}

/**
 * Advances distance traveled and returns updated distance & 1:1 integer score (1m = 1pt).
 */
export function advanceScoreDistance(
  currentDistanceMeters: number,
  speedPxPerSec: number,
  dt: number
): { distanceMeters: number; score: number } {
  const nextDistance =
    currentDistanceMeters +
    (Math.max(0, speedPxPerSec) * Math.max(0, dt)) /
      PIXEL_RUN_ENGINE_CONFIG.pixelsPerMeter;

  return {
    distanceMeters: nextDistance,
    score: Math.floor(nextDistance),
  };
}
