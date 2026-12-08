import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { Brand } from '../components/Layout.jsx'
import { Badge, Button, Field, Input } from '../components/ui.jsx'

const config = {
  admin: {
    title: 'Administrator sign-in',
    subtitle: 'Manage the catalogue, stock thresholds and reports.',
    demo: { email: 'admin@inventory.demo', password: 'Admin123' },
    icon: ShieldCheck,
    home: '/admin/dashboard',
    accent: 'from-[#0c1f37] via-[#0b1b31] to-[#0a2730]',
    points: [
      'Add, update and retire products',
      'Set minimum stock thresholds',
      'Generate and print stock reports',
    ],
  },
  staff: {
    title: 'Staff sign-in',
    subtitle: 'Record stock movements, purchases and sales.',
    demo: { email: 'staff@inventory.demo', password: 'Staff123' },
    icon: Users,
    home: '/staff/dashboard',
    accent: 'from-[#06302e] via-[#0a1f2c] to-[#0b1b31]',
    points: [
      'Receive and issue stock',
      'Record supplier purchases',
      'Complete sales with receipts',
    ],
  },
}

export default function Login({ role = 'admin' }) {
  const cfg = config[role] || config.admin
  const { login, user, theme, toggleTheme } = useIms()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [errorField, setErrorField] = useState('')
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    document.title = `${cfg.title} · Stockroom`
  }, [cfg.title])

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/staff/dashboard'} replace />
  }

  const submit = (event) => {
    event.preventDefault()
    setTouched(true)
    const result = login(role, email, password)
    if (!result.ok) {
      setError(result.error)
      setErrorField(result.field || '')
      return
    }
    setError('')
    navigate(cfg.home, { replace: true })
  }

  const fillDemo = () => {
    setEmail(cfg.demo.email)
    setPassword(cfg.demo.password)
    setError('')
    setErrorField('')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#081321] lg:grid lg:grid-cols-[1.02fr_1fr]">
      <aside className={`relative hidden overflow-hidden bg-gradient-to-br ${cfg.accent} px-10 py-10 text-white lg:flex lg:flex-col`}>
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
        <div className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <Brand />
          <Badge tone="teal" className="bg-white/10 text-teal-200 ring-white/15">Demo mode</Badge>
        </div>

        <div className="relative mt-auto max-w-md">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/15">
            <cfg.icon className="h-6 w-6 text-teal-300" />
          </span>
          <h2 className="mt-6 font-display text-3xl font-bold leading-tight">{cfg.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300/90">{cfg.subtitle}</p>
          <ul className="mt-6 space-y-2.5">
            {cfg.points.map((point) => (
              <li key={point} className="flex items-center gap-2.5 text-[13px] text-slate-300">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-teal-500/15 text-teal-300">
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2 6.2l2.4 2.4L10 3" />
                  </svg>
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-auto pt-16">
          <p className="text-[11px] leading-relaxed text-slate-400">
            Stockroom prototype · CSE 220 Software Engineering
            <br />
            Bipin Ghimire & Dipen Thapa
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/login" className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-500 transition hover:text-navy-900 dark:text-slate-400 dark:hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All workspaces
          </Link>
          <div className="flex items-center gap-2">
            <span className="lg:hidden">
              <Brand dark={false} compact />
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-navy-600 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <div className="lg:hidden">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-950 text-teal-300">
              <cfg.icon className="h-5 w-5" />
            </span>
          </div>
          <h1 className="mt-5 text-3xl font-bold text-navy-950 dark:text-white">{cfg.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{cfg.subtitle}</p>

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-[13px] text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <Field label="Email address" htmlFor="email" required error={touched && !email ? 'Enter your email address.' : ''}>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder={cfg.demo.email}
                value={email}
                invalid={Boolean(errorField === 'email' || errorField === 'role')}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
              />
            </Field>

            <Field label="Password" htmlFor="password" required error={touched && !password ? 'Enter your password.' : ''}>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="pr-11"
                  value={password}
                  invalid={Boolean(errorField === 'password')}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError('')
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            <Button type="submit" size="lg" className="w-full">
              Sign in to {role === 'admin' ? 'admin' : 'staff'} workspace
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-navy-900 dark:text-white">
                <KeyRound className="h-3.5 w-3.5 text-teal-600 dark:text-teal-300" />
                Demo {role} account
              </p>
              <button
                type="button"
                onClick={fillDemo}
                className="text-[12px] font-semibold text-teal-700 underline-offset-2 hover:underline dark:text-teal-300"
              >
                Fill credentials
              </button>
            </div>
            <p className="mt-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">{cfg.demo.email}</p>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{cfg.demo.password}</p>
          </div>

          <div className="mt-6 rounded-xl bg-slate-100/70 px-4 py-3 text-[11px] leading-relaxed text-slate-600 dark:bg-white/[0.04] dark:text-slate-400">
            <p className="font-semibold text-slate-600 dark:text-slate-300">Role restriction</p>
            <p className="mt-0.5">
              {role === 'admin'
                ? 'Staff credentials are rejected here because the account is not an administrator.'
                : 'Administrator credentials are rejected here because the account is not staff.'}
            </p>
          </div>

          <p className="mt-8 text-center text-[11px] text-slate-500">
            {role === 'admin' ? 'Need the stock floor?' : 'Need the admin workspace?'}{' '}
            <Link
              to={role === 'admin' ? '/login/staff' : '/login/admin'}
              className="font-semibold text-teal-700 underline-offset-2 hover:underline dark:text-teal-300"
            >
              {role === 'admin' ? 'Staff sign-in' : 'Administrator sign-in'}
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
