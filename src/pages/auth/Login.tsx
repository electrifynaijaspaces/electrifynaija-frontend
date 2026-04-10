import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../lib/api'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

export default function Login() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const redirect = searchParams.get('redirect')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authApi.login(form)
      login(res.data.token, res.data.user)
      if (redirect && res.data.user.role === 'CUSTOMER') {
        navigate(redirect)
      } else {
        navigate(res.data.user.role === 'ADMIN' ? '/admin' : '/dashboard')
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? 'Login failed. Please try again.')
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
        {/* Background effects */}
        <div className="absolute inset-0 grid-bg opacity-50" />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.35, 0.2] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-blue rounded-full blur-[120px]"
        />

        <div className="relative z-10">
          <Link to="/">
            <img src="/logo-lime-horizontal.png" alt="Electrify Naija" className="h-9" />
          </Link>
        </div>

        <div className="relative z-10">
          <motion.svg
            animate={{ opacity: [0.15, 0.3, 0.15] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="w-32 h-32 text-brand-lime mb-8"
            viewBox="0 0 100 160"
            fill="currentColor"
          >
            <path d="M60 0L20 80h30L10 160l80-100H60z" />
          </motion.svg>
          <h2 className="text-4xl font-black text-white mb-4">
            Welcome back to <br />
            <span className="gradient-text">Electrify Naija</span>
          </h2>
          <p className="text-white/50">Track your orders, manage your solar system, and monitor your energy savings.</p>
        </div>

        <div className="relative z-10 flex gap-6">
          {[{ n: '500+', l: 'Homes' }, { n: '10', l: 'Packages' }, { n: '6mo', l: 'Warranty' }].map((s) => (
            <div key={s.l}>
              <p className="text-2xl font-black text-white">{s.n}</p>
              <p className="text-xs text-white/40">{s.l}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden mb-8">
            <Link to="/">
              <img src="/logo-blue-horizontal.png" alt="Electrify Naija" className="h-8" />
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-2">Sign in</h1>
            <p className="text-white/50 text-sm">Don't have an account?{' '}
              <Link to="/register" className="text-brand-blue hover:text-brand-lime transition-colors font-medium">
                Create one free
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              icon={<Mail size={16} />}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              icon={<Lock size={16} />}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />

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
              Sign In
              <ArrowRight size={18} />
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
