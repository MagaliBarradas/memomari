import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nova senha · MemoMari" },
      { name: "description", content: "Defina uma nova senha." },
      { property: "og:title", content: "Nova senha · MemoMari" },
      { property: "og:description", content: "Defina uma nova senha." },
    ],
  }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Senha atualizada");
    navigate({ to: "/hoje", replace: true });
  }
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-3xl">Nova senha</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="new-password" className="text-sm font-semibold">
            Nova senha
          </label>
          <Input
            id="new-password"
            type="password"
            minLength={8}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo de 8 caracteres"
            className="h-12 rounded-xl"
          />
        </div>
        <Button type="submit" className="h-12 w-full rounded-full">
          Salvar
        </Button>
      </form>
    </div>
  );
}
