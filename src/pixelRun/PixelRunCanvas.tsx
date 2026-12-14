import React, { useCallback, useEffect, useRef } from "react";
import { PIXEL_RUN_CHARACTERS, PIXEL_RUN_ENGINE_CONFIG } from "./constants";
import { checkPlayerObstacleCollision } from "./collision";
import {
  createObstacleSpawner,
  ObstacleSpawnerState,
  stepObstacles,
} from "./obstacles";
import {
  createInitialPlayerState,
  stepPlayerPhysics,
  triggerPlayerJump,
} from "./physics";
import { renderPixelRunFrame } from "./renderer";
import { advanceScoreDistance, computeSpeedForDistance } from "./scoring";
import { getCharacterHighScore, saveCharacterHighScore } from "./storage";
import {
  PixelRunCharacterId,
  PixelRunDustParticle,
  PixelRunGamePhase,
  PixelRunObstacleInstance,
  PixelRunPlayerPhysicsState,
  PixelRunScoreUpdate,
} from "./types";

interface PixelRunCanvasProps {
  characterId: PixelRunCharacterId;
  gamePhase: PixelRunGamePhase;
  runSessionId: number;
  onPhaseChange: (phase: PixelRunGamePhase) => void;
  onScoreUpdate: (update: PixelRunScoreUpdate) => void;
}

