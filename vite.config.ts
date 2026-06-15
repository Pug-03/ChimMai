import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Minimal `process` typing so the config compiles without @types/node.
declare const process: { env: Record<string, string | undefined> };

// Base path differs per host:
//  - GitHub Pages serves from a project subpath (https://<user>.github.io/OBEC_DurianSense/)
//  - Vercel (and dev) serve from the root, so assets must resolve at "/".
// Vercel sets VERCEL=1 during its build, so detect it and stay at root there.
export default defineConfig(({ command }) => ({
  base: !process.env.VERCEL && command === "build" ? "/OBEC_DurianSense/" : "/",
  plugins: [react(), tailwindcss()],
}));
