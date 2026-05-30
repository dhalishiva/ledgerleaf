"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { useApp, inr } from "@/components/AppContext";
import { PageHeader, NoCompany, Loading } from "@/components/ui";

export default function InventoryPage() {
  const { supabase, active, loading } = useApp();
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: "", unit: "pcs", rate: "", quantity: "" });

  const load = useCallback(async () => {
    if (!active) return;
    const { data } = await supabase.from("stock_items").select("*").eq("company_id", active.id).order("name");
    setItems(data || []);
  }, [active, supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function add(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    await supabase.from("stock_items").insert({
      company_id: active.id,
      name: form.name.trim(),
      unit: form.unit,
      rate: Number(form.rate) || 0,
      quantity: Number(form.quantity) || 0,
    });
    setForm({ name: "", unit: "pcs", rate: "", quantity: "" });
    setShow(false);
    load();
  }

  if (loading) return <Loading />;
  if (!active) return <NoCompany />;

  const totalValue = items.reduce((s, i) => s + Number(i.rate) * Number(i.quantity), 0);

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle={`Stock value: ${inr(totalValue)}`}
        action={
          <button
            onClick={() => setShow(!show)}
            className="inline-flex items-center gap-2 rounded-full bg-leaf-600 px-4 py-2.5 text-sm font-600 text-white"
          >
            <Plus className="h-4 w-4" /> New item
          </button>
        }
      />

      {show && (
        <form onSubmit={add} className="mb-6 grid gap-3 rounded-xl2 border border-clay bg-white p-5 sm:grid-cols-4">
          <input
            autoFocus
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Item name"
            className="rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400 sm:col-span-2"
          />
          <input
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            placeholder="Unit"
            className="rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400"
          />
          <input
            type="number"
            step="0.01"
            value={form.rate}
            onChange={(e) => setForm({ ...form, rate: e.target.value })}
            placeholder="Rate"
            className="num rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400"
          />
          <input
            type="number"
            step="0.001"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            placeholder="Quantity"
            className="num rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400 sm:col-span-3"
          />
          <button className="rounded-lg bg-leaf-600 py-2.5 font-600 text-white">Add</button>
        </form>
      )}

      <div className="overflow-hidden rounded-xl2 border border-clay bg-white">
        {items.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink/50">No stock items yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-clay bg-sand/50 text-left text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Rate</th>
                <th className="px-4 py-3 text-right">Value</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id} className="border-b border-clay/60 last:border-0">
                  <td className="px-4 py-3 font-500">{i.name}</td>
                  <td className="num px-4 py-3 text-right">
                    {i.quantity} <span className="text-xs text-ink/40">{i.unit}</span>
                  </td>
                  <td className="num px-4 py-3 text-right">{inr(i.rate)}</td>
                  <td className="num px-4 py-3 text-right font-600">{inr(i.rate * i.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
