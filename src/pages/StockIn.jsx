import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowRight,
  CheckCircle2,
  History,
  Info,
  Package,
  ShoppingCart,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { formatDateTime, formatNPR, todayIso } from '../lib/format.js'
import { findProduct, findSupplier } from '../lib/ims.js'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  SectionHeading,
  Select,
  StatCard,
  TableWrap,
  Textarea,
  useToast,
} from '../components/ui.jsx'
import { ProductSelect } from '../components/ProductSelect.jsx'

export default function StockIn() {
  const { state, user, recordStockIn } = useIms()
  const toast = useToast()
  const [params] = useSearchParams()
  const initialProduct = params.get('product') || ''
  const [form, setForm] = useState({ productId: initialProduct, quantity: '', purchaseId: '', note: '' })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [lastResult, setLastResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const awaiting = useMemo(() => state.purchases.filter((p) => p.status === 'awaiting'), [state.purchases])
  const selected = findProduct(state, form.productId)
  const linkedPurchase = awaiting.find((p) => p.id === form.purchaseId)

  const update = (key) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
    setGeneralError('')
  }

  const linkPurchase = (purchaseId) => {
    const purchase = awaiting.find((p) => p.id === purchaseId)
    if (!purchase) {
      setForm((prev) => ({ ...prev, purchaseId: '', note: '' }))
      return
    }
    setForm((prev) => ({
      ...prev,
      purchaseId,
      productId: purchase.productId,
      quantity: String(purchase.quantity),
      note: prev.note || `Received against ${purchase.id}`,
    }))
    setErrors({})
  }

  const submit = (event) => {
    event.preventDefault()
    setSubmitting(true)
    const result = recordStockIn(form)
    setSubmitting(false)
    if (!result.ok) {
      setErrors({ [result.field || 'form']: result.error })
      setGeneralError(result.field && result.field !== 'form' ? '' : result.error)
      setLastResult(null)
      return
    }
    setLastResult({ transaction: result.transaction, product: result.product })
    toast.success(
      'Stock received',
      `${result.product.name}: ${result.product.quantity} units now on hand.`,
    )
    setForm({ productId: '', quantity: '', purchaseId: '', note: '' })
    setErrors({})
    setGeneralError('')
  }

  const history = state.transactions
    .filter((t) => t.type === 'in')
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const todayTotal = history
    .filter((t) => t.date.slice(0, 10) === todayIso())
    .reduce((sum, t) => sum + t.quantity, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Stock operations"
        title="Stock-In"
        description="Receive units into the store. Every receipt adds a reference and immediately raises the product's quantity."
        actions={<Badge tone="teal" icon={ArrowDownToLine}>Inbound</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Received today" value={`${todayTotal} units`} note="Across all receipts" icon={ArrowDownToLine} tone="teal" />
        <StatCard label="Awaiting purchase orders" value={awaiting.length} note="Can be received in one step" icon={ShoppingCart} tone="violet" />
        <StatCard
          label="Units in catalogue"
          value={state.products.reduce((sum, p) => sum + p.quantity, 0)}
          note={`${state.products.length} products`}
          icon={Package}
          tone="navy"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_1fr]">
        <Card className="p-5 sm:p-6">
          <SectionHeading
            title="Receive a delivery"
            description="Choose the product and enter the quantity received."
          />

          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {generalError ? (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
                {generalError}
              </div>
            ) : null}

            <Field label="Product" htmlFor="stock-in-product" required error={errors.productId}>
              <ProductSelect
                id="stock-in-product"
                products={state.products}
                suppliers={state.suppliers}
                value={form.productId}
                onChange={(value) => {
                  setForm((prev) => ({ ...prev, productId: value }))
                  setErrors((prev) => ({ ...prev, productId: undefined }))
                  setGeneralError('')
                }}
                invalid={Boolean(errors.productId)}
              />
            </Field>

            {awaiting.length ? (
              <Field
                label="Link to a purchase order"
                htmlFor="stock-in-purchase"
                hint="Optional — receiving against a purchase marks it received and fills the quantity."
              >
                <Select id="stock-in-purchase" value={form.purchaseId} onChange={(e) => linkPurchase(e.target.value)}>
                  <option value="">No purchase order</option>
                  {awaiting.map((purchase) => (
                    <option key={purchase.id} value={purchase.id}>
                      {purchase.id} — {purchase.productName} · {purchase.quantity} units from {purchase.supplierName}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}

            {linkedPurchase ? (
              <div className="flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50 p-3 text-[12px] leading-relaxed text-violet-800 dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  {linkedPurchase.id} · {linkedPurchase.supplierName} · {formatNPR(linkedPurchase.total)}. Accepting
                  this receipt will mark the purchase order as received.
                </p>
              </div>
            ) : null}

            <Field
              label="Quantity received"
              htmlFor="stock-in-quantity"
              required
              error={errors.quantity}
              hint={selected ? `Currently ${selected.quantity} units on hand.` : 'Whole units only.'}
            >
              <Input
                id="stock-in-quantity"
                name="quantity"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                placeholder="e.g. 10"
                value={form.quantity}
                onChange={update('quantity')}
                invalid={Boolean(errors.quantity)}
              />
            </Field>

            <Field label="Note" htmlFor="stock-in-note" hint="Optional — supplier, invoice or condition.">
              <Textarea
                id="stock-in-note"
                name="note"
                placeholder="Delivered by Kathmandu Stationers, invoice 2041"
                value={form.note}
                onChange={update('note')}
              />
            </Field>

            <Button type="submit" className="w-full" loading={submitting} disabled={!state.products.length}>
              <ArrowDownToLine className="h-4 w-4" /> Receive stock
            </Button>
            {!state.products.length ? (
              <p className="text-center text-[12px] text-slate-500">
                No products yet.{' '}
                <Link to="/staff/products" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
                  Open the catalogue
                </Link>
                .
              </p>
            ) : null}
          </form>
        </Card>

        <div className="space-y-4">
          {lastResult ? (
            <Card className="animate-scale-in border-teal-200 bg-teal-50/70 p-5 dark:border-teal-400/20 dark:bg-teal-500/10">
              <div className="flex items-center gap-2 text-teal-800 dark:text-teal-200">
                <CheckCircle2 className="h-5 w-5" />
                <p className="text-[13px] font-semibold">Receipt recorded</p>
              </div>
              <p className="mt-2 text-[13px] text-teal-900/90 dark:text-teal-100">
                {lastResult.product.name} now has <strong>{lastResult.product.quantity} units</strong> on hand.
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
                <div>
                  <dt className="text-teal-700/70 dark:text-teal-300/70">Quantity received</dt>
                  <dd className="tabular font-semibold text-teal-900 dark:text-white">+{lastResult.transaction.quantity}</dd>
                </div>
                <div>
                  <dt className="text-teal-700/70 dark:text-teal-300/70">Reference</dt>
                  <dd className="font-mono text-[11px] font-semibold text-teal-900 dark:text-white">{lastResult.transaction.reference}</dd>
                </div>
              </dl>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setLastResult(null)}>
                Record another receipt
              </Button>
            </Card>
          ) : (
            <Card className="p-5">
              <SectionHeading title="Selected product" description="Live stock position" />
              {selected ? (
                <div className="mt-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-semibold text-navy-950 dark:text-white">{selected.name}</p>
                      <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">{selected.description || 'No description'}</p>
                    </div>
                    <Badge tone="navy" className="font-mono">{selected.id}</Badge>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-wide text-slate-500">On hand now</p>
                        <p className="tabular text-2xl font-semibold text-navy-950 dark:text-white">{selected.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wide text-slate-500">After receipt</p>
                        <p className="tabular text-2xl font-semibold text-teal-700 dark:text-teal-300">
                          {selected.quantity + (Number(form.quantity) || 0)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-[11px] text-slate-500">
                      Minimum {selected.minimumStock} · {formatNPR(selected.price)} per unit ·{' '}
                      {findSupplier(state, selected.supplierId)?.name || 'No supplier'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-[12px] text-slate-500 dark:border-white/15">
                  Pick a product to see its stock position.
                </p>
              )}
            </Card>
          )}

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-slate-500" />
              <h2 className="text-[14px] font-semibold text-navy-900 dark:text-white">Recent receipts</h2>
              <Link to="#stock-in-history" className="ml-auto text-[11px] font-semibold text-teal-700 hover:underline dark:text-teal-300">
                Full history <ArrowRight className="inline h-3 w-3" />
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
              {history.slice(0, 3).map((transaction) => (
                <li key={transaction.id} className="flex items-center gap-3 py-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-300">
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-navy-900 dark:text-slate-100">
                      {findProduct(state, transaction.productId)?.name || transaction.productId}
                    </p>
                    <p className="text-[10px] text-slate-500">{transaction.reference}</p>
                  </div>
                  <span className="tabular text-[12px] font-semibold text-teal-700 dark:text-teal-300">+{transaction.quantity}</span>
                </li>
              ))}
              {!history.length ? <li className="py-3 text-[12px] text-slate-500">No receipts yet.</li> : null}
            </ul>
          </Card>
        </div>
      </div>

      <Card id="stock-in-history">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Stock-In history</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">{history.length} receipts recorded</p>
          </div>
          <Badge tone="teal">Adds stock</Badge>
        </div>
        {history.length ? (
          <TableWrap>
            <table className="table-shell min-w-[840px]">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th className="text-right">Quantity</th>
                  <th>Reference</th>
                  <th>Purchase</th>
                  <th>Note</th>
                  <th>Received by</th>
                </tr>
              </thead>
              <tbody>
                {history.map((transaction) => {
                  const product = findProduct(state, transaction.productId)
                  const cashier = state.users.find((u) => u.id === transaction.createdBy)
                  return (
                    <tr key={transaction.id}>
                      <td className="whitespace-nowrap text-[12px] text-slate-500 dark:text-slate-400">{formatDateTime(transaction.date)}</td>
                      <td>
                        <p className="text-[13px] font-medium text-navy-900 dark:text-white">{product?.name || transaction.productId}</p>
                        <p className="font-mono text-[10px] text-slate-500">{transaction.productId}</p>
                      </td>
                      <td className="tabular text-right text-[13px] font-semibold text-teal-700 dark:text-teal-300">+{transaction.quantity}</td>
                      <td className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{transaction.reference}</td>
                      <td className="text-[12px] text-slate-500 dark:text-slate-400">{transaction.purchaseId || '—'}</td>
                      <td className="max-w-[240px] truncate text-[12px] text-slate-500 dark:text-slate-400">{transaction.note || '—'}</td>
                      <td className="text-[12px] text-slate-500 dark:text-slate-400">{cashier?.name || 'System'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableWrap>
        ) : (
          <EmptyState icon={History} title="No stock received yet" description="Receipts recorded here add units to a product." />
        )}
      </Card>
    </div>
  )
}
