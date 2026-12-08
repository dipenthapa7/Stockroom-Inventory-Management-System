import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { AlertTriangle, Check, Info, Search, X } from 'lucide-react'

export const cx = clsx

export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg className={cx('animate-spin', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3.5" />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M12 2a10 10 0 0 1 10 10h-3.5A6.5 6.5 0 0 0 12 5.5V2z"
      />
    </svg>
  )
}

const buttonVariants = {
  primary:
    'bg-teal-700 text-white shadow-sm hover:bg-teal-800 active:scale-[0.99] disabled:bg-slate-200 disabled:text-navy-600 disabled:shadow-none dark:disabled:bg-white/10 dark:disabled:text-slate-300',
  navy: 'bg-navy-900 text-white shadow-sm hover:bg-navy-800 active:scale-[0.99] dark:bg-white dark:text-navy-950 dark:hover:bg-slate-200 disabled:bg-slate-200 disabled:text-navy-600 disabled:shadow-none dark:disabled:bg-white/10 dark:disabled:text-slate-300',
  secondary:
    'border border-slate-300 bg-white text-navy-800 shadow-sm hover:border-slate-400 hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-100 dark:hover:bg-white/[0.08] disabled:border-slate-200 disabled:bg-slate-50 disabled:text-navy-500 dark:disabled:border-white/10 dark:disabled:bg-transparent dark:disabled:text-slate-400',
  ghost:
    'text-navy-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 disabled:text-navy-500 dark:disabled:text-slate-300',
  danger: 'bg-rose-600 text-white shadow-sm hover:bg-rose-700 active:scale-[0.99] disabled:bg-slate-200 disabled:text-navy-600 disabled:shadow-none dark:disabled:bg-white/10 dark:disabled:text-slate-300',
  soft: 'bg-teal-50 text-teal-800 hover:bg-teal-100 dark:bg-teal-500/10 dark:text-teal-200 dark:hover:bg-teal-500/15 disabled:text-teal-800 dark:disabled:text-teal-200',
}

