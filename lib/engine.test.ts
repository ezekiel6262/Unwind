import { describe, it, expect, vi, afterEach } from "vitest";
import { portfolio, totals } from "./engine";
import { SOL, USDC, valid } from "./address";
import type { Holding } from "../handoff/logic/types";
import sample from "../handoff/fixtures/example-wallet.json";
import { GET } from "../app/api/portfolio/[address]/route";
const accounts = (
  mint: string,
  amount: string,
  decimals = 6,
  state = "initialized",
) => ({
  account: {
    data: {
      parsed: { info: { mint, state, tokenAmount: { amount, decimals } } },
    },
  },
});
function mock(tokens: unknown[], balance = 0, status = 200) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, opts: RequestInit) => {
      if (opts.body) {
        const { method, params } = JSON.parse(String(opts.body));
        return Response.json({
          result: {
            value:
              method === "getAccountInfo"
                ? {
                    lamports: balance,
                    owner: "11111111111111111111111111111111",
                  }
                : params[1].programId.startsWith("Tokenkeg")
                  ? tokens
                  : [],
          },
        });
      }
      if (url.includes("coingecko"))
        return Response.json({ [SOL]: { usd: 100 }, [USDC]: { usd: 1 } });
      return status === 200
        ? Response.json({
            outAmount: "95000000",
            priceImpactPct: "0.05",
            routePlan: [],
          })
        : Response.json({ errorCode: "COULD_NOT_FIND_ANY_ROUTE" }, { status });
    }),
  );
}
afterEach(() => vi.unstubAllGlobals());
describe("market assessment", () => {
  it("reconciles the supplied wallet", () => {
    const p = totals("sample", sample.holdings as Holding[]);
    expect(p.quotedValue).toBe("116685");
    expect(p.liquidityGap).toBe("128315");
    expect(p.unquotedValue).toBe("8000");
    expect(Math.round(p.score)).toBe(48);
  });
  it("rejects invalid base58 before contacting providers", async () => {
    expect(valid("1".repeat(33))).toBe(false);
    expect(valid(USDC)).toBe(true);
    mock([]);
    expect(
      (
        await GET(new Request("http://localhost"), {
          params: Promise.resolve({ address: "bad" }),
        })
      ).status,
    ).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("keeps integers beyond safe number range exact", async () => {
    mock([accounts(USDC, "9007199254740993"), accounts(USDC, "4")]);
    const p = await portfolio(SOL);
    expect(p.quotedValue).toBe("9007199254.740997");
    expect(p.score).toBe(100);
  });
  it("aggregates native and wrapped amounts once", async () => {
    mock([accounts(SOL, "500000000", 9)], 500000000);
    const p = await portfolio(USDC);
    expect(p.holdings.length).toBe(1);
    expect(p.score).toBe(95);
  });
  it.each([400, 503])(
    "separates route and provider outcomes %i",
    async (code) => {
      mock([accounts(USDC, "100000000")], 1000000000, code);
      const p = await portfolio(USDC);
      expect(p.coverage).toBe(0.5);
      expect(p.liquidityGap).toBe("0");
      expect(p.holdings.find((h) => h.mint === SOL)?.status).toBe(
        code === 400 ? "no_route" : "provider_failure",
      );
    },
  );
  it("flags restricted balances", async () => {
    mock([accounts(USDC, "1000000", 6, "frozen")]);
    expect((await portfolio(SOL)).holdings[0].status).toBe("restricted");
  });
  it("leaves empty wallets empty", async () => {
    mock([]);
    expect((await portfolio(SOL)).holdings).toEqual([]);
  });
});
it("retries a throttled Jupiter request once", async () => {
  const { quote } = await import("./engine");
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(null, { status: 429, headers: { "retry-after": "0" } }),
    )
    .mockResolvedValueOnce(
      Response.json({ outAmount: "1250000", priceImpactPct: 0, routePlan: [] }),
    );
  vi.stubGlobal("fetch", fetcher);
  expect((await quote(SOL, "1000000")).proceeds).toBe("1.25");
  expect(fetcher).toHaveBeenCalledTimes(2);
});
