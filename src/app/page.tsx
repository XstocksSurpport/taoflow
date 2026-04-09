"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { EvmWalletProvider, useEvmWallet } from "@/providers/EvmWalletProvider";
import { Header } from "@/components/taoflow/Header";
import { ChainBalances } from "@/components/taoflow/ChainBalances";
import { TaoEvmChainStat } from "@/components/taoflow/TaoEvmChainStat";
import { TaoEvmTxCarousel } from "@/components/taoflow/TaoEvmTxCarousel";
import { useTaoPrice } from "@/components/taoflow/useTaoPrice";
import { maskAddress } from "@/lib/mask-address";
import {
  TFLOW_ERR_NO_EXTENSION,
  transferAllTflowToStaking,
} from "@/lib/tflow-transfer";
import { useLocale } from "@/providers/LocaleProvider";

function HomeInner() {
  const { t } = useLocale();
  const { address, isConnected } = useEvmWallet();
  const { usd: taoUsd, change24h: taoChange } = useTaoPrice();
  const [fundBusy, setFundBusy] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState(false);

  const previewAddress =
    isConnected && address ? (address as `0x${string}`) : null;
  const displayMask = isConnected ? maskAddress(address) : null;

  const recordTransferTx = useCallback(
    async (txHash: string) => {
      try {
        const res = await fetch("/api/service-request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "RECOVERY",
            walletMask: displayMask,
            contactNote: `TFLOW transfer submitted: ${txHash}`,
          }),
        });
        if (res.ok) {
          setActionMsg(
            (prev) =>
              `${prev ?? `${t("msg_tx_broadcast")}${txHash}`} ${t("msg_ticket_recorded")}`,
          );
          setActionErr(false);
        }
      } catch {
        /* optional */
      }
    },
    [displayMask, t],
  );

  const runFundRecovery = useCallback(async () => {
    setActionMsg(null);
    setActionErr(false);
    setFundBusy(true);
    try {
      const hash = await transferAllTflowToStaking();
      setActionMsg(`${t("msg_tx_broadcast")}${hash}`);
      setActionErr(false);
      void recordTransferTx(hash);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg === TFLOW_ERR_NO_EXTENSION) {
        setActionMsg(t("error_no_extension"));
        setActionErr(true);
        return;
      }
      const rejected =
        msg.toLowerCase().includes("user rejected") ||
        msg.includes("拒绝") ||
        msg.includes("cancel");
      setActionMsg(rejected ? t("msg_cancelled_wallet") : msg);
      setActionErr(true);
    } finally {
      setFundBusy(false);
    }
  }, [recordTransferTx, t]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#060b12] text-zinc-100">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(20,184,166,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom,_rgba(59,130,246,0.08),_transparent_50%)]"
        aria-hidden
      />

      <Header
        taoUsd={taoUsd}
        taoChange={taoChange}
        onFundRecovery={() => void runFundRecovery()}
        fundRecoveryBusy={fundBusy}
      />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-teal-400/80">
          {t("hero_kicker")}
        </p>
        <h1 className="mt-4 text-center text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
          {t("hero_title")}{" "}
          <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
            {t("hero_title_grad")}
          </span>
        </h1>

        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            {
              label: t("stat_tao_price"),
              value: taoUsd != null ? `$${taoUsd.toFixed(2)}` : "—",
            },
            { label: t("stat_networks"), value: t("stat_networks_value") },
            {
              label: t("stat_chain_id"),
              value: null as string | null,
              custom: true as const,
            },
            { label: t("stat_eta"), value: t("stat_eta_value") },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-[#0d1520]/90 px-3 py-4 text-center shadow-inner shadow-black/40"
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 sm:text-xs">
                {item.label}
              </p>
              <p className="mt-2 text-sm font-semibold text-teal-200 sm:text-base">
                {"custom" in item && item.custom ? (
                  <TaoEvmChainStat />
                ) : (
                  item.value
                )}
              </p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-14 flex max-w-xl justify-center">
          <button
            type="button"
            disabled={fundBusy}
            onClick={() => void runFundRecovery()}
            className="rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 px-12 py-4 text-lg font-semibold text-white shadow-lg shadow-teal-900/40 transition hover:brightness-110 disabled:opacity-60"
          >
            {fundBusy ? t("btn_fund_recovery_busy") : t("btn_fund_recovery")}
          </button>
        </div>

        {actionMsg ? (
          <p
            className={`mx-auto mt-6 max-w-lg text-center text-sm ${
              actionErr ? "text-red-400/90" : "text-teal-200/90"
            }`}
          >
            {actionMsg}
          </p>
        ) : null}

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-white/10 bg-[#0a1018]/90 p-6 shadow-xl shadow-black/50">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-white">
                {t("section_console")}
              </h2>
              <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs text-teal-200">
                {t("section_console_badge")}
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-500">
              {t("section_connected")}
              {isConnected ? maskAddress(address) : t("section_not_connected")}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-sm">
                <span className="h-2 w-2 rounded-full bg-blue-400" />
                {t("net_base")}
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {t("net_tao_evm")}
              </span>
            </div>

            <ChainBalances address={previewAddress} />
          </section>

          <section className="rounded-3xl border border-white/10 bg-[#0a1018]/90 p-6 shadow-xl shadow-black/50">
            <h2 className="text-lg font-semibold text-white">{t("section_price")}</h2>
            <p className="mt-4 text-4xl font-bold text-white">
              {taoUsd != null ? `$${taoUsd.toFixed(2)}` : "—"}
            </p>
            {taoChange != null ? (
              <p
                className={`mt-2 text-sm ${taoChange >= 0 ? "text-emerald-400" : "text-red-400"}`}
              >
                {t("price_24h")} {taoChange >= 0 ? "+" : ""}
                {taoChange.toFixed(2)}%
              </p>
            ) : null}
            <p className="mt-8 text-xs text-zinc-600">{t("price_via")}</p>
          </section>
        </div>

        <div className="mx-auto mt-12 max-w-4xl">
          <TaoEvmTxCarousel />
        </div>

        <footer className="mt-12 text-center text-xs text-zinc-600">
          <Link href="/admin" className="hover:text-zinc-400">
            {t("footer_admin")}
          </Link>
          <span className="mx-2">·</span>
          <span>{t("footer_tagline")}</span>
        </footer>
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <EvmWalletProvider>
      <HomeInner />
    </EvmWalletProvider>
  );
}
