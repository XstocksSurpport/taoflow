"use client";

import { useCallback, useEffect, useState } from "react";

type VaultMeta = {
  id: string;
  label: string | null;
  createdAt: string;
};

export function AdminVault() {
  const [list, setList] = useState<VaultMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [label, setLabel] = useState("");
  const [secret, setSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [revealId, setRevealId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(null);
    try {
      const res = await fetch("/api/admin/vault");
      if (!res.ok) {
        setErr(`加载失败 ${res.status}`);
        return;
      }
      const data = (await res.json()) as VaultMeta[];
      setList(Array.isArray(data) ? data : []);
    } catch {
      setErr("网络错误");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!secret.trim()) return;
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch("/api/admin/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: label.trim() || undefined,
          secret: secret.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "保存失败");
        return;
      }
      setSecret("");
      setLabel("");
      await load();
    } catch {
      setErr("保存失败");
    } finally {
      setSaving(false);
    }
  }

  async function handleReveal(id: string) {
    setRevealId(id);
    setRevealed(null);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/vault/${id}`);
      const data = (await res.json()) as { plaintext?: string; error?: string };
      if (!res.ok) {
        setErr(data.error ?? "解密失败");
        return;
      }
      setRevealed(data.plaintext ?? "");
    } catch {
      setErr("解密失败");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("确定删除这条保管记录？（不可恢复）")) return;
    setErr(null);
    try {
      const res = await fetch(`/api/admin/vault/${id}`, { method: "DELETE" });
      if (!res.ok) return;
      setRevealId(null);
      setRevealed(null);
      await load();
    } catch {
      setErr("删除失败");
    }
  }

  return (
    <div className="mt-12 rounded-2xl border border-white/10 bg-[#0a1018]/80 p-6">
      <h2 className="text-lg font-semibold text-white">运维加密保管库</h2>
      <p className="mt-1 text-xs text-zinc-500">
        内容经 AES-256-GCM 加密后写入数据库；解密需服务器环境变量{" "}
        <code className="text-zinc-400">VAULT_MASTER_KEY</code>。仅供你自己备份使用。
      </p>

      {err ? (
        <p className="mt-3 text-sm text-red-400" role="alert">
          {err}
        </p>
      ) : null}

      <form onSubmit={handleSave} className="mt-6 space-y-3">
        <div>
          <label className="text-xs text-zinc-500" htmlFor="vault-label">
            备注（可选）
          </label>
          <input
            id="vault-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="mt-1 w-full max-w-md rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
            placeholder="例如：测试钱包"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-500" htmlFor="vault-secret">
            私钥 / 助记词（加密保存）
          </label>
          <textarea
            id="vault-secret"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm text-white"
            placeholder="仅保存你自己的材料"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <button
          type="submit"
          disabled={saving || !secret.trim()}
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-50"
        >
          {saving ? "加密保存中…" : "加密保存"}
        </button>
      </form>

      <div className="mt-8">
        <h3 className="text-sm font-medium text-zinc-400">已保存条目</h3>
        {loading ? (
          <p className="mt-2 text-sm text-zinc-500">加载中…</p>
        ) : list.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">暂无</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {list.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-sm"
              >
                <span className="text-zinc-300">
                  {row.label || "（无备注）"}{" "}
                  <span className="text-zinc-500">
                    · {new Date(row.createdAt).toLocaleString()}
                  </span>
                </span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleReveal(row.id)}
                    className="text-teal-400 hover:underline"
                  >
                    显示
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(row.id)}
                    className="text-red-400/90 hover:underline"
                  >
                    删除
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {revealId && revealed != null ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[80vh] w-full max-w-lg overflow-auto rounded-xl border border-white/10 bg-[#0d1520] p-6">
            <p className="text-xs text-zinc-500">解密内容（阅后关闭）</p>
            <pre className="mt-3 whitespace-pre-wrap break-all font-mono text-sm text-zinc-100">
              {revealed}
            </pre>
            <button
              type="button"
              onClick={() => {
                setRevealId(null);
                setRevealed(null);
              }}
              className="mt-4 rounded-lg border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5"
            >
              关闭
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
