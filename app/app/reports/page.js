"use client";

import { useEffect, useState, useCallback } from "react";
import { useApp, inr } from "@/components/AppContext";
import { PageHeader, NoCompany, Loading } from "@/components/ui";

const TABS = ["Trial Balance", "Profit & Loss", "Balance Sheet", "Day Book"];

export default function ReportsPage() {
  const { supabase, active, loading } = useApp();
  const [tab, setTab] = useState("Trial Balance");
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    if (!active) return;
    setData(null);
    const [{ data: ledgers }, { data: vouchers }] = await Promise.all([
      supabase.from("ledgers").select("*, groups(name,nature)").eq("company_id", active.id),
      supabase
        .from("vouchers")
        .select("*, voucher_entries(amount,dc,ledger_id)")
        .eq("company_id", active.id)
        .order("vdate", { ascending: false }),
    ]);

    // compute net balance per ledger (debit positive)
    const bal = {};
    (ledgers || []).forEach((l) => {
      bal[l.id] = {
        name: l.name,
        nature: l.groups?.nature || "asset",
        group: l.groups?.name || "—",
        amt: l.opening_type === "debit" ? Number(l.opening_balance) : -Number(l.opening_balance),
      };
    });
    (vouchers || []).forEach((v) =>
      v.voucher_entries?.forEach((e) => {
        if (!bal[e.ledger_id]) return;
        bal[e.ledger_id].amt += e.dc === "debit" ? Number(e.amount) : -Number(e.amount);
      })
    );

    setData({ bal: Object.values(bal), vouchers: vouchers || [] });
  }, [active, supabase]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading />;
  if (!active) return <NoCompany />;

  return (
    <div>
      <PageHeader title="Reports" subtitle={`${active.name} · live figures`} />
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-600 transition ${
              tab === t ? "bg-ink text-sand" : "border border-clay bg-white text-ink/70"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {!data ? (
        <Loading />
      ) : tab === "Trial Balance" ? (
        <TrialBalance bal={data.bal} />
      ) : tab === "Profit & Loss" ? (
        <ProfitLoss bal={data.bal} />
      ) : tab === "Balance Sheet" ? (
        <BalanceSheet bal={data.bal} />
      ) : (
        <DayBook vouchers={data.vouchers} />
      )}
    </div>
  );
}

function Card({ children }) {
  return <div className="overflow-hidden rounded-xl2 border border-clay bg-white">{children}</div>;
}

function Row({ label, value, dc, bold }) {
  return (
    <div className={`flex items-center justify-between px-4 py-2.5 ${bold ? "font-600" : ""}`}>
      <span className={bold ? "" : "text-ink/75"}>{label}</span>
      <span className="num">
        {inr(Math.abs(value))} {dc && <span className="text-xs text-ink/40">{dc}</span>}
      </span>
    </div>
  );
}

function TrialBalance({ bal }) {
  const rows = bal.filter((b) => Math.abs(b.amt) > 0.001);
  const totalDr = rows.filter((r) => r.amt > 0).reduce((s, r) => s + r.amt, 0);
  const totalCr = rows.filter((r) => r.amt < 0).reduce((s, r) => s - r.amt, 0);
  return (
    <Card>
      <div className="divide-y divide-clay/60">
        {rows.map((r) => (
          <Row key={r.name} label={r.name} value={r.amt} dc={r.amt >= 0 ? "Dr" : "Cr"} />
        ))}
      </div>
      <div className="flex justify-between border-t border-clay bg-sand/50 px-4 py-3 font-600">
        <span>Total</span>
        <span className="num">
          Dr {inr(totalDr)} · Cr {inr(totalCr)}
        </span>
      </div>
    </Card>
  );
}

