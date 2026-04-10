import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Calendar, Clock, Plus } from 'lucide-react'
import { consultationsApi, type Consultation } from '../../lib/api'
import { formatDate } from '../../lib/utils'
import { StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

export default function Consultations() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<{ date?: string }>({})

  const { data, isLoading } = useQuery({
    queryKey: ['consultations'],
    queryFn: () => consultationsApi.list().then((r) => r.data.consultations),
  })

  const mutation = useMutation({
    mutationFn: () => {
      const requestedDate = time
        ? new Date(`${date}T${time}`).toISOString()
        : new Date(date).toISOString()
      return consultationsApi.create({
        requestedDate,
        preferredTime: time || undefined,
        notes: notes || undefined,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['consultations'] })
      setShowForm(false)
      setDate('')
      setTime('')
      setNotes('')
      setErrors({})
    },
  })

  const handleSubmit = () => {
    if (!date) { setErrors({ date: 'Please select a date' }); return }
    setErrors({})
    mutation.mutate()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white">Consultations</h1>
          <p className="text-white/40 text-sm mt-1">Book a free on-site assessment.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} variant="primary" size="sm">
          <Plus size={16} /> Book Consultation
        </Button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-700 rounded-2xl p-6 border border-brand-blue/20 mb-6"
        >
          <h2 className="font-bold text-white mb-4">Schedule a Consultation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <Input
                label="Preferred Date"
                type="date"
                value={date}
                onChange={(e) => { setDate(e.target.value); setErrors({}) }}
              />
              {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date}</p>}
            </div>
            <Input
              label="Preferred Time (optional)"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-xs font-semibold text-white/50 mb-1.5 uppercase tracking-wider">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tell us about your setup, number of rooms, appliances..."
              rows={2}
              className="w-full bg-surface-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-blue/50 transition-colors resize-none"
            />
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSubmit} loading={mutation.isPending}>
              Confirm Booking
            </Button>
            <Button variant="ghost" onClick={() => { setShowForm(false); setErrors({}) }}>Cancel</Button>
          </div>
        </motion.div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !data?.length ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue mb-4">
            <Calendar size={28} />
          </div>
          <h3 className="font-semibold text-white mb-2">No consultations booked</h3>
          <p className="text-white/40 text-sm">Book a free on-site assessment with our solar experts.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {(data as Consultation[]).map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-surface-700 rounded-2xl p-5 border border-white/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue">
                  <Calendar size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{formatDate(c.requestedDate)}</p>
                  {c.preferredTime && (
                    <p className="text-xs text-white/40 mt-0.5 flex items-center gap-1">
                      <Clock size={10} /> {c.preferredTime}
                    </p>
                  )}
                  {c.adminNotes && <p className="text-xs text-white/40 mt-0.5">{c.adminNotes}</p>}
                </div>
              </div>
              <StatusBadge status={c.status} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
