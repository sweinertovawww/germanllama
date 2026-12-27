import { describe, expect, it } from "vitest";
import { articlePool, createDeck, fillPool } from "@/game/jumpVocabulary";
import { getGermanWordFromText } from "@/game/vocabularyData";
import { JOBS } from "@/redesign/data";

const EASY = ["A1", "A1-A2"];

describe("Llama Jump vocabulary", () => {
  it.each(JOBS.map((j) => j.id))("uses only the chosen profession and level: %s", (id) => {
    for (const pool of [articlePool, fillPool]) {
      const easy = pool([id], ["lehka"]);
      const hard = pool([id], ["tezsi"]);
      expect(easy.length).toBeGreaterThanOrEqual(50);
      expect(hard.length).toBeGreaterThanOrEqual(50);
      expect([...easy, ...hard].every((q) => q.profession === id)).toBe(true);
      expect(easy.every((q) => EASY.includes(q.level ?? ""))).toBe(true);
      expect(hard.some((q) => EASY.includes(q.level ?? ""))).toBe(false);
    }
  });

  it("combines several professions and uses all of them when none is chosen", () => {
    expect(new Set(fillPool(["gastro", "zedník"], ["lehka"]).map((q) => q.profession))).toEqual(new Set(["gastro", "zedník"]));
    expect(new Set(fillPool([], []).map((q) => q.profession)).size).toBe(JOBS.length);
  });

  it("leaves out long words and sentences", () => {
    expect(articlePool([], []).every((q) => getGermanWordFromText(q.text).length <= 12)).toBe(true);
    expect(fillPool([], []).every((q) => q.answer.length <= 10 && q.sentence.length <= 50)).toBe(true);
  });

  it("does not repeat a word until all were drawn", () => {
    const draw = createDeck([1, 2, 3, 4]);
    expect(new Set([draw(), draw(), draw(), draw()]).size).toBe(4);
    expect([1, 2, 3, 4]).toContain(draw());
  });
});
