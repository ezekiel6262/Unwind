import bs58 from "bs58";
export function valid(a: string) {
  try {
    return a.length >= 32 && a.length <= 44 && bs58.decode(a).length === 32;
  } catch {
    return false;
  }
}
export const SOL = "So11111111111111111111111111111111111111112",
  USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
