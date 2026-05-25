"use client";

import { Building2, Globe, Mail, Save, ShieldCheck, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { updateProfile } from "@/app/dashboard/profile/actions";

export function ProfileForm(props: {
  userId: string;
  defaultName: string;
  defaultCompany: string;
  defaultWebsiteDomain: string;
  email: string;
  status: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(props.defaultName);
  const [company, setCompany] = useState(props.defaultCompany);
  const [websiteDomain, setWebsiteDomain] = useState(props.defaultWebsiteDomain);
  const [pending, startTransition] = useTransition();
  const [isDirty, setIsDirty] = useState(false);

  // Check for changes
  useEffect(() => {
    const isChanged =
      name !== props.defaultName ||
      company !== props.defaultCompany ||
      websiteDomain !== props.defaultWebsiteDomain;
    setIsDirty(isChanged);
  }, [name, company, websiteDomain, props.defaultName, props.defaultCompany, props.defaultWebsiteDomain]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty) return;

    startTransition(async () => {
      const res = await updateProfile({ userId: props.userId, name, company, websiteDomain });
      if (!res.ok) {
        toast.error(res.error || "Gagal menyimpan profil.");
        return;
      }
      toast.success("Profil berhasil diperbarui!");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Card 1: Account Info */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-6 py-4 bg-zinc-50/50">
          <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
            <User className="h-4 w-4 text-zinc-500" />
            Informasi Akun
          </h2>
        </div>
        <div className="p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  value={props.email}
                  disabled
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm text-zinc-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Status Plan
              </label>
              <div className="relative">
                <ShieldCheck className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  value={props.status}
                  disabled
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm font-medium text-zinc-700 uppercase cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">Perusahaan</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Nama Perusahaan"
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Website Settings */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-6 py-4 bg-zinc-50/50">
          <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
            <Globe className="h-4 w-4 text-zinc-500" />
            Konfigurasi Website
          </h2>
        </div>
        <div className="p-6">
          <div className="max-w-xl space-y-2">
            <label className="text-sm font-medium text-zinc-700">Domain Utama</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Globe className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  value={websiteDomain}
                  onChange={(e) => setWebsiteDomain(e.target.value)}
                  placeholder="example.com"
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
            <p className="text-xs text-zinc-500">
              Domain ini digunakan sebagai default whitelist jika API Key tidak memiliki konfigurasi
              khusus.
            </p>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-end pt-4">
        <button
          type="submit"
          disabled={!isDirty || pending}
          className="flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-8 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none"
        >
          {pending ? (
            "Menyimpan..."
          ) : (
            <>
              <Save className="h-4 w-4" /> Simpan Perubahan
            </>
          )}
        </button>
      </div>
    </form>
  );
}
