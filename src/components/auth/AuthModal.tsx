import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, Phone, Zap, ArrowRight, LogIn } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../lib/api'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, login } = useAuth()
  const [view, setView] = useState<'login' | 'register'>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', password: '',
  })

  const resetForms = () => {
    setError('')
    setLoading(false)
  }

  const handleToggle = () => {
    setView(view === 'login' ? 'register' : 'login')
    resetForms()
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authApi.login(loginForm)
      login(res.data.token, res.data.user)
      // login helper in AuthContext handles closing modal and running callback
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authApi.register(registerForm)
      login(res.data.token, res.data.user)
      // login helper in AuthContext handles closing modal and running callback
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isAuthModalOpen}
      onClose={closeAuthModal}
      title={view === 'login' ? 'Sign In' : 'Create Account'}
      size="md"
    >
      <div className="flex flex-col gap-6">
        <div className="text-center">
          <Zap className="mx-auto text-brand-lime mb-2" size={32} />
          <p className="text-white/50 text-sm">
            {view === 'login' 
              ? 'Sign in to continue your action.' 
              : 'Create a free account to save your progress.'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {view === 'login' ? (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleLogin}
              className="space-y-4"
            >
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                icon={<Mail size={16} />}
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                icon={<Lock size={16} />}
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
              />
              {error && <p className="text-xs text-red-400 bg-red-400/10 p-3 rounded-xl border border-red-400/20">{error}</p>}
              <Button type="submit" size="lg" className="w-full" loading={loading}>
                Sign In
                <LogIn size={18} />
              </Button>
            </motion.form>
          ) : (
            <motion.form
              key="register"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onSubmit={handleRegister}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  placeholder="Chidi"
                  value={registerForm.firstName}
                  onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                  required
                />
                <Input
                  label="Last Name"
                  placeholder="Okonkwo"
                  value={registerForm.lastName}
                  onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                  required
                />
              </div>
              <Input
                label="Email"
                type="email"
                placeholder="chidi@example.com"
                icon={<Mail size={16} />}
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                required
              />
              <Input
                label="Phone"
                placeholder="+234..."
                icon={<Phone size={16} />}
                value={registerForm.phone}
                onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                icon={<Lock size={16} />}
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                required
              />
              {error && <p className="text-xs text-red-400 bg-red-400/10 p-3 rounded-xl border border-red-400/20">{error}</p>}
              <Button type="submit" size="lg" className="w-full" loading={loading}>
                Create Account
                <ArrowRight size={18} />
              </Button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="pt-4 border-t border-white/5 text-center">
          <p className="text-sm text-white/40">
            {view === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
            <button
              onClick={handleToggle}
              className="text-brand-blue font-bold hover:underline"
            >
              {view === 'login' ? 'Create one' : 'Sign in instead'}
            </button>
          </p>
        </div>
      </div>
    </Modal>
  )
}
