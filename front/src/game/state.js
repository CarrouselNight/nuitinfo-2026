import { movePlayer, START } from "./logic";
import { EFFECTS, addScore } from "./effects";
import { randomInt } from "./random";

export const RESHUFFLE_EVERY = 15;
const JACKPOT = [0, 1, 2];
const RESHUFFLE_MESSAGE = "Les salles ont été réaménagées…";
const JACKPOT_MESSAGE = "Médailles bronze-argent-or ! +300";

function assignEffects(doors) {
  return Object.fromEntries(
    Object.entries(doors).map(([key, door]) => [key, { ...door, f: randomInt(EFFECTS.length) }])
  );
}

export function createGame(maze) {
  return {
    grid: maze.grid.map((row) => [...row]),
    doors: assignEffects(maze.doors),
    player: START,
    score: 0,
    inv: 0,
    ip: 0,
    seq: [],
    steps: 0,
    message: "",
    guards: [],
    timeLost: 0,
  };
}

export function statusText(game) {
  return [game.inv > 0 && "commandes inversées", game.ip > 0 && "points inversés"]
    .filter(Boolean)
    .join(" · ");
}

function tick(game) {
  return {
    ...game,
    steps: game.steps + 1,
    inv: Math.max(0, game.inv - 1),
    ip: Math.max(0, game.ip - 1),
    message: "",
  };
}

function registerColor(game, color) {
  const seq = [...game.seq, color].slice(-JACKPOT.length);
  if (seq.join() !== JACKPOT.join()) return { ...game, seq };
  return { ...addScore(game, 300), seq: [], message: JACKPOT_MESSAGE };
}

function openDoor(game, pick) {
  const { x, y } = game.player;
  const door = game.doors[`${x},${y}`];
  const grid = game.grid.map((row) => [...row]);
  grid[y][x] = ".";
  const effect = EFFECTS[door.f];
  const opened = effect.apply({ ...game, grid, message: effect.label }, pick);
  return registerColor(opened, door.c);
}

function reshuffle(game) {
  if (game.steps % RESHUFFLE_EVERY !== 0) return game;
  return { ...game, doors: assignEffects(game.doors), message: game.message || RESHUFFLE_MESSAGE };
}

export function step(game, dir, pick) {
  const real = game.inv > 0 ? [-dir[0], -dir[1]] : dir;
  const moved = movePlayer(game.grid, game.player, real);
  if (moved.x === game.player.x && moved.y === game.player.y) return { ...game, player: moved };
  let next = { ...tick(game), player: moved };
  if (game.grid[moved.y][moved.x] === "P") next = openDoor(next, pick);
  return reshuffle(next);
}
