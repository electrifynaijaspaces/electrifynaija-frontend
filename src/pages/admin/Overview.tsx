import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid,
} from 'recharts'
import { ShoppingBag, Users, FileCheck, Zap } from 'lucide-react'
import { adminApi } from '../../lib/api'
import { formatNaira, formatDate } from '../../lib/utils'
import { StatusBadge } from '../../components/ui/Badge'
import { useTheme } from '../../context/ThemeContext'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08 } }),
}

function StatCard({ label, value, sub, icon, color, i }: {
  label: string; value: string | number; sub?: string; icon: React.ReactNode; color: string; i: number
}) {
  return (
    <motion.div custom={i} initial="hidden" animate="visible" variants={fadeUp}
      className="bg-surface-700 rounded-2xl p-5 border border-white/5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
        {icon}
      </div>
      <p className="text-2xl font-black text-white">{value}</p>
      <p className="text-xs text-white/40 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-brand-lime mt-1">{sub}</p>}
    </motion.div>
  )
}

export default function AdminOverview() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const chartColors = {
    grid: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    tick: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.45)',
    tooltip: isDark
      ? { background: '#222', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }
      : { background: '#fff', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '12px', color: '#111' },
    bar: '#4D61EF',
    line: '#4D61EF',
  }

  const { data: orderData } = useQuery({
    queryKey: ['admin-orders-analytics'],
    queryFn: () => adminApi.orderAnalytics().then((r) => r.data),
  })

  const totalOrders = orderData?.byStatus?.reduce((s: number, b: { count: number }) => s + Number(b.count), 0) ?? 0
  const completedOrders = orderData?.byStatus?.find((s: { status: string }) => s.status === 'COMPLETED')?.count ?? 0

  const monthlyData = orderData?.byMonth?.slice().reverse().map((m: { month: string; count: number }) => ({
    month: m.month,
    orders: Number(m.count),
  })) ?? []

  const dailyData = orderData?.byDay?.map((d: { day: string; count: number }) => ({
    day: d.day,
    orders: Number(d.count),
  })) ?? []

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-black text-white">Admin Overview</h1>
        <p className="text-white/40 text-sm mt-1">Your business at a glance.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard i={0} label="Total Orders" value={totalOrders}
          icon={<ShoppingBag size={20} />} color="text-brand-blue bg-brand-blue/10" />
        <StatCard i={1} label="Completed Orders" value={completedOrders}
          icon={<Zap size={20} />} color="text-brand-lime bg-brand-lime/10" />
        <StatCard i={2} label="Registered Customers" value={orderData?.customerCount ?? 0}
          icon={<Users size={20} />} color="text-brand-yellow bg-brand-yellow/10" />
        <StatCard i={3} label="Paid Invoices" value={orderData?.paidInvoices ?? 0}
          icon={<FileCheck size={20} />} color="text-green-400 bg-green-400/10" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly orders */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-surface-700 rounded-2xl p-6 border border-white/5">
          <h2 className="font-bold text-white mb-5">Monthly Orders</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis dataKey="month" tick={{ fill: chartColors.tick, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: chartColors.tick, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={chartColors.tooltip}
                formatter={(v: number) => [v, 'Orders']}
              />
              <Bar dataKey="orders" fill={chartColors.bar} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Daily orders (last 14 days) */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-surface-700 rounded-2xl p-6 border border-white/5">
          <h2 className="font-bold text-white mb-5">Daily Orders (Last 14 Days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis dataKey="day" tick={{ fill: chartColors.tick, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: chartColors.tick, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={chartColors.tooltip}
                formatter={(v: number) => [v, 'Orders']}
              />
              <Line type="monotone" dataKey="orders" stroke={chartColors.line} strokeWidth={2.5} dot={{ fill: chartColors.line, r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent orders */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
        className="bg-surface-700 rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h2 className="font-bold text-white">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                {['Order', 'Customer', 'Package', 'Amount', 'Method', 'Status', 'Date'].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-white/30 uppercase tracking-wider px-6 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orderData?.recentOrders?.slice(0, 8).map((o: {
                id: string; user?: { firstName: string; lastName: string }; customerName?: string;
                package?: { name: string }; totalAmount: string; paymentMethod: string; status: string; createdAt: string;
              }) => (
                <tr key={o.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-white/40">#{o.id.slice(0, 8).toUpperCase()}</td>
                  <td className="px-6 py-4 text-sm text-white">
                    {o.user ? `${o.user.firstName} ${o.user.lastName}` : (o.customerName ?? '—')}
                  </td>
                  <td className="px-6 py-4 text-sm text-white/60 max-w-[160px] truncate">
                    {o.package?.name ?? (o as any).product?.name ?? 'Custom'}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-white">{formatNaira(parseFloat(o.totalAmount))}</td>
                  <td className="px-6 py-4"><StatusBadge status={o.paymentMethod} /></td>
                  <td className="px-6 py-4"><StatusBadge status={o.status} /></td>
                  <td className="px-6 py-4 text-sm text-white/40">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
