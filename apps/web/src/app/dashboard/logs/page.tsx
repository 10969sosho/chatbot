import { getServerSession } from "next-auth";

import { LogsClient } from "@/app/dashboard/logs/LogsClient";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function LogsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const logs = await prisma.chatLog.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      createdAt: true,
      status: true,
      reason: true,
      domain: true,
      latencyMs: true,
      tokensUsed: true,
      message: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Activity Logs</h1>
        <p className="text-sm text-zinc-500">
          Riwayat aktivitas chatbot dan penggunaan token secara realtime.
        </p>
      </div>

      <LogsClient logs={logs} />
    </div>
  );
}
