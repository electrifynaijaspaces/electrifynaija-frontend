import { createContext, useContext, useState, useRef, type ReactNode } from 'react'
import type { User } from '../lib/api'

interface AuthContextValue {
  user: User | null
  token: string | null
  login: (token: string, user: User) => void
  logout: () => void
  isAdmin: boolean
  isAuthenticated: boolean
  // Modal state
  isAuthModalOpen: boolean
  openAuthModal: (onSuccess?: () => void) => void
  closeAuthModal: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const SESSION_LIFETIME = 24 * 60 * 60 * 1000 // 24 hours in MS

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    const storedToken = sessionStorage.getItem('eng_token')
    const loginAt = sessionStorage.getItem('eng_login_at')
    
    if (storedToken && loginAt) {
      const isExpired = Date.now() - parseInt(loginAt, 10) > SESSION_LIFETIME
      if (isExpired) {
        sessionStorage.clear()
        return null
      }
    }
    return storedToken
  })

  const [user, setUser] = useState<User | null>(() => {
    const raw = sessionStorage.getItem('eng_user')
    const loginAt = sessionStorage.getItem('eng_login_at')
    
    if (raw && loginAt) {
      const isExpired = Date.now() - parseInt(loginAt, 10) > SESSION_LIFETIME
      if (isExpired) return null
      return JSON.parse(raw) as User
    }
    return null
  })

  // Modal State
  const [isAuthModalOpen, setAuthModalOpen] = useState(false)
  const successCallback = useRef<(() => void) | null>(null)

  const openAuthModal = (onSuccess?: () => void) => {
    successCallback.current = onSuccess ?? null
    setAuthModalOpen(true)
  }

  const closeAuthModal = () => {
    setAuthModalOpen(false)
    successCallback.current = null
  }

  const login = (newToken: string, newUser: User) => {
    const now = Date.now().toString()
    sessionStorage.setItem('eng_token', newToken)
    sessionStorage.setItem('eng_user', JSON.stringify(newUser))
    sessionStorage.setItem('eng_login_at', now)
    
    setToken(newToken)
    setUser(newUser)
    
    // If login was triggered by an action via modal, execute callback
    if (isAuthModalOpen && successCallback.current) {
      const cb = successCallback.current
      setAuthModalOpen(false)
      successCallback.current = null
      // Use setTimeout to ensure the state update (login) has propagated before running the action
      setTimeout(cb, 0)
    }
  }

  const logout = () => {
    sessionStorage.removeItem('eng_token')
    sessionStorage.removeItem('eng_user')
    sessionStorage.removeItem('eng_login_at')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAdmin: user?.role === 'ADMIN',
        isAuthenticated: !!token && !!user,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
