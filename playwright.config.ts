import { defineConfig, devices } from "@playwright/test";

const at = process.env.BASE ?? "http://127.0.0.1:4173", chrome = process.env.CHROME, gl = { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], ...(chrome ? { executablePath: chrome } : {}) };
export default defineConfig({
  testDir: "./tests/e2e", reporter: "line", workers: 2, timeout: 45_000, expect: { timeout: 9_000 }, use: { baseURL: at, trace: "off" },
  webServer: process.env.BASE ? undefined : { command: "npm run build && npm run preview -- --host 127.0.0.1 --port 4173", url: at, reuseExistingServer: true, timeout: 120_000 },
  projects: [
    { name: "ordinateur", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions: gl } },
    { name: "mobile", use: { ...devices["Pixel 7"], launchOptions: gl } },
    { name: "mouvement-reduit", use: { ...devices["Desktop Chrome"], reducedMotion: "reduce", launchOptions: gl } },
    ...(process.env.AUTRES ? [{ name: "firefox", use: { ...devices["Desktop Firefox"], launchOptions: { executablePath: process.env.FIREFOX } } }, { name: "webkit", use: { ...devices["Desktop Safari"], launchOptions: { executablePath: process.env.WEBKIT } } }] : []),
  ],
});
