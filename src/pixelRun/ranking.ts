import { PIXEL_RUN_UNITS } from "./constants";
import {
  PixelRunCharacterId,
  PixelRunIndividualEntry,
  PixelRunMatchRecord,
  PixelRunParticipantProfile,
  PixelRunPlayerBestRecord,
  PixelRunUnit,
  PixelRunUnitStanding,
} from "./types";

const UNIT_SET = new Set<string>(PIXEL_RUN_UNITS.map((u) => u.id));

export function isValidPixelRunUnit(value: unknown): value is PixelRunUnit {
  return typeof value === "string" && UNIT_SET.has(value);
}

export function isValidPixelRunCharacter(
  value: unknown
): value is PixelRunCharacterId {
  return value === "wit" || value === "maker";
}

export function normalizeParticipantName(rawName: string): string {
  return rawName
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

export function buildParticipantKey(unit: PixelRunUnit, rawName: string): string {
  const unitMeta = PIXEL_RUN_UNITS.find((u) => u.id === unit);
  const unitCode = unitMeta ? unitMeta.shortCode : "unit";

  const cleanSlug = normalizeParticipantName(rawName)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);

  const safeSlug = cleanSlug.length >= 1 ? cleanSlug : "participante";
  return `${unitCode}__${safeSlug}`.slice(0, 64);
}

export function validateParticipantInput(input: {
  name: string;
  unit: PixelRunUnit | "";
  characterId: PixelRunCharacterId | null;
}): {
  valid: boolean;
  error?: string;
  profile?: PixelRunParticipantProfile;
} {
  const cleanName = normalizeParticipantName(input.name);
  if (cleanName.length < 2) {
    return {
      valid: false,
      error: "Informe seu nome ou apelido (mínimo 2 caracteres).",
    };
  }
  if (!isValidPixelRunUnit(input.unit)) {
    return {
      valid: false,
      error: "Selecione a sua unidade antes de continuar.",
    };
  }
  if (!isValidPixelRunCharacter(input.characterId)) {
    return {
      valid: false,
      error: "Escolha o personagem WIT ou MAKER.",
    };
  }

  return {
    valid: true,
    profile: {
      participantName: cleanName,
      participantKey: buildParticipantKey(input.unit, cleanName),
      unit: input.unit,
      characterId: input.characterId,
    },
  };
}

/**
 * Computes unit standings using the SUM OF INDIVIDUAL BEST SCORES per unique participant in each unit.
 */
