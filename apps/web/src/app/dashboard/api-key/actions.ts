"use server";

import { z } from "zod";

import { prisma } from "@/lib/db";
import { generateApiKey, sha256 } from "@/lib/crypto";

const rotateSchema = z.object({
  userId: z.string().min(1),
  label: z.string().trim().max(80).optional().or(z.literal("")),
});

export async function rotateApiKey(input: unknown) {
  const parsed = rotateSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };

  const { userId, label } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { websiteDomain: true },
  });

  const plaintext = generateApiKey();
  const keyHash = sha256(plaintext);
  const now = new Date();

  await prisma.$transaction([
    prisma.apiKey.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: now },
    }),
    prisma.apiKey.create({
      data: {
        userId,
        label: label || null,
        keyHash,
        allowedDomains: user?.websiteDomain ? [user.websiteDomain] : [],
      },
    }),
  ]);

  return { ok: true as const, apiKey: plaintext };
}

const updateDomainsSchema = z.object({
  userId: z.string().min(1),
  apiKeyId: z.string().min(1),
  allowedDomains: z
    .array(z.string().trim().min(1).max(200))
    .max(20)
    .default([]),
});

export async function updateApiKeyDomains(input: unknown) {
  const parsed = updateDomainsSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };

  const { userId, apiKeyId, allowedDomains } = parsed.data;
  const apiKey = await prisma.apiKey.findFirst({ where: { id: apiKeyId, userId, revokedAt: null } });
  if (!apiKey) return { ok: false as const, error: "API key tidak ditemukan." };

  await prisma.apiKey.update({
    where: { id: apiKeyId },
    data: { allowedDomains },
  });

  return { ok: true as const };
}

const revokeSchema = z.object({
  userId: z.string().min(1),
  apiKeyId: z.string().min(1),
});

export async function revokeApiKey(input: unknown) {
  const parsed = revokeSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };

  const { userId, apiKeyId } = parsed.data;
  await prisma.apiKey.updateMany({
    where: { id: apiKeyId, userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  return { ok: true as const };
}

