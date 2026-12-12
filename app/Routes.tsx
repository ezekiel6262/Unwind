import { useState, useEffect } from "react";
import Decimal from "decimal.js";
import type { Holding, PortfolioAssessment } from "../handoff/logic/types";
import { exposure, simulateQueue } from "../lib/exposure";
import { Fact, Source, pct, usd } from "./Views";
export function Volume({ h, share }: { h: Holding; share: number }) {
  const [volume, set] = useState<number | null | undefined>(
    h.pool ? Number(h.pool.volume24h) : undefined,
  );
  useEffect(() => {
    if (h.pool) return;
    const controller = new AbortController();
    fetch("/api/token/" + h.mint, { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => set(Number(d.volume_usd?.h24) || null))
      .catch(() => {
        if (!controller.signal.aborted) set(null);
      });
    return () => controller.abort();
  }, [h.mint, h.pool]);
  const days = volume ? Number(h.marketValue) / ((volume * share) / 100) : 0;
  return (
    <>
      <div className="big">
        {volume
          ? days < 0.1
            ? "< 0.1 days"
            : days.toFixed(1) + " days"
          : volume === undefined
            ? "Loading volume…"
            : "Volume unavailable"}
      </div>
      {volume ? (
        <p>
          At {share}% of {usd(volume)} in reported 24h volume. Volume can change
          and may include trades you cannot access.
        </p>
      ) : null}
      <div className="caption">
        {h.pool ? (
          "Example data"
        ) : (
          <>
            Volume provided by <a href="https://www.coingecko.com">CoinGecko</a>
          </>
        )}
      </div>
    </>
  );
}
type Quote = NonNullable<Holding["quote"]>;
function Compare({ h, now }: { h: Holding; now: number }) {
  const [venue, choose] = useState(h.quote!.venues[0]);
  const [msg, say] = useState("");
  const [pair, set] = useState<{ base: Quote; alternative: Quote | null }>();
  async function test() {
    say("Checking…");
    set(undefined);
    try {
      const res = await fetch("/api/route-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ venue, amount: h.rawAmount, mint: h.mint }),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      set(data);
      say("");
    } catch (e) {
      say((e as Error).message);
    }
  }
  const busy = msg === "Checking…";
  return (
    <div className="card">
      <h2>What if a venue goes offline?</h2>
      <p>
        Compare two fresh Jupiter quotes for your full {h.symbol} position.
        Select a venue to exclude.
      </p>
      <div className="flexrow">
        {Array.from(new Set(h.quote!.venues)).map((v) => (
          <button
            className="pill"
            key={v}
            disabled={busy}
            aria-pressed={v === venue}
            onClick={() => {
              choose(v);
              set(undefined);
              say("");
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <button className="primary" disabled={busy} onClick={test}>
        Compare without {venue}
      </button>
      <div aria-live="polite">
        {msg}
        {pair &&
          (now >= Date.parse(pair.base.expiresAt) ? (
            "Comparison expired. Run it again."
          ) : (
            <>
              <div className="facts">
                <Fact
                  title="Best current quote"
                  value={usd(pair.base.proceeds)}
                />
                <Fact
                  title={"Without " + venue}
                  value={
                    pair.alternative
                      ? usd(pair.alternative.proceeds)
                      : "No route found"
                  }
                />
                {pair.alternative && (
                  <Fact
                    title="Change in USDC"
                    value={new Decimal(pair.alternative.proceeds)
                      .minus(pair.base.proceeds)
                      .toFixed()}
                  />
                )}
              </div>
              <p>
                {pair.base.venues.includes(venue)
                  ? "The current quote uses this venue."
                  : "The current route already avoids this venue."}{" "}
                {pair.alternative &&
                  "Alternative: " + pair.alternative.venues.join(" → ")}{" "}
              </p>
              <small>
                {Math.max(
                  0,
                  Math.floor((now - Date.parse(pair.base.quotedAt)) / 1000),
                )}
                s old · Independent quotes, no swaps.
              </small>
            </>
          ))}
      </div>
    </div>
  );
}
export function Crowded({ p, now }: { p: PortfolioAssessment; now: number }) {
  const demo = p.wallet === "EXAMPLE";
  const { groups, eligible, share, affected } = exposure(p.holdings, demo);
  const [id, pick] = useState("");
  const selected = eligible.find((h) => h.mint === id) || eligible[0];
  if (!groups.length)
    return <p>No trading routes to compare. Existing USDC needs no swap.</p>;
  return (
    <div className="cards">
      <section className="card">
        <span className="eyebrow">
          {demo ? "Example venue overlap" : "Shared pool exposure"}
        </span>
        <div className={"big " + (share ? "amber" : "green")}>{pct(share)}</div>
        <p>
          {usd(affected)} of quoted swaps touch {demo ? "a venue" : "a pool"}{" "}
          used by at least two holdings. Each holding counts once, even for
          split routes. This measures exposure, not expected loss.
        </p>
        <div className="bar">
          <i style={{ width: pct(share), background: "#ffb547" }} />
        </div>
        {groups.map(([key, list]) => (
          <div className="rule" key={key}>
            <div className="between">
              <span className="num">
                {demo ? (
                  key
                ) : (
                  <a
                    href={"https://explorer.solana.com/address/" + key}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {key.slice(0, 6)}…{key.slice(-5)} ↗
                  </a>
                )}
              </span>
              <span className={list.length > 1 ? "amber" : "caption"}>
                {list.length > 1 ? "Shared" : "Single position"}
              </span>
            </div>
            {list.map((h) => h.symbol).join(" + ")}
          </div>
        ))}
        <Sequential eligible={eligible} demo={demo} />
        <Source />
      </section>
      <section className="stack" style={{ alignContent: "start" }}>
        <div className="flexrow">
          {eligible.map((h) => (
            <button
              key={h.mint}
              aria-pressed={h === selected}
              onClick={() => pick(h.mint)}
            >
              {h.symbol}
            </button>
          ))}
        </div>
        <div className="card">
          <h2>{selected.quote!.route.join(" → ")}</h2>
          <p>{selected.quote!.venues.join(" · ")}</p>
          <Fact title="Quoted proceeds" value={usd(selected.quote!.proceeds)} />
        </div>
        {demo ? (
          <p>
            These examples show venue names only. Two positions on one exchange
            can use different pools. Analyse a live wallet to test alternate
            routes.
          </p>
        ) : (
          selected.quote!.venues.length > 0 && (
            <Compare h={selected} key={selected.mint} now={now} />
          )
        )}
      </section>
    </div>
  );
}
function Sequential({
  eligible,
  demo,
}: {
  eligible: Holding[];
  demo: boolean;
}) {
  const [reverse, toggle] = useState(false),
    [multiple, depth] = useState(5);
  const groups = new Map<string, Holding[]>();
  for (const h of eligible) {
    const q = h.quote!;
    if (!demo && q.route.filter((m) => m === "USDC").length !== 1) continue;
    const key = demo ? q.venues.at(-1) : q.pools?.at(-1);
    if (key) groups.set(key, [...(groups.get(key) || []), h]);
  }
  const shared = [...groups].filter(([, rows]) => rows.length > 1);
  return (
    <section className="card">
      <span className="eyebrow">Scenario · Constant-product model</span>
      <h2>What if we sell in sequence?</h2>
      {!shared.length ? (
        <p>
          No shared final pool with a single USDC exit was found. Split exits
          are excluded.
        </p>
      ) : (
        <>
          <p>
            {demo
              ? "Example only. Assume the two Orca routes end in one pool. "
              : ""}
            Model each shared final pool with a hypothetical USDC reserve.
            Earlier sales reduce the next seller’s proceeds. This ignores
            refill, rerouting and upstream effects.
          </p>
          <label>
            Assumed reserve: {multiple}× combined quotes
            <input
              type="range"
              min="2"
              max="30"
              value={multiple}
              onChange={(e) => depth(+e.target.value)}
            />
          </label>
          <button onClick={() => toggle(!reverse)}>Reverse sale order</button>
          {shared.map(([pool, positions]) => {
            const sorted = reverse ? positions.slice().reverse() : positions;
            const outputs = sorted.map((h) => h.quote!.proceeds);
            const sum = Decimal.sum(...outputs),
              reserve = sum.mul(multiple);
            const results = simulateQueue(outputs, reserve.toString());
            return (
              <div key={pool} className="stack">
                <small>
                  {pool.slice(0, 10)} · Assumed reserve{" "}
                  {usd(reserve.toString())}
                </small>
                {sorted.map((h, i) => (
                  <div key={h.mint} className="between rule">
                    <b>
                      {i + 1}. {h.symbol}
                    </b>
                    <span className="num">
                      {usd(outputs[i])} → {usd(results[i])}
                    </span>
                  </div>
                ))}
                <Fact
                  title="Estimated extra loss on these sales"
                  value={usd(
                    Decimal.max(0, sum.minus(Decimal.sum(...results))).toFixed(
                      6,
                    ),
                  )}
                />
              </div>
            );
          })}
          <small>
            This scenario does not change your Unwind Score. It is not a
            pool-specific execution forecast.
          </small>
        </>
      )}
    </section>
  );
}
