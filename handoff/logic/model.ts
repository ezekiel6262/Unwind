// Unwind calculation reference.
// These are the exact formulas the prototype uses, written as pure functions.
// The prototype works in JS numbers. In production, keep balances as BigInt and
// do money arithmetic with decimal.js; these functions are the spec, not the
// final numeric implementation. Live screens must use real Jupiter quotes;
// the constant-product model is only for stress, exit and unlock simulations.

import type { Scenario, CashGoal } from "./types";

// ---------- Core valuation ----------

/** Unwind Score: 100 x quoted / covered market value, capped at 100. */
export function unwindScore(quoted: number, coveredMarket: number): number {
  if (coveredMarket <= 0) return 0;
  return Math.min(100, (quoted / coveredMarket) * 100);
}

export function scoreBand(score: number): string {
  if (score >= 95) return "Highly liquid right now";
  if (score >= 85) return "Moderate execution costs";
  if (score >= 70) return "Meaningful liquidity limits";
  if (score >= 50) return "Significant liquidation risk";
  if (score >= 25) return "Severe liquidity constraints";
  return "Extremely limited quoted liquidity";
}

/** "That's about N cents for every dollar on screen." */
export function centsPerDollar(quoted: number, coveredMarket: number): number {
  return Math.round(unwindScore(quoted, coveredMarket));
}

// ---------- Constant-product model in value space ----------
// For a pool whose USDC side is y, selling tokens worth s at today's price pays
//   out = y * s / (y + s)          (fee folded in, see withFee)
// and leaves the USDC side at y^2 / (y + s), so the price falls by
//   1 - (y / (y + s))^2

/** Depth implied by a live quote: full holding V sold for `out`. */
export function impliedDepth(V: number, out: number): number {
  if (out >= V) return Number.POSITIVE_INFINITY;
  return (out * V) / (V - out);
}

export function proceeds(y: number, s: number): number {
  return (y * s) / (y + s);
}

export function valueKept(y: number, s: number): number {
  return y / (y + s);
}

export function priceMoveAfter(y: number, s: number): number {
  const r = valueKept(y, s);
  return 1 - r * r; // fraction, show as negative percent
}

/** Biggest sale that keeps `keep` (e.g. 0.95) of value. */
export function maxSaleKeeping(y: number, keep: number): number {
  return y * (1 / keep - 1);
}

/** Biggest sale whose price impact stays under `maxImpact` (fraction). */
export function maxSaleUnderImpact(y: number, maxImpact: number): number {
  if (maxImpact >= 1) return Number.POSITIVE_INFINITY;
  return y * (1 / Math.sqrt(1 - maxImpact) - 1);
}

/** Gross value you must sell to receive `out`. Inverse of proceeds. */
export function grossForProceeds(y: number, out: number): number {
  if (out >= y) return Number.POSITIVE_INFINITY;
  return (out * y) / (y - out);
}

/** Token-space CPMM with fee, used for the buy-then-sell token check. */
export function cpmmOut(reserveIn: number, reserveOut: number, amountIn: number, fee = 0.003): number {
  const a = amountIn * (1 - fee);
  return (reserveOut * a) / (reserveIn + a);
}

// ---------- Liquidity Fingerprint ----------

/** Points for the curve: sale sizes from $100 to the full holding on a log scale. */
export function fingerprint(y: number, holding: number, steps = 48) {
  const L = Math.log(holding / 100);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const size = 100 * Math.exp(L * t);
    return { t, size, kept: valueKept(y, size) };
  });
}

/** Slider position 0..1000 to sale size. */
export function sliderToSize(v: number, holding: number): number {
  return 100 * Math.exp((Math.log(holding / 100) * v) / 1000);
}

// ---------- Stress Lab ----------

export interface StressAsset { V: number; y: number; stable?: boolean }

export function stressAsset(a: StressAsset, sc: Scenario) {
  const k = 1 - sc.depegPct / 100;
  if (a.stable) return { market: a.V * k, out: a.V * k };
  const y0 = a.y * (1 - sc.liquidityPulledPct / 100) * (sc.venuesUp / 5);
  const V0 = a.V * (1 - sc.priceFallPct / 100);
  let y1 = y0, V1 = V0;
  if (sc.competingSellUsd > 0) {
    y1 = (y0 * y0) / (y0 + sc.competingSellUsd);
    V1 = V0 * Math.pow(y1 / y0, 2);
  }
  return { market: V1 * k, out: proceeds(y1, V1) * k };
}

export const SCENARIO_PRESETS: Record<string, Scenario> = {
  drought: { liquidityPulledPct: 50, priceFallPct: 0, competingSellUsd: 0, venuesUp: 5, depegPct: 0 },
  whale: { liquidityPulledPct: 0, priceFallPct: 0, competingSellUsd: 50000, venuesUp: 5, depegPct: 0 },
  panic: { liquidityPulledPct: 40, priceFallPct: 30, competingSellUsd: 20000, venuesUp: 5, depegPct: 0 },
  lp: { liquidityPulledPct: 60, priceFallPct: 0, competingSellUsd: 0, venuesUp: 5, depegPct: 0 },
  dex: { liquidityPulledPct: 0, priceFallPct: 0, competingSellUsd: 0, venuesUp: 3, depegPct: 0 },
  depeg: { liquidityPulledPct: 0, priceFallPct: 0, competingSellUsd: 0, venuesUp: 5, depegPct: 3 },
  weekend: { liquidityPulledPct: 25, priceFallPct: 3, competingSellUsd: 0, venuesUp: 4, depegPct: 0 },
};

