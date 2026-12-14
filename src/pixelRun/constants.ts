import {
  PixelRunCharacter,
  PixelRunEngineConfig,
  PixelRunUnitMeta,
} from "./types";

export const PIXEL_RUN_STORAGE_KEYS = {
  lastCharacter: "raizes_pixel_run_character",
  lastParticipantProfile: "raizes_pixel_run_participant_profile",
  highScoreByCharacter: {
    wit: "raizes_pixel_run_highscore_wit",
    maker: "raizes_pixel_run_highscore_maker",
  },
} as const;

export const PIXEL_RUN_UNITS: PixelRunUnitMeta[] = [
  {
    id: "Maker São Roque",
    shortCode: "maker_sr",
    label: "Maker São Roque",
    accentHex: "#A3FF12",
  },
  {
    id: "Maker Barueri",
    shortCode: "maker_barueri",
    label: "Maker Barueri",
    accentHex: "#39E75F",
  },
  {
    id: "Maker Santana",
    shortCode: "maker_santana",
    label: "Maker Santana",
    accentHex: "#FACC15",
  },
  {
    id: "WIT",
    shortCode: "wit",
    label: "WIT",
    accentHex: "#00D9FF",
  },
];

export const PIXEL_RUN_CHARACTERS: PixelRunCharacter[] = [
  {
    id: "wit",
    name: "WIT",
    role: "Explorador Tecnológico",
    description:
      "Pronto para percorrer trilhas da floresta digital desviando de sensores e drones.",
    officialAssetPath: "/assets/pixel-run/wit.png",
    accentHex: "#00D9FF",
    badgeText: "PERSONAGEM 01",
    animationSpec: {
      idleFrames: 2,
      runFrames: 4,
      jumpFrame: 1,
    },
  },
  {
    id: "maker",
    name: "MAKER",
    role: "Construtora Ecológica",
    description:
      "Especialista em tecnologia sustentável preparada para superar obstáculos na mata.",
    officialAssetPath: "/assets/pixel-run/maker.png",
    accentHex: "#A3FF12",
    badgeText: "PERSONAGEM 02",
    animationSpec: {
      idleFrames: 2,
      runFrames: 4,
      jumpFrame: 1,
    },
  },
];

export const PIXEL_RUN_STAGE = {
  width: 960,
  height: 420,
  groundY: 336,
  playerX: 88,
} as const;

export const PIXEL_RUN_ENGINE_CONFIG: PixelRunEngineConfig = {
  stageWidth: PIXEL_RUN_STAGE.width,
  stageHeight: PIXEL_RUN_STAGE.height,
  groundY: PIXEL_RUN_STAGE.groundY,
  groundHeightPercent: 20,
  playerLeftPercent: 9.2,
  playerX: PIXEL_RUN_STAGE.playerX,
  gravity: 1980,
  jumpVelocity: 700,
  baseSpeed: 320,
  maxSpeed: 680,
  speedRampPerMeter: 0.55,
  pixelsPerMeter: 32,
  maxDeltaSeconds: 0.05,
};
