"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FileImage, FileText, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import PdfPreview from "@/components/documents/PdfPreviewLoader";

const acceptedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const maxFileSize = 10 * 1024 * 1024;
const initialForm = { name: "", category: "Other", description: "", tags: "", ownerName: "", documentDate: "", notes: "" };

function formatSize(bytes) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function UploadModal({ open, onClose, onUploaded }) {
  const inputRef = useRef(null);
  const previewUrlRef = useRef("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState(initialForm);

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  if (!open) return null;

  function clearFile() {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = "";
    setPreviewUrl("");
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function chooseFile(selected) {
    if (!selected) return;
    if (!acceptedTypes.includes(selected.type)) {
      toast.error("Choose a PDF, JPG, PNG, or WEBP file");
      return;
    }
    if (selected.size > maxFileSize) {
      toast.error("File size must be 10 MB or less");
      return;
    }
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = selected.type.startsWith("image/") ? URL.createObjectURL(selected) : "";
    setPreviewUrl(previewUrlRef.current);
    setFile(selected);
    if (!form.name) setForm((current) => ({ ...current, name: selected.name.replace(/\.[^.]+$/, "") }));
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  }

  function submit(event) {
    event.preventDefault();
    if (!file) {
      toast.error("Select a file to upload");
      return;
    }

    setLoading(true);
    setProgress(0);
    const formData = new FormData();
    formData.append("file", file);
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));

    const request = new XMLHttpRequest();
    request.open("POST", "/api/documents");
    request.upload.onprogress = (progressEvent) => {
      if (progressEvent.lengthComputable) {
        setProgress(Math.round((progressEvent.loaded / progressEvent.total) * 100));
      }
    };
    request.onload = () => {
      let data;
      try {
        data = JSON.parse(request.responseText);
      } catch {
        toast.error("The server returned an invalid upload response");
        setLoading(false);
        return;
      }
      if (request.status < 200 || request.status >= 300) {
        toast.error(data.error || "Unable to upload document");
        setLoading(false);
        return;
      }
      toast.success("Document uploaded");
      onUploaded(data.document);
      clearFile();
      setForm(initialForm);
      setProgress(0);
      setLoading(false);
      onClose();
    };
    request.onerror = () => {
      toast.error("Upload failed. Check your connection and try again.");
      setLoading(false);
    };
    request.onabort = () => {
      toast.error("Upload was cancelled");
      setLoading(false);
    };
    request.send(formData);
  }

  function close() {
    if (loading) return;
    clearFile();
    setForm(initialForm);
    setProgress(0);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <form onSubmit={submit} className="surface my-4 max-h-[calc(100vh-2rem)] w-full max-w-3xl overflow-y-auto rounded-2xl p-5 shadow-2xl sm:p-7" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 id="upload-title" className="text-lg font-semibold">Add to your vault</h2>
            <p className="mt-1 text-sm text-secondary">Keep important files organized and easy to find.</p>
          </div>
          <button type="button" onClick={close} className="icon-button" aria-label="Close upload dialog"><X size={18} /></button>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
          onDrop={handleDrop}
          className={`w-full rounded-2xl border border-dashed px-4 py-6 text-center transition sm:px-7 ${dragging ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--accent)]"}`}
        >
          <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-[var(--surface)] text-[var(--accent)] shadow-sm"><Upload size={20} /></span>
          {file ? (
            <>
              <span className="block truncate text-sm font-medium text-primary">{file.name}</span>
              <span className="mt-1 block text-xs text-secondary">{formatSize(file.size)} · {file.type.split("/")[1]?.toUpperCase()}</span>
            </>
          ) : (
            <>
              <span className="block text-sm font-medium text-primary">{dragging ? "Drop your file to add it" : "Drop a file here, or browse"}</span>
              <span className="mt-1 block text-xs text-secondary">PDF, JPG, PNG, or WEBP · Up to 10 MB</span>
            </>
          )}
        </button>
        <input ref={inputRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" hidden onChange={(event) => chooseFile(event.target.files[0])} />

        {file && (
          <div className="mt-4 flex items-center gap-4 rounded-xl border border-subtle p-3">
            <div className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-[var(--preview-bg)]">
              {previewUrl ? <Image src={previewUrl} alt={`Preview of ${file.name}`} fill unoptimized sizes="80px" className="object-contain" /> : file.type === "application/pdf" ? <PdfPreview file={file} mode="thumbnail" /> : file.type.startsWith("image/") ? <FileImage size={24} className="text-[var(--accent)]" /> : <FileText size={24} className="text-[var(--accent)]" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-primary">{file.name}</p>
              <p className="mt-1 text-xs text-secondary">{formatSize(file.size)} · Ready to upload</p>
              <button type="button" onClick={clearFile} className="mt-2 text-xs font-medium text-[var(--accent)] hover:underline">Choose another file</button>
            </div>
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            ["name", "Document name", "text"],
            ["ownerName", "Owner / issuer", "text"],
            ["tags", "Tags (comma separated)", "text"],
            ["documentDate", "Document date", "date"],
          ].map(([key, label, type]) => (
            <label key={key} className="text-sm text-secondary">{label}
              <input type={type} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} required={key === "name"} className="input-control mt-2" />
            </label>
          ))}
          <label className="text-sm text-secondary sm:col-span-2">Category
            <select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} className="input-control mt-2">
              {["Identity Proof", "Education", "Employment", "Financial", "Government", "Medical", "Insurance", "Property", "Legal", "Tax", "Vehicle", "Personal", "Other"].map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          {["description", "notes"].map((key) => (
            <label key={key} className="text-sm capitalize text-secondary sm:col-span-2">{key}
              <textarea rows="2" value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} className="input-control mt-2" />
            </label>
          ))}
        </div>

        {loading && (
          <div className="mt-5" aria-live="polite">
            <div className="mb-2 flex justify-between text-xs text-secondary"><span>Uploading document…</span><span>{progress}%</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]"><div className="h-full rounded-full bg-[var(--accent)] transition-[width]" style={{ width: `${progress}%` }} /></div>
          </div>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={close} disabled={loading} className="button-secondary">Cancel</button>
          <button type="submit" disabled={loading || !file} className="button-primary min-w-28 disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Uploading…" : "Upload file"}</button>
        </div>
      </form>
    </div>
  );
}
