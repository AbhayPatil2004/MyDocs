"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Archive,
  Download,
  Ellipsis,
  Eye,
  FileImage,
  FileText,
  Heart,
  Pencil,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import DocumentEditModal from "@/components/documents/DocumentEditModal";
import PdfPreview from "@/components/documents/PdfPreviewLoader";

function formatSize(bytes = 0) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${bytes} B`;
}

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "Date unavailable";
}

export default function DocumentCard({ document, onChanged, onDeleted, viewMode = "grid" }) {
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const isImage = document.fileType === "Image" || document.fileType === "image";
  const fileUrl = `/api/documents/${document._id}/file`;
  const fileLabel = document.mimeType?.split("/")[1]?.replace("jpeg", "jpg").toUpperCase()
    || (isImage ? "IMAGE" : "PDF");
  const isList = viewMode === "list";

  async function toggleFavourite() {
    setBusy(true);
    try {
      const response = await fetch(`/api/documents/${document._id}/favourite`, { method: "PATCH" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update favourite");
      onChanged?.(data.document);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleArchived() {
    setBusy(true);
    try {
      const response = await fetch(`/api/documents/${document._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: !document.isArchived }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update archive status");
      toast.success(document.isArchived ? "Document restored" : "Document archived");
      onChanged?.(data.document);
      setMenuOpen(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeDocument() {
    setMenuOpen(false);
    if (!window.confirm(`Delete "${document.name}" permanently?`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/documents/${document._id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to delete document");
      toast.success("Document deleted");
      onDeleted?.(document._id);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <article className={`surface group relative min-w-0 overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${isList ? "flex items-stretch" : ""}`}>
        <div className={`relative overflow-hidden bg-[var(--preview-bg)] ${isList ? "h-32 w-36 shrink-0 sm:h-36 sm:w-48" : "h-44 w-full"}`}>
          <Link href={`/documents/${document._id}`} className="absolute inset-0 grid place-items-center" aria-label={`Preview ${document.name}`}>
            {isImage ? (
              <Image
                src={fileUrl}
                alt={document.name}
                fill
                unoptimized
                loading="lazy"
                sizes={isList ? "192px" : "(max-width: 640px) 100vw, 33vw"}
                className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="pdf-card-preview absolute inset-0">
                <PdfPreview src={fileUrl} mode="thumbnail" />
              </div>
            )}
          </Link>
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)]/95 px-2 py-1 text-[10px] font-semibold tracking-wide text-primary shadow-sm">
              {isImage ? <FileImage size={12} /> : <FileText size={12} />}
              {fileLabel}
            </span>
            <div className="flex items-center gap-1.5">
              {document.isArchived && <span className="rounded-lg border border-[var(--border)] bg-[var(--surface)]/95 px-2 py-1 text-[10px] font-medium text-secondary">Archived</span>}
              {document.isFavourite && <span className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface)]/95 text-rose-500 shadow-sm"><Heart size={14} fill="currentColor" /></span>}
            </div>
          </div>
          <div className="absolute right-3 top-12 flex translate-y-1 flex-col gap-1.5 opacity-0 transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <Link href={`/documents/${document._id}`} className="icon-button shadow-md" title="Preview document" aria-label="Preview document"><Eye size={15} /></Link>
            <a href={`${fileUrl}?download=1`} className="icon-button shadow-md" title="Download document" aria-label="Download document"><Download size={15} /></a>
            <button type="button" disabled={busy} onClick={toggleFavourite} className={`icon-button shadow-md ${document.isFavourite ? "text-rose-500" : ""}`} title={document.isFavourite ? "Remove favourite" : "Add to favourites"} aria-label={document.isFavourite ? "Remove from favourites" : "Add to favourites"}><Heart size={15} fill={document.isFavourite ? "currentColor" : "none"} /></button>
            <button type="button" disabled={busy} onClick={() => setEditOpen(true)} className="icon-button shadow-md" title="Edit document details" aria-label="Edit document details"><Pencil size={15} /></button>
          </div>
        </div>

        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Link href={`/documents/${document._id}`} title={document.name} className="block truncate text-sm font-semibold text-primary transition hover:text-[var(--accent)]">
                {document.name}
              </Link>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[var(--accent-soft)] px-2 py-1 text-[10px] font-medium text-[var(--accent)]">{document.category || "Other"}</span>
                <span className="text-xs text-secondary">{formatSize(document.fileSize)}</span>
              </div>
            </div>
            <div className="relative shrink-0">
              <button type="button" className="icon-button -mr-1 -mt-1" aria-label="More document actions" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><Ellipsis size={18} /></button>
              {menuOpen && (
                <div className="surface absolute right-0 top-9 z-20 w-48 rounded-xl p-1.5 shadow-xl">
                  <button type="button" onClick={() => { setEditOpen(true); setMenuOpen(false); }} className="menu-action"><Pencil size={15} />Edit details</button>
                  <button type="button" disabled={busy} onClick={toggleArchived} className="menu-action"><Archive size={15} />{document.isArchived ? "Restore document" : "Move to archive"}</button>
                  <a href={`${fileUrl}?download=1`} className="menu-action"><Download size={15} />Download file</a>
                  <button type="button" disabled={busy} onClick={removeDocument} className="menu-action text-secondary"><Trash2 size={15} />Delete permanently</button>
                </div>
              )}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-secondary">
            <span>{document.ownerName || "No issuer added"}</span>
            <span className="h-1 w-1 rounded-full bg-[var(--text-muted)]" />
            <span>{formatDate(document.createdAt)}</span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-subtle pt-3">
            <Link href={`/documents/${document._id}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"><Eye size={14} />Open preview</Link>
            <button type="button" disabled={busy} onClick={removeDocument} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-secondary transition hover:bg-[var(--surface-muted)] hover:text-primary disabled:opacity-50" title="Delete this document permanently">
              <Trash2 size={14} />Delete
            </button>
          </div>
        </div>
      </article>
      <DocumentEditModal
        key={document._id}
        document={document}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={(updated) => onChanged?.(updated)}
      />
    </>
  );
}
