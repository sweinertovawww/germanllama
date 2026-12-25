import { describe, expect, it } from "vitest";
import { isPhraseCorrect, isShortPhrase, phraseHint } from "@/game/phraseAnswer";
import { PHRASES } from "@/game/vocabulary";
import { FILL_QUESTIONS, PROFESSION_LIST, filterByProfession } from "@/game/vocabularyData";
import { filterBySelectedLevels } from "@/redesign/selection";

describe("phrase answers", () => {
  it.each([
    ["einen moment bitte", "Einen Moment, bitte."],
    ["Ich kuemmere mich darum", "Ich kümmere mich darum."],
    ["ich kummere mich darum!", "Ich kümmere mich darum."],
    ["Ich kümere mich darum", "Ich kümmere mich darum."],
    ["ausser betrieb sein", "außer Betrieb sein"],
  ])("accepts %s", (typed, expected) => expect(isPhraseCorrect(typed, expected)).toBe(true));

  it.each([
    ["", "Alles klar."],
    ["moment", "Einen Moment, bitte."],
    ["Ganz unten", "Ganz oben."],
    ["Licht aus bitte", "Licht an, bitte!"],
    ["Der Strom ist eingeschaltet", "Der Strom ist abgeschaltet."],
  ])("rejects %s", (typed, expected) => expect(isPhraseCorrect(typed, expected)).toBe(false));

  it("counts words", () => {
    expect(isShortPhrase("Wo soll ich anfangen?")).toBe(true);
    expect(isShortPhrase("Daran habe ich nicht gedacht.")).toBe(false);
  });

  it("hints with first letters", () => expect(phraseHint("Einen Moment, bitte.")).toBe("E···· M·····, b····."));
});

describe.each(PROFESSION_LIST.map((p) => p.id))("phrases: %s", (profession) => {
  const list = filterByProfession(PHRASES, [profession]);

  it("has 30 different phrases per level", () => {
    expect(filterBySelectedLevels(list, ["lehka"]).length).toBeGreaterThanOrEqual(30);
    expect(filterBySelectedLevels(list, ["tezsi"]).length).toBeGreaterThanOrEqual(30);
    expect(new Set(list.map((p) => p.german)).size).toBe(list.length);
  });

  it("has enough phrases of up to 4 words for the Labyrinth", () => {
    for (const level of ["lehka", "tezsi"] as const) {
      expect(filterBySelectedLevels(list, [level]).filter((p) => isShortPhrase(p.german)).length).toBeGreaterThanOrEqual(15);
    }
  });

  it("is short, fully translated and does not repeat sentences", () => {
    const sentences = new Set(filterByProfession(FILL_QUESTIONS, [profession]).map((s) => s.sentence.replace("___", s.answer)));
    for (const p of list) {
      expect(p.german.length).toBeLessThanOrEqual(45);
      expect(sentences.has(p.german)).toBe(false);
      for (const text of [p.translation, p.translationEn, p.translationPl, p.translationSk]) expect(text).toMatch(/\p{L}/u);
      expect(p.translationKo).toMatch(/[\uac00-\ud7af]/);
      expect(p.translationUk).toMatch(/[\u0400-\u04ff]/);
      expect(p.translationUk).not.toMatch(/[ыэъё]/i);
      expect(p.translationSk).not.toMatch(/[ěřů]/i);
    }
  });
});
