"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setProfile(data);
        setName(data.user.name);
      })
      .catch((error) => toast.error(error.message));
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
      if (!response.ok) throw new Error(data.error);
      setProfile((current) => ({ ...current, user: data.user }));
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return <p className="py-16 text-center text-[#9CA3AF]">Loading profile...</p>;

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold">Profile</h1>
      <section className="rounded-xl border border-[#273449] bg-[#161E2E] p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div><p className="text-sm text-[#9CA3AF]">Email address</p><p className="mt-2">{profile.user.email}</p></div>
          <div><p className="text-sm text-[#9CA3AF]">Member since</p><p className="mt-2">{new Date(profile.user.createdAt).toLocaleDateString()}</p></div>
          <div><p className="text-sm text-[#9CA3AF]">Stored documents</p><p className="mt-2">{profile.documentCount}</p></div>
        </div>
        <form onSubmit={save} className="mt-8 border-t border-[#273449] pt-6">
          <label className="block text-sm text-[#9CA3AF]">Full name
            <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-2 w-full max-w-md rounded-lg border border-[#273449] bg-[#0B0F19] px-3 py-2.5 text-white outline-none focus:border-[#6366F1]" />
          </label>
          <button disabled={saving} className="mt-4 rounded-lg bg-[#6366F1] px-4 py-2.5 text-sm font-medium disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
        </form>
      </section>
    </div>
  );
}
