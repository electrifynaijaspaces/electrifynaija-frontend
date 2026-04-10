import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, LogIn, UserPlus, ShoppingBag } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

interface CheckoutGateProps {
  checkoutUrl: string
  children: (trigger: () => void) => React.ReactNode
}

/**
 * Wraps any "Buy Now" trigger. If the user is already authenticated,
 * navigates directly. Otherwise shows a prompt: Sign In / Register / Guest.
 */
export function CheckoutGate({ checkoutUrl, children }: CheckoutGateProps) {
  const { isAuthenticated, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const trigger = () => {
    if (isAdmin) return
    if (isAuthenticated) {
      navigate(checkoutUrl)
    } else {
      setOpen(true)
    }
  }

  return (
    <>
      {children(trigger)}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative bg-surface-900 rounded-2xl border border-white/10 p-6 w-full max-w-sm shadow-2xl"
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute right-4 top-4 w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all"
              >
                <X size={14} />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue mb-4">
                <ShoppingBag size={22} />
              </div>
              <h2 className="text-xl font-black text-white mb-1">Ready to order?</h2>
              <p className="text-sm text-white/50 mb-6">
                Sign in to track your order, or continue as a guest.
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => { setOpen(false); navigate(`/login?redirect=${encodeURIComponent(checkoutUrl)}`) }}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-brand-blue rounded-xl text-sm font-semibold text-white hover:bg-brand-blue/90 transition-colors"
                >
                  <LogIn size={16} />
                  Sign In
                </button>
                <button
                  onClick={() => { setOpen(false); navigate(`/register?redirect=${encodeURIComponent(checkoutUrl)}`) }}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white hover:bg-white/10 transition-colors"
                >
                  <UserPlus size={16} />
                  Create Account
                </button>
                <button
                  onClick={() => { setOpen(false); navigate(checkoutUrl) }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/50 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <ShoppingBag size={16} />
                  Continue as Guest
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
