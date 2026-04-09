import { defineChain } from "viem";
import { base } from "viem/chains";

const taoRpc =
  typeof process !== "undefined" && process.env.NEXT_PUBLIC_TAO_EVM_RPC
    ? process.env.NEXT_PUBLIC_TAO_EVM_RPC
    : "https://lite.chain.opentensor.ai";

/** TAO EVM — Chain ID 964, native TAO, EVM-compatible */
export const taoEvm = defineChain({
  id: 964,
  name: "TAO EVM",
  nativeCurrency: {
    decimals: 18,
    name: "TAO",
    symbol: "TAO",
  },
  rpcUrls: {
    default: { http: [taoRpc] },
  },
  blockExplorers: {
    default: {
      name: "Taostats EVM",
      url: "https://evm.taostats.io",
    },
  },
});

export { base };
