import Decimal from "decimal.js";
import type { Holding } from "../handoff/logic/types";

// A split quote may touch multiple pools. Count the holding once in the union.
export function exposure(holdings: Holding[], example = false) {
  const groups = new Map<string, Holding[]>();
  let total = new Decimal(0);
  const eligible = holdings.filter((h) => h.quote && !h.isStable);
  for (const h of eligible) {
    total = total.plus(h.quote!.proceeds);
    for (const key of new Set(
      (example ? h.quote!.venues : h.quote!.pools) || [],
    )) {
      const list = groups.get(key) || [];
      list.push(h);
      groups.set(key, list);
    }
  }
  const shared = new Set(
    [...groups.values()].filter((g) => g.length > 1).flat(),
  );
  const affected = Array.from(shared).reduce(
    (s, h) => s.plus(h.quote!.proceeds),
    new Decimal(0),
  );
  return {
    eligible,
    groups: [...groups].sort((a, b) => b[1].length - a[1].length),
    affected: affected.toFixed(),
    share: total.gt(0) ? affected.div(total).toNumber() : 0,
  };
}
