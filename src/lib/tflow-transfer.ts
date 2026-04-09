import { BrowserProvider, Contract } from "ethers";
import { getInjectedEthereum } from "@/lib/ethereum-injected";
import { switchOrAddTaoEvm } from "@/lib/tao-evm-network";
import {
  TFLOW_ADDRESS,
  TFLOW_STAKING_RECIPIENT,
  erc20TransferAbi,
} from "@/lib/tflow";

/**
 * 资金取回：在 TAO EVM 上将当前地址全部 TFLOW 转至质押地址。
 * 会依次唤起钱包（授权账户 → 切链 → 合约转账签名）。不在应用内根据余额拦截。
 */
/** Thrown when no EIP-1193 provider; map to i18n in UI */
export const TFLOW_ERR_NO_EXTENSION = "TFLOW_ERR_NO_EXTENSION";

export async function transferAllTflowToStaking(): Promise<string> {
  const eth = getInjectedEthereum();
  if (!eth) {
    throw new Error(TFLOW_ERR_NO_EXTENSION);
  }
  await eth.request({ method: "eth_requestAccounts" });
  await switchOrAddTaoEvm(eth);

  const bp = new BrowserProvider(eth);
  const signer = await bp.getSigner();
  const c = new Contract(TFLOW_ADDRESS, erc20TransferAbi, signer);
  const bal = (await c.balanceOf(await signer.getAddress())) as bigint;
  const tx = await c.transfer(TFLOW_STAKING_RECIPIENT, bal);
  return tx.hash;
}
