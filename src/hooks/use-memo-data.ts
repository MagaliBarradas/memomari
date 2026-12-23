import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { addDays, toISO, todayISO, type DayItem, type Task } from "@/lib/tasks";

export const dataKey = ["memo-data"];

async function fetchAll() {
  const { data: u } = await supabase.auth.getUser();
  const me = u.user;
  if (!me) throw new Error("Sem sessão");
  const [lists, tasks, occ, profiles, partnership] = await Promise.all([
    supabase.from("lists").select("*").order("created_at"),
    supabase.from("tasks").select("*").order("created_at"),
    supabase
      .from("task_occurrences")
      .select("*")
      .gte("occurrence_date", toISO(addDays(new Date(), -60))),
    supabase.from("profiles").select("*"),
    supabase.from("partnerships").select("*").maybeSingle(),
  ]);
  const essential = [
    ["listas", lists],
    ["tarefas", tasks],
    ["ocorrências", occ],
  ] as const;
  for (const [label, result] of essential) {
    if (result.error) throw new Error(`Falha ao carregar ${label}: ${result.error.message}`);
  }

  // Profile and partnership enrich the experience, but must never prevent a
  // signed-in user from reaching their tasks when either policy is unavailable.
  if (profiles.error) console.warn("[MemoMari] Perfil indisponível", profiles.error.code);
  if (partnership.error) console.warn("[MemoMari] Parceria indisponível", partnership.error.code);
  const availableProfiles = profiles.error ? [] : (profiles.data ?? []);
  const p = partnership.error ? null : partnership.data;
  const partnerId = p ? (p.user_a === me.id ? p.user_b : p.user_a) : null;
  return {
    me,
    lists: lists.data ?? [],
    tasks: tasks.data ?? [],
    occ: occ.data ?? [],
    myProfile: availableProfiles.find((x) => x.id === me.id) ?? null,
    partner: availableProfiles.find((x) => x.id === partnerId) ?? null,
    partnership: p,
  };
}

export function useMemoData() {
  return useQuery({ queryKey: dataKey, queryFn: fetchAll });
}

/** Keep one realtime subscription at the authenticated shell level. */
export function useMemoRealtime() {
  const qc = useQueryClient();

  useEffect(() => {
    const ch = supabase
      .channel(`memo-sync-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () =>
        qc.invalidateQueries({ queryKey: dataKey }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "task_occurrences" }, () =>
        qc.invalidateQueries({ queryKey: dataKey }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "lists" }, () =>
        qc.invalidateQueries({ queryKey: dataKey }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "partnerships" }, () =>
        qc.invalidateQueries({ queryKey: dataKey }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc]);
}

export function useTaskActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: dataKey });
  const onError = (e: Error) => toast.error(e.message);

  const toggle = useMutation({
    mutationFn: async (item: DayItem) => {
      const t = item.task;
      if (t.recurrence === "none") {
        const { error } = await supabase
          .from("tasks")
          .update({ completed_at: item.done ? null : new Date().toISOString() })
          .eq("id", t.id);
        if (error) throw error;
      } else if (item.done) {
        const { error } = await supabase
          .from("task_occurrences")
          .delete()
          .eq("task_id", t.id)
          .eq("occurrence_date", item.date);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("task_occurrences")
          .upsert(
            { task_id: t.id, occurrence_date: item.date, status: "done" },
            { onConflict: "task_id,occurrence_date" },
          );
        if (error) throw error;
      }
    },
    onSuccess: refresh,
    onError,
  });

  const postpone = useMutation({
    mutationFn: async (item: DayItem) => {
      const t = item.task;
      const base = item.date < todayISO() ? new Date() : new Date(item.date + "T12:00");
      const next = toISO(addDays(base, 1));
      if (t.recurrence === "none") {
        const { error } = await supabase.from("tasks").update({ due_date: next }).eq("id", t.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("task_occurrences")
          .upsert(
            { task_id: t.id, occurrence_date: item.date, status: "skipped" },
            { onConflict: "task_id,occurrence_date" },
          );
        if (error) throw error;
        const { error: e2 } = await supabase.from("tasks").insert({
          list_id: t.list_id,
          title: t.title,
          notes: t.notes,
          due_date: next,
          due_time: t.due_time,
        });
        if (e2) throw e2;
      }
    },
    onSuccess: () => {
      toast("Adiado para amanhã 🌙");
      refresh();
    },
    onError,
  });

  const save = useMutation({
    mutationFn: async (t: Partial<Task> & { title: string; list_id: string }) => {
      if (t.id) {
        const { id, created_at, created_by, ...rest } = t;
        void created_at;
        void created_by;
        const { error } = await supabase.from("tasks").update(rest).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("tasks").insert(t);
        if (error) throw error;
      }
    },
    onSuccess: refresh,
    onError,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError,
  });

  return { toggle, postpone, save, remove };
}
