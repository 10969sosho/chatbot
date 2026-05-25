import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { SignOutButton } from "@/app/dashboard/SignOutButton";
import { DashboardNav } from "@/app/dashboard/DashboardNav";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      status: true,
    },
  });

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-[#FCF8F8]">
      <header className="sticky top-0 z-50 border-b border-[#F9DFDF] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="font-semibold tracking-tight text-zinc-900">
              ChatbotAI
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs text-zinc-600 md:block">
              <div className="font-semibold text-zinc-900">{user.name ?? user.email}</div>
              <div>{user.status}</div>
            </div>
            <SignOutButton />
          </div>
        </div>
        
        {/* Navigation Menu */}
        <DashboardNav />
      </header>

      {user.status !== "ACTIVE" ? (
        <div className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto max-w-6xl px-6 py-3 text-sm text-amber-900">
            Status akun: <span className="font-semibold">{user.status}</span>. Chatbot akan menolak request sampai status ACTIVE.
          </div>
        </div>
      ) : null}

      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}

