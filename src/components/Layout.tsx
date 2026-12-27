import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import germanLlamaLogo from "@/assets/germanllama-logo.png";
import { Users, Menu, X, ArrowLeft } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import InstallPrompt from "@/components/InstallPrompt";
import { useVisitorCount } from "@/redesign/useVisitorCount";
import { useRedesignStrings } from "@/redesign/strings";
import { Flag, FlagStripe, SITE_LANGS } from "@/redesign/ui";
import { JOBS, gameForPath } from "@/redesign/data";
import { loadLevels, loadProfessions } from "@/redesign/selection";

interface LayoutProps {
  children: React.ReactNode;
}

const INSTAGRAM = "https://www.instagram.com/playgermanllama/";
const FACEBOOK = "https://www.facebook.com/profile.php?id=61586284749463";

/** Site frame of the "Pixelová dílna" redesign: header, game choice bar, footer. */
const Layout = ({ children }: LayoutProps) => {
  const { t, lang, setLang } = useLanguage();
  const r = useRedesignStrings();
  const location = useLocation();
  const { visitorCount, visitDate } = useVisitorCount();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const isHome = location.pathname === "/";
  const game = isHome ? undefined : gameForPath(location.pathname);

  const langButtons = SITE_LANGS.map(({ code, name }) => (
    <button
      key={code}
      type="button"
      onClick={() => setLang(code)}
      aria-label={name}
      aria-pressed={lang === code}
      title={name}
      className={`w-11 h-11 flex items-center justify-center p-0 rounded-[4px] border-[3px] transition-colors ${
        lang === code ? "bg-gold-soft border-ink" : "border-transparent hover:bg-sand"
      }`}
    >
      <Flag code={code} />
    </button>
  ));

  const visitors = visitorCount !== null && (
    <span className="flex items-center justify-center gap-1.5 text-[13px] text-ink-soft">
      <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {t("visitorCount")} ({visitDate}): <strong className="text-ink">{visitorCount}</strong>
    </span>
  );

  return (
    <div className="flex flex-col min-h-[100dvh] bg-paper text-ink font-body">
      <FlagStripe />

      <header data-site-header className="bg-white border-b-[3px] border-ink">
        {/* Desktop (tablets get the mobile header, the full one does not fit): logo | slogan + visitors | menu + flags */}
        <div className="hidden lg:flex max-w-[1240px] mx-auto px-6 py-3.5 items-center gap-6">
          <Link to="/" className="flex-1 flex items-center gap-3 no-underline text-ink hover:opacity-85">
            <img src={germanLlamaLogo} alt="GermanLlama logo" className="flex-none w-[60px] h-[60px] border-[3px] border-ink rounded-lg object-cover" />
            <span className="font-display font-black text-[22px] whitespace-nowrap">Germanllama.com</span>
          </Link>
          <div className="flex-1 min-w-0 flex flex-col items-center text-center gap-0.5">
            <span className="font-display font-black text-[21px] leading-tight">{t("slogan")}</span>
            <span className="text-sm">{t("platform")}</span>
            {visitors}
          </div>
          <div className="flex-none flex items-center justify-end gap-4">
            <nav aria-label={r.menu} className="flex gap-1">
              <Link to="/nemcina-do-prace" className="inline-flex items-center min-h-11 px-2.5 font-medium text-base text-ink no-underline hover:text-signal">{t("professions")}</Link>
              <Link to="/kontakt" className="inline-flex items-center min-h-11 px-2.5 font-medium text-base text-ink no-underline hover:text-signal">{t("contact")}</Link>
            </nav>
            <div role="group" aria-label={r.langGroup} className="flex items-center gap-0.5">{langButtons}</div>
          </div>
        </div>

        {/* Mobile: logo + hamburger, flags row, slogan strip */}
        <div className="lg:hidden">
          <div className="flex items-center gap-2.5 pl-4 pr-3 py-2">
            <Link to="/" className="flex-1 min-w-0 flex items-center gap-2.5 no-underline text-ink">
              <img src={germanLlamaLogo} alt="GermanLlama logo" className="flex-none w-11 h-11 border-[3px] border-ink rounded-md object-cover" />
              <span className="font-display font-black text-[19px] whitespace-nowrap">Germanllama.com</span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={r.menu}
              aria-expanded={menuOpen}
              className={`flex-none w-12 h-12 flex items-center justify-center border-[3px] border-ink rounded-[4px] ${menuOpen ? "bg-gold" : "bg-white"}`}
            >
              {menuOpen ? <X className="w-6 h-6" strokeWidth={3} /> : <Menu className="w-6 h-6" strokeWidth={3} />}
            </button>
          </div>
          {menuOpen && (
            <nav aria-label={r.menu} className="flex flex-col px-4 pt-1 pb-2.5 border-t-2 border-ink">
              <Link to="/nemcina-do-prace" className="flex items-center min-h-12 font-medium text-[17px] text-ink no-underline border-b border-sand">{t("professions")}</Link>
              <Link to="/kontakt" className="flex items-center min-h-12 font-medium text-[17px] text-ink no-underline">{t("contact")}</Link>
            </nav>
          )}
          <div role="group" aria-label={r.langGroup} className="flex justify-center gap-1 px-3 py-1.5 border-t-2 border-ink">{langButtons}</div>
          <div className="flex flex-col items-center gap-0.5 px-4 pt-2 pb-2.5 border-t-2 border-ink text-center bg-[#E1F4F0]">
            <span className="font-display font-black text-[17px] leading-tight">{t("slogan")}</span>
            <span className="text-[13px]">{t("platform")}</span>
            {visitors}
          </div>
        </div>
      </header>

      <InstallPrompt />

      {game && <GameChoiceBar usesChoice={game.usesChoice} levelOnly={game.levelOnly} jobsOnly={game.jobsOnly} />}

      <main className="flex-1">{children}</main>

      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display font-black text-lg text-ink">{t("privacyTitle")}</DialogTitle>
          </DialogHeader>
          <div className="text-sm text-ink-soft space-y-3">
            <p>{t("privacyP1")}</p>
            <p className="font-semibold text-ink">{t("privacySaveTitle")}</p>
            <ol className="list-decimal list-inside space-y-1.5 pl-1">
              <li>{t("privacySave1")}</li>
              <li>{t("privacySave2")}</li>
              <li>{t("privacySave3")}</li>
            </ol>
            <p>{t("privacyNoShare")}</p>
          </div>
        </DialogContent>
      </Dialog>

      <footer className={`bg-ink text-paper ${isHome ? "pb-[76px] md:pb-0" : ""}`}>
        <div className="max-w-[1240px] mx-auto px-6 pt-8 md:pt-12 pb-6 md:pb-8 flex flex-wrap gap-x-16 gap-y-6">
          <div className="basis-full md:basis-[280px] md:flex-1 flex flex-col gap-2.5">
            <span className="font-display font-bold text-2xl md:text-[28px]">GermanLlama</span>
            <span className="text-[15px] leading-relaxed text-[#D9D2C1] max-w-[340px]">{r.footerTagline}</span>
          </div>
          <nav aria-label={r.footerGames} className="flex flex-col gap-1 text-[15px]">
            <strong className="text-gold text-sm">{r.footerGames}</strong>
            <Link to="/llama-run" className="text-paper py-1.5 md:py-0.5 hover:text-gold">Llama Run</Link>
            <Link to="/flashcards" className="text-paper py-1.5 md:py-0.5 hover:text-gold">{r.games.karticky.name}</Link>
            <Link to="/pexeso" className="text-paper py-1.5 md:py-0.5 hover:text-gold">{r.games.pexeso.name}</Link>
            <Link to="/challenge" className="text-paper py-1.5 md:py-0.5 hover:text-gold">Challenge</Link>
          </nav>
          <nav aria-label={r.footerWeb} className="flex flex-col gap-1 text-[15px]">
            <strong className="text-gold text-sm">{r.footerWeb}</strong>
            <Link to="/nemcina-do-prace" className="text-paper py-1.5 md:py-0.5 hover:text-gold">{r.germanForWork}</Link>
            <Link to="/kontakt" className="text-paper py-1.5 md:py-0.5 hover:text-gold">{t("contact")}</Link>
            <button type="button" onClick={() => setPrivacyOpen(true)} className="text-left text-paper py-1.5 md:py-0.5 underline underline-offset-2 hover:text-gold">{r.privacy}</button>
          </nav>
        </div>
        <div className="max-w-[1240px] mx-auto px-6 pt-4 pb-7 border-t border-[#4A463C] flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-[#BDB5A3]">© 2026 Germanllama.com · {r.rights}</span>
          <nav aria-label="Instagram, Facebook" className="flex gap-3">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram" className="inline-flex items-center justify-center w-11 h-11 bg-paper border-2 border-paper rounded-[4px] shadow-[3px_3px_0_#F9A21F]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1D1B16" strokeWidth="2.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1.2" fill="#1D1B16" stroke="none" /></svg>
            </a>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook" className="inline-flex items-center justify-center w-11 h-11 bg-paper border-2 border-paper rounded-[4px] shadow-[3px_3px_0_#F9A21F]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#1D1B16" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21z" /></svg>
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

/** Strip above a game: back to the homepage choice + what is currently chosen. */
function GameChoiceBar({ usesChoice, levelOnly = false, jobsOnly = false }: { usesChoice: boolean; levelOnly?: boolean; jobsOnly?: boolean }) {
  const { t } = useLanguage();
  const r = useRedesignStrings();
  const profs = loadProfessions();
  const levels = loadLevels();
  const jobNames = JOBS.filter((j) => profs.includes(j.id)).map((j) => t(j.labelKey));
  const jobTxt = jobNames.length === 0 ? r.allJobs : jobNames.length > 3 ? `${jobNames.slice(0, 3).join(", ")} ${r.more.replace("{n}", String(jobNames.length - 3))}` : jobNames.join(", ");
  const levelTxt = levels.length === 2 || levels.length === 0 ? r.bothLevels : levels[0] === "lehka" ? r.easyName : r.hardName;

  return (
    <div className="bg-gold-soft border-b-[3px] border-ink">
      <div className="max-w-[1240px] mx-auto px-4 md:px-6 py-2 flex flex-wrap items-center gap-x-5 gap-y-1.5">
        <Link to="/" className="inline-flex items-center gap-2 min-h-11 px-3 bg-white border-[3px] border-ink rounded-[4px] shadow-[3px_3px_0_#1D1B16] font-display font-black text-[15px] text-ink no-underline hover:bg-gold">
          <ArrowLeft className="w-4 h-4" strokeWidth={3} aria-hidden="true" />
          {r.changeChoice}
        </Link>
        {usesChoice ? (
          <span className="text-sm text-ink-muted min-w-0">
            <strong className="text-ink">{r.barJobs}:</strong> {jobTxt}
            {!jobsOnly && <> · <strong className="text-ink">{r.barLevel}:</strong> {levelTxt}</>}
          </span>
        ) : (
          <span className="text-sm text-ink-muted min-w-0">
            {levelOnly && <><strong className="text-ink">{r.barLevel}:</strong> {levelTxt} · </>}
            {r.noJobsInGame}
          </span>
        )}
      </div>
    </div>
  );
}

export default Layout;
