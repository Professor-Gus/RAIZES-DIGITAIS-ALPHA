import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import {
  buildParticipantKey,
  computeIndividualRanking,
  findParticipantRank,
  isValidPixelRunCharacter,
  isValidPixelRunUnit,
  normalizeParticipantName,
} from "./ranking";
import {
  PixelRunCharacterId,
  PixelRunMatchRecord,
  PixelRunPlayerBestRecord,
  PixelRunUnit,
} from "./types";

const MATCHES_COLLECTION = "pixelRunMatches";
const PLAYERS_COLLECTION = "pixelRunPlayers";

// In-memory idempotency guard to prevent duplicate match submissions on double clicks/re-renders
const submittedMatchIds = new Set<string>();
const inFlightSubmissions = new Map<string, Promise<SubmitMatchResult>>();

export interface SubmitMatchParams {
  matchId: string;
  participantName: string;
  unit: PixelRunUnit;
  characterId: PixelRunCharacterId;
  score: number;
  distanceMeters: number;
  durationSeconds: number;
}

export interface SubmitMatchResult {
  saved: boolean;
  syncedToDatabase: boolean;
  duplicateSkipped?: boolean;
  matchId: string;
  playerId: string;
  bestScore: number;
  isNewPersonalRecord: boolean;
  globalRank: number | null;
  errorMessage?: string;
}

export function createMatchSessionId(): string {
  const randomPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `m_${Date.now()}_${randomPart}`;
}

function toTimestampMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (
    val &&
    typeof val === "object" &&
    "toMillis" in val &&
    typeof (val as { toMillis: unknown }).toMillis === "function"
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function mapPlayerDoc(raw: Record<string, unknown>, id: string): PixelRunPlayerBestRecord | null {
  if (!isValidPixelRunUnit(raw.unit) || !isValidPixelRunCharacter(raw.bestCharacterId)) {
    return null;
  }
  const bestScore = typeof raw.bestScore === "number" ? Math.max(0, Math.floor(raw.bestScore)) : 0;
  const bestDistanceMeters =
    typeof raw.bestDistanceMeters === "number"
      ? Math.max(0, Math.floor(raw.bestDistanceMeters))
      : bestScore;

  return {
    playerId: typeof raw.playerId === "string" ? raw.playerId : id,
    participantName:
      typeof raw.participantName === "string" ? raw.participantName : "Participante",
    unit: raw.unit,
    bestScore,
    bestDistanceMeters,
    bestCharacterId: raw.bestCharacterId,
    matchesPlayed:
      typeof raw.matchesPlayed === "number" ? Math.max(1, Math.floor(raw.matchesPlayed)) : 1,
    lastMatchId: typeof raw.lastMatchId === "string" ? raw.lastMatchId : "",
    updatedAtMs: toTimestampMs(raw.updatedAt),
  };
}

function mapMatchDoc(raw: Record<string, unknown>, id: string): PixelRunMatchRecord | null {
  if (!isValidPixelRunUnit(raw.unit) || !isValidPixelRunCharacter(raw.characterId)) {
    return null;
  }
  const score = typeof raw.score === "number" ? Math.max(0, Math.floor(raw.score)) : 0;
  const distanceMeters =
    typeof raw.distanceMeters === "number" ? Math.max(0, Math.floor(raw.distanceMeters)) : score;

  return {
    matchId: typeof raw.matchId === "string" ? raw.matchId : id,
    participantKey: typeof raw.participantKey === "string" ? raw.participantKey : "",
    participantName:
      typeof raw.participantName === "string" ? raw.participantName : "Participante",
    unit: raw.unit,
    characterId: raw.characterId,
    score,
    distanceMeters,
    durationSeconds:
      typeof raw.durationSeconds === "number" ? Math.max(0, raw.durationSeconds) : 0,
    playedAtMs: toTimestampMs(raw.playedAt),
  };
}

export async function fetchSharedLeaderboardData(): Promise<{
  players: PixelRunPlayerBestRecord[];
  matches: PixelRunMatchRecord[];
}> {
  let players: PixelRunPlayerBestRecord[] = [];
  let matches: PixelRunMatchRecord[] = [];

  try {
    const playersQuery = query(
      collection(db, PLAYERS_COLLECTION),
      orderBy("bestScore", "desc"),
      limit(200)
    );
    const snap = await getDocs(playersQuery);
    players = snap.docs
      .map((d) => mapPlayerDoc(d.data() as Record<string, unknown>, d.id))
      .filter((x): x is PixelRunPlayerBestRecord => x !== null);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PLAYERS_COLLECTION);
  }

  try {
    const matchesQuery = query(
      collection(db, MATCHES_COLLECTION),
      orderBy("score", "desc"),
      limit(200)
    );
    const snap = await getDocs(matchesQuery);
    matches = snap.docs
      .map((d) => mapMatchDoc(d.data() as Record<string, unknown>, d.id))
      .filter((x): x is PixelRunMatchRecord => x !== null);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, MATCHES_COLLECTION);
  }

  return { players, matches };
}

