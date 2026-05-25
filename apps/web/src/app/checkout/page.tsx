import Link from "next/link";
import { z } from "zod";

import { startCheckout } from "@/app/checkout/actions";

const planSchema = z.enum(["BASIC", "PRO"]);

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const plan = planSchema.safeParse(typeof sp.plan === "string" ? sp.plan : undefined);

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-xl px-6 py-16">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>

        {!plan.success ? (
          <p className="mt-2 text-sm text-zinc-600">Plan tidak valid.</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-zinc-600">
              Anda akan melakukan pembayaran untuk plan <span className="font-semibold text-zinc-900">{plan.data}</span>.
            </p>
            <form action={startCheckout} className="mt-6">
              <input type="hidden" name="plan" value={plan.data} />
              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-zinc-900 px-6 text-sm font-semibold text-white hover:bg-zinc-800"
              >
                Lanjut Bayar
              </button>
            </form>
            <div className="mt-3 text-xs text-zinc-500">Status akun akan diaktifkan setelah payment terverifikasi.</div>
          </>
        )}

        <Link href="/dashboard/billing" className="mt-6 inline-flex text-sm font-semibold text-zinc-900">
          Kembali ke billing →
        </Link>
      </div>
    </div>
  );
}
