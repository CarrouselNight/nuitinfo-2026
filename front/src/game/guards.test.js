import { describe, it, expect } from "vitest";
import { generateMaze } from "./maze";
import {
  MSG,
  GUARD_COUNT,
  pickFarCell,
  withGuards,
  shoot,
  guardsTurn,
} from "./guards";

const LONG = ["#######", "#.....#", "#######"];
const PLAYER = { x: 1, y: 1, dx: 1, dy: 0 };
const far = () => [3, 1];

function make(rows, guards = [], player = PLAYER) {
  return {
    grid: rows.map((row) => [...row]),
    player,
    guards,
    score: 0,
    ip: 0,
    timeLost: 0,
    message: "",
  };
}

describe("pickFarCell", () => {
  it("choisit du sol éloigné du départ, jamais la sortie", () => {
    for (let i = 0; i < 30; i++) {
      const { grid } = generateMaze();
      const [x, y] = pickFarCell(grid);
      expect(grid[y][x]).toBe(".");
      expect(x + y).toBeGreaterThanOrEqual(10);
      expect(x === 19 && y === 13).toBe(false);
    }
  });
});

describe("withGuards", () => {
  it("place le bon nombre de gardiens sur les cases choisies", () => {
    const result = withGuards({ grid: [] }, () => [4, 4]);
    expect(result.guards).toHaveLength(GUARD_COUNT);
    result.guards.forEach((guard) => expect(guard).toEqual({ x: 4, y: 4 }));
  });
});

describe("shoot", () => {
  it("détruit une cloison cassable sans modifier l'original", () => {
    const game = make(["#####", "#.D.#", "#####"]);
    const result = shoot(game, far);
    expect(result.grid[1][2]).toBe(".");
    expect(game.grid[1][2]).toBe("D");
    expect(result.message).toBe(MSG.wallBroken);
  });

  it("fait perdre du temps sur un mur porteur", () => {
    const result = shoot(make(["#####", "#...#", "#####"]), far);
    expect(result.timeLost).toBe(3);
    expect(result.message).toBe(MSG.solidWall);
  });

  it("est absorbé par une porte", () => {
    const result = shoot(make(["#####", "#.P.#", "#####"]), far);
    expect(result.grid[1][2]).toBe("P");
    expect(result.message).toBe(MSG.door);
  });

  it("touche un gardien et le fait réapparaître ailleurs", () => {
    const result = shoot(make(LONG, [{ x: 3, y: 1 }]), () => [5, 1]);
    expect(result.score).toBe(30);
    expect(result.guards).toEqual([{ x: 5, y: 1 }]);
    expect(result.message).toBe(MSG.guardHit);
  });

  it("inverse le bonus quand les points sont inversés", () => {
    const game = { ...make(LONG, [{ x: 3, y: 1 }]), ip: 3 };
    expect(shoot(game, far).score).toBe(-30);
  });

  it("ne touche pas un gardien caché derrière une cloison", () => {
    const rows = ["#######", "#.D...#", "#######"];
    const result = shoot(make(rows, [{ x: 4, y: 1 }]), far);
    expect(result.score).toBe(0);
    expect(result.guards).toEqual([{ x: 4, y: 1 }]);
  });
});

describe("guardsTurn", () => {
  const env = (value) => ({ rand: () => value, far });

  it("ne fait rien une fois la sortie atteinte", () => {
    const game = make(LONG, [{ x: 3, y: 1 }], { x: 19, y: 13, dx: 1, dy: 0 });
    expect(guardsTurn(game, env(0))).toBe(game);
  });

  it("repère le joueur en ligne droite et tire", () => {
    const result = guardsTurn(make(LONG, [{ x: 5, y: 1 }]), env(0));
    expect(result.guards).toEqual([{ x: 4, y: 1 }]);
    expect(result.score).toBe(-40);
    expect(result.message).toBe(MSG.spotted);
  });

  it("peut rater son tir", () => {
    const result = guardsTurn(make(LONG, [{ x: 5, y: 1 }]), env(0.99));
    expect(result.guards).toEqual([{ x: 4, y: 1 }]);
    expect(result.score).toBe(0);
  });

  it("ne tire pas à travers un mur", () => {
    const rows = ["#######", "#..#..#", "#######"];
    const result = guardsTurn(make(rows, [{ x: 5, y: 1 }]), env(0));
    expect(result.score).toBe(0);
  });

  it("ne tire pas quand il n'est pas aligné", () => {
    const rows = ["#####", "#...#", "#...#", "#####"];
    const result = guardsTurn(make(rows, [{ x: 3, y: 2 }]), env(0));
    expect(result.guards).toEqual([{ x: 2, y: 2 }]);
    expect(result.score).toBe(0);
  });

  it("attrape le joueur puis réapparaît ailleurs", () => {
    const rows = ["#####", "#...#", "#####"];
    const result = guardsTurn(make(rows, [{ x: 2, y: 1 }]), env(0));
    expect(result.score).toBe(-40);
    expect(result.message).toBe(MSG.caught);
    expect(result.guards).toEqual([{ x: 3, y: 1 }]);
  });

  it("reste sur place quand il est enfermé", () => {
    const rows = ["###", "#.#", "###"];
    const player = { x: 5, y: 5, dx: 1, dy: 0 };
    const result = guardsTurn(make(rows, [{ x: 1, y: 1 }], player), env(0));
    expect(result.guards).toEqual([{ x: 1, y: 1 }]);
  });
});
