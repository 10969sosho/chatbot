import Link from "next/link";
import { SignupForm } from "@/app/signup/SignupForm";

const steps = [
  { id: 1, title: "Buat Akun", status: "current" },
  { id: 2, title: "Dashboard", status: "upcoming" },
  { id: 3, title: "Upload Docs", status: "upcoming" },
  { id: 4, title: "Aktif", status: "upcoming" },
];

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[#FCF8F8] py-12 md:py-24">
      <div className="mx-auto max-w-lg px-6">
        <div className="mb-10 text-center">
          <Link href="/" className="text-xl font-bold tracking-tight text-zinc-900">
            ChatbotAI
          </Link>
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-zinc-900">Mulai Perjalanan Anda</h1>
          <p className="mt-2 text-zinc-600">Lengkapi data untuk akses dashboard.</p>
        </div>

        {/* Step Indicator */}
        <div className="relative mb-8 flex justify-between px-2">
          {/* Connecting Line */}
          <div className="absolute top-4 left-0 -z-10 h-0.5 w-full bg-[#F9DFDF]" />
          
          {steps.map((step) => (
            <div key={step.id} className="group flex flex-col items-center gap-2 bg-[#FCF8F8] px-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                  step.status === "current"
                    ? "bg-[#F5AFAF] text-zinc-900 ring-4 ring-[#FBEFEF]"
                    : "bg-[#FBEFEF] text-zinc-400"
                }`}
              >
                {step.id}
              </div>
              <div
                className={`text-[10px] font-semibold uppercase tracking-wider ${
                  step.status === "current" ? "text-zinc-900" : "text-zinc-400"
                }`}
              >
                {step.title}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-card">
          <SignupForm />
        </div>

        <div className="mt-6 text-center text-sm text-zinc-600">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-zinc-900 hover:text-zinc-700 underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
