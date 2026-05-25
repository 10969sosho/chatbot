import { getServerSession } from "next-auth";

import { ApiKeyManager } from "@/app/dashboard/api-key/ApiKeyManager";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function ApiKeyPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const activeApiKey = await prisma.apiKey.findFirst({
    where: { userId, revokedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      label: true,
      allowedDomains: true,
      createdAt: true,
      lastUsedAt: true,
    },
  });

  return (
    <ApiKeyManager
      userId={userId}
      activeApiKey={
        activeApiKey
          ? {
              id: activeApiKey.id,
              label: activeApiKey.label,
              allowedDomains: activeApiKey.allowedDomains,
              createdAt: activeApiKey.createdAt.toLocaleString("id-ID"),
              lastUsedAt: activeApiKey.lastUsedAt ? activeApiKey.lastUsedAt.toLocaleString("id-ID") : null,
            }
          : null
      }
    />
  );
}

