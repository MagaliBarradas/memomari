import { createFileRoute } from "@tanstack/react-router";
import { Gift } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MimoMascot } from "@/components/mimo";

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
        <MimoMascot expression="celebrating" size="large" animated alt="Mimo comemorando" />
        <h2 className="mt-5 text-xl font-semibold">A lojinha está sendo preparada</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Conchinhas, presentes e vales só aparecerão aqui quando as regras de saldo e privacidade
          estiverem protegidas no servidor.
        </p>
        <div className="mt-6 flex items-end justify-center gap-4" aria-label="Cuidados da Mimo">
          <MimoMascot expression="drinking-water" size="small" alt="Mimo bebendo água" />
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
            <Gift className="h-6 w-6" aria-hidden="true" />
          </span>
          <MimoMascot expression="heart-hug" size="small" alt="Mimo abraçando um coração" />
        </div>
      </div>
    </AppShell>
  );
}