export default function PixelRunCanvas({
  characterId,
  gamePhase,
  runSessionId,
  onPhaseChange,
  onScoreUpdate,
}: PixelRunCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const imageCacheRef = useRef<Partial<Record<PixelRunCharacterId, HTMLImageElement>>>({});

  // Mutable simulation refs (prevents multiple RAF loops and avoids 60fps React state thrashing)
  const phaseRef = useRef<PixelRunGamePhase>(gamePhase);
  const characterIdRef = useRef<PixelRunCharacterId>(characterId);
  const playerRef = useRef<PixelRunPlayerPhysicsState>(createInitialPlayerState());
  const obstaclesRef = useRef<PixelRunObstacleInstance[]>([]);
  const spawnerRef = useRef<ObstacleSpawnerState>(createObstacleSpawner());
  const particlesRef = useRef<PixelRunDustParticle[]>([]);
  const distanceMetersRef = useRef<number>(0);
  const durationSecondsRef = useRef<number>(0);
  const lastReportedScoreRef = useRef<number>(-1);
  const speedRef = useRef<number>(PIXEL_RUN_ENGINE_CONFIG.baseSpeed);
  const worldScrollRef = useRef<number>(0);
  const elapsedTimeRef = useRef<number>(0);
  const highScoreRef = useRef<number>(getCharacterHighScore(characterId));
  const isNewRecordRef = useRef<boolean>(false);

  const onPhaseChangeRef = useRef(onPhaseChange);
  const onScoreUpdateRef = useRef(onScoreUpdate);
  onPhaseChangeRef.current = onPhaseChange;
  onScoreUpdateRef.current = onScoreUpdate;

  // Keep refs synced with props
  useEffect(() => {
    phaseRef.current = gamePhase;
  }, [gamePhase]);

  useEffect(() => {
    characterIdRef.current = characterId;
    highScoreRef.current = getCharacterHighScore(characterId);
  }, [characterId]);

  // Preload official transparent character PNGs cleanly
  useEffect(() => {
    for (const char of PIXEL_RUN_CHARACTERS) {
      if (!imageCacheRef.current[char.id]) {
        const img = new Image();
        img.src = char.officialAssetPath;
        imageCacheRef.current[char.id] = img;
      }
    }
  }, []);

  const spawnJumpOrStepDust = useCallback((count: number, burstUp: boolean) => {
    const p = playerRef.current;
    const baseY = PIXEL_RUN_ENGINE_CONFIG.groundY - 4;
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x: p.x + 14 + Math.random() * 18,
        y: baseY - Math.random() * 6,
        vx: -80 - Math.random() * 110,
        vy: burstUp ? -30 - Math.random() * 65 : -10 - Math.random() * 35,
        size: Math.random() > 0.5 ? 6 : 4,
        life: 0.28 + Math.random() * 0.14,
        maxLife: 0.42,
        color: Math.random() > 0.35 ? "#A3FF12" : "#39E75F",
      });
    }
  }, []);

  // Reset engine cleanly whenever a new session starts or character changes
  useEffect(() => {
    playerRef.current = createInitialPlayerState();
    obstaclesRef.current = [];
    spawnerRef.current = createObstacleSpawner();
    particlesRef.current = [];
    distanceMetersRef.current = 0;
    durationSecondsRef.current = 0;
    lastReportedScoreRef.current = 0;
    speedRef.current = PIXEL_RUN_ENGINE_CONFIG.baseSpeed;
    worldScrollRef.current = 0;
    elapsedTimeRef.current = 0;
    isNewRecordRef.current = false;
    highScoreRef.current = getCharacterHighScore(characterId);

    onScoreUpdateRef.current({
      score: 0,
      distanceMeters: 0,
      durationSeconds: 0,
      speed: PIXEL_RUN_ENGINE_CONFIG.baseSpeed,
      gamePhase: phaseRef.current,
      highScore: highScoreRef.current,
      isNewRecord: false,
    });
  }, [runSessionId, characterId]);

  const handleJump = useCallback(() => {
    if (phaseRef.current !== "RUNNING") return;
    if (triggerPlayerJump(playerRef.current)) {
      spawnJumpOrStepDust(5, true);
    }
  }, [spawnJumpOrStepDust]);

  // Keyboard controls: Space to jump, Escape to toggle pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key === " ") {
        if (phaseRef.current === "RUNNING") {
          e.preventDefault();
          handleJump();
        }
      } else if (e.code === "Escape") {
        if (phaseRef.current === "RUNNING") {
          e.preventDefault();
          onPhaseChangeRef.current("PAUSED");
        } else if (phaseRef.current === "PAUSED") {
          e.preventDefault();
          onPhaseChangeRef.current("RUNNING");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleJump]);

  // Single guaranteed requestAnimationFrame loop with delta-time
  useEffect(() => {
    let lastTimestamp = performance.now();
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;

      const rawDt = (now - lastTimestamp) / 1000;
      lastTimestamp = now;
      const dt = Math.max(
        0,
        Math.min(rawDt, PIXEL_RUN_ENGINE_CONFIG.maxDeltaSeconds)
      );

      const currentPhase = phaseRef.current;
      const activeChar = characterIdRef.current;

      if (currentPhase === "READY") {
        // Gentle idle breathe before user clicks INICIAR PARTIDA
        elapsedTimeRef.current += dt;
      } else if (currentPhase === "RUNNING") {
        elapsedTimeRef.current += dt;
        durationSecondsRef.current += dt;

        // 1. Progressive Speed & Distance / Score (1 meter = 1 point)
        const speed = computeSpeedForDistance(distanceMetersRef.current);
        speedRef.current = speed;
        worldScrollRef.current += speed * dt;

        const { distanceMeters, score } = advanceScoreDistance(
          distanceMetersRef.current,
          speed,
          dt
        );
        distanceMetersRef.current = distanceMeters;

        // 2. Player Jump / Gravity / Landing Physics
        const { landedThisFrame } = stepPlayerPhysics(playerRef.current, dt);
        if (landedThisFrame) {
          spawnJumpOrStepDust(4, false);
        } else if (
          playerRef.current.isGrounded &&
          playerRef.current.stepDustTimer >= 0.18
        ) {
          playerRef.current.stepDustTimer = 0;
          spawnJumpOrStepDust(2, false);
        }

        // 3. Obstacles Movement & Adaptive Spawning
        obstaclesRef.current = stepObstacles(
          obstaclesRef.current,
          spawnerRef.current,
          speed,
          distanceMeters,
          dt
        );

        // 4. Update Dust Particles
        particlesRef.current = particlesRef.current.filter((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          return p.life > 0;
        });

        // 5. Sprite-Accurate Collision Check
        const hit = obstaclesRef.current.some((obs) =>
          checkPlayerObstacleCollision(
            playerRef.current,
            activeChar,
            obs,
            elapsedTimeRef.current
          )
        );

        if (hit) {
          phaseRef.current = "GAME_OVER";
          const finalScore = Math.floor(distanceMetersRef.current);
          const recordResult = saveCharacterHighScore(activeChar, finalScore);
          highScoreRef.current = recordResult.highScore;
          isNewRecordRef.current = recordResult.isNewRecord;

          onScoreUpdateRef.current({
            score: finalScore,
            distanceMeters: finalScore,
            durationSeconds: durationSecondsRef.current,
            speed,
            gamePhase: "GAME_OVER",
            highScore: recordResult.highScore,
            isNewRecord: recordResult.isNewRecord,
          });
          onPhaseChangeRef.current("GAME_OVER");
        } else if (score !== lastReportedScoreRef.current) {
          lastReportedScoreRef.current = score;
          onScoreUpdateRef.current({
            score,
            distanceMeters: score,
            durationSeconds: durationSecondsRef.current,
            speed,
            gamePhase: "RUNNING",
            highScore: Math.max(highScoreRef.current, score),
            isNewRecord: score > highScoreRef.current,
          });
        }
      }

      // Render Canvas Frame (PAUSED and GAME_OVER freeze cleanly in place)
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          renderPixelRunFrame({
            ctx,
            characterId: activeChar,
            characterImage: imageCacheRef.current[activeChar] || null,
            player: playerRef.current,
            obstacles: obstaclesRef.current,
            particles: particlesRef.current,
            worldScrollPx: worldScrollRef.current,
            elapsedTime: elapsedTimeRef.current,
            gamePhase: phaseRef.current,
          });
        }
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [spawnJumpOrStepDust]);

  const handlePointerJump = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== "RUNNING") return;
    e.preventDefault();
    handleJump();
  };

  return (
    <canvas
      ref={canvasRef}
      width={PIXEL_RUN_ENGINE_CONFIG.stageWidth}
      height={PIXEL_RUN_ENGINE_CONFIG.stageHeight}
      onPointerDown={handlePointerJump}
      className="pixel-art block w-full h-full touch-manipulation select-none cursor-pointer"
      aria-label="Área do jogo Pixel Run — Clique ou toque para pular"
    />
  );
}
