import { createFileRoute } from "@tanstack/react-router";
import { Droplets, ShieldCheck } from "lucide-react";
import { ptBR } from "date-fns/locale";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Calendar } from "@/components/ui/calendar";
import { useMemoData } from "@/hooks/use-memo-data";
import { cycleStorageKey, readCycleDays, writeCycleDays } from "@/lib/cycle-calendar";

export const Route = createFileRoute("/_authenticated/ciclo")({
  head: () => ({
    meta: [
      { title: "Calendário menstrual · MemoMari" },
      { name: "description", content: "Registro privado dos dias de menstruação." },
    ],
  }),
  component: Ciclo,
});

function Ciclo() {
  const { data } = useMemoData();
  const [days, setDays] = useState<Date[]>([]);
  const key = data?.me.id ? cycleStorageKey(data.me.id) : null;

  useEffect(() => {
    if (key) setDays(readCycleDays(localStorage.getItem(key)));
  }, [key]);

  function updateDays(next: Date[] | undefined) {
    const selected = next ?? [];
    setDays(selected);
    if (key) localStorage.setItem(key, writeCycleDays(selected));
  }

  return (
    <AppShell title="Meu ciclo" subtitle="Calendário menstrual privado">
      <div className="space-y-4">
        <section className="card-soft overflow-hidden p-3">
          <Calendar
            mode="multiple"
            selected={days}
            onSelect={updateDays}
            locale={ptBR}
            className="mx-auto w-full [--cell-size:2.75rem]"
            classNames={{ selected: "[&_button]:bg-primary [&_button]:text-primary-foreground" }}
            aria-label="Calendário para marcar dias de menstruação"
          />
        </section>

        <section className="card-soft p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary">
              <Droplets className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold">{days.length} dias marcados</h2>
              <p className="text-sm text-muted-foreground">
                Toque em um dia para marcar ou desmarcar.
              </p>
            </div>
          </div>
        </section>

        <p className="flex gap-2 rounded-2xl bg-lavender-soft p-4 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          Estes dados ficam somente neste dispositivo, separados por conta, e não são compartilhados
          com a parceira. O calendário não oferece diagnóstico médico.
        </p>
      </div>
    </AppShell>
  );
}
