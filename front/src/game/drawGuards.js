import { T } from "./maze";

export function drawGuards(ctx, guards) {
  ctx.fillStyle = "#1d2b4a";
  guards.forEach(({ x, y }) => ctx.fillRect(x * T + 6, y * T + 6, T - 12, T - 12));
}
