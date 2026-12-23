import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMemoData } from "@/hooks/use-memo-data";

export function fmtCommentTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TaskComments({ taskId }: { taskId: string }) {
  const qc = useQueryClient();
  const { data } = useMemoData();
  const key = ["task-comments", taskId];
  const [body, setBody] = useState("");

  const q = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("task_comments")
        .select("*")
        .eq("task_id", taskId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const ch = supabase
      .channel(`comments-${taskId}-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "task_comments", filter: `task_id=eq.${taskId}` },
        () => qc.invalidateQueries({ queryKey: ["task-comments", taskId] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc, taskId]);

  const add = useMutation({
    mutationFn: async (text: string) => {
      const { error } = await supabase
        .from("task_comments")
        .insert({ task_id: taskId, body: text });
      if (error) throw error;
    },
    onSuccess: () => {
      setBody("");
      qc.invalidateQueries({ queryKey: key });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("task_comments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: (e: Error) => toast.error(e.message),
  });

  const nameOf = (id: string) => {
    if (id === data?.me.id) return "Você";
    if (id === data?.partner?.id) return data.partner.display_name || "Parceira";
    return "Alguém";
  };

  return (
    <div className="space-y-3 border-t border-border px-4 pb-6 pt-4">
      <p className="font-display text-base">Comentários</p>
      {q.data?.length === 0 && (
        <p className="text-sm text-muted-foreground">Nenhum comentário ainda.</p>
      )}
      <ul className="space-y-2">
        {q.data?.map((c) => (
          <li key={c.id} className="rounded-2xl bg-secondary px-3 py-2" data-testid="comment">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{nameOf(c.author_id)}</span>
              <span className="flex items-center gap-1">
                {fmtCommentTime(c.created_at)}
                {c.author_id === data?.me.id && (
                  <button
                    aria-label="Apagar comentário"
                    onClick={() => del.mutate(c.id)}
                    className="p-1"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </span>
            </div>
            <p className="mt-0.5 whitespace-pre-wrap text-sm">{c.body}</p>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const t = body.trim();
          if (t) add.mutate(t);
        }}
        className="flex gap-2"
      >
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={1000}
          placeholder="Escreva um comentário"
          aria-label="Novo comentário"
          className="h-11 flex-1 rounded-full border border-input bg-background px-4 text-sm"
        />
        <button
          type="submit"
          aria-label="Enviar comentário"
          disabled={add.isPending || !body.trim()}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
