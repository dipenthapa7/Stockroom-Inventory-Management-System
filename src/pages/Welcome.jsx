import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BellRing,
  Boxes,
  ChartColumn,
  CircleCheck,
  Moon,
  PackageCheck,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { Brand } from '../components/Layout.jsx'
import { Badge } from '../components/ui.jsx'
import { formatNPR } from '../lib/format.js'

const features = [
  { icon: ShieldCheck, title: 'Role-based access', text: 'Admin manages the catalogue; staff receive, issue and sell.' },
  { icon: PackageCheck, title: 'Movements that reconcile', text: 'Every unit in or out is logged with a reference.' },
  { icon: BellRing, title: 'Alerts that clear', text: 'A strict quantity < minimum rule, visible in real time.' },
  { icon: ChartColumn, title: 'Reports you can print', text: 'Filter by date, download CSV, print a clean sheet.' },
]

const snapshotOrder = { out: 0, low: 1, in: 2 }

export default function Welcome() {
  const { theme, toggleTheme, state } = useIms()
  const alerts = state.products.filter((p) => p.quantity < p.minimumStock)
  const snapshot = state.products
    .slice()
    .sort((a, b) => {
      const rank = (p) => (p.quantity === 0 ? 'out' : p.quantity < p.minimumStock ? 'low' : 'in')
      return snapshotOrder[rank(a)] - snapshotOrder[rank(b)] || a.id.localeCompare(b.id)
    })
    .slice(0, 3)
    .map((p) => ({
      id: p.id,
      name: p.name,
      qty: p.quantity,
      min: p.minimumStock,
      tone: p.quantity === 0 ? 'rose' : p.quantity < p.minimumStock ? 'amber' : 'teal',
    }))
  const stockValue = state.products.reduce((sum, p) => sum + p.price * p.quantity, 0)
  return (
    <main className="min-h-screen bg-[#f7f8fa] dark:bg-[#081321]">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[1.08fr_1fr]">
        <section className="relative overflow-hidden bg-navy-950 px-6 py-9 text-white sm:px-10 lg:px-14 lg:py-12">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0d2440] via-[#0a1a2e] to-[#061220]" />
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-[0.35]" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />
          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between">
              <Brand />
              <span className="chip bg-white/10 text-teal-50 ring-1 ring-inset ring-white/20">
                CSE 220 prototype
              </span>
            </div>
            <div className="mt-14 max-w-xl lg:mt-20">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-300">
                Inventory management, simplified
              </p>
              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
                Every unit
                <br />
                accounted for.
              </h1>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-300/90">
                Stockroom keeps products, stock movements, purchases and sales in one calm workspace — with
                low-stock alerts that clear themselves the moment you restock.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                <Link
                  to="/login/admin"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-teal-500 px-5 text-sm font-semibold text-navy-950 shadow-lg shadow-teal-900/30 transition hover:bg-teal-400"
                >
                  Administrator sign-in <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login/staff"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Staff sign-in
                </Link>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">Modules</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">10</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">Test cases</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">80</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">Currency</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">NPR</dd>
                </div>
              </dl>
            </div>
            <div className="relative mt-12 max-w-md lg:mt-auto">
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Catalogue snapshot
                  </p>
                  <span className="flex items-center gap-1 text-[10px] text-teal-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-400" /> live
                  </span>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {snapshot.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-[10px] font-mono text-slate-300">
                        {item.id}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-medium text-white">{item.name}</p>
                        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className={item.tone === 'rose' ? 'h-full bg-rose-400' : item.tone === 'amber' ? 'h-full bg-amber-400' : 'h-full bg-teal-400'}
                            style={{ width: `${Math.min(100, (item.qty / (item.min * 2.5)) * 100)}%` }}
                          />
                        </div>
                      </div>
                      <span className="tabular text-[11px] text-slate-300">
                        {item.qty} <span className="text-slate-400">/ {item.min}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-teal-500/10 px-3 py-2.5 text-[11px] ring-1 ring-inset ring-teal-400/20">
                  <span className="flex items-center gap-1.5 text-teal-200">
                    <BellRing className="h-3.5 w-3.5" /> {alerts.length} alert{alerts.length === 1 ? '' : 's'} need{alerts.length === 1 ? 's' : ''} attention
                  </span>
                  <span className="tabular text-teal-100">{formatNPR(stockValue)} on hand</span>
                </div>
              </div>
              <p className="mt-8 text-[11px] text-slate-400">
                Bipin Ghimire &amp; Dipen Thapa · International American University · Professor Pratik Bhusal
              </p>
            </div>
          </div>
        </section>
        <section className="relative flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="absolute right-5 top-5 lg:right-8 lg:top-8">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-navy-600 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <div className="mx-auto w-full max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">
              Choose your workspace
            </p>
            <h2 className="mt-2 text-3xl font-bold text-navy-950 dark:text-white">Sign in to Stockroom</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Two roles, two focused experiences. Admin controls the catalogue and reporting; staff runs the daily
              stock operations.
            </p>
            <div className="mt-8 space-y-3">
              <Link
                to="/login/admin"
                className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lift dark:border-white/10 dark:bg-[#0d1c2e]"
              >
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-950 text-teal-300">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-navy-950 dark:text-white">Administrator</h3>
                      <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600" />
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                      Products, low-stock thresholds, reports and full stock visibility.
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      admin@inventory.demo
                    </p>
                  </div>
                </div>
              </Link>
              <Link
                to="/login/staff"
                className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lift dark:border-white/10 dark:bg-[#0d1c2e]"
              >
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-600 text-white">
                    <Users className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-navy-950 dark:text-white">Staff member</h3>
                      <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600" />
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                      Stock-In, Stock-Out, purchase orders and sales with receipts.
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      staff@inventory.demo
                    </p>
                  </div>
                </div>
              </Link>
            </div>
            <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center gap-2">
                <Boxes className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                <p className="text-[12px] font-semibold text-navy-900 dark:text-white">Demo credentials</p>
              </div>
              <div className="mt-3 grid gap-2 text-[12px] sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-white/[0.04]">
                  <p className="font-medium text-navy-800 dark:text-slate-200">Admin</p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    admin@inventory.demo
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Admin123</p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-white/[0.04]">
                  <p className="font-medium text-navy-800 dark:text-slate-200">Staff</p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    staff@inventory.demo
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Staff123</p>
                </div>
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                <CircleCheck className="mt-0.5 h-3 w-3 shrink-0 text-teal-500" />
                Prototype data lives in this browser. Reset it any time from Test data.
              </p>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {features.map((feature) => (
                <li key={feature.title} className="flex items-start gap-2">
                  <feature.icon className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-300" />
                  <div>
                    <p className="text-[12px] font-semibold text-navy-900 dark:text-slate-100">{feature.title}</p>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">{feature.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  )
}
