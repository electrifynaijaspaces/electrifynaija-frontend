import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Sun, Battery, ChevronRight, CheckCircle2, Star } from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { Button } from '../components/ui/Button'
import { packagesApi, type Package } from '../lib/api'
import { formatNaira } from '../lib/utils'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}
const stagger = { visible: { transition: { staggerChildren: 0.08 } } }

export default function PackagesPage() {
  const [tab, setTab] = useState<'with' | 'without'>('with')
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: () => packagesApi.list().then((r) => r.data.packages as Package[]),
  })

  const filtered = data?.filter((p) =>
    tab === 'with' ? p.name.includes('With Panels') : p.name.includes('Without Panels')
  ) ?? []

  const handleSelect = (pkg: Package) => {
    navigate(`/packages/${pkg.id}`)
  }

  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        {/* Header */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="text-center mb-14"
        >
          <motion.p variants={fadeUp} className="section-label mb-3">Solar Packages</motion.p>
          <motion.h1 variants={fadeUp} className="text-5xl font-black text-white mb-4">
            Built for Every Budget
          </motion.h1>
          <motion.p variants={fadeUp} className="text-white/50 max-w-lg mx-auto">
            All prices include certified installation. Choose a package and pay outright or spread over 4 months with BNPL.
          </motion.p>
        </motion.div>

        {/* Tab */}
        <div className="flex justify-center mb-10">
          <div className="bg-surface-800 border border-white/10 rounded-2xl p-1 flex gap-1">
            {(['with', 'without'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2
                  ${tab === t ? 'bg-brand-blue text-white shadow-glow-blue' : 'text-white/50 hover:text-white'}`}
              >
                {t === 'with' ? <Sun size={15} /> : <Battery size={15} />}
                {t === 'with' ? 'With Solar Panels' : 'Battery + Inverter Only'}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-80 bg-surface-700 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0 }}
              variants={stagger}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5"
            >
              {filtered.map((pkg) => {
                const features = pkg.description?.split('·').map(f => f.trim()).filter(Boolean) ?? []
                const isFeatured = pkg.name.includes('Standard (')
                const hasPanel = pkg.name.toLowerCase().includes('with panels')
                return (
                  <motion.div
                    key={pkg.id}
                    variants={fadeUp}
                    whileHover={{ y: -4 }}
                    className={`relative bg-surface-700 rounded-2xl border flex flex-col overflow-hidden transition-all duration-300
                      ${isFeatured ? 'border-brand-blue/50 shadow-glow-blue' : 'border-white/10 hover:border-white/20'}`}
                  >
                    {isFeatured && (
                      <div className="absolute top-3 right-3 z-10">
                        <span className="bg-brand-blue text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Star size={9} fill="white" /> Popular
                        </span>
                      </div>
                    )}
                    <div className="p-5 flex flex-col gap-3 flex-1">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${hasPanel ? 'bg-brand-yellow/10 text-brand-yellow' : 'bg-brand-blue/10 text-brand-blue'}`}>
                        {hasPanel ? <Sun size={18} /> : <Battery size={18} />}
                      </div>
                      <div>
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">{hasPanel ? 'With Panels' : 'Battery + Inverter'}</p>
                        <h3 className="font-bold text-white">{pkg.name.replace(' (With Panels)', '').replace(' (Without Panels)', '')}</h3>
                        <p className="text-xs text-white/30 mt-0.5">{pkg.capacityKw} kW</p>
                      </div>
                      <div>
                        <p className="text-2xl font-black text-white">{formatNaira(parseFloat(pkg.sellingPrice))}</p>
                        <p className="text-xs text-white/30 mt-0.5">or from {formatNaira(Math.round(parseFloat(pkg.sellingPrice) * 1.10 * 0.25))}/mo BNPL</p>
                      </div>
                      <ul className="space-y-1.5 flex-1">
                        {features.slice(0, 4).map(f => (
                          <li key={f} className="flex items-start gap-2 text-xs text-white/60">
                            <CheckCircle2 size={12} className="text-brand-lime shrink-0 mt-0.5" />
                            {f}
                          </li>
                        ))}
                        {features.length > 4 && <li className="text-xs text-white/25">+{features.length - 4} more</li>}
                      </ul>
                      <div className="flex gap-2 mt-2">
                        <Button variant={isFeatured ? 'primary' : 'outline'} size="sm" className="w-full" onClick={() => handleSelect(pkg)}>
                          View Details <ChevronRight size={13} />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
      <Footer />
    </div>
  )
}
