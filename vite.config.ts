import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const githubPages = process.env["GITHUB_ACTIONS"] === "true";

export default defineConfig({
  base: githubPages ? "/memomari/" : "/",
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
      spa: { enabled: true, maskPath: "/" },
    }),
    viteReact(),
  ],
});