// ---------- Exit Planner and unlock ----------

/**
 * Sell value V in n equal tranches. Between tranches the pool refills `refill`
 * (0..1) of the depth it lost. Price falls with depth, so later tranches are
 * worth less at the new price.
 */
export function trancheExit(V: number, y: number, n: number, refill: number) {
  let yc = y, total = 0, firstImpact = 0;
  const s = V / n;
  for (let i = 0; i < n; i++) {
    const sv = s * Math.pow(yc / y, 2);
    const out = proceeds(yc, sv);
    const after = (yc * yc) / (yc + sv);
    if (i === 0) firstImpact = 1 - Math.pow(after / yc, 2);
    total += out;
    yc = after + refill * (y - after);
  }
  return { total, firstImpact };
}

/** Refill per gap when a daily refill rate is split into k gaps a day. */
export function refillPerGap(dailyRefill: number, gapsPerDay: number): number {
  return 1 - Math.pow(1 - dailyRefill, 1 / gapsPerDay);
}

export function daysToLiquidity(V: number, volume24h: number, participation: number): number {
  return V / (volume24h * participation);
}

/** Your share of an unlock sold alongside other holders on the same schedule. */
export function unlockProceeds(mine: number, othersPct: number, y: number, days: number, refill = 0.6) {
  const total = mine * (1 + othersPct / 100);
  if (total <= 0) return 0;
  return trancheExit(total, y, days, refill).total * (mine / total);
}

// ---------- Cash Target ----------

export interface CashAsset { id: string; V: number; out: number; y: number; r: number; stable?: boolean }

export function planCash(assets: CashAsset[], target: number, goal: CashGoal, maxImpactPct: number) {
  const cap = (a: CashAsset) => {
    if (a.stable) return a.out;
    const g = Math.min(a.V, maxImpactPct >= 100 ? a.V : maxSaleUnderImpact(a.y, maxImpactPct / 100));
    return proceeds(a.y, g);
  };
  const gross = (a: CashAsset, o: number) => (a.stable ? o : grossForProceeds(a.y, o));
  const sold: Record<string, number> = Object.fromEntries(assets.map((a) => [a.id, 0]));
  let raised = 0;

  if (goal === "few") {
    const order = [...assets].sort((p, q) => (p.stable ? -1 : q.stable ? 1 : cap(q) - cap(p)));
    for (const a of order) {
      if (raised >= target) break;
      const o = Math.min(cap(a), target - raised);
      sold[a.id] = o;
      raised += o;
    }
  } else if (goal === "mix") {
    const outAt = (a: CashAsset, f: number) => Math.min(cap(a), a.stable ? f * a.V : proceeds(a.y, f * a.V));
    const tot = (f: number) => assets.reduce((t, a) => t + outAt(a, f), 0);
    let lo = 0, hi = 1;
    if (tot(1) <= target) lo = 1;
    else { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (tot(m) < target) lo = m; else hi = m; } lo = hi; }
    for (const a of assets) { sold[a.id] = outAt(a, lo); raised += sold[a.id]; }
  } else {
    // Greedy by marginal cost. "risky" sells low-recovery assets first.
    const groups = goal === "risky" ? [assets.filter((a) => a.r < 0.9), assets.filter((a) => a.r >= 0.9)] : [assets];
    const chunk = Math.max(25, target / 300);
    for (const g of groups) {
      let guard = 0;
      while (raised < target - 0.01 && guard++ < 4000) {
        let best: CashAsset | null = null, bestCost = Infinity, bestAmt = 0;
        for (const a of g) {
          const room = cap(a) - sold[a.id];
          if (room <= 0.01) continue;
          const amt = Math.min(chunk, target - raised, room);
          const mc = (gross(a, sold[a.id] + amt) - gross(a, sold[a.id]) - amt) / amt;
          if (mc < bestCost) { bestCost = mc; best = a; bestAmt = amt; }
        }
        if (!best) break;
        sold[best.id] += bestAmt;
        raised += bestAmt;
      }
    }
  }

  const lines = assets
    .filter((a) => sold[a.id] >= 0.5)
    .map((a) => ({ id: a.id, receive: sold[a.id], sell: gross(a, sold[a.id]), cost: gross(a, sold[a.id]) - sold[a.id], swap: !a.stable }));
  return {
    lines,
    raised,
    cost: lines.reduce((t, l) => t + l.cost, 0),
    swaps: lines.filter((l) => l.swap).length,
    short: target > 0 && raised < target - 1,
    maxRaisable: assets.reduce((t, a) => t + cap(a), 0),
  };
}

// ---------- Ghost Gains and runway ----------

export function ghostGains(costBasis: number, marketValue: number, quoted: number) {
  const shown = marketValue - costBasis;
  const real = quoted - costBasis;
  return { shown, real, ghost: Math.max(0, shown - Math.max(real, 0)) };
}

export function runwayMonths(value: number, monthlyCost: number): number {
  return monthlyCost > 0 ? value / monthlyCost : Infinity;
}

// ---------- $10,000 test ----------

/** Recovery for a concentrated-liquidity profile: near-perfect inside the range, CPMM beyond it. */
export function clRecovery(size: number, rangeCap: number, tailDepth: number, inRange = 0.998): number {
  if (size <= rangeCap) return inRange;
  return (rangeCap * inRange + proceeds(tailDepth, size - rangeCap)) / size;
}

// ---------- Validation ----------

export const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
export function isSolanaAddress(s: string): boolean {
  return SOLANA_ADDRESS.test(s.trim());
}
