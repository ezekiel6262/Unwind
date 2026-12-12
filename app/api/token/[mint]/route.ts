import { valid } from "../../../../lib/address";
import { limited, details } from "../../../../lib/engine";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ mint: string }> },
) {
  const { mint } = await params;
  if (!valid(mint))
    return Response.json({ error: "Invalid mint" }, { status: 400 });
  if (limited(req))
    return Response.json({ error: "Retry in a minute" }, { status: 429 });
  try {
    return Response.json(await details(mint), {
      headers: { "Cache-Control": "public, s-maxage=45" },
    });
  } catch {
    return Response.json(
      { error: "Token details unavailable" },
      { status: 503 },
    );
  }
}
