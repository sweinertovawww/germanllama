import { useRedesignStrings } from "@/redesign/strings";
import SEOHead from "@/components/SEOHead";
import ScrabbleGame from "@/game/scrabble/ScrabbleGame";
import { useLanguage } from "@/contexts/LanguageContext";

const Scrabble = () => {
  const { t, lang } = useLanguage();
  const r = useRedesignStrings();

  return (
    <>
      <SEOHead
        title={lang === "cs" ? "Scrabble – křížovka ze slovíček | GermanLlama" : `Scrabble – ${t("slogan")} | GermanLlama`}
        description={lang === "cs" ? "Skládej německá slovíčka do křížovky. Přetahuj písmena a procvičuj slovní zásobu hravě." : r.games.scrabble.desc}
        canonical="/scrabble"
      />
      <section className="py-4 sm:py-6 px-3 sm:px-4">
        <div className="max-w-4xl mx-auto text-center mb-4">
          <h1 className="font-game text-xl sm:text-2xl text-foreground">Scrabble</h1>
          <p className="font-body text-sm text-muted-foreground">{t("scrabblePageDesc")}</p>
        </div>
        <ScrabbleGame />
      </section>
    </>
  );
};

export default Scrabble;
