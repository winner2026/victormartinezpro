import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { prisma } from "@/infrastructure/db/client";
import { ONBOARDING_COOKIE_NAME, verifyOnboardingUserId } from "@/lib/auth/visitorIdentity";

export type CanonicalIdentityStatus =
  | "authenticated"
  | "onboarding"
  | "unauthenticated"
  | "db_error";

export interface CanonicalUserIdentity {
  status: CanonicalIdentityStatus;
  userId: string | null;
  email: string | null;
  source: "nextauth_session" | "onboarding_cookie" | null;
}

export interface IdentityResolverDeps {
  getSession?: () => Promise<{ user?: { id?: string; email?: string | null } } | null>;
  getCookieValue?: (name: string) => Promise<string | undefined> | string | undefined;
  findUserById?: (id: string) => Promise<{ id: string; email: string } | null>;
  isProduction?: boolean;
}

/**
 * Resuelve la identidad canónica (User.id) para el usuario actual.
 * - Usuario autenticado: session.user.id verificado en User.
 * - Usuario invitado registrado: cookie HttpOnly firmada `onboarding_uid` verificada en User.
 * - Nunca usa IP, User-Agent, fingerprint, visitor_id ni 'guest-user'.
 */
export async function resolveCanonicalUser(
  req?: NextRequest,
  deps?: IdentityResolverDeps
): Promise<CanonicalUserIdentity> {
  const isProd = deps?.isProduction ?? process.env.NODE_ENV === "production";

  const getSessionFn =
    deps?.getSession ??
    (async () => {
      const { getServerSession } = await import("next-auth");
      const { authOptions } = await import("@/lib/authOptions");
      return getServerSession(authOptions) as Promise<any>;
    });

  const getCookieFn =
    deps?.getCookieValue ??
    (async (name: string) => {
      if (req) {
        return req.cookies.get(name)?.value;
      }
      const cookieStore = await cookies();
      return cookieStore.get(name)?.value;
    });

  const findUserFn =
    deps?.findUserById ??
    (async (id: string) => {
      const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true, email: true },
      });
      return user;
    });

  // 1. Intentar resolver por sesión autenticada (NextAuth)
  let session: { user?: { id?: string; email?: string | null } } | null = null;
  try {
    session = await getSessionFn();
  } catch {
    session = null;
  }

  const sessionUserId = session?.user?.id;
  if (sessionUserId && sessionUserId !== "guest-1" && sessionUserId !== "guest-user") {
    try {
      const dbUser = await findUserFn(sessionUserId);
      if (dbUser) {
        return {
          status: "authenticated",
          userId: dbUser.id,
          email: dbUser.email,
          source: "nextauth_session",
        };
      }
      // La sesión apunta a un usuario inexistente en DB
      return {
        status: "unauthenticated",
        userId: null,
        email: null,
        source: null,
      };
    } catch (err) {
      console.error("[IDENTITY] Error verificando session.user.id en DB:", err);
      return {
        status: "db_error",
        userId: null,
        email: null,
        source: null,
      };
    }
  }

  // 2. Intentar resolver por cookie firmada `onboarding_uid`
  const signedOnboardingCookie = await getCookieFn(ONBOARDING_COOKIE_NAME);
  const verifiedOnboardingId = verifyOnboardingUserId(signedOnboardingCookie);

  if (!verifiedOnboardingId) {
    return {
      status: "unauthenticated",
      userId: null,
      email: null,
      source: null,
    };
  }

  try {
    const dbUser = await findUserFn(verifiedOnboardingId);
    if (dbUser) {
      return {
        status: "onboarding",
        userId: dbUser.id,
        email: dbUser.email,
        source: "onboarding_cookie",
      };
    }

    // En desarrollo local sin DB PostgreSQL activa, permitir IDs locales emitidos por /api/onboarding
    if (!isProd && verifiedOnboardingId.startsWith("local-")) {
      return {
        status: "onboarding",
        userId: verifiedOnboardingId,
        email: null,
        source: "onboarding_cookie",
      };
    }

    return {
      status: "unauthenticated",
      userId: null,
      email: null,
      source: null,
    };
  } catch (err) {
    if (!isProd && verifiedOnboardingId.startsWith("local-")) {
      return {
        status: "onboarding",
        userId: verifiedOnboardingId,
        email: null,
        source: "onboarding_cookie",
      };
    }
    console.error("[IDENTITY] Error verificando onboarding_uid en DB:", err);
    return {
      status: "db_error",
      userId: null,
      email: null,
      source: null,
    };
  }
}

