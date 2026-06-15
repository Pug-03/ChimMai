import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Served from a GitHub Pages project subpath in production
// (https://<user>.github.io/OBEC_DurianSense/); root in dev.
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/OBEC_DurianSense/" : "/",
  plugins: [react(), tailwindcss()],
}));
