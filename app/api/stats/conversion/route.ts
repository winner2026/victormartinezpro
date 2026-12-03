export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/client";
import { computeFunnelMetrics } from "@/lib/events/funnelTracker";

export async function GET() {
  try {
    const [totalUsers, activeUsers, premiumUsers, funnel] = await Promise.all([
      prisma.user.count().catch(() => 0),
      prisma.usage.count({ where: { totalAnalyses: { gt: 0 } } }).catch(() => 0),
      prisma.usage.count({ where: { planType: { not: "FREE" } } }).catch(() => 0),
      computeFunnelMetrics().catch(() => null),
    ]);

    const conversionRate = totalUsers > 0 ? (premiumUsers / totalUsers) * 100 : 0;
    const activationRate = totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0;

    return NextResponse.json({
      totalUsers,
      activeUsers,
      premiumUsers,
      conversionRate: `${conversionRate.toFixed(2)}%`,
      activationRate: `${activationRate.toFixed(2)}%`,
      funnel,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[STATS API] Error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
