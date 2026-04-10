import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ShoppingBag, Zap, CheckCircle2, Clock, ChevronRight, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ordersApi, type Order } from '../../lib/api'
import { formatNaira, formatDate } from '../../lib/utils'
import { StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.08 },
  }),
}

export default function CustomerOverview() {
  const { user } = useAuth()
  const { data: ordersData } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.list().then((r) => r.data.orders as Order[]),
  })

  const orders = ordersData ?? []
  const completedOrders = orders.filter((o) => o.status === 'COMPLETED')
  const pendingOrders = orders.filter((o) => o.status !== 'COMPLETED')
  const totalSpent = orders.reduce((sum, o) => sum + parseFloat(o.totalAmount), 0)

  const stats = [
    { label: 'Total Orders', value: orders.length, icon: <ShoppingBag size={20} />, color: 'text-brand-blue bg-brand-blue/10' },
    { label: 'Completed', value: completedOrders.length, icon: <CheckCircle2 size={20} />, color: 'text-green-400 bg-green-400/10' },
    { label: 'In Progress', value: pendingOrders.length, icon: <Clock size={20} />, color: 'text-brand-yellow bg-brand-yellow/10' },
    { label: 'Total Invested', value: formatNaira(totalSpent), icon: <Zap size={20} />, color: 'text-brand-lime bg-brand-lime/10' },
  ]

  return (
    <div>
      {/* Header */}
      <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.06 } } }} className="mb-8">
        <motion.p variants={fadeUp} custom={0} className="text-white/40 text-sm mb-1">
          {new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}
        </motion.p>
        <motion.h1 variants={fadeUp} custom={1} className="text-3xl font-black text-white">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
          <span className="gradient-text">{user?.firstName}</span> ⚡
        </motion.h1>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="bg-surface-700 rounded-2xl p-5 border border-white/5"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-black text-white">{stat.value}</p>
            <p className="text-xs text-white/40 mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-surface-700 rounded-2xl border border-white/5 overflow-hidden mb-6"
      >
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-bold text-white">Recent Orders</h2>
          <Link to="/dashboard/orders">
            <Button variant="ghost" size="sm">
              View all <ChevronRight size={14} />
            </Button>
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue mb-4">
              <Sun size={28} />
            </div>
            <h3 className="font-semibold text-white mb-2">No orders yet</h3>
            <p className="text-white/40 text-sm mb-6 max-w-xs">
              Browse our solar packages and get your home powered up.
            </p>
            <Link to="/#packages">
              <Button variant="primary" size="sm">
                View Packages
              </Button>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {orders.slice(0, 5).map((order) => (
              <Link
                key={order.id}
                to={`/dashboard/orders/${order.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-white/3 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue">
                    <ShoppingBag size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {order.package?.name ?? 'Custom Package'}
                    </p>
                    <p className="text-xs text-white/40">{formatDate(order.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-semibold text-white">{formatNaira(parseFloat(order.totalAmount))}</p>
                    <StatusBadge status={order.paymentMethod} />
                  </div>
                  <StatusBadge status={order.status} />
                  <ChevronRight size={16} className="text-white/20 group-hover:text-white/60 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link to="/dashboard/packages">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            whileHover={{ y: -3 }}
            className="bg-gradient-to-br from-brand-blue/20 to-brand-blue/5 border border-brand-blue/20 rounded-2xl p-6 cursor-pointer group"
          >
            <Sun size={24} className="text-brand-blue mb-3" />
            <h3 className="font-bold text-white mb-1">Browse Packages</h3>
            <p className="text-sm text-white/40">Find the perfect solar setup for your home.</p>
          </motion.div>
        </Link>
        <Link to="/dashboard/custom-quote">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            whileHover={{ y: -3 }}
            className="bg-gradient-to-br from-brand-lime/10 to-brand-lime/10 border border-brand-lime/20 rounded-2xl p-6 cursor-pointer group"
          >
            <Zap size={24} className="text-brand-lime mb-3" />
            <h3 className="font-bold text-white mb-1">Custom Quote</h3>
            <p className="text-sm text-white/40">Tell us your appliances, we'll size your system.</p>
          </motion.div>
        </Link>

        <Link to="/dashboard/products">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileHover={{ y: -3 }}
            className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20 rounded-2xl p-6 cursor-pointer group"
          >
            <ShoppingBag size={24} className="text-purple-400 mb-3" />
            <h3 className="font-bold text-white mb-1">Browse Products</h3>
            <p className="text-sm text-white/40">Individual panels, inverters and more components.</p>
          </motion.div>
        </Link>
      </div>
    </div>
  )
}
