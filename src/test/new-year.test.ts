import { describe, it, expect } from "vitest";
import { isHolidaySeason, resolveNewYearEnabled } from "@/hooks/use-new-year";

describe("isHolidaySeason", () => {
  it("returns true in December and through January 20", () => {
    expect(isHolidaySeason(new Date(2026, 11, 1))).toBe(true);
    expect(isHolidaySeason(new Date(2026, 11, 19))).toBe(true);
    expect(isHolidaySeason(new Date(2027, 0, 1))).toBe(true);
    expect(isHolidaySeason(new Date(2027, 0, 20))).toBe(true);
  });

  it("returns false after January 20 and in summer", () => {
    expect(isHolidaySeason(new Date(2027, 0, 21))).toBe(false);
    expect(isHolidaySeason(new Date(2026, 5, 15))).toBe(false);
  });
});

describe("resolveNewYearEnabled", () => {
  const winterDate = new Date(2026, 11, 19);
  const summerDate = new Date(2026, 5, 15);

  it("always disables when global setting is off", () => {
    expect(resolveNewYearEnabled("off", null, winterDate)).toBe(false);
    expect(resolveNewYearEnabled("off", "on", winterDate)).toBe(false);
  });

  it("respects user preference when setting is auto or new_year", () => {
    expect(resolveNewYearEnabled("auto", "off", winterDate)).toBe(false);
    expect(resolveNewYearEnabled("auto", "on", summerDate)).toBe(true);
    expect(resolveNewYearEnabled("new_year", "off", summerDate)).toBe(false);
    expect(resolveNewYearEnabled("new_year", null, summerDate)).toBe(true);
  });

  it("falls back to date check in auto mode without user preference", () => {
    expect(resolveNewYearEnabled("auto", null, winterDate)).toBe(true);
    expect(resolveNewYearEnabled("auto", null, summerDate)).toBe(false);
  });
});
