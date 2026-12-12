# Unwind

Read-only Solana portfolio analysis for the CoinGecko Long Tail Trading & Financial Markets track. The supplied reference files live in handoff/. The app uses React and Next.js App Router, Geist fonts, Tailwind tokens, Decimal.js, Zod and the Phantom wallet adapter.

## Run locally

Use Node 24 and npm. Run `npm ci`, copy .env.example to .env.local, then run `npm run dev`. Open http://localhost:3000/app for the labelled example. No credentials are needed for the example. Routes include /, /method, /app/{address}?tab=why and /app/{address}/tools/check.

Set SOLANA_RPC_URL to a mainnet RPC endpoint allowing getAccountInfo and getTokenAccountsByOwner, for instance a Helius endpoint. Set COINGECKO_PRO_KEY for Analyst access or COINGECKO_DEMO_KEY for the Demo API. Set JUPITER_API_KEY for Jupiter Swap v1 quotes. Restart after changing environment variables. The public fallbacks can be blocked or throttled. Do not commit secrets.

## How CoinGecko API is used

CoinGecko simple/token_price supplies USD prices and freshness when available. Onchain simple prices cover missing long-tail mints. Token details provide volume and reserve information on demand. CoinGecko reference values are used in coverage, the score and the size curve. No reference means no comparable quote. A timestamp older than five minutes excludes an asset from scoring. The onchain fallback can lack a timestamp.

## How Solana is used

The RPC adapter reads native balances for system-owned accounts, SPL Token and Token-2022 accounts. It aggregates base units by mint, including native SOL with wrapped SOL. Frozen balances conservatively flag the entire mint. A mint entered directly opens the token checker. Phantom connection reads the public address only.

Jupiter exact-input USDC quotes are summed independently. Network fees, route overlap, price changes and transaction failures can reduce realised proceeds. USDC output is displayed assuming dollar parity. Only the first 100 distinct holdings are price-checked and the largest 24 eligible priced holdings quoted. Coverage uses priced holdings only. Unpriced holdings are listed separately. Scores exclude unsupported positions. Quotes expire after 30 seconds. Snapshot history and warning settings stay in browser storage.

## Scope

No trades, private keys, guaranteed proceeds or paid subscriptions. Printed receipts are unsigned. Stress, cash, unlock, size tests and exit schedules use the supplied illustrative constant-product model in JS numbers. Live portfolio arithmetic uses Decimal.js. The Why view interpolates log-spaced quote samples. Longer-term depth, correlated sales, Token-2022 extensions and venue-specific reserve simulation need additional validation. The API limiter is process-local and requires a trusted proxy for public deployment.

## Verify

Run `npm test` and `npm run build`. Start the production build with `npm start -- -p 3001` then run `npm run smoke` in a separate terminal. Set CHROMIUM_PATH if Chromium is not installed at /usr/bin/chromium. Screenshots go into screens/. Unit tests mock external providers. Check a known funded public address with configured providers and compare a matching raw amount against Jupiter before presenting live results.

[Desktop home](screens/home1440.png) · [Phone home](screens/home390.png) · [Portfolio](screens/app1440.png) · [Phone fingerprint](screens/app-why390.png)

## Audit and live checks

Crowded Exit groups active routes by Jupiter pool address. A holding is counted once if it touches any pool shared with another holding. The percentage is the share of non-cash quoted proceeds exposed to overlap, not a loss estimate or the amount routed through that pool. Compare without a venue requests two new quotes at the same size, one excluding the chosen venue. A missing alternative is distinct from a provider error. The example only illustrates venue overlap.

The exit planner uses reported CoinGecko 24h token volume as a participation assumption. Exit proceeds, stress scenarios and cash suggestions remain models. Token Check uses independent buy and sell quotes. Portfolio coverage excludes holdings without reference prices, so check the count of quoted holdings as well.

For a live test, choose a public wallet with SOL and a tradable position and run `AUDIT_WALLET=address node audit.mjs` against the local production build. This calls real providers and consumes quota. Set TEST_PORT to override port 3001. Set SCREENSHOTS=1 to regenerate example screenshots during the offline smoke run.

## Liquidity Passport

Open Receipt for a live wallet. Prepare a new independent quote snapshot and approve the exact message in a compatible Solana wallet that supports message signing. Wallet connection alone does not authorize a receipt. The example remains print-only. The threshold view withholds the wallet address and exact proceeds from the recipient. Full and selected-asset disclosures show the public address. Never share the URL with anyone who should not see the statement.

The Supabase function fetches the production Unwind portfolio endpoint itself. It binds a canonical SHA-256 snapshot hash, wallet, expiry and one-time nonce into the signed text. It checks the Ed25519 signature at publication and read time. Only the digest of a random 256-bit link token is stored. The verifier at /r accepts a URL fragment so navigation does not send the token in the request path. Verification is an explicit POST, and an atomic conditional update consumes a one-time view. Receipts are historical snapshots and cannot guarantee future execution. No transaction is signed.

