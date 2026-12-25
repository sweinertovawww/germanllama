import { QUESTIONS, filterByLevel, filterByProfession, type Profession, type Level } from "@/game/vocabularyData";
import { filterBySelectedLevels } from "@/redesign/selection";

export interface WordEntry {
  german: string;
  czech: string;
  ko: string;
  en: string;
  pl: string;
  uk?: string;
  sk?: string;
  article: string;
}

export interface PlacedWord {
  word: string;
  entry: WordEntry;
  row: number;
  col: number;
  direction: "H" | "V";
  number: number;
}

export interface CrosswordData {
  grid: (string | null)[][];
  placed: PlacedWord[];
  rows: number;
  cols: number;
}

/** Board limits in cells, so the whole crossword fits on a small phone. */
export const MAX_COLS = 8;
export const MAX_ROWS = 10;
const MIN_WORD_LENGTH = 3;
const MAX_WORD_LENGTH = Math.max(MAX_COLS, MAX_ROWS);
const MAX_ATTEMPTS = 60;

const ARTICLES = ["der", "die", "das"];

function getGermanWord(text: string): string {
  const m = text.match(/má\s+(.+?)\?/);
  return m ? m[1].trim() : text.replace("?", "").trim();
}

/**
 * Only plain one-word nouns that fit the board: no spaces, hyphens, digits
 * or "ß" (it would turn into two letters in capitals).
 */
function fitsBoard(word: string): boolean {
  return /^[A-Za-zÄÖÜäöü]+$/.test(word) && word.length >= MIN_WORD_LENGTH && word.length <= MAX_WORD_LENGTH;
}

/** A fixed level (beginner Challenge) wins; otherwise professions + the level chosen on the homepage. */
export function getWordsForProfession(professions: Profession[], level?: Level): WordEntry[] {
  const qs = level
    ? filterByLevel(QUESTIONS, level)
    : filterBySelectedLevels(filterByProfession(QUESTIONS, professions));

  return qs
    .filter(q => fitsBoard(getGermanWord(q.text)))
    .map(q => ({
      german: getGermanWord(q.text).toUpperCase(),
      czech: q.translation,
      ko: q.translationKo,
      en: q.translationEn ?? q.translation,
      pl: q.translationPl ?? q.translation,
      uk: q.translationUk ?? q.translationEn ?? q.translation,
      sk: q.translationSk ?? q.translation,
      article: ARTICLES[q.correct],
    }));
}

function shuffle<T>(arr: T[]): T[] {
  const s = [...arr];
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  return s;
}

interface Bounds {
  minR: number;
  maxR: number;
  minC: number;
  maxC: number;
}

function extendBounds(b: Bounds | null, length: number, row: number, col: number, dir: "H" | "V"): Bounds {
  const endR = dir === "H" ? row : row + length - 1;
  const endC = dir === "H" ? col + length - 1 : col;
  if (!b) return { minR: row, maxR: endR, minC: col, maxC: endC };
  return {
    minR: Math.min(b.minR, row),
    maxR: Math.max(b.maxR, endR),
    minC: Math.min(b.minC, col),
    maxC: Math.max(b.maxC, endC),
  };
}

function fitsBounds(b: Bounds): boolean {
  return b.maxC - b.minC < MAX_COLS && b.maxR - b.minR < MAX_ROWS;
}

/** Tries several random layouts and keeps the one with the most words. */
export function generateCrossword(words: WordEntry[], maxWords = 7): CrosswordData {
  let best: CrosswordData = { grid: [], placed: [], rows: 0, cols: 0 };
  for (let attempt = 0; attempt < MAX_ATTEMPTS && best.placed.length < maxWords; attempt++) {
    const layout = buildLayout(shuffle(words), maxWords);
    if (layout.placed.length > best.placed.length) best = layout;
  }
  return best;
}

