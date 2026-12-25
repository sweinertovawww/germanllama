import React from "react";
import { Check, ArrowLeftRight } from "lucide-react";
import { MatchedPairData } from "@/hooks/useWortpaare";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Lang } from "@/i18n/translations";

interface MatchedPairProps {
  data: MatchedPairData;
}

function getTranslation(lang: Lang, pair: MatchedPairData["pair"], side: "a" | "b"): string {
  if (lang === "de") return "";
  return (side === "a" ? pair.trA : pair.trB)[lang];
}

const MatchedPair: React.FC<MatchedPairProps> = ({ data }) => {
  const { pair } = data;
  const { lang, t } = useLanguage();
  const isSynonym = pair.type === "synonym";

  return (
    <div className="flex items-center gap-2 sm:gap-3 rounded-xl border-2 border-border/60 bg-muted/50 px-3 py-2.5 sm:px-4 sm:py-3 opacity-90">
      {/* Word A */}
      <div className="flex-1 text-center">
        <p className="font-body font-bold text-sm sm:text-base text-foreground/70">{pair.a}</p>
        <p className="font-body text-xs text-muted-foreground">{getTranslation(lang, pair, "a")}</p>
      </div>

      {/* Badge */}
      <div className="flex flex-col items-center gap-0.5 shrink-0">
        <ArrowLeftRight className="w-3.5 h-3.5 text-primary/60" />
        <span
          className={`text-[10px] font-body font-semibold px-2 py-0.5 rounded-full ${
            isSynonym
              ? "bg-primary/15 text-primary"
              : "bg-accent/20 text-accent-foreground"
          }`}
        >
          {t(isSynonym ? "synonymLabel" : "antonymLabel")}
        </span>
      </div>

      {/* Word B */}
      <div className="flex-1 text-center">
        <p className="font-body font-bold text-sm sm:text-base text-foreground/70">{pair.b}</p>
        <p className="font-body text-xs text-muted-foreground">{getTranslation(lang, pair, "b")}</p>
      </div>

      <Check className="w-4 h-4 text-leaf shrink-0" />
    </div>
  );
};

export default MatchedPair;
