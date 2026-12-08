import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Eye,
  Lock,
  Package,
  ReceiptText,
  Search as SearchIcon,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { CATEGORIES } from '../lib/data.js'
import { formatNPR } from '../lib/format.js'
import { findSupplier, stockStatus } from '../lib/ims.js'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  KeyValue,
  Modal,
  PageHeader,
  ProgressBar,
  SearchInput,
  Select,
  StockBadge,
  cx,
} from '../components/ui.jsx'

export default function StaffCatalogue() {
  const { state } = useIms()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [viewing, setViewing] = useState(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return state.products.filter((product) => {
      const matchesTerm =
        !term ||
        [product.name, product.id, product.category, product.description]
          .join(' ')
          .toLowerCase()
          .includes(term)
      const matchesCategory = category === 'all' || product.category === category
      const matchesStatus = status === 'all' || stockStatus(product) === status
      return matchesTerm && matchesCategory && matchesStatus
    })
  }, [state.products, search, category, status])

  const supplier = viewing ? findSupplier(state, viewing.supplierId) : null

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Product catalogue"
        title="Products"
        description="Read-only product information for stock operations. Prices, stock levels and suppliers are maintained by an administrator."
        actions={<Badge tone="navy" icon={Lock}>Read-only</Badge>}
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-teal-200/70 bg-teal-50/70 p-4 text-[12px] leading-relaxed text-teal-900 dark:border-teal-400/20 dark:bg-teal-500/10 dark:text-teal-100">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Staff members can view product details when receiving stock, issuing stock, recording purchases
          and making sales. Adding, updating and deleting products stays with the administrator role.
        </p>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-white/10 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search products…"
            aria-label="Search catalogue"
            className="sm:max-w-xs"
          />
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" className="h-10 w-auto py-0">
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by availability" className="h-10 w-auto py-0">
              <option value="all">Any availability</option>
              <option value="healthy">In stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={state.products.length ? SearchIcon : Package}
            title={state.products.length ? 'No products match those filters' : 'No products in the catalogue'}
            description={
              state.products.length
                ? 'Try another search term or category.'
                : 'An administrator needs to add products before stock can be recorded.'
            }
          />
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((product) => {
              const productStatus = stockStatus(product)
              const productSupplier = findSupplier(state, product.supplierId)
              return (
                <div
                  key={product.id}
                  className="group flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lift dark:border-white/10 dark:bg-white/[0.02]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-400">
                      {product.id}
                    </span>
                    <StockBadge status={productStatus} />
                  </div>
                  <p className="mt-3 truncate text-[14px] font-semibold text-navy-950 dark:text-white">{product.name}</p>
                  <p className="mt-0.5 line-clamp-2 min-h-[32px] text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {product.description || 'No description'}
                  </p>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-slate-500">Unit price</p>
                      <p className="tabular text-[15px] font-semibold text-navy-950 dark:text-white">{formatNPR(product.price)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wide text-slate-500">On hand</p>
                      <p className="tabular text-[15px] font-semibold text-navy-950 dark:text-white">
                        {product.quantity} <span className="text-[11px] font-normal text-slate-500">/ min {product.minimumStock}</span>
                      </p>
                    </div>
                  </div>
                  <ProgressBar
                    className="mt-2"
                    value={product.quantity}
                    max={Math.max(product.minimumStock * 2, product.quantity, 1)}
                    tone={productStatus === 'out' ? 'rose' : productStatus === 'low' ? 'amber' : 'teal'}
                  />
                  <p className="mt-2 truncate text-[11px] text-slate-500">{productSupplier?.name || 'No supplier'}</p>
                  <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={() => setViewing(product)}>
                    <Eye className="h-3.5 w-3.5" /> View details
                  </Button>
                </div>
              )
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-[12px] text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span>{filtered.length} of {state.products.length} products</span>
          <span className="flex items-center gap-1.5">
            <Lock className="h-3 w-3" /> Product management is admin-only
          </span>
        </div>
      </Card>

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name || 'Product'}
        description={viewing ? `${viewing.id} · ${viewing.category}` : ''}
        footer={
          viewing ? (
            <>
              <Link to={`/staff/stock-in?product=${viewing.id}`}>
                <Button variant="secondary">
                  <ArrowDownToLine className="h-4 w-4" /> Receive
                </Button>
              </Link>
              <Link to={`/staff/stock-out?product=${viewing.id}`}>
                <Button variant="secondary">
                  <ArrowUpFromLine className="h-4 w-4" /> Issue
                </Button>
              </Link>
              <Link to={`/staff/sales?product=${viewing.id}`}>
                <Button variant="primary">
                  <ReceiptText className="h-4 w-4" /> Sell
                </Button>
              </Link>
            </>
          ) : null
        }
      >
        {viewing ? (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {viewing.description || 'No description recorded.'}
              </p>
              <StockBadge status={stockStatus(viewing)} />
            </div>

            <div className="surface-muted p-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">Quantity on hand</p>
                  <p className="tabular text-2xl font-semibold text-navy-950 dark:text-white">{viewing.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">Minimum stock</p>
                  <p className="tabular text-2xl font-semibold text-navy-950 dark:text-white">{viewing.minimumStock}</p>
                </div>
              </div>
              <ProgressBar
                className="mt-3"
                value={viewing.quantity}
                max={Math.max(viewing.minimumStock * 2, viewing.quantity, 1)}
                tone={stockStatus(viewing) === 'out' ? 'rose' : stockStatus(viewing) === 'low' ? 'amber' : 'teal'}
              />
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <KeyValue label="Unit price" value={formatNPR(viewing.price)} />
              <KeyValue label="Stock value" value={formatNPR(viewing.price * viewing.quantity)} />
              <KeyValue label="Category" value={viewing.category} />
              <KeyValue label="Supplier" value={supplier?.name || 'Not assigned'} />
              <KeyValue label="Supplier contact" value={supplier?.contact || '—'} />
              <KeyValue label="Supplier address" value={supplier?.address || '—'} />
            </dl>

            <p className={cx('flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-white/[0.03] dark:text-slate-400')}>
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Only administrators can change these details. Contact one if the price or threshold looks wrong.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
