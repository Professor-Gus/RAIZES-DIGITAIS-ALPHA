import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  PixelArrowRightIcon,
  PixelChipIcon,
  PixelDroneIcon,
  PixelLeafIcon,
  PixelLoader,
  PixelPlayIcon,
  PixelResetIcon,
  PixelTreeIcon,
} from "../components/PixelIcons";
import { RAIZES_LOGO_SRC } from "../App";
import { testFirestoreConnection } from "../firebase";
import {
  PIXEL_RUN_CHARACTERS,
  PIXEL_RUN_ENGINE_CONFIG,
  PIXEL_RUN_STORAGE_KEYS,
} from "./constants";
import {
  createMatchSessionId,
  fetchSharedLeaderboardData,
  submitPixelRunMatch,
  subscribeSharedLeaderboard,
} from "./leaderboardService";
import PixelRunCanvas from "./PixelRunCanvas";
import PixelRunIdentifyScreen from "./PixelRunIdentifyScreen";
import PixelRunLeaderboardScreen from "./PixelRunLeaderboardScreen";
import PixelRunLogo from "./PixelRunLogo";
import PixelRunSceneBg from "./PixelRunSceneBg";
import {
  computeIndividualRanking,
  findParticipantRank,
  isValidPixelRunCharacter,
  isValidPixelRunUnit,
  normalizeParticipantName,
} from "./ranking";
import {
  PixelRunCharacter,
  PixelRunGamePhase,
  PixelRunMatchRecord,
  PixelRunParticipantProfile,
  PixelRunPlayerBestRecord,
  PixelRunScoreUpdate,
  PixelRunScreen,
} from "./types";

interface PixelRunModuleProps {
  onBack: () => void;
}

