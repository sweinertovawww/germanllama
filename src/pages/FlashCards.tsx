import { useState, useMemo, useCallback } from "react";
import SEOHead from "@/components/SEOHead";
import { useRedesignStrings } from "@/redesign/strings";
import { filterBySelectedLevels } from "@/redesign/selection";
import { useAutoStartFromHome } from "@/redesign/useAutoStart";
import { ChevronLeft, ChevronRight, BookOpen, ArrowLeft, Gamepad2 } from "lucide-react";
import { getAllFlashCards, filterByProfession, type FlashCard, type Profession } from "@/game/vocabularyData";
import germanLlamaLogo from "@/assets/germanllama-logo.png";
import { useProfessionFilter } from "@/hooks/useProfessionFilter";
import ProfessionFilter from "@/components/ProfessionFilter";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Lang } from "@/i18n/translations";

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function getCardFace(card: FlashCard, language: Lang): string {
  if (language === "de") return card.german;
  if (language === "cs") return card.czech;
  if (language === "ko") return card.ko;
  if (language === "pl") return card.pl ?? card.czech;
  if (language === "uk") return card.uk ?? card.en ?? card.czech;
  if (language === "sk") return card.sk ?? card.czech;
  return card.en ?? card.czech;
}

type Category = "mix" | "nouns" | "phrases" | "sentences";

