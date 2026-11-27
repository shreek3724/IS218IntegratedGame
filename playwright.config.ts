import { defineConfig } from "@playwright/test";
import { pagesBase } from "./pages-base.js";

const origin = "http://127.0.0.1:4173";
const deployedURL = process.env.PLAYWRIGHT_BASE_URL;
const baseURL =
  deployedURL ?? `${origin}${pagesBase(process.env.PAGES_BASE_PATH)}/`;

export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH },
  },
  webServer: deployedURL
    ? undefined
    : {
        command: "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
        url: baseURL,
      },
});
