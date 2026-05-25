import { NextResponse } from "next/server";
import { z } from "zod";

import { activateUserSubscription, deactivateUser } from "@/lib/billing";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import type Stripe from "stripe";

const planSchema = z.enum(["FREE", "BASIC", "PRO"]);

export async function POST(req: Request) {
  if (!stripe) return new NextResponse("Stripe not configured", { status: 500 });
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) return new NextResponse("Stripe webhook secret missing", { status: 500 });

  const sig = req.headers.get("stripe-signature");
  if (!sig) return new NextResponse("Missing signature", { status: 400 });

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret) as Stripe.Event;
  } catch {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId || session.client_reference_id;
      const plan = planSchema.safeParse(session.metadata?.plan);
      if (!userId || !plan.success) return new NextResponse("Bad payload", { status: 400 });

      const customerId = typeof session.customer === "string" ? session.customer : null;
      const subscriptionId = typeof session.subscription === "string" ? session.subscription : null;
      const amountTotal = typeof session.amount_total === "number" ? session.amount_total : 0;
      const currency = typeof session.currency === "string" ? session.currency : "usd";
      const priceId = session.metadata?.priceId ? String(session.metadata.priceId) : null;

      let periodStart: Date | undefined;
      let periodEnd: Date | undefined;
      if (subscriptionId) {
        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        periodStart = sub.current_period_start ? new Date(sub.current_period_start * 1000) : undefined;
        periodEnd = sub.current_period_end ? new Date(sub.current_period_end * 1000) : undefined;
      }

      await activateUserSubscription({
        userId,
        plan: plan.data,
        provider: "stripe",
        providerEventId: event.id,
        amount: amountTotal,
        currency,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        stripePriceId: priceId,
      });
    }

    if (event.type === "customer.subscription.deleted" || event.type === "invoice.payment_failed") {
      let subscriptionId: string | null = null;
      if (event.type === "customer.subscription.deleted") {
        const sub = event.data.object as Stripe.Subscription;
        subscriptionId = sub.id;
      } else {
        const invoice = event.data.object as Stripe.Invoice;
        subscriptionId =
          typeof invoice.subscription === "string"
            ? invoice.subscription
            : invoice.subscription
              ? invoice.subscription.id
              : null;
      }
      if (!subscriptionId) return NextResponse.json({ ok: true });

      const sub = await prismaFindSubscriptionByStripe(subscriptionId);
      if (!sub) return NextResponse.json({ ok: true });

      await deactivateUser({ userId: sub.userId, providerEventId: event.id, provider: "stripe" });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return new NextResponse("Webhook handler failed", { status: 500 });
  }
}

async function prismaFindSubscriptionByStripe(stripeSubscriptionId: string) {
  return prisma.subscription.findFirst({
    where: { stripeSubscriptionId },
    select: { userId: true },
  });
}
