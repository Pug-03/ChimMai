import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Minimal `process` typing so the config compiles without @types/node.
declare const process: { env: Record<string, string | undefined> };

// Base path differs per host:
//  - GitHub Pages serves from a project subpath (https://<user>.github.io/<repo>/).
//    The Pages workflow runs in GitHub Actions, which sets GITHUB_REPOSITORY
//    ("owner/repo"), so the subpath follows the repo name even if it's renamed.
//  - Vercel, local builds and dev serve from the root, so assets resolve at "/".
const repo = process.env.GITHUB_ACTIONS ? process.env.GITHUB_REPOSITORY?.split("/")[1] : undefined;

export default defineConfig(({ command }) => ({
  base: command === "build" && repo ? `/${repo}/` : "/",
  plugins: [react(), tailwindcss()],
}));
