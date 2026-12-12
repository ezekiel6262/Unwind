import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { generateKeyPairSync, sign } from "node:crypto";
import bs58 from "bs58";
import Decimal from "decimal.js";
import { z } from "zod";
import { SOL, USDC } from "./address";

// Run the deployed handler locally with fake REST and market endpoints.
// Ed25519, hashing and the request/response logic are real.
const source = readFileSync(
  "supabase/functions/passports/index.ts",
  "utf8",
).replace(/^import .* from "npm:.*";$/gm, "");
const start = new Function(
  "Deno",
  "fetch",
  "bs58",
  "Decimal",
  "z",
  stripTypeScriptTypes(source),
);
async function fixture(mode = "full", once = false) {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const wallet = bs58.encode(
    publicKey.export({ type: "spki", format: "der" }).subarray(-32),
  );
  let handler, row;
  const fake = async (url, opts) => {
    if (url.includes("api/portfolio"))
      return Response.json({
        wallet,
        quotedAt: new Date().toISOString(),
        holdings: [SOL, USDC].map((mint, i) => ({
          mint,
          symbol: i ? "USDC" : "SOL",
          status: "quoted",
          quote: {
            proceeds: i ? "20" : "7",
            expiresAt: new Date(Date.now() + 30000).toISOString(),
          },
        })),
      });
    const data = opts.body && JSON.parse(opts.body);
    if (opts.method === "POST") row = { ...data, opened: false };
    for (const [k, v] of new URL(url).searchParams) {
      if (
        (v === "is.null" && row[k] != null) ||
        (v === "not.is.null" && row[k] == null) ||
        (v === "gt.now" && Date.parse(row[k]) <= Date.now()) ||
        (v.startsWith("eq.") && String(row[k]) !== v.slice(3))
      )
        return Response.json([]);
    }
    if (opts.method === "PATCH") Object.assign(row, data);
    return Response.json([row]);
  };
  start(
    { env: { get: () => "https://mock.local" }, serve: (h) => (handler = h) },
    fake,
    bs58,
    Decimal,
    z,
  );
  const send = (body) =>
    handler(
      new Request("https://mock.local", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    );
  const prepared = await send({
    action: "prepare",
    mode,
    wallet,
    hours: 1,
    once,
    threshold: "10",
    mints: [SOL],
  });
  const { statement, nonce } = await prepared.json();
  const issue = {
    action: "issue",
    nonce,
    signature: bs58.encode(sign(null, Buffer.from(statement), privateKey)),
  };
  const result = await send(issue);
  expect(result.status).toBe(200);
  const { token } = await result.json();
  return {
    row,
    wallet,
    read: () => send({ action: "read", token }),
    replay: () => send(issue),
  };
}
it("verifies a signed receipt and prevents replay", async () => {
  const f = await fixture();
  expect((await (await f.read()).json()).snapshot.value).toBe("27");
  expect((await f.replay()).status).toBe(410);
});
it("prevents double opening under concurrent requests", async () => {
  const f = await fixture("full", true);
  expect(
    (await Promise.all([f.read(), f.read()])).map((r) => r.status).sort(),
  ).toEqual([200, 410]);
});
it("redacts the address, positions and exact amount at threshold", async () => {
  const f = await fixture("threshold");
  const data = await (await f.read()).json();
  expect(data.snapshot.value).toBe("At least 10");
  expect(data.snapshot.positions).toBeUndefined();
  expect(JSON.stringify(data)).not.toContain(f.wallet);
});
it("includes only selected mints", async () => {
  const f = await fixture("some");
  const data = await (await f.read()).json();
  expect(data.snapshot.value).toBe("7");
  expect(data.snapshot.positions).toHaveLength(1);
});
it("rejects tampered data and expired links", async () => {
  const f = await fixture();
  f.row.snapshot.value = "99";
  expect((await f.read()).status).toBe(410);
  f.row.snapshot.value = "27";
  f.row.expires = new Date(0).toISOString();
  expect((await f.read()).status).toBe(410);
});
