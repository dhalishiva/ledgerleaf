"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const supabase = createClient();
  const [companies, setCompanies] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCompanies = useCallback(async () => {
    const { data } = await supabase
      .from("companies")
      .select("*")
      .order("created_at", { ascending: true });
    setCompanies(data || []);
    setActiveId((prev) => prev || data?.[0]?.id || null);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const active = companies.find((c) => c.id === activeId) || null;

  return (
    <Ctx.Provider
      value={{ supabase, companies, active, activeId, setActiveId, loading, loadCompanies }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const inr = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(n || 0));
