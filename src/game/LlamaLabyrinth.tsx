import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { useRedesignStrings } from "@/redesign/strings";
import { useLanguage } from "@/contexts/LanguageContext";
import { drawStar } from "@/game/collectibles";
import { filterByProfession, getTranslation, isTranslationCorrect, type Phrase } from "@/game/vocabularyData";
import { PHRASES } from "@/game/vocabulary";
import { isPhraseCorrect, isShortPhrase, phraseHint } from "@/game/phraseAnswer";
import { filterBySelectedLevels, loadProfessions } from "@/redesign/selection";
import {
  bfsDistances, bfsNextStep, COLS, DIR_DELTA, ensureReachableStar, generateMaze, openNewPath, pickStarCell,
  pickWolfStartCell, ROWS, shuffle, type Cell, type Dir, type StarTile,
} from "@/game/labyrinthMaze";
import { VERB_CONJUGATIONS, PRONOUNS, getNativePhrase, getGermanAnswer, type Pronoun } from "@/data/verbConjugations";

// A single persistent maze per game. The llama roams it freely, collecting stars —
// each one poses a short native-language phrase ("on vaří") to translate into German.
const CELL = 46;
const CANVAS_SIZE = COLS * CELL;

const GAME_SECONDS = 90;
const GAME_FRAMES = GAME_SECONDS * 60;
// The game advances in fixed 1/60 s steps of real time, so 90 seconds last 90 seconds
// on every display (requestAnimationFrame fires twice as often on a 120 Hz screen).
const STEP_MS = 1000 / 60;
/** Longest gap caught up at once — after switching away from the tab the game just continues. */
const MAX_CATCH_UP_MS = 100;
const STAR_POINTS = 5;
const WRONG_PENALTY = 3;
const STARS_ACTIVE = 3;
/** One more may appear when the wolf cuts the llama off from all the others. */
const STARS_MAX = STARS_ACTIVE + 1;
const MOVE_FRAMES = 8; // frames for one cell-to-cell slide
const CORRECT_FLASH_MS = 900;
const WRONG_FLASH_MS = 1400;
/** A whole phrase takes longer to read than a verb form. */
const WRONG_PHRASE_FLASH_MS = 3000;
// The wolf takes one cell every this many frames — slow enough that actively moving
// llama easily stays ahead, but standing still for a few seconds lets it close in.
const WOLF_STEP_FRAMES = 40;
/** Head start after a question, so there is time to use the path that has just opened. */
const WOLF_PAUSE_AFTER_QUIZ_FRAMES = 90;
// The wolf's starting distance from the llama (in path steps) is kept in this range —
// far enough for a real grace period, close enough that idling actually gets punished
// in well under a minute even on a maze with a long, winding diameter.
const WOLF_START_MIN_DIST = 10;
// Guarantees a real first move: the wolf's start distance is always pushed out at least
// this much farther than the nearest star, so reaching that star — and opening the first
// escape route — never depends on luck.
const WOLF_SAFETY_MARGIN = 3;
// Once per game a clock shows up at a random moment of the countdown. Picking it up stops
// the wolf; left alone, it disappears for good. All times are game time (paused in questions).
const CLOCK_EARLIEST_FRAMES = 10 * 60;
const CLOCK_LATEST_FRAMES = 60 * 60;
const CLOCK_VISIBLE_FRAMES = 10 * 60;
const CLOCK_BLINK_FRAMES = 3 * 60;
const WOLF_FREEZE_FRAMES = 5 * 60;
/** Path steps from the llama — not handed over for free, but reachable within its 10 seconds. */
const CLOCK_MIN_DIST = 4;
const CLOCK_MAX_DIST = 12;

// How long the newly-opened wall glows on the canvas, so it's impossible to miss.
const NEW_PATH_FLASH_FRAMES = 90;
// How long the floating "+5"/"−3" score popup rises and fades once play resumes.
const SCORE_POPUP_FRAMES = 60;

/** A free cell for the clock, preferably one the llama can get to before the wolf. */
function pickClockCell(state: GameState): { col: number; row: number } {
  const fromLlama = bfsDistances(state.maze, state.pos);
  const fromWolf = bfsDistances(state.maze, state.wolf);
  const free: { col: number; row: number; d: number; safe: boolean }[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const d = fromLlama[row][col];
      if (d < 1 || fromWolf[row][col] < 1) continue;
      if (state.stars.some((s) => s.col === col && s.row === row)) continue;
      free.push({ col, row, d, safe: d < fromWolf[row][col] });
    }
  }
  const inRange = free.filter((c) => c.d >= CLOCK_MIN_DIST && c.d <= CLOCK_MAX_DIST);
  const safe = inRange.filter((c) => c.safe);
  const pool = safe.length > 0 ? safe : inRange.length > 0 ? inRange : free;
  const { col, row } = shuffle(pool)[0];
  return { col, row };
}

