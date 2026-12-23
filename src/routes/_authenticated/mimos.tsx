import { createFileRoute } from "@tanstack/react-router";
import { Gift } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/_authenticated/mimos")({
  head: () => ({
    meta: [
      { title: "Mimos · MemoMari" },
      { name: "description", content: "Presentes e recompensas do casal." },
    ],
  }),
  component: Mimos,
});

function Mimos() {
  return (
    <AppShell title="Mimos" subtitle="Carinho sem obrigação">
      <div className="card-soft p-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-primary">
          <Gift className="h-8 w-8" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-semibold">A lojinha está sendo preparada</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Conchinhas, presentes e vales só aparecerão aqui quando as regras de saldo e privacidade
          estiverem protegidas no servidor.
        </p>
      </div>
    </AppShell>
  );
}
