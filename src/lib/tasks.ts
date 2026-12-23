import type { Database } from "@/integrations/supabase/types";

export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type List = Database["public"]["Tables"]["lists"]["Row"];
export type Occurrence = Database["public"]["Tables"]["task_occurrences"]["Row"];

export const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function toISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export function fromISO(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}
export function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}
export const todayISO = () => toISO(new Date());

function startISO(t: Task) {
  return t.due_date ?? toISO(new Date(t.created_at));
}

/** Does this task happen on the given date (ignoring done/skip state)? */
export function occursOn(t: Task, date: string) {
  if (t.recurrence === "none") return t.due_date === date;
  if (date < startISO(t)) return false;
  if (t.recurrence === "daily") return true;
  return t.weekdays.includes(fromISO(date).getDay());
}

export function occStatus(t: Task, date: string, occ: Occurrence[]) {
  if (t.recurrence === "none") return t.completed_at ? "done" : null;
  return occ.find((o) => o.task_id === t.id && o.occurrence_date === date)?.status ?? null;
}

export type DayItem = { task: Task; date: string; done: boolean; overdue: boolean };

/** Items for a given day. For today, also includes undated and overdue one-off tasks. */
export function itemsForDay(tasks: Task[], occ: Occurrence[], date: string): DayItem[] {
  const isToday = date === todayISO();
  const out: DayItem[] = [];
  for (const t of tasks) {
    let include = occursOn(t, date);
    let overdue = false;
    if (!include && isToday && t.recurrence === "none" && !t.completed_at) {
      if (!t.due_date) include = true;
      else if (t.due_date < date) {
        include = true;
        overdue = true;
      }
    }
    if (!include) continue;
    const s = occStatus(t, date, occ);
    if (s === "skipped") continue;
    out.push({ task: t, date, done: s === "done", overdue });
  }
  return out.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const at = a.task.due_time ?? "99";
    const bt = b.task.due_time ?? "99";
    return at.localeCompare(bt);
  });
}

export const fmtTime = (t: string | null) => (t ? t.slice(0, 5) : null);

export function recurrenceLabel(t: Task) {
  if (t.recurrence === "daily") return "Todo dia";
  if (t.recurrence === "weekly")
    return t.weekdays.length === 7
      ? "Todo dia"
      : [...t.weekdays]
          .sort()
          .map((d) => WEEKDAYS[d])
          .join(", ");
  return null;
}
