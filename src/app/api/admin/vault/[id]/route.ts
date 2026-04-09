import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decryptFromVault } from "@/lib/vault-crypto";
import { requireAdmin } from "@/lib/require-admin";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const row = await prisma.operatorSecret.findUnique({ where: { id } });
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const plaintext = decryptFromVault({
      iv: row.iv,
      ciphertext: row.ciphertext,
      authTag: row.authTag,
    });
    return NextResponse.json({ plaintext });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Decrypt failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  await prisma.operatorSecret.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
