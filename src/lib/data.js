export const LOW_STOCK_ALERT_REASON = 'quantity < minimumStock'

export const DEMO_USERS = [
  {
    id: 'U1',
    name: 'Dipen Thapa',
    email: 'admin@inventory.demo',
    password: 'Admin123',
    role: 'admin',
    title: 'Inventory Administrator',
  },
  {
    id: 'U2',
    name: 'Bipin Ghimire',
    email: 'staff@inventory.demo',
    password: 'Staff123',
    role: 'staff',
    title: 'Warehouse Staff',
  },
  {
    id: 'U3',
    name: 'Bipin Ghimire',
    email: 'admin@example.test',
    password: 'Admin123',
    role: 'admin',
    title: 'Inventory Administrator',
  },
  {
    id: 'U4',
    name: 'Dipen Thapa',
    email: 'staff@example.test',
    password: 'Staff123',
    role: 'staff',
    title: 'Warehouse Staff',
  },
]

export function syncDemoUserNames(users) {
  if (!Array.isArray(users)) return users
  return users.map((user) => {
    const seed = DEMO_USERS.find((demo) => demo.id === user.id)
    if (!seed || seed.name === user.name) return user
    return { ...user, name: seed.name, title: seed.title }
  })
}

export const DEMO_SUPPLIERS = [
  {
    id: 'S01',
    name: 'Kathmandu Stationers',
    contact: '+977-1-4412345',
    email: 'sales@ktmstationers.com.np',
    address: 'New Bazaar, Kathmandu',
  },
  {
    id: 'S02',
    name: 'Everest Office Supplies',
    contact: '+977-1-4267788',
    email: 'orders@everestoffice.com.np',
    address: 'Lazimpat, Kathmandu',
  },
  {
    id: 'S03',
    name: 'Pokhara Trading House',
    contact: '+977-61-532110',
    email: 'hello@pokharatrading.com.np',
    address: 'Lakeside, Pokhara',
  },
]

export const CATEGORIES = [
  'Stationery',
  'Paper',
  'Office',
  'Furniture',
  'Electronics',
  'Cleaning',
]

const NOTEBOOK = {
  id: 'P101',
  name: 'Notebook',
  description: 'A5 ruled notebook, 200 pages',
  category: 'Stationery',
  price: 120,
  quantity: 30,
  minimumStock: 10,
  supplierId: 'S01',
  createdAt: '2026-11-20T09:00:00',
  updatedAt: '2026-11-20T09:00:00',
}

const GEL_PEN = {
  id: 'P102',
  name: 'Gel Pen (Blue)',
  description: '0.5 mm quick-dry gel pen',
  category: 'Stationery',
  price: 45,
  quantity: 6,
  minimumStock: 12,
  supplierId: 'S01',
  createdAt: '2026-11-20T09:05:00',
  updatedAt: '2026-11-20T09:05:00',
}

const COPY_PAPER = {
  id: 'P103',
  name: 'A4 Copy Paper (500 sheets)',
  description: '80 gsm multipurpose ream',
  category: 'Paper',
  price: 650,
  quantity: 48,
  minimumStock: 20,
  supplierId: 'S02',
  createdAt: '2026-11-20T09:10:00',
  updatedAt: '2026-11-20T09:10:00',
}

const DESK_ORGANIZER = {
  id: 'P104',
  name: 'Desk Organizer',
  description: 'Powder-coated mesh, 4 compartments',
  category: 'Office',
  price: 950,
  quantity: 14,
  minimumStock: 5,
  supplierId: 'S02',
  createdAt: '2026-11-21T10:00:00',
  updatedAt: '2026-11-21T10:00:00',
}

const STAPLER = {
  id: 'P105',
  name: 'Stapler',
  description: 'Heavy-duty metal stapler, 50-sheet capacity',
  category: 'Office',
  price: 380,
  quantity: 9,
  minimumStock: 10,
  supplierId: 'S01',
  createdAt: '2026-11-21T10:04:00',
  updatedAt: '2026-11-21T10:04:00',
}

const HIGHLIGHTERS = {
  id: 'P106',
  name: 'Highlighter Set',
  description: 'Six chisel-tip colours',
  category: 'Stationery',
  price: 210,
  quantity: 62,
  minimumStock: 15,
  supplierId: 'S01',
  createdAt: '2026-11-22T11:20:00',
  updatedAt: '2026-11-22T11:20:00',
}

const WHITEBOARD_MARKER = {
  id: 'P107',
  name: 'Whiteboard Marker',
  description: 'Low-odour black ink, pack of 10',
  category: 'Stationery',
  price: 90,
  quantity: 120,
  minimumStock: 25,
  supplierId: 'S03',
  createdAt: '2026-11-22T11:25:00',
  updatedAt: '2026-11-22T11:25:00',
}

