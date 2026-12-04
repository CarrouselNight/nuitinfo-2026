// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import MuseumRound from "./MuseumRound";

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
const KEY = "museum-leaderboard";

function makeStorage(initial) {
  const data = { ...(initial ? { [KEY]: initial } : {}) };
  return {
    getItem: vi.fn((key) => data[key] ?? null),
    setItem: vi.fn((key, value) => {
      data[key] = value;
    }),
  };
}

function press(key, times) {
  for (let i = 0; i < times; i++) fireEvent.keyDown(window, { key });
}

function runClock(seconds) {
  act(() => {
    vi.advanceTimersByTime(seconds * 1000);
  });
}

function mount(storage = makeStorage()) {
  render(<MuseumRound pseudo="Zoe" storage={storage} />);
  return storage;
}

describe("MuseumRound", () => {
  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ctx);
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("affiche la consigne, le pseudo, le score et le temps", () => {
    mount();
    expect(screen.getByText(HELP)).toBeTruthy();
    expect(screen.getByText("Visiteur : Zoe")).toBeTruthy();
    expect(screen.getByText(/^Score : /)).toBeTruthy();
    expect(screen.getByText("Temps : 01:30")).toBeTruthy();
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it("décompte le temps chaque seconde", () => {
    mount();
    runClock(5);
    expect(screen.getByText("Temps : 01:25")).toBeTruthy();
  });

  it("annonce la victoire à la sortie, avec rang et classement", () => {
    const storage = mount();
    press("ArrowRight", 18);
    press("ArrowDown", 12);
    expect(screen.getByText("Sortie atteinte !")).toBeTruthy();
    expect(screen.getByText(/^Rang : /)).toBeTruthy();
    expect(screen.getByText(/^Zoe : /)).toBeTruthy();
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    const callsAfterWin = ctx.fillRect.mock.calls.length;
    press("ArrowLeft", 1);
    expect(ctx.fillRect.mock.calls.length).toBe(callsAfterWin);
  });

  it("ferme le musée quand le temps est écoulé et enregistre le score", () => {
    const storage = mount();
    runClock(90);
    expect(screen.getByText("Fermeture du musée !")).toBeTruthy();
    expect(screen.getByText("Temps : 00:00")).toBeTruthy();
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(storage.setItem.mock.calls[0][1]).toContain("Zoe");
    expect(screen.getByText(/^Zoe : /)).toBeTruthy();
  });

  it("affiche aussi les scores déjà enregistrés", () => {
    const stored = JSON.stringify([{ pseudo: "Ana", score: 999, at: 1 }]);
    mount(makeStorage(stored));
    runClock(90);
    expect(screen.getByText("Ana : 999 pts")).toBeTruthy();
  });

  it("utilise le stockage du navigateur par défaut", () => {
    localStorage.clear();
    render(<MuseumRound pseudo="Zoe" />);
    runClock(90);
    expect(localStorage.getItem(KEY)).toContain("Zoe");
    localStorage.clear();
  });

  it("ignore les touches inconnues", () => {
    mount();
    const calls = ctx.fillRect.mock.calls.length;
    fireEvent.keyDown(window, { key: "Enter" });
    expect(ctx.fillRect.mock.calls.length).toBe(calls);
  });

  it("flashe avec la barre d'espace", () => {
    mount();
    press(" ", 1);
    expect(screen.getByRole("status").textContent).not.toBe(HELP);
  });

  it("empêche la barre d'espace d'activer un bouton", () => {
    mount();
    expect(fireEvent.keyUp(window, { key: " ", cancelable: true })).toBe(false);
    expect(fireEvent.keyUp(window, { key: "a", cancelable: true })).toBe(true);
  });

  it("repart de zéro avec le bouton, même après la fin", () => {
    mount();
    runClock(90);
    fireEvent.click(screen.getByText("Nouveau labyrinthe"));
    expect(screen.getByText(HELP)).toBeTruthy();
    expect(screen.getByText("Temps : 01:30")).toBeTruthy();
  });
});
