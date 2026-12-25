import type { Level, Profession } from "@/game/vocabularyData";

/**
 * Choices made on the new homepage, kept in localStorage so every game picks
 * them up. Professions share the key the games already read through
 * useProfessionFilter, so the existing game lobbies open pre-selected.
 */
export const PROFESSIONS_KEY = "germanllama-professions";
export const LEVELS_KEY = "germanllama-levels";

export type LevelChoice = "lehka" | "tezsi";

export function loadProfessions(): Profession[] {
  try {
    const raw = localStorage.getItem(PROFESSIONS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed.filter((x) => typeof x === "string") as Profession[]) : [];
  } catch {
    return [];
  }
}

export function saveProfessions(list: Profession[]): void {
  localStorage.setItem(PROFESSIONS_KEY, JSON.stringify(list));
}

export function loadLevels(): LevelChoice[] {
  try {
    const raw = localStorage.getItem(LEVELS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is LevelChoice => x === "lehka" || x === "tezsi")
      : [];
  } catch {
    return [];
  }
}

export function saveLevels(list: LevelChoice[]): void {
  localStorage.setItem(LEVELS_KEY, JSON.stringify(list));
}

/**
 * Applies the level choice to vocabulary items.
 * Lehká = A1–A2, Těžší = B1–B2. Items without a level (professions not
 * sorted yet) still count as Těžší. Both / none = all.
 * Never returns an empty list: falls back to the unfiltered items.
 */
export function filterBySelectedLevels<T extends { level?: Level }>(items: T[], levels: LevelChoice[] = loadLevels()): T[] {
  const easy = levels.includes("lehka");
  const hard = levels.includes("tezsi");
  if (easy === hard) return items;
  const isEasy = (i: T) => i.level === "A1" || i.level === "A1-A2";
  const out = items.filter((i) => isEasy(i) === easy);
  return out.length > 0 ? out : items;
}
