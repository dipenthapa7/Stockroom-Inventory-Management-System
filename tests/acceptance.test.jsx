import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { ImsProvider } from '../src/context/ImsContext.jsx'
import { ToastProvider } from '../src/components/ui.jsx'
import { createInitialState } from '../src/lib/data.js'
import {
  addProduct,
  buildReport,
  createPurchase,
  createSale,
  evaluateLowStock,
  recordStockIn,
  recordStockOut,
  updateProduct,
} from '../src/lib/ims.js'

const ADMIN_ACTOR = { id: 'U1', role: 'admin' }
const STAFF_ACTOR = { id: 'U2', role: 'staff' }

function renderApp(path, { preset = 'demo', role = 'admin', state } = {}) {
  localStorage.clear()
  const initial = state || createInitialState(preset)
  if (role) {
    const user = initial.users.find((u) => u.role === role)
    localStorage.setItem(
      'stockroom.session.v1',
      JSON.stringify({ userId: user.id, role, loginAt: '2026-12-08T09:00:00' }),
    )
  }
  render(
    <MemoryRouter initialEntries={[path]}>
      <ImsProvider initialState={initial}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ImsProvider>
    </MemoryRouter>,
  )
  return initial
}

function persistedState() {
  const raw = localStorage.getItem('stockroom.state.v1')
  return raw ? JSON.parse(raw) : null
}

async function login(role, email, password) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText(/email address/i), email)
  await user.type(screen.getByLabelText(/^password/i), password)
  await user.click(
    screen.getByRole('button', {
      name: new RegExp(`sign in to ${role} workspace`, 'i'),
    }),
  )
  return user
}

describe('TC01 · Admin login', () => {
  it('TC01-1 · opening the admin login page displays the form', () => {
    renderApp('/login/admin', { role: null })
    expect(screen.getByRole('heading', { name: /administrator sign-in/i, level: 1 })).toBeInTheDocument()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument()
  })

  it('TC01-2 · the email and password fields accept admin credentials', async () => {
    renderApp('/login/admin', { role: null })
    await login('admin', 'admin@example.test', 'Admin123')
    expect(localStorage.getItem('stockroom.session.v1')).toContain('U3')
  })

  it('TC01-3 · a valid admin submission creates a session', async () => {
    renderApp('/login/admin', { role: null })
    await login('admin', 'admin@example.test', 'Admin123')
    await screen.findByText('Administrator overview')
    const session = JSON.parse(localStorage.getItem('stockroom.session.v1'))
    expect(session.userId).toBe('U3')
    expect(session.role).toBe('admin')
  })

  it('TC01-4 · the admin dashboard is displayed after sign-in', async () => {
    renderApp('/admin/dashboard', { role: 'admin' })
    await screen.findByText('Administrator overview')
    expect(screen.getAllByText('Stock value').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/needs attention/i).length).toBeGreaterThan(0)
  })

  it('TC01-5 · logging out ends the session and shows the sign-in screen', async () => {
    const user = userEvent.setup()
    renderApp('/admin/dashboard', { role: 'admin' })
    await user.click(screen.getAllByLabelText('Sign out')[0])
    await screen.findByText('Choose your workspace')
    await waitFor(() => expect(localStorage.getItem('stockroom.session.v1')).toBeNull())
  })

  it('TC01-6 · opening the dashboard URL after logout redirects to login', async () => {
    renderApp('/admin/dashboard', { role: null })
    await screen.findByText('Choose your workspace')
    expect(screen.queryByText('Administrator overview')).not.toBeInTheDocument()
  })

  it('TC01-7 · a wrong password shows invalid credentials and creates no session', async () => {
    renderApp('/login/admin', { role: null })
    await login('admin', 'admin@example.test', 'wrong-password')
    await screen.findByText(/invalid email or password/i)
    expect(localStorage.getItem('stockroom.session.v1')).toBeNull()
  })

  it('TC01-8 · staff credentials on the admin page are rejected by role', async () => {
    renderApp('/login/admin', { role: null })
    await login('admin', 'staff@example.test', 'Staff123')
    await screen.findByText(/staff account/i)
    expect(localStorage.getItem('stockroom.session.v1')).toBeNull()
  })
})