Passport storage is limited to prepared and published receipts, including the wallet address for verification. The database denies direct client access. Unsigned challenges expire in three minutes, signed links last one hour, one day or seven days, and pg_cron purges expired and consumed records every ten minutes. Manual portfolio checks remain local. Guardian stores scheduled checks separately when enabled.

For an independent deployment, apply the migration under supabase/migrations and deploy the passports function with the supplied config. Update the Supabase URL in app/api/passport/route.ts and the trusted portfolio origin and signing domain in the function. The Edge runtime supplies its service role key. Never copy it into a client bundle. The anonymous prepare endpoint can consume provider quota. Monitor the free tier before increasing traffic.

Run npm test for isolated signature and storage tests. With the local build on port 3001 run AUDIT_WALLET=address node passport-smoke.mjs using a funded public wallet with at least 1 USDC quoted equivalent. This prepares temporary challenges without signing. The smoke test uses the configured live function.

## Liquidity Guardian

Open Worth, select Liquidity Guardian and start monitoring a public wallet. No signature is needed. The example at /app/example/tools/watch uses simulated observations. A private 256-bit management token remains in browser storage. Sharing a wallet URL does not grant access to a monitor. Clearing browser storage loses access to that monitor. Stop monitoring to delete its data immediately, or let the seven-day pilot expire. Read markers are local. Alerts are in-app only.

The Supabase cron task checks for due monitors every five minutes and processes at most one per tick. No outbound request is sent without a due monitor. Each monitor is due approximately every six hours. A database trigger caps the pilot at ten active monitors. The edge worker consumes a single-use ticket and checks the existing portfolio endpoint. Stored data includes the public address, thresholds, current comparison positions, up to 30 aggregate observations and up to 60 events. Direct anon and authenticated table access is revoked. The scheduler removes expired records.

Silent Crash requires two successful observations below the configured exit threshold on the same mint and quantity, with neither market valuation down more than 2% from baseline. Missing routes require two no-route results. Provider failures and expired quotes skip the entire check. The next successful check may therefore span a longer interval. The score rule considers priced, quoted holdings only. Events between checks can be missed. These checks consume existing provider quotas. No paid tier was enabled. Review provider limits before expanding pilot capacity.

To self-host, replace the production origins in the Guardian migration and functions, apply migrations, and deploy the guardian function with supabase/config.toml. The scheduler depends on pg_cron and pg_net. Run node guardian-smoke.mjs with the build on port 3001 for the illustrative layout test. Never publish management tokens.

## Unwind Index

[Open the live Index](https://unwind-ten.vercel.app/markets) · [Desktop](screens/index1440.png) · [Mobile](screens/index390.png)

Compare eight core assets and up to four rotating CoinGecko trending Solana tokens at five hypothetical sale sizes from $100 to $1 million. Each row uses CoinGecko pricing and an independent Jupiter quote into USDC. Different sampling times can produce values above 100%. Unavailable quotes and missing routes are excluded from rankings. Changes compare the same size in the same browser after at least 30 seconds. Sharing a link opens that size with fresh data.

Run `node index-smoke.mjs` against the local production build on port 3001 with provider keys configured. This uses live API quota. The test covers all sizes, filters, responsive layouts, the wallet picker, shared pool simulation and Ghost Gains export.

The shared pool scenario uses assumed reserves and a constant product model. It illustrates order sensitivity and cannot predict actual execution. Ghost Gains images omit wallet addresses but include financial amounts.

### Public discovery and history

Open any row and select Liquidity history. Public pages at `/markets/<mint>` support independent size checks even when a token rotates out of the Index. Trending candidates require at least $50,000 in reported pool reserves. This filter cannot establish token legitimacy.

The Supabase migration 20261214_index.sql uses the existing pg_net and pg_cron extensions to fetch one $10,000 Index board hourly and collect it two minutes later. Samples contain timestamps, mint recovery ratios and matching USD prices once the Radar migration is applied. Anonymous users have read access to samples. Seven days are retained. The leaderboard compares the last two samples if they are 50–70 minutes apart and the latest is under 90 minutes old. Assets missing either quote are excluded. For self-hosting, update the production URL, Supabase REST origin and publishable key. Run `node discovery-smoke.mjs` on port 3001 with a populated history table and live providers. Chart gaps and decline ordering use browser-local test fixtures.

### Unwind Radar

On the Index and individual mint pages, Radar compares the two latest hourly $10,000 samples. It flags a drop of at least two percentage points in recovery when the absolute relative price change is at most 1%. These are screening thresholds. Price timing, route changes and transient quotes can produce signals. The dollar difference scales recovery to a fixed $10,000 reference. Missing or stale pairs are excluded. History refreshes every five minutes while the page is open. Apply 20261215_radar.sql after the Index migration. Run `TEST_PORT=3001 node radar-smoke.mjs` for the mobile fixture test.
