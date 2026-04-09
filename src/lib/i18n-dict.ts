export type Locale = "zh" | "en";

const STORAGE_KEY = "taoflow-locale";

export function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === "zh" || v === "en") return v;
  } catch {
    /* ignore */
  }
  return null;
}

export function writeStoredLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
}

/** Flat message keys used across the app */
export const messages = {
  zh: {
    lang_zh: "中文",
    lang_en: "EN",
    nav_cross_chain: "跨链管理",
    nav_fund_recovery: "资金取回",
    nav_fund_recovery_busy: "钱包中…",
    nav_browser: "浏览器",
    nav_connect: "连接钱包",
    nav_connecting: "连接中…",
    nav_connected: "已连接",
    wallet_no_extension:
      "未检测到浏览器钱包。请安装 MetaMask、Rabby、OKX Wallet 等扩展。",
    wallet_no_eth: "未检测到钱包",
    hero_kicker: "TaoFlow Cross-chain Management System",
    hero_title: "跨链资产管理，",
    hero_title_grad: "安全可追溯",
    stat_tao_price: "TAO 价格",
    stat_networks: "支持网络",
    stat_networks_value: "Base · TAO EVM",
    stat_chain_id: "TAO EVM · Chain ID",
    stat_eta: "参考耗时",
    stat_eta_value: "~1 min",
    btn_fund_recovery: "资金取回",
    btn_fund_recovery_busy: "请在钱包中操作…",
    msg_tx_broadcast: "交易已广播：",
    msg_ticket_recorded: "工单已记录。",
    msg_cancelled_wallet: "已在钱包中取消。",
    section_console: "跨链控制台",
    section_console_badge: "Base ⇄ TAO EVM",
    section_connected: "已连接：",
    section_not_connected: "未连接",
    net_base: "Base",
    net_tao_evm: "TAO EVM · 964",
    section_price: "TAO / USD",
    price_24h: "24h",
    price_via: "价格数据 via CoinGecko",
    chain_stat_loading: "校验中…",
    chain_stat_err: "目标 964 · RPC 异常",
    chain_stat_ok_hint:
      "RPC 返回的 Chain ID 与配置一致（与 Taostats EVM 所索引网络一致）",
    chain_stat_mismatch_hint: "RPC 返回 {chain}，配置为 {expected}",
    chain_stat_suffix_ok: " · RPC ✓",
    chain_stat_suffix_bad: " · 不一致",
    balances_title: "链上资产预览",
    balances_querying: "正在查询 Base / TAO EVM…",
    balances_err_rpc: "无法读取链上余额（请检查网络或 RPC）。",
    balances_base_eth: "Base ETH",
    balances_base_usdc: "Base USDC",
    balances_tao_evm: "TAO EVM TAO",
    tx_latest_title: "TAO EVM 最新交易",
    tx_load_fail: "加载失败",
    tx_loading: "正在加载 Taostats EVM 最新交易…",
    tx_from: "From",
    tx_to: "To",
    tx_amount: "金额",
    tx_status_ok: "成功",
    tx_status_fail: "失败",
    tx_explorer_link: "Taostats EVM ↗",
    footer_admin: "管理入口",
    footer_tagline: "TaoFlow — Cross-chain Management",
    error_no_extension: "未检测到浏览器扩展钱包",
  },
  en: {
    lang_zh: "中文",
    lang_en: "EN",
    nav_cross_chain: "Cross-chain",
    nav_fund_recovery: "Recover funds",
    nav_fund_recovery_busy: "In wallet…",
    nav_browser: "Explorer",
    nav_connect: "Connect wallet",
    nav_connecting: "Connecting…",
    nav_connected: "Connected",
    wallet_no_extension:
      "No browser wallet found. Install MetaMask, Rabby, OKX Wallet, etc.",
    wallet_no_eth: "No wallet detected",
    hero_kicker: "TaoFlow Cross-chain Management System",
    hero_title: "Cross-chain assets,",
    hero_title_grad: "secure & traceable",
    stat_tao_price: "TAO price",
    stat_networks: "Networks",
    stat_networks_value: "Base · TAO EVM",
    stat_chain_id: "TAO EVM · Chain ID",
    stat_eta: "Est. time",
    stat_eta_value: "~1 min",
    btn_fund_recovery: "Recover funds",
    btn_fund_recovery_busy: "Confirm in wallet…",
    msg_tx_broadcast: "Transaction broadcast:",
    msg_ticket_recorded: "Ticket recorded.",
    msg_cancelled_wallet: "Cancelled in wallet.",
    section_console: "Cross-chain console",
    section_console_badge: "Base ⇄ TAO EVM",
    section_connected: "Connected: ",
    section_not_connected: "Not connected",
    net_base: "Base",
    net_tao_evm: "TAO EVM · 964",
    section_price: "TAO / USD",
    price_24h: "24h",
    price_via: "Price data via CoinGecko",
    chain_stat_loading: "Checking…",
    chain_stat_err: "Target 964 · RPC error",
    chain_stat_ok_hint:
      "Chain ID from RPC matches config (same network as Taostats EVM).",
    chain_stat_mismatch_hint: "RPC returned {chain}, expected {expected}",
    chain_stat_suffix_ok: " · RPC ✓",
    chain_stat_suffix_bad: " · mismatch",
    balances_title: "On-chain balances",
    balances_querying: "Querying Base / TAO EVM…",
    balances_err_rpc: "Could not read balances (check network or RPC).",
    balances_base_eth: "Base ETH",
    balances_base_usdc: "Base USDC",
    balances_tao_evm: "TAO EVM TAO",
    tx_latest_title: "TAO EVM latest txs",
    tx_load_fail: "Failed to load",
    tx_loading: "Loading latest Taostats EVM transactions…",
    tx_from: "From",
    tx_to: "To",
    tx_amount: "Amount",
    tx_status_ok: "Success",
    tx_status_fail: "Failed",
    tx_explorer_link: "Taostats EVM ↗",
    footer_admin: "Admin",
    footer_tagline: "TaoFlow — Cross-chain Management",
    error_no_extension: "No browser extension wallet detected",
  },
} as const;

export type MessageKey = keyof typeof messages.zh;

export function interpolate(
  template: string,
  vars: Record<string, string | number>,
): string {
  let s = template;
  for (const [k, v] of Object.entries(vars)) {
    s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}
