import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "tf_admin";

export function getCookieName() {
  return COOKIE_NAME;
}

async function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET must be set (min 16 chars)");
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(username: string): Promise<string> {
  const key = await getSecretKey();
  return new SignJWT({ sub: username, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(key);
}

export async function verifyAdminToken(token: string): Promise<string | null> {
  try {
    const key = await getSecretKey();
    const { payload } = await jwtVerify(token, key);
    const sub = payload.sub;
    return typeof sub === "string" ? sub : null;
  } catch {
    return null;
  }
}
