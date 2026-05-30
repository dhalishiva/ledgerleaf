import Link from "next/link";
import {
  BookOpen,
  Receipt,
  BarChart3,
  Boxes,
  ShieldCheck,
  Smartphone,
  Zap,
  ArrowRight,
  Check,
} from "lucide-react";

const features = [
  { icon: BookOpen, title: "Ledgers & Groups", body: "Tally-style chart of accounts with pre-seeded groups. Add ledgers in seconds." },
  { icon: Receipt, title: "Vouchers", body: "Payment, receipt, contra, journal, sales and purchase — true double-entry." },
  { icon: BarChart3, title: "Live Reports", body: "Balance Sheet, Profit & Loss, Trial Balance and Day Book, updated in real time." },
  { icon: Boxes, title: "Inventory", body: "Track stock items, units, rates and quantities alongside your books." },
  { icon: ShieldCheck, title: "Secure by design", body: "Row-level security means your company data is only ever visible to you." },
  { icon: Smartphone, title: "Works everywhere", body: "Phone, tablet or desktop. No install, no setup — just open and go." },
];

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      {/* nav */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <img src="/logo.svg" alt="LedgerLeaf" className="h-9 w-9" />
          <span className="font-display text-xl font-600 tracking-tight">LedgerLeaf</span>
        </div>
        <nav className="hidden items-center gap-8 text-sm font-500 text-ink/70 md:flex">
          <a href="#features" className="hover:text-ink">Features</a>
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#pricing" className="hover:text-ink">Pricing</a>
        </nav>
        <Link
          href="/app"
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-600 text-sand transition hover:bg-ink-soft"
        >
          Open app
        </Link>
      </header>

      {/* hero */}
      <section className="relative mx-auto max-w-6xl px-5 pb-20 pt-12 md:pt-20">
        <div className="absolute -right-32 -top-24 h-96 w-96 rounded-full bg-leaf-200/40 blur-3xl" />
        <div className="absolute -left-32 top-40 h-80 w-80 rounded-full bg-amber/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="rise inline-flex items-center gap-2 rounded-full border border-leaf-300 bg-leaf-50 px-3.5 py-1.5 text-xs font-600 text-leaf-700">
            <Zap className="h-3.5 w-3.5" /> Free forever · No credit card
          </span>
          <h1 className="rise rise-1 mt-6 font-display text-5xl font-600 leading-[1.02] tracking-tight md:text-7xl">
            Accounting that feels
            <span className="italic text-leaf-600"> light </span>
            as a leaf.
          </h1>
          <p className="rise rise-2 mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
            A free, web-based alternative to heavyweight accounting software.
            Keep your ledgers, post vouchers, track stock and read your Balance
            Sheet — all from the browser, on any device.
          </p>
          <div className="rise rise-3 mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/app"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-leaf-600 px-7 py-3.5 text-base font-600 text-white shadow-lift transition hover:bg-leaf-700"
            >
              Start for free
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-full border border-clay bg-white/60 px-7 py-3.5 text-base font-600 text-ink transition hover:bg-white"
            >
              See features
            </a>
          </div>
          <div className="rise rise-4 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink/55">
            <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-leaf-500" /> Double-entry engine</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-leaf-500" /> GST-ready ledgers</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-leaf-500" /> Mobile friendly</span>
          </div>
        </div>

        {/* mock dashboard card */}
        <div className="rise rise-4 relative mt-16 rounded-xl2 border border-clay bg-white p-2 shadow-lift">
          <div className="rounded-[1rem] bg-gradient-to-br from-ink to-ink-soft p-6 md:p-10">
            <div className="flex items-center justify-between">
              <p className="font-display text-lg text-sand">Acme Traders · FY 2025-26</p>
              <span className="rounded-full bg-leaf-500/20 px-3 py-1 text-xs font-600 text-leaf-200">Live</span>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ["Cash & Bank", "₹4,82,300"],
                ["Receivables", "₹1,15,900"],
                ["Sales (MTD)", "₹7,60,000"],
                ["Net Profit", "₹2,18,400"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                  <p className="text-xs text-sand/60">{k}</p>
                  <p className="num mt-1 text-lg font-600 text-sand">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* features */}
      <section id="features" className="relative mx-auto max-w-6xl px-5 py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl font-600 tracking-tight md:text-5xl">
            Everything you need to keep the books.
          </h2>
          <p className="mt-4 text-lg text-ink/65">
            The familiar accounting workflow, rebuilt for the web with a UI that
            doesn't fight you.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-xl2 border border-clay bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-leaf-50 text-leaf-600 ring-1 ring-leaf-100 transition group-hover:bg-leaf-600 group-hover:text-white">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-xl font-600">{f.title}</h3>
              <p className="mt-2 text-ink/65">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section id="how" className="relative bg-ink py-20 text-sand">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-4xl font-600 tracking-tight md:text-5xl">
            Up and running in three steps.
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              ["01", "Create your company", "Set your name, financial year and GSTIN. We seed the standard account groups for you."],
              ["02", "Add ledgers & post vouchers", "Build your chart of accounts and record transactions with a clean double-entry form."],
              ["03", "Read your reports", "Balance Sheet, P&L, Trial Balance and Day Book update the moment you save."],
            ].map(([n, t, b]) => (
              <div key={n}>
                <p className="num text-5xl font-600 text-leaf-400">{n}</p>
                <h3 className="mt-4 font-display text-2xl font-600">{t}</h3>
                <p className="mt-2 text-sand/65">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* pricing */}
      <section id="pricing" className="relative mx-auto max-w-3xl px-5 py-24 text-center">
        <h2 className="font-display text-4xl font-600 tracking-tight md:text-5xl">
          One plan. It's free.
        </h2>
        <p className="mt-4 text-lg text-ink/65">
          No tiers, no seats, no surprise bills. LedgerLeaf is open and free to use.
        </p>
        <div className="mx-auto mt-10 max-w-sm rounded-xl2 border border-clay bg-white p-8 shadow-lift">
          <p className="font-display text-6xl font-600">₹0</p>
          <p className="mt-1 text-ink/55">forever</p>
          <ul className="mt-6 space-y-3 text-left">
            {["Unlimited ledgers & vouchers", "All reports", "Inventory tracking", "Secure cloud storage", "Works on every device"].map((i) => (
              <li key={i} className="flex items-center gap-2.5">
                <Check className="h-5 w-5 shrink-0 text-leaf-500" />
                <span className="text-ink/80">{i}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/app"
            className="mt-8 block rounded-full bg-leaf-600 px-6 py-3.5 text-base font-600 text-white transition hover:bg-leaf-700"
          >
            Open the app
          </Link>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-clay bg-sand">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="" className="h-7 w-7" />
            <span className="font-display font-600">LedgerLeaf</span>
          </div>
          <p className="text-sm text-ink/50">
            Free & open accounting · Built with Next.js + Supabase
          </p>
        </div>
      </footer>
    </main>
  );
}
