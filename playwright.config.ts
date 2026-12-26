import { defineConfig, devices } from "@playwright/test";

// Each port gets its own database, so two runs can go side by side.
const PORT = Number(process.env.E2E_PORT ?? 3100);
export const ADMIN = { email: "e2e@example.com", password: "e2e-only-password" };

// Runs the production build against its own freshly seeded database.
export default defineConfig({
  testDir: "tests/e2e",
  // The tests share one shop, so they run one at a time.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: devices["Pixel 7"] },
  ],
  webServer: {
    command: `rm -f .test/e2e-${PORT}.db && mkdir -p .test && npx prisma migrate deploy && npm run db:seed && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: `file:./.test/e2e-${PORT}.db`,
      APP_URL: `http://localhost:${PORT}`,
      ADMIN_EMAIL: ADMIN.email,
      ADMIN_PASSWORD: ADMIN.password,
      STRIPE_SECRET_KEY: "",
    },
  },
});
