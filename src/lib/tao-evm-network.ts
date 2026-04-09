import type { Eip1193Provider } from "@/lib/ethereum-injected";

export const TAO_EVM_CHAIN_ID = 964;

const CHAIN_ID_HEX = "0x3c4"; // 964

function addChainParams(rpcUrl: string) {
  return {
    chainId: CHAIN_ID_HEX,
    chainName: "TAO EVM",
    nativeCurrency: { name: "TAO", symbol: "TAO", decimals: 18 },
    rpcUrls: [rpcUrl],
    blockExplorerUrls: ["https://evm.taostats.io"],
  };
}

export async function switchOrAddTaoEvm(eth: Eip1193Provider): Promise<void> {
  const rpc =
    (typeof process !== "undefined" &&
      process.env.NEXT_PUBLIC_TAO_EVM_RPC) ||
    "https://lite.chain.opentensor.ai";
  try {
    await eth.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: CHAIN_ID_HEX }],
    });
  } catch (e: unknown) {
    const code = typeof e === "object" && e !== null && "code" in e ? (e as { code?: number }).code : undefined;
    if (code === 4902) {
      await eth.request({
        method: "wallet_addEthereumChain",
        params: [addChainParams(rpc)],
      });
      return;
    }
    throw e;
  }
}
