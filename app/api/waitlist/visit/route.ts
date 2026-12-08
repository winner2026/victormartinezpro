export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { recordWaitlistVisit } from "@/lib/waitlist/waitlistService";

const WAITLIST_VISITOR_COOKIE = "vf_wl_vid";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    let visitorId = req.cookies.get(WAITLIST_VISITOR_COOKIE)?.value?.trim();
    const shouldSetCookie = !visitorId || visitorId.length < 16;
    if (shouldSetCookie) {
      visitorId = crypto.randomBytes(16).toString("hex");
    }

    const result = await recordWaitlistVisit({
      visitorIdentifier: visitorId!,
      source: typeof body?.source === "string" ? body.source : null,
      utmSource: typeof body?.utmSource === "string" ? body.utmSource : null,
    });

    const res = NextResponse.json({
      success: true,
      counted: result.counted,
      dayBucket: result.dayBucket,
    });

    if (shouldSetCookie) {
      res.cookies.set(WAITLIST_VISITOR_COOKIE, visitorId!, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/waitlist",
        maxAge: 90 * 24 * 60 * 60,
      });
    }

    return res;
  } catch (error) {
    console.error("[WAITLIST_VISIT_POST] Error:", error);
    return NextResponse.json(
      { error: "Error registrando visita" },
      { status: 500 }
    );
  }
}
