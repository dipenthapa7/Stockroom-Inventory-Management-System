import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Info,
  Package,
  PackagePlus,
  Save,
  Truck,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { CATEGORIES } from '../lib/data.js'
import { formatNPR } from '../lib/format.js'
import { stockStatus } from '../lib/ims.js'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  ProgressBar,
  Select,
  StockBadge,
  Textarea,
  cx,
  useToast,
} from '../components/ui.jsx'

const blank = {
  name: '',
  description: '',
  category: 'Stationery',
  supplierId: '',
  price: '',
  quantity: '0',
  minimumStock: '10',
}

export default function ProductForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const { state, addProduct, updateProduct } = useIms()
  const navigate = useNavigate()
  const toast = useToast()
  const product = editing ? state.products.find((p) => p.id === id) : null

  const [form, setForm] = useState(() =>
    product
      ? {
          name: product.name,
          description: product.description || '',
          category: product.category,
          supplierId: product.supplierId || '',
          price: String(product.price),
          quantity: String(product.quantity),
          minimumStock: String(product.minimumStock),
        }
      : { ...blank },
  )
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const supplier = useMemo(
    () => state.suppliers.find((s) => s.id === form.supplierId),
    [state.suppliers, form.supplierId],
  )

  const update = (key) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
    setGeneralError('')
  }

  if (editing && !product) {
    return (
      <Card>
        <EmptyState
          icon={Package}
          title="Product not found"
          description={`No product matches ${id}. It may have been deleted.`}
          action={
            <Link to="/admin/products">
              <Button variant="secondary">
                <ArrowLeft className="h-4 w-4" /> Back to products
              </Button>
            </Link>
          }
        />
      </Card>
    )
  }

  const submit = (event) => {
    event.preventDefault()
    setSubmitting(true)
    const payload = {
      ...form,
      price: form.price,
      quantity: editing ? product.quantity : form.quantity,
      minimumStock: form.minimumStock,
    }
    const result = editing ? updateProduct(product.id, payload) : addProduct(payload)
    setSubmitting(false)
    if (!result.ok) {
      setErrors({ [result.field || 'form']: result.error })
      setGeneralError(result.field && result.field !== 'form' ? '' : result.error)
      return
    }
    toast.success(
      editing ? 'Product updated' : 'Product added',
      editing
        ? `${result.product.name} was saved. The stock quantity did not change.`
        : `${result.product.id} — ${result.product.name} is now in the catalogue.`,
    )
    navigate('/admin/products')
  }

  const previewStatus = stockStatus({
    quantity: Number(form.quantity) || 0,
    minimumStock: Number(form.minimumStock) || 0,
  })
  const previewPrice = Number(form.price) || 0
  const previewQuantity = Number(form.quantity) || 0

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Product management"
        title={editing ? `Edit ${product.name}` : 'Add product'}
        description={
          editing
            ? 'Update the catalogue details. Stock quantities change only through stock movements.'
            : 'Create a catalogue record. Opening stock is recorded with the product and can be adjusted later.'
        }
        actions={
          <Link to="/admin/products" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-navy-800 shadow-sm transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-100">
            <ArrowLeft className="h-4 w-4" /> Back to products
          </Link>
        }
      />

      <form onSubmit={submit} noValidate className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {generalError ? (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200" role="alert">
              <Info className="mt-0.5 h-4 w-4 shrink-0" /> {generalError}
            </div>
          ) : null}

          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                <PackagePlus className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Product details</h2>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">How the item appears in the catalogue.</p>
              </div>
              {editing ? <Badge tone="navy" className="ml-auto font-mono">{product.id}</Badge> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Product name" htmlFor="name" required error={errors.name} className="sm:col-span-2">
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g. Notebook"
                  value={form.name}
                  onChange={update('name')}
                  invalid={Boolean(errors.name)}
                  autoFocus={!editing}
                />
              </Field>

              <Field
                label="Description"
                htmlFor="description"
                hint="Optional — size, material or packaging notes."
                className="sm:col-span-2"
              >
                <Textarea
                  id="description"
                  name="description"
                  placeholder="A5 ruled notebook, 200 pages"
                  value={form.description}
                  onChange={update('description')}
                />
              </Field>

              <Field label="Category" htmlFor="category" required error={errors.category}>
                <Select id="category" name="category" value={form.category} onChange={update('category')} invalid={Boolean(errors.category)}>
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Supplier" htmlFor="supplierId" error={errors.supplierId} hint="Optional at this stage.">
                <Select id="supplierId" name="supplierId" value={form.supplierId} onChange={update('supplierId')} invalid={Boolean(errors.supplierId)}>
                  <option value="">Not assigned</option>
                  {state.suppliers.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                <BadgeCheck className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Pricing &amp; stock</h2>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">Amounts are in Nepali rupees.</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Unit price (NPR)" htmlFor="price" required error={errors.price} hint="Use 0 for free items.">
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="120.00"
                  value={form.price}
                  onChange={update('price')}
                  invalid={Boolean(errors.price)}
                />
              </Field>

              <Field
                label={editing ? 'Quantity on hand' : 'Opening quantity'}
                htmlFor="quantity"
                error={errors.quantity}
                hint={editing ? 'Read-only — use Stock-In or Stock-Out.' : 'Units already in the store.'}
              >
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  value={form.quantity}
                  onChange={update('quantity')}
                  invalid={Boolean(errors.quantity)}
                  disabled={editing}
                />
              </Field>

              <Field
                label="Minimum stock level"
                htmlFor="minimumStock"
                required
                error={errors.minimumStock}
                hint="An alert appears when quantity is below this number."
                className="sm:col-span-2"
              >
                <Input
                  id="minimumStock"
                  name="minimumStock"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  value={form.minimumStock}
                  onChange={update('minimumStock')}
                  invalid={Boolean(errors.minimumStock)}
                />
              </Field>
            </div>

            {editing ? (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[12px] leading-relaxed text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-300" />
                <p>
                  The quantity is protected so stock only moves through recorded transactions.{' '}
                  <Link to="/staff/stock-in" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
                    Receive stock
                  </Link>{' '}
                  or{' '}
                  <Link to="/staff/stock-out" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
                    issue stock
                  </Link>{' '}
                  instead.
                </p>
              </div>
            ) : null}
          </Card>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Link to="/admin/products">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={submitting}>
              <Save className="h-4 w-4" />
              {editing ? 'Save changes' : 'Add product'}
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="relative h-24 bg-gradient-to-br from-navy-900 via-navy-800 to-teal-900">
              <div className="absolute inset-0 grid-lines opacity-20" />
              <span className="absolute left-4 top-4 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/80 ring-1 ring-inset ring-white/15">
                {form.category || 'Category'}
              </span>
              <span className="absolute bottom-3 right-4 font-mono text-[11px] text-white/60">{editing ? product.id : 'New record'}</span>
            </div>
            <div className="p-5">
              <p className="truncate text-[15px] font-semibold text-navy-950 dark:text-white">{form.name || 'Product name'}</p>
              <p className="mt-1 line-clamp-2 min-h-[32px] text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                {form.description || 'A short description will appear here.'}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">Unit price</p>
                  <p className="tabular text-lg font-semibold text-navy-950 dark:text-white">{formatNPR(previewPrice)}</p>
                </div>
                <StockBadge status={previewStatus} />
              </div>
              <div className="mt-4">
                <div className="flex items-baseline justify-between text-[11px] text-slate-500">
                  <span>{previewQuantity} units</span>
                  <span>min {Number(form.minimumStock) || 0}</span>
                </div>
                <ProgressBar
                  className="mt-1.5"
                  value={previewQuantity}
                  max={Math.max((Number(form.minimumStock) || 0) * 2, previewQuantity, 1)}
                  tone={previewStatus === 'out' ? 'rose' : previewStatus === 'low' ? 'amber' : 'teal'}
                />
              </div>
              <div className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
                <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {supplier ? `${supplier.name} · ${supplier.contact}` : 'No supplier assigned yet.'}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[12px] font-semibold text-navy-900 dark:text-white">Validation rules</p>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              <li>• Name is required and must be unique.</li>
              <li>• Price cannot be negative (NPR, two decimals kept).</li>
              <li>• Quantities are whole numbers, zero or more.</li>
              <li>• Minimum stock triggers an alert only when quantity is strictly below it.</li>
            </ul>
          </Card>
        </div>
      </form>
    </div>
  )
}
