import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useMemoData } from "@/hooks/use-memo-data";
import { itemsForDay, todayISO } from "@/lib/tasks";
import { appPath } from "@/lib/base-path";
import {
  WATER_REMINDER_LAST_KEY,
  WATER_REMINDER_STORAGE_KEY,
  waterReminderSlot,
} from "@/lib/water-reminders";

/**
 * In-app reminders: while the app is open, alerts when a task's time arrives.
 * Uses a system notification only if the user allowed it AND the app is open.
 * Background push (app closed) is NOT implemented yet.
 */
export function useReminders() {
  const { data } = useMemoData();
  const fired = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!data) return;
    const check = () => {
      const enabled = localStorage.getItem("memomari-reminders") !== "off";
      const now = new Date();
      checkWaterReminder(now);
      if (!enabled) return;
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const date = todayISO();
      for (const it of itemsForDay(data.tasks, data.occ, date)) {
        const t = it.task.due_time?.slice(0, 5);
        if (!t || it.done || it.overdue) continue;
        const key = `${it.task.id}-${date}`;
        if (t <= hhmm && t >= hhmmMinus(now, 10) && !fired.current.has(key)) {
          fired.current.add(key);
          toast(`⏰ ${it.task.title}`, { description: `Agora · ${t}`, duration: 15000 });
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              new Notification("MemoMari", {
                body: `${t} · ${it.task.title}`,
                icon: appPath("/icon-192.png"),
              });
            } catch {
              /* some mobile browsers only allow notifications via service worker */
            }
          }
        }
      }
    };
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [data]);
}

function checkWaterReminder(now: Date) {
  const enabled = localStorage.getItem(WATER_REMINDER_STORAGE_KEY) !== "off";
  const slot = enabled ? waterReminderSlot(now) : null;
  if (!slot || localStorage.getItem(WATER_REMINDER_LAST_KEY) === slot) return;

  localStorage.setItem(WATER_REMINDER_LAST_KEY, slot);
  toast("💧 Hora de beber água", {
    description: "Uma pausa pequena para cuidar de você.",
    duration: 15000,
  });

  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification("MemoMari · Água", {
        body: "Hora de beber água. Uma pausa pequena para cuidar de você.",
        icon: appPath("/mimo/routines/drinking-water.webp"),
        tag: `memomari-water-${slot}`,
      });
    } catch {
      /* some mobile browsers only allow notifications via service worker */
    }
  }
}

function hhmmMinus(d: Date, min: number) {
  const x = new Date(d.getTime() - min * 60000);
  if (x.getDate() !== d.getDate()) return "00:00";
  return `${String(x.getHours()).padStart(2, "0")}:${String(x.getMinutes()).padStart(2, "0")}`;
}
