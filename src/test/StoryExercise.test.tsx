import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { chunksToWords, loadStories } from "@/data/beginnerStories";
import StoryExercise from "@/pages/beginner/StoryExercise";

const store = new Map<string, string>();
Object.defineProperty(window, "localStorage", {
  configurable: true,
  value: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  },
});

const sentences = (await loadStories("obecné"))[0].sentences.map((s) => chunksToWords(s.german).map((w) => w.text));
const button = (name: string | RegExp) => screen.getAllByRole("button", { name })[0];
const wordButtons = () => screen.getAllByRole("button").filter((b) => sentences.flat().includes(b.textContent ?? ""));

describe("Stories", () => {
  beforeEach(async () => {
    localStorage.setItem("gl_lang", "cs");
    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={["/pribehy"]}>
          <Routes><Route path="/pribehy" element={<StoryExercise />} /></Routes>
        </MemoryRouter>
      </LanguageProvider>
    );
    await screen.findByText("Věta 1 z 10");
  });

  it("can be played to the end with all stars", () => {
    sentences.forEach((words, i) => {
      expect(screen.getByText(`Věta ${i + 1} z 10`)).toBeInTheDocument();
      expect(wordButtons()).toHaveLength(words.length);
      words.forEach((w) => fireEvent.click(button(w)));
      fireEvent.click(button(i < 9 ? "Další věta" : "Dokončit příběh"));
    });
    expect(screen.getByText(/30 z 30/)).toBeInTheDocument();
    expect(screen.getByText("Celý příběh")).toBeInTheDocument();
    fireEvent.click(button("Hrát znovu"));
    expect(screen.getByText("Věta 1 z 10")).toBeInTheDocument();
  });

  it("takes a star for a mistake and for a hint, and keeps the wrong word available", () => {
    const [first] = sentences;
    fireEvent.click(button(first[2]));
    expect(wordButtons()).toHaveLength(first.length);
    fireEvent.click(button(/Nápověda/));
    expect(wordButtons()).toHaveLength(first.length - 1);
    first.slice(1).forEach((w) => fireEvent.click(button(w)));
    expect(screen.getByLabelText("1 z 30")).toBeInTheDocument();
  });

  it("colors the progress bar by the stars earned", () => {
    [0, 1, 3].forEach((mistakes, i) => {
      const words = sentences[i];
      for (let m = 0; m < mistakes; m++) fireEvent.click(button(words[2]));
      words.forEach((w) => fireEvent.click(button(w)));
      fireEvent.click(button("Další věta"));
    });
    const bars = screen.getAllByTestId("progress").map((b) => b.className);
    ["bg-leaf", "bg-gold", "bg-destructive", "bg-sand-line/50", "bg-white"].forEach((c, i) => expect(bars[i]).toContain(c));
  });
});
