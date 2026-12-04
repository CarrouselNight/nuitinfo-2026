import { W, H } from "./maze";

export const START = { x: 1, y: 1, dx: 1, dy: 0 };

const KEY_MAP = {
  ArrowUp: [0, -1],
  z: [0, -1],
  Z: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
  S: [0, 1],
  ArrowLeft: [-1, 0],
  q: [-1, 0],
  Q: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
  D: [1, 0],
};

export function keyToDirection(key) {
  return KEY_MAP[key] ?? null;
}

export function isExit(player) {
  return player.x === W - 2 && player.y === H - 2;
}

export function movePlayer(grid, player, [dx, dy]) {
  const nx = player.x + dx;
  const ny = player.y + dy;
  const cell = grid[ny]?.[nx];
  if (cell === "." || cell === "P") {
    return { x: nx, y: ny, dx, dy };
  }
  return { x: player.x, y: player.y, dx, dy };
}