import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT) || 8123;

export default defineConfig({
  testDir: "tests",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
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
    { name: "tv-speed", testMatch: /tests\/speed\/.*\.spec\.mjs$/, use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: `node tools/serve.mjs`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT) },
  },
});
