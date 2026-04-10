import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, XCircle, ArrowRight, MapPin, Loader2 } from 'lucide-react'
import { paymentsApi } from '../lib/api'
import { Button } from '../components/ui/Button'

type State = 'verifying' | 'success' | 'failed'

interface VerifyResult {
  success: boolean
  orderId: string | null
  invoiceOrderId: string | null
  reference: string
}

export default function PaymentCallback() {
  const [searchParams] = useSearchParams()
  const reference = searchParams.get('reference') ?? searchParams.get('trxref')
  const [state, setState] = useState<State>(reference ? 'verifying' : 'failed')
  const [result, setResult] = useState<VerifyResult | null>(null)

  useEffect(() => {
    if (!reference) return
    paymentsApi.verify(reference)
      .then((res) => {
        if (res.data.success) {
          setResult(res.data)
          setState('success')
        } else {
          setState('failed')
        }
      })
      .catch(() => setState('failed'))
  }, [reference])

  const resolvedOrderId = result?.orderId ?? result?.invoiceOrderId
  const shortRef = resolvedOrderId ? `#${resolvedOrderId.slice(0, 8).toUpperCase()}` : reference ? `#${reference.slice(0, 12)}` : null

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full text-center"
      >
        {state === 'verifying' && (
          <>
            <div className="w-24 h-24 rounded-3xl bg-brand-blue/10 flex items-center justify-center text-brand-blue mx-auto mb-6">
              <Loader2 size={44} className="animate-spin" />
            </div>
            <h1 className="text-2xl font-black text-white mb-2">Verifying Payment&hellip;</h1>
            <p className="text-white/40">Please wait while we confirm your transaction.</p>
          </>
        )}

        {state === 'success' && (
          <>
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="w-24 h-24 rounded-3xl bg-brand-lime/10 flex items-center justify-center text-brand-lime mx-auto mb-6"
            >
              <CheckCircle2 size={44} />
            </motion.div>
            <h1 className="text-3xl font-black text-white mb-3">Payment Confirmed!</h1>
            <p className="text-white/50 mb-3">Your transaction was verified successfully.</p>

            {shortRef && (
              <div className="inline-flex items-center gap-2 bg-surface-700 border border-white/10 rounded-xl px-4 py-2 mb-8">
                <span className="text-xs text-white/40">Order Reference</span>
                <span className="font-mono font-bold text-white text-sm">{shortRef}</span>
              </div>
            )}

            <div className="space-y-3">
              <Link to={`/track-order${resolvedOrderId ? `?ref=${resolvedOrderId.slice(0, 8).toUpperCase()}` : shortRef ? `?ref=${shortRef.replace('#', '')}` : ''}`}>
                <Button size="lg" className="w-full">
                  <MapPin size={18} />
                  Track My Order
                  <ArrowRight size={16} />
                </Button>
              </Link>
              <Link to="/">
                <Button variant="outline" className="w-full">Back to Home</Button>
              </Link>
            </div>
            <p className="mt-6 text-xs text-white/30">
              Our team will contact you within 24 hours to schedule installation.
            </p>
          </>
        )}

        {state === 'failed' && (
          <>
            <div className="w-24 h-24 rounded-3xl bg-red-500/10 flex items-center justify-center text-red-400 mx-auto mb-6">
              <XCircle size={44} />
            </div>
            <h1 className="text-3xl font-black text-white mb-3">Payment Failed</h1>
            <p className="text-white/50 mb-8">
              We could not verify your transaction. No charge was made. Please try again.
            </p>
            <div className="space-y-3">
              <Link to="/#packages">
                <Button size="lg" className="w-full">Try Again <ArrowRight size={16} /></Button>
              </Link>
              <Link to="/">
                <Button variant="outline" className="w-full">Back to Home</Button>
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
