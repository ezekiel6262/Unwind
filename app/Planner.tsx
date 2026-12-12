import { useState, useEffect } from "react";
import Decimal from "decimal.js";
import { SOL } from "../lib/address";
import type {
  PortfolioAssessment,
  CashGoal,
  Scenario,
} from "../handoff/logic/types";
import {
  impliedDepth,
  SCENARIO_PRESETS,
  stressAsset,
  planCash,
  trancheExit,
  refillPerGap,
  unlockProceeds,
  proceeds,
} from "../handoff/logic/model";
import { Fact, Source, usd, pct, loadQuotes } from "./Views";
function Range({
  label,
  v,
  max,
  min = 0,
  change,
  unit = "%",
}: {
  label: string;
  v: number;
  max: number;
  min?: number;
  change: (n: number) => void;
  unit?: string;
}) {
  return (
    <label>
      <div className="between">
        {label}
        <span className="num">{unit === "$" ? usd(v) : v + unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={v}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  );
}
function Amount({
  label,
  v,
  set,
}: {
  label: string;
  v: number;
  set: (n: number) => void;
}) {
  return (
    <label>
      {label}
      <input
        className="big"
        type="number"
        min="0"
        value={v || ""}
        onChange={(e) => set(Math.max(0, +e.target.value))}
      />
    </label>
  );
}
const scenarioNames = [
  "Liquidity drought",
  "Whale exits first",
  "Market panic",
  "LP pulls out",
  "DEX outage",
  "Stablecoin depeg",
  "Weekend liquidity",
];
const fields: [keyof Scenario, string, number, string][] = [
  ["liquidityPulledPct", "Liquidity pulled", 90, "%"],
  ["priceFallPct", "Prices fall", 80, "%"],
  ["competingSellUsd", "Someone sells first per pool", 150000, "$"],
  ["venuesUp", "Venues available", 5, " / 5"],
  ["depegPct", "USDC trades below $1", 15, "%"],
];
export function Planner({
  p,
  tab,
  now,
}: {
  p: PortfolioAssessment;
  tab: string;
  now: number;
}) {
  const [preset, pick] = useState("drought"),
    [sc, scenario] = useState(SCENARIO_PRESETS.drought);
  const [goal, choose] = useState<CashGoal>(
      tab === "emergency" ? "few" : "cheap",
    ),
    [target, set] = useState(10000),
    [max, limit] = useState(tab === "emergency" ? 5 : 100);
  const [keep, protect] = useState<string[]>([SOL]),
    [id, select] = useState(""),
    [refill, fill] = useState(60),
    [share, part] = useState(10),
    [others, setOthers] = useState(50);
  const [review, show] = useState(""),
    [busy, working] = useState(false),
    [reviewTime, stamp] = useState(0);
  const assets = p.holdings
    .filter((h) => h.quote && h.marketValue)
    .map((h) => {
      const V = Number(h.marketValue),
        out = Number(h.quote!.proceeds),
        y = impliedDepth(V, out);
      return {
        h,
        V,
        out,
        y: Number.isFinite(y) ? y : V * 1e9,
        r: out / V,
        id: h.mint,
        stable: h.isStable,
      };
    });
  const tokens = assets.filter((a) => !a.stable),
    selected =
      tokens.find((a) => a.id === id) ||
      tokens.find((a) => a.h.symbol === "TOKEN A") ||
      tokens[0];
  const demo = p.wallet === "EXAMPLE";
  const sum = (s: Scenario) =>
    assets.reduce((v, a) => v + stressAsset(a, s).out, 0);
  const pills = (
    <div className="flexrow">
      {tokens.map((a) => (
        <button
          className="pill"
          key={a.id}
          aria-pressed={a === selected}
          onClick={() => select(a.id)}
        >
          {a.h.symbol}
        </button>
      ))}
    </div>
  );
  const note = (
    <p className="caption">
      Model estimate · Independent constant-product pools fitted to each quote.
      No shared-pool effects, concentrated liquidity or network fees. Flat or
      positive spreads use a near-flat curve. USDC assumed at par before stress.
    </p>
  );
  if (tab === "api")
    return (
      <section className="card">
        <h2>Portfolio API</h2>
        <code>GET /api/portfolio/&#123;address&#125;</code>
        <p>
          Public Solana address, no signature. Decimal strings for values,
          integer strings for raw amounts. Refresh after 30 seconds.
        </p>
        <a href={"/api/portfolio/" + (demo ? SOL : p.wallet)}>
          Inspect a live response ↗
        </a>
      </section>
    );
  if (!assets.length) return <p>There are no covered holdings to analyse.</p>;
  if (tab === "crowded") {
    const routes = new Map<string, string[]>();
    for (const a of tokens)
      for (const pool of new Set(
        (a.h.quote as { pools?: string[] }).pools || a.h.quote!.venues,
      ))
        routes.set(pool, [...(routes.get(pool) || []), a.h.symbol]);
    return (
      <section className="card">
        <h2>{demo ? "Example venues" : "Pools on your routes"}</h2>
        {[...routes].map(([k, v]) => (
          <div className="rule" key={k}>
            {k}
            <div className={v.length > 1 ? "amber" : "num"}>
              {v.join(" + ")}
            </div>
          </div>
        ))}
        <p>
          Repeated pools can make independent quotes optimistic. Shared venues
          alone do not establish shared liquidity.
        </p>
        <Source />
      </section>
    );
  }
  if (tab === "watch") return <Watch p={p} />;
  if (tab === "whatif")
    return (
      <div className="model stack">
        <div className="flexrow">
          {Object.entries(SCENARIO_PRESETS).map(([k, v], i) => (
            <button
              className="pill"
              key={k}
              aria-pressed={preset === k}
              onClick={() => {
                pick(k);
                scenario(v);
              }}
            >
              {scenarioNames[i]}
            </button>
          ))}
          {!preset && "Custom"}
        </div>
        <div className="cards">
          <section className="card">
            {fields.map(([k, label, max, unit]) => (
              <Range
                key={k}
                min={k === "venuesUp" ? 1 : 0}
                {...{ label, max, unit }}
                v={sc[k]}
                change={(n) => {
                  pick("");
                  scenario({ ...sc, [k]: n });
                }}
              />
            ))}
          </section>
          <section className="card">
            <span className="eyebrow">Model estimate · You'd get</span>
            <div className="big amber">{usd(sum(sc))}</div>
            <div className="facts">
              <Fact title="Quoted today" value={usd(p.quotedValue)} />
              <Fact
                title="Extra loss"
                value={
                  <span className="red">{usd(+p.quotedValue - sum(sc))}</span>
                }
              />
            </div>
            {assets.map((a) => (
              <div key={a.id}>
                <div className="between">
                  {a.h.symbol}
                  <span className="num">{usd(stressAsset(a, sc).out)}</span>
                </div>
                <div className="bar">
                  <i
                    style={{
                      width: pct(stressAsset(a, sc).out / a.out),
                      background: "#ffb547",
                    }}
                  />
                </div>
              </div>
            ))}
            {note}
          </section>
        </div>
      </div>
    );
  if (tab === "cash" || tab === "emergency") {
    const sale = assets
      .filter((a) => !keep.includes(a.id))
      .map((a) =>
        a.id === SOL
          ? { ...a, V: Math.max(0, a.V - 0.05 * Number(a.h.referencePrice)) }
          : a,
      );
    const plan = planCash(sale, target, goal, max);
    async function recheck() {
      working(true);
      stamp(Date.now());
      show("");
      try {
        const rows = await Promise.all(
          plan.lines.map(async (l) => {
            const a = assets.find((a) => a.id === l.id)!;
            if (!l.swap || demo) return a.h.symbol + " · " + usd(l.receive);
            const raw = new Decimal(a.h.rawAmount)
              .times(l.sell)
              .div(a.V)
              .floor()
              .toFixed();
            const q = (await loadQuotes(l.id, [raw])).quotes[0];
            return (
              q.route.join(" → ") +
              " · " +
              usd(q.proceeds) +
              " · 0.5% buffer: " +
              usd(+q.proceeds * 0.995)
            );
          }),
        );
        show(rows.join("\n"));
      } catch {
        show("Refresh failed. Retry before relying on these amounts.");
      } finally {
        working(false);
      }
    }
    return (
      <div
        className="cards"
        onChange={() => show("")}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button:not(.primary)")) show("");
        }}
      >
        <section className="card">
          <Amount label="USDC needed" v={target} set={set} />
          <div className="flexrow">
            {[5000, 10000, 25000, 50000, 100000].map((n) => (
              <button key={n} onClick={() => set(n)}>
                {usd(n)}
              </button>
            ))}
          </div>
          {tab === "cash" && (
            <>
              <div className="facts">
                {(["cheap", "few", "mix", "risky"] as const).map((k, i) => (
                  <button
                    key={k}
                    aria-pressed={goal === k}
                    onClick={() => choose(k)}
                  >
                    {
                      [
                        "Lowest cost",
                        "Fewest swaps",
                        "Keep my mix",
                        "Cut risky first",
                      ][i]
                    }
                  </button>
                ))}
              </div>
              <Range
                label="Max price impact"
                v={max}
                min={1}
                max={100}
                change={limit}
              />
            </>
          )}
          <span className="eyebrow">Don't touch</span>
          {assets.map((a) => (
            <label key={a.id} className="between">
              {a.h.symbol}
              <input
                type="checkbox"
                checked={keep.includes(a.id)}
                onChange={(e) =>
                  protect(
                    e.target.checked
                      ? [...keep, a.id]
                      : keep.filter((x) => x !== a.id),
                  )
                }
              />
            </label>
          ))}
        </section>
        <section className="card">
          <span className="eyebrow">Model estimate · You raise</span>
          <div className="big green">{usd(plan.raised)}</div>
          {plan.short && (
            <div className="amber">
              With these settings you can raise at most {usd(plan.maxRaisable)}.
            </div>
          )}
          {plan.lines.map((l, i) => (
            <div className="rule between" key={l.id}>
              {i + 1}. {l.swap ? "Sell " + usd(l.sell) + " of" : "Use"}{" "}
              {assets.find((a) => a.id === l.id)?.h.symbol}
              <b className="num">{usd(l.receive)}</b>
            </div>
          ))}
          <Fact title="Estimated cost" value={usd(plan.cost)} />
          <p>Keep 0.05 SOL for fees. Read-only review, no signing.</p>
          {plan.lines.length > 0 && (
            <button disabled={busy} className="primary" onClick={recheck}>
              {busy
                ? "Refreshing…"
                : demo
                  ? "Review example"
                  : "Refresh and review"}
            </button>
          )}
          {review && (
            <div className="inset num" style={{ whiteSpace: "pre-line" }}>
              {!demo && now - reviewTime >= 30000
                ? "Review expired. Refresh again."
                : review}
            </div>
          )}
          {note}
        </section>
      </div>
    );
  }
  if (tab === "ghost" || tab === "runway") {
    const runway = tab === "runway";
    return (
      <section className="card">
        <Amount
          label={
            runway
              ? "Monthly operating costs ($)"
              : "Cost basis for covered holdings ($)"
          }
          v={target}
          set={set}
        />
        {target > 0 && (
          <div className="facts">
            {[
              +p.coveredMarketValue,
              +p.quotedValue,
              runway ? sum(SCENARIO_PRESETS.panic) : +p.liquidityGap,
            ].map((v, i) => (
              <Fact
                key={i}
                title={
                  [
                    "Covered market",
                    "Quoted",
                    runway ? "Panic model" : "Ghost gains",
                  ][i]
                }
                value={
                  runway
                    ? (v / target).toFixed(1) + " months"
                    : usd(i === 2 ? v : v - target)
                }
              />
            ))}
          </div>
        )}
        {runway && note}
      </section>
    );
  }
  if (!selected) return <p>No non-cash positions available.</p>;
  if (tab === "tenk")
    return (
      <section className="card">
        <Amount label="Test size ($)" v={target} set={set} />
        {target > 0 &&
          [...tokens]
            .sort((a, b) => b.y - a.y)
            .map((a) => (
              <div key={a.id} className="between rule">
                {a.h.symbol}
                <span>
                  {target > a.V
                    ? "Exceeds holding"
                    : pct(proceeds(a.y, target) / target)}
                </span>
              </div>
            ))}
        {note}
      </section>
    );
  const unlock = tab === "unlock",
    vol = Number(selected.h.pool?.volume24h);
  return (
    <>
      {pills}
      <div className="cards">
        <section className="card">
          {unlock ? (
            <>
              <Amount label="Unlock value ($)" v={target} set={set} />
              <Range
                label="Other sellers vs your size"
                v={others}
                max={500}
                change={setOthers}
              />
            </>
          ) : (
            <>
              <div className="big">
                {vol
                  ? (selected.V / ((vol * share) / 100)).toFixed(1) + " days"
                  : "Volume unknown"}
              </div>
              <Range
                label="Share of daily volume"
                v={share}
                max={50}
                min={1}
                change={part}
              />
            </>
          )}
          <Range
            label="Pool refill per day"
            v={refill}
            max={100}
            change={fill}
          />
        </section>
        <section className="card">
          <span className="eyebrow">Modelled proceeds</span>
          {(unlock ? [1, 7, 30, 90] : [1, 3, 7, 30]).map((n) => (
            <div className="between rule" key={n}>
              {n === 1
                ? "Sell now"
                : n === 3
                  ? "3 sales in 24h"
                  : n + " daily sales"}
              <b className="num">
                {usd(
                  unlock
                    ? unlockProceeds(
                        target,
                        others,
                        selected.y,
                        n,
                        refill / 100,
                      )
                    : trancheExit(
                        selected.V,
                        selected.y,
                        n,
                        n === 3 ? refillPerGap(refill / 100, 3) : refill / 100,
                      ).total,
                )}
              </b>
            </div>
          ))}
          {note}
        </section>
      </div>
    </>
  );
}
function Watch({ p }: { p: PortfolioAssessment }) {
  const [threshold, set] = useState(80);
  useEffect(() => {
    set(+(localStorage.getItem("threshold:" + p.wallet) || 80));
  }, [p.wallet]);
  return (
    <section className="card">
      <Range
        label="Score warning below"
        v={threshold}
        change={(n) => {
          set(n);
          localStorage.setItem("threshold:" + p.wallet, String(n));
        }}
        max={100}
      />
      <h2>
        {p.score < threshold
          ? "Below your threshold"
          : "Above or at your threshold"}{" "}
        · {p.score.toFixed(1)}
      </h2>
      <p>
        Saved in this browser. Evaluated when you run a check. No background
        notifications.
      </p>
    </section>
  );
}
