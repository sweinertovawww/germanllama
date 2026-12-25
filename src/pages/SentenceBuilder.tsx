import type { Profession } from "@/game/vocabularyData";
import React, { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { filterBySelectedLevels } from "@/redesign/selection";
import SEOHead from "@/components/SEOHead";
import { useRedesignStrings } from "@/redesign/strings";
import { useAutoStartFromHome } from "@/redesign/useAutoStart";
import { jobLabelKey } from "@/redesign/data";
import { FILL_QUESTIONS, filterByProfession, filterByLevel, type Level } from "@/game/vocabularyData";
import { useProfessionFilter } from "@/hooks/useProfessionFilter";
import ProfessionFilter from "@/components/ProfessionFilter";
import { Copy, Check, ArrowRight, GripVertical, PuzzleIcon } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLanguage } from "@/contexts/LanguageContext";
import { currentShareUrl } from "@/lib/utils";

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const SENTENCES_PER_ROUND = 5;

interface SentencePair {
  id: number;
  fullGerman: string;
  translation: string;
  translationKo: string;
  translationEn: string;
  translationPl: string;
  translationUk: string;
  translationSk: string;
  start: string;
  end: string;
  matched: boolean;
  profession: Profession;
}

function splitSentence(sentence: string): { start: string; end: string } {
  const words = sentence.split(" ");
  const splitAt = Math.min(2, Math.max(1, Math.floor(words.length / 2)));
  return {
    start: words.slice(0, splitAt).join(" "),
    end: words.slice(splitAt).join(" "),
  };
}

function makePairs(questions: typeof FILL_QUESTIONS): SentencePair[] {
  return questions.map((q, i) => {
    const full = q.sentence.replace("___", q.answer);
    const { start, end } = splitSentence(full);
    return {
      id: i,
      fullGerman: full,
      translation: q.translation,
      translationKo: q.translationKo,
      translationEn: q.translationEn ?? q.translation,
      translationPl: q.translationPl ?? q.translation,
      translationUk: q.translationUk ?? q.translationEn ?? q.translation,
      translationSk: q.translationSk ?? q.translation,
      start,
      end,
      matched: false,
      profession: q.profession,
    };
  });
}

// Saved pairs may carry translations from an older data version (e.g. the
// April 2026 bug that put Korean into the Czech field), so refresh them from
// the current FILL_QUESTIONS. Returns null if any sentence no longer exists.
function refreshTranslations(saved: SentencePair[]): SentencePair[] | null {
  const byGerman = new Map(
    FILL_QUESTIONS.map((q) => [q.sentence.replace("___", q.answer), q] as const)
  );
  const refreshed: SentencePair[] = [];
  for (const pair of saved) {
    const q = byGerman.get(pair.fullGerman);
    if (!q) return null;
    const [fresh] = makePairs([q]);
    refreshed.push({ ...pair, ...fresh, id: pair.id, matched: pair.matched });
  }
  return refreshed;
}

// Draggable end piece (desktop DnD)
function DraggableEnd({
  id,
  text,
  disabled,
  selected,
  onTap,
}: {
  id: string;
  text: string;
  disabled: boolean;
  selected: boolean;
  onTap: () => void;
}) {
  const { t } = useLanguage();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id, disabled });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onTap}
      style={{ touchAction: "none" }}
      className={`flex items-center gap-2 px-4 py-3 sm:px-4 sm:py-3 rounded-lg border-2 font-body text-sm sm:text-sm cursor-grab active:cursor-grabbing select-none transition-all ${
        isDragging
          ? "opacity-30 border-primary/30 bg-muted/50"
          : selected
            ? "border-gold bg-sel-soft shadow-md ring-2 ring-gold/40"
            : disabled
              ? "opacity-40 border-border bg-muted/30 cursor-default"
              : "border-border bg-card hover:border-primary/50 hover:shadow-sm"
      }`}
    >
      <GripVertical className="w-4 h-4 text-muted-foreground shrink-0 hidden sm:block" />
      <span className="text-foreground font-semibold">{text}</span>
      {selected && (
        <span className="ml-auto text-[10px] font-game text-primary animate-pulse">{t("selected")}</span>
      )}
    </div>
  );
}

