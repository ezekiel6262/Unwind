import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const host = "http://127.0.0.1:3001";
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(host + "/r#" + "a".repeat(64));
    await page.getByRole("button", { name: "Verify receipt" }).click();
    await page.locator(".red[role=alert]").waitFor();
    assert.match(
      await page.locator(".red[role=alert]").first().innerText(),
      /invalid, expired/,
    );
    await page.goto(host + "/app/" + process.env.AUDIT_WALLET + "?tab=receipt");
    await page.getByRole("button", { name: "Threshold" }).click();
    await page.getByLabel("Minimum USDC to prove").fill("1");
    await page.getByRole("button", { name: "Prepare fresh snapshot" }).click();
    await page
      .getByRole("button", { name: "Sign message with Phantom" })
      .waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      0,
    );
    console.log("Receipt checks passed", width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
