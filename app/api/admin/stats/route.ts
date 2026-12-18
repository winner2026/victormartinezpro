export const runtime = "nodejs";

import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/infrastructure/db/client";
import { computeFunnelMetrics } from "@/lib/events/funnelTracker";

export async function GET(req: NextRequest) {
  try {
    const adminKey = req.headers.get("x-admin-key");
    const secret = process.env.ADMIN_SECRET_KEY;

    if (!secret || adminKey !== secret) {
      console.error("[ADMIN] Intento de acceso no autorizado");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [totalUsers, completedPurchases, publishedPosts, funnel] = await Promise.all([
      prisma.user.count().catch(() => 0),
      prisma.purchase.count({ where: { status: "COMPLETED" } }).catch(() => 0),
      prisma.blogPost.count({ where: { published: true } }).catch(() => 0),
      computeFunnelMetrics().catch(() => null),
    ]);

    const conversionRate =
      totalUsers > 0
        ? ((completedPurchases / totalUsers) * 100).toFixed(1) + "%"
        : "0%";

    return NextResponse.json({
      totalUsers,
      freeUsers: 0,
      starterUsers: 0,
      premiumUsers: completedPurchases,
      activeUsers: completedPurchases,
      publishedPosts,
      conversionRate,
      activationRate: conversionRate,
      technicalErrors: 0,
      exerciseStarts: 0,
      resultsShared: 0,
      avgUsageByPlan: [],
      activationCohort: funnel?.activationCohort ?? null,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
