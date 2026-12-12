export async function GET() {
  try {
    const r = await fetch(
      "https://qolpbeautycbdfoyahxb.supabase.co/rest/v1/index_samples?select=sampled,recovery,prices&order=sampled.desc&limit=169",
      {
        headers: { apikey: "sb_publishable_tCZ2PHKdmEIvQpxMzji6NA_hP3pFDDc" },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!r.ok) throw Error();
    return Response.json(await r.json(), {
      headers: { "Cache-Control": "public,s-maxage=120" },
    });
  } catch {
    return Response.json([], { status: 503 });
  }
}
