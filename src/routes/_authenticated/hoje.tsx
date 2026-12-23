import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AlertCircle, Plus, Target } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MimoMascot } from "@/components/mimo";
import { TaskCard } from "@/components/TaskCard";
import { TaskSheet } from "@/components/TaskSheet";
import { Button } from "@/components/ui/button";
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

function Hoje() {
  const { data, error, isLoading, isError, refetch } = useMemoData();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const today = todayISO();
  const items = data ? itemsForDay(data.tasks, data.occ, today) : [];
  const done = items.filter((i) => i.done).length;
  const overdue = items.filter((i) => i.overdue && !i.done);
  const pending = items.filter((i) => !i.overdue && !i.done);
  const completed = items.filter((i) => i.done);
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  const name = data?.myProfile?.display_name;
  const dateLabel = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <AppShell title={name ? `Oi, ${name}` : "Hoje"} subtitle={dateLabel} quickAddDate={today}>
      {isLoading ? (
        <p className="py-10 text-center text-muted-foreground" role="status" aria-live="polite">
          Carregando seu dia…
        </p>
      ) : isError ? (
        <div className="card-soft p-6 text-center" role="alert">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold">Não foi possível carregar seu dia</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Confira sua conexão e tente novamente."}
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-5 min-h-11 rounded-full"
            onClick={() => refetch()}
          >
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          {items.length > 0 && (
            <section className="card-soft mb-6 p-5" aria-labelledby="today-progress-title">
              <div className="flex items-baseline justify-between">
                <h2 id="today-progress-title" className="font-semibold">
                  {done} de {items.length} feitas
                </h2>
                <span className="text-sm text-muted-foreground">{pct}%</span>
              </div>
              <Progress
                value={pct}
                aria-label={`${pct}% das tarefas concluídas`}
                className="mt-3 h-2.5 bg-secondary"
              />
              {done < items.length && (
                <Link
                  to="/foco"
                  className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-4 font-semibold text-secondary-foreground"
                >
                  <Target className="h-4 w-4" aria-hidden="true" /> Modo foco
                </Link>
              )}
            </section>
          )}
          {items.length === 0 ? (
            <section className="card-soft p-8 text-center">
              <MimoMascot expression="happy" size="medium" animated alt="Mimo feliz" />
              <h2 className="mt-3 text-lg font-bold">Seu dia está livre</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Você pode descansar ou planejar algo com calma.
              </p>
              <Button
                type="button"
                className="mt-5 min-h-12 rounded-full px-5"
                disabled={!data?.lists.length}
                onClick={() => {
                  setEditing(null);
                  setOpen(true);
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Adicionar tarefa
              </Button>
              {!data?.lists.length && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Crie uma lista antes de adicionar tarefas.
                </p>
              )}
            </section>
          ) : (
            <div className="space-y-6">
              <TaskGroup title="Atrasadas" group={overdue} tone="urgent" />
              <TaskGroup title="Para hoje" group={pending} />
              <TaskGroup title="Concluídas" group={completed} />
            </div>
          )}
        </>
      )}
      <TaskSheet
        open={open}
        onOpenChange={setOpen}
        task={editing}
        lists={data?.lists ?? []}
        defaultDate={today}
      />
    </AppShell>
  );

  function TaskGroup({
    title,
    group,
    tone,
  }: {
    title: string;
    group: typeof items;
    tone?: "urgent";
  }) {
    if (group.length === 0) return null;
    const headingId = `group-${title.toLowerCase().replace(" ", "-")}`;
    return (
      <section aria-labelledby={headingId}>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2
            id={headingId}
            className={tone === "urgent" ? "font-bold text-destructive" : "font-bold"}
          >
            {title}
          </h2>
          <span className="text-sm text-muted-foreground">{group.length}</span>
        </div>
        <div className="space-y-2.5">
          {group.map((it) => (
            <TaskCard
              key={it.task.id}
              item={it}
              list={data?.lists.find((list) => list.id === it.task.list_id)}
              onEdit={() => {
                setEditing(it.task);
                setOpen(true);
              }}
            />
          ))}
        </div>
      </section>
    );
  }
}
