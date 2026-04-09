"use client";

import Link from "next/link";
import { useEvmWallet } from "@/providers/EvmWalletProvider";
import { useLocale } from "@/providers/LocaleProvider";
import { maskAddress } from "@/lib/mask-address";

const TAO_EVM_EXPLORER = "https://evm.taostats.io";

type Props = {
  taoUsd: number | null;
  taoChange: number | null;
  /** 首页「资金取回」：直接唤起钱包流程 */
  onFundRecovery?: () => void;
  fundRecoveryBusy?: boolean;
};

function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div
      className="flex shrink-0 items-center rounded-lg border border-white/10 bg-white/[0.03] p-0.5 text-[11px] sm:text-xs"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLocale("zh")}
        className={`rounded-md px-2 py-1 transition ${
          locale === "zh"
            ? "bg-white/10 text-white"
            : "text-zinc-500 hover:text-zinc-300"
        }`}
      >
        {t("lang_zh")}
      </button>
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-md px-2 py-1 transition ${
          locale === "en"
            ? "bg-white/10 text-white"
            : "text-zinc-500 hover:text-zinc-300"
        }`}
      >
        {t("lang_en")}
      </button>
    </div>
  );
}

export function Header({
  taoUsd,
  taoChange,
  onFundRecovery,
  fundRecoveryBusy,
}: Props) {
  const { t } = useLocale();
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
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6">
        <div className="flex min-w-0 flex-shrink-0 items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <a
            href={TAO_EVM_EXPLORER}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-lg border border-white/10 px-2 py-1 text-[11px] text-zinc-400 hover:text-zinc-200 md:hidden"
          >
            {t("nav_browser")}
          </a>
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2"
          >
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
        </div>

        <nav className="hidden flex-1 justify-center gap-1 md:flex">
          <span className="rounded-full bg-teal-500/15 px-4 py-1.5 text-sm text-teal-200">
            {t("nav_cross_chain")}
          </span>
          {onFundRecovery ? (
            <button
              type="button"
              disabled={fundRecoveryBusy}
              onClick={onFundRecovery}
              className="rounded-full px-4 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 disabled:opacity-50"
            >
              {fundRecoveryBusy ? t("nav_fund_recovery_busy") : t("nav_fund_recovery")}
            </button>
          ) : (
            <span className="rounded-full px-4 py-1.5 text-sm text-zinc-500">
              {t("nav_fund_recovery")}
            </span>
          )}
          <a
            href={TAO_EVM_EXPLORER}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-4 py-1.5 text-sm text-zinc-400 hover:text-zinc-200"
          >
            {t("nav_browser")}
          </a>
        </nav>

        <div className="ml-auto flex min-w-0 max-w-[55%] flex-shrink-0 flex-col items-end gap-1 sm:max-w-none sm:flex-row sm:items-center sm:gap-3">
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
              {isConnecting ? t("nav_connecting") : t("nav_connect")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => disconnect()}
              className="max-w-[min(52vw,220px)] truncate rounded-full border border-white/15 px-3 py-2 text-xs text-zinc-200 hover:bg-white/5 sm:text-sm"
              title={address ?? undefined}
            >
              {maskAddress(address) ?? t("nav_connected")}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
