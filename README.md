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

No trades, signatures, private keys, guaranteed proceeds, remote monitoring, paid subscriptions, public receipt verification or background jobs. Printed receipts are unsigned. Stress, cash, unlock, size tests and exit schedules use the supplied illustrative constant-product model in JS numbers. Live portfolio arithmetic uses Decimal.js. The Why view interpolates log-spaced quote samples. Longer-term depth, correlated sales, Token-2022 extensions and venue-specific reserve simulation need additional validation. The API limiter is process-local and requires a trusted proxy for public deployment.

## Verify

Run `npm test` and `npm run build`. Start the production build with `npm start -- -p 3001` then run `npm run smoke` in a separate terminal. Set CHROMIUM_PATH if Chromium is not installed at /usr/bin/chromium. Screenshots go into screens/. Unit tests mock external providers. Check a known funded public address with configured providers and compare a matching raw amount against Jupiter before presenting live results.

[Desktop home](screens/home1440.png) · [Phone home](screens/home390.png) · [Portfolio](screens/app1440.png) · [Phone fingerprint](screens/app-why390.png)

## Audit and live checks

Crowded Exit groups active routes by Jupiter pool address. A holding is counted once if it touches any pool shared with another holding. The percentage is the share of non-cash quoted proceeds exposed to overlap, not a loss estimate or the amount routed through that pool. Compare without a venue requests two new quotes at the same size, one excluding the chosen venue. A missing alternative is distinct from a provider error. The example only illustrates venue overlap.

The exit planner uses reported CoinGecko 24h token volume as a participation assumption. Exit proceeds, stress scenarios and cash suggestions remain models. Token Check uses independent buy and sell quotes. Portfolio coverage excludes holdings without reference prices, so check the count of quoted holdings as well.

For a live test, choose a public wallet with SOL and a tradable position and run `AUDIT_WALLET=address node audit.mjs` against the local production build. This calls real providers and consumes quota. Set TEST_PORT to override port 3001. Set SCREENSHOTS=1 to regenerate example screenshots during the offline smoke run.
