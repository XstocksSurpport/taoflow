"use client";

import { interpolate } from "@/lib/i18n-dict";
import { useLocale } from "@/providers/LocaleProvider";
import { useTaoEvmChainId } from "./useTaoEvmChainId";

/** Shows configured chain id vs RPC `eth_chainId` (same network as [Taostats EVM](https://evm.taostats.io)). */
export function TaoEvmChainStat() {
  const { t } = useLocale();
  const s = useTaoEvmChainId();

  if (s.status === "loading") {
    return <span className="text-zinc-500">{t("chain_stat_loading")}</span>;
  }
  if (s.status === "error") {
    return (
      <span className="text-amber-400/90" title={s.message}>
        {t("chain_stat_err")}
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
          ? t("chain_stat_ok_hint")
          : interpolate(t("chain_stat_mismatch_hint"), {
              chain: s.chainId,
              expected: s.expected,
            })
      }
    >
      {s.chainId} / TAO
      {s.matches ? t("chain_stat_suffix_ok") : t("chain_stat_suffix_bad")}
    </span>
  );
}
