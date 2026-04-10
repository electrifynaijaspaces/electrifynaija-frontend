import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ChevronRight, CheckCircle2, Shield, Clock, Star,
  Sun, Battery, Wrench, Phone, CalendarCheck, MapPin, Quote, ShoppingBag,
} from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { Button } from '../components/ui/Button'
import { packagesApi, productsApi, consultationsApi, type Package, type Product } from '../lib/api'
import { formatNaira } from '../lib/utils'
import { useState } from 'react'
import { Input, Textarea } from '../components/ui/Input'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

// ─── Photo map ────────────────────────────────────────────────────────────────
const P = {
  // Installation / solar hardware
  engineerRoof:   '/photos/pexels-pexels-user-2148810973-30285845.jpg',  // African engineer, green roof
  workerInstall:  '/photos/pexels-cristian-rojas-8853502.jpg',           // close-up panel install
  tropicalRoof:   '/photos/pexels-trinh-tr-n-191284110-14613940.jpg',    // tropical red roof, worker
  commercialFarm: '/photos/pexels-nadeem-jafar-10715349-6158914.jpg',    // large array, two workers
  panelCloseup:   '/photos/pexels-vitaliy-bratkov-903020757-33696834.jpg', // panel close-up, blue sky
  // Home / lifestyle
  houseNight:     '/photos/pexels-magda-ehlers-pexels-13402800.jpg',     // modern house lit at night
  homeInterior:   '/photos/pexels-memory-lane-2157293172-35829896.jpg',  // living room with AC
  womanRelaxing:  '/photos/pexels-taiyesalawu-36482964.jpg',             // woman relaxing at home
  womanHome:      '/photos/pexels-davdkuko-17791789.jpg',                // woman at home, plant
  // People (testimonials)
  manTraditional: '/photos/pexels-bobography-2148946691-35677074.jpg',   // man in traditional attire
}

