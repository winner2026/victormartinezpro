export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { VISITOR_COOKIE_NAME, verifyAndExtractVisitorId } from "@/lib/auth/visitorIdentity";
import { recordFunnelEvent } from "@/lib/events/funnelTracker";

// Eventos protegidos que SOLO pueden emitirse desde endpoints de servidor o webhooks autenticados
const SERVER_ONLY_EVENTS = new Set([
  "PURCHASE_COMPLETED",
  "PURCHASE_PARTIAL_REFUND",
  "PURCHASE_REVERSED",
  "ONBOARDING_COMPLETED",
  "VOICE_ANALYSIS_COMPLETED",
  "THIRTY_DAY_PLAN_CREATED",
  "TRAINING_DAY_COMPLETED",
  "THIRTY_DAY_PLAN_MIDPOINT",
  "THIRTY_DAY_PLAN_COMPLETED",
  "VOICE_REASSESSMENT_COMPLETED",
]);

/**
 * POST /api/events
 *
 * Registra eventos del embudo desde el cliente.
 * Bloquea con 403 cualquier evento crítico de servidor/compra para impedir falsificación desde el cliente.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const eventName = body?.eventName || body?.event;
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId : null;
    const metadata = body?.metadata && typeof body.metadata === "object" ? body.metadata : {};

    if (!eventName || typeof eventName !== "string") {
      return NextResponse.json(
        { error: "eventName es requerido" },
        { status: 400 }
      );
    }

    if (SERVER_ONLY_EVENTS.has(eventName.toUpperCase())) {
      return NextResponse.json(
        { error: "Evento reservado exclusivamente para servidor o webhook autenticado." },
        { status: 403 }
      );
    }

    const identity = await resolveCanonicalUser(req);
    const anonymousId = verifyAndExtractVisitorId(
      req.cookies.get(VISITOR_COOKIE_NAME)?.value
    );

    const result = await recordFunnelEvent({
      userId: identity.userId,
      anonymousId,
      sessionId,
      eventName,
      metadata,
    });

    return NextResponse.json(
      {
        success: true,
        recorded: result.recorded,
        id: result.id || null,
        userId: identity.userId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[EVENTS API] Error:", error);
    return NextResponse.json(
      { error: "Failed to log event" },
      { status: 500 }
    );
  }
}
