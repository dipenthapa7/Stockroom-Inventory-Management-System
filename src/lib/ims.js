import {
  datePart,
  isValidDateString,
  localDateTimeString,
  todayIso,
} from './format.js'

const ok = (extra = {}) => ({ ok: true, ...extra })
const fail = (error, field) => ({ ok: false, error, field })

function pad(value, size) {
  return String(value).padStart(size, '0')
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

export function nextProductId(state) {
  return `P${pad(state.sequences.product, 3)}`
}

function nextTransactionId(state) {
  return `T-${pad(state.sequences.transaction, 4)}`
}

function nextPurchaseId(state) {
  return `PUR-${pad(state.sequences.purchase, 4)}`
}

function nextSaleId(state) {
  return `SAL-${pad(state.sequences.sale, 4)}`
}

function nextReceiptNo(state) {
  return `RCP-${pad(state.sequences.receipt, 4)}`
}

export function findProduct(state, productId) {
  return state.products.find((p) => p.id === productId)
}

export function findSupplier(state, supplierId) {
  return state.suppliers.find((s) => s.id === supplierId)
}

export function findUser(state, userId) {
  return state.users.find((u) => u.id === userId)
}

export function stockStatus(product) {
  if (!product) return 'unknown'
  if (product.quantity === 0) return 'out'
  if (product.quantity < product.minimumStock) return 'low'
  return 'healthy'
}

export function safeUser(user) {
  if (!user) return null
  const { password, ...rest } = user
  return rest
}

export function authenticate(state, { email, password, role }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (!cleanEmail && !password) return fail('Enter your email and password.', 'email')
  if (!cleanEmail) return fail('Enter your email address.', 'email')
  if (!password) return fail('Enter your password.', 'password')

  const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail)
  if (!user || user.password !== password) {
    return fail('Invalid email or password.', 'password')
  }
  if (user.role !== role) {
    const accountRole = user.role === 'admin' ? 'administrator' : 'staff'
    const pageLabel = role === 'admin' ? 'admin' : 'staff'
    return fail(
      `These credentials belong to an ${accountRole} account. This is the ${pageLabel} sign-in.`,
      'role',
    )
  }
  return ok({
    user: safeUser(user),
    session: { userId: user.id, role: user.role, loginAt: localDateTimeString() },
  })
}

function requireAdmin(actor) {
  if (actor && actor.role !== 'admin') {
    return fail('Administrator access is required for this action.', 'role')
  }
  return null
}

function parseInteger(value, label = 'Quantity', { allowZero = true } = {}) {
  if (value === '' || value === null || value === undefined) {
    return fail(`Enter ${label.toLowerCase().startsWith('quantity') ? 'a quantity' : 'a value'}.`, 'quantity')
  }
  const n = Number(value)
  if (!Number.isFinite(n)) return fail(`${label} must be a number.`, 'quantity')
  if (!Number.isInteger(n)) return fail(`${label} must be a whole number.`, 'quantity')
  if (n < 0) return fail(`${label} cannot be negative.`, 'quantity')
  if (!allowZero && n === 0) return fail(`${label} must be greater than zero.`, 'quantity')
  return ok({ value: n })
}

function parsePrice(value, label = 'Price') {
  if (value === '' || value === null || value === undefined) {
    return fail('Enter a price.', 'price')
  }
  const n = Number(value)
  if (!Number.isFinite(n)) return fail(`${label} must be a number.`, 'price')
  if (n < 0) return fail(`${label} cannot be negative.`, 'price')
  return ok({ value: round2(n) })
}

function validateProductInput(state, input, editingId = null) {
  const name = String(input.name || '').trim()
  if (!name) return fail('Product name is required.', 'name')
  const duplicate = state.products.find(
    (p) => p.id !== editingId && p.name.trim().toLowerCase() === name.toLowerCase(),
  )
  if (duplicate) return fail('A product with this name already exists.', 'name')

  const category = String(input.category || '').trim()
  if (!category) return fail('Select a category.', 'category')

  const price = parsePrice(input.price)
  if (!price.ok) return price

  const quantity = parseInteger(input.quantity === '' ? 0 : input.quantity, 'Quantity')
  if (!quantity.ok) return quantity

  const minimum = parseInteger(
    input.minimumStock === '' || input.minimumStock === undefined ? 0 : input.minimumStock,
    'Minimum stock',
  )
  if (!minimum.ok) return minimum

  const description = String(input.description || '').trim()
  const supplierId = String(input.supplierId || '').trim()
  if (supplierId && !findSupplier(state, supplierId)) {
    return fail('Select a valid supplier.', 'supplierId')
  }

  return ok({
    values: {
      name,
      description,
      category,
      price: price.value,
      quantity: quantity.value,
      minimumStock: minimum.value,
      supplierId,
    },
  })
}

