import Link from "next/link";
import { CheckCircle2, LayoutDashboard, Terminal } from "lucide-react";
import { LoginForm } from "@/app/login/LoginForm";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Left Section (Value Prop) */}
      <div className="hidden flex-col justify-between bg-[#F9DFDF] p-10 text-zinc-900 md:flex lg:p-16">
        <div>
          <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <div className="h-8 w-8 rounded-lg bg-zinc-900" />
            ChatbotAI
          </div>
          <div className="mt-20">
            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
              Chatbot AI untuk Website Anda. Tanpa Ribet.
            </h1>
            <ul className="mt-10 space-y-6 text-lg text-zinc-800">
              <li className="flex items-center gap-4">
                <Terminal className="h-6 w-6 text-zinc-900" />
                <span>1 baris script langsung jalan</span>
              </li>
              <li className="flex items-center gap-4">
                <LayoutDashboard className="h-6 w-6 text-zinc-900" />
                <span>Jawab otomatis dari dokumen PDF/TXT</span>
              </li>
              <li className="flex items-center gap-4">
                <CheckCircle2 className="h-6 w-6 text-zinc-900" />
                <span>Monitoring usage & billing transparan</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="text-sm text-zinc-600">
          &copy; {new Date().getFullYear()} ChatbotAI Inc. All rights reserved.
        </div>
      </div>

      {/* Right Section (Form) */}
      <div className="flex flex-col justify-center bg-[#FCF8F8] p-6 md:p-10 lg:p-16">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-8 inline-block text-sm font-semibold text-zinc-900 transition-colors hover:text-zinc-600">
            ← Kembali ke Home
          </Link>
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Masuk ke Dashboard</h2>
            <p className="mt-2 text-sm text-zinc-600">
              Lanjutkan untuk mengelola chatbot dan melihat analitik.
            </p>
          </div>

          <LoginForm />

          <div className="mt-6 text-center text-sm text-zinc-600">
            Belum punya akun?{" "}
            <Link href="/signup" className="font-semibold text-zinc-900 hover:text-zinc-700 underline">
              Daftar sekarang
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
