import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import type { ComponentPropsWithoutRef } from 'react'

interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
      disabled={disabled || loading}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/50 disabled:opacity-50 disabled:cursor-not-allowed',
        {
          'bg-brand-blue text-brand-white hover:bg-blue-600 shadow-glow-blue hover:shadow-lg':
            variant === 'primary',
          'bg-brand-lime text-brand-dark hover:bg-lime-300 shadow-glow-lime':
            variant === 'secondary',
          'border border-white/20 text-white bg-white/5 hover:bg-white/10 hover:border-white/30':
            variant === 'outline',
          'text-white/70 hover:text-white hover:bg-white/5': variant === 'ghost',
          'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30':
            variant === 'danger',
        },
        {
          'px-3 py-1.5 text-sm': size === 'sm',
          'px-5 py-2.5 text-sm': size === 'md',
          'px-8 py-4 text-base': size === 'lg',
        },
        className
      )}
      {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
    >
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        </span>
      )}
      <span className={cn('flex items-center gap-2', loading && 'invisible')}>{children}</span>
    </motion.button>
  )
}
