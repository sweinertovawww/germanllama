import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import { useLanguage } from "@/contexts/LanguageContext";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Profession } from "@/game/vocabularyData";
import { GAMES, JOBS, LEVEL_IMAGES, type Game, type Job } from "@/redesign/data";
import { fill, useRedesignStrings, type GameKey } from "@/redesign/strings";
import { loadLevels, loadProfessions, saveLevels, saveProfessions, type LevelChoice } from "@/redesign/selection";
import { CheckMark, CornerCheck, StepHeading } from "@/redesign/ui";

/** Grid sizing by number of professions (design rule): ≤15 → 5 cols, ≤18 → 6, ≤21 → 7, ≤32 → 8, more → 10. */
function gridTier(total: number) {
  if (total <= 15) return { min: 200, font: "text-[19px]", gap: "gap-x-5 gap-y-6" };
  if (total <= 18) return { min: 170, font: "text-[17px]", gap: "gap-x-[18px] gap-y-[22px]" };
  if (total <= 21) return { min: 150, font: "text-base", gap: "gap-x-4 gap-y-5" };
  if (total <= 32) return { min: 130, font: "text-[15px]", gap: "gap-x-3.5 gap-y-[18px]" };
  return { min: 108, font: "text-[13px]", gap: "gap-x-3 gap-y-4" };
}

const SEL_SHIFT = "-translate-x-[3px] -translate-y-[3px]";

function JobTile({ job, selected, onToggle, size }: { job: Job; selected: boolean; onToggle: () => void; size: "lg" | "md" | "sm" }) {
  const { t } = useLanguage();
  const label = size === "sm" ? "text-[13px] min-h-[38px] px-1.5" : size === "md" ? "text-base min-h-[46px] px-2.5" : "min-h-[52px] px-3";
  const shadow = size === "sm" ? (selected ? "shadow-[6px_6px_0_#1D1B16]" : "shadow-[3px_3px_0_#1D1B16]") : selected ? "shadow-[8px_8px_0_#1D1B16]" : "shadow-[5px_5px_0_#1D1B16]";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`relative w-full flex flex-col p-0 bg-white border-[3px] border-ink rounded-[4px] overflow-hidden text-left text-ink transition-[transform,box-shadow] duration-100 ${shadow} ${selected ? SEL_SHIFT : ""}`}
    >
      <img src={job.img} alt="" loading="lazy" width={480} height={640} className="block w-full aspect-[3/4] object-cover bg-meadow" />
      <span className={`flex-1 flex items-center justify-between gap-1.5 py-1.5 border-t-[3px] border-ink font-display font-black leading-[1.12] [overflow-wrap:anywhere] ${label} ${selected ? "bg-sel" : "bg-white"}`}>
        <span>{t(job.labelKey)}</span>
        {selected && <CheckMark size={size === "sm" ? 16 : size === "md" ? 20 : 24} />}
      </span>
    </button>
  );
}

