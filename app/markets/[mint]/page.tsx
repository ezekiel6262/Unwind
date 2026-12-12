import { notFound } from "next/navigation";
import { valid, USDC } from "../../../lib/address";
import { Token } from "../History";
export default async function Page({
  params,
}: {
  params: Promise<{ mint: string }>;
}) {
  const { mint } = await params;
  if (!valid(mint) || mint === USDC) notFound();
  return <Token mint={mint} />;
}
