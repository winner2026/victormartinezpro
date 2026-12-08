export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/auth/adminAuth";
import {
  formatWaitlistCsv,
  getAdminWaitlistReport,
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

    const csv = formatWaitlistCsv(report.signups);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="voz-efectiva-waitlist-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[ADMIN_WAITLIST_EXPORT] Error:", error);
    return NextResponse.json(
      { error: "Error exportando CSV" },
      { status: 500 }
    );
  }
}
