import { describe, expect, it } from "vitest";
import { MOVED_STORIES, STORY_JOBS, chunksToWords, loadStories, storyProfession, wordsToText, type StoryChunk } from "@/data/beginnerStories";
import type { Profession } from "@/game/vocabularyData";
import { JOBS } from "@/redesign/data";

const jobs = Object.keys(STORY_JOBS) as Profession[];

describe("stories", () => {
  it("cover every profession on the homepage", () => {
    expect([...jobs].sort()).toEqual(JOBS.map((j) => j.id).sort());
  });

  it.each(jobs)("%s has six complete stories", async (job) => {
    const stories = await loadStories(job);
    expect(stories).toHaveLength(6);
    expect(new Set(stories.map((s) => s.id)).size).toBe(6);
    for (const s of stories) {
      expect(storyProfession(s.id)).toBe(job);
      expect(Object.values(s.title).filter(Boolean)).toHaveLength(7);
      expect(s.sentences).toHaveLength(10);
      for (const { german, native } of s.sentences) {
        const text = wordsToText(chunksToWords(german));
        expect(text).toMatch(/^[A-ZÄÖÜ].*[.!?]$/);
        expect(chunksToWords(german).length).toBeLessThanOrEqual(8);
        const languages = Object.values(native) as StoryChunk[][];
        expect(languages).toHaveLength(6);
        for (const chunks of languages) {
          expect(chunks.every((c) => c.text.trim() === c.text && c.text !== "" && !/[|/+\d]/.test(c.text) && c.pair <= german.length), text).toBe(true);
        }
      }
    }
  });

  it.each(Object.entries(MOVED_STORIES))("old address %s leads to an existing story", async (_old, id) => {
    const job = storyProfession(id);
    expect(job && (await loadStories(job)).some((s) => s.id === id)).toBe(true);
  });

  it("attaches Korean endings to the word before them", () => {
    expect(wordsToText([{ text: "고양이", pair: 1 }, { text: "예요.", pair: 2, glued: true }])).toBe("고양이예요.");
  });
});
