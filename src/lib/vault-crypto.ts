import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ALGO = "aes-256-gcm";

function getMasterKey(): Buffer {
  const raw = process.env.VAULT_MASTER_KEY?.trim().replace(/^0x/i, "") ?? "";
  if (raw.length !== 64 || !/^[0-9a-fA-F]+$/.test(raw)) {
    throw new Error(
      "VAULT_MASTER_KEY must be 64 hex characters (32 bytes) for AES-256",
    );
  }
  return Buffer.from(raw, "hex");
}

export function encryptForVault(plaintext: string): {
  iv: string;
  ciphertext: string;
  authTag: string;
} {
  const key = getMasterKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString("base64"),
    ciphertext: enc.toString("base64"),
    authTag: tag.toString("base64"),
  };
}

export function decryptFromVault(parts: {
  iv: string;
  ciphertext: string;
  authTag: string;
}): string {
  const key = getMasterKey();
  const iv = Buffer.from(parts.iv, "base64");
  const decipher = createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(Buffer.from(parts.authTag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(parts.ciphertext, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
