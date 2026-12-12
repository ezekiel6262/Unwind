"use client";
import { useState, useEffect } from "react";
import bs58 from "bs58";
import { QRCodeSVG } from "qrcode.react";
import type { PortfolioAssessment } from "../handoff/logic/types";
type Snapshot = {
  wallet?: string;
  mode: string;
  at: string;
  expires: string;
  once: boolean;
  value: string;
  positions?: {
    mint: string;
    symbol: string;
    amount: string | null;
    status: string;
  }[];
  digest?: string;
};
type Proof = { snapshot: Snapshot; statement?: string; signature?: string };
type Challenge = Proof & { nonce: string; statement: string };
export async function send<T>(data: object): Promise<T> {
  const res = await fetch("/api/passport", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    cache: "no-store",
    referrerPolicy: "no-referrer",
  });
  const reply = await res.json();
  if (!res.ok) throw Error(reply.error);
  return reply;
}
export function Paper({ s, label }: { s: Snapshot; label: string }) {
  return (
    <div>
      <div className="paper uw-print">
        <h2>UNWIND / {label}</h2>
        <div className="rule">
          {s.wallet || "Wallet address withheld"}
          <br />
          {new Date(s.at).toUTCString()}
        </div>
        {s.positions?.map((h) => (
          <div className="rule" key={h.mint}>
            <div className="between">
              <b>{h.symbol}</b>
              {h.amount === null
                ? h.status.replaceAll("_", " ")
                : h.amount + " USDC"}
            </div>
            <div style={{ fontSize: 11 }}>{h.mint}</div>
          </div>
        ))}
        <div className="rule">
          {s.mode === "some"
            ? "Selected positions only"
            : s.mode === "threshold"
              ? "Threshold only"
              : "Quoted holdings"}
          <h2>{s.value} USDC</h2>
        </div>
        <p style={{ color: "#454545" }}>
          Independent quote snapshot. Prices can change in seconds. Funds are
          not locked.
        </p>
        <div className="rule">
          Link expires {new Date(s.expires).toUTCString()} ·{" "}
          {s.once ? "One opening" : "Reusable"}
        </div>
      </div>
      <div className="uw-tear" />
    </div>
  );
}
export function Passport({ p }: { p: PortfolioAssessment }) {
  const [mode, choose] = useState("full"),
    [hours, setHours] = useState(24),
    [once, single] = useState(false),
    [threshold, setThreshold] = useState(
      String(Math.max(1, Math.floor(+p.quotedValue * 0.9))),
    ),
    [mints, select] = useState<string[]>([]);
  const [challenge, save] = useState<Challenge>(),
    [link, share] = useState(""),
    [busy, wait] = useState(false),
    [err, fail] = useState(""),
    [copied, copy] = useState(false);
  async function proceed() {
    wait(true);
    fail("");
    try {
      if (!challenge) {
        const data = await send<Challenge>({
          action: "prepare",
          wallet: p.wallet,
          mode,
          hours,
          once,
          threshold: mode === "threshold" ? threshold : "1",
          mints: mode === "some" ? mints : [],
        });
        if (
          data.snapshot.mode !== mode ||
          !data.statement.includes("Wallet: " + p.wallet + "\n")
        )
          throw Error("Unexpected wallet or disclosure.");
        save(data);
        return;
      }
      const { PhantomWalletAdapter } =
        await import("@solana/wallet-adapter-phantom");
      const adapter = new PhantomWalletAdapter();
      if (adapter.readyState !== "Installed")
        throw Error("Open this wallet in a browser with Phantom installed.");
      await adapter.connect();
      if (adapter.publicKey?.toBase58() !== p.wallet)
        throw Error("Select the wallet shown here in Phantom before signing.");
      const signature = bs58.encode(
        await adapter.signMessage(
          new TextEncoder().encode(challenge.statement),
        ),
      );
      const { token } = await send<{ token: string }>({
        action: "issue",
        nonce: challenge.nonce,
        signature,
      });
      share(location.origin + "/r#" + token);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Could not sign.");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="stack">
      <h2>Liquidity Passport</h2>
      {!challenge ? (
        <>
          <p>
            Choose what to share. Unwind fetches fresh quotes and stores a
            pending snapshot for three minutes. Sign a free message in Phantom
            to issue the link.
          </p>
          <div className="flexrow">
            {[
              ["full", "Everything"],
              ["some", "Some assets"],
              ["threshold", "Threshold"],
            ].map(([k, v]) => (
              <button
                key={k}
                disabled={busy}
                aria-pressed={mode === k}
                onClick={() => choose(k)}
              >
                {v}
              </button>
            ))}
          </div>
          {mode === "threshold" ? (
            <>
              <label>
                Minimum USDC to prove{" "}
                <input
                  disabled={busy}
                  type="number"
                  min="1"
                  step="1"
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                />
              </label>
              <p>
                The recipient sees only the threshold, time and verification
                result. Unwind checks and stores your wallet address privately.
              </p>
            </>
          ) : (
            <p>
              Your public wallet address is visible. Anyone with it can look up
              other balances.
            </p>
          )}
          {mode === "some" &&
            p.holdings
              .filter((h) => h.quote)
              .map((h) => (
                <label className="between" key={h.mint}>
                  {h.symbol}
                  <input
                    disabled={busy}
                    type="checkbox"
                    checked={mints.includes(h.mint)}
                    onChange={(e) =>
                      select(
                        e.target.checked
                          ? [...mints, h.mint]
                          : mints.filter((m) => m !== h.mint),
                      )
                    }
                  />
                </label>
              ))}
          <span className="eyebrow">Link lifetime</span>
          <div className="flexrow">
            {[1, 24, 168].map((n) => (
              <button
                key={n}
                disabled={busy}
                aria-pressed={hours === n}
                onClick={() => setHours(n)}
              >
                {n === 168 ? "7 days" : n + "h"}
              </button>
            ))}
          </div>
          <label>
            <input
              type="checkbox"
              disabled={busy}
              checked={once}
              onChange={(e) => single(e.target.checked)}
            />{" "}
            One opening only
          </label>
          <p>
            Anyone with the link can save a copy. Stored records are scheduled
            for deletion within ten minutes of expiry or one-time use.
          </p>
        </>
      ) : (
        <>
          <Paper s={challenge.snapshot} label={link ? "SIGNED" : "REVIEW"} />
          {link ? (
            <>
              <div className="between">
                <QRCodeSVG
                  value={link}
                  marginSize={4}
                  size={172}
                  title="Scan to verify this receipt"
                />
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      copy(true);
                    } catch {
                      fail("Copy the link below manually.");
                    }
                  }}
                >
                  {copied ? "Copied" : "Copy receipt link"}
                </button>
              </div>
              <code>{link}</code>
              {once ? (
                <p>
                  Opening and verifying the link will use its single view. Share
                  it directly with the recipient.
                </p>
              ) : (
                <a target="_blank" rel="noreferrer" href={link}>
                  Open verification page ↗
                </a>
              )}
              <p>
                Save the URL before leaving this page. It cannot be recovered.
              </p>
            </>
          ) : (
            <>
              <p>
                Review the new snapshot above and the exact message below. Sign
                within three minutes.
              </p>
              <pre
                className="inset num"
                style={{ whiteSpace: "pre-wrap", fontSize: 12 }}
              >
                {challenge.statement}
              </pre>
            </>
          )}
          <button
            disabled={busy}
            onClick={() => {
              save(undefined);
              share("");
              copy(false);
              fail("");
            }}
          >
            {link ? "Create another" : "Back to settings"}
          </button>
        </>
      )}
      {!link && (
        <button
          className="primary"
          disabled={busy || (!challenge && mode === "some" && !mints.length)}
          onClick={proceed}
        >
          {busy
            ? "Working…"
            : challenge
              ? "Sign message with Phantom"
              : "Prepare fresh snapshot"}
        </button>
      )}
      {err && (
        <div role="alert" className="red">
          {err}
        </div>
      )}
    </div>
  );
}
export function Verify() {
  const [id, set] = useState(""),
    [proof, save] = useState<Proof>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [now, tick] = useState(Date.now());
  useEffect(() => {
    set(location.hash.slice(1));
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  async function verify() {
    wait(true);
    fail("");
    try {
      save(
        await send<Proof>({
          action: "read",
          token: id.trim().split("#").at(-1),
        }),
      );
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const secs = proof
    ? Math.ceil((Date.parse(proof.snapshot.expires) - now) / 1000)
    : 0;
  return (
    <main className="dash wrap">
      <div className="titleblock">
        <a href="/">
          <img src="/wordmark.svg" alt="Unwind" />
        </a>
        <h1>Verify a liquidity receipt</h1>
      </div>
      {!proof ? (
        <div className="card">
          <label htmlFor="receipt">Receipt link or code</label>
          <input
            id="receipt"
            autoComplete="off"
            value={id}
            disabled={busy}
            onChange={(e) => set(e.target.value)}
          />
          <p>
            Verifying a one-time receipt consumes its only view. No wallet
            connection required.
          </p>
          <button disabled={!id || busy} className="primary" onClick={verify}>
            {busy ? "Checking…" : "Verify receipt"}
          </button>
          {error && (
            <p role="alert" className="red">
              {error}
            </p>
          )}
        </div>
      ) : secs <= 0 ? (
        <p>This link has expired.</p>
      ) : (
        <div className="cards">
          <Paper s={proof.snapshot} label="VERIFIED" />
          <div className="card">
            <h2 className="green">Wallet signature verified</h2>
            <p>
              Unwind checked the wallet signature and the recorded snapshot.
              This establishes wallet control when signed. It cannot establish
              current ownership or guarantee a sale.
            </p>
            <p>
              {proof.snapshot.once
                ? "One-time view consumed."
                : "Link valid for " + secs + "s."}{" "}
              Quote freshness is separate from link expiry.
            </p>
            {proof.statement && (
              <details>
                <summary>Signed message and signature</summary>
                <pre style={{ whiteSpace: "pre-wrap" }}>{proof.statement}</pre>
                <code>{proof.signature}</code>
              </details>
            )}
            <p>
              Market data provided by{" "}
              <a href="https://www.coingecko.com">CoinGecko</a>. Independent
              Jupiter quotes. <a href="/method">Methodology</a>
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
