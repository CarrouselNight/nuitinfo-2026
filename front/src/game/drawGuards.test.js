import { describe, it, expect, vi } from "vitest";
import { T } from "./maze";
import { drawGuards } from "./drawGuards";

describe("drawGuards", () => {
  it("dessine un carré par gardien", () => {
    const ctx = { fillRect: vi.fn(), fillStyle: "" };
    drawGuards(ctx, [{ x: 2, y: 3 }, { x: 4, y: 1 }]);
    expect(ctx.fillRect).toHaveBeenCalledTimes(2);
    expect(ctx.fillRect).toHaveBeenCalledWith(2 * T + 6, 3 * T + 6, T - 12, T - 12);
  });

  it("ne dessine rien sans gardien", () => {
    const ctx = { fillRect: vi.fn(), fillStyle: "" };
    drawGuards(ctx, []);
    expect(ctx.fillRect).not.toHaveBeenCalled();
  });
});
