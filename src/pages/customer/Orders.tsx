import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ShoppingBag, ChevronRight } from 'lucide-react'
import { ordersApi, type Order } from '../../lib/api'
import { formatNaira, formatDate } from '../../lib/utils'
import { StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'

export default function Orders() {
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.list().then((r) => r.data.orders as Order[]),
  })

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">My Orders</h1>
        <p className="text-white/40 text-sm mt-1">Track your solar installation progress.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !data?.length ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue mb-5">
            <ShoppingBag size={32} />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No orders yet</h3>
          <p className="text-white/40 text-sm mb-6">Start by choosing a solar package for your home.</p>
          <Link to="/#packages">
            <Button variant="primary">View Packages</Button>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {data.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <Link to={`/dashboard/orders/${order.id}`}>
                <div className="bg-surface-700 rounded-2xl p-6 border border-white/5 hover:border-brand-blue/30 transition-all duration-200 group flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue group-hover:bg-brand-blue/20 transition-colors">
                      <ShoppingBag size={20} />
                    </div>
                    <div>
                      <p className="font-semibold text-white group-hover:text-brand-lime transition-colors">
                        {order.package?.name ?? order.product?.name ?? `Custom Config: ${order.customSpecId?.slice(0, 8)}`}
                      </p>
                      <p className="text-xs text-white/40 font-mono mt-0.5">#{order.id.slice(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-white/30 mt-0.5">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 sm:gap-6">
                    <div className="text-right">
                      <p className="text-sm font-bold text-white">{formatNaira(parseFloat(order.totalAmount))}</p>
                      <StatusBadge status={order.paymentMethod} />
                    </div>
                    <StatusBadge status={order.status} />
                    <ChevronRight size={18} className="text-white/20 group-hover:text-brand-blue transition-colors" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
