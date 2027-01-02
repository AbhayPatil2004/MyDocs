"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load profile");
        if (active) {
          setProfile(data);
          setName(data.user.name);
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message);
          toast.error(loadError.message);
        }
      });
    return () => { active = false; };
  }, []);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update profile");
      setProfile((current) => ({ ...current, user: data.user }));
      toast.success("Profile updated");
    } catch (saveError) {
      toast.error(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return <p className="py-16 text-center text-sm text-secondary">{error || "Loading profile…"}</p>;

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-7">
        <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-secondary">Your account</p>
        <h1 className="text-2xl font-semibold tracking-tight text-primary sm:text-3xl">Profile</h1>
      </header>
      <section className="surface rounded-2xl p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div><p className="text-xs text-secondary">Email address</p><p className="mt-2 break-all text-sm font-medium text-primary">{profile.user.email}</p></div>
          <div><p className="text-xs text-secondary">Member since</p><p className="mt-2 text-sm font-medium text-primary">{new Date(profile.user.createdAt).toLocaleDateString()}</p></div>
          <div><p className="text-xs text-secondary">Stored documents</p><p className="mt-2 text-sm font-medium text-primary">{profile.documentCount}</p></div>
        </div>
        <form onSubmit={save} className="mt-8 border-t border-subtle pt-6">
          <label className="block text-sm text-secondary">Full name
            <input value={name} onChange={(event) => setName(event.target.value)} required className="input-control mt-2 max-w-md" />
          </label>
          <button disabled={saving} className="button-primary mt-4 disabled:opacity-60">{saving ? "Saving…" : "Save changes"}</button>
        </form>
      </section>
    </div>
  );
}
