"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  Receipt,
  BarChart3,
  Boxes,
  LogOut,
  Plus,
  ChevronDown,
} from "lucide-react";
import { AppProvider, useApp } from "@/components/AppContext";

const nav = [
  { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/ledgers", label: "Ledgers", icon: BookOpen },
  { href: "/app/vouchers", label: "Vouchers", icon: Receipt },
  { href: "/app/reports", label: "Reports", icon: BarChart3 },
  { href: "/app/inventory", label: "Inventory", icon: Boxes },
];

function CompanySwitcher() {
  const { companies, active, setActiveId, loadCompanies, supabase } = useApp();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  async function createCompany(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data } = await supabase
      .from("companies")
      .insert({ name: name.trim(), owner: user.id })
      .select()
      .single();
    setName("");
    setCreating(false);
    setOpen(false);
    await loadCompanies();
    if (data) setActiveId(data.id);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-clay bg-white px-3 py-2.5 text-left"
      >
        <span className="truncate font-600">{active?.name || "No company"}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-ink/50" />
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-full rounded-lg border border-clay bg-white p-1.5 shadow-lift">
          {companies.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setActiveId(c.id);
                setOpen(false);
              }}
              className={`block w-full truncate rounded-md px-3 py-2 text-left text-sm hover:bg-sand ${
                c.id === active?.id ? "font-600 text-leaf-700" : ""
              }`}
            >
              {c.name}
            </button>
          ))}
          {creating ? (
            <form onSubmit={createCompany} className="p-1.5">
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Company name"
                className="w-full rounded-md border border-clay px-2.5 py-1.5 text-sm outline-none focus:border-leaf-400"
              />
              <button className="mt-1.5 w-full rounded-md bg-leaf-600 py-1.5 text-sm font-600 text-white">
                Create
              </button>
            </form>
          ) : (
            <button
              onClick={() => setCreating(true)}
              className="mt-1 flex w-full items-center gap-2 rounded-md border-t border-clay px-3 py-2 text-sm font-500 text-leaf-700"
            >
              <Plus className="h-4 w-4" /> New company
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Shell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { supabase } = useApp();

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen md:flex">
      {/* desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-clay bg-white p-4 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2.5 px-2">
          <img src="/logo.svg" alt="" className="h-8 w-8" />
          <span className="font-display text-lg font-600">LedgerLeaf</span>
        </Link>
        <CompanySwitcher />
        <nav className="mt-6 flex-1 space-y-1">
          {nav.map((n) => {
            const on = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-500 transition ${
                  on ? "bg-leaf-50 text-leaf-700" : "text-ink/70 hover:bg-sand"
                }`}
              >
                <n.icon className="h-5 w-5" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={signOut}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-500 text-ink/60 hover:bg-sand"
        >
          <LogOut className="h-5 w-5" /> Sign out
        </button>
      </aside>

      {/* mobile top bar */}
      <div className="flex items-center justify-between border-b border-clay bg-white px-4 py-3 md:hidden">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="" className="h-7 w-7" />
          <span className="font-display font-600">LedgerLeaf</span>
        </div>
        <button onClick={signOut} className="text-ink/60">
          <LogOut className="h-5 w-5" />
        </button>
      </div>

      {/* content */}
      <main className="flex-1 pb-24 md:pb-0">
        <div className="border-b border-clay bg-white px-4 py-3 md:hidden">
          <CompanySwitcher />
        </div>
        <div className="mx-auto max-w-5xl p-4 md:p-8">{children}</div>
      </main>

      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-clay bg-white/95 backdrop-blur md:hidden">
        {nav.map((n) => {
          const on = pathname === n.href;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-500 ${
                on ? "text-leaf-700" : "text-ink/50"
              }`}
            >
              <n.icon className="h-5 w-5" />
              {n.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default function AppLayout({ children }) {
  return (
    <AppProvider>
      <Shell>{children}</Shell>
    </AppProvider>
  );
}
