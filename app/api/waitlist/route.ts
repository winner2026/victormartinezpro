export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import {
  checkWaitlistRateLimit,
  createWaitlistSignup,
  hashPrivacyIdentifier,
} from "@/lib/waitlist/waitlistService";

function getClientRateKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const ua = req.headers.get("user-agent") || "";
  return hashPrivacyIdentifier(`${forwarded}:${ua}`);
}

export async function POST(req: NextRequest) {
  try {
    const rateKey = getClientRateKey(req);
    if (!checkWaitlistRateLimit(rateKey)) {
      return NextResponse.json(
        { error: "Demasiados intentos en poco tiempo. Espera unos minutos." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Solicitud inválida." },
        { status: 400 }
      );
    }

    const result = await createWaitlistSignup({
      name: body.name,
      email: body.email,
      willingToPay: body.willingToPay,
      problemSummary: body.problemSummary,
      source: body.source,
      utmSource: body.utmSource,
      utmMedium: body.utmMedium,
      utmCampaign: body.utmCampaign,
      marketingConsent: body.marketingConsent,
    });

    if (!result.ok && "code" in result) {
      return NextResponse.json(
        { error: result.message, code: result.code },
        { status: result.code === "DUPLICATE_EMAIL" ? 409 : 400 }
      );
    }
    if (!result.ok) {
      return NextResponse.json({ error: "Error en la solicitud." }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        signup: {
          id: result.signup.id,
          name: result.signup.name,
          willingToPay: result.signup.willingToPay,
          source: result.signup.source,
          status: result.signup.status,
          marketingConsent: result.signup.marketingConsent,
          unsubscribePath: `/waitlist/unsubscribe?token=${encodeURIComponent(
            result.signup.unsubscribeToken
          )}`,
          createdAt: result.signup.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[WAITLIST_POST] Error:", error);
    return NextResponse.json(
      { error: "Error interno al registrar en la lista de espera." },
      { status: 500 }
    );
  }
}
