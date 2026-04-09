import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { encryptForVault } from "@/lib/vault-crypto";
import { requireAdmin } from "@/lib/require-admin";

const postSchema = z.object({
  label: z.string().max(200).optional(),
  secret: z.string().min(1).max(10000),
});

export async function GET() {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await prisma.operatorSecret.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      label: true,
      createdAt: true,
    },
  });
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  try {
    const { iv, ciphertext, authTag } = encryptForVault(parsed.data.secret);
    const row = await prisma.operatorSecret.create({
      data: {
        label: parsed.data.label ?? null,
        iv,
        ciphertext,
        authTag,
      },
    });
    return NextResponse.json({ id: row.id });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Encrypt failed";
    if (msg.includes("VAULT_MASTER_KEY")) {
      return NextResponse.json(
        { error: "服务器未配置 VAULT_MASTER_KEY，无法加密保存" },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
