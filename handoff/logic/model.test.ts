import { describe, expect, it } from "vitest";
import {
  unwindScore, scoreBand, impliedDepth, proceeds, maxSaleKeeping, stressAsset,
  SCENARIO_PRESETS, trancheExit, daysToLiquidity, planCash, ghostGains, isSolanaAddress,
} from "./model";
import wallet from "../fixtures/example-wallet.json";

const quoted = wallet.holdings.filter((h) => h.status === "quoted");
const assets = quoted.map((h) => {
  const V = Number(h.marketValue), out = Number(h.quote!.proceeds);
  return { id: h.symbol, V, out, y: h.isStable ? 1e15 : impliedDepth(V, out), r: out / V, stable: !!h.isStable };
});

describe("core valuation", () => {
  it("matches the example wallet", () => {
    const covered = assets.reduce((t, a) => t + a.V, 0);
    const q = assets.reduce((t, a) => t + a.out, 0);
    expect(covered).toBe(245000);
    expect(q).toBe(116685);
    expect(Math.round(unwindScore(q, covered))).toBe(48);
    expect(scoreBand(48)).toBe("Severe liquidity constraints");
  });

  it("implied depth reproduces the live quote", () => {
    const a = assets.find((x) => x.id === "TOKEN A")!;
    expect(proceeds(a.y, a.V)).toBeCloseTo(37500, 6);
    expect(maxSaleKeeping(a.y, 0.95)).toBeCloseTo(2870.8, 0);
  });
});

describe("simulations", () => {
  it("market panic preset", () => {
    const out = assets.reduce((t, a) => t + stressAsset(a, SCENARIO_PRESETS.panic).out, 0);
    expect(Math.round(out)).toBe(62982);
  });

  it("selling in one tranche equals the live quote", () => {
    const a = assets.find((x) => x.id === "TOKEN A")!;
    expect(trancheExit(a.V, a.y, 1, 0).total).toBeCloseTo(37500, 6);
    expect(trancheExit(a.V, a.y, 7, 0.6).total).toBeGreaterThan(37500);
  });

  it("time to liquidity for TOKEN A at 10%", () => {
    expect(daysToLiquidity(120000, 142857, 0.1)).toBeCloseTo(8.4, 1);
  });

  it("cash plan reaches the target and reports shortfalls", () => {
    const p = planCash(assets, 25000, "cheap", 100);
    expect(p.raised).toBeCloseTo(25000, 0);
    expect(planCash(assets, 500000, "cheap", 100).short).toBe(true);
  });
});

describe("misc", () => {
  it("ghost gains", () => {
    expect(ghostGains(60000, 253000, 116685).ghost).toBe(136315);
  });
  it("address validation", () => {
    expect(isSolanaAddress("So11111111111111111111111111111111111111112")).toBe(true);
    expect(isSolanaAddress("0xAbC123")).toBe(false);
  });
});
