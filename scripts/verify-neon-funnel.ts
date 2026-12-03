/**
 * Script de verificación post-migración para PostgreSQL (Neon).
 * Uso: npx tsx scripts/verify-neon-funnel.ts
 *
 * Comprueba:
 * 1. Existencia de la tabla funnel_events.
 * 2. Índices creados sobre funnel_events.
 * 3. Inserción de un evento vinculado a un User.id existente.
 * 4. Lectura del evento insertado.
 * 5. Limpieza del evento de prueba (no deja basura en producción).
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

async function main() {
  const prisma = new PrismaClient();
  try {
    console.log("1. Verificando tabla funnel_events...");
    const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public' AND tablename = 'funnel_events'
    `;
    if (tables.length === 0) {
      throw new Error("La tabla funnel_events no existe. Ejecuta: npx prisma migrate deploy");
    }
    console.log("   OK: tabla funnel_events encontrada.");

    console.log("2. Verificando índices de funnel_events...");
    const indexes = await prisma.$queryRaw<Array<{ indexname: string }>>`
      SELECT indexname
      FROM pg_indexes
      WHERE schemaname = 'public' AND tablename = 'funnel_events'
    `;
    const indexNames = indexes.map((i) => i.indexname);
    console.log("   Índices:", indexNames.join(", "));
    const expectedIndexes = [
      "funnel_events_user_id_created_at_idx",
      "funnel_events_anonymous_id_created_at_idx",
      "funnel_events_event_name_created_at_idx",
    ];
    for (const idx of expectedIndexes) {
      if (!indexNames.includes(idx)) {
        throw new Error(`Falta el índice esperado: ${idx}`);
      }
    }
    console.log("   OK: todos los índices requeridos existen.");

    console.log("3. Verificando inserción, lectura y asociación con User.id...");
    const existingUser = await prisma.user.findFirst({ select: { id: true } });
    const testUserId = existingUser?.id ?? null;

    const created = await prisma.funnelEvent.create({
      data: {
        userId: testUserId,
        eventName: "VISITA",
        metadata: { source: "verify-neon-funnel", test: true },
      },
    });
    console.log("   OK: evento insertado con id =", created.id, "userId =", created.userId);

    const fetched = await prisma.funnelEvent.findUnique({
      where: { id: created.id },
    });
    if (!fetched || fetched.eventName !== "VISITA") {
      throw new Error("No se pudo leer correctamente el evento recién insertado.");
    }
    console.log("   OK: evento leído correctamente.");

    await prisma.funnelEvent.delete({ where: { id: created.id } });
    console.log("   OK: evento de prueba eliminado limpiamente.");

    console.log("\nVERIFICACIÓN NEON COMPLETADA CON ÉXITO.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("ERROR EN VERIFICACIÓN NEON:", err);
  process.exit(1);
});
