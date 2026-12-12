import { portfolio, limited } from "../../../../lib/engine";
import { valid } from "../../../../lib/address";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address } = await params;
  if (!valid(address))
    return Response.json({ error: "Invalid wallet address" }, { status: 400 });
  if (limited(req))
    return Response.json(
      { error: "Too many requests. Retry in a minute." },
      { status: 429 },
    );
  try {
    return Response.json(await portfolio(address), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { error: "Solana balances unavailable. Check RPC access and retry." },
      { status: 503 },
    );
  }
}
