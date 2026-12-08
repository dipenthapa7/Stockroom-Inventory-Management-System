import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BellRing,
  Boxes,
  ChevronRight,
  FileBarChart,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  ReceiptText,
  ShoppingCart,
  Sun,
  X,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { evaluateLowStock } from '../lib/ims.js'
import { Avatar, Badge, Button, cx } from './ui.jsx'

export const ADMIN_NAV = [
  {
    label: 'Overview',
    items: [{ to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Catalogue',
    items: [
      { to: '/admin/products', label: 'Products', icon: Package },
      { to: '/admin/low-stock', label: 'Low-stock alerts', icon: BellRing },
    ],
  },
  {
    label: 'Insights',
    items: [{ to: '/admin/reports', label: 'Reports', icon: FileBarChart }],
  },
]

export const STAFF_NAV = [
  {
    label: 'Overview',
    items: [{ to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Catalogue',
    items: [{ to: '/staff/products', label: 'Product catalogue', icon: Package }],
  },
  {
    label: 'Operations',
    items: [
      { to: '/staff/stock-in', label: 'Stock-In', icon: ArrowDownToLine },
      { to: '/staff/stock-out', label: 'Stock-Out', icon: ArrowUpFromLine },
      { to: '/staff/purchases', label: 'Purchases', icon: ShoppingCart },
      { to: '/staff/sales', label: 'Sales', icon: ReceiptText },
    ],
  },
]

const ALL_ITEMS = [...ADMIN_NAV, ...STAFF_NAV].flatMap((s) => s.items)

export function navFor(role) {
  return role === 'admin' ? ADMIN_NAV : STAFF_NAV
}

export function pageTitleFor(pathname) {
  const match = ALL_ITEMS.filter((item) => pathname === item.to || pathname.startsWith(`${item.to}/`)).sort(
    (a, b) => b.to.length - a.to.length,
  )[0]
  if (match) return match.label
  if (pathname === '/tools') return 'Test data'
  return 'Stockroom'
}

export function Brand({ compact = false, dark = true }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Stockroom home">
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-teal-400 to-teal-700 shadow-lg shadow-teal-900/30">
        <Boxes className="h-[18px] w-[18px] text-white" strokeWidth={2.1} />
      </span>
      <span className="leading-tight">
        <span className={cx('block font-display text-[15px] font-bold tracking-tight', dark ? 'text-white' : 'text-navy-950')}>
          Stockroom
        </span>
        {!compact ? (
          <span className={cx('block text-[10px] font-medium uppercase tracking-[0.16em]', dark ? 'text-slate-400' : 'text-slate-500')}>
            Inventory system
          </span>
        ) : null}
      </span>
    </Link>
  )
}

function SidebarContent({ onNavigate }) {
  const { user, state, logout } = useIms()
  const navigate = useNavigate()
  const alerts = evaluateLowStock(state)
  const sections = navFor(user.role)

  const signOut = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-6 pt-6">
        <Brand />
        <button
          type="button"
          onClick={onNavigate}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mx-4 mb-6 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {user.role === 'admin' ? 'Admin workspace' : 'Staff workspace'}
          </p>
        </div>
        <p className="mt-1 text-[12px] leading-relaxed text-slate-400">
          {user.role === 'admin'
            ? 'Full control of products, alerts and reports.'
            : 'Receive, issue and sell stock. Product data is read-only.'}
        </p>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6">
        {sections.map((section) => (
          <div key={section.label}>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className={({ isActive }) => cx('group sidebar-link', isActive && 'sidebar-link-active')}
                >
                  <item.icon className="h-[18px] w-[18px] text-slate-400 transition group-hover:text-teal-300" strokeWidth={1.9} />
                  <span className="flex-1">{item.label}</span>
                  {item.label === 'Low-stock alerts' && alerts.count > 0 ? (
                    <span className="rounded-full bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 ring-1 ring-inset ring-amber-400/25">
                      {alerts.count}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </div>
          </div>
        ))}

        <div>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>
          <NavLink
            to="/tools"
            onClick={onNavigate}
            className={({ isActive }) => cx('sidebar-link', isActive && 'sidebar-link-active')}
          >
            <FlaskConical className="h-[18px] w-[18px] text-slate-400" strokeWidth={1.9} />
            <span className="flex-1">Test data</span>
          </NavLink>
        </div>
      </nav>

      <div className="border-t border-white/[0.07] p-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">{user.name}</p>
            <p className="truncate text-[11px] capitalize text-slate-400">{user.role} · {user.title || 'Stockroom'}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
          CSE 220 · Bipin Ghimire & Dipen Thapa
        </p>
      </div>
    </div>
  )
}

function Topbar({ onOpenMenu }) {
  const { user, state, theme, toggleTheme, logout } = useIms()
  const location = useLocation()
  const navigate = useNavigate()
  const alerts = evaluateLowStock(state)
  const title = pageTitleFor(location.pathname)

  const signOut = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#081321]/85">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-xl p-2 text-navy-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-[13px]">
          <Link to={user.role === 'admin' ? '/admin/dashboard' : '/staff/dashboard'} className="lg:hidden">
            <span className="font-display font-bold text-navy-950 dark:text-white">Stockroom</span>
          </Link>
          <span className="hidden items-center gap-2 lg:flex">
            <span className="text-slate-500 dark:text-slate-400">Workspace</span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600" />
            <span className="font-medium text-navy-800 dark:text-slate-100">{title}</span>
          </span>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <Badge tone="teal" className="hidden sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
            Demo mode
          </Badge>
          {user.role === 'admin' ? (
            <Link
              to="/admin/low-stock"
              className="relative rounded-xl p-2 text-navy-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              aria-label={`Low-stock alerts: ${alerts.count} active`}
              title={`${alerts.count} active low-stock alert${alerts.count === 1 ? '' : 's'}`}
            >
              <BellRing className="h-[18px] w-[18px]" />
              {alerts.count > 0 ? (
                <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-white">
                  {alerts.count}
                </span>
              ) : null}
            </Link>
          ) : null}
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl p-2 text-navy-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <span className="mx-1 hidden h-6 w-px bg-slate-200 dark:bg-white/10 sm:block" />
          <div className="hidden items-center gap-2.5 sm:flex">
            <Avatar name={user.name} size="sm" />
            <div className="leading-tight">
              <p className="text-[12px] font-semibold text-navy-900 dark:text-white">{user.name.split(' ')[0]}</p>
              <p className="text-[10px] capitalize text-slate-500 dark:text-slate-400">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-rose-700 dark:hover:bg-white/10"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#081321]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[266px] border-r border-white/[0.06] bg-navy-950 bg-gradient-to-b from-[#0c1f37] to-[#071425] lg:block">
        <SidebarContent onNavigate={() => {}} />
      </aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm animate-fade-in" onClick={() => setMenuOpen(false)} />
          <div className="relative h-full w-[286px] animate-slide-in-right border-r border-white/10 bg-navy-950 bg-gradient-to-b from-[#0c1f37] to-[#071425] shadow-2xl">
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-[266px]">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <div key={location.pathname} className="mx-auto max-w-[1400px] animate-fade-up">
            <Outlet />
          </div>
        </main>
        <footer className="mx-auto flex max-w-[1400px] flex-col gap-1 px-4 pb-8 text-[11px] text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>Stockroom · Inventory Management System · CSE 220 project</p>
          <p>Data is stored in this browser. Professor Pratik Bhusal.</p>
        </footer>
      </div>
    </div>
  )
}

export function RequireAuth({ children }) {
  const { user } = useIms()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return children
}

export function RequireRole({ role, children }) {
  const { user } = useIms()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (user.role !== role) {
    return <AccessDeniedView role={user.role} attempted={location.pathname} />
  }
  return children
}

export function AccessDeniedView({ role, attempted }) {
  const navigate = useNavigate()
  const { logout, user } = useIms()
  const home = role === 'admin' ? '/admin/dashboard' : '/staff/dashboard'
  const attemptedLabel = attempted === '/admin/products/new' ? 'Add Product' : pageTitleFor(attempted)

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-16 dark:bg-[#081321]">
      <div className="w-full max-w-lg text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:ring-rose-400/20">
          <ArrowLeftRight className="h-7 w-7" strokeWidth={1.8} />
        </span>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-rose-700 dark:text-rose-300">Access denied</p>
        <h1 className="mt-2 text-2xl font-bold text-navy-950 dark:text-white sm:text-3xl">
          This area is for {role === 'admin' ? 'staff' : 'administrator'} accounts
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Access is denied because the account has the {role} role. {attemptedLabel !== 'Stockroom' ? `“${attemptedLabel}” ` : 'This page '}
          is restricted. Staff accounts can read product information but cannot add, update or delete products.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Button variant="primary" onClick={() => navigate(home, { replace: true })}>
            Go to {role} dashboard
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              logout()
              navigate('/', { replace: true })
            }}
          >
            Sign out
          </Button>
        </div>
        {user ? (
          <p className="mt-6 text-[12px] text-slate-500">
            Signed in as {user.email} · {user.role}
          </p>
        ) : null}
      </div>
    </div>
  )
}
