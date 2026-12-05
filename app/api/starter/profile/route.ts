import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import {
  getStarterProfile,
  saveStarterProfile,
} from "@/application/starter/starterProfileService";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);
    if (identity.status === "db_error") {
      return NextResponse.json({ error: "Error de base de datos." }, { status: 503 });
    }
    if (!identity.userId) {
      return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
    }

    const res = await getStarterProfile(identity.userId);
    if (!res.allowed) {
      return NextResponse.json(
        {
          error: "El cuestionario estratégico de 12 preguntas es exclusivo del plan STARTER.",
          code: "STARTER_REQUIRED",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: res.data });
  } catch (error) {
    console.error("[STARTER_PROFILE_GET] Error:", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);
    if (identity.status === "db_error") {
      return NextResponse.json({ error: "Error de base de datos." }, { status: 503 });
    }
    if (!identity.userId) {
      return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const answers = body?.answers;
    if (!answers || typeof answers !== "object") {
      return NextResponse.json({ error: "answers es requerido." }, { status: 400 });
    }

    const res = await saveStarterProfile(identity.userId, answers);
    if (!res.allowed) {
      return NextResponse.json(
        {
          error: "El cuestionario estratégico de 12 preguntas es exclusivo del plan STARTER.",
          code: "STARTER_REQUIRED",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: res.data });
  } catch (error) {
    console.error("[STARTER_PROFILE_PUT] Error:", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
