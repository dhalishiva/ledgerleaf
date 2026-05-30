"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-browser";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handle(e) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg({ ok: true, text: "Account created. You can sign in now." });
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/app");
        router.refresh();
      }
    } catch (err) {
      setMsg({ ok: false, text: err.message || "Something went wrong." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <img src="/logo.svg" alt="" className="h-10 w-10" />
          <span className="font-display text-2xl font-600">LedgerLeaf</span>
        </Link>
        <div className="rounded-xl2 border border-clay bg-white p-7 shadow-lift">
          <h1 className="font-display text-2xl font-600">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-ink/60">
            {mode === "signup"
              ? "Free forever. Start keeping your books."
              : "Sign in to your books."}
          </p>

          <form onSubmit={handle} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-500 text-ink/70">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-clay bg-sand px-3.5 py-2.5 outline-none focus:border-leaf-400 focus:ring-2 focus:ring-leaf-100"
                placeholder="you@business.com"
              />
            </div>
            <div>
              <label className="text-sm font-500 text-ink/70">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-clay bg-sand px-3.5 py-2.5 outline-none focus:border-leaf-400 focus:ring-2 focus:ring-leaf-100"
                placeholder="••••••••"
              />
            </div>
            {msg && (
              <p className={`text-sm ${msg.ok ? "text-leaf-700" : "text-red-600"}`}>
                {msg.text}
              </p>
            )}
            <button
              disabled={loading}
              className="w-full rounded-full bg-leaf-600 px-6 py-3 font-600 text-white transition hover:bg-leaf-700 disabled:opacity-60"
            >
              {loading ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink/60">
            {mode === "signup" ? "Already have an account?" : "New to LedgerLeaf?"}{" "}
            <button
              onClick={() => {
                setMode(mode === "signup" ? "signin" : "signup");
                setMsg(null);
              }}
              className="font-600 text-leaf-700 hover:underline"
            >
              {mode === "signup" ? "Sign in" : "Create one"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
