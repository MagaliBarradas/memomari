import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { WEEKDAYS, todayISO, type List, type Task } from "@/lib/tasks";
import { useTaskActions } from "@/hooks/use-memo-data";
import { TaskComments } from "@/components/TaskComments";

export function TaskSheet({
  open,
  onOpenChange,
  task,
  lists,
  defaultDate,
  defaultListId,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  task?: Task | null;
  lists: List[];
  defaultDate?: string | undefined;
  defaultListId?: string | undefined;
}) {
  const { save, remove } = useTaskActions();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [rec, setRec] = useState<"none" | "daily" | "weekly">("none");
  const [days, setDays] = useState<number[]>([]);
  const [listId, setListId] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(task?.title ?? "");
    setNotes(task?.notes ?? "");
    setDate(task ? (task.due_date ?? "") : (defaultDate ?? todayISO()));
    setTime(task?.due_time?.slice(0, 5) ?? "");
    setRec((task?.recurrence as "none") ?? "none");
    setDays(task?.weekdays ?? [new Date().getDay()]);
    setListId(task?.list_id ?? defaultListId ?? lists[0]?.id ?? "");
  }, [open, task, defaultDate, defaultListId, lists]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !listId) return;
    if (rec === "weekly" && days.length === 0) return;
    await save.mutateAsync({
      ...(task ? { id: task.id } : {}),
      title: title.trim(),
      notes: notes.trim() || null,
      list_id: listId,
      due_date: date || null,
      due_time: time || null,
      recurrence: rec,
      weekdays: rec === "weekly" ? days : [],
    });
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[92vh] overflow-y-auto rounded-t-3xl safe-bottom"
      >
        <SheetHeader>
          <SheetTitle className="font-display text-xl">
            {task ? "Editar tarefa" : "Nova tarefa"}
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={submit} className="mt-4 space-y-4 px-4 pb-4">
          <Input
            autoFocus={!task}
            placeholder="O que precisa ser feito?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-12 rounded-xl text-base"
            maxLength={200}
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>{rec === "none" ? "Dia" : "Começa em"}</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <Label>Horário</Label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Repetir</Label>
            <div className="flex gap-2">
              {(
                [
                  ["none", "Não"],
                  ["daily", "Diária"],
                  ["weekly", "Semanal"],
                ] as const
              ).map(([v, l]) => (
                <Chip key={v} active={rec === v} onClick={() => setRec(v)}>
                  {l}
                </Chip>
              ))}
            </div>
            {rec === "weekly" && (
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((d, i) => (
                  <Chip
                    key={d}
                    small
                    active={days.includes(i)}
                    onClick={() =>
                      setDays((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))
                    }
                  >
                    {d}
                  </Chip>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label>Lista</Label>
            <div className="flex flex-wrap gap-2">
              {lists.map((l) => (
                <Chip key={l.id} active={listId === l.id} onClick={() => setListId(l.id)}>
                  {l.is_shared ? "💜 " : ""}
                  {l.name}
                </Chip>
              ))}
            </div>
          </div>
          <Textarea
            placeholder="Notas (opcional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded-xl"
            maxLength={1000}
          />
          <div className="flex gap-2 pt-2">
            {task && (
              <Button
                type="button"
                variant="ghost"
                className="text-destructive"
                onClick={async () => {
                  await remove.mutateAsync(task.id);
                  onOpenChange(false);
                }}
              >
                Excluir
              </Button>
            )}
            <Button
              type="submit"
              className="h-12 flex-1 rounded-full text-base"
              disabled={save.isPending}
            >
              Salvar
            </Button>
          </div>
        </form>
        {task && <TaskComments taskId={task.id} />}
      </SheetContent>
    </Sheet>
  );
}

export function Chip({
  active,
  small,
  onClick,
  children,
}: {
  active: boolean;
  small?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border transition-colors",
        small ? "px-3 py-1 text-sm" : "px-4 py-1.5 text-sm",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground",
      )}
    >
      {children}
    </button>
  );
}
