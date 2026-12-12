import Decimal from "decimal.js";
import { z } from "zod";
import type { Holding, PortfolioAssessment } from "../handoff/logic/types";
import { SOL, USDC, valid } from "./address";
const D = Decimal.clone({ precision: 50 });
const address = z.string().refine(valid);
const integer = z.string().regex(/^\d{1,20}$/);
const account = z.object({
  account: z.object({
    data: z.object({
      parsed: z.object({
        info: z.object({
          mint: address,
          state: z.string(),
          tokenAmount: z.object({
            amount: integer,
            decimals: z.number().int().min(0).max(255),
          }),
        }),
      }),
    }),
  }),
});
const programs = [
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
];
async function request(
  url: string,
  opts: RequestInit = {},
  retry = true,
): Promise<any> {
  const res = await fetch(url, {
    ...opts,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (retry && res.status === 429 && url.startsWith("https://api.jup.ag/")) {
    const reset = Number(res.headers.get("x-ratelimit-reset")) * 1000;
    const wait =
      reset > Date.now()
        ? reset - Date.now()
        : Number(res.headers.get("retry-after") ?? 1) * 1000;
    if (wait >= 0 && wait <= 11000) {
      await res.body?.cancel();
      await new Promise((resolve) => setTimeout(resolve, wait + 250));
      return request(url, opts, false);
    }
  }
  const body = await res.json();
  if (!res.ok) {
    if (
      res.status === 400 &&
      [
        "COULD_NOT_FIND_ANY_ROUTE",
        "NO_ROUTES_FOUND",
        "TOKEN_NOT_TRADABLE",
      ].includes(body.errorCode)
    )
      throw Error("no_route");
    throw Error("provider_failure");
  }
  return body;
}
async function rpc(method: string, params: unknown[]) {
  const data = await request(
    process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method, params, jsonrpc: "2.0", id: 1 }),
    },
  );
  return data.result.value;
}
async function balances(wallet: string) {
  const [info, ...sets] = await Promise.all([
    rpc("getAccountInfo", [wallet, { encoding: "jsonParsed" }]),
    ...programs.map((programId) =>
      rpc("getTokenAccountsByOwner", [
        wallet,
        { programId },
        { encoding: "jsonParsed" },
      ]),
    ),
  ]);
  const map = new Map<string, Holding>();
  function add(mint: string, raw: bigint, decimals: number, frozen = false) {
    if (!raw) return;
    const old = map.get(mint);
    map.set(mint, {
      mint,
      symbol:
        mint === SOL
          ? "SOL"
          : mint === USDC
            ? "USDC"
            : mint.slice(0, 5) + "…" + mint.slice(-4),
      decimals,
      rawAmount: String(BigInt(old?.rawAmount || 0) + raw),
      referencePrice: null,
      marketValue: null,
      status:
        frozen || old?.status === "restricted"
          ? "restricted"
          : "insufficient_data",
      isStable: mint === USDC,
    });
  }
  if (info?.data?.parsed?.type === "mint") return null;
  if (info && info.owner === "11111111111111111111111111111111")
    add(SOL, BigInt(z.number().int().nonnegative().parse(info.lamports)), 9);
  for (const a of account.array().parse(sets.flat())) {
    const { mint, state, tokenAmount: t } = a.account.data.parsed.info;
    add(mint, BigInt(t.amount), t.decimals, state === "frozen");
  }
  return [...map.values()];
}
const cgKey = process.env.COINGECKO_PRO_KEY;
export async function gecko(path: string) {
  const demo = process.env.COINGECKO_DEMO_KEY;
  return request(
    "https://" + (cgKey ? "pro-api" : "api") + ".coingecko.com/api/v3/" + path,
    {
      headers: cgKey
        ? { "x-cg-pro-api-key": cgKey }
        : demo
          ? { "x-cg-demo-api-key": demo }
          : {},
    },
  );
}
const priceSchema = z.record(
  z.string(),
  z.object({
    usd: z.number().positive().nullish(),
    last_updated_at: z.number().nullish(),
  }),
);
async function price(batch: Holding[]) {
  try {
    const prices = priceSchema.parse(
      await gecko(
        "simple/token_price/solana?contract_addresses=" +
          batch.map((h) => h.mint).join(",") +
          "&vs_currencies=usd&include_last_updated_at=true",
      ),
    );
    const missing = batch.filter((h) => !prices[h.mint]?.usd);
    if (missing.length) {
      const extra = await gecko(
        "onchain/simple/networks/solana/token_price/" +
          missing.map((h) => h.mint).join(","),
      ).catch(() => null);
      for (const h of missing) {
        if (!extra?.data?.attributes?.token_prices && h.status !== "restricted")
          h.status = "provider_failure";
        const usd = extra?.data?.attributes?.token_prices?.[h.mint];
        if (Number(usd) > 0 && Number.isFinite(Number(usd)))
          prices[h.mint] = { usd };
      }
    }
    for (const h of batch) {
      const p = prices[h.mint];
      if (!p?.usd) continue;
      h.referencePrice = new D(p.usd).toFixed();
      h.marketValue = new D(h.rawAmount)
        .div(new D(10).pow(h.decimals))
        .mul(p.usd)
        .toFixed();
      if (
        h.status !== "restricted" &&
        p.last_updated_at &&
        Date.now() - p.last_updated_at * 1000 > 300000
      )
        h.status = "stale_price";
    }
  } catch {
    for (const h of batch)
      if (h.status !== "restricted") h.status = "provider_failure";
  }
}
const swap = z.object({
  outAmount: integer,
  priceImpactPct: z.coerce.number(),
  routePlan: z.array(
    z.object({
      swapInfo: z.object({
        label: z.string().nullish(),
        outputMint: address,
        ammKey: z.string(),
      }),
    }),
  ),
});
export async function quote(
  mint: string,
  amount: string,
  output = USDC,
  excludeDexes?: string,
) {
  const time = Date.now();
  const key = process.env.JUPITER_API_KEY;
  const data =
    mint === output
      ? { outAmount: amount, priceImpactPct: 0, routePlan: [] }
      : swap.parse(
          await request(
            "https://api.jup.ag/swap/v1/quote?" +
              new URLSearchParams({
                inputMint: mint,
                outputMint: output,
                amount,
                slippageBps: "50",
                swapMode: "ExactIn",
                ...(excludeDexes ? { excludeDexes } : {}),
              }),
            { headers: key ? { "x-api-key": key } : {} },
          ),
        );
  if (!BigInt(data.outAmount)) throw Error("no_route");
  return {
    raw: data.outAmount,
    proceeds: new D(data.outAmount).div(1e6).toFixed(),
    priceImpactPct: data.priceImpactPct * 100,
    route: [mint, ...data.routePlan.map((r) => r.swapInfo.outputMint)].map(
      (m) => (m === USDC ? "USDC" : m === SOL ? "SOL" : m.slice(0, 6)),
    ),
    venues: data.routePlan.map((r) => r.swapInfo.label || "Unknown"),
    pools: data.routePlan.map((r) => r.swapInfo.ammKey),
    quotedAt: new Date(time).toISOString(),
    expiresAt: new Date(time + 30000).toISOString(),
  };
}
export function totals(
  wallet: string,
  holdings: Holding[],
): PortfolioAssessment {
  let market = new D(0),
    covered = new D(0),
    out = new D(0),
    time = Date.now();
  for (const h of holdings) {
    market = market.plus(h.marketValue || 0);
    if (h.status === "quoted" && h.quote && h.marketValue) {
      covered = covered.plus(h.marketValue);
      out = out.plus(h.quote.proceeds);
      time = Math.min(time, Date.parse(h.quote.quotedAt));
    }
  }
  return {
    wallet,
    holdings,
    settlement: "USDC",
    marketValueTotal: market.toFixed(),
    coveredMarketValue: covered.toFixed(),
    quotedValue: out.toFixed(),
    liquidityGap: covered.minus(out).toFixed(),
    unquotedValue: market.minus(covered).toFixed(),
    score: covered.gt(0)
      ? Math.min(100, out.div(covered).times(100).toNumber())
      : 0,
    coverage: market.gt(0) ? covered.div(market).toNumber() : 0,
    sequential: false,
    quotedAt: new Date(time).toISOString(),
  };
}
export async function portfolio(wallet: string) {
  const all = await balances(wallet);
  if (!all) return { ...totals(wallet, []), isMint: true };
  for (let i = 0; i < Math.min(100, all.length); i += 25)
    await price(all.slice(i, i + 25));
  for (const h of all.slice(100)) {
    if (h.status !== "restricted") h.status = "unsupported";
    h.warnings = ["Price-check limit of 100 holdings reached"];
  }
  all.sort((a, b) => Number(b.marketValue) - Number(a.marketValue));
  const eligible = all.filter(
    (h) => h.marketValue && h.status === "insufficient_data",
  );
  for (const h of eligible.slice(24)) {
    h.status = "unsupported";
    h.warnings = ["Quote limit of 24 holdings reached"];
  }
  for (let i = 0; i < Math.min(24, eligible.length); i += 4)
    await Promise.all(
      eligible.slice(i, i + 4).map(async (h) => {
        try {
          h.quote = await quote(h.mint, h.rawAmount);
          h.status = "quoted";
        } catch (e) {
          h.status =
            e instanceof Error && e.message === "no_route"
              ? "no_route"
              : "provider_failure";
        }
      }),
    );
  return totals(wallet, all);
}
export async function details(mint: string) {
  const data = await gecko("onchain/networks/solana/tokens/" + mint);
  return z
    .object({
      symbol: z.string(),
      decimals: z.number(),
      price_usd: z.string().nullable(),
      total_reserve_in_usd: z.string().nullable(),
      volume_usd: z.object({ h24: z.string().nullable() }),
    })
    .parse(data.data.attributes);
}
const hits = new Map<string, number[]>();
export function limited(req: Request) {
  const ip = req.headers.get("x-real-ip") || "local";
  const times = (hits.get(ip) || []).filter((t) => Date.now() - t < 60000);
  if (times.length >= 20) return true;
  if (hits.size > 5000) hits.clear();
  hits.set(ip, [...times, Date.now()]);
  return false;
}