// Droppable slot
function DroppableSlot({
  id,
  matched,
  matchedText,
  isOver,
  clickable,
  onTap,
}: {
  id: string;
  matched: boolean;
  matchedText?: string;
  isOver: boolean;
  clickable: boolean;
  onTap: () => void;
}) {
  const { t } = useLanguage();
  const { setNodeRef } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      onClick={onTap}
      className={`min-h-[44px] sm:min-h-[44px] rounded-lg border-2 px-3 py-2.5 sm:px-4 sm:py-2.5 transition-all flex items-center ${
        matched
          ? "border-solid border-leaf bg-leaf-soft"
          : isOver
            ? "border-dashed border-primary bg-primary/5 scale-[1.02]"
            : clickable
              ? "border-dashed border-primary/50 bg-primary/5 cursor-pointer animate-pulse"
              : "border-dashed border-border bg-muted/30"
      }`}
    >
      {matched ? (
        <span className="font-body text-sm font-bold text-leaf">{matchedText}</span>
      ) : clickable ? (
        <span className="font-body text-xs text-primary font-semibold">{t("tapHere")}</span>
      ) : (
        <span className="font-body text-[10px] sm:text-xs text-muted-foreground italic">
          {t("dragOrTap")}
        </span>
      )}
    </div>
  );
}

interface SentenceBuilderProps {
  onGameComplete?: (score: number) => void;
  challengeMode?: boolean;
  levelOverride?: Level;
}

