import crypto from "node:crypto";
import { getWaitlistPrisma } from "@/lib/waitlist/waitlistDb";

export type WillingToPayOption = "YES" | "NO" | "NEED_MORE_INFO";
export type WaitlistStatusOption = "NEW" | "INVITED" | "CUSTOMER";

export const VALID_WILLING_TO_PAY = new Set<WillingToPayOption>([
  "YES",
  "NO",
  "NEED_MORE_INFO",
]);

export const VALID_WAITLIST_STATUSES = new Set<WaitlistStatusOption>([
  "NEW",
  "INVITED",
  "CUSTOMER",
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Simple in-memory sliding window rate limiter per hashed client key
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_SIGNUPS_PER_WINDOW = 10;
const signupRateBuckets = new Map<string, number[]>();

export function checkWaitlistRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const prev = signupRateBuckets.get(clientKey) ?? [];
  const recent = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= MAX_SIGNUPS_PER_WINDOW) {
    signupRateBuckets.set(clientKey, recent);
    return false;
  }
  recent.push(now);
  signupRateBuckets.set(clientKey, recent);
  return true;
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function normalizeSource(rawSource?: string | null, utmSource?: string | null): string {
  const candidate = (utmSource || rawSource || "direct").trim().toLowerCase();
  if (!candidate) return "direct";
  if (candidate.includes("youtube") || candidate === "yt") return "youtube";
  if (candidate.includes("web") || candidate.includes("landing") || candidate.includes("site")) {
    return "web";
  }
  if (candidate.includes("organic") || candidate.includes("google") || candidate.includes("seo")) {
    return "organic";
  }
  return candidate.replace(/[^a-z0-9_-]/g, "").slice(0, 40) || "direct";
}

export function hashPrivacyIdentifier(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export function getUtcDayBucket(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export async function recordWaitlistVisit(params: {
  visitorIdentifier: string;
  source?: string | null;
  utmSource?: string | null;
}): Promise<{ counted: boolean; dayBucket: string }> {
  const dayBucket = getUtcDayBucket();
  const visitorHash = hashPrivacyIdentifier(`waitlist-visit:${params.visitorIdentifier}`);
  const source = normalizeSource(params.source, params.utmSource);
  const utmSource = params.utmSource?.trim().slice(0, 80) || null;

  const waitlistDb = getWaitlistPrisma();
  const inserted = await waitlistDb.$executeRaw`
    INSERT INTO waitlist_visits (id, visitor_hash, day_bucket, source, utm_source, created_at)
    VALUES (${crypto.randomUUID()}, ${visitorHash}, ${dayBucket}, ${source}, ${utmSource}, NOW())
    ON CONFLICT (visitor_hash, day_bucket) DO NOTHING
  `;

  return {
    counted: Number(inserted) > 0,
    dayBucket,
  };
}

export type CreateSignupResult =
  | {
      ok: true;
      signup: {
        id: string;
        name: string;
        email: string;
        willingToPay: WillingToPayOption;
        source: string;
        status: WaitlistStatusOption;
        marketingConsent: boolean;
        unsubscribeToken: string;
        createdAt: Date;
      };
    }
  | {
      ok: false;
      code: "INVALID_INPUT" | "DUPLICATE_EMAIL";
      message: string;
    };

export async function createWaitlistSignup(input: {
  name?: unknown;
  email?: unknown;
  willingToPay?: unknown;
  problemSummary?: unknown;
  source?: unknown;
  utmSource?: unknown;
  utmMedium?: unknown;
  utmCampaign?: unknown;
  marketingConsent?: unknown;
}): Promise<CreateSignupResult> {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const rawEmail = typeof input.email === "string" ? input.email : "";
  const email = normalizeEmail(rawEmail);
  const willingToPay =
    typeof input.willingToPay === "string"
      ? (input.willingToPay.trim().toUpperCase() as WillingToPayOption)
      : ("" as WillingToPayOption);

  if (name.length < 2 || name.length > 100) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      message: "El nombre debe tener entre 2 y 100 caracteres.",
    };
  }

  if (!email || email.length > 180 || !EMAIL_REGEX.test(email)) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      message: "Ingresa un correo electrónico válido.",
    };
  }

  if (!VALID_WILLING_TO_PAY.has(willingToPay)) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      message: "Selecciona una respuesta válida sobre el precio de USD 12/mes.",
    };
  }

  const problemSummary =
    typeof input.problemSummary === "string" && input.problemSummary.trim()
      ? input.problemSummary.trim().slice(0, 400)
      : null;

  const utmSource =
    typeof input.utmSource === "string" && input.utmSource.trim()
      ? input.utmSource.trim().slice(0, 80)
      : null;
  const utmMedium =
    typeof input.utmMedium === "string" && input.utmMedium.trim()
      ? input.utmMedium.trim().slice(0, 80)
      : null;
  const utmCampaign =
    typeof input.utmCampaign === "string" && input.utmCampaign.trim()
      ? input.utmCampaign.trim().slice(0, 80)
      : null;

  const source = normalizeSource(
    typeof input.source === "string" ? input.source : null,
    utmSource
  );
  const marketingConsent = input.marketingConsent === true;

  const waitlistDb = getWaitlistPrisma();
  const existing = await waitlistDb.waitlistSignup.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return {
      ok: false,
      code: "DUPLICATE_EMAIL",
      message: "Este correo ya está registrado en la lista de espera.",
    };
  }

  const unsubscribeToken = crypto.randomBytes(24).toString("base64url");

  const created = await waitlistDb.waitlistSignup.create({
    data: {
      name,
      email,
      willingToPay,
      problemSummary,
      source,
      utmSource,
      utmMedium,
      utmCampaign,
      status: "NEW",
      marketingConsent,
      unsubscribeToken,
    },
    select: {
      id: true,
      name: true,
      email: true,
      willingToPay: true,
      source: true,
      status: true,
      marketingConsent: true,
      unsubscribeToken: true,
      createdAt: true,
    },
  });

  return {
    ok: true,
    signup: {
      ...created,
      willingToPay: created.willingToPay as WillingToPayOption,
      status: created.status as WaitlistStatusOption,
    },
  };
}

