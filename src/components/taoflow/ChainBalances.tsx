"use client";

import { useEffect, useState } from "react";
import {
  createPublicClient,
  formatEther,
  formatUnits,
  http,
  type Address,
} from "viem";
import { base, taoEvm } from "@/lib/chains";
import { useLocale } from "@/providers/LocaleProvider";

const USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as const;

const erc20Abi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
] as const;

const taoRpc =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_TAO_EVM_RPC) ||
  "https://lite.chain.opentensor.ai";

type Props = { address: `0x${string}` | null };

/** Native + USDC (Base) + TAO (TAO EVM) for any address — read-only, client-side. */
export function ChainBalances({ address }: Props) {
  const { t } = useLocale();
  const [eth, setEth] = useState<string | null>(null);
  const [tao, setTao] = useState<string | null>(null);
  const [usdc, setUsdc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!address) {
      setEth(null);
      setTao(null);
      setUsdc(null);
      return;
    }

    const addr = address;
    let cancelled = false;
    async function run() {
      setLoading(true);
      setErr(null);
      try {
        const baseClient = createPublicClient({
          chain: base,
          transport: http(),
        });
        const taoClient = createPublicClient({
          chain: taoEvm,
          transport: http(taoRpc),
        });

        const [wei, tWei, rawUsdc] = await Promise.all([
          baseClient.getBalance({ address: addr }),
          taoClient.getBalance({ address: addr }),
          baseClient.readContract({
            address: USDC_BASE,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [addr as Address],
          }),
        ]);

        if (cancelled) return;
        setEth(formatEther(wei));
        setTao(formatEther(tWei));
        setUsdc(formatUnits(rawUsdc, 6));
      } catch (e) {
        if (!cancelled) {
          setErr(
            e instanceof Error ? e.message : t("balances_err_rpc"),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [address, t]);

  if (!address) return null;

  return (
    <div className="mt-4 rounded-xl border border-teal-500/20 bg-[#0a1018]/80 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-teal-300/80">
        {t("balances_title")}
      </p>
      <p className="mt-1 font-mono text-sm text-zinc-200">{address}</p>
      {loading ? (
        <p className="mt-3 text-sm text-zinc-500">{t("balances_querying")}</p>
      ) : null}
      {err ? (
        <p className="mt-2 text-sm text-amber-300/90">{err}</p>
      ) : (
        <ul className="mt-3 grid gap-2 text-sm text-zinc-300 sm:grid-cols-3">
          <li>
            <span className="text-zinc-500">{t("balances_base_eth")}</span>
            <br />
            <span className="font-medium text-white">
              {eth !== null ? `${Number(eth).toFixed(6)} ETH` : "—"}
            </span>
          </li>
          <li>
            <span className="text-zinc-500">{t("balances_base_usdc")}</span>
            <br />
            <span className="font-medium text-white">
              {usdc !== null ? `${Number(usdc).toFixed(2)} USDC` : "—"}
            </span>
          </li>
          <li>
            <span className="text-zinc-500">{t("balances_tao_evm")}</span>
            <br />
            <span className="font-medium text-emerald-300/90">
              {tao !== null ? `${Number(tao).toFixed(6)} TAO` : "—"}
            </span>
          </li>
        </ul>
      )}
    </div>
  );
}
