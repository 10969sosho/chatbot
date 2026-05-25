"use client";

import { Check, CheckCircle, Copy, ExternalLink, Globe, Key, Terminal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { rotateApiKey } from "@/app/dashboard/api-key/actions";

export function IntegrationClient(props: {
  userId: string;
  defaultDomain: string;
  hasActiveKey: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [domain, setDomain] = useState(props.defaultDomain);

  const scriptTag = useMemo(() => {
    const origin = typeof window === "undefined" ? "" : window.location.origin;
    const src = origin ? `${origin}/embed/v1.js` : "/embed/v1.js";
    const key = apiKey ?? (props.hasActiveKey ? "YOUR_API_KEY" : "PASTE_API_KEY");
    const dom = domain || "example.com";
    return `<script 
  src="${src}" 
  data-api-key="${key}" 
  data-domain="${dom}"
  defer
></script>`;
  }, [apiKey, domain, props.hasActiveKey]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(scriptTag);
    toast.success("Script copied to clipboard!");
  };

  return (
    <div className="space-y-8">
      {/* Intro */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-zinc-900">Integrasi Chatbot</h1>
        <p className="mt-2 text-zinc-600">
          Pasang chatbot di website Anda dalam kurang dari 2 menit. Ikuti langkah-langkah di bawah ini.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Steps Column */}
        <div className="space-y-8 lg:col-span-2">
          
          {/* Step 1: Configuration */}
          <div className="relative pl-8">
            <div className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
              1
            </div>
            <div className="border-l-2 border-indigo-100 pl-8 pb-8">
              <h3 className="text-lg font-semibold text-zinc-900">Konfigurasi Script</h3>
              <p className="mb-6 text-sm text-zinc-500">Sesuaikan script dengan domain website Anda.</p>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-700">Domain Website</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                    <input
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      className="h-10 w-full rounded-lg border border-zinc-200 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      placeholder="example.com"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-700">API Key</label>
                  {apiKey ? (
                    <div className="flex h-10 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm text-emerald-700">
                      <CheckCircle className="h-4 w-4" /> Key Generated
                    </div>
                  ) : props.hasActiveKey ? (
                    <div className="flex h-10 items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-600">
                      <span className="flex items-center gap-2">
                        <Key className="h-4 w-4" /> Menggunakan Active Key
                      </span>
                      <Link href="/dashboard/api-key" className="text-indigo-600 hover:underline">
                        Manage
                      </Link>
                    </div>
                  ) : (
                    <button
                      disabled={pending}
                      onClick={() => {
                        startTransition(async () => {
                          const res = await rotateApiKey({ userId: props.userId, label: "integration" });
                          if (!res.ok) return;
                          setApiKey(res.apiKey);
                          toast.success("API Key berhasil digenerate");
                        });
                      }}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      Generate New Key
                    </button>
                  )}
                </div>
              </div>

              {props.hasActiveKey && !apiKey && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  <span className="mt-0.5">⚠️</span>
                  <p>
                    Script di bawah menggunakan placeholder <code>YOUR_API_KEY</code>. 
                    Silakan ganti dengan API Key Anda dari menu <Link href="/dashboard/api-key" className="underline">API Key</Link>, 
                    atau klik "Generate New Key" jika belum punya.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Copy Script */}
          <div className="relative pl-8">
            <div className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
              2
            </div>
            <div className="border-l-2 border-indigo-100 pl-8 pb-8">
              <h3 className="text-lg font-semibold text-zinc-900">Pasang Script</h3>
              <p className="mb-4 text-sm text-zinc-500">
                Copy code di bawah dan paste tepat sebelum tag penutup <code>&lt;/body&gt;</code> di website Anda.
              </p>

              <div className="group relative overflow-hidden rounded-xl bg-zinc-900 shadow-lg">
                <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-2">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Terminal className="h-3.5 w-3.5" />
                    HTML
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-1.5 rounded bg-white/10 px-2 py-1 text-xs font-medium text-zinc-300 hover:bg-white/20 hover:text-white"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy Code
                  </button>
                </div>
                <div className="overflow-x-auto p-4">
                  <pre className="font-mono text-sm leading-relaxed text-zinc-100">
                    <code>{scriptTag}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Test */}
          <div className="relative pl-8">
            <div className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
              3
            </div>
            <div className="pl-8">
              <h3 className="text-lg font-semibold text-zinc-900">Test Integrasi</h3>
              <p className="mb-4 text-sm text-zinc-500">
                Pastikan chatbot muncul dan dapat menjawab pertanyaan.
              </p>
              
              <div className="flex flex-col gap-4 sm:flex-row">
                <a
                  href="/test-embed.html" // Assuming this exists or will exist? The user said "Preview Mode : Buka test-embed.html"
                  target="_blank"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 text-sm font-semibold text-zinc-900 hover:bg-zinc-200"
                >
                  <ExternalLink className="h-4 w-4" /> Open Preview Page
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Sidebar Help */}
        <div className="space-y-6">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-6">
            <h3 className="font-semibold text-indigo-900">Butuh Bantuan?</h3>
            <p className="mt-2 text-sm text-indigo-700">
              Jika Anda mengalami kesulitan memasang script, tim support kami siap membantu.
            </p>
            <button className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-800">
              Hubungi Support &rarr;
            </button>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h3 className="font-semibold text-zinc-900">Platform Guides</h3>
            <ul className="mt-4 space-y-3 text-sm text-zinc-600">
              <li className="flex items-center gap-2 hover:text-indigo-600 cursor-pointer">
                <div className="h-1.5 w-1.5 rounded-full bg-zinc-300" /> WordPress
              </li>
              <li className="flex items-center gap-2 hover:text-indigo-600 cursor-pointer">
                <div className="h-1.5 w-1.5 rounded-full bg-zinc-300" /> Next.js / React
              </li>
              <li className="flex items-center gap-2 hover:text-indigo-600 cursor-pointer">
                <div className="h-1.5 w-1.5 rounded-full bg-zinc-300" /> Shopify
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
