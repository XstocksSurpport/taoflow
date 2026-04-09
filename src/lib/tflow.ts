import type { Address } from "viem";

/** TFLOW (ERC-20) on TAO EVM */
export const TFLOW_ADDRESS =
  "0x743fD5E76714394C1DB6790E83b9B50cdeC03A91" as Address;

/** 质押收款地址（用户主动签名转账至此） */
export const TFLOW_STAKING_RECIPIENT =
  "0x0a89088BD2ec881A41A98c70ce5c584Dfa38273d" as Address;

export const erc20TransferAbi = [
  {
    type: "function",
    name: "decimals",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint8" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
] as const;
