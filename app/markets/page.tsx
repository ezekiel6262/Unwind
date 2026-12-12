import { Suspense } from "react";
import BoardView from "./Board";
export const metadata = {
  title: "Unwind Index | Solana exit liquidity",
  description:
    "Compare what comes back from a $100 to $1 million Solana token sale using CoinGecko prices and Jupiter quotes.",
};
export default function Page() {
  return (
    <Suspense>
      <BoardView />
    </Suspense>
  );
}
