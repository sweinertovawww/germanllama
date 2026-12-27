import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { Check, Copy, Lightbulb, RotateCcw } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import {
  MOVED_STORIES, chunksToWords, getNativeChunks, getStoryTitle, loadStories, pairColorClass, storyCanonical, storyPath, storyProfession, wordsToText,
  type Story, type StoryWord,
} from "@/data/beginnerStories";
import type { Profession } from "@/game/vocabularyData";
import { useLanguage } from "@/contexts/LanguageContext";
import { currentShareUrl } from "@/lib/utils";
import { JOBS } from "@/redesign/data";
import { loadProfessions } from "@/redesign/selection";

/** Every sentence starts with three stars; each mistake and each hint takes one away. */
const STARS_PER_SENTENCE = 3;
const SHAKE_MS = 400;

const PANEL = "bg-white border-[3px] border-ink rounded-[4px] shadow-[5px_5px_0_#1D1B16] md:shadow-[6px_6px_0_#1D1B16]";
const BUTTON =
  "inline-flex items-center justify-center gap-2.5 border-[3px] border-ink rounded-[4px] font-display font-black transition-transform active:translate-x-px active:translate-y-px";

/** Progress bar: green = no mistake, orange = a mistake or hint, red = no star left. */
function resultColor(stars: number): string {
  if (stars === STARS_PER_SENTENCE) return "bg-leaf";
  return stars > 0 ? "bg-gold" : "bg-destructive";
}

interface Tile {
  id: number;
  text: string;
}

/** The sentence's words in random order, never already in the right one. */
function shuffledTiles(words: StoryWord[]): Tile[] {
  const tiles = words.map((w, id) => ({ id, text: w.text }));
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  const solved = tiles.every((tile, i) => tile.text === words[i].text);
  return solved ? [...tiles.slice(1), tiles[0]] : tiles;
}

function Stars({ count, size = "text-2xl" }: { count: number; size?: string }) {
  return (
    <span aria-hidden="true" className={`${size} leading-none tracking-wide`}>
      {Array.from({ length: STARS_PER_SENTENCE }, (_, i) => (
        <span key={i} className={i < count ? "text-gold" : "text-sand-line/50"}>★</span>
      ))}
    </span>
  );
}

function ColoredWords({ words }: { words: StoryWord[] }) {
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className={pairColorClass(w.pair)}>
          {i > 0 && !w.glued && " "}
          {w.text}
        </span>
      ))}
    </>
  );
}

