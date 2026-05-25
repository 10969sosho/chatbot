"use server";

import pdfParse from "pdf-parse";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { embedTexts } from "@/lib/embeddings";
import { PLAN_CONFIG } from "@/lib/plans";
import { chunkText, normalizeText } from "@/lib/text";

function isAllowedMime(mime: string) {
  return mime === "application/pdf" || mime === "text/plain" || mime === "text/markdown";
}

export async function uploadDoc(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return { ok: false, error: "Unauthorized" };

  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, error: "No file provided" };
  if (!isAllowedMime(file.type)) return { ok: false, error: "Invalid file type. Only PDF, TXT, MD allowed." };
  if (file.size > 10 * 1024 * 1024) return { ok: false, error: "File too large. Max 10MB." };

  const sub = await prisma.subscription.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    select: { plan: true },
  });
  const plan = sub?.plan ?? "FREE";
  const planConfig = PLAN_CONFIG[plan];

  const currentDocCount = await prisma.document.count({ where: { userId } });
  if (currentDocCount >= planConfig.maxDocuments) {
    return { ok: false, error: `Limit reached. Upgrade plan to upload more documents.` };
  }

  try {
    const buf = Buffer.from(await file.arrayBuffer());
    let extracted = "";
    if (file.type === "application/pdf") {
      const parsed = await pdfParse(buf);
      extracted = parsed.text ?? "";
    } else {
      extracted = buf.toString("utf8");
    }

    const text = normalizeText(extracted);
    if (!text) return { ok: false, error: "Could not extract text from file." };

    const chunks = chunkText(text, 1200, 200).slice(0, 200);
    let vectors: number[][] | null = null;
    try {
      vectors = await embedTexts(chunks);
    } catch {
      vectors = null;
    }

    await prisma.document.create({
      data: {
        userId,
        filename: file.name,
        mimeType: file.type,
        active: true,
        sourceText: text,
        embeddings: vectors
          ? {
              create: chunks.map((content, idx) => ({
                userId,
                chunkIndex: idx,
                content,
                embedding: vectors ? vectors[idx] ?? [] : [],
              })),
            }
          : undefined,
      },
    });

    revalidatePath("/dashboard/docs");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Internal server error" };
  }
}

const toggleSchema = z.object({
  id: z.string().min(1),
  active: z.enum(["true", "false"]).transform((v) => v === "true"),
});

export async function toggleDoc(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return { ok: false, error: "Unauthorized" };

  const parsed = toggleSchema.safeParse({
    id: formData.get("id"),
    active: formData.get("active"),
  });
  if (!parsed.success) return { ok: false, error: "Invalid input" };

  try {
    await prisma.document.updateMany({
      where: { id: parsed.data.id, userId },
      data: { active: parsed.data.active },
    });
    revalidatePath("/dashboard/docs");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: "Failed to update" };
  }
}

export async function deleteDoc(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return { ok: false, error: "Unauthorized" };

  const id = formData.get("id");
  if (typeof id !== "string") return { ok: false, error: "Invalid ID" };

  try {
    await prisma.document.deleteMany({
      where: { id, userId },
    });
    revalidatePath("/dashboard/docs");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: "Failed to delete" };
  }
}
