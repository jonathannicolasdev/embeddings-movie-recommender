// Takes the README screenshots from the real app, using your installed Google Chrome.
// Run from the web folder:
//   npm install --no-save playwright-core
//   node take-screenshots.mjs
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = fileURLToPath(new URL("../screenshots/", import.meta.url));
await mkdir(out, { recursive: true });

const server = await createServer({ root, logLevel: "error" });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({
    viewport: { width: 1360, height: 860 },
    deviceScaleFactor: 2,
  });

  const save = async (name, options = {}) => {
    await page.mouse.move(0, 0);
    await page.waitForTimeout(1200); // let the stars finish moving
    await page.screenshot({ path: out + name, ...options });
    console.log("Saved screenshots/" + name);
  };

  console.log("Loading the model (about 30 MB)...");
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator(".results li").first().waitFor({ timeout: 180_000 });

  await page.selectOption("#movie", { label: "The Godfather" });
  await save("pick-a-movie.png");
  const names = await page.locator(".results strong").allInnerTexts();
  const scores = await page.locator(".results .score").allInnerTexts();
  console.log("Closest to The Godfather:", names.map((n, i) => `${n} ${scores[i]}`).join(", "));

  await page.fill("#idea", "Robots who start to feel human");
  await page.locator("form button").click();
  await page.getByText("Closest to your idea").waitFor();
  await page.evaluate(() => document.activeElement?.blur());
  await save("describe-a-story.png");

  await page.setViewportSize({ width: 390, height: 844 });
  await save("phone.png", { fullPage: true });
} finally {
  await browser?.close();
  await server.close();
}
