"use client";

import clsx from "clsx";
import { CheckCircle, Clock, ShieldAlert, XCircle } from "lucide-react";
import { useState } from "react";

type Log = {
  id: string;
  createdAt: Date;
  status: string;
  reason: string | null;
  domain: string;
  latencyMs: number;
  tokensUsed: number;
  message: string;
};

export function LogsClient({ logs }: { logs: Log[] }) {
  const [filter, setFilter] = useState<"ALL" | "SUCCESS" | "BLOCKED" | "ERROR">("ALL");

  const filteredLogs = logs.filter((log) => {
    if (filter === "ALL") return true;
    return log.status === filter;
  });

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
          {(["ALL", "SUCCESS", "BLOCKED", "ERROR"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                filter === f
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:bg-zinc-200/50 hover:text-zinc-700",
              )}
            >
              {f === "ALL" ? "Semua" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50/50 text-xs font-semibold uppercase text-zinc-500">
              <tr>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Waktu</th>
                <th className="px-6 py-4">Domain</th>
                <th className="px-6 py-4">Latency</th>
                <th className="px-6 py-4">Tokens</th>
                <th className="px-6 py-4">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100">
                        <Clock className="h-6 w-6 text-zinc-400" />
                      </div>
                      <p className="font-medium text-zinc-900">Belum ada aktivitas chatbot</p>
                      <p className="text-sm text-zinc-500">
                        {filter === "ALL"
                          ? "Request akan muncul di sini setelah chatbot digunakan."
                          : `Tidak ada log dengan status ${filter}.`}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="group hover:bg-zinc-50 even:bg-zinc-50/50">
                    <td className="px-6 py-4">
                      <StatusBadge status={log.status} reason={log.reason} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-zinc-500">
                      {new Date(log.createdAt).toLocaleString("id-ID", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-zinc-700">{log.domain}</td>
                    <td className="px-6 py-4 text-zinc-600">{log.latencyMs}ms</td>
                    <td className="px-6 py-4 text-zinc-600">{log.tokensUsed}</td>
                    <td className="px-6 py-4 max-w-[300px]">
                      <p className="truncate text-zinc-600" title={log.message}>
                        {log.message}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status, reason }: { status: string; reason: string | null }) {
  if (status === "SUCCESS") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
        <CheckCircle className="h-3.5 w-3.5" />
        Success
      </span>
    );
  }
  if (status === "BLOCKED") {
    return (
      <div className="flex flex-col items-start gap-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
          <ShieldAlert className="h-3.5 w-3.5" />
          Blocked
        </span>
        {reason && <span className="px-1 text-[10px] text-amber-600">{reason}</span>}
      </div>
    );
  }
  if (status === "ERROR") {
    return (
      <div className="flex flex-col items-start gap-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
          <XCircle className="h-3.5 w-3.5" />
          Error
        </span>
        {reason && <span className="px-1 text-[10px] text-red-600">{reason}</span>}
      </div>
    );
  }
  return <span className="text-xs text-zinc-500">{status}</span>;
}
