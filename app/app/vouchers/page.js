"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { useApp, inr } from "@/components/AppContext";
import { PageHeader, NoCompany, Loading } from "@/components/ui";

const VTYPES = [
  ["payment", "Payment"],
  ["receipt", "Receipt"],
  ["contra", "Contra"],
  ["journal", "Journal"],
  ["sales", "Sales"],
  ["purchase", "Purchase"],
];

export default function VouchersPage() {
  const { supabase, active, loading } = useApp();
  const [ledgers, setLedgers] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    if (!active) return;
    const [{ data: l }, { data: v }] = await Promise.all([
      supabase.from("ledgers").select("id,name").eq("company_id", active.id).order("name"),
      supabase
        .from("vouchers")
        .select("*, voucher_entries(amount,dc,ledgers(name))")
        .eq("company_id", active.id)
        .order("vdate", { ascending: false })
        .limit(50),
    ]);
    setLedgers(l || []);
    setVouchers(v || []);
  }, [active, supabase]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading />;
  if (!active) return <NoCompany />;

  return (
    <div>
      <PageHeader
        title="Vouchers"
        subtitle="Record transactions with double-entry"
        action={
          <button
            onClick={() => setOpen(true)}
            disabled={ledgers.length < 1}
            className="inline-flex items-center gap-2 rounded-full bg-leaf-600 px-4 py-2.5 text-sm font-600 text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> New voucher
          </button>
        }
      />

      {ledgers.length < 1 && (
        <p className="mb-4 rounded-lg bg-amber/10 px-4 py-3 text-sm text-ink/70">
          Add at least one ledger before creating vouchers.
        </p>
      )}

      <div className="space-y-2">
        {vouchers.length === 0 ? (
          <p className="rounded-xl2 border border-clay bg-white p-8 text-center text-sm text-ink/50">
            No vouchers yet.
          </p>
        ) : (
          vouchers.map((v) => (
            <div key={v.id} className="rounded-xl border border-clay bg-white p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-leaf-50 px-2 py-0.5 text-xs font-600 capitalize text-leaf-700">
                    {v.vtype}
                  </span>
                  <span className="text-sm text-ink/50">{v.vdate}</span>
                </div>
                <span className="num font-600">{inr(v.total)}</span>
              </div>
              {v.narration && <p className="mt-1.5 text-sm text-ink/60">{v.narration}</p>}
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/55">
                {v.voucher_entries?.map((e, i) => (
                  <span key={i} className="num">
                    {e.ledgers?.name} {e.dc === "debit" ? "Dr" : "Cr"} {inr(e.amount)}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {open && (
        <VoucherModal
          ledgers={ledgers}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            load();
          }}
        />
      )}
    </div>
  );
}

function VoucherModal({ ledgers, onClose, onSaved }) {
  const { supabase, active } = useApp();
  const [vtype, setVtype] = useState("payment");
  const [vdate, setVdate] = useState(new Date().toISOString().slice(0, 10));
  const [narration, setNarration] = useState("");
  const [lines, setLines] = useState([
    { ledger_id: ledgers[0]?.id || "", dc: "debit", amount: "" },
    { ledger_id: ledgers[0]?.id || "", dc: "credit", amount: "" },
  ]);
  const [err, setErr] = useState(null);
  const [saving, setSaving] = useState(false);

  const totalDr = lines.filter((l) => l.dc === "debit").reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const totalCr = lines.filter((l) => l.dc === "credit").reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const balanced = totalDr === totalCr && totalDr > 0;

  function setLine(i, patch) {
    setLines(lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }

  async function save() {
    setErr(null);
    if (!balanced) {
      setErr("Debit and credit totals must match and be greater than zero.");
      return;
    }
    if (lines.some((l) => !l.ledger_id)) {
      setErr("Every line needs a ledger.");
      return;
    }
    setSaving(true);
    const { data: v, error } = await supabase
      .from("vouchers")
      .insert({
        company_id: active.id,
        vtype,
        vdate,
        narration,
        total: totalDr,
      })
      .select()
      .single();
    if (error) {
      setErr(error.message);
      setSaving(false);
      return;
    }
    const entries = lines.map((l) => ({
      voucher_id: v.id,
      ledger_id: l.ledger_id,
      amount: Number(l.amount),
      dc: l.dc,
    }));
    await supabase.from("voucher_entries").insert(entries);
    setSaving(false);
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-xl2 border border-clay bg-white p-5 shadow-lift sm:rounded-xl2">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-600">New voucher</h2>
          <button onClick={onClose} className="text-ink/50">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-500 text-ink/70">Type</label>
            <select
              value={vtype}
              onChange={(e) => setVtype(e.target.value)}
              className="mt-1 w-full rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400"
            >
              {VTYPES.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-500 text-ink/70">Date</label>
            <input
              type="date"
              value={vdate}
              onChange={(e) => setVdate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-clay bg-sand px-3 py-2 outline-none focus:border-leaf-400"
            />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {lines.map((l, i) => (
            <div key={i} className="flex items-center gap-2">
              <select
                value={l.ledger_id}
                onChange={(e) => setLine(i, { ledger_id: e.target.value })}
                className="min-w-0 flex-1 rounded-lg border border-clay bg-sand px-2.5 py-2 text-sm outline-none focus:border-leaf-400"
              >
                {ledgers.map((lg) => (
                  <option key={lg.id} value={lg.id}>
                    {lg.name}
                  </option>
                ))}
              </select>
              <select
                value={l.dc}
                onChange={(e) => setLine(i, { dc: e.target.value })}
                className="rounded-lg border border-clay bg-sand px-2 py-2 text-sm outline-none focus:border-leaf-400"
              >
                <option value="debit">Dr</option>
                <option value="credit">Cr</option>
              </select>
              <input
                type="number"
                step="0.01"
                value={l.amount}
                onChange={(e) => setLine(i, { amount: e.target.value })}
                placeholder="0.00"
                className="num w-24 rounded-lg border border-clay bg-sand px-2.5 py-2 text-sm outline-none focus:border-leaf-400"
              />
              {lines.length > 2 && (
                <button onClick={() => setLines(lines.filter((_, idx) => idx !== i))} className="text-ink/40">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          <button
            onClick={() => setLines([...lines, { ledger_id: ledgers[0]?.id || "", dc: "debit", amount: "" }])}
            className="inline-flex items-center gap-1.5 text-sm font-500 text-leaf-700"
          >
            <Plus className="h-4 w-4" /> Add line
          </button>
        </div>

        <div className="mt-4">
          <input
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            placeholder="Narration (optional)"
            className="w-full rounded-lg border border-clay bg-sand px-3 py-2 text-sm outline-none focus:border-leaf-400"
          />
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg bg-sand px-4 py-3 text-sm">
          <span className="num">
            Dr {inr(totalDr)} · Cr {inr(totalCr)}
          </span>
          <span className={`font-600 ${balanced ? "text-leaf-700" : "text-amber"}`}>
            {balanced ? "Balanced" : "Not balanced"}
          </span>
        </div>

        {err && <p className="mt-3 text-sm text-red-600">{err}</p>}

        <button
          onClick={save}
          disabled={saving || !balanced}
          className="mt-4 w-full rounded-full bg-leaf-600 py-3 font-600 text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save voucher"}
        </button>
      </div>
    </div>
  );
}
