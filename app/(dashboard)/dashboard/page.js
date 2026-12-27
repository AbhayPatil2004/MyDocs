"use client";

import { useEffect, useState } from "react";
import { FileImage, FileText, Heart, Plus, Search, Archive } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import UploadModal from "@/components/documents/UploadModal";
import DocumentCard from "@/components/documents/DocumentCard";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [uploadOpen, setUploadOpen] = useState(false);

  async function loadDocuments() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "100", search, category });
      const response = await fetch(`/api/documents?${params}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setDocuments(data.documents);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDocuments(); }, [search, category]);

  function replaceDocument(updated) {
    setDocuments((current) => current.map((item) => item._id === updated._id ? updated : item));
  }

  const stats = [
    { label: "Total Documents", value: documents.length, icon: Archive },
    { label: "PDFs", value: documents.filter((item) => item.fileType === "PDF").length, icon: FileText },
    { label: "Images", value: documents.filter((item) => item.fileType === "Image").length, icon: FileImage },
    { label: "Favourites", value: documents.filter((item) => item.isFavourite).length, icon: Heart },
  ];
  const categories = ["All", ...new Set(documents.map((item) => item.category).filter(Boolean))];

  return (
    <div>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#9CA3AF]">Welcome back</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{user?.name || "Your vault"}</h1>
        </div>
        <button onClick={() => setUploadOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2.5 text-sm font-medium hover:bg-[#5457d8]"><Plus size={18} /><span className="hidden sm:inline">Quick Upload</span></button>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-xl border border-[#273449] bg-[#161E2E] p-4 sm:p-5">
            <div className="flex items-center justify-between"><Icon size={20} className="text-[#818CF8]" /><span className="text-2xl font-semibold">{value}</span></div>
            <p className="mt-3 text-xs text-[#9CA3AF] sm:text-sm">{label}</p>
          </article>
        ))}
      </section>

      <section className="mt-8">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-lg font-semibold">Recent Documents</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={16} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search documents" className="w-full rounded-lg border border-[#273449] bg-[#161E2E] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#6366F1] sm:w-64" />
            </label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-[#273449] bg-[#161E2E] px-3 py-2 text-sm outline-none">
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
        </div>
        {loading ? (
          <p className="rounded-xl border border-[#273449] bg-[#161E2E] py-16 text-center text-sm text-[#9CA3AF]">Loading documents...</p>
        ) : documents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#273449] py-16 text-center">
            <Archive className="mx-auto mb-3 text-[#9CA3AF]" />
            <p className="text-sm text-[#9CA3AF]">No documents found</p>
            <button onClick={() => setUploadOpen(true)} className="mt-4 text-sm text-[#818CF8]">Upload your first document</button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {documents.slice(0, 8).map((document) => <DocumentCard key={document._id} document={document} onChanged={replaceDocument} onDeleted={(id) => setDocuments((current) => current.filter((item) => item._id !== id))} />)}
          </div>
        )}
      </section>
      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onUploaded={(document) => setDocuments((current) => [document, ...current])} />
    </div>
  );
}
