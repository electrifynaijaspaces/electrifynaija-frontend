import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Copy, Check, X, FileText, Trash2, AlertCircle,
  User, MapPin, Package, ExternalLink, Receipt, ShoppingBag,
} from 'lucide-react'
import { invoicesApi, type Invoice, type InvoiceItem, type CreateInvoiceInput } from '../../lib/api'
import { formatNaira, formatDate } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'

const statusVariant: Record<string, 'yellow' | 'lime' | 'red'> = {
  PENDING: 'yellow',
  PAID: 'lime',
  EXPIRED: 'red',
}

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara',
]

// ─── Invoice Detail Modal ─────────────────────────────────────────────────────
function InvoiceDetailModal({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}/invoice/${invoice.reference}`

  const copyLink = () => {
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const itemsTotal = invoice.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const deliveryFee = parseFloat(invoice.deliveryFee || '0')

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="relative bg-surface-800 rounded-2xl border border-white/10 w-full max-w-2xl my-8"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Receipt size={18} className="text-brand-blue" />
              <h2 className="text-lg font-black text-white">Invoice Details</h2>
              <Badge variant={statusVariant[invoice.status] ?? 'gray'}>{invoice.status}</Badge>
            </div>
            <p className="text-xs font-mono text-white/40">{invoice.reference}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all"
          >
            <X size={15} />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Customer */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <User size={13} className="text-white/30" />
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Customer</p>
            </div>
            <div className="bg-surface-700 rounded-xl p-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Name</p>
                <p className="text-sm font-semibold text-white">{invoice.customerName}</p>
              </div>
              <div>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Email</p>
                <p className="text-sm text-white">{invoice.customerEmail}</p>
              </div>
              {invoice.customerPhone && (
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Phone</p>
                  <p className="text-sm text-white">{invoice.customerPhone}</p>
                </div>
              )}
              <div>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Created</p>
                <p className="text-sm text-white">{formatDate(invoice.createdAt)}</p>
              </div>
              {invoice.expiresAt && (
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Expires</p>
                  <p className={`text-sm font-medium ${invoice.status === 'EXPIRED' ? 'text-red-400' : 'text-white'}`}>
                    {formatDate(invoice.expiresAt)}
                  </p>
                </div>
              )}
              {invoice.paidAt && (
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Paid At</p>
                  <p className="text-sm text-brand-lime font-medium">{formatDate(invoice.paidAt)}</p>
                </div>
              )}
            </div>
          </section>

          {/* Delivery */}
          {(invoice.address || invoice.state) && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <MapPin size={13} className="text-white/30" />
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Delivery Address</p>
              </div>
              <div className="bg-surface-700 rounded-xl p-4">
                <p className="text-sm text-white leading-relaxed">
                  {[invoice.address, invoice.state, invoice.country].filter(Boolean).join(', ')}
                </p>
              </div>
            </section>
          )}

          {/* Items */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Package size={13} className="text-white/30" />
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Line Items</p>
            </div>
            <div className="bg-surface-700 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-4 py-2.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Item</th>
                    <th className="text-center px-4 py-2.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider w-16">Qty</th>
                    <th className="text-right px-4 py-2.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Unit</th>
                    <th className="text-right px-4 py-2.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, i) => (
                    <tr key={i} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3 text-white">{item.name}</td>
                      <td className="px-4 py-3 text-center text-white/60">{item.quantity}</td>
                      <td className="px-4 py-3 text-right text-white/60">{formatNaira(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-white">{formatNaira(item.quantity * item.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-white/10 px-4 py-3 space-y-1.5">
                <div className="flex justify-between text-sm text-white/60">
                  <span>Subtotal</span>
                  <span>{formatNaira(itemsTotal)}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between text-sm text-white/60">
                    <span>Delivery Fee</span>
                    <span>{formatNaira(deliveryFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-white pt-1.5 border-t border-white/10">
                  <span>Total</span>
                  <span>{formatNaira(parseFloat(invoice.totalAmount))}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Notes */}
          {invoice.notes && (
            <section>
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Notes</p>
              <p className="text-sm text-white/60 bg-surface-700 rounded-xl px-4 py-3 leading-relaxed">{invoice.notes}</p>
            </section>
          )}

          {/* Associated order */}
          {invoice.orderId && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <ShoppingBag size={13} className="text-white/30" />
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Linked Order</p>
              </div>
              <div className="bg-brand-lime/5 border border-brand-lime/20 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/40">Order ID</p>
                  <p className="text-sm font-mono font-semibold text-white mt-0.5">#{invoice.orderId.slice(0, 8).toUpperCase()}</p>
                </div>
                <Badge variant="lime">PAID & ACTIVE</Badge>
              </div>
            </section>
          )}
        </div>

        {/* Footer: link + copy */}
        <div className="p-6 border-t border-white/10 flex items-center gap-3">
          <div className="flex-1 bg-surface-700 rounded-xl px-3 py-2.5 flex items-center gap-2 min-w-0">
            <ExternalLink size={12} className="text-white/30 shrink-0" />
            <a href={link} target="_blank" rel="noreferrer" className="text-xs text-white/50 hover:text-brand-blue transition-colors truncate font-mono">
              {link}
            </a>
          </div>
          <Button size="sm" variant="outline" onClick={copyLink}>
            {copied ? <><Check size={13} className="text-brand-lime" /> Copied</> : <><Copy size={13} /> Copy Link</>}
          </Button>
          <Button size="sm" variant="ghost" onClick={onClose}>Close</Button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Create Invoice Modal ─────────────────────────────────────────────────────
function CreateInvoiceModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const [error, setError] = useState('')
  const [form, setForm] = useState<Omit<CreateInvoiceInput, 'items'>>({
    customerEmail: '',
    customerName: '',
    customerPhone: '',
    address: '',
    state: '',
    country: 'Nigeria',
    notes: '',
    expiresInDays: 30,
    deliveryFee: 0,
  })
  const [items, setItems] = useState<InvoiceItem[]>([{ name: '', quantity: 1, unitPrice: 0 }])

  const addItem = () => setItems(prev => [...prev, { name: '', quantity: 1, unitPrice: 0 }])
  const removeItem = (i: number) => setItems(prev => prev.filter((_, idx) => idx !== i))
  const updateItem = (i: number, field: keyof InvoiceItem, value: string | number) =>
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item))

  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0) + (form.deliveryFee || 0)

  const mutation = useMutation({
    mutationFn: () => invoicesApi.create({ ...form, items }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-invoices'] })
      onClose()
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? 'Failed to create invoice.')
    },
  })

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="relative bg-surface-800 rounded-2xl border border-white/10 w-full max-w-2xl p-6 my-8"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-white">Create Invoice Link</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all">
            <X size={15} />
          </button>
        </div>

        {/* Customer */}
        <div className="mb-5">
          <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Customer Details</p>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Customer Name" placeholder="Chidi Okonkwo" value={form.customerName} onChange={e => setForm(p => ({ ...p, customerName: e.target.value }))} required />
            <Input label="Email" type="email" placeholder="chidi@example.com" value={form.customerEmail} onChange={e => setForm(p => ({ ...p, customerEmail: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <Input label="Phone (optional)" placeholder="+234..." value={form.customerPhone ?? ''} onChange={e => setForm(p => ({ ...p, customerPhone: e.target.value }))} />
            <Input label="Expires in (days)" type="number" placeholder="30" value={form.expiresInDays?.toString() ?? '30'} onChange={e => setForm(p => ({ ...p, expiresInDays: parseInt(e.target.value) || 30 }))} />
          </div>
          <div className="mt-3">
            <Input label="Delivery Fee (&#8358;)" type="number" placeholder="0" value={form.deliveryFee?.toString() ?? '0'} onChange={e => setForm(p => ({ ...p, deliveryFee: parseFloat(e.target.value) || 0 }))} />
          </div>

          <p className="text-xs text-white/40 uppercase tracking-wider mb-3 mt-5">Delivery Details</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5 ml-1">State</label>
              <select
                className="w-full bg-surface-900 border border-white/10 rounded-xl p-3 text-white focus:border-brand-blue outline-none transition-all text-sm"
                value={form.state}
                onChange={e => setForm(p => ({ ...p, state: e.target.value }))}
              >
                <option value="">Select a state</option>
                {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <Input label="Country" value={form.country || 'Nigeria'} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} />
          </div>
          <div className="mt-3">
            <Input label="Full Delivery Address" placeholder="123 Example St, City" value={form.address || ''} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} />
          </div>
        </div>

        {/* Items */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-white/40 uppercase tracking-wider">Line Items</p>
            <button onClick={addItem} className="text-xs text-brand-blue hover:text-brand-lime transition-colors flex items-center gap-1">
              <Plus size={12} /> Add item
            </button>
          </div>
          <div className="space-y-2">
            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-[1fr_80px_100px_auto] gap-2 items-end">
                <Input label={i === 0 ? 'Item' : ''} placeholder="Item name" value={item.name} onChange={e => updateItem(i, 'name', e.target.value)} />
                <Input label={i === 0 ? 'Qty' : ''} type="number" placeholder="1" value={item.quantity.toString()} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value) || 1)} />
                <Input label={i === 0 ? 'Unit Price (&#8358;)' : ''} type="number" placeholder="0" value={item.unitPrice.toString()} onChange={e => updateItem(i, 'unitPrice', parseFloat(e.target.value) || 0)} />
                <button onClick={() => removeItem(i)} disabled={items.length === 1} className="mb-0.5 w-8 h-9 rounded-lg bg-white/5 hover:bg-red-500/20 flex items-center justify-center text-white/30 hover:text-red-400 transition-all disabled:opacity-30">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-3 pt-3 border-t border-white/10">
            <div className="text-right">
              <p className="text-xs text-white/40">Total</p>
              <p className="text-2xl font-black text-white">{formatNaira(total)}</p>
            </div>
          </div>
        </div>

        <Textarea label="Notes (optional)" placeholder="Payment terms, project details..." rows={2} value={form.notes ?? ''} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />

        {error && (
          <p className="mt-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 flex items-center gap-2">
            <AlertCircle size={14} />{error}
          </p>
        )}

        <div className="flex gap-2 mt-5">
          <Button
            onClick={() => mutation.mutate()}
            loading={mutation.isPending}
            className="flex-1"
            disabled={!form.customerEmail || !form.customerName || items.some(i => !i.name || i.unitPrice <= 0)}
          >
            <FileText size={16} /> Generate Invoice Link
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminInvoices() {
  const [showCreate, setShowCreate] = useState(false)
  const [detailInvoice, setDetailInvoice] = useState<Invoice | null>(null)

  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ['admin-invoices'],
    queryFn: () => invoicesApi.list().then((r) => r.data.invoices),
  })

  const stats = {
    total: invoices.length,
    paid: invoices.filter(i => i.status === 'PAID').length,
    pending: invoices.filter(i => i.status === 'PENDING').length,
    revenue: invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + parseFloat(i.totalAmount), 0),
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white">Invoice Links</h1>
          <p className="text-white/40 text-sm mt-1">Create shareable payment links for customers.</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus size={16} /> Create Invoice
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Invoices', value: stats.total },
          { label: 'Paid', value: stats.paid },
          { label: 'Pending', value: stats.pending },
          { label: 'Revenue Collected', value: formatNaira(stats.revenue) },
        ].map(stat => (
          <div key={stat.label} className="bg-surface-700 rounded-2xl p-4 border border-white/5">
            <p className="text-2xl font-black text-white">{stat.value}</p>
            <p className="text-xs text-white/40 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-surface-700 rounded-xl animate-pulse" />)}
        </div>
      ) : invoices.length === 0 ? (
        <div className="text-center py-24">
          <FileText size={40} className="text-white/10 mx-auto mb-4" />
          <p className="text-white/30">No invoices yet. Create your first invoice link.</p>
        </div>
      ) : (
        <div className="bg-surface-700 rounded-2xl border border-white/5 overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 py-3 border-b border-white/5 text-xs font-semibold text-white/30 uppercase tracking-wider">
            <span>Customer</span>
            <span>Amount</span>
            <span>Status</span>
            <span></span>
          </div>
          {invoices.map((invoice) => (
            <div
              key={invoice.id}
              className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 py-4 items-center border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{invoice.customerName}</p>
                <p className="text-xs text-white/40 truncate">{invoice.customerEmail} · {formatDate(invoice.createdAt)}</p>
              </div>
              <p className="text-sm font-bold text-white">{formatNaira(parseFloat(invoice.totalAmount))}</p>
              <Badge variant={statusVariant[invoice.status] ?? 'gray'}>{invoice.status}</Badge>
              <Button size="sm" variant="outline" onClick={() => setDetailInvoice(invoice)}>
                View Details
              </Button>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showCreate && <CreateInvoiceModal onClose={() => setShowCreate(false)} />}
        {detailInvoice && <InvoiceDetailModal invoice={detailInvoice} onClose={() => setDetailInvoice(null)} />}
      </AnimatePresence>
    </div>
  )
}
