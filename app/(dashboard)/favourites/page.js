"use client";

import { useEffect, useState } from "react";
import DocumentCard from "@/components/documents/DocumentCard";
import toast from "react-hot-toast";

export default function FavouritesPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/documents?favourite=true&limit=100", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setDocuments(data.documents);
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Favourites</h1>
      {loading ? <p className="py-16 text-center text-[#9CA3AF]">Loading favourites...</p> : documents.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#273449] py-16 text-center text-[#9CA3AF]">No favourite documents</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {documents.map((document) => <DocumentCard key={document._id} document={document} onChanged={(updated) => updated.isFavourite ? setDocuments((current) => current.map((item) => item._id === updated._id ? updated : item)) : setDocuments((current) => current.filter((item) => item._id !== updated._id))} onDeleted={(id) => setDocuments((current) => current.filter((item) => item._id !== id))} />)}
        </div>
      )}
    </div>
  );
}
