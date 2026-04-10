import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Users, Search, X, ChevronRight, ShoppingBag, Phone,
  Mail, Calendar, TrendingUp, Clock, Package, Wrench, Send, CheckSquare, Square,
} from 'lucide-react'
import { toast } from 'sonner'
import { adminApi, type CustomerSummary, type CustomerDetail, type Order, type Contact } from '../../lib/api'
import { formatNaira, formatDate } from '../../lib/utils'
import { StatusBadge, Badge } from '../../components/ui/Badge'

// ─── Customer Detail Drawer ───────────────────────────────────────────────────
function CustomerDrawer({ customerId, onClose }: { customerId: string; onClose: () => void }) {
  const { data, isLoading } = useQuery<CustomerDetail>({
    queryKey: ['admin-customer', customerId],
    queryFn: () => adminApi.getCustomer(customerId).then((r) => r.data.customer),
  })

  const totalPaid = data?.orders?.reduce((sum, o) => {
    const paid = o.payments
      ?.filter((p) => p.status === 'SUCCESS')
      .reduce((s, p) => s + parseFloat(p.amount), 0) ?? 0
    return sum + paid
  }, 0) ?? 0

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.aside
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        className="absolute right-0 top-0 bottom-0 w-full max-w-xl bg-surface-900 border-l border-white/5 flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-blue/20 flex items-center justify-center text-brand-blue font-bold text-sm">
              {data ? `${data.firstName[0]}${data.lastName[0]}` : '…'}
            </div>
            <div>
              <h2 className="font-bold text-white">{data ? `${data.firstName} ${data.lastName}` : 'Loading…'}</h2>
              <p className="text-xs text-white/40">{data?.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all">
            <X size={15} />
          </button>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-7 h-7 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: <Mail size={14} />, label: 'Email', value: data.email },
                { icon: <Phone size={14} />, label: 'Phone', value: data.phone ?? '—' },
                { icon: <Calendar size={14} />, label: 'Member since', value: formatDate(data.createdAt) },
                { icon: <TrendingUp size={14} />, label: 'Total paid', value: formatNaira(totalPaid) },
              ].map((item) => (
                <div key={item.label} className="bg-surface-700 rounded-xl p-3 border border-white/5">
                  <div className="flex items-center gap-1.5 text-white/40 mb-1">{item.icon}<span className="text-xs">{item.label}</span></div>
                  <p className="text-sm font-semibold text-white truncate">{item.value}</p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3 flex items-center gap-2">
                <ShoppingBag size={13} />Orders ({data.orders?.length ?? 0})
              </h3>
              {data.orders?.length === 0 ? (
                <p className="text-white/30 text-sm text-center py-6">No orders yet.</p>
              ) : (
                <div className="space-y-2">
                  {data.orders?.map((order) => <OrderRow key={order.id} order={order} />)}
                </div>
              )}
            </div>

            {(data.customSpecs?.length ?? 0) > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Wrench size={13} />Custom Quotes ({data.customSpecs.length})
                </h3>
                <div className="space-y-2">
                  {data.customSpecs.map((spec) => (
                    <div key={spec.id} className="bg-surface-700 rounded-xl p-3 border border-white/5 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white font-medium">{spec.estimatedKw ? `${spec.estimatedKw} kW system` : 'Custom system'}</p>
                        <p className="text-xs text-white/40 mt-0.5">{formatDate(spec.createdAt)}</p>
                      </div>
                      {spec.adminPrice ? <Badge variant="lime">{formatNaira(parseFloat(spec.adminPrice))}</Badge> : <Badge variant="yellow">Awaiting price</Badge>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </motion.aside>
    </motion.div>
  )
}

function OrderRow({ order }: { order: Order & { package?: { name: string }; payments?: { status: string; amount: string }[] } }) {
  const [open, setOpen] = useState(false)
  const paidAmount = order.payments?.filter((p) => p.status === 'SUCCESS').reduce((s, p) => s + parseFloat(p.amount), 0) ?? 0
  const totalAmount = parseFloat(order.totalAmount)

  return (
    <div className="bg-surface-700 rounded-xl border border-white/5 overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-2 text-left">
          <Package size={14} className="text-white/30 shrink-0" />
          <div>
            <p className="text-sm font-medium text-white">
              {order.package?.name?.replace(' (With Panels)', '').replace(' (Without Panels)', '') ?? 'Custom System'}
            </p>
            <p className="text-xs text-white/40">{formatDate(order.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={order.status} />
          <ChevronRight size={14} className={`text-white/30 transition-transform ${open ? 'rotate-90' : ''}`} />
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="px-3 pb-3 space-y-2 border-t border-white/5 pt-3">
              <div className="flex justify-between text-xs"><span className="text-white/40">Payment method</span><StatusBadge status={order.paymentMethod} /></div>
              <div className="flex justify-between text-xs"><span className="text-white/40">Order total</span><span className="text-white font-medium">{formatNaira(totalAmount)}</span></div>
              <div className="flex justify-between text-xs">
                <span className="text-white/40">Amount paid</span>
                <span className={paidAmount >= totalAmount ? 'text-brand-lime font-medium' : 'text-brand-yellow font-medium'}>{formatNaira(paidAmount)}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Promo Email Modal ────────────────────────────────────────────────────────
function PromoModal({ emails, onClose }: { emails: string[]; onClose: () => void }) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<{ subject?: string; message?: string }>({})

  const { mutate, isPending } = useMutation({
    mutationFn: () => adminApi.sendPromo({ emails, subject, message }),
    onSuccess: (res) => {
      toast.success(`Promo email sent to ${res.data.sent} contacts.`)
      onClose()
    },
  })

  const validate = () => {
    const e: typeof errors = {}
    if (!subject.trim()) e.subject = 'Subject is required'
    if (!message.trim()) e.message = 'Message is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="relative bg-surface-900 rounded-2xl border border-white/10 p-6 w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-bold text-white text-lg">Send Promo Email</h2>
            <p className="text-white/40 text-sm mt-0.5">To {emails.length} contact{emails.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all">
            <X size={15} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/50 mb-1.5 uppercase tracking-wider">Subject</label>
            <input
              value={subject}
              onChange={(e) => { setSubject(e.target.value); setErrors((p) => ({ ...p, subject: undefined })) }}
              placeholder="e.g. Special Offer on Solar Packages"
              className="w-full bg-surface-700 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-blue/50 transition-colors"
            />
            {errors.subject && <p className="text-red-400 text-xs mt-1">{errors.subject}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/50 mb-1.5 uppercase tracking-wider">Message</label>
            <textarea
              value={message}
              onChange={(e) => { setMessage(e.target.value); setErrors((p) => ({ ...p, message: undefined })) }}
              placeholder="Write your promotional message here…"
              rows={6}
              className="w-full bg-surface-700 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-blue/50 transition-colors resize-none"
            />
            {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message}</p>}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-sm text-white/60 hover:bg-white/5 transition-colors">Cancel</button>
          <button
            onClick={() => validate() && mutate()}
            disabled={isPending}
            className="flex-1 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:bg-brand-blue/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isPending ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={15} />}
            {isPending ? 'Sending…' : 'Send Email'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminCustomers() {
  const [tab, setTab] = useState<'registered' | 'contacts'>('registered')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set())
  const [showPromo, setShowPromo] = useState(false)

  const { data: customers = [], isLoading: loadingCustomers } = useQuery<CustomerSummary[]>({
    queryKey: ['admin-customers'],
    queryFn: () => adminApi.listCustomers().then((r) => r.data.customers),
  })

  const { data: contacts = [], isLoading: loadingContacts } = useQuery<Contact[]>({
    queryKey: ['admin-contacts'],
    queryFn: () => adminApi.listContacts().then((r) => r.data.contacts),
    enabled: tab === 'contacts',
  })

  const filteredCustomers = customers.filter((c) => {
    const q = search.toLowerCase()
    return c.email.toLowerCase().includes(q) || c.firstName.toLowerCase().includes(q) || c.lastName.toLowerCase().includes(q) || (c.phone ?? '').includes(q)
  })

  const filteredContacts = contacts.filter((c) => {
    const q = search.toLowerCase()
    return c.email.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
  })

  const allContactEmails = filteredContacts.map((c) => c.email)
  const allSelected = allContactEmails.length > 0 && allContactEmails.every((e) => selectedEmails.has(e))

  const toggleEmail = (email: string) => {
    setSelectedEmails((prev) => {
      const next = new Set(prev)
      if (next.has(email)) next.delete(email)
      else next.add(email)
      return next
    })
  }

  const toggleAll = () => {
    if (allSelected) {
      setSelectedEmails((prev) => {
        const next = new Set(prev)
        allContactEmails.forEach((e) => next.delete(e))
        return next
      })
    } else {
      setSelectedEmails((prev) => {
        const next = new Set(prev)
        allContactEmails.forEach((e) => next.add(e))
        return next
      })
    }
  }

  const sourceLabel: Record<string, string> = { registered: 'Registered', order: 'Guest Order', invoice: 'Invoice' }
  const sourceBadge: Record<string, 'blue' | 'yellow' | 'lime'> = { registered: 'blue', order: 'yellow', invoice: 'lime' }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-black text-white">Customers</h1>
          <p className="text-white/40 text-sm mt-1">View customers and send promotional emails.</p>
        </div>
        {tab === 'contacts' && selectedEmails.size > 0 && (
          <button
            onClick={() => setShowPromo(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-blue rounded-xl text-sm font-semibold text-white hover:bg-brand-blue/90 transition-colors"
          >
            <Send size={15} />
            Send Promo ({selectedEmails.size})
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-700 rounded-xl p-1 w-fit mb-6 border border-white/5">
        {([['registered', 'Registered'], ['contacts', 'All Contacts']] as const).map(([value, label]) => (
          <button
            key={value}
            onClick={() => { setTab(value); setSearch(''); setSelectedEmails(new Set()) }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === value ? 'bg-brand-blue text-white shadow' : 'text-white/50 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={tab === 'registered' ? 'Search by name, email, or phone…' : 'Search by name or email…'}
          className="w-full bg-surface-700 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-blue/50 transition-colors"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Registered tab */}
      {tab === 'registered' && (
        loadingCustomers ? (
          <div className="space-y-2">{[...Array(6)].map((_, i) => <div key={i} className="h-16 bg-surface-700 rounded-xl animate-pulse" />)}</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="text-center py-16">
            <Users size={36} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/30 text-sm">{search ? 'No customers match your search.' : 'No customers registered yet.'}</p>
          </div>
        ) : (
          <div className="bg-surface-700 rounded-2xl border border-white/5 overflow-hidden">
            <div className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-4 py-3 border-b border-white/5 text-xs font-semibold text-white/30 uppercase tracking-wider">
              <span>Customer</span><span>Contact</span>
              <span className="text-right">Orders</span>
              <span className="text-right">Total Spent</span>
              <span className="text-right">Last Order</span>
            </div>
            <div className="divide-y divide-white/5">
              {filteredCustomers.map((c, i) => (
                <motion.button key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  onClick={() => setSelectedId(c.id)}
                  className="w-full grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-4 py-4 hover:bg-white/5 transition-colors text-left items-center group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-brand-blue/15 flex items-center justify-center text-brand-blue text-xs font-bold shrink-0">
                      {c.firstName[0]}{c.lastName[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate group-hover:text-brand-blue transition-colors">{c.firstName} {c.lastName}</p>
                      <p className="text-xs text-white/30 truncate">Since {formatDate(c.createdAt)}</p>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-white/70 truncate">{c.email}</p>
                    <p className="text-xs text-white/30 truncate flex items-center gap-1 mt-0.5"><Phone size={10} />{c.phone ?? '—'}</p>
                  </div>
                  <div className="text-right">
                    {c.orderCount > 0 ? (
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-white"><ShoppingBag size={12} className="text-white/30" />{c.orderCount}</span>
                    ) : <span className="text-xs text-white/20">—</span>}
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-semibold ${parseFloat(c.totalSpent) > 0 ? 'text-brand-lime' : 'text-white/20'}`}>
                      {parseFloat(c.totalSpent) > 0 ? formatNaira(parseFloat(c.totalSpent)) : '—'}
                    </span>
                  </div>
                  <div className="text-right flex items-center gap-1 justify-end">
                    {c.lastOrderDate ? (
                      <span className="text-xs text-white/40 flex items-center gap-1"><Clock size={10} />{formatDate(c.lastOrderDate)}</span>
                    ) : <span className="text-xs text-white/20">No orders</span>}
                    <ChevronRight size={14} className="text-white/20 group-hover:text-brand-blue transition-colors ml-1" />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )
      )}

      {/* All Contacts tab */}
      {tab === 'contacts' && (
        loadingContacts ? (
          <div className="space-y-2">{[...Array(6)].map((_, i) => <div key={i} className="h-14 bg-surface-700 rounded-xl animate-pulse" />)}</div>
        ) : filteredContacts.length === 0 ? (
          <div className="text-center py-16">
            <Mail size={36} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/30 text-sm">{search ? 'No contacts match your search.' : 'No contacts found.'}</p>
          </div>
        ) : (
          <div className="bg-surface-700 rounded-2xl border border-white/5 overflow-hidden">
            {/* Select all row */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
              <button onClick={toggleAll} className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
                {allSelected ? <CheckSquare size={16} className="text-brand-blue" /> : <Square size={16} />}
                <span>{allSelected ? 'Deselect all' : 'Select all'} ({filteredContacts.length})</span>
              </button>
              {selectedEmails.size > 0 && (
                <span className="ml-auto text-xs text-brand-blue font-semibold">{selectedEmails.size} selected</span>
              )}
            </div>
            <div className="divide-y divide-white/5">
              {filteredContacts.map((c, i) => (
                <motion.div key={c.email} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                >
                  <button onClick={() => toggleEmail(c.email)} className="shrink-0">
                    {selectedEmails.has(c.email)
                      ? <CheckSquare size={16} className="text-brand-blue" />
                      : <Square size={16} className="text-white/30" />}
                  </button>
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/50 text-xs font-bold shrink-0">
                    {(c.name?.[0] ?? c.email[0]).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{c.name || '—'}</p>
                    <p className="text-xs text-white/40 truncate">{c.email}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    <Badge variant={sourceBadge[c.source] ?? 'blue'}>{sourceLabel[c.source] ?? c.source}</Badge>
                    <span className="text-xs text-white/30 hidden sm:block">{formatDate(c.createdAt)}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )
      )}

      {/* Detail Drawer */}
      <AnimatePresence>
        {selectedId && <CustomerDrawer customerId={selectedId} onClose={() => setSelectedId(null)} />}
      </AnimatePresence>

      {/* Promo Modal */}
      <AnimatePresence>
        {showPromo && <PromoModal emails={Array.from(selectedEmails)} onClose={() => setShowPromo(false)} />}
      </AnimatePresence>
    </div>
  )
}
