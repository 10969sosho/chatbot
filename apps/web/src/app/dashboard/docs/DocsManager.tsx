"use client";

import { AlertCircle, CheckCircle, FileText, Info, Loader2, MoreVertical, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteDoc, toggleDoc, uploadDoc } from "@/app/dashboard/docs/actions";

interface Doc {
  id: string;
  filename: string;
  mimeType: string;
  active: boolean;
  createdAt: string; // Serialized date
}

export function DocsManager({ docs }: { docs: Doc[] }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      await handleUpload(file);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await handleUpload(e.target.files[0]);
    }
    // Reset input so same file can be selected again if needed
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUpload = async (file: File) => {
    if (uploading) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await uploadDoc(formData);
      if (!res.ok) {
        toast.error(res.error || "Gagal mengupload dokumen");
      } else {
        toast.success("Dokumen berhasil diupload & diproses!");
      }
    } catch (e) {
      toast.error("Terjadi kesalahan saat upload");
    } finally {
      setUploading(false);
    }
  };

  const handleToggle = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      const res = await toggleDoc(createFormData({ id, active: (!currentStatus).toString() }));
      if (!res.ok) {
        toast.error(res.error || "Gagal mengubah status");
      } else {
        toast.success(currentStatus ? "Dokumen dinonaktifkan" : "Dokumen diaktifkan");
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Yakin ingin menghapus dokumen ini?")) return;
    
    startTransition(async () => {
      const res = await deleteDoc(createFormData({ id }));
      if (!res.ok) {
        toast.error(res.error || "Gagal menghapus dokumen");
      } else {
        toast.success("Dokumen dihapus");
      }
    });
  };

  // Helper to create FormData from object
  const createFormData = (data: Record<string, string>) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => fd.append(k, v));
    return fd;
  };

  return (
    <div className="space-y-8">
      {/* Upload Section */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-zinc-900">Upload Dokumen</h2>
          <p className="text-sm text-zinc-500">
            Support PDF, TXT, MD (Max 10MB). Dokumen akan otomatis diproses untuk embedding.
          </p>
        </div>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all ${
            isDragging
              ? "border-indigo-500 bg-indigo-50"
              : uploading
              ? "border-zinc-200 bg-zinc-50 opacity-70"
              : "border-zinc-300 bg-zinc-50 hover:border-indigo-400 hover:bg-zinc-100"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
            onChange={handleFileSelect}
            disabled={uploading}
          />
          
          {uploading ? (
            <div className="flex flex-col items-center gap-3 text-zinc-600">
              <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
              <div className="text-center">
                <p className="font-semibold text-zinc-900">Processing embedding...</p>
                <p className="text-xs">Mohon tunggu sebentar, sedang membaca dokumen Anda.</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 text-zinc-500">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-zinc-200">
                <UploadCloud className="h-6 w-6 text-zinc-400" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-zinc-900">
                  <span className="text-indigo-600 hover:underline">Klik untuk upload</span> atau drag & drop
                </p>
                <p className="text-xs">PDF, TXT, atau Markdown</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Docs List */}
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 p-6">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-zinc-900">Knowledge Base</h2>
            <div className="flex h-5 items-center justify-center rounded-full bg-zinc-100 px-2 text-xs font-medium text-zinc-600">
              {docs.length}
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Info className="h-3.5 w-3.5" />
            Chatbot hanya menjawab dari dokumen yang <span className="font-medium text-emerald-600">ACTIVE</span>
          </div>
        </div>

        {docs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-50">
              <FileText className="h-6 w-6 text-zinc-300" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-zinc-900">Belum ada dokumen</h3>
            <p className="mt-1 max-w-sm text-sm text-zinc-500">
              Upload dokumen pertama Anda untuk mulai melatih chatbot.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {docs.map((doc) => (
              <div key={doc.id} className="flex flex-col gap-4 p-4 transition-colors hover:bg-zinc-50 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-4">
                  <div className={`mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border ${doc.active ? "border-emerald-100 bg-emerald-50 text-emerald-600" : "border-zinc-200 bg-white text-zinc-400"}`}>
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 line-clamp-1 break-all">{doc.filename}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span className="uppercase">{doc.mimeType.split("/").pop()?.replace("plain", "txt")}</span>
                      <span>•</span>
                      <span>{doc.createdAt}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center gap-2">
                    {doc.active ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        <CheckCircle className="h-3 w-3" />
                        ACTIVE
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600">
                        <AlertCircle className="h-3 w-3" />
                        INACTIVE
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 border-l border-zinc-200 pl-3">
                    <button
                      disabled={pending}
                      onClick={() => handleToggle(doc.id, doc.active)}
                      className={`rounded-lg p-2 transition-colors ${doc.active ? "text-zinc-400 hover:text-amber-600 hover:bg-amber-50" : "text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50"}`}
                      title={doc.active ? "Nonaktifkan dokumen" : "Aktifkan dokumen"}
                    >
                      <div className="text-xs font-medium">
                        {doc.active ? "Disable" : "Enable"}
                      </div>
                    </button>
                    <button
                      disabled={pending}
                      onClick={() => handleDelete(doc.id)}
                      className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Hapus dokumen permanent"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
