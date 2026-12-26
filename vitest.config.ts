import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    globalSetup: "tests/unit/global-setup.ts",
    // All files share one throwaway database, so run them one after another.
    fileParallelism: false,
    env: {
      DATABASE_URL: "file:./.test/unit.db",
      STRIPE_SECRET_KEY: "",
      STRIPE_WEBHOOK_SECRET: "",
    },
  },
});
