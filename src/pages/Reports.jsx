import { useMemo, useState } from 'react'
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  FileBarChart,
  Printer,
  ReceiptText,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { addDays, formatDate, formatDateTime, formatNPR, isValidDateString, todayIso } from '../lib/format.js'
import { buildReport, findProduct } from '../lib/ims.js'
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
  StockBadge,
  TableWrap,
  useToast,
} from '../components/ui.jsx'

const DEMO_FROM = '2026-12-01'
const DEMO_TO = '2026-12-07'

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

function downloadCsv(filename, lines) {
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const { state } = useIms()
  const toast = useToast()
  const [form, setForm] = useState({ from: DEMO_FROM, to: DEMO_TO })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [report, setReport] = useState(null)

  const stockSnapshot = useMemo(() => {
    const rows = state.products.slice().sort((a, b) => a.name.localeCompare(b.name))
    const totals = {
      units: rows.reduce((sum, p) => sum + p.quantity, 0),
      value: rows.reduce((sum, p) => sum + p.price * p.quantity, 0),
    }
    return { rows, totals }
  }, [state.products])

  const setDates = (from, to) => {
    setForm({ from, to })
    setErrors({})
    setGeneralError('')
  }

  const generate = (event) => {
    event.preventDefault()
    const result = buildReport(state, form)
    if (!result.ok) {
      setErrors({ [result.field || 'form']: result.error })
      setGeneralError(result.field && result.field !== 'form' ? '' : result.error)
      setReport(null)
      return
    }
    setReport(result.report)
    setErrors({})
    setGeneralError('')
    toast.success('Report generated', `${result.report.transactions.length} movements between ${form.from} and ${form.to}.`)
  }

  const download = () => {
    if (!report) return
    const lines = []
    lines.push(['Stockroom inventory report'].map(csvCell).join(','))
    lines.push(['Period', `${report.from} to ${report.to}`].map(csvCell).join(','))
    lines.push(['Generated at', report.generatedAt].map(csvCell).join(','))
    lines.push([])
    lines.push(['Summary'].map(csvCell).join(','))
    lines.push(['Transactions', report.totals.transactionCount].map(csvCell).join(','))
    lines.push(['Stock in (units)', report.totals.stockInUnits].map(csvCell).join(','))
    lines.push(['Stock out (units)', report.totals.stockOutUnits].map(csvCell).join(','))
    lines.push(['Sales revenue (NPR)', report.totals.salesRevenue.toFixed(2)].map(csvCell).join(','))
    lines.push(['Purchase value (NPR)', report.totals.purchaseValue.toFixed(2)].map(csvCell).join(','))
    lines.push([])
    lines.push(['Current stock snapshot'].map(csvCell).join(','))
    lines.push(['Product ID', 'Product', 'Category', 'Quantity', 'Minimum', 'Unit price (NPR)', 'Stock value (NPR)', 'Status'].map(csvCell).join(','))
    report.products.forEach((product) => {
      lines.push(
        [
          product.id,
          product.name,
          product.category,
          product.quantity,
          product.minimumStock,
          product.price.toFixed(2),
          product.stockValue.toFixed(2),
          product.status,
        ]
          .map(csvCell)
          .join(','),
      )
    })
    lines.push([])
    lines.push(['Stock movements'].map(csvCell).join(','))
    lines.push(['Date', 'Type', 'Product ID', 'Product', 'Quantity', 'Reference', 'Note'].map(csvCell).join(','))
    report.transactions.forEach((transaction) => {
      lines.push(
        [
          transaction.date,
          transaction.type === 'in' ? 'Stock-In' : 'Stock-Out',
          transaction.productId,
          findProduct(state, transaction.productId)?.name || transaction.productId,
          transaction.quantity,
          transaction.reference,
          transaction.note || '',
        ]
          .map(csvCell)
          .join(','),
      )
    })
    downloadCsv(`stockroom-report-${report.from}_to_${report.to}.csv`, lines)
    toast.success('Report downloaded', `CSV saved for ${report.from} – ${report.to}.`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Reports"
        description="Filter stock movements by date, review the stock snapshot, then print or download the report."
        actions={
          <>
            <Button variant="secondary" onClick={() => window.print()} disabled={!report}>
              <Printer className="h-4 w-4" /> Print
            </Button>
            <Button onClick={download} disabled={!report}>
              <Download className="h-4 w-4" /> Download CSV
            </Button>
          </>
        }
      />

      <Card className="p-5 sm:p-6">
        <SectionHeading title="Report period" description="Both dates are inclusive. Invalid or reversed ranges are rejected." />
        <form onSubmit={generate} className="mt-4" noValidate>
          {generalError ? (
            <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
              {generalError}
            </div>
          ) : null}

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <Field label="Start date" htmlFor="report-from" required error={errors.from} className="flex-1">
              <Input
                id="report-from"
                type="date"
                value={form.from}
                onChange={(event) => {
                  setForm((prev) => ({ ...prev, from: event.target.value }))
                  setErrors((prev) => ({ ...prev, from: undefined }))
                  setGeneralError('')
                }}
                invalid={Boolean(errors.from)}
              />
            </Field>
            <Field label="End date" htmlFor="report-to" required error={errors.to} className="flex-1">
              <Input
                id="report-to"
                type="date"
                value={form.to}
                onChange={(event) => {
                  setForm((prev) => ({ ...prev, to: event.target.value }))
                  setErrors((prev) => ({ ...prev, to: undefined }))
                  setGeneralError('')
                }}
                invalid={Boolean(errors.to)}
              />
            </Field>
            <Button type="submit" size="md" className="lg:mb-0">
              <FileBarChart className="h-4 w-4" /> Generate report
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Quick ranges</span>
            <button
              type="button"
              onClick={() => setDates(DEMO_FROM, DEMO_TO)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-teal-300 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
            >
              Demo period · 1–7 Dec 2026
            </button>
            <button
              type="button"
              onClick={() => setDates(addDays(todayIso(), -6), todayIso())}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-teal-300 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
            >
              Last 7 days
            </button>
            <button
              type="button"
              onClick={() => setDates(`${todayIso().slice(0, 7)}-01`, todayIso())}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-teal-300 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
            >
              This month
            </button>
            <button
              type="button"
              onClick={() => {
                const dates = state.transactions.map((t) => t.date.slice(0, 10)).sort()
                setDates(dates[0] || todayIso(), todayIso())
              }}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-teal-300 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
            >
              All activity
            </button>
          </div>
        </form>
      </Card>

      {report ? (
        <div className="animate-fade-up space-y-5 print-area">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200/70 bg-teal-50/60 px-4 py-3 text-[12px] text-teal-900 dark:border-teal-400/20 dark:bg-teal-500/10 dark:text-teal-100">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Report for {formatDate(report.from)} – {formatDate(report.to)}
            </span>
            <span>Generated {formatDateTime(report.generatedAt)}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Movements" value={report.totals.transactionCount} note="Stock-In and Stock-Out" icon={ClipboardList} tone="navy" />
            <StatCard label="Received" value={`${report.totals.stockInUnits}`} note="Units added" icon={ArrowDownToLine} tone="teal" />
            <StatCard label="Issued" value={`${report.totals.stockOutUnits}`} note="Units removed" icon={ArrowUpFromLine} tone="amber" />
            <StatCard label="Sales" value={formatNPR(report.totals.salesRevenue)} note={`${report.totals.salesCount} receipts`} icon={ReceiptText} tone="violet" />
            <StatCard label="Sold units" value={report.sales.reduce((sum, sale) => sum + sale.quantity, 0)} note="Deducted from stock" icon={CalendarDays} tone="teal" />
          </div>

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/10">
              <div>
                <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Stock movements in period</h2>
                <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">
                  {report.transactions.length} record{report.transactions.length === 1 ? '' : 's'} · {formatDate(report.from)} to {formatDate(report.to)}
                </p>
              </div>
              <Badge tone="teal">Inclusive dates</Badge>
            </div>
            {report.transactions.length ? (
              <TableWrap>
                <table className="table-shell min-w-[820px]">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Product</th>
                      <th className="text-right">Quantity</th>
                      <th>Reference</th>
                      <th>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.transactions.map((transaction) => {
                      const product = report.products.find((p) => p.id === transaction.productId)
                      return (
                        <tr key={transaction.id}>
                          <td className="whitespace-nowrap text-[12px] text-slate-500 dark:text-slate-400">{formatDate(transaction.date)}</td>
                          <td>
                            {transaction.type === 'in' ? (
                              <Badge tone="teal" icon={ArrowDownToLine}>Stock-In</Badge>
                            ) : (
                              <Badge tone="amber" icon={ArrowUpFromLine}>Stock-Out</Badge>
                            )}
                          </td>
                          <td>
                            <p className="text-[13px] font-medium text-navy-900 dark:text-white">{product?.name || transaction.productId}</p>
                            <p className="font-mono text-[10px] text-slate-500">{transaction.productId}</p>
                          </td>
                          <td className={`tabular text-right text-[13px] font-semibold ${transaction.type === 'in' ? 'text-teal-700 dark:text-teal-300' : 'text-navy-900 dark:text-slate-100'}`}>
                            {transaction.type === 'in' ? '+' : '−'}
                            {transaction.quantity}
                          </td>
                          <td className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{transaction.reference}</td>
                          <td className="max-w-[280px] truncate text-[12px] text-slate-500 dark:text-slate-400">{transaction.note || '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </TableWrap>
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="No movements in this period"
                description="Choose a wider date range or record stock activity first."
              />
            )}
          </Card>
        </div>
      ) : (
        <Card className="p-5">
          <EmptyState
            icon={FileBarChart}
            title="No report generated yet"
            description="Pick a date range and generate the report to see movement records and totals."
          />
        </Card>
      )}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Current stock snapshot</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">
              Live quantities for every product, independent of the report dates.
            </p>
          </div>
          <Badge tone="navy">{stockSnapshot.rows.length} products</Badge>
        </div>
        {stockSnapshot.rows.length ? (
          <TableWrap>
            <table className="table-shell min-w-[820px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th className="text-right">Quantity</th>
                  <th className="text-right">Minimum</th>
                  <th>Status</th>
                  <th className="text-right">Unit price</th>
                  <th className="text-right">Stock value</th>
                </tr>
              </thead>
              <tbody>
                {stockSnapshot.rows.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <p className="text-[13px] font-medium text-navy-900 dark:text-white">{product.name}</p>
                      <p className="font-mono text-[10px] text-slate-500">{product.id}</p>
                    </td>
                    <td className="text-[12px] text-slate-500 dark:text-slate-400">{product.category}</td>
                    <td className="tabular text-right text-[13px] font-semibold">{product.quantity}</td>
                    <td className="tabular text-right text-[13px] text-slate-500 dark:text-slate-400">{product.minimumStock}</td>
                    <td>
                      <StockBadge status={product.quantity === 0 ? 'out' : product.quantity < product.minimumStock ? 'low' : 'healthy'} />
                    </td>
                    <td className="tabular text-right text-[13px] text-slate-500 dark:text-slate-400">{formatNPR(product.price)}</td>
                    <td className="tabular text-right text-[13px] font-semibold text-navy-900 dark:text-slate-100">{formatNPR(product.price * product.quantity)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50/80 dark:bg-white/[0.03]">
                  <td className="px-4 py-3 text-[12px] font-semibold text-navy-900 dark:text-slate-100" colSpan={2}>Total</td>
                  <td className="tabular px-4 py-3 text-right text-[13px] font-semibold text-navy-900 dark:text-slate-100">{stockSnapshot.totals.units}</td>
                  <td colSpan={3} />
                  <td className="tabular px-4 py-3 text-right text-[13px] font-semibold text-teal-700 dark:text-teal-300">{formatNPR(stockSnapshot.totals.value)}</td>
                </tr>
              </tfoot>
            </table>
          </TableWrap>
        ) : (
          <EmptyState icon={FileBarChart} title="No products" description="Add products to build the stock snapshot." />
        )}
      </Card>
    </div>
  )
}
