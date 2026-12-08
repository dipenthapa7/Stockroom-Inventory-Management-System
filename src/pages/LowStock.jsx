import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownToLine,
  BellRing,
  CheckCircle2,
  Gauge,
  Package,
  RefreshCw,
  Settings2,
  TriangleAlert,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { formatDateTime, formatNPR } from '../lib/format.js'
import { evaluateLowStock, stockStatus } from '../lib/ims.js'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  ProgressBar,
  SectionHeading,
  StatCard,
  StockBadge,
  TableWrap,
  useToast,
} from '../components/ui.jsx'

export default function LowStock() {
  const { state, setMinimumStock } = useIms()
  const toast = useToast()
  const [evaluatedAt, setEvaluatedAt] = useState(() => new Date().toISOString())
  const [editing, setEditing] = useState(null)
  const [minimum, setMinimum] = useState('')
  const [error, setError] = useState('')

  const evaluation = useMemo(() => evaluateLowStock(state), [state])
  const alerts = evaluation.alerts
  const outCount = alerts.filter((alert) => alert.severity === 'out').length
  const deficitTotal = alerts.reduce((sum, alert) => sum + alert.deficit, 0)

  const openEditor = (product) => {
    setEditing(product)
    setMinimum(String(product.minimumStock))
    setError('')
  }

  const saveMinimum = (event) => {
    event.preventDefault()
    if (!editing) return
    const result = setMinimumStock(editing.id, minimum)
    if (!result.ok) {
      setError(result.error)
      return
    }
    toast.success(
      'Minimum stock updated',
      `${result.product.name}: minimum ${result.product.minimumStock}, ${result.product.quantity} on hand — ${
        result.product.quantity < result.product.minimumStock ? 'alert active' : 'no alert'
      }.`,
    )
    setEditing(null)
  }

  const allProducts = useMemo(
    () => state.products.slice().sort((a, b) => a.quantity - b.quantity),
    [state.products],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Monitoring"
        title="Low-stock alerts"
        description="An alert is active only while a product's quantity is strictly below its minimum stock level."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setEvaluatedAt(new Date().toISOString())
                toast.info('Stock evaluated', `${alerts.length} product${alerts.length === 1 ? '' : 's'} below minimum.`)
              }}
            >
              <RefreshCw className="h-4 w-4" /> Re-run evaluation
            </Button>
            <Link
              to="/admin/products"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              <Package className="h-4 w-4" /> Products
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active alerts" value={alerts.length} note={`${state.products.length} products monitored`} icon={BellRing} tone={alerts.length ? 'amber' : 'teal'} />
        <StatCard label="Out of stock" value={outCount} note="Quantity is zero" icon={TriangleAlert} tone={outCount ? 'rose' : 'teal'} />
        <StatCard label="Units short" value={deficitTotal} note="To reach every minimum" icon={Gauge} tone="navy" />
        <StatCard
          label="Alert rule"
          value={<span className="font-mono text-lg">qty &lt; min</span>}
          note="Equal to minimum clears the alert"
          icon={Settings2}
          tone="violet"
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-[12px] text-slate-500 dark:border-white/10 dark:bg-[#0d1c2e] dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-500" /> Evaluated {formatDateTime(evaluatedAt)}
        </span>
        <span className="hidden h-3 w-px bg-slate-200 dark:bg-white/10 sm:block" />
        <span>Example: 8 units with a minimum of 10 alerts; 10 units with a minimum of 10 does not.</span>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Alert queue</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">Ordered by the size of the deficit.</p>
          </div>
          <Badge tone={alerts.length ? 'amber' : 'teal'} icon={alerts.length ? TriangleAlert : CheckCircle2}>
            {alerts.length ? `${alerts.length} active` : 'All clear'}
          </Badge>
        </div>

        {alerts.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No products are below their minimum"
            description="The queue clears automatically as soon as a receipt brings a product up to its minimum level."
            action={
              <Link to="/staff/stock-in">
                <Button variant="secondary">
                  <ArrowDownToLine className="h-4 w-4" /> Receive stock
                </Button>
              </Link>
            }
          />
        ) : (
          <TableWrap>
            <table className="table-shell min-w-[880px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th className="text-right">On hand</th>
                  <th className="text-right">Minimum</th>
                  <th className="text-right">Short by</th>
                  <th>Level</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => {
                  const product = state.products.find((p) => p.id === alert.productId)
                  return (
                    <tr key={alert.productId}>
                      <td>
                        <p className="text-[13px] font-semibold text-navy-900 dark:text-white">{alert.name}</p>
                        <p className="font-mono text-[10px] text-slate-500">{alert.productId}</p>
                      </td>
                      <td><Badge tone="neutral">{alert.category}</Badge></td>
                      <td className="tabular text-right text-[13px] font-semibold text-rose-600 dark:text-rose-300">{alert.quantity}</td>
                      <td className="tabular text-right text-[13px]">{alert.minimumStock}</td>
                      <td className="tabular text-right text-[13px] font-semibold text-amber-600 dark:text-amber-300">{alert.deficit}</td>
                      <td>
                        <div className="w-32">
                          <ProgressBar
                            value={alert.quantity}
                            max={alert.minimumStock}
                            tone={alert.severity === 'out' ? 'rose' : 'amber'}
                          />
                          <p className="mt-1 text-[10px] text-slate-500">
                            {Math.round((alert.quantity / alert.minimumStock) * 100)}% of minimum
                          </p>
                        </div>
                      </td>
                      <td><StockBadge status={alert.severity === 'out' ? 'out' : 'low'} /></td>
                      <td>
                        <div className="flex items-center justify-end gap-1.5">
                          <Link to={`/staff/stock-in?product=${alert.productId}`}>
                            <Button size="sm" variant="soft">
                              <ArrowDownToLine className="h-3.5 w-3.5" /> Receive
                            </Button>
                          </Link>
                          {product ? (
                            <Button size="sm" variant="secondary" onClick={() => openEditor(product)}>
                              Minimum
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Minimum stock levels</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">
              Every product, lowest stock first. Editing a minimum re-evaluates the alert immediately.
            </p>
          </div>
          <Badge tone="navy">{state.products.length} products</Badge>
        </div>

        {allProducts.length ? (
          <TableWrap>
            <table className="table-shell min-w-[760px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="text-right">On hand</th>
                  <th className="text-right">Minimum</th>
                  <th>Status</th>
                  <th className="text-right">Value</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {allProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <p className="text-[13px] font-medium text-navy-900 dark:text-white">{product.name}</p>
                      <p className="font-mono text-[10px] text-slate-500">{product.id} · {product.category}</p>
                    </td>
                    <td className="tabular text-right text-[13px]">{product.quantity}</td>
                    <td className="tabular text-right text-[13px]">{product.minimumStock}</td>
                    <td><StockBadge status={stockStatus(product)} /></td>
                    <td className="tabular text-right text-[13px] text-slate-500 dark:text-slate-400">{formatNPR(product.price * product.quantity)}</td>
                    <td className="text-right">
                      <Button size="sm" variant="ghost" onClick={() => openEditor(product)}>
                        <Settings2 className="h-3.5 w-3.5" /> Set minimum
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : (
          <EmptyState icon={Package} title="No products" description="Add a product before setting minimum levels." />
        )}
      </Card>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white p-4 text-[12px] leading-relaxed text-slate-500 dark:border-white/10 dark:bg-[#0d1c2e] dark:text-slate-400">
        <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <p>
          The comparison is strict: a product alerts when <span className="font-mono text-[11px]">quantity &lt; minimumStock</span>.
          Receiving stock until quantity equals the minimum clears the alert; issuing stock below it activates the alert again.
        </p>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Set minimum stock"
        description={editing ? `${editing.id} · ${editing.name}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={saveMinimum}>
              <Settings2 className="h-4 w-4" /> Save minimum
            </Button>
          </>
        }
      >
        {editing ? (
          <form onSubmit={saveMinimum} className="space-y-4" noValidate>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-[12px] dark:bg-white/[0.03]">
              <span className="text-slate-500 dark:text-slate-400">Quantity on hand</span>
              <span className="tabular font-semibold text-navy-900 dark:text-white">{editing.quantity} units</span>
            </div>
            <Field
              label="Minimum stock level"
              htmlFor="minimum-stock"
              required
              error={error}
              hint="Whole number, at least 1. Alerts while quantity is below this value."
            >
              <Input
                id="minimum-stock"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={minimum}
                onChange={(event) => {
                  setMinimum(event.target.value)
                  setError('')
                }}
                invalid={Boolean(error)}
                autoFocus
              />
            </Field>
            <p className="rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
              With {editing.quantity} units on hand, a minimum of {Number(minimum) || 0} means the alert will be{' '}
              <strong>
                {editing.quantity < (Number(minimum) || 0) ? 'active' : 'cleared'}
              </strong>.
            </p>
          </form>
        ) : null}
      </Modal>
    </div>
  )
}
