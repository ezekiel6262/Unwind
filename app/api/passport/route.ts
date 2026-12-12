import { limited } from "../../../lib/engine";
export async function POST(req: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (limited(req))
    return Response.json(
      { error: "Try again in a minute." },
      { status: 429, headers },
    );
  const body = await req.text();
  if (body.length > 4096)
    return Response.json(
      { error: "Request too large." },
      { status: 413, headers },
    );
  try {
    const r = await fetch(
      "https://qolpbeautycbdfoyahxb.supabase.co/functions/v1/passports",
      {
        method: "POST",
        body,
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(27000),
      },
    );
    const data = await r.json();
    if (!r.ok)
      return Response.json(
        { error: data.error || "Receipt service unavailable." },
        { status: r.status, headers },
      );
    return Response.json(data, { headers });
  } catch {
    return Response.json(
      { error: "Receipt service unavailable. Try again later." },
      { status: 503, headers },
    );
  }
}
