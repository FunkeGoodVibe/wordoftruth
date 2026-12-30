import { describe, expect, it } from "vitest";
import { canExpressCardInterest } from "./cardJourney";

describe("card interest journey", () => {
  it("requires the completed feeling survey before offering email interest", () => {
    expect(canExpressCardInterest("John", false, "Anxious", true)).toBe(false);
    expect(canExpressCardInterest("John", true, "  ", true)).toBe(false);
  });
  it("requires a personalised revealed card", () => {
    expect(canExpressCardInterest("John", true, "Anxious", false)).toBe(false);
    expect(canExpressCardInterest("", true, "Anxious", true)).toBe(false);
    expect(canExpressCardInterest("John", true, "Anxious", true)).toBe(true);
  });
});