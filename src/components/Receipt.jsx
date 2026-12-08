import { Printer, X } from 'lucide-react'
import { formatDateTime, formatNPR } from '../lib/format.js'
import { Button, Modal } from './ui.jsx'

export function ReceiptSheet({ sale, cashier }) {
  if (!sale) return null
  return (
    <div className="print-sheet mx-auto max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-navy-950 dark:border-white/15 dark:bg-[#0d1c2e] dark:text-slate-100">
      <div className="text-center">
        <div className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-xl bg-navy-950 text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-6 9 6-9 6-9-6z" />
            <path d="M3 9v7l9 6 9-6V9" />
          </svg>
        </div>
        <p className="font-display text-lg font-bold">Stockroom</p>
        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Sales receipt</p>
      </div>

      <div className="my-5 border-t border-dashed border-slate-300 dark:border-white/15" />

      <dl className="space-y-1.5 text-[12px]">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500 dark:text-slate-400">Receipt no.</dt>
          <dd className="font-mono font-semibold">{sale.receiptNo}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500 dark:text-slate-400">Date</dt>
          <dd className="font-medium">{formatDateTime(sale.date)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500 dark:text-slate-400">Sold by</dt>
          <dd className="font-medium">{cashier || 'Staff member'}</dd>
        </div>
      </dl>

      <div className="my-5 border-t border-dashed border-slate-300 dark:border-white/15" />

      <table className="w-full text-[12px]">
        <thead>
          <tr className="text-left text-[10px] uppercase tracking-[0.12em] text-slate-500">
            <th className="pb-2 font-semibold">Item</th>
            <th className="pb-2 text-center font-semibold">Qty</th>
            <th className="pb-2 text-right font-semibold">Unit</th>
            <th className="pb-2 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-slate-100 dark:border-white/10">
            <td className="py-2.5 pr-2">
              <span className="font-medium">{sale.productName}</span>
              <span className="block font-mono text-[10px] text-slate-500">{sale.productId}</span>
            </td>
            <td className="tabular py-2.5 text-center">{sale.quantity}</td>
            <td className="tabular py-2.5 text-right">{formatNPR(sale.unitPrice)}</td>
            <td className="tabular py-2.5 text-right font-semibold">{formatNPR(sale.total)}</td>
          </tr>
        </tbody>
      </table>

      <div className="my-4 border-t border-slate-200 dark:border-white/10" />
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Total paid</p>
        <p className="tabular font-display text-xl font-bold">{formatNPR(sale.total)}</p>
      </div>

      {sale.note ? (
        <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
          {sale.note}
        </p>
      ) : null}

      <p className="mt-6 text-center text-[10px] leading-relaxed text-slate-500">
        Thank you. Stock has been deducted once and recorded against this receipt.
      </p>
    </div>
  )
}

export function ReceiptModal({ open, onClose, sale, cashier, sent = false }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sale completed"
      description={sent ? 'Receipt generated and stock updated.' : 'Review the receipt before printing.'}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            <X className="h-4 w-4" /> Close
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print receipt
          </Button>
        </>
      }
    >
      <div className="print-area">
        <ReceiptSheet sale={sale} cashier={cashier} />
      </div>
    </Modal>
  )
}
