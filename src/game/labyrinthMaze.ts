// Maze logic of Llama Labyrint: generating the maze, finding ways through it, opening new
// paths and making sure the llama can always reach a star. No drawing, no React.

export const COLS = 8;
export const ROWS = 8;
// A freshly-spawned star sits at least this many *path* steps from the llama's
// current spot, so it's never handed to you for free.
const STAR_MIN_DIST = 2;
const WOLF_START_MAX_DIST = 20;

export type Dir = "N" | "S" | "E" | "W";
export const DIR_DELTA: Record<Dir, [number, number]> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
export const OPPOSITE: Record<Dir, Dir> = { N: "S", S: "N", E: "W", W: "E" };

export interface Position {
  col: number;
  row: number;
}

export interface Cell {
  walls: Record<Dir, boolean>;
}

export interface StarTile {
  col: number;
  row: number;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Randomized depth-first backtracker — produces a "perfect" maze (exactly one path between any two cells). */
export function generateMaze(cols: number, rows: number): Cell[][] {
  const grid: Cell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ walls: { N: true, S: true, E: true, W: true } }))
  );
  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;
  while (stack.length > 0) {
    const [c, r] = stack[stack.length - 1];
    const options: { dir: Dir; nc: number; nr: number }[] = [];
    if (r > 0 && !visited[r - 1][c]) options.push({ dir: "N", nc: c, nr: r - 1 });
    if (r < rows - 1 && !visited[r + 1][c]) options.push({ dir: "S", nc: c, nr: r + 1 });
    if (c < cols - 1 && !visited[r][c + 1]) options.push({ dir: "E", nc: c + 1, nr: r });
    if (c > 0 && !visited[r][c - 1]) options.push({ dir: "W", nc: c - 1, nr: r });
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const pick = options[Math.floor(Math.random() * options.length)];
    grid[r][c].walls[pick.dir] = false;
    grid[pick.nr][pick.nc].walls[OPPOSITE[pick.dir]] = false;
    visited[pick.nr][pick.nc] = true;
    stack.push([pick.nc, pick.nr]);
  }
  return grid;
}

/** BFS path-distance from `start` to every cell, respecting maze walls (and never entering `blocked`). */
export function bfsDistances(maze: Cell[][], start: Position, blocked?: Position): number[][] {
  const dist = Array.from({ length: ROWS }, () => Array(COLS).fill(-1));
  const queue: [number, number][] = [[start.col, start.row]];
  dist[start.row][start.col] = 0;
  let qi = 0;
  while (qi < queue.length) {
    const [c, r] = queue[qi++];
    const cell = maze[r][c];
    const neighbors: [Dir, number, number][] = [
      ["N", c, r - 1],
      ["S", c, r + 1],
      ["E", c + 1, r],
      ["W", c - 1, r],
    ];
    for (const [dir, nc, nr] of neighbors) {
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      if (cell.walls[dir]) continue;
      if (dist[nr][nc] !== -1) continue;
      if (blocked && blocked.col === nc && blocked.row === nr) continue;
      dist[nr][nc] = dist[r][c] + 1;
      queue.push([nc, nr]);
    }
  }
  return dist;
}

/** A cell at least `minDist` (and at most WOLF_START_MAX_DIST, when that leaves any candidates)
 *  path-steps from `from` — falls back to the single farthest cell available otherwise. */
export function pickWolfStartCell(maze: Cell[][], from: Position, minDist: number): Position {
  const dist = bfsDistances(maze, from);
  const inRange: Position[] = [];
  const atLeastMin: Position[] = [];
  let farthest = from;
  let farthestDist = -1;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const d = dist[r][c];
      if (d < 0) continue;
      if (d >= minDist && d <= WOLF_START_MAX_DIST) inRange.push({ col: c, row: r });
      if (d >= minDist) atLeastMin.push({ col: c, row: r });
      if (d > farthestDist) {
        farthestDist = d;
        farthest = { col: c, row: r };
      }
    }
  }
  if (inRange.length > 0) return shuffle(inRange)[0];
  if (atLeastMin.length > 0) return shuffle(atLeastMin)[0];
  return farthest;
}

/** The first step of the shortest path from `from` toward `to` — one BFS per wolf move, cheap on an 8×8 maze. */
export function bfsNextStep(maze: Cell[][], from: Position, to: Position): Position {
  if (from.col === to.col && from.row === to.row) return from;
  const key = (c: number, r: number) => `${c},${r}`;
  const prev = new Map<string, Position>();
  const visited = new Set([key(from.col, from.row)]);
  const queue: Position[] = [from];
  let qi = 0;
  while (qi < queue.length) {
    const cur = queue[qi++];
    if (cur.col === to.col && cur.row === to.row) break;
    const cell = maze[cur.row][cur.col];
    const neighbors: [Dir, number, number][] = [
      ["N", cur.col, cur.row - 1],
      ["S", cur.col, cur.row + 1],
      ["E", cur.col + 1, cur.row],
      ["W", cur.col - 1, cur.row],
    ];
    for (const [dir, nc, nr] of neighbors) {
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      if (cell.walls[dir]) continue;
      const k = key(nc, nr);
      if (visited.has(k)) continue;
      visited.add(k);
      prev.set(k, cur);
      queue.push({ col: nc, row: nr });
    }
  }
  const toKey = key(to.col, to.row);
  if (!visited.has(toKey)) return from; // unreachable — shouldn't happen in a perfect maze
  let cur = to;
  let curKey = toKey;
  let parent = prev.get(curKey);
  while (parent && !(parent.col === from.col && parent.row === from.row)) {
    cur = parent;
    curKey = key(cur.col, cur.row);
    parent = prev.get(curKey);
  }
  return cur;
}

