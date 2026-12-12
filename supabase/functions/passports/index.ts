// This endpoint authenticates issuance with Ed25519 and reads with an unguessable capability.
import bs58 from "npm:bs58@6.0.0";
import Decimal from "npm:decimal.js@10.6.0";
import { z } from "npm:zod@4.6.7";
function canonical(v: unknown): string {
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (v && typeof v === "object")
    return (
      "{" +
      Object.entries(v)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, x]) => JSON.stringify(k) + ":" + canonical(x))
        .join(",") +
      "}"
    );
  return JSON.stringify(v);
}
const enc = new TextEncoder();
const hex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
const hash = async (s: string) =>
  hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const address = z
  .string()
  .regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/)
  .refine((x) => bs58.decode(x).length === 32);
const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("prepare"),
    wallet: address,
    hours: z.union([z.literal(1), z.literal(24), z.literal(168)]),
    once: z.boolean(),
    mode: z.enum(["full", "threshold", "some"]),
    threshold: z.string().regex(/^\d{1,15}$/),
    mints: z.array(address).max(24),
  }),
  z.object({
    action: z.literal("issue"),
    nonce: z.uuid(),
    signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{85,90}$/),
  }),
  z.object({
    action: z.literal("read"),
    token: z.string().regex(/^[a-f0-9]{64}$/),
  }),
]);
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status = 400) => reply({ error }, status);
async function rows(filter: string, method = "GET", data?: unknown) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const result = await fetch(
    Deno.env.get("SUPABASE_URL") + "/rest/v1/liquidity_passports?" + filter,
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
  if (!result.ok) throw Error("storage");
  return await result.json();
}
async function valid(wallet: string, statement: string, signature: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new Uint8Array(bs58.decode(wallet)),
    { name: "Ed25519" },
    false,
    ["verify"],
  );
  return crypto.subtle.verify(
    "Ed25519",
    key,
    new Uint8Array(bs58.decode(signature)),
    enc.encode(statement),
  );
}
type Position = {
  mint: string;
  symbol: string;
  quote?: { proceeds: string; expiresAt: string };
  status: string;
};
Deno.serve(async (req) => {
  if (req.method !== "POST") return fail("Use POST", 405);
  try {
    const input = schema.safeParse(await req.json().catch(() => null));
    if (!input.success)
      return fail("Check the wallet, disclosure and receipt details.");
    const x = input.data;
    if (x.action === "prepare") {
      const response = await fetch(
        "https://unwind-ten.vercel.app/api/portfolio/" + x.wallet,
        {
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(23000),
        },
      );
      if (!response.ok)
        return fail("Wallet check unavailable. Try again shortly.", 503);
      const p = await response.json();
      const holdings: Position[] = p.holdings;
      const positions = holdings.filter(
        (h) => h.quote && (x.mode !== "some" || x.mints.includes(h.mint)),
      );
      if (
        p.wallet !== x.wallet ||
        !positions.length ||
        positions.some((h) => Date.parse(h.quote!.expiresAt) <= Date.now())
      )
        return fail(
          "No fresh quotes for this selection. Refresh and try again.",
        );
      if (x.mode === "some" && positions.length !== x.mints.length)
        return fail("A selected quote changed. Refresh your wallet.");
      const total = positions.reduce(
        (v, h) => v.plus(h.quote!.proceeds),
        new Decimal(0),
      );
      if (
        x.mode === "threshold" &&
        (!Number(x.threshold) || total.lt(x.threshold))
      )
        return fail(
          "Enter a positive threshold within the fresh quoted total.",
        );
      const now = Date.now(),
        nonce = crypto.randomUUID(),
        expires = new Date(now + x.hours * 3600000).toISOString();
      const snapshot = {
        mode: x.mode,
        at: p.quotedAt,
        expires,
        once: x.once,
        value:
          x.mode === "threshold" ? "At least " + x.threshold : total.toFixed(),
        ...(x.mode === "threshold"
          ? {}
          : {
              wallet: x.wallet,
              positions: (x.mode === "full" ? holdings : positions).map(
                (h) => ({
                  mint: h.mint,
                  symbol: h.symbol,
                  amount: h.quote?.proceeds ?? null,
                  status: h.status,
                }),
              ),
            }),
      };
      const digest = await hash(canonical(snapshot));
      const statement = [
        "Unwind | unwind-ten.vercel.app",
        "Prove wallet control and share a liquidity snapshot.",
        "Wallet: " + x.wallet,
        "Disclosure: " + x.mode + " | " + snapshot.value + " USDC",
        "Snapshot: " + snapshot.at,
        "Issued: " + new Date(now).toISOString(),
        "Link expires: " + expires,
        x.once ? "One opening" : "Reusable until expiry",
        "Nonce: " + nonce,
        "Snapshot SHA-256: " + digest,
        "This signature costs nothing and moves no funds.",
      ].join("\n");
      await rows("", "POST", {
        nonce,
        wallet: x.wallet,
        statement,
        snapshot: { ...snapshot, digest },
        single_use: x.once,
        sign_before: new Date(now + 180000).toISOString(),
        expires,
      });
      return reply({ nonce, statement, snapshot });
    }
    if (x.action === "issue") {
      const filter =
        "nonce=eq." + x.nonce + "&signature=is.null&sign_before=gt.now";
      const [row] = await rows(filter);
      if (!row)
        return fail("Code expired or used. Prepare a new snapshot.", 410);
      if (!(await valid(row.wallet, row.statement, x.signature)))
        return fail("Signature does not match this wallet.", 403);
      const token = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
      const saved = await rows(filter, "PATCH", {
        signature: x.signature,
        link_hash: await hash(token),
      });
      if (!saved.length) return fail("Code expired or used.", 410);
      return reply({ token });
    }
    const filter =
      "link_hash=eq." +
      (await hash(x.token)) +
      "&expires=gt.now&signature=not.is.null";
    const [row] = await rows(filter + "&opened=eq.false");
    const gone = () =>
      fail("This link is invalid, expired or already opened.", 410);
    if (!row) return gone();
    const { digest, ...payload } = row.snapshot;
    if (
      (await hash(canonical(payload))) !== digest ||
      !row.statement.includes("Snapshot SHA-256: " + digest + "\n")
    )
      return gone();
    if (!(await valid(row.wallet, row.statement, row.signature))) return gone();
    if (
      row.single_use &&
      !(await rows(filter + "&opened=eq.false", "PATCH", { opened: true }))
        .length
    )
      return gone();
    return reply({
      snapshot: row.snapshot,
      ...(row.snapshot.mode === "threshold"
        ? {}
        : { statement: row.statement, signature: row.signature }),
    });
  } catch {
    return fail("Could not verify this request. Please retry.", 503);
  }
});