/** The six stories of the profession: numbers on a phone, numbers with titles on a bigger screen. */
function StoryTabs({ stories, current }: { stories: Story[]; current: string }) {
  const { t, lang } = useLanguage();
  return (
    <nav aria-label={t("chooseTopicLabel")} className="grid grid-cols-6 md:grid-cols-3 gap-2 md:gap-3">
      {stories.map((s, i) => {
        const active = s.id === current;
        const title = getStoryTitle(s, lang);
        return (
          <Link
            key={s.id}
            to={storyPath(s.id)}
            aria-current={active ? "page" : undefined}
            aria-label={`${t("storyNumber", { n: i + 1 })}: ${title}`}
            className={`flex items-center justify-center md:justify-start gap-3 min-h-12 md:px-3 md:py-2 border-[3px] border-ink rounded-[4px] font-display font-black leading-tight text-lg text-ink ${
              active ? "bg-sel shadow-[4px_4px_0_#1D1B16]" : "bg-white shadow-[2px_2px_0_#1D1B16] hover:-translate-x-px hover:-translate-y-px"
            }`}
          >
            <span className="md:flex-none md:w-8 md:h-8 md:flex md:items-center md:justify-center md:bg-num md:border-2 md:border-ink md:rounded-[3px]">{i + 1}</span>
            <span className="hidden md:block min-w-0 text-base break-words">{title}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function StoryGame({ story, following, image }: { story: Story; following: Story; image?: string }) {
  const { t, lang } = useLanguage();
  const german = useMemo(() => story.sentences.map((s) => chunksToWords(s.german)), [story]);
  const native = useMemo(() => story.sentences.map((s) => chunksToWords(getNativeChunks(s, lang))), [story, lang]);
  const total = german.length;

  const [index, setIndex] = useState(0);
  const [tiles, setTiles] = useState<Tile[]>(() => shuffledTiles(german[0]));
  const [placed, setPlaced] = useState(0);
  const [stars, setStars] = useState(STARS_PER_SENTENCE);
  /** Stars earned in the finished sentences. */
  const [earned, setEarned] = useState<number[]>([]);
  const [shaking, setShaking] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [copied, setCopied] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);

  const title = getStoryTitle(story, lang);
  const words = german[index];
  const solved = placed === words.length;
  const score = earned.reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (solved) nextRef.current?.focus({ preventScroll: true });
  }, [solved]);

  const place = useCallback(
    (tile: Tile, starsLeft: number) => {
      setTiles((prev) => prev.filter((x) => x.id !== tile.id));
      setPlaced(placed + 1);
      if (placed + 1 === words.length) setEarned((prev) => [...prev, starsLeft]);
    },
    [placed, words]
  );

  const tap = (tile: Tile) => {
    if (solved) return;
    if (tile.text === words[placed].text) {
      place(tile, stars);
      return;
    }
    setStars((s) => Math.max(0, s - 1));
    setShaking(tile.id);
    setTimeout(() => setShaking((s) => (s === tile.id ? null : s)), SHAKE_MS);
  };

  const hint = () => {
    const tile = tiles.find((x) => x.text === words[placed]?.text);
    if (!tile) return;
    const left = Math.max(0, stars - 1);
    setStars(left);
    place(tile, left);
  };

  const openSentence = (i: number) => {
    setIndex(i);
    setTiles(shuffledTiles(german[i]));
    setPlaced(0);
    setStars(STARS_PER_SENTENCE);
    setShaking(null);
  };

  const next = () => {
    if (index + 1 < total) openSentence(index + 1);
    else setFinished(true);
  };

  const restart = () => {
    setEarned([]);
    setFinished(false);
    openSentence(0);
  };

  const share = () => {
    navigator.clipboard.writeText(t("shareStoryRebuilt", { title, url: currentShareUrl(lang) })).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (finished) {
    return (
      <div className="flex flex-col gap-6">
        <div className={`${PANEL} flex flex-col items-center gap-4 px-4 py-6 md:py-8 text-center`}>
          <p className="font-display font-black text-xl md:text-[28px] leading-tight text-leaf">{t("storyRebuiltSuccess")}</p>
          <p className="font-display font-black text-3xl md:text-[44px] leading-none text-ink">
            <span aria-hidden="true" className="text-gold">★ </span>
            {t("storyStarsTotal", { score, max: total * STARS_PER_SENTENCE })}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to={storyPath(following.id)} className={`${BUTTON} min-h-[52px] px-6 text-lg bg-signal text-white shadow-[4px_4px_0_#1D1B16]`}>
              {t("storyNextStory", { title: getStoryTitle(following, lang) })}
            </Link>
            <button type="button" onClick={restart} className={`${BUTTON} min-h-[52px] px-5 text-lg bg-white text-ink shadow-[4px_4px_0_#1D1B16]`}>
              <RotateCcw className="w-5 h-5" aria-hidden="true" /> {t("playAgain")}
            </button>
            <button type="button" onClick={share} className={`${BUTTON} min-h-[52px] px-5 text-lg bg-gold text-ink shadow-[4px_4px_0_#1D1B16]`}>
              {copied ? <Check className="w-5 h-5" aria-hidden="true" /> : <Copy className="w-5 h-5" aria-hidden="true" />}
              {copied ? t("copied") : t("shareBtn")}
            </button>
          </div>
        </div>

        <section aria-labelledby="whole-story" className={`${PANEL} px-4 py-5 md:px-8 md:py-7`}>
          <h2 id="whole-story" className="mb-4 font-display font-black text-xl md:text-2xl text-ink">{t("storyWhole")}</h2>
          <ol className="flex flex-col divide-y-2 divide-sand">
            {german.map((sentence, i) => (
              <li key={i} className="py-3 md:grid md:grid-cols-2 md:gap-6">
                <p lang="de" className="font-body font-bold text-lg leading-snug"><ColoredWords words={sentence} /></p>
                <p className="font-body text-base leading-snug"><ColoredWords words={native[i]} /></p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <div className="mb-2 flex items-center justify-between gap-3 font-display font-black text-base md:text-lg text-ink">
          <span>{t("storySentenceOf", { a: index + 1, n: total })}</span>
          <span aria-label={t("storyStarsTotal", { score, max: total * STARS_PER_SENTENCE })}>
            <span aria-hidden="true" className="text-gold">★</span> {score}
          </span>
        </div>
        <div aria-hidden="true" className="flex gap-1">
          {german.map((_, i) => {
            const color = i < earned.length ? resultColor(earned[i]) : i === index ? "bg-sand-line/50" : "bg-white";
            return <span key={i} data-testid="progress" className={`flex-1 h-3.5 border-2 border-ink rounded-[2px] ${color}`} />;
          })}
        </div>
      </div>

      <div className={`${PANEL} overflow-hidden md:flex md:items-stretch`}>
        <img src={image} alt="" width={480} height={640} className="hidden md:block w-[210px] flex-none object-cover border-r-[3px] border-ink bg-meadow" />
        <div className="flex-1 min-w-0 flex flex-col gap-4 md:gap-5 p-4 md:p-7">
          <p className="font-display font-black text-[25px] md:text-[34px] leading-[1.15] text-ink break-words">
            {solved ? <ColoredWords words={native[index]} /> : wordsToText(native[index])}
          </p>

          <div
            lang="de"
            role="group"
            aria-label={t("langNameDe")}
            className={`min-h-[68px] flex flex-wrap items-center gap-2 p-2.5 border-[3px] border-dashed rounded-[4px] ${solved ? "border-leaf bg-leaf-soft" : "border-sand-line bg-paper"}`}
          >
            {words.map((w, i) =>
              i < placed ? (
                <span key={i} className={`px-1 font-body font-bold text-xl md:text-2xl ${solved ? pairColorClass(w.pair) : "text-ink"}`}>{w.text}</span>
              ) : (
                <span key={i} aria-hidden="true" className={`w-10 h-1 self-end mb-2 rounded ${i === placed ? "bg-ink" : "bg-sand-line/60"}`} />
              )
            )}
          </div>

          {solved ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p role="status" className="flex items-center gap-3 font-display font-black text-xl md:text-2xl text-leaf">
                {t("storyCorrect")} <Stars count={stars} />
              </p>
              <button
                ref={nextRef}
                type="button"
                onClick={next}
                className={`${BUTTON} w-full md:w-auto min-h-[56px] px-8 text-xl md:text-2xl bg-signal text-white shadow-[4px_4px_0_#1D1B16]`}
              >
                {index + 1 < total ? t("storyNextSentence") : t("storyFinish")}
              </button>
            </div>
          ) : (
            <>
              <div lang="de" className="flex flex-wrap gap-2.5 md:gap-3">
                {tiles.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => tap(tile)}
                    className={`${BUTTON} min-h-[52px] px-4 text-xl md:text-2xl touch-manipulation shadow-[3px_3px_0_#1D1B16] ${
                      shaking === tile.id ? "animate-shake bg-destructive text-white" : "bg-white text-ink hover:bg-sel-soft"
                    }`}
                  >
                    {tile.text}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-4 pt-1">
                <button type="button" onClick={hint} className={`${BUTTON} min-h-11 px-3.5 text-base bg-num text-ink`}>
                  <Lightbulb className="w-5 h-5" aria-hidden="true" /> {t("storyHint")}
                </button>
                <span role="status" aria-label={t("storyStarsTotal", { score: stars, max: STARS_PER_SENTENCE })}><Stars count={stars} /></span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const StoryExercise = () => {
  const { storyId } = useParams<{ storyId: string }>();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const { search } = useLocation();
  const [chosen] = useState(loadProfessions);
  const profession = storyId ? storyProfession(storyId) : chosen.find((p) => JOBS.some((j) => j.id === p)) ?? "obecné";
  const [loaded, setLoaded] = useState<{ profession: Profession; stories: Story[] } | null>(null);

  useEffect(() => {
    if (!profession) return;
    let current = true;
    loadStories(profession)
      .catch((): Story[] => [])
      .then((stories) => { if (current) setLoaded({ profession, stories }); });
    return () => { current = false; };
  }, [profession]);

  const moved = storyId ? MOVED_STORIES[storyId] : undefined;
  if (moved) return <Navigate to={storyPath(moved) + search} replace />;

  const stories = loaded && loaded.profession === profession ? loaded.stories : null;
  if (profession && !stories) return <div className="min-h-[80vh]" />;

  const index = storyId ? stories?.findIndex((s) => s.id === storyId) ?? -1 : 0;
  const story = stories?.[index];
  if (!story || !stories || !profession) {
    return (
      <section className="max-w-[900px] mx-auto px-4 py-16 text-center">
        <p className="mb-4 font-body text-ink-soft">{t("storyNotFound")}</p>
        <Link to="/" className="text-signal underline font-body">{t("back")}</Link>
      </section>
    );
  }

  const title = getStoryTitle(story, lang);
  // With several (or no) professions chosen on the homepage, the player can switch between them here.
  const jobs = JOBS.filter((j) => chosen.length === 0 || chosen.includes(j.id) || j.id === profession);
  const openJob = (id: string) => {
    const job = JOBS.find((j) => j.id === id);
    if (job) loadStories(job.id).then(([first]) => navigate(storyPath(first.id)), () => undefined);
  };

  return (
    <>
      <SEOHead title={`${title} | ${t("beginnerName")} | GermanLlama`} description={t("storyInstructions")} canonical={storyCanonical(story.id)} />
      <section className="max-w-[900px] mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-10 md:pb-16 flex flex-col gap-4 md:gap-6">
        {jobs.length > 1 && (
          <label className="flex items-center gap-3 font-display font-black text-base md:text-lg text-ink">
            {t("storyJobLabel")}
            <select
              value={profession}
              onChange={(e) => openJob(e.target.value)}
              className="flex-1 md:flex-none md:min-w-[260px] min-w-0 min-h-12 px-3 bg-white border-[3px] border-ink rounded-[4px] font-body font-medium text-base text-ink"
            >
              {jobs.map((j) => <option key={j.id} value={j.id}>{t(j.labelKey)}</option>)}
            </select>
          </label>
        )}
        <StoryTabs stories={stories} current={story.id} />
        <div>
          <h1 className="font-display font-black text-[26px] md:text-[42px] leading-tight tracking-[-0.02em] text-ink">{title}</h1>
          <p className="mt-1 md:mt-2 font-body text-[15px] md:text-lg leading-snug text-ink-soft">{t("storyInstructions")}</p>
        </div>
        <StoryGame key={story.id} story={story} following={stories[(index + 1) % stories.length]} image={JOBS.find((j) => j.id === profession)?.img} />
      </section>
    </>
  );
};

export default StoryExercise;
