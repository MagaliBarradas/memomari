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
    if (error) { toast.error(error.message); return; }
    toast.success("Senha atualizada");
    navigate({ to: "/hoje", replace: true });
  }
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-3xl">Nova senha</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nova senha" className="h-12 rounded-xl" />
        <Button type="submit" className="h-12 w-full rounded-full">Salvar</Button>
      </form>
    </div>
  );
}
