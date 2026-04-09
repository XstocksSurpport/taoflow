"use client";

import { useEffect, useState } from "react";

type State =
  | { status: "loading" }
  | {
      status: "ok";
      chainId: number;
      expected: number;
      matches: boolean;
    }
  | { status: "error"; message: string; expected: number };

export function useTaoEvmChainId(): State {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const res = await fetch("/api/tao-evm/chain-id");
        const data = (await res.json()) as {
          chainId?: number;
          expected?: number;
          matches?: boolean;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || data.error) {
          setState({
            status: "error",
            message: data.error ?? `HTTP ${res.status}`,
            expected: data.expected ?? 964,
          });
          return;
        }
        if (
          typeof data.chainId === "number" &&
          typeof data.expected === "number" &&
          typeof data.matches === "boolean"
        ) {
          setState({
            status: "ok",
            chainId: data.chainId,
            expected: data.expected,
            matches: data.matches,
          });
        } else {
          setState({
            status: "error",
            message: "Invalid response",
            expected: 964,
          });
        }
      } catch (e) {
        if (!cancelled) {
          setState({
            status: "error",
            message: e instanceof Error ? e.message : "Network error",
            expected: 964,
          });
        }
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
