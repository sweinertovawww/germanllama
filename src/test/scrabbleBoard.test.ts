import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PROFESSION_LIST } from "@/game/vocabularyData";
import { MAX_COLS, MAX_ROWS, generateCrossword, getWordsForProfession } from "@/game/scrabble/crosswordGenerator";
import { saveLevels, type LevelChoice } from "@/redesign/selection";

const LEVELS: LevelChoice[] = ["lehka", "tezsi"];
const CASES = PROFESSION_LIST.flatMap((p) => LEVELS.map((level) => [p.id, level] as const));

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  });
});
afterAll(() => vi.unstubAllGlobals());

describe("Scrabble board", () => {
  it.each(CASES)("%s / %s fits the board", (profession, level) => {
    saveLevels([level]);
    const words = getWordsForProfession([profession]);
    expect(words.filter((w) => !/^[A-ZÄÖÜ]{3,10}$/.test(w.german))).toEqual([]);
    for (let round = 0; round < 25; round++) {
      const cw = generateCrossword(words);
      expect(cw.cols).toBeLessThanOrEqual(MAX_COLS);
      expect(cw.rows).toBeLessThanOrEqual(MAX_ROWS);
      expect(cw.placed.length).toBeGreaterThanOrEqual(5);
      for (const p of cw.placed) {
        const letters = [...p.word].map((_, i) => (p.direction === "H" ? cw.grid[p.row][p.col + i] : cw.grid[p.row + i][p.col]));
        expect(letters.join("")).toBe(p.word);
      }
    }
  });

  it("uses different words for each level", () => {
    saveLevels(["lehka"]);
    const easy = getWordsForProfession(["elektrikář"]).map((w) => w.german);
    saveLevels(["tezsi"]);
    const hard = getWordsForProfession(["elektrikář"]).map((w) => w.german);
    expect(easy).toContain("LAMPE");
    expect(easy.filter((w) => hard.includes(w))).toEqual([]);
  });
});
