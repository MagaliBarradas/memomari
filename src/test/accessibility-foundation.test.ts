import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("accessibility foundation", () => {
  it("associates labels with the authentication fields", () => {
    const auth = source("src/routes/auth.tsx");

    expect(auth).toContain('htmlFor="auth-name"');
    expect(auth).toContain('id="auth-name"');
    expect(auth).toContain('htmlFor="auth-email"');
    expect(auth).toContain('id="auth-email"');
    expect(auth).toContain('htmlFor="auth-password"');
    expect(auth).toContain('id="auth-password"');
    expect(auth).toContain('role="alert"');
    expect(auth).toContain('minLength={mode === "up" ? 8 : undefined}');
    expect(auth).toContain('window.location.replace(appPath("/hoje"))');
  });

  it("associates the reset label and preserves password autocomplete", () => {
    const reset = source("src/routes/reset-password.tsx");

    expect(reset).toContain('htmlFor="new-password"');
    expect(reset).toContain('id="new-password"');
    expect(reset).toContain('autoComplete="new-password"');
  });

  it("provides skip navigation, visible focus and reduced motion", () => {
    const root = source("src/routes/__root.tsx");
    const css = source("src/styles.css");

    expect(root).toContain('href="#main-content"');
    expect(root).toContain('id="main-content"');
    expect(css).toContain(":focus-visible");
    expect(css).toContain("prefers-reduced-motion: reduce");
  });

  it("keeps task actions touch-friendly and gives Today clear states", () => {
    const taskCard = source("src/components/TaskCard.tsx");
    const today = source("src/routes/_authenticated/hoje.tsx");

    expect(taskCard).toContain("h-11 w-11");
    expect(today).toContain('role="status"');
    expect(today).toContain('role="alert"');
    expect(today).toContain("Adicionar tarefa");
    expect(today).toContain("Atrasadas");
    expect(today).toContain("Concluídas");
  });

  it("provides transparent PWA offline and update states", () => {
    const status = source("src/components/PwaStatus.tsx");
    const worker = source("public/sw.js");

    expect(status).toContain("Sem conexão");
    expect(status).toContain("Nova versão disponível");
    expect(worker).toContain('request.mode === "navigate"');
    expect(worker).not.toContain("supabase");
  });
});
