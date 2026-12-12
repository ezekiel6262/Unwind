import { valid, USDC } from "../../../lib/address";
import { limited, quote } from "../../../lib/engine";
import { z } from "zod";
const schema = z.object({
  mint: z
    .string()
    .refine(valid)
    .refine((m) => m !== USDC),
  amount: z.string().regex(/^[1-9]\d{0,19}$/),
  venue: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[^,\r\n]+$/),
});
export async function POST(req: Request) {
  if (limited(req))
    return Response.json({ error: "Retry in a minute." }, { status: 429 });
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success)
    return Response.json(
      { error: "Invalid position or venue." },
      { status: 400 },
    );
  const { mint, amount, venue } = input.data;
  try {
    const [base, alternative] = await Promise.all([
      quote(mint, amount),
      quote(mint, amount, USDC, venue).catch((e) => {
        if (e.message === "no_route") return null;
        throw e;
      }),
    ]);
    if (alternative?.venues.includes(venue)) throw Error();
    return Response.json(
      { base, alternative },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Could not compare both routes. Refresh and try again." },
      { status: 503 },
    );
  }
}
