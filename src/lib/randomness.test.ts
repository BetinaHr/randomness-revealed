import { describe, expect, it } from "vitest";

import {
  RIGGED_DIE_WEIGHTS,
  chiSquareGoodnessOfFit,
  drawWithoutReplacement,
  formatPValue,
  randomIndex,
} from "./randomness";

describe("randomness demonstrations", () => {
  it("keeps the rigged die's six face four times as likely as its one face", () => {
    expect(RIGGED_DIE_WEIGHTS[5]).toBe(4);
    expect(RIGGED_DIE_WEIGHTS[0]).toBe(1);
    expect(RIGGED_DIE_WEIGHTS.reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(10);
  });

  it("honors the requested outcome weights at the random boundaries", () => {
    expect(randomIndex([1, 0, 3], () => 0)).toBe(0);
    expect(randomIndex([1, 0, 3], () => 0.25)).toBe(2);
    expect(randomIndex([1, 0, 3], () => 0.999)).toBe(2);
  });

  it("gives a perfectly uniform sample a chi-square statistic of zero and p-value of one", () => {
    const result = chiSquareGoodnessOfFit([60, 60, 60, 60, 60, 60], [1, 1, 1, 1, 1, 1]);
    expect(result.statistic).toBe(0);
    expect(result.pValue).toBe(1);
    expect(result.degreesOfFreedom).toBe(5);
  });

  it("strongly rejects uniformity for a large sample from the rigged distribution", () => {
    const result = chiSquareGoodnessOfFit([100, 100, 100, 120, 180, 400], [1, 1, 1, 1, 1, 1]);
    expect(result.pValue).not.toBeNull();
    expect(result.pValue ?? 1).toBeLessThan(0.0001);
  });

  it("calculates the chi-square upper tail for two entries", () => {
    const result = chiSquareGoodnessOfFit([12, 4], [1, 1]);
    expect(result.expected).toEqual([8, 8]);
    expect(result.statistic).toBe(4);
    expect(result.pValue).toBeCloseTo(0.0455002639, 9);
  });

  it("does not manufacture a p-value before any outcomes are collected", () => {
    const result = chiSquareGoodnessOfFit([0, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1]);
    expect(result.pValue).toBeNull();
    expect(formatPValue(result.pValue)).toBe("—");
  });

  it("removes each raffle winner from the remaining pool", () => {
    const result = drawWithoutReplacement(["Maya", "Theo", "Priya"], () => 0);
    expect(result.name).toBe("Maya");
    expect(result.remaining).toEqual(["Theo", "Priya"]);
  });
});