/** Alarm clock in the maze; blinks during its last seconds. */
function drawClock(ctx: CanvasRenderingContext2D, cx: number, cy: number, frame: number, framesLeft: number) {
  if (framesLeft < CLOCK_BLINK_FRAMES && Math.floor(framesLeft / 12) % 2 === 0) return;
  const pulse = 1 + Math.sin(frame * 0.12) * 0.08;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = "#1D1B16";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.fillStyle = "#15846E";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 8, -10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * 7, 9);
    ctx.lineTo(side * 10, 14);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fillStyle = "#1DAF92";
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(0, 0);
  ctx.lineTo(4, 2);
  ctx.stroke();
  ctx.restore();
}

/** Icy ring around the stopped wolf, shrinking as the pause runs out. */
function drawWolfFreeze(ctx: CanvasRenderingContext2D, cx: number, cy: number, framesLeft: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, CELL / 2 - 4, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(29, 175, 146, 0.25)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, CELL / 2 - 4, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * framesLeft) / WOLF_FREEZE_FRAMES);
  ctx.strokeStyle = "#15846E";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

const FACING_ANGLE: Record<Dir, number> = { E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2 };

// The llama's bounding box in LlamaJump's own drawLlama (x+4..x+38, y-28..y+40) — used
// to center that exact sprite on its own midpoint before scaling/rotating it here.
const SPRITE_OX = -21;
const SPRITE_OY = -6;
const SPRITE_SCALE = (CELL - 8) / 68;

/** The exact same pixel-art llama as Llama Run/Llama Jump (identical shapes and colors), scaled down
 *  and rotated to face the direction of travel for this top-down maze. */
function drawLlamaSprite(ctx: CanvasRenderingContext2D, cx: number, cy: number, facing: Dir, frame: number) {
  const legOffset = Math.sin(frame * 0.3) * 4;
  const x = SPRITE_OX;
  const y = SPRITE_OY;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(FACING_ANGLE[facing]);
  ctx.scale(SPRITE_SCALE, SPRITE_SCALE);
  ctx.fillStyle = "#e8d5b7";
  ctx.fillRect(x + 8, y + 10, 24, 20);
  ctx.fillRect(x + 26, y - 10, 8, 22);
  ctx.fillStyle = "#f0e0c8";
  ctx.fillRect(x + 24, y - 22, 14, 14);
  ctx.fillStyle = "#d4b896";
  ctx.fillRect(x + 32, y - 28, 4, 8);
  ctx.fillStyle = "#2a1a0a";
  ctx.fillRect(x + 33, y - 18, 3, 3);
  ctx.fillStyle = "#d4b896";
  ctx.fillRect(x + 10, y + 28, 5, 12 + legOffset);
  ctx.fillRect(x + 20, y + 28, 5, 12 - legOffset);
  ctx.fillStyle = "#c8a878";
  ctx.fillRect(x + 4, y + 8, 6, 4);
  ctx.restore();
}

// The wolf's bounding box in LlamaGame's own drawWolf (x-8..x+52, y-6..y+32) — centered the same way as the llama.
const WOLF_OX = -22;
const WOLF_OY = -13;

/** The exact same pixel-art wolf as Llama Run (identical shapes and colors), scaled and rotated to face
 *  whichever way it's currently stalking. */
function drawWolfSprite(ctx: CanvasRenderingContext2D, cx: number, cy: number, facing: Dir, frame: number) {
  const legOffset = Math.sin(frame * 0.4) * 3;
  const x = WOLF_OX;
  const y = WOLF_OY;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(FACING_ANGLE[facing]);
  ctx.scale(SPRITE_SCALE, SPRITE_SCALE);
  ctx.fillStyle = "#555";
  ctx.fillRect(x + 4, y + 8, 30, 16);
  ctx.fillStyle = "#666";
  ctx.fillRect(x + 30, y + 2, 14, 14);
  ctx.fillStyle = "#444";
  ctx.fillRect(x + 36, y - 6, 4, 8);
  ctx.fillRect(x + 42, y - 4, 4, 6);
  ctx.fillStyle = "#777";
  ctx.fillRect(x + 44, y + 8, 8, 6);
  ctx.fillStyle = "#ff3333";
  ctx.fillRect(x + 38, y + 5, 3, 3);
  ctx.fillStyle = "#444";
  ctx.fillRect(x + 8, y + 22, 5, 10 + legOffset);
  ctx.fillRect(x + 18, y + 22, 5, 10 - legOffset);
  ctx.fillRect(x + 24, y + 22, 5, 10 + legOffset);
  ctx.fillStyle = "#555";
  ctx.fillRect(x - 4, y + 6, 10, 4);
  ctx.fillRect(x - 8, y + 2, 6, 6);
  ctx.restore();
}