/** Mobile: swipeable carousel (scroll-snap) with arrows, dots and a range counter. */
function JobCarousel({ selected, toggle }: { selected: Profession[]; toggle: (p: Profession) => void }) {
  const r = useRedesignStrings();
  const scroller = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ first: 1, last: 2, atStart: true, atEnd: false, page: 0, pages: 1 });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const tile = el.firstElementChild as HTMLElement | null;
    const step = tile ? tile.offsetWidth + 12 : 158;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const first = Math.round(el.scrollLeft / step) + 1;
    const visible = Math.max(1, Math.floor((el.clientWidth + 12) / step));
    const atEnd = el.scrollLeft >= maxScroll - 4;
    const last = atEnd ? JOBS.length : Math.min(JOBS.length, first + visible - 1);
    const pages = Math.max(1, Math.ceil(JOBS.length / visible));
    const page = atEnd ? pages - 1 : Math.min(pages - 1, Math.round(el.scrollLeft / (step * visible)));
    setPos({ first: atEnd ? Math.max(1, JOBS.length - visible + 1) : first, last, atStart: el.scrollLeft <= 4, atEnd, page, pages });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const scrollByTiles = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const tile = el.firstElementChild as HTMLElement | null;
    const step = tile ? tile.offsetWidth + 12 : 158;
    el.scrollBy({ left: dir * step * 2, behavior: "smooth" });
  };

  const arrow = (off: boolean) =>
    `flex-none w-12 h-12 flex items-center justify-center border-[3px] border-ink rounded-[4px] ${off ? "bg-sand text-sand-line" : "bg-gold text-ink shadow-[3px_3px_0_#1D1B16]"}`;

  return (
    <div>
      <div
        ref={scroller}
        onScroll={measure}
        role="group"
        aria-label={r.step1Title}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-pl-6 pl-6 pr-6 pt-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {JOBS.map((job) => (
          <div key={job.id} className="flex-none w-[146px] snap-start">
            <JobTile job={job} size="md" selected={selected.includes(job.id)} onToggle={() => toggle(job.id)} />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 px-6 pt-1">
        <button type="button" onClick={() => scrollByTiles(-1)} disabled={pos.atStart} aria-label={r.prevJobs} className={arrow(pos.atStart)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="square" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="flex-1 flex flex-col items-center gap-1.5">
          {pos.pages <= 10 && (
            <span className="flex gap-[5px]" aria-hidden="true">
              {Array.from({ length: pos.pages }).map((_, i) => (
                <span key={i} className={`h-2 border-2 border-ink rounded-[2px] ${i === pos.page ? "w-[22px] bg-ink" : "w-2 bg-white"}`} />
              ))}
            </span>
          )}
          <span className="text-[13px] text-ink-soft tabular-nums">{fill(r.rangeOf, { a: pos.first, b: pos.last, n: JOBS.length })}</span>
        </div>
        <button type="button" onClick={() => scrollByTiles(1)} disabled={pos.atEnd} aria-label={r.nextJobs} className={arrow(pos.atEnd)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="square" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
}

function GameTile({ game, selected, onPick, compact }: { game: Game; selected: boolean; onPick: () => void; compact: boolean }) {
  const r = useRedesignStrings();
  const txt = r.games[game.key];
  const bg = game.style === "gold" ? "bg-gold" : game.style === "dark" ? "bg-ink" : "bg-white";
  const sc = game.style === "dark" ? "#1DAF92" : "#1D1B16";
  const off = compact ? 4 : 6;
  const on = compact ? 7 : 9;
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={selected}
      style={{ boxShadow: `${selected ? on : off}px ${selected ? on : off}px 0 ${sc}` }}
      className={`relative min-w-0 flex flex-col text-left border-[3px] border-ink rounded-[4px] transition-[transform,box-shadow] duration-100 ${compact ? "gap-2 p-3" : "gap-2.5 p-5"} ${bg} ${selected ? SEL_SHIFT : ""}`}
    >
      <span aria-hidden="true" className={`block border-2 border-ink rounded-[4px] overflow-hidden ${compact ? "h-16" : "h-24"}`}>
        <img src={game.art} alt="" className="block w-full h-full object-cover" />
      </span>
      <span className={`font-display font-black leading-[1.1] ${compact ? "text-lg" : "text-[22px]"} ${game.style === "dark" ? "text-gold" : "text-ink"}`}>{txt.name}</span>
      {!compact && <span className={`text-[15px] leading-[1.45] ${game.style === "dark" ? "text-[#E9E2D0]" : game.style === "gold" ? "text-ink" : "text-ink-muted"}`}>{txt.desc}</span>}
      <span className={`mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] font-medium ${game.style === "dark" ? "text-[#D9D2C1]" : game.style === "gold" ? "text-ink" : "text-ink-soft"}`}>
        {txt.tag}
        {game.key === "run" && <span className={`bg-ink text-gold rounded-[3px] font-bold py-0.5 ${compact ? "px-1 text-[clamp(8.5px,2.75vw,12px)]" : "px-2 tracking-wide"}`}>{r.favourite}</span>}
      </span>
      {selected && <CornerCheck size={compact ? 34 : 40} />}
    </button>
  );
}

function LevelCard({ level, selected, onToggle, compact }: { level: LevelChoice; selected: boolean; onToggle: () => void; compact: boolean }) {
  const r = useRedesignStrings();
  const easy = level === "lehka";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`relative min-w-0 flex items-stretch p-0 bg-white border-[3px] border-ink rounded-[4px] overflow-hidden text-left text-ink transition-[transform,box-shadow] duration-100 ${
        selected ? `${SEL_SHIFT} ${compact ? "shadow-[8px_8px_0_#1D1B16]" : "shadow-[10px_10px_0_#1D1B16]"}` : compact ? "shadow-[5px_5px_0_#1D1B16]" : "shadow-[6px_6px_0_#1D1B16]"
      }`}
    >
      <img src={LEVEL_IMAGES[level]} alt="" loading="lazy" width={480} height={640} className={`flex-none aspect-[3/4] object-cover border-r-[3px] border-ink bg-meadow ${compact ? "w-[38%]" : "w-[42%]"}`} />
      <span className={`flex-1 min-w-0 flex flex-col ${compact ? "gap-2 px-3.5 py-4" : "gap-3.5 px-6 py-7"} ${selected ? "bg-sel-soft" : "bg-white"}`}>
        <span className={`self-start border-2 border-ink rounded-[3px] font-display font-black leading-none text-ink ${easy ? "bg-turq" : "bg-gold"} ${compact ? "px-2 py-1 text-base" : "px-3 py-1.5 text-[22px]"}`}>
          {easy ? "A1–A2" : "B1–B2"}
        </span>
        <span className={`font-display font-black leading-[1.05] ${compact ? "text-[clamp(21px,6.7vw,26px)]" : "text-4xl"}`}>{easy ? r.easyName : r.hardName}</span>
        <span className={`leading-normal text-ink-muted ${compact ? "text-sm" : "text-[17px]"}`}>{easy ? r.easyDesc : r.hardDesc}</span>
      </span>
      {selected && <CornerCheck size={compact ? 38 : 48} />}
    </button>
  );
}

const Home = () => {
  const { t, lang } = useLanguage();
  const r = useRedesignStrings();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [jobs, setJobs] = useState<Profession[]>(loadProfessions);
  const [levels, setLevels] = useState<LevelChoice[]>(loadLevels);
  const [game, setGame] = useState<GameKey | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => { saveProfessions(jobs); }, [jobs]);
  useEffect(() => { saveLevels(levels); }, [levels]);

  const toggleJob = useCallback((p: Profession) => setJobs((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p])), []);
  const toggleLevel = (l: LevelChoice) => setLevels((prev) => (prev.includes(l) ? prev.filter((x) => x !== l) : [...prev, l]));

  const tier = gridTier(JOBS.length);
  const jobNames = useMemo(() => JOBS.filter((j) => jobs.includes(j.id)).map((j) => t(j.labelKey)), [jobs, t]);
  const maxNames = isMobile ? 2 : 3;
  const jobTxt = jobNames.length === 0 ? r.noJob : jobNames.length > maxNames ? `${jobNames.slice(0, maxNames).join(" + ")} ${fill(r.more, { n: jobNames.length - maxNames })}` : jobNames.join(" + ");
  const levelNames = (["lehka", "tezsi"] as LevelChoice[]).filter((l) => levels.includes(l)).map((l) => (l === "lehka" ? `${r.easyName} A1–A2` : `${r.hardName} B1–B2`));
  const missing = [jobNames.length ? null : r.pickJob, game ? null : r.pickGame, levelNames.length ? null : r.pickLevel].filter((x): x is string => x !== null);
  const ready = missing.length === 0;

  const play = () => {
    if (!ready || !game) return;
    const g = GAMES.find((x) => x.key === game);
    if (!g) return;
    const path = g.key === "challenge" && levels.length === 1 && levels[0] === "lehka" ? "/challenge-a1" : g.path;
    navigate(path, { state: { fromHome: true } });
    window.scrollTo(0, 0);
  };

  const chip = (ok: boolean) => `px-2.5 md:px-3 py-1 md:py-1.5 border-2 border-ink rounded-[3px] text-sm md:text-base font-medium ${ok ? "bg-sel-soft text-ink" : "bg-sand text-sand-text"}`;
  const playButton = (big: boolean) => (
    <button
      type="button"
      onClick={play}
      disabled={!ready}
      aria-disabled={!ready}
      className={`flex items-center justify-center gap-3 border-[3px] border-ink rounded-[4px] font-display font-black ${
        big ? "min-h-[60px] md:min-h-[72px] px-11 text-[28px] md:text-[34px]" : "min-h-[52px] px-6 text-2xl"
      } ${ready ? "bg-signal text-white shadow-[5px_5px_0_#1D1B16] hover:-translate-x-px hover:-translate-y-px" : "bg-[#E4DCCB] text-[#8A8270] cursor-not-allowed"}`}
    >
      <svg width={big ? 28 : 22} height={big ? 28 : 22} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3l15 9-15 9z" /></svg>
      {r.play}
    </button>
  );

  return (
    <>
      <SEOHead
        title={lang === "cs" ? "GermanLlama – němčina do práce hravě" : `GermanLlama – ${t("slogan")}`}
        description={lang === "cs" ? "Vyber si obor, hru a úroveň a uč se německá slovíčka a fráze do práce. Zdarma a bez registrace." : t("nemcinaPageDesc")}
        canonical="/"
      />

      {/* KROK 1 */}
      <section aria-labelledby="krok-1" className="max-w-[1240px] mx-auto pt-7 md:pt-14 pb-3 md:pb-16 md:px-6">
        <div className="px-6 md:px-0">
          <StepHeading n={1} id="krok-1">{r.step1Title}</StepHeading>
          <p className="mt-3.5 mb-[18px] md:mt-4 md:mb-7 text-base md:text-lg leading-snug text-ink-soft">{r.step1Lead}</p>
        </div>

        {isMobile ? (
          <>
            {showAll ? (
              <div className="mx-6 p-2.5 max-h-[452px] overflow-y-auto bg-sand border-[3px] border-ink rounded-[4px]">
                <div role="group" aria-label={r.step1Title} className="grid grid-cols-3 gap-x-2.5 gap-y-3">
                  {JOBS.map((job) => (
                    <JobTile key={job.id} job={job} size="sm" selected={jobs.includes(job.id)} onToggle={() => toggleJob(job.id)} />
                  ))}
                </div>
              </div>
            ) : (
              <JobCarousel selected={jobs} toggle={toggleJob} />
            )}
            <div className="px-6 pt-3.5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className="min-h-12 flex items-center justify-center gap-2.5 px-4 bg-white border-[3px] border-ink rounded-[4px] shadow-[3px_3px_0_#1D1B16] font-display font-black text-base text-ink"
              >
                {showAll ? r.backToCarousel : fill(r.showAll, { n: JOBS.length })}
              </button>
              <div aria-live="polite" className="flex flex-wrap items-center gap-2 min-h-9">
                <span className="text-sm font-bold text-ink-soft">{r.selected}</span>
                {jobs.length === 0 && <span className="text-sm text-sand-text">{r.nothingYet}</span>}
                {JOBS.filter((j) => jobs.includes(j.id)).map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => toggleJob(j.id)}
                    aria-label={fill(r.remove, { name: t(j.labelKey) })}
                    className="min-h-9 inline-flex items-center gap-1.5 pl-2.5 pr-2 bg-sel border-2 border-ink rounded-[3px] text-sm font-medium text-ink"
                  >
                    {t(j.labelKey)}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1D1B16" strokeWidth="3.5" strokeLinecap="square" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div role="group" aria-label={r.step1Title} className={`grid ${tier.gap} ${tier.font}`} style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(${tier.min}px, 45%), 1fr))` }}>
            {JOBS.map((job) => (
              <JobTile key={job.id} job={job} size="lg" selected={jobs.includes(job.id)} onToggle={() => toggleJob(job.id)} />
            ))}
          </div>
        )}
      </section>

      {/* KROK 2 */}
      <section aria-labelledby="krok-2" className="max-w-[1240px] mx-auto px-6 pt-7 md:pt-4 pb-3 md:pb-6">
        <StepHeading n={2} id="krok-2">{r.step2Title}</StepHeading>
        <p className="mt-3.5 mb-[18px] md:hidden text-base text-ink-soft">{r.step2Lead}</p>
        <div role="group" aria-label={r.step2Title} className="md:mt-8 grid grid-cols-2 gap-x-3.5 gap-y-4 md:gap-x-5 md:gap-y-6 md:[grid-template-columns:repeat(auto-fill,minmax(min(210px,45%),1fr))]">
          {GAMES.map((g) => (
            <GameTile key={g.key} game={g} compact={isMobile} selected={game === g.key} onPick={() => setGame((cur) => (cur === g.key ? null : g.key))} />
          ))}
        </div>
      </section>

      {/* KROK 3 + HRÁT */}
      <section aria-labelledby="krok-3" className="max-w-[1240px] mx-auto px-6 pt-7 md:pt-14 pb-24 md:pb-[88px]">
        <StepHeading n={3} id="krok-3">{r.step3Title}</StepHeading>
        <p className="mt-3.5 mb-[18px] md:mt-4 md:mb-7 text-base md:text-lg text-ink-soft">{r.step3Lead}</p>
        <div role="group" aria-label={r.step3Title} className="grid gap-[18px] md:gap-7 md:[grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr))]">
          {(["lehka", "tezsi"] as LevelChoice[]).map((l) => (
            <LevelCard key={l} level={l} compact={isMobile} selected={levels.includes(l)} onToggle={() => toggleLevel(l)} />
          ))}
        </div>

        <div className="mt-8 md:mt-12 flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-3.5 md:gap-x-8 md:gap-y-5 p-4 md:px-7 md:py-6 bg-white border-[3px] border-ink rounded-[4px] shadow-[5px_5px_0_#1D1B16] md:shadow-[6px_6px_0_#1D1B16]">
          <div aria-live="polite" className="md:flex-[1_1_420px] min-w-0 flex flex-col gap-2 md:gap-2.5">
            <span className="text-sm font-bold text-ink-soft">{r.yourChoice}</span>
            <span className="flex flex-wrap gap-1.5 md:gap-2">
              <span className={chip(jobNames.length > 0)}><strong>1.</strong> {jobTxt}</span>
              <span className={chip(!!game)}><strong>2.</strong> {game ? r.games[game].name : r.noGame}</span>
              <span className={chip(levelNames.length > 0)}><strong>3.</strong> {levelNames.length ? levelNames.join(" + ") : r.noLevel}</span>
            </span>
            {!isMobile && <span className="text-sm text-ink-soft">{ready ? r.ready : fill(r.stillPick, { list: missing.join(", ") })}</span>}
          </div>
          {/* On a phone the button is in the bar at the bottom of the screen */}
          {!isMobile && playButton(true)}
        </div>
      </section>

      {/* Mobile: Hrát! bar stuck to the bottom of the screen */}
      {isMobile && (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-white border-t-[3px] border-ink px-4 pt-2.5 flex items-center gap-3" style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}>
          <span className="flex-1 min-w-0 text-[13px] leading-snug text-ink-muted">
            {ready ? r.ready : fill(r.stillPick, { list: missing.join(", ") })}
          </span>
          {playButton(false)}
        </div>
      )}
    </>
  );
};

export default Home;
