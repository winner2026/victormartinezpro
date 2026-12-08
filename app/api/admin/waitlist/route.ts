export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/auth/adminAuth";
import { getWaitlistPrisma } from "@/lib/waitlist/waitlistDb";
import {
  getAdminWaitlistReport,
  VALID_WAITLIST_STATUSES,
  type WaitlistStatusOption,
} from "@/lib/waitlist/waitlistService";

export async function GET(req: NextRequest) {
  if (!isAuthorizedAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const source = req.nextUrl.searchParams.get("source");
    const status = req.nextUrl.searchParams.get("status");
    const willingToPay = req.nextUrl.searchParams.get("willingToPay");

    const report = await getAdminWaitlistReport({
      source,
      status,
      willingToPay,
    });

    return NextResponse.json({
      success: true,
      ...report,
    });
  } catch (error) {
    console.error("[ADMIN_WAITLIST_GET] Error:", error);
    return NextResponse.json(
      { error: "Error consultando lista de espera" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorizedAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const status =
      typeof body?.status === "string"
        ? (body.status.trim().toUpperCase() as WaitlistStatusOption)
        : ("" as WaitlistStatusOption);

    if (!id || !VALID_WAITLIST_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "id y status válido (NEW, INVITED, CUSTOMER) requeridos" },
        { status: 400 }
      );
    }

    const waitlistDb = getWaitlistPrisma();
    const updated = await waitlistDb.waitlistSignup.update({
      where: { id },
      data: { status },
      select: { id: true, status: true },
    });

    return NextResponse.json({ success: true, signup: updated });
  } catch (error) {
    console.error("[ADMIN_WAITLIST_PATCH] Error:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el estado" },
      { status: 500 }
    );
  }
}
