import { step } from "./state";
import { guardsTurn, shoot } from "./guards";

export function move(game, dir, env) {
  const next = step(game, dir, env.pick);
  return next.steps === game.steps ? next : guardsTurn(next, env);
}

export function fire(game, env) {
  return guardsTurn(shoot(game, env.far), env);
}
