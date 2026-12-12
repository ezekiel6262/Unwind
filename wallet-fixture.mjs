// Playwright-only network responses. No sample wallet route in the app.
import { readFileSync } from "node:fs";
export const wallet = "11111111111111111111111111111111";
export async function stubWallet(page) {
  const fixture = JSON.parse(
    readFileSync(
      new URL("./handoff/fixtures/example-wallet.json", import.meta.url),
    ),
  );
  const quotedAt = new Date().toISOString(),
    expiresAt = new Date(Date.now() + 30000).toISOString();
  for (const h of fixture.holdings)
    if (h.quote)
      Object.assign(h.quote, { quotedAt, expiresAt, pools: [wallet] });
  await page.route("**/api/portfolio/" + wallet, (r) =>
    r.fulfill({ json: { ...fixture, ...fixture.totals, wallet, quotedAt } }),
  );
  await page.route("**/api/liquidity/**", (r) =>
    r.fulfill({
      json: {
        quotes: new URL(r.request().url()).searchParams
          .getAll("amount")
          .map((n) => ({
            ...fixture.holdings[0].quote,
            proceeds: String((Number(n) / 1e9) * 149),
          })),
      },
    }),
  );
  await page.route("**/api/token/**", (r) =>
    r.fulfill({ json: { volume_usd: { h24: "150000" } } }),
  );
}
