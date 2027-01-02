"use client";

import { FileSearch, Plus } from "lucide-react";

export default function DocumentEmptyState({ title = "No documents found", description = "Try changing your filters or add a document to get started.", onUpload, onClear }) {
  return (
    <div className="surface rounded-2xl border-dashed px-6 py-16 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--surface-muted)] text-secondary"><FileSearch size={22} /></span>
      <h2 className="mt-4 text-base font-semibold text-primary">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-secondary">{description}</p>
      <div className="mt-5 flex justify-center gap-3">
        {onClear && <button type="button" onClick={onClear} className="button-secondary">Clear filters</button>}
        {onUpload && <button type="button" onClick={onUpload} className="button-primary"><Plus size={16} />Add a document</button>}
      </div>
    </div>
  );
}
