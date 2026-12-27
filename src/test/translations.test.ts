import { describe, expect, it } from "vitest";
import { translations } from "@/i18n/translations";
import { FILL_QUESTIONS, QUESTIONS } from "@/game/vocabularyData";
import { STORY_JOBS, loadStories } from "@/data/beginnerStories";
import type { Profession } from "@/game/vocabularyData";

const LANGS = ["en", "pl", "ko", "uk", "sk"] as const;
type OtherLang = (typeof LANGS)[number];

const HANGUL = /[\uac00-\ud7af]/;
const CYRILLIC = /[\u0400-\u04ff]/;

/** Returns what is wrong with a text for the given language, or null. */
function problem(lang: OtherLang, text: string | undefined): string | null {
  if (!text?.trim()) return "missing";
  if (lang === "ko" && !HANGUL.test(text)) return "not Korean";
  if (lang === "uk" && !CYRILLIC.test(text)) return "not Ukrainian";
  if (lang === "uk" && /[ыэъё]/i.test(text)) return "Russian letters";
  if (lang !== "ko" && HANGUL.test(text)) return "Korean letters";
  if (lang !== "uk" && CYRILLIC.test(text)) return "Cyrillic letters";
  if (/[ěřů]/i.test(text)) return "Czech letters";
  return null;
}

describe("translations", () => {
  it.each(LANGS)("%s has every interface text", (lang) => {
    const missing = Object.keys(translations.cs).filter((k) => !(translations[lang] as Record<string, string>)[k]);
    expect(missing).toEqual([]);
  });

  it("no interface text contains Czech-only letters", () => {
    const bad = LANGS.flatMap((lang) =>
      Object.entries(translations[lang]).filter(([, v]) => /[ěřů]/i.test(v)).map(([k]) => `${lang}.${k}`)
    );
    expect(bad).toEqual([]);
  });

  it("every word and sentence is translated to the right language", () => {
    const bad = [...QUESTIONS, ...FILL_QUESTIONS].flatMap((q) => {
      const texts: Record<OtherLang, string | undefined> = {
        en: q.translationEn, pl: q.translationPl, ko: q.translationKo, uk: q.translationUk, sk: q.translationSk,
      };
      return LANGS.filter((l) => problem(l, texts[l])).map((l) => `${l}: ${q.translation} -> ${texts[l]} (${problem(l, texts[l])})`);
    });
    expect(bad).toEqual([]);
  });

  it.each(Object.keys(STORY_JOBS) as Profession[])("every story has a title and sentences in all languages: %s", async (job) => {
    const stories = await loadStories(job);
    const bad = stories.flatMap((s) =>
      LANGS.flatMap((l) => [
        ...(problem(l, s.title[l]) ? [`${s.id} title ${l}`] : []),
        ...s.sentences.flatMap((x, i) => (problem(l, x.native[l]?.map((c) => c.text).join(" ")) ? [`${s.id} ${i} ${l}`] : [])),
      ])
    );
    expect(bad).toEqual([]);
  });
});