export function addProduct(state, input, actor) {
  const denied = requireAdmin(actor)
  if (denied) return denied
  const validated = validateProductInput(state, input)
  if (!validated.ok) return validated

  const id = nextProductId(state)
  const now = localDateTimeString()
  const product = { id, ...validated.values, createdAt: now, updatedAt: now }
  return ok({
    state: {
      ...state,
      products: [...state.products, product],
      sequences: { ...state.sequences, product: state.sequences.product + 1 },
    },
    product,
  })
}

export function updateProduct(state, productId, input, actor) {
  const denied = requireAdmin(actor)
  if (denied) return denied
  const existing = findProduct(state, productId)
  if (!existing) return fail('That product could not be found.', 'productId')

  const validated = validateProductInput(state, input, productId)
  if (!validated.ok) return validated

  const updated = { ...existing, ...validated.values, updatedAt: localDateTimeString() }
  return ok({
    state: {
      ...state,
      products: state.products.map((p) => (p.id === productId ? updated : p)),
    },
    product: updated,
  })
}

export function deleteProduct(state, productId, actor) {
  const denied = requireAdmin(actor)
  if (denied) return denied
  if (!findProduct(state, productId)) return fail('That product could not be found.', 'productId')
  return ok({
    state: { ...state, products: state.products.filter((p) => p.id !== productId) },
  })
}

export function setMinimumStock(state, productId, minimum, actor) {
  const denied = requireAdmin(actor)
  if (denied) return denied
  const product = findProduct(state, productId)
  if (!product) return fail('That product could not be found.', 'productId')
  const parsed = parseInteger(minimum, 'Minimum stock')
  if (!parsed.ok) return parsed
  if (parsed.value < 1) return fail('Minimum stock must be at least 1.', 'minimumStock')

  const updated = { ...product, minimumStock: parsed.value, updatedAt: localDateTimeString() }
  return ok({
    state: {
      ...state,
      products: state.products.map((p) => (p.id === productId ? updated : p)),
    },
    product: updated,
  })
}

function validateMovement(state, { productId, quantity }, quantityLabel = 'Quantity') {
  const product = findProduct(state, productId)
  if (!product) return fail('Select a product.', 'productId')
  const parsed = parseInteger(quantity, quantityLabel, { allowZero: false })
  if (!parsed.ok) return parsed
  return ok({ product, quantity: parsed.value })
}

export function recordStockIn(state, input, actor) {
  const check = validateMovement(state, input)
  if (!check.ok) return check
  const { product, quantity } = check

  let purchase = null
  if (input.purchaseId) {
    purchase = state.purchases.find((p) => p.id === input.purchaseId)
    if (!purchase) return fail('That purchase order could not be found.', 'purchaseId')
  }

  const seq = state.sequences.transaction
  const now = localDateTimeString()
  const transaction = {
    id: nextTransactionId(state),
    type: 'in',
    productId: product.id,
    quantity,
    unitCost: purchase ? purchase.unitPrice : input.unitCost ? Number(input.unitCost) : undefined,
    reference: `GRN-${new Date().getFullYear()}-${pad(seq, 4)}`,
    note: String(input.note || '').trim(),
    date: now,
    createdBy: actor?.id || 'system',
    ...(purchase ? { purchaseId: purchase.id } : {}),
  }

  const products = state.products.map((p) =>
    p.id === product.id
      ? { ...p, quantity: p.quantity + quantity, updatedAt: now }
      : p,
  )

  const purchases = purchase
    ? state.purchases.map((p) =>
        p.id === purchase.id
          ? { ...p, status: 'received', receivedAt: now, transactionId: transaction.id }
          : p,
      )
    : state.purchases

  return ok({
    state: {
      ...state,
      products,
      purchases,
      transactions: [...state.transactions, transaction],
      sequences: { ...state.sequences, transaction: seq + 1 },
    },
    transaction,
    product: products.find((p) => p.id === product.id),
  })
}

export function recordStockOut(state, input, actor) {
  const check = validateMovement(state, input)
  if (!check.ok) return check
  const { product, quantity } = check

  if (quantity > product.quantity) {
    return fail(
      `Insufficient stock: only ${product.quantity} unit${product.quantity === 1 ? '' : 's'} available.`,
      'quantity',
    )
  }

  const seq = state.sequences.transaction
  const now = localDateTimeString()
  const transaction = {
    id: nextTransactionId(state),
    type: 'out',
    productId: product.id,
    quantity,
    reference: `ISS-${new Date().getFullYear()}-${pad(seq, 4)}`,
    reason: String(input.reason || 'Internal use'),
    note: String(input.note || '').trim(),
    date: now,
    createdBy: actor?.id || 'system',
  }

  const products = state.products.map((p) =>
    p.id === product.id
      ? { ...p, quantity: p.quantity - quantity, updatedAt: now }
      : p,
  )

  return ok({
    state: {
      ...state,
      products,
      transactions: [...state.transactions, transaction],
      sequences: { ...state.sequences, transaction: seq + 1 },
    },
    transaction,
    product: products.find((p) => p.id === product.id),
  })
}

