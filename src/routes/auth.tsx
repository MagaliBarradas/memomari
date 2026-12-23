import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { appPath } from "@/lib/base-path";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar · MemoMari" },
      { name: "description", content: "Entre ou crie sua conta no MemoMari." },
      { property: "og:title", content: "Entrar · MemoMari" },
      { property: "og:description", content: "Entre ou crie sua conta no MemoMari." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFormError(null);
    try {
      if (mode === "in") {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (!data.session) throw new Error("Não foi possível iniciar a sessão.");
        window.location.replace(appPath("/hoje"));
      } else if (mode === "up") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + appPath("/hoje"),
            data: { display_name: name },
          },
        });
        if (error) throw error;
        if (data.session) navigate({ to: "/hoje", replace: true });
        else setSent("Enviamos um link de confirmação para o seu email. Abra-o para entrar.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + appPath("/reset-password"),
        });
        if (error) throw error;
        setSent("Se o email existir, você receberá um link para criar uma nova senha.");
      }
    } catch (err) {
      const msg = (err as Error).message;
      const translated = msg === "Invalid login credentials" ? "Email ou senha incorretos" : msg;
      setFormError(translated);
      toast.error(translated);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <img src={appPath("/icon-192.png")} alt="" width={64} height={64} className="rounded-2xl" />
      <h1 className="mt-6 text-3xl">
        {mode === "in" ? "Que bom te ver" : mode === "up" ? "Criar conta" : "Recuperar senha"}
      </h1>
      {sent ? (
        <div className="card-soft mt-6 p-5 text-sm">{sent}</div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "up" && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="text-sm font-semibold">
                Seu nome
              </label>
              <Input
                id="auth-name"
                placeholder="Como você quer ser chamada?"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                className="h-12 rounded-xl"
              />
            </div>
          )}
          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="text-sm font-semibold">
              Email
            </label>
            <Input
              id="auth-email"
              type="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="h-12 rounded-xl"
            />
          </div>
          {mode !== "reset" && (
            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="text-sm font-semibold">
                Senha
              </label>
              <Input
                id="auth-password"
                type="password"
                placeholder={mode === "up" ? "Mínimo de 8 caracteres" : "Sua senha"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === "up" ? 8 : undefined}
                autoComplete={mode === "in" ? "current-password" : "new-password"}
                className="h-12 rounded-xl"
              />
            </div>
          )}
          {formError && (
            <p
              className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {formError}
            </p>
          )}
          <Button type="submit" disabled={loading} className="h-12 w-full rounded-full text-base">
            {loading
              ? "Aguarde…"
              : mode === "in"
                ? "Entrar"
                : mode === "up"
                  ? "Criar conta"
                  : "Enviar link"}
          </Button>
        </form>
      )}
      <div className="mt-6 flex flex-col gap-2 text-center text-sm text-muted-foreground">
        {mode !== "up" && (
          <button
            onClick={() => {
              setMode("up");
              setSent(null);
              setFormError(null);
            }}
          >
            Ainda não tem conta? <span className="text-primary">Criar</span>
          </button>
        )}
        {mode !== "in" && (
          <button
            onClick={() => {
              setMode("in");
              setSent(null);
              setFormError(null);
            }}
          >
            Já tenho conta
          </button>
        )}
        {mode === "in" && (
          <button
            onClick={() => {
              setMode("reset");
              setFormError(null);
            }}
          >
            Esqueci a senha
          </button>
        )}
      </div>
    </div>
  );
}
