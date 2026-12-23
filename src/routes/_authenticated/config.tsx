import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { MimoMascot } from "@/components/mimo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { dataKey, useMemoData } from "@/hooks/use-memo-data";
import { supabase } from "@/integrations/supabase/client";
import { WATER_REMINDER_STORAGE_KEY } from "@/lib/water-reminders";

export const Route = createFileRoute("/_authenticated/config")({
  head: () => ({
    meta: [
      { title: "Ajustes · MemoMari" },
      { name: "description", content: "Perfil, listas e lembretes." },
      { property: "og:title", content: "Ajustes · MemoMari" },
      { property: "og:description", content: "Perfil, listas e lembretes." },
    ],
  }),
  component: Config,
});

function Config() {
  const { data } = useMemoData();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [newList, setNewList] = useState("");
  const [reminders, setReminders] = useState(true);
  const [waterReminders, setWaterReminders] = useState(true);
  const [perm, setPerm] = useState<string>("default");
  const refresh = () => qc.invalidateQueries({ queryKey: dataKey });

  useEffect(() => {
    setReminders(localStorage.getItem("memomari-reminders") !== "off");
    setWaterReminders(localStorage.getItem(WATER_REMINDER_STORAGE_KEY) !== "off");
    setPerm("Notification" in window ? Notification.permission : "unsupported");
  }, []);
  useEffect(() => {
    if (data?.myProfile) setName(data.myProfile.display_name);
  }, [data?.myProfile]);

  const mine = data?.lists.filter((l) => l.owner_id === data.me.id) ?? [];

  async function saveName() {
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: name.trim() })
      .eq("id", data!.me.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Nome salvo");
    refresh();
  }
  async function addList() {
    if (!newList.trim()) return;
    const { error } = await supabase
      .from("lists")
      .insert({ name: newList.trim(), is_shared: false });
    if (error) {
      toast.error(error.message);
      return;
    }
    setNewList("");
    refresh();
  }
  async function delList(id: string) {
    if (mine.length <= 1) {
      toast("Mantenha pelo menos uma lista");
      return;
    }
    if (!confirm("Excluir a lista e todas as tarefas dela?")) return;
    const { error } = await supabase.from("lists").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    refresh();
  }
  async function unlink() {
    if (
      !data?.partnership ||
      !confirm(
        "Desconectar da sua parceira? As listas compartilhadas deixam de ser visíveis para ela.",
      )
    )
      return;
    const { error } = await supabase.from("partnerships").delete().eq("id", data.partnership.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    refresh();
  }
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <AppShell title="Ajustes">
      <div className="space-y-4">
        <section className="card-soft p-5">
          <p className="font-semibold">Seu nome</p>
          <div className="mt-3 flex gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 rounded-xl"
              maxLength={40}
            />
            <Button onClick={saveName} className="h-11 rounded-full">
              Salvar
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{data?.me.email}</p>
        </section>

        <section className="card-soft p-5">
          <p className="font-semibold">Minhas listas</p>
          <ul className="mt-3 space-y-2">
            {mine.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between rounded-xl bg-muted px-3 py-2"
              >
                <span>
                  {l.is_shared ? "💜 " : ""}
                  {l.name}
                </span>
                <button onClick={() => delList(l.id)} className="text-sm text-destructive">
                  Excluir
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <Input
              value={newList}
              onChange={(e) => setNewList(e.target.value)}
              placeholder="Nova lista pessoal"
              className="h-11 rounded-xl"
              maxLength={60}
            />
            <Button onClick={addList} className="h-11 rounded-full">
              Criar
            </Button>
          </div>
        </section>

        <section className="card-soft space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">Lembretes no app</p>
              <p className="text-xs text-muted-foreground">
                Avisa no horário da tarefa enquanto o MemoMari está aberto.
              </p>
            </div>
            <Switch
              checked={reminders}
              onCheckedChange={(v) => {
                setReminders(v);
                localStorage.setItem("memomari-reminders", v ? "on" : "off");
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
            <div className="flex min-w-0 items-center gap-3">
              <MimoMascot expression="drinking-water" size="small" alt="Mimo bebendo água" />
              <div>
                <p className="font-semibold">Água a cada 2 horas</p>
                <p className="text-xs text-muted-foreground">Das 08h às 22h, neste dispositivo.</p>
              </div>
            </div>
            <Switch
              aria-label="Lembrete de água a cada 2 horas"
              checked={waterReminders}
              onCheckedChange={(value) => {
                setWaterReminders(value);
                localStorage.setItem(WATER_REMINDER_STORAGE_KEY, value ? "on" : "off");
              }}
            />
          </div>
          {perm !== "unsupported" && perm !== "granted" && (
            <Button
              variant="secondary"
              className="w-full rounded-full"
              onClick={async () => setPerm(await Notification.requestPermission())}
            >
              Permitir alertas do sistema (com app aberto)
            </Button>
          )}
          <p className="rounded-xl bg-lavender-soft p-3 text-xs text-muted-foreground">
            Notificações com o app fechado (push) ainda não estão ativas. A estrutura está pronta e
            será ligada em uma próxima versão, depois de testada no iPhone e no Android.
          </p>
        </section>

        <section className="card-soft p-5">
          <p className="font-semibold">Calendário menstrual</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Marque os dias da menstruação em um espaço privado neste dispositivo.
          </p>
          <Button asChild variant="secondary" className="mt-4 w-full rounded-full">
            <Link to="/ciclo">Abrir meu ciclo</Link>
          </Button>
        </section>

        <section className="card-soft p-5 text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Instalar no celular</p>
          <p className="mt-2">
            <b>iPhone (Safari):</b> Compartilhar → Adicionar à Tela de Início.
          </p>
          <p className="mt-1">
            <b>Android (Chrome):</b> menu ⋮ → Instalar app.
          </p>
        </section>

        {data?.partner && (
          <Button variant="ghost" className="w-full text-destructive" onClick={unlink}>
            Desconectar de {data.partner.display_name}
          </Button>
        )}
        <Button variant="outline" className="h-12 w-full rounded-full" onClick={signOut}>
          Sair
        </Button>
      </div>
    </AppShell>
  );
}
