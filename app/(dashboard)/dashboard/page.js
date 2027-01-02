"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Archive,
  ArrowUpRight,
  BriefcaseBusiness,
  FileImage,
  FileText,
  Folder,
  Heart,
  Home,
  Landmark,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import UploadModal from "@/components/documents/UploadModal";
import DocumentCard from "@/components/documents/DocumentCard";
import DocumentEmptyState from "@/components/documents/DocumentEmptyState";
import toast from "react-hot-toast";

const storageReferenceBytes = 5 * 1024 * 1024 * 1024;
const categoryIcons = [FileText, ShieldCheck, BriefcaseBusiness, Landmark, Home, Stethoscope, Folder];

function formatSize(bytes = 0) {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${bytes} B`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ limit: "8", search, summary: "true" });
    fetch(`/api/documents?${params}`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load your dashboard");
        return data;
      })
      .then((data) => {
        if (!active) return;
        setDocuments(data.documents);
        setSummary(data.summary);
      })
      .catch((error) => { if (active) toast.error(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refreshKey, search]);

  function updateDocument(updated) {
    setDocuments((current) => updated.isArchived
      ? current.filter((item) => item._id !== updated._id)
      : current.map((item) => item._id === updated._id ? updated : item));
    setRefreshKey((current) => current + 1);
  }

  function deleteDocument(id) {
    setDocuments((current) => current.filter((item) => item._id !== id));
    setRefreshKey((current) => current + 1);
  }

  const storageUsed = summary?.storageUsed || 0;
  const usagePercent = Math.min((storageUsed / storageReferenceBytes) * 100, 100);
  const stats = [
    { label: "Active documents", value: summary?.totalDocuments || 0, icon: Archive },
    { label: "Favourites", value: summary?.favouriteDocuments || 0, icon: Heart },
    { label: "Storage used", value: formatSize(storageUsed), icon: FileText },
    { label: "Archived", value: summary?.archivedDocuments || 0, icon: Folder },
  ];

  return (
    <div className="mx-auto max-w-[1500px]">
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-secondary">Your personal workspace</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-primary sm:text-3xl">Good to see you, {user?.name?.split(" ")[0] || "there"}.</h1>
          <p className="mt-2 text-sm text-secondary">Everything important, right where it belongs.</p>
        </div>
        <button onClick={() => setUploadOpen(true)} className="button-primary self-start sm:self-auto"><Plus size={17} />Add a document</button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="surface rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]"><Icon size={17} /></span>
              <span className="text-xl font-semibold tracking-tight text-primary">{value}</span>
            </div>
            <p className="mt-4 text-xs text-secondary">{label}</p>
          </article>
        ))}
      </section>

      <section className="surface mt-4 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Storage usage</p>
            <p className="mt-1 text-xs text-secondary">Your files use <span className="font-medium text-primary">{formatSize(storageUsed)}</span></p>
          </div>
          <p className="text-[11px] text-secondary">Visual guide only · 5 GB reference, not an account quota</p>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]" role="progressbar" aria-label="Storage usage against a 5 GB visual reference" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(usagePercent)}>
          <div className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-500" style={{ width: `${usagePercent}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-secondary"><span>0</span><span>5 GB reference</span></div>
      </section>

      <section className="mt-9">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-primary">Recently uploaded</h2>
            <p className="mt-1 text-xs text-secondary">Your latest additions to the vault.</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={15} />
              <input value={search} onChange={(event) => { setLoading(true); setSearch(event.target.value); }} placeholder="Search your documents" className="input-control py-2 pl-9 text-sm" aria-label="Search recent documents" />
            </label>
            <Link href="/documents" className="hidden items-center gap-1 whitespace-nowrap text-xs font-medium text-[var(--accent)] hover:underline sm:flex">View library <ArrowUpRight size={14} /></Link>
          </div>
        </div>
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => <div key={index} className="surface h-[310px] animate-pulse rounded-2xl" />)}
          </div>
        ) : documents.length === 0 ? (
          <DocumentEmptyState
            title={search ? "No matching documents" : "Your vault is ready"}
            description={search ? "Try another name, issuer, or category." : "Upload your first document and it will show up here."}
            onUpload={!search ? () => setUploadOpen(true) : undefined}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {documents.slice(0, 4).map((document) => (
              <DocumentCard
                key={document._id}
                document={document}
                onChanged={updateDocument}
                onDeleted={deleteDocument}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-9 grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
        <div className="surface rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-primary">Browse by category</h2>
              <p className="mt-1 text-xs text-secondary">Jump straight to a collection.</p>
            </div>
            <Link href="/categories" className="text-xs font-medium text-[var(--accent)] hover:underline">All categories</Link>
          </div>
          {summary?.categoryCounts?.length ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {summary.categoryCounts.slice(0, 6).map(({ category, count }, index) => {
                const Icon = categoryIcons[index % categoryIcons.length];
                return (
                  <Link key={category} href={`/documents?category=${encodeURIComponent(category)}`} className="flex items-center gap-3 rounded-xl border border-subtle p-3 transition hover:bg-[var(--surface-muted)]">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]"><Icon size={15} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-primary">{category}</span><span className="text-[10px] text-secondary">{count} files</span></span>
                  </Link>
                );
              })}
            </div>
          ) : <p className="rounded-xl bg-[var(--surface-muted)] px-4 py-8 text-center text-xs text-secondary">Categories appear here as documents are added.</p>}
        </div>

        <div className="surface rounded-2xl p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-primary">Recent activity</h2>
            <p className="mt-1 text-xs text-secondary">A short trail of your latest uploads.</p>
          </div>
          {documents.length > 0 ? (
            <div className="space-y-4">
              {documents.slice(0, 4).map((document) => {
                const Icon = document.fileType === "Image" ? FileImage : FileText;
                return (
                  <Link key={document._id} href={`/documents/${document._id}`} className="flex items-start gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--surface-muted)] text-secondary"><Icon size={15} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-primary">Added {document.name}</span><span className="mt-1 block text-[10px] text-secondary">{formatDate(document.createdAt)} · {document.category || "Other"}</span></span>
                  </Link>
                );
              })}
            </div>
          ) : <p className="text-xs text-secondary">Your recent uploads will appear here.</p>}
        </div>
      </section>
      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(document) => { setDocuments((current) => [document, ...current]); setRefreshKey((current) => current + 1); }}
      />
    </div>
  );
}