export function createPurchase(state, input, actor) {
  const supplier = findSupplier(state, input.supplierId)
  if (!supplier) return fail('Select a supplier.', 'supplierId')
  const product = findProduct(state, input.productId)
  if (!product) return fail('Select a product.', 'productId')

  const quantity = parseInteger(input.quantity, 'Quantity', { allowZero: false })
  if (!quantity.ok) return quantity
  const unitPrice = parsePrice(input.unitPrice, 'Unit price')
  if (!unitPrice.ok) return unitPrice

  const now = localDateTimeString()
  const purchase = {
    id: nextPurchaseId(state),
    supplierId: supplier.id,
    supplierName: supplier.name,
    productId: product.id,
    productName: product.name,
    quantity: quantity.value,
    unitPrice: unitPrice.value,
    total: round2(quantity.value * unitPrice.value),
    status: 'awaiting',
    date: now,
    createdBy: actor?.id || 'system',
    note: String(input.note || '').trim(),
  }

  return ok({
    state: {
      ...state,
      purchases: [...state.purchases, purchase],
      sequences: { ...state.sequences, purchase: state.sequences.purchase + 1 },
    },
    purchase,
  })
}

export function receivePurchase(state, purchaseId, actor) {
  const purchase = state.purchases.find((p) => p.id === purchaseId)
  if (!purchase) return fail('That purchase order could not be found.', 'purchaseId')
  if (purchase.status === 'received') return fail('This purchase order has already been received.', 'purchaseId')
  return recordStockIn(
    state,
    {
      productId: purchase.productId,
      quantity: purchase.quantity,
      purchaseId: purchase.id,
      note: `received against ${purchase.id}`,
    },
    actor,
  )
}

export function createSale(state, input, actor) {
  const product = findProduct(state, input.productId)
  if (!product) return fail('Select a product.', 'productId')

  const quantity = parseInteger(input.quantity, 'Quantity', { allowZero: false })
  if (!quantity.ok) return quantity
  if (quantity.value > product.quantity) {
    return fail(
      `Insufficient stock: only ${product.quantity} unit${product.quantity === 1 ? '' : 's'} available.`,
      'quantity',
    )
  }

  const unitPrice = parsePrice(input.unitPrice === '' || input.unitPrice == null ? product.price : input.unitPrice, 'Unit price')
  if (!unitPrice.ok) return unitPrice

  const now = localDateTimeString()
  const receiptNo = nextReceiptNo(state)
  const sale = {
    id: nextSaleId(state),
    receiptNo,
    productId: product.id,
    productName: product.name,
    quantity: quantity.value,
    unitPrice: unitPrice.value,
    total: round2(quantity.value * unitPrice.value),
    date: now,
    createdBy: actor?.id || 'system',
    note: String(input.note || '').trim(),
  }

  const txSeq = state.sequences.transaction
  const transaction = {
    id: nextTransactionId(state),
    type: 'out',
    productId: product.id,
    quantity: sale.quantity,
    unitPrice: sale.unitPrice,
    reference: receiptNo,
    reason: 'Sale',
    note: sale.note,
    date: now,
    createdBy: actor?.id || 'system',
    saleId: sale.id,
  }

  return ok({
    state: {
      ...state,
      products: state.products.map((p) =>
        p.id === product.id
          ? { ...p, quantity: p.quantity - sale.quantity, updatedAt: now }
          : p,
      ),
      sales: [...state.sales, sale],
      transactions: [...state.transactions, transaction],
      sequences: {
        ...state.sequences,
        sale: state.sequences.sale + 1,
        receipt: state.sequences.receipt + 1,
        transaction: txSeq + 1,
      },
    },
    sale,
    transaction,
  })
}

export function evaluateLowStock(state) {
  const alerts = state.products
    .filter((p) => p.quantity < p.minimumStock)
    .map((p) => ({
      productId: p.id,
      name: p.name,
      category: p.category,
      quantity: p.quantity,
      minimumStock: p.minimumStock,
      deficit: p.minimumStock - p.quantity,
      severity: p.quantity === 0 ? 'out' : 'low',
    }))
    .sort((a, b) => b.deficit - a.deficit)

  return {
    evaluatedAt: localDateTimeString(),
    rule: 'quantity < minimumStock',
    alerts,
    count: alerts.length,
  }
}

