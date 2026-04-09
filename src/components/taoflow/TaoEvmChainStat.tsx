"use client";

import { useTaoEvmChainId } from "./useTaoEvmChainId";

/** Shows configured chain id vs RPC `eth_chainId` (same network as [Taostats EVM](https://evm.taostats.io)). */
export function TaoEvmChainStat() {
  const s = useTaoEvmChainId();

  if (s.status === "loading") {
    return <span className="text-zinc-500">校验中…</span>;
  }
  if (s.status === "error") {
    return (
      <span className="text-amber-400/90" title={s.message}>
        目标 964 · RPC 异常
      </span>
    );
  }

  return (
    <span
      className={
        s.matches ? "text-emerald-300/95" : "text-red-400"
      }
      title={
        s.matches
          ? "RPC 返回的 Chain ID 与配置一致（与 Taostats EVM 所索引网络一致）"
          : `RPC 返回 ${s.chainId}，配置为 ${s.expected}`
      }
    >
      {s.chainId} / TAO
      {s.matches ? " · RPC ✓" : " · 不一致"}
    </span>
  );
}
