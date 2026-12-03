/**
 * Auditoría automatizada de aceptación técnica para Staging (Neon / PostgreSQL)
 * Uso: npx tsx scripts/audit-staging.ts
 *
 * No simula compras mediante inserciones directas de PURCHASE_COMPLETED.
 * Crea dos usuarios aislados de prueba y limpia exclusivamente sus propios datos al finalizar.
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { generateThirtyDayPlan } from "../src/application/training/GenerateThirtyDayPlan";
import { updateDailyProgress } from "../src/application/training/UpdateDailyProgress";

type CheckStatus = "PASS" | "FAIL" | "PENDING";

interface AuditLine {
  status: CheckStatus;
  label: string;
  detail?: string;
}

async function main() {
  const prisma = new PrismaClient();
  const runId = Date.now();
  const emailA = `audit_user_a_${runId}@audit.local`;
  const emailB = `audit_user_b_${runId}@audit.local`;
  let userAId: string | null = null;
  let userBId: string | null = null;

  const results: AuditLine[] = [];
  const record = (status: CheckStatus, label: string, detail?: string) => {
    results.push({ status, label, detail });
  };

  try {
    // 1. Conexión PostgreSQL
    try {
      await prisma.$queryRaw`SELECT 1`;
      record("PASS", "PostgreSQL connection");
    } catch (err: any) {
      record("FAIL", "PostgreSQL connection", err?.message || String(err));
      throw err;
    }

    // 2. Verificación de tablas y columnas necesarias
    const requiredTables = [
      "users",
      "coaching_records",
      "voice_sessions",
      "funnel_events",
      "purchases",
      "product_entitlements",
      "webhook_events",
    ];
    const existingTables = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
    `;
    const tableSet = new Set(existingTables.map((t) => t.tablename));
    const missingTables = requiredTables.filter((t) => !tableSet.has(t));
    if (missingTables.length > 0) {
      record("FAIL", "Schema verification", `Faltan tablas: ${missingTables.join(", ")}`);
    } else {
      record("PASS", "Schema verification");
    }

    // 3. Verificación de índices únicos y de consulta
    const indexes = await prisma.$queryRaw<Array<{ indexname: string }>>`
      SELECT indexname
      FROM pg_indexes
      WHERE schemaname = 'public'
        AND tablename IN ('funnel_events', 'purchases', 'product_entitlements')
    `;
    const indexSet = new Set(indexes.map((i) => i.indexname));
    const requiredIndexes = [
      "funnel_events_user_id_created_at_idx",
      "funnel_events_event_name_created_at_idx",
      "purchases_transaction_id_key",
      "product_entitlements_user_id_product_id_key",
    ];
    const missingIdx = requiredIndexes.filter((i) => !indexSet.has(i));
    if (missingIdx.length > 0) {
      record("FAIL", "Indexes verification", `Faltan índices: ${missingIdx.join(", ")}`);
    } else {
      record("PASS", "Indexes verification");
    }

    // 4. Verificación de migraciones aplicadas
    const migrations = await prisma.$queryRaw<Array<{ migration_name: string }>>`
      SELECT migration_name
      FROM _prisma_migrations
      WHERE finished_at IS NOT NULL
    `.catch(() => []);
    const migrationNames = migrations.map((m) => m.migration_name);
    const hasFunnelMig = migrationNames.some((n) => n.includes("add_funnel_events"));
    const hasPurchaseMig = migrationNames.some((n) => n.includes("add_purchase_entitlements"));
    if (hasFunnelMig && hasPurchaseMig) {
      record("PASS", "FunnelEvent & Purchase migrations");
    } else {
      record(
        "FAIL",
        "FunnelEvent & Purchase migrations",
        "Ejecuta npx prisma migrate deploy antes de continuar."
      );
    }

    // 5. Crear dos usuarios de prueba aislados
    const userA = await prisma.user.create({
      data: { email: emailA, name: "Audit User A", plan: "FREE" },
    });
    const userB = await prisma.user.create({
      data: { email: emailB, name: "Audit User B", plan: "FREE" },
    });
    userAId = userA.id;
    userBId = userB.id;
    record("PASS", "Canonical identity (isolated test users)");

    // 6 & 7. Generar, persistir y recuperar plan de 30 días + snapshot inicial
    const firstPlan = await generateThirtyDayPlan(userAId, prisma);
    const recoveredPlan = await generateThirtyDayPlan(userAId, prisma);
    const snapshot = await prisma.coachingRecord.findUnique({
      where: { id: `thirty_day_plan_${userAId}` },
    });

    if (
      firstPlan.plan.missions.length === 30 &&
      firstPlan.planId &&
      firstPlan.planId === recoveredPlan.planId &&
      snapshot
    ) {
      record("PASS", "Thirty-day plan persistence & initial snapshot");
    } else {
      record("FAIL", "Thirty-day plan persistence & initial snapshot");
    }

    // 8. Registrar y recuperar progreso
    const progress1 = await updateDailyProgress({ userId: userAId, day: 1 }, prisma);
    if (!progress1.alreadyCompleted && progress1.data.evaluation.completedCount === 1) {
      record("PASS", "Progress persistence");
    } else {
      record("FAIL", "Progress persistence");
    }

    // 9. Prevención de duplicados
    const progressDup = await updateDailyProgress({ userId: userAId, day: 1 }, prisma);
    if (progressDup.alreadyCompleted && progressDup.data.evaluation.completedCount === 1) {
      record("PASS", "Duplicate prevention");
    } else {
      record("FAIL", "Duplicate prevention");
    }

    // 10. Aislamiento entre usuarios
    const planB = await generateThirtyDayPlan(userBId, prisma);
    if (planB.evaluation.completedCount === 0 && planB.plan.currentDay === 1) {
      record("PASS", "User isolation");
    } else {
      record("FAIL", "User isolation");
    }

    // Comprobaciones dependientes de Hotmart real en Staging
    record("PENDING", "Hotmart webhook integration (requires provider test event)");
    record("PENDING", "Purchase entitlement verification (requires provider test event)");
  } finally {
    // 11. Limpiar exclusivamente datos creados por este script
    const testUserIds = [userAId, userBId].filter((id): id is string => Boolean(id));
    if (testUserIds.length > 0) {
      await prisma.funnelEvent
        .deleteMany({ where: { userId: { in: testUserIds } } })
        .catch(() => null);
      await prisma.coachingRecord
        .deleteMany({ where: { visitorId: { in: testUserIds } } })
        .catch(() => null);
      await prisma.user
        .deleteMany({ where: { id: { in: testUserIds } } })
        .catch(() => null);
    }
    await prisma.$disconnect();
  }

  console.log("\nSTAGING ACCEPTANCE AUDIT\n");
  for (const r of results) {
    console.log(`[${r.status}] ${r.label}${r.detail ? ` — ${r.detail}` : ""}`);
  }

  const hasFailures = results.some((r) => r.status === "FAIL");
  console.log(
    `\nRESULT: ${hasFailures ? "BLOCKED" : "READY FOR HOTMART STAGING TEST"}\n`
  );

  if (hasFailures) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("AUDIT ERROR:", err);
  process.exit(1);
});
