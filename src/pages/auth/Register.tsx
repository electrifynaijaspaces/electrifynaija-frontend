import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, Phone } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../lib/api'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

export default function Register() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const redirect = searchParams.get('redirect')

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authApi.register(form)
      login(res.data.token, res.data.user)
      navigate(redirect ?? '/dashboard')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-900 flex overflow-hidden">
      {/* Left panel */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="hidden lg:flex flex-col justify-between w-1/2 bg-surface-800 p-12 relative overflow-hidden"
      >
        <div className="absolute inset-0 grid-bg opacity-40" />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.15, 0.28, 0.15] }}
          transition={{ duration: 7, repeat: Infinity }}
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-lime rounded-full blur-[100px]"
        />

        <div className="relative z-10">
          <Link to="/">
            <img src="/logo-lime-horizontal.png" alt="Electrify Naija" className="h-9" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          {[
            { emoji: '⚡', title: 'Flexible Payment', desc: 'Pay outright or spread over 4 monthly installments.' },
            { emoji: '🔧', title: 'Expert Installation', desc: 'Certified engineers handle everything in under 48 hours.' },
            { emoji: '🛡️', title: '6-Month Warranty', desc: 'All installations covered with full parts & labor warranty.' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl glass flex items-center justify-center text-xl shrink-0">
                {item.emoji}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                <p className="text-xs text-white/40 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="relative z-10 text-xs text-white/20">
          Join 500+ Nigerian homes already on solar.
        </p>
      </motion.div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="w-full max-w-md py-8"
        >
          <div className="lg:hidden mb-8">
            <Link to="/">
              <img src="/logo-blue-horizontal.png" alt="Electrify Naija" className="h-8" />
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-2">Create account</h1>
            <p className="text-white/50 text-sm">
              Already have one?{' '}
              <Link to="/login" className="text-brand-blue hover:text-brand-lime transition-colors font-medium">
                Sign in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="First Name" placeholder="Chidi" icon={<User size={15} />} value={form.firstName} onChange={set('firstName')} required />
              <Input label="Last Name" placeholder="Okonkwo" value={form.lastName} onChange={set('lastName')} required />
            </div>
            <Input label="Email" type="email" placeholder="chidi@example.com" icon={<Mail size={15} />} value={form.email} onChange={set('email')} required />
            <Input label="Phone Number" placeholder="+234 800 000 0000" icon={<Phone size={15} />} value={form.phone} onChange={set('phone')} />
            <Input label="Password" type="password" placeholder="Min. 8 characters" icon={<Lock size={15} />} value={form.password} onChange={set('password')} required />

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5"
              >
                {error}
              </motion.p>
            )}

            <Button type="submit" size="lg" className="w-full mt-2" loading={loading}>
              Create Account
            </Button>

            <p className="text-xs text-center text-white/20">
              By signing up you agree to our Terms of Service and Privacy Policy.
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
