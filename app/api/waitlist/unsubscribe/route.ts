export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { unsubscribeWaitlistByToken } from "@/lib/waitlist/waitlistService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const token = typeof body?.token === "string" ? body.token : "";
    const result = await unsubscribeWaitlistByToken(token);

    if (!result.ok) {
      return NextResponse.json(
        { error: "Token de baja inválido o expirado.", code: "INVALID_TOKEN" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      alreadyUnsubscribed: result.alreadyUnsubscribed,
    });
  } catch (error) {
    console.error("[WAITLIST_UNSUBSCRIBE_POST] Error:", error);
    return NextResponse.json(
      { error: "Error procesando la baja." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  const result = await unsubscribeWaitlistByToken(token);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Token de baja inválido o expirado.", code: "INVALID_TOKEN" },
      { status: 404 }
    );
  }
  return NextResponse.json({
    success: true,
    alreadyUnsubscribed: result.alreadyUnsubscribed,
  });
}
