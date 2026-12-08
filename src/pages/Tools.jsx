import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Database,
  FlaskConical,
  HardDrive,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { PRESETS } from '../lib/data.js'
import { Badge, Button, Card, ConfirmDialog, PageHeader, SectionHeading, TableWrap, useToast } from '../components/ui.jsx'

const presetOrder = ['demo', 'tc03', 'tc05', 'tc06', 'tc07', 'tc08', 'tc09', 'tc10']

export default function Tools() {
  const { state, lastPreset, resetTo, user } = useIms()
  const toast = useToast()
  const [pending, setPending] = useState(null)

  const confirmReset = () => {
    if (!pending) return
    const preset = resetTo(pending)
    toast.success('Test data loaded', `${preset.label} is now active. Your session stayed signed in.`)
    setPending(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace tools"
        title="Test data"
        description="Switch between the scenarios used by the acceptance test sheet. Each reset replaces products, movements, purchases and sales in this browser."
        actions={<Badge tone="navy" icon={FlaskConical}>CSE 220 demo</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <SectionHeading
            title="Active dataset"
            description="The scenario currently loaded into localStorage."
            actions={<Badge tone="teal" icon={CheckCircle2}>{PRESETS[lastPreset]?.label || 'Full demo data'}</Badge>}
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Products</p>
              <p className="tabular mt-1 text-xl font-semibold text-navy-950 dark:text-white">{state.products.length}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Movements</p>
              <p className="tabular mt-1 text-xl font-semibold text-navy-950 dark:text-white">{state.transactions.length}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Purchases / sales</p>
              <p className="tabular mt-1 text-xl font-semibold text-navy-950 dark:text-white">
                {state.purchases.length} / {state.sales.length}
              </p>
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            <HardDrive className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Everything is stored in this browser under <span className="font-mono">stockroom.state.v1</span>. Nothing is sent
            to a server. Resetting keeps you signed in as {user?.name}.
          </p>
        </Card>

        <Card className="p-5">
          <SectionHeading title="Demo accounts" description="Both roles are seeded" />
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-slate-200/80 p-3 dark:border-white/10">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-navy-900 dark:text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-600 dark:text-teal-300" /> Administrator
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">admin@inventory.demo</p>
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Admin123</p>
            </div>
            <div className="rounded-xl border border-slate-200/80 p-3 dark:border-white/10">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-navy-900 dark:text-white">
                <Users className="h-3.5 w-3.5 text-teal-600 dark:text-teal-300" /> Staff member
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">staff@inventory.demo</p>
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Staff123</p>
            </div>
            <p className="text-[11px] text-slate-500">Test-sheet aliases admin@example.test and staff@example.test also work.</p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Scenario presets</h2>
          <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">
            Each preset sets the starting quantities used by a test case in the Excel workbook.
          </p>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
          {presetOrder.map((key) => {
            const preset = PRESETS[key]
            const active = lastPreset === key
            return (
              <div
                key={key}
                className={
                  active
                    ? 'flex flex-col rounded-xl border border-teal-300 bg-teal-50/70 p-4 ring-1 ring-teal-200 dark:border-teal-400/30 dark:bg-teal-500/10 dark:ring-teal-400/20'
                    : 'flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-teal-200 hover:shadow-card dark:border-white/10 dark:bg-white/[0.02]'
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-navy-900 dark:text-white">{preset.label}</p>
                  {active ? <Badge tone="teal">Active</Badge> : null}
                </div>
                <p className="mt-1 flex-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">{preset.description}</p>
                <Button
                  size="sm"
                  variant={active ? 'secondary' : 'primary'}
                  className="mt-3 w-full"
                  onClick={() => setPending(key)}
                  disabled={active}
                >
                  {active ? 'Loaded' : (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" /> Load scenario
                    </>
                  )}
                </Button>
              </div>
            )
          })}
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Acceptance coverage</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">
              The automated suite mirrors the ten workbook cases, all eighty steps.
            </p>
          </div>
          <Badge tone="navy" icon={Database}>80 / 80 steps</Badge>
        </div>
        <TableWrap>
          <table className="table-shell min-w-[640px]">
            <thead>
              <tr>
                <th>Case</th>
                <th>Module</th>
                <th>Steps</th>
                <th>Preset</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['TC01', 'Admin login', '8', 'Full demo data'],
                ['TC02', 'Staff login & access control', '8', 'Full demo data'],
                ['TC03', 'Add product', '8', 'TC03 · Add product'],
                ['TC04', 'Update product', '8', 'Full demo data'],
                ['TC05', 'Stock-In', '8', 'TC05 · Stock-In'],
                ['TC06', 'Stock-Out', '8', 'TC06 · Stock-Out'],
                ['TC07', 'Low-stock notification', '8', 'TC07 · Low-stock alert'],
                ['TC08', 'Purchases', '8', 'TC08 · Purchase order'],
                ['TC09', 'Sales', '8', 'TC09 · Sales'],
                ['TC10', 'Reports', '8', 'TC10 · Reports'],
              ].map(([id, module, steps, preset]) => (
                <tr key={id}>
                  <td className="font-mono text-[11px] font-semibold text-navy-800 dark:text-slate-200">{id}</td>
                  <td className="text-[13px] text-navy-900 dark:text-slate-100">{module}</td>
                  <td className="tabular text-[13px]">{steps}</td>
                  <td className="text-[12px] text-slate-500 dark:text-slate-400">{preset}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
        <div className="border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
          Run <span className="font-mono">npm test</span> to execute the suite. The README maps every step to its test.
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={confirmReset}
        title={`Load ${pending ? PRESETS[pending]?.label : ''}?`}
        description="This replaces the current products, movements, purchases and sales in this browser. Your session is not affected."
        confirmLabel="Load scenario"
        tone="primary"
      />

      <p className="text-center text-[11px] text-slate-500">
        <Link to={user?.role === 'admin' ? '/admin/dashboard' : '/staff/dashboard'} className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
          Back to dashboard
        </Link>
      </p>
    </div>
  )
}
