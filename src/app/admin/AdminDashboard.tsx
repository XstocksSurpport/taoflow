"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Row = {
  id: string;
  type: string;
  walletMask: string | null;
  contactNote: string | null;
  status: string;
  createdAt: string;
};

export function AdminDashboard({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  }

  async function setStatus(id: string, status: Row["status"]) {
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/service-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) return;
      const updated = (await res.json()) as Row;
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...updated } : r)));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => void logout()}
          className="rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-400 hover:bg-white/5"
        >
          退出登录
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="min-w-full divide-y divide-white/10 text-left text-sm">
          <thead className="bg-white/[0.03] text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">时间</th>
              <th className="px-4 py-3">类型</th>
              <th className="px-4 py-3">脱敏地址</th>
              <th className="px-4 py-3">备注</th>
              <th className="px-4 py-3">状态</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  暂无工单
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-4 py-3 text-zinc-400">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-teal-200/90">
                    资金取回
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                    {r.walletMask ?? "—"}
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-zinc-500">
                    {r.contactNote ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={busy === r.id}
                      value={r.status}
                      onChange={(e) =>
                        void setStatus(r.id, e.target.value as Row["status"])
                      }
                      className="rounded-lg border border-white/10 bg-[#0a1018] px-2 py-1 text-xs text-zinc-200"
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
