import {
  FILL_QUESTIONS, QUESTIONS, filterByProfession, getGermanWordFromText, type FillQuestion, type Profession, type Question,
} from "@/game/vocabularyData";
import { filterBySelectedLevels, loadLevels, loadProfessions, type LevelChoice } from "@/redesign/selection";

// The quiz interrupts a fast game and is often typed on a phone, so long words
// and sentences are left out.
export const MAX_NOUN_LENGTH = 12;
export const MAX_ANSWER_LENGTH = 10;
export const MAX_SENTENCE_LENGTH = 50;

/** Nouns for the article quiz (star), limited to the professions and level chosen on the homepage. */
export function articlePool(professions: Profession[] = loadProfessions(), levels: LevelChoice[] = loadLevels()): Question[] {
  return filterBySelectedLevels(filterByProfession(QUESTIONS, professions), levels).filter(
    (q) => getGermanWordFromText(q.text).length <= MAX_NOUN_LENGTH
  );
}

/** Sentences for the fill-in quiz (sombrero), limited the same way. */
export function fillPool(professions: Profession[] = loadProfessions(), levels: LevelChoice[] = loadLevels()): FillQuestion[] {
  return filterBySelectedLevels(filterByProfession(FILL_QUESTIONS, professions), levels).filter(
    (q) => q.answer.length <= MAX_ANSWER_LENGTH && q.sentence.length <= MAX_SENTENCE_LENGTH
  );
}

/** Draws items in random order; nothing repeats until every item has been drawn. */
export function createDeck<T>(items: T[]): () => T {
  let rest: T[] = [];
  return () => {
    if (rest.length === 0) rest = [...items];
    return rest.splice(Math.floor(Math.random() * rest.length), 1)[0];
  };
}
