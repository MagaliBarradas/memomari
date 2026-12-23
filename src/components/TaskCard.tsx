import { Check, Clock, MoonStar, Repeat, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { fmtTime, recurrenceLabel, type DayItem, type List } from "@/lib/tasks";
import { useTaskActions } from "@/hooks/use-memo-data";

export function TaskCard({
  item,
  list,
  onEdit,
}: {
  item: DayItem;
  list?: List | undefined;
  onEdit: () => void;
}) {
  const { toggle, postpone } = useTaskActions();
  const t = item.task;
  const rec = recurrenceLabel(t);
  return (
    <div
      className={cn(
        "card-soft flex items-center gap-3 p-4 transition-opacity",
        item.done && "opacity-55",
      )}
    >
      <button
        type="button"
        aria-label={item.done ? `Marcar ${t.title} como pendente` : `Concluir ${t.title}`}
        onClick={() => toggle.mutate(item)}
        disabled={toggle.isPending}
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-colors disabled:opacity-60",
          item.done ? "border-primary bg-primary text-primary-foreground" : "border-ring",
        )}
      >
        {item.done && <Check className="h-4 w-4" strokeWidth={3} />}
      </button>
      <button type="button" onClick={onEdit} className="min-h-11 min-w-0 flex-1 text-left">
        <p className={cn("truncate font-semibold", item.done && "line-through")}>{t.title}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {fmtTime(t.due_time) && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {fmtTime(t.due_time)}
            </span>
          )}
          {rec && (
            <span className="inline-flex items-center gap-1">
              <Repeat className="h-3 w-3" />
              {rec}
            </span>
          )}
          {list?.is_shared && (
            <span className="inline-flex items-center gap-1 text-primary">
              <Users className="h-3 w-3" />
              {list.name}
            </span>
          )}
          {item.overdue && <span className="text-destructive">atrasada</span>}
        </div>
      </button>
      {!item.done && (
        <button
          type="button"
          aria-label={`Adiar ${t.title} para amanhã`}
          onClick={() => postpone.mutate(item)}
          disabled={postpone.isPending}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary disabled:opacity-60"
        >
          <MoonStar className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
