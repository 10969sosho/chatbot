import Link from "next/link";
import { getServerSession } from "next-auth";
import { CheckCircle, XCircle, ArrowRight, Upload, Key, Code2, PlayCircle } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function DashboardHomePage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [activeSub, apiKeyCount, docCount, logCount] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId, active: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.apiKey.count({ where: { userId, revokedAt: null } }),
    prisma.document.count({ where: { userId, active: true } }),
    prisma.chatLog.count({ where: { userId } }),
  ]);

  const hasApiKey = apiKeyCount > 0;
  const hasDocs = docCount > 0;
  const hasIntegration = logCount > 0;

  const steps = [
    {
      label: "API Key",
      done: hasApiKey,
      href: "/dashboard/api-key",
      desc: hasApiKey ? "API Key aktif." : "Generate key dulu.",
    },
    {
      label: "Knowledge Base",
      done: hasDocs,
      href: "/dashboard/docs",
      desc: hasDocs ? `${docCount} dokumen aktif.` : "Upload dokumen.",
    },
    {
      label: "Integration",
      done: hasIntegration,
      href: "/dashboard/integration",
      desc: hasIntegration ? "Chatbot terhubung." : "Pasang script.",
    },
  ];

  const progress = Math.round((steps.filter((s) => s.done).length / steps.length) * 100);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Selamat datang, {session.user.name?.split(" ")[0] ?? "User"} 👋
          </h1>
          <p className="mt-2 text-zinc-600">
            Chatbot Anda {progress === 100 ? "siap melayani." : "hampir siap digunakan."}
          </p>
        </div>
        {/* Progress Badge */}
        <div className="flex items-center gap-2 rounded-full bg-white border border-[#F9DFDF] px-4 py-2 text-sm font-semibold text-zinc-900 shadow-sm">
          <span>Setup Progress</span>
          <span className={`ml-2 rounded-full px-2 py-0.5 text-white ${progress === 100 ? 'bg-[#16a34a]' : 'bg-[#F5AFAF]'}`}>
            {progress}%
          </span>
        </div>
      </div>

      {/* Setup Status Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {steps.map((step) => (
          <Link
            key={step.label}
            href={step.href}
            className={`group relative overflow-hidden rounded-2xl border p-6 shadow-sm transition-all hover:shadow-md ${
              step.done 
                ? "border-[#F9DFDF] bg-white" 
                : "border-[#F5AFAF] bg-[#FCF8F8]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-900">
                {step.label}
              </span>
              {step.done ? (
                <CheckCircle className="h-6 w-6 text-[#16a34a]" />
              ) : (
                <div className="h-6 w-6 rounded-full border-2 border-[#F5AFAF]" />
              )}
            </div>
            <div className="mt-4 text-2xl font-bold text-zinc-900">
               {step.done ? "Selesai" : "Belum"}
            </div>
            <p className="mt-1 text-sm text-zinc-500">{step.desc}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-zinc-900">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <Link href="/dashboard/docs" className="flex flex-col items-center gap-3 rounded-2xl border border-[#F9DFDF] bg-white p-6 text-center shadow-sm transition-all hover:border-[#F5AFAF] hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCF8F8] text-[#F5AFAF] ring-1 ring-[#F9DFDF]">
              <Upload className="h-6 w-6" />
            </div>
            <span className="text-sm font-semibold text-zinc-900">Upload Docs</span>
          </Link>
          <Link href="/dashboard/api-key" className="flex flex-col items-center gap-3 rounded-2xl border border-[#F9DFDF] bg-white p-6 text-center shadow-sm transition-all hover:border-[#F5AFAF] hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCF8F8] text-[#F5AFAF] ring-1 ring-[#F9DFDF]">
              <Key className="h-6 w-6" />
            </div>
            <span className="text-sm font-semibold text-zinc-900">Get API Key</span>
          </Link>
          <Link href="/dashboard/integration" className="flex flex-col items-center gap-3 rounded-2xl border border-[#F9DFDF] bg-white p-6 text-center shadow-sm transition-all hover:border-[#F5AFAF] hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCF8F8] text-[#F5AFAF] ring-1 ring-[#F9DFDF]">
              <Code2 className="h-6 w-6" />
            </div>
            <span className="text-sm font-semibold text-zinc-900">Copy Script</span>
          </Link>
           <a href="http://localhost:3000/test-embed.html" target="_blank" className="flex flex-col items-center gap-3 rounded-2xl border border-[#F9DFDF] bg-white p-6 text-center shadow-sm transition-all hover:border-[#F5AFAF] hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCF8F8] text-[#F5AFAF] ring-1 ring-[#F9DFDF]">
              <PlayCircle className="h-6 w-6" />
            </div>
            <span className="text-sm font-semibold text-zinc-900">Test Chatbot</span>
          </a>
        </div>
      </div>
    </div>
  );
}
