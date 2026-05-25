import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { sha256 } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rateLimit";
import { buildContext } from "@/lib/context";
import { openai } from "@/lib/openai";

const bodySchema = z.object({
  apiKey: z.string().min(10),
  message: z.string().trim().min(1).max(4000),
  domain: z.string().trim().min(1).max(200).optional(),
});

function getHostnameFromOrigin(origin: string | null) {
  if (!origin) return null;
  try {
    return new URL(origin).hostname;
  } catch {
    return null;
  }
}

function corsHeaders() {
  const headers = new Headers();
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.set("Access-Control-Max-Age", "86400");
  headers.set("Vary", "Origin");
  return headers;
}

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");
  const headers = corsHeaders();
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  return new NextResponse(null, { status: 204, headers });
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const originHost = getHostnameFromOrigin(origin);
  const headers = corsHeaders();

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400, headers });
  }

  const startedAt = Date.now();
  const { apiKey, message } = parsed.data;
  const reqDomain = parsed.data.domain || getHostnameFromOrigin(origin) || "";

  const keyHash = sha256(apiKey);
  const key = await prisma.apiKey.findFirst({
    where: { keyHash, revokedAt: null },
    include: { user: { select: { id: true, status: true, websiteDomain: true } } },
  });

  if (!key) {
    return NextResponse.json(
      { ok: false, error: "API key tidak valid." },
      { status: 401, headers },
    );
  }

  const userId = key.userId;

  const allowedDomains =
    key.allowedDomains.length > 0
      ? key.allowedDomains
      : key.user.websiteDomain
        ? [key.user.websiteDomain]
        : [];

  if (origin && originHost && (!allowedDomains.length || allowedDomains.includes(originHost))) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  if (key.user.status !== "ACTIVE") {
    await prisma.chatLog.create({
      data: {
        userId,
        apiKeyId: key.id,
        domain: reqDomain || "-",
        message,
        status: "BLOCKED",
        reason: "inactive",
        latencyMs: Date.now() - startedAt,
        tokensUsed: 0,
      },
    });
    return NextResponse.json(
      { ok: false, error: "Akun tidak aktif." },
      { status: 403, headers },
    );
  }

  if (allowedDomains.length > 0) {
    const ok = reqDomain && allowedDomains.some((d: string) => d === reqDomain);
    if (!ok) {
      await prisma.chatLog.create({
        data: {
          userId,
          apiKeyId: key.id,
          domain: reqDomain || "-",
          message,
          status: "BLOCKED",
          reason: "domain_not_allowed",
          latencyMs: Date.now() - startedAt,
          tokensUsed: 0,
        },
      });
      return NextResponse.json(
        { ok: false, error: "Domain tidak diizinkan." },
        { status: 403, headers },
      );
    }
  }


  const rate = await checkRateLimit(`chat:${key.id}`);
  if (!rate.ok) {
    await prisma.chatLog.create({
      data: {
        userId,
        apiKeyId: key.id,
        domain: reqDomain || "-",
        message,
        status: "BLOCKED",
        reason: "rate_limited",
        latencyMs: Date.now() - startedAt,
        tokensUsed: 0,
      },
    });
    return NextResponse.json(
      { ok: false, error: "Terlalu banyak request. Coba lagi." },
      { status: 429, headers },
    );
  }

  const sub = await prisma.subscription.findFirst({
    where: {
      userId,
      active: true,
      currentPeriodStart: { lte: new Date() },
      currentPeriodEnd: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!sub) {
    await prisma.chatLog.create({
      data: {
        userId,
        apiKeyId: key.id,
        domain: reqDomain || "-",
        message,
        status: "BLOCKED",
        reason: "no_active_subscription",
        latencyMs: Date.now() - startedAt,
        tokensUsed: 0,
      },
    });
    return NextResponse.json(
      { ok: false, error: "Subscription tidak aktif atau sudah expired." },
      { status: 403, headers },
    );
  }

  const usageAgg = await prisma.usageLog.aggregate({
    where: {
      userId,
      createdAt: { gte: sub.currentPeriodStart, lt: sub.currentPeriodEnd },
    },
    _sum: { tokensUsed: true },
  });

  const used = usageAgg._sum.tokensUsed ?? 0;
  if (used >= sub.tokenLimitPerPeriod) {
    await prisma.chatLog.create({
      data: {
        userId,
        apiKeyId: key.id,
        domain: reqDomain || "-",
        message,
        status: "BLOCKED",
        reason: "over_limit",
        latencyMs: Date.now() - startedAt,
        tokensUsed: 0,
      },
    });
    return NextResponse.json(
      { ok: false, error: "Limit token habis." },
      { status: 402, headers },
    );
  }

  const { context } = await buildContext(userId, message);
  if (!context) {
    const latencyMs = Date.now() - startedAt;
    const chatLog = await prisma.chatLog.create({
      data: {
        userId,
        apiKeyId: key.id,
        domain: reqDomain || "-",
        message,
        response: "Dokumen belum tersedia. Silakan upload docs di dashboard.",
        status: "SUCCESS",
        latencyMs,
        tokensUsed: 0,
      },
    });

    await prisma.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date() } });

    console.log(JSON.stringify({
      level: "info",
      event: "chat_success",
      userId,
      latencyMs,
      tokensUsed: 0,
      contextFound: false
    }));

    return NextResponse.json(
      { ok: true, answer: chatLog.response, tokensUsed: 0 },
      { status: 200, headers },
    );
  }

  const system = [
    "Anda adalah chatbot untuk website client.",
    "Anda hanya boleh menjawab berdasarkan konteks dokumen yang diberikan.",
    "Jika jawaban tidak ada di dokumen, jawab: 'Maaf, saya belum menemukan jawabannya di dokumen.'",
    "",
    "KONTEKS DOKUMEN:",
    context,
  ].join("\n");

  try {
    if (!openai) {
      throw new Error("OpenAI client not initialized");
    }

    // 20s timeout for OpenAI
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const ai = await openai.responses.create({
      model: "gpt-5-nano",
      input: [
        { role: "system", content: system },
        { role: "user", content: message },
      ],
    }, { signal: controller.signal }); // Pass signal if supported by custom client or handle via Promise.race if not

    clearTimeout(timeoutId);

    const answer = ai.output_text ?? "Maaf, terjadi kesalahan.";
    const tokensUsed =
      typeof ai.usage?.total_tokens === "number"
        ? ai.usage.total_tokens
        : typeof ai.usage?.output_tokens === "number" && typeof ai.usage?.input_tokens === "number"
          ? ai.usage.output_tokens + ai.usage.input_tokens
          : 0;

    const latencyMs = Date.now() - startedAt;

    const chatLog = await prisma.chatLog.create({
      data: {
        userId,
        apiKeyId: key.id,
        domain: reqDomain || "-",
        message,
        response: answer,
        status: "SUCCESS",
        latencyMs,
        tokensUsed,
      },
    });

    if (tokensUsed > 0) {
      await prisma.usageLog.create({
        data: {
          userId,
          apiKeyId: key.id,
          chatLogId: chatLog.id,
          tokensUsed,
        },
      });
    }

    await prisma.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date() } });

    console.log(JSON.stringify({
      level: "info",
      event: "chat_success",
      userId,
      latencyMs,
      tokensUsed,
      model: "gpt-5-nano"
    }));

    return NextResponse.json(
      { ok: true, answer, tokensUsed, latencyMs },
      { status: 200, headers },
    );
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error(String(err));
    const latencyMs = Date.now() - startedAt;
    console.error(JSON.stringify({
      level: "error",
      event: "chat_error",
      userId,
      error: error.message,
      stack: error.stack
    }));

    await prisma.chatLog.create({
      data: {
        userId,
        apiKeyId: key.id,
        domain: reqDomain || "-",
        message,
        status: "ERROR",
        reason: error.name === "AbortError" ? "timeout" : "internal_error",
        latencyMs,
        tokensUsed: 0,
      },
    });

    const isTimeout = error.name === "AbortError";
    const status = isTimeout ? 504 : 500;
    const msg = isTimeout ? "Request timeout (20s)." : "Terjadi kesalahan internal pada AI.";

    return NextResponse.json(
      { ok: false, error: msg },
      { status, headers },
    );
  }
}
