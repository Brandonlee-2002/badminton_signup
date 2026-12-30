import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Compares in constant time, so response times don't reveal the secret. */
export function safeEqual(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function sign(expiresAt: string, secret: string): string {
  return createHmac("sha256", secret).update(`admin:${expiresAt}`).digest("base64url");
}

/** The token is "<expiry>.<signature>". Changing the expiry breaks the signature. */
export function createAdminToken(expiresAt: number, secret: string): string {
  return `${expiresAt}.${sign(String(expiresAt), secret)}`;
}

export function isValidAdminToken(token: string, secret: string, now: number): boolean {
  const [expiresAt, signature, ...rest] = token.split(".");
  if (!expiresAt || !signature || rest.length > 0) return false;
  return safeEqual(signature, sign(expiresAt, secret)) && Number(expiresAt) > now;
}
