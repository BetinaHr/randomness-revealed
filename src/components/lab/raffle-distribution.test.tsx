import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { RaffleDistribution } from "./raffle-distribution";
import { randomIndex } from "@/lib/randomness";

vi.mock("@/lib/randomness", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/randomness")>()),
  randomIndex: vi.fn(() => 1),
}));

it("updates the observed counts and chi-square calculation, then resets on mode change", () => {
  render(<RaffleDistribution names={["Maya", "Theo"]} />);

  fireEvent.change(screen.getByLabelText("Favored entry"), { target: { value: "1" } });
  fireEvent.click(screen.getByRole("button", { name: "Draw 1 round" }));
  expect(randomIndex).toHaveBeenLastCalledWith([1, 4]);
  expect(screen.getByText(/Rounds: 1 · Last winner: Theo/)).toBeInTheDocument();
  expect(screen.getByText(/Run at least 10 rounds/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Draw 100 rounds" }));
  expect(screen.getByText(/^101$/)).toBeInTheDocument();
  expect(screen.getByText("χ² = 101.000 · df = 1 · p < 0.0001")).toBeInTheDocument();
  expect(screen.getByText("Reject equal odds at α = 0.05.")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Draw mode"), { target: { value: "fair" } });
  expect(screen.getByText("Rounds: 0")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Draw 1 round" }));
  expect(randomIndex).toHaveBeenLastCalledWith([1, 1]);
});
