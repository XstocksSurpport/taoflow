"use client";

import { useEffect, useState } from "react";
import { formatEther } from "viem";
import { useLocale } from "@/providers/LocaleProvider";

const EXPLORER = "https://evm.taostats.io";

type TxItem = {
  hash: string;
  timestamp?: string;
  value?: string;
  from?: { hash?: string };
  to?: { hash?: string } | null;
  status?: string;
};

function shortAddr(a: string | undefined) {
  if (!a || a.length < 12) return a ?? "—";
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

function shortHash(h: string) {
  if (h.length < 14) return h;
  return `${h.slice(0, 8)}…${h.slice(-6)}`;
}

export function TaoEvmTxCarousel() {
  const { locale, t } = useLocale();
  const [items, setItems] = useState<TxItem[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/taostats/latest-transactions");
        const data = (await res.json()) as { items?: TxItem[]; error?: string };
        if (cancelled) return;
        if (!res.ok || data.error) {
          setErr(data.error ?? t("tx_load_fail"));
          return;
        }
        const list = Array.isArray(data.items) ? data.items : [];
        setItems(list);
        setIndex((i) => (list.length === 0 ? 0 : i % list.length));
      } catch (e) {
        if (!cancelled) {
          setErr(e instanceof Error ? e.message : t("tx_load_fail"));
        }
      }
    }
    void load();
    const id = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [t]);

  useEffect(() => {
    if (items.length === 0) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, 4500);
    return () => clearInterval(id);
  }, [items.length]);

  if (err) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-center text-sm text-red-300/90">
        {t("tx_latest_title")}: {err}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0a1018]/80 px-4 py-8 text-center text-sm text-zinc-500">
        {t("tx_loading")}
      </div>
    );
  }

  const tx = items[index]!;
  const valueWei = tx.value ?? "0";
  let valueTao = "0";
  try {
    valueTao = formatEther(BigInt(valueWei));
  } catch {
    valueTao = "—";
  }

  const time =
    tx.timestamp != null
      ? new Date(tx.timestamp).toLocaleString(
          locale === "zh" ? "zh-CN" : "en-US",
          {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          },
        )
      : "—";

  const statusLabel =
    tx.status === "ok"
      ? t("tx_status_ok")
      : tx.status === "error"
        ? t("tx_status_fail")
        : tx.status ?? "";

  return (
    <div className="overflow-hidden rounded-2xl border border-teal-500/20 bg-[#0a1018]/90">
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-2">
        <span className="text-xs font-medium uppercase tracking-wide text-teal-400/90">
          {t("tx_latest_title")}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-500">
            {index + 1} / {items.length}
          </span>
          <a
            href={EXPLORER}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-zinc-500 hover:text-teal-300"
          >
            {t("tx_explorer_link")}
          </a>
        </div>
      </div>
      <div className="min-h-[120px] px-4 py-4">
        <div key={tx.hash} className="transition-opacity duration-300">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <a
              href={`${EXPLORER}/tx/${tx.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-sm text-teal-200 hover:underline"
            >
              {shortHash(tx.hash)}
            </a>
            <span className="text-xs text-zinc-500">{time}</span>
          </div>
          <p className="mt-2 text-sm text-zinc-400">
            <span className="text-zinc-500">{t("tx_from")}</span>{" "}
            <span className="font-mono text-zinc-300">
              {shortAddr(tx.from?.hash)}
            </span>
            <span className="mx-2 text-zinc-600">→</span>
            <span className="text-zinc-500">{t("tx_to")}</span>{" "}
            <span className="font-mono text-zinc-300">
              {shortAddr(tx.to?.hash ?? undefined)}
            </span>
          </p>
          <p className="mt-2 text-sm">
            <span className="text-zinc-500">{t("tx_amount")}</span>{" "}
            <span className="font-medium text-emerald-300/90">
              {valueTao === "—"
                ? "—"
                : Number(valueTao).toLocaleString(undefined, {
                    maximumFractionDigits: 6,
                  })}{" "}
              {valueTao !== "—" ? "TAO" : ""}
            </span>
            {statusLabel ? (
              <span
                className={`ml-3 text-xs ${
                  tx.status === "ok"
                    ? "text-emerald-500/90"
                    : "text-amber-400/80"
                }`}
              >
                {statusLabel}
              </span>
            ) : null}
          </p>
        </div>
      </div>
    </div>
  );
}
