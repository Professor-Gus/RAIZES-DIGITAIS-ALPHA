import { PIXEL_RUN_ENGINE_CONFIG } from "./constants";
import { PixelRunObstacleBlueprint, PixelRunObstacleInstance } from "./types";

export const GROUND_OBSTACLE_BLUEPRINTS: PixelRunObstacleBlueprint[] = [
  {
    id: "rock",
    kind: "ground",
    label: "Pedra",
    width: 44,
    height: 36,
    heightOptions: [0],
    hitboxInset: { top: 6, right: 6, bottom: 0, left: 6 },
    bobAmplitude: 0,
    bobSpeed: 0,
  },
  {
    id: "log",
    kind: "ground",
    label: "Tronco Caído",
    width: 60,
    height: 30,
    heightOptions: [0],
    hitboxInset: { top: 5, right: 5, bottom: 0, left: 5 },
    bobAmplitude: 0,
    bobSpeed: 0,
  },
  {
    id: "bush",
    kind: "ground",
    label: "Arbusto",
    width: 52,
    height: 38,
    heightOptions: [0],
    hitboxInset: { top: 8, right: 7, bottom: 0, left: 7 },
    bobAmplitude: 0,
    bobSpeed: 0,
  },
  {
    id: "stump",
    kind: "ground",
    label: "Toco de Árvore",
    width: 42,
    height: 44,
    heightOptions: [0],
    hitboxInset: { top: 5, right: 5, bottom: 0, left: 5 },
    bobAmplitude: 0,
    bobSpeed: 0,
  },
  {
    id: "tech_crate",
    kind: "ground",
    label: "Caixa Tecnológica",
    width: 44,
    height: 44,
    heightOptions: [0],
    hitboxInset: { top: 4, right: 4, bottom: 0, left: 4 },
    bobAmplitude: 0,
    bobSpeed: 0,
  },
];

/**
 * Aerial obstacles support two tactical altitudes:
 * - Low/Mid (~34–46px above ground): threatens standing runner -> jump over!
 * - High (~104–110px above ground): standing runner passes safely underneath!
 */
export const AERIAL_OBSTACLE_BLUEPRINTS: PixelRunObstacleBlueprint[] = [
  {
    id: "drone",
    kind: "aerial",
    label: "Drone Patrulha",
    width: 54,
    height: 30,
    heightOptions: [42, 106],
    hitboxInset: { top: 6, right: 6, bottom: 6, left: 6 },
    bobAmplitude: 3,
    bobSpeed: 5.5,
  },
  {
    id: "flying_sensor",
    kind: "aerial",
    label: "Sensor Voador",
    width: 42,
    height: 34,
    heightOptions: [34, 104],
    hitboxInset: { top: 5, right: 5, bottom: 5, left: 5 },
    bobAmplitude: 3.5,
    bobSpeed: 4.8,
  },
  {
    id: "tech_robot",
    kind: "aerial",
    label: "Robô Tecnológico",
    width: 48,
    height: 40,
    heightOptions: [44, 108],
    hitboxInset: { top: 5, right: 6, bottom: 5, left: 6 },
    bobAmplitude: 2.5,
    bobSpeed: 6.2,
  },
];

export const ALL_OBSTACLE_BLUEPRINTS: PixelRunObstacleBlueprint[] = [
  ...GROUND_OBSTACLE_BLUEPRINTS,
  ...AERIAL_OBSTACLE_BLUEPRINTS,
];

export interface ObstacleSpawnerState {
  nextId: number;
  distanceUntilNextSpawn: number;
  lastSpawnedWidth: number;
}

export function createObstacleSpawner(): ObstacleSpawnerState {
  return {
    nextId: 1,
    distanceUntilNextSpawn: 340,
    lastSpawnedWidth: 0,
  };
}

/**
 * Computes a guaranteed jumpable distance between consecutive obstacles
 * that tightens progressively as distance grows without ever creating impossible walls.
 */
export function computeNextSpawnGap(
  speed: number,
  distanceMeters: number,
  lastObstacleWidth: number,
  rng: () => number = Math.random
): number {
  // Player jump air time ~ 0.707s; ensuring >= 0.74s * speed + obstacleWidth guarantees recovery room
  const safeMinGap = Math.max(245, speed * 0.74 + lastObstacleWidth);
  const difficultyFactor = Math.min(1, distanceMeters / 550);
  const extraWindow = (1 - difficultyFactor * 0.52) * 210;
  return safeMinGap + 45 + rng() * extraWindow;
}

export function pickRandomObstacleBlueprint(
  distanceMeters: number,
  rng: () => number = Math.random
): PixelRunObstacleBlueprint {
  // Warm-up on ground obstacles during first 25m, then gradually ramp aerial frequency up to ~40%
  const aerialChance =
    distanceMeters < 25 ? 0 : Math.min(0.4, 0.22 + (distanceMeters - 25) / 600);

  const pool =
    rng() < aerialChance ? AERIAL_OBSTACLE_BLUEPRINTS : GROUND_OBSTACLE_BLUEPRINTS;
  const idx = Math.floor(rng() * pool.length);
  return pool[Math.min(pool.length - 1, idx)];
}

export function spawnObstacleFromBlueprint(
  blueprint: PixelRunObstacleBlueprint,
  id: number,
  spawnX: number = PIXEL_RUN_ENGINE_CONFIG.stageWidth + 24,
  rng: () => number = Math.random
): PixelRunObstacleInstance {
  const heightIdx = Math.floor(rng() * blueprint.heightOptions.length);
  const heightAboveGround =
    blueprint.heightOptions[Math.min(blueprint.heightOptions.length - 1, heightIdx)];

  return {
    id,
    kind: blueprint.id,
    category: blueprint.kind,
    label: blueprint.label,
    x: spawnX,
    heightAboveGround,
    width: blueprint.width,
    height: blueprint.height,
    hitboxInset: blueprint.hitboxInset,
    bobAmplitude: blueprint.bobAmplitude,
    bobSpeed: blueprint.bobSpeed,
    bobPhase: rng() * Math.PI * 2,
  };
}

export function stepObstacles(
  obstacles: PixelRunObstacleInstance[],
  spawner: ObstacleSpawnerState,
  speed: number,
  distanceMeters: number,
  dt: number,
  rng: () => number = Math.random
): PixelRunObstacleInstance[] {
  const travel = speed * dt;

  // Move existing obstacles right-to-left and cull off-screen items
  const remaining: PixelRunObstacleInstance[] = [];
  for (const obs of obstacles) {
    obs.x -= travel;
    if (obs.x + obs.width > -40) {
      remaining.push(obs);
    }
  }

  // Advance spawn countdown
  spawner.distanceUntilNextSpawn -= travel;
  if (spawner.distanceUntilNextSpawn <= 0) {
    const blueprint = pickRandomObstacleBlueprint(distanceMeters, rng);
    const created = spawnObstacleFromBlueprint(
      blueprint,
      spawner.nextId++,
      PIXEL_RUN_ENGINE_CONFIG.stageWidth + 28,
      rng
    );
    remaining.push(created);
    spawner.lastSpawnedWidth = created.width;
    spawner.distanceUntilNextSpawn = computeNextSpawnGap(
      speed,
      distanceMeters,
      created.width,
      rng
    );
  }

  return remaining;
}
