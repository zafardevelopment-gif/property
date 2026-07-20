import { describe, it, expect } from "vitest";
import { calculateEmi } from "./emi";

describe("calculateEmi", () => {
  it("computes standard reducing-balance EMI", () => {
    const result = calculateEmi(5000000, 8.5, 20);
    expect(result.emi).toBe(43391);
    expect(result.totalPayable).toBeGreaterThan(5000000);
    expect(result.totalInterest).toBe(result.totalPayable - 5000000);
  });

  it("returns zeros for invalid input", () => {
    expect(calculateEmi(0, 8.5, 20)).toEqual({ emi: 0, totalInterest: 0, totalPayable: 0 });
    expect(calculateEmi(5000000, 0, 20)).toEqual({ emi: 0, totalInterest: 0, totalPayable: 0 });
    expect(calculateEmi(5000000, 8.5, 0)).toEqual({ emi: 0, totalInterest: 0, totalPayable: 0 });
  });

  it("scales sensibly with tenure", () => {
    const short = calculateEmi(2000000, 9, 5);
    const long = calculateEmi(2000000, 9, 20);
    expect(long.emi).toBeLessThan(short.emi);
    expect(long.totalInterest).toBeGreaterThan(short.totalInterest);
  });
});
