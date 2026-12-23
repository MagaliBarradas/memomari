import { describe, expect, it } from "vitest";
import { addDays, itemsForDay, occursOn, toISO, todayISO, type Task } from "@/lib/tasks";

const base: Task = {
  id: "t1",
  list_id: "l1",
  created_by: "u1",
  title: "x",
  notes: null,
  due_date: "2026-12-14",
  due_time: null,
  recurrence: "none",
  weekdays: [],
  completed_at: null,
  created_at: "2026-12-01T10:00:00Z",
};

describe("datas das tarefas", () => {
  it("tarefa única só acontece no dia marcado", () => {
    expect(occursOn(base, "2026-12-14")).toBe(true);
    expect(occursOn(base, "2026-12-15")).toBe(false);
  });
  it("semanal acontece só nos dias escolhidos (seg=1)", () => {
    const t = { ...base, recurrence: "weekly", weekdays: [1] };
    expect(occursOn(t, "2026-12-14")).toBe(true); // segunda
    expect(occursOn(t, "2026-12-15")).toBe(false);
    expect(occursOn(t, "2026-12-07")).toBe(false); // antes do início
  });
  it("diária acontece todo dia a partir do início", () => {
    const t = { ...base, recurrence: "daily" };
    expect(occursOn(t, "2026-12-20")).toBe(true);
    expect(occursOn(t, "2026-12-13")).toBe(false);
  });
  it("tarefa atrasada aparece hoje marcada como atrasada", () => {
    const t = { ...base, due_date: toISO(addDays(new Date(), -2)) };
    const [item] = itemsForDay([t], [], todayISO());
    expect(item?.overdue).toBe(true);
  });
});
