import { defineConfig, devices } from "@playwright/test";
import { port as apiPort } from "./tests/fake-api.js";

const port = Number(process.env.TEST_PORT) || 3200;

// Runs the built site with the fake API, never with the real backend
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 3,
  // Long, because a busy computer is slow. These tests do not measure speed
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    // The Edge browser of Windows, so nothing has to be downloaded
    channel: "msedge",
    // Several windows sharing the graphics card freeze for seconds
    launchOptions: { args: ["--disable-gpu"] },
    locale: "en-GB",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "computer",
      use: {
        ...devices["Desktop Edge"],
        viewport: { width: 1240, height: 800 },
      },
    },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "msedge" } },
  ],
  webServer: [
    {
      command: "node tests/fake-api.js",
      url: `http://localhost:${apiPort}/api/v1/categories`,
      reuseExistingServer: true,
    },
    {
      command: `next start -p ${port}`,
      url: `http://localhost:${port}/sign-in`,
      env: { API_URL: `http://localhost:${apiPort}` },
      reuseExistingServer: false,
    },
  ],
});
