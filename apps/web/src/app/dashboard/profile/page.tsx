import { getServerSession } from "next-auth";

import { ProfileForm } from "@/app/dashboard/profile/ProfileForm";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      email: true,
      status: true,
      name: true,
      company: true,
      websiteDomain: true,
    },
  });

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Pengaturan Akun</h1>
        <p className="text-sm text-zinc-500">Kelola informasi pribadi dan konfigurasi website Anda.</p>
      </div>

      <ProfileForm
        userId={userId}
        email={user.email}
        status={user.status}
        defaultName={user.name ?? ""}
        defaultCompany={user.company ?? ""}
        defaultWebsiteDomain={user.websiteDomain ?? ""}
      />
    </div>
  );
}