export interface LinkOnboardingResult {
  linked: boolean;
  reason?:
    | "SAME_USER"
    | "MISSING_USER"
    | "OWNERSHIP_MISMATCH";
  movedVoiceSessions: number;
}

/**
 * Vincula de forma transaccional y segura los registros de un invitado (onboarding_uid)
 * con una cuenta autenticada, validando propiedad estricta por email coincidente.
 * Nunca fusiona por fingerprint, IP o User-Agent.
 */
export async function linkOnboardingGuestToAuthenticatedUser(
  params: {
    onboardingUserId: string;
    authenticatedUserId: string;
    authenticatedEmail: string;
  },
  customPrisma: typeof prisma = prisma
): Promise<LinkOnboardingResult> {
  const { onboardingUserId, authenticatedUserId, authenticatedEmail } = params;

  if (!onboardingUserId || !authenticatedUserId || !authenticatedEmail) {
    return { linked: false, reason: "MISSING_USER", movedVoiceSessions: 0 };
  }

  if (onboardingUserId === authenticatedUserId) {
    return { linked: false, reason: "SAME_USER", movedVoiceSessions: 0 };
  }

  const normalizedAuthEmail = authenticatedEmail.trim().toLowerCase();

  return await customPrisma.$transaction(async (tx) => {
    const [guestUser, authUser] = await Promise.all([
      tx.user.findUnique({ where: { id: onboardingUserId } }),
      tx.user.findUnique({ where: { id: authenticatedUserId } }),
    ]);

    if (!guestUser || !authUser) {
      return { linked: false, reason: "MISSING_USER", movedVoiceSessions: 0 };
    }

    const guestEmail = (guestUser.email || "").trim().toLowerCase();
    const authEmail = (authUser.email || "").trim().toLowerCase();

    // Validación estricta de propiedad: ambos registros deben pertenecer al mismo correo verificado
    if (guestEmail !== normalizedAuthEmail || authEmail !== normalizedAuthEmail) {
      return { linked: false, reason: "OWNERSHIP_MISMATCH", movedVoiceSessions: 0 };
    }

    const moved = await tx.voiceSession.updateMany({
      where: { userId: onboardingUserId },
      data: { userId: authenticatedUserId },
    });

    // Unificar también los eventos del embudo para evitar doble conteo entre invitado y autenticado
    await tx.funnelEvent.updateMany({
      where: { userId: onboardingUserId },
      data: { userId: authenticatedUserId },
    });

    const [guestOnboarding, authOnboarding] = await Promise.all([
      tx.onboardingProfile.findUnique({ where: { userId: onboardingUserId } }),
      tx.onboardingProfile.findUnique({ where: { userId: authenticatedUserId } }),
    ]);

    if (guestOnboarding && !authOnboarding) {
      await tx.onboardingProfile.update({
        where: { userId: onboardingUserId },
        data: { userId: authenticatedUserId },
      });
    }

    const [guestUsage, authUsage] = await Promise.all([
      tx.usage.findUnique({ where: { userId: onboardingUserId } }),
      tx.usage.findUnique({ where: { userId: authenticatedUserId } }),
    ]);

    if (guestUsage && !authUsage) {
      await tx.usage.update({
        where: { userId: onboardingUserId },
        data: { userId: authenticatedUserId },
      });
    }

    return {
      linked: true,
      movedVoiceSessions: moved.count,
    };
  });
}
