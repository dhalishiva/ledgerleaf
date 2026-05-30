"use client";
import { useApp } from "@/components/AppContext";

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-600 md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/60">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function NoCompany() {
  return (
    <div className="rounded-xl2 border border-dashed border-clay bg-white p-10 text-center">
      <p className="font-display text-xl font-600">No company yet</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-ink/60">
        Use the company switcher at the top to create your first company. We'll
        set up the standard account groups automatically.
      </p>
    </div>
  );
}

export function Loading() {
  return <div className="py-20 text-center text-ink/40">Loading…</div>;
}

export function useGuard() {
  const { active, loading } = useApp();
  return { active, loading };
}
