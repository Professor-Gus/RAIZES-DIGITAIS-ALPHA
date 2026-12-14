import { PIXEL_RUN_STORAGE_KEYS } from "./constants";
import { PixelRunCharacterId } from "./types";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function resolveStorage(customStorage?: StorageLike): StorageLike | null {
  if (customStorage) return customStorage;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function getHighScoreStorageKey(characterId: PixelRunCharacterId): string {
  return PIXEL_RUN_STORAGE_KEYS.highScoreByCharacter[characterId];
}

export function getCharacterHighScore(
  characterId: PixelRunCharacterId,
  customStorage?: StorageLike
): number {
  const storage = resolveStorage(customStorage);
  if (!storage) return 0;

  try {
    const raw = storage.getItem(getHighScoreStorageKey(characterId));
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveCharacterHighScore(
  characterId: PixelRunCharacterId,
  finalScore: number,
  customStorage?: StorageLike
): { highScore: number; isNewRecord: boolean } {
  const safeScore = Math.max(0, Math.floor(finalScore));
  const previous = getCharacterHighScore(characterId, customStorage);

  if (safeScore > previous) {
    const storage = resolveStorage(customStorage);
    if (storage) {
      try {
        storage.setItem(getHighScoreStorageKey(characterId), String(safeScore));
      } catch {
        // Ignore storage quota errors gracefully
      }
    }
    return { highScore: safeScore, isNewRecord: true };
  }

  return { highScore: previous, isNewRecord: false };
}
