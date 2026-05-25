"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { signup } from "@/app/signup/actions";

type Plan = "FREE" | "BASIC" | "PRO";

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPlan = useMemo(() => {
    const p = searchParams.get("plan");
    if (p === "BASIC" || p === "PRO" || p === "FREE") return p;
    return "FREE";
  }, [searchParams]);

  const [plan, setPlan] = useState<Plan>(initialPlan);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        const res = await signup({ name, email, password, plan });
        if (!res.ok) {
          setSubmitting(false);
          setError(res.error);
          return;
        }

        const signInRes = await signIn("credentials", {
          email,
          password,
          redirect: false,
          callbackUrl: res.nextUrl,
        });

        setSubmitting(false);

        if (!signInRes || signInRes.error) {
          router.push(`/login?callbackUrl=${encodeURIComponent(res.nextUrl)}`);
          return;
        }

        router.push(signInRes.url ?? res.nextUrl);
      }}
    >
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-900">Plan</label>
        <select
          value={plan}
          onChange={(e) => setPlan(e.target.value as Plan)}
          className="h-11 w-full rounded-xl border border-[#F9DFDF] bg-white px-3 text-sm text-zinc-900 outline-none focus:border-[#F5AFAF]"
        >
          <option value="FREE">Free</option>
          <option value="BASIC">Basic</option>
          <option value="PRO">Pro</option>
        </select>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-900">Nama</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-11 w-full rounded-xl border border-[#F9DFDF] bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-[#F5AFAF]"
          placeholder="Nama Anda"
          autoComplete="name"
        />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-900">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 w-full rounded-xl border border-[#F9DFDF] bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-[#F5AFAF]"
          placeholder="you@company.com"
          autoComplete="email"
        />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-900">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-11 w-full rounded-xl border border-[#F9DFDF] bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-[#F5AFAF]"
          placeholder="Minimal 8 karakter"
          autoComplete="new-password"
        />
      </div>
      {error ? <div className="text-sm text-red-600">{error}</div> : null}
      <button
        type="submit"
        disabled={submitting}
        className="h-11 w-full rounded-xl bg-[#F5AFAF] text-sm font-semibold text-zinc-900 hover:bg-[#F9DFDF] disabled:opacity-60"
      >
        {submitting ? "Membuat akun..." : "Buat Akun"}
      </button>
    </form>
  );
}

