"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, FileText, Folder, HeartHandshake, Home, Landmark, Plus, ShieldCheck, Stethoscope } from "lucide-react";
import toast from "react-hot-toast";

const icons = [FileText, ShieldCheck, BriefcaseBusiness, Landmark, Home, Stethoscope, HeartHandshake, Folder];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/documents?summary=true&limit=1", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load categories");
        setCategories(data.summary?.categoryCounts || []);
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="mb-8">
        <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-secondary">Browse your vault</p>
        <h1 className="text-2xl font-semibold tracking-tight text-primary sm:text-3xl">Categories</h1>
        <p className="mt-2 text-sm text-secondary">A little structure makes everything easier to find.</p>
      </header>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="surface h-36 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />)}
        </div>
      ) : categories.length === 0 ? (
        <div className="surface rounded-2xl py-16 text-center">
          <Folder className="mx-auto text-secondary" size={28} />
          <p className="mt-3 text-sm text-secondary">Categories will appear as you add documents.</p>
          <Link href="/documents" className="button-primary mt-5"><Plus size={16} />Add your first document</Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map(({ category, count }, index) => {
            const Icon = icons[index % icons.length];
            return (
              <Link key={category} href={`/documents?category=${encodeURIComponent(category)}`} className="surface group flex min-h-36 items-start justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:shadow-md">
                <div>
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]"><Icon size={19} /></span>
                  <h2 className="mt-4 text-sm font-semibold text-primary group-hover:text-[var(--accent)]">{category}</h2>
                  <p className="mt-1 text-xs text-secondary">{count} {count === 1 ? "document" : "documents"}</p>
                </div>
                <span className="rounded-lg bg-[var(--surface-muted)] px-2 py-1 text-xs font-medium text-secondary">{count}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
