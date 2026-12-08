import { Route, Routes } from 'react-router-dom'
import { AppShell, RequireAuth, RequireRole } from './components/Layout.jsx'
import { ToastProvider } from './components/ui.jsx'
import Welcome from './pages/Welcome.jsx'
import Login from './pages/Login.jsx'
import { AdminDashboard, StaffDashboard } from './pages/Dashboard.jsx'
import Products from './pages/Products.jsx'
import ProductForm from './pages/ProductForm.jsx'
import StaffCatalogue from './pages/StaffCatalogue.jsx'
import StockIn from './pages/StockIn.jsx'
import StockOut from './pages/StockOut.jsx'
import Purchases from './pages/Purchases.jsx'
import Sales from './pages/Sales.jsx'
import LowStock from './pages/LowStock.jsx'
import Reports from './pages/Reports.jsx'
import Tools from './pages/Tools.jsx'
import NotFound from './pages/NotFound.jsx'

function Guarded({ role }) {
  return (
    <RequireRole role={role}>
      <AppShell />
    </RequireRole>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Welcome />} />
        <Route path="/login/admin" element={<Login role="admin" />} />
        <Route path="/login/staff" element={<Login role="staff" />} />

        <Route path="/admin" element={<Guarded role="admin" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          <Route path="low-stock" element={<LowStock />} />
          <Route path="reports" element={<Reports />} />
        </Route>

        <Route path="/staff" element={<Guarded role="staff" />}>
          <Route index element={<StaffDashboard />} />
          <Route path="dashboard" element={<StaffDashboard />} />
          <Route path="products" element={<StaffCatalogue />} />
          <Route path="stock-in" element={<StockIn />} />
          <Route path="stock-out" element={<StockOut />} />
          <Route path="purchases" element={<Purchases />} />
          <Route path="sales" element={<Sales />} />
        </Route>

        <Route path="/tools" element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route index element={<Tools />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </ToastProvider>
  )
}
