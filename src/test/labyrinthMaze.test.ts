import { describe, expect, it } from "vitest";
import {
  bfsDistances, bfsNextStep, COLS, DIR_DELTA, ensureReachableStar, generateMaze, openNewPath, pickStarCell,
  ROWS, type Cell, type Dir, type Position, type StarTile,
} from "@/game/labyrinthMaze";

const DIRS: Dir[] = ["N", "S", "E", "W"];
const cells: Position[] = Array.from({ length: COLS * ROWS }, (_, i) => ({ col: i % COLS, row: Math.floor(i / COLS) }));
const randomCell = () => cells[Math.floor(Math.random() * cells.length)];
const reachable = (maze: Cell[][], from: Position, wolf: Position) => {
  const dist = bfsDistances(maze, from, wolf);
  return cells.filter((c) => dist[c.row][c.col] >= 0);
};

describe("Llama Labyrinth", () => {
  it("always leaves the llama a star it can reach without passing the wolf", () => {
    for (let i = 0; i < 3000; i++) {
      const maze = generateMaze(COLS, ROWS);
      const llama = randomCell();
      const wolf = randomCell();
      if (llama === wolf) continue;
      const stars: StarTile[] = [];
      for (let s = 0; s < 3; s++) stars.push({ ...pickStarCell(maze, llama, stars) });
      const region = reachable(maze, llama, wolf);
      const ok = ensureReachableStar(maze, llama, wolf, stars, 4);
      expect(ok).toBe(region.length > 1);
      expect(stars.length).toBeLessThanOrEqual(4);
      expect(new Set(stars.map((s) => `${s.col},${s.row}`)).size).toBe(stars.length);
      if (ok) expect(stars.some((s) => region.some((c) => c.col === s.col && c.row === s.row))).toBe(true);
    }
  });

  it("opens a path that leads out of the part closed off by the wolf", () => {
    for (let i = 0; i < 1000; i++) {
      const maze = generateMaze(COLS, ROWS);
      const llama = randomCell();
      const wolf = randomCell();
      if (llama === wolf) continue;
      const before = reachable(maze, llama, wolf).length;
      const region = new Set(reachable(maze, llama, wolf));
      // Largest cut-off part that shares a wall with the llama's part.
      const largest = Math.max(
        0,
        ...cells
          .filter((c) => !region.has(c) && c !== wolf)
          .filter((c) => [...region].some((x) => Math.abs(x.col - c.col) + Math.abs(x.row - c.row) === 1))
          .map((c) => reachable(maze, c, wolf).length)
      );
      const opened = openNewPath(maze, llama, wolf);
      expect(opened).not.toBeNull();
      if (before < COLS * ROWS - 1) expect(reachable(maze, llama, wolf).length).toBe(before + largest);
    }
  });

  it("keeps a star in reach through whole chases", () => {
    for (let game = 0; game < 150; game++) {
      const maze = generateMaze(COLS, ROWS);
      let llama: Position = { col: 0, row: 0 };
      let wolf: Position = { col: COLS - 1, row: ROWS - 1 };
      const stars: StarTile[] = [];
      for (let turn = 0; turn < 120; turn++) {
        for (let step = 0; step < 3; step++) {
          const open = DIRS.filter((d) => !maze[llama.row][llama.col].walls[d])
            .map((d) => ({ col: llama.col + DIR_DELTA[d][0], row: llama.row + DIR_DELTA[d][1] }))
            .filter((c) => c.col !== wolf.col || c.row !== wolf.row);
          if (open.length > 0) llama = open[Math.floor(Math.random() * open.length)];
          const at = stars.findIndex((s) => s.col === llama.col && s.row === llama.row);
          if (at >= 0) stars.splice(at, 1);
          if (at >= 0 || !ensureReachableStar(maze, llama, wolf, stars, 4)) {
            openNewPath(maze, llama, wolf);
            expect(ensureReachableStar(maze, llama, wolf, stars, 4)).toBe(true);
          }
          const region = reachable(maze, llama, wolf);
          expect(stars.some((s) => region.some((c) => c.col === s.col && c.row === s.row))).toBe(true);
        }
        wolf = bfsNextStep(maze, wolf, llama);
        if (wolf.col === llama.col && wolf.row === llama.row) break;
        ensureReachableStar(maze, llama, wolf, stars, 4);
      }
    }
  });
});
