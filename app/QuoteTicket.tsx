"use client";
import { useEffect, useState } from "react";
import { basket, sizes, type Row } from "../lib/market";
const usd = (v: number) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
export default function QuoteTicket() {
  const [mint, select] = useState(basket[0].mint),
    [size, choose] = useState(""),
    [row, set] = useState<Row>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [now, tick] = useState(0);
  useEffect(() => {
    if (!row?.time) return;
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, [row]);
  function reset() {
    set(undefined);
    fail("");
  }
  async function quote() {
    reset();
    wait(true);
    try {
      const res = await fetch("/api/index?mint=" + mint + "&size=" + size, {
        signal: AbortSignal.timeout(25000),
      });
      const data = await res.json();
      if (!res.ok) throw Error();
      const r: Row = data.rows[0];
      if (r.status === "no_route")
        fail("No USDC route at this size. Try a smaller sale.");
      else if (
        r.status === "quoted" &&
        r.time &&
        r.out &&
        r.kept !== undefined
      ) {
        tick(Date.now());
        set(r);
      } else throw Error();
    } catch {
      fail("Quote unavailable. Try again shortly.");
    } finally {
      wait(false);
    }
  }
  const seconds = row?.time
    ? Math.min(30, Math.ceil((row.time + 30000 - now) / 1000))
    : 0;
  const current = seconds > 0 ? row : undefined;
  return (
    <aside className="ticket">
      <div className="ticketPaper">
        <div className="between">
          <b>UNWIND</b>
          <span>SOLANA / USDC</span>
        </div>
        <h2>Check a sale</h2>
        <label>
          Token
          <select
            disabled={busy}
            value={mint}
            onChange={(e) => {
              reset();
              select(e.target.value);
            }}
          >
            {basket.map((t) => (
              <option key={t.mint} value={t.mint}>
                {t.symbol} · {t.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sale size
          <select
            disabled={busy}
            value={size}
            onChange={(e) => {
              reset();
              choose(e.target.value);
            }}
          >
            <option value="">Choose a USD amount</option>
            {sizes.map((n) => (
              <option key={n} value={n}>
                {usd(n)}
              </option>
            ))}
          </select>
        </label>
        <button disabled={busy || !size} onClick={quote}>
          {busy
            ? "Checking routes…"
            : row
              ? "Refresh quote ↻"
              : "Get live quote →"}
        </button>
        <div role="status" className="ticketResult">
          {current ? (
            <>
              <div className="between">
                USDC out <strong>{usd(Number(current.out))}</strong>
              </div>
              <div className="between">
                Value kept <b>{(100 * current.kept!).toFixed(2)}%</b>
              </div>
              <small>
                {current.symbol} · Expires in {seconds}s · Before network fees
              </small>
            </>
          ) : (
            error ||
            (row
              ? "Quote expired. Refresh to check again."
              : "CoinGecko prices · Jupiter quotes. No wallet or signature required.")
          )}
        </div>
        <a href="/markets">Compare tokens in the Index ↗</a>
      </div>
      <div className="uw-tear" />
    </aside>
  );
}