function drawMaze(ctx: CanvasRenderingContext2D, maze: Cell[][]) {
  ctx.fillStyle = "#f5ecd8";
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  ctx.strokeStyle = "rgba(139,115,85,0.1)";
  ctx.lineWidth = 1;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * CELL, 0);
    ctx.lineTo(c * CELL, CANVAS_SIZE);
    ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * CELL);
    ctx.lineTo(CANVAS_SIZE, r * CELL);
    ctx.stroke();
  }

  ctx.strokeStyle = "#5c4530";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = maze[r][c];
      const x0 = c * CELL;
      const y0 = r * CELL;
      const x1 = x0 + CELL;
      const y1 = y0 + CELL;
      if (cell.walls.N) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y0);
        ctx.stroke();
      }
      if (cell.walls.W) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0, y1);
        ctx.stroke();
      }
      if (r === ROWS - 1 && cell.walls.S) {
        ctx.beginPath();
        ctx.moveTo(x0, y1);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      if (c === COLS - 1 && cell.walls.E) {
        ctx.beginPath();
        ctx.moveTo(x1, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
    }
  }
}

/** A pulsing golden glow right where a wall just came down, so the new opening is impossible to miss. */
function drawNewPathGlow(
  ctx: CanvasRenderingContext2D,
  flash: { col: number; row: number; dir: Dir; framesLeft: number; kind: "correct" | "wrong" }
) {
  const [dc, dr] = DIR_DELTA[flash.dir];
  const x0 = flash.col * CELL + CELL / 2;
  const y0 = flash.row * CELL + CELL / 2;
  const midX = x0 + (dc * CELL) / 2;
  const midY = y0 + (dr * CELL) / 2;
  const pulse = 0.6 + 0.4 * Math.sin(flash.framesLeft * 0.3);
  const color = flash.kind === "correct" ? "#22c55e" : "#ef4444";
  ctx.save();
  ctx.globalAlpha = Math.min(1, flash.framesLeft / 20) * pulse;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(midX, midY, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Floating "+5" / "−3" score popup — rises and fades over the cell where the star was answered,
 *  so a point gain or loss is visible in the maze itself, not just in the quiz overlay's text. */
function drawScorePopup(ctx: CanvasRenderingContext2D, popup: { col: number; row: number; text: string; kind: "correct" | "wrong"; framesLeft: number }) {
  const progress = 1 - popup.framesLeft / SCORE_POPUP_FRAMES;
  const x = popup.col * CELL + CELL / 2;
  const y = popup.row * CELL + CELL / 2 - progress * 34; // rises ~34px over its lifetime
  const scale = progress < 0.15 ? 0.7 + (progress / 0.15) * 0.5 : 1; // quick pop-in
  const color = popup.kind === "correct" ? "#22c55e" : "#ef4444";
  ctx.save();
  ctx.globalAlpha = Math.min(1, popup.framesLeft / 15);
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.font = "bold 15px 'Press Start 2P', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(0,0,0,0.55)";
  ctx.strokeText(popup.text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(popup.text, 0, 0);
  ctx.restore();
}

interface GameState {
  maze: Cell[][];
  pos: { col: number; row: number };
  animFrom: { col: number; row: number };
  tweening: boolean;
  tweenProgress: number;
  facing: Dir;
  frameCount: number;
  stars: StarTile[];
  remainingFrames: number;
  score: number;
  lastVerbIdx: number;
  /** Phrases not asked yet in this run, shuffled; refilled when they run out. */
  phraseQueue: Phrase[];
  /** Verbs and phrases take turns. */
  phraseNext: boolean;
  wolf: { col: number; row: number };
  wolfFacing: Dir;
  wolfMoveFrames: number;
  /** While above 0 the wolf stands still (the llama picked up the clock). */
  wolfFreezeFrames: number;
  /** The countdown value at which this game's only clock appears; null once it has. */
  clockAtFrames: number | null;
  clock: { col: number; row: number; framesLeft: number } | null;
  newPathFlash: { col: number; row: number; dir: Dir; framesLeft: number; kind: "correct" | "wrong" } | null;
  scorePopup: { col: number; row: number; text: string; kind: "correct" | "wrong"; framesLeft: number } | null;
  // The wolf doesn't move at all until the first star is reached — a hard guarantee (not just a
  // distance estimate, which the wolf's dynamic re-pathing toward your *current* spot can undercut)
  // that you always get a real shot at that first correct answer and the escape route it opens.
  firstStarPending: boolean;
}

function makeInitialGameState(): GameState {
  const maze = generateMaze(COLS, ROWS);
  const start = { col: 0, row: 0 };
  return {
    maze,
    pos: start,
    animFrom: start,
    tweening: false,
    tweenProgress: 1,
    facing: "E",
    frameCount: 0,
    stars: [],
    remainingFrames: GAME_FRAMES,
    score: 0,
    lastVerbIdx: -1,
    phraseQueue: [],
    phraseNext: Math.random() < 0.5,
    newPathFlash: null,
    scorePopup: null,
    firstStarPending: true,
    // Placeholder — placeStars must run first, then placeWolf positions it for real
    // (its minimum distance depends on where the stars ended up).
    wolf: start,
    wolfFacing: "W",
    wolfMoveFrames: WOLF_STEP_FRAMES,
    wolfFreezeFrames: 0,
    clockAtFrames:
      GAME_FRAMES - CLOCK_EARLIEST_FRAMES - Math.floor(Math.random() * (CLOCK_LATEST_FRAMES - CLOCK_EARLIEST_FRAMES + 1)),
    clock: null,
  };
}

/** Positions the wolf a bit farther than the nearest star for better initial pacing — not itself a
 *  guarantee (the wolf re-paths toward wherever the llama *currently* is, which can undercut a purely
 *  distance-based estimate), so the real guarantee is firstStarPending freezing it until that star lands. */
function placeWolf(state: GameState) {
  const dist = bfsDistances(state.maze, state.pos);
  const nearestStarDist = Math.min(...state.stars.map((s) => dist[s.row][s.col]));
  const minDist = Math.max(WOLF_START_MIN_DIST, nearestStarDist + WOLF_SAFETY_MARGIN);
  state.wolf = pickWolfStartCell(state.maze, state.pos, minDist);
}

/** Keeps a star within the llama's reach; false when the wolf has left it no cell to go to. */
function keepStarInReach(state: GameState): boolean {
  return ensureReachableStar(state.maze, state.pos, state.wolf, state.stars, STARS_MAX, state.clock);
}

/** Short phrases (max 4 words) for the professions and level chosen on the homepage, in random order. */
function chosenPhrases(): Phrase[] {
  const list = filterBySelectedLevels(filterByProfession(PHRASES, loadProfessions())).filter((p) => isShortPhrase(p.german));
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Stopwatch with the seconds left in the middle and a ring that empties as they run out. */
const CountdownClock = ({ seconds, label }: { seconds: number; label: string }) => (
  <svg viewBox="0 0 64 70" role="img" aria-label={label} className="w-14 h-auto sm:w-16 shrink-0">
    <rect x="27" y="1" width="10" height="7" rx="2" className="fill-foreground" />
    <rect x="48" y="9" width="8" height="5" rx="2" transform="rotate(45 52 11.5)" className="fill-foreground" />
    <circle cx="32" cy="38" r="29" className="fill-card stroke-foreground" strokeWidth="3" />
    <circle cx="32" cy="38" r="23" fill="none" className="stroke-muted" strokeWidth="6" />
    <circle
      cx="32"
      cy="38"
      r="23"
      fill="none"
      pathLength={GAME_SECONDS}
      strokeDasharray={`${seconds} ${GAME_SECONDS}`}
      transform="rotate(-90 32 38)"
      className="stroke-primary"
      strokeWidth="6"
    />
    <text x="32" y="38" textAnchor="middle" dominantBaseline="central" fontSize="22" className="font-game font-bold fill-foreground">
      {seconds}
    </text>
  </svg>
);

const LlamaLabyrinth = () => {
  const { t, lang } = useLanguage();
  const r = useRedesignStrings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const [gameState, setGameState] = useState<"idle" | "playing" | "quiz" | "over">("idle");
  const [outcome, setOutcome] = useState<"won" | "caught" | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem("llama-labyrinth-highscore") || "0"));

  const [currentPhrase, setCurrentPhrase] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState(""); // "/"-separated accepted variants, for isTranslationCorrect
  const [isPhrase, setIsPhrase] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [pathOpened, setPathOpened] = useState(false);
  const [freezeLeft, setFreezeLeft] = useState(0); // seconds the wolf still stands still
  const [scoreFlash, setScoreFlash] = useState<"up" | "down" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const g = useRef<GameState>(makeInitialGameState());

  const spawnStar = useCallback((state: GameState) => {
    const cell = pickStarCell(state.maze, state.pos, state.clock ? [...state.stars, state.clock] : state.stars);
    state.stars.push({ col: cell.col, row: cell.row });
  }, []);

  const startGame = useCallback(() => {
    const state = makeInitialGameState();
    for (let i = 0; i < STARS_ACTIVE; i++) spawnStar(state);
    placeWolf(state);
    keepStarInReach(state);
    g.current = state;
    setScore(0);
    setTimeLeft(GAME_SECONDS);
    setFreezeLeft(0);
    setResult(null);
    setPathOpened(false);
    setScoreFlash(null);
    setOutcome(null);
    setGameState("playing");
  }, [spawnStar]);

  const endGame = useCallback((reason: "won" | "caught") => {
    const finalScore = g.current.score;
    if (finalScore > parseInt(localStorage.getItem("llama-labyrinth-highscore") || "0")) {
      localStorage.setItem("llama-labyrinth-highscore", String(finalScore));
      setHighScore(finalScore);
    }
    setOutcome(reason);
    setGameState("over");
  }, []);

  // The wolf catching the llama wipes the run's score — real stakes for standing still too long.
  const caughtByWolf = useCallback(() => {
    g.current.score = 0;
    setScore(0);
    endGame("caught");
  }, [endGame]);

  const exitGame = useCallback(() => {
    setGameState("idle");
  }, []);

  const resumeGame = useCallback(() => {
    const state = g.current;
    while (state.stars.length < STARS_ACTIVE) spawnStar(state);
    keepStarInReach(state);
    state.wolfMoveFrames = Math.max(state.wolfMoveFrames, WOLF_PAUSE_AFTER_QUIZ_FRAMES);
    setResult(null);
    setGameState("playing");
  }, [spawnStar]);

  const handleSubmit = useCallback(() => {
    if (result !== null) return;
    const isCorrect = isPhrase ? isPhraseCorrect(input, currentAnswer) : isTranslationCorrect(input, currentAnswer);
    setResult(isCorrect ? "correct" : "wrong");
    if (isCorrect) {
      g.current.score += STAR_POINTS;
    } else {
      // A wrong answer still has to leave you a way out — it costs points instead of earning them,
      // but the escape route opens regardless. Otherwise a run of wrong answers with the wolf closing
      // in would have no way out at all.
      g.current.score = Math.max(0, g.current.score - WRONG_PENALTY);
    }
    setScore(g.current.score);
    // A floating +5/−3 rises from where you answered — visible in the maze itself once play resumes,
    // not just as text inside the quiz overlay — plus a quick color pulse on the HUD score.
    g.current.scorePopup = {
      col: g.current.pos.col,
      row: g.current.pos.row,
      text: isCorrect ? `+${STAR_POINTS}` : `−${WRONG_PENALTY}`,
      kind: isCorrect ? "correct" : "wrong",
      framesLeft: SCORE_POPUP_FRAMES,
    };
    setScoreFlash(isCorrect ? "up" : "down");
    setTimeout(() => setScoreFlash(null), 700);
    // openNewPath always finds *something* to open (it falls back to the whole maze), so this only
    // comes back null if literally every wall in the maze is already down.
    const opened = openNewPath(g.current.maze, g.current.pos, g.current.wolf);
    setPathOpened(opened !== null);
    if (opened) g.current.newPathFlash = { ...opened, framesLeft: NEW_PATH_FLASH_FRAMES, kind: isCorrect ? "correct" : "wrong" };
    setTimeout(resumeGame, isCorrect ? CORRECT_FLASH_MS : isPhrase ? WRONG_PHRASE_FLASH_MS : WRONG_FLASH_MS);
  }, [input, currentAnswer, isPhrase, result, resumeGame]);

  // Landing on a star freezes movement and poses a translation quiz — picking up
  // the star mid-frame so it visually vanishes the instant it's touched.
  const triggerQuiz = useCallback(
    (star: StarTile) => {
      const state = g.current;
      state.stars = state.stars.filter((s) => s !== star);
      state.firstStarPending = false; // the wolf's grace period ends the moment any star is reached

      if (state.phraseQueue.length === 0) state.phraseQueue = chosenPhrases();
      const phrase = state.phraseNext ? state.phraseQueue.pop() : undefined;
      state.phraseNext = !state.phraseNext;

      if (phrase) {
        setCurrentPhrase(lang === "de" ? phrase.german : getTranslation(phrase, lang));
        setCurrentAnswer(phrase.german);
      } else {
        let idx = Math.floor(Math.random() * VERB_CONJUGATIONS.length);
        if (VERB_CONJUGATIONS.length > 1) {
          while (idx === state.lastVerbIdx) idx = Math.floor(Math.random() * VERB_CONJUGATIONS.length);
        }
        state.lastVerbIdx = idx;
        const verb = VERB_CONJUGATIONS[idx];
        const pronoun = PRONOUNS[Math.floor(Math.random() * PRONOUNS.length)] as Pronoun;
        setCurrentPhrase(getNativePhrase(verb, lang, pronoun));
        setCurrentAnswer(getGermanAnswer(verb, pronoun));
      }
      setIsPhrase(phrase !== undefined);
      setInput("");
      setResult(null);
      setGameState("quiz");
      setTimeout(() => inputRef.current?.focus(), 100);
    },
    [lang]
  );

  /** Returns true when arriving here stops the roaming (caught, or a star's question opens). */
  const onArrive = useCallback((): boolean => {
    const state = g.current;
    if (state.wolf.col === state.pos.col && state.wolf.row === state.pos.row) {
      caughtByWolf();
      return true;
    }
    if (state.clock && state.clock.col === state.pos.col && state.clock.row === state.pos.row) {
      state.clock = null;
      state.wolfFreezeFrames = WOLF_FREEZE_FRAMES;
      setFreezeLeft(WOLF_FREEZE_FRAMES / 60);
    }
    const star = state.stars.find((s) => s.col === state.pos.col && s.row === state.pos.row);
    if (star) {
      triggerQuiz(star);
      return true;
    }
    if (!keepStarInReach(state)) {
      // Ran into a dead end with the wolf right behind: the question comes to the llama.
      triggerQuiz({ ...state.pos });
      return true;
    }
    return false;
  }, [triggerQuiz, caughtByWolf]);

  const tryMove = useCallback(
    (dir: Dir) => {
      const state = g.current;
      if (gameState !== "playing" || state.tweening) return;
      const { col, row } = state.pos;
      const cell = state.maze[row]?.[col];
      if (!cell || cell.walls[dir]) return;
      const [dc, dr] = DIR_DELTA[dir];
      const nCol = col + dc;
      const nRow = row + dr;
      if (nCol < 0 || nCol >= COLS || nRow < 0 || nRow >= ROWS) return;
      state.animFrom = { col, row };
      state.pos = { col: nCol, row: nRow };
      state.facing = dir;
      state.tweenProgress = 0;
      state.tweening = true;
    },
    [gameState]
  );

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (gameState === "idle" || gameState === "over") {
        if (e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          startGame();
        }
        return;
      }
      if (gameState === "quiz") {
        if (e.code === "Enter") {
          e.preventDefault();
          handleSubmit();
        }
        return;
      }
      const map: Partial<Record<string, Dir>> = { ArrowUp: "N", ArrowDown: "S", ArrowLeft: "W", ArrowRight: "E" };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        tryMove(dir);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameState, startGame, tryMove, handleSubmit]);

  // Responsive scaling — fit the container width, same principle as the other llama games.
  useEffect(() => {
    const updateScale = () => {
      const container = containerRef.current;
      if (!container) return;
      const parentWidth = container.parentElement?.clientWidth || window.innerWidth;
      const maxWidth = Math.min(parentWidth - 16, CANVAS_SIZE);
      setScale(Math.max(0.5, maxWidth / CANVAS_SIZE));
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  // Main render loop — only runs while actually roaming (paused during the quiz overlay,
  // which is exactly when the countdown should pause too). Advances the slide animation,
  // ticks the timer down, and redraws every frame.
  useEffect(() => {
    if (gameState !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    /** One 1/60 s step of the game. Returns false once the roaming has stopped. */
    const step = (state: GameState): boolean => {
      state.frameCount++;

      // The countdown starts together with the wolf, at the first star — otherwise standing
      // still from the start would be enough to survive.
      if (!state.firstStarPending) {
        state.remainingFrames -= 1;
        if (state.remainingFrames <= 0) {
          endGame("won");
          return false;
        }
        if (state.remainingFrames % 15 === 0) setTimeLeft(Math.ceil(state.remainingFrames / 60));

        if (state.clock) {
          state.clock.framesLeft -= 1;
          if (state.clock.framesLeft <= 0) state.clock = null;
        } else if (state.clockAtFrames !== null && state.remainingFrames <= state.clockAtFrames) {
          state.clockAtFrames = null;
          state.clock = { ...pickClockCell(state), framesLeft: CLOCK_VISIBLE_FRAMES };
        }
      }

      if (state.tweening) {
        state.tweenProgress += 1 / MOVE_FRAMES;
        if (state.tweenProgress >= 1) {
          state.tweenProgress = 1;
          state.tweening = false;
          if (onArrive()) return false;
        }
      }

      // The wolf creeps one cell closer, on its own slower cadence, always re-pathing toward
      // wherever the llama currently is — but not at all until the first star is reached.
      if (state.wolfFreezeFrames > 0) {
        state.wolfFreezeFrames -= 1;
        if (state.wolfFreezeFrames % 60 === 0) setFreezeLeft(state.wolfFreezeFrames / 60);
      } else if (!state.firstStarPending) {
        state.wolfMoveFrames -= 1;
        if (state.wolfMoveFrames <= 0) {
          state.wolfMoveFrames = WOLF_STEP_FRAMES;
          const next = bfsNextStep(state.maze, state.wolf, state.pos);
          if (next.col !== state.wolf.col || next.row !== state.wolf.row) {
            state.wolfFacing =
              next.col > state.wolf.col ? "E" : next.col < state.wolf.col ? "W" : next.row > state.wolf.row ? "S" : "N";
            state.wolf = next;
          }
          if (state.wolf.col === state.pos.col && state.wolf.row === state.pos.row) {
            caughtByWolf();
            return false;
          }
          keepStarInReach(state);
        }
      }

      if (state.newPathFlash) {
        state.newPathFlash.framesLeft -= 1;
        if (state.newPathFlash.framesLeft <= 0) state.newPathFlash = null;
      }
      if (state.scorePopup) {
        state.scorePopup.framesLeft -= 1;
        if (state.scorePopup.framesLeft <= 0) state.scorePopup = null;
      }
      return true;
    };

    let animId: number;
    let lastTime: number | null = null;
    let pendingMs = 0;
    const loop = (now: number) => {
      const state = g.current;
      if (lastTime !== null) pendingMs += Math.min(now - lastTime, MAX_CATCH_UP_MS);
      lastTime = now;
      let running = true;
      while (running && pendingMs >= STEP_MS) {
        pendingMs -= STEP_MS;
        running = step(state);
      }

      drawMaze(ctx, state.maze);
      if (state.newPathFlash) drawNewPathGlow(ctx, state.newPathFlash);
      for (const star of state.stars) drawStar(ctx, star.col * CELL + CELL / 2, star.row * CELL + CELL / 2, state.frameCount);
      if (state.clock) {
        drawClock(ctx, state.clock.col * CELL + CELL / 2, state.clock.row * CELL + CELL / 2, state.frameCount, state.clock.framesLeft);
      }
      if (state.wolfFreezeFrames > 0) {
        drawWolfFreeze(ctx, state.wolf.col * CELL + CELL / 2, state.wolf.row * CELL + CELL / 2, state.wolfFreezeFrames);
      }
      drawWolfSprite(ctx, state.wolf.col * CELL + CELL / 2, state.wolf.row * CELL + CELL / 2, state.wolfFacing, state.frameCount);

      const fx = state.animFrom.col + (state.pos.col - state.animFrom.col) * state.tweenProgress;
      const fy = state.animFrom.row + (state.pos.row - state.animFrom.row) * state.tweenProgress;
      drawLlamaSprite(ctx, fx * CELL + CELL / 2, fy * CELL + CELL / 2, state.facing, state.frameCount);
      if (state.scorePopup) drawScorePopup(ctx, state.scorePopup);

      if (running) animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [gameState, onArrive, endGame, caughtByWolf]);

  return (
    <div className="flex flex-col items-center w-full gap-3 sm:gap-4">
      {(gameState === "playing" || gameState === "quiz") && (
        <div className="flex items-center justify-between w-full" style={{ maxWidth: CANVAS_SIZE }}>
          <span className="font-game text-[10px] sm:text-xs text-foreground">
            {t("scoreLabel")}:{" "}
            <span
              className={`inline-block transition-all duration-200 ${scoreFlash ? "scale-125" : "scale-100 text-primary"}`}
              style={scoreFlash ? { color: scoreFlash === "up" ? "hsl(142, 71%, 45%)" : "hsl(0, 72%, 51%)" } : undefined}
            >
              {score}
            </span>
          </span>
          {freezeLeft > 0 && (
            <span className="font-game text-[10px] sm:text-xs text-primary">{t("labyrinthWolfStopped", { s: freezeLeft })}</span>
          )}
          <CountdownClock seconds={timeLeft} label={t("challengeTimeLeft", { s: timeLeft })} />
        </div>
      )}

      <div
        ref={containerRef}
        className="relative rounded-lg sm:rounded-xl overflow-hidden shadow-lg border-2 border-border"
        style={{ width: CANVAS_SIZE * scale, height: CANVAS_SIZE * scale }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="block origin-top-left"
          style={{ transform: `scale(${scale})`, width: CANVAS_SIZE, height: CANVAS_SIZE }}
        />

        {gameState === "idle" && (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/40 backdrop-blur-[2px]">
            <div className="bg-card/95 rounded-2xl p-6 shadow-2xl border-2 border-primary flex flex-col items-center gap-4 max-w-[85%]">
              <p className="font-game text-sm text-foreground text-center">🦙 {r.games.labyrint.name}</p>
              <p className="font-body text-xs sm:text-sm text-foreground text-center">{t("labyrinthGoal")}</p>
              {highScore > 0 && (
                <p className="font-body text-[10px] text-muted-foreground">
                  {t("bestLabel")}: {highScore}
                </p>
              )}
              <button
                onClick={startGame}
                className="font-game text-sm px-8 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 transition-all shadow-lg"
              >
                {t("startGameBtn")}
              </button>
            </div>
          </div>
        )}

        {gameState === "quiz" && (
          <div className="absolute inset-0 bg-foreground/70 flex items-center justify-center">
            <div className="bg-card rounded-xl p-3 sm:p-6 shadow-2xl text-center max-w-[95%] sm:max-w-md mx-2 sm:mx-4 border-2 border-accent">
              <p className="font-game text-xs sm:text-sm text-accent mb-2">{t("labyrinthStarPrompt")}</p>
              <p className="font-game text-sm sm:text-base text-card-foreground mb-3 sm:mb-4">{currentPhrase}</p>
              {isPhrase && (
                <p className="font-body text-xs sm:text-sm text-muted-foreground mb-3 break-words">
                  {t("labyrinthPhraseHint")}: <span className="tracking-wide">{phraseHint(currentAnswer)}</span>
                </p>
              )}
              <div className="flex gap-2 justify-center items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={result !== null}
                  placeholder={t("fillPlaceholder")}
                  className={`font-game text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-lg border-2 border-border bg-card text-card-foreground focus:border-accent focus:outline-none ${isPhrase ? "w-full min-w-0" : "w-32 sm:w-48"}`}
                />
                <button
                  onClick={handleSubmit}
                  disabled={result !== null}
                  className="font-game text-xs px-3 sm:px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:opacity-90 transition-opacity"
                >
                  OK
                </button>
              </div>
              {result === "correct" && (
                <>
                  <p className="font-game text-xs mt-3" style={{ color: "hsl(142, 71%, 45%)" }}>
                    {t("articleCorrectPts", { points: STAR_POINTS })}
                  </p>
                  {pathOpened && (
                    <p className="font-game text-[10px] sm:text-xs mt-1.5" style={{ color: "hsl(142, 71%, 45%)" }}>
                      {t("labyrinthNewPathOpened")}
                    </p>
                  )}
                </>
              )}
              {result === "wrong" && (
                <>
                  <p className="font-game text-xs text-destructive mt-3">
                    {t("labyrinthWrongPenalty", { word: isPhrase ? currentAnswer : currentAnswer.split("/")[0], points: WRONG_PENALTY })}
                  </p>
                  {pathOpened && <p className="font-game text-[10px] sm:text-xs mt-1.5 text-destructive">{t("labyrinthNewPathOpened")}</p>}
                </>
              )}
              {!result && <p className="text-muted-foreground text-xs mt-3 hidden sm:block">{t("enterConfirm")}</p>}
            </div>
          </div>
        )}

        {gameState === "over" && (
          <div className="absolute inset-0 flex items-center justify-center z-30">
            <div className="absolute inset-0 bg-foreground/60 animate-game-over-flash" />
            <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-4 bg-card/95 rounded-2xl p-4 sm:p-8 shadow-2xl border-2 border-primary mx-4 max-w-[90%] text-center">
              {outcome === "caught" ? (
                <>
                  <p className="font-game text-sm sm:text-lg text-destructive">{t("labyrinthCaughtTitle")}</p>
                  <p className="font-body text-xs sm:text-sm text-foreground">{t("labyrinthCaughtText", { s: timeLeft })}</p>
                </>
              ) : (
                <>
                  <p className="font-game text-sm sm:text-lg text-leaf">{t("labyrinthWonTitle")}</p>
                  <p className="font-body text-xs sm:text-sm text-foreground">{t("labyrinthWonText", { score })}</p>
                </>
              )}
              <p className="font-game text-xs text-muted-foreground">
                {t("bestLabel")}: <span className="text-primary">{highScore}</span>
              </p>
              <button
                onClick={startGame}
                className="font-game text-sm sm:text-base px-8 sm:px-12 py-3 sm:py-4 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all animate-retry-pulse whitespace-nowrap"
                style={{
                  background: "linear-gradient(135deg, hsl(168, 72%, 40%), hsl(168, 72%, 30%))",
                  color: "hsl(0, 0%, 100%)",
                  boxShadow: "0 4px 20px hsla(168, 72%, 40%, 0.4), 0 0 30px hsla(168, 72%, 40%, 0.2)",
                }}
              >
                {outcome === "won" ? `🦙 ${t("playAgain")}` : t("tryAgainBtn")}
              </button>
            </div>
          </div>
        )}
      </div>

      {gameState === "playing" && (
        <div className="grid grid-cols-3 grid-rows-3 gap-2 sm:gap-1.5 w-64 sm:w-40">
          <div />
          <button
            onClick={() => tryMove("N")}
            className="flex items-center justify-center py-4 sm:py-2 rounded-lg border-2 border-border bg-card hover:border-primary/50 active:scale-95 transition-all touch-manipulation"
          >
            <ArrowUp className="w-7 h-7 sm:w-5 sm:h-5" />
          </button>
          <div />
          <button
            onClick={() => tryMove("W")}
            className="flex items-center justify-center py-4 sm:py-2 rounded-lg border-2 border-border bg-card hover:border-primary/50 active:scale-95 transition-all touch-manipulation"
          >
            <ArrowLeft className="w-7 h-7 sm:w-5 sm:h-5" />
          </button>
          <div className="flex items-center justify-center text-lg">🦙</div>
          <button
            onClick={() => tryMove("E")}
            className="flex items-center justify-center py-4 sm:py-2 rounded-lg border-2 border-border bg-card hover:border-primary/50 active:scale-95 transition-all touch-manipulation"
          >
            <ArrowRight className="w-7 h-7 sm:w-5 sm:h-5" />
          </button>
          <div />
          <button
            onClick={() => tryMove("S")}
            className="flex items-center justify-center py-4 sm:py-2 rounded-lg border-2 border-border bg-card hover:border-primary/50 active:scale-95 transition-all touch-manipulation"
          >
            <ArrowDown className="w-7 h-7 sm:w-5 sm:h-5" />
          </button>
          <div />
        </div>
      )}

      {/* Outside the maze on purpose: on top of it, the button hid stars in the corner. */}
      {(gameState === "playing" || gameState === "quiz") && (
        <button
          onClick={exitGame}
          className="mt-2 sm:mt-0 font-game text-xs px-4 py-2 rounded bg-destructive/80 text-destructive-foreground hover:bg-destructive transition-colors"
        >
          {t("exitBtn")}
        </button>
      )}

      <p className="text-muted-foreground text-xs hidden sm:block">{t("labyrinthControlsHint")}</p>
    </div>
  );
};

export default LlamaLabyrinth;
