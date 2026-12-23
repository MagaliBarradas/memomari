import { Link } from "@tanstack/react-router";
import { Gift, Heart, ListChecks, Plus, Settings, Sun } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { TaskSheet } from "@/components/TaskSheet";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useReminders } from "@/hooks/use-reminders";
import { useMemoRealtime } from "@/hooks/use-memo-data";
import { supabase } from "@/integrations/supabase/client";
import { todayISO, type List } from "@/lib/tasks";

const tabs = [
  { to: "/hoje", label: "Hoje", icon: Sun },
  { to: "/listas", label: "Listas", icon: ListChecks },
  { to: "/nos", label: "Nós", icon: Heart },
  { to: "/mimos", label: "Mimos", icon: Gift },
] as const;

export function AppShell({
  title,
  subtitle,
  action,
  quickAddDate,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  quickAddDate?: string;
  children: ReactNode;
}) {
  useReminders();
  useMemoRealtime();
  const [quickOpen, setQuickOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [lists, setLists] = useState<List[]>([]);
  const [loadingLists, setLoadingLists] = useState(false);

  async function startTask() {
    setLoadingLists(true);
    const { data, error } = await supabase.from("lists").select("*").order("created_at");
    setLoadingLists(false);
    if (error) {
      toast.error("Não foi possível carregar suas listas.");
      return;
    }
    if (!data?.length) {
      toast("Crie uma lista antes de adicionar uma tarefa.");
      return;
    }
    setLists(data);
    setQuickOpen(false);
    setTaskOpen(true);
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg pb-28">
      <header className="safe-top flex items-end justify-between px-5 pb-4">
        <div>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          <h1 className="text-3xl">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {action}
          <Link
            to="/config"
            aria-label="Abrir ajustes"
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </header>
      <main className="px-4">{children}</main>
      <nav
        aria-label="Navegação principal"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-1 pt-2">
          {tabs.slice(0, 2).map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-xs text-muted-foreground"
              activeProps={{ className: "text-primary font-semibold", "aria-current": "page" }}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            aria-label="Criar novo item"
            aria-haspopup="dialog"
            onClick={() => setQuickOpen(true)}
            className="mx-auto -mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-float focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <Plus className="h-7 w-7" aria-hidden="true" />
          </button>
          {tabs.slice(2).map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-xs text-muted-foreground"
              activeProps={{ className: "text-primary font-semibold", "aria-current": "page" }}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
      <Sheet open={quickOpen} onOpenChange={setQuickOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl safe-bottom">
          <SheetHeader>
            <SheetTitle className="font-display text-xl">O que você quer adicionar?</SheetTitle>
          </SheetHeader>
          <button
            type="button"
            onClick={startTask}
            disabled={loadingLists}
            className="mt-5 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-secondary px-4 text-left font-semibold text-secondary-foreground disabled:opacity-60"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ListChecks className="h-5 w-5" aria-hidden="true" />
            </span>
            {loadingLists ? "Carregando…" : "Nova tarefa"}
          </button>
        </SheetContent>
      </Sheet>
      <TaskSheet
        open={taskOpen}
        onOpenChange={setTaskOpen}
        task={null}
        lists={lists}
        defaultDate={quickAddDate ?? todayISO()}
      />
    </div>
  );
}
