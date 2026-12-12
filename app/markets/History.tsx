"use client";
import { useState, useEffect } from "react";
import { type Sample, type Row, declines, sizes } from "../../lib/market";
import { usd, Fact } from "../Views";
function useSamples() {
  const [samples, set] = useState<Sample[]>(),
    [failed, fail] = useState(false);
  useEffect(() => {
    fetch("/api/history")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => fail(true));
  }, []);
  return {
    samples,
    message: failed
      ? "History unavailable. Try again later."
      : !samples
        ? "Loading hourly samples…"
        : "",
  };
}
const date = (t: number) =>
  new Date(t).toISOString().slice(5, 16).replace("T", " ") + " UTC";
const pct = (n: number) => (100 * n).toFixed(2) + "%";
export function Movers({ rows }: { rows: Row[] }) {
  const { samples, message } = useSamples();
  const losses = declines(samples || [], rows, Date.now());
  const [a, b] = samples || [];
  return (
    <section className="card stack">
      <div className="between">
        <strong>Fastest liquidity declines</strong>
        <small>$10k sale · hourly</small>
      </div>
      {losses.length ? (
        <div className="flexrow">
          {losses.map((r) => (
            <a className="btn" key={r.mint} href={"/markets/" + r.mint}>
              {r.symbol} ↓ {r.loss.toFixed(3)} pp ↗
            </a>
          ))}
        </div>
      ) : (
        <p>
          {message ||
            (!b ||
            Math.abs(a.sampled - b.sampled - 3600000) > 600000 ||
            Date.now() - a.sampled > 5400000
              ? "Waiting for two recent hourly samples."
              : "No declines among comparable quotes.")}
        </p>
      )}
      <small>
        Drop in value kept, in percentage points.{" "}
        {a && "Latest sample " + date(a.sampled)} · Open a token row for its
        history.
      </small>
    </section>
  );
}
function Chart({ mint }: { mint: string }) {
  const { samples, message } = useSamples();
  const pts = (samples || [])
    .filter((s) => Number.isFinite(s.recovery[mint]))
    .reverse();
  const vals = pts.map((s) => s.recovery[mint]);
  const lo = Math.min(...vals),
    hi = Math.max(...vals);
  const x = (i: number) =>
    12 +
    (576 * (pts[i].sampled - pts[0].sampled)) /
      (pts.at(-1)!.sampled - pts[0].sampled || 1);
  const y = (i: number) =>
    hi === lo ? 80 : 145 - (130 * (vals[i] - lo)) / (hi - lo);
  return (
    <section className="card stack">
      <div className="between">
        <strong>Value kept · $10k sale</strong>
        <small>7 days · hourly</small>
      </div>
      {!pts.length ? (
        <p>
          {message ||
            "No hourly quotes for this mint yet. Only Index assets are sampled."}
        </p>
      ) : (
        <>
          <div className="between">
            <strong className="green">{pct(vals.at(-1)!)}</strong>
            <small>{date(pts.at(-1)!.sampled)}</small>
          </div>
          {pts.length === 1 ? (
            <p>First sample recorded. The chart begins with the next quote.</p>
          ) : (
            <>
              <small>High {pct(hi)}</small>
              <svg
                viewBox="0 0 600 160"
                role="img"
                aria-label="Hourly percentage of sale value kept"
                style={{
                  width: "100%",
                  background: "#0b0e12",
                  borderRadius: 12,
                }}
              >
                {[15, 80, 145].map((v) => (
                  <path key={v} d={"M12 " + v + "h576"} stroke="#252930" />
                ))}
                {pts.map((s, i) => (
                  <g key={s.sampled}>
                    {i > 0 && s.sampled - pts[i - 1].sampled < 4200000 && (
                      <line
                        x1={x(i - 1)}
                        y1={y(i - 1)}
                        x2={x(i)}
                        y2={y(i)}
                        stroke="#bcff38"
                        strokeWidth={2}
                      />
                    )}
                    <circle cx={x(i)} cy={y(i)} r={3} fill="#bcff38">
                      <title>
                        {date(s.sampled)} · {pct(vals[i])}
                      </title>
                    </circle>
                  </g>
                ))}
              </svg>
              <small>Low {pct(lo)}</small>
              <div className="between">
                <small>{date(pts[0].sampled)}</small>
                <small>{date(pts.at(-1)!.sampled)}</small>
              </div>
              <details>
                <summary>All {pts.length} readings</summary>
                {pts.map((s, i) => (
                  <div className="between" key={s.sampled}>
                    {date(s.sampled)} <b>{pct(vals[i])}</b>
                  </div>
                ))}
              </details>
            </>
          )}
        </>
      )}
      <small>
        Gaps indicate missing samples. Quotes are estimates before network fees.
        Price timing can push recovery above 100%.
      </small>
    </section>
  );
}
export function Token({ mint }: { mint: string }) {
  const [size, set] = useState(10000),
    [row, show] = useState<Row>(),
    [failed, fail] = useState(false),
    [tick, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    show(undefined);
    fail(false);
    fetch("/api/index?size=" + size + "&mint=" + mint)
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => {
        if (active) show(d.rows[0]);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [mint, size, tick]);
  return (
    <div className="dash indexPage">
      <main
        className="wrap stack"
        style={{ paddingTop: 36, overflowWrap: "anywhere" }}
      >
        <div className="between">
          <a href="/markets">← Unwind Index</a>
          <a className="btn" href={"/app/" + mint + "/tools/check"}>
            Check round trip ↗
          </a>
        </div>
        <div className="titleblock">
          <span className="eyebrow">Solana / Exit liquidity</span>
          <h1>{row?.symbol || "Token liquidity"}</h1>
          <p>{row?.name}</p>
          <a
            className="caption"
            href={"https://explorer.solana.com/address/" + mint}
          >
            {mint} ↗
          </a>
        </div>
        <section className="card stack">
          <div className="between">
            <strong>Simulate a sale</strong>
            <button className="btn" onClick={() => refresh(tick + 1)}>
              Refresh
            </button>
          </div>
          <div className="flexrow">
            {sizes.map((n) => (
              <button
                className={"btn " + (size === n ? "primary" : "")}
                aria-pressed={size === n}
                key={n}
                onClick={() => set(n)}
              >
                {usd(n)}
              </button>
            ))}
          </div>
          {row ? (
            <>
              <div className="facts">
                <Fact title="USDC out" value={usd(row.out)} />
                <Fact
                  title="Value kept"
                  value={row.kept === undefined ? "—" : pct(row.kept)}
                />
                <Fact title="Token price" value={usd(row.price)} />
                <Fact title="24h volume" value={usd(row.volume)} />
              </div>
              <small>
                {row.time
                  ? date(row.time) + " · " + row.venues?.join(" · ")
                  : row.status === "no_route"
                    ? "No route at this size"
                    : "Quote unavailable"}{" "}
                · CoinGecko and Jupiter · Quotes expire after 30 seconds.
              </small>
            </>
          ) : (
            <p>
              {failed
                ? "Unable to load this token. Check the mint or refresh."
                : "Checking liquidity…"}
            </p>
          )}
        </section>
        <Chart mint={mint} />
      </main>
    </div>
  );
}
