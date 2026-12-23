import { defineConfig, devices } from "@playwright/test";
import { cpus } from "node:os";

const PORT = Number(process.env.PORT) || 8123;

export default defineConfig({
  testDir: "tests",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  // Each game test runs a TV and 2–3 phones, all drawing without a GPU. At most 3,
  // so the computer stays usable while they run (6 maxed out a 20-core machine). WORKERS=6 npm test is quicker. CI has 4 cores.
  workers: process.env.CI ? 2 : Number(process.env.WORKERS) || Math.min(3, Math.max(1, Math.floor(cpus().length / 4))),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  outputDir: "test-results",
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // no real sound card in CI; autoplay lets the Web Audio kit run without a tap
    launchOptions: { args: ["--autoplay-policy=no-user-gesture-required", "--mute-audio"] },
  },
  projects: [
    { name: "e2e", testMatch: /tests\/(games|site)\/.*\.spec\.mjs$/, use: { ...devices["Desktop Chrome"] } },
    { name: "visual", testMatch: /tests\/visual\/.*\.spec\.mjs$/, use: { ...devices["Desktop Chrome"] } },
    // no Playwright trace here: it snapshots the whole TV page on every relayed phone message, on the throttled CPU,
    // which measured the test tool rather than the game
    { name: "tv-speed", testMatch: /tests\/speed\/.*\.spec\.mjs$/, use: { ...devices["Desktop Chrome"], trace: "off" } },
  ],
  webServer: {
    command: `node tools/serve.mjs`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT) },
  },
});
