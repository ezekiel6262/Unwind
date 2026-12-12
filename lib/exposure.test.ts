import { it, expect, vi, afterEach } from "vitest";
import { exposure } from "./exposure";
import sample from "../handoff/fixtures/example-wallet.json";
import type { Holding } from "../handoff/logic/types";
import { SOL, USDC } from "./address";
import { POST } from "../app/api/route-test/route";
afterEach(() => vi.unstubAllGlobals());
it("counts split and repeated routes once, excluding already-held USDC", () => {
  const holdings = structuredClone(sample.holdings) as Holding[];
  holdings[0].quote!.pools = ["A", "B", "A"];
  holdings[2].quote!.pools = ["B", "A"];
  holdings[3].quote!.pools = ["C"];
  const result = exposure(holdings);
  expect(result.affected).toBe("82445");
  expect(result.share).toBeCloseTo(82445 / 101685);
  expect(result.groups[0][1]).toHaveLength(2);
});
it("does not equate venues with shared pools", () => {
  expect(exposure(sample.holdings as Holding[]).share).toBe(0);
  expect(exposure(sample.holdings as Holding[], true).share).toBeGreaterThan(0);
});
it.each([200, 400, 503])(
  "compares venue exclusions with response %i",
  async (status) => {
    vi.stubGlobal("fetch", async (url: string) => {
      const exclude = new URL(url).searchParams.get("excludeDexes");
      if (exclude && status !== 200)
        return Response.json({ errorCode: "NO_ROUTES_FOUND" }, { status });
      return Response.json({
        outAmount: exclude ? "9000000" : "10000000",
        priceImpactPct: 0,
        routePlan: [
          {
            swapInfo: {
              label: exclude ? "Orca" : "Raydium",
              outputMint: USDC,
              ammKey: "A",
            },
          },
        ],
      });
    });
    const res = await POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({
          mint: SOL,
          amount: "100000000",
          venue: "Raydium",
        }),
      }),
    );
    expect(res.status).toBe(status === 503 ? 503 : 200);
    const result = await res.json();
    if (status === 400) expect(result.alternative).toBeNull();
    if (status === 200) expect(result.alternative.proceeds).toBe("9");
  },
);
