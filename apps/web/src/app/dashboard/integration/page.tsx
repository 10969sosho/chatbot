import { getServerSession } from "next-auth";

import { IntegrationClient } from "@/app/dashboard/integration/IntegrationClient";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function IntegrationPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [user, activeKey] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { websiteDomain: true } }),
    prisma.apiKey.findFirst({ where: { userId, revokedAt: null }, select: { id: true } }),
  ]);

  return (
    <IntegrationClient
      userId={userId}
      defaultDomain={user?.websiteDomain ?? ""}
      hasActiveKey={Boolean(activeKey)}
    />
  );
}

