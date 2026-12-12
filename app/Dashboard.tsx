"use client";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { valid } from "../lib/address";
import { meta } from "./meta";
import fixture from "../handoff/fixtures/example-wallet.json";
import type { PortfolioAssessment as Portfolio } from "../handoff/logic/types";
import { Worth, Why, Tools, TokenCheck, Receipt } from "./Views";
import { Guardian } from "./Guardian";
import { Planner } from "./Planner";
const sample = { ...fixture, ...fixture.totals } as Portfolio;
const tabs = ["worth", "why", "whatif", "cash", "exit", "receipt", "more"];
const labels = [
  "Worth",
  "Why",
  "What if",
  "Cash",
  "Exit plan",
  "Receipt",
  "More tools",
];
export default function Dashboard() {
  const [, , address = "example", , tool] = usePathname().split("/");
  const params = useSearchParams(),
    key = tool || params.get("tab") || "worth",
    tab = Object.hasOwn(meta, key) ? key : "worth";
  const demo = address === "example",
    base = demo ? "/app" : "/app/" + address;
  const url = (t: string) =>
    tabs.includes(t) ? base + "?tab=" + t : "/app/" + address + "/tools/" + t;
  const [revision, refresh] = useState(0),
    [last, setLast] = useState<Portfolio>(),
    [input, setInput] = useState(""),
    [error, fail] = useState(""),
    [apiError, setApiError] = useState(""),
    [busy, setBusy] = useState(false),
    [now, tick] = useState(0);
  const p =
    tab === "watch"
      ? undefined
      : demo
        ? sample
        : last?.wallet === address
          ? last
          : undefined;
  useEffect(() => {
    tick(Date.now());
    const i = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  useEffect(() => {
    setApiError("");
    fail("");
    setBusy(false);
    if (demo || tab === "check" || tab === "watch") return;
    if (!valid(address)) {
      setApiError("Invalid Solana wallet address");
      return;
    }
    const c = new AbortController();
    setBusy(true);
    fetch("/api/portfolio/" + address, { signal: c.signal })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw Error(data.error);
        if (data.isMint) {
          location.replace("/app/" + address + "/tools/check");
          return;
        }
        setLast(data);
      })
      .catch((e) => {
        if (!c.signal.aborted) setApiError(e.message);
      })
      .finally(() => {
        if (!c.signal.aborted) setBusy(false);
      });
    return () => c.abort();
  }, [address, revision, demo, tab === "check" || tab === "watch"]);
  function analyse(a: string) {
    if (!valid(a)) {
      fail("Enter a valid Solana address.");
      return;
    }
    location.assign("/app/" + a);
  }
  async function connect() {
    try {
      const { PhantomWalletAdapter } =
        await import("@solana/wallet-adapter-phantom");
      const adapter = new PhantomWalletAdapter();
      if (adapter.readyState !== "Installed") throw Error();
      await adapter.connect();
      if (adapter.publicKey) analyse(adapter.publicKey.toBase58());
    } catch {
      fail(
        "Could not connect Phantom. Unlock the extension or paste a public address.",
      );
    }
  }
  const age = p
    ? Math.max(0, Math.floor((now - Date.parse(p.quotedAt)) / 1000))
    : 0;
  const down =
    apiError || p?.holdings.some((h) => h.status === "provider_failure");
  const expired = !demo && age >= 30 && p?.holdings.some((h) => h.quote);
  function nav(mobile: boolean) {
    return (
      <nav aria-label="Sections" className={mobile ? "mobilebar" : "tabs wrap"}>
        {tabs.map((t, i) =>
          mobile && [4, 5].includes(i) ? null : (
            <Link
              key={t}
              href={url(t)}
              aria-current={
                tab === t ||
                (t === "more" &&
                  (!tabs.includes(tab) ||
                    (mobile && ["exit", "receipt"].includes(tab))))
                  ? "page"
                  : undefined
              }
            >
              {!mobile && <small>0{i + 1}</small>}
              {mobile && i === 6 ? "More" : labels[i]}
            </Link>
          ),
        )}
      </nav>
    );
  }
  return (
    <div className="dash">
      <header>
        <div className="wrap flexrow">
          <a href="/" className="flexrow">
            <img src="/wordmark.svg" alt="Unwind" width="142" />
          </a>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              analyse(input.trim());
            }}
          >
            <input
              aria-label="Solana address"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste a Solana wallet or token mint"
            />
            <button className="primary">Analyse</button>
          </form>
          {demo ? (
            <span className="caption">Example · Read-only</span>
          ) : (
            <button className="plain" onClick={() => refresh(revision + 1)}>
              <span className={expired || busy ? "amber" : "green"}>● </span>
              {busy
                ? "Quoting…"
                : down
                  ? "Provider issue"
                  : expired
                    ? "Expired · Refresh"
                    : p?.holdings.some((h) => h.quote)
                      ? "Live, " + age + "s ago"
                      : "Refresh"}
            </button>
          )}
          <button className="connect" onClick={connect}>
            Connect wallet
          </button>
        </div>
      </header>
      {nav(false)}
      <main className="wrap">
        {(error || apiError) && (
          <div role="alert" className="alertbox between">
            {error || apiError}
            <Link href="/app" onClick={() => fail("")}>
              Use example wallet
            </Link>
            {apiError && (
              <button onClick={() => refresh(revision + 1)}>Retry</button>
            )}
          </div>
        )}
        <div className="titleblock">
          {tool && <Link href={url("more")}>← All tools</Link>}
          <div className="eyebrow">
            {demo
              ? "Example wallet"
              : "Wallet " +
                address.slice(0, 4) +
                "..." +
                address.slice(-4)}{" "}
            {p && " / " + p.holdings.length + " holdings"}
          </div>
          <h1>{meta[tab][0]}</h1>
          <p>{meta[tab][1]}</p>
        </div>
        <div className="stack">
          {down && !apiError && (
            <div role="alert" className="alertbox between">
              Some provider data is unavailable. Missing values are excluded.
              <button onClick={() => refresh(revision + 1)}>Retry</button>
            </div>
          )}
          {expired && (
            <div className="amber">
              Snapshot only · Quotes expired ({age}s old). Refresh for a new
              assessment.
            </div>
          )}
          {tab === "watch" ? (
            <Guardian key={address + revision} address={address} />
          ) : tab === "check" ? (
            <TokenCheck initial={demo ? "" : address} />
          ) : busy || (!p && !apiError) ? (
            <Loading />
          ) : !p ? null : !p.holdings.length ? (
            <div className="card">
              <h2>This wallet is empty</h2>
              <p>No SOL or token balances found. Did you enter a mint?</p>
              <Link href={url("check")}>Check a token instead →</Link>
              <Link href="/app">Try the example wallet</Link>
            </div>
          ) : (
            <div className="stack" key={address + tab + revision}>
              {tab === "worth" ? (
                <Worth p={p} url={url} />
              ) : tab === "why" ? (
                <Why p={p} mint={params.get("mint")} now={now} />
              ) : tab === "receipt" ? (
                <Receipt p={p} />
              ) : tab === "more" ? (
                <Tools url={url} />
              ) : (
                <Planner p={p} tab={tab} now={now} />
              )}
            </div>
          )}
        </div>
        <footer className="between">
          <span>
            Market data provided by{" "}
            <a href="https://www.coingecko.com">CoinGecko</a>. Quotes from
            Jupiter. Balances via Solana RPC.
          </span>
          {demo && "Example data, read-only"}
          <a href="/method">Methodology ↗</a>
        </footer>
      </main>
      {nav(true)}
    </div>
  );
}
function Loading() {
  const [step, set] = useState(0);
  useEffect(() => {
    const i = setInterval(() => set((s) => Math.min(3, s + 1)), 1500);
    return () => clearInterval(i);
  }, []);
  return (
    <div aria-live="polite" className="cards">
      <div className="card">
        <span className="eyebrow">Working on it</span>
        {[
          "Reading balances",
          "Matching on CoinGecko",
          "Asking Jupiter for quotes",
          "Checking routes",
        ].map((s, i) => (
          <span className={i === step ? "green" : "caption"} key={s}>
            ○ {s}
          </span>
        ))}
      </div>
      <div className="card">
        {[1, 2, 3].map((i) => (
          <div key={i} className="inset" />
        ))}
      </div>
    </div>
  );
}
