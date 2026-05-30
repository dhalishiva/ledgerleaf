"use client";

import { useEffect, useState, useCallback } from "react";
import { BookOpen, Receipt, Boxes, TrendingUp } from "lucide-react";
import { useApp, inr } from "@/components/AppContext";
import { PageHeader, NoCompany, Loading } from "@/components/ui";

export default function Dashboard() {
  const { supabase, active, loading } = useApp();
  const [stats, setStats] = useState(null);

  const load = useCallback(async () => {
    if (!active) return;
    const [{ count: ledgerCount }, { count: voucherCount }, { data: vouchers }, { count: stockCount }] =
      await Promise.all([
        supabase.from("ledgers").select("id", { count: "exact", head: true }).eq("company_id", active.id),
        supabase.from("vouchers").select("id", { count: "exact", head: true }).eq("company_id", active.id),
        supabase.from("vouchers").select("vtype,total").eq("company_id", active.id),
        supabase.from("stock_items").select("id", { count: "exact", head: true }).eq("company_id", active.id),
      ]);
    const sales = (vouchers || []).filter((v) => v.vtype === "sales").reduce((s, v) => s + Number(v.total), 0);
    const purchase = (vouchers || []).filter((v) => v.vtype === "purchase").reduce((s, v) => s + Number(v.total), 0);
    setStats({ ledgerCount, voucherCount, stockCount, sales, purchase });
  }, [active, supabase]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading />;
  if (!active) return <NoCompany />;

  const cards = [
    { icon: BookOpen, label: "Ledgers", value: stats?.ledgerCount ?? "—" },
    { icon: Receipt, label: "Vouchers", value: stats?.voucherCount ?? "—" },
    { icon: TrendingUp, label: "Total Sales", value: stats ? inr(stats.sales) : "—" },
    { icon: Boxes, label: "Stock items", value: stats?.stockCount ?? "—" },
  ];

  return (
    <div>
      <PageHeader title={active.name} subtitle="Financial overview" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl2 border border-clay bg-white p-5 shadow-card">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-leaf-50 text-leaf-600">
              <c.icon className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm text-ink/55">{c.label}</p>
            <p className="num mt-0.5 text-xl font-600">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl2 border border-clay bg-gradient-to-br from-ink to-ink-soft p-6 text-sand">
          <p className="text-sm text-sand/60">Sales vs Purchases</p>
          <div className="mt-4 space-y-3">
            <Bar label="Sales" value={stats?.sales || 0} max={Math.max(stats?.sales || 0, stats?.purchase || 0, 1)} color="bg-leaf-400" />
            <Bar label="Purchases" value={stats?.purchase || 0} max={Math.max(stats?.sales || 0, stats?.purchase || 0, 1)} color="bg-amber" />
          </div>
        </div>
        <div className="rounded-xl2 border border-clay bg-white p-6">
          <p className="font-display text-lg font-600">Quick start</p>
          <ol className="mt-3 space-y-2 text-sm text-ink/65">
            <li>1. Create ledgers for your accounts</li>
            <li>2. Post vouchers as you transact</li>
            <li>3. Watch your reports update live</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

function Bar({ label, value, max, color }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-sand/70">{label}</span>
        <span className="num text-sand">{inr(value)}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
