"use server";

import { z } from "zod";

import { prisma } from "@/lib/db";

const profileSchema = z.object({
  userId: z.string().min(1),
  name: z.string().trim().max(100).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  websiteDomain: z.string().trim().max(200).optional().or(z.literal("")),
});

export async function updateProfile(input: unknown) {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };

  const { userId, name, company, websiteDomain } = parsed.data;
  await prisma.user.update({
    where: { id: userId },
    data: {
      name: name || null,
      company: company || null,
      websiteDomain: websiteDomain || null,
    },
  });
  return { ok: true as const };
}

