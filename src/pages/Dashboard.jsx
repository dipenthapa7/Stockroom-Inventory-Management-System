import { Link } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  BellRing,
  Boxes,
  ChevronRight,
  ClipboardList,
  Package,
  Plus,
  ReceiptText,
  ShoppingCart,
  TrendingUp,
  Truck,
} from 'lucide-react'
import { useIms } from '../context/ImsContext.jsx'
import { summarize, evaluateLowStock } from '../lib/ims.js'
import { formatDate, formatDateShort, formatNPR, relativeDay, todayIso } from '../lib/format.js'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionHeading,
  StatCard,
  StockBadge,
} from '../components/ui.jsx'
import { CategoryDonut, MovementChart } from '../components/charts.jsx'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function MovementRow({ transaction, products, users }) {
  const product = products.find((p) => p.id === transaction.productId)
  const user = users.find((u) => u.id === transaction.createdBy)
  const inbound = transaction.type === 'in'
  return (
    <li className="flex items-center gap-3 py-3">
      <span
        className={
          inbound
            ? 'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-300'
            : 'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-600 dark:bg-white/[0.06] dark:text-slate-300'
        }
      >
        {inbound ? <ArrowDownToLine className="h-4 w-4" /> : <ArrowUpFromLine className="h-4 w-4" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-navy-900 dark:text-slate-100">
          {product?.name || transaction.productId}
        </p>
        <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
          {transaction.reference} · {user ? user.name.split(' ')[0] : 'System'}
        </p>
      </div>
      <div className="text-right">
        <p className={`tabular text-[13px] font-semibold ${inbound ? 'text-teal-700 dark:text-teal-300' : 'text-navy-900 dark:text-slate-100'}`}>
          {inbound ? '+' : '−'}
          {transaction.quantity}
        </p>
        <p className="text-[10px] text-slate-500">{relativeDay(transaction.date)}</p>
      </div>
    </li>
  )
}

export function AdminDashboard() {
  const { state, user } = useIms()
  const summary = summarize(state)
  const alerts = evaluateLowStock(state)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administrator overview"
        title={`${greeting()}, ${user.name.split(' ')[0]}`}
        description={`${formatDate(todayIso())} · ${summary.totalProducts} products tracked, ${summary.lowStockCount} below minimum stock.`}
        actions={
          <>
            <Link
              to="/admin/reports"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-navy-800 shadow-sm transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-100"
            >
              <ClipboardList className="h-4 w-4" /> Reports
            </Link>
            <Link
              to="/admin/products/new"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" /> Add product
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Stock value"
          value={formatNPR(summary.stockValue)}
          note={`${summary.totalUnits} units on hand`}
          icon={Boxes}
          tone="teal"
        />
        <StatCard
          label="Low-stock alerts"
          value={summary.lowStockCount}
          note={`${summary.outOfStockCount} product${summary.outOfStockCount === 1 ? '' : 's'} out of stock`}
          icon={BellRing}
          tone="amber"
        />
        <StatCard
          label="Sales today"
          value={formatNPR(summary.salesTotalToday)}
          note={`${summary.salesCountToday} sale${summary.salesCountToday === 1 ? '' : 's'} recorded`}
          icon={ReceiptText}
          tone="navy"
        />
        <StatCard
          label="Awaiting receipt"
          value={summary.purchasesAwaiting.length}
          note={`${formatNPR(summary.purchaseValue)} ordered, not yet received`}
          icon={Truck}
          tone="violet"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <SectionHeading
            title="Stock movement"
            description="Units received and issued on the last seven active days"
            actions={
              <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-teal-500" /> Received
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-navy-800/70" /> Issued
                </span>
              </div>
            }
          />
          <div className="mt-4">
            {summary.movementTrend.length ? (
              <MovementChart data={summary.movementTrend} />
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="No movements yet"
                description="Stock-In and Stock-Out entries will appear here as the team records them."
              />
            )}
          </div>
        </Card>

        <Card className="p-5">
          <SectionHeading title="Value by category" description="Where the stock value sits" />
          {summary.byCategory.length ? (
            <>
              <CategoryDonut data={summary.byCategory} />
              <ul className="mt-2 space-y-2">
                {summary.byCategory.slice(0, 4).map((entry, index) => (
                  <li key={entry.category} className="flex items-center gap-2 text-[12px]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: ['#0fa89a', '#22364e', '#f59e0b', '#8b5cf6'][index % 4] }}
                    />
                    <span className="flex-1 text-slate-500 dark:text-slate-400">{entry.category}</span>
                    <span className="tabular font-medium text-navy-900 dark:text-slate-200">{entry.units} units</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <EmptyState icon={Package} title="No products yet" description="Add products to see category values." />
          )}
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/10">
            <div>
              <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Needs attention</h2>
              <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">
                Products below their minimum stock level
              </p>
            </div>
            <Link
              to="/admin/low-stock"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-teal-700 hover:underline dark:text-teal-300"
            >
              Manage alerts <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {alerts.count === 0 ? (
            <EmptyState
              icon={BellRing}
              title="Every product is above its minimum"
              description="The alert list clears automatically once quantities reach their minimum."
            />
          ) : (
            <ul className="divide-y divide-slate-100 px-5 dark:divide-white/[0.06]">
              {alerts.alerts.slice(0, 5).map((alert) => (
                <li key={alert.productId} className="flex flex-wrap items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[13px] font-medium text-navy-900 dark:text-slate-100">{alert.name}</p>
                      <span className="font-mono text-[10px] text-slate-500">{alert.productId}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {alert.quantity} on hand · minimum {alert.minimumStock} · short by {alert.deficit}
                    </p>
                  </div>
                  <div className="w-24">
                    <ProgressBar value={alert.quantity} max={alert.minimumStock} tone={alert.severity === 'out' ? 'rose' : 'amber'} />
                  </div>
                  <StockBadge status={alert.severity === 'out' ? 'out' : 'low'} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/10">
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Recent movements</h2>
            <span className="flex items-center gap-1.5 text-[10px] font-medium text-teal-700 dark:text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" /> live
            </span>
          </div>
          {summary.recentTransactions.length ? (
            <ul className="divide-y divide-slate-100 px-5 dark:divide-white/[0.06]">
              {summary.recentTransactions.slice(0, 5).map((transaction) => (
                <MovementRow
                  key={transaction.id}
                  transaction={transaction}
                  products={state.products}
                  users={state.users}
                />
              ))}
            </ul>
          ) : (
            <EmptyState icon={ClipboardList} title="No movements recorded" description="Stock-In and Stock-Out entries appear here." />
          )}
        </Card>
      </div>

      {summary.purchasesAwaiting.length ? (
        <Card className="p-5">
          <SectionHeading
            title="Purchase orders awaiting receipt"
            description="Purchases are recorded only; stock changes when staff receives the goods through Stock-In."
            actions={<Badge tone="amber">{summary.purchasesAwaiting.length} open</Badge>}
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.purchasesAwaiting.map((purchase) => (
              <div key={purchase.id} className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{purchase.id}</span>
                  <Badge tone="amber">Awaiting receipt</Badge>
                </div>
                <p className="mt-2 text-[13px] font-semibold text-navy-900 dark:text-white">{purchase.productName}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {purchase.supplierName} · {purchase.quantity} × {formatNPR(purchase.unitPrice)}
                </p>
                <p className="tabular mt-2 text-sm font-semibold text-navy-900 dark:text-slate-100">{formatNPR(purchase.total)}</p>
                <p className="mt-1 text-[10px] text-slate-500">Ordered {formatDate(purchase.date)}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  )
}

const quickActions = [
  {
    to: '/staff/stock-in',
    title: 'Receive stock',
    description: 'Add units to a product and log the delivery.',
    icon: ArrowDownToLine,
    tone: 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300',
  },
  {
    to: '/staff/stock-out',
    title: 'Issue stock',
    description: 'Remove units for internal use or damage.',
    icon: ArrowUpFromLine,
    tone: 'bg-navy-50 text-navy-700 dark:bg-white/[0.06] dark:text-slate-200',
  },
  {
    to: '/staff/purchases',
    title: 'Record purchase',
    description: 'Log an order — stock changes after receipt.',
    icon: ShoppingCart,
    tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
  },
  {
    to: '/staff/sales',
    title: 'New sale',
    description: 'Sell units and print a receipt.',
    icon: ReceiptText,
    tone: 'bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-200',
  },
]

export function StaffDashboard() {
  const { state, user } = useIms()
  const summary = summarize(state)
  const alerts = evaluateLowStock(state)
  const today = todayIso()

  const myTransactions = state.transactions
    .filter((t) => t.createdBy === user.id)
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const todayIn = state.transactions
    .filter((t) => t.type === 'in' && t.date.slice(0, 10) === today)
    .reduce((sum, t) => sum + t.quantity, 0)
  const todayOut = state.transactions
    .filter((t) => t.type === 'out' && t.date.slice(0, 10) === today)
    .reduce((sum, t) => sum + t.quantity, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Staff workspace"
        title={`${greeting()}, ${user.name.split(' ')[0]}`}
        description={`${formatDate(today)} · here is the floor activity for today.`}
        actions={
          <Link
            to="/staff/stock-in"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <ArrowDownToLine className="h-4 w-4" /> Receive stock
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Received today" value={`${todayIn} units`} note="Through Stock-In" icon={ArrowDownToLine} tone="teal" />
        <StatCard label="Issued today" value={`${todayOut} units`} note="Sales, damage and internal use" icon={ArrowUpFromLine} tone="navy" />
        <StatCard
          label="Sales today"
          value={formatNPR(summary.salesTotalToday)}
          note={`${summary.salesCountToday} receipt${summary.salesCountToday === 1 ? '' : 's'} printed`}
          icon={ReceiptText}
          tone="amber"
        />
        <StatCard
          label="Items below minimum"
          value={alerts.count}
          note={`${state.products.length} products in the catalogue`}
          icon={BellRing}
          tone={alerts.count ? 'rose' : 'teal'}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <SectionHeading title="Quick actions" description="The four things the floor does most" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickActions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="group flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lift dark:border-white/10 dark:bg-white/[0.02]"
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${action.tone}`}>
                  <action.icon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[13px] font-semibold text-navy-900 dark:text-white">
                    {action.title}
                    <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600" />
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">{action.description}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.02]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">How stock moves</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-500 dark:text-slate-400">
              <span>Purchase recorded</span>
              <ArrowRight className="h-3 w-3 text-slate-300" />
              <span>Goods received via Stock-In</span>
              <ArrowRight className="h-3 w-3 text-slate-300" />
              <span>Sale deducts stock once</span>
              <ArrowRight className="h-3 w-3 text-slate-300" />
              <span>Low-stock alert clears at the minimum</span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/10">
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">Watchlist</h2>
            <Link to="/staff/products" className="text-[12px] font-semibold text-teal-700 hover:underline dark:text-teal-300">
              Catalogue
            </Link>
          </div>
          {alerts.count === 0 ? (
            <EmptyState icon={BellRing} title="Nothing below minimum" description="All products are at or above their minimum stock." />
          ) : (
            <ul className="divide-y divide-slate-100 px-5 dark:divide-white/[0.06]">
              {alerts.alerts.slice(0, 5).map((alert) => (
                <li key={alert.productId} className="flex items-center gap-3 py-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300">
                    <BellRing className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-navy-900 dark:text-slate-100">{alert.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {alert.quantity} / min {alert.minimumStock}
                    </p>
                  </div>
                  <StockBadge status={alert.severity === 'out' ? 'out' : 'low'} />
                </li>
              ))}
            </ul>
          )}
          <p className="border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500 dark:border-white/10">
            Product records are read-only for staff. Ask an administrator to change thresholds.
          </p>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-[15px] font-semibold text-navy-900 dark:text-white">My recent activity</h2>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">
              {myTransactions.length} movement{myTransactions.length === 1 ? '' : 's'} recorded by you
            </p>
          </div>
          <Badge tone="teal">{formatDateShort(today)}</Badge>
        </div>
        {myTransactions.length ? (
          <ul className="divide-y divide-slate-100 px-5 dark:divide-white/[0.06] sm:grid sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0 dark:sm:divide-y-0">
            {myTransactions.slice(0, 6).map((transaction) => (
              <MovementRow
                key={transaction.id}
                transaction={transaction}
                products={state.products}
                users={state.users}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="No movements yet"
            description="Receive stock or record a sale to start your activity log."
            action={
              <Link to="/staff/stock-in">
                <Button>Receive stock</Button>
              </Link>
            }
          />
        )}
      </Card>
    </div>
  )
}
