import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { MimoMascot } from "@/components/mimo";
import { TaskCard } from "@/components/TaskCard";
import { TaskSheet } from "@/components/TaskSheet";
import { useMemoData } from "@/hooks/use-memo-data";
import { addDays, itemsForDay, toISO, todayISO, WEEKDAYS, type Task } from "@/lib/tasks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/semana")({
  head: () => ({
    meta: [
      { title: "Semana · MemoMari" },
      { name: "description", content: "Os próximos 7 dias." },
      { property: "og:title", content: "Semana · MemoMari" },
      { property: "og:description", content: "Os próximos 7 dias." },
    ],
  }),
  component: Semana,
});

function Semana() {
  const { data } = useMemoData();
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));
  const [sel, setSel] = useState(todayISO());
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const items = data ? itemsForDay(data.tasks, data.occ, sel) : [];

  return (
    <AppShell title="Semana" subtitle="Próximos 7 dias" quickAddDate={sel}>
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {days.map((d) => {
          const iso = toISO(d);
          const count = data
            ? itemsForDay(data.tasks, data.occ, iso).filter((i) => !i.done).length
            : 0;
          const active = iso === sel;
          return (
            <button
              key={iso}
              onClick={() => setSel(iso)}
              className={cn(
                "flex min-w-14 flex-col items-center rounded-2xl px-3 py-2.5 transition-colors",
                active ? "bg-primary text-primary-foreground shadow-float" : "card-soft",
              )}
            >
              <span className="text-xs opacity-80">{WEEKDAYS[d.getDay()]}</span>
              <span className="text-lg font-semibold">{d.getDate()}</span>
              <span
                className={cn(
                  "mt-0.5 h-1.5 w-1.5 rounded-full",
                  count ? (active ? "bg-primary-foreground" : "bg-primary") : "bg-transparent",
                )}
              />
            </button>
          );
        })}
      </div>
      {items.length === 0 ? (
        <div className="card-soft p-8 text-center text-muted-foreground">
          <MimoMascot expression="calendar" size="medium" alt="Mimo com o calendário" />
          <p className="mt-3">Dia livre.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((it) => (
            <TaskCard
              key={it.task.id}
              item={it}
              list={data?.lists.find((l) => l.id === it.task.list_id)}
              onEdit={() => {
                setEditing(it.task);
                setOpen(true);
              }}
            />
          ))}
        </div>
      )}
      <TaskSheet
        open={open}
        onOpenChange={setOpen}
        task={editing}
        lists={data?.lists ?? []}
        defaultDate={sel}
      />
    </AppShell>
  );
}
