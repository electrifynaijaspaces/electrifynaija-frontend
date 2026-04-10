import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ChevronDown, X } from 'lucide-react'
import { consultationsApi } from '../../lib/api'
import { formatDate } from '../../lib/utils'
import { StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

const STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELED']

export default function AdminConsultations() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<any | null>(null)
  const [newStatus, setNewStatus] = useState('')
  const [adminNotes, setAdminNotes] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-consultations'],
    queryFn: () => consultationsApi.listAll().then((r) => r.data.consultations || []),
  })

  const mutation = useMutation({
    mutationFn: () => consultationsApi.updateStatus(selected!.id, {
      status: newStatus,
      adminNotes: adminNotes || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-consultations'] })
      setSelected(null)
    },
  })

  const filtered = data?.filter((c: any) =>
    c.id.includes(search) ||
    c.user?.email.toLowerCase().includes(search.toLowerCase()) ||
    c.user?.firstName.toLowerCase().includes(search.toLowerCase())
  ) ?? []

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-white">Consultations</h1>
          <p className="text-white/40 text-sm mt-1">{data?.length ?? 0} total requests</p>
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
        <div className="bg-surface-700 rounded-2xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['ID', 'Customer', 'Requested Date', 'Status', 'Notes', 'Created At', ''].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-white/30 uppercase tracking-wider px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c: any, i: number) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-white/5 hover:bg-white/2 transition-colors"
                  >
                    <td className="px-5 py-4 font-mono text-xs text-white/40">#{c.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-5 py-4 text-sm text-white">
                      <div>{c.user?.firstName} {c.user?.lastName}</div>
                      <div className="text-xs text-white/40">{c.user?.email}</div>
                    </td>
                    <td className="px-5 py-4 text-sm text-white font-medium">{formatDate(c.requestedDate)}</td>
                    <td className="px-5 py-4"><StatusBadge status={c.status} /></td>
                    <td className="px-5 py-4 text-sm text-white/40 max-w-[150px] truncate">{c.adminNotes || '—'}</td>
                    <td className="px-5 py-4 text-sm text-white/40">{formatDate(c.createdAt)}</td>
                    <td className="px-5 py-4">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setSelected(c); setNewStatus(c.status); setAdminNotes(c.adminNotes || '') }}
                      >
                        Update <ChevronDown size={13} />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Update modal */}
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
                  <h2 className="font-bold text-white">Update Consultation</h2>
                  <button onClick={() => setSelected(null)} className="text-white/40 hover:text-white">
                    <X size={18} />
                  </button>
                </div>
                <p className="text-xs text-white/30 font-mono mb-4">#{selected.id.slice(0, 8).toUpperCase()}</p>

                <div className="space-y-3 mb-4">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => setNewStatus(s)}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm font-medium ${
                        newStatus === s
                          ? 'border-brand-blue/50 bg-brand-blue/10 text-white'
                          : 'border-white/10 text-white/50 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {s.charAt(0) + s.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>

                <div className="mb-4">
                  <Input
                    label="Admin Notes"
                    placeholder="E.g., Sent email with available times"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                  />
                </div>

                <div className="flex gap-3">
                  <Button variant="primary" className="flex-1" loading={mutation.isPending} onClick={() => mutation.mutate()}>
                    Save Changes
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
