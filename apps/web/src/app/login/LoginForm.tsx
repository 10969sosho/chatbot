"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = useMemo(() => searchParams.get("callbackUrl") ?? "/dashboard", [searchParams]);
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
        const res = await signIn("credentials", {
          email,
          password,
          redirect: false,
          callbackUrl,
        });
        setSubmitting(false);

        if (!res || res.error) {
          setError("Email atau password salah.");
          return;
        }

        router.push(res.url ?? callbackUrl);
      }}
    >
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
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </div>
      {error ? <div className="text-sm text-red-600">{error}</div> : null}
      <button
        type="submit"
        disabled={submitting}
        className="h-11 w-full rounded-xl bg-[#F5AFAF] text-sm font-semibold text-zinc-900 hover:bg-[#F9DFDF] disabled:opacity-60"
      >
        {submitting ? "Masuk..." : "Masuk"}
      </button>
    </form>
  );
}

