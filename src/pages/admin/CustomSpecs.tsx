import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Zap } from 'lucide-react'
import { adminApi, ordersApi } from '../../lib/api'
import { formatNaira, formatDate } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'

export default function AdminCustomSpecs() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<any | null>(null)
  const [adminPrice, setAdminPrice] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-custom-specs'],
    queryFn: () => adminApi.customSpecs().then((r) => r.data.customSpecs || []),
  })

  const mutation = useMutation({
    mutationFn: () => ordersApi.priceCustomSpec(selected!.id, parseFloat(adminPrice)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-custom-specs'] })
      setSelected(null)
    },
  })

  const filtered = data?.filter((c: any) =>
    c.id.includes(search) ||
    c.user?.email.toLowerCase().includes(search.toLowerCase())
  ) ?? []

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-white">Custom Specs</h1>
          <p className="text-white/40 text-sm mt-1">{data?.length ?? 0} submitted specs</p>
        </div>
        <div className="w-full sm:w-72">
          <Input placeholder="Search user or ID..." icon={<Search size={15} />} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((spec: any, i: number) => (
            <motion.div
              key={spec.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-surface-700 rounded-2xl p-5 border border-white/5 flex flex-col h-full"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Zap size={14} className="text-brand-lime" />
                    <Badge variant={spec.status === 'PRICED' ? 'lime' : 'yellow'}>
                      {spec.status || (spec.adminPrice ? 'PRICED' : 'AWAITING PRICE')}
                    </Badge>
                  </div>
                  <h3 className="font-bold text-white text-sm">
                    {spec.user?.firstName} {spec.user?.lastName}
                  </h3>
                  <p className="text-xs text-white/40">{spec.user?.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/40">{formatDate(spec.createdAt)}</p>
                  <p className="text-xs font-mono mt-1 text-white/20">#{spec.id.slice(0, 8)}</p>
                </div>
              </div>

              <div className="flex-1">
                <p className="text-xs text-white/60 mb-2">Estimated Load:</p>
                <p className="text-xl font-bold text-white mb-4">{spec.estimatedKw} kW</p>
                
                <p className="text-xs text-white/60 mb-2">Appliances:</p>
                <ul className="space-y-1 mb-4">
                  {Object.entries(spec.appliances || {}).map(([key, val]) => (
                    <li key={key} className="text-sm text-white flex justify-between">
                      <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="text-brand-lime font-mono">x{val as number}</span>
                    </li>
                  ))}
                </ul>

                {spec.notes && (
                  <div className="bg-white/5 p-3 rounded-lg text-xs text-white/60 italic mb-4">
                    "{spec.notes}"
                  </div>
                )}
              </div>

              <div className="mt-auto border-t border-white/5 pt-4">
                {spec.adminPrice ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-white/40">Quoted Price</p>
                      <p className="text-lg font-black text-brand-lime">{formatNaira(parseFloat(spec.adminPrice))}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => { setSelected(spec); setAdminPrice(spec.adminPrice) }}>
                      Update Price
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="primary"
                    className="w-full"
                    onClick={() => { setSelected(spec); setAdminPrice('') }}
                  >
                    Set Price Quote
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pricing Modal */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-6"
            >
              <div className="bg-surface-700 rounded-2xl p-6 w-full max-w-md border border-white/10">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-white">Set Spec Price</h2>
                  <button onClick={() => setSelected(null)} className="text-white/40 hover:text-white">
                    <X size={18} />
                  </button>
                </div>
                
                <div className="mb-4 bg-white/5 p-4 rounded-xl">
                  <p className="text-xs text-white/60 mb-1">Calculated Load</p>
                  <p className="text-lg font-bold text-white">{selected.estimatedKw} kW</p>
                </div>

                <div className="mb-6">
                  <Input
                    label="Admin Quote (₦)"
                    type="number"
                    placeholder="e.g. 1500000"
                    value={adminPrice}
                    onChange={(e) => setAdminPrice(e.target.value)}
                  />
                  <p className="text-xs text-brand-lime mt-2 font-medium">
                    {adminPrice ? formatNaira(parseFloat(adminPrice)) : 'Enter amount'}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="primary"
                    className="flex-1"
                    loading={mutation.isPending}
                    onClick={() => mutation.mutate()}
                    disabled={!adminPrice || parseFloat(adminPrice) <= 0}
                  >
                    Send Quote
                  </Button>
                  <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