const FILING_CABINET = {
  id: 'P108',
  name: 'Filing Cabinet',
  description: 'Three-drawer steel cabinet with lock',
  category: 'Furniture',
  price: 12500,
  quantity: 4,
  minimumStock: 3,
  supplierId: 'S03',
  createdAt: '2026-11-23T12:00:00',
  updatedAt: '2026-11-23T12:00:00',
}

const LAPTOP_STAND = {
  id: 'P109',
  name: 'Laptop Stand',
  description: 'Aluminium, adjustable height',
  category: 'Furniture',
  price: 2400,
  quantity: 11,
  minimumStock: 4,
  supplierId: 'S02',
  createdAt: '2026-11-23T12:05:00',
  updatedAt: '2026-11-23T12:05:00',
}

const STICKY_NOTES = {
  id: 'P110',
  name: 'Sticky Notes',
  description: '3 × 3 inch, five pads',
  category: 'Stationery',
  price: 70,
  quantity: 0,
  minimumStock: 20,
  supplierId: 'S01',
  createdAt: '2026-11-24T09:30:00',
  updatedAt: '2026-11-24T09:30:00',
}

const UNIT_DEVICES = [
  NOTEBOOK,
  GEL_PEN,
  COPY_PAPER,
  DESK_ORGANIZER,
  STAPLER,
  HIGHLIGHTERS,
  WHITEBOARD_MARKER,
  FILING_CABINET,
  LAPTOP_STAND,
  STICKY_NOTES,
]

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

const emptySequences = {
  product: 101,
  transaction: 1,
  purchase: 1001,
  sale: 1001,
  receipt: 1001,
}

function baseState(preset) {
  return {
    version: 1,
    preset,
    users: clone(DEMO_USERS),
    suppliers: clone(DEMO_SUPPLIERS),
    products: [],
    transactions: [],
    purchases: [],
    sales: [],
    sequences: clone(emptySequences),
  }
}

function demoState() {
  const state = baseState('demo')
  state.products = clone(UNIT_DEVICES)
  state.sequences = {
    product: 111,
    transaction: 8,
    purchase: 1004,
    sale: 1004,
    receipt: 1004,
  }
  state.purchases = [
    {
      id: 'PUR-1001',
      supplierId: 'S01',
      supplierName: 'Kathmandu Stationers',
      productId: 'P101',
      productName: 'Notebook',
      quantity: 25,
      unitPrice: 110,
      total: 2750,
      status: 'received',
      date: '2026-12-01T09:05:00',
      receivedAt: '2026-12-01T09:10:00',
      transactionId: 'T-0001',
      createdBy: 'U2',
      note: 'Monthly stationery replenishment',
    },
    {
      id: 'PUR-1002',
      supplierId: 'S02',
      supplierName: 'Everest Office Supplies',
      productId: 'P104',
      productName: 'Desk Organizer',
      quantity: 10,
      unitPrice: 900,
      total: 9000,
      status: 'received',
      date: '2026-12-02T15:40:00',
      receivedAt: '2026-12-03T10:15:00',
      transactionId: 'T-0003',
      createdBy: 'U2',
      note: 'Desk setup for the new lab',
    },
    {
      id: 'PUR-1003',
      supplierId: 'S03',
      supplierName: 'Pokhara Trading House',
      productId: 'P108',
      productName: 'Filing Cabinet',
      quantity: 3,
      unitPrice: 11500,
      total: 34500,
      status: 'awaiting',
      date: '2026-12-06T13:20:00',
      createdBy: 'U2',
      note: 'Awaiting delivery confirmation',
    },
  ]
  state.sales = [
    {
      id: 'SAL-1001',
      receiptNo: 'RCP-1001',
      productId: 'P101',
      productName: 'Notebook',
      quantity: 5,
      unitPrice: 120,
      total: 600,
      date: '2026-12-04T10:30:00',
      createdBy: 'U2',
      note: 'Counter sale',
    },
    {
      id: 'SAL-1002',
      receiptNo: 'RCP-1002',
      productId: 'P106',
      productName: 'Highlighter Set',
      quantity: 8,
      unitPrice: 210,
      total: 1680,
      date: '2026-12-05T14:10:00',
      createdBy: 'U2',
      note: 'Counter sale',
    },
    {
      id: 'SAL-1003',
      receiptNo: 'RCP-1003',
      productId: 'P109',
      productName: 'Laptop Stand',
      quantity: 2,
      unitPrice: 2400,
      total: 4800,
      date: '2026-12-07T11:55:00',
      createdBy: 'U2',
      note: 'Corporate order',
    },
  ]
  state.transactions = [
    {
      id: 'T-0001',
      type: 'in',
      productId: 'P101',
      quantity: 25,
      unitCost: 110,
      reference: 'GRN-2081-0001',
      note: 'Received against PUR-1001',
      date: '2026-12-01T09:10:00',
      createdBy: 'U2',
      purchaseId: 'PUR-1001',
    },
    {
      id: 'T-0002',
      type: 'out',
      productId: 'P103',
      quantity: 10,
      reference: 'ISS-2081-0001',
      reason: 'Internal use',
      note: 'Issued to the administration office',
      date: '2026-12-02T11:25:00',
      createdBy: 'U2',
    },
    {
      id: 'T-0003',
      type: 'in',
      productId: 'P104',
      quantity: 10,
      unitCost: 900,
      reference: 'GRN-2081-0002',
      note: 'Received against PUR-1002',
      date: '2026-12-03T10:15:00',
      createdBy: 'U2',
      purchaseId: 'PUR-1002',
    },
    {
      id: 'T-0004',
      type: 'out',
      productId: 'P101',
      quantity: 5,
      unitPrice: 120,
      reference: 'RCP-1001',
      reason: 'Sale',
      note: 'Counter sale',
      date: '2026-12-04T10:30:00',
      createdBy: 'U2',
      saleId: 'SAL-1001',
    },
    {
      id: 'T-0005',
      type: 'out',
      productId: 'P106',
      quantity: 8,
      unitPrice: 210,
      reference: 'RCP-1002',
      reason: 'Sale',
      note: 'Counter sale',
      date: '2026-12-05T14:10:00',
      createdBy: 'U2',
      saleId: 'SAL-1002',
    },
    {
      id: 'T-0006',
      type: 'in',
      productId: 'P108',
      quantity: 3,
      unitCost: 11500,
      reference: 'GRN-2081-0003',
      note: 'Received against PUR-1003',
      date: '2026-12-06T13:20:00',
      createdBy: 'U2',
      purchaseId: 'PUR-1003',
    },
    {
      id: 'T-0007',
      type: 'out',
      productId: 'P109',
      quantity: 2,
      unitPrice: 2400,
      reference: 'RCP-1003',
      reason: 'Sale',
      note: 'Corporate order',
      date: '2026-12-07T11:55:00',
      createdBy: 'U2',
      saleId: 'SAL-1003',
    },
  ]
  return state
}

