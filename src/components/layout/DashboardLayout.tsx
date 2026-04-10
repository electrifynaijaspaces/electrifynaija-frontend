import { useState } from 'react'
import { NavLink, useNavigate, Outlet, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, ShoppingBag, Wrench, Calendar,
  LogOut, Menu, ChevronRight, Package, ToggleLeft, Users, FileText, Sun,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ThemeToggle } from '../ui/ThemeToggle'
import { useTheme } from '../../context/ThemeContext'
import { cn } from '../../lib/utils'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

const customerNav: NavItem[] = [
  { label: 'Overview', href: '/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'My Orders', href: '/dashboard/orders', icon: <ShoppingBag size={18} /> },
  { label: 'Packages', href: '/dashboard/packages', icon: <Sun size={18} /> },
  { label: 'Products', href: '/dashboard/products', icon: <Package size={18} /> },
  { label: 'Custom Quote', href: '/dashboard/custom-quote', icon: <Wrench size={18} /> },
  { label: 'Consultations', href: '/dashboard/consultations', icon: <Calendar size={18} /> },
]

const adminNav: NavItem[] = [
  { label: 'Overview', href: '/admin', icon: <LayoutDashboard size={18} /> },
  { label: 'Orders', href: '/admin/orders', icon: <ShoppingBag size={18} /> },
  { label: 'Customers', href: '/admin/customers', icon: <Users size={18} /> },
  { label: 'Packages', href: '/admin/packages', icon: <Package size={18} /> },
  { label: 'Products', href: '/admin/products', icon: <Package size={18} /> },
  { label: 'Invoices', href: '/admin/invoices', icon: <FileText size={18} /> },
  { label: 'Consultations', href: '/admin/consultations', icon: <Calendar size={18} /> },
  { label: 'Custom Specs', href: '/admin/custom-specs', icon: <Wrench size={18} /> },
  { label: 'Settings', href: '/admin/settings', icon: <ToggleLeft size={18} /> },
]

export function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth()
  const { theme } = useTheme()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = isAdmin ? adminNav : customerNav

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <Link to="/">
          <img
            src={isAdmin
              ? (theme === 'light' ? '/logo-dark-stacked.png' : '/logo-yellow-stacked.png')
              : '/logo-blue-stacked.png'}
            alt="Electrify Naija"
            className="h-10 w-auto"
          />
        </Link>
        <div className="mt-3 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-brand-lime animate-pulse" />
          <span className="text-xs text-white/40">
            {isAdmin ? 'Admin Portal' : 'Customer Portal'}
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.href === '/dashboard' || item.href === '/admin'}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                isActive
                  ? 'bg-brand-blue/15 text-brand-blue'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn('transition-colors', isActive ? 'text-brand-blue' : 'text-white/30 group-hover:text-white/70')}>
                  {item.icon}
                </span>
                {item.label}
                {isActive && (
                  <ChevronRight size={14} className="ml-auto text-brand-blue/60" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 mb-2">
          <div className="w-8 h-8 rounded-full bg-brand-blue/20 flex items-center justify-center text-brand-blue text-xs font-bold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
          <ThemeToggle />
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-surface-800 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-surface-900 border-r border-white/5 shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-72 bg-surface-900 border-r border-white/5 z-50"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center gap-4 px-4 py-3 bg-surface-900 border-b border-white/5">
          <button onClick={() => setSidebarOpen(true)} className="text-white/60 hover:text-white">
            <Menu size={22} />
          </button>
          <Link to="/">
            <img src="/logo-blue-horizontal.png" alt="ENg" className="h-7" />
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
