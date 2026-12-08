export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  isAllowedAdminOrigin,
  verifyAdminKey,
} from "@/lib/auth/adminAuth";

function getCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" ||
      process.env.VERCEL_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function POST(req: NextRequest) {
  if (!isAllowedAdminOrigin(req)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const body = await req.json().catch(() => null);
  const candidate =
    typeof body?.adminKey === "string"
      ? body.adminKey
      : req.headers.get("x-admin-key");

  if (!verifyAdminKey(candidate)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const token = createAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = NextResponse.json(
    { authenticated: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(
    ADMIN_SESSION_COOKIE_NAME,
    token,
    getCookieOptions(ADMIN_SESSION_TTL_SECONDS)
  );
  return res;
}

export async function DELETE(req: NextRequest) {
  if (!isAllowedAdminOrigin(req)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = NextResponse.json(
    { authenticated: false },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(ADMIN_SESSION_COOKIE_NAME, "", getCookieOptions(0));
  return res;
}
