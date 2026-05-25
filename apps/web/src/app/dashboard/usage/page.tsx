import { getServerSession } from "next-auth";

import { UsageClient } from "@/app/dashboard/usage/UsageClient";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function UsagePage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const sub = await prisma.subscription.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    select: { plan: true, tokenLimitPerPeriod: true, currentPeriodStart: true, currentPeriodEnd: true },
  });

  const periodStart = sub?.currentPeriodStart ?? new Date(0);
  const periodEnd = sub?.currentPeriodEnd ?? new Date(0);

  const [usageAgg, reqCount, recentUsage] = await Promise.all([
    prisma.usageLog.aggregate({
      where: { userId, createdAt: { gte: periodStart, lt: periodEnd } },
      _sum: { tokensUsed: true },
    }),
    prisma.chatLog.count({ where: { userId, createdAt: { gte: periodStart, lt: periodEnd } } }),
    prisma.usageLog.findMany({
      where: { userId },
      select: { tokensUsed: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 2000, // Fetch enough to aggregate last 7 days reliably
    }),
  ]);

  const used = usageAgg._sum.tokensUsed ?? 0;
  const limit = sub?.tokenLimitPerPeriod ?? 0;
  const remaining = Math.max(0, limit - used);

  // Process data for the last 7 days chart
  const byDay = new Map<string, { tokens: number; requests: number }>();
  
  // Initialize last 7 days with 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    byDay.set(key, { tokens: 0, requests: 0 });
  }

  for (const row of recentUsage) {
    const key = row.createdAt.toISOString().slice(0, 10);
    if (byDay.has(key)) {
      const cur = byDay.get(key)!;
      cur.tokens += row.tokensUsed;
      cur.requests += 1;
      byDay.set(key, cur);
    }
  }

  const chartData = Array.from(byDay.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([dateStr, data]) => {
      const date = new Date(dateStr);
      return {
        date: date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }), // "01 Jan"
        tokens: data.tokens,
        requests: data.requests,
      };
    });

  return (
    <UsageClient
      stats={{
        plan: sub?.plan ?? "FREE",
        used,
        limit,
        remaining,
        requestCount: reqCount,
      }}
      chartData={chartData}
    />
  );
}
