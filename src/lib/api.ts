import axios from 'axios'
import { toast } from 'sonner'

export const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('eng_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status
    const url: string = err.config?.url ?? ''
    if (status === 401) {
      sessionStorage.removeItem('eng_token')
      sessionStorage.removeItem('eng_user')
      sessionStorage.removeItem('eng_login_at')
      window.location.href = '/login'
    } else if (status === 404 && url.includes('/orders/track')) {
      // handled inline on the track page — no toast
    } else {
      const message = err.response?.data?.message || err.response?.data?.error || 'An error occurred'
      toast.error(message)
    }
    return Promise.reject(err)
  }
)

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: RegisterInput) => api.post('/auth/register', data),
  login: (data: LoginInput) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// ─── Packages ─────────────────────────────────────────────────────────────────
export const packagesApi = {
  list: () => api.get('/packages'),
  get: (id: string) => api.get(`/packages/${id}`),
  create: (data: unknown) => api.post('/packages', data),
  update: (id: string, data: unknown) => api.patch(`/packages/${id}`, data),
  delete: (id: string) => api.delete(`/packages/${id}`),
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export const ordersApi = {
  list: () => api.get('/orders'),
  get: (id: string) => api.get(`/orders/${id}`),
  checkout: (data: CheckoutInput) => api.post('/orders/checkout', data),
  updateStatus: (id: string, data: { status: string; installationDate?: string }) =>
    api.patch(`/orders/${id}/status`, data),
  submitCustomSpec: (data: CustomSpecInput) => api.post('/orders/custom-spec', data),
  priceCustomSpec: (id: string, adminPrice: number) =>
    api.patch(`/orders/custom-spec/${id}/price`, { adminPrice }),
  listCustomSpecs: () => api.get('/orders/custom-specs'),
  deliveryFees: () => api.get('/orders/delivery-fees'),
}

// ─── Consultations ────────────────────────────────────────────────────────────
export const consultationsApi = {
  create: (data: CreateConsultationInput) => api.post('/consultations', data),
  list: () => api.get('/consultations'),
  listAll: () => api.get('/consultations/all'),
  updateStatus: (id: string, data: { status: string; adminNotes?: string }) =>
    api.patch(`/consultations/${id}`, data),
}

// ─── Products ─────────────────────────────────────────────────────────────────
export const productsApi = {
  list: () => api.get('/products'),
  get: (id: string) => api.get(`/products/${id}`),
  create: (data: unknown) => api.post('/products', data),
  update: (id: string, data: unknown) => api.patch(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
}

// ─── Invoices ─────────────────────────────────────────────────────────────────
export const invoicesApi = {
  list: () => api.get('/invoices'),
  create: (data: CreateInvoiceInput) => api.post('/invoices', data),
  get: (reference: string) => api.get(`/invoices/${reference}`),
  pay: (reference: string, callbackUrl?: string) =>
    api.post(`/invoices/${reference}/pay`, { callbackUrl }),
}

// ─── Upload ───────────────────────────────────────────────────────────────────
export const uploadApi = {
  image: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<{ url: string }>('/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

// ─── Payments ────────────────────────────────────────────────────────────────
export const paymentsApi = {
  verify: (reference: string) => api.get(`/payments/verify/${reference}`),
}

// ─── Public Order Tracking ───────────────────────────────────────────────────
export const trackApi = {
  find: (reference: string, email?: string, phone?: string) =>
    api.get('/orders/track', { params: { reference, email, phone } }),
}

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
  revenueAnalytics: () => api.get('/admin/analytics/revenue'),
  orderAnalytics: () => api.get('/admin/analytics/orders'),
  settings: () => api.get('/admin/settings'),
  toggleInstallments: (enabled: boolean) =>
    api.patch('/admin/settings/installments', { enabled }),
  orders: () => api.get('/admin/orders'),
  order: (id: string) => api.get(`/admin/orders/${id}`),
  packages: () => api.get('/admin/packages'),
  customSpecs: () => api.get('/admin/custom-specs'),
  listUsers: () => api.get('/admin/users'),
  createAdminUser: (data: CreateAdminInput) => api.post('/admin/users', data),
  listCustomers: () => api.get('/admin/customers'),
  getCustomer: (id: string) => api.get(`/admin/customers/${id}`),
  listProducts: () => api.get('/admin/products'),
  listInvoices: () => api.get('/invoices'),
  createInvoice: (data: CreateInvoiceInput) => api.post('/invoices', data),
  setDeliveryFee: (data: { state: string, fee: number }) => api.put('/admin/delivery-fees', data),
  listContacts: () => api.get('/admin/contacts'),
  sendPromo: (data: { emails: string[]; subject: string; message: string }) =>
    api.post('/admin/send-promo', data),
}

// ─── Types ────────────────────────────────────────────────────────────────────
export interface RegisterInput {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface CheckoutInput {
  packageId?: string
  productId?: string
  customSpecId?: string
  paymentMethod: 'OUTRIGHT' | 'INSTALLMENT'
  callbackUrl?: string
  address?: string
  state?: string
  country?: string
  customerName?: string
  customerEmail?: string
  customerPhone?: string
}

export interface CustomSpecInput {
  appliances: Record<string, number>
  estimatedKw?: number
  notes?: string
}

export interface Package {
  id: string
  name: string
  description: string
  capacityKw: string
  supplierRate: string
  sellingPrice: string
  isActive: boolean
}

export interface Order {
  id: string
  userId: string | null
  customerEmail: string | null
  customerName: string | null
  customerPhone: string | null
  packageId: string | null
  productId: string | null
  invoiceId: string | null
  customSpecId: string | null
  totalAmount: string
  deliveryFee: string | null
  address: string | null
  state: string | null
  country: string | null
  paymentMethod: 'OUTRIGHT' | 'INSTALLMENT'
  status: 'PENDING_PAYMENT' | 'ORDER_PLACED' | 'CREATED' | 'ASSEMBLED' | 'SCHEDULED' | 'COMPLETED'
  installationDate: string | null
  createdAt: string
  package?: Package
  product?: Product
  payments?: Payment[]
  invoice?: Invoice
  user?: { firstName: string; lastName: string; email: string; phone?: string }
}

export interface Payment {
  id: string
  orderId: string
  amount: string
  paymentType: 'INITIAL' | 'INSTALLMENT'
  status: 'PENDING' | 'SUCCESS' | 'FAILED'
  installmentNumber: number | null
  dueDate: string | null
  paidAt: string | null
}

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'CUSTOMER'
  phone?: string
  createdAt?: string
}

export interface CreateAdminInput {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}

export interface CustomSpec {
  id: string
  userId: string
  appliances: Record<string, number>
  estimatedKw: string | null
  adminPrice: string | null
  notes: string | null
  createdAt: string
}

export interface CustomerSummary {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string | null
  createdAt: string
  orderCount: number
  totalSpent: string
  lastOrderDate: string | null
}

export interface CustomerDetail extends Omit<CustomerSummary, 'orderCount' | 'totalSpent' | 'lastOrderDate'> {
  orders: (Order & { package?: Package; payments?: Payment[]; customSpec?: CustomSpec })[]
  customSpecs: CustomSpec[]
}

export interface Product {
  id: string
  name: string
  description: string | null
  category: string | null
  price: string
  stockQuantity: number
  imageUrl: string | null
  isActive: boolean
  createdAt: string
}

export interface InvoiceItem {
  name: string
  description?: string
  quantity: number
  unitPrice: number
}

export interface CreateInvoiceInput {
  customerEmail: string
  customerName: string
  customerPhone?: string
  address?: string
  state?: string
  country?: string
  items: InvoiceItem[]
  deliveryFee?: number
  notes?: string
  expiresInDays?: number
}

export interface CreateConsultationInput {
  requestedDate: string
  preferredTime?: string
  notes?: string
  customSpecId?: string
  customerEmail?: string
  customerName?: string
  customerPhone?: string
}

export interface Consultation {
  id: string
  userId: string | null
  customerEmail: string | null
  customerName: string | null
  customerPhone: string | null
  notes: string | null
  preferredTime: string | null
  customSpecId: string | null
  requestedDate: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED'
  adminNotes: string | null
  createdAt: string
  user?: { firstName: string; lastName: string; email: string }
}

export interface Contact {
  email: string
  name: string
  source: 'registered' | 'order' | 'invoice'
  createdAt: string
}

export interface Invoice {
  id: string
  reference: string
  customerEmail: string
  customerName: string
  customerPhone: string | null
  address?: string | null
  state?: string | null
  country?: string | null
  items: InvoiceItem[]
  totalAmount: string
  deliveryFee: string | null
  notes: string | null
  status: 'PENDING' | 'PAID' | 'EXPIRED'
  orderId: string | null
  paystackReference: string | null
  expiresAt: string | null
  paidAt: string | null
  createdAt: string
  order?: Order
}
