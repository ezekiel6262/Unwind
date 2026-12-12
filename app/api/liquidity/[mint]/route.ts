import { quote, details, limited } from "../../../../lib/engine";
import { valid, USDC } from "../../../../lib/address";
import { z } from "zod";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ mint: string }> },
) {
  const { mint } = await params,
    q = new URL(req.url).searchParams;
  const amounts = z
    .array(z.string().regex(/^[1-9]\d{0,19}$/))
    .min(1)
    .max(10)
    .safeParse(q.getAll("amount"));
  if (!valid(mint) || !amounts.success)
    return Response.json({ error: "Invalid mint or amount" }, { status: 400 });
  if (limited(req))
    return Response.json({ error: "Retry in a minute." }, { status: 429 });
  const facts = details(mint).catch(() => null);
  try {
    const buy = q.has("buy") ? await quote(USDC, amounts.data[0], mint) : null;
    const sizes = buy ? [buy.raw] : amounts.data;
    const quotes = [];
    for (let i = 0; i < sizes.length; i += 3)
      quotes.push(
        ...(await Promise.all(
          sizes.slice(i, i + 3).map((n) => quote(mint, n)),
        )),
      );
    return Response.json(
      { quotes, bought: buy?.raw, facts: await facts },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof Error && e.message === "no_route"
            ? "No route at this size."
            : "Jupiter quotes unavailable. Check API access and retry.",
      },
      { status: 503 },
    );
  }
}
