import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  Info,
  Printer,
  ReceiptText,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { formatDate, formatNPR, todayIso } from '../lib/format.js'
import { findProduct } from '../lib/ims.js'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  SectionHeading,
  StatCard,
  TableWrap,
  Textarea,
  useToast,
} from '../components/ui.jsx'
import { ProductSelect } from '../components/ProductSelect.jsx'
import { ReceiptModal } from '../components/Receipt.jsx'

export default function Sales() {
  const { state, user, createSale } = useIms()
  const toast = useToast()
  const [params] = useSearchParams()
  const [form, setForm] = useState({
    productId: params.get('product') || '',
    quantity: '',
    unitPrice: '',
    note: '',
  })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [receiptSale, setReceiptSale] = useState(null)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [lastSummary, setLastSummary] = useState(null)

  const product = findProduct(state, form.productId)
  const quantity = Number(form.quantity) || 0
  const unitPrice = form.unitPrice === '' ? product?.price || 0 : Number(form.unitPrice) || 0
  const total = quantity * unitPrice

  const pickProduct = (value) => {
    const picked = findProduct(state, value)
    setForm((prev) => ({
      ...prev,
      productId: value,
      unitPrice: picked ? String(picked.price) : '',
    }))
    setErrors((prev) => ({ ...prev, productId: undefined, quantity: undefined }))
    setGeneralError('')
  }

  const submit = (event) => {
    event.preventDefault()
    setSubmitting(true)
    const previousQuantity = product ? product.quantity : 0
    const result = createSale(form)
    setSubmitting(false)
    if (!result.ok) {
      setErrors({ [result.field || 'form']: result.error })
      setGeneralError(result.field && result.field !== 'form' ? '' : result.error)
      return
    }
    toast.success('Sale completed', `${result.sale.receiptNo} · ${formatNPR(result.sale.total)}`)
    setReceiptSale(result.sale)
    setReceiptOpen(true)
    setLastSummary({ sale: result.sale, previousQuantity, remaining: previousQuantity - result.sale.quantity })
    setForm({ productId: '', quantity: '', unitPrice: '', note: '' })
    setErrors({})
    setGeneralError('')
  }

  const history = useMemo(
    () => state.sales.slice().sort((a, b) => new Date(b.date) - new Date(a.date)),
    [state.sales],
  )

  const todaySales = history.filter((sale) => sale.date.slice(0, 10) === todayIso())
  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Point of sale"
        title="Sales"
        description="Sell units, deduct stock exactly once and print a numbered receipt."
        actions={<Badge tone="teal" icon={ReceiptText}>Receipts</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Sales today" value={formatNPR(todayRevenue)} note={`${todaySales.length} receipt${todaySales.length === 1 ? '' : 's'}`} icon={TrendingUp} tone="teal" />
        <StatCard label="All recorded sales" value={formatNPR(history.reduce((sum, sale) => sum + sale.total, 0))} note={`${history.length} sales`} icon={ShoppingBag} tone="navy" />
        <StatCard
          label="Units sold"
          value={history.reduce((sum, sale) => sum + sale.quantity, 0)}
          note="Deducted from stock"
          icon={ReceiptText}
          tone="violet"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_1fr]">
        <Card className="p-5 sm:p-6">
          <SectionHeading title="New sale" description="Stock must cover the quantity — sales deduct once." />

          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {generalError ? (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
                {generalError}
              </div>
            ) : null}

            <Field label="Product" htmlFor="sale-product" required error={errors.productId}>
              <ProductSelect
                id="sale-product"
                products={state.products}
                suppliers={state.suppliers}
                value={form.productId}
                onChange={pickProduct}
                invalid={Boolean(errors.productId)}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Quantity"
                htmlFor="sale-quantity"
                required
                error={errors.quantity}
                hint={product ? `Available: ${product.quantity} units.` : 'Whole units only.'}
              >
                <Input
                  id="sale-quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder="e.g. 3"
                  value={form.quantity}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, quantity: event.target.value }))
                    setErrors((prev) => ({ ...prev, quantity: undefined }))
                    setGeneralError('')
                  }}
                  invalid={Boolean(errors.quantity)}
                />
              </Field>

              <Field label="Unit price (NPR)" htmlFor="sale-price" required error={errors.price || errors.unitPrice} hint="Pre-filled from the catalogue.">
                <Input
                  id="sale-price"
                  name="unitPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder={product ? String(product.price) : '150.00'}
                  value={form.unitPrice}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, unitPrice: event.target.value }))
                    setErrors((prev) => ({ ...prev, unitPrice: undefined, price: undefined }))
                  }}
                  invalid={Boolean(errors.price || errors.unitPrice)}
                />
              </Field>
            </div>

            <Field label="Note" htmlFor="sale-note" hint="Optional — customer or order reference.">
              <Textarea
                id="sale-note"
                name="note"
                placeholder="Counter sale"
                value={form.note}
                onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
              />
            </Field>

            <div className="rounded-xl bg-teal-50/70 p-4 ring-1 ring-inset ring-teal-100 dark:bg-teal-500/10 dark:ring-teal-400/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">Total due</p>
                  <p className="text-[11px] text-teal-700/70 dark:text-teal-200/70">
                    {quantity} × {formatNPR(unitPrice)}
                  </p>
                </div>
                <p className="tabular font-display text-2xl font-bold text-teal-900 dark:text-white">{formatNPR(total)}</p>
              </div>
            </div>

            <Button type="submit" className="w-full" loading={submitting} disabled={!state.products.length}>
              <ReceiptText className="h-4 w-4" /> Complete sale &amp; generate receipt
            </Button>
          </form>
        </Card>

        <div className="space-y-4">
          {lastSummary ? (
            <Card className="animate-scale-in border-teal-200 bg-teal-50/60 p-5 dark:border-teal-400/20 dark:bg-teal-500/10">
              <div className="flex items-center gap-2 text-teal-800 dark:text-teal-200">
                <CheckCircle2 className="h-5 w-5" />
                <p className="text-[13px] font-semibold">Sale saved · stock updated once</p>
              </div>
              <p className="mt-2 text-[13px] text-teal-900/90 dark:text-teal-100">
                {lastSummary.sale.productName}: {lastSummary.previousQuantity} → <strong>{lastSummary.remaining} units</strong>.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setReceiptSale(lastSummary.sale)
                    setReceiptOpen(true)
                  }}
                >
                  <Printer className="h-3.5 w-3.5" /> View receipt
                </Button>
                <Button size="sm" onClick={() => setLastSummary(null)}>
                  Next sale
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-5">
              <SectionHeading title="Checkout summary" description="Updates as you type" />
              <dl className="mt-4 space-y-2.5 text-[12px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Product</dt>
                  <dd className="max-w-[200px] truncate text-right font-medium text-navy-900 dark:text-slate-100">{product?.name || '—'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Available</dt>
                  <dd className="tabular font-medium text-navy-900 dark:text-slate-100">{product ? `${product.quantity} units` : '—'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Quantity</dt>
                  <dd className="tabular font-medium text-navy-900 dark:text-slate-100">{quantity}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Unit price</dt>
                  <dd className="tabular font-medium text-navy-900 dark:text-slate-100">{formatNPR(unitPrice)}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-slate-100 pt-2.5 dark:border-white/10">
                  <dt className="font-semibold text-slate-500 dark:text-slate-300">Total</dt>
                  <dd className="tabular font-semibold text-navy-950 dark:text-white">{formatNPR(total)}</dd>
                </div>
              </dl>
              <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                A unique receipt number is generated on save and printed with the sale.
              </p>
            </Card>
          )}

          <Card className="p-5">
            <SectionHeading title="Latest receipts" description="Tap to reopen and print" />
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
              {history.slice(0, 4).map((sale) => (
                <li key={sale.id} className="flex items-center gap-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setReceiptSale(sale)
                      setReceiptOpen(true)
                    }}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50 text-teal-600 transition hover:bg-teal-100 dark:bg-teal-500/10 dark:text-teal-300"
                    aria-label={`Open receipt ${sale.receiptNo}`}
                  >
                    <ReceiptText className="h-3.5 w-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-navy-900 dark:text-slate-100">{sale.productName}</p>
                    <p className="font-mono text-[10px] text-slate-500">{sale.receiptNo}</p>
                  </div>
                  <span className="tabular text-[12px] font-semibold text-navy-900 dark:text-slate-100">{formatNPR(sale.total)}</span>
                </li>
              ))}
              {!history.length ? <li className="py-3 text-[12px] text-slate-500">No sales yet.</li> : null}
            </ul>
          </Card>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Sales history</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">{history.length} receipts issued</p>
          </div>
          <Badge tone="teal">Each sale deducts stock once</Badge>
        </div>
        {history.length ? (
          <TableWrap>
            <table className="table-shell min-w-[860px]">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Date</th>
                  <th>Product</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Unit price</th>
                  <th className="text-right">Total</th>
                  <th>Sold by</th>
                  <th className="text-right">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {history.map((sale) => {
                  const cashier = state.users.find((u) => u.id === sale.createdBy)
                  return (
                    <tr key={sale.id}>
                      <td className="font-mono text-[11px] font-semibold text-navy-800 dark:text-slate-200">{sale.receiptNo}</td>
                      <td className="whitespace-nowrap text-[12px] text-slate-500 dark:text-slate-400">{formatDate(sale.date)}</td>
                      <td>
                        <p className="text-[13px] font-medium text-navy-900 dark:text-white">{sale.productName}</p>
                        <p className="font-mono text-[10px] text-slate-500">{sale.productId}</p>
                      </td>
                      <td className="tabular text-right text-[13px]">{sale.quantity}</td>
                      <td className="tabular text-right text-[13px] text-slate-500 dark:text-slate-400">{formatNPR(sale.unitPrice)}</td>
                      <td className="tabular text-right text-[13px] font-semibold text-navy-900 dark:text-slate-100">{formatNPR(sale.total)}</td>
                      <td className="text-[12px] text-slate-500 dark:text-slate-400">{cashier?.name || 'Staff'}</td>
                      <td className="text-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setReceiptSale(sale)
                            setReceiptOpen(true)
                          }}
                        >
                          <ReceiptText className="h-3.5 w-3.5" /> View
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableWrap>
        ) : (
          <EmptyState
            icon={ReceiptText}
            title="No sales recorded"
            description="Complete a sale to generate the first receipt."
          />
        )}
      </Card>

      <ReceiptModal
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        sale={receiptSale}
        cashier={receiptSale ? state.users.find((u) => u.id === receiptSale.createdBy)?.name : user.name}
        sent={Boolean(receiptSale)}
      />
    </div>
  )
}
