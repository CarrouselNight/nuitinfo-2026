// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import NameForm from "./NameForm";

function submit(value) {
  fireEvent.change(screen.getByLabelText("Pseudo"), { target: { value } });
  fireEvent.click(screen.getByText("Entrer dans le musée"));
}

describe("NameForm", () => {
  afterEach(cleanup);

  it("refuse un pseudo invalide", () => {
    const onSubmit = vi.fn();
    render(<NameForm onSubmit={onSubmit} />);
    submit("ab");
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("accepte un pseudo valide sans les espaces autour", () => {
    const onSubmit = vi.fn();
    render(<NameForm onSubmit={onSubmit} />);
    submit("  Carrousel2 ");
    expect(onSubmit).toHaveBeenCalledWith("Carrousel2");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
