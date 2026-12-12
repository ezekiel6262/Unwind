import { it, expect } from "vitest";
import { observe, type State } from "../supabase/functions/guardian/model";
const rules = { drop: 15, floor: 75, recover: 90, routes: true };
function check(
  out: number,
  prev?: State,
  market = 100,
  raw = "1000",
  status = out ? "quoted" : "no_route",
) {
  return observe(
    {
      marketValueTotal: String(market),
      quotedValue: String(out),
      coverage: out ? 1 : 0,
      score: (100 * out) / market,
      holdings: [
        {
          mint: "token",
          symbol: "TOK",
          rawAmount: raw,
          status,
          marketValue: String(market),
          quote: out
            ? { expiresAt: "2030-01-01", proceeds: String(out) }
            : undefined,
        },
      ],
    },
    rules,
    1000 + (prev?.points.length || 0),
    prev,
  );
}
it("confirms silent crashes on two subsequent observations", () => {
  const first = check(80, check(100));
  expect(first.alerts).toHaveLength(0);
  const second = check(81, first, 110);
  expect(second.alerts.at(-1)?.title).toContain("Silent Crash");
  expect(check(82, second).alerts).toHaveLength(2);
});
it("separates a market decline from a silent crash", () => {
  expect(check(80, check(80, check(100), 80), 80).alerts[0].title).toContain(
    "Exit value fell",
  );
});
it("resets comparisons on balance changes or a rebound", () => {
  expect(check(80, check(80, check(100)), 100, "400").alerts).toHaveLength(0);
  expect(
    check(100, check(80, check(100))).alerts.every(
      (a) => !a.title.includes("Crash"),
    ),
  ).toBe(true);
});
it("confirms missing routes and restoration without interpreting a zero return", () => {
  const missing = check(0, check(100));
  expect(missing.points.at(-1)?.out).toBeNull();
  expect(missing.alerts).toHaveLength(0);
  const lost = check(0, missing);
  expect(lost.alerts[0].title).toContain("unavailable");
  expect(check(90, lost).alerts[0].title).toContain("restored");
});
it("drops failed samples and caps history", () => {
  expect(() => check(0, undefined, 100, "1000", "provider_failure")).toThrow();
  let s = check(80);
  for (let i = 0; i < 40; i++) s = check(80, s);
  expect(s.points.length).toBe(30);
});
it("does not repeat score alerts while below threshold and detects recovery", () => {
  const low = check(68, check(70));
  expect(low.alerts).toHaveLength(1);
  expect(check(99, low).alerts[0].title).toContain("Recovery");
});
