import { PIXEL_RUN_ENGINE_CONFIG } from "./constants";
import {
  PixelRunCharacterId,
  PixelRunPlayerPhysicsState,
  PixelRunRect,
} from "./types";

/** Visual sprite dimensions proportional to the extracted transparent official PNGs */
export const PLAYER_SPRITE_DIMENSIONS: Record<
  PixelRunCharacterId,
  { width: number; height: number }
> = {
  wit: { width: 50, height: 104 },
  maker: { width: 62, height: 95 },
};

export function createInitialPlayerState(): PixelRunPlayerPhysicsState {
  return {
    x: PIXEL_RUN_ENGINE_CONFIG.playerX,
    yAboveGround: 0,
    vy: 0,
    isGrounded: true,
    runCycleTime: 0,
    stepDustTimer: 0,
  };
}

/**
 * Initiates a jump ONLY when the character is touching the ground.
 * Prevents mid-air double jumps.
 */
export function triggerPlayerJump(player: PixelRunPlayerPhysicsState): boolean {
  if (!player.isGrounded) {
    return false;
  }
  player.vy = PIXEL_RUN_ENGINE_CONFIG.jumpVelocity;
  player.isGrounded = false;
  return true;
}

/**
 * Advances jump gravity & ground contact using frame-rate-independent midpoint integration.
 */
export function stepPlayerPhysics(
  player: PixelRunPlayerPhysicsState,
  dt: number
): { landedThisFrame: boolean } {
  const safeDt = Math.max(0, Math.min(dt, PIXEL_RUN_ENGINE_CONFIG.maxDeltaSeconds));

  if (player.isGrounded) {
    player.runCycleTime += safeDt;
    player.stepDustTimer += safeDt;
    return { landedThisFrame: false };
  }

  const g = PIXEL_RUN_ENGINE_CONFIG.gravity;
  // Midpoint integration preserves consistent jump arc across 30/60/120fps displays
  player.yAboveGround += player.vy * safeDt - 0.5 * g * safeDt * safeDt;
  player.vy -= g * safeDt;

  if (player.yAboveGround <= 0) {
    player.yAboveGround = 0;
    player.vy = 0;
    player.isGrounded = true;
    return { landedThisFrame: true };
  }

  return { landedThisFrame: false };
}

export function getPlayerRenderBounds(
  player: PixelRunPlayerPhysicsState,
  characterId: PixelRunCharacterId
): PixelRunRect {
  const dims = PLAYER_SPRITE_DIMENSIONS[characterId];
  const bottomY = PIXEL_RUN_ENGINE_CONFIG.groundY - player.yAboveGround;
  return {
    x: player.x,
    y: bottomY - dims.height,
    width: dims.width,
    height: dims.height,
  };
}

export function getMaxJumpHeight(): number {
  const v = PIXEL_RUN_ENGINE_CONFIG.jumpVelocity;
  const g = PIXEL_RUN_ENGINE_CONFIG.gravity;
  return (v * v) / (2 * g);
}
