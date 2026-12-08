import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownToLine,
  CheckCircle2,
  Info,
  PackageCheck,
  Plus,
  ShoppingCart,
  Truck,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { formatDate, formatDateTime, formatNPR } from '../lib/format.js'
import { findProduct, findSupplier } from '../lib/ims.js'
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  Input,
  PageHeader,
  SectionHeading,
  Select,
  StatCard,
  TableWrap,
  Tabs,
  Textarea,
  useToast,
} from '../components/ui.jsx'
import { ProductSelect } from '../components/ProductSelect.jsx'

export default function Purchases() {
  const { state, createPurchase, receivePurchase } = useIms()
  const toast = useToast()
  const [form, setForm] = useState({ supplierId: '', productId: '', quantity: '', unitPrice: '', note: '' })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [tab, setTab] = useState('all')
  const [receiving, setReceiving] = useState(null)
  const [lastResult, setLastResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const supplier = findSupplier(state, form.supplierId)
  const product = findProduct(state, form.productId)
  const total = (Number(form.quantity) || 0) * (Number(form.unitPrice) || 0)

  const update = (key) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key === 'unitPrice' ? 'price' : key]: undefined, [key]: undefined }))
    setGeneralError('')
    if (key === 'productId') {
      const picked = findProduct(state, value)
      if (picked && !form.unitPrice) {
        setForm((prev) => ({ ...prev, unitPrice: String(picked.price) }))
      }
    }
  }

  const submit = (event) => {
    event.preventDefault()
    setSubmitting(true)
    const result = createPurchase(form)
    setSubmitting(false)
    if (!result.ok) {
      setErrors({ [result.field || 'form']: result.error })
      setGeneralError(result.field && result.field !== 'form' ? '' : result.error)
      return
    }
    setLastResult(result.purchase)
    toast.success(
      'Purchase recorded',
      `${result.purchase.id} is awaiting receipt. Stock is unchanged until the goods are received.`,
    )
    setForm({ supplierId: '', productId: '', quantity: '', unitPrice: '', note: '' })
    setErrors({})
    setGeneralError('')
  }

  const confirmReceive = () => {
    if (!receiving) return
    const result = receivePurchase(receiving.id)
    if (!result.ok) {
      toast.error('Could not receive purchase', result.error)
      setReceiving(null)
      return
    }
    toast.success(
      'Goods received',
      `${receiving.productName} +${receiving.quantity} units. ${receiving.id} is now received.`,
    )
    setReceiving(null)
  }

  const filtered = useMemo(() => {
    const list = state.purchases.slice().sort((a, b) => new Date(b.date) - new Date(a.date))
    return tab === 'all' ? list : list.filter((p) => p.status === tab)
  }, [state.purchases, tab])

  const awaiting = state.purchases.filter((p) => p.status === 'awaiting')
  const received = state.purchases.filter((p) => p.status === 'received')

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Procurement"
        title="Purchases"
        description="Record what was ordered from a supplier. A purchase never changes stock on its own — the goods are added when they are received through Stock-In."
        actions={<Badge tone="violet" icon={Truck}>Purchase orders</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Awaiting receipt" value={awaiting.length} note="Recorded, not yet in stock" icon={Truck} tone="amber" />
        <StatCard
          label="Awaiting value"
          value={formatNPR(awaiting.reduce((sum, p) => sum + p.total, 0))}
          note="Ordered but not received"
          icon={ShoppingCart}
          tone="violet"
        />
        <StatCard label="Received orders" value={received.length} note="Stock added via Stock-In" icon={PackageCheck} tone="teal" />
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-violet-200/70 bg-violet-50/70 p-4 text-[12px] leading-relaxed text-violet-900 dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Purchases are recorded as <strong>Recorded – Awaiting Receipt</strong>. To add the units to stock,
          receive the order with the Receive button below, which records a Stock-In movement.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_1fr]">
        <Card className="p-5 sm:p-6">
          <SectionHeading title="Record a purchase order" description="Supplier, product, quantity and agreed unit price." />

          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {generalError ? (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
                {generalError}
              </div>
            ) : null}

            <Field label="Supplier" htmlFor="purchase-supplier" required error={errors.supplierId}>
              <Select
                id="purchase-supplier"
                value={form.supplierId}
                onChange={update('supplierId')}
                invalid={Boolean(errors.supplierId)}
              >
                <option value="">Select a supplier…</option>
                {state.suppliers.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id} — {item.name}
                  </option>
                ))}
              </Select>
              {supplier ? (
                <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
                  <p className="font-medium text-navy-800 dark:text-slate-200">{supplier.name}</p>
                  <p>{supplier.contact} · {supplier.address}</p>
                </div>
              ) : null}
            </Field>

            <Field label="Product" htmlFor="purchase-product" required error={errors.productId}>
              <ProductSelect
                id="purchase-product"
                products={state.products}
                suppliers={state.suppliers}
                value={form.productId}
                onChange={(value) => {
                  setForm((prev) => {
                    const picked = findProduct(state, value)
                    return {
                      ...prev,
                      productId: value,
                      unitPrice: picked ? String(picked.price) : prev.unitPrice,
                    }
                  })
                  setErrors((prev) => ({ ...prev, productId: undefined }))
                  setGeneralError('')
                }}
                invalid={Boolean(errors.productId)}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Quantity" htmlFor="purchase-quantity" required error={errors.quantity}>
                <Input
                  id="purchase-quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder="e.g. 25"
                  value={form.quantity}
                  onChange={update('quantity')}
                  invalid={Boolean(errors.quantity)}
                />
              </Field>
              <Field label="Unit price (NPR)" htmlFor="purchase-price" required error={errors.price || errors.unitPrice} hint="Cost agreed with the supplier.">
                <Input
                  id="purchase-price"
                  name="unitPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="110.00"
                  value={form.unitPrice}
                  onChange={update('unitPrice')}
                  invalid={Boolean(errors.price || errors.unitPrice)}
                />
              </Field>
            </div>

            <Field label="Note" htmlFor="purchase-note" hint="Optional — delivery expectation or invoice number.">
              <Textarea
                id="purchase-note"
                name="note"
                placeholder="Deliver by Friday, invoice 2041"
                value={form.note}
                onChange={update('note')}
              />
            </Field>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between text-[12px] text-slate-500 dark:text-slate-400">
                <span>Order total</span>
                <span className="tabular text-lg font-semibold text-navy-950 dark:text-white">{formatNPR(total)}</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                {Number(form.quantity) || 0} units × {formatNPR(Number(form.unitPrice) || 0)} · stock unchanged on save
              </p>
            </div>

            <Button type="submit" className="w-full" loading={submitting} disabled={!state.products.length}>
              <Plus className="h-4 w-4" /> Record purchase order
            </Button>
          </form>
        </Card>

        <div className="space-y-4">
          {lastResult ? (
            <Card className="animate-scale-in border-violet-200 bg-violet-50/70 p-5 dark:border-violet-400/20 dark:bg-violet-500/10">
              <div className="flex items-center gap-2 text-violet-800 dark:text-violet-200">
                <CheckCircle2 className="h-5 w-5" />
                <p className="text-[13px] font-semibold">Purchase recorded</p>
              </div>
              <p className="mt-2 text-[13px] text-violet-900/90 dark:text-violet-100">
                {lastResult.id} for {lastResult.productName} is awaiting receipt. Stock is still{' '}
                <strong>{findProduct(state, lastResult.productId)?.quantity ?? 0} units</strong>.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setLastResult(null)}>
                  Record another
                </Button>
                <Link to={`/staff/stock-in?product=${lastResult.productId}`}>
                  <Button size="sm">
                    <ArrowDownToLine className="h-3.5 w-3.5" /> Receive now
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <Card className="p-5">
              <SectionHeading title="Order preview" description="What will be saved" />
              <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4 text-[12px] dark:bg-white/[0.03]">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Supplier</span>
                  <span className="text-right font-medium text-navy-900 dark:text-slate-100">{supplier?.name || 'Not selected'}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Product</span>
                  <span className="text-right font-medium text-navy-900 dark:text-slate-100">{product?.name || 'Not selected'}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Quantity</span>
                  <span className="tabular font-medium text-navy-900 dark:text-slate-100">{Number(form.quantity) || 0}</span>
                </div>
                <div className="flex justify-between gap-3 border-t border-slate-200 pt-3 dark:border-white/10">
                  <span className="text-slate-500">Total</span>
                  <span className="tabular font-semibold text-navy-950 dark:text-white">{formatNPR(total)}</span>
                </div>
              </div>
              <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                The status on save is “Recorded – Awaiting Receipt”. Only receiving raises the quantity.
              </p>
            </Card>
          )}

          <Card className="p-5">
            <SectionHeading title="Awaiting receipt" description="Receive to add these units to stock" />
            {awaiting.length ? (
              <ul className="mt-3 space-y-2">
                {awaiting.slice(0, 3).map((purchase) => (
                  <li key={purchase.id} className="flex items-center gap-3 rounded-xl border border-amber-200/70 bg-amber-50/60 p-3 dark:border-amber-400/20 dark:bg-amber-400/10">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold text-navy-900 dark:text-white">{purchase.productName}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {purchase.id} · {purchase.quantity} units · {purchase.supplierName}
                      </p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => setReceiving(purchase)}>
                      Receive
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-slate-300 p-4 text-center text-[12px] text-slate-500 dark:border-white/15">
                Nothing awaiting receipt.
              </p>
            )}
          </Card>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Purchase history</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">{state.purchases.length} orders recorded</p>
          </div>
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'all', label: 'All', count: state.purchases.length },
              { value: 'awaiting', label: 'Awaiting', count: awaiting.length },
              { value: 'received', label: 'Received', count: received.length },
            ]}
          />
        </div>

        {filtered.length ? (
          <TableWrap>
            <table className="table-shell min-w-[980px]">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Supplier</th>
                  <th>Product</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Unit price</th>
                  <th className="text-right">Total</th>
                  <th>Status</th>
                  <th>Recorded</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((purchase) => (
                  <tr key={purchase.id}>
                    <td className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{purchase.id}</td>
                    <td className="text-[13px] text-navy-900 dark:text-slate-100">{purchase.supplierName}</td>
                    <td>
                      <p className="text-[13px] font-medium text-navy-900 dark:text-white">{purchase.productName}</p>
                      <p className="font-mono text-[10px] text-slate-500">{purchase.productId}</p>
                    </td>
                    <td className="tabular text-right text-[13px]">{purchase.quantity}</td>
                    <td className="tabular text-right text-[13px] text-slate-500 dark:text-slate-400">{formatNPR(purchase.unitPrice)}</td>
                    <td className="tabular text-right text-[13px] font-semibold text-navy-900 dark:text-slate-100">{formatNPR(purchase.total)}</td>
                    <td className="whitespace-nowrap">
                      {purchase.status === 'received' ? (
                        <Badge tone="teal" icon={CheckCircle2}>Received</Badge>
                      ) : (
                        <Badge tone="amber">Recorded – Awaiting Receipt</Badge>
                      )}
                    </td>
                    <td className="whitespace-nowrap text-[12px] text-slate-500 dark:text-slate-400">{formatDate(purchase.date)}</td>
                    <td className="text-right">
                      {purchase.status === 'awaiting' ? (
                        <Button size="sm" variant="soft" onClick={() => setReceiving(purchase)}>
                          Receive
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-500">
                          {purchase.receivedAt ? formatDateTime(purchase.receivedAt) : 'Received'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : (
          <EmptyState
            icon={ShoppingCart}
            title="No purchase orders here"
            description={tab === 'awaiting' ? 'Every purchase has been received into stock.' : 'Record a purchase to start the history.'}
          />
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(receiving)}
        onClose={() => setReceiving(null)}
        onConfirm={confirmReceive}
        title={`Receive ${receiving?.id || 'purchase'}?`}
        description={
          receiving
            ? `${receiving.quantity} × ${receiving.productName} from ${receiving.supplierName} will be added to stock through a Stock-In movement.`
            : ''
        }
        confirmLabel="Receive into stock"
        tone="primary"
      />
    </div>
  )
}