// How far around the llama a correctly-answered question can knock down a wall — close enough
// that the new shortcut is actually reachable and useful right away.
const OPEN_WALL_RADIUS = 3;

/** Knocks down one existing wall near `near` (grid distance, not path distance), turning the maze's
 *  single deterministic corridor into one with a genuine alternate route — a real way to lose the wolf. */
export function collectOpenableWalls(
  maze: Cell[][],
  near: Position,
  maxRadius: number
): { col: number; row: number; dir: Dir }[] {
  const candidates: { col: number; row: number; dir: Dir }[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (maxRadius < Infinity && Math.abs(c - near.col) + Math.abs(r - near.row) > maxRadius) continue;
      const cell = maze[r][c];
      for (const dir of ["N", "S", "E", "W"] as Dir[]) {
        if (!cell.walls[dir]) continue;
        const [dc, dr] = DIR_DELTA[dir];
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
        candidates.push({ col: c, row: r, dir });
      }
    }
  }
  return candidates;
}

/** Picks a cell for a new star: far enough from the llama, not already holding another star. */
export function pickStarCell(maze: Cell[][], from: Position, avoid: StarTile[]): Position {
  const dist = bfsDistances(maze, from);
  const isAvoided = (c: number, r: number) => avoid.some((a) => a.col === c && a.row === r);
  const inRange: Position[] = [];
  const fallback: Position[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (c === from.col && r === from.row) continue;
      if (isAvoided(c, r)) continue;
      const d = dist[r][c];
      if (d < 0) continue;
      if (d >= STAR_MIN_DIST) inRange.push({ col: c, row: r });
      else fallback.push({ col: c, row: r });
    }
  }
  const pool = inRange.length > 0 ? inRange : fallback;
  return shuffle(pool)[0] ?? { col: from.col, row: from.row };
}

/** Knocks down one wall and reports exactly where, so the caller can point the player at it.
 *  The wall leads to a part of the maze the wolf currently cuts off — the largest one available, so
 *  the way out does not end in another small pocket — and is the nearest such wall. With nothing
 *  cut off, any wall nearby will do. */
export function openNewPath(maze: Cell[][], near: Position, wolf: Position): (Position & { dir: Dir }) | null {
  const dist = bfsDistances(maze, near, wolf);
  const all = collectOpenableWalls(maze, near, Infinity);
  if (all.length === 0) return null; // only possible if the entire maze is already fully open
  const exits = all.filter(({ col, row, dir }) => {
    const [dc, dr] = DIR_DELTA[dir];
    const isWolf = col + dc === wolf.col && row + dr === wolf.row;
    return dist[row][col] >= 0 && dist[row + dr][col + dc] < 0 && !isWolf;
  });
  let candidates = collectOpenableWalls(maze, near, OPEN_WALL_RADIUS);
  if (candidates.length === 0) candidates = all;
  if (exits.length > 0) {
    const roomBehind = ({ col, row, dir }: Position & { dir: Dir }) => {
      const [dc, dr] = DIR_DELTA[dir];
      return bfsDistances(maze, { col: col + dc, row: row + dr }, wolf).flat().filter((d) => d >= 0).length;
    };
    const rooms = exits.map(roomBehind);
    const largest = Math.max(...rooms);
    const toLargest = exits.filter((_, i) => rooms[i] === largest);
    // Exits the llama gets to before the wolf come first, then the nearest ones.
    const wolfDist = bfsDistances(maze, wolf);
    const rank = (e: Position) => dist[e.row][e.col] + (dist[e.row][e.col] < wolfDist[e.row][e.col] ? 0 : COLS * ROWS);
    const best = Math.min(...toLargest.map(rank));
    candidates = toLargest.filter((e) => rank(e) === best);
  }
  const pick = shuffle(candidates)[0];
  const [dc, dr] = DIR_DELTA[pick.dir];
  maze[pick.row][pick.col].walls[pick.dir] = false;
  maze[pick.row + dr][pick.col + dc].walls[OPPOSITE[pick.dir]] = false;
  return pick;
}

/** Makes sure the llama can get to at least one star without passing the wolf, adding one if
 *  needed. Returns false only when the llama has no free cell left to go to at all. */
export function ensureReachableStar(
  maze: Cell[][],
  llama: Position,
  wolf: Position,
  stars: StarTile[],
  maxStars: number,
  occupied: Position | null = null
): boolean {
  const dist = bfsDistances(maze, llama, wolf);
  const wolfDist = bfsDistances(maze, wolf);
  // The llama is much faster than the wolf, so up to twice the wolf's distance is still safe.
  const lead = ({ col, row }: Position) => wolfDist[row][col] * 2 - dist[row][col];
  if (stars.some((s) => dist[s.row][s.col] > 0 && lead(s) > 0)) return true;

  const taken = [...stars, ...(occupied ? [occupied] : [])];
  const free: Position[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (dist[row][col] > 0 && !taken.some((t) => t.col === col && t.row === row)) free.push({ col, row });
    }
  }
  if (free.length === 0) return stars.some((s) => dist[s.row][s.col] > 0);

  const comfortable = free.filter((c) => dist[c.row][c.col] >= STAR_MIN_DIST && dist[c.row][c.col] < wolfDist[c.row][c.col]);
  const bestLead = Math.max(...free.map(lead));
  const cell = shuffle(comfortable.length > 0 ? comfortable : free.filter((c) => lead(c) === bestLead))[0];
  if (stars.length >= maxStars) {
    // Every current star is out of reach — the first cut-off one makes room.
    const cutOff = stars.findIndex((s) => dist[s.row][s.col] < 0);
    stars.splice(Math.max(0, cutOff), 1);
  }
  stars.push(cell);
  return true;
}
