import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ChevronRight, CheckCircle2, CreditCard, Calendar, ArrowLeft,
  Shield, Sun, Battery, AlertCircle,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { packagesApi, productsApi, ordersApi, adminApi, type Package, type Product, type CustomSpec } from '../lib/api'
import { formatNaira } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Navbar } from '../components/layout/Navbar'

const BNPL_MARKUP = 1.10
const FIRST_INSTALLMENT_PCT = 0.25

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
]

export default function Checkout() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, isAuthenticated, isAdmin } = useAuth()

  const packageId = searchParams.get('packageId')
  const productId = searchParams.get('productId')
  const customSpecId = searchParams.get('customSpecId')
  const [paymentMethod, setPaymentMethod] = useState<'OUTRIGHT' | 'INSTALLMENT'>('OUTRIGHT')
  
  // Guest / Contact Info
  const [customerName, setCustomerName] = useState(user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : '')
  const [customerEmail, setCustomerEmail] = useState(user?.email || '')
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '')
  
  const [address, setAddress] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [country, setCountry] = useState('Nigeria')
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setCustomerName(`${user.firstName} ${user.lastName || ''}`.trim())
      setCustomerEmail(user.email)
      setCustomerPhone(user.phone || '')
    }
  }, [user])

  // Redirect admin users
  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true })
    }
  }, [isAdmin, navigate])

  const { data: pkg, isLoading: pkgLoading } = useQuery<Package>({
    queryKey: ['package', packageId],
    queryFn: () => packagesApi.get(packageId!).then((r) => r.data.package),
    enabled: !!packageId,
  })

  const { data: product, isLoading: productLoading } = useQuery<Product>({
    queryKey: ['product', productId],
    queryFn: () => productsApi.get(productId!).then((r) => r.data.product),
    enabled: !!productId,
  })

  // For custom spec, fetch user's custom specs and find the right one
  const { data: customSpecs } = useQuery<CustomSpec[]>({
    queryKey: ['my-custom-specs'],
    queryFn: () => ordersApi.listCustomSpecs().then((r) => r.data.customSpecs),
    enabled: !!customSpecId && isAuthenticated,
  })
  const customSpec = customSpecs?.find((s) => s.id === customSpecId)

  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => adminApi.settings().then((r) => r.data.settings),
  })
  const bnplEnabled = settings?.find((s: { key: string; value: string }) => s.key === 'INSTALLMENT_ENABLED')?.value === 'true'

  const { data: deliveryFeesData } = useQuery({
    queryKey: ['delivery-fees'],
    queryFn: () => ordersApi.deliveryFees().then((res) => res.data.deliveryFees),
  })

  useEffect(() => {
    if (bnplEnabled === false && paymentMethod === 'INSTALLMENT') {
      setPaymentMethod('OUTRIGHT')
    }
  }, [bnplEnabled])

  const isLoading = pkgLoading || productLoading || (!!customSpecId && isAuthenticated && !customSpecs)

  // Compute prices
  const basePrice = pkg
    ? parseFloat(pkg.sellingPrice)
    : product
    ? parseFloat(product.price)
    : customSpec?.adminPrice
    ? parseFloat(customSpec.adminPrice)
    : 0

  const deliveryFeeRecord = deliveryFeesData?.find((f: any) => f.state === selectedState)
  const deliveryFee = deliveryFeeRecord ? parseFloat(deliveryFeeRecord.fee) : 0

  const outrightPrice = basePrice + deliveryFee
  const bnplTotal = Math.round(basePrice * BNPL_MARKUP * 100) / 100 + deliveryFee
  const firstPayment = Math.round(bnplTotal * FIRST_INSTALLMENT_PCT * 100) / 100
  const remainingPayments = Math.round(bnplTotal * FIRST_INSTALLMENT_PCT * 100) / 100 // equal 25% each

  const displayPrice = paymentMethod === 'OUTRIGHT' ? outrightPrice : bnplTotal

  const mutation = useMutation({
    mutationFn: () => {
      if (!address || !selectedState) {
        throw new Error('Please provide delivery address and state.')
      }
      if (!isAuthenticated && (!customerName || !customerEmail)) {
        throw new Error('Please provide your name and email address.')
      }

      return ordersApi.checkout({
        packageId: packageId ?? undefined,
        productId: productId ?? undefined,
        customSpecId: customSpecId ?? undefined,
        paymentMethod,
        callbackUrl: `${window.location.origin}/payment/callback`,
        address,
        state: selectedState,
        country,
        customerName: !isAuthenticated ? customerName : undefined,
        customerEmail: !isAuthenticated ? customerEmail : undefined,
        customerPhone: !isAuthenticated ? customerPhone : undefined,
      })
    },
    onSuccess: (res) => {
      window.location.href = res.data.authorizationUrl
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? (err instanceof Error ? err.message : 'Checkout failed. Please try again.'))
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!packageId && !productId && !customSpecId) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/50 mb-4">No package selected.</p>
          <Link to="/" className="text-brand-blue hover:underline">Browse packages</Link>
        </div>
      </div>
    )
  }

  if (customSpecId && customSpec && !customSpec.adminPrice) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md text-center px-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-brand-yellow/10 flex items-center justify-center text-brand-yellow mx-auto mb-4">
            <AlertCircle size={28} />
          </div>
          <h2 className="text-2xl font-black text-white mb-2">Quote Pending</h2>
          <p className="text-white/50 mb-6">
            Our team is reviewing your custom spec. You'll be able to checkout once we've set a price — usually within 2 hours.
          </p>
          <Link to="/dashboard/custom-quote">
            <Button variant="outline">Back to Custom Quote</Button>
          </Link>
        </motion.div>
      </div>
    )
  }

  const itemName = pkg ? pkg.name : product ? product.name : customSpec ? `Custom Config: ${customSpec.id.slice(0, 8)}` : ''
  const hasPanel = pkg ? pkg.name.toLowerCase().includes('with panels') : product ? product.category?.toLowerCase()?.includes('panel') : false

  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />

      <div className="max-w-5xl mx-auto px-6 pt-28 pb-16">
        {/* Back link */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm mb-8"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left: Payment method selection */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <h1 className="text-3xl font-black text-white mb-1">Secure Checkout</h1>
              <p className="text-white/40 text-sm">Provide your details and choose your payment method.</p>
            </div>

            {/* Contact Information (Guest Mode or Authenticated) */}
            <div className="bg-surface-800 rounded-2xl p-6 border border-white/10 space-y-4">
              <h3 className="font-bold text-white text-lg flex items-center gap-2">
                Contact Information
                {!isAuthenticated && <span className="text-[10px] uppercase tracking-wider bg-white/5 text-white/40 px-2 py-0.5 rounded-full font-normal">Guest Checkout</span>}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">Full Name</label>
                  <input
                    type="text"
                    disabled={isAuthenticated}
                    placeholder="John Doe"
                    className="w-full bg-surface-900 border border-white/10 rounded-lg p-3 text-white focus:border-brand-blue outline-none disabled:opacity-50"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">Email Address</label>
                  <input
                    type="email"
                    disabled={isAuthenticated}
                    placeholder="john@example.com"
                    className="w-full bg-surface-900 border border-white/10 rounded-lg p-3 text-white focus:border-brand-blue outline-none disabled:opacity-50"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Phone Number (Optional)</label>
                <input
                  type="tel"
                  disabled={isAuthenticated}
                  placeholder="+234 ..."
                  className="w-full bg-surface-900 border border-white/10 rounded-lg p-3 text-white focus:border-brand-blue outline-none disabled:opacity-50"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              {!isAuthenticated && (
                <p className="text-[11px] text-white/30 italic">
                  Have an account? <Link to="/login" className="text-brand-blue hover:underline">Login here</Link> for faster checkout.
                </p>
              )}
            </div>

            {/* Delivery Details */}
            <div className="bg-surface-800 rounded-2xl p-6 border border-white/10 space-y-4">
              <h3 className="font-bold text-white text-lg flex items-center gap-2">
                Delivery Information
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">Country</label>
                  <select
                    className="w-full bg-surface-900 border border-white/10 rounded-lg p-3 text-white focus:border-brand-blue outline-none"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    <option value="Nigeria">Nigeria</option>
                    <option value="Other">Other</option>
                  </select>
                  {country !== 'Nigeria' && <p className="text-xs text-red-400 mt-1">Delivery is currently only available in Nigeria.</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">State</label>
                  <select
                    className="w-full bg-surface-900 border border-white/10 rounded-lg p-3 text-white focus:border-brand-blue outline-none"
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                  >
                    <option value="">Select a state</option>
                    {NIGERIAN_STATES.map((state) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">Full Address</label>
                  <textarea
                    rows={2}
                    placeholder="123 Example Street, City"
                    className="w-full bg-surface-900 border border-white/10 rounded-lg p-3 text-white focus:border-brand-blue outline-none resize-none"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Payment method cards */}
            <div className="space-y-4">
              {/* Outright */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setPaymentMethod('OUTRIGHT')}
                className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 ${
                  paymentMethod === 'OUTRIGHT'
                    ? 'border-brand-blue bg-brand-blue/5'
                    : 'border-white/10 bg-surface-700 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === 'OUTRIGHT' ? 'border-brand-blue' : 'border-white/30'
                    }`}>
                      {paymentMethod === 'OUTRIGHT' && (
                        <div className="w-2.5 h-2.5 rounded-full bg-brand-blue" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard size={18} className={paymentMethod === 'OUTRIGHT' ? 'text-brand-blue' : 'text-white/40'} />
                      <span className="font-bold text-white">Pay in Full</span>
                    </div>
                  </div>
                  <span className="text-xl font-black text-white">{formatNaira(outrightPrice)}</span>
                </div>
                <p className="text-sm text-white/40 ml-8">One-time payment. No extra charges.</p>
              </motion.button>

              {/* BNPL */}
              <motion.button
                whileHover={bnplEnabled ? { scale: 1.01 } : {}}
                whileTap={bnplEnabled ? { scale: 0.99 } : {}}
                onClick={() => bnplEnabled && setPaymentMethod('INSTALLMENT')}
                disabled={!bnplEnabled}
                className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 ${
                  !bnplEnabled
                    ? 'border-white/5 bg-surface-800 opacity-50 cursor-not-allowed'
                    : paymentMethod === 'INSTALLMENT'
                    ? 'border-brand-lime bg-brand-lime/5'
                    : 'border-white/10 bg-surface-700 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === 'INSTALLMENT' ? 'border-brand-lime' : 'border-white/30'
                    }`}>
                      {paymentMethod === 'INSTALLMENT' && (
                        <div className="w-2.5 h-2.5 rounded-full bg-brand-lime" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={18} className={paymentMethod === 'INSTALLMENT' ? 'text-brand-lime' : 'text-white/40'} />
                      <span className="font-bold text-white">Buy Now, Pay Later</span>
                      {bnplEnabled
                        ? <span className="text-xs font-semibold bg-brand-lime/20 text-brand-lime px-2 py-0.5 rounded-full">4 installments</span>
                        : <span className="text-xs font-semibold bg-white/5 text-white/30 px-2 py-0.5 rounded-full">Currently unavailable</span>
                      }
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-white">{formatNaira(firstPayment)} <span className="text-sm font-normal text-white/40">today</span></p>
                    <p className="text-xs text-white/40">Total: {formatNaira(bnplTotal)}</p>
                  </div>
                </div>

                {paymentMethod === 'INSTALLMENT' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 ml-8 space-y-2"
                  >
                    <p className="text-xs text-white/40 mb-3">
                      10% BNPL fee applied. {formatNaira(firstPayment)} charged now, then 3 monthly payments of {formatNaira(remainingPayments)} each.
                    </p>
                    {[
                      { label: 'Today (1st payment)', amount: firstPayment, highlight: true },
                      { label: 'Month 1', amount: remainingPayments },
                      { label: 'Month 2', amount: remainingPayments },
                      { label: 'Month 3', amount: remainingPayments },
                    ].map((row) => (
                      <div key={row.label} className={`flex justify-between text-sm py-1.5 px-3 rounded-lg ${
                        row.highlight ? 'bg-brand-lime/10 text-brand-lime' : 'text-white/50'
                      }`}>
                        <span>{row.label}</span>
                        <span className="font-semibold">{formatNaira(row.amount)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm pt-2 border-t border-white/10 px-3">
                      <span className="text-white/50">Total</span>
                      <span className="font-bold text-white">{formatNaira(bnplTotal)}</span>
                    </div>
                   { !isAuthenticated && (
                      <div className="mt-4 p-3 bg-brand-yellow/10 border border-brand-yellow/20 rounded-xl">
                        <p className="text-[10px] text-brand-yellow font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
                          <AlertCircle size={10} /> Account Required
                        </p>
                        <p className="text-[11px] text-white/60">
                          To use BNPL installments, you'll need to <Link to="/login" className="text-brand-yellow underline">create an account</Link> first for credit profiling.
                        </p>
                      </div>
                   )}
                  </motion.div>
                )}
              </motion.button>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 flex items-center gap-2"
              >
                <AlertCircle size={15} />
                {error}
              </motion.p>
            )}

            <Button
              size="lg"
              className="w-full"
              variant={paymentMethod === 'INSTALLMENT' ? 'secondary' : 'primary'}
              loading={mutation.isPending}
              disabled={(paymentMethod === 'INSTALLMENT' && !isAuthenticated) || !selectedState || !address}
              onClick={() => mutation.mutate()}
            >
              {paymentMethod === 'OUTRIGHT'
                ? `Pay ${formatNaira(outrightPrice)}`
                : isAuthenticated ? `Pay ${formatNaira(firstPayment)} Now` : 'Account Required for BNPL'}
              <ChevronRight size={16} />
            </Button>

            <p className="text-xs text-center text-white/30 flex items-center justify-center gap-1.5">
              <Shield size={12} />
              Secured by Paystack. Your payment is encrypted.
            </p>
          </div>

          {/* Right: Order summary */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface-700 rounded-2xl p-6 border border-white/5 sticky top-24"
            >
              <h2 className="font-bold text-white mb-5 text-sm uppercase tracking-wider text-white/40">Order Summary</h2>

              <div className="flex items-start gap-3 mb-5">
                <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue shrink-0">
                  {hasPanel ? <Sun size={20} /> : <Battery size={20} />}
                </div>
                <div>
                  <p className="font-bold text-white">{itemName}</p>
                  {pkg && (
                    <>
                      <p className="text-xs text-white/40 mt-0.5">
                        {hasPanel ? 'Complete Solar System with Panels' : 'Battery & Inverter System'}
                      </p>
                      <p className="text-xs text-brand-lime mt-1">{pkg.capacityKw} kW capacity</p>
                    </>
                  )}
                   {product && (
                    <p className="text-xs text-white/40 mt-0.5">Standalone component: {product.category}</p>
                  )}
                  {customSpec && (
                    <p className="text-xs text-white/40 mt-0.5">Custom-configured system</p>
                  )}
                </div>
              </div>

              <div className="space-y-2 py-4 border-t border-b border-white/5 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Base price</span>
                  <span className="text-white">{formatNaira(basePrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Delivery Fee</span>
                  <span className="text-brand-blue">+{formatNaira(deliveryFee)}</span>
                </div>
                {paymentMethod === 'INSTALLMENT' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-white/40">BNPL fee (10% on base)</span>
                    <span className="text-brand-yellow">+{formatNaira(Math.round(basePrice * BNPL_MARKUP * 100)/100 - basePrice)}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="font-bold text-white/70">
                  {paymentMethod === 'INSTALLMENT' ? 'Total (BNPL)' : 'Total'}
                </span>
                <span className="text-2xl font-black text-white">{formatNaira(displayPrice)}</span>
              </div>

              {paymentMethod === 'INSTALLMENT' && (
                <div className="mt-3 p-3 rounded-xl bg-brand-lime/5 border border-brand-lime/10">
                  <p className="text-xs text-brand-lime font-medium">Due today</p>
                  <p className="text-lg font-black text-brand-lime">{formatNaira(firstPayment)}</p>
                </div>
              )}

              <div className="mt-5 space-y-2">
                {[
                  'Certified installation engineers',
                  'Installation within 48 hours',
                  '6-month parts & labor warranty',
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-xs text-white/40">
                    <CheckCircle2 size={12} className="text-brand-lime shrink-0" />
                    {f}
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-white/5">
                <p className="text-xs text-white/30">
                  {isAuthenticated ? (
                    <>
                      Logged in as{' '}
                      <span className="text-white/50">{user?.email}</span>
                    </>
                  ) : (
                    <>
                      Checking out as{' '}
                      <span className="text-white/50">{customerEmail || 'Guest'}</span>
                    </>
                  )}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
