"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setUser(data.user);
      toast.success("Account created");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-[#273449] bg-[#111827] p-6 shadow-2xl sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-[#6366F1] text-xl font-bold">D</div>
          <h1 className="text-2xl font-semibold">Create your account</h1>
        </div>
        {[
          ["name", "Full name", "text"],
          ["email", "Email", "email"],
          ["password", "Password", "password"],
          ["confirmPassword", "Confirm password", "password"],
        ].map(([key, label, type]) => (
          <label key={key} className="mt-4 block text-sm text-[#9CA3AF]">{label}
            <input type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="mt-2 w-full rounded-lg border border-[#273449] bg-[#0B0F19] px-3 py-2.5 text-white outline-none focus:border-[#6366F1]" />
          </label>
        ))}
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-[#6366F1] py-2.5 font-medium transition hover:bg-[#5457d8] disabled:opacity-60">
          {loading ? "Creating account..." : "Create account"}
        </button>
        <p className="mt-5 text-center text-sm text-[#9CA3AF]">Already have an account? <Link className="text-[#818CF8]" href="/login">Sign in</Link></p>
      </form>
    </main>
  );
}
