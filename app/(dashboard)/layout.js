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

  if (loading) return <main className="grid min-h-screen place-items-center text-sm text-[#9CA3AF]">Loading MyDocs...</main>;
  if (!user) return null;

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="min-h-screen px-4 pb-10 pt-16 md:ml-64 md:px-8 md:pt-8">{children}</main>
    </div>
  );
}
