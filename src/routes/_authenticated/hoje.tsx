import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Target } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TaskCard } from "@/components/TaskCard";
import { TaskSheet } from "@/components/TaskSheet";
import { Progress } from "@/components/ui/progress";
import { useMemoData } from "@/hooks/use-memo-data";
import { itemsForDay, todayISO, type Task } from "@/lib/tasks";

export const Route = createFileRoute("/_authenticated/hoje")({
  head: () => ({
    meta: [
      { title: "Hoje · MemoMari" },
      { name: "description", content: "Suas tarefas de hoje." },
      { property: "og:title", content: "Hoje · MemoMari" },
      { property: "og:description", content: "Suas tarefas de hoje." },
    ],
  }),
  component: Hoje,
});

export function Fab({ onClick }: { onClick: () => void }) {
  return (
    <button
      aria-label="Nova tarefa"
      onClick={onClick}
      className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-float"
    >
      <Plus className="h-6 w-6" />
    </button>
  );
}

function Hoje() {
  const { data, isLoading } = useMemoData();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const today = todayISO();
  const items = data ? itemsForDay(data.tasks, data.occ, today) : [];
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  const name = data?.myProfile?.display_name;
  const dateLabel = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <AppShell title={name ? `Oi, ${name}` : "Hoje"} subtitle={dateLabel}>
      {isLoading ? (
        <p className="py-10 text-center text-muted-foreground">Carregando…</p>
      ) : (
        <>
          {items.length > 0 && (
            <div className="card-soft mb-4 p-5">
              <div className="flex items-baseline justify-between">
                <p className="font-semibold">
                  {done} de {items.length} feitas
                </p>
                <span className="text-sm text-muted-foreground">{pct}%</span>
              </div>
              <Progress value={pct} className="mt-3 h-2.5 bg-secondary" />
              {done < items.length && (
                <Link
                  to="/foco"
                  className="mt-4 flex items-center justify-center gap-2 rounded-full bg-secondary py-3 font-semibold text-secondary-foreground"
                >
                  <Target className="h-4 w-4" /> Modo foco
                </Link>
              )}
            </div>
          )}
          {items.length === 0 ? (
            <div className="card-soft p-8 text-center">
              <p className="text-lg font-semibold">Nada por hoje ✨</p>
              <p className="mt-1 text-sm text-muted-foreground">Toque no + para adicionar uma tarefa.</p>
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
        </>
      )}
      <Fab
        onClick={() => {
          setEditing(null);
          setOpen(true);
        }}
      />
      <TaskSheet open={open} onOpenChange={setOpen} task={editing} lists={data?.lists ?? []} defaultDate={today} />
    </AppShell>
  );
}