function tc03State() {
  const state = baseState('tc03')
  state.sequences = { ...emptySequences, product: 101 }
  return state
}

function tc05State() {
  const state = baseState('tc05')
  state.products = [{ ...clone(NOTEBOOK), quantity: 30 }]
  state.sequences = { ...emptySequences, product: 102, transaction: 1 }
  return state
}

function tc06State() {
  const state = baseState('tc06')
  state.products = [{ ...clone(NOTEBOOK), quantity: 40 }]
  state.sequences = { ...emptySequences, product: 102, transaction: 1 }
  return state
}

function tc07State() {
  const state = baseState('tc07')
  state.products = [{ ...clone(NOTEBOOK), quantity: 8, minimumStock: 0 }]
  state.sequences = { ...emptySequences, product: 102, transaction: 1 }
  return state
}

function tc08State() {
  const state = baseState('tc08')
  state.products = [{ ...clone(NOTEBOOK), quantity: 30 }]
  state.sequences = { ...emptySequences, product: 102, transaction: 1 }
  return state
}

function tc09State() {
  const state = baseState('tc09')
  state.products = [{ ...clone(NOTEBOOK), quantity: 20, price: 150 }]
  state.sequences = { ...emptySequences, product: 102, transaction: 1, receipt: 1001, sale: 1001 }
  return state
}

