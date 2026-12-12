export type Rules = {
  floor: number;
  drop: number;
  recover: number;
  routes: boolean;
};
type Position = {
  mint: string;
  symbol: string;
  rawAmount: string;
  marketValue: string | null;
  status: string;
  quote?: { proceeds: string; expiresAt: string };
};
export type Portfolio = {
  holdings: Position[];
  marketValueTotal: string;
  quotedValue: string;
  coverage: number;
  score: number;
};
type Reading = { raw: string; market: number; out: number };
type Signal = { at: number; title: string; detail: string; mint?: string };
type Track = {
  base: Reading;
  missing: number;
  pending?: Reading;
  low?: boolean;
};
export type State = {
  points: {
    at: number;
    market: number | null;
    out: number | null;
    coverage: number;
    score: number | null;
    count: number;
    total: number;
  }[];
  alerts: Signal[];
  tracks: Record<string, Track>;
};
export function observe(
  p: Portfolio,
  rules: Rules,
  at: number,
  previous?: State,
): State {
  const alerts: Signal[] = [],
    tracks: Record<string, Track> = {};
  const prior = previous?.points.at(-1);
  const fresh = p.holdings.filter((h) => h.status === "quoted" && h.quote);
  if (fresh.some((h) => !(Date.parse(h.quote!.expiresAt) > at)))
    throw Error("Stale sample");
  if (p.holdings.some((h) => h.status === "provider_failure"))
    throw Error("Incomplete provider response");
  const point = {
    at,
    market: +p.marketValueTotal || null,
    out: fresh.length ? +p.quotedValue : null,
    coverage: p.coverage,
    score: fresh.length ? p.score : null,
    count: fresh.length,
    total: p.holdings.length,
  };
  if (
    point.score !== null &&
    point.score < rules.floor &&
    (prior?.score == null || prior.score >= rules.floor)
  )
    alerts.push({
      at,
      title: "Score below " + rules.floor,
      detail:
        "Score " +
        point.score.toFixed(1) +
        " across " +
        fresh.length +
        " of " +
        point.total +
        " holdings.",
    });
  for (const h of p.holdings) {
    const old = previous?.tracks[h.mint];
    const same = old && old.base.raw === h.rawAmount ? old : undefined;
    const emit = (title: string, detail: string) =>
      alerts.push({
        at,
        title: h.symbol + " · " + title,
        detail,
        mint: h.mint,
      });
    if (h.status === "no_route" && same) {
      tracks[h.mint] = { base: same.base, missing: same.missing + 1 };
      if (rules.routes && same.missing === 1)
        emit(
          "Route unavailable",
          "Two consecutive checks found no route into USDC.",
        );
      continue;
    }
    if (!h.quote || h.status !== "quoted" || !Number(h.marketValue)) continue;
    const current = {
      raw: h.rawAmount,
      market: Number(h.marketValue),
      out: Number(h.quote.proceeds),
    };
    const next: Track = { base: current, missing: 0 };
    tracks[h.mint] = next;
    if (!same) continue;
    if (same.missing) {
      if (rules.routes && same.missing >= 2)
        emit("Route restored", "A USDC route is available again.");
      continue;
    }
    const base = same.base;
    const retained = current.out / current.market;
    if (
      base.out / base.market < rules.recover / 100 &&
      retained >= rules.recover / 100
    )
      emit(
        "Recovery improved",
        "Now retaining " +
          (retained * 100).toFixed(1) +
          "% of reference value.",
      );
    const drop = 100 * (1 - current.out / base.out);
    if (drop + 1e-8 >= rules.drop) {
      if (!same.pending) {
        next.base = base;
        next.pending = current;
        continue;
      }
      const silent =
        Math.min(current.market, same.pending.market) >= base.market * 0.98;
      emit(
        silent ? "Silent Crash" : "Exit value fell",
        "Proceeds down " +
          drop.toFixed(1) +
          "% from " +
          base.out +
          " to " +
          current.out +
          " USDC. Reference value changed " +
          ((current.market / base.market - 1) * 100).toFixed(1) +
          "%. Confirmed on two checks.",
      );
    }
  }
  return {
    tracks,
    points: [...(previous?.points || []), point].slice(-30),
    alerts: [...alerts, ...(previous?.alerts || [])].slice(0, 60),
  };
}
