import { describe, expect, it } from "vitest";
import {
  FILL_QUESTIONS,
  PROFESSION_LIST,
  QUESTIONS,
  filterByProfession,
  getAllFlashCards,
  getGermanWordFromText,
} from "@/game/vocabularyData";
import { filterBySelectedLevels } from "@/redesign/selection";

const full = (s: { sentence: string; answer: string }) => s.sentence.replace("___", s.answer);
const repeated = (list: string[]) => list.filter((g, i) => list.indexOf(g) !== i);

describe.each(PROFESSION_LIST.map((p) => p.id))("vocabulary: %s", (profession) => {
  const words = filterByProfession(QUESTIONS, [profession]);
  const sentences = filterByProfession(FILL_QUESTIONS, [profession]);

  it.each(["lehka", "tezsi"] as const)("has at least 30 words and 50 sentences for %s", (level) => {
    expect(filterBySelectedLevels(words, [level]).length).toBeGreaterThanOrEqual(30);
    expect(filterBySelectedLevels(sentences, [level]).length).toBeGreaterThanOrEqual(50);
  });

  it("has a level everywhere, no duplicates and one gap per sentence", () => {
    expect([...words, ...sentences].filter((i) => !i.level)).toEqual([]);
    expect(repeated(words.map((w) => getGermanWordFromText(w.text)))).toEqual([]);
    expect(repeated(sentences.map(full))).toEqual([]);
    expect(sentences.filter((s) => s.sentence.split("___").length !== 2).map(full)).toEqual([]);
  });

  it("has all translations in the right language", () => {
    for (const i of [...words, ...sentences]) {
      for (const t of [i.translation, i.translationKo, i.translationEn, i.translationPl, i.translationUk, i.translationSk]) {
        expect(t?.trim()).toBeTruthy();
      }
      expect(i.translationEn).not.toMatch(/[ěščřžýůťďň]/i);
      expect(i.translationKo).toMatch(/[\uac00-\ud7af]/);
      expect(i.translationUk).toMatch(/[\u0400-\u04ff]/);
      expect(i.translationUk).not.toMatch(/[ыэъё]/i);
    }
  });

  it("keeps long and passive sentences out of Lehká", () => {
    const easy = filterBySelectedLevels(sentences, ["lehka"]).map(full);
    expect(easy.filter((s) => /\b(werden|wird|wurde)\b/.test(s) || s.split(" ").length > 7)).toEqual([]);
  });
});

it("shows a word shared by several professions only once", () => {
  const cards = filterBySelectedLevels(filterByProfession(getAllFlashCards(), ["zedník", "uklízečka"]), ["lehka"]);
  expect(repeated(cards.map((c) => c.german))).toEqual([]);
});

/** Professions already extended to the larger vocabulary; add each one here once it is done. */
describe.each(["elektrikář"] as const)("extended vocabulary: %s", (profession) => {
  const words = filterByProfession(QUESTIONS, [profession]);
  const sentences = filterByProfession(FILL_QUESTIONS, [profession]);

  it.each(["lehka", "tezsi"] as const)("has 60 words, 30 for Scrabble and 100 sentences for %s", (level) => {
    const list = filterBySelectedLevels(words, [level]).map((w) => getGermanWordFromText(w.text));
    expect(list.length).toBeGreaterThanOrEqual(60);
    expect(list.filter((w) => /^[a-zäöü]{3,10}$/i.test(w)).length).toBeGreaterThanOrEqual(30);
    expect(filterBySelectedLevels(sentences, [level]).length).toBeGreaterThanOrEqual(100);
  });
});
