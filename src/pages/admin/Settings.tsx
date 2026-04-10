import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ToggleLeft, ToggleRight, Settings as SettingsIcon, UserPlus, Users, Shield, CheckCircle2, Truck } from 'lucide-react'
import { adminApi, ordersApi, type User, type CreateAdminInput } from '../../lib/api'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { formatDate } from '../../lib/utils'

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
]

export default function AdminSettings() {
  const qc = useQueryClient()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createError, setCreateError] = useState('')
  const [createSuccess, setCreateSuccess] = useState(false)
  const [form, setForm] = useState<CreateAdminInput>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
  })

  // ── Delivery Fees ─────────────────────────────────────────────────────────
  const [feeForm, setFeeForm] = useState({ state: '', fee: '' })
  const { data: deliveryFeesData, isLoading: feesLoading } = useQuery({
    queryKey: ['delivery-fees'],
    queryFn: () => ordersApi.deliveryFees().then((r) => r.data.deliveryFees),
  })

  const feeMutation = useMutation({
    mutationFn: (data: { state: string, fee: number }) => adminApi.setDeliveryFee(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['delivery-fees'] })
      setFeeForm({ state: '', fee: '' })
    },
  })

  const handleSetFee = (e: React.FormEvent) => {
    e.preventDefault()
    feeMutation.mutate({ state: feeForm.state, fee: parseFloat(feeForm.fee) })
  }

  // ── Settings ──────────────────────────────────────────────────────────────
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => adminApi.settings().then((r) => r.data.settings),
  })

  const installmentSetting = settings?.find((s: { key: string; value: string }) => s.key === 'INSTALLMENT_ENABLED')
  const isInstallmentEnabled = installmentSetting ? installmentSetting.value === 'true' : false

  const toggleMutation = useMutation({
    mutationFn: (enabled: boolean) => adminApi.toggleInstallments(enabled),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-settings'] }),
  })

  // ── Users ─────────────────────────────────────────────────────────────────
  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ['admin-users'],
    queryFn: () => adminApi.listUsers().then((r) => r.data.users),
  })

  const adminUsers = users?.filter((u) => u.role === 'ADMIN') ?? []

  const createMutation = useMutation({
    mutationFn: (data: CreateAdminInput) => adminApi.createAdminUser(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      setCreateSuccess(true)
      setForm({ firstName: '', lastName: '', email: '', password: '', phone: '' })
      setShowCreateForm(false)
      setTimeout(() => setCreateSuccess(false), 3000)
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } }
      setCreateError(e.response?.data?.message ?? 'Failed to create admin user.')
    },
  })

  const set = (k: keyof CreateAdminInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [k]: e.target.value }))

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    setCreateError('')
    createMutation.mutate(form)
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">System Settings</h1>
        <p className="text-white/40 text-sm mt-1">Manage global platform configurations and admin access.</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* ── Delivery Fees ─────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-700 rounded-2xl p-6 border border-white/5"
        >
          <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-lime/10 flex items-center justify-center text-brand-lime">
              <Truck size={20} />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg">Delivery Fees</h2>
              <p className="text-xs text-white/40">Set the delivery fee for each state.</p>
            </div>
          </div>

          <form onSubmit={handleSetFee} className="flex items-end gap-3 mb-6">
            <div className="flex-1">
              <label className="block text-xs font-medium text-white/50 mb-1">State</label>
              <select
                className="w-full bg-surface-900 border border-white/10 rounded-lg p-3 text-white focus:border-brand-blue outline-none"
                value={feeForm.state}
                onChange={(e) => setFeeForm({ ...feeForm, state: e.target.value })}
                required
              >
                <option value="">Select a state</option>
                {NIGERIAN_STATES.map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <Input
                label="Fee (₦)"
                type="number"
                placeholder="0"
                value={feeForm.fee}
                onChange={(e) => setFeeForm({ ...feeForm, fee: e.target.value })}
                required
                min="0"
              />
            </div>
            <Button type="submit" loading={feeMutation.isPending}>Save</Button>
          </form>

          {feesLoading ? (
            <div className="h-20 bg-white/5 animate-pulse rounded-lg" />
          ) : deliveryFeesData?.length === 0 ? (
            <p className="text-white/40 text-sm text-center py-4">No delivery fees set.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {deliveryFeesData?.map((feeItem: any) => (
                <div key={feeItem.id} className="flex justify-between items-center p-3 rounded-xl bg-surface-800 border border-white/5 text-sm">
                  <span className="text-white font-medium">{feeItem.state}</span>
                  <span className="text-brand-lime font-bold">₦{parseFloat(feeItem.fee).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* ── Payment Settings ──────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-700 rounded-2xl p-6 border border-white/5"
        >
          <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue">
              <SettingsIcon size={20} />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg">Payment Configurations</h2>
              <p className="text-xs text-white/40">Adjust payment options available to customers at checkout.</p>
            </div>
          </div>

          {settingsLoading ? (
            <div className="h-8 w-32 bg-white/5 rounded-lg animate-pulse" />
          ) : (
            <div className="flex items-center justify-between py-2">
              <div>
                <h3 className="text-white font-medium text-sm">Buy Now, Pay Later (BNPL)</h3>
                <p className="text-xs text-white/40 max-w-sm mt-1">
                  When enabled, customers can pay 25% upfront and the remaining over 3 monthly installments.
                  A 10% BNPL fee is added to the package price.
                </p>
              </div>
              <button
                onClick={() => toggleMutation.mutate(!isInstallmentEnabled)}
                disabled={toggleMutation.isPending}
                className={`p-2 transition-colors ${
                  isInstallmentEnabled ? 'text-brand-lime' : 'text-white/20 hover:text-white/40'
                }`}
              >
                {isInstallmentEnabled ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
              </button>
            </div>
          )}
        </motion.div>

        {/* ── Admin Users ───────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-surface-700 rounded-2xl p-6 border border-white/5"
        >
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-lime/10 flex items-center justify-center text-brand-lime">
                <Shield size={20} />
              </div>
              <div>
                <h2 className="font-bold text-white text-lg">Admin Users</h2>
                <p className="text-xs text-white/40">Manage who has admin access to this platform.</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => { setShowCreateForm(!showCreateForm); setCreateError('') }}
            >
              <UserPlus size={14} />
              Add Admin
            </Button>
          </div>

          {/* Create form */}
          {showCreateForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              onSubmit={handleCreate}
              className="mb-5 p-4 rounded-xl bg-surface-800 border border-white/5 space-y-3"
            >
              <h3 className="text-sm font-semibold text-white mb-3">New Admin Account</h3>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="First Name"
                  placeholder="Chidi"
                  value={form.firstName}
                  onChange={set('firstName')}
                  required
                />
                <Input
                  label="Last Name"
                  placeholder="Okonkwo"
                  value={form.lastName}
                  onChange={set('lastName')}
                  required
                />
              </div>
              <Input
                label="Email"
                type="email"
                placeholder="admin@electrifynaija.com"
                value={form.email}
                onChange={set('email')}
                required
              />
              <Input
                label="Phone (optional)"
                placeholder="+234 800 000 0000"
                value={form.phone ?? ''}
                onChange={set('phone')}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={set('password')}
                required
              />

              {createError && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  {createError}
                </p>
              )}

              <div className="flex gap-2 pt-1">
                <Button
                  type="submit"
                  size="sm"
                  loading={createMutation.isPending}
                >
                  <UserPlus size={14} />
                  Create Admin
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => { setShowCreateForm(false); setCreateError('') }}
                >
                  Cancel
                </Button>
              </div>
            </motion.form>
          )}

          {createSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex items-center gap-2 text-sm text-brand-lime bg-brand-lime/10 border border-brand-lime/20 rounded-xl px-4 py-2.5"
            >
              <CheckCircle2 size={15} />
              Admin user created successfully.
            </motion.div>
          )}

          {/* Admin list */}
          {usersLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : adminUsers.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-6">No admin users found.</p>
          ) : (
            <div className="space-y-2">
              {adminUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-800 border border-white/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-blue/10 flex items-center justify-center text-brand-blue">
                      <Users size={14} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {u.firstName} {u.lastName}
                      </p>
                      <p className="text-xs text-white/40">{u.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold bg-brand-lime/10 text-brand-lime px-2 py-0.5 rounded-full">
                      Admin
                    </span>
                    {u.createdAt && (
                      <p className="text-xs text-white/20 mt-1">{formatDate(u.createdAt)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
