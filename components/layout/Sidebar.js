"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Archive, Heart, LayoutDashboard, LogOut, Menu, UserCircle, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/documents", label: "All Documents", icon: Archive },
  { href: "/favourites", label: "Favourites", icon: Heart },
  { href: "/profile", label: "Profile", icon: UserCircle },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) {
      toast.error("Unable to log out");
      return;
    }
    toast.success("Logged out");
    router.push("/login");
  }

  return (
    <>
      <button className="fixed left-4 top-4 z-40 rounded-lg border border-[#273449] bg-[#111827] p-2 md:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Menu size={20} />
      </button>
      {open && <button className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <aside className={`fixed bottom-0 left-0 top-0 z-50 flex w-64 flex-col border-r border-[#273449] bg-[#111827] p-5 transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-8 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#6366F1] text-lg font-bold">D</div>
            <span className="text-xl font-semibold">MyDocs</span>
          </Link>
          <button className="md:hidden" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={20} /></button>
        </div>
        <nav className="space-y-2">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${active ? "bg-[#6366F1] text-white" : "text-[#9CA3AF] hover:bg-[#161E2E] hover:text-white"}`}>
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
        <button onClick={logout} className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#9CA3AF] transition hover:bg-red-500/10 hover:text-red-400">
          <LogOut size={18} />
          Logout
        </button>
      </aside>
    </>
  );
}
