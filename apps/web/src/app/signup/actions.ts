"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { getBillingPeriod, PLAN_CONFIG } from "@/lib/plans";

const signupSchema = z.object({
  name: z.string().trim().min(1).max(100).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(200),
  plan: z.enum(["FREE", "BASIC", "PRO"]).default("FREE"),
});

export async function signup(input: unknown) {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Data tidak valid." };
  }

  const { name, email, password, plan } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false as const, error: "Email sudah terdaftar." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const { start, end } = getBillingPeriod(new Date());
  const planConfig = PLAN_CONFIG[plan];

  const user = await prisma.user.create({
    data: {
      email,
      name: name || null,
      passwordHash,
      status: plan === "FREE" ? "ACTIVE" : "PENDING",
      subscriptions: {
        create: {
          plan,
          active: plan === "FREE",
          currentPeriodStart: start,
          currentPeriodEnd: end,
          tokenLimitPerPeriod: planConfig.tokenLimitPerPeriod,
        },
      },
    },
  });

  if (plan === "FREE") {
    return { ok: true as const, nextUrl: "/dashboard", email: user.email };
  }

  return { ok: true as const, nextUrl: `/checkout?plan=${plan}`, email: user.email };
}

