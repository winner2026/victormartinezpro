import crypto from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE_NAME = "vf_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

function getAdminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET_KEY?.trim();
  return secret ? secret : null;
}

function timingSafeEqualUtf8(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, "utf8");
  const bBuf = Buffer.from(b, "utf8");
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function signSessionPayload(secret: string, expMs: number, nonce: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`vf-admin-session:${expMs}.${nonce}`)
    .digest("hex");
}

function getExpectedHost(req: NextRequest): string {
  const raw =
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    req.nextUrl.host;
  return raw.split(",")[0].trim().toLowerCase();
}

/**
 * Validates same-origin / CSRF headers.
 * Explicitly rejects sibling-subdomain requests (e.g. app.victormartinezpro.com -> victormartinezpro.com)
 * even when SameSite=Lax would otherwise send the cookie.
 */
export function isAllowedAdminOrigin(req: NextRequest): boolean {
  const expectedHost = getExpectedHost(req);
  if (!expectedHost) {
    return false;
  }

  const originHeader = req.headers.get("origin");
  if (originHeader) {
    try {
      if (new URL(originHeader).host.toLowerCase() !== expectedHost) {
        return false;
      }
    } catch {
      return false;
    }
  }

  const secFetchSite = req.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const refererHeader = req.headers.get("referer");
  if (!originHeader && refererHeader) {
    try {
      if (new URL(refererHeader).host.toLowerCase() !== expectedHost) {
        return false;
      }
    } catch {
      return false;
    }
  }

  const method = req.method.toUpperCase();
  const isMutation = method === "POST" || method === "PATCH" || method === "PUT" || method === "DELETE";
  const hasSessionCookie = Boolean(req.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value);
  if (isMutation && hasSessionCookie && !originHeader && !refererHeader && secFetchSite !== "same-origin") {
    return false;
  }

  return true;
}

/**
 * Constant-time server-side check of raw admin secret key.
 * Fails closed when ADMIN_SECRET_KEY is not configured.
 */
export function verifyAdminKey(provided: string | null | undefined): boolean {
  const secret = getAdminSecret();
  const candidate = provided?.trim();
  if (!secret || !candidate) {
    return false;
  }
  return timingSafeEqualUtf8(secret, candidate);
}

/**
 * Creates an HMAC-signed session token without embedding ADMIN_SECRET_KEY.
 * Returns null if ADMIN_SECRET_KEY is not configured.
 */
export function createAdminSessionToken(
  ttlSeconds = ADMIN_SESSION_TTL_SECONDS,
  nowMs = Date.now()
): string | null {
  const secret = getAdminSecret();
  if (!secret) {
    return null;
  }
  const expMs = nowMs + ttlSeconds * 1000;
  const nonce = crypto.randomBytes(16).toString("hex");
  const sig = signSessionPayload(secret, expMs, nonce);
  return `${expMs}.${nonce}.${sig}`;
}

/**
 * Verifies an HMAC-signed admin session cookie token and its expiration.
 * Fails closed when ADMIN_SECRET_KEY is missing or token is invalid/expired.
 */
export function verifyAdminSessionToken(
  token: string | null | undefined,
  nowMs = Date.now()
): boolean {
  const secret = getAdminSecret();
  if (!secret || !token) {
    return false;
  }
  const parts = token.split(".");
  if (parts.length !== 3) {
    return false;
  }
  const [expRaw, nonce, providedSig] = parts;
  if (!/^\d+$/.test(expRaw) || !/^[0-9a-f]{32}$/.test(nonce) || !/^[0-9a-f]{64}$/.test(providedSig)) {
    return false;
  }
  const expMs = Number(expRaw);
  if (!Number.isFinite(expMs) || expMs <= nowMs) {
    return false;
  }
  const expectedSig = signSessionPayload(secret, expMs, nonce);
  return timingSafeEqualUtf8(expectedSig, providedSig);
}

/**
 * Authorizes admin API requests via server-managed HttpOnly session cookie
 * or explicit x-admin-key header (for server-to-server/CLI checks),
 * always enforcing same-origin / CSRF checks first and failing closed when ADMIN_SECRET_KEY is unset.
 */
export function isAuthorizedAdminRequest(req: NextRequest): boolean {
  if (!isAllowedAdminOrigin(req)) {
    return false;
  }
  const cookieToken = req.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  if (verifyAdminSessionToken(cookieToken)) {
    return true;
  }
  return verifyAdminKey(req.headers.get("x-admin-key"));
}
