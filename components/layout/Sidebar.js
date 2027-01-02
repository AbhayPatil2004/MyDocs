"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  FolderKanban,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings2,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/documents", label: "All documents", icon: FileText },
  { href: "/recent", label: "Recent", icon: Clock3 },
  { href: "/favourites", label: "Favourites", icon: Heart },
  { href: "/archived", label: "Archive", icon: Archive },
  { href: "/categories", label: "Categories", icon: FolderKanban },
];

export default function Sidebar({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Unable to log out");
      toast.success("Logged out");
      router.push("/login");
    } catch (error) {
      toast.error(error.message);
    }
  }

  function isActive(href) {
    return pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
  }

  return (
    <div className="min-h-screen" style={{ "--sidebar-width": collapsed ? "5rem" : "16rem" }}>
      <button className="icon-button fixed left-4 top-4 z-40 md:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Menu size={19} />
      </button>
      {open && <button className="fixed inset-0 z-40 bg-black/45 md:hidden" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <aside className={`surface fixed bottom-0 left-0 top-0 z-50 flex w-72 flex-col border-r border-subtle px-3 py-4 transition-[width,transform] duration-200 md:w-[var(--sidebar-width)] ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"} ${collapsed ? "md:px-2" : "md:px-4"}`}>
        <div className={`mb-8 flex items-center ${collapsed ? "justify-center" : "justify-between"}`}>
          <Link href="/dashboard" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} title="DocStore">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--accent)] text-base font-bold text-[var(--accent-foreground)] shadow-sm">D</span>
            {!collapsed && <span className="truncate text-lg font-semibold tracking-tight text-primary">DocStore</span>}
          </Link>
          {!collapsed && <button className="icon-button md:hidden" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={18} /></button>}
          {!collapsed && <button className="icon-button hidden md:grid" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar" title="Collapse sidebar"><ChevronLeft size={17} /></button>}
        </div>

        {collapsed && <button className="icon-button mb-4 hidden self-center md:grid" onClick={() => setCollapsed(false)} aria-label="Expand sidebar" title="Expand sidebar"><ChevronRight size={17} /></button>}
        <p className={`mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-secondary ${collapsed ? "md:hidden" : ""}`}>Workspace</p>
        <nav className="space-y-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${collapsed ? "md:justify-center md:px-0" : ""} ${active ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]" : "text-secondary hover:bg-[var(--surface-muted)] hover:text-primary"}`}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-1 border-t border-subtle pt-4">
          <Link href="/settings" onClick={() => setOpen(false)} title={collapsed ? "Settings" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${collapsed ? "md:justify-center md:px-0" : ""} ${isActive("/settings") ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]" : "text-secondary hover:bg-[var(--surface-muted)] hover:text-primary"}`}>
            <Settings2 size={18} />
            {!collapsed && <span>Settings</span>}
          </Link>
          <button type="button" onClick={toggleTheme} title={collapsed ? `Switch to ${theme === "dark" ? "light" : "dark"} mode` : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-secondary transition hover:bg-[var(--surface-muted)] hover:text-primary ${collapsed ? "md:justify-center md:px-0" : ""}`}>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            {!collapsed && <span>{theme === "dark" ? "Light appearance" : "Dark appearance"}</span>}
          </button>
          <Link href="/profile" onClick={() => setOpen(false)} title={collapsed ? (user?.name || "Profile") : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-secondary transition hover:bg-[var(--surface-muted)] hover:text-primary ${collapsed ? "md:justify-center md:px-0" : ""}`}>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]">{user?.name?.charAt(0)?.toUpperCase() || <UserRound size={15} />}</span>
            {!collapsed && <span className="min-w-0 flex-1 truncate">{user?.name || "My profile"}</span>}
          </Link>
          <button onClick={logout} title={collapsed ? "Log out" : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-secondary transition hover:bg-rose-500/10 hover:text-rose-600 ${collapsed ? "md:justify-center md:px-0" : ""}`}>
            <LogOut size={18} />
            {!collapsed && <span>Log out</span>}
          </button>
          <div className={`mt-3 flex items-center justify-between border-t border-subtle px-3 pt-4 text-[10px] text-secondary ${collapsed ? "md:justify-center md:px-0" : ""}`}>
            {!collapsed && <span>Built &amp; designed by <span className="font-medium text-primary">Abhay</span></span>}
            <a
              href="https://github.com/AbhayPatil2004"
              target="_blank"
              rel="noreferrer"
              aria-label="Abhay on GitHub"
              title="Abhay on GitHub"
              className="grid h-7 w-7 place-items-center rounded-lg transition hover:bg-[var(--surface-muted)] hover:text-primary"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-1.9c-3.1.68-3.75-1.32-3.75-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.76 1.99 3.15 1.5.1-.73.39-1.23.7-1.52-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.43-2.22 1.15-3-.11-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.22 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.61 5.24-5.1 5.52.4.35.75 1.02.75 2.06v3.05c0 .3.2.64.76.54A11.2 11.2 0 0 0 12 .8Z" />
              </svg>
            </a>
          </div>
        </div>
      </aside>
      <main className="min-h-screen transition-[margin] duration-200 md:ml-[var(--sidebar-width)]">
        <div className="px-4 pb-10 pt-16 md:px-8 md:pt-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
