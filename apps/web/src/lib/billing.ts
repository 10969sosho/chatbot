import type { Plan } from "@prisma/client";

import { prisma } from "@/lib/db";
import { getBillingPeriod, PLAN_CONFIG } from "@/lib/plans";

export async function activateUserSubscription(params: {
  userId: string;
  plan: Plan;
  provider: "stripe" | "mock";
  providerEventId: string;
  amount: number;
  currency: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  stripePriceId?: string | null;
}) {
  const planConfig = PLAN_CONFIG[params.plan];
  const now = new Date();
  const period =
    params.currentPeriodStart && params.currentPeriodEnd
      ? { start: params.currentPeriodStart, end: params.currentPeriodEnd }
      : getBillingPeriod(now);

  await prisma.$transaction([
    prisma.subscription.updateMany({
      where: { userId: params.userId, active: true },
      data: { active: false },
    }),
    prisma.subscription.create({
      data: {
        userId: params.userId,
        plan: params.plan,
        active: true,
        currentPeriodStart: period.start,
        currentPeriodEnd: period.end,
        tokenLimitPerPeriod: planConfig.tokenLimitPerPeriod,
        stripeCustomerId: params.stripeCustomerId ?? null,
        stripeSubscriptionId: params.stripeSubscriptionId ?? null,
        stripePriceId: params.stripePriceId ?? null,
      },
    }),
    prisma.user.update({
      where: { id: params.userId },
      data: { status: "ACTIVE" },
    }),
    prisma.payment.upsert({
      where: { providerEventId: params.providerEventId },
      create: {
        userId: params.userId,
        provider: params.provider,
        providerEventId: params.providerEventId,
        status: "PAID",
        plan: params.plan,
        amount: params.amount,
        currency: params.currency,
      },
      update: {
        status: "PAID",
        plan: params.plan,
        amount: params.amount,
        currency: params.currency,
      },
    }),
  ]);
}

export async function deactivateUser(params: { userId: string; providerEventId: string; provider: "stripe" | "mock" }) {
  await prisma.$transaction([
    prisma.subscription.updateMany({
      where: { userId: params.userId, active: true },
      data: { active: false },
    }),
    prisma.user.update({ where: { id: params.userId }, data: { status: "INACTIVE" } }),
    prisma.payment.upsert({
      where: { providerEventId: params.providerEventId },
      create: {
        userId: params.userId,
        provider: params.provider,
        providerEventId: params.providerEventId,
        status: "FAILED",
        plan: "FREE",
        amount: 0,
        currency: "usd",
      },
      update: { status: "FAILED" },
    }),
  ]);
}

