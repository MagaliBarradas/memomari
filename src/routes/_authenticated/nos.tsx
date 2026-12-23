import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Copy, Heart, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MimoMascot } from "@/components/mimo";
import { TaskCard } from "@/components/TaskCard";
import { TaskSheet } from "@/components/TaskSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dataKey, useMemoData } from "@/hooks/use-memo-data";
import { supabase } from "@/integrations/supabase/client";
import { itemsForDay, todayISO, type Task } from "@/lib/tasks";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/nos")({
  head: () => ({
    meta: [
      { title: "Nós duas · MemoMari" },
      { name: "description", content: "Listas compartilhadas do casal." },
      { property: "og:title", content: "Nós duas · MemoMari" },
      { property: "og:description", content: "Listas compartilhadas do casal." },
    ],
  }),
  component: Nos,
});

function Nos() {
  const { data } = useMemoData();
  const qc = useQueryClient();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [newList, setNewList] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [listId, setListId] = useState<string | undefined>();
  const refresh = () => qc.invalidateQueries({ queryKey: dataKey });

  async function createInvite() {
    const { data: inv, error } = await supabase.from("invites").insert({}).select("code").single();
    if (error) {
      toast.error(error.message);
      return;
    }
    setCode(inv.code);
  }
  async function accept() {
    const { error } = await supabase.rpc("accept_invite", { _code: joinCode });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Vocês estão conectadas 💜");
    refresh();
  }
  async function addList() {
    if (!newList.trim()) return;
    const { error } = await supabase
      .from("lists")
      .insert({ name: newList.trim(), is_shared: true });
    if (error) {
      toast.error(error.message);
      return;
    }
    setNewList("");
    refresh();
  }

  if (!data)
    return (
      <AppShell title="Nós duas">
        <p className="text-muted-foreground">Carregando…</p>
      </AppShell>
    );

  if (!data.partner) {
    return (
      <AppShell title="Nós duas" subtitle="Conecte-se à sua namorada">
        <div className="space-y-4">
          <div className="text-center">
            <MimoMascot expression="heart-hug" size="medium" alt="Mimo abraçando um coração" />
          </div>
          <div className="card-soft p-5">
            <p className="font-semibold">Convidar</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Gere um código e envie para ela. Vale por 7 dias e só pode ser usado uma vez.
            </p>
            {code ? (
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(code);
                  toast("Código copiado");
                }}
                className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-lavender-soft py-4 font-display text-3xl tracking-[0.3em] text-primary"
              >
                {code} <Copy className="h-5 w-5" />
              </button>
            ) : (
              <Button onClick={createInvite} className="mt-4 h-12 w-full rounded-full">
                Gerar código
              </Button>
            )}
          </div>
          <div className="card-soft p-5">
            <p className="font-semibold">Recebi um código</p>
            <div className="mt-3 flex gap-2">
              <Input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="ABCD1234"
                maxLength={8}
                className="h-12 rounded-xl tracking-widest"
              />
              <Button
                onClick={accept}
                disabled={joinCode.length < 8}
                className="h-12 rounded-full px-6"
              >
                Entrar
              </Button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const shared = data.lists.filter((l) => l.is_shared);
  const today = todayISO();

  return (
    <AppShell
      title="Nós duas"
      subtitle={`Você e ${data.partner.display_name}`}
      action={<Heart className="mb-2 h-6 w-6 fill-primary text-primary" />}
    >
      <div className="space-y-6">
        {shared.length === 0 && (
          <div className="card-soft p-6 text-center text-muted-foreground">
            Crie a primeira lista de vocês.
          </div>
        )}
        {shared.map((l) => {
          const tasks = data.tasks.filter((t) => t.list_id === l.id);
          const items = itemsForDay(tasks, data.occ, today);
          const upcoming = tasks.filter(
            (t) => t.recurrence === "none" && !t.completed_at && t.due_date && t.due_date > today,
          );
          return (
            <section key={l.id}>
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-lg">{l.name}</h2>
                <button
                  aria-label="Adicionar"
                  className="rounded-full p-1.5 text-primary hover:bg-secondary"
                  onClick={() => {
                    setEditing(null);
                    setListId(l.id);
                    setOpen(true);
                  }}
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-2.5">
                {items.map((it) => (
                  <TaskCard
                    key={it.task.id}
                    item={it}
                    list={l}
                    onEdit={() => {
                      setEditing(it.task);
                      setOpen(true);
                    }}
                  />
                ))}
                {upcoming.length > 0 && (
                  <p className="px-1 pt-1 text-xs text-muted-foreground">
                    + {upcoming.length} nos próximos dias
                  </p>
                )}
                {items.length === 0 && upcoming.length === 0 && (
                  <p className="px-1 text-sm text-muted-foreground">Vazia por enquanto.</p>
                )}
              </div>
            </section>
          );
        })}
        <div className="flex gap-2">
          <Input
            value={newList}
            onChange={(e) => setNewList(e.target.value)}
            placeholder="Nova lista compartilhada"
            className="h-12 rounded-xl"
            maxLength={60}
          />
          <Button onClick={addList} className="h-12 rounded-full px-5">
            Criar
          </Button>
        </div>
      </div>
      <TaskSheet
        open={open}
        onOpenChange={setOpen}
        task={editing}
        lists={data.lists}
        defaultListId={listId}
      />
    </AppShell>
  );
}
