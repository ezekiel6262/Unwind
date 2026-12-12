// Data contracts the UI expects. Money is a decimal string on the wire,
// parsed with decimal.js before any arithmetic.

export type HoldingStatus =
  | "quoted"
  | "no_route"
  | "restricted"
  | "insufficient_data"
  | "stale_price"
  | "unsupported"
  | "provider_failure";

export type Confidence = "high" | "medium" | "low";

export interface Holding {
  mint: string;            // identity is always the mint, never the ticker
  symbol: string;
  name?: string;
  decimals: number;
  rawAmount: string;       // integer string, base units (BigInt)
  referencePrice: string | null;   // USD, CoinGecko
  marketValue: string | null;      // quantity x reference price
  status: HoldingStatus;
  quote?: {
    proceeds: string;      // USDC out for the full quantity
    priceImpactPct: number;
    route: string[];       // e.g. ["TOKEN A", "SOL", "USDC"]
    venues: string[];
    pools?: string[];      // e.g. ["Raydium", "Orca"]
    quotedAt: string;      // ISO time
    expiresAt: string;
  };
  pool?: { depthUsdc: string; volume24h: string };
  confidence?: Confidence;
  warnings?: string[];
  isStable?: boolean;
}

export interface PortfolioAssessment {
  wallet: string;
  settlement: "USDC";
  holdings: Holding[];
  marketValueTotal: string;     // all holdings with a reference price
  coveredMarketValue: string;   // only holdings with status "quoted"
  quotedValue: string;          // sum of proceeds, independent quotes
  liquidityGap: string;         // coveredMarketValue - quotedValue
  unquotedValue: string;        // market value of holdings not quoted
  score: number;                // 0-100, capped
  coverage: number;             // coveredMarketValue / marketValueTotal
  sequential: boolean;          // false = independent quote aggregate
  quotedAt: string;
}

export interface Pool {
  // Value-space constant-product pool: y is the USDC-side depth.
  y: number;
}

export interface Scenario {
  liquidityPulledPct: number;   // 0-90
  priceFallPct: number;         // 0-80
  competingSellUsd: number;     // per pool, sells before you
  venuesUp: number;             // 1-5 of 5
  depegPct: number;             // 0-15, USDC below $1
}

export type CashGoal = "cheap" | "few" | "mix" | "risky";
