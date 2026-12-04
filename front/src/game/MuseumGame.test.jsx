// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import MuseumGame from "./MuseumGame";

vi.mock("./maze", async (importOriginal) => {
  const original = await importOriginal();
  const grid = Array.from({ length: original.H }, (_, y) =>
    Array.from({ length: original.W }, (__, x) => {
      const border = x === 0 || y === 0 || x === original.W - 1 || y === original.H - 1;
      return border ? "#" : ".";
    })
  );
  return { ...original, generateMaze: () => ({ grid, doors: {} }) };
});

const ctx = {
  fillRect: vi.fn(),
  strokeRect: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
};
const HELP = "Flèches ou ZQSD pour bouger, espace pour flasher.";

function press(key, times) {
  for (let i = 0; i < times; i++) fireEvent.keyDown(window, { key });
}

describe("MuseumGame", () => {
  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ctx);
    vi.clearAllMocks();
  });

  afterEach(cleanup);

  it("affiche la consigne, le score et dessine le labyrinthe", () => {
    render(<MuseumGame />);
    expect(screen.getByText(HELP)).toBeTruthy();
    expect(screen.getByText(/^Score : /)).toBeTruthy();
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it("annonce la victoire à la sortie puis bloque le clavier", () => {
    render(<MuseumGame />);
    press("ArrowRight", 18);
    press("ArrowDown", 12);
    expect(screen.getByText("Sortie atteinte !")).toBeTruthy();
    const callsAfterWin = ctx.fillRect.mock.calls.length;
    press("ArrowLeft", 1);
    expect(ctx.fillRect.mock.calls.length).toBe(callsAfterWin);
  });

  it("ignore les touches inconnues", () => {
    render(<MuseumGame />);
    const calls = ctx.fillRect.mock.calls.length;
    fireEvent.keyDown(window, { key: "Enter" });
    expect(ctx.fillRect.mock.calls.length).toBe(calls);
  });

  it("flashe avec la barre d'espace", () => {
    render(<MuseumGame />);
    press(" ", 1);
    expect(screen.getByRole("status").textContent).not.toBe(HELP);
  });

  it("empêche la barre d'espace d'activer un bouton", () => {
    render(<MuseumGame />);
    expect(fireEvent.keyUp(window, { key: " ", cancelable: true })).toBe(false);
    expect(fireEvent.keyUp(window, { key: "a", cancelable: true })).toBe(true);
  });

  it("repart de zéro avec le bouton", () => {
    render(<MuseumGame />);
    press(" ", 1);
    fireEvent.click(screen.getByText("Nouveau labyrinthe"));
    expect(screen.getByText(HELP)).toBeTruthy();
  });
});
