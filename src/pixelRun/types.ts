export type PixelRunScreen = "title" | "identify" | "arena" | "leaderboard";

export type PixelRunCharacterId = "wit" | "maker";

export type PixelRunUnit =
  | "Maker São Roque"
  | "Maker Barueri"
  | "Maker Santana"
  | "WIT";

export type PixelRunRunnerAction = "idle" | "run" | "jump" | "gameover";

export type PixelRunGamePhase =
  | "TITLE_MENU"
  | "CHARACTER_SELECT"
  | "READY"
  | "RUNNING"
  | "PAUSED"
  | "GAME_OVER";

export type PixelRunGroundObstacleKind =
  | "rock"
  | "log"
  | "bush"
  | "stump"
  | "tech_crate";

export type PixelRunAerialObstacleKind =
  | "drone"
  | "flying_sensor"
  | "tech_robot";

export type PixelRunObstacleKind =
  | PixelRunGroundObstacleKind
  | PixelRunAerialObstacleKind;

export interface PixelRunAnimationSpec {
  idleFrames: number;
  runFrames: number;
  jumpFrame: number;
}

export interface PixelRunCharacter {
  id: PixelRunCharacterId;
  name: string;
  role: string;
  description: string;
  officialAssetPath: string;
  accentHex: string;
  badgeText: string;
  animationSpec: PixelRunAnimationSpec;
}

export interface PixelRunUnitMeta {
  id: PixelRunUnit;
  shortCode: string;
  label: PixelRunUnit;
  accentHex: string;
}

export interface PixelRunParticipantProfile {
  participantName: string;
  participantKey: string;
  unit: PixelRunUnit;
  characterId: PixelRunCharacterId;
}

export interface PixelRunMatchRecord {
  matchId: string;
  participantKey: string;
  participantName: string;
  unit: PixelRunUnit;
  characterId: PixelRunCharacterId;
  score: number;
  distanceMeters: number;
  durationSeconds: number;
  playedAtMs: number;
}

export interface PixelRunPlayerBestRecord {
  playerId: string;
  participantName: string;
  unit: PixelRunUnit;
  bestScore: number;
  bestDistanceMeters: number;
  bestCharacterId: PixelRunCharacterId;
  matchesPlayed: number;
  lastMatchId: string;
  updatedAtMs: number;
}

export interface PixelRunIndividualEntry {
  rank: number;
  playerId: string;
  participantName: string;
  unit: PixelRunUnit;
  characterId: PixelRunCharacterId;
  score: number;
  distanceMeters: number;
  matchesPlayed: number;
}

export interface PixelRunUnitStanding {
  rank: number;
  unit: PixelRunUnit;
  totalAccumulatedScore: number;
  participantCount: number;
  bestIndividualScore: number;
  bestIndividualPlayerName: string | null;
}

export interface PixelRunRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PixelRunHitboxInset {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface PixelRunObstacleBlueprint {
  id: PixelRunObstacleKind;
  kind: "ground" | "aerial";
  label: string;
  width: number;
  height: number;
  heightOptions: number[];
  hitboxInset: PixelRunHitboxInset;
  bobAmplitude: number;
  bobSpeed: number;
}

export interface PixelRunObstacleInstance {
  id: number;
  kind: PixelRunObstacleKind;
  category: "ground" | "aerial";
  label: string;
  x: number;
  heightAboveGround: number;
  width: number;
  height: number;
  hitboxInset: PixelRunHitboxInset;
  bobAmplitude: number;
  bobSpeed: number;
  bobPhase: number;
}

export interface PixelRunPlayerPhysicsState {
  x: number;
  yAboveGround: number;
  vy: number;
  isGrounded: boolean;
  runCycleTime: number;
  stepDustTimer: number;
}

export interface PixelRunDustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface PixelRunEngineConfig {
  stageWidth: number;
  stageHeight: number;
  groundY: number;
  groundHeightPercent: number;
  playerLeftPercent: number;
  playerX: number;
  gravity: number;
  jumpVelocity: number;
  baseSpeed: number;
  maxSpeed: number;
  speedRampPerMeter: number;
  pixelsPerMeter: number;
  maxDeltaSeconds: number;
}

export interface PixelRunScoreUpdate {
  score: number;
  distanceMeters: number;
  durationSeconds: number;
  speed: number;
  gamePhase: PixelRunGamePhase;
  highScore: number;
  isNewRecord: boolean;
}
