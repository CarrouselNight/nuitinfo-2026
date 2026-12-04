import { describe, it, expect } from "vitest";
import { createGame } from "./state";
import { MSG } from "./guards";
import { move, fire } from "./play";

const ROOM = ["#######", "#.....#", "#.....#", "#######"];
const env = { pick: () => [1, 1], far: () => [5, 2], rand: () => 0.99 };

function makeGame(guard) {
  const grid = ROOM.map((row) => [...row]);
  return { ...createGame({ grid, doors: {} }), guards: [guard] };
}

describe("move", () => {
  it("ne fait pas jouer les gardiens quand un mur bloque", () => {
    const game = makeGame({ x: 5, y: 1 });
    const result = move(game, [0, -1], env);
    expect(result.guards).toEqual(game.guards);
    expect(result.steps).toBe(0);
  });

  it("fait jouer les gardiens après un vrai déplacement", () => {
    const result = move(makeGame({ x: 5, y: 1 }), [1, 0], env);
    expect(result.player.x).toBe(2);
    expect(result.steps).toBe(1);
    expect(result.guards).toEqual([{ x: 5, y: 2 }]);
    expect(result.score).toBe(0);
  });
});

describe("fire", () => {
  it("touche un gardien puis laisse les gardiens jouer", () => {
    const result = fire(makeGame({ x: 3, y: 1 }), env);
    expect(result.score).toBe(30);
    expect(result.message).toBe(MSG.guardHit);
    expect(result.guards).toEqual([{ x: 5, y: 1 }]);
  });
});
