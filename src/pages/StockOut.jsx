import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowUpFromLine,
  CheckCircle2,
  History,
  Info,
  Package,
  TriangleAlert,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { formatDateTime, relativeDay, todayIso } from '../lib/format.js'
import { findProduct } from '../lib/ims.js'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  ProgressBar,
  SectionHeading,
  Select,
  StatCard,
  StockBadge,
  TableWrap,
  Textarea,
  useToast,
} from '../components/ui.jsx'
import { ProductSelect } from '../components/ProductSelect.jsx'

const REASONS = ['Internal use', 'Damaged', 'Return to supplier', 'Stock correction', 'Sample', 'Other']

export default function StockOut() {
  const { state, recordStockOut } = useIms()
  const toast = useToast()
  const [params] = useSearchParams()
  const [form, setForm] = useState({
    productId: params.get('product') || '',
    quantity: '',
    reason: 'Internal use',
    note: '',
  })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [lastResult, setLastResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const selected = findProduct(state, form.productId)
  const requested = Number(form.quantity) || 0
  const projected = selected ? selected.quantity - requested : 0

  const update = (key) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
    setGeneralError('')
  }

  const submit = (event) => {
    event.preventDefault()
    setSubmitting(true)
    const previousQuantity = selected ? selected.quantity : 0
    const result = recordStockOut(form)
    setSubmitting(false)
    if (!result.ok) {
      setErrors({ [result.field || 'form']: result.error })
      setGeneralError(result.field && result.field !== 'form' ? '' : result.error)
      setLastResult(null)
      return
    }
    setLastResult({
      transaction: result.transaction,
      product: result.product,
      previousQuantity,
    })
    toast.success('Stock issued', `${result.product.name}: ${result.product.quantity} units remain.`)
    setForm({ productId: '', quantity: '', reason: 'Internal use', note: '' })
    setErrors({})
    setGeneralError('')
  }

  const history = state.transactions
    .filter((t) => t.type === 'out' && t.reason !== 'Sale')
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const issuedToday = state.transactions
    .filter((t) => t.type === 'out' && t.date.slice(0, 10) === todayIso())
    .reduce((sum, t) => sum + t.quantity, 0)

  const lowCount = state.products.filter((p) => p.quantity < p.minimumStock).length

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Stock operations"
        title="Stock-Out"
        description="Issue units for internal use, damage, returns or corrections. Sales are deducted through the Sales module instead."
        actions={<Badge tone="amber" icon={ArrowUpFromLine}>Outbound</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Issued today" value={`${issuedToday} units`} note="All outbound movements" icon={ArrowUpFromLine} tone="navy" />
        <StatCard label="Products below minimum" value={lowCount} note="After this issue may rise" icon={TriangleAlert} tone="amber" />
        <StatCard
          label="Units in catalogue"
          value={state.products.reduce((sum, p) => sum + p.quantity, 0)}
          note={`${state.products.length} products`}
          icon={Package}
          tone="teal"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_1fr]">
        <Card className="p-5 sm:p-6">
          <SectionHeading title="Issue stock" description="You cannot issue more units than are on hand." />

          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {generalError ? (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
                {generalError}
              </div>
            ) : null}

            <Field label="Product" htmlFor="stock-out-product" required error={errors.productId}>
              <ProductSelect
                id="stock-out-product"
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

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Quantity to issue"
                htmlFor="stock-out-quantity"
                required
                error={errors.quantity}
                hint={selected ? `Available: ${selected.quantity} units.` : 'Whole units only.'}
              >
                <Input
                  id="stock-out-quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder="e.g. 12"
                  value={form.quantity}
                  onChange={update('quantity')}
                  invalid={Boolean(errors.quantity)}
                />
              </Field>

              <Field label="Reason" htmlFor="stock-out-reason" required>
                <Select id="stock-out-reason" value={form.reason} onChange={update('reason')}>
                  {REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <Field label="Note" htmlFor="stock-out-note" hint="Optional — who took the stock, or what happened.">
              <Textarea
                id="stock-out-note"
                name="note"
                placeholder="Issued to the accounts office"
                value={form.note}
                onChange={update('note')}
              />
            </Field>

            {selected ? (
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-slate-500 dark:text-slate-400">On hand {selected.quantity}</span>
                  <span className={projected < 0 ? 'font-semibold text-rose-600 dark:text-rose-300' : 'font-semibold text-navy-900 dark:text-white'}>
                    After issue {projected < 0 ? 'not possible' : projected}
                  </span>
                </div>
                <ProgressBar
                  className="mt-2"
                  value={Math.max(projected, 0)}
                  max={Math.max(selected.minimumStock * 2, selected.quantity, 1)}
                  tone={projected < selected.minimumStock ? 'amber' : 'teal'}
                />
                {projected >= 0 && projected < selected.minimumStock ? (
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-600 dark:text-amber-300">
                    <TriangleAlert className="h-3 w-3" /> This will put the product below its minimum stock.
                  </p>
                ) : null}
              </div>
            ) : null}

            <Button type="submit" className="w-full" loading={submitting} disabled={!state.products.length}>
              <ArrowUpFromLine className="h-4 w-4" /> Issue stock
            </Button>
          </form>
        </Card>

        <div className="space-y-4">
          {lastResult ? (
            <Card className="animate-scale-in border-amber-200 bg-amber-50/70 p-5 dark:border-amber-400/20 dark:bg-amber-400/10">
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
                <CheckCircle2 className="h-5 w-5" />
                <p className="text-[13px] font-semibold">Issue recorded</p>
              </div>
              <p className="mt-2 text-[13px] text-amber-900/90 dark:text-amber-100">
                {lastResult.product.name} went from {lastResult.previousQuantity} to{' '}
                <strong>{lastResult.product.quantity} units</strong>.
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
                <div>
                  <dt className="text-amber-700/70 dark:text-amber-300/70">Quantity issued</dt>
                  <dd className="tabular font-semibold text-amber-900 dark:text-white">−{lastResult.transaction.quantity}</dd>
                </div>
                <div>
                  <dt className="text-amber-700/70 dark:text-amber-300/70">Reference</dt>
                  <dd className="font-mono text-[11px] font-semibold text-amber-900 dark:text-white">{lastResult.transaction.reference}</dd>
                </div>
              </dl>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setLastResult(null)}>
                Issue more stock
              </Button>
            </Card>
          ) : (
            <Card className="p-5">
              <SectionHeading title="Selected product" description="Availability check" />
              {selected ? (
                <div className="mt-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-semibold text-navy-950 dark:text-white">{selected.name}</p>
                      <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">{selected.category}</p>
                    </div>
                    <StockBadge status={selected.quantity === 0 ? 'out' : selected.quantity < selected.minimumStock ? 'low' : 'healthy'} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-[12px] dark:bg-white/[0.03]">
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-slate-500">Available</p>
                      <p className="tabular text-xl font-semibold text-navy-950 dark:text-white">{selected.quantity}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-slate-500">Minimum</p>
                      <p className="tabular text-xl font-semibold text-navy-950 dark:text-white">{selected.minimumStock}</p>
                    </div>
                  </div>
                  <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Requests above {selected.quantity} units are rejected and leave stock unchanged.
                  </p>
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-[12px] text-slate-500 dark:border-white/15">
                  Pick a product to check availability.
                </p>
              )}
            </Card>
          )}

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-slate-500" />
              <h2 className="text-[14px] font-semibold text-navy-900 dark:text-white">Recent issues</h2>
            </div>
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
              {history.slice(0, 3).map((transaction) => (
                <li key={transaction.id} className="flex items-center gap-3 py-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy-50 text-navy-600 dark:bg-white/[0.06] dark:text-slate-300">
                    <ArrowUpFromLine className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-navy-900 dark:text-slate-100">
                      {findProduct(state, transaction.productId)?.name || transaction.productId}
                    </p>
                    <p className="text-[10px] text-slate-500">{transaction.reason} · {relativeDay(transaction.date)}</p>
                  </div>
                  <span className="tabular text-[12px] font-semibold text-navy-900 dark:text-slate-200">−{transaction.quantity}</span>
                </li>
              ))}
              {!history.length ? <li className="py-3 text-[12px] text-slate-500">No issues recorded yet.</li> : null}
            </ul>
          </Card>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Stock-Out history</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">Excludes sale deductions, which are in Sales.</p>
          </div>
          <Badge tone="amber">Deducts stock</Badge>
        </div>
        {history.length ? (
          <TableWrap>
            <table className="table-shell min-w-[820px]">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th className="text-right">Quantity</th>
                  <th>Reason</th>
                  <th>Reference</th>
                  <th>Note</th>
                  <th>Recorded by</th>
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
                      <td className="tabular text-right text-[13px] font-semibold text-navy-900 dark:text-slate-100">−{transaction.quantity}</td>
                      <td><Badge tone="neutral">{transaction.reason}</Badge></td>
                      <td className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{transaction.reference}</td>
                      <td className="max-w-[220px] truncate text-[12px] text-slate-500 dark:text-slate-400">{transaction.note || '—'}</td>
                      <td className="text-[12px] text-slate-500 dark:text-slate-400">{cashier?.name || 'System'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableWrap>
        ) : (
          <EmptyState icon={History} title="No stock issued yet" description="Issues recorded here reduce the product's quantity." />
        )}
      </Card>
    </div>
  )
}
