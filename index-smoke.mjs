import { stubWallet, wallet } from "./wallet-fixture.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
const base = "http://127.0.0.1:" + (process.env.TEST_PORT || 3001);
const errors = [];
page.on("pageerror", (err) => errors.push(err.message));
page.setDefaultTimeout(35000);
try {
  await page.goto(base + "/markets");
  const rows = page.locator("button.marketRow");
  await rows.first().waitFor();
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 980 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      0,
    );
    if (process.env.SCREENSHOTS && [390, 1440].includes(width))
      await page.screenshot({
        path: "screens/index" + width + ".png",
        fullPage: true,
      });
  }
  await page.getByLabel("Search token or mint").fill("bonk");
  assert.equal(await rows.count(), 1);
  await rows.first().click();
  await page.getByText("Check round trip").waitFor();
  await page.getByLabel("Search token or mint").fill("");
  await page.getByLabel("Sector").selectOption("Stocks");
  assert.equal(await rows.count(), 1);
  await page.getByLabel("Sector").selectOption("All");
  for (const [label, n] of [
    ["$100", 100],
    ["$1k", 1000],
    ["$100k", 100000],
    ["$1M", 1000000],
  ]) {
    const resp = page.waitForResponse((r) =>
      r.url().endsWith("/api/index?size=" + n),
    );
    await page.getByRole("button", { name: label, exact: true }).click();
    const data = await (await resp).json();
    console.log(
      n,
      data.rows?.map((r) => r.symbol + ":" + (r.kept?.toFixed(4) ?? r.status)),
    );
    assert.equal(data.size, n);
    assert(data.rows.some((r) => r.status === "quoted"));
    await rows.first().waitFor();
  }
  await stubWallet(page);
  await page.goto(base + "/app/" + wallet + "/tools/ghost");
  await page.getByLabel(/Cost basis/).fill("10000");
  const download = page.waitForEvent("download");
  await page.getByText("Share or download PNG").click();
  assert.equal((await download).suggestedFilename(), "unwind-ghost-gains.png");
  await page.goto(base + "/app/" + wallet + "/tools/crowded");
  await page.getByText("Reverse sale order").click();
  await page.getByText("Estimated extra loss on these sales").waitFor();
  await page.getByText("Connect wallet", { exact: true }).click();
  await page.getByRole("dialog").waitFor();
  assert.deepEqual(errors, []);
  console.log("Index checks passed");
} finally {
  await browser.close();
}
