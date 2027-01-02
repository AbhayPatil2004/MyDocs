"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading) {
    return <main className="grid min-h-screen place-items-center text-sm text-secondary">Loading your secure vault…</main>;
  }
  if (!user) return null;

  return <Sidebar>{children}</Sidebar>;
}
