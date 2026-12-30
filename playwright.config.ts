import { defineConfig, devices } from "@playwright/test";

/** Set BASE_URL to run the same checks against staging, production or a container. */
const remote = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: remote ?? "http://localhost:4329",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", testIgnore: /phone/, use: devices["Desktop Chrome"] },
    { name: "phone", testMatch: /pages|phone/, use: devices["Pixel 7"] },
    { name: "iphone", testMatch: /pages/, use: devices["iPhone 15"] },
  ],
  // --ignore-lock keeps the server in the foreground: Astro backgrounds it when an agent runs it.
  webServer: remote
    ? undefined
    : {
        command: "pnpm exec astro preview --port 4329 --ignore-lock",
        url: "http://localhost:4329",
        reuseExistingServer: false,
      },
});
