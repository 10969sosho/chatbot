import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { activateUserSubscription } from "@/lib/billing";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const now = new Date();
  
  // 1. Rollover Expired FREE Plans
  // We only rollover FREE plans automatically. Paid plans depend on Stripe webhooks.
  // If a Paid plan expires without webhook, it effectively stops working (token check fails), 
  // which is safer than giving free access.
  const expiredFree = await prisma.subscription.findMany({
    where: {
      plan: "FREE",
      active: true,
      currentPeriodEnd: { lt: now },
    },
  });

  let renewed = 0;
  for (const sub of expiredFree) {
    try {
      // Renew FREE plan for another cycle
      await activateUserSubscription({
        userId: sub.userId,
        plan: "FREE",
        provider: "mock", // System rollover
        providerEventId: `rollover_${sub.userId}_${Date.now()}`,
        amount: 0,
        currency: "usd",
      });
      renewed++;
    } catch (err) {
      console.error(`Failed to renew free plan for user ${sub.userId}:`, err);
    }
  }

  return NextResponse.json({ 
    ok: true, 
    renewed, 
    message: `Renewed ${renewed} free subscriptions.` 
  });
}
