import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await b.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const base = "http://127.0.0.1:3001/app/";
  const wallet = process.env.AUDIT_WALLET;
  const tokenFile = process.env.TRIAL_FILE;
  if (wallet && tokenFile) {
    await page.addInitScript(
      ({ wallet, token }) =>
        localStorage.setItem("uw.monitor." + wallet, token),
      { wallet, token: fs.readFileSync(tokenFile, "utf8") },
    );
  }
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 870 });
    await page.goto(base + (wallet || "example") + "/tools/watch");
    await page.getByText("Scheduled liquidity history").waitFor();
    await page.getByRole("img", { name: /Reference value/ }).waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      0,
    );
    if (wallet) {
      await page.getByRole("slider").first().fill("72");
      await page.getByText("Save rules", { exact: true }).click();
      await page.getByText("Rules saved for the next check.").waitFor();
      await page.reload();
      await page.getByText("72 / 100", { exact: true }).waitFor();
    }
    console.log("Guardian layout passed", width);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
