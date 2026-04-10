import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Package, Search, ChevronRight } from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { Button } from '../components/ui/Button'
import { productsApi, type Product } from '../lib/api'
import { formatNaira } from '../lib/utils'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

export default function ProductsPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('all')

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: () => productsApi.list().then((r) => r.data.products),
  })

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category).filter(Boolean) as string[]))]

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description ?? '').toLowerCase().includes(search.toLowerCase())
    const matchCategory = category === 'all' || p.category === category
    return matchSearch && matchCategory
  })

  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        <motion.div initial="hidden" animate="visible" className="mb-12">
          <motion.p variants={fadeUp} className="section-label mb-3">Products</motion.p>
          <motion.h1 variants={fadeUp} className="text-5xl font-black text-white mb-4">Solar Equipment</motion.h1>
          <motion.p variants={fadeUp} className="text-white/50 max-w-lg">
            Individual components available for purchase. All items come with manufacturer warranty.
          </motion.p>
        </motion.div>

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-surface-700 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-blue/50"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  category === cat ? 'bg-brand-blue text-white' : 'bg-surface-700 text-white/50 hover:text-white border border-white/10'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => <div key={i} className="h-64 bg-surface-700 rounded-2xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Package size={40} className="text-white/10 mx-auto mb-4" />
            <p className="text-white/30">No products found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-surface-700 rounded-2xl border border-white/10 overflow-hidden hover:border-white/20 transition-all duration-200 group"
              >
                {product.imageUrl ? (
                  <div className="h-40 overflow-hidden">
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                ) : (
                  <div className="h-40 bg-surface-600 flex items-center justify-center">
                    <Package size={36} className="text-white/10" />
                  </div>
                )}
                <div className="p-4">
                  {product.category && <p className="text-xs text-brand-lime font-semibold mb-1">{product.category}</p>}
                  <h3 className="font-bold text-white text-sm mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-xs text-white/40 line-clamp-2 mb-3">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <p className="font-black text-white">{formatNaira(parseFloat(product.price))}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${product.stockQuantity > 0 ? 'bg-brand-lime/10 text-brand-lime' : 'bg-red-500/10 text-red-400'}`}>
                      {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
                    </span>
                  </div>
                  <Link to={`/products/${product.id}`} className="block mt-3">
                    <Button variant="outline" size="sm" className="w-full">
                      View Details <ChevronRight size={13} />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
