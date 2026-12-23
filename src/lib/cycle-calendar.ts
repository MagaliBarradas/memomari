export function cycleStorageKey(userId: string): string {
  return `memomari-cycle-days:${userId}`;
}

export function dateToCycleISO(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function cycleISOToDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year!, month! - 1, day!, 12);
  if (date.getFullYear() !== year || date.getMonth() !== month! - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

export function readCycleDays(raw: string | null): Date[] {
  if (!raw) return [];
  try {
    const values: unknown = JSON.parse(raw);
    if (!Array.isArray(values)) return [];
    return values.flatMap((value) => {
      const date = typeof value === "string" ? cycleISOToDate(value) : null;
      return date ? [date] : [];
    });
  } catch {
    return [];
  }
}

export function writeCycleDays(days: Date[]): string {
  return JSON.stringify([...days].sort((a, b) => a.getTime() - b.getTime()).map(dateToCycleISO));
}
