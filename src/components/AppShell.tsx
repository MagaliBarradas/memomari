import { Link } from "@tanstack/react-router";
import { CalendarDays, Heart, Settings, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { useReminders } from "@/hooks/use-reminders";

const tabs = [
  { to: "/hoje", label: "Hoje", icon: Sun },
  { to: "/semana", label: "Semana", icon: CalendarDays },
  { to: "/nos", label: "Nós duas", icon: Heart },
  { to: "/config", label: "Ajustes", icon: Settings },
] as const;

export function AppShell({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  useReminders();
  return (
    <div className="mx-auto min-h-screen max-w-lg pb-28">
      <header className="safe-top flex items-end justify-between px-5 pb-4">
        <div>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          <h1 className="text-3xl">{title}</h1>
        </div>
        {action}
      </header>
      <main className="px-4">{children}</main>
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-lg justify-around px-2 pt-2">
          {tabs.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-xs text-muted-foreground"
              activeProps={{ className: "text-primary font-semibold" }}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
