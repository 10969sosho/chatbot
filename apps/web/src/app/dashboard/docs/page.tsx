import { getServerSession } from "next-auth";

import { DocsManager } from "@/app/dashboard/docs/DocsManager";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function DocsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const docs = await prisma.document.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      filename: true,
      mimeType: true,
      active: true,
      createdAt: true,
    },
  });

  const serializedDocs = docs.map((doc) => ({
    ...doc,
    createdAt: doc.createdAt.toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
  }));

  return <DocsManager docs={serializedDocs} />;
}
