import { NextResponse } from "next/server";

const TAOSTATS_TX =
  "https://evm.taostats.io/api/v2/transactions?type=list&page=1&page_size=100";

type TxLike = { status?: string };

/**
 * Proxies Taostats EVM transactions; prefers successful txs (latest list is often mostly reverted calls).
 */
export async function GET() {
  try {
    const res = await fetch(TAOSTATS_TX, {
      headers: { Accept: "application/json" },
      next: { revalidate: 30 },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Taostats HTTP ${res.status}` },
        { status: 502 },
      );
    }
    const data = (await res.json()) as { items?: TxLike[] };
    const items = Array.isArray(data.items) ? data.items : [];

    const ok = items.filter((t) => t.status === "ok");
    const out = ok.length > 0 ? ok.slice(0, 25) : items.slice(0, 20);

    return NextResponse.json({ items: out });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
