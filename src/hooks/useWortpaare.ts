import { useState, useEffect, useCallback, useMemo } from "react";
import { WORD_PAIRS, pickPairs, type WordPair } from "@/game/wordPairs";
import { filterByLevel, type Level } from "@/game/vocabularyData";
import { filterBySelectedLevels } from "@/redesign/selection";

export interface GameCard {
  id: string;
  pairId: string;
  word: string;
  side: "a" | "b";
}

export interface MatchedPairData {
  pair: WordPair;
}

export const pairId = (pair: WordPair) => `${pair.a}-${pair.b}`;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function useWortpaare(pairCount = 6, levelOverride?: Level) {
  // A fixed level (beginner Challenge) wins; otherwise the level chosen on the homepage
  const allPairs = useMemo(
    () => (levelOverride ? filterByLevel(WORD_PAIRS, levelOverride) : filterBySelectedLevels(WORD_PAIRS)),
    [levelOverride]
  );
  const [gamePairs, setGamePairs] = useState<WordPair[]>([]);
  const [cards, setCards] = useState<GameCard[]>([]);
  const [matched, setMatched] = useState<MatchedPairData[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [shaking, setShaking] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const startGame = useCallback(() => {
    if (allPairs.length === 0) return;
    const selected = pickPairs(allPairs, pairCount);
    setGamePairs(selected);
    const gameCards: GameCard[] = [];
    selected.forEach((pair) => {
      gameCards.push({ id: `${pairId(pair)}-a`, pairId: pairId(pair), word: pair.a, side: "a" });
      gameCards.push({ id: `${pairId(pair)}-b`, pairId: pairId(pair), word: pair.b, side: "b" });
    });
    setCards(shuffle(gameCards));
    setMatched([]);
    setSelected(null);
    setShaking(null);
    setCompleted(false);
  }, [allPairs, pairCount]);

  // Start the first round
  useEffect(() => {
    if (allPairs.length > 0 && gamePairs.length === 0) {
      startGame();
    }
  }, [allPairs, gamePairs.length, startGame]);

  const selectCard = useCallback((cardId: string) => {
    if (shaking) return;
    // If already matched, ignore
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;
    if (matched.some((m) => pairId(m.pair) === card.pairId)) return;

    if (!selected) {
      setSelected(cardId);
      return;
    }

    if (selected === cardId) {
      setSelected(null);
      return;
    }

    const firstCard = cards.find((c) => c.id === selected);
    if (!firstCard) { setSelected(null); return; }

    // Check match
    if (firstCard.pairId === card.pairId && firstCard.side !== card.side) {
      // Correct match
      const pair = gamePairs.find((p) => pairId(p) === card.pairId)!;
      const newMatched = [...matched, { pair }];
      setMatched(newMatched);
      setSelected(null);
      if (newMatched.length === gamePairs.length) {
        setCompleted(true);
      }
    } else {
      // Wrong match
      setShaking(cardId);
      setTimeout(() => {
        setShaking(null);
        setSelected(null);
      }, 500);
    }
  }, [selected, cards, matched, gamePairs, shaking]);

  const remainingCards = cards.filter(
    (c) => !matched.some((m) => pairId(m.pair) === c.pairId)
  );

  return {
    cards: remainingCards,
    matched,
    selected,
    shaking,
    completed,
    selectCard,
    startGame,
  };
}
