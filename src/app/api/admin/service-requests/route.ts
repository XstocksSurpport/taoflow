import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getCookieName, verifyAdminToken } from "@/lib/auth";

export async function GET() {
  const token = (await cookies()).get(getCookieName())?.value;
  const user = token ? await verifyAdminToken(token) : null;
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await prisma.serviceRequest.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rows);
}
