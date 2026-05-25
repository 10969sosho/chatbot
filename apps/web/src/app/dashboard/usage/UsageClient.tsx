"use client";

import { AlertTriangle, BarChart3, Zap } from "lucide-react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface UsageClientProps {
  stats: {
    plan: string;
    used: number;
    limit: number;
    remaining: number;
    requestCount: number;
  };
  chartData: {
    date: string;
    tokens: number;
    requests: number;
  }[];
}

export function UsageClient({ stats, chartData }: UsageClientProps) {
  const usagePercentage = stats.limit > 0 ? (stats.used / stats.limit) * 100 : 0;
  const isWarning = usagePercentage >= 80;
  const isCritical = usagePercentage >= 95;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Plan Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
            <Zap className="h-4 w-4" />
            Current Plan
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-900">{stats.plan}</div>
          <div className="mt-1 text-xs text-zinc-500">Reset tiap bulan</div>
        </div>

        {/* Token Usage Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
            <BarChart3 className="h-4 w-4" />
            Token Terpakai
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-900">
            {stats.used.toLocaleString("id-ID")}
          </div>
          <div className="mt-1 h-1.5 w-full rounded-full bg-zinc-100">
            <div
              className={`h-1.5 rounded-full transition-all ${
                isCritical ? "bg-red-500" : isWarning ? "bg-amber-500" : "bg-indigo-500"
              }`}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Remaining Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
            Sisa Limit
          </div>
          <div className={`mt-2 text-2xl font-bold ${isCritical ? "text-red-600" : "text-zinc-900"}`}>
            {stats.remaining.toLocaleString("id-ID")}
          </div>
          <div className="mt-1 text-xs text-zinc-500">Tokens available</div>
        </div>

        {/* Requests Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
            Total Request
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-900">
            {stats.requestCount.toLocaleString("id-ID")}
          </div>
          <div className="mt-1 text-xs text-zinc-500">Periode ini</div>
        </div>
      </div>

      {/* Warning Banner */}
      {isWarning && (
        <div
          className={`flex items-center justify-between gap-4 rounded-xl border p-4 ${
            isCritical
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className={`mt-0.5 h-5 w-5 flex-shrink-0 ${isCritical ? "text-red-600" : "text-amber-600"}`} />
            <div>
              <p className="font-semibold">
                {isCritical ? "Limit Hampir Habis!" : "Usage Warning"}
              </p>
              <p className={`mt-1 text-sm ${isCritical ? "text-red-800" : "text-amber-800"}`}>
                Anda telah menggunakan {Math.round(usagePercentage)}% dari limit token bulanan Anda.
                {isCritical && " Chatbot mungkin akan berhenti menjawab segera."}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/billing"
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors ${
              isCritical ? "bg-red-600 hover:bg-red-700" : "bg-amber-600 hover:bg-amber-700"
            }`}
          >
            Upgrade Plan
          </Link>
        </div>
      )}

      {/* Chart Section */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h3 className="mb-6 text-lg font-semibold text-zinc-900">Aktivitas Token (7 Hari Terakhir)</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E4E7" />
              <XAxis 
                dataKey="date" 
                stroke="#71717A" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
                dy={10}
              />
              <YAxis 
                stroke="#71717A" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(value) => `${value / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "8px",
                  border: "1px solid #E4E4E7",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
                cursor={{ fill: "#F4F4F5" }}
              />
              <Bar 
                dataKey="tokens" 
                name="Tokens Used" 
                fill="#6366f1" 
                radius={[4, 4, 0, 0]} 
                barSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