const fadeUp = {
  hidden:  { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}
const stagger = { visible: { transition: { staggerChildren: 0.1 } } }

const HERO_STATS = [
  { value: '500+', label: 'Installations' },
  { value: '10',   label: 'Packages' },
  { value: '6-mo', label: 'Warranty' },
  { value: '48hr', label: 'Install time' },
]

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  const { theme } = useTheme()
  const navigate = useNavigate()

  // ── Light mode: clean split layout, no overlay ────────────────────────────
  if (theme === 'light') {
    return (
      <section className="min-h-screen flex items-center bg-surface-800 pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 bg-brand-blue/10 border border-brand-blue/25 rounded-full px-4 py-2 mb-8">
              <span className="w-2 h-2 rounded-full bg-brand-blue animate-pulse" />
              <span className="text-xs font-semibold text-brand-blue tracking-wider uppercase">
                Nigeria's #1 Solar Installer
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl font-black leading-[1.05] tracking-tight text-white mb-6">
              Stop Paying for
              <br />
              <span className="text-brand-blue">NEPA Bills.</span>
            </h1>

            <p className="text-lg text-white/60 max-w-md leading-relaxed mb-10">
              Affordable solar installations for every Nigerian home and business.
              Pay outright or spread the cost over 4 months.
            </p>

            <div className="flex flex-wrap gap-4 mb-12">
              <Button
                size="lg"
                onClick={() => document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })}
              >
                See Packages & Pricing
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => document.getElementById('consultation')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Get Free Assessment
                <ChevronRight size={18} />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/products')}
              >
                <ShoppingBag size={18} />
                Portable Solar Products
              </Button>
            </div>

            <div className="grid grid-cols-4 gap-4 pt-8 border-t border-white/10">
              {HERO_STATS.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-black text-white">{s.value}</p>
                  <p className="text-xs text-white/40 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: photo, no overlay */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            <div className="rounded-3xl overflow-hidden h-[480px] lg:h-[580px] shadow-card">
              <img
                src={P.engineerRoof}
                alt="Engineer installing solar panels"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Floating stat card */}
            <div className="absolute -bottom-5 -left-5 bg-surface-700 rounded-2xl px-5 py-4 border border-white/10 shadow-card">
              <p className="text-2xl font-black text-brand-blue">500+</p>
              <p className="text-xs text-white/50 mt-0.5">Happy customers</p>
            </div>
            <div className="absolute -top-5 -right-5 bg-brand-blue rounded-2xl px-5 py-4 shadow-card">
              <p className="text-2xl font-black text-brand-white">48hr</p>
              <p className="text-xs text-brand-white/70 mt-0.5">Install time</p>
            </div>
          </motion.div>
        </div>
      </section>
    )
  }

  // ── Dark mode: full-screen photo with overlay ─────────────────────────────
  return (
    <section className="relative min-h-screen flex items-end overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={P.engineerRoof}
          alt="Engineer installing solar panels"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-20 pt-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 bg-black/50 backdrop-blur border border-white/20 rounded-full px-4 py-2 mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-brand-lime animate-pulse" />
          <span className="text-xs font-semibold text-brand-lime tracking-wider uppercase">
            Nigeria's #1 Solar Installer
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl sm:text-7xl font-black leading-[1.05] tracking-tight text-white mb-6 max-w-3xl"
        >
          Stop Paying for
          <br />
          <span className="text-brand-lime">NEPA Bills.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-xl text-white/70 max-w-xl leading-relaxed mb-10"
        >
          Affordable solar installations for every Nigerian home and business.
          Pay outright or spread the cost over 4 months.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-wrap gap-4 mb-16"
        >
          <Button
            size="lg"
            onClick={() => document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })}
          >
            See Packages & Pricing
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => document.getElementById('consultation')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Get Free Assessment
            <ChevronRight size={18} />
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={() => navigate('/products')}
          >
            <ShoppingBag size={18} />
            Portable Solar Products
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          className="flex flex-wrap gap-x-10 gap-y-4 pt-8 border-t border-white/15"
        >
          {HERO_STATS.map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-black text-white">{stat.value}</p>
              <p className="text-sm text-white/40">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── City Strip ───────────────────────────────────────────────────────────────
function CoverageStrip() {
  const cities = ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Enugu', 'Kano', 'Benin City']
  return (
    <div className="bg-brand-lime py-4">
      <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
        <span className="flex items-center gap-1.5 text-brand-dark text-sm font-bold">
          <MapPin size={14} />
          Available in:
        </span>
        {cities.map((city) => (
          <span key={city} className="text-brand-dark/80 text-sm font-semibold">{city}</span>
        ))}
        <span className="text-brand-dark/50 text-sm">& surrounding areas</span>
      </div>
    </div>
  )
}

// ─── Package Cards ────────────────────────────────────────────────────────────
// Creative photo assignment per package tier × type
function getPackagePhoto(name: string): { src: string; caption: string } {
  const lower = name.toLowerCase()
  const withPanels = lower.includes('with panels')

  if (lower.includes('starter')) {
    return withPanels
      ? { src: P.panelCloseup,   caption: 'Entry-level panel system' }
      : { src: P.homeInterior,   caption: 'Power your essentials' }
  }
  if (lower.includes('basic')) {
    return withPanels
      ? { src: P.workerInstall,  caption: 'Professional panel install' }
      : { src: P.womanHome,      caption: 'Keep your home running' }
  }
  if (lower.includes('standard')) {
    return withPanels
      ? { src: P.tropicalRoof,   caption: 'Rooftop system installed' }
      : { src: P.womanRelaxing,  caption: 'Comfort without interruption' }
  }
  if (lower.includes('pro')) {
    return withPanels
      ? { src: P.commercialFarm, caption: 'High-output array' }
      : { src: P.womanRelaxing,  caption: 'Run everything, all day' }
  }
  // Premium
  return withPanels
    ? { src: P.commercialFarm,   caption: 'Full commercial capacity' }
    : { src: P.houseNight,       caption: 'Your home, always on' }
}

function PackageCard({ pkg, featured }: { pkg: Package; featured?: boolean }) {
  const navigate = useNavigate()
  useAuth()
  const features = pkg.description?.split('·').map((f) => f.trim()).filter(Boolean) ?? []
  const hasPanel = pkg.name.toLowerCase().includes('with panels')
  const { src, caption } = getPackagePhoto(pkg.name)

  const handleSelect = () => {
    navigate(`/packages/${pkg.id}`)
  }

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`relative rounded-2xl flex flex-col overflow-hidden cursor-pointer group transition-all duration-300
        ${featured
          ? 'border-2 border-brand-blue/60 shadow-glow-blue bg-surface-700'
          : 'border border-white/10 bg-surface-700 hover:border-white/25'
        }`}
      onClick={handleSelect}
    >
      {featured && (
        <div className="absolute top-3 right-3 z-10">
          <span className="bg-brand-blue text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <Star size={9} fill="white" /> Popular
          </span>
        </div>
      )}

      {/* Photo */}
      <div className="relative h-40 overflow-hidden">
        <img
          src={src}
          alt={caption}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="dark-overlay absolute inset-0 bg-gradient-to-t from-surface-700 to-transparent" />

        {/* Type badge */}
        <div className="absolute bottom-3 left-3">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur ${
            hasPanel ? 'bg-brand-yellow/90 text-black' : 'bg-brand-white/90 text-black'
          }`}>
            {hasPanel ? '☀️ With Panels' : '🔋 Battery + Inverter'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="text-base font-bold text-white group-hover:text-brand-lime transition-colors leading-tight">
            {pkg.name.replace(' (With Panels)', '').replace(' (Without Panels)', '')}
          </h3>
          <p className="text-xs text-white/40 mt-0.5">{pkg.capacityKw} kW capacity</p>
        </div>

        <div>
          <p className="text-2xl font-black text-white">
            {formatNaira(parseFloat(pkg.sellingPrice))}
          </p>
          <p className="text-xs text-white/30 mt-0.5">
            or {formatNaira(Math.round(parseFloat(pkg.sellingPrice) * 1.10 * 0.25))}/mo on BNPL
          </p>
        </div>

        <ul className="space-y-1.5 flex-1">
          {features.slice(0, 3).map((f) => (
            <li key={f} className="flex items-start gap-2 text-xs text-white/60">
              <CheckCircle2 size={12} className="text-brand-lime shrink-0 mt-0.5" />
              {f}
            </li>
          ))}
          {features.length > 3 && (
            <li className="text-xs text-white/25">+{features.length - 3} more included</li>
          )}
        </ul>

        <Button variant={featured ? 'primary' : 'outline'} className="w-full mt-1" size="sm">
          View Details <ChevronRight size={14} />
        </Button>
      </div>
    </motion.div>
  )
}

// ─── Packages Section ─────────────────────────────────────────────────────────
function PackagesSection() {
  const [tab, setTab] = useState<'with' | 'without'>('with')
  const { data } = useQuery({
    queryKey: ['packages'],
    queryFn: () => packagesApi.list().then((r) => r.data.packages as Package[]),
  })

  const filtered = data?.filter((p) =>
    tab === 'with' ? p.name.includes('With Panels') : p.name.includes('Without Panels')
  ) ?? []

  return (
    <section id="packages" className="bg-surface-900 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="text-center mb-14"
        >
          <motion.p variants={fadeUp} className="section-label mb-3">Solar Packages</motion.p>
          <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white mb-4">
            Built for Every Budget
          </motion.h2>
          <motion.p variants={fadeUp} className="text-white/50 max-w-md mx-auto">
            From starter setups to full-home power. All prices include professional installation.
          </motion.p>
        </motion.div>

        {/* Tab toggle */}
        <div className="flex justify-center mb-10">
          <div className="bg-surface-800 border border-white/10 rounded-2xl p-1 flex gap-1">
            {(['with', 'without'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2
                  ${tab === t ? 'bg-brand-blue text-white shadow-glow-blue' : 'text-white/50 hover:text-white'}`}
              >
                {t === 'with' ? <Sun size={15} /> : <Battery size={15} />}
                {t === 'with' ? 'With Solar Panels' : 'Without Panels'}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, y: -10 }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5"
          >
            {filtered.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                featured={pkg.name.includes('Standard (')}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Custom CTA banner */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mt-10 rounded-2xl overflow-hidden relative"
        >
          <img
            src={P.commercialFarm}
            alt="Large solar installation"
            className="w-full h-52 object-cover object-center"
          />
          <div className="dark-overlay absolute inset-0 bg-gradient-to-r from-surface-900/95 via-surface-900/60 to-transparent flex items-center justify-between px-8 py-6">
            <div>
              <p className="text-brand-lime text-xs font-bold uppercase tracking-widest mb-1">Custom Systems</p>
              <h3 className="text-2xl font-black text-white mb-1">Need something bigger?</h3>
              <p className="text-white/55 text-sm">Tell us your load — we'll design the perfect system.</p>
            </div>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => document.getElementById('consultation')?.scrollIntoView({ behavior: 'smooth' })}
              className="shrink-0"
            >
              <Wrench size={16} />
              Get Custom Quote
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Products Section ─────────────────────────────────────────────────────────
const CAT_STYLE: Record<string, { bg: string; text: string; icon: string }> = {
  battery:             { bg: 'bg-amber-400/10',  text: 'text-amber-500',  icon: 'text-amber-400' },
  'solar panel':       { bg: 'bg-sky-400/10',    text: 'text-sky-500',    icon: 'text-sky-400' },
  panel:               { bg: 'bg-sky-400/10',    text: 'text-sky-500',    icon: 'text-sky-400' },
  inverter:            { bg: 'bg-violet-400/10', text: 'text-violet-500', icon: 'text-violet-400' },
  'charge controller': { bg: 'bg-teal-400/10',   text: 'text-teal-500',   icon: 'text-teal-400' },
}
function catStyle(cat: string | null) {
  return CAT_STYLE[cat?.toLowerCase() ?? ''] ?? { bg: 'bg-brand-blue/10', text: 'text-brand-blue', icon: 'text-brand-blue' }
}

