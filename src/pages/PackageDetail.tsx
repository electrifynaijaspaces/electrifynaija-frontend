import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Sun, Battery, CheckCircle2, ArrowLeft, Zap, Shield, Clock, ChevronRight } from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { Button } from '../components/ui/Button'
import { packagesApi, type Package } from '../lib/api'
import { formatNaira } from '../lib/utils'
import { CheckoutGate } from '../components/ui/CheckoutGate'

export default function PackageDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: pkg, isLoading } = useQuery<Package>({
    queryKey: ['package', id],
    queryFn: () => packagesApi.get(id!).then((r) => r.data.package),
    enabled: !!id,
  })


  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!pkg) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/50 mb-4">Package not found.</p>
          <Link to="/packages" className="text-brand-blue hover:underline">Back to packages</Link>
        </div>
      </div>
    )
  }

  const features = pkg.description?.split('·').map(f => f.trim()).filter(Boolean) ?? []
  const hasPanel = pkg.name.toLowerCase().includes('with panels')
  const bnplTotal = Math.round(parseFloat(pkg.sellingPrice) * 1.10 * 100) / 100
  const firstPayment = Math.round(bnplTotal * 0.25 * 100) / 100
  const cleanName = pkg.name.replace(' (With Panels)', '').replace(' (Without Panels)', '')

  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-20">
        <Link to="/packages" className="inline-flex items-center gap-2 text-white/40 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> All Packages
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Main info */}
          <div className="lg:col-span-3">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-4 ${hasPanel ? 'bg-brand-yellow/10 text-brand-yellow' : 'bg-brand-blue/10 text-brand-blue'}`}>
                {hasPanel ? <Sun size={13} /> : <Battery size={13} />}
                {hasPanel ? 'With Solar Panels' : 'Battery + Inverter Only'}
              </div>
              <h1 className="text-4xl font-black text-white mb-2">{cleanName}</h1>
              <p className="text-white/40 mb-6">{pkg.capacityKw} kW capacity system</p>

              <div className="bg-surface-700 rounded-2xl p-6 border border-white/5 mb-6">
                <h2 className="font-bold text-white mb-4">What&apos;s Included</h2>
                <ul className="space-y-3">
                  {features.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm text-white/70">
                      <CheckCircle2 size={15} className="text-brand-lime shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: <Shield size={16} />, label: '6-Mo Warranty' },
                  { icon: <Clock size={16} />, label: '48hr Install' },
                  { icon: <Zap size={16} />, label: 'Certified Team' },
                ].map(b => (
                  <div key={b.label} className="bg-surface-700 rounded-xl p-3 border border-white/5 flex items-center gap-2 text-xs text-white/50">
                    <span className="text-brand-blue">{b.icon}</span>
                    {b.label}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Pricing sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="bg-surface-700 rounded-2xl p-6 border border-white/5 sticky top-24">
              <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Price</p>
              <p className="text-4xl font-black text-white mb-1">{formatNaira(parseFloat(pkg.sellingPrice))}</p>
              <p className="text-xs text-white/30 mb-6">Includes installation</p>

              <div className="bg-surface-800 rounded-xl p-4 mb-5 border border-brand-lime/10">
                <p className="text-xs text-brand-lime font-semibold mb-2">BNPL Option (+10% fee)</p>
                <p className="text-white font-bold">{formatNaira(firstPayment)} today</p>
                <p className="text-xs text-white/40 mt-1">then 3 &times; {formatNaira(firstPayment)} monthly</p>
                <p className="text-xs text-white/30 mt-1">Total: {formatNaira(bnplTotal)}</p>
              </div>

              <CheckoutGate checkoutUrl={`/checkout?packageId=${pkg.id}`}>
                {(trigger) => (
                  <Button size="lg" className="w-full mb-3" onClick={trigger}>
                    Order This Package
                    <ChevronRight size={16} />
                  </Button>
                )}
              </CheckoutGate>

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => navigate('/#consultation')}
              >
                Need a custom size?
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
