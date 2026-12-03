import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  resolveCanonicalUser,
  linkOnboardingGuestToAuthenticatedUser,
} from "../src/lib/auth/resolveCanonicalUser";
import {
  ONBOARDING_COOKIE_NAME,
  signOnboardingUserId,
  verifyOnboardingUserId,
} from "../src/lib/auth/visitorIdentity";

interface TestCase {
  name: string;
  run: () => Promise<void> | void;
}

const tests: TestCase[] = [
  // 1. Invitado completa onboarding y análisis vocal
  {
    name: "1. Invitado con cookie onboarding_uid válida vinculada a User.id resuelve como onboarding",
    run: async () => {
      const guestUserId = "11111111-1111-4111-8111-111111111111";
      const signed = signOnboardingUserId(guestUserId);

      const identity = await resolveCanonicalUser(undefined, {
        getSession: async () => null,
        getCookieValue: async (name) =>
          name === ONBOARDING_COOKIE_NAME ? signed : undefined,
        findUserById: async (id) =>
          id === guestUserId ? { id: guestUserId, email: "invitado@test.com" } : null,
        isProduction: true,
      });

      assert.equal(identity.status, "onboarding");
      assert.equal(identity.userId, guestUserId);
      assert.equal(identity.email, "invitado@test.com");
      assert.equal(identity.source, "onboarding_cookie");
    },
  },

  // 2. Invitado recupera su última sesión
  {
    name: "2. /api/sessions/latest usa resolveCanonicalUser y no visitor_id ni fingerprint",
    run: () => {
      const src = fs.readFileSync(
        path.join(process.cwd(), "app/api/sessions/latest/route.ts"),
        "utf8"
      );
      assert.ok(src.includes("resolveCanonicalUser"));
      assert.ok(!src.includes("getOrCreateVisitorIdServer"));
      assert.ok(!src.includes("generateFingerprint"));
      assert.ok(src.includes("401"));
    },
  },

  // 3. Usuario autenticado recupera sus sesiones
  {
    name: "3. Usuario autenticado con session.user.id válido resuelve a su User.id canónico",
    run: async () => {
      const authUserId = "22222222-2222-4222-8222-222222222222";

      const identity = await resolveCanonicalUser(undefined, {
        getSession: async () => ({
          user: { id: authUserId, email: "lider@test.com" },
        }),
        getCookieValue: async () => undefined,
        findUserById: async (id) =>
          id === authUserId ? { id: authUserId, email: "lider@test.com" } : null,
        isProduction: true,
      });

      assert.equal(identity.status, "authenticated");
      assert.equal(identity.userId, authUserId);
      assert.equal(identity.source, "nextauth_session");
    },
  },

  // 4. Invitado inicia sesión y conserva su historial (transacción)
  {
    name: "4. Invitado inicia sesión con mismo email y conserva historial en transacción",
    run: async () => {
      const guestId = "guest-uuid-1";
      const authId = "auth-uuid-2";
      const sessionsStore = [
        { id: "s1", userId: guestId },
        { id: "s2", userId: guestId },
      ];
      const onboardingProfiles: Record<string, { userId: string }> = {
        [guestId]: { userId: guestId },
      };
      const usages: Record<string, { userId: string }> = {
        [guestId]: { userId: guestId },
      };

      const mockPrisma = {
        $transaction: async (cb: any) => {
          const tx = {
            user: {
              findUnique: async ({ where }: any) => {
                if (where.id === guestId)
                  return { id: guestId, email: "mismo@empresa.com" };
                if (where.id === authId)
                  return { id: authId, email: "mismo@empresa.com" };
                return null;
              },
            },
            voiceSession: {
              updateMany: async ({ where, data }: any) => {
                let count = 0;
                for (const s of sessionsStore) {
                  if (s.userId === where.userId) {
                    s.userId = data.userId;
                    count += 1;
                  }
                }
                return { count };
              },
            },
            onboardingProfile: {
              findUnique: async ({ where }: any) => onboardingProfiles[where.userId] || null,
              update: async ({ where, data }: any) => {
                const rec = onboardingProfiles[where.userId];
                delete onboardingProfiles[where.userId];
                onboardingProfiles[data.userId] = { userId: data.userId };
                return rec;
              },
            },
            usage: {
              findUnique: async ({ where }: any) => usages[where.userId] || null,
              update: async ({ where, data }: any) => {
                const rec = usages[where.userId];
                delete usages[where.userId];
                usages[data.userId] = { userId: data.userId };
                return rec;
              },
            },
          };
          return cb(tx);
        },
      } as any;

      const result = await linkOnboardingGuestToAuthenticatedUser(
        {
          onboardingUserId: guestId,
          authenticatedUserId: authId,
          authenticatedEmail: "mismo@empresa.com",
        },
        mockPrisma
      );

      assert.equal(result.linked, true);
      assert.equal(result.movedVoiceSessions, 2);
      assert.equal(sessionsStore[0].userId, authId);
      assert.equal(sessionsStore[1].userId, authId);
      assert.ok(onboardingProfiles[authId]);
      assert.ok(usages[authId]);
    },
  },

  // 5. Usuario A no puede consultar ni vincular sesiones del usuario B
  {
    name: "5. Usuario A no puede vincular ni consultar sesiones del usuario B",
    run: async () => {
      const userAId = "user-a-uuid";
      const userBId = "user-b-uuid";
      let updated = false;

      const mockPrisma = {
        $transaction: async (cb: any) => {
          const tx = {
            user: {
              findUnique: async ({ where }: any) => {
                if (where.id === userBId)
                  return { id: userBId, email: "victima@empresa.com" };
                if (where.id === userAId)
                  return { id: userAId, email: "atacante@empresa.com" };
                return null;
              },
            },
            voiceSession: {
              updateMany: async () => {
                updated = true;
                return { count: 1 };
              },
            },
          };
          return cb(tx);
        },
      } as any;

      const result = await linkOnboardingGuestToAuthenticatedUser(
        {
          onboardingUserId: userBId,
          authenticatedUserId: userAId,
          authenticatedEmail: "atacante@empresa.com",
        },
        mockPrisma
      );

      assert.equal(result.linked, false);
      assert.equal(result.reason, "OWNERSHIP_MISMATCH");
      assert.equal(updated, false);

      // Verificar que los endpoints rechazan userId ajeno con 403
      for (const routeFile of [
        "app/api/my-sessions/route.ts",
        "app/api/coaching/dashboard/route.ts",
        "app/api/session-comparison/route.ts",
      ]) {
        const src = fs.readFileSync(path.join(process.cwd(), routeFile), "utf8");
        assert.ok(src.includes("403"), `${routeFile} debe devolver 403 ante userId ajeno`);
        assert.ok(src.includes("resolveCanonicalUser"), `${routeFile} debe usar resolveCanonicalUser`);
      }
    },
  },

  // 6. /results recupera resultados desde PostgreSQL
  {
    name: "6. /results prioriza /api/sessions/latest (PostgreSQL) y muestra estado vacío sin redirigir",
    run: () => {
      const src = fs.readFileSync(
        path.join(process.cwd(), "app/results/page.tsx"),
        "utf8"
      );
      assert.ok(src.includes('fetch("/api/sessions/latest"'));
      assert.ok(src.includes("Sin resultados registrados"));
      const effectBlock = src.slice(src.indexOf("useEffect("), src.indexOf("if (isLoading)"));
      assert.ok(!effectBlock.includes("router.push("));
    },
  },

  // 7. /history y /api/sessions/latest devuelven sesiones coherentes
  {
    name: "7. /history usa resolveCanonicalUser en lugar de visitor_id",
    run: () => {
      const src = fs.readFileSync(
        path.join(process.cwd(), "app/history/page.tsx"),
        "utf8"
      );
      assert.ok(src.includes("resolveCanonicalUser"));
      assert.ok(!src.includes("getOrCreateVisitorIdServer"));
    },
  },

  // 8. Comparación entre sesiones del mismo usuario
  {
    name: "8. /api/session-comparison usa identity.userId canónico para comparar sesiones",
    run: () => {
      const src = fs.readFileSync(
        path.join(process.cwd(), "app/api/session-comparison/route.ts"),
        "utf8"
      );
      assert.ok(src.includes("resolveCanonicalUser"));
      assert.ok(src.includes("getPreviousSession(identity.userId)"));
    },
  },

  // 9. Cookies ausentes, inválidas o manipuladas
  {
    name: "9. Cookies ausentes, inválidas o manipuladas son rechazadas",
    run: async () => {
      const validSigned = signOnboardingUserId("user-123");
      const tampered = validSigned.slice(0, -1) + (validSigned.endsWith("a") ? "b" : "a");

      assert.equal(verifyOnboardingUserId(undefined), null);
      assert.equal(verifyOnboardingUserId(""), null);
      assert.equal(verifyOnboardingUserId("solo-id-sin-firma"), null);
      assert.equal(verifyOnboardingUserId(tampered), null);

      const resMissing = await resolveCanonicalUser(undefined, {
        getSession: async () => null,
        getCookieValue: async () => undefined,
        findUserById: async () => ({ id: "other", email: "other@test.com" }),
        isProduction: true,
      });
      assert.equal(resMissing.status, "unauthenticated");
      assert.equal(resMissing.userId, null);

      const resTampered = await resolveCanonicalUser(undefined, {
        getSession: async () => null,
        getCookieValue: async () => tampered,
        findUserById: async () => ({ id: "user-123", email: "user@test.com" }),
        isProduction: true,
      });
      assert.equal(resTampered.status, "unauthenticated");
      assert.equal(resTampered.userId, null);

      // Rechazar 'guest-1' y 'guest-user' en sesión
      const resGuestLiteral = await resolveCanonicalUser(undefined, {
        getSession: async () => ({ user: { id: "guest-1", email: "guest@example.com" } }),
        getCookieValue: async () => undefined,
        findUserById: async () => ({ id: "guest-1", email: "guest@example.com" }),
        isProduction: true,
      });
      assert.equal(resGuestLiteral.status, "unauthenticated");
      assert.equal(resGuestLiteral.userId, null);
    },
  },

  // 10. Identidades inexistentes y errores de base de datos
  {
    name: "10. Identidades inexistentes y errores de DB devuelven estado seguro sin filtrar datos",
    run: async () => {
      const signedMissing = signOnboardingUserId("non-existent-user-id");

      const notFound = await resolveCanonicalUser(undefined, {
        getSession: async () => null,
        getCookieValue: async () => signedMissing,
        findUserById: async () => null,
        isProduction: true,
      });
      assert.equal(notFound.status, "unauthenticated");
      assert.equal(notFound.userId, null);

      const dbErr = await resolveCanonicalUser(undefined, {
        getSession: async () => ({ user: { id: "valid-id", email: "u@test.com" } }),
        getCookieValue: async () => undefined,
        findUserById: async () => {
          throw new Error("DB connection failed");
        },
        isProduction: true,
      });
      assert.equal(dbErr.status, "db_error");
      assert.equal(dbErr.userId, null);
    },
  },
];

let passed = 0;
let failed = 0;

for (const tc of tests) {
  try {
    await tc.run();
    console.log(`PASS: ${tc.name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${tc.name}`);
    console.error(err);
    failed += 1;
  }
}

console.log(`\nResumen: ${passed}/${tests.length} pruebas aprobadas, ${failed} fallidas.`);
if (failed > 0) {
  process.exit(1);
}