describe('TC02 · Staff login and access control', () => {
  it('TC02-1 · opening the staff login page displays the form', () => {
    renderApp('/login/staff', { role: null })
    expect(screen.getByRole('heading', { name: /staff sign-in/i, level: 1 })).toBeInTheDocument()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument()
  })

  it('TC02-2 · the fields accept staff credentials', async () => {
    renderApp('/login/staff', { role: null })
    await login('staff', 'staff@example.test', 'Staff123')
    expect(localStorage.getItem('stockroom.session.v1')).toContain('U4')
  })

  it('TC02-3 · a valid staff submission creates a staff session', async () => {
    renderApp('/login/staff', { role: null })
    await login('staff', 'staff@example.test', 'Staff123')
    await screen.findByRole('heading', { name: /good (morning|afternoon|evening), dipen/i, level: 1 })
    const session = JSON.parse(localStorage.getItem('stockroom.session.v1'))
    expect(session.role).toBe('staff')
  })

  it('TC02-4 · a staff member can open the Stock-In page', async () => {
    renderApp('/staff/stock-in', { role: 'staff' })
    expect(await screen.findByRole('heading', { name: 'Stock-In', level: 1 })).toBeInTheDocument()
  })

  it('TC02-5 · a staff member is denied the Add Product page', async () => {
    renderApp('/admin/products/new', { role: 'staff' })
    await screen.findByText(/access is denied/i)
    expect(screen.getByRole('heading', { name: /administrator accounts/i })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Add product', level: 1 })).not.toBeInTheDocument()
  })

  it('TC02-6 · logging out of the staff workspace ends the session', async () => {
    const user = userEvent.setup()
    renderApp('/staff/dashboard', { role: 'staff' })
    await user.click(screen.getAllByLabelText('Sign out')[0])
    await screen.findByText('Choose your workspace')
    await waitFor(() => expect(localStorage.getItem('stockroom.session.v1')).toBeNull())
  })

  it('TC02-7 · a wrong staff password shows invalid credentials', async () => {
    renderApp('/login/staff', { role: null })
    await login('staff', 'staff@example.test', 'nope')
    await screen.findByText(/invalid email or password/i)
    expect(localStorage.getItem('stockroom.session.v1')).toBeNull()
  })

  it('TC02-8 · admin credentials on the staff page are rejected by role', async () => {
    renderApp('/login/staff', { role: null })
    await login('staff', 'admin@example.test', 'Admin123')
    await screen.findByText(/administrator account/i)
    expect(localStorage.getItem('stockroom.session.v1')).toBeNull()
  })
})

describe('TC03 · Add product', () => {
  it('TC03-1 · the add-product form is displayed', async () => {
    renderApp('/admin/products/new', { preset: 'tc03', role: 'admin' })
    expect(await screen.findByRole('heading', { name: 'Add product', level: 1 })).toBeInTheDocument()
    expect(screen.getByLabelText(/product name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/unit price/i)).toBeInTheDocument()
  })

  it('TC03-2 · the name and description can be entered', async () => {
    const user = userEvent.setup()
    renderApp('/admin/products/new', { preset: 'tc03', role: 'admin' })
    await user.type(screen.getByLabelText(/product name/i), 'Notebook')
    await user.type(screen.getByLabelText(/description/i), 'A5 ruled')
    expect(screen.getByLabelText(/product name/i)).toHaveValue('Notebook')
    expect(screen.getByLabelText(/description/i)).toHaveValue('A5 ruled')
  })

  it('TC03-3 · the Stationery category can be selected', async () => {
    const user = userEvent.setup()
    renderApp('/admin/products/new', { preset: 'tc03', role: 'admin' })
    await user.selectOptions(screen.getByLabelText(/category/i), 'Stationery')
    expect(screen.getByLabelText(/category/i)).toHaveValue('Stationery')
  })

  it('TC03-4 · the price 120 and opening quantity 30 are accepted', async () => {
    const user = userEvent.setup()
    renderApp('/admin/products/new', { preset: 'tc03', role: 'admin' })
    await user.type(screen.getByLabelText(/unit price/i), '120')
    await user.type(screen.getByLabelText(/opening quantity/i), '30')
    expect(screen.getByLabelText(/unit price/i)).toHaveValue(120)
    expect(screen.getByLabelText(/opening quantity/i)).toHaveValue(30)
  })

  it('TC03-5 · saving creates a new product record', async () => {
    const user = userEvent.setup()
    renderApp('/admin/products/new', { preset: 'tc03', role: 'admin' })
    await user.type(screen.getByLabelText(/product name/i), 'Notebook')
    await user.type(screen.getByLabelText(/description/i), 'A5 ruled')
    await user.type(screen.getByLabelText(/unit price/i), '120')
    await user.type(screen.getByLabelText(/opening quantity/i), '30')
    await user.click(screen.getByRole('button', { name: /^add product$/i }))
    await screen.findByRole('heading', { name: 'Products', level: 1 })
    await waitFor(() => expect(persistedState().products).toHaveLength(1))
    expect(persistedState().products[0]).toMatchObject({ id: 'P101', name: 'Notebook', price: 120, quantity: 30 })
  })

  it('TC03-6 · the list shows Notebook with category, price, quantity and ID P101', async () => {
    const user = userEvent.setup()
    const base = createInitialState('tc03')
    const created = addProduct(base, { name: 'Notebook', description: 'A5 ruled', category: 'Stationery', price: 120, quantity: 30, minimumStock: 10 }, ADMIN_ACTOR)
    renderApp('/admin/products', { state: created.state, role: 'admin' })
    await screen.findByRole('heading', { name: 'Products', level: 1 })
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
    expect(screen.getByText('P101')).toBeInTheDocument()
    expect(screen.getAllByText('Stationery').length).toBeGreaterThan(0)
    expect(screen.getByText('NPR 120.00')).toBeInTheDocument()
    expect(screen.getAllByText('30').length).toBeGreaterThan(0)
  })

  it('TC03-7 · saving without a name shows validation and saves nothing', async () => {
    const user = userEvent.setup()
    renderApp('/admin/products/new', { preset: 'tc03', role: 'admin' })
    await user.type(screen.getByLabelText(/unit price/i), '120')
    await user.type(screen.getByLabelText(/opening quantity/i), '30')
    await user.click(screen.getByRole('button', { name: /^add product$/i }))
    expect(await screen.findByText(/product name is required/i)).toBeInTheDocument()
    expect(persistedState().products).toHaveLength(0)
  })

  it('TC03-8 · negative price and quantity are rejected and not saved', async () => {
    const user = userEvent.setup()
    const base = createInitialState('tc03')
    const badPrice = addProduct(base, { name: 'Bad Item', price: -10, quantity: 5, category: 'Stationery' }, ADMIN_ACTOR)
    expect(badPrice.ok).toBe(false)
    expect(badPrice.error).toMatch(/price cannot be negative/i)
    const badQuantity = addProduct(base, { name: 'Bad Item', price: 10, quantity: -5, category: 'Stationery' }, ADMIN_ACTOR)
    expect(badQuantity.ok).toBe(false)
    expect(badQuantity.error).toMatch(/quantity cannot be negative/i)

    renderApp('/admin/products/new', { preset: 'tc03', role: 'admin' })
    await user.type(screen.getByLabelText(/product name/i), 'Notebook')
    await user.type(screen.getByLabelText(/unit price/i), '-10')
    await user.type(screen.getByLabelText(/opening quantity/i), '-5')
    await user.click(screen.getByRole('button', { name: /^add product$/i }))
    expect((await screen.findAllByText(/price cannot be negative/i)).length).toBeGreaterThan(0)
    expect(persistedState().products).toHaveLength(0)
  })
})

describe('TC04 · Update product', () => {
  it('TC04-1 · the product list displays existing products', async () => {
    renderApp('/admin/products', { role: 'admin' })
    await screen.findByRole('heading', { name: 'Products', level: 1 })
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
    expect(screen.getByText('P101')).toBeInTheDocument()
  })

  it('TC04-2 · choosing P101 opens its record for editing', async () => {
    const user = userEvent.setup()
    renderApp('/admin/products', { role: 'admin' })
    await user.click(await screen.findByLabelText('Edit Notebook'))
    expect(await screen.findByRole('heading', { name: 'Edit Notebook', level: 1 })).toBeInTheDocument()
  })

  it('TC04-3 · the existing details are shown', async () => {
    renderApp('/admin/products/P101/edit', { role: 'admin' })
    expect(await screen.findByLabelText(/product name/i)).toHaveValue('Notebook')
    expect(screen.getByLabelText(/category/i)).toHaveValue('Stationery')
    expect(screen.getByLabelText(/unit price/i)).toHaveValue(120)
    expect(screen.getByLabelText(/quantity on hand/i)).toHaveValue(30)
  })

  it('TC04-4 · the description and price can be revised', async () => {
    const user = userEvent.setup()
    renderApp('/admin/products/P101/edit', { role: 'admin' })
    const description = screen.getByLabelText(/description/i)
    await user.clear(description)
    await user.type(description, 'A5 premium')
    const price = screen.getByLabelText(/unit price/i)
    await user.clear(price)
    await user.type(price, '150')
    expect(description).toHaveValue('A5 premium')
    expect(price).toHaveValue(150)
  })

  it('TC04-5 · saving updates P101 instead of creating a duplicate', async () => {
    const user = userEvent.setup()
    renderApp('/admin/products/P101/edit', { role: 'admin' })
    const description = screen.getByLabelText(/description/i)
    await user.clear(description)
    await user.type(description, 'A5 premium')
    const price = screen.getByLabelText(/unit price/i)
    await user.clear(price)
    await user.type(price, '150')
    await user.click(screen.getByRole('button', { name: /save changes/i }))
    await screen.findByRole('heading', { name: 'Products', level: 1 })
    await waitFor(() => {
      const state = persistedState()
      expect(state.products).toHaveLength(10)
      expect(state.products.find((p) => p.id === 'P101')).toMatchObject({ price: 150, description: 'A5 premium' })
    })
  })

  it('TC04-6 · reopening P101 shows the new values under the same ID', async () => {
    const base = createInitialState('demo')
    const product = base.products.find((p) => p.id === 'P101')
    const updated = updateProduct(base, 'P101', { ...product, description: 'A5 premium', price: 150 }, ADMIN_ACTOR)
    renderApp('/admin/products/P101/edit', { state: updated.state, role: 'admin' })
    expect(await screen.findByLabelText(/description/i)).toHaveValue('A5 premium')
    expect(screen.getByLabelText(/unit price/i)).toHaveValue(150)
    expect(screen.getAllByText('P101').length).toBeGreaterThan(0)
    expect(screen.getByLabelText(/product name/i)).toHaveValue('Notebook')
  })

  it('TC04-7 · a negative price is rejected and 150 stays saved', () => {
    const base = createInitialState('demo')
    const product = base.products.find((p) => p.id === 'P101')
    const withPrice = updateProduct(base, 'P101', { ...product, price: 150 }, ADMIN_ACTOR)
    const rejected = updateProduct(withPrice.state, 'P101', { ...withPrice.product, price: -20 }, ADMIN_ACTOR)
    expect(rejected.ok).toBe(false)
    expect(rejected.error).toMatch(/price cannot be negative/i)
    expect(withPrice.state.products.find((p) => p.id === 'P101').price).toBe(150)
  })

  it('TC04-8 · a blank name is rejected and the record stays unchanged', () => {
    const base = createInitialState('demo')
    const product = base.products.find((p) => p.id === 'P101')
    const rejected = updateProduct(base, 'P101', { ...product, name: '   ' }, ADMIN_ACTOR)
    expect(rejected.ok).toBe(false)
    expect(rejected.error).toMatch(/name is required/i)
    expect(base.products.find((p) => p.id === 'P101').name).toBe('Notebook')
  })
})

describe('TC05 · Stock-In', () => {
  it('TC05-1 · the Stock-In form is displayed', async () => {
    renderApp('/staff/stock-in', { preset: 'tc05', role: 'staff' })
    expect(await screen.findByRole('heading', { name: 'Stock-In', level: 1 })).toBeInTheDocument()
    expect(screen.getByLabelText(/^product/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/quantity received/i)).toBeInTheDocument()
  })

  it('TC05-2 · P101 can be selected', async () => {
    const user = userEvent.setup()
    renderApp('/staff/stock-in', { preset: 'tc05', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    expect(screen.getByLabelText(/^product/i)).toHaveValue('P101')
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
  })

  it('TC05-3 · a positive quantity of 10 is accepted', async () => {
    const user = userEvent.setup()
    renderApp('/staff/stock-in', { preset: 'tc05', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity received/i), '10')
    expect(screen.getByLabelText(/quantity received/i)).toHaveValue(10)
  })

  it('TC05-4 · saving creates a stock-in transaction', async () => {
    const user = userEvent.setup()
    renderApp('/staff/stock-in', { preset: 'tc05', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity received/i), '10')
    await user.click(screen.getByRole('button', { name: /^receive stock$/i }))
    expect(await screen.findByText('Receipt recorded')).toBeInTheDocument()
    await waitFor(() => expect(persistedState().transactions).toHaveLength(1))
    expect(persistedState().transactions[0]).toMatchObject({ type: 'in', productId: 'P101', quantity: 10 })
  })

  it('TC05-5 · the product quantity rises from 30 to 40', async () => {
    const base = createInitialState('tc05')
    const result = recordStockIn(base, { productId: 'P101', quantity: 10 }, STAFF_ACTOR)
    expect(result.ok).toBe(true)
    expect(result.product.quantity).toBe(40)
    const user = userEvent.setup()
    renderApp('/staff/stock-in', { state: result.state, role: 'staff' })
    await user.selectOptions(await screen.findByLabelText(/^product/i), 'P101')
    expect(await screen.findByText(/40 units on hand/i)).toBeInTheDocument()
  })

  it('TC05-6 · the stock-in history shows P101, quantity 10 and the transaction', async () => {
    const base = createInitialState('tc05')
    const result = recordStockIn(base, { productId: 'P101', quantity: 10, note: 'Test receipt' }, STAFF_ACTOR)
    renderApp('/staff/stock-in', { state: result.state, role: 'staff' })
    expect(await screen.findByRole('heading', { name: 'Stock-In history', level: 2 })).toBeInTheDocument()
    expect(screen.getAllByText('+10').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/^GRN-/).length).toBeGreaterThan(0)
    expect(screen.getByText('Test receipt')).toBeInTheDocument()
    expect(screen.getAllByText('P101').length).toBeGreaterThan(0)
  })

  it('TC05-7 · zero received quantity is rejected and changes nothing', async () => {
    const user = userEvent.setup()
    const base = createInitialState('tc05')
    const stock = recordStockIn(base, { productId: 'P101', quantity: 10 }, STAFF_ACTOR)
    renderApp('/staff/stock-in', { state: stock.state, role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity received/i), '0')
    await user.click(screen.getByRole('button', { name: /^receive stock$/i }))
    expect(await screen.findByText(/greater than zero/i)).toBeInTheDocument()
    await waitFor(() => {
      const state = persistedState()
      expect(state.products[0].quantity).toBe(40)
      expect(state.transactions).toHaveLength(1)
    })
  })

  it('TC05-8 · a negative received quantity is rejected and changes nothing', async () => {
    const user = userEvent.setup()
    const base = createInitialState('tc05')
    const stock = recordStockIn(base, { productId: 'P101', quantity: 10 }, STAFF_ACTOR)
    renderApp('/staff/stock-in', { state: stock.state, role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity received/i), '-5')
    await user.click(screen.getByRole('button', { name: /^receive stock$/i }))
    expect(await screen.findByText(/cannot be negative|greater than zero/i)).toBeInTheDocument()
    await waitFor(() => {
      const state = persistedState()
      expect(state.products[0].quantity).toBe(40)
      expect(state.transactions).toHaveLength(1)
    })
  })
})

describe('TC06 · Stock-Out', () => {
  it('TC06-1 · the Stock-Out form is displayed', async () => {
    renderApp('/staff/stock-out', { preset: 'tc06', role: 'staff' })
    expect(await screen.findByRole('heading', { name: 'Stock-Out', level: 1 })).toBeInTheDocument()
    expect(screen.getByLabelText(/^product/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/quantity to issue/i)).toBeInTheDocument()
  })

  it('TC06-2 · selecting P101 shows its available quantity', async () => {
    const user = userEvent.setup()
    renderApp('/staff/stock-out', { preset: 'tc06', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    expect(screen.getByLabelText(/^product/i)).toHaveValue('P101')
    expect(screen.getByText(/available: 40 units/i)).toBeInTheDocument()
  })

  it('TC06-3 · the outgoing quantity of 12 is accepted', async () => {
    const user = userEvent.setup()
    renderApp('/staff/stock-out', { preset: 'tc06', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity to issue/i), '12')
    expect(screen.getByLabelText(/quantity to issue/i)).toHaveValue(12)
  })

  it('TC06-4 · the system confirms 12 units against 40 available', async () => {
    const user = userEvent.setup()
    renderApp('/staff/stock-out', { preset: 'tc06', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity to issue/i), '12')
    expect(screen.getByText(/after issue 28/i)).toBeInTheDocument()
    expect(screen.queryByText(/insufficient stock/i)).not.toBeInTheDocument()
  })

  it('TC06-5 · saving creates a stock-out transaction', async () => {
    const user = userEvent.setup()
    renderApp('/staff/stock-out', { preset: 'tc06', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity to issue/i), '12')
    await user.click(screen.getByRole('button', { name: /^issue stock$/i }))
    expect(await screen.findByText('Issue recorded')).toBeInTheDocument()
    await waitFor(() => {
      const state = persistedState()
      expect(state.transactions).toHaveLength(1)
      expect(state.transactions[0]).toMatchObject({ type: 'out', productId: 'P101', quantity: 12 })
    })
  })

  it('TC06-6 · the quantity falls from 40 to 28 and the history shows 12 units', async () => {
    const base = createInitialState('tc06')
    const result = recordStockOut(base, { productId: 'P101', quantity: 12, reason: 'Internal use' }, STAFF_ACTOR)
    expect(result.ok).toBe(true)
    expect(result.product.quantity).toBe(28)
    renderApp('/staff/stock-out', { state: result.state, role: 'staff' })
    const history = await screen.findByRole('heading', { name: 'Stock-Out history', level: 2 })
    expect(history).toBeInTheDocument()
    expect(screen.getAllByText('−12').length).toBeGreaterThan(0)
    expect(result.state.transactions.filter((t) => t.type === 'out' && t.quantity === 12)).toHaveLength(1)
  })

  it('TC06-7 · removing 29 units when 28 remain is rejected', async () => {
    const user = userEvent.setup()
    const base = createInitialState('tc06')
    const stock = recordStockOut(base, { productId: 'P101', quantity: 12 }, STAFF_ACTOR)
    renderApp('/staff/stock-out', { state: stock.state, role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity to issue/i), '29')
    await user.click(screen.getByRole('button', { name: /^issue stock$/i }))
    expect(await screen.findByText(/insufficient stock: only 28 units available/i)).toBeInTheDocument()
    await waitFor(() => {
      const state = persistedState()
      expect(state.products[0].quantity).toBe(28)
      expect(state.transactions).toHaveLength(1)
    })
  })

  it('TC06-8 · an outgoing quantity of zero is rejected', async () => {
    const user = userEvent.setup()
    renderApp('/staff/stock-out', { preset: 'tc06', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/quantity to issue/i), '0')
    await user.click(screen.getByRole('button', { name: /^issue stock$/i }))
    expect(await screen.findByText(/greater than zero/i)).toBeInTheDocument()
    expect(persistedState().transactions).toHaveLength(0)
  })
})

describe('TC07 · Low-stock notification', () => {
  it('TC07-1 · the minimum stock level for P101 can be entered', async () => {
    const user = userEvent.setup()
    renderApp('/admin/low-stock', { preset: 'tc07', role: 'admin' })
    await screen.findByRole('heading', { name: 'Low-stock alerts', level: 1 })
    await user.click(screen.getAllByRole('button', { name: /set minimum/i })[0])
    expect(await screen.findByLabelText(/minimum stock level/i)).toBeInTheDocument()
  })

  it('TC07-2 · a minimum of 10 is saved for P101', async () => {
    const user = userEvent.setup()
    renderApp('/admin/low-stock', { preset: 'tc07', role: 'admin' })
    await user.click(await screen.findByRole('button', { name: /set minimum/i }))
    const input = await screen.findByLabelText(/minimum stock level/i)
    fireEvent.change(input, { target: { value: '10' } })
    expect(input).toHaveValue(10)
    await user.click(screen.getByRole('button', { name: /save minimum/i }))
    await waitFor(() => expect(persistedState().products[0].minimumStock).toBe(10))
  })

  it('TC07-3 · evaluation identifies P101 as below its minimum', () => {
    const base = createInitialState('tc07')
    const withMinimum = { ...base, products: [{ ...base.products[0], minimumStock: 10 }] }
    const evaluation = evaluateLowStock(withMinimum)
    expect(evaluation.count).toBe(1)
    expect(evaluation.alerts[0]).toMatchObject({ productId: 'P101', quantity: 8, minimumStock: 10, deficit: 2 })
    expect(evaluation.rule).toBe('quantity < minimumStock')
  })

  it('TC07-4 · an active alert for P101 is displayed', async () => {
    const base = createInitialState('tc07')
    const withMinimum = { ...base, products: [{ ...base.products[0], minimumStock: 10 }] }
    renderApp('/admin/low-stock', { state: withMinimum, role: 'admin' })
    await screen.findByRole('heading', { name: 'Alert queue', level: 2 })
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
    expect(screen.getAllByText('P101').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Low stock').length).toBeGreaterThan(0)
    expect(screen.getAllByText('2').length).toBeGreaterThan(0)
  })

  it('TC07-5 · restocking to 10 clears the alert', () => {
    const base = createInitialState('tc07')
    const withMinimum = { ...base, products: [{ ...base.products[0], minimumStock: 10 }] }
    const restocked = recordStockIn(withMinimum, { productId: 'P101', quantity: 2 }, ADMIN_ACTOR)
    expect(restocked.ok).toBe(true)
    expect(restocked.product.quantity).toBe(10)
    expect(evaluateLowStock(restocked.state).count).toBe(0)
  })

  it('TC07-6 · a product above the minimum has no active alert', () => {
    const base = createInitialState('tc07')
    const withMinimum = { ...base, products: [{ ...base.products[0], minimumStock: 10 }] }
    const first = recordStockIn(withMinimum, { productId: 'P101', quantity: 2 }, ADMIN_ACTOR)
    const second = recordStockIn(first.state, { productId: 'P101', quantity: 5 }, ADMIN_ACTOR)
    expect(second.product.quantity).toBe(15)
    expect(evaluateLowStock(second.state).count).toBe(0)
  })

  it('TC07-7 · reducing to 9 activates the alert again', () => {
    const base = createInitialState('tc07')
    const withMinimum = { ...base, products: [{ ...base.products[0], minimumStock: 10 }] }
    const resupplied = recordStockIn(withMinimum, { productId: 'P101', quantity: 7 }, ADMIN_ACTOR)
    const reduced = recordStockOut(resupplied.state, { productId: 'P101', quantity: 6 }, ADMIN_ACTOR)
    expect(reduced.product.quantity).toBe(9)
    const evaluation = evaluateLowStock(reduced.state)
    expect(evaluation.count).toBe(1)
    expect(evaluation.alerts[0].deficit).toBe(1)
  })

  it('TC07-8 · the refreshed alert list shows P101 at 9 with an active alert', async () => {
    const base = createInitialState('tc07')
    const withMinimum = { ...base, products: [{ ...base.products[0], minimumStock: 10 }] }
    const resupplied = recordStockIn(withMinimum, { productId: 'P101', quantity: 7 }, ADMIN_ACTOR)
    const reduced = recordStockOut(resupplied.state, { productId: 'P101', quantity: 6 }, ADMIN_ACTOR)
    renderApp('/admin/low-stock', { state: reduced.state, role: 'admin' })
    await screen.findByRole('heading', { name: 'Alert queue', level: 2 })
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
    expect(screen.getAllByText('9').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Low stock').length).toBeGreaterThan(0)
  })
})

describe('TC08 · Purchase management', () => {
  it('TC08-1 · the purchase form is displayed', async () => {
    renderApp('/staff/purchases', { preset: 'tc08', role: 'staff' })
    expect(await screen.findByRole('heading', { name: 'Purchases', level: 1 })).toBeInTheDocument()
    expect(screen.getByLabelText(/supplier/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^product/i)).toBeInTheDocument()
  })

  it('TC08-2 · selecting supplier S01 shows its details', async () => {
    const user = userEvent.setup()
    renderApp('/staff/purchases', { preset: 'tc08', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/supplier/i), 'S01')
    expect(screen.getByLabelText(/supplier/i)).toHaveValue('S01')
    expect(screen.getAllByText('Kathmandu Stationers').length).toBeGreaterThan(0)
    expect(screen.getByText(/New Bazaar, Kathmandu/)).toBeInTheDocument()
    expect(screen.getByText(/\+977-1-4412345/)).toBeInTheDocument()
  })

  it('TC08-3 · selecting product P101 shows its details', async () => {
    const user = userEvent.setup()
    renderApp('/staff/purchases', { preset: 'tc08', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
    expect(screen.getByText(/30 units/)).toBeInTheDocument()
    expect(screen.getByText(/A5 ruled notebook/i)).toBeInTheDocument()
  })

  it('TC08-4 · the quantity 5 and unit price 100 are accepted', async () => {
    const user = userEvent.setup()
    renderApp('/staff/purchases', { preset: 'tc08', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/supplier/i), 'S01')
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '5')
    const price = screen.getByLabelText(/unit price/i)
    await user.clear(price)
    await user.type(price, '100')
    expect(screen.getByLabelText(/^quantity/i)).toHaveValue(5)
    expect(price).toHaveValue(100)
  })

  it('TC08-5 · the calculated purchase amount is NPR 500.00', async () => {
    const user = userEvent.setup()
    renderApp('/staff/purchases', { preset: 'tc08', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/supplier/i), 'S01')
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '5')
    const price = screen.getByLabelText(/unit price/i)
    await user.clear(price)
    await user.type(price, '100')
    expect(screen.getAllByText('NPR 500.00').length).toBeGreaterThan(0)
  })

  it('TC08-6 · confirming records the purchase and shows a confirmation', async () => {
    const user = userEvent.setup()
    renderApp('/staff/purchases', { preset: 'tc08', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/supplier/i), 'S01')
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '5')
    const price = screen.getByLabelText(/unit price/i)
    await user.clear(price)
    await user.type(price, '100')
    await user.click(screen.getByRole('button', { name: /record purchase order/i }))
    expect((await screen.findAllByText('Purchase recorded')).length).toBeGreaterThan(0)
    await waitFor(() => expect(persistedState().purchases).toHaveLength(1))
    expect(persistedState().purchases[0]).toMatchObject({
      supplierId: 'S01',
      productId: 'P101',
      quantity: 5,
      unitPrice: 100,
      total: 500,
      status: 'awaiting',
    })
  })

  it('TC08-7 · history shows the purchase and stock stays unchanged', async () => {
    const base = createInitialState('tc08')
    const purchase = createPurchase(base, { supplierId: 'S01', productId: 'P101', quantity: 5, unitPrice: 100 }, STAFF_ACTOR)
    expect(purchase.ok).toBe(true)
    renderApp('/staff/purchases', { state: purchase.state, role: 'staff' })
    await screen.findByRole('heading', { name: 'Purchase history', level: 2 })
    expect(screen.getAllByText('Recorded – Awaiting Receipt').length).toBeGreaterThan(0)
    expect(screen.getByText('PUR-1001')).toBeInTheDocument()
    expect(screen.getAllByText('Kathmandu Stationers').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
    expect(purchase.state.products[0].quantity).toBe(30)
  })

  it('TC08-8 · a negative quantity and price are rejected and not saved', async () => {
    const user = userEvent.setup()
    const base = createInitialState('tc08')
    expect(createPurchase(base, { supplierId: 'S01', productId: 'P101', quantity: -3, unitPrice: 100 }, STAFF_ACTOR).ok).toBe(false)
    expect(createPurchase(base, { supplierId: 'S01', productId: 'P101', quantity: 5, unitPrice: -100 }, STAFF_ACTOR).ok).toBe(false)

    renderApp('/staff/purchases', { preset: 'tc08', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/supplier/i), 'S01')
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '-3')
    await user.click(screen.getByRole('button', { name: /record purchase order/i }))
    expect(await screen.findByText(/cannot be negative|greater than zero/i)).toBeInTheDocument()

    const quantity = screen.getByLabelText(/^quantity/i)
    await user.clear(quantity)
    await user.type(quantity, '5')
    const price = screen.getByLabelText(/unit price/i)
    await user.clear(price)
    await user.type(price, '-100')
    expect(price).toHaveValue(-100)
    await user.click(screen.getByRole('button', { name: /record purchase order/i }))
    expect(await screen.findByText(/unit price cannot be negative/i)).toBeInTheDocument()
    expect(persistedState().purchases).toHaveLength(0)
  })
})

describe('TC09 · Sales management', () => {
  it('TC09-1 · the sales form is displayed', async () => {
    renderApp('/staff/sales', { preset: 'tc09', role: 'staff' })
    expect(await screen.findByRole('heading', { name: 'Sales', level: 1 })).toBeInTheDocument()
    expect(screen.getByLabelText(/^product/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^quantity/i)).toBeInTheDocument()
  })

  it('TC09-2 · selecting P101 shows its details and available quantity', async () => {
    const user = userEvent.setup()
    renderApp('/staff/sales', { preset: 'tc09', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
    expect(screen.getByText(/available: 20 units/i)).toBeInTheDocument()
  })

  it('TC09-3 · a sales quantity of 3 is accepted', async () => {
    const user = userEvent.setup()
    renderApp('/staff/sales', { preset: 'tc09', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '3')
    expect(screen.getByLabelText(/^quantity/i)).toHaveValue(3)
  })

  it('TC09-4 · the system confirms 3 units against 20 available', async () => {
    const user = userEvent.setup()
    renderApp('/staff/sales', { preset: 'tc09', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '3')
    expect(screen.getByText(/available: 20 units/i)).toBeInTheDocument()
    expect(screen.queryByText(/insufficient stock/i)).not.toBeInTheDocument()
  })

  it('TC09-5 · the total is shown as NPR 450.00', async () => {
    const user = userEvent.setup()
    renderApp('/staff/sales', { preset: 'tc09', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '3')
    expect(screen.getAllByText('NPR 450.00').length).toBeGreaterThan(0)
  })

  it('TC09-6 · confirming saves the sale with a linked stock-out transaction', async () => {
    const user = userEvent.setup()
    renderApp('/staff/sales', { preset: 'tc09', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '3')
    await user.click(screen.getByRole('button', { name: /complete sale/i }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Sale completed')).toBeInTheDocument()
    await waitFor(() => expect(persistedState().sales).toHaveLength(1))
    const state = persistedState()
    expect(state.sales[0]).toMatchObject({ productId: 'P101', quantity: 3, unitPrice: 150, total: 450 })
    const linked = state.transactions.filter((t) => t.saleId === state.sales[0].id)
    expect(linked).toHaveLength(1)
    expect(linked[0]).toMatchObject({ type: 'out', quantity: 3 })
  })

  it('TC09-7 · stock falls once to 17 and the receipt shows 3 units and 450', async () => {
    const user = userEvent.setup()
    renderApp('/staff/sales', { preset: 'tc09', role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '3')
    await user.click(screen.getByRole('button', { name: /complete sale/i }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('RCP-1001')).toBeInTheDocument()
    expect(within(dialog).getByText('3')).toBeInTheDocument()
    expect(within(dialog).getAllByText('NPR 450.00').length).toBeGreaterThan(0)
    await waitFor(() => {
      const state = persistedState()
      expect(state.products[0].quantity).toBe(17)
      expect(state.transactions.filter((t) => t.type === 'out')).toHaveLength(1)
    })
  })

  it('TC09-8 · selling 18 units when 17 remain is rejected', async () => {
    const user = userEvent.setup()
    const base = createInitialState('tc09')
    const sold = createSale(base, { productId: 'P101', quantity: 3 }, STAFF_ACTOR)
    expect(sold.ok).toBe(true)
    renderApp('/staff/sales', { state: sold.state, role: 'staff' })
    await user.selectOptions(screen.getByLabelText(/^product/i), 'P101')
    await user.type(screen.getByLabelText(/^quantity/i), '18')
    await user.click(screen.getByRole('button', { name: /complete sale/i }))
    expect(await screen.findByText(/insufficient stock: only 17 units available/i)).toBeInTheDocument()
    await waitFor(() => {
      const state = persistedState()
      expect(state.products[0].quantity).toBe(17)
      expect(state.sales).toHaveLength(1)
    })
  })
})

describe('TC10 · Inventory report', () => {
  it('TC10-1 · the report page displays current product quantities', async () => {
    renderApp('/admin/reports', { preset: 'tc10', role: 'admin' })
    expect(await screen.findByRole('heading', { name: 'Reports', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Current stock snapshot')).toBeInTheDocument()
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(0)
    expect(screen.getAllByText('24').length).toBeGreaterThan(0)
  })

  it('TC10-2 · the valid period 1–7 December 2026 is accepted', async () => {
    renderApp('/admin/reports', { preset: 'tc10', role: 'admin' })
    const from = screen.getByLabelText(/start date/i)
    const to = screen.getByLabelText(/end date/i)
    fireEvent.change(from, { target: { value: '2026-12-01' } })
    fireEvent.change(to, { target: { value: '2026-12-07' } })
    expect(from).toHaveValue('2026-12-01')
    expect(to).toHaveValue('2026-12-07')
    expect(screen.queryByText(/start date cannot be after/i)).not.toBeInTheDocument()
  })

  it('TC10-3 · applying the filter retrieves the period movements', async () => {
    const user = userEvent.setup()
    renderApp('/admin/reports', { preset: 'tc10', role: 'admin' })
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: '2026-12-07' } })
    await user.click(screen.getByRole('button', { name: /generate report/i }))
    expect(await screen.findByText(/report for 01 dec 2026/i)).toBeInTheDocument()
    expect(screen.getByText(/7 records/i)).toBeInTheDocument()
  })

  it('TC10-4 · every displayed movement falls within the selected dates', async () => {
    const user = userEvent.setup()
    renderApp('/admin/reports', { preset: 'tc10', role: 'admin' })
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: '2026-12-07' } })
    await user.click(screen.getByRole('button', { name: /generate report/i }))
    await screen.findByText(/7 records/i)
    expect(screen.queryByText('30 Nov 2026')).not.toBeInTheDocument()
    const report = buildReport(createInitialState('tc10'), { from: '2026-12-01', to: '2026-12-07' })
    expect(report.report.transactions.every((t) => t.date.slice(0, 10) >= '2026-12-01' && t.date.slice(0, 10) <= '2026-12-07')).toBe(true)
  })

  it('TC10-5 · the generated report includes quantities and movements', async () => {
    const user = userEvent.setup()
    renderApp('/admin/reports', { preset: 'tc10', role: 'admin' })
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: '2026-12-07' } })
    await user.click(screen.getByRole('button', { name: /generate report/i }))
    expect(await screen.findByText('Stock movements in period')).toBeInTheDocument()
    expect(screen.getByText('Current stock snapshot')).toBeInTheDocument()
    expect(screen.getAllByText('Notebook').length).toBeGreaterThan(1)
    expect(screen.getAllByText(/GRN-/).length).toBeGreaterThan(0)
    expect(screen.getByText('Movements')).toBeInTheDocument()
  })

  it('TC10-6 · the generated report can be downloaded', async () => {
    const user = userEvent.setup()
    const createObjectURL = vi.fn(() => 'blob:report')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL })
    renderApp('/admin/reports', { preset: 'tc10', role: 'admin' })
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: '2026-12-07' } })
    await user.click(screen.getByRole('button', { name: /generate report/i }))
    await screen.findByText('Stock movements in period')
    await user.click(screen.getByRole('button', { name: /download csv/i }))
    expect(createObjectURL).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it('TC10-7 · a reversed date range is rejected and no report is generated', async () => {
    const user = userEvent.setup()
    renderApp('/admin/reports', { preset: 'tc10', role: 'admin' })
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: '2026-12-07' } })
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: '2026-12-01' } })
    await user.click(screen.getByRole('button', { name: /generate report/i }))
    expect(await screen.findByText(/start date cannot be after the end date/i)).toBeInTheDocument()
    expect(screen.queryByText(/report for 07 dec 2026/i)).not.toBeInTheDocument()
    expect(screen.queryByText('Stock movements in period')).not.toBeInTheDocument()
  })

  it('TC10-8 · an invalid start date is rejected and no report is generated', async () => {
    const user = userEvent.setup()
    const invalid = buildReport(createInitialState('tc10'), { from: '2026-02-31', to: '2026-12-07' })
    expect(invalid.ok).toBe(false)
    expect(invalid.error).toMatch(/valid start date/i)

    renderApp('/admin/reports', { preset: 'tc10', role: 'admin' })
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: '' } })
    await user.click(screen.getByRole('button', { name: /generate report/i }))
    expect(await screen.findByText(/select a start date/i)).toBeInTheDocument()
    expect(screen.queryByText('Stock movements in period')).not.toBeInTheDocument()
  })
})
