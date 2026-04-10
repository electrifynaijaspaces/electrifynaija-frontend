import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, X, User, MapPin, Package, CreditCard, Receipt, Eye, Settings,
} from 'lucide-react'
import { adminApi, ordersApi, type Order } from '../../lib/api'
import { formatNaira, formatDate, ORDER_STATUS_STEPS } from '../../lib/utils'
import { StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

// ─── Order Detail Modal ───────────────────────────────────────────────────────
function OrderDetailModal({
  order,
  onClose,
  onUpdateStatus,
}: {
  order: Order
  onClose: () => void
  onUpdateStatus: (order: Order) => void
}) {
  const customerName = order.user
    ? `${order.user.firstName} ${order.user.lastName}`
    : order.customerName || 'Guest'
  const customerEmail = order.user?.email || order.customerEmail
  const customerPhone = (order.user as any)?.phone || order.customerPhone

  const deliveryFee = parseFloat(order.deliveryFee || '0')
  const hasDelivery = order.address || order.state

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="relative bg-surface-800 rounded-2xl border border-white/10 w-full max-w-2xl my-8"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-white/10">
          <div>
            <p className="text-xs text-white/40 font-mono mb-1">#{order.id.slice(0, 8).toUpperCase()}</p>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-black text-white">Order Details</h2>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-white/30 mt-1">{formatDate(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => onUpdateStatus(order)}>
              <Settings size={13} /> Update Status
            </Button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Customer */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <User size={13} className="text-white/30" />
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Customer</p>
            </div>
            <div className="bg-surface-700 rounded-xl p-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Name</p>
                <p className="text-sm font-semibold text-white">{customerName}</p>
              </div>
              {customerEmail && (
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Email</p>
                  <p className="text-sm text-white">{customerEmail}</p>
                </div>
              )}
              {customerPhone && (
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Phone</p>
                  <p className="text-sm text-white">{customerPhone}</p>
                </div>
              )}
              <div>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Payment</p>
                <StatusBadge status={order.paymentMethod} />
              </div>
            </div>
          </section>

          {/* Delivery */}
          {hasDelivery && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <MapPin size={13} className="text-white/30" />
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Delivery</p>
              </div>
              <div className="bg-surface-700 rounded-xl p-4 grid grid-cols-2 gap-3">
                {order.address && (
                  <div className="col-span-2">
                    <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Address</p>
                    <p className="text-sm text-white">{order.address}</p>
                  </div>
                )}
                {order.state && (
                  <div>
                    <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">State</p>
                    <p className="text-sm text-white">{order.state}</p>
                  </div>
                )}
                {order.country && (
                  <div>
                    <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Country</p>
                    <p className="text-sm text-white">{order.country}</p>
                  </div>
                )}
                {deliveryFee > 0 && (
                  <div>
                    <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Delivery Fee</p>
                    <p className="text-sm font-semibold text-white">{formatNaira(deliveryFee)}</p>
                  </div>
                )}
                {order.installationDate && (
                  <div className="col-span-2">
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 mt-1">
                      <p className="text-[10px] font-semibold text-green-400 uppercase tracking-widest mb-1">📅 Installation Scheduled</p>
                      <p className="text-sm font-bold text-white">
                        {new Date(order.installationDate).toLocaleString('en-NG', {
                          weekday: 'long', day: 'numeric', month: 'long',
                          year: 'numeric', hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Product / Package / Custom */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Package size={13} className="text-white/30" />
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                {order.package ? 'Package' : order.product ? 'Product' : 'Custom Spec'}
              </p>
            </div>
            <div className="bg-surface-700 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white">
                  {order.package?.name ?? order.product?.name ?? `Custom Config · ${order.customSpecId?.slice(0, 8)}`}
                </p>
                {order.package && (
                  <p className="text-xs text-white/40 mt-0.5">{order.package.capacityKw} kW system</p>
                )}
                {order.product && (
                  <p className="text-xs text-white/40 mt-0.5">{order.product.category}</p>
                )}
              </div>
              <p className="text-lg font-black text-white">{formatNaira(parseFloat(order.totalAmount))}</p>
            </div>
          </section>

          {/* Payments */}
          {order.payments && order.payments.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <CreditCard size={13} className="text-white/30" />
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Payments</p>
              </div>
              <div className="bg-surface-700 rounded-xl overflow-hidden">
                {order.payments.map((p, i) => (
                  <div key={p.id} className={`flex items-center justify-between px-4 py-3 ${i < order.payments!.length - 1 ? 'border-b border-white/5' : ''}`}>
                    <div>
                      <p className="text-sm text-white">
                        {p.paymentType === 'INITIAL' ? 'Initial Payment' : `Installment ${p.installmentNumber}`}
                      </p>
                      {p.paidAt && <p className="text-xs text-white/40">{formatDate(p.paidAt)}</p>}
                      {p.dueDate && !p.paidAt && <p className="text-xs text-white/40">Due: {formatDate(p.dueDate)}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">{formatNaira(parseFloat(p.amount))}</p>
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Associated Invoice */}
          {order.invoice && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Receipt size={13} className="text-white/30" />
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">From Invoice</p>
              </div>
              <div className="bg-brand-blue/5 border border-brand-blue/20 rounded-xl p-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Reference</p>
                  <p className="text-sm font-mono font-semibold text-white">{order.invoice.reference}</p>
                </div>
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Invoice Total</p>
                  <p className="text-sm font-semibold text-white">{formatNaira(parseFloat(order.invoice.totalAmount))}</p>
                </div>
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Customer</p>
                  <p className="text-sm text-white">{order.invoice.customerName}</p>
                </div>
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Paid At</p>
                  <p className="text-sm text-brand-lime font-medium">
                    {order.invoice.paidAt ? formatDate(order.invoice.paidAt) : '—'}
                  </p>
                </div>
                {order.invoice.items.length > 0 && (
                  <div className="col-span-2 pt-2 border-t border-white/10">
                    <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Items</p>
                    <div className="space-y-1">
                      {order.invoice.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-xs text-white/60">
                          <span>{item.quantity}× {item.name}</span>
                          <span>{formatNaira(item.quantity * item.unitPrice)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Update Status Modal ──────────────────────────────────────────────────────
function UpdateStatusModal({
  order,
  onClose,
}: {
  order: Order
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [newStatus, setNewStatus] = useState(order.status)
  // Pre-fill with existing installation date if present
  const existingDate = order.installationDate
    ? new Date(order.installationDate).toISOString().slice(0, 16)
    : ''
  const [installDate, setInstallDate] = useState(existingDate)

  const mutation = useMutation({
    mutationFn: () => ordersApi.updateStatus(order.id, {
      status: newStatus,
      installationDate: installDate || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] })
      onClose()
    },
  })

  const ALL_STATUSES = ['ORDER_PLACED', 'ASSEMBLED', 'SCHEDULED', 'COMPLETED', ...ORDER_STATUS_STEPS].filter(
    (v, i, a) => a.indexOf(v) === i
  )

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="relative bg-surface-700 rounded-2xl p-6 w-full max-w-sm border border-white/10"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-white">Update Status</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>
        <p className="text-xs font-mono text-white/30 mb-4">#{order.id.slice(0, 8).toUpperCase()}</p>

        <div className="space-y-2 mb-4">
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setNewStatus(s as Order['status'])}
              className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm font-medium ${
                newStatus === s
                  ? 'border-brand-blue/50 bg-brand-blue/10 text-white'
                  : 'border-white/10 text-white/50 hover:border-white/20 hover:text-white'
              }`}
            >
              {s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {newStatus === 'SCHEDULED' && (
          <div className="mb-4">
            <Input label="Installation Date" type="datetime-local" value={installDate} onChange={(e) => setInstallDate(e.target.value)} />
          </div>
        )}

        <div className="flex gap-3">
          <Button variant="primary" className="flex-1" loading={mutation.isPending} onClick={() => mutation.mutate()}>
            Save Changes
          </Button>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminOrders() {
  const [search, setSearch] = useState('')
  const [detailOrder, setDetailOrder] = useState<Order | null>(null)
  const [updateOrder, setUpdateOrder] = useState<Order | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => adminApi.orders().then((r) => r.data.orders as Order[]),
  })

  const filtered = data?.filter((o) =>
    o.id.toLowerCase().includes(search.toLowerCase()) ||
    o.package?.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.customerName?.toLowerCase().includes(search.toLowerCase()) ||
    (o.user as any)?.firstName?.toLowerCase().includes(search.toLowerCase())
  ) ?? []

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-white">Orders</h1>
          <p className="text-white/40 text-sm mt-1">{data?.length ?? 0} total orders</p>
        </div>
        <div className="w-full sm:w-72">
          <Input placeholder="Search orders..." icon={<Search size={15} />} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-surface-700 rounded-2xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['Order', 'Customer', 'Item', 'Amount', 'Method', 'Status', 'Date', ''].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-white/30 uppercase tracking-wider px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((order, i) => {
                  const name = order.user
                    ? `${(order.user as any).firstName} ${(order.user as any).lastName}`
                    : order.customerName || 'Guest'
                  return (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-white/5 hover:bg-white/2 transition-colors"
                    >
                      <td className="px-5 py-4 font-mono text-xs text-white/40">#{order.id.slice(0, 8).toUpperCase()}</td>
                      <td className="px-5 py-4 text-sm text-white">{name}</td>
                      <td className="px-5 py-4 text-sm text-white/70 max-w-[140px] truncate">
                        {order.package?.name ?? order.product?.name ?? (order.invoiceId ? 'Invoice Order' : `Custom: ${order.customSpecId?.slice(0, 8)}`)}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-white">{formatNaira(parseFloat(order.totalAmount))}</td>
                      <td className="px-5 py-4"><StatusBadge status={order.paymentMethod} /></td>
                      <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                      <td className="px-5 py-4 text-sm text-white/40">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-4">
                        <Button size="sm" variant="ghost" onClick={() => setDetailOrder(order)}>
                          <Eye size={13} /> View
                        </Button>
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {detailOrder && (
          <OrderDetailModal
            order={detailOrder}
            onClose={() => setDetailOrder(null)}
            onUpdateStatus={(o) => { setDetailOrder(null); setUpdateOrder(o) }}
          />
        )}
        {updateOrder && (
          <UpdateStatusModal order={updateOrder} onClose={() => setUpdateOrder(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
