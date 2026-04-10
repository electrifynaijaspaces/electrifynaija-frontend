import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, X, Sun, Battery } from 'lucide-react'
import { adminApi, packagesApi, type Package } from '../../lib/api'
import { formatNaira } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'

const EMPTY = { name: '', description: '', capacityKw: '', supplierRate: '', sellingPrice: '' }

export default function AdminPackages() {
  const qc = useQueryClient()
  const [form, setForm] = useState<typeof EMPTY & { id?: string }>(EMPTY)
  const [showForm, setShowForm] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-packages'],
    queryFn: () => adminApi.packages().then((r) => r.data.packages as Package[]),
  })

  const createMutation = useMutation({
    mutationFn: () => packagesApi.create({
      ...form,
      capacityKw: parseFloat(form.capacityKw),
      supplierRate: parseFloat(form.supplierRate),
      sellingPrice: parseFloat(form.sellingPrice),
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-packages'] }); closeForm() },
  })

  const updateMutation = useMutation({
    mutationFn: () => packagesApi.update(form.id!, {
      ...form,
      capacityKw: parseFloat(form.capacityKw),
      supplierRate: parseFloat(form.supplierRate),
      sellingPrice: parseFloat(form.sellingPrice),
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-packages'] }); closeForm() },
  })

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => packagesApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-packages'] }),
  })

  const openEdit = (pkg: Package) => {
    setForm({
      id: pkg.id,
      name: pkg.name,
      description: pkg.description ?? '',
      capacityKw: pkg.capacityKw,
      supplierRate: pkg.supplierRate,
      sellingPrice: pkg.sellingPrice,
    })
    setShowForm(true)
  }

  const closeForm = () => { setForm(EMPTY); setShowForm(false) }
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [k]: e.target.value }))

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white">Packages</h1>
          <p className="text-white/40 text-sm mt-1">{data?.length ?? 0} packages</p>
        </div>
        <Button onClick={() => { setForm(EMPTY); setShowForm(true) }} variant="primary" size="sm">
          <Plus size={16} /> New Package
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {data?.map((pkg, i) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-surface-700 rounded-2xl p-5 border ${pkg.isActive ? 'border-white/5' : 'border-red-500/20 opacity-60'}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {pkg.name.includes('With Panels') ? <Sun size={14} className="text-brand-yellow" /> : <Battery size={14} className="text-brand-blue" />}
                    <Badge variant={pkg.isActive ? 'lime' : 'red'}>{pkg.isActive ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <h3 className="font-bold text-white text-sm">{pkg.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(pkg)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-brand-blue/20 flex items-center justify-center text-white/40 hover:text-brand-blue transition-all">
                    <Pencil size={13} />
                  </button>
                </div>
              </div>
              <p className="text-xl font-black text-white">{formatNaira(parseFloat(pkg.sellingPrice))}</p>
              <p className="text-xs text-white/30 mt-0.5">Cost: {formatNaira(parseFloat(pkg.supplierRate))} · {pkg.capacityKw}kW</p>
              <p className="text-xs text-white/40 mt-2 line-clamp-2">{pkg.description}</p>
              {pkg.isActive && (
                <button
                  onClick={() => deactivateMutation.mutate(pkg.id)}
                  className="mt-3 text-xs text-red-400/60 hover:text-red-400 transition-colors"
                >
                  Deactivate
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Form modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closeForm} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-6"
            >
              <div className="bg-surface-700 rounded-2xl p-6 w-full max-w-lg border border-white/10 overflow-y-auto max-h-[90vh]">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-white">{form.id ? 'Edit Package' : 'New Package'}</h2>
                  <button onClick={closeForm} className="text-white/40 hover:text-white"><X size={18} /></button>
                </div>
                <div className="space-y-4">
                  <Input label="Package Name" placeholder="Standard (With Panels)" value={form.name} onChange={set('name')} />
                  <Input label="Description" placeholder="Components list..." value={form.description} onChange={set('description')} />
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Capacity (kW)" type="number" placeholder="3.0" value={form.capacityKw} onChange={set('capacityKw')} />
                    <Input label="Supplier Rate (₦)" type="number" placeholder="1500000" value={form.supplierRate} onChange={set('supplierRate')} />
                    <Input label="Selling Price (₦)" type="number" placeholder="1950000" value={form.sellingPrice} onChange={set('sellingPrice')} />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="primary"
                      className="flex-1"
                      loading={createMutation.isPending || updateMutation.isPending}
                      onClick={() => form.id ? updateMutation.mutate() : createMutation.mutate()}
                    >
                      {form.id ? 'Save Changes' : 'Create Package'}
                    </Button>
                    <Button variant="outline" onClick={closeForm}>Cancel</Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