export function subscribeSharedLeaderboard(
  onUpdate: (data: {
    players: PixelRunPlayerBestRecord[];
    matches: PixelRunMatchRecord[];
  }) => void,
  onSyncError: (message: string) => void
): () => void {
  let latestPlayers: PixelRunPlayerBestRecord[] = [];
  let latestMatches: PixelRunMatchRecord[] = [];

  const playersQuery = query(
    collection(db, PLAYERS_COLLECTION),
    orderBy("bestScore", "desc"),
    limit(200)
  );
  const matchesQuery = query(
    collection(db, MATCHES_COLLECTION),
    orderBy("score", "desc"),
    limit(200)
  );

  const unsubPlayers = onSnapshot(
    playersQuery,
    (snapshot) => {
      latestPlayers = snapshot.docs
        .map((d) => mapPlayerDoc(d.data() as Record<string, unknown>, d.id))
        .filter((x): x is PixelRunPlayerBestRecord => x !== null);
      onUpdate({ players: latestPlayers, matches: latestMatches });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PLAYERS_COLLECTION);
      } catch (wrapped) {
        onSyncError(
          wrapped instanceof Error
            ? wrapped.message
            : "Erro ao sincronizar o placar das unidades."
        );
      }
    }
  );

  const unsubMatches = onSnapshot(
    matchesQuery,
    (snapshot) => {
      latestMatches = snapshot.docs
        .map((d) => mapMatchDoc(d.data() as Record<string, unknown>, d.id))
        .filter((x): x is PixelRunMatchRecord => x !== null);
      onUpdate({ players: latestPlayers, matches: latestMatches });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, MATCHES_COLLECTION);
      } catch (wrapped) {
        onSyncError(
          wrapped instanceof Error
            ? wrapped.message
            : "Erro ao sincronizar histórico de partidas."
        );
      }
    }
  );

  return () => {
    unsubPlayers();
    unsubMatches();
  };
}

