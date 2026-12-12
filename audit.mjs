const base = "http://127.0.0.1:" + (process.env.TEST_PORT || 3001);
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(30000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  const addr = process.env.AUDIT_WALLET;
  assert.match(addr || "", /^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
  await page.goto(base + "/app/" + addr);
  await page.getByText("Holdings quoted").waitFor();
  await page.locator(".holding a").first().click();
  await page.getByText("Liquidity fingerprint").waitFor();
  console.log("Curve loaded");
  await page.locator(".mobilebar a").last().click();
  await page.getByText("Is my exit crowded?", { exact: false }).click();
  await page.getByRole("button", { name: /Compare without/ }).click();
  await page.getByText("Best current quote").waitFor();
  console.log("Live exclusion test passed");
  await page.locator(".mobilebar a").last().click();
  await page.getByText(/How long could an exit take/).click();
  await page.getByText(/reported 24h volume/).waitFor();
  console.log("Live volume passed");
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const t of ["whatif", "cash", "receipt", "more"]) {
    await page.locator('.tabs a[href$="tab=' + t + '"]').click();
    await page.waitForURL("**tab=" + t);
    assert(!/NaN|Infinity/.test(await page.locator("main").innerText()));
  }
  assert.deepEqual(errors, []);
} catch (e) {
  console.log((await page.locator("body").innerText()).slice(-850));
  throw e;
} finally {
  await browser.close();
}
