import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      thresholds: {
        lines: 90,
        functions: 90,
        statements: 90,
        branches: 90,
      },
      include: [
        "app/components/**/*.{ts,tsx}",
        "app/station-demand/page.tsx",
      ],
      exclude: [
        "app/components/bar-graph.tsx",
        "app/components/map.tsx",
      ],
    },
  },
});