"use client";

import { AlertTriangle, CheckCircle, Copy, RefreshCw, ShieldAlert, Trash2 } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { revokeApiKey, rotateApiKey, updateApiKeyDomains } from "@/app/dashboard/api-key/actions";

export function ApiKeyManager(props: {
  userId: string;
  activeApiKey:
    | {
        id: string;
        label: string | null;
        allowedDomains: string[];
        createdAt: string;
        lastUsedAt: string | null;
      }
    | null;
}) {
  const [pending, startTransition] = useTransition();
  const [label, setLabel] = useState("");
  const [plaintext, setPlaintext] = useState<string | null>(null);
  const [domainsText, setDomainsText] = useState(
    (props.activeApiKey?.allowedDomains ?? []).join("\n"),
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const domains = useMemo(() => {
    return Array.from(
      new Set(
        domainsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    );
  }, [domainsText]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      {/* Warning Banner */}
      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
        <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
        <div className="text-sm">
          <p className="font-semibold">API Key bersifat rahasia</p>
          <p className="mt-1 text-amber-800">
            Jangan bagikan key ini ke publik atau client-side code yang terekspos.
            Key ini memberikan akses penuh ke chatbot Anda.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Konfigurasi API Key</h2>
              <p className="text-sm text-zinc-500">
                Kelola akses API key untuk aplikasi Anda.
              </p>
            </div>
            {props.activeApiKey ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle className="h-3.5 w-3.5" />
                ACTIVE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">
                INACTIVE
              </span>
            )}
          </div>
        </div>

        <div className="p-6">
          {/* Action Buttons */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex-1">
               <label className="mb-2 block text-sm font-medium text-zinc-700">
                Label Key
              </label>
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Contoh: Production Server"
                className="h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            
            <div className="flex items-end gap-2 pt-1">
              <button
                disabled={pending}
                type="button"
                onClick={() => {
                  setError(null);
                  setPlaintext(null);
                  setSaved(false);
                  startTransition(async () => {
                    const res = await rotateApiKey({ userId: props.userId, label });
                    if (!res.ok) {
                      setError(res.error);
                      return;
                    }
                    setPlaintext(res.apiKey);
                    toast.success("API Key berhasil digenerate!");
                  });
                }}
                className={`flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition-colors disabled:opacity-50 ${
                  props.activeApiKey
                    ? "bg-amber-500 hover:bg-amber-600"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {props.activeApiKey ? (
                  <>
                    <RefreshCw className="h-4 w-4" /> Regenerate
                  </>
                ) : (
                  "Generate New Key"
                )}
              </button>

              {props.activeApiKey && (
                <button
                  disabled={pending}
                  type="button"
                  onClick={() => {
                    if (!confirm("Yakin ingin mencabut API Key ini? Aplikasi Anda akan berhenti bekerja.")) return;
                    setError(null);
                    setPlaintext(null);
                    setSaved(false);
                    startTransition(async () => {
                      const res = await revokeApiKey({ userId: props.userId, apiKeyId: props.activeApiKey!.id });
                      if (!res.ok) {
                        setError(res.error);
                        return;
                      }
                      window.location.reload();
                    });
                  }}
                  className="flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" /> Revoke
                </button>
              )}
            </div>
          </div>

          {/* New Key Display */}
          {plaintext && (
            <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-emerald-900">API Key Baru Anda</h3>
                <button
                   onClick={() => copyToClipboard(plaintext)}
                   className="flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
              <div className="mt-2 break-all rounded border border-emerald-200 bg-white p-3 font-mono text-sm text-emerald-800 shadow-sm">
                {plaintext}
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
                <ShieldAlert className="h-3.5 w-3.5" />
                Simpan sekarang. Key ini tidak akan ditampilkan lagi.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Domain Whitelist */}
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 p-6">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">Domain Whitelist</h2>
            <p className="text-sm text-zinc-500">
              Batasi akses API hanya dari domain tertentu.
            </p>
          </div>
          <button
            type="button"
            disabled={pending || !props.activeApiKey}
            onClick={() => {
              setError(null);
              setSaved(false);
              startTransition(async () => {
                const res = await updateApiKeyDomains({
                  userId: props.userId,
                  apiKeyId: props.activeApiKey!.id,
                  allowedDomains: domains,
                });
                if (!res.ok) {
                  setError(res.error);
                  return;
                }
                setSaved(true);
                toast.success("Domain whitelist berhasil disimpan!");
              });
            }}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            {pending ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>

        <div className="p-6">
          <label className="mb-2 block text-sm font-medium text-zinc-700">
            Daftar Domain (Satu per baris)
          </label>
          <textarea
            value={domainsText}
            onChange={(e) => setDomainsText(e.target.value)}
            className="min-h-[150px] w-full rounded-lg border border-zinc-200 bg-zinc-50 p-4 font-mono text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
            placeholder={`example.com\nwww.example.com\nlocalhost:3000`}
            disabled={!props.activeApiKey}
            spellCheck={false}
          />
          <p className="mt-2 text-xs text-zinc-500">
            Kosongkan untuk mengizinkan semua domain (tidak disarankan untuk production).
          </p>
          
          {saved && (
             <div className="mt-3 flex items-center gap-2 text-sm text-emerald-600">
               <CheckCircle className="h-4 w-4" /> Perubahan tersimpan
             </div>
          )}
          
          {props.activeApiKey?.lastUsedAt && (
            <div className="mt-4 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
              Terakhir digunakan: {props.activeApiKey.lastUsedAt}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

