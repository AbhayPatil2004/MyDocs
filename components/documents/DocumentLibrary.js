"use client";

import { useEffect, useState } from "react";
import { Grid2X2, List, Plus, Search, SlidersHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import DocumentCard from "@/components/documents/DocumentCard";
import DocumentEmptyState from "@/components/documents/DocumentEmptyState";
import UploadModal from "@/components/documents/UploadModal";

function DocumentSkeleton({ viewMode }) {
  return (
    <div className={`surface animate-pulse overflow-hidden rounded-2xl ${viewMode === "list" ? "flex h-36" : ""}`}>
      <div className={`bg-[var(--surface-muted)] ${viewMode === "list" ? "w-40 shrink-0" : "h-44"}`} />
      <div className="flex-1 space-y-3 p-5">
        <div className="h-4 w-2/3 rounded bg-[var(--surface-muted)]" />
        <div className="h-3 w-1/2 rounded bg-[var(--surface-muted)]" />
        <div className="h-3 w-1/3 rounded bg-[var(--surface-muted)]" />
      </div>
    </div>
  );
}

export default function DocumentLibrary({
  title = "All documents",
  description = "A considered home for everything you need to keep.",
  archived = false,
  favourite = false,
  defaultSort = "newest",
  showUpload = true,
  initialCategory = "All",
}) {
  const [documents, setDocuments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [fileType, setFileType] = useState("All");
  const [sort, setSort] = useState(defaultSort);
  const [viewMode, setViewMode] = useState("grid");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      search,
      category,
      sort,
      limit: "100",
      summary: "true",
    });
    if (fileType !== "All") params.set("type", fileType);
    if (archived) params.set("archived", "true");
    if (favourite) params.set("favourite", "true");
    fetch(`/api/documents?${params}`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load documents");
        return data;
      })
      .then((data) => {
        if (!active) return;
        setDocuments(data.documents);
        setCategories(data.summary?.categoryCounts || []);
        setError("");
      })
      .catch((loadError) => {
        if (!active) return;
        setError(loadError.message);
        toast.error(loadError.message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [archived, category, favourite, fileType, reloadKey, search, sort]);

  function updateDocument(updated) {
    const noLongerInCollection = (favourite && !updated.isFavourite)
      || (archived && !updated.isArchived)
      || (!archived && updated.isArchived);
    setDocuments((current) => noLongerInCollection
      ? current.filter((item) => item._id !== updated._id)
      : current.map((item) => item._id === updated._id ? updated : item));
  }

  function clearFilters() {
    setLoading(true);
    setError("");
    setSearch("");
    setCategory("All");
    setFileType("All");
  }

  function retryLoad() {
    setLoading(true);
    setReloadKey((current) => current + 1);
  }

  function updateFilter(setter, value) {
    setLoading(true);
    setError("");
    setter(value);
  }

  const hasFilters = search || category !== "All" || fileType !== "All";

  return (
    <div className="mx-auto max-w-[1500px]">
      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-secondary">{archived ? "Stored separately" : favourite ? "Your personal shortlist" : "Your workspace"}</p>
          <h1 className="text-2xl font-semibold tracking-tight text-primary sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-secondary">{description}</p>
        </div>
        {showUpload && <button onClick={() => setUploadOpen(true)} className="button-primary self-start sm:self-auto"><Plus size={17} />Upload document</button>}
      </header>

      <section className="surface mb-5 rounded-2xl p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative min-w-0 flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={16} />
            <input value={search} onChange={(event) => updateFilter(setSearch, event.target.value)} placeholder="Search by name, issuer, category or tags" className="input-control pl-9" aria-label="Search documents" />
          </label>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <label className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={14} />
              <select value={category} onChange={(event) => updateFilter(setCategory, event.target.value)} className="input-control min-w-36 pl-9 text-sm" aria-label="Filter by category">
                <option value="All">All categories</option>
                {categories.map(({ category: value }) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <select value={fileType} onChange={(event) => updateFilter(setFileType, event.target.value)} className="input-control min-w-32 text-sm" aria-label="Filter by file type">
              <option value="All">All file types</option>
              <option value="PDF">PDF</option>
              <option value="Image">Images</option>
            </select>
            <select value={sort} onChange={(event) => updateFilter(setSort, event.target.value)} className="input-control col-span-2 min-w-36 text-sm sm:col-span-1" aria-label="Sort documents">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
              <option value="size-desc">Largest first</option>
              <option value="size-asc">Smallest first</option>
            </select>
          </div>
          <div className="flex items-center justify-end gap-1 border-t border-subtle pt-2 lg:border-0 lg:pt-0">
            <button type="button" onClick={() => setViewMode("grid")} className={`icon-button ${viewMode === "grid" ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : ""}`} aria-label="Grid view" aria-pressed={viewMode === "grid"}><Grid2X2 size={16} /></button>
            <button type="button" onClick={() => setViewMode("list")} className={`icon-button ${viewMode === "list" ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : ""}`} aria-label="List view" aria-pressed={viewMode === "list"}><List size={17} /></button>
          </div>
        </div>
      </section>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs text-secondary">{loading ? "Updating…" : `${documents.length} ${documents.length === 1 ? "document" : "documents"}${documents.length === 100 ? " · showing first 100" : ""}`}</p>
        {error && <button type="button" onClick={retryLoad} className="text-xs font-medium text-[var(--accent)] hover:underline">Try again</button>}
      </div>

      {loading ? (
        <div className={viewMode === "grid" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" : "flex flex-col gap-3"}>
          {Array.from({ length: 6 }, (_, index) => <DocumentSkeleton key={index} viewMode={viewMode} />)}
        </div>
      ) : documents.length === 0 ? (
        <DocumentEmptyState
          title={error ? "Documents could not be loaded" : hasFilters ? "No matching documents" : favourite ? "No favourites yet" : archived ? "Your archive is clear" : "Your library is empty"}
          description={error || (hasFilters ? "Try a different search or remove one of the filters." : favourite ? "Mark a document as a favourite and it will be easy to find here." : archived ? "Documents you archive will be kept here until you restore or delete them." : "Upload your first file to start building your personal library.")}
          onClear={hasFilters ? clearFilters : undefined}
          onUpload={showUpload && !error ? () => setUploadOpen(true) : undefined}
        />
      ) : (
        <div className={viewMode === "grid" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" : "flex flex-col gap-3"}>
          {documents.map((document) => (
            <DocumentCard
              key={document._id}
              document={document}
              viewMode={viewMode}
              onChanged={updateDocument}
              onDeleted={(id) => setDocuments((current) => current.filter((item) => item._id !== id))}
            />
          ))}
        </div>
      )}
      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(document) => setDocuments((current) => [document, ...current])}
      />
    </div>
  );
}
