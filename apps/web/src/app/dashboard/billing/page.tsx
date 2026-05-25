import { Check, CreditCard, Package } from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PLAN_CONFIG } from "@/lib/plans";

import { DeveloperBillingTools } from "./DeveloperBillingTools";

export default async function BillingPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const isDev = process.env.NODE_ENV === "development";

  const [activeSub, payments] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId, active: true },
      orderBy: { createdAt: "desc" },
      select: { plan: true, currentPeriodEnd: true },
    }),
    prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { provider: true, providerEventId: true, status: true, plan: true, amount: true, currency: true, createdAt: true },
    }),
  ]);

  const currentPlan = activeSub?.plan ?? "FREE";

  const PLANS = [
    {
      id: "FREE",
      name: "Free",
      price: "Rp 0",
      period: "selamanya",
      description: "Untuk eksplorasi dan testing.",
      features: [
        `${PLAN_CONFIG.FREE.tokenLimitPerPeriod.toLocaleString("id-ID")} token / bulan`,
        `${PLAN_CONFIG.FREE.maxDocuments} dokumen`,
        `${PLAN_CONFIG.FREE.maxDomains} domain whitelist`,
        "Basic support",
      ],
      cta: "Current Plan",
      href: "#",
      popular: false,
    },
    {
      id: "BASIC",
      name: "Basic",
      price: "Rp 99.000",
      period: "bulan",
      description: "Cukup untuk website personal.",
      features: [
        `${PLAN_CONFIG.BASIC.tokenLimitPerPeriod.toLocaleString("id-ID")} token / bulan`,
        `${PLAN_CONFIG.BASIC.maxDocuments} dokumen`,
        `${PLAN_CONFIG.BASIC.maxDomains} domain whitelist`,
        "Priority support",
        "Custom branding (soon)",
      ],
      cta: "Upgrade to Basic",
      href: "/checkout?plan=BASIC",
      popular: true,
    },
    {
      id: "PRO",
      name: "Pro",
      price: "Rp 299.000",
      period: "bulan",
      description: "Power untuk bisnis berkembang.",
      features: [
        `${PLAN_CONFIG.PRO.tokenLimitPerPeriod.toLocaleString("id-ID")} token / bulan`,
        `${PLAN_CONFIG.PRO.maxDocuments} dokumen`,
        `${PLAN_CONFIG.PRO.maxDomains} domain whitelist`,
        "Dedicated support",
        "API access",
        "White label (soon)",
      ],
      cta: "Upgrade to Pro",
      href: "/checkout?plan=PRO",
      popular: false,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Current Plan Banner */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Plan Anda: {currentPlan}</h2>
              <p className="text-sm text-zinc-500">
                {activeSub?.currentPeriodEnd
                  ? `Berakhir pada ${activeSub.currentPeriodEnd.toLocaleDateString("id-ID", { dateStyle: "long" })}`
                  : "Upgrade untuk limit lebih besar."}
              </p>
            </div>
          </div>
          {currentPlan !== "PRO" && (
            <Link
              href="/checkout?plan=PRO"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              Upgrade Plan
            </Link>
          )}
        </div>
      </div>

      {/* Pricing Cards */}
      <div>
        <h2 className="mb-6 text-xl font-bold tracking-tight text-zinc-900">Pilih Plan</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => {
            const isCurrent = currentPlan === plan.id;
            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition-all hover:shadow-md ${
                  isCurrent ? "border-indigo-600 ring-1 ring-indigo-600" : "border-zinc-200"
                } ${plan.popular ? "md:-mt-4 md:mb-4" : ""}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                    MOST POPULAR
                  </div>
                )}
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-zinc-900">{plan.name}</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold tracking-tight text-zinc-900">{plan.price}</span>
                    <span className="text-sm text-zinc-500">/{plan.period}</span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-500">{plan.description}</p>
                </div>

                <ul className="mb-6 flex-1 space-y-3">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-zinc-700">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={isCurrent ? "#" : plan.href}
                  className={`flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                    isCurrent
                      ? "cursor-default bg-zinc-100 text-zinc-500"
                      : plan.popular
                      ? "bg-indigo-600 text-white hover:bg-indigo-700"
                      : "bg-zinc-900 text-white hover:bg-zinc-800"
                  }`}
                >
                  {isCurrent ? "Current Plan" : plan.cta}
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment History */}
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 p-6">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-zinc-500" />
            <h2 className="text-lg font-semibold text-zinc-900">Riwayat Pembayaran</h2>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-zinc-500">
              <tr>
                <th className="px-6 py-3 font-medium">Tanggal</th>
                <th className="px-6 py-3 font-medium">Plan</th>
                <th className="px-6 py-3 font-medium">Jumlah</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
                    Belum ada riwayat pembayaran.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.providerEventId} className="hover:bg-zinc-50">
                    <td className="px-6 py-4 text-zinc-900">
                      {p.createdAt.toLocaleDateString("id-ID", { dateStyle: "medium" })}
                    </td>
                    <td className="px-6 py-4 font-medium text-zinc-900">{p.plan}</td>
                    <td className="px-6 py-4 text-zinc-600">
                      {p.amount.toLocaleString("id-ID")} {p.currency.toUpperCase()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                        p.status === "PAID" 
                          ? "bg-emerald-100 text-emerald-700" 
                          : "bg-zinc-100 text-zinc-700"
                      }`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isDev && <DeveloperBillingTools userId={userId} />}
    </div>
  );
}
