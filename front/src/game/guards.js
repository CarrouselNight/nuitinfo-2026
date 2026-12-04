import { W, H } from "./maze";
import { randomInt } from "./random";
import { addScore } from "./effects";
import { isExit } from "./logic";

export const GUARD_COUNT = 2;
export const HIT_PENALTY = -40;
export const GUARD_BONUS = 30;
export const SOLID_WALL_TIME = 3;

export const MSG = {
  guardHit: "Gardien ébloui +30",
  wallBroken: "Cloison détruite !",
  solidWall: "Mur porteur ! −3 s",
  door: "La porte absorbe le flash",
  spotted: "Un gardien t’a repéré ! −40",
  caught: "Un gardien t’a attrapé ! −40",
};

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const CHASE_CHANCE = 0.55;
const SHOT_CHANCE = 0.5;
const MIN_DISTANCE = 10;

export function pickFarCell(grid) {
  const cells = [];
  grid.forEach((row, y) => {
    row.forEach((cell, x) => {
      const isExitCell = x === W - 2 && y === H - 2;
      if (cell === "." && x + y >= MIN_DISTANCE && !isExitCell) cells.push([x, y]);
    });
  });
  return cells[randomInt(cells.length)];
}

export function withGuards(game, pick) {
  const guards = Array.from({ length: GUARD_COUNT }, () => {
    const [x, y] = pick(game.grid);
    return { x, y };
  });
  return { ...game, guards };
}

function relocate(guards, index, [x, y]) {
  return guards.map((guard, i) => (i === index ? { x, y } : guard));
}

function hitGuard(game, index, far) {
  return {
    ...addScore(game, GUARD_BONUS),
    guards: relocate(game.guards, index, far(game.grid)),
    message: MSG.guardHit,
  };
}

function hitWall(game, x, y) {
  const cell = game.grid[y][x];
  if (cell === "D") {
    const grid = game.grid.map((row) => [...row]);
    grid[y][x] = ".";
    return { ...game, grid, message: MSG.wallBroken };
  }
  if (cell === "#") {
    return { ...game, timeLost: game.timeLost + SOLID_WALL_TIME, message: MSG.solidWall };
  }
  return { ...game, message: MSG.door };
}

export function shoot(game, far) {
  const { x: px, y: py, dx, dy } = game.player;
  let x = px + dx;
  let y = py + dy;
  while (game.grid[y][x] === ".") {
    const index = game.guards.findIndex((g) => g.x === x && g.y === y);
    if (index >= 0) return hitGuard(game, index, far);
    x += dx;
    y += dy;
  }
  return hitWall(game, x, y);
}

function distance([x, y], player) {
  return Math.abs(x - player.x) + Math.abs(y - player.y);
}

function closest(options, player) {
  return options.reduce((best, cell) => (distance(cell, player) < distance(best, player) ? cell : best));
}

function moveGuard(guard, game, rand) {
  const options = DIRS.map(([dx, dy]) => [guard.x + dx, guard.y + dy]).filter(
    ([x, y]) => game.grid[y][x] === "."
  );
  if (options.length === 0) return guard;
  const chase = rand() < CHASE_CHANCE;
  const [x, y] = chase ? closest(options, game.player) : options[Math.floor(rand() * options.length)];
  return { x, y };
}

function sees(guard, game) {
  const { player, grid } = game;
  if (guard.x !== player.x && guard.y !== player.y) return false;
  const dx = Math.sign(player.x - guard.x);
  const dy = Math.sign(player.y - guard.y);
  let x = guard.x + dx;
  let y = guard.y + dy;
  while (x !== player.x || y !== player.y) {
    if (grid[y][x] !== ".") return false;
    x += dx;
    y += dy;
  }
  return true;
}

function hurt(game, message) {
  return { ...addScore(game, HIT_PENALTY), message };
}

function meet(game, index, env) {
  const guard = game.guards[index];
  const { player } = game;
  if (guard.x === player.x && guard.y === player.y) {
    const caught = { ...game, guards: relocate(game.guards, index, env.far(game.grid)) };
    return hurt(caught, MSG.caught);
  }
  if (sees(guard, game) && env.rand() < SHOT_CHANCE) return hurt(game, MSG.spotted);
  return game;
}

export function guardsTurn(game, env) {
  if (isExit(game.player)) return game;
  const moved = { ...game, guards: game.guards.map((g) => moveGuard(g, game, env.rand)) };
  return moved.guards.reduce((acc, _guard, index) => meet(acc, index, env), moved);
}
