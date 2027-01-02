"use client";

import { useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

export default function DocumentEditModal({ document, open, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => ({
    name: document?.name || "",
    ownerName: document?.ownerName || "",
    category: document?.category || "Other",
    documentDate: document?.documentDate ? new Date(document.documentDate).toISOString().slice(0, 10) : "",
    tags: Array.isArray(document?.tags) ? document.tags.join(", ") : "",
    description: document?.description || "",
    notes: document?.notes || "",
  }));

  if (!open || !document) return null;

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(`/api/documents/${document._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save document details");
      toast.success("Document details updated");
      onSaved(data.document);
      onClose();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  const fields = [
    ["name", "Document name", "text"],
    ["ownerName", "Owner / issuer", "text"],
    ["documentDate", "Document date", "date"],
    ["tags", "Tags (comma separated)", "text"],
  ];

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form onSubmit={save} className="surface my-4 w-full max-w-2xl rounded-2xl p-5 shadow-2xl sm:p-7" role="dialog" aria-modal="true" aria-labelledby="edit-document-title">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 id="edit-document-title" className="text-lg font-semibold">Edit document details</h2>
            <p className="mt-1 text-sm text-secondary">Update the information attached to this file.</p>
          </div>
          <button type="button" onClick={onClose} className="icon-button" aria-label="Close edit dialog"><X size={18} /></button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label, type]) => (
            <label key={name} className="text-sm text-secondary">
              {label}
              <input className="input-control mt-2" type={type} name={name} value={form[name] || ""} onChange={updateField} required={name === "name"} />
            </label>
          ))}
          <label className="text-sm text-secondary sm:col-span-2">
            Category
            <select className="input-control mt-2" name="category" value={form.category || "Other"} onChange={updateField}>
              {["Identity Proof", "Education", "Employment", "Financial", "Government", "Medical", "Insurance", "Property", "Legal", "Tax", "Vehicle", "Personal", "Other"].map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          {["description", "notes"].map((name) => (
            <label key={name} className="text-sm capitalize text-secondary sm:col-span-2">
              {name}
              <textarea className="input-control mt-2" name={name} rows="3" value={form[name] || ""} onChange={updateField} />
            </label>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">Cancel</button>
          <button type="submit" disabled={saving} className="button-primary disabled:opacity-60">{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </div>
  );
}
