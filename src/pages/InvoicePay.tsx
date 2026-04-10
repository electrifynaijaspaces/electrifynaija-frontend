import { useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { FileText, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react'
import { invoicesApi, type Invoice } from '../lib/api'
import { formatNaira, formatDate } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Navbar } from '../components/layout/Navbar'

export default function InvoicePay() {
  const { reference } = useParams<{ reference: string }>()

  const { data: invoice, isLoading, isError } = useQuery<Invoice>({
    queryKey: ['invoice', reference],
    queryFn: () => invoicesApi.get(reference!).then((r) => r.data.invoice),
    enabled: !!reference,
  })

  const mutation = useMutation({
    mutationFn: () =>
      invoicesApi.pay(reference!, `${window.location.origin}/payment/callback`),
    onSuccess: (res) => {
      window.location.href = res.data.authorizationUrl
    },
  })

  const statusConfig = {
    PENDING: { color: 'text-brand-yellow', bg: 'bg-brand-yellow/10 border-brand-yellow/20', label: 'Awaiting Payment', icon: <Clock size={14} /> },
    PAID:    { color: 'text-brand-lime',   bg: 'bg-brand-lime/10 border-brand-lime/20',     label: 'Paid',            icon: <CheckCircle2 size={14} /> },
    EXPIRED: { color: 'text-red-400',      bg: 'bg-red-500/10 border-red-500/20',            label: 'Expired',         icon: <XCircle size={14} /> },
  }

  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 pt-28 pb-20">
        {isLoading ? (
          <div className="flex justify-center py-24">
            <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
          </div>
        ) : isError || !invoice ? (
          <div className="text-center py-24">
            <AlertCircle size={36} className="text-red-400/50 mx-auto mb-4" />
            <p className="text-white/50">Invoice not found or invalid link.</p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue">
                  <FileText size={22} />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-white">Invoice</h1>
                  <p className="text-xs text-white/40 font-mono">{invoice.reference}</p>
                </div>
              </div>
              {invoice.status && (
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border ${statusConfig[invoice.status].bg} ${statusConfig[invoice.status].color}`}>
                  {statusConfig[invoice.status].icon}
                  {statusConfig[invoice.status].label}
                </span>
              )}
            </div>

            {/* Customer & Shipping */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div className="bg-surface-700 rounded-2xl p-5 border border-white/5">
                <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Bill To</p>
                <p className="font-bold text-white">{invoice.customerName}</p>
                <p className="text-sm text-white/50 mt-0.5">{invoice.customerEmail}</p>
                {invoice.customerPhone && <p className="text-sm text-white/50">{invoice.customerPhone}</p>}
              </div>

              {invoice.address && (
                <div className="bg-surface-800 rounded-2xl p-5 border border-brand-blue/10">
                  <p className="text-xs text-brand-blue uppercase tracking-wider mb-3 font-bold">Shipping Information</p>
                  <p className="text-sm text-white/80 leading-relaxed">
                    {invoice.address}<br />
                    {invoice.state}, {invoice.country}
                  </p>
                </div>
              )}
            </div>

            {/* Items */}
            <div className="bg-surface-700 rounded-2xl border border-white/5 mb-5 overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 grid grid-cols-[1fr_auto_auto] gap-4 text-xs text-white/30 uppercase tracking-wider">
                <span>Item</span>
                <span className="text-right">Qty</span>
                <span className="text-right">Amount</span>
              </div>
              {invoice.items.map((item, i) => (
                <div key={i} className="px-5 py-4 border-b border-white/5 last:border-0 grid grid-cols-[1fr_auto_auto] gap-4 items-start">
                  <div>
                    <p className="text-sm font-medium text-white">{item.name}</p>
                    {item.description && <p className="text-xs text-white/40 mt-0.5">{item.description}</p>}
                    <p className="text-xs text-white/30 mt-0.5">{formatNaira(item.unitPrice)} each</p>
                  </div>
                  <p className="text-sm text-white/60 text-right">{item.quantity}</p>
                  <p className="text-sm font-semibold text-white text-right">{formatNaira(item.quantity * item.unitPrice)}</p>
                </div>
              ))}
              {invoice.deliveryFee && parseFloat(invoice.deliveryFee) > 0 && (
                <div className="px-5 py-4 border-b border-white/5 bg-brand-blue/5 grid grid-cols-[1fr_auto_auto] gap-4 items-start">
                  <div>
                    <p className="text-sm font-medium text-white">Delivery Fee</p>
                  </div>
                  <p className="text-sm text-white/60 text-right">-</p>
                  <p className="text-sm font-semibold text-brand-blue text-right">{formatNaira(parseFloat(invoice.deliveryFee))}</p>
                </div>
              )}
              <div className="px-5 py-4 flex justify-between items-center bg-surface-600">
                <span className="font-bold text-white">Total</span>
                <span className="text-2xl font-black text-white">{formatNaira(parseFloat(invoice.totalAmount))}</span>
              </div>
            </div>

            {invoice.notes && (
              <div className="bg-surface-700 rounded-2xl p-4 border border-white/5 mb-5">
                <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Notes</p>
                <p className="text-sm text-white/60">{invoice.notes}</p>
              </div>
            )}

            {invoice.expiresAt && invoice.status === 'PENDING' && (
              <p className="text-xs text-white/30 text-center mb-5">
                Expires {formatDate(invoice.expiresAt)}
              </p>
            )}

            {invoice.status === 'PENDING' && (
              <Button
                size="lg"
                className="w-full"
                loading={mutation.isPending}
                onClick={() => mutation.mutate()}
              >
                Pay {formatNaira(parseFloat(invoice.totalAmount))} Now
              </Button>
            )}

            {invoice.status === 'PAID' && (
              <div className="text-center p-6 bg-brand-lime/5 border border-brand-lime/20 rounded-2xl">
                <CheckCircle2 size={32} className="text-brand-lime mx-auto mb-2" />
                <p className="font-bold text-white">Payment Complete</p>
                <p className="text-sm text-white/50 mt-1">Paid {invoice.paidAt ? formatDate(invoice.paidAt) : ''}</p>
              </div>
            )}

            {invoice.status === 'EXPIRED' && (
              <div className="text-center p-6 bg-red-500/5 border border-red-500/20 rounded-2xl">
                <XCircle size={32} className="text-red-400 mx-auto mb-2" />
                <p className="font-bold text-white">Invoice Expired</p>
                <p className="text-sm text-white/50 mt-1">Contact us for a new invoice.</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}
