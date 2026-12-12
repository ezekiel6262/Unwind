const base = "http://127.0.0.1:" + (process.env.TEST_PORT || 3001);
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (err) => errors.push(err.message));
page.setDefaultTimeout(5500);
try {
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 930 });
    for (const slug of [
      "",
      "app",
      "app?tab=why",
      "app?tab=whatif",
      "app?tab=cash",
      "method",
      ...(width === 390
        ? [
            "app?tab=exit",
            "app?tab=receipt",
            "app?tab=more",
            ...[
              "ghost",
              "runway",
              "tenk",
              "crowded",
              "emergency",
              "check",
              "watch",
              "unlock",
              "api",
            ].map((s) => "app/example/tools/" + s),
          ]
        : []),
    ]) {
      await page.goto(base + "/" + slug);
      await page.waitForSelector("h1");
      if (slug === "app")
        await page.getByText("$116,685", { exact: true }).first().waitFor();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow) errors.push([width, slug, overflow]);
      if (process.env.SCREENSHOTS && ["", "app", "app?tab=why"].includes(slug))
        await page.screenshot({
          path:
            "screens/" +
            (slug.replace("?tab=", "-") || "home") +
            width +
            ".png",
          animations: "disabled",
          fullPage: slug === "app",
        });
    }
  }
  await page.goto(base + "/app");
  await page.getByLabel("Solana address").fill("invalid");
  await page.getByText("Analyse", { exact: true }).click();
  await page.getByRole("alert").filter({ hasText: "valid Solana" }).waitFor();
  await page.locator(".holding a").first().click();
  await page.getByText("Liquidity fingerprint").waitFor();
  await page.getByRole("button", { name: "25%" }).click();
  await page.getByText(/25.0% of holding/).waitFor();
  await page.goto(base + "/app?tab=cash");
  await page.getByRole("button", { name: "Review example" }).click();
  await page
    .getByText(/USDC · /)
    .first()
    .waitFor();
  await page.goto(base + "/app?tab=whatif");
  await page.getByRole("button", { name: "Market panic" }).click();
  assert.equal(
    await page
      .getByRole("button", { name: "Market panic" })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page.goto(base + "/");
  await page.getByRole("button", { name: "All of it" }).click();
  await page.getByText("31.2%", { exact: true }).first().waitFor();
  assert.deepEqual(errors, []);
  console.log("Smoke checks passed");
} finally {
  console.log(errors);
  await browser.close();
}
