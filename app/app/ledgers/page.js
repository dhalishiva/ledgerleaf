"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { useApp, inr } from "@/components/AppContext";
import { PageHeader, NoCompany, Loading } from "@/components/ui";

export default function LedgersPage() {
  const { supabase, active, loading } = useApp();
  const [groups, setGroups] = useState([]);
  const [ledgers, setLedgers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    group_id: "",
    opening_balance: "",
    opening_type: "debit",
  });

  const load = useCallback(async () => {
    if (!active) return;
    const [{ data: g }, { data: l }] = await Promise.all([
      supabase.from("groups").select("*").eq("company_id", active.id).order("nature"),
      supabase.from("ledgers").select("*, groups(name,nature)").eq("company_id", active.id).order("name"),
    ]);
    setGroups(g || []);
    setLedgers(l || []);
    if (g?.length && !form.group_id) setForm((f) => ({ ...f, group_id: g[0].id }));
  }, [active, supabase]); // eslint-disable-line

  useEffect(() => {
    load();
  }, [load]);

  async function addLedger(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    await supabase.from("ledgers").insert({
      company_id: active.id,
      name: form.name.trim(),
      group_id: form.group_id || null,
      opening_balance: Number(form.opening_balance) || 0,
      opening_type: form.opening_type,
    });
    setForm({ name: "", group_id: groups[0]?.id || "", opening_balance: "", opening_type: "debit" });
    setShowForm(false);
    load();
  }

  if (loading) return <Loading />;
  if (!active) return <NoCompany />;

  return (
    <div>
      <PageHeader
        title="Ledgers"
        subtitle="Your chart of accounts"
        action={
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 rounded-full bg-leaf-600 px-4 py-2.5 text-sm font-600 text-white"
          >
            <Plus className="h-4 w-4" /> New ledger
          </button>
        }
      />

      {showForm && (
        <form onSubmit={addLedger} className="mb-6 grid gap-3 rounded-xl2 border border-clay bg-white p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-sm font-500 text-ink/70">Ledger name</label>
            <input
              autoFocus
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400"
              placeholder="e.g. ICICI Bank, Rent, Customer XYZ"
            />
          </div>
          <div>
            <label className="text-sm font-500 text-ink/70">Group</label>
            <select
              value={form.group_id}
              onChange={(e) => setForm({ ...form, group_id: e.target.value })}
              className="mt-1 w-full rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-500 text-ink/70">Opening balance</label>
              <input
                type="number"
                step="0.01"
                value={form.opening_balance}
                onChange={(e) => setForm({ ...form, opening_balance: e.target.value })}
                className="num mt-1 w-full rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="text-sm font-500 text-ink/70">Dr / Cr</label>
              <select
                value={form.opening_type}
                onChange={(e) => setForm({ ...form, opening_type: e.target.value })}
                className="mt-1 w-full rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400"
              >
                <option value="debit">Debit</option>
                <option value="credit">Credit</option>
              </select>
            </div>
          </div>
          <div className="flex items-end">
            <button className="w-full rounded-lg bg-leaf-600 py-2.5 font-600 text-white">Save ledger</button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl2 border border-clay bg-white">
        {ledgers.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink/50">No ledgers yet. Create your first one.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-clay bg-sand/50 text-left text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th className="px-4 py-3">Ledger</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3 text-right">Opening</th>
              </tr>
            </thead>
            <tbody>
              {ledgers.map((l) => (
                <tr key={l.id} className="border-b border-clay/60 last:border-0">
                  <td className="px-4 py-3 font-500">{l.name}</td>
                  <td className="px-4 py-3 text-ink/60">{l.groups?.name || "—"}</td>
                  <td className="num px-4 py-3 text-right">
                    {inr(l.opening_balance)}{" "}
                    <span className="text-xs text-ink/40">{l.opening_type === "debit" ? "Dr" : "Cr"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