const SentenceBuilder = ({ onGameComplete, challengeMode = false, levelOverride }: SentenceBuilderProps) => {
  const isMobile = useIsMobile();
  const r = useRedesignStrings();
  const { t, lang } = useLanguage();
  const profFilter = useProfessionFilter();
  const filteredQuestions = useMemo(
    () => levelOverride ? filterByLevel(FILL_QUESTIONS, levelOverride) : filterBySelectedLevels(filterByProfession(FILL_QUESTIONS, profFilter.selected)),
    [profFilter.selected, levelOverride]
  );
  // --- localStorage persistence ---
  const STORAGE_KEY = "sb-game-state";

  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        pairs: SentencePair[];
        score: number;
        totalScore: number;
        completedRounds: number;
      };
      const pairs = refreshTranslations(parsed.pairs);
      if (!pairs) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return { ...parsed, pairs };
    } catch { return null; }
  };

  const saved = useRef(challengeMode ? null : loadSaved());

  const [inLobby, setInLobby] = useState(challengeMode ? false : !saved.current);
  const [pairs, setPairs] = useState<SentencePair[]>(saved.current?.pairs ?? []);
  const [score, setScore] = useState(saved.current?.score ?? 0);
  const [totalScore, setTotalScore] = useState(saved.current?.totalScore ?? 0);
  const [completedRounds, setCompletedRounds] = useState(saved.current?.completedRounds ?? 0);
  const [copied, setCopied] = useState(false);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [overSlotId, setOverSlotId] = useState<string | null>(null);
  const [selectedEndId, setSelectedEndId] = useState<number | null>(null);

  // Persist game state on every meaningful change (skip in challenge mode)
  React.useEffect(() => {
    if (challengeMode) return;
    if (inLobby || pairs.length === 0) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ pairs, score, totalScore, completedRounds }));
  }, [inLobby, pairs, score, totalScore, completedRounds, challengeMode]);

  // Queue-based approach: a ref holds a pre-shuffled queue of all sentences.
  const queueRef = useRef<typeof FILL_QUESTIONS>([]);

  const popRound = useCallback(() => {
    if (queueRef.current.length < SENTENCES_PER_ROUND) {
      queueRef.current = shuffleArray(filteredQuestions);
    }
    const batch = queueRef.current.splice(0, SENTENCES_PER_ROUND);
    return makePairs(batch);
  }, [filteredQuestions]);

  const startGame = useCallback(() => {
    queueRef.current = shuffleArray(filteredQuestions);
    setPairs(popRound());
    setScore(0);
    setTotalScore(0);
    setCompletedRounds(0);
    setSelectedEndId(null);
    setInLobby(false);
  }, [filteredQuestions, popRound]);
  useAutoStartFromHome(startGame, !challengeMode);

  const goToLobby = useCallback(() => {
    setInLobby(true);
    setPairs([]);
    setScore(0);
    setSelectedEndId(null);
    queueRef.current = [];
  }, []);

  const availableEnds = useMemo(() => {
    const matched = new Set(pairs.filter((p) => p.matched).map((p) => p.id));
    return shuffleArray(pairs.filter((p) => !matched.has(p.id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairs.map(p => p.matched).join(",")]);

  const allMatched = pairs.every((p) => p.matched);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
    setSelectedEndId(null);
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    setOverSlotId(event.over?.id ? String(event.over.id) : null);
  }, []);

  const tryMatch = useCallback((endId: number, slotId: number) => {
    if (endId === slotId) {
      setPairs((prev) =>
        prev.map((p) => (p.id === slotId ? { ...p, matched: true } : p))
      );
      setScore((s) => s + 1);
      setSelectedEndId(null);
      return true;
    }
    return false;
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveDragId(null);
      setOverSlotId(null);
      const { active, over } = event;
      if (!over) return;

      const draggedEndId = parseInt(String(active.id).replace("end-", ""));
      const slotId = parseInt(String(over.id).replace("slot-", ""));
      if (isNaN(draggedEndId) || isNaN(slotId)) return;

      tryMatch(draggedEndId, slotId);
    },
    [tryMatch]
  );

  const handleEndTap = useCallback((endId: number) => {
    setSelectedEndId((prev) => (prev === endId ? null : endId));
  }, []);

  const handleSlotTap = useCallback(
    (slotId: number) => {
      if (selectedEndId === null) return;
      const matched = tryMatch(selectedEndId, slotId);
      if (!matched) {
        setSelectedEndId(null);
      }
    },
    [selectedEndId, tryMatch]
  );

  const handleNextRound = () => {
    setTotalScore(prev => prev + score);
    setCompletedRounds(prev => prev + 1);
    setScore(0);
    setSelectedEndId(null);
    setPairs(popRound());
  };

  const handleCopy = () => {
    const finalScore = totalScore + score;
    const finalRounds = completedRounds + (allMatched ? 1 : 0);
    navigator.clipboard.writeText(
      t("shareSentenceBuilder", { score: String(finalScore), rounds: String(finalRounds), url: currentShareUrl(lang) })
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeDragText = useMemo(() => {
    if (!activeDragId) return "";
    const id = parseInt(activeDragId.replace("end-", ""));
    return pairs.find((p) => p.id === id)?.end ?? "";
  }, [activeDragId, pairs]);

  const completionCalledRef = useRef(false);

  // Challenge: auto-start without lobby
  useEffect(() => {
    if (!challengeMode) return;
    startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Challenge: fire onGameComplete when round is complete
  useEffect(() => {
    if (!challengeMode || !allMatched || pairs.length === 0) return;
    if (completionCalledRef.current) return;
    completionCalledRef.current = true;
    const challengeScore = score * 20;
    const timer = setTimeout(() => onGameComplete?.(challengeScore), 1500);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allMatched]);



  return (
    <>
      {!challengeMode && <SEOHead title={`${r.games.vety.name} | GermanLlama`} description={r.games.vety.desc} canonical="/skladani-vet" />}
      {/* Rules */}
      <section className="py-4 sm:py-8 px-3 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-t-2xl px-4 sm:px-8 py-2 sm:py-2.5 text-center">
            <h2 className="font-game text-base sm:text-xl font-bold">{t("gameRules")}</h2>
          </div>
          <div className="bg-muted rounded-b-2xl border border-t-0 border-border px-4 sm:px-8 py-3 sm:py-4 shadow-sm">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="shrink-0 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center">
                <PuzzleIcon className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
              </div>
              <div>
                <h3 className="font-body font-bold text-foreground text-sm sm:text-base">{t("sentenceBuilderName")}</h3>
                <p className="font-body text-muted-foreground text-xs sm:text-sm leading-relaxed">
                  {t("sentenceBuilderRuleText1")}
                  {" "}{t("sentenceBuilderRuleText2")}
                  <br />
                  {t("sentenceBuilderRuleText3")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {inLobby ? (
        <section className="px-3 sm:px-4 pb-8">
          <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
            <ProfessionFilter selected={profFilter.selected} onToggle={profFilter.toggle} onSelectAll={profFilter.selectAll} isAllSelected={profFilter.isAllSelected} />
            <button
              onClick={startGame}
              className="font-game text-sm sm:text-base px-10 sm:px-14 py-3 sm:py-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 transition-all shadow-lg"
            >
              🎮 {t("startGame")}
            </button>
          </div>
        </section>
      ) : (
      <>
      {/* Game Area */}
      <section className="px-3 sm:px-4 pb-8">
        <div className="max-w-4xl mx-auto">
          {/* Score */}
          <div className="flex items-center justify-between mb-5 px-1">
            <span className="font-game text-[10px] sm:text-xs text-muted-foreground">
              {t("round")}: {completedRounds + 1}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={goToLobby}
                className="font-game text-[10px] sm:text-xs border border-border text-muted-foreground px-2.5 py-1 rounded-lg hover:text-foreground hover:border-primary/50 transition-colors"
              >
                ← {t("changeField")}
              </button>
              <span className="font-game text-[10px] sm:text-xs text-foreground">
                ✅ {score}/{SENTENCES_PER_ROUND}
              </span>
            </div>
          </div>

          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            {/* Mobile: vertical stack. Desktop: side by side */}
            <div className="flex flex-col md:grid md:grid-cols-2 gap-6">
              {/* Sentence starts with drop zones */}
              <div className="space-y-3">
                <h3 className="font-game text-[10px] sm:text-xs text-muted-foreground mb-2">
                  {t("sentenceStarts")}
                </h3>
                {pairs.map((pair) => (
                  <div
                    key={pair.id}
                    className={`rounded-xl border-2 p-3 sm:p-4 transition-all ${
                      pair.matched ? "border-leaf/50 bg-leaf-soft/60" : "border-border bg-card"
                    }`}
                  >
                    <p className="font-body text-xs text-muted-foreground mb-1.5 italic">
                      {lang === "ko" ? "🇰🇷" : lang === "pl" ? "🇵🇱" : lang === "en" ? "🇬🇧" : lang === "uk" ? "🇺🇦" : lang === "sk" ? "🇸🇰" : "🇨🇿"}{" "}
                      {lang === "ko" ? pair.translationKo : lang === "pl" ? pair.translationPl : lang === "en" ? pair.translationEn : lang === "uk" ? pair.translationUk : lang === "sk" ? pair.translationSk : pair.translation}
                    </p>
                    <span className="font-body text-[7px] sm:text-[8px] text-muted-foreground/60">[{t(jobLabelKey(pair.profession))}]</span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-body text-sm font-bold text-foreground whitespace-nowrap">
                        🇩🇪 {pair.start}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-[100px]">
                        <DroppableSlot
                          id={`slot-${pair.id}`}
                          matched={pair.matched}
                          matchedText={pair.end}
                          isOver={overSlotId === `slot-${pair.id}`}
                          clickable={selectedEndId !== null && !pair.matched}
                          onTap={() => handleSlotTap(pair.id)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Draggable / tappable ends */}
              <div className="space-y-3">
                <h3 className="font-game text-[10px] sm:text-xs text-muted-foreground mb-2">
                  {t("sentenceEnds")}
                </h3>
                {availableEnds.length > 0 ? (
                  <div className="space-y-2">
                    {availableEnds.map((pair) => (
                      <DraggableEnd
                        key={pair.id}
                        id={`end-${pair.id}`}
                        text={pair.end}
                        disabled={pair.matched}
                        selected={selectedEndId === pair.id}
                        onTap={() => handleEndTap(pair.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="font-body text-xs text-muted-foreground italic text-center py-4">
                    {t("allAssigned")}
                  </p>
                )}
              </div>
            </div>

            <DragOverlay>
              {activeDragId ? (
                <div className="flex items-center gap-2 px-4 py-3 rounded-lg border-2 border-primary bg-card shadow-lg font-body text-sm opacity-80">
                  <GripVertical className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-foreground font-semibold">{activeDragText}</span>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>

          {/* Win banner */}
          {allMatched && (
            <div className="mt-8 rounded-2xl border-2 border-primary p-6 sm:p-8 text-center space-y-4" style={{ background: `hsl(var(--share-bg))` }}>
              <div className="space-y-1">
                <h2 className="font-game text-sm sm:text-base text-foreground">{t("greatWork")}</h2>
                <p className="font-body text-xs sm:text-sm text-muted-foreground">
                  {t("allSentencesCorrect", { n: SENTENCES_PER_ROUND })}
                </p>
              </div>

              {/* Sparkle share section */}
              {!challengeMode && (
                <div className="flex flex-col items-center gap-3">
                  <span className="font-game text-[10px] sm:text-xs text-foreground">{t("shareBoast")}</span>
                  <div className="relative">
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
                      const rad = (angle * Math.PI) / 180;
                      const x = Math.cos(rad) * 38;
                      const y = Math.sin(rad) * 38;
                      return (
                        <span
                          key={i}
                          className="absolute left-1/2 top-1/2 text-xs pointer-events-none"
                          style={{
                            ["--sp-x" as string]: `${x}px`,
                            ["--sp-y" as string]: `${y}px`,
                            animation: `sparkle-burst 1.6s ease-in-out ${(i * 0.2).toFixed(1)}s infinite`,
                          }}
                        >
                          ✨
                        </span>
                      );
                    })}
                    <button
                      onClick={handleCopy}
                      className="relative z-10 flex items-center gap-2 font-game text-xs px-5 py-3 rounded-xl bg-primary text-primary-foreground hover:scale-105 transition-transform shadow-md"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? t("copied") : t("copy")}
                    </button>
                  </div>
                </div>
              )}

              {!challengeMode && (
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <button
                    onClick={handleNextRound}
                    className="font-game text-xs px-6 py-3 rounded-xl bg-accent text-accent-foreground hover:scale-105 transition-transform shadow-md"
                  >
                    {t("nextSentences")}
                  </button>
                  <button
                    onClick={goToLobby}
                    className="font-game text-xs border-2 border-border text-muted-foreground px-5 py-2.5 rounded-xl hover:border-primary/50 hover:text-foreground transition-colors"
                  >
                    {t("changeField")}
                  </button>
                </div>
              )}
              {challengeMode && (
                <p className="font-game text-xs text-muted-foreground">⏳ {t("challengeNextGame")} ...</p>
              )}
            </div>
          )}
        </div>
      </section>
      </>
      )}
    </>
  );
};

export default SentenceBuilder;
