"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Archive,
  ArrowLeft,
  Download,
  FileImage,
  FileText,
  Heart,
  Pencil,
  Plus,
  Minus,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DocumentEditModal from "@/components/documents/DocumentEditModal";
import PdfPreview from "@/components/documents/PdfPreviewLoader";

function formatSize(bytes = 0) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${bytes} B`;
}

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }) : "Not provided";
}

export default function DocumentDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [imageScale, setImageScale] = useState(1);

  useEffect(() => {
    let active = true;
    async function loadDocument() {
      try {
        const response = await fetch(`/api/documents/${id}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load document");
        if (active) setDocument(data.document);
      } catch (loadError) {
        if (active) {
          setError(loadError.message);
          toast.error(loadError.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDocument();
    return () => { active = false; };
  }, [id]);

  async function toggleFavourite() {
    setBusy(true);
    try {
      const response = await fetch(`/api/documents/${document._id}/favourite`, { method: "PATCH" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update favourite");
      setDocument(data.document);
    } catch (actionError) {
      toast.error(actionError.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleArchive() {
    setBusy(true);
    try {
      const response = await fetch(`/api/documents/${document._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: !document.isArchived }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update archive status");
      setDocument(data.document);
      toast.success(document.isArchived ? "Document restored" : "Document archived");
      router.push(document.isArchived ? "/documents" : "/archived");
    } catch (actionError) {
      toast.error(actionError.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="mx-auto max-w-5xl"><div className="surface h-[65vh] animate-pulse rounded-2xl" /></div>;
  }

  if (error || !document) {
    return (
      <section className="surface mx-auto max-w-3xl rounded-2xl p-8 text-center">
        <p className="text-sm text-secondary">{error || "Document not found"}</p>
        <Link href="/documents" className="button-primary mt-5"><ArrowLeft size={16} />Back to documents</Link>
      </section>
    );
  }

  const isImage = document.fileType === "Image" || document.fileType === "image";
  const fileUrl = `/api/documents/${document._id}/file`;
  const fileIcon = isImage ? <FileImage size={19} /> : <FileText size={19} />;

  return (
    <div className="mx-auto max-w-[1500px]">
      <Link href={document.isArchived ? "/archived" : "/documents"} className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-secondary transition hover:text-primary">
        <ArrowLeft size={15} />{document.isArchived ? "Back to archive" : "Back to documents"}
      </Link>
      <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">{fileIcon}</span>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-semibold tracking-tight text-primary sm:text-2xl">{document.name}</h1>
            <p className="mt-1 text-sm text-secondary">{document.category || "Other"} <span className="mx-1.5">·</span>{document.mimeType || document.fileType} <span className="mx-1.5">·</span>{formatSize(document.fileSize)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={busy} onClick={toggleFavourite} className="button-secondary" aria-label={document.isFavourite ? "Remove from favourites" : "Add to favourites"}>
            <Heart size={16} className={document.isFavourite ? "fill-rose-500 text-rose-500" : ""} />{document.isFavourite ? "Favourited" : "Favourite"}
          </button>
          <button type="button" onClick={() => setEditOpen(true)} className="button-secondary"><Pencil size={15} />Edit details</button>
          <button type="button" disabled={busy} onClick={toggleArchive} className="button-secondary"><Archive size={15} />{document.isArchived ? "Restore" : "Archive"}</button>
          <a href={`${fileUrl}?download=1`} className="button-primary"><Download size={16} />Download</a>
        </div>
      </header>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.65fr)]">
        <section className="surface overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-subtle px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2 text-sm font-medium text-primary">{fileIcon}<span>Document preview</span></div>
            <span className="text-xs text-secondary">{isImage ? "Original image" : "PDF document"}</span>
          </div>
          {isImage ? (
            <>
              <div className="flex items-center justify-end gap-2 border-b border-subtle px-4 py-2">
                <button type="button" className="icon-button" aria-label="Zoom out" disabled={imageScale <= 1} onClick={() => setImageScale((value) => Math.max(1, value - 0.25))}><Minus size={15} /></button>
                <span className="w-12 text-center text-xs text-secondary">{Math.round(imageScale * 100)}%</span>
                <button type="button" className="icon-button" aria-label="Zoom in" disabled={imageScale >= 2} onClick={() => setImageScale((value) => Math.min(2, value + 0.25))}><Plus size={15} /></button>
              </div>
              <div className="grid h-[65vh] min-h-[360px] place-items-center overflow-auto bg-[var(--preview-bg)] p-4 sm:p-8">
                <div className="relative h-full w-full">
                  <Image
                    src={fileUrl}
                    alt={document.name}
                    fill
                    unoptimized
                    sizes="(max-width: 1280px) 100vw, 70vw"
                    className="object-contain transition-transform duration-200"
                    style={{ transform: `scale(${imageScale})` }}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="h-[70vh] min-h-[420px]">
              <PdfPreview src={fileUrl} mode="viewer" />
            </div>
          )}
        </section>

        <aside className="surface rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-semibold text-primary">Document information</h2>
          <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
            {[
              ["Original filename", document.originalName || "Not provided"],
              ["File type", document.mimeType || document.fileType],
              ["File size", formatSize(document.fileSize)],
              ["Owner / issuer", document.ownerName || "Not provided"],
              ["Document date", formatDate(document.documentDate)],
              ["Uploaded", formatDate(document.createdAt)],
            ].map(([label, value]) => (
              <div key={label} className="py-3">
                <dt className="text-xs text-secondary">{label}</dt>
                <dd className="mt-1 break-words text-sm text-primary">{value}</dd>
              </div>
            ))}
            <div className="py-3">
              <dt className="text-xs text-secondary">Description</dt>
              <dd className="mt-1 whitespace-pre-wrap text-sm text-primary">{document.description || "No description added"}</dd>
            </div>
            <div className="py-3">
              <dt className="text-xs text-secondary">Notes</dt>
              <dd className="mt-1 whitespace-pre-wrap text-sm text-primary">{document.notes || "No notes added"}</dd>
            </div>
            {document.tags?.length > 0 && <div className="py-3"><dt className="text-xs text-secondary">Tags</dt><dd className="mt-2 flex flex-wrap gap-1.5">{document.tags.map((tag) => <span key={tag} className="rounded-md border border-subtle px-2 py-1 text-[10px] text-secondary">#{tag}</span>)}</dd></div>}
          </dl>
        </aside>
      </div>
      <DocumentEditModal
        key={document._id}
        document={document}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={setDocument}
      />
    </div>
  );
}
