import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET || "complex_secret_fallback_123",
  providers: [
    CredentialsProvider({
      name: "Guest Access",
      credentials: {},
      async authorize(credentials, req) {
        return { id: "guest-1", name: "Guest User", email: "guest@example.com", image: "" };
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  session: {
    strategy: "jwt" as const,
    maxAge: 30 * 24 * 60 * 60, // 30 días: persiste tras cerrar y abrir el navegador
  },
  pages: {
    signIn: "/auth/login",
  },
  callbacks: {
    async jwt({ token, user, account }: any) {
      if (account?.provider === "google" && user?.email) {
        try {
          const { prisma } = await import("@/infrastructure/db/client");
          const normalizedEmail = String(user.email).trim().toLowerCase();
          let dbUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
          if (!dbUser) {
            dbUser = await prisma.user.create({
              data: {
                email: normalizedEmail,
                name: user.name || "",
                image: user.image || "",
              }
            });
          }

          // Vincular compras pendientes del mismo correo verificado sin bloquear el login
          try {
            const { linkPendingPurchasesToUser } = await import("@/lib/commerce/entitlements");
            await linkPendingPurchasesToUser(dbUser.id, normalizedEmail);
          } catch (purchaseLinkErr) {
            console.warn("[AUTH] Purchase link skipped:", purchaseLinkErr);
          }

          // Vincular de forma segura si existe cookie firmada de onboarding del mismo correo
          try {
            const { cookies } = await import("next/headers");
            const { ONBOARDING_COOKIE_NAME, verifyOnboardingUserId } = await import("@/lib/auth/visitorIdentity");
            const { linkOnboardingGuestToAuthenticatedUser } = await import("@/lib/auth/resolveCanonicalUser");
            const cookieStore = await cookies();
            const onboardingId = verifyOnboardingUserId(cookieStore.get(ONBOARDING_COOKIE_NAME)?.value);
            if (onboardingId && onboardingId !== dbUser.id) {
              await linkOnboardingGuestToAuthenticatedUser({
                onboardingUserId: onboardingId,
                authenticatedUserId: dbUser.id,
                authenticatedEmail: user.email,
              });
            }
          } catch (linkErr) {
            console.warn("[AUTH] Onboarding link skipped:", linkErr);
          }

          token.sub = dbUser.id; // Override Google ID with Prisma ID!
        } catch (e) {
          console.error("JWT Error syncing user:", e);
        }
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        (session.user as any).id = token.sub; // This is now the Prisma UUID
      }
      return session;
    },
    async signIn({ user, account, profile }: any) {
      // The DB creation is now handled in the JWT callback to ensure we get the ID.
      // But we can keep signIn returning true.
      return true;
    }
  }
};