export function buildReport(state, { from, to }) {
  if (!from) return fail('Select a start date.', 'from')
  if (!to) return fail('Select an end date.', 'to')
  if (!isValidDateString(from)) return fail('Enter a valid start date.', 'from')
  if (!isValidDateString(to)) return fail('Enter a valid end date.', 'to')
  if (from > to) return fail('The start date cannot be after the end date.', 'from')

  const inRange = (value) => {
    const day = datePart(value)
    return day >= from && day <= to
  }

  const transactions = state.transactions
    .filter((t) => inRange(t.date))
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  const sales = state.sales.filter((s) => inRange(s.date))
  const purchases = state.purchases.filter((p) => inRange(p.date))

  const totals = {
    stockInUnits: transactions.filter((t) => t.type === 'in').reduce((sum, t) => sum + t.quantity, 0),
    stockOutUnits: transactions.filter((t) => t.type === 'out').reduce((sum, t) => sum + t.quantity, 0),
    transactionCount: transactions.length,
    salesRevenue: round2(sales.reduce((sum, s) => sum + s.total, 0)),
    salesCount: sales.length,
    purchaseValue: round2(purchases.reduce((sum, p) => sum + p.total, 0)),
    purchaseCount: purchases.length,
  }

  return ok({
    report: {
      from,
      to,
      generatedAt: localDateTimeString(),
      rule: 'quantity < minimumStock',
      transactions,
      sales,
      purchases,
      totals,
      products: state.products.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        quantity: p.quantity,
        minimumStock: p.minimumStock,
        price: p.price,
        stockValue: round2(p.price * p.quantity),
        status: stockStatus(p),
      })),
      totalsStockValue: round2(
        state.products.reduce((sum, p) => sum + p.price * p.quantity, 0),
      ),
    },
  })
}

export function summarize(state) {
  const products = state.products
  const lowStock = products.filter((p) => p.quantity < p.minimumStock)
  const outOfStock = products.filter((p) => p.quantity === 0)
  const stockValue = round2(products.reduce((sum, p) => sum + p.price * p.quantity, 0))
  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0)
  const today = todayIso()

  const salesToday = state.sales.filter((s) => datePart(s.date) === today)
  const salesTotalToday = round2(salesToday.reduce((sum, s) => sum + s.total, 0))

  const categoryMap = new Map()
  for (const product of products) {
    const entry = categoryMap.get(product.category) || { category: product.category, value: 0, units: 0, count: 0 }
    entry.value = round2(entry.value + product.price * product.quantity)
    entry.units += product.quantity
    entry.count += 1
    categoryMap.set(product.category, entry)
  }

  const byCategory = [...categoryMap.values()].sort((a, b) => b.value - a.value)

  const dates = [...new Set(state.transactions.map((t) => datePart(t.date)))]
    .sort()
    .slice(-7)

  const movementTrend = dates.map((day) => {
    const dayTx = state.transactions.filter((t) => datePart(t.date) === day)
    return {
      date: day,
      in: dayTx.filter((t) => t.type === 'in').reduce((sum, t) => sum + t.quantity, 0),
      out: dayTx.filter((t) => t.type === 'out').reduce((sum, t) => sum + t.quantity, 0),
    }
  })

  const salesTrend = dates.map((day) => {
    const daySales = state.sales.filter((s) => datePart(s.date) === day)
    return {
      date: day,
      revenue: round2(daySales.reduce((sum, s) => sum + s.total, 0)),
      orders: daySales.length,
    }
  })

  const recentTransactions = state.transactions
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6)

  const purchasesAwaiting = state.purchases.filter((p) => p.status === 'awaiting')

  return {
    totalProducts: products.length,
    totalUnits,
    stockValue,
    lowStock,
    lowStockCount: lowStock.length,
    outOfStockCount: outOfStock.length,
    salesTotal: round2(state.sales.reduce((sum, s) => sum + s.total, 0)),
    salesTotalToday,
    salesCountToday: salesToday.length,
    purchasesAwaiting,
    purchaseValue: round2(
      state.purchases
        .filter((p) => p.status === 'awaiting')
        .reduce((sum, p) => sum + p.total, 0),
    ),
    byCategory,
    movementTrend,
    salesTrend,
    recentTransactions,
    totalTransactions: state.transactions.length,
  }
}

export function movementsForProduct(state, productId) {
  return state.transactions
    .filter((t) => t.productId === productId)
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function stockInHistory(state) {
  return state.transactions
    .filter((t) => t.type === 'in')
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function stockOutHistory(state) {
  return state.transactions
    .filter((t) => t.type === 'out')
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
}
