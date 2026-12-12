import { stubWallet, wallet } from "./wallet-fixture.mjs";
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
  await stubWallet(page);
  for (const legacy of ["app/example", "app/example/tools/watch"]) {
    await page.goto(base + "/" + legacy);
    assert.equal(page.url(), base + "/app");
    await page.getByLabel("Solana address").waitFor();
  }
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
      const path = slug
        .replace("app?", "app/" + wallet + "?")
        .replace("app/example/", "app/" + wallet + "/");
      await page.goto(base + "/" + path);
      await page.waitForSelector("h1");
      if (slug === "app" || slug === "")
        assert.doesNotMatch(
          await page.locator("body").innerText(),
          /example wallet|253,000|116,685|TOKEN A\b/i,
        );
      if (slug.includes("tab="))
        await page
          .getByText(/holdings$/)
          .first()
          .waitFor();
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
  await page.getByLabel("Solana address").fill(wallet);
  await page.getByText("Analyse", { exact: true }).click();
  await page.getByText("$116,685", { exact: true }).first().waitFor();
  await page.locator(".holding a").first().click();
  await page.getByText("Liquidity fingerprint").waitFor();
  await page.getByRole("button", { name: "25%" }).click();
  await page.getByText(/25.0% of holding/).waitFor();
  await page.goto(base + "/app/" + wallet + "?tab=cash");
  await page.getByLabel("USDC needed").fill("10000");
  await page.getByRole("button", { name: "Refresh and review" }).click();
  await page
    .getByText(/USDC · /)
    .first()
    .waitFor();
  await page.goto(base + "/app/" + wallet + "?tab=whatif");
  await page.getByRole("button", { name: "Market panic" }).click();
  assert.equal(
    await page
      .getByRole("button", { name: "Market panic" })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page.goto(base + "/");
  await page.route("**/api/index?*", (r) =>
    r.fulfill({
      json: {
        rows: [
          {
            symbol: "SOL",
            time: Date.now(),
            out: "99.92",
            kept: 0.9992,
            status: "quoted",
          },
        ],
      },
    }),
  );
  await page.getByLabel("Sale size").selectOption("100");
  await page.getByRole("button", { name: "Get live quote" }).click();
  await page.getByText("$99.92").waitFor();
  await page.getByLabel("Sale size").selectOption("1000");
  assert.equal(await page.getByText("$99.92").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Smoke checks passed");
} finally {
  console.log(errors);
  await browser.close();
}
