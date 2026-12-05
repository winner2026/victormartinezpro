export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/infrastructure/db/client";

/**
 * POST /api/paddle/portal-session
 * Creates a short-lived authenticated Paddle customer portal session for the
 * currently authenticated account. The Paddle API key is server-only.
 */
export async function POST() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId || userId === "guest-1") {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const apiKey = process.env.PADDLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Paddle billing is not configured" }, { status: 503 });
  }

  try {
    const customer = await prisma.paddleCustomer.findFirst({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: { id: true },
    });
    if (!customer) {
      return NextResponse.json({ error: "No Paddle customer is linked to this account" }, { status: 404 });
    }

    const isSandbox = process.env.PADDLE_ENVIRONMENT === "sandbox";
    const apiBase = isSandbox ? "https://sandbox-api.paddle.com" : "https://api.paddle.com";
    const response = await fetch(
      `${apiBase}/customers/${encodeURIComponent(customer.id)}/portal-sessions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      }
    );

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("[PADDLE_PORTAL] Paddle API error", {
        status: response.status,
        requestId: response.headers.get("request-id"),
      });
      return NextResponse.json({ error: "Unable to create customer portal session" }, { status: 502 });
    }

    const url = payload?.data?.urls?.general?.overview;
    if (typeof url !== "string" || !url.startsWith("https://")) {
      console.error("[PADDLE_PORTAL] Missing overview URL in Paddle response");
      return NextResponse.json({ error: "Invalid customer portal response" }, { status: 502 });
    }

    return NextResponse.json({ url });
  } catch (error) {
    console.error("[PADDLE_PORTAL] Session creation failed", error);
    return NextResponse.json({ error: "Unable to create customer portal session" }, { status: 500 });
  }
}
