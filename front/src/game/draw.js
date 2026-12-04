import { W, H, T } from "./maze";

const DOOR_COLORS = ["#cd7f32", "#a9afb8", "#e9b949"];

export function drawMaze(ctx, game, player) {
  game.grid.forEach((row, y) => {
    row.forEach((cell, x) => {
      const px = x * T;
      const py = y * T;
      if (cell === "#") {
        ctx.fillStyle = "#111318";
        ctx.fillRect(px, py, T, T);
      } else if (cell === "D") {
        ctx.fillStyle = "#8e949c";
        ctx.fillRect(px, py, T, T);
        ctx.strokeStyle = "#111318";
        ctx.strokeRect(px + 2, py + 2, T - 4, T - 4);
      } else if (cell === "P") {
        const colorIndex = game.doors?.[`${x},${y}`]?.c ?? 0;
        ctx.fillStyle = DOOR_COLORS[colorIndex] ?? DOOR_COLORS[0];
        ctx.fillRect(px, py, T, T);
        ctx.strokeStyle = "#111318";
        ctx.strokeRect(px + 2, py + 2, T - 4, T - 4);
      } else {
        ctx.fillStyle = "#f4f5f7";
        ctx.fillRect(px, py, T, T);
      }
    });
  });

  const exitX = (W - 2) * T;
  const exitY = (H - 2) * T;
  ctx.fillStyle = "#2e7d32";
  ctx.fillRect(exitX + 3, exitY + 3, T - 6, T - 6);
  ctx.strokeStyle = "#111318";
  ctx.strokeRect(exitX + 3, exitY + 3, T - 6, T - 6);

  ctx.fillStyle = "#c62828";
  ctx.beginPath();
  ctx.arc(player.x * T + T / 2, player.y * T + T / 2, T / 3, 0, Math.PI * 2);
  ctx.fill();
}