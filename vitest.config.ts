import { defineConfig } from "vitest/config";

// Unit tests for pure logic in src/lib. Browser flows are covered by the
// Playwright smoke test (`npm run test:smoke`).
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
