// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import MuseumGame from "./MuseumGame";

vi.mock("./MuseumRound", () => ({
  default: ({ pseudo }) => <p>{`manche de ${pseudo}`}</p>,
}));

describe("MuseumGame", () => {
  afterEach(cleanup);

  it("demande d'abord le pseudo", () => {
    render(<MuseumGame />);
    expect(screen.getByLabelText("Pseudo")).toBeTruthy();
    expect(screen.queryByText(/manche de/)).toBeNull();
  });

  it("lance la manche avec le pseudo choisi", () => {
    render(<MuseumGame />);
    fireEvent.change(screen.getByLabelText("Pseudo"), { target: { value: "Carrousel2" } });
    fireEvent.click(screen.getByText("Entrer dans le musée"));
    expect(screen.getByText("manche de Carrousel2")).toBeTruthy();
  });
});