export async function unsubscribeWaitlistByToken(token: string): Promise<
  | { ok: true; alreadyUnsubscribed: boolean }
  | { ok: false; reason: "INVALID_TOKEN" }
> {
  const cleanToken = token.trim();
  if (!cleanToken || cleanToken.length < 16) {
    return { ok: false, reason: "INVALID_TOKEN" };
  }

  const waitlistDb = getWaitlistPrisma();
  const existing = await waitlistDb.waitlistSignup.findUnique({
    where: { unsubscribeToken: cleanToken },
    select: { id: true, unsubscribedAt: true },
  });

  if (!existing) {
    return { ok: false, reason: "INVALID_TOKEN" };
  }

  if (existing.unsubscribedAt) {
    return { ok: true, alreadyUnsubscribed: true };
  }

  await waitlistDb.waitlistSignup.update({
    where: { id: existing.id },
    data: {
      unsubscribedAt: new Date(),
      marketingConsent: false,
    },
  });

  return { ok: true, alreadyUnsubscribed: false };
}

export async function getAdminWaitlistReport(filters?: {
  source?: string | null;
  status?: string | null;
  willingToPay?: string | null;
}) {
  const where: Record<string, string> = {};
  if (filters?.source && filters.source !== "ALL") {
    where.source = filters.source;
  }
  if (filters?.status && filters.status !== "ALL") {
    where.status = filters.status;
  }
  if (filters?.willingToPay && filters.willingToPay !== "ALL") {
    where.willingToPay = filters.willingToPay;
  }

  const waitlistDb = getWaitlistPrisma();
  const [uniqueVisits, allSignups, filteredSignups, visitsBySource] = await Promise.all([
    waitlistDb.waitlistVisit.count(),
    waitlistDb.waitlistSignup.findMany({
      select: {
        willingToPay: true,
        status: true,
        source: true,
        marketingConsent: true,
        unsubscribedAt: true,
      },
    }),
    waitlistDb.waitlistSignup.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        willingToPay: true,
        problemSummary: true,
        source: true,
        utmSource: true,
        utmMedium: true,
        utmCampaign: true,
        status: true,
        marketingConsent: true,
        unsubscribedAt: true,
        createdAt: true,
      },
    }),
    waitlistDb.waitlistVisit.groupBy({
      by: ["source"],
      _count: { id: true },
    }),
  ]);

  const totalSignups = allSignups.length;
  const willingYesCount = allSignups.filter((s) => s.willingToPay === "YES").length;
  const willingNoCount = allSignups.filter((s) => s.willingToPay === "NO").length;
  const needMoreInfoCount = allSignups.filter((s) => s.willingToPay === "NEED_MORE_INFO").length;
  const customerCount = allSignups.filter((s) => s.status === "CUSTOMER").length;
  const invitedCount = allSignups.filter((s) => s.status === "INVITED").length;
  const marketingOptInCount = allSignups.filter(
    (s) => s.marketingConsent && !s.unsubscribedAt
  ).length;

  const pct = (num: number, den: number) =>
    den > 0 ? Number(((num / den) * 100).toFixed(1)) : 0;

  const sourceMap = new Map<
    string,
    { source: string; visits: number; signups: number; willingYes: number; customers: number }
  >();

  for (const v of visitsBySource) {
    sourceMap.set(v.source, {
      source: v.source,
      visits: v._count.id,
      signups: 0,
      willingYes: 0,
      customers: 0,
    });
  }

  for (const s of allSignups) {
    const entry = sourceMap.get(s.source) ?? {
      source: s.source,
      visits: 0,
      signups: 0,
      willingYes: 0,
      customers: 0,
    };
    entry.signups += 1;
    if (s.willingToPay === "YES") entry.willingYes += 1;
    if (s.status === "CUSTOMER") entry.customers += 1;
    sourceMap.set(s.source, entry);
  }

  return {
    metrics: {
      uniqueVisits,
      totalSignups,
      willingYesCount,
      willingNoCount,
      needMoreInfoCount,
      customerCount,
      invitedCount,
      marketingOptInCount,
      // Explicit denominators for every rate:
      visitToSignupRatePct: pct(totalSignups, uniqueVisits),
      signupToYesRatePct: pct(willingYesCount, totalSignups),
      signupToCustomerRatePct: pct(customerCount, totalSignups),
      yesToCustomerRatePct: pct(customerCount, willingYesCount),
    },
    bySource: Array.from(sourceMap.values()).sort((a, b) => b.signups - a.signups),
    signups: filteredSignups,
  };
}

function escapeCsvCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  // Neutralize CSV formula injection (=, +, -, @)
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function formatWaitlistCsv(
  rows: Array<{
    id: string;
    name: string;
    email: string;
    willingToPay: string;
    problemSummary: string | null;
    source: string;
    utmSource: string | null;
    utmMedium: string | null;
    utmCampaign: string | null;
    status: string;
    marketingConsent: boolean;
    unsubscribedAt: Date | null;
    createdAt: Date;
  }>
): string {
  const header = [
    "id",
    "name",
    "email",
    "willing_to_pay",
    "problem_summary",
    "source",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "status",
    "marketing_consent",
    "unsubscribed_at",
    "created_at",
  ].join(",");

  const lines = rows.map((r) =>
    [
      r.id,
      r.name,
      r.email,
      r.willingToPay,
      r.problemSummary ?? "",
      r.source,
      r.utmSource ?? "",
      r.utmMedium ?? "",
      r.utmCampaign ?? "",
      r.status,
      r.marketingConsent ? "true" : "false",
      r.unsubscribedAt ? r.unsubscribedAt.toISOString() : "",
      r.createdAt.toISOString(),
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return [header, ...lines].join("\r\n");
}
