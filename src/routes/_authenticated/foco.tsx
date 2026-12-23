import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, MoonStar, SkipForward, X } from "lucide-react";
import { useMemoData, useTaskActions } from "@/hooks/use-memo-data";
import { fmtTime, itemsForDay, todayISO } from "@/lib/tasks";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/foco")({
  head: () => ({
    meta: [
      { title: "Modo foco · MemoMari" },
      { name: "description", content: "Uma tarefa de cada vez." },
      { property: "og:title", content: "Modo foco · MemoMari" },
      { property: "og:description", content: "Uma tarefa de cada vez." },
    ],
  }),
  component: Foco,
});

function Foco() {
  const { data } = useMemoData();
  const { toggle, postpone } = useTaskActions();
  const [skip, setSkip] = useState(0);
  const pending = data ? itemsForDay(data.tasks, data.occ, todayISO()).filter((i) => !i.done) : [];
  const item = pending.length ? pending[skip % pending.length] : null;

  return (
    <div className="safe-top safe-bottom mx-auto flex min-h-screen max-w-md flex-col px-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{pending.length} restantes</p>
        <Link to="/hoje" aria-label="Sair do foco" className="rounded-full p-2 hover:bg-secondary">
          <X className="h-5 w-5" />
        </Link>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {item ? (
          <>
            <p className="text-sm uppercase tracking-widest text-primary">Agora</p>
            <h1 className="mt-4 text-4xl leading-tight">{item.task.title}</h1>
            {fmtTime(item.task.due_time) && (
              <p className="mt-3 text-muted-foreground">{fmtTime(item.task.due_time)}</p>
            )}
            {item.task.notes && (
              <p className="mt-6 max-w-xs text-muted-foreground">{item.task.notes}</p>
            )}
          </>
        ) : (
          <>
            <p className="text-6xl">🌷</p>
            <h1 className="mt-6 text-3xl">Tudo feito por hoje</h1>
            <Link to="/hoje" className="mt-8 text-primary">
              Voltar
            </Link>
          </>
        )}
      </div>
      {item && (
        <div className="space-y-3 pb-6">
          <Button onClick={() => toggle.mutate(item)} className="h-16 w-full rounded-full text-lg">
            <Check className="mr-2 h-5 w-5" /> Feito
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="secondary"
              className="h-12 rounded-full"
              onClick={() => setSkip((s) => s + 1)}
              disabled={pending.length < 2}
            >
              <SkipForward className="mr-2 h-4 w-4" /> Depois
            </Button>
            <Button
              variant="secondary"
              className="h-12 rounded-full"
              onClick={() => postpone.mutate(item)}
            >
              <MoonStar className="mr-2 h-4 w-4" /> Amanhã
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
