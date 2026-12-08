import { Link } from 'react-router-dom'
import { PackageSearch } from 'lucide-react'
import { formatNPR } from '../lib/format.js'
import { findSupplier, stockStatus } from '../lib/ims.js'
import { StockBadge } from './ui.jsx'

export function ProductSelect({
  products,
  value,
  onChange,
  suppliers = [],
  invalid = false,
  id = 'product',
  disabled = false,
}) {
  const selected = products.find((p) => p.id === value)
  const supplier = selected ? findSupplier({ suppliers }, selected.supplierId) : null

  return (
    <div>
      <div className="relative">
        <select
          id={id}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`input-base appearance-none pr-9 ${invalid ? 'input-error' : ''}`}
        >
          <option value="">Select a product…</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.id} — {product.name} · {product.quantity} in stock
            </option>
          ))}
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

      {selected ? (
        <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-navy-900 dark:text-white">{selected.name}</p>
              <p className="mt-0.5 line-clamp-1 text-[12px] text-slate-500 dark:text-slate-400">
                {selected.description || 'No description'}
              </p>
            </div>
            <StockBadge status={stockStatus(selected)} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-[12px] sm:grid-cols-4">
            <div>
              <dt className="text-slate-500">Unit price</dt>
              <dd className="tabular mt-0.5 font-semibold text-navy-900 dark:text-slate-100">{formatNPR(selected.price)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">In stock</dt>
              <dd className="tabular mt-0.5 font-semibold text-navy-900 dark:text-slate-100">
                {selected.quantity} units
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Minimum</dt>
              <dd className="tabular mt-0.5 font-semibold text-navy-900 dark:text-slate-100">
                {selected.minimumStock}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-slate-500">Supplier</dt>
              <dd className="mt-0.5 truncate font-semibold text-navy-900 dark:text-slate-100">
                {supplier ? supplier.name : 'Not assigned'}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  )
}

export function ProductEmptyHint({ to = '/admin/products/new', label = 'Add a product' }) {
  return (
    <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-dashed border-slate-300 bg-white/60 p-3 text-[12px] text-slate-500 dark:border-white/15 dark:bg-white/[0.02] dark:text-slate-400">
      <PackageSearch className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
      <p>
        No products are available yet.{' '}
        <Link to={to} className="font-semibold text-teal-700 underline-offset-2 hover:underline dark:text-teal-300">
          {label}
        </Link>{' '}
        before recording stock.
      </p>
    </div>
  )
}
