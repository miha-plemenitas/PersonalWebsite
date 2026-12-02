import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const baseURL = process.env.WEBSITE_BASE_URL ?? "http://127.0.0.1:3000";
const resultsDir = path.resolve(process.cwd(), "testing/results");

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [
    ["list"],
    ["junit", { outputFile: path.join(resultsDir, "junit.xml") }],
    ["allure-playwright", { resultsDir: path.join(resultsDir, "allure") }],
  ],
  outputDir: path.join(resultsDir, "playwright"),
  webServer: process.env.WEBSITE_BASE_URL
    ? undefined
    : {
        command: "npm run dev:test",
        url: baseURL,
        reuseExistingServer: false,
        timeout: 120_000,
        stdout: "ignore",
        stderr: "pipe",
      },
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    browserName: "chromium",
    headless: process.env.HEADED !== "true",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },
});
