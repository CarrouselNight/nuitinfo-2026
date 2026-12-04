import { randomInt } from "./random";

export const W = 21;
export const H = 15;
export const T = 28;

const CARVE_DIRS = [
  [2, 0],
  [-2, 0],
  [0, 2],
  [0, -2],
];

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickFreeCell(grid) {
  const preferred = [];
  const fallback = [];
  grid.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell !== ".") return;
      fallback.push([x, y]);
      const isStart = x === 1 && y === 1;
      const isExitCell = x === W - 2 && y === H - 2;
      if (!isStart && !isExitCell) preferred.push([x, y]);
    });
  });
  const pool = preferred.length > 0 ? preferred : fallback;
  return pool[randomInt(pool.length)];
}

export function generateMaze() {
  const grid = Array.from({ length: H }, () => Array(W).fill("#"));
  const doors = {};

  function carve(x, y) {
    grid[y][x] = ".";
    for (const [dx, dy] of shuffle(CARVE_DIRS)) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx > 0 && ny > 0 && nx < W - 1 && ny < H - 1 && grid[ny][nx] === "#") {
        grid[y + dy / 2][x + dx / 2] = ".";
        carve(nx, ny);
      }
    }
  }

  carve(1, 1);

  for (let y = 2; y < H - 2; y += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      if (grid[y][x] === "#" && randomInt(10) === 0) {
        grid[y][x] = "D";
      } else if (grid[y][x] === "." && !(x === 1 && y === 1) && !(x === W - 2 && y === H - 2)) {
        if (randomInt(16) === 0) {
          grid[y][x] = "P";
          doors[`${x},${y}`] = { c: randomInt(3) };
        }
      }
    }
  }

  return { grid, doors };
}