import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AuthModal } from './components/auth/AuthModal'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { useTheme } from './context/ThemeContext'

// Public Pages
import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Checkout from './pages/Checkout'
import PaymentCallback from './pages/PaymentCallback'
import PackagesPage from './pages/PackagesPage'
import PackageDetail from './pages/PackageDetail'
import ProductsPage from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import InvoicePay from './pages/InvoicePay'
import TrackOrder from './pages/TrackOrder'

// Customer Pages
import CustomerOverview from './pages/customer/Overview'
import CustomerOrders from './pages/customer/Orders'
import CustomerOrderDetail from './pages/customer/OrderDetail'
import CustomerCustomBuilder from './pages/customer/CustomBuilder'
import CustomerConsultations from './pages/customer/Consultations'
import CustomerProducts from './pages/customer/Products'
import CustomerPackages from './pages/customer/Packages'

// Admin Pages
import AdminOverview from './pages/admin/Overview'
import AdminOrders from './pages/admin/Orders'
import AdminPackages from './pages/admin/Packages'
import AdminConsultations from './pages/admin/Consultations'
import AdminCustomSpecs from './pages/admin/CustomSpecs'
import AdminSettings from './pages/admin/Settings'
import AdminCustomers from './pages/admin/Customers'
import AdminProducts from './pages/admin/Products'
import AdminInvoices from './pages/admin/Invoices'

const ProtectedRoute = ({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) => {
  const { user, isAdmin } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (requireAdmin && !isAdmin) return <Navigate to="/dashboard" replace />
  if (!requireAdmin && isAdmin) return <Navigate to="/admin" replace />

  return <>{children}</>
}


function AppToaster() {
  const { theme } = useTheme()
  return <Toaster theme={theme} position="top-right" richColors closeButton />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppToaster />
        <AuthModal />
        <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/payment/callback" element={<PaymentCallback />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/packages/:id" element={<PackageDetail />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/invoice/:reference" element={<InvoicePay />} />
        <Route path="/track-order" element={<TrackOrder />} />

        {/* Customer Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CustomerOverview />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="orders/:id" element={<CustomerOrderDetail />} />
          <Route path="custom-quote" element={<CustomerCustomBuilder />} />
          <Route path="products" element={<CustomerProducts />} />
          <Route path="packages" element={<CustomerPackages />} />
          <Route path="consultations" element={<CustomerConsultations />} />
        </Route>

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="packages" element={<AdminPackages />} />
          <Route path="consultations" element={<AdminConsultations />} />
          <Route path="custom-specs" element={<AdminCustomSpecs />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="invoices" element={<AdminInvoices />} />
          {/* Fallback analytics to overview for now */}
          <Route path="analytics" element={<Navigate to="/admin" replace />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
