import { cookies } from "next/headers";
import { getCookieName, verifyAdminToken } from "@/lib/auth";

export async function requireAdmin(): Promise<string | null> {
  const token = (await cookies()).get(getCookieName())?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}
