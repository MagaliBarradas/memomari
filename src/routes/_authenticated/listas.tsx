import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, CheckCircle2, ListChecks } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useMemoData } from "@/hooks/use-memo-data";

export const Route = createFileRoute("/_authenticated/listas")({
  head: () => ({
    meta: [
      { title: "Listas · MemoMari" },
      { name: "description", content: "Suas listas pessoais e compartilhadas." },
    ],
  }),
  component: Listas,
});

function Listas() {
  const { data, isLoading } = useMemoData();

  return (
    <AppShell title="Listas" subtitle="Tudo no lugar certo">
      {isLoading ? (
        <p className="py-10 text-center text-muted-foreground" aria-live="polite">
          Carregando…
        </p>
      ) : data?.lists.length ? (
        <div className="space-y-3">
          {data.lists.map((list) => {
            const tasks = data.tasks.filter((task) => task.list_id === list.id);
            const completed = tasks.filter((task) => task.completed_at).length;
            return (
              <article key={list.id} className="card-soft p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold">{list.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {list.is_shared ? "Compartilhada" : "Só sua"}
                    </p>
                  </div>
                  <ListChecks className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <div className="mt-4 flex gap-4 text-sm text-muted-foreground">
                  <span>
                    {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"}
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {completed} concluídas
                  </span>
                </div>
              </article>
            );
          })}
          <Link
            to="/semana"
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-5 font-semibold text-secondary-foreground"
          >
            <CalendarDays className="h-5 w-5" aria-hidden="true" /> Ver semana
          </Link>
        </div>
      ) : (
        <div className="card-soft p-8 text-center">
          <p className="font-semibold">Nenhuma lista encontrada</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Você pode criar uma lista nos ajustes.
          </p>
          <Link to="/config" className="mt-5 inline-flex min-h-11 items-center text-primary">
            Abrir ajustes
          </Link>
        </div>
      )}
    </AppShell>
  );
}
