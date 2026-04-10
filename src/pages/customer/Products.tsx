import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Battery, ChevronRight } from 'lucide-react'
import { productsApi, type Product } from '../../lib/api'
import { formatNaira } from '../../lib/utils'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
}

export default function CustomerProducts() {
  const navigate = useNavigate()
  
  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => productsApi.list().then((r) => r.data.products),
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const activeProducts = products?.filter((p: Product) => p.isActive) ?? []

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">Shop Components</h1>
        <p className="text-sm text-white/50 mt-1">
          Purchase batteries, panels, and inverters separately.
        </p>
      </div>

      {activeProducts.length === 0 ? (
        <div className="text-center py-16 bg-surface-700/50 rounded-2xl border border-white/5">
          <Battery size={48} className="mx-auto text-white/10 mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">No products available</h3>
          <p className="text-sm text-white/40">Check back later for individual components.</p>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          {activeProducts.map((product: Product) => (
            <motion.div
              key={product.id}
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-surface-700 rounded-2xl border border-white/10 hover:border-white/25 overflow-hidden flex flex-col cursor-pointer transition-all duration-300 group"
              onClick={() => navigate(`/product/${product.id}`)}
            >
              <div className="h-44 bg-surface-600 relative overflow-hidden flex items-center justify-center">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <Battery className="text-white/20" size={40} />
                )}
                {product.stockQuantity <= 0 && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white font-bold text-sm uppercase tracking-wide bg-red-500/80 px-3 py-1 rounded-full backdrop-blur">
                      Out of stock
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5 flex flex-col gap-2 flex-1">
                <span className="text-[10px] font-bold text-brand-lime uppercase tracking-widest">
                  {product.category ?? 'Component'}
                </span>
                <h3 className="font-bold text-white leading-tight">{product.name}</h3>
                <p className="text-xl font-black text-white mt-auto pt-2">
                  {formatNaira(parseFloat(product.price))}
                </p>
                <div className="mt-2 text-xs text-brand-blue flex items-center gap-1 font-semibold group-hover:text-white transition-colors">
                  View Details <ChevronRight size={14} />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
