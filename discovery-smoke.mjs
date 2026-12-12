import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 860 } });
  const base = "http://127.0.0.1:3001";
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const board = page.waitForResponse((r) =>
    r.url().includes("/api/index?size="),
  );
  await page.goto(base + "/markets");
  const { rows } = await (await board).json();
  console.log(
    rows.length,
    rows.map((r) => r.symbol),
  );
  assert(rows.some((r) => r.sector === "Trending"));
  await page.getByLabel("Sector").selectOption("Trending");
  await page.locator("button.marketRow").first().click();
  await page.getByText("Liquidity history").click();
  await page.getByText("USDC out", { exact: true }).waitFor();
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    360,
  );
  const samples = await (await page.request.get(base + "/api/history")).json();
  assert(samples.length);
  const mint = Object.keys(samples[0].recovery)[0];
  await page.goto(base + "/markets/" + mint);
  await page.getByText(/First sample recorded|All \d+ readings/).waitFor();
  await page.route("**/api/history", (r) =>
    r.fulfill({
      json: [0, 1, 3].map((i) => ({
        sampled: Date.now() - i * 3600000,
        recovery: { [mint]: 0.92 + i * 0.01 },
      })),
    }),
  );
  await page.reload();
  await page.getByRole("img", { name: /Hourly/ }).waitFor();
  assert.equal(await page.locator("svg[role=img] line").count(), 1);
  await page.goto(base + "/markets");
  await page.getByText(/↓ 1.000 pp/).waitFor();
  assert.deepEqual(errors, []);
  console.log("Discovery checks passed");
} finally {
  await browser.close();
}
