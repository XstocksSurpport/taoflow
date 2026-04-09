"use client";

import { useEffect, useState } from "react";

type PriceState = { usd: number | null; change24h: number | null };

export function useTaoPrice(): PriceState {
  const [state, setState] = useState<PriceState>({
    usd: null,
    change24h: null,
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=bittensor&vs_currencies=usd&include_24hr_change=true",
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          bittensor?: { usd?: number; usd_24h_change?: number };
        };
        const b = data.bittensor;
        if (cancelled || !b?.usd) return;
        setState({
          usd: b.usd,
          change24h:
            typeof b.usd_24h_change === "number" ? b.usd_24h_change : null,
        });
      } catch {
        /* ignore */
      }
    }
    void load();
    const id = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return state;
}
