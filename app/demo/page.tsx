export const metadata = { title: "Watch the Unwind demo | Solana liquidity" };

export default function Demo() {
  return (
    <div className="dash">
      <main className="wrap stack" style={{ maxWidth: 960, paddingBlock: 32 }}>
        <div className="between">
          <a href="/">
            <img src="/wordmark.svg" width="142" alt="Unwind home" />
          </a>
          <a className="btn" href="/app">
            Open app ↗
          </a>
        </div>
        <div className="titleblock">
          <div className="eyebrow">Product walkthrough · 1:38</div>
          <h1>See Unwind in action</h1>
          <p>
            Follow a sample Solana wallet from its displayed balance to an
            estimated USDC exit.
          </p>
        </div>
        <video
          controls
          playsInline
          preload="metadata"
          src="/unwind.mp4"
          aria-label="Narrated Unwind walkthrough"
          style={{
            width: "100%",
            aspectRatio: "16/9",
            background: "#090b0e",
            borderRadius: 16,
          }}
        />
        <div className="between">
          <a
            className="btn primary"
            href="/download/unwind.mp4"
            download="Unwind.mp4"
          >
            Download video ↓
          </a>
          <span className="caption">
            MP4 · 5.2 MB · English narration and captions
          </span>
        </div>
      </main>
    </div>
  );
}
