"use client";

import Link from "next/link";
import { useEvmWallet } from "@/providers/EvmWalletProvider";
import { maskAddress } from "@/lib/mask-address";

type Props = {
  taoUsd: number | null;
  taoChange: number | null;
  /** 首页「资金取回」：直接唤起钱包流程 */
  onFundRecovery?: () => void;
  fundRecoveryBusy?: boolean;
};

export function Header({
  taoUsd,
  taoChange,
  onFundRecovery,
  fundRecoveryBusy,
}: Props) {
  const {
    address,
    isConnected,
    isConnecting,
    error,
    connect,
    disconnect,
  } = useEvmWallet();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#060b12]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex min-w-0 flex-shrink-0 items-center gap-2">
          <span
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/30 to-emerald-500/20 text-lg"
            aria-hidden
          >
            ∞
          </span>
          <span className="text-xl font-bold tracking-tight">
            <span className="text-white">TAO</span>
            <span className="bg-gradient-to-r from-teal-300 to-emerald-400 bg-clip-text text-transparent">
              flow
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <span className="rounded-full bg-teal-500/15 px-4 py-1.5 text-sm text-teal-200">
            跨链管理
          </span>
          {onFundRecovery ? (
            <button
              type="button"
              disabled={fundRecoveryBusy}
              onClick={onFundRecovery}
              className="rounded-full px-4 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 disabled:opacity-50"
            >
              {fundRecoveryBusy ? "钱包中…" : "资金取回"}
            </button>
          ) : (
            <span className="rounded-full px-4 py-1.5 text-sm text-zinc-500">
              资金取回
            </span>
          )}
          <span className="rounded-full px-4 py-1.5 text-sm text-zinc-500">
            浏览器
          </span>
        </nav>

        <div className="flex min-w-0 max-w-[55%] flex-shrink-0 flex-col items-end gap-1 sm:max-w-none sm:flex-row sm:items-center sm:gap-3">
          <div className="hidden items-baseline gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm sm:flex">
            <span className="text-zinc-500">TAO</span>
            <span className="font-medium text-white">
              {taoUsd != null ? `$${taoUsd.toFixed(2)}` : "—"}
            </span>
            {taoChange != null ? (
              <span
                className={
                  taoChange >= 0 ? "text-emerald-400" : "text-red-400"
                }
              >
                {taoChange >= 0 ? "+" : ""}
                {taoChange.toFixed(2)}%
              </span>
            ) : null}
          </div>

          {error ? (
            <span className="max-w-[200px] truncate text-[10px] text-amber-400/90 sm:max-w-xs">
              {error}
            </span>
          ) : null}

          {!isConnected ? (
            <button
              type="button"
              onClick={() => void connect()}
              disabled={isConnecting}
              className="rounded-full border border-teal-400/50 bg-transparent px-3 py-2 text-xs font-medium text-white shadow-[0_0_20px_-6px_rgba(45,212,191,0.5)] transition hover:border-teal-300/70 hover:bg-teal-500/10 disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              {isConnecting ? "连接中…" : "连接钱包"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => disconnect()}
              className="max-w-[min(52vw,220px)] truncate rounded-full border border-white/15 px-3 py-2 text-xs text-zinc-200 hover:bg-white/5 sm:text-sm"
              title={address ?? undefined}
            >
              {maskAddress(address) ?? "已连接"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
