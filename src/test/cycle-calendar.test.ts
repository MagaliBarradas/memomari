import { describe, expect, it } from "vitest";
import {
  cycleISOToDate,
  dateToCycleISO,
  readCycleDays,
  writeCycleDays,
} from "@/lib/cycle-calendar";

describe("cycle calendar storage", () => {
  it("round-trips local calendar dates without timezone shifts", () => {
    const original = [new Date(2026, 11, 23, 8), new Date(2026, 11, 24, 21)];
    const restored = readCycleDays(writeCycleDays(original));

    expect(restored.map(dateToCycleISO)).toEqual(["2026-12-23", "2026-12-24"]);
  });

  it("rejects malformed or impossible dates", () => {
    expect(cycleISOToDate("2026-02-31")).toBeNull();
    expect(readCycleDays('["inválido","2026-12-23"]')).toHaveLength(1);
    expect(readCycleDays("not-json")).toEqual([]);
  });
});