const buttonSizes = {
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  children,
  ...props
}) {
  return (
    <button
      className={cx(
        'inline-flex select-none items-center justify-center font-medium transition duration-200 disabled:cursor-not-allowed',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Spinner /> : Icon ? <Icon className="h-4 w-4" strokeWidth={2} /> : null}
      {children}
      {IconRight ? <IconRight className="h-4 w-4" strokeWidth={2} /> : null}
    </button>
  )
}

export function Card({ className, children, as: Tag = 'div', ...props }) {
  return (
    <Tag className={cx('surface', className)} {...props}>
      {children}
    </Tag>
  )
}

export function LinkCard({ className, children, ...props }) {
  return (
    <div className={cx('surface card-hover', className)} {...props}>
      {children}
    </div>
  )
}

const badgeTones = {
  neutral:
    'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10',
  teal: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200 dark:bg-teal-500/10 dark:text-teal-200 dark:ring-teal-400/20',
  amber:
    'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-400/20',
  rose: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-400/20',
  navy: 'bg-navy-50 text-navy-800 ring-1 ring-inset ring-navy-200 dark:bg-white/[0.06] dark:text-slate-200 dark:ring-white/10',
  violet:
    'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200 dark:bg-violet-500/10 dark:text-violet-200 dark:ring-violet-400/20',
}

export function Badge({ tone = 'neutral', className, children, icon: Icon }) {
  return (
    <span className={cx('chip', badgeTones[tone], className)}>
      {Icon ? <Icon className="h-3 w-3" strokeWidth={2.4} /> : null}
      {children}
    </span>
  )
}

export function StockBadge({ status }) {
  if (status === 'out') return <Badge tone="rose">Out of stock</Badge>
  if (status === 'low') return <Badge tone="amber">Low stock</Badge>
  return <Badge tone="teal">In stock</Badge>
}

export function Field({ label, htmlFor, hint, error, required, children, className }) {
  return (
    <div className={className}>
      {label ? (
        <label className="field-label" htmlFor={htmlFor}>
          {label}
          {required ? <span className="text-rose-500">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="mt-1.5 flex items-start gap-1 text-[12px] font-medium text-rose-600 dark:text-rose-300" role="alert">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
}

export function Input({ className, invalid, ...props }) {
  return <input className={cx('input-base', invalid && 'input-error', className)} {...props} />
}

export function Textarea({ className, invalid, ...props }) {
  return (
    <textarea
      className={cx('input-base min-h-[84px] resize-y', invalid && 'input-error', className)}
      {...props}
    />
  )
}

export function Select({ className, invalid, children, ...props }) {
  return (
    <div className="relative">
      <select
        className={cx('input-base appearance-none pr-9', invalid && 'input-error', className)}
        {...props}
      >
        {children}
      </select>
      <svg
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.06l3.71-3.83a.75.75 0 1 1 1.08 1.04l-4.25 4.39a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className, ...props }) {
  return (
    <div className={cx('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-base pl-9"
        {...props}
      />
    </div>
  )
}

export function PageHeader({ eyebrow, title, description, actions, className }) {
  return (
    <div className={cx('flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-300">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-bold text-navy-950 dark:text-white sm:text-[28px]">{title}</h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function SectionHeading({ title, description, actions, className }) {
  return (
    <div className={cx('flex flex-wrap items-end justify-between gap-3', className)}>
      <div>
        <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">{description}</p>
        ) : null}
      </div>
      {actions}
    </div>
  )
}

export function StatCard({ label, value, note, icon: Icon, tone = 'teal', className, children }) {
  const tones = {
    teal: 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300',
    navy: 'bg-navy-50 text-navy-700 dark:bg-white/[0.06] dark:text-slate-200',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-200',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-200',
    violet: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-200',
  }
  return (
    <div className={cx('surface p-5 transition duration-300 hover:shadow-lift', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
        {Icon ? (
          <span className={cx('grid h-9 w-9 place-items-center rounded-xl', tones[tone])}>
            <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
        ) : null}
      </div>
      <p className="tabular mt-3 text-[26px] font-semibold leading-none tracking-tight text-navy-950 dark:text-white">
        {value}
      </p>
      {note ? <p className="mt-2 text-[12px] text-slate-500 dark:text-slate-400">{note}</p> : null}
      {children}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cx('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      {Icon ? (
        <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-500">
          <Icon className="h-6 w-6" strokeWidth={1.7} />
        </span>
      ) : null}
      <h3 className="text-[15px] font-semibold text-navy-900 dark:text-white">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

export function TableWrap({ children, className, maxHeight }) {
  return (
    <div className={cx('scrollbar-thin overflow-x-auto', className)} style={maxHeight ? { maxHeight, overflowY: 'auto' } : undefined}>
      {children}
    </div>
  )
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  const panelRef = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.activeElement
    panelRef.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [open, onClose])

  if (!open) return null
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-navy-950/55 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cx(
          'relative z-10 flex max-h-[92dvh] w-full animate-scale-in flex-col rounded-t-3xl bg-white shadow-2xl dark:bg-[#0d1c2e] sm:max-h-[88dvh] sm:rounded-2xl',
          sizes[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 dark:border-white/10">
          <div>
            <h2 className="text-base font-semibold text-navy-950 dark:text-white">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? (
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-6 py-4 dark:border-white/10">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', tone = 'danger', loading }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        This action is recorded in the audit trail. You can reload the demo data at any time from
        Test data.
      </p>
    </Modal>
  )
}

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const push = useCallback(
    (toast) => {
      const id = Math.random().toString(36).slice(2)
      const entry = { id, tone: 'success', duration: 4000, ...toast }
      setToasts((list) => [...list, entry])
      if (entry.duration) setTimeout(() => dismiss(id), entry.duration)
      return id
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({
      push,
      success: (title, description) => push({ title, description, tone: 'success' }),
      error: (title, description) => push({ title, description, tone: 'error' }),
      info: (title, description) => push({ title, description, tone: 'info' }),
      dismiss,
    }),
    [push, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-auto sm:items-end sm:p-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex w-full max-w-sm animate-slide-in-right items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lift dark:border-white/10 dark:bg-[#0e1e31]"
          >
            <span
              className={cx(
                'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full',
                toast.tone === 'error'
                  ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
                  : toast.tone === 'info'
                    ? 'bg-navy-100 text-navy-700 dark:bg-white/10 dark:text-slate-200'
                    : 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
              )}
            >
              {toast.tone === 'error' ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : toast.tone === 'info' ? (
                <Info className="h-3.5 w-3.5" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-navy-950 dark:text-white">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {toast.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="rounded p-1 text-slate-500 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}

export function Tabs({ tabs, value, onChange, className }) {
  return (
    <div
      className={cx(
        'inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/70 p-1 dark:border-white/10 dark:bg-white/[0.04]',
        className,
      )}
      role="tablist"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cx(
            'rounded-lg px-3 py-1.5 text-[13px] font-medium transition',
            value === tab.value
              ? 'bg-white text-navy-900 shadow-sm dark:bg-white/10 dark:text-white'
              : 'text-slate-600 hover:text-navy-800 dark:text-slate-400 dark:hover:text-white',
          )}
        >
          {tab.label}
          {typeof tab.count === 'number' ? (
            <span className="ml-1.5 text-[11px] text-slate-500">{tab.count}</span>
          ) : null}
        </button>
      ))}
    </div>
  )
}

export function ProgressBar({ value, max = 100, tone = 'teal', className }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  const tones = {
    teal: 'bg-teal-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
    navy: 'bg-navy-700',
  }
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10', className)}>
      <div className={cx('h-full rounded-full transition-all duration-500', tones[tone])} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Avatar({ name, size = 'md', className }) {
  const sizes = { sm: 'h-8 w-8 text-[11px]', md: 'h-9 w-9 text-xs', lg: 'h-11 w-11 text-sm' }
  const label = (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
  return (
    <span
      className={cx(
        'grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-teal-700 font-semibold text-white ring-2 ring-white/20',
        sizes[size],
        className,
      )}
      aria-hidden="true"
    >
      {label}
    </span>
  )
}

export function KeyValue({ label, value, className }) {
  return (
    <div className={className}>
      <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-navy-900 dark:text-slate-100">{value}</dd>
    </div>
  )
}
