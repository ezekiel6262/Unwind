# Unwind | Long Tail demo

[Try the example wallet](https://unwind-ten.vercel.app/app) · [Explore the Index](https://unwind-ten.vercel.app/markets) · [Methodology](https://unwind-ten.vercel.app/method)

**How much of your Solana wallet can you actually sell?** Unwind compares the displayed value of a position with the USDC a route quotes for that specific quantity.

## A two-minute walkthrough

1. **0–20 seconds.** Open the example wallet. The $253,000 displayed value includes $8,000 with no route. Of the remaining $245,000, quoted proceeds total $116,685. The $128,315 gap measures the difference on covered positions. The score is 48 after rounding.
2. **20–45 seconds.** Open [Why](https://unwind-ten.vercel.app/app?tab=why). For Token A select 25%, then All of it. A $30,000 sale keeps about 65%. Selling the entire $120,000 position keeps about 31%. The example uses a model. Live curves interpolate between Jupiter quote sizes.
3. **45–65 seconds.** In [What if](https://unwind-ten.vercel.app/app?tab=whatif), choose Market panic. The simulated result combines falling prices, less depth and competing sales. In [Cash](https://unwind-ten.vercel.app/app?tab=cash), review the $10,000 example. Existing USDC covers the target.
4. **65–100 seconds.** Open the Index at $10,000. CoinGecko supplies prices and trending pools. Jupiter supplies independent sell quotes. Expand a row and open its history. Radar flags a recovery decline of at least two percentage points when the absolute price change is at most 1% across two hourly samples. If readings are missing, explain the waiting state.
5. **100–120 seconds.** Open [Ghost Gains](https://unwind-ten.vercel.app/app/example/tools/ghost). Compare paper and quoted profit at the same cost basis. Close by inviting the viewer to try their public Solana address.

## What makes the comparison useful

A price chart tracks the market price. A swap preview answers one trade request. Unwind shows how position size changes recovery across a wallet, distinguishes missing routes from losses and tracks the same sale size over time. A trader can inspect which holding drives the gap before choosing whether to reduce the sale size.

Quotes expire after 30 seconds. Actual execution, fees, simultaneous sales and shared liquidity can change the outcome. The example wallet is illustrative. Radar thresholds are screening rules with limited history. Unwind does not execute sales.