export async function submitPixelRunMatch(
  params: SubmitMatchParams
): Promise<SubmitMatchResult> {
  const cleanName = normalizeParticipantName(params.participantName);
  const playerId = buildParticipantKey(params.unit, cleanName);
  const safeScore = Math.max(0, Math.min(100000, Math.floor(params.score)));
  const safeDuration = Math.max(0, Math.min(36000, Number(params.durationSeconds.toFixed(2))));

  if (cleanName.length < 2 || !isValidPixelRunUnit(params.unit) || !isValidPixelRunCharacter(params.characterId)) {
    return {
      saved: false,
      syncedToDatabase: false,
      matchId: params.matchId,
      playerId,
      bestScore: safeScore,
      isNewPersonalRecord: false,
      globalRank: null,
      errorMessage: "Dados do participante inválidos para envio.",
    };
  }

  // Prevent duplicate submission for the same matchId
  if (submittedMatchIds.has(params.matchId)) {
    return {
      saved: true,
      syncedToDatabase: true,
      duplicateSkipped: true,
      matchId: params.matchId,
      playerId,
      bestScore: safeScore,
      isNewPersonalRecord: false,
      globalRank: null,
    };
  }

  const existingPromise = inFlightSubmissions.get(params.matchId);
  if (existingPromise) {
    return existingPromise;
  }

  const runPromise = (async (): Promise<SubmitMatchResult> => {
    const matchRef = doc(db, MATCHES_COLLECTION, params.matchId);
    const playerRef = doc(db, PLAYERS_COLLECTION, playerId);

    try {
      const txResult = await runTransaction(db, async (tx) => {
        const existingMatchSnap = await tx.get(matchRef);
        if (existingMatchSnap.exists()) {
          return {
            alreadyExists: true,
            bestScore: safeScore,
            isNewPersonalRecord: false,
          };
        }

        const playerSnap = await tx.get(playerRef);
        const nowTimestamp = serverTimestamp();

        tx.set(matchRef, {
          matchId: params.matchId,
          participantKey: playerId,
          participantName: cleanName,
          unit: params.unit,
          characterId: params.characterId,
          score: safeScore,
          distanceMeters: safeScore,
          durationSeconds: safeDuration,
          playedAt: nowTimestamp,
        });

        if (!playerSnap.exists()) {
          tx.set(playerRef, {
            playerId,
            participantName: cleanName,
            unit: params.unit,
            bestScore: safeScore,
            bestDistanceMeters: safeScore,
            bestCharacterId: params.characterId,
            matchesPlayed: 1,
            lastMatchId: params.matchId,
            updatedAt: nowTimestamp,
          });
          return {
            alreadyExists: false,
            bestScore: safeScore,
            isNewPersonalRecord: safeScore > 0,
          };
        }

        const prevData = playerSnap.data() as Record<string, unknown>;
        const prevBest =
          typeof prevData.bestScore === "number" ? Math.floor(prevData.bestScore) : 0;
        const prevMatches =
          typeof prevData.matchesPlayed === "number"
            ? Math.max(1, Math.floor(prevData.matchesPlayed))
            : 1;
        const beatPersonalBest = safeScore > prevBest;
        const nextBest = beatPersonalBest ? safeScore : prevBest;
        const nextBestChar = beatPersonalBest
          ? params.characterId
          : isValidPixelRunCharacter(prevData.bestCharacterId)
          ? prevData.bestCharacterId
          : params.characterId;

        tx.update(playerRef, {
          bestScore: nextBest,
          bestDistanceMeters: nextBest,
          bestCharacterId: nextBestChar,
          matchesPlayed: prevMatches + 1,
          lastMatchId: params.matchId,
          updatedAt: nowTimestamp,
        });

        return {
          alreadyExists: false,
          bestScore: nextBest,
          isNewPersonalRecord: beatPersonalBest,
        };
      });

      submittedMatchIds.add(params.matchId);

      // Lookup current global rank cleanly after commit
      let globalRank: number | null = null;
      try {
        const data = await fetchSharedLeaderboardData();
        const individual = computeIndividualRanking(data.players, data.matches);
        globalRank = findParticipantRank(individual, playerId);
      } catch {
        globalRank = null;
      }

      return {
        saved: true,
        syncedToDatabase: true,
        duplicateSkipped: txResult.alreadyExists,
        matchId: params.matchId,
        playerId,
        bestScore: txResult.bestScore,
        isNewPersonalRecord: txResult.isNewPersonalRecord,
        globalRank,
      };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `${MATCHES_COLLECTION}/${params.matchId}`);
      } catch (wrappedError) {
        return {
          saved: false,
          syncedToDatabase: false,
          matchId: params.matchId,
          playerId,
          bestScore: safeScore,
          isNewPersonalRecord: false,
          globalRank: null,
          errorMessage:
            wrappedError instanceof Error
              ? "Não foi possível registrar a partida no banco compartilhado."
              : "Erro de conexão ao registrar partida.",
        };
      }
    } finally {
      inFlightSubmissions.delete(params.matchId);
    }
  })();

  inFlightSubmissions.set(params.matchId, runPromise);
  return runPromise;
}
