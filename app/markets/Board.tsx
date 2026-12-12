"use client";
import { Movers } from "./History";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { basket, sizes, median, type Board, type Row } from "../../lib/market";
import { Fact, usd, Source } from "../Views";
const percent = (v: number) => (v * 100).toFixed(2) + "%";
const statuses = {
  no_route: "No route",
  no_price: "Price missing",
  unavailable: "Quote unavailable",
  expired: "Expired",
  quoted: "Quoted",
};
const date = (n: number) => new Date(n).toISOString().slice(11, 19) + " UTC";
const key = (size: number) => "uw.index.v1." + size;
type Point = { time: number; kept: Record<string, number> };
function remember(data: Board) {
  try {
    const items: Point[] = JSON.parse(
      localStorage.getItem(key(data.size)) || "[]",
    );
    const recent = items.filter(
      (x) => x.time > Date.now() - 86400000 * 7 && x.time < data.time - 30000,
    );
    if (data.rows.some((r) => r.kept !== undefined)) {
      const kept = Object.fromEntries(
        data.rows
          .filter((r) => r.kept !== undefined)
          .map((r) => [r.mint, r.kept]),
      );
      localStorage.setItem(
        key(data.size),
        JSON.stringify([...recent.slice(-99), { time: data.time, kept }]),
      );
    }
    return recent.at(-1);
  } catch {
    return undefined;
  }
}
export default function BoardView() {
  const params = useSearchParams(),
    raw = Number(params.get("size")),
    size = sizes.includes(raw) ? raw : 10000;
  const [data, save] = useState<Board>(),
    [prior, compare] = useState<Point>(),
    [rev, reload] = useState(0),
    [error, fail] = useState(""),
    [search, find] = useState(""),
    [sector, filter] = useState("All"),
    [sort, order] = useState("Highest recovery"),
    [open, expand] = useState(""),
    [now, tick] = useState(0),
    [copy, copied] = useState(false);
  useEffect(() => {
    tick(Date.now());
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const c = new AbortController();
    save(undefined);
    fail("");
    copied(false);
    expand("");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/index?size=" + size, {
          signal: c.signal,
        });
        const json = await res.json();
        if (!res.ok) throw Error(json.error);
        if (!c.signal.aborted) {
          compare(remember(json));
          save(json);
          tick(Date.now());
        }
      } catch (e) {
        if (!c.signal.aborted) fail((e as Error).message);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [size, rev]);
  const board = data?.size === size ? data : undefined;
  const all = board?.rows || [],
    age = board ? Math.max(0, Math.floor((now - board.time) / 1000)) : 0;
  const mid = median(all),
    count = all.filter((r) => r.kept !== undefined).length;
  const change = (r: Row) =>
    prior?.kept[r.mint] !== undefined && r.kept !== undefined
      ? (r.kept - prior.kept[r.mint]) * 100
      : undefined;
  const rows = all.filter(
    (r) =>
      (sector === "All" || r.sector === sector) &&
      [r.symbol, r.name, r.mint].some((v) =>
        v.toLowerCase().includes(search.trim().toLowerCase()),
      ),
  );
  if (sort === "Lowest recovery")
    rows.sort((a, b) => (a.kept ?? Infinity) - (b.kept ?? Infinity));
  if (sort === "Largest declines")
    rows.sort((a, b) => (change(a) ?? Infinity) - (change(b) ?? Infinity));
  if (sort === "Largest gains")
    rows.sort((a, b) => (change(b) ?? -Infinity) - (change(a) ?? -Infinity));
  function select(n: number) {
    window.history.pushState(null, "", "/markets?size=" + n);
    order("Highest recovery");
  }
  return (
    <div className="dash indexPage">
      <header>
        <div className="wrap between">
          <a href="/">
            <img width="142" src="/wordmark.svg" alt="Unwind" />
          </a>
          <a href="/app" className="btn primary">
            Analyse wallet ↗
          </a>
        </div>
      </header>
      <main className="wrap stack">
        <div className="titleblock">
          <div className="eyebrow">Solana / Market depth</div>
          <h1>Unwind Index</h1>
          <p>
            Sell the same dollar amount across {all.length || basket.length}{" "}
            assets. Which ones return the most USDC?
          </p>
        </div>
        <section className="card">
          <div className="between">
            <span className="eyebrow">Sale size per asset</span>
            <span
              className={age >= 30 ? "amber num" : "caption"}
              aria-live="off"
            >
              {board
                ? (age >= 30 ? "Expired snapshot" : "Snapshot") +
                  " · " +
                  age +
                  "s old"
                : error
                  ? "Unavailable"
                  : "Checking routes…"}
            </span>
          </div>
          <div className="between">
            <div className="flexrow">
              {sizes.map((n, i) => (
                <button
                  key={n}
                  className="pill"
                  aria-pressed={size === n}
                  onClick={() => select(n)}
                >
                  {["$100", "$1k", "$10k", "$100k", "$1M"][i]}
                </button>
              ))}
            </div>
            <button
              onClick={() => reload(rev + 1)}
              disabled={!error && (!board || age < 15)}
            >
              ↻ Refresh
            </button>
          </div>
          {board && (
            <div className="facts inset">
              <Fact
                title="Median value kept"
                value={
                  <strong className="green">
                    {mid === null ? "—" : percent(mid)}
                  </strong>
                }
              />
              <Fact
                title="Best quoted return"
                value={count ? all[0].symbol + " · " + usd(all[0].out) : "—"}
              />
              <Fact title="Quoted" value={count + " of " + all.length} />
              <Fact title="Oldest sample" value={date(board.time)} />
            </div>
          )}
        </section>
        {board && <Movers rows={all} />}
        {error ? (
          <div className="alertbox" role="alert">
            {error}
          </div>
        ) : !board ? (
          <section className="card" aria-live="polite">
            <p>
              Matching CoinGecko prices to Jupiter sell quotes for {usd(size)}{" "}
              per asset…
            </p>
            {basket.map((r) => (
              <div className="rule between" key={r.mint}>
                {r.symbol}
                <small>Checking</small>
              </div>
            ))}
          </section>
        ) : (
          <>
            <div className="between">
              <input
                placeholder="Search token or mint"
                aria-label="Search token or mint"
                value={search}
                onChange={(e) => find(e.target.value)}
              />
              <select
                aria-label="Sector"
                value={sector}
                onChange={(e) => filter(e.target.value)}
              >
                {["All", ...new Set(all.map((r) => r.sector))].map((s) => (
                  <option key={s} value={s}>
                    {s === "All" ? "All sectors" : s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Sort tokens"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                {[
                  "Highest recovery",
                  "Lowest recovery",
                  "Largest declines",
                  "Largest gains",
                ].map((s) => (
                  <option key={s} disabled={!prior && s.startsWith("Largest")}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <section className="card indexTable">
              <div className="marketRow eyebrow">
                <span>Rank / Asset</span>
                <span>USDC out</span>
                <span>Value kept</span>
                <span>Change</span>
                <span>24h volume</span>
              </div>
              {rows.map((r) => {
                const delta = change(r),
                  status =
                    r.kept === undefined ? statuses[r.status] : percent(r.kept);
                return (
                  <div key={r.mint} className="rule">
                    <button
                      className="marketRow plain"
                      aria-expanded={open === r.mint}
                      onClick={() => expand(open === r.mint ? "" : r.mint)}
                    >
                      <span className="ticker">
                        <small>
                          {r.kept === undefined
                            ? "—"
                            : String(all.indexOf(r) + 1).padStart(2, "0")}
                        </small>
                        {r.logo && (
                          <img
                            alt=""
                            width="30"
                            height="30"
                            src={r.logo}
                            referrerPolicy="no-referrer"
                            onError={(e) => (e.currentTarget.hidden = true)}
                          />
                        )}
                        <span>
                          {r.symbol}
                          <small style={{ display: "block" }}>{r.sector}</small>
                        </span>
                      </span>
                      <span className="num">{usd(r.out)}</span>
                      <span
                        className={
                          "num " +
                          (r.kept === undefined
                            ? "caption"
                            : r.kept > 0.9
                              ? "green"
                              : r.kept > 0.6
                                ? "amber"
                                : "red")
                        }
                      >
                        {status}
                        {r.kept !== undefined && (
                          <span className="bar">
                            <i
                              style={{
                                width: Math.min(r.kept * 100, 100) + "%",
                                background: "currentColor",
                              }}
                            />
                          </span>
                        )}
                      </span>
                      <span className="num">
                        {delta === undefined
                          ? "—"
                          : (delta > 0 ? "+" : "") + delta.toFixed(2) + " pp"}
                      </span>
                      <span className="num">
                        {usd(r.volume)} {open === r.mint ? "−" : "+"}
                      </span>
                    </button>
                    {open === r.mint && (
                      <div className="inset stack">
                        <div className="between">
                          <b>{r.name}</b>
                          <a
                            className="btn primary"
                            href={"/markets/" + r.mint}
                          >
                            Liquidity history ↗
                          </a>
                          <a
                            target="_blank"
                            rel="noreferrer"
                            className="caption"
                            href={
                              "https://explorer.solana.com/address/" + r.mint
                            }
                          >
                            {r.mint} ↗
                          </a>
                        </div>
                        <div className="facts">
                          <Fact title="Reference price" value={usd(r.price)} />
                          <Fact title="Tokens sold" value={r.quantity || "—"} />
                          <Fact title="Market cap" value={usd(r.cap)} />
                          <Fact
                            title="Quote time"
                            value={r.time ? date(r.time) : "—"}
                          />
                        </div>
                        <div className="between">
                          <span>
                            {r.venues?.join(" · ") || statuses[r.status]}
                          </span>
                          <a
                            className="btn"
                            href={"/app/" + r.mint + "/tools/check"}
                          >
                            Check round trip ↗
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {!rows.length && <p>No matches in this basket.</p>}
              <Source />
            </section>
            <p>
              {prior
                ? "Change in percentage points since " +
                  new Date(prior.time).toLocaleString() +
                  " for the same sale size on this browser."
                : "Check again after 30 seconds to compare against this browser’s previous snapshot at the same sale size."}{" "}
              Rankings and median cover the full basket. Open a row for its mint
              and route.
            </p>
            <div className="between">
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      location.origin + "/markets?size=" + size,
                    );
                    copied(true);
                  } catch {
                    window.prompt("Copy this link", location.href);
                  }
                }}
              >
                {copy ? "Link copied" : "Share this sale size"}
              </button>
              <a href="/method">Methodology ↗</a>
            </div>
          </>
        )}
        <footer>
          Eight core tokens plus up to four trending Solana tokens from
          CoinGecko pools with at least $50k in reserves. Verify the mint before
          use. Each input uses the CoinGecko onchain USD price, rounded down to
          whole base units. Value kept compares an independent Jupiter quote to
          that input at USDC parity. Prices may lag and results can exceed 100%.
          Missing quotes are excluded. Quotes expire after 30 seconds. Network
          fees excluded. No trade is submitted.
        </footer>
      </main>
    </div>
  );
}
