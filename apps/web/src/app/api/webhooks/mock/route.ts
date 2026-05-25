import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

import { activateUserSubscription } from "@/lib/billing";

const eventSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  plan: z.enum(["BASIC", "PRO"]),
  amount: z.number().int().nonnegative().default(0),
  currency: z.string().min(1).default("idr"),
});

function sign(body: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(body).digest("hex");
}

export async function POST(req: Request) {
  const secret = process.env.MOCK_WEBHOOK_SECRET;
  if (!secret) return new NextResponse("Mock webhook secret missing", { status: 500 });

  const raw = await req.text();
  const sig = req.headers.get("x-mock-signature");
  if (!sig) return new NextResponse("Missing signature", { status: 400 });

  const expected = sign(raw, secret);
  if (sig !== expected) return new NextResponse("Invalid signature", { status: 400 });

  const json = JSON.parse(raw);
  const parsed = eventSchema.safeParse(json);
  if (!parsed.success) return new NextResponse("Bad payload", { status: 400 });

  await activateUserSubscription({
    userId: parsed.data.userId,
    plan: parsed.data.plan,
    provider: "mock",
    providerEventId: parsed.data.id,
    amount: parsed.data.amount,
    currency: parsed.data.currency,
  });

  return NextResponse.json({ ok: true });
}

