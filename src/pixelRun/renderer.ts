import { getObstacleRenderBounds } from "./collision";
import { PIXEL_RUN_ENGINE_CONFIG } from "./constants";
import { getPlayerRenderBounds } from "./physics";
import { renderInfiniteScenery } from "./scenery";
import {
  PixelRunCharacterId,
  PixelRunDustParticle,
  PixelRunGamePhase,
  PixelRunObstacleInstance,
  PixelRunPlayerPhysicsState,
} from "./types";

function r(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawGroundObstacle(
  ctx: CanvasRenderingContext2D,
  obs: PixelRunObstacleInstance,
  x: number,
  y: number
) {
  const { width: w, height: h, kind } = obs;

  if (kind === "rock") {
    // Pedra Pixel Art: faceted boulder with moss & cyan crystal vein
    r(ctx, x + 6, y + 6, w - 12, h - 6, "#011a11");
    r(ctx, x + 2, y + 12, w - 4, h - 12, "#011a11");
    r(ctx, x + 8, y + 8, w - 16, h - 10, "#475569");
    r(ctx, x + 4, y + 14, w - 8, h - 16, "#64748B");
    r(ctx, x + 10, y + 10, 14, 10, "#94A3B8");
    // Moss & tech crystal glint
    r(ctx, x + 8, y + 8, 12, 4, "#39E75F");
    r(ctx, x + 24, y + 20, 6, 8, "#00D9FF");
    return;
  }

  if (kind === "log") {
    // Tronco Caído: fallen mossy rainforest log
    r(ctx, x, y + 4, w, h - 4, "#011a11");
    r(ctx, x + 2, y + 6, w - 4, h - 8, "#78350F");
    r(ctx, x + 4, y + 8, w - 16, 8, "#B45309");
    r(ctx, x + 10, y + 18, 22, 4, "#451A03");
    // Cut wood ring face on left
    r(ctx, x + 4, y + 8, 10, h - 12, "#D97706");
    r(ctx, x + 6, y + 12, 6, h - 20, "#FDE68A");
    // Moss patches on top
    r(ctx, x + 18, y + 4, 16, 6, "#39E75F");
    r(ctx, x + 22, y + 2, 10, 4, "#A3FF12");
    return;
  }

  if (kind === "bush") {
    // Arbusto: dense spiky pixel bush with neon berries
    r(ctx, x + 8, y + 2, w - 16, h - 2, "#011a11");
    r(ctx, x + 2, y + 10, w - 4, h - 10, "#011a11");
    r(ctx, x + 10, y + 4, w - 20, h - 6, "#168447");
    r(ctx, x + 4, y + 12, w - 8, h - 14, "#168447");
    r(ctx, x + 12, y + 6, w - 24, 12, "#39E75F");
    r(ctx, x + 18, y + 4, 14, 6, "#A3FF12");
    // Digital berries / thorns
    r(ctx, x + 12, y + 18, 6, 6, "#00D9FF");
    r(ctx, x + 32, y + 14, 6, 6, "#A3FF12");
    r(ctx, x + 24, y + 24, 6, 6, "#00D9FF");
    return;
  }

  if (kind === "stump") {
    // Toco de Árvore: cut trunk with glowing circuit roots
    r(ctx, x + 4, y + 4, w - 8, h - 4, "#011a11");
    r(ctx, x, y + h - 10, w, 10, "#011a11");
    r(ctx, x + 6, y + 8, w - 12, h - 10, "#78350F");
    r(ctx, x + 10, y + 12, 10, h - 16, "#B45309");
    // Flat cut top with growth rings
    r(ctx, x + 6, y + 4, w - 12, 8, "#D97706");
    r(ctx, x + 12, y + 6, w - 24, 4, "#FDE68A");
    // Glowing eco-circuit roots
    r(ctx, x + 2, y + h - 8, 8, 4, "#00D9FF");
    r(ctx, x + w - 10, y + h - 8, 8, 4, "#A3FF12");
    return;
  }

  // tech_crate: Caixa Tecnológica
  r(ctx, x, y, w, h, "#011a11");
  r(ctx, x + 2, y + 2, w - 4, h - 4, "#064E32");
  // Cyan armored corner brackets
  r(ctx, x + 2, y + 2, 10, 4, "#00D9FF");
  r(ctx, x + 2, y + 2, 4, 10, "#00D9FF");
  r(ctx, x + w - 12, y + 2, 10, 4, "#00D9FF");
  r(ctx, x + w - 6, y + 2, 4, 10, "#00D9FF");
  r(ctx, x + 2, y + h - 6, 10, 4, "#00D9FF");
  r(ctx, x + w - 12, y + h - 6, 10, 4, "#00D9FF");
  // Inner core plate & glowing energy core
  r(ctx, x + 10, y + 10, w - 20, h - 20, "#022B1D");
  r(ctx, x + 16, y + 16, w - 32, h - 32, "#A3FF12");
  r(ctx, x + 19, y + 19, 6, 6, "#00D9FF");
}

function drawAerialObstacle(
  ctx: CanvasRenderingContext2D,
  obs: PixelRunObstacleInstance,
  x: number,
  y: number,
  elapsedTime: number
) {
  const { width: w, height: h, kind } = obs;
  const frameToggle = Math.floor(elapsedTime * 14) % 2 === 0;

  if (kind === "drone") {
    // Drone Patrulha: white/slate drone with spinning cyan rotors & scanner cone
    const rotorW = frameToggle ? 18 : 10;
    r(ctx, x + (frameToggle ? 0 : 4), y, rotorW, 4, "#00D9FF");
    r(ctx, x + w - rotorW - (frameToggle ? 0 : 4), y, rotorW, 4, "#00D9FF");
    // Rotor stems
    r(ctx, x + 8, y + 4, 4, 6, "#94A3B8");
    r(ctx, x + w - 12, y + 4, 4, 6, "#94A3B8");
    // Chassis
    r(ctx, x + 6, y + 8, w - 12, 14, "#011a11");
    r(ctx, x + 8, y + 10, w - 16, 10, "#E2E8F0");
    r(ctx, x + 14, y + 12, w - 28, 8, "#064E32");
    // Glowing cyan eye & side warning pixel
    r(ctx, x + 22, y + 13, 10, 6, "#00D9FF");
    r(ctx, x + 10, y + 12, 4, 4, frameToggle ? "#A3FF12" : "#EF4444");
    // Subtle scanner glow below
    r(ctx, x + 20, y + 22, 14, 8, "rgba(0, 217, 255, 0.22)");
    return;
  }

  if (kind === "flying_sensor") {
    // Sensor Voador: floating pixel eco-sensor pod
    r(ctx, x + w / 2 - 2, y, 4, 6, "#94A3B8");
    r(ctx, x + w / 2 - 4, y - 2, 8, 4, frameToggle ? "#A3FF12" : "#00D9FF");
    // Outer pod body
    r(ctx, x + 4, y + 6, w - 8, h - 10, "#011a11");
    r(ctx, x, y + 12, w, h - 20, "#011a11");
    r(ctx, x + 6, y + 8, w - 12, h - 14, "#064E32");
    r(ctx, x + 2, y + 14, w - 4, h - 24, "#168447");
    // Optical scanner core
    r(ctx, x + 12, y + 12, w - 24, h - 20, "#022B1D");
    r(ctx, x + 15, y + 15, w - 30, h - 26, frameToggle ? "#A3FF12" : "#39E75F");
    // Side stabilizer fins
    r(ctx, x + 2, y + 16, 4, 6, "#00D9FF");
    r(ctx, x + w - 6, y + 16, 4, 6, "#00D9FF");
    return;
  }

  // tech_robot: Robô Tecnológico
  r(ctx, x + w / 2 - 2, y, 4, 6, "#00D9FF");
  r(ctx, x + 6, y + 6, w - 12, h - 14, "#011a11");
  r(ctx, x + 8, y + 8, w - 16, h - 18, "#334155");
  // Head/Visor
  r(ctx, x + 12, y + 12, w - 24, 10, "#022B1D");
  r(ctx, x + 14, y + 14, 8, 6, "#00D9FF");
  r(ctx, x + w - 22, y + 14, 8, 6, "#00D9FF");
  // Side thruster arms
  r(ctx, x, y + 14, 8, 12, "#064E32");
  r(ctx, x + w - 8, y + 14, 8, 12, "#064E32");
  // Hover thruster flames
  const flameH = frameToggle ? 8 : 5;
  r(ctx, x + 12, y + h - 8, 8, flameH, "#A3FF12");
  r(ctx, x + w - 20, y + h - 8, 8, flameH, "#00D9FF");
}

export function renderPixelRunFrame(params: {
  ctx: CanvasRenderingContext2D;
  characterId: PixelRunCharacterId;
  characterImage: HTMLImageElement | null;
  player: PixelRunPlayerPhysicsState;
  obstacles: PixelRunObstacleInstance[];
  particles: PixelRunDustParticle[];
  worldScrollPx: number;
  elapsedTime: number;
  gamePhase: PixelRunGamePhase;
}) {
  const {
    ctx,
    characterId,
    characterImage,
    player,
    obstacles,
    particles,
    worldScrollPx,
    elapsedTime,
    gamePhase,
  } = params;

  ctx.imageSmoothingEnabled = false;

  // 1. Infinite Parallax Scenery + Endless Ground
  renderInfiniteScenery(ctx, worldScrollPx, elapsedTime);

  // 2. Dust Particles
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = alpha;
    r(ctx, p.x, p.y, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;

  // 3. Ground & Aerial Obstacles
  for (const obs of obstacles) {
    const b = getObstacleRenderBounds(obs, elapsedTime);
    if (obs.category === "ground") {
      drawGroundObstacle(ctx, obs, b.x, b.y);
    } else {
      drawAerialObstacle(ctx, obs, b.x, b.y, elapsedTime);
    }
  }

  // 4. Player Ground Shadow (reacts dynamically to jump height!)
  const bounds = getPlayerRenderBounds(player, characterId);
  const jumpRatio = Math.max(0, Math.min(1, player.yAboveGround / 125));
  const shadowScale = 1 - jumpRatio * 0.48;
  const shadowW = Math.round((bounds.width - 8) * shadowScale);
  const shadowCenterX = bounds.x + bounds.width / 2;
  const shadowY = PIXEL_RUN_ENGINE_CONFIG.groundY + 1;

  ctx.globalAlpha = 0.72 - jumpRatio * 0.42;
  r(ctx, shadowCenterX - shadowW / 2, shadowY, shadowW, 5, "#011a11");
  r(
    ctx,
    shadowCenterX - Math.round(shadowW * 0.36),
    shadowY + 3,
    Math.round(shadowW * 0.72),
    2,
    characterId === "wit" ? "#00D9FF" : "#A3FF12"
  );
  ctx.globalAlpha = 1;

  // 5. Official Transparent Character Sprite with Stepped Animations
  let offsetY = 0;
  let tiltRad = 0;

  if (gamePhase === "RUNNING") {
    if (!player.isGrounded) {
      // Natural airborne jump tilt
      tiltRad = player.vy > 0 ? -0.055 : 0.04;
    } else {
      // Energetic 4-frame stepped pixel run stride
      const runFrame = Math.floor(player.runCycleTime * 11) % 4;
      const bounceTable = [0, -3, 0, -2];
      const tiltTable = [-0.04, 0, 0.045, 0];
      offsetY = bounceTable[runFrame];
      tiltRad = tiltTable[runFrame];
    }
  } else if (gamePhase === "READY" || gamePhase === "PAUSED") {
    // Subtle 2-frame idle breathe when waiting
    const idleFrame = gamePhase === "READY" ? Math.floor(elapsedTime * 2.2) % 2 : 0;
    offsetY = idleFrame === 1 ? -2 : 0;
  } else if (gamePhase === "GAME_OVER") {
    // Frozen knocked-back impact tilt
    tiltRad = -0.14;
    offsetY = -2;
  }

  const pivotX = bounds.x + bounds.width / 2;
  const pivotY = bounds.y + bounds.height;

  ctx.save();
  ctx.translate(Math.round(pivotX), Math.round(pivotY + offsetY));
  ctx.rotate(tiltRad);

  if (characterImage && characterImage.complete && characterImage.naturalWidth > 0) {
    ctx.drawImage(
      characterImage,
      Math.round(-bounds.width / 2),
      Math.round(-bounds.height),
      bounds.width,
      bounds.height
    );
  } else {
    // Fallback crisp pixel silhouette only while PNG finishes decoding
    const accent = characterId === "wit" ? "#00D9FF" : "#A3FF12";
    r(ctx, -bounds.width / 2 + 8, -bounds.height + 8, bounds.width - 16, bounds.height - 8, "#064E32");
    r(ctx, -bounds.width / 2 + 12, -bounds.height + 16, bounds.width - 24, 14, accent);
  }

  ctx.restore();

  // 6. Game Over Pixel Impact Spark above Character
  if (gamePhase === "GAME_OVER") {
    const sx = Math.round(bounds.x + bounds.width / 2 - 12);
    const sy = Math.round(bounds.y - 26);
    r(ctx, sx, sy, 24, 20, "#011a11");
    r(ctx, sx + 2, sy + 2, 20, 16, "#EF4444");
    r(ctx, sx + 10, sy + 4, 4, 7, "#FFFFFF");
    r(ctx, sx + 10, sy + 13, 4, 3, "#FFFFFF");
  }
}
