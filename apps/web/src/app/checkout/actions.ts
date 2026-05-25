"use server";

import crypto from "crypto";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { stripe } from "@/lib/stripe";

const planSchema = z.enum(["BASIC", "PRO"]);

export async function startCheckout(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const planRaw = formData.get("plan");
  const parsed = planSchema.safeParse(planRaw);
  if (!parsed.success) redirect("/dashboard/billing");

  const plan = parsed.data;
  const provider = process.env.PAYMENT_PROVIDER ?? "mock";
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";

  if (provider === "stripe") {
    if (!stripe) redirect("/dashboard/billing");

    const priceId =
      plan === "BASIC" ? process.env.STRIPE_PRICE_BASIC : process.env.STRIPE_PRICE_PRO;
    if (!priceId) redirect("/dashboard/billing");

    const checkout = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: userId,
      metadata: { userId, plan },
      success_url: `${appUrl}/dashboard?paid=1`,
      cancel_url: `${appUrl}/dashboard/billing?canceled=1`,
    });

    if (checkout.url) redirect(checkout.url);
    redirect("/dashboard/billing");
  }

  const secret = process.env.MOCK_WEBHOOK_SECRET;
  if (!secret) redirect("/dashboard/billing");

  const event = {
    id: `mock_${crypto.randomBytes(16).toString("hex")}`,
    userId,
    plan,
    amount: 0,
    currency: "idr",
  };
  const raw = JSON.stringify(event);
  const signature = crypto.createHmac("sha256", secret).update(raw).digest("hex");

  const res = await fetch(`${appUrl}/api/webhooks/mock`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-mock-signature": signature },
    body: raw,
    cache: "no-store",
  });
  if (!res.ok) redirect("/dashboard/billing");

  redirect("/dashboard?paid=1");
}
