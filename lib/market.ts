import Decimal from "decimal.js";
import { SOL } from "./address";
export const sizes = [100, 1000, 10000, 100000, 1000000];
export const basket = [
  [SOL, "SOL", "Solana", "Network"],
  ["JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", "JUP", "Jupiter", "DeFi"],
  ["DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", "BONK", "Bonk", "Meme"],
  ["MNDEFzGvMt87ueuHvVU9VcTqsAP5b3fTGPsHuuPA5ey", "MNDE", "Marinade", "DeFi"],
  ["hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux", "HNT", "Helium", "Network"],
  [
    "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh",
    "NVDAx",
    "NVIDIA xStock",
    "Stocks",
  ],
  ["TNSRxcUxoT9xBG3de7PiJyTDYu7kskLqcpddxnEJAS6", "TNSR", "Tensor", "NFT"],
  ["orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE", "ORCA", "Orca", "DeFi"],
].map(([mint, symbol, name, sector]) => ({ mint, symbol, name, sector }));
export type Row = (typeof basket)[number] & {
  price?: string;
  quantity?: string;
  reference?: string;
  logo?: string;
  volume?: string;
  cap?: string;
  out?: string;
  kept?: number;
  venues?: string[];
  time?: number;
  status: "quoted" | "no_route" | "unavailable" | "no_price" | "expired";
};
export type Board = { size: number; rows: Row[]; time: number };
const D = Decimal.clone({ precision: 50 });
export function position(size: number, price: string, decimals: number) {
  const unit = new D(10).pow(decimals);
  const raw = new D(size).mul(unit).div(price).floor();
  if (!raw.isFinite() || raw.lt(1) || raw.gt("18446744073709551615"))
    throw Error("unsupported");
  const qty = raw.div(unit);
  return {
    amount: raw.toFixed(),
    quantity: qty.toFixed(),
    reference: qty.mul(price).toFixed(),
  };
}
export function ranked(rows: Row[]) {
  return rows
    .slice()
    .sort(
      (a, b) =>
        (b.kept ?? -1) - (a.kept ?? -1) || a.symbol.localeCompare(b.symbol),
    );
}
export function median(rows: Row[]) {
  const values = ranked(rows).flatMap((r) =>
    r.kept === undefined ? [] : [r.kept],
  );
  const i = Math.floor(values.length / 2);
  return !values.length
    ? null
    : values.length % 2
      ? values[i]
      : (values[i] + values[i - 1]) / 2;
}

export type Sample = {
  prices?: Record<string, string> | null;
  sampled: number;
  recovery: Record<string, number>;
};
export function declines(samples: Sample[], rows: Row[], now: number) {
  const [latest, prior] = samples;
  if (
    !prior ||
    now - latest.sampled > 90 * 60000 ||
    Math.abs(latest.sampled - prior.sampled - 3600000) > 10 * 60000
  )
    return [];
  return rows
    .flatMap((row) => {
      const before = prior.recovery[row.mint],
        after = latest.recovery[row.mint];
      return Number.isFinite(before) && Number.isFinite(after) && after < before
        ? [{ ...row, loss: 100 * (before - after) }]
        : [];
    })
    .sort((a, b) => b.loss - a.loss);
}

export function radar(samples: Sample[], mints: string[], now: number) {
  const [end, start] = samples;
  if (
    !start ||
    end.sampled > now ||
    now - end.sampled > 5400000 ||
    Math.abs(end.sampled - start.sampled - 3600000) > 600000
  )
    return [];
  return mints
    .flatMap((mint) => {
      const p = start.prices?.[mint],
        q = end.prices?.[mint],
        before = start.recovery[mint],
        after = end.recovery[mint];
      if (
        !p ||
        !q ||
        ![Number(p), Number(q), before, after].every(
          (v) => Number.isFinite(v) && v > 0,
        )
      )
        return [];
      const move = new D(q).div(p).minus(1).times(100);
      const drop = new D(before).minus(after).times(100);
      return [
        {
          mint,
          before,
          after,
          move: move.toNumber(),
          drop: drop.toNumber(),
          warning: move.abs().lte(1) && drop.gte(2),
        },
      ];
    })
    .sort((a, b) => b.drop - a.drop);
}

// A later batch may finish after early quotes expire.
export function freshRows(rows: Row[], now: number): Row[] {
  return ranked(
    rows.map((r) =>
      r.status === "quoted" && (r.time === undefined || now - r.time >= 30000)
        ? {
            ...r,
            status: "expired" as const,
            time: undefined,
            out: undefined,
            kept: undefined,
            venues: undefined,
          }
        : r,
    ),
  );
}