const FlashCards = () => {
  const r = useRedesignStrings();
  const { t, lang, targetLanguage } = useLanguage();
  const allCardsRaw = useMemo(() => getAllFlashCards(), []);
  const profFilter = useProfessionFilter();

  const [inLobby, setInLobby] = useState(true);
  const [category, setCategory] = useState<Category>("mix");
  const [cards, setCards] = useState<FlashCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const startGame = useCallback(() => {
    let filtered = filterBySelectedLevels(filterByProfession(allCardsRaw, profFilter.selected));
    if (filtered.length === 0) {
      filtered = allCardsRaw.filter(c => c.profession === "obecné");
    }
    setCards(shuffleArray(filtered));
    setCurrentIndex(0);
    setFlipped(false);
    setCategory("mix");
    setInLobby(false);
  }, [allCardsRaw, profFilter.selected]);
  useAutoStartFromHome(startGame);

  const goToLobby = useCallback(() => {
    setInLobby(true);
    setCards([]);
    setCurrentIndex(0);
    setFlipped(false);
  }, []);

  const filteredByCategory = useCallback(
    (cat: Category, source: FlashCard[]) => {
      if (cat === "nouns") return source.filter((c) => c.type === "noun");
      if (cat === "phrases") return source.filter((c) => c.type === "phrase");
      if (cat === "sentences") return source.filter((c) => c.type === "sentence");
      return source;
    },
    []
  );

  const handleCategoryChange = useCallback(
    (cat: Category) => {
      const filtered = filterBySelectedLevels(filterByProfession(allCardsRaw, profFilter.selected));
      const byCat = filteredByCategory(cat, filtered);
      setCategory(cat);
      setFlipped(false);
      setCards(shuffleArray(byCat));
      setCurrentIndex(0);
    },
    [allCardsRaw, profFilter.selected, filteredByCategory]
  );

  const hasPhrases = useMemo(
    () => filterByProfession(allCardsRaw, profFilter.selected).some((c) => c.type === "phrase"),
    [allCardsRaw, profFilter.selected]
  );

  const card = cards[currentIndex];

  const goNext = useCallback(() => {
    setFlipped(false);
    setCurrentIndex((i) => (i + 1) % cards.length);
  }, [cards.length]);

  const goPrev = useCallback(() => {
    setFlipped(false);
    setCurrentIndex((i) => (i - 1 + cards.length) % cards.length);
  }, [cards.length]);

  return (
    <section className="py-4 sm:py-8 px-3 sm:px-4">
      <SEOHead title={`${r.games.karticky.name} | GermanLlama`} description={r.games.karticky.desc} canonical="/flashcards" />
      <div className="max-w-4xl mx-auto">
        {/* Instructions box */}
        <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-t-2xl px-4 sm:px-8 py-2 sm:py-2.5 text-center">
          <h2 className="font-game text-base sm:text-xl font-bold">
            {r.games.karticky.name}
          </h2>
        </div>
        <div className="bg-muted rounded-b-2xl border border-t-0 border-border px-4 sm:px-8 py-3 sm:py-4 shadow-sm mb-6 sm:mb-8">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="shrink-0 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-body font-bold text-foreground text-sm sm:text-base">{t("howToTitle")}</h3>
              <p className="font-body text-muted-foreground text-xs sm:text-sm leading-relaxed">
                {t("howToText")}
              </p>
              <p className="font-body text-muted-foreground text-xs sm:text-sm leading-relaxed mt-1">
                {t("howToText2")}
              </p>
            </div>
          </div>
        </div>

        {inLobby ? (
          /* === LOBBY === */
          <div className="flex flex-col items-center gap-4">
            <ProfessionFilter
              selected={profFilter.selected}
              onToggle={profFilter.toggle}
              onSelectAll={profFilter.selectAll}
              isAllSelected={profFilter.isAllSelected}
            />
            <button
              onClick={startGame}
              className="font-game text-sm sm:text-base px-10 sm:px-14 py-3 sm:py-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 transition-all shadow-lg flex items-center gap-2"
            >
              <Gamepad2 className="w-5 h-5" />
              {t("startGame")}
            </button>
          </div>
        ) : (
          /* === GAME === */
          <>
            {/* Top bar with back button */}
            <div className="flex items-center justify-between mb-4 px-1">
              <button
                onClick={goToLobby}
                className="font-game text-[10px] sm:text-xs border border-border text-muted-foreground px-2.5 py-1 rounded-lg hover:text-foreground hover:border-primary/50 transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" />
                {t("changeField")}
              </button>
              <span className="font-body text-sm text-muted-foreground">
                {currentIndex + 1} / {cards.length}
              </span>
            </div>

            {/* Category filter */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-4 sm:mb-6">
              {([
                { key: "nouns" as Category, label: t("wordsCategory") },
                ...(hasPhrases ? [{ key: "phrases" as Category, label: t("phrasesCategory") }] : []),
                { key: "sentences" as Category, label: t("sentencesCategory") },
                { key: "mix" as Category, label: t("mixCategory") },
              ]).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => handleCategoryChange(key)}
                  className={`font-body font-semibold text-[11px] sm:text-xs px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border transition-all active:scale-95 ${
                    category === key
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Card */}
            {card && (
              <div className="flex flex-col items-center">
                <div
                  className="w-full max-w-md aspect-[3/2] cursor-pointer mb-4 sm:mb-6"
                  onClick={() => setFlipped((f) => !f)}
                >
                  <div className="relative w-full h-full">
                    {/* Front */}
                    <div
                      className="absolute inset-0 rounded-2xl border-2 border-border bg-card shadow-lg flex flex-col items-center justify-center p-6 sm:p-8 transition-all duration-300"
                      style={{
                        display: flipped ? "none" : "flex",
                        opacity: flipped ? 0 : 1,
                        transform: flipped ? "scale(0.98)" : "scale(1)",
                      }}
                    >
                      <img
                        src={germanLlamaLogo}
                        alt="GermanLlama"
                        className="absolute top-3 left-3 sm:top-4 sm:left-4 w-8 h-8 sm:w-10 sm:h-10 rounded-md opacity-60"
                      />
                      <div className="flex flex-col items-center gap-2 w-full">
                        <span className="text-[10px] sm:text-xs font-body text-muted-foreground uppercase tracking-wider">
                          {t(card.type)}
                        </span>
                        <p
                          className={`font-body font-bold text-foreground text-center break-words hyphens-auto ${card.type !== "noun" ? "text-base sm:text-xl" : "text-xl sm:text-3xl"}`}
                          style={{ lineHeight: 1.5, marginBottom: "0.5em" }}
                        >
                          {getCardFace(card, targetLanguage)}
                        </p>
                        <span className="text-[10px] sm:text-xs font-body text-muted-foreground">
                          {t("clickToFlip")}
                        </span>
                      </div>
                    </div>

                    {/* Back */}
                    <div
                      className="absolute inset-0 rounded-2xl border-2 border-primary bg-primary/5 shadow-lg flex flex-col items-center justify-center p-6 sm:p-8 transition-all duration-300"
                      style={{
                        display: flipped ? "flex" : "none",
                        opacity: flipped ? 1 : 0,
                        transform: flipped ? "scale(1)" : "scale(0.98)",
                      }}
                    >
                      <img
                        src={germanLlamaLogo}
                        alt="GermanLlama"
                        className="absolute top-3 left-3 sm:top-4 sm:left-4 w-8 h-8 sm:w-10 sm:h-10 rounded-md opacity-60"
                      />
                      <div className="flex flex-col items-center gap-2 w-full">
                        <span className="text-[10px] sm:text-xs font-body text-primary uppercase tracking-wider font-semibold">
                          {t("translationLabel")}
                        </span>
                        <p
                          className={`font-body font-bold text-foreground text-center break-words hyphens-auto ${card.type !== "noun" ? "text-base sm:text-xl" : "text-xl sm:text-3xl"}`}
                          style={{ lineHeight: 1.5, marginBottom: "0.5em" }}
                        >
                          {getCardFace(card, lang)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-3 sm:gap-4">
                  <button
                    onClick={goPrev}
                    className="flex items-center gap-1 font-body font-semibold text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl border-2 border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted active:scale-95 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {t("previous")}
                  </button>
                  <button
                    onClick={goNext}
                    className="flex items-center gap-1 font-body font-semibold text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl border-2 border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted active:scale-95 transition-all"
                  >
                    {t("next")}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default FlashCards;
