import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Minus, CheckCircle2, Clock, ArrowRight } from 'lucide-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ordersApi, type CustomSpec } from '../../lib/api'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { formatNaira, formatDate } from '../../lib/utils'

const APPLIANCES = [
  { key: 'lights', label: 'Lights / Bulbs', emoji: '💡', watts: 15 },
  { key: 'fans', label: 'Ceiling Fans', emoji: '🌀', watts: 75 },
  { key: 'tvs', label: 'Televisions', emoji: '📺', watts: 150 },
  { key: 'fridges', label: 'Refrigerators', emoji: '🧊', watts: 200 },
  { key: 'acs', label: 'Air Conditioners', emoji: '❄️', watts: 1500 },
  { key: 'laptops', label: 'Laptops', emoji: '💻', watts: 65 },
  { key: 'washing_machines', label: 'Washing Machines', emoji: '🫧', watts: 500 },
  { key: 'water_pumps', label: 'Water Pumps', emoji: '💧', watts: 750 },
]

export default function CustomBuilder() {
  const navigate = useNavigate()
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const { data: mySpecs, refetch: refetchSpecs } = useQuery<CustomSpec[]>({
    queryKey: ['my-custom-specs'],
    queryFn: () => ordersApi.listCustomSpecs().then((r) => r.data.customSpecs),
  })

  const adjust = (key: string, delta: number) =>
    setCounts((prev) => ({ ...prev, [key]: Math.max(0, (prev[key] ?? 0) + delta) }))

  const totalWatts = APPLIANCES.reduce((sum, a) => sum + (counts[a.key] ?? 0) * a.watts, 0)
  const estimatedKw = totalWatts / 1000

  const mutation = useMutation({
    mutationFn: () =>
      ordersApi.submitCustomSpec({
        appliances: counts,
        estimatedKw: parseFloat(estimatedKw.toFixed(2)),
        notes,
      }),
    onSuccess: () => {
      setSubmitted(true)
      refetchSpecs()
    },
  })

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.5 }}
          className="w-20 h-20 rounded-2xl bg-brand-lime/10 flex items-center justify-center text-brand-lime mb-6"
        >
          <CheckCircle2 size={36} />
        </motion.div>
        <h2 className="text-3xl font-black text-white mb-3">Quote Submitted!</h2>
        <p className="text-white/50 max-w-sm mb-6">
          Our team will review your appliance load and get back to you within 2 hours with a custom price.
        </p>
        <Button onClick={() => setSubmitted(false)} variant="outline">
          Submit Another
        </Button>
      </motion.div>
    )
  }

  const pricedSpecs = mySpecs?.filter((s) => s.adminPrice) ?? []
  const pendingSpecs = mySpecs?.filter((s) => !s.adminPrice) ?? []

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">Custom Quote Builder</h1>
        <p className="text-white/40 text-sm mt-1">
          Tell us your appliances and we'll size the perfect solar system for you.
        </p>
      </div>

      {/* Priced quotes ready for checkout */}
      {pricedSpecs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 space-y-3"
        >
          <h2 className="text-sm font-semibold text-brand-lime uppercase tracking-wider">
            Quotes Ready — Proceed to Checkout
          </h2>
          {pricedSpecs.map((spec) => (
            <div
              key={spec.id}
              className="bg-surface-700 border border-brand-lime/20 rounded-2xl p-4 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-white font-semibold text-sm">Custom System</p>
                <p className="text-xs text-white/40 mt-0.5">
                  {spec.estimatedKw ? `${spec.estimatedKw} kW estimated` : 'Custom load'} · Submitted {formatDate(spec.createdAt)}
                </p>
                <p className="text-brand-lime font-bold mt-1">{formatNaira(parseFloat(spec.adminPrice!))}</p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate(`/checkout?customSpecId=${spec.id}`)}
              >
                Checkout
                <ArrowRight size={14} />
              </Button>
            </div>
          ))}
        </motion.div>
      )}

      {/* Pending quotes */}
      {pendingSpecs.length > 0 && (
        <div className="mb-8 space-y-3">
          <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider">
            Pending Quotes
          </h2>
          {pendingSpecs.map((spec) => (
            <div
              key={spec.id}
              className="bg-surface-700 border border-white/5 rounded-2xl p-4 flex items-center gap-3"
            >
              <Clock size={16} className="text-brand-yellow shrink-0" />
              <div>
                <p className="text-white/70 text-sm font-medium">Custom System</p>
                <p className="text-xs text-white/30 mt-0.5">
                  {spec.estimatedKw ? `${spec.estimatedKw} kW estimated` : 'Custom load'} · Submitted {formatDate(spec.createdAt)}
                </p>
              </div>
              <span className="ml-auto text-xs text-brand-yellow bg-brand-yellow/10 px-2 py-0.5 rounded-full">
                Awaiting price
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appliances */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {APPLIANCES.map((app, i) => (
              <motion.div
                key={app.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`bg-surface-700 rounded-2xl p-4 border transition-all duration-200 ${
                  (counts[app.key] ?? 0) > 0 ? 'border-brand-blue/30 bg-brand-blue/5' : 'border-white/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{app.emoji}</span>
                    <div>
                      <p className="text-sm font-medium text-white">{app.label}</p>
                      <p className="text-xs text-white/30">{app.watts}W each</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => adjust(app.key, -1)}
                      className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-white font-bold text-sm">
                      {counts[app.key] ?? 0}
                    </span>
                    <button
                      onClick={() => adjust(app.key, 1)}
                      className="w-8 h-8 rounded-lg bg-brand-blue/20 hover:bg-brand-blue/30 flex items-center justify-center text-brand-blue transition-all"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <Input
            label="Additional notes"
            placeholder="Usage hours per day, location, special requirements..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <motion.div
            className="bg-surface-700 rounded-2xl p-6 border border-white/5 sticky top-6"
          >
            <h2 className="font-bold text-white mb-5">Load Summary</h2>

            <div className="space-y-3 mb-5">
              {APPLIANCES.filter((a) => (counts[a.key] ?? 0) > 0).map((app) => (
                <div key={app.key} className="flex items-center justify-between text-sm">
                  <span className="text-white/60">
                    {counts[app.key]}× {app.label}
                  </span>
                  <span className="text-white font-medium">
                    {((counts[app.key] ?? 0) * app.watts).toLocaleString()}W
                  </span>
                </div>
              ))}
              {Object.values(counts).every((v) => v === 0) && (
                <p className="text-white/30 text-sm text-center py-4">
                  Add appliances to see your load estimate.
                </p>
              )}
            </div>

            {estimatedKw > 0 && (
              <>
                <div className="border-t border-white/10 pt-4 mb-5">
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-sm">Total Load</span>
                    <span className="text-xl font-black text-white">{estimatedKw.toFixed(2)} kW</span>
                  </div>

                  {/* Visual meter */}
                  <div className="mt-3">
                    <div className="h-2 bg-surface-600 rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${Math.min((estimatedKw / 10) * 100, 100)}%` }}
                        className={`h-full rounded-full ${
                          estimatedKw < 3 ? 'bg-brand-lime' :
                          estimatedKw < 6 ? 'bg-brand-yellow' : 'bg-red-400'
                        }`}
                      />
                    </div>
                    <p className="text-xs text-white/30 mt-1">
                      {estimatedKw < 2 ? 'Basic setup will work' :
                       estimatedKw < 4 ? 'Standard system recommended' :
                       estimatedKw < 7 ? 'Pro system recommended' : 'Heavy duty — custom pricing'}
                    </p>
                  </div>
                </div>
              </>
            )}

            <Button
              className="w-full"
              variant="primary"
              loading={mutation.isPending}
              disabled={Object.values(counts).every((v) => v === 0)}
              onClick={() => mutation.mutate()}
            >
              Submit for Quote
            </Button>

            {mutation.isError && (
              <p className="text-xs text-red-400 text-center mt-2">Failed to submit. Try again.</p>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