function loadSavedDraftProfile(): PixelRunParticipantProfile | null {
  try {
    const raw = localStorage.getItem(
      PIXEL_RUN_STORAGE_KEYS.lastParticipantProfile
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PixelRunParticipantProfile>;
    const cleanName = normalizeParticipantName(parsed.participantName || "");
    if (
      cleanName.length >= 2 &&
      isValidPixelRunUnit(parsed.unit) &&
      isValidPixelRunCharacter(parsed.characterId) &&
      typeof parsed.participantKey === "string"
    ) {
      return {
        participantName: cleanName,
        participantKey: parsed.participantKey,
        unit: parsed.unit,
        characterId: parsed.characterId,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export default function PixelRunModule({ onBack }: PixelRunModuleProps) {
  const [screen, setScreen] = useState<PixelRunScreen>("title");
  const [participantProfile, setParticipantProfile] =
    useState<PixelRunParticipantProfile | null>(() => loadSavedDraftProfile());
  const [hasConfirmedIdentification, setHasConfirmedIdentification] =
    useState<boolean>(false);

  const [gamePhase, setGamePhase] = useState<PixelRunGamePhase>("TITLE_MENU");
  const [runSessionId, setRunSessionId] = useState<number>(1);
  const activeMatchIdRef = useRef<string>(createMatchSessionId());
  const submittedMatchIdRef = useRef<string | null>(null);

  const [score, setScore] = useState<number>(0);
  const [distanceMeters, setDistanceMeters] = useState<number>(0);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [personalBest, setPersonalBest] = useState<number>(0);
  const [isNewPersonalRecord, setIsNewPersonalRecord] =
    useState<boolean>(false);
  const [globalRankOnResult, setGlobalRankOnResult] = useState<number | null>(
    null
  );
  const [submissionStatus, setSubmissionStatus] = useState<
    "idle" | "submitting" | "saved" | "error"
  >("idle");
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Shared Firebase Firestore leaderboard state
  const [sharedPlayers, setSharedPlayers] = useState<PixelRunPlayerBestRecord[]>([]);
  const [sharedMatches, setSharedMatches] = useState<PixelRunMatchRecord[]>([]);
  const [isLoadingBoard, setIsLoadingBoard] = useState<boolean>(true);
  const [dbConnected, setDbConnected] = useState<boolean>(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  const selectedCharacter: PixelRunCharacter | null = useMemo(() => {
    if (!participantProfile) return null;
    return (
      PIXEL_RUN_CHARACTERS.find((c) => c.id === participantProfile.characterId) ||
      null
    );
  }, [participantProfile]);

  // Startup connection check & real-time Firestore subscription
  useEffect(() => {
    let active = true;
    testFirestoreConnection().then((res) => {
      if (!active) return;
      setDbConnected(res.connected);
      if (!res.connected && res.errorMessage) {
        setSyncError(res.errorMessage);
      }
    });

    const unsubscribe = subscribeSharedLeaderboard(
      ({ players, matches }) => {
        if (!active) return;
        setSharedPlayers(players);
        setSharedMatches(matches);
        setIsLoadingBoard(false);
        setDbConnected(true);
        setSyncError(null);
      },
      (errMsg) => {
        if (!active) return;
        setIsLoadingBoard(false);
        setSyncError(errMsg);
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Sync participant's centralized personal best whenever sharedPlayers updates
  useEffect(() => {
    if (!participantProfile) return;
    const match = sharedPlayers.find(
      (p) => p.playerId === participantProfile.participantKey
    );
    if (match) {
      setPersonalBest((prev) => Math.max(prev, match.bestScore));
    }
  }, [sharedPlayers, participantProfile]);

  const blurActiveButton = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleRefreshLeaderboard = async () => {
    setIsLoadingBoard(true);
    try {
      const data = await fetchSharedLeaderboardData();
      setSharedPlayers(data.players);
      setSharedMatches(data.matches);
      setDbConnected(true);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error
          ? err.message
          : "Não foi possível atualizar os dados compartilhados."
      );
    } finally {
      setIsLoadingBoard(false);
    }
  };

  const handleOpenIdentify = () => {
    setScreen("identify");
    setGamePhase("CHARACTER_SELECT");
  };

  const handleOpenLeaderboard = () => {
    setScreen("leaderboard");
    if (gamePhase === "RUNNING") {
      setGamePhase("PAUSED");
    }
  };

  const handleReturnToTitle = () => {
    setScreen("title");
    setGamePhase("TITLE_MENU");
  };

  const handleConfirmIdentification = (profile: PixelRunParticipantProfile) => {
    setParticipantProfile(profile);
    setHasConfirmedIdentification(true);
    try {
      localStorage.setItem(
        PIXEL_RUN_STORAGE_KEYS.lastParticipantProfile,
        JSON.stringify(profile)
      );
      localStorage.setItem(
        PIXEL_RUN_STORAGE_KEYS.lastCharacter,
        profile.characterId
      );
    } catch {
      // Ignore draft save failure
    }

    const existingCloudRecord = sharedPlayers.find(
      (p) => p.playerId === profile.participantKey
    );
    setPersonalBest(existingCloudRecord ? existingCloudRecord.bestScore : 0);
    setScore(0);
    setDistanceMeters(0);
    setDurationSeconds(0);
    setIsNewPersonalRecord(false);
    setGlobalRankOnResult(null);
    setSubmissionStatus("idle");
    setSubmissionError(null);
    submittedMatchIdRef.current = null;
    activeMatchIdRef.current = createMatchSessionId();
    setRunSessionId((prev) => prev + 1);
    setScreen("arena");
    setGamePhase("READY");
  };

  const handleStartMatch = () => {
    if (!hasConfirmedIdentification || !participantProfile) {
      handleOpenIdentify();
      return;
    }
    blurActiveButton();
    setScore(0);
    setDistanceMeters(0);
    setDurationSeconds(0);
    setIsNewPersonalRecord(false);
    setGlobalRankOnResult(null);
    setSubmissionStatus("idle");
    setSubmissionError(null);
    submittedMatchIdRef.current = null;
    activeMatchIdRef.current = createMatchSessionId();
    setRunSessionId((prev) => prev + 1);
    setGamePhase("RUNNING");
  };

  const handleRestartMatch = () => {
    if (!hasConfirmedIdentification || !participantProfile) {
      handleOpenIdentify();
      return;
    }
    blurActiveButton();
    setScore(0);
    setDistanceMeters(0);
    setDurationSeconds(0);
    setIsNewPersonalRecord(false);
    setGlobalRankOnResult(null);
    setSubmissionStatus("idle");
    setSubmissionError(null);
    submittedMatchIdRef.current = null;
    activeMatchIdRef.current = createMatchSessionId();
    setRunSessionId((prev) => prev + 1);
    setGamePhase("RUNNING");
  };

  const handleTogglePause = () => {
    blurActiveButton();
    if (gamePhase === "RUNNING") {
      setGamePhase("PAUSED");
    } else if (gamePhase === "PAUSED") {
      setGamePhase("RUNNING");
    }
  };

  const persistMatchToFirestore = useCallback(
    async (
      matchId: string,
      profile: PixelRunParticipantProfile,
      finalScore: number,
      finalDistance: number,
      finalDuration: number
    ) => {
      if (submittedMatchIdRef.current === matchId) return;
      submittedMatchIdRef.current = matchId;
      setSubmissionStatus("submitting");
      setSubmissionError(null);

      const res = await submitPixelRunMatch({
        matchId,
        participantName: profile.participantName,
        unit: profile.unit,
        characterId: profile.characterId,
        score: finalScore,
        distanceMeters: finalDistance,
        durationSeconds: finalDuration,
      });

      if (res.saved && res.syncedToDatabase) {
        setSubmissionStatus("saved");
        setPersonalBest((prev) => Math.max(prev, res.bestScore));
        setIsNewPersonalRecord(res.isNewPersonalRecord);
        if (res.globalRank !== null) {
          setGlobalRankOnResult(res.globalRank);
        } else {
          const fallbackRank = findParticipantRank(
            computeIndividualRanking(sharedPlayers, sharedMatches),
            res.playerId
          );
          setGlobalRankOnResult(fallbackRank);
        }
      } else {
        submittedMatchIdRef.current = null;
        setSubmissionStatus("error");
        setSubmissionError(
          res.errorMessage ||
            "Não foi possível enviar a pontuação ao banco compartilhado."
        );
      }
    },
    [sharedPlayers, sharedMatches]
  );

  const handleScoreUpdate = useCallback(
    (update: PixelRunScoreUpdate) => {
      setScore(update.score);
      setDistanceMeters(update.distanceMeters);
      setDurationSeconds(update.durationSeconds);

      if (update.gamePhase === "GAME_OVER" && participantProfile) {
        const matchId = activeMatchIdRef.current;
        void persistMatchToFirestore(
          matchId,
          participantProfile,
          update.score,
          update.distanceMeters,
          update.durationSeconds
        );
      }
    },
    [participantProfile, persistMatchToFirestore]
  );

  return (
    <div
      className="w-full max-w-6xl mx-auto my-auto animate-fade-in select-none"
      data-pixel-run-phase={gamePhase}
    >
      {/* Outer Stepped Pixel Frame */}
      <div className="relative bg-[#022B1D]/95 pixel-panel p-4 sm:p-6 md:p-7 overflow-hidden pixel-dither-bg">
        {/* Stepped Pixel Corner Accents */}
        <span
          className="absolute top-0 left-0 w-4 h-4 bg-[#00D9FF] pointer-events-none z-20"
          aria-hidden="true"
        />
        <span
          className="absolute top-0 right-0 w-4 h-4 bg-[#A3FF12] pointer-events-none z-20"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-0 left-0 w-4 h-4 bg-[#39E75F] pointer-events-none z-20"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-0 right-0 w-4 h-4 bg-[#00D9FF] pointer-events-none z-20"
          aria-hidden="true"
        />

        {/* Top Bar inside Pixel Run Module */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#168447] pb-3.5 mb-5">
          <div className="flex items-center gap-3">
            <img
              src={RAIZES_LOGO_SRC}
              alt="Logo Raízes Digitais"
              referrerPolicy="no-referrer"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain bg-transparent border-0 shadow-none pixel-art shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-display font-bold text-base sm:text-xl text-white uppercase tracking-wide leading-none">
                <span className="text-[#A3FF12]">PIXEL RUN</span>{" "}
                <span className="text-[#00D9FF]">·</span> RAÍZES DIGITAIS
              </span>
              <span className="text-xs font-display text-[#00D9FF] mt-1 leading-none">
                {screen === "title"
                  ? "Tela Inicial · Floresta Digital 8/16-bit"
                  : screen === "identify"
                  ? "Identificação · Nome, Unidade e Personagem"
                  : screen === "leaderboard"
                  ? "Placar Geral · Ranking Individual e por Unidade"
                  : gamePhase === "RUNNING"
                  ? `Em Corrida · ${participantProfile?.participantName || ""} (${participantProfile?.unit || ""})`
                  : gamePhase === "PAUSED"
                  ? `Jogo Pausado · ${participantProfile?.participantName || ""}`
                  : gamePhase === "GAME_OVER"
                  ? `Resultado Final · ${participantProfile?.participantName || ""}`
                  : `Arena Pronta · ${participantProfile?.participantName || ""}`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {screen !== "leaderboard" && (
              <button
                type="button"
                onClick={handleOpenLeaderboard}
                className="pixel-btn min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#A3FF12] text-[#A3FF12] hover:text-white font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
              >
                <PixelTreeIcon className="w-4 h-4 shrink-0" />
                <span>PLACAR GERAL</span>
              </button>
            )}

            {screen === "arena" && (
              <button
                type="button"
                onClick={handleOpenIdentify}
                className="pixel-btn min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#00D9FF] text-[#00D9FF] hover:text-white font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
              >
                <PixelResetIcon className="w-4 h-4 shrink-0" />
                <span>Trocar Participante</span>
              </button>
            )}

            {screen !== "title" && screen !== "arena" && (
              <button
                type="button"
                onClick={handleReturnToTitle}
                className="pixel-btn min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#00D9FF] text-[#00D9FF] hover:text-white font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
              >
                <span>Tela do Jogo</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBack}
              className="pixel-btn min-h-[40px] flex items-center gap-1.5 px-4 py-2 bg-[#022B1D] hover:bg-[#064E32] border-2 border-[#39E75F] hover:border-[#A3FF12] text-white hover:text-[#A3FF12] font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
            >
              <span>VOLTAR</span>
            </button>
          </div>
        </div>

        {/* ============================================================
            TELA 1: TELA INICIAL DO JOGO PIXEL RUN
           ============================================================ */}
        {screen === "title" && (
          <div className="relative z-10 flex flex-col gap-5 animate-fade-in">
            <div className="relative border-[3px] border-[#00D9FF] bg-[#011a11] overflow-hidden shadow-[0_0_0_2px_#022B1D,0_6px_0_#011a11]">
              <div className="relative min-h-[290px] sm:min-h-[340px] flex flex-col items-center justify-center">
                <div className="absolute inset-0">
                  <PixelRunSceneBg variant="title" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#022B1D]/85 via-[#022B1D]/40 to-[#022B1D]/55" />
                </div>

                <div className="relative z-10 flex flex-col items-center text-center px-4 py-7 sm:py-9 max-w-2xl">
                  <PixelRunLogo />

                  <p className="mt-4 text-sm sm:text-base text-white font-sans bg-[#022B1D]/90 border-2 border-[#39E75F] px-4 py-3 leading-relaxed shadow-[0_4px_0_#011a11]">
                    Corra pela floresta tropical tecnológica em Pixel Art, desvie
                    de sensores, troncos e drones e represente sua unidade no{" "}
                    <strong className="text-[#A3FF12]">Placar Geral</strong>!
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs font-display text-emerald-100 bg-[#022B1D]/90 border-2 border-[#168447] px-4 py-2">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <PixelTreeIcon className="w-4 h-4 shrink-0" />
                      <span>4 Unidades em Disputa</span>
                    </span>
                    <span className="text-[#00D9FF]" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <PixelDroneIcon className="w-4 h-4 shrink-0" />
                      <span>Drones &amp; Sensores</span>
                    </span>
                    <span className="text-[#00D9FF]" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <PixelChipIcon className="w-4 h-4 shrink-0" />
                      <span>Placar Compartilhado</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={handleOpenIdentify}
                className="pixel-btn-primary w-full sm:w-auto min-h-[54px] px-10 py-3.5 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display font-bold text-lg sm:text-xl uppercase tracking-wider border-[3px] border-[#A3FF12] cursor-pointer flex items-center justify-center gap-3 whitespace-nowrap leading-none"
              >
                <PixelPlayIcon className="w-5 h-5 shrink-0" />
                <span>INICIAR</span>
                <PixelArrowRightIcon className="w-5 h-5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleOpenLeaderboard}
                className="pixel-btn w-full sm:w-auto min-h-[54px] px-8 py-3.5 bg-[#064E32] hover:bg-[#168447] text-[#A3FF12] border-[3px] border-[#A3FF12] font-display font-bold text-base sm:text-lg uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap leading-none"
              >
                <PixelTreeIcon className="w-5 h-5 shrink-0" />
                <span>PLACAR GERAL</span>
              </button>

              <button
                type="button"
                onClick={onBack}
                className="pixel-btn w-full sm:w-auto min-h-[54px] px-8 py-3.5 bg-[#022B1D] hover:bg-[#064E32] text-white border-[3px] border-[#00D9FF] font-display font-bold text-base sm:text-lg uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap leading-none"
              >
                <span>VOLTAR</span>
              </button>
            </div>
          </div>
        )}

        {/* ============================================================
            TELA 2: IDENTIFICAÇÃO DO PARTICIPANTE (OBRIGATÓRIA)
           ============================================================ */}
        {screen === "identify" && (
          <PixelRunIdentifyScreen
            initialProfile={participantProfile}
            onConfirm={handleConfirmIdentification}
            onOpenLeaderboard={handleOpenLeaderboard}
            onBackToTitle={handleReturnToTitle}
            onBackToApp={onBack}
          />
        )}

        {/* ============================================================
            TELA 3: PLACAR GERAL PIXEL RUN (INDIVIDUAL + UNIDADES)
           ============================================================ */}
        {screen === "leaderboard" && (
          <PixelRunLeaderboardScreen
            players={sharedPlayers}
            matches={sharedMatches}
            isLoading={isLoadingBoard}
            isConnected={dbConnected}
            syncError={syncError}
            activePlayerKey={participantProfile?.participantKey || null}
            onRefresh={handleRefreshLeaderboard}
            onPlayNow={handleOpenIdentify}
            onBack={onBack}
          />
        )}

        {/* ============================================================
            TELA 4: ARENA PIXEL RUN – JOGO COMPLETO EM CANVAS
           ============================================================ */}
        {screen === "arena" &&
          hasConfirmedIdentification &&
          participantProfile &&
          selectedCharacter && (
            <div className="relative z-10 flex flex-col gap-4 animate-fade-in">
              {/* Top Game HUD: Participant, Unit, Character, Score, Distance, Personal Best & Pause */}
              <div className="bg-[#022B1D] border-[3px] border-[#39E75F] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-[0_4px_0_#011a11]">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 bg-[#064E32] border-2 flex items-center justify-center shrink-0 ${
                      selectedCharacter.id === "wit"
                        ? "border-[#00D9FF]"
                        : "border-[#A3FF12]"
                    }`}
                  >
                    <PixelLeafIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-display text-[#00D9FF] uppercase">
                      {participantProfile.unit} ·{" "}
                      <span
                        className={
                          selectedCharacter.id === "wit"
                            ? "text-[#00D9FF]"
                            : "text-[#A3FF12]"
                        }
                      >
                        {selectedCharacter.name}
                      </span>
                    </div>
                    <div className="font-display font-bold text-base sm:text-lg text-white leading-none">
                      {participantProfile.participantName}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-display tabular-nums">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-emerald-200/75 uppercase block">
                      Pontuação
                    </span>
                    <span
                      className="text-lg sm:text-xl font-bold text-white leading-none"
                      data-testid="pixel-run-score"
                    >
                      {String(score).padStart(5, "0")}
                    </span>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-emerald-200/75 uppercase block">
                      Distância
                    </span>
                    <span
                      className="text-lg sm:text-xl font-bold text-[#00D9FF] leading-none"
                      data-testid="pixel-run-distance"
                    >
                      {String(distanceMeters).padStart(4, "0")} m
                    </span>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-emerald-200/75 uppercase block">
                      Seu Melhor
                    </span>
                    <span
                      className="text-lg sm:text-xl font-bold text-[#A3FF12] leading-none"
                      data-testid="pixel-run-highscore"
                    >
                      {String(Math.max(personalBest, score)).padStart(5, "0")}
                    </span>
                  </div>

                  {(gamePhase === "RUNNING" || gamePhase === "PAUSED") && (
                    <button
                      type="button"
                      onClick={handleTogglePause}
                      className="pixel-btn min-h-[40px] px-3.5 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#00D9FF] text-[#00D9FF] hover:text-white font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                      aria-label={
                        gamePhase === "PAUSED" ? "Continuar jogo" : "Pausar jogo"
                      }
                    >
                      <span
                        className="inline-flex items-center gap-[3px]"
                        aria-hidden="true"
                      >
                        {gamePhase === "PAUSED" ? (
                          <PixelPlayIcon className="w-3.5 h-3.5" />
                        ) : (
                          <>
                            <span className="w-1.5 h-3.5 bg-current inline-block" />
                            <span className="w-1.5 h-3.5 bg-current inline-block" />
                          </>
                        )}
                      </span>
                      <span>
                        {gamePhase === "PAUSED" ? "CONTINUAR" : "PAUSAR"}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Interactive Canvas Endless Runner Stage */}
              <div
                className="relative w-full aspect-[16/7] min-h-[260px] sm:min-h-[340px] border-[3px] border-[#00D9FF] bg-[#011a11] overflow-hidden shadow-[0_0_0_2px_#022B1D,0_6px_0_#011a11]"
                data-ground-height-pct={
                  PIXEL_RUN_ENGINE_CONFIG.groundHeightPercent
                }
              >
                <PixelRunCanvas
                  characterId={selectedCharacter.id}
                  gamePhase={gamePhase}
                  runSessionId={runSessionId}
                  onPhaseChange={setGamePhase}
                  onScoreUpdate={handleScoreUpdate}
                />

                {/* READY OVERLAY */}
                {gamePhase === "READY" && (
                  <div className="absolute inset-0 z-30 bg-[#011a11]/60 flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-[#022B1D]/95 border-[3px] border-[#39E75F] p-4 sm:p-6 max-w-md w-full text-center shadow-[0_0_0_2px_#011a11,0_6px_0_#011a11] space-y-3">
                      <div className="text-xs font-display text-[#00D9FF] uppercase tracking-wider">
                        {participantProfile.participantName} ·{" "}
                        {participantProfile.unit}
                      </div>
                      <h3 className="font-display font-bold text-xl sm:text-2xl text-[#A3FF12] uppercase tracking-wide">
                        Pronto para Pontuar com {selectedCharacter.name}?
                      </h3>
                      <p className="text-xs sm:text-sm text-emerald-100/90 font-sans leading-relaxed">
                        Use <strong>ESPAÇO</strong>, <strong>CLIQUE</strong> ou{" "}
                        <strong>TOQUE</strong> na pista para pular. Ao final, sua
                        pontuação entra automaticamente no Placar Geral.
                      </p>
                      <button
                        type="button"
                        onClick={handleStartMatch}
                        className="pixel-btn-primary w-full min-h-[48px] px-6 py-3 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display font-bold text-base sm:text-lg uppercase tracking-wider border-[3px] border-[#A3FF12] cursor-pointer flex items-center justify-center gap-2.5 whitespace-nowrap leading-none"
                      >
                        <PixelPlayIcon className="w-5 h-5 shrink-0" />
                        <span>INICIAR PARTIDA</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* PAUSED OVERLAY */}
                {gamePhase === "PAUSED" && (
                  <div className="absolute inset-0 z-30 bg-[#011a11]/80 flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-[#022B1D] border-[3px] border-[#00D9FF] p-5 sm:p-6 max-w-sm w-full text-center shadow-[0_0_0_2px_#011a11,0_6px_0_#011a11] space-y-4">
                      <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#00D9FF] uppercase tracking-wider">
                        JOGO PAUSADO
                      </h3>
                      <div className="bg-[#064E32]/65 border-2 border-[#168447] px-3 py-2 flex items-center justify-around font-display tabular-nums text-xs sm:text-sm">
                        <div>
                          <span className="text-emerald-200/75 block text-[10px] uppercase">
                            Distância
                          </span>
                          <span className="text-white font-bold">
                            {distanceMeters} m
                          </span>
                        </div>
                        <div>
                          <span className="text-emerald-200/75 block text-[10px] uppercase">
                            Pontuação
                          </span>
                          <span className="text-[#A3FF12] font-bold">
                            {score}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <button
                          type="button"
                          onClick={handleTogglePause}
                          className="pixel-btn-primary flex-1 min-h-[46px] px-4 py-2.5 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display font-bold text-sm uppercase tracking-wider border-2 border-[#A3FF12] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          <PixelPlayIcon className="w-4 h-4 shrink-0" />
                          <span>CONTINUAR</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleOpenIdentify}
                          className="pixel-btn flex-1 min-h-[46px] px-4 py-2.5 bg-[#064E32] hover:bg-[#168447] text-white border-2 border-[#00D9FF] font-display font-bold text-sm uppercase tracking-wider cursor-pointer whitespace-nowrap"
                        >
                          SAIR
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* RESULT / GAME OVER OVERLAY */}
                {gamePhase === "GAME_OVER" && (
                  <div className="absolute inset-0 z-30 bg-[#011a11]/88 flex items-center justify-center p-2.5 sm:p-4 animate-fade-in overflow-y-auto">
                    <div className="bg-[#022B1D] border-[3px] border-[#39E75F] p-3.5 sm:p-5 max-w-xl w-full text-center shadow-[0_0_0_2px_#011a11,0_6px_0_#011a11] space-y-3 my-auto">
                      <div className="space-y-1">
                        {isNewPersonalRecord && score > 0 && (
                          <div className="inline-block bg-[#A3FF12] text-[#022B1D] px-3 py-0.5 font-display font-bold text-xs uppercase tracking-widest border-2 border-white">
                            NOVO RECORDE PESSOAL!
                          </div>
                        )}
                        <h3 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-wider text-glow-emerald">
                          GAME OVER
                        </h3>
                        <p className="text-xs sm:text-sm font-sans text-emerald-100">
                          <strong className="text-[#A3FF12]">
                            {participantProfile.participantName}
                          </strong>{" "}
                          · <span className="text-[#00D9FF]">{participantProfile.unit}</span>{" "}
                          · Personagem:{" "}
                          <strong
                            className={
                              selectedCharacter.id === "wit"
                                ? "text-[#00D9FF]"
                                : "text-[#A3FF12]"
                            }
                          >
                            {selectedCharacter.name}
                          </strong>
                        </p>
                      </div>

                      {/* Distance, Final Score & Global Ranking Position */}
                      <div className="grid grid-cols-3 gap-2 sm:gap-3 bg-[#064E32]/60 border-2 border-[#168447] p-2.5 font-display tabular-nums">
                        <div>
                          <span className="text-[10px] text-emerald-200/80 uppercase block">
                            Distância
                          </span>
                          <span className="text-base sm:text-xl font-bold text-[#00D9FF]">
                            {distanceMeters} m
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-emerald-200/80 uppercase block">
                            Pontuação Final
                          </span>
                          <span className="text-base sm:text-xl font-bold text-white">
                            {score}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-emerald-200/80 uppercase block">
                            Posição Ranking
                          </span>
                          <span className="text-base sm:text-xl font-bold text-[#A3FF12]">
                            {globalRankOnResult !== null
                              ? `${globalRankOnResult}º`
                              : submissionStatus === "submitting"
                              ? "..."
                              : "—"}
                          </span>
                        </div>
                      </div>

                      {/* Database Sync Feedback */}
                      {submissionStatus === "submitting" && (
                        <div className="flex justify-center">
                          <PixelLoader label="Registrando partida no placar compartilhado..." />
                        </div>
                      )}

                      {submissionStatus === "saved" && (
                        <p className="text-[11px] font-display text-[#39E75F] uppercase">
                          Partida registrada no banco compartilhado · Seu melhor:{" "}
                          {Math.max(personalBest, score)} pts
                        </p>
                      )}

                      {submissionStatus === "error" && (
                        <div className="bg-[#450A0A]/90 border border-[#EF4444] px-3 py-2 text-xs text-red-100 space-y-1.5">
                          <p>{submissionError}</p>
                          <button
                            type="button"
                            onClick={() =>
                              void persistMatchToFirestore(
                                activeMatchIdRef.current,
                                participantProfile,
                                score,
                                distanceMeters,
                                durationSeconds
                              )
                            }
                            className="px-3 py-1 bg-[#EF4444] text-white font-display font-bold text-[11px] uppercase cursor-pointer"
                          >
                            Tentar Enviar Novamente
                          </button>
                        </div>
                      )}

                      {/* Required Result Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleRestartMatch}
                          className="pixel-btn-primary flex-1 min-h-[44px] px-4 py-2 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display font-bold text-xs sm:text-sm uppercase tracking-wider border-2 border-[#A3FF12] cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <PixelResetIcon className="w-4 h-4 shrink-0" />
                          <span>JOGAR NOVAMENTE</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenLeaderboard}
                          className="pixel-btn flex-1 min-h-[44px] px-4 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#00D9FF] text-[#00D9FF] hover:text-white font-display font-bold text-xs sm:text-sm uppercase tracking-wider cursor-pointer whitespace-nowrap"
                        >
                          VER PLACAR
                        </button>

                        <button
                          type="button"
                          onClick={onBack}
                          className="pixel-btn flex-1 min-h-[44px] px-4 py-2 bg-[#022B1D] hover:bg-[#064E32] border-2 border-[#39E75F] text-white hover:text-[#A3FF12] font-display font-bold text-xs sm:text-sm uppercase tracking-wider cursor-pointer whitespace-nowrap"
                        >
                          VOLTAR AO INÍCIO
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Controls & Status Bar */}
              <div className="bg-[#064E32]/45 border-2 border-[#168447] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-center sm:text-left">
                  <p className="font-display font-bold text-sm text-white uppercase">
                    Controles do Pixel Run · {participantProfile.participantName}{" "}
                    ({participantProfile.unit})
                  </p>
                  <p className="text-xs text-emerald-100/85 font-sans mt-0.5">
                    Computador:{" "}
                    <strong className="text-[#A3FF12]">ESPAÇO</strong> ou{" "}
                    <strong className="text-[#A3FF12]">CLIQUE</strong> para
                    pular e <strong className="text-[#00D9FF]">ESC</strong> para
                    pausar · Celular/Tablet:{" "}
                    <strong className="text-[#A3FF12]">TOQUE</strong> na pista.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleOpenIdentify}
                    className="pixel-btn min-h-[42px] px-4 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#00D9FF] text-[#00D9FF] hover:text-white font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                  >
                    Trocar Participante
                  </button>

                  <button
                    type="button"
                    onClick={onBack}
                    className="pixel-btn min-h-[42px] px-5 py-2 bg-[#39E75F] hover:bg-[#A3FF12] border-2 border-[#A3FF12] text-[#022B1D] font-display font-bold text-xs uppercase cursor-pointer whitespace-nowrap"
                  >
                    VOLTAR AO APP
                  </button>
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
