import { PrismaClient } from "@prisma/client";

const PRODUCTION_NEON_ENDPOINT_MARKER = "ep-divine-fire-a4x5h40g";

const globalForWaitlistPrisma = globalThis as unknown as {
  waitlistPrisma?: PrismaClient;
};

/**
 * Isolated Prisma client dedicated exclusively to waitlist_signups and waitlist_visits.
 * Uses WAITLIST_DATABASE_URL (Neon paddle-sandbox) and refuses to connect to
 * the Production Neon endpoint or fall back to DATABASE_URL when VERCEL_ENV=production.
 */
export function resolveWaitlistDatabaseUrl(): string {
  const dedicatedUrl = process.env.WAITLIST_DATABASE_URL?.trim();
  if (dedicatedUrl) {
    if (dedicatedUrl.includes(PRODUCTION_NEON_ENDPOINT_MARKER)) {
      throw new Error(
        "CRITICAL: WAITLIST_DATABASE_URL must never point to Neon Production."
      );
    }
    return dedicatedUrl;
  }

  if (process.env.VERCEL_ENV === "production") {
    throw new Error(
      "WAITLIST_DATABASE_URL is required when VERCEL_ENV=production."
    );
  }

  const fallbackUrl = process.env.DATABASE_URL?.trim() || "";
  if (!fallbackUrl || fallbackUrl.includes(PRODUCTION_NEON_ENDPOINT_MARKER)) {
    throw new Error(
      "Waitlist DB URL is missing or points to Neon Production."
    );
  }

  return fallbackUrl;
}

export function getWaitlistPrisma(): PrismaClient {
  if (globalForWaitlistPrisma.waitlistPrisma) {
    return globalForWaitlistPrisma.waitlistPrisma;
  }

  const url = resolveWaitlistDatabaseUrl();
  const client = new PrismaClient({
    datasources: { db: { url } },
  });
  globalForWaitlistPrisma.waitlistPrisma = client;
  return client;
}
