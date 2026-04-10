import { useParams, Link, useNavigate } from 'react-router-dom'
import { CheckoutGate } from '../components/ui/CheckoutGate'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Package, ArrowLeft, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { productsApi, type Product } from '../lib/api'
import { formatNaira, formatDate } from '../lib/utils'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ['product', id],
    queryFn: () => productsApi.get(id!).then((r) => r.data.product),
    enabled: !!id,
  })


  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/50 mb-4">Product not found.</p>
          <Link to="/products" className="text-brand-blue hover:underline">Back to products</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-20">
        <Link to="/products" className="inline-flex items-center gap-2 text-white/40 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> All Products
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Image */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            {product.imageUrl ? (
              <div className="rounded-2xl overflow-hidden h-80">
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="h-80 bg-surface-700 rounded-2xl border border-white/10 flex items-center justify-center">
                <Package size={64} className="text-white/10" />
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            {product.category && (
              <span className="text-xs font-bold text-brand-lime uppercase tracking-widest mb-3 block">{product.category}</span>
            )}
            <h1 className="text-3xl font-black text-white mb-3">{product.name}</h1>
            {product.description && (
              <p className="text-white/50 leading-relaxed mb-6">{product.description}</p>
            )}

            <div className="bg-surface-700 rounded-2xl p-5 border border-white/5 mb-5">
              <p className="text-4xl font-black text-white mb-1">{formatNaira(parseFloat(product.price))}</p>
              <div className={`inline-flex items-center gap-1.5 text-xs font-semibold mt-2 px-2.5 py-1 rounded-full ${
                product.stockQuantity > 0 ? 'bg-brand-lime/10 text-brand-lime' : 'bg-red-500/10 text-red-400'
              }`}>
                {product.stockQuantity > 0
                  ? <><CheckCircle2 size={12} /> {product.stockQuantity} units in stock</>
                  : <><AlertCircle size={12} /> Out of stock</>
                }
              </div>
            </div>

            <CheckoutGate checkoutUrl={`/checkout?productId=${product.id}`}>
              {(trigger) => (
                <Button size="lg" className="w-full mb-6" onClick={trigger} disabled={product.stockQuantity <= 0}>
                  <Package size={18} />
                  Order This Item
                  <ChevronRight size={16} />
                </Button>
              )}
            </CheckoutGate>

            <div className="grid grid-cols-2 gap-3 mb-8">
              <p>Product ID: <span className="font-mono">{product.id.slice(0, 8)}&hellip;</span></p>
              <p>Added: {formatDate(product.createdAt)}</p>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-brand-blue/5 border border-brand-blue/10">
              <p className="text-sm text-white/60">
                Need a setup tailored for your specific appliances?
              </p>
              <button
                onClick={() => navigate('/dashboard/custom-quote')}
                className="text-brand-blue text-sm font-semibold hover:underline mt-2 inline-block"
              >
                Request a custom system &rarr;
              </button>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
