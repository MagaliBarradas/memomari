export const WATER_REMINDER_STORAGE_KEY = "memomari-water-reminders";
export const WATER_REMINDER_LAST_KEY = "memomari-water-reminder-last";

const FIRST_HOUR = 8;
const LAST_HOUR = 22;
const INTERVAL_HOURS = 2;
const GRACE_MINUTES = 10;

export function waterReminderSlot(now: Date): string | null {
  const hour = now.getHours();
  if (
    hour < FIRST_HOUR ||
    hour > LAST_HOUR ||
    (hour - FIRST_HOUR) % INTERVAL_HOURS !== 0 ||
    now.getMinutes() >= GRACE_MINUTES
  ) {
    return null;
  }

  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
  return `${date}-${String(hour).padStart(2, "0")}`;
}
