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

/** Same German word or sentence can belong to several professions; keep it once. */
function uniqueByGerman<T extends object>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const i = item as { german?: string; text?: string; sentence?: string; answer?: string };
    const key = i.german ?? i.text ?? (i.sentence ?? "").replace("___", i.answer ?? "");
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Applies the level choice to vocabulary items and drops words repeated across
 * professions. Lehká = A1–A2, Těžší = B1–B2. Both / none = all.
 * Never returns an empty list: falls back to the unfiltered items.
 */
export function filterBySelectedLevels<T extends { level?: Level }>(items: T[], levels: LevelChoice[] = loadLevels()): T[] {
  const unique = uniqueByGerman(items);
  const easy = levels.includes("lehka");
  const hard = levels.includes("tezsi");
  if (easy === hard) return unique;
  const isEasy = (i: T) => i.level === "A1" || i.level === "A1-A2";
  const out = unique.filter((i) => isEasy(i) === easy);
  return out.length > 0 ? out : unique;
}