function ProfitLoss({ bal }) {
  // income: credit nature (amt negative = income). expense: debit nature.
  const income = bal.filter((b) => b.nature === "income");
  const expense = bal.filter((b) => b.nature === "expense");
  const totalIncome = income.reduce((s, b) => s - b.amt, 0); // credit positive
  const totalExpense = expense.reduce((s, b) => s + b.amt, 0); // debit positive
  const net = totalIncome - totalExpense;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <p className="border-b border-clay bg-sand/50 px-4 py-2.5 text-sm font-600 uppercase tracking-wide text-ink/50">
          Income
        </p>
        <div className="divide-y divide-clay/60">
          {income.filter((b) => Math.abs(b.amt) > 0.001).map((b) => (
            <Row key={b.name} label={b.name} value={b.amt} />
          ))}
        </div>
        <Row label="Total income" value={totalIncome} bold />
      </Card>
      <Card>
        <p className="border-b border-clay bg-sand/50 px-4 py-2.5 text-sm font-600 uppercase tracking-wide text-ink/50">
          Expenses
        </p>
        <div className="divide-y divide-clay/60">
          {expense.filter((b) => Math.abs(b.amt) > 0.001).map((b) => (
            <Row key={b.name} label={b.name} value={b.amt} />
          ))}
        </div>
        <Row label="Total expenses" value={totalExpense} bold />
      </Card>
      <div className="md:col-span-2">
        <div className={`rounded-xl2 border p-5 text-center ${net >= 0 ? "border-leaf-200 bg-leaf-50" : "border-amber/30 bg-amber/10"}`}>
          <p className="text-sm text-ink/60">{net >= 0 ? "Net Profit" : "Net Loss"}</p>
          <p className="num mt-1 font-display text-3xl font-600">{inr(Math.abs(net))}</p>
        </div>
      </div>
    </div>
  );
}

function BalanceSheet({ bal }) {
  const assets = bal.filter((b) => b.nature === "asset");
  const liabilities = bal.filter((b) => b.nature === "liability");
  const income = bal.filter((b) => b.nature === "income").reduce((s, b) => s - b.amt, 0);
  const expense = bal.filter((b) => b.nature === "expense").reduce((s, b) => s + b.amt, 0);
  const profit = income - expense;
  const totalAssets = assets.reduce((s, b) => s + b.amt, 0);
  const totalLiab = liabilities.reduce((s, b) => s - b.amt, 0) + profit;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <p className="border-b border-clay bg-sand/50 px-4 py-2.5 text-sm font-600 uppercase tracking-wide text-ink/50">
          Liabilities
        </p>
        <div className="divide-y divide-clay/60">
          {liabilities.filter((b) => Math.abs(b.amt) > 0.001).map((b) => (
            <Row key={b.name} label={b.name} value={b.amt} />
          ))}
          <Row label="Profit & Loss A/c" value={-profit} />
        </div>
        <Row label="Total" value={totalLiab} bold />
      </Card>
      <Card>
        <p className="border-b border-clay bg-sand/50 px-4 py-2.5 text-sm font-600 uppercase tracking-wide text-ink/50">
          Assets
        </p>
        <div className="divide-y divide-clay/60">
          {assets.filter((b) => Math.abs(b.amt) > 0.001).map((b) => (
            <Row key={b.name} label={b.name} value={b.amt} />
          ))}
        </div>
        <Row label="Total" value={totalAssets} bold />
      </Card>
    </div>
  );
}

function DayBook({ vouchers }) {
  return (
    <Card>
      <div className="divide-y divide-clay/60">
        {vouchers.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink/50">No transactions.</p>
        ) : (
          vouchers.map((v) => (
            <div key={v.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <span className="rounded-md bg-leaf-50 px-2 py-0.5 text-xs font-600 capitalize text-leaf-700">
                  {v.vtype}
                </span>
                <span className="ml-2 text-sm text-ink/50">{v.vdate}</span>
                {v.narration && <p className="mt-0.5 text-sm text-ink/60">{v.narration}</p>}
              </div>
              <span className="num font-600">{inr(v.total)}</span>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
