import { describe, expect, it } from "vitest";
import { percentOfMinor, summarizeMinor } from "../src/services/money.js";

describe("deterministic ledger math", () => {
  it("sums integer minor units without floating-point drift", () => {
    expect(summarizeMinor([
      { type: "income", amountMinor: 10_000 },
      { type: "expense", amountMinor: 2_999 },
      { type: "expense", amountMinor: 1 }
    ])).toEqual({ incomeMinor: 10_000, expenseMinor: 3_000, netMinor: 7_000 });
  });

  it("calculates percentage with two-decimal precision", () => {
    expect(percentOfMinor(2_500, 10_000)).toBe(25);
    expect(percentOfMinor(1, 3)).toBe(33.33);
  });
});