function buildLayout(candidates: WordEntry[], maxWords: number): CrosswordData {
  // Twice the board in each direction, so the layout can grow either way from the centre
  const SIZE = 2 * MAX_WORD_LENGTH + 2;
  const grid: (string | null)[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const placed: PlacedWord[] = [];
  let bounds: Bounds | null = null;

  const place = (entry: WordEntry, row: number, col: number, direction: "H" | "V", next: Bounds) => {
    const word = entry.german;
    for (let i = 0; i < word.length; i++) {
      grid[direction === "H" ? row : row + i][direction === "H" ? col + i : col] = word[i];
    }
    placed.push({ word, entry, row, col, direction, number: placed.length + 1 });
    bounds = next;
  };

  const findSpot = (word: string): { row: number; col: number; dir: "H" | "V"; next: Bounds } | null => {
    for (const p of placed) {
      const dir = p.direction === "H" ? "V" : "H";
      for (let pi = 0; pi < p.word.length; pi++) {
        for (let wi = 0; wi < word.length; wi++) {
          if (p.word[pi] !== word[wi]) continue;
          const row = p.direction === "H" ? p.row - wi : p.row + pi;
          const col = p.direction === "H" ? p.col + pi : p.col - wi;
          const next = extendBounds(bounds, word.length, row, col, dir);
          if (fitsBounds(next) && canPlace(grid, word, row, col, dir)) return { row, col, dir, next };
        }
      }
    }
    return null;
  };

  for (const entry of candidates) {
    if (placed.length >= maxWords) break;
    const word = entry.german;
    if (placed.length === 0) {
      // Words longer than the board is wide can only go down
      const dir = word.length <= MAX_COLS ? "H" : "V";
      const start = Math.floor((SIZE - word.length) / 2);
      const middle = Math.floor(SIZE / 2);
      const row = dir === "H" ? middle : start;
      const col = dir === "H" ? start : middle;
      const next = extendBounds(null, word.length, row, col, dir);
      if (fitsBounds(next)) place(entry, row, col, dir, next);
      continue;
    }
    const spot = findSpot(word);
    if (spot) place(entry, spot.row, spot.col, spot.dir, spot.next);
  }

  if (!bounds) return { grid: [], placed: [], rows: 0, cols: 0 };
  const { minR, maxR, minC, maxC } = bounds as Bounds;
  return {
    grid: grid.slice(minR, maxR + 1).map(r => r.slice(minC, maxC + 1)),
    placed: placed.map(p => ({ ...p, row: p.row - minR, col: p.col - minC })),
    rows: maxR - minR + 1,
    cols: maxC - minC + 1,
  };
}

function canPlace(
  grid: (string | null)[][],
  word: string,
  row: number,
  col: number,
  dir: "H" | "V"
): boolean {
  const SIZE = grid.length;

  for (let i = 0; i < word.length; i++) {
    const r = dir === "H" ? row : row + i;
    const c = dir === "H" ? col + i : col;

    if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) return false;

    const existing = grid[r][c];
    if (existing !== null && existing !== word[i]) return false;

    // Check adjacent cells (perpendicular)
    if (existing === null) {
      if (dir === "H") {
        // Check above and below
        if (r > 0 && grid[r - 1][c] !== null) return false;
        if (r < SIZE - 1 && grid[r + 1][c] !== null) return false;
      } else {
        // Check left and right
        if (c > 0 && grid[r][c - 1] !== null) return false;
        if (c < SIZE - 1 && grid[r][c + 1] !== null) return false;
      }
    }
  }

  // Check cell before and after word
  if (dir === "H") {
    if (col > 0 && grid[row][col - 1] !== null) return false;
    if (col + word.length < SIZE && grid[row][col + word.length] !== null) return false;
  } else {
    if (row > 0 && grid[row - 1][col] !== null) return false;
    if (row + word.length < SIZE && grid[row + word.length][col] !== null) return false;
  }

  return true;
}
