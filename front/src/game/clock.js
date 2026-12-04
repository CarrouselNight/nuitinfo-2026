import { isExit } from "./logic";

export const GAME_SECONDS = 90;
export const TIME_BONUS = 2;

export function withClock(game) {
  return { ...game, elapsed: 0 };
}

export function tickClock(game) {
  return { ...game, elapsed: game.elapsed + 1 };
}

export function remaining(game) {
  return Math.max(0, GAME_SECONDS - game.elapsed - game.timeLost);
}

export function isOver(game) {
  return isExit(game.player) || remaining(game) <= 0;
}

export function finalScore(game) {
  return isExit(game.player) ? game.score + remaining(game) * TIME_BONUS : game.score;
}
