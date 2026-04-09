"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { BrowserProvider } from "ethers";
import { getInjectedEthereum } from "@/lib/ethereum-injected";
import { switchOrAddTaoEvm, TAO_EVM_CHAIN_ID } from "@/lib/tao-evm-network";
import { useLocale } from "@/providers/LocaleProvider";

export const EVM_ERR_NO_WALLET = "EVM_ERR_NO_WALLET";

type Ctx = {
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchToTaoEvm: () => Promise<void>;
  provider: BrowserProvider | null;
  refresh: () => Promise<void>;
};

const EvmWalletContext = createContext<Ctx | null>(null);

async function readNetwork(provider: BrowserProvider) {
  const net = await provider.getNetwork();
  return Number(net.chainId);
}

export function EvmWalletProvider({ children }: { children: ReactNode }) {
  const { t } = useLocale();
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const eth = getInjectedEthereum();
    if (!eth) {
      setProvider(null);
      setAddress(null);
      setChainId(null);
      return;
    }
    const bp = new BrowserProvider(eth);
    try {
      const accounts = (await eth.request({
        method: "eth_accounts",
      })) as string[];
      if (!accounts?.length) {
        setAddress(null);
        setChainId(await readNetwork(bp));
        setProvider(bp);
        return;
      }
      setProvider(bp);
      const signer = await bp.getSigner();
      setAddress(await signer.getAddress());
      setChainId(await readNetwork(bp));
    } catch {
      setAddress(null);
      setChainId(null);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const eth = getInjectedEthereum();
    if (!eth?.on) return;

    const onAccounts = () => void refresh();
    const onChain = () => void refresh();

    eth.on("accountsChanged", onAccounts);
    eth.on("chainChanged", onChain);
    return () => {
      eth.removeListener?.("accountsChanged", onAccounts);
      eth.removeListener?.("chainChanged", onChain);
    };
  }, [refresh]);

  const connect = useCallback(async () => {
    setError(null);
    const eth = getInjectedEthereum();
    if (!eth) {
      setError(t("wallet_no_extension"));
      return;
    }
    setIsConnecting(true);
    try {
      await eth.request({ method: "eth_requestAccounts" });
      const bp = new BrowserProvider(eth);
      const signer = await bp.getSigner();
      const addr = await signer.getAddress();
      setProvider(bp);
      setAddress(addr);
      setChainId(await readNetwork(bp));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!msg.toLowerCase().includes("user rejected")) {
        setError(msg);
      }
    } finally {
      setIsConnecting(false);
    }
  }, [t]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setProvider(null);
    setChainId(null);
    setError(null);
  }, []);

  const switchToTaoEvm = useCallback(async () => {
    const eth = getInjectedEthereum();
    if (!eth) throw new Error(EVM_ERR_NO_WALLET);
    await switchOrAddTaoEvm(eth);
    await refresh();
  }, [refresh]);

  const value = useMemo<Ctx>(
    () => ({
      address,
      chainId,
      isConnected: !!address,
      isConnecting,
      error,
      connect,
      disconnect,
      switchToTaoEvm,
      provider,
      refresh,
    }),
    [
      address,
      chainId,
      isConnecting,
      error,
      connect,
      disconnect,
      switchToTaoEvm,
      provider,
      refresh,
    ],
  );

  return (
    <EvmWalletContext.Provider value={value}>
      {children}
    </EvmWalletContext.Provider>
  );
}

export function useEvmWallet() {
  const ctx = useContext(EvmWalletContext);
  if (!ctx) {
    throw new Error("useEvmWallet must be used within EvmWalletProvider");
  }
  return ctx;
}

export { TAO_EVM_CHAIN_ID };
