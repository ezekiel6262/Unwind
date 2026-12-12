import { useState } from "react";
import Decimal from "decimal.js";
import type { PortfolioAssessment } from "../handoff/logic/types";
import { usd } from "./Views";
export function GhostCard({
  p,
  cost,
}: {
  p: PortfolioAssessment;
  cost: number;
}) {
  const [message, say] = useState("");
  const values = [
    [
      "Profit at reference prices",
      usd(new Decimal(p.coveredMarketValue).minus(cost).toString()),
    ],
    [
      "Profit at quoted proceeds",
      usd(new Decimal(p.quotedValue).minus(cost).toString()),
    ],
  ];
  async function share() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 700;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#090b0e";
    c.fillRect(0, 0, 1200, 700);
    function line(
      t: string,
      x: number,
      y: number,
      size: number,
      color = "#f5f7fa",
      width = 1060,
    ) {
      c.fillStyle = color;
      c.font = "600 " + size + "px monospace";
      c.fillText(t, x, y, width);
    }
    line(
      "UNWIND   /   " +
        (p.wallet === "EXAMPLE" ? "ILLUSTRATIVE EXAMPLE" : "QUOTED SNAPSHOT"),
      65,
      85,
      29,
      "#b5ff63",
    );
    line(+p.liquidityGap >= 0 ? "Ghost gains" : "Quote premium", 65, 183, 48);
    line(usd(Math.abs(+p.liquidityGap)), 65, 310, 106, "#b5ff63");
    values.forEach(([k, v], i) => {
      line(k, 65, 405 + i * 65, 32, "#c4cad3", 530);
      line(v, 650, 405 + i * 65, 36, "#f5f7fa", 485);
    });
    line(
      "Covered assets only · Cost basis entered by user · " +
        p.quotedAt.slice(0, 19) +
        " UTC",
      65,
      574,
      23,
      "#a9b1bc",
    );
    line(
      "CoinGecko prices · Jupiter quotes · unwind-ten.vercel.app",
      65,
      633,
      24,
      "#a9b1bc",
    );
    try {
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject())),
      );
      const file = new File([blob], "unwind-ghost-gains.png", {
        type: "image/png",
      });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        say("Shared.");
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      say("PNG saved.");
    } catch (e) {
      say(
        e instanceof Error && e.name === "AbortError"
          ? "Sharing cancelled."
          : "Could not export this snapshot.",
      );
    }
  }
  return (
    <>
      <p>
        The card shows your profit estimates and liquidity gap. It omits the
        wallet address and individual assets. Anyone with the card can see the
        amounts.
      </p>
      <button className="primary" onClick={share}>
        Share or download PNG
      </button>
      <span role="status">{message}</span>
    </>
  );
}