function ProductsSection() {
  const navigate = useNavigate()
  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => productsApi.list().then((r) => r.data.products),
  })

  const activeProducts = (products?.filter((p: Product) => p.isActive) ?? []) as Product[]
  if (activeProducts.length === 0) return null

  return (
    <section id="products" className="bg-surface-800 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12"
        >
          <div>
            <motion.p variants={fadeUp} className="section-label mb-3">Individual Components</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white">
              Shop Solar Products
            </motion.h2>
          </div>
          <motion.button
            variants={fadeUp}
            onClick={() => navigate('/products')}
            className="flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-white transition-colors shrink-0"
          >
            View all <ChevronRight size={15} />
          </motion.button>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {activeProducts.slice(0, 8).map((product: Product) => {
            const s = catStyle(product.category)
            return (
              <motion.div
                key={product.id}
                variants={fadeUp}
                whileHover={{ y: -4, transition: { duration: 0.15 } }}
                onClick={() => navigate(`/products/${product.id}`)}
                className="bg-surface-700 rounded-2xl border border-white/8 hover:border-brand-blue/40 overflow-hidden cursor-pointer group transition-all duration-200 flex flex-col"
              >
                {/* Image area */}
                <div className={`relative h-48 ${s.bg} flex items-center justify-center overflow-hidden`}>
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <Battery size={48} className={`${s.icon} opacity-30`} />
                  )}
                  {/* Category badge top-left */}
                  <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${s.bg} ${s.text} border border-current/20`}>
                    {product.category ?? 'Component'}
                  </span>
                  {/* Out of stock overlay */}
                  {product.stockQuantity <= 0 && (
                    <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                      <span className="text-xs text-brand-white font-bold uppercase bg-red-500 px-3 py-1 rounded-full">
                        Out of stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-white text-sm leading-snug line-clamp-2 group-hover:text-brand-lime transition-colors mb-1">
                    {product.name}
                  </h3>
                  {product.description && (
                    <p className="text-xs text-white/40 line-clamp-2 leading-relaxed mb-3">
                      {product.description}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-3 border-t border-white/5">
                    <p className="text-base font-black text-white">
                      {formatNaira(parseFloat(product.price))}
                    </p>
                    {product.stockQuantity > 0 ? (
                      <span className="flex items-center gap-1.5 text-[10px] text-white/40">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-lime" />
                        In stock
                      </span>
                    ) : null}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Real Homes Section ───────────────────────────────────────────────────────
// Shows the before/after emotional contrast: darkness vs comfort
function RealHomesSection() {
  return (
    <section className="bg-surface-800 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="mb-12"
        >
          <motion.p variants={fadeUp} className="section-label mb-3">What You're Buying</motion.p>
          <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white max-w-xl">
            Not Just Panels.
            <span className="text-brand-lime"> A Better Life.</span>
          </motion.h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: large hero image */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="relative rounded-2xl overflow-hidden h-[480px] group"
          >
            <img
              src={P.houseNight}
              alt="Home powered by solar at night"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="dark-overlay absolute inset-0 bg-gradient-to-t from-surface-900/90 to-transparent" />
            <div className="dark-overlay absolute bottom-6 left-6 right-6">
              <p className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-1">After Solar</p>
              <p className="text-white text-xl font-black leading-snug">
                Your home stays lit<br />while the street goes dark.
              </p>
            </div>
          </motion.div>

          {/* Right: stacked smaller images */}
          <div className="flex flex-col gap-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="relative rounded-2xl overflow-hidden h-[220px] group"
            >
              <img
                src={P.womanRelaxing}
                alt="Woman relaxing at home powered by solar"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
              />
              <div className="dark-overlay absolute inset-0 bg-gradient-to-t from-surface-900/85 to-transparent" />
              <div className="dark-overlay absolute bottom-4 left-5">
                <p className="text-brand-lime text-xs font-semibold uppercase tracking-wider mb-0.5">24/7 Power</p>
                <p className="text-white font-bold">AC on. Fridge running. No generator noise.</p>
              </div>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="relative rounded-2xl overflow-hidden h-[220px] group"
            >
              <img
                src={P.homeInterior}
                alt="Comfortable home interior powered by solar"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="dark-overlay absolute inset-0 bg-gradient-to-t from-surface-900/85 to-transparent" />
              <div className="dark-overlay absolute bottom-4 left-5">
                <p className="text-brand-lime text-xs font-semibold uppercase tracking-wider mb-0.5">Save Monthly</p>
                <p className="text-white font-bold">Cut your NEPA &amp; gen fuel bills to zero.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Installation Gallery ─────────────────────────────────────────────────────
function GallerySection() {
  const photos = [
    { src: P.engineerRoof,   label: 'On-site installation, Lagos' },
    { src: P.workerInstall,  label: 'Panel mounting — close detail' },
    { src: P.tropicalRoof,   label: 'Rooftop array, tropical build' },
    { src: P.commercialFarm, label: 'Commercial system, Abuja' },
    { src: P.panelCloseup,   label: 'Monocrystalline panel array' },
  ]

  return (
    <section className="bg-surface-900 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="mb-12"
        >
          <motion.p variants={fadeUp} className="section-label mb-3">Our Work</motion.p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white">
              Real Installations
            </motion.h2>
            <motion.p variants={fadeUp} className="text-white/40 max-w-xs text-sm">
              Every job completed by our certified engineers, on time.
            </motion.p>
          </div>
        </motion.div>

        {/* Banner + 4 grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="relative rounded-2xl overflow-hidden h-72 mb-4 group"
        >
          <img
            src={photos[0].src}
            alt={photos[0].label}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
          />
          <div className="dark-overlay absolute inset-0 bg-gradient-to-t from-surface-900/85 to-transparent" />
          <div className="dark-overlay absolute bottom-5 left-6">
            <span className="text-sm text-white font-semibold bg-surface-900/70 backdrop-blur px-3 py-1.5 rounded-lg">
              {photos[0].label}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {photos.slice(1).map((photo, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              className="relative rounded-2xl overflow-hidden h-48 group"
            >
              <img
                src={photo.src}
                alt={photo.label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="dark-overlay absolute inset-0 bg-gradient-to-t from-surface-900/85 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="dark-overlay absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="text-xs text-white bg-surface-900/70 backdrop-blur px-2 py-1 rounded-md">
                  {photo.label}
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    photo: P.manTraditional,
    name: 'Musa Abdullahi',
    location: 'Kano',
    pkg: 'Standard (With Panels)',
    text: "NEPA was giving us 2 hours a day. Since Electrify Naija installed our system, we haven't touched the generator once. The team was in and out in one day.",
  },
  {
    photo: P.womanHome,
    name: 'Adaeze Nwachukwu',
    location: 'Enugu',
    pkg: 'Pro (With Panels)',
    text: "I paid in 4 installments which made it very manageable. My electricity bill is now zero. The engineers were so professional — they cleaned up everything after.",
  },
  {
    photo: P.womanRelaxing,
    name: 'Funmi Adeyemi',
    location: 'Lagos, Lekki',
    pkg: 'Basic (Without Panels)',
    text: "I run a small salon. The 1.5kVA system keeps my dryers and fans running all day. Best investment I've made. My customers no longer have to reschedule because of light.",
  },
]

function TestimonialsSection() {
  return (
    <section className="bg-surface-800 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="text-center mb-14"
        >
          <motion.p variants={fadeUp} className="section-label mb-3">Customer Stories</motion.p>
          <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white">
            Real People. Real Results.
          </motion.h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {TESTIMONIALS.map((t) => (
            <motion.div
              key={t.name}
              variants={fadeUp}
              className="bg-surface-700 rounded-2xl overflow-hidden border border-white/5 flex flex-col"
            >
              {/* Photo strip */}
              <div className="h-48 overflow-hidden">
                <img
                  src={t.photo}
                  alt={t.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="p-6 flex flex-col gap-4 flex-1">
                <Quote size={20} className="text-brand-lime/40" />
                <p className="text-white/70 text-sm leading-relaxed flex-1">
                  "{t.text}"
                </p>
                <div className="pt-4 border-t border-white/5">
                  <p className="text-white font-bold text-sm">{t.name}</p>
                  <p className="text-xs text-white/40 mt-0.5">{t.location} · {t.pkg}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    {
      number: '01',
      src: P.womanHome,
      title: 'Choose Your Package',
      desc: "Pick a standard package or describe your appliances and we'll size a custom system for you.",
    },
    {
      number: '02',
      src: P.homeInterior,
      title: 'Secure Your Order',
      desc: 'Pay in full or put down 25% today. Remaining split over 3 monthly installments automatically.',
    },
    {
      number: '03',
      src: P.workerInstall,
      title: 'We Install & You Power Up',
      desc: 'Our certified engineers arrive within 48 hours and have your system running by end of day.',
    },
  ]

  return (
    <section id="how-it-works" className="bg-surface-900 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="text-center mb-16"
        >
          <motion.p variants={fadeUp} className="section-label mb-3">Process</motion.p>
          <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white">
            How It Works
          </motion.h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <motion.div
              key={step.number}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="group"
            >
              <div className="relative rounded-2xl overflow-hidden mb-5 h-56">
                <img
                  src={step.src}
                  alt={step.title}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="dark-overlay absolute inset-0 bg-gradient-to-t from-surface-900 via-transparent to-transparent" />
                <div className="absolute top-4 left-4">
                  <span className="text-5xl font-black text-white/10">{step.number}</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Trust row */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { icon: <Shield size={18} />,       text: '6-Month Warranty',    sub: 'Parts & labor covered' },
            { icon: <Clock size={18} />,         text: '48hr Installation',   sub: 'From order to power' },
            { icon: <CheckCircle2 size={18} />,  text: 'Certified Engineers', sub: 'Trained & insured' },
            { icon: <Star size={18} />,          text: '500+ Customers',      sub: 'Across Nigeria' },
          ].map((badge) => (
            <motion.div
              key={badge.text}
              variants={fadeUp}
              className="flex items-start gap-3 p-4 rounded-xl bg-surface-700 border border-white/5"
            >
              <span className="text-brand-blue mt-0.5 shrink-0">{badge.icon}</span>
              <div>
                <p className="text-sm font-semibold text-white">{badge.text}</p>
                <p className="text-xs text-white/40 mt-0.5">{badge.sub}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Brands Strip ─────────────────────────────────────────────────────────────
function BrandsSection() {
  const brands = ['Luminous', 'Felicity Solar', 'Victron Energy', 'Phocos', 'Jinko Solar', 'SRNE', 'Growatt']
  return (
    <section className="bg-surface-800 border-y border-white/5 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center text-xs font-semibold text-white/20 uppercase tracking-widest mb-7">
          Trusted equipment we install
        </p>
        <div className="flex flex-wrap justify-center items-center gap-x-10 gap-y-4">
          {brands.map((brand) => (
            <span
              key={brand}
              className="text-white/25 font-bold text-sm md:text-base hover:text-white/50 transition-colors cursor-default tracking-wide"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Consultation ─────────────────────────────────────────────────────────────
function ConsultationSection() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', time: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Full name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.date) e.date = 'Preferred date is required'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length > 0) { setErrors(e2); return }
    setSubmitting(true)
    try {
      const requestedDate = form.time
        ? new Date(`${form.date}T${form.time}`).toISOString()
        : new Date(form.date).toISOString()
      await consultationsApi.create({
        requestedDate,
        preferredTime: form.time || undefined,
        customerName: form.name,
        customerEmail: form.email,
        customerPhone: form.phone || undefined,
        notes: form.message || undefined,
      })
      setSubmitted(true)
    } catch {
      // error handled by axios interceptor toast
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <section id="consultation" className="bg-surface-900 py-24">
        <div className="max-w-xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface-700 rounded-3xl p-10 border border-brand-lime/20"
          >
            <div className="w-20 h-20 bg-brand-lime/10 rounded-full flex items-center justify-center mx-auto mb-6 text-brand-lime">
              <CheckCircle2 size={40} />
            </div>
            <h3 className="text-3xl font-black text-white mb-4">Request Sent!</h3>
            <p className="text-white/60 mb-8 leading-relaxed">
              Thanks for booking a consultation. Our team will review your details and 
              contact you within 2 hours to confirm your site visit.
            </p>
            <Button size="lg" onClick={() => setSubmitted(false)}>
              Done
            </Button>
          </motion.div>
        </div>
      </section>
    )
  }

  return (
    <section id="consultation" className="bg-surface-900 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.p variants={fadeUp} className="section-label mb-3">Free Consultation</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white mb-6">
              Not Sure Which
              <br />
              <span className="text-brand-lime">Package Fits?</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-white/50 leading-relaxed mb-8">
              Our engineers will visit your site, assess your load, and recommend
              the right system — free, no commitment required.
            </motion.p>

            {/* Engineer photo */}
            <motion.div variants={fadeUp} className="rounded-2xl overflow-hidden mb-6 h-56 relative group">
              <img
                src={P.engineerRoof}
                alt="Solar engineer at work"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <p className="text-xs text-white/60 font-semibold">Our team — on your roof, on time.</p>
              </div>
            </motion.div>

            <motion.div variants={stagger} className="space-y-3">
              {[
                { icon: <CalendarCheck size={15} />, text: 'Free on-site assessment, no hidden costs' },
                { icon: <Shield size={15} />,        text: 'No commitment required until you sign off' },
                { icon: <Phone size={15} />,         text: 'Response within 2 hours on business days' },
              ].map((item) => (
                <motion.div key={item.text} variants={fadeUp} className="flex items-center gap-3 text-white/60">
                  <span className="text-brand-lime shrink-0">{item.icon}</span>
                  <span className="text-sm">{item.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="bg-surface-700 rounded-2xl p-8 border border-white/5"
          >
            <h3 className="text-xl font-bold text-white mb-6">Book Free Assessment</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Full Name"
                    placeholder="Chidi Okonkwo"
                    value={form.name}
                    onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors((p) => ({ ...p, name: '' })) }}
                  />
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <Input
                    label="Email"
                    type="email"
                    placeholder="chidi@example.com"
                    value={form.email}
                    onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors((p) => ({ ...p, email: '' })) }}
                  />
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </div>
              </div>
              <Input
                label="Phone Number"
                placeholder="+234 800 000 0000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Preferred Date"
                    type="date"
                    value={form.date}
                    onChange={(e) => { setForm({ ...form, date: e.target.value }); setErrors((p) => ({ ...p, date: '' })) }}
                  />
                  {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date}</p>}
                </div>
                <Input
                  label="Preferred Time"
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                />
              </div>
              <Textarea
                label="Describe your needs"
                placeholder="Number of rooms, appliances, location, how much you spend on fuel monthly..."
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <Button type="submit" variant="primary" size="lg" className="w-full" loading={submitting}>
                <CalendarCheck size={18} />
                Book Free Consultation
              </Button>
              <p className="text-center text-xs text-white/30">
                No account needed — we'll reach out to confirm your booking.
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <CoverageStrip />
      <PackagesSection />
      <ProductsSection />
      <RealHomesSection />
      <GallerySection />
      <BrandsSection />
      <TestimonialsSection />
      <HowItWorks />
      <ConsultationSection />
      <Footer />
    </div>
  )
}
