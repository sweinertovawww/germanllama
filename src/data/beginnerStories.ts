// Content for the "Start German From the Beginning" section.
import type { Profession } from "@/game/vocabularyData";
import type { Lang } from "@/i18n/translations";

export interface StoryChunk {
  /** One or more words that belong together (e.g. "a nice apartment") */
  text: string;
  /** Pairing index shared between the matching native-language and German chunk in the same sentence */
  pair: number;
  /** Written without a space before it (Korean endings) */
  glued?: boolean;
}

export interface StorySentence {
  german: StoryChunk[];
  /** Native-language side, keyed by UI language. Falls back to "en" if a language is missing. */
  native: Partial<Record<Lang, StoryChunk[]>>;
}

export interface Story {
  id: string;
  title: Partial<Record<Lang, string>>;
  sentences: StorySentence[];
}

export interface StoryWord {
  text: string;
  pair: number;
  glued?: boolean;
}

/** Splits a sentence's chunks into individual words, keeping each word's pair color. */
export function chunksToWords(chunks: StoryChunk[]): StoryWord[] {
  return chunks.flatMap((chunk) => chunk.text.split(" ").map((text, i) => ({ text, pair: chunk.pair, glued: i === 0 && chunk.glued })));
}

/** The sentence as plain text. */
export function wordsToText(words: StoryWord[]): string {
  return words.map((w, i) => (i === 0 || w.glued ? w.text : ` ${w.text}`)).join("");
}

/** Picks the native-language chunks for a sentence, falling back to English. */
export function getNativeChunks(sentence: StorySentence, lang: Lang): StoryChunk[] {
  return sentence.native[lang] ?? sentence.native.en ?? [];
}

/** Picks the story title in the given language, falling back to English. */
export function getStoryTitle(story: Story, lang: Lang): string {
  return story.title[lang] ?? story.title.en ?? "";
}

export const PAIR_COLOR_CLASSES = [
  "text-green-600",
  "text-blue-600",
  "text-red-600",
  "text-amber-600",
  "text-purple-600",
  "text-teal-600",
];

export function pairColorClass(pair: number): string {
  return PAIR_COLOR_CLASSES[(pair - 1) % PAIR_COLOR_CLASSES.length];
}

/** Short names of the professions, used in story ids and file names. */
export const STORY_JOBS = {
  "obecné": "obecne",
  "truhlář": "truhlar",
  "zedník": "zednik",
  "instalatér": "instalater",
  "elektrikář": "elektrikar",
  "gastro": "gastro",
  "pokladní": "pokladni",
  "uklízečka": "uklizecka",
  "sestřička": "sestricka",
  "kancelář": "kancelar",
  "automechanik": "automechanik",
  "zahradník": "zahradnik",
  "učitel": "ucitel",
  "kadeřník": "kadernik",
  "systemy_pro_haseni": "haseni",
} satisfies Record<Profession, string>;

/** Replaced stories: their old addresses lead to the new ones (vercel.json redirects them as well). */
export const MOVED_STORIES: Record<string, string> = {
  shopping: "pokladni-zettel",
  cooking: "gastro-zwiebeln",
};

/** Default story: shown at /pribehy when no profession is chosen. */
const DEFAULT_STORY = "life-in-germany";

/** Finds the profession a story belongs to from its id alone, so only that file has to be loaded. */
export function storyProfession(id: string): Profession | undefined {
  if (id === DEFAULT_STORY) return "obecné";
  const slug = id.split("-")[0];
  return (Object.keys(STORY_JOBS) as Profession[]).find((p) => STORY_JOBS[p] === slug);
}

const LANG_ORDER = ["cs", "sk", "pl", "en", "uk", "ko"] as const satisfies readonly Lang[];

/** "3+Text" = belongs to the 3rd German chunk (default: same position); "+" = written without a space before it. */
function parseChunks(line: string): StoryChunk[] {
  return line.split("|").map((part, i) => {
    const [, pair, glue, text] = part.match(/^(\d?)(\+?)(.*)$/) ?? ["", "", "", part];
    return { text, pair: pair ? Number(pair) : i + 1, ...(glue && { glued: true }) };
  });
}

/**
 * Reads a file from src/data/stories. Each story is "## name", a line of titles
 * and one line per sentence; languages are separated by " / " in the order
 * German, cs, sk, pl, en, uk, ko, and "|" splits a sentence into colour pairs.
 */
export function parseStories(profession: Profession, source: string): Story[] {
  return source.split(/^## /m).slice(1).map((block) => {
    const [name, titles, ...lines] = block.trim().split("\n");
    const [deTitle, ...nativeTitles] = titles.split(" / ");
    return {
      id: name === DEFAULT_STORY ? name : `${STORY_JOBS[profession]}-${name}`,
      title: { de: deTitle, ...Object.fromEntries(LANG_ORDER.map((l, i) => [l, nativeTitles[i]])) },
      sentences: lines.map((line) => {
        const [german, ...native] = line.split(" / ");
        return {
          german: parseChunks(german),
          native: Object.fromEntries(LANG_ORDER.map((l, i) => [l, parseChunks(native[i])])),
        };
      }),
    };
  });
}

const FILES = import.meta.glob<string>("./stories/*.txt", { query: "?raw", import: "default" });

/** Loads the six stories of one profession. */
export async function loadStories(profession: Profession): Promise<Story[]> {
  return parseStories(profession, await FILES[`./stories/${STORY_JOBS[profession]}.txt`]());
}

/** Address of a story. */
export function storyPath(id: string): string {
  return `/pribehy/${id}`;
}

/** Canonical address: the default story is the one shown at /pribehy. */
export function storyCanonical(id: string): string {
  return id === DEFAULT_STORY ? "/pribehy" : storyPath(id);
}
