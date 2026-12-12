import { useEffect, useState } from "react";
import Link from "next/link";
import { valid } from "../lib/address";
import type { Rules, State } from "../supabase/functions/guardian/model";
import { Fact, usd, pct, Source } from "./Views";
type Monitor = Pick<State, "points" | "alerts"> & {
  wallet: string;
  rules: Rules;
  expires: string;
  next: string;
  failed: boolean;
  last: string | null;
};
const defaults: Rules = { floor: 75, drop: 15, recover: 90, routes: true };
const prefix = "uw.monitor.";
const key = (wallet: string) => prefix + wallet;
const stamp = (time: string | number) =>
  new Date(time).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
async function call(
  wallet: string,
  action: string,
  rules?: Rules,
): Promise<Monitor | null> {
  const k = key(wallet);
  let token = localStorage.getItem(k);
  if (!token) {
    if (action !== "start") return null;
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
    localStorage.setItem(k, token);
  }
  const res = await fetch("/api/guardian", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wallet, token, action, rules }),
    cache: "no-store",
  });
  const data = await res.json();
  if (localStorage.getItem(k) !== token) return null;
  if (res.status === 404 || data.deleted) {
    localStorage.removeItem(k);
    localStorage.removeItem("read:" + k);
    return null;
  }
  if (!res.ok) {
    if (action === "start" && [400, 409].includes(res.status))
      localStorage.removeItem(k);
    throw Error(data.error || "Guardian is unavailable.");
  }
  if (data.wallet !== wallet)
    throw Error("This monitor belongs to a different wallet.");
  return data;
}
export function GuardianLink({
  wallet,
  href,
}: {
  wallet: string;
  href: string;
}) {
  const [status, set] = useState("Watch this wallet");
  useEffect(() => {
    if (wallet === "EXAMPLE") {
      set("Explore example");
      return;
    }
    call(wallet, "read")
      .then((m) => {
        if (!m) return;
        const n = m.alerts.filter(
          (a) => a.at > Number(localStorage.getItem("read:" + key(wallet))),
        ).length;
        set(
          n
            ? n + " unread alerts"
            : m.failed
              ? "Check monitor"
              : "Monitoring active",
        );
      })
      .catch(() => set("Open monitor"));
  }, [wallet]);
  return (
    <Link className="card" href={href}>
      <div className="between">
        <h2>Liquidity Guardian</h2>
        <span className="green">{status} →</span>
      </div>
      <p>
        Get in-app warnings when your exit value falls or a route disappears.
      </p>
    </Link>
  );
}
function Chart({ points }: { points: Monitor["points"] }) {
  const [index, set] = useState<number>();
  const i = Math.min(index ?? points.length - 1, points.length - 1),
    p = points[i];
  if (!p)
    return (
      <p>
        History starts after the first scheduled check. This can take a few
        minutes.
      </p>
    );
  const max = Math.max(
    ...points.map((v) => Math.max(v.out ?? 0, v.market ?? 0)),
    1e-12,
  );
  const x = (n: number) =>
    points.length === 1
      ? 300
      : 10 +
        (580 * (points[n].at - points[0].at)) /
          (points.at(-1)!.at - points[0].at);
  const y = (n: number) => 170 - (155 * n) / max;
  return (
    <>
      <div className="between caption">
        <span>● On screen</span>
        <span className="green">● Quoted USDC</span>
        <span>{points.length} checks</span>
      </div>
      <svg
        viewBox="0 0 600 185"
        role="img"
        aria-label="Reference value in grey and quoted proceeds in green over time"
      >
        {[15, 92, 170].map((t) => (
          <line key={t} x1="0" x2="600" y1={t} y2={t} stroke="#303944" />
        ))}
        <line
          x1={x(i)}
          x2={x(i)}
          y1="0"
          y2="180"
          stroke="#959da8"
          strokeDasharray="4 4"
        />
        {(["market", "out"] as const).map((k) => (
          <g
            key={k}
            stroke={k === "market" ? "#929ba8" : "#b5ff63"}
            fill={k === "market" ? "#929ba8" : "#b5ff63"}
          >
            {points.map((v, j) => {
              const val = v[k],
                prev = points[j - 1]?.[k];
              return val == null ? null : (
                <g key={v.at}>
                  {prev != null && (
                    <line
                      strokeWidth="3"
                      x1={x(j - 1)}
                      y1={y(prev)}
                      x2={x(j)}
                      y2={y(val)}
                    />
                  )}
                  <circle cx={x(j)} cy={y(val)} r={j === i ? 6 : 3} />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      {points.length > 1 && (
        <input
          type="range"
          aria-label="Observation"
          min={0}
          max={points.length - 1}
          value={i}
          onChange={(e) => set(+e.target.value)}
        />
      )}
      <div className="caption">
        {stamp(p.at)} · {p.count} of {p.total} holdings quoted
      </div>
      <div className="facts">
        <Fact title="On screen" value={usd(p.market)} />
        <Fact title="Quoted" value={usd(p.out)} />
        <Fact title="Score" value={p.score?.toFixed(1) ?? "—"} />
        <Fact
          title="Priced value covered"
          value={p.market ? pct(p.coverage) : "—"}
        />
      </div>
      <p>
        Coverage and balances can change between checks. Gaps represent
        unavailable values.
      </p>
      <Source />
    </>
  );
}
const example: Monitor = {
  wallet: "example",
  rules: defaults,
  failed: false,
  last: null,
  next: "",
  expires: "",
  points: [10000, 10200, 10500, 10400].map((market, i) => ({
    market,
    out: [9800, 9670, 6200, 6300][i],
    at: Date.UTC(2026, 11, 12, i * 6),
    coverage: 1,
    score: [98, 94.8, 59, 60.6][i],
    count: 1,
    total: 1,
  })),
  alerts: [
    {
      at: Date.UTC(2026, 11, 12, 18),
      title: "TOKEN A · Silent Crash",
      detail:
        "Proceeds fell from 9,670 to 6,300 USDC while the reference value rose. Two checks confirmed the decline.",
    },
  ],
};
export function Guardian({ address }: { address: string }) {
  const demo = address === "example";
  const [monitor, set] = useState<Monitor | null>(demo ? example : null),
    [rules, edit] = useState(defaults),
    [busy, wait] = useState(true),
    [msg, say] = useState(""),
    [error, fail] = useState(""),
    [read, mark] = useState(0),
    [other, list] = useState<string[]>([]),
    [confirm, ask] = useState(false);
  async function run(action: string) {
    wait(true);
    say("");
    fail("");
    try {
      const m = await call(address, action, rules);
      set(m);
      edit(m?.rules || defaults);
      ask(false);
      if (action === "save") say("Rules saved for the next check.");
      if (action === "stop") say("Monitoring stopped. Stored history deleted.");
      if (action === "start")
        say("Monitoring enabled. Your first check is queued.");
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    try {
      list(
        Object.keys(localStorage)
          .filter((k) => k.startsWith(prefix))
          .map((k) => k.slice(prefix.length))
          .filter((a) => a !== address && valid(a)),
      );
      mark(Number(localStorage.getItem("read:" + key(address))));
      if (!demo && valid(address)) {
        void run("read");
        return;
      }
      wait(false);
    } catch {
      fail("Enable browser storage to manage a monitor.");
    }
  }, [address]);
  if (!demo && !valid(address))
    return <p>Enter a valid public Solana address.</p>;
  const unread = monitor?.alerts.filter((a) => a.at > read).length || 0;
  return (
    <div className="stack">
      {other.length > 0 && (
        <div className="flexrow">
          <span className="eyebrow">Saved on this device</span>
          {other.map((a) => (
            <Link key={a} className="btn" href={"/app/" + a + "/tools/watch"}>
              {a.slice(0, 5)}…{a.slice(-4)}
            </Link>
          ))}
        </div>
      )}
      {demo ? (
        <div className="inset">
          Illustrative history · No active monitor. Paste a public wallet above,
          then open Liquidity Guardian to start.
        </div>
      ) : (
        <div className="card">
          <div className="between">
            <span className="eyebrow">
              {busy
                ? "Checking…"
                : monitor
                  ? "● Active · Free pilot"
                  : "Free pilot · 7 days"}
            </span>
            <button disabled={busy} onClick={() => run("read")}>
              Refresh status
            </button>
          </div>
          <span className="num">{address}</span>
          {monitor ? (
            <>
              <div className="facts">
                <Fact
                  title="Last successful check"
                  value={
                    monitor.points.length
                      ? stamp(monitor.points.at(-1)!.at)
                      : "Pending"
                  }
                />
                <Fact
                  title="Next check, approx."
                  value={monitor.last ? stamp(monitor.next) : "Queued"}
                />
                <Fact title="Expires" value={stamp(monitor.expires)} />
              </div>
              {monitor.failed && (
                <p className="amber">
                  Latest check pending or unavailable. No loss inferred.
                </p>
              )}
            </>
          ) : (
            <p>
              Check this public wallet about every six hours while the browser
              is closed. Your wallet address, position comparisons and alerts
              are stored for seven days. This browser holds the private
              management key. Clearing browser data loses access until expiry.
              No signing or payments.
            </p>
          )}
        </div>
      )}
      {error && (
        <div className="alertbox" role="alert">
          {error}
        </div>
      )}
      {msg && (
        <div role="status" className="green">
          {msg}
        </div>
      )}
      <div className="cards">
        <section className="card">
          <div className="between">
            <h2>Alert rules</h2>
            <span className="caption">In-app only</span>
          </div>
          {(
            [
              ["floor", "Score falls below", 0, 100],
              ["drop", "Exit value drops by", 5, 90],
              ["recover", "Value kept recovers to", 50, 100],
            ] as const
          ).map(([k, name, min, max]) => (
            <label key={k}>
              <span className="between">
                {name}
                <span className="green num">
                  {rules[k]}
                  {k === "floor" ? " / 100" : "%"}
                </span>
              </span>
              <input
                type="range"
                min={min}
                max={max}
                value={rules[k]}
                disabled={busy}
                onChange={(e) => edit({ ...rules, [k]: +e.target.value })}
              />
            </label>
          ))}
          <label className="between">
            Route disappears or returns
            <input
              type="checkbox"
              checked={rules.routes}
              disabled={busy}
              onChange={(e) => edit({ ...rules, routes: e.target.checked })}
            />
          </label>
          <div className="inset">
            <b>Silent Crash detection</b>
            <p>
              Two checks must confirm a {rules.drop}% drop in quoted proceeds
              while the reference value stays within 2% of its starting value or
              rises. A balance change resets the comparison.
            </p>
          </div>
          {!demo && (
            <>
              <button
                className="primary"
                disabled={busy || (!!error && !monitor)}
                onClick={() => run(monitor ? "save" : "start")}
              >
                {monitor ? "Save rules" : "Start free monitoring"}
              </button>
              {monitor &&
                (confirm ? (
                  <div className="flexrow">
                    <button disabled={busy} onClick={() => run("stop")}>
                      Delete monitor and history
                    </button>
                    <button onClick={() => ask(false)}>Cancel</button>
                  </div>
                ) : (
                  <button disabled={busy} onClick={() => ask(true)}>
                    Stop monitoring
                  </button>
                ))}
            </>
          )}
        </section>
        <div className="stack" style={{ alignContent: "start" }}>
          <section className="card">
            <div className="between">
              <h2>Alert inbox · {unread}</h2>
              {!demo && unread > 0 && (
                <button
                  onClick={() => {
                    const latest = monitor!.alerts[0].at;
                    localStorage.setItem(
                      "read:" + key(address),
                      String(latest),
                    );
                    mark(latest);
                  }}
                >
                  Mark all read
                </button>
              )}
            </div>
            {!monitor?.alerts.length ? (
              <p>
                Alerts will appear here after a rule is triggered. Refresh
                status to check for updates.
              </p>
            ) : (
              <div style={{ maxHeight: 300, overflowY: "auto" }}>
                {monitor.alerts.map((a, i) => (
                  <div className="rule" key={i}>
                    <b className={a.at > read ? "amber" : ""}>{a.title}</b>
                    <p>{a.detail}</p>
                    <small>{stamp(a.at)}</small>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="card">
            <h2>Scheduled liquidity history</h2>
            <Chart points={monitor?.points || []} />
          </section>
        </div>
      </div>
      <p>
        Ten concurrent monitors across the free pilot. Missed checks and changes
        between samples may go undetected. Guardian never trades.
      </p>
    </div>
  );
}
