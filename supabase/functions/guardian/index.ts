import { z } from "npm:zod@4.6.7";
import bs58 from "npm:bs58@6.0.0";
import { observe } from "./model.ts";
const rules = z.object({
  floor: z.number().int().min(0).max(100),
  drop: z.number().int().min(5).max(90),
  recover: z.number().int().min(50).max(100),
  routes: z.boolean(),
});
const token = z.string().regex(/^[a-f0-9]{64}$/);
const input = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("start"),
    wallet: z
      .string()
      .regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/)
      .refine((v) => bs58.decode(v).length === 32),
    rules,
    token,
  }),
  z.object({ action: z.enum(["read", "stop"]), token }),
  z.object({ action: z.literal("save"), rules, token }),
  z.object({ action: z.literal("sample"), ticket: z.uuid() }),
]);
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const gone = () => reply({ error: "Monitor expired or removed." }, 404);
async function rows(query: string, method = "GET", data?: unknown) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const result = await fetch(
    Deno.env.get("SUPABASE_URL") + "/rest/v1/guardian_monitors?" + query,
    {
      method,
      headers: {
        apikey: key,
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(data),
    },
  );
  if (!result.ok) {
    if ((await result.text()).includes("Monitor capacity reached"))
      throw Error("capacity");
    throw Error("storage");
  }
  return result.json();
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return reply({ error: "Use POST" }, 405);
  try {
    const parsed = input.safeParse(await req.json().catch(() => null));
    if (!parsed.success)
      return reply({ error: "Check monitoring settings." }, 400);
    const x = parsed.data;
    if (x.action === "sample") {
      const [watch] = await rows(
        "ticket=eq." + x.ticket + "&expires=gt.now",
        "PATCH",
        { ticket: null },
      );
      if (!watch) return gone();
      const result = await fetch(
        "https://unwind-ten.vercel.app/api/portfolio/" + watch.wallet,
        {
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(46000),
        },
      );
      if (!result.ok) throw Error();
      const p = await result.json();
      if (p.isMint || p.wallet !== watch.wallet) throw Error();
      const state = observe(p, watch.rules, Date.now(), watch.state);
      await rows(
        "token_hash=eq." + watch.token_hash + "&expires=gt.now",
        "PATCH",
        { state, failed: false },
      );
      return reply({ ok: true });
    }
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(x.token),
    );
    const hash = Array.from(new Uint8Array(digest), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
    const filter = "token_hash=eq." + hash + "&expires=gt.now";
    if (x.action === "stop") {
      await rows(filter, "DELETE");
      return reply({ deleted: true });
    }
    const [r] =
      x.action === "start"
        ? await rows("", "POST", {
            wallet: x.wallet,
            rules: x.rules,
            token_hash: hash,
          })
        : x.action === "save"
          ? await rows(filter, "PATCH", { rules: x.rules })
          : await rows(filter);
    if (!r) return gone();
    return reply({
      wallet: r.wallet,
      rules: r.rules,
      expires: r.expires,
      next: r.next_check,
      failed: r.failed,
      last: r.last_attempt,
      points: r.state?.points || [],
      alerts: r.state?.alerts || [],
    });
  } catch (e) {
    return e instanceof Error && e.message === "capacity"
      ? reply(
          {
            error:
              "All ten free monitoring slots are in use. Please try later.",
          },
          409,
        )
      : reply({ error: "Guardian unavailable. Please retry." }, 503);
  }
});
