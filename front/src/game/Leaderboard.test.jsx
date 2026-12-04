// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import Leaderboard from "./Leaderboard";

describe("Leaderboard", () => {
  afterEach(cleanup);

  it("explique qu'il n'y a pas encore de score", () => {
    render(<Leaderboard scores={[]} />);
    expect(screen.getByText("Aucun score pour l’instant.")).toBeTruthy();
  });

  it("affiche les scores avec leur format", () => {
    render(<Leaderboard scores={[{ pseudo: "Ana", score: 42, at: 1 }]} />);
    expect(screen.getByText("Ana : 42 pts")).toBeTruthy();
  });

  it("n'affiche que les cinq premiers", () => {
    const scores = Array.from({ length: 7 }, (_, i) => ({ pseudo: `J${i}`, score: 100 - i, at: i }));
    render(<Leaderboard scores={scores} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });
});
