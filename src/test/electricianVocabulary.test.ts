import { describe, expect, it } from "vitest";
import { FILL_QUESTIONS, QUESTIONS, filterByProfession, getGermanWordFromText } from "@/game/vocabularyData";
import { filterBySelectedLevels } from "@/redesign/selection";

const words = filterByProfession(QUESTIONS, ["elektrikář"]);
const sentences = filterByProfession(FILL_QUESTIONS, ["elektrikář"]);
const full = (s: { sentence: string; answer: string }) => s.sentence.replace("___", s.answer);

describe("electrician vocabulary", () => {
  it.each(["lehka", "tezsi"] as const)("has at least 30 words and 50 sentences for %s", (level) => {
    expect(filterBySelectedLevels(words, [level]).length).toBeGreaterThanOrEqual(30);
    expect(filterBySelectedLevels(sentences, [level]).length).toBeGreaterThanOrEqual(50);
  });

  it("has no duplicates and no missing translations", () => {
    const german = [...words.map((w) => getGermanWordFromText(w.text)), ...sentences.map(full)];
    expect(german.filter((g, i) => german.indexOf(g) !== i)).toEqual([]);
    for (const i of [...words, ...sentences]) {
      for (const t of [i.translation, i.translationKo, i.translationEn, i.translationPl, i.translationUk, i.translationSk]) {
        expect(t?.trim()).toBeTruthy();
      }
    }
  });

  it("keeps technical terms and long sentences out of Lehká", () => {
    const technical = /Stromkreis|Spannung|Leitung|Verteiler|Leerrohr|Multimeter|Sicherung|Stromzähler|Erdung|Klemm|Isolier|Schaltplan|Kurzschluss|werden/;
    const easy = filterBySelectedLevels(sentences, ["lehka"]).map(full);
    expect(easy.filter((s) => technical.test(s) || s.split(" ").length > 6)).toEqual([]);
  });
});
