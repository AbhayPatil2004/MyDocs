"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setUser(data.user);
      toast.success("Welcome back");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="surface w-full max-w-md rounded-2xl p-6 shadow-xl sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-[var(--accent)] text-xl font-bold text-[var(--accent-foreground)]">D</div>
          <h1 className="text-2xl font-semibold text-primary">Welcome to DocStore</h1>
          <p className="mt-2 text-sm text-secondary">Sign in to access your documents</p>
        </div>
        <label className="block text-sm text-secondary">Email
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-control mt-2" />
        </label>
        <label className="mt-4 block text-sm text-secondary">Password
          <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-control mt-2" />
        </label>
        <button disabled={loading} className="button-primary mt-6 w-full disabled:opacity-60">
          {loading ? "Signing in..." : "Sign in"}
        </button>
        <p className="mt-5 text-center text-sm text-secondary">No account? <Link className="font-medium text-[var(--accent)]" href="/signup">Create one</Link></p>
      </form>
    </main>
  );
}
