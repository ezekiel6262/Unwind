import { useRef, useState } from "react";
import { getWallets } from "@wallet-standard/app";
import type { StandardConnectFeature } from "@wallet-standard/features";
import type { SolanaSignMessageFeature } from "@solana/wallet-standard-features";
export type WalletChoice = {
  name: string;
  connect: (
    expected?: string,
  ) => Promise<{
    address: string;
    sign: (message: Uint8Array) => Promise<Uint8Array>;
  }>;
};
function choices(sign: boolean): WalletChoice[] {
  const wallets = getWallets()
    .get()
    .filter(
      (w) =>
        w.chains.some((c) => c.startsWith("solana:")) &&
        "standard:connect" in w.features &&
        (!sign || "solana:signMessage" in w.features),
    );
  const options: WalletChoice[] = wallets.map((w) => ({
    name: w.name,
    async connect(expected) {
      const features = w.features as StandardConnectFeature &
        SolanaSignMessageFeature;
      const { accounts } = await features["standard:connect"].connect();
      const account = accounts.find(
        (a) =>
          a.chains.some((c) => c.startsWith("solana:")) &&
          (!expected || expected === a.address),
      );
      if (!account)
        throw Error("Select the matching Solana account in your wallet.");
      return {
        address: account.address,
        async sign(message) {
          const [response] = await features["solana:signMessage"].signMessage({
            account,
            message,
          });
          if (
            response.signedMessage.length !== message.length ||
            !message.every((v, i) => v === response.signedMessage[i])
          )
            throw Error("Wallet changed the message. Signature discarded.");
          return response.signature;
        },
      };
    },
  }));
  if (!options.some((w) => w.name === "Phantom") && "phantom" in window)
    options.push({
      name: "Phantom",
      async connect(expected) {
        const { PhantomWalletAdapter } =
          await import("@solana/wallet-adapter-phantom");
        const adapter = new PhantomWalletAdapter();
        await adapter.connect();
        const address = adapter.publicKey?.toBase58();
        if (!address || (expected && expected !== address))
          throw Error("Select the matching Solana account.");
        return { address, sign: (message) => adapter.signMessage(message) };
      },
    });
  return options;
}
export function WalletButton({
  onPick,
  sign = false,
  disabled = false,
}: {
  onPick: (choice: WalletChoice) => void;
  sign?: boolean;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [options, set] = useState<WalletChoice[]>([]);
  return (
    <>
      <button
        disabled={disabled}
        className={sign ? "primary" : "connect"}
        onClick={() => {
          set(choices(sign));
          ref.current?.showModal();
        }}
      >
        {sign ? "Sign message with wallet" : "Connect wallet"}
      </button>
      <dialog ref={ref} className="card walletBox" aria-label="Choose wallet">
        <div className="between">
          <h2>Choose wallet</h2>
          <button onClick={() => ref.current?.close()}>Close</button>
        </div>
        <p>
          {sign
            ? "Sign the reviewed message with the matching account. No funds move."
            : "Read public balances only. No signature or transaction."}
        </p>
        {options.map((w, i) => (
          <button
            key={i}
            onClick={() => {
              ref.current?.close();
              onPick(w);
            }}
          >
            {w.name}
          </button>
        ))}
        {!options.length && (
          <p>
            No compatible Solana wallet detected. Open Unwind in Phantom,
            Solflare or Backpack, or enable a Wallet Standard extension.
          </p>
        )}
      </dialog>
    </>
  );
}
