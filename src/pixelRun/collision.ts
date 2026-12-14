import { PIXEL_RUN_ENGINE_CONFIG } from "./constants";
import { getPlayerRenderBounds } from "./physics";
import {
  PixelRunCharacterId,
  PixelRunObstacleInstance,
  PixelRunPlayerPhysicsState,
  PixelRunRect,
} from "./types";

/**
 * Multi-box tight core hitboxes per character, inset from outer transparent padding
 * and wispy outer hair edges so collisions feel crisp and fair.
 */
export function getPlayerCoreHitboxes(
  player: PixelRunPlayerPhysicsState,
  characterId: PixelRunCharacterId
): PixelRunRect[] {
  const bounds = getPlayerRenderBounds(player, characterId);

  if (characterId === "wit") {
    // WIT sprite (50x104): narrow face/torso + compact legs/sneakers
    const torso: PixelRunRect = {
      x: bounds.x + 11,
      y: bounds.y + 10,
      width: bounds.width - 22,
      height: 56,
    };
    const legs: PixelRunRect = {
      x: bounds.x + 12,
      y: bounds.y + 66,
      width: bounds.width - 24,
      height: bounds.height - 70,
    };
    return [torso, legs];
  }

  // MAKER sprite (62x95): wide curly hair extends outward, core body & legs are narrower
  const torso: PixelRunRect = {
    x: bounds.x + 14,
    y: bounds.y + 10,
    width: bounds.width - 28,
    height: 50,
  };
  const legs: PixelRunRect = {
    x: bounds.x + 16,
    y: bounds.y + 60,
    width: bounds.width - 32,
    height: bounds.height - 64,
  };
  return [torso, legs];
}

export function getObstacleBobOffset(
  obstacle: PixelRunObstacleInstance,
  elapsedTime: number
): number {
  if (obstacle.bobAmplitude <= 0) return 0;
  return Math.sin(elapsedTime * obstacle.bobSpeed + obstacle.bobPhase) * obstacle.bobAmplitude;
}

export function getObstacleRenderBounds(
  obstacle: PixelRunObstacleInstance,
  elapsedTime: number
): PixelRunRect {
  const bobOffset = getObstacleBobOffset(obstacle, elapsedTime);
  const bottomY =
    PIXEL_RUN_ENGINE_CONFIG.groundY - obstacle.heightAboveGround + bobOffset;
  return {
    x: obstacle.x,
    y: bottomY - obstacle.height,
    width: obstacle.width,
    height: obstacle.height,
  };
}

export function getObstacleHitbox(
  obstacle: PixelRunObstacleInstance,
  elapsedTime: number
): PixelRunRect {
  const bounds = getObstacleRenderBounds(obstacle, elapsedTime);
  const inset = obstacle.hitboxInset;
  return {
    x: bounds.x + inset.left,
    y: bounds.y + inset.top,
    width: Math.max(8, bounds.width - inset.left - inset.right),
    height: Math.max(8, bounds.height - inset.top - inset.bottom),
  };
}

export function rectsOverlap(a: PixelRunRect, b: PixelRunRect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function checkPlayerObstacleCollision(
  player: PixelRunPlayerPhysicsState,
  characterId: PixelRunCharacterId,
  obstacle: PixelRunObstacleInstance,
  elapsedTime: number
): boolean {
  const obstacleHitbox = getObstacleHitbox(obstacle, elapsedTime);
  const playerHitboxes = getPlayerCoreHitboxes(player, characterId);
  return playerHitboxes.some((box) => rectsOverlap(box, obstacleHitbox));
}
