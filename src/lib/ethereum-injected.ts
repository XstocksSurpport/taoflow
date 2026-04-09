/**
 * Resolve the EIP-1193 provider from `window.ethereum`.
 * Handles multiple injected wallets (e.g. MetaMask + Rabby).
 */
export type Eip1193Provider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (
    event: string,
    handler: (...args: unknown[]) => void,
  ) => void;
};

export function getInjectedEthereum(): Eip1193Provider | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & {
    ethereum?: Eip1193Provider & { providers?: Eip1193Provider[] };
  };
  const eth = w.ethereum;
  if (!eth) return null;
  const multi = eth.providers;
  if (Array.isArray(multi) && multi.length > 0) {
    const mm = multi.find(
      (p) =>
        typeof p === "object" &&
        p !== null &&
        "isMetaMask" in p &&
        (p as { isMetaMask?: boolean }).isMetaMask,
    );
    return (mm ?? multi[0]) as Eip1193Provider;
  }
  return eth;
}
