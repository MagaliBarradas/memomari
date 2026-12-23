import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Mimics the real client: one channel per name; adding listeners after subscribe() throws.
const channels = new Map<string, { subscribed: boolean }>();
function makeChannel(name: string) {
  const state = channels.get(name) ?? { subscribed: false };
  channels.set(name, state);
  const ch = {
    on: () => {
      if (state.subscribed)
        throw new Error(`cannot add postgres_changes callbacks for ${name} after subscribe()`);
      return ch;
    },
    subscribe: () => {
      state.subscribed = true;
      return ch;
    },
  };
  return ch;
}
const empty = (data: unknown) => {
  const r = Promise.resolve(data === null ? { data: null, error: null } : { data, error: null });
  const b: Record<string, unknown> = {};
  for (const k of ["select", "order", "gte", "eq"]) b[k] = () => b;
  b["maybeSingle"] = () =>
    new Promise((res) => setTimeout(() => res({ data: null, error: null }), 20));
  b["then"] = (f: (v: unknown) => unknown, g?: (e: unknown) => unknown) =>
    new Promise((res) => setTimeout(res, 20)).then(() => r).then(f, g);
  return b;
};
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) },
    from: (t: string) => empty(t === "partnerships" ? null : []),
    channel: (n: string) => makeChannel(n),
    removeChannel: () => {},
  },
}));

import { useMemoData, useMemoRealtime } from "@/hooks/use-memo-data";
import { itemsForDay, todayISO } from "@/lib/tasks";

function Consumer({ label }: { label: string }) {
  const { data, isLoading } = useMemoData();
  if (isLoading) return <p>carregando {label}</p>;
  const items = data ? itemsForDay(data.tasks, data.occ, todayISO()) : [];
  return (
    <p>
      {label}: {items.length === 0 ? "Nada por hoje" : items.length}
    </p>
  );
}

function RealtimeOwner() {
  useMemoRealtime();
  return null;
}

describe("tela Hoje para conta nova", () => {
  it("vários componentes usando os dados não quebram e mostram estado vazio", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RealtimeOwner />
        <Consumer label="pagina" />
        <Consumer label="lembretes" />
      </QueryClientProvider>,
    );
    expect(screen.getByText("carregando pagina")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("pagina: Nada por hoje")).toBeInTheDocument());
    expect(screen.getByText("lembretes: Nada por hoje")).toBeInTheDocument();
    expect(channels.size).toBe(1);
  });

  it("keeps essential task data available when optional profile data is absent", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RealtimeOwner />
        <Consumer label="conta nova" />
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByText("conta nova: Nada por hoje")).toBeInTheDocument());
  });
});
