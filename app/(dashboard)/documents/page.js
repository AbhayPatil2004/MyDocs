"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import UploadModal from "@/components/documents/UploadModal";
import DocumentCard from "@/components/documents/DocumentCard";
import toast from "react-hot-toast";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search, category, sort, limit: "100" });
      const response = await fetch(`/api/documents?${params}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setDocuments(data.documents);
    } catch (error) { toast.error(error.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [search, category, sort]);
  const categories = ["All", ...new Set(documents.map((item) => item.category).filter(Boolean))];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">All Documents</h1>
        <button onClick={() => setUploadOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2.5 text-sm"><Plus size={18} /><span className="hidden sm:inline">Upload</span></button>
      </div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, tags, category or issuer" className="w-full rounded-lg border border-[#273449] bg-[#161E2E] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#6366F1]" />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-[#273449] bg-[#161E2E] px-3 text-sm">
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-[#273449] bg-[#161E2E] px-3 text-sm">
          <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="alphabetical">Alphabetical</option>
        </select>
      </div>
      {loading ? <p className="py-16 text-center text-[#9CA3AF]">Loading documents...</p> : documents.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#273449] py-16 text-center text-[#9CA3AF]">No documents found</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {documents.map((document) => <DocumentCard key={document._id} document={document} onChanged={(updated) => setDocuments((current) => current.map((item) => item._id === updated._id ? updated : item))} onDeleted={(id) => setDocuments((current) => current.filter((item) => item._id !== id))} />)}
        </div>
      )}
      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onUploaded={(document) => setDocuments((current) => [document, ...current])} />
    </div>
  );
}
