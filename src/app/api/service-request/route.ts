import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  type: z.enum(["ACCELERATION", "RECOVERY"]),
  walletMask: z.string().nullable().optional(),
  contactNote: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const row = await prisma.serviceRequest.create({
    data: {
      type: parsed.data.type,
      walletMask: parsed.data.walletMask ?? null,
      contactNote: parsed.data.contactNote ?? null,
    },
  });

  return NextResponse.json({ id: row.id });
}
