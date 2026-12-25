import type { Profession } from "@/game/vocabularyData";
import type { translations } from "@/i18n/translations";
import type { GameKey } from "./strings";

import obecne from "./img/job_obecne_3x4.webp";
import truhlar from "./img/job_truhlar_3x4.webp";
import zednik from "./img/job_zednik_3x4.webp";
import instalater from "./img/job_instalater_3x4.webp";
import elektrikar from "./img/job_elektrikar_3x4.webp";
import gastro from "./img/job_gastro_3x4.webp";
import pokladni from "./img/job_pokladni_3x4.webp";
import uklizecka from "./img/job_uklizecka_3x4.webp";
import sestra from "./img/job_sestra_3x4.webp";
import kancelar from "./img/job_kancelar_3x4.webp";
import automechanik from "./img/job_automechanik_3x4.webp";
import zahradnik from "./img/job_zahradnik_3x4.webp";
import ucitel from "./img/job_ucitel_3x4.webp";
import kadernik from "./img/job_kadernik_3x4.webp";
import haseni from "./img/job_haseni_3x4.webp";
import levelA from "./img/level_a_3x4.webp";
import levelB from "./img/level_b_3x4.webp";

import artRun from "./gameArt/run.svg";
import artKarticky from "./gameArt/karticky.svg";
import artPexeso from "./gameArt/pexeso.svg";
import artVety from "./gameArt/vety.svg";
import artPary from "./gameArt/pary.svg";
import artScrabble from "./gameArt/scrabble.svg";
import artLabyrint from "./gameArt/labyrint.svg";
import artJump from "./gameArt/jump.svg";
import artPribehy from "./gameArt/pribehy.svg";
import artChallenge from "./gameArt/challenge.svg";

type TKey = keyof typeof translations.cs;

export interface Job {
  id: Profession;
  labelKey: TKey;
  img: string;
}

/** The 15 professions, in the order of the design. Label texts come from translations.ts. */
export const JOBS: Job[] = [
  { id: "obecné", labelKey: "profLabelObecne", img: obecne },
  { id: "truhlář", labelKey: "profLabelTruhlar", img: truhlar },
  { id: "zedník", labelKey: "profLabelZednik", img: zednik },
  { id: "instalatér", labelKey: "profLabelInstalater", img: instalater },
  { id: "elektrikář", labelKey: "profLabelElektrikar", img: elektrikar },
  { id: "gastro", labelKey: "profLabelGastro", img: gastro },
  { id: "pokladní", labelKey: "profLabelPokladni", img: pokladni },
  { id: "uklízečka", labelKey: "profLabelUklizecka", img: uklizecka },
  { id: "sestřička", labelKey: "profLabelSestricka", img: sestra },
  { id: "kancelář", labelKey: "profLabelKancelar", img: kancelar },
  { id: "automechanik", labelKey: "profLabelAutomechanik", img: automechanik },
  { id: "zahradník", labelKey: "profLabelZahradnik", img: zahradnik },
  { id: "učitel", labelKey: "profLabelUcitel", img: ucitel },
  { id: "kadeřník", labelKey: "profLabelKadernik", img: kadernik },
  { id: "systemy_pro_haseni", labelKey: "profLabelHaseni", img: haseni },
];

export const LEVEL_IMAGES = { lehka: levelA, tezsi: levelB };

export type GameStyle = "gold" | "white" | "dark";

export interface Game {
  key: GameKey;
  /** Route of the game. Challenge switches to /challenge-a1 when only "Lehká" is picked. */
  path: string;
  art: string;
  style: GameStyle;
  /** Does the game use the profession + level choice? */
  usesChoice: boolean;
  /** Own words for all professions, but the level choice applies. */
  levelOnly?: boolean;
}

const STORY = "/start-from-beginning/sentence-structure/life-in-germany";

export const GAMES: Game[] = [
  { key: "run", path: "/llama-run", art: artRun, style: "gold", usesChoice: true },
  { key: "karticky", path: "/flashcards", art: artKarticky, style: "white", usesChoice: true },
  { key: "pexeso", path: "/pexeso", art: artPexeso, style: "white", usesChoice: true },
  { key: "vety", path: "/skladani-vet", art: artVety, style: "white", usesChoice: true },
  { key: "pary", path: "/wortpaare", art: artPary, style: "white", usesChoice: false, levelOnly: true },
  { key: "scrabble", path: "/scrabble", art: artScrabble, style: "white", usesChoice: true },
  { key: "labyrint", path: "/start-from-beginning/verbs/llama-labyrint", art: artLabyrint, style: "white", usesChoice: false },
  { key: "jump", path: `${STORY}/llama-jump`, art: artJump, style: "white", usesChoice: false },
  { key: "pribehy", path: STORY, art: artPribehy, style: "white", usesChoice: false },
  { key: "challenge", path: "/challenge", art: artChallenge, style: "dark", usesChoice: true },
];

export function gameForPath(pathname: string): Game | undefined {
  if (pathname === "/challenge-a1") {
    // The beginner variant always uses A1 words, whatever is chosen on the homepage
    const challenge = GAMES.find((g) => g.key === "challenge");
    return challenge && { ...challenge, usesChoice: false };
  }
  // longest matching path wins (Llama Jump lives under the story path)
  return [...GAMES].sort((a, b) => b.path.length - a.path.length).find((g) => pathname === g.path || pathname.startsWith(g.path + "/"));
}

/** Translation key of a job name, e.g. "elektrikář" -> profLabelElektrikar. */
export const jobLabelKey = (id: Profession): TKey => JOBS.find((j) => j.id === id)?.labelKey ?? "profLabelObecne";
