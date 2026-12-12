# Unwind | Sample wallet walkthrough

[Check a live quote](https://unwind-ten.vercel.app/) · [Analyse a public wallet](https://unwind-ten.vercel.app/app) · [Explore the Index](https://unwind-ten.vercel.app/markets)

The following examples use an [illustrative wallet](handoff/fixtures/example-wallet.json) with fictional tokens. The screenshots show a development build. The live site starts with a blank wallet form. It never substitutes this portfolio if an address is missing or a provider fails.

## What can the holder sell?

The wallet displays $253,000. Token C has no available route, so we set aside its $8,000 reference value. The remaining positions cover $245,000 and return $116,685 in quoted proceeds. That leaves a $128,315 gap on covered positions. Dividing proceeds by covered value gives a rounded score of 48.

![Sample portfolio breakdown](screens/app1440.png)

## Why does the sale size matter?

Token A accounts for most of the gap. Selling a quarter of the holding, worth $30,000 on screen, keeps about 65% in this model. Selling the full $120,000 keeps about 31%. Live wallet curves interpolate between Jupiter quotes at different sizes.

![Illustrative sale-size curve](screens/app-why1440.png)

## How would you use the result?

- **Stress testing.** In the Market panic scenario, competing sales, lower prices and reduced liquidity bring modeled proceeds down to about $63,000.
- **Cash planning.** If the holder needs $10,000, the $15,000 USDC balance already covers the target. Selling Token A is unnecessary.
- **Ghost Gains.** Enter the cost basis of covered positions to compare paper profit with profit at quoted proceeds.

## Try the live product

Choose a token and sale amount on the homepage to request a quote. For portfolio analysis, enter a public Solana address or connect a wallet. The Index compares equal-sized sales across tokens. Open a row for hourly history and Radar. Missing quotes are excluded. Independent quotes expire after 30 seconds. Fees, rerouting and shared pools can affect actual execution. Unwind never submits trades.
