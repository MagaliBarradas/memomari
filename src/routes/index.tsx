import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { appPath } from "@/lib/base-path";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MemoMari · tarefas para nós duas" },
      {
        name: "description",
        content: "Um lugar calmo para organizar o dia, a semana e as tarefas a dois.",
      },
      { property: "og:title", content: "MemoMari" },
      {
        property: "og:description",
        content: "Um lugar calmo para organizar o dia, a semana e as tarefas a dois.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/hoje", replace: true });
    });
  }, [navigate]);
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <img
        src={appPath("/icon-192.png")}
        alt=""
        width={96}
        height={96}
        className="rounded-3xl shadow-float"
      />
      <h1 className="mt-8 text-4xl">MemoMari</h1>
      <p className="mt-3 text-muted-foreground">
        Um lugar calmo para o dia de vocês duas. Uma coisa de cada vez.
      </p>
      <Button asChild className="mt-10 h-12 w-full rounded-full text-base">
        <Link to="/auth">Entrar</Link>
      </Button>
    </div>
  );
}
