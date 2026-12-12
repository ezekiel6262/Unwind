import { expect, it } from "vitest";
import { basket, position, ranked, median, type Row } from "./market";
import { simulateQueue } from "./exposure";
import { valid } from "./address";
it("has distinct Solana mint identities", () => {
  expect(basket.every((b) => valid(b.mint))).toBe(true);
  expect(new Set(basket.map((b) => b.mint)).size).toBe(basket.length);
});
it("floors sale sizes to base units without unsafe integer rounding", () => {
  expect(position(100, "3", 2)).toEqual({
    amount: "3333",
    reference: "99.99",
    quantity: "33.33",
  });
  expect(position(1000000, "0.00001", 8).amount).toBe("10000000000000000000");
  expect(() => position(1000000, "0.000001", 8)).toThrow();
});
it("unavailable routes are never ranked as zero", () => {
  const rows: Row[] = [
    { ...basket[0], status: "no_route" },
    { ...basket[1], status: "quoted", kept: 0.5 },
    { ...basket[2], status: "quoted", kept: 1.02 },
  ];
  expect(ranked(rows)[0].kept).toBe(1.02);
  expect(ranked(rows).at(-1)?.status).toBe("no_route");
  expect(median(rows)).toBe(0.76);
  expect(median([rows[0]])).toBeNull();
});
it("depletes the pool and conserves aggregate output across sale orders", () => {
  const a = simulateQueue(["100", "200"], "1000"),
    b = simulateQueue(["200", "100"], "1000");
  expect(+a[0]).toBe(100);
  expect(+a[1]).toBeLessThan(200);
  expect(+b[1]).toBeLessThan(100);
  expect(+a[0] + +a[1]).toBeCloseTo(+b[0] + +b[1], 5);
  expect(() => simulateQueue(["10"], "10")).toThrow();
});
import { declines } from "./market";
it("compares only paired hourly quotes and ranks by percentage point drop", () => {
  const rows = basket.map((r) => ({ ...r, status: "quoted" as const }));
  const [a, b, c] = basket.map((t) => t.mint);
  const samples = [
    { sampled: 3600000, recovery: { [a]: 0.89, [b]: 0.7, [c]: 0.1 } },
    { sampled: 0, recovery: { [a]: 0.9, [b]: 0.8 } },
  ];
  expect(declines(samples, rows, 3600000).map((r) => r.mint)).toEqual([b, a]);
  expect(declines(samples, rows, 10000000)).toEqual([]);
  expect(declines(samples.slice(1), rows, 0)).toEqual([]);
  expect(
    declines([{ ...samples[0], sampled: 7200000 }, samples[1]], rows, 7200000),
  ).toEqual([]);
});
