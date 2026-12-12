import { gecko, quote, limited } from "../../../lib/engine";
import {
  basket,
  freshRows,
  sizes,
  position,
  type Row,
  type Board,
} from "../../../lib/market";
import Decimal from "decimal.js";
import { z } from "zod";
import { valid, USDC } from "../../../lib/address";
const token = z.object({
  address: z.string(),
  symbol: z.string().optional(),
  name: z.string().optional(),
  decimals: z.number().int().min(0).max(18),
  price_usd: z.string().regex(/^\d+(\.\d+)?$/),
  image_url: z.string().nullish(),
  market_cap_usd: z.string().nullish(),
  volume_usd: z.object({ h24: z.string().nullish() }).nullish(),
});
let trending: { until: number; assets: typeof basket } | undefined;
async function discover() {
  if (trending && trending.until > Date.now()) return trending.assets;
  const assets = [...basket];
  try {
    const data = await gecko(
      "onchain/networks/solana/trending_pools?include=base_token",
    );
    for (const pool of data.data) {
      const t = data.included.find(
        (v: any) => v.id === pool.relationships?.base_token?.data?.id,
      )?.attributes;
      if (
        !t ||
        !valid(t.address) ||
        t.address === USDC ||
        assets.some((a) => a.mint === t.address) ||
        !/^[a-z0-9._$-]{1,14}$/i.test(t.symbol || "") ||
        !(Number(pool.attributes.reserve_in_usd) >= 50000)
      )
        continue;
      assets.push({
        mint: t.address,
        symbol: t.symbol,
        name: String(t.name || t.symbol).slice(0, 60),
        sector: "Trending",
      });
      if (assets.length === basket.length + 4) break;
    }
    trending = { assets, until: Date.now() + 900000 };
  } catch {}
  return assets;
}
async function metadata(assets: typeof basket) {
  const data = await gecko(
    "onchain/networks/solana/tokens/multi/" +
      assets.map((t) => t.mint).join(","),
  );
  const byMint = new Map<string, z.infer<typeof token>>();
  for (const item of data.data) {
    const row = token.safeParse(item.attributes);
    if (row.success) byMint.set(row.data.address, row.data);
  }
  if (!byMint.size) throw Error("missing prices");
  return { byMint, assets };
}
let prices: { until: number; value: ReturnType<typeof metadata> } | undefined;
async function build(size: number, mint?: string): Promise<Board> {
  const single = mint
    ? [{ mint, name: mint, symbol: mint.slice(0, 6), sector: "Solana" }]
    : undefined;
  if (!single && (!prices || prices.until < Date.now()))
    prices = { until: Date.now() + 45000, value: discover().then(metadata) };
  const { byMint: info, assets } = single
    ? await metadata(single)
    : await prices!.value.catch((e) => {
        prices = undefined;
        throw e;
      });
  async function run(asset: (typeof basket)[number]): Promise<Row> {
    const t = info.get(asset.mint);
    if (!t || !(Number(t.price_usd) > 0))
      return { ...asset, status: "no_price" };
    if (single)
      asset = basket.find((b) => b.mint === asset.mint) ?? {
        ...asset,
        name: t.name || asset.name,
        symbol: t.symbol || asset.symbol,
      };
    const base = {
      ...asset,
      price: t.price_usd,
      logo: t.image_url?.startsWith("https://coin-images.coingecko.com/")
        ? t.image_url
        : undefined,
      volume: t.volume_usd?.h24 ?? undefined,
      cap: t.market_cap_usd ?? undefined,
    };
    try {
      const { amount, quantity, reference } = position(
        size,
        t.price_usd,
        t.decimals,
      );
      const q = await quote(asset.mint, amount);
      if (Date.parse(q.expiresAt) <= Date.now())
        return { ...base, status: "expired" };
      return {
        ...base,
        quantity,
        reference,
        time: Date.parse(q.quotedAt),
        out: q.proceeds,
        venues: q.venues,
        kept: new Decimal(q.proceeds).div(reference).toNumber(),
        status: "quoted",
      };
    } catch (e) {
      return {
        ...base,
        status:
          e instanceof Error && e.message === "no_route"
            ? "no_route"
            : "unavailable",
      };
    }
  }
  const rows: Row[] = [];
  for (let i = 0; i < assets.length; i += 4)
    rows.push(...(await Promise.all(assets.slice(i, i + 4).map(run))));
  const fresh = freshRows(rows, Date.now());
  return {
    size,
    rows: fresh,
    time: Math.min(Date.now(), ...fresh.map((r) => r.time ?? Date.now())),
  };
}
const flights = new Map<number, Promise<Board>>();
export async function GET(req: Request) {
  const size = Number(new URL(req.url).searchParams.get("size") ?? 10000);
  if (!sizes.includes(size))
    return Response.json(
      { error: "Select one of the five supported sizes." },
      { status: 400 },
    );
  if (limited(req))
    return Response.json(
      { error: "Too many checks. Try again in a minute." },
      { status: 429 },
    );
  try {
    const mint = new URL(req.url).searchParams.get("mint");
    if (mint) {
      if (!valid(mint) || mint === USDC)
        return Response.json({ error: "Invalid mint" }, { status: 400 });
      return Response.json(await build(size, mint), {
        headers: { "Cache-Control": "public,s-maxage=10" },
      });
    }
    // One in-flight board per size and process. Never keep past the oldest quote.
    if (!flights.has(size)) {
      const pending = build(size);
      flights.set(size, pending);
      pending.then(
        (data) => {
          setTimeout(
            () => {
              if (flights.get(size) === pending) flights.delete(size);
            },
            Math.max(0, data.time + 15000 - Date.now()),
          ).unref();
        },
        () => flights.delete(size),
      );
    }
    let data = await flights.get(size)!;
    if (Date.now() - data.time >= 30000) {
      flights.delete(size);
      data = await build(size);
    }
    const ttl = Math.max(
      0,
      Math.min(12, Math.floor((data.time + 25000 - Date.now()) / 1000)),
    );
    return Response.json(data, {
      headers: {
        "Cache-Control": "max-age=0, must-revalidate",
        "Vercel-CDN-Cache-Control": "public, s-maxage=" + ttl,
      },
    });
  } catch {
    return Response.json(
      { error: "CoinGecko prices unavailable. Try again shortly." },
      { status: 503 },
    );
  }
}
