import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Package, Calendar, CreditCard, CheckCircle2, Circle,
  MapPin, Phone, Mail, ArrowRight,
} from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { StatusBadge } from '../components/ui/Badge'
import { trackApi, type Order, type Payment } from '../lib/api'
import { formatNaira, formatDate, ORDER_STATUS_STEPS, STATUS_LABELS, type OrderStatus } from '../lib/utils'
import { Link, useSearchParams } from 'react-router-dom'

// ─── Timeline ────────────────────────────────────────────────────────────────
function OrderTimeline({ status }: { status: string }) {
  let normalizedStatus = status
  if (normalizedStatus === 'CREATED') normalizedStatus = 'ORDER_PLACED'
  const currentIndex = ORDER_STATUS_STEPS.indexOf(normalizedStatus as any)

  return (
    <div className="relative">
      {ORDER_STATUS_STEPS.map((step, i) => {
        const done = i <= currentIndex
        const active = i === currentIndex
        return (
          <div key={step} className="flex items-start gap-4 pb-6 last:pb-0 relative">
            {i < ORDER_STATUS_STEPS.length - 1 && (
              <div className={`absolute left-[17px] top-9 bottom-0 w-0.5 ${done ? 'bg-brand-blue/40' : 'bg-white/5'}`} />
            )}
            <div className={`relative z-10 w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0
              ${done
                ? active ? 'border-brand-blue bg-brand-blue' : 'border-brand-blue/60 bg-brand-blue/20'
                : 'border-white/10 bg-surface-700'}`}
            >
              {done ? (
                <CheckCircle2 size={16} className={active ? 'text-white' : 'text-brand-blue/70'} />
              ) : (
                <Circle size={16} className="text-white/20" />
              )}
            </div>
            <div className="pt-1.5">
              <p className={`text-sm font-semibold ${done ? 'text-white' : 'text-white/30'}`}>
                {STATUS_LABELS[step as OrderStatus]}
              </p>
              {active && <p className="text-xs text-brand-lime mt-0.5">Current status</p>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Order Result Card ────────────────────────────────────────────────────────
function OrderCard({ order }: { order: Order }) {
  const paidAmount = order.payments
    ?.filter((p) => p.status === 'SUCCESS')
    .reduce((sum, p) => sum + parseFloat(p.amount), 0) ?? 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="bg-surface-700 rounded-2xl p-5 border border-white/5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-xs text-white/40 mb-1">Order Reference</p>
          <p className="font-mono font-black text-xl text-white">#{order.id.slice(0, 8).toUpperCase()}</p>
          <p className="text-xs text-white/30 mt-1">{formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Progress */}
        <div className="bg-surface-700 rounded-2xl p-5 border border-white/5">
          <h3 className="font-bold text-white mb-5 text-sm">Order Progress</h3>
          <OrderTimeline status={order.status} />

          {order.installationDate && (
            <div className="mt-5 pt-5 border-t border-white/5">
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                <p className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-1">
                  📅 Installation Scheduled
                </p>
                <p className="text-white font-bold">
                  {new Date(order.installationDate).toLocaleString('en-NG', {
                    weekday: 'long', day: 'numeric', month: 'long',
                    year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4">
          {/* Item */}
          <div className="bg-surface-700 rounded-2xl p-5 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <Package size={15} className="text-brand-blue" />
              <h3 className="font-bold text-white text-sm">Item</h3>
            </div>
            <p className="text-white font-semibold">
              {order.package?.name ?? order.product?.name ?? 'Custom Solar System'}
            </p>
            <div className="flex items-center justify-between mt-3">
              <span className="text-2xl font-black text-white">{formatNaira(parseFloat(order.totalAmount))}</span>
              <StatusBadge status={order.paymentMethod} />
            </div>
          </div>

          {/* Payments */}
          {order.payments && order.payments.length > 0 && (
            <div className="bg-surface-700 rounded-2xl p-5 border border-white/5">
              <div className="flex items-center gap-2 mb-3">
                <CreditCard size={15} className="text-brand-lime" />
                <h3 className="font-bold text-white text-sm">Payments</h3>
              </div>
              <div className="mb-3">
                <div className="h-1.5 bg-surface-600 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-blue to-brand-lime rounded-full transition-all"
                    style={{ width: `${Math.min((paidAmount / parseFloat(order.totalAmount)) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-white/30 mt-1">{formatNaira(paidAmount)} paid of {formatNaira(parseFloat(order.totalAmount))}</p>
              </div>
              <div className="space-y-2">
                {order.payments.map((p: Payment) => (
                  <div key={p.id} className="flex items-center justify-between text-sm py-1.5 border-b border-white/5 last:border-0">
                    <span className="text-white/60">
                      {p.paymentType === 'INITIAL' ? 'Initial' : `Installment ${p.installmentNumber}`}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium">{formatNaira(parseFloat(p.amount))}</span>
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Contact section */}
      <div className="bg-surface-700 rounded-2xl p-5 border border-white/5">
        <h3 className="font-bold text-white text-sm mb-4">Need Help?</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icon: <Phone size={15} />, label: 'Call Us', value: '+234 800 000 0000', href: 'tel:+2348000000000' },
            { icon: <Mail size={15} />, label: 'Email Us', value: 'electrifynaija@gmail.com', href: 'mailto:electrifynaija@gmail.com' },
            { icon: <MapPin size={15} />, label: 'Location', value: 'Lagos, Nigeria', href: '#' },
          ].map((item) => (
            <a key={item.label} href={item.href}
              className="flex items-center gap-3 p-3 rounded-xl bg-surface-800 border border-white/5 hover:border-brand-blue/30 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-brand-blue/10 flex items-center justify-center text-brand-blue shrink-0">{item.icon}</div>
              <div className="min-w-0">
                <p className="text-xs text-white/40">{item.label}</p>
                <p className="text-sm text-white font-medium truncate group-hover:text-brand-blue transition-colors">{item.value}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function TrackOrder() {
  const [searchParams] = useSearchParams()
  const [reference, setReference] = useState(searchParams.get('ref') ?? '')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [contactMethod, setContactMethod] = useState<'email' | 'phone'>('email')
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notFound, setNotFound] = useState(false)

  // Scroll form into view if ref was pre-filled from payment callback
  useEffect(() => {
    if (searchParams.get('ref')) {
      document.getElementById('track-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!reference.trim()) e.reference = 'Order reference is required'
    if (contactMethod === 'email' && !email.trim()) e.contact = 'Email is required'
    if (contactMethod === 'email' && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.contact = 'Enter a valid email'
    if (contactMethod === 'phone' && !phone.trim()) e.contact = 'Phone number is required'
    return e
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setNotFound(false)
    setOrder(null)
    setLoading(true)
    try {
      const res = await trackApi.find(
        reference.trim(),
        contactMethod === 'email' ? email.trim() : undefined,
        contactMethod === 'phone' ? phone.trim() : undefined,
      )
      setOrder(res.data.order)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 pt-28 pb-16">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-blue/10 border border-brand-blue/20 rounded-full px-4 py-2 mb-4">
            <MapPin size={14} className="text-brand-blue" />
            <span className="text-xs font-semibold text-brand-blue uppercase tracking-wider">Order Tracking</span>
          </div>
          <h1 className="text-4xl font-black text-white mb-2">Track Your Order</h1>
          <p className="text-white/50">Enter your order reference and contact details to see your order status.</p>
        </motion.div>

        {/* Search Form */}
        <motion.form
          id="track-form"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleSearch}
          className="bg-surface-700 rounded-2xl p-6 border border-white/5 mb-8"
        >
          <div className="mb-4">
            <Input
              label="Order Reference"
              placeholder="e.g. A1B2C3D4 or full order ID"
              value={reference}
              onChange={(e) => { setReference(e.target.value); setErrors((p) => ({ ...p, reference: '' })) }}
            />
            {errors.reference && <p className="text-red-400 text-xs mt-1">{errors.reference}</p>}
          </div>

          {/* Contact method toggle */}
          <div className="mb-4">
            <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Verify with</p>
            <div className="flex gap-2">
              {(['email', 'phone'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setContactMethod(m); setErrors((p) => ({ ...p, contact: '' })) }}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    contactMethod === m ? 'bg-brand-blue text-white' : 'bg-surface-800 text-white/50 hover:text-white border border-white/5'
                  }`}
                >
                  {m === 'email' ? 'Email' : 'Phone Number'}
                </button>
              ))}
            </div>
          </div>

          {contactMethod === 'email' ? (
            <div>
              <Input
                label="Email Address"
                type="email"
                placeholder="the email you used at checkout"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, contact: '' })) }}
              />
              {errors.contact && <p className="text-red-400 text-xs mt-1">{errors.contact}</p>}
            </div>
          ) : (
            <div>
              <Input
                label="Phone Number"
                placeholder="+234 800 000 0000"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setErrors((p) => ({ ...p, contact: '' })) }}
              />
              {errors.contact && <p className="text-red-400 text-xs mt-1">{errors.contact}</p>}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full mt-5" loading={loading}>
            <Search size={16} />
            Track Order
            <ArrowRight size={16} />
          </Button>
        </motion.form>

        {/* Results */}
        <AnimatePresence mode="wait">
          {notFound && (
            <motion.div
              key="not-found"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-10 bg-surface-700 rounded-2xl border border-white/5"
            >
              <Package size={40} className="text-white/10 mx-auto mb-3" />
              <p className="text-white font-semibold mb-1">Order not found</p>
              <p className="text-white/40 text-sm">Check your reference and contact details and try again.</p>
            </motion.div>
          )}
          {order && (
            <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <OrderCard order={order} />
              <p className="text-center text-xs text-white/30 mt-6">
                Have an account?{' '}
                <Link to="/login" className="text-brand-blue hover:underline">Sign in</Link>{' '}
                to view all your orders in one place.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Footer />
    </div>
  )
}
