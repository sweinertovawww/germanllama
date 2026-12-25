/** Lower case, no punctuation, single spaces; umlauts either dropped (ü -> u) or written out (ü -> ue). */
function normalize(text: string, umlauts: "drop" | "expand"): string {
  let s = text.toLowerCase().replace(/ß/g, "ss");
  if (umlauts === "expand") s = s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Number of single-letter edits between two texts. */
function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[b.length];
}

/**
 * Checks a whole typed phrase. Case, punctuation and the way umlauts are typed
 * do not matter; longer phrases also forgive one typo.
 */
export function isPhraseCorrect(input: string, expected: string): boolean {
  return (["drop", "expand"] as const).some((mode) => {
    const typed = normalize(input, mode);
    const right = normalize(expected, mode);
    if (!typed) return false;
    return typed === right || (right.length >= 10 && distance(typed, right) <= 1);
  });
}

/** Longer phrases take too long to type while the clock is running. */
export const MAX_TYPED_WORDS = 4;

export function isShortPhrase(phrase: string): boolean {
  return phrase.trim().split(/\s+/).length <= MAX_TYPED_WORDS;
}

/** "Einen Moment, bitte." -> "E···· M·····, b····." */
export function phraseHint(phrase: string): string {
  return phrase.replace(/\p{L}+/gu, (word) => word[0] + "·".repeat(word.length - 1));
}
