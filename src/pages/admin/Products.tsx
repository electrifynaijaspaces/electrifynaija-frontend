import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit2, Package, ToggleLeft, ToggleRight, X, AlertCircle, ImagePlus, Loader2 } from 'lucide-react'
import { productsApi, uploadApi, type Product } from '../../lib/api'
import { formatNaira, formatDate } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Input'

interface ProductForm {
  name: string
  description: string
  category: string
  price: string
  stockQuantity: string
  imageUrl: string
}

const empty: ProductForm = { name: '', description: '', category: '', price: '', stockQuantity: '0', imageUrl: '' }

function ProductModal({
  product,
  onClose,
  onSave,
  saving,
  error,
}: {
  product?: Product
  onClose: () => void
  onSave: (data: ProductForm) => void
  saving: boolean
  error: string
}) {
  const [form, setForm] = useState<ProductForm>(
    product
      ? {
          name: product.name,
          description: product.description ?? '',
          category: product.category ?? '',
          price: product.price,
          stockQuantity: product.stockQuantity.toString(),
          imageUrl: product.imageUrl ?? '',
        }
      : empty
  )
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const set = (k: keyof ProductForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }))

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadError('')
    setUploading(true)
    try {
      const res = await uploadApi.image(file)
      setForm(prev => ({ ...prev, imageUrl: res.data.url }))
    } catch {
      setUploadError('Image upload failed. Try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="relative bg-surface-800 rounded-2xl border border-white/10 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-white">{product ? 'Edit Product' : 'Add Product'}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all">
            <X size={15} />
          </button>
        </div>

        <div className="space-y-4">
          <Input label="Product Name" placeholder="e.g. 200Ah Lithium Battery" value={form.name} onChange={set('name')} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Category" placeholder="e.g. Battery" value={form.category} onChange={set('category')} />
            <Input label="Price (&#8358;)" type="number" placeholder="0" value={form.price} onChange={set('price')} required />
          </div>
          <Input label="Stock Quantity" type="number" placeholder="0" value={form.stockQuantity} onChange={set('stockQuantity')} required />

          {/* Image upload */}
          <div>
            <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Product Image</p>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            <div
              onClick={() => !uploading && fileRef.current?.click()}
              className={`relative flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-5 cursor-pointer transition-colors
                ${uploading ? 'border-brand-blue/30 cursor-wait' : 'border-white/10 hover:border-brand-blue/40'}`}
            >
              {form.imageUrl ? (
                <>
                  <img src={form.imageUrl} alt="preview" className="w-24 h-24 object-cover rounded-lg" />
                  <p className="text-xs text-white/40">Click to replace image</p>
                </>
              ) : uploading ? (
                <>
                  <Loader2 size={28} className="text-brand-blue animate-spin" />
                  <p className="text-xs text-white/40">Uploading…</p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
                    <ImagePlus size={22} className="text-white/30" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-white/60">Click to upload image</p>
                    <p className="text-xs text-white/30 mt-0.5">PNG, JPG, WEBP — max 5 MB</p>
                  </div>
                </>
              )}
            </div>
            {uploadError && <p className="text-red-400 text-xs mt-1">{uploadError}</p>}
          </div>

          <Textarea label="Description" placeholder="Full product description..." rows={3} value={form.description} onChange={set('description')} />
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 flex items-center gap-2">
            <AlertCircle size={14} />{error}
          </p>
        )}

        <div className="flex gap-2 mt-6">
          <Button onClick={() => onSave(form)} loading={saving || uploading} className="flex-1">
            {product ? 'Save Changes' : 'Add Product'}
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function AdminProducts() {
  const qc = useQueryClient()
  const [modal, setModal] = useState<{ open: boolean; product?: Product }>({ open: false })
  const [error, setError] = useState('')

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['admin-products'],
    queryFn: () => productsApi.list().then((r) => r.data.products),
  })

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-products'] })

  const createMutation = useMutation({
    mutationFn: (data: ProductForm) =>
      productsApi.create({
        name: data.name,
        description: data.description || undefined,
        category: data.category || undefined,
        price: parseFloat(data.price),
        stockQuantity: parseInt(data.stockQuantity),
        imageUrl: data.imageUrl || undefined,
      }),
    onSuccess: () => { invalidate(); setModal({ open: false }); setError('') },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? 'Failed to create product.')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProductForm }) =>
      productsApi.update(id, {
        name: data.name,
        description: data.description || undefined,
        category: data.category || undefined,
        price: parseFloat(data.price),
        stockQuantity: parseInt(data.stockQuantity),
        imageUrl: data.imageUrl || undefined,
      }),
    onSuccess: () => { invalidate(); setModal({ open: false }); setError('') },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? 'Failed to update product.')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      productsApi.update(id, { isActive }),
    onSuccess: invalidate,
  })

  const handleSave = (form: ProductForm) => {
    setError('')
    if (modal.product) {
      updateMutation.mutate({ id: modal.product.id, data: form })
    } else {
      createMutation.mutate(form)
    }
  }

  const saving = createMutation.isPending || updateMutation.isPending

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white">Products</h1>
          <p className="text-white/40 text-sm mt-1">Manage individual solar components and accessories.</p>
        </div>
        <Button onClick={() => { setError(''); setModal({ open: true }) }}>
          <Plus size={16} /> Add Product
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-surface-700 rounded-xl animate-pulse" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24">
          <Package size={40} className="text-white/10 mx-auto mb-4" />
          <p className="text-white/30">No products yet. Add your first product.</p>
        </div>
      ) : (
        <div className="bg-surface-700 rounded-2xl border border-white/5 overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-4 py-3 border-b border-white/5 text-xs font-semibold text-white/30 uppercase tracking-wider items-center">
            <span></span>
            <span>Product</span>
            <span className="text-right">Price</span>
            <span className="text-right">Stock</span>
            <span className="text-center">Status</span>
            <span></span>
          </div>
          <div className="divide-y divide-white/5">
            {products.map((product) => (
              <div key={product.id} className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-4 py-4 items-center">
                {/* Image thumbnail */}
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-600 flex items-center justify-center shrink-0">
                  {product.imageUrl
                    ? <img src={product.imageUrl} alt="" className="w-full h-full object-cover" />
                    : <Package size={16} className="text-white/20" />
                  }
                </div>
                {/* Name */}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{product.name}</p>
                  <p className="text-xs text-white/30">{product.category ?? 'Uncategorized'} &middot; Added {formatDate(product.createdAt)}</p>
                </div>
                {/* Price */}
                <p className="text-sm font-bold text-white text-right">{formatNaira(parseFloat(product.price))}</p>
                {/* Stock */}
                <div className="text-right">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    product.stockQuantity > 10 ? 'bg-brand-lime/10 text-brand-lime' :
                    product.stockQuantity > 0  ? 'bg-brand-yellow/10 text-brand-yellow' :
                    'bg-red-500/10 text-red-400'
                  }`}>
                    {product.stockQuantity} units
                  </span>
                </div>
                {/* Active toggle */}
                <button
                  onClick={() => toggleMutation.mutate({ id: product.id, isActive: !product.isActive })}
                  className={`transition-colors ${product.isActive ? 'text-brand-lime' : 'text-white/20 hover:text-white/40'}`}
                >
                  {product.isActive ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                </button>
                {/* Edit */}
                <button
                  onClick={() => { setError(''); setModal({ open: true, product }) }}
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all"
                >
                  <Edit2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <AnimatePresence>
        {modal.open && (
          <ProductModal
            product={modal.product}
            onClose={() => setModal({ open: false })}
            onSave={handleSave}
            saving={saving}
            error={error}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
