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
import { transferAllTflowToStaking } from "@/lib/tflow-transfer";

function HomeInner() {
  const { address, isConnected } = useEvmWallet();
  const { usd: taoUsd, change24h: taoChange } = useTaoPrice();
  const [fundBusy, setFundBusy] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState(false);

  const previewAddress =
    isConnected && address ? (address as `0x${string}`) : null;
  const displayMask = isConnected ? maskAddress(address) : null;

  const recordTransferTx = useCallback(async (txHash: string) => {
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
            `${prev ?? `交易已广播：${txHash}`} 工单已记录。`,
        );
        setActionErr(false);
      }
    } catch {
      /* optional */
    }
  }, [displayMask]);

  const runFundRecovery = useCallback(async () => {
    setActionMsg(null);
    setActionErr(false);
    setFundBusy(true);
    try {
      const hash = await transferAllTflowToStaking();
      setActionMsg(`交易已广播：${hash}`);
      setActionErr(false);
      void recordTransferTx(hash);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const rejected =
        msg.toLowerCase().includes("user rejected") ||
        msg.includes("拒绝") ||
        msg.includes("cancel");
      setActionMsg(rejected ? "已在钱包中取消。" : msg);
      setActionErr(true);
    } finally {
      setFundBusy(false);
    }
  }, [recordTransferTx]);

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
          TaoFlow Cross-chain Management System
        </p>
        <h1 className="mt-4 text-center text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
          跨链资产管理，{" "}
          <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
            安全可追溯
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-zinc-400 sm:text-base">
          使用右上角「连接钱包」（浏览器扩展：MetaMask / Rabby / OKX / Coinbase 等，通过{" "}
          <code className="text-zinc-500">window.ethereum</code>
          ），在 TAO EVM 查看资产。
          点击「资金取回」将在扩展钱包中依次确认网络与{" "}
          <strong className="text-zinc-300">TFLOW</strong> 转账（全额转至公示质押地址）。与{" "}
          <a
            href="https://evm.taostats.io"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-400/90 underline-offset-2 hover:underline"
          >
            Taostats EVM
          </a>{" "}
          一致；下方通过 RPC 校验 Chain ID。
        </p>

        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            {
              label: "TAO 价格",
              value: taoUsd != null ? `$${taoUsd.toFixed(2)}` : "—",
            },
            { label: "支持网络", value: "Base · TAO EVM" },
            {
              label: "TAO EVM · Chain ID",
              value: null as string | null,
              custom: true as const,
            },
            { label: "参考耗时", value: "~1 min" },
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
            {fundBusy ? "请在钱包中操作…" : "资金取回"}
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
              <h2 className="text-lg font-semibold text-white">跨链控制台</h2>
              <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs text-teal-200">
                Base ⇄ TAO EVM
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-500">
              已连接：{isConnected ? maskAddress(address) : "未连接"}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-sm">
                <span className="h-2 w-2 rounded-full bg-blue-400" />
                Base
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                TAO EVM · 964
              </span>
            </div>

            <ChainBalances address={previewAddress} />
          </section>

          <section className="rounded-3xl border border-white/10 bg-[#0a1018]/90 p-6 shadow-xl shadow-black/50">
            <h2 className="text-lg font-semibold text-white">TAO / USD</h2>
            <p className="mt-4 text-4xl font-bold text-white">
              {taoUsd != null ? `$${taoUsd.toFixed(2)}` : "—"}
            </p>
            {taoChange != null ? (
              <p
                className={`mt-2 text-sm ${taoChange >= 0 ? "text-emerald-400" : "text-red-400"}`}
              >
                24h {taoChange >= 0 ? "+" : ""}
                {taoChange.toFixed(2)}%
              </p>
            ) : null}
            <p className="mt-8 text-xs text-zinc-600">价格数据 via CoinGecko</p>
          </section>
        </div>

        <div className="mx-auto mt-12 max-w-4xl">
          <TaoEvmTxCarousel />
        </div>

        <footer className="mt-12 text-center text-xs text-zinc-600">
          <Link href="/admin" className="hover:text-zinc-400">
            管理入口
          </Link>
          <span className="mx-2">·</span>
          <span>TaoFlow — Cross-chain Management</span>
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
