"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, FileImage, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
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
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) {
    return <p className="py-16 text-center text-sm text-[#9CA3AF]">Loading document...</p>;
  }

  if (error || !document) {
    return (
      <section className="mx-auto max-w-3xl rounded-xl border border-[#273449] bg-[#161E2E] p-6 text-center">
        <p className="text-[#9CA3AF]">{error || "Document not found"}</p>
        <Link href="/documents" className="mt-4 inline-flex items-center gap-2 text-sm text-[#A5B4FC]">
          <ArrowLeft size={16} /> Back to documents
        </Link>
      </section>
    );
  }

  const isImage = document.fileType === "Image" || document.fileType === "image";
  const fileUrl = `/api/documents/${document._id}/file`;

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/documents" className="mb-6 inline-flex items-center gap-2 text-sm text-[#9CA3AF] transition hover:text-white">
        <ArrowLeft size={16} /> All documents
      </Link>

      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[#6366F1]/15 p-3 text-[#A5B4FC]">
            {isImage ? <FileImage size={24} /> : <FileText size={24} />}
          </div>
          <div>
            <h1 className="break-words text-2xl font-semibold sm:text-3xl">{document.name}</h1>
            <p className="mt-2 text-sm text-[#9CA3AF]">{document.category || "Other"}</p>
          </div>
        </div>
        <a
          href={`${fileUrl}?download=1`}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2.5 text-sm font-medium transition hover:bg-[#5457d8]"
        >
          <Download size={17} /> Download
        </a>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
        <section className="overflow-hidden rounded-xl border border-[#273449] bg-[#111827]">
          <h2 className="border-b border-[#273449] px-4 py-3 text-sm font-medium">Document preview</h2>
          <div className="grid min-h-[360px] place-items-center bg-[#0B0F19] p-3 sm:min-h-[560px]">
            {isImage ? (
              <Image src={fileUrl} alt={document.name} width={1600} height={1200} unoptimized className="max-h-[75vh] max-w-full rounded-lg object-contain" />
            ) : (
              <iframe title={`Preview of ${document.name}`} src={fileUrl} className="h-[70vh] min-h-[360px] w-full rounded-lg bg-white" />
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[#273449] bg-[#161E2E] p-5">
          <h2 className="mb-4 text-lg font-semibold">Document details</h2>
          <dl className="divide-y divide-[#273449] text-sm">
            <div className="py-3">
              <dt className="text-[#9CA3AF]">Original filename</dt>
              <dd className="mt-1 break-all text-white">{document.originalName}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[#9CA3AF]">File type</dt>
              <dd className="mt-1 text-white">{document.mimeType || document.fileType}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[#9CA3AF]">File size</dt>
              <dd className="mt-1 text-white">{formatSize(document.fileSize || 0)}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[#9CA3AF]">Issuer / owner</dt>
              <dd className="mt-1 text-white">{document.ownerName || document.issuer || "Not provided"}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[#9CA3AF]">Document date</dt>
              <dd className="mt-1 text-white">{formatDate(document.documentDate)}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[#9CA3AF]">Uploaded</dt>
              <dd className="mt-1 text-white">{formatDate(document.createdAt)}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[#9CA3AF]">Description</dt>
              <dd className="mt-1 whitespace-pre-wrap text-white">{document.description || "No description"}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[#9CA3AF]">Notes</dt>
              <dd className="mt-1 whitespace-pre-wrap text-white">{document.notes || "No notes"}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
