import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Circle, Package, CreditCard, Calendar } from 'lucide-react'
import { ordersApi, type Order, type Payment } from '../../lib/api'
import { formatNaira, formatDate, ORDER_STATUS_STEPS, STATUS_LABELS, type OrderStatus } from '../../lib/utils'
import { StatusBadge } from '../../components/ui/Badge'

function OrderTimeline({ status }: { status: OrderStatus }) {
  let normalizedStatus = status as string
  if (normalizedStatus === 'CREATED') normalizedStatus = 'ORDER_PLACED'
  const currentIndex = ORDER_STATUS_STEPS.indexOf(normalizedStatus as any)

  return (
    <div className="relative">
      {ORDER_STATUS_STEPS.map((step, i) => {
        const done = i <= currentIndex
        const active = i === currentIndex
        return (
          <div key={step} className="flex items-start gap-4 pb-8 last:pb-0 relative">
            {/* Line */}
            {i < ORDER_STATUS_STEPS.length - 1 && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: done ? '100%' : '0%' }}
                transition={{ duration: 0.5, delay: i * 0.2 }}
                className="absolute left-[17px] top-9 bottom-0 w-0.5 bg-brand-blue/40"
              />
            )}

            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4, delay: i * 0.15, type: 'spring' }}
              className={`relative z-10 w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0 transition-all
                ${done
                  ? active
                    ? 'border-brand-blue bg-brand-blue shadow-glow-blue animate-glow-pulse'
                    : 'border-brand-blue/60 bg-brand-blue/20'
                  : 'border-white/10 bg-surface-700'}`}
            >
              {done ? (
                <CheckCircle2 size={16} className={active ? 'text-white' : 'text-brand-blue/70'} />
              ) : (
                <Circle size={16} className="text-white/20" />
              )}
            </motion.div>

            {/* Label */}
            <div className="pt-1.5">
              <p className={`text-sm font-semibold ${done ? 'text-white' : 'text-white/30'}`}>
                {STATUS_LABELS[step]}
              </p>
              {active && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-brand-lime mt-0.5"
                >
                  Current status
                </motion.p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.get(id!).then((r) => r.data.order as Order),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!data) return <div className="text-white/50 text-center py-16">Order not found.</div>

  const order = data
  const paidAmount = order.payments
    ?.filter((p) => p.status === 'SUCCESS')
    .reduce((sum, p) => sum + parseFloat(p.amount), 0) ?? 0

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Link to="/dashboard/orders" className="text-white/40 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white">Order Details</h1>
          <p className="text-xs text-white/30 font-mono">#{order.id.slice(0, 8).toUpperCase()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 bg-surface-700 rounded-2xl p-6 border border-white/5"
        >
          <h2 className="font-bold text-white mb-6">Order Progress</h2>
          <OrderTimeline status={order.status as OrderStatus} />

          {order.installationDate && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6 pt-6 border-t border-white/5"
            >
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar size={15} className="text-green-400" />
                  <p className="text-xs font-semibold text-green-400 uppercase tracking-wider">Installation Scheduled</p>
                </div>
                <p className="text-white font-bold text-sm">
                  {new Date(order.installationDate).toLocaleString('en-NG', {
                    weekday: 'long', day: 'numeric', month: 'long',
                    year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Package */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-surface-700 rounded-2xl p-6 border border-white/5"
          >
            <div className="flex items-center gap-3 mb-4">
              <Package size={18} className="text-brand-blue" />
              <h2 className="font-bold text-white">Item Details</h2>
            </div>
            <p className="text-lg font-semibold text-white">
              {order.package?.name ?? order.product?.name ?? `Custom Config: ${order.customSpecId?.slice(0, 8)}`}
            </p>
            {(order.package?.description || order.product?.description) && (
              <p className="text-sm text-white/40 mt-1">{order.package?.description ?? order.product?.description}</p>
            )}
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-white/30">Total Amount</p>
                <p className="text-2xl font-black text-white">{formatNaira(parseFloat(order.totalAmount))}</p>
              </div>
              <div className="text-right">
                <StatusBadge status={order.paymentMethod} />
                <p className="text-xs text-white/30 mt-1">{formatDate(order.createdAt)}</p>
              </div>
            </div>
          </motion.div>

          {/* Payments */}
          {order.payments && order.payments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-surface-700 rounded-2xl p-6 border border-white/5"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <CreditCard size={18} className="text-brand-lime" />
                  <h2 className="font-bold text-white">Payments</h2>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/30">Paid so far</p>
                  <p className="text-sm font-bold text-brand-lime">{formatNaira(paidAmount)}</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-5">
                <div className="h-2 bg-surface-600 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(paidAmount / parseFloat(order.totalAmount)) * 100}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                    className="h-full bg-gradient-to-r from-brand-blue to-brand-lime rounded-full"
                  />
                </div>
                <p className="text-xs text-white/30 mt-1">
                  {Math.round((paidAmount / parseFloat(order.totalAmount)) * 100)}% of total paid
                </p>
              </div>

              <div className="space-y-3">
                {order.payments.map((payment: Payment) => (
                  <div key={payment.id} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                    <div>
                      <p className="text-sm text-white">
                        {payment.paymentType === 'INITIAL' ? 'Initial Payment' : `Installment ${payment.installmentNumber}`}
                      </p>
                      <p className="text-xs text-white/30">
                        {payment.dueDate ? formatDate(payment.dueDate) : '—'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">{formatNaira(parseFloat(payment.amount))}</p>
                      <StatusBadge status={payment.status} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
