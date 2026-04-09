import { NextResponse } from "next/server";
import { createPublicClient, http } from "viem";
import { taoEvm } from "@/lib/chains";

const rpc =
  process.env.NEXT_PUBLIC_TAO_EVM_RPC ?? "https://lite.chain.opentensor.ai";

/**
 * Compares RPC-reported chain id with configured TAO EVM (964).
 */
export async function GET() {
  try {
    const client = createPublicClient({
      chain: taoEvm,
      transport: http(rpc),
    });
    const chainId = await client.getChainId();
    return NextResponse.json({
      chainId,
      expected: taoEvm.id,
      matches: chainId === taoEvm.id,
      rpc,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json(
      { error: message, expected: taoEvm.id, rpc },
      { status: 502 },
    );
  }
}
