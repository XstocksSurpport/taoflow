import { cookies } from "next/headers";
import Link from "next/link";
import { AdminDashboard } from "./AdminDashboard";
import { AdminVault } from "./AdminVault";
import { AdminLogin } from "./AdminLogin";
import { getCookieName, verifyAdminToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminPage() {
  const token = (await cookies()).get(getCookieName())?.value;
  const user = token ? await verifyAdminToken(token) : null;

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060b12] px-4 text-zinc-100">
        <p className="mb-6 text-sm text-zinc-500">
          <Link href="/" className="text-teal-400 hover:underline">
            ← 返回首页
          </Link>
        </p>
        <AdminLogin />
      </div>
    );
  }

  const raw = await prisma.serviceRequest.findMany({
    orderBy: { createdAt: "desc" },
  });
  const requests = raw.map((r) => ({
    id: r.id,
    type: r.type,
    walletMask: r.walletMask,
    contactNote: r.contactNote,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-[#060b12] px-4 py-10 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">管理后台</h1>
            <p className="text-sm text-zinc-500">
              已登录：{user} · 工单与运维加密保管库
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5"
          >
            返回站点
          </Link>
        </div>
        <AdminDashboard initial={requests} />
        <AdminVault />
      </div>
    </div>
  );
}