export function computeUnitStandings(
  players: PixelRunPlayerBestRecord[]
): PixelRunUnitStanding[] {
  // Defensively ensure max 1 best score per unique playerId
  const uniquePlayers = new Map<string, PixelRunPlayerBestRecord>();
  for (const player of players) {
    if (!isValidPixelRunUnit(player.unit)) continue;
    const existing = uniquePlayers.get(player.playerId);
    if (!existing || player.bestScore > existing.bestScore) {
      uniquePlayers.set(player.playerId, player);
    }
  }

  const byUnit = new Map<
    PixelRunUnit,
    {
      totalScore: number;
      participantCount: number;
      bestScore: number;
      bestPlayerName: string | null;
    }
  >();

  for (const u of PIXEL_RUN_UNITS) {
    byUnit.set(u.id, {
      totalScore: 0,
      participantCount: 0,
      bestScore: 0,
      bestPlayerName: null,
    });
  }

  for (const player of uniquePlayers.values()) {
    const bucket = byUnit.get(player.unit);
    if (!bucket) continue;
    bucket.totalScore += Math.max(0, Math.floor(player.bestScore));
    bucket.participantCount += 1;
    if (
      player.bestScore > bucket.bestScore ||
      (player.bestScore === bucket.bestScore && bucket.bestPlayerName === null)
    ) {
      bucket.bestScore = player.bestScore;
      bucket.bestPlayerName = player.participantName;
    }
  }

  const list: PixelRunUnitStanding[] = Array.from(byUnit.entries()).map(
    ([unit, data]) => ({
      rank: 0,
      unit,
      totalAccumulatedScore: data.totalScore,
      participantCount: data.participantCount,
      bestIndividualScore: data.bestScore,
      bestIndividualPlayerName: data.bestPlayerName,
    })
  );

  list.sort((a, b) => {
    if (b.totalAccumulatedScore !== a.totalAccumulatedScore) {
      return b.totalAccumulatedScore - a.totalAccumulatedScore;
    }
    if (b.bestIndividualScore !== a.bestIndividualScore) {
      return b.bestIndividualScore - a.bestIndividualScore;
    }
    if (b.participantCount !== a.participantCount) {
      return b.participantCount - a.participantCount;
    }
    return a.unit.localeCompare(b.unit, "pt-BR");
  });

  return list.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

/**
 * Computes individual ranking ordered descending from highest score to lowest,
 * supporting unit and character filters cleanly.
 */
export function computeIndividualRanking(
  players: PixelRunPlayerBestRecord[],
  matches: PixelRunMatchRecord[],
  filters: {
    unit?: PixelRunUnit | "ALL";
    characterId?: PixelRunCharacterId | "ALL";
  } = {}
): PixelRunIndividualEntry[] {
  const unitFilter = filters.unit ?? "ALL";
  const charFilter = filters.characterId ?? "ALL";

  if (charFilter === "ALL") {
    const uniquePlayers = new Map<string, PixelRunPlayerBestRecord>();
    for (const p of players) {
      if (unitFilter !== "ALL" && p.unit !== unitFilter) continue;
      const existing = uniquePlayers.get(p.playerId);
      if (!existing || p.bestScore > existing.bestScore) {
        uniquePlayers.set(p.playerId, p);
      }
    }

    const filtered = Array.from(uniquePlayers.values()).sort((a, b) => {
      if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore;
      if (b.bestDistanceMeters !== a.bestDistanceMeters) {
        return b.bestDistanceMeters - a.bestDistanceMeters;
      }
      return a.updatedAtMs - b.updatedAtMs;
    });

    return filtered.map((p, idx) => ({
      rank: idx + 1,
      playerId: p.playerId,
      participantName: p.participantName,
      unit: p.unit,
      characterId: p.bestCharacterId,
      score: p.bestScore,
      distanceMeters: p.bestDistanceMeters,
      matchesPlayed: p.matchesPlayed,
    }));
  }

  // Character-specific filter: take each participant's best run using that character
  const bestByPlayerForChar = new Map<
    string,
    {
      playerId: string;
      participantName: string;
      unit: PixelRunUnit;
      characterId: PixelRunCharacterId;
      score: number;
      distanceMeters: number;
      playedAtMs: number;
      matchesPlayed: number;
    }
  >();

  const playerMatchCount = new Map<string, number>();
  for (const p of players) {
    playerMatchCount.set(p.playerId, p.matchesPlayed);
    if (
      p.bestCharacterId === charFilter &&
      (unitFilter === "ALL" || p.unit === unitFilter)
    ) {
      bestByPlayerForChar.set(p.playerId, {
        playerId: p.playerId,
        participantName: p.participantName,
        unit: p.unit,
        characterId: charFilter,
        score: p.bestScore,
        distanceMeters: p.bestDistanceMeters,
        playedAtMs: p.updatedAtMs,
        matchesPlayed: p.matchesPlayed,
      });
    }
  }

  for (const m of matches) {
    if (m.characterId !== charFilter) continue;
    if (unitFilter !== "ALL" && m.unit !== unitFilter) continue;

    const existing = bestByPlayerForChar.get(m.participantKey);
    const totalMatches = playerMatchCount.get(m.participantKey) ?? 1;
    if (!existing || m.score > existing.score) {
      bestByPlayerForChar.set(m.participantKey, {
        playerId: m.participantKey,
        participantName: m.participantName,
        unit: m.unit,
        characterId: charFilter,
        score: m.score,
        distanceMeters: m.distanceMeters,
        playedAtMs: m.playedAtMs,
        matchesPlayed: totalMatches,
      });
    }
  }

  const sorted = Array.from(bestByPlayerForChar.values()).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.playedAtMs - b.playedAtMs;
  });

  return sorted.map((entry, idx) => ({
    rank: idx + 1,
    playerId: entry.playerId,
    participantName: entry.participantName,
    unit: entry.unit,
    characterId: entry.characterId,
    score: entry.score,
    distanceMeters: entry.distanceMeters,
    matchesPlayed: entry.matchesPlayed,
  }));
}

export function findParticipantRank(
  ranking: PixelRunIndividualEntry[],
  playerId: string
): number | null {
  const found = ranking.find((entry) => entry.playerId === playerId);
  return found ? found.rank : null;
}
