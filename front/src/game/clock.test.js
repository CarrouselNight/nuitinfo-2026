import { describe, it, expect } from "vitest";
import { GAME_SECONDS, withClock, tickClock, remaining, isOver, finalScore } from "./clock";

const AT_START = { x: 1, y: 1, dx: 1, dy: 0 };
const AT_EXIT = { x: 19, y: 13, dx: 1, dy: 0 };

function make(extra = {}) {
  return { player: AT_START, score: 50, timeLost: 0, elapsed: 0, ...extra };
}

describe("clock", () => {
  it("ajoute un compteur à zéro sans toucher au reste", () => {
    expect(withClock({ score: 7 })).toEqual({ score: 7, elapsed: 0 });
  });

  it("compte une seconde de plus à chaque tick", () => {
    expect(tickClock(make({ elapsed: 4 })).elapsed).toBe(5);
  });

  it("calcule le temps restant avec le temps perdu", () => {
    expect(remaining(make())).toBe(GAME_SECONDS);
    expect(remaining(make({ elapsed: 10, timeLost: 3 }))).toBe(77);
  });

  it("ne descend jamais sous zéro", () => {
    expect(remaining(make({ elapsed: 200 }))).toBe(0);
  });

  it("n'est pas terminé au départ", () => {
    expect(isOver(make())).toBe(false);
  });

  it("est terminé quand le temps est écoulé", () => {
    expect(isOver(make({ elapsed: GAME_SECONDS }))).toBe(true);
    expect(isOver(make({ elapsed: 80, timeLost: 10 }))).toBe(true);
  });

  it("est terminé à la sortie", () => {
    expect(isOver(make({ player: AT_EXIT }))).toBe(true);
  });

  it("garde le score tel quel sans victoire", () => {
    expect(finalScore(make({ elapsed: 30 }))).toBe(50);
  });

  it("ajoute 2 points par seconde restante à la sortie", () => {
    expect(finalScore(make({ player: AT_EXIT, elapsed: 40 }))).toBe(150);
  });

  it("n'ajoute aucun bonus si la sortie arrive à 0 seconde", () => {
    expect(finalScore(make({ player: AT_EXIT, elapsed: GAME_SECONDS }))).toBe(50);
  });
});