function tc10State() {
  const state = baseState('tc10')
  state.products = [
    { ...clone(NOTEBOOK), quantity: 24 },
    { ...clone(GEL_PEN), quantity: 6 },
    { ...clone(COPY_PAPER), quantity: 48 },
  ]
  state.sequences = { ...emptySequences, product: 104, transaction: 10, sale: 1004, receipt: 1004 }
  state.sales = [
    {
      id: 'SAL-1001',
      receiptNo: 'RCP-1001',
      productId: 'P101',
      productName: 'Notebook',
      quantity: 5,
      unitPrice: 120,
      total: 600,
      date: '2026-12-04T10:30:00',
      createdBy: 'U2',
      note: 'Counter sale',
    },
    {
      id: 'SAL-1002',
      receiptNo: 'RCP-1002',
      productId: 'P101',
      productName: 'Notebook',
      quantity: 3,
      unitPrice: 120,
      total: 360,
      date: '2026-12-05T12:10:00',
      createdBy: 'U2',
      note: 'Counter sale',
    },
    {
      id: 'SAL-1003',
      receiptNo: 'RCP-1003',
      productId: 'P102',
      productName: 'Gel Pen (Blue)',
      quantity: 2,
      unitPrice: 45,
      total: 90,
      date: '2026-12-07T15:40:00',
      createdBy: 'U2',
      note: 'Counter sale',
    },
  ]
  state.transactions = [
    {
      id: 'T-0001',
      type: 'in',
      productId: 'P101',
      quantity: 25,
      unitCost: 110,
      reference: 'GRN-2081-0011',
      note: 'Opening receipt',
      date: '2026-12-01T09:10:00',
      createdBy: 'U2',
    },
    {
      id: 'T-0002',
      type: 'out',
      productId: 'P103',
      quantity: 10,
      reference: 'ISS-2081-0012',
      reason: 'Internal use',
      note: 'Issued to administration',
      date: '2026-12-02T11:25:00',
      createdBy: 'U2',
    },
    {
      id: 'T-0003',
      type: 'in',
      productId: 'P103',
      quantity: 20,
      unitCost: 620,
      reference: 'GRN-2081-0013',
      note: 'Paper replenishment',
      date: '2026-12-03T10:15:00',
      createdBy: 'U2',
    },
    {
      id: 'T-0004',
      type: 'out',
      productId: 'P101',
      quantity: 5,
      unitPrice: 120,
      reference: 'RCP-1001',
      reason: 'Sale',
      date: '2026-12-04T10:30:00',
      createdBy: 'U2',
      saleId: 'SAL-1001',
    },
    {
      id: 'T-0005',
      type: 'out',
      productId: 'P101',
      quantity: 3,
      unitPrice: 120,
      reference: 'RCP-1002',
      reason: 'Sale',
      date: '2026-12-05T12:10:00',
      createdBy: 'U2',
      saleId: 'SAL-1002',
    },
    {
      id: 'T-0006',
      type: 'in',
      productId: 'P102',
      quantity: 6,
      unitCost: 38,
      reference: 'GRN-2081-0014',
      note: 'Pen top-up',
      date: '2026-12-06T09:40:00',
      createdBy: 'U2',
    },
    {
      id: 'T-0007',
      type: 'out',
      productId: 'P102',
      quantity: 2,
      unitPrice: 45,
      reference: 'RCP-1003',
      reason: 'Sale',
      date: '2026-12-07T15:40:00',
      createdBy: 'U2',
      saleId: 'SAL-1003',
    },
    {
      id: 'T-0008',
      type: 'out',
      productId: 'P101',
      quantity: 1,
      reference: 'ISS-2081-0015',
      reason: 'Damaged',
      note: 'Water damage — outside the report window',
      date: '2026-11-30T16:20:00',
      createdBy: 'U2',
    },
    {
      id: 'T-0009',
      type: 'in',
      productId: 'P101',
      quantity: 4,
      unitCost: 118,
      reference: 'GRN-2081-0016',
      note: 'Received after the report window',
      date: '2026-12-08T08:15:00',
      createdBy: 'U2',
    },
  ]
  return state
}

export const PRESETS = {
  demo: {
    key: 'demo',
    label: 'Full demo data',
    description: 'Ten products, dated movements, purchases and sales — the default showcase.',
    build: demoState,
  },
  tc03: {
    key: 'tc03',
    label: 'TC03 · Add product',
    description: 'Empty catalogue so the first saved product receives ID P101.',
    build: tc03State,
  },
  tc05: {
    key: 'tc05',
    label: 'TC05 · Stock-In',
    description: 'P101 Notebook at 30 units, minimum 10. Add 10 to reach 40.',
    build: tc05State,
  },
  tc06: {
    key: 'tc06',
    label: 'TC06 · Stock-Out',
    description: 'P101 Notebook at 40 units. Remove 12 to reach 28.',
    build: tc06State,
  },
  tc07: {
    key: 'tc07',
    label: 'TC07 · Low-stock alert',
    description: 'P101 at 8 units with no minimum set — setting 10 makes the alert appear.',
    build: tc07State,
  },
  tc08: {
    key: 'tc08',
    label: 'TC08 · Purchase order',
    description: 'P101 Notebook at 30 units and the three suppliers ready to order from.',
    build: tc08State,
  },
  tc09: {
    key: 'tc09',
    label: 'TC09 · Sales',
    description: 'P101 Notebook at 20 units priced at NPR 150.00.',
    build: tc09State,
  },
  tc10: {
    key: 'tc10',
    label: 'TC10 · Reports',
    description: 'Movements dated 30 Nov – 9 Dec 2026 for the 1–7 December report check.',
    build: tc10State,
  },
}

export const DEFAULT_PRESET = 'demo'

export function createInitialState(preset = DEFAULT_PRESET) {
  const entry = PRESETS[preset] || PRESETS[DEFAULT_PRESET]
  return entry.build()
}
