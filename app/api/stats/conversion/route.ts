export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/client";
import { computeFunnelMetrics } from "@/lib/events/funnelTracker";

export async function GET() {
  try {
    const [totalUsers, completedPurchases, funnel] = await Promise.all([
      prisma.user.count().catch(() => 0),
      prisma.purchase.count({ where: { status: "COMPLETED" } }).catch(() => 0),
      computeFunnelMetrics().catch(() => null),
    ]);

    const conversionRate = totalUsers > 0 ? (completedPurchases / totalUsers) * 100 : 0;

    return NextResponse.json({
      totalUsers,
      activeUsers: completedPurchases,
      premiumUsers: completedPurchases,
      conversionRate: `${conversionRate.toFixed(2)}%`,
      activationRate: `${conversionRate.toFixed(2)}%`,
      funnel,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[STATS API] Error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
