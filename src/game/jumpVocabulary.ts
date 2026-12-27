import {
  FILL_QUESTIONS, QUESTIONS, filterByProfession, type FillQuestion, type Profession, type Question,
} from "@/game/vocabularyData";
import { filterBySelectedLevels, loadLevels, loadProfessions, type LevelChoice } from "@/redesign/selection";

/** Nouns for the article quiz (star), limited to the professions and level chosen on the homepage. */
export function articlePool(professions: Profession[] = loadProfessions(), levels: LevelChoice[] = loadLevels()): Question[] {
  return filterBySelectedLevels(filterByProfession(QUESTIONS, professions), levels);
}

/** Sentences for the fill-in quiz (sombrero), limited the same way. */
export function fillPool(professions: Profession[] = loadProfessions(), levels: LevelChoice[] = loadLevels()): FillQuestion[] {
  return filterBySelectedLevels(filterByProfession(FILL_QUESTIONS, professions), levels);
}

/** Draws items in random order; nothing repeats until every item has been drawn. */
export function createDeck<T>(items: T[]): () => T {
  let rest: T[] = [];
  return () => {
    if (rest.length === 0) rest = [...items];
    return rest.splice(Math.floor(Math.random() * rest.length), 1)[0];
  };
}
