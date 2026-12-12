import { GuardianLink } from "./Guardian";
import { Passport } from "./Passport";
import { useState, useEffect } from "react";
import Link from "next/link";
import Decimal from "decimal.js";
import { valid } from "../lib/address";
import type {
  PortfolioAssessment as Portfolio,
  Holding,
} from "../handoff/logic/types";
import { impliedDepth, scoreBand, valueKept } from "../handoff/logic/model";
import { meta } from "./meta";
export const usd = (v: number | string | null | undefined) =>
  v == null
    ? "—"
    : +v !== 0 && Math.abs(+v) < 1e-9
      ? "$" + Number(v).toExponential(3)
      : Number(v).toLocaleString("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 0,
          maximumFractionDigits: Math.abs(+v) < 1 ? 9 : 2,
        });
export const pct = (n: number) => (n * 100).toFixed(1) + "%";
const tone = (n: number) => (n > 0.9 ? "green" : n > 0.6 ? "amber" : "red");
const states = {
  quoted: "Quoted",
  no_route: "No route",
  unsupported: "Unsupported",
  stale_price: "Stale price",
  provider_failure: "Temporary provider failure",
  insufficient_data: "Insufficient data",
  restricted: "Restricted",
};
export function Fact({
  title,
  value,
}: {
  title: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="caption">{title}</div>
      <div className="num">{value}</div>
    </div>
  );
}
export function Source() {
  return (
    <div className="caption">
      Market data provided by <a href="https://www.coingecko.com">CoinGecko</a>{" "}
      · Independent Jupiter quotes
    </div>
  );
}
type Props = { p: Portfolio };
type Nav = { url: (t: string) => string };
export function Worth({ p, url }: Props & Nav) {
  const score = Math.round(p.score),
    has = +p.coveredMarketValue > 0,
    total = +p.marketValueTotal,
    missing = p.holdings.filter((h) => !h.marketValue).length;
  return (
    <>
      <div className="cards">
        <section className="card">
          <p>Estimated USDC from selling all quoted holdings</p>
          <div className="big green">
            {has ? usd(p.quotedValue) : "Unavailable right now"}
          </div>
          <div>
            Your wallet shows{" "}
            <s className="num" style={{ textDecorationColor: "#ff626d" }}>
              {total ? usd(total) : "—"}
            </s>
            {missing > 0 && " · " + missing + " unpriced"}
          </div>
          {has && (
            <p>
              That's about{" "}
              {Math.round((+p.quotedValue / +p.coveredMarketValue) * 100)} cents
              for every dollar covered.
            </p>
          )}
          <div className="bar">
            <i
              style={{
                background: "#b5ff63",
                width: p.coverage * p.score + "%",
              }}
            />
            <i
              className="uw-hatch"
              style={{ width: p.coverage * (100 - p.score) + "%" }}
            />
          </div>
          <div className="facts">
            <Fact title="Quoted" value={has ? usd(p.quotedValue) : "—"} />
            <Fact
              title="Liquidity gap"
              value={
                <span className="red">{has ? usd(p.liquidityGap) : "—"}</span>
              }
            />
            <Fact
              title="Unquoted (priced)"
              value={total ? usd(p.unquotedValue) : "—"}
            />
          </div>
        </section>
        <section className="card">
          <span className="eyebrow">Unwind Score</span>
          <div className="flexrow">
            <svg
              width="144"
              height="144"
              viewBox="0 0 120 120"
              role="img"
              aria-label={"Score " + (has ? score : "paused")}
              className={tone(p.score / 100)}
            >
              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="#262d36"
                strokeWidth="9"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="currentColor"
                strokeWidth="9"
                fill="none"
                pathLength="100"
                strokeDasharray={p.score + " 100"}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
              />
              <text
                x="60"
                y="67"
                textAnchor="middle"
                fontSize="32"
                fill="white"
                className="num"
              >
                {has ? score : "—"}
              </text>
              <text
                x="60"
                y="85"
                textAnchor="middle"
                fill="#929ba8"
                fontSize="11"
              >
                / 100
              </text>
            </svg>
            <h2 style={{ flex: "1 1 140px" }} className={tone(p.score / 100)}>
              {has ? scoreBand(p.score) : "Score paused"}
            </h2>
          </div>
          <div className="facts">
            <Fact
              title="Priced value covered"
              value={total ? pct(p.coverage) : "—"}
            />
            <Fact
              title="Holdings quoted"
              value={
                p.holdings.filter((h) => h.quote).length +
                " of " +
                p.holdings.length
              }
            />
            <Fact title="Settlement" value="USDC" />
          </div>
          <Source />
        </section>
      </div>
      <section className="card">
        <h2>Holdings</h2>
        <div className="holding eyebrow">
          <span>Asset</span>
          <span>Shows</span>
          <span>You get</span>
          <span>Value kept</span>
          <span>Status</span>
        </div>
        {p.holdings.map((h) => {
          const r = Number(h.quote?.proceeds) / Number(h.marketValue);
          return (
            <div key={h.mint} className="holding rule">
              <strong title={h.mint}>{h.symbol}</strong>
              <span className="num" data-name="Shows">
                {usd(h.marketValue)}
              </span>
              <span className="num green" data-name="You get">
                {usd(h.quote?.proceeds)}
              </span>
              {h.quote ? (
                <div className={tone(r)}>
                  {pct(r)}
                  <div className="bar" style={{ height: 5 }}>
                    <i
                      style={{
                        width: Math.min(100, 100 * r) + "%",
                        background: "currentColor",
                      }}
                    />
                  </div>
                </div>
              ) : (
                <small>Not counted as zero</small>
              )}
              <span>
                {h.isStable && h.quote ? "Already cash" : states[h.status]}{" "}
                {h.warnings?.join(" ")}
              </span>
              {h.quote && !h.isStable && (
                <Link
                  className="btn"
                  href={url("why") + "&mint=" + encodeURIComponent(h.mint)}
                >
                  Why
                </Link>
              )}
            </div>
          );
        })}
        <Source />
      </section>
      <p>
        Quoted independently. Selling through shared pools can reduce what comes
        back. USDC is counted at $1 for proceeds. Network fees excluded.
      </p>
      <div className="flexrow">
        {["Shared routes", "Stress test", "Raise cash", "Print receipt"].map(
          (s, i) => (
            <Link
              key={s}
              className="btn"
              href={url(["crowded", "whatif", "cash", "receipt"][i])}
            >
              {s}
            </Link>
          ),
        )}
      </div>
      <GuardianLink wallet={p.wallet} href={url("watch")} />
      <a href="/markets" className="btn">
        Compare markets on the Unwind Index ↗
      </a>
      <History p={p} />
    </>
  );
}
function History({ p }: Props) {
  const [points, set] = useState<Portfolio[]>([]),
    [days, range] = useState(30);
  useEffect(() => {
    if (p.wallet === "EXAMPLE" || !+p.coveredMarketValue) return;
    try {
      const key = "history:" + p.wallet;
      const old: Portfolio[] = JSON.parse(localStorage.getItem(key) || "[]");
      const list = [
        ...old.filter((h) => h.quotedAt !== p.quotedAt),
        { ...p, holdings: [] },
      ].slice(-200);
      localStorage.setItem(key, JSON.stringify(list));
      set(list);
    } catch {}
  }, [p]);
  const data = points.filter(
    (d) => Date.parse(d.quotedAt) > Date.now() - days * 86400000,
  );
  const max = Math.max(
    1,
    ...data.map((d) => Math.max(+d.marketValueTotal, +d.quotedValue)),
  );
  return (
    <div className="card">
      <div className="between">
        <h2>Liquidity history</h2>
        <div className="flexrow">
          {[7, 30, 90].map((n) => (
            <button key={n} aria-pressed={n === days} onClick={() => range(n)}>
              {n}d
            </button>
          ))}
        </div>
      </div>
      {data.length < 2 ? (
        <p>
          History starts building from your first live check. Snapshots stay in
          this browser.
        </p>
      ) : (
        <>
          <svg
            viewBox="0 0 800 150"
            role="img"
            aria-label="On screen in grey and quoted in mint, by check"
          >
            {(["marketValueTotal", "quotedValue"] as const).map((k, i) => (
              <polyline
                key={k}
                points={data
                  .map(
                    (d, j) =>
                      (j * 800) / (data.length - 1) +
                      "," +
                      (145 - (140 * +d[k]) / max),
                  )
                  .join(" ")}
                fill="none"
                stroke={i ? "#b5ff63" : "#929ba8"}
                strokeWidth="3"
              />
            ))}
          </svg>
          <p>
            On screen (grey) vs quoted (mint) · {data.length} checks, in order.
            Coverage may vary.
          </p>
          <Source />
        </>
      )}
    </div>
  );
}
type Result = {
  quotes: NonNullable<Holding["quote"]>[];
  bought?: string;
  facts?: {
    symbol: string;
    decimals: number;
    price_usd: string;
    volume_usd: { h24: string };
    total_reserve_in_usd: string;
  };
};
export async function loadQuotes(
  mint: string,
  amounts: string[],
  buy = false,
): Promise<Result> {
  const query = new URLSearchParams();
  amounts.forEach((a) => query.append("amount", a));
  if (buy) query.set("buy", "1");
  const r = await fetch("/api/liquidity/" + mint + "?" + query);
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
export function Why({
  p,
  mint,
  now,
}: Props & { mint: string | null; now: number }) {
  const choices = p.holdings.filter((h) => h.quote && !h.isStable);
  const [id, set] = useState(mint || "");
  const h =
    choices.find((h) => h.mint === id) ||
    choices.find((h) => h.symbol === "TOKEN A") ||
    choices[0];
  if (!h) return <p>No quoted non-cash positions available.</p>;
  return (
    <>
      <div className="flexrow">
        {choices.map((a) => (
          <button
            className="pill"
            key={a.mint}
            aria-pressed={h === a}
            onClick={() => set(a.mint)}
          >
            {a.symbol}
          </button>
        ))}
      </div>
      <Curve key={h.mint} h={h} demo={p.wallet === "EXAMPLE"} now={now} />
    </>
  );
}
function Curve({ h, demo, now }: { h: Holding; demo: boolean; now: number }) {
  const [v, set] = useState(1000),
    [result, save] = useState<Result>(),
    [error, fail] = useState("");
  const V = Number(h.marketValue),
    lo = Math.min(100, V / 10),
    L = Math.log(V / lo),
    depth = impliedDepth(V, Number(h.quote!.proceeds));
  const sizes = Array.from(
    { length: demo ? 49 : 8 },
    (_, i) => lo * Math.exp((L * i) / (demo ? 48 : 7)),
  );
  const raw = sizes.map((n, i) =>
    i === sizes.length - 1
      ? h.rawAmount
      : Decimal.max(
          1,
          new Decimal(h.rawAmount).mul(n).div(V).floor(),
        ).toFixed(),
  );
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (demo) return;
    let active = true;
    const unique = [...new Set(raw)];
    loadQuotes(h.mint, unique)
      .then((data) => {
        if (active)
          save({
            ...data,
            quotes: raw.map((n) => data.quotes[unique.indexOf(n)]),
          });
      })
      .catch((e) => {
        if (active) fail(e.message);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  if (!demo && !result)
    return error ? (
      <div className="alertbox between" role="alert">
        {error}
        <button
          onClick={() => {
            fail("");
            retry(attempt + 1);
          }}
        >
          Retry curve
        </button>
      </div>
    ) : (
      <p aria-live="polite">Checking sale sizes with Jupiter…</p>
    );
  if (!demo && new Set(raw).size < 2)
    return (
      <p>
        This holding is too small to split into different sale sizes. Full
        quote: {usd(result!.quotes.at(-1)!.proceeds)}
      </p>
    );
  const ratios = sizes.map((s, i) =>
    demo
      ? valueKept(depth, s)
      : +result!.quotes[i].proceeds / ((+raw[i] / +h.rawAmount) * V),
  );
  const t = v / 1000,
    index = t * (ratios.length - 1),
    a = Math.floor(index),
    r = ratios[a] + ((ratios[a + 1] ?? ratios[a]) - ratios[a]) * (index - a);
  const size = lo * Math.exp(t * L),
    qty = +h.rawAmount / 10 ** h.decimals;
  const y = (ratio: number) => 20 + 190 * (1 - Math.min(1, ratio));
  const points = ratios
    .map((k, i) => 20 + (560 * i) / (ratios.length - 1) + "," + y(k))
    .join(" ");
  const age = result
    ? Math.max(
        0,
        Math.floor((now - Date.parse(result.quotes[0].quotedAt)) / 1000),
      )
    : 0;
  return (
    <div className="cards">
      <section className="card">
        <span className="eyebrow">Sale size · {pct(size / V)} of holding</span>
        <div className="big">{usd(size)}</div>
        <input
          aria-label="Sale size"
          type="range"
          max="1000"
          value={v}
          onChange={(e) => set(+e.target.value)}
        />
        <div className="flexrow">
          {[0.1, 0.25, 0.5, 1].map((n) => (
            <button
              className="pill"
              key={n}
              onClick={() =>
                set(Math.max(0, (1000 * Math.log((n * V) / lo)) / L))
              }
            >
              {n === 1 ? "All of it" : n * 100 + "%"}
            </button>
          ))}
        </div>
        <div className="facts inset">
          <Fact title="You receive" value={usd(size * r)} />
          <Fact
            title="Value kept"
            value={<span className={tone(r)}>{pct(r)}</span>}
          />
          <Fact
            title="Average price"
            value={usd(Number(h.referencePrice) * r)}
          />
        </div>
        <p>
          {demo
            ? "Example model"
            : age >= 30
              ? "Expired snapshot"
              : "Interpolated Jupiter estimates · " + age + "s old"}
          . At this size, {pct(r)} of the reference value comes back.
        </p>
        <Fact title="Quantity held" value={qty.toLocaleString()} />
        <Fact title="Left after sale" value={usd(Math.max(0, V - size))} />
        <Fact
          title="Full route"
          value={(result?.quotes.at(-1) ?? h.quote!).route.join(" → ")}
        />
      </section>
      <section className="card">
        <h2>Liquidity fingerprint</h2>
        <svg
          viewBox="0 0 600 228"
          role="img"
          aria-label={"Value kept " + pct(r)}
        >
          <polygon points={"20,20 " + points + " 580,20"} fill="#b5ff6315" />
          <path d="M20 20H580" stroke="#929ba8" strokeDasharray="6 6" />
          <polyline
            points={points}
            fill="none"
            stroke="#b5ff63"
            strokeWidth="3"
          />
          <line
            x1={20 + t * 560}
            x2={20 + t * 560}
            y1="20"
            y2="220"
            stroke="#b5ff63"
            opacity=".4"
          />
          <circle
            cx={20 + t * 560}
            cy={y(r)}
            r="8"
            fill="black"
            stroke="#b5ff63"
            strokeWidth="4"
          />
        </svg>
        <div className="between caption">
          <span>{usd(lo)}</span>Log scale<span>{usd(V)}</span>
        </div>
        <Fact title="Reference price" value={usd(h.referencePrice)} />
        <Fact
          title="24h volume"
          value={usd(h.pool?.volume24h || result?.facts?.volume_usd.h24)}
        />
        <Fact
          title="Biggest tested sale keeping 95%"
          value={usd(sizes.filter((_, i) => ratios[i] >= 0.95).at(-1))}
        />
        <Source />
      </section>
    </div>
  );
}
export function TokenCheck({ initial }: { initial: string }) {
  const [now, tick] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const [mint, set] = useState(initial),
    [size, amount] = useState("1000"),
    [result, save] = useState<Result>(),
    [msg, say] = useState("");
  async function check() {
    save(undefined);
    if (!valid(mint) || !(+size > 0))
      return say("Enter a valid mint and positive USDC amount.");
    say("Quoting…");
    try {
      save(
        await loadQuotes(
          mint,
          [new Decimal(size).mul(1e6).floor().toFixed()],
          true,
        ),
      );
      say("");
    } catch (e) {
      say((e as Error).message);
    }
  }
  return (
    <section className="card">
      <input
        disabled={msg === "Quoting…"}
        aria-label="Token mint"
        placeholder="Token mint"
        value={mint}
        onChange={(e) => {
          set(e.target.value.trim());
          save(undefined);
        }}
      />
      <label htmlFor="buySize">If I bought (USDC)</label>
      <input
        id="buySize"
        disabled={msg === "Quoting…"}
        className="big"
        type="number"
        value={size}
        onChange={(e) => {
          amount(e.target.value);
          save(undefined);
        }}
      />
      <button className="primary" disabled={msg === "Quoting…"} onClick={check}>
        Check round trip
      </button>
      {msg}
      {result && (
        <>
          <h2>
            {now > Date.parse(result.quotes[0].expiresAt)
              ? "Expired · Check again"
              : usd(result.quotes[0].proceeds) + " could come back"}
          </h2>
          <p>
            Value kept: {pct(+result.quotes[0].proceeds / +size)}. Independent
            buy and sell quotes. Your buy may change the pool. Snapshot{" "}
            {result.quotes[0].quotedAt}, valid for 30 seconds.
          </p>
          {result.facts && (
            <Fact
              title="Tokens received"
              value={
                new Decimal(result.bought!)
                  .div(10 ** result.facts.decimals)
                  .toString() +
                " " +
                result.facts.symbol
              }
            />
          )}
          <Source />
        </>
      )}
    </section>
  );
}
export function Receipt({ p }: Props) {
  return (
    <div className="cards">
      <div>
        <div className="paper uw-print">
          <h2>UNWIND / {p.wallet === "EXAMPLE" ? "EXAMPLE" : "SNAPSHOT"}</h2>
          <div className="rule">{p.wallet}</div>
          {p.holdings.map((h) => (
            <div className="between rule" key={h.mint}>
              {h.symbol}
              <span>{usd(h.quote?.proceeds)}</span>
            </div>
          ))}
          <div className="rule">
            Market {+p.marketValueTotal ? usd(p.marketValueTotal) : "—"} ·
            Priced value covered {+p.marketValueTotal ? pct(p.coverage) : "—"} ·{" "}
            {p.holdings.filter((h) => h.quote).length} of {p.holdings.length}{" "}
            holdings quoted
          </div>
          <h2>Quoted {p.coverage ? usd(p.quotedValue) : "—"}</h2>
          {p.quotedAt} · Unsigned
        </div>
        <div className="uw-tear" />
      </div>
      <div className="card">
        {p.wallet !== "EXAMPLE" ? (
          <div className="noprint">
            <Passport p={p} />
            <hr style={{ border: "1px solid #262d36", marginTop: 24 }} />
          </div>
        ) : (
          <p>
            Analyse a wallet you control to sign a Liquidity Passport. Example
            receipts are print-only.
          </p>
        )}
        <h2>Save a snapshot</h2>
        <p>
          This unsigned receipt does not prove ownership, lock funds or promise
          future proceeds. Independent quotes expire after 30 seconds.
        </p>
        <button className="primary noprint" onClick={() => window.print()}>
          Print or save PDF
        </button>
        <Source />
      </div>
    </div>
  );
}
export function Tools({ url }: Nav) {
  return (
    <div className="cards">
      {Object.keys(meta)
        .slice(4)
        .filter((t) => t !== "more")
        .map((t) => (
          <Link className="card" key={t} href={url(t)}>
            <h2>{meta[t][0]} →</h2>
            <p>{meta[t][1]}</p>
          </Link>
        ))}
      <Link className="card" href="/method">
        Methodology ↗
      </Link>
    </div>
  );
}
