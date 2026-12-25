import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import { useLanguage } from "@/contexts/LanguageContext";

const NotFound = () => {
  const { t } = useLanguage();

  return (
    <section className="max-w-xl mx-auto px-6 py-14 md:py-24 flex flex-col items-center gap-5 text-center">
      <SEOHead title="404 | GermanLlama" description={t("pageNotFound")} noindex />
      <span className="px-5 py-2 bg-gold border-[3px] border-ink rounded-[4px] shadow-[5px_5px_0_#1D1B16] font-display font-black text-5xl md:text-6xl text-ink">404</span>
      <h1 className="mt-3 font-display font-black text-2xl md:text-3xl leading-tight text-ink">{t("pageNotFound")}</h1>
      <Link to="/" className="inline-flex items-center justify-center min-h-[52px] px-6 bg-signal text-white border-[3px] border-ink rounded-[4px] shadow-[5px_5px_0_#1D1B16] font-display font-black text-lg no-underline">
        {t("returnHome")}
      </Link>
    </section>
  );
};

export default NotFound;
