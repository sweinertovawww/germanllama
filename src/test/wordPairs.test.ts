import { describe, expect, it } from "vitest";
import { WORD_PAIRS, pickPairs } from "@/game/wordPairs";
import { filterByLevel } from "@/game/vocabularyData";
import { filterBySelectedLevels } from "@/redesign/selection";

const POOLS = {
  lehka: filterBySelectedLevels(WORD_PAIRS, ["lehka"]),
  tezsi: filterBySelectedLevels(WORD_PAIRS, ["tezsi"]),
  A1: filterByLevel(WORD_PAIRS, "A1"),
  both: filterBySelectedLevels(WORD_PAIRS, ["lehka", "tezsi"]),
};

describe("word pairs", () => {
  it("has enough pairs for each level and no pair in both", () => {
    expect(POOLS.lehka.length).toBeGreaterThanOrEqual(40);
    expect(POOLS.tezsi.length).toBeGreaterThanOrEqual(40);
    expect(POOLS.lehka.length + POOLS.tezsi.length).toBe(WORD_PAIRS.length);
  });

  it("has every translation", () => {
    expect(WORD_PAIRS.filter((p) => [...Object.values(p.trA), ...Object.values(p.trB)].some((x) => !x.trim()))).toEqual([]);
  });

  it.each(Object.entries(POOLS))("always deals 6 unambiguous pairs: %s", (_name, pool) => {
    for (let round = 0; round < 300; round++) {
      const picked = pickPairs(pool, 6);
      expect(picked).toHaveLength(6);
      const words = picked.flatMap((p) => [p.a, p.b]);
      const possible = WORD_PAIRS.filter((p) => words.includes(p.a) && words.includes(p.b));
      expect(possible).toHaveLength(6);
    }
  });
});
