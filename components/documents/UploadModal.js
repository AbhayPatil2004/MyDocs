"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import toast from "react-hot-toast";

export default function UploadModal({ open, onClose, onUploaded }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", category: "Other", description: "", tags: "", ownerName: "", documentDate: "", notes: "" });

  if (!open) return null;

  function chooseFile(selected) {
    setFile(selected || null);
    if (selected && !form.name) setForm((current) => ({ ...current, name: selected.name.replace(/\.[^.]+$/, "") }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!file) return toast.error("Select a file");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      const response = await fetch("/api/documents", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      toast.success("Document uploaded");
      setFile(null);
      setForm({ name: "", category: "Other", description: "", tags: "", ownerName: "", documentDate: "", notes: "" });
      onUploaded(data.document);
      onClose();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/70 p-4">
      <form onSubmit={submit} className="my-4 w-full max-w-xl rounded-2xl border border-[#273449] bg-[#111827] p-5 shadow-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Upload document</h2>
          <button type="button" onClick={onClose}><X size={20} /></button>
        </div>
        <button type="button" onClick={() => inputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); chooseFile(e.dataTransfer.files[0]); }} className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#273449] bg-[#0B0F19] px-4 py-8 text-[#9CA3AF]">
          <Upload className="mb-3 text-[#818CF8]" size={28} />
          {file ? <><span className="font-medium text-white">{file.name}</span><span className="mt-1 text-xs">{(file.size / 1024 / 1024).toFixed(2)} MB</span></> : <><span>Drop a PDF or image here</span><span className="mt-1 text-xs">or click to browse</span></>}
        </button>
        <input ref={inputRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" hidden onChange={(e) => chooseFile(e.target.files[0])} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            ["name", "Document name", "text"],
            ["ownerName", "Issuer / owner", "text"],
            ["tags", "Tags (comma separated)", "text"],
            ["documentDate", "Document date", "date"],
          ].map(([key, label, type]) => (
            <label key={key} className="text-sm text-[#9CA3AF]">{label}
              <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="mt-2 w-full rounded-lg border border-[#273449] bg-[#0B0F19] px-3 py-2.5 text-white outline-none focus:border-[#6366F1]" />
            </label>
          ))}
        </div>
        <label className="mt-4 block text-sm text-[#9CA3AF]">
          Category
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="mt-2 w-full rounded-lg border border-[#273449] bg-[#0B0F19] px-3 py-2.5 text-white outline-none focus:border-[#6366F1]"
          >
            {[
              "Identity Proof",
              "Education",
              "Employment",
              "Financial",
              "Government",
              "Medical",
              "Insurance",
              "Property",
              "Legal",
              "Tax",
              "Vehicle",
              "Personal",
              "Other",
            ].map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label className="mt-4 block text-sm text-[#9CA3AF]">Description
          <textarea rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-2 w-full rounded-lg border border-[#273449] bg-[#0B0F19] px-3 py-2.5 text-white outline-none focus:border-[#6366F1]" />
        </label>
        <label className="mt-4 block text-sm text-[#9CA3AF]">Notes
          <textarea rows="2" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="mt-2 w-full rounded-lg border border-[#273449] bg-[#0B0F19] px-3 py-2.5 text-white outline-none focus:border-[#6366F1]" />
        </label>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#273449] px-4 py-2 text-sm">Cancel</button>
          <button disabled={loading} className="rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium disabled:opacity-60">{loading ? "Uploading..." : "Upload"}</button>
        </div>
      </form>
    </div>
  );
}
