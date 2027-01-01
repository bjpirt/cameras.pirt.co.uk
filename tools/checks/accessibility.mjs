// Opens every built page in Chrome and runs axe's WCAG A and AA rules. Contrast is checked
// in both colour schemes, and the rules that depend on layout run again at phone width.
// Also fails if a page scrolls sideways on a phone or throws a script error.
// Run `npm run build` first; needs Chrome.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright-core";

const SITE = path.resolve("_site");
const WORKERS = 4;
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const DESKTOP = { width: 1280, height: 900 };
const PHONE = { width: 360, height: 800 };
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };

const server = http.createServer((request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = path.join(SITE, decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : "");
  if (!file.startsWith(SITE) || !fs.existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  response.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const urls = fs
  .readdirSync(SITE, { recursive: true })
  // A guide's print page repeats the chapters, which are checked on their own.
  .filter((file) => file.endsWith("index.html") && !file.endsWith("print/index.html"))
  .map((file) => `/${file.slice(0, -"index.html".length)}`)
  .sort();
const queue = [...urls];
const problems = [];

const browser = await chromium.launch({ channel: "chrome" });
async function check(page, url, view, configure) {
  const { violations } = await configure(new AxeBuilder({ page })).analyze();
  for (const { id, help, nodes } of violations) {
    const where = nodes.slice(0, 5).map((node) => `      ${node.target.join(" ")}`);
    problems.push(`${url} (${view}): ${help} [${id}]\n${where.join("\n")}`);
  }
}

async function worker() {
  const context = await browser.newContext({ colorScheme: "light", viewport: DESKTOP });
  const page = await context.newPage();
  let url;
  page.on("pageerror", (error) => problems.push(`${url}: script error: ${error.message}`));
  while ((url = queue.shift())) {
    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize(DESKTOP);
    await page.goto(origin + url);
    await check(page, url, "light", (axe) => axe.withTags(WCAG));

    await page.emulateMedia({ colorScheme: "dark" });
    await check(page, url, "dark", (axe) => axe.withRules(["color-contrast", "link-in-text-block"]));

    await page.setViewportSize(PHONE);
    await check(page, url, "phone", (axe) => axe.withRules(["scrollable-region-focusable", "target-size"]));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) problems.push(`${url} (phone): page scrolls sideways by ${overflow} px`);
  }
}

try {
  await Promise.all(Array.from({ length: WORKERS }, worker));
} finally {
  await browser.close();
  server.close();
}

console.log(`Checked ${urls.length} pages in light, dark and phone views.`);
if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):\n${problems.sort().map((problem) => `  ${problem}`).join("\n")}`);
  process.exitCode = 1;
}
