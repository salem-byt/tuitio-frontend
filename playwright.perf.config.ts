import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = process.env.PERF_BASE_URL ?? `http://127.0.0.1:${PORT}`;

/**
 * Playwright configuration for performance budget measurements (#123).
 * Unlike the dev-server config used by the memory tests, this runs the
 * production build (`pnpm build` first) so FCP/TTI reflect shipped bundles.
 */
export default defineConfig({
  testDir: "./e2e",
  testMatch: /performance\.spec\.ts/,
  outputDir: "perf-results/playwright",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: {
      args: ["--disable-dev-shm-usage"],
    },
  },
  webServer: process.env.PERF_BASE_URL
    ? undefined
    : {
        command: `pnpm exec next start -H 127.0.0.1 -p ${PORT}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
