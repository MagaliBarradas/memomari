import { describe, expect, it } from "vitest";
import { waterReminderSlot } from "@/lib/water-reminders";

describe("waterReminderSlot", () => {
  it("returns a slot every two hours from 08:00 through 22:09", () => {
    expect(waterReminderSlot(new Date(2026, 11, 23, 8, 0))).toBe("2026-12-23-08");
    expect(waterReminderSlot(new Date(2026, 11, 23, 14, 9))).toBe("2026-12-23-14");
    expect(waterReminderSlot(new Date(2026, 11, 23, 22, 5))).toBe("2026-12-23-22");
  });

  it("does not trigger between slots or outside waking hours", () => {
    expect(waterReminderSlot(new Date(2026, 11, 23, 7, 59))).toBeNull();
    expect(waterReminderSlot(new Date(2026, 11, 23, 9, 0))).toBeNull();
    expect(waterReminderSlot(new Date(2026, 11, 23, 14, 10))).toBeNull();
    expect(waterReminderSlot(new Date(2026, 11, 23, 23, 0))).toBeNull();
  });
});
