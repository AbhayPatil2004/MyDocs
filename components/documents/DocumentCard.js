"use client";

import Link from "next/link";
import { Download, Eye, FileImage, FileText, Heart, Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

export default function DocumentCard({ document, onChanged, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const detailsHref = `/documents/${document._id}`;

  async function toggleFavourite() {
    setBusy(true);
    try {
      const response = await fetch(`/api/documents/${document._id}/favourite`, { method: "PATCH" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onChanged(data.document);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeDocument() {
    if (!window.confirm(`Delete "${document.name}"?`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/documents/${document._id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      toast.success("Document deleted");
      onDeleted(document._id);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  const size = document.fileSize >= 1024 * 1024
    ? `${(document.fileSize / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(document.fileSize / 1024))} KB`;

  return (
    <>
      <article className="overflow-hidden rounded-xl border border-[#273449] bg-[#161E2E] transition hover:-translate-y-0.5 hover:border-[#3B4962]">
        <Link href={detailsHref} className="grid h-36 w-full place-items-center bg-[#0B0F19]" aria-label={`View ${document.name}`}>
          {document.fileType === "Image" || document.fileType === "image" ? <FileImage className="text-[#818CF8]" size={44} /> : <FileText className="text-[#818CF8]" size={44} />}
        </Link>
        <div className="p-4">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="truncate font-medium" title={document.name}>{document.name}</h3>
            <button disabled={busy} onClick={toggleFavourite} aria-label="Toggle favourite" className={document.isFavourite ? "text-red-400" : "text-[#9CA3AF] hover:text-red-400"}>
              <Heart size={18} fill={document.isFavourite ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
            <span className="rounded-full bg-[#6366F1]/15 px-2 py-1 text-[#A5B4FC]">{document.category}</span>
            <span>{size}</span>
          </div>
          <p className="mt-3 text-xs text-[#6B7280]">{new Date(document.createdAt).toLocaleDateString()}</p>
          <div className="mt-4 flex gap-2">
            <Link href={detailsHref} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#273449] py-2 text-xs hover:bg-[#273449]"><Eye size={15} />View</Link>
            <a href={`/api/documents/${document._id}/file?download=1`} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#273449] py-2 text-xs hover:bg-[#273449]"><Download size={15} />Download</a>
            <button disabled={busy} onClick={removeDocument} aria-label="Delete" className="rounded-lg border border-[#273449] px-2.5 text-[#9CA3AF] hover:border-red-500/40 hover:text-red-400"><Trash2 size={15} /></button>
          </div>
        </div>
      </article>
    </>
  );
}
