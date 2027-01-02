"use client";

import Link from "next/link";
import { MonitorCog, Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8">
        <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-secondary">Make it yours</p>
        <h1 className="text-2xl font-semibold tracking-tight text-primary sm:text-3xl">Settings</h1>
        <p className="mt-2 text-sm text-secondary">Tune your workspace to fit the way you work.</p>
      </header>
      <section className="surface rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]"><MonitorCog size={18} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-primary">Appearance</h2>
            <p className="mt-1 text-xs text-secondary">Choose the theme used across your workspace.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => { if (theme !== value) toggleTheme(); }}
                  aria-pressed={theme === value}
                  className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${theme === value ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-subtle hover:bg-[var(--surface-muted)]"}`}
                >
                  <Icon size={18} className={theme === value ? "text-[var(--accent)]" : "text-secondary"} />
                  <span className="text-sm font-medium text-primary">{label}</span>
                  {theme === value && <span className="ml-auto text-xs font-medium text-[var(--accent)]">Selected</span>}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-secondary">Your preference is saved on this device.</p>
          </div>
        </div>
      </section>
      <section className="surface mt-4 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-sm font-semibold text-primary">Account details</h2>
          <p className="mt-1 text-xs text-secondary">Manage your name and account information.</p>
        </div>
        <Link href="/profile" className="button-secondary">Open profile</Link>
      </section>
    </div>
  );
}
