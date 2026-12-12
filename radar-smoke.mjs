import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 850 } });
  const base = "http://127.0.0.1:" + (process.env.TEST_PORT || 3001);
  const mint = "So11111111111111111111111111111111111111112";
  let price = "100";
  await page.route("**/api/history", (r) =>
    r.fulfill({
      json: [0, 1].map((i) => ({
        sampled: Date.now() - 120000 - 3600000 * i,
        prices: { [mint]: i ? "100" : price },
        recovery: { [mint]: i ? 0.98 : 0.95 },
      })),
    }),
  );
  await page.route("**/api/index?*", (r) =>
    r.fulfill({
      json: {
        size: 10000,
        time: Date.now(),
        rows: [
          {
            mint,
            sector: "Network",
            name: "Solana",
            symbol: "SOL",
            status: "quoted",
            kept: 0.95,
            out: "9500",
            time: Date.now() - 29000,
          },
        ],
      },
    }),
  );
  await page.goto(base + "/markets");
  const card = page.locator("#radar");
  await card.getByText("Stable price, weaker exit").waitFor();
  await card.getByText(/\$300 less/).waitFor();
  await card.getByRole("link").click();
  await page.waitForURL("**/markets/" + mint);
  await card.getByText(/98.00% → 95.00%/).waitFor();
  await page.getByText(/Quote expired/).waitFor();
  assert.equal(await page.getByText("$9,500", { exact: true }).count(), 0);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    360,
  );
  price = "103";
  await page.reload();
  await card.getByText("No matching warning").waitFor();
  console.log("Radar browser checks passed");
} finally {
  await browser.close();
}
