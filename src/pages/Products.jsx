import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Boxes,
  Package,
  PackagePlus,
  Pencil,
  Plus,
  Search as SearchIcon,
  SlidersHorizontal,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { CATEGORIES } from '../lib/data.js'
import { formatDate, formatNPR } from '../lib/format.js'
import { findSupplier, stockStatus, summarize } from '../lib/ims.js'
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  ProgressBar,
  SearchInput,
  Select,
  StockBadge,
  TableWrap,
  useToast,
} from '../components/ui.jsx'

const SORTS = [
  { value: 'name', label: 'Name A–Z' },
  { value: 'stock', label: 'Stock: lowest first' },
  { value: 'value', label: 'Value: highest first' },
  { value: 'updated', label: 'Recently updated' },
]

export default function Products() {
  const { state, deleteProduct } = useIms()
  const navigate = useNavigate()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('name')
  const [pendingDelete, setPendingDelete] = useState(null)

  const summary = summarize(state)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    let list = state.products.filter((product) => {
      const matchesSearch =
        !term ||
        [product.name, product.id, product.category, product.description]
          .join(' ')
          .toLowerCase()
          .includes(term)
      const matchesCategory = category === 'all' || product.category === category
      const productStatus = stockStatus(product)
      const matchesStatus =
        status === 'all' ||
        (status === 'healthy' && productStatus === 'healthy') ||
        (status === 'low' && productStatus === 'low') ||
        (status === 'out' && productStatus === 'out')
      return matchesSearch && matchesCategory && matchesStatus
    })

    list = list.slice().sort((a, b) => {
      if (sort === 'stock') return a.quantity - b.quantity
      if (sort === 'value') return b.price * b.quantity - a.price * a.quantity
      if (sort === 'updated') return new Date(b.updatedAt) - new Date(a.updatedAt)
      return a.name.localeCompare(b.name)
    })
    return list
  }, [state.products, search, category, status, sort])

  const confirmDelete = () => {
    if (!pendingDelete) return
    const result = deleteProduct(pendingDelete.id)
    if (result.ok) {
      toast.success('Product deleted', `${pendingDelete.name} was removed from the catalogue.`)
      setPendingDelete(null)
    } else {
      toast.error('Could not delete product', result.error)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Product management"
        title="Products"
        description="The full catalogue: prices, stock on hand and the minimum level that triggers an alert."
        actions={
          <Link
            to="/admin/products/new"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" /> Add product
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-navy-50 text-navy-700 dark:bg-white/[0.06] dark:text-slate-200">
            <Package className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Products</p>
            <p className="tabular text-lg font-semibold text-navy-950 dark:text-white">{summary.totalProducts}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
            <Boxes className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Units on hand</p>
            <p className="tabular text-lg font-semibold text-navy-950 dark:text-white">{summary.totalUnits}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-200">
            <TriangleAlert className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Below minimum</p>
            <p className="tabular text-lg font-semibold text-navy-950 dark:text-white">{summary.lowStockCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
            <PackagePlus className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Stock value</p>
            <p className="tabular text-lg font-semibold text-navy-950 dark:text-white">{formatNPR(summary.stockValue)}</p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-white/10 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, ID, category…"
            className="lg:max-w-xs"
            aria-label="Search products"
          />
          <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
            <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" className="h-10 w-auto min-w-[140px] py-0">
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by stock status" className="h-10 w-auto min-w-[130px] py-0">
              <option value="all">All stock</option>
              <option value="healthy">In stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" className="h-10 w-auto min-w-[160px] py-0">
              {SORTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          state.products.length === 0 ? (
            <EmptyState
              icon={PackagePlus}
              title="The catalogue is empty"
              description="Add your first product to start tracking stock levels."
              action={
                <Link to="/admin/products/new">
                  <Button>
                    <Plus className="h-4 w-4" /> Add product
                  </Button>
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={SearchIcon}
              title="No products match those filters"
              description="Try a different search term, category or stock status."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch('')
                    setCategory('all')
                    setStatus('all')
                  }}
                >
                  <SlidersHorizontal className="h-4 w-4" /> Clear filters
                </Button>
              }
            />
          )
        ) : (
          <TableWrap>
            <table className="table-shell min-w-[900px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Supplier</th>
                  <th className="text-right">Unit price</th>
                  <th>Stock on hand</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => {
                  const supplier = findSupplier(state, product.supplierId)
                  const productStatus = stockStatus(product)
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] font-mono font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-400">
                            {product.id}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-navy-900 dark:text-white">{product.name}</p>
                            <p className="max-w-[220px] truncate text-[11px] text-slate-500">{product.description || 'No description'}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge tone="neutral">{product.category}</Badge>
                      </td>
                      <td className="text-[12px] text-slate-500 dark:text-slate-400">{supplier?.name || '—'}</td>
                      <td className="tabular text-right text-[13px] font-medium text-navy-900 dark:text-slate-100">{formatNPR(product.price)}</td>
                      <td>
                        <div className="w-32">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="tabular text-[13px] font-semibold text-navy-900 dark:text-slate-100">{product.quantity}</span>
                            <span className="text-[10px] text-slate-500">min {product.minimumStock}</span>
                          </div>
                          <ProgressBar
                            className="mt-1.5"
                            value={product.quantity}
                            max={Math.max(product.minimumStock * 2, product.quantity, 1)}
                            tone={productStatus === 'out' ? 'rose' : productStatus === 'low' ? 'amber' : 'teal'}
                          />
                        </div>
                      </td>
                      <td>
                        <StockBadge status={productStatus} />
                      </td>
                      <td className="whitespace-nowrap text-[12px] text-slate-500 dark:text-slate-400">{formatDate(product.updatedAt)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/products/${product.id}/edit`)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-teal-50 hover:text-teal-700 dark:hover:bg-teal-500/10 dark:hover:text-teal-300"
                            aria-label={`Edit ${product.name}`}
                            title="Edit product"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(product)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                            aria-label={`Delete ${product.name}`}
                            title="Delete product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableWrap>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-[12px] text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span>
            Showing {filtered.length} of {state.products.length} products
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
            Stock changes only through Stock-In, Stock-Out and sales
          </span>
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title={`Delete ${pendingDelete?.name || 'product'}?`}
        description="The product is removed from the catalogue. Past stock movements keep their product reference."
        confirmLabel="Delete product"
      />
    </div>
  )
}
